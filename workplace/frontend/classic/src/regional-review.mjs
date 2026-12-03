import {
  evidenceSchema, fidelityCriteria, integrationCriteria, reviewSchema, ruleVersion, structureCriteria, thresholds, weightedTotal,
} from './regional-review-contract.mjs';
import './regional-review.css';

const root = '/workplace/LLM-show-classic/results';
const main = document.querySelector('#review');
const roundPicker = document.querySelector('#round');
const rolePicker = document.querySelector('#role');
const query = new URLSearchParams(location.search);
const reviewTime = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai', dateStyle: 'medium', timeStyle: 'short',
});
let load;

function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content !== undefined) node.textContent = content;
  if (className) node.className = className;
  return node;
}

function link(text, href) {
  const node = element('a', text);
  node.href = href;
  return node;
}

async function json(url, signal, optional = false) {
  const response = await fetch(url, {signal, cache: 'no-store'});
  const type = response.headers.get('content-type');
  if (optional && (response.status === 404 || (response.ok && type?.startsWith('text/html')))) return null;
  if (!response.ok || !type?.includes('application/json')) throw Error(`无法读取 ${url}`);
  const bytes = await response.arrayBuffer();
  const sha = await crypto.subtle.digest('SHA-256', bytes);
  return {data: JSON.parse(new TextDecoder().decode(bytes)), sha: [...new Uint8Array(sha)].map(value => value.toString(16).padStart(2, '0')).join('')};
}

function imageFigure(title, assets, {scale = 1, reference = false} = {}) {
  const figure = element('figure', undefined, reference ? 'reference-figure' : 'sprite-figure');
  const row = element('div', undefined, 'image-row');
  assets.forEach(asset => {
    const anchor = link('', asset.src);
    anchor.target = '_blank';
    anchor.rel = 'noopener';
    const img = element('img', undefined, reference ? 'reference-image' : 'pixel-image');
    img.src = asset.src;
    img.alt = assets.length === 1 ? title : `${title} · ${asset.crop[0]}, ${asset.crop[1]}`;
    if (!reference) {
      img.width = (asset.width ?? 140) * scale;
      img.height = (asset.height ?? 226) * scale;
    }
    img.loading = 'lazy';
    img.decoding = 'async';
    anchor.append(img);
    row.append(anchor);
  });
  figure.append(row, element('figcaption', title));
  return figure;
}

function section(title, id) {
  const node = element('section');
  node.id = id;
  node.append(element('h2', title));
  return node;
}

function details(title, expanded = false) {
  const node = element('details');
  node.open = expanded;
  node.append(element('summary', title));
  return node;
}

function notes(entry) {
  const list = element('dl', undefined, 'notes');
  for (const [label, value] of [
    ['分数', entry?.score ?? '待审'],
    ['观察', entry?.observation],
    ['修改意见', entry?.revision],
    ['证据', entry?.evidence?.join('、')],
  ]) if (value !== undefined) list.append(element('dt', label), element('dd', value));
  return list;
}

function samplesBlock(id, native, current, scale) {
  const row = element('div', undefined, 'comparison-row');
  if (current) row.append(imageFigure(current.name, current.boards[id], {scale}));
  for (const sample of native.cases) {
    const slot = ['hair', 'top', 'bottom'].includes(id) ? sample.names[id] : '';
    row.append(imageFigure(slot ? `${sample.id} · ${slot}` : sample.id, sample.boards[id], {scale}));
  }
  return row;
}

function renderNative(native, current = null, calibration = null) {
  const group = section('融入度', 'integration');
  for (const [id, title, weight] of integrationCriteria) {
    const block = details(`${title} · ${weight}%`, id === 'overall');
    const scale = id === 'overall' ? 1 : ['hair', 'top', 'bottom'].includes(id) ? 2 : 3;
    block.append(samplesBlock(id, native, current, scale));
    if (id === 'overall') {
      const clean = details('同坐标人物图');
      clean.append(samplesBlock('clean', native, current, 1));
      const sources = details('五套原生部件与来源');
      for (const {id: sampleID, names, selection} of native.cases) {
        sources.append(element('p', `${sampleID} · ${Object.entries(selection).map(([key, item]) => `${names[key]} (${item})`).join('、')}`));
        const entry = calibration?.cases.find(row => row.id === sampleID);
        if (entry) sources.append(notes(entry));
      }
      block.append(clean, sources);
    }
    if (current) block.append(notes(current.review?.integration.find(entry => entry.id === id)));
    if (current?.previous) {
      const comparison = details(`${current.previous.round} 与本轮同位复验`);
      const row = element('div', undefined, 'comparison-row');
      row.append(imageFigure(current.previous.round, current.previous.boards[id], {scale}),
        imageFigure(current.round, current.boards[id], {scale}));
      comparison.append(row);
      block.append(comparison);
    }
    group.append(block);
  }
  return group;
}

function renderFidelity(current) {
  const group = section('还原度', 'fidelity');
  const weights = new Map(fidelityCriteria.map(([id, title, weight]) => [id, {title, weight}]));
  const character = {title: current.name, src: `${root}/${current.round}/${current.role}/src/character.png`};
  for (const reference of current.references) {
    const criterion = weights.get(reference.group);
    const title = criterion
      ? (criterion.title === reference.title ? criterion.title : `${criterion.title} · ${reference.title}`)
      : `异版参考 · ${reference.title}`;
    const row = details(title, true);
    const comparison = element('div', undefined, 'reference-comparison');
    comparison.append(imageFigure(reference.original, [reference], {reference: true}));
    const parts = {
      bodyReference: current.structure.slice(0, 1), studyHair: current.boards.hair,
      studyGarment: [...current.boards.top, ...current.boards.bottom],
      studyLayers: current.construction, studyAccessories: current.boards.accessories,
    };
    for (const asset of parts[reference.group] || [character]) {
      comparison.append(imageFigure(asset.title ?? current.name, [asset], {scale: 2}));
    }
    row.append(comparison, notes(current.review?.fidelity.find(entry => entry.id === reference.id)));
    group.append(row);
  }
  return group;
}

function renderStructure(current, native) {
  const group = section('人体结构', 'human-structure');
  const comparison = element('div', undefined, 'comparison-row');
  for (const asset of [...current.structure, ...native.bodySamples]) {
    comparison.append(imageFigure(asset.title, [asset], {scale: 2}));
  }
  group.append(comparison);
  for (const [id, title, weight] of structureCriteria) {
    const detail = details(`${title} · ${weight}%`, true);
    detail.append(notes(current.review?.humanStructure.find(entry => entry.id === id)));
    group.append(detail);
  }
  return group;
}

function verdict(current) {
  const result = element('div', undefined, 'result');
  const report = current.review;
  if (!report) {
    result.append(element('p', '已冻结 · 待评委签发'));
    return result;
  }
  const totals = [];
  for (const [key, label, criteria] of [
    ['integration', '融入度', integrationCriteria], ['fidelity', '还原度', fidelityCriteria], ['humanStructure', '人体结构', structureCriteria],
  ]) {
    const rows = report[key];
    const value = weightedTotal(criteria, id => {
      const selected = key === 'fidelity'
        ? rows.filter(row => current.references.some(ref => !ref.alternate && ref.id === row.id && ref.group === id))
        : rows.filter(row => row.id === id);
      return selected.reduce((sum, row) => sum + row.score, 0) / selected.length;
    });
    const cap = report.caps?.[key];
    const final = cap ? Math.min(value, cap.score) : value;
    totals.push(final >= thresholds[key]);
    result.append(element('p', `${label} ${final.toFixed(2)} / ${thresholds[key]}${cap ? ` · 原分 ${value.toFixed(2)} · ${cap.reason}` : ''}`));
  }
  result.append(element('strong', totals.every(Boolean) ? '通过' : '需返修'),
    element('small', `评委签发 · ${reviewTime.format(new Date(report.reviewedAt))}`));
  return result;
}

function setOptions(select, values) {
  select.replaceChildren(...values.map(([value, title]) => new Option(title, value)));
}

async function openRound(round, desiredRole) {
  load?.abort();
  load = new AbortController();
  const {signal} = load;
  const next = new URL(location.href);
  next.search = new URLSearchParams({round, character: desiredRole || 'native'}).toString();
  history.replaceState(null, '', next);
  main.setAttribute('aria-busy', 'true');
  main.replaceChildren(element('p', '正在读取冻结证据'));
  try {
    const directory = `${root}/${round}`;
    const [planPacket, nativePacket, calibrationPacket] = await Promise.all([
      json(`${directory}/regional-sampling.json`, signal, true),
      json(`${directory}/regional-native.json`, signal, true),
      json(`${directory}/regional-native-review.json`, signal, true),
    ]);
    if (signal.aborted) return;
    if (!planPacket || !nativePacket) {
      setOptions(rolePicker, [['native', '五套原生']]);
      main.replaceChildren(element('p', `${round} · ${planPacket ? '正在准备原生图证' : '待抽样'}`));
      return;
    }
    const {data: plan, sha: planSha} = planPacket;
    if (plan.ruleVersion !== ruleVersion || plan.round !== round || nativePacket.data.planSha256 !== planSha) throw Error('原生证据与轮次抽样不符');
    const calibration = calibrationPacket?.data;
    if (calibration && (calibration.round !== round || calibration.reviewer !== plan.judge ||
        calibration.nativeEvidenceSha256 !== nativePacket.sha)) throw Error('评委原生校准与冻结证据不符');
    const role = plan.characters.includes(desiredRole) ? desiredRole : 'native';
    setOptions(rolePicker, [['native', '五套原生'], ...plan.characters.map(id => [id, id])]);
    rolePicker.value = role;
    next.search = new URLSearchParams({round, character: role}).toString();
    history.replaceState(null, '', next);
    const heading = element('div', undefined, 'title-panel');
    heading.append(element('p', `${round} · ${plan.seed}`), link('冻结抽样', `${directory}/regional-sampling.json`));
    main.replaceChildren(heading);
    if (role === 'native') {
      if (calibration) heading.append(link('评委原生校准', `${directory}/regional-native-review.json`));
      main.append(renderNative(nativePacket.data, null, calibration));
      return;
    }
    const packet = await json(`${directory}/${role}/regional/evidence.json`, signal, true);
    if (!packet) {
      main.append(element('p', `${role} · 待冻结`));
      return;
    }
    const data = packet.data;
    if (data.schema !== evidenceSchema || data.round !== round || data.role !== role || data.planSha256 !== planSha ||
        data.nativeSha256 !== nativePacket.sha) throw Error('角色与轮次冻结证据不符');
    const previousRound = `R${Number(round.slice(1)) - 1}`;
    const [report, previous] = await Promise.all([
      json(`${directory}/${role}/regional/review.json`, signal, true),
      Number(round.slice(1)) > 16
        ? json(`${root}/${previousRound}/${role}/regional/evidence.json`, signal, true) : null,
    ]);
    if (report && (report.data.schema !== reviewSchema || report.data.ruleVersion !== ruleVersion || report.data.round !== round ||
        report.data.role !== role || report.data.reviewer !== plan.judge || report.data.evidenceSha256 !== packet.sha ||
        !Number.isFinite(Date.parse(report.data.reviewedAt)))) {
      throw Error('评委报告与冻结证据不符');
    }
    data.review = report?.data;
    if (previous?.data.role === role && previous.data.round === previousRound) data.previous = previous.data;
    heading.prepend(element('h2', data.name));
    heading.append(link('冻结图证', `${directory}/${role}/regional/evidence.json`));
    if (report) heading.append(link('签发报告', `${directory}/${role}/regional/review.json`));
    const navigation = element('nav');
    navigation.append(link('融入度', '#integration'), link('还原度', '#fidelity'), link('人体结构', '#human-structure'));
    main.append(verdict(data), navigation, renderNative(nativePacket.data, data, calibration), renderFidelity(data), renderStructure(data, nativePacket.data));
  } catch (error) {
    if (error.name === 'AbortError') return;
    const message = element('p', error.message);
    message.setAttribute('role', 'alert');
    main.replaceChildren(message);
  } finally {
    if (!signal.aborted) main.setAttribute('aria-busy', 'false');
  }
}

const rounds = ['R16', 'R17', 'R18', 'R19', 'R20'];
const requested = query.get('round');
const versions = await json(`${root}/versions.json`, undefined, true).catch(() => null);
const latest = versions?.data.find(version => version.latest)?.version;
setOptions(roundPicker, rounds.map(round => [round, round]));
roundPicker.value = rounds.includes(requested) ? requested : rounds.includes(latest) ? latest : rounds[0];
roundPicker.addEventListener('change', () => openRound(roundPicker.value, rolePicker.value));
rolePicker.addEventListener('change', () => openRound(roundPicker.value, rolePicker.value));
await openRound(roundPicker.value, query.get('character'));

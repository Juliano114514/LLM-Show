import {regionalProtocol, regionalRules, integrationCriteria, fidelityCriteria, structureCriteria} from './regional-review-contract.mjs';

const byId = id => document.getElementById(id);
const status = byId('progress');
const page = byId('review');
const roundInput = byId('round');
const roleInput = byId('role');
const resultsRoot = '/workplace/LLM-show-fashion/results/';
const ink = '#232721', muted = '#586253';
const stage = [0, 0, 140, 226];
const memo = new Map();
const captures = new Map();
const draftFields = new Map();
const hairKeys = ['back-hair', 'front-hair'];
const accessoryKeys = ['back', 'headwear', 'prop', 'fingers', 'effect'];
const rulesLabels = Object.fromEntries([...integrationCriteria, ...fidelityCriteria, ...structureCriteria].map(([id, label])=>[id, label]));
let active;

function element(tag, text, className) {
  const item = document.createElement(tag);
  if (text) item.textContent = text;
  if (className) item.className = className;
  return item;
}

function link(text, url) {
  const anchor = element('a', text);
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener';
  return anchor;
}

const digest = async bytes => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)),
  byte => byte.toString(16).padStart(2, '0')).join('');

async function read(url) {
  const response = await fetch(url, {cache:'no-store'});
  if (!response.ok) throw new Error('读取失败 · ' + url);
  return response;
}

function image(asset) {
  if (!memo.has(asset.url)) memo.set(asset.url, (async () => {
    const response = await read(asset.url);
    const bytes = await response.arrayBuffer();
    if (await digest(bytes) !== asset.sha256) throw new Error('冻结资源校验失败 · ' + asset.url);
    const url = URL.createObjectURL(new Blob([bytes], {type:response.headers.get('content-type') ?? ''}));
    try {
      const bitmap = new Image();
      bitmap.src = url;
      await bitmap.decode();
      return bitmap;
    } finally { URL.revokeObjectURL(url); }
  })());
  return memo.get(asset.url);
}

function text(ctx, content, x, y, size = 16, color = ink) {
  ctx.fillStyle = color;
  ctx.font = size + 'px system-ui, sans-serif';
  ctx.fillText(content, x, y);
}

function canvas(parent, key, label, width, height) {
  const board = element('canvas');
  board.width = width;
  board.height = height;
  board.setAttribute('aria-label', label);
  board.setAttribute('role', 'img');
  board.dataset.board = key;
  const figure = element('div', '', 'figure');
  figure.append(board);
  const zoom = element('button', '原倍率', 'secondary board-zoom');
  zoom.type = 'button';
  zoom.setAttribute('aria-label', label + ' · 原倍率');
  zoom.setAttribute('aria-pressed', 'false');
  zoom.addEventListener('click', () => {
    const on = figure.classList.toggle('original-scale');
    zoom.setAttribute('aria-pressed', String(on));
    zoom.textContent = on ? '适应宽度' : '原倍率';
  });
  parent.append(figure, zoom);
  const ctx = board.getContext('2d');
  ctx.fillStyle = '#f0f2ed';
  ctx.fillRect(0, 0, width, height);
  text(ctx, active.plan.version + ' · ' + active.role.title + ' · ' + label, 12, 23);
  captures.set(key, {board, label});
  return ctx;
}

async function paint(ctx, layers, x, y, scale = 1, crop = stage) {
  const [left, top, width, height] = crop;
  const images = await Promise.all(layers.map(image));
  ctx.fillStyle = '#fff';
  ctx.fillRect(x, y, width * scale, height * scale);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, width * scale, height * scale);
  ctx.clip();
  ctx.translate(x - left * scale, y - top * scale);
  ctx.scale(scale, scale);
  layers.forEach((layer, index) => {
    ctx.save();
    if (layer.offsets) {
      ctx.translate(layer.offsets[0], layer.offsets[1]);
      ctx.rotate(layer.offsets[2] * Math.PI / 180);
    }
    ctx.drawImage(images[index], 0, 0, 140, 226);
    ctx.restore();
  });
  ctx.restore();
}

async function fit(ctx, asset, x, y, w, h) {
  const picture = await image(asset);
  const ratio = Math.min(w / picture.naturalWidth, h / picture.naturalHeight);
  const width = picture.naturalWidth * ratio, height = picture.naturalHeight * ratio;
  ctx.fillStyle = '#fff';
  ctx.fillRect(x, y, w, h);
  ctx.drawImage(picture, x + (w - width) / 2, y + (h - height) / 2, width, height);
}

const choose = (layers, keys) => layers.filter(layer=>keys.includes(layer.key));
const shoeKeys = ['shoes', 'shoes-left', 'shoes-right'];
const fixed = (crop, scale) => () => [{crop, scale}];
const focused = (id, width, height, scale, down = 0) => look => look.points[id].map(([x, y], index) => ({
  crop:[Math.round(x - width / 2), Math.round(y - height / 2 + down), width, height],
  scale,
  side:look.points[id].length > 1 ? (index === 0 ? '画面左' : '画面右') : '',
}));
const views = {
  overall:{crops:fixed(stage, 2)},
  hair:{crops:fixed([0, 0, 140, 226], 3), keys:hairKeys},
  top:{crops:fixed(stage, 3), keys:['top']},
  bottom:{crops:fixed(stage, 3), keys:['bottom']},
  head:{crops:fixed([24, -1, 94, 69], 4)},
  shoulder:{crops:focused('shoulder', 37, 33, 6)},
  neck:{crops:focused('neck', 47, 40, 6, 7)},
  elbow:{crops:focused('elbow', 43, 40, 6)},
  wrist:{crops:focused('wrist', 45, 40, 6)},
  ankle:{crops:focused('ankle', 47, 36, 6, 5)},
  upper:{crops:fixed([0, 39, 140, 94], 3)},
  lower:{crops:fixed([0, 90, 140, 136], 3)},
  structure:{crops:fixed(stage, 2), body:true},
};

function section(id, title, score) {
  const area = element('section', '', 'review-domain');
  area.id = id;
  const line = element('div', '', 'domain-label');
  line.append(element('h2', title));
  if (score !== undefined) line.append(element('span', score + ' / 100', 'domain-score'));
  area.append(line);
  page.append(area);
  return area;
}

function row(section, label, weight, style = '') {
  const item = element('article', '', 'review-row ' + style);
  const heading = element('h3', label);
  if (weight !== undefined) heading.append(element('span', weight ? weight + '% 权重' : '补充参考', 'rubric'));
  item.append(heading);
  section.append(item);
  return item;
}

function feedback(parent, domain, id, label) {
  const signed = active.report?.scores[domain]?.items[id];
  if (signed) {
    const summary = element('details');
    summary.append(element('summary', '评分 ' + signed.score + ' / 100 · 观察与修改意见'));
    summary.append(element('p', signed.observation, 'published-note'), element('p', signed.action, 'published-note'));
    parent.append(summary);
    return;
  }
  const details = element('details');
  details.append(element('summary', '评分与修改意见'));
  const fields = element('div', '', 'fields');
  const score = element('input');
  score.type = 'number';
  score.min = 0;
  score.max = 100;
  score.step = '.5';
  const observation = element('textarea'), action = element('textarea');
  for (const [title, input] of [['得分', score], ['观察', observation], ['修改意见', action]]) {
    const field = element('label', label + ' · ' + title);
    field.append(input);
    fields.append(field);
  }
  details.append(fields);
  parent.append(details);
  draftFields.set(domain + '/' + id, {score, observation, action});
}

async function comparisons(parent, id, label) {
  const {plan, role} = active;
  const defaultNative = id === 'structure' && plan.defaultNative;
  const looks = [...(defaultNative ? [{title:'Fashion 原生默认素体', body:[defaultNative]}] : []), ...plan.nats, role];
  const view = views[id];
  const samples = looks.map(look => view.crops(look).map(sample=>plan.assessmentRules ? {...sample, scale:4} : sample));
  const [{crop, scale}] = samples[0];
  const w = crop[2] * scale, h = crop[3] * scale;
  const spacing = w + 12, distance = h + 44;
  const ctx = canvas(parent, id, label, spacing * looks.length + 12, 54 + distance * samples[0].length);
  for (const [i, look] of looks.entries()) {
    const x = 12 + i * spacing;
    const layers = view.body ? look.body : view.keys ? choose(look.full, view.keys) : look.full;
    for (const [j, sample] of samples[i].entries()) {
      const y = 58 + j * distance;
      text(ctx, look.title + (sample.side ? ' · ' + sample.side : ''), x, y - 11, 14);
      await paint(ctx, layers, x, y, sample.scale, sample.crop);
      if (id === 'overall' && look.parts) {
        text(ctx, look.parts.top + ' / ' + look.parts.bottom + ' / ' + look.parts.shoes, x, y + h + 20, 12, muted);
      } else if (sample.side || id === 'neck') {
        text(ctx, '舞台 ' + sample.crop.slice(0, 2).join(', ') + ' · ' + sample.scale + '×', x, y + h + 18, 12, muted);
      }
    }
  }
}

async function stageAtOne(parent) {
  const groups = [['全套', null], ['发型', hairKeys], ['上装', ['top']], ['下装', ['bottom']]];
  const looks = [...active.plan.nats, active.role];
  const ctx = canvas(parent, 'stage-1x', '五套原生与本轮角色 · 1×', 1008, 1100);
  for (const [j, [label, keys]] of groups.entries()) {
    const y = 69 + j * 259;
    text(ctx, label, 12, y + 14, 13);
    await Promise.all(looks.map(async (look, i) => {
      const x = 61 + 155 * i;
      text(ctx, look.title, x, y - 7, 13);
      await paint(ctx, keys ? choose(look.full, keys) : look.full, x, y);
    }));
  }
}

async function paintAssemblyTile(board, layers, x, y, scale, crop) {
  const [, , width, height] = crop;
  const tile = document.createElement('canvas');
  tile.width = width * scale;
  tile.height = height * scale;
  const ctx = tile.getContext('2d', {willReadFrequently: true});
  await paint(ctx, layers, 0, 0, scale, crop);
  board.putImageData(ctx.getImageData(0, 0, tile.width, tile.height), x, y);
}

async function assemblyBoard(parent, id, label, states, crop, descriptor = '') {
  const [,, width, height] = crop;
  const cell = width * 4 + 24;
  const tileRendering = active.plan.round >= 87;
  const rowHeight = height * 4 + (tileRendering ? 286 : 269);
  const ctx = canvas(parent, id, label, cell * 3 + 24, 82 + rowHeight * 2);
  const paintState = tileRendering ? paintAssemblyTile : paint;
  if (!states.length) {
    text(ctx, descriptor, 12, 53, 14);
    return;
  }
  text(ctx, descriptor, 12, 48, 14, muted);
  for (const [i, {label:state, layers}] of states.entries()) {
    const x = 12 + i % 3 * cell;
    const y = 85 + Math.floor(i / 3) * rowHeight;
    text(ctx, state + ' · 1×', x, y - 9, 13);
    await paintState(ctx, layers, x, y, 1, stage);
    text(ctx, '同位局部 · 4×', x, y + 245, 13);
    await paintState(ctx, layers, x, y + 253, 4, crop);
  }
}

function frames(role, group) {
  const all = role.full;
  const clothing = ['body', 'face', 'features', 'hands', 'bottom', 'top', ...shoeKeys];
  if (group === 'studyHair') return [['前后发', choose(all, hairKeys)], ['成套', all]];
  if (group === 'studyGarment') return [['上装', choose(all, ['top'])], ['下装', choose(all, ['bottom'])], ['全套', all]];
  if (group === 'studyLayers') {
    return [['人体', role.body], ['下装', choose(all, clothing.filter(k=>!['top', ...shoeKeys].includes(k)))],
      ['上、下装', choose(all, clothing.filter(k=>!shoeKeys.includes(k)))],
      ['衣装与鞋', choose(all, clothing)], ['前后发与配饰', all]];
  }
  if (group === 'studyAccessories') return [['头饰与后饰', choose(all, ['back','headwear'])],
    ['道具、覆指及鞋履', choose(all, ['prop','fingers','effect',...shoeKeys])], ['佩戴位置', all]];
  if (group === 'turnaround' || group === 'bodyReference') return [['原姿态结构', role.body], ['本轮全套', all]];
  return [['本轮全套', all]];
}

async function referenceBoard(parent, ref) {
  const figures = frames(active.role, ref.group);
  const refWidth = 950, height = 650, scale = figures.length >= 4 ? 1.45 : 2;
  const w = Math.ceil(140 * scale);
  const ctx = canvas(parent, ref.id, ref.label, refWidth + 37 + (w + 13) * figures.length, height + 76);
  text(ctx, ref.source, 12, 48, 14, muted);
  await fit(ctx, ref, 12, 60, refWidth, height);
  for (const [i, [label, layers]] of figures.entries()) {
    const x = refWidth + 26 + i * (w + 13);
    text(ctx, label, x, 48, 15);
    await paint(ctx, layers, x, 60, scale);
  }
}

async function anatomyBoard(parent) {
  const {role} = active;
  const keys = [['torso','躯干'], ['neck','颈部'], ['left-arm','左臂'], ['right-arm','右臂'],
    ['hands','双手'], ['rear-leg','后腿'], ['front-leg','前腿']];
  const ctx = canvas(parent, 'anatomy-parts', '躯干与四肢分层', 4 * 294 + 12, 2 * 490 + 48);
  const cards = [['原姿态完整结构', role.body], ...keys.map(([key, label])=>[label, choose(role.anatomy, [key])])];
  for (const [i, [label, layers]] of cards.entries()) {
    const x = 12 + i % 4 * 294, y = 62 + Math.floor(i / 4) * 490;
    text(ctx, label, x, y - 9);
    await paint(ctx, layers, x, y, 2);
  }
}

async function revisionBoard(parent) {
  const {role} = active;
  const ctx = canvas(parent, 'revision', '上一轮与本轮全套', 588, 527);
  text(ctx, role.prior.version, 10, 48);
  text(ctx, active.plan.version, 297, 48);
  await paint(ctx, [role.prior], 10, 59, 2);
  await paint(ctx, role.full, 297, 59, 2);
}

function option(value, label) {
  const item = element('option', label);
  item.value = value;
  return item;
}

function download(name, data) {
  const href = URL.createObjectURL(new Blob([JSON.stringify(data)], {type:'application/json'}));
  const anchor = element('a');
  anchor.href = href;
  anchor.download = name;
  anchor.click();
  setTimeout(()=>URL.revokeObjectURL(href), 1000);
}

function evidenceMetadata() {
  const {plan, role, planSha256} = active;
  return {schema:regionalProtocol, rulesVersion:regionalRules, round:plan.round, role:role.id,
    planSha256, sampleSha256:plan.sampleSha256, inputHash:role.inputHash, seed:plan.seed};
}

function waitForDraw(button, action) {
  button.addEventListener('click', async () => {
    button.disabled = true;
    try { await action(); }
    catch (error) { status.textContent = error.message; status.dataset.state = 'error'; }
    finally { button.disabled = false; }
  });
}

waitForDraw(byId('export-proof'), () => {
  const data = evidenceMetadata();
  const boards = [...captures].map(([id, {board, label}]) => ({
    id, label, width:board.width, height:board.height, png:board.toDataURL('image/png').split(',')[1],
  }));
  download('fashion-r' + (data.round - 60) + '-' + data.role + '-regional-proof.json', {...data, boards});
});

waitForDraw(byId('export-draft'), () => {
  const data = evidenceMetadata();
  const criteria = Object.fromEntries([...draftFields].map(([key, input]) => [key, {
    score:input.score.value === '' ? null : Number(input.score.value),
    observation:input.observation.value.trim(), action:input.action.value.trim(),
  }]));
  download('fashion-r' + (data.round - 60) + '-' + data.role + '-regional-draft.json', {...data, criteria});
});

async function start() {
  const query = new URLSearchParams(location.search);
  const index = await (await read('/review-rounds/regional-index.json')).json();
  const round = Number(query.get('round') ?? index.latest);
  const entry = index.rounds.find(row=>row.round === round);
  if (!entry) throw new Error('本轮审核图证待冻结');
  const response = await read(entry.plan);
  const bytes = await response.arrayBuffer();
  const planSha256 = await digest(bytes);
  const plan = JSON.parse(new TextDecoder().decode(bytes));
  if (planSha256 !== entry.sha256 || plan.schema !== regionalProtocol || plan.rulesVersion !== regionalRules
    || plan.round !== round || plan.nats.length !== 5 || plan.roles.length !== 13) throw new Error('审核清单与冻结版本不一致');
  const role = plan.roles.find(row=>row.id === query.get('character')) ?? plan.roles[0];
  const v2 = plan.assessmentRules === '2026-12-02-regional-v2';
  let report;
  const reportPath = resultsRoot + plan.version + '/' + role.id + '/review.json';
  const published = await fetch(reportPath, {cache:'no-store'});
  if (published.ok && published.headers.get('content-type')?.includes('application/json')) {
    const candidate = await published.json();
    if (candidate.schema === (v2 ? 'fashion-regional-review-v2' : regionalProtocol) && candidate.status === 'signed' && candidate.planSha256 === planSha256
      && candidate.inputHash === role.inputHash && candidate.role === role.id && candidate.round === plan.round) report = candidate;
  }
  active = {plan, role, planSha256, report};
  byId('seed').textContent = plan.version + ' · ' + role.title + ' · 5 套原生共用随机种子 ' + plan.seed;
  roundInput.replaceChildren(...index.rounds.map(row=>option(row.round, row.version)));
  roleInput.replaceChildren(...plan.roles.map(row=>option(row.id, row.title)));
  roundInput.value = String(plan.round);
  roleInput.value = role.id;
  const navigate = () => {
    const target = new URL(location.href);
    target.searchParams.set('round', roundInput.value);
    target.searchParams.set('character', roleInput.value);
    location.assign(target);
  };
  roundInput.addEventListener('change', navigate);
  roleInput.addEventListener('change', navigate);
  const scores = v2 ? report?.evaluation?.scores : report?.scores;
  const a = section('integration', v2 ? '融入与画风' : '融入度', scores?.integration?.total);
  const b = section('fidelity', v2 ? '设计还原' : '还原度', scores?.[v2 ? 'design' : 'fidelity']?.total);
  const c = section('humanStructure', v2 ? '独立素体与带衣结构' : '人体结构', scores?.[v2 ? 'body' : 'humanStructure']?.total);
  const tasks = [];
  if (v2) {
    if (scores) {
      a.append(element('p', `融入 ${scores.integration.total} · 画风与细节接近 ${scores.style.total}`));
      c.append(element('p', `独立素体 ${scores.body.total} · 带衣结构 ${scores.clothed.total}`));
    }
    byId('export-draft').hidden = true;
    tasks.push(stageAtOne(row(a, '五套原生与本轮角色的 1× 对照')));
    for (const [slot, label] of [['face', '独立换脸'], ['features', '独立换表情']]) {
      const fit = role.avatarFits[slot];
      tasks.push(assemblyBoard(row(a, label), 'avatar-' + slot, label, fit.states, [25, 0, 93, 77],
        `共用原生 ${fit.nativeContext.toUpperCase()} · ${fit.nativeId} · ${fit.registration}`));
    }
    tasks.push(assemblyBoard(row(c, '同姿态穿脱实装'), 'clothing-fit', '同姿态穿脱实装', role.garmentFits, [37, 51, 77, 103]));
  }
  for (const [id, label, weight] of integrationCriteria) {
    const item = row(a, label, weight, 'regional');
    tasks.push(comparisons(item, id, label));
    if (!v2) feedback(item, 'integration', id, label);
  }
  const notes = element('div', '', 'source-links');
  role.notes.forEach(note=>notes.append(link(note.source.split('/').slice(2).join('/'), note.url)));
  b.append(notes);
  const groups = [...fidelityCriteria.map(([id, , weight])=>[id, weight]), ['supplemental', 0]];
  for (const [group, weight] of groups) {
    const refs = role.references.filter(ref=>ref.group===group);
    for (const ref of refs) {
      const item = row(b, ref.label, weight && Number((weight / refs.length).toFixed(2)), 'reference');
      tasks.push(referenceBoard(item, ref));
      const sources = element('div', '', 'source-links');
      sources.append(link('原尺寸参考', ref.url));
      item.append(sources);
      if (!v2) feedback(item, 'fidelity', ref.id, ref.label);
    }
  }
  tasks.push(comparisons(row(c, '五套原生与本轮的独立人体', undefined, 'regional'), 'structure', '独立人体对照'));
  tasks.push(anatomyBoard(row(c, '本轮躯干与四肢分层', undefined, 'regional')));
  if (!v2) for (const [id, label, weight] of structureCriteria) feedback(row(c, label, weight), 'humanStructure', id, label);
  tasks.push(revisionBoard(row(c, '上一轮与本轮原姿态')));
  await Promise.all(tasks);
  if (report) {
    const feedbackLink = byId('feedback');
    feedbackLink.href = resultsRoot + plan.version + '/' + role.id + '/feedback.md';
    feedbackLink.hidden = false;
    byId('export-draft').hidden = true;
  }
  byId('actions').hidden = false;
  status.textContent = report ? '独立评委已签发。' : '对照已就绪，等待独立评委签发。';
  status.dataset.state = 'ready';
}

start().catch(error=>{ status.textContent = error.message; status.dataset.state = 'error'; });

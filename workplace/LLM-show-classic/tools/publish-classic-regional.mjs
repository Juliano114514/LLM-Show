import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {sharp} from './pixel-svg.mjs';
import {
  evidenceSchema, fidelityCriteria, integrationCriteria, reviewSchema, ruleVersion, structureCriteria, thresholds, weightedTotal,
} from '../../frontend/classic/src/regional-review-contract.mjs';

const results = fileURLToPath(new URL('../results/', import.meta.url));
const root = '/workplace/LLM-show-classic/results';
const [round, ...selected] = process.argv.slice(2);
if (!/^R(?:1[6-9]|20)$/.test(round ?? '')) throw Error('Usage: node tools/publish-classic-regional.mjs R16 [role …]');
const dir = path.join(results, round);
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const digest = async file => sha(await fs.readFile(file));
const read = async file => JSON.parse(await fs.readFile(file, 'utf8'));
const save = (file, data) => fs.writeFile(file, JSON.stringify(data, null, 2) + '\n');
const exists = file => fs.access(file).then(() => true, () => false);
const escape = text => String(text).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const planFile = path.join(dir, 'regional-sampling.json');
const nativeFile = path.join(dir, 'regional-native.json');
const [plan, native, planSha, nativeSha] = await Promise.all([read(planFile), read(nativeFile), digest(planFile), digest(nativeFile)]);
const roles = selected.length ? selected : plan.characters;
if (native.planSha256 !== planSha || plan.ruleVersion !== ruleVersion || native.seed !== plan.seed ||
    roles.some(role => !plan.characters.includes(role))) throw Error('抽样、原生证据或角色不符');

function validateRows(rows, ids, label) {
  if (!Array.isArray(rows) || rows.length !== ids.length || new Set(rows.map(row => row.id)).size !== ids.length ||
      ids.some(id => !rows.some(row => row.id === id))) throw Error(`${label} 缺少分项或存在重复`);
  for (const row of rows) {
    if (typeof row.score !== 'number' || !Number.isFinite(row.score) || row.score < 0 || row.score > 100 ||
        typeof row.observation !== 'string' || !row.observation.trim() ||
        typeof row.revision !== 'string' || !row.revision.trim() ||
        !Array.isArray(row.evidence) || !row.evidence.length || row.evidence.some(item => typeof item !== 'string' || !item.trim())) {
      throw Error(`${label}/${row.id} 缺少有效分数、观察、建议或证据`);
    }
  }
}

function validateEvidence(origin) {
  const paths = new Map();
  function gather(value) {
    if (!value || typeof value !== 'object') return;
    if (value.src?.startsWith(root + '/') && (value.sha256 || value.artworkHash)) {
      const relative = value.src.slice(root.length + 1);
      if (relative.split('/').some(part => !part || part === '..' || part.includes('\\'))) throw Error(`无效证据资源 ${value.src}`);
      const retained = relative.replace(/^R10\/_review-base\//, 'R15/_review-base/');
      const file = path.join(results, relative);
      const hash = value.sha256 || value.artworkHash;
      if (paths.has(file) && paths.get(file).hash !== hash) throw Error(`证据版本冲突 ${value.src}`);
      paths.set(file, {hash, retained: path.join(results, retained)});
    }
    Object.values(value).forEach(gather);
  }
  gather(origin);
  return Promise.all([...paths].map(async ([file, {hash, retained}]) => {
    if (await digest(await exists(file) ? file : retained) !== hash) throw Error(`证据文件哈希不符 ${file}`);
  }));
}

async function record(role) {
  const folder = path.join(dir, role);
  const evidenceFile = path.join(folder, 'regional/evidence.json');
  const reviewFile = path.join(folder, 'regional/review.json');
  if (!await exists(reviewFile)) return {role, status: await exists(evidenceFile) ? 'pending-review' : 'pending-art'};
  const [report, evidence, evidenceSha, reviewSha, artworkSha] = await Promise.all([
    read(reviewFile), read(evidenceFile), digest(evidenceFile), digest(reviewFile), digest(path.join(folder, 'frozen.json')),
  ]);
  if (report.schema !== reviewSchema || report.ruleVersion !== ruleVersion || report.round !== round || report.role !== role ||
      report.reviewer !== plan.judge || report.seed !== plan.seed || !Number.isFinite(Date.parse(report.reviewedAt)) ||
      report.evidenceSha256 !== evidenceSha || evidence.schema !== evidenceSchema || evidence.round !== round ||
      evidence.role !== role || evidence.seed !== plan.seed || evidence.planSha256 !== planSha || evidence.nativeSha256 !== nativeSha ||
      evidence.artworkSha256 !== artworkSha || evidence.completeHash !== await digest(path.join(folder, 'src/character.png')) ||
      evidence.bodyHash !== await digest(path.join(folder, 'src/body.png'))) throw Error(`${round}/${role} 报告与实际冻结证据不符`);
  await validateEvidence(evidence);
  const scores = {};
  const rubric = {integration: integrationCriteria, fidelity: fidelityCriteria, humanStructure: structureCriteria};
  if (Object.keys(report.caps ?? {}).some(key => !Object.hasOwn(rubric, key))) throw Error('未知封顶项目');
  for (const [key, criteria] of Object.entries(rubric)) {
    const rows = report[key];
    const fidelity = key === 'fidelity';
    validateRows(rows, fidelity ? evidence.references.map(ref => ref.id) : criteria.map(([id]) => id), `${role}/${key}`);
    const original = weightedTotal(criteria, id => {
      const matched = fidelity
        ? rows.filter(row => evidence.references.some(ref => ref.id === row.id && ref.group === id && !ref.alternate))
        : rows.filter(row => row.id === id);
      if (!matched.length) throw Error(`${role} 缺少 ${id} 同版参考分`);
      return matched.reduce((sum, row) => sum + row.score, 0) / matched.length;
    });
    const cap = report.caps?.[key];
    if (cap && (cap.score !== thresholds[key] - 1 || typeof cap.reason !== 'string' || !cap.reason.trim())) throw Error(`${role}/${key} 封顶未注明有效原因`);
    scores[key] = {original, final: cap ? Math.min(original, cap.score) : original, ...(cap && {cap})};
  }
  const status = Object.entries(scores).every(([key, score]) => score.final >= thresholds[key]) ? 'passed' : 'needs_repair';
  return {role, name: evidence.name, status, scores, evidenceSha256: evidenceSha, reviewSha256: reviewSha, artworkSha256: artworkSha};
}

async function refreshVersionIndex() {
  const directories = (await fs.readdir(results, {withFileTypes: true}))
    .filter(entry => entry.isDirectory() && /^R\d\d$/.test(entry.name))
    .map(entry => entry.name).sort().reverse();
  const releases = [];
  for (const version of directories) {
    const file = path.join(results, version, 'version.json');
    if (!await exists(file)) continue;
    const data = await read(file);
    if (data.complete && await exists(path.join(results, version, 'index.html'))) {
      releases.push({version, round: Number(version.slice(1)), path: `${version}/index.html`, latest: releases.length === 0,
        characters: data.total ?? data.required});
    }
  }
  if (!releases.length) throw Error('没有可发布的已签发轮次');
  await save(path.join(results, 'versions.json'), [...releases].reverse());
  const {version: latest} = releases[0];
  const navigation = releases.map(({version, path: href}) => `<a href="${href}">${version}</a>`).join('');
  await fs.writeFile(path.join(results, 'index.html'), `<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Classic · 版本与评审</title><link rel="stylesheet" href="../../frontend/portal.css">
<main><p class="back"><a href="../../index.html">LLM Show 总入口</a></p><h1>Classic · 经典款</h1>
<p>${latest} 为最新签发轮次。</p><nav class="rounds" aria-label="版本">${navigation}</nav>
<a class="overview" href="${latest}/index.html"><img src="${latest}/overview.png" alt="Classic ${latest} 角色全览" loading="lazy"></a>
<div class="actions"><a class="primary" href="http://127.0.0.1:5173/regional-review.html">区域审核台</a>
<a href="../rating-rules/index.html">评分规则</a></div></main></html>`);
  await fs.writeFile(path.join(results, 'README.md'), [
    '# Classic 版本与评审', '',
    '[区域审核台](http://127.0.0.1:5173/regional-review.html) · [版本总览](index.html) · [评分规则](../rating-rules/README.md)', '',
    ...releases.map(row => `- [${row.version}](${row.path})${row.latest ? ' · 最新签发' : ''}`),
  ].join('\n') + '\n');
}

const rows = await Promise.all(roles.map(record));
if (selected.length) {
  console.log(JSON.stringify(rows, null, 2));
} else {
  const signed = rows.filter(row => row.scores);
  const calibrationPath = path.join(dir, 'regional-native-review.json');
  let calibrationSha256;
  if (await exists(calibrationPath)) {
    const calibration = await read(calibrationPath);
    if (calibration.round !== round || calibration.seed !== plan.seed || calibration.reviewer !== plan.judge ||
        calibration.nativeEvidenceSha256 !== nativeSha) throw Error('原生校准与实际证据不符');
    validateRows(calibration.cases, ['N1', 'N2', 'N3', 'N4', 'N5'], '原生校准');
    if (calibration.cases.some(row => row.score !== 100)) throw Error('原生校准尚有无效样本');
    await validateEvidence(native);
    calibrationSha256 = await digest(calibrationPath);
  }
  const complete = signed.length === plan.characters.length && Boolean(calibrationSha256);
  const output = {version: round, ruleVersion, judge: plan.judge, seed: plan.seed, planSha256: planSha, nativeSha256: nativeSha,
    calibrationSha256, total: rows.length, reviewed: signed.length, complete, characters: rows};
  await save(path.join(dir, 'version.json'), output);
  if (complete) {
    const tiles = rows.map(({role}, index) => ({input: path.join(dir, role, 'src/character.png'), left: index % 7 * 140, top: Math.floor(index / 7) * 226}));
    await sharp({create: {width: 980, height: 452, channels: 4, background: '#eeebf1'}}).composite(tiles).png().toFile(path.join(dir, 'overview.png'));
    const entries = rows.map(({role, name, scores, status}) => {
      const url = `http://127.0.0.1:5173/regional-review.html?round=${round}&amp;character=${role}`;
      return `<tr><th scope="row"><a href="${url}">${escape(name)}</a></th>${Object.values(scores).map(({final}) => `<td>${final.toFixed(2)}</td>`).join('')}<td>${status === 'passed' ? '通过' : '需返修'}</td><td><a href="${role}/regional/review.json">签发报告</a> · <a href="${role}/changes.md">改稿记录</a></td></tr>`;
    });
    await fs.writeFile(path.join(dir, 'index.html'), `<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Classic ${round}</title><link rel="stylesheet" href="../../../frontend/portal.css">
<main><p><a href="../index.html">Classic 各轮</a></p><h1>Classic ${round}</h1>
<p><a href="http://127.0.0.1:5173/regional-review.html?round=${round}">区域审核台</a> · <a href="regional-native-review.json">五套原生校准</a> · <a href="version.json">本轮签发索引</a></p>
<img src="overview.png" alt="${round} 角色全览"><table><thead><tr><th>角色</th><th>融入度</th><th>还原度</th><th>人体结构</th><th>判定</th><th>记录</th></tr></thead><tbody>${entries.join('')}</tbody></table></main></html>`);
    await refreshVersionIndex();
  }
  console.log(JSON.stringify({round, complete, reviewed: signed.length, total: rows.length, passed: signed.filter(row => row.status === 'passed').length}));
}

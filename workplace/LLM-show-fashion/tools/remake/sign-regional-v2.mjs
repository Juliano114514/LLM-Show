import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {root, runtime, judge, sha, json, jsonBytes, writeStable} from './regional-round.mjs';

// Evidence may retain the v1 transport schema. Scores are never imported from it.
export const protocol = 'fashion-regional-review-v2';
export const rulesVersion = '2026-12-02-regional-v2';
export const regionCriteria = [
  ['overall', '五套原生与全套', 10], ['hair', '发型单件', 10], ['top', '上装单件', 10],
  ['bottom', '下装单件', 10], ['head', '头', 8], ['shoulder', '肩', 7], ['neck', '颈', 6],
  ['elbow', '肘', 7], ['wrist', '手腕', 8], ['ankle', '脚踝', 6], ['upper', '上半身', 9], ['lower', '下半身', 9],
];
export const designCriteria = [
  ['portrait', '标准立绘', 20], ['turnaround', 'A-Pose 三视图', 10], ['bodyReference', '标准人体参考', 5],
  ['studyHair', '发型分解', 15], ['studyGarment', '服装单件与节点', 17],
  ['studyLayers', '逐层叠穿', 18], ['studyAccessories', '配饰细节', 15],
];
export const bodyCriteria = [
  ['proportion', '原生比例与几何体面', 20], ['joints', '双侧关节与肢段连续', 25],
  ['support', '重心、动作自然度与接触', 20], ['surface', '原生轮廓、线条和肤面', 20],
  ['pose', '标准立绘姿态还原', 15],
];
export const clothedCriteria = [
  ['proportion', '轮廓、比例与几何体面', 20], ['joints', '关节层次与转折', 20],
  ['support', '承重、重心与肢体接触', 20], ['fabric', '衣物层叠、受力与褶向', 25],
  ['light', '轮廓收笔、明暗与材质转面', 15],
];
const labels = {integration:'融入', design:'设计还原', style:'画风与细节接近', body:'独立素体', clothed:'带衣结构'};
const limits = {integration:98, design:95, style:95, body:95, clothed:95};
const pairedRegions = new Set(['shoulder', 'elbow', 'wrist', 'ankle']);
const extraBoardIds = ['stage-1x', 'avatar-face', 'avatar-features', 'clothing-fit'];
const checkNames = ['nativeCalibration', 'faceOnAI', 'faceOnNative', 'expressionOnAI', 'expressionOnNative',
  'restoration', 'layering', 'bodyComparators'];
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const requireThat = (condition, message) => { if (!condition) throw new Error(message); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const floor2 = number => Math.floor(number * 100 + 1e-8) / 100;
const inline = value => String(value ?? '').replaceAll(/\r?\n/g, ' ').replaceAll('|', '\\|');

export function v2Paths(version) {
  requireThat(/^R(?:2[6-9]|3[0-5])$/.test(version ?? ''), 'v2 仅接受已授权范围 R26–R35');
  const round = Number(version.slice(1)) + 60;
  const result = path.join(root, 'results', version);
  return {version, round, result, scoring:path.join(result, 'scoring'),
    frozen:path.join(runtime, 'review-rounds', 'round-' + round)};
}

async function verifiedRuntimeAsset(url, hash, prefix) {
  requireThat(nonempty(url) && url.startsWith(prefix) && !url.includes('..')
    && /^\/[a-z0-9_./-]+$/i.test(url), '非法冻结资源路径 ' + url);
  const bytes = await fs.readFile(path.join(runtime, url.slice(1)));
  requireThat(sha(bytes) === hash, '冻结资源指纹失配 ' + url);
  return bytes;
}

export async function regionalV2Inputs(version, id) {
  requireThat(/^[a-z]+$/.test(id ?? ''), '角色标识无效');
  const paths = v2Paths(version);
  const directory = path.join(paths.result, id);
  const [planBytes, sampleBytes, evidenceBytes, seedBytes, catalogBytes] = await Promise.all([
    fs.readFile(path.join(paths.frozen, 'regional/plan.json')), fs.readFile(path.join(paths.result, 'sample.json')),
    fs.readFile(path.join(directory, 'browser/evidence.json')), fs.readFile(path.join(paths.scoring, 'regional-seed.json')),
    fs.readFile(path.join(paths.frozen, 'catalog.json')),
  ]);
  const plan = JSON.parse(planBytes), sample = JSON.parse(sampleBytes), evidence = JSON.parse(evidenceBytes);
  const seed = JSON.parse(seedBytes), catalog = JSON.parse(catalogBytes);
  const role = plan.roles?.find(entry => entry.id === id);
  requireThat(role && plan.round === paths.round && sample.round === paths.round && evidence.round === paths.round
    && plan.assessmentRules === rulesVersion
    && seed.round === paths.round && seed.seedCount === 1 && seed.judge === judge && /^[a-f0-9]{48}$/.test(seed.seed)
    && sample.judge === judge && sample.seedCount === 1 && sample.status === 'native-signed'
    && [plan.seed, sample.seed, evidence.seed].every(value => value === seed.seed)
    && evidence.role === id && evidence.inputHash === role.inputHash
    && evidence.planSha256 === sha(planBytes) && evidence.sampleSha256 === sha(sampleBytes)
    && plan.sampleSha256 === sha(sampleBytes) && plan.catalogSha256 === sha(catalogBytes)
    && catalog.characters?.find(entry => entry.id === id)?.inputHash === role.inputHash,
  '轮次、唯一 seed、角色或冻结输入失配');
  requireThat(plan.roles.length === 13 && new Set(plan.roles.map(entry => entry.id)).size === 13
    && same(sample.roster, plan.roles.map(entry => entry.id)) && plan.nats?.length === 5
    && same(plan.nats.map(entry => entry.id), ['n1', 'n2', 'n3', 'n4', 'n5'])
    && sample.contexts?.length === 5, '全员名单或固定五套原生不完整');
  const natives = plan.nats.map(look => ({id:look.id, pose:look.pose, parts:look.parts}));
  requireThat(same(natives, evidence.nativeContexts), '图证原生顺序或部件失配');
  for (let index = 0; index < 5; index++) {
    const context = sample.contexts[index];
    const parts = Object.fromEntries(Object.entries(context.sources).filter(([slot]) => !slot.startsWith('body.'))
      .map(([slot, source]) => [slot, source.id]));
    requireThat(context.id === natives[index].id && context.calibration === 100
      && same(parts, natives[index].parts), '原生校准或实际装配不一致 ' + index);
  }
  const expectedReferences = role.references.map(({id, source, sha256}) => ({id, source, sha256}));
  requireThat(same(expectedReferences, evidence.references), '逐图参考列表失配');
  const prefix = '/review-rounds/round-' + paths.round + '/';
  function fitAssets(value) {
    if (!value || typeof value !== 'object') return [];
    if (Array.isArray(value)) return value.flatMap(fitAssets);
    return [...(nonempty(value.url) && nonempty(value.sha256) ? [value] : []), ...Object.values(value).flatMap(fitAssets)];
  }
  const interfaceAssets = [...fitAssets(role.avatarFits), ...fitAssets(role.garmentFits)];
  requireThat(interfaceAssets.length > 0 && role.avatarFits && role.garmentFits, '缺少冻结头像和穿脱实际装配');
  requireThat(plan.defaultNative, '缺少冻结的原生默认素体');
  const assets = [...role.references, ...(role.notes ?? []), ...(plan.rules ?? []), ...interfaceAssets, plan.defaultNative, role.prior,
    ...role.full, ...role.body, ...role.anatomy,
    ...plan.nats.flatMap(look => [...look.full, ...look.body])];
  const assetBytes = new Map();
  for (const asset of assets) {
    if (!assetBytes.has(asset.url)) assetBytes.set(asset.url, await verifiedRuntimeAsset(asset.url, asset.sha256, prefix));
    else requireThat(sha(assetBytes.get(asset.url)) === asset.sha256, '同路径资产指纹冲突');
  }
  for (const file of ['SCORING.md', 'PROCESS.md', 'ITERATION_RULES.md', 'HUMAN_STRUCTURE.md', 'REVIEW_PROTOCOL.md']) {
    requireThat(plan.rules?.some(rule => rule.file === file), '缺少冻结规则 ' + file);
  }
  const scoringRule = plan.rules.find(rule => rule.file === 'SCORING.md');
  requireThat(assetBytes.get(scoringRule.url).toString('utf8').includes(rulesVersion), '冻结评分规则尚未升至 v2');
  const sections = (role.notes ?? []).filter(note => note.source?.includes('/fashion-design/') && !note.source.endsWith('/README.md'))
    .flatMap(note => [...assetBytes.get(note.url).toString('utf8').matchAll(/^#{2,6}[ \t]+(\d+\.\d+(?:\.\d+)*)[ \t]+(.+)$/gm)]
      .map(match => ({source:note.source, section:match[1], component:match[2].trim()})));
  requireThat(sections.length > 0, '未冻结本角色 Fashion 分册');
  const expectedBoards = [...regionCriteria.map(([key]) => key), ...role.references.map(ref => ref.id),
    'structure', 'anatomy-parts', 'revision', ...extraBoardIds];
  requireThat(Array.isArray(evidence.boards) && new Set(evidence.boards.map(board => board.id)).size === evidence.boards.length
    && expectedBoards.every(key => evidence.boards.some(board => board.id === key)), '必审区域、参考或人体图证缺项');
  for (const board of evidence.boards) {
    requireThat(/^[a-z0-9-]+$/.test(board.id) && board.file === board.id + '.png', '非法图证文件');
    const bytes = await fs.readFile(path.join(directory, 'browser', board.file));
    requireThat(sha(bytes) === board.sha256 && bytes.length >= 24
      && bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a'
      && bytes.readUInt32BE(16) === board.width && bytes.readUInt32BE(20) === board.height,
    'PNG 图证指纹或尺寸失配 ' + board.id);
  }
  const meta = {schema:protocol, rulesVersion, round:paths.round, role:id, inputHash:role.inputHash, seed:seed.seed,
    planSha256:sha(planBytes), sampleSha256:sha(sampleBytes), evidenceSha256:sha(evidenceBytes), seedSha256:sha(seedBytes),
    transportSchema:plan.schema, transportRulesVersion:plan.rulesVersion};
  return {...paths, directory, plan, role, sample, evidence, meta, sections};
}

function definitions(context) {
  const regions = regionCriteria.map(([id, label, weight]) => ({id, label, weight}));
  const design = context.role.references.map(ref => ({id:ref.id, label:ref.label, group:ref.group, source:ref.source,
    weight:(designCriteria.find(([group]) => group === ref.group)?.[2] ?? 0)
      / context.role.references.filter(item => item.group === ref.group).length}));
  return {integration:regions, design, style:regions,
    body:bodyCriteria.map(([id, label, weight]) => ({id, label, weight})),
    clothed:clothedCriteria.map(([id, label, weight]) => ({id, label, weight}))};
}

function requireEvidence(context, row, key) {
  requireThat(Array.isArray(row.evidence) && row.evidence.length > 0
    && row.evidence.every(id => context.evidence.boards.some(board => board.id === id)), '缺少已绑定图证 ' + key);
  requireThat(nonempty(row.observation) && nonempty(row.action), '缺观察或修改/保留意见 ' + key);
}

export function evaluateV2Draft(context, draft) {
  requireThat(draft.role === context.role.id && draft.rulesVersion === rulesVersion, '草稿角色或规则版本错误');
  requireThat(same(draft.reviewedBoards, context.evidence.boards.map(board => board.id))
    && same(draft.reviewedReferences, context.role.references.map(ref => ref.id)), '必须按冻结清单阅齐图证和每张参考');
  const defs = definitions(context);
  const keys = Object.entries(defs).flatMap(([domain, rows]) => rows.map(row => domain + '/' + row.id));
  requireThat(same(Object.keys(draft.criteria ?? {}).sort(), [...keys].sort()), '五域分项缺失或多余');
  const findings = draft.findings ?? [];
  requireThat(Array.isArray(findings) && new Set(findings.map(item => item.id)).size === findings.length, '问题编号重复');
  for (const finding of findings) {
    requireThat(/^[a-z0-9][a-z0-9-]{2,60}$/i.test(finding.id ?? '')
      && keys.includes(finding.domain + '/' + finding.criterion)
      && ['component', 'location', 'layer', 'side', 'source', 'observation', 'action', 'regression']
        .every(key => nonempty(finding[key])), '问题缺少范围、实际层、侧别、来源、改法或复验 ' + finding.id);
    requireEvidence(context, finding, finding.id);
  }
  const used = new Map();
  function mark(row, key, allowNA = false) {
    requireThat(row && ['scored', 'pending', ...(allowNA ? ['not_applicable'] : [])].includes(row.status), '分项状态错误 ' + key);
    requireEvidence(context, row, key);
    if (row.status !== 'scored') {
      requireThat(row.score === null && !(row.deductions?.length), '待审或不适用不得填分 ' + key);
      return {...row, score:null};
    }
    requireThat(Number.isFinite(row.score) && row.score >= 0 && row.score <= 100 && Number.isInteger(row.score * 2), '分项须为 0–100 的半分数 ' + key);
    requireThat(Array.isArray(row.deductions), '缺少扣分明细 ' + key);
    let deduction = 0;
    const local = new Set();
    for (const entry of row.deductions) {
      const finding = findings.find(item => item.id === entry.finding);
      requireThat(finding && finding.domain + '/' + finding.criterion === key
        && Number.isFinite(entry.points) && entry.points > 0 && Number.isInteger(entry.points * 2)
        && !local.has(entry.finding), '扣分必须引用本项明确问题 ' + key);
      local.add(entry.finding);
      const rootKey = finding.domain + '/' + (finding.rootCause ?? finding.id);
      requireThat(!used.has(rootKey) || used.get(rootKey) === key, '同域同根因跨项重复扣分 ' + rootKey);
      used.set(rootKey, key);
      deduction += entry.points;
    }
    requireThat(row.score === 100 - deduction, '原分与逐点扣分不一致 ' + key);
    return row;
  }
  const scores = {};
  for (const [domain, rows] of Object.entries(defs)) {
    const items = {};
    for (const definition of rows) {
      const key = domain + '/' + definition.id, row = draft.criteria[key];
      let item;
      if (row.sides) {
        requireThat(same(Object.keys(row.sides).sort(), ['screenLeft', 'screenRight']), '左右必须明确分别登记 ' + key);
        const sides = Object.fromEntries(Object.entries(row.sides).map(([side, value]) => [side, mark(value, key, true)]));
        const applicable = Object.values(sides).filter(side => side.status !== 'not_applicable');
        requireThat(applicable.length > 0, '必审分项不能双侧不适用 ' + key);
        const pending = applicable.some(side => side.status === 'pending');
        const score = pending ? null : Math.min(...applicable.map(side => side.score));
        requireThat(row.score === score && row.status === (pending ? 'pending' : 'scored'), '双侧须取较低侧，缺证则待审 ' + key);
        requireEvidence(context, row, key);
        item = {...row, sides, score};
      } else {
        requireThat(!(['integration', 'style'].includes(domain) && pairedRegions.has(definition.id)), '本区域须逐侧评分 ' + key);
        item = mark(row, key);
      }
      items[definition.id] = {...definition, ...item};
    }
    const weighted = Object.values(items).filter(item => item.weight > 0);
    requireThat(Math.abs(weighted.reduce((sum, item) => sum + item.weight, 0) - 100) < 1e-7, '权重不等于100 ' + domain);
    const missing = weighted.some(item => item.score === null);
    let arithmetic = null;
    if (!missing) {
      arithmetic = domain === 'design' ? floor2(designCriteria.reduce((sum, [group, , weight]) => {
        const peers = weighted.filter(item => item.group === group);
        requireThat(peers.length > 0, '设计参考组缺失 ' + group);
        return sum + peers.reduce((value, item) => value + item.score, 0) / peers.length * weight / 100;
      }, 0)) : floor2(weighted.reduce((sum, item) => sum + item.score * item.weight / 100, 0));
    }
    let cap = null;
    if (draft.caps?.[domain]) {
      requireThat(findings.some(item => item.id === draft.caps[domain] && item.domain === domain), '封顶缺少本域明确图证');
      cap = {finding:draft.caps[domain], ceiling:domain === 'integration' ? 97 : 94};
    }
    const total = arithmetic === null ? null : cap ? Math.min(arithmetic, cap.ceiling) : arithmetic;
    scores[domain] = {arithmetic, total, threshold:limits[domain], cap, status:total === null ? 'pending' : total >= limits[domain] ? 'passed' : 'needs_repair', items};
  }
  requireThat(Object.keys(draft.caps ?? {}).every(domain => domain in defs), '未知封顶域');
  const checks = {};
  requireThat(same(Object.keys(draft.checks ?? {}).sort(), [...checkNames].sort()), '必审校准/头像/复原/穿脱/人体对照缺项');
  for (const key of checkNames) {
    const row = draft.checks[key];
    requireThat(['complete', 'pending'].includes(row?.status), '必审证据状态错误 ' + key);
    requireEvidence(context, row, key);
    const required = key.startsWith('faceOn') ? 'avatar-face' : key.startsWith('expressionOn') ? 'avatar-features'
      : key === 'layering' ? 'clothing-fit' : key === 'nativeCalibration' ? 'stage-1x' : null;
    requireThat(!required || row.evidence.includes(required), '必审状态缺指定实际装配图 ' + key);
    requireThat(key !== 'restoration' || ['avatar-face', 'avatar-features'].every(id => row.evidence.includes(id)), '复原须核脸和表情两组');
    checks[key] = row;
  }
  const components = draft.components ?? [];
  const componentKey = row => row.source + '#' + row.section;
  requireThat(same(components.map(componentKey).sort(), context.sections.map(componentKey).sort()), '本角色分册逐件记录缺失或重复');
  for (const part of components) {
    requireThat(['fits', 'defect', 'pending', 'not_applicable'].includes(part.status) && nonempty(part.side), '分件须有侧别和判断');
    requireEvidence(context, part, componentKey(part));
    requireThat(part.status !== 'defect' || findings.some(item => item.id === part.finding), '分件缺陷未关联修改意见');
  }
  const pending = Object.values(scores).some(row => row.status === 'pending')
    || Object.values(checks).some(row => row.status === 'pending') || components.some(row => row.status === 'pending');
  const failed = Object.values(scores).some(row => row.status === 'needs_repair');
  const fidelity = scores.design.total === null || scores.style.total === null ? null : Math.min(scores.design.total, scores.style.total);
  const humanStructure = scores.body.total === null || scores.clothed.total === null ? null : Math.min(scores.body.total, scores.clothed.total);
  return {scores, fidelity, humanStructure, checks, components, findings, verdict:pending ? 'pending' : failed ? 'needs_repair' : 'passed'};
}

export function templateV2Draft(context) {
  const empty = () => ({status:'pending', score:null, evidence:[], observation:'', action:'', deductions:[]});
  const criteria = {};
  for (const [domain, rows] of Object.entries(definitions(context))) for (const row of rows) {
    criteria[domain + '/' + row.id] = { ...empty(),
      ...(['integration', 'style'].includes(domain) && pairedRegions.has(row.id)
        ? {sides:{screenLeft:empty(), screenRight:empty()}} : {})};
  }
  return {role:context.role.id, rulesVersion, reviewedBoards:[], reviewedReferences:[], criteria,
    checks:Object.fromEntries(checkNames.map(key => [key, {status:'pending', evidence:[], observation:'', action:''}])),
    components:context.sections.map(row => ({...row, side:'', status:'pending', evidence:[], observation:'', action:''})),
    caps:{}, findings:[]};
}

function feedback(context, evaluated) {
  const lines = ['# ' + context.version + ' · ' + context.role.title + ' v2 评审', '',
    '评委 ' + judge + ' · ' + rulesVersion + ' · seed ' + context.plan.seed, '',
    '规则、成品、素体、分层、原生与图证指纹见 review.json；取证者 ' + context.evidence.capture + '。', '',
    '裁定：' + evaluated.verdict + '。还原取低值 ' + (evaluated.fidelity ?? 'pending')
      + '；人体结构取低值 ' + (evaluated.humanStructure ?? 'pending') + '。', ''];
  for (const [domain, table] of Object.entries(evaluated.scores)) {
    lines.push('## ' + labels[domain], '', '算术分 ' + (table.arithmetic ?? 'pending') + '；最终 '
      + (table.total ?? 'pending') + '；门槛 ' + table.threshold + '；' + table.status
      + (table.cap ? '；封顶依据 ' + table.cap.finding : ''), '',
    '| 分项 | 权重 | 原分 | 观察与实际图证 | 修改或保留意见 |', '| --- | ---: | ---: | --- | --- |');
    for (const item of Object.values(table.items)) {
      const row = (label, mark, weight = '') => '| ' + inline(label) + ' | ' + weight + ' | ' + (mark.score ?? mark.status)
        + ' | ' + inline(mark.observation) + ' ' + mark.evidence.map(id => '[' + id + '](browser/' + id + '.png)').join(' · ')
        + ' | ' + inline(mark.action) + ' |';
      lines.push(row(item.label, item, item.weight));
      for (const [side, mark] of Object.entries(item.sides ?? {})) lines.push(row('↳ ' + side, mark));
    }
    lines.push('');
  }
  lines.push('## 必审装配与接口', '');
  for (const [id, check] of Object.entries(evaluated.checks)) lines.push('- ' + id + '：' + check.status + '。'
    + check.observation + ' ' + check.action + ' ' + check.evidence.map(key => '[' + key + '](browser/' + key + '.png)').join(' · '));
  lines.push('', '## Fashion 分册逐件核对', '', '| 章节与部件 | 侧别 | 结论与图证 | 修改或保留意见 |', '| --- | --- | --- | --- |');
  for (const part of evaluated.components) lines.push('| ' + inline(part.source + '#' + part.section + ' ' + part.component)
    + ' | ' + inline(part.side) + ' | ' + part.status + '：' + inline(part.observation) + ' '
    + part.evidence.map(key => '[' + key + '](browser/' + key + '.png)').join(' · ') + ' | ' + inline(part.action) + ' |');
  lines.push('', '## 逐项返修与复验', '');
  for (const item of evaluated.findings) {
    const deductions = Object.entries(evaluated.scores).flatMap(([domain, table]) => Object.values(table.items).flatMap(row => {
      const marks = row.sides ? Object.entries(row.sides) : [['whole', row]];
      return marks.flatMap(([side, mark]) => (mark.deductions ?? []).filter(entry => entry.finding === item.id)
        .map(entry => domain + '/' + row.id + '/' + side + ' 扣 ' + entry.points));
    }));
    lines.push('### ' + item.id + ' · ' + item.component, '',
      item.domain + '/' + item.criterion + '；' + item.side + '；' + item.location + '；实际层 ' + item.layer + '。', '',
      '依据：' + item.source + '。' + item.observation, '', '扣分：' + (deductions.join('；') || '不重复扣分/封顶依据') + '。', '',
      '修改：' + item.action, '', '复验：' + item.regression, '',
      item.evidence.map(key => '[' + key + '](browser/' + key + '.png)').join(' · '), '');
  }
  return Buffer.from(lines.join('\n') + '\n');
}

export async function validateSignedRegionalV2Review(version, id) {
  const context = await regionalV2Inputs(version, id);
  const [bytes, feedbackBytes] = await Promise.all([
    fs.readFile(path.join(context.directory, 'review.json')), fs.readFile(path.join(context.directory, 'feedback.md'))]);
  const report = JSON.parse(bytes);
  requireThat(Object.entries(context.meta).every(([key, value]) => report[key] === value)
    && report.judge === judge && report.status === 'signed' && nonempty(report.signedAt)
    && report.feedbackSha256 === sha(feedbackBytes) && report.capturer === context.evidence.capture
    && same(report.reviewedBoards, context.evidence.boards.map(({id, sha256}) => ({id, sha256})))
    && same(report.reviewedReferences, context.evidence.references), '签发报告或阅图绑定失配');
  const evaluation = evaluateV2Draft(context, report.draft);
  requireThat(same(evaluation, report.evaluation) && feedback(context, evaluation).equals(feedbackBytes), 'v2 算分或报告内容改变');
  return {context, report, reportSha256:sha(bytes), feedbackSha256:sha(feedbackBytes)};
}

async function sign(context, draft, checkOnly) {
  const evaluation = evaluateV2Draft(context, draft);
  if (checkOnly) {
    console.log(JSON.stringify({version:context.version, role:context.role.id, verdict:evaluation.verdict,
      scores:Object.fromEntries(Object.entries(evaluation.scores).map(([domain, value]) => [domain, value.total])), written:false}));
    return;
  }
  requireThat(evaluation.verdict !== 'pending', '仍有待审项。补齐证据后才能正式签发。');
  const feedbackBytes = feedback(context, evaluation);
  const target = path.join(context.directory, 'review.json');
  const existing = await json(target).catch(error => { if (error.code !== 'ENOENT') throw error; });
  const report = {...context.meta, status:'signed', judge, signedAt:existing?.signedAt ?? new Date().toISOString(),
    capturer:context.evidence.capture, reviewedBoards:context.evidence.boards.map(({id, sha256}) => ({id, sha256})),
    reviewedReferences:context.evidence.references, rules:context.plan.rules,
    manualReferences:context.role.notes?.filter(note => note.source?.includes('/fashion-design/')),
    feedbackSha256:sha(feedbackBytes), draft, evaluation};
  await writeStable(path.join(context.directory, 'feedback.md'), feedbackBytes);
  await writeStable(target, report);
  console.log(JSON.stringify({version:context.version, role:context.role.id, verdict:evaluation.verdict,
    scores:Object.fromEntries(Object.entries(evaluation.scores).map(([domain, value]) => [domain, value.total])), reportSha256:sha(jsonBytes(report))}));
}

async function summarize(version) {
  const paths = v2Paths(version);
  const plan = await json(path.join(paths.frozen, 'regional/plan.json'));
  const reports = [];
  for (const role of plan.roles) reports.push(await validateSignedRegionalV2Review(version, role.id));
  requireThat(reports.length === 13, '13 份完整独评未齐');
  const lines = ['# ' + version + ' 全员 v2 评审', '', '评委 ' + judge + ' · ' + rulesVersion + ' · seed ' + plan.seed, '',
    '| 角色 | 融入 | 设计还原 | 画风与细节接近 | 独立素体 | 带衣结构 | 裁定 |', '| --- | ---: | ---: | ---: | ---: | ---: | --- |'];
  for (const {context, report} of reports) lines.push('| [' + context.role.title + '](../' + report.role + '/feedback.md) | '
    + Object.values(report.evaluation.scores).map(row => row.total ?? 'pending').join(' | ') + ' | ' + report.evaluation.verdict + ' |');
  const bytes = Buffer.from(lines.join('\n') + '\n');
  const signature = {schema:protocol, rulesVersion, status:'signed', judge, round:paths.round, seed:plan.seed,
    planSha256:reports[0].report.planSha256, sampleSha256:reports[0].report.sampleSha256, summarySha256:sha(bytes),
    roles:reports.map(({report, reportSha256, feedbackSha256}) => ({role:report.role, reportSha256, feedbackSha256,
      verdict:report.evaluation.verdict}))};
  await writeStable(path.join(paths.scoring, 'SUMMARY.md'), bytes);
  await writeStable(path.join(paths.scoring, 'summary-signature.json'), signature);
  console.log(JSON.stringify({version, signed:reports.length, pending:reports.filter(row => row.report.evaluation.verdict === 'pending').length,
    summarySha256:sha(bytes)}));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [version, role, file, confirmation] = process.argv.slice(2);
  if (role === '--summary' && file === '--seen-all') await summarize(version);
  else {
    const context = await regionalV2Inputs(version, role);
    if (file === '--template') console.log(JSON.stringify(templateV2Draft(context), null, 2));
    else {
      requireThat(file && ['--check', '--seen-all'].includes(confirmation), '输入 R26 <role> <draft.json> --check/--seen-all，或 R26 --summary --seen-all');
      await sign(context, await json(file), confirmation === '--check');
    }
  }
}

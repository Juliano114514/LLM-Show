import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {judge, json, jsonBytes, runtime, sha, writeStable, versionPaths} from './regional-round.mjs';
import {regionalProtocol, regionalRules, integrationCriteria, fidelityCriteria, structureCriteria, structureBoards,
  thresholds, weightedTotal} from '../../../frontend/fashion/src/regional-review-contract.mjs';

const domainLabels = {integration:'融入度', fidelity:'还原度', humanStructure:'人体结构'};
const inline = value => value.replaceAll(/\r?\n/g, ' ').replaceAll('|', '\\|');
const nonempty = value => typeof value === 'string' && value.trim().length > 0;

export async function regionalInputs(version, id) {
  const {result, frozen, round} = versionPaths(version);
  const directory = path.join(result, id);
  const browser = path.join(directory, 'browser');
  const [planBytes, sampleBytes, evidenceBytes] = await Promise.all([
    fs.readFile(path.join(frozen, 'regional/plan.json')),
    fs.readFile(path.join(result, 'sample.json')),
    fs.readFile(path.join(browser, 'evidence.json')),
  ]);
  const plan = JSON.parse(planBytes);
  const role = plan.roles.find(entry=>entry.id === id);
  const evidence = JSON.parse(evidenceBytes);
  if (!role || plan.schema !== regionalProtocol || plan.rulesVersion !== regionalRules || plan.round !== round
    || evidence.schema !== regionalProtocol || evidence.rulesVersion !== regionalRules
    || evidence.role !== id || evidence.round !== round || evidence.inputHash !== role.inputHash
    || evidence.seed !== plan.seed || evidence.planSha256 !== sha(planBytes)
    || evidence.sampleSha256 !== sha(sampleBytes) || plan.sampleSha256 !== evidence.sampleSha256) {
    throw new Error('评审素材与浏览器图证不一致 ' + id);
  }
  const expected = [...integrationCriteria.map(([key])=>key), ...role.references.map(ref=>ref.id), 'structure', 'anatomy-parts', 'revision'];
  if (JSON.stringify(expected) !== JSON.stringify(evidence.boards.map(board=>board.id))) throw new Error('图证清单有缺项 ' + id);
  const references = role.references.map(({id, source, sha256})=>({id, source, sha256}));
  if (JSON.stringify(references) !== JSON.stringify(evidence.references)) throw new Error('参考图证缺项 ' + id);
  for (const ref of role.references) {
    if (!ref.url.startsWith('/review-rounds/round-' + round + '/regional/reference/' + id + '/')
      || ref.url.includes('..') || sha(await fs.readFile(path.join(runtime,ref.url.slice(1)))) !== ref.sha256) {
      throw new Error('已阅参考图变化 ' + ref.source);
    }
  }
  for (const board of evidence.boards) {
    if (board.file !== board.id + '.png' || sha(await fs.readFile(path.join(browser, board.file))) !== board.sha256) {
      throw new Error('已阅图证变化 ' + id + '/' + board.id);
    }
  }
  const meta = {schema:regionalProtocol, rulesVersion:regionalRules, round, role:id, inputHash:role.inputHash, seed:plan.seed,
    planSha256:sha(planBytes), sampleSha256:plan.sampleSha256, evidenceSha256:sha(evidenceBytes)};
  return {directory, plan, role, evidence, meta, version};
}

function scoringItems(role) {
  return {
    integration:integrationCriteria.map(([id, label, weight])=>({id, label, weight, boards:[id]})),
    fidelity:role.references.map(ref=>({
      id:ref.id, label:ref.label, group:ref.group, source:ref.source, sourceSha256:ref.sha256, boards:[ref.id],
      weight:(fidelityCriteria.find(([id])=>id===ref.group)?.[2] ?? 0) / role.references.filter(row=>row.group===ref.group).length,
    })),
    humanStructure:structureCriteria.map(([id, label, weight])=>({id, label, weight, boards:[...structureBoards[id], 'anatomy-parts']})),
  };
}

function evaluateDraft(context, draft) {
  const {role, evidence} = context;
  if (draft.role !== role.id) throw new Error('评分草稿角色不一致');
  const definitions = scoringItems(role);
  const expectedKeys = Object.entries(definitions).flatMap(([domain, items])=>items.map(item=>domain + '/' + item.id));
  if (Object.keys(draft.criteria ?? {}).length !== expectedKeys.length) throw new Error('分项草稿数量不一致，需 ' + expectedKeys.length);
  const findings = draft.findings ?? [];
  const findingIds = new Set();
  const present = new Set(evidence.boards.map(board=>board.id));
  for (const finding of findings) {
    if (!/^[a-z0-9][a-z0-9-]{2,40}$/i.test(finding.id ?? '') || findingIds.has(finding.id)
      || !/^P[0-3]$/.test(finding.priority ?? '') || !expectedKeys.includes(finding.domain + '/' + finding.criterion)
      || !['component', 'location', 'observation', 'action', 'regression'].every(key=>nonempty(finding[key]))
      || !finding.evidence?.length || finding.evidence.some(board=>!present.has(board))) {
      throw new Error('返修事项缺少定位、证据或复验 ' + (finding.id ?? ''));
    }
    findingIds.add(finding.id);
  }
  for (const [domain, id] of Object.entries(draft.caps ?? {})) {
    if (!definitions[domain] || !findings.some(finding=>finding.domain===domain && finding.id===id)) {
      throw new Error('封顶需要本评分域内的明确证据 ' + domain);
    }
  }
  const scores = {};
  for (const [domain, entries] of Object.entries(definitions)) {
    const items = Object.fromEntries(entries.map(({id, ...definition})=>{
      const mark = draft.criteria[domain + '/' + id];
      if (!mark || !Number.isFinite(mark.score) || mark.score < 0 || mark.score > 100 || mark.score * 2 % 1 !== 0
        || !nonempty(mark.observation) || !nonempty(mark.action)) throw new Error('分项需分数、观察与修改意见 ' + domain + '/' + id);
      return [id, {...definition, score:mark.score, observation:mark.observation.trim(), action:mark.action.trim()}];
    }));
    const arithmetic = domain === 'fidelity' ? weightedTotal(fidelityCriteria, id=>{
      const group = Object.values(items).filter(item=>item.group===id);
      return group.reduce((sum, item)=>sum+item.score, 0) / group.length;
    }) : weightedTotal(domain === 'integration' ? integrationCriteria : structureCriteria, id=>items[id].score);
    const cap = draft.caps?.[domain] ? {finding:draft.caps[domain], ceiling:domain === 'integration' ? 97 : 94} : null;
    scores[domain] = {arithmetic, total:cap ? Math.min(arithmetic, cap.ceiling) : arithmetic, threshold:thresholds[domain], cap, items};
  }
  const verdict = Object.values(scores).every(score=>score.total>=score.threshold) ? 'passed' : 'needs_repair';
  return {scores, findings, verdict};
}

function reportDraft(report) {
  const criteria = {};
  const caps = {};
  for (const [domain, score] of Object.entries(report.scores)) {
    for (const [id, mark] of Object.entries(score.items)) criteria[domain + '/' + id] = mark;
    if (score.cap) caps[domain] = score.cap.finding;
  }
  return {role:report.role, criteria, caps, findings:report.findings};
}

export async function validateSignedRegionalReview(version, id) {
  const context = await regionalInputs(version, id);
  const [reportBytes, feedbackBytes] = await Promise.all([
    fs.readFile(path.join(context.directory, 'review.json')), fs.readFile(path.join(context.directory, 'feedback.md')),
  ]);
  const report = JSON.parse(reportBytes);
  const metaMatches = Object.entries(context.meta).every(([key, value])=>report[key]===value);
  if (!metaMatches || report.judge !== judge || report.status !== 'signed' || !report.signedAt
    || report.feedbackSha256 !== sha(feedbackBytes) || report.capturer !== context.evidence.capture
    || JSON.stringify(report.reviewedBoards) !== JSON.stringify(context.evidence.boards.map(({id, sha256})=>({id,sha256})))
    || JSON.stringify(report.reviewedReferences) !== JSON.stringify(context.evidence.references)) {
    throw new Error('报告或签发证据失配 ' + id);
  }
  const verified = evaluateDraft(context, reportDraft(report));
  if (verified.verdict !== report.verdict || JSON.stringify(verified.scores) !== JSON.stringify(report.scores)) {
    throw new Error('分项权重、加权或封顶结果发生变化 ' + id);
  }
  return {report, context, reportSha256:sha(reportBytes), feedbackSha256:sha(feedbackBytes)};
}

function renderFeedback(context, evaluated) {
  const {role, plan, evidence, version} = context;
  const rows = [
    '# ' + version + ' · ' + role.title + ' 评审与修改意见', '',
    '独立评委 ' + judge + ' · ' + plan.rulesVersion + ' · seed ' + plan.seed, '',
    '五套原生依次为 ' + plan.nats.map(look=>look.title + '（' + look.pose + '）').join('、') + '。', '',
  ];
  for (const [domain, scores] of Object.entries(evaluated.scores)) {
    rows.push('## ' + domainLabels[domain] + ' ' + scores.total + ' / 100', '',
      '加权 ' + scores.arithmetic + ' · 门槛 ' + scores.threshold + (scores.cap ? ' · 封顶依据 ' + scores.cap.finding : ''), '',
      '| 分项 | 分数 | 观察 | 修改意见 |', '| --- | ---: | --- | --- |');
    for (const item of Object.values(scores.items)) {
      rows.push('| [' + inline(item.label) + '](browser/' + item.boards[0] + '.png) | ' + item.score + ' | '
        + inline(item.observation) + ' | ' + inline(item.action) + ' |');
    }
    rows.push('');
  }
  if (evaluated.findings.length) rows.push('## 优先返修与复验', '');
  for (const item of evaluated.findings) {
    rows.push('### ' + item.id + ' · ' + item.priority + ' · ' + item.component, '',
      item.location + '。' + item.observation, '', item.action, '', '**复验**　' + item.regression, '',
      item.evidence.map(id=>'[' + evidence.boards.find(board=>board.id===id).label + '](browser/' + id + '.png)').join(' · '), '');
  }
  return Buffer.from(rows.join('\n') + '\n');
}

async function sign(version, id, file) {
  const context = await regionalInputs(version, id);
  const draft = await json(file);
  const evaluation = evaluateDraft(context, draft);
  const feedback = renderFeedback(context, evaluation);
  const target = path.join(context.directory, 'review.json');
  const existing = await json(target).catch(error=>{ if (error.code !== 'ENOENT') throw error; });
  const report = {...context.meta, status:'signed', judge, signedAt:existing?.signedAt ?? new Date().toISOString(),
    capturer:context.evidence.capture, reviewedBoards:context.evidence.boards.map(({id, sha256})=>({id,sha256})),
    reviewedReferences:context.evidence.references, feedbackSha256:sha(feedback), ...evaluation};
  await writeStable(path.join(context.directory, 'feedback.md'), feedback);
  await writeStable(target, report);
  console.log(JSON.stringify({version, id, scores:Object.fromEntries(Object.entries(report.scores).map(([key, score])=>[key,score.total])),
    sha256:sha(jsonBytes(report)), verdict:report.verdict}));
}

async function summarize(version) {
  const {round, scoring, frozen} = versionPaths(version);
  const plan = await json(path.join(frozen, 'regional/plan.json'));
  const reports = await Promise.all(plan.roles.map(role=>validateSignedRegionalReview(version, role.id)));
  const text = ['# ' + version + ' 全员评审', '', '评委 ' + judge + ' · ' + regionalRules,
    '', '本轮全员共用五套原生，seed ' + plan.seed + '。', '',
    '| 角色 | 融入度 | 还原度 | 人体结构 | 裁定 | 修改意见 |', '| --- | ---: | ---: | ---: | --- | --- |'];
  for (const {report, context} of reports) {
    const scores = Object.values(report.scores).map(value=>value.total).join(' | ');
    text.push('| ' + context.role.title + ' | ' + scores + ' | ' + (report.verdict==='passed' ? '通过' : '待返修')
      + ' | [逐项意见](../' + report.role + '/feedback.md) |');
  }
  text.push('', 'R23 起使用区域对照与人体结构量表。历史签发分作为各轮快照保留。', '');
  const summary = Buffer.from(text.join('\n'));
  const signature = {schema:regionalProtocol, status:'signed', rulesVersion:regionalRules, judge, round, seed:plan.seed,
    planSha256:reports[0].report.planSha256, sampleSha256:plan.sampleSha256, summarySha256:sha(summary),
    roles:reports.map(({report, reportSha256, feedbackSha256})=>({role:report.role, reportSha256, feedbackSha256}))};
  await writeStable(path.join(scoring, 'SUMMARY.md'), summary);
  await writeStable(path.join(scoring, 'summary-signature.json'), signature);
  console.log(JSON.stringify({version, signed:reports.length, summarySha256:signature.summarySha256, signatureSha256:sha(jsonBytes(signature))}));
}

if (process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const [version, id, file, confirmation] = process.argv.slice(2);
  if (id === '--summary' && file === '--seen-all') await summarize(version);
  else if (/^[a-z]+$/.test(id ?? '') && file && confirmation === '--seen-all') await sign(version, id, file);
  else throw new Error('评委阅齐图证后以 R23 <role> <draft.json> --seen-all 或 R23 --summary --seen-all 签发');
}

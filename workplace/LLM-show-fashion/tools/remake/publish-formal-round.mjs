import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {indexRounds} from './index-mix-rounds.mjs';
import {readInitialBaseline} from './formal-baseline.mjs';

const root = fileURLToPath(new URL('../..', import.meta.url));
const version = process.argv[2];
if (!/^R(?:0[6-9]|[12][0-9]|30)$/.test(version || '')) throw new Error('Specify R06–R30');
const round = 60 + Number(version.slice(1));
const results = path.join(root, 'results');
const out = path.join(results, version);
const publicRoot = path.join(root, 'ai-workspace/runtime');
const frozen = path.join(publicRoot, 'review-rounds', 'round-' + round);
const policyFile = path.join(root, 'ai-workspace/state/iteration-limit.json');
const rubric = 'fashion-formal-review-v2026-11-26';
const judge = '/root/fashion_judge';
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const json = async file => JSON.parse(await fs.readFile(file, 'utf8'));
const write = (file, value) => fs.writeFile(file, JSON.stringify(value, null, 2) + '\n');
const sharp = createRequire(path.join(root, '../LLM-show-classic/tools/.deps/package.json'))('sharp');
const [sessionBytes, policy, catalog] = await Promise.all([
  fs.readFile(path.join(frozen, 'session.json')),
  json(policyFile),
  json(path.join(frozen, 'catalog.json')),
]);
const session = JSON.parse(sessionBytes);
const rulesVersion = session.formalSampling?.rulesVersion ?? '2026-11-26';
const initial = await readInitialBaseline(root, policy, round);
let priorHuman = round === 76 ? await json(path.join(root, policy.baseline)) : null;
if (round === 79) {
  const {humanAssessment} = await json(path.join(results, 'R18/manifest.json'));
  const assessment = await json(path.join(root, humanAssessment.source));
  priorHuman = {round:assessment.round, ...humanAssessment, characters:Object.fromEntries(
    Object.entries(assessment.characters).map(([id,{integration,referenceFidelity,standardBody,bodyAssessment}]) =>
      [id,{integration,referenceFidelity,standardBody,bodyAssessment}]))};
}
if (priorHuman && (priorHuman.round !== round - 1 || sha(await fs.readFile(path.join(root, priorHuman.source))) !== priorHuman.sha256)) {
  throw new Error('The prior human assessment does not match its source');
}
let humanFeedback;
try {
  const feedbackBytes = await fs.readFile(path.join(out, 'scoring/human-feedback.json'));
  if (round >= 76 && session.humanFeedback?.sha256 !== sha(feedbackBytes)) throw new Error('R17 human instructions differ from the frozen review');
  humanFeedback = JSON.parse(feedbackBytes);
}
catch (error) { if (error.code !== 'ENOENT') throw error; }
const carriedHumanFeedback = humanFeedback?.reviewRound === round - 1 && humanFeedback?.authorRound === round;
const nextHumanFeedback = humanFeedback?.reviewRound === round && humanFeedback?.authorRound === round + 1;
const currentHumanFeedback = humanFeedback?.reviewRound === round && humanFeedback?.authorRound === round;
if (humanFeedback && (!(carriedHumanFeedback || nextHumanFeedback || currentHumanFeedback) || !Array.isArray(humanFeedback.items))) {
  throw new Error('Human feedback is bound to a different round');
}
const humanLink = humanFeedback && await fs.access(path.join(out, 'scoring/HUMAN-REVIEW-ADDENDUM.md'))
  .then(() => 'scoring/HUMAN-REVIEW-ADDENDUM.md', error => {
    if (error.code !== 'ENOENT') throw error;
    return 'scoring/human-feedback.json';
  });
for (const item of humanFeedback?.items ?? []) {
  for (const illustration of [item,item.priorIllustration].filter(value=>value?.source)) {
    if (!/^scoring\/human-[a-z0-9-]+\.png$/.test(illustration.source)
      || sha(await fs.readFile(path.join(out, illustration.source))) !== illustration.sourceSha256) {
      throw new Error('Referenced human assessment image changed: ' + item.id);
    }
  }
}
let humanScoreCorrection;
let humanScoreCorrectionSha256;
try {
  const correctionBytes=await fs.readFile(path.join(out, 'scoring/human-score-correction.json'));
  humanScoreCorrection=JSON.parse(correctionBytes);
  humanScoreCorrectionSha256=sha(correctionBytes);
} catch(error) { if(error.code!=='ENOENT') throw error; }
if(humanScoreCorrection && (humanScoreCorrection.round!==round || !policy.roleIds.includes(humanScoreCorrection.role)
  || humanScoreCorrection.metric!=='integration' || !/^scoring\/human-[a-z0-9-]+\.png$/.test(humanScoreCorrection.source)
  || sha(await fs.readFile(path.join(out, humanScoreCorrection.source)))!==humanScoreCorrection.sourceSha256
  || !Array.isArray(humanScoreCorrection.columns) || humanScoreCorrection.columns.length!==4
  || humanScoreCorrection.columns.some((column,index)=>column.column!==index+1||typeof column.edition!=='string'
    ||!Number.isFinite(column.score)||column.score<0||column.score>100))) throw new Error('Invalid corrected human comparison');
const sampleHash = sha(await fs.readFile(path.join(out, 'sample.json')));
if (round < policy.minReviewRound || round > policy.maxReviewRound || ![round - 1, round].includes(policy.completedRound)
  || session.round !== round || session.formalSampleSha256 !== sampleHash) throw new Error('Round, sample or completion sequence disagrees with frozen inputs');

const mixKeys = ['M1', 'M2', 'M3', 'F1', ...(round >= 76 ? ['HC','HX'] : [])];
const maxima = {FM: [17, 18, 24, 23, 12, 6], FR: [21, 14, 23, 25, 12, 5], FB: [22, 25, 23, 18, 12]};
const canScore = value => typeof value === 'number' && value >= 0 && value <= 100;
const statusText = {pending: '待审', needs_repair: '待返修', passed: '通过'};
const dash = value => canScore(value) ? value : '待审';
const title = `Fashion ${version}`;
const judgeSummary = await fs.access(path.join(out, 'scoring/SUMMARY.md')).then(() => 'scoring/SUMMARY.md', async error => {
  if (error.code !== 'ENOENT') throw error;
  await fs.access(path.join(out, 'summary.md'));
  return 'summary.md';
});
const roles = new Map();
const cases = {};
const cards = [];
const overview = [];
const boardNames = ['三对原生与混搭', '全套、立绘、三视图与体块', '三套原生素体对照', '全套与素体 6×', '换脸和换表情', '上一轮固定案例复验', '原生与全套的发束、衣褶和挂点', 'HC · Claude 和 Grok 实际上身', 'HX · 原生风格横评'];

for (const id of policy.roleIds) {
  const character = catalog.characters.find(role => role.id === id);
  const dir = path.join(out, id);
  const review = await json(path.join(dir, 'review.json'));
  if (priorHuman) {
    const baseline = review.priorHumanBaseline;
    if (baseline?.round !== priorHuman.round || baseline?.sourceSha256 !== priorHuman.sha256
      || Object.entries(priorHuman.characters[id]).some(([key, value]) => baseline.scores?.[key] !== value)
      || typeof baseline.comparison !== 'string' || !baseline.comparison.trim()) {
      throw new Error('The report lacks the exact prior human comparison: ' + id);
    }
  }
  if (initial) {
    const basis = review.priorUserBaseline;
    if (basis?.round !== initial.round || basis.sourceSha256 !== policy.initialUserBaseline.sha256
      || Object.entries(initial.characters[id].scores).some(([key, value]) => basis.scores?.[key] !== value)) {
      throw new Error('The signed report must identify the user-supplied starting scores: ' + id);
    }
  }
  const scores = review.scores;
  const mix = mixKeys.map(key => scores?.integration?.[key]?.score ?? null);
  const identityScore = scores?.referenceFidelity?.score ?? null;
  const standardBodyScore = scores?.standardBody?.score ?? null;
  const integrationScore = mix.every(canScore) ? Math.min(...mix) : null;
  const marks = [...mixKeys.map(key => ['FM', scores?.integration?.[key]]), ['FR', scores?.referenceFidelity], ['FB', scores?.standardBody]];
  for (const [prefix, mark] of marks) checkArithmetic(id, prefix, mark);
  const accepted = review.evidenceComplete === true && mix.every(value => canScore(value) && value >= 98)
    && canScore(identityScore) && identityScore >= 95 && canScore(standardBodyScore) && standardBodyScore >= 95;
  if (!character?.ready || review.schema !== rubric || review.judge !== judge || review.reportStatus !== 'signed'
    || (round >= 81 && review.rulesVersion !== rulesVersion)
    || review.role !== id || review.round !== round || review.displayRound !== version || review.inputHash !== character.inputHash
    || review.nativeHash !== session.nativeHash || review.renderModelHash !== session.renderModelHash || review.seed !== session.seed
    || review.sessionSha256 !== sha(sessionBytes) || review.sampleSha256 !== sampleHash
    || !Object.hasOwn(statusText, review.verdict) || (review.verdict === 'passed') !== accepted
    || scores?.integration?.minimum !== integrationScore || !Array.isArray(review.findings) || !Array.isArray(review.missingEvidence)
    || (review.evidenceComplete === true && (![...mix, identityScore, standardBodyScore].every(canScore) || review.missingEvidence.length > 0))
    || ![...mix, identityScore, standardBodyScore].every(value => value === null || canScore(value))) {
    throw new Error('Invalid signed or bound review: ' + id);
  }
  if (round >= 76) {
    const feedback = await fs.readFile(path.join(dir, 'feedback.md'), 'utf8');
    if (!feedback.includes(version) || review.findings.some(finding => !finding.id || !finding.action || !finding.regression || !feedback.includes(finding.id))) {
      throw new Error('Complete written actions and retest conditions were not supplied: ' + id);
    }
  }
  const applicableHuman = (humanFeedback?.items ?? []).filter(item => item.roles.includes('*') || item.roles.includes(id));
  if (applicableHuman.some(item => !review.findings.some(finding => finding.id === item.id && finding.action))) {
    throw new Error('Human feedback missing from complete signed report: ' + id);
  }
  const browser = await json(path.join(dir, 'browser/evidence.json'));
  if (browser.inputHash !== review.inputHash || browser.sessionHash !== review.sessionSha256 || browser.images.length !== (round >= 76 ? 9 : round === 66 ? 5 : 7)) {
    throw new Error('Formal illustrations do not match signed report: ' + id);
  }
  if (round >= 76) {
    const matches = review.evidence?.hostComparison;
    const hostCases = scores.integration.hostCases;
    if (!matches || matches.hostMixOpened !== true || matches.nativeCrosscheckOpened !== true
      || matches.hostMixSha256 !== browser.images[7].sha256 || matches.nativeCrosscheckSha256 !== browser.images[8].sha256
      || browser.hostComparison?.cases.length !== 6 || !Array.isArray(hostCases) || hostCases.length !== 6) {
      throw new Error('Independent host review and horizontal review are required: ' + id);
    }
    for (const [i, actual] of browser.hostComparison.cases.entries()) {
      const mark = hostCases[i];
      if (mark?.caseId !== actual.caseId || mark.sourceCaseId !== actual.sourceCaseId
        || (actual.missing.length > 0 && mark.score !== null)) throw new Error('Host case or score detached from visual evidence: ' + id);
      checkArithmetic(id, 'FM', mark);
    }
    const minimumHost = hostCases.every(mark => canScore(mark.score)) ? Math.min(...hostCases.map(mark => mark.score)) : null;
    if (scores.integration.HC.score !== minimumHost) throw new Error('HC must be the lowest of the six host mixes: ' + id);
  }
  for (const shot of browser.images) {
    if (!/^0[1-9]-[a-z-]+\.png$/.test(shot.file) || sha(await fs.readFile(path.join(dir, 'browser', shot.file))) !== shot.sha256) {
      throw new Error('Browser image is missing or altered: ' + id);
    }
  }
  const supplements = [review.evidence?.supplement, ...(review.evidence?.additionalSupplements ?? [])].filter(Boolean);
  for (const supplement of supplements) {
    if (!/^browser\/[a-z0-9-]+-supplement\.png$/.test(supplement.image ?? '')
      || supplement.openedByJudge !== true || sha(await fs.readFile(path.join(dir, supplement.image))) !== supplement.sha256) {
      throw new Error('Supplement does not match the signed review: ' + id);
    }
    if (round >= 76) {
      const sidecar = await json(path.join(dir, supplement.image.replace(/\.png$/, '.json')));
      if (sidecar.role !== id || sidecar.round !== round || sidecar.imageSha256 !== supplement.sha256
        || sidecar.sessionHash !== review.sessionSha256 || sidecar.sampleHash !== sampleHash || sidecar.inputHash !== review.inputHash) {
        throw new Error('Supplement layers and crop do not match the frozen role: ' + id);
      }
    }
  }
  const report = `/workplace/LLM-show-fashion/results/${version}/${id}/review.json`;
  for (const [index, entry] of [...browser.cases, browser.full].entries()) {
    const score = mix[index];
    if (canScore(score)) cases[entry.caseId] = {integrationScore: score, name: mixKeys[index]};
  }
  const summary = {id, name: character.name, inputHash: character.inputHash, renderModelHash: session.renderModelHash,
    report, integrationScore, identityScore, standardBodyScore, verdict: review.verdict, evidenceComplete: review.evidenceComplete,
    scoredCaseCount: mix.filter(canScore).length, plannedCaseCount:mixKeys.length,
    caseScores: Object.fromEntries(mixKeys.map((key, index) => [key, mix[index]]))};
  roles.set(id, summary);
  for (const [source, file] of [[character.full, 'character'], [character.mannequin, 'mannequin']]) {
    if (!source?.startsWith('/review-rounds/round-' + round + '/assets/')) throw new Error('Missing frozen display asset: ' + id);
    const data = await fs.readFile(path.join(publicRoot, '.' + source));
    if (sha(data) !== character.inputFiles.find(item => item.path === file + '.svg')?.sha256) throw new Error('Display art hash differs: ' + id);
    await fs.writeFile(path.join(dir, file + '.svg'), data);
    await sharp(data, {density: 144}).png().toFile(path.join(dir, file + '.png'));
  }
  const label = escapeHTML(character.name);
  const line = `融入 ${dash(integrationScore)} · 还原 ${dash(identityScore)} · 素体 ${dash(standardBodyScore)}`;
  const links = browser.images.map((shot, i) => `<li><a href="browser/${shot.file}">${boardNames[i]}</a></li>`);
  for (const supplement of supplements) links.push(`<li><a href="${supplement.image}">${escapeHTML(supplement.label ?? '评委要求的局部补证')}</a></li>`);
  const repairs = review.findings.map(finding => `<li><strong>${escapeHTML([finding.id, finding.priority, finding.component].filter(Boolean).join(' · '))}</strong>
    ${finding.location ? `<p>${escapeHTML(finding.location)}</p>` : ''}
    <p>${escapeHTML(finding.observation || '')} ${escapeHTML(finding.action || '')}</p>
    ${finding.regression ? `<p>复验 · ${escapeHTML(finding.regression)}</p>` : ''}</li>`).join('');
  const humanBody = applicableHuman.find(item => canScore(item.humanStandardBody))?.humanStandardBody;
  const humanDisplay = applicableHuman.find(item => canScore(item.humanDisplayScore));
  const correctedComparison = humanScoreCorrection?.role===id ? humanScoreCorrection : null;
  await fs.writeFile(path.join(dir, 'index.html'), page(label + ' · ' + title, `
    <p><a href="../index.html">返回 ${version}</a></p><h1>${label}</h1>
    <p>${line} · ${statusText[review.verdict]}</p>
    ${priorHuman ? `<p>R${priorHuman.round-60} 人评 · 融入 ${priorHuman.characters[id].integration} · 还原 ${priorHuman.characters[id].referenceFidelity} · 素体 ${priorHuman.characters[id].standardBody ?? escapeHTML(priorHuman.characters[id].bodyAssessment)}。${escapeHTML(review.priorHumanBaseline.comparison)}</p>` : ''}
    ${humanBody === undefined ? '' : `<p>${carriedHumanFeedback ? '上一轮' : ''}人工素体评分 ${humanBody} / 100</p>`}
    ${correctedComparison ? `<p>固定前后发混搭的人评融入度 · ${correctedComparison.columns.map(column=>`${escapeHTML(column.edition)} ${column.score}`).join(' · ')} · <a href="../${correctedComparison.source}">四栏人评原图</a></p>` : humanDisplay ? `<p>附图人评${humanDisplay.humanDisplayMetric==='integration'?'融入度':''} ${humanDisplay.humanDisplayScore} / 100 · <a href="../${humanDisplay.source}">人评原图</a>${humanDisplay.priorIllustration?` · <a href="../${humanDisplay.priorIllustration.source}">首张标注</a>`:''}</p>` : ''}
    <p>${mixKeys.map((key, index) => key + ' ' + dash(mix[index])).join(' · ')}</p>
    <p><a href="review.json">独立评分与返修建议</a> · <a href="author.md">本轮改动</a> · <a href="../sample.json">本轮统一样本</a> · <a href="browser/evidence.json">实装图层与取证记录</a></p>
    <p><a href="http://127.0.0.1:6187/?round=${round}&amp;character=${id}">交互衣橱</a> · <a href="http://127.0.0.1:6187/formal-review.html?round=${round}&amp;character=${id}">浏览器图证</a></p>
    <div class="grid"><figure><img src="character.png" alt="标准成品"><figcaption>标准成品 · <a href="character.svg">SVG</a></figcaption></figure>
    <figure><img src="mannequin.png" alt="独立素体"><figcaption>独立素体 · <a href="mannequin.svg">SVG</a></figcaption></figure></div>
    ${repairs ? `<h2>评委返修意见</h2><ol>${repairs}</ol>` : ''}
    <h2>浏览器图证</h2><ul>${links.join('')}</ul>`, '../../../../frontend/portal.css'));
  cards.push(`<article class="card role-card"><a class="role-cover" href="${id}/index.html"><img src="${id}/character.png" alt=""><h2>${label}</h2></a><p class="scores">${line} · ${statusText[review.verdict]}</p></article>`);
  const index = roles.size - 1;
  const left = 10 + (index % 7) * 152;
  const top = 8 + Math.floor(index / 7) * 258;
  const name = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="20"><text x="70" y="15" text-anchor="middle" font-family="Microsoft YaHei, Arial, sans-serif" font-size="14" fill="#302737">${label}</text></svg>`);
  overview.push({input: name, left, top}, {
    input: await sharp(path.join(dir, 'character.png')).resize(140, 226).png().toBuffer(), left, top: top + 22,
  });
}

const characters = Object.fromEntries(roles);
const manifest = {version, round, rulesVersion, judge, seed: session.seed, sampleSha256: sampleHash,
  sessionSha256: sha(sessionBytes), nativeHash: session.nativeHash, renderModelHash: session.renderModelHash,
  artDirectionSha256: session.artDirection?.sha256 ?? null,
  ...(priorHuman ? {priorHumanBaseline:{round:priorHuman.round, source:priorHuman.source, sha256:priorHuman.sha256}} : {}),
  ...(initial ? {priorUserBaseline:policy.initialUserBaseline} : {}),
  ...(humanScoreCorrection ? {humanScoreCorrection:{file:'scoring/human-score-correction.json',sha256:humanScoreCorrectionSha256}} : {}),
  characters, allPassed: [...roles.values()].every(role => role.verdict === 'passed')};
await sharp({create:{width:1075,height:523,channels:4,background:'#f4eff6'}}).composite(overview).png().toFile(path.join(out, 'overview.png'));
await Promise.all([
  write(path.join(out, 'manifest.json'), manifest),
  write(path.join(frozen, 'reviews.json'), {protocol: rubric, round, nativeHash: session.nativeHash, characters, cases}),
  fs.writeFile(path.join(out, 'index.html'), page(title, `
    <p><a href="../index.html">返回版本总览</a></p><h1>${title}</h1>
    <p>${roles.size} 位角色 · 融入 98，立绘还原 95，标准姿态素体 95</p>
    <p><a href="overview.png">全员总览图</a> · <a href="${judgeSummary}">评委汇总</a> · <a href="sample.json">统一抽样</a> · <a href="scoring/native-calibration.png">原生校准</a>${round >= 68 ? ' · <a href="scoring/native-accessories.png">原生配饰对照</a>' : ''} · <a href="manifest.json">冻结与评分清单</a>${initial ? ' · <a href="../R20/iteration-baseline.json">用户指定的 R20 起点</a>' : ''}${humanLink ? ` · <a href="${humanLink}">${nextHumanFeedback ? '下一轮人类补充意见' : '本轮人类补充意见'}</a>` : ''}</p>
    <div class="grid role-grid">${cards.join('\n')}</div>`, '../../../frontend/portal.css')),
]);
const archive = await json(path.join(results, 'versions.json'));
const versions = archive.filter(entry => entry.round !== round).map(entry => ({...entry, latest: false}));
versions.push({version, round, path: version + '/index.html', latest: true, characters: roles.size});
versions.sort((a, b) => a.round - b.round);
await write(path.join(results, 'versions.json'), versions);
await fs.writeFile(path.join(results, 'index.html'), page('Fashion 版本与评审', `<h1>Fashion 版本与评审</h1>
  <p><a href="../rating-rules/README.md">评分规则</a></p><ul>${versions.toReversed().map(entry => `<li><a href="${entry.path}">${entry.version}</a>${entry.latest ? ' · 最新' : ''}</li>`).join('')}</ul>`, '../../frontend/portal.css'));
await indexRounds(publicRoot);
const carriedMap = path.join(publicRoot, 'review-rounds', 'carried-map.json');
try {
  const history = await json(carriedMap);
  if (round > history.latest) await write(carriedMap, {...history, latest:round});
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
await write(policyFile, {...policy, completedRound: round, newest: 'results/' + version});
console.log(JSON.stringify({version, round, roles: roles.size, passed: [...roles.values()].filter(role => role.verdict === 'passed').length}));

function escapeHTML(text) {
  return text.replace(/[&<>"']/g, character => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[character]);
}

function checkArithmetic(role, prefix, mark) {
  if (mark?.score === null) return;
  const expected = maxima[prefix];
  const items = mark?.subscores;
  if (items?.length !== expected.length || !items.every((item, i) => item.id === prefix + (i + 1)
    && item.maximum === expected[i] && canScore(item.score) && item.score <= expected[i] && typeof item.note === 'string' && item.note.length > 0)) {
    throw new Error(`Illegal ${prefix} grading scale or missing observations: ${role}`);
  }
  const total = items.reduce((sum, item) => sum + item.score, 0);
  const cap = mark.cap?.ceiling ?? 100;
  if ((mark.cap && (cap !== (prefix === 'FM' ? 97 : 94) || !mark.cap.reason))
    || Math.abs(mark.score - Math.min(total, cap)) > 1e-7) {
    throw new Error(`Score arithmetic or cap differs from judge's ${prefix} breakdown: ${role}`);
  }
}

function page(title, contents, stylesheet) {
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title>
  <link rel="stylesheet" href="${stylesheet}"><main>${contents}</main></html>\n`;
}

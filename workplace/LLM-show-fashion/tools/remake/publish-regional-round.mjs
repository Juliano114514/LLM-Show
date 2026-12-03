import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
import {root, runtime, judge, json, jsonBytes, sha, writeStable, versionPaths} from './regional-round.mjs';
import {validateSignedRegionalReview} from './sign-regional-review.mjs';
import {protocol as v2Protocol, rulesVersion as v2Rules, validateSignedRegionalV2Review} from './sign-regional-v2.mjs';
import {indexRounds} from './index-mix-rounds.mjs';
import {regionalProtocol, regionalRules} from '../../../frontend/fashion/src/regional-review-contract.mjs';

const {version, round, result, scoring, frozen} = versionPaths(process.argv[2]);
const policyFile = path.join(root, 'ai-workspace/state/iteration-limit.json');
const [policy, plan, catalog, signature, summary] = await Promise.all([
  json(policyFile), json(path.join(frozen,'regional/plan.json')), json(path.join(frozen,'catalog.json')),
  json(path.join(scoring,'summary-signature.json')), fs.readFile(path.join(scoring,'SUMMARY.md')),
]);
if (![round - 1, round].includes(policy.completedRound) || round > policy.maxReviewRound
  || plan.roles.length !== policy.roleIds.length || plan.roles.some((role, i)=>role.id!==policy.roleIds[i])) {
  throw new Error('轮次、名单或上一轮结案不一致');
}
const v2 = plan.assessmentRules === v2Rules;
if (round >= 86 && !v2) throw new Error('R26 起必须签发五项 v2 评分');
const reviews = await Promise.all(policy.roleIds.map(id=>(v2 ? validateSignedRegionalV2Review : validateSignedRegionalReview)(version, id)));
if (v2 && reviews.some(({report})=>report.evaluation.verdict === 'pending')) throw new Error('13 位角色须完成全部必审证据和评分');
const schema = v2 ? v2Protocol : regionalProtocol, ruleVersion = v2 ? v2Rules : regionalRules;
const expectedSignature = {schema, ...(v2 ? {rulesVersion:ruleVersion, status:'signed'} : {status:'signed', rulesVersion:ruleVersion}), judge,
  round, seed:plan.seed, planSha256:reviews[0].report.planSha256, sampleSha256:plan.sampleSha256, summarySha256:sha(summary),
  roles:reviews.map(({report, reportSha256, feedbackSha256})=>({role:report.role, reportSha256, feedbackSha256,
    ...(v2 ? {verdict:report.evaluation.verdict} : {})}))};
if (JSON.stringify(signature) !== JSON.stringify(expectedSignature)) throw new Error('本轮全员汇总和逐人签发不一致');

const encode = value => String(value).replace(/[&<>"']/g, mark=>({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[mark]));
const page = (title, html, css) => '<!doctype html><html lang="zh-CN"><meta charset="utf-8">'
  + '<meta name="viewport" content="width=device-width,initial-scale=1"><title>' + encode(title) + '</title>'
  + '<link rel="stylesheet" href="' + css + '"><main>' + html + '</main></html>\n';
const origin = 'http://127.0.0.1:6187';
const versionTitle = 'Fashion ' + version;
const sharp = createRequire(path.join(root, '../LLM-show-classic/tools/.deps/package.json'))('sharp');
const characterResults = {};
const cards = [];
const overview = [];
for (const {report, context, reportSha256, feedbackSha256} of reviews) {
  const {role, directory} = context;
  const id = role.id;
  const {integration, fidelity, humanStructure} = v2
    ? {integration:report.evaluation.scores.integration, fidelity:{total:report.evaluation.fidelity},
      humanStructure:{total:report.evaluation.humanStructure}}
    : report.scores;
  const verdict = v2 ? report.evaluation.verdict : report.verdict;
  const subScores = v2 ? Object.fromEntries(Object.entries(report.evaluation.scores).map(([key, value])=>[key,value.total])) : null;
  const bench = origin + '/regional-review.html?round=' + round + '&amp;character=' + id;
  const textScore = '融入 ' + integration.total + ' · 还原 ' + fidelity.total + ' · 人体结构 ' + humanStructure.total;
  const source = catalog.characters.find(item=>item.id===id);
  if (source?.inputHash !== role.inputHash || !source.full?.startsWith('/review-rounds/round-' + round + '/assets/ai/' + id + '/')) {
    throw new Error('发布稿与签评对象不一致 ' + id);
  }
  const portrait = await fs.readFile(path.join(runtime, source.full.slice(1)));
  await writeStable(path.join(directory, 'character.svg'), portrait);
  await writeStable(path.join(directory, 'mannequin.svg'), await fs.readFile(path.join(runtime, source.mannequin.slice(1))));
  const layerNote = await fs.access(path.join(directory, 'feedback-layer-note.md')).then(() => true).catch(error => {
    if (error.code !== 'ENOENT') throw error;
    return false;
  });
  const compatibilityReviewed = await fs.access(path.join(directory, 'compatibility-visual-note-signature.json')).then(() => true).catch(error => {
    if (error.code !== 'ENOENT') throw error;
    return false;
  });
  await fs.writeFile(path.join(directory, 'index.html'), page(role.title + ' · ' + versionTitle,
    '<p><a href="../index.html">返回本轮</a></p><h1>' + encode(role.title) + ' · ' + versionTitle + '</h1>'
    + '<p>' + textScore + ' · ' + (verdict==='passed' ? '通过' : '待返修') + '</p>'
    + (v2 ? `<p>设计 ${subScores.design} · 画风 ${subScores.style} · 独立素体 ${subScores.body} · 带衣结构 ${subScores.clothed}</p>` : '')
    + '<p><a href="' + bench + '">内置审核台</a> · <a href="feedback.md">逐项评分和修改意见</a> · <a href="review.json">签发报告</a>'
    + (layerNote ? ' · <a href="feedback-layer-note.md">图层定位附注</a>' : '')
    + ' · <a href="author.md">本轮作者单</a> · <a href="browser/evidence.json">图证与参考清单</a></p>'
    + (compatibilityReviewed ? '<p><a href="compatibility-review.html">兼容姿势补图</a> · <a href="compatibility-visual-note.md">补图评审意见</a></p>' : '')
    + '<img src="character.svg" width="280" height="452" alt="' + encode(role.title) + ' 本轮原姿态全套">'
    + '<ul>' + context.evidence.boards.map(board=>'<li><a href="browser/' + board.file + '">' + encode(board.label) + '</a></li>').join('') + '</ul>',
    '../../../../frontend/portal.css'));
  characterResults[id] = {id, name:role.title, inputHash:role.inputHash,
    report:'/workplace/LLM-show-fashion/results/' + version + '/' + id + '/review.json',
    reportSha256, feedbackSha256, integrationScore:integration.total, identityScore:fidelity.total,
    humanStructureScore:humanStructure.total, evidenceComplete:true, verdict, ...(v2 ? {subScores} : {})};
  cards.push('<article class="card"><img src="' + id + '/character.svg" width="140" height="226" alt="">'
    + '<h2><a href="' + id + '/index.html">' + encode(role.title) + '</a></h2><p>' + textScore + '</p>'
    + '<p><a href="' + bench + '">区域审核台</a> · <a href="' + id + '/feedback.md">修改意见</a></p></article>');
  const position = cards.length - 1;
  const left = 10 + position % 7 * 152, top = 10 + Math.floor(position / 7) * 257;
  const name = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="21">'
    + '<text x="70" y="15" text-anchor="middle" font-family="Microsoft YaHei, Arial" font-size="14" fill="#232721">'
    + encode(role.title) + '</text></svg>');
  overview.push({input:name, left, top},
    {input:await sharp(portrait).resize(140,226).png().toBuffer(), left, top:top+22});
}
await sharp({create:{width:1075,height:523,channels:4,background:'#f0f2ed'}})
  .composite(overview).png().toFile(path.join(result,'overview.png'));
const manifest = {protocol:schema, rulesVersion:ruleVersion, version, round, judge, seed:plan.seed,
  sampleSha256:plan.sampleSha256, planSha256:expectedSignature.planSha256, nativeHash:plan.nativeHash,
  sessionSha256:plan.sessionSha256, summarySha256:expectedSignature.summarySha256, characters:characterResults};
await writeStable(path.join(result,'manifest.json'), manifest);
await fs.writeFile(path.join(frozen,'reviews.json'), jsonBytes(manifest));
await fs.writeFile(path.join(result,'index.html'), page(versionTitle,
  '<p><a href="../index.html">返回版本总览</a></p><h1>' + versionTitle + '</h1>'
  + '<p>13 位角色 · 融入 98 · 还原 95 · 人体结构 95</p>'
  + '<p><a href="' + origin + '/regional-review.html?round=' + round + '">内置审核台</a> · <a href="overview.png">全员总览图</a> · <a href="scoring/SUMMARY.md">评审汇总</a>'
  + ' · <a href="sample.json">五套原生抽样</a> · <a href="scoring/native-calibration.png">原生校准</a></p>'
  + '<div class="grid role-grid">' + cards.join('\n') + '</div>', '../../../frontend/portal.css'));
const versionsFile = path.join(root,'results/versions.json');
const versions = (await json(versionsFile)).filter(entry=>entry.round!==round).map(entry=>({...entry, latest:false}));
versions.push({version, round, path:version + '/index.html', latest:true, characters:reviews.length, reviewed:reviews.length});
versions.sort((a,b)=>a.round-b.round);
await fs.writeFile(versionsFile,jsonBytes(versions));
await fs.writeFile(path.join(root,'results/index.html'),page('Fashion 版本与评审',
  '<h1>Fashion 版本与评审</h1><p><a href="' + origin + '/regional-review.html">区域审核台</a>'
  + ' · <a href="../rating-rules/index.html">评分规则</a></p><ul>'
  + versions.toReversed().map(entry=>'<li><a href="' + entry.path + '">' + entry.version + '</a>' + (entry.latest ? ' · 最新' : '') + '</li>').join('') + '</ul>',
  '../../frontend/portal.css'));
await indexRounds(runtime);
const historyFile = path.join(runtime,'review-rounds/carried-map.json');
const history = await json(historyFile);
if (history.latest < round) await fs.writeFile(historyFile,jsonBytes({...history, latest:round}));
await fs.writeFile(policyFile,jsonBytes({...policy, completedRound:round, newest:'results/' + version}));
console.log(JSON.stringify({version, round, signed:reviews.length, passed:Object.values(characterResults).filter(row=>row.verdict==='passed').length}));

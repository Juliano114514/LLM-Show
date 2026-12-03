import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';

const sha = data => createHash('sha256').update(data).digest('hex');
const read = async file => JSON.parse(await fs.readFile(file, 'utf8'));
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');

const fusionWeights = {pixels:20, volume:25, material:15, blingee:20, contact:15, readability:5};
const referenceWeights = {action:20, expression:10, hair:20, pose:15, clothing:25, accessories:10};
const pixelReviewWeights = {
  fusion:{pixels:25, volume:30, material:25, blingee:8, contact:9, readability:3},
  reference:{action:16, expression:5, hair:22, pose:25, clothing:27, accessories:5},
  body:{posture:25, volume:20, limbs:25, pixels:15, clothing:15},
};
const bodyLabels = {posture:'姿态与重心', volume:'体块与比例', limbs:'肢体与关节', pixels:'轮廓与像素线条', clothing:'衣体配合'};
export const isPixelReviewRound = round => round >= 16 && round <= 20;
const observationLabels = {hair:'发丝', clothing:'布料', material:'质感', bodyShape:'素体', poseLines:'体块与木偶对照'};
const hasText = value => typeof value === 'string' && value.trim().length > 0;

function weightReview(weights, {points, ...entry}) {
  const keys = Object.entries(weights);
  if (!Array.isArray(points) || points.length !== keys.length || points.some(n => !Number.isFinite(n) || n < 0 || n > 100)) {
    throw new Error('Invalid independent dimensions');
  }
  const dimensions = Object.fromEntries(keys.map(([id, weight], index) => [id, {weight, score:points[index]}]));
  const score = Number((keys.reduce((sum, [, weight], index) => sum + weight * points[index], 0) / 100).toFixed(2));
  return {...entry, dimensions, score};
}

export async function loadIndependentReview(file, report, evidence) {
  const record = await read(file);
  const {reference, observations, feedback, bodySpecial} = record;
  const pixelReview = isPixelReviewRound(report.round);
  const schema = pixelReview ? 'classic-independent-basic-review-v2' : 'classic-independent-basic-review-v1';
  const valid = record.schema === schema && record.reviewer === '/root/classic_judge' &&
    record.reasoning === 'high' && record.fast === false && record.character === report.character && record.round === report.round &&
    record.completeHash === report.completeHash && record.bodyHash === report.bodyHash && record.screenSha256 === report.evidence.sha256 &&
    Date.parse(record.reviewedAt) >= Date.parse(report.reviewedAt) &&
    Array.isArray(record.fusion) && record.fusion.length === 3 && record.fusion.every((row, index) =>
      row.caseId === evidence.cases[index].id && hasText(row.reason)) &&
    ['reason','apose','body','poseSeverity','colors'].every(key => hasText(reference?.[key])) &&
    Object.keys(observationLabels).every(key => hasText(observations?.[key])) &&
    Array.isArray(feedback) && feedback.length > 0 && feedback.every(row => hasText(row.region) && hasText(row.change)) &&
    (!pixelReview || (record.detailSha256 === report.evidence.detailSha256 && /^[a-f\d]{64}$/.test(record.detailSha256) &&
      hasText(bodySpecial?.reason) && Array.isArray(bodySpecial.reasons) &&
      bodySpecial.reasons.length === Object.keys(bodyLabels).length && bodySpecial.reasons.every(hasText) &&
      ['none','minor','moderate','significant'].includes(reference.poseSeverity) &&
      (reference.poseSeverity === 'significant' || reference.poseDeduction === 0)));
  if (!valid) throw new Error(`Incomplete independent review: ${report.character} R${report.round}`);
  const contextScores = record.fusion.map(row => ({...weightReview(pixelReview ? pixelReviewWeights.fusion : fusionWeights,row), nativeScore:100}));
  const fusionScore = Math.min(...contextScores.map(row => row.score));
  const fidelity = weightReview(pixelReview ? pixelReviewWeights.reference : referenceWeights,reference);
  return {...record, fusion:{score:fusionScore, threshold:98, passed:fusionScore>=98, contextScores},
    reference:{...fidelity, threshold:90, passed:fidelity.score>=90},
    ...(pixelReview ? {ratingProfile:'pixel-material-r16-r20', bodySpecial:weightReview(pixelReviewWeights.body,bodySpecial)} : {})};
}

export async function loadBasicRounds(root, campaign, manifest, native, ids) {
  const [, length, date] = campaign.match(/^basic-(ten|thirteen|fifteen|twenty)-rounds-(\d{8})$/) ?? [];
  if (!date) throw new Error('Invalid basic review campaign');
  const lastRound = {ten:10, thirteen:13, fifteen:15, twenty:20}[length];
  const base = path.join(root, 'ai-workspace/previews/classic/remake', `body-reference-5round-${date}`);
  const baseline = await read(path.join(base, 'baseline.json'));
  const result = {};
  for (const id of ids) {
    const rows = [];
    let prior = baseline.characters.find(row => row.id === id);
    let priorReportHash = null;
    const seeds = new Set();
    for (let round = 1; round <= lastRound; round++) {
      const dir = path.join(base, id, `review-${round}`);
      const file = path.join(dir, 'review.json');
      const reportBytes = await fs.readFile(file);
      const report = JSON.parse(reportBytes);
      const evidence = await read(path.join(dir, 'iab-evidence.json'));
      if (round === 6 && !prior.feedbackForNextRound) {
        const extensionBytes = await fs.readFile(path.join(rows.at(-1).dir, 'extension-feedback.json'));
        const extension = JSON.parse(extensionBytes);
        if (extension.priorReportSha256 !== priorReportHash || sha(extensionBytes) !== report.extensionFeedbackSha256 ||
            !extension.feedback || extension.reviewedAt < prior.reviewedAt || extension.reviewedAt > report.authoredAt) {
          throw new Error(`Invalid extension feedback: ${id} round 6`);
        }
        rows.at(-1).extensionBytes = extensionBytes;
      }
      const payloads = await Promise.all([
        fs.readFile(path.join(dir, 'source.mjs')),
        fs.readFile(path.join(dir, 'generated', id, 'character.png')),
        fs.readFile(path.join(dir, 'generated', id, '01-body.png')),
        fs.readFile(path.join(dir, 'iab-review.jpg')),
      ]);
      const author = round <= 10 ? `classic_${id}` : `/root/${id}`;
      if (report.character !== id || report.round !== round || report.author?.agent !== author ||
          report.author.reasoning !== 'high' || report.author.fast !== false || report.poolHash !== native.poolHash ||
          report.previousCompleteHash !== prior.completeHash || report.completeHash === prior.completeHash ||
          report.previousReviewSha256 !== priorReportHash || (prior.reviewedAt && report.authoredAt < prior.reviewedAt) ||
          report.authoredAt > report.reviewedAt || seeds.has(report.seed) ||
          [report.sourceHash,report.completeHash,report.bodyHash,report.evidence.sha256].some((hash,index) => hash !== sha(payloads[index])) ||
          evidence.reviewedCompleteHash !== report.completeHash || evidence.bodyHash !== report.bodyHash ||
          evidence.seed !== report.seed || evidence.contextSignature !== report.contextSignature ||
          evidence.capture.failedImages.length || evidence.capture.cards.length !== 6 || !report.evidence.actualRasterConfirmed ||
          report.fusion.contextScores.length !== 3 || report.fusion.contextScores.some((score,index) =>
            score.nativeScore !== 100 || score.caseId !== evidence.cases[index].id) ||
          report.fusion.score !== Math.min(...report.fusion.contextScores.map(score => score.score)) ||
          report.reference.bundleHash !== native.characters[id].referenceBundle.hash || !report.reference.sources.bodyStandard?.sha256 ||
          (round < lastRound && ![5,10,13,15].includes(round) && !report.feedbackForNextRound)) {
        throw new Error(`Invalid basic review chain: ${id} round ${round}`);
      }
      if (round >= 14 && (report.reviewer !== '/root/classic_judge' ||
          Date.parse(rows.at(-1).independent?.reviewedAt) > Date.parse(report.authoredAt))) {
        throw new Error(`Revision did not follow the independent review: ${id} round ${round}`);
      }
      seeds.add(report.seed);
      const independent = lastRound >= 13 && round >= 11 ? await loadIndependentReview(path.join(dir,'independent.json'), report, evidence) : null;
      if (isPixelReviewRound(round) && (report.ratingProfile !== independent.ratingProfile ||
          report.bodySpecial?.score !== independent.bodySpecial.score || report.fusion.score !== independent.fusion.score ||
          report.reference.score !== independent.reference.score ||
          report.priorIndependentSha256 !== sha(await fs.readFile(path.join(rows.at(-1).dir,'independent.json'))) ||
          report.evidence.detailSha256 !== sha(await fs.readFile(path.join(dir,'iab-detail.jpg'))))) {
        throw new Error(`Mismatched pixel-material review: ${id} round ${round}`);
      }
      rows.push({dir, report, independent});
      prior = report;
      priorReportHash = sha(reportBytes);
    }
    const current = manifest.remake.characters.find(row => row.id === id);
    const source = await fs.readFile(path.join(root, 'tools/classic-remake', `${id}.mjs`));
    if (current.completeHash !== prior.completeHash || current.bodyHash !== prior.bodyHash || sha(source) !== prior.sourceHash) {
      throw new Error(`Current artwork differs from round ${lastRound} review: ${id}`);
    }
    result[id] = rows;
  }
  return result;
}

export async function writeBasicRounds(rating, rows, evidence, write) {
  const roundName = round => `round-${String(round).padStart(2,'0')}`;
  const pixelCampaign = isPixelReviewRound(rows.at(-1).report.round);
  for (const {dir, report, extensionBytes, independent} of rows) {
    const roundDir = roundName(report.round);
    await fs.mkdir(path.join(rating, roundDir), {recursive:true});
    const names = ['review.json','iab-review.jpg','iab-evidence.json','source.mjs'];
    if (isPixelReviewRound(report.round)) names.push('iab-detail.jpg');
    for (const name of names) {
      const file = `${roundDir}/${name}`;
      const bytes = await fs.readFile(path.join(dir, name));
      await write(path.join(rating, file), bytes);
      evidence[file] = {file:`rating/${file}`,sha256:sha(bytes)};
    }
    if (extensionBytes) {
      const file = `${roundDir}/extension-feedback.json`;
      await write(path.join(rating, file), extensionBytes);
      evidence[file] = {file:`rating/${file}`,sha256:sha(extensionBytes)};
    }
    if (independent) {
      const file = `${roundDir}/independent.json`;
      const bytes = Buffer.from(JSON.stringify(independent,null,2)+'\n');
      await write(path.join(rating,file),bytes);
      evidence[file] = {file:`rating/${file}`,sha256:sha(bytes)};
      if (pixelCampaign && report.round >= 15) {
        const submission = `${roundDir}/independent-submission.json`;
        const submitted = await fs.readFile(path.join(dir,'independent.json'));
        await write(path.join(rating,submission),submitted);
        evidence[submission] = {file:`rating/${submission}`,sha256:sha(submitted)};
      }
    }
    if (isPixelReviewRound(report.round)) {
      const generated = path.join(dir,'generated',report.character);
      for (const name of ['character.png','01-body.png','02-clothes.png']) {
        const file = `${roundDir}/${name}`;
        const bytes = await fs.readFile(path.join(generated,name));
        await write(path.join(rating,file),bytes);
        evidence[file] = {file:`rating/${file}`,sha256:sha(bytes)};
      }
    }
  }
  return rows.map(({report, independent}) => ({round:report.round, fusion:report.fusion.score, reference:report.reference.score,
    sourceHash:report.sourceHash, completeHash:report.completeHash, bodyHash:report.bodyHash,
    report:`rating/${roundName(report.round)}/review.json`, image:`rating/${roundName(report.round)}/iab-review.jpg`,
    ...(isPixelReviewRound(report.round) ? {detail:`rating/${roundName(report.round)}/iab-detail.jpg`} : {}),
    ...(independent ? {independent:{fusion:independent.fusion.score, reference:independent.reference.score, bodySpecial:independent.bodySpecial, report:`rating/${roundName(report.round)}/independent.json`, observations:independent.observations,
      feedback:independent.feedback, cases:independent.fusion.contextScores.map(({score,reason})=>({score,reason})), referenceReason:independent.reference.reason}} : {})}));
}

export function basicRoundTable(rows) {
  const hasSpecial = rows.some(row => row.independent?.bodySpecial);
  const reportRows = rows.map(row => `<tr><td>${row.round}</td><td>${row.independent?.fusion??row.fusion}</td><td>${row.independent?.reference??row.reference}</td>${hasSpecial?`<td>${row.independent?.bodySpecial?.score??'—'}</td>`:''}<td><a href="${esc(row.report)}">当轮评审</a> · <a href="${esc(row.image)}">内置浏览器画面</a>${row.detail?` · <a href="${esc(row.detail)}">像素与素体细节</a>`:''}${row.independent?` · <a href="${esc(row.independent.report)}">独立评分</a>`:''}</td></tr>`);
  const findings = rows.flatMap(({round,independent:review}) => {
    if (!review) return [];
    const body = review.bodySpecial;
    const bodyReasons = body ? `<p>${esc(body.reason)}</p><dl>${Object.entries(bodyLabels).map(([key,label],index) => `<dt>${label} · ${body.dimensions[key].score} 分</dt><dd>${esc(body.reasons[index])}</dd>`).join('')}</dl>` : '';
    return [`<details><summary>第 ${round} 轮独立评审理由与优化反馈</summary><dl>${Object.entries(observationLabels).map(([key,label])=>`<dt>${label}</dt><dd>${esc(review.observations[key])}</dd>`).join('')}</dl><ul>${review.cases.map(({score,reason},index)=>`<li>混搭 ${index+1} · ${score} 分。${esc(reason)}</li>`).join('')}</ul><p>${esc(review.referenceReason)}</p>${bodyReasons}<ul>${review.feedback.map(({region,change})=>`<li>${esc(region)}。${esc(change)}</li>`).join('')}</ul></details>`];
  });
  const note = hasSpecial ? '<p>第 16–20 轮使用临时像素材质权重。素体专项为诊断分。第 1–15 轮沿用原权重。</p>' : '';
  return `${note}<table><thead><tr><th>轮次</th><th>融入度 / 门槛 98</th><th>还原度 / 门槛 90</th>${hasSpecial?'<th>临时素体专项</th>':''}<th>证据</th></tr></thead><tbody>${reportRows.join('')}</tbody></table>${findings.join('')}`;
}

export function basicResultTable(rows, {fromRound = 1} = {}) {
  const displayed = row => row.basicReview.rounds.filter(entry => entry.round >= fromRound);
  const note = isPixelReviewRound(fromRound) ? '<p>本表使用第 16–20 轮临时像素材质权重。素体专项为诊断分。</p>' : '';
  return `<p>每轮核对三对原生／混搭与同版标准立绘、A-pose、几何体块和木偶关节。原生基准为 100，融入分取三组混搭最低分。点击角色查看逐轮图证与反馈。</p>${note}<table><thead><tr><th>角色</th>${displayed(rows[0]).map(entry => `<th>第 ${entry.round} 轮<br>${entry.independent?'独立':''}融入／还原${entry.independent?.bodySpecial?'／素体':''}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr><td><a href="${esc(row.id)}/index.html">${esc(row.id)}</a></td>${displayed(row).map(entry => {const score=entry.independent??entry;return `<td>${score.fusion} / ${score.reference}${score.bodySpecial?` / ${score.bodySpecial.score}`:''}</td>`;}).join('')}</tr>`).join('')}</tbody></table>`;
}

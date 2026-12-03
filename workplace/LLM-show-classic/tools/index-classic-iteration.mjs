import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {sharp} from './pixel-svg.mjs';

const results = fileURLToPath(new URL('../results/', import.meta.url));
const [round, mode] = process.argv.slice(2);
if (!/^R(?:0[6-9]|1[0-5])$/.test(round)) throw Error('Expected a Classic iteration between R06 and R15');
const dir = path.join(results, round);
const read = async file => JSON.parse(await fs.readFile(file, 'utf8'));
const hashFile = async file => createHash('sha256').update(await fs.readFile(file)).digest('hex');
const optional = async file => read(file).catch(error => {
  if (error.code === 'ENOENT') return null;
  throw error;
});
const escape = v => String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt = n => Number.isFinite(n) ? String(n) : '待审';
const fusionCases = ['M1', 'M2', 'M3', 'F1'];
const scored = (section, count) => Number.isFinite(section?.finalScore) &&
  section.subitems?.length === count && section.subitems.every(entry => Number.isFinite(entry.score));
const planFile = path.join(dir, 'formal-sampling.json');
const plan = await read(planFile);
const planSha256 = await hashFile(planFile);
const summary = [];
const tiles = [];
const views = [];
const page = (title, css, content) => `<!doctype html>\n<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(title)}</title><link rel="stylesheet" href="${css}"></head><body><main>${content}</main></body></html>\n`;

for (const [i, role] of plan.characters.entries()) {
  const roleDir = path.join(dir, role);
  const art = await optional(path.join(roleDir, 'frozen.json'));
  if (!art) continue;
  const completedReviewFile = path.join(roleDir, 'rating/complete-review.json');
  const completeReview = await optional(completedReviewFile);
  const reportFile = completeReview ? completedReviewFile : path.join(roleDir, 'rating/independent.json');
  const availableReview = completeReview || await optional(reportFile);
  const report = availableReview?.reviewedAt ? availableReview : null;
  if (report) {
    if (report.reviewer !== plan.judge || report.character !== role || report.round !== round || report.seed !== plan.seed ||
        report.planSha256 !== planSha256 || report.freeze.completeHash !== art.completeHash || report.freeze.bodyHash !== art.bodyHash ||
        report.evidence.actualViewer !== plan.judge || Date.parse(report.reviewedAt) < Date.parse(art.frozenAt) ||
        !report.feedback?.length) throw Error(`${round}/${role}: independent report provenance or feedback mismatch`);
    const images = report.evidence.screenshots;
    if (!['browser-1x.jpg','browser-2x.jpg'].every(file => images.some(image => image.file === file && image.actuallyViewed))) {
      throw Error(`${round}/${role}: no record of both formal images being viewed`);
    }
    for (const {file,sha256} of [...images, ...report.evidence.pageEvidenceFiles]) {
      if (!/^[a-z0-9-]+\.(?:jpg|json)$/.test(file) || await hashFile(path.join(roleDir, 'rating', file)) !== sha256) {
        throw Error(`${round}/${role}: evidence changed ${file}`);
      }
    }
    if (art.prior !== 'R05') {
      const previousDir = path.join(results, art.prior, role);
      const previous = await read(path.join(previousDir, 'frozen.json'));
      if (art.previousCompleteHash !== previous.completeHash || art.previousBodyHash !== previous.bodyHash ||
          art.priorReviewHash !== await hashFile(path.join(previousDir, 'rating', art.priorReviewFile || 'independent.json'))) {
        throw Error(`${round}/${role}: preceding round not bound to revision`);
      }
    }
  }
  for (const [asset, expected] of [['character.png', art.completeHash], ['body.png', art.bodyHash]]) {
    if (await hashFile(path.join(roleDir, 'src', asset)) !== expected) throw Error(`${round}/${role}: frozen ${asset} changed`);
  }
  if (await hashFile(path.join(roleDir, 'changes.md')) !== art.authorNoteHash) throw Error(`${round}/${role}: author change note changed`);
  const decision = report?.decision || {status: 'pending'};
  const fullyScored = Boolean(report && report.fusion?.length === fusionCases.length &&
    fusionCases.every(id => scored(report.fusion.find(entry => entry.id === id), 6)) &&
    scored(report.reference, 6) && scored(report.body, 5) && !decision.pendingItems?.length &&
    decision.referenceScore === report.reference.finalScore && decision.bodyScore === report.body.finalScore);
  const scores = `融入最低 <b>${fmt(decision.fusionMinimum)}</b> · 还原 <b>${fmt(decision.referenceScore)}</b> · 素体 <b>${fmt(decision.bodyScore)}</b>`;
  const title = `${round} · ${art.name}`;
  const roleName = escape(art.name);
  const interactive = `http://127.0.0.1:5173/?review=1&amp;version=${round}&amp;character=${role}`;
  const reviewLinks = report ? `<a href="rating/${path.basename(reportFile)}">独立评分明细</a><a href="rating/browser-1x.jpg">浏览器 1×</a><a href="rating/browser-2x.jpg">浏览器 2×</a><a href="rating/browser-evidence.json">实际图层证据</a>` : '';
  const caseScores = report ? `<p class="scores">${fusionCases.map(id => `${id} <b>${fmt(report.fusion?.find(entry => entry.id === id)?.finalScore)}</b>`).join(' · ')}</p>` : '';
  const supplements = report ? (await fs.readdir(path.join(roleDir, 'rating')))
    .filter(file => /^[a-z0-9-]*supplement\.json$/.test(file))
    .map(file => `<a href="rating/${file}">补充意见 · ${file.replace(/\.json$/, '')}</a>`).join('') : '';
  const feedback = report ? `<section><h2>评委修改意见</h2><ul>${report.feedback.map(item => `<li><b>${escape(item.scope || item.id)}</b> ${escape(item.region || '')}<p>${escape(item.observed || '')}</p><p>${escape(item.change || '')}</p><p>复验 ${escape(item.retest || '')}</p></li>`).join('')}</ul></section>` : '';
  const roleHtml = `<p class="back"><a href="../index.html">返回 ${round}</a></p><h1>${escape(title)}</h1><p class="scores">${scores}</p>${caseScores}<div class="actions"><a class="primary" href="${interactive}">交互评审</a><a href="changes.md">作者改动说明</a><a href="frozen.json">冻结清单</a>${reviewLinks}${supplements}</div><div class="evidence-grid">${[['character','完整造型'],['body','独立素体'],['scene','场景']].map(([asset, label]) => `<figure><a href="src/${asset}.png">${label}<img src="src/${asset}.png" alt="${label}"></a></figure>`).join('')}</div>${feedback}`;
  await fs.writeFile(path.join(roleDir, 'index.html'), page(title, '../../../../frontend/portal.css', roleHtml));
  views.push(`<article class="card role-card"><a class="role-cover" href="${role}/index.html"><img src="${role}/src/character.png" alt="${roleName}" loading="lazy"><h2>${roleName}</h2></a><p class="scores">${scores}</p></article>`);
  tiles.push({input: await sharp(path.join(roleDir, 'src/character.png')).resize(280, 452, {kernel:'nearest'}).png().toBuffer(), left: (i % 7) * 294 + 7, top: Math.floor(i / 7) * 466 + 7});
  summary.push({id: role, name: art.name, completeHash: art.completeHash, bodyHash: art.bodyHash,
    frozen: `${role}/frozen.json`, rating: report ? `${role}/rating/${path.basename(reportFile)}` : null,
    ratingSha256: report ? await hashFile(reportFile) : null, fullyScored, ...decision});
}

const reviewedCount = summary.filter(row => row.rating).length;
const fullyScoredCount = summary.filter(row => row.fullyScored).length;
const complete = fullyScoredCount === plan.characters.length;
if (mode === '--finish-round' && !complete) throw Error(`${round}: ${fullyScoredCount}/${plan.characters.length} complete independent scores and feedback`);
const label = `Classic ${round}`;
const human = await fs.access(path.join(dir, 'human-feedback.md')).then(() => '<a href="human-feedback.md">人评补充</a>',
  () => Number(round.slice(1)) > 10 ? '<a href="../R10/human-feedback.md">人评补充</a>' : '');
const calibration = await fs.access(path.join(dir, 'native-calibration/independent.json'))
  .then(() => '<a href="native-calibration/independent.json">原生独立校准</a>', () => '');
const content = `<p class="back"><a href="../index.html">返回版本总览</a></p><h1>${label}</h1><p>${summary.length}/${plan.characters.length} 位角色已冻结 · ${fullyScoredCount}/${plan.characters.length} 位已取得完整独评分</p><div class="actions"><a href="version.json">版本清单</a><a href="formal-sampling.json">整轮固定抽样</a>${calibration}<a href="../../rating-rules/index.html">评分规则</a>${human}</div>${tiles.length ? '<a class="overview" href="overview.png"><img src="overview.png" alt="本轮全览"></a>' : ''}<div class="grid role-grid">${views.join('\n')}</div>`;
if (tiles.length) await sharp({create:{width:2058,height:932,channels:4,background:'#eeeaf3'}}).composite(tiles).png().toFile(path.join(dir, 'overview.png'));
await fs.writeFile(path.join(dir, 'index.html'), page(label, '../../../frontend/portal.css', content));
await fs.writeFile(path.join(dir, 'version.json'), JSON.stringify({name: round, label, ruleVersion: plan.ruleVersion,
  authorCount: summary.length, reviewedCount, fullyScoredCount, complete, required: plan.characters.length, seed: plan.seed, poolHash: plan.poolHash,
  planSha256, characters: summary}, null, 2) + '\n');
console.log(`${round}: ${summary.length} frozen, ${reviewedCount} signed reports, ${fullyScoredCount} complete scores`);

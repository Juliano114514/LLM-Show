import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

const root = await fs.realpath(fileURLToPath(new URL('../..', import.meta.url)));
const results = path.join(root, 'results');
const read = async filename => JSON.parse(await fs.readFile(filename, 'utf8'));
const writeJSON = (filename, value) => fs.writeFile(filename, JSON.stringify(value, null, 2) + '\n');
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const escape = value => String(value).replace(/[&<>"']/g, mark => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[mark]));
const limit = await read(path.join(root, 'ai-workspace/state/iteration-limit.json'));
const round = Number(process.argv[2]);
if (!Number.isSafeInteger(round) || round !== limit.maxReviewRound) throw new Error('Specify the authorized final round');
const runtime = path.join(root, 'ai-workspace/runtime/review-rounds', `round-${round}`);
const session = await read(path.join(runtime, 'session.json'));
const published = await read(path.join(runtime, 'reviews.json'));
const frozen = await read(path.join(runtime, 'catalog.json'));
const galleryName = process.argv[3] ?? path.basename(limit.reviewGallery ?? 'ai-reference-20261125');
if (!/^ai-reference-[a-z0-9-]+$/.test(galleryName)) throw new Error('Specify a local Fashion iteration gallery name');
const gallery = path.join(results, galleryName, `round-${round}`);
const {cards} = await read(path.join(gallery, 'manifest.json'));
if (published.round !== round || session.referenceReviewProtocol !== 'ai-reference-v1' || cards.length !== limit.roleIds.length) throw new Error('Final gallery or published reference reviews are incomplete');

const newest = path.join(results, 'newest');
const archived = path.join(results, 'archived');
const prior = path.join(archived, `newest-before-round-${round}`);
if (await fs.realpath(results) !== results || await fs.realpath(archived) !== archived || await fs.realpath(newest) !== newest) throw new Error('Result targets must resolve inside this Fashion workspace');
const current = await read(path.join(newest, 'manifest.json'));
if (current.round === round) throw new Error('Newest already contains this round');
if (await fs.access(prior).then(() => true, error => { if (error.code === 'ENOENT') return false; throw error; })) throw new Error('Retained newest destination already exists');

const staged = await fs.mkdtemp(path.join(results, '.newest-r' + round + '-'));
const ratings = [];
const page = (title, content) => `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)}</title><style>body{font:15px system-ui;color:#382d43;background:#eeeaf2;margin:24px auto;padding:0 20px;max-width:1200px}main.gallery{display:grid;grid-template-columns:repeat(auto-fit,minmax(234px,1fr));gap:16px}article{padding:12px;background:#fff}img{max-width:100%;max-height:470px}article img{width:100%;height:320px;object-fit:contain}a{color:#624582}li{margin-block:6px}</style>${content}</html>`;
for (const id of limit.roleIds) {
  if (!/^[a-z][a-z0-9-]*$/.test(id)) throw new Error('Invalid character ID');
  const card = cards.find(entry => entry.id === id);
  const character = frozen.characters.find(entry => entry.id === id);
  const record = published.characters[id];
  const source = path.join(gallery, id);
  const report = await read(path.join(source, 'iteration-review.json'));
  const vector = await fs.readFile(path.join(source, 'character.svg'));
  if (!card || report.role !== id || report.round !== round || report.inputHash !== record?.inputHash || report.inputHash !== character?.inputHash || hash(vector) !== character.inputFiles.find(entry => entry.path === 'character.svg')?.sha256 || report.identity.referenceAudit?.protocol !== session.referenceReviewProtocol) throw new Error('Final role evidence mismatch: ' + id);
  const destination = path.join(staged, id);
  const src = path.join(destination, 'src');
  const rating = path.join(destination, 'rating');
  await fs.mkdir(src, {recursive:true});
  await fs.mkdir(rating);
  for (const dir of ['parts','anatomy-parts','compatibility']) await fs.cp(path.join(source, dir), path.join(src, dir), {recursive:true});
  const references = character.inputFiles.filter(file => file.path.startsWith('reference')).map(file => file.path);
  for (const file of ['character.svg','character.png', ...references]) await fs.copyFile(path.join(source, file), path.join(src, file));
  if (card.mannequin) {
    const mannequin = await fs.readFile(path.join(source,'mannequin.svg'));
    if (hash(mannequin) !== card.mannequinSha256) throw new Error('Final mannequin mismatch: ' + id);
    await fs.writeFile(path.join(src,'mannequin.svg'), mannequin);
    await fs.copyFile(path.join(source,'mannequin.png'), path.join(src,'mannequin.png'));
  }
  await fs.cp(path.join(source, 'browser-review'), path.join(rating,'browser-review'), {recursive:true});
  await fs.copyFile(path.join(source,'iteration-review.json'), path.join(rating,'iteration-review.json'));
  const summary = {
    character:id, name:card.name, version:'newest', round, inputHash:report.inputHash, renderModelHash:report.renderModelHash, nativeHash:report.nativeHash, seed:report.seed,
    status:'reviewed', reviewStatus:report.status, accepted:report.accepted, integration:report.integration.minimum, identity:report.identity.score, standardBody:report.standardBody.score,
    reviewedCases:report.integration.reviewed, plannedCases:report.integration.planned, compatibilityPoses:character.compatibilityPoseCount, identityProtocol:session.referenceReviewProtocol,
    scope:report.assessmentScope, ...(report.rubric ? {rubric:report.rubric, bodyScoreScope:report.standardBody.scope} : {}),
    sourceSnapshot:`archived/rounds/${id}/round-${round}`, reviewUrl:`http://127.0.0.1:6187/?round=${round}&character=${id}`,
  };
  const art = escape(card.name);
  const titles = `融合已审最低 ${summary.integration} · 立绘还原 ${summary.identity}${summary.standardBody === null ? '' : ` · ${summary.rubric ? '素体专项' : '素体局部'} ${summary.standardBody}`}`;
  await writeJSON(path.join(destination, 'rating.json'), summary);
  await fs.writeFile(path.join(destination,'index.html'), page(`${art} · newest`, `<h1>${art} · R${round}</h1><p>${titles}</p><p><a href="../index.html">全部角色</a> · <a href="src/index.html">角色资产</a> · <a href="rating/index.html">评分依据</a> · <a href="${summary.reviewUrl}">在线混搭</a></p><a href="src/character.svg"><img src="src/character.png" alt="${art}"></a>`));
  const mannequinLinks = card.mannequin ? ' · <a href="mannequin.svg">素体 SVG</a> · <a href="mannequin.png">素体 PNG</a>' : '';
  const bodyReferenceLink = character.bodyReference ? '<li><a href="reference-body-standard.png">标准立绘体块</a></li>' : '';
  await fs.writeFile(path.join(src,'index.html'), page(`${art} · 角色资产`, `<h1>${art} · 角色资产</h1><p><a href="../index.html">角色主页</a> · <a href="character.svg">全套 SVG</a> · <a href="character.png">全套 PNG</a>${mannequinLinks} · <a href="compatibility/manifest.json">12 个姿态清单</a></p><ul><li><a href="reference.jpg">标准立绘</a></li><li><a href="reference-local.md">角色档案</a></li><li><a href="reference-a-pose.png">A-Pose 三视图</a></li><li><a href="reference-a-pose.md">造型说明</a></li>${bodyReferenceLink}</ul><img src="character.png" alt="${art}">`));
  const evidence = [...new Set([report.identity.evidence.image, report.identity.referenceAudit.turnaroundEvidence.image,
    report.standardBody.evidence.image, ...(report.standardBody.additionalEvidence ?? []).map(view => view.image),
    ...(report.integration.sweep ?? []).map(view => view.image), ...report.integration.cases.map(entry => entry.evidence.image)])];
  await fs.writeFile(path.join(rating,'index.html'), page(`${art} · 评分依据`, `<h1>${art} · 评分依据</h1><p>${titles}</p><p>混搭已审 ${summary.reviewedCases}/${summary.plannedCases} · ${summary.accepted ? '完整通过' : '待完整验收'}</p><p><a href="../index.html">角色主页</a> · <a href="iteration-review.json">独立评分</a></p><ul>${evidence.map(file => `<li><a href="${escape(file)}">${escape(file)}</a></li>`).join('')}</ul>`));
  ratings.push(summary);
}
await fs.copyFile(path.join(gallery,'overview.png'), path.join(staged,'overview.png'));
await writeJSON(path.join(staged, 'manifest.json'), {version:'newest', round, identityProtocol:session.referenceReviewProtocol, characters:ratings});
const display = ratings.map(rating => `<article><a href="${rating.character}/index.html"><img src="${rating.character}/src/character.png" alt="${escape(rating.name)}"></a><h2><a href="${rating.character}/index.html">${escape(rating.name)}</a></h2><p>融合 ${rating.integration} · 立绘 ${rating.identity}${rating.standardBody === null ? '' : ` · ${rating.rubric ? '素体专项' : '素体局部'} ${rating.standardBody}`}</p><p>混搭已审 ${rating.reviewedCases}/${rating.plannedCases} · ${rating.accepted ? '完整通过' : '待完整验收'}</p><p><a href="${rating.character}/src/index.html">素材</a> · <a href="${rating.character}/rating/index.html">评分依据</a></p></article>`).join('');
await fs.writeFile(path.join(staged,'index.html'), page('Fashion newest', `<h1>Fashion · newest · R${round}</h1><p>${ratings.length} 位 AI 娘 · <a href="overview.png">全览</a> · <a href="../${galleryName}/index.html">迭代记录</a> · <a href="../archived/newest-before-round-${round}/index.html">上期冻结稿</a></p><main class="gallery">${display}</main>`));

await fs.rename(newest, prior);
try { await fs.rename(staged, newest); }
catch (error) { await fs.rename(prior, newest); throw error; }
await writeJSON(path.join(results, 'versions.json'), {newest:ratings});
await fs.copyFile(path.join(newest,'overview.png'), path.join(root,'preview.png'));
console.log(JSON.stringify({newest, prior, round, characters:ratings.length, reviewed:ratings.reduce((count, role) => count + role.reviewedCases, 0)}));

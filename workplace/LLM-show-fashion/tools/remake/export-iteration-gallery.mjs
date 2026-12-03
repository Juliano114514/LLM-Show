import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {remakeCharacters} from './roster.mjs';
import {namespace, strip, wrap} from '../fashion-character.mjs';

const root = fileURLToPath(new URL('../..', import.meta.url));
const runtime = path.join(root, 'ai-workspace/runtime');
const archive = path.join(root, 'results/archived/rounds');
const limit = JSON.parse(await fs.readFile(path.join(root, 'ai-workspace/state/iteration-limit.json')));
const round = Number(process.argv[2]);
if (!Number.isInteger(round) || round < limit.minReviewRound || round > limit.maxReviewRound) throw new Error('Specify an authorized completed round');
const sharp = createRequire(path.join(root, '../LLM-show-classic/tools/.deps/package.json'))('sharp');
const galleryName = process.argv[3] ?? path.basename(limit.reviewGallery ?? 'ai-reference-20261125');
if (!/^ai-reference-[a-z0-9-]+$/.test(galleryName)) throw new Error('Specify a local Fashion iteration gallery name');
const output = path.join(root, 'results', galleryName);
const relativeRoot = path.join(output, `round-${round}`);
const roster = remakeCharacters.filter(role => limit.roleIds.includes(role.id));
const read = async file => JSON.parse(await fs.readFile(file));
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const esc = value => String(value ?? '待审').replace(/[&<>"']/g, token => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[token]));
const scoreLabels = {
  pose:'动作与重心', expression:'神态', hairAndFace:'发型与头脸', costume:'衣装', signatureFeatures:'识别配饰',
  garmentFit:'衣装与肢体配合', texture:'质感纹理', fashionStyle:'Fashion 笔触风格', seams:'层序接缝',
  poseAndForm:'体块姿态与肢体线条', hairAndTextile:'发丝与布料质感', garmentStructure:'衣装结构及肢体配合', characterStyle:'身份风格',
  poseAndBalance:'姿态与重心', volumeAndJoints:'体块与关节转折', proportionAndLine:'肢体比例与连续线条',
};

const input = await Promise.all(roster.map(async role => {
  const reviewPath = path.join(archive, role.id, `round-${round}/iteration-review.json`);
  const review = await read(reviewPath);
  const snapshot = await read(path.join(runtime, 'review-rounds/staged', `r${round}-${review.stage}/catalog.json`));
  const character = snapshot.characters.find(character => character.id === role.id);
  if (review.role !== role.id || review.round !== round || review.inputHash !== character?.inputHash) throw new Error(`Review mismatch: ${role.id}`);
  const source = path.resolve(runtime, `.${character.layers.body.split('/parts/')[0]}`);
  const vector = await fs.readFile(path.join(source, 'character.svg'));
  if (hash(vector) !== character.inputFiles.find(file => file.path === 'character.svg')?.sha256) throw new Error(`Full vector mismatch: ${role.id}`);
  const layerFiles = ['parts/body.svg', 'parts/face.svg', 'parts/features.svg', 'anatomy-parts/hands.svg'];
  const layers = await Promise.all(layerFiles.map(async relative => {
    const bytes = await fs.readFile(path.join(source, relative));
    if (hash(bytes) !== character.inputFiles.find(file => file.path === relative)?.sha256) throw new Error(`Standard vector mismatch: ${role.id}/${relative}`);
    return namespace(strip(bytes.toString('utf8')), 'mannequin-' + path.basename(relative, '.svg'));
  }));
  const mannequin = Buffer.from(wrap(layers.join('')));
  return {role, review, reviewPath, character, source, vector, mannequin};
}));

await fs.mkdir(output, {recursive:true});
await fs.mkdir(relativeRoot);
const cards = [];
const overview = [];
for (const {role, review, reviewPath, character, source, vector, mannequin} of input) {
  const directory = path.join(relativeRoot, role.id);
  await fs.mkdir(directory);
  await fs.writeFile(path.join(directory, 'character.svg'), vector);
  await sharp(vector, {density:216}).png().toFile(path.join(directory, 'character.png'));
  await fs.writeFile(path.join(directory, 'mannequin.svg'), mannequin);
  await sharp(mannequin, {density:216}).png().toFile(path.join(directory, 'mannequin.png'));
  await fs.cp(path.join(source, 'parts'), path.join(directory, 'parts'), {recursive:true});
  await fs.cp(path.join(source, 'anatomy-parts'), path.join(directory, 'anatomy-parts'), {recursive:true});
  if (character.compatibilityPoseCount) await fs.cp(path.join(source, 'compatibility'), path.join(directory, 'compatibility'), {recursive:true});
  for (const reference of character.inputFiles.filter(item => item.path.startsWith('reference'))) await fs.copyFile(path.join(source,reference.path), path.join(directory,reference.path));
  await fs.copyFile(reviewPath, path.join(directory,'iteration-review.json'));
  await fs.cp(path.join(path.dirname(reviewPath), 'browser-review'), path.join(directory,'browser-review'), {recursive:true});
  const left = cards.length % 5 * 198;
  const top = Math.floor(cards.length / 5) * 332;
  const image = await sharp(vector, {density:100}).resize(180,291,{fit:'contain',background:'#0000'}).png().toBuffer();
  const label = Buffer.from(`<svg width="198" height="28"><text x="99" y="20" text-anchor="middle" font-family="Microsoft YaHei, Arial, sans-serif" font-size="13" fill="#44334f">${esc(role.name)}</text></svg>`);
  overview.push({input:image,left:left+9,top:top+4},{input:label,left,top:top+295});
  const turnaround = review.identity.referenceAudit?.turnaroundEvidence?.image;
  const integrationEvidence = review.integration.cases[0]?.evidence?.image;
  cards.push({id:role.id,name:role.name,round,identity:review.identity.score,mix:review.integration.minimum,body:review.standardBody.score,viewed:review.integration.reviewed,planned:review.integration.planned,accepted:review.accepted,targetCount:character.compatibilityPoseCount ?? 0,fullImage:`${role.id}/character.png`,fullVector:`${role.id}/character.svg`,mannequin:`${role.id}/mannequin.svg`,mannequinSha256:hash(mannequin),report:`${role.id}/iteration-review.json`,evidence:`${role.id}/${review.identity.evidence.image}`,turnaroundEvidence:turnaround ? `${role.id}/${turnaround}` : undefined,reviewUrl:review.identity.evidence.url,feedback:review.feedback,
    integrationEvidence:integrationEvidence ? `${role.id}/${integrationEvidence}` : undefined,
    nativeCases:review.integration.nativeCases?.map(({id, score, reason}) => ({id, score, reason})) ?? [],
    mixedCases:review.integration.cases.map(({id, score, reason, observations}) => ({id, score, reason, observations})),
    identityReasons:review.identity.referenceAudit?.observations ?? [],
    bodyObservation:review.identity.referenceAudit?.bodyObservation,
    bodyReasons:review.standardBody.observations ?? [],
    bodyUnobserved:review.standardBody.unobserved ?? [],
    rubric:review.rubric,
  });
}
await sharp({create:{width:990,height:332*Math.ceil(cards.length/5),channels:4,background:'#f7f3f8'}}).composite(overview).png().toFile(path.join(relativeRoot,'overview.png'));

const phases = (await fs.readdir(output,{withFileTypes:true})).filter(file => file.isDirectory() && /^round-\d+$/.test(file.name)).map(file => Number(file.name.slice(6))).sort((a,b)=>b-a);
const roundLinks = '<a href="../index.html">全部轮次</a>' + phases.map(number => `<a href="../round-${number}/index.html"${number===round?' aria-current="page"':''}>R${number}</a>`).join('');
const materialReview = cards.every(item => item.rubric === 'fashion-r61-r65-v1');
const scoreNotes = rows => `<ul>${rows.map(row => `<li><b>${esc(scoreLabels[row.dimension])} · ${esc(row.score)}/${esc(row.maximum)}</b> ${esc(row.note)}</li>`).join('')}</ul>`;
const reasons = item => `<details><summary>评分理由</summary>
  <h3>原生校准</h3><ul>${item.nativeCases.map(row => `<li><b>${esc(row.id.toUpperCase())} · ${esc(row.score)}</b> ${esc(row.reason)}</li>`).join('')}</ul>
  <h3>混搭</h3><ul>${item.mixedCases.map(row => `<li><b>${esc(row.id.split('--').at(-1).toUpperCase())} · ${esc(row.score)}</b> ${esc(row.reason)}${row.observations ? scoreNotes(row.observations) : ''}</li>`).join('')}</ul>
  <h3>立绘还原</h3>${scoreNotes(item.identityReasons)}
  ${item.bodyReasons.length ? `<h3>素体专项</h3>${scoreNotes(item.bodyReasons)}${item.bodyUnobserved.length ? `<p>未覆盖 ${esc(item.bodyUnobserved.join('、'))}</p>` : ''}` : ''}
  ${item.bodyObservation ? `<p><b>几何体块与木偶</b> ${esc(item.bodyObservation)}</p>` : ''}</details>`;
const card = item => `<article><a class="figure" href="${item.fullVector}"><img src="${item.fullImage}" alt="${esc(item.name)} 娘 Fashion 全套" loading="lazy"></a>
  <h2>${esc(item.name)} 娘</h2><dl><div><dt>融合最低</dt><dd>${esc(item.mix)}</dd></div><div><dt>立绘还原</dt><dd>${esc(item.identity)}</dd></div>${item.body === null ? '' : `<div><dt>${item.rubric ? '素体专项' : '素体局部'}</dt><dd>${esc(item.body)}</dd></div>`}</dl>
  <p>混搭已审 ${item.viewed}/${item.planned} · ${item.targetCount} 个原生姿态变体 · ${item.accepted?'完整通过':'待完整验收'}</p>
  <p>${esc(item.feedback)}</p>${reasons(item)}<footer><a href="${item.fullVector}">SVG</a><a href="${item.fullImage}">PNG</a><a href="${item.mannequin}">标准素体</a>${item.integrationEvidence ? `<a href="${item.integrationEvidence}">三组原生与混搭</a>` : ''}<a href="${item.evidence}">立绘、A-Pose 与体块</a><a href="${item.report}">评分记录</a><a href="${esc(item.reviewUrl)}">原生图层复查</a></footer></article>`;
const page = `<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AI 娘 Fashion · R${round}</title>
<style>
:root{color-scheme:light;font:15px system-ui,"Microsoft YaHei",sans-serif;color:#322739;background:#eeeaf2}body{max-width:1456px;margin:auto;padding:34px clamp(14px,4vw,60px)}a{color:#70478c}header{display:flex;align-items:end;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:20px}h1{margin:0;font-size:clamp(27px,4vw,42px)}header p{margin:8px 0 0;color:#62536c}nav{display:flex;gap:8px;flex-wrap:wrap}nav a{padding:6px 12px;border:1px solid #bdacc8;text-decoration:none;background:#fbf9fc}nav a[aria-current]{background:#e0d3e7;font-weight:700}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(248px,1fr));gap:18px}article{background:#faf8fc;border:1px solid #d2c3da;padding:12px 14px;display:flex;flex-direction:column;min-width:0}article h2{margin:12px 0 8px}.figure{display:grid;place-items:center;background:#fff;height:360px}.figure img{display:block;width:100%;height:100%;object-fit:contain}dl{display:grid;grid-template-columns:repeat(3,1fr);margin:0;padding:8px;background:#eee7f2}dt{font-size:11px;color:#655271}dd{margin:4px 0 0;font-weight:700}p{line-height:1.45;overflow-wrap:anywhere}article p{font-size:12px;margin:9px 0 2px}footer{margin-top:auto;padding-top:12px;display:flex;gap:8px;flex-wrap:wrap;font-size:12px}.credit{margin-top:24px;color:#62536c;font-size:12px}
</style>
<style>details{margin:10px 0;color:#493b55;font-size:12px;line-height:1.5}summary{cursor:pointer;font-weight:600}details h3{font-size:12px;margin:8px 0 3px}details ul{margin:0;padding-left:17px}details li+li{margin-top:4px}</style>
<header><div><h1>AI 娘 Fashion</h1><p>第 ${round - limit.minReviewRound + 1} 轮 · R${round} · ${cards.length} 位角色 · <a href="overview.png">全览 PNG</a>${materialReview ? ' · <a href="../../../rating-rules/SCORING.md#r61r65-临时评分">临时评分权重</a>' : ''}</p></div><nav aria-label="迭代轮次">${roundLinks}</nav></header>
<main>${cards.map(card).join('\n')}</main><p class="credit">角色参考署名 ZipZipPipe。DeepSeek 原型署名上善无形。每个目录保留对应来源及使用条件，适用非商业分享条款。</p></html>`;
await fs.writeFile(path.join(relativeRoot, 'index.html'), page);
await fs.writeFile(path.join(relativeRoot, 'manifest.json'), JSON.stringify({round,cards},null,2)+'\n');
const link = `round-${phases[0]}/index.html`;
if (phases[0] === round) await fs.copyFile(path.join(relativeRoot,'overview.png'),path.join(output,'overview.png'));
const links = phases.map(number => `<a href="round-${number}/index.html">第 ${number - limit.minReviewRound + 1} 轮 · R${number}</a>`).join('');
await fs.writeFile(path.join(output,'index.html'), `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>13 位 AI 娘 Fashion</title><style>body{margin:32px auto;padding:0 20px;max-width:940px;background:#eeeaf2;color:#322739;font:15px system-ui,sans-serif}h1{font-size:36px}a{color:#70478c}nav{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0}nav a{padding:6px 12px;border:1px solid #bdacc8;background:#fbf9fc;text-decoration:none}img{display:block;width:100%;background:#f7f3f8}</style>
<h1>13 位 AI 娘 Fashion</h1><p>每轮保留 SVG、PNG、分层资产和实际浏览器评分。</p><nav aria-label="迭代轮次">${links}</nav><a href="${link}"><img src="overview.png" alt="R${phases[0]}，13 位 AI 娘 Fashion 全览"></a></html>`);
console.log(JSON.stringify({round,characters:cards.length,output:relativeRoot}));

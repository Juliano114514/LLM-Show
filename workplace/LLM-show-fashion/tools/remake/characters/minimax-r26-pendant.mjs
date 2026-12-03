import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {order, strip, wrap} from '../../fashion-character.mjs';
import {assertSvgPathCommands} from '../svg-path-commands.mjs';

const root = path.resolve(import.meta.dirname, '../../..');
const source = path.join(root, 'ai-workspace/workspace/minimax/r06-standard');
const result = path.join(root, 'results/R26/minimax');
const out = path.join(result, 'author');
const repo = path.resolve(root, '../..');
const sharp = createRequire(import.meta.url)(path.join(root, '../LLM-show-classic/tools/.deps/node_modules/sharp'));
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const marker = '<ellipse cx="71.06" cy="53.41" rx="0.77" ry="0.65" fill="#dfcec6"/>';
const component = `<g data-component="r26-choker-linked-teardrop" data-authoring="original-fixed-width-geometric-fills">
<path fill="#865c4e" fill-rule="evenodd" d="M71.06 52.46L71.68 52.73L71.94 53.4L71.72 54.09L71.1 54.43L70.47 54.1L70.22 53.45L70.44 52.8Z M71.06 52.98L70.78 53.16L70.69 53.48L70.83 53.83L71.1 53.96L71.38 53.76L71.46 53.4L71.32 53.1Z"/>
<path fill="#e8ba86" d="M70.44 52.8L71.06 52.46L71.68 52.73L71.32 53.1L71.06 52.98L70.78 53.16L70.69 53.48L70.22 53.45Z"/>
<line x1="71.12" y1="54.1" x2="71.17" y2="54.72" stroke="#c79265" stroke-width="1" stroke-linecap="round"/>
<path fill="#865c4e" d="M71.17 54.54L71.91 55.3L72.26 56.14L72.12 56.82L71.59 57.25L70.9 57.31L70.27 56.94L70.06 56.29L70.4 55.41Z"/>
<path fill="#c79265" d="M71.17 54.79L71.77 55.44L72 56.19L71.85 56.72L71.43 57L70.94 57.01L70.49 56.73L70.34 56.25L70.62 55.52Z"/>
<path fill="#e8ba86" d="M71.17 54.79L70.62 55.52L70.34 56.25L70.49 56.73L70.94 57.01L71.05 56.66L70.78 56.38L70.88 55.86L71.42 55.14Z"/>
<path fill="#edbca7" d="M71.2 55.39L71.63 56.04L71.67 56.44L71.36 56.69L71.02 56.62L70.86 56.35L70.99 55.88Z"/>
</g>`;

async function filesBelow(dir) {
  const found = [];
  for (const e of await fs.readdir(dir, {withFileTypes:true})) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) found.push(...await filesBelow(full));
    else if (e.isFile()) found.push(full);
  }
  return found;
}
const relative = p => path.relative(source, p).split(path.sep).join('/');
const before = await fs.readFile(path.join(source, 'character.svg'));
const frozen = await fs.readFile(path.join(root, 'results/R25/minimax/character.svg'));
if (!before.equals(frozen)) throw new Error('Expected exact retained R25 MiniMax character');
const all = await filesBelow(source);
const old = new Map(await Promise.all(all.map(async p => [relative(p), await fs.readFile(p)])));
const layers = Object.fromEntries(await Promise.all(order.map(async key => [key, await fs.readFile(path.join(source, 'parts', key+'.svg'), 'utf8')])));
if (wrap(order.map(key => strip(layers[key])).join('')) !== before.toString()) throw new Error('Existing standard composition differs from layer contract');
const manifestPath = path.join(source, 'compatibility/manifest.json');
const manifest = JSON.parse(old.get('compatibility/manifest.json'));
const topFiles = ['parts/top.svg', ...Object.values(manifest.poses).map(p => 'compatibility/'+p.layers.top)];
if (topFiles.length !== 13) throw new Error('Expected standard plus twelve compatibility tops');
for (const file of topFiles) {
  const text = old.get(file)?.toString();
  if (!text || text.split(marker).length !== 2 || text.includes('r26-choker-linked-teardrop')) throw new Error('Unexpected pendant baseline '+file);
}
await fs.mkdir(out, {recursive:true});
await fs.writeFile(path.join(out, 'before-character.svg'), before);
await fs.writeFile(path.join(out, 'before-top.svg'), old.get('parts/top.svg'));
await fs.writeFile(path.join(out, 'before-hashes.json'), JSON.stringify(Object.fromEntries([...old].map(([f,b]) => [f,sha(b)])),null,2)+'\n');
for (const file of topFiles) await fs.writeFile(path.join(source,file), old.get(file).toString().replace(marker,component));
for (const pose of Object.values(manifest.poses)) pose.hashes['layers.top'] = sha(await fs.readFile(path.join(source,'compatibility',pose.layers.top)));
await fs.writeFile(manifestPath, JSON.stringify(manifest,null,2)+'\n');
layers.top = await fs.readFile(path.join(source,'parts/top.svg'),'utf8');
const after = wrap(order.map(key => strip(layers[key])).join(''));
await fs.writeFile(path.join(source,'character.svg'), after);
await fs.writeFile(path.join(result,'character.svg'), after);
await fs.copyFile(path.join(source,'mannequin.svg'),path.join(result,'mannequin.svg'));
const baseBackground = '#faf9f7';
for (const [name,bytes] of [['before',before],['after',Buffer.from(after)]]) {
  await sharp(bytes).flatten({background:baseBackground}).png().toFile(path.join(out,name+'-1x.png'));
  await sharp(bytes,{density:288}).flatten({background:baseBackground}).png().toFile(path.join(out,name+'-4x.png'));
  const raster = await sharp(bytes).png().toBuffer();
  await sharp(raster).resize(560,904,{kernel:'nearest'}).flatten({background:baseBackground}).png().toFile(path.join(out,name+'-4x-nearest.png'));
  await sharp(bytes,{density:864}).extract({left:60*12,top:48*12,width:22*12,height:19*12}).flatten({background:baseBackground}).png().toFile(path.join(out,name+'-neck-12x.png'));
}
await sharp(Buffer.from(layers.top),{density:288}).flatten({background:baseBackground}).png().toFile(path.join(out,'top-isolation-4x.png'));
const compat = [];
for (const [id,pose] of Object.entries(manifest.poses)) {
  const svg = wrap((await Promise.all(order.map(async key => strip(await fs.readFile(path.join(source,'compatibility',pose.layers[key]),'utf8'))))).join(''));
  await fs.writeFile(path.join(out,id+'.svg'),svg);
  const png = await sharp(Buffer.from(svg)).flatten({background:baseBackground}).png().toBuffer();
  const n = Number(id.replace('native-body-',''))-1;
  compat.push({input:png,left:(n%6)*140,top:Math.floor(n/6)*226});
}
await sharp({create:{width:840,height:452,channels:4,background:baseBackground}}).composite(compat).png().toFile(path.join(out,'compatible-12-1x.png'));
const references = ['standard.jpg','a-pose.png',...['01-hair','02-garment-parts','03-dressing-sequence','04-accessories'].map(n=>'drawing-study/'+n+'.png')];
const referenceHashes = {};
for (const file of references) referenceHashes[file] = sha(await fs.readFile(path.join(repo,'ai-reference/minimax',file)));
const nativeHashes = {};
for (const id of ['1014034','1018483']) {
  const file = path.join(repo,'qq-show-fashion/fashion/thumbnails',id+'.gif');
  nativeHashes[id] = sha(await fs.readFile(file));
  const png = await sharp(file,{page:0,pages:1}).png().toBuffer();
  await fs.writeFile(path.join(out,'native-'+id+'-1x.png'),png);
  const meta = await sharp(png).metadata();
  await sharp(png).resize(meta.width*4,meta.height*4,{kernel:'nearest'}).png().toFile(path.join(out,'native-'+id+'-4x.png'));
}
const now = new Map(await Promise.all(all.map(async p => [relative(p),await fs.readFile(p)])));
const changed = [...old].filter(([f,b]) => !b.equals(now.get(f))).map(([f])=>f);
const allowed = new Set([...topFiles,'character.svg','compatibility/manifest.json']);
if (changed.some(f=>!allowed.has(f)) || changed.length!==15) throw new Error('Unexpected changed source paths');
for (const file of [...topFiles,'character.svg']) {
  const s = now.get(file).toString();
  assertSvgPathCommands(s,file);
  const ids = [...s.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  if (ids.length!==new Set(ids).size) throw new Error('Duplicate id '+file);
  for (const m of s.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g)) if (!ids.includes(m[1])) throw new Error('Unresolved reference '+file);
}
const scope = topFiles.map(file => ({file,onlyPendantChanged:now.get(file).toString().replace(component,marker)===old.get(file).toString()}));
if (scope.some(s=>!s.onlyPendantChanged)) throw new Error('Pendant scope differed');
const audit = {
  round:'R26',internalRound:86,character:'minimax',baselineRound:'R25',
  beforeCharacterHash:sha(before),afterCharacterHash:sha(Buffer.from(after)),
  changedSourceFiles:changed,unchangedSourceFiles:all.length-changed.length,
  sourceFiles:all.length,scope,compatiblePoseCount:Object.keys(manifest.poses).length,
  referenceHashes,nativeHashes,feedbackHash:sha(await fs.readFile(path.join(root,'results/R25/minimax/feedback.md'))),
  geometryPreserved:true,existingAdapters:all.filter(f=>f.includes(path.sep+'adapters'+path.sep)).map(relative),
  newToolVocabulary:['polygonal closed fills','one fixed 1 px line'],
  sharedCatalogWritten:false,scoringPerformed:false,nextRoundStarted:false,
};
await fs.writeFile(path.join(out,'verification.json'),JSON.stringify(audit,null,2)+'\n');
console.log(JSON.stringify(audit,null,2));

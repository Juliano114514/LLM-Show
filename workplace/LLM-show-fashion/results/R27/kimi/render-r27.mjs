import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {order, strip, namespace, wrap} from '../../../tools/fashion-character.mjs';
const sharp = createRequire(path.resolve('workplace/LLM-show-classic/tools/.deps/package.json'))('sharp');
const base = 'workplace/LLM-show-fashion/ai-workspace/workspace/kimi/r06-standard';
const out = 'workplace/LLM-show-fashion/results/R27/kimi';
function assemble(dir, only = null) {
  return wrap(order.filter(k => !only || only.includes(k)).map(k => {
    let f = dir + '/parts/' + k + '.svg';
    if (!fs.existsSync(f)) f = base + '/parts/' + k + '.svg';
    if (!fs.existsSync(f)) return '';
    const src = fs.readFileSync(f, 'utf8');
    const ns = (src.match(/<svg\b[^>]*>/)?.[0].match(/\s+xmlns:[\w.-]+\s*=\s*(?:"[^"]*"|'[^']*')/g) || []).join('');
    return `<g data-slot="${k}"${ns}>${namespace(strip(src), 'proof-' + k)}</g>`;
  }).join(''));
}
async function save(name, s) {
  fs.writeFileSync(out + '/' + name + '.svg', s);
  await sharp(Buffer.from(s)).png().toFile(out + '/' + name + '-1x.png');
  await sharp(Buffer.from(s), {density:288}).png().toFile(out + '/' + name + '-4x.png');
}
await save('before-character', fs.readFileSync(out + '/before-character.svg', 'utf8'));
await save('before-bottom', fs.readFileSync(out + '/before-bottom.svg', 'utf8'));
await save('after-character', fs.readFileSync(base + '/character.svg', 'utf8'));
await save('after-bottom', fs.readFileSync(base + '/parts/bottom.svg', 'utf8'));
await save('after-no-top', assemble(base, order.filter(k => k !== 'top')));
await save('after-body-and-bottom', assemble(base, ['body','shoes','bottom','hands']));
for (const scale of [1,4]) {
  for (const kind of ['character','bottom']) {
    const cells = [];
    for (const [i,n] of ['before','after'].entries()) cells.push({input: await sharp(out + `/${n}-${kind}-${scale}x.png`).flatten({background:'#ece8f0'}).png().toBuffer(), left:i*140*scale, top:0});
    await sharp({create:{width:280*scale,height:226*scale,channels:4,background:'#ece8f0'}}).composite(cells).png().toFile(out+`/${kind}-before-after-${scale}x.png`);
  }
}
const poses = JSON.parse(fs.readFileSync(base + '/compatibility/manifest.json')).poses;
const cells = [];
for (const id of Object.keys(poses)) {
  const s = assemble(base + '/compatibility/' + id);
  await save('compat-' + id, s);
  cells.push({input:await sharp(Buffer.from(s)).png().toBuffer(),left:(cells.length%6)*140,top:Math.floor(cells.length/6)*226});
}
await sharp({create:{width:840,height:452,channels:4,background:'#ece8f0'}}).composite(cells).png().toFile(out + '/compatibility-12-1x.png');
for (const id of ['1018252-421','1018139-421','1017290-421','1017384-430']) {
  await sharp('qq-show-fashion/fashion/previews/' + id + '.swf/1.png').resize(560,904,{kernel:'nearest'}).png().toFile(out + '/native-' + id + '-4x.png');
}
// Author-only evidence from the already fixed R27 draw, never another sample.
const draw = JSON.parse(fs.readFileSync('workplace/LLM-show-fashion/results/archived/rounds/sessions/round-87.json'));
const nativeEvidence = [];
const nativeCells = [];
for (const [i,context] of draw.contexts.entries()) {
  const item = context.sources.bottom;
  const file = 'workplace/LLM-show-fashion/ai-workspace/runtime' + item.src;
  const s = fs.readFileSync(file,'utf8');
  await save('fixed-' + context.id + '-bottom', s);
  nativeCells.push({input:await sharp(Buffer.from(s)).png().toBuffer(),left:i*140,top:0});
  nativeEvidence.push({context:context.id,seed:draw.seed,...item,localSource:file});
}
nativeCells.push({input:await sharp(base + '/parts/bottom.svg').png().toBuffer(),left:700,top:0});
await sharp({create:{width:840,height:226,channels:4,background:'#ece8f0'}}).composite(nativeCells).png().toFile(out + '/fixed-five-and-bottom-1x.png');
const references = [{name:'standard',file:'standard.jpg'}, {name:'a-pose',file:'a-pose.png'}, {name:'body-standard',file:'body-standard.png'},
  ...['01-hair','02-garment-parts','03-dressing-sequence','04-accessories'].map(n=>({name:n,file:'drawing-study/'+n+'.png'}))];
const original = await sharp('ai-reference/kimi/standard.jpg').resize(140,226,{fit:'contain',background:'#ece8f0'}).png().toBuffer();
const figure = await sharp(base+'/character.svg').flatten({background:'#ece8f0'}).png().toBuffer();
await sharp({create:{width:280,height:226,channels:4,background:'#ece8f0'}}).composite([{input:original,left:0,top:0},{input:figure,left:140,top:0}]).png().toFile(out+'/original-and-current-1x.png');
const crypto = await import('node:crypto');
const hash = bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
for(const row of nativeEvidence) {
  row.svgSha256=hash(fs.readFileSync(row.localSource));
  row.sources=row.sources.map(id=>({id,raw:'qq-show-fashion/fashion/raw/'+id+'.swf',sha256:hash(fs.readFileSync('qq-show-fashion/fashion/raw/'+id+'.swf'))}));
}
fs.writeFileSync(out+'/native-evidence.json',JSON.stringify({fixedSeed:draw.seed,fixedFive:nativeEvidence,nearby:['1018252-421','1018139-421','1017290-421','1017384-430'].map(id=>({id,raw:'qq-show-fashion/fashion/raw/'+id+'.swf',sha256:hash(fs.readFileSync('qq-show-fashion/fashion/raw/'+id+'.swf'))})),references:references.map(r=>({...r,sha256:hash(fs.readFileSync('ai-reference/kimi/'+r.file))}))},null,2)+'\n');
for(const name of ['white-layers-only','left-night-only','right-return-only','stage-1-white','stage-2-frill','stage-3-left-night','stage-4-complete']) {
  await save(name,fs.readFileSync(out+'/'+name+'.svg','utf8'));
}
for(const scale of [1,4]) {
  const cells=[];
  for(const [i,n] of ['stage-1-white','stage-2-frill','stage-3-left-night','stage-4-complete'].entries()) cells.push({input:await sharp(out+`/${n}-${scale}x.png`).png().toBuffer(),left:i*140*scale,top:0});
  await sharp({create:{width:560*scale,height:226*scale,channels:4,background:'#ece8f0'}}).composite(cells).png().toFile(out+`/dressing-stages-${scale}x.png`);
}
console.log('Kimi R27 rendered: before/after 1x/4x, isolated bottom, removal and 12 existing poses.');

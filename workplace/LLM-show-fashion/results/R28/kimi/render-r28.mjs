import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {order,strip,namespace,wrap} from '../../../tools/fashion-character.mjs';
const sharp=createRequire(path.resolve('workplace/LLM-show-classic/tools/.deps/package.json'))('sharp');
const base='workplace/LLM-show-fashion/ai-workspace/workspace/kimi/r06-standard';
const out='workplace/LLM-show-fashion/results/R28/kimi';
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function assemble(dir,omit=[],beforePose=null) {
  return wrap(order.filter(k=>!omit.includes(k)).map(k=>{
    let f=dir+'/parts/'+k+'.svg';
    if(beforePose&&['top','prop'].includes(k)) f=out+'/before-compatible/'+beforePose+'/'+k+'.svg';
    if(!fs.existsSync(f))f=base+'/parts/'+k+'.svg';
    const s=fs.readFileSync(f,'utf8');
    const ns=(s.match(/<svg\b[^>]*>/)?.[0].match(/\s+xmlns:[\w.-]+\s*=\s*(?:"[^"]*"|'[^']*')/g)||[]).join('');
    return '<g data-slot="'+k+'"'+ns+'>'+namespace(strip(s),'proof-'+k)+'</g>';
  }).join(''));
}
async function save(name,s) {
  fs.writeFileSync(out+'/'+name+'.svg',s);
  await sharp(Buffer.from(s)).png().toFile(out+'/'+name+'-1x.png');
  await sharp(Buffer.from(s),{density:288}).png().toFile(out+'/'+name+'-4x.png');
}
for(const name of ['character','top','prop']) {
  await save('before-'+name,fs.readFileSync(out+'/before-'+name+'.svg','utf8'));
  await save('after-'+name,fs.readFileSync(name==='character'?base+'/character.svg':base+'/parts/'+name+'.svg','utf8'));
  for(const scale of [1,4]){
    const cells=[];
    for(const [i,state] of ['before','after'].entries()) cells.push({input:await sharp(out+`/${state}-${name}-${scale}x.png`).flatten({background:'#ece8f0'}).png().toBuffer(),left:i*140*scale,top:0});
    await sharp({create:{width:280*scale,height:226*scale,channels:4,background:'#ece8f0'}}).composite(cells).png().toFile(out+`/${name}-before-after-${scale}x.png`);
  }
}
await save('after-no-top',assemble(base,['top']));
await save('after-no-prop',assemble(base,['prop']));
await save('after-no-bottom',assemble(base,['bottom']));
await save('clef-chain-only',fs.readFileSync(out+'/clef-chain-only.svg','utf8'));
for(const scale of [1,4]) {
  const cells=[];
  for(const [i,state] of ['before','after'].entries())cells.push({input:await sharp(out+`/${state}-character-${scale}x.png`).extract({left:40*scale,top:88*scale,width:52*scale,height:42*scale}).flatten({background:'#ece8f0'}).png().toBuffer(),left:i*52*scale,top:0});
  await sharp({create:{width:104*scale,height:42*scale,channels:4,background:'#ece8f0'}}).composite(cells).png().toFile(out+`/waist-before-after-${scale}x.png`);
}
const poses=JSON.parse(fs.readFileSync(base+'/compatibility/manifest.json')).poses;
const cells=[],beforeCells=[];
for(const id of Object.keys(poses)) {
  const s=assemble(base+'/compatibility/'+id);
  await save('compat-'+id,s);
  const before=assemble(base+'/compatibility/'+id,[],id);
  await save('before-compat-'+id,before);
  const loc={left:(cells.length%6)*140,top:Math.floor(cells.length/6)*226};
  cells.push({input:await sharp(Buffer.from(s)).png().toBuffer(),...loc});
  beforeCells.push({input:await sharp(Buffer.from(before)).png().toBuffer(),...loc});
}
for(const [name,c] of [['compatibility-12-1x',cells],['before-compatibility-12-1x',beforeCells]])await sharp({create:{width:840,height:452,channels:4,background:'#ece8f0'}}).composite(c).png().toFile(out+'/'+name+'.png');
for(const id of ['1018483','1014679','1032297']) {
  const f='qq-show-fashion/fashion/thumbnails/'+id+'.gif';
  await sharp(f).png().toFile(out+'/native-'+id+'-1x.png');
  const metadata=await sharp(f).metadata();
  await sharp(f).resize(metadata.width*4,metadata.height*4,{kernel:'nearest'}).png().toFile(out+'/native-'+id+'-4x.png');
}
await sharp('ai-reference/kimi/standard.jpg').extract({left:385,top:735,width:325,height:290}).png().toFile(out+'/reference-waist-original-crop.png');
const drawFile='workplace/LLM-show-fashion/results/archived/rounds/sessions/round-88.json';
const draw=JSON.parse(fs.readFileSync(drawFile));
const evidence={seed:draw.seed,drawSha256:hash(fs.readFileSync(drawFile)),fixedFive:draw.contexts.map(c=>({id:c.id,top:c.sources.top,bottom:c.sources.bottom,headwear:c.sources.headwear,prop:c.sources.prop})),
  nearby:['1018483','1014679','1032297'].map(id=>({id,kind:'existing mall GIF first frame; no SWF claim',path:'qq-show-fashion/fashion/thumbnails/'+id+'.gif',sha256:hash(fs.readFileSync('qq-show-fashion/fashion/thumbnails/'+id+'.gif'))})),
  references:['standard.jpg','a-pose.png','body-standard.png','drawing-study/01-hair.png','drawing-study/02-garment-parts.png','drawing-study/03-dressing-sequence.png','drawing-study/04-accessories.png'].map(file=>({file:'ai-reference/kimi/'+file,sha256:hash(fs.readFileSync('ai-reference/kimi/'+file))}))};
fs.writeFileSync(out+'/native-evidence.json',JSON.stringify(evidence,null,2)+'\n');
console.log('Kimi R28 rendered before/after, waist detail, slot removal and all 12 existing poses.');

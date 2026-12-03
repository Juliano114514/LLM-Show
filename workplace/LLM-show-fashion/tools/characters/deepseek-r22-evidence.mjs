import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../..');
const root=path.join(repo,'workplace/LLM-show-fashion');
const work=path.join(root,'ai-workspace/workspace/deepseek');
const frozen=path.join(root,'ai-workspace/runtime/ai/deepseek/v-d5dcb1a55e6c0493');
const out=path.join(root,'results/R22/deepseek/author');
const sharp=createRequire(path.join(repo,'workplace/LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const changed=[],stable=[];
for(const prefix of ['parts','anatomy-parts',...Array.from({length:12},(_,i)=>`compatibility/native-body-${i+1}/parts`),...Array.from({length:12},(_,i)=>`compatibility/native-body-${i+1}/anatomy`)])for(const file of await fs.readdir(path.join(frozen,prefix))){
 if(!file.endsWith('.svg'))continue;
 const relative=prefix+'/'+file,a=sha(await fs.readFile(path.join(frozen,relative))),b=sha(await fs.readFile(path.join(work,relative)));
 if(a===b)stable.push(relative);else{if(file!=='top.svg')throw new Error('Unexpected adjacent source change '+relative);changed.push({path:relative,before:a,after:b});}
}
const previousManifest=JSON.parse(await fs.readFile(path.join(frozen,'compatibility/manifest.json'))),manifest=JSON.parse(await fs.readFile(path.join(work,'compatibility/manifest.json'))),normalized=JSON.parse(JSON.stringify(manifest));
normalized.standardLayerHashes.top=previousManifest.standardLayerHashes.top;
for(const [id,p] of Object.entries(normalized.poses))p.hashes.top=previousManifest.poses[id].hashes.top;
if(JSON.stringify(normalized)!==JSON.stringify(previousManifest))throw new Error('Changed target geometry/bindings or unaffected file hashes');
const catalog=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/runtime/review-rounds/round-81/catalog.json'))),body=catalog.slots.find(s=>s.id==='body');
for(const [id,p] of Object.entries(manifest.poses))if(p.targetGeometryHash!==body.native.find(n=>n.id===id).geometryHash)throw new Error('Native target mismatch '+id);
const before=await fs.readFile(path.join(frozen,'parts/top.svg')),after=await fs.readFile(path.join(work,'parts/top.svg'));
function component(text,name){
 const start=text.indexOf(`<g data-component="${name}"`);if(start<0)throw new Error('Missing retained '+name);
 let depth=0;for(const m of text.slice(start).matchAll(/<\/?g\b[^>]*>/g)){
  depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;
  if(!depth)return text.slice(start,start+m.index+m[0].length);
 }throw new Error('Unclosed '+name);
}
const retainedR21TopComponents=[];
for(const name of ['deepseek-remake-open-shoulder-sleeve-seats','deepseek-remake-pinching-shoulder-sleeve-seat','deepseek-remake-supporting-shoulder-sleeve-seat','deepseek-remake-bowl-elbow-sleeve-return']){
 const a=sha(component(before.toString(),name)),b=sha(component(after.toString(),name));
 if(a!==b)throw new Error('Changed retained R21 component '+name);
 retainedR21TopComponents.push({name,sha256:a});
}
const a=await sharp(before,{density:576}).ensureAlpha().raw().toBuffer(),b=await sharp(after,{density:576}).ensureAlpha().raw().toBuffer();
let changedPixels=0,outsideWrists=0;const bounds=[Infinity,Infinity,-Infinity,-Infinity];
for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3]){
 const n=i/4,x=n%1120,y=Math.floor(n/1120);changedPixels++;
 bounds[0]=Math.min(bounds[0],x);bounds[1]=Math.min(bounds[1],y);bounds[2]=Math.max(bounds[2],x);bounds[3]=Math.max(bounds[3],y);
 if(!((x>=20*8&&x<40*8&&y>=95*8&&y<116*8)||(x>=100*8&&x<123*8&&y>=65*8&&y<89*8)))outsideWrists++;
}
if(outsideWrists)throw new Error('Paint change outside original wrist regions');
const unchangedMannequin=sha(await fs.readFile(path.join(frozen,'mannequin.svg')))===sha(await fs.readFile(path.join(work,'mannequin.svg')));
if(!unchangedMannequin)throw new Error('Changed standard body');
const native='qq-show-fashion/fashion/extracted/1018139-421.swf/frames/1.svg';
const cells=[
 ['native white return',path.join(repo,native),[57,115,20,20],8],
 ['standard grip cuff',path.join(repo,'ai-reference/deepseek/standard.jpg'),[270,737,230,230],1],
 ['R21 grip + hand',path.join(frozen,'character.svg'),[20,96,20,20],8],
 ['R22 grip + hand',path.join(work,'character.svg'),[20,96,20,20],8],
 ['R22 grip top only',path.join(work,'parts/top.svg'),[20,96,20,20],8],
 ['drawing cuff node',path.join(repo,'ai-reference/deepseek/drawing-study/02-garment-parts.png'),[525,598,235,235],1],
 ['standard bowl cuff',path.join(repo,'ai-reference/deepseek/standard.jpg'),[773,474,220,220],1],
 ['R21 bowl + hand',path.join(frozen,'character.svg'),[101,68,20,20],8],
 ['R22 bowl + hand',path.join(work,'character.svg'),[101,68,20,20],8],
 ['R22 bowl top only',path.join(work,'parts/top.svg'),[101,68,20,20],8]
];
const images=[];
for(let i=0;i<cells.length;i++){
 const [label,file,rect,scale]=cells[i],left=(i%5)*176,top=Math.floor(i/5)*202;
 let renderer=sharp(await fs.readFile(file),file.endsWith('.svg')?{density:576}:{});
 const img=await renderer.extract({left:rect[0]*scale,top:rect[1]*scale,width:rect[2]*scale,height:rect[3]*scale}).resize(160,160,{fit:'contain',background:'#edf0f5'}).png().toBuffer();
 images.push({input:Buffer.from(`<svg width="176" height="26"><text x="5" y="17" font-size="12" fill="#27334b">${label}</text></svg>`),left,top});
 images.push({input:img,left:left+8,top:top+28});
}
await sharp({create:{width:880,height:404,channels:4,background:'#edf0f5'}}).composite(images).png().toFile(path.join(out,'cuffs-native-standard-local.png'));
const poses=[];
for(const [row,dir] of [[0,frozen],[1,work]])for(const [column,n] of [1,8,9].entries()){
 const left=column*152,top=row*254;
 const svg=await fs.readFile(path.join(dir,`compatibility/native-body-${n}/full-compatible.svg`)).catch(async()=>{
  const {order,strip,wrap}=await import('../fashion-character.mjs');
  const s=[];for(const key of order)s.push(strip(await fs.readFile(path.join(dir,`compatibility/native-body-${n}/parts/${key}.svg`),'utf8')));
  return Buffer.from(wrap(s.join('')));
 });
 poses.push({input:Buffer.from(`<svg width="152" height="24"><text x="5" y="17" font-size="12" fill="#27334b">${row?'R22':'R21'} / native-body-${n}</text></svg>`),left,top});
 poses.push({input:await sharp(svg).png().toBuffer(),left:left+6,top:top+26});
}
await sharp({create:{width:456,height:508,channels:4,background:'#edf0f5'}}).composite(poses).png().toFile(path.join(out,'pose-families-1x.png'));
const sourceReferences=[];
for(const relative of [native,'ai-reference/deepseek/standard.jpg','ai-reference/deepseek/drawing-study/02-garment-parts.png'])sourceReferences.push({path:relative,sha256:sha(await fs.readFile(path.join(repo,relative)))});
await fs.writeFile(path.join(out,'integrity.json'),JSON.stringify({baseline:'v-d5dcb1a55e6c0493',stableSvgCount:stable.length,changedSvgLayers:changed,unchangedMannequin,geometryAndBindingsUnchanged:true,compatibilityPoses:Object.keys(manifest.poses).length,standardTop:{scale:8,changedPixels,outsideWrists,bounds:bounds.map(n=>n/8)},retainedR21TopComponents,sourceReferences},null,2)+'\n');
console.log(JSON.stringify({stableSvgCount:stable.length,changedTopLayers:changed.length,geometryAndBindingsUnchanged:true,outsideWrists,changedPixels}));

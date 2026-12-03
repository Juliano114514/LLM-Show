import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

// R21 author pass. The retained R20 is the only source; no rejected draft input.
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../..');
const base=path.join(repo,'workplace/LLM-show-fashion');
const work=path.join(base,'ai-workspace/workspace/deepseek');
const frozen=path.join(base,'ai-workspace/runtime/ai/deepseek/v-1464d38a2283eda4');
const out=path.join(base,'results/R21/deepseek/author');
const sharp=createRequire(path.join(repo,'workplace/LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const apron=[
 ['M57.5 104.3C62.1 109.9 70.7 112.3 78.84 109.1C75.6 113.4 70.2 115.1 66.17 113.71C61.65 112.16 58.49 108.81 57.5 104.3Z',
  'M57.5 104.3C60.8 108.2 66.1 110.8 72.9 110.3C70.7 113.1 66.8 114.4 63.6 112.5C60.6 110.8 58.5 107.8 57.5 104.3Z'],
 ['M80.92 104.7C78.82 111.63 71.53 116.43 63.8 118.45C69.59 118.77 75.55 116.46 78.82 112.6C80.4 110.32 80.67 107.76 80.92 104.7Z',
  'M80.92 104.7C79.6 111.3 75.4 115.8 70.3 119.1C67.6 120.8 65.5 122.7 64.2 124.2C65.3 120.1 69.2 117.2 73.4 114.5C77.2 111.9 79.3 108.2 80.92 104.7Z'],
 ['M59.58 108.9C64.3 112.31 69.37 113.45 74.26 111.94C70.43 114.47 64.67 114.48 59.58 108.9Z',
  'M59.58 108.9C62.8 111.5 66.8 113.2 70.1 112.3C67.9 114.5 63.5 113.5 59.58 108.9Z'],
 ['M80.02 108.38C77.1 114.21 70.95 117.61 65.34 118.83C69.97 118.59 76.49 116.21 79.12 112.65Z',
  'M80.02 108.38C78.3 113.8 74.9 117.1 70.6 120C68.2 121.6 66.5 123.3 65.2 125.1C65.4 122.8 67.8 120.6 70.2 118.9C75.1 115.8 78 112.1 80.02 108.38Z']
];
const elbow=[
 ['M88.48 80.02C89.2 82.15 90.21 84.66 91.22 85.08C92.15 85.56 93.44 84.56 95.65 82.87L95.48 87.79L91.87 90.42L88.91 86.91Z',
  'M88.48 80.02C89.2 82.15 90.21 84.66 91.22 85.08C92.15 85.56 93.44 84.56 95.65 82.87L95.48 87.79C94.4 88.7 93.1 89.9 91.87 90.42L88.91 86.91Z']
];
const returnNeedle='M88.48 80.02C89.2 82.15 90.21 84.66 91.22 85.08C92.15 85.56 93.44 84.56 95.65 82.87';
const pressure=`<g data-component="deepseek-r21-bowl-elbow-unequal-pressure">
<defs><clipPath id="ds-r21-bowl-existing-return"><path d="M88.48 80.02C89.2 82.15 90.21 84.66 91.22 85.08C92.15 85.56 93.44 84.56 95.65 82.87L95.48 87.79L91.87 90.42L88.91 86.91Z"/></clipPath></defs>
<g clip-path="url(#ds-r21-bowl-existing-return)">
<path d="M89.3 81.6C90 83.6 90.9 85.4 92 85.8C93.1 86.2 94.1 85.6 95.3 84.8C94.5 86.5 93.6 87.3 92.2 87.1C90.9 86.8 89.7 84.7 89.3 81.6Z" fill="#1d3049"/>
<path d="M90.1 84.1C90.9 85.6 91.8 86.5 92.8 86.3C93.8 86.1 94.6 85.5 95.1 85.1C94.5 86.3 93.4 86.9 92.6 86.8C91.5 86.6 90.5 85.3 90.1 84.1Z" fill="#54718e"/>
<path d="M89.5 86.2C90.6 87.8 91.4 88.7 92.8 88.4C93.8 88.2 94.5 87.8 95.3 87C94.6 88.8 93.3 89.8 92 89.4C90.8 89 90 87.8 89.5 86.2Z" fill="#21354e"/>
<path d="M90.4 87.7C91.4 88.7 92.2 89.2 93.1 88.8C92.3 89.8 91.1 89.2 90.4 87.7Z" fill="#627e98"/>
</g></g>`;
function change(text,pairs){
 for(const [before,after] of pairs){
  if(text.split(`d="${before}"`).length!==2)throw new Error('Expected one retained path: '+before);
  text=text.replace(`d="${before}"`,`d="${after}"`);
 }
 return text;
}
function topPass(text){
 text=change(text,elbow);
 const marker=`d="${returnNeedle}" fill="none" stroke="#263953" stroke-width="0.38" stroke-linejoin="round" stroke-linecap="round"/>`;
 if(!text.includes(marker))throw new Error('Retained elbow return missing');
 return text.replace(marker,marker+pressure);
}
await fs.mkdir(out,{recursive:true});
const ledger=[];
let previous=[];
try{previous=JSON.parse(await fs.readFile(path.join(out,'source-diff.json'))).files;}catch(error){if(error.code!=='ENOENT')throw error;}
async function edit(relative,kind){
 const source=await fs.readFile(path.join(frozen,relative));
 const old=await fs.readFile(path.join(work,relative));
 const next=Buffer.from(kind==='top'?topPass(source.toString()):kind==='both'?topPass(change(source.toString(),apron)):change(source.toString(),apron));
 if(sha(old)!==sha(source)&&sha(old)!==sha(next)&&sha(old)!==previous.find(row=>row.path===relative)?.after)throw new Error('Workspace differs from approved R20 '+relative);
 await fs.writeFile(path.join(work,relative),next);
 ledger.push({path:relative,before:sha(source),after:sha(next),bytesBefore:source.length,bytesAfter:next.length});
}
await edit('parts/top.svg','top');
await edit('parts/bottom.svg','bottom');
await edit('character.svg','both');
for(let n=1;n<=12;n++)await edit(`compatibility/native-body-${n}/parts/bottom.svg`,'bottom');
const manifestBase=await fs.readFile(path.join(frozen,'compatibility/manifest.json'));
const manifest=JSON.parse(manifestBase);
for(const key of ['top','bottom'])manifest.standardLayerHashes[key]=sha(await fs.readFile(path.join(work,'parts',key+'.svg')));
for(const pose of Object.values(manifest.poses))pose.hashes.bottom=sha(await fs.readFile(path.join(work,'compatibility',pose.layers.bottom)));
const manifestText=JSON.stringify(manifest,null,2)+'\n';
await fs.writeFile(path.join(work,'compatibility/manifest.json'),manifestText);
ledger.push({path:'compatibility/manifest.json',before:sha(manifestBase),after:sha(manifestText),meaning:'Only standard top/bottom and 12 bottom file hashes updated; pose geometry/bindings identical.'});
// Keep the local costume mirrors current. These are previews, not refresh inputs.
for(const [relative,kind] of [['03-costume.svg','both'],['body-under-costume.svg','both'],...Array.from({length:12},(_,i)=>[`compatibility/native-body-${i+1}/full-compatible.svg`,'bottom'])]){
 const old=await fs.readFile(path.join(work,relative));
 let text=old.toString();
 if(text.includes(`d="${apron[0][0]}"`))text=change(text,apron);
 else if(!text.includes(`d="${apron[0][1]}"`))throw new Error('Unexpected preview apron '+relative);
 if(kind==='both'&&!text.includes('deepseek-r21-bowl-elbow-unequal-pressure'))text=topPass(text);
 await fs.writeFile(path.join(work,relative),text);
 ledger.push({path:relative,before:previous.find(row=>row.path===relative)?.before??sha(old),after:sha(text),previewOnly:true});
 const stem=relative.slice(0,-4);
 if(!relative.includes('compatibility/'))await sharp(Buffer.from(text)).png().toFile(path.join(work,stem+'.png'));
 await sharp(Buffer.from(text),{density:216}).png().toFile(path.join(work,stem+'-3x.png'));
}
// Derived PNGs and direct comparison evidence use retained SVGs, not old PNG sizes.
for(const [relative,label] of [['character.svg','full'],['parts/top.svg','top'],['parts/bottom.svg','bottom']]){
 for(const [source,prefix] of [[frozen,'before'],[work,'after']]){
  const svg=await fs.readFile(path.join(source,relative));
  for(const scale of [1,8])await sharp(svg,{density:72*scale}).png().toFile(path.join(out,`${prefix}-${label}-${scale}x.png`));
 }
}
const current=await fs.readFile(path.join(work,'character.svg'));
await sharp(current).png().toFile(path.join(work,'character.png'));
await sharp(current,{density:216}).png().toFile(path.join(work,'character-3x.png'));
const bodySlot=JSON.parse(await fs.readFile(path.join(base,'ai-workspace/runtime/catalog.json'))).slots.find(s=>s.id==='body');
for(const [poseId,pose] of Object.entries(manifest.poses)){
 const target=bodySlot.native.find(o=>o.id===poseId);
 if(target.geometryHash!==pose.targetGeometryHash)throw new Error('Target geometry changed '+poseId);
}
await fs.writeFile(path.join(out,'source-diff.json'),JSON.stringify({baseline:'v-1464d38a2283eda4',baselineInputHash:'1464d38a2283eda4781c939dde93e0ecf6451fbeb305784105730de64879dd5c',apronPathReplacements:apron,elbowPathReplacements:elbow,elbowPressureGroup:pressure,files:ledger},null,2)+'\n');
console.log(JSON.stringify({edited:ledger.length,compatibilityPoses:Object.keys(manifest.poses).length,authorDirectory:out}));

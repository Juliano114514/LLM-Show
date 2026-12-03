import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,wrap} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const runtime=path.join(root,'ai-workspace/runtime'),workspace=path.join(root,'ai-workspace/workspace/gemini');
const sourceRoot=path.join(root,'results/archived/rounds/gemini/round-38');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const sourceBytes=await fs.readFile(path.join(sourceRoot,'cases.json')),cases=JSON.parse(sourceBytes);
const label=(text,width=600)=>Buffer.from(`<svg width="${width}" height="32"><text x="${width/2}" y="23" text-anchor="middle" font-family="Arial" font-size="13">${text}</text></svg>`);
async function board(file,entries){
 const cells=[];
 for(let i=0;i<entries.length;i++){
  const x=i%3*600,y=Math.floor(i/3)*520,item=entries[i];
  cells.push({input:item.left,left:x+10,top:y+40},{input:item.right,left:x+310,top:y+40},{input:label(item.label),left:x,top:y});
 }
 await sharp({create:{width:1800,height:1040,channels:4,background:'#eeebf2'}}).composite(cells).png().toFile(file);
}
async function nativePng(entry){
 const bytes=await fs.readFile(path.join(sourceRoot,entry.nativePng));
 if(sha(bytes)!==entry.nativePngSha256)throw new Error('Frozen native PNG changed '+entry.id);
 return bytes;
}
const first=cases.cases.filter(c=>c.kind==='single'&&c.context===0);
for(let page=0;page<4;page++){
 const entries=[];
 for(const entry of first.slice(page*6,page*6+6))entries.push({left:await nativePng(entry),right:await fs.readFile(path.join(sourceRoot,entry.png)),label:'R38 native100 / frozen Gemini / '+entry.slot});
 await board(path.join(workspace,'round6-r38-firstscan-'+(page+1)+'.png'),entries);
}
if(process.argv.includes('--before')){console.log('R38 twenty-one-slot first scan contact sheets ready');process.exit(0);}

const protectedInput=JSON.parse(await fs.readFile(path.join(workspace,'ROUND6_PROTECTED_R38.json'),'utf8'));
const protectedResults={};
for(const [name,record] of Object.entries(protectedInput.files)){
 const local=path.join(workspace,name.startsWith('anatomy.')?'anatomy-parts':'parts',name.split('.').at(-1)+'.svg');
 const bytes=await fs.readFile(local),match=sha(bytes)===record.sha256;
 protectedResults[name]={sha256:sha(bytes),expected:record.sha256,unchanged:match};
 if(!match)throw new Error('R38 accepted standard input changed '+name);
}
const manifestBytes=await fs.readFile(path.join(workspace,'compatibility/manifest.json')),manifest=JSON.parse(manifestBytes);
if(manifest.nativeHash!==cases.nativeHash)throw new Error('Current compatibility target catalog differs from R38');
const output=path.join(workspace,'round6-regressions');await fs.mkdir(output,{recursive:true});
const frozenParts=path.dirname(path.resolve(path.dirname(root),protectedInput.files.face.frozenPath));
for(const [name,details] of [
 ['tail',[['back',{left:26,top:112,width:62,height:84}]]]
]){
 const cells=[];
 for(let row=0;row<details.length;row++){
  const [key,crop]=details[row];
  for(const [col,dir] of [frozenParts,path.join(workspace,'parts')].entries()){
   const input=await sharp(path.join(dir,key+'.svg'),{density:432}).extract(Object.fromEntries(Object.entries(crop).map(([k,v])=>[k,v*6]))).resize(540,510,{fit:'contain',background:'#eeebf2'}).png().toBuffer();
   cells.push({input,left:col*580+20,top:row*560+40},{input:label((col?'New unscored':'Frozen R38')+' / '+key,560),left:col*580,top:row*560});
  }
 }
 await sharp({create:{width:1160,height:1120,channels:4,background:'#eeebf2'}}).composite(cells).png().toFile(path.join(workspace,'round6-'+name+'-details.png'));
}
const cache=new Map();
async function layer(file,transform,scale=2){
 const key=file+'|'+(transform||'')+'|'+scale;
 if(!cache.has(key))cache.set(key,(async()=>{
  const bytes=await fs.readFile(file),input=transform?Buffer.from(wrap(`<g transform="${transform}">${strip(bytes.toString('utf8'))}</g>`)):bytes;
  return {sha256:sha(bytes),png:await sharp(input,{density:72*scale}).resize(140*scale,226*scale).png().toBuffer()};
 })());
 return cache.get(key);
}
const protectionGroups=new Set(['prop','pair-hands_prop','pair-prop_fingers']);
const groups=['back','pair-back-hair_front-hair','pair-headwear_front-hair','multi-6-2','multi-8-2','multi-10-1','multi-10-2','multi-12-1','multi-12-2','multi-13-1',...protectionGroups];
const records=[],detailViews=[];
for(const group of groups){
 const tiles=[];
 for(let n=1;n<=5;n++){
  const entry=cases.cases.find(c=>c.id===`gemini--r38--${group}--n${n}`);
  if(!entry)throw new Error('Missing fixed regression '+group+'/'+n);
  const composites=[],layers=[];
  for(const original of entry.layers){
   let file;
   if(original.origin==='native')file=path.resolve(runtime,'.'+original.src);
   else{
    const pose=manifest.poses[entry.selection.__pose],anatomy=original.key.startsWith('body.'),key=anatomy?original.key.slice(5):original.key;
    if(pose&&pose.targetGeometryHash!==entry.selection.__targetGeometryHash)throw new Error('Different pose target '+entry.id);
    file=pose?path.join(workspace,'compatibility',pose[anatomy?'anatomy':'layers'][key]):path.join(workspace,anatomy?'anatomy-parts':'parts',key+'.svg');
   }
   const rendered=await layer(file,original.transform);
   if(original.origin==='native'&&rendered.sha256!==original.sha256)throw new Error('Unselected native bytes changed '+entry.id+'/'+original.key);
   composites.push({input:rendered.png,left:0,top:0});
   layers.push({key:original.key,origin:original.origin,file,sha256:rendered.sha256,transform:original.transform||null,frozenNativeSha256:original.origin==='native'?original.sha256:null});
  }
  const png=await sharp({create:{width:280,height:452,channels:4,background:'#00000000'}}).composite(composites).png().toBuffer();
  const native=await nativePng(entry),name=entry.id.replace('r38','round6-fixed-r38')+'.png';await fs.writeFile(path.join(output,name),png);
  const identical=sha(png)===sha(native);
  records.push({caseId:entry.id,selection:entry.selection,file:name,newPngSha256:sha(png),nativePngSha256:sha(native),layers,protectionCase:protectionGroups.has(group),identicalToFrozenNativePng:identical});
  if(group==='back'&&n===1){
   for(const [name,sourceLayers] of [['old',entry.layers],['new',layers]]){
    const stack=[];
    for(const part of sourceLayers){const file=name==='old'?path.resolve(runtime,'.'+part.src):part.file;stack.push({input:(await layer(file,part.transform,6)).png,left:0,top:0});}
    const bytes=await sharp({create:{width:840,height:1356,channels:4,background:'#00000000'}}).composite(stack).png().toBuffer(),file=name+'-back-n1-complete-6x.png';await fs.writeFile(path.join(output,file),bytes);detailViews.push({file,sha256:sha(bytes),scale:6,source:'Direct same-order vector layer rasterization;not upscaled2x'});
   }
  }
  tiles.push({left:native,right:png,label:'N'+n+' native100 / new unscored Gemini / '+group});
 }
 await board(path.join(output,group+'.png'),tiles);
 console.log(group+' / five exact R38 native regressions rendered');
}
const protection=records.filter(r=>r.protectionCase);
await fs.writeFile(path.join(output,'manifest.json'),JSON.stringify({character:'gemini',sourceRound:38,sourceInputHash:cases.inputHash,seed:cases.seed,nativeHash:cases.nativeHash,casesManifestSha256:sha(sourceBytes),compatibilityManifestSha256:sha(manifestBytes),protectedStandard:protectedResults,caseCount:records.length,nativeSourcesAndTransformsPreserved:true,propProtection:{count:protection.length,allFifteenPngsEqualNative:protection.length===15&&protection.every(r=>r.identicalToFrozenNativePng)},cases:records,detailViews,meaning:'Artist fixed-input regression evidence. It produces no art score and does not replace a fresh independent random review.'},null,2)+'\n');
console.log(JSON.stringify({cases:records.length,protectedStandard:Object.keys(protectedResults).length,propProtection:protection.filter(r=>r.identicalToFrozenNativePng).length,output}));

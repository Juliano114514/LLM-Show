import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../..');
const base=path.join(repo,'workplace/LLM-show-fashion');
const work=path.join(base,'ai-workspace/workspace/deepseek');
const frozen=path.join(base,'ai-workspace/runtime/ai/deepseek/v-1464d38a2283eda4');
const out=path.join(base,'results/R21/deepseek/author');
const sharp=createRequire(path.join(repo,'workplace/LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const ledger=JSON.parse(await fs.readFile(path.join(out,'source-diff.json')));
const expected=new Set(ledger.files.filter(x=>!x.previewOnly).map(x=>x.path));
let stable=0,changed=[];
for(const prefix of ['parts','anatomy-parts',...Array.from({length:12},(_,i)=>`compatibility/native-body-${i+1}/parts`),...Array.from({length:12},(_,i)=>`compatibility/native-body-${i+1}/anatomy`)]){
 for(const file of await fs.readdir(path.join(frozen,prefix))){
  if(!file.endsWith('.svg'))continue;
  const relative=prefix+'/'+file;
  const before=sha(await fs.readFile(path.join(frozen,relative))),after=sha(await fs.readFile(path.join(work,relative)));
  if(before===after)stable++;else {if(!expected.has(relative))throw new Error('Unexpected changed adjacent layer '+relative);changed.push({path:relative,before,after});}
 }
}
const originalManifest=JSON.parse(await fs.readFile(path.join(frozen,'compatibility/manifest.json')));
const currentManifest=JSON.parse(await fs.readFile(path.join(work,'compatibility/manifest.json')));
const normalized=JSON.parse(JSON.stringify(currentManifest));
for(const key of ['top','bottom'])normalized.standardLayerHashes[key]=originalManifest.standardLayerHashes[key];
for(const [id,pose] of Object.entries(normalized.poses))pose.hashes.bottom=originalManifest.poses[id].hashes.bottom;
if(JSON.stringify(normalized)!==JSON.stringify(originalManifest))throw new Error('Compatibility geometry or bindings changed');
const pixels=[];
for(const relative of ['parts/top.svg','parts/bottom.svg','character.svg',...Array.from({length:12},(_,i)=>`compatibility/native-body-${i+1}/parts/bottom.svg`)]){
 const read=async dir=>sharp(await fs.readFile(path.join(dir,relative)),{density:576}).ensureAlpha().raw().toBuffer();
 const a=await read(frozen),b=await read(work);let alphaChanged=0,rgbChanged=0;
 for(let i=0;i<a.length;i+=4){if(a[i+3]!==b[i+3])alphaChanged++;if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])rgbChanged++;}
 pixels.push({path:relative,scale:8,alphaChanged,rgbChanged});
}
const native=[
 ['nativeSleeve','workplace/LLM-show-fashion/ai-workspace/workspace/research/official-female-catalog/extracted/1017384-448.swf/frames/1.svg'],
 ['nativeWaist','qq-show-fashion/fashion/extracted/1001072-442.swf/frames/1.svg'],
 ['nativeDrape','workplace/LLM-show-fashion/ai-workspace/workspace/research/official-female-catalog/extracted/1017384-430.swf/frames/1.svg'],
 ['standard','ai-reference/deepseek/standard.jpg'],
 ...['01-hair','02-garment-parts','03-dressing-sequence','04-accessories'].map(k=>[k,`ai-reference/deepseek/drawing-study/${k}.png`])
];
const sourceReferences=[];
for(const [label,relative] of native)sourceReferences.push({label,path:relative,sha256:sha(await fs.readFile(path.join(repo,relative)))});
async function crop(relative,rect,svg=false){
 const bytes=await fs.readFile(path.join(repo,relative));
 const scale=svg?8:1;
 return sharp(bytes,svg?{density:576}:{}).extract({left:rect[0]*scale,top:rect[1]*scale,width:rect[2]*scale,height:rect[3]*scale}).resize(220,220,{fit:'contain',background:'#edf0f5'}).png().toBuffer();
}
const author='workplace/LLM-show-fashion/results/R21/deepseek/author/';
const panels=[
 ['native sleeve 1017384',native[0][1],[39,84,18,23],true],
 ['standard: right sleeve',native[3][1],[748,548,212,212],false],
 ['R20 same elbow',author+'before-top-8x.png',[85*8,78*8,15*8,18*8],false],
 ['R21 same elbow',author+'after-top-8x.png',[85*8,78*8,15*8,18*8],false],
 ['native waist 1001072',native[1][1],[53,77,30,27],true],
 ['standard: apron root',native[3][1],[486,694,280,280],false],
 ['R20 same waist',author+'before-bottom-8x.png',[55*8,101*8,29*8,27*8],false],
 ['R21 same waist',author+'after-bottom-8x.png',[55*8,101*8,29*8,27*8],false]
];
const composites=[];
for(let i=0;i<panels.length;i++){
 const [label,relative,rect,svg]=panels[i],left=(i%4)*232,top=Math.floor(i/4)*258;
 composites.push({input:Buffer.from(`<svg width="232" height="26"><text x="8" y="18" fill="#27334b" font-size="13">${label}</text></svg>`),left,top});
 composites.push({input:await crop(relative,rect,svg),left:left+6,top:top+28});
}
await sharp({create:{width:928,height:516,channels:4,background:'#edf0f5'}}).composite(composites).png().toFile(path.join(out,'local-native-standard-before-after.png'));
const poses=[];
for(let n=1;n<=12;n++){
 const left=((n-1)%4)*152,top=Math.floor((n-1)/4)*254;
 poses.push({input:Buffer.from(`<svg width="152" height="24"><text x="8" y="17" fill="#27334b" font-size="12">native-body-${n}</text></svg>`),left,top});
 poses.push({input:await sharp(await fs.readFile(path.join(work,`compatibility/native-body-${n}/full-compatible.svg`))).png().toBuffer(),left:left+6,top:top+26});
}
await sharp({create:{width:608,height:762,channels:4,background:'#edf0f5'}}).composite(poses).png().toFile(path.join(out,'twelve-compatible-1x.png'));
const mannequinBefore=sha(await fs.readFile(path.join(frozen,'mannequin.svg'))),mannequinAfter=sha(await fs.readFile(path.join(work,'mannequin.svg')));
if(mannequinBefore!==mannequinAfter)throw new Error('Mannequin changed');
await fs.writeFile(path.join(out,'integrity.json'),JSON.stringify({baselineInputHash:ledger.baselineInputHash,stableAdjacentSvgLayers:stable,changedSvgLayers:changed,compatibilityPoseCount:Object.keys(currentManifest.poses).length,geometryAndBindingsUnchanged:true,pixels,mannequin:{before:mannequinBefore,after:mannequinAfter,unchanged:true},sourceReferences},null,2)+'\n');
console.log(JSON.stringify({stableAdjacentSvgLayers:stable,changedSvgLayers:changed.length,pixels,geometryAndBindingsUnchanged:true}));

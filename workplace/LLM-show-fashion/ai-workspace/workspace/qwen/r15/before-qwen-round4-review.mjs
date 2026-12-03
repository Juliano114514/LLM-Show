import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,namespace,wrap} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),runtime=path.join(root,'ai-workspace/runtime');
const role=path.join(root,'ai-workspace/workspace/qwen'),source=path.join(root,'results/archived/rounds/qwen/round-31'),out=path.join(role,'round4/regressions');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const casesBytes=await fs.readFile(path.join(source,'cases.json')),cases=JSON.parse(casesBytes);
const compatRoot=path.join(role,'compatibility'),compatBytes=await fs.readFile(path.join(compatRoot,'manifest.json')),compat=JSON.parse(compatBytes);
const groups=['prop','pair-hands_prop','pair-prop_fingers','top','front-hair','pair-top_hands','pair-face_front-hair','pair-back-hair_front-hair','pair-headwear_front-hair','bottom','pair-top_bottom','multi-8-1'];
const evidence={purpose:'Character-agent visual regression on retained R31 native contexts; not independent scores or a new frozen round.',sourceRound:31,sourceInputHash:cases.inputHash,sourceSeed:cases.seed,sourceCasesSha256:sha(casesBytes),currentCompatibilitySha256:sha(compatBytes),cases:[]};
await fs.mkdir(out,{recursive:true});
for(const group of groups){
 const panels=[];
 for(let n=1;n<=5;n++){
  const id=`qwen--r31--${group}--n${n}`,entry=cases.cases.find(e=>e.id===id);if(!entry)throw new Error('Missing retained review case '+id);
  const layers=[],layerEvidence=[];
  for(const [i,layer] of entry.layers.entries()){
   const key=layer.key.startsWith('body.')?layer.key.slice(5):layer.key,kind=layer.key.startsWith('body.')?'anatomy':'layers';
   const pose=compat.poses[entry.selection.__pose];
   const file=layer.origin==='ai'?(pose?path.join(compatRoot,pose[kind][key]):path.join(role,kind==='anatomy'?'anatomy-parts':'parts',key+'.svg')):path.resolve(runtime,'.'+layer.src);
   const bytes=await fs.readFile(file),hash=sha(bytes);
   if(layer.origin==='native'&&hash!==layer.sha256)throw new Error('Frozen native layer differs '+id+'/'+layer.key);
   const inner=namespace(strip(bytes.toString()),'qw-r3-review-'+i);
   layers.push(layer.transform?`<g transform="${layer.transform}">${inner}</g>`:inner);
   layerEvidence.push({key:layer.key,origin:layer.origin,file,sha256:hash,transform:layer.transform||null});
  }
  const svg=wrap(layers.join('')),png=await sharp(Buffer.from(svg),{density:144}).png().toBuffer();
  await fs.writeFile(path.join(out,id+'.svg'),svg);await fs.writeFile(path.join(out,id+'.png'),png);
  const native=await fs.readFile(path.join(source,entry.nativePng));if(sha(native)!==entry.nativePngSha256)throw new Error('Retained native PNG differs '+id);
  const x=(n-1)%3*600,y=Math.floor((n-1)/3)*510,label=Buffer.from(`<svg width="600" height="28"><text x="300" y="19" text-anchor="middle" font-family="Arial" font-size="12">N${n} / NATIVE100 — ROUND4 CANDIDATE / ${group}</text></svg>`);
  panels.push({input:label,left:x,top:y},{input:native,left:x+10,top:y+40},{input:png,left:x+310,top:y+40});
  evidence.cases.push({sourceCaseId:id,currentPngSha256:sha(png),nativePngSha256:entry.nativePngSha256,layers:layerEvidence,score:null});
 }
 await sharp({create:{width:1800,height:1040,channels:4,background:'#eeebf2'}}).composite(panels).png().toFile(path.join(out,group+'.png'));
 console.log(group+' / five retained-native comparisons rendered');
}
await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(evidence,null,2)+'\n');
const all=cases.cases.find(e=>e.kind==='all-ai'),old=await sharp(await fs.readFile(path.join(source,all.png))).resize(420,678).png().toBuffer();
const reference=await sharp(path.join(root,'ai-workspace/resources/references/qwen.jpg')).resize(420,678,{fit:'contain',background:'#fff'}).png().toBuffer();
const label=s=>Buffer.from(`<svg width="420" height="40"><text x="210" y="25" text-anchor="middle" font-family="Arial" font-size="15">${s}</text></svg>`);
await sharp({create:{width:1260,height:740,channels:4,background:'#eeebf2'}}).composite([
 {input:label('INITIAL STANDARD'),left:0,top:0},{input:reference,left:0,top:50},
 {input:label('R31 / MIX93 ID90 / BODY97'),left:420,top:0},{input:old,left:420,top:50},
 {input:label('ROUND4 / INDEPENDENT SCORE PENDING'),left:840,top:0},{input:await fs.readFile(path.join(role,'character-3x.png')),left:840,top:50}
]).png().toFile(path.join(role,'round4/before-after.png'));
const r31Hands=all.layers.find(e=>e.key==='hands'),r31Fingers=all.layers.find(e=>e.key==='fingers');
await fs.writeFile(path.join(role,'round4/evidence.json'),JSON.stringify({character:'qwen',sourceRound:31,sourceInputHash:cases.inputHash,sourceSeed:cases.seed,currentBodySha256:sha(await fs.readFile(path.join(role,'parts/body.svg'))),standardHandRevision:{handsByteIdenticalToR31:sha(await fs.readFile(path.join(role,'parts/hands.svg')))===r31Hands.sha256,fingersByteIdenticalToR31:sha(await fs.readFile(path.join(role,'parts/fingers.svg')))===r31Fingers.sha256},standardAnchors:{palm:[49,76],wrist:[45,82],fanGrip:[49,78]},reviewCases:evidence.cases.length,nativeLayersVerifiedUnchanged:true,artScore:null,accepted:false,colorAudit:{rule:'Corresponding hue families only.',hair:'blue-purple',costume:'white / blue-indigo / gold',fanPouch:'blue-purple / warm metal',deductionGenerated:false},sourceStudy:'../round4-source-21-slot-scan.png',residuals:['Complete original sleeve paint is re-sewn inside character-specific casing; new independent art review remains required.','Derived full crown/root and shoulder/elbow still need native-style and identity assessment.','No score or acceptance is inferred from these sixty source-preserving artist review renders.']},null,2)+'\n');

const frozenCatalog=JSON.parse(await fs.readFile(path.join(runtime,'review-rounds/round-31/catalog.json'),'utf8'));
const frozenRole=frozenCatalog.characters.find(c=>c.id==='qwen'),checks=[];
for(const [target,pose] of Object.entries(compat.poses))for(const key of ['hands','fingers']){
 const oldBytes=await fs.readFile(path.resolve(runtime,'.'+frozenRole.compatibility.poses[target].layers[key]));
 const newBytes=await fs.readFile(path.join(compatRoot,pose.layers[key]));
 checks.push({target,key,r31Sha256:sha(oldBytes),currentSha256:sha(newBytes),byteIdentical:sha(oldBytes)===sha(newBytes)});
}
const eFile=path.join(role,'round4/evidence.json'),e=JSON.parse(await fs.readFile(eFile,'utf8'));
e.standardHandRevision.reason='Intentional STANDARD-only continuous-contour repair; custom bare hand and glove share one actual shape. Compatibility target hands/stubs are separately protected.';
e.nativeCompatibilityHandProtection={checked:checks.length,allByteIdentical:checks.every(c=>c.byteIdentical),checks};
e.reviewCases=evidence.cases.length;
await fs.writeFile(eFile,JSON.stringify(e,null,2)+'\n');

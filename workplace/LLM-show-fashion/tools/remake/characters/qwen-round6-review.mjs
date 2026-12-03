import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,namespace,wrap} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),runtime=path.join(root,'ai-workspace/runtime');
const role=path.join(root,'ai-workspace/workspace/qwen'),source=path.join(root,'results/archived/rounds/qwen/round-38'),out=path.join(role,'round6/regressions');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const casesBytes=await fs.readFile(path.join(source,'cases.json')),cases=JSON.parse(casesBytes);
const compatRoot=path.join(role,'compatibility'),compatBytes=await fs.readFile(path.join(compatRoot,'manifest.json')),compat=JSON.parse(compatBytes);
const groups=['prop','pair-hands_prop','pair-prop_fingers','top','front-hair','pair-top_hands','pair-face_front-hair','pair-back-hair_front-hair','pair-headwear_front-hair','bottom','pair-top_bottom','multi-8-1'];
const evidence={purpose:'Character-agent visual regression on retained R38 native contexts; not independent scores or a new frozen round.',sourceRound:38,sourceInputHash:cases.inputHash,sourceSeed:cases.seed,sourceCasesSha256:sha(casesBytes),currentCompatibilitySha256:sha(compatBytes),cases:[]};
await fs.mkdir(out,{recursive:true});
for(const group of groups){
 const panels=[];
 for(let n=1;n<=5;n++){
  const id=`qwen--r38--${group}--n${n}`,entry=cases.cases.find(e=>e.id===id);if(!entry)throw new Error('Missing retained review case '+id);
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
  const x=(n-1)%3*600,y=Math.floor((n-1)/3)*510,label=Buffer.from(`<svg width="600" height="28"><text x="300" y="19" text-anchor="middle" font-family="Arial" font-size="12">N${n} / NATIVE100 — ROUND6 CANDIDATE / ${group}</text></svg>`);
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
 {input:label('R38 / MIX97 ID91 / BODY97'),left:420,top:0},{input:old,left:420,top:50},
 {input:label('ROUND6 / INDEPENDENT SCORE PENDING'),left:840,top:0},{input:await fs.readFile(path.join(role,'character-3x.png')),left:840,top:50}
]).png().toFile(path.join(role,'round6/before-after.png'));
const r38Hands=all.layers.find(e=>e.key==='hands'),r38Fingers=all.layers.find(e=>e.key==='fingers');
await fs.writeFile(path.join(role,'round6/evidence.json'),JSON.stringify({character:'qwen',sourceRound:38,sourceInputHash:cases.inputHash,sourceSeed:cases.seed,currentBodySha256:sha(await fs.readFile(path.join(role,'parts/body.svg'))),standardHandRevision:{handsByteIdenticalToR38:sha(await fs.readFile(path.join(role,'parts/hands.svg')))===r38Hands.sha256,fingersByteIdenticalToR38:sha(await fs.readFile(path.join(role,'parts/fingers.svg')))===r38Fingers.sha256},standardAnchors:{palm:[49,76],wrist:[45,82],fanGrip:[49,78]},reviewCases:evidence.cases.length,nativeLayersVerifiedUnchanged:true,artScore:null,accepted:false,colorAudit:{rule:'Corresponding hue families only.',hair:'blue-purple',costume:'white / blue-indigo / gold',fanPouch:'blue-purple / warm metal',deductionGenerated:false},sourceStudy:'R38 formal FEEDBACK, five native references and component/pair boards; round6/vector-comparison-sources.json',residuals:['Complete original sleeve paint is re-sewn inside character-specific casing; new independent art review remains required.','Derived full crown/root and shoulder/elbow still need native-style and identity assessment.','No score or acceptance is inferred from these sixty source-preserving artist review renders.']},null,2)+'\n');

const frozenCatalog=JSON.parse(await fs.readFile(path.join(runtime,'review-rounds/round-38/catalog.json'),'utf8'));
const frozenRole=frozenCatalog.characters.find(c=>c.id==='qwen'),checks=[];
for(const [target,pose] of Object.entries(compat.poses))for(const key of ['hands','fingers']){
 const oldBytes=await fs.readFile(path.resolve(runtime,'.'+frozenRole.compatibility.poses[target].layers[key]));
 const newBytes=await fs.readFile(path.join(compatRoot,pose.layers[key]));
 checks.push({target,key,r38Sha256:sha(oldBytes),currentSha256:sha(newBytes),byteIdentical:sha(oldBytes)===sha(newBytes)});
}
const eFile=path.join(role,'round6/evidence.json'),e=JSON.parse(await fs.readFile(eFile,'utf8'));
e.standardHandRevision.reason='Only standard proximal left shoulder changes; continuous wrist/palm/finger geometry and source remain unchanged. Round6 apparel target is top only.';
e.nativeCompatibilityHandProtection={checked:checks.length,allByteIdentical:checks.every(c=>c.byteIdentical),checks};
e.reviewCases=evidence.cases.length;
// Protect every non-target rendered source, including the independently passed
// standard anatomy, native compatibility anatomy, and all prop/hand parcels.
const standardTargets=new Set(['body','top']),compatibilityTargets=new Set(['top']),protectedLayers=[];
async function protect(scope,key,oldFile,newFile){
 const oldBytes=await fs.readFile(oldFile),newBytes=await fs.readFile(newFile),oldSha=sha(oldBytes),newSha=sha(newBytes);
 protectedLayers.push({scope,key,r38Sha256:oldSha,currentSha256:newSha,byteIdentical:oldSha===newSha});
 if(oldSha!==newSha)throw new Error('Non-target source changed '+scope+'/'+key);
}
for(const [key,src] of Object.entries(frozenRole.layers))if(!standardTargets.has(key))await protect('standard.layers',key,path.resolve(runtime,'.'+src),path.join(role,'parts',key+'.svg'));
for(const [key,src] of Object.entries(frozenRole.anatomy))if(key!=='left-arm')await protect('standard.anatomy',key,path.resolve(runtime,'.'+src),path.join(role,'anatomy-parts',key+'.svg'));
for(const [target,pose] of Object.entries(compat.poses)){
 const oldPose=frozenRole.compatibility.poses[target];
 for(const [key,src] of Object.entries(pose.layers))if(!compatibilityTargets.has(key))await protect(target+'.layers',key,path.resolve(runtime,'.'+oldPose.layers[key]),path.join(compatRoot,src));
 for(const [key,src] of Object.entries(pose.anatomy))await protect(target+'.anatomy',key,path.resolve(runtime,'.'+oldPose.anatomy[key]),path.join(compatRoot,src));
}
e.nonTargetProtection={allowedStandardLayers:[...standardTargets],allowedStandardAnatomy:['left-arm'],allowedCompatibilityLayers:[...compatibilityTargets],checked:protectedLayers.length,allByteIdentical:protectedLayers.every(p=>p.byteIdentical),layers:protectedLayers};
e.standardBodyProtected=false;
e.standardBodyDelta={reason:'Intentional standard left shoulder continuation from54.8,57.1 to unchanged436 endpoint55,54.9. Distal arm/palm and remaining anatomy are protected separately.',priorSha256:sha(await fs.readFile(path.resolve(runtime,'.'+frozenRole.layers.body))),currentSha256:e.currentBodySha256};
e.sourceStudy='R38 formal reports and direct6x shoulder/full native case source-old-new root-audit-sources.json';
e.bindingProtection=Object.entries(compat.poses).map(([target,pose])=>({target,bindingByteEquivalent:JSON.stringify(pose.binding)===JSON.stringify(frozenRole.compatibility.poses[target].binding),targetGeometryHashEqual:pose.targetGeometryHash===frozenRole.compatibility.poses[target].targetGeometryHash}));
if(e.bindingProtection.some(b=>!b.bindingByteEquivalent||!b.targetGeometryHashEqual))throw new Error('Compatibility binding changed');
e.residuals=['Only standard left shoulder and hanging-sleeve root are repaired; independent R39 review remains required.','Sixty retained-input author renders do not replace the formal246-case coverage.','User hard stop after round40: no automatic iteration41.'];
await fs.writeFile(eFile,JSON.stringify(e,null,2)+'\n');

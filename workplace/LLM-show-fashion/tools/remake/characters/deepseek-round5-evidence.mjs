// Render-only drawing evidence in frozen R36 contexts. This neither edits a
// frozen round nor creates scores/acceptance or a new formal random round.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {namespace,strip,wrap} from '../../fashion-character.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),repo=path.dirname(root);
const art=path.join(root,'ai-workspace/workspace/deepseek'),out=path.join(art,'round5-20261110');
const frozen=path.join(root,'results/archived/rounds/deepseek/round-36'),pub=path.join(root,'ai-workspace/runtime');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const cases=JSON.parse(await fs.readFile(path.join(frozen,'cases.json'),'utf8'));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const cache=new Map();
async function bytes(file){if(!cache.has(file))cache.set(file,await fs.readFile(file));return cache.get(file);}
const label=(text,width=420)=>Buffer.from(`<svg width="${width}" height="32"><text x="12" y="23" fill="#504258" font-family="Arial" font-size="14">${text}</text></svg>`);
const projectRelative=f=>path.relative(root,f).split(path.sep).join('/');
await fs.mkdir(out,{recursive:true});await fs.mkdir(path.join(out,'cases'),{recursive:true});
const evidence={revision:'R36-round5-20261110',previousRound:36,previousInputHash:cases.inputHash,nativeHash:cases.nativeHash,previousSeed:cases.seed,scope:'Local drawing regressions in frozen R36 contexts with current AI components. No new formal round, art score, acceptance or coverage extrapolation.',cases:[],protectedInterfaces:[],codeHashes:{}};
const groups=['prop','pair-hands_prop','pair-prop_fingers','pair-top_hands','top','bottom','back','back-hair','front-hair','headwear','pair-face_front-hair','pair-back-hair_front-hair','pair-headwear_front-hair','multi-8-1','multi-8-2'];
for(const group of groups){
 const selected=cases.cases.filter(c=>c.id.includes('--'+group+'--')),cells=[];
 for(let n=0;n<selected.length;n++){
  const c=selected[n],layers=[],sources=[];
  for(let i=0;i<c.layers.length;i++){
   const l=c.layers[i];let file=path.resolve(pub,'.'+l.src);
   if(l.origin==='ai'){
    const anatomical=l.key.startsWith('body.');
    const base=l.poseVariant?path.join(art,'compatibility',l.poseVariant):art;
    file=anatomical?path.join(base,l.poseVariant?'anatomy':'anatomy-parts',l.key.slice(5)+'.svg'):path.join(base,'parts',l.key+'.svg');
   }
   const b=await bytes(file),actual=sha(b);
   sources.push({key:l.key,origin:l.origin,file:projectRelative(file),sha256:actual,previousSha256:l.sha256,equalsFrozenInput:actual===l.sha256,poseVariant:l.poseVariant||null,transform:l.transform||null});
   layers.push(`<g${l.transform?` transform="${l.transform}"`:''}>${namespace(strip(b.toString()),'ds-r5-'+group+'-'+n+'-'+i)}</g>`);
  }
  const svg=wrap(layers.join('')),dest=path.join(out,'cases',c.id+'.svg');await fs.writeFile(dest,svg);
  const png=await sharp(Buffer.from(svg),{density:144}).png().toBuffer();await fs.writeFile(dest.replace(/\.svg$/,'.png'),png);
  const nativeFile=path.join(frozen,c.nativePng),nativeBytes=await bytes(nativeFile),native=await sharp(nativeBytes).resize(280,452).png().toBuffer();
  const x=(n%3)*600,y=Math.floor(n/3)*492;
  cells.push({input:label('N'+(n+1)+' / NATIVE 100',280),left:x+10,top:y+2},{input:native,left:x+10,top:y+36},{input:label(group+' / R5 LOCAL',290),left:x+300,top:y+2},{input:png,left:x+300,top:y+36});
  evidence.cases.push({id:c.id,context:c.context,group,selection:c.selection,svg:projectRelative(dest),svgSha256:sha(Buffer.from(svg)),png:projectRelative(dest.replace(/\.svg$/,'.png')),pngSha256:sha(png),nativePng:projectRelative(nativeFile),nativePngSha256:sha(nativeBytes),nativeMatchesFrozenPng:sha(nativeBytes)===c.nativePngSha256,sources});
 }
 await sharp({create:{width:1800,height:984,channels:4,background:'#eeebf2'}}).composite(cells).png().toFile(path.join(out,group+'.png'));
}
const reference=await sharp(path.join(root,'ai-workspace/resources/references/deepseek.jpg')).resize(420,678,{fit:'contain',background:'#fff'}).png().toBuffer();
const old=await sharp(path.join(frozen,'cases/deepseek--r36--all-ai.png')).resize(420,678).png().toBuffer(),character=await bytes(path.join(art,'character.svg')),mannequin=await bytes(path.join(art,'mannequin.svg'));
await sharp({create:{width:1260,height:720,channels:4,background:'#eeebf2'}}).composite([{input:label('STANDARD / rice customization retained'),left:0,top:0},{input:reference,left:0,top:36},{input:label('R36 / 97 integration,90 identity,98 body'),left:420,top:0},{input:old,left:420,top:36},{input:label('ROUND5 / pending independent review'),left:840,top:0},{input:await sharp(character,{density:216}).png().toBuffer(),left:840,top:36}]).png().toFile(path.join(out,'standard-before-after.png'));
await sharp({create:{width:1260,height:720,channels:4,background:'#eeebf2'}}).composite([{input:label('STANDARD / visible gesture'),left:0,top:0},{input:reference,left:0,top:36},{input:label('R36 / standard anatomy98,protected'),left:420,top:0},{input:await sharp(path.join(frozen,'standard-study/standard-mannequin.png')).resize(420,678).png().toBuffer(),left:420,top:36},{input:label('ROUND5 / same anatomy,original palm'),left:840,top:0},{input:await sharp(mannequin,{density:216}).png().toBuffer(),left:840,top:36}]).png().toFile(path.join(out,'anatomy-before-after.png'));
const detail=async b=>sharp(b,{density:432}).extract({left:48,top:432,width:384,height:474}).png().toBuffer();
await sharp({create:{width:800,height:516,channels:4,background:'#eeebf2'}}).composite([{input:label('ACTUAL ANATOMY / elbow,wrist,pinch',400),left:0,top:0},{input:await detail(mannequin),left:8,top:36},{input:label('SAME PALM / real carried skirt edge',400),left:400,top:0},{input:await detail(character),left:408,top:36}]).png().toFile(path.join(out,'elbow-wrist-pinch.png'));
await sharp({create:{width:840,height:720,channels:4,background:'#eeebf2'}}).composite([{input:label('ISOLATED REAR HAIR / continuous roots'),left:0,top:0},{input:await sharp(await bytes(path.join(art,'parts/back-hair.svg')),{density:216}).png().toBuffer(),left:0,top:36},{input:label('ISOLATED HANDS / complete true palms'),left:420,top:0},{input:await sharp(await bytes(path.join(art,'anatomy-parts/hands.svg')),{density:216}).png().toBuffer(),left:420,top:36}]).png().toFile(path.join(out,'isolated-roots-and-palms.png'));
const manifest=JSON.parse(await bytes(path.join(art,'compatibility/manifest.json'))),frozenBase=path.join(pub,'review-rounds/round-36/assets/ai/deepseek','v-'+cases.inputHash.slice(0,16),'compatibility');
for(const id of Object.keys(manifest.poses))for(const key of ['body','hands','prop','fingers','top','bottom','shoes']){
 const current=path.join(art,'compatibility',id,'parts',key+'.svg'),previous=path.join(frozenBase,id,'parts',key+'.svg');
 try{const a=await bytes(current),b=await bytes(previous);evidence.protectedInterfaces.push({pose:id,key,currentSha256:sha(a),frozenR36Sha256:sha(b),unchanged:sha(a)===sha(b)});}catch(e){evidence.protectedInterfaces.push({pose:id,key,available:false,reason:e.code||String(e)});}
}
for(const f of ['deepseek.mjs','deepseek-fin-volume.mjs','deepseek-anatomy.mjs','deepseek-arm-continuity.mjs','deepseek-cloth-mothers.mjs','deepseek-native-hair.mjs','deepseek-drape.mjs','deepseek-apron-volume.mjs','deepseek-tail.mjs','deepseek-materials.mjs','deepseek-compatibility.mjs'])evidence.codeHashes[f]=sha(await bytes(path.join(root,'tools/remake/characters',f)));
evidence.characterSha256=sha(character);evidence.mannequinSha256=sha(mannequin);evidence.compatibilityManifestSha256=sha(await bytes(path.join(art,'compatibility/manifest.json')));evidence.compatibilityStructuralValidation=manifest.structuralValidation;evidence.colorAudit=JSON.parse(await bytes(path.join(art,'analysis.json'))).colorAudit;
evidence.protectedStandardParts=[];
const standardCase=cases.cases.find(c=>c.id.endsWith('--all-ai'));
const protectedStandardKeys=['body','top','bottom','hands','fingers','prop','face','features','shoes'];
for(const l of standardCase.layers.filter(l=>protectedStandardKeys.includes(l.key))){
 const current=path.join(art,l.key.startsWith('body.')?'anatomy-parts':'parts',l.key.replace(/^body\./,'')+'.svg');
 const a=await bytes(current),b=await bytes(path.resolve(pub,'.'+l.src));
 evidence.protectedStandardParts.push({key:l.key,currentFile:projectRelative(current),currentSha256:sha(a),frozenR36Sha256:sha(b),unchanged:sha(a)===sha(b)});
}
evidence.continuityAudit=JSON.parse(await bytes(path.join(art,'analysis.json'))).continuityAudit;
evidence.protectedStandardAnatomy=[];
for(const key of ['rear-leg','front-leg','left-arm','right-arm','torso','neck','hands']){
 const current=path.join(art,'anatomy-parts',key+'.svg'),previous=path.join(pub,'review-rounds/round-36/assets/ai/deepseek','v-'+cases.inputHash.slice(0,16),'anatomy-parts',key+'.svg');
 const a=await bytes(current),b=await bytes(previous);
 evidence.protectedStandardAnatomy.push({key,currentFile:projectRelative(current),currentSha256:sha(a),frozenR36Sha256:sha(b),unchanged:sha(a)===sha(b)});
}
evidence.nativeClothSources=[];
for(const unit of ['cloth-red-sleeve-return','cloth-gown-long-gradient','cloth-white-pressure-fork']){
 const metadata=JSON.parse(await bytes(path.join(root,'ai-workspace/workspace/research/native-material-units/units',unit,'metadata.json'))).source;
 const normal=s=>s.replace(/^LLM-chan-fashion\/remake\/research\//,'LLM-show-fashion/ai-workspace/workspace/research/');
 const raw=path.resolve(repo,normal(metadata.swfPath)),svg=path.resolve(repo,normal(metadata.svgPath));
 const rawBytes=await bytes(raw),svgBytes=await bytes(svg);
 evidence.nativeClothSources.push({id:metadata.id,recordedSwfSha256:metadata.swfSha256,actualRawFile:projectRelative(raw),actualRawSha256:sha(rawBytes),rawMatchesRecorded:sha(rawBytes)===metadata.swfSha256,recordedFrameSha256:metadata.svgSha256,actualFrame:projectRelative(svg),actualFrameSha256:sha(svgBytes),frameMatchesRecorded:sha(svgBytes)===metadata.svgSha256});
}
evidence.contactDetails=[];
for(const group of ['prop','pair-hands_prop','pair-prop_fingers']){
 const panels=[];
 for(const [i,c]of evidence.cases.filter(c=>c.group===group).entries()){
  const png=await sharp(await bytes(path.join(root,c.svg)),{density:432}).extract({left:498,top:252,width:294,height:300}).png().toBuffer();
  const x=(i%3)*360,y=Math.floor(i/3)*340;
  panels.push({input:label('N'+(i+1)+' / '+group,360),left:x,top:y},{input:png,left:x+20,top:y+36});
 }
 const file=path.join(out,group+'-contact6x.png');
 await sharp({create:{width:1080,height:680,channels:4,background:'#eeebf2'}}).composite(panels).png().toFile(file);
 evidence.contactDetails.push({group,cases:5,file:projectRelative(file),sha256:sha(await fs.readFile(file)),density:432,stageCrop:[83,42,49,50]});
}
const compatibilityPanels=[];
for(const [i,id]of Object.keys(manifest.poses).entries())compatibilityPanels.push({input:label(id+' / protected body-cloth-object'),left:(i%4)*420,top:Math.floor(i/4)*714},{input:await bytes(path.join(art,'compatibility',id,'full-compatible-3x.png')),left:(i%4)*420,top:Math.floor(i/4)*714+36});
await sharp({create:{width:1680,height:2142,channels:4,background:'#eeebf2'}}).composite(compatibilityPanels).png().toFile(path.join(out,'compatibility-twelve.png'));
const natives=[];
for(let i=0;i<5;i++)natives.push({input:label('R36 / NATIVE'+(i+1)+' / 100'),left:i*420,top:0},{input:await sharp(path.join(frozen,'native-'+(i+1)+'.png')).resize(420,678).png().toBuffer(),left:i*420,top:36});
await sharp({create:{width:2100,height:720,channels:4,background:'#eeebf2'}}).composite(natives).png().toFile(path.join(out,'native-five.png'));
evidence.finalCodeManifestMatches={};
for(const [f,hash]of Object.entries(manifest.codeHashes))evidence.finalCodeManifestMatches[f]=sha(await bytes(path.join(root,'tools/remake/characters',f)))===hash;
evidence.finalVectorAudits=[];
for(const key of ['back','back-hair','front-hair','headwear']){
 const file=path.join(out,key+'-6x.png');
 await sharp(await bytes(path.join(art,'parts',key+'.svg')),{density:432}).flatten({background:'#eeebf2'}).png().toFile(file);
 evidence.finalVectorAudits.push({key,file:projectRelative(file),sha256:sha(await fs.readFile(file))});
}
const short=evidence.cases.find(c=>c.id==='deepseek--r36--multi-8-2--n3');
await sharp(await bytes(path.join(root,short.svg)),{density:432}).extract({left:240,top:504,width:252,height:396}).flatten({background:'#eeebf2'}).png().toFile(path.join(out,'short-skirt-central6x.png'));
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify({localRegressions:evidence.cases.length,protectedInterfaces:evidence.protectedInterfaces.length,unchangedInterfaces:evidence.protectedInterfaces.filter(x=>x.unchanged).length,nativePngMismatches:evidence.cases.filter(x=>!x.nativeMatchesFrozenPng).length,nativeLayerHashMismatches:evidence.cases.flatMap(c=>c.sources).filter(s=>s.origin==='native'&&!s.equalsFrozenInput).length,protectedStandardParts:evidence.protectedStandardParts.length,unchangedStandardParts:evidence.protectedStandardParts.filter(x=>x.unchanged).length,review:'Drawing evidence only; no automatic art score'}));

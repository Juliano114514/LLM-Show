// R12 author regression: exact signed R11 layer ledger, no sampling or scores.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,wrap} from '../../fashion-character.mjs';
import {replaceComponent} from '../../fashion-brushwork.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const runtime=path.join(root,'ai-workspace/runtime'),role=path.join(root,'ai-workspace/workspace/grok');
const output=path.join(role,'r12-evidence'),history=path.join(root,'results/R11/grok');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const bytes=await fs.readFile(path.join(history,'review.json')),report=JSON.parse(bytes);
if(sha(bytes)!=='201cb16348a81450db13599ba620d342fe90e73422754a90dccdb553a6cbfd4f'||report.reportStatus!=='signed')throw Error('R11 signed report mismatch');
const feedbackBytes=await fs.readFile(path.join(history,'feedback.md'));if(sha(feedbackBytes)!=='612ca2cd5676fa5e76791b4f73d267e62b0a842de7ffe38d22976617fe0fe10e')throw Error('R11 written feedback mismatch');
const ledgerBytes=await fs.readFile(path.join(history,'browser/evidence.json')),ledger=JSON.parse(ledgerBytes);
if(report.inputHash!==ledger.inputHash||report.sampleSha256!==ledger.sampleHash)throw Error('R11 ledger mismatch');
const parentCatalog=JSON.parse(await fs.readFile(path.join(runtime,'review-rounds/round-71/catalog.json'),'utf8'));
const parent=parentCatalog.characters.find(c=>c.id==='grok');
if(parent.inputHash!==report.inputHash)throw Error('R11 catalog input mismatch');
const nativeProof=[];
for(const image of report.evidence.boards){const b=await fs.readFile(path.join(history,image.file));if(sha(b)!==image.sha256)throw Error('Changed R11 browser image '+image.file);nativeProof.push({file:image.file,sha256:sha(b)});}
const changed=new Set(['back-hair','bottom']),sources=[];
await fs.mkdir(output,{recursive:true});
const label=(text,w=440)=>Buffer.from(`<svg width="${w}" height="30"><text x="12" y="21" font-family="Arial" font-size="13" fill="#493e50">${text}</text></svg>`);
async function board(file,items,w,h){await sharp({create:{width:w,height:h,channels:4,background:'#f2edf4'}}).composite(items).png().toFile(path.join(output,file));}
async function compose(layers,current,name){
 const art=[],records=[];
 for(const item of layers){
  const oldFile=path.resolve(runtime,'.'+item.path),old=await fs.readFile(oldFile);
  if(sha(old)!==item.sha256)throw Error('Changed frozen layer '+item.path);
  const useCurrent=current&&item.source==='ai'&&(changed.has(item.slot)||(item.pose==='native-body-5'&&['top','hands'].includes(item.slot))); 
  const relative=item.slot==='body.hands'?'anatomy-parts/hands.svg':(!item.pose||item.pose==='standard')?'parts/'+item.slot+'.svg':'compatibility/'+item.pose+'/parts/'+item.slot+'.svg';
  const file=useCurrent?path.join(role,relative):oldFile;
  const b=useCurrent?await fs.readFile(file):old;
  const inner=item.transform?`<g transform="${item.transform}">${strip(b.toString())}</g>`:strip(b.toString());
  art.push(`<image width="140" height="226" href="data:image/svg+xml;base64,${Buffer.from(wrap(inner)).toString('base64')}"/>`);
  records.push({...item,actualFile:path.relative(root,file).replaceAll('\\','/'),actualSha256:sha(b)});
 }
 const svg=wrap(art.join(''));
 await fs.writeFile(path.join(output,name+'.svg'),svg);
 await sharp(Buffer.from(svg),{density:216}).png().toFile(path.join(output,name+'.png'));
 sources.push({name,layers:records});return svg;
}
const scenes=[{name:'F1',selection:ledger.full.selection,layers:ledger.full.layers},...ledger.cases.map((c,i)=>({name:'M'+(i+1),caseId:c.caseId,selection:c.mixed,layers:c.mixedLayers}))];
for(const [i,c]of report.evidence.priorRegression.cases.entries())scenes.push({name:'Old'+(i+1),caseId:c.caseId,selection:c.selection,layers:c.currentLayers,purpose:'Exact R11 frozen replay of the R10 fixed case; author regression only'});
const m3=ledger.cases[2];
for(const [name,slot]of [['M3-top-only','top'],['M3-hand-only','hands']])scenes.push({name,layers:m3.nativeLayers.map(l=>l.slot===slot?m3.mixedLayers.find(m=>m.slot===slot):l),purpose:'Author diagnostic on the identical R11 M3 target; not a formal sample'});
scenes.push({name:'Body',layers:ledger.standardBody.layers,purpose:'Same standard body and independent hands; no score'});
for(const scene of scenes)for(const current of [false,true])await compose(scene.layers,current,scene.name+'-'+(current?'after':'before'));
const full=[],mix=[];
for(const [j,state]of ['before','after'].entries()){
 full.push({input:label(state==='before'?'Exact frozen R11 / F1':'R12 current / same F1 arrangement'),left:j*440,top:0},{input:await fs.readFile(path.join(output,'F1-'+state+'.png')),left:j*440+10,top:34});
 for(const [i,name]of ['M1','M2','M3','Old1','Old2','Old3'].entries())mix.push({input:label(name+' / '+(state==='before'?'frozen R11':'R12')),left:j*440,top:i*720},{input:await fs.readFile(path.join(output,name+'-'+state+'.png')),left:j*440+10,top:i*720+34});
}
await board('full-before-after.png',full,880,720);await board('fixed-cases-before-after.png',mix,880,4320);
const crops=[['main-root-hair',[40,35,65,56]],['left-waist-cloth',[30,107,46,79]],['soft-hem-control',[17,181,44,34]],['pull-fold-control',[84,110,47,65]],['grip-control',[22,87,19,14]]],detail=[];
for(const [i,[name,[x,y,w,h]]]of crops.entries())for(const [j,state]of ['before','after'].entries()){
 const b=await fs.readFile(path.join(output,'F1-'+state+'.svg'));
 const input=await sharp(b,{density:432}).extract({left:x*6,top:y*6,width:w*6,height:h*6}).resize(480,500,{fit:'contain',background:'#fff'}).png().toBuffer();
 detail.push({input:label(name+' / '+(state==='before'?'R11':'R12'),500),left:j*500,top:i*540},{input,left:j*500+10,top:i*540+34});
}
await board('hair-cloth-details.png',detail,1000,2700);
const switches=ledger.switches.filter(s=>s.step),switchPanels=[];
for(const [i,scene]of switches.entries()){
 const svg=await compose(scene.layers,true,'switch-'+i);
 const crop=await sharp(Buffer.from(svg),{density:432}).extract({left:39*6,top:24*6,width:65*6,height:54*6}).resize(325,270).png().toBuffer();
 switchPanels.push({input:label('R12 / switch '+i,345),left:i*345,top:0},{input:crop,left:i*345+10,top:32});
}
await board('current-switches.png',switchPanels,1725,310);
const gripPanels=[];
for(const [i,[name,crop]]of [['M3',[46,103,21,30]],['Body',[22,87,19,14]]].entries())for(const [j,state]of ['before','after'].entries()){const [x,y,w,h]=crop;const input=await sharp(await fs.readFile(path.join(output,name+'-'+state+'.svg')),{density:432}).extract({left:x*6,top:y*6,width:w*6,height:h*6}).resize(420,420,{fit:'contain',background:'#fff'}).png().toBuffer();gripPanels.push({input:label(name+' / '+(j?'R12':'frozen R11')),left:j*440,top:i*460},{input,left:j*440+10,top:i*460+32});}
await board('grip-before-after.png',gripPanels,880,920);
// Reproduce the signed supplementary native/full/filtered M3 at the exact 12x crop.
const supplementBytes=await fs.readFile(path.join(history,report.evidence.supplement.ledger));
if(sha(supplementBytes)!==report.evidence.supplement.ledgerSha256)throw Error('Supplement ledger mismatch');
const supplement=JSON.parse(supplementBytes),suppImage=await fs.readFile(path.join(history,report.evidence.supplement.image));
if(sha(suppImage)!==report.evidence.supplement.sha256||supplement.caseId!==m3.caseId)throw Error('Supplement binding mismatch');
await compose(supplement.nativeLayers,false,'M3-native');
for(const current of [false,true])await compose(supplement.filteredMixedLayers,current,'M3-filtered-'+(current?'after':'before'));
const wristPanels=[];
for(const [row,state]of ['before','after'].entries())for(const [col,name]of ['M3-native','M3-'+state,'M3-filtered-'+state].entries()){
 const [x,y,w,h]=supplement.crop;
 const img=await sharp(await fs.readFile(path.join(output,name+'.svg')),{density:72*12}).extract({left:x*12,top:y*12,width:w*12,height:h*12}).png().toBuffer();
 wristPanels.push({input:label((row?'R12':'Exact R11')+' / '+['native','actual full M3','filtered body + top + hands'][col],500),left:col*500,top:row*680},{input:img,left:col*500+10,top:row*680+34});
}
await board('m3-wrist-12x-before-after.png',wristPanels,1500,1360);
const independent=[];for(const [row,name]of ['M3-top-only','M3-hand-only'].entries())for(const [col,state]of ['before','after'].entries())independent.push({input:label(name+' / '+(col?'R12':'R11')),left:col*440,top:row*720},{input:await fs.readFile(path.join(output,name+'-'+state+'.png')),left:col*440+10,top:row*720+34});
await board('m3-independent-slots.png',independent,880,1440);
const nativeSpecs=[['hair-curl-return-leaf',[56,52,10,12]],['hair-brown-gradient-turn',[40,40,56,65]],['cloth-ruffle-return-plane',[50,104,16,24]]],nativeRecords=[],nativePanels=[];
for(const [i,[unit,[x,y,w,h]]]of nativeSpecs.entries()){
 const research=path.join(root,'ai-workspace/workspace/research/native-material-units');
 const mb=await fs.readFile(path.join(research,'units',unit,'metadata.json')),m=JSON.parse(mb);
 const file=path.join(research,'sources',m.source.id,'original-frame.svg'),b=await fs.readFile(file);
 if(sha(b)!==m.source.svgSha256)throw Error('Native reference frame changed '+unit);
 const context=await sharp(b,{density:216}).png().toBuffer(),crop=await sharp(b,{density:432}).extract({left:x*6,top:y*6,width:w*6,height:h*6}).resize(420,300,{fit:'contain',background:'#fff'}).png().toBuffer();
 nativePanels.push({input:label(m.source.id+(i===1?' / whole side-fall context':' / '+m.source.shapeId+' / p'+m.source.placedPathIndex+'.s'+m.source.subpathIndex)),left:i*440,top:0},{input:context,left:i*440+10,top:32},{input:crop,left:i*440+10,top:724});
 nativeRecords.push({unit,source:m.source,crop:[x,y,w,h],observation:m.observation,regionBasis:i===1?'Whole-frame side-fall context, not the p6.s0 subpath box':'Metadata shape and local crop',frameFile:path.relative(root,file).replaceAll('\\','/'),frameSha256:sha(b),use:'Visual reference; new authored strand/cloth paths. Existing native mothers retain their recorded borrowing.'});
}
await board('native-reference-regions.png',nativePanels,1320,1040);
const blackSource=path.join(root,'../../qq-show-fashion/fashion/extracted/1015358-421.swf/frames/1.svg'),black=await fs.readFile(blackSource);
await sharp(black,{density:432}).extract({left:40*6,top:100*6,width:65*6,height:52*6}).png().toFile(path.join(output,'native-black-skirt.png'));
nativeRecords.push({sourceId:'1015358-421',frameFile:path.relative(root,blackSource).replaceAll('\\','/'),frameSha256:sha(black),crop:[40,100,65,52],use:'Visually confirmed curved puff-skirt compression/return planes from the exact R11 native bottom; referenced, not transplanted.'});
const purpleFile=path.join(root,'../../qq-show-fashion/fashion/extracted/1018252-421.swf/frames/1.svg'),purple=await fs.readFile(purpleFile);
await sharp(purple,{density:432}).extract({left:45*6,top:94*6,width:55*6,height:65*6}).png().toFile(path.join(output,'native-purple-layer-regions.png'));
nativeRecords.push({sourceId:'1018252-421',frameFile:path.relative(root,purpleFile).replaceAll('\\','/'),frameSha256:sha(purple),crop:[45,94,55,65],use:'Visually confirmed whole native purple layered skirt: waist pressure, broad suspended turns, short dark tier returns and unequal fold depths; visual reference only, no geometry transplant.'});
await compose(ledger.cases[2].nativeLayers,false,'native-N3-context');
const lowNativeFile=path.join(root,'../../qq-show-fashion/fashion/extracted/1000017-448.swf/frames/1.svg'),lowNative=await fs.readFile(lowNativeFile);
await sharp(lowNative,{density:864}).extract({left:45*12,top:103*12,width:23*12,height:32*12}).png().toFile(path.join(output,'native-low-wrist-12x.png'));
nativeRecords.push({sourceId:'1000017-448',frameFile:path.relative(root,lowNativeFile).replaceAll('\\','/'),frameSha256:sha(lowNative),crop:[45,103,23,32],use:'Actual R11 native-body-5 arm/hand family0; visually confirmed progressive forearm-to-palm widening and skin returns. Existing source proximal parcel retained to y105.7; newly authored distal carrying grip, not a native closed fist.'});
const protectedLayers=[];
for(const l of ledger.full.layers.filter(l=>!changed.has(l.slot))){if(sha(await fs.readFile(path.join(role,'parts',l.slot+'.svg')))!==l.sha256)throw Error('Unexpected standard change '+l.slot);protectedLayers.push(l.slot);}
for(const l of ledger.standardBody.layers){const file=l.slot==='body.hands'?'anatomy-parts/hands.svg':'parts/'+l.slot+'.svg';if(sha(await fs.readFile(path.join(role,file)))!==l.sha256)throw Error('Unexpected standard body change '+l.slot);}
const manifest=JSON.parse(await fs.readFile(path.join(role,'compatibility/manifest.json'),'utf8')),poseChanges=[];
for(const [id,p]of Object.entries(manifest.poses)){
 const old=parent.compatibility.poses[id],changes=[];
 if(p.targetGeometryHash!==old.targetGeometryHash||JSON.stringify(p.binding)!==JSON.stringify(old.binding))throw Error('Changed target registration '+id);
 for(const [key,value]of Object.entries(p.hashes)){
  const rel=key.startsWith('anatomy.')?p.anatomy[key.slice(8)]:p.layers[key];
  if(rel&&sha(await fs.readFile(path.join(role,'compatibility',rel)))!==value.svgSha256)throw Error('Bad output hash '+id+'/'+key);
  if(value.svgSha256!==old.hashes[key]?.svgSha256)changes.push(key);
 }
 const allowed=id==='native-body-5'?['back-hair','bottom','top','hands','anatomy.hands']:['back-hair','bottom'];
 if(changes.some(key=>!allowed.includes(key)))throw Error('Unexpected compatibility change '+id);
 poseChanges.push({id,changedLayers:changes,bindingsUnchanged:true});
}
const oldHair=await fs.readFile(path.resolve(runtime,'.'+parent.layers['back-hair']),'utf8'),newHair=await fs.readFile(path.join(role,'parts/back-hair.svg'),'utf8');
let restoredHair=newHair;for(const name of ['grok-r12-leftRoot-root-valley-volume','grok-r12-rightRoot-root-valley-volume'])restoredHair=replaceComponent(restoredHair,name,'');
const protectedHair=restoredHair===oldHair;if(!protectedHair)throw Error('Changed protected R11 hair construction');
const anatomyProtected=[];for(const [key,src]of Object.entries(parent.anatomy)){if(sha(await fs.readFile(path.resolve(runtime,'.'+src)))!==sha(await fs.readFile(path.join(role,'anatomy-parts',key+'.svg'))))throw Error('Changed standard anatomy '+key);anatomyProtected.push(key);}
const codeHashMismatches=[];for(const [name,value]of Object.entries(manifest.codeHashes))if(sha(await fs.readFile(new URL(name,import.meta.url)))!==value)codeHashMismatches.push(name);
if(codeHashMismatches.length)throw Error('Generator hash mismatch');
await fs.writeFile(path.join(output,'sources.json'),JSON.stringify({purpose:'R12 author diagnostics, no formal sample/freeze/review or scores',finding:'GK-R11-01 actual M3 wrist/cuff; GK-R11-02 and HUM-R08-06 root-fall and left-cloth volume',parentInputHash:report.inputHash,parentReportSha256:sha(bytes),parentFeedbackSha256:sha(feedbackBytes),parentSampleSha256:report.sampleSha256,ledgerSha256:sha(ledgerBytes),artDirectionSha256:sha(await fs.readFile(path.join(root,'ai-workspace/state/fashion-art-direction.md'))),nativeProof,supplement:{file:report.evidence.supplement.ledger,sha256:sha(supplementBytes),image:report.evidence.supplement.image,imageSha256:sha(suppImage),caseId:supplement.caseId,crop:supplement.crop,svgZoom:12},nativeRecords,scenes:scenes.map(({layers,...rest})=>rest),switchSteps:switches.map(s=>s.step),sources},null,2)+'\n');
await fs.writeFile(path.join(output,'verification.json'),JSON.stringify({purpose:'R12 author structure/scope verification, not scores',compatibilityValidation:manifest.validation,protectedLayers,standardBodyAndFaceUnchanged:true,standardIndependentHandsUnchanged:true,anatomyProtected,rightPinchHandUnchanged:true,originalHairContoursAndR11PaintPreserved:protectedHair,poseChanges,codeHashMismatches},null,2)+'\n');
const normal=[];for(const [i,state]of ['before','after'].entries()){normal.push({input:label((state==='before'?'Frozen R11':'R12 current')+' / 1x',200),left:i*200,top:0},{input:await sharp(await fs.readFile(path.join(output,'F1-'+state+'.svg'))).png().toBuffer(),left:i*200+30,top:34});}
await board('normal-size-before-after.png',normal,400,270);
await fs.writeFile(path.join(output,'index.html'),'<!doctype html><meta charset="utf-8"><title>Grok R12 author proof</title><style>body{font:16px Arial;background:#eee9f1;color:#493e50}img{display:block;max-width:100%;background:white}h2{font-size:16px}</style><h1>Grok R12 / HUM-R08-06</h1><p>Exact signed R11 selections. Hair and clothing both changed. Unscored author proof.</p>'+['m3-wrist-12x-before-after.png','native-low-wrist-12x.png','m3-independent-slots.png','grip-before-after.png','normal-size-before-after.png','full-before-after.png','hair-cloth-details.png','fixed-cases-before-after.png','current-switches.png','native-reference-regions.png','native-black-skirt.png','native-purple-layer-regions.png','native-N3-context.png'].map(f=>`<h2>${f}</h2><img src="${f}">`).join(''));
console.log(JSON.stringify({role:'grok',authorTurn:'R12',changedLayers:[...changed],targets:poseChanges.length,nativeBody5AdditionalLayers:['top','hands','anatomy.hands'],protectedLayers,originalHairContoursAndR11PaintPreserved:protectedHair,scored:false}));

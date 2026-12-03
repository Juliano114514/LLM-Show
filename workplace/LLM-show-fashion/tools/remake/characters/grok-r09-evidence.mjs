// R09 author regression: exact signed R08 layer ledger, no sampling or scores.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,wrap} from '../../fashion-character.mjs';
import {replaceComponent} from '../../fashion-brushwork.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const runtime=path.join(root,'ai-workspace/runtime'),role=path.join(root,'ai-workspace/workspace/grok');
const output=path.join(role,'r09-evidence'),history=path.join(root,'results/R08/grok');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const bytes=await fs.readFile(path.join(history,'review.json')),report=JSON.parse(bytes);
if(sha(bytes)!=='96dc162cea8bbc31c9d844ba41ccadd470682357aac2f55c5ae51d4ff1b046a9'||report.reportStatus!=='signed')throw Error('R08 signed report mismatch');
const ledgerBytes=await fs.readFile(path.join(history,'browser/evidence.json')),ledger=JSON.parse(ledgerBytes);
if(report.inputHash!==ledger.inputHash||report.sampleSha256!==ledger.sampleHash)throw Error('R08 ledger mismatch');
const parentCatalog=JSON.parse(await fs.readFile(path.join(runtime,'review-rounds/round-68/catalog.json'),'utf8'));
const parent=parentCatalog.characters.find(c=>c.id==='grok');
if(parent.inputHash!==report.inputHash)throw Error('R08 catalog input mismatch');
const nativeProof=[];
for(const image of report.evidence.boards){const b=await fs.readFile(path.join(history,image.file));if(sha(b)!==image.sha256)throw Error('Changed R08 browser image '+image.file);nativeProof.push({file:image.file,sha256:sha(b)});}
const changed=new Set(['back-hair','bottom','hands','fingers','body.hands']),sources=[];
await fs.mkdir(output,{recursive:true});
const label=(text,w=440)=>Buffer.from(`<svg width="${w}" height="30"><text x="12" y="21" font-family="Arial" font-size="13" fill="#493e50">${text}</text></svg>`);
async function board(file,items,w,h){await sharp({create:{width:w,height:h,channels:4,background:'#f2edf4'}}).composite(items).png().toFile(path.join(output,file));}
async function compose(layers,current,name){
 const art=[],records=[];
 for(const item of layers){
  const oldFile=path.resolve(runtime,'.'+item.path),old=await fs.readFile(oldFile);
  if(sha(old)!==item.sha256)throw Error('Changed frozen layer '+item.path);
  const useCurrent=current&&item.source==='ai'&&changed.has(item.slot);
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
// Reuse the exact R07 hair case already carried in the signed R08 regression.
const hairCase=ledger.priorRegression.cases[1];
scenes.push({name:'D1-hair',selection:hairCase.selection,layers:hairCase.currentLayers,purpose:'Author-only prior fixed hair regression, no new draw or score'});
scenes.push({name:'Body',layers:ledger.standardBody.layers,purpose:'Same standard body and independent hands; no score'});
for(const scene of scenes)for(const current of [false,true])await compose(scene.layers,current,scene.name+'-'+(current?'after':'before'));
const full=[],mix=[];
for(const [j,state]of ['before','after'].entries()){
 full.push({input:label(state==='before'?'Exact frozen R08 / F1':'R09 current / same F1 arrangement'),left:j*440,top:0},{input:await fs.readFile(path.join(output,'F1-'+state+'.png')),left:j*440+10,top:34});
 for(const [i,name]of ['M1','M2','M3','D1-hair'].entries())mix.push({input:label(name+' / '+(state==='before'?'frozen R08':'R09')),left:j*440,top:i*720},{input:await fs.readFile(path.join(output,name+'-'+state+'.png')),left:j*440+10,top:i*720+34});
}
await board('full-before-after.png',full,880,720);await board('fixed-cases-before-after.png',mix,880,2880);
const crops=[['exposed-pony-bend',[99,77,32,47]],['standard-grip',[22,87,19,14]],['raised-cloth',[84,110,47,65]],['inner-cloth',[19,177,42,39]],['hem',[18,193,45,23]]],detail=[];
for(const [i,[name,[x,y,w,h]]]of crops.entries())for(const [j,state]of ['before','after'].entries()){
 const b=await fs.readFile(path.join(output,'F1-'+state+'.svg'));
 const input=await sharp(b,{density:864}).extract({left:x*12,top:y*12,width:w*12,height:h*12}).resize(480,500,{fit:'contain',background:'#fff'}).png().toBuffer();
 detail.push({input:label(name+' / '+(state==='before'?'R08':'R09'),500),left:j*500,top:i*540},{input,left:j*500+10,top:i*540+34});
}
await board('hair-cloth-details.png',detail,1000,2700);
const switches=ledger.switches.filter(s=>s.step),switchPanels=[];
for(const [i,scene]of switches.entries()){
 const svg=await compose(scene.layers,true,'switch-'+i);
 const crop=await sharp(Buffer.from(svg),{density:432}).extract({left:39*6,top:24*6,width:65*6,height:54*6}).resize(325,270).png().toBuffer();
 switchPanels.push({input:label('R09 / switch '+i,345),left:i*345,top:0},{input:crop,left:i*345+10,top:32});
}
await board('current-switches.png',switchPanels,1725,310);
const gripPanels=[];
for(const [i,[name,crop]]of [['M2',[48,105,18,27]],['Body',[22,87,19,14]]].entries())for(const [j,state]of ['before','after'].entries()){const [x,y,w,h]=crop;const input=await sharp(await fs.readFile(path.join(output,name+'-'+state+'.svg')),{density:864}).extract({left:x*12,top:y*12,width:w*12,height:h*12}).resize(420,420,{fit:'contain',background:'#fff'}).png().toBuffer();gripPanels.push({input:label(name+' / '+(j?'R09':'frozen R08')),left:j*440,top:i*460},{input,left:j*440+10,top:i*460+32});}
await board('grip-before-after.png',gripPanels,880,920);
const nativeSpecs=[['hair-curl-return-leaf',[56,52,10,12]],['hair-brown-gradient-turn',[69,16,15,49]],['cloth-ruffle-return-plane',[50,104,16,24]]],nativeRecords=[],nativePanels=[];
for(const [i,[unit,[x,y,w,h]]]of nativeSpecs.entries()){
 const research=path.join(root,'ai-workspace/workspace/research/native-material-units');
 const mb=await fs.readFile(path.join(research,'units',unit,'metadata.json')),m=JSON.parse(mb);
 const file=path.join(research,'sources',m.source.id,'original-frame.svg'),b=await fs.readFile(file);
 if(sha(b)!==m.source.svgSha256)throw Error('Native reference frame changed '+unit);
 const context=await sharp(b,{density:216}).png().toBuffer(),crop=await sharp(b,{density:864}).extract({left:x*12,top:y*12,width:w*12,height:h*12}).resize(420,300,{fit:'contain',background:'#fff'}).png().toBuffer();
 nativePanels.push({input:label(m.source.id+' / '+m.source.shapeId+' / p'+m.source.placedPathIndex+'.s'+m.source.subpathIndex),left:i*440,top:0},{input:context,left:i*440+10,top:32},{input:crop,left:i*440+10,top:724});
 nativeRecords.push({unit,source:m.source,crop:[x,y,w,h],observation:m.observation,frameFile:path.relative(root,file).replaceAll('\\','/'),frameSha256:sha(b),use:'Visual reference; new authored strand/cloth paths. Existing native mothers retain their recorded borrowing.'});
}
await board('native-reference-regions.png',nativePanels,1320,1040);
const blackSource=path.join(root,'../../qq-show-fashion/fashion/extracted/1015358-421.swf/frames/1.svg'),black=await fs.readFile(blackSource);
await sharp(black,{density:864}).extract({left:40*12,top:100*12,width:65*12,height:52*12}).png().toFile(path.join(output,'native-black-skirt.png'));
nativeRecords.push({sourceId:'1015358-421',frameFile:path.relative(root,blackSource).replaceAll('\\','/'),frameSha256:sha(black),crop:[40,100,65,52],use:'Visually confirmed curved puff-skirt compression/return planes from the exact R08 native bottom; referenced, not transplanted.'});
await compose(ledger.cases[2].nativeLayers,false,'native-N3-context');
const protectedLayers=[];
for(const l of ledger.full.layers.filter(l=>!changed.has(l.slot))){if(sha(await fs.readFile(path.join(role,'parts',l.slot+'.svg')))!==l.sha256)throw Error('Unexpected standard change '+l.slot);protectedLayers.push(l.slot);}
for(const l of ledger.standardBody.layers.filter(l=>l.slot!=='body.hands')){const file='parts/'+l.slot+'.svg';if(sha(await fs.readFile(path.join(role,file)))!==l.sha256)throw Error('Unexpected standard body change '+l.slot);}
const manifest=JSON.parse(await fs.readFile(path.join(role,'compatibility/manifest.json'),'utf8')),poseChanges=[];
for(const [id,p]of Object.entries(manifest.poses)){
 const old=parent.compatibility.poses[id],changes=[];
 if(p.targetGeometryHash!==old.targetGeometryHash||JSON.stringify(p.binding)!==JSON.stringify(old.binding))throw Error('Changed target registration '+id);
 for(const [key,value]of Object.entries(p.hashes)){
  const rel=key.startsWith('anatomy.')?p.anatomy[key.slice(8)]:p.layers[key];
  if(rel&&sha(await fs.readFile(path.join(role,'compatibility',rel)))!==value.svgSha256)throw Error('Bad output hash '+id+'/'+key);
  if(value.svgSha256!==old.hashes[key]?.svgSha256)changes.push(key);
 }
 if(changes.some(key=>!['back-hair','bottom','hands','anatomy.hands'].includes(key)))throw Error('Unexpected compatibility change '+id);
 poseChanges.push({id,changedLayers:changes,bindingsUnchanged:true});
}
const oldHair=await fs.readFile(path.resolve(runtime,'.'+parent.layers['back-hair']),'utf8'),newHair=await fs.readFile(path.join(role,'parts/back-hair.svg'),'utf8');
const withoutOuter=s=>['grok-outer-pony-left','grok-outer-pony-right'].reduce((a,name)=>replaceComponent(a,name,''),s);
const protectedHair=withoutOuter(oldHair)===withoutOuter(newHair);
if(!protectedHair)throw Error('Unexpected root/mother/crown hair change');
const anatomyProtected=[];
for(const [key,src]of Object.entries(parent.anatomy)){if(key==='hands')continue;const old=await fs.readFile(path.resolve(runtime,'.'+src)),now=await fs.readFile(path.join(role,'anatomy-parts',key+'.svg'));if(sha(old)!==sha(now))throw Error('Changed neighboring standard anatomy '+key);anatomyProtected.push(key);}
const beforeHands=await fs.readFile(path.resolve(runtime,'.'+parent.anatomy.hands),'utf8'),afterHands=await fs.readFile(path.join(role,'anatomy-parts/hands.svg'),'utf8');
const omitGrip=s=>['grok-grip-standard-vertical-axe-whole-palm','grok-grip-standard-vertical-axe-four-curled-fingers-and-thumb'].reduce((a,n)=>replaceComponent(a,n,''),s);
if(omitGrip(beforeHands)!==omitGrip(afterHands))throw Error('Changed protected right pinch hand');
const codeHashMismatches=[];for(const [name,value]of Object.entries(manifest.codeHashes))if(sha(await fs.readFile(new URL(name,import.meta.url)))!==value)codeHashMismatches.push(name);
if(codeHashMismatches.length)throw Error('Generator hash mismatch');
await fs.writeFile(path.join(output,'sources.json'),JSON.stringify({purpose:'R09 author diagnostics, no formal sample/freeze/review or scores',finding:'GK-R08-01 grip; HUM-R08-06 hair and clothing; hem part of GK-R08-02',parentInputHash:report.inputHash,parentReportSha256:sha(bytes),parentSampleSha256:report.sampleSha256,ledgerSha256:sha(ledgerBytes),artDirectionSha256:sha(await fs.readFile(path.join(root,'ai-workspace/state/fashion-art-direction.md'))),nativeProof,nativeRecords,scenes:scenes.map(({layers,...rest})=>rest),switchSteps:switches.map(s=>s.step),sources},null,2)+'\n');
await fs.writeFile(path.join(output,'verification.json'),JSON.stringify({purpose:'R09 author structure/scope verification, not scores',compatibilityValidation:manifest.validation,protectedLayers,standardBodyAndFaceUnchanged:true,standardIndependentHandsChanged:true,anatomyProtected,rightPinchHandUnchanged:true,motherRootsCrownAndFrontHairUnchanged:protectedHair,poseChanges,codeHashMismatches},null,2)+'\n');
const normal=[];for(const [i,state]of ['before','after'].entries()){normal.push({input:label((state==='before'?'Frozen R08':'R09 current')+' / 1x',200),left:i*200,top:0},{input:await sharp(await fs.readFile(path.join(output,'F1-'+state+'.svg'))).png().toBuffer(),left:i*200+30,top:34});}
await board('normal-size-before-after.png',normal,400,270);
await fs.writeFile(path.join(output,'index.html'),'<!doctype html><meta charset="utf-8"><title>Grok R09 author proof</title><style>body{font:16px Arial;background:#eee9f1;color:#493e50}img{display:block;max-width:100%;background:white}h2{font-size:16px}</style><h1>Grok R09 / HUM-R08-06</h1><p>Exact signed R08 selections. Hair and clothing both changed. Unscored author proof.</p>'+['grip-before-after.png','normal-size-before-after.png','full-before-after.png','hair-cloth-details.png','fixed-cases-before-after.png','current-switches.png','native-reference-regions.png','native-black-skirt.png','native-N3-context.png'].map(f=>`<h2>${f}</h2><img src="${f}">`).join(''));
console.log(JSON.stringify({role:'grok',authorTurn:'R09',changedLayers:[...changed],targets:poseChanges.length,protectedLayers,motherRootsCrownAndFrontHairUnchanged:protectedHair,scored:false}));

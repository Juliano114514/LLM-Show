// Role-local, unscored replay of the exact signed R13 selections.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,wrap} from '../../fashion-character.mjs';
import {replaceComponent} from '../../fashion-brushwork.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const role=path.join(root,'ai-workspace/workspace/grok'),out=path.join(role,'r14-evidence'),runtime=path.join(root,'ai-workspace/runtime'),history=path.join(root,'results/R13/grok');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const read=async f=>fs.readFile(f);
const rb=await read(path.join(history,'review.json')),fb=await read(path.join(history,'feedback.md')),report=JSON.parse(rb);
if(sha(rb)!=='7d96b2e6f13f4e64516ce7e6ac2997865d8decdeb42501f17ba65c47030ed1ef'||sha(fb)!=='21f4409dc5f2e8269301f6fca67cd9009c733769c33b3628fb1ff63a6d48d3dd'||report.reportStatus!=='signed')throw Error('Signed R13 input changed');
const lb=await read(path.join(history,'browser/evidence.json')),ledger=JSON.parse(lb);
if(ledger.inputHash!==report.inputHash||ledger.sampleHash!==report.sampleSha256)throw Error('R13 ledger binding');
const catalog=JSON.parse(await fs.readFile(path.join(runtime,'review-rounds/round-73/catalog.json'),'utf8')),parent=catalog.characters.find(c=>c.id==='grok');
if(parent.inputHash!==report.inputHash)throw Error('Frozen catalog binding');
await fs.mkdir(out,{recursive:true});
const proof=[];for(const b of report.evidence.boards){const bytes=await read(path.join(history,b.file));if(sha(bytes)!==b.sha256)throw Error('Browser proof changed');proof.push({file:b.file,sha256:sha(bytes)});}
const sources=[],svgs={};
const currentSlots=new Set(['back-hair','bottom','body','shoes']);
async function scene(name,layers,current){
 const images=[],records=[];
 for(const l of layers){
  const oldFile=path.resolve(runtime,'.'+l.path),old=await read(oldFile);if(sha(old)!==l.sha256)throw Error('Frozen asset changed '+l.path);
  const standard=!l.pose||l.pose==='standard';
  const use=current&&l.source==='ai'&&(standard?currentSlots.has(l.slot):['back-hair','bottom'].includes(l.slot));
  const rel=l.slot==='body.hands'?'anatomy-parts/hands.svg':standard?'parts/'+l.slot+'.svg':'compatibility/'+l.pose+'/parts/'+l.slot+'.svg';
  const file=use?path.join(role,rel):oldFile,b=use?await read(file):old;
  const inner=l.transform?`<g transform="${l.transform}">${strip(b.toString())}</g>`:strip(b.toString());
  images.push(`<image width="140" height="226" href="data:image/svg+xml;base64,${Buffer.from(wrap(inner)).toString('base64')}"/>`);
  records.push({...l,actualFile:path.relative(root,file).replaceAll('\\','/'),actualSha256:sha(b)});
 }
 const key=name+'-'+(current?'after':'before'),svg=wrap(images.join(''));svgs[key]=svg;
 await fs.writeFile(path.join(out,key+'.svg'),svg);await sharp(Buffer.from(svg),{density:216}).png().toFile(path.join(out,key+'.png'));
 sources.push({name:key,layers:records});return svg;
}
const scenes=[{name:'F1',selection:ledger.full.selection,layers:ledger.full.layers},...ledger.cases.map((c,i)=>({name:'M'+(i+1),caseId:c.caseId,selection:c.mixed,layers:c.mixedLayers})),{name:'Body',layers:ledger.standardBody.layers}];
for(const [i,c]of report.evidence.priorRegression.cases.entries())scenes.push({name:'Old'+(i+1),caseId:c.caseId,selection:c.selection,layers:c.currentLayers});
for(const s of scenes)for(const current of [false,true])await scene(s.name,s.layers,current);
const label=(t,w)=>Buffer.from(`<svg width="${w}" height="28"><text x="10" y="19" font-family="Arial" font-size="13" fill="#403846">${t}</text></svg>`);
async function board(file,items,w,h){await sharp({create:{width:w,height:h,channels:4,background:'#f2edf4'}}).composite(items).png().toFile(path.join(out,file));}
async function crop(key,[x,y,w,h],scale){return sharp(Buffer.from(svgs[key]),{density:72*scale}).extract({left:x*scale,top:y*scale,width:w*scale,height:h*scale}).png().toBuffer();}
const full=[],fixed=[],body=[];
for(const [j,state]of ['before','after'].entries()){
 const title=state==='before'?'Exact frozen R13':'R14 current';
 full.push({input:label(title+' / same F1',440),left:j*440,top:0},{input:await read(path.join(out,'F1-'+state+'.png')),left:j*440+10,top:32});
 body.push({input:label(title+' / independent body',440),left:j*440,top:0},{input:await read(path.join(out,'Body-'+state+'.png')),left:j*440+10,top:32});
 for(const [i,name]of ['M1','M2','M3','Old1','Old2','Old3'].entries())fixed.push({input:label(title+' / '+name,440),left:j*440,top:i*720},{input:await read(path.join(out,name+'-'+state+'.png')),left:j*440+10,top:i*720+32});
}
await board('full-before-after.png',full,880,720);await board('body-before-after.png',body,880,720);await board('fixed-cases-before-after.png',fixed,880,4320);
const detail=[],normal=[];
const crops=[['rear ankle / independent body',[65,188,25,26],'Body',12],['same ankle / stocking and boot F1',[65,188,25,26],'F1',12],['left crossing and inner hair falls',[28,77,25,50],'F1',6],['left velvet release',[34,132,29,50],'F1',6],['accepted standard grip control',[22,87,18,14],'F1',12]];
for(const [i,[name,box,sceneName,scale]]of crops.entries())for(const [j,state]of ['before','after'].entries())detail.push({input:label((j?'R14':'R13')+' / '+name,400),left:j*400,top:i*380},{input:await crop(sceneName+'-'+state,box,scale),left:j*400+12,top:i*380+32});
await board('body-hair-cloth-details.png',detail,800,1900);
for(const [i,state]of ['before','after'].entries())normal.push({input:label((i?'R14':'Frozen R13')+' / 1x',200),left:i*200,top:0},{input:await sharp(Buffer.from(svgs['F1-'+state])).png().toBuffer(),left:i*200+30,top:32});
await board('normal-size-before-after.png',normal,400,270);
// Author12x replay of the exact CURRENT R13 M3, not the older R11 n5 sample.
const m3=ledger.cases[2],filter=layers=>layers.filter(l=>['body','top','hands'].includes(l.slot));
for(const state of [false,true])await scene('M3-filtered',filter(m3.mixedLayers),state);
await scene('M3-native',m3.nativeLayers,false);
const wrist=[];for(const [row,state]of ['before','after'].entries())for(const [col,key]of ['M3-native-before','M3-'+state,'M3-filtered-'+state].entries())wrist.push({input:label((row?'R14':'R13')+' / '+['native / actual current M3','actual full M3','filtered body/top/hands'][col],500),left:col*500,top:row*680},{input:await crop(key,[35,88,40,52],12),left:col*500+10,top:row*680+32});
await board('m3-wrist-12x-control.png',wrist,1500,1360);
const switches=[],steps=ledger.switches.filter(s=>s.step);for(const [i,s]of steps.entries()){await scene('switch'+i,s.layers,true);switches.push({input:label(s.step.replaceAll('&','and'),345),left:i*345,top:0},{input:await crop('switch'+i+'-after',[39,24,65,54],5),left:i*345+10,top:32});}await board('current-switches.png',switches,1725,310);
// Verify exact protected layers, target contracts and local source provenance.
const protectedLayers=[];for(const l of ledger.full.layers.filter(l=>!currentSlots.has(l.slot))){if(sha(await read(path.join(role,'parts',l.slot+'.svg')))!==l.sha256)throw Error('Unexpected standard change '+l.slot);protectedLayers.push(l.slot);}
const anatomyProtected=[];for(const [key,src]of Object.entries(parent.anatomy)){if(key==='rear-leg')continue;if(sha(await read(path.resolve(runtime,'.'+src)))!==sha(await read(path.join(role,'anatomy-parts',key+'.svg'))))throw Error('Unexpected body geometry '+key);anatomyProtected.push(key);}
const manifest=JSON.parse(await fs.readFile(path.join(role,'compatibility/manifest.json'),'utf8')),poseChanges=[];
for(const [id,p]of Object.entries(manifest.poses)){
 const old=parent.compatibility.poses[id],changes=[];if(p.targetGeometryHash!==old.targetGeometryHash||JSON.stringify(p.binding)!==JSON.stringify(old.binding))throw Error('Target registration changed '+id);
 for(const [key,v]of Object.entries(p.hashes)){const rel=key.startsWith('anatomy.')?p.anatomy[key.slice(8)]:p.layers[key];if(rel&&sha(await read(path.join(role,'compatibility',rel)))!==v.svgSha256)throw Error('Output hash '+id+'/'+key);if(v.svgSha256!==old.hashes[key]?.svgSha256)changes.push(key);}
 if(changes.some(x=>!['back-hair','bottom'].includes(x)))throw Error('Unexpected target change '+id);poseChanges.push({id,changes,bindingsUnchanged:true});
}
let hair=await fs.readFile(path.join(role,'parts/back-hair.svg'),'utf8');for(const n of ['grok-r14-leftFall-forked-middle-strands','grok-r14-rightFall-forked-middle-strands'])while(hair.includes('data-component="'+n+'"'))hair=replaceComponent(hair,n,'');if(hair!==await fs.readFile(path.resolve(runtime,'.'+parent.layers['back-hair']),'utf8'))throw Error('Protected R13 hair changed');
let skirt=await fs.readFile(path.join(role,'parts/bottom.svg'),'utf8');skirt=replaceComponent(skirt,'grok-layered-r14-left-panel-curved-release','');if(skirt!==await fs.readFile(path.resolve(runtime,'.'+parent.layers.bottom),'utf8'))throw Error('Protected R13 cloth changed');
const codeHashes={};for(const [name,h]of Object.entries(manifest.codeHashes)){codeHashes[name]=sha(await read(new URL(name,import.meta.url)));if(codeHashes[name]!==h)throw Error('Generator changed since compatibility build '+name);}
const pixels=[];for(const s of scenes){const a=await sharp(path.join(out,s.name+'-before.png')).ensureAlpha().raw().toBuffer(),b=await sharp(path.join(out,s.name+'-after.png')).ensureAlpha().raw().toBuffer();let count=0,alpha=0,minX=420,minY=678,maxX=-1,maxY=-1;for(let p=0;p<a.length;p+=4){if(a[p]===b[p]&&a[p+1]===b[p+1]&&a[p+2]===b[p+2]&&a[p+3]===b[p+3])continue;count++;if(a[p+3]!==b[p+3])alpha++;let x=(p/4)%420,y=Math.floor(p/4/420);minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);if(s.name==='Body'&&(x<65*3||x>90*3||y<188*3||y>214*3))throw Error('Body change outside rear ankle intervention');}pixels.push({scene:s.name,changedPixels:count,alphaChangedPixels:alpha,bbox:count?[minX,minY,maxX,maxY]:null,scale:3});}await fs.writeFile(path.join(out,'pixel-comparison.json'),JSON.stringify({purpose:'Same-canvas visual scope; no score',pixels,bodyChangesRestrictedToRearAnkle:true},null,2)+'\n');
await fs.writeFile(path.join(out,'sources.json'),JSON.stringify({purpose:'R14 author proof only; exact R13 cases, no new sample or scores',parentReportSha256:sha(rb),parentFeedbackSha256:sha(fb),parentInputHash:report.inputHash,parentSampleSha256:report.sampleSha256,ledgerSha256:sha(lb),artDirectionSha256:sha(await read(path.join(root,'ai-workspace/state/fashion-art-direction.md'))),proof,scenes:scenes.map(({layers,...s})=>s),currentM3Diagnostic:{caseId:m3.caseId,crop:[35,88,40,52],svgZoom:12,authorOnly:true},sources},null,2)+'\n');
await fs.writeFile(path.join(out,'verification.json'),JSON.stringify({purpose:'Unscored author scope and rendering verification',compatibilityValidation:manifest.validation,protectedLayers,anatomyProtected,bodyIntervention:'standard rear-ankle source paths24/25/36; instep contour, joint volume and tapered tendon',standardArmsNeckTorsoPelvisFrontLegAndHandsUnchanged:true,allTargetTopHandsAndAnatomyUnchanged:true,oldN5WristRepairPreserved:true,originalHairConstructionPreserved:true,poseChanges,codeHashes},null,2)+'\n');
const files=['normal-size-before-after.png','body-hair-cloth-details.png','body-before-after.png','full-before-after.png','fixed-cases-before-after.png','m3-wrist-12x-control.png','current-switches.png','same-edition-body-reference.png','ankle-before-study.png','ankle-after-study.png','native-1000018-406.png','native-1026875-482.png','native-1014947-482.png','native-1015358-421.png','native-1018139-421.png','R13-native-1-front-hair.png','R13-native-0-bottom.png','R13-native-1-bottom.png','R13-native-0-top.png'];
await fs.writeFile(path.join(out,'index.html'),'<!doctype html><meta charset="utf-8"><title>Grok R14 author proof</title><style>body{font:16px Arial;background:#eee9f1;color:#403846}img{display:block;max-width:100%;background:white}h2{font-size:16px}</style><h1>Grok R14 author proof</h1><p>Exact signed R13 before. Rear-ankle contour and volume, middle hair and released velvet changed. Unscored. <a href="../R14-author-handoff.md">Handoff</a> / <a href="sources.json">Sources</a> / <a href="verification.json">Scope verification</a></p>'+files.map(f=>`<h2>${f}</h2><img src="${f}">`).join(''));
console.log(JSON.stringify({role:'grok',authorTurn:'R14',scenes:scenes.length,protectedLayers,anatomyProtected,targets:poseChanges.length,scored:false}));

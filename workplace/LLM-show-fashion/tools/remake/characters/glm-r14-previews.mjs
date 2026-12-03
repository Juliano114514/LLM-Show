// R14 author handoff and visual regression only. Uses the signed R13 sample;
// does not sample, score, freeze, publish, or write outside the GLM workspace.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {wrap,strip,namespace} from '../../fashion-character.mjs';

const root=fileURLToPath(new URL('../../..',import.meta.url)),repo=path.dirname(root);
const runtime=path.join(root,'ai-workspace/runtime'),work=path.join(root,'ai-workspace/workspace/glm'),out=path.join(work,'r14');
const prior=path.join(root,'results/R13/glm'),round=path.join(runtime,'review-rounds/round-73');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const frozenFile=src=>path.join(runtime,src.slice(1));
const read=async f=>fs.readFile(f);
const reportBytes=await read(path.join(prior,'review.json')),report=JSON.parse(reportBytes);
const proofBytes=await read(path.join(prior,'browser/evidence.json')),proof=JSON.parse(proofBytes);
const catalog=JSON.parse(await read(path.join(round,'catalog.json')));
catalog.reviewSession=JSON.parse(await read(path.join(round,'session.json')));
const old=catalog.characters.find(c=>c.id==='glm');
if(sha(reportBytes)!=='c9612f684d0f1a1ebabdb3e6e4e83b4f8cec3afba4a9fce9dec51c7e0bbf3300')throw Error('Expected signed R13 report hash mismatch');
const feedbackBytes=await read(path.join(prior,'feedback.md'));
if(sha(feedbackBytes)!=='3b2fe064bc6bc76d5f09b7a25c04e2d93d4b61c6a43e38c96fde873c9caa1e11')throw Error('Expected R13 feedback hash mismatch');
if(report.reportStatus!=='signed'||old.inputHash!==report.inputHash||proof.inputHash!==old.inputHash)throw Error('R13 signed input mismatch');
const browserInputs=[];
for(const board of report.evidence.boards){
 const hash=sha(await read(path.join(prior,board.file)));
 if(hash!==board.sha256)throw Error('R13 browser proof changed: '+board.file);
 browserInputs.push({file:'results/R13/glm/'+board.file,sha256:hash});
}
const {visualLayers}=await import(pathToFileURL(path.join(round,'review-model.mjs')));
const manifest=JSON.parse(await read(path.join(work,'compatibility/manifest.json'))),prefix='/__glm_r14__/';
const localMap=m=>Object.fromEntries(Object.entries(m).map(([key,src])=>[key,prefix+'compatibility/'+src]));
const current={...old,layers:Object.fromEntries(Object.keys(old.layers).map(k=>[k,prefix+'parts/'+k+'.svg'])),
 anatomy:Object.fromEntries(Object.keys(old.anatomy).map(k=>[k,prefix+'anatomy-parts/'+k+'.svg'])),
 compatibility:{poses:Object.fromEntries(Object.entries(manifest.poses).map(([id,p])=>[id,{...p,layers:localMap(p.layers),anatomy:localMap(p.anatomy)}]))}};
const fileFor=src=>src.startsWith(prefix)?path.join(work,src.slice(prefix.length)):frozenFile(src);
const inputs=new Map(),ledger=[];
async function compose(selection,role){
 const layers=[],sources=[];
 for(const [i,e] of visualLayers(catalog,selection,role).entries()){
  const file=fileFor(e.src),bytes=await read(file),hash=sha(bytes);
  if(!e.src.startsWith(prefix))inputs.set(file,hash);
  const markup=namespace(strip(bytes.toString()),'glm-r14-proof-'+i);
  layers.push(e.transform?`<g transform="${e.transform}">${markup}</g>`:markup);
  sources.push({key:e.key,ai:e.ai===true,src:e.src,transform:e.transform||null,sha256:hash});
 }
 return {svg:wrap(layers.join('')),sources};
}
await fs.mkdir(out,{recursive:true});
async function pair(name,selection){
 const a=await compose(selection,old),b=await compose(selection,current);
 for(const [suffix,item] of [['before',a],['after',b]])await fs.writeFile(path.join(out,name+'-'+suffix+'.svg'),item.svg);
 const unselectedNativePreserved=a.sources.filter(e=>!e.ai).every(e=>b.sources.some(q=>!q.ai&&q.key===e.key&&q.src===e.src&&q.transform===e.transform&&q.sha256===e.sha256));
 ledger.push({name,selection,before:a.sources,after:b.sources,unselectedNativePreserved});
 return [a.svg,b.svg];
}
const title=(s,w)=>Buffer.from(`<svg width="${w}" height="30"><text x="${w/2}" y="20" text-anchor="middle" font-family="Arial" font-size="13" fill="#403748">${s}</text></svg>`);
const renderCache=new Map();
async function raster(svg,scale){const key=sha(Buffer.from(svg))+':'+scale;if(!renderCache.has(key))renderCache.set(key,await sharp(Buffer.from(svg),{density:72*scale}).png().toBuffer());return renderCache.get(key);}
async function board(file,svgs,{scale=3,crop=null,labels=['R13 exact frozen','R14 author draft']}={}){
 const width=(crop?.width||140)*scale,height=(crop?.height||226)*scale,panels=[];
 for(const [i,svg]of svgs.entries()){
  let render=sharp(await raster(svg,scale));
  if(crop)render=render.extract(Object.fromEntries(Object.entries(crop).map(([k,v])=>[k,v*scale])));
  panels.push({input:title(labels[i],width),left:i*(width+12),top:0},{input:await render.png().toBuffer(),left:i*(width+12),top:34});
 }
 await sharp({create:{width:svgs.length*width+(svgs.length-1)*12,height:height+42,channels:4,background:'#f1edf5'}}).composite(panels).png().toFile(path.join(out,file));
}
if(process.argv.includes('--hair-layers-only')){
 const views=[];for(const isCurrent of [false,true]){
  const parts=[];for(const key of ['back-hair','front-hair']){
   const raw=(await read(isCurrent?path.join(work,'parts',key+'.svg'):frozenFile(old.layers[key]))).toString();
   parts.push(namespace(strip(raw),'glm-r14-isolated-'+key));
  }views.push(wrap(parts.join('')));
 }
 await board('hair-layers-before-after.png',views,{scale:6,crop:{left:34,top:20,width:76,height:125}});
 console.log('R14 isolated exact hair layer proof rendered.');process.exit(0);
}
if(process.argv.includes('--heads-only')){
 const views=[];for(let i=0;i<5;i++)views.push((await read(path.join(out,'switch-'+i+'-after.svg'))).toString());
 await board('face-expression-heads.png',views,{scale:6,crop:{left:35,top:15,width:70,height:55},labels:['F1','Native face','Face restored','Native expression','Expression restored']});
 console.log('R14 face/expression identity heads rendered.');process.exit(0);
}
if(process.argv.includes('--completed-pose2')||process.argv.includes('--completed-pose5')){
 const i=process.argv.includes('--completed-pose2')?1:2,name='fixed-M'+(i+1);
 const views=await pair(name,proof.cases[i].mixed);
 await board(name+'-before-after.png',views,{scale:2});
 await board(name+'-attachments-before-after.png',views,{scale:6,crop:i===1?{left:35,top:20,width:70,height:104}:{left:30,top:49,width:80,height:68}});
 console.log('R14 completed fixed-case attachment proof rendered: '+name);process.exit(0);
}
const full=await pair('F1',proof.full.selection);
if(!process.argv.includes('--reuse-standard')){
await board('F1-before-after.png',full);
await board('book-contact-before-after.png',full,{scale:6,crop:{left:46,top:63,width:49,height:39}});
await board('normal-size-before-after.png',full,{scale:1});
await board('hair-before-after.png',full,{scale:6,crop:{left:39,top:24,width:62,height:110}});
const hairLayers=[];for(const isCurrent of [false,true]){const parts=[];for(const key of ['back-hair','front-hair']){const raw=(await read(isCurrent?path.join(work,'parts',key+'.svg'):frozenFile(old.layers[key]))).toString();parts.push(namespace(strip(raw),'glm-r14-isolated-'+key));}hairLayers.push(wrap(parts.join('')));}
await board('hair-layers-before-after.png',hairLayers,{scale:6,crop:{left:34,top:20,width:76,height:125}});
await board('rear-shell-before-after.png',full,{scale:6,crop:{left:52,top:20,width:32,height:50}});
await board('returned-panel-before-after.png',full,{scale:6,crop:{left:75,top:105,width:40,height:78}});
await board('apron-before-after.png',full,{scale:6,crop:{left:26,top:98,width:56,height:115}});
await board('tail-before-after.png',full,{scale:6,crop:{left:95,top:125,width:45,height:91}});
await board('skirt-before-after.png',full,{scale:6,crop:{left:20,top:98,width:84,height:116}});
await board('cuffs-before-after.png',full,{scale:6,crop:{left:43,top:60,width:45,height:35}});
await board('hem-before-after.png',full,{scale:6,crop:{left:19,top:190,width:101,height:27}});
const naked=[(await read(frozenFile(old.mannequin))).toString(),(await read(path.join(work,'mannequin.svg'))).toString()];
await board('anatomy-before-after.png',naked);


}
if(process.argv.includes('--standard-only')){console.log('R14 standard before/after proof rendered; compatibility ledger awaits final full pass.');process.exit(0);}
for(const [i,entry]of (proof.priorRegression?.cases||[]).entries()){const views=await pair('prior-fixed-'+i,entry.selection);await board('prior-fixed-'+i+'-before-after.png',views,{scale:2});}

const beforeFull=await read(frozenFile(old.full)),afterFull=await read(path.join(work,'character.svg'));
inputs.set(frozenFile(old.full),sha(beforeFull));
await fs.writeFile(path.join(out,'frozen-character.svg'),beforeFull);
await fs.writeFile(path.join(out,'draft-character.svg'),afterFull);
const oldPixels=await sharp(beforeFull,{density:432}).ensureAlpha().raw().toBuffer();
const composedPixels=await sharp(await raster(full[0],6)).ensureAlpha().raw().toBuffer();
const newPixels=await sharp(afterFull,{density:432}).ensureAlpha().raw().toBuffer();
const composedNewPixels=await sharp(await raster(full[1],6)).ensureAlpha().raw().toBuffer();
function pixelRegion(box){
 const [x,y,w,h]=box.map(v=>v*6);let changedPixels=0,changedAlphaPixels=0,newCoveredPixels=0,lostCoveredPixels=0,maxAlphaDelta=0;
 for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++){
  const i=(yy*840+xx)*4,a=oldPixels[i+3],b=newPixels[i+3];
  if([0,1,2,3].some(c=>oldPixels[i+c]!==newPixels[i+c]))changedPixels++;
  if(a!==b)changedAlphaPixels++;if(a===0&&b>0)newCoveredPixels++;if(a>0&&b===0)lostCoveredPixels++;
  maxAlphaDelta=Math.max(maxAlphaDelta,Math.abs(a-b));
 }
 return {stageBox:box,scale:6,changedPixels,changedAlphaPixels,newCoveredPixels,lostCoveredPixels,maxAlphaDelta};
}
const pixelEvidence=Object.fromEntries(Object.entries({full:[0,0,140,226],hair:[39,26,62,112],apron:[29,116,46,87],bookSleeve:[68,58,27,34],chinSleeve:[41,63,17,34],tail:[95,125,45,91],rearShell:[54,22,30,44],returnedPanel:[76,108,37,73]}).map(([key,box])=>[key,pixelRegion(box)]));
const afterCompositePixelsMatchCurrentFull=newPixels.equals(composedNewPixels);
if(!afterCompositePixelsMatchCurrentFull)throw Error('R14 after proof differs from actual current full');
const delta={left:840,top:1356,right:0,bottom:0};
for(let y=0;y<1356;y++)for(let x=0;x<840;x++){
 const i=(y*840+x)*4;
 if([0,1,2,3].some(c=>oldPixels[i+c]!==newPixels[i+c])){
  delta.left=Math.min(delta.left,x);delta.top=Math.min(delta.top,y);delta.right=Math.max(delta.right,x+1);delta.bottom=Math.max(delta.bottom,y+1);
 }
}
const compatibilityChanges=[];
for(const [id,p]of Object.entries(old.compatibility.poses)){
 const changes=[];
 for(const [key,src]of Object.entries(p.layers)){
  const a=await read(frozenFile(src)),b=await read(path.join(work,'compatibility',id,'parts',key+'.svg'));
  inputs.set(frozenFile(src),sha(a));
  if(sha(a)!==sha(b))changes.push(key);
 }
 compatibilityChanges.push({pose:id,changedLayers:changes,bindingUnchanged:JSON.stringify(p.binding)===JSON.stringify(manifest.poses[id].binding)});
}
const anatomyChanges=[];
for(const [key,src]of Object.entries(old.anatomy)){
 const a=await read(frozenFile(src)),b=await read(path.join(work,'anatomy-parts',key+'.svg'));
 inputs.set(frozenFile(src),sha(a));anatomyChanges.push({key,beforeSha256:sha(a),afterSha256:sha(b),changed:sha(a)!==sha(b)});
}
const compatibleAnatomyPreserved=[];
for(const [id,p]of Object.entries(old.compatibility.poses)){
 let identical=true;
 for(const [key,src]of Object.entries(p.anatomy)){
  const a=await read(frozenFile(src)),b=await read(path.join(work,'compatibility',manifest.poses[id].anatomy[key]));
  inputs.set(frozenFile(src),sha(a));if(sha(a)!==sha(b))identical=false;
 }
 compatibleAnatomyPreserved.push({pose:id,allTargetAnatomyBytesIdentical:identical});
}
const contactPanels=[];
for(const [i,id]of ['native-body-1','native-body-8','native-body-9'].entries()){
 const bodySlot=catalog.slots.find(s=>s.id==='body'),n=bodySlot.native.findIndex(v=>v.id===id);
 const selection={...proof.full.selection,body:n,__pose:id,__targetGeometryHash:old.compatibility.poses[id].targetGeometryHash};
 const views=await pair('compatible-'+id,selection);
 await board('compatible-'+id+'-before-after.png',views,{scale:2});
 contactPanels.push({pose:id,file:'compatible-'+id+'-before-after.png'});
}
const fixed=[];
for(const [i,c]of proof.cases.entries()){
 const views=await pair('fixed-M'+(i+1),c.mixed);
 await board('fixed-M'+(i+1)+'-before-after.png',views,{scale:2});
 const crops=[{left:25,top:92,width:100,height:124},{left:35,top:20,width:70,height:104},{left:30,top:49,width:80,height:68}];
 await board('fixed-M'+(i+1)+'-attachments-before-after.png',views,{scale:6,crop:crops[i]});
 fixed.push({caseId:c.caseId,file:'fixed-M'+(i+1)+'-before-after.png'});
}
const switches=[];
for(const [i,s]of proof.switches.filter(s=>s.step).entries()){
 const views=await pair('switch-'+i,s.selection);
 switches.push(views[1]);
}
await board('face-expression-contact.png',switches,{scale:6,crop:{left:44,top:48,width:53,height:55},labels:['F1','Native face','Face restored','Native expression','Expression restored']});
await board('face-expression-heads.png',switches,{scale:6,crop:{left:35,top:15,width:70,height:55},labels:['F1','Native face','Face restored','Native expression','Expression restored']});
const standardChanges=[];
for(const [key,src]of Object.entries(old.layers)){
 const a=await read(frozenFile(src)),b=await read(path.join(work,'parts',key+'.svg'));
 inputs.set(frozenFile(src),sha(a));
 standardChanges.push({key,beforeSha256:sha(a),afterSha256:sha(b),changed:sha(a)!==sha(b)});
}
const bareBefore=await sharp(frozenFile(old.mannequin),{density:216}).ensureAlpha().raw().toBuffer();
const bareAfter=await sharp(path.join(work,'mannequin.svg'),{density:216}).ensureAlpha().raw().toBuffer();
// Verify previously signed browser layers without changing the old report.
const recorded=[...proof.full.layers,...proof.cases.flatMap(c=>[...c.nativeLayers,...c.mixedLayers])];
let recordedLayersVerified=0;
for(const item of recorded){
 if(!item.path||!item.sha256)continue;
 const bytes=await read(frozenFile(item.path));
 if(sha(bytes)!==item.sha256)throw Error('Signed R13 layer mismatch: '+item.path);
 inputs.set(frozenFile(item.path),sha(bytes));recordedLayersVerified++;
}
const evidence={kind:'GLM R14 author handoff evidence, no formal scoring',findings:['HUM-R08-06','GLM-R13-01'],
 prior:{report:'results/R13/glm/review.json',reportSha256:sha(reportBytes),feedbackSha256:sha(feedbackBytes),judge:report.judge,inputHash:report.inputHash,standardOutfitHash:report.standardOutfitHash,frozenFullSvgSha256:sha(beforeFull),seed:report.seed,browserInputs},
 beforeCompositePixelsMatchExactFrozenFull:oldPixels.equals(composedPixels),afterCompositePixelsMatchCurrentFull,fullSetPixelDifferenceBoundsInStageCoordinates:Object.fromEntries(Object.entries(delta).map(([k,v])=>[k,v/6])),
 change:{anatomy:'Independently passed R13 standard body, hands and mannequin preserved unchanged; GLM-R13-02 remains residual, no new body intervention.',hair:'R14 root-linked daughter locks split and rejoin through unequal curved occlusion fields and different narrow fibre windows per lock/side, inside original R13 source alpha/selectors/transforms. Four rooted fine-painted rear-shell locks develop the retained native402 shell; three additional visible temple locks follow the accepted R08 fringe alpha and retain its slit closing/outline.',cloth:'R14 adds two differently loaded apron fold returns inside the prior clip. Hanging white panel gains two unequal folds and a31-diamond stitched rail following actual curved edge controls and per-target rightPull. Existing sleeves/cuffs, waist fit, S folds, emblems, outlines and hem clearance retained.',tail:'R13 tail retained byte-identical in back/effect; no R14 tail repair claimed. Residual broad core and white-tip clump regularity remain for independent verification.'},
 standardChanges,anatomyChanges,compatibilityChanges,compatibleAnatomyPreserved,pixelEvidence,mannequinPixelsIdentical:bareBefore.equals(bareAfter),recordedLayersVerified,
 fixedCases:fixed,compatibilityContactViews:contactPanels,authorCases:ledger,scoresGenerated:false,
 currentBrowserCapture:'Current PNG proof is directly inspected; formal browser freeze/review remains with root. Native-source study and current proof are in native-study and AUTHOR_HANDOFF.md.',
 remaining:['GLM-R13-01: new daughter-lock/rear-shell fibres and loaded white panel folds/diamond rail need independent verification; loose outer strands, dense chest trim and tail core remain open.','GLM-R13-02: accepted body/palm improvement preserved, residual palm/shoulder simplification and uniform long-leg returns remain unmodified.','HUM-R08-06: broad chest surface, remaining JPG sleeve/side-return microtrim, loose outer hair and some black curtain fields still require later verification.']};
await fs.writeFile(path.join(out,'author-evidence.json'),JSON.stringify(evidence,null,2)+'\n');
await fs.writeFile(path.join(out,'index.html'),'<!doctype html><html><meta charset="utf-8"><title>GLM R14 author evidence</title><body style="background:#eeeaf2;font:16px Arial"><h1>GLM R14 author draft</h1><p>Exact R13 frozen before / current R14. HUM-R08-06 hair and cloth work; no formal score.</p><img style="max-width:100%" src="F1-before-after.png"><img style="max-width:100%" src="hair-before-after.png"><img style="max-width:100%" src="apron-before-after.png"><img style="max-width:100%" src="fixed-M2-before-after.png"></body></html>');
const unchanged=[];
for(const [file,hash]of inputs)unchanged.push({file:path.relative(root,file).replaceAll('\\','/'),sha256:hash,unchanged:sha(await read(file))===hash});
await fs.writeFile(path.join(out,'frozen-input-integrity.json'),JSON.stringify({reportUnchanged:sha(await read(path.join(prior,'review.json')))===sha(reportBytes),feedbackUnchanged:sha(await read(path.join(prior,'feedback.md')))===sha(feedbackBytes),browserLedgerUnchanged:sha(await read(path.join(prior,'browser/evidence.json')))===sha(proofBytes),frozenInputs:unchanged},null,2)+'\n');
console.log(JSON.stringify({round:'R14',changedStandardLayers:standardChanges.filter(v=>v.changed).map(v=>v.key),compatibilityChanges,mannequinPixelsIdentical:evidence.mannequinPixelsIdentical,recordedLayersVerified,unselectedNativeSourcesPreserved:ledger.every(v=>v.unselectedNativePreserved),frozenInputsUnchanged:unchanged.every(v=>v.unchanged),output:out}));

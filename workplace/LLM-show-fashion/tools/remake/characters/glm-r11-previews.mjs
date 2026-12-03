// R11 author handoff and visual regression only. Uses the signed R10 sample;
// does not sample, score, freeze, publish, or write outside the GLM workspace.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {wrap,strip,namespace} from '../../fashion-character.mjs';

const root=fileURLToPath(new URL('../../..',import.meta.url)),repo=path.dirname(root);
const runtime=path.join(root,'ai-workspace/runtime'),work=path.join(root,'ai-workspace/workspace/glm'),out=path.join(work,'r11');
const prior=path.join(root,'results/R10/glm'),round=path.join(runtime,'review-rounds/round-70');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const frozenFile=src=>path.join(runtime,src.slice(1));
const read=async f=>fs.readFile(f);
const reportBytes=await read(path.join(prior,'review.json')),report=JSON.parse(reportBytes);
const proofBytes=await read(path.join(prior,'browser/evidence.json')),proof=JSON.parse(proofBytes);
const catalog=JSON.parse(await read(path.join(round,'catalog.json')));
catalog.reviewSession=JSON.parse(await read(path.join(round,'session.json')));
const old=catalog.characters.find(c=>c.id==='glm');
if(sha(reportBytes)!=='4a7cbeb5f6dabf101f96c199e83cdcb752b11328f5d854acfb78a94c0130a6ea')throw Error('Expected signed R10 report hash mismatch');
const feedbackBytes=await read(path.join(prior,'feedback.md'));
if(sha(feedbackBytes)!=='acd0111bc718eb455b1b81710e926262c4bb938bcb3d77ba4005c4fbd30cb4dd')throw Error('Expected R10 feedback hash mismatch');
if(report.reportStatus!=='signed'||old.inputHash!==report.inputHash||proof.inputHash!==old.inputHash)throw Error('R10 signed input mismatch');
const browserInputs=[];
for(const board of report.evidence.boards){
 const hash=sha(await read(path.join(prior,board.file)));
 if(hash!==board.sha256)throw Error('R10 browser proof changed: '+board.file);
 browserInputs.push({file:'results/R10/glm/'+board.file,sha256:hash});
}
const {visualLayers}=await import(pathToFileURL(path.join(round,'review-model.mjs')));
const manifest=JSON.parse(await read(path.join(work,'compatibility/manifest.json'))),prefix='/__glm_r11__/';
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
  const markup=namespace(strip(bytes.toString()),'glm-r11-proof-'+i);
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
async function board(file,svgs,{scale=3,crop=null,labels=['R10 exact frozen','R11 author draft']}={}){
 const width=(crop?.width||140)*scale,height=(crop?.height||226)*scale,panels=[];
 for(const [i,svg]of svgs.entries()){
  let render=sharp(Buffer.from(svg),{density:72*scale});
  if(crop)render=render.extract(Object.fromEntries(Object.entries(crop).map(([k,v])=>[k,v*scale])));
  panels.push({input:title(labels[i],width),left:i*(width+12),top:0},{input:await render.png().toBuffer(),left:i*(width+12),top:34});
 }
 await sharp({create:{width:svgs.length*width+(svgs.length-1)*12,height:height+42,channels:4,background:'#f1edf5'}}).composite(panels).png().toFile(path.join(out,file));
}
const full=await pair('F1',proof.full.selection);
if(!process.argv.includes('--reuse-standard')){
await board('F1-before-after.png',full);
await board('book-contact-before-after.png',full,{scale:10,crop:{left:46,top:63,width:49,height:39}});
await board('normal-size-before-after.png',full,{scale:1});
await board('hair-before-after.png',full,{scale:7,crop:{left:39,top:24,width:62,height:74}});
await board('apron-before-after.png',full,{scale:5,crop:{left:26,top:98,width:56,height:115}});
await board('tail-before-after.png',full,{scale:6,crop:{left:95,top:125,width:45,height:91}});
await board('skirt-before-after.png',full,{scale:5,crop:{left:20,top:98,width:84,height:116}});
await board('cuffs-before-after.png',full,{scale:9,crop:{left:43,top:60,width:45,height:35}});
await board('hem-before-after.png',full,{scale:7,crop:{left:19,top:190,width:101,height:27}});
const naked=[(await read(frozenFile(old.mannequin))).toString(),(await read(path.join(work,'mannequin.svg'))).toString()];
await board('anatomy-before-after.png',naked);
await board('palm-before-after.png',naked,{scale:14,crop:{left:60,top:82,width:24,height:17}});
await board('shoulders-before-after.png',naked,{scale:10,crop:{left:48,top:54,width:44,height:26}});
}
if(process.argv.includes('--standard-only')){console.log('R11 standard before/after proof rendered; compatibility ledger awaits final full pass.');process.exit(0);}
for(const [i,entry]of (proof.priorRegression?.cases||[]).entries()){const views=await pair('prior-fixed-'+i,entry.selection);await board('prior-fixed-'+i+'-before-after.png',views,{scale:2});}

const beforeFull=await read(frozenFile(old.full)),afterFull=await read(path.join(work,'character.svg'));
inputs.set(frozenFile(old.full),sha(beforeFull));
await fs.writeFile(path.join(out,'frozen-character.svg'),beforeFull);
await fs.writeFile(path.join(out,'draft-character.svg'),afterFull);
const oldPixels=await sharp(beforeFull,{density:432}).ensureAlpha().raw().toBuffer();
const composedPixels=await sharp(Buffer.from(full[0]),{density:432}).ensureAlpha().raw().toBuffer();
const newPixels=await sharp(afterFull,{density:432}).ensureAlpha().raw().toBuffer();
const composedNewPixels=await sharp(Buffer.from(full[1]),{density:432}).ensureAlpha().raw().toBuffer();
const afterCompositePixelsMatchCurrentFull=newPixels.equals(composedNewPixels);
if(!afterCompositePixelsMatchCurrentFull)throw Error('R11 after proof differs from actual current full');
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
 fixed.push({caseId:c.caseId,file:'fixed-M'+(i+1)+'-before-after.png'});
}
const switches=[];
for(const [i,s]of proof.switches.filter(s=>s.step).entries()){
 const views=await pair('switch-'+i,s.selection);
 switches.push(views[1]);
}
await board('face-expression-contact.png',switches,{scale:5,crop:{left:44,top:48,width:53,height:55},labels:['F1','Native face','Face restored','Native expression','Expression restored']});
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
 if(sha(bytes)!==item.sha256)throw Error('Signed R10 layer mismatch: '+item.path);
 inputs.set(frozenFile(item.path),sha(bytes));recordedLayersVerified++;
}
const evidence={kind:'GLM R11 author handoff evidence, no formal scoring',findings:['GLM-R10-02','GLM-R10-01','HUM-R08-06'],
 prior:{report:'results/R10/glm/review.json',reportSha256:sha(reportBytes),feedbackSha256:sha(feedbackBytes),judge:report.judge,inputHash:report.inputHash,standardOutfitHash:report.standardOutfitHash,frozenFullSvgSha256:sha(beforeFull),seed:report.seed,browserInputs},
 beforeCompositePixelsMatchExactFrozenFull:oldPixels.equals(composedPixels),afterCompositePixelsMatchCurrentFull,fullSetPixelDifferenceBoundsInStageCoordinates:Object.fromEntries(Object.entries(delta).map(([k,v])=>[k,v/6])),
 change:{anatomy:'Thicker rounded standard palm heel, curved thumb-root pad and short shoulder/chest skin planes enter actual anatomy; registered contact fingertips, wrist endpoints, hand transform and joint positions retained.',hair:'Whole long-fall interior reflection bands replaced with five unequal rooted locks, tapered fibres, split/rejoining valleys and interrupted peaks inside exact source alpha/outer selectors; fringe unchanged.',cloth:'Book sleeve underside is locally widened around the fuller hand at the fixed cuff/wrist anchor, and gains short wrist-loaded cotton returns and a curved sewn lace row, replayed in the same foreground sleeve. Shared cuffs gain a second fine sewn lace tier in standard/twelve compatible targets. R10 apron/hem unchanged.',tail:'R10 tail retained unchanged; its cylindrical volume remains a future verification item.'},
 standardChanges,anatomyChanges,compatibilityChanges,compatibleAnatomyPreserved,mannequinPixelsIdentical:bareBefore.equals(bareAfter),recordedLayersVerified,
 fixedCases:fixed,compatibilityContactViews:contactPanels,authorCases:ledger,scoresGenerated:false,
 currentBrowserCapture:'Current PNG proof is directly inspected; formal browser freeze/review remains with root. Native-source study and current proof are in native-study and AUTHOR_HANDOFF.md.',
 remaining:['GLM-R10-01: tail cylindrical volume retained from R10 and remains open; original dense sleeve lace and side-return material need independent verification.','GLM-R10-02: palm heel/thumb-root and local shoulder/chest turns changed; wider pelvis/knee modelling and raised shoulder outer contour remain for independent verification.','HUM-R08-06: native rear cap, outermost loose strands, chest broad faces and black side curtains remain future checks; new hair/sleeve/cuff paint requires independent review.']};
await fs.writeFile(path.join(out,'author-evidence.json'),JSON.stringify(evidence,null,2)+'\n');
await fs.writeFile(path.join(out,'index.html'),'<!doctype html><html><meta charset="utf-8"><title>GLM R11 author evidence</title><body style="background:#eeeaf2;font:16px Arial"><h1>GLM R11 author draft</h1><p>Exact R10 frozen before / current R11. HUM-R08-06 hair and cloth work; no formal score.</p><img style="max-width:100%" src="F1-before-after.png"><img style="max-width:100%" src="hair-before-after.png"><img style="max-width:100%" src="apron-before-after.png"><img style="max-width:100%" src="fixed-M2-before-after.png"></body></html>');
const unchanged=[];
for(const [file,hash]of inputs)unchanged.push({file:path.relative(root,file).replaceAll('\\','/'),sha256:hash,unchanged:sha(await read(file))===hash});
await fs.writeFile(path.join(out,'frozen-input-integrity.json'),JSON.stringify({reportUnchanged:sha(await read(path.join(prior,'review.json')))===sha(reportBytes),feedbackUnchanged:sha(await read(path.join(prior,'feedback.md')))===sha(feedbackBytes),browserLedgerUnchanged:sha(await read(path.join(prior,'browser/evidence.json')))===sha(proofBytes),frozenInputs:unchanged},null,2)+'\n');
console.log(JSON.stringify({round:'R11',changedStandardLayers:standardChanges.filter(v=>v.changed).map(v=>v.key),compatibilityChanges,mannequinPixelsIdentical:evidence.mannequinPixelsIdentical,recordedLayersVerified,unselectedNativeSourcesPreserved:ledger.every(v=>v.unselectedNativePreserved),frozenInputsUnchanged:unchanged.every(v=>v.unchanged),output:out}));

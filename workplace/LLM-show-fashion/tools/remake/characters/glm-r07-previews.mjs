// R07 author handoff and visual regression only. Uses the signed R06 sample;
// does not sample, score, freeze, publish, or write outside the GLM workspace.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {wrap,strip,namespace} from '../../fashion-character.mjs';

const root=fileURLToPath(new URL('../../..',import.meta.url)),repo=path.dirname(root);
const runtime=path.join(root,'ai-workspace/runtime'),work=path.join(root,'ai-workspace/workspace/glm'),out=path.join(work,'r07');
const prior=path.join(root,'results/R06/glm'),round=path.join(runtime,'review-rounds/round-66');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const frozenFile=src=>path.join(runtime,src.slice(1));
const read=async f=>fs.readFile(f);
const reportBytes=await read(path.join(prior,'review.json')),report=JSON.parse(reportBytes);
const proofBytes=await read(path.join(prior,'browser/evidence.json')),proof=JSON.parse(proofBytes);
const catalog=JSON.parse(await read(path.join(round,'catalog.json')));
catalog.reviewSession=JSON.parse(await read(path.join(round,'session.json')));
const old=catalog.characters.find(c=>c.id==='glm');
if(report.reportStatus!=='signed'||old.inputHash!==report.inputHash||proof.inputHash!==old.inputHash)throw Error('R06 signed input mismatch');
const browserInputs=[];
for(const board of report.evidence.boards){
 const hash=sha(await read(path.join(prior,board.file)));
 if(hash!==board.sha256)throw Error('R06 browser proof changed: '+board.file);
 browserInputs.push({file:'results/R06/glm/'+board.file,sha256:hash});
}
const {visualLayers}=await import(pathToFileURL(path.join(round,'review-model.mjs')));
const manifest=JSON.parse(await read(path.join(work,'compatibility/manifest.json'))),prefix='/__glm_r07__/';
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
  const markup=namespace(strip(bytes.toString()),'glm-r07-proof-'+i);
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
async function board(file,svgs,{scale=3,crop=null,labels=['R06 exact frozen','R07 author draft']}={}){
 const width=(crop?.width||140)*scale,height=(crop?.height||226)*scale,panels=[];
 for(const [i,svg]of svgs.entries()){
  let render=sharp(Buffer.from(svg),{density:72*scale});
  if(crop)render=render.extract(Object.fromEntries(Object.entries(crop).map(([k,v])=>[k,v*scale])));
  panels.push({input:title(labels[i],width),left:i*(width+12),top:0},{input:await render.png().toBuffer(),left:i*(width+12),top:34});
 }
 await sharp({create:{width:svgs.length*width+(svgs.length-1)*12,height:height+42,channels:4,background:'#f1edf5'}}).composite(panels).png().toFile(path.join(out,file));
}
const full=await pair('F1',proof.full.selection);
await board('F1-before-after.png',full);
await board('book-contact-before-after.png',full,{scale:10,crop:{left:46,top:63,width:49,height:39}});
await board('normal-size-before-after.png',full,{scale:1});
const beforeFull=await read(frozenFile(old.full)),afterFull=await read(path.join(work,'character.svg'));
inputs.set(frozenFile(old.full),sha(beforeFull));
await fs.writeFile(path.join(out,'frozen-character.svg'),beforeFull);
await fs.writeFile(path.join(out,'draft-character.svg'),afterFull);
const oldPixels=await sharp(beforeFull,{density:432}).ensureAlpha().raw().toBuffer();
const composedPixels=await sharp(Buffer.from(full[0]),{density:432}).ensureAlpha().raw().toBuffer();
const newPixels=await sharp(afterFull,{density:432}).ensureAlpha().raw().toBuffer();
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
 if(sha(bytes)!==item.sha256)throw Error('Signed R06 layer mismatch: '+item.path);
 inputs.set(frozenFile(item.path),sha(bytes));recordedLayersVerified++;
}
const evidence={kind:'GLM R07 author handoff evidence after explicit release, no formal scoring',findings:['GLM-R06-01','GLM-R06-02','M2.FM5'],
 prior:{report:'results/R06/glm/review.json',reportSha256:sha(reportBytes),judge:report.judge,inputHash:report.inputHash,standardOutfitHash:report.standardOutfitHash,frozenFullSvgSha256:sha(beforeFull),seed:report.seed,browserInputs},
 beforeCompositePixelsMatchExactFrozenFull:oldPixels.equals(composedPixels),fullSetPixelDifferenceBoundsInStageCoordinates:Object.fromEntries(Object.entries(delta).map(([k,v])=>[k,v/6])),
 change:{component:'standard prop / clear-cover-z-emblem',bookLocalTranslation:[-3,-9],captionUsesSameTranslation:true,nativeCompatibleEmblemPlacement:'Retained at its frozen R06 position to avoid the native resting palm.',material:'Existing ivory Z and silver frame on unchanged charcoal leather; no new mark, texture, light or cover geometry.'},
 standardChanges,compatibilityChanges,mannequinPixelsIdentical:bareBefore.equals(bareAfter),recordedLayersVerified,
 fixedCases:fixed,compatibilityContactViews:contactPanels,authorCases:ledger,scoresGenerated:false,
 currentBrowserCapture:'Current PNG proof is directly inspected; formal browser freeze/review remains with root. Native-source study and combined held/current proof are in native-study and COMBINED_HANDOFF.md.',
 remaining:['GLM-R06-02 partially addressed: more dense original ornament and lower ruffle variation remain.','GLM-R06-03: tail volume and feather-like white tip.','GLM-R06-04: shoulder/palm volume and hair strand flow.']};
await fs.writeFile(path.join(out,'author-evidence.json'),JSON.stringify(evidence,null,2)+'\n');
const handoff=`# GLM Fashion R07 author handoff

Selected defects: **GLM-R06-01 and GLM-R06-02 (P1)** plus M2.FM5 from the signed R06 report by ${report.judge}. Read the full report and matching browser proof; board hashes match the signed report. Held work was unaccepted; the explicit team release authorizes this completed R07. See [combined native-informed handoff](COMBINED_HANDOFF.md).

Actual vector change: moved the **single existing** framed ivory Z and GLM Model caption by **(-3, -9) in book-local coordinates** in glm.mjs for the actual standard prop. Native compatible books explicitly retain their established emblem placement: moving it centrally would place it under a native resting palm. No display-only patch or duplicate emblem was added.

Material impact: retained the exposed ivory/silver Z over charcoal leather. Added folded cuff eyelet recesses and thread, short chest/waist forks, apron facing and restrained geometric stitching. Exact native cloth guides1001072-442,1031454-442 and1017290-421 were visually inspected; new curves remain inside GLM's own cut pieces. No native rose pattern or garment outline is transplanted.

Connectivity impact: no relocation of book, wrist, palm, thumb, fingers, cuff or sleeve. Standard and native target book transforms/masks/contact shadows remain unchanged. The prop-below-fingers order remains. Standard changed layers: ${standardChanges.filter(v=>v.changed).map(v=>v.key).join(', ')}. Compatible top/bottom paint changes use the same attachment cuts and bindings; native prop, body and bare hands stay unchanged. Standard fingers changes only replay the same cuff stitching. Hair, headwear, tail and shoes retain frozen bytes. Independent mannequin 3x RGBA pixels identical: ${bareBefore.equals(bareAfter)}.

Prior evidence: results/R06/glm/review.json; input ${report.inputHash}; standard-outfit registration ${report.standardOutfitHash}; actual frozen full SVG SHA-256 ${sha(beforeFull)}. Before art is read from that report's exact frozen round-66 assets. Composed before pixels match that full SVG: ${oldPixels.equals(composedPixels)}. Full-set change bounds at 6x: ${JSON.stringify(Object.fromEntries(Object.entries(delta).map(([k,v])=>[k,v/6])))} in 140x226 stage coordinates. No earlier result, score, report hash, shared catalog or runtime asset is written.

Proof: [full set](F1-before-after.png), [normal size](normal-size-before-after.png), [book/palm/cuff detail](book-contact-before-after.png), [face and expression sequence](face-expression-contact.png). Actual native-body-1/8/9 targets retain existing registrations in compatible-*-before-after.png. Fixed R06 M1/M3 are preserved; M2 now shows revised top/cuff paint with its original native sources. These are author regressions, not a new formal sample.

Validation: node tools/remake/build.mjs glm; node tools/remake/characters/glm-compatibility.mjs; role-only author proof generation. Build/export and hash evidence do not constitute independent visual acceptance. Formal freeze, locked sample and review remain with root/judge.

Current proof: before/after PNGs are directly inspected. The matching signed R06 browser proof was opened and hash-verified. Formal browser capture and review remain with root.

Remaining: GLM-R06-02 still has reduced ornament density and lower ruffle variation; GLM-R06-03 tail volume; GLM-R06-04 shoulder/palm and hair flow. No score assigned or predicted.
`;
await fs.writeFile(path.join(out,'AUTHOR_HANDOFF.md'),handoff);
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><title>GLM Fashion R07 author evidence</title><style>body{font:16px Arial;background:#f1edf5;color:#403748;margin:20px}img{display:block;max-width:100%;margin:16px 0 28px}.pair{display:flex;gap:22px}.pair img{width:420px;height:678px}p{max-width:1000px}</style><h1>GLM R07 / GLM-R06-01</h1><p>Exact frozen R06 before, current R07 draft after. Single existing Z moved onto the visible central cover; book, palm, cuff, adjacent layers and target registrations retained. Author evidence only; no formal score.</p><h2>Live vector full set</h2><div class="pair"><div>R06 exact frozen<img src="frozen-character.svg"></div><div>R07 current draft<img src="draft-character.svg"></div></div><h2>Book, cuff and hand detail</h2><img src="book-contact-before-after.png"><h2>Normal 140 × 226</h2><img src="normal-size-before-after.png"><h2>Actual native pose compatibility</h2>${contactPanels.map(p=>`<p>${p.pose}</p><img src="${p.file}">`).join('')}<h2>Fixed R06 sample regressions</h2>${fixed.map(p=>`<p>${p.caseId}</p><img src="${p.file}">`).join('')}<h2>Face / expression restoration</h2><img src="face-expression-contact.png"><p>Remaining: lace/skirt folds, tail volume, shoulder/palm and hair flow. Formal review remains independently locked.</p></html>`;
await fs.writeFile(path.join(out,'index.html'),html);
const unchanged=[];
for(const [file,hash]of inputs)unchanged.push({file:path.relative(root,file).replaceAll('\\','/'),sha256:hash,unchanged:sha(await read(file))===hash});
await fs.writeFile(path.join(out,'frozen-input-integrity.json'),JSON.stringify({reportUnchanged:sha(await read(path.join(prior,'review.json')))===sha(reportBytes),browserLedgerUnchanged:sha(await read(path.join(prior,'browser/evidence.json')))===sha(proofBytes),frozenInputs:unchanged},null,2)+'\n');
console.log(JSON.stringify({round:'R07',changedStandardLayers:standardChanges.filter(v=>v.changed).map(v=>v.key),compatibilityChanges,mannequinPixelsIdentical:evidence.mannequinPixelsIdentical,recordedLayersVerified,unselectedNativeSourcesPreserved:ledger.every(v=>v.unselectedNativePreserved),frozenInputsUnchanged:unchanged.every(v=>v.unchanged),output:out}));

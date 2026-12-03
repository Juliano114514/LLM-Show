// R07 author evidence only: replay the signed R06 layers, never redraw a sample
// or write a review, catalog, runtime asset or earlier result.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {order,strip,namespace,wrap} from '../../fashion-character.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const draft=path.join(root,'ai-workspace/workspace/gemini');
const out=path.join(draft,'studies/R07');
const runtime=path.join(root,'ai-workspace/runtime');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const json=async file=>JSON.parse(await fs.readFile(file,'utf8'));
const relative=file=>path.relative(root,file).replaceAll('\\','/');
const old=await json(path.join(out,'baseline.json'));
const frozen=path.join(root,old.frozen);
const reportFile=path.join(root,'results/R06/gemini/review.json');
const reportBytes=await fs.readFile(reportFile);
if(sha(reportBytes)!=='e695bcffd826514fe16c53c7057b5354ed6f8b1539b2278cd8179631db09f36d')throw new Error('Signed R06 report changed');
const report=JSON.parse(reportBytes);
const ledger=await json(path.join(root,'results/R06/gemini/browser/evidence.json'));
const catalog=await json(path.join(runtime,'review-rounds/round-66/catalog.json'));
const frozenRole=catalog.characters.find(c=>c.id==='gemini');
const manifest=await json(path.join(draft,'compatibility/manifest.json'));
if(manifest.sourceRound!==67||!manifest.validation.valid)throw new Error('Current R07 compatibility build required');
if(manifest.nativeHash!==report.nativeHash||catalog.nativeHash!==report.nativeHash)throw new Error('Native pool does not match the signed R06 baseline');
const audit={round:'R07',kind:'author diagnostic; not a formal sample or review',finding:'GEM-R06-02 / sleeves',signedReport:{path:relative(reportFile),sha256:sha(reportBytes),inputHash:report.inputHash,seed:report.seed,sampleSha256:report.sampleSha256},frames:[],nativeReferences:[],protectedFiles:[],changedFiles:[],layerComparison:{standard:{},compatibility:{}},inputValidation:{}};
// These cuff groups contain only paths (no nested groups). Check exact source
// geometry and paint, not just the separate skin/hand files.
function cuffMarkup(svg,name){
 const value=svg.match(new RegExp(`<g data-component="${name}"[^>]*>[\\s\\S]*?<\\/g>`))?.[0];
 if(!value)throw new Error('Missing protected cuff group: '+name);
 return value;
}
audit.protectedCuffs=[];
async function compareCuffs(beforeFile,afterFile,names,target){
 const before=(await fs.readFile(beforeFile)).toString(),after=(await fs.readFile(afterFile)).toString();
 for(const name of names){
  const a=cuffMarkup(before,name),b=cuffMarkup(after,name);
  if(a!==b)throw new Error('Wrist interface changed: '+target+'/'+name);
  audit.protectedCuffs.push({target,component:name,sha256:sha(b),unchanged:true});
 }
}
await compareCuffs(path.join(frozen,'parts/top.svg'),path.join(draft,'parts/top.svg'),['gemini-remake-cheek-wrist-return','gemini-remake-presenting-wrist-return'],'standard');
for(const [file,expected] of Object.entries(old.protectedFiles)){
 const actual=sha(await fs.readFile(path.join(root,file)));
 if(actual!==expected&&file==='ai-workspace/runtime/catalog.json'){
  audit.mutableLiveInputDrift={file,preHoldSha256:expected,currentSha256:actual,handling:'Read only; author replay uses immutable round-66 catalog and exact signed layer ledger. The role builder nativeHash and all non-top target layers are verified separately.'};
  continue;
 }
 if(actual!==expected)throw new Error('Protected input changed: '+file);
 audit.protectedFiles.push({file,sha256:actual});
}
for(const [file,expected] of Object.entries(old.files))if(sha(await fs.readFile(path.join(root,file)))!==expected)audit.changedFiles.push(file);
for(const name of await fs.readdir(path.join(root,'tools/remake/characters'))){
 const file='tools/remake/characters/'+name;
 if(name.startsWith('gemini')&&name.endsWith('.mjs')&&!old.files[file])audit.changedFiles.push(file);
}
for(const key of order){
 const before=await fs.readFile(path.join(frozen,'parts',key+'.svg'));
 const after=await fs.readFile(path.join(draft,'parts',key+'.svg'));
 audit.layerComparison.standard[key]={before:sha(before),after:sha(after),unchanged:sha(before)===sha(after)};
 if(sha(after)!==manifest.standardLayerHashes[key])throw new Error('Stale compatibility standard input: '+key);
 if(key!=='top'&&sha(before)!==sha(after))throw new Error('Unexpected change outside top: '+key);
}
for(const [name,expected] of Object.entries(manifest.codeHashes))if(sha(await fs.readFile(path.join(root,'tools/remake/characters',name)))!==expected)throw new Error('Stale generator input: '+name);
for(const [id,pose] of Object.entries(manifest.poses)){
 const changed=[];
 for(const [key,rel] of Object.entries(pose.layers)){
  const after=await fs.readFile(path.join(draft,'compatibility',rel));
  if(sha(after)!==pose.hashes[key].svgSha256)throw new Error('Stale layer hash: '+id+'/'+key);
  const before=await fs.readFile(path.join(runtime,'.'+frozenRole.compatibility.poses[id].layers[key]));
  if(sha(before)!==sha(after))changed.push(key);
 }
 if(changed.some(key=>key!=='top'))throw new Error('Unexpected compatible layer change: '+id);
 await compareCuffs(path.join(runtime,'.'+frozenRole.compatibility.poses[id].layers.top),path.join(draft,'compatibility',pose.layers.top),['gemini-remake-screenLeft-measured-wrist-return','gemini-remake-screenRight-measured-wrist-return'],id);
 audit.layerComparison.compatibility[id]={changedLayers:changed,targetGeometryHash:pose.targetGeometryHash,binding:pose.binding};
}
audit.inputValidation={standardLayerHashesMatched:true,generatorHashesMatched:true,compatibleLayerHashesMatched:12*order.length,compatibilityValid:true};

const title=(text,width)=>Buffer.from(`<svg width="${width}" height="34"><text x="10" y="23" fill="#493f56" font-size="14" font-family="Arial">${text}</text></svg>`);
async function sheet(name,columns){
 const width=columns.reduce((n,c)=>n+c.width,0),height=Math.max(...columns.map(c=>c.height))+40;
 let x=0;const pieces=[];
 for(const c of columns){pieces.push({input:title(c.label,c.width),left:x,top:0},{input:c.input,left:x,top:38});x+=c.width;}
 await sharp({create:{width,height,channels:4,background:'#f3eff6'}}).composite(pieces).png().toFile(path.join(out,name+'.png'));
}
const raster=(svg,density=216)=>sharp(Buffer.from(svg),{density}).flatten({background:'#f3eff6'}).png().toBuffer();
async function replay(layers,current){
 const parts=[],actualLayers=[];
 for(const entry of layers){
  const beforeFile=path.join(runtime,'.'+entry.path),beforeBytes=await fs.readFile(beforeFile);
  if(entry.sha256&&sha(beforeBytes)!==entry.sha256)throw new Error('Frozen evidence source hash mismatch: '+entry.path);
  const file=current&&entry.source==='ai'?
   path.join(draft,entry.pose&&entry.pose!=='standard'?'compatibility/'+entry.pose+'/parts':'parts',entry.slot+'.svg'):beforeFile;
  const bytes=await fs.readFile(file),inner=namespace(strip(bytes.toString()),'r07-evidence-'+entry.slot);
  parts.push(entry.transform?`<g transform="${entry.transform}">${inner}</g>`:inner);
  actualLayers.push({...entry,actualFile:relative(file),actualSha256:sha(bytes)});
 }
 return {svg:wrap(parts.join('')),actualLayers};
}
async function saveFrame(name,frame,description){
 const bytes=Buffer.from(frame.svg);
 await fs.writeFile(path.join(out,name+'.svg'),bytes);
 const image=await raster(frame.svg);
 await fs.writeFile(path.join(out,name+'.png'),image);
 audit.frames.push({name,description,svgSha256:sha(bytes),pngSha256:sha(image),layers:frame.actualLayers||null});
 return {input:image,label:description,width:420,height:678,svg:frame.svg};
}
async function pair(name,layers){
 const before=await replay(layers,false),after=await replay(layers,true);
 const a=await saveFrame(name+'-before',before,'R06 frozen / '+name);
 const b=await saveFrame(name+'-after',after,'R07 draft / '+name);
 await sheet(name+'-before-after',[a,b]);
 return [a,b];
}
const full=await pair('F1',ledger.full.layers);
// Keep byte-exact authored files too; the replay above verifies the actual
// formal compositor's layer order rather than relying only on these filenames.
for(const [dir,name] of [[frozen,'F1-authored-before'],[draft,'F1-authored-after']])await fs.copyFile(path.join(dir,'character.svg'),path.join(out,name+'.svg'));
const normal=[];
for(const c of full)normal.push({input:await raster(c.svg,72),label:c.label,width:160,height:226});
await sheet('normal-before-after',normal);
const m2=await pair('M2',ledger.cases[1].mixedLayers);
const nativeM2=await saveFrame('M2-native',await replay(ledger.cases[1].nativeLayers,false),'R06 native N2');
await sheet('M2-context',[nativeM2,...m2]);
for(const [name,columns] of [['F1',full],['M2',m2]]){
 const crops=[];
 for(const c of columns){
  const input=await sharp(Buffer.from(c.svg),{density:432}).extract({left:25*6,top:62*6,width:96*6,height:65*6}).flatten({background:'#f3eff6'}).png().toBuffer();
  crops.push({input,label:c.label+' / actual SVG 6x',width:576,height:390});
 }
 await sheet(name+'-sleeves-before-after',crops);
}
audit.fixedCaseReplay=[];
for(const i of [0,2]){
 const name=i===0?'M1':'M3',frames=await pair(name,ledger.cases[i].mixedLayers);
 const identical=sha(frames[0].input)===sha(frames[1].input);
 if(!identical)throw new Error('Previously confirmed fixed case changed: '+name);
 audit.fixedCaseReplay.push({name,caseId:ledger.cases[i].caseId,target:ledger.cases[i].mixed.__pose,pngIdentical:true});
}
for(const id of ['native-body-8','native-body-9']){
 const layers=order.map(key=>({slot:key,source:'ai',pose:id,path:frozenRole.compatibility.poses[id].layers[key],transform:null}));
 await pair(id,layers);
}
const bodyBefore=await fs.readFile(path.join(frozen,'mannequin.svg')),bodyAfter=await fs.readFile(path.join(draft,'mannequin.svg'));
if(sha(bodyBefore)!==sha(bodyAfter))throw new Error('Standard mannequin changed');
audit.mannequin={unchanged:true,sha256:sha(bodyAfter)};
await sheet('body-unchanged',[{input:await raster(bodyBefore.toString()),label:'R06 frozen mannequin',width:420,height:678},{input:await raster(bodyAfter.toString()),label:'R07 identical mannequin',width:420,height:678}]);
const switches=[];
for(const [i,step] of ledger.switches.slice(-5).entries()){
 const frame=await replay(step.layers,true);
 await fs.writeFile(path.join(out,'switch-'+i+'.svg'),frame.svg);
 const input=await sharp(Buffer.from(frame.svg),{density:216}).extract({left:30*3,top:10*3,width:90*3,height:83*3}).flatten({background:'#f3eff6'}).png().toBuffer();
 switches.push({input,label:['Standard','Native face','Restored face','Native features','Restored features'][i],width:270,height:249});
 audit.frames.push({name:'switch-'+i,kind:'static replay of signed switch state, not a new interactive test',sha256:sha(frame.svg),layers:frame.actualLayers});
}
await sheet('switch-state-regression',switches);

const nativeStudy=path.join(root,'ai-workspace/workspace/research/native-material-units');
const nativeColumns=[];
for(const [unit,crop] of [
 ['cloth-white-pressure-fork',{left:52,top:57,width:42,height:52}],
 ['cloth-black-pressure-return',{left:42,top:50,width:68,height:66}],
 ['cloth-red-sleeve-return',{left:38,top:55,width:70,height:72}]
]){
 const meta=await json(path.join(nativeStudy,'units',unit,'metadata.json'));
 const file=path.join(nativeStudy,'sources',meta.source.id,'original-frame.svg'),bytes=await fs.readFile(file);
 if(sha(bytes)!==meta.source.svgSha256)throw new Error('Native frame drift: '+unit);
 const input=await sharp(bytes,{density:432}).extract(Object.fromEntries(Object.entries(crop).map(([k,v])=>[k,v*6]))).flatten({background:'#f3eff6'}).png().toBuffer();
 nativeColumns.push({input,label:meta.source.id+' / original SVG 6x',width:crop.width*6,height:crop.height*6});
 audit.nativeReferences.push({unit,sourceId:meta.source.id,actualFrame:relative(file),frameSha256:sha(bytes),shape:meta.source.shapeId,pathIndex:meta.source.placedPathIndex,subpath:meta.source.subpathIndex,unitBounds:meta.nativeBounds,displayedStageCrop:crop,usage:'Visual reference for new R07 cloth geometry; existing native material borrowing remains separately recorded in analysis/compatibility provenance.',caution:unit==='cloth-red-sleeve-return'?'p52.s5 is a torso-side return in the source proof; the complete sleeves were visually examined separately in this full-frame crop. It is not claimed to be an elbow parcel.':null});
}
await sheet('native-material-reference',nativeColumns);
await sheet('native-informed-current',[nativeColumns[0],nativeColumns[1],{input:await sharp(Buffer.from(full[1].svg),{density:432}).extract({left:25*6,top:62*6,width:96*6,height:65*6}).flatten({background:'#f3eff6'}).png().toBuffer(),label:'R07 / own cloth contours and turns',width:576,height:390}]);
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(audit,null,2)+'\n');
const sourceFiles=audit.changedFiles.filter(p=>p.startsWith('tools/'));
const handoff=`# Gemini Fashion R07 author handoff

R07 author draft after explicit team release. No score, formal sample or acceptance is issued here. Selected P1 finding: **GEM-R06-02, sleeves**. The long waist drapes and skirt remainder of that finding are still open.

The held R07 files were treated as unaccepted work in progress. Their rounded drops, shorter linings and layered bands were checked again against the signed proof and retained. After release, short navy band-load returns were added using the observed native dark-cloth organization. Both the standard and compatibility builders were run again; earlier build state was not used as completion evidence. The older F1-preview/M2-preview files are retained as WIP, while the comparisons linked below show the combined current result.

## Signed baseline and fixed arrangement

- Signed report: results/R06/gemini/review.json; SHA-256 ${sha(reportBytes)}.
- Exact role freeze: ${old.frozen}. The pre-edit baseline matched its character, mannequin and all fourteen standard layer files.
- Primary regression: gemini--r66--pair-top_hands--n2, target native-body-5, actual top+hands substitution. The signed native layers, physical shoe transforms and ordering are replayed unchanged. M1 headwear/n3 and M3 shoes/n4 also replay their exact old layers. No new random sample was drawn.

## Concrete vector and material changes

- Standard cheek-side and presenting-side bell drops have shorter, rounded folded ends in their own shell/facing/hem paths, replacing the long leaf tips. The two pose-0 sleeves used by fixed M2 receive corresponding independently drafted curved returns.
- Each standard and compatible arm-family lining has an unequal pocket shadow, a short crest and a lower turned lip. These are actual closed vector paths clipped inside that sleeve's own facing. Broad old lining shading is reduced so these turns can describe the cloth volume.
- A thin lower binding strip sits inside the existing upper-arm ruffle. New band-load geometry adds a short navy return with an interrupted narrow ridge, distinct from the broader matte ivory lining. It follows each band-to-elbow axis without moving any joint.
- Native references visually confirmed: 1001072-442 shape0/p0.s13 (stage x73.15–79.49, y92.73–103.29), branching lower-front pressure folds; 1031454-442 shape0/p19.s0 (x58.1–90.2, y54.6–76.9), short chest return and narrow interrupted light; complete 1017384-448 sleeves in the x38–108, y55–127 crop, especially gathered sleeve-root and curved arm folds. Its p52.s5 reference unit is a torso-side fold, not an elbow parcel. Full source/region hashes are in evidence.json.
- R07 uses these as visual construction references; the new folds and contours are authored vectors. No new full native garment, skin parcel or hair is substituted. Existing native local pressure materials retain their separate provenance and clipping.
- Attachment observations from the complete native frames: 1031454-442 separates gathered neck binding, shoulder opening, fitted chest and compressed lower edge; 1017384-448 carries pressure direction from the upper sleeve into curved arm folds and a close wrist exit; 1001072-442 concentrates pale folds at the waist/front edge instead of treating the whole garment as a highlight strip. The R07 repair applies that local-load/return relationship only to the affected sleeves; Gemini's already confirmed neck, chest and waist interfaces remain in place.

## Connectivity and protected neighbors

- The standard cuff generator and its registrations are retained: cheek (48.25,66.6), angle -7; presenting (111.35,76.05), angle 49. Compatible cuffs still use the original measured handAttachment/contactBounds. Complete hand parcels, skin parts, shoulder/elbow anchors and shoe bindings are unchanged.
- All 26 cuff groups (two standard and two per compatible target) are byte-identical to their exact R06 SVG groups, including geometry, paint and transform. This is recorded separately from the protected anatomy/hand files.
- Standard top is the only changed visual layer. All thirteen neighboring standard layers and the complete mannequin remain byte-identical to R06. Across twelve compatible targets only top changes; anatomy, hands, feet/shoes, bottom, face, hair, ears, tail and effects remain the previous exact assets.
- Practical neck/chest/waist overlap is retained, including collar, chest inset, cross-sash, waist facing and chains. The added binding and load shadows belong to top and disappear with it; no support patch is placed on skin, head or a shared layer.

## Evidence and actual checks

- [Normal size before/after](normal-before-after.png), [F1 full](F1-before-after.png), [F1 sleeve detail](F1-sleeves-before-after.png), [fixed M2 context](M2-context.png), [M2 sleeve detail](M2-sleeves-before-after.png).
- [Native source detail](native-material-reference.png), [native-informed current cloth](native-informed-current.png), [M1 unchanged](M1-before-after.png), [M3 unchanged](M3-before-after.png), [pose-1 neighbor](native-body-8-before-after.png), [pose-3 neighbor](native-body-9-before-after.png), [identical mannequin](body-unchanged.png), [signed face/feature-state recomposition](switch-state-regression.png). The latter is static source replay, not a new interactive browser switching claim.
- Executed: node tools/remake/build.mjs gemini; node tools/remake/characters/gemini-compatibility.mjs; syntax checks on changed generators; manifest input/layer hash verification and frozen evidence-layer verification. All twelve compatibility targets validated; 168 compatible layer hashes match. No test code was added or run.
- Signed report/browser proof and the frozen round-66 catalog/session/renderer hashes still match the pre-edit baseline. The receipt added during the hold is preserved. The mutable live runtime catalog differs from the pre-hold hash; it was not written by this author. That drift is recorded in evidence.json, and these comparisons use the immutable round-66 catalog plus the exact signed layer ledger. The rebuilt role manifest still matches the signed native pool, and all non-top target layers are checked against the freeze.

## Current source files

${sourceFiles.map(p=>'- '+p).join('\n')}

Generated drafts remain in ai-workspace/workspace/gemini, with this handoff, exact SVG/PNG comparisons and source ledger in studies/R07. Earlier results and shared runtime/catalog/tooling are not written by these generators.

## Remaining issues for the independent judge

GEM-R06-01 (dense hair strokes and reduced outward curls), the long drape/skirt portion of GEM-R06-02, GEM-R06-03 (mouth and leg details), and GEM-R06-04 (skin-plane rhythm) are unchanged. Sleeve softness and the new material separation require current visual review; structural validation is not an art approval. Formal R07 freeze and sample stay with root/judge.
`;
await fs.writeFile(path.join(out,'author-handoff.md'),handoff);
const images=['normal-before-after','F1-before-after','F1-sleeves-before-after','M2-context','M2-sleeves-before-after','native-material-reference','native-informed-current','M1-before-after','M3-before-after','native-body-8-before-after','native-body-9-before-after','body-unchanged','switch-state-regression'];
await fs.writeFile(path.join(out,'index.html'),`<!doctype html><html lang="en"><meta charset="utf-8"><title>Gemini R07 author evidence</title><style>body{background:#eee9f2;color:#493f56;font:16px Arial;margin:24px}img{display:block;max-width:100%;margin:12px 0 32px}</style><h1>Gemini R07 author evidence</h1><p>Signed R06 fixed cases versus current R07 draft. Author evidence only; no score, freeze or new sample.</p><p><a href="author-handoff.md">R07 handoff</a> · <a href="evidence.json">Exact sources and hashes</a></p>${images.map(n=>`<h2>${n.replaceAll('-',' ')}</h2><img src="${n}.png" alt="${n}">`).join('')}</html>`);
console.log(JSON.stringify({output:relative(out),changedStandardLayers:Object.entries(audit.layerComparison.standard).filter(([,v])=>!v.unchanged).map(([k])=>k),compatibleTargets:Object.keys(audit.layerComparison.compatibility).length,unchangedFixedCases:audit.fixedCaseReplay,mannequinUnchanged:audit.mannequin.unchanged,protectedInputs:audit.protectedFiles.length,sourceFiles}));

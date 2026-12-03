// Role-local author evidence. Reads the independently frozen sample without changing it.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {strip,namespace,wrap,order} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const role=path.join(root,'ai-workspace/workspace/qwen'),out=path.join(role,'r12');
const runtime=path.join(root,'ai-workspace/runtime'),prior=path.join(root,'results/R11/qwen');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const json=async p=>JSON.parse(await fs.readFile(p,'utf8'));
const proof=await json(path.join(prior,'browser/evidence.json')),review=await json(path.join(prior,'review.json'));
const baseline=await json(path.join(out,'baseline.json'));
const reviewHash=sha(await fs.readFile(path.join(prior,'review.json')));
if(reviewHash!=='48415f348687ec37554dd6f84abc3e298ccf64d36ce6e23990750c1e40587cfd'||review.reportStatus!=='signed'||review.inputHash!==proof.inputHash)throw Error('Signed R11 baseline mismatch');
const report={purpose:'Qwen R12 author evidence. No scoring, formal freeze or replacement sample.',prior:{reportSha256:reviewHash,inputHash:proof.inputHash,seed:proof.seed,sessionHash:proof.sessionHash,sampleHash:proof.sampleHash},findingIds:review.findings.map(f=>f.id),protectedFiles:[],sourceHashes:{},changedLayers:[],unchangedLayers:[],anatomy:[],compatibleTargets:[],cases:[],switches:[]};
for(const [relative,expected] of Object.entries(baseline.protected)){
 if(sha(await fs.readFile(path.join(root,relative)))!==expected)throw Error('Protected result changed: '+relative);
 report.protectedFiles.push({file:relative,sha256:expected});
}
for(const b of review.evidence.boards)if(sha(await fs.readFile(path.join(prior,b.file)))!==b.sha256)throw Error('Signed board mismatch: '+b.file);
for(const name of ['qwen.mjs','qwen-hair.mjs','qwen-wide-costume.mjs','qwen-compatibility.mjs','qwen-r12-native-study.mjs','qwen-r12-evidence.mjs'])report.sourceHashes[name]=sha(await fs.readFile(new URL(name,import.meta.url)));
for(const key of order){
 const before=proof.full.layers.find(l=>l.slot===key),after=sha(await fs.readFile(path.join(role,'parts',key+'.svg')));
 report[before.sha256===after?'unchangedLayers':'changedLayers'].push(key);
}
for(const part of ['rear-leg','front-leg','torso','neck','left-arm','right-arm','hands']){
 const file='anatomy-parts/'+part+'.svg',hash=sha(await fs.readFile(path.join(role,file)));
 report.anatomy.push({part,sha256:hash,unchanged:hash===baseline.draftBefore[file]});
}
if(report.anatomy.some(x=>!x.unchanged))throw Error('Unexpected anatomy edit');
const manifest=await json(path.join(role,'compatibility/manifest.json'));
report.compatibilityValidation=manifest.validation;
if(!manifest.validation.valid)throw Error('Compatibility structure invalid');
const frozenRole=(await json(path.join(runtime,'review-rounds/round-71/catalog.json'))).characters.find(c=>c.id==='qwen');
for(const name of ['qwen.mjs','qwen-hair.mjs','qwen-wide-costume.mjs','qwen-compatibility.mjs'])if(manifest.codeHashes[name]!==report.sourceHashes[name])throw Error('Stale compatibility source: '+name);
for(const key of order)if(manifest.standardLayerHashes[key]!==sha(await fs.readFile(path.join(role,'parts',key+'.svg'))))throw Error('Stale standard/compatibility pair: '+key);
for(const c of proof.cases){
 if(manifest.poses[c.mixed.__pose].targetGeometryHash!==c.mixed.__targetGeometryHash)throw Error('Signed target geometry changed: '+c.caseId);
}
for(const [id,pose] of Object.entries(manifest.poses)){
 if(pose.targetGeometryHash!==frozenRole.compatibility.poses[id].targetGeometryHash)throw Error('Frozen target geometry changed: '+id);
 const changed=[];
 for(const [group,files] of [['layers',pose.layers],['anatomy',pose.anatomy]])for(const [key,file] of Object.entries(files)){
  const relative='compatibility/'+file,hash=sha(await fs.readFile(path.join(role,relative)));
  if(hash!==baseline.draftBefore[relative])changed.push(group+'.'+key);
 }
 if(changed.some(x=>!['layers.back-hair','layers.front-hair','layers.top','layers.bottom'].includes(x)))throw Error('Unexpected compatible layer change: '+id+': '+changed);
 report.compatibleTargets.push({pose:id,targetGeometryHash:pose.targetGeometryHash,changed});
}
const frozen=l=>path.resolve(runtime,'.'+l.path);
function active(l){
 if(l.source!=='ai')return frozen(l);
 const relative=l.path.split('/ai/qwen/')[1]?.replace(/^v-[^/]+\//,'');
 if(!relative||relative.includes('..'))throw Error('Unexpected role path');
 return path.join(role,relative);
}
async function assemble(layers,current){
 const ledger=[],markup=[];
 for(const [i,l] of layers.entries()){
  const file=current?active(l):frozen(l),bytes=await fs.readFile(file),hash=sha(bytes);
  if((!current||l.source!=='ai')&&hash!==l.sha256)throw Error('Frozen/native source mismatch: '+l.path);
  ledger.push({slot:l.slot,source:l.source,file:path.relative(root,file),sha256:hash,transform:l.transform});
  const inner=namespace(strip(bytes.toString()),'qw-r12-'+i);
  markup.push(l.transform?`<g transform="${l.transform}">${inner}</g>`:inner);
 }
 return {svg:wrap(markup.join('')),layers:ledger};
}
const label=(text,w=420)=>Buffer.from(`<svg width="${w}" height="32"><text x="${w/2}" y="22" text-anchor="middle" font-family="Arial" font-size="14" fill="#453c55">${text}</text></svg>`);
async function png(svg,density=216){return sharp(Buffer.from(svg),{density}).png().toBuffer();}
async function board(file,panels,w=420,h=678){
 const composite=[];
 for(const [i,p] of panels.entries()){
  const input=await sharp(p.image).resize(w,h,{fit:'contain',background:'#f1eef5'}).png().toBuffer();
  composite.push({input:label(p.label,w),left:i*w,top:0},{input,left:i*w,top:38});
 }
 await sharp({create:{width:panels.length*w,height:h+46,channels:4,background:'#f1eef5'}}).composite(composite).png().toFile(path.join(out,file));
}
async function crop(svg,roi,scale=6){
 const [x,y,w,h]=roi;
 return sharp(Buffer.from(svg),{density:72*scale}).extract({left:x*scale,top:y*scale,width:w*scale,height:h*scale}).png().toBuffer();
}
const regressionNames=['old-top','old-hair','old-headwear'];
const items=[...proof.cases.map((c,i)=>({name:'M'+(i+1),id:c.caseId,selection:c.mixed,layers:c.mixedLayers,native:c.nativeLayers})),{name:'F1',id:proof.full.caseId,selection:proof.full.selection,layers:proof.full.layers},{name:'standard-body',id:'R11-standard-body',layers:proof.standardBody.layers},...proof.priorRegression.cases.map((c,i)=>({name:regressionNames[i],id:c.caseId,selection:c.selection,layers:c.currentLayers})),{name:'shoulder-attachment',id:'F1 same-pose unobscured author diagnostic',layers:proof.full.layers.filter(l=>['body','top','face','features','hands'].includes(l.slot))}];
const saved={};
for(const item of items){
 const versions=[];
 for(const [name,current] of [['before',false],['after',true]]){
  const result=await assemble(item.layers,current),stem=item.name+'-'+name;
  await fs.writeFile(path.join(out,stem+'.svg'),result.svg);
  const image=await png(result.svg);await fs.writeFile(path.join(out,stem+'.png'),image);
  versions.push({...result,image});
 }
 saved[item.name]=versions;
 const panels=[];
 if(item.native)panels.push({label:'EXACT R11 NATIVE',image:await png((await assemble(item.native,false)).svg)});
 else if(item.name==='F1')panels.push({label:'EXACT FROZEN REFERENCE',image:await fs.readFile(path.resolve(runtime,'.'+proof.references.find(r=>r.kind==='illustration').url))});
 panels.push({label:'FROZEN R11 BEFORE',image:versions[0].image},{label:'CURRENT R12 AFTER',image:versions[1].image});
 await board(item.name+'-comparison.png',panels);
 const a=await sharp(versions[0].image).ensureAlpha().raw().toBuffer({resolveWithObject:true}),b=await sharp(versions[1].image).ensureAlpha().raw().toBuffer();
 let pixels=0,bounds={left:420,top:678,right:0,bottom:0};
 for(let y=0;y<a.info.height;y++)for(let x=0;x<a.info.width;x++){
  const i=(y*a.info.width+x)*4;
  if([0,1,2,3].some(c=>a.data[i+c]!==b[i+c])){pixels++;bounds.left=Math.min(bounds.left,x);bounds.top=Math.min(bounds.top,y);bounds.right=Math.max(bounds.right,x+1);bounds.bottom=Math.max(bounds.bottom,y+1);}
 }
 report.cases.push({name:item.name,priorCaseId:item.id,selection:item.selection||null,beforeSvgSha256:sha(versions[0].svg),afterSvgSha256:sha(versions[1].svg),differentPixels3x:pixels,differenceBoundsStage:pixels?Object.fromEntries(Object.entries(bounds).map(([k,v])=>[k,v/3])):null,beforeLayers:versions[0].layers,afterLayers:versions[1].layers});
}
const regions=[['hair','F1',[65,33,56,83]],['braid','F1',[77,48,19,69]],['shoulders','shoulder-attachment',[42,48,63,54]],['sleeve','F1',[29,66,28,81]],['skirt','F1',[37,89,64,111]],['waist','F1',[49,82,51,49]],['mixed-hair','old-hair',[50,19,73,106]],['mixed-sleeve','M1',[20,63,109,116]],['ivory-overlap','F1',[47,91,32,75]],['blue-tiers','F1',[73,125,39,68]]];
for(const [name,item,roi] of regions)await board(name+'-before-after.png',await Promise.all(saved[item].map(async(v,i)=>({label:i?'R12 CURRENT':'R11 FROZEN',image:await crop(v.svg,roi)}))),roi[2]*6,roi[3]*6);
await board('normal-size-1x-before-after.png',await Promise.all(['F1','M2','old-hair'].flatMap(name=>saved[name].map(async(v,i)=>({label:name+(i?' R12':' R11'),image:await png(v.svg,72)})))),140,226);
const switchPanels=[];
report.renderInspection='Offline author assembly of exact frozen and active SVG layers, not an independent browser acceptance.';
for(const [i,s] of proof.switches.filter(s=>s.step).entries()){
 const result=await assemble(s.layers,true),file='switch-'+i+'-after.svg';
 await fs.writeFile(path.join(out,file),result.svg);
 switchPanels.push({label:['AI FACE / EXPRESSION','NATIVE FACE ONLY','RESTORED AI FACE','NATIVE EXPRESSION ONLY','RESTORED AI EXPRESSION'][i],image:await crop(result.svg,[45,13,57,62])});
 report.switches.push({step:s.step,selection:s.selection,file,sha256:sha(result.svg),layers:result.layers});
}
await board('switch-restore-current.png',switchPanels,342,372);
const nativeStudy=await json(path.join(out,'native-study/sources.json'));
report.nativeSources=nativeStudy.sources;
report.newNativeBorrowing=[];
report.retainedNativeBorrowing=nativeStudy.retainedNativeBorrowing;
report.previouslyRetiredR10Patches=nativeStudy.previouslyRetiredR10Patches;
for(const n of report.nativeSources)if(sha(await fs.readFile(path.join(root,n.sourceFrame)))!==n.sourceFrameSha256)throw Error('Native reference changed');
report.prior.feedbackSha256=sha(await fs.readFile(path.join(prior,'feedback.md')));
if(report.prior.feedbackSha256!=='8c40bc2c13caaf7fd676ce94027ca174f092cb210aad73ddf7463ebd6a4920f1')throw Error('Written feedback changed');

// Reproduce the judge's exact layer lists, stage crop and SVG zoom. A row
// contains F1 / selected M2 / F1 hair-only; no layer is moved for diagnosis.
const signedSupplement=await json(path.join(prior,'browser/qwen-hair-supplement.json'));
const supplement={hair:{f1:signedSupplement.f1,m2:signedSupplement.currentRegressionLayers,filteredF1:signedSupplement.f1.filter(l=>['back-hair','front-hair'].includes(l.slot)),crop:signedSupplement.crop},shoulder:{filteredF1:signedSupplement.f1.filter(l=>['body','top','face','features'].includes(l.slot))}};
if(sha(await fs.readFile(path.join(prior,'browser/qwen-hair-supplement.json')))!==review.evidence.supplement.ledgerSha256)throw Error('Supplement ledger changed');
if(sha(await fs.readFile(path.join(prior,'browser/qwen-hair-supplement.png')))!==review.evidence.supplement.sha256)throw Error('Supplement image changed');
const roi=supplement.hair.crop,scale=12,cropW=roi[2]*scale,cropH=roi[3]*scale;
report.hairSupplement={stageCrop:roi,svgZoom:scale,columns:['F1','Old R10 M2 hair case on exact R11 layers - regression only','F1 front/back hair only'],rows:[]};
const tiles=[];
for(const [row,current] of [false,true].entries()){
 const panels=[];
 for(const [col,[name,layers]] of [['F1',supplement.hair.f1],['old-R10-hair-case',supplement.hair.m2],['hair-only',supplement.hair.filteredF1]].entries()){
  const result=await assemble(layers,current),stem='supplement-'+name+'-'+(current?'after':'before');
  await fs.writeFile(path.join(out,stem+'.svg'),result.svg);
  const buffer=await crop(result.svg,roi,scale);
  await fs.writeFile(path.join(out,stem+'-12x.png'),buffer);
  tiles.push({input:label((current?'R12 AFTER / ':'R11 FROZEN / ')+name,cropW),left:col*cropW,top:row*(cropH+38)},{input:buffer,left:col*cropW,top:row*(cropH+38)+38});
  panels.push({name,svg:stem+'.svg',sha256:sha(result.svg),layers:result.layers});
 }
 report.hairSupplement.rows.push({current,panels});
}
await sharp({create:{width:cropW*3,height:(cropH+38)*2,channels:4,background:'#ffffff'}}).composite(tiles).png().toFile(path.join(out,'qwen-hair-supplement-before-after.png'));

// Gold wraps must be byte-identical subtrees, not merely similar pictures.
function component(svg,name){
 const at=svg.indexOf(`data-component="${name}"`);if(at<0)throw Error('Missing protected component '+name);
 const start=svg.lastIndexOf('<g',at),open=svg.indexOf('>',at)+1;let depth=1;
 for(const m of svg.slice(open).matchAll(/<\/?g\b[^>]*>/g)){depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;if(!depth)return svg.slice(start,open+m.index+m[0].length);}
 throw Error('Unclosed protected component');
}
report.protectedGoldWraps=[];
for(const c of report.cases.filter(c=>['F1','M1','old-top'].includes(c.name))){
 const a=c.beforeLayers.find(l=>l.slot==='top'),b=c.afterLayers.find(l=>l.slot==='top');
 const before=await fs.readFile(path.join(root,a.file),'utf8'),after=await fs.readFile(path.join(root,b.file),'utf8');
 for(const side of ['screenLeft','screenRight']){
  const name='qwen-remake-r08-anatomical-upperarm-band-'+side;
  const x=sha(component(before,name)),y=sha(component(after,name));
  if(x!==y)throw Error('Approved gold wrap changed: '+c.name+'/'+side);
  report.protectedGoldWraps.push({case:c.name,side,sha256:x,unchanged:true});
 }
}
report.protectedHairHeadComponents=[];
for(const [slot,name] of [['back-hair','qwen-native-crown-root'],['front-hair','qwen-round5-flowing-character-swept-cap'],['front-hair','qwen-sculpt-braid-root']]){
 const layer=proof.full.layers.find(l=>l.slot===slot);
 const before=await fs.readFile(frozen(layer),'utf8'),after=await fs.readFile(active(layer),'utf8');
 const x=sha(component(before,name)),y=sha(component(after,name));
 if(x!==y)throw Error('Protected hair head registration changed: '+name);
 report.protectedHairHeadComponents.push({slot,component:name,sha256:x,unchanged:true});
}
for(const [name,layers] of [['F1',supplement.shoulder.filteredF1],['M1',proof.cases[0].mixedLayers.filter(l=>['body','top','face','features','hands'].includes(l.slot))]]){
 await board(name+'-shoulder-wrap-preservation.png',await Promise.all([false,true].map(async(current)=>({label:current?'R12 UNCHANGED WRAP / SHOULDER':'R11 APPROVED WRAP / SHOULDER',image:await crop((await assemble(layers,current)).svg,[35,48,70,24],12)}))),840,288);
}
report.artDirectionSha256=sha(await fs.readFile(path.join(root,'ai-workspace/state/fashion-art-direction.md')));
report.observations={
 hair:'QW-R11-01/HUM-R08-02/06: preserve the continuous R11 ear-rear roots and shell-only inset. Eight authored locks now pinch to narrow inner bends and swell at different heights; a smaller inner returning curl breaks the common S rhythm. Broad continuous reflection is subdued, replaced by local dark valleys and short narrow reflected peaks on the same lock tangent. Short fine fibres split/merge through individual turns rather than covering the whole mass with parallel long stripes. Braid overlap faces are darker, with selective edge light and altered exchange heights. Left native curl, crown/fringe, root and tie stay fixed. No new native geometry borrowing.',
 cloth:'QW-R11-01/HUM-R08-01/06: three curved pleat faces replace the previous two small return pockets. They begin at 12, 39 and 66 percent of each actual elbow-to-hem frame, change width from 8 to 6.4 to 4.8 stage units, and roll into short dark undersides with converging creases and narrow edge light. They are clipped to the unchanged falling sleeve outline. Approved metal wraps, cold shoulder, shoulder/elbow/cuff/hem anchors, bodice/waist seam and side-skirt tiers stay.',
 connectivity:'Back-hair owns the reshaped curl valleys/reflections, retaining original R11 root positions beneath the rear crown. Front-hair owns braid under-crossing planes. Top owns the pleat faces and contact shadows in each actual target elbow/hem frame. All shoulder, elbow, wrist, neck, chest and waist anchors/masks remain unchanged; shell-only hair masking remains unchanged. Gold wraps are byte-identical subtrees and cold shoulder openings remain. Fan/palm, bag chain/fingers, all seven anatomy parcels, shoes, skirt and outer cape files remain.',
 remaining:'Independent review must judge whether the less parallel curls have enough soft volume and reference identity; some narrow tendrils and the left retained native curls may still need grouping. Braid woven volume remains a future check. Upper shawl, embroidery, skirt bottom and quiet outer-cape fields remain simple. QW-R11-02 fan palm/forefoot thickness, shoulder/chest/hip skin planes and flower/bead ornament geometry are unchanged and unresolved. Hidden back surfaces, other wardrobe combinations and animation were not exhausted.',
 evidenceBoundary:'Exact frozen R11 M1 top/native7, M2 top+bottom/native3, M3 top+hands/native5, F1 and independent body. Signed R11 regression ledger reuses R10 top/hair/headwear cases with their actual R11 layers. The old hair case is causal author regression, never a replacement formal sample. The same three-column 12x reconstruction uses the signed supplemental layer lists and crop [78,38,62,72]. Offline SVG proof does not replace independent browser capture or scoring.'
};
report.authorInspection={signedBoards:['01-mix.png','02-identity.png','03-native-body.png','04-detail.png','05-switch.png','06-regression.png','07-material.png','qwen-hair-supplement.png'],nativeRegions:report.nativeSources.map(n=>({id:n.id,region:n.region})),noScores:true};
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(report,null,2)+'\n');
const images=['normal-size-1x-before-after.png','qwen-hair-supplement-before-after.png','F1-comparison.png','M2-comparison.png','M1-comparison.png','M3-comparison.png','native-study/native-examples.png','hair-before-after.png','braid-before-after.png','mixed-sleeve-before-after.png','sleeve-before-after.png','F1-shoulder-wrap-preservation.png','M1-shoulder-wrap-preservation.png','switch-restore-current.png','standard-body-comparison.png','old-top-comparison.png','old-headwear-comparison.png','old-hair-comparison.png'];
await fs.writeFile(path.join(out,'evidence.html'),'<!doctype html><meta charset="utf-8"><title>Qwen R12 author proof</title><style>body{font:15px Arial;background:#f1eef5;color:#403a50;margin:20px}img{display:block;max-width:100%;margin:12px 0 28px}</style><h1>Qwen R12 — unequal curl valleys and sleeve pleat faces</h1><p>Exact frozen R11 before; current R12 after. Same locked selections and target geometry. Author regression only; no score or formal sample.</p>'+images.map(f=>'<h2>'+f+'</h2><img src="'+f+'">').join(''));
const handoff=`# Qwen R12 author handoff

Only Qwen R12 after explicit team release. Complete signed R11 report, feedback, dimensions, cases, findings, actions and regression conditions were read; all seven signed browser boards plus the 12x supplement were visually inspected. Latest fashion-art-direction.md applies. No score or formal sample was authored.

## Frozen baseline and selected repair

Report SHA-256 ${reviewHash}; feedback SHA-256 ${report.prior.feedbackSha256}. Input ${proof.inputHash}; session ${proof.sessionHash}; sample ${proof.sampleHash}; seed ${proof.seed}. All fourteen active standard parts matched exact frozen R11 before editing. ${report.protectedFiles.length} R11 role files retain their SHA; baseline source snapshots and hashes are saved in baseline.json/before-*.mjs.

Selected P1 **QW-R11-01**, **HUM-R08-02/06**: retain the independently confirmed root repair and break up the remaining parallel S bands, equal braid depth and broad sleeve fields. **HUM-R08-01 resolved-observed** is protected: approved cold shoulder and gold wraps retained. **QW-R11-02** anatomy/ornament work remains explicitly unresolved.

## Actual vector changes and ownership

1. **back-hair**: ${report.observations.hair}
2. **front-hair**: revised crossing heights, darker local under-crossing faces and selective edge lights; crown/fringe, ear/jaw registration, root and tie remain. No new ornament.
3. **top**: ${report.observations.cloth}
4. **Material and attachments**: ${report.observations.connectivity}

Eight right locks are authored vector curves with continuous roots, not native rectangular fragments. R12 reshapes their width/turn rhythm and local light/shadow; the R11 repaired root positions and shell-only inset remain. No new native geometry was borrowed. The unchanged left 1014731-482 crop [0,38,65,48] keeps transform translate(54 45) rotate(12) scale(1.35 1.75) translate(-54 -38); older crown/fringe and clothing derivations remain disclosed. The two right rectangular native patches were retired in R11, not this round. No source asset was edited.

## Visually confirmed native examples

${report.nativeSources.map(n=>'- **'+n.id+'** / '+n.shape+' / p'+n.placedPath+'.s'+n.subpath+' / region '+JSON.stringify(n.region)+': '+n.observation+' Source SHA '+n.sourceFrameSha256+'.').join('\n')}

Original frames and crops were opened. Current signed native **1002062-482** wave valleys and **1026875-482** ponytail split/merge roots informed unequal widths and broken reflection; **1014731-482** supplied a fine curl-return comparison. **1001072-442** waist pressure forks, **1017384-448** original right sleeve elbow/wrist returns and **1031454-442** neck/chest contacts informed the curved sleeve facing and short cavity. Exact paths, regions and hashes are in [native-study/sources.json](native-study/sources.json). Only the retained left native crop is a transplant in the changed hair group; R12 right geometry is authored.

## Exact before/after and author regression

[Full index](evidence.html) · [Layer/source/hash ledger](evidence.json) · [Same 12x F1/old fixed hair case/hair-only crop](qwen-hair-supplement-before-after.png). Each column uses exact signed supplemental layer lists and stage [78,38,62,72], at 12x. The old R10 hair case replays exact R11 layers before and current R12 after; it is regression only, not this round formal M2. Each separate SVG and 12x PNG is retained. Normal-size/3x and 6x proof accompany it.

[F1](F1-comparison.png) · [M2 selected top+bottom](M2-comparison.png) · [M1 selected top](M1-comparison.png) · [M3 selected top+hands](M3-comparison.png) · [Sleeves](mixed-sleeve-before-after.png) · [Braid](braid-before-after.png) · [Approved wraps](F1-shoulder-wrap-preservation.png) · [Face/expression restores](switch-restore-current.png). Older fixed top/headwear/hair regressions are labeled separately; no new random formal selection.

Changed standard layers: ${report.changedLayers.join(', ')}. Byte-identical layers: ${report.unchangedLayers.join(', ')}. All seven anatomy parcels unchanged. All twelve target body hashes retain exact frozen R11 identities. Gold-wrap subtrees in F1, M1 and old top are byte-identical. Same shoulder, neck, chest, elbow, wrist, cuff/palm, waist and footwear connections remain. 3x changed-pixel counts only locate changes, never score them: ${report.cases.map(c=>c.name+'='+c.differentPixels3x).join('; ')}.

## Fresh validation and limits

Required node tools/remake/build.mjs qwen completed; existing role-only qwen-compatibility.mjs rebuilt all twelve targets. Manifest structural validity true; source and standard-part hash freshness checked. Frozen results, all signed boards and supplemental evidence hashes checked. Syntax checked. No tests added or run. Offline SVG author proof is not a live browser or independent acceptance claim.

Remaining: ${report.observations.remaining} Formal freeze, independent sample, browser acceptance and scoring remain with root/judge. Findings are not self-closed.

Modified source scope: qwen-hair.mjs, qwen-wide-costume.mjs, qwen-compatibility.mjs; added qwen-r12-native-study.mjs and qwen-r12-evidence.mjs. qwen.mjs remains byte-identical. Generated files only under ai-workspace/workspace/qwen. No prior result, shared runtime/catalog/tooling or other role was written.
`;
await fs.writeFile(path.join(out,'AUTHOR_HANDOFF.md'),handoff);
console.log(JSON.stringify({changed:report.changedLayers,unchanged:report.unchangedLayers,anatomyUnchanged:report.anatomy.length,targets:report.compatibleTargets.length,goldWraps:report.protectedGoldWraps.length,protectedFiles:report.protectedFiles.length,cases:report.cases.map(c=>({name:c.name,pixels:c.differentPixels3x}))}));

// Role-local author evidence. Reads the independently frozen sample without changing it.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {strip,namespace,wrap,order} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const role=path.join(root,'ai-workspace/workspace/qwen'),out=path.join(role,'r10');
const runtime=path.join(root,'ai-workspace/runtime'),prior=path.join(root,'results/R09/qwen');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const json=async p=>JSON.parse(await fs.readFile(p,'utf8'));
const proof=await json(path.join(prior,'browser/evidence.json')),review=await json(path.join(prior,'review.json'));
const baseline=await json(path.join(out,'baseline.json'));
const reviewHash=sha(await fs.readFile(path.join(prior,'review.json')));
if(reviewHash!=='ad6e417a421f2f71167d4bd414b2ef12b4b657f698046c03a38df427482f718a'||review.reportStatus!=='signed'||review.inputHash!==proof.inputHash)throw Error('Signed R09 baseline mismatch');
const report={purpose:'Qwen R10 author evidence. No scoring, formal freeze or replacement sample.',prior:{reportSha256:reviewHash,inputHash:proof.inputHash,seed:proof.seed,sessionHash:proof.sessionHash,sampleHash:proof.sampleHash},findingIds:review.findings.map(f=>f.id),protectedFiles:[],sourceHashes:{},changedLayers:[],unchangedLayers:[],anatomy:[],compatibleTargets:[],cases:[],switches:[]};
for(const [relative,expected] of Object.entries(baseline.protected)){
 if(sha(await fs.readFile(path.join(root,relative)))!==expected)throw Error('Protected result changed: '+relative);
 report.protectedFiles.push({file:relative,sha256:expected});
}
for(const b of review.evidence.boards)if(sha(await fs.readFile(path.join(prior,b.file)))!==b.sha256)throw Error('Signed board mismatch: '+b.file);
for(const name of ['qwen.mjs','qwen-hair.mjs','qwen-wide-costume.mjs','qwen-compatibility.mjs','qwen-r10-native-study.mjs','qwen-r10-evidence.mjs'])report.sourceHashes[name]=sha(await fs.readFile(new URL(name,import.meta.url)));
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
const frozenRole=(await json(path.join(runtime,'review-rounds/round-69/catalog.json'))).characters.find(c=>c.id==='qwen');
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
  const inner=namespace(strip(bytes.toString()),'qw-r10-'+i);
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
const oldBottom=proof.priorRegression.cases.find(c=>c.caseId==='qwen--r68--bottom--n2');
const oldTop=proof.priorRegression.cases.find(c=>c.caseId==='qwen--r68--pair-top_hands--n5');
const hairPrior=(await json(path.join(root,'results/R08/qwen/browser/evidence.json'))).priorRegression.cases.find(c=>c.caseId==='qwen--r67--pair-back-hair_front-hair--n4');
const oldHairLayers=[];
for(const l of hairPrior.currentLayers){
 if(l.source!=='ai'){oldHairLayers.push(l);continue;}
 const file=frozenRole.compatibility.poses[hairPrior.selection.__pose].layers[l.slot];
 oldHairLayers.push({...l,path:file,sha256:sha(await fs.readFile(path.resolve(runtime,'.'+file)))});
}
const items=[...proof.cases.map((c,i)=>({name:'M'+(i+1),id:c.caseId,selection:c.mixed,layers:c.mixedLayers,native:c.nativeLayers})),{name:'F1',id:proof.full.caseId,selection:proof.full.selection,layers:proof.full.layers},{name:'standard-body',id:'R09-standard-body',layers:proof.standardBody.layers},{name:'old-hair',id:hairPrior.caseId+' on exact R09 frozen AI',selection:hairPrior.selection,layers:oldHairLayers},{name:'old-bottom',id:oldBottom.caseId,selection:oldBottom.selection,layers:oldBottom.currentLayers},{name:'old-top',id:oldTop.caseId,selection:oldTop.selection,layers:oldTop.currentLayers},{name:'shoulder-attachment',id:'F1 same-pose unobscured author diagnostic',layers:proof.full.layers.filter(l=>['body','top','face','features','hands'].includes(l.slot))}];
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
 if(item.native)panels.push({label:'EXACT R09 NATIVE',image:await png((await assemble(item.native,false)).svg)});
 else if(item.name==='F1')panels.push({label:'EXACT FROZEN REFERENCE',image:await fs.readFile(path.resolve(runtime,'.'+proof.references.find(r=>r.kind==='illustration').url))});
 panels.push({label:'FROZEN R09 BEFORE',image:versions[0].image},{label:'CURRENT R10 AFTER',image:versions[1].image});
 await board(item.name+'-comparison.png',panels);
 const a=await sharp(versions[0].image).ensureAlpha().raw().toBuffer({resolveWithObject:true}),b=await sharp(versions[1].image).ensureAlpha().raw().toBuffer();
 let pixels=0,bounds={left:420,top:678,right:0,bottom:0};
 for(let y=0;y<a.info.height;y++)for(let x=0;x<a.info.width;x++){
  const i=(y*a.info.width+x)*4;
  if([0,1,2,3].some(c=>a.data[i+c]!==b[i+c])){pixels++;bounds.left=Math.min(bounds.left,x);bounds.top=Math.min(bounds.top,y);bounds.right=Math.max(bounds.right,x+1);bounds.bottom=Math.max(bounds.bottom,y+1);}
 }
 report.cases.push({name:item.name,priorCaseId:item.id,selection:item.selection||null,beforeSvgSha256:sha(versions[0].svg),afterSvgSha256:sha(versions[1].svg),differentPixels3x:pixels,differenceBoundsStage:pixels?Object.fromEntries(Object.entries(bounds).map(([k,v])=>[k,v/3])):null,beforeLayers:versions[0].layers,afterLayers:versions[1].layers});
}
const regions=[['hair','F1',[65,33,56,83]],['braid','F1',[77,48,19,69]],['shoulders','shoulder-attachment',[42,48,63,54]],['sleeve','F1',[29,66,28,81]],['skirt','F1',[37,89,64,111]],['waist','F1',[49,82,51,49]],['mixed-hair','old-hair',[50,19,73,106]],['mixed-sleeve','M2',[20,63,109,116]],['ivory-overlap','F1',[47,91,32,75]],['blue-tiers','F1',[73,125,39,68]]];
for(const [name,item,roi] of regions)await board(name+'-before-after.png',await Promise.all(saved[item].map(async(v,i)=>({label:i?'R10 CURRENT':'R09 FROZEN',image:await crop(v.svg,roi)}))),roi[2]*6,roi[3]*6);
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
report.nativeSources=nativeStudy.sources;report.newNativeBorrowing=nativeStudy.newNativeBorrowing;
for(const b of report.newNativeBorrowing)if(sha(await fs.readFile(path.join(root,b.rawSvg)))!==b.rawSvgSha256)throw Error('Borrowed native source changed: '+b.id);
for(const n of report.nativeSources)if(sha(await fs.readFile(path.join(root,n.sourceFrame)))!==n.sourceFrameSha256)throw Error('Native reference changed');
for(const [file,nativeId,item,roi] of [['native-informed-hair.png','1014731-482','F1',[65,33,56,83]],['native-informed-cloth.png','1015358-421','F1',[37,89,64,111]]]){
 await board(file,[{label:'NATIVE '+nativeId+' / exact region',image:await fs.readFile(path.join(out,'native-study',nativeId+'-region-6x.png'))},...await Promise.all(saved[item].map(async(v,i)=>({label:i?'R10 CURRENT':'R09 FROZEN',image:await crop(v.svg,roi)})))],420,600);
}
report.prior.feedbackSha256=sha(await fs.readFile(path.join(prior,'feedback.md')));
if(report.prior.feedbackSha256!=='514863cd93f126a9dfb62d4f125376c7986a03f3d0cba1dc373ebc19370c5695')throw Error('Written feedback changed');
report.observations={
 hair:'HUM-R08-02/06: the dominant generated tube bundle is replaced by disclosed native-derived 1014731-482 left/right curl groups and a 1012245-482 outer cascade. Exact vector curl contours, internal dark valleys, gradients and unequal fibres are recolored blue-purple and positioned with explicit clips/transforms. Two authored deep curls preserve the envelope; two short root locks join the retained crown. Braid intervals now use eleven unequal exchanges with fewer grouped fibres and darker under-crossing valleys.',
 cloth:'QW-R09-01 and HUM-R08-01/06: cream front has a distinct waist-fed overlap with an oblique returned cut edge and cast shadow. Two new blue tier faces below the existing upper leaf each have their own contour, material gradient, short valley, underside shadow and curved fine gold seam. Older full-length blue bars are replaced by unequal pressure/return faces. Sleeve hanging flaps have a curved sewn face, thicker dark underside and narrow returned rim. Gold arm-band walls are deeper and their placement moves from 9 to 10.5 stage units along the unchanged shoulder-elbow axis.',
 materials:'Native fine curl paint is actual vector geometry, not a raster or page-wide texture. The new cream lap separates soft pressure planes from its physical edge; blue tier faces use more compact light peaks and separate lower dark returns. Gold seams follow cut curves. Sleeve flap edge light is narrower than its dark underside. New source borrowing is restricted to back-hair and fully disclosed.',
 connectivity:'The forehead/crown, braid root/tie, face, ears/jaw, hat and neck remain registered. The Qwen compatibility back-hair mask retains its upper head inset, but now opens fully below y47 instead of sloping across the shoulders: an author regression exposed a clipped outward curl, and this role-only mask repair keeps its complete return. Cold-shoulder anatomy remains unchanged; bands are clipped by the actual unchanged arm mask. White bodice neck/chest boundary, shoulder/elbow/wrist anchors, cuff/palm parcels, waist endpoints/sash, skirt outer silhouette, petticoat and shoes remain. New overlap shadows are owned by their clothing layer. Fan grip/pivot, bag chain/fingers, shoes and all seven bare anatomy parcels are unchanged.',
 remaining:'Native-derived curls, their scale/projection and outer fine tips need independent normal-size/6x review; no claim that the hair finding is closed. Braid still needs reference-level woven volume judgment. Upper blue leaf, outer cape and quiet cloth areas still need richer physical folding/embroidery verification. Ring wrap and sleeve-root thickness remain judge checks. QW-R09-02 bare fan palm, shoulder/chest/hip skin planes, free forefoot thickness and flower/bead ornaments remain unchanged. Hidden back surfaces, other combinations and animation were not exhausted.',
 evidenceBoundary:'Exact R09 M1/M2/M3 and standard F1 are reused, with unchanged selection/transform/target hashes. Older R08 top/bottom cases are reused from the R09 regression ledger. The older fixed hair pair uses its original native selection with exact R09 frozen AI paths, clearly labeled author regression. Face/expression states and restores are assembled from signed layer lists. Offline author evidence does not replace formal browser acceptance.'
};
report.artDirectionSha256=sha(await fs.readFile(path.join(root,'ai-workspace/state/fashion-art-direction.md')));
report.authorInspection={signedBoards:['01-mix.png','02-identity.png','03-native-body.png','04-detail.png','05-switch.png','06-regression.png','07-material.png'],nativeRegions:report.nativeSources.map(n=>({id:n.id,region:n.region})),noScores:true};
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(report,null,2)+'\n');
const images=['native-study/native-examples.png','native-informed-hair.png','native-informed-cloth.png',...regions.map(r=>r[0]+'-before-after.png'),'switch-restore-current.png',...items.map(i=>i.name+'-comparison.png')];
await fs.writeFile(path.join(out,'evidence.html'),'<!doctype html><meta charset="utf-8"><title>Qwen R10 author proof</title><style>body{font:15px Arial;background:#f1eef5;color:#403a50;margin:20px}img{display:block;max-width:100%;margin:12px 0 28px}</style><h1>Qwen R10 — native-derived curls and separate cloth faces</h1><p>Exact frozen R09 before; current R10 after. Same locked selections and target geometry. Native vector borrowing is explicitly disclosed in the handoff/source ledger. Author evidence only; no score or formal sample.</p>'+images.map(f=>'<h2>'+f+'</h2><img src="'+f+'">').join(''));
const handoff=`# Qwen R10 author handoff

## Baseline, critique and scope

Only R10 Qwen after explicit team release. Complete signed R09 report and written feedback, all dimensions/cases/actions/regressions and HUM priorities were read. Matching signed browser boards 01–07 were opened directly. Current art direction and existing Fashion/native-source rules apply. No scoring or formal sample is produced by the author.

R09 review SHA-256 ${reviewHash}; feedback SHA-256 ${report.prior.feedbackSha256}. Frozen input ${proof.inputHash}; seed ${proof.seed}; session ${proof.sessionHash}. All ${report.protectedFiles.length} protected R09 role files, including the signed report, written feedback, receipt and browser proof, retain their exact hashes. All fourteen active standard layers matched the exact frozen R09 at baseline; source snapshots are retained in r10/before-*.mjs.

Selected P1 repairs: **QW-R09-01; HUM-R08-01, HUM-R08-02 and HUM-R08-06**. Prior short-line changes did not resolve the dominant broad surfaces. This round changes the visible curl construction and cloth layering, while leaving QW-R09-02 bare anatomy/ornament work explicitly unresolved.

## Concrete changes and material ownership

1. **back-hair — actual native-derived curl geometry:** ${report.observations.hair} The fixed older hair-pair render exposed the previous sloping compatibility mask cutting a new shoulder curl. Its upper head inset remains; below y47 the role-only mask now opens to retain the complete outward curl. The targets and head registration do not move.
2. **front-hair — braid:** eleven unequal crossing exchanges replace the previous twelve; longer/shorter intervals alternate without equal spacing, under-crossing valleys are darker and fine fibres remain tied to each diagonal ribbon. Crown/fringe, root and tie geometry remain.
3. **bottom — physical overlaps:** the cream upper face starts beneath the same sash and ends with an oblique returned edge and contact shadow. Two curved blue tier faces descend below the retained R07 upper leaf. Each has a separate material gradient, compressive dark valley, narrow returned rim and fine curved seam pattern. The continuous main skirt and petticoat remain beneath them, with the established outer skirt contour and shoe reveal. The former all-length blue highlights are removed/replaced in the affected face.
4. **top — sleeves and bands:** each hanging flap follows its actual elbow-to-hem frame, with separate turned face, dark thick edge and narrow reflected rim after the lining paint. No root/cuff/hem-tip anchor is moved. Arm-band front walls are deeper; placement shifts 1.5 stage units along the unchanged upper-arm axis so the wall sits farther on the sleeve/arm. The unchanged actual arm mask limits coverage; the confirmed cold-shoulder opening is preserved.
5. **Material/connectivity:** ${report.observations.materials} ${report.observations.connectivity}

## Native sources and exact new derivation

The following regions were inspected as original vector renders and/or direct six-times crops. The source ledger records complete paths, hashes and region coordinates. Native 1014731/1026875 establish curl return versus long split/merge strands. Native 1001072 establishes white pressure forks; 1017384 the sleeve underside; 1031454 neck/chest contact; 1015358 short black skirt valleys. R09 material board sources, including 1012245 curl and 1017387 ear-side tips, were also inspected.

${report.nativeSources.map(n=>'- '+n.id+' / '+n.shape+' / placed path '+n.placedPath+' subpath '+n.subpath+' / stage ROI '+JSON.stringify(n.region)+': '+n.observation+' SHA-256 '+n.sourceFrameSha256+'.').join('\n')}

**New R10 borrowing is real native vector geometry, not merely visual inspiration.** It affects back-hair only. Native crop boundaries sit below the retained crown/under authored root bridges; curl contours, internal shade and fibre paint are retained and palette-mapped. Nonuniform scale and rotations are deliberate author adaptations and require review at normal size. Two authored deeper curls retain the previous envelope. Previously documented crown/fringe and cloth-mother derivations remain.

${report.newNativeBorrowing.map(b=>'- '+b.id+' raw SVG '+b.rawSvg+'; SHA-256 '+b.rawSvgSha256+'; source clips '+JSON.stringify(b.regions)+'; exact transforms '+JSON.stringify(b.transforms)+'. '+b.ownership).join('\n')}

[Source ledger and newNativeBorrowing](native-study/sources.json). Original raw SVG copies, native colors and unmodified region renders are saved beside it; no source asset was edited.

## Current exact before / after proof

- [Full visual index](evidence.html), [complete layer/source/hash ledger](evidence.json).
- [R09 frozen F1 / current R10 / reference](F1-comparison.png), [hair](hair-before-after.png), [braid](braid-before-after.png), [older fixed hair pair using R09 AI](old-hair-comparison.png).
- [Native-informed cloth](native-informed-cloth.png), [cream overlap](ivory-overlap-before-after.png), [blue tiers](blue-tiers-before-after.png), [skirt](skirt-before-after.png), [sleeve](sleeve-before-after.png), [same-pose shoulder exposure](shoulders-before-after.png), [waist](waist-before-after.png).
- Locked R09 [M1 shoes](M1-comparison.png), [M2 top+hands](M2-comparison.png), [M3 bottom](M3-comparison.png); older [top+hands](old-top-comparison.png) and [bottom](old-bottom-comparison.png) regressions. No random redraw or formal sample change.
- [Five independently assembled face/expression states and restores](switch-restore-current.png), [unchanged standard bare body](standard-body-comparison.png).
- Each before/after SVG is saved. Frozen/native source hashes and actual source transformations are validated. Pixel differences at 3x: ${report.cases.map(c=>c.name+'='+c.differentPixels3x).join('; ')}. Counts only locate changes; they are not scores.

## Protected neighbors and fresh validation

Changed standard layers: **${report.changedLayers.join(', ')}**. Byte-identical standard layers: **${report.unchangedLayers.join(', ')}**. All seven anatomy parcels remain byte-identical. Target body geometry hashes match all twelve R09 frozen targets; compatible changes are limited to hair/top/bottom. Face, expression, neck/torso/limbs, hands, fan, bag, shoes and their bindings retain source identity/registration.

Fresh **node tools/remake/build.mjs qwen** rendered the standard draft. Existing **node tools/remake/characters/qwen-compatibility.mjs** rendered all twelve targets; structural validation ${manifest.validation.valid}. Manifest generator hashes match current source and its standard part hashes match the fresh standard output. Syntax and frozen/native source guards were run. No tests were added or run. Direct normal/close-up renders were inspected; offline proof is not an interactive browser or independent art acceptance claim.

## Remaining issues for independent verification

${report.observations.remaining}

Formal freeze, sample locking, browser proof acceptance and all scoring remain with root and the independent judge. R10 does not claim the previous findings closed or infer score changes from build success.

Changed sources: tools/remake/characters/qwen.mjs, qwen-hair.mjs, qwen-wide-costume.mjs, qwen-compatibility.mjs; added author-only qwen-r10-native-study.mjs and qwen-r10-evidence.mjs. All generated files remain under ai-workspace/workspace/qwen: standard draft, role-only compatibility, baseline snapshots, R10 evidence and this handoff. No shared catalog/runtime/tooling, earlier result or other role was written.
`;
await fs.writeFile(path.join(out,'AUTHOR_HANDOFF.md'),handoff);
console.log(JSON.stringify({changedLayers:report.changedLayers,anatomyUnchanged:report.anatomy.every(x=>x.unchanged),targets:report.compatibleTargets.length,validation:manifest.validation.valid,protected:report.protectedFiles.length,newNativeSources:report.newNativeBorrowing.map(b=>b.id),cases:report.cases.map(c=>[c.name,c.differentPixels3x])}));

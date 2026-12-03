// Role-local author evidence. Reads the independently frozen sample without changing it.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {strip,namespace,wrap,order} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const role=path.join(root,'ai-workspace/workspace/qwen'),out=path.join(role,'r11');
const runtime=path.join(root,'ai-workspace/runtime'),prior=path.join(root,'results/R10/qwen');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const json=async p=>JSON.parse(await fs.readFile(p,'utf8'));
const proof=await json(path.join(prior,'browser/evidence.json')),review=await json(path.join(prior,'review.json'));
const baseline=await json(path.join(out,'baseline.json'));
const reviewHash=sha(await fs.readFile(path.join(prior,'review.json')));
if(reviewHash!=='336c23c0361dacb0321665775680ee4bff14c5304dfc774972aadeca562a8302'||review.reportStatus!=='signed'||review.inputHash!==proof.inputHash)throw Error('Signed R10 baseline mismatch');
const report={purpose:'Qwen R11 author evidence. No scoring, formal freeze or replacement sample.',prior:{reportSha256:reviewHash,inputHash:proof.inputHash,seed:proof.seed,sessionHash:proof.sessionHash,sampleHash:proof.sampleHash},findingIds:review.findings.map(f=>f.id),protectedFiles:[],sourceHashes:{},changedLayers:[],unchangedLayers:[],anatomy:[],compatibleTargets:[],cases:[],switches:[]};
for(const [relative,expected] of Object.entries(baseline.protected)){
 if(sha(await fs.readFile(path.join(root,relative)))!==expected)throw Error('Protected result changed: '+relative);
 report.protectedFiles.push({file:relative,sha256:expected});
}
for(const b of review.evidence.boards)if(sha(await fs.readFile(path.join(prior,b.file)))!==b.sha256)throw Error('Signed board mismatch: '+b.file);
for(const name of ['qwen.mjs','qwen-hair.mjs','qwen-wide-costume.mjs','qwen-compatibility.mjs','qwen-r11-native-study.mjs','qwen-r11-evidence.mjs'])report.sourceHashes[name]=sha(await fs.readFile(new URL(name,import.meta.url)));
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
const frozenRole=(await json(path.join(runtime,'review-rounds/round-70/catalog.json'))).characters.find(c=>c.id==='qwen');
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
  const inner=namespace(strip(bytes.toString()),'qw-r11-'+i);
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
const oldBottom=proof.priorRegression.cases.find(c=>c.caseId==='qwen--r69--bottom--n3');
const oldTop=proof.priorRegression.cases.find(c=>c.caseId==='qwen--r69--pair-top_hands--n1');
const hairPrior=(await json(path.join(root,'results/R08/qwen/browser/evidence.json'))).priorRegression.cases.find(c=>c.caseId==='qwen--r67--pair-back-hair_front-hair--n4');
const oldHairLayers=[];
for(const l of hairPrior.currentLayers){
 if(l.source!=='ai'){oldHairLayers.push(l);continue;}
 const file=frozenRole.compatibility.poses[hairPrior.selection.__pose].layers[l.slot];
 oldHairLayers.push({...l,path:file,sha256:sha(await fs.readFile(path.resolve(runtime,'.'+file)))});
}
const items=[...proof.cases.map((c,i)=>({name:'M'+(i+1),id:c.caseId,selection:c.mixed,layers:c.mixedLayers,native:c.nativeLayers})),{name:'F1',id:proof.full.caseId,selection:proof.full.selection,layers:proof.full.layers},{name:'standard-body',id:'R10-standard-body',layers:proof.standardBody.layers},{name:'old-hair',id:hairPrior.caseId+' on exact R10 frozen AI',selection:hairPrior.selection,layers:oldHairLayers},{name:'old-bottom',id:oldBottom.caseId,selection:oldBottom.selection,layers:oldBottom.currentLayers},{name:'old-top',id:oldTop.caseId,selection:oldTop.selection,layers:oldTop.currentLayers},{name:'shoulder-attachment',id:'F1 same-pose unobscured author diagnostic',layers:proof.full.layers.filter(l=>['body','top','face','features','hands'].includes(l.slot))}];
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
 if(item.native)panels.push({label:'EXACT R10 NATIVE',image:await png((await assemble(item.native,false)).svg)});
 else if(item.name==='F1')panels.push({label:'EXACT FROZEN REFERENCE',image:await fs.readFile(path.resolve(runtime,'.'+proof.references.find(r=>r.kind==='illustration').url))});
 panels.push({label:'FROZEN R10 BEFORE',image:versions[0].image},{label:'CURRENT R11 AFTER',image:versions[1].image});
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
for(const [name,item,roi] of regions)await board(name+'-before-after.png',await Promise.all(saved[item].map(async(v,i)=>({label:i?'R11 CURRENT':'R10 FROZEN',image:await crop(v.svg,roi)}))),roi[2]*6,roi[3]*6);
await board('normal-size-1x-before-after.png',await Promise.all(['F1','M2'].flatMap(name=>saved[name].map(async(v,i)=>({label:name+(i?' R11':' R10'),image:await png(v.svg,72)})))),140,226);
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
report.retiredR10Patches=nativeStudy.retiredR10Patches;
for(const n of report.nativeSources)if(sha(await fs.readFile(path.join(root,n.sourceFrame)))!==n.sourceFrameSha256)throw Error('Native reference changed');
report.prior.feedbackSha256=sha(await fs.readFile(path.join(prior,'feedback.md')));
if(report.prior.feedbackSha256!=='77797eba2c25d5ea88d1ce203a9af7e71829a67303e7f819f113640c3aeee911')throw Error('Written feedback changed');

// Reproduce the judge's exact layer lists, stage crop and SVG zoom. A row
// contains F1 / selected M2 / F1 hair-only; no layer is moved for diagnosis.
const supplement=await json(path.join(prior,'browser/qwen-hair-supplement.json'));
if(sha(await fs.readFile(path.join(prior,'browser/qwen-hair-supplement.json')))!==review.evidence.supplement.ledgerSha256)throw Error('Supplement ledger changed');
if(sha(await fs.readFile(path.join(prior,'browser/qwen-hair-supplement.png')))!==review.evidence.supplement.sha256)throw Error('Supplement image changed');
const roi=supplement.hair.crop,scale=12,cropW=roi[2]*scale,cropH=roi[3]*scale;
report.hairSupplement={stageCrop:roi,svgZoom:scale,columns:['F1','M2 actual signed selection','F1 front/back hair only'],rows:[]};
const tiles=[];
for(const [row,current] of [false,true].entries()){
 const panels=[];
 for(const [col,[name,layers]] of [['F1',supplement.hair.f1],['M2',supplement.hair.m2],['hair-only',supplement.hair.filteredF1]].entries()){
  const result=await assemble(layers,current),stem='supplement-'+name+'-'+(current?'after':'before');
  await fs.writeFile(path.join(out,stem+'.svg'),result.svg);
  const buffer=await crop(result.svg,roi,scale);
  await fs.writeFile(path.join(out,stem+'-12x.png'),buffer);
  tiles.push({input:label((current?'R11 AFTER / ':'R10 FROZEN / ')+name,cropW),left:col*cropW,top:row*(cropH+38)},{input:buffer,left:col*cropW,top:row*(cropH+38)+38});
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
for(const [name,layers] of [['F1',supplement.shoulder.filteredF1],['M1',proof.cases[0].mixedLayers.filter(l=>['body','top','face','features','hands'].includes(l.slot))]]){
 await board(name+'-shoulder-wrap-preservation.png',await Promise.all([false,true].map(async(current)=>({label:current?'R11 UNCHANGED WRAP / SHOULDER':'R10 APPROVED WRAP / SHOULDER',image:await crop((await assemble(layers,current)).svg,[35,48,70,24],12)}))),840,288);
}
report.artDirectionSha256=sha(await fs.readFile(path.join(root,'ai-workspace/state/fashion-art-direction.md')));
report.observations={
 hair:'QW-R10-01/HUM-R08-02/06: both rectangular right native patches and the former two support curls are retired. Seven continuous authored locks start beneath the unchanged rear crown at [81.5..83,33..36], turn through different heights, carry unequal narrow fibres and taper individually. No straight clip boundary remains on a replacement right lock. Rear, middle and front locks have different value and width. Braid exchange intervals, width modulation and axis sway are less regular; root/tie stay fixed. Left native curl and crown/fringe are retained. The identical compatibility inset path now clips only the rear shell: the first actual M2 regression showed the former whole-hair y47 mask severing new roots. Continuous curls bypass that crop; native head placement is fixed.',
 cloth:'QW-R10-02/HUM-R08-06: two soft pressure pockets at 27 and 57 percent of the actual elbow-to-hem frame add short converging creases, a curved lit facing and a dark turned underside. Local shapes interrupt the long sleeve face rather than adding parallel full-length stripes. Existing ring wraps, cold shoulder, original sleeve outline/root/cuff/hem, white bodice and side skirt tiers stay.',
 connectivity:'Back-hair owns the replacement curls and their local dark valleys; roots enter beneath the rear crown without covering ears/neck. Front-hair owns the braid. Top owns the new sleeve pockets, clipped to the established fall and evaluated in each real target frame. All shoulder/elbow/wrist/neck/chest/waist anchors and masks are unchanged. The compatibility head-inset path is unchanged but its ownership is restricted to the rear crown shell, avoiding a y47 cut across the replacement curls. No extra hair is hidden for the hair-only diagnosis. The approved metal wraps are byte-identical subtrees; cold shoulder openings remain. Fan/palm, bag/chain/fingers, all seven anatomy parcels, shoes, skirt and outer cape retain their previous files.',
 remaining:'No independent closure claim. Verify curl softness, airy separation, identity and fibre density at normal size/6x/12x; braid still needs reference-level woven judgment. Left retained native curls can still have dense overlaps. Upper shawl/outer cape, fine embroidery and some skirt fields remain simple. Bare fan palm, forefoot thickness, shoulder/chest/hip planes and flower/bead ornaments are unchanged. Hidden back surfaces, other combinations and animation were not exhausted.',
 evidenceBoundary:'Exact frozen R10 M1/M2/M3, F1 and body; R09 old top/bottom selections from signed R10 regression ledger; older fixed hair selection uses exact frozen R10 AI. Same source transformations and target geometry. The three-column 12x reconstruction uses the signed supplement layer lists and crop [78,38,62,72]. Offline author SVG regression does not replace formal browser capture or scoring.'
};
report.authorInspection={signedBoards:['01-mix.png','02-identity.png','03-native-body.png','04-detail.png','05-switch.png','06-regression.png','07-material.png','qwen-hair-supplement.png'],nativeRegions:report.nativeSources.map(n=>({id:n.id,region:n.region})),noScores:true};
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(report,null,2)+'\n');
const images=['normal-size-1x-before-after.png','qwen-hair-supplement-before-after.png','F1-comparison.png','M2-comparison.png','M1-comparison.png','M3-comparison.png','native-study/native-examples.png','hair-before-after.png','braid-before-after.png','mixed-sleeve-before-after.png','sleeve-before-after.png','F1-shoulder-wrap-preservation.png','M1-shoulder-wrap-preservation.png','switch-restore-current.png','standard-body-comparison.png','old-top-comparison.png','old-bottom-comparison.png','old-hair-comparison.png'];
await fs.writeFile(path.join(out,'evidence.html'),'<!doctype html><meta charset="utf-8"><title>Qwen R11 author proof</title><style>body{font:15px Arial;background:#f1eef5;color:#403a50;margin:20px}img{display:block;max-width:100%;margin:12px 0 28px}</style><h1>Qwen R11 — continuous right curl roots and soft sleeve returns</h1><p>Exact frozen R10 before; current R11 after. Same locked selections and target geometry. Author regression only; no score or formal sample.</p>'+images.map(f=>'<h2>'+f+'</h2><img src="'+f+'">').join(''));
const handoff=`# Qwen R11 author handoff

Only Qwen R11 after explicit team release. Complete signed R10 report, feedback, dimensions, cases, findings, actions and regression conditions were read; all seven signed browser boards plus the 12x supplement were visually inspected. Latest fashion-art-direction.md applies. No score or formal sample was authored.

## Frozen baseline and selected repair

Report SHA-256 ${reviewHash}; feedback SHA-256 ${report.prior.feedbackSha256}. Input ${proof.inputHash}; session ${proof.sessionHash}; sample ${proof.sampleHash}; seed ${proof.seed}. All fourteen active standard parts matched exact frozen R10 before editing. ${report.protectedFiles.length} R10 role files retain their SHA; baseline source snapshots and hashes are saved in baseline.json/before-*.mjs.

Selected P1 **QW-R10-01**, **HUM-R08-02/06**: the right native crop boundaries created flat severed ends and the serrated overlap belt in all three signed columns. These pieces were removed, not covered by new ornament. **QW-R10-02** supplies the concrete sleeve pressure/return repair. **HUM-R08-01 resolved-observed** is protected: approved cold shoulder and gold wraps retained.

## Actual vector changes and ownership

1. **back-hair**: ${report.observations.hair}
2. **front-hair**: the braid changes exchange spacing, width and axis sway; crown/fringe, ear/jaw registration, root and tie remain. No new ornament.
3. **top**: ${report.observations.cloth}
4. **Material and attachments**: ${report.observations.connectivity}

Seven replacement right locks are authored vector curves with continuous fibre paths, not native rectangular fragments. No new native geometry was borrowed. The unchanged left 1014731-482 crop [0,38,65,48] keeps transform translate(54 45) rotate(12) scale(1.35 1.75) translate(-54 -38); older crown/fringe and clothing derivations remain disclosed. Retired patches: 1014731-482 right [72,47,29,39] and 1012245-482 outer [75,48,28,43]. No source asset was edited.

## Visually confirmed native examples

${report.nativeSources.map(n=>'- **'+n.id+'** / '+n.shape+' / p'+n.placedPath+'.s'+n.subpath+' / region '+JSON.stringify(n.region)+': '+n.observation+' Source SHA '+n.sourceFrameSha256+'.').join('\n')}

Original frames and crops were opened. Native 1014731 inner/outer curl return and 1026875 split/merge strands informed continuous lock flow; signed M2 native 1028247 supplied root merging and taper comparisons. 1001072 pressure forks and the original full 1017384 sleeve underfaces informed the short sleeve pockets; 1031454 shows chest/neck/sleeve contact restraint. Exact paths/hashes are in [native-study/sources.json](native-study/sources.json). Only the retained left native crop is a transplant in the changed hair group; R11 right replacement is authored.

## Exact before/after and author regression

[Full index](evidence.html) · [Layer/source/hash ledger](evidence.json) · [Same 12x F1/M2/hair-only crop](qwen-hair-supplement-before-after.png). Each column uses exact signed supplemental layer lists and stage [78,38,62,72], at 12x. The first row is frozen R10, the second current R11. Each separate SVG and 12x PNG is retained. Hair-only does not hide the defect behind clothes. Normal-size/3x and 6x proof accompany it.

[F1](F1-comparison.png) · [M2 selected hair pair](M2-comparison.png) · [M1 selected top](M1-comparison.png) · [M3 unchanged headwear](M3-comparison.png) · [Sleeves](mixed-sleeve-before-after.png) · [Braid](braid-before-after.png) · [Approved wraps](F1-shoulder-wrap-preservation.png) · [Face/expression restores](switch-restore-current.png). Older fixed top/bottom/hair regressions are labeled separately; no new random formal selection.

Changed standard layers: ${report.changedLayers.join(', ')}. Byte-identical layers: ${report.unchangedLayers.join(', ')}. All seven anatomy parcels unchanged. All twelve target body hashes retain exact frozen R10 identities. Gold-wrap subtrees in F1, M1 and old top are byte-identical. Same shoulder, neck, chest, elbow, wrist, cuff/palm, waist and footwear connections remain. 3x changed-pixel counts only locate changes, never score them: ${report.cases.map(c=>c.name+'='+c.differentPixels3x).join('; ')}.

## Fresh validation and limits

Required node tools/remake/build.mjs qwen completed; existing role-only qwen-compatibility.mjs rebuilt all twelve targets. Manifest structural validity true; source and standard-part hash freshness checked. Frozen results, all signed boards and supplemental evidence hashes checked. Syntax checked. No tests added or run. Offline SVG author proof is not a live browser or independent acceptance claim.

Remaining: ${report.observations.remaining} Formal freeze, independent sample, browser acceptance and scoring remain with root/judge. Findings are not self-closed.

Modified source scope: qwen-hair.mjs, qwen-wide-costume.mjs, qwen-compatibility.mjs; added qwen-r11-native-study.mjs and qwen-r11-evidence.mjs. qwen.mjs remains byte-identical. Generated files only under ai-workspace/workspace/qwen. No prior result, shared runtime/catalog/tooling or other role was written.
`;
await fs.writeFile(path.join(out,'AUTHOR_HANDOFF.md'),handoff);
console.log(JSON.stringify({changed:report.changedLayers,unchanged:report.unchangedLayers,anatomyUnchanged:report.anatomy.length,targets:report.compatibleTargets.length,goldWraps:report.protectedGoldWraps.length,protectedFiles:report.protectedFiles.length,cases:report.cases.map(c=>({name:c.name,pixels:c.differentPixels3x}))}));

// Role-local author evidence. Reads the independently frozen sample without changing it.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {strip,namespace,wrap,order} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const role=path.join(root,'ai-workspace/workspace/qwen'),out=path.join(role,'r09');
const runtime=path.join(root,'ai-workspace/runtime'),prior=path.join(root,'results/R08/qwen');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const json=async p=>JSON.parse(await fs.readFile(p,'utf8'));
const proof=await json(path.join(prior,'browser/evidence.json')),review=await json(path.join(prior,'review.json'));
const baseline=await json(path.join(out,'baseline.json'));
const reviewHash=sha(await fs.readFile(path.join(prior,'review.json')));
if(reviewHash!=='b10b290fc56a631301a28de1e5b1f679df3cedf52018caf3791c82cb41d97149'||review.reportStatus!=='signed'||review.inputHash!==proof.inputHash)throw Error('Signed R08 baseline mismatch');
const report={purpose:'Qwen R09 author evidence. No scoring, formal freeze or replacement sample.',prior:{reportSha256:reviewHash,inputHash:proof.inputHash,seed:proof.seed,sessionHash:proof.sessionHash,sampleHash:proof.sampleHash},findingIds:review.findings.map(f=>f.id),protectedFiles:[],sourceHashes:{},changedLayers:[],unchangedLayers:[],anatomy:[],compatibleTargets:[],cases:[],switches:[]};
for(const [relative,expected] of Object.entries(baseline.protected)){
 if(sha(await fs.readFile(path.join(root,relative)))!==expected)throw Error('Protected result changed: '+relative);
 report.protectedFiles.push({file:relative,sha256:expected});
}
for(const b of review.evidence.boards)if(sha(await fs.readFile(path.join(prior,b.file)))!==b.sha256)throw Error('Signed board mismatch: '+b.file);
for(const name of ['qwen.mjs','qwen-hair.mjs','qwen-wide-costume.mjs','qwen-compatibility.mjs','qwen-r09-native-study.mjs','qwen-r09-evidence.mjs'])report.sourceHashes[name]=sha(await fs.readFile(new URL(name,import.meta.url)));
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
const frozenRole=(await json(path.join(runtime,'review-rounds/round-68/catalog.json'))).characters.find(c=>c.id==='qwen');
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
  const inner=namespace(strip(bytes.toString()),'qw-r09-'+i);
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
const old=proof.priorRegression.cases.find(c=>c.caseId==='qwen--r67--pair-back-hair_front-hair--n4');
const oldTop=proof.priorRegression.cases.find(c=>c.caseId==='qwen--r67--top--n2');
const items=[...proof.cases.map((c,i)=>({name:'M'+(i+1),id:c.caseId,selection:c.mixed,layers:c.mixedLayers,native:c.nativeLayers})),{name:'F1',id:proof.full.caseId,selection:proof.full.selection,layers:proof.full.layers},{name:'standard-body',id:'R08-standard-body',layers:proof.standardBody.layers},{name:'old-hair',id:old.caseId,selection:old.selection,layers:old.currentLayers},{name:'old-top',id:oldTop.caseId,selection:oldTop.selection,layers:oldTop.currentLayers},{name:'shoulder-attachment',id:'F1 same-pose unobscured author diagnostic',layers:proof.full.layers.filter(l=>['body','top','face','features','hands'].includes(l.slot))}];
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
 if(item.native)panels.push({label:'EXACT R08 NATIVE',image:await png((await assemble(item.native,false)).svg)});
 else if(item.name==='F1')panels.push({label:'EXACT FROZEN REFERENCE',image:await fs.readFile(path.resolve(runtime,'.'+proof.references.find(r=>r.kind==='illustration').url))});
 panels.push({label:'FROZEN R08 BEFORE',image:versions[0].image},{label:'CURRENT R09 AFTER',image:versions[1].image});
 await board(item.name+'-comparison.png',panels);
 const a=await sharp(versions[0].image).ensureAlpha().raw().toBuffer({resolveWithObject:true}),b=await sharp(versions[1].image).ensureAlpha().raw().toBuffer();
 let pixels=0,bounds={left:420,top:678,right:0,bottom:0};
 for(let y=0;y<a.info.height;y++)for(let x=0;x<a.info.width;x++){
  const i=(y*a.info.width+x)*4;
  if([0,1,2,3].some(c=>a.data[i+c]!==b[i+c])){pixels++;bounds.left=Math.min(bounds.left,x);bounds.top=Math.min(bounds.top,y);bounds.right=Math.max(bounds.right,x+1);bounds.bottom=Math.max(bounds.bottom,y+1);}
 }
 report.cases.push({name:item.name,priorCaseId:item.id,selection:item.selection||null,beforeSvgSha256:sha(versions[0].svg),afterSvgSha256:sha(versions[1].svg),differentPixels3x:pixels,differenceBoundsStage:pixels?Object.fromEntries(Object.entries(bounds).map(([k,v])=>[k,v/3])):null,beforeLayers:versions[0].layers,afterLayers:versions[1].layers});
}
const regions=[['hair','F1',[65,33,56,83]],['braid','F1',[77,48,19,69]],['shoulders','shoulder-attachment',[42,48,63,54]],['sleeve','F1',[29,66,28,81]],['skirt','F1',[37,89,64,111]],['waist','F1',[49,82,51,49]],['mixed-hair','old-hair',[50,19,73,106]],['mixed-sleeve','M2',[20,63,109,116]]];
for(const [name,item,roi] of regions)await board(name+'-before-after.png',await Promise.all(saved[item].map(async(v,i)=>({label:i?'R09 CURRENT':'R08 FROZEN',image:await crop(v.svg,roi)}))),roi[2]*6,roi[3]*6);
const switchPanels=[];
report.renderInspection='Offline author assembly of exact frozen and active SVG layers, not an independent browser acceptance.';
for(const [i,s] of proof.switches.filter(s=>s.step).entries()){
 const result=await assemble(s.layers,true),file='switch-'+i+'-after.svg';
 await fs.writeFile(path.join(out,file),result.svg);
 switchPanels.push({label:['AI FACE / EXPRESSION','NATIVE FACE ONLY','RESTORED AI FACE','NATIVE EXPRESSION ONLY','RESTORED AI EXPRESSION'][i],image:await crop(result.svg,[45,13,57,62])});
 report.switches.push({step:s.step,selection:s.selection,file,sha256:sha(result.svg),layers:result.layers});
}
await board('switch-restore-current.png',switchPanels,342,372);
report.nativeSources=(await json(path.join(out,'native-study/sources.json'))).sources;
for(const n of report.nativeSources)if(sha(await fs.readFile(path.join(root,n.sourceFrame)))!==n.sourceFrameSha256)throw Error('Native reference changed');
for(const [file,nativeId,item,roi] of [['native-informed-hair.png','1014731-482','F1',[65,33,56,83]],['native-informed-cloth.png','1015358-421','F1',[37,89,64,111]]]){
 await board(file,[{label:'NATIVE '+nativeId+' / exact region',image:await fs.readFile(path.join(out,'native-study',nativeId+'-region-6x.png'))},...await Promise.all(saved[item].map(async(v,i)=>({label:i?'R09 CURRENT':'R08 FROZEN',image:await crop(v.svg,roi)})))],420,600);
}
report.observations={
 hair:'HUM-R08-02/06: sixteen unequal S/return axes replace the nearly parallel wave layout. Shoulder, outer and inner curls turn back at different heights with variable radius, darker rear locks and lighter forward locks; fine tips separate and regroup along those axes. Braid intervals range from 1.5 to 5.5 stage units, taper increases toward the tie, and each actual overpass uses a curve-oriented light/dark gradient with varying reflection and fibre density.',
 cloth:'QW-R08-01 and HUM-R08-01/06: the arm bands have rear curved lips, convex front walls, dark side returns and lower contact shadows inside the unchanged native arm mask. Ivory skirt full-height highlight bars were replaced by branching waist-fed valleys and separate interrupted ridges. Blue long highlight now breaks into upper, middle and hem turns, with short compressed dark returns. Hanging sleeves have local cavities, stopped ridges and short return shadows after the lining paint; compatible outer fall bows modestly while retaining root/cuff/hem endpoints.',
 connectivity:'Cold shoulders, shoulder/elbow/wrist axis points, white bodice neck/chest boundary, cuff openings and palm parcels remain registered. New ring volume belongs to top and is clipped to the actual arm. New skirt paint belongs to bottom under the unchanged sash/waist seam. Original outline, petticoat and R07 upper leaf remain. No anatomy, face, hat, fan, bag, shoes or grips are changed.',
 materials:'Curled fibres follow individual split/merge axes and changing local radius. Braid crossings have separate over/under shade rather than one shared global gradient. Gold has an elliptical rear lip, convex wall, short dark return and narrow bright ridge. White cloth uses interrupted soft ridges and pressure forks; blue silk uses deeper separated cavities and narrower stopped reflections. No new raster or native geometry patch is transplanted.',
 remaining:'The crown/fringe keeps its established native-derived shape; new curl silhouette and braid brightness require independent normal-size judgment. Front skirt and upper blue leaf still have broad quiet areas; full reference embroidery density is not restored. Sleeve root thickness and gold-ring wrap need judge verification in F1 and M2. QW-R08-02 fan-palm depth, free forefoot, broad skin planes and flower/bead ornaments remain unchanged. Hidden backs, other wardrobe combinations and animation were not exhaustively observed.',
 evidenceBoundary:'Exact R08 M1/M2/M3 and prior R07 top/hair selections were reused without resampling. Face and expression states were independently assembled from their actual signed layer lists and restored. Offline author SVG/PNG evidence is not a new formal browser sample or acceptance.'
};
report.artDirectionSha256=sha(await fs.readFile(path.join(root,'ai-workspace/state/fashion-art-direction.md')));
report.authorInspection={signedBoards:['01-mix.png','02-identity.png','03-native-body.png','04-detail.png','05-switch.png','06-regression.png','07-material.png'],nativeRegions:report.nativeSources.map(n=>({id:n.id,region:n.region})),noScores:true};
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(report,null,2)+'\n');
const images=['native-study/native-examples.png','native-informed-hair.png','native-informed-cloth.png',...regions.map(r=>r[0]+'-before-after.png'),'switch-restore-current.png',...items.map(i=>i.name+'-comparison.png')];
await fs.writeFile(path.join(out,'evidence.html'),'<!doctype html><meta charset="utf-8"><title>Qwen R09 author proof</title><style>body{font:15px Arial;background:#f1eef5;color:#403a50;margin:20px}img{display:block;max-width:100%;margin:12px 0 28px}</style><h1>Qwen R09 — unequal curl returns and cloth turning faces</h1><p>Exact frozen R08 before; current R09 after. Same signed native selections, target geometry and transforms. Author diagnosis only, no score or new formal sample.</p>'+images.map(f=>'<h2>'+f+'</h2><img src="'+f+'">').join(''));
const handoff=`# Qwen R09 author handoff

## Signed critique and scope

Explicit team release received after the signed batch receipt. This is only R09 Qwen. All cases, dimensions, observations, actions, regression conditions and HUM priorities in the signed R08 report were read. Browser proof boards 01–07 were opened directly. Local rating-rules, REVIEW_PROTOCOL and current art direction were read.

R08 report SHA-256: ${reviewHash}. Frozen input ${proof.inputHash}; sample seed ${proof.seed}; session ${proof.sessionHash}. All ${report.protectedFiles.length} prior role files, including receipt/review/browser proofs, retain their baseline hashes. No prior result, shared runtime/catalog/tooling, other role, score or formal sample was written. All fourteen active parts matched the frozen R08 parts before editing. Source snapshots and baseline.json preserve that state.

Selected high-priority repairs: **QW-R08-01 and HUM-R08-01/02/06** — broad uniform cloth, flat upper-arm bands and nearly parallel wide curls/regular braid. QW-R08-02 remains outside this round's focused artwork changes.

## Observable actual vector changes

1. **back-hair / multi-turn locks:** ${report.observations.hair} The forehead sweep, root under the hat, ears/jaw and side-braid identity remain; this is an actual change of curl axes, radii, length and overlap, not a new global texture.
2. **top / arm rings:** each unchanged shoulder-to-elbow axis places its own band. Rear lip, convex wall and separate end returns replace the flat quadrilateral; the lower shadow follows the curved contact. The actual unchanged native-arm mask owns the silhouette. Confirmed cold shoulders are retained. The visible skin opening is not arbitrarily closed or enlarged.
3. **bottom / cream and blue faces:** removed the two main full-height ivory bars; waist pressure forks separate/rejoin into narrower interrupted ridges and short returning shadows. The blue face's main long highlight is divided into upper, middle and hem surfaces with compressed dark turns. Waist endpoints, upper blue leaf, petticoat, floral motifs and shoe reveal remain.
4. **top / hanging sleeves:** local dark cavities, stopped reflections and a short returned face are painted on each actual elbow-to-hem surface, after the lining so they remain visible. Compatible outer edges have a slightly greater load bow, while root, cuff, hem-tip and return-tip coordinates are retained. No wrist or palm is moved.
5. **Materials:** ${report.observations.materials}

## Exact native sources and regions visually confirmed

Original/cropped native frames and signed R08 native-material board were opened. Exact sources are saved with their SHA-256 and stage regions in [native-study/sources.json](native-study/sources.json). The selected source regions were inspected for construction, not to require another character's costume.

${report.nativeSources.map(n=>'- '+n.id+' / '+n.shape+' / placed path '+n.placedPath+' subpath '+n.subpath+' / stage ROI '+JSON.stringify(n.region)+': '+n.observation+' Source SHA-256 '+n.sourceFrameSha256+'.').join('\n')}

The native 1014731/1026875 examples guide curl return, lock separation and fine pointed exits. R08's actual 1012245/1002062 hair confirms unequal stacked curls and reflected long locks. Native 1001072 white waist forks and 1015358 black skirt show interrupted pressure/return surfaces; 1017384 sleeve and 1031454 neck/chest examples distinguish inner dark faces, thin bright rims and contact. There is **no new native geometry or raster transplant**; previously documented native-derived crown/fringe and cloth mothers remain.

## Attachment and nearby-layer protection

${report.observations.connectivity}

Changed standard layers: **${report.changedLayers.join(', ')}**. Byte-identical standard layers: **${report.unchangedLayers.join(', ')}**. All seven anatomy parcels remain byte-identical, including neck, torso, both arms, palms and both legs. All twelve target geometry hashes match the R08 frozen catalog. All compatible anatomy, hands, props, shoes and other nearby parts remain identical; only hair/top/bottom SVG contents change. The standard/composite and actual compatible target arrangement remains intact.

## Exact before / current after evidence

- [Visual index](evidence.html), [full evidence and hashes](evidence.json).
- [Normal F1 / reference / before / after](F1-comparison.png), [hair returns](hair-before-after.png), [braid](braid-before-after.png), [old fixed hair-pair regression](old-hair-comparison.png).
- [Native-informed cloth](native-informed-cloth.png), [skirt close-up](skirt-before-after.png), [arm rings / same-pose exposed attachment](shoulders-before-after.png), [sleeve](sleeve-before-after.png), [waist](waist-before-after.png).
- Fixed R08 [M1 bottom](M1-comparison.png), [M2 top+hands](M2-comparison.png), [M3 shoes](M3-comparison.png), and [old top-only](old-top-comparison.png). Every before uses exact frozen SVG sources, their signed hashes and original transformations. No case resampling.
- [Five actual face/expression states and restores](switch-restore-current.png), [standard bare-body](standard-body-comparison.png). This is offline component assembly from the signed lists, not an interactive browser acceptance claim.
- Difference pixels at 3x: ${report.cases.map(c=>c.name+'='+c.differentPixels3x).join('; ')}. Counts locate changed regions; they are not scores or visual quality measures.

## Fresh checks, limits and remaining issues

Ran **node tools/remake/build.mjs qwen** and the existing **node tools/remake/characters/qwen-compatibility.mjs**. Standard render and twelve compatible renders completed. Manifest structural validity: ${manifest.validation.valid}. Source syntax and frozen/native hash guards passed; manifest source hashes match the actual current generators and its standard hashes match the freshly built standard parts. No tests added or run.

${report.observations.remaining}

Formal sample locking, browser evidence acceptance, freeze and all scoring remain with root and the independent judge.

Changed source files: tools/remake/characters/qwen.mjs, qwen-hair.mjs, qwen-wide-costume.mjs, qwen-compatibility.mjs; author proof generators qwen-r09-native-study.mjs and qwen-r09-evidence.mjs. Generated draft files remain exclusively under ai-workspace/workspace/qwen (standard parts/rendered composites, role-only compatibility and r09 evidence/handoff).
`;
await fs.writeFile(path.join(out,'AUTHOR_HANDOFF.md'),handoff);
console.log(JSON.stringify({changedLayers:report.changedLayers,unchangedLayers:report.unchangedLayers,anatomyUnchanged:report.anatomy.every(x=>x.unchanged),targets:report.compatibleTargets.length,validation:manifest.validation.valid,protectedFiles:report.protectedFiles.length,cases:report.cases.map(c=>({name:c.name,pixels:c.differentPixels3x}))}));

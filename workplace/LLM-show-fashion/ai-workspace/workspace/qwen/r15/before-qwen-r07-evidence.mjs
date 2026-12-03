// Author evidence only. Exact R06 judge selections and source hashes are read,
// never resampled or written. Every generated file belongs to Qwen's R07 draft.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {strip,namespace,wrap,order} from '../../fashion-character.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const role=path.join(root,'ai-workspace/workspace/qwen'),out=path.join(role,'r07/released');
const runtime=path.join(root,'ai-workspace/runtime'),prior=path.join(root,'results/R06/qwen');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const json=async file=>JSON.parse(await fs.readFile(file,'utf8'));
const proof=await json(path.join(prior,'browser/evidence.json'));
const review=await json(path.join(prior,'review.json'));
const baseline=await json(path.join(role,'r07/baseline.json'));
const releaseBaseline=await json(path.join(out,'release-baseline.json'));
const draftBefore=Object.fromEntries(Object.entries(baseline.draftBefore).map(([file,hash])=>[file.replaceAll('\\','/'),hash]));
if(review.reportStatus!=='signed'||review.inputHash!==proof.inputHash)throw Error('Signed report and browser proof disagree');
const report={purpose:'R07 author handoff evidence, no scoring and no new formal sample.',finding:'Released R07: QW-R06-01 waist/skirt layering, with audited QW-R06-03 standard foot and pump repair',prior:{reportSha256:sha(await fs.readFile(path.join(prior,'review.json'))),inputHash:proof.inputHash,seed:proof.seed,sessionHash:proof.sessionHash,sampleHash:proof.sampleHash},sourceHashes:{},protectedR06Files:[],changedLayers:[],unchangedLayers:[],anatomy:[],compatibleTargets:[],cases:[],observations:{}};
await fs.mkdir(out,{recursive:true});
for(const [relative,hash] of Object.entries(releaseBaseline.protected)){
 const current=sha(await fs.readFile(path.join(root,relative)));
 if(current!==hash)throw Error('Protected R06 file changed: '+relative);
 report.protectedR06Files.push({file:relative,sha256:hash});
}
for(const board of review.evidence.boards){
 if(sha(await fs.readFile(path.join(prior,board.file)))!==board.sha256)throw Error('Signed browser board hash mismatch: '+board.file);
}
for(const name of ['qwen.mjs','qwen-compatibility.mjs','qwen-r07-evidence.mjs','qwen-r07-native-study.mjs'])report.sourceHashes[name]=sha(await fs.readFile(new URL(name,import.meta.url)));
for(const key of order){
 const before=proof.full.layers.find(l=>l.slot===key);
 const after=sha(await fs.readFile(path.join(role,'parts',key+'.svg')));
 report[before.sha256===after?'unchangedLayers':'changedLayers'].push(key);
}
for(const key of ['rear-leg','front-leg','torso','neck','left-arm','right-arm','hands']){
 const relative='anatomy-parts/'+key+'.svg';
 const after=sha(await fs.readFile(path.join(role,relative)));
 report.anatomy.push({part:key,unchanged:draftBefore[relative]===after,sha256:after});
}
const manifest=await json(path.join(role,'compatibility/manifest.json'));
report.compatibilityValidation=manifest.validation;
for(const [id,pose] of Object.entries(manifest.poses)){
 const changed=[];
 for(const [group,files] of [['layers',pose.layers],['anatomy',pose.anatomy]])for(const [key,file] of Object.entries(files)){
  const relative='compatibility/'+file,hash=sha(await fs.readFile(path.join(role,relative)));
  if(hash!==draftBefore[relative])changed.push(group+'.'+key);
 }
 report.compatibleTargets.push({pose:id,targetGeometryHash:pose.targetGeometryHash,changed});
}

const sourceFile=layer=>path.resolve(runtime,'.'+layer.path);
function currentFile(layer){
 if(layer.source!=='ai')return sourceFile(layer);
 const relative=layer.path.split('/ai/qwen/')[1]?.replace(/^v-[^/]+\//,'');
 if(!relative||relative.includes('..'))throw Error('Unexpected role layer path');
 return path.join(role,relative);
}
async function assemble(layers,current){
 const ledger=[];
 const markup=await Promise.all(layers.map(async(layer,i)=>{
  const file=current?currentFile(layer):sourceFile(layer),bytes=await fs.readFile(file),hash=sha(bytes);
  if((!current||layer.source!=='ai')&&hash!==layer.sha256)throw Error('Frozen source mismatch: '+layer.path);
  ledger.push({slot:layer.slot,source:layer.source,file:path.relative(root,file),sha256:hash,transform:layer.transform});
  const inner=namespace(strip(bytes.toString()),'qwen-r07-'+i);
  return layer.transform?`<g transform="${layer.transform}">${inner}</g>`:inner;
 }));
 return {svg:wrap(markup.join('')),layers:ledger};
}
const label=(text,width=420)=>Buffer.from(`<svg width="${width}" height="30"><text x="${width/2}" y="21" text-anchor="middle" font-family="Arial" font-size="14" fill="#444059">${text}</text></svg>`);
const bottomTarget=proof.cases[1].mixed.__pose;
const bottomPath=proof.full.layers.find(l=>l.slot==='bottom').path.replace('/parts/bottom.svg',`/compatibility/${bottomTarget}/parts/bottom.svg`);
const bottomBytes=await fs.readFile(path.resolve(runtime,'.'+bottomPath));
const bottomDiagnostic={name:'M2-bottom-diagnostic',id:'R06-M2-neighbor-bottom-author-diagnostic',selection:{...proof.cases[1].mixed,bottom:'ai'},layers:proof.cases[1].mixedLayers.map(l=>l.slot==='bottom'?{...l,source:'ai',pose:bottomTarget,path:bottomPath,sha256:sha(bottomBytes)}:l),native:proof.cases[1].nativeLayers};
const items=[bottomDiagnostic,...proof.cases.map((c,i)=>({name:'M'+(i+1),id:c.caseId,selection:c.mixed,layers:c.mixedLayers,native:c.nativeLayers})),{name:'F1',id:proof.full.caseId,selection:proof.full.selection,layers:proof.full.layers},{name:'standard-body',id:'R06-standard-body',layers:proof.standardBody.layers}];
const saved={};
for(const item of items){
 const versions=[];
 for(const [name,current] of [['before',false],['after',true]]){
  const result=await assemble(item.layers,current),stem=item.name+'-'+name;
  await fs.writeFile(path.join(out,stem+'.svg'),result.svg);
  const png=await sharp(Buffer.from(result.svg),{density:216}).png().toBuffer();
  await fs.writeFile(path.join(out,stem+'.png'),png);
  versions.push({...result,png});
 }
 const [before,after]=versions;saved[item.name]=versions;
 let first;
 if(item.native)first=await sharp(Buffer.from((await assemble(item.native,false)).svg),{density:216}).png().toBuffer();
 else first=await sharp(path.resolve(runtime,'.'+(item.name==='F1'?proof.references.find(r=>r.kind==='illustration').url:proof.references.find(r=>r.source?.endsWith('body-standard.png')).url))).resize(420,678,{fit:'contain',background:'#fff'}).png().toBuffer();
 await sharp({create:{width:1260,height:724,channels:4,background:'#f1eef5'}}).composite([
  {input:label(item.native?'EXACT R06 NATIVE':'SAME-VERSION REFERENCE'),left:0,top:0},{input:first,left:0,top:38},
  {input:label('FROZEN R06 BEFORE'),left:420,top:0},{input:before.png,left:420,top:38},
  {input:label('CURRENT R07 DRAFT'),left:840,top:0},{input:after.png,left:840,top:38}
 ]).png().toFile(path.join(out,item.name+'-comparison.png'));
 const rawBefore=await sharp(Buffer.from(before.svg),{density:432}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const rawAfter=await sharp(Buffer.from(after.svg),{density:432}).ensureAlpha().raw().toBuffer();
 let pixels=0,bounds={left:840,top:1356,right:0,bottom:0};
 for(let y=0;y<rawBefore.info.height;y++)for(let x=0;x<rawBefore.info.width;x++){
  const i=(y*rawBefore.info.width+x)*4;
  if([0,1,2,3].some(c=>rawBefore.data[i+c]!==rawAfter[i+c])){pixels++;bounds.left=Math.min(bounds.left,x);bounds.top=Math.min(bounds.top,y);bounds.right=Math.max(bounds.right,x+1);bounds.bottom=Math.max(bounds.bottom,y+1);}
 }
 report.cases.push({name:item.name,priorCaseId:item.id,selection:item.selection||null,beforeSvgSha256:sha(before.svg),afterSvgSha256:sha(after.svg),differentPixels6x:pixels,differenceBoundsStage:pixels?Object.fromEntries(Object.entries(bounds).map(([k,v])=>[k,v/6])):null,beforeLayers:before.layers,afterLayers:after.layers});
}
for(const [name,item,region] of [['free-foot','standard-body',[61,191,17,23]],['both-feet','standard-body',[49,188,31,34]],['shoe-contact','F1',[49,194,31,28]],['skirt','F1',[33,87,71,113]],['waist-contact','F1',[52,83,45,59]]]){
 const [x,y,w,h]=region,panels=[];
 for(const [i,version] of saved[item].entries()){
  const input=await sharp(Buffer.from(version.svg),{density:720}).extract({left:x*10,top:y*10,width:w*10,height:h*10}).png().toBuffer();
  panels.push({input:label(i?'R07 AFTER':'R06 BEFORE',w*10),left:i*w*10,top:0},{input,left:i*w*10,top:34});
 }
 await sharp({create:{width:w*20,height:h*10+34,channels:4,background:'#f1eef5'}}).composite(panels).png().toFile(path.join(out,name+'-before-after.png'));
}
const nativeStudy=await json(path.join(out,'native-study/sources.json'));
report.nativeSources=nativeStudy.sources;
report.releaseAudit={heldWork:'Unaccepted earlier R07 source and character/mannequin snapshots preserved in released/held-*; original earlier R07 evidence files left intact.',artDirectionSha256:releaseBaseline.artDirectionSha256,selectedFinding:'QW-R06-01 waist/skirt portion',retainedFinding:'QW-R06-03 foot portion, with a less abrupt arch transition after release audit'};
for(const source of report.nativeSources)if(sha(await fs.readFile(path.join(root,source.sourceFrame)))!==source.sourceFrameSha256)throw Error('Native source changed during author inspection');
const nativeFrame=await fs.readFile(path.join(out,'native-study/1017290-421-original-3x.png'));
const skirtPanels=[{input:label('NATIVE 1017290-421 / waist to hem'),left:0,top:0},{input:nativeFrame,left:0,top:38}];
for(const [i,version] of saved.F1.entries()){
 const crop=await sharp(Buffer.from(version.svg),{density:432}).extract({left:33*6,top:87*6,width:71*6,height:113*6}).resize(420,678,{fit:'contain',background:'#f1eef5'}).png().toBuffer();
 skirtPanels.push({input:label(i?'R07 CURRENT SKIRT':'R06 FROZEN SKIRT'),left:(i+1)*420,top:0},{input:crop,left:(i+1)*420,top:38});
}
await sharp({create:{width:1260,height:724,channels:4,background:'#f1eef5'}}).composite(skirtPanels).png().toFile(path.join(out,'native-informed-skirt-comparison.png'));
const held=await sharp(path.join(out,'held-character.svg'),{density:216}).png().toBuffer();
await sharp({create:{width:840,height:724,channels:4,background:'#f1eef5'}}).composite([{input:label('HELD R07 / UNACCEPTED WIP'),left:0,top:0},{input:held,left:0,top:38},{input:label('RELEASED R07 CURRENT DRAFT'),left:420,top:0},{input:saved.F1[1].png,left:420,top:38}]).png().toFile(path.join(out,'held-to-current-comparison.png'));
report.observations={selectedChange:'Waist-rooted varying-width folds replace the long uniform bars. A separately sewn upper blue leaf has a narrow return, local cast shadow and geometric edge; the cream front ends in small turning pockets above the continuous petticoat.',connectivity:'Skirt waist endpoints and registration retained below the same sash; new blue leaf starts under that waist seam. Its shadow is clipped to the blue skirt beneath. Shoulder, neck, chest, sleeve, wrist, hands, props and shoe bindings remain registered as before.',materials:'Visually confirmed 1001072-442 pressure forks, 1017290-421 long skirt folds, 1018139-421 layered returns, 1031454-442 short dark folds. New Qwen skirt geometry is authored from those construction observations, without source-patch transplantation. Cream cloth uses spreading pressure and soft ridge/valley; blue silk uses shorter returned faces; gold trim stays fine and distinct.',preserved:'Earlier R07 foot and standard rear-pump correction retained, arch kink softened. All other anatomy and head/hand/prop/top layers remain unchanged. Compatible variants share the new bottom while retaining their actual native body and shoe interfaces.',remaining:'QW-R06-01 sleeve drapes and some pattern density remain; QW-R06-02 hair, fan-hand portion of QW-R06-03 and QW-R06-04 ornaments/broad skin planes remain. Bare free foot is still an anatomical interpretation under footwear.',validation:'Fresh source/build/compatibility checks, exact frozen-source and native-source hashes and direct rendered comparisons only. No formal score or new judge sample.'};
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(report,null,2)+'\n');
const index=`<!doctype html><meta charset="utf-8"><title>Qwen R07 author handoff</title><style>body{font:15px Arial;background:#f1eef5;color:#403a50;margin:20px}img{display:block;max-width:100%;margin:12px 0 28px}</style><h1>Qwen R07 released author evidence — native-informed cloth and audited foot</h1><img src="native-study/native-cloth-examples.png"><img src="native-informed-skirt-comparison.png"><img src="held-to-current-comparison.png"><img src="skirt-before-after.png"><img src="waist-contact-before-after.png"><p>Exact signed R06 sources, selections, transforms and target geometry. No resampling or scores. Each comparison uses frozen R06 before and current R07 after.</p><h2>Lifted free foot / both feet / shoe contact</h2>${['free-foot','both-feet','shoe-contact'].map(x=>`<img src="${x}-before-after.png">`).join('')}${items.map(x=>`<h2>${x.name}</h2><img src="${x.name}-comparison.png">`).join('')}<p>Formal freeze, browser acceptance and scoring remain with root and the independent judge.</p>`;
await fs.writeFile(path.join(out,'evidence.html'),index);
const compatibilityChanges=report.compatibleTargets.filter(x=>x.changed.length);
const bodyChange=report.cases.find(x=>x.name==='standard-body');
const handoff=`# Qwen Fashion R07 released author handoff

This is the same R07 draft after explicit team release. Earlier R07 files are unaccepted WIP and remain preserved. This handoff supersedes their intent/build claims with fresh source, native, rendered and compatibility evidence. No score or formal sample is issued.

## Signed critique and exact baseline

- R06 signed report SHA-256: ${report.prior.reportSha256}; input ${proof.inputHash}; judge seed ${proof.seed}.
- All cases, six integration dimensions, fidelity/body dimensions, findings/actions/regressions, confirmed pose and face-switch observations were read. Matching browser boards 01–05 were opened directly across this session; 01 and 04 were reopened for this release.
- Art direction was read at ai-workspace/state/fashion-art-direction.md (SHA-256 ${releaseBaseline.artDirectionSha256}).
- Selected high-priority repair: **QW-R06-01, flat white/blue skirt planes and weak layer returns**. Retained and audited **QW-R06-03, free-foot and pump repair** from the held draft.
- Frozen R06 layer files, transforms and compatible targets are used for every before image; the judge selections and seed are never redrawn.

## Native sources and regions actually viewed

${report.nativeSources.map(n=>'- '+n.id+' / '+n.shape+' / placed path '+n.placedPath+', subpath '+n.subpath+'; stage ROI '+JSON.stringify(n.region)+'. '+n.observation+' Original frame SHA-256 '+n.sourceFrameSha256+'.').join('\n')}

Full original frames, named 6x regions and the source ledger are saved in [native-study](native-study/sources.json). The source-proof boards and original-frame comparison were inspected directly. The new skirt uses these as construction references; **no new native patch or raster is pasted into Qwen**. Previously documented native bodice/sleeve mothers remain unchanged.

## Concrete actual vector changes

1. **skirt / bottom / cream face**: retained the waist seam registration, replaced three full-length straight bars with curved, unequal-width pressure forks and long folds. Their widening and short returns start below the sash; the hem now turns through several small pockets above the petticoat.
2. **skirt / bottom / blue face**: curved and separated the waist-fed light/dark valleys. Added an upper blue leaf beginning under the same waist, with its own curved stop edge, narrow return, clipped cast shadow and fine geometric border. The underlying blue skirt and light petticoat continue independently.
3. **Materials**: cream cloth uses softer spreading pressure and selective ridges; blue silk uses more compact returned planes and local reflection; gold is a narrow woven line. This changes actual geometry and paint organization rather than hiding the old structure under texture.
4. **Held foot/pump audit**: retained the lifted heel/forefoot and local skin planes, softened the overly abrupt arch kink, and retained the standard rear-pump inner quarter that covers the sole-side crease. Support pump, outer shoe silhouettes, jewel, ankle chain and shoe placements remain fixed.
5. **Compatibility**: all twelve existing target variants rebuilt; the new bottom is shared at its original waist registration. Target-native anatomy, top/hand parcels, shoes and bindings remain independent of the authored standard foot.

## Connectivity and unchanged neighbors

- Standard changed versus frozen R06: ${report.changedLayers.join(', ')}.
- Standard byte-identical layers: ${report.unchangedLayers.join(', ')}.
- Six unchanged adjacent anatomy parcels: ${report.anatomy.filter(x=>x.unchanged).map(x=>x.part).join(', ')}. Only standard rear-leg changes; the knee/calf source, feathering transform and proximal endpoint registrations are retained.
- Waist endpoints at the new bottom remain the prior ones; no body or waistband translation. Shadow ownership remains in bottom. Neck, shoulder, chest, sleeves, wrist openings, fan grip and bag chain retain prior geometry and layer order.
- Targets with changed SVG content: ${compatibilityChanges.length}/12; changed keys: ${[...new Set(compatibilityChanges.flatMap(x=>x.changed))].join(', ')}. Native target anatomy and bound shoes remain byte-identical.
- Fixed judge M1/M2/M3 composites at 6x: ${report.cases.filter(x=>/^M[123]$/.test(x.name)).map(x=>x.name+'='+x.differentPixels6x+' changed pixels').join(', ')}.
- M2-bottom-diagnostic additionally replaces bottom on the **same signed M2 native-body-5 arrangement** to inspect the new waist/skirt and shoe reveal. It is labeled author diagnosis and is not substituted for any formal sample.

## Combined before / after evidence

- [Native-informed skirt](native-informed-skirt-comparison.png), [normal F1](F1-comparison.png), [skirt 6x](skirt-before-after.png), [waist connection](waist-contact-before-after.png).
- [Held WIP to released current](held-to-current-comparison.png); original earlier evidence and held source/vector snapshots remain available.
- [Foot](free-foot-before-after.png), [shoe contact](shoe-contact-before-after.png), [standard body](standard-body-comparison.png).
- [M1](M1-comparison.png), [M2](M2-comparison.png), [M3](M3-comparison.png), [same-target bottom diagnostic](M2-bottom-diagnostic-comparison.png).
- [Evidence ledger and exact SVG paths/hashes](evidence.json), [visual index](evidence.html). Corresponding before/after SVGs are retained.

## Fresh validation and limits

Ran node tools/remake/build.mjs qwen, then the existing node tools/remake/characters/qwen-compatibility.mjs. Content, path, ID/reference guards and rendering completed; twelve-target structural validation: ${manifest.validation.valid}. Syntax checks were run for the role generator files. No tests were written or run.

All ${report.protectedR06Files.length} R06 role report/proof/receipt files retain their release-baseline hashes; all referenced frozen/native SVG hashes were rechecked. No shared runtime, catalog/tooling, other role or earlier result was written.

Remaining: the sleeve portion and fuller pattern detail in QW-R06-01; hair in QW-R06-02; fan-palm depth in QW-R06-03; ornaments and broad skin planes in QW-R06-04. Hidden bare-foot anatomy, back seams and animation remain uncertain. Formal freeze, browser acceptance and all scoring remain with root and the independent judge.

Changed sources: qwen.mjs, qwen-compatibility.mjs, qwen-r07-evidence.mjs, qwen-r07-native-study.mjs. All generated draft files remain under ai-workspace/workspace/qwen.
`;
await fs.writeFile(path.join(out,'AUTHOR_HANDOFF.md'),handoff);
console.log(JSON.stringify({changedLayers:report.changedLayers,anatomy:report.anatomy.map(x=>[x.part,x.unchanged]),compatibleTargets:report.compatibleTargets.length,changedCompatibleTargets:report.compatibleTargets.filter(x=>x.changed.length),cases:report.cases.map(x=>[x.name,x.differentPixels6x,x.differenceBoundsStage])}));

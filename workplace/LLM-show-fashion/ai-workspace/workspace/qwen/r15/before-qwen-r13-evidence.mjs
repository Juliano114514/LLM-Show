// Role-local author evidence. Reads the independently frozen sample without changing it.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {strip,namespace,wrap,order} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const role=path.join(root,'ai-workspace/workspace/qwen'),out=path.join(role,'r13');
const runtime=path.join(root,'ai-workspace/runtime'),prior=path.join(root,'results/R12/qwen');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const json=async p=>JSON.parse(await fs.readFile(p,'utf8'));
const proof=await json(path.join(prior,'browser/evidence.json')),review=await json(path.join(prior,'review.json'));
const baseline=await json(path.join(out,'baseline.json'));
const reviewHash=sha(await fs.readFile(path.join(prior,'review.json')));
if(reviewHash!=='a9510f209e510d561309c6c01e4a13ff824f8815b56ef136c4b6fbb4bbcc16f4'||review.reportStatus!=='signed'||review.inputHash!==proof.inputHash)throw Error('Signed R12 baseline mismatch');
const report={purpose:'Qwen R13 author evidence. No scoring, formal freeze or replacement sample.',prior:{reportSha256:reviewHash,inputHash:proof.inputHash,seed:proof.seed,sessionHash:proof.sessionHash,sampleHash:proof.sampleHash},findingIds:review.findings.map(f=>f.id),protectedFiles:[],sourceHashes:{},changedLayers:[],unchangedLayers:[],anatomy:[],compatibleTargets:[],cases:[],switches:[]};
for(const [relative,expected] of Object.entries(baseline.protected)){
 if(sha(await fs.readFile(path.join(root,relative)))!==expected)throw Error('Protected result changed: '+relative);
 report.protectedFiles.push({file:relative,sha256:expected});
}
for(const b of review.evidence.boards)if(sha(await fs.readFile(path.join(prior,b.file)))!==b.sha256)throw Error('Signed board mismatch: '+b.file);
for(const name of ['qwen.mjs','qwen-hair.mjs','qwen-wide-costume.mjs','qwen-standard-grip.mjs','qwen-anatomy.mjs','qwen-compatibility.mjs','qwen-r13-native-study.mjs','qwen-r13-evidence.mjs'])report.sourceHashes[name]=sha(await fs.readFile(new URL(name,import.meta.url)));
for(const key of order){
 const before=proof.full.layers.find(l=>l.slot===key),after=sha(await fs.readFile(path.join(role,'parts',key+'.svg')));
 report[before.sha256===after?'unchangedLayers':'changedLayers'].push(key);
}
for(const part of ['rear-leg','front-leg','torso','neck','left-arm','right-arm','hands']){
 const file='anatomy-parts/'+part+'.svg',hash=sha(await fs.readFile(path.join(role,file)));
 report.anatomy.push({part,sha256:hash,unchanged:hash===baseline.draftBefore[file]});
}
if(report.anatomy.some(x=>!x.unchanged&&!['hands','left-arm'].includes(x.part)))throw Error('Unexpected anatomy edit');
const manifest=await json(path.join(role,'compatibility/manifest.json'));
report.compatibilityValidation=manifest.validation;
if(!manifest.validation.valid)throw Error('Compatibility structure invalid');
const frozenRole=(await json(path.join(runtime,'review-rounds/round-72/catalog.json'))).characters.find(c=>c.id==='qwen');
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
  const inner=namespace(strip(bytes.toString()),'qw-r13-'+i);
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
const regressionNames=['old-top','old-top-bottom','old-top-hands'];
const items=[...proof.cases.map((c,i)=>({name:'M'+(i+1),id:c.caseId,selection:c.mixed,layers:c.mixedLayers,native:c.nativeLayers})),{name:'F1',id:proof.full.caseId,selection:proof.full.selection,layers:proof.full.layers},{name:'standard-body',id:'R12-standard-body',layers:proof.standardBody.layers},...proof.priorRegression.cases.map((c,i)=>({name:regressionNames[i],id:c.caseId,selection:c.selection,layers:c.currentLayers})),{name:'shoulder-attachment',id:'F1 same-pose unobscured author diagnostic',layers:proof.full.layers.filter(l=>['body','top','face','features','hands'].includes(l.slot))}];
const saved={},finalize=process.argv.includes('--finalize');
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
 if(item.native)panels.push({label:'EXACT R12 NATIVE',image:await png((await assemble(item.native,false)).svg)});
 else if(item.name==='F1')panels.push({label:'EXACT FROZEN REFERENCE',image:await fs.readFile(path.resolve(runtime,'.'+proof.references.find(r=>r.kind==='illustration').url))});
 panels.push({label:'FROZEN R12 BEFORE',image:versions[0].image},{label:'CURRENT R13 AFTER',image:versions[1].image});
 await board(item.name+'-comparison.png',panels);
 const a=await sharp(versions[0].image).ensureAlpha().raw().toBuffer({resolveWithObject:true}),b=await sharp(versions[1].image).ensureAlpha().raw().toBuffer();
 let pixels=0,bounds={left:420,top:678,right:0,bottom:0};
 for(let y=0;y<a.info.height;y++)for(let x=0;x<a.info.width;x++){
  const i=(y*a.info.width+x)*4;
  if([0,1,2,3].some(c=>a.data[i+c]!==b[i+c])){pixels++;bounds.left=Math.min(bounds.left,x);bounds.top=Math.min(bounds.top,y);bounds.right=Math.max(bounds.right,x+1);bounds.bottom=Math.max(bounds.bottom,y+1);}
 }
 report.cases.push({name:item.name,priorCaseId:item.id,selection:item.selection||null,beforeSvgSha256:sha(versions[0].svg),afterSvgSha256:sha(versions[1].svg),differentPixels3x:pixels,differenceBoundsStage:pixels?Object.fromEntries(Object.entries(bounds).map(([k,v])=>[k,v/3])):null,beforeLayers:versions[0].layers,afterLayers:versions[1].layers});
}
if(!finalize){
const regions=[['hair','F1',[65,33,56,83]],['braid','F1',[77,48,19,69]],['shoulders','shoulder-attachment',[42,48,63,54]],['sleeve','F1',[29,66,28,81]],['skirt','F1',[37,89,64,111]],['waist','F1',[49,82,51,49]],['palm-body','standard-body',[25,66,32,38]],['mixed-sleeve','M2',[20,63,109,116]],['ivory-overlap','F1',[47,91,32,75]],['blue-tiers','F1',[73,125,39,68]]];
for(const [name,item,roi] of regions)await board(name+'-before-after.png',await Promise.all(saved[item].map(async(v,i)=>({label:i?'R13 CURRENT':'R12 FROZEN',image:await crop(v.svg,roi)}))),roi[2]*6,roi[3]*6);
await board('normal-size-1x-before-after.png',await Promise.all(['F1','M2','standard-body'].flatMap(name=>saved[name].map(async(v,i)=>({label:name+(i?' R13':' R12'),image:await png(v.svg,72)})))),140,226);
const switchPanels=[];
report.renderInspection='Offline author assembly of exact frozen and active SVG layers, not an independent browser acceptance.';
for(const [i,s] of proof.switches.filter(s=>s.step).entries()){
 const result=await assemble(s.layers,true),file='switch-'+i+'-after.svg';
 await fs.writeFile(path.join(out,file),result.svg);
 switchPanels.push({label:['AI FACE / EXPRESSION','NATIVE FACE ONLY','RESTORED AI FACE','NATIVE EXPRESSION ONLY','RESTORED AI EXPRESSION'][i],image:await crop(result.svg,[45,13,57,62])});
 report.switches.push({step:s.step,selection:s.selection,file,sha256:sha(result.svg),layers:result.layers});
}
await board('switch-restore-current.png',switchPanels,342,372);

// Author-only 12x F1/hair-only diagnostic uses the frozen R12 source lists.
const roi=[78,38,62,72];
const hairPanels=[];
for(const current of [false,true])for(const [name,layers] of [['F1',proof.full.layers],['hair-only',proof.full.layers.filter(l=>['front-hair','back-hair'].includes(l.slot))]]){
 const result=await assemble(layers,current),stem='hair12x-'+name+'-'+(current?'after':'before');
 await fs.writeFile(path.join(out,stem+'.svg'),result.svg);const image=await crop(result.svg,roi,12);await fs.writeFile(path.join(out,stem+'.png'),image);
 hairPanels.push({label:(current?'R13 ':'R12 ')+name,image});
}
await board('hair-12x-before-after.png',hairPanels,744,864);
for(const [name,item,roi] of [['palm-body','standard-body',[25,66,32,38]],['palm-F1','F1',[27,66,32,38]],['ivory-waist','F1',[50,92,30,48]]])await board(name+'-before-after.png',await Promise.all(saved[item].map(async(v,i)=>({label:i?'R13 CURRENT':'R12 FROZEN',image:await crop(v.svg,roi,12)}))),roi[2]*12,roi[3]*12);
}else{
 report.renderInspection='Offline exact frozen and active SVG author assembly; finalization reused PNGs only after each complete assembled SVG matched byte-for-byte.';
 for(const [i,state] of proof.switches.filter(s=>s.step).entries()){const result=await assemble(state.layers,true),file='switch-'+i+'-after.svg';if(await fs.readFile(path.join(out,file),'utf8')!==result.svg)throw Error('Stale switch proof');report.switches.push({step:state.step,selection:state.selection,file,sha256:sha(result.svg),layers:result.layers});}
 for(const name of ['hair12x-F1-before','hair12x-F1-after','hair12x-hair-only-before','hair12x-hair-only-after']){const current=name.endsWith('after'),layers=name.includes('hair-only')?proof.full.layers.filter(l=>['back-hair','front-hair'].includes(l.slot)):proof.full.layers;const assembled=await assemble(layers,current);if(await fs.readFile(path.join(out,name+'.svg'),'utf8')!==assembled.svg)throw Error('Stale 12x proof');}
 for(const name of ['hair-12x-before-after.png','palm-body-before-after.png','palm-F1-before-after.png','ivory-waist-before-after.png','mixed-sleeve-before-after.png','switch-restore-current.png'])await fs.access(path.join(out,name));
}
const nativeStudy=await json(path.join(out,'native-study/sources.json'));report.nativeSources=nativeStudy.sources;report.newNativeBorrowing=[];report.retainedNativeBorrowing=nativeStudy.retainedNativeBorrowing;
for(const n of report.nativeSources)if(sha(await fs.readFile(path.join(root,n.sourceFrame)))!==n.sourceFrameSha256)throw Error('Native reference changed');
report.prior.feedbackSha256=sha(await fs.readFile(path.join(prior,'feedback.md')));if(report.prior.feedbackSha256!=='df1696771d34872e751d8c2da461086bd63cabbdb7b744745fa88522b829ca7f')throw Error('Feedback mismatch');
const bodyReference=proof.references.find(r=>r.path==='reference-body-standard.png');const bodyFile=path.resolve(runtime,'.'+bodyReference.url);if(sha(await fs.readFile(bodyFile))!==bodyReference.sha256)throw Error('Body puppet changed');report.bodyReference=bodyReference;
function component(svg,name){const at=svg.indexOf('data-component="'+name+'"');if(at<0)throw Error('Missing '+name);const start=svg.lastIndexOf('<g',at),open=svg.indexOf('>',at)+1;let depth=1;for(const m of svg.slice(open).matchAll(/<\/?g\b[^>]*>/g)){depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;if(!depth)return svg.slice(start,open+m.index+m[0].length);}throw Error('Unclosed '+name);}
report.protectedGoldWraps=[];
for(const item of ['F1','M2','M3']){const c=report.cases.find(c=>c.name===item);for(const side of ['screenLeft','screenRight']){const name='qwen-remake-r08-anatomical-upperarm-band-'+side;const a=await fs.readFile(path.join(root,c.beforeLayers.find(l=>l.slot==='top').file),'utf8'),b=await fs.readFile(path.join(root,c.afterLayers.find(l=>l.slot==='top').file),'utf8');const ca=component(a,name),cb=component(b,name),x=sha(ca),y=sha(cb);let maskOnly=false;
 if(x!==y){const paint=t=>t.replace(/<mask\b[\s\S]*?<\/mask>/g,'');if(sha(paint(ca))!==sha(paint(cb)))throw Error('Gold paint/geometry changed');
  const aa=await sharp(Buffer.from(wrap(ca)),{density:432}).ensureAlpha().raw().toBuffer(),bb=await sharp(Buffer.from(wrap(cb)),{density:432}).ensureAlpha().raw().toBuffer();if(!aa.equals(bb)||!aa.some((v,i)=>i%4===3&&v>0))throw Error('Gold ring rendered pixels changed or empty');maskOnly=true;}
 report.protectedGoldWraps.push({case:item,side,beforeSha256:x,afterSha256:y,paintAndGeometryUnchanged:true,maskOnlySerializationChanged:maskOnly,isolatedRaster6xUnchanged:maskOnly?true:null});}}
report.observations={hair:'R13 reshapes eight connected authored locks into unequal turn heights and radii, including a small hooked upper return, a wider outer arc, tighter inner turns and unequal tapered exits. Same ear-rear origins, cap, left native curl and braid root retained. Braid exchange heights and local reflection colors vary. Fine strokes follow the sampled lock centerlines.',cloth:'Three sleeve return faces now have unequal starts, lengths and widths, plus a short divergent dark valley from the elbow frame. Ivory front lap receives four short converging waist-loaded planes; old skirt silhouette, overlap seam and side tiers stay.',body:'QW-R12-02: only standard raised palm heel/thenar intervention. Local outer contour at source [42,79,6,7] now swells into a cushion and narrows toward the unchanged y86 wrist partition. A short underside and rounded thumb-root light turn replace the thin wedge. Distal curled fingertips, grip [49.3,76.8], wrist [45,82], interface y86 and elbow rotations are unchanged. Same paint feeds independent hands and F1 glove/mask; no target-native anatomy modification.',remaining:'Main curl softness and individual overlap depth still require independent judgment. Braid woven-volume, left curl density, outer cape fields, embroidery and ornaments remain. Chest/hip, elbow and ankle/forefoot body findings were not repaired this round. No independent score or finding closure is claimed.',boundary:'Offline author SVG assembly with exact signed R12 M1 headwear/n6, M2 top+hands/n3 and M3 top/n7 targets. R11 fixed cases replayed from R12 regression ledger. No formal sample or live browser acceptance authored.'};
report.artDirectionSha256=sha(await fs.readFile(path.join(root,'ai-workspace/state/fashion-art-direction.md')));
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(report,null,2)+'\n');
const images=['normal-size-1x-before-after.png','F1-comparison.png','hair-12x-before-after.png','braid-before-after.png','palm-body-before-after.png','palm-F1-before-after.png','mixed-sleeve-before-after.png','ivory-waist-before-after.png','M1-comparison.png','M2-comparison.png','M3-comparison.png','standard-body-comparison.png','switch-restore-current.png'];
await fs.writeFile(path.join(out,'evidence.html'),'<!doctype html><meta charset="utf-8"><title>Qwen R13 author proof</title><style>body{font:15px Arial;background:#f1eef5;color:#403a50;margin:20px}img{display:block;max-width:100%;margin:12px 0 28px}</style><h1>Qwen R13 author proof</h1><p>Exact frozen R12 before and current R13 after. Offline author regression; no score.</p>'+images.map(f=>'<h2>'+f+'</h2><img src="'+f+'">').join(''));
console.log(JSON.stringify({changed:report.changedLayers,unchanged:report.unchangedLayers,anatomy:report.anatomy.map(x=>({part:x.part,unchanged:x.unchanged})),targets:report.compatibleTargets.length,protected:report.protectedFiles.length,goldWraps:report.protectedGoldWraps.length,cases:report.cases.map(c=>({name:c.name,pixels:c.differentPixels3x}))}));

report.authorInspection={signedBoards:['01-mix.png','02-identity.png','03-native-body.png','04-detail.png','05-switch.png','06-regression.png','07-material.png'],sameEditionPuppetVisuallyOpened:true,nativeFramesAndNamedRegionsOpened:true,noScore:true};
report.sourceScope=Object.entries(baseline.sourceBefore).filter(([name,hash])=>report.sourceHashes[name]&&report.sourceHashes[name]!==hash).map(([name])=>name);
const head=[];
for(const [slot,name] of [['back-hair','qwen-native-crown-root'],['front-hair','qwen-round5-flowing-character-swept-cap'],['front-hair','qwen-sculpt-braid-root']]){const layer=proof.full.layers.find(l=>l.slot===slot),a=sha(component(await fs.readFile(frozen(layer),'utf8'),name)),b=sha(component(await fs.readFile(active(layer),'utf8'),name));if(a!==b)throw Error('Protected hair root changed');head.push({slot,component:name,sha256:a});}report.protectedHairHeadComponents=head;
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(report,null,2)+'\n');
const handoff=[
 '# Qwen R13 author handoff',
 'R13 only, after explicit team release. Full signed R12 report and written feedback were read, including the six dimensions, all cases/subitems, current and carried HUM findings, observations, actions and regression conditions. All seven signed browser boards and latest fashion-art-direction.md were inspected. No score, formal freeze or replacement sample was authored.',
 '## Exact baseline',
 'Report SHA-256 '+reviewHash+'; feedback SHA-256 '+report.prior.feedbackSha256+'. Input '+proof.inputHash+'; session '+proof.sessionHash+'; sample '+proof.sampleHash+'; seed '+proof.seed+'. All fourteen active standard pieces matched frozen R12 at start. All '+report.protectedFiles.length+' prior R12 role files remain byte-identical, including receipt. baseline.json and before-qwen*.mjs retain the source baseline. Earlier drafts are retained.',
 '## Selected repairs and actual ownership',
 '**QW-R12-01 / HUM-R08-02 / HUM-R08-06, hair:** '+report.observations.hair,
 '**QW-R12-01 / HUM-R08-01 / HUM-R08-06, cloth:** '+report.observations.cloth,
 '**QW-R12-02, one focused independent-body intervention:** '+report.observations.body,
 'The palm contour edit is in qwen-standard-grip.mjs, not a glove-only overlay. The same continuous source outline is partitioned into anatomy.hands and forearm at y86 and repainted into the F1 glove. The left-arm parcel serialization contains the source path below a complementary clip; its elbow and proximal forearm pixels remain unchanged. The old cushion plane is shortened through source y86–88.7, so a small wrist return paint region also changes as part of the same intervention. Body images and F1 glove closeups preserve the natural held-fan direction; lowered bag palm, fingers and chain remain. No chest/hip, leg or ankle geometry was changed.',
 '## Materials, connections and protected design',
 'Back-hair owns the new curl contours and short valley/peak faces. Front-hair owns the changed braid exchange intervals and reflection depth. Top owns sleeve pressure faces inside the same falling outline and actual per-target elbow-to-hem frame. Bottom owns the new ivory waist valleys, clipped inside the pre-existing overlap leaf. There is no ornament added to hide the revised roots or cloth.',
 'The cold-shoulder cutouts remain open as confirmed by standard JPG/A-Pose. Five gold-wrap subtrees across F1/M2/M3 are byte-identical. F1 screen-left embeds the full arm as an occlusion mask, so palm-source serialization changes inside that mask; all wrap paint/geometry outside the mask is byte-identical and the isolated full wrap renders to identical pixels at 6x. Crown, swept cap and braid root are byte-identical. Shoulder, neck, chest/bodice, elbow, cuff, wrist and waist anchors stay fixed; top and bottom meet on the same seam. The proximal fan arm, y86 hand/forearm boundary, fan grip and prop transforms stay fixed; prop serialization changes because its hand occlusion uses the reshaped palm. The glove uses that same palm so no skin/glove disagreement is introduced. The standard outline extent moves from x125 to x128 because of the outer curl; head/body placement remains fixed.',
 'No new native vector was borrowed. The retained left 1014731-482 crop [0,38,65,48] keeps transform translate(54 45) rotate(12) scale(1.35 1.75) translate(-54 -38). Crown/fringe derivations stay. The rectangular right patches retired in R11 remain retired. Native originals, shared runtime, catalog, contracts, tooling and other roles were read only.',
 '## Visually confirmed references and named regions',
 'Same-edition block/puppet: '+bodyReference.url+'; SHA '+bodyReference.sha256+'. The geometric palm block and puppet thenar/palm thickness informed the small palm heel volume while preserving wrist axis and fan gesture. This is an authored interpretation, not a trace of hidden skin. Signed 03-native-body.png and exact native-body-1/8/9 source assemblies were inspected for thumb-root/palm-to-wrist thickness. Full bodies in signed board 03 are the comparison; saved isolated assemblies document actual visible parcel coverage.',
 ...report.nativeSources.map(n=>'- '+n.id+'; '+n.shape+'; source '+n.sourceFrame+'; region '+JSON.stringify(n.region)+'; SHA '+n.sourceFrameSha256+'. '+n.observation),
 '1026879-482 deep-curl nested returns and 1017281-482 short side curls on signed board 07 informed the different turn radii; 1014731-482/1026875-482 original curl/ponytail regions informed fine curve-following strands. 1001072-442 waist pressure and 1015358-421 short skirt valleys informed the ivory folds. 1017384-448 right sleeve [80,78,34,57] informed elbow/wrist return length. 1031454-442 neck/chest contact planes informed short selective shadows. Exact native sources/shape/path/region/SHA and original frames are retained in native-study/sources.json. These references have different gestures; only their visible surface/volume behavior was used.',
 '## Before/after and regression',
 '[Evidence index](evidence.html) · [Full source/layer hash ledger](evidence.json) · [12x hair](hair-12x-before-after.png) · [Body palm](palm-body-before-after.png) · [F1 glove/fan attachment](palm-F1-before-after.png) · [Sleeves](mixed-sleeve-before-after.png) · [Ivory waist](ivory-waist-before-after.png).',
 'Before is exact frozen R12; after is current generated R13. Normal 1x, full 3x and regional 6x/12x SVG-rendered proof use the same layer arrangement. The hair diagnostic is F1 and hair-only at stage [78,38,62,72]; it is author regression, not a judge supplement. Fixed R12 M1 headwear/native-body-6, M2 top+hands/native-body-3, M3 top/native-body-7 retain the exact signed selections. R11 fixed top/top+bottom/top+hands cases replay their actual R12 layers from the signed regression ledger. No old hair case is mislabeled as this round M2.',
 'Changed standard pieces: '+report.changedLayers.join(', ')+'. Unchanged pieces: '+report.unchangedLayers.join(', ')+'. Anatomy unchanged: '+report.anatomy.filter(a=>a.unchanged).map(a=>a.part).join(', ')+'. Changes in hands/left-arm serialization are from one standard grip function. All twelve compatible target geometry hashes and target anatomy are unchanged. Face-only and expression-only switches/restores are assembled independently from the exact signed layer lists; live browser acceptance remains the judge responsibility.',
 '## Validation and remaining issues',
 'Required node tools/remake/build.mjs qwen completed. Existing node tools/remake/characters/qwen-compatibility.mjs rebuilt all twelve role targets. Source freshness, standard-layer hashes, compatibility structure, protected gold/root subtrees and signed evidence hashes were checked. Syntax checked; no tests added or run. Offline author proof does not constitute a new score or independent visual acceptance.',
 report.observations.remaining+' QW-R12-02 remains partly open: shoulder/chest/hip planes, elbow/ankle transitions and forefoot need future verification. The revised palm itself also needs independent judgment in naked body and F1 glove at normal/6x size. Quiet cape fields, skirt lower regions, bead/flower ornaments and reference fidelity remain review locations. Hidden back, unselected wardrobe combinations and animations were not exhaustively checked.',
 'Modified implementation sources: '+report.sourceScope.join(', ')+'. Added role-only qwen-r13-native-study.mjs and qwen-r13-evidence.mjs. Generated proof/draft stays inside ai-workspace/workspace/qwen. No prior result was altered.'
].join('\n\n')+'\n';
await fs.writeFile(path.join(out,'AUTHOR_HANDOFF.md'),handoff);

const bodyDifference=report.cases.find(c=>c.name==='standard-body').differenceBoundsStage;
if(!bodyDifference||bodyDifference.left<25||bodyDifference.top<66||bodyDifference.right>57||bodyDifference.bottom>104)throw Error('Independent body change escaped the focused palm region');
const beforeArm=frozen(proof.full.layers.find(l=>l.slot==='body')).replace(/parts[\\/]body.svg$/,'anatomy-parts/left-arm.svg');
const armA=await sharp(await fs.readFile(beforeArm),{density:216}).ensureAlpha().raw().toBuffer(),armB=await sharp(await fs.readFile(path.join(role,'anatomy-parts/left-arm.svg')),{density:216}).ensureAlpha().raw().toBuffer();
let wristPixels=0,wristBounds={left:140,top:226,right:0,bottom:0};
for(let y=0;y<678;y++)for(let x=0;x<420;x++){const at=(y*420+x)*4;if([0,1,2,3].some(c=>armA[at+c]!==armB[at+c])){wristPixels++;const sx=x/3,sy=y/3;if(sx<30||sx>34||sy<84||sy>87.5)throw Error('Arm paint changed outside local palm-to-wrist return');wristBounds.left=Math.min(wristBounds.left,sx);wristBounds.top=Math.min(wristBounds.top,sy);wristBounds.right=Math.max(wristBounds.right,(x+1)/3);wristBounds.bottom=Math.max(wristBounds.bottom,(y+1)/3);}}
report.focusedBody={differenceBoundsStage:bodyDifference,adjacentElbowAndProximalForearmUnchanged:true,localWristReturnPixels3x:wristPixels,localWristBoundsStage:wristBounds,palmSource:'qwen-standard-grip.mjs',jointInterfaceY:86};
report.proofRegions={hair12x:[78,38,62,72],bodyPalm12x:[25,66,32,38],F1Palm12x:[27,66,32,38],ivoryWaist12x:[50,92,30,48]};
report.artifacts=[];for(const file of [...images,'AUTHOR_HANDOFF.md','native-study/sources.json'])report.artifacts.push({file,sha256:sha(await fs.readFile(path.join(out,file)))});
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({bodyDifference,adjacentElbowAndProximalForearmUnchanged:true,artifactHashes:report.artifacts.length}));

// Role-local author evidence. Reads the independently frozen sample without changing it.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {strip,namespace,wrap,order} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const role=path.join(root,'ai-workspace/workspace/qwen'),out=path.join(role,'r14');
const runtime=path.join(root,'ai-workspace/runtime'),prior=path.join(root,'results/R13/qwen');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const json=async p=>JSON.parse(await fs.readFile(p,'utf8'));
const proof=await json(path.join(prior,'browser/evidence.json')),review=await json(path.join(prior,'review.json'));
const baseline=await json(path.join(out,'baseline.json'));
const reviewHash=sha(await fs.readFile(path.join(prior,'review.json')));
if(reviewHash!=='5c5858822d1073b6b2cd2bad9adf78e2be31a76d151bb261ba63a6ac50b94314'||review.reportStatus!=='signed'||review.inputHash!==proof.inputHash)throw Error('Signed R13 baseline mismatch');
const report={purpose:'Qwen R14 author evidence. No scoring, formal freeze or replacement sample.',prior:{reportSha256:reviewHash,inputHash:proof.inputHash,seed:proof.seed,sessionHash:proof.sessionHash,sampleHash:proof.sampleHash},findingIds:review.findings.map(f=>f.id),protectedFiles:[],sourceHashes:{},changedLayers:[],unchangedLayers:[],anatomy:[],compatibleTargets:[],cases:[],switches:[]};
for(const [relative,expected] of Object.entries(baseline.protected)){
 if(sha(await fs.readFile(path.join(root,relative)))!==expected)throw Error('Protected result changed: '+relative);
 report.protectedFiles.push({file:relative,sha256:expected});
}
for(const b of review.evidence.boards)if(sha(await fs.readFile(path.join(prior,b.file)))!==b.sha256)throw Error('Signed board mismatch: '+b.file);
for(const name of ['qwen.mjs','qwen-hair.mjs','qwen-wide-costume.mjs','qwen-standard-grip.mjs','qwen-anatomy.mjs','qwen-compatibility.mjs','qwen-r14-native-study.mjs','qwen-r14-evidence.mjs'])report.sourceHashes[name]=sha(await fs.readFile(new URL(name,import.meta.url)));
for(const key of order){
 const before=proof.full.layers.find(l=>l.slot===key),after=sha(await fs.readFile(path.join(role,'parts',key+'.svg')));
 report[before.sha256===after?'unchangedLayers':'changedLayers'].push(key);
}
for(const part of ['rear-leg','front-leg','torso','neck','left-arm','right-arm','hands']){
 const file='anatomy-parts/'+part+'.svg',hash=sha(await fs.readFile(path.join(role,file)));
 report.anatomy.push({part,sha256:hash,unchanged:hash===baseline.draftBefore[file]});
}
if(report.anatomy.some(x=>!x.unchanged&&!['rear-leg'].includes(x.part)))throw Error('Unexpected anatomy edit');
const manifest=await json(path.join(role,'compatibility/manifest.json'));
report.compatibilityValidation=manifest.validation;
if(!manifest.validation.valid)throw Error('Compatibility structure invalid');
const frozenRole=(await json(path.join(runtime,'review-rounds/round-73/catalog.json'))).characters.find(c=>c.id==='qwen');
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
  const inner=namespace(strip(bytes.toString()),'qw-r14-'+i);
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
const regressionNames=['old-headwear','old-top-hands','old-top'];
const items=[...proof.cases.map((c,i)=>({name:'M'+(i+1),id:c.caseId,selection:c.mixed,layers:c.mixedLayers,native:c.nativeLayers})),{name:'F1',id:proof.full.caseId,selection:proof.full.selection,layers:proof.full.layers},{name:'standard-body',id:'R13-standard-body',layers:proof.standardBody.layers},...proof.priorRegression.cases.map((c,i)=>({name:regressionNames[i],id:c.caseId,selection:c.selection,layers:c.currentLayers})),{name:'shoulder-attachment',id:'F1 same-pose unobscured author diagnostic',layers:proof.full.layers.filter(l=>['body','top','face','features','hands'].includes(l.slot))}];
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
 if(item.native)panels.push({label:'EXACT R13 NATIVE',image:await png((await assemble(item.native,false)).svg)});
 else if(item.name==='F1')panels.push({label:'EXACT FROZEN REFERENCE',image:await fs.readFile(path.resolve(runtime,'.'+proof.references.find(r=>r.kind==='illustration').url))});
 panels.push({label:'FROZEN R13 BEFORE',image:versions[0].image},{label:'CURRENT R14 AFTER',image:versions[1].image});
 await board(item.name+'-comparison.png',panels);
 const a=await sharp(versions[0].image).ensureAlpha().raw().toBuffer({resolveWithObject:true}),b=await sharp(versions[1].image).ensureAlpha().raw().toBuffer();
 let pixels=0,bounds={left:420,top:678,right:0,bottom:0};
 for(let y=0;y<a.info.height;y++)for(let x=0;x<a.info.width;x++){
  const i=(y*a.info.width+x)*4;
  if([0,1,2,3].some(c=>a.data[i+c]!==b[i+c])){pixels++;bounds.left=Math.min(bounds.left,x);bounds.top=Math.min(bounds.top,y);bounds.right=Math.max(bounds.right,x+1);bounds.bottom=Math.max(bounds.bottom,y+1);}
 }
 report.cases.push({name:item.name,priorCaseId:item.id,selection:item.selection||null,beforeSvgSha256:sha(versions[0].svg),afterSvgSha256:sha(versions[1].svg),differentPixels3x:pixels,differenceBoundsStage:pixels?Object.fromEntries(Object.entries(bounds).map(([k,v])=>[k,v/3])):null,beforeLayers:versions[0].layers,afterLayers:versions[1].layers});
}

report.renderInspection='Offline author assembly of exact signed R13 and current Qwen layers. No formal score, sample or live browser acceptance.';
const regions=[['braid','F1',[78,47,17,58],12],['blue-panels','F1',[72,95,38,96],8],['skirt','M1',[23,91,96,115],6],['sleeves','M3',[22,60,105,118],4],['body-foot','standard-body',[61,192,18,23],16],['F1-pump','F1',[50,192,29,30],12],['waist','F1',[49,86,49,56],6]];
if(!finalize){
 for(const [name,item,roi,scale]of regions)await board(name+'-before-after.png',await Promise.all(saved[item].map(async(v,i)=>({label:i?'R14 CURRENT':'R13 FROZEN',image:await crop(v.svg,roi,scale)}))),roi[2]*scale,roi[3]*scale);
 await board('normal-size-1x-before-after.png',await Promise.all(['F1','M2','standard-body'].flatMap(name=>saved[name].map(async(v,i)=>({label:name+(i?' R14':' R13'),image:await png(v.svg,72)})))),140,226);
}
const switchPanels=[];
for(const [i,state]of proof.switches.filter(s=>s.step).entries()){
 const result=await assemble(state.layers,true),file='switch-'+i+'-after.svg';
 if(finalize&&await fs.readFile(path.join(out,file),'utf8')!==result.svg)throw Error('Stale switch proof');
 await fs.writeFile(path.join(out,file),result.svg);report.switches.push({step:state.step,selection:state.selection,file,sha256:sha(result.svg),layers:result.layers});
 if(!finalize)switchPanels.push({label:['AI FACE / EXPRESSION','NATIVE FACE ONLY','RESTORED AI FACE','NATIVE EXPRESSION ONLY','RESTORED AI EXPRESSION'][i],image:await crop(result.svg,[45,13,57,62],6)});
}
if(!finalize)await board('switch-restore-current.png',switchPanels,342,372);
report.hairDiagnostic={crop:[78,38,62,72],scale:12,columns:['F1','exact selected R13 M2 / native-body-2','F1 hair-only'],rows:[]};
const hairPanels=[];
for(const current of [false,true]){
 const row=[];
 for(const [name,layers]of [['F1',proof.full.layers],['M2',proof.cases[1].mixedLayers],['hair-only',proof.full.layers.filter(l=>['front-hair','back-hair'].includes(l.slot))]]){
  const result=await assemble(layers,current),stem='hair12x-'+name+'-'+(current?'after':'before');
  if(finalize&&await fs.readFile(path.join(out,stem+'.svg'),'utf8')!==result.svg)throw Error('Stale hair diagnostic');
  await fs.writeFile(path.join(out,stem+'.svg'),result.svg);row.push({name,svg:stem+'.svg',sha256:sha(result.svg),layers:result.layers});
  if(!finalize){const image=await crop(result.svg,[78,38,62,72],12);await fs.writeFile(path.join(out,stem+'.png'),image);hairPanels.push({label:(current?'R14 ':'R13 ')+name,image});}
 }
 report.hairDiagnostic.rows.push({current,panels:row});
}
if(!finalize)await board('hair-12x-before-after.png',hairPanels,744,864);
const study=await json(path.join(out,'native-study/sources.json'));report.nativeSources=study.sources;report.bodyReference=study.bodyReference;report.newNativeBorrowing=[];report.retainedNativeBorrowing=study.retainedNativeBorrowing;
for(const n of study.sources)if(sha(await fs.readFile(path.join(root,n.sourceFrame)))!==n.sourceFrameSha256)throw Error('Native source changed: '+n.id);
const bodyRef=proof.references.find(r=>r.path==='reference-body-standard.png');if(sha(await fs.readFile(path.resolve(runtime,'.'+bodyRef.url)))!==bodyRef.sha256)throw Error('Body reference mismatch');
report.prior.feedbackSha256=sha(await fs.readFile(path.join(prior,'feedback.md')));if(report.prior.feedbackSha256!=='9d691928d31ffc12d85479fa68bd5310d4dde88454788a0803f359d4b5a530d1')throw Error('Feedback changed');
function component(svg,name){const at=svg.indexOf('data-component="'+name+'"');if(at<0)throw Error('Missing component '+name);const start=svg.lastIndexOf('<g',at),open=svg.indexOf('>',at)+1;let depth=1;for(const m of svg.slice(open).matchAll(/<\/?g\b[^>]*>/g)){depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;if(!depth)return svg.slice(start,open+m.index+m[0].length);}throw Error('Unclosed '+name);}
report.protectedComponents=[];
async function sameComponent(before,after,name,context){const a=sha(component(before,name)),b=sha(component(after,name));if(a!==b)throw Error('Protected component changed '+context+'/'+name);report.protectedComponents.push({context,component:name,sha256:a,unchanged:true});}
for(const name of ['F1','M3','old-top']){const item=report.cases.find(c=>c.name===name),a=await fs.readFile(path.join(root,item.beforeLayers.find(l=>l.slot==='top').file),'utf8'),b=await fs.readFile(path.join(root,item.afterLayers.find(l=>l.slot==='top').file),'utf8');for(const side of ['screenLeft','screenRight'])await sameComponent(a,b,'qwen-remake-r08-anatomical-upperarm-band-'+side,name);}
for(const [slot,name]of [['back-hair','qwen-native-crown-root'],['front-hair','qwen-round5-flowing-character-swept-cap'],['front-hair','qwen-sculpt-braid-root']]){const layer=proof.full.layers.find(l=>l.slot===slot);await sameComponent(await fs.readFile(frozen(layer),'utf8'),await fs.readFile(active(layer),'utf8'),name,'F1 hair');}
const shoeLayer=proof.full.layers.find(l=>l.slot==='shoes');await sameComponent(await fs.readFile(frozen(shoeLayer),'utf8'),await fs.readFile(active(shoeLayer),'utf8'),'qwen-remake-forward-pump','F1 shoes');
const bodyBounds=report.cases.find(c=>c.name==='standard-body').differenceBoundsStage;if(!bodyBounds||bodyBounds.left<62||bodyBounds.top<201||bodyBounds.right>76||bodyBounds.bottom>213)throw Error('Body change escaped rear forefoot');
report.focusedBody={responsibleSource:'qwen.mjs / standardRearFoot',differenceBoundsStage:bodyBounds,preserved:'Original calf and transition y194.7-198.1, ankle contour through y202.78, heel, supporting leg, both arms/palms and torso; lifted inward gesture retained.'};
report.artDirectionSha256=sha(await fs.readFile(path.join(root,'ai-workspace/state/fashion-art-direction.md')));
report.sourceScope=Object.entries(baseline.sourceBefore).filter(([n,h])=>report.sourceHashes[n]&&report.sourceHashes[n]!==h).map(([n])=>n);
report.observations={
 hair:'QW-R13-01 / HUM-R08-02/06: R13 thin continuous shoulder curls remain byte-identical in back-hair. Front-hair braid has new unequal crossing heights, independently swelling and narrowing continuous ribbons, changing reflection peak positions and seven short fibres on each actual crossing curve. Existing root, cap, tie and loose tails keep registration. No new ornaments or native patches.',
 cloth:'QW-R13-01 / HUM-R08-01/06: upper, middle and lower blue skirt leaves replace long similar reflection peaks with shorter curved pressure faces, separate dark returned wedges and interrupted edge glints. Middle/lower gradient peaks are subdued. Each face follows the existing waist/preceding overlap suspension; silhouette, hems, trim and actual waist connection stay fixed. Sleeve return faces have different reflection values/edge widths according to depth instead of equal three repeated peaks.',
 body:'QW-R13-02: one standard-only free forefoot intervention. Original distal toe run is shortened about one stage unit; the toe pad becomes rounder and fuller, with a convex dorsal cushion and separate short warm sole wall. Calf, ankle, heel registration, foot axis, support leg and all hand/arm anatomy stay. The rear pump retains its outer silhouette, jewel, ankle chain and placement; only one inner vamp curve control is resewn to the new instep. Target-native bodies and target pumps are unchanged.',
 remaining:'Braid woven volume and reference likeness still require independent judgment. Some long curl trajectories remain regular; R13 thin curls are intentionally retained. Quiet cape fields, white skirt lower regions, fine embroidery and hat/bead ornaments remain simplified. Thin palm, shoulder/chest/hip planes and other elbow/ankle findings are not repaired here; the changed free forefoot itself needs independent anatomy/shoe review.',
 boundary:'Exact frozen R13 M1 bottom/native6, M2 grouped hair/native2, M3 top+hands/native5, F1 and independent body. R12 fixed cases replay their actual R13 layers from the signed prior-regression ledger. Offline SVG proof is author regression only, not a new formal sample or score.'};
report.authorInspection={signedBoards:['01-mix.png','02-identity.png','03-native-body.png','04-detail.png','05-switch.png','06-regression.png','07-material.png'],sameEditionBlockPuppetOpened:true,nativeSourcesAndNamedRegionsOpened:true,noScores:true};
const images=['normal-size-1x-before-after.png','F1-comparison.png','M1-comparison.png','M2-comparison.png','M3-comparison.png','braid-before-after.png','hair-12x-before-after.png','blue-panels-before-after.png','skirt-before-after.png','sleeves-before-after.png','body-foot-before-after.png','F1-pump-before-after.png','standard-body-comparison.png','switch-restore-current.png'];
for(const f of images)await fs.access(path.join(out,f));
await fs.writeFile(path.join(out,'evidence.html'),'<!doctype html><meta charset="utf-8"><title>Qwen R14 author proof</title><style>body{font:15px Arial;background:#f1eef5;color:#403a50;margin:20px}img{display:block;max-width:100%;margin:12px 0 28px}</style><h1>Qwen R14 author proof</h1><p>Exact signed R13 before; current R14 after. Same target selections and registration. No scores or formal sample.</p>'+images.map(f=>'<h2>'+f+'</h2><img src="'+f+'">').join(''));
const handoff=[
 '# Qwen R14 author handoff',
 'R14 only after explicit team release. Complete current signed R13 report and full written feedback were read, including all cases, dimensions/subitems, findings, observations, actions, carried HUM priorities and regression conditions. Seven matching browser boards and latest fashion-art-direction.md were inspected. No score, formal freeze or new sample authored.',
 '## Exact frozen baseline',
 'review.json SHA-256 '+reviewHash+'; feedback.md SHA-256 '+report.prior.feedbackSha256+'. Input '+proof.inputHash+'; session '+proof.sessionHash+'; sample '+proof.sampleHash+'; seed '+proof.seed+'. All fourteen active standard layers matched exact frozen R13 before editing. All '+report.protectedFiles.length+' protected R13 role files retain their hashes, including the receipt. Source snapshots and draft hashes are in baseline.json and before-qwen*.mjs; earlier draft files are kept.',
 '## Named actual repairs',
 '**Front hair / braid:** '+report.observations.hair,
 '**Bottom and top / material depth:** '+report.observations.cloth,
 '**Independent body / rear forefoot:** '+report.observations.body,
 'This is a source contour repair in standardRearFoot, not a painted shadow alone. Nude before/after shows the shorter rounded toe pad and its distinct sole return. F1 before/after shows the resewn inner vamp with the same pump outline and chain/jewel. The body difference is confined to stage '+JSON.stringify(bodyBounds)+'. The original standard calf mesh/feathered blend and proximal ankle are retained. No other anatomy parcel changes. The R13 palm/cushion repair and its short wrist shadow are protected.',
 '## Materials and connectivity',
 'The braid keeps three continuously routed strands; reflected peaks terminate within each strand, dark crossing faces establish which ribbon passes behind. The changed strand widths and phases begin below the same head/ear root and end at the same tie. Back-hair, including the repaired thin curls and left native crop, is byte-identical. Cap, crown and braid-root subtrees are byte-identical.',
 'Blue skirt pressure faces are clipped to each existing sewn leaf. The folds open from waist/upper overlap suspension and end at short returned faces before the original gold edge. The sleeve geometry and shoulder/elbow/cuff/hem anchors are unchanged; only its local returned-face light values and edge widths differ. Shoulder opening, six checked gold wraps, neck/chest/bodice joint, sleeve/wrist overlap and waist seam remain. Metal has narrow warm peaks; cloth returns use cool dark cavities and localized softer reflections. No extra ornament hides a joint.',
 'The same-edition lifted rear foot direction and weight-bearing forward leg remain; the nude rear forefoot volume turns inside the existing leather pump. The front leg/pump is byte-identical. Compatibility uses each target native body/hand/foot, so none inherits the standard foot intervention. All twelve target geometry hashes and anatomy parcels are unchanged.',
 '## Visually confirmed references',
 'Same-edition block/puppet: '+bodyRef.url+'; SHA '+bodyRef.sha256+'. Visually inspected geometric foot block and puppet raised rear ankle/instep/forefoot planes; the lifted inward axis informs the source contour without tracing hidden anatomy. Standard JPG and A-Pose in signed02 confirm gesture, shoes, cold shoulder and identity. Signed03 provides complete native-body-1/8/9 comparison; native-body-1 visible toe/heel pad is the closest exposed style reference. The saved isolated native-body-8/9 assemblies cover upper-body parcels and do not prove a foot; no missing feet were inferred.',
 ...study.sources.map(n=>'- '+n.id+'; '+n.shape+'; source '+n.sourceFrame+'; ROI '+JSON.stringify(n.region)+'; SHA '+n.sourceFrameSha256+'. '+n.observation),
 '1014731-482 original shape0 p14.s0 [71,48,11,22] and signed curled [43,37,65,71] show unequal small curl valleys; 1026875-482 original shape0 p6.s0 [67,14,17,51] and signed 1014947-482 [46,20,55,90] show root merging and uneven fibre separation. They inform authored braid width/short strand paint; no new geometry transplant. 1001072-442 [71,90,11,16] waist pressure, 1015358-421 [45,90,51,38] layered dark folds, 1017384-448 [80,78,34,57] elbow-to-wrist return and 1031454-442 [56,52,37,27] neck/chest contact planes were visually inspected for material and attachment behavior. Exact native shape/path/subpath and frozen/native hashes are in native-study/sources.json.',
 'No new native vectors borrowed. Retained left 1014731-482 region [0,38,65,48] keeps transform translate(54 45) rotate(12) scale(1.35 1.75) translate(-54 -38). Existing crown/fringe/clothing derivations remain; previously retired right native rectangles remain retired. No original source asset was edited.',
 '## Exact before/after and regression',
 '[Evidence index](evidence.html) · [Source/layer/hash ledger](evidence.json) · [Braid](braid-before-after.png) · [Blue leaves](blue-panels-before-after.png) · [Sleeves](sleeves-before-after.png) · [Independent body foot](body-foot-before-after.png) · [F1 pump attachment](F1-pump-before-after.png).',
 'Normal 1x, full 3x and direct SVG 4x/6x/8x/12x/16x details compare frozen R13 to active R14 without moving diagnostic layers. The 12x stage [78,38,62,72] uses F1, the exact selected current R13 M2 hair/body2 case, and F1 hair-only. The fixed cases remain qwen--r73--bottom--n3 (native-body-6), qwen--r73--pair-back-hair_front-hair--n2 (native-body-2), and qwen--r73--pair-top_hands--n4 (native-body-5). Older R12 headwear/top+hands/top cases replay the R13 actual layers for author regression. Formal sample remains independently locked.',
 'Changed standard pieces: '+report.changedLayers.join(', ')+'. Byte-identical standard pieces: '+report.unchangedLayers.join(', ')+'. Anatomy unchanged: '+report.anatomy.filter(a=>a.unchanged).map(a=>a.part).join(', ')+'. Protected gold/head/front-pump components: '+report.protectedComponents.length+'. Face-only and expression-only switches/restores use the exact signed lists; head/ear/jaw connections keep registration.',
 '## Validation and limits',
 'Required node tools/remake/build.mjs qwen completed; existing node tools/remake/characters/qwen-compatibility.mjs rebuilt twelve targets. Compatibility structure, source/standard hash freshness, exact target geometry, signed boards and protected result hashes checked. Syntax checked. No tests added or run. These are offline author SVG proofs, not live browser or independent acceptance.',
 'Remaining: '+report.observations.remaining+' The body gate is not self-certified. Hidden back, all wardrobe combinations and animations were not exhausted. Root/judge owns the next freeze, browser acceptance and scores.',
 'Modified implementation sources: '+report.sourceScope.join(', ')+'. Added role-only qwen-r14-native-study.mjs and qwen-r14-evidence.mjs. All generated files stay under ai-workspace/workspace/qwen. Prior results, shared runtime/catalog/contracts/tooling and other roles were not written.'
].join('\n\n')+'\n';
await fs.writeFile(path.join(out,'AUTHOR_HANDOFF.md'),handoff);
report.artifacts=[];for(const f of [...images,'AUTHOR_HANDOFF.md','native-study/sources.json'])report.artifacts.push({file:f,sha256:sha(await fs.readFile(path.join(out,f)))});
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({changed:report.changedLayers,unchanged:report.unchangedLayers,anatomy:report.anatomy.map(a=>({part:a.part,unchanged:a.unchanged})),targets:report.compatibleTargets.length,protected:report.protectedFiles.length,components:report.protectedComponents.length,bodyBounds,artifacts:report.artifacts.length,cases:report.cases.map(c=>({name:c.name,pixels:c.differentPixels3x}))}));

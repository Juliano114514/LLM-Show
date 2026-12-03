// Qwen-only author regression. Reads the judge's exact frozen R14 arrangement.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {strip,namespace,wrap,order} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const role=path.join(root,'ai-workspace/workspace/qwen'),out=path.join(role,'r15'),runtime=path.join(root,'ai-workspace/runtime');
const prior=path.join(root,'results/R14/qwen');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const read=async p=>fs.readFile(p),json=async p=>JSON.parse(await fs.readFile(p,'utf8'));
const baseline=await json(path.join(out,'baseline.json')),review=await json(path.join(prior,'review.json')),proof=await json(path.join(prior,'browser/evidence.json'));
const reportSha256=sha(await read(path.join(prior,'review.json'))),feedbackSha256=sha(await read(path.join(prior,'feedback.md')));
if(reportSha256!=='11c9b5965d3ed3cbcac068eee2f8c73a6aeb1b949400a09d52b49cc57cd44ecd'||feedbackSha256!=='02d5cdbe3fdb458a8f44f807e8964f245fe091e231222b46da662e950afff6c8'||review.reportStatus!=='signed'||proof.inputHash!==review.inputHash)throw Error('Signed R14 mismatch');
const report={purpose:'R15 Qwen author evidence only; no score, new sample, formal freeze or acceptance.',prior:{reportSha256,feedbackSha256,inputHash:proof.inputHash,sessionHash:proof.sessionHash,sampleHash:proof.sampleHash,seed:proof.seed},findingIds:review.findings.map(f=>f.id),protectedFiles:[],sourceHashes:{},changedLayers:[],unchangedLayers:[],anatomy:[],compatibleTargets:[],cases:[],switches:[],protectedComponents:[]};
for(const [f,h]of Object.entries(baseline.protected)){if(sha(await read(path.join(root,f)))!==h)throw Error('Prior result changed '+f);report.protectedFiles.push({file:f,sha256:h});}
for(const b of review.evidence.boards)if(sha(await read(path.join(prior,b.file)))!==b.sha256)throw Error('Signed board changed '+b.file);
for(const name of ['qwen.mjs','qwen-anatomy.mjs','qwen-standard-grip.mjs','qwen-hair.mjs','qwen-wide-costume.mjs','qwen-compatibility.mjs','qwen-r15-native-study.mjs','qwen-r15-evidence.mjs'])report.sourceHashes[name]=sha(await read(new URL(name,import.meta.url)));
for(const key of order){const l=proof.full.layers.find(l=>l.slot===key);report[sha(await read(path.join(role,'parts',key+'.svg')))===l.sha256?'unchangedLayers':'changedLayers'].push(key);}
for(const key of ['rear-leg','front-leg','torso','neck','left-arm','right-arm','hands']){const file=path.join(role,'anatomy-parts',key+'.svg'),hash=sha(await read(file));report.anatomy.push({part:key,sha256:hash,unchanged:hash===baseline.draftBefore[path.relative(root,file)]});}
if(report.anatomy.some(a=>!a.unchanged&&!['hands','left-arm'].includes(a.part)))throw Error('Unrelated anatomy edit');
const manifest=await json(path.join(role,'compatibility/manifest.json'));
if(!manifest.validation.valid||manifest.sourceRound!==75)throw Error('Compatibility invalid or stale');
report.compatibilityValidation=manifest.validation;
const frozenRole=(await json(path.join(runtime,'review-rounds/round-74/catalog.json'))).characters.find(c=>c.id==='qwen');
for(const f of ['qwen.mjs','qwen-standard-grip.mjs','qwen-hair.mjs','qwen-wide-costume.mjs','qwen-compatibility.mjs'])if(manifest.codeHashes[f]!==report.sourceHashes[f])throw Error('Stale source '+f);
for(const key of order)if(manifest.standardLayerHashes[key]!==sha(await read(path.join(role,'parts',key+'.svg'))))throw Error('Stale standard '+key);
for(const [id,pose]of Object.entries(manifest.poses)){
 if(pose.targetGeometryHash!==frozenRole.compatibility.poses[id].targetGeometryHash)throw Error('Native target changed '+id);
 const changed=[];
 for(const [group,files]of [['layers',pose.layers],['anatomy',pose.anatomy]])for(const [key,file]of Object.entries(files)){
  const f=path.join(role,'compatibility',file);if(sha(await read(f))!==baseline.draftBefore[path.relative(root,f)])changed.push(group+'.'+key);
 }
 if(changed.some(k=>!['layers.front-hair','layers.back-hair','layers.top'].includes(k)))throw Error('Unexpected compatibility edit '+id+' '+changed);
 report.compatibleTargets.push({pose:id,targetGeometryHash:pose.targetGeometryHash,changed});
}
const frozen=l=>path.resolve(runtime,'.'+l.path);
function active(l){if(l.source!=='ai')return frozen(l);const relative=l.path.split('/ai/qwen/')[1]?.replace(/^v-[^/]+\//,'');if(!relative||relative.includes('..'))throw Error('Invalid role path');return path.join(role,relative);}
async function assemble(layers,current){const ledger=[],markup=[];for(const [i,l]of layers.entries()){
 const file=current?active(l):frozen(l),bytes=await read(file),hash=sha(bytes);if((!current||l.source!=='ai')&&hash!==l.sha256)throw Error('Frozen layer changed '+l.path);
 ledger.push({...l,file:path.relative(root,file),sha256:hash});const inner=namespace(strip(bytes.toString()),'qw-r15-'+i);markup.push(l.transform?`<g transform="${l.transform}">${inner}</g>`:inner);
}return {svg:wrap(markup.join('')),layers:ledger};}
const label=(s,w)=>Buffer.from(`<svg width="${w}" height="30"><text x="${w/2}" y="21" text-anchor="middle" font-family="Arial" font-size="12" fill="#453c55">${s}</text></svg>`);
const png=async(svg,scale=3)=>sharp(Buffer.from(svg),{density:72*scale}).png().toBuffer();
async function crop(svg,roi,scale){const[x,y,w,h]=roi;return sharp(Buffer.from(svg),{density:72*scale}).extract({left:x*scale,top:y*scale,width:w*scale,height:h*scale}).png().toBuffer();}
const images=[];
async function board(file,panels,w=420,h=678){const composite=[];for(const[i,p]of panels.entries()){composite.push({input:label(p.label,w),left:i*w,top:0},{input:await sharp(p.image).resize(w,h,{fit:'contain',background:'#f1eef5'}).png().toBuffer(),left:i*w,top:34});}await sharp({create:{width:panels.length*w,height:h+40,channels:4,background:'#f1eef5'}}).composite(composite).png().toFile(path.join(out,file));images.push(file);}
const items=[...proof.cases.map((c,i)=>({name:'M'+(i+1),id:c.caseId,selection:c.mixed,layers:c.mixedLayers,native:c.nativeLayers})),{name:'F1',id:proof.full.caseId,selection:proof.full.selection,layers:proof.full.layers},{name:'standard-body',id:'signed R14 independent body',layers:proof.standardBody.layers},...proof.priorRegression.cases.map((c,i)=>({name:['prior-bottom','prior-hair','prior-top-hands'][i],id:c.caseId,selection:c.selection,layers:c.currentLayers})),{name:'shoulder-wrist-waist',id:'same F1 with hair and skirt removed for attachment inspection',layers:proof.full.layers.filter(l=>['body','top','face','features','hands','fingers'].includes(l.slot))}];
const saved={};
for(const item of items){const versions=[];for(const current of [false,true]){const result=await assemble(item.layers,current);await fs.writeFile(path.join(out,item.name+(current?'-after':'-before')+'.svg'),result.svg);versions.push({...result,image:await png(result.svg)});}saved[item.name]=versions;
 const panels=[];if(item.native)panels.push({label:'EXACT R14 NATIVE',image:await png((await assemble(item.native,false)).svg)});
 panels.push(...versions.map((v,i)=>({label:i?'R15 CURRENT':'R14 FROZEN',image:v.image})));await board(item.name+'-comparison.png',panels);
 const a=await sharp(versions[0].image).ensureAlpha().raw().toBuffer({resolveWithObject:true}),b=await sharp(versions[1].image).ensureAlpha().raw().toBuffer();let pixels=0,bounds={left:420,top:678,right:0,bottom:0};for(let y=0;y<a.info.height;y++)for(let x=0;x<a.info.width;x++){const at=(y*a.info.width+x)*4;if([0,1,2,3].some(c=>a.data[at+c]!==b[at+c])){pixels++;bounds.left=Math.min(bounds.left,x);bounds.top=Math.min(bounds.top,y);bounds.right=Math.max(bounds.right,x+1);bounds.bottom=Math.max(bounds.bottom,y+1);}}
 report.cases.push({name:item.name,caseId:item.id,selection:item.selection,beforeLayers:versions[0].layers,afterLayers:versions[1].layers,beforeSvgSha256:sha(versions[0].svg),afterSvgSha256:sha(versions[1].svg),differentPixels3x:pixels,differenceBoundsStage:pixels?Object.fromEntries(Object.entries(bounds).map(([k,v])=>[k,v/3])):null});
}
for(const [name,item,roi,scale]of [['palm-nude','standard-body',[20,65,35,30],16],['palm-glove-fan','F1',[20,65,38,31],12],['braid','F1',[78,47,17,58],12],['curl-strands','F1',[88,40,44,73],12],['sleeve','M1',[24,58,92,90],6],['F1-sleeves','F1',[22,64,99,83],6]])await board(name+'-before-after.png',await Promise.all(saved[item].map(async(v,i)=>({label:i?'R15 CURRENT':'R14 FROZEN',image:await crop(v.svg,roi,scale)}))),roi[2]*scale,roi[3]*scale);
await board('normal-size-1x-before-after.png',await Promise.all(['F1','M1','standard-body'].flatMap(name=>saved[name].map(async(v,i)=>({label:name+(i?' R15':' R14'),image:await png(v.svg,1)})))),140,226);
const switchPanels=[];for(const[i,state]of proof.switches.filter(s=>s.step).entries()){const result=await assemble(state.layers,true),file='switch-'+i+'.svg';await fs.writeFile(path.join(out,file),result.svg);report.switches.push({step:state.step,file,sha256:sha(result.svg),layers:result.layers});switchPanels.push({label:state.step,image:await crop(result.svg,[45,13,57,62],6)});}await board('switches-current.png',switchPanels,342,372);
function component(svg,name){const at=svg.indexOf('data-component="'+name+'"');if(at<0)throw Error('Missing component '+name);const start=svg.lastIndexOf('<g',at),open=svg.indexOf('>',at)+1;let depth=1;for(const m of svg.slice(open).matchAll(/<\/?g\b[^>]*>/g)){depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;if(!depth)return svg.slice(start,open+m.index+m[0].length);}throw Error('Unclosed component');}
for(const item of ['F1','M1','M2','M3','prior-top-hands']){
 const data=report.cases.find(c=>c.name===item);
 for(const side of ['screenLeft','screenRight']){
  const name='qwen-remake-r08-anatomical-upperarm-band-'+side;
  const before=component((await read(path.join(root,data.beforeLayers.find(l=>l.slot==='top').file))).toString(),name),after=component((await read(path.join(root,data.afterLayers.find(l=>l.slot==='top').file))).toString(),name),a=sha(before),b=sha(after);
  // The mask serializes the entire forearm/hand including the edited palm,
  // even though that palm is far outside the metal band. Preserve actual
  // metal paths AND verify the whole masked band's rendered result.
  const withoutMask=s=>s.replace(/<mask\b[^>]*>[\s\S]*?<\/mask>/g,'');
  if(withoutMask(before)!==withoutMask(after))throw Error('Gold paint/geometry changed '+item+'/'+side);
  const ap=await sharp(await png(wrap(before),6)).ensureAlpha().raw().toBuffer(),bp=await sharp(await png(wrap(after),6)).ensureAlpha().raw().toBuffer();
  if(!ap.equals(bp))throw Error('Gold mask changed actual band '+item+'/'+side);
  report.protectedComponents.push({context:item,component:name,beforeSha256:a,afterSha256:b,serializedUnchanged:a===b,paintAndGeometryUnchanged:true,maskedPixelsUnchanged6x:true});
 }
}
for(const[slot,name]of [['back-hair','qwen-native-crown-root'],['front-hair','qwen-round5-flowing-character-swept-cap'],['front-hair','qwen-sculpt-braid-root']]){const l=proof.full.layers.find(l=>l.slot===slot),before=sha(component((await read(frozen(l))).toString(),name)),after=sha(component((await read(active(l))).toString(),name));if(before!==after)throw Error('Head root changed');report.protectedComponents.push({context:'F1',component:name,sha256:before});}
const bodyBounds=report.cases.find(c=>c.name==='standard-body').differenceBoundsStage;if(!bodyBounds||bodyBounds.left<20||bodyBounds.top<65||bodyBounds.right>55||bodyBounds.bottom>95)throw Error('Body pixels escaped focused palm');
report.focusedBody={source:'qwen-standard-grip.mjs / qwenStandardGrip',differenceBoundsStage:bodyBounds,unchanged:'Finger endpoints, gripPoint [49.3,76.8], y86 split and wrist/forearm contour, shoulder, elbow, lowered hand, torso and both legs. Left-arm SVG serialization includes the same clipped full-palm paint; visible changed anatomy is confined to palm.'};
report.nativeStudy=await json(path.join(out,'native-study/sources.json'));report.newNativeBorrowing=[];
for(const n of report.nativeStudy.sources)if(sha(await read(path.join(root,n.sourceFrame)))!==n.sourceFrameSha256)throw Error('Native reference changed '+n.id);
if(sha(await read(path.join(root,report.nativeStudy.bodyReference.sourceFrame)))!==report.nativeStudy.bodyReference.sha256)throw Error('Body puppet changed');
report.artDirectionSha256=sha(await read(path.join(root,'ai-workspace/state/fashion-art-direction.md')));
report.sourceScope=Object.entries(report.sourceHashes).filter(([n,h])=>baseline.sourceBefore[n]&&baseline.sourceBefore[n]!==h).map(([n])=>n);
report.validation={requiredBuild:'node tools/remake/build.mjs qwen',roleCompatibility:'node tools/remake/characters/qwen-compatibility.mjs',tests:'None added or run',formalSample:'Judge owned; unchanged',render:'Offline exact source SVG author regression; direct vector rasterization at each stated scale'};
report.authorInspection={signedBoards:review.evidence.boards.map(b=>b.file),sameEditionBlockPuppet:true,nativeOriginalFramesAndNamedRegions:true};
report.observations={
 hair:'R14-QWEN-01 and HUM-R08-02/06. Eight existing continuous shoulder curls keep their root-to-tip geometry; broad reflection strength is reduced and the long valleys now have unequal start/end phases. Thirteen short curved light/dark fibres follow each sampled lock normal, with staggered ends. Braid crossing heights change below the same root; eleven curved fibres per crossing and tapered exiting contact shadows replace the repeated triangular stamp. No new lock, hat ornament or native crop conceals a gap.',
 cloth:'R14-QWEN-01 and HUM-R08-01/06. wideSleeve gains three short filled compression/return faces on each actual target elbow/upper-arm axis, masked inside its existing sleeve. Long hanging-sleeve sheen is reduced to 38 percent of the prior overlay. shoulderWrap gains three separately filled cool dark returns and narrower reflected faces on the broad near flap between its own shoulder lip and elbow turn. Silhouette, gold piping, cuff and waist connection remain. Metal keeps warm narrow glints while cloth has short cool returned faces.',
 body:'R14-QWEN-03. qwenStandardGrip expands the hypothenar heel and thumb-root contour only. Its convex outer heel, short warm underside and thumb mound now have visible thickness. Curled fingertip endpoints, gripPoint [49.3,76.8], anatomical wrist [45,82], handAttachment [45.2,86], y86 partition and the entire forearm contour stay fixed. The bare independent hand, rear glove palm and front thumb all use the same revised source paint. No clothing patch hides the nude intervention.',
 connectivity:'Confirmed cold shoulder openings, thin straps and anatomical gold wraps are retained. Neck/collar, chest/bodice, sash/waist, sleeve/upper-arm and cuff/wrist retain their existing contours/anchors. Fan hub, staves and grip masks stay registered; its front-finger split uses the same shape as the bare palm. Bag chain/lowered hand, both shoes, feet and knees remain unchanged. The left-arm SVG serializes full palm paint inside its distal clipping definition, so its file changes even though the visible body difference is confined to the hand. Gold-band masks also serialize that forearm; actual metal paths and whole masked band pixels are verified unchanged at 6x. The standard prop layer changes only because its behind-hand occlusion mask follows the revised palm silhouette; fan/bag painted vectors and placements remain unchanged.',
 remaining:'The curl trajectories and braid volume still require independent reference evaluation; some broad smooth strand surfaces remain. White skirt lower field, blue skirt long valleys and fine embroidery are retained from R14 and remain future material-verification locations. Hat flower/bead layers and small hanging ornaments are still simplified (R14-QWEN-02). Chest/hip/upper-arm volume, lowered palm, other elbow/ankle turns and free forefoot findings are not claimed repaired. The focused palm itself needs independent body review; no gate or score is inferred.'
};
const handoff=[
 '# Qwen R15 author handoff',
 'Explicit team release received. The full current signed R14 report and written feedback were read, including all six current findings, inherited HUM priorities, scores/subitems, source cases, observations, actions, prior regression and evidence boundaries. All seven matching signed browser boards and the latest fashion-art-direction.md were visually/read inspected. This is an author draft only.',
 '## Exact baseline and protected results',
 'R14 report SHA-256 '+reportSha256+'; feedback SHA-256 '+feedbackSha256+'. Input '+proof.inputHash+'; session '+proof.sessionHash+'; sample '+proof.sampleHash+'; seed '+proof.seed+'. Fourteen active standard pieces matched the exact frozen R14 before editing. The '+report.protectedFiles.length+' prior role files, including browser evidence and receipt, keep their hashes. baseline.json records the original source/draft hashes; before-qwen*.mjs snapshots preserve the previous source. Existing earlier workspace evidence is retained.',
 '## Concrete vector repairs',
 '**Hair — woven braid and connected curls.** '+report.observations.hair,
 '**Cloth — elbow compression and near flap.** '+report.observations.cloth,
 '**One body intervention — fan palm heel/thumb root.** '+report.observations.body,
 'Independent body changed-pixel bounds at 3x, expressed in 140×226 stage coordinates: '+JSON.stringify(bodyBounds)+'. Nude and glove/fan closeups use direct SVG rendering at 16x/12x. A fuller outer contour is visible in both, with the unchanged wrist narrowing beneath it. The source contour changes are local around the original palm x41–51/y79–84 before the retained forearm/arm transforms. No unrelated body contour is edited.',
 '## Material and attachment protection',
 report.observations.connectivity,
 'The shoulder, neck, chest and sash contours come from the same prior composite. Sleeve paint follows shoulder→elbow and elbow→wrist frames for each actual compatible target; no independent generic pose is substituted. The near flap compression uses its own shoulder lip and elbow-turn coordinates; short reflections end before the original edge. All twelve compatible target geometry hashes and anatomy parcels remain the exact prior frozen native arrangement. Standard-only palm changes do not flow into native target hands.',
 'Standard changed layers: '+report.changedLayers.join(', ')+'. Standard byte-identical layers: '+report.unchangedLayers.join(', ')+'. Anatomy byte-identical: '+report.anatomy.filter(a=>a.unchanged).map(a=>a.part).join(', ')+'. Left-arm serialization and hand parcel changes are documented above. Protected head-root and gold components are recorded individually in evidence.json.',
 '## Native sources and regions visually confirmed',
 'Same-edition block/puppet: '+report.nativeStudy.bodyReference.url+'; SHA '+report.nativeStudy.bodyReference.sha256+'. The palm wedge behind curled fingers and puppet wrist-to-hand turn were inspected. They inform the palm-heel thickness without copying an outline. Signed board03 native-body-1/8/9 and saved exact current native palm assemblies show metacarpal thickness and short wrist/finger returns. Their gestures differ; target native hands are kept intact.',
 ...report.nativeStudy.sources.map(n=>'- '+n.id+'; '+n.shape+'; region '+JSON.stringify(n.region)+'; source '+n.sourceFrame+'; SHA '+n.sourceFrameSha256+'. '+n.observation),
 '1014731-482 shape0 p14.s0 [71,48,11,22] and 1026875-482 shape0 p6.s0 [67,14,17,51] confirm curved fibres, interrupted peaks and unequal tips. Current signed 1028247-482 waves [40,20,61,95] and 1005072-482 tips [46,20,55,90] provide the same native strand style. 1001072-442 shape0 p0.s13 [71,90,11,16] confirms converging short cloth pressure. 1017384-448 full right-sleeve [80,78,34,57] confirms elbow-to-wrist return thickness; its shape2 p52.s5 [65,81,12,16] is a bodice-side pressure study, not an elbow. 1031454-442 shape0 p19.s0 [56,52,37,27] confirms neck/chest contact planes, and current signed 1015358-421 [45,90,51,38] confirms layered waistband folds. Actual current M1 white 1018139-421 skirt and M2/M3 native neck/shoulder/wrist/waist interfaces were also inspected in signed01/07 and the exact before/after boards.',
 'No new native vector transplant. Existing left 1014731-482 curl region [0,38,65,48] and transform translate(54 45) rotate(12) scale(1.35 1.75) translate(-54 -38) are retained. Original native frames, source hashes and named regions are in native-study/sources.json. Native originals are read only.',
 '## Exact before/after and regression',
 '[Proof index](evidence.html) · [Source/layer/hash ledger](evidence.json) · [Nude palm](palm-nude-before-after.png) · [Glove, wrist and fan](palm-glove-fan-before-after.png) · [Braid](braid-before-after.png) · [Curl strands](curl-strands-before-after.png) · [Sleeve](sleeve-before-after.png) · [F1 sleeves](F1-sleeves-before-after.png). Normal 1x and full 3x boards use the same coordinates and layer ordering. Each before is assembled from exact frozen R14 files, never from a recreated approximation.',
 'R14 fixed cases: qwen--r74--top--n1 / native-body-3; qwen--r74--pair-top_hands--n4 / native-body-1; qwen--r74--pair-top_bottom--n2 / native-body-4. Current cases use their exact signed selections, native pieces, transforms and compatible target geometry. F1 and independent body use their signed full-layer lists. Prior R13 bottom/native6, grouped-hair/native2 and top+hands/native5 replay their actual R14 currentLayers as causal regression. Face-only and expression-only switch/restores replay exact signed lists. Formal sample remains independently locked by the judge.',
 '## Verification and remaining issues',
 'Required node tools/remake/build.mjs qwen and existing role-only node tools/remake/characters/qwen-compatibility.mjs completed. Compatibility structure/source freshness, twelve target geometry hashes, unchanged native anatomy, protected result hashes and signed board hashes checked. Modified source syntax checked. No tests added or run. Offline direct SVG author proofs do not substitute for live browser acceptance or independent scoring.',
 report.observations.remaining+' Hidden side/back surfaces, animation and the complete wardrobe were not exhausted. Judge owns the next freeze and formal browser evidence.',
 'Modified implementation: '+report.sourceScope.join(', ')+'. Added only qwen-r15-native-study.mjs and qwen-r15-evidence.mjs. Generated files stay under ai-workspace/workspace/qwen. Earlier results, established review hashes, shared runtime/catalog/tooling and other roles were not written.'
].join('\n\n')+'\n';
await fs.writeFile(path.join(out,'AUTHOR_HANDOFF.md'),handoff);
await fs.writeFile(path.join(out,'evidence.html'),'<!doctype html><meta charset="utf-8"><title>Qwen R15 author proof</title><style>body{font:15px Arial;background:#f1eef5;color:#403a50;margin:20px}img{display:block;max-width:100%;margin:10px 0 25px}</style><h1>Qwen R15 author proof</h1><p>Exact signed R14 before; active R15 after. Fixed arrangement and target geometry. Author regression only.</p>'+images.map(f=>'<h2>'+f+'</h2><img src="'+f+'">').join(''));
// The prop painting and placement must remain exact outside the updated hand mask.
function outsidePropMask(s){const at=s.indexOf('qw-standard-prop-behind-hands'),start=s.lastIndexOf('<mask',at),open=s.indexOf('>',at)+1;let depth=1;for(const m of s.slice(open).matchAll(/<\/?mask\b[^>]*>/g)){depth+=m[0].startsWith('</')?-1:1;if(!depth)return s.slice(0,start)+s.slice(open+m.index+m[0].length);}throw Error('Unclosed prop mask');}
const propLayer=proof.full.layers.find(l=>l.slot==='prop'),propBefore=outsidePropMask((await read(frozen(propLayer))).toString()),propAfter=outsidePropMask((await read(active(propLayer))).toString());
if(propBefore!==propAfter)throw Error('Prop paint or placement changed outside hand occlusion');
report.propProtection={unmaskedPaintAndPlacementUnchanged:true,sha256:sha(propBefore),mask:'Same transformed bare-hand silhouette; follows focused palm volume edit'};
report.artifacts=[];for(const f of [...images,'AUTHOR_HANDOFF.md','native-study/sources.json'])report.artifacts.push({file:f,sha256:sha(await read(path.join(out,f)))});
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({changed:report.changedLayers,unchanged:report.unchangedLayers,anatomy:report.anatomy.map(a=>({part:a.part,unchanged:a.unchanged})),targets:report.compatibleTargets.length,protected:report.protectedFiles.length,components:report.protectedComponents.length,bodyBounds,cases:report.cases.map(c=>({name:c.name,pixels:c.differentPixels3x}))}));

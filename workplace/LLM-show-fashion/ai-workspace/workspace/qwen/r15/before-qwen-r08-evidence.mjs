// Role-local author evidence. Reads the independently frozen sample without changing it.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {strip,namespace,wrap,order} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const role=path.join(root,'ai-workspace/workspace/qwen'),out=path.join(role,'r08');
const runtime=path.join(root,'ai-workspace/runtime'),prior=path.join(root,'results/R07/qwen');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const json=async p=>JSON.parse(await fs.readFile(p,'utf8'));
const proof=await json(path.join(prior,'browser/evidence.json')),review=await json(path.join(prior,'review.json'));
const baseline=await json(path.join(out,'baseline.json'));
const reviewHash=sha(await fs.readFile(path.join(prior,'review.json')));
if(reviewHash!=='9b528c84621b722f89ff3714280c2c32da98e6b952be076ff4af0cf268426b8a'||review.reportStatus!=='signed'||review.inputHash!==proof.inputHash)throw Error('Signed R07 baseline mismatch');
const report={purpose:'Qwen R08 author evidence. No scoring, formal freeze or replacement sample.',prior:{reportSha256:reviewHash,inputHash:proof.inputHash,seed:proof.seed,sessionHash:proof.sessionHash,sampleHash:proof.sampleHash},findingIds:review.findings.map(f=>f.id),protectedFiles:[],sourceHashes:{},changedLayers:[],unchangedLayers:[],anatomy:[],compatibleTargets:[],cases:[],switches:[]};
for(const [relative,expected] of Object.entries(baseline.protected)){
 if(sha(await fs.readFile(path.join(root,relative)))!==expected)throw Error('Protected result changed: '+relative);
 report.protectedFiles.push({file:relative,sha256:expected});
}
for(const b of review.evidence.boards)if(sha(await fs.readFile(path.join(prior,b.file)))!==b.sha256)throw Error('Signed board mismatch: '+b.file);
for(const name of ['qwen.mjs','qwen-hair.mjs','qwen-wide-costume.mjs','qwen-compatibility.mjs','qwen-r08-native-study.mjs','qwen-r08-evidence.mjs'])report.sourceHashes[name]=sha(await fs.readFile(new URL(name,import.meta.url)));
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
const frozenRole=(await json(path.join(runtime,'review-rounds/round-67/catalog.json'))).characters.find(c=>c.id==='qwen');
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
  const inner=namespace(strip(bytes.toString()),'qw-r08-'+i);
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
const old=proof.priorRegression.cases.find(c=>c.caseId==='qwen--r66--pair-top_hands--n2');
const items=[...proof.cases.map((c,i)=>({name:'M'+(i+1),id:c.caseId,selection:c.mixed,layers:c.mixedLayers,native:c.nativeLayers})),{name:'F1',id:proof.full.caseId,selection:proof.full.selection,layers:proof.full.layers},{name:'standard-body',id:'R07-standard-body',layers:proof.standardBody.layers},{name:'old-top-hands',id:old.caseId,selection:old.selection,layers:old.currentLayers},{name:'shoulder-attachment',id:'F1 same-pose unobscured author diagnostic',layers:proof.full.layers.filter(l=>['body','top','face','features','hands'].includes(l.slot))}];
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
 if(item.native)panels.push({label:'EXACT R07 NATIVE',image:await png((await assemble(item.native,false)).svg)});
 else if(item.name==='F1')panels.push({label:'EXACT FROZEN REFERENCE',image:await fs.readFile(path.resolve(runtime,'.'+proof.references.find(r=>r.kind==='illustration').url))});
 panels.push({label:'FROZEN R07 BEFORE',image:versions[0].image},{label:'CURRENT R08 AFTER',image:versions[1].image});
 await board(item.name+'-comparison.png',panels);
 const a=await sharp(versions[0].image).ensureAlpha().raw().toBuffer({resolveWithObject:true}),b=await sharp(versions[1].image).ensureAlpha().raw().toBuffer();
 let pixels=0,bounds={left:420,top:678,right:0,bottom:0};
 for(let y=0;y<a.info.height;y++)for(let x=0;x<a.info.width;x++){
  const i=(y*a.info.width+x)*4;
  if([0,1,2,3].some(c=>a.data[i+c]!==b[i+c])){pixels++;bounds.left=Math.min(bounds.left,x);bounds.top=Math.min(bounds.top,y);bounds.right=Math.max(bounds.right,x+1);bounds.bottom=Math.max(bounds.bottom,y+1);}
 }
 report.cases.push({name:item.name,priorCaseId:item.id,selection:item.selection||null,beforeSvgSha256:sha(versions[0].svg),afterSvgSha256:sha(versions[1].svg),differentPixels3x:pixels,differenceBoundsStage:pixels?Object.fromEntries(Object.entries(bounds).map(([k,v])=>[k,v/3])):null,beforeLayers:versions[0].layers,afterLayers:versions[1].layers});
}
const regions=[['hair','F1',[65,33,56,83]],['braid','F1',[77,48,19,69]],['shoulders','shoulder-attachment',[42,48,63,54]],['sleeve','F1',[29,66,28,81]],['skirt','F1',[37,89,64,111]],['waist','F1',[49,82,51,49]],['mixed-hair','M2',[50,19,73,106]]];
for(const [name,item,roi] of regions)await board(name+'-before-after.png',await Promise.all(saved[item].map(async(v,i)=>({label:i?'R08 CURRENT':'R07 FROZEN',image:await crop(v.svg,roi)}))),roi[2]*6,roi[3]*6);
const switchPanels=[];
for(const [i,s] of proof.switches.filter(s=>s.step).entries()){
 const result=await assemble(s.layers,true),file='switch-'+i+'-after.svg';
 await fs.writeFile(path.join(out,file),result.svg);
 switchPanels.push({label:['AI FACE / EXPRESSION','NATIVE FACE ONLY','RESTORED AI FACE','NATIVE EXPRESSION ONLY','RESTORED AI EXPRESSION'][i],image:await crop(result.svg,[45,13,57,62])});
 report.switches.push({step:s.step,selection:s.selection,file,sha256:sha(result.svg),layers:result.layers});
}
await board('switch-restore-current.png',switchPanels,342,372);
report.nativeSources=(await json(path.join(out,'native-study/sources.json'))).sources;
for(const n of report.nativeSources)if(sha(await fs.readFile(path.join(root,n.sourceFrame)))!==n.sourceFrameSha256)throw Error('Native reference changed');
for(const [file,nativeId,item,roi] of [['native-informed-hair.png','1014731-482','F1',[65,33,56,83]],['native-informed-cloth.png','1017384-448','F1',[29,66,28,81]]]){
 await board(file,[{label:'NATIVE '+nativeId+' / exact region',image:await fs.readFile(path.join(out,'native-study',nativeId+'-region-6x.png'))},...await Promise.all(saved[item].map(async(v,i)=>({label:i?'R08 CURRENT':'R07 FROZEN',image:await crop(v.svg,roi)})))],420,600);
}
report.observations={hair:'HUM-R08-02/06: twelve varying-width curved locks replace six coarse wave masses; unequal returning tips, narrow valleys/reflections and lock-following fibres. Braid crossing ribbons taper downwards and have individual pressure shadows, broken highlights and curved fibres. Crown/fringe identity and root registration preserved.',cloth:'QW-R07-01, HUM-R08-01/06: both upper-arm gold bands follow the actual shoulder-elbow axes and are masked by the existing arm. White bodice inner facings and contact shadows; sleeve-root pressure forks, bowed hanging edges in compatible sleeves, short return shadows and broken narrow highlights; additional waist-fed blue skirt valley and ivory crease returns. A second render audit exposed occlusion of some drape folds, so the visible far wrap now has a shoulder-loaded valley and interrupted light ridge; the near wrap has an elbow compression fork and small returned face, all clipped under its unchanged contour and forearm occlusion.',connectivity:'No anatomy parcel moved or redrawn. Cold shoulders confirmed in JPG/A-Pose remain. Bands use unchanged arms, sleeves retain root/cuff/hem endpoints; neck/face/ear/hat interfaces retain registrations; waist seam remains under sash; fan grip, bag-chain fingers, pumps and ankles unchanged.',materials:'Hair fibres follow varying-width locks and braid over/under surfaces, rather than parallel lines over a flat mass. Blue silk has separated short dark turns and narrow highlights; white cloth has softer pressure transitions; gold bands use a bright ridge and dark underside. No new raster or native source patch transplant.',remaining:'Crown/fringe still use the established native-derived geometry; the long middle braid can still appear regular at normal size. Main skirt and sleeve faces need future material/crease verification. Ornament flower/bead detail and bare-body fan palm, forefoot thickness, shoulder/hip skin planes remain R07 issues. Hidden back seams, other combinations and animation not exhaustively observed.',validation:'Exact signed sample and R06 old fixed top+hands reused, never resampled. Offline SVG assembly and direct PNG inspection are author regressions, not independent browser acceptance. Root/judge own formal freeze and review.'};
report.artDirectionSha256=sha(await fs.readFile(path.join(root,'ai-workspace/state/fashion-art-direction.md')));
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(report,null,2)+'\n');
const images=['native-study/native-examples.png','native-informed-hair.png','native-informed-cloth.png',...regions.map(r=>r[0]+'-before-after.png'),'switch-restore-current.png',...items.map(i=>i.name+'-comparison.png')];
await fs.writeFile(path.join(out,'evidence.html'),'<!doctype html><meta charset="utf-8"><title>Qwen R08 author proof</title><style>body{font:15px Arial;background:#f1eef5;color:#403a50;margin:20px}img{display:block;max-width:100%;margin:12px 0 28px}</style><h1>Qwen R08 — actual hair and clothing revisions</h1><p>Exact frozen R07 before; current R08 after. Same native selections and target registrations. Author evidence only, no score.</p>'+images.map(f=>'<h2>'+f+'</h2><img src="'+f+'">').join(''));
const handoff=`# Qwen R08 author handoff

## Scope and signed baseline

Only Qwen generators and Qwen draft outputs were written. Complete signed R07 critique, all HUM priorities and art direction were read. R07 report SHA-256: ${reviewHash}. Frozen input: ${proof.inputHash}. Seed: ${proof.seed}. All ${report.protectedFiles.length} prior role files and seven signed browser boards retain their exact hashes. No new score, formal sample or freeze.

## Concrete vector work

- **back-hair/front-hair — HUM-R08-02 and HUM-R08-06:** ${report.observations.hair}
- **top — HUM-R08-01 and QW-R07-01:** restored individually registered gold upper-arm rings, white bodice inner-edge thickness and local contact shadows; new sleeve-load forks, dark returned planes and broken reflections. Compatible hanging sleeves have a modest bowed outer edge following their load; cuff, wrist, root and hem endpoints retained. A direct render audit led to added folds on the visible far/near wrap faces, since some hanging folds were occluded: shoulder-fed valley and broken ridge on the far face, elbow compression fork and local return on the near face. These retain the original contours and forearm occlusion. Confirmed cold shoulders remain, as in the JPG and A-Pose.
- **bottom — QW-R07-01/HUM-R08-06:** a new waist-fed blue valley with discontinuous reflected ridge and short ivory crease turns further split the broad faces. R07 upper leaf, petticoat and hem pockets remain.
- **Material/connectivity:** ${report.observations.materials} ${report.observations.connectivity}

## Native sources and regions actually visually confirmed

Original frames and these six-times crops were opened directly; signed R07 material and shoulder supplement were also opened. Native 1005072-482/402 pointed black strands and 1028247-482/402 long curls were confirmed in the signed material board. The exact original regions below informed new geometry; they are construction observations, not same-costume requirements.

${report.nativeSources.map(n=>'- '+n.id+' / '+n.shape+' / placed path '+n.placedPath+' subpath '+n.subpath+' / ROI '+JSON.stringify(n.region)+': '+n.observation+' SHA-256 '+n.sourceFrameSha256).join('\n')}

Previously established native-derived crown/fringe and bodice/sleeve mothers remain; there is no new native patch transplant. [Source ledger](native-study/sources.json).

## Exact current proof and regressions

- [Visual index](evidence.html), [layer/source/hash ledger](evidence.json).
- [Native-informed hair](native-informed-hair.png), [braid close-up](braid-before-after.png), [hair in exact native mix](M2-comparison.png).
- [Native-informed sleeve](native-informed-cloth.png), [unobscured same-pose shoulders](shoulders-before-after.png), [skirt](skirt-before-after.png), [waist](waist-before-after.png).
- [F1 normal size](F1-comparison.png), [top-only M1](M1-comparison.png), [unchanged shoes M3](M3-comparison.png), [old fixed R06 top+hands on R07 freeze](old-top-hands-comparison.png), [face/expression restores](switch-restore-current.png).
- Each case saves exact before/after SVGs and PNGs; signed frozen source SHA and actual native transformations are checked on assembly. Shoulder diagnostic hides hair/hat/props only to expose the same original body/top connections; it does not replace F1.
- M1/M2/M3 changed pixels at 3x: ${report.cases.filter(c=>/^M[123]$/.test(c.name)).map(c=>c.name+' '+c.differentPixels3x).join('; ')}. M3 remains byte-equivalent in composition. Standard bare body changed pixels: ${report.cases.find(c=>c.name==='standard-body').differentPixels3x}.
- All five signed face/expression selections were assembled from their actual layer lists, including both restores. This is direct offline component proof, not an interactive browser test or judge acceptance.

## Unchanged layers and attachment audit

Changed standard layers: **${report.changedLayers.join(', ')}**. Byte-identical standard layers: **${report.unchangedLayers.join(', ')}**. All seven anatomy parcels remain byte-identical. Shoes, feet, wrists, palms, fan pivot, bag-chain grip, face/features and hat are protected. Target geometry hashes are recorded; all twelve compatibility targets were rebuilt with only hair/top/bottom SVG changes. Existing actual target arrangements are preserved.

## Validation and remaining work

Fresh node tools/remake/build.mjs qwen completed and rendered. Existing node tools/remake/characters/qwen-compatibility.mjs completed for twelve targets; manifest validity: ${manifest.validation.valid}. Role source syntax checks and hash guards were run. No tests added or run. Direct renders were inspected at normal size and close range. No shared catalog/runtime/tooling, other role, or previous result written.

${report.observations.remaining} Formal freeze, browser evidence acceptance and scoring remain with root and the independent judge.

Changed generator sources: qwen.mjs, qwen-hair.mjs, qwen-wide-costume.mjs, qwen-compatibility.mjs. Author-only proof generators: qwen-r08-native-study.mjs and qwen-r08-evidence.mjs. All generated artifacts are inside ai-workspace/workspace/qwen, including baseline source snapshots in r08.
`;
await fs.writeFile(path.join(out,'AUTHOR_HANDOFF.md'),handoff);
console.log(JSON.stringify({changedLayers:report.changedLayers,unchangedLayers:report.unchangedLayers,anatomyUnchanged:report.anatomy.every(x=>x.unchanged),targets:report.compatibleTargets.length,validation:manifest.validation,cases:report.cases.map(c=>({name:c.name,pixels:c.differentPixels3x,bounds:c.differenceBoundsStage})),protected:report.protectedFiles.length}));

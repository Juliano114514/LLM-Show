// R08 author evidence only: replay the signed R07 layers, never redraw a sample
// or write a review, catalog, runtime asset or earlier result.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {order,strip,namespace,wrap} from '../../fashion-character.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const draft=path.join(root,'ai-workspace/workspace/gemini');
const out=path.join(draft,'studies/R08');
const runtime=path.join(root,'ai-workspace/runtime');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const json=async file=>JSON.parse(await fs.readFile(file,'utf8'));
const relative=file=>path.relative(root,file).replaceAll('\\','/');
const old=await json(path.join(out,'baseline.json'));
const frozen=path.join(root,old.frozen);
const reportFile=path.join(root,'results/R07/gemini/review.json');
const reportBytes=await fs.readFile(reportFile);
if(sha(reportBytes)!=='0a467912fe0b5bea1149f04c3ec00836f11162d458371c3757c6a9b983da9752')throw new Error('Signed R07 report changed');
const report=JSON.parse(reportBytes);
const ledger=await json(path.join(root,'results/R07/gemini/browser/evidence.json'));
const catalog=await json(path.join(runtime,'review-rounds/round-67/catalog.json'));
const frozenRole=catalog.characters.find(c=>c.id==='gemini');
const manifest=await json(path.join(draft,'compatibility/manifest.json'));
if(manifest.sourceRound!==68||!manifest.validation.valid)throw new Error('Current R08 compatibility build required');
if(manifest.nativeHash!==report.nativeHash||catalog.nativeHash!==report.nativeHash)throw new Error('Native pool does not match the signed R07 baseline');
const audit={round:'R08',kind:'author diagnostic; not a formal sample or review',findings:['HUM-R08-06','GEM-R07-01'],signedReport:{path:relative(reportFile),sha256:sha(reportBytes),inputHash:report.inputHash,seed:report.seed,sampleSha256:report.sampleSha256},frames:[],nativeReferences:[],protectedFiles:[],changedFiles:[],layerComparison:{standard:{},compatibility:{}},inputValidation:{}};
audit.artDirection={path:'ai-workspace/state/fashion-art-direction.md',sha256:sha(await fs.readFile(path.join(root,'ai-workspace/state/fashion-art-direction.md')))};
for(const board of report.evidence.boards){
 if(sha(await fs.readFile(path.join(root,'results/R07/gemini',board.file)))!==board.sha256)throw new Error('Signed browser proof hash mismatch: '+board.file);
}
// These cuff groups contain only paths (no nested groups). Check exact source
// geometry and paint, not just the separate skin/hand files.
function cuffMarkup(svg,name){
 const value=svg.match(new RegExp(`<g data-component="${name}"[^>]*>[\\s\\S]*?<\\/g>`))?.[0];
 if(!value)throw new Error('Missing protected cuff group: '+name);
 return value;
}
audit.protectedCuffs=[];
audit.protectedAttachments=[];
function nestedComponent(svg,name){
 const start=svg.indexOf(`<g data-component="${name}"`);
 if(start<0)throw new Error('Missing attachment group: '+name);
 const groups=/<\/?g\b[^>]*>/g;groups.lastIndex=start;let depth=0,token;
 while((token=groups.exec(svg))){depth+=token[0].startsWith('</')?-1:1;if(depth===0)return svg.slice(start,groups.lastIndex);}
 throw new Error('Unclosed attachment group: '+name);
}
async function attachmentGroups(beforeFile,afterFile,target){
 const before=await fs.readFile(beforeFile,'utf8'),after=await fs.readFile(afterFile,'utf8');
 for(const name of ['waist-facing-and-chains','left-panel-drop','right-panel-drop']){
  const component='gemini-remake-'+name,a=nestedComponent(before,component),b=nestedComponent(after,component);
  if(a!==b)throw new Error('Attachment changed: '+target+'/'+name);
  audit.protectedAttachments.push({target,component,sha256:sha(b),unchanged:true});
 }
}
await attachmentGroups(path.join(frozen,'parts/bottom.svg'),path.join(draft,'parts/bottom.svg'),'standard');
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
  audit.mutableLiveInputDrift={file,preHoldSha256:expected,currentSha256:actual,handling:'Read only; author replay uses immutable round-67 catalog and exact signed layer ledger. The role builder nativeHash and all non-top target layers are verified separately.'};
  continue;
 }
 if(actual!==expected)throw new Error('Protected input changed: '+file);
 audit.protectedFiles.push({file,sha256:actual});
}
for(const [file,expected] of Object.entries(old.files))if(sha(await fs.readFile(path.join(root,file)))!==expected)audit.changedFiles.push(file);
if(audit.changedFiles.some(file=>file.includes('/anatomy/')||file.includes('/anatomy-parts/')))throw new Error('Protected anatomy file changed');
for(const name of await fs.readdir(path.join(root,'tools/remake/characters'))){
 const file='tools/remake/characters/'+name;
 if(name.startsWith('gemini')&&name.endsWith('.mjs')&&!old.files[file])audit.changedFiles.push(file);
}
for(const key of order){
 const before=await fs.readFile(path.join(frozen,'parts',key+'.svg'));
 const after=await fs.readFile(path.join(draft,'parts',key+'.svg'));
 audit.layerComparison.standard[key]={before:sha(before),after:sha(after),unchanged:sha(before)===sha(after)};
 if(sha(after)!==manifest.standardLayerHashes[key])throw new Error('Stale compatibility standard input: '+key);
 if(!['back-hair','front-hair','bottom'].includes(key)&&sha(before)!==sha(after))throw new Error('Unexpected protected standard change: '+key);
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
 if(changed.some(key=>!['back-hair','front-hair','bottom'].includes(key)))throw new Error('Unexpected compatible layer change: '+id);
 await compareCuffs(path.join(runtime,'.'+frozenRole.compatibility.poses[id].layers.top),path.join(draft,'compatibility',pose.layers.top),['gemini-remake-screenLeft-measured-wrist-return','gemini-remake-screenRight-measured-wrist-return'],id);
 await attachmentGroups(path.join(runtime,'.'+frozenRole.compatibility.poses[id].layers.bottom),path.join(draft,'compatibility',pose.layers.bottom),id);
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
  const bytes=await fs.readFile(file),inner=namespace(strip(bytes.toString()),'r08-evidence-'+entry.slot);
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
 const a=await saveFrame(name+'-before',before,'R07 frozen / '+name);
 const b=await saveFrame(name+'-after',after,'R08 draft / '+name);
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
const nativeM2=await saveFrame('M2-native',await replay(ledger.cases[1].nativeLayers,false),'R07 native N2');
await sheet('M2-context',[nativeM2,...m2]);
for(const [name,columns,region] of [
 ['F1-hair',full,{left:36,top:18,width:67,height:83}],
 ['M2-hair',m2,{left:36,top:18,width:67,height:83}],
 ['F1-cloth',full,{left:16,top:98,width:109,height:85}]
]){
 const crops=[];
 for(const c of columns){
  const input=await sharp(Buffer.from(c.svg),{density:432}).extract(Object.fromEntries(Object.entries(region).map(([k,v])=>[k,v*6]))).flatten({background:'#f3eff6'}).png().toBuffer();
  crops.push({input,label:c.label+' / actual SVG 6x',width:region.width*6,height:region.height*6});
 }
 await sheet(name+'-before-after',crops);
}
audit.fixedCaseReplay=[];
for(const i of [0,2]){
 const name=i===0?'M1':'M3',frames=await pair(name,ledger.cases[i].mixedLayers);
 const identical=sha(frames[0].input)===sha(frames[1].input);
 if(!identical)throw new Error('Previously confirmed fixed case changed: '+name);
 audit.fixedCaseReplay.push({name,caseId:ledger.cases[i].caseId,target:ledger.cases[i].mixed.__pose,pngIdentical:true});
}
const priorSleeve=report.evidence.priorRegression.cases.find(c=>c.caseId==='gemini--r66--pair-top_hands--n2');
const sleeveFrames=await pair('retained-sleeve-case',priorSleeve.currentLayers);
if(sha(sleeveFrames[0].input)!==sha(sleeveFrames[1].input))throw new Error('Confirmed R07 sleeves changed in previous fixed arrangement');
audit.fixedCaseReplay.push({name:'retained-sleeve-case',caseId:priorSleeve.caseId,target:priorSleeve.selection.__pose,pngIdentical:true,comparison:'R07 frozen versus R08 in the retained R06 arrangement'});
for(const id of ['native-body-8','native-body-9']){
 const layers=order.map(key=>({slot:key,source:'ai',pose:id,path:frozenRole.compatibility.poses[id].layers[key],transform:null}));
 await pair(id,layers);
}
const bodyBefore=await fs.readFile(path.join(frozen,'mannequin.svg')),bodyAfter=await fs.readFile(path.join(draft,'mannequin.svg'));
if(sha(bodyBefore)!==sha(bodyAfter))throw new Error('Standard mannequin changed');
audit.mannequin={unchanged:true,sha256:sha(bodyAfter)};
await sheet('body-unchanged',[{input:await raster(bodyBefore.toString()),label:'R07 frozen mannequin',width:420,height:678},{input:await raster(bodyAfter.toString()),label:'R08 identical mannequin',width:420,height:678}]);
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
 ['hair-black-curved-edge',{left:38,top:18,width:65,height:70}],
 ['hair-brown-gradient-turn',{left:34,top:10,width:72,height:100}],
 ['cloth-black-pressure-return',{left:42,top:50,width:68,height:66}],
 ['cloth-ruffle-return-plane',{left:43,top:90,width:57,height:55}],
 ['cloth-gown-long-gradient',{left:25,top:91,width:91,height:135}]
]){
 const meta=await json(path.join(nativeStudy,'units',unit,'metadata.json'));
 const file=path.join(nativeStudy,'sources',meta.source.id,'original-frame.svg'),bytes=await fs.readFile(file);
 if(sha(bytes)!==meta.source.svgSha256)throw new Error('Native frame drift: '+unit);
 const input=await sharp(bytes,{density:432}).extract(Object.fromEntries(Object.entries(crop).map(([k,v])=>[k,v*6]))).flatten({background:'#f3eff6'}).png().toBuffer();
 nativeColumns.push({input,label:meta.source.id+' / original SVG 6x',width:crop.width*6,height:crop.height*6});
 audit.nativeReferences.push({unit,sourceId:meta.source.id,actualFrame:relative(file),frameSha256:sha(bytes),shape:meta.source.shapeId,pathIndex:meta.source.placedPathIndex,subpath:meta.source.subpathIndex,unitBounds:meta.nativeBounds,displayedStageCrop:crop,usage:'Visual reference for new R08 rooted fibres and folded drape/hem geometry; no full source hair or garment substituted. Existing native material borrowing remains separately recorded.'});
}
await sheet('native-material-reference',nativeColumns);
await sheet('native-informed-hair',[nativeColumns[0],nativeColumns[1],{input:await sharp(Buffer.from(full[1].svg),{density:432}).extract({left:36*6,top:18*6,width:67*6,height:83*6}).flatten({background:'#f3eff6'}).png().toBuffer(),label:'R08 / rooted lock detail',width:402,height:498}]);
await sheet('native-informed-cloth',[nativeColumns[2],nativeColumns[3],{input:await sharp(Buffer.from(full[1].svg),{density:432}).extract({left:16*6,top:98*6,width:109*6,height:85*6}).flatten({background:'#f3eff6'}).png().toBuffer(),label:'R08 / loaded folds and hem returns',width:654,height:510}]);
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(audit,null,2)+'\n');
const sourceFiles=audit.changedFiles.filter(p=>p.startsWith('tools/'));
const handoff=`# Gemini Fashion R08 author handoff

R08 author draft after explicit release. Priorities: **HUM-R08-06** (both hair and clothing) and **GEM-R07-01** (loaded long drapes and small garment layers). No score, acceptance or new formal sample is issued.

## Signed baseline and exact arrangement

- Signed R07 report SHA-256: ${sha(reportBytes)}. The complete report and its seven browser boards were read; their hashes are verified by this evidence generator. The prior feedback receipt is preserved.
- Exact frozen role: ${old.frozen}. Before this round the active character, mannequin and all fourteen standard layers matched that freeze.
- Primary hair regression: gemini--r67--pair-back-hair_front-hair--n4 on native-body-2, using the exact signed native poncho/skirt/face/hand layers and physical shoe transforms. F1 uses the same standard composition and pose. This is a replay of locked old cases, not R08 sampling.
- M1 top/n2 and M3 shoes/n1 are unchanged controls. The earlier top+hands/n2 arrangement is also replayed with the R07 sleeve assets and current R08 assets to verify the confirmed sleeve work was retained. Native-body-8 and native-body-9 full compatible arrangements check adjacent arm families.

## Actual changes in both areas

**Hair, front/back layers.** Repeated donor white hatch paths at fill-opacity 0.3019608 are retained at 0.075 before the existing hue map; masks are excluded. The actual 1014731-482 donor has seventeen of these paths. Crown-root fibres, the left cheek S-lock, right chest return and two lower side curls now have separately authored tapered filled strands, a darker returning valley and unequal split/rejoining fibres. These are narrow vector shapes following named locks, not a uniform line texture or a replacement hairstyle. Original native path geometry, root/nape transforms, hairstyle selectors and blue-to-violet/pink hue mapping remain in place. New local dark/light detail is distinct from cloth crests.

**Clothing, bottom layer.** Both long waist drapes now carry a loaded curved fold from the existing hip attachment, an unequal narrow crest, a lower lilac rolled lip and a short darker tuck seam. The upper fold adapts to each target's existing hip slope, and every addition is clipped inside that drape's complete original boundary. Four small uneven lawn returns at the ivory skirt edge add a second folded thickness. The waist facing, chains, hanging links/stars, original skirt/drape outlines and thigh ornaments retain their R07 geometry. The navy folds and small matte ivory returns use separate paint organizations. R07 sleeves and their softer lining are not rewritten.

## Native examples actually viewed

The original vector frames and the signed R07 07-material board were visually examined. The local-unit fields below identify the exact source patches in addition to the full original crops; they do not claim that a patch boundary is an independent hair or garment silhouette.

${audit.nativeReferences.map(n=>'- '+n.sourceId+' / '+n.shape+' / p'+n.pathIndex+'.s'+n.subpath+'; native unit bounds ['+n.unitBounds.map(v=>Number(v.toFixed(2))).join(', ')+']; actual displayed stage crop '+JSON.stringify(n.displayedStageCrop)+'.').join('\n')}

- 1005072-482: root convergence at the crown, darker inner channel beside the face and unequal pointed ends. 1026875-482: long returning lock with a broad midtone, interrupted narrow reflection, split and rejoined tapered tails. These guided the crown/chest/lower-curl strand hierarchy.
- 1031454-442: fitted chest/shoulder surface with a short dark return and an interrupted crest. 1017290-421: long folds originate at a loaded waist and widen as they descend; its lace is reference only and was not copied. 1018139-421: upper tier overlaps lower folds with a dark seam and short bright returned edge. These guided the loaded drapes and small lawn hem returns.
- New R08 contour/strand/fold paths are authored geometry. No new whole native hairstyle or garment is substituted; existing native-derived mothers remain explicitly recorded. Exact source frame SHA-256 values, source regions and current layer hashes are in evidence.json.

## Connectivity and preserved neighbors

- Only back-hair, front-hair and bottom change visually. All eleven other standard layers, the complete mannequin and all standard/compatible anatomy files are unchanged from R07. Each of the twelve compatible targets changes the same three layers only.
- Top is byte-identical, retaining the R07 shortened round sleeves, pressure folds and layered bands. All 26 standard/compatible wrist-return groups are byte-identical. Standard hands remain at their confirmed near-chin and pointing gestures; all native target hand parcels and shoulder/elbow/wrist registrations are preserved.
- All 39 waist-facing/chain and hanging-star groups (three in standard and three per compatible target) are byte-identical. New cloth shading is owned by bottom and comes off with it. No skin patch or shared-layer dependency was added.
- Ear/root registration, face and feature locations, collar/chest inset, shoulder bands, waist contact, lower-body joints and shoe offsets remain at the exact previous registration. Static replays of the five signed face/feature states are included; these are not a claim of a new interactive browser switch test.

## Current evidence and checks

- [Normal size](normal-before-after.png), [F1 full](F1-before-after.png), [F1 hair 6x](F1-hair-before-after.png), [F1 cloth 6x](F1-cloth-before-after.png), [locked hair case context](M2-context.png), [hair case 6x](M2-hair-before-after.png).
- [Native-informed hair](native-informed-hair.png), [native-informed cloth](native-informed-cloth.png), [all source references](native-material-reference.png), [M1 unchanged](M1-before-after.png), [M3 unchanged](M3-before-after.png), [retained sleeve arrangement](retained-sleeve-case-before-after.png), [pose-1 neighbor](native-body-8-before-after.png), [pose-3 neighbor](native-body-9-before-after.png), [body](body-unchanged.png), [face/feature states](switch-state-regression.png).
- Executed this round: node tools/remake/build.mjs gemini; node tools/remake/characters/gemini-compatibility.mjs; node syntax checks on changed generators; all manifest source/standard hashes and 168 compatible-layer hashes checked. Twelve targets validated. Fixed unchanged controls are pixel-identical. No test code was added or run.
- Earlier results, signed boards, receipt and frozen catalog/session/render-model/standard-outfit files match the protected baseline. Shared runtime/catalog/tooling was not edited by this author. Formal R08 freeze and sample remain with root/judge.

## Changed source files

${sourceFiles.map(p=>'- '+p).join('\n')}

Generated draft files stay under ai-workspace/workspace/gemini. Current proof, exact SVG before/after files and this handoff stay in studies/R08; previous-round evidence is retained.

## Remaining locations for future verification

- Hair: further separate the nape/side falls around stage x43–55 y64–99 and outer curls x20–38 / x100–118 y102–140; check the remaining fine donor strokes at the right crown/temple. The original's outward small-curl series remains less abundant. These are ongoing HUM strand locations, not claimed resolved by this round.
- Cloth: check the load-to-fold transition at y118–136 and the small lawn tiers at x53–86 y124–133. The original's complete skirt/edge detail remains simplified. R07 sleeves are intentionally retained; any remaining equal-width lining is for future judgment.
- Tail: the broad S-sweep light around x35–65 y153–188 and tuft separation are unchanged and remain a future HUM material check; no current tail repair is claimed.
- GEM-R07-02: W-shaped mouth, small leg accessories and the shoulder/chest/far-wrist skin planes remain unchanged. Preserve actual reference gestures and heterochromia in any later repair.

Visual improvement and lack of a known regression in these author comparisons do not establish a formal review result.
`;
await fs.writeFile(path.join(out,'author-handoff.md'),handoff);
const images=['normal-before-after','F1-before-after','F1-hair-before-after','F1-cloth-before-after','M2-context','M2-hair-before-after','native-informed-hair','native-informed-cloth','native-material-reference','M1-before-after','M3-before-after','retained-sleeve-case-before-after','native-body-8-before-after','native-body-9-before-after','body-unchanged','switch-state-regression'];
await fs.writeFile(path.join(out,'index.html'),`<!doctype html><html lang="en"><meta charset="utf-8"><title>Gemini R08 author evidence</title><style>body{background:#eee9f2;color:#493f56;font:16px Arial;margin:24px}img{display:block;max-width:100%;margin:12px 0 32px}</style><h1>Gemini R08 author evidence</h1><p>Exact signed R07 fixed arrangements versus current R08 draft. Author evidence only; no score, freeze or new sample.</p><p><a href="author-handoff.md">R08 handoff</a> · <a href="evidence.json">Exact sources and hashes</a></p>${images.map(n=>`<h2>${n.replaceAll('-',' ')}</h2><img src="${n}.png" alt="${n}">`).join('')}</html>`);
console.log(JSON.stringify({output:relative(out),changedStandardLayers:Object.entries(audit.layerComparison.standard).filter(([,v])=>!v.unchanged).map(([k])=>k),compatibleTargets:Object.keys(audit.layerComparison.compatibility).length,unchangedFixedCases:audit.fixedCaseReplay,mannequinUnchanged:audit.mannequin.unchanged,protectedInputs:audit.protectedFiles.length,sourceFiles}));

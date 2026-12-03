// R09 author evidence only: replay the signed R08 layers, never redraw a sample
// or write a review, catalog, runtime asset or earlier result.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {order,strip,namespace,wrap} from '../../fashion-character.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const draft=path.join(root,'ai-workspace/workspace/gemini');
const out=path.join(draft,'studies/R09');
const runtime=path.join(root,'ai-workspace/runtime');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const json=async file=>JSON.parse(await fs.readFile(file,'utf8'));
const relative=file=>path.relative(root,file).replaceAll('\\','/');
const old=await json(path.join(out,'baseline.json'));
const frozen=path.join(root,old.frozen);
const reportFile=path.join(root,'results/R08/gemini/review.json');
const reportBytes=await fs.readFile(reportFile);
if(sha(reportBytes)!=='c281d701d2f5dcfcdd6a257316335c6ff892e8326179e4e18a41b5b4e355fbdc')throw new Error('Signed R08 report changed');
const report=JSON.parse(reportBytes);
const ledger=await json(path.join(root,'results/R08/gemini/browser/evidence.json'));
const catalog=await json(path.join(runtime,'review-rounds/round-68/catalog.json'));
const frozenRole=catalog.characters.find(c=>c.id==='gemini');
const manifest=await json(path.join(draft,'compatibility/manifest.json'));
if(manifest.sourceRound!==69||!manifest.validation.valid)throw new Error('Current R09 compatibility build required');
if(manifest.nativeHash!==report.nativeHash||catalog.nativeHash!==report.nativeHash)throw new Error('Native pool does not match the signed R08 baseline');
const audit={round:'R09',kind:'author diagnostic; not a formal sample or review',findings:['HUM-R08-06','GEM-R08-01'],signedReport:{path:relative(reportFile),sha256:sha(reportBytes),inputHash:report.inputHash,seed:report.seed,sampleSha256:report.sampleSha256},frames:[],nativeReferences:[],protectedFiles:[],changedFiles:[],layerComparison:{standard:{},compatibility:{}},inputValidation:{}};
audit.artDirection={path:'ai-workspace/state/fashion-art-direction.md',sha256:sha(await fs.readFile(path.join(root,'ai-workspace/state/fashion-art-direction.md')))};
for(const board of report.evidence.boards){
 if(sha(await fs.readFile(path.join(root,'results/R08/gemini',board.file)))!==board.sha256)throw new Error('Signed browser proof hash mismatch: '+board.file);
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
  audit.mutableLiveInputDrift={file,preHoldSha256:expected,currentSha256:actual,handling:'Read only; author replay uses immutable round-68 catalog and exact signed layer ledger. The role builder nativeHash and all non-top target layers are verified separately.'};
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
  const bytes=await fs.readFile(file),inner=namespace(strip(bytes.toString()),'r09-evidence-'+entry.slot);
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
 const a=await saveFrame(name+'-before',before,'R08 frozen / '+name);
 const b=await saveFrame(name+'-after',after,'R09 draft / '+name);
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
const m1=await pair('M1',ledger.cases[0].mixedLayers);
const nativeM1=await saveFrame('M1-native',await replay(ledger.cases[0].nativeLayers,false),'R08 native N1');
await sheet('M1-context',[nativeM1,...m1]);
const priorHair=report.evidence.priorRegression.cases.find(c=>c.caseId==='gemini--r67--pair-back-hair_front-hair--n4');
const hairFrames=await pair('retained-hair-case',priorHair.currentLayers);
for(const [name,columns,region] of [
 ['F1-hair',full,{left:36,top:18,width:67,height:83}],
 ['retained-hair',hairFrames,{left:36,top:18,width:67,height:83}],
 ['F1-cloth',full,{left:16,top:98,width:109,height:85}],
 ['M1-cloth',m1,{left:16,top:98,width:109,height:85}]
]){
 const crops=[];
 for(const c of columns){
  const input=await sharp(Buffer.from(c.svg),{density:432}).extract(Object.fromEntries(Object.entries(region).map(([k,v])=>[k,v*6]))).flatten({background:'#f3eff6'}).png().toBuffer();
  crops.push({input,label:c.label+' / actual SVG 6x',width:region.width*6,height:region.height*6});
 }
 await sheet(name+'-before-after',crops);
}
audit.fixedCaseReplay=[];
for(const i of [1,2]){
 const name=i===1?'M2':'M3',frames=await pair(name,ledger.cases[i].mixedLayers);
 if(sha(frames[0].input)!==sha(frames[1].input))throw new Error('Confirmed fixed control changed: '+name);
 audit.fixedCaseReplay.push({name,caseId:ledger.cases[i].caseId,target:ledger.cases[i].mixed.__pose,pngIdentical:true});
}
const priorSleeve=report.evidence.priorRegression.cases.find(c=>c.caseId==='gemini--r67--top--n2');
const sleeveFrames=await pair('retained-sleeve-case',priorSleeve.currentLayers);
if(sha(sleeveFrames[0].input)!==sha(sleeveFrames[1].input))throw new Error('Confirmed sleeves changed');
audit.fixedCaseReplay.push({name:'retained-sleeve-case',caseId:priorSleeve.caseId,target:priorSleeve.selection.__pose,pngIdentical:true});
for(const id of ['native-body-8','native-body-9']){
 const layers=order.map(key=>({slot:key,source:'ai',pose:id,path:frozenRole.compatibility.poses[id].layers[key],transform:null}));
 await pair(id,layers);
}
const bodyBefore=await fs.readFile(path.join(frozen,'mannequin.svg')),bodyAfter=await fs.readFile(path.join(draft,'mannequin.svg'));
if(sha(bodyBefore)!==sha(bodyAfter))throw new Error('Standard mannequin changed');
audit.mannequin={unchanged:true,sha256:sha(bodyAfter)};
await sheet('body-unchanged',[{input:await raster(bodyBefore.toString()),label:'R08 frozen mannequin',width:420,height:678},{input:await raster(bodyAfter.toString()),label:'R09 identical mannequin',width:420,height:678}]);
const switches=[];
for(const [i,step] of ledger.switches.slice(-5).entries()){
 const frame=await replay(step.layers,true);
 await fs.writeFile(path.join(out,'switch-'+i+'.svg'),frame.svg);
 const input=await sharp(Buffer.from(frame.svg),{density:216}).extract({left:30*3,top:10*3,width:90*3,height:83*3}).flatten({background:'#f3eff6'}).png().toBuffer();
 switches.push({input,label:['Standard','Native face','Restored face','Native features','Restored features'][i],width:270,height:249});
 audit.frames.push({name:'switch-'+i,kind:'static replay of signed switch state, not a new interactive test',sha256:sha(frame.svg),layers:frame.actualLayers});
}
await sheet('switch-state-regression',switches);

const donorFile=path.resolve(root,'../../qq-show-fashion/fashion/extracted/1014731-482.swf/frames/1.svg');
const donorBytes=await fs.readFile(donorFile);
audit.donorPaintChanges={source:'1014731-482.swf',frameSha256:sha(donorBytes),shape:'shape0',paleFacePaths:[2,3],whiteHatchPaths:Array.from({length:18},(_,i)=>16+i),changes:'Native complete source d retained; pale faces recolored before tint, 18 white hatch paths set to .018 opacity; masks excluded. Own rooted-lock ribbons are separate geometry.'};
await sharp(donorBytes,{density:216}).flatten({background:'#f3eff6'}).png().toFile(path.join(out,'native-donor-frame.png'));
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
 audit.nativeReferences.push({unit,sourceId:meta.source.id,actualFrame:relative(file),frameSha256:sha(bytes),shape:meta.source.shapeId,pathIndex:meta.source.placedPathIndex,subpath:meta.source.subpathIndex,unitBounds:meta.nativeBounds,displayedStageCrop:crop,usage:'Visual reference for new R09 rooted fibres and folded drape geometry (R08 hem retained); no full source hair or garment substituted. Existing native material borrowing remains separately recorded.'});
}
await sheet('native-material-reference',nativeColumns);
await sheet('native-informed-hair',[nativeColumns[0],nativeColumns[1],{input:await sharp(Buffer.from(full[1].svg),{density:432}).extract({left:36*6,top:18*6,width:67*6,height:83*6}).flatten({background:'#f3eff6'}).png().toBuffer(),label:'R09 / rooted lock detail',width:402,height:498}]);
await sheet('native-informed-cloth',[nativeColumns[2],nativeColumns[3],{input:await sharp(Buffer.from(full[1].svg),{density:432}).extract({left:16*6,top:98*6,width:109*6,height:85*6}).flatten({background:'#f3eff6'}).png().toBuffer(),label:'R09 / loaded folds and hem returns',width:654,height:510}]);
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(audit,null,2)+'\n');
const sourceFiles=audit.changedFiles.filter(p=>p.startsWith('tools/'));
const handoff=`# Gemini Fashion R09 author handoff

R09 draft after explicit team release. Targets GEM-R08-01 and HUM-R08-06 in both hair and cloth. No score, acceptance, freeze or new formal sample is issued.

## Baseline and actual arrangements

Signed R08 report SHA-256: ${sha(reportBytes)}. Complete signed critique and seven browser boards read; board hashes checked. Exact frozen role: ${old.frozen}. Initial active character, mannequin and all fourteen layers matched this freeze. R08 receipt and earlier files are preserved.

F1 uses the same standard composition and gesture. M1 is the exact R08 bottom/n2 mix on native-body-3, retaining native 1002062 hair, 1043299 top, face, hands, 1001004 earrings and official shoe transforms. The retained R07 hair pair uses R08's signed currentLayers on native-body-2 with its gray poncho and black skirt. M2 top+hands/native-body-2, M3 shoes/native-body-6 and the retained R07 top case are unchanged controls. Neighbor native-body-8/9 arrangements are also replayed. These are author replays, not a formal R09 sample.

## Actual vector changes

Hair: before the existing hue map, 1014731-482 pale compound faces #b69d85 and #d9cbbf become subordinate midtones #8c7462 and #9d8472, and its white hatch paths use opacity .018. This addresses the dense bright scratch system itself rather than covering it with another uniform texture. Source d, masks, root transforms, selectors, gradient hue endpoints and outer silhouette remain. Twelve authored tapered ribbons organize three crown locks and one returning chest lock: dark inner valleys, sparse outer-bend fibres, unequal split/rejoin tips. Locations: crown x55–88 y23–48, right chest x86–91 y54–89. R08 cheek/lower-curl fine work is retained.

Cloth: both long drapes now have a new curved loaded outer face, lilac inner reverse, two shorter tapered pressure valleys and broken reflected crest. The old long-band paint is subordinate at .30 opacity; the R08 added surface is replaced by these new faces. Left fold runs from existing waist x53–56 y109 through x39 y137 to x24 y161; right follows x82 y110 through x93 y139 to x112 y166. Each reverse curls into a short dark inner lip. The main valley narrows to zero near y130/131 and opens again lower down; its contrast was reduced after the first 6x author inspection. These are cloth surfaces inside the original complete drape clips, not garment transplants. Waist-slope adaptation is preserved for every compatible target. Sleeve lining, short skirt and tail retain their R08 construction; no complete repair of those remaining areas is claimed.

## Native examples visually confirmed

Original SVG reference crops, 1014731 donor frame and R08 signed 07-material were viewed. Exact raw frame hashes and source shape/path metadata are in evidence.json.

${audit.nativeReferences.map(n=>'- '+n.sourceId+' / '+n.shape+' / p'+n.pathIndex+'.s'+n.subpath+'; native unit bounds ['+n.unitBounds.map(v=>Number(v.toFixed(2))).join(', ')+']; displayed crop '+JSON.stringify(n.displayedStageCrop)+'.').join('\n')}

1005072-482: converging crown roots, distinct dark inner edge and unequal tips. 1026875-482: long split/rejoin strands, broad quiet midtone, interrupted reflection. 1031454-442: chest/shoulder tension and short dark returned planes with narrow crests. 1018139-421: overlapping tier seams and folded edge thickness. 1017290-421: loaded waist-to-hem folds with unequal widening; lace was not copied. R08 board also confirms 1002062/1017387/1012245 native hair and 1043299/1023350/1023351/1015358 cloth in their actual arrangements. New R09 ribbons/faces are authored. Existing native-derived material is recorded separately.

## Material and connectivity impact

Only front-hair, back-hair and bottom change visually. Eleven other standard layers and all standard/compatible anatomy remain byte-identical. All twelve compatible variants change the same three layers. Top is byte-identical: the confirmed R07 short round sleeves, cavity and lining folds remain. All 26 wrist-return groups and all 39 waist-facing/chain/star groups are byte-identical. Neck/head, shoulder, sleeve-root, wrist/hand, chest inset and waist joints retain their locations. Pointing and near-chin hands, heterochromia, crossed legs, ankle interfaces and footwear are unchanged. New paint belongs to its own hair/bottom layer and comes off with that layer. No borrowed skin patch or new shared dependency.

Hair uses quiet midtones, narrow curved fibres and deep local valleys; drapes use broader cloth fall planes and short reversed lips. Sleeve ivory lining, matte skirt, metallic chains and tail remain separate existing materials. The source hatch reduction affects all placements of that donor; F1, retained hair mix, face-state and neighbor evidence show the current result.

## Current evidence and validation

[Normal size](normal-before-after.png), [F1](F1-before-after.png), [hair 6x](F1-hair-before-after.png), [cloth 6x](F1-cloth-before-after.png), [M1 bottom context](M1-context.png), [M1 cloth](M1-cloth-before-after.png), [retained hair mix](retained-hair-case-before-after.png), [retained hair 6x](retained-hair-before-after.png), [native hair](native-informed-hair.png), [original donor](native-donor-frame.png), [native cloth](native-informed-cloth.png), [M2](M2-before-after.png), [M3](M3-before-after.png), [retained sleeve](retained-sleeve-case-before-after.png), [neighbor8](native-body-8-before-after.png), [neighbor9](native-body-9-before-after.png), [body](body-unchanged.png), [face states](switch-state-regression.png).

Executed: node tools/remake/build.mjs gemini; node tools/remake/characters/gemini-compatibility.mjs; syntax checks on changed generators; source/standard hash verification and 168 compatible layer hashes. Twelve targets validated. M2/M3/retained-top PNG controls are identical. Mannequin, anatomy, wrists and waist/star groups are unchanged. Five face/feature states are statically recomposed from the signed ledger; this is not a new interactive UI test. No test code added or run. Earlier report/receipt/boards and frozen shared inputs match the protected baseline. Shared runtime/catalog/tooling not edited.

## Changed source files

${sourceFiles.map(p=>'- '+p).join('\n')}

Generated output remains under ai-workspace/workspace/gemini; current before/after SVG/PNG, hashes and handoff stay in studies/R09. Prior drafts and results retained.

## Remaining locations

- Hair: nape/side falls x43–55 y64–99; lower curls x20–38 and x100–118 y102–140; remaining duplicated donor systems at temples and lower tips. Original outward small-curl sequence is still simplified. Check root separation and narrow reflected peak at normal size and 6x; no full HUM resolution claimed.
- Cloth: drape upper load-to-fall transition y110–135 and rolled lower lips y146–168 need independent review; original outline is still pointed. Short skirt layers x53–86 y124–133 and sleeve/chest reflection differences remain simplified and unchanged this round.
- Tail: broad S-sweep x35–65 y153–188 remains unchanged; needs fine fur/material separation in a future release.
- GEM-R08-02 remains: W mouth, small leg accessory group, shoulder/chest and far wrist skin planes. Preserve confirmed gesture and heterochromia when revising.

Root/judge owns formal R09 freeze, sampling and review. Author structural checks do not establish a formal pass.
`;
await fs.writeFile(path.join(out,'author-handoff.md'),handoff);
const images=['M1-context','M1-cloth-before-after','retained-hair-case-before-after','retained-hair-before-after','normal-before-after','F1-before-after','F1-hair-before-after','F1-cloth-before-after','native-informed-hair','native-informed-cloth','native-material-reference','M1-before-after','M2-before-after','M3-before-after','retained-sleeve-case-before-after','native-body-8-before-after','native-body-9-before-after','body-unchanged','switch-state-regression'];
await fs.writeFile(path.join(out,'index.html'),`<!doctype html><html lang="en"><meta charset="utf-8"><title>Gemini R09 author evidence</title><style>body{background:#eee9f2;color:#493f56;font:16px Arial;margin:24px}img{display:block;max-width:100%;margin:12px 0 32px}</style><h1>Gemini R09 author evidence</h1><p>Exact signed R08 fixed arrangements versus current R09 draft. Author evidence only; no score, freeze or new sample.</p><p><a href="author-handoff.md">R09 handoff</a> · <a href="evidence.json">Exact sources and hashes</a></p>${images.map(n=>`<h2>${n.replaceAll('-',' ')}</h2><img src="${n}.png" alt="${n}">`).join('')}</html>`);
console.log(JSON.stringify({output:relative(out),changedStandardLayers:Object.entries(audit.layerComparison.standard).filter(([,v])=>!v.unchanged).map(([k])=>k),compatibleTargets:Object.keys(audit.layerComparison.compatibility).length,unchangedFixedCases:audit.fixedCaseReplay,mannequinUnchanged:audit.mannequin.unchanged,protectedInputs:audit.protectedFiles.length,sourceFiles}));

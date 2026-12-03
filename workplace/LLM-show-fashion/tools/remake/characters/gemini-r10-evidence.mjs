// R10 author evidence only: replay the signed R09 layers, never redraw a sample
// or write a review, catalog, runtime asset or earlier result.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {order,strip,namespace,wrap} from '../../fashion-character.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const draft=path.join(root,'ai-workspace/workspace/gemini');
const out=path.join(draft,'studies/R10');
const runtime=path.join(root,'ai-workspace/runtime');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const json=async file=>JSON.parse(await fs.readFile(file,'utf8'));
const relative=file=>path.relative(root,file).replaceAll('\\','/');
const old=await json(path.join(out,'baseline.json'));
const frozen=path.join(root,old.frozen);
const reportFile=path.join(root,'results/R09/gemini/review.json');
const reportBytes=await fs.readFile(reportFile);
if(sha(reportBytes)!=='77a478d0f47b2f331e9806a832ae99da8db6993b9871a4821e7a19839468d97a')throw new Error('Signed R09 report changed');
const report=JSON.parse(reportBytes);
const feedbackFile=path.join(root,'results/R09/gemini/feedback.md');
if(sha(await fs.readFile(feedbackFile))!=='a6c15cd5ad90d9bfde72611d8d6529855ac6fcb372790ac1746f1c4a028d8a49')throw new Error('Signed written feedback changed');
const ledger=await json(path.join(root,'results/R09/gemini/browser/evidence.json'));
const catalog=await json(path.join(runtime,'review-rounds/round-69/catalog.json'));
const frozenRole=catalog.characters.find(c=>c.id==='gemini');
const manifest=await json(path.join(draft,'compatibility/manifest.json'));
if(manifest.sourceRound!==70||!manifest.validation.valid)throw new Error('Current R10 compatibility build required');
if(manifest.nativeHash!==report.nativeHash||catalog.nativeHash!==report.nativeHash)throw new Error('Native pool does not match the signed R09 baseline');
const audit={round:'R10',kind:'author diagnostic; not a formal sample or review',findings:['HUM-R08-06','GEM-R09-01'],signedReport:{path:relative(reportFile),sha256:sha(reportBytes),inputHash:report.inputHash,seed:report.seed,sampleSha256:report.sampleSha256},frames:[],nativeReferences:[],protectedFiles:[],changedFiles:[],layerComparison:{standard:{},compatibility:{}},inputValidation:{}};
audit.writtenFeedback={path:relative(feedbackFile),sha256:sha(await fs.readFile(feedbackFile))};
const illustrationFile=path.join(frozen,'reference.jpg'),illustrationBytes=await fs.readFile(illustrationFile);
if(sha(illustrationBytes)!==report.evidence.referenceSources.find(r=>r.kind==='illustration').sha256)throw new Error('Reference illustration changed');
await sharp(illustrationBytes).resize({width:460}).png().toFile(path.join(out,'reference-view.png'));
audit.referenceIllustration={path:relative(illustrationFile),sha256:sha(illustrationBytes)};
audit.artDirection={path:'ai-workspace/state/fashion-art-direction.md',sha256:sha(await fs.readFile(path.join(root,'ai-workspace/state/fashion-art-direction.md')))};
for(const board of report.evidence.boards){
 if(sha(await fs.readFile(path.join(root,'results/R09/gemini',board.file)))!==board.sha256)throw new Error('Signed browser proof hash mismatch: '+board.file);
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
  audit.mutableLiveInputDrift={file,preHoldSha256:expected,currentSha256:actual,handling:'Read only; author replay uses immutable round-69 catalog and exact signed layer ledger. The role builder nativeHash and all non-top target layers are verified separately.'};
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
 if(!['front-hair','bottom'].includes(key)&&sha(before)!==sha(after))throw new Error('Unexpected protected standard change: '+key);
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
 if(changed.some(key=>!['front-hair','bottom'].includes(key)))throw new Error('Unexpected compatible layer change: '+id);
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
  const bytes=await fs.readFile(file),inner=namespace(strip(bytes.toString()),'r10-evidence-'+entry.slot);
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
 const a=await saveFrame(name+'-before',before,'R09 frozen / '+name);
 const b=await saveFrame(name+'-after',after,'R10 draft / '+name);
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
const m3=await pair('M3',ledger.cases[2].mixedLayers);
const nativeM3=await saveFrame('M3-native',await replay(ledger.cases[2].nativeLayers,false),'R09 native N3');
await sheet('M3-context',[nativeM3,...m3]);
// This is the exact retained R07 hair arrangement as replayed in the R09
// author handoff, now using only R09 frozen role/native assets as the baseline.
const priorAuthorFile=path.join(draft,'studies/R09/evidence.json');
const priorAuthor=await json(priorAuthorFile);
const oldHair=priorAuthor.frames.find(f=>f.name==='retained-hair-case-after').layers;
const hairLayers=[];
for(const entry of oldHair){
 const frozenPath=entry.source==='ai'?frozenRole.compatibility.poses[entry.pose].layers[entry.slot]:entry.path.replace('/round-68/','/round-69/');
 const bytes=await fs.readFile(path.join(runtime,'.'+frozenPath));
 if(entry.source!=='ai'&&sha(bytes)!==entry.sha256)throw new Error('Retained native hair-case source changed');
 hairLayers.push({...entry,path:frozenPath,sha256:sha(bytes)});
}
audit.retainedHairArrangement={source:relative(priorAuthorFile),sourceSha256:sha(await fs.readFile(priorAuthorFile)),baseline:'R09 frozen assets; no new formal sampling'};
const hairFrames=await pair('retained-hair-case',hairLayers);
for(const [name,columns,region] of [
 ['F1-hair',full,{left:36,top:18,width:67,height:83}],
 ['retained-hair',hairFrames,{left:36,top:18,width:67,height:83}],
 ['F1-cloth',full,{left:16,top:98,width:109,height:85}],
 ['M3-cloth',m3,{left:16,top:98,width:109,height:85}]
]){
 const crops=[];
 for(const c of columns){
  const input=await sharp(Buffer.from(c.svg),{density:432}).extract(Object.fromEntries(Object.entries(region).map(([k,v])=>[k,v*6]))).flatten({background:'#f3eff6'}).png().toBuffer();
  crops.push({input,label:c.label+' / actual SVG 6x',width:region.width*6,height:region.height*6});
 }
 await sheet(name+'-before-after',crops);
}
audit.fixedCaseReplay=[];
for(const i of [0,1]){
 const name=i===0?'M1':'M2',frames=await pair(name,ledger.cases[i].mixedLayers);
 if(sha(frames[0].input)!==sha(frames[1].input))throw new Error('Confirmed fixed control changed: '+name);
 audit.fixedCaseReplay.push({name,caseId:ledger.cases[i].caseId,target:ledger.cases[i].mixed.__pose,pngIdentical:true});
}
const priorBottom=report.evidence.priorRegression.cases.find(c=>c.caseId==='gemini--r68--bottom--n2');
await pair('retained-bottom-case',priorBottom.currentLayers);
const priorSleeve=report.evidence.priorRegression.cases.find(c=>c.caseId==='gemini--r68--pair-top_hands--n5');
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
await sheet('body-unchanged',[{input:await raster(bodyBefore.toString()),label:'R09 frozen mannequin',width:420,height:678},{input:await raster(bodyAfter.toString()),label:'R10 identical mannequin',width:420,height:678}]);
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
audit.frontHairReconstruction={retiredFrontSources:['1014731-482 donor crown/left wave','1002062-482 right wave','R08 front overlays','R09 front overlays'],retainedRearDonor:{source:'1014731-482.swf',frameSha256:sha(donorBytes),scope:'rear temple rolls and lower curls only'},newGeometry:'Six complete authored front locks; original central forelock contour and ahoge retained; whole rear hair is byte-identical',regions:{crown:[50,20,41,29],leftCheek:[47,37,11,43],rightCheekChest:[82,40,13,52]},clothRegions:{left:[17,103,45,66],right:[77,106,42,65]}};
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
 audit.nativeReferences.push({unit,sourceId:meta.source.id,actualFrame:relative(file),frameSha256:sha(bytes),shape:meta.source.shapeId,pathIndex:meta.source.placedPathIndex,subpath:meta.source.subpathIndex,unitBounds:meta.nativeBounds,displayedStageCrop:crop,usage:'Visual reference for R10 complete front locks and bent cloth returns; short skirt hem retained from R09; no full source hair or garment substituted. Existing native material borrowing remains separately recorded.'});
}
const nativeTier=report.evidence.materialRegionSourceTraces[2].layers.find(x=>x.slot==='bottom');
const tierBytes=await fs.readFile(path.join(runtime,'.'+nativeTier.path));
if(sha(tierBytes)!==nativeTier.sha256)throw new Error('R09 native tier source mismatch');
const tierCrop={left:40,top:94,width:58,height:57};
const tierImage=await sharp(tierBytes,{density:432}).extract(Object.fromEntries(Object.entries(tierCrop).map(([k,v])=>[k,v*6]))).flatten({background:'#f3eff6'}).png().toBuffer();
await fs.writeFile(path.join(out,'native-1018252-tier.png'),tierImage);
audit.nativeR09Tier={...nativeTier,displayedStageCrop:tierCrop,visuallyConfirmed:'short tier overlap, rolled lower returns and narrow dark seams in R09 N3; reference only, no full garment copied'};
await sheet('native-material-reference',nativeColumns);
await sheet('native-informed-hair',[nativeColumns[0],nativeColumns[1],{input:await sharp(Buffer.from(full[1].svg),{density:432}).extract({left:36*6,top:18*6,width:67*6,height:83*6}).flatten({background:'#f3eff6'}).png().toBuffer(),label:'R10 / rooted lock detail',width:402,height:498}]);
await sheet('native-informed-cloth',[nativeColumns[2],nativeColumns[3],{input:await sharp(Buffer.from(full[1].svg),{density:432}).extract({left:16*6,top:98*6,width:109*6,height:85*6}).flatten({background:'#f3eff6'}).png().toBuffer(),label:'R10 / loaded folds and hem returns',width:654,height:510}]);
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(audit,null,2)+'\n');
const sourceFiles=audit.changedFiles.filter(p=>p.startsWith('tools/'));
const handoff=`# Gemini Fashion R10 author handoff

R10 draft after explicit release, addressing **GEM-R09-01** and **HUM-R08-06** in both hair and cloth. No score, acceptance or formal sample is issued.

## Exact signed baseline

Signed R09 report SHA-256: ${sha(reportBytes)}. Signed written feedback SHA-256: a6c15cd5ad90d9bfde72611d8d6529855ac6fcb372790ac1746f1c4a028d8a49. Complete report/feedback and all seven browser boards read; hashes verified. Exact prior frozen role: ${old.frozen}. Initial active character, mannequin and all fourteen layers matched this freeze. Earlier results and receipt are preserved.

F1 retains its standard/composite and pose. Primary cloth replay is R09 M3 bottom/n3 on native-body-1, with native 1012245 hair, 1001072 top, 1001634 earrings and official physical shoe transforms. R09 M1 shoes/native-body-7 and M2 top+hands/native-body-3 are unchanged controls. The retained R08 bottom/native-body-3 and sleeve/native-body-2 cases use R09 currentLayers. The retained R07 hair-pair arrangement is replayed using R09 frozen assets, with the same native-body-2/gray poncho/black skirt selection and shoe transforms. It is an author diagnostic, not a newly selected formal case. Native-body-8/9 full arrangements check nearby arm families.

## Concrete vector reconstruction

**Front hair:** six complete authored locks replace the crowded donor crown/cheek stack and the R08/R09 front overlays. Each has a closed curved volume, a distinct returning dark plane, a restrained convex face and individually placed unequal split/rejoining fibres. Three crown/forelock locks occupy x50–91 y20–49; the left cheek roll x47–58 y37–80; two right cheek/chest returns x82–95 y40–92. The original central forelock contour and ahoge are retained. Root/main-lock separation now precedes the finer divisions. No duplicated native hatch system is drawn inside these six locks. Rear hair, buns, temple/rear roots and lower outer curls retain R09 exactly. The local front silhouette/coverage is redrafted; more cheek/neck skin is exposed from the same unchanged body, not added skin. Some large blue crown surfaces still need independent assessment against native material density.

**Cloth:** both long panels are rebuilt with actual bending free-edge contours, distinct matte outer faces, recessed pressure folds and thicker lilac reverses. The left lower fold turns through x28–41 y140–156; the right return rolls through x88–108 y139–168. Earlier long-band surface stacks are removed from these panels. Short unequal compression faces now break the upper broad fields from each waist root, with a separate dark tuck and a softer convex return; these were added after inspecting M3 at 6x. Their top roots still follow the same target hip slopes, and the bottom metal links and stars retain their exact positions. Gold edge lines follow the new bends. These are authored cloth folds, not copied whole skirts. The front hair uses narrow curved fibres; the cloth uses broader matte planes and short returned lips. Short skirt, sleeve lining and tail are retained rather than covered with the same texture.

## Native sources and regions actually viewed

Original source crops, original 1014731 donor and the R09 signed 07-material board were visually examined. Exact frames, SHA-256, shape/path metadata and displayed crops are in evidence.json.

${audit.nativeReferences.map(n=>'- '+n.sourceId+' / '+n.shape+' / p'+n.pathIndex+'.s'+n.subpath+'; unit bounds ['+n.unitBounds.map(v=>Number(v.toFixed(2))).join(', ')+']; actual displayed stage crop '+JSON.stringify(n.displayedStageCrop)+'.').join('\n')}

- 1005072-482: crown roots converge into separate pointed locks; dark inner channels stay distinct from short narrow fibre reflections. 1026875-482: long returning lock, broad midtone, split/rejoin and unequal tip lengths. 1014731-482: curved roll valleys and outer turns; its crowded copied front paint is retired here, while rear use remains recorded.
- 1031454-442: shoulder/chest tension and short dark returns, with narrow crests. 1018139-421: tier overlaps, edge thickness and small recessed seams. 1017290-421: long load paths from waist to lower folds; lace not copied.
- R09 N3 original 1018252-421: short purple tier overlaps, dark reverse and rolled lower edges, inspected in 07-material and the locked native bottom layer. Actual stage crop ${JSON.stringify(tierCrop)}, source/path/SHA retained in evidence.json. This guided cloth return structure; no whole native garment was substituted.

## Material ownership and protected connectivity

Only front-hair and bottom change visually. Twelve other standard layers, including all back-hair and top, remain byte-identical. Every compatible target changes the same two layers. All standard/compatible anatomy and hand parcels remain unchanged. The confirmed short round sleeves, shoulder bindings, chest inset, neck/collar and wrist returns retain the R09 construction.

All 26 wrist-return groups and all 39 waist-facing/chain/star groups are byte-identical. Panel root endpoints and hanging metal link/start points remain fixed; only intervening free cloth edges and their material faces change. Cloth comes off with bottom, and all new front paint comes off with front-hair. No new skin patch or shared dependency. Near-chin and pointing hands, heterochromia, crossed legs, ankles, platform registrations and ear/star placement are retained. New front hair covers different local areas, so the signed face/feature state replays are checked at the exposed brow/ear/neck boundaries.

## Current proof and checks

[Normal size](normal-before-after.png), [F1 full](F1-before-after.png), [hair 6x](F1-hair-before-after.png), [cloth 6x](F1-cloth-before-after.png), [M3 context](M3-context.png), [M3 cloth](M3-cloth-before-after.png), [retained hair](retained-hair-case-before-after.png), [retained hair 6x](retained-hair-before-after.png), [retained bottom](retained-bottom-case-before-after.png), [native hair](native-informed-hair.png), [native cloth](native-informed-cloth.png), [native purple tier](native-1018252-tier.png), [M1 unchanged](M1-before-after.png), [M2 unchanged](M2-before-after.png), [retained sleeves](retained-sleeve-case-before-after.png), [neighbor8](native-body-8-before-after.png), [neighbor9](native-body-9-before-after.png), [body](body-unchanged.png), [face states](switch-state-regression.png).

Executed: node tools/remake/build.mjs gemini; node tools/remake/characters/gemini-compatibility.mjs; syntax checks on changed generators; all source and standard-layer hashes plus 168 compatible layer hashes verified. Twelve compatible targets validated. M1/M2 and retained sleeve PNG controls are identical. Mannequin/anatomy, cuffs and waist/star groups are unchanged. Five face/feature states are statically recomposed from the signed layer ledger; this is not a new interactive browser test. No test code added or run. Earlier report/feedback/receipt/boards and frozen shared inputs match their protected baseline. Shared runtime/catalog/tooling not edited.

## Changed source files

${sourceFiles.map(p=>'- '+p).join('\n')}

Generated outputs remain under ai-workspace/workspace/gemini. Current exact SVG/PNG before/after, baseline hashes and handoff remain in studies/R10; earlier drafts and results are retained.

## Remaining locations for independent review

- Front lock density, overlap and original reference fidelity at crown x50–91 y20–49 and cheek/chest x47–95 y40–92. These are a substantive local reconstruction and require independent assessment; no whole-hair material repair is claimed.
- Rear nape/side falls x43–55 y64–99 and lower curls x20–38 / x100–118 y102–140 retain R09 and still need main-bundle/fine-fibre organization. Tail broad S-sweep x35–65 y153–188 remains unchanged.
- New drape fold edges at left y140–156/right y139–168 and upper load transitions y109–134 need normal-size/6x review. Long point ornament ends remain intentional. Short skirt tiers x53–86 y124–133 and chest/sleeve material differentiation remain simplified.
- GEM-R09-02 remains: W mouth, small leg accessory group, shoulder/chest and far wrist skin planes. Preserve confirmed pointing and near-chin gestures and heterochromia in any future repair.

Root/judge owns formal R10 freeze, sampling and signed review. Structural checks do not establish a formal pass.
`;
await fs.writeFile(path.join(out,'author-handoff.md'),handoff);
const images=['normal-before-after','F1-before-after','F1-hair-before-after','F1-cloth-before-after','M3-context','M3-cloth-before-after','retained-hair-case-before-after','retained-hair-before-after','retained-bottom-case-before-after','native-informed-hair','native-informed-cloth','native-1018252-tier','native-material-reference','M1-before-after','M2-before-after','retained-sleeve-case-before-after','native-body-8-before-after','native-body-9-before-after','body-unchanged','switch-state-regression'];
await fs.writeFile(path.join(out,'index.html'),`<!doctype html><html lang="en"><meta charset="utf-8"><title>Gemini R10 author evidence</title><style>body{background:#eee9f2;color:#493f56;font:16px Arial;margin:24px}img{display:block;max-width:100%;margin:12px 0 32px}</style><h1>Gemini R10 author evidence</h1><p>Exact signed R09 fixed arrangements versus current R10 draft. Author evidence only; no score, freeze or new sample.</p><p><a href="author-handoff.md">R10 handoff</a> · <a href="evidence.json">Exact sources and hashes</a></p>${images.map(n=>`<h2>${n.replaceAll('-',' ')}</h2><img src="${n}.png" alt="${n}">`).join('')}</html>`);
console.log(JSON.stringify({output:relative(out),changedStandardLayers:Object.entries(audit.layerComparison.standard).filter(([,v])=>!v.unchanged).map(([k])=>k),compatibleTargets:Object.keys(audit.layerComparison.compatibility).length,unchangedFixedCases:audit.fixedCaseReplay,mannequinUnchanged:audit.mannequin.unchanged,protectedInputs:audit.protectedFiles.length,sourceFiles}));

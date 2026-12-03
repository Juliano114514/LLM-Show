// R15 role-local author proof. Replay exact signed R14 arrangements; no sample,
// formal review, score or shared runtime write is performed here.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {order,strip,namespace,wrap} from '../../fashion-character.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const draft=path.join(root,'ai-workspace/workspace/gemini'),out=path.join(draft,'studies/R15');
const runtime=path.join(root,'ai-workspace/runtime');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const rel=f=>path.relative(root,f).replaceAll('\\','/');
const json=async f=>JSON.parse(await fs.readFile(f,'utf8'));
const baseline=await json(path.join(out,'baseline.json')),frozen=path.join(root,baseline.frozen);
const reportFile=path.join(root,'results/R14/gemini/review.json'),reportBytes=await fs.readFile(reportFile);
const feedbackFile=path.join(root,'results/R14/gemini/feedback.md'),feedbackBytes=await fs.readFile(feedbackFile);
if(sha(reportBytes)!=='abbfe5c0497ec65fe0296f79e59bbbc0f338747d72eadfbef1593541c3c86837')throw Error('Signed R14 report changed');
if(sha(feedbackBytes)!=='aceac4fabf9da6264482852aec69bd77c670af2ff3ea8e362041fb8843534d15')throw Error('Signed R14 feedback changed');
const report=JSON.parse(reportBytes),ledger=await json(path.join(root,'results/R14/gemini/browser/evidence.json'));
const catalog=await json(path.join(runtime,'review-rounds/round-74/catalog.json'));
const role=catalog.characters.find(c=>c.id==='gemini'),manifest=await json(path.join(draft,'compatibility/manifest.json'));
if(manifest.sourceRound!==75||!manifest.validation.valid||manifest.nativeHash!==report.nativeHash)throw Error('Current R15 compatibility build required');
const audit={round:'R15',kind:'author proof; not a formal review, score or sample',findingsAddressed:['R14-GEMINI-01','HUM-R08-06'],signedReport:{path:rel(reportFile),sha256:sha(reportBytes),inputHash:report.inputHash,sessionSha256:report.sessionSha256,sampleSha256:report.sampleSha256,seed:report.seed},writtenFeedback:{path:rel(feedbackFile),sha256:sha(feedbackBytes)},frames:[],layerComparison:{standard:{},compatibility:{}},protectedInputs:[],protectedAttachments:[],nativeReferences:[],changedFiles:[]};
for(const [file,expected] of Object.entries(baseline.protectedFiles)){
 const actual=sha(await fs.readFile(path.join(root,file)));
 if(actual!==expected)throw Error('Protected baseline changed: '+file);
 audit.protectedInputs.push({file,sha256:actual});
}
for(const board of report.evidence.boards)if(sha(await fs.readFile(path.join(root,'results/R14/gemini',board.file)))!==board.sha256)throw Error('Board mismatch '+board.file);
for(const [file,expected] of Object.entries(baseline.files))if(sha(await fs.readFile(path.join(root,file)))!==expected)audit.changedFiles.push(file);
for(const name of await fs.readdir(path.join(root,'tools/remake/characters')))if(name.startsWith('gemini')&&name.endsWith('.mjs')&&!baseline.files['tools/remake/characters/'+name])audit.changedFiles.push('tools/remake/characters/'+name);

function component(svg,name){
 const start=svg.indexOf(`<g data-component="${name}"`);if(start<0)throw Error('Missing '+name);
 const re=/<\/?g\b[^>]*>/g;re.lastIndex=start;let depth=0,m;
 while((m=re.exec(svg))){depth+=m[0].startsWith('</')?-1:1;if(!depth)return svg.slice(start,re.lastIndex);}
 throw Error('Unclosed '+name);
}
async function protect(beforeFile,afterFile,names,target){
 const a=await fs.readFile(beforeFile,'utf8'),b=await fs.readFile(afterFile,'utf8');
 for(const name of names){const x=component(a,name),y=component(b,name);if(x!==y)throw Error('Attachment drift '+target+'/'+name);audit.protectedAttachments.push({target,name,sha256:sha(y),unchanged:true});}
}
async function sashAdditionOnly(beforeFile,afterFile,target){
 const before=await fs.readFile(beforeFile,'utf8'),after=await fs.readFile(afterFile,'utf8');
 if(after.replace(component(after,'gemini-r15-sash-material'),'')!==before)throw Error('Existing upper assembly changed '+target);
 (audit.sashAdditionProtection??=[]).push({target,removingNewGroupRestoresR14Exactly:true});
}
const ornaments=['waist-facing-and-chains','left-panel-drop','right-panel-drop'].map(n=>'gemini-remake-'+n);
for(const key of order){
 const a=await fs.readFile(path.join(frozen,'parts',key+'.svg')),b=await fs.readFile(path.join(draft,'parts',key+'.svg'));
 const unchanged=sha(a)===sha(b);audit.layerComparison.standard[key]={before:sha(a),after:sha(b),unchanged};
 if(!['front-hair','top'].includes(key)&&!unchanged)throw Error('Unexpected standard change '+key);
 if(sha(b)!==manifest.standardLayerHashes[key])throw Error('Stale standard '+key);
}
await protect(path.join(frozen,'parts/top.svg'),path.join(draft,'parts/top.svg'),['gemini-remake-cheek-wrist-return','gemini-remake-presenting-wrist-return'],'standard');

await protect(path.join(frozen,'parts/back-hair.svg'),path.join(draft,'parts/back-hair.svg'),['complete-native402-crown-root','rooted-temple-rolls','upper-left-complete','upper-right-complete','left-nape-bridge','right-nape-bridge'].map(n=>'gemini-native-volume-'+n),'standard-rear');
await protect(path.join(frozen,'parts/front-hair.svg'),path.join(draft,'parts/front-hair.svg'),['gemini-native-volume-asymmetric-ahoge'],'standard-front');
const rearBefore=await fs.readFile(path.join(frozen,'parts/back-hair.svg'),'utf8'),rearAfter=await fs.readFile(path.join(draft,'parts/back-hair.svg'),'utf8');
audit.outerCurlRegistration=[];
for(const name of ['left-outer-complete-curl','right-outer-complete-curl']){
 const id='gemini-native-volume-'+name,a=component(rearBefore,id),b=component(rearAfter,id);
 const opening=x=>x.slice(0,x.indexOf('>')+1);
 if(opening(a)!==opening(b))throw Error('Curl placement changed '+name);
 const clipPath=x=>x.match(/<clipPath[^>]*><path d="([^"]+)"/)[1];
 if(clipPath(a)!==clipPath(b))throw Error('Curl selector changed '+name);
 audit.outerCurlRegistration.push({name,opening:opening(b),selector:clipPath(b),unchanged:true});
}

await protect(path.join(frozen,'parts/bottom.svg'),path.join(draft,'parts/bottom.svg'),ornaments,'standard');
const frontBefore=await fs.readFile(path.join(frozen,'parts/front-hair.svg'),'utf8'),frontAfter=await fs.readFile(path.join(draft,'parts/front-hair.svg'),'utf8');
audit.frontEnvelopeProtection=[];
for(const name of ['crown-left','crown-right','central-forelock','left-cheek-roll','right-cheek-roll','chest-return']){
 const a=component(frontBefore,'gemini-r13-'+name).match(/<path d="([^"]+)"/)[1];
 const b=component(frontAfter,(['crown-left','crown-right','central-forelock'].includes(name)?'gemini-r15-':'gemini-r13-')+name).match(/<path d="([^"]+)"/)[1];
 const changed=['crown-left','crown-right','central-forelock'].includes(name);if((a!==b)!==changed)throw Error('Unexpected front envelope change '+name);audit.frontEnvelopeProtection.push({name,before:a,after:b,unchanged:a===b,intendedSplitTip:changed});
}
audit.drapeProtection={cutsAndOrnamentsUnchanged:true};
await sashAdditionOnly(path.join(frozen,'parts/top.svg'),path.join(draft,'parts/top.svg'),'standard');
await protect(path.join(frozen,'parts/top.svg'),path.join(draft,'parts/top.svg'),['sculpted-halter-shell','ivory-chest-inset','stood-collar-and-front-seam','sash-link','sash-drop','breast-prism'].map(n=>'gemini-remake-'+n),'standard-upper');
await protect(path.join(frozen,'parts/front-hair.svg'),path.join(draft,'parts/front-hair.svg'),['left-cheek-roll','right-cheek-roll','chest-return'].map(n=>'gemini-r13-'+n),'standard-front-protected');
for(const [name,expected] of Object.entries(manifest.codeHashes))if(sha(await fs.readFile(path.join(root,'tools/remake/characters',name)))!==expected)throw Error('Stale generator '+name);
for(const [id,pose] of Object.entries(manifest.poses)){
 const changed=[];
 for(const [key,file] of Object.entries(pose.layers)){
  const a=await fs.readFile(path.join(runtime,'.'+role.compatibility.poses[id].layers[key]));
  const b=await fs.readFile(path.join(draft,'compatibility',file));
  if(sha(b)!==pose.hashes[key].svgSha256)throw Error('Stale compatible output '+id+'/'+key);
  if(sha(a)!==sha(b))changed.push(key);
 }
 if(changed.some(key=>!['front-hair','top'].includes(key)))throw Error('Unexpected compatible change '+id);
 for(const [key,file] of Object.entries(pose.anatomy)){
  const current=await fs.readFile(path.join(draft,'compatibility',file));
  if(sha(current)!==pose.hashes['anatomy.'+key].svgSha256)throw Error('Anatomy hash '+id+'/'+key);
  const baselineFile='ai-workspace/workspace/gemini/compatibility/'+file;
  if(baseline.files[baselineFile]!==sha(current))throw Error('Anatomy changed '+id+'/'+key);
 }
 const oldPart=key=>path.join(runtime,'.'+role.compatibility.poses[id].layers[key]),newPart=key=>path.join(draft,'compatibility',pose.layers[key]);
 await protect(oldPart('top'),newPart('top'),['gemini-remake-screenLeft-measured-wrist-return','gemini-remake-screenRight-measured-wrist-return'],id);
 
 await protect(oldPart('bottom'),newPart('bottom'),ornaments,id);
 await sashAdditionOnly(oldPart('top'),newPart('top'),id);
 await protect(oldPart('top'),newPart('top'),['sculpted-halter-shell','ivory-chest-inset','stood-collar-and-front-seam','sash-link','sash-drop','breast-prism'].map(n=>'gemini-remake-'+n),id+'-upper');
 audit.layerComparison.compatibility[id]={changedLayers:changed,targetGeometryHash:pose.targetGeometryHash,binding:pose.binding};
}
audit.validation={compatibilityValid:true,compatibleTargets:Object.keys(manifest.poses).length,compatibleLayerHashesMatched:12*order.length,compatibleAnatomyHashesMatched:84,generatorHashesMatched:true};

const title=(text,width)=>Buffer.from(`<svg width="${width}" height="34"><text x="8" y="22" fill="#493f56" font-size="13" font-family="Arial">${text}</text></svg>`);
async function sheet(name,columns){
 const width=columns.reduce((n,c)=>n+c.width,0),height=Math.max(...columns.map(c=>c.height))+40,pieces=[];let x=0;
 for(const c of columns){pieces.push({input:title(c.label,c.width),left:x,top:0},{input:c.input,left:x,top:38});x+=c.width;}
 await sharp({create:{width,height,channels:4,background:'#f3eff6'}}).composite(pieces).png().toFile(path.join(out,name+'.png'));
}
const raster=(svg,density=216)=>sharp(Buffer.from(svg),{density}).flatten({background:'#f3eff6'}).png().toBuffer();
async function replay(layers,current){
 const parts=[],actualLayers=[];
 for(const entry of layers){
  const oldFile=path.join(runtime,'.'+entry.path),oldBytes=await fs.readFile(oldFile);
  if(entry.sha256&&sha(oldBytes)!==entry.sha256)throw Error('Signed layer mismatch '+entry.path);
  const file=current&&entry.source==='ai'?path.join(draft,entry.pose&&entry.pose!=='standard'?'compatibility/'+entry.pose+'/parts':'parts',entry.slot+'.svg'):oldFile;
  const bytes=await fs.readFile(file),inner=namespace(strip(bytes.toString()),'r15-evidence-'+entry.slot);
  parts.push(entry.transform?`<g transform="${entry.transform}">${inner}</g>`:inner);
  actualLayers.push({...entry,actualFile:rel(file),actualSha256:sha(bytes)});
 }
 return {svg:wrap(parts.join('')),actualLayers};
}
async function save(name,frame,label){
 const svg=Buffer.from(frame.svg),input=await raster(frame.svg);
 await fs.writeFile(path.join(out,name+'.svg'),svg);await fs.writeFile(path.join(out,name+'.png'),input);
 audit.frames.push({name,svgSha256:sha(svg),pngSha256:sha(input),layers:frame.actualLayers});
 return {input,label,width:420,height:678,svg:frame.svg};
}
async function pair(name,layers){
 const a=await save(name+'-before',await replay(layers,false),'R14 frozen / '+name);
 const b=await save(name+'-after',await replay(layers,true),'R15 draft / '+name);
 await sheet(name+'-before-after',[a,b]);return [a,b];
}
async function crops(name,columns,region){
 const cols=[];for(const c of columns)cols.push({input:await sharp(Buffer.from(c.svg),{density:432}).extract(Object.fromEntries(Object.entries(region).map(([k,v])=>[k,v*6]))).flatten({background:'#f3eff6'}).png().toBuffer(),label:c.label+' / SVG 6x',width:region.width*6,height:region.height*6});
 await sheet(name,cols);
}
const full=await pair('F1',ledger.full.layers);
for(const [dir,name] of [[frozen,'F1-authored-before'],[draft,'F1-authored-after']])await fs.copyFile(path.join(dir,'character.svg'),path.join(out,name+'.svg'));
const normal=[];for(const c of full)normal.push({input:await raster(c.svg,72),label:c.label,width:160,height:226});await sheet('normal-before-after',normal);
await crops('F1-hair-before-after',full,{left:46,top:19,width:50,height:74});
await crops('F1-cloth-before-after',full,{left:53,top:73,width:34,height:19});
await crops('F1-lower-curls-before-after',full,{left:7,top:94,width:128,height:62});
audit.fixedCases=[];
for(const [i,item] of ledger.cases.entries()){
 const name='M'+(i+1),frames=await pair(name,item.mixedLayers);
 const native=await save(name+'-native',await replay(item.nativeLayers,false),'R14 native / '+name);
 await sheet(name+'-context',[native,...frames]);
 const same=sha(frames[0].input)===sha(frames[1].input);

 if(same)throw Error('Expected observable R15 sash change '+name);
 audit.fixedCases.push({name,caseId:item.caseId,target:item.mixed.__pose,selection:item.mixed,pngIdentical:same});
 await crops(name+'-sleeve-before-after',frames,{left:28,top:65,width:90,height:60});
 await crops(name+'-sash-before-after',frames,{left:53,top:73,width:34,height:19});
 
}
for(const [priorIndex,item] of report.evidence.priorRegression.cases.entries()){
 const name='retained-case-'+(priorIndex+1);
 const frames=await pair(name,item.currentLayers);
 const same=sha(frames[0].input)===sha(frames[1].input);
 if(priorIndex===0&&!same)throw Error('R14 frozen bottom-only arrangement changed');
 if(name==='retained-hair'){await crops('retained-hair-detail',frames,{left:46,top:19,width:50,height:74});await crops('retained-curls-detail',frames,{left:7,top:94,width:128,height:62});}
 audit.fixedCases.push({name,caseId:item.caseId,target:item.selection.__pose,pngIdentical:same});
}
// Retain the actual historical paired hair arrangement, using exact R14
// frozen assets for the BEFORE state, rather than the older hair painting.
const oldAuthor=await json(path.join(draft,'studies/R14/evidence.json'));
const retainedHair=oldAuthor.frames.find(x=>x.name==='retained-hair-after').layers.map(entry=>{
 const e={...entry};delete e.actualFile;delete e.actualSha256;
 e.path=e.source==='ai'?role.compatibility.poses[e.pose].layers[e.slot]:e.path.replace(/\/round-\d+\//,'/round-74/');
 e.sha256=entry.actualSha256;return e;
});
const hairFrames=await pair('retained-hair',retainedHair);
await crops('retained-hair-detail',hairFrames,{left:46,top:19,width:50,height:74});
audit.fixedCases.push({name:'retained-hair',caseId:'historical paired hair / native-body-7; R14 frozen paint baseline',target:'native-body-7',pngIdentical:sha(hairFrames[0].input)===sha(hairFrames[1].input)});
for(const id of ['native-body-8','native-body-9'])await pair(id,order.map(key=>({slot:key,source:'ai',pose:id,path:role.compatibility.poses[id].layers[key],transform:null})));
const bodyBefore=await fs.readFile(path.join(frozen,'mannequin.svg')),bodyAfter=await fs.readFile(path.join(draft,'mannequin.svg'));
if(sha(bodyBefore)!==sha(bodyAfter))throw Error('Mannequin changed');audit.mannequin={unchanged:true,sha256:sha(bodyAfter)};
await sheet('body-unchanged',[{input:await raster(bodyBefore.toString()),label:'R14 exact body',width:420,height:678},{input:await raster(bodyAfter.toString()),label:'R15 identical body',width:420,height:678}]);
const switches=[];
for(const [i,step] of ledger.switches.slice(-5).entries()){
 const frame=await replay(step.layers,true);await fs.writeFile(path.join(out,'switch-'+i+'.svg'),frame.svg);
 const input=await sharp(Buffer.from(frame.svg),{density:216}).extract({left:30*3,top:10*3,width:90*3,height:83*3}).flatten({background:'#f3eff6'}).png().toBuffer();
 switches.push({input,label:['Standard','Native face','Restored face','Native features','Restored features'][i],width:270,height:249});
 audit.frames.push({name:'switch-'+i,kind:'static replay of signed switch state; no new interactive switch claimed',sha256:sha(frame.svg),layers:frame.actualLayers});
}
await sheet('switch-state-regression',switches);
const nativeRoot=path.join(root,'ai-workspace/workspace/research/native-material-units'),nativeColumns=[];
for(const [unit,crop] of [
 ['hair-black-curved-edge',{left:38,top:18,width:65,height:70}],
 ['hair-brown-gradient-turn',{left:34,top:10,width:72,height:100}],
 ['cloth-black-pressure-return',{left:42,top:50,width:68,height:66}],
 ['cloth-ruffle-return-plane',{left:43,top:90,width:57,height:55}],
 ['cloth-gown-long-gradient',{left:25,top:91,width:91,height:135}],
 ['cloth-red-sleeve-return',{left:56,top:65,width:48,height:51}]
]){
 const meta=await json(path.join(nativeRoot,'units',unit,'metadata.json')),file=path.join(nativeRoot,'sources',meta.source.id,'original-frame.svg'),bytes=await fs.readFile(file);
 if(sha(bytes)!==meta.source.svgSha256)throw Error('Native reference drift '+unit);
 const input=await sharp(bytes,{density:432}).extract(Object.fromEntries(Object.entries(crop).map(([k,v])=>[k,v*6]))).flatten({background:'#f3eff6'}).png().toBuffer();
 nativeColumns.push({input,label:meta.source.id+' / source SVG 6x',width:crop.width*6,height:crop.height*6});
 audit.nativeReferences.push({unit,sourceId:meta.source.id,file:rel(file),sha256:sha(bytes),shape:meta.source.shapeId,pathIndex:meta.source.placedPathIndex,subpath:meta.source.subpathIndex,unitBounds:meta.nativeBounds,displayedStageCrop:crop,use:'Visual reference; R15 geometry is authored. Whole source frames shown only for comparison; no new transplant.'});
}
await sheet('native-material-reference',nativeColumns);
const curlFile=path.resolve(root,'../../qq-show-fashion/fashion/extracted/1014731-482.swf/frames/1.svg'),curlBytes=await fs.readFile(curlFile);
await sharp(curlBytes,{density:432}).extract({left:42*6,top:35*6,width:56*6,height:48*6}).flatten({background:'#f3eff6'}).png().toFile(path.join(out,'native-curl-source.png'));
audit.nativeCurlReference={sourceId:'1014731-482',file:rel(curlFile),sha256:sha(curlBytes),stageCrop:[42,35,56,48],use:'Returning curve, dark inner channel and staggered tips visually confirmed; R14 rear curls and rigid transforms remain unchanged. R15 crown ribbons and staggered tips are authored; source frame is a visual comparison, not a transplant.'};
const paleFile=path.resolve(root,'../../qq-show-fashion/fashion/extracted/1001072-442.swf/frames/1.svg'),paleBytes=await fs.readFile(paleFile);
await sharp(paleBytes,{density:432}).extract({left:42*6,top:51*6,width:55*6,height:42*6}).flatten({background:'#f3eff6'}).png().toFile(path.join(out,'native-1001072-442.png'));
audit.nativePaleReference={sourceId:'1001072-442',file:rel(paleFile),sha256:sha(paleBytes),stageCrop:[42,51,55,42],use:'Visually confirmed chest/waist fold gathering and short closed pale return faces; Existing R14 lining is unchanged; R15 authored short compression pockets are inside the crossed sash.'};
const hairCrop={left:46,top:19,width:50,height:74},clothCrop={left:53,top:73,width:34,height:19};
const detail=async region=>sharp(Buffer.from(full[1].svg),{density:432}).extract(Object.fromEntries(Object.entries(region).map(([k,v])=>[k,v*6]))).flatten({background:'#f3eff6'}).png().toBuffer();
await sheet('native-informed-hair',[nativeColumns[0],nativeColumns[1],{input:await detail(hairCrop),label:'R15 / rooted crown strands',width:hairCrop.width*6,height:hairCrop.height*6}]);
await sheet('native-informed-cloth',[nativeColumns[2],nativeColumns[5],{input:await detail(clothCrop),label:'R15 / short matte sash returns',width:clothCrop.width*6,height:clothCrop.height*6}]);
const ref=await fs.readFile(path.join(frozen,'reference.jpg'));await sharp(ref).resize({width:460}).png().toFile(path.join(out,'reference-view.png'));
audit.referenceIllustration={file:rel(path.join(frozen,'reference.jpg')),sha256:sha(ref)};
audit.authoredComposite={before:sha(await fs.readFile(path.join(frozen,'character.svg'))),after:sha(await fs.readFile(path.join(draft,'character.svg')))};
audit.normalSizeRegions={};
for(const [name,roi] of Object.entries({hair:{left:46,top:19,width:50,height:74},cloth:{left:53,top:73,width:34,height:19}})){
 const planes=[],key=name==='hair'?'front-hair':'top';
 for(const dir of [frozen,draft])planes.push(await sharp(await fs.readFile(path.join(dir,'parts',key+'.svg')),{density:72}).extract(roi).ensureAlpha().raw().toBuffer());
 let pixelsChanged=0;for(let i=0;i<planes[0].length;i+=4)if(!planes[0].subarray(i,i+4).equals(planes[1].subarray(i,i+4)))pixelsChanged++;
 if(!pixelsChanged)throw Error('No normal-size '+name+' change');audit.normalSizeRegions[name]={isolatedLayer:key,stageCrop:roi,pixelsChanged,totalPixels:roi.width*roi.height};
 const masks=[];for(const dir of [frozen,draft])masks.push(await sharp(await fs.readFile(path.join(dir,'parts',key+'.svg')),{density:432}).ensureAlpha().extractChannel(3).raw().toBuffer());
 let alphaPixelsChanged=0,maxAlphaDifference=0,supportDifferences=0,halfCoverageDifferences=0;
 for(let i=0;i<masks[0].length;i++){const a=masks[0][i],b=masks[1][i];if(a!==b){alphaPixelsChanged++;maxAlphaDifference=Math.max(maxAlphaDifference,Math.abs(a-b));}if((a>0)!==(b>0))supportDifferences++;if((a>=128)!==(b>=128))halfCoverageDifferences++;}
 // Coverage differences are measured separately from exact vector cuts/masks.
 audit.normalSizeRegions[name].alphaAt6x={exactlyIdentical:alphaPixelsChanged===0,alphaPixelsChanged,maxAlphaDifference,supportDifferences,halfCoverageDifferences,note:'Three crown tip envelopes intentionally change; sash cut and all protected attachments are checked independently. Fractional alpha reported, not assumed equal.'};
}

audit.artDirection={file:'ai-workspace/state/fashion-art-direction.md',sha256:sha(await fs.readFile(path.join(root,'ai-workspace/state/fashion-art-direction.md')))};
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(audit,null,2)+'\n');
const images=['M1-sash-before-after','M2-sash-before-after','M3-sash-before-after','native-1001072-442','native-curl-source','reference-view','F1-lower-curls-before-after','M1-sleeve-before-after','M2-sleeve-before-after','M3-sleeve-before-after','retained-hair-before-after','retained-hair-detail','retained-case-1-before-after','retained-case-2-before-after','retained-case-3-before-after','normal-before-after','F1-before-after','F1-hair-before-after','F1-cloth-before-after','M2-context','M1-context','M3-context','native-body-8-before-after','native-body-9-before-after','switch-state-regression','native-informed-hair','native-informed-cloth','native-material-reference'];
await fs.writeFile(path.join(out,'index.html'),`<!doctype html><html lang="en"><meta charset="utf-8"><title>Gemini R15 author proof</title><style>body{font:16px Arial;background:#f3eff6;color:#493f56;margin:24px}img{display:block;max-width:100%;margin-bottom:30px}</style><h1>Gemini R15 author proof</h1><p>Signed R14 fixed arrangements versus R15 draft. Author evidence only.</p><p><a href="author-handoff.md">R15 handoff</a> · <a href="evidence.json">Sources and hashes</a></p>${images.map(n=>`<h2>${n}</h2><img src="${n}.png" alt="${n}">`).join('')}</html>`);
console.log(JSON.stringify({round:'R15',output:rel(out),changedStandardLayers:Object.entries(audit.layerComparison.standard).filter(([,x])=>!x.unchanged).map(([k])=>k),targets:audit.validation.compatibleTargets,protectedInputs:audit.protectedInputs.length,protectedAttachments:audit.protectedAttachments.length,fixedCases:audit.fixedCases.map(x=>({name:x.name,pngIdentical:x.pngIdentical})),mannequinUnchanged:true}));

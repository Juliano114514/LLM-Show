// R11 role-local author proof. Replay exact signed R10 arrangements; no sample,
// formal review, score or shared runtime write is performed here.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {order,strip,namespace,wrap} from '../../fashion-character.mjs';
import {geminiR10Panel} from './gemini-r10-cloth.mjs';
import {geminiR11Panel} from './gemini-r11-cloth.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const draft=path.join(root,'ai-workspace/workspace/gemini'),out=path.join(draft,'studies/R11');
const runtime=path.join(root,'ai-workspace/runtime');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const rel=f=>path.relative(root,f).replaceAll('\\','/');
const json=async f=>JSON.parse(await fs.readFile(f,'utf8'));
const baseline=await json(path.join(out,'baseline.json')),frozen=path.join(root,baseline.frozen);
const reportFile=path.join(root,'results/R10/gemini/review.json'),reportBytes=await fs.readFile(reportFile);
const feedbackFile=path.join(root,'results/R10/gemini/feedback.md'),feedbackBytes=await fs.readFile(feedbackFile);
if(sha(reportBytes)!=='09749e71f3e39e88c8154356869154add2b9e75409c8e3b0784fef954aece959')throw Error('Signed R10 report changed');
if(sha(feedbackBytes)!=='0fd147552e0b9fd592d5317f5ac0e6ca9eb9dc35f570d897b312124851186e9b')throw Error('Signed R10 feedback changed');
const report=JSON.parse(reportBytes),ledger=await json(path.join(root,'results/R10/gemini/browser/evidence.json'));
const catalog=await json(path.join(runtime,'review-rounds/round-70/catalog.json'));
const role=catalog.characters.find(c=>c.id==='gemini'),manifest=await json(path.join(draft,'compatibility/manifest.json'));
if(manifest.sourceRound!==71||!manifest.validation.valid||manifest.nativeHash!==report.nativeHash)throw Error('Current R11 compatibility build required');
const audit={round:'R11',kind:'author proof; not a formal review, score or sample',findingsAddressed:['GEM-R10-01','HUM-R08-06'],signedReport:{path:rel(reportFile),sha256:sha(reportBytes),inputHash:report.inputHash,sessionSha256:report.sessionSha256,sampleSha256:report.sampleSha256,seed:report.seed},writtenFeedback:{path:rel(feedbackFile),sha256:sha(feedbackBytes)},frames:[],layerComparison:{standard:{},compatibility:{}},protectedInputs:[],protectedAttachments:[],nativeReferences:[],changedFiles:[]};
for(const [file,expected] of Object.entries(baseline.protectedFiles)){
 const actual=sha(await fs.readFile(path.join(root,file)));
 if(actual!==expected)throw Error('Protected baseline changed: '+file);
 audit.protectedInputs.push({file,sha256:actual});
}
for(const board of report.evidence.boards)if(sha(await fs.readFile(path.join(root,'results/R10/gemini',board.file)))!==board.sha256)throw Error('Board mismatch '+board.file);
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
const ornaments=['waist-facing-and-chains','left-panel-drop','right-panel-drop'].map(n=>'gemini-remake-'+n);
for(const key of order){
 const a=await fs.readFile(path.join(frozen,'parts',key+'.svg')),b=await fs.readFile(path.join(draft,'parts',key+'.svg'));
 const unchanged=sha(a)===sha(b);audit.layerComparison.standard[key]={before:sha(a),after:sha(b),unchanged};
 if(!['front-hair','bottom'].includes(key)&&!unchanged)throw Error('Unexpected standard change '+key);
 if(sha(b)!==manifest.standardLayerHashes[key])throw Error('Stale standard '+key);
}
await protect(path.join(frozen,'parts/top.svg'),path.join(draft,'parts/top.svg'),['gemini-remake-cheek-wrist-return','gemini-remake-presenting-wrist-return'],'standard');
await protect(path.join(frozen,'parts/bottom.svg'),path.join(draft,'parts/bottom.svg'),ornaments,'standard');
const frontBefore=await fs.readFile(path.join(frozen,'parts/front-hair.svg'),'utf8'),frontAfter=await fs.readFile(path.join(draft,'parts/front-hair.svg'),'utf8');
audit.frontEnvelopeProtection=[];
for(const name of ['crown-left','crown-right','central-forelock','left-cheek-roll','right-cheek-roll','chest-return']){
 const a=component(frontBefore,'gemini-r10-'+name).match(/<path d="([^"]+)"/)[1];
 const b=component(frontAfter,'gemini-r11-'+name).match(/<path d="([^"]+)"/)[1];
 if(a!==b)throw Error('Front envelope changed '+name);audit.frontEnvelopeProtection.push({name,d:a,unchanged:true});
}
audit.drapeProtection=[];
for(const side of ['left','right'])for(const slope of [0,.025,-.14,-.7,.7]){
 const a=geminiR10Panel(side,slope),b=geminiR11Panel(side,slope);
 if(a.outline!==b.outline||!b.paint.startsWith(a.paint))throw Error('Accepted R10 drape lost');
 audit.drapeProtection.push({side,slope,outlineUnchanged:true,originalFoldPaintRetained:true});
}
for(const [name,expected] of Object.entries(manifest.codeHashes))if(sha(await fs.readFile(path.join(root,'tools/remake/characters',name)))!==expected)throw Error('Stale generator '+name);
for(const [id,pose] of Object.entries(manifest.poses)){
 const changed=[];
 for(const [key,file] of Object.entries(pose.layers)){
  const a=await fs.readFile(path.join(runtime,'.'+role.compatibility.poses[id].layers[key]));
  const b=await fs.readFile(path.join(draft,'compatibility',file));
  if(sha(b)!==pose.hashes[key].svgSha256)throw Error('Stale compatible output '+id+'/'+key);
  if(sha(a)!==sha(b))changed.push(key);
 }
 if(changed.some(key=>!['front-hair','bottom'].includes(key)))throw Error('Unexpected compatible change '+id);
 for(const [key,file] of Object.entries(pose.anatomy)){
  const current=await fs.readFile(path.join(draft,'compatibility',file));
  if(sha(current)!==pose.hashes['anatomy.'+key].svgSha256)throw Error('Anatomy hash '+id+'/'+key);
  const baselineFile='ai-workspace/workspace/gemini/compatibility/'+file;
  if(baseline.files[baselineFile]!==sha(current))throw Error('Anatomy changed '+id+'/'+key);
 }
 const oldPart=key=>path.join(runtime,'.'+role.compatibility.poses[id].layers[key]),newPart=key=>path.join(draft,'compatibility',pose.layers[key]);
 await protect(oldPart('top'),newPart('top'),['gemini-remake-screenLeft-measured-wrist-return','gemini-remake-screenRight-measured-wrist-return'],id);
 await protect(oldPart('bottom'),newPart('bottom'),ornaments,id);
 audit.layerComparison.compatibility[id]={changedLayers:changed,targetGeometryHash:pose.targetGeometryHash,binding:pose.binding};
}
audit.validation={compatibilityValid:true,compatibleTargets:Object.keys(manifest.poses).length,compatibleLayerHashesMatched:12*order.length,generatorHashesMatched:true};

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
  const bytes=await fs.readFile(file),inner=namespace(strip(bytes.toString()),'r11-evidence-'+entry.slot);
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
 const a=await save(name+'-before',await replay(layers,false),'R10 frozen / '+name);
 const b=await save(name+'-after',await replay(layers,true),'R11 draft / '+name);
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
await crops('F1-cloth-before-after',full,{left:16,top:101,width:109,height:72});
audit.fixedCases=[];
for(const [i,item] of ledger.cases.entries()){
 const name='M'+(i+1),frames=await pair(name,item.mixedLayers);
 const native=await save(name+'-native',await replay(item.nativeLayers,false),'R10 native / '+name);
 await sheet(name+'-context',[native,...frames]);
 const same=sha(frames[0].input)===sha(frames[1].input);
 if(i!==1&&!same)throw Error('Unchanged control changed '+name);
 audit.fixedCases.push({name,caseId:item.caseId,target:item.mixed.__pose,selection:item.mixed,pngIdentical:same});
 if(i===1)await crops('M2-hair-before-after',frames,{left:46,top:19,width:50,height:74});
}
for(const item of report.evidence.priorRegression.cases){
 const name=item.caseId.includes('--bottom--')?'retained-bottom':item.caseId.includes('--shoes--')?'retained-shoes':'retained-top-hands';
 const frames=await pair(name,item.currentLayers);
 if(name!=='retained-bottom'&&sha(frames[0].input)!==sha(frames[1].input))throw Error('Retained control changed '+name);
 if(name==='retained-bottom')await crops('retained-bottom-cloth-before-after',frames,{left:16,top:101,width:109,height:72});
 audit.fixedCases.push({name,caseId:item.caseId,target:item.selection.__pose,pngIdentical:sha(frames[0].input)===sha(frames[1].input)});
}
for(const id of ['native-body-8','native-body-9'])await pair(id,order.map(key=>({slot:key,source:'ai',pose:id,path:role.compatibility.poses[id].layers[key],transform:null})));
const bodyBefore=await fs.readFile(path.join(frozen,'mannequin.svg')),bodyAfter=await fs.readFile(path.join(draft,'mannequin.svg'));
if(sha(bodyBefore)!==sha(bodyAfter))throw Error('Mannequin changed');audit.mannequin={unchanged:true,sha256:sha(bodyAfter)};
await sheet('body-unchanged',[{input:await raster(bodyBefore.toString()),label:'R10 exact body',width:420,height:678},{input:await raster(bodyAfter.toString()),label:'R11 identical body',width:420,height:678}]);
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
 ['cloth-gown-long-gradient',{left:25,top:91,width:91,height:135}]
]){
 const meta=await json(path.join(nativeRoot,'units',unit,'metadata.json')),file=path.join(nativeRoot,'sources',meta.source.id,'original-frame.svg'),bytes=await fs.readFile(file);
 if(sha(bytes)!==meta.source.svgSha256)throw Error('Native reference drift '+unit);
 const input=await sharp(bytes,{density:432}).extract(Object.fromEntries(Object.entries(crop).map(([k,v])=>[k,v*6]))).flatten({background:'#f3eff6'}).png().toBuffer();
 nativeColumns.push({input,label:meta.source.id+' / source SVG 6x',width:crop.width*6,height:crop.height*6});
 audit.nativeReferences.push({unit,sourceId:meta.source.id,file:rel(file),sha256:sha(bytes),shape:meta.source.shapeId,pathIndex:meta.source.placedPathIndex,subpath:meta.source.subpathIndex,unitBounds:meta.nativeBounds,displayedStageCrop:crop,use:'Visually confirmed reference. New R11 geometry is authored; no new whole hair or garment transplant.'});
}
await sheet('native-material-reference',nativeColumns);
const hairCrop={left:46,top:19,width:50,height:74},clothCrop={left:16,top:101,width:109,height:72};
const detail=async region=>sharp(Buffer.from(full[1].svg),{density:432}).extract(Object.fromEntries(Object.entries(region).map(([k,v])=>[k,v*6]))).flatten({background:'#f3eff6'}).png().toBuffer();
await sheet('native-informed-hair',[nativeColumns[0],nativeColumns[1],{input:await detail(hairCrop),label:'R11 / unequal rooted locks',width:hairCrop.width*6,height:hairCrop.height*6}]);
await sheet('native-informed-cloth',[nativeColumns[2],nativeColumns[3],{input:await detail(clothCrop),label:'R11 / pockets and lining reveals',width:clothCrop.width*6,height:clothCrop.height*6}]);
const ref=await fs.readFile(path.join(frozen,'reference.jpg'));await sharp(ref).resize({width:460}).png().toFile(path.join(out,'reference-view.png'));
audit.referenceIllustration={file:rel(path.join(frozen,'reference.jpg')),sha256:sha(ref)};
audit.artDirection={file:'ai-workspace/state/fashion-art-direction.md',sha256:sha(await fs.readFile(path.join(root,'ai-workspace/state/fashion-art-direction.md')))};
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(audit,null,2)+'\n');
const images=['normal-before-after','F1-before-after','F1-hair-before-after','F1-cloth-before-after','M2-context','M2-hair-before-after','retained-bottom-cloth-before-after','M1-context','M3-context','retained-top-hands-before-after','native-body-8-before-after','native-body-9-before-after','switch-state-regression','native-informed-hair','native-informed-cloth','native-material-reference'];
await fs.writeFile(path.join(out,'index.html'),`<!doctype html><html lang="en"><meta charset="utf-8"><title>Gemini R11 author proof</title><style>body{font:16px Arial;background:#f3eff6;color:#493f56;margin:24px}img{display:block;max-width:100%;margin-bottom:30px}</style><h1>Gemini R11 author proof</h1><p>Signed R10 fixed arrangements versus R11 draft. Author evidence only.</p><p><a href="author-handoff.md">R11 handoff</a> · <a href="evidence.json">Sources and hashes</a></p>${images.map(n=>`<h2>${n}</h2><img src="${n}.png" alt="${n}">`).join('')}</html>`);
console.log(JSON.stringify({round:'R11',output:rel(out),changedStandardLayers:Object.entries(audit.layerComparison.standard).filter(([,x])=>!x.unchanged).map(([k])=>k),targets:audit.validation.compatibleTargets,protectedInputs:audit.protectedInputs.length,protectedAttachments:audit.protectedAttachments.length,fixedCases:audit.fixedCases.map(x=>({name:x.name,pngIdentical:x.pngIdentical})),mannequinUnchanged:true}));

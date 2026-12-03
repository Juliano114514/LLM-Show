import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {strip,wrap,namespace} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const directory=path.join(root,'ai-workspace/workspace/claude'),runtime=path.join(root,'ai-workspace/runtime');
const out=path.join(directory,'r39-shoulder-repair');await fs.mkdir(out,{recursive:true});
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');sharp.cache(false);
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const read=async file=>JSON.parse(await fs.readFile(file,'utf8'));
const resolved=src=>src.startsWith('/__working/claude/')?path.join(directory,src.slice('/__working/claude/'.length)):path.resolve(runtime,'.'+src);
const session=await read(path.join(runtime,'review-rounds/round-34/session.json'));
const catalog=await read(path.resolve(runtime,'.'+session.catalogUrl));catalog.reviewSession=session;
const model=await import(pathToFileURL(path.resolve(runtime,'.'+session.modelUrl)).href);
const baseline=catalog.characters.find(c=>c.id==='claude');
const study=await read(path.join(root,'results/archived/rounds/claude/round-34/standard-study/study.json'));
const cases=await read(path.join(root,'results/archived/rounds/claude/round-34/cases.json'));
const manifest=await read(path.join(directory,'compatibility/manifest.json'));
const current={...baseline,layers:{},anatomy:{},compatibility:{...baseline.compatibility,poses:{}}};
for(const key of model.order)current.layers[key]='/__working/claude/parts/'+key+'.svg';
for(const key of model.anatomyOrder)current.anatomy[key]='/__working/claude/anatomy-parts/'+key+'.svg';
for(const [id,pose] of Object.entries(manifest.poses)){
 const variant={...pose,layers:{},anatomy:{}};
 for(const group of ['layers','anatomy'])for(const [key,relative] of Object.entries(pose[group]))variant[group][key]='/__working/claude/compatibility/'+relative;
 current.compatibility.poses[id]=variant;
}
async function layerStack(layers){
 const parts=[];
 for(const [index,entry] of layers.entries()){
  const svg=strip(await fs.readFile(resolved(entry.src),'utf8'));
  const s=namespace(svg,'r39-layer-'+index);
  parts.push(entry.transform?`<g transform="${entry.transform}">${s}</g>`:s);
 }
 return wrap(parts.join(''));
}
const previousStandard=await layerStack(study.standardLayers);
const newStandard=await layerStack([{src:current.layers.body},{src:current.layers.face},{src:current.layers.features},{src:current.anatomy.hands}]);
await fs.writeFile(path.join(out,'r34-bare-reconstructed.svg'),previousStandard);
await fs.writeFile(path.join(out,'current-bare.svg'),newStandard);
await sharp(Buffer.from(newStandard),{density:432}).png().toFile(path.join(out,'current-bare-6x.png'));
const reproduced=await sharp({create:{width:280,height:452,channels:4,background:'#00000000'}}).composite(await Promise.all(study.standardLayers.map(async entry=>({input:await sharp(await fs.readFile(resolved(entry.src)),{density:144}).png().toBuffer(),left:0,top:0})))).ensureAlpha().raw().toBuffer();
const official=await sharp(path.join(root,'results/archived/rounds/claude/round-34/standard-study/standard-mannequin.png')).ensureAlpha().raw().toBuffer();
if(!reproduced.equals(official))throw new Error('The R34 bare source stack was not reproduced exactly');
const caption=(s,width)=>Buffer.from(`<svg width="${width}" height="28"><text x="${width/2}" y="18" text-anchor="middle" font-family="Arial" font-size="11" fill="#55483d">${s}</text></svg>`);
const source436=path.join(path.dirname(root),'../qq-show-fashion/fashion/extracted/1000016-436.swf/frames/1.svg');
const nativeDefault=path.join(runtime,'native/body/n1.svg');
const panels=[];
for(const [i,[file,title]] of [[source436,'COMPLETE SOURCE436 / NATIVE100'],[nativeDefault,'COMPLETE NATIVE DEFAULT /100'],[Buffer.from(previousStandard),'FROZEN R34 / OLD JOINT'],[Buffer.from(newStandard),'CURRENT / SHOULDER REPAIR']].entries()){
 const content=typeof file==='string'?await fs.readFile(file):file;
 const crop=await sharp(content,{density:432}).extract({left:42*6,top:49*6,width:55*6,height:30*6}).png().toBuffer();
 panels.push({input:caption(title,350),left:i*350,top:0},{input:crop,left:i*350+10,top:35});
}
await sharp({create:{width:1400,height:225,channels:4,background:'#eeeaf0'}}).composite(panels).png().toFile(path.join(out,'shoulders-source-old-new-direct-6x.png'));
const protectedStandard=[],changedStandard=[];
for(const [group,keys] of [['layers',model.order],['anatomy',model.anatomyOrder]])for(const key of keys){
 const previous=await fs.readFile(resolved(baseline[group][key])),candidate=await fs.readFile(resolved(current[group][key]));
 const record={part:group+'.'+key,baselineSha256:sha(previous),candidateSha256:sha(candidate),unchanged:sha(previous)===sha(candidate)};
 (['layers.body','anatomy.left-arm','anatomy.right-arm'].includes(record.part)?changedStandard:protectedStandard).push(record);
}
const protectedCompatibility=[],bindings=[];
for(const [id,variant] of Object.entries(manifest.poses)){
 const old=baseline.compatibility.poses[id];bindings.push({pose:id,unchanged:JSON.stringify(variant.binding)===JSON.stringify(old.binding)});
 for(const group of ['layers','anatomy'])for(const [key,src] of Object.entries(old[group])){
  const previous=await fs.readFile(resolved(src)),candidate=await fs.readFile(path.join(directory,'compatibility',variant[group][key]));
  protectedCompatibility.push({pose:id,part:group+'.'+key,baselineSha256:sha(previous),candidateSha256:sha(candidate),unchanged:sha(previous)===sha(candidate)});
 }
}
const allowed=[{name:'left-proximal',x0:46,y0:53.8,x1:58,y1:67.2},{name:'right-proximal',x0:79.5,y0:58,x1:91,y1:76}];
async function delta(beforeSvg,afterSvg){
 const [a,b]=await Promise.all([beforeSvg,afterSvg].map(s=>sharp(Buffer.from(s),{density:432}).ensureAlpha().raw().toBuffer({resolveWithObject:true})));
 if(a.info.width!==b.info.width||a.info.height!==b.info.height)throw new Error('Canvas changed');
 let changed=0,outside=0;const bounds={left:140,top:226,right:0,bottom:0};
 for(let y=0;y<a.info.height;y++)for(let x=0;x<a.info.width;x++){
  const at=(y*a.info.width+x)*4;
  if(![0,1,2,3].some(c=>a.data[at+c]!==b.data[at+c]))continue;
  changed++;if(!allowed.some(r=>x/6>=r.x0&&x/6<r.x1&&y/6>=r.y0&&y/6<r.y1))outside++;
  bounds.left=Math.min(bounds.left,x/6);bounds.top=Math.min(bounds.top,y/6);bounds.right=Math.max(bounds.right,(x+1)/6);bounds.bottom=Math.max(bounds.bottom,(y+1)/6);
 }
 return {scale:6,changedPixelCount:changed,changedOutsideShoulderRois:outside,changedStageBounds:bounds};
}
const deltas={};
for(const record of changedStandard){
 const [group,key]=record.part.split('.');
 deltas[record.part]=await delta(await fs.readFile(resolved(baseline[group][key]),'utf8'),await fs.readFile(resolved(current[group][key]),'utf8'));
}
deltas.completeBare=await delta(previousStandard,newStandard);
const renderCache=new Map();
async function render(selection,character){
 const layers=model.visualLayers(catalog,selection,character),composition=[];
 for(const entry of layers){
  const cacheKey=entry.src+'|'+(entry.transform||'');
  if(!renderCache.has(cacheKey)){
   const bytes=await fs.readFile(resolved(entry.src));
   const svg=entry.transform?Buffer.from(wrap(`<g transform="${entry.transform}">${namespace(strip(bytes.toString()),'r39-case-'+entry.key)}</g>`)):bytes;
   renderCache.set(cacheKey,{png:await sharp(svg,{density:144}).png().toBuffer(),sha256:sha(bytes)});
  }
  entry.sha256=renderCache.get(cacheKey).sha256;composition.push({input:renderCache.get(cacheKey).png,left:0,top:0});
 }
 const png=await sharp({create:{width:280,height:452,channels:4,background:'#00000000'}}).composite(composition).png().toBuffer();return {png,layers};
}
const records=[];
for(const group of ['body_top','top_bottom','hands_prop','prop_fingers','all-ai']){
 const selected=cases.cases.filter(c=>group==='all-ai'?c.kind==='all-ai':c.id.includes('--pair-'+group+'--'));
 const cells=[];
 for(const [i,item] of selected.entries()){
  const old=await render(item.selection,baseline),candidate=await render(item.selection,current);
  const x=i%3*600,y=Math.floor(i/3)*500;
  cells.push({input:caption('R34 FIXED / '+item.id,280),left:x+5,top:y},{input:old.png,left:x+5,top:y+35},{input:caption('CURRENT / SAME SELECTION',280),left:x+305,top:y},{input:candidate.png,left:x+305,top:y+35});
  const name=item.id+'.png';await fs.writeFile(path.join(out,name),candidate.png);
  const oldByKey=Object.fromEntries(old.layers.map(l=>[l.key,l]));
  records.push({id:item.id,selection:item.selection,file:name,baselinePngSha256:sha(old.png),currentPngSha256:sha(candidate.png),pixelIdenticalToR34:sha(old.png)===sha(candidate.png),unselectedNativePreserved:candidate.layers.filter(l=>!l.ai).every(l=>l.src===oldByKey[l.key]?.src&&l.transform===oldByKey[l.key]?.transform&&l.sha256===oldByKey[l.key]?.sha256),layers:candidate.layers.map(({key,src,ai,transform,sha256})=>({key,src,ai,transform,sha256}))});
 }
 await sharp({create:{width:1800,height:selected.length>3?1000:500,channels:4,background:'#eeeaf0'}}).composite(cells).png().toFile(path.join(out,'fixed-r34-'+group+'.png'));
}
const sourceRefs=[source436,nativeDefault,path.join(path.dirname(root),'../qq-show-fashion/fashion/extracted/1000017-448.swf/frames/1.svg')];
const report={character:'claude',task:'R39 standard bilateral proximal shoulder repair',baselineRound:34,baselineInputHash:baseline.inputHash,nativeHash:catalog.nativeHash,renderModelHash:session.renderModelHash,seed:session.seed,historicalFinding:'The old R34 shoulder joins were confirmed by supplemental source inspection; this is not a new R38 Claude regression. No R38 Claude cases are claimed.',source436Preserved:true,originalSources:await Promise.all(sourceRefs.map(async file=>({file,sha256:sha(await fs.readFile(file))}))),oldBare2xReproductionIdentical:true,allowedShoulderRois:allowed,changedStandard,deltas,protectedStandard,protectedCompatibility,bindings,fixedR34Cases:records,scope:'21 fixed R34 outfit/book cases replayed for working regression only. No formal new matrix/body score, acceptance or round freeze is generated.',characterSha256:sha(await fs.readFile(path.join(directory,'character.svg'))),bodySha256:sha(await fs.readFile(path.join(directory,'parts/body.svg'))),anatomyCodeSha256:sha(await fs.readFile(new URL('./claude-source-anatomy.mjs',import.meta.url))),compatibilityManifestSha256:sha(await fs.readFile(path.join(directory,'compatibility/manifest.json'))),compatibilityNotRebuilt:true,artScore:null};
await fs.writeFile(path.join(directory,'R39_SHOULDERS_20261110.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({protectedStandard:protectedStandard.filter(r=>r.unchanged).length+'/'+protectedStandard.length,protectedCompatibility:protectedCompatibility.filter(r=>r.unchanged).length+'/'+protectedCompatibility.length,bindings:bindings.filter(r=>r.unchanged).length+'/'+bindings.length,changedParts:changedStandard.map(r=>r.part),deltas,fixedR34Cases:records.length,fixedCasesPixelIdentical:records.filter(r=>r.pixelIdenticalToR34).length,unselectedNativePreserved:records.every(r=>r.unselectedNativePreserved),out,artScore:false}));

// Artist comparison artifacts, not a test suite or an independent art score.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {namespace,strip,wrap} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),repo=path.dirname(root),pub=path.join(root,'ai-workspace/runtime');
const old=path.join(root,'results/archived/rounds/claude/round-16'),out=path.join(root,'ai-workspace/workspace/claude/round-5-work/r16-regression');
const compatRoot=path.join(root,'ai-workspace/workspace/claude/compatibility'),currentRoot=path.join(root,'ai-workspace/workspace/claude');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');sharp.cache(false);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const read=async f=>fs.readFile(f),json=async f=>JSON.parse(await fs.readFile(f,'utf8'));
const inputBytes=await read(path.join(old,'cases.json')),c=JSON.parse(inputBytes),mBytes=await read(path.join(compatRoot,'manifest.json')),m=JSON.parse(mBytes);
const frozenRoot=path.join(pub,'review-rounds/round-16'),catalogBytes=await read(path.join(frozenRoot,'catalog.json')),catalog=JSON.parse(catalogBytes);
const modelBytes=await read(path.join(old,'review-model.mjs'));
if(sha(catalogBytes)!==c.catalogHash||sha(modelBytes)!==c.renderModelHash)throw Error('Frozen catalog/model SHA mismatch');
const model=await import(pathToFileURL(path.join(old,'review-model.mjs')).href),character=catalog.characters.find(x=>x.id==='claude');catalog.reviewSession=c.reviewSession;
const contracts=await json(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json'));
if(m.nativeHash!==c.nativeHash||contracts.nativeHash!==c.nativeHash)throw Error('Native target family changed');
for(const [name,hash] of Object.entries(m.codeHashes))if(sha(await read(new URL(name,import.meta.url)))!==hash)throw Error('Stale compatibility code '+name);
for(const [key,hash] of Object.entries(m.standardLayerHashes))if(sha(await read(path.join(currentRoot,'parts',key+'.svg')))!==hash)throw Error('Stale standard layer '+key);
for(const [id,p] of Object.entries(m.poses)){
 if(p.targetGeometryHash!==contracts.poses[id].targetGeometryHash)throw Error('Target geometry mismatch '+id);
 for(const [key,rel] of Object.entries(p.layers))if(sha(await read(path.join(compatRoot,rel)))!==p.hashes[key].sha256)throw Error('Stale compatibility layer '+id+'/'+key);
 for(const [key,rel] of Object.entries(p.anatomy))if(sha(await read(path.join(compatRoot,rel)))!==p.hashes['anatomy.'+key].sha256)throw Error('Stale anatomy layer '+id+'/'+key);
}
await fs.mkdir(out,{recursive:true});
const report={purpose:'R16 frozen model/catalog/choices/native100 with only current Claude standard/12-target AI bytes substituted. Artist inspection only; old R16 scores are not applied.',sourceRound:16,sourceSeed:c.seed,sourceInputHash:c.inputHash,sourceCaseManifestSha256:sha(inputBytes),sourceCatalogSha256:sha(catalogBytes),sourceRenderModelSha256:sha(modelBytes),nativeHash:c.nativeHash,currentCompatibilitySha256:sha(mBytes),currentCodeHashes:m.codeHashes,currentStandardLayerHashes:m.standardLayerHashes,cases:[]};
const groups=['top','bottom','prop','shoes','pair-top_hands','pair-top_bottom','pair-hands_prop','pair-prop_fingers','pair-body_top','pair-body_bottom','pair-body_shoes','multi-2-1','multi-4-1','multi-8-1','multi-13-2','multi-anatomy-5'];
const cache=new Map();
async function renderLayer(bytes,transform){
 const key=sha(bytes)+'|'+(transform||'');if(!cache.has(key))cache.set(key,(async()=>{
  const svg=wrap(`<g${transform?` transform="${transform}"`:''}>${strip(bytes.toString())}</g>`);
  return sharp(Buffer.from(svg),{density:144}).resize(280,452).png().toBuffer();
 })());return cache.get(key);
}
const label=(s,w=600)=>Buffer.from(`<svg width="${w}" height="30"><text x="${w/2}" y="19" text-anchor="middle" font-family="Arial" font-size="12" fill="#51425e">${s.replaceAll('&','&amp;')}</text></svg>`);
async function compose(entry){
 const expected=model.visualLayers(catalog,entry.selection,character);
 const signature=ls=>JSON.stringify(ls.map(l=>[l.key,l.src,l.transform||'']));
 if(signature(expected)!==signature(entry.layers))throw Error('Frozen model layer order differs '+entry.id);
 const svgLayers=[],pngLayers=[],sources=[];
 for(const [i,layer] of entry.layers.entries()){
  let file;
  if(layer.origin==='ai'){
   const pose=m.poses[entry.selection.__pose],isAnatomy=layer.key.startsWith('body.'),key=isAnatomy?layer.key.slice(5):layer.key;
   file=pose?path.join(compatRoot,pose[isAnatomy?'anatomy':'layers'][key]):path.join(currentRoot,isAnatomy?'anatomy-parts':'parts',key+'.svg');
  }else file=path.resolve(pub,'.'+layer.src);
  const bytes=await read(file),hash=sha(bytes);if(layer.origin!=='ai'&&hash!==layer.sha256)throw Error('Frozen native changed '+entry.id+'/'+layer.key);
  svgLayers.push(`<g${layer.transform?` transform="${layer.transform}"`:''}>${namespace(strip(bytes.toString()),'claude-r5-reg-'+i)}</g>`);
  pngLayers.push({input:await renderLayer(bytes,layer.transform),left:0,top:0});
  sources.push({key:layer.key,origin:layer.origin,file,sha256:hash,transform:layer.transform||null,poseVariant:layer.poseVariant,targetGeometryHash:layer.targetGeometryHash});
 }
 const svg=wrap(svgLayers.join('')),png=await sharp({create:{width:280,height:452,channels:4,background:'#00000000'}}).composite(pngLayers).png().toBuffer();
 await fs.writeFile(path.join(out,entry.id+'.svg'),svg);await fs.writeFile(path.join(out,entry.id+'.png'),png);
 const native=await read(path.join(old,entry.nativePng));if(sha(native)!==entry.nativePngSha256)throw Error('Frozen baseline PNG changed '+entry.id);
 report.cases.push({caseId:entry.id,selection:entry.selection,svgSha256:sha(svg),pngSha256:sha(png),nativePngSha256:sha(native),sources});return {png,native};
}
for(const group of groups){
 const panels=[];
 for(let n=1;n<=5;n++){
  const entry=c.cases.find(e=>e.id===`claude--r16--${group}--n${n}`);if(!entry)throw Error('Missing R16 case '+group+'/'+n);
  const {png,native}=await compose(entry),x=(n-1)%3*600,y=Math.floor((n-1)/3)*520;
  panels.push({input:label(`N${n} R16 native100 / fifth draft unscored / ${group}`),left:x,top:y+3},{input:native,left:x+10,top:y+40},{input:png,left:x+310,top:y+40});
 }
 await sharp({create:{width:1800,height:1040,channels:4,background:'#eee9f2'}}).composite(panels).png().toFile(path.join(out,group+'.png'));console.log(group+' / five same-seed comparisons');
}
const allEntry=c.cases.find(e=>e.kind==='all-ai'),all=await compose(allEntry);
const ref=await read(path.join(root,'ai-workspace/resources/references/claude.jpg'));
await sharp({create:{width:600,height:520,channels:4,background:'#eee9f2'}}).composite([{input:label('STANDARD / CLAUDE FIFTH DRAFT — UNSCORED'),left:0,top:0},{input:await sharp(ref).resize(280,452,{fit:'contain',background:'#fff'}).png().toBuffer(),left:10,top:40},{input:all.png,left:310,top:40}]).png().toFile(path.join(out,'identity.png'));
report.referenceSha256=sha(ref);
const fullOldBody=allEntry.layers.find(l=>l.key==='body'&&l.origin==='ai'),bodyBytes=await read(path.join(currentRoot,'parts/body.svg'));
report.protectedSlots=[];for(const key of ['back','back-hair','body','face','features','front-hair','headwear','hands','fingers','effect']){const old=allEntry.layers.find(l=>l.key===key&&l.origin==='ai'),bytes=await read(path.join(currentRoot,'parts',key+'.svg'));const item={key,oldSha256:old.sha256,currentSha256:sha(bytes),identical:old.sha256===sha(bytes)};if(!item.identical)throw Error('Protected slot changed '+key);report.protectedSlots.push(item);}
report.preservedStandardBody={oldSha256:fullOldBody.sha256,newSha256:sha(bodyBytes),identical:fullOldBody.sha256===sha(bodyBytes)};
if(!report.preservedStandardBody.identical)throw Error('Passed standard body unexpectedly changed');
const studyRoot=path.join(old,'standard-study'),previousStudy=await json(path.join(studyRoot,'study.json')),studyOut=path.join(out,'standard-study');await fs.mkdir(studyOut,{recursive:true});
const mannequinBytes=await read(path.join(currentRoot,'mannequin.svg')),mannequin=await sharp(mannequinBytes,{density:144}).resize(280,452).png().toBuffer();
await fs.writeFile(path.join(studyOut,'standard-mannequin.png'),await sharp(mannequin).flatten({background:'#eee9f2'}).png().toBuffer());
async function studyBoard(file,pairs){
 const panels=[];for(const [i,pair] of pairs.entries()){const x=i%3*600,y=Math.floor(i/3)*520;panels.push({input:label(pair.label+' / CURRENT STANDARD — UNSCORED'),left:x,top:y},{input:pair.png,left:x+10,top:y+40},{input:mannequin,left:x+310,top:y+40});}
 await sharp({create:{width:1800,height:Math.ceil(pairs.length/3)*520,channels:4,background:'#eee9f2'}}).composite(panels).png().toFile(path.join(studyOut,file));
}
const pairs=[];for(let i=0;i<5;i++){const bytes=await read(path.join(studyRoot,`native-body-${i+1}.png`));if(sha(bytes)!==previousStudy.nativeContexts[i].pngSha256)throw Error('Frozen native study image changed');pairs.push({label:`R16 N${i+1} NATIVE100`,png:bytes});}await studyBoard('standard-body-contexts.png',pairs);
for(let page=0;page<4;page++){
 const pairs=[];for(const r of previousStudy.references.slice(page*5,page*5+5)){const bytes=await read(path.join(studyRoot,r.svg));if(sha(bytes)!==r.svgSha256)throw Error('Frozen raw reference changed '+r.id);pairs.push({label:r.id+' RAW / '+r.coverage,png:await sharp(bytes,{density:144}).resize(280,452).png().toBuffer()});}await studyBoard(`standard-vs-20-${page+1}.png`,pairs);
}
await studyBoard('standard-vs-reference.png',[{label:'STANDARD JPG',png:await sharp(ref).resize(280,452,{fit:'contain',background:'#fff'}).png().toBuffer()}]);
report.currentMannequinSha256=sha(mannequinBytes);report.standardStudy={referenceCount:20,viewCount:7,sourceStudySha256:sha(await read(path.join(studyRoot,'study.json'))),scope:'Artist image inspection only, authored full body actual paint order; no compatible-target substitution or automatic art score.'};
const pngHashes={};for(const name of await fs.readdir(out))if(name.endsWith('.png'))pngHashes[name]=sha(await read(path.join(out,name)));report.outputPngHashes=pngHashes;
await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({cases:report.cases.length,preservedBody:report.preservedStandardBody.identical,sourceModel:c.renderModelHash,artScore:false}));

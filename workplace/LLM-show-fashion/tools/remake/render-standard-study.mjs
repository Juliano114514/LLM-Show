import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import * as latestModel from '../../../frontend/fashion/src/review-model.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),repo=path.dirname(root),publicRoot=path.join(root,'ai-workspace/runtime');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const round=Number(process.argv.find(arg=>arg.startsWith('--round='))?.slice(8)),ids=process.argv.slice(2).filter(arg=>!arg.startsWith('--'));
if(!Number.isInteger(round)||round<1||!ids.length)throw new Error('Specify --round=N and stable evidence character IDs');
const session=JSON.parse(await fs.readFile(path.join(publicRoot,`review-rounds/round-${round}/session.json`),'utf8'));
const catalog=JSON.parse(await fs.readFile(path.resolve(publicRoot,'.'+session.catalogUrl),'utf8'));catalog.reviewSession=session;
const model=session.modelUrl?await import(pathToFileURL(path.resolve(publicRoot,'.'+session.modelUrl)).href):latestModel;
const {anatomyOrder,nativeSelection,sourceOf}=model;
const bankRoot=path.join(root,'ai-workspace/workspace/reference-20'),bank=JSON.parse(await fs.readFile(path.join(bankRoot,'manifest.json'),'utf8'));
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex'),publicFile=src=>path.resolve(publicRoot,'.'+src);
const label=text=>Buffer.from(`<svg width="280" height="34"><text x="140" y="22" text-anchor="middle" font-family="Arial" font-size="11" fill="#4f405b">${text.replaceAll('&','&amp;').replaceAll('<','&lt;')}</text></svg>`);
async function compose(entries,scale=2){
 const width=140*scale,height=226*scale;
 const layers=[],metadata=[];
 for(const entry of entries){const bytes=await fs.readFile(publicFile(entry.src));metadata.push({...entry,sha256:sha(bytes)});layers.push({input:await sharp(bytes,{density:72*scale}).resize(width,height).png().toBuffer(),left:0,top:0});}
 return {png:await sharp({create:{width,height,channels:4,background:'#00000000'}}).composite(layers).png().toBuffer(),layers:metadata};
}
async function board(file,pairs){
 const cells=[];for(let i=0;i<pairs.length;i++){const x=i%3*600,y=Math.floor(i/3)*520,item=pairs[i];cells.push({input:label(item.label),left:x+10,top:y+4},{input:label('STANDARD POSED MANNEQUIN'),left:x+310,top:y+4},{input:item.native,left:x+10,top:y+40},{input:item.ai,left:x+310,top:y+40});}
 await sharp({create:{width:1800,height:Math.ceil(pairs.length/3)*520,channels:4,background:'#eeebf2'}}).composite(cells).png().toFile(file);
}
for(const id of ids){
 const character=catalog.characters.find(item=>item.id===id);if(!character?.ready)throw new Error('Unknown/non-ready character '+id);
 const evidenceRoot=path.join(root,'results/archived/rounds',id,'round-'+round),evidence=JSON.parse(await fs.readFile(path.join(evidenceRoot,'cases.json'),'utf8'));
 if(evidence.inputHash!==character.inputHash||evidence.nativeHash!==catalog.nativeHash)throw new Error('Retained inputs do not match '+id);
 const directory=path.join(evidenceRoot,'standard-study');
 try{await fs.access(path.join(directory,'study.json'));throw new Error('Standard study already retained; do not overwrite '+id);}catch(error){if(error.code!=='ENOENT')throw error;}
 await fs.mkdir(path.join(directory,'sources'),{recursive:true});
 const standardEntries=model.standardMannequinLayers?model.standardMannequinLayers(character):[...anatomyOrder.filter(key=>key!=='hands').map(key=>({key:'body.'+key,src:character.anatomy[key]})),...['face','features'].map(key=>({key,src:character.layers[key]})),{key:'body.hands',src:character.anatomy.hands}];
 const mannequin=await compose(standardEntries);await fs.writeFile(path.join(directory,'standard-mannequin.png'),mannequin.png);
 const detail=await compose(standardEntries,6);
 if(JSON.stringify(detail.layers)!==JSON.stringify(mannequin.layers))throw new Error('Detail view source differs from standard mannequin '+id);
 const detailFile='standard-mannequin-6x.png';await fs.writeFile(path.join(directory,detailFile),detail.png);
 const detailViews=[{file:detailFile,sha256:sha(detail.png),scale:6,width:840,height:1356,source:'Same frozen vector layers and paint order; rasterized directly at six times stage size, not upscaled from the two-times PNG.',scope:'Supplemental joint/seam inspection; does not add to seven fixed views or twenty original SWF references.'}];
 const nativeContexts=[],nativePairs=[];
 for(let context=0;context<5;context++){
  const selection=nativeSelection(catalog,context),entries=['body','face','features','hands'].map(key=>({key,src:sourceOf(catalog.slots.find(slot=>slot.id===key),selection,character).src}));
  const native=await compose(entries);nativeContexts.push({context:context+1,layers:native.layers,pngSha256:sha(native.png)});await fs.writeFile(path.join(directory,'native-body-'+(context+1)+'.png'),native.png);nativePairs.push({label:'N'+(context+1)+' / ORIGINAL BODY',native:native.png,ai:mannequin.png});
 }
 await board(path.join(directory,'standard-body-contexts.png'),nativePairs);
 const references=[];
 for(let page=0;page<4;page++){
  const pairs=[];
  for(const sample of bank.samples.slice(page*5,page*5+5)){
   const sourceRoot=sample.source.startsWith('qq-show-fashion/')?path.dirname(repo):repo;
   const bytes=await fs.readFile(path.join(bankRoot,sample.raw)),source=await fs.readFile(path.resolve(sourceRoot,sample.source));
   if(sha(source)!==sample.sourceSha256)throw new Error('Original SWF changed: '+sample.id);
   const relative='sources/'+sample.id+'.svg';await fs.writeFile(path.join(directory,relative),bytes);
   references.push({id:sample.id,coverage:sample.coverage,sourceSha256:sample.sourceSha256,svgSha256:sha(bytes),svg:relative,observation:sample.observation});
   pairs.push({label:sample.id+' / RAW / '+sample.coverage,native:await sharp(bytes,{density:144}).resize(280,452).png().toBuffer(),ai:mannequin.png});
  }
  await board(path.join(directory,'standard-vs-20-'+(page+1)+'.png'),pairs);
 }
 const reference=await sharp(publicFile(character.reference)).resize(280,452,{fit:'contain',background:'#fff'}).png().toBuffer();
 await board(path.join(directory,'standard-vs-reference.png'),[{label:'STANDARD ILLUSTRATION / POSE',native:reference,ai:mannequin.png}]);
 const views=['standard-mannequin.png','standard-body-contexts.png','standard-vs-reference.png',...Array.from({length:4},(_,i)=>'standard-vs-20-'+(i+1)+'.png')];
 const files=[];for(const file of views)files.push({file,sha256:sha(await fs.readFile(path.join(directory,file)))});
 const study={protocol:evidence.protocol,character:id,round,inputHash:evidence.inputHash,nativeHash:evidence.nativeHash,renderModelHash:evidence.renderModelHash,seed:evidence.seed,assemblyMethod:model.standardMannequinLayers?'authored-body-paint-order-plus-bare-hands':'legacy-seven-parts-order',standardLayers:mannequin.layers,nativeContexts,references,files,detailViews,scope:'Standard illustration pose, assembled from frozen same-version body and bare hands. Authored-body mode preserves the exact internal paint order under the costume; legacy models retain their original seven-part order. Mixed native-target compatibility bodies do not replace this review. Twenty raw SWFs have explicit partial/full coverage; no hidden anatomy inference is implied.'};
 const bytes=Buffer.from(JSON.stringify(study,null,2)+'\n');await fs.writeFile(path.join(directory,'study.json'),bytes);
 console.log(JSON.stringify({id,round,referenceSwfs:references.length,standardStudySha256:sha(bytes),artScore:false}));
}

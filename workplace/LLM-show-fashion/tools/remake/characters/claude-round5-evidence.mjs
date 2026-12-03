import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {strip,wrap,namespace} from '../../fashion-character.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const runtime=path.join(root,'ai-workspace/runtime'),directory=path.join(root,'ai-workspace/workspace/claude');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');
sharp.cache(false);
const read=async file=>JSON.parse(await fs.readFile(file,'utf8'));
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const session=await read(path.join(runtime,'review-rounds/round-33/session.json'));
const catalog=await read(path.resolve(runtime,'.'+session.catalogUrl));catalog.reviewSession=session;
const model=await import(pathToFileURL(path.resolve(runtime,'.'+session.modelUrl)).href);
const previous=catalog.characters.find(item=>item.id==='claude');
const manifest=await read(path.join(directory,'compatibility/manifest.json'));
const current={...previous,layers:{},anatomy:{},compatibility:{...previous.compatibility,poses:{}}};
for(const key of model.order)current.layers[key]='/__working/claude/parts/'+key+'.svg';
for(const key of model.anatomyOrder)current.anatomy[key]='/__working/claude/anatomy-parts/'+key+'.svg';
for(const [id,pose] of Object.entries(manifest.poses)){
 const entry={...pose,layers:{},anatomy:{}};
 for(const group of ['layers','anatomy'])for(const [key,relative] of Object.entries(pose[group]))entry[group][key]='/__working/claude/compatibility/'+relative;
 current.compatibility.poses[id]=entry;
}
const resolve=src=>src.startsWith('/__working/claude/')?path.join(directory,src.slice('/__working/claude/'.length)):path.resolve(runtime,'.'+src);
const cache=new Map();
async function render(selection,character){
 const layers=model.visualLayers(catalog,selection,character),composite=[];
 for(const entry of layers){
  const key=entry.src+'|'+(entry.transform||'');
  if(!cache.has(key)){
   const bytes=await fs.readFile(resolve(entry.src));
   const svg=entry.transform?Buffer.from(wrap(`<g transform="${entry.transform}">${namespace(strip(bytes.toString()),'working-'+entry.key)}</g>`)):bytes;
   cache.set(key,{png:await sharp(svg,{density:144}).png().toBuffer(),sha256:sha(bytes)});
  }
  composite.push({input:cache.get(key).png,left:0,top:0});entry.sha256=cache.get(key).sha256;
 }
 return {png:await sharp({create:{width:280,height:452,channels:4,background:'#00000000'}}).composite(composite).png().toBuffer(),layers};
}
const label=(text,width=280)=>Buffer.from(`<svg width="${width}" height="34"><text x="${width/2}" y="21" text-anchor="middle" font-family="Arial" font-size="11" fill="#554439">${text}</text></svg>`);
const output=path.join(directory,'round5-working-previews');await fs.mkdir(output,{recursive:true});
const records=[];
const groups=[['prop',['prop']],['hands_prop',['hands','prop']],['prop_fingers',['prop','fingers']],['bottom',['bottom']],['top_bottom',['top','bottom']],['multi_native_body',['top','bottom','shoes','hands','prop','fingers']],['multi_standard_body',['body','top','bottom','shoes','hands','prop','fingers']]];
for(const [kind,slots] of groups){
 const cells=[];
 for(let context=0;context<5;context++){
  const base=model.nativeSelection(catalog,context),selection={...base,...Object.fromEntries(slots.map(key=>[key,model.AI]))};
  const native=await render(base,previous),candidate=await render(selection,current),old=await render(selection,previous);
  const x=context%3*600,y=Math.floor(context/3)*520;
  cells.push({input:label('N'+(context+1)+' / NATIVE 100'),left:x+10,top:y+4},{input:native.png,left:x+10,top:y+40},{input:label('R5 WORKING / '+kind),left:x+310,top:y+4},{input:candidate.png,left:x+310,top:y+40});
  const file=kind+'-n'+(context+1)+'.png',before=kind+'-n'+(context+1)+'-r33.png';
  await fs.writeFile(path.join(output,file),candidate.png);await fs.writeFile(path.join(output,before),old.png);
  const baselineByKey=Object.fromEntries(native.layers.map(entry=>[entry.key,entry]));
  records.push({id:'claude-r5-working-'+kind+'-n'+(context+1),kind,context:context+1,selection,file,pngSha256:sha(candidate.png),r33File:before,r33PngSha256:sha(old.png),identicalToR33Png:sha(candidate.png)===sha(old.png),layers:candidate.layers.map(({key,src,ai,transform,sha256})=>({key,src,ai,transform,sha256})),unchangedUnselectedNative:candidate.layers.filter(entry=>!entry.ai).every(entry=>baselineByKey[entry.key]?.src===entry.src&&baselineByKey[entry.key]?.transform===entry.transform&&baselineByKey[entry.key]?.sha256===entry.sha256),nativeHandsRemainUnselected:kind==='prop'?candidate.layers.find(entry=>entry.key==='hands')?.ai===false:null});
 }
 await sharp({create:{width:1800,height:1040,channels:4,background:'#eeeaf0'}}).composite(cells).png().toFile(path.join(output,kind+'.png'));
}
const standard=[];
for(const [index,[file,title]] of [['round5-before-character.svg','R33 / FULL OUTFIT 97'],['character.svg','R5 / ONLY BOTTOM CHANGED']].entries())standard.push({input:label(title,420),left:index*420,top:0},{input:await sharp(await fs.readFile(path.join(directory,file)),{density:216}).png().toBuffer(),left:index*420,top:50});
await sharp({create:{width:840,height:740,channels:4,background:'#eeeaf0'}}).composite(standard).png().toFile(path.join(directory,'round5-standard-before-after.png'));
const details=[];
for(const [index,[file,title]] of [['round5-before-bottom.svg','R33 / SKIRT RETURN'],['parts/bottom.svg','R5 / LOADED SURFACE']].entries()){
 const png=await sharp(await fs.readFile(path.join(directory,file)),{density:432}).extract({left:30*6,top:140*6,width:77*6,height:51*6}).png().toBuffer();
 details.push({input:label(title,490),left:index*490,top:0},{input:png,left:index*490+14,top:40});
}
await sharp({create:{width:980,height:360,channels:4,background:'#eeeaf0'}}).composite(details).png().toFile(path.join(directory,'round5-skirt-return-detail.png'));
const protectedInputs=[];
for(const [group,keys] of [['layers',model.order.filter(key=>key!=='bottom')],['anatomy',model.anatomyOrder]])for(const key of keys){
 const before=await fs.readFile(path.resolve(runtime,'.'+previous[group][key]));
 const after=await fs.readFile(path.join(directory,(group==='layers'?'parts/':'anatomy-parts/')+key+'.svg'));
 protectedInputs.push({part:group+'.'+key,baselineSha256:sha(before),candidateSha256:sha(after),unchanged:sha(before)===sha(after)});
}
const protectedCompatibility=[],bindings=[];
for(const [id,pose] of Object.entries(manifest.poses)){
 const old=previous.compatibility.poses[id];
 bindings.push({pose:id,unchanged:JSON.stringify(pose.binding)===JSON.stringify(old.binding)});
 for(const [group,keys] of [['layers',model.order.filter(key=>key!=='bottom')],['anatomy',model.anatomyOrder]])for(const key of keys){
  const before=await fs.readFile(path.resolve(runtime,'.'+old[group][key]));
  const after=await fs.readFile(path.join(directory,'compatibility',pose[group][key]));
  protectedCompatibility.push({pose:id,part:group+'.'+key,baselineSha256:sha(before),candidateSha256:sha(after),unchanged:sha(before)===sha(after)});
 }
}
const interfaces=records.filter(item=>['prop','hands_prop','prop_fingers'].includes(item.kind));
const result={character:'claude',baselineRound:33,baselineInputHash:previous.inputHash,nativeHash:catalog.nativeHash,renderModelHash:session.renderModelHash,contextSeed:session.seed,meaning:'Working visual regression using exact R33 five native contexts and frozen renderer. Only bottom changed. This is not a frozen scoring round or completion of the 246 matrix.',standardCharacterSha256:sha(await fs.readFile(path.join(directory,'character.svg'))),standardBottomSha256:sha(await fs.readFile(path.join(directory,'parts/bottom.svg'))),protectedInputs,protectedCompatibility,bindings,threeWayInterfaceCases:interfaces.length,allThreeWayInterfacesPixelIdenticalToR33:interfaces.every(item=>item.identicalToR33Png),compatibilityManifestSha256:sha(await fs.readFile(path.join(directory,'compatibility/manifest.json'))),records,artScore:null,accepted:false};
await fs.writeFile(path.join(directory,'ROUND5_20261110.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({character:'claude',workingCases:records.length,unselectedNativePreserved:records.every(item=>item.unchangedUnselectedNative),propOnlyKeepsNativeHands:records.filter(item=>item.kind==='prop').every(item=>item.nativeHandsRemainUnselected),protectedStandard:protectedInputs.filter(item=>item.unchanged).length+'/'+protectedInputs.length,protectedCompatibility:protectedCompatibility.filter(item=>item.unchanged).length+'/'+protectedCompatibility.length,bindingsUnchanged:bindings.filter(item=>item.unchanged).length+'/'+bindings.length,interfacesIdentical:result.allThreeWayInterfacesPixelIdenticalToR33,output,artScore:false}));

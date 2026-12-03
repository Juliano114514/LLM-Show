import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {strip,wrap,namespace} from '../../fashion-character.mjs';
import {sourceFaithfulClaudeAnatomy} from './claude-source-anatomy.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const runtime=path.join(root,'ai-workspace/runtime'),directory=path.join(root,'ai-workspace/workspace/claude');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');
const read=async file=>JSON.parse(await fs.readFile(file,'utf8'));
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const session=await read(path.join(runtime,'review-rounds/round-30/session.json'));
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
  composite.push({input:cache.get(key).png,left:0,top:0});
  entry.sha256=cache.get(key).sha256;
 }
 return {png:await sharp({create:{width:280,height:452,channels:4,background:'#00000000'}}).composite(composite).png().toBuffer(),layers};
}
const label=(text,width=280)=>Buffer.from(`<svg width="${width}" height="34"><text x="${width/2}" y="21" text-anchor="middle" font-family="Arial" font-size="11" fill="#554439">${text}</text></svg>`);
const output=path.join(directory,'round4-working-previews');await fs.mkdir(output,{recursive:true});
const records=[];
const contactPanels=[];
async function vectorContact(layers){
 const inners=[];
 for(const entry of layers){const raw=strip(await fs.readFile(resolve(entry.src),'utf8')),inner=namespace(raw,'contact-'+entry.key);inners.push(entry.transform?`<g transform="${entry.transform}">${inner}</g>`:inner);}
 return sharp(Buffer.from(wrap(inners.join(''))),{density:432}).extract({left:45*6,top:103*6,width:37*6,height:42*6}).png().toBuffer();
}
for(const [kind,slots] of [['prop',['prop']],['hands_prop',['hands','prop']],['prop_fingers',['prop','fingers']],['top_hands',['top','hands']]]){
 const cells=[];
 for(let context=0;context<5;context++){
  const base=model.nativeSelection(catalog,context),selection={...base,...Object.fromEntries(slots.map(key=>[key,model.AI]))};
  const native=await render(base,previous),candidate=await render(selection,current),old=await render(selection,previous);
  if(context===0&&kind!=='top_hands'){
   const column=['prop','hands_prop','prop_fingers'].indexOf(kind);
   contactPanels.push({input:label('R30 / '+kind),left:column*280,top:0},{input:await vectorContact(old.layers),left:column*280+29,top:40},{input:label('R4 / '+kind),left:column*280,top:320},{input:await vectorContact(candidate.layers),left:column*280+29,top:360});
  }
  const x=context%3*600,y=Math.floor(context/3)*520;
  cells.push({input:label('N'+(context+1)+' / NATIVE 100'),left:x+10,top:y+4},{input:native.png,left:x+10,top:y+40},{input:label('R4 WORKING / '+kind),left:x+310,top:y+4},{input:candidate.png,left:x+310,top:y+40});
  const file=kind+'-n'+(context+1)+'.png';await fs.writeFile(path.join(output,file),candidate.png);
  const before=kind+'-n'+(context+1)+'-r30.png';await fs.writeFile(path.join(output,before),old.png);
  const baselineByKey=Object.fromEntries(native.layers.map(entry=>[entry.key,entry]));
  records.push({id:'claude-r4-working-'+kind+'-n'+(context+1),kind,context:context+1,selection,file,pngSha256:sha(candidate.png),r30File:before,r30PngSha256:sha(old.png),layers:candidate.layers.map(({key,src,ai,transform,sha256})=>({key,src,ai,transform,sha256})),unchangedUnselectedNative:candidate.layers.filter(entry=>!entry.ai).every(entry=>baselineByKey[entry.key]?.src===entry.src&&baselineByKey[entry.key]?.transform===entry.transform&&baselineByKey[entry.key]?.sha256===entry.sha256),nativeHandsRemainUnselected:kind==='prop'?candidate.layers.find(entry=>entry.key==='hands')?.ai===false:null});
 }
 await sharp({create:{width:1800,height:1040,channels:4,background:'#eeeaf0'}}).composite(cells).png().toFile(path.join(output,kind+'.png'));
}
await sharp({create:{width:840,height:640,channels:4,background:'#eeeaf0'}}).composite(contactPanels).png().toFile(path.join(directory,'round4-book-contact-detail.png'));
const standard=[];
for(const [index,[file,title]] of [['round4-before-mannequin.svg','R30 / BARE ARM'],['mannequin.svg','R4 / CONTINUOUS PALM'],['round4-before-character.svg','R30 / CHEST BOOK'],['character.svg','R4 / SAME CHEST GRIP']].entries())standard.push({input:label(title,420),left:index*420,top:0},{input:await sharp(await fs.readFile(path.join(directory,file)),{density:216}).png().toBuffer(),left:index*420,top:50});
await sharp({create:{width:1680,height:740,channels:4,background:'#eeeaf0'}}).composite(standard).png().toFile(path.join(directory,'round4-standard-before-after.png'));
const wristDetail=[];
for(const [index,[file,title]] of [['round4-before-mannequin.svg','R30 / WRIST AND FINGERS'],['mannequin.svg','R4 / CONTINUOUS PALM']].entries()){
 const png=await sharp(await fs.readFile(path.join(directory,file)),{density:576}).extract({left:40*8,top:67*8,width:25*8,height:29*8}).png().toBuffer();
 wristDetail.push({input:label(title,260),left:index*260,top:0},{input:png,left:index*260+30,top:40});
}
await sharp({create:{width:520,height:300,channels:4,background:'#eeeaf0'}}).composite(wristDetail).png().toFile(path.join(directory,'round4-wrist-detail.png'));
const protectedInputs=[];
for(const [group,keys] of [['layers',['body','face','features','back-hair','front-hair','headwear','shoes']],['anatomy',['rear-leg','front-leg','torso','neck','left-arm','right-arm']]])for(const key of keys){
 const before=await fs.readFile(path.resolve(runtime,'.'+previous[group][key]));
 const after=await fs.readFile(path.join(directory,(group==='layers'?'parts/':'anatomy-parts/')+key+'.svg'));
 protectedInputs.push({part:group+'.'+key,baselineSha256:sha(before),candidateSha256:sha(after),unchanged:sha(before)===sha(after)});
}
const protectedCompatibility=[];
for(const [id,pose] of Object.entries(manifest.poses))for(const key of ['body','hands','fingers','shoes']){
 const before=await fs.readFile(path.resolve(runtime,'.'+previous.compatibility.poses[id].layers[key]));
 const after=await fs.readFile(path.join(directory,'compatibility',pose.layers[key]));
 protectedCompatibility.push({pose:id,part:key,baselineSha256:sha(before),candidateSha256:sha(after),unchanged:sha(before)===sha(after)});
}
const a=await sourceFaithfulClaudeAnatomy();
await fs.writeFile(path.join(directory,'ROUND4_20261110.json'),JSON.stringify({character:'claude',baselineRound:30,baselineInputHash:previous.inputHash,nativeHash:catalog.nativeHash,renderModelHash:session.renderModelHash,contextSeed:session.seed,meaning:'Working visual regression evidence with the exact R30 native contexts and frozen renderer. This is not a new frozen scoring round, and no art score is generated.',standardCharacterSha256:sha(await fs.readFile(path.join(directory,'character.svg'))),protectedInputs,protectedCompatibility,threeWayInterfaceCases:records.filter(item=>item.kind!=='top_hands').length,sameBareAndDressedGrip:a.bookHand===a.bookRearPalm+a.bookFingers,compatibilityManifestSha256:sha(await fs.readFile(path.join(directory,'compatibility/manifest.json'))),records,artScore:null,accepted:false},null,2)+'\n');
console.log(JSON.stringify({character:'claude',workingCases:records.length,unselectedNativePreserved:records.every(item=>item.unchangedUnselectedNative),propOnlyKeepsNativeHands:records.filter(item=>item.kind==='prop').every(item=>item.nativeHandsRemainUnselected),protectedUnchanged:protectedInputs.filter(item=>item.unchanged).length,protectedCompatibilityUnchanged:protectedCompatibility.filter(item=>item.unchanged).length,threeWayInterfaceCases:records.filter(item=>item.kind!=='top_hands').length,output,artScore:false}));

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {AI,makeCases,nativeSelection,nativeBaseline,visualLayers,sourceOf,selectionKey} from '../../../frontend/fashion/src/review-model.mjs';
import {strip,wrap} from '../fashion-character.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),repo=path.dirname(root);
const publicRoot=path.join(root,'ai-workspace/runtime'),out=path.join(root,'results/archived/rounds');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const reviewSession=JSON.parse(await fs.readFile(path.join(publicRoot,'review-session.json'),'utf8'));
const catalogBytes=await fs.readFile(reviewSession.catalogUrl?path.resolve(publicRoot,'.'+reviewSession.catalogUrl):path.join(publicRoot,'catalog.json')),catalog=JSON.parse(catalogBytes);
catalog.reviewSession=reviewSession;
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const catalogHash=sha(catalogBytes),layerCache=new Map(),fileHashes=new Map();
const renderModelHash=sha(await fs.readFile(new URL('../../../frontend/fashion/src/review-model.mjs',import.meta.url)));
if(reviewSession.renderModelHash&&reviewSession.renderModelHash!==renderModelHash)throw new Error('Renderer changed after this round was frozen; retain this round and freeze a new one.');
const roundArg=process.argv.find(arg=>arg.startsWith('--round='));
const round=roundArg?Number(roundArg.slice(8)):1;
if(!Number.isInteger(round)||round<1)throw new Error('Round must be a positive integer');
if(catalog.reviewSession.round!==round||catalog.reviewSession.nativeHash!==catalog.nativeHash)throw new Error('Draw a current native session for this review round first');
if(catalog.reviewSession.protocol!=='fashion-react-mix-98-90-v2'||!catalog.reviewSession.aiGroups?.length)throw new Error('Draw the current multi-AI review protocol before rendering');
const publicFile=src=>path.resolve(publicRoot,'.'+src);
const label=(text,w=280)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="34"><text x="${w/2}" y="20" font-family="Arial" font-size="11" text-anchor="middle" fill="#5b4566">${text.replaceAll('&','&amp;').replaceAll('<','&lt;')}</text></svg>`);
async function layer(src,transform=''){
  if(!src)return sharp(Buffer.from(wrap('')),{density:144}).png().toBuffer();
  const key=src+'|'+transform;
  if(!layerCache.has(key))layerCache.set(key,(async()=>{
    const bytes=await fs.readFile(publicFile(src));fileHashes.set(src,sha(bytes));
    const input=transform?Buffer.from(wrap(`<g transform="${transform}">${strip(bytes.toString('utf8'))}</g>`)):bytes;
    return sharp(input,{density:144}).resize(280,452).png().toBuffer();
  })());
  return layerCache.get(key);
}
async function compose(character,selection){
  const layers=visualLayers(catalog,selection,character);
  const inputs=await Promise.all(layers.map(async entry=>({input:await layer(entry.src,entry.transform),left:0,top:0})));
  const png=await sharp({create:{width:280,height:452,channels:4,background:'#00000000'}}).composite(inputs).png().toBuffer();
  return {png,layers:layers.map(({key,src,ai,transform,poseBinding,poseVariant,targetGeometryHash})=>({key,src,origin:ai?'ai':'native',sha256:fileHashes.get(src),transform,poseBinding,poseVariant,targetGeometryHash}))};
}
async function board(file,items){
  const panels=[];
  for(let i=0;i<items.length;i++){
    const item=items[i],left=(i%3)*600,top=Math.floor(i/3)*520;
    panels.push({input:label(item.leftLabel||'NATIVE / 100'),left:left+10,top:top+5},{input:label(item.rightLabel||'AI MIX'),left:left+310,top:top+5});
    if(item.left)panels.push({input:item.left,left:left+10,top:top+40});
    if(item.right)panels.push({input:item.right,left:left+310,top:top+40});
  }
  await fs.mkdir(path.dirname(file),{recursive:true});
  await sharp({create:{width:1800,height:1040,channels:4,background:'#f3eef6'}}).composite(panels).png().toFile(file);
}
const requested=process.argv.slice(2).filter(x=>!x.startsWith('--'));
const manifest={protocol:'fashion-react-mix-98-90-v2',round,catalogHash,catalogRevision:catalog.revision,renderModelHash,nativeHash:catalog.nativeHash,thresholds:{integration:98,identity:90},nativeCalibration:100,characters:[]};
for(const character of catalog.characters.filter(c=>c.ready&&(!requested.length||requested.includes(c.id)))){
  const relative=character.id+'/round-'+round,dir=path.join(out,relative);
  try{
    const previous=JSON.parse(await fs.readFile(path.join(dir,'cases.json'),'utf8'));
    throw new Error('This review evidence already exists; preserve it and use the next round: '+character.id);
  }catch(error){if(error.code!=='ENOENT')throw error;}
  await fs.mkdir(path.join(dir,'cases'),{recursive:true});
  await fs.copyFile(new URL('../../../frontend/fashion/src/review-model.mjs',import.meta.url),path.join(dir,'review-model.mjs'));
  const native=[];for(let i=0;i<5;i++)native.push(await compose(character,nativeSelection(catalog,i)));
  for(let i=0;i<5;i++)await fs.writeFile(path.join(dir,'native-'+(i+1)+'.png'),native[i].png);
  const cases=makeCases(catalog,character),results=[];
  const baselineCache=new Map();
  const baselineFor=async entry=>{const selection=nativeBaseline(catalog,entry.selection,entry.context),key=selectionKey(selection);if(!baselineCache.has(key))baselineCache.set(key,await compose(character,selection));return baselineCache.get(key);};
  for(const entry of cases){
    const result=await compose(character,entry.selection);
    const baseline=await baselineFor(entry);
    const rel='cases/'+entry.id+'.png';await fs.writeFile(path.join(dir,rel),result.png);
    const nativeRel='cases/'+entry.id+'-native.png';await fs.writeFile(path.join(dir,nativeRel),baseline.png);
    results.push({...entry,png:rel,pngSha256:sha(result.png),layers:result.layers,nativePng:nativeRel,nativePngSha256:sha(baseline.png),nativeLayers:baseline.layers});
  }
  const readCase=entry=>fs.readFile(path.join(dir,entry.png));
  for(const slot of catalog.slots){
    const group=results.filter(r=>r.kind==='single'&&r.slot===slot.id),items=[];
    for(const entry of group)items.push({left:await fs.readFile(path.join(dir,entry.nativePng)),right:await readCase(entry),leftLabel:`N${entry.context+1} / NATIVE 100`,rightLabel:entry.id});
    const isolatedSelection={...nativeSelection(catalog,0),[slot.id]:AI};
    const nativeOption=sourceOf(slot,nativeSelection(catalog,0),character);
    items.push({left:await layer(nativeOption?.src),right:await layer(sourceOf(slot,isolatedSelection,character).src),leftLabel:slot.id+(nativeOption?.omitted?' / OPTIONAL: NOT WORN':' / NATIVE COMPONENT'),rightLabel:character.name+' / AI COMPONENT / N1 POSE'});
    await board(path.join(dir,'components',slot.id.replaceAll('.','_')+'.png'),items);
  }
  // A compact first-context sweep exposes neglected slots before spending
  // another revision on the same few failed pairs. These are the exact frozen
  // case PNGs, not new cases or aesthetic scores; all five contexts still apply.
  const sweep=results.filter(entry=>entry.kind==='single'&&entry.context===0);
  const sweepPages=[];
  for(let start=0;start<sweep.length;start+=6){
    const page=sweep.slice(start,start+6),file='component-sweep-'+(start/6+1)+'.png',items=[];
    for(const entry of page)items.push({left:await fs.readFile(path.join(dir,entry.nativePng)),right:await readCase(entry),leftLabel:character.id.toUpperCase()+` / R${round} / NATIVE 100`,rightLabel:entry.slot+' / AI / N1'});
    await board(path.join(dir,file),items);
    sweepPages.push({file,caseIds:page.map(entry=>entry.id)});
  }
  await fs.writeFile(path.join(dir,'component-sweep.json'),JSON.stringify({round,inputHash:character.inputHash,scope:'21 single-slot cases in native context N1 only. No other context is implied reviewed; no scores generated.',pages:sweepPages},null,2)+'\n');
  const pairs=[...new Set(results.filter(r=>r.kind==='pair').map(r=>r.slot))];
  for(const pair of pairs){
    const items=[];for(const entry of results.filter(r=>r.kind==='pair'&&r.slot===pair))items.push({left:await fs.readFile(path.join(dir,entry.nativePng)),right:await readCase(entry),leftLabel:`N${entry.context+1} / NATIVE 100`,rightLabel:entry.id});
    await board(path.join(dir,'pairs',pair.replaceAll(' + ','_')+'.png'),items);
  }
  const mixedGroups=[...new Set(results.filter(r=>r.kind==='multi').map(r=>r.slot))];
  for(const group of mixedGroups){
    const items=[];for(const entry of results.filter(r=>r.kind==='multi'&&r.slot===group))items.push({left:await fs.readFile(path.join(dir,entry.nativePng)),right:await readCase(entry),leftLabel:`N${entry.context+1} / NATIVE 100`,rightLabel:entry.id});
    await board(path.join(dir,'multi',group+'.png'),items);
  }
  const full=results.find(r=>r.kind==='all-ai'),reference=await sharp(publicFile(character.reference)).resize(420,678,{fit:'contain',background:'#fff'}).png().toBuffer();
  const full3x=await sharp(await readCase(full)).resize(420,678).png().toBuffer();
  await sharp({create:{width:900,height:730,channels:4,background:'#f3eef6'}}).composite([{input:label(character.name+' / STANDARD',420),left:10,top:4},{input:reference,left:10,top:42},{input:label(character.name+' / ALL AI',420),left:470,top:4},{input:full3x,left:470,top:42}]).png().toFile(path.join(dir,'identity.png'));
  const notes=await fs.readFile(publicFile(character.referenceNotes),'utf8');
  await fs.writeFile(path.join(dir,'reference-notes.md'),notes);
  const result={id:character.id,name:character.name,round,seed:catalog.reviewSession.seed,reviewSession:catalog.reviewSession,inputHash:character.inputHash,nativeHash:catalog.nativeHash,renderModelHash,caseCount:results.length,components:catalog.slots.map(s=>s.id),reference:character.reference,referenceNotes:character.referenceNotes,referenceNotesSha256:sha(Buffer.from(notes)),catalogHash,nativeCombinations:native.map((entry,i)=>({png:'native-'+(i+1)+'.png',scoreByDefinition:100,layers:entry.layers})),cases:results};
  await fs.writeFile(path.join(dir,'cases.json'),JSON.stringify(result,null,2)+'\n');
  manifest.characters.push({id:character.id,round,caseCount:results.length,cases:relative+'/cases.json',componentBoards:catalog.slots.length,pairBoards:pairs.length,multipleAiBoards:mixedGroups.length});
  console.log(JSON.stringify({character:character.id,cases:results.length,componentBoards:catalog.slots.length,pairBoards:pairs.length,scored:false}));
}
await fs.mkdir(out,{recursive:true});
await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');

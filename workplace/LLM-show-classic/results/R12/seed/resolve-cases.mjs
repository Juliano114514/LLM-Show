import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {resolveIterationLayers} from '../../../../frontend/classic/src/classic-iteration-layers.mjs';
const here=path.dirname(fileURLToPath(import.meta.url)),results=path.resolve(here,'../..');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const prefix='/workplace/LLM-show-classic/results/R10/_review-base';
function rebase(v){if(typeof v==='string')return v.startsWith('/assets-classic/')?prefix+v:v;if(Array.isArray(v))return v.map(rebase);return v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,rebase(x)])):v;}
const base=read(path.join(results,'R10/_review-base/assets-classic/manifest.json'));
const pool=rebase(read(path.join(results,'R10/_review-base/assets-classic/native-review.json')));
const art=read(path.join(results,'R11/seed/frozen.json'));
const manifest={slots:base.slots,characters:[art.character],items:[...art.items,...pool.items,...rebase(base.items.filter(i=>i.characterId==='base'))]};
const ownHeadwear=manifest.items.find(i=>i.id==='seed-headwear');
const fitRoot='/workplace/LLM-show-classic/results/R12/seed/src/headwear-native-hair-19';
const fittedManifest={...manifest,items:manifest.items.map(item=>item.id===ownHeadwear.id?{...item,nativeHairHeadwearVariants:{
 'native-hair-19':{nativeHairHash:'66c1c3bec0093e90e7cd670c56d85eddd2e4645e9e9a929cb44d51dae276f4ce',
 headwearArtworkHash:ownHeadwear.artworkHash,src:fitRoot+'.png',svg:fitRoot+'.svg',design:fitRoot+'.svg',
 artworkHash:createHash('sha256').update(fs.readFileSync(path.join(here,'src/headwear-native-hair-19.png'))).digest('hex')}
}}:item)};
const cases=[];
function push(id,selection,options={}){cases.push({id,selection,options,layers:resolveIterationLayers(manifest,selection,options),afterLayers:resolveIterationLayers(fittedManifest,selection,options)});}
for(const round of ['R07','R09','R11','R12']){
 const plan=read(path.join(results,round,'formal-sampling.json'));
 for(const mix of plan.mixCases){
  if(round==='R07'&&mix.id!=='M3')continue;
  if(round==='R09'&&mix.id!=='M1')continue;
  const n=(plan.calibratedNativeCases||plan.nativeCases).find(x=>x.id===mix.pairedNative).nativeSelection;
  const s={...n,...Object.fromEntries(mix.aiSlots.map(slot=>[slot,art.character.preset[slot]]))};
  push(round+'-'+mix.id,s);
  if(round==='R07')push(round+'-'+mix.id+'-hidden-legs',s,{excludeSlots:['legs']});
  if(round==='R12'&&mix.id==='M3')push(round+'-'+mix.id+'-hidden-legs',s,{excludeSlots:['legs']});
 }
}
push('F1-native-face-11',{...art.character.preset,face:'native-face-11'});
push('F1',art.character.preset);
fs.writeFileSync(path.join(here,'assembly-inputs.json'),JSON.stringify({authorDiagnostics:true,sourceRound:'R11',cases},null,2));

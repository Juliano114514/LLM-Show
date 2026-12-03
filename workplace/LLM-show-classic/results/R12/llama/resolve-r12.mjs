import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {resolveIterationLayers} from '../../../../frontend/classic/src/classic-iteration-layers.mjs';
const here=path.dirname(fileURLToPath(import.meta.url)),results=path.resolve(here,'../..'),load=p=>JSON.parse(fs.readFileSync(p,'utf8')),carrier='/workplace/LLM-show-classic/results/R10/_review-base';
function rebase(v){if(typeof v==='string')return v.startsWith('/assets-classic/')?carrier+v:v;if(Array.isArray(v))return v.map(rebase);if(v&&typeof v==='object')return Object.fromEntries(Object.entries(v).map(([k,a])=>[k,rebase(a)]));return v;}
const base=load(path.join(results,'R10/_review-base/assets-classic/manifest.json'));
const pool=rebase(load(path.join(results,'R10/_review-base/assets-classic/native-review.json')));
const art=load(path.join(results,'R11/llama/frozen.json'));
const manifest={slots:base.slots,characters:[art.character],items:[...art.items,...pool.items,...rebase(base.items.filter(i=>i.characterId==='base'))]};const cases=[];
for(const round of ['R11','R12']){
 const plan=load(path.join(results,round,'formal-sampling.json')),natives=plan.calibratedNativeCases||plan.nativeCases;
 for(const mix of plan.mixCases.filter(m=>round==='R12'||m.id==='M2')){
  const selection={...natives.find(n=>n.id===mix.pairedNative).nativeSelection,...Object.fromEntries(mix.aiSlots.map(s=>[s,art.character.preset[s]]))};
  cases.push({id:`${round}-${mix.id}`,selection,layers:resolveIterationLayers(manifest,selection),layersNoLegs:resolveIterationLayers(manifest,selection,{excludeSlots:['legs']})});
 }
}
for(const [id,selection] of [['F1',art.character.preset],['F1-native-face-11',{...art.character.preset,face:'native-face-11'}],['F1-restored',art.character.preset]])cases.push({id,selection,layers:resolveIterationLayers(manifest,selection)});
fs.writeFileSync(path.join(here,'case-layers.json'),JSON.stringify({authorDiagnostic:true,sourceRound:'R11 actual frozen character',cases},null,2));

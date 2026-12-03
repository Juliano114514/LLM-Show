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
const art=read(path.join(results,'R13/seed/frozen.json'));
const manifest={slots:base.slots,characters:[art.character],items:[...art.items,...pool.items,...rebase(base.items.filter(i=>i.characterId==='base'))]};
const patched=structuredClone(manifest);
function patchHair(l){if(l&&typeof l==='object'&&l.src){
 const name=path.basename(l.src),file=path.join(here,'src',name);
 if(fs.existsSync(file)){const src='/workplace/LLM-show-classic/results/R14/seed/src/'+name;l.src=src;l.svg=src.replace(/\.png$/,'.svg');l.design=l.svg;l.artworkHash=createHash('sha256').update(fs.readFileSync(file)).digest('hex');}
}if(Array.isArray(l))l.forEach(patchHair);else if(l&&typeof l==='object')Object.values(l).forEach(v=>{if(v&&typeof v==='object')patchHair(v);});}
for(const item of patched.items)if(item.id==='seed-hair')patchHair(item);
const cases=[];
function push(id,selection,options={}){cases.push({id,selection,options,beforeLayers:resolveIterationLayers(manifest,selection,options),afterLayers:resolveIterationLayers(patched,selection,options)});}
for(const round of ['R09','R12','R13','R14']){
 const plan=read(path.join(results,round,'formal-sampling.json'));
 for(const mix of plan.mixCases){
  if(round==='R09'&&mix.id!=='M1')continue;
  const n=(plan.calibratedNativeCases||plan.nativeCases).find(x=>x.id===mix.pairedNative).nativeSelection;
  const s={...n,...Object.fromEntries(mix.aiSlots.map(slot=>[slot,art.character.preset[slot]]))};
  push(round+'-'+mix.id,s);
 }
}
push('F1',art.character.preset);push('F1-native-face-9',{...art.character.preset,face:'native-face-9'});push('F1-restored',art.character.preset);
fs.writeFileSync(path.join(here,'assembly-inputs.json'),JSON.stringify({authorDiagnostics:true,sourceRound:'R13',cases},null,2));

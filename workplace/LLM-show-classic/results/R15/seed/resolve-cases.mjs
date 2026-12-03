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
const art=read(path.join(results,'R14/seed/frozen.json'));
const manifest={slots:base.slots,characters:[art.character],items:[...art.items,...pool.items,...rebase(base.items.filter(i=>i.characterId==='base'))]};
const patched=structuredClone(manifest);
function patch(l){if(l&&typeof l==='object'&&l.src){const name=path.basename(l.src),file=path.join(here,'src',name);
 if(fs.existsSync(file)){const src='/workplace/LLM-show-classic/results/R15/seed/src/'+name;l.src=src;l.svg=src.replace(/\.png$/,'.svg');l.design=l.svg;l.artworkHash=createHash('sha256').update(fs.readFileSync(file)).digest('hex');}}
 if(Array.isArray(l))l.forEach(patch);else if(l&&typeof l==='object')Object.values(l).forEach(v=>{if(v&&typeof v==='object')patch(v);});}
for(const item of patched.items)if(['seed-top','seed-back'].includes(item.id))patch(item);
const cases=[];
function push(id,selection,options={}){cases.push({id,selection,options,beforeLayers:resolveIterationLayers(manifest,selection,options),afterLayers:resolveIterationLayers(patched,selection,options)});}
const plan=read(path.join(results,'R15/formal-sampling.json'));
for(const mix of plan.mixCases){
 const native=(plan.calibratedNativeCases||plan.nativeCases).find(x=>x.id===mix.pairedNative).nativeSelection;
 const selection={...native,...Object.fromEntries(mix.aiSlots.map(slot=>[slot,art.character.preset[slot]]))};
 push('R15-'+mix.id,selection);push('R15-'+mix.pairedNative,native);
 if(['M1','M2'].includes(mix.id)){push('R15-'+mix.id+'-hidden-legs',selection,{excludeSlots:['legs']});push('R15-'+mix.pairedNative+'-hidden-legs',native,{excludeSlots:['legs']});}
}
push('R14-F1',art.character.preset);push('F1',art.character.preset);push('F1-native-face-17',{...art.character.preset,face:'native-face-17'});push('F1-restored',art.character.preset);
fs.writeFileSync(path.join(here,'assembly-inputs.json'),JSON.stringify({authorDiagnostics:true,sourceRound:'R14',planSeed:plan.seed,cases},null,2));

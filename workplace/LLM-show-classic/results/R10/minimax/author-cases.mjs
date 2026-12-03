import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {sharp} from '../../../tools/pixel-svg.mjs';
import {resolveIterationLayers} from '../../../../frontend/classic/src/classic-iteration-layers.mjs';
const here=path.dirname(fileURLToPath(import.meta.url)),results=path.resolve(here,'../..'),root=path.resolve(results,'../../..');
const load=async p=>JSON.parse(await fs.readFile(p,'utf8')),raw=async p=>sharp(p).ensureAlpha().raw().toBuffer(),hash=b=>createHash('sha256').update(b).digest('hex');
const art=await load(path.join(results,'R09/minimax/frozen.json')),baseDir=path.join(results,'R10/_review-base/assets-classic'),prefix='/workplace/LLM-show-classic/results/R10/_review-base';
function rebase(v){if(typeof v==='string')return v.startsWith('/assets-classic/')?prefix+v:v;if(Array.isArray(v))return v.map(rebase);if(v&&typeof v==='object')return Object.fromEntries(Object.entries(v).map(([k,w])=>[k,rebase(w)]));return v;}
const base=await load(path.join(baseDir,'manifest.json')),native=rebase(await load(path.join(baseDir,'native-review.json'))),manifest={slots:base.slots,characters:[art.character],items:[...art.items,...native.items,...rebase(base.items.filter(i=>i.characterId==='base'))]};
const candidate=new Map();for(const n of ['top-body','top-arms','bottom'])candidate.set(n+'.png',await fs.readFile(path.join(here,'src',n+'.png')));
const sourcePrefix='/workplace/LLM-show-classic/results/R09/minimax/src/';
async function render(layers,after,exclude=[]){
 const inputs=[];for(const l of layers){if(exclude.includes(l.slot))continue;const n=path.basename(l.src);inputs.push({input:after&&l.src.startsWith(sourcePrefix)&&candidate.has(n)?candidate.get(n):path.join(root,l.src.replace(/^\//,''))});}
 return sharp({create:{width:140,height:226,channels:4,background:'#00000000'}}).composite(inputs).png().toBuffer();
}
async function diff(a,b){const x=await raw(a),y=await raw(b);let count=0,bbox=[140,226,0,0];for(let i=0;i<x.length;i+=4)if(!x.subarray(i,i+4).equals(y.subarray(i,i+4))){const px=i/4%140,py=Math.floor(i/4/140);count++;bbox=[Math.min(bbox[0],px),Math.min(bbox[1],py),Math.max(bbox[2],px+1),Math.max(bbox[3],py+1)];}return {changedPixels:count,bbox:count?bbox:null};}
const plan=await load(path.join(results,'R10/formal-sampling.json')),calibrations=plan.calibratedNativeCases||plan.nativeCases,cases=[];
for(const m of plan.mixCases){const selection={...calibrations.find(n=>n.id===m.pairedNative).nativeSelection,...Object.fromEntries(m.aiSlots.map(s=>[s,art.character.preset[s]]))};cases.push({id:m.id,selection,layers:resolveIterationLayers(manifest,selection)});}
cases.push({id:'F1',selection:art.character.preset,layers:resolveIterationLayers(manifest,art.character.preset)});
const faceId=calibrations[0].nativeSelection.face,faceSelection={...art.character.preset,face:faceId};cases.push({id:'F1-native-face',selection:faceSelection,layers:resolveIterationLayers(manifest,faceSelection)});
const stats={authorDiagnostic:true,seed:plan.seed,cases:{},protected:{},regressions:{},svg:{},nativeMaterialSources:[]};
const panels=[];let fullAfter;
for(let k=0;k<cases.length;k++){
 const c=cases[k],a=await render(c.layers,false),b=await render(c.layers,true);if(c.id==='F1')fullAfter=b;
 stats.cases[c.id]={difference:await diff(a,b),legs:c.layers.filter(l=>l.slot==='legs'),prop:c.layers.filter(l=>l.slot==='prop')};
 panels.push({input:a,left:k*280,top:0},{input:b,left:k*280+140,top:0});
 for(const [i,[state,im]]of [['before',a],['after',b]].entries())await fs.writeFile(path.join(here,'evidence',c.id+'-'+state+'.png'),im);
 const cuts=[];for(const [i,after]of [false,true].entries())cuts.push({input:await sharp(await render(c.layers,after,['background','aura','back','effect','hair','headwear'])).extract({left:30,top:87,width:80,height:126}).resize(320,504,{kernel:'nearest'}).png().toBuffer(),left:i*320,top:0});
 await sharp({create:{width:640,height:504,channels:4,background:'#e6e0df'}}).composite(cuts).png().toFile(path.join(here,'evidence',c.id+'-cloth-neighbors-4x.png'));
 const effect=[];for(const [i,after]of [false,true].entries())effect.push({input:await render(c.layers,after,['effect']),left:i*140,top:0});
 await sharp({create:{width:280,height:226,channels:4,background:'#e6e0df'}}).composite(effect).png().toFile(path.join(here,'evidence',c.id+'-hide-effect-before-after-1x.png'));
}
await sharp({create:{width:cases.length*280,height:226,channels:4,background:'#e6e0df'}}).composite(panels).png().toFile(path.join(here,'evidence','cases-before-after-1x.png'));
stats.faceRestore=await diff(fullAfter,await render(resolveIterationLayers(manifest,art.character.preset),true));
stats.nativeFaceId=faceId;
// Preserve the old missing-leg/extra-leg controls with the current R09 skin
// and legs. The exact hidden-leg native layer lists are the signed R07 pairs.
const oldContact=(await load(path.join(results,'R07/minimax/rating/contact-evidence.json'))).evidence.contactLayers;
const currentize=ls=>ls.map(l=>({...l,src:l.src.replace('/R07/minimax/src/','/R09/minimax/src/')}));
const contacts=[['R07-M3-visible',currentize(oldContact.full)],['R07-M3-hidden-legs',currentize(oldContact.mixedLayers)],['N3-hidden-legs',oldContact.nativeLayers]];
const contactPanels=[];
for(const [i,[id,layers]]of contacts.entries()){
 const a=await render(layers,false),b=await render(layers,true);stats.regressions[id]=await diff(a,b);contactPanels.push({input:a,left:i*280,top:0},{input:b,left:i*280+140,top:0});
}
await sharp({create:{width:840,height:226,channels:4,background:'#e6e0df'}}).composite(contactPanels).png().toFile(path.join(here,'evidence','old-M3-hidden-legs-control-1x.png'));
for(const n of ['face','skin-no-head','legs'])stats.protected[n+'Sha256']=hash(await fs.readFile(path.join(results,'R09/minimax/src',n+'.png')));
const sourceSkin=await raw(path.join(results,'R09/minimax/src/skin-no-head.png'));let lowerAlpha=0;for(let y=145;y<226;y++)for(let x=0;x<140;x++)if(sourceSkin[(y*140+x)*4+3])lowerAlpha++;stats.protected.topSupportLowerAlphaPixels=lowerAlpha;
for(const n of candidate.keys()){
 const a=await raw(candidate.get(n)),b=await raw(path.join(here,'src',n.replace('.png','.svg')));let opaque=0,alpha=0,rgba=0;
 for(let i=0;i<a.length;i+=4){if(!a.subarray(i,i+4).equals(b.subarray(i,i+4)))rgba++;if(a[i+3]===255&&!a.subarray(i,i+4).equals(b.subarray(i,i+4)))opaque++;if(a[i+3]!==b[i+3])alpha++;}stats.svg[n]={opaqueMismatch:opaque,alphaMismatch:alpha,rgbaMismatch:rgba};
}
for(const n of ['top-12','top-18','bottom-11']){const p=path.join(baseDir,'native-review',n+'.png');stats.nativeMaterialSources.push({id:'native-'+n,path:p,sha256:hash(await fs.readFile(p))});}
await fs.writeFile(path.join(here,'case-layers.json'),JSON.stringify({cases,contacts},null,2));
await fs.writeFile(path.join(here,'case-checks.json'),JSON.stringify(stats,null,2));
console.log(JSON.stringify({cases:Object.fromEntries(Object.entries(stats.cases).map(([k,v])=>[k,v.difference])),faceRestore:stats.faceRestore,protected:stats.protected,svg:stats.svg},null,2));

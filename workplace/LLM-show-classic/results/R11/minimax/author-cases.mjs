import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {sharp} from '../../../tools/pixel-svg.mjs';
import {resolveIterationLayers} from '../../../../frontend/classic/src/classic-iteration-layers.mjs';
const here=path.dirname(fileURLToPath(import.meta.url)),results=path.resolve(here,'../..'),root=path.resolve(results,'../../..');
const load=async p=>JSON.parse(await fs.readFile(p,'utf8')),raw=async p=>sharp(p).ensureAlpha().raw().toBuffer(),hash=b=>createHash('sha256').update(b).digest('hex');
const art=await load(path.join(results,'R10/minimax/frozen.json')),baseDir=path.join(results,'R10/_review-base/assets-classic'),prefix='/workplace/LLM-show-classic/results/R10/_review-base';
function rebase(v){if(typeof v==='string')return v.startsWith('/assets-classic/')?prefix+v:v;if(Array.isArray(v))return v.map(rebase);if(v&&typeof v==='object')return Object.fromEntries(Object.entries(v).map(([k,w])=>[k,rebase(w)]));return v;}
const base=await load(path.join(baseDir,'manifest.json')),native=rebase(await load(path.join(baseDir,'native-review.json'))),manifest={slots:base.slots,characters:[art.character],items:[...art.items,...native.items,...rebase(base.items.filter(i=>i.characterId==='base'))]};
const candidate=new Map();for(const n of ['hair-front','hair-back','headwear'])candidate.set(n+'.png',await fs.readFile(path.join(here,'src',n+'.png')));
const sourcePrefix='/workplace/LLM-show-classic/results/R10/minimax/src/';
async function render(layers,after,exclude=[]){
 const inputs=[];for(const l of layers){if(exclude.includes(l.slot))continue;const n=path.basename(l.src);inputs.push({input:after&&l.src.startsWith(sourcePrefix)&&candidate.has(n)?candidate.get(n):path.join(root,l.src.replace(/^\//,''))});}
 return sharp({create:{width:140,height:226,channels:4,background:'#00000000'}}).composite(inputs).png().toBuffer();
}
async function diff(a,b){const x=await raw(a),y=await raw(b);let count=0,bbox=[140,226,0,0];for(let i=0;i<x.length;i+=4)if(!x.subarray(i,i+4).equals(y.subarray(i,i+4))){const px=i/4%140,py=Math.floor(i/4/140);count++;bbox=[Math.min(bbox[0],px),Math.min(bbox[1],py),Math.max(bbox[2],px+1),Math.max(bbox[3],py+1)];}return {changedPixels:count,bbox:count?bbox:null};}
const plan=await load(path.join(results,'R11/formal-sampling.json')),calibrations=plan.calibratedNativeCases||plan.nativeCases,cases=[];
for(const m of plan.mixCases){const selection={...calibrations.find(n=>n.id===m.pairedNative).nativeSelection,...Object.fromEntries(m.aiSlots.map(s=>[s,art.character.preset[s]]))};cases.push({id:m.id,selection,layers:resolveIterationLayers(manifest,selection)});}
cases.push({id:'F1',selection:art.character.preset,layers:resolveIterationLayers(manifest,art.character.preset)});
const faceId=calibrations[0].nativeSelection.face,faceSelection={...art.character.preset,face:faceId};cases.push({id:'F1-native-face',selection:faceSelection,layers:resolveIterationLayers(manifest,faceSelection)});
const stats={authorDiagnostic:true,seed:plan.seed,cases:{},protected:{},svg:{},nativeMaterialSources:[]};
const panels=[],heads=[];let fullAfter;
for(let k=0;k<cases.length;k++){
 const c=cases[k],a=await render(c.layers,false),b=await render(c.layers,true);if(c.id==='F1')fullAfter=b;
 stats.cases[c.id]={difference:await diff(a,b),headwear:c.layers.filter(l=>l.slot==='headwear'),prop:c.layers.filter(l=>l.slot==='prop'),lower:c.layers.filter(l=>['bottom','legs'].includes(l.slot))};
 panels.push({input:a,left:k*280,top:0},{input:b,left:k*280+140,top:0});
 for(const [i,[state,im]]of [['before',a],['after',b]].entries()){
  await fs.writeFile(path.join(here,'evidence',c.id+'-'+state+'.png'),im);
  heads.push({input:await sharp(im).extract({left:35,top:28,width:73,height:89}).resize(292,356,{kernel:'nearest'}).png().toBuffer(),left:k*584+i*292,top:0});
 }
 const effect=[];for(const [i,after]of [false,true].entries())effect.push({input:await render(c.layers,after,['effect']),left:i*140,top:0});
 await sharp({create:{width:280,height:226,channels:4,background:'#e8e2df'}}).composite(effect).png().toFile(path.join(here,'evidence',c.id+'-hide-effect-before-after-1x.png'));
 const clearHeads=[];for(const [i,after]of [false,true].entries())clearHeads.push({input:await sharp(await render(c.layers,after,['effect'])).extract({left:35,top:28,width:73,height:89}).resize(292,356,{kernel:'nearest'}).png().toBuffer(),left:i*292,top:0});
 await sharp({create:{width:584,height:356,channels:4,background:'#e8e2df'}}).composite(clearHeads).png().toFile(path.join(here,'evidence',c.id+'-hide-effect-heads-4x.png'));
}
await sharp({create:{width:cases.length*280,height:226,channels:4,background:'#e8e2df'}}).composite(panels).png().toFile(path.join(here,'evidence','cases-before-after-1x.png'));
await sharp({create:{width:cases.length*584,height:356,channels:4,background:'#e8e2df'}}).composite(heads).png().toFile(path.join(here,'evidence','heads-before-after-4x.png'));
stats.nativeFaceId=faceId;stats.faceRestore=await diff(fullAfter,await render(resolveIterationLayers(manifest,art.character.preset),true));
const fullLayers=cases.find(c=>c.id==='F1').layers;
for(const [state,after]of [['before',false],['after',true]])await fs.writeFile(path.join(here,'evidence','F1-no-scene-'+state+'.png'),await render(fullLayers,after,['background','aura','back','effect','prop']));
for(const n of ['face','skin-no-head','legs','top-arms','top-body','bottom'])stats.protected[n+'Sha256']=hash(await fs.readFile(path.join(results,'R10/minimax/src',n+'.png')));
const oldFront=await raw(path.join(results,'R10/minimax/src/hair-front.png')),newFront=await raw(candidate.get('hair-front.png'));let decorationChanges=0;
for(let y=0;y<226;y++)for(let x=0;x<140;x++)if((x>=53&&x<60&&y>=80)||(x>=82&&x<89&&y>=75)){const i=(y*140+x)*4;if(!oldFront.subarray(i,i+4).equals(newFront.subarray(i,i+4)))decorationChanges++;}stats.protected.frontPinkDecorationChanges=decorationChanges;
for(const n of candidate.keys()){
 const a=await raw(candidate.get(n)),b=await raw(path.join(here,'src',n.replace('.png','.svg')));let opaque=0,alpha=0,rgba=0;
 for(let i=0;i<a.length;i+=4){if(!a.subarray(i,i+4).equals(b.subarray(i,i+4)))rgba++;if(a[i+3]===255&&!a.subarray(i,i+4).equals(b.subarray(i,i+4)))opaque++;if(a[i+3]!==b[i+3])alpha++;}stats.svg[n]={opaqueMismatch:opaque,alphaMismatch:alpha,rgbaMismatch:rgba};
}
for(const n of ['hair-3','hair-6','hair-11']){const p=path.join(baseDir,'native-review',n+'.png');stats.nativeMaterialSources.push({id:'native-'+n,path:p,sha256:hash(await fs.readFile(p))});}
await fs.writeFile(path.join(here,'case-layers.json'),JSON.stringify(cases,null,2));
await fs.writeFile(path.join(here,'case-checks.json'),JSON.stringify(stats,null,2));
console.log(JSON.stringify({cases:Object.fromEntries(Object.entries(stats.cases).map(([k,v])=>[k,v.difference])),nativeFaceId:faceId,faceRestore:stats.faceRestore,protected:stats.protected,svg:stats.svg},null,2));

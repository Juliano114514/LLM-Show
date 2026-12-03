// Author comparison only: reuse R05 contexts, write Qwen draft evidence, no scores.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {strip,namespace,wrap,order} from '../../fashion-character.mjs';
import {makeCases,visualLayers,nativeBaseline} from '../../../ai-workspace/runtime/review-rounds/round-65/review-model.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const role=path.join(root,'ai-workspace/workspace/qwen'),out=path.join(role,'r06');
const runtime=path.join(root,'ai-workspace/runtime'),frozen=path.join(runtime,'review-rounds/round-65');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const read=async file=>fs.readFile(file,'utf8'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const session=JSON.parse(await read(path.join(frozen,'session.json')));
const catalog={...JSON.parse(await read(path.join(frozen,'catalog.json'))),reviewSession:session};
const character=catalog.characters.find(c=>c.id==='qwen');
const manifest=JSON.parse(await read(path.join(role,'compatibility/manifest.json')));
const cases=makeCases(catalog,character);
const selected=['qwen--r65--multi-12-1--n2','qwen--r65--pair-top_bottom--n3','qwen--r65--back--n4','qwen--r65--all-ai'];
await fs.mkdir(out,{recursive:true});
const evidence={purpose:'R06 author comparison against unchanged R05 contexts; formal freeze and review belong to root.',sourceRound:'R05 / internal 65',seed:session.seed,sessionSha256:sha(await fs.readFile(path.join(frozen,'session.json'))),cases:[],unchangedStandardLayers:[],changedStandardLayers:[]};
evidence.inspection={method:'Direct inspection of rendered SVG/PNG comparisons, normal-size source screenshots and 6x garment crops.',browser:'Unavailable: in-app browser access host unavailable; Chrome DevTools connection unavailable.',formalReview:'Pending root freeze and independent review.'};
evidence.generatorHashes={};
for(const name of ['qwen.mjs','qwen-wide-costume.mjs','qwen-compatibility.mjs','qwen-r06-evidence.mjs'])evidence.generatorHashes[name]=sha(await fs.readFile(new URL(name,import.meta.url)));
evidence.compatibility=[];
for(const [id,pose] of Object.entries(manifest.poses)){
 const changed=[];
 for(const key of order){
  const before=sha(await fs.readFile(path.join(root,'results/R05/qwen/compatibility',id,'parts',key+'.svg')));
  const after=sha(await fs.readFile(path.join(role,'compatibility',pose.layers[key])));
  if(before!==after)changed.push(key);
 }
 evidence.compatibility.push({pose:id,changedLayers:changed,targetGeometryHash:pose.targetGeometryHash});
}
for(const key of order){
 const before=sha(await fs.readFile(path.join(root,'results/R05/qwen/parts',key+'.svg'))),after=sha(await fs.readFile(path.join(role,'parts',key+'.svg')));
 evidence[before===after?'unchangedStandardLayers':'changedStandardLayers'].push(key);
}
evidence.mannequinByteIdentical=sha(await fs.readFile(path.join(root,'results/R05/qwen/mannequin.svg')))===sha(await fs.readFile(path.join(role,'mannequin.svg')));
const bodyBefore=await sharp(path.join(root,'results/R05/qwen/mannequin.svg'),{density:216}).raw().toBuffer();
const bodyAfter=await sharp(path.join(role,'mannequin.svg'),{density:216}).raw().toBuffer();
evidence.mannequinRasterIdentical3x=bodyBefore.equals(bodyAfter);
const title=text=>Buffer.from(`<svg width="420" height="30"><text x="210" y="21" text-anchor="middle" font-family="Arial" font-size="14" fill="#423f56">${text}</text></svg>`);
const render=async(layers,entry,current)=>{
 const info=[];
 const markup=await Promise.all(layers.map(async(layer,i)=>{
  let file=path.resolve(runtime,'.'+layer.src);
  if(current&&layer.ai){
   const part=layer.key.startsWith('body.')?layer.key.slice(5):layer.key,group=layer.key.startsWith('body.')?'anatomy':'layers';
   const variant=manifest.poses[entry.selection.__pose];
   file=variant?path.join(role,'compatibility',variant[group][part]):path.join(role,group==='anatomy'?'anatomy-parts':'parts',part+'.svg');
  }
  const bytes=await fs.readFile(file);info.push({key:layer.key,ai:layer.ai,file:path.relative(root,file),sha256:sha(bytes),transform:layer.transform||null});
  const inner=namespace(strip(bytes.toString()),'r06-case-'+i);
  return layer.transform?`<g transform="${layer.transform}">${inner}</g>`:inner;
 }));
 return {svg:wrap(markup.join('')),layers:info};
};
for(const id of selected){
 const entry=cases.find(c=>c.id===id);if(!entry)throw Error('Missing retained case '+id);
 const layers=visualLayers(catalog,entry.selection,character),stem=id.replace('qwen--r65--','');
 const before=await render(layers,entry,false),after=await render(layers,entry,true);
 const buffers=[];
 for(const [name,result] of [['before',before],['after',after]]){
  await fs.writeFile(path.join(out,stem+'-'+name+'.svg'),result.svg);
  const png=await sharp(Buffer.from(result.svg),{density:216}).png().toBuffer();
  await fs.writeFile(path.join(out,stem+'-'+name+'.png'),png);buffers.push(png);
 }
 const nativeLayers=visualLayers(catalog,nativeBaseline(catalog,entry.selection,entry.context),character);
 const native=await render(nativeLayers,entry,false);
 const first=entry.kind==='all-ai'?await sharp(path.join(root,'../../ai-reference/qwen/standard.jpg')).resize(420,678,{fit:'contain',background:'#fff'}).png().toBuffer():await sharp(Buffer.from(native.svg),{density:216}).png().toBuffer();
 await sharp({create:{width:1260,height:724,channels:4,background:'#f2eff5'}}).composite([
  {input:title(entry.kind==='all-ai'?'STANDARD REFERENCE':'SAME R05 NATIVE CONTEXT'),left:0,top:0},{input:first,left:0,top:38},
  ...buffers.flatMap((input,i)=>[{input:title(i?'R06 CURRENT DRAFT':'R05 FROZEN BEFORE'),left:(i+1)*420,top:0},{input,left:(i+1)*420,top:38}])
 ]).png().toFile(path.join(out,stem+'-comparison.png'));
 evidence.cases.push({sourceCaseId:id,pose:entry.selection.__pose,beforeSvgSha256:sha(before.svg),afterSvgSha256:sha(after.svg),beforeLayers:before.layers,afterLayers:after.layers});
}
const regions=[['waist',[74,80,30,40]],['cloak-hems',[9,162,120,39]]];
for(const [name,[x,y,w,h]] of regions){
 const pieces=[];
 for(const [i,file] of [path.join(root,'results/R05/qwen/character.svg'),path.join(role,'character.svg')].entries()){
  const input=await sharp(file,{density:432}).extract({left:x*6,top:y*6,width:w*6,height:h*6}).png().toBuffer();pieces.push({input,left:i*w*6,top:0});
 }
 await sharp({create:{width:w*12,height:h*6,channels:4,background:'#f2eff5'}}).composite(pieces).png().toFile(path.join(out,name+'-before-after.png'));
}
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(evidence,null,2)+'\n');
await fs.writeFile(path.join(out,'evidence.html'),`<!doctype html><meta charset="utf-8"><title>Qwen R06 author draft</title><style>body{font:15px Arial;background:#eeeaf2;color:#39374b;margin:20px}img{max-width:100%;display:block;margin:10px 0 28px}h2{margin-top:28px}</style><h1>Qwen R06 — author before / after</h1><p>Left: original reference or retained native. Middle: actual R05. Right: current R06. Same R05 contexts and layer order. No formal scores.</p>${selected.map(id=>{const stem=id.replace('qwen--r65--','');return '<h2>'+stem+'</h2><img src="'+stem+'-comparison.png">';}).join('')}<h2>Waist — R05 left / R06 right</h2><img src="waist-before-after.png"><h2>Cloak hems — R05 left / R06 right</h2><img src="cloak-hems-before-after.png"><p>Body layer unchanged; mannequin raster identical at 3x (SVG ID normalization differs). Formal freeze, face-switch evidence and independent review remain with root.</p>`);
console.log(JSON.stringify({changedLayers:evidence.changedStandardLayers,mannequinRasterIdentical3x:evidence.mannequinRasterIdentical3x,cases:evidence.cases.length,out}));

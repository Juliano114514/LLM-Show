import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {order,namespace,strip,wrap} from '../../fashion-character.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const work=path.join(root,'ai-workspace/workspace/claude');
const out=path.join(work,'r06-evidence');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const phase=process.argv[2];
if(!['before','after'].includes(phase))throw Error('Use before or after');
await fs.mkdir(path.join(out,phase),{recursive:true});
const protectedFiles=['ai-workspace/runtime/catalog.json','results/R05/claude/iteration-review.json','results/R05/claude/character.svg'];
const protectedHashes={};
for(const file of protectedFiles)protectedHashes[file]=sha(await fs.readFile(path.join(root,file)));
const layers={};
for(const key of order)layers[key]=sha(await fs.readFile(path.join(work,'parts',key+'.svg')));
const sources={};
for(const file of ['claude.mjs','claude-compatibility.mjs']){
 const bytes=await fs.readFile(new URL(file,import.meta.url));sources[file]=sha(bytes);
 await fs.writeFile(path.join(out,phase,file),bytes);
}
for(const file of ['character.svg','mannequin.svg','parts/top.svg','parts/bottom.svg','compatibility/manifest.json']){
 await fs.mkdir(path.dirname(path.join(out,phase,file)),{recursive:true});
 await fs.copyFile(path.join(work,file),path.join(out,phase,file));
}
const review=JSON.parse(await fs.readFile(path.join(root,'results/R05/claude/iteration-review.json'),'utf8'));
const manifest=JSON.parse(await fs.readFile(path.join(work,'compatibility/manifest.json'),'utf8'));
const mixed=[];
for(const entry of review.integration.cases){
 const native=review.integration.nativeCases.find(n=>entry.id.endsWith('--'+n.id));
 const target=native.sources.body.id;
 const selected=entry.id.includes('pair-top_bottom')?['top','bottom']:entry.id.includes('pair-top_hands')?['top','hands']:['body','top'];
 const pieces={};
 for(const key of order){
  const src=selected.includes(key)?path.join(work,'compatibility',manifest.poses[target].layers[key]):native.sources[key]?.src?path.join(root,'ai-workspace/runtime',native.sources[key].src):null;
  pieces[key]=src?strip(await fs.readFile(src,'utf8')):'';
 }
 const file=native.id+'-mix.svg';
 await fs.writeFile(path.join(out,phase,file),wrap(order.map(k=>namespace(pieces[k],'r06-'+k)).join('')));
 mixed.push({id:entry.id,file,target,selected,nativeSources:native.sources});
}
await sharp(path.join(work,'character.svg'),{density:216}).flatten({background:'#fff'}).png().toFile(path.join(out,phase,'full.png'));
await sharp(path.join(work,'character.svg'),{density:576}).extract({left:44*8,top:54*8,width:56*8,height:58*8}).flatten({background:'#fff'}).png().toFile(path.join(out,phase,'cape-waist-8x.png'));
await sharp(path.join(out,phase,'n5-mix.svg'),{density:576}).extract({left:43*8,top:91*8,width:30*8,height:45*8}).flatten({background:'#fff'}).png().toFile(path.join(out,phase,'n5-waist-hand-8x.png'));
await sharp(path.join(out,phase,'n2-mix.svg'),{density:576}).extract({left:46*8,top:101*8,width:25*8,height:36*8}).flatten({background:'#fff'}).png().toFile(path.join(out,phase,'n2-hand-drape-8x.png'));
await fs.writeFile(path.join(out,phase,'inputs.json'),JSON.stringify({phase,role:'claude',iteration:'R06',baseline:'results/R05/claude',purpose:'Author diagnostic regression evidence; no new sample or score.',sources,layers,protectedHashes,mixed},null,2)+'\n');
if(phase==='after'){
 const before=JSON.parse(await fs.readFile(path.join(out,'before/inputs.json'),'utf8'));
 const changedLayers=order.filter(k=>before.layers[k]!==layers[k]);
 const protectedUnchanged=Object.keys(protectedHashes).every(k=>protectedHashes[k]===before.protectedHashes[k]);
 if(!protectedUnchanged)throw Error('Protected input changed during author work');
 const oldManifest=JSON.parse(await fs.readFile(path.join(out,'before/compatibility/manifest.json'),'utf8'));
 const hashOf=value=>value?.sha256??value;
 const compatibleChanges={};
 const bindingsUnchanged=Object.keys(manifest.poses).every(id=>JSON.stringify(manifest.poses[id].binding)===JSON.stringify(oldManifest.poses[id].binding));
 for(const [id,pose] of Object.entries(manifest.poses))compatibleChanges[id]=Object.keys(pose.hashes).filter(k=>hashOf(pose.hashes[k])!==hashOf(oldManifest.poses[id].hashes[k]));
 const mannequinUnchanged=(await fs.readFile(path.join(out,'before/mannequin.svg'))).equals(await fs.readFile(path.join(out,'after/mannequin.svg')));
 await fs.writeFile(path.join(out,'changes.json'),JSON.stringify({iteration:'R06',changedLayers,compatibleChanges,bindingsUnchanged,mannequinUnchanged,protectedUnchanged,before:before.layers,after:layers,review:'Pending independent judge. Not scored by author.',remaining:['R05 N5 red ornament contact lies on a native bottom and is not fully addressed by the AI waist cast.','Shoulder/chest and foot volume, long flyaway hair and fine hem wrinkles remain for judge feedback.','Chrome DevTools could not connect and the in-app browser host was unavailable; no formal browser capture or face-expression switching is claimed.']},null,2)+'\n');
 const detailRows=[['cape-waist-8x.png',464],['n5-waist-hand-8x.png',360],['n2-hand-drape-8x.png',288]];
 const caption=text=>Buffer.from(`<svg width="896" height="28"><text x="224" y="20" text-anchor="middle" font-family="Arial" font-size="15">R05 / ${text}</text><text x="672" y="20" text-anchor="middle" font-family="Arial" font-size="15">R06 / ${text}</text></svg>`);
 const panels=[];let y=0;
 for(const [file,height] of detailRows){
  panels.push({input:caption(file.replace('-8x.png','')),left:0,top:y});y+=28;
  for(const [i,stage] of ['before','after'].entries()){
   const input=await fs.readFile(path.join(out,stage,file));const {width}=await sharp(input).metadata();
   panels.push({input,left:i*448+Math.floor((448-width)/2),top:y});
  }
  y+=height;
 }
 await sharp({create:{width:896,height:y,channels:4,background:'#fff'}}).composite(panels).png().toFile(path.join(out,'details-before-after.png'));
 const pairs=[['Full standard (3x)','full.png'],['Cape / waist (8x)','cape-waist-8x.png'],['R05 N5 body + top (8x)','n5-waist-hand-8x.png'],['R05 N2 top + bottom (8x)','n2-hand-drape-8x.png']];
 const html=`<!doctype html><meta charset="utf-8"><title>Claude R06 author evidence</title><style>body{font:14px system-ui;background:#ece8e2;color:#44372e;margin:20px}h1{font-size:20px}section{display:inline-block;vertical-align:top;margin:8px;padding:12px;background:white}table{border-collapse:collapse}td,th{padding:8px;text-align:center}img{display:block;max-width:448px}small{display:block;max-width:900px}</style><h1>Claude R06 — R05 diagnostic regression</h1><p>Author evidence. Frozen R05 cases reused without resampling. Independent review pending; no score.</p><small>Changed SVG layers: ${changedLayers.join(', ')}. Catalog and frozen R05 inputs unchanged. Normal-size images first; 8x details diagnose the same source layers. Existing N5 red ornament / lower-hand contact remains partly outside Claude top ownership.</small><section><h2>Normal size</h2><table><tr><th>R05</th><th>R06</th></tr><tr><td><img width="140" src="before/character.svg"></td><td><img width="140" src="after/character.svg"></td></tr></table></section>${pairs.map(([label,file])=>`<section><h2>${label}</h2><table><tr><th>R05</th><th>R06</th></tr><tr><td><img src="before/${file}"></td><td><img src="after/${file}"></td></tr></table></section>`).join('')}<section><h2>R05 fixed mixed cases</h2><table><tr><th>Case</th><th>R05</th><th>R06</th></tr>${mixed.map(m=>`<tr><td>${m.target}<br>${m.selected.join(' + ')}</td><td><img width="280" src="before/${m.file}"></td><td><img width="280" src="after/${m.file}"></td></tr>`).join('')}</table></section>`;
 await fs.writeFile(path.join(out,'index.html'),html);
}
console.log(JSON.stringify({phase,evidence:out,layers,protectedHashes}));

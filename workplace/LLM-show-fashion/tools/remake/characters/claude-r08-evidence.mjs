import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {namespace,strip,wrap} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const work=path.join(root,'ai-workspace/workspace/claude'),runtime=path.join(root,'ai-workspace/runtime'),out=path.join(work,'r08-evidence');
const phase=process.argv[2];if(!['before','after'].includes(phase))throw Error('Use before or after');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),json=async f=>JSON.parse(await fs.readFile(f,'utf8'));
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const report=await json(path.join(root,'results/R07/claude/review.json')),ledger=await json(path.join(root,'results/R07/claude/browser/evidence.json'));
const catalog=await json(path.join(runtime,'review-rounds/round-67/catalog.json')),frozen=catalog.characters.find(c=>c.id==='claude');
const prefix=frozen.layers.bottom.split('/parts/')[0],sourceFiles=['claude.mjs','claude-back-hair.mjs','claude-materials.mjs','claude-compatibility.mjs'];
if(sha(await fs.readFile(path.join(root,'results/R07/claude/review.json')))!=='18611278d645ec546d3b64cb5eb677a5fa4aa8470a0ac8afa153b331b87bb7cd'||report.reportStatus!=='signed'||report.inputHash!==frozen.inputHash)throw Error('Signed baseline mismatch');
await fs.mkdir(path.join(out,phase),{recursive:true});
const currentHashes={},protectedHashes={};
for(const f of frozen.inputFiles.filter(f=>f.path.endsWith('.svg')||f.path==='compatibility/manifest.json')){
 currentHashes[f.path]=sha(await fs.readFile(path.join(work,f.path)));
 if(phase==='before'&&currentHashes[f.path]!==f.sha256)throw Error('Active/frozen drift '+f.path);
}
async function protect(file){protectedHashes[path.relative(root,file)]=sha(await fs.readFile(file));}
async function protectTree(dir){for(const e of await fs.readdir(dir,{withFileTypes:true})){const f=path.join(dir,e.name);if(e.isDirectory())await protectTree(f);else await protect(f);}}
await protectTree(path.join(root,'results/R07/claude'));
for(const f of ['catalog.json','session.json','review-model.mjs','standard-outfit.mjs'])await protect(path.join(runtime,'review-rounds/round-67',f));
for(const src of [...Object.values(frozen.layers),...Object.values(frozen.anatomy),...Object.values(frozen.compatibility.poses).flatMap(p=>[...Object.values(p.layers),...Object.values(p.anatomy)])])await protect(path.resolve(runtime,'.'+src));
await protect(path.join(root,'ai-workspace/state/fashion-art-direction.md'));
for(const file of ['character.svg','mannequin.svg','parts/front-hair.svg','parts/bottom.svg','compatibility/manifest.json']){
 await fs.mkdir(path.dirname(path.join(out,phase,file)),{recursive:true});await fs.copyFile(path.join(work,file),path.join(out,phase,file));
}
for(const file of sourceFiles)await fs.copyFile(new URL(file,import.meta.url),path.join(out,phase,file));
const assemblies={};
for(const [name,layers] of [['F1',ledger.full.layers],...ledger.cases.map((c,i)=>['M'+(i+1),c.mixedLayers]),['M1-plus-bottom-diagnostic',ledger.cases[0].mixedLayers.map(e=>e.slot==='bottom'?{...e,source:'ai',path:frozen.compatibility.poses[ledger.cases[0].mixed.__pose].layers.bottom}:e)]]){
 const records=[],parts=[];
 for(const [i,e] of layers.entries()){
  const file=e.source==='ai'&&e.path.startsWith(prefix+'/')?path.join(work,e.path.slice(prefix.length+1)):path.resolve(runtime,'.'+e.path);
  const bytes=await fs.readFile(file);records.push({slot:e.slot,path:path.relative(root,file),sha256:sha(bytes),transform:e.transform,source:e.source});
  parts.push(`<g${e.transform?' transform="'+e.transform+'"':''}>${namespace(strip(bytes.toString()),'r08-'+name+'-'+i)}</g>`);
 }
 await fs.writeFile(path.join(out,phase,name+'.svg'),wrap(parts.join('')));assemblies[name]=records;
}
for(const name of ['F1','M2','M1-plus-bottom-diagnostic']){
 await sharp(path.join(out,phase,name+'.svg'),{density:216}).flatten({background:'#fff'}).png().toFile(path.join(out,phase,name+'-3x.png'));
 if(name!=='M1-plus-bottom-diagnostic')await sharp(path.join(out,phase,name+'.svg'),{density:432}).extract({left:30*6,top:43*6,width:76*6,height:88*6}).flatten({background:'#fff'}).png().toFile(path.join(out,phase,name+'-hair-6x.png'));
 if(name!=='M2')await sharp(path.join(out,phase,name+'.svg'),{density:576}).extract({left:65*8,top:130*8,width:32*8,height:46*8}).flatten({background:'#fff'}).png().toFile(path.join(out,phase,name+'-fold-8x.png'));
}
const nativeRoot=path.join(root,'ai-workspace/workspace/research/native-material-units');
const nativeEvidence=[];
for(const id of ['hair-curl-s-return','hair-brown-long-return','cloth-gown-long-gradient','cloth-red-sleeve-return']){
 const m=await json(path.join(nativeRoot,'units',id,'metadata.json'));
 const frame=path.join(nativeRoot,'sources',m.source.id,'original-frame.svg');
 if(sha(await fs.readFile(frame))!==m.source.svgSha256)throw Error('Native source drift '+id);
 nativeEvidence.push({id,source:m.source.id,shape:m.source.shapeId,placedPath:m.source.placedPathIndex,subpath:m.source.subpathIndex,bounds:m.nativeBounds,sha256:m.source.svgSha256,method:'Visual reference; new internal hair/cloth planes are authored for Claude, no new source-geometry transplant.'});
 if(phase==='before'){
  await fs.mkdir(path.join(out,'native'),{recursive:true});await fs.copyFile(path.join(nativeRoot,'units',id,'source-proof.png'),path.join(out,'native',id+'.png'));
 }
}
if(phase==='before'){
 await sharp(path.resolve(runtime,'.'+prefix+'/reference.jpg')).extract({left:500,top:450,width:2200,height:2300}).resize({width:660}).png().toFile(path.join(out,'reference-hair.png'));
 await fs.writeFile(path.join(out,'before.json'),JSON.stringify({iteration:'R08',prefix,currentHashes,protectedHashes,assemblies,nativeEvidence},null,2)+'\n');
}else{
 const before=await json(path.join(out,'before.json'));
 const drift=Object.keys(before.protectedHashes).filter(f=>before.protectedHashes[f]!==protectedHashes[f]);if(drift.length)throw Error('Immutable input drift '+drift.join(','));
 const oldManifest=await json(path.join(out,'before/compatibility/manifest.json')),manifest=await json(path.join(work,'compatibility/manifest.json'));
 const bindingsUnchanged=Object.keys(manifest.poses).every(id=>JSON.stringify(manifest.poses[id].binding)===JSON.stringify(oldManifest.poses[id].binding));
 const changedFiles=Object.keys(currentHashes).filter(f=>currentHashes[f]!==before.currentHashes[f]);
 const formalCases={};for(const name of ['M1','M2','M3'])formalCases[name]=(await fs.readFile(path.join(out,'before',name+'.svg'))).equals(await fs.readFile(path.join(out,'after',name+'.svg')))?'unchanged':'selected hair changed';
 const allowed=changedFiles.every(f=>f==='character.svg'||f==='compatibility/manifest.json'||/^(?:parts|compatibility\/native-body-\d+\/parts)\/(?:front-hair|bottom)\.svg$/.test(f));
 if(!allowed||!bindingsUnchanged)throw Error('R08 art exceeded hair/bottom scope');
 const outputHashes={};for(const f of ['character.svg','parts/front-hair.svg','parts/bottom.svg'])outputHashes[f]=sha(await fs.readFile(path.join(work,f)));
 const faceSwitchAssemblies={};
 const switchPanels=[];
 const steps=ledger.switches.filter(s=>s.selection.__pose==='standard');
 for(const [i,step] of steps.entries())for(const [row,stage] of ['before','after'].entries()){
  const inputs=[],markup=[];
  for(const [j,e] of step.layers.entries()){
   const file=stage==='after'&&e.source==='ai'&&e.path.startsWith(prefix+'/')?path.join(work,e.path.slice(prefix.length+1)):path.resolve(runtime,'.'+e.path);
   const bytes=await fs.readFile(file);inputs.push({slot:e.slot,path:path.relative(root,file),sha256:sha(bytes),transform:e.transform});
   markup.push(`<g${e.transform?' transform="'+e.transform+'"':''}>${namespace(strip(bytes.toString()),'r08-switch-'+j)}</g>`);
  }
  const svg=wrap(markup.join(''));await fs.writeFile(path.join(out,stage,'face-switch-'+i+'.svg'),svg);
  faceSwitchAssemblies[stage+'-'+i]={step:step.step,selection:step.selection,layers:inputs};
  const input=await sharp(Buffer.from(svg),{density:288}).extract({left:30*4,top:15*4,width:75*4,height:75*4}).flatten({background:'#fff'}).png().toBuffer();
  switchPanels.push({input,left:i*300,top:row*330+28});
  const title=Buffer.from(`<svg width="300" height="28"><text x="150" y="19" text-anchor="middle" font-family="Arial" font-size="12">${stage==='before'?'R07':'R08'} / switch ${i}</text></svg>`);
  switchPanels.push({input:title,left:i*300,top:row*330});
 }
 await sharp({create:{width:1500,height:660,channels:4,background:'#fff'}}).composite(switchPanels).png().toFile(path.join(out,'face-switch-before-after.png'));
 await fs.writeFile(path.join(out,'changes.json'),JSON.stringify({iteration:'R08',findings:['HUM-R08-06','CL-R07-01','CL-R07-03'],changedFiles,allowedArtScope:allowed,bindingsUnchanged,mannequinUnchanged:before.currentHashes['mannequin.svg']===currentHashes['mannequin.svg'],immutableInputsUnchanged:drift.length===0,formalCases,outputHashes,nativeEvidence,assemblies,faceSwitchAssemblies},null,2)+'\n');
 const caption=(label,w)=>Buffer.from(`<svg width="${w*2}" height="28"><text x="${w/2}" y="20" font-family="Arial" text-anchor="middle">R07 frozen / ${label}</text><text x="${w*1.5}" y="20" font-family="Arial" text-anchor="middle">R08 draft / ${label}</text></svg>`);
 for(const [name,file,w,h] of [['full','F1-3x.png',420,678],['hair','F1-hair-6x.png',456,528],['M2-hair','M2-hair-6x.png',456,528],['cloth','F1-fold-8x.png',256,368],['compatible-cloth','M1-plus-bottom-diagnostic-fold-8x.png',256,368]]){
  const panels=[{input:caption(name,w),left:0,top:0}];for(const [i,s] of ['before','after'].entries())panels.push({input:await fs.readFile(path.join(out,s,file)),left:i*w,top:28});
  await sharp({create:{width:w*2,height:h+28,channels:4,background:'#fff'}}).composite(panels).png().toFile(path.join(out,name+'-before-after.png'));
 }
 await fs.writeFile(path.join(out,'index.html'),`<!doctype html><meta charset="utf-8"><title>Claude R08 author proof</title><style>body{font:15px system-ui;background:#eeeae5;margin:20px;color:#43382c}section{background:white;padding:12px;margin:14px 0;display:table}img{display:block;max-width:100%}</style><h1>Claude R08 — hair and cloth</h1><p>Signed R07 frozen input → author R08. No new formal sample or score. Same F1 composite and actual M1/M2/M3 targets.</p><section><h2>Normal size</h2><img width="140" src="after/F1.svg"></section>${['full','hair','M2-hair','cloth','compatible-cloth'].map(n=>`<section><h2>${n}</h2><img src="${n}-before-after.png"></section>`).join('')}<section><h2>Frozen face/expression layer sequence, rendered author regression</h2><img src="face-switch-before-after.png"></section><section><h2>Same-version visible braid/locks</h2><img width="440" src="reference-hair.png"></section>${nativeEvidence.map(n=>`<section><h2>Native ${n.source} / ${n.shape} p${n.placedPath}.s${n.subpath}</h2><img width="1000" src="native/${n.id}.png"></section>`).join('')}`);
}
console.log(JSON.stringify({phase,output:out,nativeEvidence}));

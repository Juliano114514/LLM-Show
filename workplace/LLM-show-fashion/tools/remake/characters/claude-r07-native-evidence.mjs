import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {namespace,strip,wrap} from '../../fashion-character.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const work=path.join(root,'ai-workspace/workspace/claude'),runtime=path.join(root,'ai-workspace/runtime');
const out=path.join(work,'r07-native-evidence'),old=path.join(work,'r07-evidence'),phase=process.argv[2];
if(!['before','after'].includes(phase))throw Error('Use before or after');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const json=async file=>JSON.parse(await fs.readFile(file,'utf8'));
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const prior=await json(path.join(old,'after/inputs.json'));
const ledger=await json(path.join(root,'results/R06/claude/browser/evidence.json'));
const prefix=prior.baseline;
const nativeRoot=path.join(root,'ai-workspace/workspace/research/native-material-units');
const sources=[['cloth-white-pressure-fork',[70,89,13,18]],['cloth-ruffle-return-plane',[50,104,30,22]]];
const sourceEvidence=[];
for(const [id,region] of sources){
 const meta=await json(path.join(nativeRoot,'units',id,'metadata.json'));
 const frame=path.join(nativeRoot,'sources',meta.source.id,'original-frame.svg');
 if(sha(await fs.readFile(frame))!==meta.source.svgSha256)throw Error('Native SVG metadata mismatch: '+id);
 sourceEvidence.push({id,sourceId:meta.source.id,shape:meta.source.shapeId,placedPathIndex:meta.source.placedPathIndex,subpathIndex:meta.source.subpathIndex,svgSha256:meta.source.svgSha256,region,exactNativeBounds:meta.nativeBounds,method:'Visual reference only for new self-authored jabot faces/returns/contact shade. No native geometry transplanted by this continuation.'});
}
const hashes={};
for(const file of Object.keys(prior.currentHashes))hashes[file]=sha(await fs.readFile(path.join(work,file)));
const protectedHashes={};
for(const [file] of Object.entries(prior.protectedHashes))if(file!==path.relative(root,path.join(runtime,'catalog.json')))protectedHashes[file]=sha(await fs.readFile(path.join(root,file)));
async function protectTree(dir){
 for(const entry of await fs.readdir(dir,{withFileTypes:true})){
  const file=path.join(dir,entry.name);
  if(entry.isDirectory())await protectTree(file);else protectedHashes[path.relative(root,file)]=sha(await fs.readFile(file));
 }
}
await protectTree(old);
for(const file of ['ai-workspace/state/fashion-art-direction.md'])protectedHashes[file]=sha(await fs.readFile(path.join(root,file)));
const sourceHashes={};
for(const file of ['claude.mjs','claude-cloth-volume.mjs','claude-compatibility.mjs','claude-r07-native-evidence.mjs'])sourceHashes[file]=sha(await fs.readFile(new URL(file,import.meta.url)));
await fs.mkdir(out,{recursive:true});
if(phase==='before'){
 const mismatches=Object.keys(hashes).filter(f=>hashes[f]!==prior.currentHashes[f]);
 if(mismatches.length)throw Error('Prior R07 draft drift: '+mismatches.join(','));
 await fs.mkdir(path.join(out,'prior'),{recursive:true});
 await fs.mkdir(path.join(out,'frozen'),{recursive:true});
 for(const name of ['F1','M1','M2','M3']){
  await fs.copyFile(path.join(old,'after',name+'.svg'),path.join(out,'prior',name+'.svg'));
  await fs.copyFile(path.join(old,'before',name+'.svg'),path.join(out,'frozen',name+'.svg'));
 }
 for(const file of ['claude.mjs','claude-cloth-volume.mjs','claude-compatibility.mjs'])await fs.copyFile(new URL(file,import.meta.url),path.join(out,'prior',file));
 await fs.copyFile(path.join(work,'compatibility/manifest.json'),path.join(out,'prior/compatibility-manifest.json'));
 await fs.mkdir(path.join(out,'native-examples'),{recursive:true});
 for(const [id,[x,y,w,h]] of sources){
  const meta=sourceEvidence.find(s=>s.id===id);
  await sharp(path.join(nativeRoot,'sources',meta.sourceId,'original-frame.svg'),{density:864}).extract({left:x*12,top:y*12,width:w*12,height:h*12}).flatten({background:'#fff'}).png().toFile(path.join(out,'native-examples',id+'-12x.png'));
  await fs.copyFile(path.join(nativeRoot,'units',id,'source-proof.png'),path.join(out,'native-examples',id+'-source-proof.png'));
 }
 await fs.writeFile(path.join(out,'before.json'),JSON.stringify({phase:'prior R07',baseline:prefix,hashes,protectedHashes,sourceHashes,sourceEvidence},null,2)+'\n');
}else{
 const before=await json(path.join(out,'before.json'));
 const protectedDrift=Object.keys(before.protectedHashes).filter(f=>before.protectedHashes[f]!==protectedHashes[f]);
 if(protectedDrift.length)throw Error('Prior R07 proofs or frozen R06 inputs changed: '+protectedDrift.join(','));
 await fs.mkdir(path.join(out,'final'),{recursive:true});
 const assemblies={};
 for(const [name,layers] of [['F1',ledger.full.layers],...ledger.cases.map((c,i)=>['M'+(i+1),c.mixedLayers])]){
  const records=[],markup=[];
  for(const [i,entry] of layers.entries()){
   const file=entry.source==='ai'&&entry.path.startsWith(prefix+'/')?path.join(work,entry.path.slice(prefix.length+1)):path.resolve(runtime,'.'+entry.path);
   const bytes=await fs.readFile(file);
   records.push({slot:entry.slot,path:path.relative(root,file),sha256:sha(bytes),transform:entry.transform});
   markup.push(`<g${entry.transform?' transform="'+entry.transform+'"':''}>${namespace(strip(bytes.toString()),'r07-'+name+'-'+i)}</g>`);
  }
  await fs.writeFile(path.join(out,'final',name+'.svg'),wrap(markup.join('')));assemblies[name]=records;
 }
 const manifest=await json(path.join(work,'compatibility/manifest.json')),oldManifest=await json(path.join(out,'prior/compatibility-manifest.json'));
 const changedFiles=Object.keys(hashes).filter(f=>hashes[f]!==before.hashes[f]);
 const bindingsUnchanged=Object.keys(manifest.poses).every(id=>JSON.stringify(manifest.poses[id].binding)===JSON.stringify(oldManifest.poses[id].binding));
 const bottomPreserved=hashes['parts/bottom.svg']===before.hashes['parts/bottom.svg'];
 const nonTopArtPreserved=changedFiles.every(f=>f==='character.svg'||f==='compatibility/manifest.json'||f==='parts/top.svg'||/^compatibility\/native-body-\d+\/parts\/top\.svg$/.test(f));
 if(!bottomPreserved||!nonTopArtPreserved||!bindingsUnchanged)throw Error('Continuation exceeded top-only art scope');
 const formalCases={};for(const name of ['M1','M2','M3'])formalCases[name]=(await fs.readFile(path.join(out,'prior',name+'.svg'))).equals(await fs.readFile(path.join(out,'final',name+'.svg')))?'unchanged':'changed top';
 for(const stage of ['frozen','prior','final'])for(const name of ['F1','M2']){
  await sharp(path.join(out,stage,name+'.svg'),{density:216}).flatten({background:'#fff'}).png().toFile(path.join(out,stage,name+'-3x.png'));
  await sharp(path.join(out,stage,name+'.svg'),{density:864}).extract({left:60*12,top:65*12,width:23*12,height:26*12}).flatten({background:'#fff'}).png().toFile(path.join(out,stage,name+'-chest-12x.png'));
 }
 const caption=(label,width)=>Buffer.from(`<svg width="${width*3}" height="28">${['R06 frozen','R07 prior repair','R07 combined'].map((s,i)=>`<text x="${width*(i+.5)}" y="20" text-anchor="middle" font-family="Arial" font-size="13">${s} / ${label}</text>`).join('')}</svg>`);
 for(const [name,file,w,h] of [['full','F1-3x.png',420,678],['chest','F1-chest-12x.png',276,312],['M2-chest','M2-chest-12x.png',276,312]]){
  const panels=[{input:caption(name,w),left:0,top:0}];
  for(const [i,stage] of ['frozen','prior','final'].entries())panels.push({input:await fs.readFile(path.join(out,stage,file)),left:i*w,top:28});
  await sharp({create:{width:w*3,height:h+28,channels:4,background:'#fff'}}).composite(panels).png().toFile(path.join(out,name+'-three-stage.png'));
 }
 const finalHashes={};for(const file of ['character.svg','parts/top.svg','parts/bottom.svg','mannequin.svg'])finalHashes[file]=sha(await fs.readFile(path.join(work,file)));
 const record={iteration:'SAME R07 combined draft',finding:'CL-R06-04 chest layering/contact; prior CL-R06-01 repair preserved',baseline:prefix,changedFiles,nonTopArtPreserved,bottomPreserved,bindingsUnchanged,mannequinPreserved:hashes['mannequin.svg']===before.hashes['mannequin.svg'],priorProofsAndFrozenInputsPreserved:protectedDrift.length===0,formalCases,sourceEvidence,sourceHashes,finalHashes,assemblies};
 await fs.writeFile(path.join(out,'changes.json'),JSON.stringify(record,null,2)+'\n');
 const html=`<!doctype html><meta charset="utf-8"><title>Claude R07 combined proof</title><style>body{font:15px system-ui;background:#eee9e4;margin:20px;color:#43362d}section{padding:12px;background:white;margin:16px 0;display:table}img{display:block;max-width:100%}h1{font-size:22px}</style><h1>Same R07 draft: native cloth refinement</h1><p>R06 frozen → earlier R07 sash repair → combined R07. No new formal sample or score. Existing sash/bottom and prior proofs preserved.</p><section><h2>Normal size, final standard composite</h2><img width="140" src="final/F1.svg"></section><section><h2>Full comparison</h2><img src="full-three-stage.png"></section><section><h2>Standard chest</h2><img src="chest-three-stage.png"></section><section><h2>Actual fixed M2, native-body-5, top + hands</h2><img src="M2-chest-three-stage.png"></section>${sourceEvidence.map(s=>`<section><h2>Native ${s.sourceId}: ${s.shape}, p${s.placedPathIndex}.s${s.subpathIndex}</h2><img src="native-examples/${s.id}-12x.png"><img width="900" src="native-examples/${s.id}-source-proof.png"></section>`).join('')}<p><a href="../r07-evidence/index.html">Preserved earlier R07 sash proof</a></p>`;
 await fs.writeFile(path.join(out,'index.html'),html);
}
console.log(JSON.stringify({phase,output:out,sourceEvidence}));

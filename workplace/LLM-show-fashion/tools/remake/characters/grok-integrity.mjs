// Artifact provenance and unclipped vector containment, not an art scorer.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import {strip} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),repo=path.dirname(root);
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const cr=path.join(root,'ai-workspace/workspace/grok/compatibility'),mb=await fs.readFile(path.join(cr,'manifest.json')),m=JSON.parse(mb);
const c=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json'))),cat=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/runtime/catalog.json')));
let referenced=0;const errors=[],bounds=[],preserved=[];
for(const [id,p]of Object.entries(m.poses)){
 if(p.targetGeometryHash!==c.poses[id].targetGeometryHash)errors.push(id+' target hash');
 for(const section of ['layers','anatomy'])for(const [key,rel]of Object.entries(p[section])){
  const file=path.join(cr,rel),b=await fs.readFile(file);referenced++;
  const hk=section==='anatomy'?'anatomy.'+key:key;
  if(sha(b)!==p.hashes[hk].svgSha256)errors.push(id+'/'+hk+' file hash');
  if(section==='anatomy'||['body','hands','fingers'].includes(key)){
   const oldFile=path.join(root,'ai-workspace/runtime/review-rounds/round-13/assets/ai/grok/v-f65b179d732dbd39/compatibility',id,section==='anatomy'?'anatomy':'parts',key+'.svg');
   const same=sha(b)===sha(await fs.readFile(oldFile));preserved.push({target:id,part:hk,identicalToFrozenR13:same});
   if(!same)errors.push(id+'/'+hk+' native interface changed');
  }
 }
 // Remove the object's palm mask, and render beyond all four stage edges.
 // Otherwise a mask could hide an out-of-stage blade from a bbox check.
 const inner=strip(await fs.readFile(path.join(cr,p.layers.prop),'utf8')).replace(/\smask="url\([^"]+\)"/g,'');
 const svg='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:ffdec="https://www.free-decompiler.com/flash" width="200" height="286" viewBox="-30 -30 200 286">'+inner+'</svg>';
 const {data,info}=await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 let x0=200,y0=286,x1=-1,y1=-1;
 for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++)if(data[(y*info.width+x)*4+3]>=16){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
 const b={target:id,unmaskedPropBounds:[x0-30,y0-30,x1+1-30,y1+1-30],insideStage:x0>=30&&y0>=30&&x1<170&&y1<256};bounds.push(b);
 if(!b.insideStage)errors.push(id+' unmasked prop outside stage');
}
for(const [file,h]of Object.entries(m.codeHashes))if(sha(await fs.readFile(new URL(file,import.meta.url)))!==h)errors.push('code hash '+file);
for(const [key,h]of Object.entries(m.standardLayerHashes))if(sha(await fs.readFile(path.join(root,'ai-workspace/workspace/grok/parts',key+'.svg')))!==h)errors.push('standard hash '+key);
if(m.nativeHash!==c.nativeHash||m.nativeHash!==cat.nativeHash)errors.push('nativeHash');
const files=(await fs.readdir(path.dirname(fileURLToPath(import.meta.url)))).filter(x=>/^grok.*\.mjs$/.test(x));
for(const file of files){const r=spawnSync(process.execPath,['--check',fileURLToPath(new URL(file,import.meta.url))],{encoding:'utf8'});if(r.status)errors.push(file+' syntax '+r.stderr);}
const out={character:'grok',revision:4,sourceRound:13,nativeHash:m.nativeHash,contractSha256:m.contractSha256,compatibilityManifestSha256:sha(mb),standardSvgSha256:sha(await fs.readFile(path.join(root,'ai-workspace/workspace/grok/character.svg'))),standardMannequinSha256:sha(await fs.readFile(path.join(root,'ai-workspace/workspace/grok/mannequin.svg'))),poses:Object.keys(m.poses).length,referencedSvgFiles:referenced,codeHashes:m.codeHashes,integrityScriptSha256:sha(await fs.readFile(fileURLToPath(import.meta.url))),syntaxChecked:files.length,structuralValidation:m.validation,unmaskedPropBounds:bounds,preservedNativeInterfaces:preserved,errors,artStatus:'Unscored fourth draft; source identity, source geometry, syntax and containment do not award integration98, standard-body98 or identity90.'};
await fs.mkdir(path.join(root,'ai-workspace/workspace/grok/revision-4'),{recursive:true});
await fs.writeFile(path.join(root,'ai-workspace/workspace/grok/revision-4/integrity.json'),JSON.stringify(out,null,2)+'\n');
console.log(JSON.stringify({errors,poses:out.poses,referencedSvgFiles:referenced,syntaxChecked:files.length,compatibilityManifestSha256:out.compatibilityManifestSha256,standardSvgSha256:out.standardSvgSha256,preservedNativeInterfaces:preserved.length,allNativeInterfacesUnchanged:preserved.every(x=>x.identicalToFrozenR13),unmaskedPropBounds:bounds}));
if(errors.length)process.exitCode=1;

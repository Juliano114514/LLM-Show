import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {order,strip,wrap} from '../fashion-character.mjs';
import {remakeCharacters} from './roster.mjs';
import {assertSvgPathCommands} from './svg-path-commands.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),repo=path.dirname(root),publicRoot=path.join(root,'ai-workspace/runtime');
const catalogPath=path.join(publicRoot,'catalog.json'),catalog=JSON.parse(await fs.readFile(catalogPath,'utf8'));
const ids=process.argv.slice(2).filter(a=>!a.startsWith('--')),standardOnly=process.argv.includes('--standard-only');
const standardDirectory=process.argv.find(a=>a.startsWith('--standard-dir='))?.slice(15);
if(standardDirectory&&!/^[a-z][a-z0-9-]{0,40}$/.test(standardDirectory))throw new Error('Invalid authored standard directory');
if(!ids.length)throw new Error('Specify stable character(s) to refresh; do not publish agents still writing');
const anatomy=['rear-leg','front-leg','torso','neck','left-arm','right-arm','hands'];
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
function validSvg(bytes,name){
  const svg=bytes.toString('utf8');
  if(!svg.includes('<svg')||/<image\b|<script\b|<foreignObject\b|data:image\/|\son\w+\s*=|(?:href|src)\s*=\s*["'](?:https?:|file:)/i.test(svg))throw new Error('Unexpected non-vector/active content: '+name);
  assertSvgPathCommands(svg,name);
  const ids=[...svg.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]),defined=new Set(ids);
  if(ids.length!==defined.size)throw new Error('Duplicate SVG ids: '+name);
  for(const ref of svg.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!defined.has(ref[1]))throw new Error('Unresolved reference '+ref[1]+' in '+name);
}
for(const id of ids){
  const descriptor=remakeCharacters.find(character=>character.id===id);
  if(!descriptor)throw new Error('Unknown character '+id);
  let previous=catalog.characters.find(character=>character.id===id);
  if(!previous){previous={id,name:descriptor.name};catalog.characters.push(previous);}
  const roleWorkspace=path.join(root,'ai-workspace/workspace',id);
  const source=standardDirectory?path.join(roleWorkspace,standardDirectory):roleWorkspace;
  const files=new Map();
  async function add(relative,from){const bytes=await fs.readFile(from);if(relative.endsWith('.svg'))validSvg(bytes,relative);files.set(relative,bytes);}
  async function sourceRecord(file) {
    try { return JSON.parse(await fs.readFile(path.join(source,file),'utf8')); }
    catch(error) { if(error.code!=='ENOENT')throw error; return {}; }
  }
  const wiring=standardDirectory?await sourceRecord('integration.json'):{};
  const declared=standardDirectory?await sourceRecord('manifest.json'):{};
  const absentOptional=declared.absentOptional??{};
  const topHands=wiring.withTop?.hands;
  if(topHands&&topHands!=='adapters/hands-with-top.svg')throw new Error('Invalid authored sleeve/palm adapter');
  const blank=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226"/>');
  for(const key of order){
    const relative='parts/'+key+'.svg';
    try { await add(relative,path.join(source,relative)); }
    catch(error) {
      if(error.code!=='ENOENT'||!['back','prop','fingers','effect'].includes(key)||!absentOptional[key])throw error;
      files.set(relative,blank);
    }
  }
  const standardOutfit={};
  if(topHands){
    standardOutfit.hands=topHands;
    await add(topHands,path.join(source,topHands));
  }
  if(wiring.costumeBody){
    if(wiring.costumeBody!=='adapters/body-dressed.svg')throw new Error('Invalid authored costume skin adapter');
    standardOutfit.body=wiring.costumeBody;
    await add(standardOutfit.body,path.join(source,standardOutfit.body));
  }else if(standardDirectory&&id==='mistral'){
    const paint=strip(files.get('parts/body.svg').toString('utf8'));
    const clip=strip(await fs.readFile(path.join(source,'source/court-skin-visibility.svg'),'utf8'));
    const clipId=clip.match(/<clipPath\s[^>]*\bid="([\w-]+)"/)?.[1];
    if(!clipId)throw new Error('Mistral standard costume visibility has no authored clip');
    const clipped=Buffer.from(wrap(clip+`<g clip-path="url(#${clipId})">${paint}</g>`));
    standardOutfit.body='adapters/body-dressed.svg';
    validSvg(clipped,standardOutfit.body);
    files.set(standardOutfit.body,clipped);
  }
  for(const key of anatomy)await add('anatomy-parts/'+key+'.svg',path.join(source,'anatomy-parts',key+'.svg'));
  await add('character.svg',path.join(source,'character.svg'));
  await add('mannequin.svg',path.join(source,'mannequin.svg'));
  const referenceDirectory=path.join(repo,'../ai-reference',id);
  await add('reference.jpg',path.join(referenceDirectory,'standard.jpg'));
  await add('reference-local.md',path.join(referenceDirectory,'README.md'));
  await add('reference-a-pose.png',path.join(referenceDirectory,'a-pose.png'));
  await add('reference-a-pose.md',path.join(referenceDirectory,'A-POSE.md'));
  await add('reference-body-standard.png',path.join(referenceDirectory,'body-standard.png'));
  const notesPath=path.join(repo,'../ai-girls-atlas/characters',id,'README.md');
  await add('reference.md',notesPath);
  // This project deliberately targets the initial normal-proportion design.
  // Binding an arbitrary JPG to the correct character MD would not prove that.
  const initialLink=files.get('reference-local.md').toString('utf8').match(/\[ai-girls-atlas 原文件\]\(([^)]+)\)/);
  if(!initialLink)throw new Error('Initial illustration authority is missing: '+id);
  const initialPath=path.resolve(referenceDirectory,initialLink[1]);
  const authorityRoot=path.join(repo,'../ai-girls-atlas/assets/zipzippipe',id),relativeAuthority=path.relative(authorityRoot,initialPath);
  if(relativeAuthority==='..'||relativeAuthority.startsWith('..'+path.sep)||path.isAbsolute(relativeAuthority))throw new Error('Initial illustration authority is outside the selected character/version: '+id);
  if(sha(await fs.readFile(initialPath))!==sha(files.get('reference.jpg')))throw new Error('Project JPG differs from the selected author source: '+id);
  let compatibility=null;
  if(!standardOnly){
    let compatRoot=path.join(source,'compatibility');
    let bytes;
    try{bytes=await fs.readFile(path.join(compatRoot,'manifest.json'));}catch(error){
      if(error.code!=='ENOENT')throw error;
      if(standardDirectory){
        compatRoot=path.join(roleWorkspace,'compatibility');
        bytes=await fs.readFile(path.join(compatRoot,'manifest.json'));
      }
    }
    if(bytes){
      const manifest=JSON.parse(bytes);
      if(manifest.contractVersion!=='fashion-pose-compatibility-v1'||manifest.character!==id)throw new Error('Invalid compatibility manifest for '+id);
      compatibility={contractVersion:manifest.contractVersion,poses:{}};
      for(const [poseId,pose] of Object.entries(manifest.poses||{})){
        const target=catalog.slots.find(slot=>slot.id==='body').native.find(option=>option.id===poseId);
        if(!target||pose.targetGeometryHash!==target.geometryHash)throw new Error('Outdated compatibility target '+id+'/'+poseId+'; regenerate from the corrected native contract');
        const mapped={...pose,layers:{},anatomy:{}};
        for(const group of ['layers','anatomy'])for(const [key,relative] of Object.entries(pose[group]||{})){
          if(!(group==='layers'?order:anatomy).includes(key)||typeof relative!=='string')throw new Error('Unknown compatibility part '+key);
          const resolved=path.resolve(compatRoot,relative),within=path.relative(compatRoot,resolved);
          if(within.startsWith('..')||path.isAbsolute(within))throw new Error('Compatibility asset outside role directory');
          const local='compatibility/'+within.split(path.sep).join('/');await add(local,resolved);mapped[group][key]=local;
        }
        compatibility.poses[poseId]=mapped;
      }
      files.set('compatibility/manifest.json',bytes);
    }
  }
  const inputFiles=[...files].sort(([a],[b])=>a.localeCompare(b)).map(([file,bytes])=>({path:file,sha256:sha(bytes),bytes:bytes.length}));
  const inputHash=sha(Buffer.from(JSON.stringify(inputFiles))),relativeBase=`ai/${id}/v-${inputHash.slice(0,16)}`,base='/'+relativeBase+'/';
  const referenceSources = [
    ['illustration', 'standard.jpg', 'reference.jpg'],
    ['roleNotes', 'README.md', 'reference-local.md'],
    ['turnaround', 'a-pose.png', 'reference-a-pose.png'],
    ['turnaroundNotes', 'A-POSE.md', 'reference-a-pose.md'],
  ].map(([kind, source, path]) => ({kind, source:`ai-reference/${id}/${source}`, path, url:base+path, sha256:sha(files.get(path))}));
  const bodyReference = {source:`ai-reference/${id}/body-standard.png`, path:'reference-body-standard.png', url:base+'reference-body-standard.png', sha256:sha(files.get('reference-body-standard.png'))};
  // Content-addressed paths keep a previous tab/score tied to its exact artwork.
  // Validate/read everything before publishing any files; no old version is removed.
  for(const [relative,bytes] of files){const target=path.join(publicRoot,relativeBase,relative);await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,bytes);}
  if(compatibility)for(const pose of Object.values(compatibility.poses))for(const group of ['layers','anatomy'])for(const key of Object.keys(pose[group]))pose[group][key]=base+pose[group][key];
  Object.assign(previous,{ready:true,inputHash,inputFiles,reference:base+'reference.jpg',referenceNotes:base+'reference.md',referenceSources,layers:Object.fromEntries(order.map(key=>[key,base+'parts/'+key+'.svg'])),anatomy:Object.fromEntries(anatomy.map(key=>[key,base+'anatomy-parts/'+key+'.svg'])),compatibility,compatibilityPoseCount:compatibility?Object.keys(compatibility.poses).length:0,source:path.relative(root,source).split(path.sep).join('/'),acceptance:'Pending independent review of these exact content-addressed inputs.'});
  previous.bodyReference = bodyReference;
  previous.full=base+'character.svg';
  previous.mannequin=base+'mannequin.svg';
  if(Object.keys(standardOutfit).length)previous.standardOutfit=Object.fromEntries(Object.entries(standardOutfit).map(([key,file])=>[key,base+file]));
  else delete previous.standardOutfit;
  delete previous.standardHandsAssembly;
  if(Object.keys(absentOptional).length)previous.absentOptional=absentOptional;
  console.log(JSON.stringify({id,inputHash,compatibilityPoses:previous.compatibilityPoseCount,files:files.size}));
}
const temporary=path.join(publicRoot,'catalog.next.json'),catalogText=JSON.stringify(catalog,null,2)+'\n';
await fs.writeFile(temporary,catalogText);
try{await fs.rename(temporary,catalogPath);}catch(error){
  if(!['EPERM','EEXIST'].includes(error.code))throw error;
  // Windows may deny replacing an existing, watched file by rename. Only this
  // coordinator writes the master; active reviews read frozen round copies.
  await fs.writeFile(catalogPath,catalogText);
  console.log(JSON.stringify({masterWrite:'direct-windows-fallback',frozenReviewInputsChanged:false}));
}

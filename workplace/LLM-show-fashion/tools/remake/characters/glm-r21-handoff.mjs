// GLM R21 author evidence only: no catalog publication, sample or scores.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {strip,wrap,namespace,order} from '../../fashion-character.mjs';
import {assertSvgPathCommands} from '../svg-path-commands.mjs';
import {validateCompatibilityManifest} from '../pose-contracts.mjs';
import {replaceComponent} from '../../fashion-brushwork.mjs';
const root=fileURLToPath(new URL('../../..',import.meta.url));
const work=path.join(root,'ai-workspace/workspace/glm'),runtime=path.join(root,'ai-workspace/runtime');
const out=path.join(root,'results/R21/glm/author');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
await fs.mkdir(out,{recursive:true});
const oldRoot=path.join(runtime,'ai/glm/v-b3a91c8205d002b5');
async function collect(dir,relative=''){
 const rows=[];
 for(const e of await fs.readdir(path.join(dir,relative),{withFileTypes:true})){
  const r=path.join(relative,e.name);
  if(e.isDirectory()){if(relative||['parts','anatomy-parts','compatibility'].includes(e.name))rows.push(...await collect(dir,r));}
  else rows.push({path:r.replaceAll('\\','/'),sha256:sha(await fs.readFile(path.join(dir,r)))});
 }
 return rows;
}
if(process.argv.includes('--capture-baseline')){
 const catalog=JSON.parse(await fs.readFile(path.join(runtime,'catalog.json'))),role=catalog.characters.find(c=>c.id==='glm');
 if(role.inputHash!=='b3a91c8205d002b501b69077df9e52169ec5e3887537f64090348c5a32776d2f')throw Error('Unexpected live baseline');
 const equality=[];
 for(const f of ['character.svg','mannequin.svg',...order.map(k=>'parts/'+k+'.svg'),'compatibility/manifest.json']){
  const a=await fs.readFile(path.join(work,f)),b=await fs.readFile(path.join(oldRoot,f));
  if(!a.equals(b))throw Error('Workspace differs from retained baseline: '+f);
  equality.push({path:f,sha256:sha(a),equalsRetainedRuntime:true});
 }
 await fs.writeFile(path.join(out,'baseline.json'),JSON.stringify({round:'R21',baselineInputHash:role.inputHash,catalogSha256:sha(await fs.readFile(path.join(runtime,'catalog.json'))),equality,files:await collect(work)},null,2)+'\n');
 console.log('GLM R20 workspace and retained runtime baseline verified.');process.exit(0);
}
const baseline=JSON.parse(await fs.readFile(path.join(out,'baseline.json')));
const before=await fs.readFile(path.join(oldRoot,'character.svg')),after=await fs.readFile(path.join(work,'character.svg'));
for(const [n,b] of [['before',before],['after',after]]){
 await fs.writeFile(path.join(out,n+'.svg'),b);
 await sharp(b).flatten({background:'#eeeaf2'}).png().toFile(path.join(out,n+'-1x.png'));
}
async function board(name,svgs,crop,scale){
 const w=(crop?.width||140)*scale,h=(crop?.height||226)*scale,panels=[];
 for(const [i,svg] of svgs.entries()){
  let img=sharp(Buffer.from(svg),{density:72*scale});
  if(crop)img=img.extract(Object.fromEntries(Object.entries(crop).map(([k,v])=>[k,v*scale])));
  panels.push({input:await img.png().toBuffer(),left:i*(w+12),top:28});
  panels.push({input:Buffer.from(`<svg width="${w}" height="24"><text x="8" y="17" font-family="Arial" font-size="12" fill="#403748">${i?'R21 author draft':'R20 retained baseline'}</text></svg>`),left:i*(w+12),top:0});
 }
 await sharp({create:{width:w*svgs.length+12*(svgs.length-1),height:h+36,channels:4,background:'#eeeaf2'}}).composite(panels).png().toFile(path.join(out,name));
}
if(!process.argv.includes('--verify-only')){
 await board('normal-size-before-after.png',[before,after],null,1);
 await board('hair-close-before-after.png',[before,after],{left:30,top:18,width:78,height:136},6);
}
const hairs=[];
for(const dir of [oldRoot,work])hairs.push(wrap((await Promise.all(['back-hair','front-hair'].map(async k=>namespace(strip(await fs.readFile(path.join(dir,'parts',k+'.svg'),'utf8')),'r21-isolated-'+k)))).join('')));
if(!process.argv.includes('--verify-only'))await board('hair-isolated-before-after.png',hairs,{left:30,top:18,width:78,height:136},6);
const files=await collect(work),was=new Map(baseline.files.map(f=>[f.path,f.sha256]));
const changed=files.filter(f=>was.get(f.path)!==f.sha256);
const standardChanged=changed.filter(f=>/^parts\/.*\.svg$/.test(f.path)).map(f=>f.path);
const protectedFiles=files.filter(f=>/^anatomy-parts\/|^parts\/(?!(?:back|front)-hair(?:\.|-3x\.))|^mannequin/.test(f.path)||(/^compatibility\/native-body-/.test(f.path)&&!/\/(?:parts\/(?:back|front)-hair|full-compatible)(?:\.svg|-3x\.png)$/.test(f.path)));
const protectedUnchanged=protectedFiles.every(f=>was.get(f.path)===f.sha256);
const manifest=JSON.parse(await fs.readFile(path.join(work,'compatibility/manifest.json')));
const contracts=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json')));
const compatibility=validateCompatibilityManifest(manifest,contracts);
const oldManifest=JSON.parse(await fs.readFile(path.join(oldRoot,'compatibility/manifest.json')));
const hairGeometry=[];
for(const key of ['back-hair','front-hair']){
 let a=await fs.readFile(path.join(oldRoot,'parts',key+'.svg'),'utf8'),b=await fs.readFile(path.join(work,'parts',key+'.svg'),'utf8');
 for(const [tag,value] of [['a',a],['b',b]]){
  let normalized=value;
  for(const m of value.matchAll(/data-component="(glm-r(?:15-rooted|21-broken)-fall-(?:(?:left|right)-(?:low|upper)|front-(?:left|right)))"/g))normalized=replaceComponent(normalized,m[1],'<g data-component="same-material-boundary"/>');
  if(tag==='a')a=normalized;else b=normalized;
 }
 hairGeometry.push({key,outsidePaintMarkupIdentical:a===b});
}
for(const f of files.filter(f=>/^(parts|anatomy-parts|compatibility)\/.*\.svg$/.test(f.path))){
 const svg=await fs.readFile(path.join(work,f.path),'utf8');assertSvgPathCommands(svg,f.path);
 const ids=[...svg.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]),defined=new Set(ids);
 if(defined.size!==ids.length)throw Error('Duplicate IDs: '+f.path);
 for(const r of svg.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!defined.has(r[1]))throw Error('Broken SVG reference: '+f.path);
}
const poseRows=[];
for(const [id,p] of Object.entries(manifest.poses)){
 const pieces=[];
 // Each native target receives the same long-fall material at its existing
 // registration; native target geometry and every non-hair layer stay exact.
 for(const k of order){const rel=p.layers[k];const f=rel?path.join(work,'compatibility',rel):path.join(work,'parts',k+'.svg');pieces.push(namespace(strip(await fs.readFile(f,'utf8')),'r21-'+id+'-'+k));}
 const svg=wrap(pieces.join(''));
 if(!process.argv.includes('--verify-only'))await sharp(Buffer.from(svg)).flatten({background:'#eeeaf2'}).png().toFile(path.join(out,id+'-1x.png'));
 poseRows.push({id,targetGeometryHash:p.targetGeometryHash,bindingUnchanged:JSON.stringify(p.binding)===JSON.stringify(oldManifest.poses[id].binding),nonHairPoseFilesUnchanged:protectedFiles.filter(f=>f.path.startsWith('compatibility/'+id+'/')).every(f=>was.get(f.path)===f.sha256)});
}
const result={round:'R21',noScore:true,baselineInputHash:baseline.baselineInputHash,standardChanged,hairGeometry,protectedUnchanged,compatibility,poses:poseRows,changedFiles:changed,catalogUnchanged:sha(await fs.readFile(path.join(runtime,'catalog.json')))===baseline.catalogSha256,characterSha256:sha(after),refreshCommand:'node workplace/LLM-show-fashion/tools/remake/refresh-ai-catalog.mjs glm'};
await fs.writeFile(path.join(out,'verification.json'),JSON.stringify(result,null,2)+'\n');
if(!protectedUnchanged||hairGeometry.some(p=>!p.outsidePaintMarkupIdentical)||!compatibility.valid||poseRows.length!==12||poseRows.some(p=>!p.bindingUnchanged)||!result.catalogUnchanged)throw Error('Protected input verification failed');
console.log(JSON.stringify({standardChanged,protectedUnchanged,compatibilityValid:compatibility.valid,poses:poseRows.length,catalogUnchanged:result.catalogUnchanged,characterSha256:result.characterSha256}));

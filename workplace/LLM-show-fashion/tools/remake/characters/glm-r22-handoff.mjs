// GLM R22 author proof, limited to the adopted R21 artwork and this role.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {replaceComponent} from '../../fashion-brushwork.mjs';
import {validateCompatibilityManifest} from '../pose-contracts.mjs';
const root=fileURLToPath(new URL('../../..',import.meta.url)),work=path.join(root,'ai-workspace/workspace/glm'),runtime=path.join(root,'ai-workspace/runtime');
const out=path.join(root,'results/R22/glm/author');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const baseline=JSON.parse(await fs.readFile(path.join(out,'baseline.json')));
const frozenCatalog=JSON.parse(await fs.readFile(path.join(runtime,'review-rounds/round-81/catalog.json')));
const oldRole=frozenCatalog.characters.find(c=>c.id==='glm');
const oldRoot=path.dirname(path.join(runtime,oldRole.full.slice(1)));
if(oldRole.inputHash!==baseline.baselineInputHash)throw Error('R21 adopted baseline changed');
async function collect(rel=''){
 const rows=[];
 for(const d of await fs.readdir(path.join(work,rel),{withFileTypes:true})){
  const p=rel+d.name;
  if(d.isDirectory()){if(rel||['parts','anatomy-parts','compatibility'].includes(d.name))rows.push(...await collect(p+'/'));}
  else rows.push({path:p,sha256:sha(await fs.readFile(path.join(work,p)))});
 }
 return rows;
}
const files=await collect(),was=new Map(baseline.files.map(f=>[f.path,f.sha256]));
const changedFiles=files.filter(f=>was.get(f.path)!==f.sha256);
const protectedRows=files.filter(f=>/^anatomy-parts\/|^mannequin|^parts\/(?!top(?:\.|-3x\.))/.test(f.path)||(/^compatibility\/native-body-/.test(f.path)&&!/\/(?:parts\/top|full-compatible|top-book-interface)(?:\.svg|-3x\.png)$/.test(f.path)));
const manifest=JSON.parse(await fs.readFile(path.join(work,'compatibility/manifest.json'))),oldManifest=oldRole.compatibility;
const contracts=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json')));
const compatible=validateCompatibilityManifest(manifest,contracts);
const poses=Object.entries(manifest.poses).map(([id,p])=>({id,targetGeometryUnchanged:p.targetGeometryHash===oldManifest.poses[id].targetGeometryHash,bindingUnchanged:JSON.stringify(p.binding)===JSON.stringify(oldManifest.poses[id].binding),nonTopFilesUnchanged:protectedRows.filter(f=>f.path.startsWith('compatibility/'+id+'/')).every(f=>was.get(f.path)===f.sha256)}));
let beforeTop=await fs.readFile(path.join(oldRoot,'parts/top.svg'),'utf8'),afterTop=await fs.readFile(path.join(work,'parts/top.svg'),'utf8');
const cleanBefore=replaceComponent(replaceComponent(beforeTop,'glm-remake-original-waist-fitted-corset','<g data-component="front-waist"/>'),'glm-remake-short-ruffled-collar','<g data-component="front-collar"/>');
const cleanAfter=replaceComponent(replaceComponent(afterTop,'glm-r22-front-buttoned-waist','<g data-component="front-waist"/>'),'glm-r22-front-clavicle-flounce','<g data-component="front-collar"/>');
const contour=(svg,start)=>[...svg.matchAll(/\bd="([^"]+)"/g)].find(m=>m[1].startsWith(start))?.[1];
const liveCatalog=JSON.parse(await fs.readFile(path.join(runtime,'catalog.json')));
const evidence={round:'R22',baselineInputHash:baseline.baselineInputHash,changedStandardLayers:changedFiles.filter(f=>/^parts\/.*\.svg$/.test(f.path)).map(f=>f.path),protectedFilesUnchanged:protectedRows.every(f=>was.get(f.path)===f.sha256),topOutsideChangedComponentsIdentical:cleanBefore===cleanAfter,waistOuterContourUnchanged:contour(beforeTop,'M60.3 83.8')===contour(afterTop,'M60.3 83.8'),neckOpeningUnchanged:contour(beforeTop,'M66.6 53.2')===contour(afterTop,'M66.6 53.2'),compatible,poses,catalogUnchanged:sha(await fs.readFile(path.join(runtime,'catalog.json')))===baseline.catalogSha256,R21ReportUnchanged:sha(await fs.readFile(path.join(root,'results/R21/glm/review.json')))===baseline.reportSha256,R21FeedbackUnchanged:sha(await fs.readFile(path.join(root,'results/R21/glm/feedback.md')))===baseline.feedbackSha256,changedFiles,characterSha256:sha(await fs.readFile(path.join(work,'character.svg'))),refreshCommand:'node workplace/LLM-show-fashion/tools/remake/refresh-ai-catalog.mjs glm'};
evidence.catalogGlmInputUnchanged=liveCatalog.characters.find(c=>c.id==='glm').inputHash===baseline.baselineInputHash;
await fs.writeFile(path.join(out,'verification.json'),JSON.stringify(evidence,null,2)+'\n');
if(!evidence.protectedFilesUnchanged||!evidence.topOutsideChangedComponentsIdentical||!evidence.waistOuterContourUnchanged||!evidence.neckOpeningUnchanged||!compatible.valid||poses.length!==12||poses.some(p=>!p.bindingUnchanged||!p.targetGeometryUnchanged||!p.nonTopFilesUnchanged)||!evidence.catalogGlmInputUnchanged||!evidence.R21ReportUnchanged||!evidence.R21FeedbackUnchanged)throw Error('GLM R22 preservation differs from adopted R21');
async function pair(name,svgs,crop=null,scale=1){
 const w=(crop?.width||140)*scale,h=(crop?.height||226)*scale,parts=[];
 for(const [i,svg] of svgs.entries()){
  let img=sharp(Buffer.from(svg),{density:72*scale});
  if(crop)img=img.extract(Object.fromEntries(Object.entries(crop).map(([k,v])=>[k,v*scale])));
  parts.push({input:await img.png().toBuffer(),left:i*(w+12),top:25});
  parts.push({input:Buffer.from(`<svg width="${w}" height="23"><text x="7" y="16" font-family="Arial" font-size="12" fill="#403748">${i?'R22 author':'R21 adopted'}</text></svg>`),left:i*(w+12),top:0});
 }
 await sharp({create:{width:w*svgs.length+(svgs.length-1)*12,height:h+33,channels:4,background:'#eeeaf2'}}).composite(parts).png().toFile(path.join(out,name));
}
if(!process.argv.includes('--integrity-only')){
 const a=await fs.readFile(path.join(oldRoot,'character.svg')),b=await fs.readFile(path.join(work,'character.svg'));
 await fs.writeFile(path.join(out,'after.svg'),b);
 await sharp(b).png().toFile(path.join(out,'after-1x.png'));
 await pair('normal-size-before-after.png',[a,b]);
 await pair('front-dress-close-before-after.png',[a,b],{left:39,top:48,width:59,height:67},6);
 await pair('top-isolated-before-after.png',[beforeTop,afterTop],{left:35,top:48,width:67,height:68},6);
 const montage=[];
 for(const [i,p] of poses.entries()){
  const x=(i%4)*152,y=Math.floor(i/4)*252;
  montage.push({input:await sharp(path.join(work,'compatibility',p.id,'full-compatible-3x.png')).resize(140,226).png().toBuffer(),left:x,top:y+22});
  montage.push({input:Buffer.from(`<svg width="140" height="20"><text x="6" y="15" font-family="Arial" font-size="12" fill="#403748">${p.id}</text></svg>`),left:x,top:y});
 }
 await sharp({create:{width:608,height:756,channels:4,background:'#eeeaf2'}}).composite(montage).png().toFile(path.join(out,'twelve-poses-1x.png'));
}
console.log(JSON.stringify({changedStandardLayers:evidence.changedStandardLayers,protectedFilesUnchanged:evidence.protectedFilesUnchanged,topOutsideChangedComponentsIdentical:evidence.topOutsideChangedComponentsIdentical,compatiblePoses:poses.length,catalogUnchanged:evidence.catalogUnchanged,characterSha256:evidence.characterSha256}));

// GLM R23 author proof, limited to the adopted R22 artwork and this role.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {replaceComponent} from '../../fashion-brushwork.mjs';
import {validateCompatibilityManifest} from '../pose-contracts.mjs';
import {order,namespace,strip,wrap} from '../../fashion-character.mjs';
const root=fileURLToPath(new URL('../../..',import.meta.url)),work=path.join(root,'ai-workspace/workspace/glm'),runtime=path.join(root,'ai-workspace/runtime');
const out=path.join(root,'results/R23/glm/author');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const baseline=JSON.parse(await fs.readFile(path.join(out,'baseline.json')));
const frozenCatalog=JSON.parse(await fs.readFile(path.join(runtime,'review-rounds/round-82/catalog.json')));
const oldRole=frozenCatalog.characters.find(c=>c.id==='glm');
const oldRoot=path.dirname(path.join(runtime,oldRole.full.slice(1)));
if(oldRole.inputHash!==baseline.baselineInputHash)throw Error('R22 adopted baseline changed');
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
const cleanBefore=replaceComponent(beforeTop,'glm-remake-shoulder-seam-lace','<g data-component="shoulder-chest-frill"/>');
const cleanAfter=replaceComponent(afterTop,'glm-remake-r23-chest-frill-registration','<g data-component="shoulder-chest-frill"/>');
const contour=(svg,start)=>[...svg.matchAll(/\bd="([^"]+)"/g)].find(m=>m[1].startsWith(start))?.[1];
const liveCatalog=JSON.parse(await fs.readFile(path.join(runtime,'catalog.json')));
const evidence={round:'R23',baselineInputHash:baseline.baselineInputHash,changedStandardLayers:changedFiles.filter(f=>/^parts\/.*\.svg$/.test(f.path)).map(f=>f.path),protectedFilesUnchanged:protectedRows.every(f=>was.get(f.path)===f.sha256),topOutsideChangedComponentsIdentical:cleanBefore===cleanAfter,waistOuterContourUnchanged:contour(beforeTop,'M60.3 83.8')===contour(afterTop,'M60.3 83.8'),neckOpeningUnchanged:contour(beforeTop,'M66.6 53.2')===contour(afterTop,'M66.6 53.2'),compatible,poses,catalogUnchanged:sha(await fs.readFile(path.join(runtime,'catalog.json')))===baseline.catalogSha256,R22ReportUnchanged:sha(await fs.readFile(path.join(root,'results/R22/glm/review.json')))===baseline.reportSha256,R22FeedbackUnchanged:sha(await fs.readFile(path.join(root,'results/R22/glm/feedback.md')))===baseline.feedbackSha256,changedFiles,characterSha256:sha(await fs.readFile(path.join(work,'character.svg'))),refreshCommand:'node workplace/LLM-show-fashion/tools/remake/refresh-ai-catalog.mjs glm'};
evidence.catalogGlmInputUnchanged=liveCatalog.characters.find(c=>c.id==='glm').inputHash===baseline.baselineInputHash;
await fs.writeFile(path.join(out,'verification.json'),JSON.stringify(evidence,null,2)+'\n');
if(!evidence.protectedFilesUnchanged||!evidence.topOutsideChangedComponentsIdentical||!evidence.waistOuterContourUnchanged||!evidence.neckOpeningUnchanged||!compatible.valid||poses.length!==12||poses.some(p=>!p.bindingUnchanged||!p.targetGeometryUnchanged||!p.nonTopFilesUnchanged)||!evidence.catalogGlmInputUnchanged||!evidence.R22ReportUnchanged||!evidence.R22FeedbackUnchanged)throw Error('GLM R23 preservation differs from adopted R22');
async function pair(name,svgs,crop=null,scale=1){
 const w=(crop?.width||140)*scale,h=(crop?.height||226)*scale,parts=[];
 for(const [i,svg] of svgs.entries()){
  let img=sharp(Buffer.from(svg),{density:72*scale});
  if(crop)img=img.extract(Object.fromEntries(Object.entries(crop).map(([k,v])=>[k,v*scale])));
  parts.push({input:await img.png().toBuffer(),left:i*(w+12),top:25});
  parts.push({input:Buffer.from(`<svg width="${w}" height="23"><text x="7" y="16" font-family="Arial" font-size="12" fill="#403748">${i?'R23 author':'R22 adopted'}</text></svg>`),left:i*(w+12),top:0});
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
 const withoutBookHair=[];
 for(const dir of [oldRoot,work]){
  const layers=[];
  for(const key of order.filter(k=>!['back-hair','front-hair','headwear','prop'].includes(k)))layers.push(namespace(strip(await fs.readFile(path.join(dir,'parts',key+'.svg'),'utf8')),'r23-open-chest-'+key));
  withoutBookHair.push(wrap(layers.join('')));
 }
 await pair('without-book-hair-before-after.png',withoutBookHair,{left:35,top:48,width:67,height:68},6);
 // Reuse the signed R22 cases verbatim. This is fixed regression evidence,
 // never a new sample or a score. Original native selections stay intact.
 const review=JSON.parse(await fs.readFile(path.join(root,'results/R22/glm/review.json')));
 frozenCatalog.reviewSession=JSON.parse(await fs.readFile(path.join(runtime,'review-rounds/round-82/session.json')));
 const {visualLayers}=await import(pathToFileURL(path.join(runtime,'review-rounds/round-82/review-model.mjs')));
 const prefix='/__glm_r23_work__/';
 const mapped=m=>Object.fromEntries(Object.entries(m||{}).map(([key,rel])=>[key,prefix+'compatibility/'+rel]));
 const current={...oldRole,layers:Object.fromEntries(order.map(key=>[key,prefix+'parts/'+key+'.svg'])),compatibility:{...oldRole.compatibility,poses:Object.fromEntries(Object.entries(manifest.poses).map(([id,p])=>[id,{...p,layers:mapped(p.layers),anatomy:mapped(p.anatomy)}]))}};
 const ledgers=[];
 async function compose(selection,role){
  const paint=[],sources=[];
  for(const [i,e] of visualLayers(frozenCatalog,selection,role).entries()){
   const file=e.src.startsWith(prefix)?path.join(work,e.src.slice(prefix.length)):path.join(runtime,e.src.slice(1));
   const bytes=await fs.readFile(file),inner=namespace(strip(bytes.toString()),'glm-r23-fixed-'+i);
   paint.push(e.transform?`<g transform="${e.transform}">${inner}</g>`:inner);
   sources.push({key:e.key,ai:e.ai===true,src:e.src,transform:e.transform||null,sha256:sha(bytes)});
  }
  return {svg:wrap(paint.join('')),sources};
 }
 for(const item of review.cases.filter(c=>['M1','M2'].includes(c.label))){
  const native=await compose(item.originalNative,oldRole),before=await compose(item.mixed,oldRole),after=await compose(item.mixed,current);
  const name='fixed-R22-'+item.label;
  await sharp(Buffer.from(native.svg)).flatten({background:'#eeeaf2'}).png().toFile(path.join(out,name+'-native-1x.png'));
  await sharp(Buffer.from(native.svg),{density:432}).extract({left:35*6,top:48*6,width:67*6,height:68*6}).flatten({background:'#eeeaf2'}).png().toFile(path.join(out,name+'-native-6x.png'));
  await pair(name+'-before-after-1x.png',[before.svg,after.svg]);
  await pair(name+'-before-after-6x.png',[before.svg,after.svg],{left:35,top:48,width:67,height:68},6);
  ledgers.push({label:item.label,caseId:item.caseId,selection:item.mixed,native:native.sources,before:before.sources,after:after.sources,unselectedNativeUnchanged:before.sources.filter(e=>!e.ai).every(e=>after.sources.some(a=>!a.ai&&e.key===a.key&&e.src===a.src&&e.transform===a.transform&&e.sha256===a.sha256))});
 }
 await fs.writeFile(path.join(out,'fixed-R22-case-ledger.json'),JSON.stringify({sourceRound:82,newSample:false,cases:ledgers},null,2)+'\n');
 const montage=[];
 for(const [i,p] of poses.entries()){
  const x=(i%4)*152,y=Math.floor(i/4)*252;
  montage.push({input:await sharp(path.join(work,'compatibility',p.id,'full-compatible-3x.png')).resize(140,226).png().toBuffer(),left:x,top:y+22});
  montage.push({input:Buffer.from(`<svg width="140" height="20"><text x="6" y="15" font-family="Arial" font-size="12" fill="#403748">${p.id}</text></svg>`),left:x,top:y});
 }
 await sharp({create:{width:608,height:756,channels:4,background:'#eeeaf2'}}).composite(montage).png().toFile(path.join(out,'twelve-poses-1x.png'));
}
console.log(JSON.stringify({changedStandardLayers:evidence.changedStandardLayers,protectedFilesUnchanged:evidence.protectedFilesUnchanged,topOutsideChangedComponentsIdentical:evidence.topOutsideChangedComponentsIdentical,compatiblePoses:poses.length,catalogUnchanged:evidence.catalogUnchanged,characterSha256:evidence.characterSha256}));

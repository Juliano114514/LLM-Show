// Role-local R25 artwork proof. No sample, score, catalog or historical writes.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {order,namespace,strip,wrap} from '../../fashion-character.mjs';
import {replaceComponent} from '../../fashion-brushwork.mjs';
import {validateCompatibilityManifest} from '../pose-contracts.mjs';
const root=fileURLToPath(new URL('../../..',import.meta.url)),project=path.resolve(root,'../..');
const work=path.join(root,'ai-workspace/workspace/glm'),runtime=path.join(root,'ai-workspace/runtime'),out=path.join(root,'results/R25/glm/author');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const baseline=JSON.parse(await fs.readFile(path.join(out,'baseline.json')));
const oldRoot=path.join(runtime,'ai/glm/v-'+baseline.baselineInputHash.slice(0,16));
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
const protectedFiles=files.filter(f=>/^anatomy-parts\/|^mannequin|^parts\/(?!bottom(?:\.|-3x\.))/.test(f.path)||(/^compatibility\/native-body-/.test(f.path)&&!/\/(?:parts\/bottom|full-compatible)(?:\.svg|-3x\.png)$/.test(f.path)));
const manifest=JSON.parse(await fs.readFile(path.join(work,'compatibility/manifest.json'))),oldManifest=JSON.parse(await fs.readFile(path.join(oldRoot,'compatibility/manifest.json')));
const contracts=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json')));
const compatibility=validateCompatibilityManifest(manifest,contracts);
const poses=await Promise.all(Object.entries(manifest.poses).map(async([id,p])=>{
 const oldBottom=await fs.readFile(path.join(oldRoot,'compatibility',p.layers.bottom),'utf8'),newBottom=await fs.readFile(path.join(work,'compatibility',p.layers.bottom),'utf8');
 return {id,targetGeometryUnchanged:p.targetGeometryHash===oldManifest.poses[id].targetGeometryHash,bindingUnchanged:JSON.stringify(p.binding)===JSON.stringify(oldManifest.poses[id].binding),nonBottomFilesUnchanged:protectedFiles.filter(f=>f.path.startsWith('compatibility/'+id+'/')).every(f=>was.get(f.path)===f.sha256),bottomOutsideDrapeIdentical:replaceComponent(oldBottom,'glm-r24-wide-side-drape','<g data-component="side-drape"/>')===replaceComponent(newBottom,'glm-r25-thin-side-drape','<g data-component="side-drape"/>')};
}));
const beforeBottom=await fs.readFile(path.join(oldRoot,'parts/bottom.svg'),'utf8'),afterBottom=await fs.readFile(path.join(work,'parts/bottom.svg'),'utf8');
const normalizedBefore=replaceComponent(beforeBottom,'glm-r24-wide-side-drape','<g data-component="side-drape"/>');
const normalizedAfter=replaceComponent(afterBottom,'glm-r25-thin-side-drape','<g data-component="side-drape"/>');
async function compose(dir,pose=null,withoutBottom=false){
 const m=pose?(dir===work?manifest:oldManifest).poses[pose]:null,paint=[];
 for(const key of order){
  if(withoutBottom&&key==='bottom')continue;
  const file=m?path.join(dir,'compatibility',m.layers[key]):path.join(dir,'parts',key+'.svg');
  paint.push(namespace(strip(await fs.readFile(file,'utf8')),'glm-r25-proof-'+key));
 }
 return wrap(paint.join(''));
}
const beforeOff=await compose(oldRoot,null,true),afterOff=await compose(work,null,true);
const live=JSON.parse(await fs.readFile(path.join(runtime,'catalog.json')));
const verification={round:'R25',internalRound:85,baselineInputHash:baseline.baselineInputHash,changedStandardLayers:changedFiles.filter(f=>/^parts\/.*\.svg$/.test(f.path)).map(f=>f.path),protectedFilesUnchanged:protectedFiles.every(f=>was.get(f.path)===f.sha256),bottomOutsideDrapeIdentical:normalizedBefore===normalizedAfter,bottomOffCompositionIdentical:beforeOff===afterOff,compatibility,poses,catalogUnchanged:sha(await fs.readFile(path.join(runtime,'catalog.json')))===baseline.catalogSha256,catalogGlmInputUnchanged:live.characters.find(c=>c.id==='glm').inputHash===baseline.baselineInputHash,R24ReportUnchanged:sha(await fs.readFile(path.join(root,'results/R24/glm/review.json')))===baseline.reportSha256,R24FeedbackUnchanged:sha(await fs.readFile(path.join(root,'results/R24/glm/feedback.md')))===baseline.feedbackSha256,characterSha256:sha(await fs.readFile(path.join(work,'character.svg'))),changedFiles,refreshCommand:'node workplace/LLM-show-fashion/tools/remake/refresh-ai-catalog.mjs glm'};
await fs.writeFile(path.join(out,'verification.json'),JSON.stringify(verification,null,2)+'\n');
if(!verification.protectedFilesUnchanged||!verification.bottomOutsideDrapeIdentical||!verification.bottomOffCompositionIdentical||!compatibility.valid||poses.length!==12||poses.some(p=>!p.targetGeometryUnchanged||!p.bindingUnchanged||!p.nonBottomFilesUnchanged||!p.bottomOutsideDrapeIdentical)||!verification.catalogGlmInputUnchanged||!verification.R24ReportUnchanged||!verification.R24FeedbackUnchanged)throw Error('R25 drape preservation differs from adopted R24');
async function pair(name,svgs,crop=null,scale=1){
 const w=(crop?.width||140)*scale,h=(crop?.height||226)*scale,parts=[];
 for(const [i,svg] of svgs.entries()){
  let img=sharp(Buffer.from(svg),{density:72*scale});
  if(crop)img=img.extract(Object.fromEntries(Object.entries(crop).map(([k,v])=>[k,v*scale])));
  parts.push({input:await img.png().toBuffer(),left:i*(w+12),top:25});
  parts.push({input:Buffer.from(`<svg width="${w}" height="23"><text x="7" y="16" font-family="Arial" font-size="12" fill="#403748">${i?'R25 author':'R24 adopted'}</text></svg>`),left:i*(w+12),top:0});
 }
 await sharp({create:{width:w*svgs.length+(svgs.length-1)*12,height:h+33,channels:4,background:'#eeeaf2'}}).composite(parts).png().toFile(path.join(out,name));
}
if(!process.argv.includes('--integrity-only')){
 const before=await fs.readFile(path.join(oldRoot,'character.svg')),after=await fs.readFile(path.join(work,'character.svg'));
 await fs.writeFile(path.join(out,'after.svg'),after);
 await sharp(after).png().toFile(path.join(out,'after-1x.png'));
 await pair('normal-size-before-after.png',[before,after]);
 await pair('side-drape-before-after-6x.png',[before,after],{left:73,top:103,width:45,height:82},6);
 await pair('bottom-isolated-before-after-1x.png',[beforeBottom,afterBottom]);
 await pair('bottom-isolated-before-after-6x.png',[beforeBottom,afterBottom],{left:73,top:103,width:45,height:82},6);
 await sharp(Buffer.from(afterOff)).flatten({background:'#eeeaf2'}).png().toFile(path.join(out,'without-bottom-1x.png'));
 for(const id of ['native-body-1','native-body-6']){
  const a=await compose(oldRoot,id),b=await compose(work,id);
  await pair(id+'-before-after-1x.png',[a,b]);
  await pair(id+'-before-after-6x.png',[a,b],{left:73,top:103,width:45,height:82},6);
 }
 const montage=[];
 for(const [i,p] of poses.entries()){
  const x=(i%4)*152,y=Math.floor(i/4)*252;
  montage.push({input:await sharp(path.join(work,'compatibility',p.id,'full-compatible-3x.png')).resize(140,226).png().toBuffer(),left:x,top:y+22});
  montage.push({input:Buffer.from(`<svg width="140" height="20"><text x="6" y="15" font-family="Arial" font-size="12" fill="#403748">${p.id}</text></svg>`),left:x,top:y});
 }
 await sharp({create:{width:608,height:756,channels:4,background:'#eeeaf2'}}).composite(montage).png().toFile(path.join(out,'twelve-poses-1x.png'));
}
const nativeSources=[
 {id:'1017290-421',file:path.join(root,'ai-workspace/workspace/research/official-female-catalog/extracted/1017290-421.swf/frames/1.svg'),crop:{left:65,top:90,width:60,height:88},use:'Actual long cloth light/shadow and loaded broad planes; no new native geometry transplanted.'},
 {id:'1018139-421',file:path.join(project,'qq-show-fashion/fashion/extracted/1018139-421.swf/frames/1.svg'),crop:{left:37,top:90,width:64,height:66},use:'Actual overlapping skirt folds/returned edges and cloth thickness; material comparison only.'},
];
for(const n of nativeSources){
 const b=await fs.readFile(n.file);n.sha256=sha(b);n.file=path.relative(project,n.file).replaceAll('\\','/');
 if(!process.argv.includes('--integrity-only')){
  await sharp(b).flatten({background:'#eeeaf2'}).png().toFile(path.join(out,'native-'+n.id+'-1x.png'));
  await sharp(b,{density:432}).extract(Object.fromEntries(Object.entries(n.crop).map(([k,v])=>[k,v*6]))).flatten({background:'#eeeaf2'}).png().toFile(path.join(out,'native-'+n.id+'-6x.png'));
 }
}
await fs.writeFile(path.join(out,'native-sources.json'),JSON.stringify(nativeSources,null,2)+'\n');
const tools=['glm.mjs','glm-compatibility.mjs','glm-r25-side-drape.mjs','glm-r25-handoff.mjs'];
await fs.writeFile(path.join(out,'changed-files.json'),JSON.stringify({workspace:changedFiles,tools:await Promise.all(tools.map(async name=>({path:'tools/remake/characters/'+name,sha256:sha(await fs.readFile(path.join(root,'tools/remake/characters',name)))})))},null,2)+'\n');
console.log(JSON.stringify({changedStandardLayers:verification.changedStandardLayers,protectedFilesUnchanged:verification.protectedFilesUnchanged,bottomOutsideDrapeIdentical:verification.bottomOutsideDrapeIdentical,bottomOffCompositionIdentical:verification.bottomOffCompositionIdentical,compatiblePoses:poses.length,characterSha256:verification.characterSha256}));

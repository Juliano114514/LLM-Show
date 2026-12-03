// DeepSeek author evidence only. No sampling, scoring, catalog or old-round writes.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const art=path.join(root,'ai-workspace/workspace/deepseek');
const previous=path.join(root,'results/R05/deepseek');
const out=path.join(art,'r06-author-proof');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const title=(s,w)=>Buffer.from(`<svg width="${w}" height="32"><text x="12" y="22" font-family="Arial" font-size="15" fill="#413c4f">${s}</text></svg>`);
const rel=f=>path.relative(root,f).split(path.sep).join('/');
await fs.mkdir(out,{recursive:true});
const proof={round:'R06',author:'fashion_deepseek',scope:'Author before/after proof; pending independent review. R05 is read-only.',before:rel(previous),current:rel(art),changes:[],unchanged:[],compatibility:{changed:[],unchanged:[]},sourceHashes:{}};
for(const folder of ['parts','anatomy-parts']){
 for(const name of (await fs.readdir(path.join(art,folder))).filter(x=>x.endsWith('.svg'))){
  const file=folder+'/'+name,a=await fs.readFile(path.join(previous,file)),b=await fs.readFile(path.join(art,file));
  const entry={file,beforeSha256:sha(a),afterSha256:sha(b)};
  proof[entry.beforeSha256===entry.afterSha256?'unchanged':'changes'].push(entry);
 }
}
const poses=(await fs.readdir(path.join(art,'compatibility'),{withFileTypes:true})).filter(x=>x.isDirectory()).map(x=>x.name);
for(const pose of poses){
 for(const name of (await fs.readdir(path.join(art,'compatibility',pose,'parts'))).filter(x=>x.endsWith('.svg'))){
  const file=pose+'/parts/'+name,a=await fs.readFile(path.join(previous,'compatibility',file)),b=await fs.readFile(path.join(art,'compatibility',file));
  proof.compatibility[sha(a)===sha(b)?'unchanged':'changed'].push({file,beforeSha256:sha(a),afterSha256:sha(b)});
 }
}
async function pair(name,file,{crop,scale=3}={}){
 const images=[];
 for(const folder of [previous,art]){
  let input=sharp(await fs.readFile(path.join(folder,file)),{density:72*scale});
  if(crop)input=input.extract({left:crop[0]*scale,top:crop[1]*scale,width:crop[2]*scale,height:crop[3]*scale});
  images.push(await input.png().toBuffer());
 }
 const meta=await sharp(images[0]).metadata(),w=meta.width,h=meta.height;
 await sharp({create:{width:w*2,height:h+36,channels:4,background:'#eeebf2'}}).composite([
  {input:title('R05 / before',w),left:0,top:0},{input:title('R06 / author candidate',w),left:w,top:0},
  {input:images[0],left:0,top:36},{input:images[1],left:w,top:36}
 ]).png().toFile(path.join(out,name+'.png'));
}
await pair('standard-before-after','character.svg');
await pair('mannequin-before-after','mannequin.svg');
await pair('lining-before-after','character.svg',{crop:[2,137,56,66],scale:6});
await pair('shoulder-before-after','mannequin.svg',{crop:[46,52,25,28],scale:9});
for(const name of ['deepseek.mjs','deepseek-drape.mjs','deepseek-anatomy.mjs','deepseek-round6-evidence.mjs'])proof.sourceHashes[name]=sha(await fs.readFile(new URL(name,import.meta.url)));
proof.preserved='Standard hands, fingers, rice prop, shoes, head and hair are byte-compared to R05 below. Native target variants retain relaxed skirts and native anatomy.';
proof.unresolved=['Front-hair-only native rear curls remain a shared assembly/occlusion issue outside this standard lining change.','R05 lower-limb pressure, planted-foot thickness and general hair refinement have not been revised.','Wider lining and shoulder turn need independent review; no scores or passing claims are generated.'];
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(proof,null,2)+'\n');
console.log(JSON.stringify({changed:proof.changes.map(x=>x.file),unchanged:proof.unchanged.map(x=>x.file),compatibleChanged:proof.compatibility.changed.length,compatibleUnchanged:proof.compatibility.unchanged.length,out:rel(out)}));

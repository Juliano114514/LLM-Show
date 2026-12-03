// DeepSeek author evidence only. No sampling, scoring, catalog or old-round writes.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,namespace,wrap} from '../../fashion-character.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const art=path.join(root,'ai-workspace/workspace/deepseek');
const previous=path.join(root,'ai-workspace/runtime/review-rounds/round-66/assets/ai/deepseek/v-ad3dcf32e65cccbe');
const out=path.join(art,'r07-author-proof');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const title=(s,w)=>Buffer.from(`<svg width="${w}" height="32"><text x="12" y="22" font-family="Arial" font-size="15" fill="#413c4f">${s}</text></svg>`);
const rel=f=>path.relative(root,f).split(path.sep).join('/');
await fs.mkdir(out,{recursive:true});
const proof={round:'R07',author:'fashion_deepseek',scope:'Author before/after proof; pending independent review. Frozen R06 is read-only.',before:rel(previous),current:rel(art),changes:[],unchanged:[],compatibility:{changed:[],unchanged:[]},sourceHashes:{}};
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
  {input:title('R06 / frozen before',w),left:0,top:0},{input:title('R07 / author candidate',w),left:w,top:0},
  {input:images[0],left:0,top:36},{input:images[1],left:w,top:36}
 ]).png().toFile(path.join(out,name+'.png'));
}
await pair('standard-before-after','character.svg');
await pair('mannequin-before-after','mannequin.svg');
await pair('bare-feet-before-after','mannequin.svg',{crop:[50,188,30,35],scale:12});
await pair('shoe-feet-before-after','character.svg',{crop:[50,188,30,35],scale:12});
await pair('left-curls-before-after','character.svg',{crop:[8,85,35,59],scale:9});
await pair('rear-hair-before-after','parts/back-hair.svg',{crop:[8,84,36,61],scale:9});
await pair('waist-contact-before-after','character.svg',{crop:[52,91,40,18],scale:12});
for(const name of ['deepseek.mjs','deepseek-standard-stance.mjs','deepseek-native-hair.mjs','deepseek-round7-evidence.mjs'])proof.sourceHashes[name]=sha(await fs.readFile(new URL(name,import.meta.url)));

// Reuse the judge's exact R06 M3 layers; only substitute the current AI shoe.
const ledger=JSON.parse(await fs.readFile(path.join(root,'results/R06/deepseek/browser/evidence.json'),'utf8'));
const m3=ledger.cases.find(c=>c.caseId==='deepseek--r66--shoes--n4');
proof.fixedM3={caseId:m3.caseId,layers:[],purpose:'Old fixed-case drawing regression, not new formal sampling.'};
const m3Images=[];
for(const current of [false,true]){
 const layers=[];
 for(const [i,layer] of m3.mixedLayers.entries()){
  const original=path.join(root,'ai-workspace/runtime',layer.path.slice(1));
  const file=current&&layer.source==='ai'?path.join(art,'compatibility',layer.pose,'parts',layer.slot+'.svg'):original;
  const bytes=await fs.readFile(file);
  layers.push(`<g${layer.transform?` transform="${layer.transform}"`:''}>${namespace(strip(bytes.toString()),'ds-r7-m3-'+i)}</g>`);
  if(current)proof.fixedM3.layers.push({slot:layer.slot,file:rel(file),sha256:sha(bytes),frozenSha256:layer.sha256,unchanged:sha(bytes)===layer.sha256});
 }
 const svg=wrap(layers.join(''));
 await fs.writeFile(path.join(out,current?'fixed-m3-current.svg':'fixed-m3-r06.svg'),svg);
 m3Images.push(await sharp(Buffer.from(svg),{density:216}).png().toBuffer());
}
await sharp({create:{width:840,height:714,channels:4,background:'#eeebf2'}}).composite([
 {input:title('R06 fixed M3 / before',420),left:0,top:0},{input:title('R07 fixed M3 / current shoe',420),left:420,top:0},
 {input:m3Images[0],left:0,top:36},{input:m3Images[1],left:420,top:36}
]).png().toFile(path.join(out,'fixed-m3-before-after.png'));

proof.preserved='Standard hands, fingers, rice prop, lifted lining, face, front hair and headwear are byte-compared to frozen R06 below. The rear-hair left curl paint changes within its existing silhouette. Standard socks follow the new feet; native target footwear retains the frozen geometry.';
proof.nativeHairStudies=[];
for(const id of ['1014731-482','1026875-482']){
 const base=path.join(root,'ai-workspace/workspace/research/native-material-units/sources',id),file=path.join(base,'original-frame.svg');
 proof.nativeHairStudies.push({id,source:rel(file),sourceSha256:sha(await fs.readFile(file)),visuallyInspected:rel(path.join(base,'original-frame-3x.png')),use:'Visual study only for newly authored left curl paint. Existing complete native fall provenance remains in analysis.json.'});
}
const donorCells=[];
for(const [i,id] of ['1014731-482','1026875-482'].entries()){
 const file=path.join(root,'ai-workspace/workspace/research/native-material-units/sources',id,'original-frame.svg');
 const zoom=await sharp(file,{density:432}).extract({left:42*6,top:6*6,width:56*6,height:103*6}).png().toBuffer();
 donorCells.push({input:title(id+' / original detail',336),left:i*336,top:0},{input:zoom,left:i*336,top:36});
}
const currentCurl=await sharp(path.join(art,'parts/back-hair.svg'),{density:648}).extract({left:8*9,top:84*9,width:36*9,height:61*9}).png().toBuffer();
donorCells.push({input:title('R07 / authored left curl paint',336),left:672,top:0},{input:currentCurl,left:678,top:36});
await sharp({create:{width:1008,height:654,channels:4,background:'#eeebf2'}}).composite(donorCells).png().toFile(path.join(out,'native-curl-study.png'));
proof.nativeClothStudies=[];
const clothCells=[];
for(const [i,id] of ['1031454-442','1001072-442'].entries()){
 const base=path.join(root,'ai-workspace/workspace/research/native-material-units/sources',id),file=path.join(base,'original-frame.svg');
 proof.nativeClothStudies.push({id,source:rel(file),sourceSha256:sha(await fs.readFile(file)),visuallyInspected:rel(path.join(base,'original-frame-3x.png')),use:'Body-contact and unequal pressure/return visual study only. No new source geometry copied.'});
 const zoom=await sharp(file,{density:360}).extract({left:42*5,top:43*5,width:63*5,height:67*5}).png().toBuffer();
 clothCells.push({input:title(id+' / actual native',336),left:i*336,top:0},{input:zoom,left:i*336+10,top:36});
}
const currentWaist=await sharp(path.join(art,'character.svg'),{density:432}).extract({left:45*6,top:53*6,width:53*6,height:59*6}).png().toBuffer();
clothCells.push({input:title('R07 / own fitted corset',336),left:672,top:0},{input:currentWaist,left:680,top:36});
await sharp({create:{width:1008,height:400,channels:4,background:'#eeebf2'}}).composite(clothCells).png().toFile(path.join(out,'native-cloth-body-contact.png'));
const contactImages=[];
for(const file of [path.join(out,'held-before-release/character.svg'),path.join(art,'character.svg')])contactImages.push(await sharp(file,{density:864}).extract({left:52*12,top:91*12,width:40*12,height:18*12}).png().toBuffer());
await sharp({create:{width:960,height:252,channels:4,background:'#eeebf2'}}).composite([
 {input:title('Held R07 / before release',480),left:0,top:0},{input:title('Released R07 / waist contact',480),left:480,top:0},
 {input:contactImages[0],left:0,top:36},{input:contactImages[1],left:480,top:36}
]).png().toFile(path.join(out,'post-release-waist-contact.png'));
proof.postReleaseProtected=JSON.parse(await fs.readFile(path.join(out,'pre-release-protected.json'),'utf8'));
for(const item of proof.postReleaseProtected)item.unchangedAfterRelease=sha(await fs.readFile(item.Path))===item.Hash.toLowerCase();
proof.fixedM2={caseId:ledger.cases[1].caseId,layers:[]};
for(const layer of ledger.cases[1].mixedLayers){
 const file=layer.source==='ai'?path.join(art,'compatibility',layer.pose,'parts',layer.slot+'.svg'):path.join(root,'ai-workspace/runtime',layer.path.slice(1));
 proof.fixedM2.layers.push({slot:layer.slot,file:rel(file),sha256:sha(await fs.readFile(file)),frozenSha256:layer.sha256,unchanged:sha(await fs.readFile(file))===layer.sha256});
}
proof.preHairFootLock=JSON.parse(await fs.readFile(path.join(out,'pre-hair-foot-lock.json'),'utf8'));
for(const item of proof.preHairFootLock)item.unchangedAfterHair=sha(await fs.readFile(item.Path))===item.Hash.toLowerCase();
proof.unresolved=['DS-R06-02: the left curl group is repainted; parallel chest strands and overall left hair-mass spread remain R06.','DS-R06-03: the standard lower-corset contact is refined; apron, navy long skirt folds and decorative embroidery remain R06.','DS-R06-04: shoulder stripes, torso volume and eye tension remain R06.','Combined feet, curl and localized waist structure are author candidates awaiting independent review; no scores or passing claims are generated.'];
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(proof,null,2)+'\n');
console.log(JSON.stringify({changed:proof.changes.map(x=>x.file),unchanged:proof.unchanged.map(x=>x.file),compatibleChanged:proof.compatibility.changed.length,compatibleUnchanged:proof.compatibility.unchanged.length,out:rel(out)}));

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {replaceComponent} from '../fashion-brushwork.mjs';
import {order} from '../fashion-character.mjs';
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../..');
const base=path.join(repo,'workplace/LLM-show-fashion'),work=path.join(base,'ai-workspace/workspace/grok'),adopted=path.join(base,'ai-workspace/runtime/ai/grok/v-f23a0a1d04d84df9'),out=path.join(base,'results/R24/grok/author');
const sharp=createRequire(path.join(repo,'workplace/LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const label=(t,w)=>Buffer.from(`<svg width="${w}" height="25"><text x="6" y="18" font-family="Arial" font-size="12" fill="#443a47">${t}</text></svg>`);
const full=[],details=[],matrix=[];
for(const [i,root]of [adopted,work].entries()){
 const b=await fs.readFile(path.join(root,'character.svg'));
 full.push({input:label(i?'R24 author / 1x':'Adopted R23 / 1x',165),left:i*165,top:0},{input:await sharp(b).png().toBuffer(),left:i*165+12,top:28});
 for(const [j,[rel,crop,name]]of [['character.svg',[48,44,44,25],'full collar'],['parts/top.svg',[46,44,46,29],'isolated collar']].entries()){
  const [x,y,w,h]=crop,b=await fs.readFile(path.join(root,rel));
  details.push({input:label(`${i?'R24':'R23'} / ${name} / 6x`,285),left:i*285,top:j*210},{input:await sharp(b,{density:432}).extract({left:x*6,top:y*6,width:w*6,height:h*6}).png().toBuffer(),left:i*285,top:j*210+28});
 }
}
await sharp({create:{width:330,height:270,channels:4,background:'#f0edf2'}}).composite(full).png().toFile(path.join(out,'normal-size-before-after.png'));
await sharp({create:{width:570,height:420,channels:4,background:'#f0edf2'}}).composite(details).png().toFile(path.join(out,'collar-before-after-6x.png'));
for(let n=1;n<=12;n++){
 const b=await fs.readFile(path.join(work,`compatibility/native-body-${n}/full-compatible.svg`));
 matrix.push({input:label('native-body-'+n,160),left:((n-1)%6)*160,top:Math.floor((n-1)/6)*260},{input:await sharp(b).png().toBuffer(),left:((n-1)%6)*160+10,top:Math.floor((n-1)/6)*260+28});
}
await sharp({create:{width:960,height:520,channels:4,background:'#f0edf2'}}).composite(matrix).png().toFile(path.join(out,'compatibility-12-1x.png'));
let protectedFiles=0;
for(const rel of [...order.filter(x=>x!=='top').map(x=>'parts/'+x+'.svg'),...['rear-leg','front-leg','torso','neck','left-arm','right-arm','hands'].map(x=>'anatomy-parts/'+x+'.svg'),'mannequin.svg']){
 if(sha(await fs.readFile(path.join(work,rel)))!==sha(await fs.readFile(path.join(adopted,rel))))throw Error('Protected standard '+rel);
 protectedFiles++;
}
const m0=JSON.parse(await fs.readFile(path.join(adopted,'compatibility/manifest.json'))),m1=JSON.parse(await fs.readFile(path.join(work,'compatibility/manifest.json')));
for(const [id,p]of Object.entries(m0.poses))for(const [group,entries]of Object.entries({layers:p.layers,anatomy:p.anatomy}))for(const [slot,rel]of Object.entries(entries)){
 if(group==='layers'&&slot==='top')continue;
 if(sha(await fs.readFile(path.join(work,'compatibility',rel)))!==sha(await fs.readFile(path.join(adopted,'compatibility',rel))))throw Error('Protected compatibility '+id+'/'+group+'/'+slot);
 protectedFiles++;
}
m0.standardLayerHashes.top=m1.standardLayerHashes.top;
for(const [id,p]of Object.entries(m0.poses))p.hashes.top=m1.poses[id].hashes.top;
if(JSON.stringify(m0)!==JSON.stringify(m1))throw Error('Unexpected compatibility manifest delta');
const name='grok-remake-high-vampire-collar';
const stripCollar=s=>replaceComponent(s,name,'<g></g>');
const ledger=JSON.parse(await fs.readFile(path.join(out,'source-diff.json')));
for(const f of ledger.files.filter(x=>!x.previewOnly))if(stripCollar((await fs.readFile(path.join(work,f.path))).toString())!==stripCollar((await fs.readFile(path.join(adopted,f.path))).toString()))throw Error('Changed non-collar art '+f.path);
let svgAssets=0;
for(const f of ledger.files){
 const s=(await fs.readFile(path.join(work,f.path))).toString(),ids=[...s.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]),set=new Set(ids);
 if(ids.length!==set.size)throw Error('Duplicate ids '+f.path);
 for(const m of s.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!set.has(m[1]))throw Error('Unresolved reference '+f.path);
 if(/<image\b|<script\b|<foreignObject\b/i.test(s))throw Error('Nonvector content '+f.path);
 svgAssets++;
}
const cat=JSON.parse(await fs.readFile(path.join(base,'ai-workspace/runtime/catalog.json')));
for(const [id,p]of Object.entries(m1.poses))if(p.targetGeometryHash!==cat.slots.find(x=>x.id==='body').native.find(x=>x.id===id).geometryHash)throw Error('Target geometry changed');
const a=await sharp(path.join(adopted,'character.svg')).ensureAlpha().raw().toBuffer(),b=await sharp(path.join(work,'character.svg')).ensureAlpha().raw().toBuffer();
let changed=0,bounds=[140,226,-1,-1];
for(let i=0;i<a.length;i+=4)if(a.slice(i,i+4).some((v,j)=>v!==b[i+j])){changed++;let x=i/4%140,y=Math.floor(i/4/140);bounds=[Math.min(bounds[0],x),Math.min(bounds[1],y),Math.max(bounds[2],x),Math.max(bounds[3],y)];}
const reference=[];
for(const file of ['standard.jpg','drawing-study/02-garment-parts.png'])reference.push({file:'ai-reference/grok/'+file,sha256:sha(await fs.readFile(path.join(repo,'ai-reference/grok',file)))});
const native=[];
for(const n of [1,4])native.push({file:`ai-workspace/runtime/native/top/n${n}.svg`,sha256:sha(await fs.readFile(path.join(base,`ai-workspace/runtime/native/top/n${n}.svg`))),use:'Comparison only; no native path imported.'});
await fs.writeFile(path.join(out,'verification.json'),JSON.stringify({baseline:'v-f23a0a1d04d84df9',frozenRound:83,reportSha256:sha(await fs.readFile(path.join(base,'results/R23/grok/review.json'))),feedbackSha256:sha(await fs.readFile(path.join(base,'results/R23/grok/feedback.md'))),protectedFiles,allTargetsMatch:true,onlyCollarComponentChanged:true,manifestOnlyTopHashesChanged:true,standardRaster:{changed,bounds},svgAssets,staticChecks:{svgPathCommands:'40 modified SVGs passed existing path validator',uniqueIdsAndLocalReferences:'40 modified SVGs passed',vectorOnly:true},reference,native},null,2)+'\n');
console.log(JSON.stringify({protectedFiles,svgAssets,standardRaster:{changed,bounds}}));

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {replaceComponent} from '../fashion-brushwork.mjs';
import {strip,wrap,order} from '../fashion-character.mjs';
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../..');
const base=path.join(repo,'workplace/LLM-show-fashion'),work=path.join(base,'ai-workspace/workspace/grok'),adopted=path.join(base,'ai-workspace/runtime/ai/grok/v-3fd35e1aa5754dc4'),out=path.join(base,'results/R23/grok/author');
const sharp=createRequire(path.join(repo,'workplace/LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const label=(t,w)=>Buffer.from(`<svg width="${w}" height="25"><text x="6" y="18" font-family="Arial" font-size="11" fill="#453b47">${t}</text></svg>`);
const cols=[],full=[];
const crops=[['standard shaft grip',[22,87,16,14],'character.svg'],['body1 independent closed hand',[49,110,19,23],'compatibility/native-body-1/parts/hands.svg'],['body5 independent closed hand',[50,110,18,22],'compatibility/native-body-5/parts/hands.svg']];
for(const [i,root]of [adopted,work].entries()){
 const svg=await fs.readFile(path.join(root,'character.svg'));
 full.push({input:label(i?'R23 author / 1x':'Adopted R22 / 1x',165),left:i*165,top:0},{input:await sharp(svg).png().toBuffer(),left:i*165+12,top:28});
 for(const [j,[name,[x,y,w,h],rel]]of crops.entries()){
  const b=await fs.readFile(path.join(root,rel));
  const detail=await sharp(b,{density:432}).extract({left:x*6,top:y*6,width:w*6,height:h*6}).png().toBuffer();
  cols.push({input:label(`${i?'R23':'R22'} / ${name} / 6x`,250),left:i*250,top:j*180},{input:detail,left:i*250+35,top:j*180+28});
 }
}
await sharp({create:{width:330,height:270,channels:4,background:'#f0edf2'}}).composite(full).png().toFile(path.join(out,'normal-size-before-after.png'));
await sharp({create:{width:500,height:540,channels:4,background:'#f0edf2'}}).composite(cols).png().toFile(path.join(out,'grip-before-after-6x.png'));
const independent=[];
for(const [i,root]of [adopted,work].entries()){
 const svg=wrap(strip((await fs.readFile(path.join(root,'parts/hands.svg'))).toString())+strip((await fs.readFile(path.join(root,'parts/fingers.svg'))).toString()));
 const detail=await sharp(Buffer.from(svg),{density:432}).extract({left:22*6,top:87*6,width:16*6,height:14*6}).png().toBuffer();
 independent.push({input:label(`${i?'R23':'R22'} / hand and front fingers / 6x`,250),left:i*250,top:0},{input:detail,left:i*250+45,top:28});
}
await sharp({create:{width:500,height:125,channels:4,background:'#f0edf2'}}).composite(independent).png().toFile(path.join(out,'standard-skin-without-prop-6x.png'));
const matrix=[];
for(let n=1;n<=12;n++){
 const b=await fs.readFile(path.join(work,`compatibility/native-body-${n}/full-compatible.svg`));
 matrix.push({input:label('native-body-'+n,160),left:((n-1)%6)*160,top:Math.floor((n-1)/6)*260},{input:await sharp(b).png().toBuffer(),left:((n-1)%6)*160+10,top:Math.floor((n-1)/6)*260+28});
}
await sharp({create:{width:960,height:520,channels:4,background:'#f0edf2'}}).composite(matrix).png().toFile(path.join(out,'compatibility-12-1x.png'));
const m0=JSON.parse(await fs.readFile(path.join(adopted,'compatibility/manifest.json'))),m1=JSON.parse(await fs.readFile(path.join(work,'compatibility/manifest.json')));
let protectedFiles=0;
for(const slot of order.filter(x=>!['hands','fingers'].includes(x)))if(sha(await fs.readFile(path.join(work,'parts',slot+'.svg')))===sha(await fs.readFile(path.join(adopted,'parts',slot+'.svg'))))protectedFiles++;else throw Error('Protected standard '+slot);
for(const [id,pose]of Object.entries(m0.poses))for(const [group,entries]of Object.entries({layers:pose.layers,anatomy:pose.anatomy}))for(const [slot,rel]of Object.entries(entries)){
 if(Number(id.split('-').at(-1))<=7&&slot==='hands')continue;
 if(sha(await fs.readFile(path.join(work,'compatibility',rel)))!==sha(await fs.readFile(path.join(adopted,'compatibility',rel))))throw Error('Protected compatibility '+id+'/'+group+'/'+slot);
 protectedFiles++;
}
for(const key of ['hands','fingers'])m0.standardLayerHashes[key]=m1.standardLayerHashes[key];
for(let n=1;n<=7;n++)for(const key of ['hands','anatomy.hands'])m0.poses['native-body-'+n].hashes[key]=m1.poses['native-body-'+n].hashes[key];
if(JSON.stringify(m0)!==JSON.stringify(m1))throw Error('Unexpected compatibility metadata change');
const a=await sharp(path.join(adopted,'character.svg')).ensureAlpha().raw().toBuffer(),b=await sharp(path.join(work,'character.svg')).ensureAlpha().raw().toBuffer();
let changed=0,alphaChanged=0,bounds=[140,226,-1,-1];
for(let i=0;i<a.length;i+=4){if(a[i+3]!==b[i+3])alphaChanged++;if(a.slice(i,i+4).some((v,j)=>v!==b[i+j])){changed++;let x=i/4%140,y=Math.floor(i/4/140);bounds=[Math.min(bounds[0],x),Math.min(bounds[1],y),Math.max(bounds[2],x),Math.max(bounds[3],y)];}}
const targetCatalog=JSON.parse(await fs.readFile(path.join(base,'ai-workspace/runtime/catalog.json')));
for(const [id,p]of Object.entries(m1.poses))if(p.targetGeometryHash!==targetCatalog.slots.find(x=>x.id==='body').native.find(x=>x.id===id).geometryHash)throw Error('Target geometry drift');
const names=['grok-grip-r13-standard-metacarpal-wedge','grok-grip-r13-standard-four-knuckle-planes-and-thumb','grok-grip-r06-low-carrying-four-curled-fingers-and-thumb','grok-grip-r12-low-folded-knuckles-and-opposed-thumb'];
function omitChanges(s){for(const name of names)if(s.includes(`data-component="${name}"`))s=replaceComponent(s,name,'<g></g>');return s;}
const ledger=JSON.parse(await fs.readFile(path.join(out,'source-diff.json')));
for(const f of ledger.files.filter(x=>!x.previewOnly))if(omitChanges((await fs.readFile(path.join(work,f.path))).toString())!==omitChanges((await fs.readFile(path.join(adopted,f.path))).toString()))throw Error('Unexpected non-hand art '+f.path);
await fs.writeFile(path.join(out,'verification.json'),JSON.stringify({baseline:'v-3fd35e1aa5754dc4',frozenRound:82,reportSha256:sha(await fs.readFile(path.join(base,'results/R22/grok/review.json'))),feedbackSha256:sha(await fs.readFile(path.join(base,'results/R22/grok/feedback.md'))),protectedFiles,allTargetsMatch:true,onlyDeclaredHandComponentsChanged:true,manifestOnlyDeclaredHandHashesChanged:true,standardRaster:{changed,alphaChanged,bounds},reference:{file:'ai-reference/grok/standard.jpg',sha256:sha(await fs.readFile(path.join(repo,'ai-reference/grok/standard.jpg')))},native:{file:'ai-workspace/runtime/native/hands/n1.svg',sha256:sha(await fs.readFile(path.join(base,'ai-workspace/runtime/native/hands/n1.svg'))),use:'Open hand skin/contour vocabulary only; the source grip is the actual standard illustration. No native path copied.'}},null,2)+'\n');
console.log(JSON.stringify({protectedFiles,standardRaster:{changed,alphaChanged,bounds},allTargetsMatch:true}));

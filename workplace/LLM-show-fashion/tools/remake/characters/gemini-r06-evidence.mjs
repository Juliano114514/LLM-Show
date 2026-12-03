// Author-side visual comparison only. Formal sampling, freeze and scores belong
// to the coordinator and independent reviewer. Writes only Gemini draft files.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {order, strip, namespace, wrap} from '../../fashion-character.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const before=path.join(root,'results/R05/gemini');
const after=path.join(root,'ai-workspace/workspace/gemini');
const out=path.join(after,'studies/R06');
const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
await fs.mkdir(out,{recursive:true});
const read=file=>fs.readFile(file,'utf8');
const render=svg=>sharp(Buffer.from(svg),{density:216}).flatten({background:'#f5f1f6'}).png().toBuffer();
const title=(text,width)=>Buffer.from(`<svg width="${width}" height="34"><text x="12" y="23" font-size="15" font-family="Arial" fill="#463a55">${text}</text></svg>`);
async function sheet(name,columns){
 const width=columns.reduce((sum,c)=>sum+c.width,0),height=Math.max(...columns.map(c=>c.height))+42;
 let x=0;const cells=[];
 for(const c of columns){cells.push({input:title(c.label,c.width),left:x,top:0},{input:c.input,left:x,top:40});x+=c.width;}
 await sharp({create:{width,height,channels:4,background:'#f5f1f6'}}).composite(cells).png().toFile(path.join(out,name+'.png'));
}
const audit={kind:'R06 author visual comparison; no formal freeze or score',sources:{},mixes:[],changedLayers:[]};
const full=[];
for(const [dir,label] of [[before,'R05 frozen'],[after,'R06 current draft']]){
 const bytes=await fs.readFile(path.join(dir,'character.svg'));
 audit.sources[label]={characterSha256:hash(bytes),path:path.relative(root,dir).replaceAll('\\','/')+'/character.svg'};
 const input=await render(bytes.toString());
 full.push({input,label,width:420,height:678});
 await fs.writeFile(path.join(out,label.startsWith('R05')?'before-full.png':'after-full.png'),input);
}
await sheet('full-before-after',full);
for(const [name,box] of [['waist',{left:45*3,top:91*3,width:49*3,height:43*3}],['warmers',{left:49*3,top:157*3,width:58*3,height:69*3}]]){
 const columns=[];
 for(const c of full){const input=await sharp(c.input).extract(box).resize(box.width*2,box.height*2).png().toBuffer();columns.push({input,label:c.label,width:box.width*2,height:box.height*2});}
 await sheet(name+'-before-after',columns);
}
const oldReview=JSON.parse(await read(path.join(before,'iteration-review.json')));
const catalog=JSON.parse(await read(path.join(root,'ai-workspace/runtime/catalog.json')));
if(oldReview.nativeHash!==catalog.nativeHash)throw new Error('R05 native pool no longer matches current diagnostic sources');
audit.nativeHash=catalog.nativeHash;
const oldManifest=JSON.parse(await read(path.join(before,'compatibility/manifest.json')));
const newManifest=JSON.parse(await read(path.join(after,'compatibility/manifest.json')));
for(const [suffix,slots] of [['n2',['body','bottom']],['n3',['top','bottom']],['n4',['top','hands']]]){
 const nativeCase=oldReview.integration.nativeCases.find(c=>c.id===suffix);
 const target=nativeCase.sources.body.id;
 const columns=[],details=[];
 for(const [dir,manifest,label] of [[before,oldManifest,'R05 frozen'],[after,newManifest,'R06 current draft']]){
  const layers=[];
  for(const key of order){
   const src=nativeCase.sources[key]?.src;
   // Match review-model.visualLayers: native paired footwear is split into its
   // physical 415/418 sources and bound at the official stage origin once.
   if(key==='shoes'&&!slots.includes(key)){
    const shoes=catalog.slots.find(s=>s.id==='shoes').native.find(n=>n.id===nativeCase.sources.shoes.id);
    const body=catalog.slots.find(s=>s.id==='body').native.find(n=>n.id===target);
    if(!shoes?.physicalParts?.length||!body?.shoeOffsets)throw new Error('Missing native physical shoe binding: '+suffix);
    for(const physical of shoes.physicalParts){
     const [x,y,angle]=body.shoeOffsets[physical.side];
     const raw=strip(await read(path.join(root,'ai-workspace/runtime',physical.src)));
     layers.push(`<g transform="translate(${x} ${y}) rotate(${angle} 0 0)">${namespace(raw,'r06-native-shoe-'+physical.side)}</g>`);
    }
    continue;
   }
   const file=slots.includes(key)?path.join(dir,'compatibility',manifest.poses[target].layers[key]):src?path.join(root,'ai-workspace/runtime',src):null;
   if(file)layers.push(namespace(strip(await read(file)),'r06-evidence-'+key));
  }
  const svg=wrap(layers.join(''));
  const file='mix-'+suffix+'-'+(dir===before?'before':'after')+'.svg';
  await fs.writeFile(path.join(out,file),svg);
  audit.mixes.push({case:suffix,label,slots,target,path:file,sha256:hash(svg),nativeSources:nativeCase.sources,nativeShoeBinding:manifest.poses[target].binding.shoeOffsets});
  const input=await render(svg);
  columns.push({input,label:label+' / '+suffix,width:420,height:678});
  const crop=await sharp(input).extract({left:45*3,top:88*3,width:51*3,height:42*3}).resize(612,504).png().toBuffer();
  details.push({input:crop,label:label+' / '+suffix,width:612,height:504});
 }
 await sheet('mix-'+suffix+'-before-after',columns);
 await sheet('mix-'+suffix+'-waist',details);
}
for(const key of order){
 const oldBytes=await fs.readFile(path.join(before,'parts',key+'.svg'));
 const newBytes=await fs.readFile(path.join(after,'parts',key+'.svg'));
 if(hash(oldBytes)!==hash(newBytes))audit.changedLayers.push(key);
}
const snapshot=JSON.parse(await read(path.join(out,'before-hashes.json')));
audit.changedSinceStart=[];
for(const [file,sha] of Object.entries(snapshot))if(hash(await fs.readFile(path.join(root,file)))!==sha)audit.changedSinceStart.push(file);
audit.compatibilityValidation=newManifest.validation;
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(audit,null,2)+'\n');
const names=['full-before-after','waist-before-after','warmers-before-after','mix-n2-before-after','mix-n2-waist','mix-n3-before-after','mix-n4-before-after'];
await fs.writeFile(path.join(out,'index.html'),`<!doctype html><html lang="en"><meta charset="utf-8"><title>Gemini R06 author comparison</title><style>body{margin:24px;background:#eee9f2;color:#463a55;font:16px Arial}img{display:block;max-width:100%;margin:12px 0 28px}section{margin-bottom:30px}</style><h1>Gemini R06 current draft</h1><p>Author comparison against actual R05 files. No formal freeze, sampling or score. Native contexts and replacement slots reproduce the three R05 diagnostic cases.</p>${names.map(name=>`<section><h2>${name.replaceAll('-',' ')}</h2><img src="${name}.png" alt="${name}"></section>`).join('')}</html>`);
console.log(JSON.stringify({output:path.relative(root,out),changedLayers:audit.changedLayers,changedSinceStart:audit.changedSinceStart.length,compatibilityValid:newManifest.validation.valid}));

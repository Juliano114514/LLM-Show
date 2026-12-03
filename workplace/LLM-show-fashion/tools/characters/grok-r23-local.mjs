import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {replaceComponent,path as p,line as l} from '../fashion-brushwork.mjs';
import {assertSvgPathCommands} from '../remake/svg-path-commands.mjs';

const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../..');
const base=path.join(repo,'workplace/LLM-show-fashion');
const work=path.join(base,'ai-workspace/workspace/grok');
const adopted=path.join(base,'ai-workspace/runtime/ai/grok/v-3fd35e1aa5754dc4');
const frozen=path.join(base,'ai-workspace/runtime/review-rounds/round-82/assets/ai/grok/v-3fd35e1aa5754dc4');
const out=path.join(base,'results/R23/grok/author');
const sharp=createRequire(path.join(repo,'workplace/LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function component(s,name){
 const at=s.indexOf(`data-component="${name}"`);if(at<0)throw Error('Missing component '+name);
 const start=s.lastIndexOf('<g',at),open=s.indexOf('>',at)+1;let depth=1;
 for(const m of s.slice(open).matchAll(/<\/?g\b[^>]*>/g)){
  depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;
  if(!depth)return {open:s.slice(start,open),inner:s.slice(open,open+m.index),all:s.slice(start,open+m.index+m[0].length)};
 }
 throw Error('Unclosed '+name);
}
const outline=tag=>tag.match(/\bd="([^"]+)"/)[1];
function clipped(id,d,paint){return `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${id})">${paint}</g>`;}
const names={palm:'grok-grip-r13-standard-metacarpal-wedge',standard:'grok-grip-r13-standard-four-knuckle-planes-and-thumb',low:'grok-grip-r06-low-carrying-four-curled-fingers-and-thumb',low5:'grok-grip-r12-low-folded-knuckles-and-opposed-thumb'};
function palmPass(s){
 const c=component(s,names.palm),paths=[...c.inner.matchAll(/<path\b[^>]*\/>/g)].map(x=>x[0]);
 const first=paths[0],edge=paths.at(-1);
 const paint=p('M33.9 91.6C32.8 92.4 31.7 92.2 30.8 91.9C29.6 91.4 28.5 91.5 27.6 92.1C28.7 90.9 30 91.2 31.1 91.5C32.2 91.8 33.1 91.9 33.9 91.6Z','#fff3e5')+
  p('M32.5 92.2C31.9 92.8 31.8 93.7 32.2 94.6C32.5 95.2 33.2 95.6 33.9 95.8C32.3 96 30.9 95.3 30.6 94.4C30.2 93.3 31.2 92.5 32.5 92.2Z','#f1c1a2')+
  p('M33.7 92.6C33.3 93.4 33.4 94.1 33.8 94.8C33.2 94.5 32.9 94.1 33 93.5Z','#fff4e6')+
  p('M25.4 94.8C26.3 95.8 27.4 96.2 28.8 95.8C30 95.5 31 95.2 32.2 95.4C31 96 30 96.7 28.8 96.9C27.2 97.2 25.8 96.4 25.4 94.8Z','#efbea0')+
  l('M33 94.8C33.4 95 33.7 95.1 34 95.1','#d39a7d',.13);
 return replaceComponent(s,names.palm,c.open+c.inner.match(/<defs>[\s\S]*?<\/defs>/)?.[0]+first+clipped('grok-r23-standard-palm-interior',outline(first),paint)+edge+'</g>');
}
function standardPass(s){
 const c=component(s,names.standard),paths=[...c.inner.matchAll(/<path\b[^>]*\/>/g)].map(x=>x[0]);
 const first=paths[0],thumb=paths.find(x=>x.includes('M28.4 90.6'));
 if(!thumb)throw Error('Standard thumb outline');
 const pads=
  p('M24.8 92.4C25.9 91.8 27.5 92 28.6 92.5C28.8 92.7 28.8 93 28.5 93.1C27.8 92.5 26.1 92.2 24.8 92.4Z','#fff5e6')+
  p('M24.5 93.3C25.7 92.9 27 93.2 28 93.7C28.4 93.9 28.8 93.9 29 93.6C28.7 94.3 28.1 94.3 27.4 94C26.3 93.6 25.4 93.3 24.5 93.3Z','#edb99d')+
  p('M24.8 94.4C25.8 94.2 26.9 94.6 27.6 94.8C28 95 28.3 94.9 28.7 94.7C28.2 95.4 27.5 95.3 26.8 95C26 94.7 25.3 94.4 24.8 94.4Z','#e6b397')+
  p('M25.5 95.5C26.4 95.4 27 95.8 27.7 95.7C27.2 96.1 26.4 96.1 25.5 95.5Z','#e8b799')+
  l('M24.9 92.9C25.6 92.7 26.6 92.9 27.2 93.2C27.8 93.5 28.3 93.6 28.7 93.4M25 94C25.7 93.9 26.7 94.3 27.2 94.5C27.8 94.7 28.1 94.6 28.3 94.4M25.5 95.2C26.1 95.2 26.8 95.6 27.3 95.6','#cd9177',.15)+
  p('M28.2 92.3C28.8 92.6 29 93 28.8 93.4L28.5 93.5C28.6 93 28.5 92.6 28.2 92.3Z','#dfab8f');
 const thumbPaint=p('M29 91C30.1 90.9 30.9 91.8 31.2 92.7C31.5 93.5 31.3 94.2 30.9 94.6C31.8 94.2 31.7 93.1 31.4 92.3C31 91.1 30.1 90.7 29 91Z','#fff3e5')+
  p('M29.4 92.4C30.1 92.9 30 93.8 30.2 94.3C30.4 94.8 30.8 95 31.2 94.8C30.6 95.5 29.9 95 29.8 94.2C29.7 93.4 29.8 92.9 29.4 92.4Z','#edb89a')+
  l('M29.8 93.1C29.9 93.6 30 94 30.3 94.2M30.5 94.6L30.8 94.6','#c98b71',.14)+
  l('M28.3 91.2C28.9 91 29.4 91.1 29.8 91.3','#fff6e9',.19);
 return replaceComponent(s,names.standard,c.open+first+clipped('grok-r23-standard-curled-pads',outline(first),pads)+thumb+clipped('grok-r23-standard-opposed-thumb',outline(thumb),thumbPaint)+'</g>');
}
function lowPass(s,name){
 const c=component(s,name),paths=[...c.inner.matchAll(/<path\b[^>]*\/>/g)].map(x=>x[0]);
 const first=paths[0],thumb=paths.find(x=>x.includes(name===names.low?'M2.85-3.39':'M2.7-3.15'));
 if(!thumb)throw Error('Low thumb outline '+name);
 const defs=c.inner.match(/<defs>[\s\S]*?<\/defs>/)?.[0]??'';
 const pads=p('M-3.2-2.05C-2.3-2.7-.7-2.6.3-2C.9-1.7 1.1-1.2.8-.9C.6-1.7-.8-2.1-1.8-2.1Z','#fff5e6')+
  p('M-3.4-.95C-2.4-1.1-1.4-.7-.5-.2C.2.2.9.1 1.3-.3C1 .5.4.7-.3.4C-1.4-.1-2.5-.7-3.4-.95Z','#e9b497')+
  p('M-3.2.7C-2.3.6-1.4 1.1-.8 1.4C-.1 1.8.5 1.6.9 1.1C.8 2 .1 2.2-.6 1.9C-1.6 1.4-2.5.9-3.2.7Z','#e6ae91')+
  p('M-2.4 2.1C-1.5 2.1-.9 2.9-.2 2.7C.1 2.7.4 2.5.6 2.3C.3 3.1-.2 3.3-.8 3C-1.4 2.7-2 2.3-2.4 2.1Z','#dfaa8d')+
  l('M-2.9-1.6C-2.2-1.7-1.2-1.3-.6-.9C.1-.5.6-.5 1-.8M-3-.1C-2.2-.1-1.5.3-.9.7C-.2 1.1.3 1.1.7.8M-2.5 1.4C-1.9 1.6-1.4 2-.9 2.2C-.4 2.5 0 2.4.2 2.2','#ca8d72',.15)+
  p('M.7-1.7C1.3-1.5 1.6-.9 1.6-.3C1.2-.5.9-1 .7-1.7Z','#dba88d');
 const thumbPaint=p('M.1-3.8C1.1-4 2.1-3.4 2.5-2.7C2.1-3.1 1.3-3.4.7-3.3C.2-3.2-.2-3.1-.6-3.2Z','#fff5e6')+
  p('M1.1-2.3C1.8-1.8 1.7-.7 2.1-.2C2.3.1 2.6.2 3 .1C2.6.8 1.7.1 1.5-.6C1.3-1.3 1.5-1.9 1.1-2.3Z','#e9b396')+
  p('M3-2.4C3.2-1.5 3.1-.6 2.8-.1C3.4-.2 3.4-1.7 3-2.4Z','#fff1df')+
  l('M1.6-1.3C1.7-.7 1.9-.3 2.3-.1M2.5.2L2.8.2','#c7896f',.15);
 return replaceComponent(s,name,c.open+defs+first+clipped('grok-r23-low-curled-pads',outline(first),pads)+thumb+clipped('grok-r23-low-opposed-thumb',outline(thumb),thumbPaint)+'</g>');
}
function redraw(s){
 if(s.includes(`data-component="${names.palm}"`))s=palmPass(s);
 if(s.includes(`data-component="${names.standard}"`))s=standardPass(s);
 for(const n of [names.low,names.low5])if(s.includes(`data-component="${n}"`))s=lowPass(s,n);
 return s;
}
await fs.mkdir(out,{recursive:true});
let prior=[];try{prior=JSON.parse(await fs.readFile(path.join(out,'source-diff.json'))).files;}catch(e){if(e.code!=='ENOENT')throw e;}
const files=[];
async function edit(relative,preview=false){
 const source=await fs.readFile(path.join(preview?work:adopted,relative)),old=await fs.readFile(path.join(work,relative));
 const after=Buffer.from(redraw(source.toString()));
 if(!preview&&sha(old)!==sha(source)&&sha(old)!==sha(after)&&sha(old)!==prior.find(x=>x.path===relative)?.after)throw Error('Unexpected adopted source '+relative);
 assertSvgPathCommands(after.toString(),relative);
 await fs.writeFile(path.join(work,relative),after);
 files.push({path:relative,before:prior.find(x=>x.path===relative)?.before??sha(source),after:sha(after),previewOnly:preview});
 for(const scale of [1,3])await sharp(after,{density:72*scale}).png().toFile(path.join(work,relative.slice(0,-4)+(scale===1?'':'-3x')+'.png'));
}
for(const f of ['parts/hands.svg','parts/fingers.svg','anatomy-parts/hands.svg','mannequin.svg','character.svg'])await edit(f);
for(let n=1;n<=7;n++)for(const f of ['parts/hands.svg','anatomy/hands.svg'])await edit(`compatibility/native-body-${n}/${f}`);
for(const f of ['01-anatomy.svg','03-costume.svg','body-under-costume.svg','mannequin-default-head.svg'])await edit(f,true);
for(let n=1;n<=7;n++)for(const f of ['full-compatible.svg','top-axe-interface.svg'])await edit(`compatibility/native-body-${n}/${f}`,true);
const manifest=JSON.parse(await fs.readFile(path.join(adopted,'compatibility/manifest.json')));
for(const key of ['hands','fingers'])manifest.standardLayerHashes[key]=sha(await fs.readFile(path.join(work,'parts',key+'.svg')));
for(let n=1;n<=7;n++){
 const pose=manifest.poses['native-body-'+n];
 for(const [key,relative]of [['hands',pose.layers.hands],['anatomy.hands',pose.anatomy.hands]]){
  const b=await fs.readFile(path.join(work,'compatibility',relative));
  pose.hashes[key]={svgSha256:sha(b),bytes:b.length};
 }
}
await fs.writeFile(path.join(work,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
await fs.writeFile(path.join(out,'source-diff.json'),JSON.stringify({baseline:'v-3fd35e1aa5754dc4',frozenRound:82,files,manifestChanges:['standard hands/fingers hashes','native-body1-7 hands and anatomy.hands hashes'],preserved:'All base palm and thumb outer path tags, all transforms, target anchors, source contact points, and all non-hand art remain unchanged.'},null,2)+'\n');
console.log(JSON.stringify({changed:files.length,authorDirectory:out}));

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../..');
const root=path.join(repo,'workplace/LLM-show-fashion');
const work=path.join(root,'ai-workspace/workspace/deepseek');
const frozen=path.join(root,'ai-workspace/runtime/ai/deepseek/v-d5dcb1a55e6c0493');
const out=path.join(root,'results/R22/deepseek/author');
const sharp=createRequire(path.join(repo,'workplace/LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const contracts=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json')));
const p=(d,fill,stroke='none',width=.15)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
function findGroup(text,name){
 const start=text.indexOf(`<g data-component="${name}"`);
 if(start<0)throw new Error('Missing adopted group '+name);
 let depth=0;
 for(const m of text.slice(start).matchAll(/<\/?g\b[^>]*>/g)){
  depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;
  if(!depth)return {start,end:start+m.index+m[0].length,text:text.slice(start,start+m.index+m[0].length)};
 }
 throw new Error('Unclosed adopted group '+name);
}
function cuff(id,c,t,v,w){
 const n=x=>Number(x.toFixed(4));
 const matrix=[...t,...v,...c].map(n).join(' ');
 // Local x crosses the sleeve; local y points toward the original hand parcel.
 // Navy band stays proximal. Only the outer ruffle tips flare at the opening.
 const white=p(`M${-w} -1.85C${-w-.4} -1.0 ${-w-1.4} .1 ${-w-1.8} 1.1Q${-w-.9} 1.7 ${-w+.6} .45Q-1.5 1.9 -.2 .65Q1.2 1.7 ${w-.5} .3Q${w+.8} 1.5 ${w+1.7} .5C${w+1.4} -.5 ${w+.25} -1.6 ${w} -1.85Q.2 -2.45 ${-w} -1.85Z`,'#f8f7fb','#8b94ab',.16);
 const shadow=p(`M${-w} -1.65C${-w-.15} -.65 ${-w-1.2} .4 ${-w-1.8} 1.1Q${-w-.8} 1.55 ${-w+.35} .55L${-w+.9} -1.7Z`,'#b9bfd2')+
  p(`M-1.4 -1.9C-1.65 -.9 -1.3 .1 -.2 .65Q-1.0 1.15 -1.9 .65Q-2.25 -.5 -2.15 -1.95Z`,'#d0d3e0')+
  p(`M${w-1.1} -1.75C${w-1.25} -.6 ${w+.25} .3 ${w+1.7} .5Q${w+.8} 1.5 ${w-.5} .3C${w-1.5} -.4 ${w-1.85} -1.1 ${w-1.1} -1.75Z`,'#b8c1d5')+
  p(`M.3 -1.8C.25 -.9 .8 .0 1.6 .5Q.8 1.0 -.2 .65C.0 -.25 .0 -1.0 .3 -1.8Z`,'#fffefd');
 const band=p(`M${-w+.05} -4.1Q.0 -4.6 ${w-.05} -3.95L${w} -1.85Q.0 -1.2 ${-w} -1.85Z`,'#293c5b','#263650',.2)+
  p(`M${-w+.2} -3.85Q-1.4 -4.1 .2 -3.9L.3 -1.7Q-1.7 -1.65 ${-w+.05} -1.95Z`,'#405473')+
  p(`M${w-.6} -3.9L${w-.05} -3.95L${w} -1.85L${w-.5} -1.76Z`,'#1d2d48')+
  p(`M${-w+.12} -3.93Q.0 -4.4 ${w-.12} -3.8M${-w+.08} -1.94Q.0 -1.36 ${w-.08} -1.95`,'none','#c7ae83',.16)+
  p('M-1.9 -2.8Q-.8 -3.45 .05 -2.9Q.8 -2.35 1.85 -2.75M-.05 -2.9L.0 -3.5','none','#c6aa7b',.17)+
  p('M-1.1 -3.05Q-1.4 -3.65 -1.9 -3.48Q-1.65 -2.98 -1.1 -3.05ZM.95 -2.7Q1.35 -3.35 1.7 -3.1Q1.4 -2.6 .95 -2.7Z','#c6aa7b');
 return `<g data-component="deepseek-r22-${id}" transform="matrix(${matrix})">${white}${shadow}${band}</g>`;
}
const replacements=[];
function replaceGroup(text,name,next){
 const g=findGroup(text,name);replacements.push({component:name,before:g.text,after:next});
 return text.slice(0,g.start)+next+text.slice(g.end);
}
function standard(text){
 const old=findGroup(text,'deepseek-source-standard-left-real-grip-cuff');
 const outer=old.text.slice(0,old.text.indexOf('>')+1);
 text=replaceGroup(text,'deepseek-source-standard-left-real-grip-cuff',outer+cuff('grip-cuff',[28.65,109.45],[.626,.78],[-.78,.626],3.3)+'</g>');
 const first='<path d="M27.1 70.8',last='d="M26.62 74.24C27.39 75 28.14 75.36 28.71 75.56"';
 const a=text.indexOf(first),z=text.indexOf(last,a),b=text.indexOf('/>',z)+2;
 if(a<0||z<0)throw new Error('Adopted bowl cuff paths missing');
 const before=text.slice(a,b),after=cuff('bowl-cuff',[27.4,73.4],[.27,-.963],[-.963,-.27],2.8);
 replacements.push({component:'standard-bowl-cuff-five-paths',before,after});
 return text.slice(0,a)+after+text.slice(b);
}
function compatible(text,poseId){
 const upper=contracts.poses[poseId].anchors.upper;
 for(const side of ['screenLeft','screenRight']){
  const a=upper[side],b=a.handAttachment.contactBounds;
  let c=[(b[0]+b[2])/2,(b[1]+b[3])/2],t,v,w;
  if(a.familyId==='pose-1'&&side==='screenLeft'){
   c=[35.1,78.0];t=[.5,-.866025];v=[-.866025,-.5];w=2.8;
  }else if(b[2]-b[0]>b[3]-b[1]){
   t=[1,0];v=[0,a.anatomicalWrist.point[1]<a.elbow.point[1]?-1:1];w=(b[2]-b[0])/2+.65;
  }else {t=[0,1];v=[a.anatomicalWrist.point[0]>a.elbow.point[0]?1:-1,0];w=(b[3]-b[1])/2+.45;}
  const name='deepseek-compatible-'+side+'-parcel-cuff';
  text=replaceGroup(text,name,`<g data-component="${name}">${cuff(poseId+'-'+side+'-cuff',c,t,v,w)}</g>`);
 }
 return text;
}
await fs.mkdir(out,{recursive:true});
let previous=[];
try{previous=JSON.parse(await fs.readFile(path.join(out,'diff.json'))).files;}catch(error){if(error.code!=='ENOENT')throw error;}
const files=[];
async function edit(relative,fn){
 const original=await fs.readFile(path.join(frozen,relative));
 const current=await fs.readFile(path.join(work,relative));
 const next=fn(original.toString());
 if(sha(current)!==sha(original)&&sha(current)!==sha(next)&&sha(current)!==previous.find(r=>r.path===relative)?.after)throw new Error('Workspace no longer matches adopted R21 '+relative);
 await fs.writeFile(path.join(work,relative),next);
 files.push({path:relative,before:sha(original),after:sha(next)});
}
await edit('parts/top.svg',standard);
await edit('character.svg',standard);
for(let n=1;n<=12;n++)await edit(`compatibility/native-body-${n}/parts/top.svg`,s=>compatible(s,`native-body-${n}`));
const originalManifest=await fs.readFile(path.join(frozen,'compatibility/manifest.json'));
const manifest=JSON.parse(originalManifest);
manifest.standardLayerHashes.top=sha(await fs.readFile(path.join(work,'parts/top.svg')));
for(const pose of Object.values(manifest.poses))pose.hashes.top=sha(await fs.readFile(path.join(work,'compatibility',pose.layers.top)));
const manifestText=JSON.stringify(manifest,null,2)+'\n';
await fs.writeFile(path.join(work,'compatibility/manifest.json'),manifestText);
files.push({path:'compatibility/manifest.json',before:sha(originalManifest),after:sha(manifestText)});
// Only local costume mirrors are regenerated; shared catalog publication is root's job.
for(const relative of ['03-costume.svg','body-under-costume.svg',...Array.from({length:12},(_,i)=>`compatibility/native-body-${i+1}/full-compatible.svg`)]){
 let text=await fs.readFile(path.join(work,relative),'utf8');const before=sha(text);
 if(text.includes('deepseek-r22-')){
  const reference=relative.includes('compatibility/')?await fs.readFile(path.join(work,relative.replace('full-compatible.svg','parts/top.svg')),'utf8'):await fs.readFile(path.join(work,'parts/top.svg'),'utf8');
  for(const found of [...reference.matchAll(/<g data-component="(deepseek-r22-[^"]+)"/g)]){
   const newGroup=findGroup(reference,found[1]),oldGroup=findGroup(text,found[1]);
   text=text.slice(0,oldGroup.start)+newGroup.text+text.slice(oldGroup.end);
  }
 }else text=relative.includes('compatibility/')?compatible(text,relative.split('/')[1]):standard(text);
 await fs.writeFile(path.join(work,relative),text);
 const stem=relative.slice(0,-4);
 if(!relative.includes('compatibility/'))await sharp(Buffer.from(text)).png().toFile(path.join(work,stem+'.png'));
 await sharp(Buffer.from(text),{density:216}).png().toFile(path.join(work,stem+'-3x.png'));
 files.push({path:relative,before:previous.find(r=>r.path===relative)?.before??before,after:sha(text),derived:true});
}
const svg=await fs.readFile(path.join(work,'character.svg'));
for(const scale of [1,3])await sharp(svg,{density:72*scale}).png().toFile(path.join(work,scale===1?'character.png':'character-3x.png'));
for(const [directory,label] of [[frozen,'R21'],[work,'R22']])await sharp(await fs.readFile(path.join(directory,'character.svg'))).png().toFile(path.join(out,label+'-1x.png'));
await fs.writeFile(path.join(out,'diff.json'),JSON.stringify({baselineInputHash:'d5dcb1a55e6c04931b880740ec4e7234c1db5f8eef434145269a665309299f0c',finalR21ReviewSha256:'820ac99cb98f8caed9c7e0713013ad8f103d91089f7de54316b6cb495fff81d3',files,replacements},null,2)+'\n');
console.log(JSON.stringify({changedFiles:files.length,source:work,poses:Object.keys(manifest.poses).length}));

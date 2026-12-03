import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {namespace,strip,wrap} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),runtime=path.join(root,'ai-workspace/runtime'),role=path.join(root,'ai-workspace/workspace/qwen'),out=path.join(role,'round6');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
await fs.mkdir(out,{recursive:true});
const source=path.join(root,'results/archived/rounds/qwen/round-38'),study=JSON.parse(await fs.readFile(path.join(source,'standard-study/study.json'),'utf8'));
const cases=JSON.parse(await fs.readFile(path.join(source,'cases.json'),'utf8')),compat=JSON.parse(await fs.readFile(path.join(role,'compatibility/manifest.json'),'utf8')),contracts=JSON.parse(await fs.readFile(path.join(role,'../pose-contracts/contracts.json'),'utf8'));
const evidence={sourceRound:38,inputHash:cases.inputHash,seed:cases.seed,method:'All source/old/new are actual same-coordinate SVG renders directly at6x, not enlarged bitmaps. Full case layers retain manifest order and transforms.',standard:[],sleeves:[],compatibility:[],score:null};
async function frozenLayers(layers,replaceTop){
 const stack=[],refs=[];
 for(const [i,layer] of layers.entries()){
  const oldFile=path.resolve(runtime,'.'+layer.src),oldBytes=await fs.readFile(oldFile);
  if(sha(oldBytes)!==layer.sha256)throw new Error('Frozen input differs '+layer.src);
  const file=replaceTop&&layer.key==='top'&&layer.origin==='ai'?replaceTop:oldFile,bytes=file===oldFile?oldBytes:await fs.readFile(file),inner=namespace(strip(bytes.toString()),'qw-r6-audit-'+i);
  stack.push(layer.transform?`<g transform="${layer.transform}">${inner}</g>`:inner);
  refs.push({key:layer.key,origin:layer.origin,file,sha256:sha(bytes),transform:layer.transform||null});
 }
 return {svg:Buffer.from(wrap(stack.join(''))),layers:refs};
}
const label=(s,w)=>Buffer.from(`<svg width="${w}" height="32"><text x="${w/2}" y="22" text-anchor="middle" font-family="Arial" font-size="12">${s}</text></svg>`);
async function board(file,items,crop){
 const [x,y,w,h]=crop,cw=w*6+30,ch=h*6+48,panels=[];
 for(const [i,item] of items.entries())panels.push({input:label(item.name,cw),left:i*cw,top:0},{input:await sharp(item.svg,{density:432}).extract({left:x*6,top:y*6,width:w*6,height:h*6}).png().toBuffer(),left:i*cw+15,top:40});
 await sharp({create:{width:cw*items.length,height:ch,channels:4,background:'#eeebf2'}}).composite(panels).png().toFile(path.join(out,file));
}
const oldStandard=await frozenLayers(study.standardLayers),currentStandard=await fs.readFile(path.join(role,'mannequin.svg'));
const original436File=path.join(path.dirname(root),'../qq-show-fashion/fashion/extracted/1000016-436.swf/frames/1.svg'),nativeBodyFile=path.join(runtime,'native/body/n1.svg');
const original436=await fs.readFile(original436File),nativeBody=await fs.readFile(nativeBodyFile);
await board('shoulder-source-old-new-6x.png',[{name:'ORIGINAL436',svg:original436},{name:'NATIVE100',svg:nativeBody},{name:'R38 FROZEN STANDARD',svg:oldStandard.svg},{name:'ROUND6 / PENDING',svg:currentStandard}],[47,50,19,21]);
evidence.standard=[{file:original436File,sha256:sha(original436)},{file:nativeBodyFile,sha256:sha(nativeBody)},{kind:'R38 full actual standard stack',layers:oldStandard.layers},{file:path.join(role,'mannequin.svg'),sha256:sha(currentStandard)}];
for(let n=1;n<=5;n++){
 const entry=cases.cases.find(c=>c.id===`qwen--r38--top--n${n}`),pose=compat.poses[entry.selection.__pose],top=path.join(role,'compatibility',pose.layers.top);
 const native=await frozenLayers(entry.nativeLayers),old=await frozenLayers(entry.layers),current=await frozenLayers(entry.layers,top);
 for(const [key,render] of [['native',native],['old',old],['new',current]])await sharp(render.svg,{density:432}).png().toFile(path.join(out,`top-n${n}-${key}-full-6x.png`));
 await board(`top-n${n}-source-old-new-root-6x.png`,[{name:'SOURCE NATIVE100',svg:native.svg},{name:'R38 FULL CASE',svg:old.svg},{name:'ROUND6 SAME CASE',svg:current.svg}],[91,90,23,25]);
 evidence.sleeves.push({sourceCaseId:entry.id,target:entry.selection.__pose,native:native.layers,old:old.layers,current:current.layers});
}
const targetPanels=[];
for(const [i,[target,pose]] of Object.entries(compat.poses).entries()){
 const stack=[];for(const key of ['body','top','hands'])stack.push(namespace(strip(await fs.readFile(path.join(role,'compatibility',pose.layers[key]),'utf8')),'qw-r6-target-'+key));
 const svg=Buffer.from(wrap(stack.join(''))),raw=contracts.poses[target].anchors.upper.screenRight.elbow,E=raw.point||raw,x=Math.floor(E[0]-11),y=Math.floor(E[1]-10),cw=170,ch=215;
 const image=await sharp(svg,{density:432}).extract({left:x*6,top:y*6,width:22*6,height:28*6}).png().toBuffer();
 targetPanels.push({input:label(target,cw),left:(i%4)*cw,top:Math.floor(i/4)*ch},{input:image,left:(i%4)*cw+19,top:Math.floor(i/4)*ch+38});
 evidence.compatibility.push({target,elbow:E,crop:[x,y,22,28],topSha256:sha(await fs.readFile(path.join(role,'compatibility',pose.layers.top)))});
}
await sharp({create:{width:680,height:645,channels:4,background:'#eeebf2'}}).composite(targetPanels).png().toFile(path.join(out,'twelve-elbow-root-contexts-6x.png'));
await fs.writeFile(path.join(out,'root-audit-sources.json'),JSON.stringify(evidence,null,2)+'\n');

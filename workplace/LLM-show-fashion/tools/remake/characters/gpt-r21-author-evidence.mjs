import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {order,strip,wrap,namespace} from '../../fashion-character.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const workspace=path.join(root,'ai-workspace/workspace/gpt');
const evidence=path.join(root,'results/R21/gpt/author');
const live=path.join(root,'ai-workspace/runtime/ai/gpt/v-2a63fc9ecc1b55ff');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const read=file=>fs.readFile(file,'utf8');
const json=async file=>JSON.parse(await read(file));
const baseline=await json(path.join(evidence,'baseline-hashes.json'));
const oldManifest=await json(path.join(evidence,'before-compatibility-manifest.json'));
const manifest=await json(path.join(workspace,'compatibility/manifest.json'));
const oldArt=await read(path.join(evidence,'before.svg'));
const newArt=await read(path.join(workspace,'character.svg'));
const oldBack=await read(path.join(evidence,'before-back.svg'));
const newBack=await read(path.join(workspace,'parts/back.svg'));
const report={role:'gpt',round:'R21',status:'author_candidate_unscored',baseline:{inputHash:'2a63fc9ecc1b55ff46f066ba8826b9e75916f1e84133f070cd6b5552d8fadbf1',characterSha256:sha(oldArt),retainedR20Sha256:sha(await fs.readFile(path.join(root,'results/R20/gpt/character.svg'))),liveSha256:sha(await fs.readFile(path.join(live,'character.svg')))},current:{characterSha256:sha(newArt)},changedSourceLayers:[],targetGeometry:[],protectedComponents:[],images:[]};
for(const [file,before]of Object.entries(baseline)){
  if(!file.endsWith('.svg'))continue;
  const after=sha(await fs.readFile(path.join(workspace,file)));
  if(before!==after)report.changedSourceLayers.push({file,before,after});
}
for(const [id,pose]of Object.entries(manifest.poses)){
  const previous=oldManifest.poses[id];
  report.targetGeometry.push({pose:id,hash:pose.targetGeometryHash,unchanged:pose.targetGeometryHash===previous.targetGeometryHash,bindingUnchanged:JSON.stringify(pose.binding)===JSON.stringify(previous.binding)});
}
function component(svg,name){
 const marker=`data-component="${name}"`,index=svg.indexOf(marker);
 if(index<0)throw Error('Missing component '+name);
 const start=svg.lastIndexOf('<g',index),open=svg.indexOf('>',index)+1;
 let depth=1;
 for(const match of svg.slice(open).matchAll(/<\/?g\b[^>]*>/g)){
  depth+=match[0].startsWith('</')?-1:match[0].endsWith('/>')?0:1;
  if(!depth)return svg.slice(start,open+match.index+match[0].length);
 }
 throw Error('Unclosed component '+name);
}
for(const name of ['gpt-complete-pelvic-dragon-tail','gpt-r49-wing-scapula-return']){
 const a=component(oldBack,name),b=component(newBack,name);
 report.protectedComponents.push({name,before:sha(a),after:sha(b),byteIdentical:a===b});
}
// Locate the original perimeter and all three load-bearing rib paths in both
// source renders, independent of namespace or changed membrane paint layers.
const silhouette='M61.36 67.64C58.2 67.51 56 68.89 54 70C39 74 20 92 15 123C21 110 29 108 36 114C34 101 43 96 50 103C48 90 53 83 59 82C58.31 78.25 59.44 75.5 63.1 73.83C63.99 72.21 63.53 68.76 61.36 67.64Z';
const ribs=['M54.2 70.2C38 78.7 22.7 98.4 15.4 122L16 121.2C23.3 99.3 38 81.8 54.55 71.1Z','M53.2 75.4C42.3 85.4 35.6 100 35.8 113.8L36.3 112.8C36.7 99.8 43 85.9 53.7 76.2Z','M54.9 78.1C48.1 86.2 47.2 94.5 50 102.7L50.4 101.7C48.6 93.4 49.7 86.2 55.5 78.7Z'];
report.wingGeometry={originalPerimeterRetained:oldBack.includes(silhouette)&&newBack.includes(silhouette),originalThreeRibsRetained:ribs.every(d=>oldBack.includes(d)&&newBack.includes(d)),mirrorTransformRetained:newBack.includes('translate(140 0) scale(-1 1)')};
async function bounds(svg){
 const {data,info}=await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const box={left:info.width,top:info.height,right:0,bottom:0};
 for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++)if(data[(y*info.width+x)*4+3]){box.left=Math.min(box.left,x);box.top=Math.min(box.top,y);box.right=Math.max(box.right,x+1);box.bottom=Math.max(box.bottom,y+1);}
 return box;
}
report.bounds={before:await bounds(oldArt),after:await bounds(newArt)};
async function png(svg,scale=1,box=null,bg='#eeeaf2'){
 let render=sharp(Buffer.from(svg),{density:72*scale});
 if(box){const [x,y,w,h]=box;render=render.extract({left:x*scale,top:y*scale,width:w*scale,height:h*scale});}
 return render.flatten({background:bg}).png().toBuffer();
}
async function board(file,cells,width,height){
 await sharp({create:{width,height,channels:4,background:'#eeeaf2'}}).composite(cells).png().toFile(path.join(evidence,file));
 report.images.push(file);
}
const label=(text,w)=>Buffer.from(`<svg width="${w}" height="24"><text x="8" y="17" font-family="Arial" font-size="12" fill="#50445b">${text}</text></svg>`);
await board('normal-before-after-1x.png',[{input:await png(oldArt),left:0,top:24},{input:await png(newArt),left:140,top:24},{input:label('R20 / 1x',140),left:0,top:0},{input:label('R21 / 1x',140),left:140,top:0}],280,250);
await board('wing-sleeve-before-after-6x.png',[{input:await png(oldArt,6,[14,65,112,69]),left:0,top:24},{input:await png(newArt,6,[14,65,112,69]),left:672,top:24},{input:label('R20 / wing + opaque sleeve / 6x',672),left:0,top:0},{input:label('R21 / wing + retained sleeve / 6x',672),left:672,top:0}],1344,438);
const isolation=[];
for(const [row,bg]of ['#f4f1f6','#292434'].entries())for(const [column,svg]of [oldBack,newBack].entries())isolation.push({input:await png(svg,4,[14,65,51,60],bg),left:column*204,top:row*264+24},{input:label((column?'R21':'R20')+' / '+(row?'dark':'light')+' / 4x',204),left:column*204,top:row*264});
await board('membrane-light-dark-before-after-4x.png',isolation,408,528);
const targetPanels=[];
for(const [row,id]of ['native-body-1','native-body-8','native-body-9'].entries()){
 const pose=manifest.poses[id];
 for(const [column,before]of [true,false].entries()){
  const markup=[];
  for(const [index,key]of order.entries()){
   const relative=pose.layers[key];
   const file=relative?path.join(workspace,'compatibility',relative):path.join(workspace,'parts',key+'.svg');
   const svg=key==='back'&&before?oldBack:await read(file);
   markup.push(namespace(strip(svg),'r21-gpt-'+row+'-'+column+'-'+index));
  }
  const full=wrap(markup.join(''));
  targetPanels.push({input:await png(full),left:column*140,top:row*250+24},{input:label(id+' / '+(before?'R20':'R21'),140),left:column*140,top:row*250});
  await fs.writeFile(path.join(evidence,id+'-'+(before?'before':'after')+'.svg'),full);
 }
}
await board('native-pose-author-diagnostics-1x.png',targetPanels,280,750);
const nativeFile=path.join(root,'../../qq-show-fashion/fashion/extracted/1001072-442.swf/frames/1.svg');
const nativeBytes=await fs.readFile(nativeFile);
report.nativeReference={source:path.relative(path.join(root,'../..'),nativeFile).replaceAll('\\','/'),sha256:sha(nativeBytes),region:[52,56,36,52],use:'Visual reference only: opaque cloth pressure areas and finite fold returns; no native paths copied into the new wing paint.'};
await board('native-opaque-cloth-reference-5x.png',[{input:await png(nativeBytes.toString(),5,[52,56,36,52]),left:0,top:24},{input:label('1001072-442 / cloth / 5x',180),left:0,top:0}],180,284);
report.referenceFiles=[];
for(const file of ['standard.jpg','a-pose.png','body-standard.png','drawing-study/01-hair.png','drawing-study/02-garment-parts.png','drawing-study/03-dressing-sequence.png','drawing-study/04-accessories.png'])report.referenceFiles.push({file:'ai-reference/gpt/'+file,sha256:sha(await fs.readFile(path.join(root,'../../ai-reference/gpt',file)))});
report.structuralValidation=manifest.structuralValidation;
report.artisticVerification='Author inspected listed 1x and closeups. Not an independent reviewer decision or a formal sampled round.';
await fs.writeFile(path.join(evidence,'verification.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({character:report.current.characterSha256,changedSourceLayers:report.changedSourceLayers.map(x=>x.file),poses:report.targetGeometry.length,targetGeometryUnchanged:report.targetGeometry.every(x=>x.unchanged&&x.bindingUnchanged),protectedComponents:report.protectedComponents,wingGeometry:report.wingGeometry,bounds:report.bounds,images:report.images}));

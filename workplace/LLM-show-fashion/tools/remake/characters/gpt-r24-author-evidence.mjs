import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,wrap,namespace} from '../../fashion-character.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),w=path.join(root,'ai-workspace/workspace/gpt'),out=path.join(root,'results/R24/gpt/author'),runtime=path.join(root,'ai-workspace/runtime');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const read=f=>fs.readFile(f,'utf8'),json=async f=>JSON.parse(await read(f)),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const old=await json(path.join(out,'before-compatibility-manifest.json')),m=await json(path.join(w,'compatibility/manifest.json')),live=await json(path.join(out,'baseline-live-descriptor.json'));
const before=await read(path.join(out,'before.svg')),after=await read(path.join(w,'character.svg')),topOld=await read(path.join(out,'before-top.svg')),topNew=await read(path.join(w,'parts/top.svg'));
const record={role:'gpt',round:'R24',status:'author_candidate_unscored',source:'R23 regional elbow/top observations and gp23-r-fabric, selected elbow return only',baseline:{characterSha256:sha(before),adoptedR23Sha256:sha(await fs.readFile(path.join(root,'results/R23/gpt/character.svg'))),inputHash:live.inputHash},currentCharacterSha256:sha(after),changedSvg:[],targets:[],protectedComponents:[],proofs:[]};
for(const[file,hash]of Object.entries(await json(path.join(out,'baseline-hashes.json')))){const current=sha(await fs.readFile(path.join(w,file)));if(current!==hash)record.changedSvg.push({file,before:hash,after:current});}
function component(svg,name){const at=svg.indexOf(`data-component="${name}"`);if(at<0)throw Error('Missing '+name);const start=svg.lastIndexOf('<g',at),open=svg.indexOf('>',at)+1;let depth=1;for(const part of svg.slice(open).matchAll(/<\/?g\b[^>]*>/g)){depth+=part[0].startsWith('</')?-1:part[0].endsWith('/>')?0:1;if(!depth)return svg.slice(start,open+part.index+part[0].length);}throw Error('Unclosed '+name);}
for(const name of ['gpt-r22-open-collar-crossed-bindings','gpt-r52-contacting-collar-return','gpt-r2-standard-sewn-collar-sleeve']){const a=component(topOld,name),b=component(topNew,name);record.protectedComponents.push({name,same:a===b,before:sha(a),after:sha(b)});}
const alphaCache=new Map();
async function alphaHash(svg){const hash=sha(svg);if(!alphaCache.has(hash))alphaCache.set(hash,sha(await sharp(Buffer.from(svg)).ensureAlpha().extractChannel('alpha').raw().toBuffer()));return alphaCache.get(hash);}
record.topAlpha={before:await alphaHash(topOld),after:await alphaHash(topNew)};
for(const[id,p]of Object.entries(m.poses)){
 const previous=old.poses[id],a=await read(path.join(runtime,live.compatibility.poses[id].layers.top)),b=await read(path.join(w,'compatibility',p.layers.top));
 record.targets.push({pose:id,targetGeometryHash:p.targetGeometryHash,sameGeometry:p.targetGeometryHash===previous.targetGeometryHash,sameBinding:JSON.stringify(p.binding)===JSON.stringify(previous.binding),sameTopAlpha:(await alphaHash(a))===(await alphaHash(b)),elbowComponent:[...b.matchAll(/data-component="(gpt-r24-[^"]+-compressed-inner-facing)"/g)].map(x=>x[1])});
}
async function bounds(svg){const{data,info}=await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({resolveWithObject:true});const b={left:info.width,top:info.height,right:0,bottom:0};for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++)if(data[(y*info.width+x)*4+3]){b.left=Math.min(b.left,x);b.top=Math.min(b.top,y);b.right=Math.max(b.right,x+1);b.bottom=Math.max(b.bottom,y+1);}return b;}
record.bounds={before:await bounds(before),after:await bounds(after)};record.structuralValidation=m.structuralValidation;
const label=(s,width)=>Buffer.from(`<svg width="${width}" height="24"><text x="6" y="17" font-family="Arial" font-size="11" fill="#50445b">${s}</text></svg>`);
async function png(svg,scale=1,box=null){let im=sharp(Buffer.from(svg),{density:72*scale});if(box){const[x,y,width,height]=box;im=im.extract({left:x*scale,top:y*scale,width:width*scale,height:height*scale});}return im.flatten({background:'#eeeaf2'}).png().toBuffer();}
async function board(file,cells,width,height){await sharp({create:{width,height,channels:4,background:'#eeeaf2'}}).composite(cells).png().toFile(path.join(out,file));record.proofs.push(file);}
await board('full-before-after-1x.png',[{input:label('R23 / 1x',140),left:0,top:0},{input:label('R24 / 1x',140),left:140,top:0},{input:await png(before),left:0,top:24},{input:await png(after),left:140,top:24}],280,250);
const body=await read(path.join(w,'parts/body.svg')),hands=await read(path.join(w,'parts/hands.svg'));
const dressed=top=>wrap(namespace(strip(body),'body')+namespace(strip(top),'top')+namespace(strip(hands),'hands'));
const local=[];for(const[row,pair]of [[before,after],[dressed(topOld),dressed(topNew)]].entries())for(const[column,svg]of pair.entries())local.push({input:label((column?'R24':'R23')+(row?' / actual body + top':' / F1')+' / 6x',174),left:column*174,top:row*204},{input:await png(svg,6,[81,77,29,30]),left:column*174,top:row*204+24});
await board('elbow-full-and-isolated-before-after-6x.png',local,348,408);
const poses=[];for(const[row,id]of ['native-body-2','native-body-8','native-body-9'].entries()){
 const p=m.poses[id],body=await read(path.join(w,'compatibility',p.layers.body)),hands=await read(path.join(w,'compatibility',p.layers.hands));
 for(const[column,top]of [await read(path.join(runtime,live.compatibility.poses[id].layers.top)),await read(path.join(w,'compatibility',p.layers.top))].entries()){
  const svg=wrap(namespace(strip(body),'body')+namespace(strip(top),'top')+namespace(strip(hands),'hands'));
  poses.push({input:label(id+' / '+(column?'R24':'R23')+' / 6x',174),left:column*174,top:row*198},{input:await png(svg,6,[81,83,29,29]),left:column*174,top:row*198+24});
 }
}
await board('native-elbow-family-before-after-6x.png',poses,348,594);
const nativePath=path.join(runtime,'native/top/n1.svg'),native=await read(nativePath),original=await sharp(path.join(root,'../../ai-reference/gpt/standard.jpg')).resize(140,226,{fit:'contain',background:'#eeeaf2'}).png().toBuffer();
await board('original-native-current-material-1x.png',[{input:label('ORIGINAL / 226 high',140),left:0,top:0},{input:original,left:0,top:24},{input:label('NATIVE TOP 1 / 1x',140),left:140,top:0},{input:await png(native),left:140,top:24},{input:label('R24 TOP / 1x',140),left:280,top:0},{input:await png(topNew),left:280,top:24}],420,250);
await board('native-thin-cloth-and-own-return-6x.png',[{input:label('1001072 narrow cloth return / 6x',204),left:0,top:0},{input:await png(native,6,[53,76,34,33]),left:0,top:24},{input:label('R24 own bent sleeve / 6x',204),left:204,top:0},{input:await png(dressed(topNew),6,[82,80,27,28]),left:204,top:24}],408,222);
record.nativeReference={file:path.relative(path.join(root,'../..'),nativePath).replaceAll('\\','/'),sha256:sha(native),source:'1001072-442 actual native-top-1',use:'Native short compressed cloth planes and narrow reflected return, compared at original 1x and exact 6x. Visual material reference, not the same sleeve or a copied pose.'};
record.sources=[];for(const file of ['ai-reference/gpt/standard.jpg','ai-reference/gpt/drawing-study/02-garment-parts.png','workplace/LLM-show-fashion/results/R23/gpt/review.json','workplace/LLM-show-fashion/results/R23/gpt/feedback.md','workplace/LLM-show-fashion/results/R23/gpt/browser/elbow.png','workplace/LLM-show-fashion/results/R23/gpt/browser/top.png'])record.sources.push({file,sha256:sha(await fs.readFile(path.join(root,'../..',file)))});
record.boundary='All new elbow paint clipped to retained fold shape and then to the existing sleeve panel/window. The source illustration supplies outer/inner sleeve order; the local fold direction follows the actual retained standard/native arm. No new sample or art score.';
await fs.writeFile(path.join(out,'verification.json'),JSON.stringify(record,null,2)+'\n');
console.log(JSON.stringify({current:record.currentCharacterSha256,changedSvg:record.changedSvg.map(x=>x.file),sameGeometry:record.targets.every(x=>x.sameGeometry&&x.sameBinding),allTopAlphaSame:record.topAlpha.before===record.topAlpha.after&&record.targets.every(x=>x.sameTopAlpha),protectedComponents:record.protectedComponents.every(x=>x.same),bounds:record.bounds,proofs:record.proofs}));

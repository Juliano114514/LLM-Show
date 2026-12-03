import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,wrap,namespace} from '../../fashion-character.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),w=path.join(root,'ai-workspace/workspace/gpt'),out=path.join(root,'results/R25/gpt/author'),runtime=path.join(root,'ai-workspace/runtime');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const read=f=>fs.readFile(f,'utf8'),json=async f=>JSON.parse(await read(f)),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const old=await json(path.join(out,'before-compatibility-manifest.json')),m=await json(path.join(w,'compatibility/manifest.json')),live=await json(path.join(out,'baseline-live-descriptor.json'));
const before=await read(path.join(out,'before.svg')),after=await read(path.join(w,'character.svg')),topBefore=await read(path.join(out,'before-top.svg')),topAfter=await read(path.join(w,'parts/top.svg'));
const record={role:'gpt',round:'R25',status:'final_author_candidate_unscored',sourceFinding:'gp24-waist with waist-band/cloth pressure relation only',baseline:{characterSha256:sha(before),adoptedR24Sha256:sha(await fs.readFile(path.join(root,'results/R24/gpt/character.svg'))),inputHash:live.inputHash},currentCharacterSha256:sha(after),changedSvg:[],targets:[],protectedComponents:[],newlyExposedBody:[],proofs:[]};
for(const[file,hash]of Object.entries(await json(path.join(out,'baseline-hashes.json')))){const current=sha(await fs.readFile(path.join(w,file)));if(current!==hash)record.changedSvg.push({file,before:hash,after:current});}
function component(svg,name){const at=svg.indexOf(`data-component="${name}"`);if(at<0)throw Error('Missing '+name);const start=svg.lastIndexOf('<g',at),open=svg.indexOf('>',at)+1;let depth=1;for(const part of svg.slice(open).matchAll(/<\/?g\b[^>]*>/g)){depth+=part[0].startsWith('</')?-1:part[0].endsWith('/>')?0:1;if(!depth)return svg.slice(start,open+part.index+part[0].length);}throw Error('Unclosed '+name);}
for(const name of ['gpt-r22-open-collar-crossed-bindings','gpt-r24-standard-compressed-inner-facing','gpt-r2-standard-sewn-collar-sleeve','gpt-r52-contacting-collar-return']){const a=component(topBefore,name),b=component(topAfter,name);record.protectedComponents.push({pose:'standard',name,same:a===b,before:sha(a),after:sha(b)});}
async function exposed(pose,a,b,body,registration=null){
 const raw=async s=>sharp(Buffer.from(s),{density:144}).ensureAlpha().raw().toBuffer({resolveWithObject:true});const[old,current,skin]=await Promise.all([raw(a),raw(b),raw(body)]),box={left:140,top:226,right:0,bottom:0};let count=0,outsideBody=0;
 for(let y=0;y<current.info.height;y++)for(let x=0;x<current.info.width;x++){const at=(y*current.info.width+x)*4;if(old.data[at+3]>192&&current.data[at+3]<32){count++;if(skin.data[at+3]<128)outsideBody++;box.left=Math.min(box.left,x/2);box.top=Math.min(box.top,y/2);box.right=Math.max(box.right,(x+1)/2);box.bottom=Math.max(box.bottom,(y+1)/2);}}
 const scale=registration?.scaleX??1,offset=registration?.offsetX??0;
 const probes=[[61.6,96],[78.9,96]].map(([x,y])=>{const px=Math.round((x*scale+offset)*2),py=y*2;return{point:[x*scale+offset,y],actualBodyAlpha:skin.data[(py*skin.info.width+px)*4+3]};});
 return{pose,newlyClearedSamples2x:count,outsideActualBodySamples2x:outsideBody,bounds:box,innerBindingProbes:probes,note:'Side cutouts also remove old loose cloth beyond the body silhouette; outside-body cleared samples are external air, not deleted body pixels. Inner binding probes locate the new supported edge on actual skin.'};
}
const body=await read(path.join(w,'parts/body.svg'));record.newlyExposedBody.push(await exposed('standard',topBefore,topAfter,body));
const targetTops=new Map();
for(const[id,p]of Object.entries(m.poses)){
 const previous=old.poses[id],a=await read(path.join(runtime,live.compatibility.poses[id].layers.top)),b=await read(path.join(w,'compatibility',p.layers.top)),body=await read(path.join(w,'compatibility',p.layers.body));targetTops.set(id,b);
 const registration=p.provenance.find(x=>x.kind==='own GPT local side-waist registration');
 record.targets.push({pose:id,targetGeometryHash:p.targetGeometryHash,sameGeometry:p.targetGeometryHash===previous.targetGeometryHash,sameBinding:JSON.stringify(p.binding)===JSON.stringify(previous.binding),waistRegistration:registration});
 const elbowName='gpt-r24-'+({'pose-0':'default-right','pose-1':'open-right','pose-3':'raised-right'}[p.binding.armFamily])+'-compressed-inner-facing';
 record.protectedComponents.push({pose:id,name:elbowName,same:component(a,elbowName)===component(b,elbowName)});
 record.newlyExposedBody.push(await exposed(id,a,b,body,registration));
}
async function bounds(svg){const{data,info}=await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({resolveWithObject:true});const b={left:info.width,top:info.height,right:0,bottom:0};for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++)if(data[(y*info.width+x)*4+3]){b.left=Math.min(b.left,x);b.top=Math.min(b.top,y);b.right=Math.max(b.right,x+1);b.bottom=Math.max(b.bottom,y+1);}return b;}
record.bounds={before:await bounds(before),after:await bounds(after)};record.structuralValidation=m.structuralValidation;
const label=(s,width)=>Buffer.from(`<svg width="${width}" height="24"><text x="6" y="17" font-family="Arial" font-size="11" fill="#50445b">${s}</text></svg>`);
async function png(svg,scale=1,box=null){let im=sharp(Buffer.from(svg),{density:72*scale});if(box){const[x,y,width,height]=box;im=im.extract({left:x*scale,top:y*scale,width:width*scale,height:height*scale});}return im.flatten({background:'#eeeaf2'}).png().toBuffer();}
async function board(file,cells,width,height){await sharp({create:{width,height,channels:4,background:'#eeeaf2'}}).composite(cells).png().toFile(path.join(out,file));record.proofs.push(file);}
await board('full-before-after-1x.png',[{input:label('R24 / 1x',140),left:0,top:0},{input:label('R25 / 1x',140),left:140,top:0},{input:await png(before),left:0,top:24},{input:await png(after),left:140,top:24}],280,250);
const bottom=await read(path.join(w,'parts/bottom.svg')),prop=await read(path.join(w,'parts/prop.svg')),hands=await read(path.join(w,'parts/hands.svg'));
const assembly=top=>wrap(namespace(strip(body),'body')+namespace(strip(bottom),'bottom')+namespace(strip(top),'top')+namespace(strip(hands),'hands')+namespace(strip(prop),'prop'));
const local=[];for(const[row,pair]of [[before,after],[assembly(topBefore),assembly(topAfter)]].entries())for(const[column,svg]of pair.entries())local.push({input:label((column?'R25':'R24')+(row?' / actual waist + skirt + objects':' / F1')+' / 6x',240),left:column*240,top:row*192},{input:await png(svg,6,[50,84,40,28]),left:column*240,top:row*192+24});
await board('waist-cuts-and-band-before-after-6x.png',local,480,384);
const all=[];for(const[index,[id,p]]of Object.entries(m.poses).entries()){
 const body=await read(path.join(w,'compatibility',p.layers.body)),bottom=await read(path.join(w,'compatibility',p.layers.bottom));
 const svg=wrap(namespace(strip(body),'body')+namespace(strip(bottom),'bottom')+namespace(strip(targetTops.get(id)),'top'));
 all.push({input:label(id.replace('native-body-','N')+' / actual waist / 3x',120),left:index%4*120,top:Math.floor(index/4)*111},{input:await png(svg,3,[51,85,40,29]),left:index%4*120,top:Math.floor(index/4)*111+24});
}
await board('all-twelve-waist-fits-3x.png',all,480,333);
const targetPairs=[];for(const[row,id]of ['native-body-1','native-body-3','native-body-7'].entries()){
 const p=m.poses[id],body=await read(path.join(w,'compatibility',p.layers.body)),bottom=await read(path.join(w,'compatibility',p.layers.bottom));
 for(const[column,top]of [await read(path.join(runtime,live.compatibility.poses[id].layers.top)),targetTops.get(id)].entries()){
  const svg=wrap(namespace(strip(body),'body')+namespace(strip(bottom),'bottom')+namespace(strip(top),'top'));
  targetPairs.push({input:label(id+' / '+(column?'R25':'R24')+' / 6x',240),left:column*240,top:row*198},{input:await png(svg,6,[50,84,40,29]),left:column*240,top:row*198+24});
 }
}
await board('native-waist-band-before-after-6x.png',targetPairs,480,594);
const nativePath=path.join(runtime,'native/top/n1.svg'),native=await read(nativePath),original=await sharp(path.join(root,'../../ai-reference/gpt/standard.jpg')).resize(140,226,{fit:'contain',background:'#eeeaf2'}).png().toBuffer();
await board('original-native-current-material-1x.png',[{input:label('ORIGINAL / 226 high',140),left:0,top:0},{input:original,left:0,top:24},{input:label('NATIVE TOP 1 / 1x',140),left:140,top:0},{input:await png(native),left:140,top:24},{input:label('R25 BODY + TOP / 1x',140),left:280,top:0},{input:await png(wrap(namespace(strip(body),'body')+namespace(strip(topAfter),'top'))),left:280,top:24}],420,250);
await board('native-cloth-edge-and-own-binding-6x.png',[{input:label('1001072 actual cloth edge / 6x',204),left:0,top:0},{input:await png(native,6,[53,82,34,26]),left:0,top:24},{input:label('R25 actual skin + binding / 6x',204),left:204,top:0},{input:await png(assembly(topAfter),6,[53,87,34,23]),left:204,top:24}],408,180);
record.nativeReference={file:path.relative(path.join(root,'../..'),nativePath).replaceAll('\\','/'),sha256:sha(native),source:'1001072-442 actual native-top-1',use:'Visual native narrow cloth edge, short returned plane and load-related reflection at actual 1x/6x; not a native waist-cut template.'};
record.sources=[];for(const file of ['ai-reference/gpt/standard.jpg','ai-reference/gpt/drawing-study/02-garment-parts.png','workplace/LLM-show-fashion/results/R24/gpt/review.json','workplace/LLM-show-fashion/results/R24/gpt/feedback.md'])record.sources.push({file,sha256:sha(await fs.readFile(path.join(root,'../..',file)))});
record.boundary='Cut regions stop at y101.9 above the retained hip/underwear band. Exposed skin comes from unchanged actual body. Source side-lacing decorative nodes remain simplified; no hidden back reconstruction or full finding closure claimed. Final R25 author delivery only.';
await fs.writeFile(path.join(out,'verification.json'),JSON.stringify(record,null,2)+'\n');
console.log(JSON.stringify({current:record.currentCharacterSha256,changedSvg:record.changedSvg.map(x=>x.file),sameGeometry:record.targets.every(x=>x.sameGeometry&&x.sameBinding),protected:record.protectedComponents.every(x=>x.same),exposed:record.newlyExposedBody,bounds:record.bounds,proofs:record.proofs}));

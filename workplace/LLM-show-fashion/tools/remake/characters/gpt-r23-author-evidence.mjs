import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,wrap,namespace} from '../../fashion-character.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),w=path.join(root,'ai-workspace/workspace/gpt'),out=path.join(root,'results/R23/gpt/author'),runtime=path.join(root,'ai-workspace/runtime');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const read=f=>fs.readFile(f,'utf8'),json=async f=>JSON.parse(await read(f)),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const frozen=(await json(path.join(runtime,'review-rounds/round-82/catalog.json'))).characters.find(c=>c.id==='gpt');
const oldManifest=await json(path.join(out,'before-compatibility-manifest.json')),m=await json(path.join(w,'compatibility/manifest.json'));
const before=await read(path.join(out,'before.svg')),after=await read(path.join(w,'character.svg'));
const record={role:'gpt',round:'R23',sourceFinding:'GP22-02 leg straps only',status:'author_candidate_unscored',baseline:{character:sha(before),adoptedR22:sha(await fs.readFile(path.join(root,'results/R22/gpt/character.svg'))),frozen82InputHash:frozen.inputHash},currentCharacterSha256:sha(after),changedSvg:[],newCompatibilityBottoms:[],targets:[],clothPreservation:[],proofs:[]};
for(const [file,hash]of Object.entries(await json(path.join(out,'baseline-hashes.json')))){
 const current=sha(await fs.readFile(path.join(w,file)));if(current!==hash)record.changedSvg.push({file,before:hash,after:current});
}
function component(svg,name){
 const at=svg.indexOf(`data-component="${name}"`);if(at<0)throw Error('Component missing '+name);
 const start=svg.lastIndexOf('<g',at),open=svg.indexOf('>',at)+1;let depth=1;
 for(const match of svg.slice(open).matchAll(/<\/?g\b[^>]*>/g)){depth+=match[0].startsWith('</')?-1:match[0].endsWith('/>')?0:1;if(!depth)return svg.slice(start,open+match.index+match[0].length);}
 throw Error('Unclosed component '+name);
}
const garment='gpt-r2-sewn-high-slit-gown';
const canonicalGarment=s=>s.replaceAll('gpt-part-bottom-','');
const oldBottom=await read(path.join(out,'before-bottom.svg')),newBottom=await read(path.join(w,'parts/bottom.svg'));
record.clothPreservation.push({pose:'standard',same:component(oldBottom,garment)===component(newBottom,garment)});
const targetMarkup=new Map();
for(const [id,p]of Object.entries(m.poses)){
 const old=oldManifest.poses[id],oldPath=frozen.compatibility.poses[id].layers.bottom||frozen.layers.bottom;
 const current=await read(path.join(w,'compatibility',p.layers.bottom)),previous=await read(path.join(runtime,oldPath));targetMarkup.set(id,current);
 record.targets.push({pose:id,targetGeometryHash:p.targetGeometryHash,sameGeometry:p.targetGeometryHash===old.targetGeometryHash,sameBinding:JSON.stringify(p.binding)===JSON.stringify(old.binding),registration:p.provenance.find(x=>x.kind==='own GPT thigh bindings')?.registration});
 const previousCloth=component(previous,garment),currentCloth=component(current,garment);
 record.clothPreservation.push({pose:id,same:canonicalGarment(previousCloth)===canonicalGarment(currentCloth),sameBytes:previousCloth===currentCloth,normalization:'Only the standard per-part SVG id prefix gpt-part-bottom- is removed; paths, paint, order and all other attributes stay exact.',previousSource:oldPath});
 if(!old.layers.bottom)record.newCompatibilityBottoms.push({pose:id,reason:'Existing standard cloth fallback retained verbatim; explicit target bottom now prevents the new standard-position garter from being inherited.'});
}
record.structuralValidation=m.structuralValidation;
async function bounds(svg){const{data,info}=await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({resolveWithObject:true});const b={left:info.width,top:info.height,right:0,bottom:0};for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++)if(data[(y*info.width+x)*4+3]){b.left=Math.min(b.left,x);b.top=Math.min(b.top,y);b.right=Math.max(b.right,x+1);b.bottom=Math.max(b.bottom,y+1);}return b;}
record.bounds={before:await bounds(before),after:await bounds(after)};
const label=(s,width)=>Buffer.from(`<svg width="${width}" height="24"><text x="6" y="17" font-family="Arial" font-size="11" fill="#50445b">${s}</text></svg>`);
async function png(svg,scale=1,box=null){let im=sharp(Buffer.from(svg),{density:72*scale});if(box){const[x,y,width,height]=box;im=im.extract({left:x*scale,top:y*scale,width:width*scale,height:height*scale});}return im.flatten({background:'#eeeaf2'}).png().toBuffer();}
async function board(file,cells,width,height){await sharp({create:{width,height,channels:4,background:'#eeeaf2'}}).composite(cells).png().toFile(path.join(out,file));record.proofs.push(file);}
await board('full-before-after-1x.png',[{input:label('R22 / 1x',140),left:0,top:0},{input:label('R23 / 1x',140),left:140,top:0},{input:await png(before),left:0,top:24},{input:await png(after),left:140,top:24}],280,250);
const sourceLeg=await read(path.join(w,'anatomy-parts/front-leg.svg'));
const newGarter=component(newBottom,'gpt-r23-standard-wrapped-thigh-bands');
const isolated=wrap(namespace(strip(sourceLeg),'leg')+namespace(newGarter,'garter'));
const local=[];
for(const[column,svg]of [before,after,isolated].entries())local.push({input:label(['R22 / full','R23 / full','R23 / actual leg + bands'][column]+' / 8x',200),left:column*200,top:0},{input:await png(svg,8,[51,124,25,30]),left:column*200,top:24});
await board('garter-occlusion-and-wrap-8x.png',local,600,264);
const contacts=[];
for(const[index,[id,p]]of Object.entries(m.poses).entries()){
 const leg=await read(path.join(w,'compatibility',p.anatomy['front-leg'])),garter=component(targetMarkup.get(id),'gpt-r23-'+id+'-wrapped-thigh-bands');
 const svg=wrap(namespace(strip(leg),'leg')+namespace(garter,'garter'));
 contacts.push({input:label(id.replace('native-body-','N')+' / actual thigh / 2x',170),left:index%4*170,top:Math.floor(index/4)*134},{input:await png(svg,2,[20,110,85,55]),left:index%4*170,top:Math.floor(index/4)*134+24});
}
await board('all-twelve-registered-thighs-2x.png',contacts,680,402);
const dressed=[];
for(const[row,id]of ['native-body-1','native-body-2','native-body-3','native-body-6','native-body-7'].entries()){
 const p=m.poses[id],body=await read(path.join(w,'compatibility',p.layers.body)),oldPath=frozen.compatibility.poses[id].layers.bottom||frozen.layers.bottom;
 for(const[column,bottom]of [await read(path.join(runtime,oldPath)),targetMarkup.get(id)].entries()){
  const svg=wrap(namespace(strip(body),'body')+namespace(strip(bottom),'bottom'));
  dressed.push({input:label(id+' / '+(column?'R23':'R22')+' / 3x',255),left:column*255,top:row*189},{input:await png(svg,3,[20,110,85,55]),left:column*255,top:row*189+24});
 }
}
await board('native-skirt-occlusion-before-after-3x.png',dressed,510,945);
const nativeFile=path.join(runtime,'native/shoe-physical/1013420-415.svg'),native=await read(nativeFile);
const original=await sharp(path.join(root,'../../ai-reference/gpt/standard.jpg')).resize(140,226,{fit:'contain',background:'#eeeaf2'}).png().toBuffer();
await board('source-native-current-material-1x.png',[{input:label('ORIGINAL / 226 high',140),left:0,top:0},{input:original,left:0,top:24},{input:label('NATIVE 1013420 / 1x',140),left:140,top:0},{input:await png(native),left:140,top:24},{input:label('R23 / 1x',140),left:280,top:0},{input:await png(after),left:280,top:24}],420,250);
await board('native-band-and-own-wrap-6x.png',[{input:label('1013420 actual ankle strap / 6x',210),left:0,top:0},{input:await png(native,6,[68,199,31,23]),left:0,top:24},{input:label('R23 source leg + thigh bands / 6x',210),left:210,top:0},{input:await png(isolated,6,[55,126,16,23]),left:210,top:24}],420,162);
record.nativeReference={file:path.relative(path.join(root,'../..'),nativeFile).replaceAll('\\','/'),sha256:sha(native),use:'Actual 1013420-415 ankle strap: compare native narrow opaque-band edge, contact shade and interrupted highlight at unchanged 1x/6x. Visual material reference only; no shoe/skin paths copied as visible thigh ornament.'};
record.sources=[];for(const file of ['ai-reference/gpt/standard.jpg','ai-reference/gpt/drawing-study/04-accessories.png','workplace/LLM-show-fashion/results/R22/gpt/review.json'])record.sources.push({file,sha256:sha(await fs.readFile(path.join(root,'../..',file)))});
record.standardRegistration=(await json(path.join(w,'analysis.json'))).r23LegGarter;
record.evidenceBoundary='Author diagnostics, no new formal sample. The upper strap is partly covered by the retained current slit; no cloth boundary is moved to display it. Native ankle strap is a material comparison, not a claimed native garter template.';
await fs.writeFile(path.join(out,'verification.json'),JSON.stringify(record,null,2)+'\n');
console.log(JSON.stringify({character:record.currentCharacterSha256,changedSvg:record.changedSvg.map(x=>x.file),newCompatibilityBottoms:record.newCompatibilityBottoms.map(x=>x.pose),geometry:record.targets.every(x=>x.sameGeometry&&x.sameBinding),allClothPreserved:record.clothPreservation.every(x=>x.same),bounds:record.bounds,structural:record.structuralValidation,proofs:record.proofs}));

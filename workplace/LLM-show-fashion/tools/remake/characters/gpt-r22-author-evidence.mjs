import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,wrap,namespace} from '../../fashion-character.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const w=path.join(root,'ai-workspace/workspace/gpt'),out=path.join(root,'results/R22/gpt/author'),runtime=path.join(root,'ai-workspace/runtime');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const read=f=>fs.readFile(f,'utf8'),json=async f=>JSON.parse(await read(f)),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const frozen=(await json(path.join(runtime,'review-rounds/round-81/catalog.json'))).characters.find(c=>c.id==='gpt');
const before=await read(path.join(out,'before.svg')),after=await read(path.join(w,'character.svg'));
const oldManifest=await json(path.join(out,'before-compatibility-manifest.json')),manifest=await json(path.join(w,'compatibility/manifest.json'));
const record={round:'R22',role:'gpt',sourceFinding:'GP21-03',status:'author_candidate_unscored',baseline:{workspaceCharacterSha256:sha(before),adoptedR21CharacterSha256:sha(await fs.readFile(path.join(root,'results/R21/gpt/character.svg'))),frozen81InputHash:frozen.inputHash},currentCharacterSha256:sha(after),changedSvg:[],targets:[],proofs:[]};
for(const [file,old]of Object.entries(await json(path.join(out,'baseline-hashes.json')))){
 const current=sha(await fs.readFile(path.join(w,file)));
 if(current!==old)record.changedSvg.push({file,before:old,after:current});
}
for(const [id,p]of Object.entries(manifest.poses))record.targets.push({id,targetGeometryHash:p.targetGeometryHash,sameGeometry:p.targetGeometryHash===oldManifest.poses[id].targetGeometryHash,sameBinding:JSON.stringify(p.binding)===JSON.stringify(oldManifest.poses[id].binding)});
record.structuralValidation=manifest.structuralValidation;
async function bounds(svg){
 const {data,info}=await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({resolveWithObject:true});const b={left:info.width,top:info.height,right:0,bottom:0};
 for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++)if(data[(y*info.width+x)*4+3]){b.left=Math.min(b.left,x);b.top=Math.min(b.top,y);b.right=Math.max(b.right,x+1);b.bottom=Math.max(b.bottom,y+1);}
 return b;
}
record.bounds={before:await bounds(before),after:await bounds(after)};
const label=(s,width)=>Buffer.from(`<svg width="${width}" height="24"><text x="7" y="17" font-family="Arial" font-size="12" fill="#50445b">${s}</text></svg>`);
async function png(svg,scale=1,box=null){let im=sharp(Buffer.from(svg),{density:72*scale});if(box){const[x,y,b,h]=box;im=im.extract({left:x*scale,top:y*scale,width:b*scale,height:h*scale});}return im.flatten({background:'#eeeaf2'}).png().toBuffer();}
async function board(file,cells,width,height){await sharp({create:{width,height,channels:4,background:'#eeeaf2'}}).composite(cells).png().toFile(path.join(out,file));record.proofs.push(file);}
await board('full-before-after-1x.png',[{input:label('R21 / 1x',140),left:0,top:0},{input:label('R22 / 1x',140),left:140,top:0},{input:await png(before),left:0,top:24},{input:await png(after),left:140,top:24}],280,250);
const body=await read(path.join(w,'parts/body.svg')),hands=await read(path.join(w,'parts/hands.svg'));
const topBefore=await read(path.join(out,'before-top.svg')),topAfter=await read(path.join(w,'parts/top.svg'));
const isolated=top=>wrap(namespace(strip(body),'body')+namespace(strip(top),'top')+namespace(strip(hands),'hands'));
const cells=[];
for(const[row,pair]of [[before,after],[isolated(topBefore),isolated(topAfter)]].entries())for(const[column,svg]of pair.entries())cells.push({input:label((column?'R22':'R21')+(row?' / body + top + actual hands':' / F1')+' / 8x',304),left:column*304,top:row*256},{input:await png(svg,8,[50,51,38,29]),left:column*304,top:row*256+24});
await board('collar-chest-before-after-8x.png',cells,608,512);
const nativePanels=[];
for(const[row,id]of ['native-body-2','native-body-8','native-body-9'].entries()){
 const p=manifest.poses[id];
 for(const[column,old]of [true,false].entries()){
  const body=await read(path.join(w,'compatibility',p.layers.body)),hands=await read(path.join(w,'compatibility',p.layers.hands));
  const top=old?await read(path.join(runtime,frozen.compatibility.poses[id].layers.top)):await read(path.join(w,'compatibility',p.layers.top));
  const svg=wrap(namespace(strip(body),'pose-body')+namespace(strip(top),'pose-top')+namespace(strip(hands),'pose-hands'));
  nativePanels.push({input:label(id+' '+p.binding.armFamily+' / '+(old?'R21':'R22'),252),left:column*252,top:row*198},{input:await png(svg,6,[48,51,42,29]),left:column*252,top:row*198+24});
 }
}
await board('native-collar-attachments-6x.png',nativePanels,504,594);
record.sources=[];
for(const [file,use]of [['ai-reference/gpt/standard.jpg','Visible collar ties and skin opening: original crop [1050,900,800,950].'],['ai-reference/gpt/drawing-study/02-garment-parts.png','Detail 1: separate collar, crossed bindings, diamond slider and chest attachment.'],['ai-reference/gpt/drawing-study/03-dressing-sequence.png','Base garment versus later sleeves/drapes; no extra layer invented.'],['workplace/LLM-show-fashion/results/R21/gpt/review.json','Signed GP21-03 action/regression.']])record.sources.push({file,sha256:sha(await fs.readFile(path.join(root,'../..',file))),use});
record.materialMethod='Two masked collar-side openings reveal actual existing body, not repainted skin; two separate narrow silk bindings, a diamond slider, short contact rims and unequal bust attachment folds. Opaque collar/sleeves and R21 back remain.';
record.examination='Author must inspect full-before-after-1x, collar-chest-before-after-8x and native-collar-attachments-6x before handoff. No independent art judgment or new sample.';
await fs.writeFile(path.join(out,'verification.json'),JSON.stringify(record,null,2)+'\n');
console.log(JSON.stringify({characterSha256:record.currentCharacterSha256,changedSvg:record.changedSvg.map(x=>x.file),targets:record.targets.length,sameTargetGeometry:record.targets.every(x=>x.sameGeometry&&x.sameBinding),bounds:record.bounds,structuralValidation:record.structuralValidation,proofs:record.proofs}));

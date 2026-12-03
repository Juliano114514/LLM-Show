import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const research=path.join(root,'ai-workspace/workspace/research/native-material-units');
const out=path.join(root,'ai-workspace/workspace/qwen/r10/native-study');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const choices=[
 ['hair-curl-s-return','1014731-482','Curled lock has an outer bend, inner valley and a narrower returning tip; fibres follow each turn.'],
 ['hair-brown-gradient-turn','1026875-482','Long locks separate into unequal-width reflected strands, with dark valleys and tapered exits.'],
 ['cloth-white-pressure-fork','1001072-442','Short converging waist/chest pressure folds; highlights terminate before the contact shadow.'],
 ['cloth-red-sleeve-return','1017384-448','Sleeve return separates a narrow lit rim from the dark turned underside near a real arm joint.'],
 ['cloth-black-pressure-return','1031454-442','Selective short contact shadows and reflected edges at the neck/chest/sleeve.'],
];
await fs.mkdir(out,{recursive:true});
const panels=[],sources=[];
for(const [i,[unit,id,observation]] of choices.entries()){
 const metadata=JSON.parse(await fs.readFile(path.join(research,'units',unit,'metadata.json'),'utf8'));
 const file=path.join(research,'sources',id,'original-frame.svg'),bytes=await fs.readFile(file);
 const full=await sharp(bytes,{density:216}).png().toBuffer();
 const [left,top,right,bottom]=metadata.nativeBounds;
 const x=Math.max(0,Math.floor(left-2)),y=Math.max(0,Math.floor(top-2));
 const width=Math.min(140-x,Math.ceil(right+2)-x),height=Math.min(226-y,Math.ceil(bottom+2)-y);
 const region=await sharp(bytes,{density:432}).extract({left:x*6,top:y*6,width:width*6,height:height*6}).png().toBuffer();
 await fs.writeFile(path.join(out,id+'-original.svg'),bytes);
 await fs.writeFile(path.join(out,id+'-original-3x.png'),full);
 await fs.writeFile(path.join(out,id+'-region-6x.png'),region);
 const title=Buffer.from(`<svg width="420" height="32"><text x="210" y="23" text-anchor="middle" font-family="Arial" font-size="17" fill="#443e55">${id} / ${metadata.source.shapeId} p${metadata.path}.s${metadata.subpath}</text></svg>`);
 panels.push({input:title,left:i*420,top:0},{input:full,left:i*420,top:38});
 sources.push({id,unit,sourceFrame:path.relative(root,file),sourceFrameSha256:sha(bytes),shape:metadata.source.shapeId,placedPath:metadata.path,subpath:metadata.subpath,region:[x,y,width,height],observation,derivation:id==='1014731-482'?'R10 newly derives left/right curl groups from this source family; exact raw SVG and transforms are separately recorded below.':'Visual construction reference; no new geometry from this region is transplanted.'});
}
await sharp({create:{width:choices.length*420,height:724,channels:4,background:'#eeebf3'}}).composite(panels).png().toFile(path.join(out,'native-examples.png'));
await fs.writeFile(path.join(out,'sources.json'),JSON.stringify({purpose:'Exact original native frames and named regions for R10 Qwen hair and cloth observation; no scores.',sources},null,2)+'\n');
console.log(JSON.stringify(sources.map(s=>({id:s.id,shape:s.shape,region:s.region}))));

// Exact native pieces visible in the signed R09 material board.
const ledger=JSON.parse(await fs.readFile(path.join(root,'results/R09/qwen/browser/evidence.json'),'utf8'));
const actual=[];
for(const [slot,sourceId,roi,observation] of [
 ['front-hair','1012245-482',[72,33,39,72],'Unequal stacked ponytail curls: small inner valleys, broken reflections and fine locks return at different heights.'],
 ['front-hair','1017387-482',[44,20,52,39],'Short locks have unequal pointed ends and selective narrow reflection at the ear/temple.'],
 ['bottom','1015358-421',[45,90,51,38],'Waist-loaded black skirt has short pinched valleys and alternating returned hem faces rather than full-height stripes.']
]){
 const layer=ledger.materialComparables.flatMap(x=>x.layers).find(l=>l.source==='native'&&l.slot===slot&&l.sourceIds?.includes(sourceId));
 if(!layer)throw Error('Missing signed native comparison '+sourceId);
 const file=path.resolve(root,'ai-workspace/runtime','.'+layer.path),bytes=await fs.readFile(file);
 if(sha(bytes)!==layer.sha256)throw Error('Frozen native source mismatch');
 const full=await sharp(bytes,{density:216}).png().toBuffer(),[x,y,w,h]=roi;
 const region=await sharp(bytes,{density:432}).extract({left:x*6,top:y*6,width:w*6,height:h*6}).png().toBuffer();
 await fs.writeFile(path.join(out,sourceId+'-frozen.svg'),bytes);
 await fs.writeFile(path.join(out,sourceId+'-frozen-3x.png'),full);
 await fs.writeFile(path.join(out,sourceId+'-region-6x.png'),region);
 actual.push({id:sourceId,sourceFrame:path.relative(root,file),sourceFrameSha256:sha(bytes),shape:'signed native component',placedPath:null,subpath:null,region:roi,observation,derivation:'Visual reference only; no new geometry transplant.'});
}
await fs.writeFile(path.join(out,'sources.json'),JSON.stringify({purpose:'Exact R10 hair and cloth construction references; author evidence only.',sources:[...sources,...actual]},null,2)+'\n');

const borrowing=[];
for(const [id,regions,transforms] of [
 ['1014731-482',[[0,38,65,48],[72,47,29,39]],['translate(54 45) rotate(12) scale(1.35 1.75) translate(-54 -38)','translate(89 51) rotate(-18) scale(1.65 1.68) translate(-83 -47)']],
 ['1012245-482',[[75,48,28,43]],['translate(96 65) rotate(-15) scale(1.05 1.12) translate(-78 -48)']]
]){
 const file=path.resolve(root,'../../qq-show-fashion/fashion/extracted',id+'.swf/frames/1.svg'),bytes=await fs.readFile(file);
 await fs.writeFile(path.join(out,id+'-borrowed-raw.svg'),bytes);
 await sharp(bytes,{density:216}).png().toFile(path.join(out,id+'-borrowed-raw-3x.png'));
 for(const [i,[x,y,w,h]] of regions.entries())await sharp(bytes,{density:432}).extract({left:x*6,top:y*6,width:w*6,height:h*6}).png().toFile(path.join(out,id+'-borrowed-region-'+i+'-6x.png'));
 borrowing.push({id,rawSvg:path.relative(root,file),rawSvgSha256:sha(bytes),regions,transforms,palette:'Blue-purple luminance mapping in qwen-hair.mjs',ownership:'back-hair only; crop root ends under retained crown/authored root bridges; actual native vector contours, gradients and fine fibres retained.'});
}
const ledgerFile=path.join(out,'sources.json'),records=JSON.parse(await fs.readFile(ledgerFile,'utf8'));
records.newNativeBorrowing=borrowing;
await fs.writeFile(ledgerFile,JSON.stringify(records,null,2)+'\n');

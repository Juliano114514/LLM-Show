import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const research=path.join(root,'ai-workspace/workspace/research/native-material-units');
const out=path.join(root,'ai-workspace/workspace/qwen/r07/released/native-study');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const choices=[
 ['cloth-white-pressure-fork','1001072-442','Waist/side pressure forks beneath the fitted chest; short converging creases and light cloth turns.'],
 ['cloth-gown-long-gradient','1017290-421','Waist-loaded folds widen and separate toward the hem; local reflected planes.'],
 ['cloth-ruffle-return-plane','1018139-421','Upper flap casts a narrow shadow on a separate returned lower face.'],
 ['cloth-black-pressure-return','1031454-442','Neck/chest/upper-sleeve contact; short dark returns and selective edge light.'],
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
 sources.push({id,unit,sourceFrame:path.relative(root,file),sourceFrameSha256:sha(bytes),shape:metadata.source.shapeId,placedPath:metadata.path,subpath:metadata.subpath,region:[x,y,width,height],observation,derivation:'Visual construction reference. New Qwen skirt paths are authored for its own panels; none of these source patches is pasted into the new skirt.'});
}
await sharp({create:{width:1680,height:724,channels:4,background:'#eeebf3'}}).composite(panels).png().toFile(path.join(out,'native-cloth-examples.png'));
await fs.writeFile(path.join(out,'sources.json'),JSON.stringify({purpose:'Exact original native frames and named regions for R07 Qwen cloth observation; no scores.',sources},null,2)+'\n');
console.log(JSON.stringify(sources.map(s=>({id:s.id,shape:s.shape,region:s.region}))));

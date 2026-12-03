// Original footwear close-ups, preserving paired source stage registration.
// This produces research evidence only, never a wardrobe or an art score.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const publicRoot=path.join(root,'ai-workspace/runtime');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');
const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const catalog=JSON.parse(await fs.readFile(path.join(publicRoot,'catalog.json'),'utf8'));
const shoes=catalog.slots.find(slot=>slot.id==='shoes').native;
const out=path.join(root,'ai-workspace/workspace/research/footwear-native-closeups');await fs.mkdir(out);
const layers=[],records=[];
for(let i=0;i<shoes.length;i++){
 const item=shoes[i],source=path.resolve(publicRoot,'.'+item.src),bytes=await fs.readFile(source);
 const physicalParts=[];
 for(const part of item.physicalParts){const physical=path.resolve(publicRoot,'.'+part.src),physicalBytes=await fs.readFile(physical);if(hash(physicalBytes)!==part.svgSha256)throw new Error('Changed original physical shoe '+part.source);physicalParts.push({...part,retainedPath:physical});}
 // SVG is rasterized directly at six times stage size. This is a documented
 // detail crop, not a new garment silhouette or an interpretation of foot pose.
 const png=await sharp(bytes,{density:432}).resize(840,1356).extract({left:0,top:1050,width:840,height:306}).png().toBuffer();
 const file=`${item.id}-6x.png`;await fs.writeFile(path.join(out,file),png);
 const x=i%3*880,y=Math.floor(i/3)*390;
 const title=Buffer.from(`<svg width="880" height="65"><text x="440" y="25" text-anchor="middle" font-family="Arial" font-size="17" fill="#493c52">N${i+1} / ${item.sources.join(' + ')}</text><text x="440" y="49" text-anchor="middle" font-family="Arial" font-size="12" fill="#75647e">ORIGINAL PAIR / STAGE y175-226 / 6x / NO POSE OFFSET APPLIED</text></svg>`);
 layers.push({input:title,left:x,top:y},{input:png,left:x+20,top:y+70});
 records.push({id:item.id,label:item.label,sources:item.sources,source,pairedSvgSha256:hash(bytes),physicalParts,cropStage:{x:0,y:175,width:140,height:51},scale:6,png:file,pngSha256:hash(png)});
}
const overview=await sharp({create:{width:2640,height:Math.ceil(shoes.length/3)*390,channels:4,background:'#eeebf2'}}).composite(layers).png().toBuffer();
await fs.writeFile(path.join(out,'original-footwear-6x.png'),overview);
await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify({scope:'Twelve unchanged original paired shoe component close-ups. Actual source vectors and physical-source SVG SHA verified; original stage placement retained. y175-226 crop may omit the upper portion of long straps. No body pose offset is applied, no character edits, no new native candidate, no art grade.',nativeHashObserved:catalog.nativeHash,overviewSha256:hash(overview),items:records},null,2)+'\n');
console.log(JSON.stringify({out,pairs:records.length,sourcePhysicalSvgHashesVerified:records.every(item=>item.physicalParts.length===2),nativeCatalogChanged:false,artScores:false}));

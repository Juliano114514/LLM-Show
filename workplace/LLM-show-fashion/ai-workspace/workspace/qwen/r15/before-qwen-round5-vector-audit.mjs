import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),runtime=path.join(root,'ai-workspace/runtime'),role=path.join(root,'ai-workspace/workspace/qwen'),out=path.join(role,'round5');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const catalog=JSON.parse(await fs.readFile(path.join(runtime,'review-rounds/round-34/catalog.json'),'utf8')),frozen=catalog.characters.find(c=>c.id==='qwen');
await fs.mkdir(out,{recursive:true});
const evidence=[];
for(const [key,crop] of [['front-hair',[47,16,47,106]],['top',[86,86,44,105]],['bottom',[73,90,35,59]]]){
 const oldFile=path.resolve(runtime,'.'+frozen.layers[key]),newFile=path.join(role,'parts',key+'.svg'),oldBytes=await fs.readFile(oldFile),newBytes=await fs.readFile(newFile),[x,y,w,h]=crop;
 const cut=bytes=>sharp(bytes,{density:432}).extract({left:x*6,top:y*6,width:w*6,height:h*6}).png().toBuffer();
 const cw=w*6+30,ch=h*6+60,label=s=>Buffer.from(`<svg width="${cw}" height="36"><text x="${cw/2}" y="24" text-anchor="middle" font-family="Arial" font-size="14">${s}</text></svg>`);
 await sharp({create:{width:cw*2,height:ch,channels:4,background:'#eeebf2'}}).composite([{input:label('R34 FROZEN / '+key),left:0,top:0},{input:await cut(oldBytes),left:15,top:46},{input:label('ROUND5 / SCORE PENDING'),left:cw,top:0},{input:await cut(newBytes),left:cw+15,top:46}]).png().toFile(path.join(out,key+'-vector-comparison.png'));
 evidence.push({key,crop,sourceFile:oldFile,sourceSha256:sha(oldBytes),currentFile:newFile,currentSha256:sha(newBytes),render:'Both actual SVGs at6x, equal source coordinate crop; no raster enlargement.'});
}
await fs.writeFile(path.join(out,'vector-comparison-sources.json'),JSON.stringify({sourceRound:34,evidence,score:null},null,2)+'\n');

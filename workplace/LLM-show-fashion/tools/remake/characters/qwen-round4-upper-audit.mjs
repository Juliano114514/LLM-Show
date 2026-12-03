import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {wrap,strip,namespace} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),runtime=path.join(root,'ai-workspace/runtime'),role=path.join(root,'ai-workspace/workspace/qwen');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const study=JSON.parse(await fs.readFile(path.join(root,'results/archived/rounds/qwen/round-31/standard-study/study.json'),'utf8'));
const oldParts=[];
for(const [i,layer] of study.standardLayers.entries()){
 const bytes=await fs.readFile(path.resolve(runtime,'.'+layer.src));if(sha(bytes)!==layer.sha256)throw new Error('Frozen R31 standard layer changed');
 oldParts.push(namespace(strip(bytes.toString()),'qw-r4-before-'+i));
}
const oldSvg=Buffer.from(wrap(oldParts.join(''))),newSvg=await fs.readFile(path.join(role,'mannequin.svg'));
const crop=bytes=>sharp(bytes,{density:864}).extract({left:32*12,top:66*12,width:34*12,height:31*12}).png().toBuffer();
const label=s=>Buffer.from(`<svg width="440" height="40"><text x="220" y="26" text-anchor="middle" font-family="Arial" font-size="15">${s}</text></svg>`);
await sharp({create:{width:880,height:430,channels:4,background:'#eeebf2'}}).composite([
 {input:label('R31 FROZEN VECTOR / PALM-WRIST'),left:0,top:0},{input:await crop(oldSvg),left:16,top:48},
 {input:label('ROUND4 / SAME GRASP / ONE CONTOUR'),left:440,top:0},{input:await crop(newSvg),left:456,top:48}
]).png().toFile(path.join(role,'round4/standard-hand-vector-comparison.png'));
await fs.writeFile(path.join(role,'round4/standard-hand-vector-evidence.json'),JSON.stringify({sourceRound:31,sourceStudyLayers:study.standardLayers,sourceCompositeSha256:sha(oldSvg),currentMannequinSha256:sha(newSvg),render:'Both are actual vector renders at12x, same source-coordinate crop x32..66/y66..97; no raster upscaling or source art edits.',score:null},null,2)+'\n');

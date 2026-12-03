// Recover only byte-identical bodies belonging to the already-applied manifest.
// Author previews may advance independently and must never leak into a review.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {toPixelSvg} from './pixel-svg.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const manifestFile=path.join(root,'ai-workspace/runtime/assets-classic/manifest.json');
const manifest=JSON.parse(await fs.readFile(manifestFile,'utf8'));
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const result=[];
for(const record of manifest.remake.characters){
  const candidates=[`ai-workspace/runtime/assets-classic/${record.id}/remake/body.png`,`ai-workspace/runtime/assets-classic/native-review/bodies/${record.id}.png`,`ai-workspace/previews/classic/remake/${record.id}/revision-01/01-body.png`,`ai-workspace/previews/classic/remake/${record.id}/01-body.png`];
  let matched;
  for(const relative of candidates){
    const bytes=await fs.readFile(path.join(root,relative)).catch(error=>{if(error.code==='ENOENT')return null;throw error;});
    if(bytes&&sha(bytes)===record.bodyHash){matched={relative,bytes};break;}
  }
  if(!matched)throw new Error(`${record.id}: no body matching applied hash ${record.bodyHash}; refusing draft substitution`);
  const prefix=`/assets-classic/${record.id}/remake/body`;
  const pngFile=path.join(root,'ai-workspace/runtime',`${prefix}.png`);
  await fs.writeFile(pngFile,matched.bytes);
  await fs.writeFile(path.join(root,'ai-workspace/runtime',`${prefix}.svg`),await toPixelSvg(matched.bytes,{title:`${record.id} · frozen review body · ${record.bodyHash}`}));
  record.bodySrc=`${prefix}.png`;record.bodySvg=`${prefix}.svg`;
  result.push({id:record.id,recoveredFrom:matched.relative,bodyHash:record.bodyHash});
}
await fs.writeFile(manifestFile,JSON.stringify(manifest,null,2));
const reportFile=path.join(root,'ai-workspace/previews/classic/remake/report.json');
const report=JSON.parse(await fs.readFile(reportFile,'utf8'));
for(const record of report.characters){const frozen=manifest.remake.characters.find(item=>item.id===record.id);if(record.bodyHash===frozen.bodyHash){record.bodySrc=frozen.bodySrc;record.bodySvg=frozen.bodySvg;}}
await fs.writeFile(reportFile,JSON.stringify(report,null,2));
console.log(JSON.stringify({appliedArtChanged:false,bodies:result}));

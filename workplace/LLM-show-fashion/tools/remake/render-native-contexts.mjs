import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {nativeSelection,visualLayers} from '../../../frontend/fashion/src/review-model.mjs';
import {wrap,strip,namespace} from '../fashion-character.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const runtime=path.join(root,'ai-workspace/runtime');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');
const session=JSON.parse(await fs.readFile(path.join(runtime,'review-session.json'),'utf8'));
const catalog=JSON.parse(await fs.readFile(path.join(runtime,'catalog.json'),'utf8'));
if(session.nativeHash!==catalog.nativeHash)throw new Error('Draw the current native catalog first');
catalog.reviewSession=session;
const output=path.join(root,'ai-workspace/workspace/native-contexts','round-'+session.round);
await fs.mkdir(output,{recursive:true});
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const contexts=[],panels=[];
for(let i=0;i<5;i++){
  const selection=nativeSelection(catalog,i),layers=visualLayers(catalog,selection,catalog.characters[0]);
  const inputs=[];
  for(const layer of layers){
    if(layer.ai)throw new Error('Native context contains AI layer');
    const bytes=await fs.readFile(path.resolve(runtime,'.'+layer.src));
    const inner=namespace(strip(bytes.toString('utf8')),'context-'+i+'-'+layer.key);
    inputs.push(layer.transform?`<g transform="${layer.transform}">${inner}</g>`:inner);
    layer.sha256=sha(bytes);
  }
  const svg=wrap(inputs.join('')),png=await sharp(Buffer.from(svg),{density:216}).png().toBuffer();
  await fs.writeFile(path.join(output,'native-'+(i+1)+'.svg'),svg);
  await fs.writeFile(path.join(output,'native-'+(i+1)+'.png'),png);
  const label=Buffer.from(`<svg width="420" height="50"><text x="210" y="22" text-anchor="middle" font-family="Arial" font-size="16">N${i+1} / NATIVE 100 / R${session.round}</text></svg>`);
  panels.push({input:label,left:i*420,top:0},{input:png,left:i*420,top:50});
  contexts.push({id:'n'+(i+1),selection,layers,pngSha256:sha(png),nativeScoreByDefinition:100});
}
await sharp({create:{width:2100,height:750,channels:4,background:'#eeebf2'}}).composite(panels).png().toFile(path.join(output,'overview.png'));
await fs.writeFile(path.join(output,'manifest.json'),JSON.stringify({round:session.round,seed:session.seed,nativeHash:catalog.nativeHash,contextPolicy:session.contextPolicy,meaning:'Native assembly evidence for visual completeness review; no AI art score is produced.',contexts},null,2)+'\n');
console.log(JSON.stringify({round:session.round,contexts:5,output}));

// Read-only replay of the already chosen R27 native contexts, never a draw.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {wrap,strip,namespace,order} from '../../../tools/fashion-character.mjs';
const out=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(out,'../../..'),sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sample=JSON.parse(await fs.readFile(path.join(root,'results/archived/rounds/sessions/round-87.json'),'utf8')),baseline=JSON.parse(await fs.readFile(path.join(out,'baseline.json'),'utf8')),manifest=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/workspace/gemini/compatibility/manifest.json'),'utf8'));
if(sample.seed!=='b768eb20fffe1ebd9975600bf793c02b2226d355c54bb48d'||sample.contexts.length!==5)throw Error('Unexpected R27 contexts');
const tiles=[],ledger=[];
for(const [i,ctx]of sample.contexts.entries()){
 // Reuse the judge's calibrated pixels, including the official footwear
 // offsets. Raw native shoe SVGs must not be naively overlaid at stage zero.
 const nativeRaster=await sharp(path.join(root,'results/R27/scoring/native-calibration.png')).extract({left:12+i*225,top:132,width:210,height:340}).resize(140,226).png().toBuffer();
 const id=ctx.sources.body.id;let before='';for(const key of order)before+=namespace(strip(await fs.readFile(path.join(root,baseline.frozen,'compatibility',manifest.poses[id].layers[key]),'utf8')),'r27-before-'+ctx.id+'-'+key);
 const svgs=[wrap(before),await fs.readFile(path.join(root,'ai-workspace/workspace/gemini/compatibility',id,'full-compatible.svg'),'utf8')];tiles.push({input:nativeRaster,left:0,top:i*226});
 for(const [col,s]of svgs.entries())tiles.push({input:await sharp(Buffer.from(s)).png().toBuffer(),left:(col+1)*140,top:i*226});
 ledger.push({context:ctx.id,body:id,sources:ctx.sources,nativePixels:'Cropped from approved results/R27/scoring/native-calibration.png first row, normalized to 140x226; no new calibration or sampling.',columns:['existing R27 calibrated native','frozen R26 Gemini target','R27 Gemini target']});
}
await sharp({create:{width:420,height:1130,channels:4,background:'#f0edf5'}}).composite(tiles).png().toFile(path.join(out,'R27-fixed-five-native-before-after-1x.png'));
await fs.writeFile(path.join(out,'fixed-five-contexts.json'),JSON.stringify({round:87,seed:sample.seed,kind:'Author replay only; existing choice, no sampling or score',contexts:ledger},null,2)+'\n');

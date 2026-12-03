// Derived close-ups of actual captured head2 inputs, never an aesthetic score.
// Complete React/native/Blingee matrices remain the primary review evidence.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {sharp} from './pixel-svg.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const [character,round]=process.argv.slice(2);
if(!/^(gpt|deepseek|claude|grok|qwen|gemini|glm)$/.test(character)||!/^round-\d+$/.test(round))throw new Error('Use: node tools/inspect-classic-head-pigments.mjs character round-NN');
const source=`ai-workspace/previews/classic/remake/react-review/${round}/${character}/head2-evidence.json`;
const evidence=JSON.parse(await fs.readFile(path.join(root,source),'utf8'));
if(evidence.hybridKey!=='head2'||evidence.cases?.length!==5||evidence.capture?.failedImages?.length)throw new Error('Five successfully captured head2 contexts required');
const output=path.join(root,'ai-workspace/previews/classic/remake/acceptance',round,character,'head-pigments');
await fs.mkdir(output,{recursive:true});
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const records=[];
async function composite(layers){
  const inputs=[];
  // Keep the actually selected native upper garment/neck under translucent jaw
  // pixels. Removing it can create a false dark horizontal chin on back hair.
  for(const layer of layers.filter(layer=>['hair','face','top'].includes(layer.slot)).sort((a,b)=>a.z-b.z)){
    if(!layer.src.startsWith('/assets-classic/')&&!/^\/(?:previews\/classic\/remake\/runtime-archive|LLM-show-classic\/results\/archived\/runtime)\/[a-f0-9]{20}\/public\/assets-classic\//.test(layer.src))throw new Error('Unrecognized captured asset URL');
    const relative=layer.src.startsWith('/assets-classic/')?`ai-workspace/runtime${layer.src}`:layer.src.startsWith('/LLM-show-classic/')?layer.src.slice('/LLM-show-classic/'.length):layer.src.replace(/^\/previews\/classic\/remake\/runtime-archive\//,'results/archived/runtime/');
    const filename=path.resolve(root,relative);
    if(!filename.startsWith(`${root}${path.sep}`))throw new Error('Asset outside workspace');
    const bytes=await fs.readFile(filename);
    if(sha(bytes)!==layer.artworkHash)throw new Error(`Captured asset changed: ${layer.src}`);
    records.push({src:layer.src,sha256:sha(bytes),slot:layer.slot,z:layer.z});
    inputs.push({input:bytes,left:0,top:0});
  }
  return sharp({create:{width:140,height:226,channels:4,background:{r:245,g:242,b:248,alpha:1}}}).composite(inputs).png().toBuffer();
}
const pairs=[];
for(const value of evidence.cases){
  const native=await composite(value.baselineLayers);
  const ai=await composite(value.aiLayers);
  pairs.push({id:value.id,native,ai,nativeSelection:value.nativeSelection});
}
const label=text=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="560" height="26"><rect width="560" height="26" fill="#eee9f3"/><text x="9" y="18" font-family="sans-serif" font-size="14" fill="#514262">${text}</text></svg>`);
for(const [kind,region,scale]of [['head',{left:28,top:30,width:86,height:72},3],['face',{left:50,top:60,width:40,height:28},6]]){
  const cellWidth=region.width*scale+16,rowHeight=region.height*scale+38,inputs=[];
  for(let index=0;index<pairs.length;index++){
    const pair=pairs[index];
    for(const [column,key]of [[0,'native'],[1,'ai']]){
      const pixels=await sharp(pair[key]).extract(region).resize(region.width*scale,region.height*scale,{kernel:'nearest'}).png().toBuffer();
      const title=`${index+1} ${key==='native'?'ORIGINAL = 100':'AI / UNGRADED CLOSE-UP'}`;
      const titleImage=await sharp(label(title)).extract({left:0,top:0,width:cellWidth,height:26}).png().toBuffer();
      inputs.push({input:titleImage,left:column*cellWidth,top:index*rowHeight},{input:pixels,left:column*cellWidth+8,top:index*rowHeight+30});
    }
  }
  await sharp({create:{width:cellWidth*2,height:rowHeight*pairs.length,channels:4,background:'#ffffff'}}).composite(inputs).png().toFile(path.join(output,`${kind}-with-native-neck-${scale}x.png`));
}
await fs.writeFile(path.join(output,'inputs-with-native-neck.json'),JSON.stringify({schema:'classic-derived-head-inspection-v2',source,seed:evidence.seed,contextSignature:evidence.contextSignature,poolHash:evidence.poolHash,reviewedPartHashes:evidence.reviewedPartHashes,purpose:'Unmodified head/face input pigment close-ups retaining the actual native upper garment and neck under alpha edges. Other decorations removed. Supplementary derived crops, not new live React acceptance or full-scene/Blingee judgements. Earlier without-neck-v1 crops are retained and cannot alone prove a jaw alpha defect.',cases:pairs.map(({id,nativeSelection})=>({id,nativeSelection})),files:records},null,2));
console.log(JSON.stringify({character,round,output,hashCheckedLayers:records.length,scored:false}));

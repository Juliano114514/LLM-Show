import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const source=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),root=path.resolve(source,'../../../..');
const baseline=path.join(root,'ai-workspace/runtime/ai/seed/v-649036dcdf46413e');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
if(sha(await fs.readFile(path.join(baseline,'character.svg')))!=='ec0504ecd85bdfc24aedf536bb0b8c36b6d62b9901fee4d1f23454f7ac65a229')throw new Error('Expected exact adopted R22');
const empty='<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226" data-component="seed-no-independent-headwear"/>\n';
function ring(sourceSvg){
 const gradient=sourceSvg.match(/<linearGradient\b[^>]*id="seed-ring-enamel"[\s\S]*?<\/linearGradient>/)?.[0];
 const painted=sourceSvg.match(/<g data-component="seed-seated-ring">[\s\S]*?<\/g>/)?.[0];
 if(!gradient||!painted)throw new Error('Expected retained cyan ponytail ring');
 return `<defs>${gradient}</defs><g data-component="seed-r23-ponytail-ring-owned-by-back-hair" data-contact="existing-ponytail-root" data-original-slot="headwear">${painted}</g>`;
}
const manifest=JSON.parse(await fs.readFile(path.join(baseline,'compatibility/manifest.json'),'utf8'));
const files=[];
async function relocate(hairRelative,headwearRelative){
 const [hair,hardware]=await Promise.all([fs.readFile(path.join(baseline,hairRelative),'utf8'),fs.readFile(path.join(baseline,headwearRelative),'utf8')]);
 if(!hair.includes('seed-high-side-ponytail'))throw new Error('Missing original owning ponytail');
 const result=hair.replace(/<\/svg>\s*$/,ring(hardware)+'</svg>\n');
 files.push([path.join(source,hairRelative),result],[path.join(source,headwearRelative),empty]);
 return {hairSha256:sha(result),headwearSha256:sha(empty),ringPaintSha256:sha(ring(hardware))};
}
const standard=await relocate('parts/back-hair.svg','parts/headwear.svg');
for(const [id,p]of Object.entries(manifest.poses)){
 const moved=await relocate('compatibility/'+p.layers['back-hair'],'compatibility/'+p.layers.headwear);
 p.hashes['layers.back-hair']=moved.hairSha256;p.hashes['layers.headwear']=moved.headwearSha256;
 p.provenance.push({round:'R23',findingId:'SE22-01',part:'back-hair / cyan ponytail ring; headwear',method:'The exact retained cyan ring paint and enamel gradient now belong to the same ponytail-root artwork in back-hair at the unchanged 140x226 registration. Original source head crop shows no independent geometric temple clip, so the unsupported adaptation clip is removed. Keep a valid empty headwear layer and declare independent headwear unavailable; do not add ponytail in a headwear-only selection or move the ring onto unrelated hair.',independentHeadwearAvailable:false,contactOwner:'back-hair',ringPaintSha256:moved.ringPaintSha256,reference:'ai-reference/seed/standard.jpg; drawing-study/01-hair.png'});
}
for(const [file,bytes]of files)await fs.writeFile(file,bytes);
await fs.writeFile(path.join(source,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
await fs.writeFile(path.join(source,'manifest.json'),JSON.stringify({character:'seed',iteration:'R23',absentOptional:{headwear:'No independently wearable head accessory in the selected original illustration. The cyan ring binds the authored ponytail and is now included in back-hair; the unsupported temple clip is removed.'},componentOwnership:{cyanPonytailRing:{slot:'back-hair',contact:'original ponytail root',registration:'retained R22 stage coordinates',independent:false},geometricTempleClip:{status:'removed unsupported adaptation detail',sourceCheck:'not present in selected original standard.jpg head crop'}}},null,2)+'\n');
console.log(JSON.stringify({standard,poses:Object.keys(manifest.poses).length,independentHeadwearAvailable:false,bodyPoseAndGarmentsChanged:false}));

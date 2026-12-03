// Render source/QC boards. These are diagnostic artifacts, not browser scores.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {sharp} from './pixel-svg.mjs';
import {resolveClassicLayers} from '../../frontend/classic/src/classic-layers.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const stage=path.join(root,'ai-workspace/previews/native-baseline-provenance/staging');
const out=path.join(root,'ai-workspace/previews/native-expansion-20261110');
const sha=b=>createHash('sha256').update(b).digest('hex');
const json=async f=>JSON.parse(await fs.readFile(f,'utf8'));
const review=await json(path.join(stage,'assets-classic/native-review.json'));
const old=await json(path.join(root,'ai-workspace/runtime/assets-classic/native-review.json'));
const manifest=await json(path.join(root,'ai-workspace/runtime/assets-classic/manifest.json'));
const local=src=>path.join(stage,src);
const write=async(file,b)=>{await fs.writeFile(file+'.next',b);await fs.rename(file+'.next',file);};
await fs.mkdir(out,{recursive:true});
const preserved=[];
for(const item of old.items){
  const current=review.items.find(i=>i.id===item.id);
  if(!current||current.artworkHash!==item.artworkHash)throw Error('Original native item changed '+item.id);
  const before=await fs.readFile(path.join(root,'ai-workspace/runtime',item.src)),after=await fs.readFile(local(current.src));
  if(sha(before)!==sha(after))throw Error('Original native PNG changed '+item.id);
  preserved.push({id:item.id,artworkHash:item.artworkHash});
}
const records=[];
for(let n=16;n<=20;n++){
  const metadata=await json(local(`/assets-classic/native-review/partitions/lower-${n}.json`));
  const p=metadata.provenance;
  const sources=[p.originalFull.src,p.visibleBottom.src,p.visibleLegs.src,p.hiddenPatch.src];
  const tiles=await Promise.all(sources.map(async src=>sharp(await fs.readFile(local(src))).resize(280,452,{kernel:'nearest'}).flatten({background:'#eeeaf3'}).png().toBuffer()));
  const composite=await sharp(local(p.visibleLegs.src)).composite([{input:local(p.visibleBottom.src)}]).ensureAlpha().raw().toBuffer();
  const original=await sharp(local(p.originalFull.src)).ensureAlpha().raw().toBuffer();
  let changed=0;for(let i=0;i<original.length;i+=4)if((original[i+3]||composite[i+3])&&!original.subarray(i,i+4).equals(composite.subarray(i,i+4)))changed++;
  if(changed)throw Error('Expanded lower does not recompose exactly '+n);
  await write(path.join(out,`lower-${n}-original-bottom-visiblelegs-hidden-2x.png`),await sharp({create:{width:1120,height:452,channels:4,background:'#eeeaf3'}}).composite(tiles.map((input,i)=>({input,left:i*280,top:0}))).png().toBuffer());
  records.push({sourceName:metadata.sourceName,index:n,sourceRawHash:metadata.sourceRawHash,measurement:metadata.measurement,actualCompositeChangedPixels:changed,board:`lower-${n}-original-bottom-visiblelegs-hidden-2x.png`,scope:'Original is native100. Split is derived. Same-source concealed trouser support is AI-owned and separately fusion-reviewed.'});
}
const cells=[];const current={...manifest,items:[...manifest.items.filter(i=>i.characterId!=='native'),...review.items]};
for(const [i,fixture]of review.fixtures.entries()){
  const layers=resolveClassicLayers(current,fixture.preset);
  if(layers.some(l=>l.generatedInterface))throw Error('Generated pixels entered pure native fixture');
  if(!layers.some(l=>l.nativeLowerRole==='original-full-lower'))throw Error('Native fixture lacks full original lower');
  const png=await sharp({create:{width:140,height:226,channels:4,background:'#00000000'}}).composite(layers.filter(l=>!['background','aura','effect','back','headwear','prop'].includes(l.slot)).map(l=>({input:local(l.src)}))).png().toBuffer();
  await write(path.join(out,`native-fixture-${i+1}.png`),png);
  cells.push({input:await sharp(png).resize(280,452,{kernel:'nearest'}).flatten({background:'#eeeaf3'}).png().toBuffer(),left:(i%5)*300,top:Math.floor(i/5)*480});
}
await write(path.join(out,'native-twenty-complete-2x.png'),await sharp({create:{width:1500,height:1920,channels:4,background:'#eeeaf3'}}).composite(cells).png().toBuffer());
await write(path.join(out,'prepared-audit.json'),JSON.stringify({schema:'classic-native-expansion-preparation-v1',oldPoolHash:old.poolHash,candidatePoolHash:review.poolHash,counts:review.nativeCounts,oldNativePNGsPreserved:preserved.length,preserved,completenessPolicy:review.completenessPolicy,records,independentQC:'pending; this preparation never approves itself'},null,2));
console.log(JSON.stringify({count:review.items.length,oldNativePNGsPreserved:preserved.length,newLowerSources:records.length,changedSourcePixels:records.reduce((n,r)=>n+r.actualCompositeChangedPixels,0),completenessPairs:review.completenessPolicy?.pairsChecked,output:out}));

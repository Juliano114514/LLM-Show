// Record an actual art freeze and its preserved inputs; no aesthetic scores.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const [archiveId,outputName]=process.argv.slice(2);
if(!/^[a-f0-9]{20}$/.test(archiveId||'')||!/^[a-z0-9-]+\.json$/.test(outputName||''))throw Error('Provide the previous exact runtime archive ID and a freeze JSON filename.');
const publicRoot=path.join(root,'ai-workspace/runtime');
const archive=path.join(root,'results/archived/runtime',archiveId);
const read=async file=>JSON.parse(await fs.readFile(file,'utf8'));
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const asset=url=>path.resolve(publicRoot,`.${url}`);
const current=await read(path.join(publicRoot,'assets-classic/manifest.json'));
const previous=await read(path.join(archive,'public/assets-classic/manifest.json'));
const index=await read(path.join(archive,'archive.json'));
const report=await read(path.join(root,'ai-workspace/previews/classic/remake/report.json'));
const native=await read(path.join(publicRoot,'assets-classic/native-review.json'));
const oldNative=await read(path.join(archive,'public/assets-classic/native-review.json'));
const applied=report.appliedCharacters;
if(!Array.isArray(applied)||!applied.length)throw Error('The apply report has no selected characters.');
const preserved=current.characters.map(row=>row.id).filter(id=>!applied.includes(id));
let preservedFiles=0;
for(const id of preserved){
  for(const key of ['characters','items']){
    const before=key==='characters'?previous.remake.characters.filter(row=>row.id===id):previous.items.filter(row=>row.characterId===id);
    const after=key==='characters'?current.remake.characters.filter(row=>row.id===id):current.items.filter(row=>row.characterId===id);
    if(JSON.stringify(before)!==JSON.stringify(after))throw Error(`Unselected ${key} changed: ${id}`);
  }
  for(const file of index.files.filter(row=>row.url.startsWith(`/assets-classic/${id}/`))){
    if(sha(await fs.readFile(asset(file.url)))!==file.sha256)throw Error(`Unselected file changed: ${file.url}`);
    preservedFiles++;
  }
}
if(native.poolHash!==oldNative.poolHash||JSON.stringify(native.items)!==JSON.stringify(oldNative.items)||JSON.stringify(native.partitions)!==JSON.stringify(oldNative.partitions))throw Error('The native component pool changed during selected apply.');
if(native.bodyCorpusHash!==oldNative.bodyCorpusHash||report.defaultPixelsChanged!==0||report.defaultDifferenceFromOriginal!==0)throw Error('The default or original body corpus changed.');
const characters=[];
for(const {id,bodyHash,completeHash,reviewFamilyHashes,bodySrc}of current.remake.characters){
  const copy=native.characters[id];
  if(sha(await fs.readFile(asset(bodySrc)))!==bodyHash||sha(await fs.readFile(asset(copy.body)))!==bodyHash||copy.bodyArtworkHash!==bodyHash)throw Error(`Frozen body/copy mismatch: ${id}`);
  characters.push({id,bodyHash,completeHash,reviewFamilyHashes,bodyReady:true});
}
const record={schema:'classic-selected-character-freeze-v1',createdAt:new Date().toISOString(),previousRuntimeArchive:archiveId,applied,preserved,unselectedFilesVerifiedUnchanged:preservedFiles,nativePoolHash:native.poolHash,nativePoolItemsAndPartitionsUnchanged:true,bodyCorpusHash:native.bodyCorpusHash,defaultPixelsChanged:0,defaultDifferenceFromOriginal:0,aggregateAuthorBoardsUpdated:report.aggregatePreviewsUpdated,characters,independentAcceptance:'Pending fresh live React captures and independent current-version scores; prior scores are not transferred across changed hashes.'};
await fs.writeFile(path.join(root,'ai-workspace/previews/classic/remake',outputName),JSON.stringify(record,null,2));
console.log(JSON.stringify({file:outputName,applied,preserved,unselectedFilesVerifiedUnchanged:preservedFiles,poolHash:native.poolHash,allFrozenBodiesVerified:true,defaultPixelsChanged:0}));

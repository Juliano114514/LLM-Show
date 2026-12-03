// Preserve byte-identical review inputs before applying another art/pool round.
// Authoring previews are deliberately excluded: they can be ahead of runtime.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const publicRoot=path.join(root,'ai-workspace/runtime');
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const manifestBytes=await fs.readFile(path.join(publicRoot,'assets-classic/manifest.json'));
const reviewBytes=await fs.readFile(path.join(publicRoot,'assets-classic/native-review.json'));
const manifest=JSON.parse(manifestBytes),review=JSON.parse(reviewBytes);
const fingerprint=sha(Buffer.concat([manifestBytes,reviewBytes]));
const directory=path.join(root,'results/archived/runtime',fingerprint.slice(0,20));
const indexFile=path.join(directory,'archive.json');
try{await fs.access(indexFile);console.log(JSON.stringify({alreadyArchived:true,directory,fingerprint}));process.exit(0);}catch(error){if(error.code!=='ENOENT')throw error;}
const urls=new Set(['/assets-classic/manifest.json','/assets-classic/native-review.json','/assets-classic/native-review-scores.json']);
function collect(value){
  if(typeof value==='string'&&value.startsWith('/assets-classic/'))urls.add(value);
  else if(Array.isArray(value))value.forEach(collect);
  else if(value&&typeof value==='object')Object.values(value).forEach(collect);
}
collect(manifest);collect(review);
const records=[];
for(const url of [...urls].sort()){
  const source=path.resolve(publicRoot,`.${url}`);
  if(!source.startsWith(`${publicRoot}${path.sep}`))throw new Error('Asset escaped public root');
  let bytes;
  try{bytes=await fs.readFile(source);}catch(error){if(error.code==='ENOENT'&&url.endsWith('/native-review-scores.json'))continue;throw error;}
  const target=path.join(directory,'public',`.${url}`);
  await fs.mkdir(path.dirname(target),{recursive:true});
  await fs.writeFile(target,bytes);
  const copiedHash=sha(await fs.readFile(target)),sourceHash=sha(bytes);
  if(copiedHash!==sourceHash)throw new Error(`Archive copy mismatch: ${url}`);
  records.push({url,bytes:bytes.length,sha256:sourceHash});
}
for(const record of manifest.remake.characters){
  const frozen=records.find(file=>file.url===record.bodySrc);
  if(!frozen||frozen.sha256!==record.bodyHash)throw new Error(`Frozen body mismatch: ${record.id}`);
}
const index={schema:'classic-runtime-input-archive-v1',createdAt:new Date().toISOString(),fingerprint,poolHash:review.poolHash,bodyCorpusHash:review.bodyCorpusHash,artworkFamily:manifest.poseFamily,characters:manifest.remake.characters.map(({id,completeHash,bodyHash,artworkHashes})=>({id,completeHash,bodyHash,artworkHashes})),files:records,purpose:'Exact runtime inputs for past seed/selection/hash audits. URLs are recorded with their original public paths; resolve under this archive/public to inspect the preserved bytes. Not a new browser acceptance screenshot or a source-code snapshot.'};
await fs.writeFile(indexFile,JSON.stringify(index,null,2));
console.log(JSON.stringify({directory,files:records.length,bytes:records.reduce((total,file)=>total+file.bytes,0),poolHash:review.poolHash,bodyCorpusHash:review.bodyCorpusHash,fingerprint}));

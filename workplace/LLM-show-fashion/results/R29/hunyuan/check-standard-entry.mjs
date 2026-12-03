// Run the real current assembly entry against copies under this author's proof
// directory. The entry's historical r06 directory name does not select a round.
import fs from 'node:fs/promises';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';import {execFileSync} from 'node:child_process';
const out=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(out,'../../..'),entry=path.join(root,'tools/remake/assemble-standard-layers.mjs');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const results=[];
for(const[state,sourceRound]of [['before','r28-standard'],['after','r29-standard']]){
 const source=path.join(root,'ai-workspace/workspace/hunyuan',sourceRound),cwd=path.join(out,'standard-entry',state),sandbox=path.join(cwd,'ai-workspace/workspace/hunyuan/r06-standard');
 await fs.mkdir(sandbox,{recursive:true});for(const dir of ['parts','adapters'])await fs.cp(path.join(source,dir),path.join(sandbox,dir),{recursive:true});await fs.copyFile(path.join(source,'integration.json'),path.join(sandbox,'integration.json'));
 const stdout=execFileSync(process.execPath,[entry,'hunyuan','--outfit-only'],{cwd,encoding:'utf8',windowsHide:true});
 const actual=await fs.readFile(path.join(sandbox,'character.svg')),expected=await fs.readFile(path.join(source,'character.svg')),scales=[];
 for(const n of [1,4]){
  const a=await sharp(actual).resize(140*n,226*n,{kernel:'nearest'}).ensureAlpha().raw().toBuffer(),b=await sharp(expected).resize(140*n,226*n,{kernel:'nearest'}).ensureAlpha().raw().toBuffer();if(!a.equals(b))throw Error('Current entry raster differs at '+state+'/'+n);
  await sharp(actual).resize(140*n,226*n,{kernel:'nearest'}).png().toFile(path.join(out,'standard-entry-'+state+'-'+n+'x.png'));scales.push({scale:n,equalsDeliveredCharacter:true,pixelSha256:sha(a)});
 }
 results.push({state,sourceRound,sourceCharacterSha256:sha(expected),assembledCharacterSha256:sha(actual),stdout:stdout.trim(),wiring:JSON.parse(await fs.readFile(path.join(source,'integration.json'),'utf8')),rasterValidation:scales});
}
await fs.writeFile(path.join(out,'standard-entry-evidence.json'),JSON.stringify({entry:'tools/remake/assemble-standard-layers.mjs',entrySha256:sha(await fs.readFile(entry)),entryUnmodified:true,invocation:['hunyuan','--outfit-only'],execution:'Original entry run in this author proof directory against copied selected source parts. It retains its historical r06-standard relative directory name. No shared/current author sources written.',results},null,2)+'\n');
console.log(JSON.stringify({entryValidated:true,beforeAndAfterFullRasterIdenticalToDeliveredAtScales:[1,4],sharedWrites:false,results:results.map(r=>({state:r.state,sourceCharacterSha256:r.sourceCharacterSha256}))}));

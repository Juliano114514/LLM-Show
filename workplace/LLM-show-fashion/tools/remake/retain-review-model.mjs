import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {indexRounds} from './index-mix-rounds.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),publicRoot=path.join(root,'ai-workspace/runtime');
const round=Number(process.argv.find(arg=>arg.startsWith('--round='))?.slice(8)),sourceArg=process.argv.find(arg=>arg.startsWith('--source='));
if(!Number.isInteger(round)||round<1||!sourceArg)throw new Error('Specify --round=N and retained --source=path relative to Fashion');
const bytes=await fs.readFile(path.resolve(root,sourceArg.slice(9))),hash=crypto.createHash('sha256').update(bytes).digest('hex');
const sessionPath=path.join(root,'results/archived/rounds/sessions',`round-${round}.json`),session=JSON.parse(await fs.readFile(sessionPath,'utf8'));
let checked=0;
for(const id of ['gpt','qwen','claude','deepseek','grok','gemini','glm']){
 let cases;try{cases=JSON.parse(await fs.readFile(path.join(root,'results/archived/rounds',id,'round-'+round,'cases.json'),'utf8'));}catch(error){if(error.code==='ENOENT')continue;throw error;}
 if(cases.renderModelHash!==hash)throw new Error('Retained model does not match '+id+' round '+round);checked++;
}
if(!checked)throw new Error('No retained case evidence validates this historical model');
const directory=path.join(publicRoot,'review-rounds','round-'+round),modelFile=path.join(directory,'review-model.mjs');
try{const existing=await fs.readFile(modelFile);if(!existing.equals(bytes))throw new Error('Refusing to overwrite a different retained model');}catch(error){if(error.code!=='ENOENT')throw error;}
await fs.writeFile(modelFile,bytes);
session.modelUrl=`/review-rounds/round-${round}/review-model.mjs`;session.renderModelHash=hash;
// Add missing model provenance only; artwork, choices, seed, catalog and cases
// are untouched. Exact model bytes are checked against every existing case set.
await fs.writeFile(path.join(directory,'session.json'),JSON.stringify(session,null,2)+'\n');await fs.writeFile(sessionPath,JSON.stringify(session,null,2)+'\n');
const currentFile=path.join(publicRoot,'review-session.json'),current=JSON.parse(await fs.readFile(currentFile,'utf8'));
if(current.round===round)await fs.writeFile(currentFile,JSON.stringify(session,null,2)+'\n');
await indexRounds(publicRoot);
console.log(JSON.stringify({round,checkedCharacters:checked,renderModelHash:hash,changedArtOrScores:false}));

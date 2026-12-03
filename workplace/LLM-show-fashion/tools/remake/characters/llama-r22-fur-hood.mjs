import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const version='v-81c2668134644c30';
const source=path.join(root,'ai-workspace/runtime/review-rounds/round-81/assets/ai/llama',version);
const workspace=path.join(root,'ai-workspace/workspace/llama/r06-standard');
const output=path.join(root,'results/R22/llama/author');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const anchor='<g data-component="llama-drawcord-eyelet-63.45"';

// Ivory fleece lining follows the existing V-shaped hood opening. The garment
// shell, exposed neck, eyelets, drawcords and all pose anchors remain intact.
const fur=`<g data-component="r22-llama-visible-fur-hood-lining" transform="translate(0 -1.2)">
<defs><linearGradient id="r22-llama-fur-hood-paint" gradientUnits="userSpaceOnUse" x1="67" y1="55" x2="71" y2="61"><stop stop-color="#fff4e6"/><stop offset=".45" stop-color="#f1dfc9"/><stop offset="1" stop-color="#c5ab90"/></linearGradient></defs>
<path d="M61.38 54.08Q65.11 57.83 69.99 59.91Q74.82 58.28 77.28 53.97L78.09 54.5Q74.22 60.74 69.78 60.97Q64.77 59.45 60.94 54.73Z" fill="#a88c75" opacity=".71"/>
<path d="M61.8 53.65Q62.32 53.14 62.8 53.68Q63.3 53.62 63.37 54.25Q64.04 54.02 64.24 54.77Q64.9 54.63 65.13 55.48Q65.9 55.42 66.1 56.15Q66.7 55.96 67.08 56.86Q67.89 56.61 68.19 57.45Q68.83 57.23 69.12 57.87Q69.91 57.5 70.38 58.05Q71.1 57.48 71.65 57.68Q71.79 56.93 72.52 57.02Q72.83 56.14 73.51 56.26Q73.63 55.61 74.39 55.53Q74.44 54.75 75.2 54.85Q75.4 54.13 75.97 54.22Q76.34 53.31 76.8 53.6L77.57 54.37Q74.09 60.1 69.8 60.5Q65.71 59.1 61.17 54.61Z" fill="url(#r22-llama-fur-hood-paint)" stroke="#bba18a" stroke-width=".16" stroke-linejoin="round"/>
<path d="M62.32 54.22Q63.01 54.48 63.53 55.29Q64.04 55.09 64.39 55.86Q64.72 55.71 65.21 56.35Q64.32 56.09 63.64 55.67Q62.82 55.16 62.32 54.22ZM66.04 56.65Q66.54 56.39 67.16 57.42Q67.74 57.14 68.19 58.1Q67.35 57.97 66.68 57.43ZM71.18 58.31Q72.02 58.15 72.39 57.68Q72.91 57.76 73.23 56.98Q73.63 57.4 73.09 58.07Q72.26 58.93 71.18 58.88ZM74.25 56.57Q74.97 56.43 75.29 55.59Q75.94 55.68 76.3 54.77Q76.32 55.61 75.55 56.44Q74.8 57.12 74.25 56.57Z" fill="#fff8eb" opacity=".82"/>
<path d="M63.59 55.96Q64.43 56.35 64.81 57.04L64.22 56.82ZM66.4 58.1Q67.13 58.42 67.5 59.11L66.84 58.72ZM70.48 59.13Q70.91 59.35 71.05 59.83L70.4 59.88ZM73.66 58.32Q74.36 57.68 74.59 57.2Q74.73 58.01 73.99 58.68Z" fill="#b69a7e" opacity=".61"/>
<path d="M62.24 53.81l.29 .24M65.22 55.82l.32 .29M68.3 57.89l.33 .19M72.67 57.14l.23 -.27M76.17 54.21l.18 -.2" fill="none" stroke="#fff9ef" stroke-width=".14" stroke-linecap="round"/>
</g>`;
const files=['parts/top.svg',...Array.from({length:12},(_,i)=>`compatibility/native-body-${i+1}/parts/top.svg`)];
const changed=[];
for(const relative of files){
 const baseline=await fs.readFile(path.join(source,relative),'utf8');
 if(baseline.split(anchor).length!==2)throw new Error('Unexpected R21 hood anchor: '+relative);
 const next=baseline.replace(anchor,fur+anchor),current=await fs.readFile(path.join(workspace,relative),'utf8');
 if(current!==baseline&&current!==next)throw new Error('Unexpected local edits: '+relative);
 changed.push({relative,before:sha(baseline),after:sha(next),next});
}
const preserved={};
async function walk(dir=''){
 for(const name of await fs.readdir(path.join(workspace,dir))){
  const relative=path.posix.join(dir,name),abs=path.join(workspace,relative),stat=await fs.stat(abs);
  if(stat.isDirectory())await walk(relative);
  else if(!files.includes(relative)&&!['character.svg','compatibility/manifest.json'].includes(relative))preserved[relative]=sha(await fs.readFile(abs));
 }
}
await walk();
for(const item of changed)await fs.writeFile(path.join(workspace,item.relative),item.next);
const manifest=JSON.parse(await fs.readFile(path.join(workspace,'compatibility/manifest.json'),'utf8'));
const targets=Object.fromEntries(Object.entries(manifest.poses).map(([k,v])=>[k,v.targetGeometryHash]));
for(const item of changed.filter(x=>x.relative.startsWith('compatibility/'))){
 const pose=item.relative.split('/')[1];manifest.poses[pose].hashes['layers.top']=item.after;
}
await fs.writeFile(path.join(workspace,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
const assembled=spawnSync(process.execPath,['tools/remake/assemble-standard-layers.mjs','llama','--outfit-only'],{cwd:root,encoding:'utf8'});
if(assembled.status!==0)throw new Error(assembled.stderr||assembled.stdout);
for(const [relative,hash]of Object.entries(preserved))if(sha(await fs.readFile(path.join(workspace,relative)))!==hash)throw new Error('Unexpected change: '+relative);
await fs.mkdir(output,{recursive:true});
for(const name of ['before','after']){
 const file=path.join(name==='before'?source:workspace,'character.svg');
 await sharp(file).png().toFile(path.join(output,name+'-1x.png'));
 await sharp(file,{density:432}).extract({left:53*6,top:49*6,width:34*6,height:17*6}).png().toFile(path.join(output,name+'-collar-6x.png'));
 const top=path.join(name==='before'?source:workspace,'parts/top.svg');
 await sharp(top,{density:432}).extract({left:53*6,top:49*6,width:34*6,height:17*6}).png().toFile(path.join(output,name+'-top-collar-6x.png'));
}
const layers=[];for(let i=0;i<2;i++){
 const name=i?'after':'before';
 layers.push({input:await sharp(path.join(output,name+'-1x.png')).flatten({background:'#f7f3ea'}).toBuffer(),left:40+i*250,top:32});
 layers.push({input:await sharp(path.join(output,name+'-collar-6x.png')).flatten({background:'#f7f3ea'}).toBuffer(),left:10+i*250,top:285});
 layers.push({input:await sharp(path.join(output,name+'-top-collar-6x.png')).flatten({background:'#f7f3ea'}).toBuffer(),left:10+i*250,top:410});
}
layers.push({input:Buffer.from('<svg width="500" height="30"><text x="70" y="21" font-size="15" fill="#554b3e">R21 / 1x</text><text x="320" y="21" font-size="15" fill="#554b3e">R22 / 1x</text></svg>'),left:0,top:0});
await sharp({create:{width:500,height:525,channels:4,background:'#f7f3ea'}}).composite(layers).png().toFile(path.join(output,'comparison-1x-6x.png'));
const review=JSON.parse(await fs.readFile(path.join(root,'results/R21/llama/review.json'),'utf8'));
const fixedCase=review.cases.find(c=>c.label==='M3');
for(const name of ['before','after']){
 const entries=[];
 for(const layer of fixedCase.mixedLayers){
  const input=name==='after'&&layer.slot==='top'?path.join(workspace,'compatibility/native-body-2/parts/top.svg'):path.join(root,'ai-workspace/runtime','.'+layer.path);
  entries.push({input:await sharp(input).png().toBuffer(),left:0,top:0});
 }
 const png=await sharp({create:{width:140,height:226,channels:4,background:'#00000000'}}).composite(entries).png().toBuffer();
 await fs.writeFile(path.join(output,name+'-fixed-M3-1x.png'),png);
}
let frozenMatches=0;
for(const[relative,hash]of Object.entries(preserved)){
 try{if(sha(await fs.readFile(path.join(source,relative)))!==hash)throw new Error('Different retained R21 file: '+relative);frozenMatches++;}
 catch(error){if(error.code!=='ENOENT'||relative!=='integration.json')throw error;}
}
const record={round:'R22',character:'llama',baseRound:81,sourceVersion:version,finding:'LL21-02',changedLayers:changed.map(({relative,before,after})=>({relative,before,after})),preservedHashes:preserved,frozenR21MatchedFiles:frozenMatches,targetGeometryHashes:targets,fixedProofCase:fixedCase.caseId,beforeCharacterSha256:sha(await fs.readFile(path.join(source,'character.svg'))),afterCharacterSha256:sha(await fs.readFile(path.join(workspace,'character.svg'))),scope:'Visible fur lining only; collar envelope, original cuff gathers, ears, face, hands and native geometry preserved; no new score.'};
await fs.writeFile(path.join(output,'evidence.json'),JSON.stringify(record,null,2)+'\n');
console.log(JSON.stringify({role:'llama',round:'R22',changedTopLayers:changed.length,preservedFiles:Object.keys(preserved).length,characterSha256:record.afterCharacterSha256}));

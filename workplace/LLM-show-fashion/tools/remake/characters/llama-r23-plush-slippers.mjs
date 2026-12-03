import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const version='v-67ffacc15e118232';
const source=path.join(root,'ai-workspace/runtime/review-rounds/round-82/assets/ai/llama',version);
const workspace=path.join(root,'ai-workspace/workspace/llama/r06-standard');
const output=path.join(root,'results/R23/llama/author');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const anchor='<ellipse cx="-3.35"';

// Local shoe-space construction; original outer shoe, foot registration,
// ears, face features, sole, sock and side emblem stay in their exact places.
function fur(side){
 const id=`r23-llama-${side}-slipper-plush`;
 return `<g data-component="${id}">
<defs><linearGradient id="${id}-paint" gradientUnits="userSpaceOnUse" x1="-3" y1="-5" x2="2" y2="6"><stop stop-color="#fff5e6"/><stop offset=".43" stop-color="#f4e2c9"/><stop offset="1" stop-color="#d4b797"/></linearGradient></defs>
<path d="M-6.4-2.08Q-5.51-4.3-3.8-4.36Q-1.84-6.05.28-5.4Q2.57-5.88 3.93-4.17Q5.38-4.09 5.55-2.21Q4.86-.89 3.69-1.29Q2.8-.54 1.77-1.35Q.5-.52-.62-1.11Q-2.11-.53-3.28-1.23Q-4.47-.74-5.24-1.66Z" fill="#b19376" opacity=".62"/>
<path d="M-6.38-2.74Q-6.2-3.85-5.24-3.94Q-5.21-5.05-3.91-4.86Q-3.37-5.83-2.25-5.35Q-1.24-6.42-.06-5.59Q1.17-6.01 2.2-5.36Q3.52-5.75 3.94-4.55Q5.13-4.55 5.26-3.53Q6.02-2.94 5.17-2.15Q4.91-1.31 3.94-1.74Q3.25-.84 2.34-1.63Q1.24-.87.45-1.55Q-.53-.75-1.64-1.52Q-2.84-.81-3.58-1.78Q-4.68-1.27-5.04-2.2Q-6.15-1.81-6.38-2.74Z" fill="url(#${id}-paint)" stroke="#bda082" stroke-width=".18" stroke-linejoin="round"/>
<path d="M-5.51-3.37Q-4.63-3.81-3.92-3.03Q-3.38-3.65-2.57-3.2Q-2.58-4.55-1.3-4.76Q-.2-5.03.38-4.1Q1.4-4.72 2.33-3.82Q3.37-4.17 3.94-3.24Q4.39-3.72 4.96-3.15Q4.8-2.42 3.99-2.72Q3.42-2 2.47-2.65Q1.5-1.91.66-2.6Q-.49-1.86-1.44-2.62Q-2.31-1.99-3.21-2.72Q-4.09-2.15-4.72-2.99Z" fill="#fff8eb" opacity=".88"/>
<path d="M-3.79-4.1Q-4.09-3.57-3.69-2.99Q-4.61-3.31-4.56-3.88ZM-.67-4.64Q-.17-4.15-.43-3.49Q-1.01-3.88-1.16-4.23ZM2.67-4.11Q2.47-3.33 3.07-2.79Q2.09-3 2.11-3.81Z" fill="#c5a687" opacity=".57"/>
<path d="M-6.57-.79Q-5.77-1.54-5.36-.61Q-5.69.03-5.15.65Q-5.47 1.27-4.94 1.89Q-5.48 2.41-4.88 3.03Q-4.65 3.73-5.35 3.82Q-5.88 4.59-6.5 3.82Q-7.47 3.85-7.21 2.8Q-7.85 2.09-7.21 1.4Q-7.77.58-7.01.07Q-7.26-.63-6.57-.79ZM4.45-.48Q5.22-1.17 5.66-.26Q6.4.06 5.97.85Q6.61 1.35 6.12 1.96Q6.28 2.94 5.45 2.94Q5.02 3.65 4.45 2.95Q3.95 2.44 4.49 1.96Q4.93 1.45 4.54.87Q5.03.25 4.45-.48Z" fill="url(#${id}-paint)" stroke="#c2a588" stroke-width=".16"/>
<path d="M-5.28 4.4Q-4.8 3.85-4.12 4.55Q-3.31 4.22-2.89 4.98Q-1.94 4.52-1.25 5.03Q-.37 4.57.23 5.12Q1.13 4.38 1.84 4.77Q2.76 4.12 3.3 4.55Q4.29 4.08 4.46 4.79Q4.73 5.56 3.64 5.67Q3.08 6.41 2.18 6.03Q1.42 6.75.47 6.27Q-.5 6.87-1.45 6.31Q-2.39 6.74-3.06 6.09Q-4.1 6.2-4.39 5.48Q-5.51 5.42-5.28 4.4Z" fill="url(#${id}-paint)" stroke="#c6aa8c" stroke-width=".15"/>
<path d="M-6.72.2Q-6.23-.21-5.94.48M-6.71 2.16Q-6.37 1.68-5.91 2.11M4.98.31l.21 .32M-3.65 5.09Q-2.77 5.62-2.12 5.36M.1 5.73Q1.02 5.52 1.43 5.2" fill="none" stroke="#fff6e7" stroke-width=".26" stroke-linecap="round" opacity=".8"/>
</g>`;
}
const files=['parts/shoes.svg',...Array.from({length:12},(_,i)=>`compatibility/native-body-${i+1}/parts/shoes.svg`)];
const changed=[];
for(const relative of files){
 const baseline=await fs.readFile(path.join(source,relative),'utf8');
 if(baseline.split(anchor).length!==3)throw new Error('Unexpected R22 face anchor: '+relative);
 let i=0;const next=baseline.replaceAll(anchor,()=>fur(i++===0?'rear':'front')+anchor);
 const current=await fs.readFile(path.join(workspace,relative),'utf8');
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
await walk();for(const item of changed)await fs.writeFile(path.join(workspace,item.relative),item.next);
const manifest=JSON.parse(await fs.readFile(path.join(workspace,'compatibility/manifest.json'),'utf8'));
const targets=Object.fromEntries(Object.entries(manifest.poses).map(([k,v])=>[k,v.targetGeometryHash]));
for(const item of changed.filter(x=>x.relative.startsWith('compatibility/')))manifest.poses[item.relative.split('/')[1]].hashes['layers.shoes']=item.after;
await fs.writeFile(path.join(workspace,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
const assembled=spawnSync(process.execPath,['tools/remake/assemble-standard-layers.mjs','llama','--outfit-only'],{cwd:root,encoding:'utf8'});
if(assembled.status!==0)throw new Error(assembled.stderr||assembled.stdout);
for(const[relative,hash]of Object.entries(preserved))if(sha(await fs.readFile(path.join(workspace,relative)))!==hash)throw new Error('Unexpected change: '+relative);
await fs.mkdir(output,{recursive:true});
for(const name of ['before','after']){
 const file=path.join(name==='before'?source:workspace,'character.svg');
 await sharp(file).png().toFile(path.join(output,name+'-1x.png'));
 await sharp(file,{density:432}).extract({left:46*6,top:196*6,width:49*6,height:29*6}).png().toFile(path.join(output,name+'-shoes-6x.png'));
}
const layers=[];for(let i=0;i<2;i++){
 const name=i?'after':'before';
 layers.push({input:await sharp(path.join(output,name+'-1x.png')).flatten({background:'#f7f3ea'}).toBuffer(),left:80+i*315,top:32});
 layers.push({input:await sharp(path.join(output,name+'-shoes-6x.png')).flatten({background:'#f7f3ea'}).toBuffer(),left:10+i*315,top:285});
}
layers.push({input:Buffer.from('<svg width="630" height="30"><text x="105" y="21" font-size="15" fill="#554b3e">R22 / 1x</text><text x="420" y="21" font-size="15" fill="#554b3e">R23 / 1x</text></svg>'),left:0,top:0});
await sharp({create:{width:630,height:470,channels:4,background:'#f7f3ea'}}).composite(layers).png().toFile(path.join(output,'comparison-1x-6x.png'));
const oldReview=JSON.parse(await fs.readFile(path.join(root,'results/R21/llama/review.json'),'utf8'));
const fixedCase=oldReview.cases.find(c=>c.label==='M1');
for(const name of ['before','after']){
 const entries=[];for(const layer of fixedCase.mixedLayers){
  const file=name==='after'&&layer.slot==='shoes'?path.join(workspace,'compatibility/native-body-1/parts/shoes.svg'):path.join(root,'ai-workspace/runtime','.'+layer.path);
  entries.push({input:await sharp(file).png().toBuffer(),left:0,top:0});
 }
 await sharp({create:{width:140,height:226,channels:4,background:'#00000000'}}).composite(entries).png().toFile(path.join(output,name+'-fixed-shoes-1x.png'));
}
let frozenMatches=0;for(const[relative,hash]of Object.entries(preserved)){
 try{if(sha(await fs.readFile(path.join(source,relative)))!==hash)throw new Error('Different retained R22 file: '+relative);frozenMatches++;}
 catch(error){if(error.code!=='ENOENT'||relative!=='integration.json')throw error;}
}
const record={round:'R23',character:'llama',baseRound:82,sourceVersion:version,finding:'LL22-03 shoes',changedLayers:changed.map(({relative,before,after})=>({relative,before,after})),preservedHashes:preserved,frozenR22MatchedFiles:frozenMatches,targetGeometryHashes:targets,fixedProofCase:fixedCase.caseId,beforeCharacterSha256:sha(await fs.readFile(path.join(source,'character.svg'))),afterCharacterSha256:sha(await fs.readFile(path.join(workspace,'character.svg'))),scope:'Soft crown, cheek and chin wool around the unchanged original face; no sole, sock, foot, ear, mark or pose geometry edit; fur hood and cuff gathers retained; no new score.'};
await fs.writeFile(path.join(output,'evidence.json'),JSON.stringify(record,null,2)+'\n');
console.log(JSON.stringify({role:'llama',round:'R23',changedShoeLayers:changed.length,preservedFiles:Object.keys(preserved).length,characterSha256:record.afterCharacterSha256}));

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const version='v-31ef58b73af773ce';
const source=path.join(root,'ai-workspace/runtime/review-rounds/round-83/assets/ai/llama',version);
const workspace=path.join(root,'ai-workspace/workspace/llama/r06-standard');
const output=path.join(root,'results/R24/llama/author');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const tail=`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226"><g data-component="r24-llama-single-short-tail">
<defs><linearGradient id="r24-llama-tail-volume" gradientUnits="userSpaceOnUse" x1="103" y1="111" x2="112" y2="124"><stop stop-color="#fff3e3"/><stop offset=".4" stop-color="#f2e0ca"/><stop offset="1" stop-color="#d1b398"/></linearGradient><linearGradient id="r24-llama-tail-root-contact" gradientUnits="userSpaceOnUse" x1="102" y1="117" x2="108" y2="117"><stop stop-color="#ad8d73" stop-opacity=".84"/><stop offset=".54" stop-color="#c7a68a" stop-opacity=".43"/><stop offset="1" stop-color="#dfc7ad" stop-opacity="0"/></linearGradient></defs>
<path d="M81.7 111.1C88.1 110.9 94.2 112.5 100.8 111.6Q103.2 108.24 106.21 109.24Q109.1 109.41 109.68 105.66C112.42 107.34 113.22 110.11 112.9 113.03Q114.09 112.65 114.35 111.72Q115.81 115.91 113.62 119.37L115.12 118.84Q114.55 122.15 110.98 123.47L112.82 124.02Q110.56 126.51 107.19 126.03Q107.89 127.08 109.18 127.37Q105.93 128.77 102.26 126.8Q99.09 126.43 97.1 124.89C92.36 122.98 86.8 116.86 81.7 115.35Z" fill="url(#r24-llama-tail-volume)" stroke="#b39883" stroke-width=".27" stroke-linejoin="round"/>
<path d="M82 111.22Q91.63 111.68 100.73 111.65Q104.34 115.96 106.3 120.9Q106.83 123.7 103.75 126.95Q98.71 126.66 95.35 123.66Q88.76 119.03 81.76 115.14Z" fill="url(#r24-llama-tail-root-contact)"/>
<path d="M104.17 112.25Q106.21 111.21 108.28 112.05Q110.82 111.92 111.16 109.2Q112.43 112.41 109.96 114.06Q108.53 114.7 107.93 116.39Q107.33 114.53 105.78 114.05Q104.39 113.71 104.17 112.25Z" fill="#fff7eb"/>
<path d="M107.54 117.14Q110.11 118.11 112.48 115.6Q111.74 119.06 109.3 119.87Q107.71 120.85 107.18 122.3Q106.77 119.96 107.54 117.14Z" fill="#dfc3a8"/>
<path d="M107.31 120.5Q110.02 120.22 111.71 118.53Q111.07 121.55 108.49 122.48Q107.63 123.12 106.63 123.48Q107.39 122.18 107.31 120.5Z" fill="#fff3df"/>
<path d="M105.51 123.69Q107.44 125.13 109.31 124.47Q108.91 126.14 106.57 126.32Q104.84 126.09 103.31 125.04Z" fill="#c8a98e" opacity=".66"/>
<path d="M106.22 110.36Q107.58 110.96 108.72 110.02M112.59 116.94l-.83 1.18M109.16 124.93l-1.11 .28" fill="none" stroke="#fff9ee" stroke-width=".22" stroke-linecap="round" opacity=".8"/>
</g></svg>`;
const baseline=await fs.readFile(path.join(source,'parts/back.svg'),'utf8');
if(/<path\b/.test(baseline))throw new Error('R23 already contains a tail; refusing duplicate');
const current=await fs.readFile(path.join(workspace,'parts/back.svg'),'utf8');
if(current!==baseline&&current!==tail)throw new Error('Unexpected existing back edits');
const preserved={};
async function walk(dir=''){
 for(const name of await fs.readdir(path.join(workspace,dir))){
  const relative=path.posix.join(dir,name),abs=path.join(workspace,relative),stat=await fs.stat(abs);
  if(stat.isDirectory())await walk(relative);
  else if(!['parts/back.svg','character.svg','compatibility/manifest.json'].includes(relative)&&!/^compatibility\/native-body-\d+\/parts\/back\.svg$/.test(relative))preserved[relative]=sha(await fs.readFile(abs));
 }
}
await walk();await fs.writeFile(path.join(workspace,'parts/back.svg'),tail);
const manifest=JSON.parse(await fs.readFile(path.join(workspace,'compatibility/manifest.json'),'utf8'));
const contracts=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json'),'utf8'));
const targets={};
const compatibilityMatrices={};
for(const[pose,v]of Object.entries(manifest.poses)){
 const trunk=contracts.poses[pose].anchors.trunk;
 if(JSON.stringify(trunk.pelvis.point)!=='[71.75,111]')throw new Error('Different pelvis registration: '+pose);
 // Standard is turned; native targets use their recorded frontal pelvis.
 // Translate only the accessory, retaining the same single visible fan.
 const dx=Number((trunk.pelvis.point[0]-81.7).toFixed(2)),dy=Number((trunk.pelvis.point[1]-111.1).toFixed(2));
 compatibilityMatrices[pose]=[1,0,0,1,dx,dy];
 const compatible=tail.replace('data-component="r24-llama-single-short-tail"','data-component="r24-llama-single-short-tail" transform="translate('+dx+' '+dy+')"');
 targets[pose]=v.targetGeometryHash;
 const relative=pose+'/parts/back.svg';await fs.writeFile(path.join(workspace,'compatibility',relative),compatible);
 v.layers.back=relative;v.hashes['layers.back']=sha(compatible);
}
await fs.writeFile(path.join(workspace,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
const assembled=spawnSync(process.execPath,['tools/remake/assemble-standard-layers.mjs','llama','--outfit-only'],{cwd:root,encoding:'utf8'});
if(assembled.status!==0)throw new Error(assembled.stderr||assembled.stdout);
let frozenMatches=0;for(const[relative,hash]of Object.entries(preserved)){
 if(sha(await fs.readFile(path.join(workspace,relative)))!==hash)throw new Error('Changed existing layer: '+relative);
 try{if(sha(await fs.readFile(path.join(source,relative)))!==hash)throw new Error('Different retained R23 file: '+relative);frozenMatches++;}
 catch(error){if(error.code!=='ENOENT'||relative!=='integration.json')throw error;}
}
await fs.mkdir(output,{recursive:true});
for(const name of ['before','after']){
 const file=path.join(name==='before'?source:workspace,'character.svg');
 await sharp(file).png().toFile(path.join(output,name+'-1x.png'));
 await sharp(file,{density:432}).extract({left:91*6,top:103*6,width:28*6,height:30*6}).png().toFile(path.join(output,name+'-tail-6x.png'));
}
await sharp(Buffer.from(tail),{density:432}).extract({left:78*6,top:103*6,width:41*6,height:30*6}).png().toFile(path.join(output,'tail-isolated-6x.png'));
const seated=[];for(const key of ['back','bottom','top'])seated.push({input:await sharp(path.join(workspace,'parts',key+'.svg'),{density:432}).png().toBuffer(),left:0,top:0});
const seatedPng=await sharp({create:{width:840,height:1356,channels:4,background:'#00000000'}}).composite(seated).png().toBuffer();
await sharp(seatedPng).extract({left:78*6,top:103*6,width:41*6,height:30*6}).png().toFile(path.join(output,'tail-seated-under-garment-6x.png'));
const reference=path.join(root,'../../ai-reference/llama/standard.jpg');
await sharp(reference).resize(140,226,{fit:'contain',background:'#fff'}).png().toFile(path.join(output,'source-1x.png'));
await sharp(reference).resize(840,1356,{fit:'contain',background:'#fff'}).extract({left:94*6,top:100*6,width:28*6,height:32*6}).png().toFile(path.join(output,'source-tail-6x.png'));
const native=path.join(root,'ai-workspace/runtime/native/back/n2.svg');
await sharp(native).png().toFile(path.join(output,'native-plush-bag-1x.png'));
await sharp(native,{density:432}).trim().png().toFile(path.join(output,'native-plush-bag-6x.png'));
const pair=[];for(let i=0;i<2;i++){
 const name=i?'after':'before';pair.push({input:await sharp(path.join(output,name+'-1x.png')).flatten({background:'#f7f3ea'}).toBuffer(),left:30+i*205,top:32});
 pair.push({input:await sharp(path.join(output,name+'-tail-6x.png')).flatten({background:'#f7f3ea'}).toBuffer(),left:10+i*205,top:285});
}
pair.push({input:Buffer.from('<svg width="410" height="30"><text x="65" y="21" font-size="15" fill="#554b3e">R23 / 1x</text><text x="270" y="21" font-size="15" fill="#554b3e">R24 / 1x</text></svg>'),left:0,top:0});
await sharp({create:{width:410,height:475,channels:4,background:'#f7f3ea'}}).composite(pair).png().toFile(path.join(output,'comparison-1x-6x.png'));
const order=['back','back-hair','body','shoes','bottom','top','face','features','front-hair','headwear','hands','prop','fingers','effect'];
const compat=[];let index=0;for(const[pose,v]of Object.entries(manifest.poses)){
 const entries=[];for(const key of order){const file=v.layers[key]?path.join(workspace,'compatibility',v.layers[key]):path.join(workspace,'parts',key+'.svg');entries.push({input:await sharp(file).png().toBuffer(),left:0,top:0});}
 const png=await sharp({create:{width:140,height:226,channels:4,background:'#00000000'}}).composite(entries).png().toBuffer();
 compat.push({input:png,left:index%4*140,top:Math.floor(index/4)*226});index++;
}
await sharp({create:{width:560,height:678,channels:4,background:'#f7f3ea'}}).composite(compat).png().toFile(path.join(output,'compatible-twelve-1x.png'));
const nativeReference={id:'1043302-421',catalogCandidate:'native-back-2',purpose:'fur clump planes and fur edge rhythm only; not a tail anatomical source',swfSha256:sha(await fs.readFile(path.join(root,'../../qq-show-fashion/fashion/raw/1043302-421.swf'))),sixTimesCropStageBounds:[385/6,778/6,211/6,291/6]};
const record={round:'R24',role:'llama',sourceVersion:version,finding:'ll23-r-access short tail',rootInterface:{standardHiddenEntry:[81.7,111.1],compatiblePelvis:[71.75,111],hiddenConnector:true,visibleSource:'standard.jpg right waist behind sleeve',noHiddenAnatomyClaim:true},compatibilityMatrices,nativeReference,manifestChange:'12 new back paths and hashes only',tailSha256:sha(tail),beforeCharacterSha256:sha(await fs.readFile(path.join(source,'character.svg'))),afterCharacterSha256:sha(await fs.readFile(path.join(workspace,'character.svg'))),preservedHashes:preserved,frozenR23MatchedFiles:frozenMatches,targetGeometryHashes:targets,scope:'One back-layer tail, standard and twelve registered back layers only; no existing garment, hair, shoe, face, body or target edits.'};
await fs.writeFile(path.join(output,'evidence.json'),JSON.stringify(record,null,2)+'\n');
console.log(JSON.stringify({role:'llama',round:'R24',tailLayers:13,preservedFiles:Object.keys(preserved).length,characterSha256:record.afterCharacterSha256}));

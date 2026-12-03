import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const workspace=path.join(root,'ai-workspace/workspace/llama/r06-standard');
const source=path.join(root,'ai-workspace/runtime/review-rounds/round-87/assets/ai/llama/v-f9d7bedcc098b21b');
const output=path.join(root,'results/R28/llama');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const polygon=(points,fill)=>`<polygon points="${points}" fill="${fill}"/>`;
const ellipse=(x,y,rx,ry,fill)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
const line=(points,color)=>`<polyline points="${points}" fill="none" stroke="${color}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>`;

// Original visible hood construction. Broad cotton panels carry an open V
// of fleece; its irregular small rounded faces differ from the smooth shell.
// Both original drawcord eyelets are retained at their exact registration.
const art=`<g data-component="r28-cotton-shell-and-overlapping-fleece-V">
<g data-component="r28-visible-cotton-hood-shell">
${polygon('54.8,55.8 57.4,53.2 60,51.4 62.7,51.5 65.1,54.3 68.5,57.5 71.8,55.4 76.6,51.2 80.2,51.5 83.5,53.5 85.8,55.4 85.1,59.7 82,61.8 78.9,63.4 74.3,65.2 70,66.5 64.7,65.2 58.5,62.1 54.7,59.5','#d5bfa5')}
${polygon('55.4,55.9 58.1,53.7 60.5,52.3 62.5,52.4 65.2,55.6 69.5,59.4 73,56.9 77,52.1 80,52.2 83.4,54.3 85,55.8 84,58.8 80.9,61 77.8,62.9 73.4,64.6 69.9,65.6 65.1,64.4 59.4,61.7 55.4,59.1','#f0e1cd')}
${polygon('61.3,51.8 64,52.8 67.3,56.2 69.5,57.8 72.8,55.6 76.7,51.6 78.1,52.5 75.9,56.5 72.4,59.4 69.9,61.7 67.8,60.7 64.9,58.3 61.6,54.4','#cdb7a0')}
</g>
<g data-component="r28-fleece-inner-V">
${polygon('61.8,52 62.6,51.8 63.4,52.7 64.1,52.8 64.6,53.7 65.3,53.8 65.9,54.8 66.5,54.9 67.2,55.9 68.1,56.2 68.6,57.1 69.4,57.4 70.1,57.1 70.7,57.2 71.5,56.3 72.3,56.2 72.8,55.2 73.5,55.1 74.1,54.1 74.9,53.8 75.5,52.8 76.2,52.6 76.7,51.7 77.5,51.8 78,53.2 77.1,54.3 76.4,55.3 75.3,56.3 74.2,57.4 73.3,58.3 72.2,59.2 70,61.3 68.8,61.4 67.6,60.6 66.2,59.8 64.7,58.7 63.4,57.3 62.2,55.8 61.3,54','#e7d5bd')}
${polygon('61.8,52 62.6,51.8 63.4,52.7 64.1,52.8 64.6,53.7 65.3,53.8 65.9,54.8 66.5,54.9 67.2,55.9 68.1,56.2 68.6,57.1 69.4,57.4 70.1,57.1 70.7,57.2 71.5,56.3 72.3,56.2 72.8,55.2 73.5,55.1 74.1,54.1 74.9,53.8 75.5,52.8 76.2,52.6 76.7,51.7 77.5,51.8 77.6,52.9 76.7,54 75.6,55 74.7,56.4 73.4,57.4 72.5,58.4 70,60.6 68.9,60.6 67.7,59.9 66.4,59 64.9,57.8 63.8,56.4 62.5,55 61.6,53.7','#fff1dd')}
${ellipse(63,53.2,1.15,.77,'#fff5e5')}${ellipse(65.1,55.1,1.05,.85,'#fff4e3')}${ellipse(68.1,57.6,1.23,.82,'#fff6e5')}${ellipse(70.8,58.1,1,.85,'#fff5e5')}${ellipse(73.8,55.5,1.12,.82,'#fff5e5')}${ellipse(76.1,53.1,.85,.95,'#fff5e5')}
${polygon('63.7,55.4 64.7,56 65.1,57 64.3,56.7','#d6c1a5')}${polygon('66.5,58.2 67.4,58.8 67.9,59.8 67,59.3','#d2bda1')}${polygon('71.4,59.4 72.3,58.6 72.6,58.8 72.1,59.5','#d7c2a6')}${polygon('75.4,55.1 76,54.4 76.1,55.1 75.7,55.7','#dbc8af')}
</g>
<g data-component="r28-crossing-cotton-front-facings">
${polygon('55.1,56.1 58.4,54.6 61.7,53.8 64.9,57.4 67.5,60 70.2,61.9 67.5,65.4 64.5,64.5 60.4,62.9 56.6,60.8 54.8,58.3','#dfc8aa')}
${polygon('55.7,56.3 58.7,55.3 61.6,54.7 64.3,57.8 67.2,60.6 69.2,62 66.8,64.2 63.6,63.2 60,61.6 56.8,59.7 55.6,58','#f8ebd7')}
${polygon('68.1,63.5 70.2,61.2 73,59.2 76.2,56.8 79.6,53.9 82.7,54.3 85.8,56.2 83.5,58.9 80,61.2 75.7,63.3 71.6,65.1 68.5,65.4','#d7bfa0')}
${polygon('68.8,63.5 70.7,61.7 73.7,59.8 76.9,57.6 79.7,54.7 82.5,55.1 84.8,56.5 82.9,58.2 79.5,60.5 75.5,62.6 71.3,64.4 68.8,64.6','#f3e4cd')}
${polygon('69,64.5 71.5,64.2 75.1,62.7 77.4,61.7 75.5,63.3 71.5,65.1 68.5,65.4','#c9b192')}
${polygon('57.5,57 59.3,56.3 61.3,56.2 63.8,58.7 61.1,57.2 59.4,57.1','#fff1de')}
${polygon('75.5,59.5 78.1,57.6 79.9,55.7 81.8,55.9 80,56.5 78.6,58.1','#fff0db')}
${line('57.7,58.4 59.4,59.3','#d2bda2')}${line('80.2,54.9 81.9,55.3','#d5c0a6')}
</g></g>`;
function bounds(svg,name){const start=svg.indexOf('<g data-component="'+name+'"');if(start<0)throw new Error('Missing '+name);const tokens=/<g\b[^>]*>|<\/g>/g;tokens.lastIndex=start;let depth=0,m;while((m=tokens.exec(svg))){depth+=m[0].startsWith('</')?-1:1;if(!depth)return{start,end:tokens.lastIndex};}throw new Error('Unclosed '+name);}
function revise(svg){const b=bounds(svg,'llama-overlapping-hood-collar');const old=svg.slice(b.start,b.end);const eyelets=['llama-drawcord-eyelet-63.45','llama-drawcord-eyelet-73.25'].map(name=>{const e=bounds(old,name);return old.slice(e.start,e.end);}).join('');return svg.slice(0,b.start)+`<g data-component="llama-overlapping-hood-collar">${art}${eyelets}</g>`+svg.slice(b.end);}
await fs.mkdir(output,{recursive:true});
const previous=JSON.parse(await fs.readFile(path.join(output,'evidence.json'),'utf8').catch(()=>'{"changedLayers":[]}'));
const manifest=JSON.parse(await fs.readFile(path.join(workspace,'compatibility/manifest.json'),'utf8'));
const files=['parts/top.svg',...Object.keys(manifest.poses).map(k=>'compatibility/'+k+'/parts/top.svg')];
const preserved={};
async function walk(dir=''){for(const name of await fs.readdir(path.join(workspace,dir))){const relative=path.posix.join(dir,name),file=path.join(workspace,relative);if((await fs.stat(file)).isDirectory())await walk(relative);else if(!files.includes(relative)&&!['character.svg','compatibility/manifest.json'].includes(relative))preserved[relative]=sha(await fs.readFile(file));}}
await walk();
const changed=[];
for(const relative of files){const baseline=await fs.readFile(path.join(source,relative),'utf8'),next=revise(baseline),current=await fs.readFile(path.join(workspace,relative),'utf8');if(current!==baseline&&current!==next&&sha(current)!==previous.changedLayers.find(x=>x.relative===relative)?.after)throw new Error('Unexpected local edit '+relative);await fs.writeFile(path.join(workspace,relative),next);changed.push({relative,before:sha(baseline),after:sha(next)});if(relative.startsWith('compatibility/'))manifest.poses[relative.split('/')[1]].hashes['layers.top']=sha(next);}
for(const value of Object.values(manifest.poses)){
 value.provenance=value.provenance.filter(p=>p.round!=='R28');
 value.provenance.push({round:'R28',part:'top/visible-hood',authorSource:'tools/remake/characters/llama-r28-fleece-v-hood.mjs',authorSourceSha256:sha(await fs.readFile(fileURLToPath(import.meta.url))),reference:'Llama standard.jpg; fashion-design/03-garment.md 4.1; drawing-study/02-garment-parts visible hood shell and fleece V.',changes:'Original broad cotton shell and overlapping front facings with a distinct irregular fleece inner V. Replaces only the old thin hood-collar artwork, preserving exact original two eyelet groups and every drawcord/pom/sleeve/hand/waist layer.',nativeBorrowing:'None in new art; 1043298-421 is a shallow turned-edge comparison and 1018295 is a mall fleece comparison, not traced geometry.',preserved:'R27 bottom-owned U/long tag/short chain and empty prop, body/anatomy and native target registration.'});
}
await fs.writeFile(path.join(workspace,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
const assembled=spawnSync(process.execPath,['tools/remake/assemble-standard-layers.mjs','llama','--outfit-only'],{cwd:root,encoding:'utf8'});if(assembled.status!==0)throw new Error(assembled.stderr||assembled.stdout);
let frozenMatches=0;for(const[relative,hash]of Object.entries(preserved)){if(sha(await fs.readFile(path.join(workspace,relative)))!==hash)throw new Error('Changed preserved file '+relative);try{if(sha(await fs.readFile(path.join(source,relative)))!==hash)throw new Error('Frozen R27 mismatch '+relative);frozenMatches++;}catch(error){if(error.code!=='ENOENT'||relative!=='integration.json')throw error;}}
const region={left:50*4,top:45*4,width:40*4,height:26*4};
const order=['back','back-hair','body','shoes','bottom','top','face','features','front-hair','headwear','hands','prop','fingers','effect'];
for(const state of ['before','after']){
 const base=state==='before'?source:workspace,full=await sharp(path.join(base,'character.svg')).png().toBuffer();
 await fs.writeFile(path.join(output,state+'-1x.png'),full);await sharp(full).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(output,state+'-4x.png'));
 await sharp(full).resize(560,904,{kernel:'nearest'}).extract(region).png().toFile(path.join(output,state+'-full-neck-4x.png'));
 const topRaster=await sharp(path.join(base,'parts/top.svg')).png().toBuffer();await sharp(topRaster).resize(560,904,{kernel:'nearest'}).extract(region).png().toFile(path.join(output,state+'-top-neck-4x.png'));
 const tiles=[];let index=0;
 for(const[pose,value]of Object.entries(manifest.poses)){
  const layers=[];for(const key of order){const file=value.layers[key]?path.join(base,'compatibility',value.layers[key]):path.join(base,'parts',key+'.svg');layers.push({input:await sharp(file).png().toBuffer(),left:0,top:0});}
  const png=await sharp({create:{width:140,height:226,channels:4,background:'#00000000'}}).composite(layers).png().toBuffer();
  await fs.writeFile(path.join(output,state+'-'+pose+'-1x.png'),png);await sharp(png).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(output,state+'-'+pose+'-4x.png'));await sharp(png).resize(560,904,{kernel:'nearest'}).extract(region).png().toFile(path.join(output,state+'-'+pose+'-neck-4x.png'));tiles.push({input:png,left:index%4*140,top:Math.floor(index/4)*226});index++;
 }
 await sharp({create:{width:560,height:678,channels:4,background:'#f7f3ea'}}).composite(tiles).png().toFile(path.join(output,state+'-compatible-twelve-1x.png'));
}
const pair=[];for(let i=0;i<2;i++){const state=i?'after':'before';pair.push({input:await sharp(path.join(output,state+'-1x.png')).toBuffer(),left:20+i*180,top:0});pair.push({input:await sharp(path.join(output,state+'-full-neck-4x.png')).toBuffer(),left:i*180,top:240});pair.push({input:await sharp(path.join(output,state+'-top-neck-4x.png')).toBuffer(),left:i*180,top:355});}
await sharp({create:{width:360,height:459,channels:4,background:'#f7f3ea'}}).composite(pair).png().toFile(path.join(output,'comparison-1x-4x.png'));
const record={round:'R28',internalRound:88,role:'llama',baseRound:87,baseVersion:'v-f9d7bedcc098b21b',finding:'ll27-hood',beforeCharacterSha256:sha(await fs.readFile(path.join(source,'character.svg'))),afterCharacterSha256:sha(await fs.readFile(path.join(workspace,'character.svg'))),changedLayers:changed,preservedHashes:preserved,frozenR27MatchedFiles:frozenMatches,compatibilityManifestSha256:sha(await fs.readFile(path.join(workspace,'compatibility/manifest.json'))),scope:'Visible hood-collar group only in 13 top layers. Original two drawcord eyelet groups retained verbatim; all surrounding top artwork and every other source layer preserved. No pose/body/hand/feet/waist or native target edit.',authoredGeometry:'Original polygons and ellipses, short fixed 1 px polylines; no traced native material or new Bezier/gradient.'};
await fs.writeFile(path.join(output,'evidence.json'),JSON.stringify(record,null,2)+'\n');
console.log(JSON.stringify({role:'llama',round:'R28',changedLayers:changed.length,preservedFiles:Object.keys(preserved).length,characterSha256:record.afterCharacterSha256}));

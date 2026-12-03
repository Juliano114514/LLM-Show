import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const workspace=path.join(root,'ai-workspace/workspace/llama/r06-standard');
const source=path.join(root,'ai-workspace/runtime/review-rounds/round-86/assets/ai/llama/v-4bbd1e69f5011850');
const output=path.join(root,'results/R27/llama');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const line=(points,color='#6387ae')=>`<polyline points="${points}" fill="none" stroke="${color}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>`;
const polygon=(points,color)=>`<polygon points="${points}" fill="${color}"/>`;
const ellipse=(x,y,rx,ry,color)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}"/>`;

// Original garment-owned drawstrings: a long U loop, a two-wing knot,
// the retained long tag, and a separate short tassel/bead/pom chain.
// New art uses basic polygons/ellipses and fixed 1 px polylines only.
const cords=`<g data-component="r27-waist-long-loop-and-short-chain">
<g data-component="r27-independent-long-U-loop">
${line('69.2,105.7 68.4,108.9 67.7,111.2 66.4,114.1 65.7,116.2 66,117.4 66.8,118 67.8,117.9 68.5,116.8 69.1,114.7 69.8,109.1 70.6,106')}
${polygon('66.3,115.3 66,116.5 66.5,117.3 67.2,117.4 67.4,117 66.7,116.9 66.6,116.3 66.9,115.2','#a8c4dc')}
</g>
<g data-component="r27-bow-and-separated-cord-tails">
${line('72.6,110.5 73.4,112.9 73.9,115.2 73.7,118.1')}
${line('73.7,118.1 72.2,116.7 70.5,115.8 69.4,115.8 69.1,116.8 69.7,118 71.1,118.9 72.5,119 73.7,118.1')}
${line('73.7,118.1 75.1,116.6 76.6,116.4 78,117 78.3,118.2 77.7,119.1 76.1,119.2 74.6,118.8 73.7,118.1')}
${line('73.5,119 72.4,126 71.6,133 71.4,138.9')}
${line('74.5,119.2 75.6,121 77,123.6')}
${ellipse(73.8,118.1,.65,.8,'#52799f')}
</g>
<g data-component="r27-short-bell-bead-pom-chain">
${ellipse(77,123.8,.65,.7,'#c7ad90')}
${polygon('76.9,124 75.9,125 75.3,127.2 76.2,127.8 77.7,128 79.4,127.4 78.5,125.1 77.5,124','#d7bfa4')}
${polygon('76.9,124.3 76.2,125.4 75.8,127 76.8,127.3 78.2,127.3 77.9,125.4 77.4,124.3','#f5e7d3')}
${polygon('77.6,124.6 78.2,125.6 78.6,127.1 79.1,127.3 78.5,125.1','#e8d5bb')}
${line('77,125.4 76.7,126.9','#c7ad91')}
${line('77.6,127.9 77.8,128.6','#bfa68a')}
${ellipse(77.8,129,.8,.8,'#cbb499')}${ellipse(77.55,128.8,.4,.4,'#f7ead6')}
${line('78,129.7 78.2,130.4','#c5ad91')}
${polygon('78,130 78.9,129.8 79.4,130.5 80.3,130.6 80.5,131.5 81,132 80.7,132.8 80.9,133.7 80.2,134.1 79.9,134.9 78.9,134.9 78.2,135.3 77.5,134.9 76.5,134.8 76.3,134.1 75.7,133.5 76,132.7 75.8,131.9 76.6,131.4 76.9,130.5 77.6,130.6','#d1b99c')}
${polygon('78,130 78.9,130 79.3,130.7 80.1,130.8 80.1,131.6 80.6,132.1 80.3,132.8 80.5,133.5 79.9,133.8 79.6,134.4 78.8,134.4 78.1,134.8 77.5,134.5 76.8,134.4 76.6,133.8 76,133.3 76.3,132.7 76.1,132.1 76.9,131.6 77.1,130.8 77.8,130.9','#f1e4cd')}
${polygon('77.3,131 77.8,131.2 78.4,130.5 78.9,131.1 79.6,131.2 79.6,132 80.1,132.3 79.7,132.8 79.8,133.3 79.1,133.5 78.8,134 78.1,133.6 77.5,133.9 77.1,133.4 76.6,133.4 76.8,132.8 76.5,132.3 77.1,131.9','#fff2df')}
</g></g>`;

function bounds(svg,name){const start=svg.indexOf('<g data-component="'+name+'"');if(start<0)throw new Error('Missing '+name);const tokens=/<g\b[^>]*>|<\/g>/g;tokens.lastIndex=start;let depth=0,m;while((m=tokens.exec(svg))){depth+=m[0].startsWith('</')?-1:1;if(!depth)return{start,end:tokens.lastIndex};}throw new Error('Unclosed '+name);}
function reviseBottom(svg){const b=bounds(svg,'r09-waist-ribbon-and-tag'),old=svg.slice(b.start,b.end);const paths=[...old.matchAll(/<path\b[^>]*\/>/g)];if(paths.length!==8)throw new Error('Unexpected R26 waist paths');const tag=old.slice(paths[2].index,-4);const next=`<g data-component="r09-waist-ribbon-and-tag">${cords}${tag}</g>`;return svg.slice(0,b.start)+next+svg.slice(b.end);}
await fs.mkdir(output,{recursive:true});
const previous=JSON.parse(await fs.readFile(path.join(output,'evidence.json'),'utf8').catch(()=>'{"changedLayers":[]}'));
const manifest=JSON.parse(await fs.readFile(path.join(workspace,'compatibility/manifest.json'),'utf8'));
const emptyProp=await fs.readFile(path.join(source,'parts/prop.svg'),'utf8');
const files=['parts/bottom.svg',...Object.keys(manifest.poses).flatMap(k=>['compatibility/'+k+'/parts/bottom.svg','compatibility/'+k+'/parts/prop.svg'])];
const preserved={};
async function walk(dir=''){for(const name of await fs.readdir(path.join(workspace,dir))){const relative=path.posix.join(dir,name),file=path.join(workspace,relative);if((await fs.stat(file)).isDirectory())await walk(relative);else if(!files.includes(relative)&&!['character.svg','compatibility/manifest.json'].includes(relative))preserved[relative]=sha(await fs.readFile(file));}}
await walk();
const changed=[];
for(const relative of files){const baseline=await fs.readFile(path.join(source,relative),'utf8'),next=relative.endsWith('/prop.svg')?emptyProp:reviseBottom(baseline),current=await fs.readFile(path.join(workspace,relative),'utf8');if(current!==baseline&&current!==next&&sha(current)!==previous.changedLayers.find(x=>x.relative===relative)?.after)throw new Error('Unexpected local edit '+relative);await fs.writeFile(path.join(workspace,relative),next);changed.push({relative,before:sha(baseline),after:sha(next)});if(relative.startsWith('compatibility/'))manifest.poses[relative.split('/')[1]].hashes['layers.'+(relative.endsWith('/prop.svg')?'prop':'bottom')]=sha(next);}
for(const value of Object.values(manifest.poses)){
 const entry=value.provenance.find(p=>p.part==='prop');
 entry.method='R27: Skirt waist drawstrings, bow and tag are garment-owned in bottom, matching the standard. The redundant independent prop waist set is removed; prop is an empty compatible canvas. The long U loop and independent short bell/bead/pom chain are original new art on the skirt. Existing hands, sleeves, body and the original tag location remain unchanged.';
 value.provenance=value.provenance.filter(p=>p.round!=='R27');
 value.provenance.push({round:'R27',part:'bottom/prop',authorSource:'tools/remake/characters/llama-r27-waist-strings.mjs',authorSourceSha256:sha(await fs.readFile(fileURLToPath(import.meta.url))),reference:'Llama standard.jpg; fashion-design/04-accessories.md 5.10/5.11/5.13; drawing-study/04-accessories and 02 skirt waist.',nativeBorrowing:'None in new R27 art; original polygons, ellipses and fixed 1 px polylines.',preserved:'Native target geometry, body/anatomy, pose, top, hands, hair, shoes and long-tag paint.'});
}
await fs.writeFile(path.join(workspace,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
const assembled=spawnSync(process.execPath,['tools/remake/assemble-standard-layers.mjs','llama','--outfit-only'],{cwd:root,encoding:'utf8'});if(assembled.status!==0)throw new Error(assembled.stderr||assembled.stdout);
let frozenMatches=0;for(const[relative,hash]of Object.entries(preserved)){if(sha(await fs.readFile(path.join(workspace,relative)))!==hash)throw new Error('Changed preserved file '+relative);try{if(sha(await fs.readFile(path.join(source,relative)))!==hash)throw new Error('Frozen R26 mismatch '+relative);frozenMatches++;}catch(error){if(error.code!=='ENOENT'||relative!=='integration.json')throw error;}}
const order=['back','back-hair','body','shoes','bottom','top','face','features','front-hair','headwear','hands','prop','fingers','effect'];
const region={left:62*4,top:104*4,width:25*4,height:51*4};
for(const state of ['before','after']){
 const base=state==='before'?source:workspace;
 const fullRaster=await sharp(path.join(base,'character.svg')).png().toBuffer();
 const bottomRaster=await sharp(path.join(base,'parts/bottom.svg')).png().toBuffer();
 await fs.writeFile(path.join(output,state+'-1x.png'),fullRaster);
 await sharp(fullRaster).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(output,state+'-4x.png'));
 await sharp(fullRaster).resize(560,904,{kernel:'nearest'}).extract(region).png().toFile(path.join(output,state+'-waist-4x.png'));
 await sharp(bottomRaster).resize(560,904,{kernel:'nearest'}).extract(region).png().toFile(path.join(output,state+'-bottom-waist-4x.png'));
 const tiles=[];let index=0;
 for(const[pose,value]of Object.entries(manifest.poses)){
  const layers=[];for(const key of order){const file=value.layers[key]?path.join(base,'compatibility',value.layers[key]):path.join(base,'parts',key+'.svg');layers.push({input:await sharp(file).png().toBuffer(),left:0,top:0});}
  const png=await sharp({create:{width:140,height:226,channels:4,background:'#00000000'}}).composite(layers).png().toBuffer();
  await fs.writeFile(path.join(output,state+'-'+pose+'-1x.png'),png);
  await sharp(png).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(output,state+'-'+pose+'-4x.png'));
  await sharp(png).resize(560,904,{kernel:'nearest'}).extract(region).png().toFile(path.join(output,state+'-'+pose+'-waist-4x.png'));
  tiles.push({input:png,left:index%4*140,top:Math.floor(index/4)*226});index++;
 }
 await sharp({create:{width:560,height:678,channels:4,background:'#f7f3ea'}}).composite(tiles).png().toFile(path.join(output,state+'-compatible-twelve-1x.png'));
}
const comparison=[];for(let i=0;i<2;i++){const state=i?'after':'before';comparison.push({input:await sharp(path.join(output,state+'-1x.png')).toBuffer(),left:20+i*170,top:0});comparison.push({input:await sharp(path.join(output,state+'-waist-4x.png')).toBuffer(),left:350+i*125,top:0});}
await sharp({create:{width:600,height:226,channels:4,background:'#f7f3ea'}}).composite(comparison).png().toFile(path.join(output,'comparison-1x-4x.png'));
const record={round:'R27',internalRound:87,role:'llama',baseRound:86,baseVersion:'v-4bbd1e69f5011850',finding:'ll26-waist-strings',beforeCharacterSha256:sha(await fs.readFile(path.join(source,'character.svg'))),afterCharacterSha256:sha(await fs.readFile(path.join(workspace,'character.svg'))),changedLayers:changed,preservedHashes:preserved,frozenR26MatchedFiles:frozenMatches,compatibilityManifestSha256:sha(await fs.readFile(path.join(workspace,'compatibility/manifest.json'))),scope:'Standard and 12 compatible bottom waist groups only; long U loop and short independent bell/bead/pom chain added. Existing tag paint kept. Redundant 12 compatible prop waist sets removed and semantics synchronized. No other source layers, body, hands, top, hair, feet or targets changed.',authoredGeometry:'Original basic polygons and ellipses with fixed 1 px polylines; no traced native material or added Bezier/gradient.'};
await fs.writeFile(path.join(output,'evidence.json'),JSON.stringify(record,null,2)+'\n');
console.log(JSON.stringify({role:'llama',round:'R27',changedLayers:changed.length,preservedFiles:Object.keys(preserved).length,characterSha256:record.afterCharacterSha256}));

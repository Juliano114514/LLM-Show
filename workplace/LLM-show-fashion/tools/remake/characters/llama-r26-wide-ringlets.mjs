import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const workspace=path.join(root,'ai-workspace/workspace/llama/r06-standard');
const source=path.join(root,'ai-workspace/runtime/review-rounds/round-85/assets/ai/llama/v-f017a5d7ca954bab');
const output=path.join(root,'results/R26/llama');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function poly(points,fill){
 // Cut each polygon corner into straight segments. The delivered geometry
 // remains a closed polygon, with no curve commands or variable-width pen.
 for(let pass=0;pass<2;pass++)points=points.flatMap((p,i)=>{const q=points[(i+1)%points.length];return[[p[0]*.8+q[0]*.2,p[1]*.8+q[1]*.2],[p[0]*.2+q[0]*.8,p[1]*.2+q[1]*.8]];});
 return `<polygon points="${points.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')}" fill="${fill}"/>`;
}

// Original authored straight-segment spines. The third coordinate is each
// station's half-width: broad outer turns narrow into the overlap valleys.
// No native paths, Bezier interpolation, gradients or pressure-width strokes.
const locks=[
 {id:'far-outer',points:[[56,30,.3],[52,37,1.8],[49,45,3],[47,53,3.8],[43,60,4.3],[39,66,4.1],[38,71,3],[40,76,2],[44,80,3.8],[45,84,4.2],[43,88,3],[39,91,2.5],[36,92,.2]]},
 {id:'far-lower',points:[[54,46,.2],[50,53,2.6],[48,61,4.1],[47,68,4.6],[43,75,3.3],[39,80,2],[38,84,2.9],[40,89,4.7],[43,94,3.8],[42,98,2.3],[39,101,.2]]},
 {id:'far-inner',points:[[58,44,.2],[56,52,2.9],[52,59,4.1],[49,64,3],[48,69,2.2],[50,74,3.7],[51,79,4.4],[49,84,3.2],[45,88,2.1],[44,93,2.8],[45,97,.1]]},
 {id:'near-outer',points:[[82,35,.2],[85,43,2.5],[91,50,4.2],[99,55,4.5],[104,61,3.5],[103,66,2.1],[99,70,2.8],[100,75,4.8],[106,79,5.1],[111,84,3.7],[112,89,2],[109,94,2.9],[104,97,3.2],[102,101,1.7],[104,103,.1]]},
 {id:'near-middle',points:[[80,42,.2],[84,48,2.6],[89,54,4],[94,60,4.5],[95,65,2.6],[92,70,2],[93,75,3.5],[99,80,4.6],[103,85,3.9],[102,90,2.2],[98,94,2.5],[96,99,3.2],[98,103,2],[102,104,.1]]},
 {id:'near-inner',points:[[78,45,.2],[81,51,2.8],[85,57,4.2],[86,62,3.8],[83,67,2.2],[83,72,2.8],[88,77,4],[91,82,3.4],[90,87,2.2],[87,92,3.1],[88,96,1.8],[91,98,.1]]},
];
function band(points,a,b){
 const edges=[[],[]];
 for(let i=0;i<points.length;i++){
  const[x,y,width]=points[i],prev=points[Math.max(0,i-1)],next=points[Math.min(points.length-1,i+1)];
  const dx=next[0]-prev[0],dy=next[1]-prev[1],length=Math.hypot(dx,dy);
  edges[0].push([x-dy/length*width*a,y+dx/length*width*a]);
  edges[1].push([x-dy/length*width*b,y+dx/length*width*b]);
 }
 return [...edges[0],...edges[1].reverse()];
}
function ringlet({id,points},index){
 const base=poly(band(points,-1,1),'#c5b09a');
 const face=poly(band(points,-.82,.94),'#e8d9c2');
 const light=poly(band(points,-.52,.39),'#f8ecd7');
 // Short, unequal valley faces sit on inward turns, leaving broad lit turns.
 const valleys=(index<3?[3,7]:[4,8]).map((start,j)=>poly(band(points.slice(start,start+3),j?-.91:.12,j?-.34:.87),'#d4bfa4')).join('');
 const cut=points.slice(index<3?8:9,index<3?10:11).map(p=>p.slice(0,2));
 const line=`<polyline points="${cut.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#b7a087" stroke-width="1" stroke-linecap="round"/>`;
 return `<g data-component="r26-wide-${id}">${base}${face}${light}${valleys}${line}</g>`;
}
function groupBounds(svg,name){
 const start=svg.indexOf('<g data-component="'+name+'"');if(start<0)throw new Error('Missing '+name);
 const tokens=/<g\b[^>]*>|<\/g>/g;tokens.lastIndex=start;let depth=0,m;
 while((m=tokens.exec(svg))){depth+=m[0].startsWith('</')?-1:1;if(!depth)return{start,end:tokens.lastIndex};}
 throw new Error('Unclosed '+name);
}
function revise(svg){
 const ids=['far-outer','far-soft','far-inner','near-upper','near-outer','near-nape'];
 for(let i=0;i<ids.length;i++){const b=groupBounds(svg,'r20-rear-'+ids[i]);svg=svg.slice(0,b.start)+ringlet(locks[i],i)+svg.slice(b.end);}
 return svg;
}
await fs.mkdir(output,{recursive:true});
const manifest=JSON.parse(await fs.readFile(path.join(workspace,'compatibility/manifest.json'),'utf8'));
const previous=JSON.parse(await fs.readFile(path.join(output,'evidence.json'),'utf8').catch(()=>'{"changedLayers":[]}'));
const names=['parts/back-hair.svg',...Object.keys(manifest.poses).map(k=>'compatibility/'+k+'/parts/back-hair.svg')];
const preserved={};
async function walk(dir=''){for(const name of await fs.readdir(path.join(workspace,dir))){const relative=path.posix.join(dir,name),file=path.join(workspace,relative);if((await fs.stat(file)).isDirectory())await walk(relative);else if(!names.includes(relative)&&!['character.svg','compatibility/manifest.json'].includes(relative))preserved[relative]=sha(await fs.readFile(file));}}
await walk();
const changed=[];
for(const relative of names){const baseline=await fs.readFile(path.join(source,relative),'utf8'),next=revise(baseline),current=await fs.readFile(path.join(workspace,relative),'utf8');if(current!==baseline&&current!==next&&sha(current)!==previous.changedLayers.find(x=>x.relative===relative)?.after)throw new Error('Unexpected local edit '+relative);await fs.writeFile(path.join(workspace,relative),next);changed.push({relative,before:sha(baseline),after:sha(next)});if(relative.startsWith('compatibility/'))manifest.poses[relative.split('/')[1]].hashes['layers.back-hair']=sha(next);}
for(const value of Object.values(manifest.poses)){
 const entry=value.provenance.find(p=>p.part==='back-hair');
 entry.method='R26: Retained crown root and registration. Six former narrow rear ringlets replaced with original broad polygon curl groups, unequal widths, short warm valley faces and fixed 1 px return lines. The existing body and sleeves occlude the rear hair at their original registration; front hair, native hands, ears and clip are unchanged.';
 entry.rootReference='Llama standard.jpg and drawing-study/01-hair.png panels 04/05/06; fashion-design/02-hair.md 3.5-3.7. Native 1014731-402/482 for curl overlap and interrupted light faces; 1014947-482 for pale hair contrast; 1001563-402 for rear crown mass. Structural comparison only, no native path or paint copied in R26.';
 value.provenance=value.provenance.filter(p=>p.round!=='R26');
 value.provenance.push({round:'R26',part:'back-hair',authorSource:'tools/remake/characters/llama-r26-wide-ringlets.mjs',authorSourceSha256:sha(await fs.readFile(fileURLToPath(import.meta.url))),nativeBorrowing:'None in new R26 art; original polygon geometry and color faces.',preserved:'Native target geometry, anatomy, all other layers and three existing arm families.'});
}
await fs.writeFile(path.join(workspace,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
const assembled=spawnSync(process.execPath,['tools/remake/assemble-standard-layers.mjs','llama','--outfit-only'],{cwd:root,encoding:'utf8'});if(assembled.status!==0)throw new Error(assembled.stderr||assembled.stdout);
let frozenMatches=0;
for(const[relative,hash]of Object.entries(preserved)){
 if(sha(await fs.readFile(path.join(workspace,relative)))!==hash)throw new Error('Preserved file changed '+relative);
 try{if(sha(await fs.readFile(path.join(source,relative)))!==hash)throw new Error('Frozen R25 mismatch '+relative);frozenMatches++;}catch(error){if(error.code!=='ENOENT'||relative!=='integration.json')throw error;}
}
for(const state of ['before','after']){const base=state==='before'?source:workspace;await sharp(path.join(base,'character.svg')).png().toFile(path.join(output,state+'-1x.png'));await sharp(path.join(base,'character.svg')).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(output,state+'-4x.png'));await sharp(path.join(base,'parts/back-hair.svg')).png().toFile(path.join(output,state+'-back-hair-1x.png'));await sharp(path.join(base,'parts/back-hair.svg')).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(output,state+'-back-hair-4x.png'));}
const order=['back','back-hair','body','shoes','bottom','top','face','features','front-hair','headwear','hands','prop','fingers','effect'];
const compatibilityProof=[];let index=0;
for(const[pose,value]of Object.entries(manifest.poses)){const entries=[];for(const key of order){const file=value.layers[key]?path.join(workspace,'compatibility',value.layers[key]):path.join(workspace,'parts',key+'.svg');entries.push({input:await sharp(file).png().toBuffer(),left:0,top:0});}const png=await sharp({create:{width:140,height:226,channels:4,background:'#00000000'}}).composite(entries).png().toBuffer();await fs.writeFile(path.join(output,pose+'-1x.png'),png);await sharp(png).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(output,pose+'-4x.png'));compatibilityProof.push({input:png,left:index%4*140,top:Math.floor(index/4)*226});index++;}
await sharp({create:{width:560,height:678,channels:4,background:'#f7f3ea'}}).composite(compatibilityProof).png().toFile(path.join(output,'compatible-twelve-1x.png'));
for(const id of ['1014731-482','1014947-482','1014731-402','1001563-402'])await sharp(path.join(root,'../../qq-show-fashion/fashion/previews/'+id+'.swf/1.png')).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(output,'native-'+id+'-4x.png'));
const compare=[];for(let i=0;i<2;i++){const state=i?'after':'before';compare.push({input:await sharp(path.join(output,state+'-1x.png')).toBuffer(),left:35+i*170,top:0});compare.push({input:await sharp(path.join(output,state+'-4x.png')).extract({left:29*4,top:36*4,width:88*4,height:74*4}).toBuffer(),left:i*360,top:250});}
await sharp({create:{width:720,height:546,channels:4,background:'#f7f3ea'}}).composite(compare).png().toFile(path.join(output,'comparison-1x-4x.png'));
const record={round:'R26',internalRound:86,role:'llama',baseRound:85,baseVersion:'v-f017a5d7ca954bab',beforeCharacterSha256:sha(await fs.readFile(path.join(source,'character.svg'))),afterCharacterSha256:sha(await fs.readFile(path.join(workspace,'character.svg'))),changedLayers:changed,preservedHashes:preserved,frozenR25MatchedFiles:frozenMatches,compatibilityManifestSha256:sha(await fs.readFile(path.join(workspace,'compatibility/manifest.json'))),scope:'Six rear narrow ringlet groups replaced with original wide polygon curls. Crown root and existing short root filaments retained; all other standard/compatible layers and anatomy unchanged. Existing 12 compatibility targets retained; no new sample.',authoredGeometry:'Straight-segment polygon bands, hard color faces, short fixed 1 px polylines; no Bezier, gradients or native tracing in new art.'};
await fs.writeFile(path.join(output,'evidence.json'),JSON.stringify(record,null,2)+'\n');
console.log(JSON.stringify({round:'R26',role:'llama',changedLayers:changed.length,preservedFiles:Object.keys(preserved).length,characterSha256:record.afterCharacterSha256}));

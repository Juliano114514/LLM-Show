import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {order,strip,wrap} from '../../fashion-character.mjs';

const root=path.resolve(import.meta.dirname,'../../..');
const repo=path.resolve(root,'../..');
const source=path.join(root,'ai-workspace/workspace/minimax/r06-standard');
const result=path.join(root,'results/R27/minimax');
const out=path.join(result,'author');
const sharp=createRequire(import.meta.url)(path.join(root,'../LLM-show-classic/tools/.deps/node_modules/sharp'));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const beforeHash='bbf34d0124671fda4bad07ca0aa9efffc30a674dce4da2a168d179e25309f091';
const fill=(color,d)=>`<path fill="${color}" d="${d}"/>`;
const seam=(x1,y1,x2,y2,color)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="1" vector-effect="non-scaling-stroke" stroke-linecap="round"/>`;

// Local x runs from the unchanged wrist towards the standard sleeve.
const standardLeft=[
 fill('#ab747e','M-.9 -5.05L1.3 -5.4L3.7 -4.65L4.4 -2.65L4.55 .8L4 3.8L2.1 4.8L-.5 4.65L-2.1 3.65L-2.8 .5L-2.4 -3.5Z'),
 fill('#d38b9b','M-.5 -4.65L1.4 -4.9L3.25 -4.3L3.8 -2.35L3.95 .7L3.5 3.3L1.8 4.15L-.4 4L-1.7 3.25L-2.2 .3L-1.9 -3.3Z'),
 fill('#e6b0ba','M-.5 -4.65L1.4 -4.9L3.25 -4.3L3.55 -3.3L1.5 -3.8L-.65 -3.6L-1.9 -2.75L-1.9 -3.3Z'),
 fill('#b36c7c','M-1.7 2.25L.4 3.25L2.1 3.35L3.7 2.75L3.5 3.3L1.8 4.15L-.4 4L-1.7 3.25Z'),
 fill('#a99085','M-3.15 -3.95L-1.5 -4.35L.25 -3.8L.9 -1.8L1.15 .5L.6 2.75L-1.3 3.1L-3.2 2.05L-3.65 -.5Z'),
 fill('#f3e8df','M-3.05 -3.65L-1.45 -3.95L-.1 -3.45L.35 -1.65L.6 .45L.15 2.15L-1.3 2.45L-2.95 1.6L-3.25 -.45Z'),
 fill('#fff7ec','M-3.05 -3.65L-1.45 -3.95L-.1 -3.45L.1 -2.55L-1.5 -2.9L-3.15 -2.65Z'),
 fill('#c9b0a2','M-2.95 1.1L-1.25 1.85L.25 1.55L.15 2.15L-1.3 2.45L-2.95 1.6Z'),
 seam(-.9,-1.2,-.75,.1,'#d2bcb0'),
].join('');
const standardRight=[
 '<g transform="translate(1.5 0)">',
 fill('#b49b8d','M1.3 -5.05L3 -4.85L4.6 -3.8L4.85 -.8L4.55 2.75L3.1 3.9L1.25 3.8L.5 1Z'),
 fill('#ecddd0','M1.5 -4.55L3 -4.4L4.1 -3.45L4.4 -.7L4.1 2.4L2.8 3.3L1.5 3.2L.95 .9Z'),
 fill('#a86673','M-.65 -4.8L.8 -5L2.15 -4.45L2.65 -2.3L2.75 .65L2.2 3.45L.65 4L-.8 3.4L-1.6 1L-1.7 -2.2Z'),
 fill('#d48a9b','M-.45 -4.35L.8 -4.55L1.75 -4.05L2.15 -2.1L2.2 .55L1.75 2.95L.6 3.45L-.45 2.95L-1.15 .8L-1.2 -2.1Z'),
 fill('#edb2be','M-.45 -4.35L.8 -4.55L1.75 -4.05L1.95 -3L.7 -3.45L-.7 -3.05L-1.1 -1.8L-1.2 -2.1Z'),
 fill('#b36d7e','M-1.05 1L.05 2.3L1.95 2.15L1.75 2.95L.6 3.45L-.45 2.95Z'),
 '</g>',
 fill('#a68b7b','M-3.35 -3.75L-1.1 -4.1L.95 -3.65L1.5 -1.65L1.65 .7L1.1 2.65L-1.15 3.1L-3.15 2.25L-3.6 -.5Z'),
 fill('#f4e9dd','M-3.1 -3.35L-1.05 -3.7L.55 -3.3L1.05 -1.5L1.2 .55L.75 2.15L-1.1 2.6L-2.85 1.85L-3.15 -.45Z'),
 fill('#fff7ed','M-3.1 -3.35L-1.05 -3.7L.55 -3.3L.75 -2.45L-1.1 -2.8L-3.1 -2.45Z'),
 fill('#cbb2a3','M-2.85 1.15L-1.1 2L.95 1.55L.75 2.15L-1.1 2.6L-2.85 1.85Z'),
 '<ellipse cx=".15" cy=".05" rx=".55" ry=".65" fill="#b69c8b"/><ellipse cx=".03" cy="-.08" rx=".28" ry=".34" fill="#edddc9"/>',
].join('');

// Native adapters use local y towards the wrist. Keep their transforms and
// original hand-side boundary, widening the two cloth faces sleevewards.
function compatibleCuff(raised){
 const pink=raised?'M-4.65 -5.35L-2.1 -5.8L1.7 -5.9L4.65 -5.3L4.5 -1.55L2.4 -.9L-.9 -.85L-4.45 -.45Z':'M-4.6 -6L-2.1 -5.55L1.5 -5.5L4.65 -6L4.75 -2.15L2.6 -1.1L-.5 -.9L-4.5 -1.4Z';
 return [fill('#aa6d79',pink),
 fill('#d58d9e',raised?'M-4.2 -4.95L-1.9 -5.35L1.7 -5.45L4.2 -4.9L4.05 -1.85L2.3 -1.35L-.9 -1.3L-4 -1Z':'M-4.2 -5.5L-2 -5.1L1.5 -5.05L4.2 -5.5L4.3 -2.45L2.5 -1.55L-.5 -1.35L-4 -1.8Z'),
 fill('#eab2bf','M-4.05 -4.9L-1.8 -4.55L1.7 -4.55L4.05 -4.95L4 -4.15L1.7 -3.75L-1.8 -3.8L-4 -4.1Z'),
 fill('#ac9286',raised?'M-4.2 -2.95L-1.4 -3.2L1.6 -3.25L4.3 -3.45L4.32 -.39L1.3 -.15L-1.36 -.22L-4.38 .11Z':'M-4.25 -3.4L-1.6 -2.8L1.6 -2.85L4.3 -3.45L4.53 .41L1.6 .85L-1.6 .85L-4.42 .45Z'),
 fill('#f3e9df',raised?'M-3.85 -2.55L-1.35 -2.8L1.6 -2.85L3.9 -3L3.95 -.8L1.3 -.55L-1.3 -.6L-4 -.3Z':'M-3.9 -2.9L-1.6 -2.35L1.6 -2.4L3.9 -2.95L4.1 .02L1.6 .43L-1.55 .43L-4 .03Z'),
 fill('#fff7ed',raised?'M-3.85 -2.55L-1.35 -2.8L1.6 -2.85L3.9 -3L3.92 -2.25L1.6 -2.1L-1.3 -2.05L-3.9 -1.8Z':'M-3.9 -2.9L-1.6 -2.35L1.6 -2.4L3.9 -2.95L3.95 -2.15L1.6 -1.65L-1.55 -1.6L-3.92 -2.1Z'),
 fill('#c5ab9e',raised?'M-4 -.85L-1.3 -1.05L1.3 -1L3.95 -1.25L3.95 -.8L1.3 -.55L-1.3 -.6L-4 -.3Z':'M-4 -.55L-1.55 -.15L1.6 -.18L4.1 -.6L4.1 .02L1.6 .43L-1.55 .43L-4 .03Z'),
 '<ellipse cx="2.6" cy="-1.4" rx=".48" ry=".52" fill="#b9a08d"/><ellipse cx="2.48" cy="-1.53" rx=".22" ry=".24" fill="#edddc9"/>',
 ].join('');
}

function groupRange(s,name){
 const marker=`<g data-component="${name}"`;
 const start=s.indexOf(marker);
 if(start<0||s.indexOf(marker,start+1)>=0)throw Error('Missing/duplicate cuff '+name);
 const openEnd=s.indexOf('>',start)+1;
 const tags=/<g\b[^>]*>|<\/g>/g;tags.lastIndex=start;
 let depth=0,m;
 while((m=tags.exec(s))){depth+=m[0].startsWith('</')?-1:1;if(!depth)return {start,openEnd,end:tags.lastIndex};}
 throw Error('Unclosed cuff '+name);
}
function replaceGroup(s,name,inside){
 const r=groupRange(s,name);
 const old=s.slice(r.start,r.end);
 const opening=s.slice(r.start,r.openEnd).replace(/\sdata-revision="[^"]*"/g,'').replace('>',' data-revision="r27-distinct-shirt-and-pink-turnback">');
 return {text:s.slice(0,r.start)+opening+inside+'</g>'+s.slice(r.end),old,replacement:opening+inside+'</g>'};
}
async function list(dir){let a=[];for(const e of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())a.push(...await list(p));else a.push(p);}return a;}
const rel=p=>path.relative(source,p).split(path.sep).join('/');
const files=await list(source);
const old=new Map(await Promise.all(files.map(async p=>[rel(p),await fs.readFile(p)])));
const before=old.get('character.svg');
if(sha(before)!==beforeHash||!before.equals(await fs.readFile(path.join(root,'results/R26/minimax/character.svg'))))throw Error('Expected signed R26 baseline');
const manifest=JSON.parse(old.get('compatibility/manifest.json'));
const topFiles=['parts/top.svg',...Object.values(manifest.poses).map(p=>'compatibility/'+p.layers.top)];
if(topFiles.length!==13)throw Error('Expected thirteen tops');
for(const file of topFiles){
 const s=old.get(file).toString();
 for(const name of file==='parts/top.svg'?['r21-reaching-double-cuff','r21-bearing-double-cuff']:['minimax-pose-sleeve-0-cuff','minimax-pose-sleeve-1-cuff'])groupRange(s,name);
}
await fs.mkdir(out,{recursive:true});
await fs.writeFile(path.join(out,'before-hashes.json'),JSON.stringify(Object.fromEntries([...old].map(([f,b])=>[f,sha(b)])),null,2)+'\n');
await fs.writeFile(path.join(out,'before-character.svg'),before);
await fs.writeFile(path.join(out,'before-top.svg'),old.get('parts/top.svg'));
const scopes=[];
for(const file of topFiles){
 let s=old.get(file).toString();const edits=[];
 const targets=file==='parts/top.svg'?[['r21-reaching-double-cuff',standardLeft],['r21-bearing-double-cuff',standardRight]]:[['minimax-pose-sleeve-0-cuff',compatibleCuff(false)],['minimax-pose-sleeve-1-cuff',compatibleCuff(true)],...(s.includes('<g data-component="minimax-pose-sleeve-0-overlay-cuff"')?[['minimax-pose-sleeve-0-overlay-cuff',compatibleCuff(false)]]:[])];
 for(const [name,inside] of targets){const p=replaceGroup(s,name,inside);s=p.text;edits.push(p);}
 let reverse=s;for(const e of edits.toReversed())reverse=reverse.replace(e.replacement,e.old);
 if(reverse!==old.get(file).toString())throw Error('Cuff scope mismatch '+file);
 scopes.push({file,onlyCuffsChanged:true,cuffGroups:targets.map(x=>x[0])});
 await fs.writeFile(path.join(source,file),s);
}
for(const pose of Object.values(manifest.poses))pose.hashes['layers.top']=sha(await fs.readFile(path.join(source,'compatibility',pose.layers.top)));
await fs.writeFile(path.join(source,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
const layers=Object.fromEntries(await Promise.all(order.map(async k=>[k,await fs.readFile(path.join(source,'parts',k+'.svg'),'utf8')])));
const after=Buffer.from(wrap(order.map(k=>strip(layers[k])).join('')));
await fs.writeFile(path.join(source,'character.svg'),after);
await fs.writeFile(path.join(result,'character.svg'),after);
await fs.copyFile(path.join(source,'mannequin.svg'),path.join(result,'mannequin.svg'));
const bg='#faf9f7';
for(const [name,b] of [['before',before],['after',after]]){
 const raster=await sharp(b).flatten({background:bg}).png().toBuffer();
 await fs.writeFile(path.join(out,name+'-1x.png'),raster);
 await sharp(b,{density:288}).flatten({background:bg}).png().toFile(path.join(out,name+'-4x.png'));
 await sharp(raster).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(out,name+'-4x-nearest.png'));
 for(const [side,box] of [['left',{left:10,top:52,width:22,height:20}],['right',{left:106,top:55,width:24,height:25}]])
  await sharp(b,{density:864}).extract(Object.fromEntries(Object.entries(box).map(([k,v])=>[k,v*12]))).flatten({background:bg}).png().toFile(path.join(out,name+'-'+side+'-12x.png'));
}
const composites=[],crops=[];
for(const [id,pose] of Object.entries(manifest.poses)){
 const b=Buffer.from(wrap((await Promise.all(order.map(async k=>strip(await fs.readFile(path.join(source,'compatibility',pose.layers[k]),'utf8'))))).join('')));
 await fs.writeFile(path.join(out,id+'.svg'),b);
 const n=Number(id.replace('native-body-',''))-1;
 composites.push({input:await sharp(b).flatten({background:bg}).png().toBuffer(),left:(n%6)*140,top:Math.floor(n/6)*226});
 const top=await fs.readFile(path.join(source,'compatibility',pose.layers.top),'utf8');
 const parts=targetsForCrops(top);
 for(let side=0;side<2;side++){
  const coords=parts[side].match(/translate\(([-\d.]+) ([-\d.]+)\)/);
  const x=Number(coords[1]),y=Number(coords[2]);
  const input=await sharp(b,{density:288}).extract({left:Math.round(x*4)-40,top:Math.round(y*4)-40,width:80,height:80}).flatten({background:bg}).png().toBuffer();
  crops.push({input,left:(n%6)*160+side*80,top:Math.floor(n/6)*80});
 }
}
function targetsForCrops(s){return ['minimax-pose-sleeve-0-cuff','minimax-pose-sleeve-1-cuff'].map(n=>{const r=groupRange(s,n);return s.slice(r.start,r.openEnd);});}
await sharp({create:{width:840,height:452,channels:4,background:bg}}).composite(composites).png().toFile(path.join(out,'compatible-12-1x.png'));
await sharp({create:{width:960,height:160,channels:4,background:bg}}).composite(crops).png().toFile(path.join(out,'compatible-wrists-4x.png'));
const now=new Map(await Promise.all(files.map(async p=>[rel(p),await fs.readFile(p)])));
const changed=[...old].filter(([f,b])=>!b.equals(now.get(f))).map(([f])=>f);
const allowed=new Set([...topFiles,'character.svg','compatibility/manifest.json']);
if(changed.length!==15||changed.some(f=>!allowed.has(f)))throw Error('Unexpected source changes');
let hashes=0;for(const p of Object.values(manifest.poses))for(const [kind,values] of [['layers',p.layers],['anatomy',p.anatomy]])for(const [key,file] of Object.entries(values)){if(sha(await fs.readFile(path.join(source,'compatibility',file)))!==p.hashes[kind+'.'+key])throw Error('Manifest hash '+file);hashes++;}
const references={};for(const file of ['standard.jpg','a-pose.png',...['01-hair','02-garment-parts','03-dressing-sequence','04-accessories'].map(x=>'drawing-study/'+x+'.png')])references[file]=sha(await fs.readFile(path.join(repo,'ai-reference/minimax',file)));
const audit={round:'R27',internalRound:87,role:'minimax',baseline:'R26',beforeCharacterHash:sha(before),afterCharacterHash:sha(after),sourceFiles:files.length,changedSourceFiles:changed,unchangedSourceFiles:files.length-changed.length,scope:scopes,compatibilityPoses:12,verifiedManifestEntries:hashes,referenceHashes:references,feedbackSha256:sha(await fs.readFile(path.join(root,'results/R26/minimax/feedback.md'))),reviewSha256:sha(await fs.readFile(path.join(root,'results/R26/minimax/review.json'))),nativeSessionSha256:sha(await fs.readFile(path.join(root,'results/archived/rounds/sessions/round-87.json'))),nativeCalibrationSha256:sha(await fs.readFile(path.join(root,'results/R27/scoring/native-calibration.png'))),newVocabulary:['M L Z filled polygons','ellipses','fixed 1px short lines'],sharedCatalogWritten:false,scoringPerformed:false,nextRoundStarted:false};
await fs.writeFile(path.join(out,'verification.json'),JSON.stringify(audit,null,2)+'\n');
console.log(JSON.stringify(audit,null,2));

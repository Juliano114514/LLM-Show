import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {order,strip,wrap} from '../../../tools/fashion-character.mjs';

const root=path.resolve(import.meta.dirname,'../../..'),source=path.join(root,'ai-workspace/workspace/minimax/r06-standard');
const result=import.meta.dirname,out=path.join(result,'author'),bg='#faf9f7';
const sharp=createRequire(import.meta.url)(path.join(root,'../LLM-show-classic/tools/.deps/node_modules/sharp'));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const F=(c,d)=>`<path fill="${c}" d="${d}"/>`;
const tail=[
 F('#a86d7e','M83.86 88.82L87.6 96.6L97 103.6L105.6 110L111.1 115.4L108.6 118.9L105.5 122.5L101.2 125.7L95.5 127.8L96.6 134.4L98.1 142.2L101.5 154.1L95.1 151.6L82 149.8L82 138.7L82 124.1L83.6 108.2L83.2 96Z'),
 F('#cf8b9f','M85.1 93.2L88.4 98.1L97.4 104.7L105.6 110.9L110.2 115.5L107.7 118.5L104.7 121.8L100.7 124.8L94.7 127L95.6 134.6L97.2 142.4L100.5 153.2L95.5 150.9L82.4 149.1L82.4 138.4L82.4 123.9L84.6 107.9Z'),
 F('#e4a2b3','M89.6 100.4L98.4 106.3L106.7 112.8L109.1 115.4L106.7 118.4L103.3 121.8L99.7 124L94.7 125.8L94.7 127L100.7 124.8L104.7 121.8L107.7 118.5L110.2 115.5L105.6 110.9L97.4 104.7Z'),
 F('#b46f87','M91.7 119.3L94.7 127L95.6 134.6L97.2 142.4L100.5 153.2L98.5 151.9L95.5 142.7L93.9 135L92.4 126.9Z'),
 F('#d999ac','M91.2 129.3L92.4 135.1L94.2 142.4L97 151.5L95.5 150.9L92.2 143L90.8 136.3Z'),
 F('#b28789','M91 149L95.5 150.9L100.5 153.2L100.9 153.7L95.1 151.6L89.9 149.8Z'),
].join('');
const fly=[
 F('#a75d76','M48.5 75.6L43.2 78.6L35 79.4L27.1 81L19.1 84.6L13.9 90.3L11.4 96.1L11.1 102.9L14.2 100.8L15.2 94.1L19.6 88.9L27.5 85.5L36.4 83.4L44.3 82.1L49.4 78.6Z'),
 F('#d6849c','M48.4 76.2L43.4 79.2L35.2 80.2L27.4 81.8L19.7 85.2L14.7 90.7L12.1 96.3L11.9 102L13.6 100.7L14.5 93.8L19.3 88.2L27.3 84.8L36.2 82.7L44 81.4L48.9 78.4Z'),
 F('#e9a7b8','M43.4 79.2L35.2 80.2L27.4 81.8L19.7 85.2L16 89.3L19.9 86.5L27.7 83L35.9 81.5L43.9 80.3L48.9 77.2L48.4 76.2Z'),
 F('#b76b84','M16 89.3L14.7 90.7L12.1 96.3L11.9 102L13.6 100.7L14.5 93.8L17.6 90.1Z'),
 F('#ccb09a','M11.1 101.3L14.15 99.25L14.2 100.8L11.1 102.9Z'),
 F('#f0d9c9','M11.7 101.4L13.7 100.05L13.7 100.6L11.7 101.95Z'),
].join('');
function range(s,name){const marker=`<g data-component="${name}"`,start=s.indexOf(marker);if(start<0||s.indexOf(marker,start+1)>=0)throw Error('Expected group '+name);const open=s.indexOf('>',start)+1;let n=0,m;const rx=/<g\b[^>]*>|<\/g>/g;rx.lastIndex=start;while(m=rx.exec(s)){n+=m[0].startsWith('</')?-1:1;if(!n)return{start,open,end:rx.lastIndex};}throw Error('Unclosed '+name);}
function removePath(s,prefix){let hit=0;s=s.replace(/<path\b[^>]*\/\s*>/g,p=>{if(p.match(/\bd="([^"]*)"/)?.[1].startsWith(prefix)){hit++;return'';}return p;});if(hit!==1)throw Error('Expected path '+prefix+' '+hit);return s;}
async function border(bottom){
 const{data,info}=await sharp(bottom).ensureAlpha().raw().toBuffer({resolveWithObject:true});const points=[[83,85]];
 for(let y=95;y<=155;y+=2){let right=82;for(let x=75;x<120;x++)if(data[(y*info.width+x)*info.channels+3]>32)right=x+.1;points.push([right,y]);}
 points.push([140,155],[140,85]);return points.map((p,i)=>(i?'L':'M')+p.join(' ')).join('')+'Z';
}
async function reviseTop(s,bottom,id){
 for(const p of ['M83.86 88.82','M86.29 100.39','M109.23 115.57'])s=removePath(s,p);
 const r=range(s,'r21-press-coat-front-and-lining'),clip=`r29-${id}-visible-skirt-side`;
 const addition=`<g data-component="r29-top-independent-left-fly" data-evidence="mm28-fly">${fly}</g><defs><clipPath id="${clip}"><path d="${await border(bottom)}"/></clipPath></defs><g data-component="r29-top-long-right-lining" data-evidence="mm28-coattail" clip-path="url(#${clip})">${tail}</g>`;
 return s.slice(0,r.open)+addition+s.slice(r.open);
}
function removeBackFly(s){let n=0;s=s.replace(/<defs><linearGradient\b[^>]*id="[^"]*-loose-tab"[\s\S]*?<\/linearGradient><\/defs>/g,()=>{n++;return'';});if(n!==1)throw Error('Expected old back fly gradient');return removePath(s,'M47.38 75.71');}
async function list(d){let a=[];for(const e of await fs.readdir(d,{withFileTypes:true})){const p=path.join(d,e.name);a.push(...e.isDirectory()?await list(p):[p]);}return a;}
const rel=p=>path.relative(source,p).replaceAll(path.sep,'/');const files=await list(source),live=new Map(await Promise.all(files.map(async p=>[rel(p),await fs.readFile(p)])));
const retry=process.argv.includes('--revise');let old;
await fs.mkdir(path.join(out,'baseline'),{recursive:true});
if(!retry){if(sha(live.get('character.svg'))!=='3798c3d9b2bd0f82490df4354b5a514e7736dc881b31113d040cd1bc8264181f')throw Error('Expected signed R28');old=live;await fs.writeFile(path.join(out,'before-hashes.json'),JSON.stringify(Object.fromEntries([...old].map(([f,b])=>[f,sha(b)])),null,2)+'\n');}
else{old=new Map(live);const h=JSON.parse(await fs.readFile(path.join(out,'before-hashes.json')));for(const[f,v]of Object.entries(h))if(sha(old.get(f))!==v)old.set(f,await fs.readFile(path.join(out,'baseline',f)));for(const[f,v]of Object.entries(h))if(sha(old.get(f))!==v)throw Error('Baseline '+f);}
const manifest=JSON.parse(old.get('compatibility/manifest.json')),planned=new Map();
planned.set('parts/top.svg',Buffer.from(await reviseTop(old.get('parts/top.svg').toString(),old.get('parts/bottom.svg'),'standard')));
for(const[id,p]of Object.entries(manifest.poses)){
 const t='compatibility/'+p.layers.top,k='compatibility/'+p.layers.back;
 planned.set(t,Buffer.from(await reviseTop(old.get(t).toString(),old.get('compatibility/'+p.layers.bottom),id)));
 planned.set(k,Buffer.from(removeBackFly(old.get(k).toString())));
 p.hashes['layers.top']=sha(planned.get(t));p.hashes['layers.back']=sha(planned.get(k));
}
planned.set('compatibility/manifest.json',Buffer.from(JSON.stringify(manifest,null,2)+'\n'));
const standardLayers=Object.fromEntries(order.map(k=>[k,(planned.get('parts/'+k+'.svg')??old.get('parts/'+k+'.svg')).toString()]));
planned.set('character.svg',Buffer.from(wrap(order.map(k=>strip(standardLayers[k])).join(''))));
for(const[f,b]of planned)if(f.endsWith('.svg'))await sharp(b).png().toBuffer();
for(const[f,b]of planned){if(!retry){await fs.mkdir(path.dirname(path.join(out,'baseline',f)),{recursive:true});await fs.writeFile(path.join(out,'baseline',f),old.get(f));}await fs.writeFile(path.join(source,f),b);}
await fs.writeFile(path.join(result,'character.svg'),planned.get('character.svg'));await fs.copyFile(path.join(source,'mannequin.svg'),path.join(result,'mannequin.svg'));
const compose=(parts,omit)=>Buffer.from(wrap(order.filter(k=>k!==omit).map(k=>strip(parts[k])).join('')));
for(const[n,b]of[['before',old.get('character.svg')],['after',planned.get('character.svg')]]){
 const png=await sharp(b).flatten({background:bg}).png().toBuffer();await fs.writeFile(path.join(out,n+'-1x.png'),png);
 await sharp(b,{density:288}).flatten({background:bg}).png().toFile(path.join(out,n+'-4x.png'));
 await sharp(png).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(out,n+'-4x-nearest.png'));
 await sharp(b,{density:576}).extract({left:8*8,top:74*8,width:108*8,height:84*8}).flatten({background:bg}).png().toFile(path.join(out,n+'-cloth-8x.png'));
}
for(const[mode,omit]of[['wear',null],['without-top','top'],['without-bottom','bottom']]){
 const b=compose(standardLayers,omit);await fs.writeFile(path.join(out,'standard-'+mode+'.svg'),b);
 await sharp(b).flatten({background:bg}).png().toFile(path.join(out,'standard-'+mode+'-1x.png'));
 await sharp(b,{density:288}).extract({left:8*4,top:72*4,width:108*4,height:86*4}).flatten({background:bg}).png().toFile(path.join(out,'standard-'+mode+'-cloth-4x.png'));
 const oldParts=Object.fromEntries(order.map(k=>[k,old.get('parts/'+k+'.svg').toString()])),prior=compose(oldParts,omit);
 await sharp(prior).flatten({background:bg}).png().toFile(path.join(out,'before-standard-'+mode+'-1x.png'));
 await sharp(prior,{density:288}).extract({left:8*4,top:72*4,width:108*4,height:86*4}).flatten({background:bg}).png().toFile(path.join(out,'before-standard-'+mode+'-cloth-4x.png'));
}
const stateTiles={wear:[], 'without-top':[], 'without-bottom':[]},detailTiles={wear:[], 'without-top':[], 'without-bottom':[]},beforeTiles={wear:[], 'without-top':[], 'without-bottom':[]};
for(const[id,p]of Object.entries(manifest.poses)){
 const parts=Object.fromEntries(order.map(k=>[k,(planned.get('compatibility/'+p.layers[k])??old.get('compatibility/'+p.layers[k])).toString()]));
 const n=+id.replace('native-body-','')-1;
 const priorParts=Object.fromEntries(order.map(k=>[k,old.get('compatibility/'+p.layers[k]).toString()]));
 for(const[mode,omit]of[['wear',null],['without-top','top'],['without-bottom','bottom']]){
  const b=compose(parts,omit);await fs.writeFile(path.join(out,id+'-'+mode+'.svg'),b);
  stateTiles[mode].push({input:await sharp(b).flatten({background:bg}).png().toBuffer(),left:n%6*140,top:Math.floor(n/6)*226});
  detailTiles[mode].push({input:await sharp(b,{density:288}).extract({left:8*4,top:72*4,width:108*4,height:86*4}).flatten({background:bg}).png().toBuffer(),left:n%4*432,top:Math.floor(n/4)*344});
  beforeTiles[mode].push({input:await sharp(compose(priorParts,omit)).flatten({background:bg}).png().toBuffer(),left:n%6*140,top:Math.floor(n/6)*226});
 }
 if(n===0)for(const[name,b]of[['before',old.get('compatibility/'+p.layers.back)],['after',planned.get('compatibility/'+p.layers.back)]])await sharp(b,{density:288}).flatten({background:bg}).png().toFile(path.join(out,name+'-compatible-back-4x.png'));
}
for(const mode of Object.keys(stateTiles)){
 await sharp({create:{width:840,height:452,channels:4,background:bg}}).composite(stateTiles[mode]).png().toFile(path.join(out,'compatible-12-'+mode+'-1x.png'));
 await sharp({create:{width:840,height:452,channels:4,background:bg}}).composite(beforeTiles[mode]).png().toFile(path.join(out,'before-compatible-12-'+mode+'-1x.png'));
 await sharp({create:{width:1728,height:1032,channels:4,background:bg}}).composite(detailTiles[mode]).png().toFile(path.join(out,'compatible-12-'+mode+'-cloth-4x.png'));
}
let count=0;for(const p of Object.values(manifest.poses))for(const[k,fields]of[['layers',p.layers],['anatomy',p.anatomy]])for(const[n,f]of Object.entries(fields)){if(sha(await fs.readFile(path.join(source,'compatibility',f)))!==p.hashes[k+'.'+n])throw Error('Manifest '+f);count++;}
const now=new Map(await Promise.all(files.map(async p=>[rel(p),await fs.readFile(p)]))),changed=[...old].filter(([f,b])=>!b.equals(now.get(f))).map(([f])=>f);
if(changed.length!==27||changed.some(f=>!planned.has(f)))throw Error('Unexpected scope');
await fs.writeFile(path.join(out,'after-hashes.json'),JSON.stringify(Object.fromEntries([...now].map(([f,b])=>[f,sha(b)])),null,2)+'\n');
await fs.writeFile(path.join(out,'changed-hashes.json'),JSON.stringify(Object.fromEntries(changed.map(f=>[f,{before:sha(old.get(f)),after:sha(now.get(f))}])),null,2)+'\n');
const audit={round:'R29',internalRound:89,role:'minimax',baseline:'R28',beforeCharacterHash:sha(old.get('character.svg')),afterCharacterHash:sha(planned.get('character.svg')),sourceFiles:files.length,changedSourceFiles:changed,unchangedSourceFiles:files.length-changed.length,compatiblePoses:12,manifestHashesVerified:count,seed:'1dc7dfc6a8b981db3fa2c734faa2344aaaf8908949762487',newComponents:['r29-top-independent-left-fly','r29-top-long-right-lining'],clippedByOwnExistingBottom:true,legacyCompatibleRearCoatRetained:true,sharedRuntimeWritten:false,samplingPerformed:false,scoringPerformed:false,nextRoundStarted:false};
await fs.writeFile(path.join(out,'verification.json'),JSON.stringify(audit,null,2)+'\n');console.log(JSON.stringify(audit,null,2));

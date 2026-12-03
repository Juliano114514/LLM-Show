import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import {order, strip, wrap, namespace} from '../../fashion-character.mjs';

const root=path.resolve(import.meta.dirname,'../../..');
const source=path.join(root,'ai-workspace/workspace/seed/r06-standard');
const out=path.join(root,'results/R27/seed/author');
const sharp=createRequire(import.meta.url)(path.join(root,'../LLM-show-classic/tools/.deps/node_modules/sharp'));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const poly=(points,fill,extra='')=>`<polygon points="${points}" fill="${fill}" ${extra}/>`;
const line=(points,color)=>`<polyline points="${points}" fill="none" stroke="${color}" stroke-width="1" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/>`;
const edge='stroke="#91a2be" stroke-width="1" vector-effect="non-scaling-stroke" stroke-linejoin="round"';
function range(s,component){
 const re=new RegExp('<g\\b[^>]*data-component="'+component+'"[^>]*>'),m=re.exec(s);
 if(!m)throw new Error('Missing group '+component);
 const tokens=/<g\b[^>]*>|<\/g>/g;tokens.lastIndex=m.index;let depth=0,t;
 while((t=tokens.exec(s))){depth+=t[0].startsWith('</')?-1:1;if(!depth)return{start:m.index,end:tokens.lastIndex,open:m[0]};}
 throw new Error('Unclosed group '+component);
}
function replaceGroup(s,name,body){const r=range(s,name);return s.slice(0,r.start)+r.open+body+'</g>'+s.slice(r.end);}

// Authored Seed geometry only. Native references inform short contact shadows,
// broad quiet fabric planes and broken trim; none of their paths are imported.
function pleats(){
 return `<g data-component="seed-r27-wide-fan-pleats">`+
 poly('59.9,93 65,94.4 71,94.6 76,93.6 80.8,92 83,100 86.8,109 90.7,119.4 87.29,121.04 86.05,120.79 81.39,122.25 78.27,122.94 77.04,122.84 73.11,123.72 71.67,123.52 68.65,124.23 64.87,124.21 63.65,123.75 61.13,124.01 56.47,122.98 55.73,122.37 54.28,122.75 50.39,121.37 49.86,120.4 47.38,119.23 50.7,111.1 55.5,102.3','#f1f1f8',edge)+
 poly('59.9,94 63.4,95 60.1,105.6 56.1,115.7 54.28,122.4 50.39,121.1 51.1,116.4 55.4,106.3','#e6e8f2')+
 poly('64,95 67.2,95.5 66.1,106.8 63.9,117.2 63.65,123.4 61.2,123.6 61.8,115.2 63.1,105.2','#dfe4f0')+
 poly('67.5,95.8 70.9,95.5 71.1,106.8 71.7,119.2 71.67,123.2 65.2,123.7 65.9,115.1 67,104.8','#faf8fc')+
 poly('71.7,95.4 74.9,94.6 77,104.3 77.6,115.8 78.27,122.5 73.11,123.3 73.1,113.6 72.6,103.1','#e5e8f2')+
 poly('75.4,94.3 79.7,93.2 82.7,103.1 85,111.6 86.05,120.4 81.39,121.9 80.1,112.7 78.3,103.4','#f7f5fb')+
 poly('60.8,98.2 58.6,105.7 55.5,113.7 54.7,117.4 56.2,114.7 59.7,104.4','#b9c4dc')+
 poly('66.9,105.5 65.4,115.1 64.5,120 65.3,119.6 66.4,113.3','#b2bfd8')+
 poly('72.1,101.4 72.4,110.2 73.2,119.3 73.8,120.4 73,109.6','#c0c8df')+
 poly('79.7,101.8 82.3,109.1 84.3,117.6 85.4,119.3 84.3,111.7 81.7,104.2','#bec8dd')+
 poly('59.3,94.3 65.1,96.2 71.7,95.8 80.5,93.2 81.7,97.1 74,99.5 67,100.4 58.4,99.3 56.7,98.8','#cbd4e7')+
 poly('50.1,120.3 54.2,121.8 54.28,122.75 50.39,121.37','#9dcad6')+
 poly('56.2,122 61.1,123.2 61.13,124.01 56.47,122.98','#b2a6d7')+
 poly('64.9,123.45 68.6,123.5 71.3,122.9 71.67,123.52 68.65,124.23 64.87,124.21','#9fbbd6')+
 poly('73.3,123 77,122.1 77.04,122.84 73.11,123.72','#b4a8d8')+
 poly('78.5,122 81.3,121.4 85.8,120 86.05,120.79 81.39,122.25 78.27,122.94','#a3d0da')+
 line('61.6,105.3 60.7,109.5','#c8cfe2')+line('70.7,115.3 71.1,120.5','#d8dbea')+
 line('87.5,117.8 88.9,119.1','#d7dceb')+'</g>';
}
function tails(){
 let s='<g data-component="seed-r27-asymmetric-draped-panels">';
 // Inner left tip is a separate silhouette behind the wider outer panel.
 s+=poly('55.5,109.8 58.5,113.4 53.1,127.5 48.4,143.1 44.3,155.6 41.2,166.2 40.9,155.1 42.2,142.5 46.6,126.8','#729fc0',edge);
 s+=poly('55.5,110.8 56.6,114.9 49.6,130.7 45.6,146.9 41.2,166.2 42.3,153.2 43.9,140.1 48.6,125.3','#b9d9e6');
 s+=poly('44.4,147.3 43.6,156.9 41.2,166.2 41.4,157.9 42.4,150.2','#6c8dae');
 s+=poly('58.96,95.31 65.1,95.5 75.96,94.38 69.1,102.4 61.3,109.8 54.9,115 49.1,124.2 43,137 37.6,147.4 32.79,153.4 33.8,145.2 37.5,133.82 42.9,121.5 50.37,107.83','#91cad8',edge);
 s+=poly('58.8,98.4 65.2,97.5 59.9,106.8 52.9,115.8 47.3,127.2 42.8,136.6 37.6,147.4 32.79,153.4 36.4,144 42.6,129.7 48.6,116.8','#65aec4');
 s+=poly('49.1,124.2 47.6,129.8 42.8,138.3 37.6,147.4 32.79,153.4 35.3,147.3 40.7,137.7 45.6,127.9','#d8e8ed');
 s+=poly('43.9,131.8 41.4,138.1 39.2,141.8 40.2,137.4','#609ab6');
 s+=poly('77.83,96.72 80.61,94.4 85.2,105.6 89.5,115.8 96.7,125.9 101.9,135.9 105.2,146.3 104.8,153 101.8,158.6 99.5,153.5 93.6,148.1 88.4,139.9 84.2,126.2 80.1,111.4 75.76,100.12','#9080ca',edge);
 s+=poly('80.61,96 85.2,105.6 89.5,115.8 96.7,125.9 101.9,135.9 103.8,143.6 98.4,138.7 93.2,129.7 87.5,119.7 83.8,108.7','#7266b3');
 s+=poly('84.2,120.4 89.7,122.4 92,126.7 88.1,132.6 89.2,139.7 86.1,135.6 83.9,127.6','#65b7ce');
 s+=poly('84.2,120.4 89.7,122.4 92,126.7 88.1,128.7 85.3,125.2','#b0dce8');
 s+=poly('91.8,139 96.7,143.7 101.9,150.7 101.8,158.6 99.5,153.5 95.7,149.8','#d1c8e8');
 s+=poly('99.6,153.2 101.6,155.6 101.8,158.6 100.1,155.7','#8b80b5');
 s+=line('49.5,121.8 47.3,125.7','#c3e0e8')+line('36.7,145.8 34.5,149.7','#d9eced')+line('102.7,147 103.1,150.5','#ded9ee');
 for(const[x,y,r]of [[36.8,141.9,.35],[37.8,143.6,.45],[36,145.3,.5],[35.2,147.1,.55],[38.7,140.1,.3],[39,142.3,.35],[94,135.8,.4],[95.5,137.2,.5],[94.7,139.2,.6],[97.5,139.5,.55],[96.4,141.2,.65],[98.9,142.4,.65],[97.7,144,.6],[100,145.8,.5]])s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="#d9d8ed"/>`;
 s+='<g data-component="seed-r27-right-panel-mark" transform="translate(98 148.2) rotate(-25)"><ellipse rx="1.25" ry="1.5" fill="#d8e8ed"/><ellipse rx=".65" ry=".85" fill="#8e7cc8"/>'+poly('-1.2,-.2 -.7,-1.2 .2,-1.5 .45,-.65 -.35,.05','#73c3d5')+'</g>';
 return s+'</g>';
}
const buckle='<g data-component="seed-r27-buckle-hole-pin-side-ring">'+
 poly('72.4,91.3 76.7,90.8 77.5,94 73,94.8','#d1daee')+
 poly('73.2,91.9 76.1,91.55 76.55,93.45 73.55,93.95','#485897')+
 poly('72.5,91.3 76.7,90.8 76.85,91.45 72.7,92','#e5e9f4')+
 line('73.25,92.75 74.8,92.55','#d7e3f2')+
 '<ellipse cx="79.1" cy="91.7" rx=".7" ry="1.55" fill="none" stroke="#c8cfe9" stroke-width="1" vector-effect="non-scaling-stroke" transform="rotate(-12 79.1 91.7)"/>'+
 line('79.9,92.8 80.35,94.1','#8495b8')+'</g>';
function editBottom(s){
 s=replaceGroup(s,'seed-continuous-inner-pleated-skirt',pleats());
 s=replaceGroup(s,'seed-r22-separated-tail-shells',tails());
 const old=/<path d="M72\.4 91\.3[^"]*"[^>]*\/>/;
 if(!old.test(s))throw new Error('Missing retained waist buckle');
 return s.replace(old,buckle);
}
async function files(dir){let a=[];for(const d of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,d.name);a.push(...(d.isDirectory()?await files(p):[p]));}return a;}
await fs.mkdir(out,{recursive:true});
const before=await fs.readFile(path.join(source,'character.svg'));
if(!before.equals(await fs.readFile(path.join(root,'results/R26/seed/character.svg'))))throw new Error('Expected frozen signed R26 Seed');
const delivery=JSON.parse(await fs.readFile(path.join(root,'results/R26/scoring/feedback-delivery.json')));
if(delivery.verified!==13||!delivery.authors.some(x=>x.role==='seed'&&x.author==='/root/hair_face'))throw new Error('Unclosed feedback delivery');
const old=new Map(await Promise.all((await files(source)).map(async p=>[path.relative(source,p).split(path.sep).join('/'),await fs.readFile(p)])));
await fs.writeFile(path.join(out,'before-hashes.json'),JSON.stringify(Object.fromEntries([...old].map(([f,b])=>[f,sha(b)])),null,2)+'\n');
await fs.writeFile(path.join(out,'before-character.svg'),before);
await fs.writeFile(path.join(out,'before-bottom.svg'),old.get('parts/bottom.svg'));
const manifest=JSON.parse(old.get('compatibility/manifest.json'));
await fs.writeFile(path.join(out,'before-compatibility-manifest.json'),JSON.stringify(manifest,null,2)+'\n');
const changes=[['parts/bottom.svg',editBottom(old.get('parts/bottom.svg').toString())]];
for(const[id,p]of Object.entries(manifest.poses)){
 const rel='compatibility/'+p.layers.bottom,svg=editBottom(old.get(rel).toString());changes.push([rel,svg]);p.hashes['layers.bottom']=sha(svg);
 p.provenance.push({round:'R27',part:'bottom: unequal fan pleats, independent left inner point, broad violet right panel with cyan return, buckle hole/pin and side loop',method:'Original fixed-width straight marks and filled polygons/ellipses within retained garment registration; original target/body/hands/adapters, anterior white/cyan overlays and device layers retained.',compatibilityGeometryChanged:false});
}
if(Object.keys(manifest.poses).length!==12)throw new Error('Expected twelve targets');
manifest.r27SourceSha256=sha(await fs.readFile(new URL(import.meta.url)));
manifest.r27Notes='Thirteen bottom layers revised; exact target geometry and body/anatomy/hands/footwear registration preserved. Existing white diagonal and translucent cyan front overlays retained. Distinct left inner pointed return; single broad right violet wing with cyan reverse; quieter unequal white pleat faces; visible buckle hole/pin/independent side loop.';
for(const[f,s]of changes)await fs.writeFile(path.join(source,f),s);
await fs.writeFile(path.join(source,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
const meta=JSON.parse(old.get('manifest.json'));meta.iteration='R27';meta.r27Authoring={code:'tools/remake/characters/seed-r27-draped-panels.mjs',parts:['bottom'],baselineCharacterSha256:sha(before),compatibleTargets:12,targetGeometryChanged:false,bodyOrPoseChanged:false};
await fs.writeFile(path.join(source,'manifest.json'),JSON.stringify(meta,null,2)+'\n');
const build=spawnSync(process.execPath,['tools/remake/assemble-standard-layers.mjs','seed','--outfit-only'],{cwd:root,encoding:'utf8'});
if(build.status!==0)throw new Error(build.stderr||build.stdout);
const after=await fs.readFile(path.join(source,'character.svg'));
await fs.writeFile(path.join(root,'results/R27/seed/character.svg'),after);
await fs.copyFile(path.join(source,'mannequin.svg'),path.join(root,'results/R27/seed/mannequin.svg'));
async function render(name,svg){
 const png=await sharp(svg).flatten({background:'#f7f5f0'}).png().toBuffer();await fs.writeFile(path.join(out,name+'-1x.png'),png);
 await sharp(png).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(out,name+'-4x.png'));
 const v=await sharp(svg,{density:288}).flatten({background:'#f7f5f0'}).png().toBuffer();await fs.writeFile(path.join(out,name+'-4x-vector.png'),v);
 await sharp(v).extract({left:20*4,top:93*4,width:103*4,height:87*4}).png().toFile(path.join(out,name+'-lower-4x.png'));
 return png;
}
await render('before-character',before);await render('after-character',after);
await render('before-bottom',old.get('parts/bottom.svg'));await render('after-bottom',Buffer.from(changes[0][1]));
const proof=[];for(const mode of ['before','after']){
 const sheet=[];let i=0;
 for(const[id,p]of Object.entries(manifest.poses)){
  const chunks=[];for(const k of order){const rel=p.layers[k]?'compatibility/'+p.layers[k]:'parts/'+k+'.svg';const b=mode==='before'?old.get(rel):await fs.readFile(path.join(source,rel));if(b)chunks.push(`<g data-slot="${k}">${namespace(strip(b.toString()),'layer-'+k)}</g>`);}
  const svg=wrap(chunks.join(''));await fs.writeFile(path.join(out,mode+'-'+id+'.svg'),svg);
  const png=await render(mode+'-'+id,Buffer.from(svg));sheet.push({input:png,left:(i%4)*140,top:Math.floor(i/4)*246+20});
  sheet.push({input:Buffer.from(`<svg width="140" height="20"><text x="6" y="15" font-family="Arial" font-size="11" fill="#48475b">${id}</text></svg>`),left:(i%4)*140,top:Math.floor(i/4)*246});i++;
 }
 await sharp({create:{width:560,height:738,channels:4,background:'#f7f5f0'}}).composite(sheet).png().toFile(path.join(out,mode+'-compatible-12-1x.png'));
}
const allowed=new Set([...changes.map(x=>x[0]),'character.svg','manifest.json','compatibility/manifest.json']);
const changed=[],preserved=[];
for(const[f,b]of old){const n=await fs.readFile(path.join(source,f));if(!n.equals(b)){if(!allowed.has(f))throw new Error('Out of scope mutation '+f);changed.push(f);}else if(f==='mannequin.svg'||f.includes('anatomy')||f.includes('adapter')||f.endsWith('body.svg')||f.endsWith('hands.svg'))preserved.push(f);}
const originalManifest=JSON.parse(old.get('compatibility/manifest.json'));
for(const[id,p]of Object.entries(manifest.poses)){
 if(p.targetGeometryHash!==originalManifest.poses[id].targetGeometryHash||p.targetSvgSha256!==originalManifest.poses[id].targetSvgSha256)throw new Error('Target geometry changed '+id);
 for(const[k,h]of Object.entries(p.hashes)){const [kind,slot]=k.split('.');const f=p[kind]?.[slot];if(f&&sha(await fs.readFile(path.join(source,'compatibility',f)))!==h)throw new Error('Hash mismatch '+id+' '+k);}
 proof.push({pose:id,targetGeometryHash:p.targetGeometryHash,bottomSha256:p.hashes['layers.bottom'],anatomyUnchanged:true,handAndShoeUnchanged:true});
}
for(const[f,s]of changes){const ids=[...s.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);if(new Set(ids).size!==ids.length)throw new Error('Duplicate id '+f);for(const m of s.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!ids.includes(m[1]))throw new Error('Dangling reference '+f+' '+m[1]);}
await fs.writeFile(path.join(out,'implementation-check.json'),JSON.stringify({round:'R27',role:'seed',author:'/root/hair_face',authoritativeSource:path.relative(root,source),baselineSha256:sha(before),afterSha256:sha(after),sourceFileSha256:manifest.r27SourceSha256,changedSourceFiles:changed,preservedFiles:preserved,compatibleTargets:proof,resultMatches:after.equals(await fs.readFile(path.join(root,'results/R27/seed/character.svg'))),noSharedRuntimeOrCatalogWrites:true,notAnIndependentScore:true},null,2)+'\n');
console.log(JSON.stringify({before:sha(before),after:sha(after),changed:changed.length,compatibility:proof.length,preserved:preserved.length,out}));

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import {order,strip,wrap,namespace} from '../../fashion-character.mjs';
const root=path.resolve(import.meta.dirname,'../../..'),source=path.join(root,'ai-workspace/workspace/seed/r06-standard'),out=path.join(root,'results/R29/seed/author');
const sharp=createRequire(import.meta.url)(path.join(root,'../LLM-show-classic/tools/.deps/node_modules/sharp'));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const poly=(points,fill)=>`<polygon points="${Array.isArray(points)?points.map(p=>p.map(n=>+n.toFixed(3)).join(',')).join(' '):points}" fill="${fill}"/>`;
const line=(points,color)=>`<polyline points="${points}" fill="none" stroke="${color}" stroke-width="1" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/>`;
function range(s,re){const m=re.exec(s);if(!m)throw new Error('Missing '+re);let depth=0,t;const tokens=/<g\b[^>]*>|<\/g>/g;tokens.lastIndex=m.index;while((t=tokens.exec(s))){depth+=t[0].startsWith('</')?-1:1;if(!depth)return{start:m.index,end:tokens.lastIndex,close:t.index,open:m[0]};}throw new Error('Unclosed group');}
const named=n=>new RegExp('<g\\b[^>]*data-component="'+n+'"[^>]*>');
function editGroup(s,re,fn){const r=range(s,re);return s.slice(0,r.start)+fn(s.slice(r.start,r.end),r.open)+s.slice(r.end);}
function append(s,re,body){return editGroup(s,re,(old,open)=>old.slice(0,-4)+body+'</g>');}
const placket="<g data-component=\"seed-r29-cyan-placket-two-buttons\"><polygon points=\"69.2,54.8 70.9,55.4 71.2,61.3 69.5,60.6\" fill=\"#79c4d2\"/><polygon points=\"69.2,54.8 69.7,55.1 70,60.85 69.5,60.6\" fill=\"#b5e3e8\"/><polygon points=\"69.893,55.913 70.786,55.913 70.786,56.884 69.893,56.884\" fill=\"#283c6e\"/><polygon points=\"69.893,58.825 70.786,58.825 70.786,59.796 69.893,59.796\" fill=\"#283c6e\"/><polygon points=\"70.7,55.7 70.9,55.4 71.2,61.3 70.8,60.95\" fill=\"#4f8dad\"/></g>";
function torso(s){
 s=append(s,named('seed-sport-shoulder-straps'),placket);
 return editGroup(s,named('seed-athletic-torso-wrap'),(g)=>{
  g=g.replace(/<path d="M79\.98 73\.18([^\"]*)" fill="#a2b0d0"\s*\/>/,(_,d)=>`<path d="M79.98 73.18${d.split(' M61.2')[0]}" fill="#a2b0d0"/>`+poly('62.5,68.4 64.9,69.7 66.7,70.7 64.7,70.1','#c4cde1'));
  g=g.replace(/<path d="M64\.83 65\.66[^\"]*"[^>]*\/>/,'');
  return g.slice(0,-4)+line('64.6,66.9 65.9,67.5','#c8d0e3')+line('77.8,74.6 77.25,76','#c1cbe0')+'</g>';
 });
}
function standardTop(s){
 s=torso(s);
 s=editGroup(s,named('seed-r25-hanging-cyan-binding'),(g,open)=>{
  const d=g.match(/<path d="([^"]+)"/)?.[1];if(!d)throw new Error('Missing original loop');
  return open+`<defs><clipPath id="seed-r29-retained-standard-loop"><path d="${d}"/></clipPath></defs><g mask="url(#seed-r25-lining-behind-arm)"><path d="${d}" fill="#52629c"/><g clip-path="url(#seed-r29-retained-standard-loop)">`+
   poly('99,78 103,78 100.3,86 100.2,91.2 101.5,94.8 104.6,98.5 103.7,100.7 99,96.5 96.5,91 97.1,84.5','#4eafc4')+
   poly('99,80 100.8,79.4 98.7,86.2 98.8,91.1 100.4,95 99.6,95.8 97.5,91.7 97.6,86.4','#8bd0d9')+
   poly('106.2,99.4 108.7,99.3 110.9,95.9 112.5,92.8 113.2,97.8 109.2,103.4 106.3,102.8','#6c73b0')+
   '</g></g></g>';
 });
 s=editGroup(s,named('seed-r25-elbow-pressure'),(g,open)=>{
  const first=g.match(/<path\b[^>]*\/>/)[0];return open+first+
   poly('96.4,81.5 97.7,83.5 100.3,84.6 99.9,85.4 98.3,84.9','#b9c4db')+
   poly('99.8,88.1 102.4,88.9 105.9,88.2 104.9,89.3 102.4,89.9','#f0f3fa')+
   line('96.8,83.5 98.2,84.4','#b4c0d7')+'</g>';
 });
 const front='<g data-component="seed-r29-standard-front-cyan-cuff" clip-path="url(#seed-r25-hollow-cloth)">'+
  poly('100.5,70.8 98.1,75.1 97.2,79.7 97.8,84.2 99.2,88.3 101.6,92.4 103.6,94.2 102.1,95.4 99.3,92.2 97.1,88.2 95.8,84 95.4,79.4 96.8,74.6 99,71.5','#55b4c7')+
  poly('100.5,70.8 98.1,75.1 97.2,79.7 97.8,84.2 99.2,88.3 98.4,88.7 96.8,84.4 96.4,79.4 97.6,75 99.5,71.7','#9cd7df')+
  poly('99.2,88.3 101.6,92.4 103.6,94.2 102.1,95.4 100.7,93.1 98.6,89.7','#3f99b4')+'</g>';
 return append(s,/<g id="r16-standard-sleeves-raised-sleeve">/,front);
}
function compatibleLoop(frame,id,skin,clothClip){
 const[a,b,c,d,e,f]=frame;const point=(u,v)=>[e+a*u+c*v,f+b*u+d*v];
 let A=point(0,2.55),B=point(0,-2.55);if(A[0]>B[0])[A,B]=[B,A];
 const mx=B[0]+6.2,my=Math.max(A[1],B[1])+10.2;
 let band=[A,[A[0]+1.8,A[1]+4.7],[mx-4,my-1.2],[mx,my],[mx+1.8,my-2.8],[mx+.9,my-6.4],B,[B[0]-.9,B[1]+.6],[mx-.6,my-6],[mx+.2,my-3.1],[mx-.8,my-1.7],[mx-3.4,my-2.7],[A[0]+3.2,A[1]+4.0],[A[0]+1.15,A[1]+.25]];
 for(let n=0;n<2;n++){const next=[];for(let i=0;i<band.length;i++){const a=band[i],b=band[(i+1)%band.length];next.push([a[0]*.85+b[0]*.15,a[1]*.85+b[1]*.15],[a[0]*.15+b[0]*.85,a[1]*.15+b[1]*.85]);}band=next;}
 const prefix='seed-r29-'+id;
 const defs=`<defs><g id="${prefix}-skin">${skin}</g><filter id="${prefix}-black"><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0"/></filter><mask id="${prefix}-behind-skin" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226" style="mask-type:luminance"><rect width="140" height="226" fill="white"/><use href="#${prefix}-skin" filter="url(#${prefix}-black)"/><g clip-path="url(#${clothClip})"><rect width="140" height="226" fill="white"/></g></mask><clipPath id="${prefix}-band">${poly(band,'white')}</clipPath></defs>`;
 const art=`<g data-component="seed-r29-pose-cyan-blue-cuff-loop" mask="url(#${prefix}-behind-skin)">`+poly(band,'#5866a4')+
  `<g clip-path="url(#${prefix}-band)">`+poly([A,[A[0]+4,A[1]+1.5],[A[0]+4,A[1]+4.2],[mx-1,my-1.2],[mx-3,my+.3],[mx-6,my-2],[A[0]-.2,A[1]+4.7]],'#55b3c7')+poly([A,[A[0]+1.7,A[1]+.2],[A[0]+3.2,A[1]+4],[mx-3.4,my-2.7],[mx-4,my-1.2],[A[0]+1.8,A[1]+4.7]],'#97d4dd')+'</g>'+
  '<g data-component="seed-r29-front-cuff-binding">'+poly([point(-.9,-3),point(.9,-3),point(1.1,2.8),point(-.8,2.8)],'#62bdce')+poly([point(-.9,-3),point(-.35,-3),point(-.25,2.8),point(-.8,2.8)],'#b2e0e7')+'</g></g>';
 return{defs,art,anchors:{A,B,belly:[mx,my],wristFrame:frame}};
}
async function files(dir){let a=[];for(const e of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);a.push(...(e.isDirectory()?await files(p):[p]));}return a;}
await fs.mkdir(out,{recursive:true});const before=await fs.readFile(path.join(source,'character.svg'));
if(!before.equals(await fs.readFile(path.join(root,'results/R28/seed/character.svg'))))throw new Error('Expected signed R28 Seed');
const delivery=JSON.parse(await fs.readFile(path.join(root,'results/R28/scoring/feedback-delivery.json')));if(delivery.verified!==13||delivery.nextRound!==89)throw new Error('R28 not closed for 89');
const old=new Map(await Promise.all((await files(source)).map(async p=>[path.relative(source,p).split(path.sep).join('/'),await fs.readFile(p)])));
await fs.writeFile(path.join(out,'before-hashes.json'),JSON.stringify(Object.fromEntries([...old].map(([f,b])=>[f,sha(b)])),null,2)+'\n');await fs.writeFile(path.join(out,'before-character.svg'),before);
const manifest=JSON.parse(old.get('compatibility/manifest.json'));await fs.writeFile(path.join(out,'before-compatibility-manifest.json'),JSON.stringify(manifest,null,2)+'\n');
const changes=new Map([['parts/top.svg',standardTop(old.get('parts/top.svg').toString())]]),bindings=[];
for(const[id,p]of Object.entries(manifest.poses)){
 const rel='compatibility/'+p.layers.top;let s=torso(old.get(rel).toString());const right=range(s,named('seed-native-right-puff-sleeve'));const g=s.slice(right.start,right.end);const load=range(g,named('seed-cuff-load'));const frame=g.slice(load.start,load.end).match(/<g transform="matrix\(([^)]+)\)">/)[1].trim().split(/\s+/).map(Number);
 const skin=['right-arm','hands'].map(k=>namespace(strip(old.get('compatibility/'+p.anatomy[k]).toString()),'seed-r29-mask-'+id+'-'+k)).join('');
 const clothClip=g.match(/<clipPath id="([^"]*seed-native-right-puff-sleeve-cloth-region)"/)[1];
 const q=compatibleLoop(frame,id,skin,clothClip);s=append(s,named('seed-native-right-puff-sleeve'),q.defs+q.art);changes.set(rel,s);bindings.push({pose:id,...q.anchors});
}
 const compose=(p,mode='after',withoutTop=false,removeLoop=false)=>{const chunks=[];for(const k of order){if(withoutTop&&k==='top')continue;const rel=p?.layers[k]?'compatibility/'+p.layers[k]:'parts/'+k+'.svg';let b=mode==='after'&&changes.has(rel)?changes.get(rel):old.get(rel)?.toString();if(removeLoop&&k==='top'){if(p)b=editGroup(b,named('seed-r29-pose-cyan-blue-cuff-loop'),()=>'<g/>');else{b=editGroup(b,named('seed-r25-hanging-cyan-binding'),()=>'<g/>');b=editGroup(b,named('seed-r29-standard-front-cyan-cuff'),()=>'<g/>');}}if(b)chunks.push(`<g data-slot="${k}">${namespace(strip(b),'layer-'+k)}</g>`);}return wrap(chunks.join(''));};
async function render(name,svg){const b=Buffer.from(svg),png=await sharp(b).flatten({background:'#f7f5f0'}).png().toBuffer();await fs.writeFile(path.join(out,name+'.svg'),b);await fs.writeFile(path.join(out,name+'-1x.png'),png);await sharp(png).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(out,name+'-4x.png'));const v=await sharp(b,{density:288}).flatten({background:'#f7f5f0'}).png().toBuffer();await fs.writeFile(path.join(out,name+'-4x-vector.png'),v);await sharp(v).extract({left:28*4,top:48*4,width:102*4,height:82*4}).png().toFile(path.join(out,name+'-upper-4x.png'));return png;}
await render('before-character',before.toString());await render('after-character',compose(null));await render('after-top',wrap(strip(changes.get('parts/top.svg'))));await render('after-no-top',compose(null,'after',true));await render('after-no-loop',compose(null,'after',false,true));
for(const id of ['native-body-1','native-body-8','native-body-9'])await render('preview-'+id,compose(manifest.poses[id]));
if(!process.argv.includes('--apply')){console.log('Preview only; canonical source unchanged');process.exit(0);}
for(const[f,s]of changes)await fs.writeFile(path.join(source,f),s);
for(const[id,p]of Object.entries(manifest.poses)){p.hashes['layers.top']=sha(changes.get('compatibility/'+p.layers.top));p.provenance.push({round:'R29',part:'top: cyan narrow placket/two buttons, cyan front and violet-blue back cuff loop with retained wrist frame',method:'Original basic polygons, ellipses and fixed-width short marks. New trim follows the existing measured cuff registration, with alpha occlusion from the unchanged actual arm/hand anatomy; body, wrists, hands, hair, bottom and shoe targets retained.',compatibilityGeometryChanged:false});}
manifest.r29SourceSha256=sha(await fs.readFile(new URL(import.meta.url)));manifest.r29Notes='Only top changed: thirteen plackets, standard retained loop geometry split into cyan front/blue back, pose-specific loops at existing right cuff frames and quiet chest secondary creases. No body/bottom/shoe/registration or hair changes.';await fs.writeFile(path.join(source,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
const meta=JSON.parse(old.get('manifest.json'));meta.iteration='R29';meta.r29Authoring={code:'tools/remake/characters/seed-r29-top-bindings.mjs',parts:['top'],baselineCharacterSha256:sha(before),compatibleTargets:12,targetGeometryChanged:false,bodyOrPoseChanged:false};await fs.writeFile(path.join(source,'manifest.json'),JSON.stringify(meta,null,2)+'\n');
const build=spawnSync(process.execPath,['tools/remake/assemble-standard-layers.mjs','seed','--outfit-only'],{cwd:root,encoding:'utf8'});if(build.status!==0)throw new Error(build.stderr||build.stdout);
const after=await fs.readFile(path.join(source,'character.svg'));await render('after-character',after.toString());await fs.writeFile(path.join(root,'results/R29/seed/character.svg'),after);await fs.copyFile(path.join(source,'mannequin.svg'),path.join(root,'results/R29/seed/mannequin.svg'));
for(const mode of ['before','after']){const sheet=[];let i=0;for(const[id,p]of Object.entries(manifest.poses)){const png=await render(mode+'-'+id,compose(p,mode));if(mode==='after'){await render('no-top-'+id,compose(p,mode,true));await render('no-loop-'+id,compose(p,mode,false,true));}sheet.push({input:png,left:(i%4)*140,top:Math.floor(i/4)*246+20});sheet.push({input:Buffer.from(`<svg width="140" height="20"><text x="6" y="15" font-family="Arial" font-size="11" fill="#48475b">${id}</text></svg>`),left:(i%4)*140,top:Math.floor(i/4)*246});i++;}await sharp({create:{width:560,height:738,channels:4,background:'#f7f5f0'}}).composite(sheet).png().toFile(path.join(out,mode+'-compatible-12-1x.png'));}
const allowed=new Set([...changes.keys(),'character.svg','manifest.json','compatibility/manifest.json']),changed=[],preserved=[];
for(const[f,b]of old){const n=await fs.readFile(path.join(source,f));if(!n.equals(b)){if(!allowed.has(f))throw new Error('Out of scope '+f);changed.push(f);}else preserved.push(f);}
const original=JSON.parse(old.get('compatibility/manifest.json')),proof=[];
for(const[id,p]of Object.entries(manifest.poses)){if(p.targetGeometryHash!==original.poses[id].targetGeometryHash||p.targetSvgSha256!==original.poses[id].targetSvgSha256)throw new Error('Target changed '+id);for(const[k,h]of Object.entries(p.hashes)){const[kind,slot]=k.split('.');const f=p[kind]?.[slot];if(f&&sha(await fs.readFile(path.join(source,'compatibility',f)))!==h)throw new Error('Hash mismatch '+id+' '+k);}proof.push({pose:id,targetGeometryHash:p.targetGeometryHash,topSha256:p.hashes['layers.top']});}
for(const[f,s]of changes){const ids=[...s.matchAll(/\sid="([^"]+)"/g)].map(x=>x[1]);if(new Set(ids).size!==ids.length)throw new Error('Duplicate ID '+f);for(const m of s.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!ids.includes(m[1]))throw new Error('Dangling ref '+f+' '+m[1]);}
await fs.writeFile(path.join(out,'implementation-check.json'),JSON.stringify({round:'R29',role:'seed',author:'/root/hair_face',authoritativeSource:path.relative(root,source),baselineSha256:sha(before),afterSha256:sha(after),sourceFileSha256:manifest.r29SourceSha256,changedSourceFiles:changed,preservedSourceFiles:preserved,compatibleTargets:proof,cuffBindings:bindings,resultMatches:after.equals(await fs.readFile(path.join(root,'results/R29/seed/character.svg'))),noSharedRuntimeOrCatalogWrites:true,notAnIndependentScore:true},null,2)+'\n');
console.log(JSON.stringify({before:sha(before),after:sha(after),changed:changed.length,preserved:preserved.length,compatibility:proof.length}));

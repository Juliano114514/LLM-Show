import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import {order,strip,wrap,namespace} from '../../fashion-character.mjs';
const root=path.resolve(import.meta.dirname,'../../..'),source=path.join(root,'ai-workspace/workspace/seed/r06-standard'),out=path.join(root,'results/R28/seed/author');
const sharp=createRequire(import.meta.url)(path.join(root,'../LLM-show-classic/tools/.deps/node_modules/sharp'));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
let tailMode=false;
// Two linear corner-cut passes keep the authored polygon tool vocabulary and
// soften coarse elbows; no Bezier/path interpolation or native path is used.
const poly=(points,fill,extra='')=>{let pts=points.split(' ').map(p=>p.split(',').map(Number));if(tailMode){pts=pts.map(([x,y])=>[x>90?90+(x-90)*.88:x,y]);for(let n=0;n<2;n++){const next=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];next.push([a[0]*.85+b[0]*.15,a[1]*.85+b[1]*.15],[a[0]*.15+b[0]*.85,a[1]*.15+b[1]*.85]);}pts=next;}}return `<polygon points="${pts.map(p=>p.map(n=>+n.toFixed(3)).join(',')).join(' ')}" fill="${fill}" ${extra}/>`;};
const line=(points,color)=>{if(tailMode)points=points.split(' ').map(p=>{const[x,y]=p.split(',').map(Number);return `${x>90?90+(x-90)*.88:x},${y}`;}).join(' ');return `<polyline points="${points}" fill="none" stroke="${color}" stroke-width="1" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/>`;};
const edge='stroke="#796998" stroke-width="1" vector-effect="non-scaling-stroke" stroke-linejoin="round"';
function range(s,name){const m=new RegExp('<g\\b[^>]*data-component="'+name+'"[^>]*>').exec(s);if(!m)throw new Error('Missing '+name);let depth=0,t;const re=/<g\b[^>]*>|<\/g>/g;re.lastIndex=m.index;while((t=re.exec(s))){depth+=t[0].startsWith('</')?-1:1;if(!depth)return{start:m.index,end:re.lastIndex,close:t.index,open:m[0]};}throw new Error('Unclosed '+name);}
function replace(s,name,body){const r=range(s,name);return s.slice(0,r.start)+r.open+body+'</g>'+s.slice(r.end);}

function tail(){
 tailMode=true;
 let s='<g data-component="seed-r28-wide-returning-ponytail">';
 // New Seed contour, not a native contour. Keep the exact old ring/root location.
 s+=poly('79.9,18 83.4,17.9 87,17.4 88.4,17.4 86.4,19.1 83.5,22.3 82.9,20.3','#5a4279');
 s+=poly('87,20 92,20.1 95.5,23.6 97,28.8 97.4,33.2 100.1,37.1 106,40.2 113,44 114,48 113,51.1 112.6,54.2 110.1,57.2 106.1,59.4 102,61.6 99.3,64.2 99.4,66 101.1,66.7 98,68.1 95.5,67.5 94.3,65.4 94.9,62.7 97.1,59.3 99.1,55.5 99.4,52.4 98.1,49.6 94.9,46.1 91.7,42.2 89,37.5 87.1,32 86,26.1','#796398',edge);
 s+=poly('91.2,21.1 94.7,23 96.9,27 98,31.1 100.1,33.8 102.9,35.3 105.9,35 108,33 108.5,30.6 109.4,33 108.7,35.8 106.5,38 103.1,38.7 99.9,37.5 97,35 95,31 94,26.4','#8b6ab4',edge);
 s+=poly('97.3,31.2 99.4,34 102.8,36 106,35.8 105,37.2 102.4,37.5 99,35.9','#b397cf');
 s+=poly('99.9,37.5 103.1,38.7 106.5,38 108.7,35.8 107.1,36.4 104.1,37.2 101.6,36.8','#68518f');
 s+=poly('87,20 90.5,20.8 93.4,24.1 94.6,29.2 95.1,34.5 97.4,39.1 101.3,42.9 106.7,46.4 109,50.1 108.8,54.1 106.3,57.3 102.2,60 99.4,63 98.3,66 95.5,67.5 96.1,63.6 99.3,58.4 101.5,54.2 101.8,51.4 100.4,48.1 96.8,44.7 93.4,40.2 90.9,34.9 89.9,29.7 89.6,25.6 88.5,22.3','#9274bd');
 // Broad quiet violet belly and shorter transverse turns, no rows of long bright strings.
 s+=poly('91.4,24.3 93.6,28.5 94.9,35.3 97.4,40.1 101.7,44.1 108,48 109.9,51.1 108.6,54.3 106.6,55.7 106.8,51.9 103.8,48.4 98.8,44.7 95.2,40.9 92.8,36 91.6,30.4','#a08ac9');
 s+=poly('88.3,22.1 89.6,25.6 89.9,29.7 90.9,34.9 93.4,40.2 96.8,44.7 94.2,43 91.1,39.3 88.9,34.6 87.7,29.4 87.2,24.8','#76569f');
 s+=poly('92.7,35.7 94.5,38.5 97.6,41.5 99.5,43.2 97.1,42.3 94.5,40.2 93,38.1','#644e8b');
 s+=poly('100.4,48.1 101.8,51.4 101.5,54.2 99.3,58.4 96.1,63.6 95.5,67.5 98.3,66 99.4,63 102.2,60 106.3,57.3 108.8,54.1 109,50.1 106.9,48.9 105.3,52.8 103.3,55.7 100.4,57.9 102.3,53.5 102.7,50.5','#82afcb');
 s+=poly('105.3,52.8 106.9,48.9 109,50.1 108.8,54.1 106.3,57.3 102.2,60 99.4,63 98.3,66 95.5,67.5 97.7,64.1 100.3,60.8 103.3,58.3 106.1,55.5','#91c5d7');
 s+=poly('107.7,53.2 109.4,55 109.8,57.7 108.8,60.2 106.4,62.9 103.4,64.9 104.6,65.8 107.7,64.2 110.7,61.6 112.4,58.6 112.7,56.1 111.4,53.1 110,51.5','#6a9dbb',edge);
 s+=poly('110,53.2 111.2,55.8 111,58.2 108.8,61.2 106.1,63.5 103.4,64.9 107.7,64.2 110.7,61.6 112.4,58.6 112.7,56.1 111.4,53.1','#acd8df');
 s+=poly('86.5,27.7 86,33.5 87.2,39.3 89.8,44.2 92.8,47.8 94.4,50.7 94.2,53 92.6,55 89.8,56.1 91.5,53.3 91.4,51 89.2,48 87.1,44.9 85.5,40.5 84.9,36 85.1,31.2','#7e68a9',edge);
 s+=poly('88.7,43.6 91.3,47 93,50.2 93,52.7 91.7,54.1 89.8,56.1 91.5,53.3 91.4,51 89.2,48 87.1,44.9','#89b8cd');
 s+=poly('88.1,21.6 89.3,22.8 90.7,25.6 91.1,28 89.6,25.5','#b8a0d3');
 s+=poly('102.4,45 105.3,46.8 107.3,49.4 108.2,51.8 107.9,53.1 106.5,50.5 104.8,48.4','#c0acd9');
 s+=poly('102.9,57.8 100.9,60 99.2,62.5 98.8,64.1 97.9,65.8 98.3,63 100,60.3','#b4d9e1');
 s+=line('94.2,26.4 94.7,28.5','#b09bcd')+line('100.6,39.8 102.3,41.2','#b39dce')+line('109.1,59.8 107.5,61.3','#c3e1e7');
 tailMode=false;return s+'</g>';
}
function fringe(s){
 for(const name of ['seed-r21-fringe-left-fine-locks','seed-r21-fringe-crown-fine-locks'])s=replace(s,name,'');
 // Remove inherited long thin crown reflection strokes, retain temple/ear windows.
 s=s.replace(/<path\b[^>]*fill="none"[^>]*stroke="#(?:c2a9d7|a58ac0)"[^>]*\/>/g,'');
 s=s.replaceAll('fill="#b8a0cf"','fill="#a28abe"').replaceAll('fill="#c3a9da"','fill="#a78bc3"');
 const art='<g data-component="seed-r28-staggered-thin-fringe">'+
 poly('68.3,25.2 70.1,24.5 69.7,28.2 68.9,32.3 67.1,36.5 66.2,38.2 66.7,35.2 67.3,31.1','#8968ad')+
 poly('68.3,25.2 69.3,25 68.9,29.4 67.9,33.4 66.2,38.2 66.7,35.2 67.3,31.1','#a68ac6')+
 poly('70.5,25.4 72,26.5 71.7,31.3 72.2,34.7 73.1,36.8 70.9,35.8 69.6,33.2 69.2,29.3','#9270b8')+
 poly('70.5,26.3 71,28.9 70.9,32.3 71.9,35.2 73.1,36.8 70.9,35.8 69.6,33.2 69.2,29.3','#7b5a9f')+
 poly('74.4,26.2 76,28.3 76.7,31.4 78.1,34 79.1,35.1 77.1,34.5 75.8,32.9 74.8,30.2','#9878bd')+
 poly('74.4,26.2 75.2,27 75.7,30 76.2,31.9 77.1,33.6 75.8,32.9 74.8,30.2','#b09acd')+
 line('68.5,29.8 68.1,31.7','#a58fc3')+line('71.4,33.5 71.8,35','#9e82bc')+'</g>';
 const r=range(s,'seed-fringe-and-temple-locks');return s.slice(0,r.close)+art+s.slice(r.close);
}
async function files(dir){let a=[];for(const e of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);a.push(...(e.isDirectory()?await files(p):[p]));}return a;}
await fs.mkdir(out,{recursive:true});const before=await fs.readFile(path.join(source,'character.svg'));
if(!before.equals(await fs.readFile(path.join(root,'results/R27/seed/character.svg'))))throw new Error('Expected signed R27 baseline');
const delivery=JSON.parse(await fs.readFile(path.join(root,'results/R27/scoring/feedback-delivery.json')));if(delivery.verified!==13||delivery.nextRound!==88)throw new Error('R27 delivery is not closed for 88');
const old=new Map(await Promise.all((await files(source)).map(async p=>[path.relative(source,p).split(path.sep).join('/'),await fs.readFile(p)])));
await fs.writeFile(path.join(out,'before-hashes.json'),JSON.stringify(Object.fromEntries([...old].map(([f,b])=>[f,sha(b)])),null,2)+'\n');
await fs.writeFile(path.join(out,'before-character.svg'),before);
const manifest=JSON.parse(old.get('compatibility/manifest.json'));await fs.writeFile(path.join(out,'before-compatibility-manifest.json'),JSON.stringify(manifest,null,2)+'\n');
const changes=new Map();
const edit=(rel,k)=>{const s=old.get(rel).toString();changes.set(rel,k==='back-hair'?replace(s,'seed-high-side-ponytail',tail()):fringe(s));};
for(const k of ['back-hair','front-hair'])edit('parts/'+k+'.svg',k);
for(const p of Object.values(manifest.poses))for(const k of ['back-hair','front-hair'])edit('compatibility/'+p.layers[k],k);
const compose=async(p,after)=>{const chunks=[];for(const k of order){const rel=p?.layers[k]?'compatibility/'+p.layers[k]:'parts/'+k+'.svg';const b=after&&changes.has(rel)?changes.get(rel):old.get(rel)?.toString();if(b)chunks.push(`<g data-slot="${k}">${namespace(strip(b),'layer-'+k)}</g>`);}return wrap(chunks.join(''));};
async function render(name,svg){const b=Buffer.from(svg),png=await sharp(b).flatten({background:'#f7f5f0'}).png().toBuffer();await fs.writeFile(path.join(out,name+'.svg'),b);await fs.writeFile(path.join(out,name+'-1x.png'),png);await sharp(png).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(out,name+'-4x.png'));const v=await sharp(b,{density:288}).flatten({background:'#f7f5f0'}).png().toBuffer();await fs.writeFile(path.join(out,name+'-4x-vector.png'),v);await sharp(v).extract({left:50*4,top:10*4,width:77*4,height:72*4}).png().toFile(path.join(out,name+'-head-4x.png'));return png;}
await render('before-character',before.toString());const preview=await compose(null,true);await render('after-character',preview);
if(!process.argv.includes('--apply')){console.log('Preview only; source unchanged. Inspect after-character images then --apply.');process.exit(0);}
const changed=[];
for(const[f,s]of changes)await fs.writeFile(path.join(source,f),s);
for(const[id,p]of Object.entries(manifest.poses)){
 for(const k of ['back-hair','front-hair'])p.hashes['layers.'+k]=sha(changes.get('compatibility/'+p.layers[k]));
 p.provenance.push({round:'R28',part:'back-hair/front-hair',method:'Original broad ponytail returning planes and independent cyan curl tips, shorter fixed-width light marks, staggered thin fringe tips. Retained ring ownership/root, original head registration, temple/ear windows, anatomy, hands, clothing and target geometry.',compatibilityGeometryChanged:false});
}
manifest.r28SourceSha256=sha(await fs.readFile(new URL(import.meta.url)));manifest.r28Notes='Standard and twelve slots share wider original Seed ponytail, short reflection planes and staggered thin fringe. Rings, clothing incl R27 bottom, body, hands, footwear, adapters and target geometry retained exactly.';
await fs.writeFile(path.join(source,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
const meta=JSON.parse(old.get('manifest.json'));meta.iteration='R28';meta.r28Authoring={code:'tools/remake/characters/seed-r28-hair-volume.mjs',parts:['back-hair','front-hair'],baselineCharacterSha256:sha(before),compatibleTargets:12,targetGeometryChanged:false,bodyOrPoseChanged:false};await fs.writeFile(path.join(source,'manifest.json'),JSON.stringify(meta,null,2)+'\n');
const build=spawnSync(process.execPath,['tools/remake/assemble-standard-layers.mjs','seed','--outfit-only'],{cwd:root,encoding:'utf8'});if(build.status!==0)throw new Error(build.stderr||build.stdout);
const after=await fs.readFile(path.join(source,'character.svg'));await render('after-character',after.toString());await fs.writeFile(path.join(root,'results/R28/seed/character.svg'),after);await fs.copyFile(path.join(source,'mannequin.svg'),path.join(root,'results/R28/seed/mannequin.svg'));
for(const mode of ['before','after']){const sheet=[];let i=0;for(const[id,p]of Object.entries(manifest.poses)){const svg=await compose(p,mode==='after'),png=await render(mode+'-'+id,svg);sheet.push({input:png,left:(i%4)*140,top:Math.floor(i/4)*246+20});sheet.push({input:Buffer.from(`<svg width="140" height="20"><text x="6" y="15" font-family="Arial" font-size="11" fill="#48475b">${id}</text></svg>`),left:(i%4)*140,top:Math.floor(i/4)*246});i++;}await sharp({create:{width:560,height:738,channels:4,background:'#f7f5f0'}}).composite(sheet).png().toFile(path.join(out,mode+'-compatible-12-1x.png'));}
const allowed=new Set([...changes.keys(),'character.svg','manifest.json','compatibility/manifest.json']),preserved=[];
for(const[f,b]of old){const n=await fs.readFile(path.join(source,f));if(!n.equals(b)){if(!allowed.has(f))throw new Error('Out of scope '+f);changed.push(f);}else preserved.push(f);}
const original=JSON.parse(old.get('compatibility/manifest.json')),proof=[];
for(const[id,p]of Object.entries(manifest.poses)){if(p.targetGeometryHash!==original.poses[id].targetGeometryHash||p.targetSvgSha256!==original.poses[id].targetSvgSha256)throw new Error('Target changed '+id);for(const[k,h]of Object.entries(p.hashes)){const[kind,slot]=k.split('.');const f=p[kind]?.[slot];if(f&&sha(await fs.readFile(path.join(source,'compatibility',f)))!==h)throw new Error('Hash mismatch '+id+' '+k);}proof.push({pose:id,targetGeometryHash:p.targetGeometryHash,backHairSha256:p.hashes['layers.back-hair'],frontHairSha256:p.hashes['layers.front-hair']});}
for(const[f,s]of changes){const ids=[...s.matchAll(/\sid="([^"]+)"/g)].map(x=>x[1]);if(new Set(ids).size!==ids.length)throw new Error('Duplicate ID '+f);for(const m of s.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!ids.includes(m[1]))throw new Error('Dangling ref '+f+' '+m[1]);}
await fs.writeFile(path.join(out,'implementation-check.json'),JSON.stringify({round:'R28',role:'seed',author:'/root/hair_face',authoritativeSource:path.relative(root,source),baselineSha256:sha(before),afterSha256:sha(after),sourceFileSha256:manifest.r28SourceSha256,changedSourceFiles:changed,preservedSourceFiles:preserved,compatibleTargets:proof,resultMatches:after.equals(await fs.readFile(path.join(root,'results/R28/seed/character.svg'))),noSharedRuntimeOrCatalogWrites:true,notAnIndependentScore:true},null,2)+'\n');
console.log(JSON.stringify({before:sha(before),after:sha(after),changed:changed.length,preserved:preserved.length,compatibility:proof.length}));

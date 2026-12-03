import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
const root=process.cwd(),repo=path.resolve(root,'../..'),work=path.join(root,'ai-workspace/workspace/deepseek'),out=path.join(root,'results/R27/deepseek');
const sharp=createRequire(path.join(repo,'workplace/LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const p=(pts,c)=>`<polygon points="${pts}" fill="${c}"/>`,l=pts=>`<polyline points="${pts}" fill="none" stroke="#89a9c4" stroke-width="1" stroke-linecap="round" opacity=".45"/>`;
function group(s,name,attr='data-component'){const a=s.indexOf(`<g ${attr}="${name}"`);if(a<0)throw Error('Missing '+name);let d=0;for(const m of s.slice(a).matchAll(/<\/?g\b[^>]*>/g)){d+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;if(!d)return {a,b:a+m.index+m[0].length,s:s.slice(a,a+m.index+m[0].length)};}throw Error('Unclosed '+name);}
const curls=`<g data-component="deepseek-r08-rooted-chest-strands" data-revision="R27-own-open-ribbons">`+
p('55.2,48.8 54,51 52.2,54 51.6,57.4 52,60.7 54,63.5 57.2,66 59.2,68.2 59.6,70.3 58.6,72.2 56.2,73.4 54.6,73.8 55.5,75.2 58.4,75.1 61.2,73.2 62.1,70.3 61.3,67.1 58.8,64.3 56.4,62.1 55.1,59.7 55.2,56.8 56.2,53.4','#355679')+
p('54.7,51.7 53,55 52.8,57.6 53.7,60.6 55.9,63.1 59.1,65.8 60.5,68.2 60.8,70.2 59.7,72 59.7,69.7 58.2,67.4 55.1,64.7 53.2,62.4 52.4,59.4 52.7,56.1','#6d94b4')+
p('54.8,60.6 56.7,63.3 59.4,65.6 61,68.2 61.4,70.6 60.5,73 58.8,74 59.6,72.1 60,70.4 59.3,68.1 57.2,65.5 55.5,63.3','#294767')+
p('58.3,73.7 56.8,74.5 55.6,74.5 56.1,75 58.2,74.8','#9ebbd0')+
p('55.8,60.1 55.9,63.1 57.6,66.2 58,69.1 57.1,71.2 55.4,72.5 56.7,70.4 56.7,68.5 54.9,65.4 54.4,62.8','#476d91')+
p('83.1,47.8 82.8,51.2 81.1,54.2 79.4,57.4 79.1,60.5 80,63.1 82.2,65.7 83.7,68.3 83.6,70.6 82.3,72.6 79.6,74.4 78.6,74.8 79.7,75.5 82.4,74.6 85.2,72.1 86,69 85.1,65.8 82.8,63.1 81.9,60.6 82.2,57.8 83.7,54.8 84,51.6','#345577')+
p('82.8,50.8 81,54.7 80.1,58.1 80.3,61.2 81.7,63.8 83.8,66.4 84.6,69 84,71.3 82.5,73 83.1,70.5 82.9,68.3 81.1,65.7 79.7,63.3 79,60.6 79.5,56.6 81.2,53.3','#7196b4')+
p('82.8,62.8 85,65.6 85.7,68.6 85.2,71.2 83.2,73.5 80.9,74.6 82.4,72.6 83.6,70.6 83.7,68.3 82.8,66.2 81.6,64.5','#284463')+
p('80.3,57.5 78.8,60.9 78.8,63.8 80,66.6 80.5,68.9 80,70.6 78.1,72.1 79.1,69.8 78.9,67.4 77.7,64.1 77.9,61.5','#4e7596')+
l('53.3,55.5 53.1,57.8 53.9,59.6')+l('57.6,65.5 59.2,67.3')+l('80.7,56.3 80.1,58.3')+l('83,66.8 83.9,68.5')+'</g>';
const bangs=`<g data-component="deepseek-r27-long-central-fringe">`+
p('63.2,23.3 65.6,22.6 67.6,22.9 69.2,24.6 70.6,27.6 71.4,31 72,34.5 72.5,37 71.4,39.4 69.2,41.2 67.7,42.5 66.8,40.7 65.2,39 63.8,36.3 63,33.2 62.5,29.8 62.6,26.2','#42668e')+
p('64.4,24 64,27.7 64.4,31.5 65.3,35.3 66.6,38.2 67.8,40.4 67.5,37.4 66.1,33.7 65.5,30.5 65.4,26.8','#7298b9')+
p('67.8,24.5 69.2,28.1 69.9,31.9 70.2,35.7 69.4,39.6 67.7,42.5 69.2,41.2 71.4,39.4 72.5,37 71.6,33.6 70.8,29.3 69.6,26.5','#35557b')+
p('64.2,27 64.1,29.4 64.7,32.5 65.3,33.6 64.9,30.6 65,28.1','#8aaac5')+l('66,34.4 66.5,36.4 67.2,37.9')+'</g>';
function front(s){let a=group(s,'original-complete-lower-loose-ends','data-native-derived-hair');s=s.slice(0,a.a)+'<g data-component="deepseek-r27-cleared-redundant-front-fibres"/>'+s.slice(a.b);a=group(s,'deepseek-r08-rooted-chest-strands');s=s.slice(0,a.a)+curls+s.slice(a.b);a=group(s,'deepseek-fringe-brow-lock-and-cheek-returns');return s.slice(0,a.b-4)+bangs+s.slice(a.b-4);}
function back(s){for(const n of ['upper','middle']){const a=group(s,'deepseek-r11-outer-'+n);const g=a.s.replace('>',' transform="matrix(1.22 0 0 1 -12.32 0)" data-r27="wider-left-open-turn">');s=s.slice(0,a.a)+g+s.slice(a.b);}return s;}
await fs.mkdir(out,{recursive:true});
const gate=JSON.parse(await fs.readFile(path.join(root,'results/R26/scoring/feedback-delivery.json')));if(gate.verified!==13||gate.nextRound!==87)throw Error('R27 closed');
if(sha(await fs.readFile(path.join(work,'character.svg')))!=='8116c317f11e2e41aa49192ea7ab3052355541a6171f75f3c7c13f66e1ad9d05')throw Error('Requires signed R26');
const files=[];
async function edit(rel,fn){const old=await fs.readFile(path.join(work,rel)),next=fn(old.toString());await fs.mkdir(path.dirname(path.join(out,'before',rel)),{recursive:true});await fs.writeFile(path.join(out,'before',rel),old);await fs.writeFile(path.join(work,rel),next);files.push({path:rel,before:sha(old),after:sha(next)});}
for(const rel of ['parts/front-hair.svg'])await edit(rel,front);
for(const rel of ['parts/back-hair.svg'])await edit(rel,back);
for(const rel of ['character.svg','02-hair.svg','03-costume.svg','body-under-costume.svg'])await edit(rel,s=>front(back(s)));
for(let n=1;n<=12;n++){const d=`compatibility/native-body-${n}/`;await edit(d+'parts/front-hair.svg',front);await edit(d+'parts/back-hair.svg',back);await edit(d+'full-compatible.svg',s=>front(back(s)));}
const mpath=path.join(work,'compatibility/manifest.json'),mb=await fs.readFile(mpath),m=JSON.parse(mb);await fs.writeFile(path.join(out,'manifest-before.json'),mb);
for(const slot of ['front-hair','back-hair'])m.standardLayerHashes[slot]=sha(await fs.readFile(path.join(work,'parts',slot+'.svg')));for(const pose of Object.values(m.poses))for(const slot of ['front-hair','back-hair'])pose.hashes[slot]=sha(await fs.readFile(path.join(work,'compatibility',pose.layers[slot])));await fs.writeFile(mpath,JSON.stringify(m,null,2)+'\n');
for(const f of files){const b=await fs.readFile(path.join(work,f.path));for(const scale of [1,3]){if(f.path.startsWith('compatibility/')&&scale===1)continue;await sharp(b,{density:72*scale}).png().toFile(path.join(work,f.path.slice(0,-4)+(scale===1?'':'-3x')+'.png'));}}
for(const state of ['before','after'])for(const scale of [1,4]){const b=await fs.readFile(path.join(state==='before'?out:work,state==='before'?'before/character.svg':'character.svg'));await sharp(b,{density:72*scale}).flatten({background:'#edf0f5'}).png().toFile(path.join(out,`full-${state}-${scale}x.png`));}
await fs.writeFile(path.join(out,'diff.json'),JSON.stringify({round:'R27',files,changes:['long central fringe','open chest ribbons replacing repeated fibres','wider rear-left own return groups'],poseAndContactsUnchanged:true},null,2)+'\n');console.log(JSON.stringify({files:files.length,character:sha(await fs.readFile(path.join(work,'character.svg')))}));

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
const root=process.cwd(),repo=path.resolve(root,'../..'),work=path.join(root,'ai-workspace/workspace/deepseek'),out=path.join(root,'results/R28/deepseek');
const sharp=createRequire(path.join(repo,'workplace/LLM-show-classic/tools/.deps/package.json'))('sharp'),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const p=(points,fill)=>`<polygon points="${points}" fill="${fill}"/>`;
function group(s,name){const a=s.indexOf(`<g data-component="${name}"`);if(a<0)throw Error('Missing '+name);let d=0;for(const m of s.slice(a).matchAll(/<\/?g\b[^>]*>/g)){d+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;if(!d)return {a,b:a+m.index+m[0].length,s:s.slice(a,a+m.index+m[0].length)};}throw Error('Unclosed '+name);}
function cuffs(s){const names=[...s.matchAll(/data-component="(deepseek-r22-[^"]*cuff)"/g)].map(m=>m[1]);if(names.length!==2)throw Error('Expected two bound cuffs, got '+names.length);for(const name of names){const a=group(s,name),paths=[...a.s.matchAll(/<path\b[^>]*\/>/g)];if(paths.length<6)throw Error('Cuff changed');const h=Math.abs(Number(paths[0][0].match(/d="M([\d.-]+)/)[1])),v=h+2.3;const fan=`<g data-component="deepseek-r28-white-open-cuff">`+
p(`${-h},-1.85 ${h},-1.85 ${v-.4},1.6 ${v},4.3 ${h+.9},4.9 ${h-.1},4 ${1.5},5 ${-.2},4.3 ${-2.1},5 ${-h-.7},4.1 ${-v},4.4 ${-v+.4},1.8`,'#bab5cc')+
p(`${-h},-1.65 ${-1.8},-1.65 ${-2.2},.9 ${-1.7},3.6 ${-2.1},5 ${-h-.7},4.1 ${-v},4.4 ${-v+.4},2.2`,'#f8f5fb')+
p(`-1.3,-1.65 .6,-1.65 1.5,1.4 1.5,5 -.2,4.3 -1.3,4.7 -1.8,2.1`,'#ede9f4')+
p(`${1},-1.65 ${h},-1.65 ${v-.4},1.6 ${v},4.3 ${h+.9},4.9 ${h-.1},4 2.3,4.8 2.3,1.5`,'#fffafd')+
p(`${-h-.8},1 ${-h-.4},3 ${-h-.7},4.1 ${-h+1},4.2 ${-h+.3},2.4 ${-h+.6},-.7`,'#d0c9de')+
p(`.4,-1.4 1.2,-1.1 2.3,1.5 2.3,4.8 1.5,5 1.2,1.8`,'#c8c0d7')+'</g>';
const start=paths[0].index,end=paths[4].index+paths[4][0].length,patched=a.s.slice(0,start)+fan+a.s.slice(end);s=s.slice(0,a.a)+patched+s.slice(a.b);}return s;}
function gem(s){const a=group(s,'deepseek-remake-neck-ruffle-and-bow');const old=a.s.match(/<path d="M69\.5 60\.4[^>]*\/>/);if(!old)throw Error('Gem drift');const g='<g data-component="deepseek-r28-gem-in-gold-seat">'+p('69,60.2 72,59.1 74.1,61.5 71.4,64 69.1,63.1','#c4a684')+p('69.8,60.8 71.8,60 73.1,61.5 71.4,63.1 69.9,62.5','#71a7c9')+p('72.5,61.1 73.1,61.5 71.4,63.1 71.3,62.1','#446e9b')+p('70.1,60.8 71.4,60.3 70.9,61.1 70.1,61.5','#d6eaf3')+'</g>';return s.slice(0,a.a)+a.s.replace(old[0],g)+s.slice(a.b);}
const ties='<g data-component="deepseek-r28-original-visible-waist-ties">'+
p('56,103.7 52,103.5 48,101 46.7,106.6 50.3,110 54.8,108.4','#eee8f2')+
p('51.7,105.4 49.1,111.4 43.8,125 47.7,123.3 49.2,125.8 55.3,108','#f5eff7')+
p('48.1,104.2 50.5,106.2 54.8,106.8 50.3,110 47.9,107.1','#bdb3cc')+
p('51.7,108 48.8,116.5 46.3,122.9 47.7,122 52.4,111.4','#d2c9dc')+
p('88.4,104 94,101.4 98.8,108.7 92.3,110.8 89,108.1','#f4eef6')+
p('91.9,108.6 94.6,109 97.1,117.2 93.6,115.4','#e5ddec')+
p('89.2,104.8 93.1,104.8 96.8,108.5 92.3,110.8 90.1,108.6','#c7bed4')+'</g>';
function bow(x,y,angle){return `<g data-component="deepseek-r28-sewn-skirt-bow-${x}" transform="translate(${x} ${y}) rotate(${angle})">`+
p('-.6,.1 -2,4.7 -.8,4.1 -.1,5.1 .6,1.1','#c4a17e')+p('.5,.3 1.1,5.2 2,4.5 3,4.8 1.2,.1','#b5977d')+
p('-.1,-.5 -3.3,-2.1 -3.5,1.6 -.1,.7 3.5,1.8 3.3,-2.1','#c8aa86')+
p('-.8,-.1 -2.7,-1.1 -2.8,.8 -.9,.4','#354868')+p('.9,-.1 2.7,-1 2.8,1 .9,.4','#3c4d6f')+
p('-.6,-.7 .7,-.7 1,.8 -.7,.9','#9f896e')+p('-.2,-.4 .4,-.3 .4,.2 -.2,.3','#e3c49b')+'</g>';}
function bottom(s){const standard=s.includes('data-component="deepseek-drape-folded-waistband"'),anchor=standard?'deepseek-drape-folded-waistband':'deepseek-drape-inset-apron-waist',a=group(s,anchor);s=s.slice(0,a.a)+ties+s.slice(a.a);const last=group(s,standard?'deepseek-drape-left-actual-hand-grip-pressure':'deepseek-drape-inset-apron-waist').b;return s.slice(0,last)+bow(53.2,184,22)+bow(86.6,190,-4)+s.slice(last);}
await fs.mkdir(out,{recursive:true});const gate=JSON.parse(await fs.readFile(path.join(root,'results/R27/scoring/feedback-delivery.json')));if(gate.verified!==13||gate.nextRound!==88)throw Error('R28 not open');if(sha(await fs.readFile(path.join(work,'character.svg')))!=='c3f9c27dd3623c2f8e2cdee8d993f619ad898567f2ad2b2bcca395f1889c0296')throw Error('Requires signed R27');
const files=[];async function edit(rel,fn){const old=await fs.readFile(path.join(work,rel));await fs.mkdir(path.dirname(path.join(out,'before',rel)),{recursive:true});await fs.writeFile(path.join(out,'before',rel),old);const next=fn(old.toString());await fs.writeFile(path.join(work,rel),next);files.push({path:rel,before:sha(old),after:sha(next)});}
const top=s=>gem(cuffs(s));await edit('parts/top.svg',top);await edit('parts/bottom.svg',bottom);for(const rel of ['character.svg','03-costume.svg','body-under-costume.svg'])await edit(rel,s=>bottom(top(s)));
for(let n=1;n<=12;n++){const pre=`compatibility/native-body-${n}/`;await edit(pre+'parts/top.svg',top);await edit(pre+'parts/bottom.svg',bottom);await edit(pre+'full-compatible.svg',s=>bottom(top(s)));}
const mpath=path.join(work,'compatibility/manifest.json'),mb=await fs.readFile(mpath),m=JSON.parse(mb);await fs.writeFile(path.join(out,'manifest-before.json'),mb);for(const slot of ['top','bottom'])m.standardLayerHashes[slot]=sha(await fs.readFile(path.join(work,'parts',slot+'.svg')));for(const pose of Object.values(m.poses))for(const slot of ['top','bottom'])pose.hashes[slot]=sha(await fs.readFile(path.join(work,'compatibility',pose.layers[slot])));await fs.writeFile(mpath,JSON.stringify(m,null,2)+'\n');
for(const f of files){const b=await fs.readFile(path.join(work,f.path));for(const k of [1,3]){if(f.path.startsWith('compatibility/')&&k===1)continue;await sharp(b,{density:72*k}).png().toFile(path.join(work,f.path.slice(0,-4)+(k===1?'':'-3x')+'.png'));}}
await fs.writeFile(path.join(out,'diff.json'),JSON.stringify({round:'R28',files,changes:['white cuff unfolding','visible white waist tie pieces','two sewn skirt bows','gold seat around blue gem']},null,2)+'\n');console.log(JSON.stringify({files:files.length,character:sha(await fs.readFile(path.join(work,'character.svg')))}));

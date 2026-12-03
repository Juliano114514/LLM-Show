import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
const root=process.cwd(),repo=path.resolve(root,'../..'),work=path.join(root,'ai-workspace/workspace/deepseek'),out=path.join(root,'results/R29/deepseek');
const sharp=createRequire(path.join(repo,'workplace/LLM-show-classic/tools/.deps/package.json'))('sharp'),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const p=(points,fill)=>`<polygon points="${points}" fill="${fill}"/>`;
function group(s,name){const a=s.indexOf(`<g data-component="${name}"`);if(a<0)throw Error('Missing '+name);let d=0;for(const m of s.slice(a).matchAll(/<\/?g\b[^>]*>/g)){d+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;if(!d)return {a,b:a+m.index+m[0].length,s:s.slice(a,a+m.index+m[0].length)};}throw Error('Unclosed '+name);}
const oldOutline='M56.2 100.5C67.6 103.4 80.6 104.3 89.2 100.8C94.7 111.9 94.9 128.4 97.8 144C100.5 162.8 107.4 186.8 111.2 199.1C97.4 208.4 77.6 210 60.7 206.4C43.5 202.6 21 185.7 12.6 169.5C16.17 157.94 19.72 151.07 20.9 145.8C20.7 133.1 21.3 123.9 23 115.75447154471544C31.85 126.43 43.36 126.88 56.2 100.5Z';
const newOutline=oldOutline.replace('C16.17 157.94 19.72 151.07 20.9 145.8C20.7 133.1 21.3 123.9 23 115.75447154471544','C22 157.94 22.5 151.07 23.8 145.8C24.1 133.1 24 123.9 23 115.75447154471544');
const liningPaint='<g data-component="deepseek-r29-broad-lining-reverse">'+
p('22,125 18.7,135 15.3,146 11.8,156 8,165 5.9,173 7,178 11,182 14.9,178.8 16.4,174.1 16.7,166.9 19.5,155.3 22,146.3 23.2,137.8','#f7f0f8')+
p('22.7,140 21.2,151.1 19.8,160.5 16.3,169.1 15.6,174.2 17.8,178.9 21.3,181.7 19.6,176.8 18.3,173.7 19.6,168.2 22.2,161.2 24.2,151.6','#c2b6cf')+
p('8.9,174.5 8.2,177.1 9.8,180.2 12.2,182.7 14.6,184.3 14,181.6 11.2,179.6 10.1,177.4','#ddd1e6')+
p('15.2,176.6 14.5,180.5 15.4,183.9 18.6,186.9 21.8,188 20.4,184.8 18.2,182.1 17.2,178.8','#faf3fa')+
p('19.4,184.3 21.8,188.5 24.4,191.2 27.7,192.7 25.7,189 23.2,186.8','#bcb0cb')+
p('25.8,188.1 27.3,192.4 30.2,196.1 33.5,198.3 31.1,193.6 28.7,190.2','#efe6f3')+
'<polyline points="21.8,152.4 21,156.2 19.5,159.8" fill="none" stroke="#b5a9c4" stroke-width="1" opacity=".5" stroke-linecap="round"/></g>';
const cottonPaint='<g data-component="deepseek-r29-quiet-cotton-pressure">'+
p('58.2,108.5 62.5,113.8 68,115 73,113.3 78.3,109.5 75.1,114.9 70.5,118 65.5,118.2 61.7,115.8 59.7,112.7','#d8d6e4')+
p('79.8,113 77.5,119 73.6,125.6 69.7,130.6 66.7,136 65.8,141 66.5,145 65,143.8 64.6,140 65.5,135 68.6,129.6 74.6,121.5 77.8,117.8','#d4d5e1')+
p('58.1,110.9 56.2,119.7 55.9,128.6 57.2,134.9 59.7,139.2 62.5,142.3 58.5,139.9 55.7,135.8 54.8,130.2 55.2,121.7','#dfdce8')+
p('53.5,135.6 51.1,143.8 50.9,150.1 52.1,155.5 53.2,157.2 52.2,151.1 53.1,144.6 54.5,139','#e4e0eb')+
p('82.7,137.8 85.5,145.9 86.2,152.8 85.2,158.2 84,161.5 84.5,155.5 83.2,149.2 81.4,143.1','#d8d8e4')+
p('50.2,153 51.9,161.9 58.4,168 66,171.2 74,170.3 81,166.7 85,160.6 83.5,166 77,171 68,173 60,171 54,167.5 50.5,161','#d4d6e3')+
p('55.8,143.6 59.2,147.4 64.2,149.1 69.6,149.1 74,147.3 76,145.5 74.2,148.7 70.2,151 65,151.2 59.6,149 56.8,146.2','#e0dce8')+
p('62.5,115.9 65.7,117.5 69.9,117.1 68.6,118.4 65.2,118.4','#f3eef6')+
p('76.2,163.9 79.2,162 81.5,158.8 80.9,162.1 78.5,164.4','#e4e0eb')+
'<polyline points="58.1,111.2 57.2,114 57,116.3" fill="none" stroke="#c8c5d7" stroke-width="1" opacity=".45" stroke-linecap="round"/></g>';
function lining(s){const n=s.split(oldOutline).length-1;if(n!==3)throw Error('Expected three standard navy boundaries, got '+n);s=s.replaceAll(oldOutline,newOutline);const a=group(s,'deepseek-drape-lifted-lining-open-fan'),first=a.s.match(/<path\b[^>]*\/>/)[0],head=a.s.slice(0,a.s.indexOf(first));return s.slice(0,a.a)+head+first+liningPaint+'</g>'+s.slice(a.b);}
function cotton(s){const a=group(s,'deepseek-apron-continuous-volume'),clip=a.s.match(/<g clip-path="url\(#([^\"]*ds-apron-own-pressure-field)\)">/);if(!clip)throw Error('Apron clip drift');const start=a.s.indexOf(clip[0]),next=a.s.slice(0,start)+clip[0]+cottonPaint+'</g></g>';return s.slice(0,a.a)+next+s.slice(a.b);}
function navy(s){const re=/(data-complete-native-hanging-pressure="[^"]+" opacity=")\.78"/;if(!re.test(s))throw Error('Navy support field drift');return s.replace(re,'$1.52"');}
await fs.mkdir(out,{recursive:true});const gate=JSON.parse(await fs.readFile(path.join(root,'results/R28/scoring/feedback-delivery.json')));if(gate.verified!==13||gate.nextRound!==89)throw Error('R29 not open');if(sha(await fs.readFile(path.join(work,'character.svg')))!=='4febd714b6758368e98c6f5e88575b9d17f661f9b3ba00996f9380f94aeccb14')throw Error('Requires signed R28');
const files=[];async function edit(rel,fn){const old=await fs.readFile(path.join(work,rel));await fs.mkdir(path.dirname(path.join(out,'before',rel)),{recursive:true});await fs.writeFile(path.join(out,'before',rel),old);const next=fn(old.toString());await fs.writeFile(path.join(work,rel),next);files.push({path:rel,before:sha(old),after:sha(next)});}
for(const rel of ['parts/bottom.svg','character.svg','03-costume.svg','body-under-costume.svg'])await edit(rel,s=>navy(cotton(lining(s))));for(let i=1;i<=12;i++){const pre=`compatibility/native-body-${i}/`;for(const rel of ['parts/bottom.svg','full-compatible.svg'])await edit(pre+rel,s=>navy(cotton(s)));}
const mp=path.join(work,'compatibility/manifest.json'),mb=await fs.readFile(mp),m=JSON.parse(mb);await fs.writeFile(path.join(out,'manifest-before.json'),mb);m.standardLayerHashes.bottom=sha(await fs.readFile(path.join(work,'parts/bottom.svg')));for(const pose of Object.values(m.poses))pose.hashes.bottom=sha(await fs.readFile(path.join(work,'compatibility',pose.layers.bottom)));await fs.writeFile(mp,JSON.stringify(m,null,2)+'\n');
for(const f of files){const b=await fs.readFile(path.join(work,f.path));for(const k of [1,3]){if(f.path.startsWith('compatibility/')&&k===1)continue;await sharp(b,{density:72*k}).png().toFile(path.join(work,f.path.slice(0,-4)+(k===1?'':'-3x')+'.png'));}}
await fs.writeFile(path.join(out,'diff.json'),JSON.stringify({round:'R29',files,changes:['standard lifted navy edge reveals broader retained lining','broad matte lining reverse and short folds','quiet apron main folds','reduce supporting navy texture opacity .78 to .52'],standardNavyBoundaryBefore:oldOutline,standardNavyBoundaryAfter:newOutline},null,2)+'\n');console.log(JSON.stringify({files:files.length,character:sha(await fs.readFile(path.join(work,'character.svg')))}));

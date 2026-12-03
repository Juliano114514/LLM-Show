import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../..');
const root=path.join(repo,'workplace/LLM-show-fashion'),work=path.join(root,'ai-workspace/workspace/deepseek'),frozen=path.join(root,'ai-workspace/runtime/ai/deepseek/v-e6ca106c11d0f972'),out=path.join(root,'results/R23/deepseek/author');
const sharp=createRequire(path.join(repo,'workplace/LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const p=(d,fill,stroke='none',w=.16)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
function component(text,name){
 const start=text.indexOf(`<g data-component="${name}"`);if(start<0)throw new Error('Missing adopted component '+name);
 let depth=0;for(const m of text.slice(start).matchAll(/<\/?g\b[^>]*>/g)){
  depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;
  if(!depth)return {start,end:start+m.index+m[0].length,text:text.slice(start,start+m.index+m[0].length)};
 }throw new Error('Unclosed '+name);
}
const upper='M57 48.5C55.5 56.4 53.3 63.3 49.7 70.5C46.5 78.4 42.5 82.8 35.2 86.2C29.1 89.5 22.9 92.8 21.4 97.4C20.1 101.6 22.8 104.7 25.8 107.5C28.7 110.2 29 114.1 26.6 117.1C24.6 119.5 21.8 120.5 18.7 120C23 119.2 25.8 116.3 24.7 113.9C23.8 111.6 19.7 110.1 17.5 107.4C14.9 104.1 15 99.7 17.1 95.4C20 89.6 25.9 86.5 31.2 83C39.2 77.9 43.1 72.5 49.3 65.72C52.07 60.61 54.87 54.16 55.6 49.5C56.06 49.03 56.62 48.68 57 48.5Z';
const middle='M56.5 48.6C56.1 59.3 53.3 69.2 49.4 75.8C44.9 83.8 37.5 89.2 33.8 95.6C30.7 101 33.1 104.3 37.7 105.9C42.4 107.6 42.9 112.4 39.2 116.5C35.9 120.1 29.8 121.8 26.9 119.7C32.1 120.2 36.7 116.1 36.5 113.3C36.3 110.4 31.7 110.2 29.2 107.7C24.9 103.5 27.9 96 33.5 89.3C39.4 82.3 43.2 77.1 44.9 73.1C49.2 63.8 52.5 55.2 55.5 48.7Z';
function lock(name,d,paint){const clip='ds-r23-'+name;return `<g data-component="deepseek-r11-outer-${name}"><defs><clipPath id="${clip}">${p(d,'#fff')}</clipPath></defs>${p(d,name==='upper'?'#42678c':'#456b91','#263f60',.21)}<g clip-path="url(#${clip})">${paint}</g></g>`;}
const upperPaint=
 p('M54.6 53.5C50.7 67.2 43 79 32.4 85.8C24.2 91.1 18.9 95.1 18.5 99.8C18.1 103 19.8 105.2 22.1 107.1C17.8 106.1 15.9 103.1 17 98.7C18.6 92.9 25.6 88.4 31.6 84.1C43 76.4 49.5 65.4 54.6 53.5Z','#7195b4')+
 p('M46.7 75.6C42.3 82.7 36.8 86.2 30.2 89.6C24.4 92.6 22.2 95.4 21.4 99.2C20.3 96.2 22.3 92.7 27.7 88.2C35.2 83.7 41.1 80.2 46.7 75.6Z','#294866')+
 p('M21.6 101.8C22.5 104.6 25.3 106.6 26.8 109.1C29 113 26.5 117 23 118.9C25.3 115.9 26.1 113.5 24.4 111C22.1 107.5 19.4 106.1 21.6 101.8Z','#294664')+
 p('M23.5 108.5C26.2 110 27.3 112.8 25.7 115.4C25.9 112.9 24.4 111.3 22.2 110.1Z','#8caac3')+
 p('M19.2 95.1C17.5 98.2 17.1 101.5 18.2 103.5C16.1 102.1 16.9 97.4 19.2 95.1ZM25.2 88.5C28.7 86.6 32.6 84.3 35.6 82C33.7 84.6 30.6 86.9 25.2 88.5Z','#a2bdd1')+
 p('M23.9 117.9Q21.9 119.6 19.2 120Q23.9 120.3 26 117.6Z','#6d94b6')+
 p('M51.6 61.5Q48.3 69.7 44.3 75.4M40.5 80.1Q35.4 84.8 30.2 87.6M25.8 90.2Q21.7 93 20 96.4M18.5 99.8Q18.2 102.5 20.1 104.8M23.2 108.2Q25.5 110 25.9 111.9','none','#b4cbdc',.1)+
 p('M45.1 76.7Q39.7 83.1 33.5 86.4M30.1 90.2Q25.5 93.2 23.2 96.7M22.5 106.6Q25.3 109.3 26 112.2','none','#335a80',.2);
const middlePaint=
 p('M54.9 54.1C52.1 67.1 46.2 77.8 39.5 85.8C32.2 94.3 28.9 99.1 30.5 104.5C27.2 102.1 28.3 96.7 33.1 90.4C42.7 78.7 49.5 68.6 54.9 54.1Z','#789ab8')+
 p('M49.2 70C44.5 80.1 37.8 86.5 34.3 93.8C35 89.1 39.1 84.7 42.6 79.9C45 76.7 47 73.5 49.2 70Z','#2a4768')+
 p('M33.3 100.1C31.9 103.2 35.9 105.3 38.4 106.7C42.1 109.1 41.8 112.5 38.6 116C40.4 111.8 38.6 109.8 35.8 108.8C31.2 107.1 29.3 104.7 33.3 100.1Z','#274261')+
 p('M36.1 108.2C39.6 109 40.4 111.4 38.7 114.1C38.4 111.6 36.8 110.8 34.4 109.6Z','#91aec7')+
 p('M37.4 115.3C34.8 118.3 30.8 120.3 27.8 120C32.3 121.1 37.2 118.9 39 116.5Z','#658daf')+
 p('M33.6 91.1C31.6 94.6 30.2 97 30.5 99.6C28.9 97.5 30.6 94 33.6 91.1Z','#aec4d6')+
 p('M52.1 63.9Q49.3 71.6 45.8 76.6M42.8 81.2Q38 86.9 35 91.2M31.5 96.6Q30.4 99.6 31.3 101.6M32.9 105Q35.3 107 37.1 107.7','none','#bacbd9',.085)+
 p('M43.1 83.4Q39.2 89.1 36.1 93.6M33.6 104.3Q35.2 106.1 37.8 107.4M34.6 117.1Q31.4 119.1 29.4 119.3','none','#426d95',.16);
const nextGroups={'deepseek-r11-outer-upper':lock('upper',upper,upperPaint),'deepseek-r11-outer-middle':lock('middle',middle,middlePaint)};
const replacements=[];
function paint(text){for(const [name,next] of Object.entries(nextGroups)){const old=component(text,name);replacements.push({component:name,beforeSha256:sha(old.text),afterSha256:sha(next)});text=text.slice(0,old.start)+next+text.slice(old.end);}return text;}
await fs.mkdir(out,{recursive:true});
let previous=[];try{previous=JSON.parse(await fs.readFile(path.join(out,'diff.json'))).files;}catch(error){if(error.code!=='ENOENT')throw error;}
const files=[];
async function edit(relative){const old=await fs.readFile(path.join(frozen,relative)),current=await fs.readFile(path.join(work,relative)),next=paint(old.toString());if(sha(current)!==sha(old)&&sha(current)!==sha(next)&&sha(current)!==previous.find(r=>r.path===relative)?.after)throw new Error('Workspace diverged from adopted R22 '+relative);await fs.writeFile(path.join(work,relative),next);files.push({path:relative,before:sha(old),after:sha(next)});}
await edit('parts/back-hair.svg');await edit('character.svg');for(let n=1;n<=12;n++)await edit(`compatibility/native-body-${n}/parts/back-hair.svg`);
const originalManifest=await fs.readFile(path.join(frozen,'compatibility/manifest.json')),manifest=JSON.parse(originalManifest);manifest.standardLayerHashes['back-hair']=sha(await fs.readFile(path.join(work,'parts/back-hair.svg')));for(const pose of Object.values(manifest.poses))pose.hashes['back-hair']=sha(await fs.readFile(path.join(work,'compatibility',pose.layers['back-hair'])));const manifestText=JSON.stringify(manifest,null,2)+'\n';await fs.writeFile(path.join(work,'compatibility/manifest.json'),manifestText);files.push({path:'compatibility/manifest.json',before:sha(originalManifest),after:sha(manifestText)});
for(const relative of ['02-hair.svg','03-costume.svg','body-under-costume.svg',...Array.from({length:12},(_,i)=>`compatibility/native-body-${i+1}/full-compatible.svg`)]){
 let text=await fs.readFile(path.join(work,relative),'utf8');if(!text.includes('deepseek-r11-outer-upper'))continue;
 const before=sha(text);text=paint(text);await fs.writeFile(path.join(work,relative),text);const stem=relative.slice(0,-4);
 if(!relative.includes('compatibility/'))await sharp(Buffer.from(text)).png().toFile(path.join(work,stem+'.png'));
 await sharp(Buffer.from(text),{density:216}).png().toFile(path.join(work,stem+'-3x.png'));files.push({path:relative,before:previous.find(r=>r.path===relative)?.before??before,after:sha(text),derived:true});
}
const svg=await fs.readFile(path.join(work,'character.svg'));for(const scale of [1,3])await sharp(svg,{density:72*scale}).png().toFile(path.join(work,scale===1?'character.png':'character-3x.png'));
for(const [dir,label] of [[frozen,'R22'],[work,'R23']])await sharp(await fs.readFile(path.join(dir,'character.svg'))).png().toFile(path.join(out,label+'-1x.png'));
await fs.writeFile(path.join(out,'diff.json'),JSON.stringify({baselineInputHash:'e6ca106c11d0f972ae7b3ea7576752ef52151dfff877c4fcb568d61a71982f55',files,replacements,authoredComponents:nextGroups},null,2)+'\n');
console.log(JSON.stringify({files:files.length,work}));

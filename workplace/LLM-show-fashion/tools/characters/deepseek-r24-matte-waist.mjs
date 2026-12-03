import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../..'),root=path.join(repo,'workplace/LLM-show-fashion'),work=path.join(root,'ai-workspace/workspace/deepseek'),frozen=path.join(root,'ai-workspace/runtime/ai/deepseek/v-afb5570926239cc1'),out=path.join(root,'results/R24/deepseek/author');
const sharp=createRequire(path.join(repo,'workplace/LLM-show-classic/tools/.deps/package.json'))('sharp'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const marker='<g data-complete-native-bodice-pressure="standard-and-compatible-navy-waist"';
const p=(d,c,opacity=1)=>`<path d="${d}" fill="${c}" fill-opacity="${opacity}"/>`;
// Own pressure planes for the reference's four-button fitted waist. The old
// complete native satin-body pressure pattern is deliberately replaced here.
const paint=`<g data-component="deepseek-r24-own-matte-corset-pressure">`+
 p('M63.2 85.8C67.2 86.8 73.2 86.8 77.8 85.5C76.9 90.3 78.6 95.5 81 101.8C75.2 103.1 68.1 102.8 62.7 101.3C64 95.9 64.7 90.6 63.2 85.8Z','#334d69',.72)+
 p('M58.2 85.4C59.4 87.8 60.2 89.8 60 92.2C59.9 95.6 58.4 98.8 57.3 100.8L60.9 101.8C62.8 96.3 62.1 90.3 60.5 86.2Z','#263c55',.85)+
 p('M61.7 85.8C63.1 90.7 63 95.9 61.8 100.6L62.9 101.1C64.1 96.4 64.2 90.9 63 86Z','#526c87',.62)+
 p('M79.8 85C79 89.3 81.1 94.6 85 100.6L87 101C83.8 95.5 81.5 90.5 81.6 84.4Z','#1e334c',.87)+
 p('M59.4 88.3C60.3 89.1 61.9 89.6 63.5 89.7C62.1 90.4 60.9 90.6 60 90.1Z','#1f344b')+
 p('M60 90C60.8 90.6 62 90.9 63.3 90.6C62.4 91.3 61 91.1 60 90Z','#526c85',.65)+
 p('M80.4 92.4C79.4 93.9 77.7 94.8 76 95.1C77.6 95.4 79.5 94.9 81.1 94Z','#21394f')+
 p('M80.5 94.1C79.6 94.9 78.4 95.4 77.2 95.5C78.9 96 80.3 95.4 81 94.8Z','#536b82',.63)+
 p('M61 98.6C61.9 99.3 63.3 100 64.8 100.1C63.2 100.4 61.9 100 61 98.6Z','#506983',.6)+
 '</g>';
function block(text,start){let depth=0;for(const m of text.slice(start).matchAll(/<\/?g\b[^>]*>/g)){depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;if(!depth)return {start,end:start+m.index+m[0].length,text:text.slice(start,start+m.index+m[0].length)};}throw new Error('Unclosed waist pressure');}
const replacements=[];
function change(text){let start=text.indexOf(marker);if(start<0)start=text.indexOf('<g data-component="deepseek-r24-own-matte-corset-pressure"');if(start<0)throw new Error('Adopted waist pressure missing');const old=block(text,start);replacements.push({beforeSha256:sha(old.text),afterSha256:sha(paint)});return text.slice(0,start)+paint+text.slice(old.end);}
await fs.mkdir(out,{recursive:true});let prior=[];try{prior=JSON.parse(await fs.readFile(path.join(out,'diff.json'))).files;}catch(e){if(e.code!=='ENOENT')throw e;}
const files=[];
async function edit(relative){const old=await fs.readFile(path.join(frozen,relative)),current=await fs.readFile(path.join(work,relative)),next=change(old.toString());if(sha(current)!==sha(old)&&sha(current)!==sha(next)&&sha(current)!==prior.find(x=>x.path===relative)?.after)throw new Error('Workspace differs from adopted R23 '+relative);await fs.writeFile(path.join(work,relative),next);files.push({path:relative,before:sha(old),after:sha(next)});}
await edit('parts/top.svg');await edit('character.svg');for(let n=1;n<=12;n++)await edit(`compatibility/native-body-${n}/parts/top.svg`);
const previousManifest=await fs.readFile(path.join(frozen,'compatibility/manifest.json')),manifest=JSON.parse(previousManifest);manifest.standardLayerHashes.top=sha(await fs.readFile(path.join(work,'parts/top.svg')));for(const pose of Object.values(manifest.poses))pose.hashes.top=sha(await fs.readFile(path.join(work,'compatibility',pose.layers.top)));const manifestText=JSON.stringify(manifest,null,2)+'\n';await fs.writeFile(path.join(work,'compatibility/manifest.json'),manifestText);files.push({path:'compatibility/manifest.json',before:sha(previousManifest),after:sha(manifestText)});
for(const relative of ['03-costume.svg','body-under-costume.svg',...Array.from({length:12},(_,i)=>`compatibility/native-body-${i+1}/full-compatible.svg`)]){let text=await fs.readFile(path.join(work,relative),'utf8');if(!text.includes(marker)&&!text.includes('deepseek-r24-own-matte-corset-pressure'))continue;const before=sha(text);text=change(text);await fs.writeFile(path.join(work,relative),text);const stem=relative.slice(0,-4);if(!relative.includes('compatibility/'))await sharp(Buffer.from(text)).png().toFile(path.join(work,stem+'.png'));await sharp(Buffer.from(text),{density:216}).png().toFile(path.join(work,stem+'-3x.png'));files.push({path:relative,before:prior.find(x=>x.path===relative)?.before??before,after:sha(text),derived:true});}
const svg=await fs.readFile(path.join(work,'character.svg'));for(const scale of [1,3])await sharp(svg,{density:72*scale}).png().toFile(path.join(work,scale===1?'character.png':'character-3x.png'));
for(const [directory,label]of [[frozen,'R23'],[work,'R24']])await sharp(await fs.readFile(path.join(directory,'character.svg'))).png().toFile(path.join(out,label+'-1x.png'));
await fs.writeFile(path.join(out,'diff.json'),JSON.stringify({baselineInputHash:'afb5570926239cc1b588f8d417b6ae9bbf917ea45eef1ba5ff54caa6074b10b7',files,replacements,authoredWaistPaint:paint},null,2)+'\n');console.log(JSON.stringify({files:files.length,work}));

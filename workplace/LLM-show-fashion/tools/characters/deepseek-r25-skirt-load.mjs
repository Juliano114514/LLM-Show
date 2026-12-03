import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../..'),root=path.join(repo,'workplace/LLM-show-fashion'),work=path.join(root,'ai-workspace/workspace/deepseek'),frozen=path.join(root,'ai-workspace/runtime/ai/deepseek/v-84130f48131bea87'),out=path.join(root,'results/R25/deepseek/author');
const sharp=createRequire(path.join(repo,'workplace/LLM-show-classic/tools/.deps/package.json'))('sharp'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const p=(d,c,opacity=1)=>`<path d="${d}" fill="${c}" fill-opacity="${opacity}"/>`;
const gripPaths=[
 ['M24 115.75447154471544C31 125.75 38.7 127.91 48.8 117.2C40.8 129.4 37.8 138.7 34.1 153.3C30.4 167.8 27.5 177.4 21.8 185.1L15 178.2C21.3 162.4 23.2 137.6 24 115.75447154471544Z','<g data-component="deepseek-r25-grip-main-turn"><defs><linearGradient id="ds-r25-grip-matte-turn" gradientUnits="userSpaceOnUse" x1="22" y1="145" x2="37" y2="149"><stop stop-color="#203951"/><stop offset=".36" stop-color="#375472"/><stop offset=".72" stop-color="#2b4663"/><stop offset="1" stop-color="#1c324b"/></linearGradient></defs>'+p('M24 115.75447154471544C26.1 121.2 29.3 127.4 34.7 128.4C39.4 129 44.6 124.1 48.8 117.2C45 126.7 38.8 134.5 35.4 144.6C31.7 155.4 30 171 22.2 183.9L16.8 179C21.8 166.1 23.6 148.8 25.2 137.5C26.1 129.6 24.3 122.3 24 115.75447154471544Z','url(#ds-r25-grip-matte-turn)')+'</g>'],
 ['M25.2 117.8C30.6 125.9 35.6 129.07 42.1 125.34C35 132.92 32.9 146.9 31.1 157C29.2 165.2 25.3 177.5 22.5 180.8C25.4 166.4 27.7 155.1 28.9 144.5C30.1 133.4 27.1 126.17 25.2 117.8Z',p('M25.2 117.8C28.2 124.2 31.7 129.8 35.5 131.4C33 139.1 31.1 148.8 28.9 158.3C26.9 167.5 24.8 174.9 21.2 179.4C23.2 169 24.8 158.3 25.3 148.5C25.9 135 25.4 125.7 25.2 117.8Z','#4a6481',.55)],
 ['M24 115.85C31.8 128.4 38.2 130.35 44.7 124.32C41.6 130 36.9 132.37 33.5 131.15C29.6 129.79 26.1 122.72 24 115.85Z',p('M24 115.85C27.4 122.2 30.8 125.2 35.9 124.6C40.3 124.1 42.8 120.9 44.7 118.9C42.6 123.1 40.4 127.4 35.6 128.7C30.1 129.4 26.3 123.9 24 115.85Z','#192f49',.88)]
];
const relaxedOld='M55.7 103.8C49.1 119 43.1 136.8 39.7 153.9C36.6 170.8 32.9 184.1 27.7 192.4C35.2 187.1 39.6 172.3 43 154.8C47.2 134.2 49.4 121.4 55.7 103.8Z';
const relaxed=`<g data-component="deepseek-r25-waist-hung-left-return">`+
 p('M55.7 103.8C51.6 115.3 46.1 131.5 43.9 145.6C42.3 157.7 39.1 174.8 34 184.8C32.4 188.1 30.1 190.5 27.7 192.4C33.5 184.1 35.3 171.1 37.5 158.7C40.9 137.8 47.4 117.6 55.7 103.8Z','#233b56')+
 p('M52.3 115.6C48.3 127.1 44.9 139.8 44.4 149.1C44.1 155.8 42.9 162.7 40.7 168.2C41.5 157.5 41.2 152.7 42.9 143.2C45 131.6 48.2 121.9 52.3 115.6Z','#526d87',.65)+
 p('M37.2 176.7C35.8 183.1 33.4 187.7 30.2 190.7C32.5 189.9 35.5 187 36.9 183.4C37.5 181.2 37.6 178.8 37.2 176.7Z','#73869c',.48)+
 '</g>';
const shortReturns=`<g data-component="deepseek-drape-r08-pinch-led-heavy-cloth-returns"><g data-component="deepseek-r25-grip-to-hanging-pressure">`+
 p('M33.8 130.7C32.3 135.3 30.3 138.8 29.7 143.7C28.8 141.3 29.8 137.1 31.3 133.8Z','#142c46',.88)+
 p('M34.7 132.7C34 139.6 31.5 147.2 30 153C30 146.5 30.8 138.4 34.7 132.7Z','#6a819a',.58)+
 p('M41.7 137.9C38.7 145.2 36.3 154.9 34.2 162.8C35.1 152.7 36.8 142.8 41.7 137.9Z','#1b334f',.8)+
 p('M39.4 148.6C38 156.7 36.7 162.2 34.3 166.4C36.1 165.1 37.6 162.5 38.2 159.6C39 155.8 39.3 152.5 39.4 148.6Z','#536f89',.7)+
 p('M28.2 165.4C27.8 171.4 25.8 177 22.9 180.7C25.9 178.7 29 173.1 28.2 165.4Z','#7b8da4',.46)+
 p('M24.2 178.9C27.6 181.5 31.3 183.5 34.8 183.1C32.1 185.3 28.5 183.7 25.3 181.8Z','#182d47',.8)+
 p('M27.5 182.7C30 184.3 32.7 184.6 34.7 183.9C33.1 185.8 29.4 184.9 27.5 182.7Z','#6b8098',.56)+
 '</g></g>';
function group(text,name){const start=text.indexOf(`<g data-component="${name}"`);if(start<0)throw new Error('Missing '+name);let depth=0;for(const m of text.slice(start).matchAll(/<\/?g\b[^>]*>/g)){depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;if(!depth)return {start,end:start+m.index+m[0].length,text:text.slice(start,start+m.index+m[0].length)};}throw new Error('Unclosed '+name);}
const replacements=[];
function replacePath(text,d,next){const where=text.indexOf(`d="${d}"`);if(where<0||text.indexOf(`d="${d}"`,where+1)>=0)throw new Error('Expected one adopted pressure path');const start=text.lastIndexOf('<path',where),end=text.indexOf('/>',where)+2;replacements.push({before:text.slice(start,end),after:next});return text.slice(0,start)+next+text.slice(end);}
function change(text){
 if(text.includes(`d="${relaxedOld}"`))return replacePath(text,relaxedOld,relaxed);
 for(const [d,next]of gripPaths)text=replacePath(text,d,next);
 const old=group(text,'deepseek-drape-r08-pinch-led-heavy-cloth-returns');replacements.push({component:'grip-short-return-group',before:old.text,after:shortReturns});return text.slice(0,old.start)+shortReturns+text.slice(old.end);
}
await fs.mkdir(out,{recursive:true});let prior=[],priorReplacements=[];try{const previous=JSON.parse(await fs.readFile(path.join(out,'diff.json')));prior=previous.files;priorReplacements=previous.replacements;}catch(e){if(e.code!=='ENOENT')throw e;}
const files=[];async function edit(relative){const old=await fs.readFile(path.join(frozen,relative)),current=await fs.readFile(path.join(work,relative)),next=change(old.toString());if(sha(current)!==sha(old)&&sha(current)!==sha(next)&&sha(current)!==prior.find(x=>x.path===relative)?.after)throw new Error('Workspace differs from adopted R24 '+relative);await fs.writeFile(path.join(work,relative),next);files.push({path:relative,before:sha(old),after:sha(next)});}
await edit('parts/bottom.svg');await edit('character.svg');for(let n=1;n<=12;n++)await edit(`compatibility/native-body-${n}/parts/bottom.svg`);
const oldManifest=await fs.readFile(path.join(frozen,'compatibility/manifest.json')),manifest=JSON.parse(oldManifest);manifest.standardLayerHashes.bottom=sha(await fs.readFile(path.join(work,'parts/bottom.svg')));for(const pose of Object.values(manifest.poses))pose.hashes.bottom=sha(await fs.readFile(path.join(work,'compatibility',pose.layers.bottom)));const manifestText=JSON.stringify(manifest,null,2)+'\n';await fs.writeFile(path.join(work,'compatibility/manifest.json'),manifestText);files.push({path:'compatibility/manifest.json',before:sha(oldManifest),after:sha(manifestText)});
for(const relative of ['03-costume.svg','body-under-costume.svg',...Array.from({length:12},(_,i)=>`compatibility/native-body-${i+1}/full-compatible.svg`)]){let text=await fs.readFile(path.join(work,relative),'utf8'),before=sha(text);if(text.includes('deepseek-r25-')){
  const original=await fs.readFile(path.join(work,relative.includes('compatibility/')?relative.replace('full-compatible.svg','parts/bottom.svg'):'parts/bottom.svg'),'utf8');
  // A finished preview already matches this pass; new art edits require a new run from its retained source.
  if(!original.includes('deepseek-r25-'))throw new Error('Preview/source mismatch');
  for(const row of priorReplacements){const replacement=replacements.find(next=>next.before===row.before);if(replacement&&text.includes(row.after))text=text.replaceAll(row.after,replacement.after);}
  await fs.writeFile(path.join(work,relative),text);
 }else{text=change(text);await fs.writeFile(path.join(work,relative),text);}
 const stem=relative.slice(0,-4);if(!relative.includes('compatibility/'))await sharp(Buffer.from(text)).png().toFile(path.join(work,stem+'.png'));await sharp(Buffer.from(text),{density:216}).png().toFile(path.join(work,stem+'-3x.png'));files.push({path:relative,before:prior.find(x=>x.path===relative)?.before??before,after:sha(text),derived:true});}
const svg=await fs.readFile(path.join(work,'character.svg'));for(const scale of [1,3])await sharp(svg,{density:scale*72}).png().toFile(path.join(work,scale===1?'character.png':'character-3x.png'));
for(const [dir,label]of [[frozen,'R24'],[work,'R25']])await sharp(await fs.readFile(path.join(dir,'character.svg'))).png().toFile(path.join(out,label+'-1x.png'));
await fs.writeFile(path.join(out,'diff.json'),JSON.stringify({baselineInputHash:'84130f48131bea871811c3cba4bbbddd8320e55aa91b29a74a91ef8869730577',files,replacements},null,2)+'\n');console.log(JSON.stringify({files:files.length,work}));

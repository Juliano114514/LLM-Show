import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {characters} from '../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),repo=path.dirname(root),out=path.join(root,'ai-workspace/workspace');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const {samples}=JSON.parse(await fs.readFile(path.join(out,'reference-20/manifest.json'),'utf8'));
const caption=(text,w=280)=>Buffer.from(`<svg width="${w}" height="40"><text x="${w/2}" y="17" text-anchor="middle" font-family="Arial" font-size="12">${text.replaceAll('&','&amp;')}</text></svg>`);
const render=file=>sharp(file,{density:144}).resize(280,452).png().toBuffer();
for(let page=0;page<4;page++){
 const cells=[];
 for(let j=0;j<5;j++){
  const s=samples[page*5+j],left=j*300+10;
  cells.push({input:caption(`${s.number}. ${s.id} / RAW`),left,top:5},{input:await render(path.join(out,'reference-20',s.raw)),left,top:40},{input:caption('LOCAL ASSEMBLY / '+s.coverage.toUpperCase()),left,top:510},{input:await render(path.join(out,'reference-20',s.assembly)),left,top:550});
 }
 await sharp({create:{width:1500,height:1020,channels:4,background:'#eeebf2'}}).composite(cells).png().toFile(path.join(out,'reference-20',`page-${page+1}.png`));
}
const selected=process.argv.slice(2);
for(const c of characters.filter(c=>!selected.length||selected.includes(c.id))){
 const dir=path.join(out,c.id);
 try{await fs.access(path.join(dir,'mannequin.svg'));}catch{continue;}
 const mannequin=await render(path.join(dir,'mannequin.svg')),final=await render(path.join(dir,'character.svg'));
 for(let page=0;page<4;page++){
  const cells=[];
  for(let j=0;j<5;j++){
   const s=samples[page*5+j],left=j*300+10;
   cells.push({input:caption(`${s.number}. ${s.id}`),left,top:5},{input:await render(path.join(out,'reference-20',s.assembly)),left,top:42});
  }
  cells.push({input:caption(c.name+' / MANNEQUIN'),left:1510,top:5},{input:mannequin,left:1510,top:42},{input:caption(c.name+' / COSTUME'),left:1810,top:5},{input:final,left:1810,top:42});
  await sharp({create:{width:2100,height:515,channels:4,background:'#eeebf2'}}).composite(cells).png().toFile(path.join(dir,`versus-20-${page+1}.png`));
 }
 console.log(c.id+' / 20 source comparisons rendered');
}

import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {readBase,namespace,strip,wrap} from '../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),repo=path.dirname(root),out=path.join(root,'ai-workspace/workspace/research/native-recovered');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp'),base=await readBase(repo);
const originalHead=['402','450','451','465','469','473','482'].map(key=>base[key]).join(''),items=[];
for(let item=1000501;item<=1000506;item++){
  const id=item+'-406',raw=await fs.readFile(path.join(out,'extracted',id+'.swf/frames/1.svg'),'utf8');
  const svg=wrap(base['436']+namespace(strip(raw),id)+base['448']+originalHead);
  await fs.writeFile(path.join(out,id+'-assembled.svg'),svg);
  const input=await sharp(Buffer.from(svg),{density:216}).png().toBuffer();
  await fs.writeFile(path.join(out,id+'-assembled-3x.png'),input);
  const label=Buffer.from(`<svg width="420" height="32"><text x="210" y="22" text-anchor="middle" font-size="15">NATIVE FEMALE / ${id}</text></svg>`);
  items.push({input:leftImage(input),left:(item-1000501)*420,top:42},{input:label,left:(item-1000501)*420,top:5});
}
function leftImage(input){return input;}
await sharp({create:{width:2520,height:730,channels:4,background:'#eeebf2'}}).composite(items).png().toFile(path.join(out,'six-native-poses.png'));
console.log('Six official female leg-pose SWFs assembled and rendered');

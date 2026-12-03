import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {wrap,strip} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),repo=path.dirname(root),base=path.join(root,'ai-workspace/workspace/gemini');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const file=path.join(repo,'../qq-show-fashion/fashion/extracted/1043302-421.swf/frames/1.svg'),bytes=await fs.readFile(file);
await sharp(bytes,{density:576}).extract({left:61*8,top:150*8,width:43*8,height:32*8}).png().toFile(path.join(base,'round6-native-fur-body-8x.png'));
const data=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/workspace/mix-catalog/placed-paths.json')))['1043302-421'];
const indices=[185,215,218,242,245,248,250,254,260,272,279,282,287,295,299,303,306,311,319,327,331],cells=[];
for(const [i,index] of indices.entries()){
 const v=data.paths[index],b=v.controlBounds,cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2;
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="180"><text x="80" y="20" text-anchor="middle" font-size="12">native closed fur ${index}</text><g transform="translate(80 100) scale(10) translate(${-cx} ${-cy})"><g transform="matrix(${v.matrix.join(' ')})">${v.markup}</g></g></svg>`;
 cells.push({input:await sharp(Buffer.from(svg)).png().toBuffer(),left:i%7*160,top:Math.floor(i/7)*180});
}
await sharp({create:{width:1120,height:540,channels:4,background:'#eeebf2'}}).composite(cells).png().toFile(path.join(base,'round6-native-closed-clumps.png'));
if(process.argv.includes('--after')){
 const baseline=JSON.parse(await fs.readFile(path.join(base,'ROUND6_PROTECTED_R38.json'))),old=await fs.readFile(path.resolve(repo,baseline.mutableFiles.back.frozenPath)),current=await fs.readFile(path.join(base,'parts/back.svg'));
 const parts=[await sharp(bytes,{density:432}).extract({left:61*6,top:150*6,width:43*6,height:32*6}).png().toBuffer()];
 for(const value of [old,current])parts.push(await sharp(Buffer.from(wrap(strip(value.toString()))),{density:432}).extract({left:27*6,top:111*6,width:62*6,height:84*6}).png().toBuffer());
 const names=['Actual native fur mother / direct6x','Frozen R38 tail / direct6x','New unscored tail / direct6x'],trip=[];
 for(let i=0;i<3;i++)trip.push({input:parts[i],left:i*400+(i?14:71),top:i?40:180},{input:Buffer.from(`<svg width="400" height="30"><text x="200" y="22" text-anchor="middle" font-family="Arial" font-size="13">${names[i]}</text></svg>`),left:i*400,top:0});
 await sharp({create:{width:1200,height:560,channels:4,background:'#eeebf2'}}).composite(trip).png().toFile(path.join(base,'round6-source-old-new-6x.png'));
}
console.log('Actual1043302 fur body and21 complete native branched colour planes rendered for source study');

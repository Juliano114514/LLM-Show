// Source audit only: labelled crops expose the old y145 partition boundary.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {sharp} from './pixel-svg.mjs';
import {escapeXml} from './classic-remake-kit.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const review=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/runtime/assets-classic/native-review.json'),'utf8'));
const entries=review.items.filter(item=>item.slot==='bottom');
const output=path.join(root,'ai-workspace/previews/classic/remake/native-lower-audit');
await fs.mkdir(output,{recursive:true});
const cells=[];const width=395,height=500;
for(const [index,entry]of entries.entries()){
  const crop=await sharp(path.resolve(root,'..',entry.originalSources[0])).extract({left:30,top:115,width:95,height:111}).resize(380,444,{kernel:'nearest'}).png().toBuffer();
  const label=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><g font-family="Microsoft YaHei,sans-serif" font-size="14" fill="#44394c"><text x="6" y="18">${index+1} ${escapeXml(entry.name)}</text><text x="6" y="39">original crop x30,y115; red line y145</text></g><path d="M0 165H380" stroke="#e4546f" stroke-width="1" stroke-dasharray="3 3"/></svg>`);
  const tile=await sharp({create:{width,height,channels:4,background:'#eeeaf3'}}).composite([{input:crop,left:5,top:45},{input:label}]).png().toBuffer();
  await fs.writeFile(path.join(output,`${String(index+1).padStart(2,'0')}.png`),tile);
  cells.push({input:tile,left:(index%5)*width,top:Math.floor(index/5)*height});
}
await sharp({create:{width:width*5,height:height*Math.ceil(entries.length/5),channels:4,background:'#eeeaf3'}}).composite(cells).png().toFile(path.join(output,'all.png'));
await fs.writeFile(path.join(output,'sources.json'),JSON.stringify({purpose:'Source-only segmentation audit, not a React acceptance screenshot',poolHash:review.poolHash,crop:[30,115,95,111],entries:entries.map(item=>({id:item.id,name:item.name,sources:item.originalSources,artworkHash:item.artworkHash}))},null,2));
console.log(output);

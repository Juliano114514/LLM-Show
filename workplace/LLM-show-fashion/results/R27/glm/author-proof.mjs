import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../../',import.meta.url)),out=path.dirname(fileURLToPath(import.meta.url)),w=path.join(root,'ai-workspace/workspace/glm');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');sharp.cache(false);
const m=JSON.parse(await fs.readFile(path.join(w,'compatibility/manifest.json'))),panels=[];
for(const [i,id] of Object.keys(m.poses).entries()){
 const left=(i%4)*432,top=Math.floor(i/4)*438;
 for(const [j,dir] of [path.join(out,'before'),w].entries())panels.push({input:await sharp(path.join(dir,'compatibility',id,'full-compatible.svg'),{density:288}).extract({left:43*4,top:90*4,width:54*4,height:104*4}).flatten({background:'#eeeaf2'}).png().toBuffer(),left:left+j*216,top:top+22});
 panels.push({input:Buffer.from(`<svg width="430" height="20"><text x="6" y="15" fill="#403748" font-family="Arial" font-size="12">${id} / R26 | R27 / vector 4x</text></svg>`),left,top});
}
await sharp({create:{width:1728,height:1314,channels:4,background:'#eeeaf2'}}).composite(panels).png().toFile(path.join(out,'twelve-poses-waist-before-after-4x.png'));
const refs=['standard.jpg','a-pose.png','drawing-study/01-hair.png','drawing-study/02-garment-parts.png','drawing-study/03-dressing-sequence.png','drawing-study/04-accessories.png','fashion-design/README.md','fashion-design/garments.md','fashion-design/accessories.md','fashion-design/face-hair.md'];
const paths=refs.map(f=>path.resolve(root,'../../ai-reference/glm',f)).concat(['regional-seed.json','native-calibration.png','native-accessories.png'].map(f=>path.join(root,'results/R27/scoring',f)));
const ledger=[];for(const file of paths){const b=await fs.readFile(file);ledger.push({file:path.relative(path.resolve(root,'../..'),file).replaceAll('\\','/'),sha256:crypto.createHash('sha256').update(b).digest('hex')});}
await fs.writeFile(path.join(out,'reference-ledger.json'),JSON.stringify(ledger,null,2)+'\n');
console.log(JSON.stringify({compatible4x:12,referenceFiles:ledger.length}));

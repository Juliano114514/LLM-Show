import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { order, strip, wrap } from '../fashion-character.mjs';
const require = createRequire(import.meta.url);
const sharp = require('../../../LLM-show-classic/tools/.deps/node_modules/sharp');
const root = path.resolve(import.meta.dirname, '../..');
const source = path.join(root, 'ai-workspace/workspace/minimax/r06-standard');
const out = path.join(root, 'results/R21/minimax/author');
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const baseline = JSON.parse(await fs.readFile(path.join(root, 'results/R20/iteration-baseline.json'), 'utf8')).characters.minimax;
await fs.mkdir(out, {recursive:true});
const before = await fs.readFile(path.join(source, 'character.svg'));
if (sha(before) !== baseline.artwork.character.sha256) throw new Error('MiniMax source is not retained R20');
const beforeFiles = Object.fromEntries(await Promise.all(baseline.partFiles.map(async f => [f.path,sha(await fs.readFile(path.join(source,f.path)))])));
for (const f of baseline.partFiles) if (beforeFiles[f.path] !== f.sha256) throw new Error('R20 source mismatch: '+f.path);
const topPath = path.join(source, 'parts/top.svg');
let top = await fs.readFile(topPath, 'utf8');
const old = /<g data-component="r21-bearing-double-cuff"[^>]*>[\s\S]*?<\/g>/;
if (!old.test(top)) throw new Error('Missing retained bearing cuff');
const cuff = `<g data-component="r21-bearing-double-cuff" data-revision="r21-cuff-layer-structure" transform="translate(115.5 65.4) rotate(-42) scale(-1 1)">
<!-- x-positive enters the raised sleeve, x-negative meets the unchanged wrist. -->
<path fill="#bba297" stroke="#9e8176" stroke-width=".23" d="M.8 -4.82C2.02 -5.16 3.44 -4.77 4.35 -3.95C4.76 -1.9 4.84 .25 4.29 2.5C3.26 3.74 1.84 4.1 .42 3.64L.13 .5Z"/>
<!-- The coat's cream folded face rolls back onto its sleeve. -->
<path fill="#ede0d5" stroke="#aa8c80" stroke-width=".2" d="M.33 -4.63C1.48 -4.98 3.23 -4.46 4.12 -3.68C3.57 -1.87 3.61 .59 4.05 2.49C2.96 3.31 1.44 3.69 .17 3.22C-.39 1.36 -.51 -2.63 .33 -4.63Z"/>
<path fill="#fff2e5" d="M.61 -4.14C1.52 -4.39 2.8 -4.03 3.62 -3.47L3.4 -2.69C2.66 -3.27 1.51 -3.56 .4 -3.41Z"/>
<path fill="#d0b5a4" d="M2.99 -3.84C3.6 -1.6 3.46 .73 3.11 2.9L4.05 2.49C3.61 .59 3.57 -1.87 4.12 -3.68Z"/>
<path fill="#c4a394" d="M.22 1.81Q1.92 2.74 3.92 2.06L4.05 2.49C2.92 3.42 1.43 3.65 .17 3.22Z"/>
<!-- A narrow pink facing returns inside the cuff rather than forming a second bracelet. -->
<path fill="#c67f89" stroke="#a3636d" stroke-width=".19" d="M.36 -4.42C-.28 -4.72 -.91 -4.57 -1.16 -3.98C-1.69 -2.03 -1.64 .86 -.92 2.72C-.47 3.29 .07 3.52 .63 3.25C-.18 1.23 -.25 -2.09 .36 -4.42Z"/>
<path fill="#e3a5ad" d="M-.07 -4.11L-.67 -3.94C-1.14 -2.15 -1.09 .29 -.6 1.93L.01 2.24C-.43 .24 -.52 -2.12 -.07 -4.11Z"/>
<path fill="#905660" d="M-.77 1.73Q-.2 2.4 .46 2.46L.63 3.25C.07 3.52 -.47 3.29 -.92 2.72Z"/>
<!-- The lighter shirt cuff projects toward the hand, with a compressed underside. -->
<path fill="#f3e9df" stroke="#ac8e80" stroke-width=".21" d="M-3.29 -3.51C-2.53 -3.96 -1.22 -4.05 -.48 -3.6C-.88 -1.8 -.79 .12 -.27 1.89C-1.11 2.57 -2.21 2.61 -3.13 1.99C-3.56 .61 -3.72 -1.83 -3.29 -3.51Z"/>
<path fill="#fff7eb" d="M-3.12 -3.28C-2.44 -3.59 -1.66 -3.67 -1 -3.41L-1.09 -2.71C-1.68 -2.94 -2.38 -2.91 -3.21 -2.6Z"/>
<path fill="#cbb0a1" d="M-1.15 -3.78L-.48 -3.6C-.88 -1.8 -.79 .12 -.27 1.89L-.99 2.24C-1.57 .49 -1.68 -1.92 -1.15 -3.78Z"/>
<path fill="#aa8c7c" d="M-3.26 1.22Q-2.24 1.94 -.65 1.43L-.27 1.89C-1.11 2.57 -2.21 2.61 -3.13 1.99Z"/>
<path fill="none" stroke="#ad8d7e" stroke-width=".12" stroke-dasharray=".32 .29" d="M-2.93 -2.91C-3.09 -1.27 -3.05 .12 -2.78 1.33M.79 -3.73Q2.17 -3.85 3.18 -3.06"/>
<ellipse cx="1.09" cy=".43" rx=".44" ry=".51" fill="#ae8b78"/>
<ellipse cx=".99" cy=".31" rx=".29" ry=".34" fill="#e6d3bd"/>
<path fill="none" stroke="#8e705f" stroke-width=".12" d="M.92 .23L1.07 .4"/>
</g>`;
top = top.replace(old, cuff);
await fs.writeFile(topPath, top);
const parts = Object.fromEntries(await Promise.all(order.map(async k => [k,await fs.readFile(path.join(source,'parts',k+'.svg'),'utf8')])));
const after = wrap(order.map(k=>strip(parts[k])).join(''));
await fs.writeFile(path.join(source,'character.svg'), after);
await fs.writeFile(path.join(out,'before-character.svg'), before);
await fs.writeFile(path.join(out,'after-character.svg'), after);
for (const [name,svg] of [['before',before],['after',Buffer.from(after)]]) {
  await sharp(svg).flatten({background:'#faf9f7'}).png().toFile(path.join(out,name+'-1x.png'));
  const raster=await sharp(svg,{density:864}).png().toBuffer();
  await sharp(raster).extract({left:103*12,top:53*12,width:24*12,height:27*12}).flatten({background:'#faf9f7'}).png().toFile(path.join(out,name+'-cuff-12x.png'));
  await sharp(svg,{density:432}).extract({left:0,top:44*6,width:140*6,height:57*6}).flatten({background:'#faf9f7'}).png().toFile(path.join(out,name+'-sleeves-6x.png'));
}
const afterFiles=Object.fromEntries(await Promise.all(baseline.partFiles.map(async f=>[f.path,sha(await fs.readFile(path.join(source,f.path)))])));
const changed=Object.keys(beforeFiles).filter(f=>beforeFiles[f]!==afterFiles[f]);
const report={round:'R21',role:'minimax',baselineInputHash:baseline.inputHash,beforeCharacterHash:sha(before),afterCharacterHash:sha(after),changedPartFiles:changed,unchangedPartFiles:Object.keys(beforeFiles).length-changed.length,compatiblePoseCount:12,compatibilityChanged:changed.filter(f=>f.startsWith('compatibility/')),standardAnatomyChanged:changed.filter(f=>f.startsWith('anatomy-parts/')),mannequinHash:sha(await fs.readFile(path.join(source,'mannequin.svg'))),mannequinMatchesR20:sha(await fs.readFile(path.join(source,'mannequin.svg')))===baseline.artwork.mannequin.sha256};
await fs.writeFile(path.join(out,'verification.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report));

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';

// R21 local sleeve refinement. Replay only against the retained R20 artwork,
// never against the older root workspace or a newly generated mannequin.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const source = path.join(root, 'ai-workspace/runtime/ai/llama/v-ed7264c775b881f5');
const workspace = path.join(root, 'ai-workspace/workspace/llama/r06-standard');
const output = path.join(root, 'results/R21/llama/author');
const sharp = createRequire(path.join(root, '../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const old = await fs.readFile(path.join(source, 'parts/top.svg'), 'utf8');
const anchor = '<defs><linearGradient id="top-llama-part-top-llama-raised-cuff-paint"';
if (old.split(anchor).length !== 2) throw new Error('Retained cuff anchor changed');

// The sleeve gathers towards the underside of the unchanged wrist opening.
// Two unequal folds leave a broad soft plane between them; the upper short
// return is recessed while the lower tongue fades towards the elbow.
const gathers = `<g data-component="r21-llama-wrist-gathers">
<defs><linearGradient id="r21-llama-wrist-pull" gradientUnits="userSpaceOnUse" x1="48.3" y1="49.4" x2="41.4" y2="56.9"><stop stop-color="#aa8f79" stop-opacity=".71"/><stop offset=".43" stop-color="#c0a58d" stop-opacity=".53"/><stop offset="1" stop-color="#dcc4aa" stop-opacity="0"/></linearGradient><linearGradient id="r21-llama-wrist-soft-return" gradientUnits="userSpaceOnUse" x1="46.2" y1="49.4" x2="40.4" y2="52.7"><stop stop-color="#b79c84" stop-opacity=".62"/><stop offset="1" stop-color="#d5bea6" stop-opacity="0"/></linearGradient></defs>
<path d="M48.93 48.93C47.63 50.18 47.08 51.12 46.2 52.31C44.91 54.02 43.29 55.42 40.97 57.46C42.26 55.13 43.45 53.69 44.59 52.09C45.59 50.71 46.73 49.3 48.17 48.51Z" fill="url(#r21-llama-wrist-pull)"/>
<path d="M46.98 47.55Q45.91 49.23 44.62 49.81Q42.74 50.82 40.12 53.22Q41.88 50.21 43.71 49.31Q45.59 48.54 46.98 47.55Z" fill="url(#r21-llama-wrist-soft-return)"/>
<path d="M48.02 50.5Q46.76 52.83 44.8 54.33Q46.72 51.61 47.14 50.39Z" fill="#fff3e1" opacity=".66"/>
<path d="M45.97 49.33Q44.68 50.14 43.65 51.31" fill="none" stroke="#f7e7d2" stroke-width=".22" stroke-linecap="round" opacity=".72"/>
</g>`;
const next = old.replace(anchor, gathers + anchor);
const current = await fs.readFile(path.join(workspace, 'parts/top.svg'), 'utf8');
if (current !== old && current !== next) throw new Error('Unexpected local top edits; refusing overwrite');
const preserved = {};
for (const entry of ['mannequin.svg', 'anatomy-parts', 'adapters', 'compatibility', 'parts']) {
  async function walk(relative) {
    const abs = path.join(workspace, relative), stat = await fs.stat(abs);
    if (stat.isDirectory()) for (const name of await fs.readdir(abs)) await walk(path.join(relative, name));
    else if (relative !== path.join('parts', 'top.svg')) preserved[relative.replaceAll('\\', '/')] = sha(await fs.readFile(abs));
  }
  await walk(entry);
}
await fs.mkdir(output, {recursive:true});
await fs.writeFile(path.join(workspace, 'parts/top.svg'), next);
const assembled = spawnSync(process.execPath, ['tools/remake/assemble-standard-layers.mjs', 'llama', '--outfit-only'], {cwd:root, encoding:'utf8'});
if (assembled.status !== 0) throw new Error(assembled.stderr || assembled.stdout);
for (const [relative, hash] of Object.entries(preserved)) if (sha(await fs.readFile(path.join(workspace, relative))) !== hash) throw new Error('Unexpected change: '+relative);
const before = await fs.readFile(path.join(source, 'character.svg'));
const after = await fs.readFile(path.join(workspace, 'character.svg'));
for (const [name, bytes] of [['before',before],['after',after]]) {
  await sharp(bytes).png().toFile(path.join(output, name+'-1x.png'));
  await sharp(bytes,{density:432}).extract({left:25*6,top:35*6,width:40*6,height:45*6}).png().toFile(path.join(output,name+'-wrist-elbow-6x.png'));
  await sharp(bytes,{density:432}).extract({left:39*6,top:39*6,width:19*6,height:22*6}).png().toFile(path.join(output,name+'-wrist-6x.png'));
}
await sharp(Buffer.from(next),{density:432}).extract({left:25*6,top:35*6,width:40*6,height:45*6}).png().toFile(path.join(output,'top-isolated-6x.png'));
const manifest = JSON.parse(await fs.readFile(path.join(workspace,'compatibility/manifest.json'),'utf8'));
for (const [relative, hash] of Object.entries(preserved)) if (sha(await fs.readFile(path.join(source,relative))) !== hash) throw new Error('Retained R20 differs: '+relative);
const comparison=[];
for (let i=0;i<2;i++) {
  const name=i?'after':'before';
  comparison.push({input:await sharp(path.join(output,name+'-1x.png')).flatten({background:'#f7f3ea'}).toBuffer(),left:i*260+50,top:35});
  comparison.push({input:await sharp(path.join(output,name+'-wrist-elbow-6x.png')).flatten({background:'#f7f3ea'}).toBuffer(),left:i*260+10,top:300});
}
comparison.push({input:Buffer.from('<svg width="520" height="35"><text x="85" y="22" font-size="15" fill="#564c40">R20 / 1x</text><text x="345" y="22" font-size="15" fill="#564c40">R21 / 1x</text></svg>'),left:0,top:0});
await sharp({create:{width:520,height:580,channels:4,background:'#f7f3ea'}}).composite(comparison).png().toFile(path.join(output,'comparison-1x-6x.png'));
const referenceRawSha256={};
for (const id of ['1001072-442','1043298-421','1023352-421']) referenceRawSha256[id]=sha(await fs.readFile(path.join(root,'../../qq-show-fashion/fashion/raw',id+'.swf')));
await fs.writeFile(path.join(output,'evidence.json'),JSON.stringify({round:'R21',character:'llama',sourceArtifact:'/ai/llama/v-ed7264c775b881f5/character.svg',beforeSha256:sha(before),afterSha256:sha(after),changedLayers:['parts/top.svg'],preservedFileCount:Object.keys(preserved).length,preservedHashes:preserved,retainedR20Comparison:{matched:Object.keys(preserved).length,mismatch:[]},referenceRawSha256,targetGeometryHashes:Object.fromEntries(Object.entries(manifest.poses).map(([k,v])=>[k,v.targetGeometryHash])),scope:'Standard raised cuff gathering only; no anatomy, palm, face, hair, ears, native target or compatibility edit; no scores.'},null,2)+'\n');
console.log(JSON.stringify({character:'llama',changedLayer:'parts/top.svg',before:sha(before),after:sha(after),preserved:Object.keys(preserved).length,poses:Object.keys(manifest.poses).length}));

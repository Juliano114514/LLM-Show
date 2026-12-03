import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const root=fileURLToPath(new URL('../../..',import.meta.url)),w=path.join(root,'ai-workspace/workspace/glm'),out=path.join(root,'results/R26/glm');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');sharp.cache(false);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const svg=await fs.readFile(path.join(w,'character.svg')),png=await fs.readFile(path.join(w,'character-3x.png'));
const blank=(width,height,color)=>Buffer.from(`<svg width="${width}" height="${height}"><path d="M0 0H${width}V${height}H0Z" fill="${color}"/></svg>`);
await sharp(svg,{density:432}).extract({left:18*6,top:9*6,width:110*6,height:88*6}).png().toFile(path.join(w,'head-6x.png'));
const dark=await fs.readFile(path.join(w,'light-dark.png'));await sharp(dark).composite([{input:blank(420,678,'#eeebf2'),left:0,top:30},{input:blank(420,678,'#252334'),left:420,top:30},{input:png,left:0,top:30},{input:png,left:420,top:30}]).png().toFile(path.join(w,'light-dark.png'));
const comparison=await fs.readFile(path.join(w,'comparison.png')),meta=await sharp(comparison).metadata();await sharp(comparison).composite([{input:blank(420,678,'#eeeaf2'),left:meta.width-420,top:42},{input:png,left:meta.width-420,top:42}]).png().toFile(path.join(w,'comparison.png'));
const m=JSON.parse(await fs.readFile(path.join(w,'compatibility/manifest.json'))),sheet=await fs.readFile(path.join(w,'compatibility/twelve-interfaces.png')),panels=[];
for(const [i,id] of Object.keys(m.poses).entries()){const left=(i%4)*600+300,top=Math.floor(i/4)*520+40;panels.push({input:blank(280,452,'#f0ebf4'),left,top});panels.push({input:await sharp(path.join(w,'compatibility',id,'top-book-interface.svg'),{density:144}).png().toBuffer(),left,top});}
await sharp(sheet).composite(panels).png().toFile(path.join(w,'compatibility/twelve-interfaces.png'));
const analysis=JSON.parse(await fs.readFile(path.join(w,'analysis.json')));analysis.sha256=m.standardSha256;await fs.writeFile(path.join(w,'analysis.json'),JSON.stringify(analysis,null,2)+'\n');
for(const name of ['glm-r26-garments.mjs','glm-r26-verify.mjs','glm-r26-preview-sync.mjs'])m.codeHashes[name]=sha(await fs.readFile(path.join(root,'tools/remake/characters',name)));
await fs.writeFile(path.join(w,'compatibility/manifest.json'),JSON.stringify(m,null,2)+'\n');
async function collect(dir=w,rel=''){let rows=[];for(const e of await fs.readdir(dir,{withFileTypes:true})){const r=rel+e.name;if(e.isDirectory()){if(rel||['parts','compatibility','anatomy-parts'].includes(e.name))rows.push(...await collect(path.join(dir,e.name),r+'/'));}else{const b=await fs.readFile(path.join(dir,e.name));rows.push({path:r,sha256:sha(b),bytes:b.length});}}return rows;}
const baseline=JSON.parse(await fs.readFile(path.join(out,'baseline.json'))),before=new Map(baseline.files.map(r=>[r.path,r.sha256]));
const verification=JSON.parse(await fs.readFile(path.join(out,'verification.json')));verification.changed=(await collect()).filter(r=>before.get(r.path)!==r.sha256);verification.finalScriptHashes=m.codeHashes;verification.previewSync=['head-6x.png','light-dark.png','comparison.png','compatibility/twelve-interfaces.png'];await fs.writeFile(path.join(out,'verification.json'),JSON.stringify(verification,null,2)+'\n');
console.log(JSON.stringify({previewSync:verification.previewSync,analysisSha256:analysis.sha256,changedFiles:verification.changed.length}));

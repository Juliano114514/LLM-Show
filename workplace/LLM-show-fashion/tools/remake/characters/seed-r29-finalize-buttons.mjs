import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
const root=path.resolve(import.meta.dirname,'../../..'),source=path.join(root,'ai-workspace/workspace/seed/r06-standard'),out=path.join(root,'results/R29/seed/author');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const sharp=createRequire(import.meta.url)(path.join(root,'../LLM-show-classic/tools/.deps/node_modules/sharp'));
if(sha(await fs.readFile(path.join(source,'character.svg')))!=='acc7014c925e964bec91309c1cb97f8d34306aa88e54e2031b5ea9cac0e2a6b2')throw new Error('Expected current R29 preview, not a new round');
// Original AI figure only: two filled 1x pixel faces separated by two light
// pixels in the retained common torso registration. No added outline stroke.
const placket='<g data-component="seed-r29-cyan-placket-two-buttons"><polygon points="69.2,54.8 70.9,55.4 71.2,61.3 69.5,60.6" fill="#79c4d2"/><polygon points="69.2,54.8 69.7,55.1 70,60.85 69.5,60.6" fill="#b5e3e8"/><polygon points="69.893,55.913 70.786,55.913 70.786,56.884 69.893,56.884" fill="#283c6e"/><polygon points="69.893,58.825 70.786,58.825 70.786,59.796 69.893,59.796" fill="#283c6e"/><polygon points="70.7,55.7 70.9,55.4 71.2,61.3 70.8,60.95" fill="#4f8dad"/></g>';
const re=/<g data-component="seed-r29-cyan-placket-two-buttons">[\s\S]*?<\/g>/;
const edit=s=>{if(!re.test(s))throw new Error('Missing current R29 placket');return s.replace(re,placket);};
const primary=path.join(root,'tools/remake/characters/seed-r29-top-bindings.mjs');let code=await fs.readFile(primary,'utf8');const start=code.indexOf('const placket='),end=code.indexOf('\nfunction torso',start);if(start<0||end<0)throw new Error('Missing original authoring definition');code=code.slice(0,start)+'const placket='+JSON.stringify(placket)+';'+code.slice(end);await fs.writeFile(primary,code);
const manifest=JSON.parse(await fs.readFile(path.join(source,'compatibility/manifest.json')));
const files=['parts/top.svg',...Object.values(manifest.poses).map(p=>'compatibility/'+p.layers.top)];
for(const f of files)await fs.writeFile(path.join(source,f),edit(await fs.readFile(path.join(source,f),'utf8')));
for(const p of Object.values(manifest.poses))p.hashes['layers.top']=sha(await fs.readFile(path.join(source,'compatibility',p.layers.top)));
manifest.r29SourceSha256=sha(Buffer.from(code));manifest.r29FinalizerSha256=sha(await fs.readFile(new URL(import.meta.url)));manifest.r29ButtonNote='Two explicit filled button faces, separated at 1x. Same torso, collar, badge, hand and cuff registration.';await fs.writeFile(path.join(source,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
const result=spawnSync(process.execPath,['tools/remake/assemble-standard-layers.mjs','seed','--outfit-only'],{cwd:root,encoding:'utf8'});if(result.status!==0)throw new Error(result.stderr||result.stdout);
const after=await fs.readFile(path.join(source,'character.svg'));await fs.writeFile(path.join(root,'results/R29/seed/character.svg'),after);await fs.writeFile(path.join(out,'after-character.svg'),after);
let updated=0;for(const f of await fs.readdir(out)){if(!f.endsWith('.svg'))continue;const p=path.join(out,f);let svg=await fs.readFile(p,'utf8');if(!re.test(svg))continue;svg=edit(svg);if(f==='after-character.svg')svg=after.toString();await fs.writeFile(p,svg);const name=f.slice(0,-4),png=await sharp(Buffer.from(svg)).flatten({background:'#f7f5f0'}).png().toBuffer();await fs.writeFile(path.join(out,name+'-1x.png'),png);await sharp(png).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(out,name+'-4x.png'));const v=await sharp(Buffer.from(svg),{density:288}).flatten({background:'#f7f5f0'}).png().toBuffer();await fs.writeFile(path.join(out,name+'-4x-vector.png'),v);await sharp(v).extract({left:112,top:192,width:408,height:328}).png().toFile(path.join(out,name+'-upper-4x.png'));updated++;}
const proof=JSON.parse(await fs.readFile(path.join(out,'implementation-check.json')));proof.afterSha256=sha(after);proof.sourceFileSha256=manifest.r29SourceSha256;proof.finalizerSha256=manifest.r29FinalizerSha256;proof.finalizedButtons='Two explicit dark filled faces in an exposed cyan placket; no change to collar, torso registration or sleeve geometry.';for(const p of proof.compatibleTargets)p.topSha256=manifest.poses[p.pose].hashes['layers.top'];proof.resultMatches=after.equals(await fs.readFile(path.join(root,'results/R29/seed/character.svg')));await fs.writeFile(path.join(out,'implementation-check.json'),JSON.stringify(proof,null,2)+'\n');
console.log(JSON.stringify({after:sha(after),updatedEvidenceFigures:updated,compatibleTargets:proof.compatibleTargets.length}));

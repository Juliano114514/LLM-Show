// R24 Claude-local right sleeve elbow compression; no shared or prior-round writes.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {assertSvgPathCommands} from '../svg-path-commands.mjs';
import {validateCompatibilityManifest} from '../pose-contracts.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const work=path.join(root,'ai-workspace/workspace/claude'),out=path.join(root,'results/R24/claude/author');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),read=f=>fs.readFile(f,'utf8');
const rel=f=>path.relative(work,f).replaceAll('\\','/');
await fs.mkdir(out,{recursive:true});
const marker='<g data-component="claude-r24-right-elbow-compression">';
// These short, unequal folds stay near the elbow origin in its existing normal/
// forearm frame. The original sleeve casing clips the paint; no seam is moved.
const paint=`${marker}
 <path d="M3.65 -4.1C2.98 -2.4 1.4 -1.51 -.72 -1.34C.46 -.84 1.76 -.9 2.72 -1.69C3.34 -2.24 3.66 -3.2 3.65 -4.1Z" fill="#9f805e" opacity=".7"/>
 <path d="M3.14 -.76C1.86 .12 .09 .24 -1.69 -.38C-.49 .8 1.17 1.1 2.48 .5Z" fill="#ad8b66" opacity=".78"/>
 <path d="M2.73 -3.13C2.05 -1.9 .72 -1.42 -.66 -1.16C.96 -1.26 2.38 -1.48 2.73 -3.13Z" fill="#fff9e9" opacity=".92"/>
 <path d="M2.42 .3C1.22 1.15 -.27 1.24 -1.61 .62C-.54 1.58 .99 1.74 2.42 .3Z" fill="#fff8e7" opacity=".89"/>
 <path d="M-1.03 -.2C-2.01 -.61 -2.73 -1.22 -3.14 -2.24C-2.78 -.84 -2.22 -.07 -1.03 -.2Z" fill="#c3a684" opacity=".72"/>
</g>`;
function groupAt(svg,start){
 const re=/<\/?g\b[^>]*>/g;re.lastIndex=start;let depth=0,m;
 while((m=re.exec(svg))){depth+=m[0].startsWith('</')?-1:1;if(!depth)return {start,end:re.lastIndex,svg:svg.slice(start,re.lastIndex)};}
 throw Error('Unclosed group');
}
function frame(svg){
 const match=/<g data-component="claude-r15-(?:low|default-right|open-right|raised-right)-puff-forearm-return" transform="matrix\(([^)]+)\)">/.exec(svg);
 if(!match)throw Error('Missing existing right elbow frame');
 return {...groupAt(svg,match.index),matrix:match[1].split(/\s+/).map(Number)};
}
function strip(svg){const at=svg.indexOf(marker);if(at<0)return svg;const g=groupAt(svg,at);return svg.slice(0,g.start)+svg.slice(g.end);}
function revise(svg){svg=strip(svg);const g=frame(svg);return svg.slice(0,g.end-4)+paint+svg.slice(g.end-4);}
function validate(svg,file){
 assertSvgPathCommands(svg,file);const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]),set=new Set(ids);
 if(ids.length!==set.size)throw Error('Duplicate SVG id '+file);
 for(const m of svg.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!set.has(m[1]))throw Error('Unresolved ref '+m[1]+' '+file);
}
async function save(file,svg,{png=true,three=true}={}){
 validate(svg,file);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,svg);
 if(png)await sharp(Buffer.from(svg)).png().toFile(file.replace('.svg','.png'));
 if(three)await sharp(Buffer.from(svg),{density:216}).png().toFile(file.replace('.svg','-3x.png'));
 return {sha256:sha(svg),bytes:Buffer.byteLength(svg)};
}
const baselineFile=path.join(out,'baseline.json');let baseline;
try{baseline=JSON.parse(await read(baselineFile));}catch(e){
 if(e.code!=='ENOENT')throw e;const manifest=JSON.parse(await read(path.join(work,'compatibility/manifest.json')));
 const targets=['character.svg','03-costume.svg','body-under-costume.svg','parts/top.svg'];
 for(const id of Object.keys(manifest.poses))for(const name of ['parts/top.svg','full-compatible.svg','top-book-interface.svg'])targets.push(`compatibility/${id}/${name}`);
 const files={};async function scan(dir){for(const ent of await fs.readdir(dir,{withFileTypes:true})){const f=path.join(dir,ent.name);if(ent.isDirectory())await scan(f);else if(ent.name.endsWith('.svg'))files[rel(f)]=sha(await fs.readFile(f));}}
 for(const dir of ['parts','anatomy-parts','compatibility'])await scan(path.join(work,dir));
 for(const file of targets){const b=await fs.readFile(path.join(work,file)),dest=path.join(out,'before/workspace',file);await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,b);files[file]=sha(b);}
 const catalog=JSON.parse(await read(path.join(root,'ai-workspace/runtime/catalog.json'))),role=catalog.characters.find(x=>x.id==='claude');
 if(role.inputHash!=='f227553a92d8e051e96f41ba2328bf66131d884205b4af0c5a1b2b7e0c087935'||files['character.svg']!==sha(await fs.readFile(path.join(root,'ai-workspace/runtime',role.full.slice(1)))))throw Error('Not the adopted R23 source');
 baseline={round:'R23',role:'claude',inputHash:role.inputHash,immutableFull:role.full,manifest,files,targets};await fs.writeFile(baselineFile,JSON.stringify(baseline,null,2)+'\n');
}
const evidence={round:'R24',role:'claude',kind:'author-only, unscored',baselineInputHash:baseline.inputHash,baselineCharacterSha256:baseline.files['character.svg'],changed:[],protectedUnchanged:[],compatibility:[]};
for(const file of baseline.targets){
 const before=await read(path.join(out,'before/workspace',file)),after=revise(before);
 if(strip(after)!==before)throw Error('Nonlocal change '+file);
 evidence.changed.push({file,...await save(path.join(work,file),after,{png:!file.endsWith('/full-compatible.svg')}),newGroupRemovalRestoresR23:true,elbowFrameUnchanged:JSON.stringify(frame(before).matrix)===JSON.stringify(frame(after).matrix)});
}
const manifest=JSON.parse(JSON.stringify(baseline.manifest));manifest.standardLayerHashes.top=sha(await fs.readFile(path.join(work,'parts/top.svg')));
for(const [id,pose] of Object.entries(manifest.poses)){
 const f=path.join(work,'compatibility',pose.layers.top),b=await fs.readFile(f),matrix=frame(b.toString()).matrix;pose.hashes.top={sha256:sha(b),bytes:b.length};
 pose.provenance=pose.provenance.filter(x=>x.iteration!=='R24');pose.provenance.push({part:'top',iteration:'R24',construction:'Five original short unequal compression/return faces at the right elbow, inside the original sleeve casing and original local joint frame. Cuff, silhouette and elbow/hand positions unchanged.',source:'claude-r24-author.mjs; source and native thin-cloth turns used only for visual comparison.'});
 evidence.compatibility.push({id,targetGeometryHash:pose.targetGeometryHash,bindingUnchanged:JSON.stringify(pose.binding)===JSON.stringify(baseline.manifest.poses[id].binding),elbowFrame:matrix,top:pose.hashes.top});
}
manifest.iteration='R24 author: local right elbow cloth compression only, in existing joint/casing frames; adopted R23 orange panel, R22 top hardware/jabot, body/book/face and12 target geometries retained.';
manifest.codeHashes['claude-r24-author.mjs']=sha(await fs.readFile(fileURLToPath(import.meta.url)));
const contracts=JSON.parse(await read(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json')));
manifest.validation={...validateCompatibilityManifest(manifest,contracts),artReview:'Author local visual proof only, no score or formal sample.'};
if(!manifest.validation.valid)throw Error(JSON.stringify(manifest.validation.errors));await fs.writeFile(path.join(work,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
for(const [file,hash] of Object.entries(baseline.files))if(!baseline.targets.includes(file)){
 const actual=sha(await fs.readFile(path.join(work,file)));if(actual!==hash)throw Error('Protected file changed '+file);evidence.protectedUnchanged.push({file,sha256:actual});
}
const before=await read(path.join(out,'before/workspace/character.svg')),after=await read(path.join(work,'character.svg'));
await save(path.join(out,'before.svg'),before,{three:false});await save(path.join(out,'after.svg'),after,{three:false});
const paper='#f0ede7';await sharp({create:{width:300,height:246,channels:4,background:paper}}).composite([{input:path.join(out,'before.png'),left:5,top:10},{input:path.join(out,'after.png'),left:155,top:10}]).png().toFile(path.join(out,'normal-before-after.png'));
const crop=async svg=>sharp(Buffer.from(svg),{density:432}).extract({left:86*6,top:82*6,width:22*6,height:21*6}).png().toBuffer();
await sharp({create:{width:284,height:146,channels:4,background:paper}}).composite([{input:await crop(before),left:4,top:10},{input:await crop(after),left:148,top:10}]).png().toFile(path.join(out,'elbow-before-after-6x.png'));
const oldTop=await read(path.join(out,'before/workspace/parts/top.svg')),top=await read(path.join(work,'parts/top.svg'));
await save(path.join(out,'top-alone.svg'),top,{three:false});
await sharp({create:{width:284,height:146,channels:4,background:paper}}).composite([{input:await crop(oldTop),left:4,top:10},{input:await crop(top),left:148,top:10}]).png().toFile(path.join(out,'elbow-isolated-before-after-6x.png'));
const tiles=[];for(const id of Object.keys(manifest.poses)){
 const svg=await read(path.join(work,'compatibility',id,'parts/top.svg')),m=frame(svg).matrix;
 tiles.push({input:await sharp(Buffer.from(svg),{density:432}).extract({left:Math.round((m[4]-8)*6),top:Math.round((m[5]-8)*6),width:96,height:96}).png().toBuffer(),left:(tiles.length%6)*100,top:Math.floor(tiles.length/6)*100});
}
await sharp({create:{width:600,height:200,channels:4,background:paper}}).composite(tiles).png().toFile(path.join(out,'twelve-elbow-details-6x.png'));
evidence.characterSha256=sha(after);evidence.validation=manifest.validation;evidence.feedbackSha256=sha(await fs.readFile(path.join(root,'results/R23/claude/feedback.md')));
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(evidence,null,2)+'\n');console.log(JSON.stringify({out,characterSha256:evidence.characterSha256,changed:evidence.changed.length,protected:evidence.protectedUnchanged.length,poses:evidence.compatibility.length,valid:manifest.validation.valid}));

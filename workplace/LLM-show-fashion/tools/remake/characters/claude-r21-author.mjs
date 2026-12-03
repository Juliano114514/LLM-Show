// Claude-local R21 authored cloth revision and reviewable proof. No catalog writes.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {assertSvgPathCommands} from '../svg-path-commands.mjs';
import {validateCompatibilityManifest} from '../pose-contracts.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const work=path.join(root,'ai-workspace/workspace/claude');
const out=path.join(root,'results/R21/claude/author');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const read=f=>fs.readFile(f,'utf8');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const rel=f=>path.relative(root,f).replaceAll('\\','/');
await fs.mkdir(out,{recursive:true});

function groupAt(svg,start){
 const re=/<\/?g\b[^>]*>/g;re.lastIndex=start;let depth=0,m;
 while((m=re.exec(svg))){depth+=m[0].startsWith('</')?-1:1;if(!depth)return {start,end:re.lastIndex,svg:svg.slice(start,re.lastIndex)};}
 throw Error('Unclosed cloth group');
}
const faceMarker='<g data-component="claude-r21-waist-ribbon-folds">';
const returnMarker='<g data-component="claude-r21-ribbon-turnover">';
const facePaint=`${faceMarker}
 <path d="M75.38 109.4C75.1 118.6 76.8 126.7 76.55 135.7C76.44 140.4 75.7 145.1 74.7 148.8C76.75 144.4 77.55 139.9 77.48 135.2C77.43 126.8 75.9 118.6 75.38 109.4Z" fill="#915134" opacity=".64"/>
 <path d="M76.14 116.6C76.75 122.9 77.58 128.8 77.47 134.4C77.79 132.1 77.88 129.3 77.54 126.5C77.2 122.7 76.7 119.2 76.14 116.6Z" fill="#ebae76" opacity=".74"/>
 <path d="M77.75 130.4C77.99 137.8 78.05 143.5 76.1 149.5C75.4 151.6 74.28 153.9 73.29 155.57C75.43 153.18 77.21 149.35 78.04 145.6C79.07 140.9 78.79 135.2 77.75 130.4Z" fill="#b16c40" opacity=".76"/>
 <path d="M79.26 132.3C80.05 138.3 81.19 143.1 82.82 147.4C83.27 148.7 83.76 149.8 84.16 150.63L83.77 152.03C81.67 148.29 80.09 142.6 79.26 132.3Z" fill="#a65f39" opacity=".62"/>
 <path d="M80.36 140.1C81.16 144.25 82.22 147.08 83.27 149.3L83.72 150.01C83.09 147.45 81.48 142.79 80.36 140.1Z" fill="#edb47c" opacity=".71"/>
</g>`;
const returnD='M70 160.9C76.9 163.9 84.4 156.8 88.5 149.3C87.2 154.4 85.9 160.2 87.25 164.2C88.07 167.1 89.65 168.6 87.85 170.57C85.4 173.2 80.1 173.4 77.7 170.8C74.6 167.2 70.3 169.2 68.7 164.5C68.23 162.9 68.8 161.75 70 160.9Z';
function turnoverPaint(id){return `${returnMarker}<defs><clipPath id="${id}"><path d="${returnD}"/></clipPath></defs><g clip-path="url(#${id})">
 <path d="M70.2 163.08C72.42 164.9 75.26 164.36 77.27 166.11C78.5 167.15 79.15 168.53 79.62 169.76C79.35 167.66 78.43 165.99 76.97 165.04C74.91 163.64 72.23 164.3 70.2 163.08Z" fill="#f1c394" opacity=".73"/>
 <path d="M80.93 164.61C82.44 166.34 83.33 168.13 82.86 169.76C82.48 171.07 81.45 172 79.55 172.36C82.46 172.67 84.05 171.4 84.16 169.47C84.17 167.92 83.17 165.87 80.93 164.61Z" fill="#81492f" opacity=".68"/>
 <path d="M85.37 158.13C84.78 161.67 85.37 164.41 86.86 166.18C86.27 163.79 86.2 161.77 86.66 158.31L87.39 155.63C86.64 156.37 85.96 157.21 85.37 158.13Z" fill="#edb985" opacity=".71"/>
 <path d="M83.8 170.43Q85.45 170.39 86.72 169.11M73.02 165.13Q74.47 165.1 75.46 165.49" fill="none" stroke="#f7d7ae" stroke-width=".16" stroke-linecap="round" opacity=".71"/>
</g></g>`;}
function removeArt(svg){
 for(const marker of [faceMarker,returnMarker]){const at=svg.indexOf(marker);if(at>=0){const g=groupAt(svg,at);svg=svg.slice(0,g.start)+svg.slice(g.end);}}
 return svg;
}
function revise(svg){
 svg=removeArt(svg);
 const match=/<g\b[^>]*clip-path="url\(#[^"]*claude-r07-apron-planes\)"[^>]*>/.exec(svg);
 if(!match)throw Error('Missing original orange face clip');
 const clip=groupAt(svg,match.index);
 svg=svg.slice(0,clip.end-4)+facePaint+svg.slice(clip.end-4);
 const apronAt=svg.indexOf('<g data-component="claude-remake-r07-asymmetric-orange-apron">');
 if(apronAt<0)throw Error('Missing original apron');
 // Paint the reverse before the original black facing, front and gold lip.
 const insertAt=svg.indexOf('<path d="M78.7 105.2',apronAt);
 if(insertAt<0)throw Error('Missing original facing boundary');
 const id=match[0].match(/url\(#([^)]*)\)/)[1]+'-r21-return';
 return svg.slice(0,insertAt)+turnoverPaint(id)+svg.slice(insertAt);
}
function validate(svg,file){
 assertSvgPathCommands(svg,file);
 const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]),set=new Set(ids);
 if(ids.length!==set.size)throw Error('Duplicate SVG id '+file);
 for(const ref of svg.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!set.has(ref[1]))throw Error('Unresolved ref '+ref[1]+' '+file);
 if(/<script\b|<image\b|<foreignObject\b|\son\w+\s*=/i.test(svg))throw Error('Active/nonvector SVG '+file);
}
async function save(file,svg,{three=true,png=true}={}){
 validate(svg,rel(file));await fs.writeFile(file,svg);
 if(png)await sharp(Buffer.from(svg)).png().toFile(file.replace('.svg','.png'));
 if(three)await sharp(Buffer.from(svg),{density:216}).png().toFile(file.replace('.svg','-3x.png'));
 return {sha256:sha(svg),bytes:Buffer.byteLength(svg)};
}
const baselineFile=path.join(out,'baseline.json');let baseline;
try{baseline=JSON.parse(await read(baselineFile));}catch(e){
 if(e.code!=='ENOENT')throw e;const files={};
 async function scan(dir){for(const ent of await fs.readdir(dir,{withFileTypes:true})){const f=path.join(dir,ent.name);if(ent.isDirectory())await scan(f);else if(ent.name.endsWith('.svg'))files[rel(f)]=sha(await fs.readFile(f));}}
 await scan(path.join(work,'parts'));await scan(path.join(work,'anatomy-parts'));await scan(path.join(work,'compatibility'));
 baseline={files,manifest:JSON.parse(await read(path.join(work,'compatibility/manifest.json')))};
 await fs.writeFile(baselineFile,JSON.stringify(baseline,null,2)+'\n');
}
const retainedFile=path.join(root,'results/R20/claude/character.svg'),retained=await read(retainedFile);
if(removeArt(await read(path.join(work,'character.svg')))!==retained)throw Error('Current standard drifted from retained R20');
const evidence={round:'R21',character:'claude',kind:'signed author handoff; unscored',retained:{file:rel(retainedFile),sha256:sha(retained)},newArt:['claude-r21-waist-ribbon-folds','claude-r21-ribbon-turnover'],compatibility:[],protectedUnchanged:[]};
await save(path.join(out,'before.svg'),retained,{three:false});
await save(path.join(out,'after.svg'),revise(retained),{three:false});
for(const f of ['character.svg','03-costume.svg','body-under-costume.svg','parts/bottom.svg'])await save(path.join(work,f),revise(await read(path.join(work,f))));
const manifest=JSON.parse(await read(path.join(work,'compatibility/manifest.json')));
const tiles=[];
for(const [id,pose] of Object.entries(manifest.poses)){
 const bottomFile=path.join(work,'compatibility',pose.layers.bottom);
 const before=removeArt(await read(bottomFile)),after=revise(before);
 if(removeArt(after)!==before)throw Error('Local art removal changed existing bottom');
 pose.hashes.bottom=await save(bottomFile,after);
 await save(path.join(work,'compatibility',id,'full-compatible.svg'),revise(await read(path.join(work,'compatibility',id,'full-compatible.svg'))),{png:false});
 pose.provenance=pose.provenance.filter(p=>p.iteration!=='R21');
 pose.provenance.push({part:'bottom',iteration:'R21',construction:'Original local orange apron waist-directed narrow returns and unequal reverse-lip planes; original cut, attachment, gold lip and hem retained.',source:'claude-r21-author.mjs; native assets visual comparison only.'});
 if(pose.targetGeometryHash!==baseline.manifest.poses[id].targetGeometryHash||JSON.stringify(pose.binding)!==JSON.stringify(baseline.manifest.poses[id].binding))throw Error('Pose binding drift '+id);
 evidence.compatibility.push({id,targetGeometryHash:pose.targetGeometryHash,bindingUnchanged:true,bottom:pose.hashes.bottom,originalBottomRestoredAfterRemovingNewArt:sha(before)===baseline.files[rel(bottomFile)]});
 tiles.push({input:await sharp(Buffer.from(after),{density:288}).extract({left:67*4,top:107*4,width:25*4,height:69*4}).png().toBuffer(),left:(tiles.length%6)*104,top:Math.floor(tiles.length/6)*280});
}
manifest.standardLayerHashes.bottom=sha(await fs.readFile(path.join(work,'parts/bottom.svg')));
manifest.iteration='R21 author: original local orange ribbon waist folds and unequal turned-lip reflection. Unchanged approved R20 standing pose, face, shoulder, book grip, all skirt contours and12 native target geometries.';
manifest.codeHashes['claude-r21-author.mjs']=sha(await fs.readFile(fileURLToPath(import.meta.url)));
const contracts=JSON.parse(await read(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json')));
manifest.validation={...validateCompatibilityManifest(manifest,contracts),artReview:'Unscored R21 author proof; no formal sample or independent review.'};
if(!manifest.validation.valid)throw Error(manifest.validation.errors.join('\n'));
await fs.writeFile(path.join(work,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
for(const [file,hash] of Object.entries(baseline.files)){
 const changed=file.endsWith('/parts/bottom.svg')||file.endsWith('/full-compatible.svg');
 if(!changed){const actual=sha(await fs.readFile(path.join(root,file)));if(actual!==hash)throw Error('Protected SVG changed '+file);evidence.protectedUnchanged.push({file,sha256:actual});}
}
evidence.onlyNewArtRemovalRestoresRetainedR20=removeArt(await read(path.join(work,'character.svg')))===retained;
evidence.standardCharacterSha256=sha(await fs.readFile(path.join(work,'character.svg')));
evidence.validation=manifest.validation;
evidence.feedbackSha256=sha(await fs.readFile(path.join(root,'results/R20/claude/feedback.md')));
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(evidence,null,2)+'\n');
const paper='#f0ede7';
await sharp({create:{width:300,height:246,channels:4,background:paper}}).composite([{input:path.join(out,'before.png'),left:5,top:10},{input:path.join(out,'after.png'),left:155,top:10}]).png().toFile(path.join(out,'normal-before-after.png'));
const crop=async svg=>sharp(Buffer.from(svg),{density:576}).extract({left:67*8,top:107*8,width:25*8,height:69*8}).png().toBuffer();
await sharp({create:{width:424,height:572,channels:4,background:paper}}).composite([{input:await crop(retained),left:4,top:10},{input:await crop(revise(retained)),left:220,top:10}]).png().toFile(path.join(out,'ribbon-before-after-8x.png'));
await sharp({create:{width:624,height:560,channels:4,background:paper}}).composite(tiles).png().toFile(path.join(out,'twelve-ribbon-details.png'));
await sharp(path.join(root,'../../ai-reference/claude/standard.jpg')).resize({height:1000}).png().toFile(path.join(out,'reference-preview.png'));
console.log(JSON.stringify({output:rel(out),characterSha256:evidence.standardCharacterSha256,poses:evidence.compatibility.length,protectedFiles:evidence.protectedUnchanged.length,validation:manifest.validation.valid,restoresR20:evidence.onlyNewArtRemovalRestoresRetainedR20}));

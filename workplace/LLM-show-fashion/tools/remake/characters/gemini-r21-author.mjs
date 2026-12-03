// Role-local R21 artwork and author evidence. Does not publish or score.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {wrap} from '../../fashion-character.mjs';
import {assertSvgPathCommands} from '../svg-path-commands.mjs';
import {validateCompatibilityManifest} from '../pose-contracts.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const draft=path.join(root,'ai-workspace/workspace/gemini');
const out=path.join(root,'results/R21/gemini/author');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const read=f=>fs.readFile(f,'utf8');
const rel=f=>path.relative(root,f).replaceAll('\\','/');
await fs.mkdir(out,{recursive:true});

function groupAt(svg,start){
 const re=/<\/?g\b[^>]*>/g;re.lastIndex=start;let depth=0,m;
 while((m=re.exec(svg))){depth+=m[0].startsWith('</')?-1:1;if(!depth)return {start,end:re.lastIndex,svg:svg.slice(start,re.lastIndex)};}
 throw Error('Unclosed group');
}
function layer(svg,key){const start=svg.indexOf(`<g id="layer-${key}">`);if(start<0)throw Error('Missing layer '+key);return groupAt(svg,start);}
const inner=g=>g.svg.slice(g.svg.indexOf('>')+1,-4);

// Original drawing follows the retained S-shaped envelope; no contour or hip
// anchor is moved. Broad unequal faces establish the volume before short tufts.
const tailPaint=`<g data-component="gemini-r21-tail-volume">
 <path d="M58.4 150.5C49.3 153.8 40.4 158.8 36.3 166.4C32.7 172.8 33.6 180.9 39.9 186.1C37.3 181.3 36.9 177.1 38.6 172.7C41.2 166.0 47.2 161.1 54.5 157.1C50.2 159.3 46.6 159.9 43.6 161.9C48.0 156.4 53.6 153.3 58.4 150.5Z" fill="#8376b5" opacity=".72"/>
 <path d="M52.2 156.1C45.9 160.6 42.0 165.5 40.3 171.4C38.7 177.2 40.5 181.1 45.6 184.2C42.1 183.0 39.2 180.7 38.4 177.2C37.6 173.6 38.8 169.7 40.5 166.6L39.6 170.0C43.1 162.7 47.4 159.4 52.2 156.1Z" fill="#65548f" opacity=".87"/>
 <path d="M54.9 151.9C48.8 154.0 42.8 157.3 39.5 161.9C41.1 160.9 42.2 160.4 43.6 160.1L40.8 163.1C44.3 161.2 46.6 157.1 49.9 155.0L48.6 156.9C51.5 155.3 53.4 153.6 54.9 151.9Z" fill="#a6b3e5"/>
 <path d="M44.9 158.0C39.7 161.1 35.7 166.4 34.4 171.4C35.4 170.1 36.1 169.4 37.2 168.7L35.8 172.0C38.1 169.4 38.0 166.7 40.4 164.2L39.8 166.0C41.6 163.0 43.2 160.8 44.9 158.0Z" fill="#b3b4e9"/>
 <path d="M37.2 165.9C34.2 169.4 33.0 174.5 34.3 178.5C34.6 176.5 35.1 175.7 35.7 174.5L35.8 178.3C36.8 175.9 35.3 173.1 36.4 169.9L36.4 172.0C37.0 169.6 37.1 168.2 37.2 165.9Z" fill="#c2b4e7"/>
 <path d="M34.9 177.3C35.3 182.0 38.6 185.6 42.2 187.1C41.4 186.0 41.1 185.1 40.8 184.1L44.3 186.0C42.4 183.4 39.2 182.5 37.7 179.7L38.4 182.3C36.8 180.8 35.8 179.1 34.9 177.3Z" fill="#c4a3dc"/>
 <path d="M39.2 182.0C41.9 185.6 46.8 187.6 50.0 185.8C48.6 185.9 47.3 185.6 46.2 185.1L48.0 185.0C44.1 183.9 41.7 182.3 39.2 182.0Z" fill="#b78dcd"/>
 <path d="M47.5 156.7C43.2 159.4 40.7 162.1 39.2 165.1C41.2 162.9 43.0 162.0 44.1 161.6L42.5 162.1C44.0 159.8 45.8 158.3 47.5 156.7Z M36.6 170.5C35.1 174.1 35.4 177.1 36.9 180.0L36.4 176.2C36.5 177.0 37.0 177.6 37.5 178.1C36.7 175.0 36.5 173.5 36.6 170.5Z M40.1 183.9C42.4 185.5 45.4 186.6 47.8 186.3C45.4 185.8 44.9 185.1 43.4 184.8L44.9 185.7C43.1 185.1 41.6 184.6 40.1 183.9Z" fill="#e0c4ef" opacity=".7"/>
 <path d="M49.0 154.3Q44.4 156.8 41.9 159.6 M38.4 164.5Q36.5 167.1 35.9 169.1 M34.6 173.2Q34.3 175.6 34.8 177.0 M36.5 181.0Q37.7 183.4 39.3 184.4 M42.2 186.7Q44.3 187.6 45.7 187.5" fill="none" stroke="#e1c7ef" stroke-width=".19" stroke-linecap="round" opacity=".71"/>
</g>`;
function addTail(svg){
 const marker='<g data-component="gemini-r21-tail-volume">';
 if(svg.includes(marker)){const old=groupAt(svg,svg.indexOf(marker));svg=svg.slice(0,old.start)+svg.slice(old.end);}
 const match=/<g\b[^>]*clip-path="url\(#[^"]*gemini-r7-tail-envelope\)"[^>]*>/.exec(svg);
 if(!match)throw Error('Tail clipping group missing');
 const clip=groupAt(svg,match.index);return svg.slice(0,clip.end-4)+tailPaint+svg.slice(clip.end-4);
}
function validate(svg,file){
 assertSvgPathCommands(svg,file);
 const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]),set=new Set(ids);
 if(ids.length!==set.size)throw Error('Duplicate id '+file);
 for(const ref of svg.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!set.has(ref[1]))throw Error('Unresolved ref '+ref[1]+' '+file);
}
async function save(file,svg,{png=true,three=true}={}){
 validate(svg,file);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,svg);
 if(png)await sharp(Buffer.from(svg)).png().toFile(file.replace('.svg','.png'));
 if(three)await sharp(Buffer.from(svg),{density:216}).png().toFile(file.replace('.svg','-3x.png'));
 return {svgSha256:sha(svg),bytes:Buffer.byteLength(svg)};
}
const baselineFile=path.join(out,'baseline.json');
let baseline;
try{baseline=JSON.parse(await read(baselineFile));}catch(e){
 if(e.code!=='ENOENT')throw e;
 const files={};
 async function record(dir){for(const ent of await fs.readdir(dir,{withFileTypes:true})){const f=path.join(dir,ent.name);if(ent.isDirectory())await record(f);else if(ent.name.endsWith('.svg'))files[rel(f)]=sha(await fs.readFile(f));}}
 await record(path.join(draft,'parts'));await record(path.join(draft,'anatomy-parts'));await record(path.join(draft,'compatibility'));
 baseline={kind:'pre-R21 role-local source hashes',files};await fs.writeFile(baselineFile,JSON.stringify(baseline,null,2)+'\n');
}
const retainedFile=path.join(root,'results/R20/gemini/character.svg'),retained=await read(retainedFile);
let character=retained;
const evidence={round:'R21',kind:'author artwork proof, unscored',baselineScores:{fusion:95.5,reference:92,body:97,source:'user-specified starting scores'},retained:{file:rel(retainedFile),sha256:sha(retained)},preservedGalleryHair:[],newArt:'gemini-r21-tail-volume: unequal convex fur faces, narrow concave return, tapered overlapping clumps and short fibres; original envelope and hip anchor retained',compatibility:[],protectedUnchanged:[]};
for(const key of ['back-hair','front-hair']){
 const g=layer(retained,key),solo=wrap(inner(g));
 await save(path.join(draft,'parts',key+'.svg'),solo);
 evidence.preservedGalleryHair.push({key,retainedGroupSha256:sha(g.svg),soloInnerSha256:sha(inner(g)),exactIdsAndReferencesRetained:true});
}
const tail=layer(retained,'back'),tailAfter=addTail(tail.svg);
character=character.slice(0,tail.start)+tailAfter+character.slice(tail.end);
await save(path.join(draft,'parts/back.svg'),wrap(inner({svg:tailAfter})));
await save(path.join(draft,'character.svg'),character);
await save(path.join(out,'before.svg'),retained);
await save(path.join(out,'after.svg'),character);
await save(path.join(out,'tail-before.svg'),wrap(inner(tail)));
await save(path.join(out,'tail-after.svg'),wrap(inner({svg:tailAfter})));
const compatDir=path.join(draft,'compatibility'),manifest=JSON.parse(await read(path.join(compatDir,'manifest.json')));
const tailTiles=[];
for(const [id,pose] of Object.entries(manifest.poses)){
 const file=path.join(compatDir,pose.layers.back),before=await read(file),after=addTail(before);
 pose.hashes.back=await save(file,after);
 const fullFile=path.join(compatDir,id,'full-compatible.svg');await save(fullFile,addTail(await read(fullFile)),{png:false});
 pose.provenance=pose.provenance.filter(p=>p.iteration!=='R21');
 pose.provenance.push({part:'back',iteration:'R21',construction:evidence.newArt,source:'Original Gemini-local closed paths; native materials are visual calibration only. No borrowed paint, geometry or pose change.'});
 evidence.compatibility.push({id,targetGeometryHash:pose.targetGeometryHash,back:pose.hashes.back});
 tailTiles.push({input:await sharp(Buffer.from(after),{density:288}).extract({left:112,top:584,width:136,height:188}).png().toBuffer(),left:(tailTiles.length%6)*140,top:Math.floor(tailTiles.length/6)*192});
}
for(const key of Object.keys(manifest.standardLayerHashes))manifest.standardLayerHashes[key]=sha(await fs.readFile(path.join(draft,'parts',key+'.svg')));
manifest.sourceRound=81;manifest.iteration='R21: exact retained R20 standard hair imported with unchanged SVG IDs/references; original tail fur volume on standard and12 existing native targets. No body, hands, garment or native geometry change.';
manifest.codeHashes['gemini-r21-author.mjs']=sha(await fs.readFile(fileURLToPath(import.meta.url)));
const contracts=JSON.parse(await read(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json')));
manifest.validation={...validateCompatibilityManifest(manifest,contracts),artReview:'Author local visual check only; no independent scoring or formal sample.'};
if(!manifest.validation.valid)throw Error(manifest.validation.errors.join('\n'));
await fs.writeFile(path.join(compatDir,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
for(const [file,before] of Object.entries(baseline.files)){
 const changed=file.includes('/compatibility/')?(file.endsWith('/parts/back.svg')||file.endsWith('/full-compatible.svg')):['back','back-hair','front-hair'].some(key=>file.endsWith('/parts/'+key+'.svg'));
 if(!changed){const after=sha(await fs.readFile(path.join(root,file)));if(before!==after)throw Error('Protected change: '+file);evidence.protectedUnchanged.push({file,sha256:after});}
}
for(const key of ['back-hair','front-hair'])if(layer(character,key).svg!==layer(retained,key).svg)throw Error('Retained hair drift');
if(character.replace(tailPaint,'')!==retained)throw Error('Artwork outside original tail paint changed');
evidence.onlyNewArtRemovalRestoresRetainedR20=true;evidence.outputCharacterSha256=sha(character);
evidence.validation=manifest.validation;
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(evidence,null,2)+'\n');
const paper='#f1edf5';
await sharp({create:{width:840,height:384,channels:4,background:paper}}).composite(tailTiles).png().toFile(path.join(out,'twelve-tail-details.png'));
const beforePng=await sharp(Buffer.from(retained)).png().toBuffer(),afterPng=await sharp(Buffer.from(character)).png().toBuffer();
await sharp({create:{width:300,height:246,channels:4,background:paper}}).composite([{input:beforePng,left:5,top:10},{input:afterPng,left:155,top:10}]).png().toFile(path.join(out,'normal-before-after.png'));
const crop=async svg=>sharp(Buffer.from(svg),{density:576}).extract({left:28*8,top:146*8,width:34*8,height:47*8}).png().toBuffer();
await sharp({create:{width:568,height:396,channels:4,background:paper}}).composite([{input:await crop(retained),left:4,top:10},{input:await crop(character),left:292,top:10}]).png().toFile(path.join(out,'tail-before-after-8x.png'));
console.log(JSON.stringify({character:'gemini',output:rel(out),sha256:sha(character),poses:evidence.compatibility.length,protectedFiles:evidence.protectedUnchanged.length,validation:manifest.validation.valid}));

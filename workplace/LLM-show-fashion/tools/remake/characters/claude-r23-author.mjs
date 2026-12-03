// R23 Claude only: replace the bulbous apron return with the source's triangular fall.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {assertSvgPathCommands} from '../svg-path-commands.mjs';
import {validateCompatibilityManifest} from '../pose-contracts.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const work=path.join(root,'ai-workspace/workspace/claude'),out=path.join(root,'results/R23/claude/author');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),read=f=>fs.readFile(f,'utf8');
const relative=f=>path.relative(work,f).replaceAll('\\','/');
const apronMarker='<g data-component="claude-remake-r07-asymmetric-orange-apron">';
await fs.mkdir(out,{recursive:true});
function groupAt(svg,marker){
 const start=svg.indexOf(marker);if(start<0)throw Error('Missing group '+marker);
 const re=/<\/?g\b[^>]*>/g;re.lastIndex=start;let depth=0,m;
 while((m=re.exec(svg))){depth+=m[0].startsWith('</')?-1:1;if(!depth)return {start,end:re.lastIndex,svg:svg.slice(start,re.lastIndex)};}
 throw Error('Unclosed group');
}
const line=(d,color,width,extra='')=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const shape=(d,color,extra='')=>`<path d="${d}" fill="${color}" ${extra}/>`;
const frontD='M74.3 105.4C76 105.8 78.1 105.5 79.7 104.9C80.65 117.6 82.78 131.35 85.05 142.2L88.25 150.5L69.25 163.1C70.38 150.5 70.96 137.6 72.1 124.1C72.8 116.1 73.5 109.6 74.3 105.4Z';
const reverseD='M69.25 163.1L87.7 150.9C87.09 158.95 86.81 166.22 87.18 174.0L69.25 163.1Z';
function newApron(old){
 const namespace=old.match(/id="([^"]*)claude-r07-apron-face"/)?.[1];if(!namespace)throw Error('Missing apron namespace');
 const front=namespace+'claude-r23-orange-face',reverse=namespace+'claude-r23-orange-reverse',clip=namespace+'claude-r23-orange-boundary',underclip=namespace+'claude-r23-return-boundary';
 const pendants=groupAt(old,'<g data-component="claude-remake-r07-waist-pendants">').svg;
 const preservedRoot=groupAt(old,'<g data-component="claude-r21-waist-ribbon-folds">').svg.match(/<path\b[^>]*\/>/g).slice(0,2).join('\n');
 const facing=[...old.matchAll(/<path\b[^>]*\bd="([^"]+)"[^>]*\/>/g)].filter(m=>m[1].startsWith('M78.7 105.2')||m[1].startsWith('M79.9 108.5')).map(m=>m[0]).join('');
 if(!facing)throw Error('Missing retained black facing');
 return `${apronMarker}<g data-component="claude-r23-triangular-orange-panel"><defs>
 <linearGradient id="${front}" gradientUnits="userSpaceOnUse" x1="69" y1="138" x2="88" y2="140"><stop stop-color="#ab6039"/><stop offset=".26" stop-color="#cc7e46"/><stop offset=".60" stop-color="#d58b4e"/><stop offset="1" stop-color="#ad633b"/></linearGradient>
 <linearGradient id="${reverse}" gradientUnits="userSpaceOnUse" x1="72" y1="163" x2="88" y2="166"><stop stop-color="#8b4e34"/><stop offset=".32" stop-color="#aa633e"/><stop offset=".72" stop-color="#cc8952"/><stop offset="1" stop-color="#af693f"/></linearGradient>
 <clipPath id="${clip}"><path d="${frontD}"/></clipPath><clipPath id="${underclip}"><path d="${reverseD}"/></clipPath></defs>
 ${shape('M69.4 163.1L87.55 174.54L88.07 174.06L70.19 162.7Z','#755038','opacity=".25"')}
 ${shape(reverseD,`url(#${reverse})`,'stroke="#815238" stroke-width=".24" stroke-linejoin="round"')}
 <g clip-path="url(#${underclip})" data-component="claude-r23-triangle-reverse-planes">
 ${shape('M69.45 163.14L87.38 151.12L86.63 157.06C83.24 159.11 79.1 161.72 75.13 164.75L85.84 172.37L83.59 171.83Z','#8d4b31','opacity=".69"')}
 ${shape('M85.7 154.6C84.93 161.18 85.03 167.11 86.19 172.89L86.67 173.18C86.05 167.04 86.21 160.68 86.77 153.88Z','#e2a871','opacity=".68"')}
 ${shape('M76.32 163.87C79.84 166.04 83.32 168.75 85.83 172.14C83.23 170.24 79.54 167.67 74.45 164.79Z','#c47f4b','opacity=".71"')}
 </g>
 ${line('M70.56 163.28L86.36 172.67L86.41 158.76','#edc38d',.35)}
 ${line('M72.31 163.57L85.49 171.49M86.12 165.34l.08 5.62','#f9ddb0',.14)}
 ${facing}
 ${shape(frontD,`url(#${front})`,'stroke="#8b5637" stroke-width=".26" stroke-linejoin="round"')}
 <g clip-path="url(#${clip})" data-component="claude-r23-waist-falling-planes">
 ${shape('M74.3 106.8C73.54 120.14 73.65 132.89 72.16 146.22L70.37 161.34L72.05 160.3C74.07 145.79 75.07 132.41 75.02 120.49C74.98 115.52 74.74 111.16 74.3 106.8Z','#945132','opacity=".44"')}
 ${shape('M78.58 110.91C78.69 121.58 80.49 134.1 82.66 143.41L84.27 147.42C82.77 136.36 80.12 122.07 78.58 110.91Z','#e5a56c','opacity=".65"')}
 <g data-component="claude-r21-retained-waist-folds">${preservedRoot}</g>
 ${shape('M77.82 132.75C78.05 140.8 77.43 149.74 76.49 156.64L77.42 156.0C78.71 148.42 78.9 140.05 77.82 132.75Z','#a65e39','opacity=".57"')}
 ${shape('M80.41 143.52C81.31 147.53 82.06 150.23 82.86 152.22L83.73 151.55C82.8 149.1 81.72 145.63 80.41 143.52Z','#edb47c','opacity=".64"')}
 ${shape('M69.3 162.4L88.02 149.96L88.33 150.8L69.3 163.46Z','#e9b77d')}
 </g>
 ${shape('M69.25 163.1L88.25 150.5L88.08 151.24L69.68 163.59Z','#7e452f','opacity=".82"')}
 ${line('M69.72 162.62L87.72 150.62','#f4d09c',.37)}
 ${line('M70.01 161.57L86.93 150.05','#e8b77b',.21)}
 ${line('M71.21 161.55l2.01-1.35M75.14 158.93l1.73-1.17M79.08 156.28l1.47-.98M83.05 153.63l1.43-.96','#fff0cc',.12)}
 <g data-component="claude-r23-front-hem-embroidery">
 ${line('M81.46 152.38q.19-2.49-.73-4.73M81.36 150.91q1.28-1.2 1.72-2.89M81.2 149.75q-1.49-.31-2.14-1.44','#efd0a0',.16)}
 ${shape('M80.75 148.2Q79.69 147.78 79.91 146.62Q81.09 146.9 80.75 148.2ZM82.54 148.93Q82.4 147.78 83.36 147.14Q83.74 148.31 82.54 148.93ZM79.59 148.85Q78.5 149.04 78.17 147.98Q79.27 147.64 79.59 148.85Z','#f3d7aa')}
 </g></g>${pendants}</g>`;
}
function revise(svg){const g=groupAt(svg,apronMarker);return svg.slice(0,g.start)+newApron(g.svg)+svg.slice(g.end);}
function restore(after,before){const a=groupAt(after,apronMarker),b=groupAt(before,apronMarker);return after.slice(0,a.start)+b.svg+after.slice(a.end);}
function validate(svg,file){
 assertSvgPathCommands(svg,file);const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]),set=new Set(ids);
 if(ids.length!==set.size)throw Error('Duplicate id '+file);
 for(const m of svg.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!set.has(m[1]))throw Error('Unresolved SVG ref '+m[1]+' '+file);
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
 const targets=['character.svg','03-costume.svg','body-under-costume.svg','parts/bottom.svg'];
 for(const id of Object.keys(manifest.poses))for(const file of ['parts/bottom.svg','full-compatible.svg','top-book-interface.svg']){
  const f=`compatibility/${id}/${file}`;if((await read(path.join(work,f))).includes(apronMarker))targets.push(f);
 }
 const files={};async function scan(dir){for(const ent of await fs.readdir(dir,{withFileTypes:true})){const f=path.join(dir,ent.name);if(ent.isDirectory())await scan(f);else if(ent.name.endsWith('.svg'))files[relative(f)]=sha(await fs.readFile(f));}}
 for(const dir of ['parts','anatomy-parts','compatibility'])await scan(path.join(work,dir));
 for(const f of targets){const b=await fs.readFile(path.join(work,f)),to=path.join(out,'before/workspace',f);await fs.mkdir(path.dirname(to),{recursive:true});await fs.writeFile(to,b);files[f]=sha(b);}
 const catalog=JSON.parse(await read(path.join(root,'ai-workspace/runtime/catalog.json'))),role=catalog.characters.find(x=>x.id==='claude');
 if(role.inputHash!=='b54cf8871ea87bb7072daab93627244b25cde0a300fba5e72ecc7064cf614996'||files['character.svg']!==sha(await fs.readFile(path.join(root,'ai-workspace/runtime',role.full.slice(1)))))throw Error('Not the adopted R22 input');
 baseline={role:'claude',round:'R22',inputHash:role.inputHash,immutableFull:role.full,manifest,files,targets};await fs.writeFile(baselineFile,JSON.stringify(baseline,null,2)+'\n');
}
const evidence={round:'R23',role:'claude',kind:'author proof; unscored',baselineInputHash:baseline.inputHash,baselineCharacterSha256:baseline.files['character.svg'],changed:[],protectedUnchanged:[],compatibility:[]};
for(const file of baseline.targets){
 const before=await read(path.join(out,'before/workspace',file)),after=revise(before);
 if(restore(after,before)!==before)throw Error('Outside apron changed '+file);
 if(groupAt(after,'<g data-component="claude-remake-r07-waist-pendants">').svg!==groupAt(before,'<g data-component="claude-remake-r07-waist-pendants">').svg)throw Error('Pendant drift');
 evidence.changed.push({file,...await save(path.join(work,file),after,{png:!file.endsWith('/full-compatible.svg')}),onlyApronGroupChanged:true,waistPendantsExact:true});
}
const manifest=JSON.parse(JSON.stringify(baseline.manifest));manifest.standardLayerHashes.bottom=sha(await fs.readFile(path.join(work,'parts/bottom.svg')));
for(const [id,pose] of Object.entries(manifest.poses)){
 const b=await fs.readFile(path.join(work,'compatibility',pose.layers.bottom));pose.hashes.bottom={sha256:sha(b),bytes:b.length};
 pose.provenance=pose.provenance.filter(x=>x.iteration!=='R23');pose.provenance.push({part:'bottom',iteration:'R23',construction:'Orange apron retains exact waist root, black facing, waist pendants and two R21 narrow upper folds. Bulbous S return is replaced by source-shaped oblique hem and pointed triangular reverse; adjoining skirt layers unchanged.',source:'claude-r23-author.mjs; original source topology and original local vector paint; no new native source transfer.'});
 evidence.compatibility.push({id,targetGeometryHash:pose.targetGeometryHash,bindingUnchanged:JSON.stringify(pose.binding)===JSON.stringify(baseline.manifest.poses[id].binding),bottom:pose.hashes.bottom});
}
manifest.iteration='R23 author: source-shaped triangular orange apron and pointed reverse, preserving R22 front hardware/jabot, all body/face/book, adjacent skirts and12 target geometries.';
manifest.codeHashes['claude-r23-author.mjs']=sha(await fs.readFile(fileURLToPath(import.meta.url)));
const contracts=JSON.parse(await read(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json')));
manifest.validation={...validateCompatibilityManifest(manifest,contracts),artReview:'Author local visual proof only; no formal sampling or score.'};
if(!manifest.validation.valid)throw Error(JSON.stringify(manifest.validation.errors));await fs.writeFile(path.join(work,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
for(const [file,hash] of Object.entries(baseline.files))if(!baseline.targets.includes(file)){
 const actual=sha(await fs.readFile(path.join(work,file)));if(actual!==hash)throw Error('Protected file changed '+file);evidence.protectedUnchanged.push({file,sha256:actual});
}
const before=await read(path.join(out,'before/workspace/character.svg')),after=await read(path.join(work,'character.svg'));
await save(path.join(out,'before.svg'),before,{three:false});await save(path.join(out,'after.svg'),after,{three:false});
const paper='#f0ede7';await sharp({create:{width:300,height:246,channels:4,background:paper}}).composite([{input:path.join(out,'before.png'),left:5,top:10},{input:path.join(out,'after.png'),left:155,top:10}]).png().toFile(path.join(out,'normal-before-after.png'));
const crop=async svg=>sharp(Buffer.from(svg),{density:576}).extract({left:65*8,top:103*8,width:31*8,height:75*8}).png().toBuffer();
await sharp({create:{width:520,height:620,channels:4,background:paper}}).composite([{input:await crop(before),left:4,top:10},{input:await crop(after),left:268,top:10}]).png().toFile(path.join(out,'panel-before-after-8x.png'));
const beforeBottom=await read(path.join(out,'before/workspace/parts/bottom.svg')),afterBottom=await read(path.join(work,'parts/bottom.svg'));
const wrap=x=>`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226">${x}</svg>`;
await save(path.join(out,'panel-alone.svg'),wrap(groupAt(afterBottom,apronMarker).svg),{three:false});
await sharp({create:{width:520,height:620,channels:4,background:paper}}).composite([{input:await crop(wrap(groupAt(beforeBottom,apronMarker).svg)),left:4,top:10},{input:await crop(wrap(groupAt(afterBottom,apronMarker).svg)),left:268,top:10}]).png().toFile(path.join(out,'panel-isolated-before-after-8x.png'));
const tiles=[];for(const id of Object.keys(manifest.poses))tiles.push({input:await sharp(path.join(work,'compatibility',id,'parts/bottom.svg'),{density:288}).extract({left:66*4,top:105*4,width:28*4,height:72*4}).png().toBuffer(),left:(tiles.length%6)*116,top:Math.floor(tiles.length/6)*292});
await sharp({create:{width:696,height:584,channels:4,background:paper}}).composite(tiles).png().toFile(path.join(out,'twelve-panel-details.png'));
evidence.characterSha256=sha(after);evidence.validation=manifest.validation;evidence.feedbackSha256=sha(await fs.readFile(path.join(root,'results/R22/claude/feedback.md')));
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify({out,characterSha256:evidence.characterSha256,changed:evidence.changed.length,protected:evidence.protectedUnchanged.length,poses:evidence.compatibility.length,validation:manifest.validation.valid}));

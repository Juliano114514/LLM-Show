// Claude R26: original polygonal inner-turn paint. Existing drawing stays intact.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {assertSvgPathCommands} from '../svg-path-commands.mjs';
import {validateCompatibilityManifest} from '../pose-contracts.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const work=path.join(root,'ai-workspace/workspace/claude'),out=path.join(root,'results/R26/claude');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const read=f=>fs.readFile(f,'utf8');
const parent='<g data-component="claude-r4-native-derived-front-lengths">';
const marker='<g data-component="claude-r26-ring-inner-turn-planes">';
// Authored from the current Claude strand contact/ring placement, not native vertices.
// All new geometry uses closed straight-edge polygons with solid colours.
const paint=`${marker}
 <path d="M43.0 100.0L42.0 103.0L41.4 105.8L41.7 108.5L42.8 111.1L44.3 113.8L45.5 116.8L46.1 119.2L46.2 122.1L47.1 120.5L47.0 117.8L46.0 114.7L44.6 111.7L43.4 108.6L43.0 105.5L43.2 102.8Z" fill="#995e37"/>
 <path d="M41.6 103.2L40.9 105.5L40.7 108.2L41.3 110.7L42.5 113.0L44.0 115.0L43.0 112.5L42.2 110.0L41.7 107.5Z" fill="#c3864e"/>
 <path d="M43.4 109.1L44.3 112.1L45.6 114.7L46.5 117.4L46.8 119.7L47.0 117.8L46.3 114.7L45.0 111.5Z" fill="#e7ae72"/>
 <path d="M89.0 103.2L88.7 106.5L88.4 109.9L88.8 113.4L88.5 116.8L87.6 119.0L86.7 120.7L86.6 122.3L87.6 120.9L88.7 118.9L89.5 116.4L89.5 113.3L89.0 110.2L89.3 106.3Z" fill="#995d36"/>
 <path d="M87.5 111.3L87.5 114.8L87.1 117.1L86.2 119.0L86.1 120.8L86.7 119.4L87.8 117.4L88.1 115.0Z" fill="#df9f62"/>
 <path d="M86.8 118.7L86.3 120.1L86.4 121.0L86.8 120.3L87.3 119.2Z" fill="#efbb7e"/>
</g>`;
function groupAt(svg,start){let depth=0,m;const re=/<\/?g\b[^>]*>/g;re.lastIndex=start;while((m=re.exec(svg))){depth+=m[0].startsWith('</')?-1:1;if(!depth)return {start,end:re.lastIndex};}throw Error('Unclosed group');}
function revise(svg){if(svg.includes(marker))throw Error('Already revised');const at=svg.indexOf(parent);if(at<0)throw Error('Missing hair root');const g=groupAt(svg,at);return svg.slice(0,g.end-4)+paint+svg.slice(g.end-4);}
function strip(svg){const i=svg.indexOf(marker);if(i<0)return svg;const g=groupAt(svg,i);return svg.slice(0,i)+svg.slice(g.end);}
function validate(svg,file){assertSvgPathCommands(svg,file);const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]),set=new Set(ids);if(ids.length!==set.size)throw Error('Duplicate id '+file);for(const m of svg.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!set.has(m[1]))throw Error('Unresolved ref '+file+' '+m[1]);}
await fs.mkdir(out,{recursive:true});
const baselineFile=path.join(out,'baseline.json');let baseline;
try{baseline=JSON.parse(await read(baselineFile));}catch(e){if(e.code!=='ENOENT')throw e;const files={},targets=[];async function scan(dir){for(const ent of await fs.readdir(dir,{withFileTypes:true})){const f=path.join(dir,ent.name);if(ent.isDirectory())await scan(f);else if(ent.name.endsWith('.svg')){const b=await fs.readFile(f),rel=path.relative(work,f).replaceAll('\\','/');files[rel]=sha(b);if(b.toString().includes(parent)){targets.push(rel);const dest=path.join(out,'before/workspace',rel);await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,b);}}}}await scan(work);const adopted=await fs.readFile(path.join(root,'results/R25/claude/character.svg'));if(files['character.svg']!==sha(adopted))throw Error('Current source differs from adopted R25');baseline={round:'R25',files,targets,manifest:JSON.parse(await read(path.join(work,'compatibility/manifest.json')))};await fs.writeFile(baselineFile,JSON.stringify(baseline,null,2)+'\n');}
const before=await read(path.join(out,'before/workspace/character.svg')),after=revise(before);
await fs.writeFile(path.join(out,'proposed.svg'),after);
for(const [name,svg] of [['before',before],['after',after]]){await sharp(Buffer.from(svg)).png().toFile(path.join(out,name+'.png'));await sharp(Buffer.from(svg),{density:288}).png().toFile(path.join(out,name+'-4x.png'));}
const paper='#eee9e2';
await sharp({create:{width:300,height:246,channels:4,background:paper}}).composite([{input:path.join(out,'before.png'),left:5,top:10},{input:path.join(out,'after.png'),left:155,top:10}]).png().toFile(path.join(out,'normal-before-after.png'));
const crop=async svg=>sharp(Buffer.from(svg),{density:288}).extract({left:30*4,top:96*4,width:72*4,height:34*4}).png().toBuffer();
await sharp({create:{width:592,height:144,channels:4,background:paper}}).composite([{input:await crop(before),left:4,top:4},{input:await crop(after),left:300,top:4}]).png().toFile(path.join(out,'ring-before-after-4x.png'));
if(!process.argv.includes('--apply')){console.log('Preview ready '+out);process.exit(0);}
const evidence={role:'claude',round:'R26',status:'author-only unscored',baselineSha256:baseline.files['character.svg'],changed:[],protected:[],poses:[]};
for(const file of baseline.targets){const b=await read(path.join(out,'before/workspace',file)),a=revise(b);if(strip(a)!==b)throw Error('Nonlocal difference '+file);validate(a,file);const f=path.join(work,file);await fs.writeFile(f,a);await sharp(Buffer.from(a)).png().toFile(f.replace('.svg','.png'));await sharp(Buffer.from(a),{density:216}).png().toFile(f.replace('.svg','-3x.png'));evidence.changed.push({file,sha256:sha(a),bytes:Buffer.byteLength(a),removingR26RestoresBaseline:true});}
const manifest=structuredClone(baseline.manifest);manifest.standardLayerHashes['front-hair']=sha(await fs.readFile(path.join(work,'parts/front-hair.svg')));
for(const [id,p] of Object.entries(manifest.poses)){const b=await fs.readFile(path.join(work,'compatibility',p.layers['front-hair']));p.hashes['front-hair']={sha256:sha(b),bytes:b.length};p.provenance.push({part:'front-hair',iteration:'R26',construction:'Original solid polygon planes in existing copper ring strands: two unequal inner-valley faces, warm reverse faces and short separated tip reflections. No native tracing or silhouette change.',source:'claude-r26-author.mjs'});evidence.poses.push({id,targetGeometryUnchanged:p.targetGeometryHash===baseline.manifest.poses[id].targetGeometryHash,bindingUnchanged:JSON.stringify(p.binding)===JSON.stringify(baseline.manifest.poses[id].binding)});}
manifest.iteration='R26 authored ring inner-turn planes; all original pose/contact and clothing geometry retained.';manifest.codeHashes['claude-r26-author.mjs']=sha(await fs.readFile(fileURLToPath(import.meta.url)));
const contracts=JSON.parse(await read(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json')));manifest.validation={...validateCompatibilityManifest(manifest,contracts),artReview:'Author local 1x/4x visual inspection only; no score.'};if(!manifest.validation.valid)throw Error(JSON.stringify(manifest.validation.errors));await fs.writeFile(path.join(work,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
for(const [file,hash] of Object.entries(baseline.files))if(!baseline.targets.includes(file)){if(sha(await fs.readFile(path.join(work,file)))!==hash)throw Error('Protected changed '+file);evidence.protected.push(file);}
const raw=async svg=>sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer();const a=await raw(before),b=await raw(after);let changed=0,alphaChanged=0;for(let i=0;i<a.length;i+=4){if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3])changed++;if(a[i+3]!==b[i+3])alphaChanged++;}evidence.pixelProof={nativeSize:[140,226],changedPixels:changed,alphaChangedPixels:alphaChanged};evidence.characterSha256=sha(after);evidence.validation=manifest.validation;
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(evidence,null,2)+'\n');console.log(JSON.stringify({targets:evidence.changed.length,protected:evidence.protected.length,poses:evidence.poses.length,pixelProof:evidence.pixelProof,valid:manifest.validation.valid}));

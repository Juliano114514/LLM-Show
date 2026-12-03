// R24: restore the source-confirmed pointed waist-front apron, role-local only.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {wrap} from '../../fashion-character.mjs';
import {assertSvgPathCommands} from '../svg-path-commands.mjs';
import {validateCompatibilityManifest} from '../pose-contracts.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const repo=path.resolve(root,'../..'),draft=path.join(root,'ai-workspace/workspace/gemini');
const frozen=path.join(root,'ai-workspace/runtime/review-rounds/round-83/assets/ai/gemini/v-0df54e3f9acb9e9a');
const out=path.join(root,'results/R24/gemini/author');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),read=f=>fs.readFile(f,'utf8');
const rel=f=>path.relative(root,f).replaceAll('\\','/');
await fs.mkdir(out,{recursive:true});
function group(svg,start){const re=/<\/?g\b[^>]*>/g;re.lastIndex=start;let depth=0,m;while((m=re.exec(svg))){depth+=m[0].startsWith('</')?-1:1;if(!depth)return {start,end:re.lastIndex,svg:svg.slice(start,re.lastIndex)};}throw Error('Unclosed group');}
function component(svg,name){const start=svg.indexOf(`<g data-component="${name}"`);if(start<0)throw Error('Missing '+name);return group(svg,start);}
const componentName='gemini-remake-asymmetric-navy-short-skirt';
const outer='M58.8 95.7C65.3 98.5 74.3 98.9 82 95.7C83.6 101.2 84.3 107.4 85.6 114.8L78.7 122.4L65.1 132L51 126.1C51.6 115.2 54.8 103.5 58.8 95.7Z';
const P=(d,fill,extra='')=>`<path d="${d}" fill="${fill}" ${extra}/>`;
const L=(d,color,width,extra='')=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const defs=`<defs>
 <linearGradient id="gemini-r24-apron-navy" x1=".13" y1=".05" x2=".85" y2=".97"><stop stop-color="#575174"/><stop offset=".41" stop-color="#454063"/><stop offset=".74" stop-color="#3b3659"/><stop offset="1" stop-color="#302e4e"/></linearGradient>
 <linearGradient id="gemini-r24-apron-blue" x1="0" y1=".2" x2="1" y2=".85"><stop stop-color="#58689d"/><stop offset=".48" stop-color="#8492ca"/><stop offset=".8" stop-color="#7378b6"/><stop offset="1" stop-color="#555c91"/></linearGradient>
 <linearGradient id="gemini-r24-apron-gold" x1=".05" y1=".1" x2=".91" y2=".91"><stop stop-color="#aa8c70"/><stop offset=".42" stop-color="#ead0a9"/><stop offset=".7" stop-color="#c5a783"/><stop offset="1" stop-color="#f0d5ad"/></linearGradient>
 <clipPath id="gemini-r24-apron-clip">${P(outer,'white')}</clipPath>
</defs>`;
const paint=P(outer,'url(#gemini-r24-apron-navy)','stroke="#3b3354" stroke-width=".28" stroke-linejoin="round"')+
 `<g clip-path="url(#gemini-r24-apron-clip)">`+
 // The two hip suspension points pull a broad shallow valley. The lower point
 // falls freely; pressure is short at the upper corners, not equal long stripes.
 P('M58.8 99.6C62.3 103.1 64.7 109.3 69.3 110.7C73.5 112 78.5 106.3 82.8 100.5C79.3 108.8 73.8 115.8 69.1 115.4C65.1 115 62.1 108.2 58.8 99.6Z','#29263f','opacity=".74"')+
 P('M59.9 101.5C60.8 108.7 56.8 114.3 54.4 123.1L55.1 125.1C55.2 117.7 61.9 112.9 61.9 107.3Z','#666083','opacity=".54"')+
 P('M68.6 111.2C68.8 116.8 64.2 120 64.1 127.7L65.1 132C65.4 122.2 70.4 117.7 72.6 113.6C70.6 114.7 69.5 113 68.6 111.2Z','#25243c','opacity=".65"')+
 P('M82.2 103.9C78.8 110.6 78.2 115.2 73.4 121.2C77 119.2 81.5 116.5 84.8 113.6C82.4 112.3 83.6 107.8 82.2 103.9Z','#5b527d','opacity=".58"')+
 P('M58.8 99.8Q60.1 101.3 61.3 101.8L59.1 101.8L56.7 105.1Z M81.7 99.5Q80.1 101 78.8 102.8L81.6 102.5L82.8 104.6Z','#7d6e98','opacity=".56"')+
 // Distinct lower facing and narrow turned edge follow the original asymmetric
 // pointed cut. Blue belongs to the front apron, not the long side drapes.
 P('M65.9 121.2L82.7 111.9L83.6 114.5L77.5 121.1L65.1 129.7Z','url(#gemini-r24-apron-blue)')+
 P('M53.9 118.2L65.4 123.5L65.1 129.7L52.8 124.7Z','#363253')+
 P('M65.9 121.2L65.1 129.7L64.5 129.4L65.1 121.8Z','#25243d','opacity=".66"')+
 P('M58.8 98.7C55.4 107 53.3 116 52.8 124.7L64.8 129.8L77.5 121L83.6 114.4L84.8 115.1L78.4 122.2L65.1 131.4L51.5 125.8C52.3 115.7 54.5 105.8 58 98.2Z','url(#gemini-r24-apron-gold)')+
 P('M55 115.1L56.1 115.4L55.6 122.3L65.1 126.6L65 127.6L54.7 123.2Z','url(#gemini-r24-apron-gold)')+
 L('M53.2 124.8L64.8 129.7L77.4 120.9M78.2 120.3L83.2 114.8','#f5dfbf',.17,'opacity=".82"')+
 L('M51.7 125.9L65.1 131.4L78.4 122.2','#80654f',.19,'opacity=".8"')+
 L('M65.4 124.2L65.1 129.4','#acb6e1',.18,'opacity=".52"')+
 // Source-visible tiny stitched four-point mark, separate from metal chain stars.
 P('M57.3 118.4Q57.5 119.7 58.5 119.9Q57.6 120.1 57.5 121.3Q57.3 120.2 56.3 120Q57.3 119.8 57.3 118.4Z','#dbc29d')+
 '</g>';
const newSkirt=`<g data-component="${componentName}"><g data-component="gemini-r24-pointed-front-apron">${defs}${paint}</g></g>`;
function patch(svg){const old=component(svg,componentName);return svg.slice(0,old.start)+newSkirt+svg.slice(old.end);}
function withoutSkirt(svg){const g=component(svg,componentName);return svg.slice(0,g.start)+svg.slice(g.end);}
function validate(svg,file){assertSvgPathCommands(svg,file);const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]),set=new Set(ids);if(ids.length!==set.size)throw Error('Duplicate IDs '+file);for(const r of svg.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!set.has(r[1]))throw Error('Unresolved reference '+r[1]);}
async function save(file,svg,{png=true}={}){validate(svg,file);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,svg);if(png)await sharp(Buffer.from(svg)).png().toFile(file.replace('.svg','.png'));await sharp(Buffer.from(svg),{density:216}).png().toFile(file.replace('.svg','-3x.png'));return {svgSha256:sha(svg),bytes:Buffer.byteLength(svg)};}
const reportBytes=await fs.readFile(path.join(root,'results/R23/gemini/review.json')),feedbackBytes=await fs.readFile(path.join(root,'results/R23/gemini/feedback.md')),signed=JSON.parse(reportBytes);
if(signed.status!=='signed'||signed.inputHash!=='0df54e3f9acb9e9a6c2f8c481a57b3d6697437d71982eb6dec0790c71f3c609c')throw Error('Unexpected R23 source');
const before=await read(path.join(frozen,'character.svg'));if(sha(before)!=='b12a4b1fb0339d9bd607cf52e5147209797879385a40a1f5c0b3cc4ab0b6dfe8')throw Error('Adopted R23 changed');
let baseline;const baselineFile=path.join(out,'baseline.json');
try{baseline=JSON.parse(await read(baselineFile));}catch(e){if(e.code!=='ENOENT')throw e;const files={};async function record(dir){for(const ent of await fs.readdir(dir,{withFileTypes:true})){const file=path.join(dir,ent.name);if(ent.isDirectory())await record(file);else if(ent.name.endsWith('.svg'))files[rel(file)]=sha(await fs.readFile(file));}}await record(path.join(draft,'parts'));await record(path.join(draft,'anatomy-parts'));await record(path.join(draft,'compatibility'));for(const key of ['character.svg','mannequin.svg'])files[rel(path.join(draft,key))]=sha(await fs.readFile(path.join(draft,key)));baseline={files};await fs.writeFile(baselineFile,JSON.stringify(baseline,null,2)+'\n');}
const report={round:84,displayRound:'R24',kind:'Author drawing evidence; not independent scores or publication',source:{round:83,characterSha256:sha(before),reviewSha256:sha(reportBytes),feedbackSha256:sha(feedbackBytes)},finding:'ge23-r-garment pointed waist-front-apron portion',construction:'Original asymmetric pointed front-apron cut, gold bound edge, blue/lilac lower facing, short hip-load pressure and a broad suspended valley. Same original two hip suspension roots/pelvis registration; adopted R23 three-tier white skirt, R22 jewelry, long side drapes and all other components retained.',protected:[],poses:[],references:[]};
for(const file of ['ai-reference/gemini/standard.jpg','ai-reference/gemini/drawing-study/02-garment-parts.png','ai-reference/gemini/drawing-study/03-dressing-sequence.png','workplace/LLM-show-fashion/ai-workspace/runtime/review-rounds/round-83/assets/native/bottom/n2.svg','workplace/LLM-show-fashion/ai-workspace/runtime/review-rounds/round-83/assets/native/bottom/n3.svg'])report.references.push({file,sha256:sha(await fs.readFile(path.join(repo,file))),use:file.includes('/native/')?'Native dark-cloth suspended/pressure face visual calibration only; no source path or paint borrowed.':'Source-confirmed pointed front-apron cut, bound edges, blue facing and dressing order.'});
const after=patch(before);await save(path.join(out,'before.svg'),before);await save(path.join(out,'after.svg'),after);await save(path.join(draft,'character.svg'),after);
const standardBefore=await read(path.join(frozen,'parts/bottom.svg')),standardAfter=patch(standardBefore);await save(path.join(draft,'parts/bottom.svg'),standardAfter);await save(path.join(out,'bottom-before.svg'),standardBefore);await save(path.join(out,'bottom-after.svg'),standardAfter);await save(path.join(out,'apron-alone.svg'),wrap(newSkirt));
const variants=JSON.parse(await read(path.join(draft,'compatibility/manifest.json'))),poseTiles=[];
for(const [id,pose] of Object.entries(variants.poses)){
 const source=await read(path.join(frozen,'compatibility',pose.layers.bottom)),result=patch(source);pose.hashes.bottom=await save(path.join(draft,'compatibility',pose.layers.bottom),result);
 const originalFile=path.join(out,'source',id+'-full-compatible.svg');let fullBefore;
 try{fullBefore=await read(originalFile);}catch(e){if(e.code!=='ENOENT')throw e;const currentFile=path.join(draft,'compatibility',id,'full-compatible.svg');fullBefore=await read(currentFile);if(sha(fullBefore)!==baseline.files[rel(currentFile)])throw Error('Unexpected original composition '+id);await fs.mkdir(path.dirname(originalFile),{recursive:true});await fs.writeFile(originalFile,fullBefore);}
 const fullAfter=patch(fullBefore);await save(path.join(draft,'compatibility',id,'full-compatible.svg'),fullAfter,{png:false});
 if(withoutSkirt(source)!==withoutSkirt(result))throw Error('Non-skirt compatibility change '+id);
 pose.provenance=pose.provenance.filter(v=>v.iteration!=='R24');pose.provenance.push({part:'bottom.waist-front-apron',iteration:'R24',construction:report.construction,nativeBorrowing:'None for this change; native-bottom-2/3 are visual material calibration only.'});
 report.poses.push({id,targetGeometryHash:pose.targetGeometryHash,bottom:pose.hashes.bottom,outsideApronUnchanged:true});
 if(['native-body-2','native-body-1','native-body-5','native-body-3','native-body-6'].includes(id)){const row=poseTiles.length/3;for(const [col,svg] of [await read(path.join(draft,'compatibility',id,'native-reference.svg')),fullBefore,fullAfter].entries())poseTiles.push({input:await sharp(Buffer.from(svg)).png().toBuffer(),left:col*150,top:row*226});}
}
variants.standardLayerHashes.bottom=sha(standardAfter);variants.sourceRound=84;variants.iteration='R24: source-confirmed pointed front apron and lower facing at unchanged hip anchors. R23 three-tier white skirt, R22 chain stars, retained latest hair/tail and all native target geometry preserved.';variants.codeHashes['gemini-r24-author.mjs']=sha(await fs.readFile(fileURLToPath(import.meta.url)));variants.validation={...validateCompatibilityManifest(variants,JSON.parse(await read(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json')))),artReview:'Author direct 1x/6x evidence only; no formal sampling or independent score.'};if(!variants.validation.valid)throw Error(variants.validation.errors.join('\n'));await fs.writeFile(path.join(draft,'compatibility/manifest.json'),JSON.stringify(variants,null,2)+'\n');
for(const [file,hash] of Object.entries(baseline.files)){const changed=file.endsWith('/parts/bottom.svg')||file.endsWith('/full-compatible.svg')||file===rel(path.join(draft,'character.svg'));if(!changed){const actual=sha(await fs.readFile(path.join(root,file)));if(actual!==hash)throw Error('Protected file changed '+file);report.protected.push({file,sha256:actual});}}
if(withoutSkirt(before)!==withoutSkirt(after))throw Error('Outside skirt changed');report.outsideApronExact=true;report.outputCharacterSha256=sha(after);report.validation=variants.validation;
const paper='#f0edf5';await sharp({create:{width:300,height:242,channels:4,background:paper}}).composite([{input:await sharp(Buffer.from(before)).png().toBuffer(),left:5,top:8},{input:await sharp(Buffer.from(after)).png().toBuffer(),left:155,top:8}]).png().toFile(path.join(out,'normal-before-after.png'));
const crop=async svg=>sharp(Buffer.from(svg),{density:432}).extract({left:45*6,top:94*6,width:50*6,height:42*6}).png().toBuffer();await sharp({create:{width:620,height:270,channels:4,background:paper}}).composite([{input:await crop(before),left:5,top:8},{input:await crop(after),left:315,top:8}]).png().toFile(path.join(out,'apron-before-after-6x.png'));
await sharp({create:{width:440,height:1130,channels:4,background:paper}}).composite(poseTiles).png().toFile(path.join(out,'native-before-after-five-poses-1x.png'));
await fs.writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({role:'gemini',round:84,poses:report.poses.length,protected:report.protected.length,output:sha(after),valid:variants.validation.valid}));

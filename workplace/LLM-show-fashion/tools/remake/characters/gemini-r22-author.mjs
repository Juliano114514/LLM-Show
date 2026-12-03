// R22 role-local waist-jewelry drawing. Immutable R21 is the sole source.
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
const frozen=path.join(root,'ai-workspace/runtime/review-rounds/round-81/assets/ai/gemini/v-7bde164b9250b17a');
const out=path.join(root,'results/R22/gemini/author');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const read=f=>fs.readFile(f,'utf8');
const rel=f=>path.relative(root,f).replaceAll('\\','/');
const f=n=>Number(n.toFixed(3));
await fs.mkdir(out,{recursive:true});
function group(svg,start){
 const re=/<\/?g\b[^>]*>/g;re.lastIndex=start;let depth=0,m;
 while((m=re.exec(svg))){depth+=m[0].startsWith('</')?-1:1;if(!depth)return {start,end:re.lastIndex,svg:svg.slice(start,re.lastIndex)};}
 throw Error('Unclosed group');
}
function component(svg,name){const start=svg.indexOf(`<g data-component="${name}"`);if(start<0)throw Error('Missing '+name);return group(svg,start);}
const oldNames=['upper-hip-chain','lower-hip-chain','hip-left-star','hip-right-star','waist-centre-star'].map(n=>'gemini-remake-'+n);
function removeOld(svg){for(const name of oldNames){const g=component(svg,name);svg=svg.slice(0,g.start)+svg.slice(g.end);}return svg;}
function chain(points,count,name){
 const [a,b,c,d]=points;let paint='';
 for(let i=0;i<count;i++){
  const t=i/(count-1),u=1-t;
  const x=u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],y=u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1];
  const dx=3*u*u*(b[0]-a[0])+6*u*t*(c[0]-b[0])+3*t*t*(d[0]-c[0]),dy=3*u*u*(b[1]-a[1])+6*u*t*(c[1]-b[1])+3*t*t*(d[1]-c[1]);
  const angle=Math.atan2(dy,dx)*180/Math.PI,ry=i%2?.24:.42;
  paint+=`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(angle)})"><ellipse rx=".74" ry="${ry}" cy=".21" fill="none" stroke="#242139" stroke-width=".42" opacity=".5"/><ellipse rx=".74" ry="${ry}" fill="none" stroke="#8c7053" stroke-width=".36"/><path d="M-.63 -.02Q-.4 -${f(ry+.08)} .16 -${ry}" fill="none" stroke="#f4dcaa" stroke-width=".15" stroke-linecap="round"/></g>`;
 }
 return `<g data-component="gemini-r22-${name}">${paint}</g>`;
}
function star(name,x,y,r,lean=0){
 const shape='M0 -1C.13 -.43 .23 -.17 .88 0C.25 .15 .17 .37 0 1C-.15 .39 -.27 .17 -.88 0C-.27 -.17 -.15 -.42 0 -1Z';
 return `<g data-component="gemini-r22-${name}" transform="translate(${x} ${y}) rotate(${lean}) scale(${r})">
 <path d="${shape}" transform="translate(.07 .1)" fill="#24203b" opacity=".47"/>
 <path d="${shape}" fill="#bd9c75" stroke="#71604f" stroke-width=".055"/>
 <g transform="scale(.88)"><path d="M0 -1C.13 -.43 .23 -.17 .88 0L.025 -.035Z" fill="#edcff2"/><path d="M.88 0C.25 .15 .17 .37 0 1L.025 -.035Z" fill="#a18be0"/><path d="M0 1C-.15 .39 -.27 .17 -.88 0L.025 -.035Z" fill="#85c6e1"/><path d="M-.88 0C-.27 -.17 -.15 -.42 0 -1L.025 -.035Z" fill="#d3e2f4"/>
 <path d="M-.82 -.014L.025 -.035L.01 -.91M.025 -.035L.8 0M.025 -.035L.004 .8" fill="none" stroke="#f9eaff" stroke-width=".024"/>
 <path d="M-.82 -.014Q-.23 -.19 0 -.94M.83 .012Q.2 .19 .015 .88" fill="none" stroke="#f8e2ad" stroke-width=".035"/>
 <path d="M.08 .045L.64 .06Q.23 .2 .09 .51Z" fill="#c6b7f0" opacity=".7"/></g></g>`;
}
const jewelry=`<g data-component="gemini-r22-waist-jewelry">
 <path d="M58 99.8Q57.9 100.8 57.4 102.1M82.2 100.4L83.0 102.9" fill="none" stroke="#2c2540" stroke-width=".9" stroke-linecap="round" opacity=".55"/>
 ${chain([[57.9,100.8],[65,104.9],[75,105.1],[82.3,101.4]],19,'upper-linked-chain')}
 ${chain([[57.9,100.8],[62.3,112.1],[76.1,113.2],[82.3,101.4]],23,'lower-linked-chain')}
 ${chain([[57.6,102.1],[56.8,104.4],[55.8,106.4],[55.6,108.4]],5,'left-hanging-links')}
 ${chain([[82.7,102.9],[84.0,104],[84.5,104.8],[84.5,106]],4,'right-hanging-links')}
 ${star('left-clasp-star',57.9,100.8,2.35,-9)}
 ${star('centre-clasp-star',70.1,104.0,1.85,0)}
 ${star('right-clasp-star',82.3,101.4,2.55,8)}
 ${star('left-hanging-star',55.6,111.5,3.15,-8)}
 ${star('right-hanging-star',84.5,110.4,4.4,7)}
</g>`;
function patch(svg){
 const stripped=removeOld(svg),last=component(stripped,'gemini-remake-right-hanging-lined-panel');
 const after=stripped.slice(0,last.end)+jewelry+stripped.slice(last.end);
 if(after.replace(jewelry,'')!==stripped)throw Error('Out-of-area edit');
 return after;
}
function validate(svg,file){
 assertSvgPathCommands(svg,file);
 const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]),set=new Set(ids);
 if(ids.length!==set.size)throw Error('Duplicate id '+file);
 for(const ref of svg.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!set.has(ref[1]))throw Error('Unresolved '+ref[1]);
}
async function save(file,svg,{png=true}={}){
 validate(svg,file);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,svg);
 if(png)await sharp(Buffer.from(svg)).png().toFile(file.replace('.svg','.png'));
 await sharp(Buffer.from(svg),{density:216}).png().toFile(file.replace('.svg','-3x.png'));
 return {svgSha256:sha(svg),bytes:Buffer.byteLength(svg)};
}
const reportFile=path.join(root,'results/R21/gemini/review.json'),feedbackFile=path.join(root,'results/R21/gemini/feedback.md');
const reportBytes=await fs.readFile(reportFile),feedbackBytes=await fs.readFile(feedbackFile),report=JSON.parse(reportBytes);
if(report.reportStatus!=='signed'||report.inputHash!=='7bde164b9250b17a5ae0111149f4eb544cb95badd8bde4f70e02daf273f0e66a')throw Error('Unexpected adopted R21 input');
const before=await read(path.join(frozen,'character.svg'));
if(sha(before)!=='e4cea21e8936699b9894389773358b23e155f6a0800355f7b7d02963b4b908dd')throw Error('Retained R21 character changed');
const baselineFile=path.join(out,'baseline.json');let baseline;
try{baseline=JSON.parse(await read(baselineFile));}catch(e){
 if(e.code!=='ENOENT')throw e;const files={};
 async function record(dir){for(const ent of await fs.readdir(dir,{withFileTypes:true})){const file=path.join(dir,ent.name);if(ent.isDirectory())await record(file);else if(ent.name.endsWith('.svg'))files[rel(file)]=sha(await fs.readFile(file));}}
 await record(path.join(draft,'parts'));await record(path.join(draft,'anatomy-parts'));await record(path.join(draft,'compatibility'));
 for(const key of ['character.svg','mannequin.svg'])files[rel(path.join(draft,key))]=sha(await fs.readFile(path.join(draft,key)));
 baseline={files};await fs.writeFile(baselineFile,JSON.stringify(baseline,null,2)+'\n');
}
const evidence={round:'R22',kind:'role-local author proof, no score or shared publication',source:{round:81,characterSha256:sha(before),reportSha256:sha(reportBytes),feedbackSha256:sha(feedbackBytes)},findingPart:'GE21-04 waist star/chain portion only; shoe portion remains',sourceConfirmedNodes:'01 original standard plus04-accessories: three top clasps, two hanging stars; no inferred extra stars',unchanged:[],compatibility:[]};
await save(path.join(out,'before.svg'),before);const after=patch(before);await save(path.join(out,'after.svg'),after);await save(path.join(draft,'character.svg'),after);
await save(path.join(draft,'parts/bottom.svg'),patch(await read(path.join(frozen,'parts/bottom.svg'))));
await save(path.join(out,'bottom-before.svg'),await read(path.join(frozen,'parts/bottom.svg')));
await save(path.join(out,'bottom-after.svg'),await read(path.join(draft,'parts/bottom.svg')));
await save(path.join(out,'waist-jewelry.svg'),wrap(jewelry));
const manifest=JSON.parse(await read(path.join(draft,'compatibility/manifest.json'))),poseProof=[];
for(const [id,pose] of Object.entries(manifest.poses)){
 const from=path.join(frozen,'compatibility',pose.layers.bottom),to=path.join(draft,'compatibility',pose.layers.bottom);
 const source=await read(from),result=patch(source);pose.hashes.bottom=await save(to,result);
 // Publication freezes actual layer inputs, not the convenience full preview.
 // Retain its verified pre-R22 local composition under this round's author proof.
 const originalPreview=path.join(out,'source',id+'-full-compatible.svg');let fullBefore;
 try{fullBefore=await read(originalPreview);}catch(e){
  if(e.code!=='ENOENT')throw e;
  const currentPreview=path.join(draft,'compatibility',id,'full-compatible.svg');
  fullBefore=await read(currentPreview);if(sha(fullBefore)!==baseline.files[rel(currentPreview)])throw Error('Unexpected pre-R22 preview '+id);
  await fs.mkdir(path.dirname(originalPreview),{recursive:true});await fs.writeFile(originalPreview,fullBefore);
 }
 const fullAfter=patch(fullBefore);
 await save(path.join(draft,'compatibility',id,'full-compatible.svg'),fullAfter,{png:false});
 pose.provenance=pose.provenance.filter(p=>p.iteration!=='R22');pose.provenance.push({part:'bottom.waist-jewelry',iteration:'R22',construction:'Own linked chain ovals, clasp contact shadows, three upper clasps and two hanging faceted stars per original visible accessories. Drawn in front of own drapes at the same existing pelvis coordinates. Native paths/paint and all body, garment, hand and shoe geometry retained.'});
 evidence.compatibility.push({id,targetGeometryHash:pose.targetGeometryHash,bottom:pose.hashes.bottom,oldJewelryRemovalExact:result.replace(jewelry,'')===removeOld(source)});
 if(['native-body-1','native-body-6','native-body-8','native-body-9'].includes(id)){
  const row=poseProof.length/2;poseProof.push({input:await sharp(Buffer.from(fullBefore)).png().toBuffer(),left:0,top:row*226},{input:await sharp(Buffer.from(fullAfter)).png().toBuffer(),left:150,top:row*226});
 }
}
manifest.standardLayerHashes.bottom=sha(await fs.readFile(path.join(draft,'parts/bottom.svg')));manifest.sourceRound=82;
manifest.iteration='R22: source-confirmed waist-chain and five-star nodes, own localized metal drawing; exact adopted R21 hair, tail volume, body, hands and all other garments retained.';
manifest.codeHashes['gemini-r22-author.mjs']=sha(await fs.readFile(fileURLToPath(import.meta.url)));
manifest.validation={...validateCompatibilityManifest(manifest,JSON.parse(await read(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json')))),artReview:'Author local visual evidence only. No formal sample or independent scores.'};
if(!manifest.validation.valid)throw Error(manifest.validation.errors.join('\n'));
await fs.writeFile(path.join(draft,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
for(const [file,hash] of Object.entries(baseline.files)){
 const allowed=file.endsWith('/parts/bottom.svg')||file.endsWith('/full-compatible.svg')||file===rel(path.join(draft,'character.svg'));
 if(!allowed){const current=sha(await fs.readFile(path.join(root,file)));if(current!==hash)throw Error('Protected source changed '+file);evidence.unchanged.push({file,sha256:current});}
}
evidence.outputSha256=sha(after);evidence.outsideJewelryUnchanged=after.replace(jewelry,'')===removeOld(before);evidence.validation=manifest.validation;
const paper='#f0edf5',normal=[];for(const [i,svg] of [before,after].entries())normal.push({input:await sharp(Buffer.from(svg)).png().toBuffer(),left:i*150+5,top:8});
await sharp({create:{width:300,height:242,channels:4,background:paper}}).composite(normal).png().toFile(path.join(out,'normal-before-after.png'));
const crop=async svg=>sharp(Buffer.from(svg),{density:576}).extract({left:50*8,top:95*8,width:41*8,height:23*8}).png().toBuffer();
await sharp({create:{width:672,height:200,channels:4,background:paper}}).composite([{input:await crop(before),left:4,top:8},{input:await crop(after),left:340,top:8}]).png().toFile(path.join(out,'waist-before-after-8x.png'));
await sharp({create:{width:290,height:904,channels:4,background:paper}}).composite(poseProof).png().toFile(path.join(out,'four-compatible-poses-1x.png'));
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify({role:'gemini',round:'R22',sha256:sha(after),poses:evidence.compatibility.length,protectedSVGs:evidence.unchanged.length,valid:manifest.validation.valid}));

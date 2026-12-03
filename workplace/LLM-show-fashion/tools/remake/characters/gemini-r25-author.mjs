// Final R25: source-confirmed small white upper-arm frills, role-local only.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {wrap} from '../../fashion-character.mjs';
import {assertSvgPathCommands} from '../svg-path-commands.mjs';
import {validateCompatibilityManifest} from '../pose-contracts.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),repo=path.resolve(root,'../..');
const draft=path.join(root,'ai-workspace/workspace/gemini'),out=path.join(root,'results/R25/gemini/author');
const frozen=path.join(root,'ai-workspace/runtime/review-rounds/round-84/assets/ai/gemini/v-20ef9d992db44d44');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),read=f=>fs.readFile(f,'utf8'),rel=f=>path.relative(root,f).replaceAll('\\','/');
const contracts=JSON.parse(await read(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json')));
await fs.mkdir(out,{recursive:true});
function group(svg,start){const re=/<\/?g\b[^>]*>/g;re.lastIndex=start;let depth=0,m;while((m=re.exec(svg))){depth+=m[0].startsWith('</')?-1:1;if(!depth)return {start,end:re.lastIndex,svg:svg.slice(start,re.lastIndex)};}throw Error('Unclosed group');}
function component(svg,name){const start=svg.indexOf(`<g data-component="${name}"`);if(start<0)throw Error('Missing '+name);return group(svg,start);}
const P=(d,fill,extra='')=>`<path d="${d}" fill="${fill}" ${extra}/>`;
const L=(d,c,w,extra='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const standardNames=['gemini-remake-folded-upper-arm-ruffle','gemini-remake-presenting-upper-arm-ruffle'];
const compatibleNames=['gemini-remake-screenLeft-upper-ruffle','gemini-remake-screenRight-upper-ruffle'];
function names(svg){return svg.includes(`data-component="${standardNames[0]}"`)?standardNames:compatibleNames;}
const pt=v=>v.point||v;
function direction(name,opening,poseId){
 const angle=Number(opening.match(/rotate\(([-\d.]+)/)?.[1]);if(!Number.isFinite(angle))throw Error('Missing retained band angle');
 let elbow,wrist,source;
 if(name===standardNames[0]){elbow=[53,95.8];wrist=[48.25,66.6];source='existing standard-left geminiR07SleeveLoad registration';}
 else if(name===standardNames[1]){elbow=[94.4,84.6];wrist=[111.35,76.05];source='existing standard-presenting geminiElbowCompression registration';}
 else {const side=name===compatibleNames[0]?'screenLeft':'screenRight',a=contracts.poses[poseId].anchors.upper[side];elbow=pt(a.elbow);wrist=pt(a.handAttachment);source=poseId+'/'+side+' existing native elbow and measured hand-attachment parcel';}
 const radians=angle*Math.PI/180,projection=(wrist[0]-elbow[0])*Math.cos(radians)+(wrist[1]-elbow[1])*Math.sin(radians);
 return {side:projection<0?-1:1,elbow,wrist,angle,source};
}
function bandPaint(name,side){
 const id='gemini-r25-'+name;
 const frill='M-4.45 -1.9C-5 -2.7 -5.25 -3.3 -5.3 -3.85Q-4.6 -4.2 -3.95 -4.05C-3.35 -4.8 -2.5 -4.6 -1.95 -4.65Q-.9 -5.25 .1 -4.95Q1.25 -5.3 2.1 -4.65Q3.45 -4.9 4.05 -4.1Q4.8 -4.05 5.15 -3.65C4.8 -3 4.2 -2.55 3.95 -1.8C1.1 -1.1 -1.3 -1.1 -4.45 -1.9Z';
 const shell='M-4.05 -1.85C-1.9 -1.1 2.5 -1.2 4.05 -1.8C3.75 -.15 3.85 1.5 4.15 2.85C1.5 3.45 -1.8 3.5 -4.25 2.65C-4.7 1 -4.35 -.65 -4.05 -1.85Z';
 return `<g data-component="gemini-r25-white-gathered-band" transform="scale(${side} 1)"><defs>
 <linearGradient id="${id}-front" x1=".05" y1=".1" x2=".98" y2=".65"><stop stop-color="#c1a9ca"/><stop offset=".3" stop-color="#f2e6f2"/><stop offset=".62" stop-color="#fff8fb"/><stop offset=".85" stop-color="#e9d8e9"/><stop offset="1" stop-color="#c1a8c9"/></linearGradient>
 <clipPath id="${id}-frill-clip">${P(frill,'white')}</clipPath><clipPath id="${id}-body-clip">${P(shell,'white')}</clipPath>
 </defs>`+
 // The upper fan gathers into a small elliptical seam. Short, unequal dark
 // returns reveal the back of individual folds instead of one wide dark cap.
 P(frill,`url(#${id}-front)`,'stroke="#ac8eb4" stroke-width=".2" stroke-linejoin="round"')+
 `<g clip-path="url(#${id}-frill-clip)">`+
 P('M-4.9 -3.85Q-4.25 -3.25 -3.15 -1.6L-2.4 -1.45C-3.0 -2.9 -3.3 -3.3 -3.45 -4.35Z M-1.95 -4.65Q-1.65 -3.25 -.25 -1.3L.5 -1.3C-.4 -2.75 -.05 -3.8 .1 -4.95Z M2.1 -4.65C1.45 -3.7 2.4 -2.85 2.05 -1.45L3.15 -1.6C2.8 -2.95 3.65 -3.4 3.4 -4.45Z M4.85 -3.8Q4 -3 3.4 -1.65L4.25 -1.85L5.25 -3.6Z','#bda0c7')+
 P('M-3.7 -4.1Q-2.65 -3.4 -2 -1.5L-1.3 -1.35Q-2.15 -3.1 -1.95 -4.4Z M.45 -4.75Q.25 -3.3 .95 -1.35L1.8 -1.45C1 -2.75 1.15 -3.85 1.6 -4.7Z','#fff9fb')+
 L('M-4.75 -3.84Q-4.2 -4 -3.9 -3.87 M-2.8 -4.49Q-2.3 -4.57 -2 -4.45 M-.7 -4.95Q-.2 -5.05 .1 -4.84 M2.45 -4.59Q3 -4.64 3.35 -4.39','#fffafb',.18)+
 '</g>'+
 P('M-4.1 -1.92C-1.9 -2.65 2.6 -2.45 4.08 -1.84C2.4 -1.05 -1.9 -.94 -4.1 -1.92Z','#ac91b8')+
 P(shell,`url(#${id}-front)`,'stroke="#ac91b4" stroke-width=".19"')+
 `<g clip-path="url(#${id}-body-clip)">`+
 // The forearm-facing flank has small compression pockets. The other side
 // receives one longer, softer face; neither changes an arm or sleeve joint.
 P('M-2.2 -1.45C-2.3 -.1 -3.3 1.6 -2.9 2.99L-1.3 3.15C-2.6 1.65 -1.45 .1 -1.6 -1.35Z M2.8 -.8Q3.95 -.1 4.02 .6Q3.1 .8 2.65 1.4L3.8 1.1Q3.2 1.85 3.25 2.45L4.3 2.85L4.45 -.8Z','#c1a6ca')+
 P('M-.85 -.85Q-.1 .75 -.8 2.8Q.4 2.5 .65 3.17C-.15 1.45 1.05 .35 .45 -1.18Z','#fffafb')+
 P('M1.8 -1.4C1.2 .4 1.7 2.1 1.55 3.2L2.35 3.05C2.5 1.2 2.1 -.05 2.7 -1.55Z','#8b76b5')+
 L('M2.28 -1.28C1.95 .2 2.2 1.8 2.05 2.82','#bdacd9',.16)+
 P('M-4.35 1.95C-2.7 2.68 .9 3.18 4.16 2.12L4.2 2.9C1.55 3.55 -1.9 3.5 -4.25 2.65Z','#d8c0db')+
 L('M-3.9 2.45C-1.8 3.1 .6 3.28 3.65 2.6','#fff9fb',.18)+
 L('M2.95 .5Q3.5 .38 3.87 .67 M3.12 1.55Q3.6 1.38 3.91 1.72','#af91bb',.16)+
 '</g>'+
 L('M-3.9 -1.83C-1.65 -1.05 2.05 -1.17 3.96 -1.81','#fff6fa',.22)+
 '</g>';
}
function patch(svg,poseId){
 const ledgers=[];
 for(const name of names(svg)){
  const old=component(svg,name),opening=old.svg.slice(0,old.svg.indexOf('>')+1),load=direction(name,opening,poseId);
  const replacement=opening+bandPaint(name,load.side)+'</g>';
  svg=svg.slice(0,old.start)+replacement+svg.slice(old.end);ledgers.push({name,openingUnchanged:true,opening,...load});
 }
 return {svg,ledgers};
}
function withoutBands(svg){for(const n of names(svg)){const g=component(svg,n);svg=svg.slice(0,g.start)+svg.slice(g.end);}return svg;}
function validate(svg,file){assertSvgPathCommands(svg,file);const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]),set=new Set(ids);if(ids.length!==set.size)throw Error('Duplicate IDs '+file);for(const r of svg.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!set.has(r[1]))throw Error('Unresolved '+r[1]);}
async function save(file,svg,{png=true}={}){validate(svg,file);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,svg);if(png)await sharp(Buffer.from(svg)).png().toFile(file.replace('.svg','.png'));await sharp(Buffer.from(svg),{density:216}).png().toFile(file.replace('.svg','-3x.png'));return {svgSha256:sha(svg),bytes:Buffer.byteLength(svg)};}
const reviewBytes=await fs.readFile(path.join(root,'results/R24/gemini/review.json')),feedbackBytes=await fs.readFile(path.join(root,'results/R24/gemini/feedback.md')),review=JSON.parse(reviewBytes);
if(review.status!=='signed'||review.inputHash!=='20ef9d992db44d44c5dd89692f1df36120183fe50d677cb58bcf7b973a99186e')throw Error('Unexpected adopted R24');
const before=await read(path.join(frozen,'character.svg'));if(sha(before)!=='b0e38f6d820c7dcf5a527d7c5b89e62cbc6c2b1735481d7483a4bb86615f4e23')throw Error('Adopted character drift');
let baseline;const baselineFile=path.join(out,'baseline.json');try{baseline=JSON.parse(await read(baselineFile));}catch(e){if(e.code!=='ENOENT')throw e;const files={};async function record(dir){for(const ent of await fs.readdir(dir,{withFileTypes:true})){const file=path.join(dir,ent.name);if(ent.isDirectory())await record(file);else if(ent.name.endsWith('.svg'))files[rel(file)]=sha(await fs.readFile(file));}}await record(path.join(draft,'parts'));await record(path.join(draft,'anatomy-parts'));await record(path.join(draft,'compatibility'));for(const name of ['character.svg','mannequin.svg'])files[rel(path.join(draft,name))]=sha(await fs.readFile(path.join(draft,name)));baseline={files};await fs.writeFile(baselineFile,JSON.stringify(baseline,null,2)+'\n');}
const report={round:85,displayRound:'R25',kind:'Final authorized role-local author drawing; no score, sample or publication',finding:'ge24-r-garment upper-arm white small-frill and return portion',source:{round:84,characterSha256:sha(before),reviewSha256:sha(reviewBytes),feedbackSha256:sha(feedbackBytes)},construction:'Two original white arm-cuff fan frills, narrow reverse lip, soft cylindrical faces, source-visible violet binding and short compression pockets. Original group transform/attachment retained exactly. Compression side follows forearm projection in each preserved local band axis.',references:[],protected:[],poses:[]};
for(const file of ['ai-reference/gemini/standard.jpg','ai-reference/gemini/drawing-study/02-garment-parts.png','ai-reference/gemini/drawing-study/03-dressing-sequence.png','workplace/LLM-show-fashion/ai-workspace/runtime/review-rounds/round-84/assets/native/top/n1.svg','workplace/LLM-show-fashion/ai-workspace/runtime/review-rounds/round-84/assets/native/top/n7.svg'])report.references.push({file,sha256:sha(await fs.readFile(path.join(repo,file))),use:file.includes('/native/')?'Actual native white-cloth pressure/return visual reference only. No source geometry/paint borrowed.':'Source-confirmed white cuff, small fan frills, violet binding and gesture.'});
const standard=patch(before);report.standard=standard.ledgers;await save(path.join(out,'before.svg'),before);await save(path.join(out,'after.svg'),standard.svg);await save(path.join(draft,'character.svg'),standard.svg);
const topBefore=await read(path.join(frozen,'parts/top.svg')),topAfter=patch(topBefore).svg;await save(path.join(draft,'parts/top.svg'),topAfter);await save(path.join(out,'top-before.svg'),topBefore);await save(path.join(out,'top-after.svg'),topAfter);
const isolated=standardNames.map(n=>component(topAfter,n).svg).join('');await save(path.join(out,'white-bands-alone.svg'),wrap(isolated));
const variants=JSON.parse(await read(path.join(draft,'compatibility/manifest.json'))),poseTiles=[];
for(const [id,pose] of Object.entries(variants.poses)){
 const source=await read(path.join(frozen,'compatibility',pose.layers.top)),changed=patch(source,id);pose.hashes.top=await save(path.join(draft,'compatibility',pose.layers.top),changed.svg);
 const originalFile=path.join(out,'source',id+'-full-compatible.svg');let fullBefore;try{fullBefore=await read(originalFile);}catch(e){if(e.code!=='ENOENT')throw e;const currentFile=path.join(draft,'compatibility',id,'full-compatible.svg');fullBefore=await read(currentFile);if(sha(fullBefore)!==baseline.files[rel(currentFile)])throw Error('Unexpected pre-R25 preview '+id);await fs.mkdir(path.dirname(originalFile),{recursive:true});await fs.writeFile(originalFile,fullBefore);}
 const fullAfter=patch(fullBefore,id).svg;await save(path.join(draft,'compatibility',id,'full-compatible.svg'),fullAfter,{png:false});if(withoutBands(source)!==withoutBands(changed.svg))throw Error('Outside cuff drift '+id);
 pose.provenance=pose.provenance.filter(v=>v.iteration!=='R25');pose.provenance.push({part:'top.upper-arm-white-cuffs',iteration:'R25',construction:report.construction,nativeBorrowing:'None in this change; source native-top-1/7 are visual references only.'});report.poses.push({id,targetGeometryHash:pose.targetGeometryHash,top:pose.hashes.top,bands:changed.ledgers,outsideBandsExact:true});
 if(['native-body-1','native-body-2','native-body-3','native-body-5','native-body-7'].includes(id)){const row=poseTiles.length/3;for(const [col,svg] of [await read(path.join(draft,'compatibility',id,'native-reference.svg')),fullBefore,fullAfter].entries())poseTiles.push({input:await sharp(Buffer.from(svg)).png().toBuffer(),left:col*150,top:row*226});}
}
variants.standardLayerHashes.top=sha(topAfter);variants.sourceRound=85;variants.iteration='R25 final: source-confirmed small white cuff frills and return. All original cuff attachment transforms and native target geometry retained; adopted R24 pointed apron/R23 white skirt/R22 chain stars, hair, hands and pose unchanged.';variants.codeHashes['gemini-r25-author.mjs']=sha(await fs.readFile(fileURLToPath(import.meta.url)));variants.validation={...validateCompatibilityManifest(variants,contracts),artReview:'Author directly viewed 1x/6x evidence only; no formal sample, independent score or extra round.'};if(!variants.validation.valid)throw Error(variants.validation.errors.join('\n'));await fs.writeFile(path.join(draft,'compatibility/manifest.json'),JSON.stringify(variants,null,2)+'\n');
for(const [file,hash] of Object.entries(baseline.files)){const changed=file.endsWith('/parts/top.svg')||file.endsWith('/full-compatible.svg')||file===rel(path.join(draft,'character.svg'));if(!changed){const actual=sha(await fs.readFile(path.join(root,file)));if(actual!==hash)throw Error('Protected file drift '+file);report.protected.push({file,sha256:actual});}}
if(withoutBands(before)!==withoutBands(standard.svg))throw Error('Outside standard cuff drift');report.outsideBandsExact=true;report.outputCharacterSha256=sha(standard.svg);report.validation=variants.validation;
const paper='#f0edf5';await sharp({create:{width:300,height:242,channels:4,background:paper}}).composite([{input:await sharp(Buffer.from(before)).png().toBuffer(),left:5,top:8},{input:await sharp(Buffer.from(standard.svg)).png().toBuffer(),left:155,top:8}]).png().toFile(path.join(out,'normal-before-after.png'));
const tiles=[];for(const [row,box] of [[48,62,17,17],[80,60,19,19]].entries())for(const [col,svg] of [before,standard.svg,topBefore,topAfter].entries()){const [x,y,w,h]=box;tiles.push({input:await sharp(Buffer.from(svg),{density:432}).extract({left:x*6,top:y*6,width:w*6,height:h*6}).png().toBuffer(),left:col*124+5,top:row*126+6});}await sharp({create:{width:496,height:252,channels:4,background:paper}}).composite(tiles).png().toFile(path.join(out,'white-cuffs-before-after-6x.png'));
await sharp({create:{width:440,height:1130,channels:4,background:paper}}).composite(poseTiles).png().toFile(path.join(out,'native-before-after-five-poses-1x.png'));
await fs.writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({role:'gemini',round:85,poses:report.poses.length,protected:report.protected.length,output:sha(standard.svg),valid:variants.validation.valid}));

// Qwen R23 garment production: two separately gathered ivory petticoat tiers.
// Uses the exact adopted R22 standard and native-target art, not old generators.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {wrap,strip,namespace,order} from '../../fashion-character.mjs';
import {assertSvgPathCommands} from '../svg-path-commands.mjs';
import {validateCompatibilityManifest} from '../pose-contracts.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const role=path.join(root,'ai-workspace/workspace/qwen'),compat=path.join(role,'compatibility'),runtime=path.join(root,'ai-workspace/runtime');
const out=path.join(root,'results/R23/qwen/author');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),read=f=>fs.readFile(f,'utf8');
const png=(svg,s=1)=>sharp(Buffer.from(svg),{density:72*s}).png().toBuffer();
const p=(d,fill,stroke='none',w=.2,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const l=(d,c,w=.2,extra='')=>p(d,'none',c,w,extra);
function group(svg,attribute,value){const m=new RegExp(`<g\\b[^>]*\\b${attribute}="${value}"[^>]*>`).exec(svg);if(!m)throw Error('Missing '+value);const tags=/<\/?g\b[^>]*>/g;tags.lastIndex=m.index;let n=0,t;while((t=tags.exec(svg))){n+=t[0].startsWith('</')?-1:1;if(!n)return{start:m.index,end:tags.lastIndex,text:svg.slice(m.index,tags.lastIndex)};}throw Error('Unclosed '+value);}
function replace(svg,g,s){return svg.slice(0,g.start)+s+svg.slice(g.end);}
function valid(svg,name){assertSvgPathCommands(svg,name);if(/<image\b|<script\b|<foreignObject\b|\son\w+\s*=|data:image\//i.test(svg))throw Error('Unexpected content '+name);const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);if(new Set(ids).size!==ids.length)throw Error('Duplicate IDs '+name);for(const m of svg.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!ids.includes(m[1]))throw Error('Unresolved '+m[1]);}
async function allFiles(dir){const a=[];for(const e of await fs.readdir(dir,{withFileTypes:true})){const f=path.join(dir,e.name);if(e.isDirectory())a.push(...await allFiles(f));else a.push(f);}return a;}
async function protectedAssets(){const a={};for(const d of ['parts','anatomy-parts','compatibility'])for(const f of await allFiles(path.join(role,d))){const rel=path.relative(role,f).replaceAll('\\','/');if(!rel.endsWith('.svg')||rel==='parts/bottom.svg'||/^compatibility\/[^/]+\/(?:parts\/bottom|full-compatible)\.svg$/.test(rel))continue;a[rel]=sha(await fs.readFile(f));}return a;}
const oldOutline='M24.7 192.1C35.6 196.4 44.2 196.7 55.3 198C71 196.4 91 198.5 115.6 191.8L117.1 196C113.6 200.2 109.4 203.6 103.2 203.5C98.8 205 92.9 206.5 87.9 204.3C83.7 205.2 79.9 204.2 76 202.7C72.2 202.7 68.5 201.4 64.3 202.1C59.9 204.9 54.7 205.2 50.3 204.4C45.2 207 41.2 204.7 37.5 204.8C32.4 203.5 27.7 200.4 24.1 197.6Z';
const seam='M24.8 195.8C31.4 198.1 37.9 200.2 44.8 200.8C50.7 202.1 57.9 201.1 64.4 199.8C70.4 198.1 75.3 199.9 81 200.9C86.7 202 93 201.9 98.9 200.4C106.1 201.1 112.8 198.7 116.6 195.4';
function twoTiers(){
 const upper='M24.7 192.1C35.6 196.4 44.2 196.7 55.3 198C71 196.4 91 198.5 115.6 191.8L116.6 195.4C112.8 198.7 106.1 201.1 98.9 200.4C93 201.9 86.7 202 81 200.9C75.3 199.9 70.4 198.1 64.4 199.8C57.9 201.1 50.7 202.1 44.8 200.8C37.9 200.2 31.4 198.1 24.8 195.8Z';
 const lowerFolds=[
  'M29.1 196.6C30 198.3 30.6 200 32.4 201.2L34.6 202.6C33.3 200.2 32.5 198.6 32.4 197.7Z',
  'M40.7 199.9C41.9 201.6 43.1 203.8 44.7 205.1L47.3 205.3C45.5 202.9 44.3 201.6 44 200.8Z',
  'M54 201.3C55.4 202.3 55.5 203.4 56.1 205.3L59.5 204.5C58 202.9 58.2 202.5 58.2 200.9Z',
  'M69.7 199.3C70.7 200.4 70.9 202 71.7 202.4L74 202.8C73.2 201.5 72.8 200.8 72.5 199.6Z',
  'M84.6 201.3C85.7 202.7 86.3 204.4 87.7 205L90.2 205C88.7 203.6 88.8 202.2 88.7 201.7Z',
  'M98.7 200.4C100 201.1 100.1 202.6 101 203.8L103.9 203.7C102.7 202.2 102.8 201.9 102.6 200.4Z',
  'M110.1 198.8C111.3 199.1 111.6 199.2 112.4 200.3L114 198.6L113.6 197.3Z'
 ];
 const upperFolds=[
  'M29.8 193.9C30.4 195.4 30.9 196.8 31.9 198.5L34.1 199.2C33.1 197.5 32.9 195.6 33 195Z',
  'M41.5 196.5C42 197.9 43 199.7 44.5 200.8L47 201.1C45.9 199.5 45.6 197.8 45.8 196.9Z',
  'M54.4 197.9C54.6 199 55.1 200.6 55.9 201.2L58.2 200.9C57 199.5 57.2 198.5 57.2 197.7Z',
  'M65.9 197.2C66.5 198.4 67.6 199.1 68.7 199.1L71 199.4C69.2 198.8 69.1 197.8 69.2 197.4Z',
  'M79.7 197.8C80 199.2 80.4 200.1 81.7 201.1L84.6 201.8C83.2 200.5 82.8 198.6 83 197.9Z',
  'M94.2 196.7C94.5 198.2 95.6 199.6 96.4 200.9L99.1 200.5C97.8 198.9 97.3 197.8 97.4 196.1Z',
  'M107.2 194.8C107.7 196.3 108.8 197.7 109.7 198.9L111.7 198.2C110.5 196.7 110 195.7 110.1 194.1Z'
 ];
 const defs=`<defs><clipPath id="qwen-r23-original-petticoat-outline">${p(oldOutline,'#fff')}</clipPath><clipPath id="qwen-r23-upper-tier">${p(upper,'#fff')}</clipPath><linearGradient id="qwen-r23-lower-ivory" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b8bdd5"/><stop offset=".52" stop-color="#e8e5f2"/><stop offset="1" stop-color="#faf3fc"/></linearGradient></defs>`;
 const lower=`<g data-component="qwen-r23-lower-gathered-tier">${p(oldOutline,'url(#qwen-r23-lower-ivory)')}${lowerFolds.map(d=>p(d,'#aeb5d1','none',0,'opacity=".83"')).join('')}${l('M35.4 199.8Q35.9 202.4 37.9 203.9M49.8 201.2Q50 203.1 51.3 204.1M61.4 200.4Q61.7 201.5 62.4 202.4M77.9 200.1Q78.4 202.6 80.1 203.7M92.9 201.8Q93.2 204 94.7 204.8M105.7 200.5Q105.9 201.8 107.1 202.8','#fffaff',.42)}</g>`;
 const top=`<g data-component="qwen-r23-upper-gathered-tier">${p(upper,'#eee9f5')}<g clip-path="url(#qwen-r23-upper-tier)">${upperFolds.map(d=>p(d,'#abb3d0','none',0,'opacity=".88"')).join('')}${l('M36.2 195.4Q36.3 197.6 38.1 199.6M49 197.1Q49.2 199 50.1 200.4M61.4 197.8Q61.9 199 62.2 200.2M73.6 197.9Q73.9 198.9 75 199.5M87.6 197.8Q88.1 200 89.1 201.8M101.5 196.1Q102 198.6 103.2 200.4M113.9 193.8Q114.4 195.5 115.1 196.6','#fffaff',.4)}</g>${l(seam,'#8288aa',.39)}${l(seam,'#faf4fc',.15,'transform="translate(0 -.27)"')}</g>`;
 return `<g data-component="qwen-remake-skirt-petticoat">${defs}<g data-component="qwen-r23-double-tier-petticoat" clip-path="url(#qwen-r23-original-petticoat-outline)">${lower}${l(seam,'#747a9a',.75,'opacity=".42" transform="translate(0 .43)"')}${top}</g>${p(oldOutline,'none','#777fa5',.36)}</g>`;
}
function repairBottom(svg){if(svg.includes('qwen-r23-double-tier-petticoat'))throw Error('R23 already present');let found=group(svg,'data-component','qwen-remake-skirt-petticoat');if(!found.text.includes(`d="${oldOutline}"`))throw Error('Unexpected petticoat silhouette');let next=replace(svg,found,twoTiers());found=group(next,'data-component','qwen-remake-skirt-blue-pleats');next=replace(next,found,`<g data-component="qwen-r23-blue-hem-lift" transform="translate(0 92.5) scale(1 .982) translate(0 -92.5)">${found.text}</g>`);valid(next,'bottom');return next;}
async function save(file,svg,scales=[1,3]){valid(svg,file);await fs.writeFile(file,svg);for(const n of scales)await fs.writeFile(file.replace('.svg',n===1?'.png':`-${n}x.png`),await png(svg,n));}
async function assemble(pose){return wrap((await Promise.all(order.map(async k=>namespace(strip(await read(path.join(compat,pose.layers[k]))),'qw-r23-'+k)))).join(''));}
async function crop(svg){return sharp(Buffer.from(svg),{density:432}).extract({left:21*6,top:187*6,width:99*6,height:24*6}).png().toBuffer();}
if(!process.argv.includes('--apply'))throw Error('Use --apply once on adopted R22 art');
const frozen=JSON.parse(await read(path.join(runtime,'review-rounds/round-82/catalog.json'))).characters.find(c=>c.id==='qwen');
const report=JSON.parse(await read(path.join(root,'results/R22/qwen/review.json')));if(report.round!==82||report.reportStatus!=='signed'||report.inputHash!==frozen.inputHash)throw Error('Signed R22 mismatch');
const before=await read(path.join(role,'character.svg'));if(sha(before)!==sha(await fs.readFile(path.join(runtime,frozen.full.slice(1)))))throw Error('Adopted composite mismatch');for(const k of order)if(sha(await fs.readFile(path.join(role,'parts',k+'.svg')))!==sha(await fs.readFile(path.join(runtime,frozen.layers[k].slice(1)))))throw Error('Layer changed '+k);
try{await fs.access(path.join(out,'baseline.json'));throw Error('R23 baseline exists');}catch(e){if(e.code!=='ENOENT')throw e;}
await fs.mkdir(out,{recursive:true});const protectedBefore=await protectedAssets(),manifest=JSON.parse(await read(path.join(compat,'manifest.json'))),contracts=JSON.parse(await read(path.join(role,'../pose-contracts/contracts.json')));
await fs.writeFile(path.join(out,'baseline.json'),JSON.stringify({priorInputHash:frozen.inputHash,previousCompositeSha256:sha(before),protected:protectedBefore},null,2)+'\n');await save(path.join(out,'before.svg'),before,[1]);
const bottom=repairBottom(await read(path.join(role,'parts/bottom.svg')));await save(path.join(role,'parts/bottom.svg'),bottom);
const oldLayer=group(before,'id','layer-bottom'),after=replace(before,oldLayer,`<g id="layer-bottom">${namespace(strip(bottom),'qwen-r23-bottom')}</g>`);await save(path.join(role,'character.svg'),after);await save(path.join(out,'after.svg'),after,[1]);
const panels=[],targets=[];
for(const[id,pose]of Object.entries(manifest.poses)){
 const target=contracts.poses[id];if(pose.targetGeometryHash!==target.targetGeometryHash||JSON.stringify(target.anchors.trunk.waist.point)!=='[69.7,87.5]')throw Error('Target registration mismatch '+id);
 const file=path.join(compat,pose.layers.bottom),old=await read(file),updated=repairBottom(old);await save(file,updated,[3]);pose.hashes.bottom={svgSha256:sha(updated),bytes:Buffer.byteLength(updated)};
 pose.provenance.push({kind:'R23 double-tier ivory petticoat',part:'bottom',source:'ai-reference/qwen/standard.jpg; drawing-study/02-garment-parts.png; drawing-study/03-dressing-sequence.png',method:'Original outer petticoat contour retained. Two independently painted gathered tiers meet at a curved returned hem and contact shadow. The blue outer skirt shortens 1.8 percent about its exact existing y92.5 garment root to expose both tiers; no target leg, waist, shoe or hand geometry moves.'});
 const svg=await assemble(pose);await save(path.join(compat,id,'full-compatible.svg'),svg,[3]);const im=await png(svg);panels.push(im);await fs.writeFile(path.join(out,id+'-replay.png'),im);targets.push({id,targetGeometryHash:pose.targetGeometryHash,waistAnchor:target.anchors.trunk.waist.point,bottomRootY:92.5,blueVerticalScale:.982,rendered:true});
}
manifest.previousSourceRound=manifest.sourceRound;manifest.sourceRound=83;manifest.iteration='R23: independent double gathered ivory under-hem; adopted R20 hair, R21 facing and R22 waist chain retained.';manifest.codeHashes['qwen-r23-author.mjs']=sha(await fs.readFile(fileURLToPath(import.meta.url)));manifest.standardLayerHashes=Object.fromEntries(await Promise.all(order.map(async k=>[k,sha(await fs.readFile(path.join(role,'parts',k+'.svg')))])));
const validation=validateCompatibilityManifest(manifest,contracts);if(!validation.valid)throw Error(validation.errors.join('; '));manifest.validation={...validation,artReview:'Pending independent visual review.'};await fs.writeFile(path.join(compat,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
const now=await protectedAssets();for(const[k,h]of Object.entries(protectedBefore))if(now[k]!==h)throw Error('Protected SVG changed '+k);
await sharp({create:{width:280,height:226,channels:4,background:'#eeebf2'}}).composite([{input:await png(before),left:0,top:0},{input:await png(after),left:140,top:0}]).png().toFile(path.join(out,'before-after-1x.png'));
await sharp({create:{width:594,height:288,channels:4,background:'#eeebf2'}}).composite([{input:await crop(before),left:0,top:0},{input:await crop(after),left:0,top:144}]).png().toFile(path.join(out,'before-after-hem-6x.png'));
await sharp({create:{width:560,height:678,channels:4,background:'#eeebf2'}}).composite(panels.map((input,i)=>({input,left:i%4*140,top:Math.floor(i/4)*226}))).png().toFile(path.join(out,'twelve-targets-1x.png'));
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify({round:'R23',role:'qwen',finding:'QW22-03 inner hem only',priorInputHash:frozen.inputHash,beforeSha256:sha(before),afterSha256:sha(after),changedStandardLayers:['bottom'],protectedSvgCount:Object.keys(now).length,protectedSvgUnchanged:true,rootY:92.5,blueVerticalScale:.982,originalPetticoatSilhouetteRetained:true,roi:[21,187,99,24],compatibility:targets,validation,scope:'Author local garment repair; no score, shared assembly change, catalog write, or next round.'},null,2)+'\n');
console.log(JSON.stringify({out,targets:targets.length,protectedSvgCount:Object.keys(now).length,afterSha256:sha(after)}));

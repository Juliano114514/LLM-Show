// Qwen R22: original-reference waist pendant, applied to adopted R21 layers.
// Art production and inspection only; never writes a shared catalog or old round.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {wrap,strip,namespace,order} from '../../fashion-character.mjs';
import {assertSvgPathCommands} from '../svg-path-commands.mjs';
import {validateCompatibilityManifest} from '../pose-contracts.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const role=path.join(root,'ai-workspace/workspace/qwen'),out=path.join(root,'results/R22/qwen/author');
const runtime=path.join(root,'ai-workspace/runtime'),compat=path.join(role,'compatibility');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const read=p=>fs.readFile(p,'utf8');
const png=(svg,n=1)=>sharp(Buffer.from(svg),{density:72*n}).png().toBuffer();
function group(svg,attribute,value){
 const m=new RegExp(`<g\\b[^>]*\\b${attribute}="${value}"[^>]*>`).exec(svg);if(!m)throw Error('Missing '+value);
 const tags=/<\/?g\b[^>]*>/g;tags.lastIndex=m.index;let depth=0,t;
 while((t=tags.exec(svg))){depth+=t[0].startsWith('</')?-1:1;if(!depth)return {start:m.index,end:tags.lastIndex,text:svg.slice(m.index,tags.lastIndex)};}
 throw Error('Unclosed '+value);
}
function valid(svg,name){
 assertSvgPathCommands(svg,name);if(/<image\b|<script\b|<foreignObject\b|\son\w+\s*=|data:image\//i.test(svg))throw Error('Non-vector content '+name);
 const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);if(new Set(ids).size!==ids.length)throw Error('Duplicate IDs '+name);
 for(const m of svg.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!ids.includes(m[1]))throw Error('Unresolved '+m[1]);
}
async function allFiles(dir){const found=[];for(const e of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())found.push(...await allFiles(p));else found.push(p);}return found;}
async function protectedAssets(){
 const result={};for(const base of ['parts','anatomy-parts','compatibility'])for(const f of await allFiles(path.join(role,base))){
  const rel=path.relative(role,f).replaceAll('\\','/');
  if(!rel.endsWith('.svg')||rel==='parts/top.svg'||/compatibility\/[^/]+\/(?:parts\/top|full-compatible|top-interface)\.svg$/.test(rel))continue;
  result[rel]=sha(await fs.readFile(f));
 }return result;
}
const p=(d,fill,stroke='none',w=.2,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const l=(d,color,w=.2,extra='')=>p(d,'none',color,w,extra);
export function qwenR22WaistPendant(){
 // Fixed existing front sash medallion at (70.4,92.1), not the remote bow.
 // Chain leaves its lower socket, drops left with gravity and ends above the
 // existing white panel's long fold. Four distinct open lobes stay readable.
 const quatrefoil='M66.5 116.4C65.5 115.5 63.9 114.2 63 115.2C62.1 116.3 63.6 117.7 64.6 118.4C63.5 119.2 62.2 120.6 63.2 121.6C64.3 122.4 65.7 121 66.5 120C67.3 121.1 68.7 122.5 69.8 121.5C70.6 120.4 69.3 119.1 68.3 118.4C69.4 117.6 70.7 116.2 69.7 115.2C68.6 114.3 67.2 115.7 66.5 116.4Z';
 const chain='M70.4 93.8C70.7 99.3 69.5 103.9 68.6 107.7C67.9 110.3 67 112.1 66.7 114.4';
 let links='';
 for(const [x,y,angle]of [[70.6,96,0],[70.5,98.4,3],[70.2,100.7,8],[69.8,103.1,13],[69.2,105.4,16],[68.6,107.7,19],[67.8,110,19],[67.2,112.2,12]]){
  links+=`<g transform="rotate(${angle} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx=".45" ry=".9" fill="none" stroke="#866846" stroke-width=".31"/><path d="M${x-.31} ${y+.1}Q${x-.43} ${y-.67} ${x+.07} ${y-.73}" fill="none" stroke="#f0dbb2" stroke-width=".16" stroke-linecap="round"/></g>`;
 }
 const gold=l(chain,'#bca27a',.29)+links+
  `<ellipse cx="66.6" cy="114.5" rx=".52" ry=".72" fill="none" stroke="#8b6c4d" stroke-width=".35"/>`+
  l(quatrefoil,'#87664d',.85)+l(quatrefoil,'#c8ac79',.52)+
  l('M63.3 115.4Q64.1 114.9 65.5 116.6M63.5 121Q64.6 121.5 65.7 119.8M67.4 116.4Q68.9 114.9 69.5 115.7','#f7e3be',.2)+
  l('M67.6 119.3Q68.9 120 69.5 121.2','#7d604b',.26)+
  `<ellipse cx="66.5" cy="122" rx=".48" ry=".72" fill="none" stroke="#a48259" stroke-width=".29"/>`+
  p('M66.5 122.6L68.1 125L66.4 127.4L64.9 125Z','#94734f','#685e62',.2)+
  p('M66.5 123.25L67.5 124.98L66.4 126.75L65.5 125Z','#758cb7')+
  p('M66.5 123.25L66.35 125.1L65.5 125Z','#c5cfe3')+
  l('M65.3 124.9L66.4 123.1M66.5 127.1L67.8 125.1','#f3dfb5',.18)+
  `<ellipse cx="66.4" cy="128.1" rx=".48" ry=".65" fill="#b79766" stroke="#6c5c56" stroke-width=".19"/>`;
 const tassel=p('M65.45 128.8C65.7 132.1 65 136.6 64.7 140.2Q66.1 141.1 67.8 140.4C67.1 136.5 67.5 132.7 67.2 128.9Z','#53689b','#344268',.27)+
  p('M65.8 129.5C66.3 132.4 65.5 137.4 65.3 140.2L66.2 140.6C66.7 136.3 66.4 132.1 66.4 129.5Z','#93a3c9')+
  p('M66.7 130.1C67 133.7 66.6 137.6 67.2 140.4L67.7 140.3C67.1 136.7 67.4 132.8 66.7 130.1Z','#31436e')+
  l('M65.9 129.8C66.1 133.4 65.7 136.2 65.6 139.6M66.8 132.1Q66.6 137.1 67 139.9','#c5d0e9',.13)+
  l('M65.3 129.25L67.2 129.4','#c6a974',.33);
 return `<g data-component="qwen-r22-front-waist-pendant"><g transform="translate(.38 .48)" opacity=".22">${l(chain,'#5c5870',.6)+l(quatrefoil,'#5c5870',.8)+p('M65.5 129L67.2 129L67.8 140.5L64.7 140.2Z','#5c5870')}</g>${gold}${tassel}</g>`;
}
function addPendant(svg){
 if(svg.includes('qwen-r22-front-waist-pendant'))throw Error('R22 already applied');
 const sash=group(svg,'data-component','qwen-remake-high-waist-sash');
 const after=svg.slice(0,sash.start)+qwenR22WaistPendant()+svg.slice(sash.start);
 if(after.replace(qwenR22WaistPendant(),'')!==svg)throw Error('Unexpected source rewrite');
 valid(after,'waist pendant');return after;
}
async function saveSvg(file,svg,scales=[1,3]){valid(svg,file);await fs.writeFile(file,svg);for(const s of scales)await fs.writeFile(file.replace('.svg',s===1?'.png':`-${s}x.png`),await png(svg,s));}
async function assemble(pose){return wrap((await Promise.all(order.map(async key=>namespace(strip(await read(path.join(compat,pose.layers[key]))),'qwr22-'+key)))).join(''));}
async function crop(svg){return sharp(Buffer.from(svg),{density:432}).extract({left:55*6,top:86*6,width:27*6,height:59*6}).png().toBuffer();}
if(process.argv.includes('--apply')){
 const frozen=JSON.parse(await read(path.join(runtime,'review-rounds/round-81/catalog.json'))).characters.find(c=>c.id==='qwen');
 const reportBytes=await fs.readFile(path.join(root,'results/R21/qwen/review.json')),report=JSON.parse(reportBytes);
 if(report.reportStatus!=='signed'||report.round!==81||report.inputHash!==frozen.inputHash)throw Error('R21 signed source mismatch');
 const start=await read(path.join(role,'character.svg'));
 if(sha(start)!==sha(await fs.readFile(path.join(runtime,frozen.full.slice(1)))))throw Error('Adopted R21 composite mismatch');
 for(const key of order)if(sha(await fs.readFile(path.join(role,'parts',key+'.svg')))!==sha(await fs.readFile(path.join(runtime,frozen.layers[key].slice(1)))))throw Error('Adopted layer changed '+key);
 try{await fs.access(path.join(out,'baseline.json'));throw Error('R22 baseline already exists');}catch(e){if(e.code!=='ENOENT')throw e;}
 await fs.mkdir(out,{recursive:true});
 const protectedBefore=await protectedAssets(),manifest=JSON.parse(await read(path.join(compat,'manifest.json'))),contracts=JSON.parse(await read(path.join(role,'../pose-contracts/contracts.json')));
 const originalTop=await read(path.join(role,'parts/top.svg'));
 const baseline={round:'R22',previousInputHash:frozen.inputHash,previousCompositeSha256:sha(start),reportSha256:sha(reportBytes),protected:protectedBefore,topSha256:sha(originalTop),targetGeometryHashes:Object.fromEntries(Object.entries(manifest.poses).map(([id,p])=>[id,p.targetGeometryHash]))};
 await fs.writeFile(path.join(out,'baseline.json'),JSON.stringify(baseline,null,2)+'\n');await saveSvg(path.join(out,'before.svg'),start,[1]);
 const top=addPendant(originalTop);await saveSvg(path.join(role,'parts/top.svg'),top);
 const oldTop=group(start,'id','layer-top'),after=start.slice(0,oldTop.start)+`<g id="layer-top">${namespace(strip(top),'qwen-r22-top')}</g>`+start.slice(oldTop.end);
 await saveSvg(path.join(role,'character.svg'),after);await saveSvg(path.join(out,'after.svg'),after,[1]);
 const replay=[],targetEvidence=[];
 for(const[id,pose]of Object.entries(manifest.poses)){
  const target=contracts.poses[id],waist=target.anchors.trunk.waist.point;
  if(pose.targetGeometryHash!==baseline.targetGeometryHashes[id]||pose.targetGeometryHash!==target.targetGeometryHash||JSON.stringify(waist)!=='[69.7,87.5]')throw Error('Waist/target changed '+id);
  const f=path.join(compat,pose.layers.top),old=await read(f),updated=addPendant(old);await saveSvg(f,updated,[3]);
  pose.hashes.top={svgSha256:sha(updated),bytes:Buffer.byteLength(updated)};
  pose.provenance.push({kind:'R22 original-reference waist pendant',part:'top',source:'ai-reference/qwen/standard.jpg; drawing-study/04-accessories.png',attachment:[70.4,93.8],nativeWaist:waist,method:'Authored open quatrefoil, linked drop, diamond and separated silk tassel inserted behind the unchanged front sash. Only this component added; arm coverage, target body, palms, grip and sleeve construction retained.'});
  const full=await assemble(pose);await saveSvg(path.join(compat,id,'full-compatible.svg'),full,[3]);const im=await png(full);replay.push(im);await fs.writeFile(path.join(out,id+'-replay.png'),im);
  // Update the existing top-only diagnostic while retaining every other byte.
  const interfaceFile=path.join(compat,id,'top-interface.svg'),iface=await read(interfaceFile);await saveSvg(interfaceFile,addPendant(iface),[3]);
  targetEvidence.push({id,targetGeometryHash:pose.targetGeometryHash,waistAnchor:waist,attachment:[70.4,93.8],onlyAddedComponent:true,previousTopRecoveredExactly:updated.replace(qwenR22WaistPendant(),'')===old,geometryAndHandSourcesUnchanged:true,rendered:true});
 }
 manifest.previousSourceRound=manifest.sourceRound;manifest.sourceRound=82;manifest.iteration='R22: front waist original-reference open quatrefoil, diamond and blue silk tassel; adopted R21 layers and sleeve repair retained.';
 manifest.standardLayerHashes=Object.fromEntries(await Promise.all(order.map(async key=>[key,sha(await fs.readFile(path.join(role,'parts',key+'.svg')))])));
 manifest.codeHashes['qwen-r22-author.mjs']=sha(await fs.readFile(fileURLToPath(import.meta.url)));
 const validation=validateCompatibilityManifest(manifest,contracts);if(!validation.valid)throw Error(validation.errors.join('; '));manifest.validation={...validation,artReview:'Not independently reviewed; structural check and rendering only.'};
 await fs.writeFile(path.join(compat,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 const protectedAfter=await protectedAssets();for(const[k,h]of Object.entries(protectedBefore))if(protectedAfter[k]!==h)throw Error('Protected asset changed '+k);
 await sharp({create:{width:280,height:226,channels:4,background:'#eeebf2'}}).composite([{input:await png(start),left:0,top:0},{input:await png(after),left:140,top:0}]).png().toFile(path.join(out,'before-after-1x.png'));
 await sharp({create:{width:324,height:354,channels:4,background:'#eeebf2'}}).composite([{input:await crop(start),left:0,top:0},{input:await crop(after),left:162,top:0}]).png().toFile(path.join(out,'before-after-waist-6x.png'));
 await sharp({create:{width:560,height:678,channels:4,background:'#eeebf2'}}).composite(replay.map((input,i)=>({input,left:i%4*140,top:Math.floor(i/4)*226}))).png().toFile(path.join(out,'twelve-targets-1x.png'));
 const ref=path.resolve(root,'../../ai-reference/qwen');await sharp(path.join(ref,'standard.jpg')).resize({height:850}).extract({left:190,top:265,width:90,height:175}).png().toFile(path.join(out,'original-waist-reference.png'));
 await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify({round:'R22',role:'qwen',purpose:'Author local repair only; no scores or formal sampling.',prior:baseline.previousInputHash,finding:'QW21-05',beforeSha256:sha(start),afterSha256:sha(after),changedStandardLayers:['top'],addedComponent:'qwen-r22-front-waist-pendant',attachment:[70.4,93.8],localRoi:[55,86,27,59],protectedAssets:Object.keys(protectedBefore).length,protectedAssetsUnchanged:true,compatibility:targetEvidence,validation,references:['standard.jpg','drawing-study/04-accessories.png'].map(file=>({source:'ai-reference/qwen/'+file})),residual:'Shared host glove/waist assembly findings, braid volume, original garment layer count and bag hardware remain outside this local repair.'},null,2)+'\n');
 console.log(JSON.stringify({out,targets:targetEvidence.length,protectedAssets:Object.keys(protectedBefore).length,afterSha256:sha(after)}));
}else throw Error('Use --apply once on the exact adopted R21 workspace');

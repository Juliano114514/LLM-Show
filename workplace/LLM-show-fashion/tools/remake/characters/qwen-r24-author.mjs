// Qwen R24 cuff-facing production. Writes only this role's art and R24 proofs.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {wrap,strip,namespace,order} from '../../fashion-character.mjs';
import {assertSvgPathCommands} from '../svg-path-commands.mjs';
import {validateCompatibilityManifest} from '../pose-contracts.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const role=path.join(root,'ai-workspace/workspace/qwen'),compat=path.join(role,'compatibility'),runtime=path.join(root,'ai-workspace/runtime'),out=path.join(root,'results/R24/qwen/author');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const read=f=>fs.readFile(f,'utf8'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const png=(svg,s=1)=>sharp(Buffer.from(svg),{density:s*72}).png().toBuffer();
const p=(d,fill,stroke='none',w=.2,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const l=(d,c,w=.2,extra='')=>p(d,'none',c,w,extra);
function group(svg,attribute,value){const m=new RegExp(`<g\\b[^>]*\\b${attribute}="${value}"[^>]*>`).exec(svg);if(!m)throw Error('Missing '+value);let n=0;for(const t of svg.slice(m.index).matchAll(/<\/?g\b[^>]*>/g)){n+=t[0].startsWith('</')?-1:1;if(!n)return{start:m.index,end:m.index+t.index+t[0].length,text:svg.slice(m.index,m.index+t.index+t[0].length)};}throw Error('Unclosed '+value);}
function valid(svg,name){assertSvgPathCommands(svg,name);if(/<image\b|<script\b|<foreignObject\b|\son\w+\s*=|data:image\//i.test(svg))throw Error('Unexpected content '+name);const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);if(new Set(ids).size!==ids.length)throw Error('Duplicate IDs '+name);for(const m of svg.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!ids.includes(m[1]))throw Error('Unresolved '+m[1]);}
async function files(dir){const a=[];for(const e of await fs.readdir(dir,{withFileTypes:true})){const f=path.join(dir,e.name);if(e.isDirectory())a.push(...await files(f));else a.push(f);}return a;}
async function protectedAssets(){const a={};for(const d of ['parts','anatomy-parts','compatibility'])for(const f of await files(path.join(role,d))){const rel=path.relative(role,f).replaceAll('\\','/');if(!rel.endsWith('.svg')||rel==='parts/top.svg'||/^compatibility\/[^/]+\/(?:parts\/top|full-compatible|top-interface)\.svg$/.test(rel))continue;a[rel]=sha(await fs.readFile(f));}return a;}
async function save(file,svg,scales=[1,3]){valid(svg,file);await fs.writeFile(file,svg);for(const n of scales)await fs.writeFile(file.replace('.svg',n===1?'.png':`-${n}x.png`),await png(svg,n));}
async function crop(svg,roi,scale=6){const[x,y,w,h]=roi;return sharp(Buffer.from(svg),{density:72*scale}).extract({left:x*scale,top:y*scale,width:w*scale,height:h*scale}).png().toBuffer();}
async function assemble(pose){return wrap((await Promise.all(order.map(async k=>namespace(strip(await read(path.join(compat,pose.layers[k]))),'qw-r24-'+k)))).join(''));}
const pt=a=>a.point||a;
export function cuffFacing(side,a){
 const E=pt(a.elbow),A=pt(a.handAttachment),dx=A[0]-E[0],dy=A[1]-E[1],length=Math.hypot(dx,dy);if(length<5)throw Error('Invalid sleeve forearm');
 const v=[dx/length,dy/length],m=[-v[1],v[0]],s=m[1]<0?-1:1,t=m.map(x=>x*s),n=x=>Number(x.toFixed(5));
 const tf=`matrix(${[t[0],t[1],v[0],v[1],A[0],A[1]].map(n).join(' ')})`;
 const id='qw24-ivory-cuff-'+side;
 // The broad side turns downward; the opposite lip narrows and rolls back
 // into the existing casing. A dark mouth remains behind the unchanged glove.
 const face='M-4.6-2.9C-2.4-3.8 1.8-3.7 4.5-2.1C5.2-.8 5.5 1.1 4.7 2.3C3.8.7 1.4-.2-.5-.3C-2-.3-3.7.1-4.8.9C-5.2-.1-5-1.7-4.6-2.9Z';
 const paint=`<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="-4.7" y1="-3.4" x2="4.8" y2="1.4"><stop stop-color="#b9b8d3"/><stop offset=".3" stop-color="#ebe5f3"/><stop offset=".58" stop-color="#fff8fb"/><stop offset="1" stop-color="#d2cde1"/></linearGradient></defs>`+
  p('M-4.8-3.1C-2-4.4 2.3-4.2 4.7-2.4C5.5-.4 5.9 1.4 4.9 2.7C2.7 3.1-1.1 2.4-4.7 1.2C-5.7-.2-5.4-2.2-4.8-3.1Z','#293552','#374262',.24)+
  p(face,`url(#${id})`,'#8c8da9',.21)+
  p('M-4.6-2.9C-4.1-1.8-4.4-.3-4.8.9C-3.7.1-2.6-.2-1.2-.3C-2.9-.6-3.4-1.9-3.5-3.3Z','#aaaac8')+
  p('M2.1-3C3.1-1.9 3.6-.3 4.7 2.3C5.5 1.1 5.2-.8 4.5-2.1Z','#c1bed7')+
  p('M-4.1.6C-2-.8 1.5-.5 4.5 1.7C3.1 3.1-.7 2.6-4.1.6Z','#1e2b47')+
  l('M-4.3-2.8C-2.1-3.6 1.6-3.3 3.5-2.4','#fffaff',.28)+
  l('M-3.9-.1C-2.2-1 1.2-.6 3.6.8','#fdf7ff',.27)+
  l('M4.7 2.3C4.1 1.3 3.6.2 3.2-.7','#8a88a5',.21)+
  p('M-3.1-7.2C-2.4-5.9-1.7-4.5-.4-3.6C-1.7-3.8-2.8-4.4-3.6-5.4Z','#203150','none',0,'opacity=".84"')+
  p('M2.8-6.1C2.1-4.9 1.9-4 2.2-3.1C3.1-3.5 3.3-4.4 3.8-5.1Z','#233250','none',0,'opacity=".8"')+
  l('M-3-6.6Q-2.1-4.8-.8-4.2M2.7-5.7Q2.2-4.3 2.5-3.6','#8f9fbe',.18,'opacity=".78"');
 return `<g data-component="qwen-r24-white-cuff-${side}" transform="${tf}" data-attachment="${A.map(n).join(',')}" data-forearm-length="${n(length)}">${paint}</g>`;
}
function addFacings(svg,upper){
 if(svg.includes('qwen-r24-white-cuff-'))throw Error('R24 already applied');let result=svg;
 for(const[side,stem]of [['screenLeft','left'],['screenRight','right']]){
  const sleeve=group(result,'data-component',`qwen-round2-${stem}-draped-sleeve`);
  const addition=cuffFacing(side,upper[side]);result=result.slice(0,sleeve.end-4)+addition+result.slice(sleeve.end-4);
 }
 valid(result,'turned cuffs');return result;
}
function compositeWithTop(before,top){const old=group(before,'id','layer-top');return before.slice(0,old.start)+`<g id="layer-top">${namespace(strip(top),'qwen-r24-top')}</g>`+before.slice(old.end);}
if(process.argv.includes('--prepare')){
 try{await fs.access(path.join(out,'baseline.json'));throw Error('R24 baseline exists');}catch(e){if(e.code!=='ENOENT')throw e;}
 const frozen=JSON.parse(await read(path.join(runtime,'review-rounds/round-83/catalog.json'))).characters.find(c=>c.id==='qwen');
 const before=await read(path.join(role,'character.svg'));if(sha(before)!==sha(await fs.readFile(path.join(runtime,frozen.full.slice(1)))))throw Error('Adopted R23 mismatch');
 for(const k of order)if(sha(await fs.readFile(path.join(role,'parts',k+'.svg')))!==sha(await fs.readFile(path.join(runtime,frozen.layers[k].slice(1)))))throw Error('Adopted layer mismatch '+k);
 await fs.mkdir(out,{recursive:true});const manifest=JSON.parse(await read(path.join(compat,'manifest.json')));
 for(const[id,pose]of Object.entries(manifest.poses))for(const g of ['layers','anatomy'])for(const[k,rel]of Object.entries(pose[g]))if(sha(await fs.readFile(path.join(compat,rel)))!==sha(await fs.readFile(path.join(runtime,frozen.compatibility.poses[id][g][k].slice(1)))))throw Error('Adopted compatibility mismatch '+id+'/'+k);
 await fs.writeFile(path.join(out,'baseline.json'),JSON.stringify({priorInputHash:frozen.inputHash,previousCompositeSha256:sha(before),protected:await protectedAssets(),topSha256:sha(await fs.readFile(path.join(role,'parts/top.svg'))),targetGeometryHashes:Object.fromEntries(Object.entries(manifest.poses).map(([id,p])=>[id,p.targetGeometryHash]))},null,2)+'\n');
 await save(path.join(out,'before.svg'),before,[1]);await save(path.join(out,'before-top.svg'),await read(path.join(role,'parts/top.svg')),[1]);
 await fs.writeFile(path.join(out,'before-upper-6x.png'),await crop(before,[22,66,92,70]));
 const reference=path.resolve(root,'../../ai-reference/qwen');await sharp(path.join(reference,'standard.jpg')).resize({height:850}).extract({left:100,top:230,width:290,height:165}).png().toFile(path.join(out,'source-portrait-cuffs.png'));
 await sharp(path.join(reference,'drawing-study/02-garment-parts.png')).extract({left:1180,top:570,width:345,height:220}).png().toFile(path.join(out,'source-detached-cuff.png'));
 console.log(JSON.stringify({prepared:true,out}));
}else if(process.argv.includes('--preview')){
 const before=await read(path.join(out,'before.svg')),top=await read(path.join(out,'before-top.svg')),upper=JSON.parse(await read(path.join(role,'analysis.json'))).standardUpperAnchors;
 const updated=addFacings(top,upper),after=compositeWithTop(before,updated);await save(path.join(out,'after-top.svg'),updated,[1]);await save(path.join(out,'after.svg'),after,[1]);await fs.writeFile(path.join(out,'after-upper-6x.png'),await crop(after,[22,66,92,70]));
 console.log(JSON.stringify({preview:true,out}));
}else if(process.argv.includes('--apply')){
 const baseline=JSON.parse(await read(path.join(out,'baseline.json'))),before=await read(path.join(out,'before.svg')),oldTop=await read(path.join(out,'before-top.svg'));
 if(sha(await fs.readFile(path.join(role,'character.svg')))!==baseline.previousCompositeSha256||sha(await fs.readFile(path.join(role,'parts/top.svg')))!==baseline.topSha256)throw Error('Workspace changed after preparation');
 const contracts=JSON.parse(await read(path.join(role,'../pose-contracts/contracts.json'))),manifest=JSON.parse(await read(path.join(compat,'manifest.json'))),upper=JSON.parse(await read(path.join(role,'analysis.json'))).standardUpperAnchors;
 const updated=addFacings(oldTop,upper),after=compositeWithTop(before,updated);await save(path.join(role,'parts/top.svg'),updated);await save(path.join(role,'character.svg'),after);await save(path.join(out,'after-top.svg'),updated,[1]);await save(path.join(out,'after.svg'),after,[1]);
 const targetEvidence=[],panels=[];
 for(const[id,pose]of Object.entries(manifest.poses)){
  const target=contracts.poses[id];if(pose.targetGeometryHash!==baseline.targetGeometryHashes[id]||pose.targetGeometryHash!==target.targetGeometryHash)throw Error('Target geometry changed '+id);
  const file=path.join(compat,pose.layers.top),old=await read(file),current=addFacings(old,target.anchors.upper);await save(file,current,[3]);pose.hashes.top={svgSha256:sha(current),bytes:Buffer.byteLength(current)};
  pose.provenance.push({kind:'R24 white sleeve inner facing',part:'top',source:'ai-reference/qwen/standard.jpg; drawing-study/02-garment-parts.png',method:'Two asymmetrically turned ivory cuff walls, separate shaded throat, narrow rolled lips and short root pressure folds. Each frame uses the exact native target elbow-to-handAttachment axis without changing body, palms, wrists, sleeve anchors or garment layers. The original glove remains in front of the opening.'});
  const svg=await assemble(pose);await save(path.join(compat,id,'full-compatible.svg'),svg,[3]);const im=await png(svg);panels.push(im);await fs.writeFile(path.join(out,id+'-replay.png'),im);
  const interfaceFile=path.join(compat,id,'top-interface.svg');await save(interfaceFile,addFacings(await read(interfaceFile),target.anchors.upper),[3]);
  targetEvidence.push({id,targetGeometryHash:pose.targetGeometryHash,anchors:Object.fromEntries(['screenLeft','screenRight'].map(side=>[side,{elbow:pt(target.anchors.upper[side].elbow),handAttachment:pt(target.anchors.upper[side].handAttachment)}])),transform:'Unit-scale orthogonal local cuff frame; mirrored where needed to put the broader return on the gravity side. Native body and hands have no transform.',nativeGeometryAndHandsRetained:true,rendered:true});
 }
 manifest.previousSourceRound=manifest.sourceRound;manifest.sourceRound=84;manifest.iteration='R24: turned white sleeve inner facings with dark mouths and short loaded creases; adopted R23 bottom, R22 waist chain and R20 hair retained.';manifest.codeHashes['qwen-r24-author.mjs']=sha(await fs.readFile(fileURLToPath(import.meta.url)));manifest.standardLayerHashes=Object.fromEntries(await Promise.all(order.map(async k=>[k,sha(await fs.readFile(path.join(role,'parts',k+'.svg')))])));
 const validation=validateCompatibilityManifest(manifest,contracts);if(!validation.valid)throw Error(validation.errors.join('; '));manifest.validation={...validation,artReview:'Author visual proof only; pending independent review.'};await fs.writeFile(path.join(compat,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 const currentProtected=await protectedAssets();for(const[k,h]of Object.entries(baseline.protected))if(currentProtected[k]!==h)throw Error('Protected SVG changed '+k);
 async function compare(file,a,b,roi=null,scale=1){const one=roi?await crop(a,roi,scale):await png(a),two=roi?await crop(b,roi,scale):await png(b);const meta=await sharp(one).metadata();await sharp({create:{width:meta.width*2,height:meta.height,channels:4,background:'#eeebf2'}}).composite([{input:one,left:0,top:0},{input:two,left:meta.width,top:0}]).png().toFile(path.join(out,file));}
 await compare('before-after-1x.png',before,after);await compare('top-before-after-1x.png',oldTop,updated);await compare('upper-before-after-6x.png',before,after,[22,66,92,70],6);await compare('top-before-after-6x.png',oldTop,updated,[22,66,92,70],6);
 await sharp({create:{width:560,height:678,channels:4,background:'#eeebf2'}}).composite(panels.map((input,i)=>({input,left:i%4*140,top:Math.floor(i/4)*226}))).png().toFile(path.join(out,'twelve-targets-1x.png'));
 const reference=path.resolve(root,'../../ai-reference/qwen');
 await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify({round:'R24',role:'qwen',findings:['qw23-r-garment: white cuff return only','qw23-r-cloth: local cuff-root pressure only'],priorInputHash:baseline.priorInputHash,beforeSha256:sha(before),afterSha256:sha(after),changedStandardLayers:['top'],newComponents:['qwen-r24-white-cuff-screenLeft','qwen-r24-white-cuff-screenRight'],standardAttachments:upper,protectedSvgCount:Object.keys(currentProtected).length,protectedSvgUnchanged:true,comparisons:{oneX:'before-after-1x.png',isolatedOneX:'top-before-after-1x.png',upper6X:'upper-before-after-6x.png',isolated6X:'top-before-after-6x.png',roi:[22,66,92,70]},references:await Promise.all(['standard.jpg','drawing-study/02-garment-parts.png'].map(async file=>({source:'ai-reference/qwen/'+file,sha256:sha(await fs.readFile(path.join(reference,file)))}))),compatibility:targetEvidence,validation,residual:'Right cuff is partly occluded by the retained glove forearm. Garment print, large drape return, hair mass, accessory simplification and broader cloth rhythm remain outside this local repair. No score, sample, shared catalog write or R25.'},null,2)+'\n');
 console.log(JSON.stringify({out,targets:targetEvidence.length,protectedSvgCount:Object.keys(currentProtected).length,afterSha256:sha(after)}));
}else throw Error('Use --prepare, --preview, or --apply');

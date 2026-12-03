// Final Qwen R25 author pass: a broad cloth return behind the fan-side cuff.
// The original wrist frame, glove occlusion and all unrelated art stay intact.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {wrap,strip,namespace,order} from '../../fashion-character.mjs';
import {assertSvgPathCommands} from '../svg-path-commands.mjs';
import {validateCompatibilityManifest} from '../pose-contracts.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),role=path.join(root,'ai-workspace/workspace/qwen'),compat=path.join(role,'compatibility'),runtime=path.join(root,'ai-workspace/runtime'),out=path.join(root,'results/R25/qwen/author');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp'),read=f=>fs.readFile(f,'utf8'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const png=(svg,s=1)=>sharp(Buffer.from(svg),{density:s*72}).png().toBuffer(),p=(d,fill,stroke='none',w=.2,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const l=(d,c,w=.2,extra='')=>p(d,'none',c,w,extra);
function group(svg,value){const m=new RegExp(`<g\\b[^>]*\\bdata-component="${value}"[^>]*>`).exec(svg);if(!m)throw Error('Missing '+value);let n=0;for(const t of svg.slice(m.index).matchAll(/<\/?g\b[^>]*>/g)){n+=t[0].startsWith('</')?-1:1;if(!n)return{start:m.index,end:m.index+t.index+t[0].length,text:svg.slice(m.index,m.index+t.index+t[0].length)};}throw Error('Unclosed '+value);}
function valid(svg,name){assertSvgPathCommands(svg,name);if(/<image\b|<script\b|<foreignObject\b|\son\w+\s*=|data:image\//i.test(svg))throw Error('Unexpected content '+name);const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);if(new Set(ids).size!==ids.length)throw Error('Duplicate IDs '+name);for(const m of svg.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!ids.includes(m[1]))throw Error('Unresolved '+m[1]);}
async function files(dir){const a=[];for(const e of await fs.readdir(dir,{withFileTypes:true})){const f=path.join(dir,e.name);if(e.isDirectory())a.push(...await files(f));else a.push(f);}return a;}
async function protectedAssets(){const a={};for(const d of ['parts','anatomy-parts','compatibility'])for(const f of await files(path.join(role,d))){const rel=path.relative(role,f).replaceAll('\\','/');if(!rel.endsWith('.svg')||rel==='parts/top.svg'||/^compatibility\/[^/]+\/(?:parts\/top|full-compatible|top-interface)\.svg$/.test(rel))continue;a[rel]=sha(await fs.readFile(f));}return a;}
async function save(file,svg,scales=[1,3]){valid(svg,file);await fs.writeFile(file,svg);for(const n of scales)await fs.writeFile(file.replace('.svg',n===1?'.png':`-${n}x.png`),await png(svg,n));}
function wideFanFacing(old){
 const length=Number(old.match(/data-forearm-length="([^"]+)"/)?.[1]);if(!Number.isFinite(length)||length<5)throw Error('Missing actual sleeve length');
 // Short target forearms need a shallower return; leave the mouth/attachment
 // unchanged and end the new casing before the original elbow.
 const depth=Number(Math.max(.1,Math.min(1,(length-4.5)/12.2)).toFixed(6));
 const opening=old.match(/^<g\b[^>]*>/)[0].replace('qwen-r24-white-cuff-screenLeft','qwen-r25-wide-white-cuff-screenLeft').replace(/>$/,` data-return-depth-scale="${depth}">`);
 const id='qwen-r25-ivory-return';
 const back='M-4.6-3.1C-3-4.5-.4-5.7.8-8.3C1.8-10.1 2.9-10.9 4.1-10.3C5.7-8.3 5.9-5.1 4.6-2.1C1.7-.4-1.5-.8-4.6-3.1Z';
 const face='M-4.2-3.2C-2.1-4.6.1-5.7 1-8.3C1.9-10.1 2.9-10.4 3.8-9.8C5-7.7 5.1-4.5 4.2-2.3C1.7-.7-1.6-1-4.2-3.2Z';
 const mouth='M-4.6-2.9C-2.4-3.8 1.8-3.7 4.5-2.1C5.2-.8 5.5 1.1 4.7 2.3C3.8.7 1.4-.2-.5-.3C-2-.3-3.7.1-4.8.9C-5.2-.1-5-1.7-4.6-2.9Z';
 const paint=`<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="-.8" y1="-7.8" x2="4.8" y2="-3.8"><stop stop-color="#fff8fb"/><stop offset=".35" stop-color="#eee6f2"/><stop offset=".72" stop-color="#dad0e5"/><stop offset="1" stop-color="#b6b1cf"/></linearGradient><linearGradient id="${id}-lip" gradientUnits="userSpaceOnUse" x1="-4.7" y1="-3.4" x2="4.8" y2="1.4"><stop stop-color="#b9b8d3"/><stop offset=".3" stop-color="#ebe5f3"/><stop offset=".58" stop-color="#fff8fb"/><stop offset="1" stop-color="#d2cde1"/></linearGradient></defs>`+
  `<g data-component="qwen-r25-return-depth" transform="translate(0 -3) scale(1 ${depth}) translate(0 3)">`+
  p('M4.2 2.6C6.8-.2 7-3.8 6-8.4C5.6-11.9 3.4-13.8.9-15.2C2.5-12 2.4-10.2 3.8-9.4C5.1-7.2 5-3.2 4.2 2.6Z','#37476e','#3e4666',.25)+
  p('M5.3-.3C6-3.9 5.1-8.6 2.9-11.1C4.7-9.5 5.7-7.2 5.9-4.7Q6-.8 5.3-.3Z','#60739a')+
  l('M3.3-11.4Q5.1-9.2 5.4-7.1M4.8-8.6Q5.4-6.9 5.4-5.7','#94a3c1',.17,'opacity=".78"')+
  p(back,'#3a4163')+p(face,`url(#${id})`,'#a29dbb',.17)+
  p('M3.8-9.8C3.8-7.4 3.1-4.7 4.2-2.3C5.1-4.5 5-7.7 3.8-9.8Z','#c0b7d1')+
  p('M1-8.3C.1-5.7-2.1-4.6-4.2-3.2C-2.7-3.6-.7-4.2.4-5.5C1.2-6.4 1.6-7.7 1.9-8.7Z','#fcf6fc')+
  p('M.7-7.5C1.8-6.6 2.7-6.3 4.5-5.8C3.5-5.7 2.2-5.8 1.1-6.2Z','#aaa1bf','none',0,'opacity=".62"')+
  p('M-.4-5.5C.8-4.9 1.8-4.6 3.4-4.6C2.5-4.2 1.5-4.2.3-4.8Z','#b6adc8','none',0,'opacity=".65"')+
  l('M1-7.8Q2.2-6.8 3.7-6.5M-.3-5.8Q.9-5.2 2.2-5.1','#fffaff',.18)+
  l('M3.6-9.6C4.6-7.7 4.7-4.9 4.1-3','#eee7f4',.23)+'</g>'+
  p('M-4.8-3.1C-2-4.4 2.3-4.2 4.7-2.4C5.5-.4 5.9 1.4 4.9 2.7C2.7 3.1-1.1 2.4-4.7 1.2C-5.7-.2-5.4-2.2-4.8-3.1Z','#293552','#374262',.24)+
  p(mouth,`url(#${id}-lip)`,'#8c8da9',.21)+
  p('M-4.6-2.9C-4.1-1.8-4.4-.3-4.8.9C-3.7.1-2.6-.2-1.2-.3C-2.9-.6-3.4-1.9-3.5-3.3Z','#aaaac8')+
  p('M2.1-3C3.1-1.9 3.6-.3 4.7 2.3C5.5 1.1 5.2-.8 4.5-2.1Z','#c1bed7')+
  p('M-4.1.6C-2-.8 1.5-.5 4.5 1.7C3.1 3.1-.7 2.6-4.1.6Z','#1e2b47')+
  l('M-4.3-2.8C-2.1-3.6 1.6-3.3 3.5-2.4M-3.9-.1C-2.2-1 1.2-.6 3.6.8','#fffaff',.27)+
  l('M4.7 2.3C4.1 1.3 3.6.2 3.2-.7','#8a88a5',.21);
 return opening+paint+'</g>';
}
function repairTop(svg){if(svg.includes('qwen-r25-wide-white-cuff'))throw Error('R25 already present');const old=group(svg,'qwen-r24-white-cuff-screenLeft'),updated=svg.slice(0,old.start)+wideFanFacing(old.text)+svg.slice(old.end);valid(updated,'wide facing');return updated;}
function withTop(before,top){const m=/<g id="layer-top">/.exec(before);if(!m)throw Error('No top layer');let n=0,end;for(const t of before.slice(m.index).matchAll(/<\/?g\b[^>]*>/g)){n+=t[0].startsWith('</')?-1:1;if(!n){end=m.index+t.index+t[0].length;break;}}if(!end)throw Error('Unclosed top layer');return before.slice(0,m.index)+`<g id="layer-top">${namespace(strip(top),'qwen-r25-top')}</g>`+before.slice(end);}
async function local(svg){return sharp(Buffer.from(svg),{density:432}).extract({left:23*6,top:76*6,width:21*6,height:28*6}).png().toBuffer();}
async function assemble(pose){return wrap((await Promise.all(order.map(async k=>namespace(strip(await read(path.join(compat,pose.layers[k]))),'qw-r25-'+k)))).join(''));}
if(process.argv.includes('--prepare')){
 try{await fs.access(path.join(out,'baseline.json'));throw Error('R25 baseline exists');}catch(e){if(e.code!=='ENOENT')throw e;}
 const frozen=JSON.parse(await read(path.join(runtime,'review-rounds/round-84/catalog.json'))).characters.find(c=>c.id==='qwen'),before=await read(path.join(role,'character.svg'));
 if(sha(before)!==sha(await fs.readFile(path.join(runtime,frozen.full.slice(1)))))throw Error('Adopted R24 mismatch');for(const k of order)if(sha(await fs.readFile(path.join(role,'parts',k+'.svg')))!==sha(await fs.readFile(path.join(runtime,frozen.layers[k].slice(1)))))throw Error('Layer mismatch '+k);
 const manifest=JSON.parse(await read(path.join(compat,'manifest.json')));for(const[id,pose]of Object.entries(manifest.poses))for(const g of ['layers','anatomy'])for(const[k,f]of Object.entries(pose[g]))if(sha(await fs.readFile(path.join(compat,f)))!==sha(await fs.readFile(path.join(runtime,frozen.compatibility.poses[id][g][k].slice(1)))))throw Error('Compatibility mismatch '+id+'/'+k);
 await fs.mkdir(out,{recursive:true});await fs.writeFile(path.join(out,'baseline.json'),JSON.stringify({priorInputHash:frozen.inputHash,previousCompositeSha256:sha(before),topSha256:sha(await fs.readFile(path.join(role,'parts/top.svg'))),protected:await protectedAssets(),targetGeometryHashes:Object.fromEntries(Object.entries(manifest.poses).map(([id,p])=>[id,p.targetGeometryHash]))},null,2)+'\n');await save(path.join(out,'before.svg'),before,[1]);await save(path.join(out,'before-top.svg'),await read(path.join(role,'parts/top.svg')),[1]);
 const ref=path.resolve(root,'../../ai-reference/qwen');await sharp(path.join(ref,'standard.jpg')).resize({height:850}).extract({left:100,top:230,width:290,height:165}).png().toFile(path.join(out,'source-portrait-cuffs.png'));await sharp(path.join(ref,'drawing-study/02-garment-parts.png')).extract({left:1180,top:570,width:345,height:220}).png().toFile(path.join(out,'source-detached-cuff.png'));
 console.log(JSON.stringify({prepared:true,out}));
}else if(process.argv.includes('--preview')||process.argv.includes('--apply')){
 const b=JSON.parse(await read(path.join(out,'baseline.json'))),before=await read(path.join(out,'before.svg')),oldTop=await read(path.join(out,'before-top.svg')),updated=repairTop(oldTop),after=withTop(before,updated);await save(path.join(out,'after-top.svg'),updated,[1]);await save(path.join(out,'after.svg'),after,[1]);
 const ims=await Promise.all([oldTop,updated,before,after].map(local));await sharp({create:{width:504,height:168,channels:4,background:'#eeebf2'}}).composite(ims.map((input,i)=>({input,left:i*126,top:0}))).png().toFile(path.join(out,'cuff-6x.png'));
 await sharp({create:{width:280,height:226,channels:4,background:'#eeebf2'}}).composite([{input:await png(before),left:0,top:0},{input:await png(after),left:140,top:0}]).png().toFile(path.join(out,'before-after-1x.png'));
 if(process.argv.includes('--apply')){
  if(sha(await fs.readFile(path.join(role,'character.svg')))!==b.previousCompositeSha256||sha(await fs.readFile(path.join(role,'parts/top.svg')))!==b.topSha256)throw Error('Workspace changed');await save(path.join(role,'parts/top.svg'),updated);await save(path.join(role,'character.svg'),after);
  const manifest=JSON.parse(await read(path.join(compat,'manifest.json'))),contracts=JSON.parse(await read(path.join(role,'../pose-contracts/contracts.json'))),panels=[],targets=[];
  for(const[id,pose]of Object.entries(manifest.poses)){
   if(pose.targetGeometryHash!==b.targetGeometryHashes[id]||pose.targetGeometryHash!==contracts.poses[id].targetGeometryHash)throw Error('Target geometry changed '+id);
   const f=path.join(compat,pose.layers.top),old=await read(f),current=repairTop(old);await save(f,current,[3]);pose.hashes.top={svgSha256:sha(current),bytes:Buffer.byteLength(current)};pose.provenance.push({kind:'Final R25 fan-side wide inner sleeve fold',part:'top',source:'ai-reference/qwen/standard.jpg; drawing-study/02-garment-parts.png',method:'Replace only the R24 screen-left cuff component, retaining its exact local frame and attachment. A broad curved ivory cloth body returns into the deep sleeve, with separate turned wall and short neighbouring compression folds. Original glove occlusion and all other source parcels remain.'});
   const svg=await assemble(pose);await save(path.join(compat,id,'full-compatible.svg'),svg,[3]);const im=await png(svg);panels.push(im);await fs.writeFile(path.join(out,id+'-replay.png'),im);const iface=path.join(compat,id,'top-interface.svg');await save(iface,repairTop(await read(iface)),[3]);targets.push({id,targetGeometryHash:pose.targetGeometryHash,originalCuffFrameRetained:true,nativeBodyHandsAndStanceUnchanged:true,rendered:true});
  }
  manifest.previousSourceRound=manifest.sourceRound;manifest.sourceRound=85;manifest.iteration='Final R25: broader fan-side ivory inner sleeve return and neighbouring short folds; R23 hem, R22 chain, R20 hair and right R24 cuff preserved.';manifest.codeHashes['qwen-r25-author.mjs']=sha(await fs.readFile(fileURLToPath(import.meta.url)));manifest.standardLayerHashes=Object.fromEntries(await Promise.all(order.map(async k=>[k,sha(await fs.readFile(path.join(role,'parts',k+'.svg')))])));
  const validation=validateCompatibilityManifest(manifest,contracts);if(!validation.valid)throw Error(validation.errors.join('; '));manifest.validation={...validation,artReview:'Author proof only; pending final independent review.'};await fs.writeFile(path.join(compat,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');const now=await protectedAssets();for(const[k,h]of Object.entries(b.protected))if(now[k]!==h)throw Error('Protected SVG changed '+k);
  await sharp({create:{width:560,height:678,channels:4,background:'#eeebf2'}}).composite(panels.map((input,i)=>({input,left:i%4*140,top:Math.floor(i/4)*226}))).png().toFile(path.join(out,'twelve-targets-1x.png'));
  const rawBefore=await sharp(await png(before)).ensureAlpha().raw().toBuffer(),rawAfter=await sharp(await png(after)).ensureAlpha().raw().toBuffer();let pixels=0;const bounds={left:140,top:226,right:0,bottom:0};for(let y=0;y<226;y++)for(let x=0;x<140;x++){const k=(y*140+x)*4;if([0,1,2,3].some(c=>rawBefore[k+c]!==rawAfter[k+c])){pixels++;bounds.left=Math.min(bounds.left,x);bounds.top=Math.min(bounds.top,y);bounds.right=Math.max(bounds.right,x+1);bounds.bottom=Math.max(bounds.bottom,y+1);}}
  const ref=path.resolve(root,'../../ai-reference/qwen');await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify({round:'R25',role:'qwen',finding:'qw24-r-garment: visible fan-side wide inner fold only',priorInputHash:b.priorInputHash,beforeSha256:sha(before),afterSha256:sha(after),changedStandardLayers:['top'],changedNativePixels:pixels,changedPixelBounds:bounds,protectedSvgCount:Object.keys(now).length,protectedSvgUnchanged:true,component:'qwen-r25-wide-white-cuff-screenLeft',originalInterfaceAndRightCuffRetained:true,roi:[23,76,21,28],references:await Promise.all(['standard.jpg','drawing-study/02-garment-parts.png'].map(async file=>({source:'ai-reference/qwen/'+file,sha256:sha(await fs.readFile(path.join(ref,file)))}))),compatibility:targets,validation,residual:'Right sleeve natural glove occlusion stays. Other garment print, drape/hair/accessory and cloth-rhythm issues are not claimed closed. Final author pass only; no shared catalog, scoring, sampling or extra round.'},null,2)+'\n');console.log(JSON.stringify({applied:true,out,targets:targets.length,protectedSvgCount:Object.keys(now).length,changedNativePixels:pixels,bounds,afterSha256:sha(after)}));
 }else console.log(JSON.stringify({preview:true,out}));
}else throw Error('Use --prepare, --preview, or --apply');

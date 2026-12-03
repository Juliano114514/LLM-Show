import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

// R21 is a targeted revision of retained R20, not a rebuild of seed.mjs.
const source=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const sharp=createRequire(path.resolve(source,'../../../../../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const strip=s=>s.replace(/^[\s\S]*?<svg\b[^>]*>/,'').replace(/<\/svg>\s*$/,'');
const f=n=>Number(n.toFixed(2));
const wrap=s=>`<svg xmlns="http://www.w3.org/2000/svg" xmlns:ffdec="https://www.free-decompiler.com/flash" xmlns:xlink="http://www.w3.org/1999/xlink" width="140" height="226" viewBox="0 0 140 226">${s}</svg>\n`;
const baseline=await fs.readFile(path.resolve(source,'../../../../results/R20/seed/parts/bottom.svg'),'utf8');
if(sha(baseline)!=='dc41bdcb333c39589766e750feef118ab937ce6cfb43448732b0bc0d8dcf3b49')throw new Error('Expected retained R20 bottom; do not apply over a new draft');
let skirt=strip(baseline);
for(const d of [
 'M58.9 126.7L66.8 127.3L66.8 129.2L58.7 128.6Z',
 'M59 130.1L66.8 130.6L66.8 132.4L58.9 132Z',
 'M64.2 127.2L66.1 128.3L65.5 130.1L63.9 130.6L62.8 128.8Z',
]){
 const escaped=d.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const re=new RegExp(`<path d="${escaped}"[^>]*/>`);
 if(!re.test(skirt))throw new Error('Retained flat leg strap missing');
 skirt=skirt.replace(re,'');
}

async function fittedWrap(leg,tag,y=135.2){
 // Registration follows the actual retained paint alpha. No body is transformed.
 const {data}=await sharp(Buffer.from(leg)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 function edges(row){
  const xs=[];for(let x=0;x<140;x++)if(data[(Math.round(row)*140+x)*4+3]>127)xs.push(x);
  if(xs.length<2)throw new Error(tag+' has no exposed thigh cross section');
  return [xs[0],xs.at(-1)+1];
 }
 const e0=edges(y),e1=edges(y+4),l=f(e0[0]-.12),r=f(e0[1]+.12),c=f((l+r)/2);
 const id='seed-r21-'+tag;
 const ids=[...leg.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]).sort((a,b)=>b.length-a.length);
 let skin=strip(leg);for(const key of ids)skin=skin.replaceAll(`id="${key}"`,`id="${id}-skin-${key}"`).replaceAll(`url(#${key})`,`url(#${id}-skin-${key})`).replaceAll(`href="#${key}"`,`href="#${id}-skin-${key}"`);
 const paint=(d,fill,extra='')=>`<path d="${d}" fill="${fill}" ${extra}/>`;
 const bands=[];
 const far=[];
 for(const [i,dy]of [[0,0],[1,3.85]]){
  const [left,right]=i?e1:e0;
  const a=f(left-.12),b=f(right+.12),m=f((a+b)/2),v=f(y+dy),h=1.85;
  // Upper and lower near curves bend around the leg cylinder; tangent sides
  // compress into dark returns. The back arc is occluded by the same skin mask.
  far.push(paint(`M${f(a+1)} ${v}Q${m} ${f(v-1.1)} ${f(b-1)} ${f(v-.3)}L${f(b-1)} ${f(v+1.5)}Q${m} ${f(v+.6)} ${f(a+1)} ${f(v+1.85)}Z`,'#474b7b'));
  const band=`M${a} ${v}Q${m} ${f(v+1.65)} ${b} ${f(v-.3)}L${b} ${f(v+h-.3)}Q${m} ${f(v+h+1.55)} ${a} ${f(v+h)}Z`;
  bands.push(paint(`M${a} ${f(v+h+.12)}Q${m} ${f(v+h+1.65)} ${b} ${f(v+h-.18)}L${b} ${f(v+h+.4)}Q${m} ${f(v+h+2.02)} ${a} ${f(v+h+.6)}Z`,'#926f80','opacity=".25"')+
   paint(band,`url(#${id}-cylinder)`,`stroke="#535887" stroke-width=".23" stroke-linejoin="round"`)+
   paint(`M${a} ${v}Q${f(a+.9)} ${f(v+.6)} ${f(a+1.15)} ${f(v+.57)}L${f(a+1.24)} ${f(v+h+.4)}L${a} ${f(v+h)}Z M${b} ${f(v-.3)}L${f(b-.95)} ${f(v+.03)}L${f(b-.9)} ${f(v+h+.02)}L${b} ${f(v+h-.3)}Z`,'#4d5489')+
   `<path d="M${f(a+1.35)} ${f(v+.52)}Q${m} ${f(v+1.65)} ${f(b-1.3)} ${f(v+.2)}" fill="none" stroke="#cfcef0" stroke-width=".18" stroke-linecap="round"/>`);
 }
 const jewelX=f(c+.25),jewelY=f(y+3.65);
 const diamond=(rx,ry)=>`M${jewelX} ${f(jewelY-ry)}L${f(jewelX+rx)} ${jewelY}L${jewelX} ${f(jewelY+ry)}L${f(jewelX-rx)} ${jewelY}Z`;
 const content=`<defs><filter id="${id}-white"><feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0"/></filter><filter id="${id}-black"><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0"/></filter><g id="${id}-skin">${skin}</g><mask id="${id}-near" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226" style="mask-type:luminance"><use xlink:href="#${id}-skin" filter="url(#${id}-white)"/></mask><mask id="${id}-far" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226" style="mask-type:luminance"><rect width="140" height="226" fill="white"/><use xlink:href="#${id}-skin" filter="url(#${id}-black)"/></mask><linearGradient id="${id}-cylinder" gradientUnits="userSpaceOnUse" x1="${l}" y1="0" x2="${r}" y2="0"><stop stop-color="#454d82"/><stop offset=".2" stop-color="#7771b6"/><stop offset=".48" stop-color="#a49bd8"/><stop offset=".76" stop-color="#7873b5"/><stop offset="1" stop-color="#4a547f"/></linearGradient></defs>`+
  `<g data-component="seed-r21-far-leg-band" mask="url(#${id}-far)">${far.join('')}</g>`+
  `<g data-component="seed-r21-near-leg-band" mask="url(#${id}-near)">${bands.join('')}`+
  paint(diamond(1.48,2.05),'#526397','stroke="#48567d" stroke-width=".22"')+
  paint(diamond(1.04,1.52),'#b0dee6')+
  paint(`M${jewelX} ${f(jewelY-1.52)}L${f(jewelX+1.04)} ${jewelY}L${jewelX} ${f(jewelY+.22)}L${f(jewelX-.7)} ${jewelY}Z`,'#e5f7f7')+
  paint(`M${jewelX} ${f(jewelY+.22)}L${f(jewelX+1.04)} ${jewelY}L${jewelX} ${f(jewelY+1.52)}Z`,'#78b8d2')+'</g>';
 return {markup:content,registration:{y,left:l,right:r,lowerCrossSection:e1,nearMask:'exact retained front-leg alpha',farMask:'inverse of exact retained front-leg alpha'}};
}

const fitted=await fittedWrap(await fs.readFile(path.join(source,'anatomy-parts/front-leg.svg'),'utf8'),'standard');
const manifestPath=path.join(source,'compatibility/manifest.json');
const manifest=JSON.parse(await fs.readFile(path.resolve(source,'../../../../results/R20/seed/compatibility/manifest.json'),'utf8'));
const registrations={standard:fitted.registration};
const outputs=[[path.join(source,'parts/bottom.svg'),wrap(skirt+fitted.markup)]];
for(const [id,pose]of Object.entries(manifest.poses)){
 if(id==='native-body-1'){registrations[id]={retained:'R17 proven near/far band graph unchanged'};continue;}
 const leg=await fs.readFile(path.join(source,'compatibility',pose.anatomy['front-leg']),'utf8');
 const packed=await fittedWrap(leg,id,133.2);
 const relative=id+'/parts/bottom.svg';
 const bytes=wrap(skirt+packed.markup);
 outputs.push([path.join(source,'compatibility',relative),bytes]);
 pose.layers.bottom=relative;
 pose.hashes['layers.bottom']=sha(bytes);
 pose.provenance.push({round:'R21',part:'bottom / paired thigh band',method:'Retain the previously inherited skirt; replace the inherited flat strips with separate near cylindrical bands and masked far returns registered to this exact native front-leg paint. Body, hands, skirt contours and existing bindings unchanged.',registration:packed.registration});
 registrations[id]=packed.registration;
}
for(const [file,bytes]of outputs)await fs.writeFile(file,bytes);
await fs.writeFile(manifestPath,JSON.stringify(manifest,null,2)+'\n');
await fs.writeFile(path.resolve(source,'../../../../results/R21/seed/author/leg-band-registration.json'),JSON.stringify(registrations,null,2)+'\n');
console.log(JSON.stringify({standard:'bottom only',compatibilityBottomsAdded:11,provenBody1Retained:true,anatomyChanged:false}));

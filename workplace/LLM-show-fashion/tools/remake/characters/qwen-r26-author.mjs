// R26 Qwen author only: unify three short panels into one suspended shawl return.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {wrap,strip,namespace,order} from '../../fashion-character.mjs';
import {assertSvgPathCommands} from '../svg-path-commands.mjs';
import {validateCompatibilityManifest} from '../pose-contracts.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const role=path.join(root,'ai-workspace/workspace/qwen'),compat=path.join(role,'compatibility'),out=path.join(root,'results/R26/qwen');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const read=f=>fs.readFile(f,'utf8'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const raster=(s,n=1)=>sharp(Buffer.from(s),{density:72*n}).png().toBuffer();
const p=(d,fill)=>`<path d="${d}" fill="${fill}"/>`;
const l=(d,c)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>`;
function group(s,value,attr='data-component'){
 const m=new RegExp(`<g\\b[^>]*\\b${attr}="${value}"[^>]*>`).exec(s);if(!m)throw Error('Missing '+value);
 let depth=0;for(const t of s.slice(m.index).matchAll(/<\/?g\b[^>]*>/g)){depth+=t[0].startsWith('</')?-1:1;if(!depth)return{start:m.index,end:m.index+t.index+t[0].length,text:s.slice(m.index,m.index+t.index+t[0].length)};}
 throw Error('Unclosed '+value);
}
function valid(s,label){
 assertSvgPathCommands(s,label);const ids=[...s.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);if(new Set(ids).size!==ids.length)throw Error('Duplicate ids '+label);
 for(const m of s.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!ids.includes(m[1]))throw Error('Unresolved '+m[1]);
 if(/<image\b|<script\b|<foreignObject\b|\son\w+\s*=|data:image\//i.test(s))throw Error('Unexpected payload '+label);
}
async function files(d){const a=[];for(const e of await fs.readdir(d,{withFileTypes:true})){const f=path.join(d,e.name);if(e.isDirectory())a.push(...await files(f));else a.push(f);}return a;}
async function protectedAssets(){const a={};for(const d of ['parts','anatomy-parts','compatibility'])for(const f of await files(path.join(role,d))){const rel=path.relative(role,f).replaceAll('\\','/');if(!rel.endsWith('.svg')||rel==='parts/bottom.svg'||/^compatibility\/[^/]+\/(?:parts\/bottom|full-compatible)\.svg$/.test(rel))continue;a[rel]=sha(await fs.readFile(f));}return a;}
async function save(f,s,scales=[1,3]){valid(s,f);await fs.writeFile(f,s);for(const n of scales)await fs.writeFile(f.replace('.svg',n===1?'.png':`-${n}x.png`),await raster(s,n));}
function returnCloth(){
 // All new marks use straight polygon edges; the fixed-width strokes are 1px.
 // Width changes belong to closed cloth faces, never to pressure-sensitive pens.
 return `<g data-component="qwen-r26-continuous-waist-shawl-return" data-source="standard-visible-right-waist-drape" data-pen-width="1">`+
 p('M80.8 95.1L83.1 104.2L86.2 114.4L91.6 125.5L97.1 136.1L98.1 147.3L99.2 159.7L102.2 171.6L108.2 184.7L104.4 188.1L98.2 188.6L91.3 186.9L88.9 174.3L85.2 162.8L81.5 152.7L78.9 143.2L77.4 135.1L78.1 122.8L79.3 108.8Z','#343d66')+
 // The tucked fold opens from the waist, broadens under gravity, then turns back.
 p('M80.8 97.2L80.3 111.8L79.3 124.4L79.4 135.8L81.8 146.8L86.4 157.3L92.3 168.4L100.2 179.9L106.3 185.3L102.3 185.4L95.9 179.8L88.5 169.1L82.4 157.4L78.8 146.4L76.8 136.1L77.9 122.6L79.3 108.8Z','#65749a')+
 p('M79.8 112.8L79.1 126.8L79.5 136L82.1 146.5L86.5 156.3L92.1 166.9L88.5 162.2L83.6 154.4L79.8 145.9L77.9 136L78.3 123.9Z','#8795b4')+
 // Broad face and dark valley have unequal lengths; neither is a tier hem.
 p('M83.1 106.1L85.4 118.4L89.7 130.8L94.2 140.2L95.3 153.1L98.4 167.4L102.5 178.2L104.7 182L99.7 177.7L94.1 166.8L90.3 154.2L87.7 141.5L84.8 129.1L82.9 118.2Z','#414e79')+
 p('M82.2 111.2L83.3 124.8L87.2 136.3L90.2 143.8L90.3 153L94.7 165.9L91.2 160.8L86.7 151.1L83.6 140.2L80.9 129.4L80.5 120.4Z','#252e50')+
 p('M87.7 121.7L92.4 131.1L96.5 138.1L97.3 147L96.3 145.4L93.6 136.8L89.6 129.5Z','#59668d')+
 p('M92.9 150.5L95.4 157.8L98.6 173.8L102.4 182.1L100.9 183.9L96.6 175.9L93.8 166.4Z','#2b3457')+
 // Short compression faces start below the retained waist attachment.
 p('M81.5 101.3L84.6 108.5L88 111.8L85.7 111.2L82.6 108.1Z','#69759b')+
 p('M82.2 110.7L85.6 116.2L89 118.8L86.1 118.1L83.2 115.2Z','#202d4d')+
 p('M84.1 116.7L87 121.5L90.9 124.5L88 123.6L84.7 120.4Z','#6c789d')+
 p('M87.7 128.7L90.4 132.1L94.1 134.3L91.7 134.1L89.5 132.5Z','#7784a5')+
 // One embroidered return edge; three transverse metallic tier bars are removed.
 l('M80.2 106L79.1 121.7L78.6 134.9L80.7 146.1L85.3 157.1L91.2 168.5L98.3 179.1L104.6 185.4','#a89b8f')+
 l('M80.5 126.6L80.5 134.4M82.3 146.1L84.1 150.4M89.1 160.5L91.2 164.6M95.5 171.5L98.2 175.4','#c3b19a')+
 // Tiny branches follow the folded border instead of traversing the skirt.
 l('M82.3 139L83.7 140.9L83.3 143.2M84.4 146.4L86.4 146.1L87.6 147.7M88.7 156.7L90.7 157.4L91.1 159.7M93.9 166.8L96 166.6L97.6 168.4','#aa9e91')+
 '</g>';
}
function updateBottom(s){
 if(s.includes('qwen-r26-continuous-waist'))throw Error('Already R26');
 for(const n of ['qwen-remake-skirt-r10-lower-overlap','qwen-remake-skirt-r10-middle-overlap']){const g=group(s,n);s=s.slice(0,g.start)+s.slice(g.end);}
 const old=group(s,'qwen-remake-skirt-waist-sewn-blue-leaf');s=s.slice(0,old.start)+returnCloth()+s.slice(old.end);
 const shadow=/<path\b[^>]*\bd="M86 159C92 162\.5 98 161\.7 101 158\.5L102\.2 161\.2C98 165 92 165\.5 86 162Z"[^>]*\/>/g;
 if(!shadow.test(s))throw Error('Missing old transverse tier shadow');shadow.lastIndex=0;s=s.replace(shadow,'');valid(s,'R26 bottom');return s;
}
function withBottom(s,bottom){const g=group(s,'layer-bottom','id');return s.slice(0,g.start)+`<g id="layer-bottom">${namespace(strip(bottom),'qwen-r26-bottom')}</g>`+s.slice(g.end);}
async function assemble(pose){return wrap((await Promise.all(order.map(async k=>namespace(strip(await read(path.join(compat,pose.layers[k]))),'qw-r26-'+k)))).join(''));}
async function compare(name,a,b,roi=null,scale=1){
 const crop=async s=>sharp(await raster(s)).extract({left:roi[0],top:roi[1],width:roi[2],height:roi[3]}).resize(roi[2]*scale,roi[3]*scale,{kernel:'nearest'}).png().toBuffer();
 const one=roi?await crop(a):await raster(a);
 const two=roi?await crop(b):await raster(b),m=await sharp(one).metadata();
 await sharp({create:{width:m.width*2,height:m.height,channels:4,background:'#eeebf2'}}).composite([{input:one,left:0,top:0},{input:two,left:m.width,top:0}]).png().toFile(path.join(out,name));
}
if(process.argv.includes('--prepare')){
 try{await fs.access(path.join(out,'baseline.json'));throw Error('Baseline exists');}catch(e){if(e.code!=='ENOENT')throw e;}
 const frozen=JSON.parse(await read(path.join(root,'ai-workspace/runtime/review-rounds/round-85/catalog.json'))).characters.find(c=>c.id==='qwen');
 const runtime=path.join(root,'ai-workspace/runtime'),before=await read(path.join(role,'character.svg'));
 if(sha(before)!==sha(await fs.readFile(path.join(runtime,frozen.full.slice(1)))))throw Error('R25 full mismatch');
 for(const k of order)if(sha(await fs.readFile(path.join(role,'parts',k+'.svg')))!==sha(await fs.readFile(path.join(runtime,frozen.layers[k].slice(1)))))throw Error('R25 layer mismatch '+k);
 const manifest=JSON.parse(await read(path.join(compat,'manifest.json')));
 for(const[id,pose]of Object.entries(manifest.poses))for(const g of ['layers','anatomy'])for(const[k,f]of Object.entries(pose[g]))if(sha(await fs.readFile(path.join(compat,f)))!==sha(await fs.readFile(path.join(runtime,frozen.compatibility.poses[id][g][k].slice(1)))))throw Error('R25 compatible mismatch '+id+'/'+k);
 await fs.mkdir(out,{recursive:true});await fs.writeFile(path.join(out,'baseline.json'),JSON.stringify({round:'R26',priorInputHash:frozen.inputHash,previousCompositeSha256:sha(before),bottomSha256:sha(await fs.readFile(path.join(role,'parts/bottom.svg'))),protected:await protectedAssets(),targetGeometryHashes:Object.fromEntries(Object.entries(manifest.poses).map(([id,p])=>[id,p.targetGeometryHash]))},null,2)+'\n');
 await save(path.join(out,'before.svg'),before,[1]);await save(path.join(out,'before-bottom.svg'),await read(path.join(role,'parts/bottom.svg')),[1]);
 console.log(JSON.stringify({prepared:true,out}));
}else if(process.argv.includes('--preview')||process.argv.includes('--apply')){
 const baseline=JSON.parse(await read(path.join(out,'baseline.json'))),before=await read(path.join(out,'before.svg')),oldBottom=await read(path.join(out,'before-bottom.svg')),updated=updateBottom(oldBottom),after=withBottom(before,updated);
 await save(path.join(out,'after.svg'),after,[1]);await save(path.join(out,'after-bottom.svg'),updated,[1]);
 await compare('before-after-1x.png',before,after);await compare('bottom-before-after-1x.png',oldBottom,updated);
 await compare('drape-before-after-4x.png',before,after,[72,91,40,100],4);await compare('bottom-before-after-4x.png',oldBottom,updated,[72,91,40,100],4);
 if(process.argv.includes('--apply')){
  if(sha(await fs.readFile(path.join(role,'character.svg')))!==baseline.previousCompositeSha256||sha(await fs.readFile(path.join(role,'parts/bottom.svg')))!==baseline.bottomSha256)throw Error('Workspace changed');
  await save(path.join(role,'parts/bottom.svg'),updated);await save(path.join(role,'character.svg'),after);
  const manifest=JSON.parse(await read(path.join(compat,'manifest.json'))),contracts=JSON.parse(await read(path.join(role,'../pose-contracts/contracts.json'))),panels=[],targets=[];
  for(const[id,pose]of Object.entries(manifest.poses)){
   if(pose.targetGeometryHash!==baseline.targetGeometryHashes[id]||pose.targetGeometryHash!==contracts.poses[id].targetGeometryHash)throw Error('Changed geometry '+id);
   const file=path.join(compat,pose.layers.bottom),old=await read(file),current=updateBottom(old);await save(file,current,[3]);pose.hashes.bottom={svgSha256:sha(current),bytes:Buffer.byteLength(current)};
   pose.provenance.push({kind:'R26 single continuous waist-hung shawl return',part:'bottom',source:'ai-reference/qwen/standard.jpg; fashion-design/03-garment.md 4.3,4.7,4.8',method:'Three previous blue short tier components and their transverse shadow replaced by one continuous deep cloth face, a longer folded reverse, separate broad valley and short waist compression faces. New art uses only M/L/Z closed faces and fixed 1px straight strokes. Existing ownership mask, waist position, ivory front panel, skirt hem, native pose and all hand/prop contacts retained.'});
   const svg=await assemble(pose);await save(path.join(compat,id,'full-compatible.svg'),svg,[3]);const im=await raster(svg);panels.push(im);await fs.writeFile(path.join(out,id+'-replay.png'),im);targets.push({id,targetGeometryHash:pose.targetGeometryHash,bottomSha256:sha(current),fullSha256:sha(svg),nativeGeometryAndHandsRetained:true,rendered:true});
  }
  manifest.previousSourceRound=manifest.sourceRound;manifest.sourceRound=86;manifest.iteration='R26: right waist-hung continuous deep shawl return replaces three blue tier panels. R25 ivory cuff, R23 inner hems, R22 waist chain, R20 hair and all native pose sources retained.';
  manifest.codeHashes['qwen-r26-author.mjs']=sha(await fs.readFile(fileURLToPath(import.meta.url)));manifest.standardLayerHashes=Object.fromEntries(await Promise.all(order.map(async k=>[k,sha(await fs.readFile(path.join(role,'parts',k+'.svg')))])));
  const validation=validateCompatibilityManifest(manifest,contracts);if(!validation.valid)throw Error(validation.errors.join('; '));manifest.validation={...validation,artReview:'R26 author proof only; awaiting independent review.'};await fs.writeFile(path.join(compat,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
  const protectedNow=await protectedAssets();for(const[k,h]of Object.entries(baseline.protected))if(protectedNow[k]!==h)throw Error('Protected SVG changed '+k);
  await sharp({create:{width:560,height:678,channels:4,background:'#eeebf2'}}).composite(panels.map((input,i)=>({input,left:i%4*140,top:Math.floor(i/4)*226}))).png().toFile(path.join(out,'twelve-targets-1x.png'));
  const a=await sharp(await raster(before)).ensureAlpha().raw().toBuffer(),b=await sharp(await raster(after)).ensureAlpha().raw().toBuffer();let pixels=0;const bounds={left:140,top:226,right:0,bottom:0};
  for(let y=0;y<226;y++)for(let x=0;x<140;x++){const i=(y*140+x)*4;if([0,1,2,3].some(k=>a[i+k]!==b[i+k])){pixels++;bounds.left=Math.min(bounds.left,x);bounds.top=Math.min(bounds.top,y);bounds.right=Math.max(bounds.right,x+1);bounds.bottom=Math.max(bounds.bottom,y+1);}}
  await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify({round:'R26',internalRound:86,role:'qwen',priorInputHash:baseline.priorInputHash,beforeSha256:sha(before),afterSha256:sha(after),changedStandardLayers:['bottom'],changedNativePixels:pixels,changedPixelBounds:bounds,protectedSvgCount:Object.keys(protectedNow).length,protectedSvgUnchanged:true,component:'qwen-r26-continuous-waist-shawl-return',newCommands:['M','L','Z'],newStrokeWidths:[1],newGradientCount:0,roi:[72,91,40,100],compatibility:targets,validation,residual:'Only qw25-r-layer and local drape rhythm addressed. Hair volume, print fidelity, waist badge, bag and shoes remain pending; no scoring, sample or shared catalog refresh.'},null,2)+'\n');
  console.log(JSON.stringify({applied:true,out,targets:targets.length,protectedSvgCount:Object.keys(protectedNow).length,changedNativePixels:pixels,bounds}));
 }else console.log(JSON.stringify({preview:true,out}));
}else throw Error('Use --prepare, --preview or --apply');

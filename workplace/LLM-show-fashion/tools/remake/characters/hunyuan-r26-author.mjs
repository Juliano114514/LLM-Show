// Hunyuan's R26 local author pass. R25 remains the immutable input.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {wrap,strip,namespace,order} from '../../fashion-character.mjs';
import {assertSvgPathCommands} from '../svg-path-commands.mjs';
import {validateCompatibilityManifest} from '../pose-contracts.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const role=path.join(root,'ai-workspace/workspace/hunyuan');
const src=path.join(role,'r25-standard'),dst=path.join(role,'r26-standard'),out=path.join(root,'results/R26/hunyuan');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const read=f=>fs.readFile(f,'utf8'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const p=(d,c,extra='')=>`<path d="${d}" fill="${c}" ${extra}/>`;
const line=(d,c)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/>`;
function group(s,key,value){
 const re=new RegExp(`<g\\b[^>]*\\b${key}="${value}"[^>]*>`),m=re.exec(s);if(!m)throw Error('Missing '+key+':'+value);
 let n=0;for(const t of s.slice(m.index).matchAll(/<\/?g\b[^>]*>/g)){n+=t[0].startsWith('</')?-1:1;if(!n)return {start:m.index,end:m.index+t.index+t[0].length,text:s.slice(m.index,m.index+t.index+t[0].length)};}
 throw Error('Unclosed '+value);
}
function replaceGroup(s,key,value,replacement){const g=group(s,key,value);return s.slice(0,g.start)+replacement+s.slice(g.end);}
function valid(s,label){
 assertSvgPathCommands(s,label);const ids=[...s.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);if(ids.length!==new Set(ids).size)throw Error('Duplicate id '+label);
 for(const m of s.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!ids.includes(m[1]))throw Error('Dangling id '+label+':'+m[1]);
 if(/<image\b|<script\b|<foreignObject\b|\son\w+\s*=|data:image\//i.test(s))throw Error('Unexpected payload '+label);
}
async function files(d){const a=[];for(const e of await fs.readdir(d,{withFileTypes:true})){const f=path.join(d,e.name);if(e.isDirectory())a.push(...await files(f));else a.push(f);}return a;}
const raster=s=>sharp(Buffer.from(s)).png().toBuffer();
async function png(name,s,n=1){let im=sharp(await raster(s));if(n!==1)im=im.resize(140*n,226*n,{kernel:'nearest'});await im.png().toFile(path.join(out,name));}
async function compare(name,svgs,roi,n=1){
 const images=await Promise.all(svgs.map(async s=>{let im=sharp(await raster(s));if(roi)im=im.extract({left:roi[0],top:roi[1],width:roi[2],height:roi[3]});const w=(roi?.[2]||140)*n,h=(roi?.[3]||226)*n;return im.resize(w,h,{kernel:'nearest'}).png().toBuffer();}));
 const w=(roi?.[2]||140)*n,h=(roi?.[3]||226)*n;
 await sharp({create:{width:w*images.length,height:h,channels:4,background:'#e8e6ec'}}).composite(images.map((input,i)=>({input,left:i*w,top:0}))).png().toFile(path.join(out,name));
}
function bottom(s){
 if(s.includes('hunyuan-r26-inner-skirt-overlap'))throw Error('Already R26');
 const oldFront=group(s,'data-component','r21-independent-front-skirt');
 const outline=/<path d="([^"]+)" fill="url\(#r25-front-ivory\)"/.exec(oldFront.text)?.[1];
 const m=/ C([^ ]+) 120 ([^ ]+) 158 ([^ ]+) 198\.8/.exec(outline||'');
 const right=Number(m?.[3]),left=Number(/Q[^Q]*? ([\d.]+) 197\.4 C/.exec(outline||'')?.[1]);
 if(!m||!Number.isFinite(left)||!Number.isFinite(right))throw Error('Unknown R25 panel outline');
 const x=t=>Number((left+(right-left)*t).toFixed(3));
 // Own polygonal lower boundary: one near return, a lower middle face and a shorter far edge.
 const hem=`L${x(.93)} 198.55 L${x(.82)} 199.15 L${x(.71)} 199.65 L${x(.64)} 199.25 L${x(.54)} 199.9 L${x(.41)} 199.6 L${x(.3)} 199 L${x(.19)} 198.7 L${x(.08)} 198 L${left} 197.4`;
 // Preserve the waist, the long side control points and R25's soft upper folds.
 // Keep the original paint's object bounding box so its inherited gradient does
 // not recolour the entire skirt when the bottom is locally clipped shorter.
 s=s.replace('</defs>',`<clipPath id="r26-front-lower-edge-only"><path d="M0 0L140 0L140 198.8L${right} 198.8 ${hem} L0 197.4Z"/></clipPath></defs>`);
 s=s.replace(`<path d="${outline}" fill="url(#r25-front-ivory)"`,`<path d="${outline}" fill="url(#r25-front-ivory)" clip-path="url(#r26-front-lower-edge-only)"`);
 let front=group(s,'data-component','r21-independent-front-skirt').text;
 const soft=group(front,'data-component','r25-waist-loaded-soft-turning-planes');
 front=front.slice(0,soft.start)+'<g clip-path="url(#r26-front-lower-edge-only)">'+soft.text+'</g>'+front.slice(soft.end);
 const paths=[...front.matchAll(/<path\b[^>]*\/>/g)].map(m=>m[0]);
 const oldShadow=paths[0];
 const edge=[[0,197.4],[.08,198],[.19,198.7],[.3,199],[.41,199.6],[.54,199.9],[.64,199.25],[.71,199.65],[.82,199.15],[.93,198.55],[1,198.8]];
 const points=(dy=0)=>edge.map(([t,y])=>`${x(t)} ${Number((y+dy).toFixed(3))}`);
 const shadow=p('M'+points(.5).join(' L')+' L'+points(1.5).reverse().join(' L')+'Z','#b5a7c1','opacity=".42"');
 front=front.replace(oldShadow,shadow);
 // The existing two flowers and long inset side embroidery remain at their R25 seats.
 // Old hem-only strokes and old little return capsules are superseded, not painted over.
 front=front.replace(/<path\b[^>]*stroke="(?:#fffdfa|#b9adc4)"[^>]*\/>/g,'');
 front=front.replace(/<path\b[^>]*fill="#d4c9dd"[^>]*\/>/g,'');
 front=replaceGroup(front,'data-component','r25-unequal-front-hem-returns','');
 const hemArt='<g data-component="hunyuan-r26-independent-front-thin-hem" data-pen-width="1">'+
 p('M'+points(-.2).join(' L')+' L'+points(.65).reverse().join(' L')+'Z','#d9cede')+
 p(`M${x(.14)} 198.3L${x(.22)} 198.7L${x(.29)} 199.15L${x(.26)} 199.7L${x(.18)} 199.1Z`,'#c0b1cb')+
 p(`M${x(.72)} 199.45L${x(.79)} 198.9L${x(.87)} 198.6L${x(.85)} 199.3L${x(.77)} 199.9Z`,'#cabdd3')+
 line(`M${x(.025)} 197.7L${x(.09)} 198L${x(.18)} 198.45M${x(.32)} 198.9L${x(.41)} 199.4L${x(.51)} 199.65M${x(.82)} 198.95L${x(.92)} 198.55`,'#fcf8fc')+'</g>';
 front=front.replace(/<\/g>$/,hemArt+'</g>');
 s=replaceGroup(s,'data-component','r21-independent-front-skirt',front);
 // The closed original inner envelope stays intact: separate overlapping faces lie inside it.
 const under='<g data-component="hunyuan-r26-inner-skirt-overlap" data-pen-width="1">'+
 p(`M${x(-.09)} 190L${x(.48)} 190L${x(.46)} 199L${x(.52)} 207.35L${x(.33)} 210.1L${x(.12)} 210.65L${x(-.09)} 208.9Z`,'#eee8f1')+
 p(`M${x(.4)} 190L${x(.56)} 190L${x(.56)} 198.5L${x(.52)} 207.35L${x(.33)} 210.1L${x(.27)} 210.2L${x(.45)} 206.7Z`,'#e0d5e6')+
 p(`M${x(.61)} 190L${x(1.07)} 190L${x(1.17)} 207.2L${x(.96)} 209.45L${x(.79)} 208.6L${x(.68)} 202.2Z`,'#e9e2ee')+
 p(`M${x(.68)} 195L${x(.78)} 201.6L${x(.81)} 207.7L${x(.96)} 209.45L${x(.91)} 209.55L${x(.76)} 208.7L${x(.71)} 201.8Z`,'#ddd1e4')+
 p(`M${x(.02)} 198L${x(.07)} 204.3L${x(.04)} 209.6L${x(.1)} 210.4L${x(.15)} 206.3L${x(.14)} 199Z`,'#faf6fa')+
 p(`M${x(.91)} 198.8L${x(.95)} 205.4L${x(1.0)} 208.5L${x(1.05)} 207.9L${x(.99)} 201Z`,'#f9f4fa')+
 line(`M${x(-.07)} 208.7L${x(.12)} 210.3L${x(.31)} 209.8L${x(.45)} 208M${x(.8)} 208.25L${x(.96)} 209.1L${x(1.15)} 207.1`,'#d5c9de')+
 '</g>';
 const u=group(s,'data-component','r21-closed-under-skirt');
 const text=u.text.replace(/<\/g><\/g>$/,under+'</g></g>');
 s=s.slice(0,u.start)+text+s.slice(u.end);valid(s,'R26 bottom');return s;
}
async function main(){
 await fs.mkdir(out,{recursive:true});
 const frozen=JSON.parse(await read(path.join(root,'ai-workspace/runtime/review-rounds/round-85/catalog.json'))).characters.find(c=>c.id==='hunyuan');
 const original=await read(path.join(src,'character.svg'));
 if(sha(original)!==sha(await fs.readFile(path.join(root,'ai-workspace/runtime',frozen.full.slice(1)))))throw Error('R25 frozen composite mismatch');
 const oldBottom=await read(path.join(src,'parts/bottom.svg')),newBottom=bottom(oldBottom);
 const g=group(original,'data-slot','bottom');
 const updated=original.slice(0,g.start)+'<g data-slot="bottom">'+namespace(strip(newBottom),'bottom')+'</g>'+original.slice(g.end);valid(updated,'R26 standard');
 await png('before-1x.png',original);await png('before-4x.png',original,4);await png('after-1x.png',updated);await png('after-4x.png',updated,4);
 await fs.writeFile(path.join(out,'before.svg'),original);await fs.writeFile(path.join(out,'character.svg'),updated);await fs.writeFile(path.join(out,'bottom.svg'),newBottom);
 await compare('standard-before-after-1x.png',[original,updated]);await compare('skirt-before-after-4x.png',[oldBottom,newBottom],[30,183,79,33],4);
 const nativeDir=path.resolve(root,'../../qq-show-fashion/fashion/extracted');
 const natives=await Promise.all(['1018139-421','1017290-421'].map(id=>read(path.join(nativeDir,id+'.swf/frames/1.svg'))));
 await compare('native-before-after-1x.png',[...natives,oldBottom,newBottom]);
 await compare('native-1018139-4x.png',[natives[0]],[45,91,60,45],4);
 if(!process.argv.includes('--apply')){console.log(JSON.stringify({preview:true,out}));return;}
 try{await fs.access(dst);if(!process.argv.includes('--revise')||JSON.parse(await read(path.join(dst,'integration.json'))).round!=='R26')throw Error('R26 target exists');}catch(e){if(e.code!=='ENOENT')throw e;}
 await fs.cp(src,dst,{recursive:true});await fs.writeFile(path.join(dst,'parts/bottom.svg'),newBottom);await fs.writeFile(path.join(dst,'character.svg'),updated);
 const compat=path.join(dst,'compatibility'),manifest=JSON.parse(await read(path.join(compat,'manifest.json'))),contracts=JSON.parse(await read(path.join(role,'../pose-contracts/contracts.json')));
 const variants=[];
 for(const[id,pose]of Object.entries(manifest.poses)){
  const f=path.join(compat,pose.layers.bottom),before=await read(f),after=bottom(before);await fs.writeFile(f,after);pose.hashes['layers.bottom']=sha(after);
  pose.provenance.push({revision:'R26',part:'bottom.front-edge-and-inner-overlap',source:'standard.jpg; fashion-design/garments.md 3.13-3.15; drawing-study/02 and 03; native 1018139-421 layering only',changes:'Own M/L/Z lower inner-skirt faces, unequal overlapping hem planes, local front hem raised about 2-3px. New strokes fixed 1px. Existing upper folds, waist, closed envelope, target pose, binding and anatomy unchanged.'});
  const all=await Promise.all(order.map(async k=>namespace(strip(await read(pose.layers[k]?path.join(compat,pose.layers[k]):path.join(dst,'parts',k+'.svg'))),'r26-'+id+'-'+k)));
  const full=wrap(all.join(''));valid(full,id);const im=await raster(full);await fs.writeFile(path.join(out,id+'-1x.png'),im);variants.push({id,beforeBottomSha256:sha(before),afterBottomSha256:sha(after),targetGeometryHash:pose.targetGeometryHash,im});
 }
 manifest.authorRevision={round:'R26',internalRound:86,baseline:'v-'+frozen.inputHash.slice(0,16),scope:'Local independent front hem and staggered under-skirt exposed band; R25 upper folds and R24 coat retained.'};
 manifest.standardLayerHashes=Object.fromEntries(await Promise.all(order.map(async k=>[k,sha(await fs.readFile(path.join(dst,'parts',k+'.svg')))])));
 manifest.standardSha256=sha(updated);manifest.authorCodeSha256=sha(await fs.readFile(fileURLToPath(import.meta.url)));
 const validation=validateCompatibilityManifest(manifest,contracts);if(!validation.valid)throw Error(validation.errors.join('; '));
 await fs.writeFile(path.join(compat,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 const integration=JSON.parse(await read(path.join(dst,'integration.json')));integration.round='R26';integration.baseline='v-'+frozen.inputHash.slice(0,16);await fs.writeFile(path.join(dst,'integration.json'),JSON.stringify(integration,null,2)+'\n');
 const diffs=[];let svgs=0,protectedSvg=0;
 for(const f of await files(src)){
  const rel=path.relative(src,f).replaceAll('\\','/'),a=await fs.readFile(f),b=await fs.readFile(path.join(dst,rel));
  const allowed=rel==='character.svg'||rel==='parts/bottom.svg'||/^compatibility\/native-body-\d+\/parts\/bottom\.svg$/.test(rel)||rel==='compatibility/manifest.json'||rel==='integration.json';
  if(sha(a)!==sha(b)){if(!allowed)throw Error('Unrelated file changed: '+rel);diffs.push({file:rel,before:sha(a),after:sha(b)});}
  if(rel.endsWith('.svg')){svgs++;valid(b.toString(),rel);if(!allowed)protectedSvg++;}
 }
 for(const[id,pose]of Object.entries(manifest.poses))for(const cat of ['layers','anatomy'])for(const[k,f]of Object.entries(pose[cat]))if(pose.hashes[cat+'.'+k]!==sha(await fs.readFile(path.join(compat,f))))throw Error('Manifest hash mismatch '+id+'/'+k);
 await sharp({create:{width:560,height:678,channels:4,background:'#e8e6ec'}}).composite(variants.map((v,i)=>({input:v.im,left:i%4*140,top:Math.floor(i/4)*226}))).png().toFile(path.join(out,'compatibility-12-1x.png'));
 const lowerProof=await Promise.all(variants.map(v=>sharp(v.im).extract({left:20,top:185,width:105,height:31}).resize(420,124,{kernel:'nearest'}).png().toBuffer()));
 await sharp({create:{width:1680,height:372,channels:4,background:'#e8e6ec'}}).composite(lowerProof.map((input,i)=>({input,left:i%4*420,top:Math.floor(i/4)*124}))).png().toFile(path.join(out,'compatibility-12-hems-4x.png'));
 const a=await sharp(await raster(original)).ensureAlpha().raw().toBuffer(),b=await sharp(await raster(updated)).ensureAlpha().raw().toBuffer();let changedPixels=0,above185=0,maxAbove185=0,bounds={left:140,top:226,right:0,bottom:0},materialBounds={left:140,top:226,right:0,bottom:0};
 for(let y=0;y<226;y++)for(let x=0;x<140;x++){const i=(y*140+x)*4,d=Math.max(...[0,1,2,3].map(k=>Math.abs(a[i+k]-b[i+k])));if(d){changedPixels++;bounds.left=Math.min(bounds.left,x);bounds.top=Math.min(bounds.top,y);bounds.right=Math.max(bounds.right,x+1);bounds.bottom=Math.max(bounds.bottom,y+1);if(y<185){above185++;maxAbove185=Math.max(maxAbove185,d);}if(d>1){materialBounds.left=Math.min(materialBounds.left,x);materialBounds.top=Math.min(materialBounds.top,y);materialBounds.right=Math.max(materialBounds.right,x+1);materialBounds.bottom=Math.max(materialBounds.bottom,y+1);}}}
 await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify({round:'R26',internalRound:86,role:'hunyuan',source:'r25-standard',target:'r26-standard',priorInputHash:frozen.inputHash,beforeSha256:sha(original),afterSha256:sha(updated),newArtCommands:['M','L','Z'],newStrokeWidths:[1],changedPixels,changedPixelBounds:bounds,changedBoundsExcludingOneLevelRasterRounding:materialBounds,pixelsAbove185:{count:above185,maxChannelDifference:maxAbove185},svgCount:svgs,protectedSvgUnchanged:protectedSvg,diffs,validation,compatibility:variants.map(({im,...rest})=>rest)},null,2)+'\n');
 console.log(JSON.stringify({applied:true,out,dst,svgCount:svgs,protectedSvgUnchanged:protectedSvg,changedPixels,bounds,diffCount:diffs.length}));
}
await main();

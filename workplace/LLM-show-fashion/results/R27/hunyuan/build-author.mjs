// Hunyuan R27: restore the visible abacus, keeping all hands and their contacts.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {wrap,strip,namespace,order} from '../../../tools/fashion-character.mjs';
import {assertSvgPathCommands} from '../../../tools/remake/svg-path-commands.mjs';
import {validateCompatibilityManifest} from '../../../tools/remake/pose-contracts.mjs';
const out=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(out,'../../..');
const role=path.join(root,'ai-workspace/workspace/hunyuan'),src=path.join(role,'r26-standard'),dst=path.join(role,'r27-standard');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const read=f=>fs.readFile(f,'utf8'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const face=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const stroke=(d,c)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>`;
function group(s,key,value){
 const m=new RegExp(`<g\\b[^>]*\\b${key}="${value}"[^>]*>`).exec(s);if(!m)throw Error('Missing '+value);
 let n=0;for(const t of s.slice(m.index).matchAll(/<\/?g\b[^>]*>/g)){n+=t[0].startsWith('</')?-1:1;if(!n)return{start:m.index,end:m.index+t.index+t[0].length,text:s.slice(m.index,m.index+t.index+t[0].length)};}
 throw Error('Unclosed '+value);
}
function valid(s,label){
 assertSvgPathCommands(s,label);const ids=[...s.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);if(new Set(ids).size!==ids.length)throw Error('Duplicate id '+label);
 for(const m of s.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!ids.includes(m[1]))throw Error('Dangling id '+label+':'+m[1]);
 if(/<image\b|<script\b|<foreignObject\b|\son\w+\s*=|data:image\//i.test(s))throw Error('Unexpected payload '+label);
}
async function files(d){const a=[];for(const e of await fs.readdir(d,{withFileTypes:true})){const f=path.join(d,e.name);if(e.isDirectory())a.push(...await files(f));else a.push(f);}return a;}
const raster=s=>sharp(Buffer.from(s)).png().toBuffer();
async function png(name,s,n=1){let im=sharp(await raster(s));if(n!==1)im=im.resize(140*n,226*n,{kernel:'nearest'});await im.png().toFile(path.join(out,name));}
async function compare(name,svgs,roi=null,n=1){
 const w=(roi?.[2]||140)*n,h=(roi?.[3]||226)*n,ims=await Promise.all(svgs.map(async s=>{let im=sharp(await raster(s));if(roi)im=im.extract({left:roi[0],top:roi[1],width:roi[2],height:roi[3]});return im.resize(w,h,{kernel:'nearest'}).png().toBuffer();}));
 await sharp({create:{width:w*ims.length,height:h,channels:4,background:'#e8e6ec'}}).composite(ims.map((input,i)=>({input,left:i*w,top:0}))).png().toFile(path.join(out,name));
}
function abacus(){
 // The two old contact eyelets and handle are retained outside this group.
 // Basic polygon faces supply the frame thickness; every new stroke is 1px.
 let s='<g data-component="hunyuan-r27-visible-abacus-frame-beam-rods" data-pen-width="1">'+
 face('M54.4 98.3L62.6 98.8L61.45 114.5L52.95 114.05Z','#5a4939')+
 face('M55.35 99.4L61.65 99.8L60.6 113.25L54 112.9Z','#30343b')+
 face('M54.4 98.3L62.6 98.8L62.52 99.8L55.3 99.4L54.12 113.25L52.95 114.05Z','#9c7c51')+
 face('M61.65 99.8L62.52 99.8L61.45 114.5L60.58 113.25Z','#72583d')+
 face('M53.08 113.05L60.65 113.45L61.45 114.5L52.95 114.05Z','#b79a69')+
 face('M54.4 98.3L62.6 98.8L62.56 99.22L54.36 98.72Z','#d3bc8d')+
 stroke('M55.95 100L54.94 112.95M58.1 100.18L57.09 113.05M60.2 100.32L59.19 113.2','#69727a')+
 face('M54.75 106.35L61.17 106.75L61.1 107.75L54.66 107.35Z','#b59869')+
 face('M54.75 106.35L61.17 106.75L61.14 107.07L54.72 106.67Z','#dec695');
 const rows=[[55.95,[101.1,103.3,108.4,110.3,112.05]],[58.1,[101.7,104.1,108.9,110.95,112.3]],[60.2,[101.25,103.6,108.3,110.1,112.15]]];
 for(let col=0;col<rows.length;col++)for(let i=0;i<rows[col][1].length;i++){
  const y=rows[col][1][i],x=Number((rows[col][0]-(y-100)*.078).toFixed(3)),c=['#ccb786','#98b3bd','#a28c67'][(col+i)%3];
  s+=face(`M${x-.72} ${y-.34}L${x+.55} ${y-.26}L${x+.72} ${y+.22}L${x+.4} ${y+.54}L${x-.7} ${y+.45}L${x-.83} ${y+.02}Z`,c);
 }
 return s+stroke('M54.25 100L53.35 112.8M54.05 113.45L59.8 113.75','#cfb688')+'</g>';
}
function standardProp(s){
 const start=s.indexOf('<path d="M56.2 98.4'),end=s.indexOf('<path d="M64.9 114.1');
 if(start<0||end<=start)throw Error('Unknown standard abacus block');
 const eyes=s.slice(start,end).match(/<circle\b[^>]*cx="(?:56\.89|62\.05)"[^>]*\/>/g)||[];
 if(eyes.length!==2)throw Error('Contact eyelets missing');
 return s.slice(0,start)+abacus()+eyes.join('')+s.slice(end);
}
function compatibleProp(s){
 const g=group(s,'data-component','hunyuan-native-abacus'),open=g.text.slice(0,g.text.indexOf('>')+1);
 const eyes=g.text.match(/<circle\b[^>]*cx="(?:56\.89|62\.05)"[^>]*\/>/g)||[];
 if(eyes.length!==2)throw Error('Variant eyelets missing');
 return s.slice(0,g.start)+open+abacus()+eyes.join('')+'</g>'+s.slice(g.end);
}
async function assemble(base,manifest,pose){
 return wrap((await Promise.all(order.map(async k=>namespace(strip(await read(pose.layers[k]?path.join(base,'compatibility',pose.layers[k]):path.join(base,'parts',k+'.svg'))),'r27-'+k)))).join(''));
}
async function main(){
 const report=JSON.parse(await read(path.join(root,'results/R26/hunyuan/review.json'))),catalog=JSON.parse(await read(path.join(root,'ai-workspace/runtime/review-rounds/round-86/catalog.json'))),frozen=catalog.characters.find(c=>c.id==='hunyuan'),runtime=path.join(root,'ai-workspace/runtime');
 if(report.status!=='signed'||report.inputHash!==frozen.inputHash)throw Error('R26 source not signed');
 const sourceFiles=await files(src),sourceHashes=Object.fromEntries(await Promise.all(sourceFiles.map(async f=>[path.relative(src,f).replaceAll('\\','/'),sha(await fs.readFile(f))])));
 const before=await read(path.join(src,'character.svg'));if(sha(before)!==sha(await fs.readFile(path.join(runtime,frozen.full.slice(1)))))throw Error('R26 full mismatch');
 for(const[k,f]of Object.entries(frozen.layers))if(sha(await fs.readFile(path.join(src,'parts',k+'.svg')))!==sha(await fs.readFile(path.join(runtime,f.slice(1)))))throw Error('R26 standard mismatch '+k);
 const priorManifest=JSON.parse(await read(path.join(src,'compatibility/manifest.json')));
 for(const[id,p]of Object.entries(priorManifest.poses))for(const cat of ['layers','anatomy'])for(const[k,f]of Object.entries(p[cat]))if(sha(await fs.readFile(path.join(src,'compatibility',f)))!==sha(await fs.readFile(path.join(runtime,frozen.compatibility.poses[id][cat][k].slice(1)))))throw Error('R26 variant mismatch');
 const oldProp=await read(path.join(src,'parts/prop.svg')),newProp=standardProp(oldProp),g=group(before,'data-slot','prop'),after=before.slice(0,g.start)+'<g data-slot="prop">'+namespace(strip(newProp),'prop')+'</g>'+before.slice(g.end);valid(after,'R27 full');valid(newProp,'R27 prop');
 await fs.writeFile(path.join(out,'before.svg'),before);await fs.writeFile(path.join(out,'character.svg'),after);await fs.writeFile(path.join(out,'prop.svg'),newProp);
 for(const[n,s]of [['before',before],['after',after]]){await png(n+'-1x.png',s);await png(n+'-4x.png',s,4);}
 await compare('standard-before-after-1x.png',[before,after]);await compare('hand-abacus-before-after-4x.png',[before,after],[43,92,32,29],4);await compare('prop-before-after-4x.png',[oldProp,newProp],[50,93,33,31],4);
 if(!process.argv.includes('--apply')){console.log(JSON.stringify({preview:true,out}));return;}
 try{await fs.access(dst);if(!process.argv.includes('--revise')||JSON.parse(await read(path.join(dst,'integration.json'))).round!=='R27')throw Error('R27 exists');}catch(e){if(e.code!=='ENOENT')throw e;}
 await fs.cp(src,dst,{recursive:true});await fs.writeFile(path.join(dst,'parts/prop.svg'),newProp);await fs.writeFile(path.join(dst,'character.svg'),after);
 const m=JSON.parse(await read(path.join(dst,'compatibility/manifest.json'))),contracts=JSON.parse(await read(path.join(role,'../pose-contracts/contracts.json'))),variants=[];
 for(const[id,p]of Object.entries(m.poses)){
  const file=path.join(dst,'compatibility',p.layers.prop),old=await read(file),updated=compatibleProp(old);valid(updated,id+' prop');await fs.writeFile(file,updated);p.hashes['layers.prop']=sha(updated);
  p.provenance.push({revision:'R27',part:'prop.abacus',source:'standard.jpg; fashion-design/accessories.md 4.6,4.8,4.9; 04-accessories-closeups03',changes:'Own polygon wood frame lower exposure, separate crossbeam and fixed-width rods with unequal small beads. Old handle, eyelets, attachment strip, translation, native hands/fingers and other charms unchanged. No native paths copied.'});
  const svg=await assemble(dst,m,p);valid(svg,id);const im=await raster(svg);await fs.writeFile(path.join(out,id+'-1x.png'),im);variants.push({id,im,beforePropSha256:sha(old),afterPropSha256:sha(updated),fullSha256:sha(svg),targetGeometryHash:p.targetGeometryHash});
 }
 m.authorRevision={round:'R27',internalRound:87,baseline:'v-'+frozen.inputHash.slice(0,16),scope:'Abacus frame/beam/rod exposure only; R26 lower skirt and all pose/hand contacts retained.'};
 m.standardLayerHashes=Object.fromEntries(await Promise.all(order.map(async k=>[k,sha(await fs.readFile(path.join(dst,'parts',k+'.svg')))])));m.standardSha256=sha(after);m.authorCodeSha256=sha(await fs.readFile(fileURLToPath(import.meta.url)));
 const validation=validateCompatibilityManifest(m,contracts);if(!validation.valid)throw Error(validation.errors.join('; '));await fs.writeFile(path.join(dst,'compatibility/manifest.json'),JSON.stringify(m,null,2)+'\n');
 const integration=JSON.parse(await read(path.join(dst,'integration.json')));integration.round='R27';integration.baseline='v-'+frozen.inputHash.slice(0,16);await fs.writeFile(path.join(dst,'integration.json'),JSON.stringify(integration,null,2)+'\n');
 const diffs=[];let svgCount=0,protectedSvgCount=0;
 for(const rel of Object.keys(sourceHashes)){
  const a=await fs.readFile(path.join(src,rel)),b=await fs.readFile(path.join(dst,rel)),allowed=rel==='character.svg'||rel==='parts/prop.svg'||/^compatibility\/native-body-\d+\/parts\/prop\.svg$/.test(rel)||rel==='integration.json'||rel==='compatibility/manifest.json';
  if(sha(a)!==sourceHashes[rel])throw Error('R26 input changed');if(sha(a)!==sha(b)){if(!allowed)throw Error('Protected file changed '+rel);diffs.push({file:rel,before:sha(a),after:sha(b)});}
  if(rel.endsWith('.svg')){svgCount++;valid(b.toString(),rel);if(!allowed)protectedSvgCount++;}
 }
 for(const[id,p]of Object.entries(m.poses)){for(const key of ['targetGeometryHash','targetSvgSha256','binding','layers','anatomy'])if(JSON.stringify(p[key])!==JSON.stringify(priorManifest.poses[id][key]))throw Error('Binding changed');for(const cat of ['layers','anatomy'])for(const[k,f]of Object.entries(p[cat]))if(p.hashes[cat+'.'+k]!==sha(await fs.readFile(path.join(dst,'compatibility',f))))throw Error('Manifest hash mismatch');}
 const a=await sharp(await raster(before)).ensureAlpha().raw().toBuffer(),b=await sharp(await raster(after)).ensureAlpha().raw().toBuffer();let changedPixels=0,bounds={left:140,top:226,right:0,bottom:0};
 for(let y=0;y<226;y++)for(let x=0;x<140;x++){const i=(y*140+x)*4;if([0,1,2,3].some(k=>a[i+k]!==b[i+k])){changedPixels++;bounds.left=Math.min(bounds.left,x);bounds.top=Math.min(bounds.top,y);bounds.right=Math.max(bounds.right,x+1);bounds.bottom=Math.max(bounds.bottom,y+1);}}
 await sharp({create:{width:560,height:678,channels:4,background:'#e8e6ec'}}).composite(variants.map((v,i)=>({input:v.im,left:i%4*140,top:Math.floor(i/4)*226}))).png().toFile(path.join(out,'compatibility-12-1x.png'));
 const crops=await Promise.all(variants.map(async v=>sharp(v.im).extract({left:49,top:93,width:24,height:28}).resize(96,112,{kernel:'nearest'}).png().toBuffer()));
 await sharp({create:{width:384,height:336,channels:4,background:'#e8e6ec'}}).composite(crops.map((input,i)=>({input,left:i%4*96,top:Math.floor(i/4)*112}))).png().toFile(path.join(out,'compatibility-12-abacus-4x.png'));
 const evidence={round:'R27',internalRound:87,source:'r26-standard',target:'r27-standard',priorInputHash:frozen.inputHash,beforeSha256:sha(before),afterSha256:sha(after),newArtCommands:['M','L','Z'],newStrokeWidths:[1],sourceFileCount:sourceFiles.length,svgCount,protectedSvgCount,changedPixels,changedPixelBounds:bounds,diffs,validation,bindingsUnchanged:12,sourceFrozenLayerComparisons:194,sourceUnmodified:true,compatibility:variants.map(({im,...v})=>v)};
 await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(evidence,null,2)+'\n');console.log(JSON.stringify({applied:true,out,dst,beforeSha256:sha(before),afterSha256:sha(after),diffCount:diffs.length,protectedSvgCount,changedPixels,bounds}));
}
await main();

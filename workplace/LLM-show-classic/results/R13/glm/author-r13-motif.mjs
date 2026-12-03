import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {sharp} from '../../../tools/pixel-svg.mjs';
import {resolveIterationLayers} from '../../../../frontend/classic/src/classic-iteration-layers.mjs';
const here=path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1'));
const base=path.resolve(here,'../../R12/glm/src'),out=path.join(here,'src'),ev=path.join(here,'evidence');
const repo=path.resolve(here,'../../../../..'),shared=path.resolve(here,'../../R10/_review-base/assets-classic');
await fs.mkdir(out,{recursive:true});await fs.mkdir(ev,{recursive:true});
const p=(fill,d)=>`<path fill="${fill}" d="${d}"/>`;
const cells=(fill,rows)=>p(fill,rows.flatMap(([y,xs])=>xs.map(x=>`M${x} ${y}h1v1h-1Z`)).join(''));
const motif=
 // Recover the fabric under the old L-like fragment, preserving a turning shade.
 p('#d2cadd','M56 184h4v1h-4ZM56 185h2v1h-2ZM56 186h1v2h-1Z')+
 p('#b9aec8','M55 184h1v3h-1ZM56 187h1v1h-1Z')+
 // Source-visible separated angular head, dots and modular cross lattice.
 cells('#6c627a',[[177,[68]],[178,[67,69]],[179,[68]],[181,[68]]])+
 cells('#292b39',[[183,[66,68,70]],[184,[66,68,70]],[185,[68]],[186,[64,65,67,68,70,71,72]],[187,[68]],[188,[66,68,70]],[189,[68]],[190,[68]]])+
 cells('#5c536c',[[182,[68]],[191,[68]]])+
 // Original lower jewel is retained as a tiny framed blue diamond, not lettering.
 cells('#4a4a5e',[[192,[68]],[193,[67,69]],[194,[68]]])+
 cells('#77b7da',[[193,[68]]])+
 cells('#d0e8f3',[[192,[68]]]);
const overlap=
 // Short left outer panel has a terminal corner above the full-length inner skirt.
 p('#303442','M62 140H64V145H63V150H61V156H59V162H56V169H54V172H53V170H55V165H57V159H59V152H60V146H62Z')+
 p('#4a495c','M62 145H63V149H62V153H60V158H58V163H57V165H56V164H58V158H59V153H61V148H62Z')+
 p('#151c28','M57 162H59V165H57V170H55V173H52V176H51V175H53V171H55V166H57Z')+
 p('#716a7f','M60 150H61V153H60V156H58V161H57V164H55V168H54V170H53V171H53V169H55V165H56V161H58V156H59V152H60Z')+
 // Exposed lining turns back out below the short panel's dark underside.
 p('#c7bed4','M53 172H55V174H57V176H58V178H56V178H54V176H52V174Z')+
 p('#92859f','M52 173H53V175H55V177H57V179H56V178H54V177H52V175H51V174H52Z')+
 p('#ede6f2','M54 174H55V175H57V177H56V177H54V175H53V174H54Z');
const original=await fs.readFile(path.join(base,'bottom.svg'),'utf8');
const old=await sharp(path.join(base,'bottom.png')).ensureAlpha().raw().toBuffer();
let coveragePath='';for(let y=0;y<226;y++)for(let x=0;x<140;x++)if(old[(y*140+x)*4+3]>128)coveragePath+=`M${x} ${y}h1v1h-1Z`;
const patch=`<defs><clipPath id="glm-r13-skirt-coverage"><path d="${coveragePath}"/></clipPath></defs><g id="glm-r13-independent-motif-and-lining" clip-path="url(#glm-r13-skirt-coverage)">${overlap}${motif}</g>`;
const svg=original.replace('</svg>',patch+'</svg>');
await fs.writeFile(path.join(out,'bottom.svg'),svg);
const doc=content=>`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226" shape-rendering="crispEdges">${content}</svg>`;
const rendered=await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer(),coverage=await sharp(Buffer.from(doc(patch))).ensureAlpha().raw().toBuffer();
const now=Buffer.from(old),changed=[];let alpha=0,roundTrip=0;
for(let y=0;y<226;y++)for(let x=0;x<140;x++){
 const i=(y*140+x)*4;if(coverage[i+3])rendered.copy(now,i,i,i+4);
 if(now.subarray(i,i+4).some((v,k)=>v!==old[i+k]))changed.push([x,y]);
 if(now[i+3]!==old[i+3])alpha++;if(now.subarray(i,i+4).some((v,k)=>v!==rendered[i+k]))roundTrip++;
}
await sharp(now,{raw:{width:140,height:226,channels:4}}).png().toFile(path.join(out,'bottom.png'));
const hash=v=>crypto.createHash('sha256').update(v).digest('hex'),pngHash=hash(await fs.readFile(path.join(out,'bottom.png')));
const report={round:'R13',character:'glm',base:'current R12 frozen src',width:140,height:226,layer:'bottom',changedPixels:changed.length,bounds:[Math.min(...changed.map(a=>a[0])),Math.min(...changed.map(a=>a[1])),Math.max(...changed.map(a=>a[0])),Math.max(...changed.map(a=>a[1]))],alphaChangedPixels:alpha,inheritedSvgPngRoundTripDifferencePixels:roundTrip,pngSha256:pngHash,svgSha256:hash(svg),receiptSha256:hash(await fs.readFile(path.join(here,'author-review-receipt.json'))),originalReferences:[],nativeReferences:[],authorAssemblies:[]};
for(const name of ['standard.jpg','a-pose.png']){const file=path.join(repo,'ai-reference/glm',name);report.originalReferences.push({path:file,sha256:hash(await fs.readFile(file)),actuallyViewed:true,boundary:'Visible motif and layer direction from standard; generated A-pose is supplementary only'});}
for(const [id,name,slot]of [[11,'落日蛋糕短裙','bottom'],[18,'工装夹克叠穿','top']]){
 const file=path.join(shared,'native-review',`${slot}-${id}.png`);report.nativeReferences.push({id:`native-${slot}-${id}`,name,path:file,sha256:hash(await fs.readFile(file)),actuallyViewed:'140×226 and nearest-neighbor 4×'});
 for(const scale of [1,4])await sharp(file).resize(140*scale,226*scale,{kernel:'nearest'}).flatten({background:'#dad7cf'}).png().toFile(path.join(ev,`native-${slot}-${id}-${scale}x.png`));
}
for(const tag of ['before','after']){
 const file=path.join(tag==='before'?base:out,'bottom.png');
 for(const scale of [1,4])await sharp(file).resize(140*scale,226*scale,{kernel:'nearest'}).flatten({background:'#dad7cf'}).png().toFile(path.join(ev,`${tag}-bottom-${scale}x.png`));
 await sharp(file).extract({left:54,top:165,width:31,height:34}).resize(372,408,{kernel:'nearest'}).flatten({background:'#dad7cf'}).png().toFile(path.join(ev,`${tag}-front-detail-12x.png`));
}
const art=JSON.parse(await fs.readFile(path.resolve(here,'../../R12/glm/frozen.json'),'utf8'));
const baseline=JSON.parse(await fs.readFile(path.join(shared,'manifest.json'),'utf8')),pool=JSON.parse(await fs.readFile(path.join(shared,'native-review.json'),'utf8'));
const plan=JSON.parse(await fs.readFile(path.resolve(here,'../formal-sampling.json'),'utf8'));report.planSha256=hash(await fs.readFile(path.resolve(here,'../formal-sampling.json')));
const rebase=v=>typeof v==='string'&&v.startsWith('/assets-classic/')?'/workplace/LLM-show-classic/results/R10/_review-base'+v:Array.isArray(v)?v.map(rebase):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,a])=>[k,rebase(a)])):v;
const nativeCases=plan.calibratedNativeCases||plan.nativeCases;
for(const tag of ['before','after']){
 const substitute=v=>{if(Array.isArray(v))return v.map(substitute);if(!v||typeof v!=='object')return v;const row=Object.fromEntries(Object.entries(v).map(([k,a])=>[k,substitute(a)]));if(tag==='after'&&typeof row.src==='string'&&row.src.endsWith('/R12/glm/src/bottom.png'))return {...row,src:'/workplace/LLM-show-classic/results/R13/glm/src/bottom.png',svg:'/workplace/LLM-show-classic/results/R13/glm/src/bottom.svg',artworkHash:pngHash};return row;};
 const manifest={slots:baseline.slots,characters:[art.character],items:[...substitute(art.items),...rebase(pool.items),...rebase(baseline.items.filter(i=>i.characterId==='base'))]};
 const entries=[{id:'F1',selection:art.character.preset},{id:'F1-native-face13',selection:{...art.character.preset,face:'native-face-13'}},...plan.mixCases.map(m=>({id:m.id,selection:{...nativeCases.find(n=>n.id===m.pairedNative).nativeSelection,...Object.fromEntries(m.aiSlots.map(s=>[s,art.character.preset[s]]))}}))];
 for(const entry of entries)for(const hidden of [false,true]){
  const layers=resolveIterationLayers(manifest,entry.selection,hidden?{excludeSlots:['effect']}:undefined),suffix=hidden?'-hide-effect':'';
  await sharp({create:{width:140,height:226,channels:4,background:'#dad7cf'}}).composite(layers.map(l=>({input:path.join(repo,l.src.replace(/^\//,''))}))).png().toFile(path.join(ev,`${tag}-${entry.id}${suffix}-1x.png`));
  await sharp(path.join(ev,`${tag}-${entry.id}${suffix}-1x.png`)).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(ev,`${tag}-${entry.id}${suffix}-4x.png`));
  report.authorAssemblies.push({id:`${tag}-${entry.id}${suffix}`,kind:'author offline diagnostic via review resolver; not formal browser evidence',seed:plan.seed,selection:entry.selection,excludeSlots:hidden?['effect']:[],layers});
 }
}
await fs.writeFile(path.join(here,'verification.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({changedPixels:report.changedPixels,bounds:report.bounds,alpha,roundTrip,pngSha256:pngHash,receiptSha256:report.receiptSha256},null,2));

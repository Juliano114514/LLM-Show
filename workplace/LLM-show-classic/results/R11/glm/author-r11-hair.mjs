import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {sharp} from '../../../tools/pixel-svg.mjs';
import {resolveIterationLayers} from '../../../../frontend/classic/src/classic-iteration-layers.mjs';
const here=path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1'));
const base=path.resolve(here,'../../R10/glm/src'),out=path.join(here,'src'),ev=path.join(here,'evidence');
const repo=path.resolve(here,'../../../../..'),shared=path.resolve(here,'../../R10/_review-base/assets-classic');
await fs.mkdir(out,{recursive:true});await fs.mkdir(ev,{recursive:true});
const p=(fill,d)=>`<path fill="${fill}" d="${d}"/>`;
const front=
 // Root-facing troughs split the forehead hair into unequal hanging locks.
 p('#111923','M68 48H70V50H71V53H73V56H76V59H78V62H80V65H79V64H76V62H73V59H71V56H69V52H68Z')+
 p('#2b3a4e','M62 49H65V50H64V52H62V55H61V59H60V63H59V66H57V67H56V65H57V61H58V57H59V53H61V51H62Z')+
 p('#0f1722','M60 51H61V54H59V58H58V62H57V65H56V67H55V65H56V61H57V57H59V53H60Z')+
 p('#455c76','M62 51H63V53H61V56H60V59H59V58H60V54H62Z')+
 p('#657c96','M62 52H63V54H62ZM60 56H61V58H60Z')+
 p('#3c506a','M58 61H59V64H58V66H57V65H58Z')+
 // A shorter center lock bends independently instead of sharing one flat face.
 p('#111a27','M66 53H67V57H66V60H67V63H69V66H70V68H69V67H67V65H65V62H64V58H65V54H66Z')+
 p('#314158','M64 53H65V56H64V59H65V62H66V65H67V68H66V67H64V64H63V61H62V58H63V55H64Z')+
 p('#4e637d','M64 56H65V58H64V60H63V59H64ZM65 63H66V65H65Z')+
 // Main side-swept lock: broad low face, progressively narrower return peak.
 p('#2b3b50','M72 50H74V52H76V54H79V57H82V60H84V63H86V67H85V66H83V64H80V61H77V58H75V55H73V53H72Z')+
 p('#425973','M73 52H74V54H76V56H78V58H80V60H82V62H83V64H82V63H80V61H78V59H76V57H74V55H73Z')+
 p('#687e98','M74 54H75V56H74ZM78 58H79V60H78ZM81 62H82V64H81Z')+
 p('#101925','M78 54H79V57H81V59H83V62H85V65H87V69H86V68H84V65H82V63H80V60H78V57H77V55H78Z')+
 // Outside lock recedes behind the long side-swept one; no change to ear root.
 p('#304157','M84 53H85V57H87V61H88V66H87V65H86V62H85V59H84Z')+
 p('#536c86','M85 58H86V61H85ZM87 64H88V66H87Z')+
 p('#3a4b62','M58 67H59V69H58ZM65 67H66V69H65ZM80 66H81V68H80ZM84 69H85V71H84Z')+
 // Thin near-face side locks follow the jaw direction without crossing skin.
 p('#101924','M53 80H54V87H53V94H52V99H51V98H52V91H52V84H53Z')+
 p('#354a63','M54 82H55V87H54V92H53V95H52V94H53V88H54Z')+
 p('#536c87','M53 89H54V92H53Z')+
 p('#273a51','M84 81H85V87H84V92H83V96H82V94H83V89H84Z')+
 p('#4e6883','M84 86H85V89H84ZM83 93H84V95H83Z');
const back=
 // Only the upper middle segment is repainted; R08 lower strands remain exact.
 p('#111a27','M49 76H50V83H49V90H48V95H47V94H48V88H48V82H49Z')+
 p('#2c3d53','M50 78H52V84H51V90H50V95H49V94H49V89H50Z')+
 p('#536b85','M50 83H51V86H50ZM49 91H50V94H49Z')+
 p('#2b3d53','M88 78H90V85H91V91H92V95H90V93H89V88H88Z')+
 p('#111a27','M91 78H92V85H93V91H93V95H92V92H91V87H90V82H91Z')+
 p('#4d6681','M90 87H91V90H90ZM91 92H92V95H91Z');
// Two small fringe notches create distinct tips above the eyes, without moving
// the overall hair volume. The underlying face image is never repainted.
const cuts=p('#000','M68 68h1v3h-1ZM85 70h1v1h-1ZM86 71h1v1h-1Z');
const hash=v=>crypto.createHash('sha256').update(v).digest('hex');
const report={round:'R11',character:'glm',base:'current R10 frozen src',layers:{},receiptSha256:hash(await fs.readFile(path.join(here,'author-review-receipt.json'))),nativeReferences:[],authorAssemblies:[]};
const doc=(content,title)=>`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226" shape-rendering="crispEdges"><title>${title}</title>${content}</svg>`;
for(const [name,paint]of Object.entries({'hair-front':front,'hair-back':back})){
 const original=await fs.readFile(path.join(base,name+'.svg'),'utf8');
 const inner=original.slice(original.indexOf('</title>')+8,original.lastIndexOf('</svg>'));
 const old=await sharp(path.join(base,name+'.png')).ensureAlpha().raw().toBuffer();
 let pixelCoverage='';
 for(let y=0;y<226;y++)for(let x=0;x<140;x++)if(old[(y*140+x)*4+3]>128)pixelCoverage+=`M${x} ${y}h1v1h-1Z`;
 const defs=`<defs><clipPath id="glm-r11-${name}-coverage"><path d="${pixelCoverage}"/></clipPath><mask id="glm-r11-${name}-tips" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><path fill="#fff" d="M0 0H140V226H0Z"/>${name==='hair-front'?cuts:''}</mask></defs>`;
 const patch=`<g clip-path="url(#glm-r11-${name}-coverage)">${paint}</g>`;
 const svg=doc(defs+`<g mask="url(#glm-r11-${name}-tips)">${inner}${patch}</g>`,'GLM R11 '+name+' root-flow planes');
 await fs.writeFile(path.join(out,name+'.svg'),svg);
 const rendered=await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer();
 const coverage=await sharp(Buffer.from(doc(defs+patch,'paint coverage'))).ensureAlpha().raw().toBuffer();
 const cutCoverage=name==='hair-front'?await sharp(Buffer.from(doc(cuts.replaceAll('#000','#fff'),'tip cuts'))).ensureAlpha().raw().toBuffer():Buffer.alloc(old.length);
 const now=Buffer.from(old),changed=[];let alpha=0,roundTrip=0;
 for(let y=0;y<226;y++)for(let x=0;x<140;x++){
  const i=(y*140+x)*4;if(coverage[i+3]||cutCoverage[i+3])rendered.copy(now,i,i,i+4);
  if(now.subarray(i,i+4).some((v,k)=>v!==old[i+k]))changed.push([x,y]);
  if(now[i+3]!==old[i+3])alpha++;if(now.subarray(i,i+4).some((v,k)=>v!==rendered[i+k]))roundTrip++;
 }
 await sharp(now,{raw:{width:140,height:226,channels:4}}).png().toFile(path.join(out,name+'.png'));
 report.layers[name]={width:140,height:226,changedPixels:changed.length,bounds:[Math.min(...changed.map(a=>a[0])),Math.min(...changed.map(a=>a[1])),Math.max(...changed.map(a=>a[0])),Math.max(...changed.map(a=>a[1]))],alphaChangedPixels:alpha,inheritedSvgPngRoundTripDifferencePixels:roundTrip,pngSha256:hash(await fs.readFile(path.join(out,name+'.png'))),svgSha256:hash(svg)};
 for(const tag of ['before','after'])for(const scale of [1,4])await sharp(path.join(tag==='before'?base:out,name+'.png')).resize(140*scale,226*scale,{kernel:'nearest'}).flatten({background:'#dad7cf'}).png().toFile(path.join(ev,`${tag}-${name}-${scale}x.png`));
}
for(const [id,name]of [[2,'黑色齐刘海麻花辫'],[3,'红棕公主卷发'],[6,'金色长直发']]){
 const src=path.join(shared,'native-review',`hair-${id}.png`);report.nativeReferences.push({id:`native-hair-${id}`,name,path:src,sha256:hash(await fs.readFile(src)),actualViewing:'native 140×226 and nearest-neighbor 4×'});
 for(const scale of [1,4])await sharp(src).resize(140*scale,226*scale,{kernel:'nearest'}).flatten({background:'#dad7cf'}).png().toFile(path.join(ev,`native-hair-${id}-${scale}x.png`));
}
const art=JSON.parse(await fs.readFile(path.resolve(here,'../../R10/glm/frozen.json'),'utf8'));
const baseline=JSON.parse(await fs.readFile(path.join(shared,'manifest.json'),'utf8')),pool=JSON.parse(await fs.readFile(path.join(shared,'native-review.json'),'utf8'));
const plan=JSON.parse(await fs.readFile(path.resolve(here,'../formal-sampling.json'),'utf8'));
report.planSha256=hash(await fs.readFile(path.resolve(here,'../formal-sampling.json')));
const rebase=v=>typeof v==='string'&&v.startsWith('/assets-classic/')?'/workplace/LLM-show-classic/results/R10/_review-base'+v:Array.isArray(v)?v.map(rebase):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,a])=>[k,rebase(a)])):v;
const nativeCases=plan.calibratedNativeCases||plan.nativeCases;
for(const tag of ['before','after']){
 const substitute=v=>{
  if(Array.isArray(v))return v.map(substitute);if(!v||typeof v!=='object')return v;
  const row=Object.fromEntries(Object.entries(v).map(([k,a])=>[k,substitute(a)]));
  for(const name of Object.keys(report.layers))if(tag==='after'&&typeof row.src==='string'&&row.src.endsWith('/R10/glm/src/'+name+'.png'))return {...row,src:`/workplace/LLM-show-classic/results/R11/glm/src/${name}.png`,svg:`/workplace/LLM-show-classic/results/R11/glm/src/${name}.svg`,artworkHash:report.layers[name].pngSha256};
  return row;
 };
 const manifest={slots:baseline.slots,characters:[art.character],items:[...substitute(art.items),...rebase(pool.items),...rebase(baseline.items.filter(i=>i.characterId==='base'))]};
 const entries=[{id:'F1',selection:art.character.preset},...plan.mixCases.map(m=>({id:m.id,selection:{...nativeCases.find(n=>n.id===m.pairedNative).nativeSelection,...Object.fromEntries(m.aiSlots.map(s=>[s,art.character.preset[s]]))}}))];
 for(const entry of entries)for(const hidden of [false,true]){
  const layers=resolveIterationLayers(manifest,entry.selection,hidden?{excludeSlots:['effect']}:undefined),suffix=hidden?'-hide-effect':'';
  await sharp({create:{width:140,height:226,channels:4,background:'#dad7cf'}}).composite(layers.map(l=>({input:path.join(repo,l.src.replace(/^\//,''))}))).png().toFile(path.join(ev,`${tag}-${entry.id}${suffix}-1x.png`));
  await sharp(path.join(ev,`${tag}-${entry.id}${suffix}-1x.png`)).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(ev,`${tag}-${entry.id}${suffix}-4x.png`));
  report.authorAssemblies.push({id:`${tag}-${entry.id}${suffix}`,kind:'author offline diagnostic via review resolver; no formal browser scoring',seed:plan.seed,selection:entry.selection,excludeSlots:hidden?['effect']:[],layers});
 }
}
await fs.writeFile(path.join(here,'verification.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({layers:report.layers,receiptSha256:report.receiptSha256,assemblies:report.authorAssemblies.map(a=>({id:a.id,selection:a.selection}))},null,2));

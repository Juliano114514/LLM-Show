import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {sharp} from '../../../tools/pixel-svg.mjs';
import {resolveIterationLayers} from '../../../../frontend/classic/src/classic-iteration-layers.mjs';
const here=path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1'));
const base=path.resolve(here,'../../R11/glm/src'),out=path.join(here,'src'),ev=path.join(here,'evidence');
const repo=path.resolve(here,'../../../../..'),shared=path.resolve(here,'../../R10/_review-base/assets-classic');
await fs.mkdir(out,{recursive:true});await fs.mkdir(ev,{recursive:true});
const p=(fill,d)=>`<path fill="${fill}" d="${d}"/>`;
const wrist=
 p('#fbdabb','M60 94H62V95H63V97H62V99H61V101H60V102H58V101H59V98H60Z')+
 p('#f2c499','M62 95H63V97H62V99H61V101H60V102H59V101H60V99H61V97H62Z')+
 p('#fde7cf','M60 96H61V98H60V100H59V101H58V100H59V98H60Z');
const forearm=
 p('#fbdabb','M60 97H62V99H61V102H60V105H59V107H58V110H57V112H56V114H55V116H53V117H51V116H52V114H54V111H55V108H56V105H57V102H58V99H59V97H60Z')+
 p('#f1c091','M60 99H61V102H60V105H59V108H58V110H57V112H56V114H54V116H53V115H54V113H55V110H56V108H57V105H58V102H59V100H60Z')+
 p('#fde7cf','M58 101H59V104H58V107H57V109H56V112H55V114H54V113H55V110H56V107H57V104H58Z');
const bookSkin=
 p('#fbdabb','M64 124H66V125H68V126H69V128H68V129H65V129H64V128H65V127H65V126H64Z')+
 p('#efc092','M64 128H66V129H68V128H69V127H70V128H69V129H67V130H64Z')+
 p('#fde7cf','M64 125H66V126H67V127H66V128H65V127H64Z');
const bookWrist=
 p('#fbdabb','M69 124H74V123H76V125H77V127H76V129H72V130H69V129H68V127H69Z')+
 p('#fde7cf','M69 124H73V124H75V125H76V126H73V126H70V127H69V126H68V125H69Z')+
 p('#efc092','M68 128H71V127H74V126H76V126H76V127H74V128H71V129H68V130H67V129Z');
const cuff=
 // Raised cuff retreats behind the lengthened palm heel: no closed end cap.
 p('#858596','M58 101H60V100H61V99H62V98H63V98H64V100H63V101H61V103H59V104H57V104H57V103H58Z')+
 p('#cfc6db','M59 103H61V102H63V101H64V102H63V103H61V104H59Z')+
 // Book cuff has a recessed side plane and a separate short turned lip.
 p('#555264','M69 124H70V125H71V127H70V129H68V130H67V129H69V128H70V127H69V126Z')+
 p('#b4aac2','M70 123H71V125H71V127H70V129H69V130H68V130H69V128H70V126H70Z')+
 p('#e5deee','M71 123H72V124H71ZM70 127H71V128H70Z');
const expansions=[[57,108],[57,109],[56,110],[56,111],[55,112],[55,113],[54,114],[54,115],[53,116]];
const expansionEdge=p('#e3a166',expansions.map(([x,y])=>`M${x} ${y}h1v1h-1Z`).join(''));
const hash=v=>crypto.createHash('sha256').update(v).digest('hex');
const report={round:'R12',character:'glm',base:'current R11 frozen src',receiptSha256:hash(await fs.readFile(path.join(here,'author-review-receipt.json'))),layers:{},nativeReferences:[],authorAssemblies:[]};
const doc=(content,title='GLM R12 local hand planes')=>`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226" shape-rendering="crispEdges"><title>${title}</title>${content}</svg>`;
for(const [name,paint]of Object.entries({body:forearm+expansionEdge+wrist+bookWrist+bookSkin,'top-arms':cuff+wrist+bookSkin})){
 const original=await fs.readFile(path.join(base,name+'.svg'),'utf8');
 const old=await sharp(path.join(base,name+'.png')).ensureAlpha().raw().toBuffer();
 let coveragePath='';
 for(let y=0;y<226;y++)for(let x=0;x<140;x++)if(old[(y*140+x)*4+3]>128)coveragePath+=`M${x} ${y}h1v1h-1Z`;
 if(name==='body')coveragePath+=expansions.map(([x,y])=>`M${x} ${y}h1v1h-1Z`).join('');
 const patch=`<defs><clipPath id="glm-r12-${name}-coverage"><path d="${coveragePath}"/></clipPath></defs><g id="glm-r12-${name}-continuous-skin" clip-path="url(#glm-r12-${name}-coverage)">${paint}</g>`;
 const svg=original.replace('</svg>',patch+'</svg>');
 await fs.writeFile(path.join(out,name+'.svg'),svg);
 const rendered=await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer(),coverage=await sharp(Buffer.from(doc(patch))).ensureAlpha().raw().toBuffer();
 const now=Buffer.from(old),changed=[];let alpha=0,roundTrip=0;
 for(let y=0;y<226;y++)for(let x=0;x<140;x++){
  const i=(y*140+x)*4;if(coverage[i+3])rendered.copy(now,i,i,i+4);
  if(now.subarray(i,i+4).some((v,k)=>v!==old[i+k]))changed.push([x,y]);
  if(now[i+3]!==old[i+3])alpha++;if(now.subarray(i,i+4).some((v,k)=>v!==rendered[i+k]))roundTrip++;
 }
 await sharp(now,{raw:{width:140,height:226,channels:4}}).png().toFile(path.join(out,name+'.png'));
 report.layers[name]={width:140,height:226,changedPixels:changed.length,bounds:[Math.min(...changed.map(a=>a[0])),Math.min(...changed.map(a=>a[1])),Math.max(...changed.map(a=>a[0])),Math.max(...changed.map(a=>a[1]))],alphaChangedPixels:alpha,inheritedSvgPngRoundTripDifferencePixels:roundTrip,pngSha256:hash(await fs.readFile(path.join(out,name+'.png'))),svgSha256:hash(svg)};
 for(const tag of ['before','after']){
  const file=path.join(tag==='before'?base:out,name+'.png');
  for(const scale of [1,4])await sharp(file).resize(140*scale,226*scale,{kernel:'nearest'}).flatten({background:'#dad7cf'}).png().toFile(path.join(ev,`${tag}-${name}-${scale}x.png`));
  for(const [suffix,left,top,width,height]of [['raised',48,91,21,26],['book',53,119,25,16]])await sharp(file).extract({left,top,width,height}).resize(width*16,height*16,{kernel:'nearest'}).flatten({background:'#dad7cf'}).png().toFile(path.join(ev,`${tag}-${name}-${suffix}-16x.png`));
 }
}
const refs=[['default-top',path.join(shared,'base/top.png'),'原生Default露臂上装'],['body-01',path.join(shared,'native-review/body-corpus/01.png'),'抱臂天使礼服'],['body-14',path.join(shared,'native-review/body-corpus/14.png'),'粉礼裙花朵坐姿']];
for(const [id,file,name]of refs){
 report.nativeReferences.push({id,name,path:file,sha256:hash(await fs.readFile(file)),actualViewing:'native 140×226 and nearest-neighbor 4×; only visible skin used'});
 for(const scale of [1,4])await sharp(file).resize(140*scale,226*scale,{kernel:'nearest'}).flatten({background:'#dad7cf'}).png().toFile(path.join(ev,`native-${id}-${scale}x.png`));
}
report.bodyStandard={path:path.join(repo,'ai-reference/glm/body-standard.png'),sha256:hash(await fs.readFile(path.join(repo,'ai-reference/glm/body-standard.png'))),actuallyViewed:true};
const art=JSON.parse(await fs.readFile(path.resolve(here,'../../R11/glm/frozen.json'),'utf8'));
const baseline=JSON.parse(await fs.readFile(path.join(shared,'manifest.json'),'utf8')),pool=JSON.parse(await fs.readFile(path.join(shared,'native-review.json'),'utf8'));
const plan=JSON.parse(await fs.readFile(path.resolve(here,'../formal-sampling.json'),'utf8'));report.planSha256=hash(await fs.readFile(path.resolve(here,'../formal-sampling.json')));
const rebase=v=>typeof v==='string'&&v.startsWith('/assets-classic/')?'/workplace/LLM-show-classic/results/R10/_review-base'+v:Array.isArray(v)?v.map(rebase):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,a])=>[k,rebase(a)])):v;
const nativeCases=plan.calibratedNativeCases;if(!nativeCases)throw Error('R12 calibratedNativeCases required');
for(const tag of ['before','after']){
 const substitute=v=>{if(Array.isArray(v))return v.map(substitute);if(!v||typeof v!=='object')return v;const row=Object.fromEntries(Object.entries(v).map(([k,a])=>[k,substitute(a)]));if(tag==='after'&&typeof row.src==='string'&&row.src.endsWith('/R11/glm/src/top-arms.png'))return {...row,src:'/workplace/LLM-show-classic/results/R12/glm/src/top-arms.png',svg:'/workplace/LLM-show-classic/results/R12/glm/src/top-arms.svg',artworkHash:report.layers['top-arms'].pngSha256};return row;};
 const manifest={slots:baseline.slots,characters:[art.character],items:[...substitute(art.items),...rebase(pool.items),...rebase(baseline.items.filter(i=>i.characterId==='base'))]};
 const entries=[{id:'F1',selection:art.character.preset},{id:'F1-native-face11',selection:{...art.character.preset,face:'native-face-11'}},...plan.mixCases.map(m=>({id:m.id,selection:{...nativeCases.find(n=>n.id===m.pairedNative).nativeSelection,...Object.fromEntries(m.aiSlots.map(s=>[s,art.character.preset[s]]))}}))];
 for(const entry of entries)for(const hidden of [false,true]){
  const layers=resolveIterationLayers(manifest,entry.selection,hidden?{excludeSlots:['effect']}:undefined),suffix=hidden?'-hide-effect':'';
  await sharp({create:{width:140,height:226,channels:4,background:'#dad7cf'}}).composite(layers.map(l=>({input:path.join(repo,l.src.replace(/^\//,''))}))).png().toFile(path.join(ev,`${tag}-${entry.id}${suffix}-1x.png`));
  await sharp(path.join(ev,`${tag}-${entry.id}${suffix}-1x.png`)).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(ev,`${tag}-${entry.id}${suffix}-4x.png`));
  report.authorAssemblies.push({id:`${tag}-${entry.id}${suffix}`,kind:'author offline diagnostic via review resolver, calibratedNativeCases only; not formal browser evidence',seed:plan.seed,selection:entry.selection,excludeSlots:hidden?['effect']:[],layers});
 }
}
await fs.writeFile(path.join(here,'verification.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({layers:report.layers,receiptSha256:report.receiptSha256,calibratedCases:nativeCases.map(n=>n.nativeSelection)},null,2));

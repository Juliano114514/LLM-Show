import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {sharp} from '../../../tools/pixel-svg.mjs';
import {resolveIterationLayers} from '../../../../frontend/classic/src/classic-iteration-layers.mjs';
const here=path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1'));
const base=path.resolve(here,'../../R14/glm/src'),out=path.join(here,'src'),ev=path.join(here,'evidence');
const repo=path.resolve(here,'../../../../..'),shared=path.resolve(here,'../../R10/_review-base/assets-classic');
await fs.mkdir(out,{recursive:true});await fs.mkdir(ev,{recursive:true});
const p=(fill,d)=>`<path fill="${fill}" d="${d}"/>`;
const paint=
 // A short rear lining emerges beneath the protected R13 flap (ending y178).
 p('#e9e1ef','M57 179H59V181H60V183H62V184H61V185H58V184H56V182H56V180H57Z')+
 p('#afa2bc','M57 182H58V183H60V184H62V185H60V187H58V186H56V184H55V183H57Z')+
 p('#82748f','M56 182H57V183H59V184H61V185H59V185H57V184H55V183H56Z')+
 p('#f5eef8','M57 181H58V182H59V183H60V184H58V183H56V182H57Z')+
 // Lower rear-facing section ends independently, wider and lower than the first.
 p('#d8cde2','M54 186H56V188H57V190H59V191H58V192H55V191H53V189H52V188H54Z')+
 p('#a194af','M53 189H54V190H56V191H59V192H57V194H55V193H53V192H52V190H53Z')+
 p('#756880','M53 190H54V191H56V192H58V193H55V193H53V192H52V191H53Z')+
 p('#ece4f2','M54 187H55V189H56V190H57V191H55V190H54V189H53V188H54Z')+
 // Two brief back-facing stress creases, varying direction and length.
 p('#9688a4','M59 180H60V182H61V183H60V182H59ZM54 185H55V187H54V188H53V187H54Z');
const original=await fs.readFile(path.join(base,'bottom.svg'),'utf8');
const old=await sharp(path.join(base,'bottom.png')).ensureAlpha().raw().toBuffer();
let materialCoverage='';
for(let y=179;y<195;y++)for(let x=51;x<63;x++){
 const i=(y*140+x)*4;
 if(old[i+3]>128&&(old[i]+old[i+1]+old[i+2])/3>135)materialCoverage+=`M${x} ${y}h1v1h-1Z`;
}
const patch=`<defs><clipPath id="glm-r15-white-lining-only"><path d="${materialCoverage}"/></clipPath></defs><g id="glm-r15-left-rear-lining-returns" clip-path="url(#glm-r15-white-lining-only)">${paint}</g>`;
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
const report={round:'R15',character:'glm',base:'current R14 frozen src',layer:'bottom',changedPixels:changed.length,bounds:[Math.min(...changed.map(a=>a[0])),Math.min(...changed.map(a=>a[1])),Math.max(...changed.map(a=>a[0])),Math.max(...changed.map(a=>a[1]))],alphaChangedPixels:alpha,inheritedSvgPngRoundTripDifferencePixels:roundTrip,pngSha256:pngHash,svgSha256:hash(svg),receiptSha256:hash(await fs.readFile(path.join(here,'author-review-receipt.json'))),nativeReferences:[],authorAssemblies:[],assetSelfCheck:{png:await sharp(path.join(out,'bottom.png')).metadata(),svgContainsEmbeddedImage:/<image\b/i.test(svg),preservedRegions:{frontMotif:'x64–72/y177–194 unchanged; patch x<=62',R14TwoReturns:'x81–92/y174–197 unchanged',R13ShortFlap:'all y<=178 unchanged',R10DarkSkirt:'source dark pixels excluded from pale-material coverage',R10Hem:'all y>=195 unchanged'},protectedSourceHashes:{}}};
for(const n of ['body','top-arms','face','prop','legs','hair-front','hair-back'])report.assetSelfCheck.protectedSourceHashes[n]=hash(await fs.readFile(path.join(base,n+'.png')));
report.standardReference={path:path.join(repo,'ai-reference/glm/standard.jpg'),sha256:hash(await fs.readFile(path.join(repo,'ai-reference/glm/standard.jpg'))),actuallyViewed:'standard full and left lining crop; A-Pose full front/side/back checked, generated hidden seam not asserted'};
for(const [id,name,slot]of [[11,'落日蛋糕短裙','bottom'],[18,'工装夹克叠穿','top']]){
 const file=path.join(shared,'native-review',`${slot}-${id}.png`);report.nativeReferences.push({id:`native-${slot}-${id}`,name,path:file,sha256:hash(await fs.readFile(file)),actuallyViewed:'140×226 and nearest-neighbor 4×'});
 for(const scale of [1,4])await sharp(file).resize(140*scale,226*scale,{kernel:'nearest'}).flatten({background:'#dad7cf'}).png().toFile(path.join(ev,`native-${slot}-${id}-${scale}x.png`));
}
for(const tag of ['before','after']){
 const file=path.join(tag==='before'?base:out,'bottom.png');
 for(const scale of [1,4])await sharp(file).resize(140*scale,226*scale,{kernel:'nearest'}).flatten({background:'#dad7cf'}).png().toFile(path.join(ev,`${tag}-bottom-${scale}x.png`));
 await sharp(file).extract({left:44,top:168,width:23,height:31}).resize(184,248,{kernel:'nearest'}).flatten({background:'#dad7cf'}).png().toFile(path.join(ev,`${tag}-lining-detail-8x.png`));
}
const art=JSON.parse(await fs.readFile(path.resolve(here,'../../R14/glm/frozen.json'),'utf8'));
const baseline=JSON.parse(await fs.readFile(path.join(shared,'manifest.json'),'utf8')),pool=JSON.parse(await fs.readFile(path.join(shared,'native-review.json'),'utf8'));
const plan=JSON.parse(await fs.readFile(path.resolve(here,'../formal-sampling.json'),'utf8'));report.planSha256=hash(await fs.readFile(path.resolve(here,'../formal-sampling.json')));
const rebase=v=>typeof v==='string'&&v.startsWith('/assets-classic/')?'/workplace/LLM-show-classic/results/R10/_review-base'+v:Array.isArray(v)?v.map(rebase):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,a])=>[k,rebase(a)])):v;
const nativeCases=plan.calibratedNativeCases||plan.nativeCases;
for(const tag of ['before','after']){
 const substitute=v=>{if(Array.isArray(v))return v.map(substitute);if(!v||typeof v!=='object')return v;const row=Object.fromEntries(Object.entries(v).map(([k,a])=>[k,substitute(a)]));if(tag==='after'&&typeof row.src==='string'&&row.src.endsWith('/R14/glm/src/bottom.png'))return {...row,src:'/workplace/LLM-show-classic/results/R15/glm/src/bottom.png',svg:'/workplace/LLM-show-classic/results/R15/glm/src/bottom.svg',artworkHash:pngHash};return row;};
 const manifest={slots:baseline.slots,characters:[art.character],items:[...substitute(art.items),...rebase(pool.items),...rebase(baseline.items.filter(i=>i.characterId==='base'))]};
 const entries=[{id:'R14-F1-regression',selection:art.character.preset},{id:'F1',selection:art.character.preset},{id:'F1-native-face17',selection:{...art.character.preset,face:'native-face-17'}},{id:'F1-restored',selection:{...art.character.preset}},...plan.mixCases.map(m=>({id:m.id,selection:{...nativeCases.find(n=>n.id===m.pairedNative).nativeSelection,...Object.fromEntries(m.aiSlots.map(s=>[s,art.character.preset[s]]))}}))];
 for(const entry of entries)for(const hidden of [false,true]){
  const layers=resolveIterationLayers(manifest,entry.selection,hidden?{excludeSlots:['effect']}:undefined),suffix=hidden?'-hide-effect':'';
  await sharp({create:{width:140,height:226,channels:4,background:'#dad7cf'}}).composite(layers.map(l=>({input:path.join(repo,l.src.replace(/^\//,''))}))).png().toFile(path.join(ev,`${tag}-${entry.id}${suffix}-1x.png`));
  await sharp(path.join(ev,`${tag}-${entry.id}${suffix}-1x.png`)).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(ev,`${tag}-${entry.id}${suffix}-4x.png`));
  report.authorAssemblies.push({id:`${tag}-${entry.id}${suffix}`,kind:'author offline diagnostic via review resolver; not formal browser evidence',seed:entry.id==='R14-F1-regression'?'classic-R14-df4116e0fa45c58666cbba6e':plan.seed,selection:entry.selection,excludeSlots:hidden?['effect']:[],layers});
 }
}
// Genuine paired leg removal uses the resolver's dependency exclusions.
 const manifestTag=tag=>{
   const alter=v=>{if(Array.isArray(v))return v.map(alter);if(!v||typeof v!=='object')return v;let r=Object.fromEntries(Object.entries(v).map(([k,a])=>[k,alter(a)]));if(tag==='after'&&typeof r.src==='string'&&r.src.endsWith('/R14/glm/src/bottom.png'))r={...r,src:'/workplace/LLM-show-classic/results/R15/glm/src/bottom.png',svg:'/workplace/LLM-show-classic/results/R15/glm/src/bottom.svg',artworkHash:pngHash};return r;};
   return {slots:baseline.slots,characters:[art.character],items:[...alter(art.items),...rebase(pool.items),...rebase(baseline.items.filter(i=>i.characterId==='base'))]};
 };
for(const tag of ['before','after'])for(const id of ['M1','M2']){
 const m=plan.mixCases.find(m=>m.id===id),native=nativeCases.find(n=>n.id===m.pairedNative);
 for(const side of ['N','M']){
  const selection=side==='N'?native.nativeSelection:{...native.nativeSelection,...Object.fromEntries(m.aiSlots.map(s=>[s,art.character.preset[s]]))};
  for(const hiddenLegs of [false,true]){
   const excludeSlots=hiddenLegs?['effect','legs']:['effect'],layers=resolveIterationLayers(manifestTag(tag),selection,{excludeSlots}),eid=id+'-paired-'+side+(hiddenLegs?'-hide-legs':'-with-legs');
   const file=path.join(ev,tag+'-'+eid+'-1x.png');
   await sharp({create:{width:140,height:226,channels:4,background:'#dad7cf'}}).composite(layers.map(l=>({input:path.join(repo,l.src.replace(/^\//,''))}))).png().toFile(file);
   await sharp(file).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(ev,tag+'-'+eid+'-4x.png'));
   report.authorAssemblies.push({id:tag+'-'+eid,kind:'author offline paired diagnostic, not browser evidence',seed:plan.seed,selection,excludeSlots,layers});
  }
 }
}
report.assetSelfCheck.unchangedMixImages={};
for(const id of ['M1','M2','M3'])report.assetSelfCheck.unchangedMixImages[id]=(await fs.readFile(path.join(ev,'before-'+id+'-hide-effect-1x.png'))).equals(await fs.readFile(path.join(ev,'after-'+id+'-hide-effect-1x.png')));
report.assetSelfCheck.restoredF1ImageIdentical=(await fs.readFile(path.join(ev,'after-F1-hide-effect-1x.png'))).equals(await fs.readFile(path.join(ev,'after-F1-restored-hide-effect-1x.png')));
report.assetSelfCheck.changedPixelsOutsidePatch=changed.filter(([x,y])=>x<51||x>62||y<179||y>194).length;
report.assetSelfCheck.protectedPixelRegions={};
for(const [name,x,y,w,h]of [['R14RightReturns',81,174,12,24],['R13Motif',64,177,9,18],['R13ShortFlap',51,140,13,39],['R10Hem',35,195,75,16]]){
 let n=0;for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const k=(j*140+i)*4;if(!now.subarray(k,k+4).equals(old.subarray(k,k+4)))n++;}
 report.assetSelfCheck.protectedPixelRegions[name]={box:[x,y,w,h],changedPixels:n};
}
report.visibleCompositePixelDifferences={};
for(const id of ['F1','M1','M2','M3']){
 const b=await sharp(path.join(ev,'before-'+id+'-hide-effect-1x.png')).raw().toBuffer(),a=await sharp(path.join(ev,'after-'+id+'-hide-effect-1x.png')).raw().toBuffer();let n=0;
 for(let i=0;i<a.length;i+=4)if(!a.subarray(i,i+4).equals(b.subarray(i,i+4)))n++;
 report.visibleCompositePixelDifferences[id]=n;
}
report.assetSelfCheck.pairedM1HiddenLegsNEqualsM=(await fs.readFile(path.join(ev,'after-M1-paired-N-hide-legs-1x.png'))).equals(await fs.readFile(path.join(ev,'after-M1-paired-M-hide-legs-1x.png')));
report.assetSelfCheck.receiptFinalSha256=hash(await fs.readFile(path.join(here,'author-review-receipt.json')));
report.aPoseReference={path:path.join(repo,'ai-reference/glm/a-pose.png'),sha256:hash(await fs.readFile(path.join(repo,'ai-reference/glm/a-pose.png'))),actuallyViewed:true,scope:'visible lining order; standard takes priority'};
await fs.writeFile(path.join(here,'verification.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({changedPixels:report.changedPixels,bounds:report.bounds,alpha,roundTrip,pngSha256:pngHash,receiptSha256:report.receiptSha256,unchangedMixImages:report.assetSelfCheck.unchangedMixImages,restoredF1ImageIdentical:report.assetSelfCheck.restoredF1ImageIdentical},null,2));

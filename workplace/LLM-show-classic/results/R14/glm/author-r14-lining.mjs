import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {sharp} from '../../../tools/pixel-svg.mjs';
import {resolveIterationLayers} from '../../../../frontend/classic/src/classic-iteration-layers.mjs';
const here=path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1'));
const base=path.resolve(here,'../../R13/glm/src'),out=path.join(here,'src'),ev=path.join(here,'evidence');
const repo=path.resolve(here,'../../../../..'),shared=path.resolve(here,'../../R10/_review-base/assets-classic');
await fs.mkdir(out,{recursive:true});await fs.mkdir(ev,{recursive:true});
const p=(fill,d)=>`<path fill="${fill}" d="${d}"/>`;
const paint=
 // Upper curled lining: narrow face widens into a short lower return.
 p('#eee7f3','M82 174H83V178H85V180H87V181H87V182H85V183H83V182H82V180H81V177H82Z')+
 p('#bcb0c9','M84 181H87V182H88V184H86V186H83V185H81V183H82V182H84Z')+
 p('#82758f','M83 180H84V181H86V182H87V183H85V184H83V184H82V183H81V182H83Z')+
 p('#f5eff8','M83 179H84V180H86V181H86V182H84V182H82V181H82V180H83Z')+
 // Recessed lower face belongs behind the terminating upper piece.
 p('#d7cde2','M81 183H83V184H86V184H85V186H83V187H81V185H80V184Z')+
 p('#a297b3','M84 184H86V185H85V186H82V186H81V185H82V184Z')+
 // Second, wider return ends lower and farther out, with its own thickness.
 p('#e9e2ef','M83 186H85V188H87V190H90V191H92V193H93V195H91V197H88V196H86V194H84V192H83V189H82V187H83Z')+
 p('#aca0bb','M86 192H88V193H91V194H93V195H92V197H90V198H87V197H85V195H84V193H85Z')+
 p('#80728e','M85 191H86V192H88V193H91V194H92V195H90V196H88V196H86V195H84V193H84V192H85Z')+
 p('#d4cada','M86 192H87V193H89V194H91V195H90V196H88V195H86V194H85V193H86Z')+
 p('#f2ecf7','M85 189H86V190H88V191H90V192H91V193H90V193H88V192H86V191H85Z')+
 // Only short doubled edging, not an unbroken ribbon of uniform brightness.
 p('#9e91ae','M83 179H84V180H85V181H84V181H83ZM87 192H88V193H89V194H88V194H87Z');
const original=await fs.readFile(path.join(base,'bottom.svg'),'utf8');
const old=await sharp(path.join(base,'bottom.png')).ensureAlpha().raw().toBuffer();
let materialCoverage='';
for(let y=169;y<200;y++)for(let x=78;x<97;x++){
 const i=(y*140+x)*4;
 if(old[i+3]>128&&(old[i]+old[i+1]+old[i+2])/3>135)materialCoverage+=`M${x} ${y}h1v1h-1Z`;
}
const patch=`<defs><clipPath id="glm-r14-white-lining-only"><path d="${materialCoverage}"/></clipPath></defs><g id="glm-r14-two-return-lining-planes" clip-path="url(#glm-r14-white-lining-only)">${paint}</g>`;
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
const report={round:'R14',character:'glm',base:'current R13 frozen src',layer:'bottom',changedPixels:changed.length,bounds:[Math.min(...changed.map(a=>a[0])),Math.min(...changed.map(a=>a[1])),Math.max(...changed.map(a=>a[0])),Math.max(...changed.map(a=>a[1]))],alphaChangedPixels:alpha,inheritedSvgPngRoundTripDifferencePixels:roundTrip,pngSha256:pngHash,svgSha256:hash(svg),receiptSha256:hash(await fs.readFile(path.join(here,'author-review-receipt.json'))),nativeReferences:[],authorAssemblies:[],assetSelfCheck:{png:await sharp(path.join(out,'bottom.png')).metadata(),svgContainsEmbeddedImage:/<image\b/i.test(svg),preservedRegions:{frontMotif:'x64–72/y177–194; all changed pixels x>=81',R10DarkSkirt:'source dark pixels excluded from white-material coverage',R10Hem:'all y>=200 unchanged'},protectedSourceHashes:{}}};
for(const n of ['body','top-arms','face','prop','legs','hair-front','hair-back'])report.assetSelfCheck.protectedSourceHashes[n]=hash(await fs.readFile(path.join(base,n+'.png')));
report.standardReference={path:path.join(repo,'ai-reference/glm/standard.jpg'),sha256:hash(await fs.readFile(path.join(repo,'ai-reference/glm/standard.jpg'))),actuallyViewed:'visible side lining crop'};
for(const [id,name,slot]of [[11,'落日蛋糕短裙','bottom'],[18,'工装夹克叠穿','top']]){
 const file=path.join(shared,'native-review',`${slot}-${id}.png`);report.nativeReferences.push({id:`native-${slot}-${id}`,name,path:file,sha256:hash(await fs.readFile(file)),actuallyViewed:'140×226 and nearest-neighbor 4×'});
 for(const scale of [1,4])await sharp(file).resize(140*scale,226*scale,{kernel:'nearest'}).flatten({background:'#dad7cf'}).png().toFile(path.join(ev,`native-${slot}-${id}-${scale}x.png`));
}
for(const tag of ['before','after']){
 const file=path.join(tag==='before'?base:out,'bottom.png');
 for(const scale of [1,4])await sharp(file).resize(140*scale,226*scale,{kernel:'nearest'}).flatten({background:'#dad7cf'}).png().toFile(path.join(ev,`${tag}-bottom-${scale}x.png`));
 await sharp(file).extract({left:42,top:169,width:57,height:35}).resize(456,280,{kernel:'nearest'}).flatten({background:'#dad7cf'}).png().toFile(path.join(ev,`${tag}-lining-detail-8x.png`));
}
const art=JSON.parse(await fs.readFile(path.resolve(here,'../../R13/glm/frozen.json'),'utf8'));
const baseline=JSON.parse(await fs.readFile(path.join(shared,'manifest.json'),'utf8')),pool=JSON.parse(await fs.readFile(path.join(shared,'native-review.json'),'utf8'));
const plan=JSON.parse(await fs.readFile(path.resolve(here,'../formal-sampling.json'),'utf8'));report.planSha256=hash(await fs.readFile(path.resolve(here,'../formal-sampling.json')));
const rebase=v=>typeof v==='string'&&v.startsWith('/assets-classic/')?'/workplace/LLM-show-classic/results/R10/_review-base'+v:Array.isArray(v)?v.map(rebase):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,a])=>[k,rebase(a)])):v;
const nativeCases=plan.calibratedNativeCases||plan.nativeCases;
for(const tag of ['before','after']){
 const substitute=v=>{if(Array.isArray(v))return v.map(substitute);if(!v||typeof v!=='object')return v;const row=Object.fromEntries(Object.entries(v).map(([k,a])=>[k,substitute(a)]));if(tag==='after'&&typeof row.src==='string'&&row.src.endsWith('/R13/glm/src/bottom.png'))return {...row,src:'/workplace/LLM-show-classic/results/R14/glm/src/bottom.png',svg:'/workplace/LLM-show-classic/results/R14/glm/src/bottom.svg',artworkHash:pngHash};return row;};
 const manifest={slots:baseline.slots,characters:[art.character],items:[...substitute(art.items),...rebase(pool.items),...rebase(baseline.items.filter(i=>i.characterId==='base'))]};
 const entries=[{id:'F1',selection:art.character.preset},{id:'F1-native-face9',selection:{...art.character.preset,face:'native-face-9'}},{id:'F1-restored',selection:{...art.character.preset}},...plan.mixCases.map(m=>({id:m.id,selection:{...nativeCases.find(n=>n.id===m.pairedNative).nativeSelection,...Object.fromEntries(m.aiSlots.map(s=>[s,art.character.preset[s]]))}}))];
 for(const entry of entries)for(const hidden of [false,true]){
  const layers=resolveIterationLayers(manifest,entry.selection,hidden?{excludeSlots:['effect']}:undefined),suffix=hidden?'-hide-effect':'';
  await sharp({create:{width:140,height:226,channels:4,background:'#dad7cf'}}).composite(layers.map(l=>({input:path.join(repo,l.src.replace(/^\//,''))}))).png().toFile(path.join(ev,`${tag}-${entry.id}${suffix}-1x.png`));
  await sharp(path.join(ev,`${tag}-${entry.id}${suffix}-1x.png`)).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(ev,`${tag}-${entry.id}${suffix}-4x.png`));
  report.authorAssemblies.push({id:`${tag}-${entry.id}${suffix}`,kind:'author offline diagnostic via review resolver; not formal browser evidence',seed:plan.seed,selection:entry.selection,excludeSlots:hidden?['effect']:[],layers});
 }
}
report.assetSelfCheck.unchangedMixImages={};
for(const id of ['M1','M2','M3'])report.assetSelfCheck.unchangedMixImages[id]=(await fs.readFile(path.join(ev,`before-${id}-hide-effect-1x.png`))).equals(await fs.readFile(path.join(ev,`after-${id}-hide-effect-1x.png`)));
report.assetSelfCheck.restoredF1ImageIdentical=(await fs.readFile(path.join(ev,'after-F1-hide-effect-1x.png'))).equals(await fs.readFile(path.join(ev,'after-F1-restored-hide-effect-1x.png')));
await fs.writeFile(path.join(here,'verification.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({changedPixels:report.changedPixels,bounds:report.bounds,alpha,roundTrip,pngSha256:pngHash,receiptSha256:report.receiptSha256,unchangedMixImages:report.assetSelfCheck.unchangedMixImages,restoredF1ImageIdentical:report.assetSelfCheck.restoredF1ImageIdentical},null,2));

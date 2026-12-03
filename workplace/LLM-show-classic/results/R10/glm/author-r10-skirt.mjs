import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {sharp} from '../../../tools/pixel-svg.mjs';
import {resolveIterationLayers} from '../../../../frontend/classic/src/classic-iteration-layers.mjs';
const here=path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1'));
const base=path.resolve(here,'../../R09/glm/src'),out=path.join(here,'src'),ev=path.join(here,'evidence');
const repo=path.resolve(here,'../../../../..');
await fs.mkdir(out,{recursive:true});await fs.mkdir(ev,{recursive:true});
const p=(fill,d)=>`<path fill="${fill}" d="${d}"/>`;
const paint=
 // Outer dark panel: separate facing and folded-under side, both originating
 // below the waist. Short changes of width describe a cloth plane, not hair.
 p('#343644','M81 142H82V148H84V154H85V159H87V165H89V170H91V175H92V180H91V178H89V174H87V169H85V163H83V157H82V151H81Z')+
 p('#4b4b5b','M82 147H83V152H84V156H86V162H87V165H86V163H84V159H83V154H82Z')+
 p('#171b26','M84 155H85V160H87V166H89V171H91V176H93V181H95V185H97V189H99V192H98V192H96V189H94V185H92V181H90V177H88V172H86V167H84V161Z')+
 // Secondary fold terminates at the overlap, unlike the longer main fold.
 p('#555363','M85 158H86V162H88V167H89V171H91V175H92V178H91V177H89V174H88V171H86V166H85Z')+
 p('#787183','M86 162H87V164H86ZM89 172H90V174H89Z')+
 p('#282b38','M89 164H90V169H92V173H94V179H96V184H97V188H96V187H94V183H93V179H91V174H90V170H89Z')+
 // A short turned edge separates the hanging outside panel from the inner fold.
 p('#666071','M89 177H90V179H92V182H94V184H96V187H98V189H97V189H95V187H93V185H91V182H90V180H89Z')+
 p('#111722','M90 180H91V182H93V185H95V188H98V191H100V194H99V194H96V191H94V188H92V185H90Z')+
 // Lower inner panel: broader low-reflectance planes with unequal widths.
 p('#3d3e4e','M92 182H93V185H95V189H98V193H100V197H103V200H102V201H99V198H97V195H95V191H93V187H92Z')+
 p('#575363','M94 187H95V190H97V193H99V196H100V198H99V198H97V195H95V192H94Z')+
 p('#232734','M98 188H99V192H101V196H104V200H106V202H105V203H102V200H100V197H98Z')+
 // Folded hem and gathered underskirt. The upper lip is separate from its
 // recessed shadow; tiny vertical facets differ in width and stop height.
 p('#181d28','M82 200H84V201H87V202H90V203H94V204H99V203H104V202H106V203H104V204H100V205H94V206H90V205H87V204H84V203H82Z')+
 p('#777182','M84 201H86V202H89V203H92V204H91V204H88V203H85V202H84ZM99 203H102V202H105V203H103V204H99Z')+
 p('#484a5b','M85 204H87V205H89V207H88V207H86V206H85Z')+
 p('#373c4c','M91 205H93V206H95V209H93V209H92V208H91Z')+
 p('#5b596b','M98 205H100V204H101V207H100V208H98Z')+
 p('#141b27','M89 206H90V208H89ZM95 206H96V209H95ZM102 204H103V207H102Z');
const original=await fs.readFile(path.join(base,'bottom.svg'),'utf8');
const inner=original.slice(original.indexOf('</title>')+8,original.lastIndexOf('</svg>'));
const patch=`<defs><clipPath id="glm-r10-skirt-coverage">${inner}</clipPath></defs><g id="glm-r10-overlap-and-underfolds" clip-path="url(#glm-r10-skirt-coverage)">${paint}</g>`;
const svg=original.replace('</svg>',patch+'</svg>');
await fs.writeFile(path.join(out,'bottom.svg'),svg);
const doc=content=>`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226" shape-rendering="crispEdges">${content}</svg>`;
const old=await sharp(path.join(base,'bottom.png')).ensureAlpha().raw().toBuffer();
const rendered=await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer();
const coverage=await sharp(Buffer.from(doc(patch))).ensureAlpha().raw().toBuffer();
const now=Buffer.from(old),changed=[];let alpha=0,roundTrip=0;
for(let y=0;y<226;y++)for(let x=0;x<140;x++){
 const i=(y*140+x)*4;if(coverage[i+3])rendered.copy(now,i,i,i+4);
 if(now.subarray(i,i+4).some((v,k)=>v!==old[i+k]))changed.push([x,y]);
 if(now[i+3]!==old[i+3])alpha++;
 if(now.subarray(i,i+4).some((v,k)=>v!==rendered[i+k]))roundTrip++;
}
await sharp(now,{raw:{width:140,height:226,channels:4}}).png().toFile(path.join(out,'bottom.png'));
const hash=v=>crypto.createHash('sha256').update(v).digest('hex');
const pngHash=hash(await fs.readFile(path.join(out,'bottom.png')));
const report={round:'R10',character:'glm',base:'current R09 frozen src',addressedFeedback:'R09 P1 C5/CR4 dark outer skirt overlap, inner folds and hem',width:140,height:226,layer:'bottom',changedPixels:changed.length,bounds:[Math.min(...changed.map(x=>x[0])),Math.min(...changed.map(x=>x[1])),Math.max(...changed.map(x=>x[0])),Math.max(...changed.map(x=>x[1]))],alphaChangedPixels:alpha,inheritedSvgPngRoundTripDifferencePixels:roundTrip,pngSha256:pngHash,svgSha256:hash(svg),receiptSha256:hash(await fs.readFile(path.join(here,'author-review-receipt.json'))),nativeReferences:[],authorAssemblies:[]};
const refs=path.resolve(here,'../_review-base/assets-classic/native-review');
for(const [id,name,slot] of [[11,'落日蛋糕短裙','bottom'],[18,'工装夹克叠穿','top']]){
 const src=path.join(refs,`${slot}-${id}.png`);report.nativeReferences.push({id:`native-${slot}-${id}`,name,sha256:hash(await fs.readFile(src)),path:src,actualViewing:'native 140×226 and nearest-neighbor 4×'});
 for(const scale of [1,4])await sharp(src).resize(140*scale,226*scale,{kernel:'nearest'}).flatten({background:'#dad7cf'}).png().toFile(path.join(ev,`native-${slot}-${id}-${scale}x.png`));
}
const standardOrder=['back','hair-back','legs','bottom','top-body','face','hair-front','prop','top-arms','headwear'];
for(const tag of ['before','after']){
 const skirt=path.join(tag==='before'?base:out,'bottom.png');
 for(const scale of [1,4])await sharp(skirt).resize(140*scale,226*scale,{kernel:'nearest'}).flatten({background:'#dad7cf'}).png().toFile(path.join(ev,`${tag}-bottom-${scale}x.png`));
 const layers=standardOrder.map((n,z)=>({input:n==='bottom'?skirt:path.join(base,n+'.png'),name:n,order:z}));
 await sharp({create:{width:140,height:226,channels:4,background:'#dad7cf'}}).composite(layers.map(({input})=>({input}))).png().toFile(path.join(ev,`${tag}-full-1x.png`));
 await sharp(path.join(ev,`${tag}-full-1x.png`)).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(ev,`${tag}-full-4x.png`));
 report.authorAssemblies.push({id:`standard-${tag}`,kind:'author diagnostic, no background/aura/effect',layers});
}
// Use the same resolver as the review UI, with R09 frozen unchanged items and
// only this authored bottom layer substituted. No native leg/prop is moved.
const art=JSON.parse(await fs.readFile(path.resolve(here,'../../R09/glm/frozen.json'),'utf8'));
const baseline=JSON.parse(await fs.readFile(path.resolve(here,'../_review-base/assets-classic/manifest.json'),'utf8'));
const pool=JSON.parse(await fs.readFile(path.resolve(here,'../_review-base/assets-classic/native-review.json'),'utf8'));
const plan=JSON.parse(await fs.readFile(path.resolve(here,'../formal-sampling.json'),'utf8'));
report.planSha256=hash(await fs.readFile(path.resolve(here,'../formal-sampling.json')));
report.authorPreviewBaseFrozenSha256=hash(await fs.readFile(path.resolve(here,'../../R09/glm/frozen.json')));
const rebase=v=>typeof v==='string'&&v.startsWith('/assets-classic/')?'/workplace/LLM-show-classic/results/R10/_review-base'+v:Array.isArray(v)?v.map(rebase):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,a])=>[k,rebase(a)])):v;
const m3=plan.mixCases.find(c=>c.id==='M3'),n3=plan.nativeCases.find(c=>c.id===m3.pairedNative);
const selection={...n3.nativeSelection,...Object.fromEntries(m3.aiSlots.map(s=>[s,art.character.preset[s]]))};
for(const tag of ['before','after']){
 const substitute=v=>{
  if(Array.isArray(v))return v.map(substitute);
  if(!v||typeof v!=='object')return v;
  const row=Object.fromEntries(Object.entries(v).map(([k,a])=>[k,substitute(a)]));
  if(tag==='after'&&typeof row.src==='string'&&row.src.endsWith('/R09/glm/src/bottom.png'))return {...row,src:'/workplace/LLM-show-classic/results/R10/glm/src/bottom.png',svg:'/workplace/LLM-show-classic/results/R10/glm/src/bottom.svg',artworkHash:pngHash};
  return row;
 };
 const manifest={slots:baseline.slots,characters:[art.character],items:[...substitute(art.items),...rebase(pool.items),...rebase(baseline.items.filter(i=>i.characterId==='base'))]};
 const layers=resolveIterationLayers(manifest,selection);
 const physical=src=>path.join(repo,src.replace(/^\//,''));
 await sharp({create:{width:140,height:226,channels:4,background:'#dad7cf'}}).composite(layers.map(l=>({input:physical(l.src)}))).png().toFile(path.join(ev,`${tag}-M3-1x.png`));
 await sharp(path.join(ev,`${tag}-M3-1x.png`)).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(ev,`${tag}-M3-4x.png`));
 report.authorAssemblies.push({id:`M3-${tag}`,kind:'author offline diagnostic using review resolver, not browser formal evidence',roundSeed:plan.seed,selection,layers});
 const hidden=resolveIterationLayers(manifest,selection,{excludeSlots:['effect']});
 await sharp({create:{width:140,height:226,channels:4,background:'#dad7cf'}}).composite(hidden.map(l=>({input:physical(l.src)}))).png().toFile(path.join(ev,`${tag}-M3-hide-effect-1x.png`));
 await sharp(path.join(ev,`${tag}-M3-hide-effect-1x.png`)).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(ev,`${tag}-M3-hide-effect-4x.png`));
 report.authorAssemblies.push({id:`M3-${tag}-hide-effect`,kind:'symmetric author diagnostic, excludes effect only; native legs and shoulder bag retained',roundSeed:plan.seed,selection,excludeSlots:['effect'],layers:hidden});
}
await fs.writeFile(path.join(here,'verification.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({...report,authorAssemblies:report.authorAssemblies.map(a=>({id:a.id,layers:a.layers.map(l=>l.itemId||l.name),selection:a.selection}))},null,2));

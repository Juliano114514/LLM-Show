// R14 author comparison to frozen R13. No sampling, scores, catalog or old writes.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,namespace,wrap} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const art=path.join(root,'ai-workspace/workspace/deepseek');
const before=path.join(root,'ai-workspace/runtime/review-rounds/round-73/assets/ai/deepseek/v-f86b1f07083b982d');
const out=path.join(art,'r14-author-proof');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const rel=f=>path.relative(root,f).split(path.sep).join('/');
const title=(s,w)=>Buffer.from(`<svg width="${w}" height="32"><text x="10" y="22" font-family="Arial" font-size="14" fill="#413c4f">${s}</text></svg>`);
await fs.mkdir(path.join(out,'native'),{recursive:true});
const proof={round:'R14',author:'fashion_deepseek',scope:'Released author candidate; no formal sampling or scores.',before:rel(before),current:rel(art),changes:[],unchanged:[],compatibility:{changed:[],unchanged:[]},preservedComponents:[],nativeStudies:[],regressions:[],sourceHashes:{}};
for(const folder of ['parts','anatomy-parts'])for(const name of (await fs.readdir(path.join(art,folder))).filter(x=>x.endsWith('.svg'))){
 const file=folder+'/'+name,a=await fs.readFile(path.join(before,file)),b=await fs.readFile(path.join(art,file));
 proof[sha(a)===sha(b)?'unchanged':'changes'].push({file,beforeSha256:sha(a),currentSha256:sha(b)});
}
for(const pose of (await fs.readdir(path.join(art,'compatibility'),{withFileTypes:true})).filter(x=>x.isDirectory()).map(x=>x.name)){
 for(const name of (await fs.readdir(path.join(art,'compatibility',pose,'parts'))).filter(x=>x.endsWith('.svg'))){
  const file=pose+'/parts/'+name,a=await fs.readFile(path.join(before,'compatibility',file)),b=await fs.readFile(path.join(art,'compatibility',file));
  proof.compatibility[sha(a)===sha(b)?'unchanged':'changed'].push({file,beforeSha256:sha(a),currentSha256:sha(b)});
 }
}
function component(svg,name){
 const needle=`data-component="${name}"`,at=svg.indexOf(needle);
 if(at<0)throw new Error('Missing protected component '+name);
 const start=svg.lastIndexOf('<g',at),tokens=/<g\b[^>]*>|<\/g>/g;tokens.lastIndex=start;
 let depth=0,token;while((token=tokens.exec(svg))){depth+=token[0].startsWith('</')?-1:1;if(depth===0)return svg.slice(start,tokens.lastIndex);}
 throw new Error('Unclosed protected component '+name);
}
for(const name of ['deepseek-drape-grip-lifted-cotton-lining','deepseek-drape-left-actual-hand-grip-pressure']){
 const a=component(await fs.readFile(path.join(before,'parts/bottom.svg'),'utf8'),name),b=component(await fs.readFile(path.join(art,'parts/bottom.svg'),'utf8'),name);
 proof.preservedComponents.push({name,beforeSha256:sha(a),currentSha256:sha(b),unchanged:sha(a)===sha(b)});
}
for(const [name,file] of [['deepseek-remake-left-side-turns','parts/back-hair.svg'],['deepseek-apron-continuous-volume','parts/bottom.svg'],['deepseek-r12-upper-outward-return','parts/back-hair.svg'],['deepseek-drape-small-sewn-gold-sprigs','parts/bottom.svg'],['deepseek-r11-rooted-outer-curl-fan','parts/back-hair.svg'],['deepseek-drape-unequal-turned-lace','parts/bottom.svg']]){
 const a=component(await fs.readFile(path.join(before,file),'utf8'),name),b=component(await fs.readFile(path.join(art,file),'utf8'),name);
 proof.preservedComponents.push({name,file,beforeSha256:sha(a),currentSha256:sha(b),unchanged:sha(a)===sha(b)});
}
async function pair(name,file,crop,scale=3){
 const images=[];for(const dir of [before,art]){let s=sharp(path.join(dir,file),{density:72*scale});if(crop)s=s.extract({left:crop[0]*scale,top:crop[1]*scale,width:crop[2]*scale,height:crop[3]*scale});images.push(await s.png().toBuffer());}
 const {width:w,height:h}=await sharp(images[0]).metadata();
 await sharp({create:{width:w*2,height:h+36,channels:4,background:'#eeebf2'}}).composite([{input:title('R13 / frozen before',w),left:0,top:0},{input:title('R14 / author candidate',w),left:w,top:0},{input:images[0],left:0,top:36},{input:images[1],left:w,top:36}]).png().toFile(path.join(out,name+'.png'));
}
await pair('native-size-before-after','character.svg',null,1);
await pair('standard-6x-before-after','character.svg',null,6);
await pair('right-long-fall-before-after','parts/back-hair.svg',[80,50,28,110],6);
await pair('waist-pressure-before-after','character.svg',[54,82,36,24],6);
await pair('standard-before-after','character.svg');
await pair('mannequin-before-after','mannequin.svg');
await pair('rear-curls-before-after','parts/back-hair.svg',[8,52,98,110],6);
// Reuse the exact signed R13 supplement crop and actual full/hair-only layers.
const supplementFile=path.join(root,'results/R13/deepseek/browser/deepseek-curl-supplement.json');
const supplement=JSON.parse(await fs.readFile(supplementFile,'utf8'));
const supplementCells=[],crop=supplement.crop,k=supplement.svgZoom,w=crop[2]*k,h=crop[3]*k;
proof.curlSupplement={ledger:rel(supplementFile),ledgerSha256:sha(await fs.readFile(supplementFile)),image:'results/R13/deepseek/browser/'+supplement.image,imageSha256:supplement.sha256,crop,scale:k,scope:'Same signed crop, full layers and isolated front/back hair. Existing source snapshots only; no new sampling.'};
for(const [i,dir] of [before,art].entries()){
 const hair=wrap(namespace(strip(await fs.readFile(path.join(dir,'parts/back-hair.svg'),'utf8')),'r14-proof-back')+namespace(strip(await fs.readFile(path.join(dir,'parts/front-hair.svg'),'utf8')),'r14-proof-front'));
 await fs.writeFile(path.join(out,`same-crop-hair-${i?'R14':'R13'}.svg`),hair);
 const hairPng=await sharp(Buffer.from(hair),{density:72*k}).extract({left:crop[0]*k,top:crop[1]*k,width:w,height:h}).png().toBuffer();
 const fullPng=await sharp(path.join(dir,'character.svg'),{density:72*k}).extract({left:crop[0]*k,top:crop[1]*k,width:w,height:h}).png().toBuffer();
 supplementCells.push({input:title((i?'R14':'R13')+' / full, same signed crop',w),left:i*w,top:0},{input:fullPng,left:i*w,top:36},{input:title((i?'R14':'R13')+' / actual front + back hair only',w),left:i*w,top:h+42},{input:hairPng,left:i*w,top:h+78});
 if(i){await fs.writeFile(path.join(out,'root-preview.svg'),hair);await fs.writeFile(path.join(out,'root-preview.png'),hairPng);}
}
await sharp({create:{width:w*2,height:h*2+78,channels:4,background:'#eeebf2'}}).composite(supplementCells).png().toFile(path.join(out,'same-crop-full-hair-before-after.png'));
proof.curlRootContours=[];
for(const name of ['deepseek-r11-outer-middle','deepseek-r11-outer-lower']){
 const get=async dir=>component(await fs.readFile(path.join(dir,'parts/back-hair.svg'),'utf8'),name).match(/<path\b[^>]*\bd="([^"]+)"/)[1];
 const a=await get(before),b=await get(art);
 proof.curlRootContours.push({name,beforeD:a,currentD:b,beforeSha256:sha(a),currentSha256:sha(b),sourceScope:'Complete authored lock outline. R14 retains the exact R13 continuous temple-to-curl outline; no root or sleeve geometry/mask changed.'});
}
await pair('apron-returns-before-after','character.svg',[42,114,52,67],7);
await pair('grasp-load-before-after','character.svg',[18,111,40,82],6);
await fs.mkdir(path.join(out,'svg-before-after'),{recursive:true});
for(const [name,file] of [['standard','character.svg'],['back-hair','parts/back-hair.svg'],['bottom','parts/bottom.svg'],['mannequin','mannequin.svg'],['body','parts/body.svg'],['top','parts/top.svg']]){
 await fs.copyFile(path.join(before,file),path.join(out,'svg-before-after',name+'-R13.svg'));
 await fs.copyFile(path.join(art,file),path.join(out,'svg-before-after',name+'-R14.svg'));
}
const ledger=JSON.parse(await fs.readFile(path.join(root,'results/R13/deepseek/browser/evidence.json'),'utf8'));
for(const [n,c] of ledger.cases.entries()){
 const images=[],entry={caseId:c.caseId,selection:c.mixed,layers:[]};
 for(const current of [false,true]){
  const layers=[];for(const [i,l] of c.mixedLayers.entries()){
   const frozen=path.join(root,'ai-workspace/runtime',l.path.slice(1));
   const file=current&&l.source==='ai'?path.join(art,'compatibility',l.pose,'parts',l.slot+'.svg'):frozen;
   const b=await fs.readFile(file);layers.push(`<g${l.transform?` transform="${l.transform}"`:''}>${namespace(strip(b.toString()),'ds-r14-'+n+'-'+i)}</g>`);
   if(current)entry.layers.push({slot:l.slot,file:rel(file),sha256:sha(b),frozenSha256:l.sha256,unchanged:sha(b)===l.sha256});
  }
  const svg=wrap(layers.join(''));await fs.writeFile(path.join(out,`fixed-M${n+1}-${current?'R14':'R13'}.svg`),svg);
  images.push(await sharp(Buffer.from(svg),{density:216}).png().toBuffer());
 }
 proof.regressions.push(entry);
 await sharp({create:{width:840,height:714,channels:4,background:'#eeebf2'}}).composite([{input:title(`R13 fixed M${n+1}`,420),left:0,top:0},{input:title(`R14 same selection M${n+1}`,420),left:420,top:0},{input:images[0],left:0,top:36},{input:images[1],left:420,top:36}]).png().toFile(path.join(out,`fixed-M${n+1}-before-after.png`));
}
// Replay the five signed R13 face/features states with current role layers.
proof.faceSwitchReplay={sourceLedger:'results/R13/deepseek/browser/evidence.json',scope:'Author interface replay using exact signed selections; formal judging remains separate.',states:[]};
const switchCells=[],switchStates=ledger.switches.filter(x=>x.step);
for(const [n,state] of switchStates.entries()){
 const headImages=[],entry={step:state.step,selection:state.selection,layers:[]};
 for(const current of [false,true]){
  const layers=[];
  for(const [i,l] of state.layers.entries()){
   const frozen=path.join(root,'ai-workspace/runtime',l.path.slice(1));
   const file=current&&l.source==='ai'?path.join(art,'parts',l.slot+'.svg'):frozen;
   const b=await fs.readFile(file);
   layers.push(`<g${l.transform?` transform="${l.transform}"`:''}>${namespace(strip(b.toString()),'ds-r14-switch-'+n+'-'+i)}</g>`);
   if(current)entry.layers.push({slot:l.slot,file:rel(file),sha256:sha(b),frozenSha256:l.sha256,source:l.source});
  }
  const inner=layers.join(''),suffix=current?'R14':'R13';
  await fs.writeFile(path.join(out,`face-step-${n}-${suffix}.svg`),wrap(inner));
  const head=wrap(inner).replace('width="140" height="226" viewBox="0 0 140 226"','width="312" height="276" viewBox="44 17 52 46"');
  await fs.writeFile(path.join(out,`face-step-${n}-${suffix}-head.svg`),head);
  headImages.push(await sharp(Buffer.from(head)).png().toBuffer());
 }
 entry.layerStateSha256=sha(JSON.stringify(entry.layers.map(x=>[x.slot,x.sha256])));
 proof.faceSwitchReplay.states.push(entry);
 switchCells.push({input:title('R13 / '+state.step,312),left:0,top:n*312},{input:title('R14 / '+state.step,312),left:312,top:n*312},{input:headImages[0],left:0,top:n*312+36},{input:headImages[1],left:312,top:n*312+36});
}
proof.faceSwitchReplay.restoredLayerStatesIdentical=[0,2,4].every(i=>proof.faceSwitchReplay.states[i].layerStateSha256===proof.faceSwitchReplay.states[0].layerStateSha256);
await sharp({create:{width:624,height:312*switchStates.length,channels:4,background:'#eeebf2'}}).composite(switchCells).png().toFile(path.join(out,'face-features-switch-sequence.png'));
const switchLabels=switchStates.map(x=>x.step);
await fs.writeFile(path.join(out,'face-switch.html'),`<!doctype html><meta charset="utf-8"><title>DeepSeek R14 author interface replay</title><style>body{font:15px Arial;background:#eeebf2;color:#32334c;margin:20px}button{padding:9px;margin:4px}button[aria-pressed=true]{background:#b9d1e2}main{display:flex;gap:28px;align-items:flex-start}#full{width:280px;height:452px}#head{width:312px;height:276px;background:white}p{max-width:760px}</style><h1>DeepSeek R14 作者接口重放</h1><p>固定 R13 原生来源和五个切换状态；当前作者件。仅供作者检查，不是正式评分。</p><nav>${switchLabels.map((x,i)=>`<button data-state="${i}" aria-pressed="false">${x}</button>`).join('')}</nav><p id="state"></p><main><img id="full" alt="当前全套切换"><img id="head" alt="六倍头颈接口"></main><script>const labels=${JSON.stringify(switchLabels)};function show(i){document.querySelector('#full').src='face-step-'+i+'-R14.svg';document.querySelector('#head').src='face-step-'+i+'-R14-head.svg';document.querySelector('#state').textContent='当前状态 '+i+'：'+labels[i];document.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.state)===i?'true':'false'));document.body.dataset.state=i;}document.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>show(Number(b.dataset.state))));show(0);</script>`);
// An older fixed hair-pair context exposes the low curl. Reuse that selection
// with frozen R13 AI pieces versus current R14, rather than changing any sample.
const oldHairLedger=JSON.parse(await fs.readFile(path.join(root,'results/R07/deepseek/browser/evidence.json'),'utf8'));
const hairCase=oldHairLedger.cases.find(c=>c.caseId==='deepseek--r67--pair-back-hair_front-hair--n4');
const hairImages=[];proof.hairDiagnostic={originalCase:hairCase.caseId,selection:hairCase.mixed,beforeAI:'Frozen R13',currentAI:'R14',layers:[],scope:'Historical diagnostic only, not new formal sampling.'};
for(const current of [false,true]){
 const layers=[];
 for(const [i,l] of hairCase.mixedLayers.entries()){
  const file=l.source==='ai'?path.join(current?art:before,'compatibility',l.pose,'parts',l.slot+'.svg'):path.join(root,'ai-workspace/runtime',l.path.slice(1));
  const b=await fs.readFile(file);layers.push(`<g${l.transform?` transform="${l.transform}"`:''}>${namespace(strip(b.toString()),'ds-r14-hair-diagnostic-'+i)}</g>`);
  if(current)proof.hairDiagnostic.layers.push({slot:l.slot,file:rel(file),sha256:sha(b)});
 }
 const svg=wrap(layers.join(''));await fs.writeFile(path.join(out,current?'prior-hair-pair-R14.svg':'prior-hair-pair-R13.svg'),svg);
 hairImages.push(await sharp(Buffer.from(svg),{density:216}).png().toBuffer());
}
await sharp({create:{width:840,height:714,channels:4,background:'#eeebf2'}}).composite([{input:title('Prior hair pair / R13 AI',420),left:0,top:0},{input:title('Same selection / R14 AI',420),left:420,top:0},{input:hairImages[0],left:0,top:36},{input:hairImages[1],left:420,top:36}]).png().toFile(path.join(out,'prior-hair-pair-before-after.png'));
// Reuse the signed R09 bottom selection to expose the current cloth on its
// existing native waist/hand context. Historical diagnostic, no new sampling.
const oldClothLedger=JSON.parse(await fs.readFile(path.join(root,'results/R09/deepseek/browser/evidence.json'),'utf8'));
const clothCase=oldClothLedger.cases.find(c=>c.caseId==='deepseek--r69--bottom--n3');
const clothImages=[];proof.clothDiagnostic={originalCase:clothCase.caseId,selection:clothCase.mixed,beforeAI:'Frozen R13',currentAI:'R14',layers:[],scope:'Historical diagnostic only, not new formal sampling.'};
for(const current of [false,true]){
 const layers=[];for(const [i,l] of clothCase.mixedLayers.entries()){
  const file=l.source==='ai'?path.join(current?art:before,'compatibility',l.pose,'parts',l.slot+'.svg'):path.join(root,'ai-workspace/runtime',l.path.slice(1));
  const b=await fs.readFile(file);layers.push(`<g${l.transform?` transform="${l.transform}"`:''}>${namespace(strip(b.toString()),'ds-r14-cloth-diagnostic-'+i)}</g>`);
  if(current)proof.clothDiagnostic.layers.push({slot:l.slot,file:rel(file),sha256:sha(b)});
 }
 const svg=wrap(layers.join(''));await fs.writeFile(path.join(out,current?'prior-bottom-R14.svg':'prior-bottom-R13.svg'),svg);
 clothImages.push(await sharp(Buffer.from(svg),{density:216}).png().toBuffer());
}
await sharp({create:{width:840,height:714,channels:4,background:'#eeebf2'}}).composite([{input:title('Prior bottom case / R13 AI',420),left:0,top:0},{input:title('Same selection / R14 AI',420),left:420,top:0},{input:clothImages[0],left:0,top:36},{input:clothImages[1],left:420,top:36}]).png().toFile(path.join(out,'prior-bottom-before-after.png'));
for(const id of ['1014731-482','1026875-482','1005072-482','1014947-482','1031454-442','1001072-442']){
 const frozenNative={'1005072-482':'front-hair/n8.svg','1014947-482':'front-hair/n12.svg','1026879-482':'front-hair/n4.svg','1002062-482':'front-hair/n7.svg','1012245-482':'front-hair/n10.svg','1015358-421':'bottom/n2.svg'};
 const raw=frozenNative[id]?path.join(root,'ai-workspace/runtime/review-rounds/round-73/assets/native',frozenNative[id]):path.resolve(root,'../../qq-show-fashion/fashion/extracted',id+'.swf/frames/1.svg');
 const study=path.join(root,'ai-workspace/workspace/research/native-material-units/sources',id,'original-frame.svg');
 const file=await fs.access(raw).then(()=>raw,()=>study),bytes=await fs.readFile(file);
 const png=path.join(out,'native',id+'.png');await sharp(bytes,{density:216}).png().toFile(png);
 proof.nativeStudies.push({id,file:rel(file),sha256:sha(bytes),preview:rel(png),use:'Actually viewed original frame/local proof; guides new own strands/pressure folds. No new donor geometry copied.'});
}
const hairCells=[];
for(const [i,id] of ['1014731-482','1026875-482'].entries()){
 const s=proof.nativeStudies.find(x=>x.id===id),zoom=await sharp(path.resolve(root,s.file),{density:432}).extract({left:42*6,top:8*6,width:56*6,height:99*6}).png().toBuffer();
 hairCells.push({input:title(id+' / native',400),left:i*400,top:0},{input:zoom,left:i*400+30,top:36});
}
hairCells.push({input:title('R14 / visible right long turn',400),left:800,top:0},{input:await sharp(path.join(art,'parts/back-hair.svg'),{density:360}).extract({left:80*5,top:50*5,width:28*5,height:110*5}).png().toBuffer(),left:808,top:36});
await sharp({create:{width:1200,height:640,channels:4,background:'#eeebf2'}}).composite(hairCells).png().toFile(path.join(out,'native-hair-study.png'));
const clothCells=[];
for(const [i,id] of ['1031454-442','1001072-442'].entries()){
 const s=proof.nativeStudies.find(x=>x.id===id),crop=i===0?[55,50,40,40,8]:[45,83,50,24,8],k=crop[4];
 const zoom=await sharp(path.resolve(root,s.file),{density:72*k}).extract({left:crop[0]*k,top:crop[1]*k,width:crop[2]*k,height:crop[3]*k}).png().toBuffer();
 clothCells.push({input:title(id+' / native force lines',400),left:i*400,top:0},{input:zoom,left:i*400+25,top:36});
}
clothCells.push({input:title('R14 / matte side-compressed corset',400),left:800,top:0},{input:await sharp(path.join(art,'character.svg'),{density:720}).extract({left:54*10,top:82*10,width:36*10,height:24*10}).png().toBuffer(),left:810,top:36});
await sharp({create:{width:1200,height:470,channels:4,background:'#eeebf2'}}).composite(clothCells).png().toFile(path.join(out,'native-cloth-study.png'));
// Exact source study records retain physical source/path/subpath provenance.
proof.localShapeStudies=[];
for(const id of ['hair-brown-gradient-turn','hair-brown-long-return','hair-curl-return-leaf','cloth-white-pressure-fork','cloth-black-pressure-return']){
 const dir=path.join(root,'ai-workspace/workspace/research/native-material-units/units',id);
 const meta=JSON.parse(await fs.readFile(path.join(dir,'metadata.json'),'utf8'));
 proof.localShapeStudies.push({id,source:meta.source,observation:meta.observation,limit:meta.limit,geometryNewlyCopied:false,sourceProof:rel(path.join(dir,'source-proof.png')),sourceProofSha256:sha(await fs.readFile(path.join(dir,'source-proof.png')))});
 await fs.copyFile(path.join(dir,'source-proof.png'),path.join(out,'native',id+'-source-proof.png'));
}
const bodyRef=path.resolve(root,'../../ai-reference/deepseek/body-standard.png');
const nativeBody=path.join(root,'ai-workspace/runtime/review-rounds/round-73/assets/native/body/n1.svg');
proof.nativeHairApplication={signedNative:{id:'1005072-482',file:'ai-workspace/runtime/review-rounds/round-73/assets/native/front-hair/n8.svg',sha256:sha(await fs.readFile(path.join(root,'ai-workspace/runtime/review-rounds/round-73/assets/native/front-hair/n8.svg'))),roi:[43,18,55,83]},localReturns:[{id:'1026875-482',shape:'shape0 p4.s8',roi:[51.8,28.3,9.8,36.1]}],application:'New right-long-fall paint is registered by translate(-7 -7) inside the observed original right-hand source lock ROI(75,40,30,78), then follows unequal receiving valleys, interrupted convex peaks and fine tapered root fibres, before the existing translate(6 42)/rotate(-9) placement. Both R13 corrected inner-root contours and all other return components remain exact. No new native geometry copied.'};
proof.nativeMaterialApplication=[{native:'1031454-442 shape0 p19.s0',roi:[58.1,54.6,32.1,22.3],use:'Short matte returned faces at corset side pressure; large face stays dark, narrow reflections stop locally. New own paint, original corset and buttons unchanged.'},{native:'1001072-442 shape0 p0.s13',roi:[73.147,92.732,6.345,10.558],use:'Unequal pressure branches converge toward left/right compression instead of repeating full-width parallel stripes. Entire apron edge remains R13 byte-for-byte.'}];
proof.bodyStudy={sameEditionBlocks:{file:rel(bodyRef),sha256:sha(await fs.readFile(bodyRef))},native:{file:rel(nativeBody),sha256:sha(await fs.readFile(nativeBody)),sourceIds:['1000018-406','1000016-436','1000017-448']},scope:'Actually viewed same-edition foot-block/puppet and native heel/sole/forefoot. R10 feet and waist are retained. R14 preserves the entire above-gate R13 bare body, shoulder/chest paint and feet byte-for-byte; no anatomical edit.'};
proof.preservedBodyContours=[];
for(const key of ['front-leg','rear-leg']){
 const a=await fs.readFile(path.join(before,'anatomy-parts',key+'.svg'),'utf8'),b=await fs.readFile(path.join(art,'anatomy-parts',key+'.svg'),'utf8');
 const d=s=>s.match(/<path\b[^>]*\bd="([^"]+)"/)[1];
 proof.preservedBodyContours.push({part:key,beforeSha256:sha(d(a)),currentSha256:sha(d(b)),unchanged:d(a)===d(b)});
}
for(const prefix of ['M55.75 82.83','M57.01 100.63']){
 const d=async dir=>(await fs.readFile(path.join(dir,'anatomy-parts/torso.svg'),'utf8')).match(new RegExp('d="('+prefix+'[^"]+)"'))[1];
 const a=await d(before),b=await d(art);proof.preservedBodyContours.push({part:prefix.startsWith('M55')?'abdomen':'pelvis',beforeSha256:sha(a),currentSha256:sha(b),unchanged:a===b});
}
const hairAlpha=[];for(const dir of [before,art])hairAlpha.push(await sharp(path.join(dir,'parts/back-hair.svg'),{density:432}).ensureAlpha().raw().toBuffer());
let newSolid=0,lostSolid=0;for(let i=3;i<hairAlpha[0].length;i+=4){if(hairAlpha[0][i]<10&&hairAlpha[1][i]>64)newSolid++;if(hairAlpha[0][i]>64&&hairAlpha[1][i]<10)lostSolid++;}
proof.hairEnvelopeDiagnostic={scale:6,newSolid,lostSolid,scope:'Alpha threshold diagnostic only; no visual acceptance. R14 adds paint inside the existing right-long-fall alpha mask. The complete hair envelope, R13 connected left roots and all side-fan contours remain unchanged.'};
const bodyCells=[{input:title('Same-edition geometric foot / puppet',420),left:0,top:0},{input:await sharp(bodyRef).extract({left:290,top:795,width:190,height:215}).png().toBuffer(),left:10,top:36},{input:await sharp(bodyRef).extract({left:1050,top:810,width:190,height:200}).png().toBuffer(),left:215,top:36},{input:title('Native-body-1 / heel and sole',420),left:420,top:0},{input:await sharp(nativeBody,{density:504}).extract({left:40*7,top:190*7,width:58*7,height:35*7}).png().toBuffer(),left:425,top:36},{input:title('R14 / unchanged foot envelopes',420),left:840,top:0},{input:await sharp(path.join(art,'mannequin.svg'),{density:720}).extract({left:50*10,top:194*10,width:29*10,height:29*10}).png().toBuffer(),left:890,top:36}];
await sharp({create:{width:1260,height:340,channels:4,background:'#eeebf2'}}).composite(bodyCells).png().toFile(path.join(out,'native-body-study.png'));
const jpg=path.resolve(root,'../../ai-reference/deepseek/standard.jpg');
proof.sameEditionJpg={file:rel(jpg),sha256:sha(await fs.readFile(jpg)),bodyGuideShoulderRois:[[300,210,225,140],[1035,200,225,160]],observation:'Same eating/lifted-skirt edition: rounded shoulder cap, outer-dominant tapered lashes, outward unequal returning waves and smooth convex tail fins. Shoulder/body guide sets volume; actual native paint supplies short local returns.'};
await sharp(jpg).resize({height:1024}).png().toFile(path.join(out,'same-edition-jpg.png'));
const sb=[{input:title('Same-edition sphere / thorax',420),left:0,top:0},{input:await sharp(bodyRef).extract({left:1035,top:200,width:225,height:160}).resize(405,288).png().toBuffer(),left:5,top:36},{input:title('Native short local returns',440),left:420,top:0},{input:await sharp(nativeBody,{density:720}).extract({left:450,top:520,width:440,height:370}).png().toBuffer(),left:420,top:36},{input:title('R14 shoulder and chest-side',440),left:860,top:0},{input:await sharp(path.join(art,'mannequin.svg'),{density:720}).extract({left:450,top:520,width:440,height:370}).png().toBuffer(),left:860,top:36}];
await sharp({create:{width:1300,height:420,channels:4,background:'#eeebf2'}}).composite(sb).png().toFile(path.join(out,'native-shoulder-thorax-study.png'));
for(const file of ['deepseek.mjs','deepseek-native-hair.mjs','deepseek-long-fibres.mjs','deepseek-waist-volume.mjs','deepseek-compatibility.mjs','deepseek-round14-evidence.mjs'])proof.sourceHashes[file]=sha(await fs.readFile(new URL(file,import.meta.url)));
proof.artifactHashes={};for(const file of ['character.svg','mannequin.svg'])proof.artifactHashes[file]=sha(await fs.readFile(path.join(art,file)));
proof.ornamentAttachment={reference:'ai-reference/deepseek/standard.jpg',referenceSha256:'73264faff3511347b1b9668d5d937cbb3f2402f8bb03cc158fc8a81bfc2d077c',scope:'Fashion-scale interpretation of visible gold wave/leaf stitching, not a claim to reproduce all source ornaments.',stemParameters:{left:[.3,.6],right:[.5]},fanLocalBase:[0,2.4],placements:[[33.593,187.876,-18],[41.817,191.548,10],[95.456,195.296,14]],attachment:'Fan bases meet the existing curved stems. Fans and stems share the navy skirt clip and the same waist/hem transform.'};
proof.ornamentAttachment.r11JoinedBranches={leftStem:'M27 187C35 190 44 195 49 199',rightStem:'M84 201C91 199 99 197 105 192',leftRoots:[[30.3,188.3245],[37.42,191.7109],[45.68,196.5844]],rightRoots:[[91.4,198.8321],[101.38,194.548]],maximumAuthoredRounding:.0001,attachment:'Branch roots are solved on the actual stem Beziers; all fine stitching shares the original navy clip and hanging-cloth transform.'};
proof.lashPreservation={};{const a=await fs.readFile(path.join(before,'parts/features.svg'),'utf8'),b=await fs.readFile(path.join(art,'parts/features.svg'),'utf8');const re=/<path\b[^>]*fill="url\(#[^)]*-gradient(?:7|8|17|18)\)"[^>]*\/>/g;const aa=a.replace(re,''),bb=b.replace(re,'');proof.lashPreservation={source:'native 1012245-469.swf',replacedNativePlanes:[7,8,17,18],removedBefore:(a.match(re)||[]).length,removedCurrent:(b.match(re)||[]).length,retainedBeforeSha256:sha(aa),retainedCurrentSha256:sha(bb),allOtherFeatureMarkupUnchanged:aa===bb};}
proof.nativeShoulderStudies=[];for(const n of [1,8,9]){const file=path.join(root,'ai-workspace/runtime/review-rounds/round-73/assets/native/body','n'+n+'.svg');proof.nativeShoulderStudies.push({id:'native-body-'+n,file:rel(file),sha256:sha(await fs.readFile(file)),roi:[45,52,44,37],use:'Actually viewed signed native body board and local shoulder study; upper shoulder/chest paint only, target native bodies unchanged.'});}
{const d=async dir=>(await fs.readFile(path.join(dir,'parts/back.svg'),'utf8')).match(/<path\b[^>]*\bd="([^"]+)"/)[1];const a=await d(before),b=await d(art);proof.tailOuterContour={beforeSha256:sha(a),currentSha256:sha(b),unchanged:a===b};}
{
 const a=await fs.readFile(path.join(before,'parts/top.svg'),'utf8'),b=await fs.readFile(path.join(art,'parts/top.svg'),'utf8');
 const added=component(b,'deepseek-r14-side-compressed-corset-folds'),remaining=b.replace(added,'');
 proof.topOnlyAddedPressureGroup={name:'deepseek-r14-side-compressed-corset-folds',newGroupSha256:sha(added),beforeSha256:sha(a),retainedSha256:sha(remaining),allOtherTopMarkupUnchanged:a===remaining,scope:'All existing sleeve, neck/shoulder, lining, button, corset outline and lower contact markup is exact after removing only the newly added waist paint group.'};
}
proof.unresolved=['Only the visibly exposed right-long native-derived fall receives new volume/fibres. Other central/rear long falls still include broad or repeated valleys.','The R13 complete bare mannequin and eyes are byte-identical; reported forefoot/chest-hip simplification remains.','New corset pressure returns await independent material review. Sleeve reflection and the full JPG small skirt-layer/ornament density remain simplified. No author score or acceptance.'];
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(proof,null,2)+'\n');
const manifest=JSON.parse(await fs.readFile(path.join(art,'compatibility/manifest.json'),'utf8'));
const handoff={round:'R14',role:'deepseek',state:'stable-author-candidate-awaiting-independent-review',sourceFiles:proof.sourceHashes,standardFiles:proof.changes,standardSvg:rel(path.join(out,'svg-before-after/standard-R14.svg')),artifactHashes:proof.artifactHashes,protectedComponents:proof.preservedComponents,compatibility:{structuralValidation:manifest.structuralValidation,changed:proof.compatibility.changed.length,unchanged:proof.compatibility.unchanged.length},priorCases:proof.regressions.map(c=>({id:c.caseId,changedSlots:c.layers.filter(l=>!l.unchanged).map(l=>l.slot)})),nativeStudies:proof.nativeStudies,unresolved:proof.unresolved,scope:'Role generators/art/proof only; no score, sampling, catalog, shared runtime or other actors written.'};
handoff.topOnlyAddedPressureGroup=proof.topOnlyAddedPressureGroup;handoff.faceSwitchReplay=proof.faceSwitchReplay;handoff.nativeHairApplication=proof.nativeHairApplication;handoff.nativeMaterialApplication=proof.nativeMaterialApplication;handoff.curlSupplement=proof.curlSupplement;handoff.curlRootContours=proof.curlRootContours;handoff.sameEditionJpg=proof.sameEditionJpg;handoff.lashPreservation=proof.lashPreservation;handoff.nativeShoulderStudies=proof.nativeShoulderStudies;handoff.tailOuterContour=proof.tailOuterContour;handoff.bodyStudy=proof.bodyStudy;handoff.localShapeStudies=proof.localShapeStudies;handoff.preservedBodyContours=proof.preservedBodyContours;handoff.hairEnvelopeDiagnostic=proof.hairEnvelopeDiagnostic;
handoff.validation={standardBuild:'node tools/remake/build.mjs deepseek completed',compatibleBuild:'node tools/remake/characters/deepseek-compatibility.mjs completed all 12 target poses',syntax:'node --check completed for 5 changed author modules and this proof script',visualScope:'Native-size/3x/6x standard, right long-fall and corset crops, protected same 12x left-root full/hair-only crop, exact R13 fixed M1/M2/M3 and independent face/features switch states. No new sample or score.',independentArtApproval:false};
handoff.actualChanges=[{layers:['parts/back-hair.svg'],region:'registered right-long-fall paint x76..88 y42..97 in original source space, then unchanged translate(6 42)/rotate(-9) stage placement',change:'Paint unequal turning valleys, interrupted convex peaks and tapered root fibres through the original source alpha and semantic boundary. Original silhouette, R13 connected inner roots, upper coil, low hooks and front hair remain exact.'},{layers:['parts/top.svg'],region:'corset side pressure x59..83 y87..96, standard and all existing compatible targets',change:'Add asymmetric short dark pressure folds and small matte returned faces inside the exact corset outline. Buttons, lower waist entry, sleeve/neck/hand interface paths and entire R13 bottom remain exact.'}];
await fs.writeFile(path.join(out,'handoff.json'),JSON.stringify(handoff,null,2)+'\n');
console.log(JSON.stringify({changed:proof.changes.map(x=>x.file),unchanged:proof.unchanged.map(x=>x.file),compatibleChanged:proof.compatibility.changed.length,compatibleUnchanged:proof.compatibility.unchanged.length,protected:proof.preservedComponents,hashes:proof.artifactHashes,out:rel(out)}));

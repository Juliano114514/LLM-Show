// R10 author comparison to frozen R09. No sampling, scores, catalog or old writes.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,namespace,wrap} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const art=path.join(root,'ai-workspace/workspace/deepseek');
const before=path.join(root,'ai-workspace/runtime/review-rounds/round-69/assets/ai/deepseek/v-659810f86abe1104');
const out=path.join(art,'r10-author-proof');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const rel=f=>path.relative(root,f).split(path.sep).join('/');
const title=(s,w)=>Buffer.from(`<svg width="${w}" height="32"><text x="10" y="22" font-family="Arial" font-size="14" fill="#413c4f">${s}</text></svg>`);
await fs.mkdir(path.join(out,'native'),{recursive:true});
const proof={round:'R10',author:'fashion_deepseek',scope:'Released author candidate; no formal sampling or scores.',before:rel(before),current:rel(art),changes:[],unchanged:[],compatibility:{changed:[],unchanged:[]},preservedComponents:[],nativeStudies:[],regressions:[],sourceHashes:{}};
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
async function pair(name,file,crop,scale=3){
 const images=[];for(const dir of [before,art]){let s=sharp(path.join(dir,file),{density:72*scale});if(crop)s=s.extract({left:crop[0]*scale,top:crop[1]*scale,width:crop[2]*scale,height:crop[3]*scale});images.push(await s.png().toBuffer());}
 const {width:w,height:h}=await sharp(images[0]).metadata();
 await sharp({create:{width:w*2,height:h+36,channels:4,background:'#eeebf2'}}).composite([{input:title('R09 / frozen before',w),left:0,top:0},{input:title('R10 / author candidate',w),left:w,top:0},{input:images[0],left:0,top:36},{input:images[1],left:w,top:36}]).png().toFile(path.join(out,name+'.png'));
}
await pair('standard-before-after','character.svg');
await pair('mannequin-before-after','mannequin.svg');
await pair('rear-curls-before-after','parts/back-hair.svg',[8,52,98,110],6);
await pair('feet-volume-before-after','mannequin.svg',[50,194,29,29],14);
await pair('waist-planes-before-after','mannequin.svg',[53,85,35,23],12);
await pair('apron-returns-before-after','character.svg',[42,114,52,67],7);
await pair('grasp-load-before-after','character.svg',[18,111,40,82],6);
await pair('blue-panel-before-after','character.svg',[51,171,38,30],10);
await fs.mkdir(path.join(out,'svg-before-after'),{recursive:true});
for(const [name,file] of [['standard','character.svg'],['back-hair','parts/back-hair.svg'],['bottom','parts/bottom.svg'],['mannequin','mannequin.svg'],['body','parts/body.svg']]){
 await fs.copyFile(path.join(before,file),path.join(out,'svg-before-after',name+'-R09.svg'));
 await fs.copyFile(path.join(art,file),path.join(out,'svg-before-after',name+'-R10.svg'));
}
const ledger=JSON.parse(await fs.readFile(path.join(root,'results/R09/deepseek/browser/evidence.json'),'utf8'));
for(const [n,c] of ledger.cases.entries()){
 const images=[],entry={caseId:c.caseId,selection:c.mixed,layers:[]};
 for(const current of [false,true]){
  const layers=[];for(const [i,l] of c.mixedLayers.entries()){
   const frozen=path.join(root,'ai-workspace/runtime',l.path.slice(1));
   const file=current&&l.source==='ai'?path.join(art,'compatibility',l.pose,'parts',l.slot+'.svg'):frozen;
   const b=await fs.readFile(file);layers.push(`<g${l.transform?` transform="${l.transform}"`:''}>${namespace(strip(b.toString()),'ds-r10-'+n+'-'+i)}</g>`);
   if(current)entry.layers.push({slot:l.slot,file:rel(file),sha256:sha(b),frozenSha256:l.sha256,unchanged:sha(b)===l.sha256});
  }
  const svg=wrap(layers.join(''));await fs.writeFile(path.join(out,`fixed-M${n+1}-${current?'R10':'R09'}.svg`),svg);
  images.push(await sharp(Buffer.from(svg),{density:216}).png().toBuffer());
 }
 proof.regressions.push(entry);
 await sharp({create:{width:840,height:714,channels:4,background:'#eeebf2'}}).composite([{input:title(`R09 fixed M${n+1}`,420),left:0,top:0},{input:title(`R10 same selection M${n+1}`,420),left:420,top:0},{input:images[0],left:0,top:36},{input:images[1],left:420,top:36}]).png().toFile(path.join(out,`fixed-M${n+1}-before-after.png`));
}
// An older fixed hair-pair context exposes the low curl. Reuse that selection
// with frozen R09 AI pieces versus current R10, rather than changing any sample.
const oldHairLedger=JSON.parse(await fs.readFile(path.join(root,'results/R07/deepseek/browser/evidence.json'),'utf8'));
const hairCase=oldHairLedger.cases.find(c=>c.caseId==='deepseek--r67--pair-back-hair_front-hair--n4');
const hairImages=[];proof.hairDiagnostic={originalCase:hairCase.caseId,selection:hairCase.mixed,beforeAI:'Frozen R09',currentAI:'R10',layers:[],scope:'Historical diagnostic only, not new formal sampling.'};
for(const current of [false,true]){
 const layers=[];
 for(const [i,l] of hairCase.mixedLayers.entries()){
  const file=l.source==='ai'?path.join(current?art:before,'compatibility',l.pose,'parts',l.slot+'.svg'):path.join(root,'ai-workspace/runtime',l.path.slice(1));
  const b=await fs.readFile(file);layers.push(`<g${l.transform?` transform="${l.transform}"`:''}>${namespace(strip(b.toString()),'ds-r10-hair-diagnostic-'+i)}</g>`);
  if(current)proof.hairDiagnostic.layers.push({slot:l.slot,file:rel(file),sha256:sha(b)});
 }
 const svg=wrap(layers.join(''));await fs.writeFile(path.join(out,current?'prior-hair-pair-R10.svg':'prior-hair-pair-R09.svg'),svg);
 hairImages.push(await sharp(Buffer.from(svg),{density:216}).png().toBuffer());
}
await sharp({create:{width:840,height:714,channels:4,background:'#eeebf2'}}).composite([{input:title('Prior hair pair / R09 AI',420),left:0,top:0},{input:title('Same selection / R10 AI',420),left:420,top:0},{input:hairImages[0],left:0,top:36},{input:hairImages[1],left:420,top:36}]).png().toFile(path.join(out,'prior-hair-pair-before-after.png'));
for(const id of ['1002062-482','1012245-482','1018139-421','1015358-421','1001072-442','1014731-482','1026875-482','1018252-421']){
 const frozenNative={'1002062-482':'front-hair/n7.svg','1012245-482':'front-hair/n10.svg','1015358-421':'bottom/n2.svg'};
 const raw=frozenNative[id]?path.join(root,'ai-workspace/runtime/review-rounds/round-69/assets/native',frozenNative[id]):path.resolve(root,'../../qq-show-fashion/fashion/extracted',id+'.swf/frames/1.svg');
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
hairCells.push({input:title('R10 / unequal outer long bundles',400),left:800,top:0},{input:await sharp(path.join(art,'parts/back-hair.svg'),{density:648}).extract({left:22*9,top:77*9,width:36*9,height:61*9}).png().toBuffer(),left:808,top:36});
await sharp({create:{width:1200,height:640,channels:4,background:'#eeebf2'}}).composite(hairCells).png().toFile(path.join(out,'native-hair-study.png'));
const clothCells=[];
for(const [i,id] of ['1018139-421','1018252-421'].entries()){
 const s=proof.nativeStudies.find(x=>x.id===id),crop=i===0?[40,94,70,40,5]:[35,91,75,84,5],k=crop[4];
 const zoom=await sharp(path.resolve(root,s.file),{density:72*k}).extract({left:crop[0]*k,top:crop[1]*k,width:crop[2]*k,height:crop[3]*k}).png().toBuffer();
 clothCells.push({input:title(id+' / native force lines',400),left:i*400,top:0},{input:zoom,left:i*400+25,top:36});
}
clothCells.push({input:title('R10 / curved returns and sewn fans',400),left:800,top:0},{input:await sharp(path.join(art,'character.svg'),{density:360}).extract({left:18*5,top:104*5,width:76*5,height:84*5}).png().toBuffer(),left:810,top:36});
await sharp({create:{width:1200,height:470,channels:4,background:'#eeebf2'}}).composite(clothCells).png().toFile(path.join(out,'native-cloth-study.png'));
// Exact source study records retain physical source/path/subpath provenance.
proof.localShapeStudies=[];
for(const id of ['hair-brown-long-return','hair-curl-s-return','cloth-ruffle-return-plane']){
 const dir=path.join(root,'ai-workspace/workspace/research/native-material-units/units',id);
 const meta=JSON.parse(await fs.readFile(path.join(dir,'metadata.json'),'utf8'));
 proof.localShapeStudies.push({id,source:meta.source,observation:meta.observation,limit:meta.limit,geometryNewlyCopied:false,sourceProof:rel(path.join(dir,'source-proof.png')),sourceProofSha256:sha(await fs.readFile(path.join(dir,'source-proof.png')))});
 await fs.copyFile(path.join(dir,'source-proof.png'),path.join(out,'native',id+'-source-proof.png'));
}
const bodyRef=path.resolve(root,'../../ai-reference/deepseek/body-standard.png');
const nativeBody=path.join(root,'ai-workspace/runtime/review-rounds/round-69/assets/native/body/n1.svg');
proof.bodyStudy={sameEditionBlocks:{file:rel(bodyRef),sha256:sha(await fs.readFile(bodyRef))},native:{file:rel(nativeBody),sha256:sha(await fs.readFile(nativeBody)),sourceIds:['1000018-406','1000016-436','1000017-448']},scope:'Actually viewed same-edition foot-block/puppet and native heel/sole/forefoot. New clipped bare-foot and short waist paint; original contours/heights and original garment sewing-pattern paint remain.'};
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
proof.hairEnvelopeDiagnostic={scale:6,newSolid,lostSolid,scope:'Alpha threshold diagnostic only; no visual acceptance. New paint is constrained by original source alpha.'};
const bodyCells=[{input:title('Same-edition geometric foot / puppet',420),left:0,top:0},{input:await sharp(bodyRef).extract({left:290,top:795,width:190,height:215}).png().toBuffer(),left:10,top:36},{input:await sharp(bodyRef).extract({left:1050,top:810,width:190,height:200}).png().toBuffer(),left:215,top:36},{input:title('Native-body-1 / heel and sole',420),left:420,top:0},{input:await sharp(nativeBody,{density:504}).extract({left:40*7,top:190*7,width:58*7,height:35*7}).png().toBuffer(),left:425,top:36},{input:title('R10 / unchanged foot envelopes',420),left:840,top:0},{input:await sharp(path.join(art,'mannequin.svg'),{density:720}).extract({left:50*10,top:194*10,width:29*10,height:29*10}).png().toBuffer(),left:890,top:36}];
await sharp({create:{width:1260,height:340,channels:4,background:'#eeebf2'}}).composite(bodyCells).png().toFile(path.join(out,'native-body-study.png'));
for(const file of ['deepseek.mjs','deepseek-anatomy.mjs','deepseek-standard-stance.mjs','deepseek-native-hair.mjs','deepseek-apron-volume.mjs','deepseek-drape.mjs','deepseek-round10-evidence.mjs'])proof.sourceHashes[file]=sha(await fs.readFile(new URL(file,import.meta.url)));
proof.artifactHashes={};for(const file of ['character.svg','mannequin.svg'])proof.artifactHashes[file]=sha(await fs.readFile(path.join(art,file)));
proof.ornamentAttachment={reference:'ai-reference/deepseek/standard.jpg',referenceSha256:'73264faff3511347b1b9668d5d937cbb3f2402f8bb03cc158fc8a81bfc2d077c',scope:'Fashion-scale interpretation of visible gold wave/leaf stitching, not a claim to reproduce all source ornaments.',stemParameters:{left:[.3,.6],right:[.5]},fanLocalBase:[0,2.4],placements:[[33.593,187.876,-18],[41.817,191.548,10],[95.456,195.296,14]],attachment:'Fan bases meet the existing curved stems. Fans and stems share the navy skirt clip and the same waist/hem transform.'};
proof.unresolved=['Bare shoulders and the original upper chest remain unchanged; body/face still await independent review, including eyelash/eye-shape critique.','Three long-fall regions now have narrower unequal rooted planes; full source left-spread silhouette and other broad rear masses remain simplified.','Apron folds/edge spacing and front-panel short returns were redrawn; complete reference gold motif/ornament coverage remains simplified.','New heel/forefoot/waist planes preserve contours but independent judgement of volume/contact is pending; no art score authored.'];
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(proof,null,2)+'\n');
const manifest=JSON.parse(await fs.readFile(path.join(art,'compatibility/manifest.json'),'utf8'));
const handoff={round:'R10',role:'deepseek',state:'stable-author-candidate-awaiting-independent-review',sourceFiles:proof.sourceHashes,standardFiles:proof.changes,standardSvg:rel(path.join(out,'svg-before-after/standard-R10.svg')),artifactHashes:proof.artifactHashes,protectedComponents:proof.preservedComponents,compatibility:{structuralValidation:manifest.structuralValidation,changed:proof.compatibility.changed.length,unchanged:proof.compatibility.unchanged.length},priorCases:proof.regressions.map(c=>({id:c.caseId,changedSlots:c.layers.filter(l=>!l.unchanged).map(l=>l.slot)})),nativeStudies:proof.nativeStudies,unresolved:proof.unresolved,scope:'Role generators/art/proof only; no score, sampling, catalog, shared runtime or other actors written.'};
handoff.bodyStudy=proof.bodyStudy;handoff.localShapeStudies=proof.localShapeStudies;handoff.preservedBodyContours=proof.preservedBodyContours;handoff.hairEnvelopeDiagnostic=proof.hairEnvelopeDiagnostic;
handoff.validation={standardBuild:'node tools/remake/build.mjs deepseek completed',compatibleBuild:'node tools/remake/characters/deepseek-compatibility.mjs completed all 12 target poses',syntax:'node --check completed for 6 changed author modules and this proof script',visualScope:'Normal standard, bare feet/waist, rear hair, cotton/blue-panel crops; exact R09 fixed cases and older hair-pair diagnostic rendered for visual recheck. No new sample or score.',independentArtApproval:false};
handoff.actualChanges=[{layers:['anatomy-parts/front-leg.svg','anatomy-parts/rear-leg.svg'],region:'standard bare feet y200..219',change:'Short heel-pad and forefoot/sole planes, curved unequal toe roots; same envelopes/heights, socks and Mary Janes unchanged.'},{layers:['anatomy-parts/torso.svg'],region:'bare waist y92..105',change:'Unequal short side turns; prior torso paint supplied separately to the garment sewing pattern, preserving top SVG.'},{layers:['parts/back-hair.svg'],region:'left-middle, reflected outer-wave, right-long fall',change:'New unequal rooted dark/bright fibre bundles and broken light threads; original native alpha and rigid transforms constrain all paint.'},{layers:['parts/bottom.svg'],region:'apron centre y141..169, apron edge, separate blue front panel y183..202',change:'Short overlapping cotton returns, independently sized/spaced gathered edging, matte short front-panel hem turns. Exact lining and hand/grip components retained.'}];
await fs.writeFile(path.join(out,'handoff.json'),JSON.stringify(handoff,null,2)+'\n');
console.log(JSON.stringify({changed:proof.changes.map(x=>x.file),unchanged:proof.unchanged.map(x=>x.file),compatibleChanged:proof.compatibility.changed.length,compatibleUnchanged:proof.compatibility.unchanged.length,protected:proof.preservedComponents,hashes:proof.artifactHashes,out:rel(out)}));

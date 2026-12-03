// R09 author comparison to frozen R08. No sampling, scores, catalog or old writes.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,namespace,wrap} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const art=path.join(root,'ai-workspace/workspace/deepseek');
const before=path.join(root,'ai-workspace/runtime/review-rounds/round-68/assets/ai/deepseek/v-8918632a9944eae8');
const out=path.join(art,'r09-author-proof');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const rel=f=>path.relative(root,f).split(path.sep).join('/');
const title=(s,w)=>Buffer.from(`<svg width="${w}" height="32"><text x="10" y="22" font-family="Arial" font-size="14" fill="#413c4f">${s}</text></svg>`);
await fs.mkdir(path.join(out,'native'),{recursive:true});
const proof={round:'R09',author:'fashion_deepseek',scope:'Released author candidate; no formal sampling or scores.',before:rel(before),current:rel(art),changes:[],unchanged:[],compatibility:{changed:[],unchanged:[]},preservedComponents:[],nativeStudies:[],regressions:[],sourceHashes:{}};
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
 await sharp({create:{width:w*2,height:h+36,channels:4,background:'#eeebf2'}}).composite([{input:title('R08 / frozen before',w),left:0,top:0},{input:title('R09 / author candidate',w),left:w,top:0},{input:images[0],left:0,top:36},{input:images[1],left:w,top:36}]).png().toFile(path.join(out,name+'.png'));
}
await pair('standard-before-after','character.svg');
await pair('rear-curls-before-after','parts/back-hair.svg',[8,84,36,61],9);
await pair('apron-returns-before-after','character.svg',[42,114,52,67],7);
await pair('grasp-load-before-after','character.svg',[18,111,40,82],6);
await pair('sewn-gold-before-after','character.svg',[24,177,27,23],10);
await fs.mkdir(path.join(out,'svg-before-after'),{recursive:true});
for(const [name,file] of [['standard','character.svg'],['back-hair','parts/back-hair.svg'],['bottom','parts/bottom.svg']]){
 await fs.copyFile(path.join(before,file),path.join(out,'svg-before-after',name+'-R08.svg'));
 await fs.copyFile(path.join(art,file),path.join(out,'svg-before-after',name+'-R09.svg'));
}
const ledger=JSON.parse(await fs.readFile(path.join(root,'results/R08/deepseek/browser/evidence.json'),'utf8'));
for(const [n,c] of ledger.cases.entries()){
 const images=[],entry={caseId:c.caseId,selection:c.mixed,layers:[]};
 for(const current of [false,true]){
  const layers=[];for(const [i,l] of c.mixedLayers.entries()){
   const frozen=path.join(root,'ai-workspace/runtime',l.path.slice(1));
   const file=current&&l.source==='ai'?path.join(art,'compatibility',l.pose,'parts',l.slot+'.svg'):frozen;
   const b=await fs.readFile(file);layers.push(`<g${l.transform?` transform="${l.transform}"`:''}>${namespace(strip(b.toString()),'ds-r09-'+n+'-'+i)}</g>`);
   if(current)entry.layers.push({slot:l.slot,file:rel(file),sha256:sha(b),frozenSha256:l.sha256,unchanged:sha(b)===l.sha256});
  }
  const svg=wrap(layers.join(''));await fs.writeFile(path.join(out,`fixed-M${n+1}-${current?'current':'r07'}.svg`),svg);
  images.push(await sharp(Buffer.from(svg),{density:216}).png().toBuffer());
 }
 proof.regressions.push(entry);
 await sharp({create:{width:840,height:714,channels:4,background:'#eeebf2'}}).composite([{input:title(`R08 fixed M${n+1}`,420),left:0,top:0},{input:title(`R09 same selection M${n+1}`,420),left:420,top:0},{input:images[0],left:0,top:36},{input:images[1],left:420,top:36}]).png().toFile(path.join(out,`fixed-M${n+1}-before-after.png`));
}
// An older fixed hair-pair context exposes the low curl. Reuse that selection
// with frozen R08 AI pieces versus current R09, rather than changing any sample.
const oldHairLedger=JSON.parse(await fs.readFile(path.join(root,'results/R07/deepseek/browser/evidence.json'),'utf8'));
const hairCase=oldHairLedger.cases.find(c=>c.caseId==='deepseek--r67--pair-back-hair_front-hair--n4');
const hairImages=[];proof.hairDiagnostic={originalCase:hairCase.caseId,selection:hairCase.mixed,beforeAI:'Frozen R08',currentAI:'R09',layers:[],scope:'Historical diagnostic only, not new formal sampling.'};
for(const current of [false,true]){
 const layers=[];
 for(const [i,l] of hairCase.mixedLayers.entries()){
  const file=l.source==='ai'?path.join(current?art:before,'compatibility',l.pose,'parts',l.slot+'.svg'):path.join(root,'ai-workspace/runtime',l.path.slice(1));
  const b=await fs.readFile(file);layers.push(`<g${l.transform?` transform="${l.transform}"`:''}>${namespace(strip(b.toString()),'ds-r09-hair-diagnostic-'+i)}</g>`);
  if(current)proof.hairDiagnostic.layers.push({slot:l.slot,file:rel(file),sha256:sha(b)});
 }
 const svg=wrap(layers.join(''));await fs.writeFile(path.join(out,current?'prior-hair-pair-R09.svg':'prior-hair-pair-R08.svg'),svg);
 hairImages.push(await sharp(Buffer.from(svg),{density:216}).png().toBuffer());
}
await sharp({create:{width:840,height:714,channels:4,background:'#eeebf2'}}).composite([{input:title('Prior hair pair / R08 AI',420),left:0,top:0},{input:title('Same selection / R09 AI',420),left:420,top:0},{input:hairImages[0],left:0,top:36},{input:hairImages[1],left:420,top:36}]).png().toFile(path.join(out,'prior-hair-pair-before-after.png'));
for(const id of ['1002062-482','1012245-482','1018139-421','1015358-421','1001072-442']){
 const frozenNative={'1002062-482':'front-hair/n7.svg','1012245-482':'front-hair/n10.svg','1015358-421':'bottom/n2.svg'};
 const raw=frozenNative[id]?path.join(root,'ai-workspace/runtime/review-rounds/round-68/assets/native',frozenNative[id]):path.resolve(root,'../../qq-show-fashion/fashion/extracted',id+'.swf/frames/1.svg');
 const study=path.join(root,'ai-workspace/workspace/research/native-material-units/sources',id,'original-frame.svg');
 const file=await fs.access(raw).then(()=>raw,()=>study),bytes=await fs.readFile(file);
 const png=path.join(out,'native',id+'.png');await sharp(bytes,{density:216}).png().toFile(png);
 proof.nativeStudies.push({id,file:rel(file),sha256:sha(bytes),preview:rel(png),use:'Actually viewed original frame/local proof; guides new own strands/pressure folds. No new donor geometry copied.'});
}
const hairCells=[];
for(const [i,id] of ['1002062-482','1012245-482'].entries()){
 const s=proof.nativeStudies.find(x=>x.id===id),zoom=await sharp(path.resolve(root,s.file),{density:432}).extract({left:42*6,top:8*6,width:56*6,height:99*6}).png().toBuffer();
 hairCells.push({input:title(id+' / native',400),left:i*400,top:0},{input:zoom,left:i*400+30,top:36});
}
hairCells.push({input:title('R09 / split rear curl roots',400),left:800,top:0},{input:await sharp(path.join(art,'parts/back-hair.svg'),{density:648}).extract({left:8*9,top:84*9,width:36*9,height:61*9}).png().toBuffer(),left:808,top:36});
await sharp({create:{width:1200,height:640,channels:4,background:'#eeebf2'}}).composite(hairCells).png().toFile(path.join(out,'native-hair-study.png'));
const clothCells=[];
for(const [i,id] of ['1018139-421','1015358-421'].entries()){
 const s=proof.nativeStudies.find(x=>x.id===id),crop=i===0?[40,94,70,40,5]:[35,91,75,66,5],k=crop[4];
 const zoom=await sharp(path.resolve(root,s.file),{density:72*k}).extract({left:crop[0]*k,top:crop[1]*k,width:crop[2]*k,height:crop[3]*k}).png().toBuffer();
 clothCells.push({input:title(id+' / native force lines',400),left:i*400,top:0},{input:zoom,left:i*400+25,top:36});
}
clothCells.push({input:title('R09 / curved returns and sewn fans',400),left:800,top:0},{input:await sharp(path.join(art,'character.svg'),{density:360}).extract({left:18*5,top:104*5,width:76*5,height:84*5}).png().toBuffer(),left:810,top:36});
await sharp({create:{width:1200,height:470,channels:4,background:'#eeebf2'}}).composite(clothCells).png().toFile(path.join(out,'native-cloth-study.png'));
for(const file of ['deepseek.mjs','deepseek-native-hair.mjs','deepseek-apron-volume.mjs','deepseek-drape.mjs','deepseek-round9-evidence.mjs'])proof.sourceHashes[file]=sha(await fs.readFile(new URL(file,import.meta.url)));
proof.artifactHashes={};for(const file of ['character.svg','mannequin.svg'])proof.artifactHashes[file]=sha(await fs.readFile(path.join(art,file)));
proof.ornamentAttachment={reference:'ai-reference/deepseek/standard.jpg',referenceSha256:'73264faff3511347b1b9668d5d937cbb3f2402f8bb03cc158fc8a81bfc2d077c',scope:'Fashion-scale interpretation of visible gold wave/leaf stitching, not a claim to reproduce all source ornaments.',stemParameters:{left:[.3,.6],right:[.5]},fanLocalBase:[0,2.4],placements:[[33.593,187.876,-18],[41.817,191.548,10],[95.456,195.296,14]],attachment:'Fan bases meet the existing curved stems. Fans and stems share the navy skirt clip and the same waist/hem transform.'};
proof.unresolved=['Shoulder/upper-arm skin stripes, torso volume and heel/forefoot thickness were not redrawn in R09.','Two broad rear hooks now separate into narrower rooted locks; other rear masses and the full reference left spread still need refinement.','The new sewn gold fans retain their stem contact; the source gold motif set and tiny garment ornaments remain simplified.','Curved cotton returns and heavy-cloth short folds await independent review; no art scores or acceptance are authored.'];
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(proof,null,2)+'\n');
const manifest=JSON.parse(await fs.readFile(path.join(art,'compatibility/manifest.json'),'utf8'));
const handoff={round:'R09',role:'deepseek',state:'stable-author-candidate-awaiting-independent-review',sourceFiles:proof.sourceHashes,standardFiles:proof.changes,standardSvg:rel(path.join(out,'svg-before-after/standard-R09.svg')),artifactHashes:proof.artifactHashes,protectedComponents:proof.preservedComponents,compatibility:{structuralValidation:manifest.structuralValidation,changed:proof.compatibility.changed.length,unchanged:proof.compatibility.unchanged.length},priorCases:proof.regressions.map(c=>({id:c.caseId,changedSlots:c.layers.filter(l=>!l.unchanged).map(l=>l.slot)})),nativeStudies:proof.nativeStudies,unresolved:proof.unresolved,scope:'Role generators/art/proof only; no score, sampling, catalog, shared runtime or other actors written.'};
await fs.writeFile(path.join(out,'handoff.json'),JSON.stringify(handoff,null,2)+'\n');
console.log(JSON.stringify({changed:proof.changes.map(x=>x.file),unchanged:proof.unchanged.map(x=>x.file),compatibleChanged:proof.compatibility.changed.length,compatibleUnchanged:proof.compatibility.unchanged.length,protected:proof.preservedComponents,hashes:proof.artifactHashes,out:rel(out)}));

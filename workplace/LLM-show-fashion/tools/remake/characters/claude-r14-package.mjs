// Role-local author proof packaging. No score or formal sample selection.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const work=path.join(root,'ai-workspace/workspace/claude'),out=path.join(work,'r14-evidence');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const read=async f=>JSON.parse(await fs.readFile(f,'utf8'));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const before=await read(path.join(out,'before.json')),changes=await read(path.join(out,'changes.json'));
const manifest=await read(path.join(work,'compatibility/manifest.json'));
const sourceHashesMatched={};
for(const [file,hash] of Object.entries(manifest.codeHashes))sourceHashesMatched[file]=sha(await fs.readFile(new URL(file,import.meta.url)))===hash;
const standardAnalysisHashMatched=sha(await fs.readFile(path.join(work,'analysis.json')))===manifest.standardAnalysisSha256;
if(!standardAnalysisHashMatched||Object.values(sourceHashesMatched).some(v=>!v)||!manifest.validation.valid)throw Error('Build provenance drift');
const inherited=await read(path.join(work,'r13-evidence/before.json'));
for(const [file,hash] of Object.entries({...inherited.protectedHashes,...before.protectedHashes}))if(sha(await fs.readFile(path.join(root,file)))!==hash)throw Error('Earlier result/proof drift '+file);
for(const stage of ['before','after'])await sharp(path.join(out,stage,'F1.svg'),{density:72}).flatten({background:'#fff'}).png().toFile(path.join(out,stage,'F1-normal.png'));
const label=Buffer.from('<svg width="280" height="28"><text x="70" y="19" text-anchor="middle" font-family="Arial" font-size="12">R13 frozen</text><text x="210" y="19" text-anchor="middle" font-family="Arial" font-size="12">R14 draft</text></svg>');
await sharp({create:{width:280,height:254,channels:4,background:'#fff'}}).composite([{input:label,left:0,top:0},...['before','after'].map((stage,i)=>({input:path.join(out,stage,'F1-normal.png'),left:i*140,top:28}))]).png().toFile(path.join(out,'F1-normal-before-after.png'));
const pixelChanges={};
for(const file of ['F1-normal.png','F1-hair.png','F1-braid.png','F1-outer-lock.png','F1-lower-right-lock.png','F1-drape.png','F1-hem.png','M1-drape.png','M1-hem.png','M2-hair.png','M2-head-contact.png','B1-3x.png','B1-palm.png','M1-3x.png','M2-3x.png','M3-3x.png','P1-3x.png','P2-3x.png','P3-3x.png','M1-waist-hand.png','P2-attachments.png','M3-sleeve-wrist.png']){
 const a=await sharp(path.join(out,'before',file)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const b=await sharp(path.join(out,'after',file)).ensureAlpha().raw().toBuffer();
 if(a.data.length!==b.length)throw Error('Proof size mismatch');
 let count=0,maxChannelDelta=0;
 for(let i=0;i<b.length;i+=4){let different=false;for(let c=0;c<4;c++){const delta=Math.abs(b[i+c]-a.data[i+c]);different||=delta>0;maxChannelDelta=Math.max(maxChannelDelta,delta);}if(different)count++;}
 pixelChanges[file]={changedPixels:count,width:a.info.width,height:a.info.height,maxChannelDelta};
}
for(const file of ['F1-hair.png','F1-drape.png','F1-hem.png','M1-drape.png','M2-hair.png'])if(!pixelChanges[file].changedPixels)throw Error('Required local edit not visible '+file);
for(const file of ['B1-3x.png','B1-palm.png','M3-3x.png','P1-3x.png','P2-3x.png','P3-3x.png','M1-waist-hand.png','M2-head-contact.png','P2-attachments.png','M3-sleeve-wrist.png'])if(pixelChanges[file].changedPixels)throw Error('Accepted neighboring region changed '+file);
const fixedCaseLayerDifferences={};
for(const name of ['M1','M2','M3','P1','P2','P3'])fixedCaseLayerDifferences[name]=changes.assemblies[name].flatMap((e,i)=>e.sha256===before.assemblies[name][i].sha256?[]:[{slot:e.slot,beforeSha256:before.assemblies[name][i].sha256,afterSha256:e.sha256}]);
const hairBefore=(await fs.readFile(path.join(out,'before/claude-back-hair.mjs'),'utf8')).replace(/\r\n/g,'\n');
const hairAfter=(await fs.readFile(new URL('claude-back-hair.mjs',import.meta.url),'utf8')).replace(/\r\n/g,'\n');
const mainBefore=(await fs.readFile(path.join(out,'before/claude.mjs'),'utf8')).replace(/\r\n/g,'\n');
const mainAfter=(await fs.readFile(new URL('claude.mjs',import.meta.url),'utf8')).replace(/\r\n/g,'\n');
const geometryInvariants={};
for(const key of ['leftPart','rightPart','leftRoot','rightRoot']){
 const re=new RegExp('const '+key+'=([^;]+);');
 const a=hairBefore.match(re)?.[1],b=hairAfter.match(re)?.[1];
 geometryInvariants[key]={unchanged:!!a&&a===b,sha256:sha(b||'')};
}
const motherCalls=s=>s.match(/claudeNativeLongHairPart\('front-(?:left|right)-(?:upper|lower)'[^\n]+/g);
geometryInvariants.fourMotherCallsAndTransforms={unchanged:JSON.stringify(motherCalls(hairBefore))===JSON.stringify(motherCalls(hairAfter))};
const functionText=(s,name)=>{const start=s.indexOf('function '+name+'(');if(start<0)throw Error('Missing function '+name);const tail=s.slice(start+10),next=tail.search(/\n(?:export )?function /);return s.slice(start,next<0?s.length:start+10+next);};
for(const name of ['mixedHemLift','hangingHemY','standardHemY','leftSkirtTurn','rightSkirtTurn']){
 const a=functionText(mainBefore,name),b=functionText(mainAfter,name);
 geometryInvariants[name]={unchanged:a===b,sha256:sha(b)};
}
geometryInvariants.existingBraid={unchanged:functionText(hairBefore,'claudeFrontHairDetail')===functionText(hairAfter,'claudeFrontHairDetail')};
if(Object.values(geometryInvariants).some(v=>!v.unchanged))throw Error('Protected contour or seam changed');
const bounds=(await read(path.join(work,'analysis.json'))).bounds;
const validation={iteration:'R14',role:'claude',baseline:{round:73,displayRound:'R13',inputHash:before.inputHash,reportSha256:before.reportSha256,feedbackSha256:before.feedbackSha256,signedVerdict:'passed'},standardBuild:{command:'node tools/remake/build.mjs claude',exitCode:0,rendered:true,bounds},compatibilityBuild:{command:'node tools/remake/characters/claude-compatibility.mjs',exitCode:0,renderedTargets:Object.keys(manifest.poses).length,existingValidation:manifest.validation},sourceHashesMatched,standardAnalysisHashMatched,geometryInvariants,frozenSvgManifestInputsMatchedBeforeEdit:Object.keys(before.currentHashes).length,changedFiles:changes.changedFiles,allowedArtScope:changes.allowedArtScope,protectedUniqueFilesUnchanged:Object.keys({...inherited.protectedHashes,...before.protectedHashes}).length,currentProtectedFilesUnchanged:changes.protectedFileCount,inheritedProtectedFilesUnchanged:Object.keys(inherited.protectedHashes).length,signedBrowserBoardsReviewedAndHashesMatched:7,acceptedBodySourceUnchanged:changes.acceptedBodySourceUnchanged,acceptedNeighbors:changes.acceptedNeighbors,jointInvariants:changes.jointInvariants,all12BindingsUnchanged:changes.bindingsUnchanged,orangeApronSourceUnchanged:changes.orangeApronSourceUnchanged,pixelChanges,fixedCaseLayerDifferences,proofMethod:'Exact signed R13 frozen SVG layers versus same active R14 layers; author raster before/after, normal size, crops and independent face/features restore. Existing matching R13 browser PNGs reviewed. R14 formal browser evidence and score remain independent.',testsAddedOrRun:false};
await fs.writeFile(path.join(out,'validation.json'),JSON.stringify(validation,null,2)+'\n');
const handoff={role:'claude',iteration:'R14',status:'author-ready-awaiting-independent-review',baseline:validation.baseline,priorityFinding:'HUM-R08-06',additionalFinding:'CL-R13-01',changes:[{name:'Root-sharing shoulder-fall filaments',file:'claude-back-hair.mjs',function:'shoulderFallFilaments',proof:'M2-hair-before-after.png'},{name:'Hip-to-flower ivory release',file:'claude.mjs',function:'skirtDrapeLoad',proof:'F1-drape-before-after.png'},{name:'Curvature-responsive hem spacing',file:'claude.mjs',function:'irregularHem',proof:'M1-hem-before-after.png'}],protected:'R13 anatomy/body/hand/book, face/expression/crown/headwear, top and garment joints, boots, original hair mother geometry, orange soft lip and twelve native target bindings retained.',nativeSourcesVisuallyConfirmed:['1014731-482 shape0 p14.s0','1026875-482 shape0 p4.s8','1005072-482/402','1014947-482/402','1014731-482/402','1018252-421','1015358-421','1018139-421 shape0 p2.s4','1023350-421','1001072-442','1043303-421','1001004-476','1001634-476'],remaining:['Some upper/outer wide hair bands; original loose-lock and braid count','Original dense layered lace and normal-size readability of new returns','M3 sleeve light regularity and cloth value uniformity','CL-R13-02 palm belly thickness and chest/hip short transitions unchanged'],proof:'index.html',normalSize:'F1-normal-before-after.png',validation:'validation.json',details:'HANDOFF.md',formalSample:'Independently locked by judge; no author replacement sample or score'};
await fs.writeFile(path.join(out,'author-handoff.json'),JSON.stringify(handoff,null,2)+'\n');
let html=await fs.readFile(path.join(out,'index.html'),'utf8');
html=html.replace('<img width="140" src="after/F1.svg">','<img width="280" src="F1-normal-before-after.png">');
await fs.writeFile(path.join(out,'index.html'),html);
console.log(JSON.stringify({output:out,protectedFiles:validation.protectedUniqueFilesUnchanged,changedFiles:changes.changedFiles.length,formalCases:fixedCaseLayerDifferences,pixelChanges}));

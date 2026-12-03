// Review artifact generator only. It never reads AI image pixels or scores art.
// Run once AFTER the previous round has 13 complete independently signed reports.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash, randomBytes} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root='D:/LLM-show';
const base=path.join(root,'workplace/LLM-show-classic');
const round=process.argv[2];
if(!/^R(?:0[8-9]|1[0-5])$/.test(round||''))throw Error('Expected R08–R15');
const previous=`R${String(Number(round.slice(1))-1).padStart(2,'0')}`;
const previousPath=path.join(base,'results',previous,'formal-sampling.json');
const destination=path.join(base,'results',round,'formal-sampling.json');
const journal=path.join(base,'results',round,'sampling-draw.json');
try {await fs.access(destination);throw Error('Round already frozen; never redraw');} catch(e) {if(e.code!=='ENOENT')throw e;}
try {await fs.access(journal);throw Error('Seed already drawn; recover this draw, never generate another');} catch(e) {if(e.code!=='ENOENT')throw e;}
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const read=async p=>JSON.parse(await fs.readFile(p,'utf8'));
const hash=async p=>digest(await fs.readFile(p));
const prior=await read(previousPath);
const previousDir=path.join(base,'results',previous);
const versionPath=path.join(previousDir,'version.json');
const version=await read(versionPath);
const previousPlanHash=await hash(previousPath);
if(version.name!==previous||version.complete!==true||version.required!==13||version.authorCount!==13||version.reviewedCount!==13||version.fullyScoredCount!==13)throw Error('Previous version manifest is not a completed 13-role round');
if(version.seed!==prior.seed||version.poolHash!==prior.poolHash||version.planSha256!==previousPlanHash)throw Error('Previous version manifest does not match its frozen sampling plan');
if(prior.characters.length!==13||new Set(prior.characters).size!==13||version.characters.length!==13||new Set(version.characters.map(x=>x.id)).size!==13||!prior.characters.every(role=>version.characters.some(x=>x.id===role)))throw Error('Previous version role coverage mismatch');
const nativePath=path.join(base,'results/R10/_review-base/assets-classic/native-review.json');
const native=await read(nativePath);
if(native.poolHash!==prior.poolHash)throw Error('Native pool changed: independently audit pool before drawing');
const gate=[];
for(const role of prior.characters){
 const item=version.characters.find(x=>x.id===role);
 if(item.fullyScored!==true||typeof item.rating!=='string'||!/^[a-f0-9]{64}$/.test(item.ratingSha256||''))throw Error(`${role}: completed version lacks a signed rating path/SHA`);
 // The completed manifest selects the final signed file, including complete-review.json.
 const p=path.resolve(previousDir,item.rating);
 const ratingDir=path.join(previousDir,role,'rating');
 if(path.dirname(p)!==ratingDir)throw Error(`${role}: rating path is outside the role rating directory`);
 const reportHash=await hash(p);
 if(reportHash!==item.ratingSha256)throw Error(`${role}: signed rating SHA drifted after version completion`);
 const frozenPath=path.resolve(previousDir,item.frozen);
 if(frozenPath!==path.join(previousDir,role,'frozen.json'))throw Error(`${role}: wrong frozen manifest path`);
 const report=await read(p);const frozen=await read(frozenPath);
 if(report.round!==previous||report.character!==role||report.reviewer!=='/root/judge')throw Error(`${role}: wrong review identity`);
 if(report.seed!==prior.seed||report.planSha256!==previousPlanHash)throw Error(`${role}: wrong previous plan`);
 if(report.freeze.completeHash!==frozen.completeHash||report.freeze.bodyHash!==frozen.bodyHash||item.completeHash!==frozen.completeHash||item.bodyHash!==frozen.bodyHash)throw Error(`${role}: version mismatch`);
 const scored=(section,count)=>Number.isFinite(section?.finalScore)&&section.status==='reviewed'&&section.subitems?.length===count&&section.subitems.every(s=>s.status==='reviewed'&&Number.isFinite(s.score)&&Number.isFinite(s.deduction)&&typeof s.visibleBasis==='string'&&s.visibleBasis.length>0);
 if(report.fusion.length!==4||!['M1','M2','M3','F1'].every(id=>report.fusion.some(x=>x.id===id))||!report.fusion.every(x=>scored(x,6)))throw Error(`${role}: fusion incomplete`);
 if(!scored(report.reference,6)||!scored(report.body,5)||(report.decision.pendingItems||[]).length||!Array.isArray(report.feedback)||!report.feedback.length)throw Error(`${role}: required detailed scores or feedback pending`);
 if(item.status!==report.decision.status||item.fusionMinimum!==Math.min(...report.fusion.map(x=>x.finalScore))||item.referenceScore!==report.reference.finalScore||item.bodyScore!==report.body.finalScore)throw Error(`${role}: completed version decision differs from signed report`);
 // Bound wording corrections travel with the unchanged issued report.
 const supplementPath=path.join(ratingDir,'wording-supplement.json');
 let wordingSupplement=null;
 try {
  const supplement=await read(supplementPath);
  if(supplement.round!==previous||supplement.character!==role||supplement.reviewer!=='/root/judge'||supplement.report?.sha256!==reportHash||supplement.scoreChange!==false||supplement.feedbackChange!==false||supplement.status!=='signed-wording-correction')throw Error(`${role}: wording supplement does not bind the issued report`);
  wordingSupplement={file:path.relative(base,supplementPath).replaceAll('\\','/'),sha256:await hash(supplementPath)};
 }catch(e){if(e.code!=='ENOENT')throw e;}
 gate.push({character:role,file:path.relative(base,p).replaceAll('\\','/'),sha256:reportHash,status:report.decision.status,...(wordingSupplement?{wordingSupplement}:{})});
}
if(gate.length!==13)throw Error('Expected 13 complete reports');
const samplerSource=await fs.readFile(fileURLToPath(import.meta.url));
const samplerHash=digest(samplerSource);
const samplerArchive=path.join(base,'results',round,'sampling-source.mjs');
await fs.mkdir(path.dirname(destination),{recursive:true});
try{await fs.writeFile(samplerArchive,samplerSource,{flag:'wx'});}catch(e){if(e.code!=='EEXIST')throw e;if(await hash(samplerArchive)!==samplerHash)throw Error('Different sampler source already archived for this round');}
// This is the only random seed generation in this execution, after the gate.
const seed=`classic-${round}-${randomBytes(12).toString('hex')}`;
await fs.mkdir(path.dirname(destination),{recursive:true});
await fs.writeFile(journal,JSON.stringify({round,seed,createdAt:new Date().toISOString(),poolHash:native.poolHash,policy:'Only seed draw. If derivation fails preserve this journal and recover the same seed; no retry or redraw.'},null,2)+'\n',{flag:'wx'});
const seedDigest=value=>{let h=2166136261;for(let i=0;i<value.length;i++)h=Math.imul(h^value.charCodeAt(i),16777619)>>>0;return h>>>0;};
function random(key){let state=seedDigest(key);return()=>{state=(state+0x6d2b79f5)>>>0;let v=state;v=Math.imul(v^v>>>15,v|1);v^=v+Math.imul(v^v>>>7,v|61);return((v^v>>>14)>>>0)/4294967296;};}
function shuffle(values,key){const a=[...values],r=random(key);for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const slotIds=Object.keys(prior.nativeCases[0].nativeSelection);
const slotOrders=Object.fromEntries(slotIds.map(slot=>[slot,shuffle(native.items.filter(x=>x.slot===slot).map(x=>x.id),`${seed}|${slot}|${native.poolHash}|native-draw-v1`)]));
const lower=shuffle(native.partitions,`${seed}|coupled-lower|${native.poolHash}|native-draw-v2`);
const topOrder=shuffle(native.items.filter(x=>x.slot==='top').map(x=>x.id),`${seed}|complete-torso|${native.poolHash}|native-draw-v1`);
const eligible=native.completenessPolicy.rows.filter(x=>x.eligible),tops=[];
function assign(i){if(i===3)return true;for(const top of topOrder){if(!tops.includes(top)&&eligible.some(x=>x.top===top&&x.bottom===lower[i].bottom)){tops.push(top);if(assign(i+1))return true;tops.pop();}}return false;}
if(!assign(0))throw Error('No complete torso assignment; preserve failed draw, do not retry seed');
const nativeCases=Array.from({length:3},(_,i)=>({id:`N${i+1}`,fixtureIndex:i,nativeSelection:Object.fromEntries(slotIds.map(slot=>[slot,slot==='bottom'?lower[i].bottom:slot==='legs'?lower[i].legs:slot==='top'?tops[i]:slotOrders[slot][i]]))}));
const pools=prior.slotCombinationPool;
const singles=shuffle(pools.singles,`${seed}|formal-single-v1`);
const multis=shuffle(pools.multis,`${seed}|formal-multi-v1`);
const key=x=>x.join(',');const used=new Set([key(singles[0]),key(multis[0])]);
const third=shuffle([...pools.singles,...pools.multis].filter(x=>!used.has(key(x))),`${seed}|formal-third-v1`)[0];
const mixCases=[singles[0],multis[0],third].map((aiSlots,i)=>({id:`M${i+1}`,pairedNative:`N${i+1}`,fixtureIndex:i,aiSlots}));
const plan={schema:prior.schema,round,ruleVersion:prior.ruleVersion,createdAt:new Date().toISOString(),judge:'/root/judge',modelEvidence:prior.modelEvidence,frozenBeforeCurrentRoundAiViewing:true,characters:prior.characters,seed,arrangement:0,poolHash:native.poolHash,nativeReviewSha256:await hash(nativePath),preAuthoringRuntimeManifestSha256:await hash(path.join(base,'ai-workspace/runtime/assets-classic/manifest.json')),assemblerSha256:await hash(path.join(root,'workplace/frontend/classic/src/classic-layers.mjs')),samplingSourceSha256:await hash(path.join(root,'workplace/frontend/classic/src/ClassicReview.jsx')),commonApplicableSlots:prior.commonApplicableSlots,slotCandidateOrder:prior.slotCandidateOrder,slotCombinationPool:pools,nativeCases,mixCases,fullCase:prior.fullCase,candidateOrders:{slotOrders,lowerOrder:lower.map(x=>({bottom:x.bottom,legs:x.legs,sourceKey:x.sourceKey})),topOrder},combinationOrders:{singles,multis,thirdCandidateOrder:shuffle([...pools.singles,...pools.multis].filter(x=>!used.has(key(x))),`${seed}|formal-third-v1`)},fallbackPolicy:prior.fallbackPolicy,evidenceRequirements:prior.evidenceRequirements,scores:null,status:'sampling-frozen-before-AI-viewing',priorRoundCompleteGate:{round:previous,versionManifest:{file:path.relative(base,versionPath).replaceAll('\\','/'),sha256:await hash(versionPath)},reports:gate,authorAcknowledgement:'Coordinator must deliver full preceding role report and record ACK before drawing; freezing a plan does not substitute for that ACK.'},regressionEvidence:{fromRound:previous,seed:prior.seed,required:'Replay each author\'s actual previous failed case(s) separately from the new formal M1–M3. Preserve current round fixed selections for all characters. Old M3 support-skin duplication and relevant M1 leg continuity are mandatory regressions for affected roles.'},sampler:{source:path.relative(base,samplerArchive).replaceAll('\\','/'),sha256:samplerHash,nativeAlgorithm:'FNV-1a + Mulberry32/Fisher-Yates, same native-draw tags as ClassicReview.jsx; coupled lower + complete torso constraint',slotAlgorithm:'frozen qualified pools; one shuffled single, one shuffled multi, third from remaining union; deterministic tags persisted in source'}};
await fs.mkdir(path.dirname(destination),{recursive:true});
await fs.writeFile(destination,JSON.stringify(plan,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({round,seed,sha256:await hash(destination),nativeCases,mixCases},null,2));

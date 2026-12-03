// Evidence bookkeeping only. Visual scores remain independent human/agent judgements.
import fs from 'node:fs/promises';
import path from 'node:path';
import {bodyAnatomicalGate} from '../../frontend/classic/src/classic-body-audit.mjs';
import {referenceAuditMatches} from '../../frontend/classic/src/classic-reference-audit.mjs';

const presets={
  head2:['hair','face'],
  body3:['top','bottom','legs'],
  figure5:['hair','face','top','bottom','legs'],
  nearFull8:['hair','face','headwear','top','bottom','legs','back','prop'],
  scene3:['background','aura','effect'],
  accessories3:['headwear','back','prop'],
  upper2:['hair','top'],
  skirt3:['top','bottom','headwear'],
  stride2:['legs','prop'],
};
const sameSet=(a,b)=>JSON.stringify([...a].sort())===JSON.stringify([...b].sort());
const hasScore=value=>Number.isFinite(value?.score);
const statusOf=(errors,failed)=>failed?'revision-required':errors.length?'pending':'passed';
const evidencePath=(root,file)=>path.resolve(root,file.replace(/^previews\//,'ai-workspace/previews/'));
const sampleId=value=>String(value.sampleId??value.id??value.sample).padStart(2,'0');

export async function classicAcceptanceStatus({root,manifest,nativeReview,character,record}){
  const applied=manifest.remake?.characters?.find(row=>row.id===character.id);
  const itemFor=slot=>manifest.items.find(item=>item.id===character.preset[slot]);
  const available=slot=>{const item=itemFor(slot);return item&&item.availability!==false&&item.availability!=='not-applicable';};
  const hashFor=slot=>{const item=itemFor(slot);return item?.reviewFamilyHash||item?.poseVariants?.[character.id]?.artworkHash||item?.artworkHash;};
  const errors=[];
  async function evidenceFor(entry,mode){
    const details=entry.evidence||{};
    const source=details.reactEvidence||(mode==='body'?details.reactBodySnapshot:details.reactFullSnapshot)||details.snapshot;
    const screenshot=details.reactScreenshot||(mode==='body'?details.reactBodyImage:details.reactFullImage)||details.screenshot;
    if(typeof source!=='string'||typeof screenshot!=='string')return {errors:['React evidence and screenshot paths are required.']};
    try{
      const imagePath=evidencePath(root,screenshot);
      if(screenshot.includes('invalid-uid-crop')||(await fs.stat(imagePath)).size===0)throw new Error('Invalid screenshot.');
      const evidence=JSON.parse(await fs.readFile(evidencePath(root,source),'utf8'));
      const issues=[];
      if(evidence.character!==character.id||evidence.mode!==mode)issues.push('Evidence character or rendered mode does not match.');
      if(evidence.runtimeArchive)issues.push('Historical archive replay is supplementary evidence, not current live-version acceptance.');
      if(!evidence.artworkApplied||!evidence.capture||evidence.capture.failedImages?.length!==0)issues.push('A successful actual React capture is required.');
      return {evidence,errors:issues};
    }catch(error){return {errors:[`Evidence is unavailable: ${error.message}`]};}
  }

  const bodyReviews=record.body.reviews.filter(row=>row.reviewedBodyHash===applied?.bodyHash&&row.bodyCorpusHash===nativeReview.bodyCorpus?.hash);
  const bodyErrors=[];
  let bodyFailed=false;
  const bodyDetails=[];
  const requiredIds=nativeReview.bodyCorpus?.samples?.map(sample=>sample.id)||[];
  if(requiredIds.length!==20||!nativeReview.bodyCorpus?.ready)bodyErrors.push('The complete twenty-sample native corpus is not ready.');
  if(!bodyReviews.length)bodyErrors.push('No review of the currently frozen body and corpus.');
  for(const entry of bodyReviews){
    const result=await evidenceFor(entry,'body');
    const issues=[...result.errors];
    const evidence=result.evidence;
    const rows=Array.isArray(entry.perSampleScores)?entry.perSampleScores:[];
    const scores=requiredIds.map(id=>rows.find(row=>sampleId(row)===id));
    if(!hasScore(entry)||!hasScore(entry.defaultComparison)||scores.some(row=>!hasScore(row)))issues.push('Default and all twenty individual judgements are required.');
    if(!evidence?.bodyReady||evidence.bodyHash!==applied.bodyHash||evidence.bodyCopyHash!==applied.bodyHash)issues.push('The captured body is not the current frozen body.');
    if(evidence?.seed!==entry.seed||evidence?.bodyCorpus?.corpusSignature!==entry.corpusSignature||evidence?.bodyCorpus?.bodyCorpusHash!==nativeReview.bodyCorpus?.hash)issues.push('Body seed, corpus signature or corpus hash does not match.');
    if(evidence?.bodyCorpus?.selectionMode!=='all'||!sameSet(evidence.bodyCorpus.selectedIds||[],requiredIds))issues.push('Final body evidence must actually render all twenty samples.');
    const failed=[entry,entry.defaultComparison,...scores].some(row=>hasScore(row)&&row.score<98);
    bodyFailed||=failed;
    bodyErrors.push(...issues);
    bodyDetails.push({sourceReport:entry.sourceReport,seed:entry.seed,score:entry.score,defaultScore:entry.defaultComparison?.score,minimumSampleScore:scores.every(hasScore)?Math.min(...scores.map(row=>row.score)):null,errors:issues});
  }

  const multi={};
  for(const [key,requested]of Object.entries(presets)){
    const slots=requested.filter(available);
    const expected=Object.fromEntries(slots.map(slot=>[slot,hashFor(slot)]));
    const reviews=(record.hybrid[key]?.reviews||[]).filter(row=>row.poolHash===nativeReview.poolHash&&sameSet(row.selectedAiSlots||[],slots)&&sameSet(Object.keys(row.reviewedPartHashes||{}),slots)&&slots.every(slot=>expected[slot]&&row.reviewedPartHashes[slot]===expected[slot]));
    const issues=[];
    let failed=false;
    const details=[];
    if(!reviews.length)issues.push('No current-pool review of this complete AI part set.');
    for(const entry of reviews){
      const result=await evidenceFor(entry,'component');
      const local=[...result.errors];
      const evidence=result.evidence;
      if(!evidence||evidence.hybridKey!==key||evidence.poolHash!==nativeReview.poolHash||evidence.seed!==entry.seed||evidence.contextSignature!==entry.contextSignature) local.push('The rendered multi-part group, pool, seed or context signature does not match.');
      if(!sameSet(evidence?.selectedAiSlots||[],slots)||slots.some(slot=>evidence?.reviewedPartHashes?.[slot]!==expected[slot]))local.push('Captured AI slots or complete family hashes do not match.');
      if(evidence?.excludedSlots?.length)local.push('Supplementary hidden-layer captures cannot replace the complete native mix.');
      const cases=evidence?.cases||[];
      const rows=Array.isArray(entry.contextScores)?entry.contextScores:[];
      const scores=cases.map(value=>rows.find(row=>row.caseId===value.id||row.id===value.id||row.fixtureIndex===value.fixtureIndex));
      if(cases.length!==5||!hasScore(entry)||scores.some(row=>!hasScore(row)))local.push('Five actual paired contexts and five individual scores are required.');
      if(cases.some(value=>!slots.every(slot=>value.actualAiLayers?.some(layer=>layer.slot===slot))||!(value.baselineLayers?.length)))local.push('Actual AI layers or original baseline layers are incomplete.');
      if(cases.some(value=>value.baselineLayers?.some(layer=>layer.generatedInterface)))local.push('Generated interface support cannot be counted as the original native baseline.');
      const interfaces=evidence?.generatedInterfaceHashes||{};
      const reviewedInterfaces=entry.reviewedGeneratedInterfaceHashes||{};
      if(!sameSet(Object.keys(interfaces),Object.keys(reviewedInterfaces))||Object.entries(interfaces).some(([name,value])=>reviewedInterfaces[name]!==value))local.push('Generated AI interface layers require explicit matching independent review hashes.');
      failed||=[entry,...scores].some(row=>hasScore(row)&&row.score<98);
      issues.push(...local);
      details.push({sourceReport:entry.sourceReport,seed:entry.seed,score:entry.score,minimumContextScore:scores.length===5&&scores.every(hasScore)?Math.min(...scores.map(row=>row.score)):null,errors:local});
    }
    multi[key]={status:statusOf(issues,failed),threshold:98,selectedAiSlots:slots,notApplicable:requested.filter(slot=>!available(slot)),reviews:details,errors:[...new Set(issues)]};
  }

  const reference=record.reference;
  const referenceBundle=nativeReview.characters?.[character.id]?.referenceBundle;
  const referenceReviews=record.referenceHistory.filter(entry=>entry.reviewedCompleteHash===applied?.completeHash&&referenceAuditMatches(entry,referenceBundle,applied?.bodyHash));
  const referenceErrors=[];
  let referenceFailed=false;
  const referenceDetails=[];
  if(!referenceReviews.length)referenceErrors.push('当前成品、素体和参考组尚无匹配的独立立绘评分。');
  for(const entry of referenceReviews){
    const result=await evidenceFor(entry,'full');
    referenceErrors.push(...result.errors);
    if(result.evidence?.reviewedCompleteHash!==applied.completeHash)referenceErrors.push('The captured complete artwork hash does not match.');
    if(referenceBundle&&(result.evidence?.referenceBundle?.hash!==referenceBundle.hash||result.evidence?.bodyHash!==applied.bodyHash))referenceErrors.push('浏览器证据须匹配当前参考组和素体。');
    if(referenceBundle){
      const turnaround=entry.evidence?.turnaroundScreenshot;
      const size=typeof turnaround==='string'?await fs.stat(evidencePath(root,turnaround)).then(file=>file.isFile()?file.size:0,()=>0):0;
      if(!size)referenceErrors.push('缺少三视图的内置浏览器画面。');
    }
    if(!hasScore(entry))referenceErrors.push('The full-reference score is missing.');
    referenceFailed||=hasScore(entry)&&entry.score<90;
    referenceDetails.push({sourceReport:entry.sourceReport,score:entry.score});
  }
  // A visual 98 cannot override independently confirmed dimensional failures.
  // Keep visual judgements intact and bind these blockers to the exact body.
  const anatomy=bodyAnatomicalGate(record.anatomicalAudits,applied?.bodyHash);
  if(anatomy.blockers.length){
    bodyFailed=true;
    bodyErrors.push('An independent anatomical audit confirmed current-body volume differences requiring revision; the retained visual score cannot grant acceptance.');
  }
  if(anatomy.outstandingHistory.length)bodyErrors.push('The new body requires independent anatomical clearance of previously confirmed findings; a new hash alone cannot clear them.');
  if(anatomy.furtherAuditRequired.length)bodyErrors.push('The independent current-body preflight explicitly requires further anatomical review; a limited clearance is not final acceptance.');
  if(anatomy.status==='not-reviewed')bodyErrors.push('An independent current-body audit of the directly comparable visible anatomy is still required; a visual score alone is insufficient.');
  const body={status:statusOf(bodyErrors,bodyFailed),threshold:98,reviews:bodyDetails,anatomy,errors:[...new Set(bodyErrors)]};
  const full={status:statusOf(referenceErrors,referenceFailed),threshold:90,score:referenceReviews.length?reference?.score??null:null,minimumCurrentVersionScore:referenceReviews.length&&referenceReviews.every(hasScore)?Math.min(...referenceReviews.map(entry=>entry.score)):null,reviews:referenceDetails,sourceReport:reference?.sourceReport??null,errors:[...new Set(referenceErrors)]};
  const statuses=[body.status,full.status,...Object.values(multi).map(group=>group.status)];
  if(statuses.includes('revision-required'))errors.push('One or more independent current-version judgements are below the required threshold.');
  if(statuses.includes('pending'))errors.push('Required current-version review evidence remains incomplete.');
  return {status:statuses.every(value=>value==='passed')?'passed':statuses.includes('revision-required')?'revision-required':'pending',body,multi,reference:full,currentVersion:{bodyHash:applied?.bodyHash,completeHash:applied?.completeHash,poolHash:nativeReview.poolHash,bodyCorpusHash:nativeReview.bodyCorpus?.hash,referenceBundleHash:referenceBundle?.hash??null},errors,policy:'All nine multi-part groups, including three cross-native clothing/body interfaces, require five actual complete native/AI pairs each. Current-version failures remain visible across seeds; historical single-part scores and supplementary hidden-layer views cannot grant final acceptance.'};
}

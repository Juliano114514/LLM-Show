// Import independent judgements. Only weighted arithmetic is derived here;
// no aesthetic dimension scores are invented or adjusted.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {classicAcceptanceStatus} from './classic-acceptance-status.mjs';
import {referenceAuditMatches} from '../../frontend/classic/src/classic-reference-audit.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
// Replace completed outputs atomically; Windows readers may map the prior file.
const atomicWrite=async(file,bytes,...options)=>{const tmp=file+'.writing-'+process.pid;await fs.writeFile(tmp,bytes,...options);await fs.rename(tmp,file);};
const input=path.join(root,'ai-workspace/previews/classic/remake/acceptance');
const manifest=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/runtime/assets-classic/manifest.json'),'utf8'));
const nativeReview=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/runtime/assets-classic/native-review.json'),'utf8'));
const characters=Object.fromEntries(manifest.characters.map(({id})=>[id,{id,fusion:{},hybrid:{},body:{reviews:[]},anatomicalAudits:[],referenceHistory:[]}]));
const records=value=>Array.isArray(value)?value:Array.isArray(value?.reviews)?value.reviews:value?[value]:[];
const sources=[];
const anatomicalSources=[];
const independentReviewers=new Set(['classic_body_judge','classic_reference_judge']);
async function reviewFiles(directory,relative=''){
  const entries=await fs.readdir(directory,{withFileTypes:true});
  const nested=await Promise.all(entries.map(async entry=>{
    const name=relative?`${relative}/${entry.name}`:entry.name;
    if(entry.isDirectory()&&/^(?:round-\d+|human-followup-\d{8}|five-rounds-\d{8})$/.test(entry.name))return reviewFiles(path.join(directory,entry.name),name);
    if(entry.isFile()&&entry.name.endsWith('.json'))return [{name,mtime:(await fs.stat(path.join(directory,entry.name))).mtimeMs}];
    return [];
  }));
  return nested.flat();
}
function exactReference(entry,threshold=90){
  if(!entry)return null;
  const dimensions=Object.values(entry.dimensions||{});
  if(dimensions.length!==6||dimensions.some(value=>!Number.isFinite(value.score)||!Number.isFinite(value.weight))||dimensions.reduce((sum,value)=>sum+value.weight,0)!==100)return entry;
  const weighted=Number((dimensions.reduce((sum,value)=>sum+value.score*value.weight,0)/100).toFixed(2));
  return {...entry,expertReportedScore:entry.expertReportedScore??entry.score,score:weighted,unroundedWeightedScore:weighted,passed:weighted>=threshold,precisionPolicy:'Threshold uses the weighted value before integer display rounding; original dimension judgements are unchanged.'};
}
function exactFusion(entry){
  if(!Array.isArray(entry.contextScores))return entry;
  const contextScores=entry.contextScores.map(row=>exactReference(row,98));
  const complete=Number.isFinite(entry.score)&&entry.pending!==true&&contextScores.length===5&&contextScores.every(row=>Number.isFinite(row?.score)&&row.pending!==true);
  const minimum=complete?Math.min(...contextScores.map(row=>row.score)):null;
  return {...entry,expertReportedScore:entry.expertReportedScore??entry.score,contextScores,...(complete?{score:minimum,passed:minimum>=98,aggregation:'Minimum of the five unrounded weighted context scores; original dimension judgements unchanged.'}:{})};
}
function append(target,incoming,source){
  for(const entry of records(incoming)){
    const record={...entry,sourceReport:source};
    const signature=JSON.stringify([record.seed,record.contextSignature,record.corpusSignature,record.reviewedPartHash,record.reviewedPartHashes,record.reviewedBodyHash,record.reviewedCompleteHash,record.referenceBundleHash]);
    const index=target.findIndex(row=>row.recordSignature===signature);
    record.recordSignature=signature;
    if(index<0)target.push(record);
    else {
      const previous=target[index];
      target[index]={...previous,...record,sourceReport:Array.isArray(record.reasons)&&record.reasons.length?source:previous.sourceReport,sourceReports:[...new Set([...(previous.sourceReports||[previous.sourceReport]),source])]};
    }
  }
}
const files=await reviewFiles(input);
for(const {name} of files.sort((a,b)=>a.mtime-b.mtime||a.name.localeCompare(b.name))){
  const report=JSON.parse(await fs.readFile(path.join(input,name),'utf8'));
  const source=`ai-workspace/previews/classic/remake/acceptance/${name}`;
  if(report.schema==='classic-anatomical-leg-audit-v1'&&report.reviewer==='classic_body_judge'){
    let imported=false;
    for(const entry of report.characters||[]){
      const target=characters[entry.id];
      if(!target||!/^[a-f0-9]{64}$/.test(entry.reviewedBodyHash||'')||typeof entry.requiresRevision!=='boolean')continue;
      target.anatomicalAudits.push({...entry,reviewer:report.reviewer,sourceReport:source});imported=true;
    }
    if(imported)anatomicalSources.push(source);
    continue;
  }
  if(!report.schema?.startsWith('classic-independent-')||!independentReviewers.has(report.reviewer))continue;
  const rows=Array.isArray(report.characters)?report.characters:[{id:report.character,fusion:report.fusion,hybrid:report.hybrid,body:report.body,reference:report.reference}];
  let imported=false;
  for(const row of rows){
    const target=characters[row.id];if(!target)continue;
    for(const kind of ['fusion','hybrid'])for(const [key,value]of Object.entries(row[kind]||{})){
      target[kind][key]??={reviews:[]};append(target[kind][key].reviews,value,source);imported=true;
    }
    if(row.body){append(target.body.reviews,row.body,source);imported=true;}
    if(row.reference){append(target.referenceHistory,row.reference,source);imported=true;}
  }
  if(imported)sources.push(source);
}
for(const [id,record]of Object.entries(characters)){
  const applied=manifest.remake?.characters?.find(row=>row.id===id);
  for(const kind of ['fusion','hybrid'])for(const group of Object.values(record[kind]))group.reviews=group.reviews.map(exactFusion);
  record.referenceHistory=record.referenceHistory.map(entry=>exactReference(entry));
  const bundle=nativeReview.characters?.[id]?.referenceBundle;
  record.reference=[...record.referenceHistory].reverse().find(row=>row.reviewedCompleteHash===applied?.completeHash&&referenceAuditMatches(row,bundle,applied?.bodyHash))||record.referenceHistory.at(-1)||null;
  // Single-slot reports remain diagnostic even if one score happens to be 98.
  record.finalAcceptance=await classicAcceptanceStatus({root,manifest,nativeReview,character:manifest.characters.find(row=>row.id===id),record});
}
const output={schema:'classic-independent-scorebook-v1',generatedAt:new Date().toISOString(),thresholds:{fusion:98,reference:90,body:98},scoreAuthority:'Independent agent visual judgements, reviewer identity retained per record; only exact weighted arithmetic is derived automatically. Confirmed anatomical audit findings are separate version-bound blockers, never invented aesthetic scores.',independentReviewers:[...independentReviewers],nativeBaseline:100,sources,anatomicalSources,characters};
await atomicWrite(path.join(root,'ai-workspace/runtime/assets-classic/native-review-scores.json'),JSON.stringify(output,null,2));
console.log(JSON.stringify({reports:sources.length,anatomicalAudits:anatomicalSources.length,characters:Object.values(characters).map(({id,reference,fusion,hybrid,body,finalAcceptance})=>({id,reference:reference?.score??null,singleDiagnostics:Object.keys(fusion).length,multiGroups:Object.keys(hybrid).length,bodyRounds:body.reviews.length,anatomicalGate:finalAcceptance.body.anatomy.status,finalAcceptance:finalAcceptance.status}))}));

import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {regionalProtocol} from '../../../frontend/fashion/src/regional-review-contract.mjs';
export async function indexRounds(publicRoot){
 const directory=path.join(publicRoot,'review-rounds'),rounds=[];
 for(const entry of await fs.readdir(directory,{withFileTypes:true})){
  if(!entry.isDirectory()||!/^round-\d+$/.test(entry.name))continue;
  const session=JSON.parse(await fs.readFile(path.join(directory,entry.name,'session.json'),'utf8'));
  const reviewedCharacters=[];let review;
  try{review=JSON.parse(await fs.readFile(path.join(directory,entry.name,'reviews.json'),'utf8'));}catch(error){if(error.code!=='ENOENT')throw error;}
  if(review?.protocol==='fashion-react-mix-98-90-v2'&&review.round===session.round&&review.nativeHash===session.nativeHash){
   for(const [id,item] of Object.entries(review.characters||{}))if(Number.isFinite(item.integrationScore)&&Number.isFinite(item.identityScore))reviewedCharacters.push({id,round:session.round,inputHash:item.inputHash,renderModelHash:item.renderModelHash,integrationScore:item.integrationScore,identityScore:item.identityScore,standardBodyScore:item.standardBody?.integrationScore??null,standardBodyAccepted:item.standardBody?.accepted===true,accepted:item.accepted===true,scoredCaseCount:item.scoredCaseCount??0,plannedCaseCount:item.plannedCaseCount??246});
  }
  if(review?.protocol==='fashion-formal-review-v2026-11-26'&&review.round===session.round&&review.nativeHash===session.nativeHash){
   for(const [id,item] of Object.entries(review.characters||{}))reviewedCharacters.push({id,round:session.round,inputHash:item.inputHash,renderModelHash:item.renderModelHash,integrationScore:item.integrationScore,identityScore:item.identityScore,standardBodyScore:item.standardBodyScore,standardBodyAccepted:Number.isFinite(item.standardBodyScore)&&item.standardBodyScore>=95,accepted:item.verdict==='passed',scoredCaseCount:item.scoredCaseCount,plannedCaseCount:item.plannedCaseCount??4,formal:true,...(item.basis==='human'?{basis:'human',bodyAssessment:item.bodyAssessment}:{})});
  }
  if([regionalProtocol,'fashion-regional-review-v2'].includes(review?.protocol)&&review.round===session.round&&review.nativeHash===session.nativeHash){
   for(const item of Object.values(review.characters))reviewedCharacters.push({id:item.id,round:session.round,
     inputHash:item.inputHash,integrationScore:item.integrationScore,identityScore:item.identityScore,
     humanStructureScore:item.humanStructureScore,accepted:item.verdict==='passed',formal:true,
     ...(item.subScores?{subScores:item.subScores}:{})});
  }
  rounds.push({round:session.round,seed:session.seed,nativeHash:session.nativeHash,sessionUrl:`/review-rounds/${entry.name}/session.json`,reviewedCharacters});
 }
 rounds.sort((a,b)=>b.round-a.round);
 const retained=rounds.slice(0,rounds.some(entry=>entry.round>=66)?6:5).map(entry=>({
  ...entry,label:`R${String(entry.round-60).padStart(2,'0')}`,
 }));
 await fs.writeFile(path.join(directory,'index.json'),JSON.stringify(retained,null,2)+'\n');
 return retained;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
 console.log(JSON.stringify({rounds:(await indexRounds(path.join(root,'ai-workspace/runtime'))).map(item=>item.round)}));
}

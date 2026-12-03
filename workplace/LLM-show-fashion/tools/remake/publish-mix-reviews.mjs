import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {indexRounds} from './index-mix-rounds.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),publicRoot=path.join(root,'ai-workspace/runtime');
const round=Number(process.argv.find(a=>a.startsWith('--round='))?.slice(8));
if(!Number.isInteger(round)||round<1)throw new Error('Specify --round=N');
const session=JSON.parse(await fs.readFile(path.join(root,'results/archived/rounds/sessions',`round-${round}.json`),'utf8'));
const catalog=JSON.parse(await fs.readFile(path.resolve(publicRoot,'.'+session.catalogUrl),'utf8'));
const output={protocol:'fashion-react-mix-98-90-v2',round,nativeHash:session.nativeHash,seed:session.seed,characters:{},cases:{}};
const outputRoot=path.join(publicRoot,'review-rounds/round-'+round);
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
let requiresHueAudit=false;
try{requiresHueAudit=(await fs.readFile(path.join(outputRoot,'rating-rules/SCORING.md'),'utf8')).includes('只核对对应颜色的色相');}catch(error){if(error.code!=='ENOENT')throw error;}
for(const character of catalog.characters){
  const id=character.id,reportPath=path.join(root,'ai-workspace/workspace/reviews',`${id}-mix-round-${round}.json`);let report;
  try{report=JSON.parse(await fs.readFile(reportPath,'utf8'));}catch(error){if(error.code==='ENOENT')continue;throw error;}
  const evidenceDir=path.join(root,'results/archived/rounds',id,'round-'+round),evidence=JSON.parse(await fs.readFile(path.join(evidenceDir,'cases.json'),'utf8'));
  if(report.protocol!==output.protocol||report.character!==id||report.round!==round||report.seed!==session.seed||report.seed!==evidence.seed||report.inputHash!==character.inputHash||report.inputHash!==evidence.inputHash||report.nativeHash!==output.nativeHash||report.renderModelHash!==evidence.renderModelHash||report.renderModelHash!==session.renderModelHash)throw new Error('Review/retained input mismatch: '+id);
  for(const dimension of ['integration','identity'])if(!Number.isFinite(report[dimension]?.score)||report[dimension].score<0||report[dimension].score>100)throw new Error('Invalid independent '+dimension+' score: '+id);
  if(requiresHueAudit){
    const audit=report.identity?.colorAudit??report.colorAudit;
    if(!(typeof audit==='string'?audit.trim().length: audit&&typeof audit==='object'&&Object.keys(audit).length))throw new Error('Missing independent hue-only color audit: '+id);
  }
  const identityBytes=await fs.readFile(path.join(evidenceDir,'identity.png'));
  const notesBytes=await fs.readFile(path.join(evidenceDir,'reference-notes.md'));
  const referenceBytes=await fs.readFile(path.resolve(publicRoot,'.'+character.reference));
  const identityCase=evidence.cases.find(entry=>entry.kind==='all-ai');
  if(!identityCase||report.identity.mdSha256!==sha(notesBytes)||report.identity.mdSha256!==evidence.referenceNotesSha256||report.identity.referenceSha256!==sha(referenceBytes)||report.identity.evidence?.sheetSha256!==sha(identityBytes)||report.identity.evidence?.nativePngSha256!==identityCase.nativePngSha256||report.identity.evidence?.aiPngSha256!==identityCase.pngSha256)throw new Error('Identity illustration/Markdown/PNG evidence mismatch: '+id);
  for(const [file,expected] of [[identityCase.nativePng,identityCase.nativePngSha256],[identityCase.png,identityCase.pngSha256]])if(sha(await fs.readFile(path.join(evidenceDir,file)))!==expected)throw new Error('Changed identity case PNG: '+id);
  const relativeBase=`review-rounds/round-${round}/evidence/${id}`,destination=path.join(publicRoot,relativeBase);await fs.mkdir(destination,{recursive:true});
  await fs.copyFile(reportPath,path.join(destination,'review.json'));
  await fs.copyFile(path.join(evidenceDir,'identity.png'),path.join(destination,'identity.png'));
  output.characters[id]={inputHash:report.inputHash,renderModelHash:report.renderModelHash,integrationScore:report.integration.score,identityScore:report.identity.score,decision:report.decision,coverage:report.integration.coverage,report:'/'+relativeBase+'/review.json',identityEvidence:'/'+relativeBase+'/identity.png'};
  const reviewed=new Map();
  async function collect(value){
    if(!value||typeof value!=='object')return;
    if(typeof value.caseId==='string'&&typeof value.score==='number'){
      const record=evidence.cases.find(entry=>entry.id===value.caseId);if(!record)throw new Error('Unknown scored case '+value.caseId);
      if(!Number.isFinite(value.score)||value.score<0||value.score>100)throw new Error('Invalid independent score '+value.caseId);
      if(reviewed.has(value.caseId)&&reviewed.get(value.caseId)!==value.score)throw new Error('Conflicting case scores '+value.caseId);
      reviewed.set(value.caseId,value.score);
      const nativeBytes=await fs.readFile(path.join(evidenceDir,record.nativePng)),aiBytes=await fs.readFile(path.join(evidenceDir,record.png));
      if(sha(nativeBytes)!==record.nativePngSha256||sha(aiBytes)!==record.pngSha256||value.evidence?.nativePngSha256!==record.nativePngSha256||value.evidence?.aiPngSha256!==record.pngSha256)throw new Error('Scored PNG hash mismatch '+value.caseId);
      const png=record.id+'.png',native=record.id+'-native.png';
      await fs.copyFile(path.join(evidenceDir,record.png),path.join(destination,png));await fs.copyFile(path.join(evidenceDir,record.nativePng),path.join(destination,native));
      output.cases[value.caseId]={integrationScore:value.score,reason:value.reason||value.rationale||'',evidence:'/'+relativeBase+'/'+png,nativeEvidence:'/'+relativeBase+'/'+native};
    }
    for(const child of Object.values(value))if(typeof child==='object')await collect(child);
  }
  await collect(report.integration);
  if(reviewed.size&&report.integration.score!==Math.min(...reviewed.values()))throw new Error('Integration score is not the reviewed case minimum: '+id);
  const coverageComplete=evidence.cases.every(entry=>reviewed.has(entry.id));
  const allCasesMeetThreshold=coverageComplete&&[...reviewed.values()].every(score=>score>=98);
  let standardBody={integrationScore:null,accepted:false,status:'pending-independent-standard-pose-study'};
  try{
    const studyDir=path.join(evidenceDir,'standard-study'),studyBytes=await fs.readFile(path.join(studyDir,'study.json')),study=JSON.parse(studyBytes);
    if(study.inputHash!==evidence.inputHash||study.nativeHash!==evidence.nativeHash||study.renderModelHash!==evidence.renderModelHash||study.seed!==evidence.seed)throw new Error('Standard study input mismatch '+id);
    const studyTarget=path.join(destination,'standard-study');await fs.mkdir(studyTarget,{recursive:true});
    await fs.copyFile(path.join(studyDir,'study.json'),path.join(studyTarget,'study.json'));
    for(const view of study.files){const bytes=await fs.readFile(path.join(studyDir,view.file));if(sha(bytes)!==view.sha256)throw new Error('Changed standard study view '+id+'/'+view.file);await fs.writeFile(path.join(studyTarget,view.file),bytes);}
    await fs.mkdir(path.join(studyTarget,'sources'),{recursive:true});
    for(const reference of study.references){const bytes=await fs.readFile(path.join(studyDir,reference.svg));if(sha(bytes)!==reference.svgSha256)throw new Error('Changed standard source '+id+'/'+reference.id);await fs.writeFile(path.join(studyTarget,reference.svg),bytes);}
    standardBody.studyEvidence='/'+relativeBase+'/standard-study/study.json';standardBody.image='/'+relativeBase+'/standard-study/standard-body-contexts.png';
    const standardReportPath=path.join(root,'ai-workspace/workspace/reviews',`${id}-standard-body-round-${round}.json`);let standardReport;
    try{standardReport=JSON.parse(await fs.readFile(standardReportPath,'utf8'));}catch(error){if(error.code!=='ENOENT')throw error;}
    if(standardReport){
      if(standardReport.protocol!=='fashion-standard-body-98-v1'||standardReport.character!==id||standardReport.round!==round||standardReport.inputHash!==evidence.inputHash||standardReport.nativeHash!==evidence.nativeHash||standardReport.renderModelHash!==evidence.renderModelHash||standardReport.seed!==evidence.seed||standardReport.studyManifestSha256!==sha(studyBytes))throw new Error('Standard-body review mismatch '+id);
      if(!Number.isFinite(standardReport.integrationScore)||standardReport.integrationScore<0||standardReport.integrationScore>100)throw new Error('Invalid standard-body score '+id);
      const referencesSeen=new Set(standardReport.reviewedReferenceIds||[]),viewsSeen=new Set(standardReport.reviewedViews||[]);
      const complete=study.references.every(sample=>referencesSeen.has(sample.id))&&study.files.every(view=>viewsSeen.has(view.file));
      await fs.copyFile(standardReportPath,path.join(studyTarget,'review.json'));
      Object.assign(standardBody,{integrationScore:standardReport.integrationScore,poseConsistent:standardReport.poseConsistent,coverageComplete:complete,accepted:complete&&standardReport.integrationScore>=98&&standardReport.poseConsistent===true&&standardReport.pass===true,status:'independently-reviewed',report:'/'+relativeBase+'/standard-study/review.json'});
    }
  }catch(error){if(error.code!=='ENOENT')throw error;}
  const accepted=allCasesMeetThreshold&&report.integration.score>=98&&report.identity.score>=90&&report.integration.pass===true&&report.identity.pass===true&&standardBody.accepted;
  Object.assign(output.characters[id],{accepted,coverageComplete,standardBody,scoredCaseCount:reviewed.size,plannedCaseCount:evidence.cases.length,acceptanceMeaning:'Mechanical evidence/coverage/standard-body gate only; scores remain the independent visual judgement.'});
}
await fs.mkdir(outputRoot,{recursive:true});await fs.writeFile(path.join(outputRoot,'reviews.json'),JSON.stringify(output,null,2)+'\n');
const current=JSON.parse(await fs.readFile(path.join(publicRoot,'review-session.json'),'utf8'));
if(current.round===round)await fs.writeFile(path.join(publicRoot,'reviews.json'),JSON.stringify(output,null,2)+'\n');
await indexRounds(publicRoot);
console.log(JSON.stringify({round,characters:Object.keys(output.characters),scoredCases:Object.keys(output.cases).length,automaticScores:false}));

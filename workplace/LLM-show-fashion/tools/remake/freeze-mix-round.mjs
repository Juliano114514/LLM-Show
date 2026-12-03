import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {indexRounds} from './index-mix-rounds.mjs';
import {readInitialBaseline} from './formal-baseline.mjs';
import {regionalProtocol} from '../../../frontend/fashion/src/regional-review-contract.mjs';
import {validateNativeSample} from './regional-round.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),publicRoot=path.join(root,'ai-workspace/runtime');
const round=Number(process.argv.find(arg=>arg.startsWith('--round='))?.slice(8)),archiveArg=process.argv.find(arg=>arg.startsWith('--archive='));
if(!Number.isInteger(round)||round<1)throw new Error('Specify --round=N');
const limit=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/state/iteration-limit.json'),'utf8'));
if(!Number.isInteger(limit.maxReviewRound)||limit.maxReviewRound<1)throw new Error('Invalid user iteration limit');
if(limit.minReviewRound&&round<limit.minReviewRound)throw new Error('This round is outside the current iteration scope');
if(round>limit.maxReviewRound)throw new Error('User iteration limit reached: do not freeze beyond round '+limit.maxReviewRound);
const archive=archiveArg?path.resolve(root,archiveArg.slice(10)):null;
const sessionFile=path.join(root,'results/archived/rounds/sessions',`round-${round}.json`),session=JSON.parse(await fs.readFile(sessionFile,'utf8'));
const formalVersion=session.formalSampling?`R${String(round-60).padStart(2,'0')}`:null;
const regional=session.formalSampling?.protocol===regionalProtocol;
function withoutBookContactCast(svg,pose){
  const cast=/<g clip-path="url\(#[\w-]+-claude-r4-compatible-pose-\d+-book-contact\)"\s*>/g;
  const matches=[...svg.matchAll(cast)];
  if(matches.length!==1)throw new Error('Claude book contact cast is ambiguous for '+pose);
  const start=matches[0].index;
  const groups=/<\/?g\b[^>]*>/g;
  groups.lastIndex=start;
  let depth=0;
  for(let tag; (tag=groups.exec(svg));){
    if(!tag[0].endsWith('/>'))depth+=tag[0].startsWith('</')?-1:1;
    if(depth===0)return svg.slice(0,start)+svg.slice(groups.lastIndex);
  }
  throw new Error('Claude book contact cast has no closing group for '+pose);
}
let formalSample;
if(formalVersion){
  const samplePath=`results/${formalVersion}/sample.json`;
  const sampleBytes=await fs.readFile(path.join(root,samplePath));
  const sample=JSON.parse(sampleBytes);
  formalSample=sample;
  const sampledSession=await fs.readFile(sessionFile);
  const sampledSessionHash=crypto.createHash('sha256').update(sampledSession).digest('hex');
  if(sample.round!==round||sample.seed!==session.seed||sample.nativeHash!==session.nativeHash||sample.sampledSessionSha256!==sampledSessionHash||sample.judge!=='/root/fashion_judge'){
    throw new Error('Independent formal sample is missing or differs from the retained draw');
  }
  if(regional){
    const lock=JSON.parse(await fs.readFile(path.join(root,'results',formalVersion,'scoring/author-lock.json'),'utf8'));
    validateNativeSample(sample,session,lock);
    for(const name of ['native-calibration.png','native-accessories.png']){
      const file='scoring/'+name;
      const hash=crypto.createHash('sha256').update(await fs.readFile(path.join(root,'results',formalVersion,file))).digest('hex');
      if(!sample.nativeEvidence?.some(entry=>entry.file===file&&entry.openedByJudge===true&&entry.sha256===hash))
        throw new Error('The five native looks have no matching signed browser proof: '+file);
    }
  }else{
  if(sample.selected?.length!==3)throw new Error('Legacy formal sampling requires three selected outfits');
  if(round>=76&&(sample.seedCount!==1||sample.roster?.length!==limit.roleIds.length
    ||limit.roleIds.some(id=>!sample.roster.includes(id))||new Set(sample.selected.map(entry=>entry.contextId)).size!==3
    ||!sample.selected.some(entry=>entry.slots?.length===1)||!sample.selected.some(entry=>entry.slots?.length>1)
    ||sample.selected.some(entry=>entry.slots.some(slot=>slot==='body'||(round>=77&&['prop','fingers'].includes(slot)))))){
    throw new Error('Formal review requires one shared draw, three native outfits, and single-slot and multi-slot cases');
  }
  if(round>=68&&sample.selected.some(entry=>{
    const context=session.contexts.find(value=>value.id===entry.contextId);
    const accessory=context?.assemblyAudit?.accessory;
    return !accessory?.svgSha256||entry.nativeSources?.headwear?.id!==accessory.id;
  })){
    throw new Error('Every selected native outfit must record the drawn original accessory');
  }
  const calibrationPath=`results/${formalVersion}/scoring/native-preflight.json`;
  const calibrationBytes=await fs.readFile(path.join(root,calibrationPath));
  if(sample.nativeCalibration?.calibrations?.length!==3||
    sample.nativeCalibration.calibrations.some(entry=>entry.score!==100)||
    sample.nativeCalibration.evidence!==calibrationPath||
    sample.nativeCalibration.evidenceSha256!==crypto.createHash('sha256').update(calibrationBytes).digest('hex')){
    throw new Error('Selected native calibrations are not signed and bound to their visual preflight');
  }
  if(round>=68){
    const calibration=JSON.parse(calibrationBytes);
    for(const name of ['native-calibration.png','native-accessories.png']){
      const file=`results/${formalVersion}/scoring/${name}`;
      const imageSha256=crypto.createHash('sha256').update(await fs.readFile(path.join(root,file))).digest('hex');
      if(!calibration.evidence?.some(entry=>entry.file===file&&entry.openedByJudge===true&&entry.sha256===imageSha256)){
        throw new Error('Native browser calibration evidence differs from the signed proof: '+file);
      }
    }
  }
  }
  const drawPath=`results/${formalVersion}/scoring/native-draw.json`;
  await fs.writeFile(path.join(root,drawPath),sampledSession);
  session.sampledSessionUrl='/workplace/LLM-show-fashion/'+drawPath;
  session.formalSampling.nativeCalibrationPending=false;
  session.formalSampleUrl='/workplace/LLM-show-fashion/'+samplePath;
  session.formalSampleSha256=crypto.createHash('sha256').update(sampleBytes).digest('hex');
  session.referenceReviewProtocol=regional?regionalProtocol:'ai-reference-v1';
  session.scopedBrowserReview=true;
}
const useStages=process.argv.includes('--staged');
const useReviewedStages=process.argv.includes('--reviewed-stages');
if(useStages&&archive)throw new Error('Choose a staged round or a retained archive');
if(useReviewedStages&&!useStages)throw new Error('Reviewed stages require staged freezing');
let catalogBytes=await fs.readFile(path.join(archive||publicRoot,'catalog.json'));
const catalog=JSON.parse(catalogBytes);
let lockedRoles=[];
if(session.nativeHash!==catalog.nativeHash)throw new Error('This catalogue is not the drawn round input');
if(formalVersion){
  catalog.characters=catalog.characters.filter(character=>limit.roleIds.includes(character.id));
  if(catalog.characters.length!==limit.roleIds.length||limit.roleIds.some(id=>!catalog.characters.some(character=>character.id===id&&character.ready&&character.full&&character.mannequin&&character.referenceSources?.length===4&&character.bodyReference))){
    throw new Error('Formal rounds require all roles, complete artwork and same-edition reference sources');
  }
  const initial=await readInitialBaseline(root,limit,round);
  const prior=initial??JSON.parse(await fs.readFile(path.join(publicRoot,'review-rounds',`round-${round-1}`,'catalog.json')));
  if(round>=67){
    const lockBytes=await fs.readFile(path.join(root,`results/${formalVersion}/scoring/author-lock.json`));
    const lock=JSON.parse(lockBytes);
    const currentHash=crypto.createHash('sha256').update(catalogBytes).digest('hex');
    const lockHash=crypto.createHash('sha256').update(lockBytes).digest('hex');
    if(lock.round!==round||lock.catalogSha256!==currentHash||formalSample.catalogSha256!==currentHash||formalSample.authorLockSha256!==lockHash||
      (initial&&lock.userBaselineSha256!==limit.initialUserBaseline.sha256)||
      catalog.characters.some(role=>!lock.roles?.some(entry=>entry.role===role.id&&entry.inputHash===role.inputHash&&entry.changedArtFiles?.length))){
      throw new Error('The judge did not preflight the exact locked artwork inputs');
    }
    session.authorLockSha256=lockHash;
    lockedRoles=lock.roles;
  }
  for(const role of catalog.characters){
    const previousFiles=initial?initial.characters[role.id].partFiles:prior.characters.find(character=>character.id===role.id)?.inputFiles;
    const oldFiles=new Map(previousFiles?.map(file=>[file.path,file.sha256]));
    const changed=role.inputFiles.some(file=>/^(parts|anatomy-parts|compatibility|adapters)\/.*\.svg$/.test(file.path)&&oldFiles.get(file.path)!==file.sha256);
    if(!changed)throw new Error('Formal round only changes metadata for '+role.id);
  }
  if(initial)session.initialUserBaseline={url:'/workplace/LLM-show-fashion/'+limit.initialUserBaseline.path,sha256:limit.initialUserBaseline.sha256};
}
if(useStages){
  const directory=path.join(publicRoot,'review-rounds/staged'),characters=new Map(),scoringVersions=new Map();
  const reviewedStages=new Map();
  if(useReviewedStages)for(const id of limit.roleIds){
    const report=JSON.parse(await fs.readFile(path.join(root,'results/archived/rounds',id,`round-${round}`,'iteration-review.json'),'utf8'));
    if(report.role!==id||report.round!==round||report.nativeHash!==session.nativeHash||report.seed!==session.seed)throw new Error('Cannot choose an unbound review stage: '+id);
    reviewedStages.set(id,report);
  }
  for(const entry of await fs.readdir(directory,{withFileTypes:true})){
    if(!entry.isDirectory()||!entry.name.startsWith(`r${round}-`))continue;
    const stage=path.join(directory,entry.name),bytes=await fs.readFile(path.join(stage,'catalog.json'));
    const recorded=JSON.parse(await fs.readFile(path.join(stage,'session.json')));
    if(recorded.round!==round||recorded.seed!==session.seed||recorded.nativeHash!==session.nativeHash||recorded.catalogSnapshotHash!==crypto.createHash('sha256').update(bytes).digest('hex'))throw new Error('Staged round input differs from the original sample: '+entry.name);
    const protocol=recorded.referenceReviewProtocol || '';
    const previousRules=scoringVersions.get(protocol);
    if(protocol&&previousRules&&JSON.stringify(previousRules)!==JSON.stringify(recorded.ratingRules))throw new Error('Staged scoring rules differ: '+entry.name);
    scoringVersions.set(protocol, recorded.ratingRules);
    for(const character of JSON.parse(bytes).characters){
      const reviewed=reviewedStages.get(character.id);
      if(useReviewedStages&&reviewed?.stage!==recorded.stage)continue;
      if(reviewed&&reviewed.inputHash!==character.inputHash)throw new Error('Role differs from the selected review stage: '+character.id);
      if(characters.has(character.id)||!limit.roleIds.includes(character.id)||!character.ready)throw new Error('Duplicate, unauthorized or incomplete staged role: '+character.id);
      characters.set(character.id,character);
    }
  }
  if(characters.size!==limit.roleIds.length)throw new Error(`Staged coverage has ${characters.size}/${limit.roleIds.length} authorized roles`);
  catalog.characters=limit.roleIds.map(id=>characters.get(id));
  catalogBytes=Buffer.from(JSON.stringify(catalog,null,2)+'\n');
  if(scoringVersions.size>1)throw new Error('Staged role inputs use different identity review protocols');
  const [protocol, stagedRules]=[...scoringVersions][0];
  if(protocol){
    if(catalog.characters.some(character=>character.referenceSources?.length!==4))throw new Error('Missing frozen identity source files');
    session.referenceReviewProtocol=protocol;
    session.scopedBrowserReview=true;
    const currentRules=await Promise.all(stagedRules.map(async ({file})=>({file,sha256:crypto.createHash('sha256').update(await fs.readFile(path.join(root,'rating-rules',file))).digest('hex')})));
    if(JSON.stringify(stagedRules)!==JSON.stringify(currentRules))throw new Error('Current rules differ from the staged scoring rules');
  }
}
const relativeBase='review-rounds/round-'+round,output=path.join(publicRoot,relativeBase),aliases=new Map();
try{await fs.access(path.join(output,'catalog.json'));throw new Error('This round is already frozen; retain its exact inputs and use a new round.');}catch(error){if(error.code!=='ENOENT')throw error;}
await fs.mkdir(output,{recursive:true});
const modelBytes=await fs.readFile(path.join(root,'../frontend/fashion/src/review-model.mjs'));
await fs.writeFile(path.join(output,'review-model.mjs'),modelBytes);
session.modelUrl='/'+relativeBase+'/review-model.mjs';session.renderModelHash=crypto.createHash('sha256').update(modelBytes).digest('hex');
if(formalVersion){
  const outfitBytes=await fs.readFile(path.join(root,'../frontend/fashion/src/standard-outfit.mjs'));
  await fs.writeFile(path.join(output,'standard-outfit.mjs'),outfitBytes);
  session.standardOutfitUrl='/'+relativeBase+'/standard-outfit.mjs';
  session.standardOutfitHash=crypto.createHash('sha256').update(outfitBytes).digest('hex');
}
const ratingRules=[];
await fs.mkdir(path.join(output,'rating-rules'),{recursive:true});
const ruleNames=['SCORING','PROCESS','ITERATION_RULES','POSE_INTERFACE',regional?'HUMAN_STRUCTURE':'STANDARD_BODY_REVIEW'];
if(formalVersion&&round>=76&&!regional)ruleNames.push('COMPARISON_HOSTS');
if(formalVersion&&round>=81&&!regional)ruleNames.push('R15_R20_REVIEW');
for(const name of ruleNames){
  const bytes=await fs.readFile(path.join(root,'rating-rules',name+'.md'));
  await fs.writeFile(path.join(output,'rating-rules',name+'.md'),bytes);
  ratingRules.push({file:name+'.md',sha256:crypto.createHash('sha256').update(bytes).digest('hex')});
}
session.ratingRules=ratingRules;session.ratingRulesUrl='/'+relativeBase+'/rating-rules/';
if(formalVersion){
  const bytes=await fs.readFile(path.join(root,'../REVIEW_PROTOCOL.md'));
  await fs.writeFile(path.join(output,'rating-rules/REVIEW_PROTOCOL.md'),bytes);
  session.ratingRules.push({file:'REVIEW_PROTOCOL.md',sha256:crypto.createHash('sha256').update(bytes).digest('hex')});
  if(round>=67){
    const direction=await fs.readFile(path.join(root,'ai-workspace/state/fashion-art-direction.md'));
    await fs.writeFile(path.join(output,'rating-rules/ART_DIRECTION.md'),direction);
    session.artDirection={file:'ART_DIRECTION.md',sha256:crypto.createHash('sha256').update(direction).digest('hex')};
  }
  if(round===76){
    const file='results/R15/scoring/human-visuals.json';
    const visuals=await fs.readFile(path.join(root,file));
    session.priorHumanVisuals={url:'/workplace/LLM-show-fashion/'+file,sha256:crypto.createHash('sha256').update(visuals).digest('hex')};
  }
  if(round>=76&&!regional){
    const sourceRound=75;
    const catalogPath=`review-rounds/round-${sourceRound}/catalog.json`;
    const controlBytes=await fs.readFile(path.join(publicRoot,catalogPath)).catch(error=>{
      if(error.code!=='ENOENT')throw error;
      return fs.readFile(path.join(publicRoot,`review-rounds/controls/round-${sourceRound}/catalog.json`));
    });
    const controls=JSON.parse(controlBytes);
    const hosts=['claude','grok'].map(id=>controls.characters.find(character=>character.id===id&&character.ready));
    if(controls.nativeHash!==session.nativeHash||hosts.some(host=>!host?.compatibility||!host.full)){
      throw new Error('Claude and Grok comparison hosts must use the retained native geometry');
    }
    session.comparisonHosts={sourceRound,catalogUrl:'/'+catalogPath,
      catalogSha256:crypto.createHash('sha256').update(controlBytes).digest('hex'),
      roles:hosts.map(({id,inputHash})=>({id,inputHash}))};
    if(round>=77)session.comparisonHosts.omittedLayers={grok:['prop','fingers']};
    if(round>=82){
      const claude=hosts.find(host=>host.id==='claude');
      const bookAdapters={};
      const directory='comparison-hosts/claude';
      await fs.mkdir(path.join(output,'assets',directory),{recursive:true});
      for(const [pose,{layers}] of Object.entries(claude.compatibility.poses)){
        if(!/^native-body-\d+$/.test(pose))throw new Error('Unexpected Claude host pose: '+pose);
        const file=`${directory}/${pose}-book.svg`;
        const source=layers.prop;
        const candidates=[path.join(publicRoot,'.'+source),path.join(publicRoot,'.'+source.replace('/review-rounds/','/review-rounds/controls/'))];
        const original=await fs.readFile(candidates[0]).catch(error=>{
          if(error.code!=='ENOENT')throw error;
          return fs.readFile(candidates[1]);
        });
        const sourceSha256=crypto.createHash('sha256').update(original).digest('hex');
        const contract=claude.inputFiles.find(file=>file.path===`compatibility/${pose}/parts/prop.svg`);
        if(!layers.fingers||sourceSha256!==contract?.sha256)throw new Error('Claude book source is not frozen for '+pose);
        const svg=original.toString('utf8');
        const mask=/<g mask="url\(#[\w-]+-claude-compatible-book-behind-native-palm\)"\s*>/g;
        if([...svg.matchAll(mask)].length!==1)throw new Error('Claude book hand mask is ambiguous for '+pose);
        const unmasked=svg.replace(mask,'<g>');
        const book=round>=83?withoutBookContactCast(unmasked,pose):unmasked;
        await fs.writeFile(path.join(output,'assets',file),book);
        bookAdapters[pose]={url:`/${relativeBase}/assets/${file}`,sha256:crypto.createHash('sha256').update(book).digest('hex'),
          source,sourceSha256,sourceFingers:layers.fingers,...(round>=83?{castPolicy:'donor-contact'}:{})};
      }
      session.comparisonHosts.bookAdapters={claude:bookAdapters};
    }
    const feedbackFile=`results/${formalVersion}/scoring/human-feedback.json`;
    try{
      const feedbackBytes=await fs.readFile(path.join(root,feedbackFile));
      session.humanFeedback={url:'/workplace/LLM-show-fashion/'+feedbackFile,
        sha256:crypto.createHash('sha256').update(feedbackBytes).digest('hex')};
    }catch(error){if(error.code!=='ENOENT')throw error;}
  }
}
async function freeze(src){
  if(!src)return src;if(aliases.has(src))return aliases.get(src);
  if(!src.startsWith('/'))throw new Error('Expected local review asset');
  const relative=src.slice(1),archived=archive?path.join(archive,relative):null;
  let from=path.join(publicRoot,relative);
  if(archived){try{await fs.access(archived);from=archived;}catch{if(relative.startsWith('native/'))throw new Error('Missing retained native input '+relative);}}
  const bytes=await fs.readFile(from),target=path.join(output,'assets',relative),url='/'+relativeBase+'/assets/'+relative;
  await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,bytes);aliases.set(src,url);return url;
}
for(const slot of catalog.slots)for(const native of slot.native){native.src=await freeze(native.src);for(const part of native.physicalParts||[])part.src=await freeze(part.src);}
for(const character of catalog.characters){
  for(const key of Object.keys(character.layers||{}))character.layers[key]=await freeze(character.layers[key]);
  for(const key of Object.keys(character.anatomy||{}))character.anatomy[key]=await freeze(character.anatomy[key]);
  character.reference=await freeze(character.reference);character.referenceNotes=await freeze(character.referenceNotes);
  if(character.full)character.full=await freeze(character.full);
  if(character.mannequin)character.mannequin=await freeze(character.mannequin);
  for(const key of Object.keys(character.standardOutfit||{}))character.standardOutfit[key]=await freeze(character.standardOutfit[key]);
  for(const reference of character.referenceSources||[])reference.url=await freeze(reference.url);
  if(character.bodyReference)character.bodyReference.url=await freeze(character.bodyReference.url);
  if(formalVersion&&round>=81){
    const studies=lockedRoles.find(role=>role.role===character.id)?.drawingStudies;
    if(studies?.length!==4)throw new Error('The locked drawing studies are incomplete: '+character.id);
    const directory=`drawing-study/${character.id}`;
    await fs.mkdir(path.join(output,'assets',directory),{recursive:true});
    character.drawingStudies=[];
    for(const study of studies){
      const name=path.basename(study.file);
      if(!/^0[1-4]-[a-z-]+\.png$/.test(name)||study.file!==`ai-reference/${character.id}/drawing-study/${name}`)
        throw new Error('Unexpected drawing study path: '+study.file);
      const bytes=await fs.readFile(path.resolve(root,'../..',study.file));
      if(crypto.createHash('sha256').update(bytes).digest('hex')!==study.sha256)
        throw new Error('The drawing study changed after author lock: '+study.file);
      await fs.writeFile(path.join(output,'assets',directory,name),bytes);
      character.drawingStudies.push({...study,url:`/${relativeBase}/assets/${directory}/${name}`});
    }
  }
  for(const pose of Object.values(character.compatibility?.poses||{}))for(const group of ['layers','anatomy'])for(const key of Object.keys(pose[group]||{}))pose[group][key]=await freeze(pose[group][key]);
}
catalog.snapshot={round,sourceCatalogSha256:crypto.createHash('sha256').update(catalogBytes).digest('hex'),transport:'Immutable local asset copies; source geometry, paint and input hashes unchanged.'};
const snapshotBytes=Buffer.from(JSON.stringify(catalog,null,2)+'\n');await fs.writeFile(path.join(output,'catalog.json'),snapshotBytes);
session.catalogUrl='/'+relativeBase+'/catalog.json';session.reviewsUrl='/'+relativeBase+'/reviews.json';session.catalogSnapshotHash=crypto.createHash('sha256').update(snapshotBytes).digest('hex');
const frozenSession=JSON.stringify(session,null,2)+'\n';
await fs.writeFile(path.join(output,'session.json'),frozenSession);
if(formalVersion)await fs.writeFile(path.join(root,`results/${formalVersion}/scoring/frozen-session.json`),frozenSession);
try{await fs.access(path.join(output,'reviews.json'));}catch{await fs.writeFile(path.join(output,'reviews.json'),'{}\n');}
await fs.writeFile(sessionFile,frozenSession);
await fs.writeFile(path.join(publicRoot,'review-session.json'),frozenSession);
await indexRounds(publicRoot);
console.log(JSON.stringify({round,assets:aliases.size,catalogUrl:session.catalogUrl,nativeHash:session.nativeHash}));

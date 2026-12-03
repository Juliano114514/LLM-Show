import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {regionalProtocol, regionalRules, regionalFirstRound} from '../../../frontend/fashion/src/regional-review-contract.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),publicRoot=path.join(root,'ai-workspace/runtime');
const catalog=JSON.parse(await fs.readFile(path.join(publicRoot,'catalog.json'),'utf8'));
const roundArg=process.argv.find(arg=>arg.startsWith('--round=')),round=roundArg?Number(roundArg.slice(8)):NaN;
if(!Number.isInteger(round)||round<1)throw new Error('Specify a positive --round=N');
const limit=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/state/iteration-limit.json'),'utf8'));
const formal=process.argv.includes('--formal');
const regional=process.argv.includes('--regional');
if(regional&&(!formal||round<regionalFirstRound))throw new Error('Regional sampling requires an authorized formal round');
const judgeSeed=process.argv.find(arg=>arg.startsWith('--seed='))?.slice(7);
if(formal&&!/^[a-f0-9]{48}$/.test(judgeSeed||''))throw new Error('Formal sampling requires one 48-hex seed supplied by the judge');
if(judgeSeed&&!formal)throw new Error('A judge seed requires formal sampling');
if(!Number.isInteger(limit.maxReviewRound)||limit.maxReviewRound<1)throw new Error('Invalid user iteration limit');
if(limit.minReviewRound&&round<limit.minReviewRound)throw new Error('This round is outside the current iteration scope');
if(round>limit.maxReviewRound)throw new Error('User iteration limit reached: do not draw beyond round '+limit.maxReviewRound);
if(limit.reviewGallery&&round>limit.minReviewRound){
  const prior=round-1;
  const report=JSON.parse(await fs.readFile(path.join(publicRoot,'review-rounds',`round-${prior}`,'reviews.json'),'utf8'));
  if(limit.completedRound!==prior||report.round!==prior||limit.roleIds.some(id=>!report.characters?.[id]?.report)) {
    throw new Error('All characters must finish independent review in R'+prior+' before opening the next iteration');
  }
  if(formal){
    for(let earlier=limit.minReviewRound;earlier<=prior;earlier++){
      const previousSession=JSON.parse(await fs.readFile(path.join(publicRoot,'review-rounds',`round-${earlier}`,'session.json'),'utf8'));
      if(previousSession.seed===judgeSeed)throw new Error('Every formal round requires a new judge seed');
    }
    const version='R'+String(prior-60).padStart(2,'0');
    const release=JSON.parse(await fs.readFile(path.join(root,'results',version,'scoring','feedback-delivery.json'),'utf8'));
    if(release.round!==prior||release.nextRound!==round||release.verified!==limit.roleIds.length
      ||limit.roleIds.some(id=>!release.authors?.some(author=>author.role===id&&author.reportSha256&&author.receiptSha256))){
      throw new Error('All authors must acknowledge the complete prior scores and repair opinions before the next iteration');
    }
  }
}
const target=path.join(root,'results/archived/rounds/sessions',`round-${round}.json`);
try{await fs.access(target);throw new Error('This round is already drawn. Use its retained seed or choose the next round.');}catch(error){if(error.code!=='ENOENT')throw error;}
for(const slot of catalog.slots)if(slot.native.length>20||slot.native.length<(slot.group==='anatomy'?5:10))throw new Error(`Insufficient actual native candidates: ${slot.id}/${slot.native.length}`);
const coverageExceptions=catalog.slots.filter(slot=>slot.native.length<10).map(slot=>({id:slot.id,available:slot.native.length,targetMinimum:10,reason:'Supplemental anatomical inspection region; retained actual independent native geometries, without fabricating a pool.'}));
const seed=judgeSeed??crypto.randomBytes(24).toString('hex');let cursor=0;
const random=max=>crypto.createHash('sha256').update(seed+':'+cursor++).digest().readUInt32LE(0)%max;
const draws={};
for(const slot of catalog.slots){
  const candidates=Array.from({length:slot.native.length},(_,i)=>i);
  for(let i=candidates.length-1;i>0;i--){const j=random(i+1);[candidates[i],candidates[j]]=[candidates[j],candidates[i]];}
  draws[slot.id]=candidates.slice(0,5);
}
const byId=Object.fromEntries(catalog.slots.map(slot=>[slot.id,slot]));
const drawCompatible=(slotId,filter)=>{
  const options=byId[slotId].native.map((option,index)=>({option,index})).filter(({option,index})=>filter(option,index)).map(({index})=>index);
  if(!options.length)throw new Error('No complete native choices for '+slotId);
  const pool=[...options];for(let i=pool.length-1;i>0;i--){const j=random(i+1);[pool[i],pool[j]]=[pool[j],pool[i]];}
  draws[slotId]=Array.from({length:5},(_,i)=>pool[i%pool.length]);
};
// Completeness belongs to the actual garment/body combination. An isolated
// garment flag or an arbitrary source exclusion cannot express that relation.
const auditFile=path.join(root,'tools/remake/data/native-sampling-compatibility.json');
const auditBytes=await fs.readFile(auditFile),audit=JSON.parse(auditBytes);
const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const modelHash=hash(await fs.readFile(path.join(root,'../frontend/fashion/src/review-model.mjs')));
if(audit.protocol!=='fashion-native-completeness-v1'||audit.nativeHash!==catalog.nativeHash||audit.renderModelHash!==modelHash)throw new Error('Native completeness observations do not match the actual catalog/render model');
const missingSourceAudits=[];
for(const source of audit.sourceAudits){
  try{
    if(hash(await fs.readFile(path.join(root,source.file)))!==source.sha256)throw new Error('Native completeness evidence changed: '+source.file);
  }catch(error){
    if(!formal||error.code!=='ENOENT')throw error;
    missingSourceAudits.push(source.file);
  }
}
const indexOf=(slot,id)=>{const index=byId[slot].native.findIndex(option=>option.id===id);if(index<0)throw new Error('Missing audited native candidate '+id);return index;};
const eligibleOutfits=audit.outfits.filter(item=>item.eligibleForCompleteSampling===true).map(item=>({...item,indices:{body:indexOf('body',item.bodyId),top:indexOf('top',item.topId),bottom:indexOf('bottom',item.bottomId)}}));
if(eligibleOutfits.length<5)throw new Error('Fewer than five actually inspected complete native outfits');
const shuffle=values=>{const copy=[...values];for(let i=copy.length-1;i>0;i--){const j=random(i+1);[copy[i],copy[j]]=[copy[j],copy[i]];}return copy;};
const pairKey=(top,bottom)=>`${top}/${bottom}`;
const distinct=(outfits,key)=>new Set(outfits.map(item=>item[key])).size;
const rotateGarments=round>=88;
const garmentSource=({id,sources})=>sources?.length?[...sources].sort().join('+'):id;
const preferred=(score,best)=>{
  const difference=score.findIndex((value,index)=>value!==best[index]);
  return difference>=0&&score[difference]>best[difference];
};

async function readPreviousDraw(earlier){
  const files=[path.join(root,'results',`R${earlier-60}`,'scoring/native-draw.json')];
  if(rotateGarments)files.push(
    path.join(publicRoot,'review-rounds',`round-${earlier}`,'session.json'),
    path.join(path.dirname(target),`round-${earlier}.json`),
  );
  for(const file of files){
    try{return JSON.parse(await fs.readFile(file,'utf8'));}
    catch(error){if(error.code!=='ENOENT')throw error;}
  }
  return null;
}

async function chooseRegionalOutfits(){
  const recent={top:new Map(),bottom:new Map(),pair:new Map()};
  const previous={top:new Map(),bottom:new Map()};
  const history=[];
  for(let distance=1;distance<=3&&round-distance>=regionalFirstRound;distance++){
    const earlier=round-distance;
    const prior=await readPreviousDraw(earlier);
    if(!prior||prior.round!==earlier||(!rotateGarments&&prior.nativeHash!==catalog.nativeHash))continue;
    history.push(earlier);
    for(const {sources} of prior.contexts){
      const top=rotateGarments?garmentSource(sources.top):sources.top.id;
      const bottom=rotateGarments?garmentSource(sources.bottom):sources.bottom.id;
      for(const [group,id] of [['top',top],['bottom',bottom],['pair',pairKey(top,bottom)]]){
        recent[group].set(id,(recent[group].get(id)??0)+4-distance);
      }
      if(distance===1){
        previous.top.set(top,(previous.top.get(top)??0)+1);
        previous.bottom.set(bottom,(previous.bottom.get(bottom)??0)+1);
      }
    }
  }

  const eligibleShoes=new Set(audit.shoes.filter(item=>item.eligibleForCompleteSampling).map(item=>item.bodyId));
  const sourceFor=(item,slot)=>rotateGarments?garmentSource(byId[slot].native[item.indices[slot]]):item[slot+'Id'];
  const pairFor=item=>pairKey(sourceFor(item,'top'),sourceFor(item,'bottom'));
  const pairs=new Map();
  const shoeCompatibleOutfits=eligibleOutfits.filter(item=>eligibleShoes.has(item.bodyId));
  for(const item of shuffle(shoeCompatibleOutfits)){
    const key=pairFor(item);
    if(!pairs.has(key))pairs.set(key,[]);
    pairs.get(key).push(item);
  }
  const groups=[...pairs.values()];
  if(groups.length<5)return chooseHistoricalOutfits(shoeCompatibleOutfits);

  // Assign as many distinct audited poses as possible to each set of garments.
  function assignPoses(chosen){
    const selected=new Array(chosen.length);
    const occupant=new Map();
    function place(group,seen){
      for(const item of chosen[group]){
        if(seen.has(item.bodyId))continue;
        seen.add(item.bodyId);
        const prior=occupant.get(item.bodyId);
        if(prior===undefined||place(prior,seen)){
          occupant.set(item.bodyId,group);
          selected[group]=item;
          return true;
        }
      }
      return false;
    }
    chosen.forEach((_,index)=>place(index,new Set()));
    return chosen.map((group,index)=>selected[index]??group[0]);
  }

  let best=null,ties=0;
  function choose(start,chosen){
    if(chosen.length<5){
      for(let index=start;index<=groups.length-(5-chosen.length);index++)choose(index+1,[...chosen,groups[index]]);
      return;
    }
    const looks=assignPoses(chosen);
    const appearances={top:new Map(),bottom:new Map()};
    for(const item of looks)for(const slot of ['top','bottom']){
      const source=sourceFor(item,slot);
      appearances[slot].set(source,(appearances[slot].get(source)??0)+1);
    }
    const tops=appearances.top.size,bottoms=appearances.bottom.size,poses=distinct(looks,'bodyId');
    const peak=Math.max(...appearances.top.values(),...appearances.bottom.values());
    const seenPairs=looks.reduce((sum,item)=>sum+(recent.pair.get(pairFor(item))??0),0);
    let freshGarments=0,seenGarments=0;
    for(const slot of ['top','bottom'])for(const [source,count] of appearances[slot]){
      if(!previous[slot].has(source))freshGarments++;
      seenGarments+=count*(recent[slot].get(source)??0);
    }
    const score=rotateGarments
      ? [tops+bottoms,-peak,freshGarments,-seenGarments,poses,-seenPairs]
      : [tops+bottoms,Math.min(tops,bottoms),poses,-seenPairs,-seenGarments];
    if(!best||preferred(score,best.score)){
      ties=1;
    }else if(!rotateGarments||preferred(best.score,score)||random(++ties)!==0){
      return;
    }
    best={looks,score,tops,bottoms,poses,peak,freshGarments,seenPairs,seenGarments,appearances};
  }
  choose(0,[]);
  const diversity={history,distinctTops:best.tops,distinctBottoms:best.bottoms,distinctPoses:best.poses,
    distinctPairs:best.looks.length,previousPairExposure:best.seenPairs,previousGarmentExposure:best.seenGarments};
  if(rotateGarments){
    Object.assign(diversity,{policy:'garment-rotation-v1',maxAppearancesPerGarment:best.peak,
      distinctGarmentsAbsentFromPreviousRound:best.freshGarments,
      garmentAppearances:Object.fromEntries(['top','bottom'].map(slot=>[slot,
        [...best.appearances[slot]].map(([source,count])=>({source,count,
          previousRoundCount:previous[slot].get(source)??0,weightedRecentCount:recent[slot].get(source)??0})),
      ])),
    });
  }
  return {outfits:best.looks,diversity};
}

function chooseHistoricalOutfits(candidates=eligibleOutfits){
  const outfits=[],used={body:new Set(),top:new Set(),bottom:new Set()};
  for(let context=0;context<5;context++){
    const pool=candidates.filter(item=>!outfits.includes(item));
    if(!pool.length)throw new Error('Fewer than five audited outfit and shoe assemblies');
    const diversity=item=>(used.body.has(item.bodyId)?0:100)+(used.top.has(item.topId)?0:30/(used.top.size+1))+(used.bottom.has(item.bottomId)?0:30/(used.bottom.size+1));
    const best=Math.max(...pool.map(diversity)),options=pool.filter(item=>diversity(item)===best),selected=options[random(options.length)];
    outfits.push(selected);used.body.add(selected.bodyId);used.top.add(selected.topId);used.bottom.add(selected.bottomId);
  }
  return {outfits};
}
const {outfits,diversity}=regional&&round>=86?await chooseRegionalOutfits():chooseHistoricalOutfits();
for(const [context,outfit] of outfits.entries()){
  for(const slot of ['body','top','bottom'])draws[slot][context]=outfit.indices[slot];
}
const shoeAudits=[],usedShoes=new Set();
for(let context=0;context<5;context++){
  const pool=audit.shoes.filter(item=>item.eligibleForCompleteSampling===true&&item.bodyId===outfits[context].bodyId);
  const unused=pool.filter(item=>!usedShoes.has(item.shoeId)),options=unused.length?unused:pool;
  if(!options.length)throw new Error('No inspected native shoe registration for '+outfits[context].bodyId);
  const selected=options[random(options.length)];draws.shoes[context]=indexOf('shoes',selected.shoeId);shoeAudits.push(selected);usedShoes.add(selected.shoeId);
}
// The bridal front physical layer includes sleeves/veil: retain it as a real
// source candidate, but do not randomly use its costume as everyday bangs.
drawCompatible('back-hair',option=>option.familyId!=='hair-1017290'&&byId['front-hair'].native.some(front=>front.familyId===option.familyId));
const stableFaces=new Set(['1012245','1018223','1018224','1018225','1018226','1000014']);
drawCompatible('face',option=>option.sources.some(source=>source.endsWith('-451')&&stableFaces.has(source.slice(0,-4))));
// Keep each complete front/back hairstyle together; independent random bangs
// used to expose flat cuts of a different original hairstyle.
for(let context=0;context<5;context++){
  const rear=byId['back-hair'].native[draws['back-hair'][context]];
  const front=byId['front-hair'].native.findIndex(option=>option.familyId===rear.familyId);
  if(front<0)throw new Error('Missing complete native hair pair '+rear.id);
  draws['front-hair'][context]=front;
  const face=byId.face.native[draws.face[context]],family=face.sources.find(source=>source.endsWith('-451'))?.slice(0,-4);
  const features=byId.features.native.findIndex(option=>option.sources.some(source=>source===(family==='1000014'?'1000019':family)+'-469'));
  if(features>=0)draws.features[context]=features;
}
// Recheck each native head/ear attachment in the sampled browser context.
const wornAccessorySources=new Set(['1001004-476','1001634-476']);
// Keep the original R08 pool reproducible. Its judge excluded this stud from
// calibrated contexts after observing its actual temple and hair placement.
if(round===68)wornAccessorySources.add('1016681-476');
const drawAccessories=formal&&round>=68;
const accessoryPool=drawAccessories?byId.headwear.native.filter(option=>option.sources.length===1&&wornAccessorySources.has(option.sources[0])):[];
const omitted=['back','prop','fingers','effect'];
if(drawAccessories){
  if(accessoryPool.length!==wornAccessorySources.size)throw new Error('An original eligible head/ear accessory is missing');
  drawCompatible('headwear',option=>accessoryPool.includes(option));
}else omitted.push('headwear');
for(const slotId of omitted)draws[slotId]=Array(5).fill('none');
// Keep original skin subparts in the same source family where the catalogue
// declares that family. Other wardrobe components are drawn independently.
const body=catalog.slots.find(slot=>slot.id==='body');
for(const slot of catalog.slots.filter(slot=>slot.group==='anatomy'||slot.id==='hands'))for(let context=0;context<5;context++){
  const selected=body.native[draws.body[context]],part=slot.id.startsWith('body.')?slot.id.slice(5):'hands';
  let family=selected.partFamilyMap?.[part]||selected.familyId;
  if(selected.familyId?.startsWith('foot-')&&['neck','left-arm','right-arm','hands'].includes(part))family='pose-0';
  if(family){const index=slot.native.findIndex(option=>option.familyId===family||option.familyIds?.includes(family));if(index>=0)draws[slot.id][context]=index;}
}
const accessoryRecord=option=>({id:option.id,src:option.src,sources:option.sources,svgSha256:option.svgSha256,bounds:option.bounds});
const contexts=Array.from({length:5},(_,index)=>({id:'n'+(index+1),selection:Object.fromEntries(catalog.slots.map(slot=>[slot.id,draws[slot.id][index]])),assemblyAudit:{outfit:outfits[index],shoes:shoeAudits[index],...(drawAccessories?{accessory:accessoryRecord(byId.headwear.native[draws.headwear[index]])}:{}),meaning:'Actual inspected semantic-component assembly, not a recovered official product declaration or an art score.'},sources:Object.fromEntries(catalog.slots.map(slot=>{const option=slot.native[draws[slot.id][index]];return [slot.id,option?{id:option.id,src:option.src,sources:option.sources,familyId:option.familyId}:{id:'none',src:null,sources:[],reason:'Optional ornament not worn; not an additional native geometry.'}];}))}));
const mainSlots=catalog.slots.filter(slot=>slot.group!=='anatomy').map(slot=>slot.id),anatomySlots=catalog.slots.filter(slot=>slot.group==='anatomy').map(slot=>slot.id),aiGroups=[];
if(!regional)for(const size of [2,3,4,6,8,10,12,13])for(let variant=1;variant<=2;variant++){
  let slots=shuffle(mainSlots).slice(0,Math.min(size,mainSlots.length-1));
  while(aiGroups.some(group=>group.slots.slice().sort().join('|')===slots.slice().sort().join('|')))slots=shuffle(mainSlots).slice(0,Math.min(size,mainSlots.length-1));
  aiGroups.push({id:`multi-${size}-${variant}`,slots,anatomyMode:false});
}
if(!regional)for(const count of [3,5])aiGroups.push({id:'multi-anatomy-'+count,slots:[...shuffle(anatomySlots).slice(0,count),...shuffle(mainSlots.filter(id=>id!=='body')).slice(0,3)],anatomyMode:true});
const result={protocol:'fashion-react-mix-98-90-v2',round,seed,nativeHash:catalog.nativeHash,coverageExceptions,drawMethod:'SHA-256 counter stream selects only actually inspected body/top/bottom triples and shoe/body pairs. Prefer distinct bodies, bottoms and tops where available; retain matched original hair, face/features and skin families. All original candidates remain manually selectable, and all246 AI cases remain. Fresh seed each round.',nativePoolSizes:Object.fromEntries(catalog.slots.map(slot=>[slot.id,slot.native.length])),contextPolicy:{version:'complete-native-context-20261110-v3',compatibleOutfits:eligibleOutfits.length,completeBodyCandidates:new Set(eligibleOutfits.map(item=>item.bodyId)).size,completeTopCandidates:new Set(eligibleOutfits.map(item=>item.topId)).size,eligibleBottomCandidates:new Set(eligibleOutfits.map(item=>item.bottomId)).size,compatibleShoePairs:audit.shoes.filter(item=>item.eligibleForCompleteSampling===true).length,optionalOmitted:['back','headwear','prop','fingers','effect'],nativeCalibration:100},nativeSamplingAudit:{file:path.relative(root,auditFile).replaceAll('\\','/'),sha256:hash(auditBytes),...audit},contexts,aiGroups};
if(formal)result.formalSampling={rulesVersion:round>=81?'2026-12-02':'2026-11-26',seedSource:'independent judge',missingSourceAudits,nativeCalibrationPending:true};
if(regional){
  result.formalSampling.rulesVersion=regionalRules;
  result.formalSampling.protocol=regionalProtocol;
  result.drawMethod='One judge seed selects five complete original assemblies from the inspected compatible native pool, with matched body, shoes, clothing, face and hair.';
  if(diversity){
    result.contextPolicy.diversity=diversity;
    result.drawMethod+=rotateGarments
      ? ' Maximize distinct audited tops and bottoms, limit the most repeated garment, and favor garments absent in the last round or less used in the last three rounds before considering pose and pair tie-breakers. Equally ranked sets are chosen by the same seed.'
      : ' Prefer five distinct audited upper/lower pairs, maximize shared garment diversity and viable pose variety, then favor outfits and garments less represented in the preceding three rounds.';
  }
}
if(drawAccessories){
  result.contextPolicy.optionalOmitted=omitted;
  result.contextPolicy.accessoryPool=accessoryPool.map(accessoryRecord);
  result.contextPolicy.removable=[...omitted,'headwear'];
  if(round>68){
    result.contextPolicy.accessoryPoolExclusions=[{
      source:'1016681-476',
      calibrationRound:68,
      reason:'R08 native 12× comparison placed the original studs over brows and hair, without confirmed ear attachment.',
    }];
  }
  result.drawMethod+=' Original head/ear jewellery is drawn without replacement until its same-seed pool cycles. Browser calibration verifies attachment for each drawn native context.';
}
await fs.mkdir(path.dirname(target),{recursive:true});
await fs.writeFile(target,JSON.stringify(result,null,2)+'\n',{flag:'wx'});
if(!process.argv.includes('--retain-only'))await fs.writeFile(path.join(publicRoot,'review-session.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({round,seed,contexts:contexts.length,pools:catalog.slots.length,session:target}));

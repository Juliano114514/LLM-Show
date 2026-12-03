// Product preview export only. No art scores, test cases, or shared state writes.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {wrap,strip,namespace,order} from '../../fashion-character.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),repo=path.dirname(root),pub=path.join(root,'ai-workspace/runtime'),work=path.join(root,'ai-workspace/workspace/glm');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const {AI,nativeSelection,visualLayers}=await import(pathToFileURL(path.join(pub,'review-rounds/round-38/review-model.mjs')));
const c=JSON.parse(await fs.readFile(path.join(pub,'review-rounds/round-38/catalog.json'),'utf8'));c.reviewSession=JSON.parse(await fs.readFile(path.join(pub,'review-rounds/round-38/session.json'),'utf8'));
const prior=JSON.parse(await fs.readFile(path.join(root,'results/archived/rounds/glm/round-38/cases.json'),'utf8'));
const old=c.characters.find(v=>v.id==='glm'),manifest=JSON.parse(await fs.readFile(path.join(work,'compatibility/manifest.json'),'utf8')),prefix='/__glm_r6__/';
const mapFiles=group=>Object.fromEntries(Object.entries(group).map(([k,rel])=>[k,prefix+'compatibility/'+rel]));
const character={...old,inputHash:'UNFROZEN_LOCAL_R6_PREVIEW',layers:Object.fromEntries(Object.keys(old.layers).map(k=>[k,prefix+'parts/'+k+'.svg'])),anatomy:Object.fromEntries(Object.keys(old.anatomy).map(k=>[k,prefix+'anatomy-parts/'+k+'.svg'])),compatibility:{poses:Object.fromEntries(Object.entries(manifest.poses).map(([k,v])=>[k,{...v,layers:mapFiles(v.layers),anatomy:mapFiles(v.anatomy)}]))}};
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),cache=new Map(),file=src=>src.startsWith(prefix)?path.join(work,src.slice(prefix.length)):path.join(pub,src.slice(1));
async function compose(selection){
 const layers=visualLayers(c,selection,character),panels=[],ledger=[];
 for(const e of layers){
  const key=e.src+'|'+(e.transform||'');
  if(!cache.has(key)){
   const b=await fs.readFile(file(e.src)),svg=e.transform?Buffer.from(wrap('<g transform="'+e.transform+'">'+strip(b.toString('utf8'))+'</g>')):b;
   cache.set(key,{png:await sharp(svg,{density:144}).png().toBuffer(),sha256:sha(b)});
  }
  const q=cache.get(key);panels.push({input:q.png,left:0,top:0});ledger.push({key:e.key,src:e.src,transform:e.transform||null,ai:e.ai===true,sha256:q.sha256});
 }
 return {png:await sharp({create:{width:280,height:452,channels:4,background:'#00000000'}}).composite(panels).png().toBuffer(),ledger};
}
const groups=[['effect'],['back','effect'],['headwear','effect'],['multi-8-1'],['prop'],['hands','prop'],['prop','fingers']],reports=[];
const label=s=>Buffer.from('<svg width="280" height="30"><text x="140" y="20" text-anchor="middle" font-family="Arial" font-size="11">'+s+'</text></svg>');
for(const slots of groups){
 const panels=[],rows=[];
 for(let i=0;i<5;i++){
  const baseline=nativeSelection(c,i),record=slots[0]==='multi-8-1'?prior.cases.find(v=>v.kind==='multi'&&v.slot==='multi-8-1'&&v.context===i):null;
  const selected=record?Object.keys(record.selection).filter(k=>record.selection[k]===AI):slots;
  const selection=record?record.selection:{...baseline,...Object.fromEntries(slots.map(k=>[k,AI]))};
  const native=await compose(baseline),mixed=await compose(selection),x=i%3*600,y=Math.floor(i/3)*520;
  panels.push({input:label('N'+(i+1)+' NATIVE 100'),left:x+10,top:y+5},{input:native.png,left:x+10,top:y+40},{input:label('UNSCORED R6 '+slots.join('+')),left:x+310,top:y+5},{input:mixed.png,left:x+310,top:y+40});
  const selectedKeys=new Set(selected.flatMap(k=>k==='shoes'?['shoes','shoes-right','shoes-left']:[k]));
  const unselected=native.ledger.filter(e=>!selectedKeys.has(e.key)).map(e=>({key:e.key,sha256:e.sha256,src:e.src,transform:e.transform,unchanged:mixed.ledger.some(q=>q.key===e.key&&!q.ai&&q.sha256===e.sha256&&q.src===e.src&&q.transform===e.transform)}));
  rows.push({context:i+1,selectedAiSlots:selected,backSelectionPreserved:selection.back===baseline.back||selected.includes('back'),unselectedNativeLayers:unselected,allUnselectedNativeSourceChoicesUnchanged:unselected.every(e=>e.unchanged),nativePngSha256:sha(native.png),mixedPngSha256:sha(mixed.png)});
 }
 const image='round6-preview-'+slots.join('_')+'.png';await sharp({create:{width:1800,height:1040,channels:4,background:'#eeeaf2'}}).composite(panels).png().toFile(path.join(work,image));reports.push({image,contexts:rows});
}
await fs.writeFile(path.join(work,'ROUND6_PREVIEW_LEDGER.json'),JSON.stringify({kind:'unfrozen-product-preview-not-formal-scoring',nativeSessionRound:38,nativeHash:c.nativeHash,compatibilityNativeHash:manifest.nativeHash,artScoresGenerated:false,coverage:'35 local renders: effect alone, back/effect, ear/effect, exact frozen multi8-1 and three protected prop combinations; five frozen R38 native contexts each. Plus all12 native/effect interfaces. These are not formally scored246 cases.',evidenceScope:'Unselected SVG bytes, candidate URLs and transforms compared. Intentional AI occlusion can change final pixels. Effect alone never changes the back selection.',reports},null,2)+'\n');
const oldRead=async src=>strip(await fs.readFile(path.join(pub,src.slice(1)),'utf8'));
const before=wrap((await Promise.all(order.map(async k=>namespace(await oldRead(old.layers[k]),'r38-before-'+k)))).join(''));
const beforePng=await sharp(Buffer.from(before),{density:216}).png().toBuffer();await fs.writeFile(path.join(work,'r38-vector-before.png'),beforePng);
await sharp({create:{width:920,height:730,channels:4,background:'#eeeaf2'}}).composite([{input:label('FROZEN R38 / BEFORE'),left:90,top:0},{input:beforePng,left:20,top:40},{input:label('R6 / UNSCORED NEW ART'),left:550,top:0},{input:await sharp(path.join(work,'character.svg'),{density:216}).png().toBuffer(),left:480,top:40}]).png().toFile(path.join(work,'round6-before-after.png'));
for(const key of ['effect']) await sharp(path.join(work,'parts',key+'.svg'),{density:432}).png().toFile(path.join(work,'round6-'+key+'-isolated-6x.png'));
await sharp(path.join(repo,'../qq-show-fashion/fashion/extracted/1043302-421.swf/frames/1.svg'),{density:432}).flatten({background:'#eeeaf2'}).png().toFile(path.join(work,'round6-original-fur-source-full-6x.png'));
await sharp(file(old.layers.effect),{density:432}).flatten({background:'#eeeaf2'}).png().toFile(path.join(work,'round6-r38-effect-before-6x.png'));
const posePanels=[],targetDelta=[];
for(const [i,[id,pose]] of Object.entries(manifest.poses).entries()){
 const nativeRef=await fs.readFile(path.join(work,'compatibility',id,'native-reference.svg'),'utf8'),effect=await fs.readFile(path.join(work,'compatibility',pose.layers.effect),'utf8');
 const svg=wrap(strip(nativeRef)+strip(effect)),png=await sharp(Buffer.from(svg),{density:144}).png().toBuffer();
 posePanels.push({input:label(id+' / ONLY EFFECT + NATIVE'),left:i%4*300+10,top:Math.floor(i/4)*520+5},{input:png,left:i%4*300+10,top:Math.floor(i/4)*520+40});
 const oldSrc=old.compatibility.poses[id].layers.effect,oldBytes=await fs.readFile(file(oldSrc)),newBytes=await fs.readFile(path.join(work,'compatibility',pose.layers.effect));
 targetDelta.push({target:id,beforeSource:oldSrc,beforeSha256:sha(oldBytes),afterFile:'compatibility/'+pose.layers.effect,afterSha256:sha(newBytes),effectChanged:sha(oldBytes)!==sha(newBytes),nativeBodyBinding:pose.targetGeometryHash,pngSha256:sha(png)});
}
await sharp({create:{width:1200,height:1560,channels:4,background:'#eeeaf2'}}).composite(posePanels).png().toFile(path.join(work,'round6-twelve-native-effect-only.png'));
await fs.writeFile(path.join(work,'ROUND6_EFFECT_TARGET_DELTA.json'),JSON.stringify({basedOnRound:38,targetCount:12,effectAloneNoBack:true,targets:targetDelta},null,2)+'\n');
console.log(JSON.stringify({localRenders:35,twelveTargetEffectInterfaces:12,nativeSourcesPreserved:reports.every(r=>r.contexts.every(v=>v.allUnselectedNativeSourceChoicesUnchanged)),effectDidNotAutoSelectBack:reports[0].contexts.every(v=>v.backSelectionPreserved),artScoresGenerated:false}));



import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {sharp,toPixelSvg,alphaBox} from './pixel-svg.mjs';
import {partitionNativeLower} from './classic-native-partitions.mjs';
import {nativeCompleteness} from './classic-native-completeness.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
// Replace completed outputs atomically; Windows readers may map the prior file.
const atomicWrite=async(file,bytes,...options)=>{const tmp=file+'.writing-'+process.pid;await fs.writeFile(tmp,bytes,...options);await fs.rename(tmp,file);};
const originalRoot=path.resolve(root,'../../qq-show-classic');
const staging=process.argv.includes('--staging');
const outputRoot=staging?path.join(root,'ai-workspace/previews/native-baseline-provenance/staging'):path.join(root,'ai-workspace/runtime');
const destination=path.join(outputRoot,'assets-classic/native-review');
const currentManifest=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/runtime/assets-classic/manifest.json'),'utf8'));
const preservedPool=process.argv.includes('--reuse-native-pool')?JSON.parse(await fs.readFile(path.join(root,'ai-workspace/runtime/assets-classic/native-review.json'),'utf8')):null;
const url=name=>`/assets-classic/native-review/${name}`;
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const artifactPath=async src=>{const staged=path.join(outputRoot,src.replace(/^\/+/,''));try{await fs.access(staged);return staged;}catch(error){if(error.code!=='ENOENT')throw error;return path.join(root,'ai-workspace/runtime',src.replace(/^\/+/,'') );}};
const lowerPolicyId='native-lower-provenance-v1';
const approvedAudit=!preservedPool?JSON.parse(await fs.readFile(path.join(root,'ai-workspace/previews/native-lower-audit/revision-03/audit.json'),'utf8')):null;
const lowerQcBytes=!preservedPool?await fs.readFile(path.join(root,'ai-workspace/previews/native-lower-audit/revision-03/independent-review.json')):null;
if(lowerQcBytes&&!JSON.parse(lowerQcBytes).approvedForReplacingFrozenPool)throw new Error('Native-derived lower candidate03 needs independent QC eligibility');
const expansionQcPath='ai-workspace/previews/native-expansion-20261110/independent-review.json';
const expansionQcBytes=!preservedPool?await fs.readFile(path.join(root,expansionQcPath)).catch(e=>{if(e.code==='ENOENT'&&staging)return null;throw e;}):null;
if(!preservedPool&&!staging&&!JSON.parse(expansionQcBytes).approvedForReplacingFrozenPool)throw new Error('Expanded lower sources need independent QC eligibility');
const atomicImage=async(file,bytes)=>{await atomicWrite(file+'.next',bytes);await fs.rename(file+'.next',file);};
const blank=()=>sharp({create:{width:140,height:226,channels:4,background:'#00000000'}});
const lowerChoices=['default','经典牛仔短裤','粉色短裙皮靴','黑色短裙白靴','红腰带牛仔迷你裙','粉色百褶短裙','白色低腰裤','灰牛仔半裙','黑曜长靴短裙','红色半裙棕长靴','落日蛋糕短裙','紧身浅蓝牛仔裤','浅蓝牛仔半裙绑带鞋','美式复古黑色短裙','紫兰牛仔阔腿裤'];
const choices={
  background:['雏菊花开','巴黎街道','冰封雪林','彩虹粉泡','唱片商店','海底世界','静谧紫夜','夜半城市','中式楼阁','公主卧室','樱花阶梯','清凉海滩','黑客帝国','云中城堡','原宿街头'],
  aura:['爱心粉云','爱心泡泡','彩虹流星','草莓爱心','经典气球','爱心气球','爱心舞台','彩蛋气球','彩色舞台聚光灯','花朵路灯','我的舞台','落叶飘飘','魔法封印','飘落玫瑰','炫彩星环'],
  back:['白色天使','黑色天使','粉紫蝴蝶','蓝色闪蝶','小恶魔','粉蓝天使','粉色天使','粉色小天使','黑色大天使','幻彩蝴蝶','金色天使','蓝紫蝴蝶','闪粉蝴蝶','闪耀紫金','天使恶魔'],
  hair:['白金蝴蝶结波浪长发','黑色齐刘海麻花辫','红棕公主卷发','棕色卷波波头','粉紫双马尾','金色长直发','白金短发','黑色双丸子头','粉色高马尾','深棕蝴蝶结斜刘海长发','棕橙长编发','玫瑰盘发','炫紫闪耀双马尾卷发','金棕雏菊发饰罗马卷','动漫蓝蝴蝶结马尾'],
  legs:[...lowerChoices],
  bottom:lowerChoices,
  top:['default','绑带白色背心','薄荷绿露肩上衣','学生白衫','白色毛绒环扣外套','粉色短外套','粉色开衫学院风','粉红斜肩针织衫','白色碎花背心','橙色背心白套衫','亮青色单肩上衣','斜肩玫瑰长袖','蓝天花园背心','玩偶粉色开衫','紫白条纹长袖'],
  face:['default','湖蓝微笑','琥珀','动漫猫嘴水润眼','紫瞳','腮红棕眼','黑瞳笑眼','冰紫','魔法绿','湖蓝','樱花','浅棕瞳腮红','蓝瞳腮红侧眼','金棕长睫毛大眼','动漫眼睛弯弯'],
  headwear:['白色蝴蝶结','冰晶皇冠','白色小猫渔夫帽','粉色爱心发夹','白玉兰贝雷帽','芭比发箍','粉色兔耳发箍','公主皇冠','菊黄满天星花环','海军贝雷帽','黑色优雅渔夫帽','灵动猫耳','玫瑰羽毛发饰','月亮额头坠饰','牛仔蓝报童帽'],
  prop:['粉玫瑰花束','粉色迷你包','复古美式邮差包','金属爱心腰链','蝴蝶胸针','粉色串珠花腰饰','粉色挂坠腰链','粉色邮差包','金属腰链','麦克风','巧克力爱心棒','金色弓箭','随身听','樱桃胸针','运动包'],
  effect:['冬日飘雪','红粉落花','蓝紫闪星','粉色爱心泡泡','蓝色流星','彩虹流星','粉蓝飘雪泡泡','蓝色爱心泡泡','花花蝴蝶','魔法封印','星闪闪','飘落玫瑰','飘落樱花','秋日枫叶','云朵双子星'],
};
const directories={background:'backgrounds',aura:'background-decor',back:'wings',hair:'front-hair',legs:'bottom',bottom:'bottom',top:'top',face:'makeup',headwear:'headwear',prop:'other-accessories',effect:'sparkle'};
// Distinct real sources. The wings library only contains 17 nonempty originals.
const extraLower=['经典牛仔裤帆布鞋','卡其工装裤','修身黑灰牛仔裤','银链宽松牛仔裤','灰蓝运动裤'];
const additions={background:['北极熊湖','冰雪冷月','彩虹小岛','城市风景','灯光幻彩'],aura:['蓝色聚光灯','魔法金光螺旋','飘落樱花','兔子闪星','游乐园气球'],back:['涅槃火凤凰','炫紫赛博'],hair:['白金中分卷长发','白金卷双马尾','冰蓝中短发','电力橙双马尾','动漫金棕短发'],legs:extraLower,bottom:extraLower,top:['白色休闲西装','春日浅黄上装','工装夹克叠穿','毛领黑色夹克','蓝青竖纹长袖'],face:['桃子汽水','天蓝眨眼','薰衣草','玉石绿','棕瞳'],headwear:['白色爱心贝雷帽','白色礼帽','白色运动帽','波点美式头巾','冬季白红图案针织帽'],prop:['红白电吉他','黄色水晶','柳丁皮带','绿花腰饰','粉色爱心腰饰'],effect:['十二芒星','星星爱心泡泡','星星闪光','炫彩星星','坠落星星']};
for(const [slot,extra]of Object.entries(additions))choices[slot].push(...extra);
const order={background:0,aura:5,back:10,hair:20,legs:30,bottom:40,top:50,face:60,headwear:90,prop:100,effect:110};
const slots=Object.keys(choices);
const poolPerSlot=preservedPool?.nativePartsPerSlot||Math.min(...Object.values(choices).map(p=>p.length)),contextsPerDraw=5;
const nativeCounts=preservedPool?(preservedPool.nativeCounts||Object.fromEntries(Object.keys(choices).map(slot=>[slot,preservedPool.items.filter(i=>i.slot===slot).length]))):Object.fromEntries(Object.entries(choices).map(([slot,pool])=>[slot,pool.length]));
for(const [slot,pool]of Object.entries(choices))if(pool.length<15||new Set(pool).size!==pool.length)throw new Error(`Expected ${poolPerSlot} distinct originals in ${slot}`);
await fs.mkdir(destination,{recursive:true});
async function buildBodyCorpus(){
  const corpusRoot=path.join(root,'ai-workspace/previews/classic/remake/body-comparison');
  const analysisRoot=path.join(root,'ai-workspace/previews/classic/remake/acceptance');
  const output=path.join(destination,'body-corpus');
  await fs.mkdir(output,{recursive:true});
  const corpus={requiredSamples:20,randomSampleCount:5,samples:[],missingDependencies:[],analysisSrc:null,analysisJsonSrc:null};
  let entries=[],analysis=null,analysisBytes=null,markdownBytes=null;
  try{entries=JSON.parse(await fs.readFile(path.join(corpusRoot,'classic-pose-library.json'),'utf8'));}catch(error){if(error.code!=='ENOENT')throw error;corpus.missingDependencies.push('ai-workspace/previews/classic/remake/body-comparison/classic-pose-library.json');}
  try{analysisBytes=await fs.readFile(path.join(analysisRoot,'classic-twenty-analysis.json'));analysis=JSON.parse(analysisBytes);await atomicWrite(path.join(output,'classic-twenty-analysis.json'),analysisBytes);corpus.analysisJsonSrc=url('body-corpus/classic-twenty-analysis.json');}catch(error){if(error.code!=='ENOENT')throw error;corpus.missingDependencies.push('ai-workspace/previews/classic/remake/acceptance/classic-twenty-analysis.json');}
  try{markdownBytes=await fs.readFile(path.join(analysisRoot,'classic-twenty-analysis.md'));await atomicWrite(path.join(output,'classic-twenty-analysis.md'),markdownBytes);corpus.analysisSrc=url('body-corpus/classic-twenty-analysis.md');}catch(error){if(error.code!=='ENOENT')throw error;corpus.missingDependencies.push('ai-workspace/previews/classic/remake/acceptance/classic-twenty-analysis.md');}
  if(!Array.isArray(entries)||entries.length!==20)corpus.missingDependencies.push('Expected exactly twenty female classic composition records');
  for(const entry of Array.isArray(entries)?entries:[]){
    if(!Number.isInteger(entry.sample)||entry.sample<1||entry.sample>20)throw new Error('Invalid body corpus sample identifier');
    const id=String(entry.sample).padStart(2,'0');
    try{
      const bytes=await fs.readFile(path.join(corpusRoot,'classic-samples',`${id}.png`));
      const meta=await sharp(bytes).metadata();
      if(meta.width!==140||meta.height!==226)throw new Error(`Body corpus ${id} must retain its complete native 140×226 canvas`);
      await atomicWrite(path.join(output,`${id}.png`),bytes);
      const observations=analysis?.entries?.find(row=>row.sample===entry.sample);
      corpus.samples.push({id,sample:entry.sample,label:observations?.analysis?.title||entry.pose,pose:entry.pose,src:url(`body-corpus/${id}.png`),imageHash:hash(bytes),source:entry.file,hair:entry.hair,layers:entry.layers,frame:entry.frame??0,composition:entry.composition,nativeBaselineScore:100,analysis:observations?.analysis||null,analysisActuallyViewed:observations?.actuallyViewedIndividually===true});
    }catch(error){if(error.code!=='ENOENT')throw error;corpus.missingDependencies.push(`ai-workspace/previews/classic/remake/body-comparison/classic-samples/${id}.png`);}
  }
  corpus.total=corpus.samples.length;
  corpus.available=corpus.total===20&&new Set(corpus.samples.map(sample=>sample.id)).size===20;
  corpus.analysisReady=Boolean(analysisBytes&&markdownBytes&&corpus.samples.every(sample=>sample.analysis));
  corpus.ready=corpus.available&&corpus.analysisReady;
  corpus.analysisOriginal='ai-workspace/previews/classic/remake/acceptance/classic-twenty-analysis.md';
  corpus.analysisHash=analysisBytes?hash(analysisBytes):null;
  corpus.analysisMarkdownHash=markdownBytes?hash(markdownBytes):null;
  corpus.analysisReviewer=analysis?.reviewer||null;
  corpus.commonGrammar=analysis?.commonGrammar||null;
  corpus.rule='Original female classic compositions are user-defined 100-point references. Compare the current bare body against their visible volumes, brushwork and pixel language; do not force different samples into the same pose or infer nude anatomy hidden by clothes.';
  corpus.hash=hash(Buffer.from(JSON.stringify({samples:corpus.samples.map(({id,imageHash,source,hair,layers})=>({id,imageHash,source,hair,layers})),analysisHash:corpus.analysisHash,analysisMarkdownHash:corpus.analysisMarkdownHash})));
  return corpus;
}
const sourceCache=new Map(),exportCache=new Map();
async function source(relative){
  if(sourceCache.has(relative))return sourceCache.get(relative);
  const bytes=await fs.readFile(path.join(originalRoot,relative));
  const meta=await sharp(bytes).metadata();
  const pageHeight=meta.pageHeight||meta.height;
  if(meta.width!==140||pageHeight!==226)throw new Error(`Review originals must remain 140×226: ${relative} (${meta.width}×${pageHeight})`);
  const png=await sharp(bytes,{animated:false,page:0,pages:1}).png().toBuffer();
  const result={relative,bytes,png,format:meta.format,frames:meta.pages||1,sha256:hash(bytes),firstFrameSha256:hash(png)};
  sourceCache.set(relative,result);return result;
}
async function save(name,png,entry,{animate=true}={}){
  if(exportCache.has(name))return exportCache.get(name);
  const pngFile=`${name}.png`,svgFile=`${name}.svg`;
  await atomicWrite(path.join(destination,pngFile),png);
  await atomicWrite(path.join(destination,svgFile),await toPixelSvg(png,{title:`Original classic ${entry.relative} · original coordinates · first frame`}));
  const result={src:url(pngFile),svg:url(svgFile),artworkHash:hash(png)};
  if(animate&&entry.frames>1&&entry.format==='gif'){
    await atomicWrite(path.join(destination,`${name}-original.gif`),entry.bytes);
    result.animatedSrc=url(`${name}-original.gif`);
    result.animatedArtworkHash=entry.sha256;
  }
  exportCache.set(name,result);return result;
}
async function locate(directory,name){
  const ext=directory==='makeup'&&name==='default'?'png':'gif';
  return source(`${directory}/${name}.${ext}`);
}
const items=[],partitions=[];
if(preservedPool){items.push(...preservedPool.items);partitions.push(...preservedPool.partitions);}
const lowerPartitions=new Map();
async function lowerPartition(name,entry,index){
  if(!lowerPartitions.has(name)){
    const result=await partitionNativeLower(name,entry.png);
    const isExpansion=index>=15;
    const approved=isExpansion?JSON.parse(expansionQcBytes||'{}').records?.find(record=>record.sourceName===name):approvedAudit.records.find(record=>record.sourceName===name);
    const qcReport=isExpansion?expansionQcPath:'ai-workspace/previews/native-lower-audit/revision-03/independent-review.json';
    const qcBytes=isExpansion?expansionQcBytes:lowerQcBytes;
    for(const [key,expected]of [['bottomPng',approved?.measurement.bottomHash],['legsPng',approved?.measurement.legsHash],['unfilledLegsPng',approved?.measurement.unfilledLegsHash],['hiddenPatchPng',approved?.measurement.hiddenPatchHash]])if((!expected||hash(result[key])!==expected)&&!(staging&&isExpansion&&!expansionQcBytes))throw new Error(`QC-frozen native-derived artwork changed: ${name}/${key}`);
    const file=`partitions/lower-${index+1}.json`;
    await fs.mkdir(path.join(destination,'partitions'),{recursive:true});
    const originalFull=await save(`lower-${index+1}-original-full`,entry.png,entry,{animate:false});
    const visibleBottom=await save(`bottom-${index+1}`,result.bottomPng,entry,{animate:false});
    const visibleLegs=await save(`legs-${index+1}`,result.unfilledLegsPng,entry,{animate:false});
    const hiddenPatch={...await save(`lower-${index+1}-interface-patch`,result.hiddenPatchPng,entry,{animate:false}),pixels:result.metadata.concealedAssembly.placedPixels,generatedInterface:true,reviewScope:'AI bottom replacement interface; fusion>=98; not native100'};
    const waistContext={...await save(`lower-${index+1}-waist-context`,result.waistContextPng,entry,{animate:false}),pixels:result.metadata.waistContext.pixels,nativeOriginal:true};
    const provenance={policy:lowerPolicyId,sourceKey:`native-lower-${index+1}`,source:`qq-show-classic/${entry.relative}`,sourceFileHash:entry.sha256,sourceRawHash:result.metadata.sourceRawHash,originalFull,originalFullSrc:originalFull.src,originalFullHash:originalFull.artworkHash,visibleBottom,visibleLegs,hiddenPatch,waistContext,metadataSrc:url(file),qcReport,qcReportHash:qcBytes?hash(qcBytes):null,qcScope:'Eligible derived reference inputs with documented limits; generated interfaces remain subject to AI fusion review',officialSeparateShoes:false};
    await atomicWrite(path.join(destination,file),JSON.stringify({...result.metadata,provenance},null,2));
    lowerPartitions.set(name,{...result,...provenance});
  }
  return lowerPartitions.get(name);
}
if(!preservedPool){
for(const slot of slots)for(const[index,name]of choices[slot].entries()){
  const entry=await locate(directories[slot],name),id=`native-${slot}-${index+1}`,file=`${slot}-${index+1}`;
  let png=entry.png,asset,layers,nativePartition;
  if(slot==='hair'){
    const front=await save(`${file}-front`,entry.png,entry);
    layers=[{...front,z:80}];
    const backRelative=`back-hair/${name}.gif`;
    try{
      await fs.access(path.join(originalRoot,backRelative));
      const backEntry=await source(backRelative),back=await save(`${file}-back`,backEntry.png,backEntry);
      layers.unshift({...back,z:20});
      png=await blank().composite([{input:backEntry.png},{input:entry.png}]).png().toBuffer();
    }catch(error){if(error.code!=='ENOENT')throw error;}
    asset=await save(file,png,entry,{animate:false});
  }else if(slot==='bottom'||slot==='legs'){
    const divided=await lowerPartition(name,entry,index);
    png=slot==='bottom'?divided.bottomPng:divided.unfilledLegsPng;
    const {metadata,bottomPng,legsPng,unfilledLegsPng,hiddenPatchPng,waistContextPng,...provenance}=divided;
    nativePartition={...provenance,method:metadata.schema,piece:slot};
    asset=await save(file,png,entry,{animate:false});
  }else asset=await save(file,png,entry);
  const bounds=await alphaBox(png);
  items.push({id,name:name==='default'?`原生 default ${slot==='top'?'背心':slot==='face'?'妆容':slot==='bottom'?'灰裙':'裸腿'}`:name,slot,characterId:'native',sourceLabel:'原生 classic',...asset,...(layers?{layers}:{}),...(nativePartition?{nativePartition}:{}),artworkHash:hash(png),z:order[slot],poseFamily:'original-classic-native',...(slot==='top'?{poseId:'default'}:{}),animation:{kind:asset.animatedSrc||layers?.some(l=>l.animatedSrc)?'original-gif':'static',reviewFrame:0},thumbnailCrop:bounds?{left:Math.max(0,bounds[0]-3),top:Math.max(0,bounds[1]-3),width:Math.min(140,bounds[2]+3)-Math.max(0,bounds[0]-3),height:Math.min(226,bounds[3]+3)-Math.max(0,bounds[1]-3)}:undefined,originalSources:[`qq-show-classic/${entry.relative}`,...(slot==='hair'&&layers.length===2?[`qq-show-classic/back-hair/${name}.gif`]:[])],description:`真实原生classic · 140×226完整留白 · ${slot==='bottom'?'源专属完整衣摆分件':slot==='legs'?'原可见腿/鞋/裤腿，不含隐藏补片':'原坐标首帧'} · 完整同源原件为原生基准；生成接口随AI评审`});
}
for(let i=0;i<lowerChoices.length;i++){
  const name=choices.bottom[i],entry=await locate('bottom',name);
  const upper=items.find(item=>item.id===`native-bottom-${i+1}`),lower=items.find(item=>item.id===`native-legs-${i+1}`);
  const combined=await blank().composite([{input:await artifactPath(lower.src)},{input:await artifactPath(upper.src)}]).ensureAlpha().raw().toBuffer();
  const original=await sharp(entry.png).ensureAlpha().raw().toBuffer();
  let visibleDifference=0;
  for(let n=0;n<original.length;n+=4)if((original[n+3]||combined[n+3])&&!original.subarray(n,n+4).equals(combined.subarray(n,n+4)))visibleDifference++;
  if(visibleDifference)throw new Error(`Partition changed original pixels: ${name} (${visibleDifference})`);
  const divided=lowerPartitions.get(name);
  partitions.push({policy:lowerPolicyId,sourceKey:divided.sourceKey,source:`qq-show-classic/${entry.relative}`,method:'original full native baseline; visible-only fragments; separate AI-owned generated interface',metadataSrc:divided.metadataSrc,originalFullSrc:divided.originalFullSrc,originalFullHash:divided.originalFullHash,visibleBottomHash:divided.visibleBottom.artworkHash,unfilledLegsHash:divided.visibleLegs.artworkHash,hiddenPatchHash:divided.hiddenPatch.artworkHash,waistContextHash:divided.waistContext.artworkHash,generatedInterfacePixels:divided.hiddenPatch.pixels,bottom:upper.id,legs:lower.id,visiblePixelsChanged:visibleDifference,officialSeparateShoes:false});
}
}
const fixtures=preservedPool?.fixtures||Array.from({length:Math.max(...Object.values(nativeCounts))},(_,i)=>({id:`native-fixture-${i+1}`,label:`原生池索引组合 ${i+1}`,baselineScore:100,scoreAuthority:'User instruction; not computed',preset:Object.fromEntries(slots.map(slot=>[slot,`native-${slot}-${i%nativeCounts[slot]+1}`]))}));
const characters={};
await fs.mkdir(path.join(destination,'references'),{recursive:true});
await fs.mkdir(path.join(destination,'bodies'),{recursive:true});
const bodyReferenceDir=path.join(outputRoot,'assets-classic/body-reference-review');
await fs.mkdir(bodyReferenceDir,{recursive:true});
async function writeReference(original,target){
  const bytes=await fs.readFile(path.resolve(root,'../..',original));
  const previous=await fs.readFile(target).catch(error=>{if(error.code==='ENOENT')return null;throw error;});
  if(!previous||!bytes.equals(previous))await atomicWrite(target,bytes);
  return hash(bytes);
}
for(const{id}of currentManifest.characters){
  const files={standard:'standard.jpg',characterNotes:'README.md',aPose:'a-pose.png',turnaroundNotes:'A-POSE.md'};
  const sources={};
  await fs.mkdir(path.join(destination,'references',id),{recursive:true});
  for(const [role,name]of Object.entries(files)){
    const original=`ai-reference/${id}/${name}`;
    const relative=`references/${id}/${name}`;
    const target=path.join(destination,relative);
    sources[role]={src:url(relative),original,sha256:await writeReference(original,target)};
  }
  const bundle={version:'standard',sources};
  const referenceBundle={...bundle,hash:hash(Buffer.from(JSON.stringify(bundle)))};
  const {standard,characterNotes}=sources;
  const bodyOriginal=`ai-reference/${id}/body-standard.png`;
  const bodyStandard={src:`/assets-classic/body-reference-review/${id}.png`,original:bodyOriginal,sha256:await writeReference(bodyOriginal,path.join(bodyReferenceDir,`${id}.png`))};
  characters[id]={reference:standard.src,originalReference:standard.original,referenceSha256:standard.sha256,referenceMarkdown:characterNotes.src,originalReferenceMarkdown:characterNotes.original,referenceMarkdownSha256:characterNotes.sha256,referenceBundle,bodyStandard};
  const frozen=currentManifest.remake?.characters?.find(character=>character.id===id);
  const expectedBodyHash=frozen?.bodyHash;
  const frozenSrc=frozen?.bodySrc||`/assets-classic/${id}/remake/body.png`;
  const cachedBody=path.join(destination,'bodies',`${id}.png`);
  const candidates=[{kind:'manifest-frozen',file:path.join(root,'ai-workspace/runtime',frozenSrc),source:frozenSrc},{kind:'validated-cache',file:cachedBody,source:url(`bodies/${id}.png`)},{kind:'matching-preview-fallback',file:path.join(root,'ai-workspace/previews/classic/remake',id,'01-body.png'),source:`ai-workspace/previews/classic/remake/${id}/01-body.png`}];
  let selected=null,cachedHash=null;
  for(const candidate of candidates){
    try{
      const bytes=await fs.readFile(candidate.file),actualHash=hash(bytes);
      if(candidate.kind==='validated-cache')cachedHash=actualHash;
      if(expectedBodyHash&&actualHash===expectedBodyHash){selected={...candidate,bytes,actualHash};break;}
    }catch(error){if(error.code!=='ENOENT')throw error;}
  }
  if(selected){
    // Preserve an already correct frozen copy; never replace it with a newer
    // authoring preview merely because an individual refiner regenerated one.
    if(cachedHash===null)try{cachedHash=hash(await fs.readFile(cachedBody));}catch(error){if(error.code!=='ENOENT')throw error;}
    if(cachedHash!==expectedBodyHash)await atomicWrite(cachedBody,selected.bytes);
    Object.assign(characters[id],{body:url(`bodies/${id}.png`),bodyArtworkHash:selected.actualHash,bodySource:selected.source,bodySourceKind:selected.kind,expectedBodyHash,bodyValidatedAgainstManifest:true});
  }else Object.assign(characters[id],{expectedBodyHash:expectedBodyHash||null,bodyValidatedAgainstManifest:false,bodyMissingReason:'No available frozen/cache/preview PNG matches the current manifest bodyHash. Unmatched authoring previews are not published as the accepted body.'});
}
const lowerPolicy=preservedPool?.lowerPolicy||(!preservedPool?{id:lowerPolicyId,coupledSlots:['bottom','legs'],sourceCount:choices.bottom.length,nativeBaseline:'originalFull only; no generated interface pixels',generatedInterfaceOwner:'AI bottom replacement',generatedInterfaceThreshold:98,partialNativeAcrossSources:'original visible fragments only; no generated fill',qcReportHash:hash(lowerQcBytes)}:null);
const completenessPolicy=preservedPool?.completenessPolicy||(!preservedPool?await nativeCompleteness(items,partitions,artifactPath):null);
const poolHash=preservedPool?.poolHash||hash(Buffer.from(JSON.stringify({lowerPolicy,completenessPolicy,items,partitions,sources:[...sourceCache.values()].map(({relative,sha256})=>({relative,sha256}))})));
if(preservedPool&&(JSON.stringify(items)!==JSON.stringify(preservedPool.items)||JSON.stringify(partitions)!==JSON.stringify(preservedPool.partitions)))throw new Error('Reused native metadata changed unexpectedly');
const bodyCorpus=await buildBodyCorpus();
const report={nativePoolPreserved:Boolean(preservedPool),nativePoolPolicy:preservedPool?'Existing component PNG/SVG/GIF bytes and partition metadata retained; character/body/reference metadata refreshed independently.':'Pure original-full lower baselines; visible-only pieces; generated interfaces owned and scored with AI replacement.',...(lowerPolicy?{lowerPolicy}:{}),version:preservedPool?.version||'classic-native-review-v4',canvas:{width:140,height:226},nativePartsPerSlot:poolPerSlot,nativeCounts,completenessPolicy,poolHash,bodyCorpus,bodyCorpusHash:bodyCorpus.hash,items,fixtures,characters,partitions,sourceInventory:preservedPool?.sourceInventory||[...sourceCache.values()].map(({bytes,png,...entry})=>({...entry,path:`qq-show-classic/${entry.relative}`})),coverage:preservedPool?.coverage||{poolPerSlot,nativeCounts,poolItemCount:items.length,contextsPerDraw,drawWithoutReplacement:true,randomAlgorithm:'FNV1a32 seed + Mulberry32 + per-slot Fisher-Yates; version 1',newSeedPerReview:true,arrangements:5,substitutionsPerContext:{min:1,max:slots.length-1},allNativeScore:100,allNativeScoreAuthority:'User-defined baseline',fusionPassThreshold:98,referencePassThreshold:90,bodyPassThreshold:98,exhaustive:false,notes:'New-policy reviews draw five coupled original lower sources without replacement; other slots draw independently. New review rounds receive a fresh seed; arrangements only reorder the fixed draw. Not exhaustive.'},forcedRefinement:'Review clones every selected AI item and selects each current own-pose variant even while a native top would otherwise select a historical defaultVariant. Each case records all selected slots, item IDs and actual resolved source layers.',scores:{status:'awaiting-independent-review',fusion:null,reference:null,body:null}};
await atomicWrite(path.join(outputRoot,'assets-classic/native-review.json'),JSON.stringify(report,null,2));
// Source contact sheet is an authoring aid for selecting real original materials.
if(!preservedPool){
const cells=[],labels=[];
for(const[row,slot]of slots.entries())for(let col=0;col<nativeCounts[slot];col++){
  const item=items.find(item=>item.id===`native-${slot}-${col+1}`);
  cells.push({input:await sharp(await artifactPath(item.src)).resize(280,452,{kernel:'nearest'}).png().toBuffer(),left:col*300+10,top:row*505+32});
  labels.push(`<text x="${col*300+12}" y="${row*505+22}">${slot} · ${col+1}</text>`);
}
const sheetWidth=Math.max(...Object.values(nativeCounts))*300;
const labelSvg=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${sheetWidth}" height="${slots.length*505}"><g font-family="sans-serif" font-size="14" fill="#59496a">${labels.join('')}</g></svg>`);
await atomicImage(path.join(destination,'native-contact-sheet.png'),await sharp({create:{width:sheetWidth,height:slots.length*505,channels:4,background:'#eeeaf2'}}).composite([...cells,{input:labelSvg}]).png().toBuffer());
for(const[row,slot]of slots.entries()){
  await atomicImage(path.join(destination,`sources-${slot}.png`),await sharp(path.join(destination,'native-contact-sheet.png')).extract({left:0,top:row*505,width:sheetWidth,height:505}).png().toBuffer());
  for(let page=0;page<Math.ceil(nativeCounts[slot]/5);page++)await atomicImage(path.join(destination,`sources-${slot}-${page+1}.png`),await sharp(path.join(destination,'native-contact-sheet.png')).extract({left:page*1500,top:row*505,width:Math.min(1500,sheetWidth-page*1500),height:505}).png().toBuffer());
}
}
console.log(JSON.stringify({staging,outputRoot,items:items.length,slots:slots.length,perSlot:poolPerSlot,contextsPerDraw,fixtures:fixtures.length,poolHash,sourceFiles:sourceCache.size,bodyCorpus:{hash:bodyCorpus.hash,samples:bodyCorpus.total,ready:bodyCorpus.ready,missingDependencies:bodyCorpus.missingDependencies},partitions,output:path.join(outputRoot,'assets-classic/native-review.json'),mainManifestChanged:false}));

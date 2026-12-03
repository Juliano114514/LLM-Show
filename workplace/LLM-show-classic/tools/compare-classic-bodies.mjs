// Visual authoring diagnostics, not a test suite or an automatic aesthetic score.
// Unclothed default torso/hips do not exist in the source library: garment
// envelopes are explicitly identified as proxies rather than invented truth.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {sharp} from './pixel-svg.mjs';
import {doc,escapeXml,layerOrder} from './classic-remake-kit.mjs';
import {resolveClassicLayers} from '../../frontend/classic/src/classic-layers.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const sourceRoot=path.resolve(root,'../../qq-show-classic');
const frozen=process.argv.includes('--frozen');
const requested=process.argv.slice(2).filter(arg=>arg!=='--frozen');
const ids=requested.length?requested:['gpt','deepseek','claude','grok','qwen','gemini','glm'];
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const publicAsset=url=>path.resolve(root,'ai-workspace/runtime',`.${url}`);
const manifestBytes=frozen?await fs.readFile(path.join(root,'ai-workspace/runtime/assets-classic/manifest.json')):null;
const reviewBytes=frozen?await fs.readFile(path.join(root,'ai-workspace/runtime/assets-classic/native-review.json')):null;
const manifest=frozen?JSON.parse(manifestBytes):null,review=frozen?JSON.parse(reviewBytes):null;
const fingerprint=frozen?sha(Buffer.concat([manifestBytes,reviewBytes])):null;
const output=path.join(root,'ai-workspace/previews/classic/remake',frozen?`frozen-body-comparison/${fingerprint.slice(0,20)}`:'body-comparison');
const blank=()=>sharp({create:{width:140,height:226,channels:4,background:'#00000000'}});
const original=await blank().composite(['back-hair/default.gif','bottom/default.gif','top/default.gif','makeup/default.png','front-hair/default.gif'].map(file=>({input:path.join(sourceRoot,file)}))).png().toBuffer();
const bald=await blank().composite(['bottom/default.gif','top/default.gif','makeup/default.png'].map(file=>({input:path.join(sourceRoot,file)}))).png().toBuffer();
const raw=async buffer=>sharp(buffer).ensureAlpha().raw().toBuffer({resolveWithObject:true});
const top=await raw(path.join(sourceRoot,'top/default.gif'));
const bottom=await raw(path.join(sourceRoot,'bottom/default.gif'));
const makeup=await raw(path.join(sourceRoot,'makeup/default.png'));
const poseLibrary=[
  ['白色天使套装.gif','抱臂 · 交叠前臂','白金蝴蝶结波浪长发.gif'],
  ['白色公主裙黄色捧花套装.gif','持花 · 内收双臂','金色长卷发.gif'],
  ['薄荷裙套装.gif','抬手 · 重心偏移','粉紫双马尾.gif'],
  ['蓝白学院风连衣裙.gif','松垂袖臂 · 裙装','黑色齐刘海麻花辫.gif'],
  ['粉色背心蓝裙套装.gif','交叉腿 · 侧重心','红棕斜扎长发.gif'],
  ['灵动开衩裙套装.gif','开衩 · 膝踝转折','金棕波浪长发.gif'],
  ['深蓝一字肩连衣裙.gif','露肩 · 低位交手','黑色侧扎长羊毛卷.gif'],
  ['翩翩起舞套装.gif','舞姿 · 外展手臂','红棕公主卷发.gif'],
  ['白色碎花吊带牛仔套装.gif','手持包 · 修长下肢','深棕梨花头.gif'],
  ['紫色礼裙花束套装.gif','礼裙持花 · 侧收前臂','金棕雏菊发饰罗马卷.gif'],
  ['薄荷绿套装坐姿.gif','坐姿 · 屈髋屈膝','棕色卷波波头.gif'],
  ['抹茶旗袍坐姿.gif','旗袍坐姿 · 侧身','棕咖黄月季发饰盘发.gif'],
  ['黄色短袖短裙爱心坐姿.gif','休闲坐姿 · 折叠双腿','黑色双丸子头.gif'],
  ['浅粉礼裙花朵坐姿套装.gif','礼裙坐姿 · 裙褶包体','粉色高马尾.gif'],
  ['秋千白色薄纱裙套装.gif','秋千 · 抬臂与悬垂','深棕蝴蝶结斜刘海长发.gif'],
  ['吊带牛仔裤麦克风套装.gif','持麦 · 裸肩长裤','酒红双马尾.gif'],
  ['高开衩朱砂红旗袍.gif','旗袍 · 腰胯开衩','玫瑰盘发.gif'],
  ['背心紫短裙白长靴套装.gif','短裙长靴 · 腿部重心','动漫蓝蝴蝶结马尾.gif'],
  ['白色短外套牛仔短裙套装.gif','短外套 · 斜腿与层叠腰线','棕橙长编发.gif'],
  ['蝴蝶仙子套装.gif','仙子 · 双手收腰','炫紫闪耀双马尾卷发.gif'],
];
const classicPoses=[];
for(const[file,pose,hair]of poseLibrary){
  const layers=[];
  const back=`back-hair/${hair}`;
  try{await fs.access(path.join(sourceRoot,back));layers.push(back);}catch(error){if(error.code!=='ENOENT')throw error;}
  layers.push(`outfit/${file}`,'makeup/default.png',`front-hair/${hair}`);
  const png=await blank().composite(layers.map(file=>({input:path.join(sourceRoot,file)}))).png().toBuffer();
  classicPoses.push({sample:classicPoses.length+1,file:`qq-show-classic/outfit/${file}`,hair:`qq-show-classic/front-hair/${hair}`,pose,layers:layers.map(file=>`qq-show-classic/${file}`),png});
}
if(frozen)for(const entry of classicPoses){
  const sample=review.bodyCorpus.samples.find(row=>String(row.id).padStart(2,'0')===String(entry.sample).padStart(2,'0'));
  if(!sample||sha(entry.png)!==sample.imageHash)throw new Error(`Original corpus image differs from the frozen review: ${entry.sample}`);
}
const skinColors=new Set(['df9045','fbdabb','fdc68f','fee8cf','fde7cf','fdc58e','e09248','fcd5ac','fcb776','ffdcb3']);
const hex=(data,i)=>[data[i],data[i+1],data[i+2]].map(v=>v.toString(16).padStart(2,'0')).join('');
function runsAt(image,y,{skin=false,left=0,right=140}={}){
  const runs=[];let start=-1;
  for(let x=left;x<=right;x++){
    const i=(y*image.info.width+x)*4;
    const on=x<right&&image.data[i+3]>128&&(!skin||skinColors.has(hex(image.data,i)));
    if(on&&start<0)start=x;
    if(!on&&start>=0){runs.push({left:start,right:x-1,width:x-start});start=-1;}
  }
  return runs;
}
function palette(image,region){
  const colors=new Map();let count=0,exactDefaultCount=0;
  for(let y=region.top;y<region.top+region.height;y++)for(let x=region.left;x<region.left+region.width;x++){
    const i=(y*image.info.width+x)*4;if(image.data[i+3]<=128)continue;
    const color=hex(image.data,i),r=image.data[i],g=image.data[i+1],b=image.data[i+2];
    // Report only a broad warm skin-color region, excluding neutral underclothes.
    if(r<130||r-g<12||g-b<12)continue;
    count++;if(skinColors.has(color))exactDefaultCount++;
    colors.set(color,(colors.get(color)||0)+1);
  }
  return {opaqueWarmPixels:count,exactDefaultPalettePixels:exactDefaultCount,exactDefaultPaletteFraction:count?Number((exactDefaultCount/count).toFixed(4)):null,dominant:[...colors].sort((a,b)=>b[1]-a[1]).slice(0,12).map(([color,pixels])=>({color:`#${color}`,pixels}))};
}
function silhouette(image){
  const bytes=Buffer.from(image.data);
  for(let i=0;i<bytes.length;i+=4){bytes[i]=105;bytes[i+1]=84;bytes[i+2]=136;}
  return sharp(bytes,{raw:image.info}).png().toBuffer();
}
const textSvg=(width,height,markup)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><g font-family="Microsoft YaHei,sans-serif" font-size="14" fill="#544461">${markup}</g></svg>`);
async function sheet(filename,width,height,cells,labels,background='#f0edf4'){
  await sharp({create:{width,height,channels:4,background}}).composite([...cells,{input:textSvg(width,height,labels)}]).png().toFile(filename);
}
await fs.mkdir(output,{recursive:true});
await fs.writeFile(path.join(output,'rubric.json'),JSON.stringify({
  purpose:'Independent qualitative review against default AND actual clothed classic QQ Show in diverse poses. The decisive question is whether the default body has adopted the standard illustration pose. A score is not a mathematical percentage of reconstruction accuracy.',
  passThreshold:90,
  directlyComparableMeasurementTolerancePercent:5,
  perceptualTolerance:'User requests no perceptible difference above 5%; perception cannot be objectively converted to a percentage. Independent review must enumerate visible differences without inventing a similarity rate.',
  dimensions:[{id:'proportions',weight:30,description:'Head/body proportions, torso envelope and actual visible limb volumes; representative directly comparable thicknesses within 5%.'},{id:'naturalContours',weight:20,description:'Continuous shoulders, elbows, wrists, hips, knees and ankles; no stick segments or ball joints.'},{id:'pixelBrushwork',weight:15,description:'Default-like fine dark edges, native pixel cadence, clustered highlights and no muddy scaling.'},{id:'skinAndLight',weight:15,description:'Source-derived warm contour and small skin planes, coherent upper/lower body lighting.'},{id:'uniformity',weight:10,description:'Consistent limb thickness and contour density, no abrupt patch seams or uneven deformation.'},{id:'referencePose',weight:10,description:'The standard illustration gesture and weight distribution expressed on the classic body.'}],
  gates:['No hard claim of 100% based on a subjective score.','Known >5% directly comparable anatomical-width deviation requires revision, even if total score would pass.','Clothed torso/hip envelopes cannot be labelled measured naked anatomy.','Every character must be reviewed against all twenty female classic samples, not only a subset.','No score is generated by this script: an independent reviewer must inspect the images and evidence.'],
  requiredVisualEvidence:['comparison-native.png','comparison-4x.png','regional-comparison-6x.png','context-review.png','../classic-pose-library.png','Corresponding full standard-proportion reference illustration'],
},null,2));
const libraryCells=[],libraryLabels=[];
for(const[n,entry]of classicPoses.entries()){
  const col=n%5,row=Math.floor(n/5);
  libraryCells.push({input:await sharp(entry.png).resize(280,452,{kernel:'nearest'}).png().toBuffer(),left:col*300+10,top:row*520+45});
  libraryLabels.push(`<text x="${col*300+12}" y="${row*520+23}" font-size="12">${escapeXml(entry.pose)}</text>`);
}
await sheet(path.join(output,'classic-pose-library.png'),1500,2080,libraryCells,libraryLabels.join(''));
await fs.mkdir(path.join(output,'classic-samples'),{recursive:true});
for(const entry of classicPoses){await fs.writeFile(path.join(output,'classic-samples',`${String(entry.sample).padStart(2,'0')}.png`),entry.png);await sharp(entry.png).resize(560,904,{kernel:'nearest'}).flatten({background:'#f0edf4'}).png().toFile(path.join(output,'classic-samples',`${String(entry.sample).padStart(2,'0')}-4x.png`));}
await fs.writeFile(path.join(output,'classic-pose-library.json'),JSON.stringify(classicPoses.map(({png,...entry})=>({...entry,composition:'Curated combination of real original female outfit, matching back hair if present, original default makeup, and a different original front hairstyle. No added default limbs; not claimed an original official bundled outfit.',frame:0})),null,2));
const baseline={source:'qq-show-classic actual source pixels',alphaThreshold:128,headRows:[55,65,70,75,80,84].map(y=>({y,runs:runsAt(makeup,y)})),upperBodyRows:[90,94,98,100,105,110,115,122,128].map(y=>({y,whole:runsAt(top,y),skinOnly:runsAt(top,y,{skin:true})})),legRows:[145,148,150,156,160,165,170,176,180,190,196,200,210].map(y=>({y,runs:runsAt(bottom,y,{left:40,right:95})})),skin:palette(bottom,{left:40,top:145,width:55,height:67}),limitations:'Default top/bottom include clothes. Torso and hip widths are garment envelope proxies. Different limb angles make horizontal scan widths incomparable to normal thickness without pose mapping.'};
await fs.writeFile(path.join(output,'default-metrics.json'),JSON.stringify(baseline,null,2));
const overview=[];
for(const [n,id]of ids.entries()){
  if(!/^[a-z]+$/.test(id))throw new Error('Invalid local character ID');
  const applied=frozen?manifest.remake.characters.find(row=>row.id===id):null;
  if(frozen&&!applied)throw new Error(`No frozen runtime character: ${id}`);
  const remake=frozen?{landmarks:applied.landmarks,references:[review.characters[id].originalReference]}:(await import(pathToFileURL(path.join(root,'tools/classic-remake',`${id}.mjs`)))).remake;
  const directory=path.join(output,id);await fs.mkdir(directory,{recursive:true});
  const current=frozen?await fs.readFile(publicAsset(applied.bodySrc)):await sharp(Buffer.from(doc(remake.body))).png().toBuffer(),image=await raw(current);
  if(frozen&&sha(current)!==applied.bodyHash)throw new Error(`Frozen body hash mismatch: ${id}`);
  if(frozen)await fs.writeFile(path.join(directory,'frozen-body.png'),current);
  const labels=['真实 default 五层','default 去发 · 含原上衣／裙','当前专属素体','default 外轮廓 · 含衣','当前素体外轮廓'];
  const images=[original,bald,current,await silhouette(await raw(bald)),await silhouette(image)];
  const cells=[];
  for(const [i,png]of images.entries())cells.push({input:await sharp(png).resize(560,904,{kernel:'nearest'}).png().toBuffer(),left:i*580+10,top:48});
  await sheet(path.join(directory,'comparison-4x.png'),2900,990,cells,labels.map((s,i)=>`<text x="${i*580+16}" y="27">${escapeXml(s)}</text>`).join(''));
  const native=[];
  for(const [i,png]of [original,bald,current].entries())native.push({input:png,left:i*170+15,top:42});
  await sheet(path.join(directory,'comparison-native.png'),510,300,native,labels.slice(0,3).map((s,i)=>`<text x="${i*170+10}" y="24" font-size="11">${escapeXml(s)}</text>`).join(''));
  const crops=[{name:'头颈 · 眼线和下颌／新素体仅形体',left:44,top:46,width:52,height:49},{name:'肩肘腕 · 同比例看曲线和粗细',left:27,top:85,width:95,height:64},{name:'腰胯 · default为衣料包络，非裸模',left:48,top:112,width:45,height:40},{name:'大腿膝踝 · 看体积、色面和笔触',left:42,top:142,width:55,height:72}];
  const cropCells=[],cropLabels=[];
  for(const [row,crop]of crops.entries()){
    const {name,...region}=crop;
    for(const [column,png]of [bald,current].entries())cropCells.push({input:await sharp(png).extract(region).resize(region.width*6,region.height*6,{kernel:'nearest'}).png().toBuffer(),left:column*650+25,top:row*480+36});
    cropLabels.push(`<text x="20" y="${row*480+24}">${escapeXml(name)} · 左 default / 右 ${id}</text>`);
  }
  await sheet(path.join(directory,'regional-comparison-6x.png'),1300,1920,cropCells,cropLabels.join(''));
  const metrics={id,landmarks:remake.landmarks,scanlinesAreNotPoseNormalized:true,headRows:[55,65,70,75,80,84].map(y=>({y,runs:runsAt(image,y,{left:44,right:96})})),upperBodyRows:[90,94,98,100,105,110,115,122,128].map(y=>({y,runs:runsAt(image,y)})),legRows:baseline.legRows.map(({y})=>({y,runs:runsAt(image,y,{left:35,right:110})})),skin:palette(image,{left:35,top:145,width:75,height:67}),baseline:'../default-metrics.json',scoring:'No inferred percentage or automatic score. See independent review.json and calibrated normal-width observations.'};
  await fs.writeFile(path.join(directory,'metrics.json'),JSON.stringify(metrics,null,2));
  await fs.writeFile(path.join(directory,'default.png'),original);
  const complete=frozen?await blank().composite(resolveClassicLayers(manifest,manifest.characters.find(row=>row.id===id).preset,{excludeSlots:['background','aura','effect']}).map(layer=>({input:publicAsset(layer.src)}))).png().toBuffer():await sharp(Buffer.from(doc(layerOrder.map(name=>remake.layers[name]).join('')))).png().toBuffer();
  if(frozen&&sha(complete)!==applied.completeHash)throw new Error(`Canonical per-layer complete hash mismatch: ${id}`);
  if(frozen)await fs.writeFile(path.join(directory,'frozen-inputs.json'),JSON.stringify({id,bodyHash:applied.bodyHash,completeHash:applied.completeHash,bodySource:applied.bodySrc,bodyCorpusHash:review.bodyCorpus.hash,source:'Frozen public PNGs and shared runtime layer resolver; no author module imported',automaticAestheticScore:false},null,2));
  const ref=remake.references.find(file=>file.includes('normal-zipzippipe'));
  const contextCells=[],contextLabels=[];
  for(const[i,png]of[original,bald,current,complete].entries()){
    contextCells.push({input:await sharp(png).resize(280,452,{kernel:'nearest'}).png().toBuffer(),left:i*300+10,top:42});
    contextLabels.push(`<text x="${i*300+12}" y="24" font-size="12">${escapeXml(['原始default','default含衣包络','专属素体 · 核心评分','同素体着装'][i])}</text>`);
  }
  if(ref){contextCells.push({input:await sharp(path.resolve(root,'..',ref)).resize(280,452,{fit:'contain',background:'#ffffff'}).png().toBuffer(),left:1210,top:42});contextLabels.push('<text x="1212" y="24" font-size="12">标准比例立绘 · 动作依据</text>');}
  const choices={gpt:[0,5,7,4,8],deepseek:[2,3,1,4,8],claude:[1,3,0,4,5],grok:[2,6,7,4,8],qwen:[1,2,8,3,5],gemini:[2,4,6,7,5],glm:[0,1,3,4,8]}[id];
  for(const[col,index]of choices.entries()){
    const entry=classicPoses[index];
    contextCells.push({input:await sharp(entry.png).resize(280,452,{kernel:'nearest'}).png().toBuffer(),left:col*300+10,top:560});
    contextLabels.push(`<text x="${col*300+12}" y="540" font-size="12">经典库：${escapeXml(entry.pose)}</text>`);
  }
  await sheet(path.join(directory,'context-review.png'),1500,1040,contextCells,contextLabels.join(''));
  const corpusCells=[],corpusLabels=[];
  for(const[n,entry]of classicPoses.entries()){
    const col=n%5,row=Math.floor(n/5),left=col*600,top=row*520;
    corpusCells.push({input:await sharp(entry.png).resize(280,452,{kernel:'nearest'}).png().toBuffer(),left:left+10,top:top+42},{input:await sharp(current).resize(280,452,{kernel:'nearest'}).png().toBuffer(),left:left+310,top:top+42});
    corpusLabels.push(`<text x="${left+12}" y="${top+24}" font-size="12">#${entry.sample} ${escapeXml(entry.pose)} / ${id} 素体</text>`);
  }
  await sheet(path.join(directory,'all-twenty-comparison.png'),3000,2080,corpusCells,corpusLabels.join(''));
  // Four smaller plates keep native pixel detail legible without viewer resizing.
  for(let row=0;row<4;row++)await sharp(path.join(directory,'all-twenty-comparison.png')).extract({left:0,top:row*520,width:3000,height:520}).png().toFile(path.join(directory,`twenty-comparison-${row+1}.png`));
  overview.push({input:await sharp(current).resize(280,452,{kernel:'nearest'}).png().toBuffer(),left:(n+1)*300+10,top:40});
}
const width=(ids.length+1)*300;
overview.unshift({input:await sharp(bald).resize(280,452,{kernel:'nearest'}).png().toBuffer(),left:10,top:40});
await sheet(path.join(output,'all-bodies.png'),width,520,overview,`<text x="15" y="24">DEFAULT（原衣包络）</text>${ids.map((id,n)=>`<text x="${(n+1)*300+15}" y="24">${id.toUpperCase()} · 专属素体</text>`).join('')}`);
if(frozen)await fs.writeFile(path.join(output,'frozen-inputs.json'),JSON.stringify({fingerprint,characters:ids,manifestHash:sha(manifestBytes),nativeReviewHash:sha(reviewBytes),poolHash:review.poolHash,bodyCorpusHash:review.bodyCorpus.hash,allTwentyOriginalImagesVerified:true,authorModulesImported:false,automaticAestheticScore:false},null,2));
console.log(JSON.stringify({directory:output,characters:ids,frozenRuntimeOnly:frozen,fingerprint,defaultMeasured:true,automaticAestheticScore:false,independentReviewRequired:true}));

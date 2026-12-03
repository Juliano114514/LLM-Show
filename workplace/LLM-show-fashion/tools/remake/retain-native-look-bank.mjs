import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';

// Supplement the twenty raw SWF frames with twenty complete, reproducible
// native wardrobe combinations. These are assemblies, not twenty source sets.
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const publicRoot=path.join(root,'ai-workspace/runtime');
const output=path.join(root,'ai-workspace/workspace/reference-20-looks');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
try{await fs.access(path.join(output,'manifest.json'));throw new Error('Native look bank already retained');}catch(error){if(error.code!=='ENOENT')throw error;}
await fs.mkdir(path.join(output,'layers'),{recursive:true});
const looks=[],panels=[],pngHashes=new Set();let nativeHash;
for(const [round,id] of [[2,'gpt'],[3,'claude'],[4,'grok'],[5,'gpt']]){
 const sourceRoot=path.join(root,'results/archived/rounds',id,'round-'+round);
 const evidenceBytes=await fs.readFile(path.join(sourceRoot,'cases.json'));
 const evidence=JSON.parse(evidenceBytes),session=evidence.reviewSession;
 nativeHash??=evidence.nativeHash;if(nativeHash!==evidence.nativeHash)throw new Error('Different native catalogs');
 const catalog=JSON.parse(await fs.readFile(path.join(publicRoot,`review-rounds/round-${round}/catalog.json`),'utf8'));
 for(let context=0;context<5;context++){
  const entry=evidence.cases.find(item=>item.context===context&&item.kind==='single'&&item.slot==='back');
  if(!entry?.nativePng||entry.nativeLayers.some(layer=>layer.origin!=='native'))throw new Error('Missing all-native baseline');
  const png=await fs.readFile(path.join(sourceRoot,entry.nativePng));
  if(sha(png)!==entry.nativePngSha256||pngHashes.has(sha(png)))throw new Error('Changed or duplicate native look');
  pngHashes.add(sha(png));
  const index=looks.length+1,lookId='native-'+String(index).padStart(2,'0'),image=lookId+'.png';
  await fs.writeFile(path.join(output,image),png);
  const layers=[];
  for(const layer of entry.nativeLayers){
   const bytes=await fs.readFile(path.resolve(publicRoot,'.'+layer.src));
   if(sha(bytes)!==layer.sha256)throw new Error('Changed frozen layer '+layer.src);
   const local='layers/'+layer.sha256+'.svg';await fs.writeFile(path.join(output,local),bytes);layers.push({...layer,local});
  }
  const selection=session.contexts[context].selection;
  const sources=catalog.slots.filter(slot=>slot.group!=='anatomy').map(slot=>({slot:slot.id,...slot.native[selection[slot.id]]}));
  looks.push({id:lookId,image,pngSha256:sha(png),round,context:context+1,seed:session.seed,nativeCalibration:100,selection,sources,layers,retainedFrom:path.relative(root,path.join(sourceRoot,entry.nativePng)).replaceAll(path.sep,'/'),casesSha256:sha(evidenceBytes),renderModelHash:evidence.renderModelHash});
  const x=(index-1)%5*300,y=Math.floor((index-1)/5)*510;
  const label=Buffer.from(`<svg width="300" height="36"><text x="150" y="23" text-anchor="middle" font-family="Arial" font-size="12">${lookId} / R${round} N${context+1} / ORIGINAL 100</text></svg>`);
  panels.push({input:label,left:x,top:y+2},{input:png,left:x+10,top:y+44});
 }
}
await sharp({create:{width:1500,height:2040,channels:4,background:'#eeebf2'}}).composite(panels).png().toFile(path.join(output,'all-native-20.png'));
await fs.writeFile(path.join(output,'manifest.json'),JSON.stringify({protocol:'fashion-native-look-bank-1',nativeHash,count:looks.length,scope:'Twenty distinct complete all-native wardrobe combinations retained from frozen rounds 2–5, including the exact original layered files and shoe registration. Native100 is the user-defined calibration. These are not twenty independently recovered complete original outfit SWFs and do not replace the twenty raw-source frame bank. No AI score is generated.',looks},null,2)+'\n');
await fs.writeFile(path.join(output,'README.md'),'# 二十套完整原生搭配补充参照\n\n直接留取R2–5各五组真实原生组合，共20个不同PNG；保留当时随机seed、选择、逐层SVG/SHA、原SWF来源及鞋绑定。原生100是用户定义的校准。\n\n这是20套由原生部件组成的完整换装参照，不是20个新发现的原始完整套装SWF，也不覆盖/改写reference-20中的20原始SWF首帧、历史评分或冻结输入。它补足原始局部样例不能单独展示完整发型/服装/体态语境的问题；适合逐部件临摹分析、短裙/长裙/持物/错步等反例复核。每位新稿的艺术得分仍须独立看当前组合，不从此脚本产生。\n');
console.log(JSON.stringify({completeNativeCombinations:looks.length,distinctPngs:pngHashes.size,nativeHash,frozenInputsChanged:false,artScore:false}));

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,namespace,wrap} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),pub=path.join(root,'ai-workspace/runtime'),repo=path.dirname(root);
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp'),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const input=path.join(root,'results/archived/rounds/qwen/round-15/cases.json'),out=path.join(root,'ai-workspace/workspace/qwen/revision-5/regressions'),compatRoot=path.join(root,'ai-workspace/workspace/qwen/compatibility');
const c=JSON.parse(await fs.readFile(input,'utf8')),m=JSON.parse(await fs.readFile(path.join(compatRoot,'manifest.json'),'utf8'));
const groups=['body','hands','fingers','back-hair','top','bottom','front-hair','prop','shoes','headwear','pair-top_hands','pair-hands_prop','pair-top_bottom','pair-back-hair_front-hair','multi-8-2','multi-13-1','multi-anatomy-5'];
await fs.mkdir(out,{recursive:true});const report={purpose:'Artist regression images on the exact frozen round15 native contexts and layer ordering, not independent art scores',sourceRound:15,sourceCaseManifestSha256:sha(await fs.readFile(input)),sourceInputHash:c.inputHash,sourceSeed:c.seed,newCompatibilitySha256:sha(await fs.readFile(path.join(compatRoot,'manifest.json'))),cases:[]};
for(const group of groups){
 const tiles=[];
 for(let n=1;n<=5;n++){
  const id=`qwen--r15--${group}--n${n}`,entry=c.cases.find(e=>e.id===id);if(!entry)throw Error('Missing case '+id);
  const layers=[],provenance=[];
  for(const [i,layer] of entry.layers.entries()){
   let file;
   if(layer.origin==='ai'){
    const pose=m.poses[entry.selection.__pose],key=layer.key.startsWith('body.')?layer.key.slice(5):layer.key,kind=layer.key.startsWith('body.')?'anatomy':'layers';
    file=pose?path.join(compatRoot,pose[kind][key]):path.join(root,'ai-workspace/workspace/qwen',kind==='anatomy'?'anatomy-parts':'parts',key+'.svg');
   }else file=path.join(pub,layer.src.replace(/^\//,''));
   const bytes=await fs.readFile(file),hash=sha(bytes);
   if(layer.origin!=='ai'&&hash!==layer.sha256)throw Error('Frozen native changed '+id+'/'+layer.key);
   const svg=namespace(strip(bytes.toString()),'qwr3-reg-'+i);
   layers.push(`<g${layer.transform?` transform="${layer.transform}"`:''}>${svg}</g>`);provenance.push({key:layer.key,origin:layer.origin,source:file,sha256:hash,transform:layer.transform||null});
  }
  const svg=wrap(layers.join('')),file=path.join(out,id+'.svg');await fs.writeFile(file,svg);const ai=await sharp(Buffer.from(svg),{density:144}).png().toBuffer();await fs.writeFile(file.replace('.svg','.png'),ai);
  const native=await fs.readFile(path.join(root,'results/archived/rounds/qwen/round-15',entry.png.replace('.png','-native.png')));
  const i=n-1,x=(i%3)*600,y=Math.floor(i/3)*510;tiles.push({input:native,left:x,top:y+28},{input:ai,left:x+300,top:y+28});
  const title=Buffer.from(`<svg width="600" height="28"><text x="300" y="19" text-anchor="middle" font-family="Arial" font-size="13" fill="#51425e">N${n} native100 / new Qwen — ${group}</text></svg>`);tiles.push({input:title,left:x,top:y});
  report.cases.push({caseId:id,selection:entry.selection,newSvgSha256:sha(svg),layers:provenance});
 }
 await sharp({create:{width:1800,height:1040,channels:4,background:'#eee9f2'}}).composite(tiles).png().toFile(path.join(out,group+'.png'));
 console.log(group+' / 5 frozen-native regressions rendered');
}
const allAiEntry=c.cases.find(e=>e.id==='qwen--r15--all-ai');
if(!allAiEntry)throw Error('R15 allAI case missing');
const currentCharacter=await fs.readFile(path.join(root,'ai-workspace/workspace/qwen/character.svg'));
const allAiPng=await sharp(currentCharacter,{density:144}).png().toBuffer();
await fs.writeFile(path.join(out,'all-ai.png'),allAiPng);
const oldNative=await fs.readFile(path.join(root,'results/archived/rounds/qwen/round-15',allAiEntry.png.replace('.png','-native.png')));
const reference=await sharp(path.join(root,'ai-workspace/resources/references/qwen.jpg')).resize(280,452,{fit:'contain',background:'#fff'}).png().toBuffer();
await sharp({create:{width:900,height:490,channels:4,background:'#eeebf2'}}).composite([{input:reference,left:10,top:30},{input:oldNative,left:310,top:30},{input:allAiPng,left:610,top:30}]).png().toFile(path.join(out,'identity-native-current.png'));
report.fullAiRegression={caseId:allAiEntry.id,newStandardSvgSha256:sha(currentCharacter),scope:'FullAI uses actual standard character, not native target variants; frozen native case context preserved.'};
const studyRoot=path.join(root,'results/archived/rounds/qwen/round-15/standard-study'),previousStudy=JSON.parse(await fs.readFile(path.join(studyRoot,'study.json'),'utf8')),preview=path.join(out,'../standard-study');
await fs.mkdir(preview,{recursive:true});
const currentBytes=await fs.readFile(path.join(root,'ai-workspace/workspace/qwen/mannequin.svg')),current=await sharp(currentBytes,{density:144}).png().toBuffer();await fs.writeFile(path.join(preview,'standard-mannequin.png'),current);
const label=(s)=>Buffer.from(`<svg width="280" height="30"><text x="140" y="20" text-anchor="middle" font-family="Arial" font-size="11" fill="#51425e">${s}</text></svg>`);
async function board(file,pairs){const tiles=[];for(let i=0;i<pairs.length;i++){const x=i%3*600,y=Math.floor(i/3)*520;tiles.push({input:label(pairs[i].label),left:x+10,top:y+4},{input:label('NEW STANDARD QWEN / UNSCORED'),left:x+310,top:y+4},{input:pairs[i].native,left:x+10,top:y+40},{input:current,left:x+310,top:y+40});}await sharp({create:{width:1800,height:Math.ceil(pairs.length/3)*520,channels:4,background:'#eeebf2'}}).composite(tiles).png().toFile(path.join(preview,file));}
const nativePairs=[];for(let i=0;i<5;i++){const bytes=await fs.readFile(path.join(studyRoot,`native-body-${i+1}.png`));if(sha(bytes)!==previousStudy.nativeContexts[i].pngSha256)throw Error('Frozen native mannequin changed');nativePairs.push({label:`N${i+1} / NATIVE100`,native:bytes});}await board('standard-body-contexts.png',nativePairs);
for(let page=0;page<4;page++){const pairs=[];for(const ref of previousStudy.references.slice(page*5,page*5+5)){const bytes=await fs.readFile(path.join(studyRoot,ref.svg));if(sha(bytes)!==ref.svgSha256)throw Error('Frozen raw SVG changed '+ref.id);pairs.push({label:ref.id+' / RAW / '+ref.coverage,native:await sharp(bytes,{density:144}).png().toBuffer()});}await board('standard-vs-20-'+(page+1)+'.png',pairs);}
await board('standard-vs-reference.png',[{label:'STANDARD REFERENCE',native:await sharp(path.join(root,'ai-workspace/resources/references/qwen.jpg')).resize(280,452,{fit:'contain',background:'#fff'}).png().toBuffer()}]);
report.standardPreview={directory:preview,currentMannequinSvgSha256:sha(currentBytes),retainedReferenceStudySha256:sha(await fs.readFile(path.join(studyRoot,'study.json'))),referenceCount:20,scope:'Artist inspection only; current standard anatomy, not compatible native target body. Native images and all raw source SVGs match frozen round15 bytes. No new independent score.'};
const fullTiles=[],sleeveTiles=[],targetViews=[];
for(const [i,[id,pose]] of Object.entries(m.poses).entries()){
 const file=path.join(compatRoot,id,'full-compatible.svg'),b=await fs.readFile(file),full=await sharp(b,{density:216}).png().toBuffer();
 fullTiles.push({input:full,left:i%4*440+10,top:Math.floor(i/4)*710+28});
 const title=Buffer.from(`<svg width="420" height="25"><text x="210" y="18" text-anchor="middle" font-family="Arial" font-size="13" fill="#51425e">${id} / OWN SAME DESIGN / UNSCORED</text></svg>`);
 fullTiles.push({input:title,left:i%4*440+10,top:Math.floor(i/4)*710});
 sleeveTiles.push({input:await sharp(full).extract({left:0,top:165,width:420,height:300}).png().toBuffer(),left:i%3*440+10,top:Math.floor(i/3)*330+28},{input:title,left:i%3*440+10,top:Math.floor(i/3)*330});
 targetViews.push({id,targetGeometryHash:pose.targetGeometryHash,fullSvgSha256:sha(b)});
}
await sharp({create:{width:1760,height:2130,channels:4,background:'#eee9f2'}}).composite(fullTiles).png().toFile(path.join(out,'twelve-full-compatible.png'));
await sharp({create:{width:1320,height:1320,channels:4,background:'#eee9f2'}}).composite(sleeveTiles).png().toFile(path.join(out,'twelve-sleeve-hands-details.png'));
report.currentTargetViews=targetViews;
await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(report,null,2)+'\n');

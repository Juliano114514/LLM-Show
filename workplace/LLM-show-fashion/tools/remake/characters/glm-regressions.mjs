import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,namespace,wrap} from '../../fashion-character.mjs';
import {visualLayers} from '../../../../frontend/fashion/src/review-model.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),pub=path.join(root,'ai-workspace/runtime'),repo=path.dirname(root);
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp'),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const input=path.join(root,'results/archived/rounds/glm/round-7/cases.json'),out=path.join(root,'ai-workspace/workspace/glm/revision-3/regressions'),compatRoot=path.join(root,'ai-workspace/workspace/glm/compatibility');
const c=JSON.parse(await fs.readFile(input,'utf8')),m=JSON.parse(await fs.readFile(path.join(compatRoot,'manifest.json'),'utf8'));
const groups=['back','back-hair','front-hair','effect','bottom','top','prop','shoes','pair-top_hands','pair-back-hair_front-hair','pair-hands_prop','pair-body_shoes','pair-prop_fingers','multi-8-1','multi-13-1','multi-anatomy-5'];
await fs.mkdir(out,{recursive:true});const report={purpose:'Artist regression images on the exact frozen round7 native contexts and layer ordering, not independent art scores',sourceRound:7,rendererScriptSha256:sha(await fs.readFile(fileURLToPath(import.meta.url))),sourceCaseManifestSha256:sha(await fs.readFile(input)),sourceInputHash:c.inputHash,sourceSeed:c.seed,newCompatibilitySha256:sha(await fs.readFile(path.join(compatRoot,'manifest.json'))),cases:[]};
for(const group of groups){
 const tiles=[];
 for(let n=1;n<=5;n++){
  const id=`glm--r7--${group}--n${n}`,entry=c.cases.find(e=>e.id===id);if(!entry)throw Error('Missing case '+id);
  const layers=[],provenance=[];
  for(const [i,layer] of entry.layers.entries()){
   let file;
   if(layer.origin==='ai'){
    const pose=m.poses[entry.selection.__pose],key=layer.key.startsWith('body.')?layer.key.slice(5):layer.key,kind=layer.key.startsWith('body.')?'anatomy':'layers';
    file=pose?path.join(compatRoot,pose[kind][key]):path.join(root,'ai-workspace/workspace/glm',kind==='anatomy'?'anatomy-parts':'parts',key+'.svg');
   }else file=path.join(pub,layer.src.replace(/^\//,''));
   const bytes=await fs.readFile(file),hash=sha(bytes);
   if(layer.origin!=='ai'&&hash!==layer.sha256)throw Error('Frozen native changed '+id+'/'+layer.key);
   const svg=namespace(strip(bytes.toString()),'glmr3-reg-'+i);
   layers.push(`<g${layer.transform?` transform="${layer.transform}"`:''}>${svg}</g>`);provenance.push({key:layer.key,origin:layer.origin,source:file,sha256:hash,transform:layer.transform||null});
  }
  const svg=wrap(layers.join('')),file=path.join(out,id+'.svg');await fs.writeFile(file,svg);const ai=await sharp(Buffer.from(svg),{density:144}).png().toBuffer();await fs.writeFile(file.replace('.svg','.png'),ai);
  const native=await fs.readFile(path.join(root,'results/archived/rounds/glm/round-7',entry.png.replace('.png','-native.png')));
  const i=n-1,x=(i%3)*600,y=Math.floor(i/3)*510;tiles.push({input:native,left:x,top:y+28},{input:ai,left:x+300,top:y+28});
  const title=Buffer.from(`<svg width="600" height="28"><text x="300" y="19" text-anchor="middle" font-family="Arial" font-size="13" fill="#51425e">N${n} native100 / new GLM — ${group}</text></svg>`);tiles.push({input:title,left:x,top:y});
  report.cases.push({caseId:id,selection:entry.selection,newSvgSha256:sha(svg),layers:provenance});
 }
 await sharp({create:{width:1800,height:1040,channels:4,background:'#eee9f2'}}).composite(tiles).png().toFile(path.join(out,group+'.png'));
 console.log(group+' / 5 frozen-native regressions rendered');
}
const studyRoot=path.join(root,'results/archived/rounds/glm/round-7/standard-study'),previousStudy=JSON.parse(await fs.readFile(path.join(studyRoot,'study.json'),'utf8')),preview=path.join(out,'../standard-study');
await fs.mkdir(preview,{recursive:true});
const currentBytes=await fs.readFile(path.join(root,'ai-workspace/workspace/glm/mannequin.svg')),current=await sharp(currentBytes,{density:144}).png().toBuffer();await fs.writeFile(path.join(preview,'standard-mannequin.png'),current);
const label=(s)=>Buffer.from(`<svg width="280" height="30"><text x="140" y="20" text-anchor="middle" font-family="Arial" font-size="11" fill="#51425e">${s}</text></svg>`);
async function board(file,pairs){const tiles=[];for(let i=0;i<pairs.length;i++){const x=i%3*600,y=Math.floor(i/3)*520;tiles.push({input:label(pairs[i].label),left:x+10,top:y+4},{input:label('NEW STANDARD GLM / UNSCORED'),left:x+310,top:y+4},{input:pairs[i].native,left:x+10,top:y+40},{input:current,left:x+310,top:y+40});}await sharp({create:{width:1800,height:Math.ceil(pairs.length/3)*520,channels:4,background:'#eeebf2'}}).composite(tiles).png().toFile(path.join(preview,file));}
const nativePairs=[];for(let i=0;i<5;i++){const bytes=await fs.readFile(path.join(studyRoot,`native-body-${i+1}.png`));if(sha(bytes)!==previousStudy.nativeContexts[i].pngSha256)throw Error('Frozen native mannequin changed');nativePairs.push({label:`N${i+1} / NATIVE100`,native:bytes});}await board('standard-body-contexts.png',nativePairs);
for(let page=0;page<4;page++){const pairs=[];for(const ref of previousStudy.references.slice(page*5,page*5+5)){const bytes=await fs.readFile(path.join(studyRoot,ref.svg));if(sha(bytes)!==ref.svgSha256)throw Error('Frozen raw SVG changed '+ref.id);pairs.push({label:ref.id+' / RAW / '+ref.coverage,native:await sharp(bytes,{density:144}).png().toBuffer()});}await board('standard-vs-20-'+(page+1)+'.png',pairs);}
await board('standard-vs-reference.png',[{label:'STANDARD REFERENCE',native:await sharp(path.join(root,'ai-workspace/resources/references/glm.jpg')).resize(280,452,{fit:'contain',background:'#fff'}).png().toBuffer()}]);
report.standardPreview={directory:preview,currentMannequinSvgSha256:sha(currentBytes),retainedReferenceStudySha256:sha(await fs.readFile(path.join(studyRoot,'study.json'))),referenceCount:20,scope:'Artist inspection only; current standard anatomy, not compatible native target body. Native images and all raw source SVGs match frozen round7 bytes. No new independent score.'};


// Twelve real native body contracts, fixed ORIGINAL short outfit, own root and
// front/tip together. This is extra attachment evidence, not an art score.
const catalog=JSON.parse(await fs.readFile(path.join(pub,'catalog.json'),'utf8')),contracts=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json'),'utf8'));
if(catalog.nativeHash!==contracts.nativeHash||catalog.nativeHash!==m.nativeHash)throw Error('Current native contracts changed');
const sourceSelection=c.cases.find(x=>x.id==='glm--r7--back--n3').selection,byId=Object.fromEntries(catalog.slots.map(s=>[s.id,s])),tailPanels=[];
report.tailAttachmentCases=[];const tailOut=path.join(out,'../tail-12');await fs.mkdir(tailOut,{recursive:true});
let index=0;
for(const [id,t] of Object.entries(contracts.poses)){
 const selection={...sourceSelection,body:byId.body.native.findIndex(x=>x.id===id),__pose:id,__targetGeometryHash:t.targetGeometryHash};
 for(const key of Object.keys(selection))if(selection[key]==='ai')selection[key]=0;
 for(const key of ['hands','fingers']){const family=t.families.hands,n=byId[key].native.findIndex(x=>x.familyId===family||x.familyIds?.includes(family));if(n<0)throw Error('Missing native hand family '+id+'/'+key);selection[key]=n;}
 const layers=visualLayers(catalog,selection,{ready:false}).filter(x=>!['back','effect','headwear','prop'].includes(x.key)),base=[],nativeSources=[];
 for(const [i,e] of layers.entries()){const file=path.join(pub,e.src.replace(/^\//,'')),bytes=await fs.readFile(file);base.push(`<g${e.transform?` transform="${e.transform}"`:''}>${namespace(strip(bytes.toString()),'glm-tail-native-'+i)}</g>`);nativeSources.push({key:e.key,src:e.src,sha256:sha(bytes),transform:e.transform||null});}
 const own={};for(const key of ['back','effect']){const file=path.join(compatRoot,m.poses[id].layers[key]);own[key]=namespace(strip(await fs.readFile(file,'utf8')),'glm-tail-own-'+key);}
 const neutral=wrap(base.join('')),rootOnly=wrap(own.back+base.join('')),complete=wrap(own.back+base.join('')+own.effect);
 const images=[];for(const [name,svg] of [['native',neutral],['root-only',rootOnly],['complete',complete]]){await fs.writeFile(path.join(tailOut,id+'-'+name+'.svg'),svg);const png=await sharp(Buffer.from(svg),{density:144}).png().toBuffer();await fs.writeFile(path.join(tailOut,id+'-'+name+'.png'),png);images.push(png);}
 const caption=(txt,w)=>Buffer.from(`<svg width="${w}" height="28"><text x="${w/2}" y="20" text-anchor="middle" font-family="Arial" font-size="12" fill="#55495f">${txt}</text></svg>`);
 await sharp({create:{width:900,height:510,channels:4,background:'#eeeaf2'}}).composite(images.flatMap((input,i)=>[{input,left:i*300+10,top:40},{input:caption(id+' / '+['NATIVE100','OWN ROOT ONLY','ROOT+FRONT/TIP'][i],300),left:i*300,top:3}])).png().toFile(path.join(tailOut,id+'-triplet.png'));
 const col=index%4,row=Math.floor(index/4);tailPanels.push({input:images[0],left:col*600+10,top:row*520+40},{input:caption(id+' / NATIVE100',280),left:col*600+10,top:row*520+4},{input:images[2],left:col*600+310,top:row*520+40},{input:caption('OWN ROOT + FRONT/TIP',280),left:col*600+310,top:row*520+4});
 report.tailAttachmentCases.push({target:id,targetGeometryHash:t.targetGeometryHash,selection,nativeSources,newRootSha256:sha(await fs.readFile(path.join(compatRoot,m.poses[id].layers.back))),newEffectSha256:sha(await fs.readFile(path.join(compatRoot,m.poses[id].layers.effect))),completeSvgSha256:sha(complete),scope:'Native short bottom/top/body/hands/shoes remain in selected source stage placements; original accessories omitted to reveal the hip and tail seam. Own back is ROOT ONLY; effect contains front and white tip. No native point has been moved; no automatic grade.'});index++;
}
await sharp({create:{width:2400,height:1560,channels:4,background:'#eeeaf2'}}).composite(tailPanels).png().toFile(path.join(tailOut,'twelve-native-short-outfit-tails.png'));
await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(report,null,2)+'\n');

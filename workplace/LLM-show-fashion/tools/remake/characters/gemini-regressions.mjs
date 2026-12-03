import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,namespace,wrap} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),pub=path.join(root,'ai-workspace/runtime'),repo=path.dirname(root);
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp'),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const input=path.join(root,'results/archived/rounds/gemini/round-12/cases.json'),out=path.join(root,'ai-workspace/workspace/gemini/revision-4/regressions'),compatRoot=path.join(root,'ai-workspace/workspace/gemini/compatibility');
const c=JSON.parse(await fs.readFile(input,'utf8')),m=JSON.parse(await fs.readFile(path.join(compatRoot,'manifest.json'),'utf8'));
const groups=['back-hair','front-hair','back','effect','top','bottom','shoes','headwear','pair-top_hands','pair-back-hair_front-hair','pair-headwear_front-hair','pair-top_bottom','multi-8-2','multi-13-1','multi-anatomy-5'];
await fs.mkdir(out,{recursive:true});const report={purpose:'Artist regression images on the exact frozen round12 native contexts and layer ordering, not independent art scores',sourceRound:12,sourceCaseManifestSha256:sha(await fs.readFile(input)),sourceInputHash:c.inputHash,sourceSeed:c.seed,newCompatibilitySha256:sha(await fs.readFile(path.join(compatRoot,'manifest.json'))),cases:[]};
for(const group of groups){
 const tiles=[];
 for(let n=1;n<=5;n++){
  const id=`gemini--r12--${group}--n${n}`,entry=c.cases.find(e=>e.id===id);if(!entry)throw Error('Missing case '+id);
  const layers=[],provenance=[];
  for(const [i,layer] of entry.layers.entries()){
   let file;
   if(layer.origin==='ai'){
    const pose=m.poses[entry.selection.__pose],key=layer.key.startsWith('body.')?layer.key.slice(5):layer.key,kind=layer.key.startsWith('body.')?'anatomy':'layers';
    file=pose?path.join(compatRoot,pose[kind][key]):path.join(root,'ai-workspace/workspace/gemini',kind==='anatomy'?'anatomy-parts':'parts',key+'.svg');
   }else file=path.join(pub,layer.src.replace(/^\//,''));
   const bytes=await fs.readFile(file),hash=sha(bytes);
   if(layer.origin!=='ai'&&hash!==layer.sha256)throw Error('Frozen native changed '+id+'/'+layer.key);
   const svg=namespace(strip(bytes.toString()),'gem4-reg-'+i);
   layers.push(`<g${layer.transform?` transform="${layer.transform}"`:''}>${svg}</g>`);provenance.push({key:layer.key,origin:layer.origin,source:file,sha256:hash,transform:layer.transform||null});
  }
  const svg=wrap(layers.join('')),file=path.join(out,id+'.svg');await fs.writeFile(file,svg);const ai=await sharp(Buffer.from(svg),{density:144}).png().toBuffer();await fs.writeFile(file.replace('.svg','.png'),ai);
  const native=await fs.readFile(path.join(root,'results/archived/rounds/gemini/round-12',entry.png.replace('.png','-native.png')));
  const i=n-1,x=(i%3)*600,y=Math.floor(i/3)*510;tiles.push({input:native,left:x,top:y+28},{input:ai,left:x+300,top:y+28});
  const title=Buffer.from(`<svg width="600" height="28"><text x="300" y="19" text-anchor="middle" font-family="Arial" font-size="13" fill="#51425e">N${n} native100 / new Gemini / unscored — ${group}</text></svg>`);tiles.push({input:title,left:x,top:y});
  report.cases.push({caseId:id,selection:entry.selection,newSvgSha256:sha(svg),layers:provenance});
 }
 await sharp({create:{width:1800,height:1040,channels:4,background:'#eee9f2'}}).composite(tiles).png().toFile(path.join(out,group+'.png'));
 console.log(group+' / 5 frozen-native regressions rendered');
}
const studyRoot=path.join(root,'results/archived/rounds/gemini/round-12/standard-study'),previousStudy=JSON.parse(await fs.readFile(path.join(studyRoot,'study.json'),'utf8')),preview=path.join(out,'../standard-study');
await fs.mkdir(preview,{recursive:true});
const currentBytes=await fs.readFile(path.join(root,'ai-workspace/workspace/gemini/mannequin.svg')),current=await sharp(currentBytes,{density:144}).png().toBuffer();await fs.writeFile(path.join(preview,'standard-mannequin.png'),current);
const label=(s)=>Buffer.from(`<svg width="280" height="30"><text x="140" y="20" text-anchor="middle" font-family="Arial" font-size="11" fill="#51425e">${s}</text></svg>`);
async function board(file,pairs){const tiles=[];for(let i=0;i<pairs.length;i++){const x=i%3*600,y=Math.floor(i/3)*520;tiles.push({input:label(pairs[i].label),left:x+10,top:y+4},{input:label('NEW STANDARD GEMINI / UNSCORED'),left:x+310,top:y+4},{input:pairs[i].native,left:x+10,top:y+40},{input:current,left:x+310,top:y+40});}await sharp({create:{width:1800,height:Math.ceil(pairs.length/3)*520,channels:4,background:'#eeebf2'}}).composite(tiles).png().toFile(path.join(preview,file));}
const nativePairs=[];for(let i=0;i<5;i++){const bytes=await fs.readFile(path.join(studyRoot,`native-body-${i+1}.png`));if(sha(bytes)!==previousStudy.nativeContexts[i].pngSha256)throw Error('Frozen native mannequin changed');nativePairs.push({label:`N${i+1} / NATIVE100`,native:bytes});}await board('standard-body-contexts.png',nativePairs);
for(let page=0;page<4;page++){const pairs=[];for(const ref of previousStudy.references.slice(page*5,page*5+5)){const bytes=await fs.readFile(path.join(studyRoot,ref.svg));if(sha(bytes)!==ref.svgSha256)throw Error('Frozen raw SVG changed '+ref.id);pairs.push({label:ref.id+' / RAW / '+ref.coverage,native:await sharp(bytes,{density:144}).png().toBuffer()});}await board('standard-vs-20-'+(page+1)+'.png',pairs);}
await board('standard-vs-reference.png',[{label:'STANDARD REFERENCE',native:await sharp(path.join(root,'ai-workspace/resources/references/gemini.jpg')).resize(280,452,{fit:'contain',background:'#fff'}).png().toBuffer()}]);
report.standardPreview={directory:preview,currentMannequinSvgSha256:sha(currentBytes),retainedReferenceStudySha256:sha(await fs.readFile(path.join(studyRoot,'study.json'))),referenceCount:20,scope:'Artist inspection only; current standard anatomy, not compatible native target body. Native images and all raw source SVGs match frozen round12 bytes. No new independent score.'};
// Naked-body + tail probes expose the complete root without a long skirt.
const rootPanels=[],rootEvidence=[];
for(const [i,id] of ['standard',...Object.keys(m.poses)].entries()){
 const dir=id==='standard'?path.join(root,'ai-workspace/workspace/gemini/parts'):path.join(compatRoot,id,'parts');
 const raw={};for(const key of ['back','body','face','features','hands'])raw[key]=strip(await fs.readFile(path.join(dir,key+'.svg'),'utf8'));
 const svg=wrap(['back','body','face','features','hands'].map(k=>namespace(raw[k],'gm-root-'+id+'-'+k)).join(''));
 const png=await sharp(Buffer.from(svg),{density:144}).png().toBuffer();
 const [tail,body]=await Promise.all(['back','body'].map(async k=>(await sharp(Buffer.from(wrap(raw[k])),{density:576}).raw().toBuffer({resolveWithObject:true}))));
 let connectedPx=0;for(let y=106*8;y<123*8;y++)for(let x=68*8;x<87*8;x++){const j=(y*tail.info.width+x)*4+3;if(tail.data[j]>=128&&body.data[j]>=128)connectedPx++;}
 const x=i%4*300,y=Math.floor(i/4)*520;rootPanels.push({input:label(id+' / BODY + COMPLETE TAIL'),left:x+10,top:y+2},{input:png,left:x+10,top:y+40});
 const file=path.join(out,id+'-tail-root.png');await fs.writeFile(file,png);rootEvidence.push({target:id,pngSha256:sha(png),rootIntersectionPx:connectedPx/64,note:'Intersection in hip ROI is a geometric diagnostic only; complete tail/body image is artist inspection, not score.'});
}
await sharp({create:{width:1200,height:2080,channels:4,background:'#f1edf5'}}).composite(rootPanels).png().toFile(path.join(out,'complete-tail-roots.png'));
report.tailRoots=rootEvidence;
const oldEntry=c.cases.find(e=>e.id==='gemini--r12--back-hair--n1').layers.find(e=>e.key==='back-hair'&&e.origin==='ai');
const oldBytes=await fs.readFile(path.join(pub,oldEntry.src.replace(/^\//,'')));if(sha(oldBytes)!==oldEntry.sha256)throw Error('Old isolated hair changed');
const newBytes=await fs.readFile(path.join(root,'ai-workspace/workspace/gemini/parts/back-hair.svg'));
await sharp({create:{width:1180,height:950,channels:4,background:'#eee9f2'}}).composite([
 {input:await sharp(oldBytes,{density:288}).png().toBuffer(),left:10,top:40},
 {input:await sharp(newBytes,{density:288}).png().toBuffer(),left:600,top:40},
 {input:label('R12 / FROZEN ISOLATED REAR HAIR'),left:140,top:0},
 {input:label('FOURTH DRAFT / CONTINUOUS ROOT-SHELL'),left:730,top:0}
]).png().toFile(path.join(out,'isolated-rear-hair-old-new.png'));
report.isolatedHair={oldSha256:sha(oldBytes),newSha256:sha(newBytes),note:'No front hair or clothing conceals roots/tips.'};

// Ear attachment is checked against all twelve native hair families, independent
// of body target. Native head/face/hair bytes remain untouched.
const catalog=JSON.parse(await fs.readFile(path.join(pub,'catalog.json'),'utf8'));
if(catalog.nativeHash!==c.nativeHash)throw Error('Ear context native catalog drift');
const fronts=catalog.slots.find(x=>x.id==='front-hair').native,backs=catalog.slots.find(x=>x.id==='back-hair').native;
const ear=strip(await fs.readFile(path.join(root,'ai-workspace/workspace/gemini/parts/headwear.svg'),'utf8'));
const newFront=strip(await fs.readFile(path.join(root,'ai-workspace/workspace/gemini/parts/front-hair.svg'),'utf8')),newBack=strip(await fs.readFile(path.join(root,'ai-workspace/workspace/gemini/parts/back-hair.svg'),'utf8'));
report.earContexts=[];
for(let page=0;page<3;page++){
 const tiles=[],heads=[];
 for(let j=0;j<4;j++){
  const i=page*4+j,selected={fronts:fronts[i],backs:backs[i]},variants=[];
  for(let mode=0;mode<3;mode++){
   const stack=[];for(const [n,entry] of c.nativeCombinations[0].layers.entries()){
    if(entry.key==='headwear'&&mode===0)continue;
    if(entry.key==='headwear'){stack.push(namespace(ear,'gm4-ear-'+n));continue;}
    let bytes;
    if(entry.key==='front-hair')bytes=Buffer.from(mode===2?newFront:strip(await fs.readFile(path.join(pub,selected.fronts.src.replace(/^\//,'')),'utf8')));
    else if(entry.key==='back-hair')bytes=Buffer.from(mode===2?newBack:strip(await fs.readFile(path.join(pub,selected.backs.src.replace(/^\//,'')),'utf8')));
    else {bytes=await fs.readFile(path.join(pub,entry.src.replace(/^\//,'')));if(sha(bytes)!==entry.sha256)throw Error('Frozen ear baseline changed '+entry.key);}
    stack.push(`<g${entry.transform?` transform="${entry.transform}"`:''}>${namespace(strip(bytes.toString()),'gm4-ear-'+n)}</g>`);
   }
   const svg=wrap(stack.join('')),name=`ear-hair-${i+1}-${mode}.svg`,png=await sharp(Buffer.from(svg),{density:144}).png().toBuffer();await fs.writeFile(path.join(out,name),svg);await fs.writeFile(path.join(out,name.replace('.svg','.png')),png);
   const labelText=mode===0?'NATIVE HAIR / BASELINE100':mode===1?'SINGLE AI EARS':'AI EARS + FRONT + REAR';tiles.push({input:label(`H${i+1} / ${labelText}`),left:mode*300+10,top:j*520+2},{input:png,left:mode*300+10,top:j*520+40});
   const zoom=await sharp(Buffer.from(svg),{density:432}).extract({left:30*6,top:7*6,width:77*6,height:48*6}).png().toBuffer();heads.push({input:zoom,left:mode*480+9,top:j*320+32},{input:label(`H${i+1} / ${labelText}`),left:mode*480+100,top:j*320});
   variants.push({mode,file:name,svgSha256:sha(svg),pngSha256:sha(png)});
  }
  report.earContexts.push({hair:i+1,nativeFront:selected.fronts,nativeBack:selected.backs,nativeFrontSvgSha256:sha(await fs.readFile(path.join(pub,selected.fronts.src.replace(/^\//,'')))),nativeBackSvgSha256:sha(await fs.readFile(path.join(pub,selected.backs.src.replace(/^\//,'')))),variants,scope:'Same ear component against every native hair, not body-dependent patch; artist inspection only.'});
 }
 await sharp({create:{width:900,height:2080,channels:4,background:'#eee9f2'}}).composite(tiles).png().toFile(path.join(out,'twelve-hair-ear-contexts-'+(page+1)+'.png'));
 await sharp({create:{width:1440,height:1280,channels:4,background:'#eee9f2'}}).composite(heads).png().toFile(path.join(out,'twelve-hair-ear-heads-'+(page+1)+'.png'));
}
await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(report,null,2)+'\n');

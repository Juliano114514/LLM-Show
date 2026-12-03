import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,namespace,wrap} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),pub=path.join(root,'ai-workspace/runtime'),repo=path.dirname(root);
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp'),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const input=path.join(root,'results/archived/rounds/grok/round-13/cases.json'),out=path.join(root,'ai-workspace/workspace/grok/revision-4/regressions'),compatRoot=path.join(root,'ai-workspace/workspace/grok/compatibility');
const c=JSON.parse(await fs.readFile(input,'utf8')),m=JSON.parse(await fs.readFile(path.join(compatRoot,'manifest.json'),'utf8'));
const groups=['body','hands','back-hair','front-hair','top','bottom','shoes','headwear','prop','pair-top_hands','pair-back-hair_front-hair','pair-hands_prop','pair-prop_fingers','multi-8-2','multi-13-1','multi-anatomy-5'];
await fs.mkdir(out,{recursive:true});const report={purpose:'Artist regression images on the exact frozen round13 native contexts and layer ordering, not independent art scores',sourceRound:13,sourceCaseManifestSha256:sha(await fs.readFile(input)),sourceInputHash:c.inputHash,sourceSeed:c.seed,newCompatibilitySha256:sha(await fs.readFile(path.join(compatRoot,'manifest.json'))),cases:[]};
for(const group of groups){
 const tiles=[];
 for(let n=1;n<=5;n++){
  const id=`grok--r13--${group}--n${n}`,entry=c.cases.find(e=>e.id===id);if(!entry)throw Error('Missing case '+id);
  const layers=[],provenance=[];
  for(const [i,layer] of entry.layers.entries()){
   let file;
   if(layer.origin==='ai'){
    const pose=m.poses[entry.selection.__pose],key=layer.key.startsWith('body.')?layer.key.slice(5):layer.key,kind=layer.key.startsWith('body.')?'anatomy':'layers';
    file=pose?path.join(compatRoot,pose[kind][key]):path.join(root,'ai-workspace/workspace/grok',kind==='anatomy'?'anatomy-parts':'parts',key+'.svg');
   }else file=path.join(pub,layer.src.replace(/^\//,''));
   const bytes=await fs.readFile(file),hash=sha(bytes);
   if(layer.origin!=='ai'&&hash!==layer.sha256)throw Error('Frozen native changed '+id+'/'+layer.key);
   const svg=namespace(strip(bytes.toString()),'gem3-reg-'+i);
   layers.push(`<g${layer.transform?` transform="${layer.transform}"`:''}>${svg}</g>`);provenance.push({key:layer.key,origin:layer.origin,source:file,sha256:hash,transform:layer.transform||null});
  }
  const svg=wrap(layers.join('')),file=path.join(out,id+'.svg');await fs.writeFile(file,svg);const ai=await sharp(Buffer.from(svg),{density:144}).png().toBuffer();await fs.writeFile(file.replace('.svg','.png'),ai);
  const native=await fs.readFile(path.join(root,'results/archived/rounds/grok/round-13',entry.png.replace('.png','-native.png')));
  const i=n-1,x=(i%3)*600,y=Math.floor(i/3)*510;tiles.push({input:native,left:x,top:y+28},{input:ai,left:x+300,top:y+28});
  const title=Buffer.from(`<svg width="600" height="28"><text x="300" y="19" text-anchor="middle" font-family="Arial" font-size="13" fill="#51425e">N${n} native100 / new Grok / unscored — ${group}</text></svg>`);tiles.push({input:title,left:x,top:y});
  report.cases.push({caseId:id,selection:entry.selection,newSvgSha256:sha(svg),layers:provenance});
 }
 await sharp({create:{width:1800,height:1040,channels:4,background:'#eee9f2'}}).composite(tiles).png().toFile(path.join(out,group+'.png'));
 console.log(group+' / 5 frozen-native regressions rendered');
}
const studyRoot=path.join(root,'results/archived/rounds/grok/round-13/standard-study'),previousStudy=JSON.parse(await fs.readFile(path.join(studyRoot,'study.json'),'utf8')),preview=path.join(out,'../standard-study');
await fs.mkdir(preview,{recursive:true});
const currentBytes=await fs.readFile(path.join(root,'ai-workspace/workspace/grok/mannequin.svg')),current=await sharp(currentBytes,{density:144}).png().toBuffer();await fs.writeFile(path.join(preview,'standard-mannequin.png'),current);
const label=(s)=>Buffer.from(`<svg width="280" height="30"><text x="140" y="20" text-anchor="middle" font-family="Arial" font-size="11" fill="#51425e">${s}</text></svg>`);
async function board(file,pairs){const tiles=[];for(let i=0;i<pairs.length;i++){const x=i%3*600,y=Math.floor(i/3)*520;tiles.push({input:label(pairs[i].label),left:x+10,top:y+4},{input:label('NEW STANDARD GROK / UNSCORED'),left:x+310,top:y+4},{input:pairs[i].native,left:x+10,top:y+40},{input:current,left:x+310,top:y+40});}await sharp({create:{width:1800,height:Math.ceil(pairs.length/3)*520,channels:4,background:'#eeebf2'}}).composite(tiles).png().toFile(path.join(preview,file));}
const nativePairs=[];for(let i=0;i<5;i++){const bytes=await fs.readFile(path.join(studyRoot,`native-body-${i+1}.png`));if(sha(bytes)!==previousStudy.nativeContexts[i].pngSha256)throw Error('Frozen native mannequin changed');nativePairs.push({label:`N${i+1} / NATIVE100`,native:bytes});}await board('standard-body-contexts.png',nativePairs);
for(let page=0;page<4;page++){const pairs=[];for(const ref of previousStudy.references.slice(page*5,page*5+5)){const bytes=await fs.readFile(path.join(studyRoot,ref.svg));if(sha(bytes)!==ref.svgSha256)throw Error('Frozen raw SVG changed '+ref.id);pairs.push({label:ref.id+' / RAW / '+ref.coverage,native:await sharp(bytes,{density:144}).png().toBuffer()});}await board('standard-vs-20-'+(page+1)+'.png',pairs);}
await board('standard-vs-reference.png',[{label:'STANDARD REFERENCE',native:await sharp(path.join(root,'ai-workspace/resources/references/grok.jpg')).resize(280,452,{fit:'contain',background:'#fff'}).png().toBuffer()}]);
report.standardPreview={directory:preview,currentMannequinSvgSha256:sha(currentBytes),retainedReferenceStudySha256:sha(await fs.readFile(path.join(studyRoot,'study.json'))),referenceCount:20,scope:'Artist inspection only; current standard anatomy, not compatible native target body. Native images and all raw source SVGs match frozen round13 bytes. No new independent score.'};
// Naked-body + tail probes expose the complete root without a long skirt.
const rootPanels=[],rootEvidence=[];
for(const [i,id] of ['standard',...Object.keys(m.poses)].entries()){
 const dir=id==='standard'?path.join(root,'ai-workspace/workspace/grok/parts'):path.join(compatRoot,id,'parts');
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
const oldEntry=c.cases.find(e=>e.id==='grok--r13--back-hair--n3').layers.find(e=>e.key==='back-hair'&&e.origin==='ai');
const oldBytes=await fs.readFile(path.join(pub,oldEntry.src.replace(/^\//,'')));if(sha(oldBytes)!==oldEntry.sha256)throw Error('Old isolated hair changed');
const newBytes=await fs.readFile(path.join(root,'ai-workspace/workspace/grok/parts/back-hair.svg'));
await sharp({create:{width:1180,height:950,channels:4,background:'#eee9f2'}}).composite([
 {input:await sharp(oldBytes,{density:288}).png().toBuffer(),left:10,top:40},
 {input:await sharp(newBytes,{density:288}).png().toBuffer(),left:600,top:40},
 {input:label('R13 / FROZEN ISOLATED REAR HAIR'),left:140,top:0},
 {input:label('FOURTH DRAFT / SIX CURVED LOCKS'),left:730,top:0}
]).png().toFile(path.join(out,'isolated-rear-hair-old-new.png'));
report.isolatedHair={oldSha256:sha(oldBytes),newSha256:sha(newBytes),note:'No front hair or clothing conceals roots/tips.'};
await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(report,null,2)+'\n');

const fullBytes=await fs.readFile(path.join(root,'ai-workspace/workspace/grok/character.svg')),identity=await sharp(fullBytes,{density:144}).png().toBuffer(),reference=await sharp(path.join(root,'ai-workspace/resources/references/grok.jpg')).resize(280,452,{fit:'contain',background:'#fff'}).png().toBuffer();
await sharp({create:{width:600,height:510,channels:4,background:'#eee9f2'}}).composite([{input:reference,left:10,top:40},{input:identity,left:310,top:40}]).png().toFile(path.join(out,'identity.png'));
report.standardIdentity={source:'Current exact character.svg, not a native pose compatibility body',svgSha256:sha(fullBytes),identityPngSha256:sha(await fs.readFile(path.join(out,'identity.png'))),score:null};
await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(report,null,2)+'\n');

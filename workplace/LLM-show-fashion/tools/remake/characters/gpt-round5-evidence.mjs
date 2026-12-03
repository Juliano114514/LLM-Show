import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {namespace,strip,wrap} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),repo=path.dirname(root);
const out=path.join(root,'ai-workspace/workspace/gpt');
const frozen=path.join(root,'results/archived/rounds/gpt/round-35');
const runtime=path.join(root,'ai-workspace/runtime');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const read=async p=>JSON.parse(await fs.readFile(p,'utf8'));
const catalog=await read(path.join(runtime,'review-rounds/round-35/catalog.json'));
const previous=catalog.characters.find(c=>c.id==='gpt'),cases=await read(path.join(frozen,'cases.json'));
const all=cases.cases.find(c=>c.kind==='all-ai');
const old=await fs.readFile(path.join(frozen,all.png));
if(sha(old)!==all.pngSha256)throw new Error('Frozen R35 image changed');
const label=(text,w=420)=>Buffer.from(`<svg width="${w}" height="40"><text x="${w/2}" y="25" text-anchor="middle" font-family="Arial" font-size="14">${text}</text></svg>`);
const ref=await sharp(path.join(root,'ai-workspace/resources/references/gpt.jpg')).resize(420,678,{fit:'contain',background:'#fff'}).png().toBuffer();
const old3=await sharp(old).resize(420,678).png().toBuffer();
const mannequin=await fs.readFile(path.join(out,'mannequin-3x.png'));
const current=await fs.readFile(path.join(out,'character-3x.png'));
const panels=[];
for(const[i,[title,input]]of [['STANDARD',ref],['FROZEN R35 / REJECTED',old3],['NEW COMPLETE ANATOMY',mannequin],['ROUND 5 / UNSCORED',current]].entries())panels.push({input:label(title),left:i*420,top:0},{input,left:i*420,top:42});
await sharp({create:{width:1680,height:730,channels:4,background:'#eeebf2'}}).composite(panels).png().toFile(path.join(out,'round5-comparison.png'));
const detail=[];
for(const[i,file]of ['round5-before/character.svg','character.svg','mannequin.svg'].entries()){
 const bytes=await fs.readFile(path.join(out,file)),png=await sharp(bytes,{density:432}).extract({left:28*6,top:51*6,width:83*6,height:93*6}).png().toBuffer();
 detail.push({input:label(['BEFORE / CURRENT WORKSPACE','AFTER / LOCAL NECK-SHOULDER JOIN','BARE / SAME COMPLETE HAND'][i],498),left:i*498,top:0},{input:png,left:i*498,top:40});
}
await sharp({create:{width:1494,height:610,channels:4,background:'#eeebf2'}}).composite(detail).png().toFile(path.join(out,'round5-contact-cloth-detail.png'));
const evidence={character:'gpt',revision:'20261110-round5-after-frozen35',priorFrozenInputHash:cases.inputHash,priorFrozenAllAiPngSha256:all.pngSha256,priorScores:{integration:97,identity:91,standardBody:97,reviewedCases:95,plannedCases:246},currentArtScores:null,comparison:{},preservation:{},sources:{},scope:'Candidate generation and exact-source comparison only. No new frozen round, catalog publication or artistic acceptance is produced.'};
for(const group of ['layers','anatomy'])for(const[key,src]of Object.entries(previous[group])){
 const folder=group==='layers'?'parts':'anatomy-parts';
 const before=await fs.readFile(path.resolve(runtime,'.'+src)),after=await fs.readFile(path.join(out,folder,key+'.svg'));
 evidence.preservation[group+'/'+key]={beforeSha256:sha(before),afterSha256:sha(after),byteIdentical:sha(before)===sha(after)};
}
for(const file of ['character.svg','mannequin.svg','round5-comparison.png','round5-contact-cloth-detail.png','head-6x.png'])evidence.comparison[file]={sha256:sha(await fs.readFile(path.join(out,file)))};
for(const file of ['gpt.mjs','gpt-materials.mjs','gpt-compatibility.mjs','gpt-source-anatomy.mjs','gpt-human-materials.mjs','gpt-cloth-mothers.mjs','gpt-collar-pose.mjs','gpt-native-hair.mjs','gpt-native-materials.mjs','gpt-tail.mjs','gpt-jewels.mjs','gpt-appendage-volume.mjs','gpt-shoulder-root.mjs'])evidence.sources[file]={sha256:sha(await fs.readFile(path.join(root,'tools/remake/characters',file)))};
await fs.writeFile(path.join(out,'round5-evidence.json'),JSON.stringify(evidence,null,2)+'\n');


const required=['layers/hands','layers/face','layers/features','layers/front-hair','layers/top','layers/bottom','layers/back','layers/prop','layers/shoes','layers/effect','layers/fingers',...['rear-leg','front-leg','left-arm','hands'].map(k=>'anatomy/'+k)];
for(const key of required)if(!evidence.preservation[key]?.byteIdentical)throw new Error('Protected R35 input changed: '+key);
evidence.acceptedStandardProtection={passed:true,keys:required,meaning:'Byte protection of R35 clothes, appendages, ornaments, hands/face/front hair/left arm and legs. Standard neck/torso/right-arm root deliberately reopened; old standard98 is not acceptance evidence.'};
const compat=await read(path.join(out,'compatibility/manifest.json')),compatSkin=[];
for(const[id,pose]of Object.entries(previous.compatibility.poses))for(const[group,keys]of [['layers',['body','hands']],['anatomy',Object.keys(pose.anatomy)]])for(const key of keys){
 const oldBytes=await fs.readFile(path.resolve(runtime,'.'+pose[group][key]));
 const rel=compat.poses[id][group][key];
 const newBytes=await fs.readFile(path.join(out,'compatibility',rel));
 const same=sha(oldBytes)===sha(newBytes);if(!same)throw new Error('Native target skin or full palm changed: '+id+'/'+group+'/'+key);
 compatSkin.push({pose:id,group,key,beforeSha256:sha(oldBytes),afterSha256:sha(newBytes),byteIdentical:same});
}
evidence.compatibility={poseCount:Object.keys(compat.poses).length,nativeHash:compat.nativeHash,skinAndHandPreservation:compatSkin,sourceManifestSha256:sha(await fs.readFile(path.join(out,'compatibility/manifest.json')))};
const local=path.join(out,'round5-native-mix');await fs.mkdir(local,{recursive:true});
const groups=[...['bottom','top','back','back-hair','headwear'].map(slot=>({name:slot,kind:'single',slot})),...['top + hands','hands + prop','prop + fingers','headwear + front-hair','back-hair + front-hair'].map(slot=>({name:slot.replaceAll(' + ','_'),kind:'pair',slot})),{name:'multi-8-1',kind:'multi',slot:'multi-8-1'},{name:'multi-8-2',kind:'multi',slot:'multi-8-2'}];
const mixedEvidence=[];
for(const group of groups){
 const selected=cases.cases.filter(c=>c.kind===group.kind&&c.slot===group.slot);if(selected.length!==5)throw new Error('Missing fixed five-context group '+group.name);
 const board=[];
 for(const[i,c]of selected.entries()){
  const layers=[],sources=[];
  for(const[j,layer]of c.layers.entries()){
   const file=layer.origin==='ai'?path.join(out,layer.src.replace(/^.*\/v-[^/]+\//,'')):path.resolve(runtime,'.'+layer.src);
   const bytes=await fs.readFile(file),inner=namespace(strip(bytes.toString()),'gpt-r5-local-'+i+'-'+j);
   layers.push(layer.transform?`<g transform="${layer.transform}">${inner}</g>`:inner);sources.push({key:layer.key,origin:layer.origin,file,sha256:sha(bytes)});
  }
  const svg=wrap(layers.join('')),png=await sharp(Buffer.from(svg),{density:216}).png().toBuffer();
  const nativeBytes=await fs.readFile(path.join(frozen,c.nativePng));if(sha(nativeBytes)!==c.nativePngSha256)throw new Error('Frozen native picture changed');
  const native=await sharp(nativeBytes).resize(420,678).png().toBuffer();
  const stem=group.name+'-n'+(i+1);await fs.writeFile(path.join(local,stem+'.svg'),svg);await fs.writeFile(path.join(local,stem+'.png'),png);await fs.writeFile(path.join(local,stem+'-native.png'),native);
  const x=i%3*600,y=Math.floor(i/3)*520;
  board.push({input:label('R35 N'+(i+1)+' / NATIVE100',280),left:x+10,top:y},{input:label('LOCAL R5 '+group.name,280),left:x+310,top:y},{input:await sharp(native).resize(280,452).png().toBuffer(),left:x+10,top:y+40},{input:await sharp(png).resize(280,452).png().toBuffer(),left:x+310,top:y+40});
  mixedEvidence.push({group:group.name,frozenCaseId:c.id,nativePngSha256:c.nativePngSha256,newPngSha256:sha(png),sourceLayers:sources,formalArtScore:null});
 }
 const image=path.join(local,group.name+'.png');await sharp({create:{width:1800,height:1040,channels:4,background:'#eeebf2'}}).composite(board).png().toFile(image);evidence.comparison['round5-native-mix/'+group.name+'.png']={sha256:sha(await fs.readFile(image))};
}
evidence.localMixedContextRegression={seed:cases.seed,nativeHash:cases.nativeHash,groups:groups.map(g=>g.name),caseCount:mixedEvidence.length,cases:mixedEvidence,scope:'Same frozen R35 native choices, new local material/compatible target files. No frozen R35 case or rating is changed; no new art score is produced.'};
const bare=await fs.readFile(path.join(out,'mannequin.svg'));
await sharp(bare,{density:432}).png().toFile(path.join(out,'round5-bare-complete-6x.png'));
const joints=[{name:'NECK / SHOULDERS / ELBOWS / WRISTS / FULL PALMS',box:[26,47,109,61],left:0,top:0},{name:'PELVIS / HIPS / BOTH KNEES',box:[40,87,60,92],left:0,top:420},{name:'BOTH ANKLES / FEET',box:[38,176,65,50],left:400,top:420}];
const jointPanels=[];
for(const j of joints){const[x,y,w,h]=j.box;const png=await sharp(bare,{density:432}).extract({left:x*6,top:y*6,width:w*6,height:h*6}).png().toBuffer();jointPanels.push({input:label(j.name,w*6),left:j.left,top:j.top},{input:png,left:j.left,top:j.top+40});}
await sharp({create:{width:800,height:1020,channels:4,background:'#eeebf2'}}).composite(jointPanels).png().toFile(path.join(out,'round5-anatomy-joints-6x.png'));
const sourcePaths=[path.join(repo,'../qq-show-fashion/fashion/extracted/1000016-436.swf/frames/1.svg'),path.join(frozen,'standard-study/sources/1023350-421.svg')];
const sourceBytes=await Promise.all(sourcePaths.map(p=>fs.readFile(p)));
const transformedOpen=Buffer.from(wrap(`<g transform="translate(137 4) scale(-1 1)">${namespace(strip(sourceBytes[1].toString()),'gpt-r5-whole-arm-study')}</g>`));
const shoulderInputs=[sourceBytes[0],transformedOpen,await fs.readFile(path.join(out,'round5-before/mannequin.svg')),bare];
const shoulderTitles=['WHOLE 436 / NATIVE100','WHOLE 1023350 / ACTUAL MIRROR','FROZEN R35 / EXPOSED ROOT CUT','R5 / REJOINED BARE ROOT'];
const shoulderPanels=[];
for(const[i,input]of shoulderInputs.entries()){const crop=await sharp(input,{density:432}).extract({left:55*6,top:47*6,width:55*6,height:58*6}).png().toBuffer();shoulderPanels.push({input:label(shoulderTitles[i],330),left:i*330,top:0},{input:crop,left:i*330,top:40});}
await sharp({create:{width:1320,height:388,channels:4,background:'#eeebf2'}}).composite(shoulderPanels).png().toFile(path.join(out,'round5-shoulder-source-comparison-6x.png'));
for(const slot of ['headwear','back-hair']){
 const oldBytes=await fs.readFile(path.resolve(runtime,'.'+previous.layers[slot])),newBytes=await fs.readFile(path.join(out,'parts',slot+'.svg'));
 const crop=slot==='headwear'?{left:47*6,top:4*6,width:47*6,height:47*6}:{left:15*6,top:18*6,width:105*6,height:155*6};
 const panels=[];for(const[i,input]of [oldBytes,newBytes].entries())panels.push({input:label(i?'R5 / UNSCORED':'FROZEN R35',crop.width),left:i*crop.width,top:0},{input:await sharp(input,{density:432}).extract(crop).png().toBuffer(),left:i*crop.width,top:40});
 await sharp({create:{width:crop.width*2,height:crop.height+40,channels:4,background:'#eeebf2'}}).composite(panels).png().toFile(path.join(out,'round5-'+slot+'-comparison-6x.png'));
}
const headPanels=[];
for(let i=0;i<5;i++)headPanels.push({input:label('N'+(i+1)+' / HEADWEAR + PROTECTED FRONT',300),left:i*300,top:0},{input:await sharp(path.join(local,'headwear_front-hair-n'+(i+1)+'.svg'),{density:432}).extract({left:45*6,top:4*6,width:50*6,height:58*6}).png().toBuffer(),left:i*300,top:40});
await sharp({create:{width:1500,height:388,channels:4,background:'#eeebf2'}}).composite(headPanels).png().toFile(path.join(out,'round5-five-native-heads-6x.png'));
const oldBody=await fs.readFile(path.resolve(runtime,'.'+previous.layers.body));
const oldRaw=await sharp(oldBody,{density:432}).ensureAlpha().raw().toBuffer({resolveWithObject:true}),newRaw=await sharp(path.join(out,'parts/body.svg'),{density:432}).ensureAlpha().raw().toBuffer();
const diff={threshold:3,renderScale:6,changedPixels:0,rootPixels:0,otherEdgePixels:0,maximumOtherChannelDelta:0,rootRoi:{x:[71,88],y:[52,71]},changedBbox:[10000,10000,0,0],scope:'The selector/paint rejoin is local. All source d strings and distal arm anchors remain. A few other antialias edge pixels may differ when librsvg composites the new local layer; this is recorded, not called geometric acceptance.'};
const diffPaint=Buffer.from(oldRaw.data);
for(let i=0;i<newRaw.length;i+=4){const delta=Math.max(...[0,1,2,3].map(j=>Math.abs(newRaw[i+j]-oldRaw.data[i+j])));if(delta<=3)continue;const x=i/4%oldRaw.info.width/6,y=Math.floor(i/4/oldRaw.info.width)/6;diff.changedPixels++;diff.changedBbox=[Math.min(diff.changedBbox[0],x),Math.min(diff.changedBbox[1],y),Math.max(diff.changedBbox[2],x),Math.max(diff.changedBbox[3],y)];if(x>=71&&x<=88&&y>=52&&y<=71)diff.rootPixels++;else{diff.otherEdgePixels++;diff.maximumOtherChannelDelta=Math.max(diff.maximumOtherChannelDelta,delta);}diffPaint[i]=255;diffPaint[i+1]=0;diffPaint[i+2]=255;diffPaint[i+3]=255;}
await sharp(diffPaint,{raw:oldRaw.info}).extract({left:45*6,top:47*6,width:65*6,height:62*6}).png().toFile(path.join(out,'round5-body-source-diff-6x.png'));
const materialComparisons=[];
for(const[id,pose]of Object.entries(previous.compatibility.poses))for(const key of ['top','back','shoes']){const a=await fs.readFile(path.resolve(runtime,'.'+pose.layers[key])),b=await fs.readFile(path.join(out,'compatibility',compat.poses[id].layers[key]));if(sha(a)!==sha(b))throw new Error('Protected compatible material changed: '+id+'/'+key);materialComparisons.push({pose:id,key,sha256:sha(b),byteIdentical:true});}
evidence.compatibility.acceptedMaterialPreservation=materialComparisons;
evidence.shoulderSourceStudy={sources:sourcePaths.map((file,i)=>({file,sha256:sha(sourceBytes[i])})),comparison:'round5-shoulder-source-comparison-6x.png',sourceAudit:'../reviews/20261110/gpt-r35-shoulder-source-audit.json',oldRectangularSelector:'M9 50H60V97H9Z',currentArm:'anatomy-parts/right-arm.svg',nativeParcelSha256:sha(await fs.readFile(path.join(runtime,'native/body-left-arm/n2.svg'))),distalSourcePaint:'All original native path d and paint remain; only the standard copy of its proximal selector and explicit local join change. Shared native source/compatibility are untouched.',pixelDifference:diff};
for(const file of ['round5-bare-complete-6x.png','round5-anatomy-joints-6x.png','round5-shoulder-source-comparison-6x.png','round5-headwear-comparison-6x.png','round5-back-hair-comparison-6x.png','round5-five-native-heads-6x.png','round5-body-source-diff-6x.png'])evidence.comparison[file]={sha256:sha(await fs.readFile(path.join(out,file)))};
evidence.handObjectProtection={fixedCaseCount:mixedEvidence.filter(c=>['top_hands','hands_prop','prop_fingers'].includes(c.group)).length,standardHandsSha256:evidence.preservation['layers/hands'].afterSha256,fullAnatomyHandsSha256:evidence.preservation['anatomy/hands'].afterSha256,meaning:'All15 same-R35-source hand-object mixed cases rendered; standard hands/prop/fingers and all12 target palms are byte-identical. No hand source or cloth is redrawn.'};
await fs.writeFile(path.join(out,'round5-evidence.json'),JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify({out,protectedR35InputsBytePreserved:true,compatPoses:evidence.compatibility.poseCount,compatSkinComparisons:compatSkin.length,localMixed:mixedEvidence.length,newScores:false}));

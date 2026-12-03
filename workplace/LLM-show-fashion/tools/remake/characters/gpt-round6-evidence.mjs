import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {namespace,strip,wrap} from '../../fashion-character.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const repo=path.dirname(root),out=path.join(root,'ai-workspace/workspace/gpt');
const runtime=path.join(root,'ai-workspace/runtime');
const frozen=path.join(root,'results/archived/rounds/gpt/round-38');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const read=async p=>JSON.parse(await fs.readFile(p,'utf8'));
const catalog=await read(path.join(runtime,'review-rounds/round-38/catalog.json'));
const previous=catalog.characters.find(c=>c.id==='gpt');
const cases=await read(path.join(frozen,'cases.json'));
if(cases.inputHash!=='9c110a3686b161af37237e7cda0a0013fa7573f9d90a92350c7401deae6c4723')throw new Error('Wrong GPT R38 frozen input');
const label=(s,w)=>Buffer.from(`<svg width="${w}" height="40"><text x="${w/2}" y="25" text-anchor="middle" font-family="Arial" font-size="12">${s}</text></svg>`);
const evidence={character:'gpt',revision:'20261110-R6-for-R39',priorRound:38,priorInputHash:cases.inputHash,seed:cases.seed,nativeHash:cases.nativeHash,artScores:null,deadline:'Hard stop afterR40; noR41.',standardFiles:[],compatibilityFiles:[],comparison:{},metadata:{},scope:'GPT standard left shoulder root and shared left-horn/native-hair root only. No new frozen input/catalog/rating is written.'};
const delta=[];
for(const group of ['layers','anatomy'])for(const[key,src]of Object.entries(previous[group])){
 const before=await fs.readFile(path.resolve(runtime,'.'+src));
 const file=path.join(out,group==='layers'?'parts':'anatomy-parts',key+'.svg');
 const after=await fs.readFile(file),same=sha(before)===sha(after);
 const item={group,key,file,beforeSha256:sha(before),afterSha256:sha(after),byteIdentical:same};
 evidence.standardFiles.push(item);if(!same)delta.push(group+'/'+key);
 if(!same&&!['layers/body','anatomy/left-arm','layers/headwear'].includes(group+'/'+key))throw new Error('Protected standard art changed: '+group+'/'+key);
}
if(delta.length!==3)throw new Error('Expected only body/left-arm/headwear delta');
evidence.artDelta=delta;
const compat=await read(path.join(out,'compatibility/manifest.json'));
for(const[id,pose]of Object.entries(previous.compatibility.poses))for(const group of ['layers','anatomy'])for(const[key,src]of Object.entries(pose[group])){
 const before=await fs.readFile(path.resolve(runtime,'.'+src));
 const file=path.join(out,'compatibility',compat.poses[id][group][key]);
 const after=await fs.readFile(file),same=sha(before)===sha(after);
 if(!same)throw new Error('Protected native target art changed: '+id+'/'+group+'/'+key);
 evidence.compatibilityFiles.push({pose:id,group,key,sha256:sha(after),byteIdentical:true});
}
const inventory=await read(path.join(out,'round6-before/compatibility-hashes.json'));
for(const f of inventory.files)if(sha(await fs.readFile(path.join(out,f.file)))!==f.sha256)throw new Error('Local compatibility file rewritten: '+f.file);
evidence.compatibility={poses:Object.keys(compat.poses).length,frozenArtFiles:evidence.compatibilityFiles.length,allLocalFilesBytePreserved:inventory.files.length,regenerated:false};
const beforeCollar=await fs.readFile(path.join(out,'round6-before/gpt-collar-pose.mjs'),'utf8');
const afterCollar=await fs.readFile(path.join(root,'tools/remake/characters/gpt-collar-pose.mjs'),'utf8');
const beforeMain=await fs.readFile(path.join(out,'round6-before/gpt.mjs'),'utf8');
const afterMain=await fs.readFile(path.join(root,'tools/remake/characters/gpt.mjs'),'utf8');
const beforeHorns=await fs.readFile(path.join(out,'round6-before/gpt-human-materials.mjs'),'utf8');
const afterHorns=await fs.readFile(path.join(root,'tools/remake/characters/gpt-human-materials.mjs'),'utf8');
const handMarker=' const palm=',sewingMarker='export function gptCollarSleeve()',analysisMarker='return {pieces:out,anatomy:{parts},analysis:{';
evidence.sourceProtection={fullHandAnchorsAndSewingSourceSuffixUnchanged:beforeCollar.slice(beforeCollar.indexOf(handMarker))===afterCollar.slice(afterCollar.indexOf(handMarker)),sleeveAndCollarSewingUnchanged:beforeCollar.slice(beforeCollar.indexOf(sewingMarker))===afterCollar.slice(afterCollar.indexOf(sewingMarker)),mainArtworkFunctionUnchanged:beforeMain.split(analysisMarker)[0]===afterMain.split(analysisMarker)[0]};
evidence.sourceProtection.boneAndRidgeDefinitionsUnchanged=beforeHorns.split(' const roots=')[0]===afterHorns.split(' const roots=')[0];
if(Object.values(evidence.sourceProtection).some(v=>!v))throw new Error('Protected hand/garment/main art source changed');
const oldArm=await fs.readFile(path.resolve(runtime,'.'+previous.anatomy['left-arm']),'utf8');
const newArm=await fs.readFile(path.join(out,'anatomy-parts/left-arm.svg'),'utf8');
const nativePaintMarker='<g data-component="gpt-source-faithful-native-shoulder-overlap"';
evidence.sourceProtection.original436ShoulderPaintSuffixUnchanged=oldArm.slice(oldArm.indexOf(nativePaintMarker))===newArm.slice(newArm.indexOf(nativePaintMarker));
if(!evidence.sourceProtection.original436ShoulderPaintSuffixUnchanged)throw new Error('Original436 cap paint changed');
evidence.geometry={preserved436Attachment:[55,54.9],previousAuthoredStart:[55.3,56.9],unchangedMotionAnchors:{shoulder:[55.3,56.9],elbow:[43.7,94],wrist:[51.9,75],pinch:[62.3,64.2]},oldFirstCubic:[[55.3,56.9],[51.2,57.5],[50.3,63.5],[47.9,70.8]],exactSplitT:.25,unchangedDistalRemainder:[[52.7515625,58.2984375],[50.65625,60.58125],[49.7,65.325],[47.9,70.8]],method:'Only proximal outer fill/contour returns to the retained436 endpoint. Exact de Casteljau remainder; no entire-arm shift, cap deletion, skin rectangle or sleeve cover.'};
const bare=await fs.readFile(path.join(out,'mannequin.svg'));
const oldBare=await fs.readFile(path.join(out,'round6-before/mannequin.svg'));
await sharp(bare,{density:432}).png().toFile(path.join(out,'round6-bare-complete-6x.png'));
const sourceFiles=[path.join(repo,'../qq-show-fashion/fashion/extracted/1000016-436.swf/frames/1.svg'),path.join(runtime,'native/body/n1.svg')];
const sourceBytes=await Promise.all(sourceFiles.map(p=>fs.readFile(p)));
const panels=[];
for(const[i,b]of [...sourceBytes,oldBare,bare].entries()){
 const png=await sharp(b,{density:432}).extract({left:43*6,top:49*6,width:29*6,height:31*6}).png().toBuffer();
 panels.push({input:label(['WHOLE436 / NATIVE100','WHOLE N1 / NATIVE100','FROZEN GPT R38','R6 / UNSCORED'][i],174),left:i*174,top:0},{input:png,left:i*174,top:40});
}
await sharp({create:{width:696,height:226,channels:4,background:'#eeebf2'}}).composite(panels).png().toFile(path.join(out,'round6-left-shoulder-source-old-new-6x.png'));
evidence.sourceStudy=sourceFiles.map((file,i)=>({file,sha256:sha(sourceBytes[i])}));
const jointBoxes=[{label:'NECK / BOTH SHOULDERS / ELBOWS / FULL PALMS',box:[26,47,109,61],x:0,y:0},{label:'PELVIS / BOTH KNEES',box:[40,87,60,92],x:0,y:420},{label:'BOTH ANKLES / FEET',box:[38,176,65,50],x:400,y:420}];
const jointPanels=[];for(const j of jointBoxes){const[x,y,w,h]=j.box;jointPanels.push({input:label(j.label,w*6),left:j.x,top:j.y},{input:await sharp(bare,{density:432}).extract({left:x*6,top:y*6,width:w*6,height:h*6}).png().toBuffer(),left:j.x,top:j.y+40});}
await sharp({create:{width:800,height:1020,channels:4,background:'#eeebf2'}}).composite(jointPanels).png().toFile(path.join(out,'round6-all-joints-6x.png'));
const oldBody=await fs.readFile(path.resolve(runtime,'.'+previous.layers.body));
const a=await sharp(oldBody,{density:432}).ensureAlpha().raw().toBuffer({resolveWithObject:true}),b=await sharp(path.join(out,'parts/body.svg'),{density:432}).ensureAlpha().raw().toBuffer();
const difference={scale:6,threshold:3,pixels:0,bbox:[10000,10000,0,0]},paint=Buffer.from(a.data);
for(let i=0;i<b.length;i+=4){if(Math.max(...[0,1,2,3].map(j=>Math.abs(a.data[i+j]-b[i+j])))<=3)continue;const x=i/4%a.info.width/6,y=Math.floor(i/4/a.info.width)/6;difference.pixels++;difference.bbox=[Math.min(difference.bbox[0],x),Math.min(difference.bbox[1],y),Math.max(difference.bbox[2],x),Math.max(difference.bbox[3],y)];paint[i]=255;paint[i+1]=0;paint[i+2]=255;paint[i+3]=255;}
await sharp(paint,{raw:a.info}).extract({left:40*6,top:49*6,width:50*6,height:52*6}).png().toFile(path.join(out,'round6-body-delta-6x.png'));
evidence.rasterDelta=difference;
const allAi=cases.cases.find(c=>c.kind==='all-ai');
const oldAll=await fs.readFile(path.join(frozen,allAi.png));if(sha(oldAll)!==allAi.pngSha256)throw new Error('Frozen R38 all-AI image changed');
const fullPanels=[];for(const[i,[title,png]]of [['FROZEN R38',await sharp(oldAll).resize(420,678).png().toBuffer()],['R6 COMPLETE BARE',await fs.readFile(path.join(out,'mannequin-3x.png'))],['R6 SAME COSTUME',await fs.readFile(path.join(out,'character-3x.png'))]].entries())fullPanels.push({input:label(title,420),left:i*420,top:0},{input:png,left:i*420,top:40});
await sharp({create:{width:1260,height:720,channels:4,background:'#eeebf2'}}).composite(fullPanels).png().toFile(path.join(out,'round6-full-comparison.png'));
const local=path.join(out,'round6-native-mix');await fs.mkdir(local,{recursive:true});
const groups=[...['top','bottom','back','headwear'].map(slot=>({kind:'single',slot,name:slot})),...['top + hands','hands + prop','prop + fingers','headwear + front-hair'].map(slot=>({kind:'pair',slot,name:slot.replaceAll(' + ','_')})),...['multi-8-1','multi-8-2'].map(slot=>({kind:'multi',slot,name:slot}))];
const regression=[];
for(const group of groups){
 const chosen=cases.cases.filter(c=>c.kind===group.kind&&c.slot===group.slot);if(chosen.length!==5)throw new Error('Missing five frozen R38 contexts '+group.name);
 const board=[];
 for(const[i,c]of chosen.entries()){
  const layers=[],sources=[];
  for(const[j,layer]of c.layers.entries()){
   const oldFile=path.resolve(runtime,'.'+layer.src),file=layer.origin==='ai'?path.join(out,layer.src.replace(/^.*\/v-[^/]+\//,'')):oldFile;
   const bytes=await fs.readFile(file);const same=sha(bytes)===sha(await fs.readFile(oldFile));if(!same&&!(layer.origin==='ai'&&layer.key==='headwear'))throw new Error('Fixed wardrobe/hand/wing-tail layer changed: '+c.id+'/'+layer.key);
   const inner=namespace(strip(bytes.toString()),'gpt-r6-fixed-'+i+'-'+j);layers.push(layer.transform?`<g transform="${layer.transform}">${inner}</g>`:inner);sources.push({key:layer.key,origin:layer.origin,file,sha256:sha(bytes),byteIdenticalToR38:same});
  }
  const svg=wrap(layers.join('')),png=await sharp(Buffer.from(svg),{density:216}).png().toBuffer();
  const nativeBytes=await fs.readFile(path.join(frozen,c.nativePng));if(sha(nativeBytes)!==c.nativePngSha256)throw new Error('R38 native picture changed');
  const stem=group.name+'-n'+(i+1);await fs.writeFile(path.join(local,stem+'.svg'),svg);await fs.writeFile(path.join(local,stem+'.png'),png);
  const x=i%3*600,y=Math.floor(i/3)*520;board.push({input:label('R38 N'+(i+1)+' / NATIVE100',280),left:x+10,top:y},{input:label('R6 / '+group.name,280),left:x+310,top:y},{input:await sharp(nativeBytes).resize(280,452).png().toBuffer(),left:x+10,top:y+40},{input:await sharp(png).resize(280,452).png().toBuffer(),left:x+310,top:y+40});
  regression.push({group:group.name,caseId:c.id,pngSha256:sha(png),nativePngSha256:c.nativePngSha256,sourceLayers:sources,artScore:null});
 }
 await sharp({create:{width:1800,height:1040,channels:4,background:'#eeebf2'}}).composite(board).png().toFile(path.join(local,group.name+'.png'));
}
evidence.regression={groups:groups.map(g=>g.name),cases:regression,caseCount:regression.length,handObjectCases:regression.filter(c=>['top_hands','hands_prop','prop_fingers'].includes(c.group)).length,formalCoverageClaim:false};
const nativeHeads=[];
for(let i=0;i<5;i++)nativeHeads.push({input:label('R38 N'+(i+1)+' / SHARED HEADWEAR ONLY',300),left:i*300,top:0},{input:await sharp(path.join(local,'headwear-n'+(i+1)+'.svg'),{density:432}).extract({left:45*6,top:0,width:50*6,height:55*6}).png().toBuffer(),left:i*300,top:40});
await sharp({create:{width:1500,height:370,channels:4,background:'#eeebf2'}}).composite(nativeHeads).png().toFile(path.join(out,'round6-horn-native-five-6x.png'));
const hornCompare=[];
for(const[i,[title,file]]of [['R38 NATIVE FRONT',path.join(root,'ai-workspace/workspace/reviews/20261110/gpt-r38-horn-root-native-6x.png')],['R6 NATIVE FRONT',path.join(local,'headwear-n1.svg')],['R38 GPT FRONT',path.join(root,'ai-workspace/workspace/reviews/20261110/gpt-r38-horn-root-ai-front-6x.png')],['R6 GPT FRONT',path.join(local,'headwear_front-hair-n1.svg')]].entries()){
 const png=file.endsWith('.svg')?await sharp(file,{density:432}).extract({left:35*6,top:0,width:70*6,height:65*6}).png().toBuffer():await fs.readFile(file);
 hornCompare.push({input:label(title,420),left:i*420,top:0},{input:png,left:i*420,top:40});
}
await sharp({create:{width:1680,height:430,channels:4,background:'#eeebf2'}}).composite(hornCompare).png().toFile(path.join(out,'round6-horn-native-ai-front-old-new-6x.png'));
evidence.hornRoot={changedFile:'parts/headwear.svg',sharedByStandardAndNativeMix:true,newRootContact:[60,31],headwearPoseVariantsChanged:0,nativeHairFilesChanged:0,aiHairFilesChanged:0,automaticAiHairSelection:false,upperBoneAndRidgeDefinitionsUnchanged:evidence.sourceProtection.boneAndRidgeDefinitionsUnchanged,method:'Extend the horn own continuous keratin base inward into scalp envelope, remove the floating closed-cup lower contour, add its returned bone/contact shadow. Right horn retains prior source; no added hair patch or native recolor.'};
evidence.metadata={mainSourceChange:'Only sixthRefinement/humanReviewIteration/reviewStatus analysis metadata; artwork-generating prefix is byte-identical.',files:['analysis.json','ANALYSIS.md'],beforeAnalysisSha256:sha(await fs.readFile(path.join(out,'round6-before/analysis.json'))),afterAnalysisSha256:sha(await fs.readFile(path.join(out,'analysis.json')))};
for(const file of ['round6-left-shoulder-source-old-new-6x.png','round6-bare-complete-6x.png','round6-all-joints-6x.png','round6-body-delta-6x.png','round6-full-comparison.png','round6-horn-native-five-6x.png','round6-horn-native-ai-front-old-new-6x.png',...groups.map(g=>'round6-native-mix/'+g.name+'.png')])evidence.comparison[file]={sha256:sha(await fs.readFile(path.join(out,file)))};
evidence.sources={};for(const file of ['gpt.mjs','gpt-collar-pose.mjs','gpt-human-materials.mjs','gpt-round6-evidence.mjs'])evidence.sources[file]={sha256:sha(await fs.readFile(path.join(root,'tools/remake/characters',file)))};
await fs.writeFile(path.join(out,'round6-evidence.json'),JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify({out,artDelta:delta,compatibility:evidence.compatibility,regression:regression.length,handObjectCases:evidence.regression.handObjectCases,rasterDelta:difference,artScores:null}));

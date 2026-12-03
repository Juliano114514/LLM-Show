import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {namespace,strip,wrap} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),repo=path.dirname(root);
const out=path.join(root,'ai-workspace/workspace/gpt');
const frozen=path.join(root,'results/archived/rounds/gpt/round-31');
const runtime=path.join(root,'ai-workspace/runtime');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const read=async p=>JSON.parse(await fs.readFile(p,'utf8'));
const catalog=await read(path.join(runtime,'review-rounds/round-31/catalog.json'));
const previous=catalog.characters.find(c=>c.id==='gpt'),cases=await read(path.join(frozen,'cases.json'));
const all=cases.cases.find(c=>c.kind==='all-ai');
const old=await fs.readFile(path.join(frozen,all.png));
if(sha(old)!==all.pngSha256)throw new Error('Frozen R31 image changed');
const label=(text,w=420)=>Buffer.from(`<svg width="${w}" height="40"><text x="${w/2}" y="25" text-anchor="middle" font-family="Arial" font-size="14">${text}</text></svg>`);
const ref=await sharp(path.join(root,'ai-workspace/resources/references/gpt.jpg')).resize(420,678,{fit:'contain',background:'#fff'}).png().toBuffer();
const old3=await sharp(old).resize(420,678).png().toBuffer();
const mannequin=await fs.readFile(path.join(out,'mannequin-3x.png'));
const current=await fs.readFile(path.join(out,'character-3x.png'));
const panels=[];
for(const[i,[title,input]]of [['STANDARD',ref],['FROZEN R31 / REJECTED',old3],['NEW COMPLETE ANATOMY',mannequin],['ROUND 4 / UNSCORED',current]].entries())panels.push({input:label(title),left:i*420,top:0},{input,left:i*420,top:42});
await sharp({create:{width:1680,height:730,channels:4,background:'#eeebf2'}}).composite(panels).png().toFile(path.join(out,'round4-comparison.png'));
const detail=[];
for(const[i,file]of ['round4-before/character.svg','character.svg','mannequin.svg'].entries()){
 const bytes=await fs.readFile(path.join(out,file)),png=await sharp(bytes,{density:432}).extract({left:28*6,top:51*6,width:83*6,height:93*6}).png().toBuffer();
 detail.push({input:label(['BEFORE / CURRENT WORKSPACE','AFTER / WAIST-SUSPENDED CURVED CLOTH','BARE / SAME COMPLETE HAND'][i],498),left:i*498,top:0},{input:png,left:i*498,top:40});
}
await sharp({create:{width:1494,height:610,channels:4,background:'#eeebf2'}}).composite(detail).png().toFile(path.join(out,'round4-contact-cloth-detail.png'));
const evidence={character:'gpt',revision:'20261110-round4-after-frozen31',priorFrozenInputHash:cases.inputHash,priorFrozenAllAiPngSha256:all.pngSha256,priorScores:{integration:94,identity:91,standardBody:98,reviewedCases:64,plannedCases:246},currentArtScores:null,comparison:{},preservation:{},sources:{},scope:'Candidate generation and exact-source comparison only. No new frozen round, catalog publication or artistic acceptance is produced.'};
for(const group of ['layers','anatomy'])for(const[key,src]of Object.entries(previous[group])){
 const folder=group==='layers'?'parts':'anatomy-parts';
 const before=await fs.readFile(path.resolve(runtime,'.'+src)),after=await fs.readFile(path.join(out,folder,key+'.svg'));
 evidence.preservation[group+'/'+key]={beforeSha256:sha(before),afterSha256:sha(after),byteIdentical:sha(before)===sha(after)};
}
for(const file of ['character.svg','mannequin.svg','round4-comparison.png','round4-contact-cloth-detail.png','head-6x.png'])evidence.comparison[file]={sha256:sha(await fs.readFile(path.join(out,file)))};
for(const file of ['gpt.mjs','gpt-materials.mjs','gpt-compatibility.mjs','gpt-source-anatomy.mjs','gpt-human-materials.mjs','gpt-cloth-mothers.mjs','gpt-collar-pose.mjs','gpt-native-hair.mjs','gpt-native-materials.mjs','gpt-tail.mjs','gpt-jewels.mjs','gpt-appendage-volume.mjs'])evidence.sources[file]={sha256:sha(await fs.readFile(path.join(root,'tools/remake/characters',file)))};
await fs.writeFile(path.join(out,'round4-evidence.json'),JSON.stringify(evidence,null,2)+'\n');


const required=['layers/body','layers/hands','layers/face','layers/features','layers/front-hair','layers/back-hair',...['rear-leg','front-leg','torso','neck','left-arm','right-arm','hands'].map(k=>'anatomy/'+k)];
for(const key of required)if(!evidence.preservation[key]?.byteIdentical)throw new Error('Accepted R31 anatomy/head input changed: '+key);
evidence.acceptedStandardProtection={passed:true,keys:required,meaning:'Byte protection of the exact standard R31 body/hand/anatomy/face/front-hair inputs; no new artistic score inferred.'};
const compat=await read(path.join(out,'compatibility/manifest.json')),compatSkin=[];
for(const[id,pose]of Object.entries(previous.compatibility.poses))for(const[group,keys]of [['layers',['body','hands']],['anatomy',Object.keys(pose.anatomy)]])for(const key of keys){
 const oldBytes=await fs.readFile(path.resolve(runtime,'.'+pose[group][key]));
 const rel=compat.poses[id][group][key];
 const newBytes=await fs.readFile(path.join(out,'compatibility',rel));
 const same=sha(oldBytes)===sha(newBytes);if(!same)throw new Error('Native target skin or full palm changed: '+id+'/'+group+'/'+key);
 compatSkin.push({pose:id,group,key,beforeSha256:sha(oldBytes),afterSha256:sha(newBytes),byteIdentical:same});
}
evidence.compatibility={poseCount:Object.keys(compat.poses).length,nativeHash:compat.nativeHash,skinAndHandPreservation:compatSkin,sourceManifestSha256:sha(await fs.readFile(path.join(out,'compatibility/manifest.json')))};
const local=path.join(out,'round4-native-mix');await fs.mkdir(local,{recursive:true});
const groups=[...['bottom','top','back','back-hair','headwear'].map(slot=>({name:slot,kind:'single',slot})),...['top + hands','hands + prop','prop + fingers','headwear + front-hair'].map(slot=>({name:slot.replaceAll(' + ','_'),kind:'pair',slot})),{name:'multi-8-1',kind:'multi',slot:'multi-8-1'}];
const mixedEvidence=[];
for(const group of groups){
 const selected=cases.cases.filter(c=>c.kind===group.kind&&c.slot===group.slot);if(selected.length!==5)throw new Error('Missing fixed five-context group '+group.name);
 const board=[];
 for(const[i,c]of selected.entries()){
  const layers=[],sources=[];
  for(const[j,layer]of c.layers.entries()){
   const file=layer.origin==='ai'?path.join(out,layer.src.replace(/^.*\/v-[^/]+\//,'')):path.resolve(runtime,'.'+layer.src);
   const bytes=await fs.readFile(file),inner=namespace(strip(bytes.toString()),'gpt-r4-local-'+i+'-'+j);
   layers.push(layer.transform?`<g transform="${layer.transform}">${inner}</g>`:inner);sources.push({key:layer.key,origin:layer.origin,file,sha256:sha(bytes)});
  }
  const svg=wrap(layers.join('')),png=await sharp(Buffer.from(svg),{density:216}).png().toBuffer();
  const nativeBytes=await fs.readFile(path.join(frozen,c.nativePng));if(sha(nativeBytes)!==c.nativePngSha256)throw new Error('Frozen native picture changed');
  const native=await sharp(nativeBytes).resize(420,678).png().toBuffer();
  const stem=group.name+'-n'+(i+1);await fs.writeFile(path.join(local,stem+'.svg'),svg);await fs.writeFile(path.join(local,stem+'.png'),png);await fs.writeFile(path.join(local,stem+'-native.png'),native);
  const x=i%3*600,y=Math.floor(i/3)*520;
  board.push({input:label('R31 N'+(i+1)+' / NATIVE100',280),left:x+10,top:y},{input:label('LOCAL R4 '+group.name,280),left:x+310,top:y},{input:await sharp(native).resize(280,452).png().toBuffer(),left:x+10,top:y+40},{input:await sharp(png).resize(280,452).png().toBuffer(),left:x+310,top:y+40});
  mixedEvidence.push({group:group.name,frozenCaseId:c.id,nativePngSha256:c.nativePngSha256,newPngSha256:sha(png),sourceLayers:sources,formalArtScore:null});
 }
 const image=path.join(local,group.name+'.png');await sharp({create:{width:1800,height:1040,channels:4,background:'#eeebf2'}}).composite(board).png().toFile(image);evidence.comparison['round4-native-mix/'+group.name+'.png']={sha256:sha(await fs.readFile(image))};
}
evidence.localMixedContextRegression={seed:cases.seed,nativeHash:cases.nativeHash,groups:groups.map(g=>g.name),caseCount:mixedEvidence.length,cases:mixedEvidence,scope:'Same frozen R31 native choices, new local material/compatible target files. No frozen R31 case or rating is changed; no new art score is produced.'};
await fs.writeFile(path.join(out,'round4-evidence.json'),JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify({out,acceptedStandardInputsByteProtected:true,compatPoses:evidence.compatibility.poseCount,compatSkinComparisons:compatSkin.length,localMixed:mixedEvidence.length,newScores:false}));

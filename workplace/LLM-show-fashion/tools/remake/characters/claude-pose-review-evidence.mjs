import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {sourceFaithfulClaudeAnatomy} from './claude-source-anatomy.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const directory=path.join(root,'ai-workspace/workspace/claude');
const runtime=path.join(root,'ai-workspace/runtime');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const snapshot=JSON.parse(await fs.readFile(path.join(runtime,'review-rounds/round-27/catalog.json'),'utf8'));
const prior=snapshot.characters.find(item=>item.id==='claude');
const caption=(text,width)=>Buffer.from(`<svg width="${width}" height="50"><text x="${width/2}" y="26" text-anchor="middle" font-family="Arial" font-size="13" fill="#554439">${text}</text></svg>`);
const panels=[];
for(const [index,[file,label]] of [
 ['pose-repair-mannequin-before.svg','R27 / OLD BARE POSE'],
 ['mannequin.svg','CANDIDATE / SAME COMPLETE GRIP'],
 ['pose-repair-before.svg','R27 / OLD BOOK PLACEMENT'],
 ['character.svg','CANDIDATE / CHEST BOOK GRIP'],
].entries()){
 const svg=await fs.readFile(path.join(directory,file));
 panels.push({input:caption(label,420),left:index*420,top:0},{input:await sharp(svg,{density:216}).png().toBuffer(),left:index*420,top:50});
}
await sharp({create:{width:1680,height:740,channels:4,background:'#eeeaf0'}}).composite(panels).png().toFile(path.join(directory,'pose-repair-before-after.png'));
const detail=[];
for(const [index,[file,label]] of [['pose-repair-before.svg','R27 / SHOULDER-SIDE HAND'],['character.svg','CANDIDATE / PALM-BOOK-FINGERS']].entries()){
 const image=await sharp(await fs.readFile(path.join(directory,file)),{density:576}).extract({left:28*8,top:48*8,width:35*8,height:58*8}).png().toBuffer();
 detail.push({input:caption(label,310),left:index*310,top:0},{input:image,left:index*310+15,top:50});
}
await sharp({create:{width:620,height:530,channels:4,background:'#eeeaf0'}}).composite(detail).png().toFile(path.join(directory,'pose-repair-grip-detail.png'));
const protectedInputs=[];
for(const [group,keys] of [['layers',['face','features','back-hair','front-hair','headwear','shoes','bottom']],['anatomy',['rear-leg','front-leg','torso','neck','right-arm']]])for(const key of keys){
 const previous=await fs.readFile(path.resolve(runtime,'.'+prior[group][key]));
 const relative=(group==='layers'?'parts/':'anatomy-parts/')+key+'.svg';
 const current=await fs.readFile(path.join(directory,relative));
 protectedInputs.push({part:group+'.'+key,baselineSha256:sha(previous),candidateSha256:sha(current),unchanged:sha(previous)===sha(current)});
}
const a=await sourceFaithfulClaudeAnatomy();
const report={character:'claude',date:'2026-11-10',baselineRound:27,baselineInputHash:prior.inputHash,basis:'pose-audit.md: current standard left hand was shoulder-side waving, not chest book gripping.',candidateCharacterSha256:sha(await fs.readFile(path.join(directory,'character.svg'))),candidateMannequinSha256:sha(await fs.readFile(path.join(directory,'mannequin.svg'))),protectedInputs,bareAndDressedGrip:{exactSameRawStructure:a.bookHand===a.bookRearPalm+a.bookFingers,completeGripSha256:sha(a.bookHand),rearPalmSha256:sha(a.bookRearPalm),frontFingersSha256:sha(a.bookFingers),meaning:'The full naked grip is split only by occlusion for the dressed hands/fingers stack. This identity does not itself establish artistic or pose acceptance.'},authorship:'Left standard arm/hand are explicitly authored local curves in native Fashion skin language, not recovered native grip paths. Right arm/hand, legs and trunk keep their existing source borrowing.',standardOnly:true,compatibleNativeTargetHandsMoved:false,artScore:null,poseConsistent:null,accepted:false};
await fs.writeFile(path.join(directory,'POSE_REPAIR_20261110.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({character:'claude',protectedInputs:protectedInputs.length,unchanged:protectedInputs.filter(item=>item.unchanged).length,bareAndDressedGripIdentical:report.bareAndDressedGrip.exactSameRawStructure,directory,artScore:false}));

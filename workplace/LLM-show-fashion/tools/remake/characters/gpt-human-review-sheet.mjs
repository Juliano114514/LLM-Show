import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const repo=path.dirname(root),out=path.join(root,'ai-workspace/workspace/gpt');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const label=(text,width)=>Buffer.from(`<svg width="${width}" height="40"><text x="${width/2}" y="25" text-anchor="middle" font-family="Arial" font-size="15">${text}</text></svg>`);
const files=['character-3x.png','head-6x.png','character.svg','analysis.json'];
const evidence={character:'gpt',date:'2026-11-10',kind:'authored-refinement-evidence-not-an-art-score',sources:{},files:{},preservedLayers:{},independentArtScore:null};
for(const file of files){const bytes=await fs.readFile(path.join(out,file));evidence.files[file]={sha256:sha(bytes)};}
for(const [file,expected]of Object.entries({body:'28d10ec8e91955cf019fa42990b3bfd7b787c32f090aa0060637fb895cd684ed','back-hair':'29daedf75d02c1e60e88246d50d8b79708c2b7377ce0b575782cfd26a9ed4891','front-hair':'ed163c8bc2a1282174c3f71f8c9b929d86a90cf934020a2de6df7fb9ebd7ab05'})){
 const bytes=await fs.readFile(path.join(out,'parts',file+'.svg')),actual=sha(bytes);
 evidence.preservedLayers[file]={expectedBeforeSha256:expected,actualSha256:actual,byteIdentical:actual===expected};
}
for(const file of ['results/newest/human_review_newest.txt','ai-workspace/resources/references/gpt.jpg']){const bytes=await fs.readFile(path.join(root,file));evidence.sources[file]={sha256:sha(bytes)};}
for(const file of ['gpt.mjs','gpt-materials.mjs','gpt-compatibility.mjs','gpt-human-materials.mjs','gpt-source-anatomy.mjs']){
 const bytes=await fs.readFile(path.join(root,'tools/remake/characters',file));evidence.sources['tools/remake/characters/'+file]={sha256:sha(bytes)};
}
const panels=[];
const before=await fs.readFile(path.join(out,'human-review-before/character-3x.png'));
const after=await fs.readFile(path.join(out,'character-3x.png'));
const reference=await sharp(path.join(root,'ai-workspace/resources/references/gpt.jpg')).resize(420,678,{fit:'contain',background:'#fff'}).png().toBuffer();
for(const [i,[title,input]] of [['STANDARD',reference],['INCOMING WORKSPACE',before],['HUMAN REVIEW REFINEMENT',after]].entries())panels.push({input:label(title,420),left:i*420,top:0},{input,left:i*420,top:42});
await sharp({create:{width:1260,height:730,channels:4,background:'#eeeaf2'}}).composite(panels).png().toFile(path.join(out,'human-review-comparison.png'));
const detailPanels=[];
for(const [i,file] of ['human-review-before/character.svg','character.svg'].entries()){
 const bytes=await fs.readFile(path.join(out,file));
 const crop=await sharp(bytes,{density:432}).extract({left:20*6,top:55*6,width:100*6,height:105*6}).png().toBuffer();
 detailPanels.push({input:label(i?'AFTER / BODY-RESPONSIVE CLOTH':'BEFORE / BODY-RESPONSIVE CLOTH',600),left:i*600,top:0},{input:crop,left:i*600,top:40});
}
await sharp({create:{width:1200,height:680,channels:4,background:'#eeeaf2'}}).composite(detailPanels).png().toFile(path.join(out,'human-review-cloth-detail.png'));
for(const file of ['human-review-comparison.png','human-review-cloth-detail.png'])evidence.files[file]={sha256:sha(await fs.readFile(path.join(out,file)))};
await fs.writeFile(path.join(out,'human-review-evidence.json'),JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify({character:'gpt',out,preservedLayers:evidence.preservedLayers,artScoresGenerated:false}));

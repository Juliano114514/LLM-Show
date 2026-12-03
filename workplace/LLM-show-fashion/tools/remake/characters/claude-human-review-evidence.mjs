import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const directory=path.join(root,'ai-workspace/workspace/claude');
const old=path.join(root,'results/newest/claude/src');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const before=await fs.readFile(path.join(old,'character.svg'));
const after=await fs.readFile(path.join(directory,'character.svg'));
await fs.writeFile(path.join(directory,'human-review-before.svg'),before);
const caption=(text,width)=>Buffer.from(`<svg width="${width}" height="46"><text x="${width/2}" y="26" text-anchor="middle" font-family="Arial" font-size="15" fill="#554439">${text}</text></svg>`);
const full=[];
for(const [index,svg] of [before,after].entries()){
 const image=await sharp(svg,{density:216}).png().toBuffer();
 full.push({input:caption(index?'20261110 / CANDIDATE':'NEWEST / HUMAN REVIEW BASELINE',460),left:index*460,top:4},{input:image,left:index*460+20,top:54});
}
await sharp({create:{width:920,height:750,channels:4,background:'#eeeaf0'}}).composite(full).png().toFile(path.join(directory,'human-review-before-after.png'));
const details=[];
for(const [index,svg] of [before,after].entries()){
 const image=await sharp(svg,{density:432}).extract({left:25*6,top:51*6,width:85*6,height:83*6}).png().toBuffer();
 details.push({input:caption(index?'CANDIDATE / CLOTH AND BOOK':'BEFORE / CLOTH AND BOOK',540),left:index*540,top:4},{input:image,left:index*540+15,top:50});
}
await sharp({create:{width:1080,height:570,channels:4,background:'#eeeaf0'}}).composite(details).png().toFile(path.join(directory,'human-review-details.png'));
const protectedFiles=['parts/body.svg','parts/face.svg','parts/features.svg','parts/back-hair.svg','parts/front-hair.svg','parts/hands.svg',...['rear-leg','front-leg','torso','neck','left-arm','right-arm','hands'].map(key=>'anatomy-parts/'+key+'.svg')];
const comparison=[];
for(const file of protectedFiles){
 const a=await fs.readFile(path.join(old,file)),b=await fs.readFile(path.join(directory,file));
 comparison.push({file,beforeSha256:sha(a),afterSha256:sha(b),unchanged:sha(a)===sha(b)});
}
const inputs=[];
for(const file of ['claude.mjs','claude-cloth-volume.mjs','claude-human-review-evidence.mjs'])inputs.push({file,sha256:sha(await fs.readFile(new URL(file,import.meta.url)))});
await fs.writeFile(path.join(directory,'HUMAN_REVIEW_REPAIR_20261110.json'),JSON.stringify({character:'claude',date:'2026-11-10',humanReviewSha256:sha(await fs.readFile(path.join(root,'results/newest/human_review_newest.txt'))),baselineCharacterSha256:sha(before),candidateCharacterSha256:sha(after),inputs,protectedFiles:comparison,artScore:null,accepted:false,meaning:'Authored refinement evidence only; unchanged component hashes and successful rendering do not imply fusion98 or identity90.'},null,2)+'\n');
console.log(JSON.stringify({character:'claude',protectedFiles:comparison.length,unchanged:comparison.filter(item=>item.unchanged).length,directory,artScore:false}));

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');
const out=path.join(root,'ai-workspace/workspace/gemini'),old=path.join(root,'results/newest/gemini');
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const oldSvg=await fs.readFile(path.join(old,'src/character.svg')),newSvg=await fs.readFile(path.join(out,'character.svg'));
const ref=await fs.readFile(path.join(root,'ai-workspace/resources/references/gemini.jpg'));
const label=s=>Buffer.from(`<svg width="420" height="40"><text x="210" y="25" text-anchor="middle" font-family="Arial" font-size="15" fill="#4c405b">${s}</text></svg>`);
const entries=await Promise.all([sharp(ref).resize(420,678,{fit:'contain',background:'#ffffff'}).png().toBuffer(),sharp(oldSvg,{density:216}).png().toBuffer(),sharp(newSvg,{density:216}).png().toBuffer()]);
await sharp({create:{width:1260,height:730,channels:4,background:'#eeebf2'}}).composite(entries.flatMap((input,i)=>[{input,left:i*420,top:45},{input:label(['STANDARD REFERENCE','PREVIOUS FROZEN R20','HUMAN-REVIEW REPAIR'][i]),left:i*420,top:0}])).png().toFile(path.join(out,'human-review-before-after.png'));
const details=[];
for(const [i,input] of [oldSvg,newSvg].entries()){
 const six=await sharp(input,{density:432}).png().toBuffer();
 details.push({input:await sharp(six).extract({left:35*6,top:50*6,width:82*6,height:83*6}).png().toBuffer(),left:i*500,top:40});
 details.push({input:Buffer.from(`<svg width="500" height="32"><text x="250" y="23" text-anchor="middle" font-family="Arial" font-size="14">${i?'NEW / BODY-BOUND CLOTH VOLUME':'FROZEN R20 / HUMAN BASELINE'}</text></svg>`),left:i*500,top:0});
}
await sharp({create:{width:1000,height:550,channels:4,background:'#eeebf2'}}).composite(details).png().toFile(path.join(out,'human-review-cloth-detail.png'));
const code={};
for(const name of ['gemini.mjs','gemini-anatomy.mjs','gemini-costume.mjs','gemini-hair.mjs','gemini-human-materials.mjs','gemini-compatible-costume.mjs','gemini-compatibility.mjs'])code[name]=sha(await fs.readFile(new URL(name,import.meta.url)));
const protectedLayers={};
for(const key of ['body','face','features','hands','headwear','back']){
 const before=sha(await fs.readFile(path.join(old,'src/parts',key+'.svg'))),after=sha(await fs.readFile(path.join(out,'parts',key+'.svg')));
 protectedLayers[key]={before,after,unchanged:before===after};
}
await fs.writeFile(path.join(out,'HUMAN_REVIEW_REPAIR_20261110.json'),JSON.stringify({character:'gemini',date:'2026-11-10',sourceHumanReviewSha256:sha(await fs.readFile(path.join(root,'ai-workspace/workspace/reviews/20261110/human_review_baseline.txt'))),oldRound:20,oldArtSha256:sha(oldSvg),newArtSha256:sha(newSvg),code,protectedLayers,artisticScore:null,acceptance:'Pending independent review of new frozen combinations and browser audit; this sheet does not produce or imply 98/90.',changes:['Native source hair paint contrast increased, two repeated lower falls removed; actual source curves retained.','Authored rib-cage contact, chest-inset return shadows, waist load, elbow compression and hip-bearing skirt folds participate in the real clothing layers.','Fixed migrated Gemini anatomy/knit-resource paths. Compatibility clothing functions share the new bodice, skirt and elbow repair; root must regenerate variants.']},null,2)+'\n');
console.log(JSON.stringify({out,protectedLayers:Object.fromEntries(Object.entries(protectedLayers).map(([k,v])=>[k,v.unchanged])),scoresGenerated:false}));

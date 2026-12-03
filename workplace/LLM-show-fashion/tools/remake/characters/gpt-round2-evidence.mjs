import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),repo=path.dirname(root);
const out=path.join(root,'ai-workspace/workspace/gpt');
const frozen=path.join(root,'results/archived/rounds/gpt/round-27');
const runtime=path.join(root,'ai-workspace/runtime');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const read=async p=>JSON.parse(await fs.readFile(p,'utf8'));
const catalog=await read(path.join(runtime,'review-rounds/round-27/catalog.json'));
const previous=catalog.characters.find(c=>c.id==='gpt'),cases=await read(path.join(frozen,'cases.json'));
const all=cases.cases.find(c=>c.kind==='all-ai');
const old=await fs.readFile(path.join(frozen,all.png));
if(sha(old)!==all.pngSha256)throw new Error('Frozen R27 image changed');
const label=(text,w=420)=>Buffer.from(`<svg width="${w}" height="40"><text x="${w/2}" y="25" text-anchor="middle" font-family="Arial" font-size="14">${text}</text></svg>`);
const ref=await sharp(path.join(root,'ai-workspace/resources/references/gpt.jpg')).resize(420,678,{fit:'contain',background:'#fff'}).png().toBuffer();
const old3=await sharp(old).resize(420,678).png().toBuffer();
const mannequin=await fs.readFile(path.join(out,'mannequin-3x.png'));
const current=await fs.readFile(path.join(out,'character-3x.png'));
const panels=[];
for(const[i,[title,input]]of [['STANDARD',ref],['FROZEN R27 / REJECTED',old3],['NEW COMPLETE ANATOMY',mannequin],['ROUND 2 / UNSCORED',current]].entries())panels.push({input:label(title),left:i*420,top:0},{input,left:i*420,top:42});
await sharp({create:{width:1680,height:730,channels:4,background:'#eeebf2'}}).composite(panels).png().toFile(path.join(out,'round2-comparison.png'));
const detail=[];
for(const[i,file]of ['round2-before/character.svg','character.svg','mannequin.svg'].entries()){
 const bytes=await fs.readFile(path.join(out,file)),png=await sharp(bytes,{density:432}).extract({left:28*6,top:51*6,width:83*6,height:93*6}).png().toBuffer();
 detail.push({input:label(['BEFORE / CURRENT WORKSPACE','AFTER / COLLAR AND CLOTH','BARE / SAME COMPLETE HAND'][i],498),left:i*498,top:0},{input:png,left:i*498,top:40});
}
await sharp({create:{width:1494,height:610,channels:4,background:'#eeebf2'}}).composite(detail).png().toFile(path.join(out,'round2-contact-cloth-detail.png'));
const evidence={character:'gpt',revision:'20261110-round2-after-frozen27',priorFrozenInputHash:cases.inputHash,priorFrozenAllAiPngSha256:all.pngSha256,priorScores:{integration:90,identity:89,standardBody:95,reviewedCases:36,plannedCases:246},currentArtScores:null,comparison:{},preservation:{},sources:{},scope:'Candidate generation and exact-source comparison only. No new frozen round, catalog publication or artistic acceptance is produced.'};
for(const group of ['layers','anatomy'])for(const[key,src]of Object.entries(previous[group])){
 const folder=group==='layers'?'parts':'anatomy-parts';
 const before=await fs.readFile(path.resolve(runtime,'.'+src)),after=await fs.readFile(path.join(out,folder,key+'.svg'));
 evidence.preservation[group+'/'+key]={beforeSha256:sha(before),afterSha256:sha(after),byteIdentical:sha(before)===sha(after)};
}
for(const file of ['character.svg','mannequin.svg','round2-comparison.png','round2-contact-cloth-detail.png','head-6x.png'])evidence.comparison[file]={sha256:sha(await fs.readFile(path.join(out,file)))};
for(const file of ['gpt.mjs','gpt-materials.mjs','gpt-compatibility.mjs','gpt-source-anatomy.mjs','gpt-human-materials.mjs','gpt-cloth-mothers.mjs','gpt-collar-pose.mjs','gpt-native-hair.mjs','gpt-native-materials.mjs','gpt-tail.mjs'])evidence.sources[file]={sha256:sha(await fs.readFile(path.join(root,'tools/remake/characters',file)))};
await fs.writeFile(path.join(out,'round2-evidence.json'),JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify({out,unchanged:Object.entries(evidence.preservation).filter(([,v])=>v.byteIdentical).map(([k])=>k),newScores:false}));

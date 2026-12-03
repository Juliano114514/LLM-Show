import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');
const out=path.join(root,'ai-workspace/workspace/qwen'),r27=path.join(root,'results/archived/rounds/qwen/round-27');
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const cases=JSON.parse(await fs.readFile(path.join(r27,'cases.json'),'utf8')),full=cases.cases.find(entry=>entry.kind==='all-ai');
const label=s=>Buffer.from(`<svg width="420" height="40"><text x="210" y="26" text-anchor="middle" font-family="Arial" font-size="14" fill="#4b4162">${s}</text></svg>`);
const fit=file=>sharp(file).resize(420,678,{fit:'contain',background:'#fff'}).png().toBuffer();
const standard=await fit(path.join(root,'ai-workspace/resources/references/qwen.jpg'));
await sharp({create:{width:1680,height:740,channels:4,background:'#eeebf2'}}).composite([
 {input:label('INITIAL STANDARD / POSE'),left:0,top:0},{input:standard,left:0,top:50},
 {input:label('R27 / OPEN OUTWARD PALM'),left:420,top:0},{input:await fit(path.join(r27,'standard-study/standard-mannequin.png')),left:420,top:50},
 {input:label('REPAIRED / CHEST-SIDE CURLED GRIP'),left:840,top:0},{input:await fs.readFile(path.join(out,'mannequin-3x.png')),left:840,top:50},
 {input:label('DRESSED / SAME ACTUAL ARM AND HAND'),left:1260,top:0},{input:await fs.readFile(path.join(out,'character-3x.png')),left:1260,top:50}
]).png().toFile(path.join(out,'pose-repair-standard-comparison.png'));
await sharp({create:{width:1260,height:740,channels:4,background:'#eeebf2'}}).composite([
 {input:label('INITIAL STANDARD'),left:0,top:0},{input:standard,left:0,top:50},
 {input:label('R27 / ID82 / MIX84'),left:420,top:0},{input:await fit(path.join(r27,full.png)),left:420,top:50},
 {input:label('POST-R27 / UNSCORED CANDIDATE'),left:840,top:0},{input:await fs.readFile(path.join(out,'character-3x.png')),left:840,top:50}
]).png().toFile(path.join(out,'pose-repair-before-after.png'));
const currentFiles={};for(const f of ['parts/body.svg','parts/hands.svg','parts/fingers.svg','parts/top.svg','parts/prop.svg','parts/front-hair.svg','character-3x.png','mannequin-3x.png','head-6x.png'])currentFiles[f]=sha(await fs.readFile(path.join(out,f)));
await fs.writeFile(path.join(out,'pose-repair-evidence.json'),JSON.stringify({character:'qwen',localDate:'2026-11-10',sourceRound:27,sourceInputHash:cases.inputHash,sourceSeed:cases.seed,sourceFullAiPngSha256:full.pngSha256,sourceBodySha256:full.layers.find(entry=>entry.key==='body').sha256,currentFiles,score:null,accepted:false,reviewMeaning:'Post-R27 character-agent candidate; rendering and self-viewing do not establish an independent score.',standardArm:{shoulder:[55,58],elbow:[41.5,108.5],wrist:[45,82],palm:[49,76],fanGrip:[49,78],sourceNativeHand:'1000017-448 / pose-0 screenRight',transform:'translate(3 12) translate(140 0) scale(-1 1)',upperArm:'explicit derived contour reconnecting unchanged shoulder to rigidly moved native forearm and curled hand',sourceReferenceUncertainty:'The sleeve hides the exact elbow in the initial illustration; the principal visible wrist/palm/fan placement is the primary pose anchor.'},changedStandardBody:true,compatibilityNativeTargetsMoved:false,colorAudit:{rule:'Compare corresponding hue families only; no exact hex, brightness, saturation, area or gradient-range matching required.',hair:'blue-purple source palette and retained side braid; fine native crown paint kept inside Qwen-specific swept forehead, generic chest curls removed',costume:'white qipao front / blue and indigo robe / muted gold trim retained in corresponding regions',result:'No intentional hue-family substitution. Material depth and local highlights are permitted; independent visual check still required.'},viewedFrozenFeedback:['native-1.png','native-2.png','native-3.png','native-4.png','native-5.png','identity.png','reference-notes.md','components/top.png','components/front-hair.png','pairs/top_hands.png','pairs/hands_prop.png','multi/multi-8-1.png','standard-study/standard-vs-reference.png','cases.json'],remainingRisks:['Derived upper-arm/elbow contour needs independent native-style evaluation','Hanging sleeves still occupy large panels; new elbow-root pressure is not an automatic art pass','Qwen-specific native-paint forehead may still need fringe/side-braid transition refinement','Mixed native hands cannot be changed to the standard gripping pose; only the fan/pouch object-local contact is adjusted']},null,2)+'\n');
console.log(JSON.stringify({character:'qwen',sourceRound:27,score:null,output:out,bodyChanged:true}));

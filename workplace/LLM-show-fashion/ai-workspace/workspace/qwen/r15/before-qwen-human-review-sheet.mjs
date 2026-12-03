import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');
const out=path.join(root,'ai-workspace/workspace/qwen'),before=path.join(out,'human-review-before');
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const label=(s,w=420)=>Buffer.from(`<svg width="${w}" height="40"><text x="${w/2}" y="26" text-anchor="middle" font-family="Arial" font-size="15" fill="#4b4162">${s}</text></svg>`);
const standard=await sharp(path.join(root,'ai-workspace/resources/references/qwen.jpg')).resize(420,678,{fit:'contain',background:'#fff'}).png().toBuffer();
await sharp({create:{width:1260,height:740,channels:4,background:'#eeebf2'}}).composite([
 {input:label('STANDARD / INITIAL ZIPZIPPIPE'),left:0,top:0},{input:standard,left:0,top:50},
 {input:label('BEFORE / SAVED WORKING INPUT'),left:420,top:0},{input:await fs.readFile(path.join(before,'character-3x.png')),left:420,top:50},
 {input:label('20261110 / CANDIDATE / UNSCORED'),left:840,top:0},{input:await fs.readFile(path.join(out,'character-3x.png')),left:840,top:50}
]).png().toFile(path.join(out,'human-review-before-after.png'));
await sharp({create:{width:1320,height:580,channels:4,background:'#eeebf2'}}).composite([
 {input:label('BEFORE / HAIR + CHEST',660),left:0,top:0},{input:await fs.readFile(path.join(before,'head-6x.png')),left:0,top:45},
 {input:label('AFTER / NATIVE FRINGE + FITTED CLOTH',660),left:660,top:0},{input:await fs.readFile(path.join(out,'head-6x.png')),left:660,top:45}
]).png().toFile(path.join(out,'human-review-details.png'));
const inputs={};for(const file of ['character-3x.png','head-6x.png','parts/body.svg','parts/front-hair.svg','parts/top.svg','parts/bottom.svg'])inputs[file]=sha(await fs.readFile(path.join(out,file)));
const beforeBody=sha(await fs.readFile(path.join(before,'body.svg'))),afterBody=inputs['parts/body.svg'];
await fs.writeFile(path.join(out,'human-review-evidence.json'),JSON.stringify({character:'qwen',localDate:'2026-11-10',protocol:'human-calibrated-candidate-v1',artScore:null,accepted:false,meaning:'Character-agent preview only; independent frozen mixed-case review still required.',beforeBodySha256:beforeBody,afterBodySha256:afterBody,bodyByteIdentical:beforeBody===afterBody,inputs,retainedIdentity:['round side hat','blue-purple hair','character-specific interlaced braid','standing-collar Chinese dress','fan palm and lowered soft pouch','exact complete standard anatomy'],nativeBorrowing:['Full1014731-482 crown/temple curl paths and gradient paint, recolored only','Full1014731-402 rear crown from immutable original file','Existing1026875 long-mother rigid root/fall construction retained','Existing1017384-430 native cloth pressure construction retained'],derivedChanges:['Chest/waist volume follows actual authored fitted-bodice boundary','Elbow compression shaded inside mask of the unchanged native arm contours','Ivory cloth follows waistband compression through curved free-hanging fold and hem return'],remainingRisks:['Native1014731 temple curls are fuller than reference; sidepart balance and braid joins need independent identity review','Long robe still contains large cloth panels; pressure/return improvement alone is not proof of98','No new randomized native/AI contexts or final compatibility images reviewed by this character agent']},null,2)+'\n');
console.log(JSON.stringify({character:'qwen',bodyByteIdentical:beforeBody===afterBody,out,independentlyScored:false}));

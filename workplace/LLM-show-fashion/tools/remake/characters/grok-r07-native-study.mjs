// Role-local visual study: exact native frames/regions plus three R07 states.
// The character receives authored facing planes, not these reference images.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const role=path.join(root,'ai-workspace/workspace/grok');
const research=path.join(root,'ai-workspace/workspace/research/native-material-units');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const label=(text,w=440)=>Buffer.from(`<svg width="${w}" height="30"><text x="12" y="21" font-family="Arial" font-size="13" fill="#493e50">${text}</text></svg>`);
async function board(output,name,items,width,height){await sharp({create:{width,height,channels:4,background:'#f2edf4'}}).composite(items).png().toFile(path.join(output,name));}

export async function buildGrokR07NativeStudy(output){
 const units=[
  {id:'cloth-black-pressure-return',crop:[56,53,36,26],title:'1031454-442 / shape0 / p19.s0',observed:'Chest/shoulder return below the white neckline: a large dark face with a short reflected turn near the right root, not a continuous rim.',applied:'Replace continuous collar edge light with short tapered authored faces; keep the black backing matte.'},
  {id:'cloth-red-sleeve-return',crop:[65,81,12,16],title:'1017384-448 / shape2 / p52.s5',observed:'This named unit is visibly in the LOWER BODICE at x67.1-74.8 y83.25-94.8, not a standalone sleeve. Unequal compressed returns converge and reopen. The original frame also shows sleeve-to-wrist narrowing.',applied:'Author unequal pressure wedges at the collar roots. Do not move these abdomen curves onto a collar or claim to transplant a sleeve.'},
  {id:'cloth-white-pressure-fork',crop:[71,91,11,15],title:'1001072-442 / shape0 / p0.s13',observed:'Waist-side pressure fork: unequal pale faces and short bright tips meet at a load point. Neck opening, shoulder edges and waist closure belong to the original vest.',applied:'Keep the existing light linen shoulder ruffles distinct from the dark backing and wine facing. Existing linen paths remain unchanged.'}
 ];
 const contexts=[],regions=[],records=[];
 for(const [i,unit]of units.entries()){
  const folder=path.join(research,'units',unit.id),metaBytes=await fs.readFile(path.join(folder,'metadata.json')),meta=JSON.parse(metaBytes);
  const file=path.join(research,'sources',meta.source.id,'original-frame.svg'),bytes=await fs.readFile(file);
  if(sha(bytes)!==meta.source.svgSha256)throw Error('Native reference changed '+unit.id);
  const proof=await fs.readFile(path.join(folder,'source-proof.png'));
  if(sha(proof)!==meta.files.proof.sha256)throw Error('Native source proof changed '+unit.id);
  const context=await sharp(bytes,{density:216}).resize(420,678,{fit:'contain',background:'#fff'}).png().toBuffer();
  contexts.push({input:label(unit.title),left:i*440,top:0},{input:context,left:i*440+10,top:34});
  const [x,y,w,h]=unit.crop;
  const region=await sharp(bytes,{density:864}).extract({left:x*12,top:y*12,width:w*12,height:h*12}).resize(420,280,{fit:'contain',background:'#fff'}).png().toBuffer();
  regions.push({input:label(unit.title),left:i*440,top:0},{input:region,left:i*440+10,top:34});
  records.push({...unit,source:meta.source,frameFile:path.relative(root,file).replaceAll('\\','/'),frameSha256:sha(bytes),metadataSha256:sha(metaBytes),sourceProofSha256:sha(proof),use:'Visual reference only; new collar vectors are authored, no native curve/paint transplant.'});
 }
 await board(output,'native-contexts.png',contexts,1320,720);
 await board(output,'native-regions.png',regions,1320,328);
 const states=[
  {label:'Exact frozen R06',full:path.join(output,'F1-before.svg'),top:path.join(root,'ai-workspace/runtime/review-rounds/round-66/assets/ai/grok/v-5a05c40742d108ff/parts/top.svg')},
  {label:'Held R07 / unaccepted WIP',full:path.join(role,'r07-held-wip/F1.svg'),top:path.join(role,'r07-held-wip/top.svg')},
  {label:'Released R07 / current',full:path.join(output,'F1-after.svg'),top:path.join(role,'parts/top.svg')}
 ];
 const combined=[...regions],collars=[];
 for(const [i,state]of states.entries()){
  for(const [row,file]of [state.full,state.top].entries()){
   const crop=await sharp(await fs.readFile(file),{density:864}).extract({left:46*12,top:47*12,width:49*12,height:29*12}).resize(588,348).png().toBuffer();
   collars.push({input:label(state.label+(row?' / top only':' / actual F1'),608),left:i*608,top:row*390},{input:crop,left:i*608+10,top:row*390+34});
  }
  const top=await sharp(await fs.readFile(state.top),{density:864}).extract({left:46*12,top:47*12,width:49*12,height:29*12}).resize(420,280,{fit:'contain',background:'#fff'}).png().toBuffer();
  combined.push({input:label(state.label+' / actual top'),left:i*440,top:340},{input:top,left:i*440+10,top:374});
  const full=await sharp(await fs.readFile(state.full),{density:216}).png().toBuffer();
  combined.push({input:label(state.label+' / F1'),left:i*440,top:680},{input:full,left:i*440+10,top:714});
 }
 await board(output,'collar-three-states.png',collars,1824,780);
 await board(output,'native-informed-before-after.png',combined,1320,1410);
 await fs.writeFile(path.join(output,'native-study.json'),JSON.stringify({purpose:'R07 post-release native-informed author comparison; no scores',records,states:states.map(s=>({label:s.label,full:path.relative(root,s.full).replaceAll('\\','/'),top:path.relative(root,s.top).replaceAll('\\','/')})),limits:'A lower-bodice pressure fold is a material-direction reference, not proof of collar anatomy. Character collar geometry, roots and occlusion remain authored from p07. Hair is unchanged and no new hair-reference claim is made.'},null,2)+'\n');
 return records;
}

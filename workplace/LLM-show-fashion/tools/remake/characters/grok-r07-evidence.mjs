// R07 author proof. Replays the signed R06 layer ledger, never draws or scores.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,wrap} from '../../fashion-character.mjs';
import {replaceComponent} from '../../fashion-brushwork.mjs';
import {buildGrokR07NativeStudy} from './grok-r07-native-study.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const runtime=path.join(root,'ai-workspace/runtime'),role=path.join(root,'ai-workspace/workspace/grok');
const output=path.join(role,'r07-final-evidence'),history=path.join(root,'results/R06/grok');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const reportBytes=await fs.readFile(path.join(history,'review.json'));
const report=JSON.parse(reportBytes),ledgerBytes=await fs.readFile(path.join(history,'browser/evidence.json'));
const ledger=JSON.parse(ledgerBytes);
if(report.reportStatus!=='signed'||report.inputHash!==ledger.inputHash||report.sampleSha256!==ledger.sampleHash)throw Error('Signed R06 evidence mismatch');
if(sha(reportBytes)!=='5019ae43ff66660100047347f5563dce8f9ad0a7d23c3c3d12af15795f0f8212')throw Error('Signed R06 report hash changed');
const historicalProof=[];
for(const board of report.evidence.boards){
 const bytes=await fs.readFile(path.join(history,board.file));
 if(sha(bytes)!==board.sha256)throw Error('Changed R06 browser proof '+board.file);
 historicalProof.push({file:board.file,sha256:sha(bytes)});
}
await fs.mkdir(output,{recursive:true});
const sources=[],cache=new Map();
async function compose(layers,current,label){
 const images=[],records=[];
 for(const layer of layers){
  const frozen=path.resolve(runtime,'.'+layer.path),before=await fs.readFile(frozen);
  if(sha(before)!==layer.sha256)throw Error('Changed frozen input '+layer.path);
  // Only this role's top changes. All other actually selected parcels, native
  // transforms and standard visibility/assembly remain the exact frozen ones.
  const changed=current&&layer.source==='ai'&&layer.slot==='top';
  const file=changed?path.join(role,layer.pose==='standard'?'parts/top.svg':'compatibility/'+layer.pose+'/parts/top.svg'):frozen;
  const bytes=changed?await fs.readFile(file):before;
  const key=sha(bytes)+'|'+(layer.transform||'');
  if(!cache.has(key)){
   const inner=layer.transform?`<g transform="${layer.transform}">${strip(bytes.toString())}</g>`:strip(bytes.toString());
   cache.set(key,Buffer.from(wrap(inner)).toString('base64'));
  }
  images.push(`<image x="0" y="0" width="140" height="226" href="data:image/svg+xml;base64,${cache.get(key)}"/>`);
  records.push({...layer,actualFile:path.relative(root,file).replaceAll('\\','/'),actualSha256:sha(bytes)});
 }
 const svg=wrap(images.join(''));
 await fs.writeFile(path.join(output,label+'.svg'),svg);
 await sharp(Buffer.from(svg),{density:216}).png().toFile(path.join(output,label+'.png'));
 sources.push({label,layers:records});
 return svg;
}
const scenes=[{name:'F1',selection:ledger.full.selection,layers:ledger.full.layers},...ledger.cases.map((c,i)=>({name:'M'+(i+1),caseId:c.caseId,selection:c.mixed,layers:c.mixedLayers}))];
for(const scene of scenes)for(const current of [false,true])await compose(scene.layers,current,scene.name+'-'+(current?'after':'before'));
const title=(text,width)=>Buffer.from(`<svg width="${width}" height="30"><text x="12" y="21" font-family="Arial" font-size="14" fill="#493e50">${text}</text></svg>`);
async function board(file,items,width,height){await sharp({create:{width,height,channels:4,background:'#f2edf4'}}).composite(items).png().toFile(path.join(output,file));}
const full=[];
for(const [i,state]of ['before','after'].entries()){
 full.push({input:title(state==='before'?'Exact frozen R06 / F1':'R07 author draft / same F1 layers',440),left:i*440,top:0});
 full.push({input:await fs.readFile(path.join(output,'F1-'+state+'.png')),left:i*440+10,top:34});
}
await board('full-before-after.png',full,880,720);
const details=[],mixtures=[];
for(const [i,name]of ['F1','M2'].entries())for(const [j,state]of ['before','after'].entries()){
 const svg=await fs.readFile(path.join(output,name+'-'+state+'.svg'));
 const input=await sharp(svg,{density:864}).extract({left:46*12,top:47*12,width:49*12,height:29*12}).png().toBuffer();
 details.push({input:title(name+' / '+(state==='before'?'frozen R06':'R07'),608),left:j*608,top:i*390});
 details.push({input,left:j*608+10,top:i*390+34});
}
await board('collar-before-after.png',details,1216,780);
for(const [i,name]of ['M1','M2','M3'].entries())for(const [j,state]of ['before','after'].entries()){
 mixtures.push({input:title(name+' / '+(state==='before'?'frozen R06':'R07'),440),left:j*440,top:i*720});
 mixtures.push({input:await fs.readFile(path.join(output,name+'-'+state+'.png')),left:j*440+10,top:i*720+34});
}
await board('fixed-mixtures-before-after.png',mixtures,880,2160);
const switches=ledger.switches.filter(s=>s.step),switchPanels=[];
for(const [i,scene]of switches.entries())for(const [j,current]of [false,true].entries()){
 const label='switch-'+i+'-'+(current?'after':'before'),svg=await compose(scene.layers,current,label);
 const input=await sharp(Buffer.from(svg),{density:432}).extract({left:39*6,top:24*6,width:65*6,height:54*6}).resize(325,270).png().toBuffer();
 switchPanels.push({input:title((current?'R07':'R06')+' / switch '+i,345),left:i*345,top:j*310});
 switchPanels.push({input,left:i*345+10,top:j*310+32});
}
await board('switches-before-after.png',switchPanels,1725,620);
// Validate that no nearby anatomy or design layer changed in the active draft.
const protectedLayers=[];
for(const layer of ledger.full.layers.filter(l=>l.slot!=='top')){
 const active=path.join(role,'parts',layer.slot+'.svg');
 if(sha(await fs.readFile(active))!==layer.sha256)throw Error('Unexpected active standard layer change: '+layer.slot);
 protectedLayers.push(layer.slot);
}
for(const layer of ledger.standardBody.layers){
 const active=path.join(role,layer.slot==='body.hands'?'anatomy-parts/hands.svg':'parts/'+layer.slot+'.svg');
 if(sha(await fs.readFile(active))!==layer.sha256)throw Error('Unexpected standard body change: '+layer.slot);
}
const frozenCatalog=JSON.parse(await fs.readFile(path.join(runtime,'review-rounds/round-66/catalog.json'),'utf8'));
const frozenCharacter=frozenCatalog.characters.find(c=>c.id==='grok');
if(frozenCharacter.inputHash!==report.inputHash)throw Error('R06 catalog role input mismatch');
const frozenManifest=frozenCharacter.compatibility;
const activeManifest=JSON.parse(await fs.readFile(path.join(role,'compatibility/manifest.json'),'utf8'));
const poseChanges=[],topIsolation=[];
const withoutCollar=svg=>replaceComponent(svg,'grok-remake-high-vampire-collar','');
const oldTop=await fs.readFile(path.resolve(runtime,'.'+frozenCharacter.layers.top),'utf8');
const newTop=await fs.readFile(path.join(role,'parts/top.svg'),'utf8');
topIsolation.push({id:'standard',collarVectorChanged:sha(oldTop)!==sha(newTop),outsideCollarIdentical:withoutCollar(oldTop)===withoutCollar(newTop)});
for(const [id,pose]of Object.entries(activeManifest.poses)){
 const changes=[];
 for(const [key,value]of Object.entries(pose.hashes)){
  const rel=key.startsWith('anatomy.')?pose.anatomy[key.slice(8)]:pose.layers[key];
  if(rel&&sha(await fs.readFile(path.join(role,'compatibility',rel)))!==value.svgSha256)throw Error('Draft hash mismatch '+id+'/'+key);
  if(value.svgSha256!==frozenManifest.poses[id].hashes[key]?.svgSha256)changes.push(key);
 }
 if(changes.some(key=>key!=='top'))throw Error('Unexpected nearby compatibility change '+id+'/'+changes);
 const parent=frozenManifest.poses[id];
 const bindingIdentical=JSON.stringify(pose.binding)===JSON.stringify(parent.binding);
 if(!bindingIdentical||pose.targetGeometryHash!==parent.targetGeometryHash)throw Error('Changed target binding '+id);
 const before=await fs.readFile(path.resolve(runtime,'.'+parent.layers.top),'utf8'),after=await fs.readFile(path.join(role,'compatibility',pose.layers.top),'utf8');
 topIsolation.push({id,collarVectorChanged:sha(before)!==sha(after),outsideCollarIdentical:withoutCollar(before)===withoutCollar(after)});
 poseChanges.push({id,changedLayers:changes,targetGeometryHash:pose.targetGeometryHash,bindingIdentical});
}
if(topIsolation.some(row=>!row.outsideCollarIdentical||!row.collarVectorChanged))throw Error('Collar isolation mismatch');
const codeHashMismatches=[];
for(const [name,value]of Object.entries(activeManifest.codeHashes))if(sha(await fs.readFile(new URL(name,import.meta.url)))!==value)codeHashMismatches.push(name);
if(codeHashMismatches.length)throw Error('Generator hash mismatch '+codeHashMismatches.join(','));
const nativeStudy=await buildGrokR07NativeStudy(output);
const artDirection=await fs.readFile(path.join(root,'ai-workspace/state/fashion-art-direction.md'));
await fs.writeFile(path.join(output,'sources.json'),JSON.stringify({purpose:'R07 post-release final author regression, not formal sample/freeze/review or scores',finding:'GK-R06-01 collar height and native-informed facing/root planes only',r06InputHash:report.inputHash,r06ReportSha256:sha(reportBytes),r06LedgerSha256:sha(ledgerBytes),r06SampleSha256:report.sampleSha256,artDirectionSha256:sha(artDirection),historicalProof,scenes:scenes.map(({layers,...scene})=>scene),switchSteps:switches.map(s=>s.step),sources,protectedLayers,standardBodyLayersUnchanged:true,poseChanges,nativeStudy},null,2)+'\n');
await fs.writeFile(path.join(output,'verification.json'),JSON.stringify({purpose:'Post-release R07 author scope/structure verification, not artistic scores',compatibilityValidation:activeManifest.validation,topIsolation,codeHashMismatches,protectedLayers,poseChanges,standardBodyLayersUnchanged:true},null,2)+'\n');
await sharp(path.join(root,'../../ai-reference/grok/standard.jpg')).resize({height:1000}).png().toFile(path.join(output,'reference-standard.png'));
await fs.writeFile(path.join(output,'index.html'),'<!doctype html><meta charset="utf-8"><title>Grok released R07 author proof</title><style>body{font:16px Arial;background:#eee9f1;color:#493e50}img{display:block;max-width:100%;background:white}h2{font-size:16px}</style><h1>Grok R07 after explicit release</h1><p>GK-R06-01 collar only. Exact signed R06 selections; native-informed authored facing planes. Earlier R07 remains unaccepted WIP. Unscored.</p>'+['native-informed-before-after.png','native-contexts.png','native-regions.png','collar-three-states.png','collar-before-after.png','full-before-after.png','fixed-mixtures-before-after.png','switches-before-after.png','reference-standard.png'].map(f=>`<h2>${f}</h2><img src="${f}">`).join(''));
console.log(JSON.stringify({role:'grok',authorTurn:'R07',poseCount:poseChanges.length,protectedLayers,standardBodyLayersUnchanged:true,output:path.relative(root,output),scored:false}));

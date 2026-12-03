import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,namespace,wrap} from '../../fashion-character.mjs';
import {assertSvgPathCommands} from '../svg-path-commands.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),repo=path.dirname(root),pub=path.join(root,'ai-workspace/runtime'),art=path.join(root,'ai-workspace/workspace/deepseek'),out=path.join(art,'iteration-5');
const frozen=path.join(root,'results/archived/rounds/deepseek/round-17'),compat=path.join(art,'compatibility');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const read=async f=>strip(await fs.readFile(f,'utf8')),native=src=>path.resolve(pub,'.'+src);
const label=(s,w=420)=>Buffer.from(`<svg width="${w}" height="35"><text x="${w/2}" y="23" text-anchor="middle" fill="#574d60" font-family="Arial" font-size="14">${s}</text></svg>`);
const png=async svg=>sharp(Buffer.from(svg),{density:216}).png().toBuffer();
await fs.mkdir(path.join(out,'tail-roots'),{recursive:true});await fs.mkdir(path.join(out,'regressions'),{recursive:true});
const contracts=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json'))),manifest=JSON.parse(await fs.readFile(path.join(compat,'manifest.json'))),cases=JSON.parse(await fs.readFile(path.join(frozen,'cases.json')));
const evidence={revision:5,nativeHash:contracts.nativeHash,frozenRound:17,frozenInputHash:cases.inputHash,frozenSeed:cases.seed,contractSha256:sha(await fs.readFile(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json'))),standardBodyPreservedFromR17:null,tailRoots:[],regressions:[],codeHashes:{},note:'Own diagnostics/render evidence only; no independent art score or acceptance.'};
const oldBody=cases.cases.find(c=>c.kind==='all-ai'||c.id.endsWith('--all-ai')).layers.find(l=>l.key==='body');
evidence.standardBodyPreservedFromR17=sha(await fs.readFile(path.join(art,'parts/body.svg')))===oldBody.sha256;
const atlas=[];
for(const[id,t]of [['standard',null],...Object.entries(contracts.poses)]){
 const base=t?path.join(compat,id):art,bodyFile=path.join(base,'parts/body.svg'),tailFile=path.join(base,'parts/back.svg'),body=await read(bodyFile),tail=await read(tailFile),head=await read(path.join(art,'parts/face.svg'))+await read(path.join(art,'parts/features.svg'));
 const handsFile=t?path.join(base,'anatomy/hands.svg'):path.join(art,'anatomy-parts/hands.svg');
 const svg=wrap(namespace(tail,id+'-tail')+namespace(body,id+'-body')+namespace(head,id+'-head')+namespace(await read(handsFile),id+'-hands'));assertSvgPathCommands(svg,id+' unclothed tail-root diagnostic');
 const full=await png(svg),detail=await sharp(full).extract({left:69*3,top:96*3,width:65*3,height:87*3}).resize(390,522).png().toBuffer();
 const dest=path.join(out,'tail-roots',id+'.png');await fs.writeFile(path.join(out,'tail-roots',id+'.svg'),svg);
 await sharp({create:{width:840,height:713,channels:4,background:'#eeeaf2'}}).composite([{input:label(id+' / BODY + COMPLETE TAIL'),left:0,top:0},{input:full,left:0,top:35},{input:label('PELVIC ROOT / NO GARMENT COVER'),left:420,top:0},{input:detail,left:435,top:65}]).png().toFile(dest);
 evidence.tailRoots.push({id,targetGeometryHash:t?.targetGeometryHash||'standard-custom-body',bodySha256:sha(await fs.readFile(bodyFile)),backSha256:sha(await fs.readFile(tailFile)),bodyNativeSvgUnmoved:t?.nativeBodySrc||null,pelvicTailRoot:[77,103,77.2,110],diagnosticSvgSha256:sha(Buffer.from(svg)),png:path.relative(art,dest).replaceAll('\\','/'),pngSha256:sha(await fs.readFile(dest))});
 const i=atlas.length/2;atlas.push({input:label(id,280),left:(i%5)*280,top:Math.floor(i/5)*487},{input:await sharp(full).resize(280,452).png().toBuffer(),left:(i%5)*280,top:Math.floor(i/5)*487+35});
}
// Each body/tail pair is also saved separately above at3x and6x detail.
await sharp({create:{width:1400,height:1461,channels:4,background:'#eeeaf2'}}).composite(atlas).png().toFile(path.join(out,'tail-roots','all-13.png'));
const oldReview=JSON.parse(await fs.readFile(path.join(frozen,'independent-review.json'))),failed=new Map();
function findFailures(value){if(!value||typeof value!=='object')return;if(value.caseId&&Number.isFinite(value.score)&&value.score<98)failed.set(value.caseId,value.score);for(const v of Object.values(value))findFailures(v);}
findFailures(oldReview);evidence.reviewedFailedCaseIds=[...failed].map(([caseId,oldScore])=>({caseId,oldScore}));
for(const c of cases.cases.filter(c=>failed.has(c.id)||c.slot==='back'||c.id.endsWith('--all-ai'))){
 let current='';const sources=[];
 for(const [i,l]of c.layers.entries()){
  const own=l.origin==='ai',f=own?(l.poseVariant&&l.poseVariant!=='standard'?path.join(compat,l.poseVariant,'parts',l.key+'.svg'):path.join(art,'parts',l.key+'.svg')):native(l.src),raw=await fs.readFile(f),inner=namespace(strip(raw.toString()),'r17-regression-'+i);
  current+=l.transform?`<g transform="${l.transform}">${inner}</g>`:inner;sources.push({key:l.key,origin:l.origin,source:own?path.relative(art,f).replaceAll('\\','/'):l.src,sourceSha256:sha(raw),originalFrozenSourceSha256:l.sha256,nativeUnchanged:own?null:sha(raw)===l.sha256});
 }
 const svg=wrap(current);assertSvgPathCommands(svg,c.id);const originalNative=await fs.readFile(path.join(frozen,c.nativePng)),oldAi=await fs.readFile(path.join(frozen,c.png)),nativeMetadata=await sharp(originalNative).metadata();
 // Match the frozen PNG raster density before displaying all three at420px;
 // otherwise the current vector alone would look artificially sharper.
 const updated=await sharp(Buffer.from(svg),{density:72*nativeMetadata.width/140}).png().toBuffer(),dest=path.join(out,'regressions',c.id+'.png'),composite=[];
 for(const[i,b]of [originalNative,oldAi,updated].entries())composite.push({input:label(['NATIVE / SAME FROZEN CONTEXT','REJECTED R17 INPUT','FIFTH DRAFT / SAME CONTEXT'][i]),left:i*420,top:0},{input:await sharp(b).resize(420,678).png().toBuffer(),left:i*420,top:35});
 await sharp({create:{width:1260,height:713,channels:4,background:'#eeeaf2'}}).composite(composite).png().toFile(dest);evidence.regressions.push({id:c.id,png:path.relative(art,dest).replaceAll('\\','/'),pngSha256:sha(await fs.readFile(dest)),frozenOldPngSha256:c.pngSha256,matchedFrozenRasterSize:[nativeMetadata.width,nativeMetadata.height],sources});
}
for(const f of ['deepseek.mjs','deepseek-anatomy.mjs','deepseek-drape.mjs','deepseek-apron-volume.mjs','deepseek-materials.mjs','deepseek-tail.mjs','deepseek-compatibility.mjs','deepseek-regressions.mjs'])evidence.codeHashes[f]=sha(await fs.readFile(new URL(f,import.meta.url)));
evidence.characterSvgSha256=sha(await fs.readFile(path.join(art,'character.svg')));evidence.compatibilityManifestSha256=sha(await fs.readFile(path.join(compat,'manifest.json')));
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify({tailRootViews:evidence.tailRoots.length,regressions:evidence.regressions.length,standardBodyPreservedFromR17:evidence.standardBodyPreservedFromR17,nativeLayersUnchanged:evidence.regressions.every(c=>c.sources.every(s=>s.nativeUnchanged!==false)),evidence:path.relative(repo,path.join(out,'evidence.json'))}));

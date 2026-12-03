import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,wrap,namespace,order} from '../../fashion-character.mjs';
import {geminiCompatibilityTop} from './gemini-compatible-costume.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),runtime=path.join(root,'ai-workspace/runtime');
const output=path.join(root,'ai-workspace/workspace/gemini');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const frozenCatalog=JSON.parse(await fs.readFile(path.join(runtime,'review-rounds/round-29/catalog.json'),'utf8'));
const frozen=frozenCatalog.characters.find(c=>c.id==='gemini');
const current=JSON.parse(await fs.readFile(path.join(runtime,'catalog.json'),'utf8'));
const contracts=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json'),'utf8'));
const read=async src=>strip(await fs.readFile(path.resolve(runtime,'.'+src),'utf8'));
const labels=['NATIVE BODY / SAME CONTACT','FROZEN R29 CLOTHING','ROUND3 CLOTHING CANDIDATE'];
const title=(text,w=420)=>Buffer.from(`<svg width="${w}" height="40"><text x="${w/2}" y="25" text-anchor="middle" font-family="Arial" font-size="14">${text}</text></svg>`);
async function sheet(file,inners,titles=labels){
 const cells=[];for(let i=0;i<inners.length;i++)cells.push({input:await sharp(Buffer.from(wrap(inners[i])),{density:216}).png().toBuffer(),left:i*420,top:43},{input:title(titles[i]),left:i*420,top:0});
 await sharp({create:{width:inners.length*420,height:730,channels:4,background:'#eeebf2'}}).composite(cells).png().toFile(path.join(output,file));
}
const face=await read(current.slots.find(s=>s.id==='face').native[0].src),features=await read(current.slots.find(s=>s.id==='features').native[0].src);
const samples=[];
for(const id of ['native-body-1','native-body-8','native-body-9']){
 const target=contracts.poses[id],body=await read(target.nativeBodySrc),hands=[];
 for(const side of ['screenLeft','screenRight'])hands.push(namespace(strip(await fs.readFile(path.join(root,'ai-workspace/workspace/pose-contracts',target.anchors.upper[side].nativeParcelSrc),'utf8')),id+'-'+side));
 const arms={screenLeft:await read(target.parts['left-arm'].src),screenRight:await read(target.parts['right-arm'].src)};
 const next=geminiCompatibilityTop(target.anchors.upper,arms),previous=await read(frozen.compatibility.poses[id].layers.top);
 const compose=top=>namespace(body,'body')+namespace(top,'top')+namespace(face,'face')+namespace(features,'features')+namespace(hands.join(''),'hands');
 const file='round3-top-'+id+'.png';await sheet(file,[compose(''),compose(previous),compose(next)]);
 samples.push({target:id,targetGeometryHash:target.targetGeometryHash,armFamilies:target.families,file,source:'Exact current contract body and complete native hand parcels, current Gemini compatibility clothing function. This is a garment preview, not a regenerated compatibility manifest or score.'});
}
const old=wrap((await Promise.all(order.map(async key=>namespace(await read(frozen.layers[key]),'r27-'+key)))).join(''));
const now=await fs.readFile(path.join(output,'character.svg'),'utf8');
await sheet('round3-standard-before-after.png',[strip(old),strip(now)],['FROZEN R29 / SAME POSE','ROUND3 / CLOTHING AND MATERIAL']);
await sheet('round3-hair-root-before-after.png',[await read(frozen.layers['back-hair']),strip(await fs.readFile(path.join(output,'parts/back-hair.svg'),'utf8'))],['R29 / NATIVE DETAILED FALLS','ROUND3 / HAIR ASSEMBLY']);
const protectedLayers={};
for(const key of ['body','face','features','hands','front-hair']){
 const before=await fs.readFile(path.resolve(runtime,'.'+frozen.layers[key])),after=await fs.readFile(path.join(output,'parts',key+'.svg'));
 protectedLayers[key]={frozenSha256:sha(before),newSha256:sha(after),unchanged:sha(before)===sha(after)};
}
const anatomyChanges={};
for(const key of ['rear-leg','front-leg','torso','neck','left-arm','right-arm','hands']){
 const before=await fs.readFile(path.resolve(runtime,'.'+frozen.anatomy[key])),after=await fs.readFile(path.join(output,'anatomy-parts',key+'.svg'));
 anatomyChanges[key]={beforeSha256:sha(before),afterSha256:sha(after),changed:sha(before)!==sha(after)};
}
const oldBare=wrap(namespace(await read(frozen.layers.body),'old-bare-body')+namespace(await read(frozen.layers.face),'old-bare-face')+namespace(await read(frozen.layers.features),'old-bare-features')+namespace(await read(frozen.anatomy.hands),'old-bare-hands'));
const newBare=await fs.readFile(path.join(output,'mannequin.svg'),'utf8');
await sheet('round3-mannequin-before-after.png',[strip(oldBare),strip(newBare)],['FROZEN R29 / COMPLETE BARE BODY','ROUND3 / COMPLETE BARE BODY']);
const wristCrops=[];
for(const [i,svg] of [oldBare,newBare].entries()){
 const png=await sharp(Buffer.from(svg),{density:864}).extract({left:37*12,top:58*12,width:25*12,height:40*12}).png().toBuffer();
 await fs.writeFile(path.join(output,i?'round3-wrist-after-12x.png':'round3-wrist-before-12x.png'),png);
 wristCrops.push({input:png,left:i*320+10,top:43},{input:title(i?'ROUND3 BARE WRIST / 12x':'R29 BARE WRIST / 12x',320),left:i*320,top:0});
}
await sharp({create:{width:640,height:530,channels:4,background:'#eeebf2'}}).composite(wristCrops).png().toFile(path.join(output,'round3-wrist-before-after.png'));
const colorAudit={rule:'Corresponding hue families only; value, saturation, exact color, gradient area/curve are not color rejection grounds.',reference:path.resolve(runtime,'.'+frozen.reference),referenceSha256:sha(await fs.readFile(path.resolve(runtime,'.'+frozen.reference))),illustrationViewed:true,regions:[
 {part:'crown and upper hair',referenceHueFamily:'blue-violet',candidateHueFamily:'blue-violet',close:true,note:'Darkness is not a hue error; no brightness matching was performed.'},
 {part:'lower hair curls',referenceHueFamily:'violet / pink-violet',candidateHueFamily:'violet',close:true,note:'No demand for the exact pink-violet area or gradient extent; underlying eight whole source-fall geometry is preserved.'},
 {part:'eyes',referenceHueFamily:'magenta and gold',candidateHueFamily:'magenta and gold',close:true},
 {part:'main clothing / inset / crossed waist',referenceHueFamily:'navy-violet / neutral ivory / violet',candidateHueFamily:'navy-violet / neutral ivory / violet',close:true},
 {part:'ear interior / tail / crystal',referenceHueFamily:'pink-violet / blue-violet / multi-hue crystal',candidateHueFamily:'pink-violet / blue-violet / multi-hue crystal',close:true}],deductionIssued:false,scope:'Author visual color audit only; independent reviewer must assess the frozen new inputs.'};
const codeHashes={};for(const name of ['gemini.mjs','gemini-anatomy.mjs','gemini-costume.mjs','gemini-material.mjs','gemini-hair.mjs','gemini-compatible-costume.mjs','gemini-compatibility.mjs','gemini-round2-materials.mjs','gemini-round3-surfaces.mjs'])codeHashes[name]=sha(await fs.readFile(new URL(name,import.meta.url)));
await fs.writeFile(path.join(output,'ROUND3_EVIDENCE_20261110.json'),JSON.stringify({character:'gemini',sourceRound:29,sourceInputHash:frozen.inputHash,newArtSha256:sha(Buffer.from(now)),protectedLayers,anatomyChanges,colorAudit,codeHashes,previews:samples,score:null,status:'New mutable candidate only. Root still must generate compatibility, freeze a fresh seed and commission independent review.'},null,2)+'\n');
console.log(JSON.stringify({character:'gemini',samples:samples.length,protectedLayers:Object.fromEntries(Object.entries(protectedLayers).map(([k,v])=>[k,v.unchanged])),newArtSha256:sha(Buffer.from(now)),out:output}));

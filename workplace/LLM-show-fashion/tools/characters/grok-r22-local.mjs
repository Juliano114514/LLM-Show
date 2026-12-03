import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {replaceComponent,path as p,line as l} from '../fashion-brushwork.mjs';
import {assertSvgPathCommands} from '../remake/svg-path-commands.mjs';

const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../..');
const base=path.join(repo,'workplace/LLM-show-fashion');
const work=path.join(base,'ai-workspace/workspace/grok');
const adopted=path.join(base,'ai-workspace/runtime/ai/grok/v-65ab974170b63fa6');
const frozen=path.join(base,'ai-workspace/runtime/review-rounds/round-81/assets/ai/grok/v-65ab974170b63fa6');
const out=path.join(base,'results/R22/grok/author');
const sharp=createRequire(path.join(repo,'workplace/LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const crown='<g data-component="grok-remake-black-gold-crown"><g data-component="grok-r22-small-curved-crown-and-raised-ring">'+
 // Unequal curved points grow from a narrow tilted band, rather than one zigzag.
 p('M63.4 22.6L63.1 19.4C64.2 20.3 65.2 20.6 65.8 19.7L66.5 16.7C67.1 17.5 67.5 18.2 68.3 18L69.2 15.3C70 15.6 70.5 16.2 70.9 17C71.7 16.2 72.2 15.5 73 15.3C73.8 16.8 73.6 18 74.8 18.2C76 18.4 76.9 17.4 77.6 16.6L78.7 21.2C73.1 20.7 68.2 21.3 63.4 22.6Z','#28212c','#a78054',.31)+
 p('M64 21.6C68.6 20.4 73.3 20 78.1 20.4L78.2 21.5C73.5 21 68.6 21.6 64 22.8Z','#70513e','#2b2230',.17)+
 l('M64.2 21.5C68.7 20.4 73.4 20 77.9 20.4','#e2bd86',.18)+
 l('M64.3 22.3C68.6 21.2 73.1 20.7 77.6 21.1','#bb9664',.13)+
 // Small pierced returns distinguish each curved point from the dark band.
 p('M66.7 17.8C66.8 18.5 66.9 19.1 67.5 19.2L66.5 19.7ZM69.3 16.3L70 17.1L69.5 17.6L69 17.1ZM73 16.5C73.1 17.2 73.2 17.7 73.6 18.1L72.6 17.7ZM77.4 17.9C76.8 18.6 76 19.1 75.1 19.2L77.7 19.3Z','#8c6849')+
 l('M66.5 17.1C67.1 18 67.6 18.6 68.4 18.3M73.1 15.7C73.8 17.4 73.7 18 74.8 18.5M76 18.3L77.6 17','#e9c796',.12)+
 // The original left crescent meets the ring's mounting at its lower tip.
 p('M68.5 11.1C65.4 11.4 63.6 13.9 63.9 16C64.1 17.8 65.8 19 68.2 19.2C65.8 18.2 65 16.8 65.3 15.1C65.6 13.6 66.8 11.9 68.5 11.1Z','#bd9763','#5b4236',.22)+
 p('M67.7 11.6C65.6 12.5 64.6 14.3 64.7 16C64.8 17 65.5 17.9 66.5 18.4C64.7 17.9 64 16.8 64.3 15.3C64.6 13.7 65.8 12.3 67.7 11.6Z','#f0d3a2')+
 // Raised black central seal, bronze bevel and a separate slanted crossbar.
 '<g transform="translate(70.1 18.7) rotate(-17)">'+
 p('M-2.05 0C-2.05-2.85 2.05-2.85 2.05 0C2.05 2.85-2.05 2.85-2.05 0Z','#1d1823','#71503c',.68)+
 p('M-2.05-.18C-2.05-2.85 2.05-2.85 2.05-.18C2.05 2.5-2.05 2.5-2.05-.18Z','#241a23','#c49c68',.43)+
 l('M-1.7-.9C-1.3-2 0-2.2 1.2-1.5','#f0d3a0',.17)+
 p('M-2.8 2.3L2.6-2.7L2.9-2.3L-2.5 2.6Z','#bc935e','#76543e',.13)+
 l('M-2.5 2.3L2.5-2.4','#e6c38b',.15)+
 p('M-.5-2.5L-.1-3.2L.4-2.5L0-2.1ZM2.5-.3L3.15.1L2.5.5L2.1.1Z','#bd9965')+'</g>'+
 '</g></g>';
// The old separately painted bevel follows the rejected zigzag silhouette;
// replace it together with the crown. New bevels live inside the new crown.
const redraw=s=>replaceComponent(replaceComponent(s,'grok-remake-black-gold-crown',crown),'grok5-metal-crown-thickness','<g data-component="grok5-metal-crown-thickness"></g>');
await fs.mkdir(out,{recursive:true});
let prior=[];
try{prior=JSON.parse(await fs.readFile(path.join(out,'source-diff.json'))).files;}catch(e){if(e.code!=='ENOENT')throw e;}
const files=[];
async function edit(relative,preview=false){
 const source=await fs.readFile(path.join(preview?work:adopted,relative));
 const old=await fs.readFile(path.join(work,relative));
 const after=Buffer.from(redraw(source.toString()));
 if(!preview&&sha(old)!==sha(source)&&sha(old)!==sha(after)&&sha(old)!==prior.find(x=>x.path===relative)?.after)throw Error('Unexpected role workspace '+relative);
 assertSvgPathCommands(after.toString(),relative);
 await fs.writeFile(path.join(work,relative),after);
 files.push({path:relative,before:prior.find(x=>x.path===relative)?.before??sha(source),after:sha(after),previewOnly:preview});
 const name=relative.slice(0,-4);
 for(const scale of [1,3])await sharp(after,{density:72*scale}).png().toFile(path.join(work,name+(scale===1?'':'-3x')+'.png'));
}
for(const relative of ['character.svg','parts/headwear.svg'])await edit(relative);
for(let n=1;n<=12;n++)await edit(`compatibility/native-body-${n}/parts/headwear.svg`);
for(const relative of ['03-costume.svg','body-under-costume.svg',...Array.from({length:12},(_,i)=>`compatibility/native-body-${i+1}/full-compatible.svg`)])await edit(relative,true);
const beforeManifest=await fs.readFile(path.join(adopted,'compatibility/manifest.json'));
const manifest=JSON.parse(beforeManifest);
manifest.standardLayerHashes.headwear=sha(await fs.readFile(path.join(work,'parts/headwear.svg')));
for(const pose of Object.values(manifest.poses))pose.hashes.headwear=sha(await fs.readFile(path.join(work,'compatibility',pose.layers.headwear)));
await fs.writeFile(path.join(work,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
let protectedFiles=0;
for(const relative of ['parts/bottom.svg','parts/body.svg','parts/top.svg','parts/hands.svg','parts/prop.svg','parts/fingers.svg','parts/back-hair.svg','parts/front-hair.svg','parts/face.svg','parts/features.svg','parts/shoes.svg','mannequin.svg']){
 if(sha(await fs.readFile(path.join(work,relative)))!==sha(await fs.readFile(path.join(adopted,relative))))throw Error('Protected layer changed '+relative);
 protectedFiles++;
}
const catalog=JSON.parse(await fs.readFile(path.join(base,'ai-workspace/runtime/catalog.json')));
for(const [id,pose]of Object.entries(manifest.poses)){
 if(pose.targetGeometryHash!==catalog.slots.find(x=>x.id==='body').native.find(x=>x.id===id).geometryHash)throw Error('Target geometry changed');
 for(const [group,entries]of Object.entries({layers:pose.layers,anatomy:pose.anatomy}))for(const [slot,relative]of Object.entries(entries)){
  if(group==='layers'&&slot==='headwear')continue;
  if(sha(await fs.readFile(path.join(work,'compatibility',relative)))!==sha(await fs.readFile(path.join(adopted,'compatibility',relative))))throw Error('Protected compatibility layer changed '+id+'/'+slot);
  protectedFiles++;
 }
}
const original=await fs.readFile(path.join(frozen,'character.svg'));
if(sha(original)!==sha(await fs.readFile(path.join(adopted,'character.svg'))))throw Error('Frozen81/adopted character differ');
const label=(text,w)=>Buffer.from(`<svg width="${w}" height="25"><text x="7" y="18" font-family="Arial" font-size="12" fill="#3b3440">${text}</text></svg>`);
const normal=[],detail=[],compatible=[];
for(const [i,source]of [frozen,work].entries()){
 const bytes=await fs.readFile(path.join(source,'character.svg'));
 const full=await sharp(bytes).png().toBuffer();
 const crop=await sharp(bytes,{density:576}).extract({left:57*8,top:5*8,width:29*8,height:22*8}).png().toBuffer();
 await fs.writeFile(path.join(out,(i?'after':'before')+'-full-1x.png'),full);
 await fs.writeFile(path.join(out,(i?'after':'before')+'-crown-8x.png'),crop);
 normal.push({input:label(i?'R22 author / 1x':'Adopted R21 / 1x',170),left:i*170,top:0},{input:full,left:i*170+15,top:28});
 detail.push({input:label(i?'R22 curved crown / 8x':'R21 geometric crown / 8x',250),left:i*250,top:0},{input:crop,left:i*250,top:28});
}
await sharp({create:{width:340,height:270,channels:4,background:'#f0edf2'}}).composite(normal).png().toFile(path.join(out,'normal-size-before-after.png'));
await sharp({create:{width:500,height:214,channels:4,background:'#f0edf2'}}).composite(detail).png().toFile(path.join(out,'crown-before-after-8x.png'));
for(let n=1;n<=12;n++){
 const svg=await fs.readFile(path.join(work,`compatibility/native-body-${n}/full-compatible.svg`));
 compatible.push({input:label('native-body-'+n,160),left:((n-1)%6)*160,top:Math.floor((n-1)/6)*260},{input:await sharp(svg).png().toBuffer(),left:((n-1)%6)*160+10,top:Math.floor((n-1)/6)*260+28});
}
await sharp({create:{width:960,height:520,channels:4,background:'#f0edf2'}}).composite(compatible).png().toFile(path.join(out,'compatibility-12-1x.png'));
await fs.writeFile(path.join(out,'source-diff.json'),JSON.stringify({baseline:'v-65ab974170b63fa6',frozenRound:81,feedbackSha256:sha(await fs.readFile(path.join(base,'results/R21/grok/feedback.md'))),files,manifestChanges:['standardLayerHashes.headwear','12 poses.*.hashes.headwear'],protectedUnchangedFiles:protectedFiles,originalCrown:crown},null,2)+'\n');
console.log(JSON.stringify({edited:files.length,protectedFiles,authorDirectory:out}));

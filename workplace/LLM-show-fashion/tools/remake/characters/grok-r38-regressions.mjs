import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,namespace,wrap} from '../../fashion-character.mjs';

// Same-input visual regression exports, not tests or aesthetic scoring.
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),repo=path.dirname(root);
const dir=path.join(root,'ai-workspace/workspace/grok'),out=path.join(dir,'round6'),runtime=path.join(root,'ai-workspace/runtime'),frozen=path.join(root,'results/archived/rounds/grok/round-38');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const pb=await fs.readFile(path.join(frozen,'cases.json')),packet=JSON.parse(pb),mb=await fs.readFile(path.join(dir,'compatibility/manifest.json')),manifest=JSON.parse(mb);
if(packet.nativeHash!==manifest.nativeHash)throw Error('R38 native pool changed; cannot replay the same inputs.');
await fs.mkdir(out,{recursive:true});
const caption=(s,w=280)=>Buffer.from(`<svg width="${w}" height="34"><text x="${w/2}" y="23" text-anchor="middle" font-family="Arial" font-size="12" fill="#59445f">${s}</text></svg>`);
async function render(item,{native=false,replace=false}={}){
 let inner='';const sources=[];
 for(const [i,l]of (native?item.nativeLayers:item.layers).entries()){
  const file=replace&&l.origin==='ai'?path.join(dir,'compatibility',manifest.poses[item.selection.__pose].layers[l.key]):path.join(runtime,l.src.replace(/^\//,''));
  const bytes=await fs.readFile(file);if((native||l.origin==='native'||!replace)&&sha(bytes)!==l.sha256)throw Error('Frozen source changed '+l.src);
  let art=namespace(strip(bytes.toString()),'grok-r38-proof-'+i);if(l.transform)art=`<g transform="${l.transform}">${art}</g>`;inner+=art;
  sources.push({key:l.key,origin:l.origin,file:path.relative(root,file).replaceAll('\\','/'),sha256:sha(bytes),frozenSha256:l.sha256,unchanged:sha(bytes)===l.sha256});
 }
 return {svg:wrap(inner),sources};
}
const groups=[{name:'prop',matches:c=>c.kind==='single'&&c.slot==='prop'},{name:'hands-prop',matches:c=>c.kind==='pair'&&c.slot==='hands + prop'},{name:'prop-fingers',matches:c=>c.kind==='pair'&&c.slot==='prop + fingers'},{name:'top',matches:c=>c.kind==='single'&&c.slot==='top'},{name:'bottom',matches:c=>c.kind==='single'&&c.slot==='bottom'},{name:'top-hands',matches:c=>c.kind==='pair'&&c.slot==='top + hands'},{name:'top-bottom',matches:c=>c.kind==='pair'&&c.slot==='top + bottom'},{name:'multi-8-1',matches:c=>c.kind==='multi'&&c.slot==='multi-8-1'}];
const records=[],renders=new Map();
for(const group of groups){
 const panels=[];
 for(const [i,item]of packet.cases.filter(group.matches).entries()){
  const result=await render(item,{replace:true}),name=group.name+'-context-'+(i+1),svgPath=path.join(out,name+'.svg');
  await fs.writeFile(svgPath,result.svg);await sharp(Buffer.from(result.svg),{density:216}).png().toFile(path.join(out,name+'.png'));
  renders.set(group.name+'-'+i,result.svg);
  const row=Math.floor(i/2),col=i%2,left=col*840,top=row*500,inputs=[path.join(frozen,item.nativePng),path.join(frozen,item.png),path.join(out,name+'.png')];
  for(let j=0;j<3;j++)panels.push({input:caption(`N${i+1} / ${['NATIVE 100','R38 BASELINE','R6 SHOULDER ONLY'][j]}`),left:left+j*280,top:top+2},{input:await sharp(inputs[j]).resize(280,452).png().toBuffer(),left:left+j*280,top:top+38});
  records.push({originalCaseId:item.id,selection:item.selection,sources:result.sources,newSvgSha256:sha(result.svg),newPngSha256:sha(await fs.readFile(path.join(out,name+'.png')))});
 }
 await sharp({create:{width:1680,height:1500,channels:4,background:'#eee9f2'}}).composite(panels).png().toFile(path.join(out,'five-context-'+group.name+'.png'));
}
const zooms=[];
for(const [row,context]of [0,2].entries()){
 const item=packet.cases.find(c=>c.kind==='single'&&c.slot==='prop'&&c.context===context),native=await render(item,{native:true});
 for(const [col,svg]of [native.svg,...groups.slice(0,3).map(group=>renders.get(group.name+'-'+context))].entries())zooms.push({input:caption(`N${context+1} / ${['NATIVE','PROP ONLY','HANDS + PROP','PROP + FINGERS'][col]}`,250),left:col*250,top:row*250+3},{input:await sharp(Buffer.from(svg),{density:432}).extract({left:45*6,top:108*6,width:25*6,height:30*6}).png().toBuffer(),left:col*250+45,top:row*250+42});
}
await sharp({create:{width:1000,height:500,channels:4,background:'#eee9f2'}}).composite(zooms).png().toFile(path.join(out,'hand-native-prop-handsprop-propfingers.png'));
const standard=await fs.readFile(path.join(dir,'character.svg')),mannequin=await fs.readFile(path.join(dir,'mannequin.svg'));
const stdPanels=[],stdInputs=[await sharp(path.join(root,'ai-workspace/resources/references/grok.jpg')).resize(280,452,{fit:'contain',background:'#fff'}).png().toBuffer(),await sharp(path.join(frozen,'standard-study/standard-mannequin.png')).resize(280,452).png().toBuffer(),await sharp(mannequin,{density:144}).png().toBuffer(),await sharp(standard,{density:144}).png().toBuffer()];
for(let i=0;i<4;i++)stdPanels.push({input:caption(['STANDARD REFERENCE','R38 MANNEQUIN','NEW MANNEQUIN','NEW COSTUME'][i],300),left:i*300,top:2},{input:stdInputs[i],left:i*300+10,top:42});
await sharp({create:{width:1200,height:510,channels:4,background:'#eee9f2'}}).composite(stdPanels).png().toFile(path.join(out,'standard-body-and-costume.png'));
await sharp(mannequin,{density:432}).extract({left:18*6,top:54*6,width:45*6,height:55*6}).png().toFile(path.join(out,'standard-left-arm-grip-6x.png'));
await sharp(standard,{density:432}).extract({left:103*6,top:103*6,width:26*6,height:25*6}).png().toFile(path.join(out,'standard-right-pinch-6x.png'));
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify({character:'grok',purpose:'R38 same-native-input visual regression for three protected hand/object combinations plus top, bottom, top-hands, top-bottom and multi8; NOT a new randomized round, score or 246-case acceptance',frozenPacketSha256:sha(pb),nativeHash:packet.nativeHash,compatibilityManifestSha256:sha(mb),standardSvgSha256:sha(standard),mannequinSvgSha256:sha(mannequin),records},null,2)+'\n');
console.log('Grok R38 same-input forty cases and standard body exported; frozen R38 unchanged.');

const allCase=packet.cases.find(c=>c.kind==='all-ai'),oldTop=allCase.layers.find(l=>l.key==='top');
const oldTopBytes=await fs.readFile(path.join(runtime,oldTop.src.replace(/^\//,''))),newTopBytes=await fs.readFile(path.join(dir,'parts/top.svg'));if(sha(oldTopBytes)!==oldTop.sha256)throw Error('Frozen R38 top changed');
const tops=[];for(const [i,bytes]of [oldTopBytes,newTopBytes].entries())tops.push({input:caption(i?'R6 UNCHANGED CLOTHING':'R38 TOP',570),left:i*570,top:2},{input:await sharp(bytes,{density:432}).extract({left:25*6,top:58*6,width:95*6,height:57*6}).png().toBuffer(),left:i*570,top:38});
await sharp({create:{width:1140,height:390,channels:4,background:'#eee9f2'}}).composite(tops).png().toFile(path.join(out,'top-before-after-6x.png'));
await sharp(mannequin,{density:432}).extract({left:87*6,top:85*6,width:43*6,height:43*6}).png().toFile(path.join(out,'standard-right-arm-wrist-6x.png'));
const oldCostume=await sharp(Buffer.from((await render(allCase)).svg),{density:216}).png().toBuffer(),newCostume=await sharp(standard,{density:216}).png().toBuffer();
await sharp({create:{width:900,height:730,channels:4,background:'#eee9f2'}}).composite([{input:caption('R38 COSTUME',450),left:0,top:4},{input:caption('R6 COSTUME / UNSCORED',450),left:450,top:4},{input:oldCostume,left:15,top:42},{input:newCostume,left:465,top:42}]).png().toFile(path.join(out,'costume-before-after.png'));

const bottomLayer=allCase.layers.find(l=>l.key==='bottom'),oldBottom=await fs.readFile(path.join(runtime,bottomLayer.src.replace(/^\//,''))),newBottom=await fs.readFile(path.join(dir,'parts/bottom.svg'));if(sha(oldBottom)!==bottomLayer.sha256)throw Error('Frozen R38 bottom changed');
const skirts=[];for(const [i,bytes]of [oldBottom,newBottom].entries())skirts.push({input:caption(i?'R6 UNCHANGED BOTTOM':'R38 BOTTOM',690),left:i*690,top:2},{input:await sharp(bytes,{density:432}).extract({left:16*6,top:101*6,width:115*6,height:112*6}).png().toBuffer(),left:i*690,top:38});
await sharp({create:{width:1380,height:710,channels:4,background:'#eee9f2'}}).composite(skirts).png().toFile(path.join(out,'bottom-before-after-6x.png'));

// Same stage crop of the complete436, complete native body, frozen study and
// new bare mannequin. No clothing covers this shoulder comparison.
const study=JSON.parse(await fs.readFile(path.join(frozen,'standard-study/study.json')));let oldBare='';for(const [i,l]of study.standardLayers.entries()){const b=await fs.readFile(path.join(runtime,l.src.replace(/^\//,'')));if(sha(b)!==l.sha256)throw Error('R38 study source changed '+l.key);oldBare+=namespace(strip(b.toString()),'grok-r38-study-'+i);}
const source436=await fs.readFile(path.join(repo,'../qq-show-fashion/fashion/extracted/1000016-436.swf/frames/1.svg')),nativeN1=await fs.readFile(path.join(runtime,'native/body/n1.svg'));
const shoulderPanels=[];for(const[i,b]of[source436,nativeN1,Buffer.from(wrap(oldBare)),mannequin].entries())shoulderPanels.push({input:caption(['COMPLETE436','COMPLETE NATIVE N1','FROZEN R38','R6 BARE SHOULDER'][i],220),left:i*220,top:3},{input:await sharp(b,{density:432}).extract({left:47*6,top:48*6,width:25*6,height:29*6}).png().toBuffer(),left:i*220+32,top:40});
await sharp({create:{width:880,height:230,channels:4,background:'#eee9f2'}}).composite(shoulderPanels).png().toFile(path.join(out,'shoulder-source-frozen-new-6x.png'));
await fs.writeFile(path.join(out,'shoulder-source.json'),JSON.stringify({stageCrop:{x:47,y:48,width:25,height:29,scale:6},source436Sha256:sha(source436),completeNativeN1Sha256:sha(nativeN1),oldStudyLayers:study.standardLayers,newMannequinSha256:sha(mannequin),method:'Same vector density432, exact stage crop. Complete original436 andnative remain unchanged; no clothing in this comparison.'},null,2)+'\n');

// Role-local author evidence; no shared inputs, score or formal sample writes.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {wrap,strip,namespace} from '../../fashion-character.mjs';
import {createRequire} from 'node:module';
const root=fileURLToPath(new URL('../../..',import.meta.url)),repo=path.dirname(root);
const work=path.join(root,'ai-workspace/workspace/glm'),out=path.join(work,'r14'),study=path.join(out,'native-study');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
await fs.mkdir(study,{recursive:true});
const sources=[
 {id:'1026875-402',file:path.resolve(repo,'../qq-show-fashion/fashion/extracted/1026875-402.swf/frames/1.svg'),region:{left:40,top:15,width:62,height:65},confirmed:'Rear shell crown and temple flow; R14 keeps original alpha and crown registration and develops fine rooted paint inside it.'},
 {id:'1043302-421',file:path.resolve(repo,'../qq-show-fashion/fashion/extracted/1043302-421.swf/frames/1.svg'),region:{left:60,top:148,width:48,height:38},confirmed:'Fur bag coat: fine guard hairs, short tuft shadows and pale/dark curved faces; material guide only, no bag or strap silhouette copied.'},
 {id:'1043299-421',file:path.resolve(repo,'../qq-show-fashion/fashion/extracted/1043299-421.swf/frames/1.svg'),region:{left:29,top:56,width:85,height:65},confirmed:'Native shawl fur: wide dark returning zones, shorter broken light tufts and fine lower fringe; distinguishes furry matte transitions from cloth sheen. Material guide only.'},
 {id:'1005072-482',file:path.resolve(repo,'../qq-show-fashion/fashion/extracted/1005072-482.swf/frames/1.svg'),region:{left:43,top:16,width:46,height:56},confirmed:'Black split fringe: root convergence, curved dark valleys and narrow unequal peaks separate identifiable locks. The specified fringe/side-tip crop was visually confirmed.'},
 {id:'1026875-482',file:path.resolve(repo,'../qq-show-fashion/fashion/extracted/1026875-482.swf/frames/1.svg'),region:{left:35,top:14,width:72,height:92},confirmed:'Long side falls: reflected colour follows the same curve as each dark valley, splits/rejoins through the middle and tapers to unequal ends. Both falls in the specified crop were visually confirmed.'},
 {id:'1001072-442',file:path.resolve(repo,'../qq-show-fashion/fashion/extracted/1001072-442.swf/frames/1.svg'),region:{left:52,top:60,width:34,height:50},confirmed:'White waist/chest pressure forks: local short dark faces are separated by open light cloth; no even ring of shading. Shape0 placed path0/subpath13 is the documented waist fork. This cloth-only layer does not prove skin attachment.'},
 {id:'1031454-442',file:path.resolve(repo,'../qq-show-fashion/fashion/extracted/1031454-442.swf/frames/1.svg'),region:{left:43,top:46,width:65,height:67},confirmed:'Actual neck/collar, shoulders, sleeve hems, wrist and waist: pleated pale edging has thickness beside short selective dark returns. Shape0 placed path19/subpath0 is the documented cloth return; native skin is a comparison, not transplanted.'},
 {id:'1017290-421',file:path.join(work,'../research/official-female-catalog/extracted/1017290-421.swf/frames/1.svg'),region:{left:30,top:88,width:104,height:132},confirmed:'Unequal long gravity folds fan from the waist and change width toward the hem. Shape0 placed path10/subpath0 is the documented long gradient. The original rose overlay is visible but is neither GLM lace nor copied into the new paint.'},
 {id:'1018139-421',file:path.resolve(repo,'../qq-show-fashion/fashion/extracted/1018139-421.swf/frames/1.svg'),region:{left:37,top:90,width:64,height:66},confirmed:'Layered short skirt: compressed gathering at the waist, varied folded planes, darker inner returns and thin separated lower edges. Used as a layering/material guide, not as a GLM silhouette transplant.'},
];
const title=(s,w)=>Buffer.from(`<svg width="${w}" height="30"><text x="${w/2}" y="20" text-anchor="middle" font-family="Arial" font-size="13" fill="#403748">${s}</text></svg>`);
const gallery=[];
for(const [i,source]of sources.entries()){
 const bytes=await fs.readFile(source.file);source.sha256=sha(bytes);
 await sharp(bytes,{density:216}).png().toFile(path.join(study,source.id+'-full.png'));
 const png=await sharp(bytes,{density:432}).extract(Object.fromEntries(Object.entries(source.region).map(([k,v])=>[k,v*6]))).png().toBuffer();
 await fs.writeFile(path.join(study,source.id+'-region.png'),png);
 gallery.push({input:title(source.id+' exact native',280),left:i*292,top:0},{input:await sharp(png).resize(280,540,{fit:'contain',background:'#e3deea'}).png().toBuffer(),left:i*292,top:34});
}
await sharp({create:{width:2616,height:582,channels:4,background:'#f1edf5'}}).composite(gallery).png().toFile(path.join(out,'native-comparison.png'));

const report=JSON.parse(await fs.readFile(path.join(root,'results/R13/glm/review.json'))),nativeBodyStudy=[];
for(const item of report.evidence.nativeComparables){
 const layers=[];
 for(const [i,entry]of item.layers.entries()){
  const b=await fs.readFile(path.join(root,'ai-workspace/runtime',entry.path.slice(1)));
  if(sha(b)!==entry.sha256)throw Error('Signed native source mismatch '+entry.path);
  const m=namespace(strip(b.toString()),'glm-r11-native-body-'+i);layers.push(entry.transform?'<g transform="'+entry.transform+'">'+m+'</g>':m);
 }
 const svg=wrap(layers.join(''));await fs.writeFile(path.join(study,item.label+'.svg'),svg);
 await sharp(Buffer.from(svg),{density:216}).png().toFile(path.join(study,item.label+'-full.png'));
 await sharp(Buffer.from(svg),{density:576}).extract({left:32*8,top:49*8,width:78*8,height:53*8}).png().toFile(path.join(study,item.label+'-shoulder-hand.png'));
 await sharp(Buffer.from(svg),{density:720}).extract({left:(item.label==='native-body-8'?12:86)*10,top:51*10,width:40*10,height:35*10}).png().toFile(path.join(study,item.label+'-palm-wrist.png'));
 nativeBodyStudy.push({...item,confirmedRegion:{left:32,top:49,width:78,height:53}});
}
await fs.writeFile(path.join(out,'native-study-sources.json'),JSON.stringify({hairClothing:sources,body:nativeBodyStudy},null,2)+'\n');
console.log('Exact hair/clothing guides and native1/8/9 shoulder-hand studies rendered.');

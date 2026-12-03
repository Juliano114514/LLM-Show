import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {namespace,strip,wrap} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),repo=path.dirname(root);
const out=path.join(root,'ai-workspace/workspace/gpt');
const frozen=path.join(root,'results/archived/rounds/gpt/round-29');
const runtime=path.join(root,'ai-workspace/runtime');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const read=async p=>JSON.parse(await fs.readFile(p,'utf8'));
const catalog=await read(path.join(runtime,'review-rounds/round-29/catalog.json'));
const previous=catalog.characters.find(c=>c.id==='gpt'),cases=await read(path.join(frozen,'cases.json'));
const all=cases.cases.find(c=>c.kind==='all-ai');
const old=await fs.readFile(path.join(frozen,all.png));
if(sha(old)!==all.pngSha256)throw new Error('Frozen R29 image changed');
const label=(text,w=420)=>Buffer.from(`<svg width="${w}" height="40"><text x="${w/2}" y="25" text-anchor="middle" font-family="Arial" font-size="14">${text}</text></svg>`);
const ref=await sharp(path.join(root,'ai-workspace/resources/references/gpt.jpg')).resize(420,678,{fit:'contain',background:'#fff'}).png().toBuffer();
const old3=await sharp(old).resize(420,678).png().toBuffer();
const mannequin=await fs.readFile(path.join(out,'mannequin-3x.png'));
const current=await fs.readFile(path.join(out,'character-3x.png'));
const panels=[];
for(const[i,[title,input]]of [['STANDARD',ref],['FROZEN R29 / REJECTED',old3],['NEW COMPLETE ANATOMY',mannequin],['ROUND 3 / UNSCORED',current]].entries())panels.push({input:label(title),left:i*420,top:0},{input,left:i*420,top:42});
await sharp({create:{width:1680,height:730,channels:4,background:'#eeebf2'}}).composite(panels).png().toFile(path.join(out,'round3-comparison.png'));
const detail=[];
for(const[i,file]of ['round3-before/character.svg','character.svg','mannequin.svg'].entries()){
 const bytes=await fs.readFile(path.join(out,file)),png=await sharp(bytes,{density:432}).extract({left:28*6,top:51*6,width:83*6,height:93*6}).png().toBuffer();
 detail.push({input:label(['BEFORE / CURRENT WORKSPACE','AFTER / OPEN WRIST CONTOURS','BARE / SAME COMPLETE HAND'][i],498),left:i*498,top:0},{input:png,left:i*498,top:40});
}
await sharp({create:{width:1494,height:610,channels:4,background:'#eeebf2'}}).composite(detail).png().toFile(path.join(out,'round3-contact-cloth-detail.png'));
const evidence={character:'gpt',revision:'20261110-round3-after-frozen29',priorFrozenInputHash:cases.inputHash,priorFrozenAllAiPngSha256:all.pngSha256,priorScores:{integration:92,identity:91,standardBody:95,reviewedCases:46,plannedCases:246},currentArtScores:null,comparison:{},preservation:{},sources:{},scope:'Candidate generation and exact-source comparison only. No new frozen round, catalog publication or artistic acceptance is produced.'};
for(const group of ['layers','anatomy'])for(const[key,src]of Object.entries(previous[group])){
 const folder=group==='layers'?'parts':'anatomy-parts';
 const before=await fs.readFile(path.resolve(runtime,'.'+src)),after=await fs.readFile(path.join(out,folder,key+'.svg'));
 evidence.preservation[group+'/'+key]={beforeSha256:sha(before),afterSha256:sha(after),byteIdentical:sha(before)===sha(after)};
}
for(const file of ['character.svg','mannequin.svg','round3-comparison.png','round3-contact-cloth-detail.png','head-6x.png'])evidence.comparison[file]={sha256:sha(await fs.readFile(path.join(out,file)))};
for(const file of ['gpt.mjs','gpt-materials.mjs','gpt-compatibility.mjs','gpt-source-anatomy.mjs','gpt-human-materials.mjs','gpt-cloth-mothers.mjs','gpt-collar-pose.mjs','gpt-native-hair.mjs','gpt-native-materials.mjs','gpt-tail.mjs'])evidence.sources[file]={sha256:sha(await fs.readFile(path.join(root,'tools/remake/characters',file)))};
await fs.writeFile(path.join(out,'round3-evidence.json'),JSON.stringify(evidence,null,2)+'\n');

const local=path.join(out,'round3-native-mix');await fs.mkdir(local,{recursive:true});
const mixed=cases.cases.filter(c=>c.kind==='pair'&&c.slot==='headwear + front-hair');
if(mixed.length!==5)throw new Error('Expected frozen five-context headwear/front-hair pair');
const nativeBoard=[],headBoard=[],mixedEvidence=[];
for(const[i,c]of mixed.entries()){
 const layers=[],sources=[];
 for(const[j,layer]of c.layers.entries()){
  const file=layer.origin==='ai'?path.join(out,'parts',layer.key+'.svg'):path.resolve(runtime,'.'+layer.src);
  const bytes=await fs.readFile(file),inner=namespace(strip(bytes.toString()),'gpt-r3-local-'+i+'-'+j);
  layers.push(layer.transform?`<g transform="${layer.transform}">${inner}</g>`:inner);sources.push({key:layer.key,origin:layer.origin,file,sha256:sha(bytes)});
 }
 const svg=wrap(layers.join('')),png=await sharp(Buffer.from(svg),{density:216}).png().toBuffer();
 const native=await sharp(await fs.readFile(path.join(frozen,c.nativePng))).resize(420,678).png().toBuffer();
 const stem='n'+(i+1);await fs.writeFile(path.join(local,stem+'.svg'),svg);await fs.writeFile(path.join(local,stem+'.png'),png);await fs.writeFile(path.join(local,stem+'-native.png'),native);
 const x=i%2*840,y=Math.floor(i/2)*730;
 nativeBoard.push({input:label('R29 '+stem+' / FROZEN NATIVE 100'),left:x,top:y},{input:label('LOCAL R3 HEADWEAR + FRONT HAIR'),left:x+420,top:y},{input:native,left:x,top:y+40},{input:png,left:x+420,top:y+40});
 const crop=await sharp(Buffer.from(svg),{density:432}).extract({left:44*6,top:4*6,width:52*6,height:52*6}).png().toBuffer();
 headBoard.push({input:label(stem+' / LOCAL 6X / UNSCORED',312),left:i*312,top:0},{input:crop,left:i*312,top:40});
 mixedEvidence.push({frozenCaseId:c.id,nativePngSha256:c.nativePngSha256,newPngSha256:sha(png),generatedNative3xSha256:sha(native),sourceLayers:sources,formalArtScore:null});
}
await sharp({create:{width:1680,height:2190,channels:4,background:'#eeebf2'}}).composite(nativeBoard).png().toFile(path.join(out,'round3-native-mix.png'));
await sharp({create:{width:1560,height:370,channels:4,background:'#eeebf2'}}).composite(headBoard).png().toFile(path.join(out,'round3-native-heads-6x.png'));
evidence.localMixedContextRegression={seed:cases.seed,nativeHash:cases.nativeHash,contextCount:5,cases:mixedEvidence,scope:'Frozen R29 native choices, same exact native source bytes, new local standard headwear/front-hair only. Does not replace or alter formal frozen R29 cases or produce new art scores.'};
for(const file of ['round3-native-mix.png','round3-native-heads-6x.png'])evidence.comparison[file]={sha256:sha(await fs.readFile(path.join(out,file)))};
await fs.writeFile(path.join(out,'round3-evidence.json'),JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify({out,localMixed:5,unchanged:Object.entries(evidence.preservation).filter(([,v])=>v.byteIdentical).map(([k])=>k),newScores:false}));

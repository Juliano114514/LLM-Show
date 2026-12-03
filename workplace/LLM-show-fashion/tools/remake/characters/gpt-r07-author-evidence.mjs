import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {namespace,strip,wrap} from '../../fashion-character.mjs';
import {visualLayers} from '../../../ai-workspace/runtime/review-rounds/round-66/review-model.mjs';
import {gptStandardFootContacts,gptStandardPumpTransforms} from './gpt-standard-feet.mjs';
import {gptR07HairStudy} from './gpt-r07-curl-surfaces.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const out=path.join(root,'ai-workspace/workspace/gpt'),runtime=path.join(root,'ai-workspace/runtime');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const read=async f=>JSON.parse(await fs.readFile(f,'utf8'));
const catalog=await read(path.join(runtime,'review-rounds/round-66/catalog.json'));
const c=catalog.characters.find(c=>c.id==='gpt');
const report=await read(path.join(root,'results/R06/gpt/review.json'));
const frozen=path.join(runtime,'.'+c.layers.body).split(path.sep+'parts'+path.sep)[0];
const evidence={role:'gpt',style:'Fashion',round:'R07',status:'author_candidate_unscored',prior:{report:'results/R06/gpt/review.json',inputHash:report.inputHash},changes:['Rebuilt both bare feet as ankle/heel/arch/forefoot volumes; ankle joins retain their R06 coordinates. The free forefoot fills the existing lifted pump volume rather than ending short of it.','Softened the presenting shoulder outer arc and added short deltoid/clavicle/rib-side returns, retaining the arm, elbow and hand anchors.','Native-informed material repair on the two front lower falls: restrained broad pale bands, integrated concave/convex planes, interrupted narrow peaks and unequal tapered fibres; head anchors, upper falls and outer silhouette protected.'],contacts:gptStandardFootContacts,pumpTransforms:gptStandardPumpTransforms,hairStudy:gptR07HairStudy,standard:[],anatomy:[],compatibility:[],fixedCases:[],unresolved:['Upper and rear wide hair highlights and missing small end forks remain outside the two edited lower falls (GPT-R06-03).','Thin sleeve tails and large angular gown planes/hem layering (GPT-R06-04); R06 slit reverse protected.','Expression, wing/chain detail and compatible shoe side return (GPT-R06-05).','Shoulder/thorax and the new local curl materials still require independent review; no art pass inferred from the local repair.'],commands:['node tools/remake/build.mjs gpt','node tools/remake/characters/gpt-compatibility.mjs','node tools/remake/characters/gpt-r07-author-evidence.mjs']};
for(const [group,dir,target]of [['layers','parts','standard'],['anatomy','anatomy-parts','anatomy']])for(const [key,src]of Object.entries(c[group])){
 const a=await fs.readFile(path.join(runtime,'.'+src)),b=await fs.readFile(path.join(out,dir,key+'.svg'));
 evidence[target].push({key,before:sha(a),after:sha(b),changed:sha(a)!==sha(b)});
}
for(const [id,p]of Object.entries(c.compatibility.poses))for(const group of ['layers','anatomy'])for(const [key,src]of Object.entries(p[group])){
 const a=await fs.readFile(path.join(runtime,'.'+src));
 const rel=src.slice(src.indexOf('/compatibility/')+'/compatibility/'.length);
 const b=await fs.readFile(path.join(out,'compatibility',rel));
 evidence.compatibility.push({pose:id,group,key,before:sha(a),after:sha(b),changed:sha(a)!==sha(b)});
}
const label=(s,w)=>Buffer.from(`<svg width="${w}" height="30"><text x="${w/2}" y="20" text-anchor="middle" font-family="Arial" font-size="13" fill="#574761">${s}</text></svg>`);
async function board(file,entries,w,h){await sharp({create:{width:w,height:h,channels:4,background:'#eeebf2'}}).composite(entries).png().toFile(path.join(out,file));}
const feet=[],upper=[],full=[];
for(const [i,dir]of [frozen,out].entries()){
 for(const [j,n]of ['mannequin','character'].entries()){
  const bytes=await fs.readFile(path.join(dir,n+'.svg'));
  const x=(i*2+j)*272;
  feet.push({input:label((i?'R07 ':'R06 ')+n,272),left:x,top:0},{input:await sharp(bytes,{density:576}).extract({left:55*8,top:187*8,width:34*8,height:36*8}).png().toBuffer(),left:x,top:30});
  full.push({input:label((i?'R07 ':'R06 ')+n,420),left:(i*2+j)*420,top:0},{input:await sharp(bytes,{density:216}).png().toBuffer(),left:(i*2+j)*420,top:30});
 }
 const bare=await fs.readFile(path.join(dir,'mannequin.svg'));
 upper.push({input:label(i?'R07 SHOULDER / THORAX':'R06 SHOULDER / THORAX',360),left:i*360,top:0},{input:await sharp(bare,{density:432}).extract({left:40*6,top:49*6,width:60*6,height:51*6}).png().toBuffer(),left:i*360,top:30});
}
await board('r07-feet-contact-before-after-8x.png',feet,1088,318);
await board('r07-shoulder-before-after-6x.png',upper,720,336);
await board('r07-full-before-after.png',full,1680,708);
const hair=[];
for(const [i,dir]of [frozen,out].entries()){
 const file=path.join(dir,'parts/front-hair.svg');
 hair.push({input:label(i?'R07 LOWER CURL MATERIAL':'R06 LOWER CURL MATERIAL',438),left:i*438,top:0},{input:await sharp(file,{density:432}).extract({left:34*6,top:38*6,width:73*6,height:98*6}).png().toBuffer(),left:i*438,top:30});
}
await board('r07-hair-before-after-6x.png',hair,876,618);
const native=[];
for(const [i,id]of ['1014731-482','1014947-482'].entries()){
 const file=path.join(root,'../../qq-show-fashion/fashion/extracted',id+'.swf/frames/1.svg');
 const bytes=await fs.readFile(file);evidence.hairStudy.nativeSources[i].sha256=sha(bytes);
 native.push({input:label(id+' / EXACT NATIVE CROP',438),left:i*438,top:0},{input:await sharp(bytes,{density:432}).extract({left:34*6,top:35*6,width:73*6,height:85*6}).png().toBuffer(),left:i*438,top:30});
}
await board('r07-native-hair-source-crops.png',native,876,540);
// Reuse the exact signed R06 selections. These local regression images do not
// constitute a new sample or author scoring.
for(const item of report.evidence.actualLayerSelections.filter(x=>/pair-top_hands|--shoes--/.test(x.caseId))){
 const panels=[];let oldHash,newHash;
 for(const current of [false,true]){
  const layers=visualLayers(catalog,item.mixed,c),art=[];
  for(const [i,l]of layers.entries()){
   const rel=l.src.split(/\/v-[^/]+\//)[1];
   const file=current&&l.ai?path.join(out,rel):path.join(runtime,'.'+l.src);
   const body=namespace(strip((await fs.readFile(file)).toString()),'r07-fixed-'+i);
   art.push(l.transform?`<g transform="${l.transform}">${body}</g>`:body);
  }
  const svg=wrap(art.join(''));if(current)newHash=sha(svg);else oldHash=sha(svg);
  panels.push({input:label(current?'R07 FIXED CASE':'R06 FIXED CASE',420),left:current?420:0,top:0},{input:await sharp(Buffer.from(svg),{density:216}).png().toBuffer(),left:current?420:0,top:30});
 }
 const file='r07-fixed-'+item.caseId+'.png';await board(file,panels,840,708);
 evidence.fixedCases.push({caseId:item.caseId,selection:item.mixed,before:oldHash,after:newHash,byteIdentical:oldHash===newHash,image:file});
}
evidence.changedStandard=evidence.standard.filter(x=>x.changed).map(x=>x.key);
evidence.changedAnatomy=evidence.anatomy.filter(x=>x.changed).map(x=>x.key);
evidence.compatibilityChanged=evidence.compatibility.filter(x=>x.changed);
if(evidence.standard.find(x=>x.key==='bottom').changed||evidence.standard.find(x=>x.key==='shoes').changed||evidence.compatibilityChanged.some(x=>x.key!=='front-hair'))throw new Error('Protected skirt / pump / mixed-pose artwork changed');
evidence.protection={r06SkirtReverseBytePreserved:true,standardPumpsBytePreserved:true,compatibleArtBytePreserved:evidence.compatibility.filter(x=>!x.changed).length,compatibleArtChanged:evidence.compatibilityChanged.map(x=>x.pose+'/'+x.key),fixedCasesBytePreserved:evidence.fixedCases.every(x=>x.byteIdentical)};
await fs.writeFile(path.join(out,'r07-author-metadata.json'),JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify({changedStandard:evidence.changedStandard,changedAnatomy:evidence.changedAnatomy,protection:evidence.protection,status:evidence.status,out}));

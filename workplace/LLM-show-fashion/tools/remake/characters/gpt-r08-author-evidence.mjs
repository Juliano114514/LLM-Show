import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {namespace,strip,wrap} from '../../fashion-character.mjs';
import {visualLayers} from '../../../ai-workspace/runtime/review-rounds/round-67/review-model.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const out=path.join(root,'ai-workspace/workspace/gpt'),runtime=path.join(root,'ai-workspace/runtime');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const read=async f=>JSON.parse(await fs.readFile(f,'utf8'));
const catalog=await read(path.join(runtime,'review-rounds/round-67/catalog.json')),c=catalog.characters.find(x=>x.id==='gpt');
const reportFile=path.join(root,'results/R07/gpt/review.json'),report=await read(reportFile);
const delivery=await read(path.join(root,'results/R07/scoring/feedback-delivery.json'));
const reportSha=sha(await fs.readFile(reportFile));
if(delivery.verified!==13||!delivery.authors.some(x=>x.role==='gpt'&&x.reportSha256===reportSha))throw new Error('Missing hash-bound team release');
const frozen=path.join(runtime,'.'+c.layers.body).split(path.sep+'parts'+path.sep)[0];
const e={role:'gpt',round:'R08',status:'author_candidate_unscored',prior:{round:67,reportSha256:sha(await fs.readFile(reportFile)),inputHash:report.inputHash,findings:report.findings.map(x=>x.id)},changes:['Crown/rear/upper hair keeps original native gradient differences formerly flattened above luminance190; unequal rooted fibres, tapered short peaks and returning valleys are alpha-bound to actual locks. R07 lower-fall geometry and surface treatment retained.','Both gown curtains replace the red-gown polygon construction with actual1017290 long-skirt gradient planes at uniform scale.78. Native rose print/outline excluded. Own silhouette, slit return, embroidery, knots and foot openings retained.','Sleeve reverses receive bounded cavity shadows, interrupted narrow turn highlights and short lower returns; chest/waist compression and waist seam contact follow actual bodily curves.'],nativeSources:[],standard:[],anatomy:[],compatibilityChanges:[],fixedCases:[],sourceHashes:[],proofs:[],unresolved:['Upper temple fringe and some old front S-light bands remain; this is not an all-lock fibre rebuild.','The sleeve silhouettes remain narrow; new cavity/return paint requires judge review at normal scale.','Diagonal drape still retains its earlier red-gown construction and some broad flat planes.','Wing membrane, shoulder/chest and both feet retain the R07 surfaces; their R07 remaining volume/material findings are not claimed repaired.','Eye tension, wing/chain and compatible shoe sole detail remain unresolved.'],commands:['node tools/remake/build.mjs gpt','node tools/remake/characters/gpt-compatibility.mjs','node tools/remake/characters/gpt-r08-author-evidence.mjs']};
for(const [group,dir,target]of [['layers','parts','standard'],['anatomy','anatomy-parts','anatomy']])for(const [key,src]of Object.entries(c[group])){
 const a=await fs.readFile(path.join(runtime,'.'+src)),b=await fs.readFile(path.join(out,dir,key+'.svg'));
 e[target].push({key,before:sha(a),after:sha(b),changed:sha(a)!==sha(b)});
}
if(e.anatomy.some(x=>x.changed)||e.standard.some(x=>['body','shoes','face','features','hands'].includes(x.key)&&x.changed))throw new Error('Protected anatomy/foot/face changed');
const compat=await read(path.join(out,'compatibility/manifest.json'));e.compatibilityValidation=compat.structuralValidation;
for(const [pose,p]of Object.entries(c.compatibility.poses))for(const group of ['layers','anatomy'])for(const [key,src]of Object.entries(p[group])){
 const a=await fs.readFile(path.join(runtime,'.'+src)),rel=src.split('/compatibility/')[1],b=await fs.readFile(path.join(out,'compatibility',rel));
 if(sha(a)!==sha(b))e.compatibilityChanges.push({pose,group,key,before:sha(a),after:sha(b)});
}
if(e.compatibilityChanges.some(x=>x.group==='anatomy'||!['top','bottom','front-hair'].includes(x.key)))throw new Error('Unexpected mixed-pose change');
function component(s,name){const i=s.indexOf(`data-component="${name}"`);if(i<0)throw new Error('Missing protected '+name);const start=s.lastIndexOf('<g',i),open=s.indexOf('>',i)+1;let depth=1;for(const m of s.slice(open).matchAll(/<\/?g\b[^>]*>/g)){depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;if(!depth)return s.slice(start,open+m.index+m[0].length);}throw new Error('Unclosed '+name);}
e.protectedComponents=[];
for(const [file,name]of [['bottom.svg','gpt-r06-standing-slit-satin-reverse'],['front-hair.svg','gpt-r5-native-mother-front-left-lower'],['front-hair.svg','gpt-r5-native-mother-front-right-lower'],['front-hair.svg','gpt-r42-front-complete-curl-ends']]){
 const a=component(await fs.readFile(path.join(frozen,'parts',file),'utf8'),name),b=component(await fs.readFile(path.join(out,'parts',file),'utf8'),name);
 e.protectedComponents.push({file,name,before:sha(a),after:sha(b),byteIdentical:a===b});if(a!==b)throw new Error('Protected lower curl / reverse changed');
}
const label=(s,w)=>Buffer.from(`<svg width="${w}" height="30"><text x="${w/2}" y="20" text-anchor="middle" font-family="Arial" font-size="12" fill="#574761">${s}</text></svg>`);
async function board(file,items,w,h){await sharp({create:{width:w,height:h,channels:4,background:'#eeebf2'}}).composite(items).png().toFile(path.join(out,file));e.proofs.push({file,sha256:sha(await fs.readFile(path.join(out,file)))});}
const full=[],cloth=[],hair=[];
for(const [i,dir]of [frozen,out].entries()){
 const bytes=await fs.readFile(path.join(dir,'character.svg'));
 full.push({input:label(i?'R08 AUTHOR CANDIDATE':'R07 FROZEN',420),left:i*420,top:0},{input:await sharp(bytes,{density:216}).png().toBuffer(),left:i*420,top:30});
 cloth.push({input:label(i?'R08 CURTAIN / SLEEVE / WAIST':'R07 CURTAIN / SLEEVE / WAIST',344),left:i*344,top:0},{input:await sharp(bytes,{density:288}).extract({left:28*4,top:63*4,width:86*4,height:153*4}).png().toBuffer(),left:i*344,top:30});
 const layers=await Promise.all(['back-hair','front-hair'].map(async k=>namespace(strip(await fs.readFile(path.join(dir,'parts',k+'.svg'),'utf8')),'hair-'+k)));
 hair.push({input:label(i?'R08 ROOTED HAIR':'R07 ROOTED HAIR',412),left:i*412,top:0},{input:await sharp(Buffer.from(wrap(layers.join(''))),{density:288}).extract({left:15*4,top:10*4,width:103*4,height:160*4}).png().toBuffer(),left:i*412,top:30});
}
await board('r08-full-before-after.png',full,840,708);
await board('r08-cloth-before-after-4x.png',cloth,688,642);
await board('r08-rooted-hair-before-after-4x.png',hair,824,670);
e.alphaFootprints=[];
for(const key of ['front-hair','back-hair','top','bottom']){
 const a=await sharp(path.join(frozen,'parts',key+'.svg'),{density:288}).ensureAlpha().raw().toBuffer(),b=await sharp(path.join(out,'parts',key+'.svg'),{density:288}).ensureAlpha().raw().toBuffer();
 let addedOpaqueOutside=0;for(let i=3;i<a.length;i+=4)if(a[i]===0&&b[i]>=128)addedOpaqueOutside++;
 e.alphaFootprints.push({key,scale:4,addedOpaqueOutside,scope:'Outer alpha footprint only; not an art-quality judgment.'});
}
const nativeItems=[];
for(const [i,id]of ['1005072-482','1014947-482','1026875-482','1017290-421','1017384-448','1001072-442'].entries()){
 let file=path.join(root,'../../qq-show-fashion/fashion/extracted',id+'.swf/frames/1.svg');try{await fs.access(file)}catch{file=path.join(root,'ai-workspace/workspace/research/native-material-units/sources',id,'original-frame.svg');}
 const bytes=await fs.readFile(file);e.nativeSources.push({id,file,sha256:sha(bytes),use:id==='1017290-421'?'Actual full native gradient construction in own curtains; path indices1,2,3,6–40; scale.78.':id==='1017384-448'?'Actual existing sleeve mother plus visual cavity/return reference.':id==='1001072-442'?'Actual existing fitted chest/waist mother plus visual pressure reference.':id==='1026875-482'?'Actual complete root/fall geometry and original fibre/gradient layers; only upper/rear material palette changes in R08.':'Visual strand/peak reference; existing1026875 complete mothers retained.'});
 nativeItems.push({input:label(id,280),left:i*280,top:0},{input:await sharp(bytes,{density:144}).resize(280,452).png().toBuffer(),left:i*280,top:30});
}
await board('r08-native-material-sources.png',nativeItems,1680,482);
const regression=[...report.evidence.actualLayerSelections.map(x=>({id:x.caseId,selection:x.mixed})),...report.evidence.priorRegression.cases.filter(x=>/pair-top_hands|--shoes--/.test(x.caseId)).map(x=>({id:x.caseId,selection:x.selection}))];
for(const item of regression){
 const panels=[],versions=[];
 for(const current of [false,true]){
  const art=[];for(const [i,l]of visualLayers(catalog,item.selection,c).entries()){
   const rel=l.src.split(/\/v-[^/]+\//)[1],file=current&&l.ai?path.join(out,rel):path.join(runtime,'.'+l.src);
   const markup=namespace(strip(await fs.readFile(file,'utf8')),'r08-regression-'+i);art.push(l.transform?`<g transform="${l.transform}">${markup}</g>`:markup);
  }
  const svg=wrap(art.join(''));versions.push(sha(svg));panels.push({input:label((current?'R08 / ':'R07 / ')+item.id,420),left:current?420:0,top:0},{input:await sharp(Buffer.from(svg),{density:216}).png().toBuffer(),left:current?420:0,top:30});
 }
 const file='r08-fixed-'+item.id+'.png';await board(file,panels,840,708);e.fixedCases.push({id:item.id,selection:item.selection,before:versions[0],after:versions[1],byteIdentical:versions[0]===versions[1],file});
}
for(const name of ['gpt-native-hair.mjs','gpt-cloth-mothers.mjs','gpt-materials.mjs','gpt-compatibility.mjs','gpt-r08-surfaces.mjs','gpt-r08-author-evidence.mjs'])e.sourceHashes.push({file:'tools/remake/characters/'+name,sha256:sha(await fs.readFile(path.join(root,'tools/remake/characters',name)))});
e.characterSha256=sha(await fs.readFile(path.join(out,'character.svg')));e.changedLayers=e.standard.filter(x=>x.changed).map(x=>x.key);
await fs.writeFile(path.join(out,'r08-author-metadata.json'),JSON.stringify(e,null,2)+'\n');
console.log(JSON.stringify({role:'gpt',changedLayers:e.changedLayers,changedAnatomy:e.anatomy.filter(x=>x.changed).length,compatibilityChanges:e.compatibilityChanges.length,protected:e.protectedComponents.map(x=>({name:x.name,byteIdentical:x.byteIdentical})),characterSha256:e.characterSha256,status:e.status}));

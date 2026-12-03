import {namespace,strip,wrap} from '../../fashion-character.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const research=path.join(root,'ai-workspace/workspace/research/native-material-units');
const out=path.join(root,'ai-workspace/workspace/qwen/r15/native-study');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const choices=[
 ['hair-curl-s-return','1014731-482','Curled lock has an outer bend, inner valley and a narrower returning tip; fibres follow each turn.'],
 ['hair-brown-gradient-turn','1026875-482','Long locks separate into unequal-width reflected strands, with dark valleys and tapered exits.'],
 ['cloth-white-pressure-fork','1001072-442','Short converging waist/chest pressure folds; highlights terminate before the contact shadow.'],
 ['cloth-red-sleeve-return','1017384-448','Bodice pressure planes beside the sleeve root; elbow/wrist returns are inspected in the full frame and a separate right-sleeve crop below.'],
 ['cloth-black-pressure-return','1031454-442','Selective short contact shadows and reflected edges at the neck/chest/sleeve.'],
];
await fs.mkdir(out,{recursive:true});
const panels=[],sources=[];
for(const [i,[unit,id,observation]] of choices.entries()){
 const metadata=JSON.parse(await fs.readFile(path.join(research,'units',unit,'metadata.json'),'utf8'));
 const file=path.join(research,'sources',id,'original-frame.svg'),bytes=await fs.readFile(file);
 const full=await sharp(bytes,{density:216}).png().toBuffer();
 const [left,top,right,bottom]=metadata.nativeBounds;
 const x=Math.max(0,Math.floor(left-2)),y=Math.max(0,Math.floor(top-2));
 const width=Math.min(140-x,Math.ceil(right+2)-x),height=Math.min(226-y,Math.ceil(bottom+2)-y);
 const region=await sharp(bytes,{density:432}).extract({left:x*6,top:y*6,width:width*6,height:height*6}).png().toBuffer();
 await fs.writeFile(path.join(out,id+'-original.svg'),bytes);
 await fs.writeFile(path.join(out,id+'-original-3x.png'),full);
 await fs.writeFile(path.join(out,id+'-region-6x.png'),region);
 const title=Buffer.from(`<svg width="420" height="32"><text x="210" y="23" text-anchor="middle" font-family="Arial" font-size="17" fill="#443e55">${id} / ${metadata.source.shapeId} p${metadata.path}.s${metadata.subpath}</text></svg>`);
 panels.push({input:title,left:i*420,top:0},{input:full,left:i*420,top:38});
 sources.push({id,unit,sourceFrame:path.relative(root,file),sourceFrameSha256:sha(bytes),shape:metadata.source.shapeId,placedPath:metadata.path,subpath:metadata.subpath,region:[x,y,width,height],observation,derivation:id==='1014731-482'?'Existing left curl derivation retained. Right curls are retained authored geometry; the R15 braid is authored too, with no new native transplant.':'Visual construction reference; no new geometry from this region is transplanted.'});
}
await sharp({create:{width:choices.length*420,height:724,channels:4,background:'#eeebf3'}}).composite(panels).png().toFile(path.join(out,'native-examples.png'));
await fs.writeFile(path.join(out,'sources.json'),JSON.stringify({purpose:'Exact original native frames and named regions for R15 Qwen hair and cloth observation; no scores.',sources},null,2)+'\n');
console.log(JSON.stringify(sources.map(s=>({id:s.id,shape:s.shape,region:s.region}))));

// Exact native pieces visible in the signed R10 material board.
const ledger=JSON.parse(await fs.readFile(path.join(root,'results/R14/qwen/browser/evidence.json'),'utf8'));
const actual=[];
for(const [slot,sourceId,roi,observation] of [
 ['front-hair','1028247-482',[40,20,61,95],'Signed R14 native long waves: narrow and unequal strand reflections follow the bends and keep root continuity.'],
 ['front-hair','1005072-482',[46,20,55,90],'Signed R14 black straight locks: root merging and unequal pointed tips; short glints stay within the same lock.'],
 ['bottom','1015358-421',[45,90,51,38],'Waist-loaded black skirt has short pinched valleys and alternating returned hem faces rather than full-height stripes.']
]){
 const layer=ledger.materialComparables.flatMap(x=>x.layers).find(l=>l.source==='native'&&l.slot===slot&&l.sourceIds?.includes(sourceId));
 if(!layer)throw Error('Missing signed native comparison '+sourceId);
 const file=path.resolve(root,'ai-workspace/runtime','.'+layer.path),bytes=await fs.readFile(file);
 if(sha(bytes)!==layer.sha256)throw Error('Frozen native source mismatch');
 const full=await sharp(bytes,{density:216}).png().toBuffer(),[x,y,w,h]=roi;
 const region=await sharp(bytes,{density:432}).extract({left:x*6,top:y*6,width:w*6,height:h*6}).png().toBuffer();
 await fs.writeFile(path.join(out,sourceId+'-frozen.svg'),bytes);
 await fs.writeFile(path.join(out,sourceId+'-frozen-3x.png'),full);
 await fs.writeFile(path.join(out,sourceId+'-region-6x.png'),region);
 actual.push({id:sourceId,sourceFrame:path.relative(root,file),sourceFrameSha256:sha(bytes),shape:'signed native component',placedPath:null,subpath:null,region:roi,observation,derivation:'Visual reference only; no new geometry transplant.'});
}
await fs.writeFile(path.join(out,'sources.json'),JSON.stringify({purpose:'Exact R15 hair and cloth construction references; author evidence only.',sources:[...sources,...actual]},null,2)+'\n');


const file=path.join(out,'sources.json'),record=JSON.parse(await fs.readFile(file,'utf8'));
record.newNativeBorrowing=[];
record.retainedNativeBorrowing={id:'1014731-482',region:[0,38,65,48],transform:'translate(54 45) rotate(12) scale(1.35 1.75) translate(-54 -38)',scope:'Unchanged left back-hair; crown/fringe derivations also unchanged.'};
record.previouslyRetiredR10Patches=['1014731-482 right rectangle [72,47,29,39]','1012245-482 outer rectangle [75,48,28,43]'];
const sleeveSource=record.sources.find(n=>n.id==='1017384-448');
const sleeveRegion=[80,78,34,57],sleeveBytes=await fs.readFile(path.join(root,sleeveSource.sourceFrame));
await sharp(sleeveBytes,{density:432}).extract({left:80*6,top:78*6,width:34*6,height:57*6}).png().toFile(path.join(out,'1017384-448-sleeve-return-6x.png'));
record.sources.push({...sleeveSource,unit:'original-full-frame-right-sleeve',shape:'original full frame',placedPath:null,subpath:null,region:sleeveRegion,observation:'Original right sleeve below elbow: short overlapping folds turn into a narrow rim and dark return beside the wrist; examined as a full frame and this additional crop.',derivation:'Visual construction reference only; R15 elbow pressure faces are authored geometry.'});
await fs.writeFile(file,JSON.stringify(record,null,2)+'\n');

// Same-edition body reference and the exact signed native body/hand components.
const proof=JSON.parse(await fs.readFile(path.join(root,'results/R14/qwen/browser/evidence.json'),'utf8'));
const bodyRef=proof.references.find(r=>r.path==='reference-body-standard.png');
const refFile=path.resolve(root,'ai-workspace/runtime','.'+bodyRef.url),refBytes=await fs.readFile(refFile);
if(sha(refBytes)!==bodyRef.sha256)throw Error('Body reference mismatch');
await fs.writeFile(path.join(out,'same-edition-block-puppet.png'),refBytes);
record.bodyReference={...bodyRef,sourceFrame:path.relative(root,refFile),observed:'Same-edition geometric palm wedge and puppet fan hand: palm heel has thickness behind curled fingers, wrist narrows continuously. Gesture and forearm axis retained; no outline traced.'};
for(const comparable of proof.nativeComparables){
 const layers=comparable.layers;let markup='';
 for(const [i,layer] of layers.entries()){const file=path.resolve(root,'ai-workspace/runtime','.'+layer.path),bytes=await fs.readFile(file);if(sha(bytes)!==layer.sha256)throw Error('Native body source mismatch');markup+=namespace(strip(bytes.toString()),'r15-native-body-'+i);}
 const svg=wrap(markup),file=path.join(out,comparable.label+'-body.svg');await fs.writeFile(file,svg);
 await sharp(Buffer.from(svg),{density:216}).png().toFile(file.replace('.svg','.png'));
 record.sources.push({id:comparable.label,sourceFrame:path.relative(root,file),sourceFrameSha256:sha(svg),shape:'Exact signed body/face/features/hands assembly',region:comparable.label==='native-body-1'?[72,48,35,43]:comparable.label==='native-body-8'?[0,48,54,46]:[72,42,42,44],observation:comparable.label==='native-body-1'?'Native raised curled palm: convex heel, distinct thumb root and short inner wrist return. Shape and paint reference only; actual source layers listed.':'Exact native upper-limb and palm parcel: finger fan joins a rounded metacarpal pad, with short joint returns. Different gesture; no contour is copied or hidden foot inferred.',layers,derivation:'Visual comparison only; R15 standard fan-palm heel and thumb mound are authored. Native target anatomy unchanged.'});
}
for(const [i,n] of record.sources.entries()){const bytes=await fs.readFile(path.join(root,n.sourceFrame)),[x,y,w,h]=n.region;await sharp(bytes,{density:432}).extract({left:x*6,top:y*6,width:w*6,height:h*6}).png().toFile(path.join(out,'region-'+i+'-'+n.id+'-6x.png'));}
await fs.writeFile(path.join(out,'sources.json'),JSON.stringify(record,null,2)+'\n');

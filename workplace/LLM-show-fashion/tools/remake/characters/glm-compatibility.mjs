import {glmR4CompatibleSleeve} from './glm-r4-cloth.mjs';
import {glmBookContactShadow,glmBookPlacement} from './glm-r3-contact.mjs';
import {glmPoseSleeveCompression} from './glm-human-refinement.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {namespace,strip,wrap,order} from '../../fashion-character.mjs';
import {path as p,line as l,group as g,clip} from '../../fashion-brushwork.mjs';
import {validateCompatibilityManifest,ANATOMY_KEYS} from '../pose-contracts.mjs';
import {glmCompatibilityBodice,glmCurrentBook,glmCurrentSkirt} from './glm.mjs';
import {glmBoundBoots} from './glm-footwear.mjs';
import {glmClothRepaint,glmMaterialLibrary} from './glm-materials.mjs';
import {glmElbowPressure,glmLocalCloth,glmWristRufflePaint} from './glm-cloth.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),repo=path.dirname(root);
const publicRoot=path.join(root,'ai-workspace/runtime'),contractRoot=path.join(root,'ai-workspace/workspace/pose-contracts');
const output=path.join(root,'ai-workspace/workspace/glm/compatibility');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');sharp.cache(false);
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const read=async file=>strip(await fs.readFile(file,'utf8'));
const native=src=>read(path.resolve(publicRoot,'.'+src));
const point=v=>v.point||v;
const tag=(id,s,tf='')=>g('glm-compatible-'+id,s,tf);
function hemClearance(target){
 const {screenLeft,screenRight}=target.anchors.lower;
 const toeY=[point(screenLeft.toe)[1],point(screenRight.toe)[1]];
 const hemEnd=Math.min(Math.max(...toeY)-14.5,Math.min(...toeY)-9.2);
 return {toeY,hemEnd:Number(hemEnd.toFixed(2))};
}
function sleeve(id,d,fields,lines,materials){const [x,y,a]=({'low-left-puff':[44.5,93,0],'raised-right-puff':[99,97,30],'open-left-puff':[42,87,-25],'open-right-puff':[96,100,25],'straight-left-puff':[49,94,0],'folded-right-puff':[91,93,25]})[id];return glmR4CompatibleSleeve(id,d,fields+glmElbowPressure(materials,id,x,y,a),x,y,a);}
function cuff(id,a){
 const [x0,y0,x1,y1]=a.contactBounds;
 const x=(x0+x1)/2,y=(y0+y1)/2,angle=Math.atan2(y1-y0,x1-x0)*180/Math.PI;
 const width=Math.max(5.8,Math.hypot(x1-x0,y1-y0)+1.1);
 const outline='M-4.8-2.04C-2.37-2.9 2.31-2.86 4.81-2.08L4.93.3C4.7 1.03 3.96 1.28 3.46.68C2.98 1.69 1.93 1.81 1.26 1.05C.55 2.02-.53 1.98-1.17 1.02C-1.97 1.76-2.98 1.63-3.49.72C-4.06 1.29-4.75 1.02-4.93.5Z';
 const band=p('M-4.79-1.39C-2.19-1 2.31-.95 4.8-1.43L4.79-.19C2.35.34-2.32.3-4.8-.16Z','#302b3b','#6e6479',.12)+
  l('M-4.2-1.32C-1.94-1.02 1.98-1 4.23-1.33','#968da0',.15,'stroke-opacity=".7"');
 const contact=p('M-4.35-.18C-2.57.13-1.28.14-.36.09C1.13.04 2.82-.01 4.28-.22C3.19.46 1.02.67-.33.64C-2.01.6-3.24.52-4.35-.18Z','#62566e','none',0,'opacity=".66"');
 return tag(id,p(outline,'#f4edf5','#8d8297',.21)+clip('glm-cuff-'+id,outline,glmWristRufflePaint(id))+contact+band,`translate(${x} ${y}) rotate(${angle}) scale(${width/9.6} .92)`);
}
function glmCompatibleTop(target,arms,materials){
 const family=target.families['left-arm'],drawSleeve=(id,d,fields,lines)=>sleeve(id,d,fields,lines,materials);let s=namespace(glmClothRepaint(arms['left-arm']),'glm-native-sleeve-pattern-left')+namespace(glmClothRepaint(arms['right-arm']),'glm-native-sleeve-pattern-right');
 if(family==='pose-0'){
 s+=drawSleeve('low-left-puff','M54 56.4C49.1 55 47 61.5 46.3 69.1C44.7 78.1 40.6 84.8 40 90.7C39 97.7 45.1 102.1 48.1 106.3L56.7 104.9C53.4 99.7 49.9 95.9 50.2 91C51.4 84.1 55.4 75.9 56.9 68.9C58.4 62.6 58 57.9 54 56.4Z',p('M49.5 63.4C49.1 76.9 43.7 83.2 42.4 90.8C42.2 96.4 47.6 101.9 52 105.4L54.6 104.9C49.2 99.5 45.5 93.8 46.4 90.7C48.3 81.9 51.9 72.3 52.4 65.2Z','#bfb7ca')+p('M47 93.8C49.6 97 51 98.2 53.8 99.3L50.1 99.7Z','#fffaff'),'M41.7 90.2Q44 94.6 47.7 94M47.4 81.1L47 85.2L44.8 88.2');
 s+=drawSleeve('raised-right-puff','M82.3 61.6C86.59 61.04 89.38 68.23 92.1 75.4C94.4 81.66 96.02 86.96 97.9 91.15C98.4 92.23 99.34 92.61 99.67 91.47C100.3 88.74 98.3 82.42 96.31 79.28L100.97 78.31C103.83 83.22 105.28 90.73 104.66 96.25C104.31 99.91 102.52 103.24 99.14 103.61C96.54 103.89 94.3 101.37 92.39 97.81C87.9 89.94 82.7 80 80.3 72.6C78.5 66.9 78.8 62.1 82.3 61.6Z',p('M86.01 69.04C88.63 77.57 92.55 87.6 96.48 94.02C97.83 96.27 99.7 97.57 101.36 95.16C101.12 98.42 99.21 99.61 97.06 98.02C92.64 94.51 88.99 82.85 86.01 69.04Z','#9f90ad')+p('M98.13 80.61C99.72 83.25 101.39 87.98 101.26 91.77C102.56 89.07 102.23 83.81 100.64 80.38Z','#fffdfb'),'M93.2 95.7Q96.5 99 99.5 96.6M89.6 78.3L91 85.1L93.2 88.5');
 }else if(family==='pose-1'){
 s+=drawSleeve('open-left-puff','M53.7 56.6C48.9 57.1 46.9 63.9 45.3 70.7C44.1 76.7 42.6 81.8 41.3 84.5C39.2 82.6 37.2 79.9 35 76.2L31.5 80.9C34.2 85.7 38.3 91.6 42.3 92.3C46.9 93.1 50.1 85.9 51.8 80.3C53.4 74.6 55.5 69.2 57.2 63.4C58.2 59.6 57.2 56.6 53.7 56.6Z',p('M48 65.9C47.7 73.9 44.1 83.9 42.4 87.4C40.4 87.1 36.7 82.7 34.2 79.2L33.1 80.7C35.8 86.7 39.7 90.5 42.9 90.2C46.4 89.6 49.2 78.8 50.5 71Z','#bfb6c9')+p('M47.9 83C48.3 85.2 46.9 88.8 44.7 89.9L47.3 88.2L49.4 82Z','#fffaff'),'M37.5 84Q40.8 88.5 44.3 87.1M46.1 76.2L46.3 80.5L44.7 84.1');
 s+=drawSleeve('open-right-puff','M82.5 61.2C87.4 59.9 90.1 65.1 91.4 73.1C93 81.1 95.8 90.5 99 96.8C101.3 101.5 104.8 104.9 106.5 106.5L104.5 115.7C98.6 111.3 93.6 105.8 90.8 98.5C87.7 89.6 83.7 80.6 81.2 71.8C79.5 66.6 79.5 62.1 82.5 61.2Z',p('M86 65.9C87.6 77.8 91.8 91.8 95.6 99.5C98.2 105.8 101.3 109.1 104.9 112.6L105 109.8C100 104.6 97.5 99.8 95 94.7C91.1 86.2 90 75.7 88.4 69.3Z','#b6acc3')+p('M86.1 75.1C87.2 83 90.2 91.4 93 95.8L91.6 88.3Z','#fffaff'),'M91.2 95.5Q94 100.1 97.1 100.2M99 105.9L102.4 107.4L104.6 110.9');
 }else if(family==='pose-3'){
 s+=drawSleeve('straight-left-puff','M54 56.2C49.9 55.3 48.3 60.5 47.4 68.7C46.4 77.4 45.2 87.6 44.7 94C44.4 100.1 45.5 103.8 46.2 106.3L54.4 106.1C53.6 100 54.6 91.3 55.3 84.7C56.4 75 57.9 66.6 57.8 61.8C57.7 58.4 56.4 56.5 54 56.2Z',p('M49.3 64.7C50.2 78.3 46.2 90.7 46.7 99L48.1 105.9L50.2 105.9C48.1 95.5 52.8 81.7 52.9 70Z','#c0b7cb')+p('M51.3 85C51.1 92.2 50.8 99.3 52.3 102.7L53.3 99.7Z','#fffaff'),'M46.4 92Q48.7 95 52.4 93.4M46.6 99L49.5 100.2L52.5 99.2');
 s+=drawSleeve('folded-right-puff','M82.2 61.2C86.4 60.5 89.1 65.7 89.9 72.4C91 79.9 91 85 91.8 88.5C92.6 84.7 91.5 77.4 90.2 73.1L95.8 72.6C98.4 79.6 99 88.1 96.3 94.3C94.3 99.2 89.5 99.1 86.7 95C83.3 89.5 81.9 78.9 80.7 72.5C79.2 67 78.4 62.4 82.2 61.2Z',p('M84.3 65.7C85.9 74.5 85.7 82.6 88.7 90.6C89.7 93.9 91.3 95.1 93.8 93.2L95.8 89.5C95.1 95.4 92.2 97 89.5 94.4C86.9 90.7 85.6 83.3 84.8 76.5Z','#b6acc3')+p('M92.4 76.1C94.1 82.5 95 86.1 93.6 89.4L95.8 85.1Z','#fffaff'),'M87.7 91Q90.4 94.1 93.7 91.4M92.7 82.2L94.7 84.3L94.5 87');
 }else throw new Error('Unknown GLM arm family '+family);
 s+=glmCompatibilityBodice(materials);
 const upper=target.anchors.upper.screenRight,el=point(upper.elbow),sh=point(upper.shoulder),t=.48,x=sh[0]+(el[0]-sh[0])*t,y=sh[1]+(el[1]-sh[1])*t,angle=Math.atan2(el[1]-sh[1],el[0]-sh[0])*180/Math.PI-90;
 s+=tag('black-arm-bow-z-insignia',p('M-4 -1L4 -1L4 1L-4 1Z','#282733')+p('M0 0L-3.9-3L-4.7-1L-2 1.4L0 .8L3.5 2.3L4.5 .1L1.2-.9Z','#36313e','#81768d',.22)+p('M-2.1 .3L1.6 1L1.2 4.3L-2.7 3.6Z','#262631','#c4becd',.25)+l('M-1.4 1.2L.9 1.6L-1.7 2.9L.6 3.3','#fff8ff',.47)+l('M.1 4.5L.1 8.1','#b6adbf',.22),`translate(${x} ${y}) rotate(${angle})`);
 return s+cuff('left-parcel-cuff',target.anchors.upper.screenLeft.handAttachment)+cuff('right-parcel-cuff',target.anchors.upper.screenRight.handAttachment);
}
function fingersOnly(id,raw,anchors){
 const wrist=point(anchors.anatomicalWrist),pal=point(anchors.palmDirectionPoint),dx=pal[0]-wrist[0],dy=pal[1]-wrist[1],len=Math.hypot(dx,dy),u=[dx/len,dy/len],n=[-u[1],u[0]],at=(a,b)=>[wrist[0]+u[0]*a+n[0]*b,wrist[1]+u[1]*a+n[1]*b];return clip(id,'M'+[at(1.2,-18),at(32,-18),at(32,18),at(1.2,18)].map(p=>p.join(' ')).join('L')+'Z',raw);
}
function bookAtPalm(target,bareHands){
 const anchors=target.anchors.upper.screenLeft,palm=point(anchors.palmDirectionPoint);
 const wrist=point(anchors.anatomicalWrist),dx=palm[0]-wrist[0],dy=palm[1]-wrist[1],length=Math.hypot(dx,dy);
 const heel=[wrist[0]+dx/length*1.45,wrist[1]+dy/length*1.45].map(value=>Number(value.toFixed(3)));
 const palmInclination=Math.atan2(dx,dy)*180/Math.PI;
 const angle=Number(Math.max(-18,Math.min(8,-5-palmInclination*.65)).toFixed(2));
 const placement=target.families['left-arm']==='pose-1'
  ?glmBookPlacement([49,84],palm)
  :glmBookPlacement([50.6,89.4],heel,angle,.78);
 const book=tag('target-palm-glm-book',glmCurrentBook(),placement.transform)+glmBookContactShadow(bareHands,placement.cover,target.id||'native-pose');
 const silhouette=namespace(bareHands.replace(/#[a-f\d]{6}/gi,'#000000'),'glm-book-hand-occlusion');
 return `<defs><mask id="glm-book-native-palm-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><path d="M0 0H140V226H0Z" fill="white"/>${silhouette}</mask></defs><g mask="url(#glm-book-native-palm-mask)">${book}</g>`;
}

async function save(file,s){
 const svg=wrap(s),ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]),set=new Set(ids);
 if(ids.length!==set.size)throw new Error('Duplicate SVG ids '+file);
 for(const m of svg.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!set.has(m[1]))throw new Error('Unresolved SVG '+m[1]);
 if(/<image\b|<script\b|<foreignObject\b|\son\w+=/i.test(svg))throw new Error('Unexpected active/raster SVG '+file);
 await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,svg);
 await sharp(file,{density:216}).png().toFile(file.replace(/\.svg$/,'-3x.png'));
 return {sha256:sha(svg),bytes:Buffer.byteLength(svg)};
}
const caption=(s,w=280)=>Buffer.from(`<svg width="${w}" height="28"><text x="${w/2}" y="20" text-anchor="middle" font-family="Arial" font-size="12" fill="#6a5544">${s}</text></svg>`);
export async function buildGlmCompatibility(){
 const contractsBytes=await fs.readFile(path.join(contractRoot,'contracts.json'));
 const contracts=JSON.parse(contractsBytes),catalog=JSON.parse(await fs.readFile(path.join(publicRoot,'catalog.json'),'utf8'));
 if(contracts.nativeHash!==catalog.nativeHash||!contracts.roiRepairVersion)throw new Error('Current repaired native contracts are required');
 const materials=await glmMaterialLibrary(repo);
 const slots=Object.fromEntries(catalog.slots.map(s=>[s.id,s])),standard={};
 for(const k of order)standard[k]=await read(path.join(root,'ai-workspace/workspace/glm/parts',k+'.svg'));
 const manifest={contractVersion:'fashion-pose-compatibility-v1',character:'glm',nativeHash:catalog.nativeHash,contractSha256:sha(contractsBytes),nativeRoiRepairVersion:contracts.roiRepairVersion,standard:'../character.svg',iteration:'R25 / Open the R24 white side drape into broad angular hanging faces and thin independent reverse corners, retaining its waist pins and three turns inside bottom; preserve R22 buttons, R23 chest flounce, body/book/face and all twelve native bindings.',poses:{}};
 manifest.standardSha256=sha(await fs.readFile(path.join(root,'ai-workspace/workspace/glm/character.svg')));manifest.materialSourceAudit=materials.provenance;manifest.standardArmSources=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/workspace/glm/analysis.json'),'utf8')).armBorrowing;
 const panels=[];
 for(const [id,target] of Object.entries(contracts.poses)){
  const anatomy={},anatomyMarkup={},provenance=[],hashes={};
  manifest.codeHashes={};for(const name of ['glm.mjs','glm-anatomy.mjs','glm-materials.mjs','glm-footwear.mjs','glm-compatibility.mjs','glm-standard-sleeves.mjs','glm-cloth.mjs','glm-r08-surfaces.mjs','glm-r09-surfaces.mjs','glm-r10-surfaces.mjs','glm-r11-surfaces.mjs','glm-r12-surfaces.mjs','glm-r13-surfaces.mjs','glm-r14-surfaces.mjs','glm-r15-surfaces.mjs','glm-human-refinement.mjs','glm-r2-gesture.mjs','glm-r3-surfaces.mjs','glm-r3-contact.mjs','glm-r3-anatomy.mjs','glm-r4-fur.mjs','glm-r4-cloth.mjs','glm-r5-fur.mjs','glm-r6-tail.mjs','glm-r40-ears.mjs'])manifest.codeHashes[name]=sha(await fs.readFile(path.join(root,'tools/remake/characters',name)));
  for(const key of ANATOMY_KEYS){
   const entry=target.parts[key],markup=await native(entry.src),rel=`${id}/anatomy/${key}.svg`;
   hashes['anatomy.'+key]=await save(path.join(output,rel),namespace(markup,'glm-compat-'+id+'-anatomy-'+key));
   anatomy[key]=rel;anatomyMarkup[key]=markup;
   provenance.push({part:key,nativeBorrowing:'Target original local contours, paint, clipping and placement retained transparently for mixed-pose compatibility; not a new native garment or the all-AI authored standard pose.',sourceCandidateId:entry.candidateId,sourceGeometryHash:entry.geometryHash,sourceHashes:entry.sourceHashes,sourceRefs:entry.sourceRefs,sourceGeometryIds:entry.sourceGeometryIds});
  }
  const hands=[],fingers=[];
  for(const side of ['screenLeft','screenRight']){
   const a=target.anchors.upper[side],file=path.join(contractRoot,a.nativeParcelSrc),raw=await read(file);
   hands.push(namespace(raw,'glm-compat-'+id+'-'+side));
   if(side==='screenLeft')fingers.push(fingersOnly('glm-compat-'+id+'-foreground-fingers',namespace(raw,'glm-compat-'+id+'-finger-paint'),a));
   provenance.push({part:side,kind:'complete repaired native hand and forearm stub',nativeBorrowing:'Entire visible parcel remains at target stage coordinates; no palm-only displacement, rescale or unselected native mutation.',source:a.nativeParcelSrc,sourceSha256:sha(await fs.readFile(file)),handAttachment:a.handAttachment,anatomicalWrist:a.anatomicalWrist});
  }
  const bareHands=hands.join(''),body=await native(target.nativeBodySrc);
  const skirtHem=hemClearance(target);
  const pieces={...standard,body,hands:bareHands,top:glmCompatibleTop(target,anatomyMarkup,materials),shoes:glmBoundBoots(target.binding.shoeOffsets),prop:bookAtPalm(target,bareHands),fingers:fingers.join(''),bottom:glmCurrentSkirt(materials,skirtHem.hemEnd,target.anchors.lower,hands[0])};
  const layers={};
  for(const key of order){const rel=`${id}/parts/${key}.svg`;hashes[key]=await save(path.join(output,rel),namespace(pieces[key],'glm-compat-'+id+'-'+key));layers[key]=rel;}
  provenance.push({part:'local-materials',nativeBorrowing:'Same GLM material revision is used in standard and every compatible target: native round402 rear root and complete482 mother-fall alpha/outer curves with R11 authored rooted interior paint; authored continuous fur planes on the split tail; interior1017290 fold planes inside own GLM skirt outlines, rose-print/full native garment outlines omitted. Native garment is not substituted for own design.',sourceAudit:materials.provenance},{part:'top',kind:'Own GLM black/white blouse adapted to three upper families',nativeBorrowing:'Native arm boundary/paint used only as an exact sewing pattern, repainted to lavender-white cotton. New puff sleeves, measured parcel-interface frills, Z arm bow, short collar, black Z neck bow and laced black waist are GLM designs; no original garment is substituted.'},{part:'prop/fingers',kind:'own GLM Z-marked leather book at target palm',nativeBorrowing:'Own book remains own artwork. Object-local occlusion uses complete target hand/stub; native left fingers are retained in correct foreground layer.'},{part:'shoes',kind:'Own white laced ankle boots with black toe caps',nativeBorrowing:'New GLM boot geometry in original415/418 registration, with verified official per-foot offsets already applied; no native shoes copied.'});
  provenance.push({part:'bottom',kind:'lower skirt alteration for shoe clearance',nativeBorrowing:'Keeps the GLM apron and pleated edge drawn in their own material. The lower pattern takes its clearance from screen-space toe landmarks. Each original shoe stays at its contracted transform.',skirtHem});
  manifest.poses[id]={targetGeometryHash:target.targetGeometryHash,targetSvgSha256:target.targetSvgSha256,layers,anatomy,binding:{...target.binding,officialShoeOffsetsAlreadyApplied:true,shoeGeometryMode:'already-positioned-stage-space-variant',applyShoeOffsetsAgain:false,partFamilyMap:target.families,armFamilies:{screenLeft:target.families['left-arm'],screenRight:target.families['right-arm']},skirtHem},hashes,provenance};
  const head=namespace(await native(slots.face.native[0].src),'glm-compat-head-face')+namespace(await native(slots.features.native[0].src),'glm-compat-head-features')+namespace(await native(slots['front-hair'].native[0].src),'glm-compat-head-hair');
  const neutral=namespace(body,'glm-compat-neutral-body')+head+bareHands;
  const interfaceSvg=namespace(body,'glm-compat-interface-body')+namespace(pieces.shoes,'glm-compat-interface-shoes')+namespace(pieces.top,'glm-compat-interface-top')+head+bareHands+namespace(pieces.prop,'glm-compat-interface-book')+namespace(pieces.fingers,'glm-compat-interface-fingers');
  await save(path.join(output,id,'native-reference.svg'),neutral);
  await save(path.join(output,id,'top-book-interface.svg'),interfaceSvg);
  await save(path.join(output,id,'full-compatible.svg'),order.map(k=>namespace(pieces[k],'glm-compat-full-'+k)).join(''));
  const i=panels.length/4,row=Math.floor(i/4),col=i%4;
  panels.push({input:caption(id+' / NATIVE'),left:col*600+10,top:row*520+2},{input:await sharp(Buffer.from(wrap(neutral)),{density:144}).png().toBuffer(),left:col*600+10,top:row*520+40},{input:caption('GLM / POSE INTERFACE'),left:col*600+300,top:row*520+2},{input:await sharp(Buffer.from(wrap(interfaceSvg)),{density:144}).png().toBuffer(),left:col*600+300,top:row*520+40});
  console.log(JSON.stringify({character:'glm',target:id,armFamily:target.families['left-arm'],footType:target.footType,rendered:true}));
 }
 const validation=validateCompatibilityManifest(manifest,contracts);if(!validation.valid)throw new Error(validation.errors.join('\n'));
 manifest.validation={...validation,artReview:'Unscored repair; structure/render success is not fusion98/identity90 approval.'};
 await fs.writeFile(path.join(output,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 await sharp({create:{width:2400,height:1560,channels:4,background:'#f0ebf4'}}).composite(panels).png().toFile(path.join(output,'twelve-interfaces.png'));
 return manifest;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))await buildGlmCompatibility();

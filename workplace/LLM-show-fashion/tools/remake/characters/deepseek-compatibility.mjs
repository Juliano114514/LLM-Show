import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {namespace,strip,wrap,order} from '../../fashion-character.mjs';
import {path as p,line as l,group as g} from '../../fashion-brushwork.mjs';
import {validateCompatibilityManifest,ANATOMY_KEYS} from '../pose-contracts.mjs';
import {deepseekBodice,deepseekCurrentSkirt,deepseekCurrentBowl,deepseekBoundShoes} from './deepseek.mjs';
import {nativePaint,materialProvenance} from './deepseek-materials.mjs';
import {apronVolumeProvenance} from './deepseek-apron-volume.mjs';
import {completeNativeSleevePressure,wholeClothProvenance} from './deepseek-cloth-mothers.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),repo=path.dirname(root);
const publicRoot=path.join(root,'ai-workspace/runtime'),contractRoot=path.join(root,'ai-workspace/workspace/pose-contracts'),out=path.join(root,'ai-workspace/workspace/deepseek/compatibility');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const tag=(id,s,tf='')=>g('deepseek-compatible-'+id,s,tf);
const point=a=>a.point||a;
const read=async file=>strip(await fs.readFile(file,'utf8'));
const native=src=>read(path.resolve(publicRoot,'.'+src));
const INK='#25364f',BLUE='#4e6d91',PALE='#8ba5bf';
function clip(id,d,s){return `<defs><clipPath id="${id}">${p(d,'#fff')}</clipPath></defs><g clip-path="url(#${id})">${s}</g>`;}

// A native BODY contour is a transparent sewing pattern, not a borrowed native
// garment. The skin's position/clip is retained, while its paint becomes navy
// lining; independently drawn puffed cloth and short fold planes cover it.
function liningPaint(s){return s.replace(/#[a-f\d]{6}/gi,c=>{
 const a=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
 if(a[0]>230&&a[1]<190&&a[2]<140)return INK;
 const t=Math.max(0,Math.min(1,(a[0]*.2+a[1]*.6+a[2]*.2-140)/115));
 const low=[27,43,69],high=[54,77,109];
 return '#'+low.map((v,i)=>Math.round(v+(high[i]-v)*t).toString(16).padStart(2,'0')).join('');
});}
function fabric(id,d,shade,folds){
 const tone='ds-cloth-local-'+id;
 const family=id.startsWith('default')?'pose-0':id.startsWith('open')?'pose-1':'pose-3',side=id.includes('left')?'left':'right';
 const elbow={ 'pose-0':{left:[44,91],right:[100,96]},'pose-1':{left:[46,90],right:[95,99]},'pose-3':{left:[49,93],right:[90,92]} }[family][side],root=side==='left'?[51,71]:[86,72];
 return tag(id,`<defs><linearGradient id="${tone}-base" x1="0" y1=".12" x2="1" y2=".35"><stop stop-color="#1b324f"/><stop offset=".37" stop-color="#3d5875"/><stop offset=".6" stop-color="#324e6b"/><stop offset="1" stop-color="#192e49"/></linearGradient><linearGradient id="${tone}" gradientUnits="userSpaceOnUse" x1="${root[0]}" y1="${root[1]}" x2="${elbow[0]}" y2="${elbow[1]}"><stop stop-color="#354f6b"/><stop offset=".37" stop-color="#2b435e"/><stop offset=".86" stop-color="#182d48"/><stop offset="1" stop-color="#304963"/></linearGradient></defs>`+p(d,`url(#${tone}-base)`,INK,.28)+clip(tone+'-continuous-main-pressure',d,p(shade,`url(#${tone})`,'none',0,'fill-opacity=".8"'))+
  completeNativeSleevePressure(id+'-whole-sleeve',side,{
   'pose-0':{left:{shoulder:[55.5,57],elbow:[44,91],anatomicalWrist:[54.5,117]},right:{shoulder:[81.5,62],elbow:[101.5,96.5],anatomicalWrist:[98,70]}},
   'pose-1':{left:{shoulder:[55,58],elbow:[49,92],anatomicalWrist:[28,73]},right:{shoulder:[82,61],elbow:[91,96],anatomicalWrist:[109,113.5]}},
   'pose-3':{left:{shoulder:[55.5,57],elbow:[48,92],anatomicalWrist:[42,128]},right:{shoulder:[82.5,61],elbow:[87,92],anatomicalWrist:[92.5,67]}}
  }[family][side],d)+
  l(folds,BLUE,.24)+l(folds,PALE,.09,'transform="translate(.22 -.18)"'));
}

function cuff(side,a){
 const b=a.handAttachment.contactBounds,[ex,ey]=point(a.elbow);
 const x=(b[0]+b[2])/2,y=(b[1]+b[3])/2;
 const raised=point(a.anatomicalWrist)[1]<ey;
 let d,edge,fold,returned,seat='',turnedLip='';
 if(a.familyId==='pose-1'&&side==='screenLeft'){
  d='M37.5 75.6L33.4 72.8L30.8 77.4L33.1 80.5L36.2 80.1L36.3 76.6Z';returned='M32 78.7L33.1 80.5L36.2 80.1L36.3 76.6L35.7 77.2L35.7 79.5L33.5 79.8Z';edge='M32 78.7L33.1 80.5L36.2 80.1L36.3 76.6';fold='M34.2 74.6L33 77.1M35.7 75.8L34.7 78.1';
  turnedLip=p('M31.04 77.34Q32.47 78.19 33.34 79.31Q34.79 79.53 36.03 78.85L36.14 79.42Q34.99 80.15 33.28 80.02Q32.01 78.84 31.04 77.34Z','#d4dbea')+
   l('M31.2 77.3Q32.17 77.88 32.92 78.85M34.02 79.45Q35.18 79.39 35.82 79.05','#fffdfb',.25);
 }else if(b[2]-b[0]>b[3]-b[1]){
  const sign=ey<y?-1:1,q=y-sign*.28,lo=b[0]-.85,hi=b[2]+.85;
  d=`M${lo-.28} ${q+sign*.6}Q${lo-.42} ${q-sign*.47} ${lo+.55} ${q-sign*.77}C${x-1.4} ${q-sign*.8} ${x+1} ${q+sign*.44} ${hi-.25} ${q-sign*.63}Q${hi+.89} ${q-sign*.65} ${hi+.64} ${q+sign*.57}C${hi+.41} ${q+sign*1.57} ${hi+.14} ${q+sign*3.15} ${hi-.75} ${q+sign*3.66}Q${x} ${q+sign*4.44} ${lo+.53} ${q+sign*3.42}Q${lo-.02} ${q+sign*2.76} ${lo-.28} ${q+sign*.6}Z`;
  returned=`M${lo-.1} ${q+sign*.55}Q${lo+.13} ${q-sign*.65} ${lo+.81} ${q-sign*.66}Q${x} ${q+sign*.53} ${hi-.24} ${q-sign*.54}Q${hi+.66} ${q-sign*.62} ${hi+.47} ${q+sign*.45}C${x+1.1} ${q+sign*1.82} ${x-2} ${q+sign*1.43} ${lo-.1} ${q+sign*.55}Z`;
  seat=p(`M${lo+.47} ${q+sign*2.62}C${x-.85} ${q+sign*3.54} ${x+1.38} ${q+sign*3.8} ${hi-.41} ${q+sign*2.73}L${hi-.75} ${q+sign*3.6}Q${x} ${q+sign*4.39} ${lo+.53} ${q+sign*3.36}Z`,'#bdc9dc');
  edge=`M${lo+.58} ${q-sign*.54}C${x-.92} ${q-sign*.34} ${x+1.16} ${q+sign*.42} ${hi-.31} ${q-sign*.46}`;
  fold=`M${lo+1.17} ${q+sign*.92}Q${lo+1.23} ${q+sign*2.25} ${lo+1.72} ${q+sign*3.12}M${hi-1.01} ${q+sign*.82}Q${hi-1.32} ${q+sign*2.31} ${hi-1.87} ${q+sign*3.49}`;
  if(raised)turnedLip=p(`M${lo+.18} ${q+sign*.78}C${x-1.33} ${q+sign*1.71} ${x+1.18} ${q+sign*1.58} ${hi+.28} ${q+sign*.77}Q${hi-.12} ${q+sign*1.44} ${hi-.69} ${q+sign*1.74}C${x+.72} ${q+sign*2.31} ${x-1.64} ${q+sign*2.09} ${lo+.18} ${q+sign*.78}Z`,'#eef1f8')+
   l(`M${lo+.6} ${q+sign*.82}Q${x-.48} ${q+sign*1.4} ${x+.48} ${q+sign*1.28}M${x+1.03} ${q+sign*1.41}Q${hi-.34} ${q+sign*1.12} ${hi+.08} ${q+sign*.79}`,'#fffdfb',.3);
 }else{
  const q=Math.round(x),sign=ex<x?-1:1,lo=b[1]-.65,hi=b[3]+.65;
  d=`M${q} ${lo}Q${q-sign*.8} ${y} ${q} ${hi}L${q+sign*3.5} ${hi+.1}Q${q+sign*4.6} ${y} ${q+sign*3.5} ${lo-.1}Z`;
  returned=`M${q} ${lo}Q${q-sign*.8} ${y} ${q} ${hi}L${q+sign*.7} ${hi-.3}Q${q+sign*.25} ${y} ${q+sign*.7} ${lo+.3}Z`;
  edge=`M${q} ${lo}Q${q-sign*.8} ${y} ${q} ${hi}`;fold=`M${q+sign*.5} ${lo+1.5}L${q+sign*3} ${lo+1.2}M${q+sign*.5} ${hi-1.5}L${q+sign*3} ${hi-1.1}`;
 }
 return tag(side+'-parcel-cuff',p(d,'#f8f7fc','#a2aec3',.2)+seat+p(returned,raised?'#a9b8d0':'#c5cfdf','none',0,'fill-opacity=".7"')+turnedLip+l(edge,'#8b9eb9',.15)+l(fold,'#c2cadb',.2));
}
function sleeves(family,upper,arms){
 let s=tag('native-arm-sewing-lining',clip('ds-compatible-arm-skin-cutout','M0 66H140V226H0Z',namespace(liningPaint(arms.screenLeft),'ds-lining-left')+namespace(liningPaint(arms.screenRight),'ds-lining-right')));
 if(family==='pose-0'){
  s+=fabric('default-left-puffed-sleeve',
   'M52.7 65.8C48.3 63.6 45.6 66.9 45.4 71C44.1 73.7 46.2 76.3 45 80C43.5 84.6 40.6 89.1 40.9 92.3C41.3 97 45.9 102.3 49.1 105.3L55.5 105.3C51.9 101.1 48.8 96 48.6 92.7C49.9 86.3 54.9 79.1 57.4 72.6C58.4 68.3 56.4 66.6 52.7 65.8Z',
   'M44.1 90C46.1 93.8 46.4 97.5 51.5 103.5L53.8 104.6C49 98.5 49.1 95.4 47.4 92C48.4 86.3 51.2 81 52.2 76.9C49.4 81.7 46.3 85.2 44.1 90Z',
   'M47.8 69.8C49.1 71.3 51.5 72 54 71.1M44 90.9C45.2 93.2 47.2 93.5 48.6 92.6M45.7 97.6C47.1 97.4 48.2 98.1 48.9 99.2');
  s+=fabric('default-right-puffed-sleeve',
   'M84.7 67.2C88.4 64.6 91.9 67.6 92.4 71.5C94.6 74 92.9 77.9 94.5 81.3C96.6 86 97.5 90.8 99 93.9C99.3 90 98.3 83.4 95.6 78.6L101.5 78.6C104.2 87.1 104.6 96.5 101 101.1C98.5 104.5 95.6 102.1 93.7 98.9C89 91.4 86.4 82.1 82.5 75.7C80.3 71.8 81.5 68.2 84.7 67.2Z',
   'M87.3 73.1C88.8 80.3 93.4 91.8 97.2 98C98.4 100.2 100.5 99.6 101.3 97.6C100.1 101.4 98.1 102.4 95.9 99.6C92.6 94.9 88.5 83.6 87.3 73.1Z',
   'M85.4 69.4C87.3 71.3 88.5 71.6 91.2 71.2M95 96.5C96.2 98.6 98.3 99.1 100.5 97.4M99.5 85.1C100.5 88.3 100.8 91.4 100.2 94.2');
 }else if(family==='pose-1'){
  s+=fabric('open-left-puffed-sleeve',
   'M51.3 65.6C47.4 63.8 44.9 67.9 45.2 71.8C44.4 77.4 42.9 82.5 40.5 86.8C38.4 84.9 36.3 81.1 34.9 78.6L31.9 80.6C35 85.7 39.4 90.4 43.1 93.9C46.1 96.5 49.6 95.5 51.5 91C53.5 85 54.2 78.2 57.6 71.8C59.1 68.1 55.7 66.2 51.3 65.6Z',
   'M47.3 74.3C47.2 80.4 44.8 87.3 43.8 90C40.4 87.8 38.1 84.8 35.8 81.7C37.4 87 41.3 90.3 44.4 92.6C47.8 89.7 49.2 82.2 50.5 76.4Z',
   'M47.9 69.7C49.5 71.2 52.4 71.4 54.9 70.6M42.4 88.6C43.2 90 44.5 90.8 45.8 90.5M39.1 85.5L42.4 89.3');
  s+=fabric('open-right-puffed-sleeve',
   'M85.6 66.4C89.6 64.7 92.7 68.4 92.5 72.5C93.5 79.1 95.5 86.6 98 93.4C100 98.6 102.8 103.8 104.4 106.1L104.4 114.7C99 111.5 94.9 105.9 91.8 99.5C87.7 90.8 86 81.8 81.9 73.9C80.9 70.8 82.3 67.5 85.6 66.4Z',
   'M87.4 74.3C88.5 82.1 92.5 94.5 95.6 100.4C98.4 105.8 101 109.2 103.9 112L104 109.9C100.8 105.3 98.4 100.2 96.6 95.1C93.7 86.9 92 80.4 89.5 74.4Z',
   'M85 69.9C87.1 71.3 89.5 71.3 91.2 70.5M93.1 96.2C95 99.7 96.9 101.4 99.2 102.9M99.4 106.3L102.7 110.3');
 }else if(family==='pose-3'){
  s+=fabric('raised-left-puffed-sleeve',
   'M52.2 65.4C48.2 63.8 46.2 67.6 46.4 71.3C45.2 78.7 46.2 85.3 45.7 92.2C45.4 97.1 45.7 101.9 46.1 105.3L53.6 105.3C54.3 97.9 54.6 91.5 55.3 84.3C55.7 79.7 57.5 75.6 58 71C58.7 67.1 55.4 66.2 52.2 65.4Z',
   'M49.6 73.7C48.9 83.3 49.6 94.4 48 103.6L50.7 104.9C52.1 95.1 51.2 83.4 53.2 75.2Z',
   'M48.7 70.1C50.4 71.2 53.1 71.4 55.3 70.2M47.1 91.6C48.3 93.2 49.9 93.8 51.7 93.6M47.8 98.1L50 99.1');
  s+=fabric('raised-right-puffed-sleeve',
   'M84.4 66.8C88.2 64.4 91.5 67.5 91.8 71.7C92.2 78.6 92.2 84.1 92 88.5C93.2 84.5 93 78.6 90.2 72.6L95.1 72.6C97.5 80.4 97 88.3 93.5 94.3C91 98.3 87.6 98.9 85.6 94.1C82.6 87.3 83.1 80 81.3 73.7C80.5 70.1 81.7 68.1 84.4 66.8Z',
   'M85.5 74.5C85.7 81.3 85.1 88.5 88.5 93.8C90.3 95.6 92.1 92.6 93.5 90.1C92.4 95.2 90.4 97.2 88 95.7C84.9 91.7 84.9 82 85.5 74.5Z',
   'M84.2 69.8C86.4 71.4 88.5 71.1 90.1 70.9M86.6 91.1C88 93.1 89.7 94.5 92.1 92M94.1 77.9C94.8 81.4 94.4 85.1 93.9 87.2');
 }else throw new Error('Unsupported DeepSeek native upper '+family);
 // Native full-sleeve paint now carries the elbow turn; the former separate
 // pointed overlay is omitted instead of stacking a second crease system.
 return s+cuff('screenLeft',upper.screenLeft)+cuff('screenRight',upper.screenRight);
}

function foregroundFingers(id,hand,family){
 // Keep only the near digits where the original palm crosses the porcelain.
 // The complete native hand stays below the bowl and can still be mixed alone.
 const contact={
  'pose-0':'M83.4 58.7C85.6 57.5 88.9 57.4 91.6 56.8C93.1 56.4 94.5 58 96.3 59.3L97.9 62.5L95.3 66L92.6 64.8L94 61.8C91.2 61.5 88.3 60.9 85.9 60.5Z',
  'pose-1':'M113.2 111.5C115.5 110.8 117.1 110.4 119.4 110.8L125.8 112.4L126.6 114.1L123.9 115L119.1 113.9L123.6 116L123.9 117.3L121.7 118L116.5 114.7L114.4 114Z',
  'pose-3':'M79.1 50.2C81.8 49.3 84.6 51.8 86.5 53.4L89.3 57.8L88.4 61.2L86.4 60.2L85.3 57.1C83.2 55.2 80.7 54.1 79.8 53.4Z'
 }[family];
 return clip(id,contact,hand);
}
function bowlForFamily(family){
 const positions={'pose-0':[92.2,54.5],'pose-1':[118.8,104.8],'pose-3':[85,49.6]},at=positions[family];
 if(!at)throw new Error('Missing bowl palm placement '+family);
 return tag('palm-bound-bowl',namespace(deepseekCurrentBowl(),'ds-compat-bowl'),`translate(${at[0]-117} ${at[1]-69})`);
}
function safe(svg,name){
 if(/<image\b|<script\b|<foreignObject\b|\son\w+\s*=|(?:href|src)\s*=\s*["'](?:https?:|file:)/i.test(svg))throw new Error('Unexpected active/raster '+name);
 const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]),set=new Set(ids);if(set.size!==ids.length)throw new Error('Duplicate IDs '+name);
 for(const m of svg.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!set.has(m[1]))throw new Error('Unresolved '+m[1]+' '+name);
}
async function save(file,inner){const svg=wrap(inner);safe(svg,file);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,svg);await sharp(Buffer.from(svg),{density:216}).png().toFile(file.replace(/\.svg$/,'-3x.png'));return sha(svg);}
const title=(s,w=280)=>Buffer.from(`<svg width="${w}" height="30"><text x="${w/2}" y="20" text-anchor="middle" fill="#5c5065" font-family="Arial" font-size="12">${s}</text></svg>`);

export async function buildDeepseekCompatibility(){
 const contracts=JSON.parse(await fs.readFile(path.join(contractRoot,'contracts.json'),'utf8')),catalog=JSON.parse(await fs.readFile(path.join(publicRoot,'catalog.json'),'utf8'));
 if(contracts.nativeHash!==catalog.nativeHash||!contracts.roiRepairVersion)throw new Error('Current repaired native contracts required');
 const standard={},standardLayerHashes={};for(const key of order){const f=path.join(root,'ai-workspace/workspace/deepseek/parts',key+'.svg');standard[key]=await read(f);standardLayerHashes[key]=sha(await fs.readFile(f));}
 const manifest={contractVersion:'fashion-pose-compatibility-v1',character:'deepseek',nativeHash:catalog.nativeHash,nativeRoiRepairVersion:contracts.roiRepairVersion,contractSha256:sha(await fs.readFile(path.join(contractRoot,'contracts.json'))),standardLayerHashes,standard:'../character.svg',purpose:'Only mixed native/AI cases use target-bound variants with native head anchors and a relaxed ungripped skirt. Standard all-AI retains the complete articulated left skirt-gripping arm, raised skirt,3degree upper lean and outward rice presentation pose.',sourceRound:56,independentReview:'Pending new randomized native/AI review; not scored by the drawing agent.',poses:{}};
 const slots=Object.fromEntries(catalog.slots.map(s=>[s.id,s])),panels=[];
 for(const [id,target] of Object.entries(contracts.poses)){
  const dir=path.join(out,id),anatomyFiles={},bodyParts={},provenance=[],hashes={},upper=target.anchors.upper,family=target.families['hands'];
  for(const key of ANATOMY_KEYS){const entry=target.parts[key],raw=await native(entry.src),rel=`${id}/anatomy/${key}.svg`;bodyParts[key]=raw;anatomyFiles[key]=rel;hashes['anatomy.'+key]=await save(path.join(out,rel),namespace(raw,'ds-compat-'+id+'-anatomy-'+key));provenance.push({part:key,kind:'source-faithful local body interface',nativeBorrowing:'Selected target native local contours, paint, full repaired parcel clipping and placement retained at stage coordinates; no native garment substitutes the DeepSeek costume.',sourceCandidateId:entry.candidateId,sourceGeometryHash:entry.geometryHash,source:entry.src,sourceHashes:entry.sourceHashes,sourceGeometryIds:entry.sourceGeometryIds,sourceRefs:entry.sourceRefs});}
  const bare=[];let rightHand='';
  for(const side of ['screenLeft','screenRight']){const f=path.join(contractRoot,upper[side].nativeParcelSrc),raw=await read(f),piece=namespace(raw,'ds-compat-'+id+'-parcel-'+side);bare.push(piece);if(side==='screenRight')rightHand=piece;provenance.push({part:'hands.'+side,nativeBorrowing:'Full repaired original palm, all visible fingers and distal forearm stub retained; no palm-only movement and no old rectangular truncated ROI.',source:upper[side].nativeParcelSrc,svgSha256:sha(await fs.readFile(f)),handAttachment:upper[side].handAttachment,anatomicalWrist:upper[side].anatomicalWrist});}
  const hands=bare.join(''),body=await native(target.nativeBodySrc);
  const {screenLeft,screenRight}=target.anchors.lower;
  const hemAtFoot=Math.min(...[screenLeft,screenRight].flatMap(side=>[side.ankle.point[1]+2,side.toe.point[1]-12]));
  const pieces={...standard,body,hands,top:deepseekBodice(bodyParts.torso,sleeves(family,upper,{screenLeft:bodyParts['left-arm'],screenRight:bodyParts['right-arm']})),bottom:deepseekCurrentSkirt(hemAtFoot),shoes:deepseekBoundShoes(target.binding.shoeOffsets),prop:bowlForFamily(family),fingers:foregroundFingers('ds-compat-'+id+'-right-front-fingers',namespace(rightHand,id+'-foreground'),family)};
  provenance.push({part:'bottom',kind:'DeepSeek hanging skirt',changes:'The navy hem and continuous pale petticoat are raised at the skirt waist to clear the ankle and higher toe of the native target; the waist and apron remain registered.',hemAtFoot});
  const layers={};for(const key of order){const rel=`${id}/parts/${key}.svg`;layers[key]=rel;hashes[key]=await save(path.join(out,rel),namespace(pieces[key],'ds-compat-'+id+'-'+key));}
  provenance.push({part:'back',kind:'complete own whale tail',changes:'One continuous tail starts inside native pelvis near(77,103), descends in a new S return and joins the existing rising stem/dual fin. Same complete geometry in standard and12variants; no long-skirt-only low truncation. Body/legs remain unchanged, back-layer occlusion hides the actual pelvic root.'},{part:'top',kind:'new DeepSeek garment',changes:'Own white pleated bib, four-button navy corset, navy gathered shoulder caps with continuous white apron frills and three separately authored puff-sleeve families. Native arm silhouette/paint mapping is transparently used only as a navy sewing lining; the lower waist follows the hip, and the cuffs terminate at the repaired hand-parcel interfaces.'},{part:'shoes',kind:'new DeepSeek footwear',changes:'Own white socks and navy low Mary Janes registered to default physical 415/418 feet. The right sock follows the ankle and instep; official target per-side offsets apply exactly once.'},{part:'prop/fingers',kind:'DeepSeek rice bowl adapted to full target hand',changes:'Same own porcelain bowl/rice design moved object-locally to target palm; the palm sits behind the object and the chosen near digits return over the bowl wall through a target-family clip. No unselected native layer is moved or hidden.'},...materialProvenance(),wholeClothProvenance(),apronVolumeProvenance());
  manifest.poses[id]={targetGeometryHash:target.targetGeometryHash,targetSvgSha256:target.targetSvgSha256,layers,anatomy:anatomyFiles,binding:{...target.binding,armFamilies:{screenLeft:target.families['left-arm'],screenRight:target.families['right-arm']},partFamilyMap:target.families,shoeGeometryMode:'already-positioned-stage-space-variant',officialShoeOffsetsAlreadyApplied:true,applyShoeOffsetsAgain:false},hashes,provenance};
  const head=namespace(await native(slots.face.native[0].src),id+'-native-face')+namespace(await native(slots.features.native[0].src),id+'-native-features')+namespace(await native(slots['front-hair'].native[0].src),id+'-native-hair');
  const reference=namespace(body,id+'-ref-body')+head+hands;
  const interfaces=namespace(body,id+'-skin')+namespace(pieces.shoes,id+'-shoe')+namespace(pieces.top,id+'-top')+head+namespace(hands,id+'-bare')+namespace(pieces.prop,id+'-bowl')+namespace(pieces.fingers,id+'-fingers');
  const full=order.map(key=>namespace(pieces[key],id+'-full-'+key)).join('');
  await save(path.join(dir,'native-reference.svg'),reference);await save(path.join(dir,'pose-interface.svg'),interfaces);await save(path.join(dir,'full-compatible.svg'),full);
  const n=panels.length/4,x=(n%4)*600,y=Math.floor(n/4)*520;
  panels.push({input:title(id+' / NATIVE'),left:x+10,top:y+2},{input:await sharp(Buffer.from(wrap(reference)),{density:144}).png().toBuffer(),left:x+10,top:y+40},{input:title('DEEPSEEK / PARCEL + FOOT'),left:x+300,top:y+2},{input:await sharp(Buffer.from(wrap(interfaces)),{density:144}).png().toBuffer(),left:x+300,top:y+40});
  console.log(JSON.stringify({character:'deepseek',target:id,upper:family,footType:target.footType,rendered:true}));
 }
 const validation=validateCompatibilityManifest(manifest,contracts);if(!validation.valid)throw new Error(validation.errors.join('\n'));manifest.structuralValidation=validation;
 manifest.codeHashes={};for(const f of ['deepseek.mjs','deepseek-gesture.mjs','deepseek-fin-volume.mjs','deepseek-arm-continuity.mjs','deepseek-cloth-mothers.mjs','deepseek-native-hair.mjs','deepseek-long-fibres.mjs','deepseek-waist-volume.mjs','deepseek-outer-curls.mjs','deepseek-anatomy.mjs','deepseek-body-volume.mjs','deepseek-eye-refinement.mjs','deepseek-standard-stance.mjs','deepseek-drape.mjs','deepseek-apron-volume.mjs','deepseek-materials.mjs','deepseek-tail.mjs','deepseek-compatibility.mjs'])manifest.codeHashes[f]=sha(await fs.readFile(new URL(f,import.meta.url)));
 await fs.mkdir(out,{recursive:true});await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 await sharp({create:{width:2400,height:1560,channels:4,background:'#f0ebf4'}}).composite(panels).png().toFile(path.join(out,'twelve-interfaces.png'));
 return manifest;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))await buildDeepseekCompatibility();

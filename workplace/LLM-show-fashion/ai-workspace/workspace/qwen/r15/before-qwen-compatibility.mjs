import {qwenAnkleJewels,qwenShoeFinish} from './qwen-wide-costume.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {path as p,line as l,group as g} from '../../fashion-brushwork.mjs';
import {namespace,strip,wrap,order} from '../../fashion-character.mjs';
import {validateCompatibilityManifest,ANATOMY_KEYS} from '../pose-contracts.mjs';
import {qwenCompatibilityBack,qwenCompatibilityTop,qwenCurrentLower,qwenCurrentProps} from './qwen.mjs';
import {qwenCompatibilityBackHair} from './qwen-hair.mjs';
import {qwenBagHandleAnchor} from './qwen-fan-structure.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const repo=path.dirname(root),publicRoot=path.join(root,'ai-workspace/runtime');
const contractRoot=path.join(root,'ai-workspace/workspace/pose-contracts'),out=path.join(root,'ai-workspace/workspace/qwen/compatibility');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=buffer=>crypto.createHash('sha256').update(buffer).digest('hex');
const point=entry=>entry.point||entry;
const tag=(id,s,tf='')=>g('qwen-compatible-'+id,s,tf);
const INK='#3f496f',GOLD='#b5a079';
const publicFile=src=>path.resolve(publicRoot,'.'+src);
const readInner=async file=>strip(await fs.readFile(file,'utf8'));
const nativeInner=async src=>readInner(publicFile(src));

function validateSvg(svg,name){
 if(/<image\b|<script\b|<foreignObject\b|\son\w+\s*=|(?:href|src)\s*=\s*["'](?:https?:|file:)/i.test(svg))throw new Error('Unexpected active/raster content '+name);
 const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]),unique=new Set(ids);
 if(ids.length!==unique.size)throw new Error('Duplicate ids '+name);
 for(const m of svg.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!unique.has(m[1]))throw new Error('Unresolved '+m[1]+' '+name);
}
async function save(file,inner){
 const svg=wrap(inner);validateSvg(svg,file);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,svg);
 await sharp(Buffer.from(svg),{density:216}).png().toFile(file.replace(/\.svg$/,'-3x.png'));
 return {svgSha256:sha(svg),bytes:Buffer.byteLength(svg)};
}

// These retain the exact repaired native palm, fingers AND forearm stub. The
// Qwen garment is a glove, so its native paint is translated into cool fabric.
// No positions, clip interfaces, opacity or path control points are changed.
function glovePaint(inner){return inner.replace(/#[a-f\d]{6}/gi,hex=>{
 const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),t=(c[0]*.25+c[1]*.5+c[2]*.25)/255;
 const a=[141,154,184],b=[255,252,255],n=Math.max(0,Math.min(1,(t-.33)/.67));
 return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*n).toString(16).padStart(2,'0')).join('');
});}
function clipped(id,d,inner){return `<defs><clipPath id="${id}">${p(d,'#fff')}</clipPath></defs><g clip-path="url(#${id})">${inner}</g>`;}
function fingersOnly(id,hand,a){
 const wrist=point(a.anatomicalWrist),palm=point(a.palmDirectionPoint);
 const dx=palm[0]-wrist[0],dy=palm[1]-wrist[1],len=Math.hypot(dx,dy)||1,u=[dx/len,dy/len],n=[-u[1],u[0]],c=[wrist[0]+u[0]*1.8,wrist[1]+u[1]*1.8];
 const at=(along,across)=>[c[0]+u[0]*along+n[0]*across,c[1]+u[1]*along+n[1]*across];
 const points=[at(0,18),at(30,18),at(30,-18),at(0,-18)];
 return clipped(id,'M'+points.map(x=>x.join(' ')).join('L')+'Z',hand);
}

// Newly drawn Qwen pumps use the default native foot locations. The selected
// official footType then moves each shoe independently about stage origin 0,0.
// Left binding is physical layer 418 (default screen-left toe); right is 415.
export function qwenBoundPumps(offsets){
 const defs=`<defs><linearGradient id="qwc-shoe-tone" x1=".1" x2=".7" y2="1"><stop stop-color="#97afce"/><stop offset=".35" stop-color="#526c9c"/><stop offset=".65" stop-color="#28395f"/><stop offset="1" stop-color="#1b2946"/></linearGradient></defs>`;
 const knot=(x,y,r=1)=>`<g transform="translate(${x} ${y}) scale(${r})">${[0,1,2].map(i=>`<g transform="rotate(${i*120})">${p('M-.3-.3L-1.3-1.5Q-1.7-2-.8-2L.4-1.9Q.9-1.8.8-1.3L.4-.1Q.3.25.75.55L-.15.65Q-.65.4-.3-.3Z','#f9f7fc')}</g>`).join('')}</g>`;
 const left=tag('default-left-pump',
  p('M25.8 201.8C27.8 202.4 30.7 202.4 32.7 201.5C32.7 205.9 33.3 209.1 35.5 213.1C37.3 216.1 36.6 219 32.8 219.7C29.6 220.3 25.4 219 24.2 217.1C23.3 214.8 24.3 209.4 25.8 201.8Z','url(#qwc-shoe-tone)',INK,.42)+
  p('M27 203.4C26.7 207.6 25.3 210 25.3 212.2C27.2 214.3 30.6 214.4 33 212.4C31.4 209.6 31.2 206.2 31 203.4Z','#f9f6fc','#9aacc8',.24)+
  p('M25.5 207.8C27.8 209 30.4 209.1 32.2 208.1L32.8 210C30.2 211.6 27.4 211.3 25.1 209.5Z','#455f94',GOLD,.22)+
  p('M26.9 215.1C29 213.8 32.1 214.1 34.1 215.6C31.8 215.3 28.9 215.9 26.9 216.1Z','#9fb8d9')+
  l('M24.9 217.2C27.4 219.2 32.9 219.8 35.3 217.5','#b8cce6',.21)+knot(29.4,210,.65));
 const right=tag('default-right-pump',
  p('M75.6 201.5C77.2 202.8 79.8 203.2 81 202.2C81.1 205.9 82.6 208.2 85.2 210.2C87.2 211.9 91.1 213.8 92.7 216.2C93.5 218 91.5 220.2 88.8 219.7C84.6 219.3 81.3 216.6 78.5 215.9L75.5 216.2L74.3 218.1L72.6 217.3L73.3 208C73.8 205.9 74.9 203.8 75.6 201.5Z','url(#qwc-shoe-tone)',INK,.43)+
  p('M76.4 203.6C75.9 207 75.1 209.5 75.1 211.1C77.9 213.2 81 214.4 84 214.5L84.9 212.8C81.9 210.5 79.2 207.2 79 204.4Z','#faf7fd','#9bacc6',.24)+
  p('M74.8 207.4C78.3 208.8 82.1 211.3 83.7 213.8L82.7 215.1C79.7 212.8 77.1 211.3 74.2 209.9Z','#3b568b',GOLD,.24)+
  p('M87 214.3C88.9 215 90.9 216.4 91.4 217.7C89.4 216.8 88.2 217.1 86.3 216.3Z','#a5bbda')+
  l('M74.1 215.5C78.1 214.3 82.9 217.6 87.5 218.8C89.5 219.1 91 218.6 92.1 217.6','#b7cce7',.21)+knot(80.4,212.5,.62));
 const move=(side,svg)=>{const [x,y,angle]=offsets[side]||[0,0,0];return tag('shoe-binding-'+side,svg,`translate(${x} ${y}) rotate(${angle} 0 0)`);};
 return defs+move('right',right+qwenShoeFinish('right')+qwenAnkleJewels(78.25,202.87,5.9,4))+
  move('left',left+qwenShoeFinish('left')+qwenAnkleJewels(29.04,202.71,6.35,-4));
}

// Each registration is taken from the visible finger pocket of the intact
// native parcel. The bag drop clears the full wrist/stub on the raised poses.
const propGrips={
 'pose-0':{fan:[57.3,122.7],fanAngle:7,bag:[91.4,66.5],bagDrop:4},
 'pose-1':{fan:[24.4,71.4],fanAngle:25,bag:[116.7,115.2],bagDrop:0},
 'pose-3':{fan:[41.1,130.2],fanAngle:-10,bag:[84.75,62],bagDrop:4},
};
function propsForUpper(family,hands){
 const grip=propGrips[family];
 if(!grip)throw new Error('Missing Qwen prop grip for '+family);
 const {fan:left,fanAngle,bag:right,bagDrop}=grip,parts=qwenCurrentProps({bagDrop});
 const fan=tag('fan-pose',namespace(parts.fan,'qwc-fan-prop'),`translate(${left[0]} ${left[1]}) rotate(${fanAngle}) translate(-36 -73.2)`);
 const bag=tag('bag-pose',namespace(parts.bag,'qwc-bag-prop'),`translate(${right[0]-qwenBagHandleAnchor[0]} ${right[1]-qwenBagHandleAnchor[1]})`);
 // Props stay behind the complete unchanged native hand silhouette. This is an
 // object-local occlusion mask, never a mutation of any unselected native layer.
 const silhouette=namespace(hands.replace(/#[a-f\d]{6}/gi,'#000000'),'qw-prop-hand-occlusion');
 return `<defs><mask id="qw-prop-behind-hands" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><path fill="white" d="M0 0H140V226H0Z"/>${silhouette}</mask></defs><g mask="url(#qw-prop-behind-hands)">${fan+bag}</g>`;
}
const title=(text,w=420)=>Buffer.from(`<svg width="${w}" height="28"><text x="${w/2}" y="20" text-anchor="middle" font-family="Arial" font-size="13" fill="#554363">${text.replaceAll('&','&amp;')}</text></svg>`);

export async function buildQwenCompatibility(){
 const contracts=JSON.parse(await fs.readFile(path.join(contractRoot,'contracts.json'),'utf8'));
 const catalog=JSON.parse(await fs.readFile(path.join(publicRoot,'catalog.json'),'utf8'));
 if(contracts.nativeHash!==catalog.nativeHash)throw new Error('Contracts/catalog nativeHash differ; regenerate the repaired native contracts first');
 if(!contracts.roiRepairVersion)throw new Error('Repaired native hand parcels are required; refusing to copy old clipped fingers');
 const slots=Object.fromEntries(catalog.slots.map(s=>[s.id,s]));
 const standard={},standardLayerHashes={};for(const key of order){const file=path.join(root,'ai-workspace/workspace/qwen/parts',key+'.svg');standard[key]=await readInner(file);standardLayerHashes[key]=sha(await fs.readFile(file));}
 const codeHashes={};for(const file of ['qwen.mjs','qwen-anatomy.mjs','qwen-standard-grip.mjs','qwen-wide-costume.mjs','qwen-hair.mjs','qwen-headwear.mjs','qwen-material.mjs','qwen-material-units.json','qwen-cloth.mjs','qwen-human-cloth.mjs','qwen-sewn-materials.mjs','qwen-fan-structure.mjs','qwen-compatibility.mjs','qwen-regressions.mjs'])codeHashes[file]=sha(await fs.readFile(new URL(file,import.meta.url)));
 const backHair=qwenCompatibilityBackHair(standard['back-hair']);
 const manifest={contractVersion:'fashion-pose-compatibility-v1',character:'qwen',nativeHash:catalog.nativeHash,nativeRoiRepairVersion:contracts.roiRepairVersion,contractSha256:sha(await fs.readFile(path.join(contractRoot,'contracts.json'))),standardLayerHashes,codeHashes,standard:'../character.svg',purpose:'Pose-bound mixed variants preserve each selected native interface. Only selected AI components use these files; standard all-AI illustration pose remains independent.',sourceRound:74,iteration:'R14: preserved thin continuous curls; asymmetric braid bulges and interrupted strand reflections. Blue skirt leaves have short curved pressure/return faces and subdued wide peaks; sleeve returns have unequal reflection values. Standard-only free forefoot is shorter and fuller; compatible native anatomy, cold shoulders, gold wraps and all target anchors stay fixed.',poses:{}};
 const panels=[],atlas=[];
 for(const [id,target] of Object.entries(contracts.poses)){
  const dir=path.join(out,id),anatomy={},anatomyMarkup={},provenance=[],hashes={};
  for(const key of ANATOMY_KEYS){
   const entry=target.parts[key];if(!entry)throw new Error(`No native part ${id}/${key}`);
   const raw=await nativeInner(entry.src),rel=`${id}/anatomy/${key}.svg`;
   hashes['anatomy.'+key]=await save(path.join(out,rel),namespace(raw,'qwc-'+id+'-anatomy-'+key));anatomy[key]=rel;anatomyMarkup[key]=raw;
   provenance.push({kind:'source-faithful skin interface',part:key,source:entry.src,sourceGeometryHash:entry.geometryHash,sourceHashes:entry.sourceHashes,sourceRefs:entry.sourceRefs,sourceGeometryIds:entry.sourceGeometryIds,note:'Exact native local contours, paint, clipping and placement retained for the selected target. Not substituted as a new standard body.'});
  }
  const body=await nativeInner(target.nativeBodySrc),bareHands=[],gloveHands=[],fingerPieces=[];
  for(const side of ['screenLeft','screenRight']){
   const a=target.anchors.upper[side],file=path.join(contractRoot,a.nativeParcelSrc),raw=await readInner(file),stem='qwc-'+id+'-'+side;
   bareHands.push(namespace(raw,stem+'-bare'));
   const glove=namespace(glovePaint(raw),stem+'-glove');gloveHands.push(glove);
   fingerPieces.push(fingersOnly(stem+'-front-fingers',namespace(glovePaint(raw),stem+'-finger-paint'),a));
   provenance.push({kind:'Qwen glove over complete repaired native hand/stub',part:side,source:a.nativeParcelSrc,sourceSvgSha256:sha(await fs.readFile(file)),clipInterface:a.handAttachment,anatomicalWrist:a.anatomicalWrist,note:'Geometry and forearm stub retained at native coordinates; local paint changes to cool silk glove. No palm-only translation.'});
  }
  const bare=bareHands.join(''),hands=gloveHands.join(''),armFamily=target.families['left-arm'];
  const pieces={...standard,back:qwenCompatibilityBack(target.anchors.upper),'back-hair':backHair,body,hands,top:qwenCompatibilityTop(target.anchors.upper,{screenLeft:anatomyMarkup['left-arm'],screenRight:anatomyMarkup['right-arm']}),bottom:qwenCurrentLower(),shoes:qwenBoundPumps(target.binding.shoeOffsets),prop:propsForUpper(armFamily,bare),fingers:fingerPieces.join('')};
  const layers={};
  for(const key of order){const rel=`${id}/parts/${key}.svg`;hashes[key]=await save(path.join(out,rel),namespace(pieces[key],'qwc-'+id+'-'+key));layers[key]=rel;}
  provenance.push({kind:'new Qwen clothing and accessories',part:'top/bottom/prop/shoes/fingers',note:'Own standing-collar/knotted white bodice, broad embroidered indigo draped sleeves at measured parcel interfaces, crossing layered skirt, floral fan and round soft embroidered bag. Sleeve coverage retains the verified native arm boundary as a pattern, repainted to indigo silk under newly drawn broad drapes; this is transparent body-contour borrowing, not substitution of a native garment. Fan/bag follow target palms with object-local hand occlusion. Own blue pumps follow official per-side foot offsets.'});
  provenance.push({kind:'R06 Qwen cloak construction',part:'back/top',note:'Rear panel falls continuously past the native dress waist without the former lateral notch. Long drapes end in straight-cut points with matching hem facings, piping and tassel registration; the bag-side short wrap has a distinct dark return. Standard and target garments share the same authored construction; native body, palms and shoe bindings are unchanged.'});
  provenance.push({kind:'R13 human-priority curl valleys and sleeve return faces',part:'back-hair/front-hair/top/bottom',findings:['HUM-R08-01','HUM-R08-02','HUM-R08-06'],note:'R13 retains the repaired continuous roots and shell-only head inset. Eight authored locks now have pinched valleys, unequal small returns and broken narrow reflections rather than full-length parallel peaks; braid under-crossing faces are deeper. Three curved sleeve pleat faces follow each actual target elbow/hem frame. Left native curl, crown/fringe, gold ring wraps and cold shoulder are unchanged. No new native vector borrowing. Braid crossings have unequal intervals and darker contact valleys. Convex gold front walls, rear lips and end returns are masked by the actual unchanged native arms; cold shoulders and chest/neck registration remain. Hanging sleeve short cavities and broken ridges are suspended from each actual elbow. Cream front and blue middle/lower overlaps now have curved cut edges, separate face paint, contact shadows and fine seam trim. Sleeve flaps have their own turned wall after the lining. Native anatomy, palms, neck/chest and waist anchors remain. All native anatomy/hand parcels, shoe binding and prop grips retain their exact target registration.'});
  provenance.push({kind:'Qwen mixed back-hair adjustment',part:'back-hair',note:'The compact rear crown sits behind the original native bangs. The enclosure opens at the shoulders so both sides keep the standard wave geometry and tapering tips.'});
  provenance.push({kind:'Qwen seated hat',part:'headwear',note:'Shared standard headwear with a gathered ivory brim, turned end and a tapered contact shadow. Registration moves inward and down 1.25 stage units, keeping the existing crown, clasp, silk bow and weighted pendant.'});
  provenance.push({kind:'Qwen prop contact',part:'prop',armFamily,registration:propGrips[armFamily],note:'The tapered fan shank and linked bag chain use the visible closure points of each intact native hand. The bag lowers where the selected native wrist needs clearance. The complete native hand parcel still masks the held objects.'});
  provenance.push({kind:'Qwen stand collar and placket',part:'top',note:'The reference-led collar and chest placket are shared with the standard pose. The upper neckline is painted over the original native neck registration; target sleeves and hand parcel geometry remain as before.'});
  provenance.push({kind:'Qwen native-pose sleeve and waist contact',part:'top',note:'The same draped sleeve cloth mothers and arm coverage are retained. Hand-anchored sleeves use a rounded hanging-turn edge and a visible lining return. The outer sash keeps its position, while a dark silk facing overlaps lower native waistlines.'});
  provenance.push({kind:'Qwen silk sleeve turning planes',part:'top',note:'The elbow-supported main face uses a tapered reflection and shade valley, and a softer lining reflection. A local adjustment of the waist facing covers a little more of the hips.'});
  provenance.push({kind:'Qwen ankle jewelry placement',part:'shoes',note:'Jeweled ankle straps are placed on each existing compatible shoe before the shoe receives its own official foot offset. Compatible native leg geometry and binding are retained.'});
  provenance.push({kind:'Qwen bag chain clasp',part:'prop',note:'The reworked clasp follows the existing target grip, and each chain leg uses a separate metal value and aligns its links to the actual drop. Native palm parcels and prop clearance remain as registered.'});
  provenance.push({kind:'Qwen hanging sleeve fold load',part:'top',note:'Each native elbow anchors an oblique opening crease and a deeper lining face. Sleeve openings, palms, props and outer sleeve geometry retain their existing placements.'});
  provenance.push({kind:'R07 released native-informed skirt construction',part:'bottom',references:['1001072-442 shape0 p0.s13','1017290-421 shape0 p10.s0','1018139-421 shape0 p2.s4','1031454-442 shape0 p19.s0'],note:'Visually confirmed original frames and named regions informed authored waist-rooted spreading creases, curved long folds, short returns and a separate sewn upper blue leaf with local cast shadow and geometric hem. New skirt geometry is Qwen-authored without source-patch transplantation. Waist registration, petticoat, selected native body, hand parcels and shoe bindings are preserved.'});
  provenance.push({kind:'Qwen curved outer skirt braid',part:'bottom',note:'The meander and paired rails follow the curved left and right indigo panel hems of the common skirt artwork. Existing skirt profile, lining and shoe reveal carry through.'});
  manifest.poses[id]={targetGeometryHash:target.targetGeometryHash,targetSvgSha256:target.targetSvgSha256,layers,anatomy,binding:{...target.binding,armFamilies:{screenLeft:target.families['left-arm'],screenRight:target.families['right-arm']},partFamilyMap:target.families},hashes,provenance};
  const head=namespace(await nativeInner(slots.face.native[0].src),'qwc-head-face')+namespace(await nativeInner(slots.features.native[0].src),'qwc-head-features')+namespace(await nativeInner(slots['front-hair'].native[0].src),'qwc-head-hair');
  const neutral=namespace(body,'qwc-native-body')+head+bare;
  const topInterface=namespace(body,'qwc-interface-body')+namespace(pieces.shoes,'qwc-interface-shoes')+namespace(pieces.top,'qwc-interface-top')+head+hands;
  const composed=order.map(key=>namespace(pieces[key],'qwc-full-'+key)).join('');
  await save(path.join(dir,'native-reference.svg'),neutral);await save(path.join(dir,'top-interface.svg'),topInterface);await save(path.join(dir,'full-compatible.svg'),composed);
  const nr=await sharp(Buffer.from(wrap(neutral)),{density:144}).png().toBuffer(),ai=await sharp(Buffer.from(wrap(topInterface)),{density:144}).png().toBuffer();
  const i=atlas.length;atlas.push(id);panels.push({input:title(id+' / NATIVE',280),left:(i%4)*600+10,top:Math.floor(i/4)*520+2},{input:nr,left:(i%4)*600+10,top:Math.floor(i/4)*520+40},{input:title('QWEN / EXACT INTERFACES',280),left:(i%4)*600+300,top:Math.floor(i/4)*520+2},{input:ai,left:(i%4)*600+300,top:Math.floor(i/4)*520+40});
  console.log(JSON.stringify({character:'qwen',target:id,armFamily:target.families['left-arm'],footType:target.footType,rendered:true}));
 }
 const structural=validateCompatibilityManifest(manifest,contracts);if(!structural.valid)throw new Error(structural.errors.join('\n'));
 manifest.validation={...structural,artReview:'Not independently scored; render success and matching native paths are not an integration98/identity90 acceptance.'};
 await fs.mkdir(out,{recursive:true});await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 await sharp({create:{width:2400,height:1560,channels:4,background:'#f0ebf4'}}).composite(panels).png().toFile(path.join(out,'twelve-interfaces.png'));
 return manifest;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))await buildQwenCompatibility();

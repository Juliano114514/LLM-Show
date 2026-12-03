import fs from 'node:fs/promises';
import path from 'node:path';
import {strip,namespace} from '../../fashion-character.mjs';
import {completeNativeSleevePressure,wholeClothProvenance} from './deepseek-cloth-mothers.mjs';
import {continuousLeftArm} from './deepseek-arm-continuity.mjs';
import {skirtPinch,riceSupport,shoulderJoin,innerElbow,skirtGripRise} from './deepseek-gesture.mjs';
import {deepseekStandardLegs,deepseekStandardWaist} from './deepseek-standard-stance.mjs';
import {shoulderSphere,chestShortPlanes} from './deepseek-body-volume.mjs';
const p=(d,f,s='none',w=.2)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const g=(n,s,tf='')=>`<g data-component="deepseek-source-${n}"${tf?` transform="${tf}"`:''}>${s}</g>`;
function clip(id,d,s){return `<defs><clipPath id="${id}">${p(d,'#fff')}</clipPath></defs><g clip-path="url(#${id})">${s}</g>`;}
function insideBody(name,solid,paint){
 const id='ds-r12-'+name;
 return `<defs><filter id="${id}-erode" x="0" y="0" width="140" height="226" filterUnits="userSpaceOnUse"><feMorphology operator="erode" radius=".31"/></filter><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226" style="mask-type:alpha"><g filter="url(#${id}-erode)">${namespace(solid,id+'-source')}</g></mask></defs><g mask="url(#${id})">${paint}</g>`;
}
export async function makeDeepseekSourceAnatomy(repo){
 const root=path.join(repo,'LLM-show-fashion'),contracts=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json'),'utf8'));
 const read=async src=>strip(await fs.readFile(path.resolve(root,'ai-workspace/runtime','.'+src),'utf8'));
 const parcel=async(family,side)=>strip(await fs.readFile(path.join(root,`ai-workspace/workspace/pose-contracts/native/${family}/screen-${side}-hand.svg`),'utf8'));
 const standing=contracts.poses['native-body-1'],open=contracts.poses['native-body-8'],lower=contracts.poses['native-body-4'];
 const rawLeftArm=await read(standing.parts['left-arm'].src),rawLeftHand=await parcel('pose-0','left'),rawGripHand=await parcel('pose-0','right');
 const rawOpenArm=await read(open.parts['left-arm'].src),rawOpenHand=await parcel('pose-1','left');
 // Rearticulate only the lower left limb around its anatomical elbow. The
 // forearm parcel, anatomical wrist, palm and every finger travel together.
 const upperLeftTf='rotate(-11 55.5 57)',leftTf=upperLeftTf+' rotate(85 44 91)',rightTf='translate(-3 6) translate(140 0) scale(-1 1)',lean='rotate(-3 70 104)';
 const placed=(name,raw,tf)=>g(name,namespace(raw,'ds-source-'+name),tf);
 const parts=deepseekStandardLegs();
 const chest=namespace(await read(lower.parts.torso.src),'ds-source-standard-torso');
 parts.torso=deepseekStandardWaist(chest,true);
 parts.neck=namespace(await read(lower.parts.neck.src),'ds-source-standard-neck');
 const patternTorso=deepseekStandardWaist(chest);
 const gripShift=`translate(0 ${-skirtGripRise})`;
 const gripTf=`translate(28.5 ${109.4-skirtGripRise}) rotate(-112) translate(-98 -70)`;
 const rawNativeFrame=strip(await fs.readFile(path.join(repo,'../qq-show-fashion/fashion/extracted/1000017-448.swf/frames/1.svg'),'utf8'));
 const continuous=continuousLeftArm({rawUpper:rawLeftArm,rawFrame:rawNativeFrame,upperTransform:upperLeftTf,gripTransform:gripTf});
 parts['left-arm']=g('native-upper-continuous-gripping-forearm',continuous.svg);
 parts['right-arm']=placed('entire-presenting-right-arm',rawOpenArm,rightTf);
 // The last 1.8 units of source wrist paint fade over the new hand. This
 // keeps the source outline and colour from stopping abruptly at the cut.
 const stub=(id,raw,axis,start,end)=>{
  const vector=axis==='x'?`x1="${start}" y1="0" x2="${end}" y2="0"`:`x1="0" y1="${start}" x2="0" y2="${end}"`;
  return `<defs><linearGradient id="${id}-g" gradientUnits="userSpaceOnUse" ${vector}><stop stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><path fill="url(#${id}-g)" d="M0 0H140V226H0Z"/></mask></defs><g mask="url(#${id})">${raw}</g>`;
 };
 const gripStub=placed('native-skirt-wrist-stub',stub('ds-grip-stub',rawGripHand,'y',71.4,69.6),gripTf);
 const bowlStub=placed('native-bowl-wrist-stub',stub('ds-bowl-stub',rawOpenHand,'x',28.5,26.7),rightTf);
 const leftPalm=g('skirt-pinch',skirtPinch(),gripShift),support=riceSupport(),rightPalm=g('rice-supporting-heel-and-far-fingers',support.base),foreground=g('bowl-near-fingers',support.near);
 parts.hands=leftPalm+rightPalm+foreground+gripStub+bowlStub;
 const dressedLeft=g('skirt-pinch-dressed',skirtPinch(true),gripShift),dressedRight=rightPalm;
 for(const key of ['torso','left-arm','right-arm','hands'])parts[key]=g('lean-'+key,parts[key],lean);
 const joinedLeft=shoulderJoin()+parts['left-arm'];
 parts['left-arm']=g('socket-joined-skirt-arm',joinedLeft+insideBody('deltoid-interior',joinedLeft,shoulderSphere()));
 const chestJoin=joinedLeft+parts['right-arm']+parts.torso;
 parts.torso=g('rounded-chest-side',parts.torso+insideBody('chest-interior',chestJoin,chestShortPlanes()));
 parts['right-arm']=g('rounded-bowl-elbow',parts['right-arm']+innerElbow());
 // At y=50.5 the neck remains on the native head axis. At the shoulder
 // seam (y=61) its centre follows the leaned chest by 2.2 stage units.
 parts.neck=g('neck-to-native-head-socket',parts.neck,'matrix(1 0 -.21 1 10.605 0)');
 const outer=`M47.5 85.6C47.8 88.8 47.3 91.7 45.3 94.2C42.9 96.41 40.13 97.07 36.72 98.63C32.67 100.32 29.73 101.18 26.8 ${106.8-skirtGripRise}`;
 const inner=`M30.7 ${112.1-skirtGripRise}C35.7 106.37 41.6 104.34 46.9 102.22C51.6 100.02 55.84 98.11 57.5 94.77C59 91.95 59.2 89.8 57.4 84.9`;
 const sleeveD=outer+`C27.7 ${109.2-skirtGripRise} 29.2 ${111.1-skirtGripRise} 30.7 ${112.1-skirtGripRise}`+inner.slice(inner.indexOf('C'))+'Z';
 const placeLeftSleeve=innerMarkup=>placed('standard-left-upper-sleeve',clip('ds-standard-left-sleeve-upper','M0 0H140V85.4H0Z',namespace(innerMarkup,'ds-left-sleeve-upper')),upperLeftTf)+
  g('standard-left-whole-forearm-cloth',p(sleeveD,'url(#ds-remake-navy)')+completeNativeSleevePressure('standard-left-gripping-forearm','left',{shoulder:[55.5,57],elbow:[50.7,92.6],anatomicalWrist:[28.5,109.4-skirtGripRise]},sleeveD)+
   p('M48.3 90.4C47.5 94 44.58 95.95 40.77 98.17C44.21 97.79 47.41 95.56 50 92.5C50.7 91.6 51.5 91 52.6 90.8C50.9 90.3 49.8 90.9 48.9 91.6Z','#354d6b')+
   p('M53.8 93.7C52.7 96.39 49.37 98.39 45.2 99.77C48.07 99.62 51.6 98.66 53.6 96.76C55.2 95.2 55.91 93.93 55.9 92.8Z','#263a55')+
   p('M31.1 102.72C36.3 100.25 40.53 98.64 44.48 97.32C40.56 99.59 36.11 101.69 32.2 103.6Z','#526b87')+
   '<path d="'+outer+inner+'" fill="none" stroke="#263951" stroke-width=".28" stroke-linecap="round"/>')+
  g('standard-left-real-grip-cuff',p('M26.6 106.9Q28.5 109.6 30.7 112L32.5 110.4Q30.4 108.2 28.7 105.6Z','#f8f7fc','#9faec4',.2)+p('M30.5 109.2L32.5 110.4L30.7 112L29.4 110.6Z','#c8d2e1')+'<path d="M28 107.2L29 109.2M30.4 107.8L31.3 109.8" fill="none" stroke="#d5ddea" stroke-width=".18"/>',gripShift);

 return {parts,patternTorso,lean,gripTransform:lean+' '+gripShift,placeLeftSleeve,continuityAudit:continuous.provenance,hands:{full:parts.hands,dressed:g('lean-dressed-hands',dressedLeft+dressedRight,lean),foreground:g('lean-foreground',foreground,lean)},clothingArms:{left:namespace(rawLeftArm+namespace(rawLeftHand,'hand'),'ds-left-sleeve-pattern'),right:namespace(rawOpenArm+namespace(rawOpenHand,'hand'),'ds-right-sleeve-pattern')},transforms:{left:leftTf,right:rightTf},nativeBorrowing:[
  {source:'1000016-436.swf + 1000503-406.swf',use:'Native-body-4 neck, upper thorax and bra paint remain at their native anchors. A new waist/pelvis bridges the original chest contour into the turned hips. Its two independently authored legs follow the reference body blocks and wooden joints. The original lower native study is retained by the compatibility builds.'},
  {source:'1000017-448.swf complete upper arm + continuous forearm + whole native pinching palm',sourceCandidateId:standing.parts['left-arm'].candidateId,sourceGeometryHash:standing.parts['left-arm'].geometryHash,sourceRefs:standing.parts['left-arm'].sourceRefs,upperTransform:upperLeftTf,approvedBoneBasis:leftTf,upperBodyLean:lean,use:'The shoulder and native upper arm remain above source y85.2. The standard low wrist rises 4.25 stage units. Replotted forearm edges meet the native source curves and matching tangent directions at the upper cut and the relocated palm clip. The wrist stub and pinching hand share the relocation.'},
  {source:standing.anchors.upper.screenRight.nativeParcelSrc,sourceGeometry:'Original wrist-stub section through y71.4, joined to the new skirt pinch',sourceHandAttachment:standing.anchors.upper.screenRight.handAttachment,sourceAnatomicalWrist:standing.anchors.upper.screenRight.anatomicalWrist,transform:gripTf,scope:'Standard left gripping hand only; native target compatibility palms/stubs remain byte-faithful and unmoved.'},
  continuous.provenance,
  wholeClothProvenance(),
  {source:'Original standard upper assembly',transform:lean,use:'Rigid 3-degree upper-body lean about the waist(70,104), applied to the torso, arms/hands and corresponding garment/object layers. The authored pelvis turns against the ribcage beneath that lean, with the standard legs plotted directly in stage coordinates.'},
  {source:'1023350-421.swf',sourceCandidateId:open.parts['left-arm'].candidateId,sourceGeometryHash:open.parts['left-arm'].geometryHash,sourceRefs:open.parts['left-arm'].sourceRefs,transform:rightTf,use:'Complete original presenting LEFT arm and its full native hand/forearm parcel reflected together about x70 and then translated(-3,+6), becoming the standard right supporting gesture. R46 rounds the concave elbow and replaces the hand beyond native x28.5 with the bowl-bracing palm and fingers. Source semantic clip interfaces are the original repaired continuous arm/hand split.'}
 ]};
}

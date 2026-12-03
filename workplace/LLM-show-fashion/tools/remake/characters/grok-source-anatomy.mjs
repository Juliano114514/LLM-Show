import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {namespace,strip} from '../../fashion-character.mjs';
import {clip,group as g} from '../../fashion-brushwork.mjs';
import {applyMatrix} from '../pose-contracts.mjs';
import {grokStandardGripArm,grokClosedGrip,grokStandardGripAnchors,grokStandardSkirtPinch} from './grok-grip.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const tag=(n,s,tf='')=>g('grok-source-'+n,s,tf);
// R15 / R14-GROK-03: one local knee intervention in the actual0503 near leg.
// Replace the small polygonal inner turn in BOTH its filled plane and stroke.
// Hip, upper thigh, calf below y161, ankle, foot and leg placement stay fixed.
function nearKneeTurnR15(markup,index){
 if(index!==1&&index!==2)return markup;
 const edge=/71\.9 143\.75 .*?Q67\.75 159\.2 67\.55 160\.75/;
 if(!edge.test(markup))throw Error('R15 source knee boundary changed');
 const turned=markup.replace(edge,'71.9 143.75 C72 146.2 72.1 149 71.4 150.8 C70.7 152.6 69 155 68.15 158.15 Q67.75 159.2 67.55 160.75');
 if(index===2)return turned;
 return tag('r15-near-knee-rounded-condyle',turned+
  '<path d="M66.1 145.9C67.4 147.3 69.25 147.5 70.8 146.4C71.1 148.2 70.8 149.8 69.65 150.5C68.2 151.3 66.65 150.1 66.1 148.5Z" fill="#ffecd9"/>'+
  '<path d="M70.75 150.6C69.3 152.1 67.85 153.3 67.65 155.4C67.25 154.1 67.7 152.9 68.65 152C69.35 151.4 70 151.05 70.75 150.6Z" fill="#f9be9d"/>');
}
function region(name,art,d){return clip('grok-source-'+name,d,namespace(art,'grok-source-'+name));}
// R14 / GK-R13-03: edit the rear ankle in the actual0503 source frame.
// Its original placed matrix and the entire leg placement remain unchanged.
// The toe/heel endpoints stay fixed; this replaces the short angular instep
// and thick hook with a continuous curved turn and a tapered tendon return.
function rearAnkleTurnR14(markup,index){
 if(index===24)return tag('r14-rear-ankle-rounded-volume',markup.replace('fill="url(#gradient9)"','fill="#ffecd9"')+markup.replace(/d="[^"]*"/, 'd="M10.3 46.5C10.9 47.4 10.5 49.2 11.1 50.5C11.6 51.6 12.5 52 13.1 52.8C12.1 52.5 11.2 52 10.7 51.3C10.2 50.5 10.15 49.7 10.25 48.9C9.7 50.5 9.5 51.7 9.8 52.9C10.2 54.2 11.4 55.2 12.7 55.6L12 56.7L11.2 56.35Q9.95 55.4 9.45 53.9L9.25 52.9L9.2 52.8Q9.15 52.2 9.4 51.3L9.75 48.6Z"'));
 if(index===25)return markup.replace(/d="[^"]*"/, 'd="M14.55 40.25C14.9 42.8 15.7 45 17.6 46.85C19.3 48.45 22 49.8 24.1 51.3L19 50.1C17.9 49.1 16.8 48.7 15.8 48.1C15.4 46.4 15.1 44.4 14.55 40.25Z"');
 if(index!==36)return markup;
 const old='M14.55 40.25 L14.65 40.75 14.75 41.25 14.75 41.35 14.75 41.45 14.9 41.8 14.95 41.9 15.0 42.05 15.5 43.25 17.4 46.8 24.1 51.3';
 const hook='M10.65 46.9 L10.8 47.45 10.8 47.65 10.8 47.7 10.65 49.5 10.6 50.05 Q10.7 51.4 11.85 52.3 L12.55 52.85';
 if(!markup.includes(old)||!markup.includes(hook))throw Error('R14 rear ankle source changed');
 return tag('r14-rear-ankle-continuous-instep',markup.replace(old,'M14.55 40.25 C14.9 42.8 15.7 45 17.6 46.85 C19.3 48.45 22 49.8 24.1 51.3').replace(hook,'').replace('M15.0 42.1 L14.95 41.95 14.85 41.8 14.8 41.65 14.75 41.45','').replace('M14.75 41.35 L14.65 40.75','').replace('M10.7 48.8 L10.65 49.5','').replace('M15.0 42.1 L15.5 43.25','')+
  '<path d="M10.5 48.1C10.3 49.5 10.65 50.6 11.55 51.35C10.9 51.2 10.35 50.5 10.2 49.7C10.1 49.1 10.2 48.5 10.5 48.1Z" fill="#f9b083"/>');
}
// Lift and draw the pinch inward from its fixed shoulder at (82, 61).
// Share the same transform across the sleeve, arm, forearm stub and fingers.
const skirtArmLift=[1,-.101,-.026,1,61*.026,82*.101];
export const grokWholeArmTransforms={screenLeft:'translate(0 0)',screenRight:`matrix(${skirtArmLift.join(' ')})`};
// Turn the pelvis away from the raised shoulder around the fixed waist join.
const waistY=87.7,pelvisLean=.068;
const pelvisTurn=[1,0,pelvisLean,1,-waistY*pelvisLean,0];

function legPlacement(degrees,[hipX,hipY],lift=0){
 const angle=degrees*Math.PI/180,cos=Math.cos(angle),sin=Math.sin(angle);
 const matrix=[cos,sin,-sin,cos,hipX*(1-cos)+hipY*sin+(hipY-waistY)*pelvisLean,hipY*(1-cos)-hipX*sin-lift];
 return {matrix,svg:`matrix(${matrix.join(' ')})`};
}

function moveLegAnchors(anchors,matrix){
 return {...anchors,...Object.fromEntries(['hip','knee','ankle','heel','toe'].map(key=>{
  const anchor=anchors[key];
  return [key,{...anchor,point:applyMatrix(anchor.point,matrix)}];
 }))};
}

export async function sourceGrokAnatomy(){
 const bank=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/workspace/mix-catalog/placed-paths.json'),'utf8'));
 const sourceFrame=(id,start=0,end,repairRearAnkle=false)=>{
  const source=bank[id];if(!source)throw new Error('Grok source missing '+id);
  return `<defs>${source.defs}</defs>`+source.paths.slice(start,end).map((q,i)=>{
   if(q.clipWrappers?.length)throw new Error('Grok source requires explicit clip interpretation '+id);
   const art=id==='1000503-406'&&start===0&&end===8?nearKneeTurnR15(q.markup,start+i):repairRearAnkle?rearAnkleTurnR14(q.markup,start+i):q.markup;
   return `<g transform="matrix(${q.matrix.join(' ')})">${art}</g>`;
  }).join('');
 };
 const upper=sourceFrame('1000016-436'),lowerId='1000503-406';
 // This source paints the two limbs first, followed by the pelvis and
 // shorts. Keep that overlap when their pose transforms differ.
 const lowerFront=sourceFrame(lowerId,0,8);
 const lowerBack=sourceFrame(lowerId,8,37);
 const lowerRearR14=sourceFrame(lowerId,8,37,true);
 const lowerPelvis=sourceFrame(lowerId,37);
 const contracts=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json'),'utf8'));
 const sourceTarget=contracts.poses['native-body-8'],armSources={},handSources={},records=[];
 for(const [side,key] of [['screenLeft','left-arm'],['screenRight','right-arm']]){
  const armFile=path.join(root,'ai-workspace/runtime',sourceTarget.parts[key].src.replace(/^\//,''));
  const handFile=path.join(root,'ai-workspace/workspace/pose-contracts',sourceTarget.anchors.upper[side].nativeParcelSrc);
  const armBytes=await fs.readFile(armFile),handBytes=await fs.readFile(handFile);
  armSources[side]=strip(armBytes.toString());handSources[side]=strip(handBytes.toString());
  records.push({part:key,source:'1023350-421.swf',sourceCandidateId:sourceTarget.parts[key].candidateId,sourceGeometryHash:sourceTarget.parts[key].geometryHash,sourceHashes:sourceTarget.parts[key].sourceHashes,sourceRefs:sourceTarget.parts[key].sourceRefs,armSvg:path.relative(root,armFile),armSvgSha256:crypto.createHash('sha256').update(armBytes).digest('hex'),handSvg:path.relative(root,handFile),handSvgSha256:crypto.createHash('sha256').update(handBytes).digest('hex'),transform:grokWholeArmTransforms[side],nativeBorrowing:'Complete source arm, elbow, forearm and complete native palm/fingers plus parcel stub rigidly rotated together. Original source paint and contact edge retained; no wrist graft, articulated elbow, finger redraw or hidden skin recovery.'});
 }
 // R13 changes only the standard metacarpal/thumb volume at the same socket.
 const leftGrip=grokClosedGrip({name:'standard-vertical-axe',wrist:[33,94],direction:[-1,0],distance:5,shaftAngle:0});
 const left=leftGrip.full;
 const rightPinch=grokStandardSkirtPinch(handSources.screenRight);
 const rightB=tag('raised-standard-pinch-palm',rightPinch.backs,grokWholeArmTransforms.screenRight);
 const rightF=tag('raised-standard-pinch-fingers',rightPinch.front,grokWholeArmTransforms.screenRight);
 const right=rightB+rightF;
 const lowerAnchors=contracts.poses['native-body-4'].anchors.lower;
 // The front leg carries the shift at the hip and keeps the planted ankle.
 // The raised far leg turns inward to bring its knee under the front thigh.
 const nearLeg=legPlacement(-4,lowerAnchors.screenLeft.hip.point);
 const farLeg=legPlacement(3.4,lowerAnchors.screenRight.hip.point,5.4);
 // Source study underwear is retained explicitly, not imagined hidden skin.
 const parts={
  'rear-leg':clip('grok-rear-top-under-pelvis','M0 113H140V226H0Z',tag('standard-rear-leg',region('official-rear-leg',lowerRearR14,'M0 113H140V226H0Z'),farLeg.svg)),
  'front-leg':tag('standard-front-leg',region('official-front-leg',lowerFront,'M0 113H140V226H0Z'),nearLeg.svg),
  'left-arm':grokStandardGripArm(),
  'right-arm':tag('whole-native-right-arm-elbow',namespace(armSources.screenRight,'grok-standard-right-arm'),grokWholeArmTransforms.screenRight),
  torso:region('native-rib-cage',upper,'M43 60.8H97V87.8H43Z')+
   tag('turned-pelvis-at-fixed-waist',
    region('native-side-waist-underpaint',lowerBack,'M81 96H94V104.5H81Z')+
    region('native-abdomen-pelvis',lowerPelvis,'M43 87.6H97V120.5H43Z'),`matrix(${pelvisTurn.join(' ')})`),
  neck:region('native-short-neck',upper,'M43 43H97V61.2H43Z'),
  hands:left+right,
 };
 const hash=async file=>crypto.createHash('sha256').update(await fs.readFile(file)).digest('hex');
 const upperAnchors={...sourceTarget.anchors.upper,screenLeft:grokStandardGripAnchors};
 records[0]={...records[0],nativeBorrowing:'The native1023350 left presenting arm and full parcel were inspected for scale/skin language, but are replaced in the standard pose by one complete authored shoulder-elbow-forearm and wrist-rooted closed gripping palm with four curled fingers and thumb. It is NOT a source-faithful native palm or recovered hidden skin.',r13PalmRepair:'GK-R12-01: standard palm root widened into a tapered hand block and opposed thumb. Anatomical wrist33,94, rod contact28,94, accepted sleeve, entire arm, shoulder, neck and other anatomy unchanged. Same-edition block/puppet used as construction reference, not transplanted geometry.',poseRepair:'R38 shoulder-only repair: bare arm begins at actual436 cap55,54.9 and follows its outward tangent, replacing the low55,57 start. Complete436 neck and cap retained. Elbow49,90.5, wrist33,94, closed grip28,94, all distal arm paint and the accepted sleeve sewing boundary remain unchanged.'};
 records[1]={...records[1],nativeBorrowing:'The native right arm and proximal hand parcel follow the same slight lift as the authored distal wrist, fingers and sleeve. The hand keeps its measured x105.5 parcel join in source coordinates.',wrist:applyMatrix([109,113.5],skirtArmLift),pinchContact:applyMatrix([120.5,115.3],skirtArmLift),nativeWristClip:rightPinch.nativeWristClip};
 const positionedLower={...lowerAnchors,screenLeft:moveLegAnchors(lowerAnchors.screenLeft,nearLeg.matrix),screenRight:moveLegAnchors(lowerAnchors.screenRight,farLeg.matrix)};
 const skirtSide={elbow:applyMatrix(upperAnchors.screenRight.elbow.point,skirtArmLift),wrist:records[1].wrist};
 return {parts,hands:{backs:leftGrip.backs+rightB,front:leftGrip.front+rightF,full:left+right},skirtSide,pelvis:applyMatrix([72,112],pelvisTurn),lower:positionedLower,bootPlacements:{left:nearLeg.svg,right:farLeg.svg},sleeves:{upper:upperAnchors,arms:{...armSources,screenLeft:grokStandardGripArm({sewingPattern:true})},transforms:grokWholeArmTransforms},provenance:[
  {part:'short-neck/rib-cage',source:'1000016-436',sourceSha256:await hash(path.join(root,'../../qq-show-fashion/fashion/raw/1000016-436.swf')),nativeBorrowing:'Actual original contours and local gradients, actual default study bra retained.'},
  {part:'abdomen/pelvis/legs/feet',r15NearKnee:'R14-GROK-03 / FB2 and FB4: actual1000503-406 placed paths1/2 locally replace the medial near-knee polygon with a continuous condylar turn, short rounded reflected plane and tapered under-knee shadow. Same-edition block/puppet knee ball and native1/8/9 knee-to-calf transitions were inspected. Near hip, thigh above143.75, calf below160.75, ankle, foot, rear leg and all other anatomy preserved. Newly authored geometry; not unedited native paint.',source:'1000503-406',sourceSha256:await hash(path.join(root,'ai-workspace/workspace/research/native-recovered/raw/1000503-406.swf')),transforms:{pelvis:pelvisTurn,front:nearLeg.svg,rear:farLeg.svg},nativeBorrowing:'The source pelvis turns at the fixed waist join. Each leg shifts at its hip and rotates with its own boot; the far knee turns inward. Occluded hip centers remain construction estimates.',r14RearAnkle:'GK-R13-03: source placed paths24/25/36 edited only for rear ankle. Continuous cubic instep, rounded inner ankle volume and short tapered tendon replace the angular turn/thick hook. Same source matrix, knee/calf, heel/toe endpoints, hip and boot placements. Original unedited lowerBack remains in the pelvis clip. New contour travels through the standard stocking mask; all compatibility bodies stay frozen.'},
  ...records,
  {part:'right shoulder negative space',change:'Removed the entire extra R13 rectangular448 shoulder socket. Historical R13 shoulder-socket removal retained; current right distal palm is explicitly the authored standard pinch, while1023350 right arm/elbow and436 thorax curves/paint remain. The socket lower edge no longer forms a horizontal skin step in the axillary negative space.',evidence:'revision-4/shoulder-study-12x.png (comparison only, no art score)'},
 ]};
}

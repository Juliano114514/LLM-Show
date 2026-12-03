// Stage-space pose interfaces, not anatomy measurements or art scores.
// All side names refer to the viewer's left/right on the 140 x 226 stage.
export const COMPATIBILITY_CONTRACT_VERSION='fashion-pose-compatibility-v1';
export const CANVAS=[140,226];
export const ANATOMY_KEYS=['rear-leg','front-leg','torso','neck','left-arm','right-arm','hands'];
export const HAND_REGIONS={
  'pose-0':{screenLeft:[46,105,21,29],screenRight:[82,55,25,24]},
  'pose-1':{screenLeft:[11,60,25,20],screenRight:[104,98,27,26]},
  'pose-2':{screenLeft:[48,94,13,14],screenRight:[84,115,21,18]},
  'pose-3':{screenLeft:[37,105,19,33],screenRight:[75,43,27,30]},
  'pose-4':{screenLeft:[40,125,13,18],screenRight:[82,94,12,16]},
};
export const HAND_CLIPS={
  'pose-0':{screenLeft:'M46 105H67V134H46Z',screenRight:'M82 55H107V79H93V70L89.5 68L86.8 67L85.6 66L85.6 64L85.25 62L85 61L82 60Z'},
  'pose-1':{screenLeft:'M11 60H36V80H11Z',screenRight:'M104 98H131V124H104Z'},
  'pose-2':{screenLeft:'M48 94H61V108H48Z',screenRight:'M84 115H105V133H84Z'},
  'pose-3':{screenLeft:'M37 105H56V121H48V138H37Z',screenRight:'M75 43H102V73H87.7L88 69L86.8 67L85.5 65L84.3 63L81.4 61L79.35 60L78.1 59L77.35 58L76.35 57L75 56Z'},
  'pose-4':{screenLeft:'M40 125H53V143H40Z',screenRight:'M82 94H94V110H82Z'},
};
const point=(xy,status='manual-visible',uncertaintyPx=1.5)=>({point:xy,status,uncertaintyPx});
const arm=(shoulder,elbow,wrist,palm,attachment,extra={})=>({shoulder:point(shoulder),elbow:point(elbow),anatomicalWrist:point(wrist),palmDirectionPoint:point(palm),handAttachment:point(attachment,'manual-clip-interface',1),...extra});
export const UPPER_FAMILIES={
  'pose-0':{sourceIds:['1000016-436','1000017-448'],description:'Default female arms: screen-left lowered, screen-right bent upward.',
    screenLeft:arm([55.5,57],[44,91],[54.5,117],[57,123],[51.8,105]),
    screenRight:arm([81.5,62],[101.5,96.5],[98,70],[94,64],[98.4,79])},
  'pose-1':{sourceIds:['1023350-421'],description:'Open/presenting hands. The original hand includes a forearm stub.',
    screenLeft:arm([55,58],[49,92],[28,73],[21,70],[36,77]),
    screenRight:arm([82,61],[91,96],[109,113.5],[117,115],[104,113.5])},
  'pose-2':{sourceIds:['1023351-421'],description:'Fitted black outfit; the screen-left palm is mostly occluded, not a complete native hand reference.',
    screenLeft:arm([54,60],[46,91],[51,104],[52,106],[48,100],{palmVisibility:'occluded; direction is a design estimate',palmDirectionPoint:point([52,106],'occluded-estimate',3)}),
    screenRight:arm([82,61],[85.5,95],[90,120],[91,126],[89,115])},
  'pose-3':{sourceIds:['1023352-421'],description:'Raised hand and lowered opposite arm. The torso blank is transparent, not a pale dress.',
    screenLeft:arm([55.5,57],[48,92],[42,128],[40.5,132],[45.8,105]),
    screenRight:arm([82.5,61],[87,92],[92.5,67],[85,60],[91.7,73])},
  'pose-4':{sourceIds:['1031454-442'],description:'Casual blouse, low screen-left hand and hand at the screen-right waist. Covered upper-arm joints are estimates.',
    screenLeft:arm([54,60],[49,106],[45.5,133],[45.5,138],[46.2,125],{shoulder:point([54,60],'occluded-estimate',3),elbow:point([49,106],'partly-occluded-estimate',2)}),
    screenRight:arm([83,60],[109,80],[92,99],[88,105],[94,97],{shoulder:point([83,60],'occluded-estimate',3)})},
};

// These are visual landmarks, not inferred hidden bone chains. The two lower
// crossed poses intentionally do not claim a hidden anatomical left/right rig.
const leg=(hip,knee,ankle,heel,toe)=>({hip:point(hip,'underwear-occluded-estimate',3),knee:point(knee,'manual-visible',2),ankle:point(ankle,'manual-visible',2),heel:point(heel),toe:point(toe)});
export const LOWER_FAMILIES={
  0:{sourceId:'1000018-406',screenLeft:leg([60,113],[46,150],[28.8,199],[26,215],[32,219]),screenRight:leg([82,113],[82,151],[77,201],[77,214],[89,218])},
  1:{sourceId:'1000501-406',screenLeft:leg([61,113],[52,159],[40.3,201],[37,216],[45,219]),screenRight:leg([82,113],[80,153],[77,201],[76,214],[89,218])},
  2:{sourceId:'1000502-406',screenLeft:leg([60,113],[65,151],[52.6,199],[49,214],[56,217]),screenRight:leg([80,113],[72,151],[62.4,199],[60,211],[78,217])},
  3:{sourceId:'1000503-406',screenLeft:leg([61,113],[63,151],[53.2,201],[50,215],[57,219]),screenRight:leg([80,113],[78,151],[71.6,201],[70,212],[87,218])},
  4:{sourceId:'1000504-406',screenLeft:leg([61,113],[63,152],[41.9,199],[39,216],[47,219]),screenRight:leg([80,113],[80,152],[75.5,201],[74,214],[89,219])},
  5:{sourceId:'1000505-406',crossedLimbIdentityUncertain:true,screenLeft:leg([61,116],[80,140],[56.4,195],[53,202],[60,205]),screenRight:leg([79,115],[64,151],[66.3,201],[64,214],[80,218])},
  6:{sourceId:'1000506-406',crossedLimbIdentityUncertain:true,screenLeft:leg([80,115],[62,150],[49.4,198],[47,208],[63,215]),screenRight:leg([61,115],[62,150],[73,201],[72,213],[90,217])},
};
export const DEFAULT_TRUNK={neckTop:point([70,50.5],'native-coordinate-reference',.5),waist:point([69.7,87.5],'profile-reference',.5),pelvis:point([71.75,111],'underwear-occluded-estimate',2),screenLeftHip:point([60,112],'underwear-occluded-estimate',3),screenRightHip:point([82,112],'underwear-occluded-estimate',3)};

export function familyMapForBody(body){
  if(body.partFamilyMap)return {...body.partFamilyMap};
  if(body.familyId?.startsWith('foot-'))return {'rear-leg':body.familyId,'front-leg':body.familyId,torso:body.familyId,neck:'pose-0','left-arm':'pose-0','right-arm':'pose-0',hands:'pose-0'};
  return Object.fromEntries(ANATOMY_KEYS.map(key=>[key,body.familyId||'pose-0']));
}
export function findFamilyPart(catalog,key,family){
  const slot=catalog.slots.find(slot=>slot.id==='body.'+key);
  return slot?.native.find(candidate=>candidate.familyId===family||candidate.familyIds?.includes(family))||null;
}
export function createPoseContracts(catalog,{attachmentMeasurements={}}={}){
  const bodies=catalog.slots.find(slot=>slot.id==='body')?.native||[];
  const poses={};
  for(const body of bodies){
    const families=familyMapForBody(body),leftFamily=families['left-arm'],rightFamily=families['right-arm'];
    const clone=value=>JSON.parse(JSON.stringify(value));
    const left=clone(UPPER_FAMILIES[leftFamily]?.screenLeft),right=clone(UPPER_FAMILIES[rightFamily]?.screenRight);
    for(const [side,family,anchors] of [['screenLeft',leftFamily,left],['screenRight',rightFamily,right]]){
      const measurement=attachmentMeasurements[family]?.[side];
      if(measurement?.point)anchors.handAttachment={...measurement,status:'measured-clip-interface'};
      anchors.familyId=family;anchors.handRegion=HAND_REGIONS[family]?.[side];
      anchors.semanticClip=HAND_CLIPS[family]?.[side];
      anchors.nativeParcelSrc=`native/${family}/${side==='screenLeft'?'screen-left':'screen-right'}-hand.svg`;
      anchors.nativeStubSrc=`native/${family}/${side==='screenLeft'?'screen-left':'screen-right'}-forearm-stub.svg`;
    }
    poses[body.id]={id:body.id,label:body.label,targetGeometryHash:body.geometryHash,targetSvgSha256:body.svgSha256,nativeBodySrc:body.src,nativeSourceIds:body.sources,nativeSourceRefs:body.sourceRefs,footType:body.footType??0,families,parts:Object.fromEntries(ANATOMY_KEYS.map(key=>{const item=findFamilyPart(catalog,key,families[key]);return [key,item?{candidateId:item.id,src:item.src,geometryHash:item.geometryHash,sourceIds:item.sources,sourceHashes:item.sourceHashes,sourceRefs:item.sourceRefs,sourceGeometryIds:item.sourceGeometryIds,familyId:families[key],coverage:item.coverage}:null];})),anchors:{upper:{screenLeft:left,screenRight:right},trunk:clone(DEFAULT_TRUNK),lower:clone(LOWER_FAMILIES[body.footType??0])},binding:{footType:body.footType??0,shoeOffsets:body.shoeOffsets,physicalLayerMap:{right:415,left:418},rotationOrigin:[0,0],svgTransformOrder:'translate(dx dy) rotate(degrees 0 0)',sideConvention:'Official physical right=415 is the default screen-right foot; physical left=418 is the default screen-left foot. These labels are retained through crossed poses and are not inferred anatomical limb identities.',verification:'Parent compared original 415/418 SVG overlays for official foot poses 1,5,6; this does not claim Flash runtime validation.'},limitations:['Anatomical landmarks are human visual annotations unless explicitly tagged measured/profile-reference.','Occluded hips and covered upper arms are estimates; crossed pose limb identity is not a recovered rig.','Native hand parcels include distal forearm stubs. Match the parcel attachment or preserve/draw the stub; moving only a palm to the anatomical wrist can leave a gap.','Pose compatibility is not a score. Every actual variant must be independently reviewed at integration98/identity90.']};
  }
  return {contractVersion:COMPATIBILITY_CONTRACT_VERSION,canvas:CANVAS,nativeHash:catalog.nativeHash,coordinateConvention:'Viewer/screen left and right. Native 140x226 stage coordinates, not CSS pixels.',anchorMethod:'Human annotation of original raw-frame and exported component grids. Clip-interface measurements may replace manual attachment points; never reinterpret every number as an automatic anatomical measurement.',poses};
}

export function rigidTransformFromAnchors({sourceJoint,sourceDirectionPoint,targetJoint,targetDirectionPoint}){
  for(const p of [sourceJoint,sourceDirectionPoint,targetJoint,targetDirectionPoint])if(!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))throw new TypeError('Each anchor must be a finite [x,y] point');
  const sx=sourceDirectionPoint[0]-sourceJoint[0],sy=sourceDirectionPoint[1]-sourceJoint[1],tx=targetDirectionPoint[0]-targetJoint[0],ty=targetDirectionPoint[1]-targetJoint[1];
  const sourceAxisLength=Math.hypot(sx,sy),targetAxisLength=Math.hypot(tx,ty);
  if(sourceAxisLength<1e-8||targetAxisLength<1e-8)throw new RangeError('The direction axis must have nonzero length');
  const radians=Math.atan2(sx*ty-sy*tx,sx*tx+sy*ty),a=Math.cos(radians),b=Math.sin(radians),c=-b,d=a;
  const x=targetJoint[0]-a*sourceJoint[0]-c*sourceJoint[1],y=targetJoint[1]-b*sourceJoint[0]-d*sourceJoint[1];
  const matrix=[a,b,c,d,x,y].map(v=>Math.abs(v)<1e-12?0:v);
  return {matrix,svgTransform:svgMatrix(matrix),rotationDegrees:radians*180/Math.PI,scale:1,sourceAxisLength,targetAxisLength,axisLengthDifference:targetAxisLength-sourceAxisLength,note:'Rigid rotation/translation only. Joint and direction align; differing axis lengths are not silently scaled. Inspect the attachment silhouette, stub and shading separately.'};
}
export function applyMatrix(point,matrix){const [a,b,c,d,x,y]=matrix;return [a*point[0]+c*point[1]+x,b*point[0]+d*point[1]+y];}
export function svgMatrix(matrix){return `matrix(${matrix.map(v=>Number(v.toFixed(8))).join(' ')})`;}

export function validateCompatibilityManifest(manifest,contracts){
  const errors=[];
  if(manifest?.contractVersion!==COMPATIBILITY_CONTRACT_VERSION)errors.push('Unsupported compatibility contractVersion');
  for(const [id,variant] of Object.entries(manifest?.poses||{})){
    const target=contracts.poses[id];
    if(!target){errors.push(id+': unknown native target');continue;}
    if(variant.targetGeometryHash!==target.targetGeometryHash)errors.push(id+': stale native target geometry');
    const paths=[...Object.values(variant.layers||{}),...Object.values(variant.anatomy||{})];
    if(!paths.length)errors.push(id+': no compatible component files');
    for(const file of paths)if(typeof file!=='string'||!file.endsWith('.svg')||/^(?:[a-z]+:|\/|\\)/i.test(file)||file.split(/[\\/]/).includes('..'))errors.push(id+': component path must be a local SVG relative to the compatibility manifest');
    if(!Array.isArray(variant.provenance)||!variant.provenance.length)errors.push(id+': provenance is required');
    if(variant.binding?.footType!==undefined&&variant.binding.footType!==target.footType)errors.push(id+': footType does not match the native target');
  }
  return {valid:errors.length===0,errors,note:'Structural/provenance check only; not an art, pose or score approval.'};
}

import {qwenStandardGrip,qwenBagGrip} from './qwen-standard-grip.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import {namespace,strip} from '../../fashion-character.mjs';
import {path as p,line as l,clip} from '../../fashion-brushwork.mjs';

const rotate=(p,deg,c)=>{const a=deg*Math.PI/180,x=p[0]-c[0],y=p[1]-c[1];return [c[0]+x*Math.cos(a)-y*Math.sin(a),c[1]+x*Math.sin(a)+y*Math.cos(a)];};
const val=a=>a.point||a;
export function qwenGlovePaint(inner){return inner.replace(/#[a-f\d]{6}/gi,hex=>{const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),v=(c[0]*.25+c[1]*.5+c[2]*.25)/255,t=Math.max(0,Math.min(1,(v-.33)/.67)),a=[141,154,184],b=[255,252,255];return '#'+a.map((n,i)=>Math.round(n+(b[i]-n)*t).toString(16).padStart(2,'0')).join('');});}

// Whole visible arm, forearm stub and palm move together. No scale or path
// deformation: this preserves native wrist/palm paint instead of drawing tubes.
export async function qwenNativeStandardArms(repo){
 const root=path.join(repo,'LLM-show-fashion'),cr=path.join(root,'ai-workspace/workspace/pose-contracts'),pub=path.join(root,'ai-workspace/runtime');
 const c=JSON.parse(await fs.readFile(path.join(cr,'contracts.json'),'utf8'));
 const specs=[
  {key:'left-arm',target:'native-body-8',side:'screenLeft',tf:'translate(0 -0.5) rotate(-8 55 58)',point:p=>{const a=rotate(p,-8,[55,58]);return [a[0],a[1]-.5];}},
  {key:'right-arm',target:'native-body-9',side:'screenLeft',tf:'rotate(-11 81.5 61) translate(137 4) scale(-1 1)',point:p=>rotate([137-p[0],p[1]+4],-11,[81.5,61])}
 ];
 const arms={},hands=[],gloves=[],upper={},provenance=[];
 for(const spec of specs){
  const t=c.poses[spec.target],a=t.anchors.upper[spec.side],part=t.parts['left-arm'];
  const ar=strip(await fs.readFile(path.join(pub,part.src.replace(/^\//,'')),'utf8')),ha=strip(await fs.readFile(path.join(cr,a.nativeParcelSrc),'utf8'));
  const posed=(s,suffix)=>`<g data-component="qwen-native-standard-${spec.key}-${suffix}" transform="${spec.tf}">${namespace(s,'qw-standard-'+spec.key+'-'+suffix)}</g>`;
  arms[spec.key]=posed(ar,'arm');hands.push(posed(ha,'hand'));gloves.push(posed(qwenGlovePaint(ha),'glove'));
  const dest=spec.key==='left-arm'?'screenLeft':'screenRight';upper[dest]=Object.fromEntries(['shoulder','elbow','handAttachment','anatomicalWrist','palmDirectionPoint'].map(k=>[k,spec.point(val(a[k]))]));
  provenance.push({part:spec.key+'/hand',source:part.sourceRefs,sourceGeometryIds:part.sourceGeometryIds,sourceGeometryHash:part.geometryHash,handSource:a.nativeParcelSrc,transform:spec.tf,note:'Verified full native visible arm, local skin curves/paint and complete repaired palm/stub rigidly moved as one. Right uses reflection. No scale, no whole-figure trace, no path deformation. These are standard character limbs, not target-compatibility body100.'});
 }
 // In the portrait and body studies the forearm opens outward from the elbow.
 // Rotate the continuous forearm, palm and fingers together about that elbow.
 const raised=c.poses['native-body-1'],anchor=raised.anchors.upper.screenRight;
 const grip=qwenStandardGrip(),forearm=grip.forearm;
 const upperArm=`<defs><radialGradient id="qw-fan-deltoid" gradientUnits="userSpaceOnUse" cx="54" cy="64.6" r="10.6"><stop stop-color="#fff3e8"/><stop offset=".63" stop-color="#ffecd9"/><stop offset="1" stop-color="#fbd8bc"/></radialGradient><radialGradient id="qw-fan-elbow-turn" gradientUnits="userSpaceOnUse" cx="43" cy="105.4" r="6.6"><stop stop-color="#ffdfc2"/><stop offset=".64" stop-color="#ffecd9"/><stop offset="1" stop-color="#ffecd9" stop-opacity="0"/></radialGradient></defs>`+
  p('M55 54.9C51.5 55.5 48.7 59.4 48.6 65.8C48.3 73.8 46.8 79.2 44.9 85.6C43.9 89.5 41.8 94.1 40.7 99.4C39.7 104.2 39.8 108.7 42 111.2C43.9 113.6 46.5 112.1 47.4 109.2C48.5 105.3 47.6 100.9 48.7 96.6C49.8 92.4 52.4 86.3 53.7 80.7C55.2 74.4 58.3 66.9 58.6 63.4C58.7 59.6 57.3 56.1 55 54.9Z','url(#qw-fan-deltoid)','#fba784',.73)+
  p('M49.9 62.8C48.6 71 48.4 77.4 46.1 84.4C44.6 89.5 42.2 95.6 41.5 101.4C40.8 105.3 41.2 109.5 43 110.8C44 111.5 45.1 110.4 45.9 108.9C44.1 107.4 44.1 104.8 44.5 101.6C45.5 95 48 89.9 49.1 84C50.9 75.4 51.2 70 52.2 64.1Z','#fedcbc')+
  p('M55.1 59.6C52.9 61.2 52.6 64.5 52.4 69.1C52.3 74.8 50.3 81.4 48.9 87.7C51.7 82.3 53.6 74.9 55.1 70.6C56.7 66.1 57 61.8 55.1 59.6Z','#fff2e4')+
  p('M40.8 100.8C40 104.9 40.3 108.3 42.1 110.2C44.6 112.5 46.6 109.9 46.9 106.8C47.2 103.9 46.7 101.5 46.9 98.6C45 102.6 43.6 103.9 40.8 100.8Z','url(#qw-fan-elbow-turn)')+
  p('M45 101.6C46.1 100.5 46.7 98.4 46.6 96.3C47.4 98.6 47.2 101.5 45.9 102.9Z','#f8c9aa','none',0,'opacity=".7"')+
  l('M42.2 108C43.2 109.2 44.6 109.1 45.7 107.8','#efba9c',.17);
 const fanShoulder=[55,54.9],fanAngle=5,fanElbow=[41.5,108.5],forearmAngle=-27;
 const fanArm=markup=>`<g transform="rotate(${fanAngle} ${fanShoulder.join(' ')})">${markup}</g>`;
 const turnForearm=markup=>`<g transform="rotate(${forearmAngle} ${fanElbow.join(' ')})">${markup}</g>`;
 arms['left-arm']=fanArm(`<g data-component="qwen-redrawn-fan-upperarm-and-native-forearm">${upperArm+turnForearm(forearm)}</g>`);
 hands[0]=fanArm(turnForearm(grip.bare));
 const glove=qwenGlovePaint(grip.bare),frontRegion=grip.frontRegion,mask='qw-fan-back-palm-mask';
 gloves[0]=`<defs><mask id="${mask}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><path fill="white" d="M0 0H140V226H0Z"/><path fill="black" d="${frontRegion}"/></mask></defs><g mask="url(#${mask})">${namespace(glove,'qw-continuous-glove-back')}</g>`;
 gloves[0]=fanArm(turnForearm(gloves[0]));
 const frontFingers=fanArm(turnForearm(clip('qw-fan-curled-front-fingers',frontRegion,namespace(glove,'qw-continuous-glove-front'))));
 const distalAnchors={handAttachment:[45.2,86],anatomicalWrist:[45,82],palmDirectionPoint:[49,76],gripPoint:[49.3,76.8]};
 upper.screenLeft={shoulder:fanShoulder,elbow:rotate(fanElbow,fanAngle,fanShoulder),...Object.fromEntries(Object.entries(distalAnchors).map(([name,point])=>[name,rotate(rotate(point,forearmAngle,fanElbow),fanAngle,fanShoulder)]))};
 provenance[0]={part:'standard left fan arm / wrist / curled palm',classification:'dedicated standard-only derived continuous contour and flesh planes',styleReferences:raised.parts['right-arm'].sourceRefs,handReference:anchor.nativeParcelSrc,localContour:grip.outline,interfaceY:grip.interfaceY,forearmRotation:{angle:forearmAngle,center:fanElbow},note:'R31 native mirrored distal assembly is retired at the STANDARD end: one newly authored curved outer contour spans unequal curled fingers, tapered palm/wrist and forearm. Identical skin paint is partitioned by complementary body/hand clips at y86 without a stroked seam; glove and front fingers use this same actual shape. The complete distal contour turns 27 degrees outward about the fixed elbow to open the fan forearm angle. Rendered hand, wrist clip and registered fan grip use the same transform. Native target hands retain their own poses.'};
 provenance[0].round6ShoulderDelta={sourceRound:38,scope:'standard left-arm outer contour at shoulder only',oldRoot:[54.8,57.1],newRoot:[55,54.9],reason:'Continue the authored deltoid into the unchanged436 shoulder endpoint at55,54.9; original436 paint, distal contour, elbow, wrist/palm geometry and all anchors remain unchanged. This intentionally changes standard left-arm/body and may change the serialized standard top arm-coverage mask. Target compatibility anatomy is separate and unchanged.'};
 hands[1]=qwenBagGrip(hands[1]);
 gloves[1]=qwenGlovePaint(hands[1]);
 upper.screenRight.anatomicalWrist=[99.85,119];
 upper.screenRight.palmDirectionPoint=[107.1,130.7];
 upper.screenRight.gripPoint=[105.99,129.32];
 provenance[1].note='R54 retains the rotated native shoulder, elbow and proximal forearm. Below the original forearm blend the palm turns toward the hanging chain, with the extended index and curled thumb shaping its grip.';
 return {arms,hands:hands.join(''),gloves:gloves.join(''),frontFingers,upper,provenance};
}

export function qwenAnatomy({nativeNeck,nativeTrunk,nativeRear,nativeFront,nativeHands,nativeLeftArm,nativeRightArm}){
 const parts={'rear-leg':nativeRear,'front-leg':nativeFront,torso:nativeTrunk,neck:nativeNeck,'left-arm':nativeLeftArm,'right-arm':nativeRightArm,hands:nativeHands};
 for(const [name,svg] of Object.entries(parts))if(typeof svg!=='string'||!svg.includes('<'))throw new Error('Missing verified Qwen native component: '+name);
 return parts;
}

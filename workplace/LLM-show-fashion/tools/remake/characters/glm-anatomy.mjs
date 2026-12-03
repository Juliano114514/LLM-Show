import {GLM_BOOK_FOREARM_ANGLE,GLM_BOOK_FOREARM_PIVOT,glmBookForearmSkin,glmRaisedBookGrip,glmReconnectBookShoulder} from './glm-r3-anatomy.mjs';
import {glmChinHand,glmBookGrip} from './glm-r2-gesture.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {namespace,strip} from '../../fashion-character.mjs';
import {clip} from '../../fashion-brushwork.mjs';
const tag=(id,s,tf='')=>`<g data-component="glm-anatomy-${id}"${tf?` transform="${tf}"`:''}>${s}</g>`;
export const GLM_CHIN_TRANSFORM='translate(7.2 -3.6) rotate(12 54.5 61) translate(137 0) scale(-1 1)';
export const GLM_BOOK_TRANSFORM='translate(-1.625 -1.5) rotate(-35 82 61) translate(27 3)';
const rotate=(v,deg,c)=>{const a=deg*Math.PI/180,x=v[0]-c[0],y=v[1]-c[1];return [c[0]+x*Math.cos(a)-y*Math.sin(a),c[1]+x*Math.sin(a)+y*Math.cos(a)];};
const chinPoint=v=>{const r=rotate([137-v[0],v[1]],12,[54.5,61]);return [r[0]+7.2,r[1]-3.6];};
const bookPoint=v=>{const r=rotate([v[0]+27,v[1]+3],-35,[82,61]);return [r[0]-1.625,r[1]-1.5];};
export const glmSkinSources=[
 {source:'1023352-421 / pose-3 screen-right full visible arm + repaired full hand/stub',part:'left chin arm and hand',transformation:GLM_CHIN_TRANSFORM+'; the entire upper arm, original elbow, forearm and full hand use ONE rigid reflection/rotation/translation. No elbow cut, new elbow cap, skin bridge, scale or path warp. R2 moves this whole limb inward4px/down1px, R46 replaces the distal parcel with one curved wrist and palm joined at the measured forearm cut.'},
 {source:'1023350-421 / pose-1 screen-left full visible arm + repaired full hand/stub',part:'right cross-body book arm and hand',transformation:GLM_BOOK_TRANSFORM+'; the native arm supplies the upper-arm paint and stage registration. The shoulder root blends into the original cross-section around y77.2. The R58 authored elbow and forearm blend into that upper arm before turning inward into the book grip.'}
];
export async function glmNativeArms(repo){
 const root=path.join(repo,'LLM-show-fashion'),publicRoot=path.join(root,'ai-workspace/runtime'),contractRoot=path.join(root,'ai-workspace/workspace/pose-contracts');
 const bytes=await fs.readFile(path.join(contractRoot,'contracts.json')),contracts=JSON.parse(bytes),sourceAudit=[{source:'LLM-show-fashion/ai-workspace/workspace/pose-contracts/contracts.json',sha256:crypto.createHash('sha256').update(bytes).digest('hex')}];
 const read=async f=>{const b=await fs.readFile(f);sourceAudit.push({source:path.relative(repo,f).replaceAll('\\','/'),sha256:crypto.createHash('sha256').update(b).digest('hex')});return strip(b.toString('utf8'));};
 const specs=[{key:'left',target:'native-body-9',sourceKey:'right-arm',side:'screenRight',tf:GLM_CHIN_TRANSFORM,point:chinPoint},{key:'right',target:'native-body-8',sourceKey:'left-arm',side:'screenLeft',tf:GLM_BOOK_TRANSFORM,point:bookPoint}];
 const standardPosition=contracts.poses['native-body-3'];
 const result={sourceAudit,upper:{},sourceArms:{},sourceHands:{},standardShoeOffsets:standardPosition.binding.shoeOffsets,standardLower:standardPosition.anchors.lower,provenance:[]};
 for(const spec of specs){
  const t=contracts.poses[spec.target],part=t.parts[spec.sourceKey],a=t.anchors.upper[spec.side];
  const ar=await read(path.join(publicRoot,part.src.replace(/^\//,''))),ha=await read(path.join(contractRoot,a.nativeParcelSrc));
  const posed=(s,id)=>tag('whole-native-'+spec.key+'-'+id,namespace(s,'glm-whole-'+spec.key+'-'+id),spec.tf);
  const arm=spec.key==='right'?clip('glm-native-book-shoulder-root-only','M9 56H56V65L60 74V97H9Z',ar):ar;
  const whole=posed(arm,'arm');
  result[spec.key]=spec.key==='right'?clip('glm-book-preserved-upper-arm','M0 0H140V78.5H0Z',glmReconnectBookShoulder(whole))+glmBookForearmSkin():whole;
  result.sourceArms[spec.key]=arm;result.sourceHands[spec.key]=ha;
  result.upper[spec.key]=Object.fromEntries(['shoulder','elbow','handAttachment','anatomicalWrist','palmDirectionPoint'].map(k=>[k,spec.point(a[k].point||a[k])]));
  if(spec.key==='left')result.chin=glmChinHand();
  else {
   const grip=glmBookGrip();
   result.book=glmRaisedBookGrip('glm-raised-book-hand',grip.whole);
   result.bookForeground=glmRaisedBookGrip('glm-raised-book-fingers',grip.visible);
   result.bookDressed=glmRaisedBookGrip('glm-raised-book-hand-at-cuff',clip('glm-book-hand-at-cuff','M59 84H76.6L77.36 96H59Z',grip.whole));
   result.upper.right.elbow=[90.3,85.1];
   for(const key of ['handAttachment','anatomicalWrist','palmDirectionPoint']){
    result.upper.right[key]=rotate(result.upper.right[key],GLM_BOOK_FOREARM_ANGLE,GLM_BOOK_FOREARM_PIVOT);
   }
  }
  result.provenance.push({part:spec.key+' arm/hand',sourceRefs:part.sourceRefs,sourceGeometryHash:part.geometryHash,sourceGeometryIds:part.sourceGeometryIds,handParcel:a.nativeParcelSrc,transform:spec.tf,scale:1,note:spec.key==='right'?'The native upper arm blends into the authored rounded elbow and forearm. Twelve native target hand parcels keep their own geometry.':'The source arm retains its original elbow. The authored wrist and palm overlap the forearm with a short colour fade.'});
 }
 result.provenance.push({part:'continuous book shoulder root',source:'1023350-421 same complete posed native arm',transformation:'The R3 shoulder root joins the measured original x83.2..91.1 cross-section at y77.2. The original upper-arm paint supplies the colour transition into the rounded R58 elbow, in both the mannequin and costume body.'});
 result.provenance.push({part:'standard chin hand and book grip',source:'glm-r2-gesture.mjs / glm-r3-anatomy.mjs',transformation:'The chin hand has a turning palm and a shaded wrist. The authored book forearm in R64 slopes upward from its wrist into the higher elbow. The hand parcel still turns 6 degrees about (92.6,90.5), bringing the thumb onto the cover and the two visible fingers under the board.'});
 result.all=result.chin+result.book;return result;
}
export function glmAnatomy({nativeNeck,nativeTrunk,nativeRear,nativeFront,arms}){
 // Both upper-arm roots sit behind the original torso. The identical right-arm foreground under the original torso silhouette is replayed by glmAssembleBody, without elbow geometry changes. This exact order
 // is also the real costume body and must be preserved in the naked study.
 return {'rear-leg':nativeRear,'front-leg':nativeFront,'left-arm':arms.left,'right-arm':arms.right,torso:nativeTrunk,neck:nativeNeck,hands:arms.all};
}

export function glmAssembleBody(parts){
 const body=Object.entries(parts).filter(([key])=>key!=='hands').map(([,svg])=>svg).join('');
 const mask='glm-original-torso-occlusion',zone='glm-native-cross-forearm-zone';
 const silhouette=namespace(parts.torso.replace(/#[a-f\d]{6}/gi,'#ffffff'),'glm-natural-occlusion-torso');
 const fore=namespace(parts['right-arm'],'glm-natural-foreground-same-arm');
 return body+tag('same-original-arm-foreground-occlusion',`<defs><mask id="${mask}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226">${silhouette}</mask><clipPath id="${zone}"><path d="M0 77H82.5L90 87H140V226H0Z" fill="white"/></clipPath></defs><g mask="url(#${mask})"><g clip-path="url(#${zone})">${fore}</g></g>`);
}

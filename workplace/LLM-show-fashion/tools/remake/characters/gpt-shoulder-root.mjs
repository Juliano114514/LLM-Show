import {path as p,line as l,group as g} from '../../fashion-brushwork.mjs';

// Standard-pose-only joining surface. The 436 neck tangent and the reflected
// 1023350 shoulder apex were compared at identical coordinates. No distal arm,
// elbow, wrist, palm, target-pose contract or lower-body geometry is altered.
const removed='M73.02 53.1C73.15 55.3 73.45 56.8 75.4 58.2L80.95 61.4L81.95 68.25L82.75 69.3L83.25 69.75C82.5 68.6 82.14 67.18 81.45 66.22C80.3 64.62 78.58 64.28 76.2 65.65C75.25 65.64 73.6 63.05 71.95 61.6L71.95 58.9L72.2 54.5Z';
export function gptNeckShoulderSource(upper){
 return '<defs><mask id="gpt-r5-original-shoulder-resection" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226">'+p('M0 0H140V226H0Z','white')+p(removed,'black')+'</mask></defs><g mask="url(#gpt-r5-original-shoulder-resection)">'+upper+'</g>';
}
export const gptPresentingRootSelector='M9 50H55.6C57.3 53.4 56.7 56.5 55.2 59.5C54.6 62 54.3 64.2 54.6 66.6L60 76V97H9Z';
export function gptShoulderRoot(){
 const outside='M73.03 53.1C73.18 55.35 73.52 56.9 75.25 57.95C77.17 58.57 79.32 58.01 81.32 58.83C84.56 60.17 86.49 62.69 86.93 65.31C87.1 66.37 87.12 67.51 87.08 68.6';
 const skin=outside+'C85.7 69.1 84.4 69.25 83.25 69.75C82.5 68.6 82.14 67.18 81.45 66.22C80.3 64.62 78.58 64.28 76.2 65.65C75.25 65.64 73.6 63.05 71.95 61.6L71.95 58.9L72.2 54.5Z';
 const defs='<defs><linearGradient id="gpt-r5-shoulder-skin" gradientUnits="userSpaceOnUse" x1="77" y1="60" x2="87" y2="65"><stop stop-color="#ffecd9"/><stop offset=".43" stop-color="#fff2e0"/><stop offset=".78" stop-color="#ffe3ca"/><stop offset="1" stop-color="#ffd1b1"/></linearGradient></defs>';
 return g('gpt-r5-continuous-native-tangent-shoulder-root',defs+
  p(skin,'url(#gpt-r5-shoulder-skin)')+
  p('M81.91 60.51C84.49 61.72 85.6 63.7 85.64 66.29C85.64 67.49 85.41 68.38 85.08 69.13L87.08 68.6C87.12 66.65 86.92 64.95 86.19 63.57C85.2 61.83 83.75 60.93 81.91 60.51Z','#f8be9c','none',0,'opacity=".76"')+
  p('M78.48 60.04C80.32 59.66 82.61 60.44 83.78 61.91C82.14 61.21 80.72 61.42 79.18 62.05C78.48 62.35 77.74 62.63 76.82 62.66C77.47 61.86 78.04 61.08 78.48 60.04Z','#fff6e7','none',0,'opacity=".86"')+
  p('M77.45 64.1C79.4 63.19 81.31 63.87 82.29 65.25C83.03 66.34 83.45 67.86 83.61 69.61L83.25 69.75C82.5 68.6 82.14 67.18 81.45 66.22C80.53 64.94 79.25 64.48 77.45 64.1Z','#f7c5a5')+
  // Open exterior alone: no proximal closing stroke across neck or arm.
  l(outside,'#fc8963',.74,'stroke-opacity=".59"')+
  // A clavicle fades into the rounded shoulder; the original 436 medial
  // clavicle remains on the torso instead of being cut by an arm rectangle.
  p('M72.3 60.15C73.4 59.45 74.4 59.44 75.8 59.85C77.15 60.25 78.55 60.6 80.3 60.52C78.65 61.18 76.85 61.04 75.15 60.52C73.9 60.1 73.05 60.06 72.3 60.42Z','#ffa475','none',0,'opacity=".69"'));
}

export const gptShoulderRootProvenance={region:{x:[71.9,87.6],y:[53.05,70]},sources:['1000016-436 neck/clavicle tangent','1023350-421 reflected shoulder apex/deltoid tangent'],nativeArmSelector:gptPresentingRootSelector,method:'Remove the exposed rectangular proximal crop, retain native full arm below the root, and build one continuous local neck/clavicle/deltoid surface between the measured source tangents. Open real exterior only; no internal closing ring. Standard only; native-target arm, body and hands are unchanged.'};

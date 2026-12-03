import {glmR11BookShoulder} from './glm-r11-surfaces.mjs';
import {path as p,line as l,group as g,clip} from '../../fashion-brushwork.mjs';

export const GLM_BOOK_FOREARM_PIVOT=[92.6,90.5];
export const GLM_BOOK_FOREARM_ANGLE=6;
const bookLift=`rotate(${GLM_BOOK_FOREARM_ANGLE} ${GLM_BOOK_FOREARM_PIVOT.join(' ')})`;

export const glmRaisedBookGrip=(id,markup)=>g(id,markup,bookLift);

export function glmBookForearmSkin(){
 const inner='M82.7 75.1C83.62 76.89 84.27 78.98 84.94 80.44C85.28 81.31 84.78 81.91 83.9 81.98C81.75 82.06 79.49 83.16 77.34 83.8';
 const outer='76.78 88.94C79.98 88.66 83.19 88.15 86.37 88.21C88.52 88.23 90.75 88.26 91.89 86.91C93.34 85.23 92.46 82.76 91.61 80.62C90.9 78.8 90.1 77.13 89.65 75.1';
 const outline=inner+'L'+outer+'Z';
 const paint=`<defs>
  <linearGradient id="glm-book-elbow-soft-join" gradientUnits="userSpaceOnUse" x1="84" y1="82" x2="91" y2="92">
   <stop stop-color="#ffefdc"/><stop offset=".56" stop-color="#ffecd9"/><stop offset="1" stop-color="#fbcbb2"/>
  </linearGradient>
  <linearGradient id="glm-book-elbow-upper-fade" gradientUnits="userSpaceOnUse" x1="0" y1="75.1" x2="0" y2="78.35">
   <stop stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="white"/>
  </linearGradient>
  <mask id="glm-book-elbow-upper-blend" maskUnits="userSpaceOnUse" x="75" y="74" width="20" height="20">
   <path d="M75 74H95V94H75Z" fill="url(#glm-book-elbow-upper-fade)"/>
  </mask>
 </defs>`;
 return g('glm-r64-book-elbow-upward-line',paint+'<g mask="url(#glm-book-elbow-upper-blend)">'+
  p(outline,'url(#glm-book-elbow-soft-join)')+
  p('M77.4 87.93C81.3 87.59 84.57 87.02 88.07 86.95C90.02 86.92 91.12 86.57 91.55 85.54C92.08 84.24 91.44 82.2 91.18 80.48C92.12 82.14 93.22 85.34 91.89 86.91C90.75 88.26 88.52 88.23 86.37 88.21C83.19 88.15 79.98 88.66 76.78 88.94Z','#fac4a8')+
  p('M78.48 84.77C81.04 84.08 83.25 83.22 85.38 83.01C86.81 82.87 87.17 82.13 87.04 81.27C88.58 82.46 88.07 83.74 86.93 84.15C85.11 84.96 81.89 84.29 78.48 84.77Z','#fff2e0')+
  l(inner,'#f4a982',.39)+l('M'+outer,'#f3a17f',.61)+'</g>');
}

export function glmReconnectBookShoulder(wholeNativeArm){
 // The original transformed elbow/forearm/hand remain unchanged. Only the
 // shoulder root is reconnected. At y77.2 the measured original arm spans
 // approximately x83.2..91.1; the new root meets that actual cross-section.
 const shape='M79.4 58.8C82.4 59.3 84.8 63.8 86.9 69.2C88.5 72.8 90 75.2 91.2 77.7L83.3 77.7C81.8 72.1 79.9 66.2 78.6 62.4Z';
 const distal=clip('glm-r3-retained-whole-arm-below-shoulder',shape+'M0 77.2H140V226H0Z',wholeNativeArm);
 const defs='<defs><linearGradient id="glm-r3-native-palette-shoulder" gradientUnits="userSpaceOnUse" x1="79" y1="66" x2="90.5" y2="72"><stop stop-color="#fff0dd"/><stop offset=".55" stop-color="#ffecd9"/><stop offset="1" stop-color="#fdcab5"/></linearGradient><linearGradient id="glm-r3-shoulder-paint-return" gradientUnits="userSpaceOnUse" x1="0" y1="68" x2="0" y2="78"><stop stop-color="white"/><stop offset=".35" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><mask id="glm-r3-shoulder-paint-blend" maskUnits="userSpaceOnUse" x="76" y="56" width="20" height="24"><rect x="76" y="56" width="20" height="24" fill="url(#glm-r3-shoulder-paint-return)"/></mask></defs>';
 const paint=p(shape,'url(#glm-r3-native-palette-shoulder)')+
  p('M80.5 60.3C83.4 62.8 84.7 67 86.5 71.6C87.6 74.4 88.3 76.5 88.6 77.7L90.7 77.7C88.6 73.4 87.2 69.8 85.4 65.7C83.9 62.5 82.3 61.1 80.5 60.3Z','#fdcab5')+
  p('M79.9 61.7C81.3 65.8 83.2 70 84.2 74.4L85.6 77.7L87.1 77.7C85.9 72.8 83.6 66.3 81.8 63.5Z','#fff1df')+
  l('M81.4 59.8C84.1 62.5 85.2 66.3 86.9 70.1C88.6 73.8 90 76.3 91.2 77.7','#ff966b',.7);
 const root=g('glm-r3-reconnected-shoulder-meat',defs+'<g mask="url(#glm-r3-shoulder-paint-blend)">'+paint+clip('glm-r11-deltoid-inside-original-root',shape,glmR11BookShoulder())+'</g>');
 return distal+root;
}

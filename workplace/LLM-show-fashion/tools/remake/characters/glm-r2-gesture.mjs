import {group as g, path as p, line as l} from '../../fashion-brushwork.mjs';

const skin='#ffecd9', light='#fff5e9', edge='#ca8e75';

export function glmChinHand(){
 const contour='M47.57 70.1C47.59 67.3 47.82 64.32 48.72 61.93C49.29 60.43 50.53 59.26 51.22 57.73C52.03 55.89 52.59 54.62 54.02 53.89C55.31 53.23 56.77 53.33 58.15 52.72C59.54 52.09 60.61 50.76 61.91 49.97C62.77 49.45 63.85 48.99 64.62 49.04C65.15 49.07 65.28 49.52 64.87 49.89C64.18 50.49 63.33 50.8 62.72 51.51C61.74 52.65 61.31 54.15 59.87 55.31C59.37 55.72 58.86 56.04 58.34 56.35C59.1 56.51 59.34 56.93 59.15 57.44C58.97 57.91 58.43 58.22 57.87 58.47C58.3 58.83 58.15 59.34 57.76 59.67C57.39 60.04 56.85 60.15 56.39 60.35C56.7 60.88 56.34 61.37 55.84 61.6C54.8 62.02 53.88 62.28 53.39 63.14C52.61 64.53 52.62 67.67 52.9 70.35Z';
 return g('glm-r47-chin-carpal-arch',`
  <defs>
   <linearGradient id="glm-chin-native-join" gradientUnits="userSpaceOnUse" x1="0" y1="64.9" x2="0" y2="70.3">
    <stop stop-color="white"/><stop offset=".38" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/>
   </linearGradient>
   <mask id="glm-chin-native-join-mask" maskUnits="userSpaceOnUse" x="46" y="48" width="21" height="24">
    <path d="M46 48H67V72H46Z" fill="url(#glm-chin-native-join)"/>
   </mask>
   <linearGradient id="glm-chin-carpal-shadow" gradientUnits="userSpaceOnUse" x1="52" y1="63" x2="54" y2="66">
    <stop stop-color="#f8c8af"/><stop offset="1" stop-color="#ffecd9"/>
   </linearGradient>
   <linearGradient id="glm-chin-natural-edge" gradientUnits="userSpaceOnUse" x1="0" y1="58" x2="0" y2="69">
    <stop stop-color="#d2967d"/><stop offset="1" stop-color="#ff986e"/>
   </linearGradient>
  </defs>
  <g mask="url(#glm-chin-native-join-mask)">`+
  p(contour,skin)+
  p('M47.57 70.1C47.59 67.3 47.82 64.32 48.72 61.93C49.29 60.43 50.53 59.26 51.22 57.73C50.72 60.19 49.69 61.18 49.44 63.68C49.24 65.73 49.4 67.46 49.01 70.18Z','url(#glm-chin-carpal-shadow)')+
  p('M53.04 61.13C53.76 59.46 54.81 58.27 56.62 57.7C55.21 58.87 54.24 61.3 53.82 62.9C53.21 64.52 52.63 66.55 52.9 70.35L51.77 70.29C51.52 66.71 51.74 63.72 53.04 61.13Z','#f7caaf','none',0,'opacity=".64"')+
  p('M49.3 64.2C49.88 61.43 50.81 59.76 52.45 58.3C52.1 60.07 50.9 61.55 50.84 63.05C50.82 64.02 51.31 64.58 51.37 65.75C50.53 65.69 49.87 65.11 49.3 64.2Z','#e6ae96','none',0,'opacity=".49"')+
  p('M51.39 60.5C52.28 58.79 52.56 56.53 54.09 55.55C55.41 54.67 56.76 54.79 57.88 54.33C56.52 55.55 54.08 56.04 53.28 57.76C52.7 59.07 52.41 59.84 51.39 60.5Z',light)+
  p('M52.08 58.34C52.94 56.15 54.9 54.51 57.18 54.03C58.83 53.69 60.09 52.44 61.22 51.56C60.28 53.45 58.89 54.72 57 55.15C54.93 55.6 53.6 57.02 52.08 58.34Z','#fff6eb','none',0,'opacity=".83"')+
  l('M47.57 70.1C47.59 67.3 47.82 64.32 48.72 61.93C49.29 60.43 50.53 59.26 51.22 57.73C52.03 55.89 52.59 54.62 54.02 53.89C55.31 53.23 56.77 53.33 58.15 52.72C59.54 52.09 60.61 50.76 61.91 49.97C62.77 49.45 63.85 48.99 64.62 49.04','url(#glm-chin-natural-edge)',.32)+
  l('M64.87 49.89C64.18 50.49 63.33 50.8 62.72 51.51C61.74 52.65 61.31 54.15 59.87 55.31C59.37 55.72 58.86 56.04 58.34 56.35C59.1 56.51 59.34 56.93 59.15 57.44C58.97 57.91 58.43 58.22 57.87 58.47C58.3 58.83 58.15 59.34 57.76 59.67C57.39 60.04 56.85 60.15 56.39 60.35C56.7 60.88 56.34 61.37 55.84 61.6C54.8 62.02 53.88 62.28 53.39 63.14C52.61 64.53 52.62 67.67 52.9 70.35','url(#glm-chin-natural-edge)',.27)+
  l('M58.27 56.38Q56.95 56.54 56.12 57.26M57.81 58.47Q56.62 58.63 55.98 59.29M56.35 60.35L55.55 60.64M51.11 62.6Q50.95 63.41 51.26 63.97',edge,.2)+
  l('M62.06 50.48Q63.12 49.66 64.18 49.56',light,.26)+'</g>');
}

export function glmBookGrip(){
 // R11: a thicker rounded palm heel and thumb pad; both wrist endpoints,
 // all three board-contact fingertips and the six-degree hand placement stay fixed.
 const upper='M81.35 85.98C78.18 85.38 76.5 85.48 74.48 85.61C72.75 85.7 71.76 86.43 70.22 87.04C68.62 87.68 67.33 87.87 65.71 88.64C64.11 89.39 63.18 90.74 62.92 92.22';
 const lower='C62.76 93.47 63.11 94.67 64.06 95.17C65.28 95.8 67.13 94.58 68.41 93.8C69.41 94.24 70.44 93.71 71.78 92.66C73.37 91.41 74.88 90.55 76.35 90.6C78.02 90.79 79.45 91.26 81.42 91.55';
 const palm=`<defs>
  <linearGradient id="glm-book-native-join" gradientUnits="userSpaceOnUse" x1="76.7" y1="0" x2="81.4" y2="0">
   <stop stop-color="white"/><stop offset=".24" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/>
  </linearGradient>
  <mask id="glm-book-native-join-mask" maskUnits="userSpaceOnUse" x="60" y="83" width="23" height="14">
   <path d="M60 83H83V97H60Z" fill="url(#glm-book-native-join)"/>
  </mask>
  <linearGradient id="glm-book-palmar-volume" gradientUnits="userSpaceOnUse" x1="70" y1="86.1" x2="70" y2="94.6">
   <stop stop-color="#fff0df"/><stop offset=".5" stop-color="#ffecd9"/><stop offset="1" stop-color="#fbd1b9"/>
  </linearGradient>
 </defs>
 <g mask="url(#glm-book-native-join-mask)">`+
 p(upper+lower+'Z','url(#glm-book-palmar-volume)')+
 p('M63.74 93.46C65.97 93.69 67.59 92.35 69.39 90.91C70.59 89.94 72.08 89.58 73.66 89.64C71.8 90.39 70.38 91.42 69.69 92.17C67.41 94.17 65.32 95.46 64.19 94.96Z','#ecba9f','none',0,'opacity=".6"')+
 p('M69.4 90.91C70.91 89.78 72.43 89.58 74.08 89.99C76.02 90.48 77.29 91.2 79.2 91.53C76.05 91.82 73.6 91.06 71.78 92.66C70.44 93.71 69.41 94.24 68.41 93.8Z','#e9b394','none',0,'opacity=".72"')+
 p('M70.7 88.2C73.12 87.05 76.56 87.1 78.6 88.45C76.15 88.02 74.68 88.9 74.58 90.23C73.5 90.13 71.79 89.78 70.7 88.2Z','#fff5e7')+
 l('M69.5 90.53C71 89.37 72.6 89.32 73.95 89.91M70.01 93.34Q71.12 92.96 72.09 92.09','#cb8e70',.2,'stroke-opacity=".7"')+
 p('M66.49 90.15C67.9 89.13 69.69 88.56 70.89 88.12C72.05 87.7 72.89 86.83 74.31 86.71C73.14 87.83 72.06 88.44 70.24 88.96C68.88 89.35 67.79 89.84 67.15 90.44Z',light)+
 l(upper,edge,.23)+l('M62.92 92.22'+lower,'#edaa89',.37)+'</g>';
 const felt=`<defs><linearGradient id="glm-book-finger-pads" gradientUnits="userSpaceOnUse" x1="63" y1="87" x2="64.5" y2="96">
  <stop stop-color="#fff3e6"/><stop offset=".46" stop-color="#ffecd9"/><stop offset="1" stop-color="#f7c9ae"/>
 </linearGradient></defs>`;
 const pad='url(#glm-book-finger-pads)';
 const thumb=p('M71.19 88.04C69.3 88.13 67.84 87.79 66.67 87.4C65.55 87.03 64.55 87.25 64.33 87.96C64.13 88.6 64.77 89.07 65.73 89.37C66.82 89.73 67.22 90.61 68.27 90.74C69.4 91.34 70.75 90.95 71.08 90.15C71.47 89.35 71.5 88.65 71.19 88.04Z',pad)+
  p('M68.39 88.44C69.36 88.19 70.38 88.34 70.61 88.99C70.89 89.61 70.16 90.08 69.38 90.02C68.68 89.88 68.68 89.1 68.39 88.44Z','#fff7e9')+
  p('M69.38 90.02C70.16 90.08 70.89 89.61 70.61 88.99C71.22 89.27 71.3 89.8 71.08 90.15C70.75 90.95 69.4 91.34 68.27 90.74Z','#e4ad90')+
  p('M64.39 88.36C64.72 88.93 65.39 88.97 66.07 89.17C66.98 89.44 67.37 90.08 68.15 90.12C68.84 90.16 69.57 89.94 70.12 89.7C69.64 90.35 68.95 90.8 68.27 90.74C67.22 90.61 66.82 89.73 65.73 89.37C64.99 89.1 64.5 88.78 64.39 88.36Z','#efbea3')+
  l('M64.33 87.96C64.13 88.6 64.77 89.07 65.73 89.37C66.82 89.73 67.22 90.61 68.27 90.74Q69.03 90.83 69.69 90.43',edge,.22)+
  l('M64.89 87.82Q65.56 87.56 66.38 87.91',light,.2);
 const firstFinger='M67.99 92.29C66.65 91.91 65.55 91.81 64.61 92.16C63.81 92.48 63.18 93.04 63.03 93.56C62.91 94 63.18 94.33 63.66 94.31C64.28 94.29 64.84 93.71 65.5 93.44C66.23 93.14 67.12 93.21 67.8 92.99';
 const secondFinger='M67.66 94.02C66.81 93.9 66 94.05 65.31 94.46C64.61 94.88 64.3 95.25 64.35 95.64C64.4 96.01 64.73 96.16 65.14 96.05C65.61 95.91 66.07 95.44 66.53 95.25C67.19 94.97 67.51 94.78 67.88 94.53';
 const tips=p(firstFinger+'Z',pad,edge,.19)+p(secondFinger+'Z',pad,edge,.18);
 const visible=g('glm-r58-grip-over-lower-board',felt+thumb+tips);
 return {whole:g('glm-r58-turned-book-palm',palm+visible),visible};
}

const path=(d,fill,stroke='none',w=.25)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const line=(d,color,w)=>path(d,'none',color,w);
const skin='#ffecd9',edge='#e99a78',shade='#f9c6a9',light='#fff4e7';

export const skirtGripRise=4.25;
export const skirtGripCloth='M22.05 117.17C22.22 116.53 22.83 116.11 23.44 116.23C24.13 116.44 24.9 117.32 25.1 118.3C25.31 119.34 26.28 120.15 27.48 120.94L25.32 124.26C24.91 121.51 23.88 119.31 22.05 117.17Z';

export function skirtPinch(wrapped=false){
 // The wrist endpoints come from the native forearm at source y=71.4.
 // The index turns under the cloth at (22,117); the thumb meets its upper edge.
 const hand='M28.82 106.46C28.05 106.98 27.34 107.89 26.46 108.65C24.99 109.88 23.77 110.36 22.61 111.72C21.68 112.83 20.81 114.34 20.33 115.52C19.98 116.35 20 117.05 20.38 117.58C20.72 118.04 21.28 118.03 21.64 117.63L22.99 115.89C22.51 117.03 21.82 118.02 21.93 118.59C22.02 119.13 22.42 119.46 22.93 119.32C23.41 119.16 23.71 118.76 24.04 118.23L25.09 116.89C24.96 117.58 24.82 118.21 25.23 118.49C25.72 118.83 26.19 118.38 26.62 117.84L28.19 115.83C28.95 114.79 29.17 113.24 29.72 112.17C29.98 111.66 30.27 111.23 30.58 110.82Z';
 const thumb='M27.86 110.72C27.22 111.11 26.51 111.44 25.71 111.92C24.97 112.36 24.43 112.95 24.16 113.72C23.87 114.63 23.62 115.28 23.01 116.01C22.77 116.32 22.57 116.64 22.64 116.98C22.73 117.45 23.07 117.68 23.44 117.56C24.08 117.34 24.66 116.63 25.01 116.14L26.14 114.43C26.85 114.31 27.61 113.96 28.23 113.36';
 const palm=path(hand,skin)+line(hand.slice(0,-1),edge,.48)+path('M29.8 110.76C28.55 110.94 27.51 111.82 26.86 112.66C26.09 113.79 25.74 115.26 24.83 116.74C25.96 116.28 27.63 115.28 28.49 113.68Z',shade);
 const nearThumb=path(thumb,'#ffdebe')+line(thumb,edge,.31)+line('M23.05 116.88Q23.32 117.05 23.57 116.95','#fff1d9',.18);
 const detail=line('M22.99 115.89Q23.48 114.88 24.08 114.39M25.1 116.89Q25.64 115.91 26.19 115.52',edge,.23)+
  path('M23.01 111.91C24.32 110.59 25.68 110.15 27.07 109.64C25.33 110.93 24.12 112.11 22.86 113.77Z',light);
 if(!wrapped)return palm+nearThumb+detail;
 // The shared skirt edge hides the far fingertips. The thumb returns in front.
 const mask='<mask id="ds-skirt-grip-occlusion" maskUnits="userSpaceOnUse" x="18" y="103" width="16" height="22">'+path('M18 103H34V125H18Z','#fff')+path(skirtGripCloth,'#000')+'</mask>';
 return `<defs>${mask}</defs><g mask="url(#ds-skirt-grip-occlusion)">${palm}${detail}</g>${nearThumb}`;
}

export function riceSupport(){
 // Fingers rising toward the near lip are painted twice: once with the complete
 // hand in the bare study and once ahead of the porcelain in the dressed stack.
 const palm='M108.5 75.29C110.07 75.22 111.35 74.89 112.53 74.52C114.05 74.03 115.53 73.78 116.57 73.25C117.94 72.58 118.53 71.45 119.08 70.39C119.39 69.81 119.73 69.67 120.01 69.86C120.35 70.09 120.22 70.51 120.07 71.05L119.47 73.44C120.27 73.31 121.02 72.7 121.55 72.41C121.97 72.18 122.33 72.25 122.53 72.56C122.71 72.91 122.49 73.26 122.16 73.67L120.79 75.34C121.46 75.16 121.87 74.84 122.31 74.63C122.65 74.44 122.92 74.52 123.06 74.78C123.24 75.09 122.99 75.48 122.62 75.93C121.87 76.8 121 77.45 120.16 77.89C117.96 79.11 115.84 79.22 113.54 80.28C111.66 81.06 109.94 81.89 108.5 82.53Z';
 const nearA='M114.86 76.79C116.18 76.51 117.03 75.9 117.77 74.88C118.34 74.05 118.67 73.09 118.94 71.98L119.57 69.1C119.63 68.69 119.9 68.31 120.27 68.33C120.67 68.35 120.92 68.69 120.86 69.2L120.44 72.14C120.25 73.53 119.88 74.9 119.07 75.99C118.21 77.11 116.85 77.79 115.61 78.04';
 const nearB='M116.75 77.91C118.08 77.42 119.1 76.75 119.83 75.68C120.49 74.7 120.73 73.9 121.04 72.91L121.61 71.31C121.78 70.89 122.03 70.67 122.34 70.75C122.7 70.87 122.79 71.18 122.71 71.62L122.27 74.06C122.01 75.58 121.19 76.74 120.23 77.51C119.15 78.36 118.2 78.67 117.06 78.99';
 // The raised thumb crosses the near left wall; the palm heel carries the foot.
 const thumb='M109.38 78.72C110.55 77.66 110.97 76.74 110.84 75.75C110.77 74.93 110.13 74.19 110.12 73.54C110.1 72.97 110.4 72.7 110.8 72.76C111.3 72.82 111.6 73.33 111.92 73.85C112.66 75.07 113.12 75.64 112.9 76.91C112.76 77.73 112.13 78.24 111.57 78.63';
 const contact='M109.56 78.81C111.1 77.81 112.92 77.74 114.35 77.68C115.45 77.63 116.44 77.4 117.39 77.01C116.99 77.91 115.98 78.33 114.77 78.54C112.88 78.73 111.64 78.63 110.27 79.33Z';
 const near=path(contact,'#eab092')+path(thumb,'#ffe2c9')+line(thumb,edge,.3)
  +line('M110.54 73.39Q110.77 73.26 111.02 73.57','#fff6e6',.2)
  +path(nearA,'#ffdfc4')+line(nearA,edge,.29)+path(nearB,'#ffe5cc')+line(nearB,edge,.25)
  +line('M119.73 69.69Q120.07 69.83 120.45 69.75M121.73 72.09Q122.02 72.24 122.32 72.16','#fff6e6',.22);
 const base=path(palm,skin)+line(palm.slice(0,-1),edge,.46)+path('M108.52 79.73C110.75 79.02 112.37 78.6 114.3 77.74C116.43 76.76 118.71 77 120.95 75.67C120.07 77.07 118.82 77.9 116.65 78.42C113.83 79.19 111.27 80.88 108.5 81.66Z',shade)+line('M110.75 77.03Q112.49 76.64 114.05 76.32',light,.43);
 return {base,near};
}

export function shoulderJoin(){
 // Bridge the source clavicle to the deltoid with a tangent at the two cuts.
 const shoulder='M50.95 57.54C51.64 56.1 52.54 55.2 53.87 54.8C54.88 54.5 55.81 54.58 56.79 54.8C59.9 55.4 63.76 57.46 66.98 60.42L67.17 61.85L53.24 62.55L50.77 60.6Z';
 return path(shoulder,skin)
  +path('M51.08 57.78C51.9 56.29 52.99 55.26 54.4 55.02C53.2 55.74 52.25 56.73 51.3 58.19Z','#fff2e4')
  +line('M51.01 57.44C51.79 56.02 52.62 55.26 53.87 54.8C54.6 54.55 55.21 54.6 55.88 54.65','#f69b71',.68);
}
export function innerElbow(clothed=false){
 const shape=clothed?
  'M88.48 80.02C89.2 82.15 90.21 84.66 91.22 85.08C92.15 85.56 93.44 84.56 95.65 82.87':
  'M89.25 81.86C90.15 84.47 90.75 85.89 91.63 86.06C92.31 86.25 93.7 85.38 95.45 84.07';
 const id=clothed?'ds-elbow-cloth-turn':'ds-elbow-skin-turn';
 const patch=path(shape+'L95.48 87.79L91.87 90.42L88.91 86.91Z',clothed?'#2c415c':skin)+line(shape,clothed?'#263953':'#ff9d79',clothed?.38:.81);
 return `<defs><linearGradient id="${id}-fade" gradientUnits="userSpaceOnUse" x1="${clothed?88.5:89.2}" y1="0" x2="95.5" y2="0"><stop stop-color="black"/><stop offset=".19" stop-color="white"/><stop offset=".74" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="86" y="77" width="13" height="16"><path fill="url(#${id}-fade)" d="M86 77H99V93H86Z"/></mask></defs><g mask="url(#${id})">${patch}</g>`;
}

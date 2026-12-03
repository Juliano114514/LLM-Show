import {path as p,line as l,group as g,clip} from '../../fashion-brushwork.mjs';

// Same R21 waist cut and anchors: this is the FRONT closure, not back lacing.
// Button rows follow the shallow waist turn. The hem is not extended to hide
// a host's retained underwear/skirt interface.
export function glmR22FrontWaist(){
 const d='M60.3 83.8C66.2 86 74.9 86.4 80.2 84.7L84.7 98.5C76 103.8 64.2 103.3 56.8 98.9Z';
 let buttons='';
 for(const [x,y,r] of [[67.2,88.5,.52],[74,88.8,.5],[66.7,93,.53],[74.6,93.3,.5],[66,97.3,.53],[75.3,97.5,.49]]){
  buttons+=g('glm-r22-sewn-front-button',
   `<ellipse cx="${x}" cy="${y+.16}" rx="${r+.1}" ry="${r*.7}" fill="#17151e"/>`+
   `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.77}" fill="#8f8797" stroke="#d1cbd4" stroke-width=".13"/>`+
   l(`M${x-.22} ${y-.13}Q${x} ${y-.29} ${x+.21} ${y-.07}`,'#f4edf4',.12));
 }
 return g('glm-r22-front-buttoned-waist',
  `<defs><linearGradient id="glm-r22-front-waist-tone" x1="0" x2="1" y2=".2"><stop stop-color="#191820"/><stop offset=".3" stop-color="#3d3745"/><stop offset=".57" stop-color="#25222d"/><stop offset=".78" stop-color="#302b38"/><stop offset="1" stop-color="#17151e"/></linearGradient></defs>`+
  p(d,'url(#glm-r22-front-waist-tone)','#687084',.34)+
  clip('glm-r22-front-waist-inside',d,
   p('M62.5 86.7C62 90.1 60.9 94.7 60 98.8L62.2 99.5C63.8 94.7 64.9 91.1 65 87.4Z','#4a4353','none',0,'opacity=".62"')+
   p('M77.4 87.4L80 99.7L82.1 99C80.4 94.7 79.9 90.2 79.5 86.8Z','#13131c')+
   p('M70 85.5C69.9 90.4 70.2 95.6 69.7 101L71.16 101.1C71.3 95.9 70.89 90.3 71.08 85.7Z','#17151f')+
   l('M69.92 86.2C69.78 91 70.27 95.51 69.9 100.23','#8e849b',.18,'stroke-opacity=".72"')+
   l('M63.35 89.2Q62.74 92.12 62.04 94.13M77.64 91.84Q78.25 94.59 78.87 95.84','#5d526b',.2)+buttons)+
  l('M59.1 97.9C65.8 101.2 76.1 101.5 82.5 98.1','#c6c3ce',.19)+
  l('M59.65 98.55C66 101.29 75.7 101.42 82.18 98.7','#81758e',.12));
}

// The small fixed neck opening stays at y53.2. A separate broad cotton
// flounce opens over the clavicles; shadow pockets are unequal and grow only
// from the neck seam. No extra strip is laid across the skin or book hands.
export function glmR22FrontCollar(){
 const d='M65.8 54.9C63.6 55.5 61.1 56.05 58.7 57.4L59.15 59.25L58.65 60.25L60.1 61.05L60.05 62.6L62.1 62.7L62.6 64.35L64.55 63.98L65.7 65.4L67.7 64.5L69.7 66.2L71.7 65.2L73.65 66.35L75.2 64.7L77.2 65L77.9 63.25L79.8 63.35L79.85 61.65L81.55 61.3L81.1 59.7L82 59.1C79.4 56.75 76.6 55.6 73.65 54.7Z';
 return g('glm-r22-front-clavicle-flounce',
  `<defs><linearGradient id="glm-r22-collar-cotton" x1="0" y1="0" x2=".2" y2="1"><stop stop-color="#b4a4c1"/><stop offset=".3" stop-color="#f4edf7"/><stop offset=".65" stop-color="#fffafd"/><stop offset="1" stop-color="#d1c3dc"/></linearGradient></defs>`+
  p(d,'url(#glm-r22-collar-cotton)','#9c8da9',.23)+
  clip('glm-r22-front-flounce-inside',d,
   p('M65.18 55.73C62.8 57.12 61.67 59.78 61.66 62.86L63.11 63.94C62.21 60.82 64.03 57.35 65.18 55.73Z','#b2a0c0')+
   p('M67.01 55.81C65.58 58.51 64.94 60.24 65.13 63.66L66.01 65.15C65.94 61.19 66.86 58.2 67.01 55.81Z','#ddd0e6')+
   p('M69.48 56.63C68.41 60.03 68.74 62.3 69.75 65.71L70.53 64.11C69.85 61.41 70.19 58.44 69.48 56.63Z','#b9a6c9')+
   p('M73.24 55.77C74.01 58.32 75.53 60.53 75.43 64.77L76.64 64.55C76.95 60.75 74.87 57.59 73.24 55.77Z','#b3a0c0')+
   p('M75.37 56.25C77.14 57.6 78.27 59.32 78.31 62.77L79.39 62.8C79.48 60.19 77.92 57.48 75.37 56.25Z','#c4b2d1')+
   l('M64.31 57.11Q62.92 59.3 62.82 60.72M67.34 58.26Q66.55 60.61 66.78 63.13M72.85 57.84Q73.92 60.6 73.8 63.71M76.93 58.35Q78.02 59.53 78.18 61.09','#fffafd',.3))+
  l('M59.15 59.25L60.14 59.99L60.5 61.66L62.59 61.83L63.14 63.28L64.94 63.02L65.99 64.31L67.7 63.7L69.7 65.3M72.07 64.37L73.48 65.37L74.87 63.86L76.58 64.12L77.28 62.39L79 62.52L79.22 60.91L80.69 60.58','#fffafd',.25)+
  p('M66.6 53.2L65.8 55.3L65 54.8L64.4 57.1L65 58.4L64.5 59.3L67 60.9L70.5 60.2L73.7 61.8L76.1 59.8L75.2 58.1L75.4 56.9L73.3 53Z','#f8f8fc','#9caac0',.22)+
  l('M66.6 54.1L67.4 57.4M69.2 54.4L69.7 58.4M72.6 54L72.4 58.4','#b4c0d2',.23));
}

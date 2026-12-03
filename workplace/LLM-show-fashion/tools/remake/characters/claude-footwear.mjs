import {path as p,line as l,group as g} from '../../fashion-brushwork.mjs';
const ink='#856d52',edge='#b69a75';
const tag=(id,s,tf='')=>g('claude-cream-boot-'+id,s,tf);
function lace(points){
 const eyelet=(cx,cy)=>`<ellipse cx="${cx}" cy="${cy}" rx=".34" ry=".38" fill="#71543c" stroke="#c4a47d" stroke-width=".1"/>`;
 return points.map(([a,b,c,d],i)=>{
  const holes=eyelet(a,b)+eyelet(c,d);
  if(i===points.length-1)return holes;
  const [nextA,nextB,nextC,nextD]=points[i+1],mid=(a+c)/2;
  const cross=`M${a} ${b}Q${mid} ${b+.9} ${nextC} ${nextD}M${c} ${d}Q${mid+.08} ${d+.88} ${nextA} ${nextB}`;
  return holes+l(cross,'#795239',.33)+l(cross,'#b18058',.13);
 }).join('');
}

function tongue(name,shadow,face,nearEdge,fold){
 return tag(name,p(shadow,'#9d7858','none',0,'opacity=".78"')+
  p(face,'url(#claude-boot-tongue)','#9b7a5c',.18)+p(nearEdge,'#eee0c8')+
  l(fold,'#fff9ec',.22));
}

export const claudeStandardStance={
 front:{knee:[67.4,154],ankle:[66.45,205.1],hemCenter:65.7},
 rear:{knee:[74.3,151.9],ankle:[77.3,199.4],hemCenter:79.2}
};

function claudeBoots(rightTransform,leftTransform){
 const defs='<defs><radialGradient id="claude-boot-left-leather" gradientUnits="userSpaceOnUse" cx="29.6" cy="208.3" r="12.7" gradientTransform="translate(29.6 208.3) scale(.61 1) translate(-29.6 -208.3)"><stop stop-color="#fff8e8"/><stop offset=".52" stop-color="#f4e4c8"/><stop offset=".83" stop-color="#d6bb94"/><stop offset="1" stop-color="#ad8f69"/></radialGradient><radialGradient id="claude-boot-right-leather" gradientUnits="userSpaceOnUse" cx="81.5" cy="208.9" r="12.6"><stop stop-color="#fff8e9"/><stop offset=".47" stop-color="#f2e0c3"/><stop offset=".82" stop-color="#d4b58c"/><stop offset="1" stop-color="#a98a64"/></radialGradient><linearGradient id="claude-boot-heel" x1="0" x2="1"><stop stop-color="#6d5339"/><stop offset=".4" stop-color="#c9b18a"/><stop offset="1" stop-color="#806243"/></linearGradient><linearGradient id="claude-boot-tongue" x2="1" y2=".23"><stop stop-color="#b69874"/><stop offset=".24" stop-color="#dfc6a5"/><stop offset=".58" stop-color="#fff2da"/><stop offset=".82" stop-color="#ead6b6"/><stop offset="1" stop-color="#c1a37e"/></linearGradient></defs>';
 const left=tag('left-418',
  p('M25.5 198.1C27.7 198.9 30.1 199.3 32.6 198.7C31.9 202.9 32.2 207 33.6 210.3C34.74 212.67 36.07 214.38 35.71 216.58C35.39 218.74 32.96 219.66 30.73 219.67C28.66 219.78 26.72 219.09 25.36 217.8C24.27 216.81 23.91 215.28 24.4 213.5C25.7 208.6 25.8 203.4 25.5 198.1Z','url(#claude-boot-left-leather)',ink,.42)+
  p('M26.7 200.3C27.4 206.1 25.3 212.4 25.5 215C27.3 217.6 31.1 218 33.6 216.3C34.1 213.5 31.2 211.4 30.7 207C30.4 204.4 30.6 202.2 30.9 200.8Z','#fff5e2')+
  p('M25.8 208.2C27 209.6 29.7 209.2 31.4 207.9C31.2 210.2 29.1 211.1 27.4 210.5C26.4 210.2 26 209.4 25.8 208.2Z','#c4a67e')+
  p('M25.1 213.9C27.3 215.7 31.3 216.6 34.8 215C35 216.2 32.5 217.8 30.6 217.6C27.9 217.3 26.1 216 25.1 213.9Z','#d0b28a')+
  p('M26.1 211.9C27.4 211.3 29.6 211.2 31.6 212.5C30 212.2 28.2 212.5 26.8 213.1Z','#fffaed')+
  p('M25.1 214.87C26.82 216.45 28.71 216.94 30.48 217.1C32.33 217.26 34.16 216.52 35.24 215.63C35.57 216.04 35.55 216.86 35.28 217.37C34.58 218.71 32.87 219.42 31.07 219.53C28.4 219.72 25.38 218.47 24.49 216.63C24.22 216.04 24.51 215.26 25.1 214.87Z','#c5aa82',ink,.21)+
  p('M25.35 214.34C26.61 213.13 28.55 213.08 30.31 213.43C31.97 213.73 33.51 214.53 34.25 215.18C32.83 214.88 31.41 214.59 29.86 214.52C28.08 214.42 26.97 214.87 26.39 215.41Z','#f8e8cd')+
  l('M25.25 215.77C27.98 218.04 32.58 218.83 34.98 216.57','#795c44',.17,'opacity=".86"')+
  l('M26 199.4C27.7 200.3 30.1 200.4 32.1 199.9M26.2 201C27.9 201.6 29.6 201.9 31.4 201.4',edge,.18)+
  p('M25.8 198.6C27.8 199.4 30.2 199.8 32.2 199.1L31.9 200.2C29.7 200.5 27.6 200 25.9 199.5Z','#ad8e65')+
  tongue('front-tongue-return',
   'M26.58 200.05Q28.83 199.38 31.04 200.45C30.92 204.26 31.42 208.18 32.54 210.9C33 212.24 32.85 213.05 32.16 213.79C30.64 213.18 28.26 212.95 26.1 213.89C26.26 211.28 26.37 208.14 26.55 205.66C26.76 203.75 26.83 201.61 26.58 200.05Z',
   'M26.94 200.45Q28.64 199.86 30.72 200.71C30.62 204.46 30.97 208.22 32.22 211.19C32.49 211.92 32.36 212.77 31.81 213.09C30.22 212.66 28.48 212.47 26.61 213.26C26.68 210.33 26.66 207.95 26.98 205.26C27.2 203.51 27.13 202.18 26.94 200.45Z',
   'M26.34 202.1C26.73 203.52 26.64 205.81 26.49 207.58C26.34 209.87 26.1 211.47 26.13 213.61L26.72 213.36C26.78 210.44 26.81 207.82 27.08 205.66C27.2 204.01 27.08 202.82 26.99 201.99Z',
   'M27.53 200.61Q28.95 200.38 30.28 200.89M28.12 212.55Q29.51 212.19 31.04 212.59')+
  lace([[27.18,202.41,30.28,202.64],[26.95,204.66,30.35,204.96],[26.78,206.92,30.56,207.15],[26.64,209.15,31.07,209.4],[26.57,211.25,31.65,211.62]])+
  l('M27 214.3C28.5 214 30.1 214.4 31 214.9M26 217.6C27.8 218.8 30 219.2 31.8 218.8','#fffaf0',.25));
 const right=tag('right-415',
  p('M75.1 198.9C77.1 199.9 79.8 200 81.8 199.2C81 203.3 81.8 206.9 84 209.2C86.09 211.24 89 212.58 91.36 214.34C92.8 215.4 93.28 216.31 93.1 217.32C92.89 218.58 91.33 219.28 89.7 219.37C87.69 219.47 85.5 218.86 84 218.3L78.4 215.9L76.8 219L73.9 218.4C73.4 213 74.6 205.2 75.1 198.9Z','url(#claude-boot-right-leather)',ink,.42)+
  p('M76.7 200.9C75.9 205.1 76.3 209.1 77.5 210.8C80.2 213.1 83 215 86.3 216C87.6 216.3 89.1 216.5 90.4 216.1C87.4 213.6 83.4 211.5 81.7 209C79.7 206.1 79.5 203 80.1 201.5Z','#fff6e6')+
  p('M75.7 207.4C77.4 209.1 79.1 209.7 81.5 209.4C80.9 210.7 79.2 211.8 77.5 210.9C76.6 210.2 76.1 208.8 75.7 207.4Z','#c6a67c')+
  p('M81.9 212.9C85.41 214.55 88.25 215.73 90.18 215.5C91.08 215.38 91.59 215.51 92.16 216.11C92.4 216.38 92.42 216.67 92.25 216.95C88.89 218.04 84.89 216.68 81.9 212.9Z','#c3a27a')+
  p('M83.7 212.7C86.2 213.4 88.1 214.8 89.4 215.2C87.4 214.9 85.3 214.2 83.7 212.7Z','#fffaed')+
  p('M74.4 212.9C76.8 213.3 78.7 214.6 80.7 215.4C84.86 217.36 89.2 218.58 91.88 217.47C92.48 217.18 92.6 216.93 92.73 216.68C93.09 217.48 92.56 218.19 91.93 218.63C89.07 220.29 83.74 218.96 79 216.7L76.8 219.1L74 218.5Z','#c5aa82',ink,.2)+
  l('M84.31 217.18C87.17 218.24 90.4 218.71 92.15 217.65','#785a42',.2,'opacity=".83"')+
  p('M74.2 214.9L77.9 215.5L76.8 219L74 218.4Z','url(#claude-boot-heel)',ink,.16)+
  l('M75.6 200.2C77.2 201.2 79.4 201.4 81.1 200.6M75.8 202C77.5 202.8 79 202.8 80.5 202.4',edge,.18)+
  p('M75.4 199.5C77.3 200.4 79.6 200.7 81.4 199.8L81.2 201C79.2 201.6 77.1 201.1 75.5 200.4Z','#ab8b63')+
  tongue('profile-tongue-return',
   'M75.94 200.54Q77.76 200.13 80.18 201.31C79.86 204.62 80.44 207.2 82.49 209.67L84.62 212.1Q84.83 212.89 84.22 213.43C82.45 213.26 80.56 212.67 78.8 211.81C76.11 209.81 75.5 205.41 75.94 200.54Z',
   'M76.46 200.94Q77.9 200.62 79.74 201.55C79.3 205.07 80.31 207.38 82.15 209.71L84.12 211.87Q84.66 212.43 84.02 212.9C82.22 212.74 80.42 212.08 79.13 211.34C77.01 209.76 76.05 205.35 76.46 200.94Z',
   'M76.1 202.56C75.97 205.44 76.97 210.58 79.13 212.03L79.5 211.74C77.43 210.3 76.57 205.33 76.59 202.57Z',
   'M76.85 201.17Q78.28 200.95 79.41 201.6M81.16 211.83Q82.34 212.34 83.47 212.45')+
  lace([[76.47,203.08,79.56,203.52],[76.5,205.23,79.82,205.63],[77.03,207.46,80.77,208.02],[77.78,209.62,82.21,210.27],[79.27,211.48,83.75,212.23]])+
  l('M85.1 214.8C87.6 216.1 89.1 216.6 90.4 216.5M75.1 215.2C76.6 215.5 78.1 216.3 79 216.7','#fffaf0',.24));
 return defs+tag('official-binding-right',right,rightTransform)+tag('official-binding-left',left,leftTransform);
}

// The native pose contracts remain in their physical 415/418 registration.
export function claudeBoundBoots(offsets){
 const transform=side=>{const [dx,dy,angle]=offsets[side]||[0,0,0];return `translate(${dx} ${dy}) rotate(${angle} 0 0)`;};
 return claudeBoots(transform('right'),transform('left'));
}

export function claudeStandardBoots(){
 const {front,rear}=claudeStandardStance;
 // Each boot is registered at its ankle. The back foot turns inward and
 // approaches its toe, while the near boot sits down on the support sole.
 return claudeBoots(
  `translate(${rear.ankle.join(' ')}) rotate(-16) scale(-1 1) translate(-78.25 -205)`,
  `translate(${front.ankle.join(' ')}) rotate(7) translate(-29.2 -205.8)`);
}

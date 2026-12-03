import {glmR13SleeveReturns} from './glm-r13-surfaces.mjs';
import {path as p,line as l,group as g,clip} from '../../fashion-brushwork.mjs';

const tag=(id,s)=>g('glm-r4-cotton-'+id,s);
export function glmR4BodiceSurface(){
 const d='M66.7 53.8C63.7 55.4 59.4 55.6 55.1 58C53.4 62.2 55.2 67.2 56.3 72.7C57.7 78.1 60.9 82.7 60.8 87C60.2 91.1 57.2 95.3 56.4 99.2C65.2 102.4 77.8 103 86.5 99.1C84.3 93.9 81 90 81.1 85.7C81 80.8 83.8 76.6 84.3 71.3C84.7 65.1 81.9 60.6 76.1 57.4L73.5 53.3Z';
 const defs='<defs><radialGradient id="glm-r4-bodice-round-volume" gradientUnits="userSpaceOnUse" cx="68" cy="67" r="20"><stop stop-color="#fffdfd"/><stop offset=".48" stop-color="#f7f1f8"/><stop offset=".8" stop-color="#ded1e6"/><stop offset="1" stop-color="#ad9cb9"/></radialGradient><linearGradient id="glm-r4-bust-weight" gradientUnits="userSpaceOnUse" x1="0" y1="74" x2="0" y2="84"><stop stop-color="#cab9d4" stop-opacity="0"/><stop offset=".52" stop-color="#b6a1c5"/><stop offset="1" stop-color="#e8daee"/></linearGradient></defs>';
 return tag('whole-body-linked-bodice',defs+p(d,'url(#glm-r4-bodice-round-volume)','#a494b1',.24)+clip('glm-r4-bodice-whole-field',d,
  p('M56 59.6C58.4 64.7 58.2 70 60.4 75.1C61.6 78.4 63.1 81.4 65.8 84.4L62.8 84.1C59.3 80.4 57.3 74.7 56.6 69C55.9 64.5 55.2 61.7 56 59.6Z','#c6b3d1')+
  p('M78.9 59.3C82.5 64.2 82.7 70.2 80.4 75.6C79.1 79.1 77.1 81.9 77.9 85L80.1 85.3C79.6 82 82 78.6 82.7 75.1C84.3 68.8 82.7 62.3 78.9 59.3Z','#ad98bf')+
  // Unequal short forks converge above the corset instead of an even U band.
  // Native1001072 pressure planes and1031454 short returns are visual guides;
  // these curves are authored inside the unchanged GLM blouse pattern.
  p('M59.2 73.2C61.6 77 64.8 78.8 68.9 79.3C73.4 79.8 77.2 77.9 79.9 74.2C79.37 77.44 77.52 79.37 74.87 80.54C73.1 81.39 71.17 82.39 70.23 84.4C69.73 82.34 68.43 81.44 66.47 81.13C63.38 80.77 60.95 79.73 59.2 78Z','url(#glm-r4-bust-weight)')+
  p('M60.89 77.36C63.04 79.14 65.38 79.77 67.46 80.03C68.79 80.19 69.66 80.94 70.2 82.21C68.89 81.7 67.44 81.59 66.16 81.28C63.7 80.76 61.91 79.49 60.89 77.36Z','#fdf8fe')+
  p('M75.94 78.76C74.9 80.58 72.3 81.32 71.12 83.52L70.62 85.66C70.14 82.5 72.31 80.5 75.94 78.76Z','#9d87b0','none',0,'opacity=".58"')+
  p('M64.11 80.87C65.03 82.42 66.44 83.04 68.84 83.53L69.14 85.16C66.51 84.69 64.58 83.11 64.11 80.87Z','#b7a5c4')+
  l('M72.14 82.06Q73.38 81.3 74.21 80.97M65.7 82.8Q66.71 83.39 67.62 83.47','#fffafd',.23)+
  p('M58.5 64.7C59.9 68.2 60 71.8 61.7 74.8C61.3 71.5 61.9 67.3 60 64.8Z','#fffefe')+
  l('M61.2 79.5C62.4 80.8 63.3 81.5 65.1 81.8M76.2 79.2C75 80.9 74 81.4 72.5 81.7','#a995b9',.15)));
}

export function glmR4SleeveSurface(id,d,oldPlanes){
 const chin=id.includes('chin'),key='glm-r4-sleeve-'+id;
 const defs=`<defs><radialGradient id="${key}" gradientUnits="userSpaceOnUse" cx="${chin?87:46}" cy="${chin?78:74}" r="24"><stop stop-color="#fffdfd"/><stop offset=".5" stop-color="#f5edf8"/><stop offset=".8" stop-color="#ddcfe6"/><stop offset="1" stop-color="#b49dc4"/></radialGradient></defs>`;
 const fields=chin?
  p('M82.8 64.5C84.1 71.7 84.6 82.7 87.9 90.6C89.3 94 92.4 95.4 95.1 92.5C93.3 97.4 89.8 97.4 87.3 94.4C83.1 89.4 82.2 77.5 81.2 70.3Z','#b29abe')+
  p('M84.2 65.8C86.6 71.6 86.6 81.6 88.4 87.6C88.9 89.8 89.7 91.1 91.1 91.8C88.9 91.7 87.4 89.1 86.7 86.3C85.2 80.1 85.5 72.5 84.2 65.8Z','#fffafd')+
  p('M91.5 77C92.9 82.7 94 87.6 92.6 90.4C94.5 88.9 94.8 86.5 94.2 83.1L93 76.6Z','#c0a9cf')+
  p('M88.5 92C90.5 92.5 92.6 92.4 94.1 90.8C93.9 92.7 91.8 93.9 90.1 93.3Z','#ebe0f0')+
  p('M87.4 94.1C89.9 97.9 94.9 97 96.4 92.8L95.9 94.7C93.2 99.8 89.1 97.8 87.4 95Z','#a58bb7'):
  p('M52.4 60.4C51.4 69.7 48.8 80.4 44.6 86.8C43.1 89.5 41.2 89.9 38.5 88.3C42.2 92 45 91.8 47 88.4C51.7 80.5 54.8 67.5 54.9 61.4Z','#b29bbe')+
  p('M28.4 74.2C32 79.6 36.1 85.9 41 88C42.5 88.4 43.7 87.4 44.8 86C43.9 89.1 42.2 90.7 39.8 89.4C34.5 87 31 80.7 28.4 76Z','#bda5cb')+
  p('M31.6 76.7C34.1 79.6 37.4 84.3 40.6 85.5L41.9 86.9C37.6 86.6 33.4 80.6 31.6 76.7Z','#fffafd')+
  p('M46.4 72.5C46.2 78.3 44.8 82.2 42.9 85.8C45.7 84 48.1 77.8 48.7 73.9Z','#fcf5ff')+
  p('M35.7 85.6C38.1 89.6 41.6 91.7 44.6 89.9L43 92.1C40.4 93.5 37.1 90.6 35.7 87Z','#9f84b2');
 return tag('whole-sewn-sleeve-'+id,defs+p(d,`url(#${key})`,'#9983aa',.3)+clip(key+'-continuous-volume',d,fields+'<g opacity=".2">'+oldPlanes+'</g>'+glmR13SleeveReturns(id,chin?91:42,chin?90:87,chin?0:35)));
}

export function glmR4CompatibleSleeve(id,d,fields,x,y,angle){
 const key='glm-r4-compatible-'+id;
 const shape='M-5-15C-4.6-8.2-3.8-2.6-.4.4C1.1 2.2 3.4 1.9 5 .4C3.2 4.8.2 4.9-2.2 2.1C-5.2-1.3-5.5-8.4-5-15Z';
 return tag('compatible-whole-volume-'+id,`<defs><radialGradient id="${key}" gradientUnits="userSpaceOnUse" cx="${x-3}" cy="${y-12}" r="28"><stop stop-color="#fffdfd"/><stop offset=".5" stop-color="#f7eff9"/><stop offset=".82" stop-color="#d7c6e2"/><stop offset="1" stop-color="#ad91c0"/></radialGradient></defs>`+p(d,`url(#${key})`,'#9983aa',.3)+clip(key+'-fields',d,
  g(key+'-elbow-continuous-return',p(shape,'#b29abe')+p('M-3.8-9C-3.8-4.2-2.6.1.7 1.5C-2.7.6-4.7-4.8-3.8-9Z','#fffafd')+p('M-3.8 3C-1.6 5.2 1.9 5.1 4.1 2.5L3 4.6C.7 6.6-2 5.7-3.8 4.1Z','#9c80b0'),`translate(${x} ${y}) rotate(${angle})`)+'<g opacity=".2">'+fields+'</g>'+glmR13SleeveReturns(id,x,y,angle)));
}

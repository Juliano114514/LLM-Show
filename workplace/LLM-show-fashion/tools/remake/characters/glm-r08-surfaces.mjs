import {namespace} from '../../fashion-character.mjs';
import {path as p,line as l,group as g,tress,fold} from '../../fashion-brushwork.mjs';

const hair={base:'#292b36',mid:'#42414e',shadow:'#20232e',edge:'#171b25',light:'#807987',glint:'#aaa1b1'};
const silk={shadow:'#a69aaf',deep:'#8d7e9b',light:'#fffafd'};
function silhouetteMask(key,source,closeInternalSlits=false){
 const white=namespace(source.replace(/#[a-f\d]{6}/gi,'#ffffff'),key+'-source');
 const close=closeInternalSlits?`<filter id="${key}-close" filterUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><feMorphology operator="dilate" radius=".22"/><feMorphology operator="erode" radius=".22"/></filter>`:'';
 return `<defs>${close}<mask id="${key}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226">${closeInternalSlits?`<g filter="url(#${key}-close)">${white}</g>`:white}</mask></defs>`;
}

export function glmR08Fringe(source){
 const key='glm-r08-fringe-silhouette';
 const locks=[
  [[68.9,23.3,.14],[63,28,1.35],[59.9,36.8,1.75],[58.7,44.7,.03]],
  [[69.8,23.4,.12],[66.6,29,1.8],[63.8,36.5,1.65],[63.2,43.8,.02]],
  [[70.5,23.4,.1],[69.6,28.7,1.75],[67.9,36,1.65],[68.2,44.1,.02]],
  [[71.6,23.8,.1],[72.4,29.6,1.6],[72.2,37.4,1.55],[73.3,44,.02]],
  [[73.3,24.2,.15],[76.5,30.4,1.65],[77.3,36.4,1.5],[78.8,43.7,.02]],
  [[75.3,25,.12],[80.1,31.5,1.55],[81.2,39.3,1.5],[81.8,46.3,.02]],
 ];
 let paint=p('M50 16H91V51H50Z','#272a35');
 for(const [i,knots]of locks.entries())paint+=tress('glm-r08-fringe-lock-'+i,knots,hair,{density:[7,9,8,6,8,7][i],shine:.64});
 paint+=l('M64.7 30.1C62.55 33.4 61.12 38.33 60.75 41.9M69.4 32.5C68.67 35.4 68.43 38.8 68.82 42.6M76.2 32.2C76.86 35.24 76.84 38.74 77.65 41.9','#928b9b',.105,'stroke-opacity=".54"')+
  l('M62.9 34.1Q61.93 37.5 61.73 39.7M73.41 31.83C73.93 34.42 73.3 37.14 73.75 40.7M79.7 36.2Q80.34 39.47 80.5 42.3','#121720',.2,'stroke-opacity=".8"');
 // Close only sub-pixel internal paint slits. A broad backing would cover
 // the eyes; this 0.22px close instead follows the native fringe mask.
 return g('glm-r08-rooted-fringe',silhouetteMask(key,source,true)+`<g mask="url(#${key})">${paint}</g>`);
}

export function glmR08FallFibres(id,source){
 const right=id.includes('right'),key='glm-r08-fall-'+id;
 const axes=right?[
  [[83.5,43,.15],[89.8,62,1.16],[91.1,84,1.3],[86.6,105,.03]],
  [[87.3,53,.1],[94.7,72,.93],[95.9,91,.73],[91.7,106.6,.02]],
 ]:[
  [[54.1,44,.14],[49.9,62,1.12],[44.8,85,1.23],[48.7,106,.02]],
  [[50.2,55,.1],[45.8,73,.82],[41.2,94,.74],[48.3,111,.02]],
 ];
 let paint='';
 for(const [i,knots]of axes.entries())paint+=tress(key+'-lock-'+i,knots,hair,{density:i?6:9,shine:.57});
 paint+=right?
  l('M86.8 56.4C90.67 69.3 89.73 84.8 87.98 93.7M93.2 83.3Q93.96 95.55 90.8 101.8','#a09aa9',.12,'stroke-opacity=".49"'):
  l('M51.8 56.4C49.93 68.3 46.31 80.85 46.57 88.67M43.2 94.3C43.59 100.55 45.03 104.9 47.01 107.8','#a09aa9',.115,'stroke-opacity=".47"');
 return g(key,silhouetteMask(key+'-mask',source)+`<g mask="url(#${key}-mask)">${paint}</g>`);
}

export function glmR08ApronPlanes(){
 const defs=`<defs><linearGradient id="glm-r08-apron-face" gradientUnits="userSpaceOnUse" x1="49" y1="134" x2="68" y2="176"><stop stop-color="#fffafd" stop-opacity=".18"/><stop offset=".48" stop-color="#fffafd" stop-opacity=".88"/><stop offset="1" stop-color="#d6c9de" stop-opacity=".12"/></linearGradient><linearGradient id="glm-r08-apron-soft-turn" x1="0" y1=".15" x2="1" y2=".3"><stop stop-color="#d7cade"/><stop offset=".2" stop-color="#fefafc"/><stop offset=".44" stop-color="#f1e8f1"/><stop offset=".79" stop-color="#b8a8c5"/><stop offset="1" stop-color="#eee3ef"/></linearGradient></defs>`;
 return g('glm-r08-unequal-hanging-apron',defs+
  p('M63.3 106.7C62.77 122.8 59.43 139.7 57.6 154.8C55.22 173.76 50.8 192.1 47.5 205.6L40.25 203.47C44.97 188.7 49.2 170.9 52.67 153.4C56.38 134.6 59.72 117.4 63.3 106.7Z','url(#glm-r08-apron-face)')+
  p('M64.3 106.7C65.12 127.13 63.55 142.68 62.5 156.44C61.77 171.35 58.54 190.43 58.17 206.7L50.73 207.01C53.64 189.5 56.57 171.36 57.52 157.05C58.84 138.83 60.97 121.48 64.3 106.7Z','url(#glm-r08-apron-soft-turn)')+
  fold('glm-r08-left-waist-fall',[[60.5,106,.22],[58.2,127,1.3],[51.8,154,2.25],[43.1,187,2.9],[36.5,203,.2]],silk)+
  fold('glm-r08-centre-weighted-fall',[[65,108,.2],[64.1,139,1.35],[61.2,165,2.3],[56,194,3.1],[54.8,208,.24]],silk)+
  fold('glm-r08-right-return-fall',[[69.5,110,.16],[68.7,145,1.12],[71.6,177,2],[70.9,205,.3]],silk)+
  p('M60.2 156.4C60.72 160.79 59.94 165.27 58.25 169.35C56.63 173.44 55.26 177.65 54.83 183.2C54.46 177.67 55.47 172.64 57.15 168.45C58.99 163.93 59.78 160.29 60.2 156.4Z','#ac9db8','none',0,'opacity=".58"')+
  l('M59.51 161.6C59.2 165.1 57.83 168.2 56.98 171.5M57.19 194.11Q56.5 199.53 55.6 202.67','#fffafd',.25,'stroke-opacity=".8"'));
}

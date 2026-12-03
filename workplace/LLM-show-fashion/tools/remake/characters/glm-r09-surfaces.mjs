import {namespace} from '../../fashion-character.mjs';
import {path as p,line as l,group as g,tress,fold} from '../../fashion-brushwork.mjs';

// Own paint, following the actual 1026875 mother fall; all masks and rigid
// registrations stay in the caller. Short unequal peaks replace broad bands.
export function glmR09FallSurface(id,source){
 const right=id.includes('right'),key='glm-r09-fall-'+id;
 const locks=right?[
  [[84.9,44,.08],[89.4,63,1.9],[90.7,83,2.05],[86.9,105.2,.02]],
  [[88.6,54,.07],[93.1,70.3,1.42],[94.4,89.8,1.25],[91.5,106.9,.02]],
  [[91.7,65,.04],[96.5,80,1.06],[96.1,96,.84],[90.3,109.1,.01]],
 ]:[
  [[54.4,44.8,.06],[51.1,63,1.7],[46.6,84.7,1.7],[49.7,106.8,.02]],
  [[51.6,54.7,.08],[47.5,72.7,1.35],[43.5,94,1.27],[49.1,110.1,.02]],
  [[49.3,62.8,.04],[43.8,81.4,.91],[40.9,97.6,.75],[47.8,111.7,.01]],
 ];
 const c={base:'#282a35',mid:'#3d3b49',shadow:'#1b202b',edge:'#151923',light:'#756d80',glint:'#a79bac'};
 let paint='';
 for(const [i,knots]of locks.entries())paint+=tress(key+'-rooted-lock-'+i,knots,c,{density:[15,12,9][i],shine:.44});
 paint+=right?
  l('M89.86 64.2C91.7 73.3 91.99 83.5 89.91 92.7M93.31 94.4Q92.48 101.2 89.6 105.2','#c1b4c7',.1,'stroke-opacity=".47"'):
  l('M50.44 65.3C48.81 74.8 46.15 83.8 46.8 91.9M44.08 96.8Q44.5 103.3 48.35 108.3','#c1b4c7',.1,'stroke-opacity=".47"');
 return g(key,`<defs><mask id="${key}-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226">${namespace(source.replace(/#[a-f\d]{6}/gi,'#ffffff'),key+'-alpha')}</mask></defs><g mask="url(#${key}-mask)">${paint}</g>`);
}

export function glmR09ApronRelief(){
 const c={shadow:'#9c8caa',deep:'#887695',light:'#fffafd'};
 let s=fold('glm-r09-split-waist-fold',[[66.9,112,.08],[67.1,139,.8],[65.7,166,1.3],[64.6,187,.7],[65.2,205,.05]],c)+
  p('M57.8 143.6C56.6 157.8 52.5 169.9 49.9 180.7C50.1 172.6 53.1 160.5 55.5 152.2Q56.5 148.3 57.8 143.6Z','#fefbfd','none',0,'opacity=".68"')+
  p('M69.1 169.7C68.6 180.2 70.6 191.2 70.3 200.6L68.5 202C69.3 193.1 67.6 181.7 69.1 169.7Z','#a99ab4','none',0,'opacity=".51"');
 // Sewn geometric chain follows the flared panel, with eyelet recesses and
 // a light returned thread edge. It does not replace the GLM pixel emblem.
 for(let i=0;i<15;i++){
  const y=127+i*4.8,x=57.2-(y-127)*.242,angle=-13-i*.28;
  s+=g('glm-r09-apron-sewn-loop-'+i,
   p('M0-1.65Q1.7-.4.16 1.8Q-1.45.5 0-1.65Z','none','#a99ab5',.15)+
   l('M-.05-1.05Q.89-.23.21.9M-.1 1.8L-.4 2.9','#fffafd',.16)+
   p('M-.1-.26Q.38-.65.42-.04Q.31.46-.1.22Z','#8d7f9c','none',0,'opacity=".62"'),`translate(${x} ${y}) rotate(${angle})`);
 }
 return g('glm-r09-apron-pressure-and-sewn-relief',s);
}

export function glmR09DarkSkirt(name){
 if(name!=='centre')return '';
 const c={shadow:'#171823',deep:'#11151d',light:'#6c6379'};
 return g('glm-r09-black-underdress-gravity',
  fold('glm-r09-black-waist-valley',[[75.4,105,.1],[77.6,132,1.05],[78.1,161,1.7],[80.8,191,2.25],[81.5,208,.09]],c)+
  fold('glm-r09-black-short-return',[[81,117,.08],[83.7,142,1.1],[85.1,166,1.3],[89.9,197,.12]],c)+
  p('M76.4 130C77.3 145.6 75.1 157.2 76.7 169.4C77.9 181.3 78.1 189.3 77.2 197.6C79.5 185.2 79.3 177.5 78.2 168.1C77 157.2 78.7 145.3 76.4 130Z','#62586f','none',0,'opacity=".47"')+
  p('M82.3 106.5C82.8 115.6 85.7 123.4 85.4 131.8C84 124.4 80.9 116.8 82.3 106.5Z','#171723')+
  l('M80.7 188.7Q81.8 199.6 81.8 205.7M84.8 149.1Q85.2 157.8 86 162.9','#81758d',.17,'stroke-opacity=".66"'));
}

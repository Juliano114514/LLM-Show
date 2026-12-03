import {path as p,line as l,brush,fold,group as g} from '../../fashion-brushwork.mjs';

// Visual construction references:1017384-448 lower sleeve,1015358-421 gathered
// returned hem,1017290-421 white-gown grounded fold. All paths below are new GPT
// sewing planes. No skin/cuff/waist contact or slit reverse is changed.
export function gptR11SleeveFacing(id){
 const spec={
  'standard-collar':{
   face:'M39.6 119.9C40 126.3 36.4 134.1 31.1 139.8C33.3 141.8 35.5 140 36.9 138.4C39.6 137.5 41.1 134.3 41.5 131.2C40.2 133.5 38.9 135.2 36.9 136.2C38.7 130.5 40.3 125.3 39.6 119.9Z',
   inner:'M31.1 139.8C33 140.7 35.2 138.4 36.9 136.2C37 137 37 137.7 36.9 138.4C35.5 140 33.3 141.8 31.1 140.4Z',
   peak:[[39.3,123.2,0],[38.2,129.8,.27],[35.7,135.4,.38],[33.7,138.1,.12],[32.7,138.7,0]],x:32,y:137},
  'default-left':{
   face:'M43 115C42.4 122 40.1 128.2 37.13 130.36C38.7 131.8 40.5 130.6 41.45 128.8C43.5 126.4 45 123.6 45.4 120.6C44.1 124.1 42.2 126.1 40.5 127.1C42.1 122.4 43 118.7 43 115Z',
   inner:'M37.13 130.36C38.9 130.5 40.1 129 40.5 127.1C40.9 127.6 41.2 128.3 41.45 128.8C40.5 130.6 38.7 131.8 37.13 130.36Z',
   peak:[[42.7,117.1,0],[42,122,.23],[40.3,126.4,.3],[38.8,128.8,.08],[38.1,129.3,0]],x:38,y:128},
  'default-right':{
   face:'M100.7 119.1C102.4 124.8 104.5 131.7 105.1 137.7C106.4 136.2 107.2 133.3 107 130.7C108.3 134.1 107.2 137.8 105.1 138.6C104.2 134.9 102.4 130.2 100.7 119.1Z',
   inner:'M105.1 137.7C106.9 137.6 108.2 134.6 108.1 131.7C108.7 135.1 107.4 138.6 105.1 138.6Z',
   peak:[[101.8,123.6,0],[103.7,130.1,.23],[105.1,134.7,.29],[105.5,136.6,0]],x:103,y:133},
 }[id];
 if(!spec)return '';
 const key='gpt-r11-'+id+'-turned-facing';
 return g(key,`<defs><linearGradient id="${key}-silk" gradientUnits="userSpaceOnUse" x1="${spec.x}" y1="${spec.y}" x2="${spec.x+5}" y2="${spec.y+2}"><stop stop-color="#8f6fa5"/><stop offset=".22" stop-color="#b79bcb"/><stop offset=".49" stop-color="#f4e7fa"/><stop offset=".72" stop-color="#e5cfef"/><stop offset="1" stop-color="#aa88c0"/></linearGradient></defs>`+
  p(spec.face,`url(#${key}-silk)`)+p(spec.inner,'#8c6a9f')+
  brush(key+'-bent-peak',spec.peak,'#fff6ff',.94));
}

export function gptR11GroundedFacing(){
 const key='gpt-r11-grounded-folded-front-hem';
 return g(key,
  '<defs><linearGradient id="gpt-r11-hem-face" gradientUnits="userSpaceOnUse" x1="105" y1="209" x2="111" y2="216"><stop stop-color="#d9c2e5"/><stop offset=".27" stop-color="#f9effa"/><stop offset=".55" stop-color="#e5cfee"/><stop offset=".8" stop-color="#b79acb"/><stop offset="1" stop-color="#9a7ab0"/></linearGradient></defs>'+
  // One broad collapsing fold turns forward into two unequal smaller returns.
  // The pocket is a surface with height, not an extra ornamental parallel band.
  p('M101.9 210.6C104.7 210.9 105.8 208.7 108.2 209.5C110.5 210.3 110.2 213.6 112.6 214.3C113.7 214.7 115.1 214.5 116.4 214.4C114.2 215.4 111.8 216.4 109.2 215.6C107.8 215.2 108.2 213.3 106.7 212.8C105.2 212.2 103.6 212 101.9 210.6Z','url(#gpt-r11-hem-face)')+
  p('M107 213.2C108.8 212.9 109.6 214.1 111 214.5C112.6 215.1 114.6 214.8 116.4 214.4C114.2 215.4 111.8 216.4 109.2 215.6C108.5 215.4 108.3 214.5 108 214C107.7 213.6 107.4 213.3 107 213.2Z','#9e7cb3','none',0,'opacity=".82"')+
  p('M120.2 212.9C122.6 210.9 124.4 210.6 126.2 212.1C124 211.7 123 213.1 121.3 213.9C120 214.4 118.9 214.3 118.1 214.1C119 213.9 119.6 213.5 120.2 212.9Z','#b99acd')+
  fold(key+'-load-valley',[[105.2,197.1,0],[106.3,202.3,.36],[108.9,207.4,.72],[108.2,209.5,.53],[108.8,212.5,0]],{shadow:'#c6a7d6',deep:'#a381b7',light:'#fff7ff'})+
  brush(key+'-fold-front-peak',[[103.2,210.4,0],[106.1,210,.17],[107.6,210.6,.26],[108.3,212,.1],[109.1,213,0]],'#fff8ff',.98)+
  l('M120.2 213.2C121.6 212.3 123.2 211.9 124.5 212.2','#fff6ff',.24));
}

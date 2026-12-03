import {path as p,line as l,brush,fold,group as g} from '../../fashion-brushwork.mjs';

export function gptR09BodiceSurface({standardTurn=false}={}){
 const defs='<defs><linearGradient id="gpt-r09-silk-body" gradientUnits="userSpaceOnUse" x1="54" y1="78" x2="85" y2="86"><stop stop-color="#cbb8dc"/><stop offset=".21" stop-color="#eee3f4"/><stop offset=".44" stop-color="#fffafd"/><stop offset=".72" stop-color="#f1e8f5"/><stop offset="1" stop-color="#c7b1d8"/></linearGradient><linearGradient id="gpt-r09-underbust" gradientUnits="userSpaceOnUse" x1="70" y1="77" x2="70" y2="83"><stop stop-color="#a78eba"/><stop offset=".44" stop-color="#d2bfdf"/><stop offset="1" stop-color="#f4ebf8" stop-opacity="0"/></linearGradient><linearGradient id="gpt-r09-waist-turn" gradientUnits="userSpaceOnUse" x1="59" y1="88" x2="82" y2="94"><stop stop-color="#af95c2"/><stop offset=".25" stop-color="#e2d4eb"/><stop offset=".56" stop-color="#fff9ff"/><stop offset=".82" stop-color="#e8daef"/><stop offset="1" stop-color="#ad91c1"/></linearGradient></defs>';
 return g('gpt-r09-cut-and-loaded-bodice',defs+
  p('M52 55H88V109H52Z','url(#gpt-r09-silk-body)')+
  p('M63.9 62.1C61.3 66.4 58.5 68.8 58.4 72.3C58.2 75.6 61.5 77.5 65.2 78.2C62.5 78.1 59.4 77.4 57.6 75.1C54.9 71.4 58.8 66.8 63.9 62.1Z','#cbb4dc')+
  p('M77.7 62.4C79 66.3 82.5 68.9 83 72.1C83.4 75.1 80.9 77.1 77.1 78.1C80.9 78.2 84.9 75.8 84.3 72.3C83.7 68.9 80.5 65.9 77.7 62.4Z','#c2a9d4')+
  p('M58.7 74.4C62.5 77.7 66.1 78.7 70.2 78.5C74.2 78.3 78.1 77.7 81.2 75.6C80 78.7 75.9 80.5 71.2 81C65.1 81.7 61 79.7 58.7 74.4Z','url(#gpt-r09-underbust)')+
  p('M60.1 81.1C63.3 83.8 67.4 84.7 71.6 84.4C75.2 84.2 77.5 83.6 79.8 82.1C78.7 87.1 78.3 90.2 80.1 94C82.3 98.1 83.3 101.2 82.4 104.4C75.7 107.8 65.1 106.2 58.1 104.1C60 98.4 61.9 94.8 61.6 90.6C61.4 86.8 60.5 84.8 60.1 81.1Z','url(#gpt-r09-waist-turn)')+
  fold('gpt-r09-left-side-waist-load',[[59.8,84,0],[62,88.2,.31],[65.7,90.5,.42],[69.7,91.1,0]],{shadow:'#c0a5d3',deep:'#a68ab9',light:'#fffaff'})+
  fold('gpt-r09-right-waist-load',[[79.3,88.9,0],[76.5,92.6,.4],[72.6,94.7,.57],[67.5,95.4,.17],[64.7,95.1,0]],{shadow:'#bba0ce',deep:'#9d80b2',light:'#fffaff'})+
  fold('gpt-r09-hip-release',[[58.8,98,0],[62.7,100.1,.35],[67,100.7,.25],[71.4,100.2,0]],{shadow:'#d0badf',deep:'#b299c6',light:'#fffaff'})+
  brush('gpt-r09-lace-pull-left',[[62.1,71.9,0],[64.2,73,.13],[66.6,73.4,.04],[67.7,73.2,0]],'#fffaff',.92)+
  brush('gpt-r09-lace-pull-right',[[77.3,72.4,0],[75.5,74.1,.13],[72.8,75,.025],[71.9,75.1,0]],'#fffaff',.95)+
  l('M60.6 88C62.2 89.3 63.9 89.9 65.7 90.2M76.7 94C75.1 94.8 73.5 95.3 71.9 95.4M59.9 102.2C62.2 103.1 64.2 103.5 66.3 103.7','#bba2ce',.19)+
  (standardTurn?p('M62.1 66.5C60.6 68.6 59.5 70.8 59.8 72.9C60.1 74.4 61.4 75.4 63.2 76C60.3 75.5 58.7 74 59 71.8C59.4 69.8 60.6 67.9 62.1 66.5Z','#bca1d1','none',0,'opacity=".61"'):''));
}
export function gptR09HangingReturn(id,x,y){
 const side=/(?:right|cloud)/.test(id)?1:-1;
 return g('gpt-r09-'+id+'-open-bell-return',
  '<defs><linearGradient id="gpt-r09-'+id+'-sleeve-inner" x1="0" y1="0" x2="1" y2=".2"><stop stop-color="#816295"/><stop offset=".45" stop-color="#aa89be"/><stop offset="1" stop-color="#d9c0e7"/></linearGradient></defs>'+
  p('M-2.5-3C-.9.1 1.5.7 3.4-2.8C3.1.6 1.9 3.1-.2 5C-1.9 5.9-2.9 1.7-2.5-3Z','url(#gpt-r09-'+id+'-sleeve-inner)')+
  p('M-2.5-2.2C-1.3 1.8 .8 3 3.1-.8C1.9 3.4 .3 5-1.1 4.2C-2.4 3.2-2.8.8-2.5-2.2Z','#e7d4ef')+
  p('M.2 5C1.3 9.1 3 13 3.6 17.2C4.2 21.5 3.7 25.9 5.5 29.5C3.1 27.2 2.6 23.4 2.7 19.7C2.8 14.1.8 10.8.2 5Z','#9472aa','none',0,'opacity=".62"')+
  brush('gpt-r09-'+id+'-folded-bell-light',[[.9,7.4,0],[2.5,12.9,.19],[3.6,18.4,.22],[3.7,22.4,.04],[4.4,25.3,0]],'#fff8ff',.93)+
  l('M-2.2-1.7C-1 1.6.9 2.1 2.6-.2','#fff7ff',.26),`translate(${x} ${y}) scale(${side} 1)`);
}
export function gptR09HemDepth(){
 return g('gpt-r09-front-grounded-hem-returns',
  p('M105.9 212.5C108.2 211.5 110.1 211.8 111.8 212.7C109.3 212.3 108.1 213.4 106.8 214.4C107.6 213.4 106.8 212.7 105.9 212.5Z','#a78cbb','none',0,'opacity=".55"')+
  p('M124.1 209.8C125.2 209.5 126.5 210 127.4 210.8C125.8 210.3 124.8 210.8 124 211.8L123.2 212.5C123.9 211.6 124.4 210.7 124.1 209.8Z','#b49ac8','none',0,'opacity=".60"')+
  l('M107.3 212.4C108.6 212 109.7 212.2 110.5 212.5M124.1 210.4C125 210.1 125.8 210.3 126.5 210.6','#fff7ff',.19));
}
export function gptR09UpperCurl(source){
 const id='gpt-r09-right-chest-curl-source';
 const b=(n,k,c,a)=>brush('gpt-r09-'+n,k,c,a);
 return `<g id="${id}">${source}</g><defs><mask id="${id}-alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226" style="mask-type:alpha"><use href="#${id}"/></mask></defs><g mask="url(#${id}-alpha)">`+
  b('upper-curl-valley',[[84.2,55.2,0],[82.3,59.5,.24],[79.8,63.4,.45],[80.5,67.2,.27],[83,69.7,0]],'#a98cbb',.81)+
  b('upper-curl-turned-face',[[83.8,57.3,0],[81.7,61.1,.31],[81,64.9,.48],[82.6,67.9,.21],[84.4,70.6,0]],'#e8d8f0',.92)+
  b('upper-curl-short-peak',[[83.4,58.3,0],[82,61,.12],[81.7,63.4,.09],[82,64.7,0]],'#fffaff',.96)+
  b('upper-curl-return-peak',[[82.3,66.1,0],[83.4,68.2,.095],[84.6,70.3,.04],[84.8,71.8,0]],'#fffaff',.94)+
  b('upper-curl-rooted-fibre',[[85.2,53.5,0],[84.2,57.1,.045],[82.6,60.2,.06],[82.1,62.4,0]],'#c3a9d4',.86)+
  b('upper-curl-unequal-fork',[[80.2,64.2,0],[80.7,67.1,.055],[82.5,69.7,.025],[83.2,72.3,0]],'#b397c9',.83)+'</g>';
}

import {brush,fold,path as p,group as g,clip} from '../../fashion-brushwork.mjs';
import {namespace} from '../../fashion-character.mjs';

export function gptR08Silver(hex){
 const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
 // Preserve the native high-value differences formerly clipped above 190.
 const v=Math.pow((rgb[0]*.23+rgb[1]*.65+rgb[2]*.12)/255,.88);
 const stops=[[147,126,169],[187,169,205],[221,206,234],[244,235,250],[255,251,255]];
 const f=Math.min(3.999,v*4),i=Math.floor(f),t=f-i;
 return '#'+stops[i].map((n,j)=>Math.round(n+(stops[i+1][j]-n)*t).toString(16).padStart(2,'0')).join('');
}
function insideAlpha(id,source,paint){
 return source+g(id,`<defs><mask id="${id}-alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226" style="mask-type:alpha">${namespace(source,id+'-alpha-source')}</mask></defs><g mask="url(#${id}-alpha)">${paint}</g>`);
}
export function gptR08RootedHair(front,back){
 const b=(name,knots,color,a=1)=>brush('gpt-r08-'+name,knots,color,a);
 const crown=
  b('part-valley',[[69.8,22.1,0],[66.8,23.4,.23],[63.6,27.7,.36],[61.7,32.9,.14],[60.7,35.8,0]],'#ac94bf',.68)+
  b('left-root-fibre',[[68.9,22.7,0],[65.1,26,.035],[62.8,30.8,.065],[62.4,34,.02],[63.3,37.2,0]],'#fffaff',.94)+
  b('left-split-root',[[67.5,24,0],[63.9,28.6,.05],[61.9,33.1,.035],[61.3,37.1,0]],'#b69fc9',.74)+
  b('right-part-return',[[72,22.6,0],[76.7,26.7,.17],[79.4,31.4,.34],[80.1,36,.09],[80.8,39.4,0]],'#b59ac7',.7)+
  b('right-root-peak',[[73.1,23.6,0],[76.8,27.6,.045],[78.7,31.2,.075],[79.1,34.1,0]],'#fffaff',.95)+
  b('right-root-fork',[[78.5,31.7,0],[79.7,35.6,.04],[80.1,39,.02],[81.5,41.9,0]],'#f8effc',.89);
 const rear=
  b('rear-left-root-valley',[[54.8,43.9,0],[51.5,54.7,.26],[48.1,65.9,.45],[47.6,74.2,.22],[49.1,80.3,0]],'#a68bb9',.66)+
  b('rear-left-outer-peak',[[52.8,51.1,0],[49.4,61.3,.075],[47.9,69.2,.1],[48.1,72.8,0]],'#fffaff',.93)+
  b('rear-left-merged-fibre',[[51.9,54.4,0],[49.3,66,.045],[49.2,73.4,.06],[50.5,78.1,0]],'#c4add4',.77)+
  b('rear-left-return-valley',[[49.4,94.2,0],[43.4,106.8,.32],[36.8,118.3,.6],[31.6,130.2,.27],[30.8,137.4,0]],'#ac90c0',.72)+
  b('rear-left-return-peak',[[44.5,105.7,0],[38.7,116.3,.065],[34.6,126.1,.11],[33.2,131.2,0]],'#fffaff',.94)+
  b('rear-left-split-tip',[[33.8,128.7,0],[30.5,137.6,.05],[27.3,144.6,.04],[25.1,147.5,0]],'#f9f0fd',.88)+
  b('rear-left-tip-return',[[30.4,137.1,0],[28.9,143.6,.055],[27.9,149.8,0]],'#baa0cd',.77)+
  b('rear-right-root-valley',[[86.8,44.5,0],[91.2,55.8,.32],[94.2,67.8,.47],[93.8,76.2,.12],[91.1,81.8,0]],'#a78cba',.67)+
  b('rear-right-root-peak',[[89.1,49.8,0],[92.1,59.4,.075],[93.1,66.5,.11],[92.8,71.1,0]],'#fffaff',.94)+
  b('rear-right-fibre-join',[[90.7,55.1,0],[92,64.7,.04],[91.8,72.3,.065],[90.3,77.5,0]],'#c6afd6',.76)+
  b('rear-right-turn-valley',[[96.9,91.4,0],[101.6,103.1,.32],[104.6,115.2,.57],[103.9,126.3,.23],[102.1,132.9,0]],'#ad92bf',.73)+
  b('rear-right-turn-peak',[[101.4,102.8,0],[103.2,111.5,.085],[103.7,118.4,.12],[103.1,122.7,0]],'#fffaff',.94)+
  b('rear-right-return-split',[[102.9,124.7,0],[101.7,131.4,.055],[102.1,139.6,.035],[104,145.3,0]],'#f9f1fd',.89)+
  b('rear-right-inner-fibre',[[101.6,129.5,0],[100.8,137.4,.06],[102,143.2,.025],[104.1,147.3,0]],'#b99fcc',.79);
 return {front:insideAlpha('gpt-r08-crown-fibres',front,crown),back:insideAlpha('gpt-r08-rear-rooted-fibres',back,rear)};
}
export function gptR08SleeveCavity(id,boundary,x,y){
 const d=`M${x-2.6} ${y+1}C${x-1.9} ${y+4.1} ${x+.2} ${y+5.3} ${x+2.7} ${y+3.2}C${x+1.6} ${y+7} ${x-.2} ${y+9.6} ${x-1.6} ${y+14.4}C${x-2.8} ${y+18.5} ${x-2.7} ${y+23.5} ${x-5.1} ${y+28.1}C${x-3.7} ${y+21.8} ${x-4} ${y+16.5} ${x-2.3} ${y+11.7}C${x-1.1} ${y+7.9} ${x-1.8} ${y+4.8} ${x-2.6} ${y+1}Z`;
 return g('gpt-r08-'+id+'-sleeve-cavity',clip('gpt-r08-'+id+'-cavity-boundary',boundary,
  p(d,'#9678ab','none',0,'opacity=".62"')+
  brush('gpt-r08-'+id+'-sleeve-fold-peak',[[x-1.9,y+4,0],[x-.9,y+7,.13],[x-2.1,y+13,.17],[x-2.9,y+17,.04],[x-3.1,y+20,0]],'#fff9ff',.92)+
  brush('gpt-r08-'+id+'-sleeve-lower-return',[[x-3.7,y+20,0],[x-3.5,y+24,.16],[x-5,y+28,.22],[x-6.2,y+30.5,0]],'#e8d7f1',.88)));
}
export function gptR08BodiceStress(){
 return g('gpt-r08-body-following-silk-pressure',
  p('M59.9 83.9C62.4 87.1 65.6 89.7 69.2 90.5C66.3 90.3 63.5 89.2 61.7 87.9C61.3 90.1 60.7 92.2 59.7 94.2C60.5 89.6 60.3 87.6 59.9 83.9Z','#a78eb9','none',0,'opacity=".56"')+
  p('M79.1 90.8C77.6 94.8 74.7 97.6 70.8 99.8C75.2 98.4 78 96.3 80.1 94.7C80.9 97.2 81.3 99 81 101.1C82.5 96.4 80.9 93 79.1 90.8Z','#ad95be','none',0,'opacity=".57"')+
  brush('gpt-r08-waist-pull-peak',[[60.4,96.1,0],[64.1,97.5,.14],[68.8,97.1,.12],[72.1,95.6,0]],'#fff9ff',.94)+
  brush('gpt-r08-hem-contact',[[57.1,103.7,0],[63.9,105.5,.18],[72.2,106.1,.23],[79.6,105,.09],[83.2,103.7,0]],'#8f75a5',.66));
}
export function gptR08CurtainDepth(id){
 if(id!=='left')return '';
 return g('gpt-r08-left-curtain-gravity-channels',
  fold('gpt-r08-left-inner-gravity',[[56.6,121.7,0],[54.2,136.4,.39],[49.7,154.8,.94],[45.5,173.4,1.13],[40.5,189.7,.63],[35.1,203.8,0]],{shadow:'#b49ac7',deep:'#9679ac',light:'#fff6ff'})+
  fold('gpt-r08-left-released-gravity',[[49.6,137.9,0],[45.8,155.2,.37],[40.1,175.6,.66],[34.4,191.7,.32],[29.9,204.7,0]],{shadow:'#ceb8df',deep:'#b39ac7',light:'#fdf4ff'}));
}

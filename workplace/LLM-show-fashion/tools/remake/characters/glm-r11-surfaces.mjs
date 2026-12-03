import {namespace} from '../../fashion-character.mjs';
import {path as p,line as l,group as g,clip,tress} from '../../fashion-brushwork.mjs';

// Complete source alpha/outer selectors and rigid fall placements belong to
// glm-materials. R11 replaces their interior paint, rather than stacking more
// narrow lines over the unresolved wide native reflection bands.
export function glmR11FallPaint(id,source){
 const right=id.includes('right'),k='glm-r11-rooted-fall-'+id;
 const centres=right?[
  [[78.7,28,.1],[79.1,46,2],[78.8,67,2.1],[78.3,91,1.5],[82,109,.02]],
  [[79.8,29,.1],[83,48,2.6],[84.4,70,3],[83.6,94,2.5],[86.7,110,.02]],
  [[81.7,30,.05],[86.9,50,2.6],[90.1,73,2.8],[89.3,93,2.5],[89.6,111,.02]],
  [[85.6,34,.05],[91.1,54,2],[95,77,2.1],[94.1,95,1.5],[91.4,109.8,.02]],
  [[89,42,.05],[94.1,63,1.5],[98.3,82,1.2],[97.3,97,.9],[93.1,108,.01]],
 ]:[
  [[61.8,28,.1],[60.9,47,2],[61.5,69,2.2],[62.2,91,1.5],[55.1,112,.02]],
  [[59,29,.1],[56.9,47,2.5],[55.6,68,3],[54.9,91,2.7],[52.2,113,.02]],
  [[56.7,31,.05],[53,50,2.6],[49.6,73,2.7],[48.6,95,2.4],[51.1,112,.02]],
  [[54.1,35,.05],[49.6,54,1.8],[44.5,78,2.2],[43.5,97,1.8],[48.5,111,.02]],
  [[50.9,41,.05],[46.4,62,1.4],[40.5,85,1.5],[40.5,99,1],[46.4,110,.01]],
 ];
 const c={base:'#222630',mid:'#343542',shadow:'#111923',edge:'#141a23',light:'#6c6177',glint:'#a398ab'};
 let paint=p('M32 24H106V117H32Z','#20232e');
 for(const [i,knots]of centres.entries())paint+=tress(k+'-lock-'+i,knots,c,{density:[24,32,29,23,17][i],shine:[.18,.27,.22,.3,.17][i]});
 // Interrupted, curved peaks live on one side of a lock. Dark valleys open
 // at different heights; no straight full-length silver ribbon is retained.
 paint+=right?
  l('M84.1 45C85 55 86.9 63 87.8 69M89.6 78Q90.3 88 88.8 94M92.8 91Q92.4 101 89.7 106.8','#a599ad',.12,'stroke-opacity=".55"')+
  p('M85.9 60C88.7 70 89.2 81 87.8 91C88.1 81 86.9 71 85.9 60Z','#111823'):
  l('M55.4 46Q53.9 57 52.6 63M49.5 73Q46.8 83 46.5 90M45.5 96Q45.5 104 49.2 109','#a599ad',.12,'stroke-opacity=".55"')+
  p('M53.2 61C51.4 73 47.6 82 47.3 92C46.4 83 50.2 72 53.2 61Z','#111823');
 return g(k,`<defs><mask id="${k}-alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226">${namespace(source.replace(/#[a-f\d]{6}/gi,'#ffffff'),k+'-native-boundary')}</mask></defs><g mask="url(#${k}-alpha)">${paint}</g>`);
}

// Native1/8/9 deltoid/clavicle short planes guide these new skin surfaces.
// Paint is clipped to the actual torso; original bra, neck, arms and joints
// retain their registration. Only visible skin zones are repainted.
export function glmR11Thorax(source){
 const planes=
  p('M55.7 60.5C57.8 59.1 60 58.9 62.7 59.9C60.9 60 59.2 60.8 58.5 62.4L57.5 65.8C56.8 64.4 56.5 62.6 55.7 60.5Z','#f5c4a6')+
  p('M57.1 61.3C57.6 62.8 57.8 64.3 57.6 65.8C56.5 65.3 56.1 63.1 56.5 61.9Z','#fff5e6')+
  p('M62 60.7Q66.2 60.4 68.9 62.8Q65.1 61.7 62 60.7Z','#e9b296','none',0,'opacity=".64"')+
  p('M73.7 61.4C76 60.6 78.8 61.2 80.3 63.3L79.7 65C78.6 62.9 76.2 62.3 73.7 61.4Z','#efba9e')+
  p('M58.4 81.4Q59.3 84.8 57.5 87.8L56.5 88.2Q57.5 84.2 58.4 81.4Z','#f4c0a1')+
  l('M59.1 60.4Q60.5 60 61.7 60.4M76.4 62Q77.8 62.2 78.8 63.2','#fff6e8',.22);
 return source+`<defs><mask id="glm-r11-native-torso-alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226">${namespace(source.replace(/#[a-f\d]{6}/gi,'#ffffff'),'glm-r11-native-torso-boundary')}</mask></defs><g mask="url(#glm-r11-native-torso-alpha)">`+clip('glm-r11-thorax-short-turns','M54 59.8H83V66H54ZM55 81H61V88.5H55Z',g('glm-r11-shoulder-chest-planes',planes))+'</g>';
}

export function glmR11BookShoulder(){
 return g('glm-r11-book-deltoid-turn',
  p('M80.4 60.5C83.1 61.2 84.8 64.1 85.7 67.4C84.3 66 83.5 65.4 82.2 65.7C82 63.8 81.3 62 80.4 60.5Z','#efb899')+
  p('M80.5 61C82.1 61.7 83.5 63.6 84.1 65.1C82.5 64.5 82.2 64.2 81.8 64.6Z','#fff6e7')+
  p('M85.3 68.6Q86.6 71.2 87.1 73.6Q85.4 72 85.3 68.6Z','#efb899','none',0,'opacity=".65"'));
}

// New short loaded cotton returns, following wrist -> elbow -> sleeve head.
// Same drawing is used for the actual book sleeve and its foreground replay.
export function glmR11BookSleeve(){
 let s=p('M69.7 88.18C73.3 90.04 76.2 90.74 80.5 90.43C77.14 91.58 74.15 92.01 71.45 90.82C70.24 90.26 69.32 89.08 68.56 88.16Z','#baabc6')+
  l('M71.6 90.59C74.2 91.62 76.6 91.14 79 90.61','#8d799e',.18)+
  p('M71.8 82.2C75.1 83.7 78.6 83.8 82.2 82.7C80.6 84.4 77.9 85.2 75.6 84.4Z','#b1a0be')+
  p('M77.4 85.2C82.9 85.6 87.4 84.1 89 81.3C88.9 84.7 86.6 86.3 82.8 86.5C80.6 86.6 78.9 85.9 77.4 85.2Z','#e5dae9')+
  p('M86.2 67.4C86.7 71.6 88.5 75.4 89.6 77.6C87.5 76.2 85.6 72.2 85.9 69Z','#a693b5','none',0,'opacity=".7"')+
  p('M87.8 73.1C88.4 76.2 90 78.9 91.8 80.8C91.3 78.1 89.3 76.3 87.8 73.1Z','#fffdfc')+
  l('M72.1 82.9Q74 83.6 75.5 83.8M84.7 85.8Q87 85.6 88.2 84.5','#8d779c',.18);
 // Sewn two-row lace follows the forearm curve, stopping before the elbow.
 for(let i=0;i<18;i++){
  const x=70.3+i*.88,y=87.2+.075*(x-70.3),h=[.64,.9,.72,1.03][i%4];
  s+=g('glm-r11-book-lace-'+i,l(`M-.35 0Q-.5 ${h*.7} 0 ${h}Q.5 ${h*.7} .35 0M0 ${h}V${h+.3}`,'#85708f',.11)+l('M-.29 .03Q0-.31.29.03','#fffdfc',.15),`translate(${x} ${y}) rotate(5)`);
 }
 return g('glm-r11-cotton-pressure-and-lace',s);
}

export function glmR11CuffLace(id){
 let s=l('M-4.9-.15Q0-1.05 4.4-.25','#a28daf',.13);
 for(let i=0;i<15;i++){
  const x=-4.6+i*.62,y=-.33-.55*Math.sin(i/14*Math.PI),h=[.52,.75,.63][i%3];
  s+=g('glm-r11-cuff-lace-'+id+'-'+i,
   p(`M0 0Q-.35 ${h*.38} 0 ${h}Q.35 ${h*.38} 0 0Z`,'#8d779b')+
   l(`M-.2-.04Q0-.28.2-.04M-.18 ${h*.3}Q0 ${h+.04} .18 ${h*.3}`,'#fffdfc',.1),`translate(${x} ${y}) rotate(${(i-7)*2.4})`);
 }
 return g('glm-r11-layered-sewn-cuff-'+id,s);
}

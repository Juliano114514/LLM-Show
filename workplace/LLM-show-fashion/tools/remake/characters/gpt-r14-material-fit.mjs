import {path as p,line as l,brush,group as g} from '../../fashion-brushwork.mjs';

// Own narrow bias binding and slider, measured against the original JPG
// chest/shoulder crop. All paint belongs inside the existing bodice cut.
export function gptR14ChestBinding(){
 const key='gpt-r14-loaded-chest-bias-binding';
 return g(key,
  `<defs><linearGradient id="${key}-satin" gradientUnits="userSpaceOnUse" x1="79.6" y1="72" x2="83.8" y2="72.8"><stop stop-color="#9d83b3"/><stop offset=".32" stop-color="#d3bfe0"/><stop offset=".55" stop-color="#fff7ff"/><stop offset=".8" stop-color="#c4acd4"/><stop offset="1" stop-color="#997eac"/></linearGradient></defs>`+
  p('M75.8 57.5L79.2 61.6C79.1 65.4 83.1 68 83.8 71.8C84.2 74.4 82.4 76.7 80.6 78.1C80.3 81.7 78.9 85 79.7 88.1L80.8 89.7C79.8 85.3 81.3 82.3 81.9 78.9C84.5 76.9 85.5 74.3 84.8 71.3C83.9 67.4 80.3 64.6 80.1 61.1L76.4 57.3Z',`url(#${key}-satin)`,'#8f749f',.18)+
  l('M76.6 58.5L79.5 61.7C79.6 65.2 83.7 68.2 84.1 71.9C84.5 74.4 82.7 76.7 81.1 78.4C80.7 81.6 79.8 84.5 80 86.6','#fff8ff',.22)+
  p('M81.6 68.2C80.6 69.9 77.9 71.1 74.9 71.9C78.5 71.7 81.1 70.7 82.4 69.2Z','#c1a5d2')+
  brush(key+'-upper-load',[[81.7,68.7,0],[79.7,70.2,.14],[77,71.1,.1],[74.9,71.7,0]],'#fff6ff',.93)+
  p('M80.7 78.1C78.7 79.7 76.5 80.2 74.6 80.4C76.8 81.2 79.4 80 80.7 78.1Z','#ccb3dc')+
  l('M81.2 78.4C80.4 79.9 78.9 80.8 77.2 81.2','#fdf5fe',.19)+
  p('M76.1 58.8L77.5 58.05L79.22 60.68L77.63 61.5Z','#d2c0de','#8a719d',.19)+
  p('M76.55 58.95L77.42 58.48L78.72 60.5L77.83 60.98Z','#fbf4ff','#b49cc5',.12)+
  l('M76.5 59.2L78.1 61.1','#b89fc8',.28));
}

// A folded facing has a separate reverse and a short closing lip. The
// existing sleeve silhouettes and cuff contacts are intentionally retained.
export function gptR14SleeveFacing(id){
 const s={
  'standard-cloud':{
   face:'M100.4 116.7C102.4 119.7 105.8 124 108.45 132.12C106.4 131.9 103.2 130.5 101.5 127.4C102.6 127.8 103.7 128.1 104.4 128.2C103.6 123.7 101.7 120.7 100.4 116.7Z',
   reverse:'M101.5 127.4C103.2 129.1 105.6 130.4 107.7 130.9L108.45 132.12C105.6 131.9 102.8 130.4 101.5 127.4Z',
   cavity:'M101.4 120.3C103.6 123.6 104.3 125.8 104.4 128.2C102.5 126.7 101.8 123.5 101.4 120.3Z',
   peak:[[101.4,119.5,0],[103.2,123.5,.18],[104.7,127,.27],[106.3,130,.11],[107.6,131.2,0]],x:102,y:125},
  'default-right':{
   face:'M101.1 119.6C103.5 125.2 105.4 131.9 105.1 138.6C108.1 137.9 109.1 134.6 108.1 130.4C107.7 133.3 107.1 134.8 106.4 135.5C105.9 129.8 103.6 123.5 101.1 119.6Z',
   reverse:'M105.1 137.5C106.4 136.6 107.7 134.1 108.1 130.4C109.1 134.6 108.1 137.9 105.1 138.6Z',
   cavity:'M104.2 126.5C105.9 129.7 106.4 132.8 106.4 135.5C105.2 133.5 104.9 130 104.2 126.5Z',
   peak:[[102,122.3,0],[104,127.7,.17],[105.4,132.6,.28],[105.8,135.9,.12],[105.5,137.6,0]],x:104,y:132}
 }[id];if(!s)return '';
 const key='gpt-r14-'+id+'-finite-facing';
 return g(key,`<defs><linearGradient id="${key}-silk" gradientUnits="userSpaceOnUse" x1="${s.x-1}" y1="${s.y}" x2="${s.x+4}" y2="${s.y+1}"><stop stop-color="#b39bc9"/><stop offset=".31" stop-color="#e1cdeb"/><stop offset=".5" stop-color="#fff3ff"/><stop offset=".72" stop-color="#d3b6e0"/><stop offset="1" stop-color="#9a79af"/></linearGradient></defs>`+
  p(s.face,`url(#${key}-silk)`)+p(s.cavity,'#ae8cc2')+p(s.reverse,'#8c6c9f')+
  brush(key+'-bent-peak',s.peak,'#fff7ff',.98));
}

// Two short concave occlusions and unequal fibres at the left curl turns;
// the R13 right mother and all rigid roots/alpha/tip junctions are retained.
export function gptR14LeftCurlTurns(key){
 const fibres=[
  [[56.5,44.7,0],[57,50.8,.035],[56.9,55.3,.06],[55.2,61.6,.045],[53.8,64.5,0]],
  [[57.2,47.2,0],[57.9,53.9,.045],[56.3,60.7,.065],[54.1,65.3,.035],[52.5,69.1,0]],
  [[54.8,62.7,0],[52.1,68.4,.045],[50.3,73.5,.07],[50.3,77,.035],[51.2,79.1,0]],
  [[52.8,67.5,0],[50.9,72.1,.045],[50.6,76.2,.065],[52.4,80.2,.035],[54.1,82.7,0]],
  [[49.8,72.3,0],[49.3,76,.055],[50.3,79.2,.08],[52.1,82,.04],[53.9,84.1,0]],
  [[52,80.4,0],[54.5,84.4,.06],[56.3,88.1,.09],[56.6,91,.035],[55.8,94.2,0]],
  [[53.2,82.8,0],[55.1,86.4,.055],[56,89.4,.075],[55.8,92.7,.035],[54.5,96.5,0]],
  [[55.6,86.6,0],[57,89.1,.04],[56.9,92.1,.065],[55.7,95.6,0]]
 ];
 return g(key+'-r14-short-valleys',
  p('M53.1 64.3C51.5 67.6 49.8 70.2 49 74.3C48.9 76.7 49.8 78.1 51.1 79.8C48.8 78.5 47.8 76.5 48.4 73.7C49 70.1 51.4 66.1 53.1 64.3Z','#9675ac','none',0,'opacity=".67"')+
  p('M52.4 80.3C54 82.9 56.4 85.2 57.4 88.2C58 90 57.8 92 56.8 93.8C57 90.3 55.8 87.6 54 85.3C53.1 84 52.6 82.4 52.4 80.3Z','#a182b5','none',0,'opacity=".72"')+
  brush(key+'-r14-upper-turn-peak',[[54.5,63.7,0],[52.8,67.2,.08],[50.8,71.9,.15],[50.2,74.6,.06],[50.4,76.3,0]],'#fff8ff',.94)+
  brush(key+'-r14-lower-turn-peak',[[52.7,82.5,0],[54.4,85.1,.09],[55.2,87.1,.13],[55.6,89.8,0]],'#f7e8ff',.92)+
  fibres.map((a,i)=>brush(key+'-r14-dividing-fibre-'+i,a,['#f5e5fd','#b99bcf','#ddc7eb'][i%3],.88)).join(''));
}

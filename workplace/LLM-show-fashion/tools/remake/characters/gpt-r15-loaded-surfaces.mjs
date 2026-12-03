import {path as p,line as l,brush,group as g} from '../../fashion-brushwork.mjs';

// R14 exact native1015358 hem pockets /1018139 layered short returns and
// the original GPT JPG long front drape. This new opaque cloth surface is
// clipped by the retained own curtain; no slit, foot or waist cut is moved.
export function gptR15LoadedCurtain(){
 const key='gpt-r15-weighted-right-front-cloth';
 return g(key,
  `<defs><linearGradient id="${key}-blend" gradientUnits="userSpaceOnUse" x1="0" y1="121" x2="0" y2="139"><stop stop-color="black"/><stop offset="1" stop-color="white"/></linearGradient><mask id="${key}-join" maskUnits="userSpaceOnUse" x="64" y="120" width="70" height="98"><path d="M64 120H134V218H64Z" fill="url(#${key}-blend)"/></mask><linearGradient id="${key}-base" gradientUnits="userSpaceOnUse" x1="87" y1="125" x2="106" y2="214"><stop stop-color="#f8f0f7"/><stop offset=".53" stop-color="#eee2f0"/><stop offset="1" stop-color="#dfcce7"/></linearGradient><linearGradient id="${key}-face" gradientUnits="userSpaceOnUse" x1="84" y1="170" x2="106" y2="176"><stop stop-color="#bca2cd"/><stop offset=".23" stop-color="#e7d7ec"/><stop offset=".55" stop-color="#faf3fa"/><stop offset=".82" stop-color="#e9d9ed"/><stop offset="1" stop-color="#c9b1d7"/></linearGradient><linearGradient id="${key}-valley" gradientUnits="userSpaceOnUse" x1="87" y1="176" x2="96" y2="174"><stop stop-color="#a68ab9"/><stop offset=".31" stop-color="#b99cc9"/><stop offset=".7" stop-color="#d7c0e1"/><stop offset="1" stop-color="#e9d9ef"/></linearGradient><linearGradient id="${key}-outer" gradientUnits="userSpaceOnUse" x1="102" y1="186" x2="118" y2="186"><stop stop-color="#e8d9ec"/><stop offset=".45" stop-color="#fcf5fc"/><stop offset="1" stop-color="#bca1ce"/></linearGradient></defs>`+
  `<g mask="url(#${key}-join)">`+
  p('M64 120H134V218H64Z',`url(#${key}-base)`)+
  // The narrow waist load spreads across a broad facing, then collapses
  // differently at the grounded front and the released outer curtain.
  p('M85.7 116.7C87.5 137.2 83.5 149.4 85.6 166.3C87.4 182.5 96.5 199.5 111.2 211.4C101.6 207.9 93.5 200.7 87.7 191.8C80.5 180.8 79.1 168.9 80.9 157.1C82.3 144.3 85.9 131.9 85.7 116.7Z',`url(#${key}-face)`)+
  p('M87.8 133.4C86.2 146.6 86.2 158.1 89.3 171.9C92.2 184.2 100.7 199.2 109.9 207.3C100.8 203.3 92.1 190.2 88.2 180.4C83.6 169.1 82.9 157 84.9 146.2C85.9 141.2 87 137 87.8 133.4Z',`url(#${key}-valley)`)+
  p('M90.8 143.5C94.7 157.2 97.8 171.5 103.9 184.3C109.6 195.7 117.3 204.5 128.5 210.2C119.7 209.9 108.4 203.4 102.2 195.8C95.1 186.8 92.2 177.2 91.7 167.6C90.9 158.5 91.5 151.7 90.8 143.5Z',`url(#${key}-outer)`)+
  // Three unequal compression pockets interrupt the long bright planes.
  p('M86.6 170.8C89.1 175.8 91.3 178.3 95.5 179.3C92.6 180.2 89.5 178.5 87.7 176.2C86.5 174.7 86.2 172.5 86.6 170.8Z','#b49ac6')+p('M88.2 175.1C90.4 177.7 92.4 179.1 95.5 179.3C93.8 179.4 92.3 178.8 91 178C89.9 177.3 88.9 176.4 88.2 175.1Z','#eddcf1')+
  p('M93.1 184.2C96.3 188.2 99.2 190 103.7 190.7C101.7 193.2 96.7 191.5 94.7 188.9C93.8 187.8 93.4 185.9 93.1 184.2Z','#b79bc9')+p('M95.1 188C97.6 190.1 100.2 190.9 103.7 190.7C101.9 191.7 99.8 191.9 98.3 191.2C96.8 190.6 95.7 189.3 95.1 188Z','#e5d2ec')+
  p('M106.3 195.1C109.6 198.5 112.6 200 117.8 201.1C115.3 203.7 110.4 202.9 108.5 200.4C107.4 198.9 106.9 197 106.3 195.1Z','#bda0cf')+p('M109.3 199.4C112.1 201.1 114.6 201.6 117.8 201.1C115.1 203.1 112.3 202.6 109.3 199.4Z','#f2e4f5')+
  p('M74.1 154.8C74.9 174.6 82.4 193.7 96.1 207.2C87.2 201.9 79.6 192.2 76 181.8C72.9 172.9 73.1 164.2 74.1 154.8Z','#d2bcdc')+
  brush(key+'-released-fold-light',[[88.1,139.3,0],[88.6,153.5,.31],[92,167.8,.61],[97.2,180.4,.35],[103.4,188.8,0]],'#fff8fc',.84)+
  brush(key+'-compressed-front-light',[[85.6,168.6,0],[89.5,183.2,.36],[96.2,195.9,.51],[103.9,204,.19],[110.3,209.4,0]],'#fbf2fb',.9)+
  brush(key+'-short-pocket-return',[[91.3,177.5,0],[95.4,183.9,.25],[100.1,187.7,.16],[103.1,189,0]],'#f9edf9',.92)+
  l('M88.2 168.4C89.2 171.6 91 174 92.9 175.1M105.9 197.4C108.9 199.9 111.7 201.2 115.3 202.3','#9e81b2',.19,'opacity=".7"')+
  '</g>');
}

export function gptR15LayeredOuterHem(){
 const key='gpt-r15-outer-grounded-layer-return';
 return g(key,
  `<defs><linearGradient id="${key}-face" gradientUnits="userSpaceOnUse" x1="116" y1="206" x2="119" y2="214"><stop stop-color="#f5eaf6"/><stop offset=".4" stop-color="#e3cfea"/><stop offset=".73" stop-color="#c0a1d0"/><stop offset="1" stop-color="#a382b7"/></linearGradient></defs>`+
  p('M105.1 203.3C110.7 205.7 113.9 210.2 119.6 210.2C122.5 210.1 125.9 208.3 128.8 209.1L129 210.4C126.3 211.8 123.8 214.5 120.2 213.4C114.6 212.8 111.2 207.4 105.1 203.3Z',`url(#${key}-face)`)+
  p('M116.3 209.3C120.2 211.2 124.4 209.1 128.8 209.1L129 210.4C125.9 211.9 123.4 214.6 120.2 213.4C118.5 212.9 117.2 211.4 116.3 209.3Z','#9675a8')+
  p('M117.8 211.1C121.4 212.8 124 211 126.9 209.8C124.4 212.9 122.7 214.4 120.2 213.4C119.2 212.9 118.4 212 117.8 211.1Z','#c5a8d6')+
  brush(key+'-folded-lip',[[108.5,205.5,0],[114,209.6,.24],[119.5,212,.42],[124.3,210.9,.26],[127.5,209.8,0]],'#fff4fd',.96));
}

// Entire left mother surface: unequal front/inner faces and two separate
// concavities replace repeated bright S arrays. The caller retains original
// alpha and rigid placements, so every fibre starts within a real full lock.
export function gptR15LeftCurlVolume(key){
 const fibres=[
  [[56.4,43.4,0],[57.2,49.7,.035],[56.9,55.9,.07],[55.1,62.4,.045],[53.2,66.3,0]],
  [[57,44.2,0],[57.8,51.8,.04],[57.1,58,.065],[55.4,63.5,.025],[54.4,65.9,0]],
  [[58.9,43.5,0],[59.2,50.4,.035],[58.3,56.6,.055],[56.7,61.8,.035],[55.3,65.3,0]],
  [[57.8,46.3,0],[58.3,52.9,.025],[57.1,60.2,.055],[54.4,67.2,.065],[52.6,70.5,0]],
  [[54.5,61.7,0],[52.4,66.4,.04],[50.6,71,.085],[50.2,74.8,.055],[51,78.3,0]],
  [[55.4,62.8,0],[53.1,68.5,.035],[51.7,73.3,.06],[52.2,77.8,.045],[53.5,80.5,0]],
  [[52.3,68.3,0],[50.4,72.9,.035],[50.1,77,.075],[51.4,80.5,.055],[53.7,83.7,0]],
  [[54.2,69.3,0],[52.9,73.5,.025],[53.1,77.9,.05],[54.7,81.2,.035],[56,83.6,0]],
  [[49.3,73.8,0],[49.3,77.1,.045],[50.7,80.5,.07],[52.2,82.5,0]],
  [[50.8,79,0],[52.8,83.2,.045],[55.2,87.1,.08],[55.8,90.5,.04],[55.3,93.8,0]],
  [[52.2,81.7,0],[54.3,85.2,.035],[56.2,89,.075],[56.2,92.9,.045],[55.1,96.1,0]],
  [[53.2,82.7,0],[55.4,86.3,.04],[57,90.3,.085],[56.5,94,.045],[54.9,97.2,0]],
  [[54.8,84.8,0],[56.5,88,.035],[57.2,91.2,.065],[56.6,94.7,.025],[55.4,97.2,0]],
  [[51.4,83.1,0],[53.9,87.9,.045],[55,91.8,.07],[54.9,94.4,.04],[54,96.9,0]],
  [[55.5,88.9,0],[56.1,91.8,.04],[55.8,95.2,.06],[54.9,97.6,0]],
 ];
 return g(key+'-r15-unequal-rooted-volume',
  `<defs><linearGradient id="${key}-r15-base" gradientUnits="userSpaceOnUse" x1="47.5" y1="70" x2="61" y2="71"><stop stop-color="#a88bbd"/><stop offset=".34" stop-color="#d7c1e4"/><stop offset=".65" stop-color="#eadbf2"/><stop offset="1" stop-color="#b99dcd"/></linearGradient><linearGradient id="${key}-r15-front" gradientUnits="userSpaceOnUse" x1="48" y1="73" x2="56.7" y2="74.8"><stop stop-color="#9d7eb5"/><stop offset=".25" stop-color="#d8bee8"/><stop offset=".48" stop-color="#f9edff"/><stop offset=".72" stop-color="#dbc4e8"/><stop offset="1" stop-color="#ad8bc3"/></linearGradient><linearGradient id="${key}-r15-inner" gradientUnits="userSpaceOnUse" x1="52" y1="72" x2="59" y2="73.4"><stop stop-color="#b498c9"/><stop offset=".4" stop-color="#e4cfee"/><stop offset=".64" stop-color="#f4e5fb"/><stop offset="1" stop-color="#b395c9"/></linearGradient></defs>`+
  p('M30 39H69V112H30Z',`url(#${key}-r15-base)`)+
  p('M56.6 43C58.3 51.6 54.9 61.4 51.1 68.9C47.6 75.5 48.7 79.9 52.8 84.3C55.1 86.6 57.3 90.5 55.6 96.8C59.3 90.3 56 85.4 53.5 81.6C50.2 76.9 52.3 71.4 54.9 66.1C58.6 58.5 59.2 50.2 56.6 43Z',`url(#${key}-r15-front)`)+
  p('M59.6 43C61 52.6 57.7 61.9 55.4 68C52.9 74.6 53.8 79.7 57.2 85.6C60.3 91.4 57.4 96.7 54.8 98C57.1 92.6 57.6 89 54.4 84.7C50.6 79.4 51.3 73.6 53.5 67.7C56.9 58.1 58.7 49.5 59.6 43Z',`url(#${key}-r15-inner)`)+
  p('M56 57.6C54.6 64 51.6 68.4 50.2 72.6C49.2 75.4 49.7 77.9 51.6 80.6C48.5 79.1 47.9 75.4 49.1 71.8C50.8 66.3 54.3 61.9 56 57.6Z','#9877ae')+
  p('M54.5 82.1C57 85.6 58.1 88.4 57.8 91.3C57.6 94.1 56.2 96.8 54.8 98C56.4 94.8 56.9 92.5 56.2 89.9C55.7 87.8 54.9 85.5 54.5 82.1Z','#a789bb')+
  brush(key+'-r15-rooted-peak',[[57,45.1,0],[57.6,51,.045],[56.8,57.1,.09],[55.2,61.8,.035],[54.2,63.7,0]],'#fff4ff',.92)+
  brush(key+'-r15-convex-peak',[[53.4,65.5,0],[51.4,69.7,.15],[50.4,73.2,.24],[50.4,76.4,.09],[51.6,79.7,0]],'#fff3ff',.95)+
  brush(key+'-r15-lower-peak',[[53,83.6,0],[54.9,87.1,.11],[55.7,90.3,.18],[55.6,93.6,.055],[54.8,95.6,0]],'#f9eaff',.93)+
  fibres.map((a,i)=>brush(key+'-r15-rooted-fibre-'+i,a.map(([x,y,w])=>[x,y,w*3.2]),['#f8ebff','#9c7db3','#c9a9da','#a68abd'][i%4],[.94,.9,.92,.9][i%4])).join(''));
}

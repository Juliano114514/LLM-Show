import {path as p,line as l,group as g,clip} from '../../fashion-brushwork.mjs';

// Local contact/pressure planes follow Gemini's actual shoulder, rib cage,
// elbow and hip landmarks. No body or palm geometry is changed here.
const tag=(name,svg,tf='')=>g('gemini-human-'+name,svg,tf);
function plane(name,d,a,b,x1,y1,x2,y2){
 const id='gemini-human-plane-'+name;
 return `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}" stop-opacity=".05"/></linearGradient></defs>`+p(d,`url(#${id})`);
}
export function geminiBodiceVolume(){
 return tag('ribcage-waist-contact',
  plane('left-rib','M55.6 64C57.8 67.2 58.1 70.4 60.4 72.8C63.1 75.2 66 76.6 69.1 77.2C63.9 77.4 58.7 75.2 57.1 71.9C56 69.9 55.2 67.1 55.6 64Z','#20213e','#6d649a',57,72,66,68)+
  plane('right-bust','M83.9 63.6C86.6 68.1 85.9 72.1 82.5 75C79.7 77.2 77.4 77.6 74.1 77.7C77.1 76.2 80.2 74.2 81.2 71.1C82.6 68.7 82.9 66.3 83.9 63.6Z','#20213a','#8073a4',83,73,78,68)+
  plane('left-underarm','M55.2 67.1C55.5 74.2 59.5 77.7 59.7 82.2L58.3 85.2C57.9 78.1 54.8 76.3 55.2 67.1Z','#292541','#6f6697',56,77,61,78)+
  plane('waist-pinching','M60 78C64 79.3 67 79.7 70.6 79C67.9 80.9 64.3 80.8 61.2 79.8Z','#24213c','#8b76ad',65,80,65,77)+
  p('M61.3 72.8C63.7 75.1 66.3 75.9 69.1 76.4C66.4 76.7 63.2 75.5 61.3 74Z','#8a7bab','none',0,'opacity=".55"')+
  l('M59 69.8C59.8 72.2 61 73.4 62.7 74.3M79.6 75.3C81.8 74.6 83.3 73.2 84.2 71.1','#b1a2cb',.17));
}
export function geminiChestContact(){
 return tag('white-inset-body-volume',
  plane('neck-contact','M62.4 58.3C65.4 59.3 68.2 60.1 70.6 61.6C73.2 59.8 76.3 58.5 79.2 58.6L79.8 60.7C76.2 60.5 73.3 62.3 70.7 64.3C67.5 62.5 64.8 61.2 61.9 60.9Z','#9a86b2','#f8f1fd',70,60,70,64)+
  plane('chest-lower-return','M59.9 67.3C63.5 68.7 67.8 72.1 71.1 74C74.4 72.1 78 68.5 81.1 67.4L79.8 69.9L71.2 76L62.1 70.6Z','#b09abe','#fff9ff',70,75,70,70)+
  p('M63.3 64.3C65.7 65.5 67.1 67.5 69.5 68.4C66.1 68.5 64.8 66.6 63.3 64.3Z','#fffaff')+
  l('M62.6 61.4C65.2 62 67.9 63.7 69.9 64.9M75.2 70.8C76.8 69.8 78 68.4 78.9 67.2','#fffaff',.2));
}
export function geminiHipCompression(){
 return tag('skirt-waist-bearing-volume',
  plane('hip-left','M59.2 99.6C57.4 102.3 56.3 105.1 54.7 108.7C56.9 106.2 58.8 104.1 62.3 102.6C62.9 101.8 62.7 101 62.2 100.4Z','#1e2037','#7b6d9c',58,101,61,108)+
  plane('hip-right','M78.9 100.2C79.8 103.8 81.8 107.1 84.8 110.8C84.6 106.5 83.8 103.1 81.6 99.5Z','#20213a','#9a82b3',82,102,79,109)+
  plane('hip-middle','M67.4 102.2C68.3 108.4 65.5 111.8 65.9 116.7L67.2 120C67.1 114 71.2 110.2 69.3 103Z','#23213a','#6c5d8a',68,110,64,110)+
  l('M59.3 102C58.5 103.9 57.6 105 56.7 106.8M79.7 101.5C80.2 103.5 81.1 105.2 82.6 106.5','#afa0c6',.19));
}
export function geminiElbowCompression(name,[x,y],[wx,wy],[sx,sy]){
 const dx=wx-x,dy=wy-y;
 const angle=Math.atan2(dy,dx)*180/Math.PI;
 const inner=dx*(sy-y)-dy*(sx-x)<0?-1:1;
 return tag('elbow-load-'+name,
  plane('elbow-'+name,'M-4.7 5.0C-3.1 2.7-2.1 .8 .3 .3C3.2-.3 5.2 1.5 8.6 .8C6.8 2.4 3.9 1.8 1.9 2.4C-.2 2.8-1.1 5.2-2.4 7.0C-3.0 7.7-4.0 7.8-5.0 7.8C-4.6 6.8-4.2 5.8-4.7 5.0Z','#302942','#8a77a4',-.2,1,1.3,6.3)+
  plane('elbow-return-'+name,'M-4.1 3.5C-2.4 1.7-.8 1.2 1.6 1.4C4.3 1.5 6.3 3.0 9.3 1.8C7.1 3.7 4.3 2.8 2.5 2.9C-.6 2.8-2.2 4.3-3.9 5.7Z','#9c88b5','#62567e',2.9,2.1,2.9,5.5)+
  p('M-4.5 5.5C-3.3 4.3-2.3 4.0-1.3 4.0C-2.5 4.6-3.0 5.8-3.7 6.3Z','#a28ab1','none',0,'opacity=".48"')+
  l('M-1.0 1.7C1.1 .8 3.5 1.4 5.8 1.9','#b5a2c9',.17,'opacity=".56"'),`translate(${x} ${y}) rotate(${angle}) scale(1 ${inner})`);
}

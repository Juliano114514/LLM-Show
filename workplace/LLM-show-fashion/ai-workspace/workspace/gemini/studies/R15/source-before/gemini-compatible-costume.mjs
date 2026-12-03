import {geminiElbowCompression} from './gemini-human-materials.mjs';
import {path as p,line as l,group,clip} from '../../fashion-brushwork.mjs';
import {namespace} from '../../fashion-character.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import {strip} from '../../fashion-character.mjs';
import {geminiTop,geminiBottom,geminiPuffedBand,geminiTurnedCuff,geminiBellDefs,geminiBellSleeve,prism} from './gemini-costume.mjs';
import {geminiNativePatch,geminiSleevePressure} from './gemini-material.mjs';
import {geminiStandardAnkles} from './gemini-standard-legs.mjs';
import {geminiR07SleeveLoad} from './gemini-r07-sleeves.mjs';
const C={ink:'#49405f',navy:'#343453',deep:'#252540',gold:'#bea47a',white:'#fff8ff'};
const g=(n,s,tf='')=>group('gemini-compatible-'+n,s,tf);
function gradient(id,a,b,c){return `<defs><linearGradient id="${id}" x1="0" y1=".3" x2="1" y2=".65"><stop stop-color="${a}"/><stop offset=".43" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>`;}
function armPattern(inner){
 const masks=[];
 let s=inner.replace(/<mask\b[\s\S]*?<\/mask>/g,m=>`GEMINI_PRESERVED_MASK_${masks.push(m)-1}_END`);
 s=s.replace(/#[a-f\d]{6}/gi,hex=>{
  const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  const t=Math.max(0,Math.min(1,((c[0]*.23+c[1]*.52+c[2]*.25)/255-.54)/.4));
  return '#'+[44,42,68].map((v,i)=>Math.round(v+([116,107,153][i]-v)*t).toString(16).padStart(2,'0')).join('');
 }).replace(/\sstroke="#[a-f\d]{6}"/gi,` stroke="${C.ink}"`);
 return s.replace(/GEMINI_PRESERVED_MASK_(\d+)_END/g,(_,i)=>masks[+i]);
}
// These broad hanging sleeves are Gemini's design. Native arm contours are used
// only as an exact sewing/coverage pattern beneath them, never native clothing.
function cuff(a,side){
 const [x0,y0,x1,y1]=a.handAttachment.contactBounds;
 const corner=a.familyId==='pose-1'&&side==='screenLeft';
 const angle=corner?-46:a.familyId==='pose-1'?90:side==='screenLeft'?180:0;
 const width=corner?Math.hypot(x1-x0,y1-y0):Math.max(x1-x0,y1-y0);
 const x=(x0+x1)/2,y=(y0+y1)/2;
 const [ex,ey]=a.elbow.point||a.elbow;
 const axis=angle*Math.PI/180;
 const turn=((ex-x)*Math.cos(axis)+(ey-y)*Math.sin(axis))/Math.hypot(ex-x,ey-y);
 return geminiTurnedCuff(side+'-measured-wrist-return',x,y,angle,width/2+.48,turn);
}

// Each bound bell has its own hanging point, facing and return seam. The two
// wrist roots follow the measured cuts even when the elbow bends backwards.
const bellCuts={
 'pose-0':[
  [
   'M47.7 69C43.4 75 39.1 86.5 38.1 91.9C37 98.8 34.0 110.5 32.4 117.7C31.9 119.7 33.2 121.1 35.4 120.2C42.1 117.6 49.3 113.2 55.2 105.3C51.4 99.2 47.7 95.5 47.9 91.7C48.1 86.5 53.7 77.5 55.8 71.7Z',
   'M50.3 103.5C51.6 104.1 53.7 104.2 55 105.1C49.0 112.2 42.8 116.2 37.6 117.9C35.7 118.6 34.2 117.7 35.0 116.2C38.1 111.2 43.8 107.6 50.3 103.5Z',
   'M50.1 103.7C43.6 107.8 38.1 112.2 35.0 116.2',
   'M44.7 113.5C40.7 116.2 38.0 118.0 35.9 118.1C34.3 118.2 33.6 117.1 33.5 115.7C32.5 118.4 33.2 120.1 35.2 119.8C38.0 119.4 42.0 116.5 44.7 113.5Z'
  ],
  [
   'M85.5 69.8C87.9 77.6 92.8 90.9 96.3 98.4C98.8 104.2 104.8 110.7 109.2 113.4C111.4 114.8 113.5 114.0 113.3 111.7C112.8 105.7 108.7 98.3 106.1 90.7C103.8 85.3 102.2 81.5 101.0 78.7C99.7 78.4 97.8 78.7 96.2 79.1C96.5 82.1 98.3 86.1 97.6 87.2C97.3 87.7 96.8 87.7 96.4 87.2C94.1 83.8 92.9 75.8 92.3 69Z',
   'M99.4 80.1C99.9 79.6 100.5 79.3 101 79.1C103.9 84.4 105.2 90.0 108.2 96.5C110.6 101.9 112.7 107.6 112.2 110.5C111.9 112.1 110.8 112.1 109.5 111.0C106.6 108.4 104.6 104.1 103.4 99.5C102.3 96.5 103.1 93.9 102.3 90.7C101.5 87.5 100.2 84.1 99.4 80.1Z',
   'M99.4 80.4C100.3 83.7 101.8 87.9 102.5 91.4C103.3 94.7 102.5 96.9 103.5 99.6C105.0 104.4 107.2 108.9 109.5 111.0',
   'M105.9 107.2C107.4 109.1 109.0 111.2 110.5 111.5C111.7 111.8 112.3 110.6 112.5 109.3C113.1 111.9 112.1 113.6 110.6 113.2C108.8 112.7 106.9 109.8 105.9 107.2Z'
  ]
 ],
 'pose-1':[
  [
   'M50.3 69.1C49.2 76.3 49.8 82.6 47.9 85.2L36.2 75.5L32.2 79.1C31.4 84.3 31.2 90 30.8 95.6C30.4 102.3 28.7 111.4 28.8 116.6C28.8 117.7 29.5 118.1 30.6 117.6C39.1 114.0 48.5 105.5 53.8 95.4C56.3 89.2 57.1 77.6 58.2 71.3Z',
   'M32.8 78.9C34 78.4 35.3 78.4 36.8 78.6C40.6 86.4 39.1 95.3 35.5 104.7C33.8 109.3 31.6 113.2 30.6 115.7C30.0 116.5 29.8 116.0 29.9 115.0C30.0 110.9 31.3 101.7 31.7 95.3C31.7 88.8 31.6 84.6 32.8 78.9Z',
   'M36.8 78.7C41 87.1 38.7 96.5 35.6 104.8C33.7 109.5 31.9 113.5 30.6 115.7',
   'M38.5 111.4C35.6 113.4 32.8 115.2 30.8 115.6C29.9 115.9 29.6 115.1 29.6 113.8C29.1 115.2 29.1 117.1 29.9 117.3C31.8 117.6 35.9 114.5 38.5 111.4Z'
  ],
  [
   'M84.3 69.1C84.5 79.5 85.9 91.1 88.5 101.3C90.3 111.4 96.4 123.1 100.9 128.7C101.6 129.6 102.5 129.3 103.0 128.0C105.4 122.4 105.7 118.3 105 112.4L104.3 106.1C99.6 101.8 96 99 94.2 94.7C92.4 89.2 93.6 77.8 92.2 69.4Z',
   'M100.3 105.8C101.8 106.3 103.2 107.1 104.1 108.6C105.8 116.5 104.1 122.5 102.5 127.2C102.3 127.8 101.8 127.9 101.6 127.3C99.8 122.7 99.1 112.2 100.3 105.8Z',
   'M100 105.6C98.4 113.7 99.7 122.8 101.6 127.5',
   'M96.8 122.0C98.6 124.6 100.2 126.3 101.3 126.6C102.0 126.9 102.5 126.4 102.8 125.0C103.0 126.8 102.6 128.9 101.6 128.8C100.4 128.7 98.2 125.6 96.8 122.0Z'
  ]
 ],
 'pose-3':[
  [
   'M49.9 69.3C45.1 76.7 42.4 88 40.7 98C39.1 106.4 35.3 116.2 32.8 122.9C32.4 124.0 33.2 124.4 34.4 123.9C41.1 121.2 49.1 115.6 53.8 106.7C50.4 99.5 48.3 95.2 49 90.1C49.8 84.9 54.8 76.7 57.6 71.4Z',
   'M48.1 103.9C50 104.6 51.8 104.8 53.2 105.8C48.1 114.6 40.1 120.1 35.2 121.9C34.3 122.2 34.1 121.9 34.5 121.0C37.6 113.7 42 108.1 48.1 103.9Z',
   'M48 104C41.5 108.8 37.0 114.8 34.5 121.0',
   'M45.9 114.6C42.1 118.4 38.0 120.6 34.8 121.5C34.1 121.7 33.9 121.3 34.0 120.6C33.2 121.8 33.1 123.4 34.2 123.5C36.8 123.0 42.6 118.8 45.9 114.6Z'
  ],
  [
   'M84.8 69.4C83.7 78.2 82.4 87 84.3 95.6C87.6 105.9 98.2 113.8 104.0 116.6C105.0 117.1 105.3 116.3 105.2 115.1C104.5 107.0 102.5 100.2 100.8 92.8C98.9 85.3 96.7 78.5 94.6 72.5C93.3 72.1 91.0 72.4 89.3 72.8C89.6 77.1 91.0 81.9 89.9 85.0C88.5 81.1 89.7 75.6 90.8 69.4Z',
   'M92.2 73.3C92.8 72.8 93.8 72.8 94.4 72.9C96.4 78.7 98.8 86.2 100.3 93.3C102.1 101.4 104.0 108.4 104.2 114.1C104.2 114.7 103.8 114.8 103.4 114.3C99.0 108.5 95.3 102.9 94.5 95.1C93.8 87.6 93.9 80.4 92.2 73.3Z',
   'M92.2 73.8C94 81.5 93.3 88.8 94.5 95.7C95.8 103.3 99.6 109.9 103.5 114.4',
   'M97.1 110.3C99.4 112.6 101.7 113.7 103.4 114.2C104.1 114.5 104.5 114.2 104.7 113.6C105.0 115.3 104.5 116.3 103.7 116.0C101.8 115.5 99.0 112.6 97.1 110.3Z'
  ]
 ]
};
const raisedWristFold=p('M97.6 80.5C99.1 81.1 100.0 82.9 100.3 85.0C100.5 86.4 100.2 88.0 100.8 89.3C101.1 90.9 102.2 92.2 102.8 94.0C101.1 93.5 100.0 92.5 99.6 91.0C99.0 89.2 99.5 87.4 99.0 85.6C98.6 84.4 98.0 82.4 97.6 80.5Z','url(#gemini-cuff-squeeze)')+
 p('M98.0 82.0C98.4 84.9 98.5 88.2 99.7 90.2C100.2 91.2 101.1 92.4 101.8 92.9C100.4 92.7 99.4 91.8 98.7 90.3C97.4 87.7 97.5 84.9 98.0 82.0Z','#81709e','none',0,'opacity=".46"')+
 p('M97.5 80.3C98.2 81.4 99.6 81.7 100.4 81.3C100.3 82.4 99.8 83.0 99.2 83.5C99.5 84.4 99.6 85.0 99.8 86.0C98.5 84.5 97.8 82.7 97.5 80.3Z','#443651','none',0,'opacity=".64"')+
 p('M99.4 89.9C100.1 91.4 101.0 92.0 102.0 91.8C102.4 91.7 102.6 91.5 102.8 91.3C103.1 92.2 102.6 93.5 102.7 94.6C100.8 94.0 100.0 92.4 99.4 89.9Z','url(#gemini-cuff-squeeze)')+
 p('M98.0 81.0C99.2 82.0 100.7 81.9 101.8 81.3C101.8 82.4 101.4 83.0 100.9 83.6C100.1 83.6 99.1 83.2 98.3 82.4Z','#524365','none',0,'opacity=".52"')+
 l('M99.8 91.0C100.6 92.1 101.1 92.4 101.9 92.3','#aa96be',.16,'opacity=".65"');
const raisedWristLining=p('M99.8 80.0C101.4 82.6 102.7 86.0 103.6 89.9C104.1 92.1 103.8 94.0 103.9 96.3C102.2 94.4 103.1 92.7 102.5 90.4C101.8 86.7 100.6 84.1 99.8 80.0Z','url(#gemini-cuff-sleeve-return)')+
 l('M103.8 96.8C104.5 99.5 105.3 101.5 106.2 103.1','#e6d7ed',.21,'opacity=".58"');
export function geminiCompatibilityTop(upper,arms){
 let s=geminiBellDefs+g('own-bodice-side-sewing-facing',p('M57 68.1C55 72.4 55.7 79.4 57.2 83.9L59.4 86.4L60.7 82.9C58.7 78.2 59 72.8 60.1 70Z','#403956',C.ink,.22)+p('M56.6 73.2C56.5 77.3 57.2 81.3 58.9 84.4C57.5 80.3 58.5 76.7 58.4 73.1Z','#655a88'))+geminiTop({includeSleeves:false});
 for(const [i,side] of ['screenLeft','screenRight'].entries()){
  const a=upper[side];
  const [d,white,edge,hem]=bellCuts[a.familyId][i];
  const elbow=a.elbow.point||a.elbow;
  const shoulder=a.shoulder.point||a.shoulder;
  const bandLevel=(70-shoulder[1])/(elbow[1]-shoulder[1]);
  const bandX=shoulder[0]+(elbow[0]-shoulder[0])*bandLevel;
  s+=g(side+'-source-arm-sewing-pattern',clip('gemini-'+side+'-sleeve-coverage','M0 69H140V150H0Z',namespace(armPattern(arms[side]),'gemini-'+side+'-pattern')));
  const facingSide=i?'right':'left';
  const material=geminiSleevePressure(facingSide,'compatible-'+a.familyId+'-'+side,white,{family:a.familyId});
  const raisedWrist=a.familyId==='pose-0'&&side==='screenRight';
  s+=geminiBellSleeve(side+'-hanging-bell-sleeve',facingSide,d,white,edge,hem,
    geminiElbowCompression('compatible-'+a.familyId+'-'+side,elbow,a.handAttachment.point,shoulder)+(raisedWrist?raisedWristFold:'')+
    geminiR07SleeveLoad(a.familyId+'-'+side,[bandX,72.1],elbow,a.handAttachment.point),
    '<g opacity=".43">'+material+'</g>'+(raisedWrist?raisedWristLining:''),a.familyId+'-'+facingSide);
  const bandAngle=Math.atan2(shoulder[0]-elbow[0],elbow[1]-shoulder[1])*180/Math.PI;
  s+=geminiPuffedBand(side+'-upper-ruffle',`translate(${bandX} 70) rotate(${bandAngle})`);
  s+=cuff(a,side);
 }
 return s;
}
export function geminiCompatibilityBottom(lower){
 const point=e=>e.point||e,hip=point(lower.screenLeft.hip),knee=point(lower.screenLeft.knee),dx=knee[0]-hip[0],dy=knee[1]-hip[1];
 const hipToKnee=[lower.screenLeft,lower.screenRight].map(leg=>[point(leg.hip),point(leg.knee)]).sort(([a],[b])=>a[0]-b[0]);
 const hipSlopes=hipToKnee.map(([h,k])=>(k[0]-h[0])/(k[1]-h[1]));
 const at=[hip[0]+dx*.35,hip[1]+dy*.35],angle=Math.atan2(-dx,dy)*180/Math.PI-18;
 const garter=p('M56.9 126.6C60.8 129.4 65.8 131.2 70.7 132.3L72.2 129.6C67.4 128.5 63 127 59.4 124.7Z',C.navy,C.ink,.25)+l('M58.3 126.2C62 128.7 66.7 130.4 70.5 131.2',C.gold,.24)+prism(60.8,130.4,2.25,'compatible-thigh-star')+l('M60.5 132.7C60.2 134.6 60.8 136.1 60.9 137.2',C.gold,.22)+prism(60.8,138.6,1.5,'compatible-thigh-drop');
 const facets=p('M54.6 94.6C58.6 97.3 62.6 98.7 66 99.2L58.8 111.4L50.2 120.2L47.2 118.2C49.4 108.2 52.8 99.7 54.6 94.6Z',C.navy,C.ink,.3)+p('M80 97.2L86.4 93.8C92 98.4 94.4 108.2 93.2 116.8L86.8 123.3L78.6 110.8Z',C.navy,C.ink,.3)+p('M87 98.4C88.2 104.8 90.5 111.6 89.7 117.7L87 120.8C88.2 113.3 86.5 106.1 85 100.9Z','#5e5482');
 return g('garter-on-target-thigh',garter,`translate(${at[0]} ${at[1]}) rotate(${angle}) translate(-64.5 -128.5)`)+g('own-expanded-hip-facing',facets)+geminiBottom({includeGarter:false,wideWaist:true,hipSlopes});
}
function creases(id,d,ribs,star,material=''){
 const defs=gradient(id+'-knit','#d1bddf','#fffaff','#dccce8')+`<defs>
  <linearGradient id="${id}-fold-shadow" x1=".4" y1="0" x2=".57" y2="1"><stop stop-color="#9e85b5" stop-opacity="0"/><stop offset=".35" stop-color="#b39ac8" stop-opacity=".74"/><stop offset="1" stop-color="#cbb6da" stop-opacity=".18"/></linearGradient>
  <linearGradient id="${id}-fold-roll" x1=".42" y1="0" x2=".57" y2="1"><stop stop-color="#fffaff" stop-opacity=".15"/><stop offset=".42" stop-color="#fffaff" stop-opacity=".93"/><stop offset="1" stop-color="#e7d7ef" stop-opacity=".24"/></linearGradient>
 </defs>`;
 let s=p(d,`url(#${id}-knit)`,'#8d7d9f',.36);
 const right=id.includes('right'),dx=right?49:0;
 // Broad rolled folds replace the straight fork-shaped pressure marks. Their
 // alternating returns tuck into the existing calf contour and shoe opening.
 const shadow=right?
  'M26.0 189.6C28.0 191.2 29.0 193.1 32.5 193.8C33.8 193.9 34.5 193.5 35.7 193.2C34.3 195.4 32.2 195.3 30.2 194.3C28.4 193.5 26.7 191.6 26.0 189.6ZM24.1 197.0C26.4 198.7 29.8 199.8 33.7 198.0C32.7 200.3 30.0 201.6 27.6 202.1C29.0 202.9 31.5 203.2 34.3 201.8C32.6 204.5 29.5 205.3 27.2 204.1C25.7 203.4 24.4 201.6 24.1 200.1C25.8 200.3 28.4 200.3 30.0 199.9C27.1 200.0 25.1 198.6 24.1 197.0ZM26.6 208.6C29.5 209.0 32.5 207.1 35.3 205.2C34.5 207.5 31.8 210.0 29.5 210.3C28.3 210.5 27.2 209.8 26.6 208.6Z':
  'M26.5 189.6C28.8 190.4 30.8 192.0 34.9 191.3C33.6 193.5 30.7 193.6 28.9 192.6C27.7 192.0 26.9 190.8 26.5 189.6ZM24.5 195.0C26.6 196.7 29.4 198.0 33.7 197.3C32.7 198.8 31.0 199.6 29.1 200.2C27.8 200.7 26.4 201.1 25.1 201.9C25.4 200.6 27.2 199.4 28.6 198.9C26.6 198.5 25.2 197.3 24.5 195.0ZM24.8 205.9C27.5 205.8 30.3 203.7 34.6 202.9C33.2 204.4 31.4 204.8 30.4 205.6C29.4 206.6 30.6 207.3 33.4 207.5C31.4 208.8 28.6 209.0 27.1 207.6C26.3 206.9 25.6 206.3 24.8 205.9Z';
 const crest=right?
  'M26.3 195.3C28.5 196.6 30.5 197.6 33.6 196.6C32.3 198.1 29.9 198.0 28.4 197.2C27.4 196.7 26.6 195.9 26.3 195.3ZM25.4 201.7C27.1 203.7 29.3 204.7 32.7 203.5C30.7 205.7 28.9 205.9 27.2 204.6C26.2 203.9 25.6 202.8 25.4 201.7Z':
  'M26.2 193.2C28.1 194.7 30.8 195.3 34.2 193.6C33.0 195.4 30.0 196.4 28.2 195.2C27.3 194.7 26.7 194.0 26.2 193.2ZM25.4 202.2C27.0 200.6 29.0 200.7 32.6 199.5C30.8 201.6 28.1 201.4 26.6 203.2C26.2 203.8 25.9 204.2 25.7 204.8C25.2 203.9 25.0 203.0 25.4 202.2ZM29.7 207.4C31.0 207.8 32.2 207.5 33.8 207.1C32.4 209.1 30.9 209.8 28.7 209.4C29.9 209.2 30.5 208.5 29.7 207.4Z';
 const local=p(shadow,`url(#${id}-fold-shadow)`)+p(crest,`url(#${id}-fold-roll)`);
 s+=clip(id+'-crease-clip',d,'<g opacity=".62">'+material+'</g>'+g(id+'-irregular-lower-pressure',local,`translate(${dx} ${right?-.3:0})`));
 const lip=right?p('M76.5 184C78.9 183.5 82.6 184 84.8 185.5L84.4 187.3C82.1 186 78.8 185.3 76.3 186.1Z','#ac94be')+l('M76.9 184.2C79.2 184 82.1 184.5 84.3 185.6','#fbf4ff',.17):p('M27.8 184.1C30.1 183.8 33.6 184.7 35.7 185.7L35.1 187.5C32.9 186.5 30.3 185.8 27.4 186.3Z','#ac94be')+l('M28.1 184.2C30.8 184.2 33.3 185 35.2 185.9','#fbf4ff',.17);
 return defs+g(id,s+lip+ribs.map(d=>l(d,'#b9a4ca',.16)).join('')+prism(...star,id+'-star'));
}
export async function geminiKnitMaterial(repo){
 const result={};
 for(const [side,id,dx,dy] of [['left','1017387-427',-5,31],['right','1017387-424',-3,28]]){
  const raw=strip(await fs.readFile(path.join(repo,`LLM-show-fashion/ai-workspace/workspace/research/official-female-catalog/extracted/${id}.swf/frames/1.svg`),'utf8'));
  const paint=raw.replace(/<path\b[^>]*\sfill="none"[^>]*\/>/g,'').replace(/#[a-f\d]{6}/gi,hex=>{const a=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),t=(a[0]*.23+a[1]*.52+a[2]*.25)/255;return '#'+[.76,.67,.83].map(v=>Math.round(255*(v+(1-v)*t)).toString(16).padStart(2,'0')).join('');});
  result[side]=g(side+'-native-local-knit-planes',clip('gemini-native-knit-'+side,'M20 153H100V166.5H20Z',namespace(paint,'gemini-native-knit-'+side)),`translate(${dx} ${dy})`);
 }
 return result;
}
export function geminiDefaultBoots(material={}){
 const defs='<defs><linearGradient id="gemini-compatible-sole" x1="0" y1="0" x2="1" y2=".3"><stop stop-color="#88bfdc"/><stop offset=".32" stop-color="#bca9e8"/><stop offset=".67" stop-color="#e4a9dc"/><stop offset="1" stop-color="#8dbde2"/></linearGradient><linearGradient id="gemini-compatible-vamp" x1="0" y1="0" x2="1" y2=".4"><stop stop-color="#75649c"/><stop offset=".4" stop-color="#3a355c"/><stop offset="1" stop-color="#24253f"/></linearGradient></defs>';
 const left=g('default-left-platform',
  p('M25.2 200.9C27.4 201.9 31.5 202 33.1 201C32.9 205.5 33.9 208.2 35.6 211.9C38.3 216.8 36.7 220.8 31.4 222C26.2 223 22.3 219.9 22.5 217.1C22.4 213.2 23.8 206.8 25.2 200.9Z','url(#gemini-compatible-vamp)',C.ink,.38)+
  p('M22.7 215.8C25.9 218.2 31.6 219.4 36.5 216.1L36.2 219.3C32.6 223.5 25.3 223.1 22.7 219.1Z','url(#gemini-compatible-sole)',C.ink,.28)+
  p('M24.2 209.7C27.3 211.4 30.7 211.9 33.8 210.7L34.7 213.3C31.5 215.1 27.2 214.5 23.6 212.4Z','#8873a8',C.ink,.23)+
  l('M23.8 214.3C27.1 216.2 31.4 216.4 34.7 214.8','#ddd1ed',.23)+
  creases('gemini-default-left-warmer','M27.4 183.8C29.7 183 33.8 184 36.1 185.5L35.5 191.5C35.9 193.0 34.2 194.5 34.8 196.2C35.4 198.0 34.1 199.1 35 200.7C36.5 204.5 34.8 206.4 35.2 209.7C32.1 213.4 26.8 213.7 23 210.3C22.4 208.3 24.2 206.0 24.4 204.2C24.7 202.4 23.7 201.2 24.2 200.2C23.4 197.1 25.2 194.6 25.8 191.8Z',['M28.5 184.1L27.8 187.1M30.6 184.2L30 187.7M32.9 184.7L32.3 188.5M35 185.4L34.4 188.2'],[27.7,188.4,2],material.left));
 const right=g('default-right-platform',
  p('M75 201C77.3 202.7 80.5 202.8 82 201.7C82 206 84.6 208.5 87.2 210.3C91.8 211.9 94.7 214.3 95.3 217C95.7 219.6 92.6 221.4 89.5 220.8C84.4 220.1 82 217.7 78.6 217L73.2 217.6C69.2 214.1 72.1 204.9 75 201Z','url(#gemini-compatible-vamp)',C.ink,.38)+
  p('M72.2 214.2C76.4 214.9 80.7 216 84 217.8C88.3 220.3 92.6 219.4 95.1 217.1L95 220C91.1 224.2 86.1 222.5 81.3 220.5L72.3 219.2Z','url(#gemini-compatible-sole)',C.ink,.27)+
  p('M74.1 207.4C78 208 81.8 210.6 84.1 213.5L82.4 215.3C79.2 212.8 77.2 211.3 73.1 210.1Z','#8b76a9',C.ink,.23)+
  l('M74 212.3C77.1 213 80 214.4 82.5 216.3M87.8 215.4C90 216.7 91.8 216.7 93.3 217.3','#ddd0ed',.23)+
  creases('gemini-default-right-warmer','M76.1 183.7C79.6 182.8 83 183.7 85.2 185.3C84.6 187.6 84.7 189.9 85.1 191.5C85.7 193.4 84.4 194.7 85.1 196.2C84.9 198.5 83.4 199.8 85.4 203.9L87.7 210.4C84 213.8 77.6 214 72.7 210.6C71.9 208.6 73.3 206.3 73.4 204.5C73.7 202.9 72.8 201.4 73.2 200.2C71.7 196.3 75 192.7 74.7 188.7Z',['M77 184.1L76.8 187M79.3 183.8L79.3 187.8M81.7 184.2L81.9 187.9M84 185L83.9 187.3'],[82.8,188,2],material.right));
 return {defs,left,right};
}
export function geminiBoundBoots(offsets,material={}){
 const {defs,left,right}=geminiDefaultBoots(material);
 const move=(side,s)=>{const [x,y,r]=offsets[side]||[0,0,0];return g(side+'-official-shoe-binding',s,`translate(${x} ${y}) rotate(${r} 0 0)`);};
 return defs+move('right',right)+move('left',left);
}
export function geminiIllustrationBoots(material={}){
 const {defs,left,right}=geminiDefaultBoots(material);
 const {support,lifted}=geminiStandardAnkles;
 const liftedSock=g('standard-lifted-dark-knit',
  p('M75.4 177.5C77.7 177.1 81.2 178.1 83.4 179.9C83.1 181.9 83.3 183.1 84.1 185.0C82.2 186.3 77.1 185.7 75.6 184.2C76.0 182.2 76.0 179.9 75.4 177.5Z','url(#gemini-lifted-sock)',C.ink,.23)+
  p('M76.1 178.2C78.6 178.0 81.2 179.1 83.05 180.4C81.1 180.1 78.4 179.1 76.4 179.2Z','#8e80b3','none',0,'opacity=".62"')+
  l('M77.4 180.1L77.5 182.9M79.3 180.5L79.2 183M81.1 181.2L81.1 183.3','#b5a0cc',.15,'opacity=".59"'));
 const plantedTrim=g('standard-support-warmer-chain',
  l('M27.0 189.4C25.6 191.4 25.2 195.1 24.5 197.7',C.gold,.3)+
  l('M24.5 195.7C24.6 196.7 24.2 197.4 24.4 198.5','#f3d7a8',.22)+prism(24.3,199.2,1.7,'support-warmer-small-drop')+
  p('M25.5 200.8C25.0 202.7 24.5 205.0 23.8 206.3L21.0 208.2C21.2 205.1 22.9 202.0 25.5 200.8Z','#4e416e',C.ink,.22)+
  l('M24.4 202.2C23.5 203.5 22.7 205.0 22.3 206.4','#b6a0d0',.19));
 const raised=g('standard-lifted-platform',liftedSock+right,`translate(${lifted.x} ${lifted.y}) rotate(${lifted.angle}) scale(-1 1) translate(-79.3 -201.4)`);
 const planted=g('standard-support-platform',left+plantedTrim,`translate(${support.x} ${support.y}) rotate(${support.angle}) translate(-29.3 -201.1)`);
 return defs+gradient('gemini-lifted-sock','#2b2948','#625484','#3b3158')+raised+planted;
}

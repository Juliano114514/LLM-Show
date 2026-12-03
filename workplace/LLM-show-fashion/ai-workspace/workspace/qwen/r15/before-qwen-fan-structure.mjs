import {path as p,line as l,group as g,clip} from '../../fashion-brushwork.mjs';

const outerEdge='M23.2 53.2C28.4 49.1 34.2 47.6 40.3 49.1C47.6 50.8 52.9 55.1 55.8 61.6C58.5 67.8 57.7 76.3 53.2 82.3';
const innerEdge='M42.4 76.5C44.7 72.8 43.2 68.9 40.2 66.7C37.5 64.7 34 64.9 31.6 66.2';
export const qwenFanPaperBoundary=outerEdge+'L'+innerEdge.slice(1)+'Z';
const hub=[36,73];
const rim=[[23.2,53.2],[26.6,50.9],[30.7,49.3],[35.1,48.6],[40.3,49.1],[44.8,50.7],[48.9,53.3],[52.2,56.7],[54.9,60.4],[56.6,65.1],[57.2,70.0],[56.4,75.0],[55.2,79.1],[53.2,82.3]];
const at=(v,t)=>[hub[0]+(v[0]-hub[0])*t,hub[1]+(v[1]-hub[1])*t];
const xy=v=>v.map(value=>Number(value.toFixed(3))).join(' ');

// The broad leaf returns below the pivot on the far side, as in the standard
// portrait. Its local hub stays fixed for both the standard grip and native poses.
export function qwenStructuredFan(){
 let bones='',folds='',surfaceRibs='';
 for(const [index,tip] of rim.entries()){
  const inner=at(tip,.4), boneEnd=at(tip,.49), dx=tip[0]-hub[0],dy=tip[1]-hub[1];
  const length=Math.hypot(dx,dy), normal=[-dy/length,dx/length];
  const boneLeft=[boneEnd[0]-.28*normal[0],boneEnd[1]-.28*normal[1]];
  const boneRight=[boneEnd[0]+.28*normal[0],boneEnd[1]+.28*normal[1]];
  bones+=p(`M${xy(hub)}L${xy(boneLeft)}L${xy(boneRight)}Z`,'url(#qw-fan-ivory)','#93806b',.09);
  surfaceRibs+=l(`M${xy(inner)}L${xy(tip)}`,index%2?'#7b8bb9':'#dfe1f1',.14,'opacity=".66"');
  if(index<rim.length-1){
   const next=rim[index+1],id='qw-fan-pleat-'+index;
   folds+=`<defs><linearGradient id="${id}" x1="${tip[0]}" y1="${tip[1]}" x2="${next[0]}" y2="${next[1]}" gradientUnits="userSpaceOnUse"><stop stop-color="#263560" stop-opacity=".30"/><stop offset=".52" stop-color="#8d9acb" stop-opacity=".04"/><stop offset="1" stop-color="#ede9f6" stop-opacity=".32"/></linearGradient></defs>`+
    p(`M${xy(at(tip,1.05))}L${xy(at(next,1.05))}L${xy(at(next,.31))}L${xy(at(tip,.31))}Z`,`url(#${id})`);
  }
 }
 const defs=`<defs>
  <radialGradient id="qw-fan-folded-paper" gradientUnits="userSpaceOnUse" cx="36" cy="72" r="25" gradientTransform="rotate(-9 36 72)"><stop offset=".26" stop-color="#f1e8ef"/><stop offset=".47" stop-color="#bac1e4"/><stop offset=".72" stop-color="#697db9"/><stop offset="1" stop-color="#343e80"/></radialGradient>
  <linearGradient id="qw-fan-ivory" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#8f785e"/><stop offset=".37" stop-color="#f5e8c9"/><stop offset=".72" stop-color="#d1b995"/><stop offset="1" stop-color="#a28a6d"/></linearGradient>
 </defs>`;
 const turn=p('M55.77 63.3C57.3 68.75 57 75.55 53.15 82.06L50.3 80.48C52.8 75.95 55.1 69.66 55.77 63.3Z','#2f3c76','none',0,'opacity=".28"');
 const guards=p('M23.2 52.92L24.52 52.3L36.72 72.67L35.78 73.92Z','url(#qw-fan-ivory)','#756553',.19)+
  p('M36.17 72.43L53.47 81.73L53.35 82.76L52.45 83.1L35.48 73.62Z','url(#qw-fan-ivory)','#756553',.19);
 const shank=p('M35.34 72.48C35.68 71.99 36.45 72.12 36.74 72.59C36.69 73.78 35.78 74.86 35.22 75.74L34.22 76.78C33.82 77.01 33.38 76.66 33.51 76.28C34.06 75.12 34.96 73.7 35.34 72.48Z','url(#qw-fan-ivory)','#78644c',.24)+
  l('M34.14 76.24Q35.14 75.06 35.93 73.31','#f4e2bc',.18);
 return g('qwen-r40-indigo-folding-fan',defs+
  `<g transform="translate(.23 .25)">${p(qwenFanPaperBoundary,'#414a7c','#3b426a',.18)}</g>`+bones+
  p(qwenFanPaperBoundary,'url(#qw-fan-folded-paper)','#475586',.26)+clip('qw-fan-gathered-paper-pleats',qwenFanPaperBoundary,folds+turn+surfaceRibs)+
  l(outerEdge,'#b0a5b8',.18,'opacity=".75"')+l(innerEdge,'#c1a584',.21)+guards+shank+
  `<ellipse cx="36" cy="73.2" rx=".65" ry=".52" fill="#c1a271" stroke="#846b4c" stroke-width=".15"/><ellipse cx="35.84" cy="73.05" rx=".22" ry=".16" fill="#f5e3bb"/>`);
}

export const qwenBagHandleAnchor=[106.5,126.8];

export function qwenBagHandle(drop){
 const [x,y]=qwenBagHandleAnchor;
 const bridge='M104.83 129.65C104.49 128.82 104.78 127.45 105.59 126.93C106.44 126.39 107.48 126.67 107.86 127.45C108.23 128.2 107.93 129.24 107.37 129.71';
 const leg=(start,end,near)=>{
  const [sx,sy]=start,[ex,ey]=end,links=Math.ceil(Math.hypot(ex-sx,ey-sy)/1.45);
  const angle=-Math.atan2(ex-sx,ey-sy)*180/Math.PI;
  return l(`M${sx} ${sy}L${ex} ${ey}`,near?'#947b54':'#806b50',near?.36:.3)+Array.from({length:links},(_,i)=>{
   const t=(i+.5)/links,cx=sx+(ex-sx)*t,cy=sy+(ey-sy)*t;
   const color=near?(i%2?'#e0c591':'#b29463'):(i%2?'#c9ab77':'#997f56');
   return `<ellipse cx="${cx}" cy="${cy}" rx="${i%2?.34:.51}" ry=".86" fill="none" stroke="${color}" stroke-width=".26" transform="rotate(${angle} ${cx} ${cy})"/>`;
  }).join('');
 };
 return g('qwen-bag-weight-bearing-chain',
  leg([x+.87,y+2.91],[113.5,142.6+drop],false)+leg([x-1.67,y+2.85],[101,142.4+drop],true)+
  l(bridge,'#745e45',.74)+l(bridge,'#d5b884',.43)+
  l('M105.18 129.57C104.91 128.56 105.31 127.59 106.08 127.19','#f5e3b9',.2));
}

export function qwenBagStructureFinish(){
 return g('qwen-round3-pouch-sewn-return-and-hardware',
  p('M113.3 142.2C116.2 146.1 118.2 151 117.7 154.7C117.1 158.4 112.5 159.8 108.3 159.9L108.4 158.8C112.8 158.5 115.8 157.1 116.1 154.5C116.6 150.6 114.4 146.4 113.3 142.2Z','#8397ba','none',0,'opacity=".65"')+
  l('M114 143.7C115.6 147.1 117.2 151.5 116.8 154.8C116.3 157.5 112.9 158.7 110.2 159.1','#f5f1fa',.23)+
  p('M101.5 141.7C104.7 140.7 110 140.8 113 141.8L112.6 143C108.4 142 104.9 142.4 101.4 143.4Z','#8797b8','none',0,'opacity=".48"')+
  l('M101.6 141.6C105.4 140.9 109.9 141 112.9 141.9','#e8d7b5',.3)+
  `<ellipse cx="101" cy="142.4" rx=".65" ry=".95" fill="#b29b76" stroke="#756753" stroke-width=".16"/><ellipse cx="113.5" cy="142.6" rx=".65" ry=".95" fill="#b29b76" stroke="#756753" stroke-width=".16"/>`+
  l('M100.9 141.8L100.7 142.5M113.4 141.9L113.2 142.6','#f5e4bc',.19));
}

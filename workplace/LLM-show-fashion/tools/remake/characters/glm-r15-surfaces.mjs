import {namespace} from '../../fashion-character.mjs';
import {path as p,line as l,group as g,clip,tress,brush,fold} from '../../fashion-brushwork.mjs';


function lockPoint(knots,t){
 const z=Math.min(knots.length-1-1e-6,Math.max(0,t)*(knots.length-1)),i=Math.floor(z),u=z-i;
 const a=knots[Math.max(0,i-1)],b=knots[i],c=knots[Math.min(i+1,knots.length-1)],d=knots[Math.min(i+2,knots.length-1)];
 return [0,1,2].map(k=>.5*(2*b[k]+(-a[k]+c[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(-a[k]+3*b[k]-3*c[k]+d[k])*u*u*u));
}
function hairStroke(knots,offset,start,end,width){
 const out=[];for(let j=0;j<=9;j++){
  const t=start+(end-start)*j/9,a=lockPoint(knots,t-.002),b=lockPoint(knots,t+.002),v=lockPoint(knots,t),len=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
  const shift=v[2]*(offset+.07*Math.sin(j/9*Math.PI));
  out.push([v[0]+(b[1]-a[1])/len*shift,v[1]-(b[0]-a[0])/len*shift,width*Math.sin(j/9*Math.PI)**1.2]);
 }return out;
}

// R15 retains the passed mother-fall boundaries and registered rooted locks.
// Darker continuous fibre paint carries unequal, shorter reflected bundles;
// peak position, width and interruption follow each actual lock tangent.
export function glmR15FallPaint(id,source){
 const right=id.includes('right'),k='glm-r15-rooted-fall-'+id;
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
 const c={base:'#222630',mid:'#292d38',shadow:'#111923',edge:'#141a23',light:'#51495e',glint:'#75677e'};
 let paint=p('M32 24H106V117H32Z','#1d222c');
 // Replace the old long fibre stack rather than piling more lines over it.
 for(const [i,knots]of centres.entries()){
  paint+=tress(k+'-mother-'+i,knots,c,{density:0,shine:0});
  // Unequal receiving faces open on different bends, not a striped texture.
  const bend=(right?[.36,.63,.44,.74,.56]:[.59,.32,.72,.48,.66])[i];
  paint+=brush(k+'-deep-turn-'+i,hairStroke(knots,-.26,.12+i*.019,.86-i*.021,[.43,.29,.51,.32,.38][i]),'#111823',.78);
  const count=[33,39,35,29,23][i];
  for(let q=0;q<count;q++){
   // Nonuniform spacing belongs to the same root-to-tip mother curve.
   const f=-.88+1.76*((q*.61803398875+i*.137)%1);
   const start=.025+((q*7+i*3)%19)*.017;
   const end=Math.min(.98,start+.31+((q+i*4)%7)*.071);
   const w=[.013,.024,.008,.017,.031,.011][(q+i)%6];
   paint+=brush(k+'-rooted-fibre-'+i+'-'+q,hairStroke(knots,f,start,end,w),q%4===0?'#101620':q%3===0?'#6e607c':'#484253',q%4===0?.86:.60);
  }
  const windows=right?[[.14,.30],[.51,.73],[.25,.42],[.68,.90],[.40,.61]]:[[.39,.62],[.16,.31],[.64,.85],[.29,.49],[.73,.95]];
  const [start,end]=windows[i];
  for(let q=0;q<11;q++){
   const f=-.11+[.021,.078,.143,.227,.252,.331,.414,.449,.527,.591,.648][q];
   paint+=brush(k+'-convex-peak-'+i+'-'+q,hairStroke(knots,f,start+(q%4)*.012,end-(q%3)*.021,[.018,.012,.028,.009,.022][(q+i)%5]),'#a18bab',.45+(q%3)*.055);
  }
  // A smaller reflected group branches after the principal convex peak.
  for(let q=0;q<5;q++)paint+=brush(k+'-secondary-peak-'+i+'-'+q,hairStroke(knots,-.51+q*.061,Math.max(.08,bend-.07),Math.min(.96,bend+.12+q*.009),.013),'#7b6c89',.48);
 }
 // Interrupted, curved peaks live on one side of a lock. Dark valleys open
 // at different heights; no straight full-length silver ribbon is retained.
 paint+=right?
  l('M84.1 45C85 55 86.9 63 87.8 69M89.6 78Q90.3 88 88.8 94M92.8 91Q92.4 101 89.7 106.8','#a599ad',.12,'stroke-opacity=".55"')+
  p('M85.9 60C88.7 70 89.2 81 87.8 91C88.1 81 86.9 71 85.9 60Z','#111823'):
  l('M55.4 46Q53.9 57 52.6 63M49.5 73Q46.8 83 46.5 90M45.5 96Q45.5 104 49.2 109','#a599ad',.12,'stroke-opacity=".55"')+
  p('M53.2 61C51.4 73 47.6 82 47.3 92C46.4 83 50.2 72 53.2 61Z','#111823');
 return g(k,`<defs><mask id="${k}-alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226">${namespace(source.replace(/#[a-f\d]{6}/gi,'#ffffff'),k+'-native-boundary')}</mask></defs><g mask="url(#${k}-alpha)">${paint}</g>`);
}


// Paint inside the accepted apron clip, below the hand shadow, emblem and hem.
export function glmR15ApronReturns(){
 const k='glm-r15-apron-load';
 return g(k,
  '<defs><linearGradient id="'+k+'-face" x1="0" x2="1"><stop stop-color="#bba8c7" stop-opacity="0"/><stop offset=".35" stop-color="#bba8c7" stop-opacity=".65"/><stop offset=".61" stop-color="#937ba7" stop-opacity=".64"/><stop offset="1" stop-color="#d1bedc" stop-opacity="0"/></linearGradient></defs>'+
  p('M66.9 116.4C66.6 129.1 63.8 137.8 61.7 147.9C59.8 157.2 57.2 164.2 57.7 172.8C58.1 180.4 60.2 184.2 59.8 191.8C57.3 186.3 55.3 181.8 55.8 174.6C56.3 163.4 58.3 154.5 60.9 144.8C63.8 134 65.8 126 66.9 116.4Z','url(#'+k+'-face)')+
  p('M62.2 141.8C61.6 149.8 58.5 158.7 58 165.7C56.9 160.7 58.4 151.9 62.2 141.8Z','#fffafd','none',0,'opacity=".82"')+
  fold(k+'-short-waist-fork',[[60.2,116.2,.01],[58.6,125.4,.29],[55.3,136.8,.91],[53.1,145.8,.02]],{shadow:'#b3a0c0',deep:'#917b9f',light:'#fffafd'})+
  fold(k+'-lower-release',[[53.5,174.8,.01],[52.1,184.4,.25],[47.6,195.6,1.34],[45.2,202.9,.02]],{shadow:'#bba8c7',deep:'#9a83aa',light:'#fffafd'})+
  p('M66.7 185.6C66.8 193.3 69 198.5 69.1 203.2C66.7 201.2 65.7 192.9 66.7 185.6Z','#b8a3c6')+
  l('M58.8 127.2Q57.8 131.3 56.7 134.4M49.7 194.6Q48.7 198 47.3 200.2','#fffafd',.17));
}

// Specific short fabric returns on the existing dark skirt pattern.
// Each field is clipped to the same fitted panel by the caller.
export function glmR15DarkSkirtReturns(name){
 const right=name==='right';
 const knots=right?
  [[81.9,110.8,.02],[85.5,127.6,.3],[91.4,150.7,1.5],[97.8,172.2,.3],[104.7,186.8,.01]]:
  [[57.6,110.3,.02],[53.2,126.1,.25],[46.1,144.7,1.4],[40.4,169.6,.4],[32.7,190.1,.01]];
 return g('glm-r15-dark-'+name+'-loaded-return',fold('glm-r15-dark-'+name+'-valley',knots,{shadow:'#191723',deep:'#13131d',light:'#72647e'})+
  (right?p('M89.5 144.1C93 151.7 94.1 159.6 97.7 165.3C93.4 162.3 92 154.2 89.5 144.1Z','#6c5f78','none',0,'opacity=".6"'):
   p('M48.2 143.4C46.3 151.7 42.7 159.2 41.9 165.7C41.2 160.4 44.3 149.5 48.2 143.4Z','#74667e','none',0,'opacity=".57"')));
}

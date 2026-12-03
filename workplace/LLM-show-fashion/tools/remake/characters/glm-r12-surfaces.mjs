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

// R12 retains the passed mother-fall boundaries and registered rooted locks.
// Darker continuous fibre paint carries unequal, shorter reflected bundles;
// peak position, width and interruption follow each actual lock tangent.
export function glmR12FallPaint(id,source){
 const right=id.includes('right'),k='glm-r12-rooted-fall-'+id;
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
 const c={base:'#222630',mid:'#343542',shadow:'#111923',edge:'#141a23',light:'#565263',glint:'#81758e'};
 let paint=p('M32 24H106V117H32Z','#20232e');
 for(const [i,knots]of centres.entries()){
  paint+=tress(k+'-lock-'+i,knots,c,{density:[24,32,29,23,17][i],shine:.1});
  const windows=[[.13,.38],[.39,.68],[.67,.91]];
  for(let j=0;j<3;j++){
   const [a,b]=windows[(j+i)%3],start=a+((i*3+j)%5)*.013,end=b-((i+j*2)%4)*.017;
   for(let q=0;q<7;q++){
    const offset=-.24+q*.097+.14*Math.sin(i*1.7+j),w=[.018,.029,.013,.039,.021][(q+i)%5];
    paint+=brush(k+'-broken-peak-'+i+'-'+j+'-'+q,hairStroke(knots,offset,start,end,w),'#a799b0',.24+.045*((q+i+j)%4));
   }
  }
  paint+=brush(k+'-short-root-valley-'+i,hairStroke(knots,-.63,.11+i*.035,.39+i*.05,.16),'#101722',.61);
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

// Same measured hip/knee anchors as the existing panel. The short returns
// branch from a loaded fold and end at unequal heights inside that panel.
export function glmR12Curtain(name,x,y){
 const right=name==='right',dir=right?1:-1,root=right?x+1:x-5;
 const c={shadow:'#191822',deep:'#10141e',light:'#83768d'};
 const knots=[[root+(right?-8:3.5),y-31,.03],[root+dir*2.3,y-15,.57],[root+dir*5.4,y+2,1.2],[root+dir*7.4,y+17,.04]];
 const local=
  p('M2-13C2-6 5.1-1.1 5.4 3.3C6.3 7.1 8.9 9.5 9.3 14C6.1 10.5 4.9 7.3 4.4 3.4C4-.5 2.3-5.8 2-13Z','#10141e','none',0,'opacity=".76"')+
  p('M2.6-9.3C3.9-4.9 5.7-2.9 6.4.5C7.1 4.5 8.4 6.7 9.2 8.8C6.7 6.6 5.7 4.2 5.4 1C5-2.3 3.3-5.1 2.6-9.3Z','#75687f','none',0,'opacity=".65"')+
  p('M6.8 23C7.9 27.4 11.8 30.1 13.2 35.5C10.4 33.9 8 30.6 6.8 23Z','#12141f')+
  l('M7.6 24.9Q9.4 28.7 11.2 30.2M3.2-8.3Q4.4-4.7 5.1-3.7','#a293ac',.15,'stroke-opacity=".64"');
 return g('glm-r12-'+name+'-cloth-short-returns',fold('glm-r12-'+name+'-loaded-branch',knots,c)+g('glm-r12-'+name+'-fold-facings',local,`translate(${root} ${y}) scale(${dir} 1)`));
}

export function glmR12ApronEdge(){
 let s=p('M33.4 202.7C44.5 207.1 57.7 209.2 72.8 208.1L72.55 209.12C57.6 210.2 43.9 208.05 33.1 203.75Z','#aa9ab5','none',0,'opacity=".53"')+
  l('M33.6 202.92C44.8 207.2 58.1 209.1 72.7 208.17','#fffafd',.21);
 for(let i=0;i<43;i++){
  const t=i/42,x=34.1+37.6*t,y=203.25+4.18*Math.sin(t*Math.PI/2),h=[.57,.83,.66,.94,.72][i%5],angle=17*(1-t)-3;
  s+=g('glm-r12-apron-hem-eyelet-'+i,
   p(`M0 0Q-.36 ${h*.32}-.29 ${h*.68}Q0 ${h+ .14} .29 ${h*.68}Q.36 ${h*.32} 0 0Z`,'#a291ae')+
   l(`M-.22 ${h*.08}Q-.43 ${h*.54} 0 ${h+.1}Q.43 ${h*.54} .22 ${h*.08}M0 ${h+.17}V${h+.43}`,'#fdf8fc',.11),`translate(${x} ${y}) rotate(${angle})`);
 }
 return g('glm-r12-apron-turned-sewn-hem',s);
}


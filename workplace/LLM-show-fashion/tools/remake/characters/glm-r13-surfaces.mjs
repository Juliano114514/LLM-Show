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

// R13 retains the passed mother-fall boundaries and registered rooted locks.
// Darker continuous fibre paint carries unequal, shorter reflected bundles;
// peak position, width and interruption follow each actual lock tangent.
export function glmR13FallPaint(id,source){
 const right=id.includes('right'),k='glm-r13-rooted-fall-'+id;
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
 for(const [i,knots]of centres.entries()){
  paint+=tress(k+'-lock-'+i,knots,c,{density:[24,32,29,23,17][i],shine:.06});
  const windows=[[.12,.28],[.35,.53],[.65,.82]];
  for(let j=0;j<3;j++){
   const [a,b]=windows[(j+i)%3],start=a+((i*3+j)%5)*.013,end=b-((i+j*2)%4)*.017;
   for(let q=0;q<7;q++){
    const offset=-.24+q*.097+.14*Math.sin(i*1.7+j),w=[.018,.029,.013,.039,.021][(q+i)%5];
    paint+=brush(k+'-broken-peak-'+i+'-'+j+'-'+q,hairStroke(knots,offset,start,end,w),'#a799b0',.24+.045*((q+i+j)%4));
   }
  }
  // Unequal broad valley returns interrupt the sustained reflected field.
  paint+=brush(k+'-root-valley-'+i,hairStroke(knots,-.38,.18+i*.027,.57+i*.035,.24),'#101722',.8);
  paint+=brush(k+'-turn-overlap-'+i,hairStroke(knots,.29,.52+i*.021,.84+i*.016,.18),'#151b26',.88);
  for(let q=0;q<13;q++){
   const start=.09+((i*7+q*3)%17)*.025,end=Math.min(.97,start+.22+((i+q)%5)*.058);
   paint+=brush(k+'-split-fibre-'+i+'-'+q,hairStroke(knots,-.77+q*.119,start,end,[.012,.018,.009,.026][q%4]),q%3?'#7e7089':'#10151f',q%3?.63:.88);
  }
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

// Added inside the accepted apron clip, before the existing stitching/hem.
// Valleys fork from the waist load and turn back at different heights.
export function glmR13ApronPlanes(){
 const planes=
  p('M62.4 118C61.8 130 57.7 143.6 54.2 151.9C51.7 157.8 51.2 164.9 49.1 170.1C49.6 161.2 50.4 155.8 52.8 149.2C56.6 138.8 60.8 127.4 62.4 118Z','#b9a8c4','none',0,'opacity=".64"')+
  p('M55.3 147.8C53.4 155.3 51.6 161.7 52.2 168.8C50.4 164.6 50.8 159.6 52.1 154.9Z','#fffafd')+
  p('M65.9 132.6C65 142.9 66.1 153.4 64 162.3C61.9 170.5 60.1 177 61.2 184.7C58.8 179.1 59.2 172.5 61.3 164C64 152.7 63.7 143.7 65.9 132.6Z','#b3a0bf','none',0,'opacity=".63"')+
  p('M62.6 164C61.6 169.4 61.5 174.6 62.4 179.1C62.6 181 62.3 184.3 61.5 186.2C61.4 180.7 59.9 177.4 61 172Z','#fffcfe')+
  p('M44.7 177.6C44.2 184.4 40.7 191.7 39.5 198.7L38.4 202.1C38.3 195.5 42.9 184.1 44.7 177.6Z','#b0a0bd','none',0,'opacity=".59"')+
  p('M68.1 185.8C68.6 191.8 70 197.6 70.7 203.3C68.2 199.6 67.4 191.9 68.1 185.8Z','#c2b1cb')+
  l('M54 152.4Q52.6 156.8 52.5 159.4M64 164.7Q62.7 170.8 63 174.1M41 192.7L39.6 199.2','#fdf9fd',.18,'stroke-opacity=".85"');
 // Fine sewn motifs follow the sloping left facing. Dense detail belongs to
 // this edge; the free hanging cloth keeps broader loaded planes.
 let lace='';
 for(let i=0;i<35;i++){
  const t=i/34,y=135+65*t,x=54.8-22.4*t+.7*Math.sin(t*Math.PI),h=[.62,.87,.73,1.02][i%4];
  lace+=g('glm-r13-apron-inset-lace-'+i,
   p(`M0 0Q-.48 ${h*.5} 0 ${h}Q.48 ${h*.5} 0 0Z`,'#a698b3')+
   l(`M-.43 -.12Q-.78 ${h*.4} 0 ${h+.33}Q.78 ${h*.4} .43 -.12M0 ${h+.33}L.24 ${h+.62}`,'#fffbff',.12),`translate(${x} ${y}) rotate(18)`);
 }
 return g('glm-r13-apron-loaded-forks-and-inset-lace',planes+lace);
}

// Short elbow-load forks stay inside each caller's actual sleeve silhouette.
// The anchors and rotation come from the existing sleeve, never from skin.
export function glmR13SleeveReturns(id,x,y,angle=0){
 let s=p('M-4.2-13.6C-3.7-8.9-1.4-6.1 .7-5.3C2.3-4.7 3.2-3.6 3.7-2C1.7-3.7.2-3.3-1.3-4.2C-3.3-5.6-4.5-9.5-4.2-13.6Z','#a996b9','none',0,'opacity=".72"')+
  p('M-3-10.1C-2.7-7.1-.8-5.9 1.1-5.6C-.5-5.3-2.2-6.5-3-8Z','#fffbfd')+
  p('M3.1-10.8C3.7-6.4 2.2-2.6 .4-1.2C-.9-.2-1.6 .3-1.8 1.8C-2.6 .1-1.2-1.5.2-2.6C2.1-4.5 3.1-7.7 3.1-10.8Z','#c3b1cd')+
  p('M-3 3.4C-.7 5.1 2.8 5.2 4.3 3.2C3.7 6.7 0 6.5-3 3.4Z','#a18aae','none',0,'opacity=".76"')+
  l('M-2.4-7.2Q-1.7-5.6-.3-5.2M1.7-2.4Q.8-1.3-.2-.9M-1.5 4.6Q.2 5.5 1.9 5','#fffaff',.15);
 return g('glm-r13-'+id+'-unequal-elbow-forks',s,`translate(${x} ${y}) rotate(${angle})`);
}

export function glmR13BookSleeve(){
 // The accepted book sleeve has its own cross-body elbow. Replay through
 // the same foreground clip so no seam/duplicate returns appear at the book.
 return g('glm-r13-book-sleeve-forks',
  p('M84.7 67.8C85.2 72.5 86.6 76.6 88.6 78.5C89.2 79.2 89.8 79.3 90.6 79.9C88.4 79.6 87.1 78.4 86.5 77C85.4 74.6 85 71.4 84.7 67.8Z','#a694b5','none',0,'opacity=".66"')+
  p('M87.1 78.1C88.3 80.6 90.4 81.9 90.9 83.7C90.7 85.7 88.9 86.3 87.1 86.5C88.8 85.8 89.7 85 89.6 83.9C89.3 81.8 88.2 80.9 87.1 78.1Z','#c4b2cd')+
  p('M76.6 87.2C79.8 88.5 83.9 89 87 88.4C84.5 89.9 80.3 89.3 76.6 87.2Z','#fffafd')+
  l('M85.9 74.5L86.5 76.6M89 82.2Q89.6 83.1 89.4 84M80.8 88.9Q82.3 89.3 83.6 89.2','#8f7b9f',.14,'stroke-opacity=".64"'));
}


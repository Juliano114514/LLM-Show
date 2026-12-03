import {namespace} from '../../fashion-character.mjs';
import {path as p,group as g,tress,brush} from '../../fashion-brushwork.mjs';

function point(knots,t){
 const z=Math.min(knots.length-1-1e-6,Math.max(0,t)*(knots.length-1)),i=Math.floor(z),u=z-i;
 const a=knots[Math.max(0,i-1)],b=knots[i],c=knots[Math.min(i+1,knots.length-1)],d=knots[Math.min(i+2,knots.length-1)];
 return [0,1,2].map(k=>.5*(2*b[k]+(-a[k]+c[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(-a[k]+3*b[k]-3*c[k]+d[k])*u*u*u));
}
function stroke(knots,offset,start,end,width){
 return Array.from({length:11},(_,j)=>{
  const t=start+(end-start)*j/10,a=point(knots,t-.002),b=point(knots,t+.002),v=point(knots,t),len=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
  const shift=v[2]*(offset+.055*Math.sin(j/10*Math.PI));
  return [v[0]+(b[1]-a[1])/len*shift,v[1]-(b[0]-a[0])/len*shift,width*Math.sin(j/10*Math.PI)**.9];
 });
}

// Root/outer alpha and all existing rigid mother-fall placements are unchanged.
// R21 replaces the regular fibre stack with individually located receiving
// faces. Each short peak rounds the lock and ends before its returning valley.
export function glmR21FallPaint(id,source){
 const right=id.includes('right'),k='glm-r21-broken-fall-'+id;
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
 // [start, end, face side, width] are deliberately drawn per visible lock.
 // In particular the outer left turn opens low while the outer right turns
 // open higher; the two falls do not share an alternating stripe template.
 const peaks=right?[
  [[.18,.31,.24,.12],[.64,.72,-.12,.07]],
  [[.41,.57,.31,.19],[.82,.9,.08,.10]],
  [[.22,.34,.42,.13],[.69,.81,.21,.17]],
  [[.46,.62,.36,.18],[.86,.94,-.08,.08]],
  [[.34,.47,.15,.12],[.68,.79,.32,.15]],
 ]:[
  [[.33,.48,.28,.15],[.76,.86,.07,.09]],
  [[.16,.27,.35,.11],[.54,.69,.22,.18]],
  [[.4,.56,.4,.19],[.79,.9,.12,.12]],
  [[.24,.37,.16,.12],[.63,.8,.38,.2]],
  [[.42,.53,.32,.14],[.74,.87,.18,.13]],
 ];
 let paint=p('M32 24H106V117H32Z','#1d222c');
 const c={base:'#222630',mid:'#292c36',shadow:'#111923',edge:'#141a23',light:'#51495e',glint:'#75677e'};
 for(const [i,knots] of centres.entries()){
  paint+=tress(k+'-mother-'+i,knots,c,{density:0,shine:0});
  paint+=brush(k+'-receding-'+i,stroke(knots,-.49,.1+i*.023,.89-i*.017,[.27,.36,.31,.23,.28][i]),'#101720',.83);
  // Quiet root-to-tip fibres are mostly dark. Reflections have a separate,
  // substantially shorter extent so they cannot fuse into long silver rails.
  for(let q=0;q<13;q++){
   const f=-.83+1.62*((q*.61803398875+i*.193)%1),start=.045+((q*5+i*3)%13)*.021;
   paint+=brush(k+'-quiet-fibre-'+i+'-'+q,stroke(knots,f,start,Math.min(.97,start+.3+(q%4)*.083),[.013,.018,.009,.022][q%4]),q%3?'#494150':'#111720',q%3?.39:.76);
  }
  for(const [j,[a,b,side,width]] of peaks[i].entries()){
   paint+=brush(k+'-receiving-face-'+i+'-'+j,stroke(knots,side,a,b,width),'#786d84',.62);
   // Three unequal tapered filaments on each receiving face, staggered at
   // both ends; the lit face stays broader than its individual hair fibres.
   for(let q=0;q<3;q++)paint+=brush(k+'-peak-fibre-'+i+'-'+j+'-'+q,stroke(knots,side+[-.09,.018,.13][q],a+[.007,.025,.044][q],b-[.032,.008,.019][q],[.021,.036,.014][q]),'#b0a1b8',q===1?.73:.49);
   paint+=brush(k+'-turning-gap-'+i+'-'+j,stroke(knots,side-.24,b+.012,Math.min(.985,b+.065+(i%3)*.018),.14),'#101720',.9);
  }
 }
 return g(k,`<defs><mask id="${k}-alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226">${namespace(source.replace(/#[a-f\d]{6}/gi,'#ffffff'),k+'-native-boundary')}</mask></defs><g mask="url(#${k}-alpha)">${paint}</g>`);
}

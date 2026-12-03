import {glmR13FallPaint} from './glm-r13-surfaces.mjs';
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

// R14 daughter locks branch and rejoin within each accepted mother fall.
// Original R13 paint/alpha, root centre-lines and rigid selectors stay intact.
export function glmR14FallPaint(id,source){
 const right=id.includes('right'),k='glm-r14-split-fall-'+id;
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

 let detail='';
 for(const[i,knots]of centres.entries()){
  const start=[.07,.12,.05,.19,.14][i],end=[.94,.87,.97,.89,.93][i];
  const split=right?[.34,.47,.3,.58,.42][i]:[.49,.31,.56,.38,.61][i];
  const track=(offset,a,b,w)=>{
   const result=[];for(let j=0;j<=17;j++){
    const t=a+(b-a)*j/17,v=lockPoint(knots,t),p0=lockPoint(knots,t-.002),p1=lockPoint(knots,t+.002),len=Math.hypot(p1[0]-p0[0],p1[1]-p0[1])||1;
    const spread=Math.exp(-(((t-split)/.22)**2)),off=v[2]*(offset+.28*spread*(right?1:-1));
    result.push([v[0]+(p1[1]-p0[1])/len*off,v[1]-(p1[0]-p0[0])/len*off,w*Math.sin(j/17*Math.PI)**1.4]);
   }return result;
  };
  detail+=brush(k+'-daughter-shadow-'+i,track(-.08,start,end,[.30,.24,.36,.21,.27][i]),'#101722',.7);
  // Peak windows are intentionally different for each lock and each side.
  const windows=right?[[.19,.4],[.57,.76],[.28,.49],[.68,.91],[.43,.69]]:[[.43,.65],[.18,.37],[.63,.86],[.3,.51],[.71,.94]];
  const[a,b]=windows[i];
  for(let j=0;j<12;j++){
   const off=.13+j*.047,w=[.012,.022,.009,.016,.028][(j+i)%5],s=a+(j%3)*.021,e=b-(j%4)*.016;
   detail+=brush(k+'-daughter-peak-'+i+'-'+j,track(off,s,e,w),'#95839f',.4+.04*(j%4));
  }
  for(let j=0;j<7;j++)detail+=brush(k+'-root-fibre-'+i+'-'+j,track(-.67+j*.072,.04+(j%3)*.018,.27+i*.018,.014),'#51465f',.52);
 }
 const mask=namespace(source.replace(/#[a-f\d]{6}/gi,'#ffffff'),k+'-boundary');
 return glmR13FallPaint(id,source)+g(k,'<defs><mask id="'+k+'-alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226">'+mask+'</mask></defs><g mask="url(#'+k+'-alpha)">'+detail+'</g>');
}

export function glmR14RearShell(source){
 const k='glm-r14-rear-shell',c={base:'#242531',mid:'#30303d',shadow:'#171d28',edge:'#161b24',light:'#554b60',glint:'#80718b'};
 const locks=[
  [[69.2,23.6,.02],[62.4,26.6,1.8],[58.6,34.9,1.6],[58.1,45.3,1.25],[60.2,55.9,.02]],
  [[68.2,24.2,.02],[61.5,29.4,1.1],[59.8,39.2,1.3],[61,50.8,.9],[62.8,62.4,.02]],
  [[70.2,23.8,.02],[75.5,27.6,1.7],[78.7,37.6,1.5],[78.8,50.2,1.1],[76.6,65.2,.02]],
  [[72.7,25.3,.02],[78,32.9,1.2],[80,43,1],[79.4,55.7,.7],[75.3,68.3,.02]],
 ];
 let paint='';for(const[i,knots]of locks.entries()){
  paint+=tress(k+'-rooted-lock-'+i,knots,c,{density:[17,13,19,11][i],shine:.09});
  for(let j=0;j<9;j++)paint+=brush(k+'-root-fibre-'+i+'-'+j,hairStroke(knots,-.6+j*.14,.09+(j%4)*.026,.55+(j%3)*.087,.013),'#8c7897',.33);
 }
 return source+g(k,`<defs><mask id="${k}-alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226">${namespace(source.replace(/#[a-f\d]{6}/gi,'#ffffff'),k+'-native-alpha')}</mask></defs><g mask="url(#${k}-alpha)">${paint}</g>`);
}

export function glmR14TempleFibres(source){
 const k='glm-r14-visible-temple',c={base:'#262834',mid:'#383444',shadow:'#171d27',edge:'#171c25',light:'#685b74',glint:'#93819f'};
 const locks=[
  [[65.2,25.1,.03],[58.9,30.2,1.45],[55.6,37.7,1.35],[54.2,45.6,.8],[54.9,50.8,.01]],
  [[63.1,26.4,.03],[57.8,32.7,.88],[56.1,39.5,.83],[55.9,46.8,.55],[56.3,50.4,.01]],
  [[77.4,27.3,.03],[81.9,33.5,.82],[84,40.3,.86],[84.7,47.5,.58],[84.1,50.6,.01]],
 ];
 let paint='';for(const[i,knots]of locks.entries()){
  paint+=tress(k+'-rooted-return-'+i,knots,c,{density:[17,11,13][i],shine:.16});
  paint+=brush(k+'-dark-separation-'+i,hairStroke(knots,-.22,.19,.88,.13),'#101722',.75);
  for(let j=0;j<8;j++)paint+=brush(k+'-fine-peak-'+i+'-'+j,hairStroke(knots,.1+j*.064,.18+(j%3)*.043,.68+(j%4)*.052,[.018,.012,.023,.014][j%4]),'#a78eb1',.37);
 }
 // The existing R08 fringe output, including its accepted slit closing,
 // supplies the exact alpha. No new hair is drawn over bare face/eyes.
 return source+g(k,`<defs><mask id="${k}-alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226">${namespace(source.replace(/#[a-f\d]{6}/gi,'#ffffff'),k+'-accepted-fringe-alpha')}</mask></defs><g mask="url(#${k}-alpha)">${paint}</g>`);
}

// Inside the existing front apron clip; keeps its accepted waist and S folds.
export function glmR14ApronReturns(){
 const c={shadow:'#ad9bbb',deep:'#8e7d9d',light:'#fffafd'};
 return g('glm-r14-apron-pressure-hierarchy',
  fold('glm-r14-apron-loaded-left-valley',[[59.6,116.3,.02],[57.1,133.2,.63],[54.5,150.6,1.22],[50.7,166.7,.35],[51.9,179.4,.02]],c)+
  fold('glm-r14-apron-lower-return',[[56.8,164.8,.02],[55.8,180.1,.8],[56.8,191.7,1.15],[54.9,202.1,.02]],{...c,shadow:'#bbaaC5'})+
  p('M57.6 143.2C56.1 149.9 57.4 154.2 55.4 159.1C55.1 154.8 54.7 151.1 57.6 143.2Z','#fffafd')+
  l('M57.4 127.2Q56.6 131.4 56.2 135.7M55.7 180.9Q55.6 186.3 56.3 189.7','#fdf8ff',.17));
}

function cubic(a,b,c,d,t){return [0,1].map(i=>(1-t)**3*a[i]+3*(1-t)**2*t*b[i]+3*(1-t)*t*t*c[i]+t**3*d[i]);}

// Sewn diamond/rail detail is observed on the actual JPG hanging white
// return. Its control points use the same rightPull as the real skirt panel.
export function glmR14ReturnedCloth(rightPull=0){
 const upper=[[82.8,106.2],[86.1,112.1],[91.5+rightPull*.42,117.8],[96.3+rightPull*.68,130.1]];
 const lower=[upper[3],[101.7,145.6],[106.05,161],[111,172.9]];
 const edge=t=>t<.37?cubic(...upper,t/.37):cubic(...lower,(t-.37)/.63);
 const inside=(t,inset)=>{const q=edge(t);return [q[0]-inset,q[1]+.2];};
 const pathFor=inset=>Array.from({length:37},(_,i)=>(i?'L':'M')+inside(.08+.89*i/36,inset).map(v=>v.toFixed(3)).join(' ')).join('');
 let detail=l(pathFor(1.55),'#9d8daa',.18,'stroke-opacity=".76"')+l(pathFor(1.95),'#fffaff',.19);
 for(let i=0;i<31;i++){
  const t=.1+.86*i/30,[x,y]=inside(t,2.55),a=edge(Math.min(.999,t+.002)),b=edge(Math.max(0,t-.002)),angle=Math.atan2(a[1]-b[1],a[0]-b[0])*180/Math.PI-90;
  const h=[.7,1,.82,1.12,.76][i%5];
  detail+=g('glm-r14-return-sewn-diamond-'+i,
   p(`M0 ${-h}L.38 0L0 ${h}L-.38 0Z`,'none','#9c8da9',.13)+
   l(`M-.18 0L0 ${h*.65}L.2 0M0 ${h+.15}V${h+.55}`,'#fffaff',.11),`translate(${x} ${y}) rotate(${angle})`);
 }
 const v1=[inside(.14,4.1),inside(.3,5.5),inside(.52,6),inside(.65,4.4)].map((q,i)=>[...q,[.02,.75,1.2,.02][i]]);
 const v2=[inside(.55,8.1),inside(.7,7.4),inside(.84,6.4),inside(.97,4.3)].map((q,i)=>[...q,[.02,.9,.65,.02][i]]);
 return g('glm-r14-return-loaded-folds-and-stitched-rail',
  fold('glm-r14-return-waist-fork',v1,{shadow:'#b3a2c0',deep:'#9783a7',light:'#fffaff'})+
  fold('glm-r14-return-lower-fold',v2,{shadow:'#a996b8',deep:'#8f7ca0',light:'#fffafd'})+detail);
}

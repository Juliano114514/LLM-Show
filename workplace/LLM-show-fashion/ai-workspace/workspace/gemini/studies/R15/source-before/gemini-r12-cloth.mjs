import {path as p,group} from '../../fashion-brushwork.mjs';

// Each axis starts below its actual upper band and ends on its hanging cloth.
// It does not remap a hand, cuff, collar or bare-arm coverage parcel.
const plans={
 'standard-left':[55,77,44,103,3.3,1],
 'standard-right':[90,79,99,106,3.4,-1],
 'pose-0-left':[49,77,40,110,3.7,1],
 'pose-0-right':[90,77,102,106,2.7,-1],
 'pose-1-left':[53,77,40,107,3.3,1],
 'pose-1-right':[89,78,96,116,3.0,-1],
 'pose-3-left':[52,77,42,113,3.4,1],
 'pose-3-right':[87,77,92,104,2.7,-1]
};

// Local closed tuck, rolled face and short broken crest. The navy exterior is
// matte and compressed, while the unchanged ivory lining keeps its soft light.
export function geminiR12SleeveFaces(plan){
 const values=plans[plan];if(!values)throw Error('Missing R12 sleeve load '+plan);
 const [bx,by,hx,hy,w,side]=values,dx=hx-bx,dy=hy-by;
 const angle=Math.atan2(dy,dx)*180/Math.PI,length=Math.hypot(dx,dy);
 const id='gemini-r12-'+plan;
 const defs=`<defs><linearGradient id="${id}-matte" x1=".1" y1=".1" x2=".3" y2=".9"><stop stop-color="#39314e"/><stop offset=".44" stop-color="#615270"/><stop offset=".72" stop-color="#77647d"/><stop offset="1" stop-color="#42364f"/></linearGradient><linearGradient id="${id}-reverse" x1=".1" y1=".2" x2=".7" y2="1"><stop stop-color="#383044"/><stop offset=".46" stop-color="#9b839f"/><stop offset=".68" stop-color="#bba5ba"/><stop offset="1" stop-color="#5e4969"/></linearGradient></defs>`;
 const paint=
  p('M0 -.6C7 -2.1 15 -1.4 24 -.3C18 -.4 14 1.6 8 1.7C4 1.6 2.4 .7 0 -.6Z','#30283f')+
  p('M2.5 -.25C8.4 -1.2 15.5 -.9 21.2 -.25C15.5 .25 12.4 .6 8.1 .85C5.5 .88 3.9 .45 2.5 -.25Z',`url(#${id}-matte)`)+
  p('M7 1.4C11 .8 15 1.2 18 2.4C21 3.8 25 2.6 28 1.3C26 3.9 22 5.1 18 4C14 2.7 11 2 7 1.4Z','#352c43')+
  p('M10.4 1.5C14.0 1.1 16.1 2 18.9 3C22.1 4.1 25.1 2.6 27.7 1.6C25.1 4.2 22.2 4.5 19 3.8C15.5 2.4 13.6 2.1 10.4 1.5Z',`url(#${id}-reverse)`)+
  p('M6.5 -.7C8.8 -.9 10.1 -.7 12.4 -.45C10.4 -.2 9.0 .0 7.7 .03Z','#ab929e','none',0,'opacity=".62"')+
  p('M18.9 3.0C20.6 3.7 22.8 3.6 24.5 2.9C23.2 3.9 21.2 4.0 19.8 3.5Z','#cbb5c6','none',0,'opacity=".68"');
 return group(id+'-load-folds',defs+group(id+'-physical-pockets',paint,`translate(${bx} ${by}) rotate(${angle}) scale(${length/28} ${side*w/3})`));
}

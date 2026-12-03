import {path as p,group} from '../../fashion-brushwork.mjs';

// Two or three unequal folds, drafted in the actual white facing of each
// sewing family. Coordinates stay inside the old facing clip; cuff, arm-band,
// shell, facing outline, seam, hem and skin parcels are never transformed.
const plans={
 'standard-left':[[47.5,75.8,42.0,81.4,1.25],[41.9,86.6,36.9,94.3,1.65],[38.4,99.6,35.1,103.7,.72]],
 'standard-right':[[111.0,81.8,107.2,88.9,.95],[107.4,94.7,112.0,101.8,1.6],[108.0,106.5,113.8,108.6,.8]],
 'pose-0-left':[[49.9,105.0,45.0,109.2,.7],[45.2,110.4,39.2,114.4,1.1],[38.3,115.8,36.1,116.8,.48]],
 'pose-0-right':[[101.2,85.8,103.5,91.5,.72],[104.2,96.0,108.9,102.8,1.05],[108.3,106.4,111.2,108.8,.62]],
 'pose-1-left':[[34.0,84.4,36.7,91.5,.85],[36.3,96.4,32.9,103.4,1.12],[32.8,108.7,30.7,112.5,.54]],
 'pose-1-right':[[101.0,109.1,103.6,114.4,.66],[102.6,118.3,101.3,122.5,.82]],
 'pose-3-left':[[48.8,105.2,44.2,109.7,.74],[43.0,112.6,38.0,117.0,1.18],[37.0,119.1,35.1,120.4,.44]],
 'pose-3-right':[[93.9,79.5,95.4,87.0,.78],[95.4,92.8,98.7,100.2,1.12],[99.0,105.0,102.7,109.5,.64]]
};

// A matte lavender compression pocket opens into an ivory returned face.
// Broken crests are shorter than hair ribbons and never repeat at equal steps.
export function geminiR13LiningFaces(plan){
 const folds=plans[plan];if(!folds)throw Error('Missing R13 lining '+plan);
 const id='gemini-r13-'+plan;
 const defs=`<defs><linearGradient id="${id}-pocket" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#a88eb6" stop-opacity=".16"/><stop offset=".55" stop-color="#92759f" stop-opacity=".76"/><stop offset="1" stop-color="#b49ac0" stop-opacity=".21"/></linearGradient><linearGradient id="${id}-return" x1="0" y1="0" x2=".15" y2="1"><stop stop-color="#fbf3f7"/><stop offset=".6" stop-color="#e6d5e8"/><stop offset="1" stop-color="#b59ac1"/></linearGradient></defs>`;
 return group(id+'-lining-folds',defs+folds.map(([bx,by,ex,ey,w],i)=>{
  const len=Math.hypot(ex-bx,ey-by),angle=Math.atan2(ey-by,ex-bx)*180/Math.PI;
  return group(id+'-tuck-'+i,
   p('M0 0C2 -.1 4.2 .6 6.1 .4C7.7 .3 8.8 -.3 10 -1.0C8.5 1.4 7.0 2.0 5.3 1.6C3.1 1.1 1.5 .4 0 0Z',`url(#${id}-pocket)`)+
   p('M1.8 .2C4.1 .6 5.6 1.0 7.0 .6C8.1 .2 8.9 -.4 10 -1C9.1 .6 7.6 1.6 6.3 1.5C4.6 1.5 3.1 .7 1.8 .2Z',`url(#${id}-return)`)+
   p('M3.4 .65C4.8 .9 5.5 1.2 6.8 1.1C6.1 1.5 5.2 1.5 4.5 1.1Z','#fff9fa','none',0,'opacity=".74"'),
   `translate(${bx} ${by}) rotate(${angle}) scale(${len/10} ${w})`);
 }).join(''));
}

import {brush,group as g} from '../../fashion-brushwork.mjs';
import {namespace} from '../../fashion-character.mjs';

// Only two complete native-derived lower falls receive this material edit.
// Their original silhouette, path geometry, joins and placement stay intact.
export function lowerCurlPaint(svg){
 return svg.replace(/#[a-f\d]{6}/gi,hex=>{
  const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  const t=Math.max(0,Math.min(1,(Math.min(...rgb)-208)/42));
  return '#'+rgb.map((n,i)=>Math.round(n-[14,24,10][i]*t).toString(16).padStart(2,'0')).join('');
 });
}
export function gptR07CurlSurfaces(front){
 const key='gpt-r07-two-lower-curl-surfaces';
 const stroke=(name,knots,color,opacity)=>brush(key+'-'+name,knots,color,opacity);
 const paint=
  // Left S: the concave return darkens as the lock turns behind its neighbour.
  stroke('left-valley',[[47.2,98.5,.02],[44.7,102.5,.32],[42.8,106.8,.75],[43.3,110.8,.57],[45.4,114.1,.03]],'#ac91c0',.79)+
  stroke('left-outer-plane',[[42.3,99.8,.02],[39.9,104.4,.4],[39.7,108.6,.72],[41.2,111.5,.44],[43.5,114.4,.02]],'#eee1f3',.87)+
  stroke('left-interrupted-peak-a',[[43.9,99.3,0],[41.9,102.3,.12],[40.7,105.7,.15],[40.6,107.1,0]],'#fffaff',.96)+
  stroke('left-interrupted-peak-b',[[40.8,109.1,0],[42.2,111.2,.15],[43.7,112.9,.07],[44.5,114.2,0]],'#fffaff',.91)+
  stroke('left-fibre-inward',[[46.1,100.3,0],[43.9,104.2,.04],[43,107.3,.06],[43.7,110.6,.025],[45.7,113.2,0]],'#fdf6ff',.83)+
  stroke('left-fibre-return',[[41.7,103.1,0],[40.7,106.3,.045],[41.6,109.6,.03],[43.4,111.9,0]],'#b59cc9',.73)+
  stroke('left-valley-tip',[[44.4,112.7,0],[46.3,116.1,.11],[47.2,119.2,.025],[46.8,121.2,0]],'#b79acc',.71)+
  // Right S: unequal highlights stop at the inward bend, then resume on the
  // lower convex shoulder rather than crossing the whole lock as one ribbon.
  stroke('right-valley',[[88.6,92.5,0],[91.4,98.1,.37],[92.5,103.3,.65],[91.5,108.5,.43],[89.4,112.8,0]],'#ac92bf',.78)+
  stroke('right-outer-plane',[[92.2,94.1,0],[94.3,100.7,.55],[93.7,106.8,.75],[91.5,111.2,.35],[89.7,114.5,0]],'#e9d9f1',.81)+
  stroke('right-peak-a',[[91.8,94.7,0],[93.2,98.3,.13],[93.6,101.6,.18],[93.4,103.1,0]],'#fffaff',.96)+
  stroke('right-peak-b',[[92.9,106.6,0],[91.8,109.6,.11],[90.2,112.3,.065],[89.4,113.4,0]],'#fffaff',.92)+
  stroke('right-fibre-outer',[[93.8,98.9,0],[94.4,102.8,.05],[93.5,106.6,.035],[92.3,108.6,0]],'#fbf3ff',.84)+
  stroke('right-fibre-inner',[[89.7,95,0],[91.1,100.5,.035],[91.6,104.3,.065],[90.5,108.9,.02],[89,112,0]],'#c1a9d3',.76);
 return front+g(key,`<defs><mask id="${key}-alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226" style="mask-type:alpha">${namespace(front,key+'-source-alpha')}</mask></defs><g mask="url(#${key}-alpha)">${paint}</g>`);
}
export const gptR07HairStudy={
 nativeSources:[{id:'1014731-482',use:'Visual reference: curved concave return, staggered light fibres and overlapping curl ends.'},{id:'1014947-482',use:'Visual reference: interrupted pale long shine and unequal tapered surface strands.'}],
 geometryMother:'1026875-482 remains the complete source geometry of the edited lower falls.',
 editedInstances:['front-left-lower','front-right-lower'],
 authoredPaintRegions:[[38.8,98.5,47.5,121.2],[88.2,92.5,95.1,114.5]],
 method:'Reduce only the broad pale paint values in two placed complete native lower falls, then integrate curved valley/outer planes with hand-placed tapered, interrupted highlights and unequal fibres. An alpha mask from those actual front falls protects their existing silhouette. No source geometry is traced or imported from the two visual reference crops.',
};

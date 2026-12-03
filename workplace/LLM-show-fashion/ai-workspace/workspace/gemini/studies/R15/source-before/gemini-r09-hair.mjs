import {brush,group} from '../../fashion-brushwork.mjs';

// Before hue mapping: the original 1014731 compound pale faces become quiet
// secondary fibres, rather than several copied highlight systems at once.
// All masks are removed by the caller first; no silhouette/path is discarded.
export function geminiR09LockHierarchy(svg){
 return svg.replace(/<path\b[^>]*\/>/g,tag=>{
  if(/fill="#ffffff"/.test(tag))return tag.replace(/fill-opacity="[^"]+"/,'fill-opacity="0.018"');
  return tag.replace('fill="#b69d85"','fill="#8c7462" data-r09-paint="subordinate-fibres"')
   .replace('fill="#d9cbbf"','fill="#9d8472" data-r09-paint="subordinate-ridge"');
 });
}
const fibre=(name,points,tone,alpha=.72)=>brush('gemini-r09-'+name,points,tone,alpha);
export function geminiR09RootedLocks(){
 return group('gemini-r09-separated-root-locks',
  // Three curved valleys carry the root to a different taper, leaving broad
  // quiet midtones between them. The narrow fibres sit on their outer bends.
  fibre('crown-left-valley',[[63.1,23.2,0],[58.2,29.0,.44],[56.6,35.4,.62],[57.2,41.5,.38],[55.3,47.8,0]],'#343d73',.58)+
  fibre('crown-left-ridge',[[62.0,24.2,0],[57.5,29.4,.14],[55.8,35.2,.18],[56.4,40.7,.12],[55.4,44.1,0]],'#b2bce7',.66)+
  fibre('crown-left-split',[[59.8,27.0,0],[57.0,31.3,.07],[56.5,35.6,.08],[57.0,39.3,0]],'#8c9bd3',.78)+
  fibre('forelock-inner',[[66.1,23.8,0],[64.5,28.1,.36],[65.1,33.5,.47],[68.0,38.8,0]],'#3e477f',.58)+
  fibre('forelock-split',[[66.2,24.4,0],[65.4,28.2,.09],[66.2,33.2,.13],[68.0,36.7,0]],'#afb9e9',.65)+
  fibre('right-swept-valley',[[72.4,23.3,0],[77.8,27.8,.42],[82.0,34.5,.67],[85.1,42.0,.47],[87.5,47.7,0]],'#343d72',.6)+
  fibre('right-swept-ridge',[[73.4,24.1,0],[78.6,28.1,.12],[83.0,34.8,.17],[85.9,41.6,.10],[87.0,44.6,0]],'#a9b6e6',.7)+
  fibre('right-swept-short',[[76.3,26.6,0],[79.9,30.5,.08],[82.6,35.5,.10],[84.0,39.5,0]],'#899bd2',.83)+
  fibre('chest-main-valley',[[88.8,54.1,0],[90.2,61.4,.65],[88.5,68.0,.87],[86.4,75.6,.50],[87.0,83.6,0]],'#303762',.64)+
  fibre('chest-main-ridge',[[89.4,55.4,0],[91.0,61.6,.14],[89.5,68.3,.19],[87.4,75.9,.11],[87.4,80.6,0]],'#a0addb',.67)+
  fibre('chest-split',[[90.1,60.0,0],[90.4,64.6,.08],[88.8,70.2,.11],[88.1,74.8,0]],'#7e8bc4',.82)+
  fibre('chest-rejoin',[[86.7,76.9,0],[86.8,81.4,.09],[85.8,86.2,.07],[84.4,89.4,0]],'#b2a7dd',.54));
}

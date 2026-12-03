import {path as p,brush,group as g} from '../../fashion-brushwork.mjs';

// Local upper-front mother coordinates. The hair is still the complete
// 1026875 fall; the new planes are alpha-bound to that actual source paint.
// 1012245-482 left descending C return and 1014731-482 shoulder locks supplied
// the unequal rooted forks, narrow concave valley and interrupted convex shine.
export function gptR10LeftBundle(source){
 const id='gpt-r10-left-unequal-rooted-bundles';
 const b=(name,knots,c,a)=>brush(id+'-'+name,knots,c,a);
 return `<g id="${id}-mother">${source}</g><defs><mask id="${id}-alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226" style="mask-type:alpha"><use href="#${id}-mother"/></mask></defs><g data-component="${id}" mask="url(#${id}-alpha)">`+
  b('main-turn',[[56.6,50.6,0],[58.1,59.7,.42],[53.4,71.2,.94],[47.9,82.2,1.12],[46.3,89.1,.81],[48.7,98.8,0]],'#cbb5db',.92)+
  b('inside-valley',[[57.1,52.4,0],[57.4,60.8,.14],[52.7,72.4,.29],[47.2,83.1,.33],[46.7,89.8,.18],[49.2,98.3,0]],'#a78bbd',.85)+
  b('outer-turned-face',[[55.9,53.2,0],[56.2,61,.25],[51.9,72.1,.47],[46.7,82.8,.51],[45.4,89.1,.27],[46.6,94.8,0]],'#ecdef3',.94)+
  b('root-split-a',[[56.1,47.2,0],[57.7,55.6,.045],[55.6,64.4,.075],[52.5,70.9,.025],[51,74.1,0]],'#ac92c0',.9)+
  b('root-split-b',[[56.9,50.2,0],[58.8,57.7,.065],[56.3,65.8,.09],[53.6,72.1,.05],[50.2,79.4,0]],'#b99dce',.9)+
  b('root-split-c',[[55.3,49.7,0],[56.2,56.4,.035],[54.5,64.1,.05],[52.2,69.7,0]],'#fff8ff',.9)+
  b('convex-peak-a',[[54.9,65.1,0],[52.9,71.3,.11],[50.1,76.7,.13],[48.7,80.9,0]],'#fffaff',.97)+
  b('convex-peak-b',[[47.2,83.3,0],[46.2,87.7,.12],[46.1,90.7,.065],[46.7,92.8,0]],'#fffaff',.95)+
  b('returned-fork',[[49.7,80.7,0],[48.2,86.7,.075],[49.1,93.2,.11],[51.5,98.4,.04],[52,101.1,0]],'#a98cbd',.87)+
  b('fine-outer-fork',[[48.7,81.4,0],[47.3,87.7,.04],[48,92.5,.06],[50.7,98.6,0]],'#f5eafb',.94)+'</g>';
}

// Replace the flat end patch with a bent, finite-width satin facing, a muted
// lining and a tiny lit rim. 1017384-448 lower left sleeve / 1015358-421 folded
// lower border are the visual material references. Cuff and wrist stay fixed.
export function gptR10CollarSleeveHem(){
 return g('gpt-r10-collar-sleeve-thick-hem',
  '<defs><linearGradient id="gpt-r10-sleeve-hem-turn" gradientUnits="userSpaceOnUse" x1="33" y1="134" x2="38" y2="137"><stop stop-color="#8f6fa4"/><stop offset=".32" stop-color="#b399c8"/><stop offset=".6" stop-color="#f4e8fa"/><stop offset=".82" stop-color="#e1cde9"/><stop offset="1" stop-color="#ac8dbf"/></linearGradient></defs>'+
  p('M31.1 139.8C33.7 137.6 35.2 134.6 36.6 131.7C37.2 130.4 38 129.1 39.3 128.3C38.7 131.8 36.1 135.1 36.6 136.8C35.1 139.3 32.9 141.2 30.9 140.4Z','url(#gpt-r10-sleeve-hem-turn)')+
  p('M31.1 140.1C33.2 139.7 35.1 138.3 36.4 136.4L36.6 136.8C35.1 139.3 32.9 141.2 30.9 140.4Z','#9373aa')+
  brush('gpt-r10-sleeve-hem-rolled-light',[[32.3,139.5,0],[34.1,137.6,.15],[35.6,135.1,.19],[37.1,131.6,.08],[38.5,129.4,0]],'#fff6ff',.94)+
  brush('gpt-r10-sleeve-hem-lining',[[33.6,138.7,0],[35.4,136.6,.12],[36.7,134.1,.16],[37.9,131.6,0]],'#a687bb',.83));
}

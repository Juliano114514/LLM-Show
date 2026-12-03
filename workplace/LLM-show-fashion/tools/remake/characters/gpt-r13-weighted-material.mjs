import {path as p,line as l,brush,group as g} from '../../fashion-brushwork.mjs';

// The selected standard/pose0 sleeve tails are rebuilt, not covered with
// another thin stripe.1017384-448 lower sleeve and1015358-421 collapsed satin
// hem supply the facing/lining/underturn model. Cuffs and hands stay unchanged.
const collarFall='M43.4 85.8C41.7 97.3 40.7 110.3 36.5 124.6C34.7 130.8 31.8 136.7 30.9 140.4C34.5 142.9 38.5 140.5 40.5 136.9C43.4 136.1 45.2 132.7 45.7 128.5C46.4 121.3 43.4 115.8 44.6 109.6C45.1 105.2 45.1 102.9 44.7 102.9L47.3 88.4Z';
const loweredFall='M42.1 92.2C40.45 102.49 41.8 111.4 37.13 130.36C40.6 132.6 44.5 130.5 46.5 126.9C49.4 126.1 51.2 122.7 51.7 118.5C52.4 111.3 48.8 107.6 49.1 99.8Z';
export function gptR13WeightedSleeve(id){
 if(!['standard-collar','default-left'].includes(id))return null;
 const key='gpt-r13-'+id+'-weighted-bell',lowered=id==='default-left',tx=lowered?6:0,ty=lowered?-10:0;
 const paint=g(key,
  `<defs><linearGradient id="${key}-join" gradientUnits="userSpaceOnUse" x1="0" y1="100" x2="0" y2="112"><stop stop-color="black"/><stop offset="1" stop-color="white"/></linearGradient><mask id="${key}-blend" maskUnits="userSpaceOnUse" x="29" y="99" width="19" height="45"><path d="M29 99H48V144H29Z" fill="url(#${key}-join)"/></mask><linearGradient id="${key}-face" gradientUnits="userSpaceOnUse" x1="34" y1="127" x2="45" y2="128.7"><stop stop-color="#ad8fc1"/><stop offset=".28" stop-color="#ddc7e8"/><stop offset=".51" stop-color="#fff5ff"/><stop offset=".71" stop-color="#e5cfee"/><stop offset="1" stop-color="#b498cb"/></linearGradient><linearGradient id="${key}-lining" gradientUnits="userSpaceOnUse" x1="33" y1="132" x2="46" y2="132"><stop stop-color="#896a9f"/><stop offset=".4" stop-color="#ad8fbe"/><stop offset="1" stop-color="#d1b7df"/></linearGradient></defs>`+
  `<g mask="url(#${key}-blend)">`+
  // Broad near face bends over a separate, matte rear lining.
  p('M29 99H48V144H29Z',`url(#${key}-lining)`)+p('M44.5 112C46.1 119.6 45.6 126.9 43.1 131.4C42.3 133.1 41.1 134.4 39.5 135.2C42.4 129.7 43.6 123.6 43.2 118.3Z','#c6aad6')+
  p('M43.2 102.3C41.9 113.7 37.5 124 34.2 133.6C33.3 136.3 32.3 138.6 31.1 140.1C34.6 139.8 37.3 136.8 39.1 132.8C41.5 127.4 42.4 121.3 43.6 116.4C44.5 112.1 44.2 107.1 43.2 102.3Z',`url(#${key}-face)`)+
  p('M43.6 116.4C42.9 123.4 40.3 131.2 36.1 137.1C38.9 136.2 41.5 133.4 42.8 130.3C44.7 126 44.9 121.5 43.6 116.4Z','#e4cfee')+
  // The inner crease closes into a deep pocket rather than a pointed leaf.
  p('M40.5 124.7C39.8 129.4 37.9 134.4 34.3 138.4C36.4 138.5 38.2 137.1 39.3 135.2C41 132.3 41.8 128.7 40.5 124.7Z','#9470aa')+
  p('M31.1 140.1C34.6 139.8 37.3 136.8 39.1 132.8C40.2 131.6 41.8 130.9 42.8 130.3C41.6 134.3 39.7 138.7 36.6 140.6C34.7 141.7 32.6 141.6 31.1 140.1Z',`url(#${key}-face)`)+
  p('M31.1 140.1C33.5 141.1 36.4 139.4 38.1 137.5C40.4 135 42.6 131.3 43.1 128.4C43.6 132.5 41.8 135.7 40.5 136.9C38.5 140.5 34.5 142.9 31.1 140.4Z','#9471aa')+
  brush(key+'-front-ridge',[[42.1,108,0],[40.3,118.1,.25],[36.4,129.9,.53],[34.3,136.2,.23],[32.5,138.8,0]],'#fff8ff',.96)+
  brush(key+'-rolled-lip',[[32.1,140.1,0],[35,139.5,.19],[38.3,136.6,.34],[40.5,133.1,.23],[42.2,130.7,0]],'#f4e1fa',.98)+
  l('M42.4 120.1C42.1 124 40.8 128 39.2 131.8','#bd9bcf',.21)+
  '</g>',`translate(${tx} ${ty})`);
 return {fall:lowered?loweredFall:collarFall,paint};
}

// A new whole right curl cross-section.1026879-482 dark curved valleys and
// tapered branches are the construction study;1026875 alpha keeps the roots,
// original edge/gaps and existing rigid placements. Old right tress arrays are
// replaced by these unequal curved faces instead of accumulating more lines.
export function gptR13RightCurlVolume(key){
 const fibres=[
  [[83.9,44.8,0],[84.7,53.4,.035],[86.2,60.5,.045],[86.9,65,.02],[86.5,67.9,0]],
  [[84.2,47.7,0],[85,55.6,.045],[86.7,62.8,.065],[86.3,68.3,.025],[84.9,71.8,0]],
  [[83.2,44.3,0],[83.7,52.8,.025],[85.3,60.4,.04],[85.6,64.6,0]],
  [[86.7,68.2,0],[85.2,73.2,.035],[82.8,78.4,.055],[81.5,82.8,.035],[81.8,86.2,0]],
  [[86.1,69.4,0],[84.3,74.8,.025],[81.7,80.4,.045],[81.2,84.7,.035],[82.1,88.5,0]],
  [[81.1,46.9,0],[81.3,53.8,.035],[82.1,60.7,.055],[82.3,65.5,.025],[81.7,68.8,0]],
  [[81.8,69.1,0],[80.3,74.7,.025],[79.2,79.8,.045],[79.8,85.4,.025],[81.1,88,0]],
  [[81.4,84.7,0],[82.1,88.4,.075],[83.8,92.1,.115],[84.5,94.4,.04],[84.3,95.9,0]],
  [[87.1,61.5,0],[87.8,67.1,.065],[87.2,72.5,.095],[85.5,77.4,.12],[83.9,81.6,.055],[83.2,85.7,0]],
  [[86.9,66.1,0],[86.8,71.4,.045],[85.5,76.7,.09],[83.4,82.7,.11],[83.5,87.6,.045],[84.8,91.6,0]],
  [[84.9,75.3,0],[83.2,80.4,.06],[82.6,84.4,.115],[83.1,88.4,.13],[84.7,93.4,.055],[84.6,96.7,0]],
  [[83.1,79.5,0],[82.2,84.1,.055],[82.6,88.5,.08],[84.1,93.2,.07],[84.5,96.8,0]],
  [[85.9,78,0],[85,82.9,.07],[84.7,87.3,.11],[85.6,91.1,.075],[86.4,93.6,0]],
  [[82.1,75.9,0],[80.4,81.4,.045],[80.7,85.9,.08],[82.2,89.6,.065],[83.6,92.9,0]],
  [[86.1,82,0],[85.7,86.6,.045],[86.2,90.4,.07],[85.7,93.5,.045],[84.9,96.4,0]],
  [[83.2,86.7,0],[84,90.7,.04],[84.9,94.2,.075],[84.5,97.4,0]],
 ];
 return g(key+'-r13-divided-lock-volume',
  `<defs><linearGradient id="${key}-r13-base" gradientUnits="userSpaceOnUse" x1="77.5" y1="70" x2="90" y2="70"><stop stop-color="#9575af"/><stop offset=".35" stop-color="#c6aad8"/><stop offset=".63" stop-color="#d9c0e8"/><stop offset="1" stop-color="#a482bb"/></linearGradient><linearGradient id="${key}-r13-face" gradientUnits="userSpaceOnUse" x1="79" y1="72" x2="88" y2="73.5"><stop stop-color="#9f7db7"/><stop offset=".24" stop-color="#d1b4e0"/><stop offset=".51" stop-color="#f5e7fa"/><stop offset=".75" stop-color="#c9a9db"/><stop offset="1" stop-color="#9b77b2"/></linearGradient><linearGradient id="${key}-r13-inner" gradientUnits="userSpaceOnUse" x1="78.3" y1="73" x2="83.2" y2="73.8"><stop stop-color="#a180b8"/><stop offset=".42" stop-color="#e0c5ed"/><stop offset=".65" stop-color="#f4e2fb"/><stop offset="1" stop-color="#a984be"/></linearGradient><linearGradient id="${key}-r13-valley" gradientUnits="userSpaceOnUse" x1="80" y1="73" x2="86.9" y2="74"><stop stop-color="#b694cd"/><stop offset=".38" stop-color="#87619e"/><stop offset=".7" stop-color="#a17ab8"/><stop offset="1" stop-color="#c4a3d8"/></linearGradient></defs>`+
  p('M73 39H101V105H73Z',`url(#${key}-r13-base)`)+
  p('M83.3 43C84.2 52 85.8 59 87.3 64.4C88.7 69.9 84.4 76.4 81.9 81.6C80.3 85.4 81.2 90.5 84.5 96C80.5 93.2 78.8 87.4 79.8 82.9C80.8 77.9 85.1 71.4 85.3 66.5C85.5 60.4 82.6 52.5 83.3 43Z',`url(#${key}-r13-face)`)+
  p('M80.7 43C80.3 52 82.1 58.1 82.9 64.4C83.1 70.2 79.2 75.3 78.9 80.1C78.2 85.3 81.4 89.6 83.1 92.4C80.6 90.6 78.3 86.6 78.4 82C78.5 75.4 81.6 71.1 81.7 65C81.9 58 79.2 52.5 80.7 43Z',`url(#${key}-r13-inner)`)+
  p('M83.6 44.2C84.5 52.4 86.8 59.2 87.1 64.4C87.3 69.2 84.5 75.2 82.6 79.6C80.8 83.4 81.1 87.1 82.6 90.3C79.7 87.1 80.2 82.9 81.8 79.5C84.5 73.2 86.1 69.8 85.9 65.1C85.8 58.7 83.3 51.2 83.6 44.2Z','#ead6f4')+
  p('M85.4 59.4C88 65.8 86.8 69.4 84.2 74.1C82.1 78.1 79.6 81.8 80.9 86.4C78.9 83.9 79.8 80.3 81.4 76.6C84.7 70.1 86.9 65.8 85.4 59.4Z',`url(#${key}-r13-valley)`)+
  brush(key+'-r13-root-fibre',[[83.6,44,0],[84.2,52,.035],[85.7,59,.065],[86.1,63.2,.04],[85.9,65.7,0]],'#f9edff',.95)+
  brush(key+'-r13-root-fork',[[82.6,46.3,0],[83.4,54.1,.05],[84.8,61.2,.07],[84.6,66.6,.04],[82.9,71.1,0]],'#c1a0d4',.9)+
  brush(key+'-r13-outer-peak',[[86.7,65.8,0],[86.5,68.4,.16],[84.6,73.2,.2],[82.8,76.7,0]],'#fff4ff',.96)+
  brush(key+'-r13-buried-fibre',[[85.8,68.3,0],[83.1,75.7,.055],[80.5,81.4,.07],[80.7,85.7,.025],[82.4,89.8,0]],'#d7b9e6',.84)+
  brush(key+'-r13-return-peak',[[80.7,82.7,0],[81,86.2,.14],[82.1,89.6,.11],[83.4,92.5,0]],'#f6e6fd',.94)+
  brush(key+'-r13-short-inner-fork',[[81.9,61.5,0],[81.6,67.9,.035],[79.6,74.2,.055],[78.8,78.5,0]],'#ebd6f7',.92)+
  fibres.map((knots,i)=>brush(key+'-r13-unequal-fibre-'+i,knots,['#e7d1f2','#b593ca','#cfb0e1','#f6e6fd'][i%4],[.88,.75,.82,.9][i%4])).join(''));
}

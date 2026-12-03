import {path as p,line as l,group as g} from '../../fashion-brushwork.mjs';

// Opaque folded tape with unequal underside returns, not paired outline loops.
export function gptRibbonKnot(name,x,y,size=1){
 if(name.includes('signature-hip')||name.includes('hem-sewn'))return gptDeepRibbonKnot(name,x,y,size);
 const turns=[0,61,118,182,239,301],scales=[1,.96,1.035,.985,1.02,.97];
 const petals=turns.map((angle,i)=>{
  const face='M-.55-2.92C1.18-4.03 3.78-2.82 3.91-.75C4.08.81 2.47 2.06.29 3.17L-.45 2.28C.86 1.48 2.48.14 2.25-1.13C2.08-2.13.67-2.73-.55-2.18Z';
  const underside='M2.96-2.36C3.74-1.8 4.03-.58 3.62.38C3.04 1.61 1.75 2.41.29 3.17L-.45 2.28C.52 2.12 1.78 1.2 2.38.28C3.07-.73 3.16-1.5 2.96-2.36Z';
  const fold='M-.55-2.92C.39-3.58 1.8-3.47 2.78-2.92C1.5-3.02.57-2.68-.4-2.2Z';
  return `<g transform="rotate(${angle}) scale(${scales[i]} 1)">${p(face,'#e9dfef','#8e7d9e',.13)}${p(underside,i%2?'#b5a0c5':'#a892ba')}${p(fold,'#fffdfd')}${p('M2.62-2.44C3.41-1.75 3.53-.85 3.18.01C3.1-1.03 2.88-1.7 2.62-2.44Z','#fdfaff')}${l('M-.12 2.36C.6 1.95 1.21 1.56 1.63 1.13','#fdfaff',.16)}</g>`;
 }).join('');
 return g('gpt-r6-'+name,`<g transform="translate(${x} ${y}) scale(${size})">${p('M-3.1-.8C-2.9-3.2.1-4.4 2.4-2.8C4.4-1.1 3.6 2.3 1.3 3.4C-.9 4.3-3.8 2.1-3.1-.8Z','#c6b4d2')}${petals}</g>`);
}

function gptDeepRibbonKnot(name,x,y,size){
 const key='gpt-r4-silk-'+name,face='M-.55-2.92C1.18-4.03 3.78-2.82 3.91-.75C4.08.81 2.47 2.06.29 3.17L-.45 2.28C.86 1.48 2.48.14 2.25-1.13C2.08-2.13.67-2.73-.55-2.18Z';
 const defs=`<defs><linearGradient id="${key}" gradientUnits="userSpaceOnUse" x1="-.7" y1="-2" x2="3.7" y2="1.4"><stop stop-color="#b29ac5"/><stop offset=".3" stop-color="#f6edf9"/><stop offset=".53" stop-color="#ddcce8"/><stop offset=".78" stop-color="#f9f1fc"/><stop offset="1" stop-color="#a58ab9"/></linearGradient></defs>`;
 const petals=[0,61,118,182,239,301].map((angle,i)=>`<g transform="rotate(${angle}) scale(${[1,.96,1.035,.985,1.02,.97][i]} 1)">${p(face,`url(#${key})`,'#927ca4',.12)}${p('M2.96-2.36C3.74-1.8 4.03-.58 3.62.38C3.04 1.61 1.75 2.41.29 3.17L-.45 2.28C.52 2.12 1.78 1.2 2.38.28C3.07-.73 3.16-1.5 2.96-2.36Z',i%2?'#a98ebc':'#b49bc7')}${p('M-.55-2.92C.39-3.58 1.8-3.47 2.78-2.92C1.5-3.02.57-2.68-.4-2.2Z','#fdf7ff')}${p('M2.9-1.7C3.5-.5 2.8.9 1.6 1.8C2.2 1.1 2.6.1 2.5-.6Z','#f7eefc')}${p('M.29 3.17C1.1 2.7 2.1 2.2 2.8 1.5L2.5 2.1C1.8 2.9.9 3.4.1 3.6L-.45 2.8Z','#8f70a5','none',0,'opacity=".55"')}</g>`).join('');
 return g('gpt-r4-thick-silk-knot-'+name,defs+`<g transform="translate(${x} ${y}) scale(${size})">${p('M-4-.3C-3.8-3.9-.2-5 2.9-3.1C5.1-1.5 4.4 2.3 1.6 4C-.9 5.1-4.7 2.7-4-.3Z','#aa8ebb','none',0,'opacity=".38"')}${petals}</g>`);
}

export function gptMetalDrop(name,x,y,size=1){
 return g('gpt-r6-'+name,`<g transform="translate(${x} ${y}) scale(${size})">`+
  p('M0-1.5C.55-.8 1.15-.04 1.08.54C1.04 1.11.43 1.67 0 2.1C-.71 1.48-1.17.98-1.04.35C-.95-.26-.37-.97 0-1.5Z','#b9a6c9','#8c779f',.14)+
  p('M0-1.5C.34-.89.73-.14.54.49L0 2.1L-.14.48Z','#fffdfd')+
  p('M.54.49L0 2.1C.48 1.61 1.04 1.11 1.08.54C.97.1.72-.26.53-.53Z','#8f79a4')+'</g>');
}

export function gptSilkTassel(name,x,y,h){
 const key='gpt-r6-tassel-'+name;
 return g(key,`<defs><linearGradient id="${key}-g" gradientUnits="userSpaceOnUse" x1="${x-1.2}" y1="${y}" x2="${x+1.2}" y2="${y+h}"><stop stop-color="#b49cc6"/><stop offset=".38" stop-color="#fdf9ff"/><stop offset=".67" stop-color="#e7dcec"/><stop offset="1" stop-color="#af96c1"/></linearGradient></defs>`+
  p(`M${x-.55} ${y}C${x-.62} ${y+h*.33} ${x-.94} ${y+h*.7} ${x-1.08} ${y+h}Q${x+.08} ${y+h+.78} ${x+1.12} ${y+h-.15}C${x+.82} ${y+h*.6} ${x+.64} ${y+h*.28} ${x+.5} ${y}Z`,`url(#${key}-g)`,'#9c84ae',.14)+
  p(`M${x-.55} ${y}C${x-.62} ${y+h*.33} ${x-.94} ${y+h*.7} ${x-1.08} ${y+h}L${x-.49} ${y+h-.24}C${x-.41} ${y+h*.54} ${x-.2} ${y+h*.2} ${x-.12} ${y}Z`,'#c7b4d5')+
  p(`M${x-.74} ${y-.3}Q${x} ${y-.85} ${x+.72} ${y-.3}L${x+.58} ${y+.7}Q${x-.05} ${y+1} ${x-.69} ${y+.63}Z`,'#b19abe','#8c769f',.12)+
  p(`M${x-.41} ${y-.38}Q${x-.14} ${y-.55} ${x+.16} ${y-.4}L${x+.21} ${y+.72}L${x-.38} ${y+.63}Z`,'#fffdfd')+
  l(`M${x+.1} ${y+1.3}C${x+.33} ${y+h*.5} ${x+.3} ${y+h*.7} ${x+.47} ${y+h-.22}`,'#fffefd',.14));
}

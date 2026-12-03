import {path as p,line as l,group as g} from '../../fashion-brushwork.mjs';
const gold='<defs><linearGradient id="grok5-gold-turn" x1=".05" y1="0" x2=".85" y2="1"><stop stop-color="#fff0cb"/><stop offset=".23" stop-color="#dfbb84"/><stop offset=".52" stop-color="#a78052"/><stop offset=".77" stop-color="#edcf9a"/><stop offset="1" stop-color="#6a4936"/></linearGradient></defs>';
export function grokCollarReturns(){return g('grok5-linen-soft-returns',
 p('M53.8 66.3C55 66.7 55.7 67 56.9 66.5C57.1 67.3 56.2 68 55.5 67.9C54.7 67.7 54.2 67.2 53.8 66.3Z','#c7b8bd')+
 p('M57.4 65.2C58.9 65.6 59.3 67.1 60.4 67.2L61.2 68.1C59.3 68.1 58.3 66.5 57.4 65.2Z','#e2d4d5')+
 p('M61.8 66.4C63.1 66.5 63.8 67.5 64.1 68.2L63.4 68.6C62.8 68 62.5 67.3 61.8 66.4Z','#a995a2')+
 p('M64.5 67.7C65.6 68.1 66 69 67.1 69.2L68.2 70.5C66.8 70.4 65.4 69.5 64.5 67.7Z','#e9dfe0')+
 p('M74.1 70.1C75.3 69.9 75.4 68.5 76.7 68.7L77.8 68.5C76.7 69.2 76.8 70.5 75.3 70.7Z','#c5b1bc')+
 p('M79.2 65.8C80.9 66.5 81.9 65.5 83.1 65.8C83.2 66.8 82.5 67.8 81.6 67.9C81.5 66.7 80.6 66.7 79.2 65.8Z','#d3c3cb')+
 l('M54.5 65.9Q55.3 66.4 56.2 65.7M62.5 66.8L63.1 67.2M80.2 65.9Q81 66.3 81.7 65.8','#ffffff',.14));}
export function grokHeadwearVolume(){
 const bow=(x,y,mirror)=>g('grok5-velvet-bow-fold',
  p('M-.7 .1C-2.1-2.2-4.3-3.4-6.6-2.8C-4.8-2.5-3.3-1.1-2.7 .1C-1.9 .7-1.4 .6-.7 .1Z','#15121d')+
  p('M2.1 1.5C3.2.2 5.6-.9 6.9.3C5.3-.1 4.3 1 3.8 2.1Z','#8d6a7d')+
  p('M-5.8-1.6C-4.5-1.4-3.1-.5-2.8 .1L-3.7-.1Z','#a27d8b'),`translate(${x} ${y}) scale(${mirror} 1)`);
 return gold+g('grok5-metal-crown-thickness',
  p('M61.7 20.8C68.4 19.2 74.2 19.4 80.6 21L80.3 22.3C74.3 20.9 67.8 20.6 61.5 22.1Z','url(#grok5-gold-turn)')+
  p('M62.1 21.5C68.3 20.3 74.8 20.3 80.3 21.7L80.25 22.2C74.7 20.8 67.7 20.8 62 21.9Z','#71503b')+
  p('M60.7 15.7L63.8 17.5L66.8 13.2L70.4 16.5L69.9 16.8L66.9 14L64 18.1L61 16.4Z','#e5c58d')+
  p('M71.1 16.2L73.9 13L77.1 17.5L80.8 15.6L80.7 16.3L77 18.1L73.8 14Z','#997044')+
  p('M67.4 12.5C67 10.8 68.1 9.1 69.3 8.4C68.1 10 67.8 11.1 68.1 12.3L69 13.3L67.3 13.6Z','#fff0cb')+
  l('M62.6 20.8C64.5 20.4 66.3 20.3 67.5 20.3M75.2 20.5L78.5 21','#fff0ce',.16))+
 bow(51.7,28,1)+bow(88.3,27.8,-1)+
 g('grok5-wing-membrane-returns',
  p('M92.9 30.5C95 29.6 97 27.5 98.2 25.6C97.7 28.6 98.7 30.6 100.4 31.9L98.9 32.7C96.7 31.4 94.8 30.8 92.9 30.5Z','#54374c')+
  p('M100.4 30C102.5 30.7 104.9 33.3 107 34.4C103.6 33.3 101.7 33.5 100.4 34.9L99.8 33.3C101.3 32.3 101.6 31.6 100.4 30Z','#211726')+
  p('M94.6 30.5C96.4 30.2 97.7 30.5 98.6 31.4L98.3 31.8C97 30.9 95.8 30.8 94.6 30.5Z','#795364'));
}

// The native face450 ears sit at x56.85–61.85 and x78.5–83.55.
// One pointed concha replaces each ear at the same root. In native-face mixes
// it completely covers the original concha, instead of adding a second pair
// farther out on the hair. Small turned planes give cartilage thickness.
export function grokVampireEars(){
 const defs='<defs><linearGradient id="grok6-ear-skin" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#fff0d9"/><stop offset=".46" stop-color="#f9d3b8"/><stop offset="1" stop-color="#efb58f"/></linearGradient></defs>';
 const right=g('grok6-right-single-rooted-ear',
  p('M79.2 39.2C81.7 40.1 83.3 40.2 84.8 39.1C84.6 41.2 84 43.2 82.4 44.6C81.3 45.4 79.7 45.6 78.5 45.1L79.4 42.7Z','url(#grok6-ear-skin)','#c39375',.23)+
  p('M80.1 40.7C81.6 41.1 82.8 41 83.9 40.2C83.7 41.6 83.3 42.8 82 43.7C81.1 44.2 80.3 44.3 79.5 44.1L80.1 42.9C81.1 43.1 82.4 42.2 82.8 41.4L80.6 42.2Z','#dfa88a')+
  p('M79.5 39.7C81.8 40.5 83.4 40.5 84.3 39.7L84 40.4C83.5 41.2 81.6 41 79.8 40.5Z','#fff1db')+
  l('M80.4 43.7C81.6 43.6 83.2 42.8 83.9 41.7','#c48d75',.13));
 return defs+right+g('grok6-left-single-rooted-ear',right,'translate(140 0) scale(-1 1)');
}
export function grokAxeFaces(){
 const innerCopper='<defs><linearGradient id="grok42-hollow-copper" gradientUnits="userSpaceOnUse" x1="-20" y1="-16" x2="-9" y2="14"><stop stop-color="#77573f"/><stop offset=".33" stop-color="#e4bb82"/><stop offset=".54" stop-color="#9f744a"/><stop offset=".77" stop-color="#dbb282"/><stop offset="1" stop-color="#75513b"/></linearGradient></defs>';
 const left=g('grok5-left-blade-faceted-turn',
  p('M-18.4-27.8C-23.6-14.8-23.4-3.9-22.2 6.6C-21.4 14.3-19.4 22.4-18.2 27.4L-19.6 23.1C-22 13.6-23.6 5.8-23.9-2.6C-24.6-14.3-20.5-24.7-18.4-27.8Z','#87613e')+
  p('M-22.4-19.8C-25.9-10.2-26.8.4-24.4 10.2C-25.4 3.1-25.3-3.6-23.7-10.6L-21.5-18.5Z','url(#grok5-gold-turn)')+
  p('M-24.4 10.2C-23.5 16.4-21.6 21.9-19.4 25.9L-20.2 22.3C-22.1 18-23 14.2-23.4 10.9Z','#e8c58b')+
  p('M-24.3-8.5C-24.8-5.6-24.9-3.4-24.8-1.3L-24.25-.1C-24.5-3.4-24.2-5.6-23.9-8Z','#fff0c9')+
  p('M-22.3 12.7L-21.8 14.5L-20.6 18.5L-21.4 17.1Z','#f3d9a8')+
  p('M-19.6-17.9C-20.1-12.8-18.2-9.3-15.5-7.2L-13.1-6.1L-14-5.8C-17.4-6.7-20.5-11-20.3-15.5Z','#664832')+
  p('M-19.5-17.4C-19.7-13.2-17.9-10.1-15.2-8.3C-13.9-7.4-12.8-7-11.7-6.7L-12.7-6.1C-15.7-7-17.7-8.4-19.3-10.9C-20.2-12.5-20.4-15.2-19.5-17.4Z','url(#grok42-hollow-copper)')+
  p('M-7.9 10.6C-12.9 12.2-16.7 15.6-18.1 20C-18.3 17.8-17.2 15.5-15.5 13.9C-13.6 12.3-11.1 11.1-8.8 9.9Z','url(#grok42-hollow-copper)')+
  p('M-17.6-10C-16.6-8.8-15.4-8.1-14.4-7.8L-15.2-7.4C-16.5-7.9-17.2-8.9-17.6-10ZM-16.8 15.3C-15.6 13.8-14.1 13.1-12.7 12.8L-13.5 13.4C-14.5 13.9-15.8 14.4-16.8 15.3Z','#f0d5a5'));
 return gold+innerCopper+left+g('grok5-right-blade-faceted-turn',left,'scale(-1 1)')+
  g('grok5-cross-frame-short-bevels',
   p('M-13.3-11.9L-9-12L.6-1.2L-.5-.4L-9.3-10.6L-12.1-10.6Z','#e7c38d')+
   p('M1.2-1.2L9.6-11.4L13-11.2L3.1.4L2.2-.1L11-10.4L9.8-10.5Z','#745136')+
   p('M-10.6 12.1L-1.7 1.4L-.6 2.5L-8.3 11.5Z','#f7dfb1')+
   p('M3.5 3.9L11 12.6L13 12.7L4.2 2.8Z','#8a633e')+
   p('M-.6-.7L.1-1.7L1.2-.5L.3.6Z','#fff2d3')+
   l('M-11.5-10.4L-8.9-10.5M8.7 10.7L10.3 12.1','#fff0ca',.15))+
  g('grok44-dark-cross-inlay',
   p('M-11.9-11.2L-9.9-11.2L11.5 12.1L9.4 12Z','#3c3037','#785239',.12)+
   p('M9.7-11.1L11.8-11.1L-9.5 12.1L-11.5 12.1Z','#302831','#77553e',.13)+
   l('M-10.9-10.8L-2.7-1.9M6 6.9L10.2 11.5M10.5-10.5L3.7-3.1','#9b7654',.13));
}

export function grokOrnamentalHollows(art){
 const aperture='M-5.2 .25C-8.5-3-11.8-8-15-6.4C-19.1-4.5-19.4 4.6-16.6 8.5C-15 10-14.1 8.2-12.7 7C-10.1 4.7-7.8 2.8-5.2 .25Z';
 const placement='translate(28 44) scale(.87 1.12)';
 const paired=markup=>g('grok44-paired-decorative-windows',markup+g('grok44-right-window',markup,'scale(-1 1)'),placement);
 const id='grok44-actual-decorative-apertures';
 const mask=`<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><path d="M0 0H140V226H0Z" fill="white"/>${paired(p(aperture,'black'))}</mask></defs>`;
 const rim=p(aperture,'none','#443038',.52)+
  l('M-16.4 8.3C-17.7 6.3-18.1 3.8-17.8 1.3C-17.5-1.6-16.3-4.5-14.7-5.6','#a47753',.26)+
  l('M-14.7-6.2C-12.4-6.6-9.4-3.4-7.3-1.7','#5b4140',.2);
 return mask+`<g mask="url(#${id})">${art}</g>`+paired(rim);
}

import {path as p,line,group,brush} from '../../fashion-brushwork.mjs';

// New cloth faces, not copied garment silhouettes. Their axes follow the
// existing waist load and leave all metal links/attachment points untouched.
export function geminiR09DrapeSurface(side,slope=0){
 const id='gemini-r09-drape-'+side,b=Math.max(-1.5,Math.min(1.5,slope*3));
 const defs=`<defs><linearGradient id="${id}-fall" x1=".05" y1=".25" x2=".96" y2=".7"><stop stop-color="#41415f"/><stop offset=".3" stop-color="#77739c"/><stop offset=".56" stop-color="#5b5a82"/><stop offset=".72" stop-color="#36334f"/><stop offset="1" stop-color="#39364f"/></linearGradient><linearGradient id="${id}-reverse" x1="0" y1=".1" x2="1" y2=".8"><stop stop-color="#4a3e60"/><stop offset=".38" stop-color="#9982ad"/><stop offset=".59" stop-color="#c5acd0"/><stop offset=".8" stop-color="#7b638e"/><stop offset="1" stop-color="#41314f"/></linearGradient><linearGradient id="${id}-seam" x1=".2" y1="0" x2=".6" y2="1"><stop stop-color="#343047" stop-opacity=".68"/><stop offset=".6" stop-color="#3d314a" stop-opacity=".55"/><stop offset="1" stop-color="#584061" stop-opacity=".25"/></linearGradient></defs>`;
 const fall=side==='left'
  ?`M${53.4+b} 108.6C49.2 120.6 40.0 130.1 33.3 140.7C26.3 150.8 21.9 158.6 18.5 168.2C22.5 162.2 26.4 160.3 29.5 155.6C33.0 154.6 36.4 151.1 39.1 146.5C44.6 136.6 48.6 126.5 ${56.0+b} 116.1C57.2 112.8 56.5 110.5 ${53.4+b} 108.6Z`
  :`M${82.2+b} 109.5C86.3 120.3 92.2 131.5 99.5 142.2C107.3 153.8 113.1 162.0 118.2 170.8C111.8 165.1 110.6 165.9 106.4 160.0C101.8 156.7 97.5 152.7 94.3 147.1C89.6 138.7 85.4 126.7 ${79.9+b} 116.0Z`;
 const reverse=side==='left'
  ?'M45.3 132.0C41.2 143.2 35.9 152.2 29.1 155.0C26.8 158.9 22.9 160.7 20.4 165.1C26.3 160.6 30.2 161.1 34.4 157.7C39.5 153.4 42.9 144.8 45.3 132.0Z'
  :'M86.0 130.6C88.7 141.0 92.5 153.0 99.0 159.1C102.3 162.1 105.0 162.9 107.1 162.4C106.9 164.7 105.7 167.5 104.0 169.1C96.7 167.0 90.8 160.6 88.9 152.5C87.4 145.8 86.1 137.7 86.0 130.6Z';
 const axis=side==='left'
  ?[[53.5+b,109.0,0],[48.3,120.7,.42],[43.0,130.0,0],[39.0,136.8,.62],[31.8,151.0,.41],[24.3,160.6,0]]
  :[[82.1+b,110.4,0],[85.9,123.1,.39],[89.0,131.3,0],[92.8,139.0,.64],[101.2,153.0,.42],[112.1,165.9,0]];
 const lip=side==='left'
  ?'M39.6 146.3C36.8 151.6 33.8 154.5 29.1 155.0C28.4 156.7 26.7 158.4 25.1 159.5C29.6 158.5 32.6 159.5 35.5 155.5C37.5 152.9 38.5 149.4 39.6 146.3Z'
  :'M91.5 148.5C95.3 156.1 101.2 161.9 107.1 162.4C106.9 164.7 106.3 166.1 105.2 167.9C105.7 164.7 103.9 163.7 100.7 162.4C96.8 160.9 93.6 155.6 91.5 148.5Z';
 const crests=side==='left'
  ?[[[51.6+b,114.0,0],[47.4,123.1,.19],[41.2,133.2,.24],[36.3,141.8,.10],[34.0,145.4,0]],[[35.1,154.5,0],[31.3,157.3,.12],[27.0,158.2,.08],[24.5,160.4,0]]]
  :[[[84.5+b,116.9,0],[89.1,128.0,.16],[95.1,138.9,.24],[102.1,150.0,.12],[104.1,153.6,0]],[[91.0,149.8,0],[95.4,157.6,.12],[100.7,162.4,.17],[104.9,165.6,0]]];
 return group(id,defs+p(fall,`url(#${id}-fall)`)+p(reverse,`url(#${id}-reverse)`)+
  brush(id+'-loaded-valley',axis,`url(#${id}-seam)`,.62)+p(lip,`url(#${id}-seam)`)+
  crests.map((points,i)=>brush(id+'-broken-crest-'+i,points,i?'#d3bddd':'#a6a0bd',i?.7:.52)).join('')+
  (side==='left'?line('M38.3 149.3C35.9 154.5 32.3 156.6 28.7 156.7','#c5aed1',.15):line('M93.6 154.9C97.1 160.0 100.5 162.5 104.5 163.9','#c1a4cd',.16)));
}

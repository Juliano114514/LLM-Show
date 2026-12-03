import {path as p,line,fold,group} from '../../fashion-brushwork.mjs';

// New locally drafted folded cloth, informed by 1017290-421's loaded long
// falls and 1031454-442's short return/crest relation. Applied inside the own
// complete drape boundary, not as a replacement native garment.
export function geminiR08DrapeSurface(side,slope=0){
 const dark={shadow:'#342b4b',deep:'#28253e',light:'#b39bc9'};
 const bend=Math.max(-1.5,Math.min(1.5,slope*3));
 const axis=side==='left'
  ?[[54.0,109.0,0],[52.3+bend,117.0,1.15],[45.6+bend*.5,130.1,2.0],[37.5,144.6,1.75],[29.5,155.4,.84],[23.6,161.0,0]]
  :[[82.2,110.3,0],[85.2+bend,121.2,1.0],[89.0+bend*.5,137.0,1.85],[93.9,151.2,1.65],[101.1,161.6,.85],[105.2,165.5,0]];
 const turn=side==='left'
  ?'M42.4 136.4C40.2 143.4 36.7 148.7 32.3 152.3C29.7 154.3 27.9 156.0 26.7 158.4C28.9 157.3 31.9 156.6 33.9 155.2C35.7 153.8 36.9 152.0 38.0 150.3C36.2 150.9 34.8 151.7 33.2 152.0C37.2 148.4 41.3 142.4 42.4 136.4Z'
  :'M88.3 136.4C89.6 145.0 91.0 152.4 96.1 158.0C99.0 161.0 102.3 162.5 105.9 163.8C104.5 161.3 103.2 159.4 101.8 157.6C101.6 159.2 102.0 160.4 102.5 161.2C96.2 157.7 92.8 151.7 91.2 145.4C90.3 142.3 89.5 139.0 88.3 136.4Z';
 const crease=side==='left'
  ?'M39.4 147.1C37.6 151.2 34.1 153.8 30.8 155.2C28.4 156.2 26.1 158.7 24.9 160.9C28.5 158.5 32.7 158.0 35.8 155.1C37.9 153.0 38.9 150.2 39.4 147.1Z'
  :'M92.9 148.6C95.6 154.3 99.0 157.1 103.5 159.7C105.7 161.0 107.1 163.3 108.0 165.3C104.7 164.0 101.0 162.3 98.4 159.9C95.5 157.2 93.5 153.1 92.9 148.6Z';
 const id='gemini-r08-drape-'+side;
 const defs=`<defs><linearGradient id="${id}-return" x1=".18" y1=".06" x2=".78" y2=".97"><stop stop-color="#78618f" stop-opacity="0"/><stop offset=".34" stop-color="#b39bc7" stop-opacity=".85"/><stop offset=".58" stop-color="#cfbadb"/><stop offset=".76" stop-color="#9b80af"/><stop offset="1" stop-color="#59476f" stop-opacity=".3"/></linearGradient><linearGradient id="${id}-tuck" x1=".3" y1=".1" x2=".68" y2="1"><stop stop-color="#24233d" stop-opacity="0"/><stop offset=".4" stop-color="#30263f" stop-opacity=".8"/><stop offset="1" stop-color="#4e3c62" stop-opacity=".1"/></linearGradient></defs>`;
 return group(id,defs+fold(id+'-gravity-valley',axis,dark)+p(turn,`url(#${id}-return)`)+p(crease,`url(#${id}-tuck)`)+
  (side==='left'
   ?line('M40.6 141.2C38.7 145.9 36.3 149.5 33.2 152.0M29.3 156.5C27.9 157.2 26.8 158.2 26.0 159.0','#cbb3d9',.18,'opacity=".7"')
   :line('M90.7 143.5C92.0 150.9 96.0 157.5 102.5 161.2M103.9 162.2L105.0 163.1','#c6abd5',.18,'opacity=".68"')));
}

export function geminiR08LawnHem(){
 return group('gemini-r08-small-lawn-returns',
  p('M51.7 126.6C53.0 127.9 54.5 128.3 56.4 127.9C55.7 129.2 54.2 129.6 53.0 128.9C52.4 128.5 52.0 127.7 51.7 126.6ZM60.1 129.4C62.3 130.8 64.2 130.1 66.0 129.3C65.8 131.1 63.5 132.0 61.8 131.1C61.0 130.7 60.5 130.0 60.1 129.4ZM70.8 130.4C72.3 131.8 74.0 131.8 76.1 130.3C75.4 132.3 73.5 133.3 72.1 132.2C71.4 131.6 71.0 131.1 70.8 130.4ZM80.6 127.3C82.4 128.2 84.1 127.5 85.1 126.3C85.1 128.0 83.7 129.1 82.2 128.5Z','#b49cc3','none',0,'opacity=".62"')+
  line('M52.8 127.9Q54.2 128.7 55.5 128.2M61.4 130.4C62.6 131.1 63.9 130.7 64.8 130.2M72.0 131.4Q73.5 132.5 75.0 131.2M82.1 128.0Q83.3 128.2 84.2 127.6','#fff9fb',.21));
}

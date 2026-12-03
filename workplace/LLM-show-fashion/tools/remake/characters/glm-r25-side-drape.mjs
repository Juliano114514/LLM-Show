import {path as p,line as l,group as g,clip} from '../../fashion-brushwork.mjs';

// A single bottom-owned cloth, pinned at the adopted R24 waist points. The
// angular free edges turn into separate reverse faces, rather than round rolls.
export function glmR25SideDrape(rightPull=0,receiverOutline){
 const shift=d=>d.replace(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g,(_,sx,sy)=>{
  const x=Number(sx),y=Number(sy),t=Math.max(0,Math.min(1,(y-112)/60));
  return `${Number((x+rightPull*.42*t*t*(3-2*t)).toFixed(3))} ${y}`;
 });
 const paint=(d,fill,stroke='none',width=.2,extra='')=>p(shift(d),fill,stroke,width,extra);
 const line=(d,color,width=.15,extra='')=>l(shift(d),color,width,extra);
 const body='M76.3 107.7L82.8 106.2C89.5 115.4 100.1 131.8 111.7 146.8L107.1 152.8C109 158.4 111.3 161.1 113.2 164.3L110.6 169.4L113.3 177.5L103.7 174.2C96.6 169.1 91 157.2 86.7 145.2C80.9 131 80.1 120.6 76.3 107.7Z';
 const front='M76.3 107.7L82.8 106.2C89.5 115.4 100.1 131.8 111.7 146.8C108.3 148.4 104.2 149.5 100.2 148.1C92.5 144.4 85.7 140.7 81.5 135.5C80.6 125.2 78.9 116.3 76.3 107.7Z';
 const upperReverse='M81.5 135.5C87.6 140.7 94.2 143.9 100.2 146.6C105.1 148.7 108 148.1 111.7 146.8L103.8 156.1C100 151.6 93.5 149.5 87.3 145.1Z';
 const lowerFace='M87.3 145.1C93.5 149.5 100 151.6 103.8 156.1L107.1 152.8L113.2 164.3L105.2 168.6C100.3 167 95.9 163.8 92.2 158.7Z';
 const lowerReverse='M92.2 158.7C98 163.3 102.2 165.4 106 166.7L113.2 164.3L106.5 174.1L100.1 170.9C96.7 167.3 94.3 163.1 92.2 158.7Z';
 const tipFace='M100.1 170.9L106.5 174.1L110.6 169.4L113.3 177.5L103.7 174.2Z';
 const defs='<defs>'+[
  ['base',78,112,109,173,[['#e7dfee',0],['#f8f4fa',.4],['#e1d7e9',.72],['#c1b3d0',1]]],
  ['front',81,127,109,140,[['#e5dceb',0],['#fffafd',.3],['#f7f1fa',.76],['#ded3e6',1]]],
  ['upper-back',95,145,106,154,[['#d8cce2',0],['#b7a8c7',.48],['#d3c6de',.82],['#ede5f3',1]]],
  ['lower',93,151,110,166,[['#e1d6eb',0],['#fdf9ff',.34],['#f2e9f7',.84],['#d2c4df',1]]],
  ['lower-back',101,165,109,174,[['#d3c5df',0],['#a99aba',.53],['#d9cde4',1]]],
 ].map(([id,x1,y1,x2,y2,stops])=>`<linearGradient id="glm-r25-drape-${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([color,offset])=>`<stop offset="${offset}" stop-color="${color}"/>`).join('')}</linearGradient>`).join('')+'</defs>';
 const inner=
  paint(body,'url(#glm-r25-drape-base)','#aa9bb7',.22)+
  // The lower continuation is behind the upper free edge. Its outward corner
  // and returning triangular underside have different directions and widths.
  paint(tipFace,'#e9e0f0','#a695b5',.18)+
  paint('M106.5 174.1L110.6 169.4L113.3 177.5L110.5 175.8Z','#b8a9c8')+
  paint(lowerFace,'url(#glm-r25-drape-lower)','#ad9cbd',.17)+
  paint(lowerReverse,'url(#glm-r25-drape-lower-back)','#ae9cbd',.14)+
  paint('M94.4 161.6C99 165.8 103 167.8 106.1 168L111.4 166L106.5 174.1L105.6 170.1C101.8 168.5 98 165.9 94.4 161.6Z','#e9dff1')+
  paint('M95.8 153C98.5 156.7 102.4 160.8 109.9 163.6C106.2 164.6 100.6 161.6 97.3 157.5Z','#fffafd')+
  paint(front,'url(#glm-r25-drape-front)','#ad9cbb',.19)+
  // A few unequal, waist-originating valleys leave one broad light plane.
  paint('M79.4 112.6C82.4 121.7 84.1 130.1 88.7 139.9L85.5 137.5C82.6 129.6 81.4 120.3 79.4 112.6Z','#dbd0e5')+
  paint('M82.1 110.8C87.6 121.5 92.1 131.7 98.4 140.8L103.4 145.9C99.9 144.2 97.1 141.9 94.4 138C88.9 130.2 85.7 120.1 82.1 110.8Z','#fffafd')+
  paint('M86.6 118.8C92.8 127 98.3 135.7 105.9 143.2L108.5 145.9C104.1 144.1 99.6 138.9 96.1 133.8C92.3 128.2 89.6 122.5 86.6 118.8Z','#e4dbea')+
  paint(upperReverse,'url(#glm-r25-drape-upper-back)','#a393b1',.15)+
  // The far corner is a folded membrane: narrow bright lip, darker reverse,
  // then a pointed return. It has no inflated highlight in its centre.
  paint('M82.7 137.2C89.6 142.4 96.2 145.8 100.9 147.8C105.6 149.6 108 148.6 110.1 148L103.8 156.1L103.8 152.6C97 149.7 88.9 145.3 82.7 137.2Z','#e7ddeb')+
  paint('M103.8 152.6L103.8 156.1L111.7 146.8L109.7 148.9Z','#ab9aba')+
  line('M81.8 136.1C88.6 141.6 95.7 145.4 100.6 147.5C105.4 149.5 108.3 148.6 111 147.3','#82748f',.17)+
  line('M82.4 135.8C89.2 141.1 96.1 144.8 100.9 146.9C105.4 148.7 108 148 110.5 146.8','#fbf7ff',.26)+
  line('M84 110.6C90.3 121 99.6 135.9 109.7 145.8','#9f8dad',.17)+
  line('M83.2 111.1C89.6 121.8 98.7 136.4 108.7 146.3','#ebe3f1',.18)+
  line('M92.7 159.5C97.6 164.1 102.7 167 105.9 167.7L112.4 165.2','#8e7b9f',.17)+
  line('M93.4 159.7C98.4 164.1 102.9 166.4 106 166.8L111.5 164.8','#fcf6ff',.25)+
  line('M101.7 172.1L106.5 175L112.5 177.1','#9c89ad',.16)+
  line('M102 171.6L106.4 174.5L111.7 176.3','#f9f4ff',.23)+
  line('M77.9 111.4C79.5 116.9 80 121.4 80.7 125.7M88.5 125.1Q91.1 130.2 94 133.7','#bbaec8',.14)+
  paint('M90.3 122.8L91.8 123.6L92.2 125L90.8 124.2Z','none','#a48caf',.14)+
  paint('M97.5 132.9L99.1 134L99.5 135.3L97.9 134.3Z','none','#a48caf',.14)+
  paint('M105.4 142.2L107 143.4L107.5 144.8L105.9 143.6Z','none','#a48caf',.14)+
  paint('M97.6 145.4L98.9 146.1L99.2 147.3L97.9 146.6Z','none','#a48caf',.14)+
  paint('M105.3 166.2L106.5 166.7L106.6 167.7L105.4 167.3Z','none','#a48caf',.14);
 return g('glm-r25-thin-side-drape',defs+
  clip('glm-r25-contact-on-existing-skirt',receiverOutline||shift(body),paint('M82.4 137.7C88 151.1 93.6 166.7 103.4 174.8L113.5 178.1L114.1 179.2L102.5 176.4C92.8 169 86.1 151.2 82.4 137.7Z','#271f31','none',0,'opacity=".28"'))+
  clip('glm-r25-drape-inside',shift(body),inner));
}

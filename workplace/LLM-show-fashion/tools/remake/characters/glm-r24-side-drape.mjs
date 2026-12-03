import {path as p,line as l,group as g,clip} from '../../fashion-brushwork.mjs';

// The waist attachment (all points above y112) is unchanged. Only this own
// cloth's lower points follow the already measured hip/knee pull. No native
// body or target geometry is warped, and the whole drape belongs to bottom.
export function glmR24SideDrape(rightPull=0,receiverOutline){
 const shift=d=>d.replace(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g,(_,sx,sy)=>{
  const x=Number(sx),y=Number(sy),t=Math.max(0,Math.min(1,(y-112)/60));
  return `${Number((x+rightPull*.42*t*t*(3-2*t)).toFixed(3))} ${y}`;
 });
 const paint=(d,fill,stroke='none',width=.2,extra='')=>p(shift(d),fill,stroke,width,extra);
 const line=(d,color,width=.15,extra='')=>l(shift(d),color,width,extra);
 const body='M76.3 107.7C79 117.7 79.8 129.3 83.7 141.4C87.6 153.9 91.9 165.8 98.6 173.7C102.9 178.8 109.4 178.4 113.6 174.3C110.5 169 111.5 162.8 109.6 155.2C106.3 142.8 100.7 131.3 94.3 121.2C89.5 113.5 85.3 108.5 82.8 106.2Z';
 const front='M76.3 107.7L82.8 106.2C90.7 117.3 99.2 132.1 109.6 144.5C108.7 150.4 101.7 154.9 95.3 154C87.9 151.9 82.2 143.3 80.7 133.1C79.7 124.3 78.8 115.7 76.3 107.7Z';
 const middleReturn='M81.2 133.9C85.2 141.8 91.4 147.5 99.9 148.2C103.8 148.5 106.8 147.4 109.6 144.5C108.9 150.5 101.5 155.7 95.3 154C89.1 152.5 84.4 145.2 81.2 133.9Z';
 const lowerFront='M84.8 144.9C88.9 151.1 95.4 154 101.9 153.7C106.2 153.8 109.1 155.4 110 157.9C112.5 163.8 110.1 169.5 106 172.3C99 176.3 93.4 168.9 89.9 160.6C87.7 155.3 85.6 149.6 84.8 144.9Z';
 const lowerReturn='M92.1 162.4C96.1 170.2 102.7 173.7 108.9 168.6C110.9 167.2 112.1 164.5 111.3 161.9C113.2 168.8 113.7 172.8 113.6 174.3C109.4 178.4 103.1 179.3 98.6 173.7C95.4 169.9 94 166.6 92.1 162.4Z';
 const defs='<defs>'+[
  ['base',76,113,112,174,[['#e1d6e8',0],['#fffafd',.29],['#f1e8f5',.65],['#c5b4d1',1]]],
  ['front',82,127,107,139,[['#e5d9ed',0],['#fffafd',.33],['#f8f0fa',.68],['#d8c9e2',1]]],
  ['middle-back',91,146,104,155,[['#f2e7f5',0],['#c4b1d0',.34],['#ad98bf',.7],['#ddd0e6',1]]],
  ['lower-front',93,154,108,166,[['#d3c1df',0],['#fffafd',.37],['#f4eaf8',.71],['#c7b2d5',1]]],
  ['lower-back',102,170,112,177,[['#e1d1eb',0],['#b9a1c8',.43],['#9f86b3',.72],['#d8c8e2',1]]],
 ].map(([id,x1,y1,x2,y2,stops])=>`<linearGradient id="glm-r24-drape-${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([color,offset])=>`<stop offset="${offset}" stop-color="${color}"/>`).join('')}</linearGradient>`).join('')+'</defs>';
 const inner=
  paint(body,'url(#glm-r24-drape-base)','#a694b3',.24)+
  // Lower hanging fabric lies behind the large upper facing. Its own open
  // turn remains visible below it instead of being a stripe on one flat face.
  paint(lowerFront,'url(#glm-r24-drape-lower-front)','#ac98ba',.17)+
  paint(lowerReturn,'url(#glm-r24-drape-lower-back)')+
  paint('M93.5 164.2C97.2 171.7 103 175.6 109 170.5C110.6 169.3 111.4 167.4 111.7 165.8C111.8 169.9 108.8 174.8 104.4 175C99.9 175.2 96.4 170.8 93.5 164.2Z','#f6edf9')+
  paint(front,'url(#glm-r24-drape-front)','#aa98b7',.2)+
  // Convex receiving faces and quieter valleys originate at the actual waist
  // fan; they end at different bends and never span the complete cloth.
  paint('M79.4 112.6C83.2 122.7 84.8 132.2 90.1 141.1C87.4 139.1 84.7 135.1 83.4 131C81.4 124.7 80.8 118.6 79.4 112.6Z','#e0d1e9')+
  paint('M82.1 110.8C86.5 120.1 91.5 129.2 97.3 138.2C100.6 143.2 103.7 146.3 106.3 147.1C103 148.9 99 145.6 95.3 140C89.8 131.2 86.2 120.7 82.1 110.8Z','#fffafd')+
  paint('M86.6 118.8C91.1 125.4 96.4 131.9 102.9 138.7C99.7 137 96.1 133.9 93.4 130.3C90.6 126.5 88.5 122.7 86.6 118.8Z','#ded0e7')+
  paint(middleReturn,'url(#glm-r24-drape-middle-back)')+
  paint('M83.1 137.4C87.1 144.4 93.5 149.3 100 149.4C103.5 149.5 106.8 148.1 108.7 146.2C107 150.2 102.3 152.2 98.4 151.6C91.7 150.5 86.4 143.8 83.1 137.4Z','#f9f1fb')+
  paint('M91.4 151.9C95.1 155 100.8 155.6 105.9 156.5C107.9 157 109.4 158.3 110 160.1C107.8 159.1 105.8 159 103.6 158.6C98.7 157.8 94.4 155.2 91.4 151.9Z','#e4d5ed')+
  paint('M96.4 160.9C99.6 165.4 102.7 166.7 107.4 165.6C105.2 168.1 101.6 169.1 99.1 166.6C97.7 165.1 97 162.9 96.4 160.9Z','#fffafd')+
  // Continuous sewn edges turn with the actual free edges, including their
  // underside; this is not a second free-floating decorative ribbon.
  line('M80.8 131.1C83.2 143 89.9 151.8 96 153.1C101.6 154.2 107.5 150.2 109.1 146.2','#82718f',.18)+
  line('M81.5 131.3C83.9 142.4 90.2 150.9 96.1 152C101.7 153.2 106.1 150.3 108.1 147.5','#d4c4df',.18)+
  line('M84 110.6C89.5 120.3 97.6 132.5 107.5 143.7','#a18daf',.18)+
  line('M83.2 111.1C88.7 120.9 96.7 132.9 106.4 144.4','#e5d9ec',.18)+
  paint('M90.3 122.8L91.8 123.6L92.2 125L90.8 124.2Z','none','#a48caf',.14)+
  paint('M97.5 132.9L99.1 134L99.5 135.3L97.9 134.3Z','none','#a48caf',.14)+
  paint('M105 141.7L106.6 142.8L107 144.2L105.4 143.1Z','none','#a48caf',.14)+
  line('M91.5 161.7C95 170 100.1 175.9 105 175.5C108.7 175.3 111 172.7 112.5 171.7','#8d779d',.19)+
  line('M92.3 161.8C95.7 169.5 100.5 174.9 105 174.4C108.4 174.3 110.4 172.5 111.6 171','#e9def0',.2)+
  line('M77.9 111.4C79.5 116.9 80 121.4 80.7 125.7M88.5 125.1Q91.1 130.2 94 133.7M98.1 160.3Q100.2 163.2 102.5 164.4','#bbaaC8',.14)+
  paint('M96.1 149.9L97.2 151.1L96.9 152.1L95.8 150.9Z','none','#a48caf',.16)+
  paint('M104.4 172.1L105.6 172.6L105.1 173.8L103.9 173.1Z','none','#a48caf',.16);
 return g('glm-r24-wide-side-drape',defs+
  clip('glm-r24-contact-on-existing-skirt',receiverOutline||shift(body),paint('M82.4 137.7C87.1 153.4 92.4 168.3 99 174.7C103.4 179.2 109.7 178.9 114.2 174.1L114.4 176.7C110.1 181.1 103.1 181.7 97.8 176.8C90.2 169.4 85.7 153.8 82.4 137.7Z','#271f31','none',0,'opacity=".32"'))+
  clip('glm-r24-drape-inside',shift(body),inner));
}

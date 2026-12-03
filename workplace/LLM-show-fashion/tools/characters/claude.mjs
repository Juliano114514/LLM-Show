import {claudeHair} from './claude-hair.mjs';
import {refineClaudeAnatomy} from './claude-anatomy.mjs';
// Claude's independent fashion pass. All drawing is authored in the original
// 140×226 stage; the archive face and its adult-fashion scale remain untouched.
const p=(d,fill,stroke='none',width=.28,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const l=(d,color,width=.22,extra='')=>p(d,'none',color,width,extra);
const g=(name,inner,transform='')=>`<g data-component="claude-pass-${name}"${transform?` transform="${transform}"`:''}>${inner}</g>`;
const C={ink:'#72523d',cream:'#fff4df',fold:'#dbc9ac',light:'#fffaf0',copper:'#bf7a43',gold:'#c6a16e',velvet:'#362a2a',velvetLight:'#66504a',hair:'#bb6a35',hairDark:'#774027',hairMid:'#d88a49',hairLight:'#f8bd7d'};

export const refinement={
  id:'claude',revision:'anatomy-curve-pass-3',
  sources:['1014731-402.swf','1014731-482.swf','1026879-482.swf','1001072-442.swf','1016979-421.swf','1017617-421.swf','1023351-421.swf'],
  changes:[
    'Removed rear scalp underpainting and legacy duplicate side falls; copper hair now has separate waist-length tapered locks, open outward curls, short face framing falls and clipped native SWF fibre planes.',
    'Rebuilt cream inner skirt, dark velvet ground and asymmetric orange/cream over-drapes with independent turned hems, gathered cloth and local embroidered stems.',
    'Added a soft folded jabot, copper aster clasp, directional shoulder-cape shading and a laced forearm sleeve in the illustrated pose.',
    'Refined the skirt-pinching wrist and its cloth tension, while retaining the confirmed chest-held book, face geometry and quiet closed mouth.',
    'Added narrow leather binding reflections and pressed copper detail on the held book.',
    'Rebuilt rounded shoulder/elbow sleeve silhouettes, softly curved neck ruff and cape, curved forearm lacing, opposed book thumb and progressively flexed fingers, and a compact natural skirt pinch; both pose variants have separate articulated hand drawings.',
    'Separated copper fringe and cheek curls with tapered Bezier fibres; added local linen grain and narrow pull folds following the skirt pinch, keeping the fine SWF outline and closed-plane shading.'
  ]
};

function aster(x,y,r=2.5){
  const petals=Array.from({length:13},(_,i)=>g('aster-petal',p(`M-.35 .2Q${-r*.45} ${-r*.53} -.08 ${-r}Q${r*.34} ${-r*.82} .35 -.1Z`,i%3===0?'#d99b60':i%3===1?'#a75e34':'#c87d44','#805132',.12)+l(`M-.02 ${-r*.8}L.02 -.5`,'#f4cc94',.13),`rotate(${i*360/13})`)).join('');
  return g('copper-aster',petals+`<ellipse rx=".72" ry=".94" fill="#b06d3e" stroke="#71462e" stroke-width=".17"/><ellipse cx="-.16" cy="-.28" rx=".26" ry=".4" fill="#f9d89f"/>`,`translate(${x} ${y})`);
}
function leaf(x,y,angle,scale=1){return g('embroidered-leaf',p('M0 0Q-1.3-2.4 .1-3.4Q1.6-2.1 0 0Z','none','#ba8d54',.17)+l('M0-.4L.1-2.6','#ddbd8c',.12),`translate(${x} ${y}) rotate(${angle}) scale(${scale})`);}
function sprig(x,y,scale=1){return g('hem-sprig',l('M0 0Q-1.2-4.1 1-8.2M.1-2.5Q2.7-3.6 3.1-5.1M-.5-4.5Q-3.2-5.6-3.5-7.1','#ba8d54',.18)+leaf(1,-7.8,8,.65)+leaf(2.8,-4.7,32,.62)+leaf(-3.3,-6.4,-38,.62)+g('small-stitched-blossom',Array.from({length:5},(_,i)=>g('stitched-petal',p('M0 0Q-.9-1.7 0-2.2Q1-1.6 0 0Z','none','#c09159',.16),`rotate(${i*72})`)).join(''),`translate(.7 -8.7) scale(.62)`),`translate(${x} ${y}) scale(${scale})`);}

function bow(x,y,scale=1){return g('velvet-bow',p('M0 0C-3-3.3-7.3-3.1-6.6-.2L-5.8 4Q-3.4 4.2 0 0C3-3.3 7.3-3.1 6.6-.2L5.8 4Q3.3 4.2 0 0Z',C.velvet,'#674b36',.25)+p('M-1.7 1L-5 11L-1.5 9L.5 12L1 2M1.6 1L5.3 10L2.4 9.4L.9 12L-.2 2',C.velvet,'#674b36',.24)+p('M-6-.5Q-3.9-1.2-1.2-.1L-5.4 2.3M6-.5Q3.9-1.2 1.2-.1L5.4 2.3',C.velvetLight)+l('M-5.5 3L-1.4.5M5.5 3L1.4.5M-2.3 5L-3.5 9M2.5 5L3.7 8.8','#bc955e',.18)+p('M-1-.8Q0-1.7 1-.8L1 1.2Q0 2-1 1.2Z','#a56e3e','#6f4b30',.17),`translate(${x} ${y}) scale(${scale})`);}
function skirt(variant){
  const defs=`<defs><linearGradient id="claude-pass-orange-silk" x1="0" x2="1"><stop stop-color="#aa6539"/><stop offset=".4" stop-color="#cf8b4e"/><stop offset="1" stop-color="#b9733f"/></linearGradient></defs>`;
  const ground=g('velvet-undergown',p('M58 97Q70 102 82 97Q89 107 88 124C92 151 104 183 110 199Q90 210 69 205Q44 211 19 199C28 171 35 147 45 125Z',C.velvet,C.ink,.42)+p('M56 105C45 133 40 164 25 195L34 199Q45 174 48 152Q50 129 61 106Z','#51403a')+p('M81 105Q79 136 92 164L104 198L109 197Q97 167 94 148L86 110Z','#58423b')+p('M42 154Q38 175 30 193L32 196Q42 180 45 162Z','#71604e')+p('M94 172L101 195L103 196L98 177Z','#806448'));
  const inner=g('pleated-cream-inner-skirt',p('M63 101Q70 105 77 102L86 158Q91 182 98 201Q79 208 65 205Q49 208 33 201C46 177 49 149 56 127Z',C.cream,C.ink,.32)+p('M61 110C55 135 55 150 46 178L38 199L43 202Q51 183 55 165C58 145 57 129 63 112Z','#d8c5a7')+p('M65 111C62 139 63 158 58 179L54 204L59 205Q65 182 66 160L69 115Z','#eadbc0')+p('M74 110C70 142 78 160 83 182L90 203L94 201Q85 175 81 156C77 140 79 124 77 110Z','#d6c0a1')+p('M69 116C66 145 70 164 70 184L71 205L75 204Q73 181 72 161Q70 139 72 116Z','#fdf8ec')+l('M60 116Q53 147 52 166L43 196M66 118Q63 144 64 161L59 201M72 118Q69 143 73 165L77 202M78 128Q78 151 86 181L91 199','#cdb797',.23)+l('M62 121Q56 148 55 165L46 198M68 123Q65 149 67 169L64 202M75 121Q72 146 77 167L83 201','#fffaf1',.38));
  const sash=g('asymmetric-copper-silk-panel',p('M71 100L78 100Q76 128 82 153L96 196L85 201Q77 178 74 160Q69 136 71 100Z','url(#claude-pass-orange-silk)',C.ink,.33)+p('M74 104Q72 132 78 157Q82 179 89 197L92 197Q83 172 81 154Q77 130 77 103Z','#dea467')+p('M71.8 106Q70 132 76 155L86.8 197.6L88 199Q79 175 77.5 155Q73 132 74 105Z','#a46236')+l('M78.4 104Q76.3 132 83 158L94.2 194.5L85.9 198.4','#e6bd81',.27)+l('M79.4 107Q77.4 134 84 158L94.8 195.3L86.5 199.5','#89613a',.17)+sprig(88.4,194,.65));
  const left=g('left-cream-overdrape',p('M59 101Q58 124 52 143L36 176Q41 184 48 180Q55 173 60 149L66 103Z',C.cream,C.ink,.35)+p('M60 107Q57 131 51 147L39 175L42 178Q52 162 55 146Q60 123 62 107Z','#e1cdb0')+p('M63 108Q60 131 57 149Q54 167 47 178L45 179Q54 164 55 149Z','#fffaf0')+p('M36 175.6Q41 182.1 48.2 179.8L47.7 183Q40.5 187 34.9 178.1Z','#79604a','#614734',.23)+l('M36.6 175Q41.4 180.7 48.4 178.9M37.1 176.8Q41.4 182.4 47.9 180.7','#c6a16e',.3)+sprig(47,174,.72));
  const rightD=variant==='standard'?'M80 102Q85 120 91 131Q96 136 101 131Q99 146 96 156L101 174Q98 182 93 178L85 174Q78 154 76 139L74 104Z':'M80 102Q85 121 90 141L102 174Q98 182 93 178L85 174Q78 154 76 139L74 104Z';
  const right=g('right-held-overdrape',p(rightD,C.cream,C.ink,.34)+p('M80 109Q81 133 88 149L98 173L96 177Q87 161 83 147Q77 130 78 110Z','#decaad')+p(variant==='standard'?'M100.6 133.2Q94 137.1 93.7 145.7L96 157L94 152Q90 142 95 137.1Z':'M84 125Q84 141 91 157L97 170L96 173Q85 154 83 140Z','#c7ae8b')+p('M83 118Q84 135 91 151L96 164Q94 151 89 139L86 121Z','#fffaf0')+p('M85.1 173.3Q92 180.5 100.4 173.1L101 175.1Q96.2 183.9 91.8 180.7L84.9 175.6Z','#78604a','#654832',.23)+l('M85.9 173.2Q92.7 178.6 99.7 173.1M85.5 174.7Q93.1 181 100.6 174.7','#c8a46d',.28)+sprig(91.3,172,.68));
  const hemPoints=[[20,198],[25,200],[31,201],[37,202],[43,203],[49,204],[55,205],[61,205.7],[67,206],[73,205.8],[79,205.2],[85,204.6],[91,203.7],[97,202.7],[103,201],[108,199.8]];
  const hem=g('rolled-hem-flounce',p('M19 197.8Q43 206.2 67 205.8Q91 206.8 109.8 198.7L110.8 202.6Q89 211.2 65 209.4Q42 210.2 18.1 201.6Z','#e8d9be','#b49b79',.18)+hemPoints.map(([x,y],i)=>p(`M${x} ${y}q2.1 1.7 5.3 .1l.15 3.1q-2.3 1.8-5.5-.35Z`,i%3===0?'#e0cdb0':'#f9efd9','#b9a17e',.12)+p(`M${x+.65} ${y+.7}q1.5 .6 3.3 .2l-.2 2.6q-1.6.7-3.1-.3Z`,i%2?'#fff8e9':'#d9c6a8')).join(''));
  const embroidery=g('localized-copper-hem-embroidery',sprig(48.5,198,.9)+sprig(61,202,.96)+sprig(76.5,201,.82)+sprig(28.5,194,.7)+sprig(102,193,.65)+l('M36 199Q54 206 69 203Q85 207 97 200M36 200.1Q54 207.1 69 204.1Q85 208.1 97 201.1','#c49a64',.18));
  return defs+ground+inner+sash+left+right+hem+embroidery+bow(44,178,.7)+aster(44,175,2.7)+bow(90.8,177,.67)+aster(90.8,174.2,2.55);
}

function blouse(variant){
  const collar=g('soft-folded-collar-and-jabot',p('M64.6 52.2L66 54L67.6 52.9L69.5 55.1L71 53.8L72.5 55L74.3 53.1L76.1 54.1L77.1 52.8L77.9 58.1L73.9 62.1L66 59.8Z',C.cream,'#a98b69',.22)+p('M65 69Q68 67 71 69Q74 69 74 72Q77 74 73.5 76Q76 78 72.5 80Q75 82 72.5 84.7Q69 87 65 84.8Q62 83 65 81Q61 78 64 76.2Q61.5 73.5 65 72.5Z',C.cream,'#b8a080',.2)+p('M64.8 72.1Q68.7 75.8 73.5 73.5L72.6 75.2Q68.7 77.1 64 74.6ZM64.6 77Q68.8 80.5 73 78.1L72.1 80Q68.3 81.8 65 79.4ZM65.8 81.3Q68.7 84.7 72.6 82.4L72 84Q68.2 86 65.6 83.2Z','#dfceb1')+l('M65.1 72.5Q69 75.7 73 73.8M65.1 77.3Q68.8 80.7 72.4 78.8M66 81.7Q68.9 84.7 72 83','#fffaf1',.32)+p('M68.8 61.8Q64.9 64.5 65.5 70.6L68.1 73.7L71.2 71.8L76 74.2L75.2 65.6L72.5 62.4Z',C.velvet,'#614938',.27)+p('M69.5 63.4L67.7 68.8L69.1 71.7L71.1 69.9L74.6 71.8L73.7 66.5Z','#5f4940')+l('M66 70.5L68 72.6L71.2 70.8L75.1 73M65.8 69.9L67.9 72L71 70.1L74.8 72.2','#bb945d',.19)+aster(71.1,60.5,3.1));
  const cape=g('shoulder-cape-directed-folds',p('M51.4 63.1Q57.9 58.4 63.3 57.9L66.5 61Q59.8 65.4 55 66L48.3 73.6L50.2 68.8Z','#e3cfaf')+p('M76.7 58.5Q83.1 62 86.7 67.6L89 74.7Q85 74.9 81.5 70.9L77.3 62.9Z','#decaad')+p('M51 64Q56.4 63 61.5 60.7L63.1 60.6Q58.2 66 51 66.7Z','#fffaf0')+l('M49 72.3Q56.5 75.2 65.6 65.7M77.5 63.2Q81.7 71.6 88 74.2','#c3a171',.2)+aster(84.7,70.1,1.75));
  if(variant!=='standard')return collar+cape;
  const cuff=g('laced-right-forearm-sleeve',p('M88.8 93.1L94 91.8L103.5 121.4L98.2 123.4Z','#f6ead3','#a68c6b',.23)+p('M89.4 94.4L91 94L100 121.7L98.7 122.1Z','#dcc7a9')+p('M92.4 94L93.3 93.8L102 120.5L101.2 120.6Z','#fff9ed')+l('M89.5 94.4L98.9 122M93.1 93.5L102 120.9','#b89c74',.15)+[98,103,108,113,118].map((y,i)=>{const x=90.3+(y-94)*.31;return `<ellipse cx="${x}" cy="${y}" rx=".37" ry=".52" fill="#806449"/><ellipse cx="${x+2.9}" cy="${y-.8}" rx=".37" ry=".52" fill="#806449"/>`+l(`M${x+.2} ${y-.1}L${x+4.2} ${y+3.5}M${x+2.8} ${y-.8}L${x+1.5} ${y+4.6}`,'#8f7050',.23)+l(`M${x+.3} ${y-.3}L${x+4.1} ${y+3.3}`,'#fff4db',.12);}).join('')+p('M97.7 121.7L101 121L102 122.6L104 122.2L104.4 125.2L102.6 126.3L100.8 125.3L99 126L96.7 123.5Z',C.cream,'#ae9473',.23));
  return collar+cape+cuff;
}

function pinchHand(){return g('relaxed-skirt-pinching-wrist',p('M97.4 125.3L102 123.9L104.7 128.8Q105.7 131.8 103.9 133.9L102.4 135.2Q101.6 135.9 101.1 135.3Q100.7 134.7 101.5 133.9L102.5 132.6L100.6 133.5Q99.8 134.4 99.1 133.8Q98.8 133.2 99.4 132.5L100.8 131.4L98.9 131.9Q97.8 132.2 97.8 131.4Q97.8 130.8 98.7 130.5L100.7 129.7L98.4 128.6Z','#ffe8d0','#f0a17f',.35)+p('M98.5 125.5L100.4 125L102.6 129Q103.1 130.2 102.6 131.2L101.1 130.1Z','#fff3e1')+p('M103.2 128.2Q104.9 131.4 102.9 133.1L102.1 133.6L102.6 132.4Q104 130.9 103.2 128.2Z','#ffc6a5')+l('M100.9 128.8Q102.5 129.2 102.7 130.3M99.1 132.5L100.4 131.7','#d29578',.18));}

function bookSurface(variant){const x=variant==='standard'?47:51,y=variant==='standard'?83:124;return g('pressed-leather-book-detail',p('M-7.1-12.5Q-5.9-7.9-6.4-1L-6.5 11.6L-5.5 11.2Q-4.9 3-5.3-3Q-5.8-9-5.1-12.8Z','#9b714e','none',0,'opacity=".22"')+l('M-6.9-12.1Q-6.5-4.8-6.9 10.7','#e7c590',.16)+l('M-5.9-11.7L4.8-12.3M-5.5 11.9L6 11.1','#b88d5f',.15)+[[-5.6,-9.5],[-5.8,-4],[-5.9,2],[-5.6,8],[4.9,-10.2],[5.3,9]].map(([a,b],i)=>p(`M${a} ${b}q.5-.2 .6 .3q-.3 .8-.1 1.3`,'none',i%2?'#ddbd8a':'#785138',.11,'opacity=".65"')).join('')+l('M-3.8-10.4Q-2.7-11.3-.9-10.9M2.5 9.6Q4.1 10.5 5.2 9.6','#d6ad75',.15),`translate(${x} ${y}) rotate(-7)`);}

export async function refine({pieces,variant,repo}){
  const out={...pieces};
  const hair=await claudeHair(repo);
  out['back-hair']=hair.back;
  out['front-hair']=hair.front;
  out.bottom=skirt(variant);
  out.top+=blouse(variant);
  out.prop+=bookSurface(variant);
  if(variant==='standard'){
    const old=/<g data-component="claude-right-hand-on-skirt">[\s\S]*?<\/g>/;
    if(!old.test(out.hands))throw new Error('Claude skirt hand component changed; recheck pose before refining');
    out.hands=out.hands.replace(old,pinchHand());
  }
  return refineClaudeAnatomy({pieces:out,variant});
}

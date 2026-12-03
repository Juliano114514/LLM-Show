// Authored pose variants. Skin planes follow SWF 1000017/448 and the bent
// limbs of 1023350/421; geometry follows the normal-proportion character art.
const p=(d,f,s='#423954',w=.45,extra='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const l=(d,s,w=.28)=>p(d,'none',s,w);
const g=(name,s,tf='')=>`<g data-component="${name}"${tf?` transform="${tf}"`:''}>${s}</g>`;
const clip=(id,s,d)=>`<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${id})">${s}</g>`;
const skin=(d)=>p(d,'url(#pose-skin)','#f3a17d',.5);
const crease=d=>l(d,'#d9987e',.22);
const glow=d=>p(d,'#fff2df','none',0);
const shade=d=>p(d,'#ffc6a6','none',0);
const plane=(d,c,opacity=1)=>p(d,c,'none',0,`opacity="${opacity}"`);
// A single shoe source carries gradients and clip definitions. Emit those
// once, then position only its drawing twice; transformed halves must not
// duplicate IDs in the composed shoes slot.
function splitDefs(source){
  let defs='';
  const body=source.replace(/<defs\b[^>]*>[\s\S]*?<\/defs>/g,block=>{defs+=block;return '';});
  return {defs,body};
}
function materials(id,t){return `<defs>
<linearGradient id="pose-skin" x1="0" x2="1" y2=".2"><stop stop-color="#ffd0b0"/><stop offset=".34" stop-color="#fff0db"/><stop offset=".76" stop-color="#ffe5ca"/><stop offset="1" stop-color="#ffc4a1"/></linearGradient>
<linearGradient id="pose-${id}-silk" x1="0" x2="1"><stop stop-color="${t.dark}"/><stop offset=".27" stop-color="${t.mid}"/><stop offset=".5" stop-color="${t.dark}"/><stop offset=".8" stop-color="${t.mid}"/><stop offset="1" stop-color="${t.ink}"/></linearGradient>
<linearGradient id="pose-${id}-ivory" x1="0" x2="1"><stop stop-color="${t.light}"/><stop offset=".27" stop-color="${t.white}"/><stop offset=".62" stop-color="#fffaff"/><stop offset="1" stop-color="${t.light}"/></linearGradient>
</defs>`;}
function star(x,y,r,t){return p(`M${x} ${y-r}Q${x+.6} ${y-.6} ${x+r} ${y}Q${x+.6} ${y+.6} ${x} ${y+r}Q${x-.6} ${y+.6} ${x-r} ${y}Q${x-.6} ${y-.6} ${x} ${y-r}Z`,t.light,t.metal,.35)+l(`M${x} ${y-r+1}V${y}L${x+r-1} ${y}`,t.white,.25);}
function pointedHand(x,y,angle=0){
  const s=skin('M-3 3L2 4L4 0L10-2Q11-2.4 10.7-3.2Q10.4-3.8 9.4-3.5L3.4-2.3L6.2-6.5Q6.8-7.5 6.1-7.8Q5.5-8.1 4.8-7.2L.5-3.1Q-1.1-3.6-1.8-2.5L-3 0Z')+
    skin('M2.4-1.7L5.4-.4Q6.2 0 5.9.7Q5.6 1.3 4.6 1L1.8.2L4.3 1.8Q5.1 2.5 4.4 3Q3.8 3.4 3 2.9L.1 1.4')+
    glow('M-1.8 2L-.8-.9L1-1.5L3.8-4.4L2.4-1.7L.8.6L.7 3Z')+crease('M1.2-.8L2.8 0M.6 1L2.8 2');
  return g('pointing-hand',s,`translate(${x} ${y}) rotate(${angle})`);
}

function gemini({pieces,base,t}){
  const defs=materials('gemini',t),dark='url(#pose-gemini-silk)',white='url(#pose-gemini-ivory)';
  const torso=clip('gemini-pose-bodice',pieces.top,'M60 50H78L82 67L79 81L84 96H56L60 80L56 65Z');
  const legs=g('supporting-left-leg',skin('M58 120Q55 144 55 167L53 199Q57 204 62 199L66 169L70 143L71 121Z')+glow('M59 126Q57 148 57 168L56 197L58 199L60 168L64 140Z')+shade('M67 127L69 135L64 167L61 197L59 198L62 165Z')+crease('M55.8 165Q58 167 62 165'))+
    g('crossed-bent-right-leg',skin('M72 120L84 123Q83 140 75 157Q72 162 76 167L88 186L80 192Q69 179 64 169Q61 163 65 154L68 140Z')+glow('M74 125Q73 144 68 156Q65 163 69 168L82 187L84 186L72 165Q69 162 72 157L80 128Z')+shade('M82 127Q81 144 74 159Q72 163 76 168L86 184L83 182L70 166Q67 162 71 154L77 129Z')+crease('M66.3 162Q68.2 164 72 163'));
  const arms=g('exposed-shoulders',skin('M56 59Q51 60 49 68L45 81L51 85L58 72L61 64Z')+skin('M80 59Q86 59 89 67L95 80L90 85L81 73L78 65Z')+glow('M53 63Q51 69 48 78L50 80L57 66Z')+glow('M83 62Q87 64 88 71L92 79L90 80L85 72Z'));
  const leftSleeve=g('cheek-arm-bent-sleeve',
    p('M49 69Q52 70.1 56 73L51 88Q51.8 94.9 57 101L46 116Q38.3 111.2 34 103L38 88Q40.2 78.7 44 73Z',dark,t.ink,.4)
    +p('M39 89Q42.9 89.4 47 87Q46.2 79 47 73L50 64L57 66Q56.8 74.2 55 82Q54 89.1 51 95L44 104L37 102Z',dark,t.ink,.38)
    +p('M38 94Q41.3 93.7 43 91Q44.4 83.3 47 77L50 67L54 68Q54 79.4 50 88Q47.1 94.7 44 101L37 110Q36.6 101 38 94Z',white,t.ink,.27)
    +plane('M40.4 95.1Q42.6 94.6 43.5 90Q46 82.4 49.5 74.5Q46.7 85 45.9 90.4Q44.5 95.8 40.4 100.7Q38.8 104.2 38.4 107.2L37.7 108.5Q37.7 99.3 40.4 95.1Z','#b5a8d0',.72)
    +plane('M50.3 69Q50.2 79.6 47.2 86.4Q44.5 93 40.6 96.6L40.2 99.2Q46.6 93.6 49.1 87.2Q52.1 78.7 52 69.4Z','#fffcff',.8)
    +plane('M44.4 96.6Q47 96.8 48.9 94.5Q48.5 99.9 45.5 104.4L45.3 112.3L43.8 113.7Q42.8 106 44.4 96.6Z','#2b2349',.52)
    +plane('M36 99.8Q38 105.1 44.8 109.4L45.1 113.3Q40.1 111.6 35.1 104.4Z',t.light,.18)
    +l('M38.8 96.5Q42.6 96.9 44.5 93.1M38.4 99.4Q41.3 100.5 43.6 98.4M44.1 102.3Q45.9 103.4 48.6 100.7',t.mid,.23)
    +p('M46 70Q46.8 65.2 49 62L56 65Q56.4 68.1 55 72Z',white,t.ink,.29)
    +plane('M47.8 67.7Q51.2 68.1 55.6 66.2L55.1 69.6Q51.8 71.4 47.1 70Z',t.light,.6)
    +l('M36.2 102.1Q39.9 107 44.2 108.3L51.5 98.7M39.1 105.8Q41.1 107.8 44 109.3L50.9 101',t.metal,.32)
    +l('M39.3 94.6Q40.2 89.6 44.6 81M49.4 72.9Q48.3 82.2 45.8 87.8M47.2 69.1Q51.4 70.7 55.1 67.7',t.white,.25)
    +star(50,70,2,t));
  const rightSleeve=g('outward-pointing-sleeve',
    p('M88 70Q90.4 69 93 69L101 83L114 76L119 81Q111 94 102 98L96 111Q89.2 106.5 85 100L89 89Z',dark,t.ink,.4)
    +p('M101 87Q108.2 83.8 115 78L118 82Q111.4 92.7 110 100Q109.6 111.2 112 119L99 130Q96.9 119.6 97 108L94 99Z',dark,t.ink,.4)
    +p('M101 94Q108.7 89.6 114 82Q113 89.4 111 94L108 103Q107.2 112.2 109 119L102 124Q99.7 114.3 100 107Z',white,t.ink,.27)
    +plane('M112.3 85.8Q109.3 93.3 104.4 98.2Q101.6 107.5 104.5 120.3L102.4 122.3Q99.1 111.8 100.6 103.2Q102.8 95.8 112.3 85.8Z','#b4a5cf',.75)
    +plane('M108.5 94.3Q105 102.4 106.7 116.6L107.9 118.7Q106.7 105.8 110 97.1L113.5 89.6Z','#fffcff',.92)
    +plane('M96.9 97.2Q101.4 99.4 105.6 96.1Q102.2 101.1 99.7 102L98.5 111.6Q96.6 106.6 96.9 97.2Z','#292440',.6)
    +plane('M96.6 101.1Q97.8 110.5 99.3 116.7L100.3 126.9L99.2 127.6Q96.7 118.5 96.6 101.1Z',t.mid,.38)
    +plane('M93.7 77.9Q97.1 85.6 100.7 87.1Q103.6 88.4 108.9 83.4Q103.5 90.9 99.6 89.6Q96.5 88.2 93.7 77.9Z',t.light,.28)
    +l('M97.2 94.7Q100.7 96.5 104.8 93.3M98.3 98.2Q101.2 99.2 104.3 96.9M100.4 103.7Q102.1 102.2 103.6 101',t.mid,.22)
    +p('M113 77L119 75Q121.4 77.3 122 81L116 85Q113.6 81.6 113 77Z',white,t.ink,.28)
    +plane('M115.3 78Q117 79.9 119.9 80.8L116.4 83.4L114.4 80Z',t.light,.65)
    +l('M90 82Q93 90.2 97 95L102 91M99 100Q100.6 113.3 103 123L110 117M115 83Q110.4 90.7 108 97',t.metal,.32)
    +l('M100.7 105.3Q101.2 114.3 103 120.1M114.6 78.2Q116 80.7 119.1 81.7',t.white,.28)
    +star(117,80,1.7,t));
  const cheekHand=g('index-finger-touching-cheek',skin('M49 63L51 57Q53 54 57 53L63.8 47.5Q64.6 46.8 65.1 47.4Q65.6 48 64.8 48.8L59.8 54.2L57.2 56L60.5 55.2Q61.6 55 61.8 55.8Q62 56.4 61 56.8L57.9 57.8L59.5 58.6Q60.4 59.2 59.8 59.8Q59.3 60.3 58.3 59.8L55.9 58.8L57.3 60Q58.1 60.8 57.3 61.3L54.5 60.6L53.5 65Z')+glow('M50.5 62L52.4 57.7L56.4 54.5L59.7 52.3L57.1 55.7L54.9 57.5L54 62.5Z')+crease('M55.6 57.8L57.2 58.6M54.6 59.6L56 60.3'));
  const hands=defs+cheekHand+pointedHand(122,78,5);
  const lower=clip('gemini-pose-skirt',pieces.bottom,'M0 0H140V171H0Z');
  const stockings=g('supporting-leg-warmer',p('M51 180L63 181L64 191L61 202L62 209L51 210L49 203L50 193Z',white,t.ink)+p('M51 185Q55 188 62 187L59 191L52 190L49 195L50 191Z',t.light,'none',0)+p('M50 199L56 196L61 198L57 201L52 201L50 204Z',t.light,'none',0)+l('M52 184L57 185M51 193L60 194M52 206L59 205',t.white,.55)+star(52,185,2,t))+
    g('lifted-leg-warmer',p('M78 177L87 175L91 184L92 192L96 196L90 203L82 200L80 191L76 184Z',white,t.ink)+p('M79 181L84 182L88 178L89 182L84 185L79 184Z',t.light,'none',0)+p('M81 189L88 187L91 192L86 194L89 198L85 199L81 195Z',t.light,'none',0)+l('M79 182L83 183L87 180M84 196L89 199',t.white,.5)+star(85,180,1.8,t));
  const shoeSource=splitDefs(pieces.shoes);
  const shoes=shoeSource.defs+g('support-shoe',clip('gemini-support-shoe',shoeSource.body,'M0 190H58V226H0Z'),'translate(28 -1)')+
    g('lifted-shoe',clip('gemini-lifted-shoe',shoeSource.body,'M58 190H140V226H58Z'),'translate(7 -16) rotate(-13 82 210)');
  const midriff=g('exposed-midriff',skin('M59 79Q69 83 80 79L81 91L84 103Q70 108 57 103L59 91Z')+glow('M64 83Q67 88 65 96L64 102L69 103L71 92L69 84Z')+shade('M78 84L80 91L82 102L78 104L77 96Z')+crease('M70.8 96.6q.7 1.1 .2 1.6'));
  return {body:defs+clip('gemini-upper-skin',base['436'],'M0 0H140V99H0Z')+midriff+arms+legs,top:defs+torso+leftSleeve+rightSleeve,bottom:defs+lower+stockings,shoes,hands,prop:'',fingers:'',back:g('left-curling-tail',pieces.back,'translate(140 0) scale(-1 1)'),poseName:'指颊外展，交叉屈腿',headAngle:-6};
}

function glm({pieces,base,t}){
  const defs=materials('glm',t),white='url(#pose-glm-ivory)';
  const torso=clip('glm-pose-bodice',pieces.top,'M60 49H78L83 66L81 83L85 100H54L58 82L55 65Z');
  const arms=g('chin-and-cradling-arms',skin('M55 59Q48 60 45 71L42 86L48 90L57 70L61 62Z')+skin('M82 60Q88 62 91 72L98 93L93 101L79 77L78 66Z'));
  // Fold shapes reproduce the alternating narrow concave and broad convex
  // planes of archived white blouse 1001072-442. They turn around the elbow;
  // there is no straight grey polygon pasted across the full sleeve.
  const leftSleeve=g('left-chin-sleeve',
    p('M54 58Q46 59 42 72L38 86Q36 94 45 97Q50.8 94.1 55 89L61 67L57 62Z',white,t.ink,.38)
    +plane('M42.2 78.6Q39.4 83.4 39.7 88Q40 92.6 45.4 93.7Q49.4 91.5 52 87.7Q47.2 90.5 45.2 89.8Q41.4 88.8 42.2 78.6Z','#b6bdce',.66)
    +plane('M44.2 84.6Q43 88 45.2 88.7Q49.2 88.2 51.4 84.3L54.7 70.4Q54.8 80.3 52 87.5Q48.7 92.6 44.7 91Q42.5 89.8 44.2 84.6Z','#e4e5ed')
    +plane('M43.7 69Q40.7 77.6 39.2 86.2Q37.9 91.6 42.8 94.1L43.7 93Q40.4 89.1 41.9 83.4L46.1 71.1Z','#d0d4e0',.75)
    +plane('M49.8 64.5Q46.6 70.1 46.4 77.6Q45.6 83.5 43.8 86.7Q47.4 82.7 48.8 76.3Q48.6 70.8 51 66.4Z','#fffefe')
    +plane('M52 73.1Q50.8 83.9 48.1 88.6L47.1 91.5Q51.7 88.4 53.6 79.4L54.1 73.3Z','#aab2c5',.38)
    +l('M39.9 87.6Q42.8 90.5 45.9 89.7M40.9 91.2Q43.5 93.7 46.7 92.2M45.5 84.5Q48 83.9 49.1 81M43.9 74.6Q45.7 75.4 47.1 74.3', '#9ca5bc',.21)
    +l('M41.9 92.8Q44.7 94.8 47.3 92.4M43.4 84.4Q44.7 78.5 45.7 73.9M49.1 73.2Q48.4 79.3 46.8 82.9', '#fff',.34)
    +p('M49 65Q49.5 61.2 52 58L60 61Q59.6 65.3 58 69Z',white,t.ink,.28)
    +p('M49 66Q52.4 67.6 58 68L57 72Q53.1 72.4 51 72Z',t.dark,t.ink,.25)
    +plane('M50.4 65.2Q54.2 65.9 58.7 63.7L58 66.7Q54.6 67.5 50.1 66.4Z','#d0d5e2')
    +l('M50.8 60.8Q54 63.8 59 63.8M51.2 68.9Q54.6 70.1 57.9 69.9',t.white,.26)
    +l('M50.5 66.4Q54 68.2 58 67.6',t.metal,.19));
  const rightSleeve=g('right-cradling-sleeve',
    p('M82 59Q91 61 95 77L101 93Q104 101 94 106Q81 110 61 104L58 97Q77 98 86 92L81 80L77 66Z',white,t.ink,.38)
    +plane('M86 63.3Q90.9 69.5 91.6 78.8Q92.3 84.8 96.3 92.6Q98.7 97.7 94.3 100.7Q90.1 103.1 80.6 102.7L67.8 100.3L66.9 102.6Q79.9 106.6 91.4 105.5Q101.7 104.1 100.6 97Q96 85.3 94.6 77Q92.4 66.9 86 63.3Z','#aab4c9',.54)
    +plane('M87.6 67.5Q89.9 74.1 89.4 80.3Q89.3 86 92.4 91.5L95.2 95.6Q93.1 95.7 92 97.6Q87.9 91.9 86.7 83.5L85.1 72.2Z','#fffefe')
    +plane('M88.6 83.5Q91.3 90.7 93.7 93.3Q96.4 95.2 95.1 97.4Q92.2 100.5 87.7 101L83.8 100.5Q91.1 98.6 92.1 97.2Q92.8 94.9 90.2 92.1Z','#a4aec3',.58)
    +plane('M93.7 99.8Q96.1 98.9 97.9 96.8Q98.1 101.3 93.6 103.2Q86.3 105.5 76.3 103.9Q87 103.8 93.7 99.8Z','#edf0f6')
    +plane('M65.2 99.4Q74.1 101.9 83.7 100.9Q79.3 102.4 72.3 102.4L66.2 101.9Z','#b9c2d2',.72)
    +plane('M67.8 97.9Q76.3 97.8 83.2 95.2L86.1 94.6Q82.1 98.5 73.4 99.5L68.2 99.3Z','#fefeff')
    +l('M91.9 91.7Q94.6 93.4 97.2 92.7M92.5 94.2Q95.4 96.4 98.2 94.4M92.3 97.2Q95.4 98.5 97.8 96.4M87.8 80.1Q89.6 80.9 90.9 79.6', '#909db7',.21)
    +l('M87.6 71.1Q89.7 77 89.1 81.9M91.6 86.6Q93 90.8 95.1 92.3M97.8 99Q96.3 102.9 90.6 103.5M69.8 100.6Q75.7 101.6 81.7 101.3', '#fff',.34)
    +p('M58 96L66 96Q68.1 99.4 69 104L61 108L56 103Z',t.dark,t.ink,.33)
    +p('M58 96Q59.8 96.6 61 98L61 103Q63.2 103.3 65 105L62 108L57 105Q55.1 102.6 55 100Z',white,t.ink,.25)
    +plane('M56.2 100Q58.3 102.9 61.8 104.1L63.5 104.8L61.6 106.5Q57 105.1 56.2 100Z','#c8cedd')
    +l('M58.2 97.4Q59.7 98.3 60.1 100.1M57.1 102.5Q59.5 104.4 62.8 105.1M64.2 98L66.9 103.2',t.metal,.21));
  const chinHand=g('left-index-at-chin',skin('M52 61L55 55Q57 52 61 51L64 51.2Q65 51.5 64.8 52.2Q64.6 52.7 63.6 52.6L60 52.7L58.3 55.2L62 54.1Q63.1 53.9 63.3 54.6Q63.5 55.3 62.5 55.6L59.8 56.5L60.8 57.3Q61.6 58 61 58.5L58.2 58.8L56.1 64Z')+glow('M53 60L56 55.3L59.3 52.7L60.6 52.6L57.6 56.1L55.7 61.6Z')+crease('M58.2 56.7L59.3 57.6M55.3 59L56.6 57'));
  const book=g('book-cradled-against-chest',pieces.prop,'translate(59 88) rotate(17) scale(1.18) translate(-51 -125)');
  const hold=g('right-book-grip',skin('M59 98L55 97L52 94.5Q51.3 94 50.8 94.6Q50.3 95.2 51.1 96L52.2 97L49.5 96.2Q48.4 96 48.3 96.7Q48.2 97.3 49.2 97.6L52.1 98.5L49.2 98.2Q48.2 98.1 48.2 98.9Q48.3 99.5 49.3 99.7L52.1 100.2L49.7 100.2Q48.6 100.2 48.7 101Q48.8 101.6 49.8 101.6L53.2 101.9L56 104L59.6 103Z')+glow('M55 98L58.4 99L58.6 102L56.5 102.5L53.6 100.5L51.3 100L54 100Z')+crease('M52.8 98.3L55.3 99.4M52.6 100L55 101'));
  const shoeSource=splitDefs(pieces.shoes);
  const shoes=shoeSource.defs+g('front-weight-bearing-shoe',clip('glm-front-shoe',shoeSource.body,'M0 190H58V226H0Z'),'translate(25 0)')+g('rear-crossed-shoe',clip('glm-rear-shoe',shoeSource.body,'M58 190H140V226H58Z'),'translate(-13 -7)');
  const clothedCore=clip('glm-original-neck',base['436'],'M0 0H140V59H0Z')+clip('glm-lower-body',base['406'],'M0 97H140V198H0Z');
  return {body:defs+clothedCore+arms,top:defs+torso+leftSleeve+rightSleeve,hands:defs+g('chin-hand-placement',chinHand,'translate(2.5 1)'),prop:book,fingers:defs+hold,shoes,poseName:'指颊抱书，前后叠步',headAngle:-6};
}
export function pose(id,ctx){return id==='gemini'?gemini(ctx):id==='glm'?glm(ctx):null;}

// Costume paths for the recovered fashion-female pose on a 140 × 226 stage.
// Hands and exposed skin come from the source body; these layers add no limbs.
const p = (d, fill, stroke, width = .55, extra = '') => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const l = (d, stroke, width = .45, extra = '') => p(d, 'none', stroke, width, extra);
const circle = (x, y, r, fill, stroke, width = .4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const diamond = (x, y, r, fill, stroke) => p(`M${x} ${y-r}l${r*.65} ${r}l${-r*.65} ${r}l${-r*.65} ${-r}Z`, fill, stroke, .4);
const star = (x, y, r, fill, stroke) => p(`M${x} ${y-r}Q${x+.6} ${y-.6} ${x+r} ${y}Q${x+.6} ${y+.6} ${x} ${y+r}Q${x-.6} ${y+.6} ${x-r} ${y}Q${x-.6} ${y-.6} ${x} ${y-r}Z`, fill, stroke, .4);
const flower = (x, y, r, fill, stroke) => `<g>${Array.from({length:8},(_,i)=>`<ellipse cx="${x}" cy="${y-r*.6}" rx="${r*.24}" ry="${r*.6}" fill="${fill}" stroke="${stroke}" stroke-width=".3" transform="rotate(${i*45} ${x} ${y})"/>`).join('')}${circle(x,y,r*.29,fill,stroke)}</g>`;
const bow = (x, y, r, fill, stroke) => p(`M${x} ${y}Q${x-r*1.1} ${y-r} ${x-r} ${y+r*.5}L${x} ${y+.6}L${x+r} ${y+r*.5}Q${x+r*1.1} ${y-r} ${x} ${y}Z`,fill,stroke,.45)+circle(x,y,.8,fill,stroke,.3);
const mix=(a,b,f)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-f)+parseInt(b.slice(i,i+2),16)*f).toString(16).padStart(2,'0')).join('');

function gradients(id, slot, t) {
  const prefix=`clothes-${id}-${slot}`;
  return {
    dark:`url(#${prefix}-dark)`, light:`url(#${prefix}-light)`, mid:`url(#${prefix}-mid)`,
    // Cloth has one restrained base plane. Local closed light/shadow shapes
    // supply the folds; repeated full-width glossy stripes read as plastic.
    defs:`<defs><linearGradient id="${prefix}-dark" x1="0" y1=".1" x2="1" y2=".8"><stop stop-color="${mix(t.dark,t.mid,.08)}"/><stop offset=".58" stop-color="${mix(t.dark,t.mid,.27)}"/><stop offset="1" stop-color="${mix(t.dark,t.ink,.15)}"/></linearGradient><linearGradient id="${prefix}-light" x1="0" y1=".1" x2="1" y2=".65"><stop stop-color="${mix(t.light,t.white,.4)}"/><stop offset=".5" stop-color="${t.white}"/><stop offset="1" stop-color="${mix(t.white,t.light,.38)}"/></linearGradient><linearGradient id="${prefix}-mid" x1="0" y1="0" x2="1" y2=".7"><stop stop-color="${mix(t.mid,t.dark,.18)}"/><stop offset=".55" stop-color="${mix(t.mid,t.light,.14)}"/><stop offset="1" stop-color="${mix(t.mid,t.dark,.24)}"/></linearGradient></defs>`,
  };
}

// A sewn flounce consists of individual curved fabric folds, with a dark
// return between them. The points describe a garment hem, not a bitmap contour.
function flounce(id, points, t, depth=3.6, dark=false) {
  const base=dark?t.dark:t.light, light=dark?t.mid:t.white;
  let s='';
  for(let i=0;i<points.length-1;i++) {
    const [x,y]=points[i],[ex,ey]=points[i+1],dx=ex-x,dy=ey-y;
    const sag=depth*(i%3===1?1.05:.84);
    const middle=[x+dx*.55,y+dy*.55+sag];
    const d=`M${x} ${y}Q${x+dx*.48} ${y+dy*.48-.6} ${ex} ${ey}L${ex+.3} ${ey+sag*.85}Q${middle[0]} ${middle[1]+.7} ${x-.25} ${y+sag}Z`;
    s+=p(d,i%3===0?base:light,t.ink,.32)+
      p(`M${x} ${y}L${x-.25} ${y+sag}Q${x+dx*.2} ${y+sag+.4} ${x+dx*.26} ${y+sag*.8}L${x+dx*.22} ${y+dy*.25}Z`,dark?t.ink:t.mid,'none',0,'opacity=".35"')+
      l(`M${x+dx*.7} ${y+dy*.7+.55}L${x+dx*.76} ${ey+sag*.67}`,light,.25);
  }
  return `<g data-component="${id}-sewn-flounce">${s}</g>`;
}

function gpt(t) {
  const a=gradients('gpt','top',t), b=gradients('gpt','bottom',t);
  const top=a.defs+
    p('M65 51Q71 53 76 51L80 59L84 65Q85 73 82 81L80 90L85 99L56 99L60 88L57 72L59 59Z',a.light,t.ink)+
    p('M65 51L66 57Q70 59 76 55L76 51Q71 53 65 51Z',t.light,t.ink,.45)+
    l('M66 53q4 1 8 0M68 61L72 63L68 65L72 67L68 69L72 71L68 73L72 75L68 77L72 79L69 81L72 83L70 86',t.metal,.32)+
    p('M55 60Q50 61 49 68L41.5 89.8Q42 98 52.5 115L61 112L52.5 89L59 69Z',a.light,t.ink)+
    p('M83 62Q87 65 88 73L93.5 87Q96 81 96.5 72L101 71Q104 84 100.5 96Q97 103 92 100Q87 95 82 78Z',a.light,t.ink)+
    p('M48 88Q50 98 56 107L59 105Q55 96 54 88Z',t.light,t.ink,.4)+
    p('M88 83Q90 102 96 117Q101 109 101 97L98 80L95 80L96 99L93 96Z',a.light,t.ink,.45)+
    l('M48 72Q45 90 57 110M55 72Q50 90 58 104M87 70L93 89M98 79L97 101L98 109',t.light,.55)+
    p('M54 109L61 106L63 113L57 117Z',t.white,t.ink,.45)+
    l('M56 110L62 108M59 115L61 113M93 70L98 72',t.metal,.55)+
    l('M59 91Q70 98 82 91M59 96Q70 102 83 96',t.metal,.5)+
    diamond(69,90,2,t.white,t.metal)+diamond(70,99,2,t.light,t.metal);
  const bottom=b.defs+
    p('M59 92Q70 96 81 91Q87 97 90 107Q93 120 88 132C91 156 101 183 105 199Q96 205 82 201Q66 206 54 199Q48 193 44 184Q37 196 31 200Q27 202 22 199C29 180 33 160 40 146Q48 121 59 92Z',b.light,t.ink)+
    p('M62 96Q58 123 52 143L34 194Q40 196 45 192L64 146L71 115L76 99Z',t.light,t.ink,.45)+
    p('M64 105Q61 130 55 148L47 180Q61 187 69 196Q76 203 86 200L79 169L72 141Q71 121 75 101Z',b.light,t.ink,.5)+
    p('M76 99Q78 130 84 154L94 197L104 199L92 156L85 119L82 96Z',t.light,t.ink,.45)+
    l('M64 99Q62 125 58 138M69 110Q66 135 62 143M72 145L79 190M82 127L87 158L97 197M47 165L35 192M58 177Q65 190 78 197',t.mid,.42)+
    l('M26 198Q31 200 35 197M49 188Q67 207 86 201M88 199Q95 203 103 199',t.white,.65)+
    l('M58 95Q67 106 80 97M67 103L69 115L70 124',t.metal,.5)+
    diamond(69,108,2.4,t.white,t.metal)+diamond(70,117,2,t.light,t.metal)+
    l('M70 119L71 130M70 130l3 0m-2-1 .4 6',t.metal,.5)+
    bow(58,97,4,t.white,t.metal)+bow(81,96,4,t.white,t.metal)+
    [ [39,183,2.2],[60,185,2.6],[83,193,2.4] ].map(([x,y,r])=>flower(x,y,r,t.white,t.mid)).join('');
  return {top,bottom,shoes:shoes('gpt',t,'pearl')};
}

function deepseek(t) {
  const a=gradients('deepseek','top',t), b=gradients('deepseek','bottom',t);
  const top=a.defs+
    p('M59 57L65 53Q71 56 77 53L83 60L87 77L81 96L57 96L59 83L55 70Z',a.dark,t.ink)+
    p('M64 57Q71 59 77 56L82 70L80 84Q69 88 60 82L59 71Z',a.light,t.ink,.45)+
    l('M66 60L66 80M70 60L71 82M74 60L76 80',t.light,.5)+
    p('M57 58L61 56L64 61L62 63L65 66L62 69L64 73L61 75L63 80L60 84L57 82L59 77L56 74L58 70L55 67Z',t.white,t.mid,.4)+
    p('M78 57L81 56L84 60L82 63L86 66L84 70L86 73L83 78L81 77L82 71L79 67L81 63Z',t.white,t.mid,.4)+
    p('M55 58Q50 60 48.5 69L41.5 89.8Q42 98 53 117L62 113L52.5 89L59 70Z',a.dark,t.ink)+
    p('M83 61Q87 65 88 74L93.5 87Q96 81 96.5 72L101 71Q104 85 100.5 96Q97 104 92 100Q87 95 81 77Z',a.dark,t.ink)+
    p('M54 111L61 108L64 115L61 117L61 120L58 119L56 122L53 117Z',t.white,t.mid,.4)+
    p('M94 72L98 69L101 71L102 74L100 76L100 79L96 79Z',t.white,t.mid,.4)+
    p('M59 83L81 85L82 97Q70 100 57 96Z',t.dark,t.ink,.5)+
    [64,77].map(x=>circle(x,89,1,t.metal,t.ink)).join('')+
    [64,77].map(x=>circle(x,94,1,t.metal,t.ink)).join('')+
    bow(70,59,4,t.dark,t.metal)+diamond(70,59,1.7,t.light,t.metal)+
    l('M48 77L46 89Q49 102 56 112M84 70L90 90Q91 95 94 94M57 114L61 112M96 77L100 75',t.metal,.45);
  const bottom=b.defs+
    p('M58 94Q69 98 81 95Q88 98 91 106Q94 123 93 146C96 165 105 183 109 196Q99 204 86 202Q69 208 54 201Q38 205 23 196C30 180 35 158 44 141Q53 116 58 94Z',b.dark,t.ink)+
    p('M51 107Q50 143 40 175L29 195Q41 199 49 196L60 158L64 101Z',t.dark,t.ink,.45)+
    p('M76 103Q79 138 88 162L101 198Q104 198 107 195L96 159L85 118Z',t.mid,t.ink,.4)+
    p('M58 97Q69 99 80 97L89 155Q90 171 80 174Q64 177 51 168L48 161Z',b.light,t.mid,.55)+
    p('M57 99L54 107L56 111L52 115L54 119L51 124L53 128L49 134L51 138L48 143L50 148L47 154L49 159L47 164L52 169L57 168L60 173L65 172L69 176L74 173L79 176L83 172L88 173L92 168L90 163L93 159L90 154L90 163Q88 172 78 172Q61 173 51 165L51 158L61 99Z',t.white,t.mid,.4)+
    l('M61 104L57 142L55 155M68 108Q66 138 68 159M77 106L83 147L84 161M44 132Q39 165 31 187M49 164L44 194M85 173L94 198M72 179L75 201',t.light,.45)+
    l('M27 194Q39 200 51 196Q69 204 86 200Q98 201 105 195M29 191Q39 196 48 193M90 195L103 191',t.metal,.6)+
    flounce('deepseek',[[25,196],[30,198],[35,199],[40,200],[45,200],[50,200],[55,201],[60,202],[65,203],[70,203],[75,203],[80,202],[85,201],[90,201],[95,200],[100,199],[105,197]],t,3.5)+
    p('M65 151Q65 145 72 145Q77 145 80 150Q81 149 84 148Q83 153 79 154Q76 159 70 156Q66 155 65 151Z',t.mid,t.dark,.4)+
    circle(68,150,.6,t.white,'none')+l('M70 142q1-3 3-1m0-2q3-3 4 0M68 154q4 2 7 0',t.mid,.55)+
    bow(48,190,3,t.mid,t.metal)+bow(91,192,3,t.mid,t.metal);
  return {top,bottom,shoes:shoes('deepseek',t,'mary')};
}

function claude(t) {
  const a=gradients('claude','top',t), b=gradients('claude','bottom',t);
  const top=a.defs+
    p('M60 56L65 51L76 53L82 59L85 77L81 94L57 94L60 80L55 68Z',a.light,t.ink)+
    p('M65 51L66 57L76 58L77 53L74 52L72 54L69 51L67 53Z',t.white,t.mid,.4)+
    p('M58 56Q51 56 49 66L41.5 89.8Q42.5 99 53.5 117L63 113L52.5 90L59 71Z',a.light,t.ink)+
    p('M82 60Q87 62 88 71L93.5 87Q96 81 96.5 72L101 71Q104 85 100.5 96Q97 104 92 100Q87 95 80 77Z',a.light,t.ink)+
    p('M52 108L61 104L64 114L62 117L59 116L57 120L54 118Z',t.white,t.mid,.45)+
    p('M94 71L99 69L101 72L103 73L101 77L98 76L96 80Z',t.white,t.mid,.45)+
    l('M49 83Q46 90 55 107M54 76Q50 89 58 105M84 76Q88 90 91 95M96 81L98 77M56 109l5-2m-4 5 5-2',t.light,.5)+
    p('M64 56Q58 57 51 64L48 76Q58 79 68 68L73 63Q78 75 88 77L85 66Q81 59 76 56L70 60Z',a.light,t.ink)+
    l('M50 73Q60 75 69 63M75 62Q81 73 87 74',t.metal,.6)+
    p('M69 61L63 69L66 80L72 77L77 81L77 68L73 61Z',t.dark,t.ink,.45)+
    flower(71,60,3.2,t.mid,t.metal)+
    p('M59 84Q70 88 82 84L83 98Q69 103 56 97Z',t.dark,t.ink,.55)+
    [63,78].map(x=>circle(x,90,1,t.metal,t.ink,.35)+circle(x,95,1,t.metal,t.ink,.35)).join('')+
    l('M60 98Q69 102 80 96M62 87L61 96M78 88L79 95',t.metal,.5)+
    diamond(72,99,1.6,t.mid,t.metal);
  const bottom=b.defs+
    p('M58 96Q69 100 82 96Q89 99 91 107Q94 119 88 127C91 150 102 181 106 198Q92 207 76 202Q60 208 44 201Q30 205 19 198C26 179 31 160 40 144Q51 119 58 96Z',b.light,t.ink)+
    p('M58 97Q55 125 46 143L27 197Q35 203 45 200L59 163L66 116L67 100Z',t.dark,t.ink,.5)+
    p('M78 98Q79 127 89 153L101 200L106 198L94 150L83 100Z',t.dark,t.ink,.5)+
    p('M69 100L77 99Q75 126 81 151Q84 174 94 197L83 202Q73 178 70 158Q66 139 67 132Z',t.mid,t.ink,.5)+
    p('M57 102Q56 118 51 136Q46 156 31 177Q34 181 39 181Q40 185 45 183Q48 184 49 181Q58 162 62 139L66 102Z',b.light,t.ink,.5)+
    p('M80 103Q83 125 88 140Q94 158 100 175Q98 181 94 180Q89 185 84 179Q78 163 75 143L74 103Z',b.light,t.ink,.5)+
    l('M61 111L53 153M63 128L54 173M66 134L59 194M71 148L75 196M81 132L88 171M85 151L94 175M39 158L34 175',t.light,.5)+
    l('M33 176Q42 182 49 178M86 177Q93 181 99 175M29 196Q36 201 45 197M83 198L93 194M96 197L103 195',t.metal,.65)+
    flounce('claude',[[20,198],[25,199],[30,200],[35,201],[40,201],[45,201],[50,202],[55,203],[60,204],[65,204],[70,204],[75,203],[80,203],[85,202],[90,201],[95,201],[100,200],[105,198]],t,3.8)+
    flower(43,173,3.4,t.mid,t.metal)+bow(43,177,4.3,t.dark,t.metal)+
    flower(87,173,3.4,t.mid,t.metal)+bow(87,177,4.3,t.dark,t.metal)+
    l('M43 178L40 189M44 179L46 186M87 179L90 191M88 180L94 185M72 102L73 117',t.metal,.5)+
    p('M71 114h3l2 8-4 1Z',t.mid,t.metal,.4)+
    [ [49,192],[62,198],[79,194],[98,190] ].map(([x,y])=>flower(x,y,1.8,t.mid,t.metal)).join('');
  return {top,bottom,shoes:shoes('claude',t,'lace')};
}

function grok(t) {
  const a=gradients('grok','top',t), b=gradients('grok','bottom',t);
  const top=a.defs+
    p('M65 52L69 55L76 52L81 59L84 73L81 96L57 97L59 78L57 64Z',a.dark,t.ink)+
    p('M60 57L55 50L66 54L71 62L77 55L85 53L81 64L73 66Z','#662539',t.ink,.6)+
    p('M59 66Q64 63 70 69Q76 63 82 67L83 74L80 92L59 93L59 79Z',a.dark,t.ink,.6)+
    p('M58 67L62 65L65 67L67 66L70 69L73 67L76 68L79 65L83 67L83 70L79 68L76 70L73 69L70 72L66 69L63 70L60 68L58 70Z',t.white,t.ink,.35)+
    p('M52 67Q49 68 47.5 76L41.5 89.8Q42.5 101 53 118L63 114L52.5 90L60 74Z',a.dark,t.ink)+
    p('M83 68L89 81L93.5 88Q96 82 97 74L101 73Q104 86 100.5 97Q97 104 92 100Q87 95 80 78Z',a.dark,t.ink)+
    p('M50 104L61 101L66 115L53 121Z',a.dark,t.ink)+
    p('M94 72L101 72L103 80L97 82Z',a.dark,t.ink,.5)+
    p('M54 116L58 114L60 116L63 114L65 117L62 120L60 119L57 122L54 120Z',t.white,t.mid,.4)+
    l('M51 107L61 104L64 112M52 111L62 108M95 75L101 75M97 79L102 77M49 78L46 89Q48 101 54 107M84 77L89 91Q91 97 94 95',t.metal,.5)+
    l('M62 73L64 88M77 73L76 88M61 92Q69 97 80 91',t.metal,.6)+
    circle(70,60,2.7,t.dark,t.metal,.6)+l('M67 63L73 57',t.metal,.65)+
    diamond(71,77,2.2,t.metal,t.ink)+
    circle(70,94,3,t.dark,t.metal,.6)+l('M67 97L73 91',t.metal,.7);
  const bottom=b.defs+
    p('M58 94Q69 101 81 94Q88 99 91 107Q94 122 91 139C94 159 104 181 107 197Q96 204 84 199Q77 205 68 198Q59 188 55 179Q45 195 36 201Q27 204 20 197C28 178 32 162 40 145Q49 118 58 94Z','#501f32',t.ink)+
    p('M58 96Q50 123 42 145L22 195Q32 204 40 197L59 160L69 110L71 99Z',b.dark,t.ink,.6)+
    p('M77 98Q74 123 78 145L85 196Q96 202 106 197L92 148L83 98Z',b.dark,t.ink,.6)+
    p('M65 100Q63 124 56 140L40 169L50 182L69 159L74 119L75 99Z',b.dark,t.ink,.55)+
    p('M79 103L85 132L96 165Q91 176 81 173L74 142L73 111Z',b.dark,t.ink,.55)+
    p('M68 132L64 162L53 183L59 189L73 165L75 139Z','#72233c',t.ink,.45)+
    l('M61 109Q54 137 49 148L30 190M66 118L59 143L45 169M78 118L82 148L90 170M81 147L88 190M90 164L101 193',t.mid,.5)+
    l('M24 194Q31 200 39 195M42 167L50 178L68 157M81 170Q90 175 95 164M86 195Q95 200 104 195',t.metal,.7)+
    l('M57 101Q69 115 82 104M57 105Q65 120 78 115M59 104L56 121M81 104L86 122',t.metal,.5)+
    [ [57,107],[68,112],[81,108],[53,126],[85,124] ].map(([x,y])=>circle(x,y,2,t.dark,t.metal,.55)+l(`M${x-1.4} ${y+1.7}L${x+1.5} ${y-1.7}`,t.metal,.5)).join('')+
    diamond(56,122,2,t.metal,t.ink)+diamond(85,127,2,t.metal,t.ink)+
    l('M32 186q3-5 6-3m-4 0-2-3m9-15q3-4 6-3m42 17q3-5 6-2m-4-1-1-4M94 190q3-4 6-2',t.metal,.45);
  return {top,bottom,shoes:shoes('grok',t,'gothic')};
}

function qwen(t) {
  const a=gradients('qwen','top',t), b=gradients('qwen','bottom',t);
  const top=a.defs+
    p('M64 51L75 52L81 59L84 74L80 95L57 96L60 81L57 67L60 58Z',a.light,t.ink)+
    p('M64 51L65 58L75 59L76 53L73 52L69 54Z',t.light,t.ink,.45)+
    l('M70 57Q75 62 73 68L73 87M63 61Q69 65 73 62M63 70L72 70M62 78L72 78',t.metal,.6)+
    [64,71,78].map(y=>bow(71,y,1.6,t.metal,t.ink)).join('')+
    p('M55 61L61 70L55.5 88L65 117L53 124Q44 106 41.7 89.9Q45 75 49 65Z',a.dark,t.ink)+
    p('M83 65L89 79L93.5 87.5Q96 81 97 74L101 73Q104 86 100.5 97Q97 104 92 100L81 78Z',a.dark,t.ink)+
    p('M49 82L56 82L53 89Q58 101 66 111L72 153L60 158L52 121L44 91Z',a.dark,t.ink,.55)+
    p('M87 82L93 90L98 85L103 121L95 139L87 125L87 100L83 90Z',a.dark,t.ink,.55)+
    p('M53 113L62 109L65 116L56 122Z',t.white,t.ink,.45)+
    l('M46 87L50 89L62 119M52 119L61 154L69 151M91 94L93 123L96 134M99 91L101 121L97 132',t.metal,.7)+
    l('M51 96L58 117M56 125L64 151M90 105L91 125M97 105L99 120',t.mid,.5)+
    p('M58 87Q70 91 81 86L83 96Q69 101 56 96Z',t.mid,t.ink,.55)+
    l('M58 89Q69 95 81 89M58 95Q70 99 82 94',t.metal,.5)+
    diamond(72,93,2.2,t.light,t.metal)+
    diamond(69,66,2,t.mid,t.metal)+
    l('M57 128q3-4 5 0m-3-2q-2-4 1-5M94 115q3-3 5 1m-4 0q-2-4 1-5',t.metal,.45);
  const bottom=b.defs+
    p('M58 95Q70 99 81 95Q88 99 91 106Q94 120 87 127C91 151 101 180 104 199Q90 205 78 201Q61 207 46 200Q32 203 21 197C29 180 33 162 42 145Q51 117 58 95Z',b.mid,t.ink)+
    p('M60 99Q56 126 45 151L29 192Q38 202 49 197L65 162L72 104Z',b.light,t.ink,.55)+
    p('M72 101L78 99Q76 128 82 155L94 197L82 202L70 169L67 140Z',b.mid,t.ink,.5)+
    p('M58 96Q49 123 40 145L24 179L18 190L29 195L52 158L63 120L66 99Z',b.dark,t.ink,.55)+
    p('M80 96Q86 122 93 145L110 191L99 199L84 163L74 120L73 99Z',b.dark,t.ink,.55)+
    l('M60 105L49 143L27 190M62 116L56 146L41 178M80 108L87 144L104 191M77 126L84 161L98 192',t.metal,.65)+
    l('M24 183l6 4 5-7m-8 11 6-8M98 184l5-4 3 9m-7-11 5 12M31 191l4-7 4 2-4 7M92 188l4 7 4-2-4-7',t.metal,.5)+
    l('M52 126Q46 142 45 154M57 145L46 185M64 156L58 196M75 159L81 194M85 162L89 190',t.light,.45)+
    l('M32 193Q40 201 49 196M51 196Q67 205 82 200M83 196L93 192',t.metal,.6)+
    l('M61 99L59 118L57 126M79 100L82 112L84 123',t.metal,.55)+
    diamond(58,120,2,t.light,t.metal)+diamond(84,121,2,t.light,t.metal)+
    p('M56 124h3l1 10h-5ZM83 125h3l2 11h-5Z',t.mid,t.metal,.4)+
    l('M37 167q3-3 5-1 4 1 4-3m-6 1q-2-4 1-5m44 7q3-3 5-1 4 1 4-3m-6 1q-2-4 1-5M58 183q4-5 7-1 5 1 4-4',t.metal,.45)+
    bow(79,100,3.6,t.mid,t.metal);
  return {top,bottom,shoes:shoes('qwen',t,'court')};
}

function gemini(t) {
  const a=gradients('gemini','top',t), b=gradients('gemini','bottom',t);
  const top=a.defs+
    p('M64 52L75 53L80 60L83 71L78 85L61 85L58 73L59 62Z',a.dark,t.ink)+
    p('M63 57L69 62L76 57L79 64L72 72L62 67Z',a.light,t.ink,.5)+
    p('M61 69L70 73L79 67L81 75L74 85L66 83L59 78Z',a.dark,t.ink,.5)+
    p('M58 83L65 82L72 87L79 83L82 89L74 94L67 89L59 94L57 90Z',t.mid,t.ink,.5)+
    p('M51 69L58 73L52.5 89L63 115L53 121Q43 105 41.7 89.9L47.7 74Z',a.dark,t.ink)+
    p('M85 69L91 82L94 88Q96 83 97 75L101 74Q104 87 100.5 97Q97 104 92 101L82 79Z',a.dark,t.ink)+
    p('M48 79L56 81L53 91L63 109L66 131L54 143L49 112L43 90Z',a.dark,t.ink,.55)+
    p('M91 82L95 90L99 85L106 112L98 128L89 113L87 96Z',a.dark,t.ink,.55)+
    p('M51 88L55 87L64 112L61 126L55 132L52 108L47 92Z',a.light,t.ink,.45)+
    p('M94 93L97 93L103 112L98 121L94 111Z',a.light,t.ink,.45)+
    p('M54 112L61 109L64 117L57 121Z',t.white,t.ink,.45)+
    l('M46 88L50 91L56 135L63 129M89 96L93 113L98 125L104 112M62 68L70 74L79 68M58 86L66 85L72 89L80 86',t.metal,.65)+
    star(70,65,2.7,t.mid,t.metal)+star(71,81,2.5,t.light,t.metal)+star(57,99,2.1,t.mid,t.metal)+
    l('M72 83L73 91',t.metal,.5)+diamond(73,92,2,t.light,t.metal);
  const bottom=b.defs+
    p('M60 99Q69 102 81 98Q88 99 92 105L93 121L97 153L85 162L78 137L73 115L67 125L53 151L40 144L50 118Z',b.dark,t.ink)+
    p('M59 100Q68 104 81 100L88 124L83 132L77 129L71 135L63 131L58 133L49 127Z',b.light,t.ink,.5)+
    p('M59 99Q68 104 81 99L86 120L76 124L66 130L54 125L50 122Z',b.dark,t.ink,.55)+
    p('M51 115L58 121L49 146L41 144Z',t.mid,t.ink,.45)+
    p('M80 112L86 123L94 151L86 158L80 135L75 124Z',t.mid,t.ink,.45)+
    l('M59 104L54 121L66 126L76 121L84 117M45 140L49 143L57 124M82 127L88 152L93 149',t.metal,.65)+
    l('M56 127l3 2 3-2 4 3 4-1 3 2 4-3 3 1 4-4M59 132L55 143M85 132L89 146',t.white,.45)+
    l('M59 102Q64 111 75 108L81 102M57 105Q65 116 79 110',t.metal,.5)+
    star(57,108,2.5,t.mid,t.metal)+star(80,110,2.9,t.light,t.metal)+
    star(45,146,3,t.mid,t.metal)+star(89,156,3,t.light,t.metal)+
    l('M45 149L43 157M90 159L91 168',t.metal,.5)+
    diamond(43,159,2,t.light,t.metal)+diamond(91,170,2,t.mid,t.metal)+
    // Separate slouched leg-warmers follow the two original calf axes.
    p('M38 172L48 176L42 184L39 194L36 204L23.5 203L27.3 195L29.5 183Z',b.light,t.ink,.55)+
    p('M75 180L84 181L85 191L83 203L87 209L75 211L74 202L73 191Z',b.light,t.ink,.55)+
    l('M34 182L43 185M31 190Q35 192 40 191M28 199L36 200M75 187L83 190M75 196L82 197M76 204L84 206',t.light,.6)+
    star(40,179,2.3,t.mid,t.metal)+star(81,186,2.3,t.mid,t.metal);
  return {top,bottom,shoes:shoes('gemini',t,'platform')};
}

function glm(t) {
  const a=gradients('glm','top',t), b=gradients('glm','bottom',t);
  const top=a.defs+
    p('M63 52L75 52L82 59L85 75L81 94L57 94L59 78L55 65L58 58Z',a.light,t.ink)+
    p('M63 52L65 58L68 57L71 60L74 58L77 59L76 53L73 54L70 52L67 54Z',t.white,t.ink,.4)+
    p('M57 57Q51 57 49 67L41.5 89.8Q42 99 53 117L63 113L52.5 89L60 71Z',a.light,t.ink)+
    p('M82 61Q87 64 89 75L93.7 87.5Q96 82 97 74L101 73Q104 87 100.5 97Q97 104 92 100Q87 96 80 78Z',a.light,t.ink)+
    p('M51 105L61 101L65 115L55 120Z',t.dark,t.ink,.5)+
    p('M94 72L101 72L103 80L97 82Z',t.dark,t.ink,.5)+
    p('M54 115L57 113L59 116L62 114L64 116L62 120L59 119L57 122L54 120Z',t.white,t.ink,.4)+
    l('M48 81Q46 90 54 104M55 78Q51 90 59 103M84 76L90 94M97 80L102 78M53 109L62 105M55 113L63 109',t.light,.5)+
    p('M59 83Q71 88 82 84L83 98L56 98Z',t.dark,t.ink,.55)+
    l('M61 86L60 96M78 87L79 96M57 96Q70 100 82 96',t.metal,.5)+
    bow(70,61,5,t.dark,t.ink)+
    p('M68 62L65 77L71 74L77 78L73 62Z',t.dark,t.ink,.45)+
    p('M68 58L73 58L75 63L70 66L66 62Z',t.dark,t.metal,.5)+
    l('M69 60h3l-3 3h3',t.white,.7)+
    diamond(71,73,1.8,t.mid,t.metal)+
    circle(63,91,.7,t.metal,t.ink,.3)+circle(78,91,.7,t.metal,t.ink,.3)+
    p('M83 76L87 74L89 79L85 82Z',t.dark,t.metal,.4)+l('M85 77l2-1-1 3 2-1',t.white,.6);
  const bottom=b.defs+
    p('M58 96Q70 100 82 96Q89 99 91 107Q94 120 88 128C93 151 103 180 108 198Q93 206 79 201Q62 208 47 201Q32 205 20 198C28 179 33 160 42 143Q52 117 58 96Z',b.dark,t.ink)+
    p('M61 100L70 102L69 130L73 174L77 200Q61 205 46 198L50 157L55 124Z',b.light,t.ink,.55)+
    p('M58 98L65 101L58 134L49 166L36 194L26 192L45 144Z',t.dark,t.ink,.5)+
    p('M78 98L82 98L89 125L101 173Q94 185 83 177L75 149L71 121Z',b.light,t.ink,.55)+
    p('M73 113L76 132L88 172L98 169L92 149L84 129L80 104Z',t.dark,t.ink,.45)+
    p('M64 105L63 128L54 151L46 155L54 131L59 104Z',t.dark,t.ink,.45)+
    l('M62 111L56 145L52 184M65 133L63 167L65 195M73 144L78 174L84 198M85 131L91 157L97 170M42 157L30 190M92 173L102 194',t.mid,.45)+
    l('M47 198L76 200M49 194L73 197M28 191L36 193M85 174Q93 181 100 173M82 198Q93 203 105 197',t.metal,.6)+
    flounce('glm',[[20,198],[25,199],[30,200],[35,201],[40,201],[45,201],[50,202],[55,203],[60,204],[65,204],[70,204],[75,203],[80,202],[85,202],[90,202],[95,201],[100,200],[107,198]],t,3.8,true)+
    l('M58 101Q67 110 82 103M61 106L57 117M81 105L86 120',t.metal,.5)+
    diamond(57,117,2,t.mid,t.metal)+diamond(86,121,2,t.mid,t.metal)+
    bow(80,108,4.7,t.dark,t.metal)+
    p('M78 105h5v5h-5Z',t.dark,t.metal,.45)+l('M79 106h3l-3 3h3',t.white,.65)+
    l('M80 112L81 133M83 112L86 137M56 121L54 141',t.metal,.45)+
    diamond(81,130,1.5,t.mid,t.metal)+diamond(86,138,1.6,t.mid,t.metal)+
    l('M57 176l5-5 5 5-5 5Zm0 0 5 5 5-5M57 182l5 5 5-5m-10 5 5 5 5-5M57 176v11m10-11v11',t.dark,.7)+
    diamond(62,193,2.5,t.mid,t.metal);
  return {top,bottom,shoes:shoes('glm',t,'lace')};
}

function shoes(id,t,style) {
  const g=gradients(id,'shoes',t);
  const content=style==='platform'?platformShoes(t,g):
    ['mary','court','pearl'].includes(style)?pumpShoes(id,t,g):bootShoes(id,t,g);
  return g.defs+`<g data-component="${id}-${style}-footwear">${content}</g>`;
}

// Court shoes: visible stockings, recessed opening and a separate heel. The
// narrow reflective planes are taken from SWF 1005959/415 and 1013420/415.
function pumpShoes(id,t,g) {
  const pearl=id==='gpt',court=id==='qwen';
  const leather=pearl?g.light:g.dark, sole=pearl?'#a69aad':'#172035';
  const sock=pearl?'#f9f4fc':'#f4f0fa', sockShadow=pearl?'#d5c9e1':'#cad0e3';
  let s=`<g data-component="${id}-stockings">`+
    p('M28.6 197.5L35.5 199Q35 205 33.2 211.8L25 215L25.4 209.5Z',sock,t.mid,.3)+
    p('M73.5 201L80.2 201.8Q80.7 206.3 83.1 210L86.2 213.7L79 215L73.3 210.3Z',sock,t.mid,.3)+
    p('M33.5 199.5L35 200Q34.5 205.5 32.3 212.2L30.7 213.1Q33.2 206 33.5 199.5Z',sockShadow,'none',0)+
    p('M74 202L76 202.2Q75.4 207.4 78.5 211.8L80.2 213.5L77.4 212.7Q74 207.9 74 202Z',sockShadow,'none',0)+
    l('M28.7 200L26.5 209.7M78 203.1Q78.3 207 80.5 209.5',t.white,.55)+`</g>`;
  // Heels sit behind the shoe body; the right arch leaves transparent space.
  s+=`<g data-component="${id}-heels-and-soles">`+
    p(court?'M74.1 211.5L76.9 213.4L76.6 218.2L75.4 217.9Z':'M73.8 211.5L77 213.4L76.5 217.4L74.7 217Z',sole,t.ink,.25)+
    l(court?'M75.2 213.5L75.8 217.3':'M74.8 213.4L75.3 216.3',pearl?t.white:t.mid,.3)+
    p(court?'M23 216.5Q28.4 219.6 34.7 215.6L34.8 217.3Q30 221.3 22.7 219.2Z':'M23.6 216.7Q28.8 220 35.2 216.1L35.1 218.1Q30 221.4 24 219.1Z',sole,t.ink,.3)+
    p('M81.8 215.8Q86.7 218.6 92.1 216L92.2 217.7Q87.4 220.1 82.3 217.8Z',sole,t.ink,.3)+`</g>`;
  s+=`<g data-component="${id}-leather-uppers">`;
  if(court) {
    s+=p('M25.9 207Q27.4 209.3 30 209L33.7 207.5Q35.1 209.4 34.8 213.3Q33.2 217.5 26.2 219.6Q23 220 22.6 218Q22.9 214.2 25.9 207Z',leather,t.ink,.42)+
      p('M73.4 206.4Q75.1 209.1 78.2 208.8L81 209.7Q84.3 212.7 90.7 213.9Q93.5 214.4 93 215.8Q91 218 86.7 217.5L81.5 215.2L75.2 212.1L73.2 209.9Z',leather,t.ink,.42)+
      p('M27 208Q29 210 32.8 208.6L32.1 211Q30.5 213.6 27.2 212.7L26.4 211.7Z',sock,t.ink,.23)+
      p('M77 208.9Q79.6 209.7 84.6 212.6L86 213.6Q82.7 215.1 79.1 212.7L76.9 211.1Z',sock,t.ink,.23)+
      p('M25.1 214.9Q29.6 216.2 33.8 212.9L33.1 215.4Q29.8 218 24.3 218.1Z',t.mid,'none',0,'opacity=".35"')+
      l('M24.1 217.4Q29.8 218.2 33.5 215.1M83 214.7Q88 217.4 91.4 215.8',t.light,.33);
  }else {
    s+=p('M25.3 208.8Q27.3 210.4 29.3 209.8L33.4 208.8Q35.4 210.5 35.5 214L35 216.4Q31 219.7 25 218.4Q22 217.3 23.7 213Z',leather,t.ink,.42)+
      p('M74 207Q76 210 79.1 209.4L82 210.4Q86.3 213.2 90.8 213.8Q93.5 214.9 91.8 217.3Q88.5 219.8 82 217.4L74.2 214.3Q72.7 212 74 207Z',leather,t.ink,.42)+
      p('M26.5 209.5Q29.5 211.7 32.5 209.8L32.8 212.1Q31.5 214.7 28.8 214Q26 213.3 26 211.4Z',sock,t.ink,.24)+
      p('M77 209Q81 211.5 85 212.6L87 213.7Q82.8 216.4 79 213.3L76 211.2Z',sock,t.ink,.24)+
      p('M25 214.3Q28.6 216.2 33.6 213.7Q33.7 216 30.5 217.1Q27.3 217.6 24.5 216.4Z',pearl?t.white:t.mid,'none',0,'opacity=".48"')+
      l('M24.7 216Q28.5 218 33 215.9M83.1 215.9Q87.5 217.8 91.1 216.2',pearl?t.mid:t.light,.34);
  }
  s+=`</g><g data-component="${id}-straps-and-jewellery">`;
  if(id==='deepseek') {
    // A broad strap bridges the pale opening; gold hardware has a dark seat.
    s+=p('M25.3 209.9Q29.2 212.3 34.6 210.9L34.9 212.3Q29.1 213.8 24.8 211.5Z',t.dark,t.ink,.27)+
      p('M76.7 208.7Q80.1 209.3 83 212.4L82 213.6Q79.5 211 76.5 210.4Z',t.dark,t.ink,.27)+
      p('M32.7 210.6l2 .2-.15 2-2-.15Z',t.ink,t.metal,.4)+
      p('M80.9 211.4l1.7 .7-.65 1.7-1.7-.7Z',t.ink,t.metal,.35)+
      l('M33 211l1.4 .1M81 211.8l1.1 .4',t.white,.2)+
      l('M26.5 215.7q2.1 .9 4 .1M84.8 216.1q2.5 1 4.5 .1',t.white,.45)+
      l('M25.5 217.8Q29.9 219.2 34 217.2M84.6 218.1Q88.9 219.1 91.8 217.3',t.metal,.22);
  }else if(court) {
    s+=p('M27.8 202.7Q31 204.5 34.5 203L34.3 204.4Q30.5 205.7 27.4 204.1Z',t.dark,t.ink,.24)+
      p('M73.8 205.8Q77.2 206.7 81.2 205.8L81.4 207.2Q77.7 208.3 74 207.1Z',t.dark,t.ink,.24)+
      l('M28.1 203Q31.4 204.6 34 203.4M74.2 206.2Q77.2 207.2 80.8 206.2',t.metal,.24)+
      gem(29.2,214.2,1.4,t)+gem(86.5,214.5,1.2,t)+
      circle(34,203.9,.55,t.metal,t.ink,.2)+circle(80.6,206.7,.55,t.metal,t.ink,.2)+
      l('M25 216.7Q27.1 217.1 28.4 216.5M87.9 215.6L90.9 215.8',t.white,.37);
  }else {
    s+=p('M27.2 204Q31 206.3 34.3 204.7L34.1 206Q30.5 207.7 26.8 205.3Z',t.white,t.metal,.28)+
      p('M74.4 206Q78.1 208.9 81.4 207.6L82 208.7Q78.4 210.3 74 207.2Z',t.white,t.metal,.28)+
      l('M27.8 204.8L33.4 205.5M75.3 207L80.9 208.1',t.mid,.22)+
      flower(29.4,215.4,1.45,t.white,t.metal)+flower(87,215.5,1.15,t.white,t.metal)+
      diamond(30.7,205.7,.85,t.light,t.metal)+diamond(78.8,208,.7,t.light,t.metal)+
      l('M24.8 214.8Q26.2 214.4 27.2 214.8M89.1 215L90.5 215.4',t.white,.5);
  }
  return s+`</g>`;
}

// Distinct leather quarters and toe caps, following 1008264/415's cream boot,
// 1007171/415's shoe volume, and 1013650/415's black/white construction.
function bootShoes(id,t,g) {
  const gothic=id==='grok',mono=id==='glm';
  const fill=gothic?g.dark:g.light;
  const sole=gothic?'#17121e':mono?'#252631':'#725646';
  let s=`<g data-component="${id}-boot-heels">`+
    p('M74.2 211.4L78 212.9L77.4 217.9L74.9 217Z',sole,t.ink,.3)+
    p('M74.7 213L76.3 213.6L76 216.7L75.1 216.5Z',gothic?t.mid:t.metal,'none',0,'opacity=".45"')+
    p('M24 216.1Q29 218.9 35.2 215.6L35 218.3Q29.3 221.8 23.4 218.9Z',sole,t.ink,.32)+
    p('M81.1 215.1Q87.2 219.4 93.1 215.9L92.7 218Q87.7 220.9 81.4 217.7Z',sole,t.ink,.32)+`</g>`;
  s+=`<g data-component="${id}-boot-quarters">`+
    p(gothic?'M29.2 194.4Q33.5 196.6 37 195.7L35 207.9Q36.5 212.8 35.4 216.5Q30.9 219.8 24.2 218.5Q22.9 217.2 24.3 212.2L27.3 204.4Z':'M29.1 197.4Q32.9 198.9 36.5 198.4L35 208Q36.4 212.7 35.3 216.4Q30.5 220 24 218.2Q22.8 217 24 212.8L27.3 205Z',fill,t.ink,.43)+
    p(gothic?'M74 198Q78.2 200.4 82.1 199.1L83.2 207.9Q85.9 211.1 91.5 212.9Q94.2 214.5 93.2 216.5Q90.3 219.7 84 217.7L74.4 213.8L73.2 207.5Z':'M74.4 200.5Q77.7 201.9 81.9 201L83.1 208.8Q86.3 211.8 91.4 213.2Q94.1 214.5 93 216.6Q89.5 219.6 84 217.5L74.4 213.7L73.1 207.7Z',fill,t.ink,.43)+
    p('M28.5 201Q29.5 206.4 27 211.1L25.5 214.4L25.3 211.3Z',gothic?t.mid:t.white,'none',0,'opacity=".4"')+
    p('M34 201Q33.3 207.4 34.4 211.3L33.5 214.4L31.3 211.6Q32.8 206.8 32.5 201Z',gothic?'#100f19':mono?'#b9bece':'#b9a290','none',0,'opacity=".6"')+
    p('M74.3 204Q75.2 208.4 78.1 211.6L81.2 213.8L77.7 212.8L74.5 209.4Z',gothic?t.mid:t.mid,'none',0,'opacity=".3"')+
    l('M28 205.9Q28.4 208.2 26.2 210.6M75.5 207.5Q76.1 209.3 78.2 210.1',gothic?t.light:t.mid,.27)+`</g>`;
  const cap=gothic?'#332735':mono?'#202733':'#d6b889';
  s+=`<g data-component="${id}-rounded-toe-caps">`+
    p('M25 212.6Q29 210.8 34.7 212.7L35.1 215.5Q31.2 218.8 25.2 217.3Q23.9 216.6 25 212.6Z',cap,t.ink,.3)+
    p('M83 212Q87.8 212.5 92 214.1Q93.2 215 92 216.3Q88.5 218 83 215.9L80.9 214.5Z',cap,t.ink,.3)+
    p('M25.9 213.7Q29.2 212.5 33.7 213.6L32.6 215.2Q29.1 216.6 25.5 215.5Z',gothic?'#988294':mono?'#8391aa':'#fff5d8','none',0,'opacity=".42"')+
    l('M25.1 216Q29.4 218 33.9 215.8M84.3 215Q88.5 216.8 91.7 215.4',gothic?'#bc9fb2':mono?'#e5e7ef':'#ffedc3',.35)+
    stitch('M25 212.5Q29.7 211.5 34.5 212.5M83.3 212.7Q88.2 213 92 214.6',gothic?t.metal:mono?t.metal:'#8a6850',.2)+`</g>`;
  if(gothic) {
    s+=`<g data-component="grok-boot-orbits">`+
      l('M30 197.1Q33 198.6 36.1 197.6M74.5 200Q78.3 202 81.7 200.8',t.metal,.32)+
      p('M28.5 205L35.5 206.1L35.3 207.5L28.2 206.5Z',t.dark,t.ink,.25)+
      p('M75.2 207.3L82.7 208.5L83 210L75.8 208.9Z',t.dark,t.ink,.25)+
      circle(32.2,204.4,1.55,t.dark,t.metal,.4)+
      l('M30.7 206L33.6 202.8',t.metal,.45)+
      circle(78.7,206.9,1.35,t.dark,t.metal,.4)+
      l('M77.2 208.1L80 205.6M30 209L33.5 209.5M76.8 211.3L80.5 212',t.metal,.3)+
      l('M29.6 200Q30.6 199.2 31.1 200.4M75.5 203Q76.5 202.5 77.3 203.6',t.light,.23)+`</g>`;
  }else {
    s+=`<g data-component="${id}-laced-tongues">`+
      p('M30 199.2L34 200.1L32.7 210.4L28.3 210.8Z',mono?'#d6d9e6':'#d3bfa4',t.ink,.25)+
      p('M76 202.3L79.8 202.7L81.1 211.6L77 210.6Z',mono?'#d6d9e6':'#d3bfa4',t.ink,.25)+
      l('M30.5 200.2L32.8 202L29.8 203.5L32.3 205L29 206.5L31.8 208L28.6 209.5M76.6 203.2L79.2 204.6L77 205.8L79.7 207.4L77.3 208.2L80.4 210',mono?'#151b2b':'#76523f',.45)+
      [[30.5,200.2],[32.8,202],[29.8,203.5],[32.3,205],[29,206.5],[31.8,208],[76.6,203.2],[79.2,204.6],[77,205.8],[79.7,207.4],[77.3,208.2],[80.4,210]].map(([x,y])=>circle(x,y,.28,mono?t.dark:'#80604a',mono?t.metal:'#c4a079',.14)).join('')+
      l('M28.2 200.4Q29.1 204.8 26.2 211.7M34.7 201.8L34.5 210.3M74.4 203.3Q74.5 207.4 76.7 210.5M81.1 204L82.4 209.2',mono?'#fefaff':'#fff6e7',.4)+`</g>`;
    if(mono)s+=p('M28.1 210L34.4 210L34.7 211.4L27.4 211.4Z',t.dark,t.ink,.24)+
      p('M77.3 210.3L82.2 211.2L82.7 212.6L77.5 211.7Z',t.dark,t.ink,.24)+
      p('M32.2 209.9h1.6v1.6h-1.6Z',t.dark,t.metal,.3)+
      p('M80.5 210.9l1.5 .3-.3 1.6-1.5-.3Z',t.dark,t.metal,.3);
  }
  return s;
}

function platformShoes(t,g) {
  let s=`<g data-component="gemini-platform-soles">`+
    p('M23 213.8Q28.8 217.1 35.5 213.9L35.7 219.3Q30.2 223 23 219.3Z',t.dark,t.ink,.4)+
    p('M75 213Q85.2 219 93.7 215.3L94.1 220.1Q87.1 224 75.3 218.4Z',t.dark,t.ink,.4)+
    p('M23.5 215.5Q29 218 35.3 215.6L35.3 218.8Q29.5 221.8 23.6 218.6Z','#916bc9',t.ink,.22)+
    p('M24.4 216.3Q27.7 218.2 30.1 217.6L29.9 220Q26.7 220.3 24.4 218.8Z','#a1bbef','none',0)+
    p('M30.3 217.7L33.2 216.9L33 219.5L30.2 220.1Z','#b1a0ed','none',0)+
    p('M76 214.8Q85.6 220.2 93.5 217L93.6 219.7Q86.3 222.6 76.1 217.8Z','#9876d1',t.ink,.22)+
    p('M79.2 216.4L84.8 218.6L84.7 221Q81.9 220.4 79.3 218.8Z','#9bbde8','none',0)+
    p('M85 218.6Q89 219.1 91.5 217.9L91.5 220.2Q88.7 221.4 85 221.1Z','#beb0f3','none',0)+
    l('M23.4 215Q29.3 218.2 35.3 215.2M76 214.6Q86.1 220 93.3 216.7',t.metal,.35)+`</g>`;
  s+=`<g data-component="gemini-purple-uppers">`+
    p('M27.4 202.5L35.1 203L34.4 208.7Q36.8 211 35.4 215Q30.8 218.4 23.7 215.8Q22.2 213.9 24.5 209.5Z',g.dark,t.ink,.43)+
    p('M74.7 207.1L82.7 207.6L84.8 211Q89.4 212.2 92.1 213.9Q94.4 214.9 93.3 216.7Q87.7 219.7 76 214.2L74.5 211.7Z',g.dark,t.ink,.43)+
    p('M25 211.4Q29 209.6 34.8 211.5L35 213.8Q30.1 216.9 24.3 214.4Z','#473765',t.ink,.28)+
    p('M83.7 212.2Q88.5 213.1 92.5 214.4L92.4 215.7Q87.8 217.2 82.3 214.7Z','#473765',t.ink,.28)+
    p('M25.3 212.3Q29 210.9 33.8 212.2L32.3 213.6Q28.8 214.3 25 213.4Z','#aa8fd0','none',0,'opacity=".5"')+
    l('M25 213.9Q29.4 215.9 33.7 214M84.5 214.5Q88 216 91.2 215.1',t.light,.35)+
    p('M26 206.8Q30 208.7 34.5 207.7L34.6 209.2Q29.8 210.6 25.2 208.5Z','#7a52a3',t.ink,.27)+
    p('M75.2 209.9Q79 210.9 83.4 209.4L84.5 211Q79.4 212.8 75 211.4Z','#7a52a3',t.ink,.27)+
    p('M32.4 207.5h2v1.8h-2Z',t.dark,t.metal,.35)+
    p('M81.4 210l1.8-.4 .4 1.7-1.8 .4Z',t.dark,t.metal,.35)+
    l('M27.2 209.2Q29.2 210 31.4 209.7M76.1 211.6L80.5 212.6',t.light,.3)+`</g>`;
  return s;
}

// Second material pass: individual sewn layers and local tension folds.
// 1001072/442 supplies the closed ivory fold planes; 1012663/421 supplies
// compressed gathers and turned hems; 1017840/421 supplies layered skirts.
// The arrays below are authored cloth sections, not an all-over texture.
const component=(name,s)=>`<g data-component="${name}">${s}</g>`;
function clothFaces(name,shadow,light,entries) {
  const luminance=[1,3,5].reduce((s,i)=>s+parseInt(shadow.slice(i,i+2),16),0)/3;
  const reflection=luminance<85?.24:.65;
  return component(name,entries.map(([dark,bright,o=.38])=>shade(dark,shadow,o)+(bright?shade(bright,light,reflection):'')).join(''));
}
function softFlounce(name,points,t,depth=4,dark=false) {
  const base=dark?mix(t.dark,t.mid,.24):mix(t.white,t.light,.15);
  const darkFace=dark?mix(t.dark,t.ink,.45):mix(base,t.ink,.22);
  const lit=dark?mix(t.mid,t.light,.22):t.white;
  const seam=dark?t.ink:mix(base,t.ink,.46);
  let s='';
  for(let i=0;i<points.length-1;i++) {
    const [x,y,d=depth]=points[i],[ex,ey]=points[i+1],dx=ex-x;
    s+=p(`M${x} ${y}Q${x+dx*.4} ${y-.5} ${ex} ${ey}L${ex+dx*.1} ${ey+d*.8}Q${x+dx*.6} ${y+d+1} ${x-dx*.14} ${y+d*.8}Z`,base,seam,.22)+
      p(`M${x} ${y}L${x-dx*.14} ${y+d*.8}Q${x+dx*.02} ${y+d+.1} ${x+dx*.14} ${y+d*.75}L${x+dx*.12} ${y+1.1}Z`,darkFace,'none',0)+
      p(`M${x+dx*.38} ${y+.7}L${x+dx*.45} ${y+d*.8}Q${x+dx*.62} ${y+d+.1} ${x+dx*.81} ${ey+d*.65}L${x+dx*.74} ${ey+.6}Z`,lit,'none',0,'opacity=".55"')+
      l(`M${x+dx*.2} ${y+1}L${x+dx*.28} ${y+d*.65}`,darkFace,.18);
  }
  return component(name,s);
}
function region(name,d,s) {
  return `<defs><clipPath id="${name}">${p(d,'#fff','none',0)}</clipPath></defs><g clip-path="url(#${name})">${s}</g>`;
}
function sewnVine(name,stem,leaves,color,light) {
  return component(name,l(stem,color,.24)+leaves.map(([x,y,dx,dy])=>
    p(`M${x} ${y}Q${x+dx*.25-dy*.22} ${y+dy*.25+dx*.22} ${x+dx} ${y+dy}Q${x+dx*.64+dy*.24} ${y+dy*.64-dx*.24} ${x} ${y}Z`,color,'none',0)+
    l(`M${x+dx*.15} ${y+dy*.15}L${x+dx*.76} ${y+dy*.76}`,light,.12)).join(''));
}
function threadFlower(x,y,r,color) {
  return `<g transform="translate(${x} ${y})">`+Array.from({length:5},(_,i)=>`<g transform="rotate(${i*72})">${l(`M0 .1Q${-r*.75} ${-r*.25} ${-r*.43} ${-r*.79}Q0 ${-r*1.17} ${r*.43} ${-r*.79}Q${r*.75} ${-r*.25} 0 .1`,color,.23)}</g>`).join('')+circle(0,0,r*.18,color,'none')+`</g>`;
}
function skirtDeepseek(t) {
  const g=gradients('deepseek','gathered-skirt',t),navy=mix(t.dark,t.mid,.15);
  let s=g.defs+component('deepseek-petticoat',
    p('M58 96Q70 100 81 96Q88 109 89 129C92 151 104 179 111 194Q99 202 88 200Q73 207 54 201Q35 203 21 194C31 172 35 148 44 132Z',g.light,t.ink,.45)+
    softFlounce('deepseek-loose-under-ruffle',[[21,194,4.3],[27,196,4.9],[33,198,4],[39,198,4.6],[45,199,4.2],[51,200,4.8],[57,202,4.1],[63,203,4.7],[69,203,4.3],[75,203,4.8],[81,202,4.3],[87,201,4.6],[93,200,4.2],[99,198,4.7],[105,197,4],[111,194]],t));
  s+=component('deepseek-full-maid-skirt',
    p('M58 96Q69 100 81 96Q87 104 88 118C88 143 100 175 109 192Q102 198 91 198Q75 204 56 198Q39 202 22 192C31 172 36 149 43 133Q51 110 58 96Z',navy,t.ink,.5)+
    clothFaces('deepseek-skirt-weight-and-gathers','#101a33','#839ec5',[
      ['M58 101Q54 112 50 126Q48 136 46 145L37 177L28 190L35 190Q46 173 51 149L55 122Z','M56 111Q52 134 45 153L36 181L33 187Q43 173 49 153Q54 132 56 111Z',.7],
      ['M61 103Q59 120 56 136L55 157Q52 183 46 195L51 196Q58 178 59 157L59 134Z','M61 113L59 148Q58 172 54 188L54 193L57 191Q62 173 61 150Z',.56],
      ['M70 104Q66 123 66 142L66 169L61 199L66 201L69 174L70 146Z','M73 111Q69 138 72 160L73 179L72 199L76 200L77 178L75 153Z',.57],
      ['M80 104Q81 124 84 142L86 164L94 195L99 195Q89 166 89 144L85 123Z','M82 117Q86 148 87 160L96 190L98 191Q91 166 91 153Q89 131 82 117Z',.64],
      ['M80 175Q83 191 84 200L87 199Q86 188 83 178Z','M82 180Q85 193 87 198L89 197L86 184Z',.55],
    ])+
    l('M25 190Q40 199 55 195Q73 203 90 196Q100 198 107 191M27 187Q41 196 54 192M91 193Q100 194 105 189',t.metal,.38)+
    l('M34 183q3-4 6-1 2 2-1 3m-3-1q-1-4 1-5m4 10q3-4 6-1M91 185q3-4 6-1m-3 0q-1-4 1-5',t.metal,.25)+
    bow(48,191,2.7,t.mid,t.metal)+bow(93,190,2.7,t.mid,t.metal)+
    shade('M41 164Q36 177 34 187L36 189Q40 176 41 164Z',t.light,.24)+
    shade('M93 172Q94 182 100 191L102 191Q97 179 93 172Z',t.light,.22)+
    sewnVine('deepseek-hem-gold-vine','M31 190Q34 183 40 182Q46 182 49 188M88 190Q93 182 101 185',[[32,187,-1.7,-1.5],[34,184,-1,-2.2],[36,183,1.1,-2],[39,182,1.5,-1.5],[42,183,1.8,-1],[45,185,2.1,-.1],[90,187,-.8,-2.1],[93,184,1.2,-1.8],[96,184,1.6,-1.4],[99,185,1.8,-.4]],t.metal,'#e8d6b3'));
  s+=component('deepseek-gathered-apron',
    // The apron is a rounded hanging bag of cloth, with a sewn waist and real
    // lateral gathers. Its bottom does not end in a flat vertical rectangle.
    p('M58 102Q69 107 81 102C82 120 84 135 88 151Q92 166 83 174Q71 179 55 171Q47 166 49 157C53 138 55 121 58 102Z',g.light,'#7886a4',.42)+
    clothFaces('deepseek-apron-short-waist-gathers','#9aa7bf','#fffdfd',[
      ['M58 103Q60 115 60 124L58 117L57.5 109Z','M59.6 105Q61 114 61 121L62 116L61.6 106Z',.34],
      ['M65 105Q61 122 64 132L66 124Q64 115 67 106Z','M67 107Q64 125 68 136L68.2 126L69 108Z',.35],
      ['M75 105Q75 119 80 129L80 119L77.3 106Z','M72 107Q72 119 76 126L75 115L74 107Z',.3],
      ['M57 118Q66 133 81 123L82 126Q70 139 61 131Z','M59 119Q66 131 79 125Q69 136 62 129Z',.3],
      ['M54 135Q66 148 84 138L85 141Q72 153 59 145Z','M57 137Q68 147 82 141Q71 151 61 144Z',.24],
      ['M51 153Q52 165 60 168L62 169Q55 163 55 155Z','M56 155Q57 166 65 170L67 171Q61 166 60 159Z',.26],
      ['M82 146Q88 158 82 168L79 171Q85 160 82 146Z','M80 154Q83 161 79 167L77 169Q81 161 80 154Z',.34],
    ])+
    p('M58 99Q68 103 81 99L81.8 104Q69 109 57 104Z',t.white,t.mid,.35)+
    l('M58.5 102Q69 106 81 102.2',t.light,.25)+
    fineLace([[57,106,77],[56,111,77],[55.5,116,77],[54.8,121,77],[53.8,126,77],[53,131,77],[52,136,77],[51,141,77],[50,146,77],[49,151,77],[48.8,156,75],[49.5,161,52],[52,166,35],[56,169,20],[61,172,12],[66,173.5,3],[71,174,0],[76,174,-8],[81,172.5,-20],[85,169,-50],[87.2,165,-80],[87,160,-90],[86,155,-90],[85,150,-90],[84,145,-90],[83,140,-90],[82.3,135,-90],[81.6,130,-90],[81,125,-90],[80.5,120,-90],[80.3,115,-90],[80,110,-90],[80,106,-90]],{...t,mid:'#9ca8bf'},1.1)+
    l('M57.4 106Q53.6 132 50 155Q46.8 166.8 58 171Q72 179 83 172Q90 167 86.7 153L80.3 106','#99a7be',.22)+
    p('M65 151Q65 145 72 145Q77 145 80 150Q81 149 84 148Q83 153 79 154Q76 159 70 156Q66 155 65 151Z',t.mid,t.dark,.4)+
    circle(68,150,.6,t.white,'none')+l('M70 142q1-3 3-1m0-2q3-3 4 0M68 154q4 2 7 0',t.mid,.45));
  return s;
}
function skirtClaude(t) {
  const g=gradients('claude','layered-skirt',t),cream='#fbefdf',warmShadow='#c4afa0';
  let s=g.defs+component('claude-pleated-cream-underdress',
    p('M58 97Q69 102 82 97Q91 113 90 129C94 153 103 180 108 195Q97 202 81 201Q63 208 46 201Q32 205 18 196C29 173 33 153 42 135Q51 112 58 97Z',cream,t.ink,.48)+
    clothFaces('claude-continuous-silk-pleats',warmShadow,'#fffaf0',[
      ['M59 106Q55 134 44 158L29 194L33 198Q48 171 54 148Q58 128 59 106Z','M60 116Q55 142 48 160L36 192L37 197L41 197Q50 173 56 149Z',.5],
      ['M63 107Q62 132 56 158L46 198L50 200Q57 178 60 155L64 130Z','M64 116Q61 143 62 157L56 196L59 201L62 200Q65 176 65 159Z',.51],
      ['M68 110Q66 139 68 158L66 201L70 202L71 176L69 151Z','M70 129Q69 151 72 171L74 200L77 201Q77 181 74 167Z',.44],
      ['M77 108Q76 135 82 156L91 198L95 199Q88 174 86 154L80 129Z','M80 118Q81 146 88 166L99 196L103 196Q94 176 91 157Z',.49],
    ])+
    softFlounce('claude-inner-petticoat-flounce',[[18,196,4.8],[24,198,5.2],[30,199,4.5],[36,201,5.2],[42,201,4.4],[48,203,4.8],[54,204,4.4],[60,205,5],[66,205,4.5],[72,205,4.8],[78,204,4.4],[84,203,4.8],[90,202,4.4],[96,200,4.9],[102,199,4.2],[108,195]],t));
  s+=component('claude-dark-outer-skirt-and-orange-sash',
    p('M58 99Q53 123 46 140L26 193Q33 201 43 198Q54 171 58 149L66 102Z',mix(t.dark,t.mid,.07),t.ink,.45)+
    p('M79 100Q80 126 89 150L103 196L108 195Q101 171 97 153L85 114L82 99Z',t.dark,t.ink,.43)+
    p('M69 101Q70 122 72 141Q74 166 91 195L80 200Q68 181 66 158L65 120Z',mix(t.mid,'#e7985d',.2),t.ink,.42)+
    clothFaces('claude-outer-cloth-satin-facets','#251f22','#d9aa7b',[
      ['M54 124Q48 151 32 192L35 196Q46 173 50 154Z','M52 143L39 184L36 195L39 196Q51 171 54 151Z',.52],
      ['M87 130Q92 153 103 191L105 193L99 164Z','M91 151Q97 174 100 191L102 193L98 177Z',.48],
    ])+
    shade('M69 116Q68 143 75 167L86 192L89 194Q76 166 73 143Z','#fff1c6',.28)+
    shade('M68 148Q69 172 82 195L85 197Q77 179 75 166Z','#9e5b39',.42)+
    l('M27 191Q33 197 42 195M28 188Q35 194 43 192M83 197L89 194M101 194L106 192',t.metal,.42));
  s+=component('claude-overlapping-side-swags',
    p('M58 103Q55 128 45 151Q40 165 29 174Q39 182 49 176Q59 157 63 129L66 103Z',g.light,t.ink,.45)+
    p('M77 103Q80 128 87 146Q92 162 100 171Q97 179 86 178Q79 163 75 142L72 104Z',g.light,t.ink,.45)+
    p('M29 174Q39 181 49 176L47 180Q38 184 31 178Z',t.mid,t.ink,.27)+
    p('M86 178Q94 181 100 171L101 174Q96 184 87 181Z',t.mid,t.ink,.27)+
    clothFaces('claude-cape-skirt-curved-tension',warmShadow,'#fffaf0',[
      ['M58 112Q54 137 43 158L35 173L38 176Q49 157 56 135Z','M60 112Q57 141 47 162L42 174L45 176Q56 154 60 129Z',.48],
      ['M79 115Q81 140 91 161L98 170L95 173Q84 158 80 138Z','M77 116Q79 143 87 161L91 175L94 175Q83 152 82 136Z',.44],
    ])+
    l('M31 172Q40 179 48 174M87 175Q94 179 98 170',t.metal,.4)+
    fineLace([[32,176,12],[36,178,8],[40,179,0],[44,178,-12],[48,176,-25],[87,179,15],[91,179,-4],[95,177,-20],[99,173,-45]],{...t,mid:'#bca88c'},1.1)+
    flower(43,172,3.3,t.mid,t.metal)+bow(43,176,3.6,t.dark,t.metal)+
    flower(88,172,3.2,t.mid,t.metal)+bow(88,176,3.5,t.dark,t.metal)+
    l('M42 179L39 189M44 179L47 187M87 179L89 190M89 179L94 185',t.metal,.35));
  s+=component('claude-hem-embroidery-and-tassel',
    l('M46 191Q56 198 68 197M47 193Q56 200 68 199M50 192q1-4 3-3m-2 2q-2-2-3-1m7 4q2-5 4-3m-2 2q2 1 3-1m4 3q1-4 3-2',t.mid,.27)+
    l('M30 187q2-4 5-2m-3 0q-1-4 1-5M98 185q-2-4-5-2m3 0q1-4-1-5M79 187q2-4 5-2m-3 0q-1-4 1-5',t.metal,.27)+
    [ [33,188],[57,196],[83,190],[98,189] ].map(([x,y])=>flower(x,y,1.35,t.mid,t.metal)).join('')+
    l('M73 102L74 116',t.metal,.45)+diamond(74,116,1.5,t.mid,t.metal)+
    p('M73 118h2l1 8q-2 1-4 0Z',t.mid,t.metal,.25)+l('M73.3 119L73 125M74.1 119L74.3 126M74.8 119L75.2 125',t.light,.18)+
    sewnVine('claude-copper-botanical-hem','M48 194Q50 184 54 181M57 198Q58 188 62 183M66 198Q67 189 69 186',[[48.8,190,-2.2,-1.4],[49.5,187,2,-1.5],[51,184,-1.1,-2.4],[52.3,182.8,2.1,-1.3],[57.3,194,-1.8,-1.4],[57.9,191,2.2,-1.2],[59,187.8,-1.2,-2],[60.5,185.5,2.1,-1],[66.4,194,-1.6,-1.9],[66.8,191,2,-1.5],[67.7,188.4,1.5,-1.6]],'#b57d4e','#ead0a8')+
    sewnVine('claude-dark-skirt-gold-floral','M30 189Q31 181 35 177M100 190Q98 181 95 178',[[30.4,185,-1.8,-1.7],[31,182,2,-1.3],[32.2,179.8,-.8,-2],[33.8,178.3,1.7,-1.5],[99,186,1.5,-1.4],[98,183,-2,-1.1],[96.7,180.4,.6,-2.1]],t.metal,t.light)+
    threadFlower(54.4,181.2,1.6,'#b57d4e')+threadFlower(62,183,1.35,'#b57d4e')+
    threadFlower(69,185.5,1.25,'#b57d4e')+threadFlower(35,177,1.4,t.metal));
  return s;
}
function skirtQwen(t) {
  const g=gradients('qwen','layered-skirt',t),blue=mix(t.dark,t.mid,.2),whiteShadow='#b4bbd5';
  let s=g.defs+component('qwen-blue-underdress',
    p('M59 96Q70 100 81 96Q89 111 89 127C94 151 104 181 110 194Q98 202 81 202Q66 208 49 201Q33 204 20 195C30 176 35 153 43 135Q52 110 59 96Z',mix(t.mid,t.dark,.25),t.ink,.48)+
    clothFaces('qwen-underskirt-sewn-pleats','#343958','#d5d9f1',[
      ['M61 108Q57 134 48 157L34 194L39 198Q51 172 55 152Z','M63 116Q59 143 52 163L43 196L47 199L58 166Z',.52],
      ['M69 114Q65 144 63 167L58 201L62 203L68 174Z','M71 126L70 160L72 201L76 202L75 161Z',.48],
      ['M80 110Q81 141 88 164L99 197L104 196Q95 172 93 155Z','M82 124Q86 151 93 172L101 192L104 193Q97 170 92 151Z',.52],
    ])+
    softFlounce('qwen-pale-blue-bottom-flounce',[[20,195,4.8],[26,197,4.4],[32,199,5],[38,200,4.4],[44,201,4.9],[50,203,4.5],[56,204,4.7],[62,205,4.5],[68,205,4.8],[74,205,4.4],[80,204,4.7],[86,203,4.4],[92,201,4.8],[98,200,4.4],[104,198,4.8],[110,194]],{...t,white:'#e9e9f9',light:'#b5c0df',mid:'#7f8fbd'},4.6));
  s+=component('qwen-curved-white-overdress',
    p('M61 99Q69 103 75 100C74 129 72 151 82 190Q74 198 66 196Q62 201 54 196Q49 200 43 194Q39 197 31 190C43 159 52 131 61 99Z',g.light,t.ink,.42)+
    clothFaces('qwen-white-silk-local-folds',whiteShadow,'#fffaff',[
      ['M61 109Q56 134 45 158L34 188L38 191Q49 166 56 147Z','M63 116Q59 141 51 161L42 191L45 193Q54 168 59 150Z',.5],
      ['M68 111Q64 137 61 158L54 194L58 197Q64 178 66 159Z','M70 126Q67 146 68 168L68 194L71 195L71 167Z',.46],
      ['M73 141Q73 166 80 189L77 193Q72 178 71 161Z','M73.6 159Q75 179 78.7 188L80 189.6L77 176Z',.4],
    ])+
    p('M32 189Q39 194 43 191Q44 196 48 197L44 198Q37 195 32 191Z','#c2c9e3',t.mid,.25)+
    p('M55 195Q61 199 66 194Q72 197 80 189L82 190Q74 201 66 198Q60 202 55 198Z','#c2c9e3',t.mid,.25)+
    l('M33 188Q40 193 43 190M46 194Q49 197 53 194M56 194Q61 198 66 193M69 193Q75 195 79 188',t.metal,.32)+
    l('M45 177q3-4 6-1 1 3-2 3m-2-1q-2-4 0-6m2 1q2-4 4-2M54 187q2-4 5-2m-3 1q-2-3-3-1',mix(t.metal,t.light,.4),.27));
  s+=component('qwen-navy-outer-robe-panels',
    p('M58 98Q49 124 40 145L24 181L18 190Q24 197 31 194L50 161L62 124L66 100Z',blue,t.ink,.46)+
    p('M79 97Q85 120 93 145L110 191Q107 196 100 199L85 166L74 123L73 100Z',blue,t.ink,.46)+
    clothFaces('qwen-robe-drapery','#202640','#93a4ce',[
      ['M57 107Q50 131 39 153L24 188L27 191Q40 168 47 151L59 122Z','M57 119Q51 143 43 161L31 186L29 192L32 190Q47 165 54 143Z',.64],
      ['M80 110Q87 133 94 159L106 190L103 193Q93 169 89 149Z','M82 124Q87 147 94 166L101 190L103 192Q98 170 94 157Z',.6],
    ])+
    l('M21 189Q24 193 29 192L47 155L61 109M81 110L88 145L105 191L101 195',t.metal,.42)+
    l('M28 182q2-5 5-3 2 2-1 3h-4q-3 1-1 3m9-17q2-4 5-2 2 2-1 3m54 12q-2-5-5-3-2 2 1 3h4q3 1 1 3m-9-17q-2-4-5-2-2 2 1 3',t.metal,.28)+
    l('M24 187l2 1 2-5 2 1-3 6 2 1 4-8M98 184l2-1 3 7 2-1-2-5 2-1',t.metal,.3)+
    diamond(58,120,1.6,t.light,t.metal)+diamond(85,123,1.6,t.light,t.metal)+
    l('M58 122L56.5 132M85 125L87 136',t.metal,.32)+
    p('M55.5 132h2l.5 7h-3ZM86.1 136h2l1 7h-3Z',t.mid,t.metal,.25)+
    sewnVine('qwen-gold-outer-robe-floral','M29 183Q33 175 39 171Q43 169 45 164M101 185Q96 177 91 169',[[30.2,179.5,-1.3,-2.1],[32,176.8,1.5,-2.2],[34.2,174.5,-1.2,-1.8],[37,172.4,1,-2],[39.5,170.6,2,-1.1],[42,168.3,1.7,-.7],[99,181.4,1.2,-1.7],[97.3,178.8,-2.1,-.8],[95.3,175.9,.4,-2.3],[93.3,172.9,-2.2,-.3]],t.metal,'#e4d2ae')+
    threadFlower(45.4,163.8,2.2,t.metal)+threadFlower(91,168.8,2,t.metal)+
    sewnVine('qwen-white-silk-jacquard','M44 188Q43 177 48 170Q50 167 54 168M55 192Q56 182 61 178',[[44,184,-2,-1.8],[44,180,1.8,-1.9],[45.5,175.5,-1.3,-2],[47.4,171.3,2,-1],[50.3,168.3,1,-1.6],[55.5,187.7,-1.8,-1.4],[56.6,183.3,1.9,-1.3],[58.6,180,2,-.7]],'#c2b5a2','#f4ede2')+
    threadFlower(49,170.7,2.5,'#c2b5a2')+threadFlower(54.6,169,1.8,'#c2b5a2')+threadFlower(61,178,1.9,'#c2b5a2'));
  return s;
}
function skirtGemini(t,original) {
  const g=gradients('gemini','ruffled-skirt',t),navy=mix(t.dark,t.mid,.18);
  let s=g.defs+component('gemini-white-petticoat-volume',
    p('M57 109Q70 114 82 109Q88 116 90 124Q86 131 80 128Q77 134 70 130Q66 134 60 130Q55 133 49 128L49 123Z',g.light,t.ink,.38)+
    clothFaces('gemini-petticoat-gathers','#b7a4cc','#fff8ff',[
      ['M58 113Q56 121 52 125L55 129L59 126L60 116Z','M61 114Q59 123 60 129L63 130L65 117Z',.52],
      ['M69 114L67 123L68 130L71 131L72 119Z','M74 114L74 125L77 130L79 128L77 118Z',.44],
      ['M81 113Q83 118 83 126L86 128L88 124L84 116Z','M79 115Q82 120 81 127L83 128L82 120Z',.48],
    ])+
    softFlounce('gemini-airy-white-ruffle',[[49,124,3.5],[53,126,4],[57,127,3.4],[61,128,4.1],[65,129,3.5],[69,129,4],[73,128,3.5],[77,127,4.2],[81,126,3.4],[85,124,3.7],[89,123]],{...t,light:'#e2d6ec',mid:'#bca6d0'},3.6));
  s+=component('gemini-short-navy-overskirt',
    p('M59 100Q69 104 81 99L87 118Q83 124 77 121L68 128L55 123L50 119Z',navy,t.ink,.46)+
    clothFaces('gemini-short-skirt-local-folds','#27213f','#a195cb',[
      ['M59 103L54 117L56 121L61 119L63 108Z','M62 105L60 120L64 123L66 113Z',.62],
      ['M69 105L66 117L66 125L69 126L72 109Z','M74 104L75 116L78 120L81 120L78 108Z',.54],
      ['M81 104L82 114L86 118L87 116L84 108Z','M79.5 109L82 118L84 119L82 113Z',.58],
    ])+
    l('M52 118L56 120L67 125L77 119Q82 122 85 117M60 103Q67 112 78 105',t.metal,.43)+
    l('M58 104Q66 115 80 107',t.metal,.26)+
    [[60,106],[62.5,108],[65,109.4],[67.5,110],[70,109.9],[72.5,109],[75,107.8],[77.4,106]].map(([x,y])=>circle(x,y,.62,'none',t.metal,.23)).join('')+
    gem(57.8,107.5,1.8,t)+gem(80.5,109.5,2.1,t));
  s+=component('gemini-asymmetric-silk-tails',
    p('M52 115L59 121Q54 134 50 146L42 146L40 142Q46 131 52 115Z',navy,t.ink,.42)+
    p('M80 113L86 122Q91 137 96 152L86 159L81 142L75 124Z',navy,t.ink,.42)+
    p('M51 122L56 124L49 143L44 143Z',mix(t.mid,t.light,.17),t.ink,.25)+
    p('M81 123L85 126L92 150L87 154L83 138Z',mix(t.mid,t.light,.16),t.ink,.25)+
    shade('M50 129L45 141L47 143L52 135Z','#28233e',.5)+
    shade('M84 133L88 151L91 150L87 137Z','#27203d',.5)+
    l('M44 142L48 144L55 125M82 127L88 154L94 150',t.metal,.43)+
    gem(45,146,2.35,t)+gem(89,156,2.5,t)+
    l('M45 148.8L43 156M90 159L91 167',t.metal,.38)+
    diamond(43,158,1.6,t.light,t.metal)+diamond(91,169,1.6,t.mid,t.metal));
  // These original authored warmers are retained for the standing pose. The
  // distinct bent-leg pose may replace them as one continuous leg component.
  s+=region('gemini-retained-standing-warmers','M23 170H50V207H23ZM72 178H89V213H72Z',original)+
    region('gemini-standing-warmer-local-folds','M23 170H50V207H23ZM72 178H89V213H72Z',
      clothFaces('gemini-knit-wrapping-folds','#b3a0c8','#fffaff',[
        ['M33 182Q36 186 42 185L39 189Q35 187 32 188Z','M32 189Q35 188 40 190L39 191Q35 190 31 192Z',.36],
        ['M30 193Q34 196 39 193L37 197L29 196Z','M28 199Q32 198 37 200L36 202L27 202Z',.34],
        ['M75 186Q79 190 84 188L83 192L74 190Z','M75 192Q79 191 83 194L82 195L75 195Z',.35],
        ['M75 197Q79 200 83 196L82 201L75 200Z','M76 202Q80 201 84 205L84 207L76 205Z',.36],
      ]));
  return s;
}
function skirtGlm(t) {
  const g=gradients('glm','pleated-skirt',t),black=mix(t.dark,t.mid,.12);
  let s=g.defs+component('glm-full-black-foundation-skirt',
    p('M58 97Q70 100 82 96Q91 111 90 129C95 153 105 181 109 196Q94 203 80 200Q63 208 47 201Q32 205 20 196C29 176 34 155 42 136Q51 111 58 97Z',black,t.ink,.48)+
    clothFaces('glm-continuous-black-pleats','#0a0f19','#768096',[
      ['M58 105Q54 127 47 147L27 193L31 196Q43 171 49 152L57 126Z','M59 115Q54 142 46 162L34 193L37 197Q48 173 53 152Z',.8],
      ['M63 107Q60 134 55 158L46 199L50 201L58 165L62 137Z','M63 126L59 154L55 184L53 199L56 200L61 174L64 145Z',.75],
      ['M71 110Q68 139 69 161L71 201L74 202L74 177L72 148Z','M75 126Q75 152 80 173L85 199L88 200L85 177L80 154Z',.7],
      ['M80 107Q83 134 90 155L103 194L106 194Q98 168 94 149L86 125Z','M83 125Q88 151 94 168L102 191L104 193Q98 170 92 151Z',.76],
      ['M92 175L99 197L102 198L97 180Z','M93 180L100 196L101 196L97 184Z',.65],
    ])+
    softFlounce('glm-soft-charcoal-petticoat',[[20,196,4.6],[26,198,4.9],[32,200,4.4],[38,201,4.9],[44,201,4.5],[50,203,4.9],[56,204,4.3],[62,205,4.9],[68,205,4.4],[74,204,4.8],[80,203,4.4],[86,202,4.8],[92,201,4.4],[98,199,4.8],[104,198,4.4],[109,196]],t,4.6,true));
  s+=component('glm-ivory-pleated-front-panel',
    p('M61 100L70 101Q67 125 70 153L76 199Q62 204 46 198L50 158L56 124Z',g.light,t.ink,.4)+
    clothFaces('glm-front-white-fine-pleats','#a8adbf','#fffaff',[
      ['M60 110Q57 134 54 156L49 195L51 198Q55 179 56 162L59 139Z','M61.4 121Q57.4 148 56 166L53.5 195L55 199L57.2 198Q60 176 59.4 161Z',.52],
      ['M64 111Q61.7 140 62 162L60 199L62.7 201L64.2 178L64.1 150Z','M66 127Q64.6 149 66.7 173L67.2 200L69.4 200L69 174Z',.48],
      ['M68.3 143Q69 166 73.1 197L74.9 198Q73.5 177 70.9 161Z','M68.6 157L71.1 188L72.5 198L73.4 198L71.5 179Z',.4],
    ])+
    l('M48.2 196Q61 202 74.6 197.9M49.3 193.7Q61.2 199.6 73.9 195.6',t.metal,.32)+
    l('M52 183L56 186L59 183L62 186L65 183L68 186L70 183M51.7 187L55.7 190L58.7 187L61.7 190L64.7 187L67.7 190L70 187',t.mid,.29)+
    l('M59 170L63 166L67 170L63 175ZM59 170L63 174L67 170M60 176L63 179L66 176M60 180L63 183L66 180',t.dark,.42)+
    diamond(63,193,2.05,t.mid,t.metal)+
    l('M61 175L60 181M65 175L66 181M56 192h2m10 1h2',t.metal,.24));
  s+=component('glm-black-overlay-and-white-return',
    p('M58 99L65 102Q60 129 55 145L49 164L36 194L26 191L44 145Z',black,t.ink,.4)+
    p('M78 100L83 101Q87 127 93 145L101 172Q95 182 84 177L75 150L71 120Z',g.light,t.ink,.42)+
    p('M79 104Q82 129 88 149L98 169L91 172Q83 153 79 135L74 115Z',black,t.ink,.34)+
    p('M84 176Q92 180 100 171L101 173Q95 183 85 180Z','#aeb5cb',t.ink,.26)+
    clothFaces('glm-overdress-tension','#9aa1b8','#fffaff',[
      ['M77 116Q80 142 87 160L95 173L97 171Q88 152 83 134Z','M76 119Q79 146 85 162L90 175L93 175Q84 155 81 139Z',.44],
    ])+
    shade('M56 117Q51 144 40 170L30 189L33 191Q45 168 51 148Z','#6d778c',.28)+
    l('M28 190L35 192L48 162M85 174Q93 179 98 171M84 198Q95 203 107 195',t.metal,.33)+
    l('M58 101Q69 110 82 103M60 105L57 116M81 105L86 120',t.metal,.37)+
    diamond(57,117,1.6,t.mid,t.metal)+diamond(86,121,1.6,t.mid,t.metal)+
    bow(80,108,4.1,t.dark,t.metal)+p('M78 105h5v5h-5Z',t.dark,t.metal,.35)+l('M79 106h3l-3 3h3',t.white,.55)+
    l('M80 112L81 131M83 112L86 137M56 120L54 139',t.metal,.32)+
    diamond(81,130,1.25,t.mid,t.metal)+diamond(86,138,1.3,t.mid,t.metal)+
    l('M29.8 188.9L35.1 191L47 162.4M85.6 172.7Q92.4 177.6 96.7 171.7',mix(t.metal,t.dark,.25),.2,'stroke-dasharray=".4 .7"')+
    l('M32 183l2.2 1 1.2-2.4 2.1 1M35 177l2 1 1.2-2.4 2 1M98 186l-2.2 1-1.1-2.3-2 1M95 178l-2.2 1-1.1-2.3-2 1',t.metal,.23)+
    shade('M40 172Q36 183 33 190L35 192Q40 183 40 172Z',t.light,.15)+
    shade('M96 178L102 194L104 195L100 181Z',t.light,.14));
  return s;
}
function pearlKnot(x,y,r,t) {
  return component('gpt-silver-knot-embroidery',`<g transform="translate(${x} ${y})">`+
    Array.from({length:6},(_,i)=>`<g transform="rotate(${i*60})">${l(`M0 ${-r*.34}C${r*.8} ${-r*1.3} ${r*1.13} ${-r*.17} ${r*.34} ${r*.39}L${-r*.1} ${r*.03}`,t.metal,.33)}${l(`M${r*.13} ${-r*.4}Q${r*.76} ${-r*.9} ${r*.72} ${-r*.22}`,t.white,.22)}</g>`).join('')+`</g>`);
}
function skirtGpt(t) {
  const g=gradients('gpt','pearl-drapery',t),shadow='#afa2c2',white='#fffdfd';
  let s=g.defs+component('gpt-pearl-gown-foundation',
    p('M59 94Q70 99 81 94Q88 104 88 123C92 151 101 182 106 199Q97 205 83 201Q67 208 53 199L44 182Q38 197 31 201Q27 203 21 199C31 177 34 157 41 139Q51 113 59 94Z',mix(t.light,t.mid,.2),t.ink,.44)+
    p('M60 100Q57 126 49 147L34 185L25 198Q29 202 34 199Q49 182 59 155L69 116L73 101Z',g.light,t.ink,.4)+
    p('M75 100Q74 124 81 149L96 195Q100 200 105 199C100 172 92 151 89 129L82 98Z',g.light,t.ink,.4)+
    clothFaces('gpt-side-cloth-tension',shadow,white,[
      ['M61 109Q57 135 45 161L31 194L34 197Q45 175 54 151L61 126Z','M59 122Q54 145 44 168L33 194L35 194Q49 166 56 145Z',.44],
      ['M79 111Q78 134 84 153L97 196L100 198Q92 174 89 153L82 130Z','M81 124Q83 147 90 166L100 195L102 197Q95 173 91 155Z',.43],
    ]));
  s+=component('gpt-wrapped-front-silk',
    p('M65 102Q67 118 64 135Q60 155 49 176Q58 193 72 198Q80 204 87 200Q76 179 73 157Q69 137 75 112L79 101Z',g.light,t.ink,.4)+
    p('M64 136Q62 157 51 178Q61 196 76 200L84 201Q69 184 67 165Q64 149 64 136Z',mix(t.white,t.light,.36),'none',0)+
    clothFaces('gpt-closed-soft-fold-planes',shadow,white,[
      ['M67 118Q62 141 65 161Q67 181 79 196L83 199Q73 183 71 165L68 145Z','M68.7 129Q66 146 69 162L73 177L81 194L83 195Q73 174 72 158Z',.38],
      ['M65 144Q61 165 54 177Q62 193 74 197L77 197Q61 184 60 174Z','M64 157Q61 169 59 176Q63 186 71 190L69 187Q63 181 64 173Z',.35],
      ['M74 111Q72 127 76 145L78 151L76 134L77 116Z','M76 122Q75 136 80 151L79 139Z',.34],
    ])+
    shade('M60 104Q64 119 74 120L73 123Q64 126 60 104Z','#c0b1cf',.35)+
    shade('M59 113Q62 130 69 133L69 136Q61 134 59 113Z','#b8a9c9',.29)+
    l('M60.8 106Q64 119 73 120.9M60.3 116Q63 130 68.6 133.3',white,.48)+
    l('M50 178Q60 198 79 200M52 179Q62 195 76 197',t.metal,.29));
  s+=component('gpt-silver-gown-border',
    l('M27 196Q31 199 35 195M52 188Q66 204 84 200M88 195Q96 202 103 197',t.metal,.32)+
    l('M31 190q3-4 5-2m-2 0q-1-4 1-5M56 186Q59 193 65 194m-3-2q2-4 5-2m-7 1q-3-3-4-1M84 180Q85 189 92 193m-4-3q2-4 5-1m-2 4q-3 1-4-1',t.metal,.27)+
    pearlKnot(35,190,1.9,t)+pearlKnot(61,191,2.05,t)+pearlKnot(93,194,2.05,t)+
    [ [30,194],[40,184],[56,194],[68,198],[88,192],[99,197] ].map(([x,y])=>diamond(x,y,.75,t.white,t.metal)).join('')+
    l('M58 98Q68 111 82 99M68 108L69 119',t.metal,.35)+
    pearlKnot(58,98,2.3,t)+pearlKnot(82,98,2.3,t)+
    diamond(69,110,1.5,t.light,t.metal)+diamond(69.4,117,1.2,t.light,t.metal)+
    l('M69.4 118.2L70 127M70 127l-.6 4m.6-4 .2 4m-.2-4 .8 4',t.metal,.26)+
    sewnVine('gpt-silver-hem-filagree','M30 195Q34 183 39 180M56 194Q56 185 60 182M87 191Q87 184 83 181M97 197Q97 189 94 187',[[31,191,-1.4,-1.9],[32.4,187.8,1.7,-1.5],[34.2,184.9,-1.1,-1.8],[36.4,182.1,1.6,-1],[56.2,190.7,-1.5,-1.7],[56.9,187.3,1.7,-1.4],[58.3,184.3,1.4,-1.1],[86.7,188.2,1.5,-1.7],[85.3,184.7,-1.6,-1],[96.7,193.7,1.3,-1.7],[95.6,190.2,-1.6,-1.3]],mix(t.metal,t.light,.25),t.white));
  return s;
}

function sculptedSkirt(id,t,original) {
  if(id==='gpt')return skirtGpt(t);
  if(id==='deepseek')return skirtDeepseek(t);
  if(id==='claude')return skirtClaude(t);
  if(id==='qwen')return skirtQwen(t);
  if(id==='gemini')return skirtGemini(t,original);
  if(id==='glm')return skirtGlm(t);
  return null;
}

// Finishing is drawn in the direction of tension and gravity. It is deliberately
// kept as closed vector ribbons, rather than noise or an all-over texture filter.
const shade=(d,c,opacity=.2)=>p(d,c,'none',0,`opacity="${Math.min(.85,opacity*1.18)}"`);
const stitch=(d,c,w=.25)=>l(d,c,w,'stroke-dasharray=".65 .6"');
const bead=(x,y,t,r=.5)=>circle(x,y,r,t.metal,t.ink,.18)+circle(x-.14,y-.15,r*.3,t.white,'none');
const gem=(x,y,r,t)=>diamond(x,y,r,t.metal,t.ink)+
  p(`M${x} ${y-r*.74}L${x+r*.42} ${y}L${x} ${y+r*.69}L${x-r*.42} ${y}Z`,t.mid,t.light,.22)+
  p(`M${x} ${y-r*.74}L${x} ${y}L${x-r*.42} ${y}Z`,t.white,'none',0,'opacity=".65"')+
  l(`M${x-r*.65} ${y}L${x} ${y-r}L${x+r*.65} ${y}`,t.white,.3);

function fineLace(points,t,r=1.45) {
  return points.map(([x,y,angle=0])=>`<g transform="translate(${x} ${y}) rotate(${angle})">${l(`M${-r} 0Q${-r*.85} ${r*1.2} 0 ${r*1.4}Q${r*.85} ${r*1.2} ${r} 0M${-r*.55} .2Q0 ${r*1.1} ${r*.55} .2`,t.mid,.24)}${circle(0,r*.86,.2,t.white,t.mid,.14)}</g>`).join('');
}

function silkPleats(points,shadowColor,lightColor) {
  // Each tuple is an authored tension point, hem point, and fold breadth.
  return points.map(([x,y,ex,ey,width,bend=0])=>{
    const dx=ex-x,dy=ey-y;
    return shade(`M${x} ${y}C${x+dx*.2+bend} ${y+dy*.35} ${ex+width*1.6} ${ey-dy*.2} ${ex+width} ${ey}L${ex-width*.3} ${ey}C${ex+width*.3} ${ey-dy*.2} ${x+dx*.2+bend} ${y+dy*.35} ${x} ${y}Z`,shadowColor,.22)+
      shade(`M${x+.7} ${y+2}C${x+dx*.35+bend} ${y+dy*.48} ${ex+width*.4} ${ey-dy*.15} ${ex+width*.25} ${ey-1}L${ex+width*.9} ${ey-1}C${ex+width*.9} ${ey-dy*.2} ${x+dx*.4+bend+width*.5} ${y+dy*.4} ${x+.7} ${y+2}Z`,lightColor,.45)+
      l(`M${ex+width*.1} ${ey-1}Q${ex+width*.75} ${ey-dy*.18} ${x+dx*.55+bend} ${y+dy*.57}`,shadowColor,.2,'opacity=".55"');
  }).join('');
}

function torsoFinish(id,t) {
  const pale=['gpt','claude','glm','qwen'].includes(id);
  const dark=pale?t.ink:'#111526', light=pale?t.white:t.light;
  let s=shade('M60 65Q62 70 62 76Q61 80 61 83L63 81Q65 72 62 65Z',dark,.14)+
    shade('M77 65Q80 72 79 79L77 84L80 82Q83 73 79 66Z',dark,.18)+
    shade('M65 67Q66 73 64 80L66 81Q68 72 67 68Z',light,.46)+
    shade('M74 70Q76 72 76 79L74 82Q78 79 77 72Z',light,.35)+
    l('M60 81Q65 84 69 83M74 83Q77 82 80 79',dark,.28)+
    // Bent left elbow: compressed fabric inside, long tension folds outside.
    shade('M48 82L45 89Q46 94 51 99L48 90L50 84Z',dark,.25)+
    shade('M49 89Q50 93 54 95L51 89L54 79Z',light,.44)+
    shade('M49 98Q53 101 57 107L59 111L56 110L53 104Z',dark,.19)+
    shade('M51 100Q55 106 58 108L60 113L58 113Z',light,.37)+
    l('M46 91q3 .7 5 3m-3-6 3 1m1 10 3 1m-1 6 3 1',dark,.28)+
    // Raised right forearm, pinched inside the crook of the elbow.
    shade('M88 80Q91 85 93 89L96 83L94 94Q90 94 88 87Z',dark,.23)+
    shade('M92 95Q94 96 97 90L96 96L93 99L90 95Z',light,.4)+
    l('M90 90q3 2 5 0m-5 3q2 2 4 0m1-9 3-2',dark,.28)+
    stitch('M54 113L61 110M95 75L101 76',t.metal,.23)+
    shade('M53 66Q53 72 50 77L51 82L54 72Z',light,.36)+
    shade('M56 71L53 82L52 86L54 84L58 74Z',dark,.14)+
    shade('M84 70L88 82L90 86L88 78Z',light,.38)+
    l('M53 68L51 75M55 70L54 76M85 74L88 81',dark,.23)+
    l('M54 110L56 111L55 114M57 109L58 111L57 114M60 109L60 112L59 115M96 74L97 75L96 78M99 74L99 76L98 78',pale?t.mid:t.light,.23)+
    // Outer sleeve planes wrap the exact SWF elbow instead of exposing a
    // bright strip of the source arm along the garment silhouette.
    shade('M49.5 66Q47 78 43 89.7Q43.8 97 49.5 104L47.2 96L45.2 90Q49.7 76 50.3 67Z',dark,.15)+
    shade('M50.5 65Q49 78 45 89.5Q45.5 95 47.5 97L46.5 89.5Q50.5 77 51.5 67Z',light,.45)+
    shade('M99.8 76Q102.6 88 98.5 96L96.5 98L99 91Q100 84 98.5 78Z',dark,.22)+
    shade('M98.6 79Q100.5 86 97.4 94L95.3 96Q98.7 86 97.7 82Z',light,.42)+
    l('M43.4 90.7Q45 92.5 47.3 93.5M44.5 94Q46 95.5 48 95.7M47.7 86Q48.4 88 49.2 88.7M96.9 95.6Q98.5 94.5 99.1 92.4',dark,.27)+
    l('M46.2 91Q47 92 49 92.3M97.7 88L98 84',light,.35);
  if(id!=='gemini') {
    // Small vertical corset channels follow the waist, with true cross-lacing.
    s+=l('M62 86L61 96M64 87L63 96M77 87L78 96M79 86L80 95',pale?t.metal:t.mid,.3)+
      l('M68 87L73 88L68 90L73 91L68 93L73 94L69 97M73 88L68 90L73 91L68 93L73 94L69 97',t.metal,.27)+
      [87.5,90.3,93].map(y=>circle(67.6,y,.25,t.white,t.metal,.15)+circle(73.5,y+.5,.25,t.white,t.metal,.15)).join('')+
      shade('M59 85Q60 90 59 96L61 96L62 87Z','#050a18',.12)+
      shade('M77 86L78 95L79 96L78 86Z',t.white,.19);
  }
  if(id==='gpt') {
    s+=stitch('M60 62Q59 75 61 85M79 61Q82 73 79 84M48 73Q44 91 56 110M87 74L94 94L97 82',t.mid,.24)+
      l('M62 61q-2 2 0 4 3 1 3-2m-1 4q-2 2 0 4m12-9q2 2 0 4-3 1-3-2m2 5q2 2 0 4',t.metal,.3)+
      [ [58,109],[59.6,108.5],[61.2,108],[94.5,73],[96,73.5],[97.5,74] ].map(([x,y])=>bead(x,y,t,.32)).join('')+
      [61,65,69,73,77,81].map(y=>circle(68,y,.28,t.white,t.metal,.16)+circle(72,y+1,.28,t.white,t.metal,.16)).join('')+
      shade('M60 69Q61 76 60 81L62 82L63 75Z','#fff',.43)+
      shade('M79 69L77 78L79 81L80 75Z',t.mid,.22)+
      // Pearl satin is defined by narrow cool falloff and reflected light at
      // the fold, not a uniformly white fill or a broad airbrushed highlight.
      shade('M77.7 60.5Q82.9 71.2 79.5 81.2L78.4 88.6L80.3 91.8L81.2 82Q85 71 79.6 61.9Z','#a49ab6',.31)+
      shade('M61 77Q65 81.4 69.7 80.2L68.7 82.3Q64.5 83 61 80Z','#b2a6c5',.3)+
      shade('M60 85Q64 89 69.8 89.2L66.6 90.7L60.8 88.2Z','#b4a5c7',.3)+
      shade('M57.5 94Q67 99 81.8 93.1L81.2 95.2Q69 101.2 58.1 96.4Z','#a99abf',.25)+
      l('M78.8 63Q82.2 73 78.8 81.5M61.8 79.5Q65 82 68 81.7M60.6 87.1Q63.7 89.8 67.7 89.9',t.white,.55)+
      shade('M44.1 91Q46.7 97 51 101L53.5 108L50.8 105Q46.1 100 44.1 91Z','#ab9bbd',.25)+
      l('M47.8 98L51.8 104.5M96.8 89.8Q96 95 93.5 95.9',t.white,.45);
  } else if(id==='deepseek') {
    s+=stitch('M61 64L62 81M78 63L79 81M58 86Q70 89 81 86M58 96Q69 100 82 96',t.light,.22)+
      fineLace([[59,63,65],[60,67,65],[60,71,65],[60,75,65],[61,79,65],[80,64,-70],[81,68,-70],[82,72,-70],[82,76,-70]],{...t,mid:'#9caac6'},1.1)+
      [ [64,89],[77,89],[64,94],[77,94] ].map(([x,y])=>circle(x-.2,y-.25,.42,t.white,'none')+l(`M${x-.6} ${y+.5}q.7 .4 1.3-.1`,t.dark,.2)).join('')+
      l('M65 66L66 79M68 65L69 80M73 65L74 81M76 65L77 79', '#cbd9ea',.22)+
      l('M61 65Q63 69 63 75M79 65Q78 70 79 76', '#879dc3',.2)+
      component('deepseek-bodice-pintuck-folds',
        shade('M63.1 62Q64.7 69 64 77L62.4 81.9L62.8 76L62.1 67.1Z','#a9b4ce',.37)+
        shade('M67 61L68.5 64Q67.7 73.7 69.2 79.6L67.5 82L66.7 72.8Z','#9daec9',.36)+
        shade('M73 61.3Q73.9 69 73 74.8L75 82.5L76.2 80.6Q74.5 74.6 75 69Z','#aab7ce',.37)+
        shade('M78 64Q80.2 72.9 78.2 78.8L76.8 82.5L79.3 80.8L81 75.5Z','#9daac4',.39)+
        shade('M63 78.6Q68.7 84.7 78.8 78.8L77.6 81.6Q69.1 87 62.4 81.2Z','#a4afc9',.3)+
        l('M64 63Q65.4 72.8 64.3 78.2M69.1 64.2Q68.7 73.4 70.6 80.4M75.6 64.9Q76.6 74.1 77 78.6',t.white,.4));
  } else if(id==='claude') {
    s+=shade('M56 62Q61 60 67 62L60 68L53 72Q58 67 56 62Z',t.white,.52)+
      shade('M74 60Q80 62 83 69L78 65Z',t.ink,.15)+
      stitch('M51 73Q60 75 68 64M76 63Q80 72 86 74',t.mid,.25)+
      l('M58 70q3-3 6-2m-5 1q1 2 3 0m18 0q2 1 3 3M62 74q1 3 5 3m-4-1q1-3 3-2',t.metal,.3)+
      fineLace([[65,76,0],[67,78,-20],[70,79,0],[73,78,20],[76,77,20]],{...t,mid:'#b3a091'},1.2)+
      shade('M68 64L65 69L67 76L70 75L69 70Z','#746258',.27)+
      shade('M72 64L73 70L76 76L75 68Z','#c3ad90',.2)+
      l('M66 69L68 75M75 69L76 77M64 70L66 78L71 75M72 75L76 79',t.metal,.22)+
      l('M68 81q1-2 2 0t2 0t2 0M66 82q1-2 2 0t2 0t2 0', '#b5a99b',.22)+
      [[63,90],[78,90],[63,95],[78,95]].map(([x,y])=>bead(x,y,t,.55)).join('')+
      component('claude-blouse-compression-folds',
        shade('M60.5 69.8Q62.7 74.4 61.2 79.6L63.5 82.4L63 77.2L63.6 73Z','#b69f90',.29)+
        shade('M78.9 69.9Q77.4 74.1 79.3 78L78.1 82.3L76.2 80.4Q77.5 75.9 76.8 73Z','#b49c8a',.3)+
        shade('M61.2 82Q68.5 86.7 80 82.5L79.8 84.1Q70.3 88.7 61.3 84Z','#a78c77',.3)+
        l('M61.6 74.1L62.2 78.1M78 74.2L78.5 78.1M63 82.9Q70 85.9 77.8 83.1',t.white,.36));
  } else if(id==='grok') {
    s+=stitch('M60 72Q70 79 81 71M60 91Q70 97 81 91M52 107L61 104M96 75L101 76',t.metal,.23)+
      shade('M61 74Q64 72 68 75L65 77L62 81Z','#d0b9c8',.15)+
      shade('M74 74Q77 72 81 72L78 78L74 80Z','#b9a3ba',.14)+
      l('M52 108q3-2 5 0-1 3-4 1m3-1q2-2 4-1M97 77q1-2 3-1',t.metal,.3)+gem(70,60,2.3,t)+
      l('M61 59L65 61M79 58L77 62M60 73q2-3 4-1m11 1q3-3 5-2',t.metal,.28)+
      shade('M63 78Q65 82 64 88L66 89L67 81Z',t.light,.12)+
      shade('M75 77L74 88L77 87L78 79Z',t.light,.13)+
      component('grok-corset-leather-tension',
        shade('M61.7 81.2L63.8 84.5L62.9 90.1L64.2 93.2L62 92Q60.8 87 61.7 81.2Z','#0d1019',.47)+
        shade('M77.6 80.4L78.8 85.6L77.3 91.7L75.8 92.7L76.6 88.1Z','#10101a',.48)+
        shade('M64.3 84.2L65.3 87.3L64.8 91.2L66 92.5L66.6 87.8Z','#d2b7c4',.18)+
        shade('M75 84L74.5 89.7L73.5 91.9L75.3 91.3L76 87Z','#d2b7c4',.18)+
        l('M61 91.7Q62.8 92.7 64.3 92.9M77 92.1L79.2 90.6',t.metal,.22));
  } else if(id==='qwen') {
    s+=shade('M50 98Q52 108 57 117L64 146L60 141L54 118Z',t.light,.18)+
      shade('M91 101L94 120L97 129L98 116L96 104Z',t.light,.2)+
      stitch('M47 88L51 89L62 151M92 96L94 123L97 132',t.metal,.22)+
      l('M63 62q2-2 4 0-2 2-4 0m7-4q2-2 4 0-2 2-4 0M64 70q2-2 4 0-2 2-4 0m0 8q2-2 4 0-2 2-4 0',t.metal,.38)+
      l('M55 125q3-3 5-1 1 2-2 2m-2 1q-3 0-2-3m4 7q3-3 5 0m30-20q3-3 5 0-1 3-4 1m-1 1q-2-2 0-4',t.metal,.3)+
      gem(69,66,1.7,t)+gem(72,93,1.8,t)+
      shade('M60 65Q62 73 61 81L63 82L64 72Z',t.white,.55)+
      shade('M76 69L76 81L79 82L78 75Z',t.light,.23)+
      l('M61 64Q62 72 62 77M76 72L77 78M51 103q2 1 3-1m-2 3q2 1 3-1M94 116q2 1 3-1',t.metal,.23)+
      component('qwen-qipao-short-silk-folds',
        shade('M62 72Q64 76.8 62 81.5L63.1 85.4L65.1 83.8L64.3 79.6Z','#abb3ce',.36)+
        shade('M77.4 70.9Q80 75.5 78.1 82.9L75.3 86L78.4 84.9L80.6 79.2Z','#aab2cc',.32)+
        shade('M63 84Q69.1 88.9 79 83.3L78.4 86Q70.4 91.1 62.5 86Z','#a8afca',.3)+
        l('M64.1 75Q65.5 79.5 64.4 83M78.5 74.9Q79.3 78.7 77.2 82.8',t.white,.4));
  } else if(id==='gemini') {
    s+=shade('M49 95L54 109L56 130L59 126L57 108L52 96Z',t.mid,.3)+
      shade('M93 99L96 111L99 118L101 112L97 101Z',t.mid,.3)+
      l('M61 74L67 78M76 75L79 73M58 84L65 83L71 87L79 84',t.metal,.35)+
      stitch('M46 91L52 108L56 136M90 98L94 112L98 123',t.light,.24)+
      gem(70,65,2.3,t)+gem(71,81,2.1,t)+
      fineLace([[55,115,-25],[57,114,-25],[59,113,-25],[61,112,-25]],t,.85)+
      component('gemini-fitted-corset-facets',
        shade('M61.1 72.3L64 75.8L65.3 81.3L63.8 80.7L62 77.5Z','#151a31',.42)+
        shade('M77.2 73L75.2 77.5L73.5 81.8L75.7 81.3L78.1 77.2Z','#19182e',.44)+
        shade('M64.6 76.4L66.4 78.6L67.1 81.8L66 81.4Z','#c5b2df',.18)+
        shade('M75.3 74.5L73.7 78L73.1 80L74.3 78.8Z','#c5b2df',.18));
  } else if(id==='glm') {
    s+=stitch('M61 63L61 79M78 64L79 81M53 109L62 105M95 76L101 77',t.metal,.22)+
      l('M61 68L64 66L65 71L63 76M77 67L75 69L77 73M63 81L68 83M73 84L78 82',t.light,.3)+
      fineLace([[57,113,-25],[59,112,-25],[61,111,-25],[63,110,-25]],{...t,mid:'#8790a1'},.9)+gem(71,73,1.7,t)+
      shade('M68 65L67 72L69 74L71 66Z',t.mid,.25)+
      shade('M72 65L74 71L75 75L77 76L74 66Z',t.mid,.2)+
      l('M68 70L67 75L71 73M73 72L76 76M64 64L63 77M77 64L78 78',t.metal,.22)+
      component('glm-white-blouse-pressed-folds',
        shade('M60.8 68.5Q62.7 74 61.5 78.8L63.3 82.7L64.8 82.4L63.9 78.1L64 72.7Z','#a4adbf',.38)+
        shade('M79.1 67.9Q80.7 73.7 79.2 79.8L76.4 83.2L79 82L81 77.3Z','#a0a9bd',.36)+
        shade('M62.6 82.5Q69.5 86.6 79.1 81.7L78.1 84.2Q70.8 88.7 62 84.3Z','#a8afc2',.36)+
        l('M63 70.2Q64.4 74.8 63.4 78.4M78.3 71Q79.2 76 77.8 80.2M64.1 83.1Q70.2 85.4 76.6 83.2',t.white,.43));
  }
  return s;
}

function skirtFinish(id,t) {
  const s=[];
  const shadow=(d,o=.22,c=t.ink)=>s.push(shade(d,c,o));
  const highlight=(d,o=.4,c=t.white)=>s.push(shade(d,c,o));
  if(id==='gpt') {
    shadow('M62 104Q57 132 47 160L35 190L43 179Q57 152 64 122Z',.2);
    shadow('M66 118Q63 145 70 168Q75 187 84 198L77 190Q66 171 64 151Q62 132 66 118Z',.24);
    shadow('M78 107Q77 136 84 160L94 196L87 182Q81 166 79 146Z',.2);
    shadow('M86 131Q89 155 100 194L96 190L87 159Z',.18);
    highlight('M61 111Q56 141 43 170L33 194L36 192Q51 161 58 141Q63 121 61 111Z',.72);
    highlight('M69 120Q66 143 72 164Q78 186 86 196L82 186Q72 162 71 145Z',.63);
    highlight('M81 122Q83 144 89 165L98 195L95 181L85 144Z',.55);
    highlight('M49 177Q59 194 75 199L69 196Q55 188 49 177Z',.6);
    s.push(l('M66 112Q64 144 71 165M79 145L89 181M48 161L39 185',t.mid,.3),
      stitch('M35 195L48 168M52 192Q68 207 86 200M88 196Q95 201 102 197',t.metal,.25),
      // Silver floral embroidery stays in the two lower border bands.
      l('M43 175Q45 181 43 186Q44 192 49 194M46 184q3-4 6-2m-6 4q-3-3-5-1m9 10q4-3 7-1M80 177Q80 187 88 194Q94 198 98 195m-12-4q4-5 7-1m-3 5q-4 0-4-3',t.metal,.33),
      ...[[45,184],[52,193],[85,190],[94,196]].map(([x,y])=>flower(x,y,1.55,t.white,t.metal)),
      l('M58 96Q61 102 65 104Q69 107 73 105Q77 102 82 98',t.metal,.28),
      ...[[60,99],[62,101],[64,102.5],[66,104],[68.5,105],[71,105],[74,103.8],[76,102],[79,100]].map(([x,y])=>bead(x,y,t,.31)),
      gem(69,108,1.8,t),gem(70,117,1.5,t),
      // Diagonal drapes fall from the hip chain into the open-sided overskirt.
      silkPleats([[64,116,53,181,.8,-1],[68,130,69,193,1.1,-3],[72,137,80,198,1.2,-1],[80,129,97,197,.8,1],[52,157,38,194,.7,-1]],'#b4a6c9',t.white),
      l('M60 104Q63 117 74 119M59 109Q62 123 73 126M58 117Q62 132 70 135',t.metal,.24),
      shade('M59 109Q65 123 74 121L73 124Q64 127 59 109Z',t.mid,.18),
      shade('M78.4 112Q77 136 85.5 160Q90 177 99 197L95.6 194Q86 174 82 158Q76 136 78.4 112Z','#a799bb',.31),
      shade('M61.5 113Q57 137 46 162L34 193L38 188Q49 165 58.2 141Q62.1 126 61.5 113Z','#b8a8ca',.24),
      shade('M64.6 141Q65.7 167 81.5 195L77.8 192.4Q64.6 171 62.6 154.3Z','#a89aba',.29),
      shade('M49.5 183Q62 199 79.8 200.2L76.4 201Q60.6 201 49.5 183Z','#b0a1c3',.22),
      l('M79.4 125Q80.4 146 87.1 162.7M65.3 151.8Q68.3 173.7 80 193.5M39.2 185.3L48.1 163.3',t.white,.5),
      l('M50.5 188.2Q62.5 201.4 77.5 200.4',t.metal,.25));
  } else if(id==='deepseek') {
    // The apron has vertical gathers; the navy overskirt fans out beneath it.
    shadow('M46 124Q39 160 28 190Q36 174 45 157Q49 142 50 123Z',.35,'#0d1832');
    shadow('M53 164Q46 186 44 197L49 194L57 170Z',.35,'#0e1c3b');
    shadow('M61 175L57 200L61 202L65 178Z',.32,'#101a36');
    shadow('M77 176Q81 190 85 201L81 183Z',.33,'#0e1934');
    shadow('M89 157Q96 177 102 196L106 195L98 171Z',.4,'#0c1732');
    highlight('M44 135Q39 167 32 187L39 173Q45 153 47 137Z',.22,t.light);
    highlight('M50 174L47 194L49 194L55 177Z',.25,t.light);
    highlight('M66 178L64 201L69 202L69 180Z',.23,t.light);
    highlight('M86 169L94 197L98 198L91 175Z',.23,t.light);
    shadow('M59 103Q55 125 53 151L54 162L56 146L62 107Z',.13);
    shadow('M76 104Q79 129 83 149L84 163L85 156L82 130Z',.18);
    shadow('M63 115Q61 142 65 163L65 149L66 119Z',.09);
    highlight('M61 105Q56 128 57 148L58 141L64 109Z',.7);
    highlight('M72 110L73 141L77 166L76 143L74 117Z',.6);
    s.push(stitch('M58 104Q55 130 50 157Q47 168 64 172Q79 178 88 167L85 143L80 103',t.mid,.22),
      fineLace([[57,105,75],[56,109,75],[55.5,113,75],[55,117,75],[54,121,75],[53.5,125,75],[53,129,75],[52,133,75],[51.5,137,75],[51,141,75],[50,145,75],[49.5,149,75],[49,153,75],[49,157,75],[50,162,40],[53,165,25],[57,168,15],[61,170,8],[65,171,0],[69,172,0],[73,172,-5],[77,172,-10],[81,171,-20],[85,169,-30],[88,165,-80],[88,161,-90],[87,157,-90],[86.5,153,-90],[86,149,-90],[85.5,145,-90],[85,141,-90],[84.5,137,-90],[84,133,-90],[83,129,-90],[82.5,125,-90],[82,121,-90],[81.5,117,-90],[81,113,-90],[80.5,109,-90],[80,105,-90]],{...t,mid:'#a3afc9'},1.25),
      l('M31 188q4-4 7 0t7 0m45-2q4-4 7 0t7 0M32 190q3-2 6 0t6 0m47-1q3-2 6 0t6 0',t.metal,.3),
      stitch('M29 193Q40 198 50 195M87 196Q97 200 105 194',t.metal,.24),
      l('M62 159q4-2 8 0t8 0m-16 2q4-2 8 0t8 0',t.mid,.25),
      ...[[34,192],[42,194],[91,195],[98,195]].map(([x,y])=>bead(x,y,t,.35)),
      // Soft V-shaped compression folds distinguish the apron from its skirt.
      shade('M60 107Q65 116 78 111Q71 122 61 113Z','#7b84a7',.17),
      shade('M58 119Q67 135 82 124Q77 137 64 132Z','#7b84a7',.14),
      shade('M55 135Q65 146 83 140Q73 152 59 143Z','#7b84a7',.13),
      l('M60 108Q67 119 77 113M58 120Q66 133 80 127M56 136Q65 146 81 142',t.white,.65),
      silkPleats([[56,172,49,196,1.2,-.5],[64,176,60,201,1,-.5],[73,176,76,201,1.1,.5],[86,174,96,198,1.2,.5]],'#0b1735',t.light));
  } else if(id==='claude') {
    // Narrow underdress pleats remain vertical while side swags curve outwards.
    shadow('M59 109Q52 136 42 160L35 176L40 174Q53 146 60 123Z',.2,'#8f7566');
    highlight('M62 109Q56 140 45 169L41 179L45 177Q58 149 64 121Z',.68,'#fffaf0');
    shadow('M59 145Q55 170 49 196L52 198L62 162Z',.18,'#90776b');
    shadow('M65 136L61 179L60 198L63 199L67 158Z',.15,'#927c6e');
    highlight('M65 148L62 193L65 198L67 168Z',.75,'#fffaf0');
    shadow('M71 148Q72 175 80 196L77 181L74 154Z',.22,'#8d5c3b');
    highlight('M73 148Q75 174 84 195L88 197L81 180Z',.28,'#ffdaa9');
    shadow('M82 114Q85 142 95 169L99 174L94 159L86 132Z',.18,'#8f7566');
    highlight('M80 112Q82 144 92 172L96 176L92 160L85 137Z',.64,'#fffaf0');
    shadow('M47 140Q38 171 29 193L32 197L44 165Z',.42,'#181418');
    highlight('M41 164L31 193L34 196L45 166Z',.17,'#c7ac95');
    shadow('M91 160L103 195L99 199L95 180Z',.4,'#19141a');
    s.push(l('M54 157Q49 173 42 180M82 156Q87 175 92 180M59 143L50 187M66 155L65 196', '#b5a498',.25),
      stitch('M33 175Q39 181 49 178M85 177Q93 182 99 174M28 196Q35 200 45 197M84 198L93 194M98 197L103 195',t.metal,.22),
      l('M36 172q5 0 8-5m-5 5q-1-4 2-5m2 2q1-4 4-4M88 167q2-4 4-3m-1 1q-2-4-3-5M52 189q1-7 6-10m-4 6q-3-3-4-1m7-2q1-3 3-2',t.metal,.3),
      fineLace([[30,199,10],[34,200,10],[38,201,5],[42,202,0],[46,203,0],[50,204,0],[54,205,0],[58,205,0],[62,206,0],[66,206,0],[70,205,0],[74,204,0],[78,204,0],[82,203,0],[86,202,0],[90,201,0],[94,200,0],[98,199,0],[102,198,0]],{...t,mid:'#a99483'},1.35),
      ...[[43,173],[87,173]].map(([x,y])=>circle(x-.3,y-.5,.65,t.white,t.metal,.2)),
      silkPleats([[57,147,49,197,.65,-1],[59,152,54,199,.9,-1],[62,147,59,199,.8,-.5],[65,139,64,201,.85,-.5],[68,150,68,202,.8,-.5]],'#a48c7b','#fff9ee'),
      l('M49 193Q57 197 66 196M49 195Q57 199 66 198',t.metal,.24),
      l('M50 194q1-3 2-2m1 3q2-4 4-2m1 3q1-4 3-2m1 2q2-3 3-2',t.mid,.24));
  } else if(id==='grok') {
    shadow('M58 108Q50 135 36 164L26 192L30 194Q46 162 56 136Z',.52,'#090a12');
    shadow('M62 120L53 151L43 167L48 172L62 147Z',.48,'#0a0a11');
    highlight('M55 124Q47 150 34 181L30 193L34 191Q48 162 58 138Z',.2,'#aa96a5');
    highlight('M65 116Q62 145 53 161L48 169L51 169Q64 150 68 125Z',.2,'#b49eaa');
    shadow('M79 117L84 148L92 169L95 167L87 142Z',.52,'#090a12');
    highlight('M79 126Q82 150 90 169L93 168L87 152Z',.18,'#b6a2ae');
    shadow('M82 166L86 195L91 198L86 180Z',.48,'#080910');
    highlight('M88 175L95 197L99 198L94 183Z',.18,'#b9a2ae');
    shadow('M69 143L64 163L57 181L60 183L72 164Z',.32,'#260e24');
    highlight('M66 164L59 184L62 183L70 167Z',.27,'#d15874');
    s.push(stitch('M25 193Q32 199 39 194M43 166L50 175L67 156M82 168Q90 174 94 163M87 194Q95 199 103 194',t.metal,.22),
      // Embroidered tendrils follow each gold-edged swag, rather than the centre.
      l('M30 185Q32 179 37 178Q42 175 42 170m-8 10q-4-2-4 2m8-5q-1-4 2-4M49 164Q53 163 57 157m-4 4q-3-3-3-1m5-2q1-4 3-3M87 161Q86 155 83 152m4 6q4-3 4 0M93 187Q97 190 100 188m-6 0q-2-5 1-5',t.metal,.32),
      ...[[31,184],[37,178],[41,172],[51,163],[56,158],[86,156],[95,187],[100,190]].map(([x,y])=>bead(x,y,t,.35)),
      l('M58 102Q62 108 67 109Q73 112 81 104M58 104Q67 117 78 113',t.metal,.23),
      ...[[60,105],[63,108],[66,109],[70,109.7],[74,109],[78,106.7]].map(([x,y])=>circle(x,y,.65,'none',t.metal,.23)),
      silkPleats([[58,113,32,195,.9,-2],[64,122,48,171,.7,-1],[78,123,91,169,.8,.5],[84,162,96,196,.8,.5]],'#080a13','#938190'),
      shade('M65 160Q66 176 73 190L69 186Q64 178 65 160Z','#d05575',.21),
      l('M40 188Q47 184 49 174M42 191Q51 186 53 178M85 175Q87 190 93 196','#9d5a72',.28));
  } else if(id==='qwen') {
    shadow('M58 106Q51 128 43 148L27 187L31 191L47 157L59 123Z',.38,'#20233f');
    highlight('M57 117Q47 147 35 174L30 188L34 184Q49 156 58 130Z',.18,t.light);
    shadow('M79 109L86 137L102 187L106 191L94 153Z',.4,'#1c203c');
    highlight('M82 123Q87 150 99 181L102 190L103 185L93 153Z',.18,t.light);
    shadow('M63 113Q57 140 49 169L39 193L44 196Q55 172 60 150Z',.2);
    highlight('M64 117Q59 144 51 171L43 193L47 194L59 160Z',.68);
    shadow('M68 130L63 166L58 196L61 198L68 165Z',.16);
    shadow('M75 124L77 153L86 192L90 195L84 168Z',.22);
    highlight('M73 129L76 160L84 195L86 196L80 164Z',.38);
    s.push(stitch('M28 190L48 145L59 109M81 110L88 146L103 190M34 193Q40 199 49 195M53 197Q68 204 80 199',t.metal,.22),
      l('M35 176q2-4 5-2 2 2-1 3h-5q-3 1-1 3 2 1 4-1m4-10q2-4 5-2 2 2-1 3h-4q-3 0-2 3m3-14q2-4 5-2 2 2-1 3h-4q-3 0-2 3M93 175q-2-4-5-2-2 2 1 3h5q3 1 1 3-2 1-4-1m-4-11q-2-4-5-2-2 2 1 3h4q3 0 2 3',t.metal,.3),
      l('M51 184q4-4 8-1 2 3-2 3h-5q-3 0-2 3m11-14q4-4 7-1 2 3-1 3h-5q-3 0-2 3M76 185q3-4 6-1m-4 1q-2 3 1 4',t.mid,.3),
      // Fine stepped embroidery is restricted to the robe's lower border.
      l('M27 186l2 1 2-4 2 1-3 6 2 1 4-8 2 1-3 6M96 184l2-1 3 7 2-1-2-4 2-1 2 5',t.metal,.35),
      gem(58,120,1.65,t),gem(84,121,1.65,t),
      ...[[57,126],[58,126],[59,126],[84,127],[85,127],[86,127]].map(([x,y])=>l(`M${x} ${y}l.6 7`,t.light,.23)),
      silkPleats([[63,131,44,195,.9,-1],[66,141,56,198,.7,-1],[74,136,83,199,.8,1],[83,135,101,192,.7,1]],'#7880aa',t.white),
      shade('M58 107Q60 122 67 126L65 130Q58 123 58 107Z',t.mid,.22),
      l('M38 187q3-5 6-3 2 2-1 3m12 2q2-5 5-3 2 2-1 4',t.metal,.3));
  } else if(id==='gemini') {
    shadow('M56 103L52 117L56 122L58 112Z',.28,'#211e3e');
    highlight('M60 104L57 120L61 124L62 115Z',.28,t.light);
    shadow('M76 104L79 118L85 122L81 108Z',.3,'#171b37');
    highlight('M68 111L66 125L69 126L72 113Z',.2,t.light);
    shadow('M52 124L45 139L47 144L53 134Z',.38,'#201c3c');
    highlight('M53 128L48 140L50 142L55 131Z',.28,t.light);
    shadow('M81 124L86 148L90 153L87 136Z',.35,'#211b40');
    highlight('M82 130L88 150L90 151L86 135Z',.27,t.light);
    s.push(l('M55 126Q57 129 60 128L63 132Q65 130 68 132L71 130L74 131L78 127M51 129L46 142M83 132L88 149',t.mid,.25),
      stitch('M54 121L65 127L75 122L83 119M43 143L49 146M87 156L94 151',t.metal,.22),
      ...[[60,106],[63,108],[66,109],[69,109.5],[73,109],[77,107]].map(([x,y])=>circle(x,y,.65,'none',t.metal,.23)),
      gem(57,108,2,t),gem(80,110,2.2,t),gem(45,146,2.4,t),gem(89,156,2.4,t),
      silkPleats([[58,118,57,129,.5,0],[64,119,65,131,.5,0],[74,119,76,129,.55,0],[81,126,91,152,.7,.4]],'#7e71aa',t.white));
    // Slouched knit warmers: folds wrap the calf, not straight horizontal bands.
    shadow('M33 181Q36 185 42 185L39 188Q35 186 32 188Z',.14);
    shadow('M30 192Q35 195 39 192L37 196Q33 196 29 195Z',.16);
    shadow('M75 185Q79 189 84 188L83 191Q78 190 74 189Z',.16);
    shadow('M75 196Q79 198 83 195L82 200Q78 201 75 199Z',.14);
    highlight('M32 187Q36 186 41 189L39 190Q35 189 31 191Z',.62);
    highlight('M28 198Q33 197 37 199L36 201Q32 200 27 202Z',.62);
    highlight('M75 191Q79 191 83 193L82 194Q78 193 75 194Z',.6);
    highlight('M76 201Q80 201 84 204L84 206Q80 203 76 204Z',.6);
    s.push(stitch('M35 175L46 179M76 181L84 183',t.mid,.23),
      l('M33 180L29 198M36 182L32 199M39 182L35 197M77 185L77 201M80 185L80 202',t.light,.25));
  } else if(id==='glm') {
    shadow('M58 110Q51 137 39 167L28 190L33 193Q45 166 57 131Z',.5,'#080e19');
    highlight('M52 129L39 163L31 189L34 190L45 165Z',.15,t.light);
    shadow('M61 122L55 155L48 191L51 196L58 164Z',.19);
    highlight('M63 124Q59 152 56 174L53 195L57 197L61 163Z',.7);
    shadow('M68 134L66 167L67 198L70 198L70 165Z',.17);
    shadow('M78 115Q79 140 87 162L94 175L98 173L91 154L83 130Z',.23);
    highlight('M80 124Q83 148 91 168L95 172L91 157L84 137Z',.5);
    shadow('M88 161L99 195L104 196L96 174Z',.5,'#080c16');
    highlight('M88 173L96 196L99 197L93 180Z',.17,t.light);
    s.push(stitch('M28 190L37 193M49 195L75 198M85 174Q93 180 99 173M83 197Q94 203 105 196',t.metal,.22),
      l('M52 187L56 190L59 187L62 190L65 187L68 190L71 187M51 191L55 194L58 191L61 194L64 191L67 194L70 191M88 184l2 1 1-2 2 1 1-2m-4 8 2 1 1-2 2 1 1-2',t.mid,.3),
      l('M80 111L82 129M84 113L88 133',t.metal,.23),
      ...[[62,106],[65,107.5],[68,108],[71,108],[74,107],[77,105.5]].map(([x,y])=>circle(x,y,.62,'none',t.metal,.23)),
      gem(57,117,1.6,t),gem(86,121,1.6,t),gem(62,193,1.9,t),
      silkPleats([[61,128,50,196,.75,-1],[64,136,59,198,.7,-.5],[67,132,67,198,.8,-1],[79,134,94,175,.7,.5],[90,162,102,196,.8,.5]],'#687086',t.white),
      l('M54 180L56 174M58 178L60 171M65 180L66 173M69 182L69 175',t.mid,.3));
  }
  return s.join('');
}

function finish(id,t,dress) {
  const clipped=(slot,markup,details)=>{
    const clip=`clothes-${id}-${slot}-finish-clip`;
    // Reuse the actual garment boundary so tapered shading never paints skin.
    const silhouette=markup.replace(/<defs>[\s\S]*?<\/defs>/g,'')
      .replace(/fill="[^"]*"/g,a=>a==='fill="none"'?a:'fill="#fff"')
      .replace(/stroke="[^"]*"/g,'stroke="none"');
    return markup+`<defs><clipPath id="${clip}">${silhouette}</clipPath></defs><g clip-path="url(#${clip})">${details}</g>`;
  };
  return {
    top:clipped('top',dress.top,torsoFinish(id,t)),
    bottom:sculptedSkirt(id,t,dress.bottom)??clipped('bottom',dress.bottom,skirtFinish(id,t)),
    // Footwear includes its own material planes and recessed openings. A
    // shared finishing mask would fill the pump's opening like a boot shaft.
    shoes:dress.shoes,
  };
}

const COSTUMES = {gpt,deepseek,claude,grok,qwen,gemini,glm};

/** Returns independent, full-stage SVG inner markup for the three clothing slots. */
export function clothes(id,t) {
  const costume=COSTUMES[id];
  if(!costume)throw new Error(`Unsupported fashion costume: ${id}`);
  return finish(id,t,costume(t));
}

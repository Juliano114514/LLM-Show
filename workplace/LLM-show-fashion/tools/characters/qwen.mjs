import {qwenHair} from './qwen-hair.mjs';
import {refineQwenAnatomy} from './qwen-anatomy.mjs';
// Independent Qwen fashion pass. Native-scale curves reference recovered SWF
// clothing/strand planes; the original face, purple eyes and pose anchors stay.
const P={ink:'#41466a',navy:'#303959',blue:'#596c9f',mid:'#778cc0',pale:'#c2cbe7',ivory:'#faf6ff',fold:'#d3d4e6',shade:'#aeb8d5',gold:'#b9a071',shine:'#eee0bd',hair:'#6d7eae',hairDark:'#394a79',hairLight:'#b0c0e7'};
const p=(d,fill,stroke='none',w=.28,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const l=(d,c,w=.21,extra='')=>p(d,'none',c,w,extra);
const g=(name,s,tf='')=>`<g data-component="qwen-pass-${name}"${tf?` transform="${tf}"`:''}>${s}</g>`;

export const refinement={
  id:'qwen',revision:'anatomy-curve-pass-3',
  sources:['1014731-402.swf','1014731-482.swf','1026879-482.swf','1000017-448.swf','1001072-442.swf','1017617-421.swf','1017839-421.swf','1012663-421.swf','1005959-415.swf','1023350-421.swf','1023351-421.swf'],
  changes:[
    'Removed the scalp cap and duplicate legacy side falls; separate swept indigo locks, open curls, short cheek wisp and preserved shoulder braid use local native SWF strand planes.',
    'Rebuilt blue underskirt, asymmetric ivory front drape, separate dark side panels and multiple turned blue/white hems with gravity-led closed fold planes.',
    'Placed local plum embroidery and narrow Chinese fretwork on cloth borders; kept large cloth faces quiet instead of all-over stripes.',
    'Refined white qipao compression folds, metallic frog closures, bent sleeves and glove joints without reversing the illustrated left fan/right bag pose.',
    'Added paper/silk fan facets, shallow floral print, purse darts, hat-crown turning planes and small metal edge reflections.',
    'Redrew rounded exposed shoulders, elbow-driven satin sleeves, opposed gloved fan fingers and relaxed hooked bag fingers as separate cubic curves; standing grips have their own placement.',
    'Softened collar turns and added sparse seam-local silk strokes; varied braided intersections, fringe root planes and cheek wisps using the original SWF brushwork.',
    'Authored the complete neck, clavicles, torso, arms, pelvis and legs independently for both variants; no original body drawing, source use, mask or archive skin underpainting remains in the body layer.'
  ]
};

function blossom(x,y,r=1.5,color=P.gold){
  return g('plum-blossom',Array.from({length:5},(_,i)=>g('plum-petal',p(`M0 0Q${-r*.85} ${-r*.52} ${-r*.37} ${-r}Q${r*.34} ${-r*1.25} ${r*.49} ${-r*.62}Q${r*.6} ${-r*.16} 0 0Z`,'none',color,.15),`rotate(${i*72})`)).join('')+`<circle r=".28" fill="${color}"/>`,`translate(${x} ${y})`);
}
function sprig(x,y,scale=1,color=P.gold){
  return g('embroidered-plum-sprig',l('M0 0Q-1.7-6.7 2-13.9M.1-3.7Q3.2-5.5 5-7.8M-.8-7.3Q-3.2-8.4-4.9-10.3M1-11Q3.9-11.3 5-12.7',color,.18)+blossom(1.9,-13.7,1.5,color)+blossom(5,-7.6,1.18,color)+blossom(-4.8,-10.2,1.1,color)+l('M1.1-5.3q2.5-.2 2.4-2.6Q1.5-7.7 1.1-5.3M-.8-5.7q-2.4-.4-2-2.6Q-.5-8-.8-5.7',color,.15),`translate(${x} ${y}) scale(${scale})`);
}
function fret(d){return l(d,'#5a5c7e',.65)+l(d,P.gold,.29)+l(d,P.shine,.12);}

function lowerHem(){
  // Individually curved turns, not a row of identical U blocks.
  const pts=[[27,195],[32,198],[38,201],[45,203],[52,204.5],[60,205],[68,205.4],[76,205],[84,204],[92,202.4],[99,200],[106,196.7]];
  let out='';
  for(let i=0;i<pts.length-1;i++){
    const [x,y]=pts[i],[nx,ny]=pts[i+1],m=(x+nx)/2,d=ny-y;
    out+=g('hem-fold-'+i,p(`M${x} ${y-2.6}Q${m-1} ${y-2} ${nx} ${ny-2.2}L${nx+.6} ${ny+2.2}Q${m} ${y+3.6+d*.5} ${x-.2} ${y+1.7}Z`,i%3===0?'#dbe0f1':'#f6f3fc','#aab2ce',.21)+p(`M${nx-1.4} ${ny-1.5}L${nx+.6} ${ny+2.2}Q${nx-1} ${ny+3} ${m+1} ${y+3+d*.6}L${m+.3} ${y+1.8+d*.5}Q${nx-1} ${ny+.5} ${nx-1.4} ${ny-1.5}Z`,'#bbc4df')+l(`M${x+.9} ${y-.4}Q${m-.8} ${y+.8+d*.5} ${nx-1.3} ${ny-.2}`,'#fffdfd',.3));
  }
  return out;
}
function skirt(){
  const defs=`<defs><linearGradient id="qwen-pass-inner-blue" x1="0" x2="1"><stop stop-color="#6d80b5"/><stop offset=".4" stop-color="#8d9ecb"/><stop offset=".8" stop-color="#7289be"/><stop offset="1" stop-color="#516a9c"/></linearGradient></defs>`;
  const ground=g('blue-under-dress',p('M58 96Q70 100 82 96Q89 107 89 125C94 148 100 174 109 193Q99 205 74 206Q43 209 25 195C33 174 38 150 47 131Q54 108 58 96Z','url(#qwen-pass-inner-blue)',P.ink,.38)+p('M65 101Q60 130 52 155L40 197L46 200Q54 181 57 160Q61 131 69 103Z','#b1bce0')+p('M77 102Q76 131 83 157L97 198L104 194Q91 163 86 143Q81 120 81 100Z','#506a9d')+p('M68 123Q66 151 66 176L65 202L71 203Q73 179 70 157L72 126Z','#a0afd5')+l('M43 197Q67 207 103 195','#e3ddeb',.3));
  const hem=g('layered-under-hem',p('M26 192Q46 200 66 200Q91 202 108 192L109 196Q91 209 66 208Q43 209 25 198Z','#6b7faf',P.ink,.28)+p('M28 194Q45 201 65 202Q91 205 106 194L107 196Q91 207 66 206Q44 207 27 196Z','#d2d9ef')+lowerHem());
  const white=g('asymmetric-ivory-front-drape',p('M60.5 99Q68 102 76.5 99Q71 123 67.8 143Q65 163 70.3 180Q72 187 76 191Q61 201 41 193L34.7 189Q45 172 49.6 150Q55.3 124 60.5 99Z',P.ivory,'#a7abc5',.32)+
    p('M60.9 104Q54 123 49.5 148Q45 170 39 187L43 190Q49 176 51 159Q52 138 60.9 110Z','#d2d3e6')+
    p('M65.2 107Q60.6 121 58.3 134Q56.6 144 54.4 151Q58.5 145 59.8 135Q61.4 124 67.2 110Z','#ece9f7')+
    p('M72 105Q66 131 65 145C63 166 66 182 72 191L68 194Q60 183 61 166Q63 138 70 112Z','#c2c6df')+
    p('M66 137Q62 161 63 177Q65 190 68 193L64 192Q61 183 61 166Q62 146 66 137Z','#fefcff')+
    p('M50 155Q44 174 40 187L44 189Q51 179 53 167L55 159Z','#e1deee')+
    p('M42 185Q50 190 58 191L66 190Q56 194 46 190Z','#efebf7')+
    p('M35.7 188.9Q49 197 61 195Q69 194.7 75.8 191.2L76 193Q61 201 46 195L34.7 190.4Z','#b9bdd5')+
    l('M36.1 188.7Q51 196.3 61 194.7Q69 194.7 75.3 191.1',P.gold,.24)+l('M37.8 189.2Q52 196.3 65.9 193.6','#fffdfd',.3));
  const left=g('dark-left-outer-robe',p('M58 97L67 100Q58 125 53 146Q46 174 36 198Q29 198 22 192Q31 174 37 152Q44 127 58 97Z',P.navy,'#343c60',.38)+p('M57 103Q45 127 40 152Q35 173 26 191L31 194Q41 176 43 158Q47 133 59 108Z','#465b8a')+p('M61 104Q52 129 48 152Q43 176 36 192L33 195Q44 170 45 151Q49 123 61 104Z','#253350')+l('M58 101Q44 133 39 154Q34 176 25 192M64 102Q55 126 52 145Q46 174 36 196',P.gold,.4)+l('M58.6 102Q45 133 40 155Q35 177 26 191',P.shine,.16));
  const right=g('dark-right-falling-robe',p('M79 98L84 98Q90 125 96 145Q103 172 113 191Q107 198 99 200Q86 172 81 151Q76 126 79 98Z',P.navy,'#343c60',.38)+p('M82 101Q85 128 91 149Q98 177 109 190L104 194Q92 174 88 153Q81 126 82 101Z','#4c618f')+p('M80 104Q80 129 85 152Q90 178 99 196L102 196Q89 170 87 150Q82 126 80 104Z','#202d4a')+l('M82.5 100Q88 130 94 149Q101 176 111 191M79.2 103Q76.8 129 82.5 151Q87 175 99.5 198',P.gold,.4)+l('M83.2 103Q88.7 130 94.6 149Q101.5 176 110.3 190.9',P.shine,.16));
  const blueFace=g('exposed-blue-under-skirt-fold',p('M78 126Q82 150 85 168L94 194L90 196Q80 176 78 154Z','#6e83b5')+p('M77 158Q82 174 85 187L88 196L86 197Q79 184 77 169Z','#a7b6d9','none',0,'opacity=".55"'));
  const trim=g('local-embroidered-borders',sprig(50,189,.94,'#c2ad83')+sprig(60,179,.66,'#c2ad83')+blossom(51,178,2,'#c0aa81')+sprig(83,190,.8,'#c2ac7c')+l('M79 177q2.6-3.5 5-.4q3.4-.5 4.2-3.4m-5 .9q-.9-2.1 1.2-3.5','#c2ac7c',.19)+fret('M77 195l2 .4 .8-3.5 2.1.5-.8 3.6 2.1.3 .7-3.7 2.1.4-.7 3.6')+sprig(95,181,.78,'#bba26f')+sprig(35,181,.6,'#c5ab78')+fret('M26.3 187l2.2 1 1.9-4.3 2.2 1-2.2 5 2.1 1 2.4-5.5 2.2 1-2.4 5.8')+fret('M100.8 188.7l2.2-.9-1.9-4.9 2.1-.9 2.4 5.9 2.1-1-1.8-4.4')+l('M26 192.7Q30 196 36.6 197.1M99.8 198.5Q107 196.3 112 191.7','#e0c89c',.22));
  return defs+ground+hem+blueFace+white+left+right+trim;
}

function bodiceAndSleeves(variant){
  const core=g('qipao-soft-pinch-folds',p('M61 64Q62 72 60 79L61 85L63 78Q64 72 63 66Z','#d5d9e9')+p('M76 61Q79 68 78 75L76 82L78 86L80 74Q80 67 76 61Z','#c4cbe0')+p('M64 83Q70 87 78 83L79 85Q72 89 64 85Z','#dee0ed')+l('M61.4 69Q63 76 61.6 80M77 66Q79.3 72 77.7 78','#fffdfd',.35)+l('M68.4 65Q70 64 71.5 65.2M68 72Q70 71.3 71.5 72.1M67.6 79Q70 78.4 71.4 79.1','#f2dcac',.18)+`<circle cx="71.3" cy="65.2" r=".55" fill="#b49a6d"/><circle cx="71.1" cy="72.1" r=".55" fill="#b49a6d"/><circle cx="70.8" cy="79.1" r=".55" fill="#b49a6d"/>`+l('M70.8 64.8l.3 .1M70.7 71.7l.3 .1M70.4 78.7l.3 .1','#fff3ce',.24));
  if(variant!=='standard')return core;
  return core+g('illustrated-bent-sleeve-finish',p('M47 76Q50 84 49 91Q47 98 40 101L41 103Q49 101 51 93Q52 84 47 76Z','#8998bd','none',0,'opacity=".31"')+p('M41 96Q45 95 48 92Q46 99 41 100L39 100Z','#203052')+p('M36 79Q37 85 42 89L40 90Q35 86 35 81Z','#a2b0d0','none',0,'opacity=".3"')+l('M39.8 99.7Q47.1 97.4 48.9 91.7','#b9c5df',.2)+l('M40.8 104Q45.7 103 49.2 100.1',P.gold,.2)+p('M89 77Q91 86 97 97L104 116L103 118Q94 101 91 94Q87 84 89 77Z','#8496bd','none',0,'opacity=".28"')+p('M94 98Q99 107 105 115L103 117Q97 109 94 102Z','#253350')+l('M91.6 88Q94.5 98.1 99.3 105.7M103 117.9L106 120.2','#c2cce5',.2)+l('M40.6 111Q43 109.8 45.4 107.4M98.8 112.5L102.2 119',P.shine,.16));
}
function accessories(variant){
  const fanPaint=g('fan-paper-and-silk-planes',p('M88.1 44.7Q95 41.9 101.2 44L95.7 58.5L93 65Z','#9db2dd','none',0,'opacity=".3"')+p('M99 43.1Q103 43.6 106 45L96 62.8L93.2 65.5Z','#526da7','none',0,'opacity=".17"')+l('M89 46.1Q99 41.9 109.8 48.8','#e9e0cc',.18)+l('M94.6 54.1Q98.8 49.4 104.4 50M98.7 51.2L98 48.1M102.3 50.1L104.2 47.9','#e6ddc9',.16)+blossom(98.1,48.1,1.05,'#e9e4d6')+blossom(104.2,47.9,.8,'#ddd7c9'),variant==='standard'?'translate(36 71) rotate(18) scale(-1.3 1) translate(-93 -66)':'');
  const purse=g('purse-cloth-darts',p('M53.7 136Q55.2 134.4 56.2 134.4L54.7 143.6L52.3 146Q53.7 139.6 53.7 136Z','#b8c0db','none',0,'opacity=".6"')+p('M65.1 135Q66.2 135.7 66.3 137L67.6 145.8L65.9 144.2Q65.7 138.5 65.1 135Z','#b0bad6','none',0,'opacity=".6"')+l('M54.7 136Q54.3 141.2 53.5 145.7M65.5 136.4L67.1 145.5','#fffcff',.27)+l('M53.5 146.8Q60.1 149 67.2 146.6',P.shine,.18)+p('M56.1 144.7q.9-.8 1.4-.1q.3.9-.6 1.2m7.3-1.6q-.9-.7-1.4.1q-.2.8.7 1.1','none','#989fbe',.14),variant==='standard'?'translate(43 8)':'');
  return fanPaint+purse;
}
function gloveFinish(){return g('glove-pinch-and-carry-facets',p('M38.2 71.7Q39.9 73.5 39.1 75.3L37.4 77.5L36.4 77.4Q38.4 74.9 38.2 71.7Z','#d4cee3')+l('M35.4 72.4L37.4 71.7M35.5 74.5L37.5 73.9','#fffaff',.23)+p('M105.2 123.7Q107.8 125.2 106.6 127.5L104.8 129L104.1 128.5Q106 126.8 105.2 123.7Z','#d5d0e5')+l('M103.4 124.7L105 124.3M104 126.5L105.8 125.9','#fffaff',.24));}

export async function refine({pieces,variant,repo}){
  const out={...pieces};
  const hair=await qwenHair(pieces['front-hair'],repo);
  out['back-hair']=hair.back;
  out['front-hair']=hair.front;
  out.bottom=skirt();
  out.top+=bodiceAndSleeves(variant);
  out.prop+=accessories(variant);
  out.headwear+=g('hat-crown-and-band-turn',p('M-7.4-1.1Q-5.1-5.1 1-6.5Q6.2-6.5 8.2-3.3Q2.2-4.5-.8-2.5L-5.1 .1Z','#7b8ab3','none',0,'opacity=".5"')+p('M-1 2Q3 .9 8.7 2L7.8 3.8Q3 2.8-.5 3.7Z','#d3d7e5')+l('M-.5 2.3Q4 1.3 8.2 2.2','#fffdfd',.24), 'translate(57 18) rotate(-26)');
  if(variant==='standard')out.fingers+=gloveFinish();
  return refineQwenAnatomy(out,variant);
}

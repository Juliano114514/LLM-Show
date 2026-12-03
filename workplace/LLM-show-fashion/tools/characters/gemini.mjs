import fs from 'node:fs/promises';
import path from 'node:path';
import {refineGeminiAnatomy} from './gemini-anatomy.mjs';
// Gemini's independent fashion pass. Curves stay in the fashion 140×226 stage.
// Material studies: SWF 1026879/482 curled locks; 1012663/421 gathered skirt;
// 1001072/442 ivory compression planes; 1017707/415 layered hard shoe surfaces.
export const refinement={
  id:'gemini',revision:'anatomy-curve-pass-3',
  sources:['1014731-402.swf','1014731-482.swf','1026879-482.swf','1001072-442.swf','1000017-448.swf','1000016-436.swf','1012663-421.swf','1017839-421.swf','1016674-421.swf','1017707-415.swf','1005959-415.swf','1023350-421.swf'],
  changes:[
    'Replaced both original front and back hair: shorter curled face locks, separate forehead clusters, slender open side curls, split tapered ends, native SWF fibre contours clipped within each hand-drawn tress; no original long front locks or scalp backing remains.',
    'Rebuilt the asymmetric short skirt, scalloped ivory lining, turned hanging panels, fine chain and faceted star jewellery as separate sewn components.',
    'Soft, compressed leg-warmer folds and restrained ribbed cuffs replace the rigid triangular armour-like surfaces; the supporting and lifted leg axes remain intact.',
    'Refined curved sleeve lining, bodice seams, relaxed finger-gun palm planes, shoe quarters and layered iridescent soles while retaining the illustrated cheek gesture and crossed-leg balance.',
    'Authored a wholly new neck, torso, shoulders, midriff, arms and legs for both poses, using the archive only for proportions and joint positions; no source body drawing remains. Supporting leg and crossed knee use continuous cubic contours and narrow warm skin rims, retaining the native face and gesture anchors.',
    'Articulated the cheek finger, thumb and curled pointing fingers, with separate standing hands; rebuilt the bell sleeves with curved facing thickness and short SWF-like compression planes.',
    'Divided forehead locks with fine directional fibres, interrupted their broad gloss, and added localized knit ribs and sewn skirt creases.'
  ]
};
const C={ink:'#4b426e',dark:'#302e53',navy:'#45446d',mid:'#7e75b6',lilac:'#bca5df',pink:'#dfa9eb',blue:'#829cdd',gold:'#c9b187',white:'#fff8ff',ivory:'#f7f0fc',fold:'#cec1e0'};
const p=(d,f,s='none',w=.3,extra='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const l=(d,c,w=.2,extra='')=>p(d,'none',c,w,extra);
const g=(n,s,tf='')=>`<g data-component="gemini-pass-${n}"${tf?` transform="${tf}"`:''}>${s}</g>`;
const ellipse=(x,y,rx,ry,c,stroke='none',w=.2)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`;
const clip=(id,d,s)=>`<defs><clipPath id="${id}">${p(d,'#fff')}</clipPath></defs><g clip-path="url(#${id})">${s}</g>`;
function star(x,y,r=2.4){
  const d=`M${x} ${y-r}Q${x+.5} ${y-.5} ${x+r*.7} ${y}Q${x+.5} ${y+.5} ${x} ${y+r}Q${x-.5} ${y+.5} ${x-r*.7} ${y}Q${x-.5} ${y-.5} ${x} ${y-r}Z`;
  return p(d,'#a39bdc',C.gold,.27)+p(`M${x} ${y-r+.45}L${x} ${y}L${x+r*.49} ${y}Z`,'#f8e5fa')+p(`M${x} ${y}L${x} ${y+r-.4}L${x-r*.49} ${y}Z`,'#94cbdc')+l(`M${x-r*.42} ${y}H${x}V${y-r+.65}`,'#fff8e3',.18);
}
async function nativeHairGrain(repo,prefix){
  let source=await fs.readFile(path.join(repo,'../qq-show-fashion/fashion/extracted/1014731-482.swf/frames/1.svg'),'utf8');
  source=source.replace(/^[\s\S]*?<svg\b[^>]*>/,'').replace(/<\/svg>\s*$/,'');let index=0;
  // Native filled, tapered hair fibres only. No SWF scalp or base plane survives.
  source=source.replace(/<path\b[^>]*\/>/g,v=>{
    const i=index++,m=v.match(/\bd="([^"]+)"/);if(i>7||!m)return '';
    const strands=m[1].split(/(?=M)/).filter(d=>{
      const n=(d.match(/-?\d*\.?\d+/g)||[]).map(Number);if(n.length<6)return false;
      const x=n.filter((_,j)=>j%2===0),y=n.filter((_,j)=>j%2===1);
      const w=Math.max(...x)-Math.min(...x),h=Math.max(...y)-Math.min(...y);
      return w<5.5&&h<26&&(h>w*1.5||w<1.6);
    }).join(' ');return strands?v.replace(m[1],strands):'';
  }).replace(/#[0-9a-f]{6}/gi,c=>{
    const n=[1,3,5].map(k=>parseInt(c.slice(k,k+2),16)),v=(n[0]*.2126+n[1]*.7152+n[2]*.0722)/255;
    const a=[43,49,103],b=[192,162,221];return '#'+a.map((x,i)=>Math.round(x+(b[i]-x)*v).toString(16).padStart(2,'0')).join('');
  });
  for(const id of new Set([...source.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])))source=source.replaceAll(`id="${id}"`,`id="${prefix}-${id}"`).replaceAll(`url(#${id})`,`url(#${prefix}-${id})`).replaceAll(`href="#${id}"`,`href="#${prefix}-${id}"`);
  return `<defs><g id="${prefix}-fibres">${source}</g></defs>`;
}
const hairDefs=prefix=>`<defs><linearGradient id="${prefix}-colour" gradientUnits="userSpaceOnUse" x1="52" y1="23" x2="87" y2="146"><stop stop-color="#667fc9"/><stop offset=".3" stop-color="#8d8cda"/><stop offset=".67" stop-color="#b58bdc"/><stop offset="1" stop-color="#dca8e9"/></linearGradient></defs>`;
function hairLock(prefix,name,d,shade,light,detail,transforms=[]){
  const surface=p(d,`url(#${prefix}-colour)`,'#514b81',.23)
    +p(shade,'#6564ae','none',0,'opacity=".36"')+p(light,'#d9b8f0','none',0,'opacity=".31"');
  const grain=transforms.map(tf=>`<use xlink:href="#${prefix}-fibres" transform="${tf}"/>`).join('');
  const fibres=detail?[-.75,-.36,.44,.83].map((dx,i)=>`<g transform="translate(${dx} ${i%2?.08:-.12})" opacity="${i%2?.28:.2}">${detail}</g>`).join(''):'';
  return g('hair-'+name,surface+clip(`${prefix}-${name}-detail`,d,`<g opacity=".43">${grain}</g>${fibres}${detail||''}`));
}
async function hair(repo){
  const k='gemini-pass-back-hair';let s=hairDefs(k)+await nativeHairGrain(repo,k);
  // Side-root masses remain narrow and never cross the open neck/shoulder space.
  const locks=[
    ['left-wave','M55 31C44 38 47 55 39 67C33 77 37 85 29 92C22 98 23 107 30 111C23 110 20 102 25 95C31 88 30 79 35 70C42 59 42 40 51 33Z','M49 38C43 47 45 60 39 70C35 77 37 88 30 94Q23 100 28 107C20 102 28 93 29 88C30 76 37 68 39 58Q42 43 49 38Z','M51 38C45 51 47 62 41 73Q38 80 39 85C44 76 42 73 46 66Q50 52 53 39Z','M48 42C43 54 45 63 39 73Q34 82 34 87M46 48Q43 57 44 62M36 75Q31 86 29 90',[ 'translate(-19 20)' ]],
    ['right-wave','M82 31C94 38 89 55 97 66C105 77 99 90 109 98C117 105 115 115 109 119Q115 111 106 105C97 99 99 87 93 78C87 68 88 58 86 49Q86 38 78 34Z','M87 39C92 48 89 59 94 68C102 79 97 92 105 100Q115 107 111 114C117 104 106 101 105 93C104 83 105 78 99 68Q93 59 93 49Z','M84 40Q89 51 88 59C88 70 95 76 96 83Q95 72 92 66C88 57 92 47 87 42Z','M88 46Q91 58 94 64M94 70Q101 81 100 89M101 94Q102 101 108 105',[ 'translate(23 20)' ]],
    ['left-swept-loop','M43 65C36 74 42 84 32 94C22 103 28 113 18 122C11 128 11 135 17 138C10 137 9 130 14 124C22 114 19 105 28 97C38 88 32 78 38 68Z','M38 73Q35 81 35 86C33 97 25 99 25 106Q25 119 17 125C11 131 14 135 16 137C10 134 16 125 20 121C26 113 22 107 27 101Q38 90 38 73Z','M41 75C40 85 42 88 35 96Q27 104 29 110C33 102 36 102 39 98Q45 90 41 75Z','M39 77Q37 85 37 89M33 96C27 102 26 107 26 112M25 114Q22 122 17 126',[ 'translate(-28 62)' ]],
    ['right-swept-loop','M96 64C106 68 104 78 114 82C124 86 120 98 125 105Q132 112 125 118C130 111 120 108 119 102C116 95 120 91 111 88C102 85 101 77 95 72Z','M102 73Q106 82 114 85C122 88 119 96 121 101Q125 108 127 110C122 107 117 102 118 97Q120 88 111 88C106 85 103 79 102 73Z','M107 82Q110 84 115 85C123 89 118 96 122 101Q117 97 117 93C120 88 112 87 107 82Z','M103 77Q106 84 113 86M115 90Q119 92 118 96M122 105Q127 111 125 114',[ 'translate(30 53)' ]],
    ['left-inner-wave','M55 49C50 62 53 71 49 82C45 94 50 105 43 115Q39 121 36 118C42 119 43 110 44 102C43 94 47 86 47 78Q46 61 52 51Z','M52 57Q48 68 50 76C50 89 45 93 46 102Q47 113 39 119C46 116 48 109 47 103Q46 95 50 84C54 71 50 65 54 57Z','M54 59C51 69 54 76 51 84Q48 92 48 100Q52 91 53 86C56 77 53 69 56 59Z','M52 65Q51 73 52 79M49 85Q46 96 47 105',[ 'translate(-18 38)' ]],
    ['right-inner-wave','M82 48C88 59 83 73 88 84C94 97 87 110 96 119Q101 123 103 119C103 126 96 126 92 121C86 113 89 105 86 97C80 85 85 76 81 65L78 51Z','M84 58C87 70 82 78 87 88Q91 100 89 107C88 116 95 125 100 123Q94 122 92 116Q90 112 91 103C92 95 86 86 86 80Z','M82 60Q85 70 83 80C83 89 89 95 89 102Q88 92 87 87C84 79 88 70 85 62Z','M84 66Q86 74 84 82M88 91Q92 100 90 107M92 116Q95 123 99 123',[ 'translate(14 43)' ]],
    ['left-open-end','M32 101C29 109 30 119 23 126C18 131 21 137 27 136Q22 143 17 138C13 134 16 128 21 123C25 117 23 110 28 103Z','M27 110Q25 118 26 120C24 129 17 131 20 136Q16 133 19 128C25 123 23 115 27 110Z','M30 110Q29 122 25 127C21 132 24 135 26 135Q23 133 28 127C32 121 29 116 32 112Z','M28 114Q29 122 24 127M20 133Q20 136 23 137',[ 'translate(-34 72)' ]],
    ['right-open-end','M110 99C122 99 127 109 120 117C117 123 123 128 128 125C125 132 117 131 114 125C110 119 117 113 113 108Q111 105 107 105Z','M116 105Q124 110 118 118C115 125 123 130 126 127Q119 133 115 126C111 119 121 114 116 105Z','M115 106C119 111 113 116 114 122Q116 126 118 126Q113 123 117 115C121 111 116 108 115 106Z','M117 108Q121 112 117 117M116 121Q115 126 121 128',[ 'translate(33 69)' ]],
    ['left-low-curl','M24 123C18 132 23 140 30 138Q29 143 24 145C16 149 11 143 14 137C9 143 15 149 21 147Q31 146 34 138C36 131 28 130 28 124Q29 127 32 130C37 135 34 141 30 142C32 135 23 136 24 123Z','M17 141Q18 147 25 143C28 142 30 140 31 137Q27 141 25 142C21 145 18 144 17 141Z','M24 127Q23 133 28 135Q31 137 29 140C35 136 26 133 24 127Z','M22 145Q29 144 32 139M25 130Q26 134 29 135',[]],
    ['right-low-curl','M110 121C119 125 114 136 124 136Q128 136 128 132C132 139 125 143 119 140C113 138 112 133 112 129Z','M114 127Q114 138 124 140Q116 141 113 135Q111 131 114 127Z','M117 129Q117 136 125 137Q119 137 117 134Z','M116 131Q116 139 125 139',[]],
    ['right-last-tip','M105 128C110 135 103 142 111 146Q116 149 121 143C119 151 111 152 107 146C103 141 105 135 103 132Z','M108 136Q106 143 112 148Q107 146 106 142Z','M110 140Q109 146 115 147Q111 147 110 144Z','M108 142Q110 149 115 148',[]]
  ];
  for(const [name,d,shadow,light,flow,tf] of locks)s+=hairLock(k,name,d,shadow,light,l(flow,'#7166ad',.16)+l(flow,'#e3b8ed',.09,'transform="translate(.36 -.1)"'),tf);
  // Fine free ends follow the silhouette, with air between them and the main locks.
  s+=g('airy-split-curl-ends',l('M36 89C25 93 23 100 27 103M22 111C13 111 12 103 16 101M20 123C9 125 8 136 12 139M28 141Q24 151 17 150M39 108C32 109 30 114 32 119M112 91C125 88 130 94 127 98M121 117Q132 120 130 126M121 139Q128 146 123 150M99 116Q100 124 105 125','#7164ab',.2));
  const coil=(x,y,flip)=>g('small-separated-side-coil',p(`M${x} ${y-4}C${x+flip*7} ${y-6} ${x+flip*9} ${y+3} ${x+flip*3} ${y+6}Q${x-flip*2} ${y+8} ${x-flip*3} ${y+2}C${x-flip*3} ${y-1} ${x+flip} ${y-3} ${x+flip*3} ${y-1}Q${x+flip*6} ${y+2} ${x+flip*2} ${y+3}Q${x+flip*5} ${y+3} ${x+flip*5} ${y}Q${x+flip*4} ${y-4} ${x} ${y-4}Z`,`url(#${k}-colour)`,'#514b81',.25)+l(`M${x+flip} ${y-3}C${x+flip*7} ${y-4} ${x+flip*8} ${y+3} ${x+flip*2} ${y+5}M${x-flip*2} ${y+1}Q${x-flip*1.7} ${y+5} ${x+flip} ${y+5}`,'#b9b0ec',.19));
  return s+coil(52,35,-1)+coil(86,31,1);
}
async function frontHair(repo){
  const k='gemini-pass-front-hair';let s=hairDefs(k)+await nativeHairGrain(repo,k);
  // Every forehead/temple lock owns its outline: no scalp ellipse or long original side-lock remains.
  const locks=[
    ['left-temple','M65 22C55 21 51 30 52 40Q50 49 56 54L60 55Q55 50 56 43C54 33 59 26 66 24Z','M59 25C53 31 55 38 54 43Q53 49 57 52C51 49 51 41 52 35Q53 28 59 25Z','M58 29Q55 34 56 41L57 43Q56 33 61 27Z','M55 31Q52 41 55 48',[]],
    ['left-fringe','M66 21C59 23 55 31 58 38Q60 42 64 43C60 37 60 29 68 24Z','M63 25Q58 29 59 35L61 39Q58 31 65 26Z','M62 26Q58 34 62 39L64 40C61 34 63 28 67 25Z','M62 27Q60 33 62 37',[]],
    ['centre-fringe','M68 21C64 24 62 29 64 34Q66 39 70 40Q68 35 69 31C71 35 74 37 78 38C75 33 74 24 68 21Z','M67 25Q64 29 66 33L68 37C66 31 69 29 69 26Z','M69 24Q67 27 68 31Q70 35 74 36Q70 30 71 28Z','M68 24Q65 29 68 35M71 29Q73 35 76 37',[]],
    ['right-swept-fringe','M68 21C76 21 84 25 86 35C87 41 84 45 89 49Q83 47 80 40C76 34 74 27 68 24Z','M75 25Q81 28 82 34C84 39 82 43 86 46Q80 42 80 38C77 32 77 28 75 25Z','M72 23C77 23 82 29 83 33Q80 29 78 28Q75 25 72 24Z','M75 26Q80 31 81 38M79 28Q84 34 83 41',[ 'translate(0 -1)' ]],
    ['right-temple-tip','M83 36C89 41 87 49 91 52Q87 52 85 49Q86 54 90 55Q85 57 82 51C80 46 85 43 83 36Z','M85 42Q83 49 86 52L88 54Q82 52 84 46Z','M85 43Q86 48 89 51L87 48Z','M84 45Q83 50 86 53',[]],
    ['short-left-face-lock','M56 45C52 51 56 60 54 67C52 73 49 75 46 74Q51 79 56 75C61 71 57 60 59 53L61 48Z','M55 52Q54 59 56 65Q57 72 52 76C59 73 58 67 57 64Q55 58 58 52Z','M57 54Q55 60 57 65C60 72 55 75 52 76Q60 74 58 66Q56 61 59 54Z','M56 57Q55 62 57 66M56 71Q54 75 51 76',[ 'translate(-18 22)' ]],
    ['short-right-face-lock','M83 45C87 52 81 63 84 72C87 80 90 84 86 89Q84 92 80 89C85 96 91 90 90 84C90 78 85 71 86 65C90 57 89 49 86 45Z','M85 53Q84 62 84 67C83 76 89 79 89 85Q89 91 84 91Q92 89 88 79C84 71 87 61 85 53Z','M86 57Q83 67 85 73Q89 82 88 86C91 80 86 75 87 67L88 58Z','M85 60Q83 69 86 75M88 81Q91 89 84 91',[ 'translate(15 34)' ]]
  ];
  for(const [name,d,shade,light,flow,tf] of locks)s+=hairLock(k,name,d,shade,light,l(flow,'#6268ac',.15)+l(flow,'#d6c4f1',.09,'transform="translate(.28 0)"'),tf.length?tf:['translate(0 0)']);
  s+=g('crown-root-fine-gloss',l('M63 24Q58 26 56 31M66 24Q62 27 62 30M70 23Q75 24 78 28M72 23Q76 23 80 28M81 33Q84 38 84 42','#b2b3ec',.16)+p('M67 21C62 17 66 14 69 15Q67 15 66 18Q66 20 69 21Z','#a9a4e3','#62588f',.18));
  s+=g('separated-fringe-directional-fibres',
    l('M64.7 22.9C58.2 25.2 55.8 31.5 56.1 36.8M63.2 24.4C58.8 27.5 57.1 33.2 58.3 37.7M65.8 24.1C62.2 27.6 61.3 31.7 62.7 36M67.9 23.7C65.8 26.2 65.1 29.4 66.7 32.2M69.2 24.3C68.3 27 69.3 30.4 71 32.8M72.3 24.2C75.4 26.1 76.9 29.3 78 32.7M75.6 25.9C79.2 29.6 79.4 33.8 81.4 37.9M82.7 39.2C84.2 42.2 84.2 45.2 86.6 47','#514d8a',.1)+
    l('M63.9 24.8C59.9 28.1 58.7 31.9 59.3 35.7M68.4 24.4C66.8 27.2 67 29.5 68 32M73.2 25.1C76.6 28.2 77.5 31.6 78.7 34.1M55.5 36.8C55.5 42.3 54.2 47.5 57 50M85.3 45.1Q84.5 49.1 87.3 52.5','#c5b9f1',.11));
  return s;
}

function frill(points,depth=3.2){
  let s='';for(let i=0;i<points.length-1;i++){
    const [x,y]=points[i],[xx,yy]=points[i+1],w=xx-x,d=depth+(i%3)*.35;
    s+=p(`M${x} ${y}Q${x+w*.45} ${y-.6} ${xx} ${yy}L${xx+.15} ${yy+d*.55}Q${x+w*.6} ${y+d+1} ${x-.4} ${y+d*.75}Z`,i%3===0?'#eee4f4':C.ivory,'#9c8ba9',.18)
      +p(`M${x+.2} ${y+.4}Q${x+w*.05} ${y+d*.65} ${x+w*.22} ${y+d*.83}L${x-.3} ${y+d*.62}Z`,'#c9b7d6')
      +p(`M${x+w*.52} ${y+.6}L${x+w*.62} ${y+d*.62}Q${x+w*.9} ${yy+d*.67} ${xx-.1} ${yy+d*.3}L${xx-.45} ${yy+.2}Z`,'#fffaff');
  }return g('ivory-petticoat-folds',s);
}
function skirt(){
  let s=g('short-skirt-lining',p('M58 100Q70 105 81 100Q86 106 86 114L89 123Q84 129 77 130L71 128L65 131Q54 129 47 123L51 111Z','#efe3f3',C.ink,.28));
  s+=frill([[47.5,121.9],[51.4,124],[55,125.4],[59,125.8],[63,127.2],[67,126.8],[71,128],[75,127.6],[79,127.4],[83,125.5],[87.6,122.8]],3.0);
  s+=g('separate-pleated-outer-skirt',p('M59 99Q69 102 81 99Q85 105 85 113L87 121Q80 126 74 127L68 124L62 128L53 125L49 121Q54 108 59 99Z',C.navy,C.ink,.35)
    +p('M58.2 103L62.7 103Q59 114 56 123L51.1 121.9Q54.8 114 58.2 103Z','#343453')
    +p('M65.7 104L70 104Q70 112 67.5 121.4L63.3 125.8L61.2 124.3Q65.5 113.4 65.7 104Z','#6d6c9b')
    +p('M76.5 103L80.5 102.2Q84.7 110.2 84.6 119.7L80.4 123.1Q80.6 112.1 76.5 103Z','#33334e')
    +p('M71 105L73 105Q75.5 113 76 123.9L73.8 125.2L70 122.9Q72.7 112 71 105Z','#7776ab')
    +l('M57.1 105.2Q55.7 114 51.8 121M65 106.5L62 122.6M77.7 104.8Q81.7 115.7 81.4 122.8','#9d96bf',.18)
    +l('M50.1 120.6L61.9 126.2L68.1 122.3L74 125.5Q80.8 124.1 85.7 120.6',C.gold,.25));
  s+=g('left-turned-hanging-panel',p('M53 108L59 113Q53 127 48.5 144L41 149L37.6 143Q43 126 49 113Z','#49466f',C.ink,.31)
    +p('M50.7 116.5Q44 133.6 40.1 142.4L41.6 146L46.5 142.8Q48.1 130.7 54.3 118.6Z','#7770a5')
    +p('M48.7 126Q44.4 139.4 42.1 143.4L43.8 144.1Q46.6 136.3 49.9 130.2Z','#aaa0cc')
    +l('M50.5 115.1Q42.8 133.8 39.2 142.4L41.7 146.9L47.3 143.1',C.gold,.28)
    +l('M51.5 116.5Q44.2 134.7 41.5 142.3L42.4 144.8',C.ivory,.15));
  s+=g('right-lined-hanging-panel',p('M79 109L84.5 112L94 152L87 160L82 156Q80.4 136 75.9 123Z','#4b456e',C.ink,.31)
    +p('M82 118Q88 135 91.3 151.7L87.6 156.1L85 153.4Q82.4 137.4 79.3 125Z','#8c7eb7')
    +p('M83 128Q87 139.8 88.3 151.2L86.7 153.5Q85.2 139.2 83 128Z','#c4b0d9')
    +l('M83.2 114.4L92.1 151.6L87.4 157.8L83.9 154.8',C.gold,.28)
    +l('M84.3 118.5Q89 134.8 91 149.9',C.ivory,.15));
  s+=g('hip-chain-and-facets',l('M58 102.2Q64 109.4 77.5 106.9',C.gold,.32)+l('M57.4 104.4Q63.3 113.7 78.9 109.1','#87735d',.23)
    +Array.from({length:9},(_,i)=>{const x=59.3+i*2.1,y=107.6+Math.sin(i/8*Math.PI)*2.8;return `<g transform="rotate(${25-i*5} ${x} ${y})">${ellipse(x,y,.66,.43,'none',i%2?'#ead7b3':'#b49872',.2)}</g>`;}).join('')
    +star(57,106.7,2.4)+star(81.1,111,2.8)+star(41.8,147,2.4)+star(88.8,157,2.5)
    +l('M41.8 149.5L40.8 156.2M88.9 159.6L90.4 168',C.gold,.23)
    +p('M40.8 156.2l1.2 2-1.2 2-1.2-2Z','#c4c0e6',C.gold,.23)+p('M90.4 168l1.3 2-1.3 2-1.3-2Z','#ae9bd7',C.gold,.23));
  return s;
}
function warmer(name,d,folds,ribs,stars){
  return g(name,p(d,C.ivory,'#897a9c',.3)+folds.map(([s,h])=>p(s,C.fold)+p(h,'#fffaff')).join('')
    +ribs.map(d=>l(d,'#c0b2cf',.16)).join('')+stars.map(([x,y,r])=>star(x,y,r)).join(''));
}
function warmers(variant){
  if(variant==='standard')return warmer('weight-bearing-knit-warmer','M51.1 180.5Q57 178.9 63.1 181.3L62.6 187.9Q64.8 192 61.4 198.6L61 203.7L63 208.7Q58.2 212.2 50.8 209.7L49.2 204.3Q51.7 199 49.5 194.2L50.5 188.9Z',[
    ['M51 185Q55.8 188.7 62.2 186.3L61.1 190.2Q55.3 189 51.9 191.4L50.2 194Q49.8 189 51 185Z','M53.5 184.2Q58 186.2 61.8 184.3L61.5 185.8Q57.7 188 53 186.2Z'],
    ['M50.7 194Q55.7 197.6 61.6 194.3Q61.1 197.2 57.8 198.2L52.6 197.6L51.3 201.3L49.9 202Q51 198.7 50.7 194Z','M52.1 192.6Q56.5 194.6 61.8 192.5L60.8 194Q56.1 196.1 52 194.3Z'],
    ['M50.6 203.7Q55 206.4 60.9 202.6L61.3 204.9Q55.6 209.4 50.3 207.3Z','M52 202.7Q56.3 203.9 60.1 200.9L59.8 202.4Q55.5 205.5 52 204.3Z']
  ],['M53 181.1L52.7 184.2M55.3 180.9L55 184.8M57.5 181L57.5 185M60 181.2L60.1 184.6','M52.5 207L53 209M55 207.5L55.3 210M58 207L58.2 209.7'],[[52.2,184.9,1.8]])+
    warmer('lifted-knit-warmer','M77.6 177.1Q82 174.3 87 175.6L89.2 181.1Q92.4 185.2 91.6 191.7L95.3 196.1Q94.6 200.9 89.7 203.3L82 200.5L80.3 193.3Q80.4 189 77.1 184.2L76.4 181Z',[
      ['M78.4 180.2Q83.5 181.8 87.7 178L89 180.7Q85 184.6 79.4 183.8Z','M78.6 178.8Q83.9 180.1 86.9 177.3L87.2 178.3Q83.7 181.3 79.1 179.8Z'],
      ['M80.6 186.2Q85.1 189.5 90.2 184.9L90.8 188.2Q86.5 192.7 82.2 190.1L81 192.8Q82.1 189.2 80.6 186.2Z','M81.8 184.9Q86 187.5 89.4 183.8L90 185.1Q86.5 189.5 82.4 186.6Z'],
      ['M82.1 193.7Q86.9 198.9 91.4 193.4L93.2 196Q89.4 201.2 84.1 198.2Z','M83.3 192.4Q87.3 196.3 90.1 191.4L90.9 192.4Q87.8 198 83.5 194.1Z']
    ],['M78.5 177.7L79.8 180.7M80.7 176.8L82.1 179.9M83 176.4L84.2 179M85.2 176.2L86.3 178.2','M84.4 198.8L85.2 201M86.6 199.8L87.4 202M89 199.5L90 201.8'],[[85.4,179.3,1.8]]);
  return warmer('standing-left-knit-warmer','M37.3 172.3Q43.2 172.7 48 176L42.6 184Q39.9 188.8 39 195.4L36.1 204.5L23.2 203.6L27.1 195.8Q28 190.3 29.2 183.2Z',[
    ['M31 182.9Q36.2 187 43.5 182.2L41.4 185.4Q35.8 189.2 30.3 186.6Z','M33.4 181.8Q38.4 185 44.5 180.5L43.3 182.1Q38.3 186.1 33 183.3Z'],
    ['M28.3 192.7Q33.8 196.1 39.9 191.5L38.8 195.3Q32.8 198.9 27.7 196.2Z','M29.7 191.3Q34.2 194.6 40.4 189.8L39.8 191.4Q34 195.3 29.5 193Z'],
    ['M25 199.4Q30.5 202.3 37.8 198.7L36.4 202.5Q29.9 205.3 24 202.3Z','M27.4 198.1Q31.7 199.5 37.7 196.9L37.2 198.4Q31.3 201.5 26.9 199.8Z']
  ],['M38.5 173.3L37.1 177M40.9 173.9L39.6 177.9M43.3 174.8L41.8 178.9M45.4 175.6L43.7 179.4'],[[39.6,178.5,1.9]])+
    warmer('standing-right-knit-warmer','M74.6 180Q79.4 178.9 84.4 181.2L84.6 187.5Q86.2 191.9 82.8 201.4L87.1 208.5Q81.8 212.4 75 211.4L74.2 203Q72.4 196 73.4 190Z',[
      ['M75.1 186.6Q79.1 189.5 84.5 185.9L84.5 189Q79.3 192.7 74 189.1Z','M76.2 184.9Q80.1 187.1 83.7 184.4L84 185.6Q80.3 188.8 76 186.6Z'],
      ['M74.2 195.7Q78 198.5 83.6 194L82.8 197.5Q77.9 201.4 74.9 198.9Z','M75.7 193.6Q79.2 195.9 83.7 192.6L83.4 194Q79.5 197.3 75.3 195Z'],
      ['M75.8 204Q79.4 207.3 84.8 204.9L86.2 208Q81.6 211 75.6 208.2Z','M76.5 202.3Q80.1 204.7 83.3 202.7L84.2 204.2Q80.5 206.4 76.1 204Z']
    ],['M76 180.9L75.9 184.2M78.5 180.5L78.5 184.7M81 180.9L81.3 184.5M83.1 181.5L83.4 184.1'],[[80.7,184.5,1.9]]);
}
function shoePolish(variant){
  const left=g('near-shoe-faceted-reflections',p('M24.3 215.9Q29.6 219.5 35.3 216.1L35.2 217.3Q30.8 220.5 24.1 217Z','#d3bbee')+l('M24.6 218.3Q29.2 220.2 34.6 218.1','#a7d4f2',.24)+p('M25.6 211.6Q29.3 210.6 33.6 212.3L32.4 213.2Q29.1 212.4 25.1 213.1Z','#c3a8e4','none',0,'opacity=".6"')+l('M25.1 214Q29.4 216.2 34 214.1','#ece4ff',.22)+p('M33.1 207.7l1.3.1-.1 1.1-1.2-.1Z','#fff1cd','#87745e',.16));
  const right=g('far-shoe-faceted-reflections',p('M76.4 215.3Q85 221 93.3 217.5L93.3 218.5Q85.9 222.5 76.3 216.5Z','#b9d0ee')+l('M79 218.7Q85.8 222 92.4 219.3','#e7c2f2',.22)+p('M83.8 212.7Q89.7 213.5 92.1 215L91.2 215.7Q87.5 214.7 84.8 214.4Z','#b9a4df','none',0,'opacity=".6"')+l('M82.8 215.1Q88.9 217.7 92 215.9','#ece4ff',.22));
  return variant==='standard'?g('near-shoe-position',left,'translate(28 -1)')+g('lifted-shoe-position',right,'translate(7 -16) rotate(-13 82 210)'):left+right;
}
function tailStones(variant){
  const markup=p('M104.4 171.6Q108.9 179.5 102.7 185.4Q106.3 179.7 103.5 173.3Z','#d9c5f1','none',0,'opacity=".8"')
    +l('M107.5 172.2Q109.2 177.2 106.9 180.5M106.8 180.7Q105 185.2 100.7 187.2','#f6dbf5',.17)
    +star(106.7,177.8,1.9)+l('M107.4 179.7Q106.2 181.1 106.5 182.4',C.gold,.18)
    +ellipse(106.5,182.9,.45,.65,'#dad7ef',C.gold,.17);
  return g('tail-fur-reflections-and-star-stone',markup,variant==='standard'?'translate(140 0) scale(-1 1)':'');
}
export async function refine({pieces,variant,repo}){
  const out={...pieces};
  out['back-hair']=await hair(repo);
  const headTransform=pieces['front-hair'].match(/^<g transform="(rotate\([^" ]+ [^" ]+ [^" ]+\))"/);
  out['front-hair']=g('complete-replacement-front-hair',await frontHair(repo),headTransform?.[1]||'');
  out.bottom=skirt()+warmers(variant);
  out.top+=g('fitted-corset-and-sleeve-stitching',p('M63.4 69.1Q67.3 73.6 70.1 74.5L68.6 79.7Q64.4 78.1 61.2 74.7Z','#242341','none',0,'opacity=".32"')+p('M77.8 70.9Q75.8 75 75.7 79.9L73.6 82.8L75.3 73.9Z','#b7a3d3','none',0,'opacity=".24"')+l('M61 66.8Q64.1 69.1 66.3 69.6M74.4 69.9Q77 68.4 78.7 66.6',C.ivory,.22)+l('M62.1 83.7L66.6 87.2L71.1 86M73.5 86.7L78.9 83.2',C.gold,.19)+l('M64.4 71.4L66.5 73.3M76.7 72L75.4 74.6','#e6d7bd',.15));
  out.back+=tailStones(variant);
  out.shoes+=shoePolish(variant);
  return refineGeminiAnatomy(out,variant);
}

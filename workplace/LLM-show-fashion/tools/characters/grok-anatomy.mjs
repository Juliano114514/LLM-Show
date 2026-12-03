import {authoredBody} from '../fashion-authored-body.mjs';
// Grok-only articulated surfaces. Curves are authored at the 140 × 226
// fashion stage, with skin/rim language studied from 1000017-448 and
// 1023350-421; cloth turns follow 1001072-442's unequal closed planes.
const p=(d,f,s='none',w=.3,extra='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const l=(d,c,w=.18)=>p(d,'none',c,w);
const g=(n,s,tf='')=>`<g data-component="grok-curve-${n}"${tf?` transform="${tf}"`:''}>${s}</g>`;
const skin='url(#grok-curve-skin)',rim='#e9a27f',crease='#cd967b';
const defs='<defs><linearGradient id="grok-curve-skin" x1="0" y1=".1" x2="1" y2=".7"><stop stop-color="#ffc5a3"/><stop offset=".32" stop-color="#ffedd6"/><stop offset=".72" stop-color="#ffe9d0"/><stop offset="1" stop-color="#ffc8aa"/></linearGradient></defs>';

function replace(markup,name,replacement){
  const at=markup.indexOf(`data-component="${name}"`);
  if(at<0)throw new Error(`Grok missing component: ${name}`);
  const start=markup.lastIndexOf('<g',at);let depth=0;
  for(const m of markup.slice(start).matchAll(/<\/?g\b[^>]*>/g)){
    depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;
    if(!depth)return markup.slice(0,start)+replacement+markup.slice(start+m.index+m[0].length);
  }
  throw new Error(`Grok unbalanced component: ${name}`);
}

function shoulders(){return g('rounded-shoulder-caps',
  p('M57.8 57.2C53.2 57.8 50.8 60.3 49.5 64.9C48.6 68.1 47.5 72.1 46.8 75.1C48 77.6 50.3 78.8 52.4 78.4C54 73.9 55.9 68.7 59.5 63.5L61.1 60.5Z',skin,rim,.31)+
  p('M79 58.5C82.7 58.6 85.3 60.5 86.7 64C88.4 68 90.1 73 91.7 76.8C90.9 79.2 88.9 80.4 86.9 80.6C84.8 76.4 82.8 71.4 80.7 67C79.6 64.8 78.6 63 77.6 61.7Z',skin,rim,.31)+
  p('M51.1 63.4C53.4 60.1 56 59.3 58.4 59.6C55.5 60.8 53.9 62.7 53 65.5L49.6 75.1L48.3 74.4C49.4 70.6 50.3 66.6 51.1 63.4Z','#fff4df')+
  p('M81 60.5C84 61 85.1 64.1 86.5 67.5L89.8 76.3L88.5 77.4C86.9 72.5 85.2 67.4 82.9 64.4Z','#fff0db')+
  p('M54.9 61.2C56.6 60.6 58 60.7 59 61.2L57.7 63.2C56.7 62.7 55.7 62.5 54.5 62.6Z','#f3ba9a')+
  l('M50.9 65.4C51.4 63.9 52.1 62.7 53.4 61.9M84 63.1C85.1 64.4 85.7 66 86.2 67.4','#efb28e',.16));}

const black='#28232f',ink='#302736',shade='#13131f',light='#725c6b',gold='#b99b6b';
function cuff(x,y,angle=0){return g('folded-lace-cuff',
  p('M-2.8-4.8C-.8-4.2 1.6-3.8 4-3.5L3.2 5.3C.7 5.5-1.2 4.7-3.7 3.4Z',black,ink,.3)+
  p('M-2-3.4Q-.8-2.8-.4-1.8Q1-2.2 1.7-1.1Q.7-.1 1.9 1Q1.3 2.1 1.7 3.7Q.1 4.4-.4 2.9Q-1.9 3.6-2.4 2.2Q-1.7 1.3-2.8.1Q-1.7-1-2-3.4Z','#eee7e5','#a999aa',.18)+
  p('M-1.7-2.9Q-.4-2-.1-1.5L-.5-.2L.6 1.2L-.5 2.7L-.2 3.5L-1.3 2.8L-1.5 1.4L-2.1.4L-1.3-.7Z','#ccc0cd')+
  l('M-1.7-3.8C-.1-3.1 1.4-2.8 3.4-2.7M-2.8 3C-.8 4.1.9 4.6 2.7 4.5',gold,.23)+
  l('M1.8-2.4L1.3 3.6','#d9b68e',.12),`translate(${x} ${y}) rotate(${angle})`);}

function leftSleeve(){return g('continuous-bent-axe-sleeve',
  p('M52.8 67.5C48.4 69.7 48.5 76.8 48.2 82.5C47.8 87.1 48 91.6 50.5 94C44.3 94.8 37.6 91.5 31.4 88.7L28.7 96.9C35.7 99.5 43.9 100.6 50.9 100C56 99.7 58.4 96.5 59.4 91.2C60.5 84.9 60.3 76.9 58.2 70.8Z',black,ink,.35)+
  p('M51.4 71.1C49 77.5 49.5 84.8 50.5 88.7C51.4 91.5 53.7 93 54.7 94.1L55.4 92.4C52.2 88.5 51.4 82.6 52.5 75Z',light)+
  p('M56.5 74.7C57.4 81.7 56.9 87 55.4 91.5C54.5 93.7 52.6 95.6 50 95.7C43.9 96.2 37.8 94.1 33 91.8L32.3 94C37.5 96.4 43.8 98.9 50.8 98.1C55.1 97.6 57.4 94.1 58.1 90.2C59 84.6 58.4 79.1 56.5 74.7Z',shade)+
  p('M34.6 91.1C40.4 93.5 46.1 94.9 51 94.6C47.2 96.4 40.2 95.1 34.3 92.7Z','#594754')+
  p('M49.3 88.4C50.9 90.1 52.6 91.1 54.6 91.5C53.3 92.2 51.7 92 50.6 91.2Z','#9b7c8d','none',0,'opacity=".44"')+
  l('M50.8 75.7C50 81 50.1 85.5 51.8 88.9M49.5 90C51 91.8 52.8 92.9 54.1 92.8M35.4 90.5C39 92 42.4 92.9 44.7 93.2','#bc9da7',.17)+
  l('M47 94.9C50.4 96.2 53.1 95.5 54.3 94.8','#11111d',.24)+
  l('M51.9 70.8C49.9 74.7 49.8 79.7 50.1 82.7M37.2 96.6C41.1 97.8 44.9 98.5 48 98.6',gold,.2)+
  cuff(31.4,94.1,-2));}

function rightSleeve(){return g('continuous-extended-skirt-sleeve',
  p('M84.6 67.9C89.3 68.5 90.3 75.2 92.4 81.2C93.9 85.7 95.4 89.6 98 92.3C101.5 95 108.1 97.9 113.5 100.6L111.2 107.8C105.2 106 99.2 103.4 94.6 99.3C90.9 95.8 88 90.9 85.6 85.8L79.8 73.1Z',black,ink,.35)+
  p('M85.9 71C87.3 77.9 90.5 86 94.9 91.5C97.7 94.8 103.8 98.7 108.1 100.6L107.7 102C102.6 100.4 97.1 97.5 93.8 93.5C89.1 87.4 85.8 79.3 84.5 73.8Z',light)+
  p('M89.1 82.2C91.2 89.1 94.1 94 98.4 97.4C103 100.8 107.5 102.9 111.3 104.2L110.6 106.2C105.9 104.6 99.8 101.5 96 98.1C92.7 94.9 90 89.6 89.1 82.2Z',shade)+
  p('M92.6 90.2C94.4 92.1 96 93.1 97.9 93.9L96.5 94.4C94.3 93.9 93.3 92.8 92.6 90.2Z','#937787','none',0,'opacity=".42"')+
  p('M98.4 96.2C101.5 98.5 105.3 100.7 108.4 101.9L108.1 102.7C104.4 101.4 101.1 99.6 98.4 96.2Z','#6f5768')+
  l('M88.2 76.9C89.2 81.8 91.4 86.7 93.2 89.4M93.6 92.8C94.3 93.7 95.5 94.3 96.8 94.7M97.8 96C98.8 97.1 100.4 98 102.1 98.6','#bd9da9',.17)+
  l('M85.3 72.3C86.7 78 88.2 82.9 90.3 87.3M100.6 102.2C103.1 103.5 105.9 104.6 108.1 105.2',gold,.2)+
  cuff(111.2,104.1,19));}

function axePalm(){return g('axe-palm-behind-shaft',
  p('M30.4 89C32 88.8 33.1 89.7 34 91L33.8 95.7C32.4 97.1 30.6 97.8 28.7 97C27.3 96.6 26.5 95.7 26.3 94.2L26.5 90.2C27.3 88.6 29 88.3 30.4 89Z',skin,rim,.29)+
  p('M31.5 89.7C30 90.7 30.1 92.9 29.2 94.5L28 95.7L29.5 96.5C31.1 95.6 32.2 93.8 32.4 92Z','#fff2dc')+
  p('M27.2 91.6C27.3 93.5 28.2 95 29.6 95.4L28.6 96.7C27.2 96.3 26.7 95.3 26.7 94Z','#f7c3a2')+
  l('M30.4 92.4C30.5 93.3 30.2 94.1 29.5 94.7M31.2 95.2L30.4 95.9',crease,.16));}

function axeFingers(){
  const rows=[[89.5,3.2],[91.7,3.5],[93.7,3.3],[95.5,2.8]];
  return g('articulated-axe-fingers',rows.map(([y,w],i)=>
    p(`M29.9 ${y-.55}C29 ${y-1} 27.8 ${y-.85} ${29-w} ${y-.6}C24.9 ${y-.2} 25 ${y+.55} 25.7 ${y+.75}C27 ${y+1.05} 28.9 ${y+.7} 29.7 ${y+.5}C30.3 ${y+.25} 30.5 ${y-.1} 29.9 ${y-.55}Z`,skin,rim,.25)+
    l(`M25.7 ${y+.02}Q26.2 ${y-.18} 26.8 ${y-.16}`,'#fff6e5',.19)+
    l(`M28.8 ${y-.27}Q29.2 ${y-.13} 29.4 ${y+.17}`,crease,.14)).join('')+
    p('M31.7 89.4C30.6 88.2 29.2 87.7 28.2 88.1C27.5 88.4 27.8 89.1 28.4 89.5L30.2 90.7C30.8 91.1 31.5 91.2 31.9 90.6Z',skin,rim,.27)+
    l('M28.6 88.5Q29.5 88.4 30.3 89.1','#fff5e2',.18));
}

function pinchPalm(){return g('curved-cloth-pinch-palm',
  p('M111.1 105.5C112.8 105.9 113.9 106.6 114.3 108.1C114.7 109.3 115.8 110 117.3 110.9C118.2 111.5 118.7 112.3 118.2 112.8C117.7 113.3 116.9 112.8 116 112.3L115.4 111.8C115.8 113 116.6 114.2 117.2 115.2C117.8 116.2 117.5 116.8 116.9 116.8C116 116.7 115.3 115.2 114.6 114.3C115 115.6 115.7 116.9 115.2 117.5C114.6 118 114 117.1 113.5 116.2L112.5 114.3C112.8 115.3 113.3 116.3 112.8 116.7C112.2 117.1 111.7 116.4 111.2 115.4C110.5 113.8 109.7 112.6 109.5 110.8L109.3 107.7Z',skin,rim,.29)+
  p('M110 108.2C111.7 108.6 113.1 109.3 114 110.7L114.4 112.2C112.9 111.3 111.4 110.9 110.1 109.5Z','#fff2dd')+
  p('M114.1 109.4C114.8 110.8 116.7 111.9 117.8 112.2L117.3 112.6L115.4 111.7L114.3 111Z','#f5bf9e')+
  l('M111.1 110.6C112.1 110.6 113.3 111.3 113.9 112.2M113 112.8Q113.5 113.7 114.2 114.4M115.1 112.4L116.1 114.2',crease,.16)+
  l('M116.7 115.7l.3.5M114.5 116.5l.2.5','#fff6e5',.17));}

function standingHands(out){
  const left=g('standing-axe-palm',
    p('M55.6 115.4C57.4 115 59.2 114.5 60.7 114.7C60.6 117.4 62.7 119.3 63.1 121.5C63.6 124.2 62.2 126.7 60.5 127.9C59.4 128.5 57.4 127.7 57 126.6C56.5 124.6 57 121.8 56.4 119.8Z',skin,rim,.3)+
    p('M56.7 115.7L58.1 115.5C58.7 119.3 60 121.1 59.4 124.6L58.7 126.8L57.7 126.5C58.6 122.8 56.9 119.4 56.7 115.7Z','#fff2dd')+
    l('M61.4 120.7C62 122.3 61.7 124.6 60.5 125.8',crease,.16));
  const right=g('standing-relaxed-curled-palm',
    p('M95.7 73.5C95.1 70.9 94.1 68.4 92.4 67.5L88.3 66.4C87.4 66.1 87.3 65.4 88 65.2L91.9 65.7L86.2 63.7C84.8 63.2 84.9 62.4 85.7 62.3C86.5 62.3 89.1 63.2 91 63.6L85.2 61C84.1 60.5 84.3 59.7 85.3 59.7C86.8 59.9 89.9 61.4 92.7 62.3C91.8 61 90.8 60.1 90.4 59.3C90 58.5 90.6 58 91.4 58.5C94.7 60.3 96.4 63.6 98 67C98.8 68.5 99.2 70.3 99.7 72.5Z',skin,rim,.29)+
    p('M92.4 60.4C94.4 62.6 95.5 65.1 96.3 67.7L98.1 72L97 72.4C96 69.4 95.4 65.8 93.2 63.9Z','#fff2dd')+
    p('M92.2 65.4C93.9 65.5 95.3 66.2 95.8 67.5L95.3 68.1C94.5 67.1 93.4 66.7 92 66.5Z','#f1ba9a')+
    l('M89.9 63.6Q92.8 64.4 93.8 65.1M92.4 66.6Q94.3 67 95.1 68.1M94.5 63Q94.1 64.2 94.7 65.3',crease,.16));
  out.hands=defs+replace(replace(out.hands,'left-axe-palm',left),'right-open-hand',right);
  const grip=g('standing-curled-axe-fingers',
    [[120,3.8],[122,4],[124,3.5],[125.8,2.9]].map(([y,w])=>p(`M61.4 ${y-.6}C60.4 ${y-.9} 58.9 ${y-.7} ${61.4-w} ${y-.3}C56.8 ${y+.3} 57.3 ${y+.9} 58.1 ${y+.8}L61.4 ${y+.45}Q62.2 ${y+.1} 61.4 ${y-.6}Z`,skin,rim,.25)+l(`M58 ${y+.14}L58.7 ${y+.02}`,'#fff5e2',.18)).join('')+
    p('M61.7 119.9C61.3 118.6 59.6 118 58.6 118.8C58.1 119.3 58.4 119.9 59.2 120.1L60.6 120.7Z',skin,rim,.26));
  out.fingers=defs+replace(out.fingers,'left-axe-grip',grip);
}

export function refineGrokAnatomy(out,variant){
  out.body=authoredBody('grok',variant);
  if(variant==='standard'){
    out.top=replace(replace(replace(out.top,'grok-bent-axe-arm-sleeve',leftSleeve()),'grok-extended-skirt-arm-sleeve',rightSleeve()),'grok-curved-leather-facets','');
    out.top=replace(out.top,'grok-pass-compressed-leather-at-elbows','');
    out.hands=defs+replace(replace(out.hands,'grok-aligned-left-palm',axePalm()),'grok-aligned-right-palm',pinchPalm());
    out.fingers=defs+replace(out.fingers,'grok-aligned-axe-fingers',axeFingers());
  }else standingHands(out);
  return out;
}

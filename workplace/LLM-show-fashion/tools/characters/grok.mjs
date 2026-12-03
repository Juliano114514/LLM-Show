// Grok's independent character pass. Authored component curves on the native
// fashion stage; the archive face and illustrated action anchors are retained.
import fs from 'node:fs/promises';
import path from 'node:path';
import {refineGrokAnatomy} from './grok-anatomy.mjs';
const p=(d,fill,stroke='none',width=.3,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const l=(d,color,width=.23,extra='')=>p(d,'none',color,width,extra);
const g=(name,inner,transform='')=>`<g data-component="grok-pass-${name}"${transform?` transform="${transform}"`:''}>${inner}</g>`;
const C={ink:'#29222f',black:'#24212c',deep:'#10131e',plum:'#4b3749',fold:'#6b5261',wine:'#6c243d',red:'#963953',gold:'#bc9865',goldLight:'#f0d2a0',goldShadow:'#70513c',hair:'#dfbb7b',hairShadow:'#a77b45',hairDark:'#846039',hairLight:'#ffebba',hairMid:'#c69a5d'};

export const refinement={
  id:'grok',revision:'anatomy-curve-pass-3',
  sources:['1014731-402.swf','1014731-482.swf','1026879-482.swf','1016979-421.swf','1017617-421.swf','1001634-476.swf','1023350-421.swf','1023351-421.swf','1000017-448.swf','1001072-442.swf'],
  changes:[
    'Removed the inherited long front side ribbons and broad curled back bands; retained the native SWF fringe and authored separated champagne-gold twin ponytail tresses, split tapered tips, short face tendrils and localized fine strands without scalp, chest or shoulder underpaint.',
    'Rebuilt the lifted illustrated skirt with a matte black ground, two visible wine-red wave/return layers beneath the raised right panel, a thin wine facing on the left slit, soft pleated underskirt, localized gold embroidery and chain-supported tension folds.',
    'Refined the corset and off-shoulder frill, leather sleeve compression planes, small metal clasp and cuffs without changing the fashion face or shoulder scale.',
    'Refined the illustrated skirt-pinching palm and bent fingers while keeping the upright axe grip and the cloth pinch point.',
    'Added narrow adjacent metal facets and small engraved planes to the preserved open-X double-crescent axe, plus satin ribbon folds.',
    'Third pass redraws rounded exposed shoulder caps and continuous bent sleeves, with asymmetric compression folds and thin cuff returns rather than inherited angular sleeve faces.',
    'Redraws both gripping palms, staggered curled shaft fingers, the cloth pinch and both standing palms; closed skin planes and fine joint lines reference actual 1000017-448 and 1023350-421.',
    'Fine continuous Bezier fibres follow each ponytail turn; a new soft root/fringe turn and tapered cheek whiskers replace uniform gold ribbons while preserving native fashion crown geometry.'
  ]
};

function crest(x,y,r=2.7){
  return g('dark-gold-orb-clasp',p(`M0 ${-r}Q${r} ${-r} ${r} 0Q${r} ${r} 0 ${r}Q${-r} ${r} ${-r} 0Q${-r} ${-r} 0 ${-r}Z`,C.black,C.gold,.36)+
    p(`M${-r-.6} ${r+.7}L${r+.7} ${-r-.8}`,'none',C.gold,.56)+
    l(`M${-r-.45} ${r+.5}L${r+.45} ${-r-.65}`,C.goldLight,.16)+
    l(`M${-r*.72} ${-r*.55}Q-.25 ${-r*.97} ${r*.5} ${-r*.67}`,C.goldLight,.19)+
    p(`M0 ${-r-1.6}l.65 .9-.65 .7-.6-.7ZM${r+1.4} 0l-.8 .6-.6-.6 .6-.6ZM0 ${r+1.45}l-.6-.8 .6-.6 .65 .6ZM${-r-1.4} 0l.8-.6 .6 .6-.6 .6Z`,C.gold,'#664c3c',.15),`translate(${x} ${y})`);
}

function vine(x,y,scale=1,mirror=1){
  const stem=l('M0 0Q1.3-5.4-.3-9Q-2.2-12 .5-16M.2-5.5Q4.3-8 5.1-12M-.1-8.4Q-4.1-10.9-5.1-14M.1-12.7Q2.8-15.4 2.2-18.4',C.gold,.18);
  const leaf=(d)=>p(d,C.gold,'none',0);
  return g('localized-gold-vine',stem+leaf('M.3-6.6Q3.4-9.1 4.7-8.6Q4.4-6.1 .3-6.6ZM-.2-9Q-3.4-12.7-4.7-12.6Q-4.6-9.5-.2-9ZM.2-12.9Q2.7-17.3 4-16.7Q4.1-13.6.2-12.9ZM-.2-3.1Q-3.2-5.1-4.5-4.2Q-3.8-1.9-.2-3.1Z')+
    l('M.8-6.8Q2.7-8.2 3.7-8M-.7-9.5Q-2.7-11.5-3.9-11.9',C.goldLight,.11)+
    p('M.4-16.4Q-1.5-18.4 .1-19.4Q1.5-19.2 1.2-17.8Q3-19 3.5-17.8Q2.8-16.2 1.3-17Q1.5-15.4 .4-16.4Z',C.gold,'#806247',.13),`translate(${x} ${y}) scale(${mirror*scale} ${scale})`);
}

function chain(points){return points.map(([x,y,a=0],i)=>`<ellipse cx="${x}" cy="${y}" rx="${i%3===1?.62:.72}" ry=".38" transform="rotate(${a} ${x} ${y})" fill="none" stroke="${i%3===1?C.goldShadow:C.gold}" stroke-width=".21"/>`+l(`M${x-.32} ${y-.2}q.35-.18 .62-.02`,C.goldLight,.12)).join('');}

let grainCache;
async function nativeGrain(repo){
  if(grainCache)return grainCache;
  let text=(await fs.readFile(path.join(repo,'../qq-show-fashion/fashion/extracted/1014731-482.swf/frames/1.svg'),'utf8')).replace(/^[\s\S]*?<svg\b[^>]*>/,'').replace(/<\/svg>\s*$/,'');
  let count=0;text=text.replace(/<path\b[^>]*\/>/g,s=>count++<2?'':s);
  const colors=['#8c6946','#b58c58','#dfb97b','#f5dfb0'];
  text=text.replace(/#[\da-f]{6}/gi,hex=>{
    const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
    const lum=Math.min(1,(rgb[0]*.213+rgb[1]*.715+rgb[2]*.072)/225),at=Math.pow(lum,.8)*3,lo=Math.floor(at),mix=at-lo;
    return '#'+[1,3,5].map(i=>Math.round(parseInt(colors[lo].slice(i,i+2),16)*(1-mix)+parseInt(colors[Math.min(3,lo+1)].slice(i,i+2),16)*mix).toString(16).padStart(2,'0')).join('');
  });
  for(const id of new Set([...text.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])))text=text.replaceAll(`id="${id}"`,`id="grok-pass-grain-${id}"`).replaceAll(`url(#${id})`,`url(#grok-pass-grain-${id})`).replaceAll(`href="#${id}"`,`href="#grok-pass-grain-${id}"`);
  grainCache=text;return text;
}

function flowFibres(name){
  const route={
    'left-separated-main-tress':'M50.2 31.5C44.7 40.2 48.3 48.7 48.7 55.7C49.4 65 43.4 73.1 44.3 80.6C47.9 89 41.7 94.8 36.6 100.1C30.1 107 32.6 113.1 35.4 119.7C37.5 125.4 32.9 130.5 27.5 131.6',
    'right-separated-main-tress':'M87.8 31C96 34.1 93 44.6 92.9 50.2C91.3 60.2 91.4 68.9 98.7 76.7C104.7 83 114.1 88.1 113.1 97.1C112.6 104.8 106.7 109.4 108.8 116.2C110.3 122.1 116.2 124 121.4 122.8',
    'left-inner-split-tress':'M53.4 34.1C48.5 45 52.3 54.4 52.2 61.1C52.8 72.2 45.2 79.5 48 89.5C51.4 99.1 44.8 104.4 42.7 111.2C40.4 118 46.6 123.7 42.9 131.6',
    'right-inner-split-tress':'M86.9 35C92.1 46.2 88.9 56 88.9 63.6C87.5 74.4 94 83.9 95.2 92.2C96.8 102 88.9 106.4 93.1 114.3C98.6 123 101.7 126.4 97.1 133.5',
    'left-outer-loose-tress':'M44.4 51.7C39.4 60 40.6 65.7 40.4 72C39.8 82 33.4 87 28.7 93.1C23.6 99 24.4 106 22.4 110.3',
    'right-outer-loose-tress':'M96.7 60.1C99 70.8 108.8 76.5 113.7 82.7C119.9 88.9 121.2 95.2 117.6 102.3C116.2 106.6 120 110.9 123.4 111.7',
  }[name];
  if(!route)return '';
  return g('following-fibres-'+name,[-1.35,-.86,-.42,.1,.51,.97,1.29].map((offset,i)=>
    `<g transform="translate(${offset} ${[0,.6,-.3,.35,-.6,.2,.7][i]})">${l(route,i%3===0?'#8f6c49':i%3===1?'#f8dfac':'#c49a62',i%3===0?.105:.12)}</g>`).join(''));
}

async function ponytails(repo){
  // The silhouette is made of separate tresses with unequal splits. No opaque
  // root cap, inner sheet or neck bridge sits behind the actual hair locks.
  const leftShape='M51.6 28.7C43.1 30.7 43.3 42.9 45.5 52.4C48.3 64.2 39.8 71.6 41.1 80.4C42.3 88.6 36.8 91.4 32.8 96.2C25.7 104 27.8 110.5 31 115.3C34.7 121.3 29.2 127.1 24.7 128.2Q20.5 129.7 19.2 125.6Q18.2 132.6 25.7 133.6Q34.4 134.2 37.1 127.4L35.4 131.4Q42.1 124.1 37.2 115.5C32.4 107.3 36.8 102.1 42.5 97.1C49.4 91 50.7 85.3 48 78.3C45.5 71.9 53 63.5 52.1 53Q49.2 39.3 55.3 30Z';
  const leftInside='M54.7 32.3Q49.2 42.8 52.3 55.7Q55.1 66.6 50.4 76.9Q47.5 84.2 51.2 92C54.5 99.4 49.3 105 45.7 109.7Q42.8 114.1 45.8 120.8Q48.7 126.7 43.7 133.1L39.5 136.5Q45 127.8 41.6 121.6Q37.9 114.6 41.8 108.2C46.3 101 48.7 98.9 46.7 92.5C44.2 84.3 45.3 80.2 48.4 73.8Q51.7 65.8 49 55.6Q45.6 42.1 51.5 32Z';
  const leftOutside='M45.3 48.8Q38.4 57.4 39.3 67.5Q41 78.4 33 86.9C27.5 92.7 23.3 96.7 23.3 103.6Q23.8 111 19.2 114.7Q27.9 111.4 27.3 104Q26.9 98.2 34.8 91.2Q43.7 83.3 42.7 74.6Q40.6 60.3 47.1 51.2Z';
  const leftTip='M33 105.7Q29.8 112.6 23.4 116.1Q18 119.2 18.1 123.2Q18.4 127.1 13.9 128.7Q21.7 128.9 23 122.1Q24.1 118.7 28.9 117.3Q35.4 115 36.4 109.3Z';
  const rightShape='M85.6 28.3Q96.8 29.6 97.1 41.7Q95.8 54.4 95 62.4Q95.6 72.7 106.5 80.6C114.2 86.5 117.8 92.4 115.8 100.6C114.6 105.6 109.4 110.3 111.9 116.7Q114.6 123.1 124.3 121.4Q119.3 126.7 112.3 123.8Q104.5 120.5 105.3 113.3C106 105.1 112.8 101.7 110.2 94C108.7 89.3 103.1 85.8 99.8 82.3Q89.9 73.4 89.3 63.3Q89.5 50.4 91.5 42.4Q93.6 34.3 82.1 30.5Z';
  const rightInside='M85.1 33.8Q91.8 44.8 88.9 56.7Q85.7 68.1 90.8 80.9C94.2 88.7 95 94.5 91.9 101Q87.9 110.1 95.4 119.2Q100.1 125.6 97.4 130.5Q94.8 135.3 95.1 137Q100.9 134.4 101.1 128Q101.6 121.6 96.7 115.6Q92.2 109.9 96.4 101.3C100.2 92.7 96 85.4 93.3 78.5Q89.3 68.2 92.5 57.5Q95.9 44.3 88.2 32.1Z';
  const rightOutside='M96.3 55.2Q98.1 67.5 105.7 73.6Q112.9 79.5 118.1 86.5Q123.9 95.3 119.8 103Q117.6 109.7 125.6 112.9Q119.7 113.6 116.8 109Q113.8 104.9 117.3 98.8Q121 91.6 113.4 84.3L104 77.2Q95.2 69.6 94.8 59.1Z';
  const rightTip='M113.9 116.2Q118.2 118.6 118.1 122.4Q116.1 127.6 121.9 129Q126 130.4 128.6 126.6Q127.4 131.4 122.1 131.3Q115.8 131.3 114.6 126.2Q114.2 123.7 115.7 122Q116.3 119.6 113.9 116.2Z';
  const lock=(name,d,shade,glints,fibres)=>{
    const id=`grok-pass-${name}-surface`;
    return g(name,`<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs>`+
      p(d,'#dfb97b','#8d6946',.21)+`<g clip-path="url(#${id})">${shade}${glints}${fibres}${flowFibres(name)}</g>`);
  };
  const left=lock('left-separated-main-tress',leftShape,
    p('M49 31.6Q42.9 44 48.1 56.4Q49.1 66.6 43.8 75.2Q40.3 83.5 44.1 88.9Q42.1 95.2 35 100.9Q28.8 107 34.7 115.6Q39.9 124.2 30.3 131.7Q37.4 129.3 37.8 123.1Q38.1 119.7 35.7 115.1Q30.7 106.7 38.2 100.4Q48.8 91.6 46.9 82.8Q43 74 48.4 65.1Q52.1 58.3 49.1 49.2Q45.5 38.8 51.7 30.8Z','#b18753')+
    p('M32.1 115.6Q39 124.4 28.7 131.5L31.5 131.4Q41.3 125.1 35.7 115.3Q32.8 109.5 35.9 104.4Q31.5 108.4 32.1 115.6Z','#977147'),
    p('M49.9 32.8C44.2 43.6 48.9 49.8 48.2 57.9Q47.5 66 43.3 73.1Q46 65.9 46.3 58.3Q46.1 49.7 44.7 44.1Q44.7 37.7 49.9 32.8ZM39.8 94.9Q29 104 30.7 110.2Q29.2 103.3 36.6 97.4ZM32.8 121.9Q32.6 127.6 25.7 130.3Q31.4 130 34.1 124.9Z','#f7dfa8')+
    p('M45.3 73.9Q42.2 81.7 44.8 86.1L45 89Q40.5 85.8 42.7 79.2Z','#edcd95'),
    l('M49 34Q45 42.1 47.2 51.4M48.4 36.6Q45.8 43.6 48 53.2M46.9 53.6Q48.1 62.2 43.7 71.6M47.9 55.2Q48.7 63.4 44.9 71.7M43.9 76Q40.8 83.2 44.3 88.3M42.9 79.2Q41.5 85.8 44.7 89.2M40.6 95Q32.7 101.4 32.3 106.4M39.8 96.8Q34.2 101.1 33.9 105.5M31.2 107.2Q30 110 32.5 113.9M35 119.2Q37.7 126 30.7 130.6','#8c6846',.14)+
    l('M47.7 34.4Q44.1 41.7 46.2 49.1M45.3 76.1Q43.5 81.8 45.4 86.1M37.3 98.3Q32 104.7 33.2 109.1M32.6 117.5Q35.8 124.3 30.1 128.8','#ffe8b4',.13));
  const leftIn=lock('left-inner-split-tress',leftInside,
    p('M53.5 35.3Q49.6 45.6 52.5 56.9Q54.4 66.1 50.6 75.8Q46.8 84.8 50.3 92Q53.7 100.5 46.8 109.2Q42 115.3 45.4 122.3Q48 129.3 40.3 135.6Q46.2 128.8 42.3 121.4Q39.1 114.7 44.6 107.5Q51.1 100 48 92.2Q44.9 83.5 49.4 74.6Q52.7 65.6 50.2 55.7Q47.7 43.5 53.5 35.3Z','#b88f58'),
    p('M53.9 35.3Q50.9 43.6 52.8 51.7Q50 44.8 53.2 37.8ZM49.3 77.3Q46.7 84.7 49 91.1L49.7 95.5Q46.2 89.2 47.6 83.4ZM45 110.4Q42.2 115.5 44 120.2Q41 115.1 45 110.4Z','#f6dba4'),
    l('M52.6 39Q50.2 47.4 52.9 57.2M52.9 61.4Q52.6 69.4 49.7 75.5M48.9 78.9Q47 85.7 49.7 92.9M49.7 98Q49.5 102.6 45.7 108M43.6 115Q43 119.9 45.4 125.3Q46 130.8 42.9 133.7','#8f6c46',.13)+l('M53.3 40.9Q51.4 48 53.6 56.8M48.8 81.1Q48 86 50.1 90.8M45.2 112.1Q43.3 116 45.4 121.1','#ffe6b0',.12));
  const leftOut=lock('left-outer-wisps',leftOutside,
    p('M44.5 51.6Q39.2 59.7 40.7 70.6Q42.2 80.7 34.2 88.4Q26.8 95.9 25.2 101.1L25 107.1Q24.6 99.2 32.5 92Q43.9 82.3 41.7 72.2Q39.8 61.3 44.5 51.6Z','#ad8350'),
    p('M42.3 55.3Q38.5 62.8 40.4 69.7Q40 62.4 42.3 55.3ZM30.5 93.1Q24.6 100 24.8 106.3Q23 100.4 30.5 93.1Z','#f5dca4'),
    l('M43.9 54Q40.6 61.4 41.8 69.3M40.9 77.2Q39.8 82.9 34.3 87.6M29.2 95Q24.9 100.2 25.7 105.7','#8f6944',.13));
  const tipLeft=lock('left-fanned-terminal-lock',leftTip,
    p('M33.6 108.1Q31.4 115.8 25.4 118Q20 120.4 20.9 124.1L18.7 126.9Q21.8 125.2 22.2 121.6Q23.3 118.6 29.3 116.7Q34.6 114.6 33.6 108.1Z','#b18755'),
    p('M30.7 111.2Q27.5 116.3 23.1 117.7Q19.2 119.6 19.6 122.5Q18.8 118.7 24.8 115.7Z','#f4dca5'),l('M31.8 110.9Q29.8 115 24.2 117.4Q19.8 119.8 20.3 123.6','#8d6945',.13));
  const right=lock('right-separated-main-tress',rightShape,
    p('M88 30.6Q96.3 33.1 94.8 43.5Q92.2 55.7 92.8 63.2Q93.7 73.5 104 81.6Q115.8 90.8 113.3 99.4C111.7 106.7 105.4 110.8 109.1 117.8Q112.2 124.3 120.8 123.1Q113.2 126.4 108.6 119.6Q104.2 113.6 109.9 104.7Q115.5 96.6 109.7 89.3L101.7 81.4Q91.3 73 91 63.5Q90.5 52.5 93.4 42.7Q95.7 35 88 30.6Z','#b48a55')+
    p('M108.9 99.3Q106.2 107.4 106.2 113.9Q106.8 121.1 114.4 123.1Q108.6 120.9 108.6 114.5Q108 110.6 112.1 103.7Z','#977149'),
    p('M88.1 31.1Q94.5 32.6 94.4 38.7Q93 46.8 92.7 51.8Q92.4 44.3 92.6 39.6Q93.5 34.5 88.1 31.1ZM93.3 64Q95.6 74.2 105.9 81.7Q116.1 90.3 113.9 97.8Q114.5 90.5 103.6 82.9Q94 75.6 93.3 64ZM109.9 112.8Q109.1 119.3 116.1 121.8Q110.4 120.6 109.9 116.3Z','#f8dfaa'),
    l('M89.2 32.4Q95.2 34.5 93.4 41.7M90.6 33.3Q95.1 36.5 93.5 43.7M93.5 47.1Q90.5 58.2 92.4 66.8M94.2 50.9Q92.7 58 93.9 63.9M95 70Q97.5 76.5 105.2 82.4M97.2 73.9Q100.4 78.5 107 83.9M109.4 87.9Q116.6 95.3 111.2 104.4M110.1 90.4Q114.6 97.6 110.6 102.3M108.4 111.4Q107.4 120.6 116.6 122.2','#8f6a45',.14)+
    l('M94.8 48.8Q93.1 55.3 93.8 62.4M96.6 71.9Q100.4 77.6 105.3 81.1M110.4 87.8Q116.2 93.6 113.3 100.8M109.8 110.9Q108.7 118.5 114.2 120.7','#ffe6b2',.13));
  const rightIn=lock('right-inner-split-tress',rightInside,
    p('M86.8 36.4Q92.4 46.5 89.2 57.1Q86.8 67.3 91.7 80.3Q98.3 94.4 93.6 103.4Q90 110.8 96.5 119.3Q102 127.8 96.4 135.1Q101.5 131.8 99 123.9L94 115.9Q90 109.1 94.8 100.6Q98.8 92.7 92.7 79.3Q88.3 68.1 91.1 57Q94.5 45 86.8 36.4Z','#b48a55'),
    p('M87.3 37.8Q91.3 44.3 89.7 53.3Q90.1 44.8 87.3 37.8ZM89.1 62.5Q87.9 71.1 91.3 77.8Q89.8 71 89.9 66.8ZM92.8 107.1Q92.3 113 96 117.9Q91 113.6 92.8 107.1Z','#f5dca6'),
    l('M87.5 39.3Q91.2 47 88.5 56.6M89.4 60Q87.9 68.3 91.2 77.1M91.9 81.6Q98.2 93 93.8 101.9M93.2 104.4Q90.6 111.1 96 118.8M97.9 122.1Q100.4 128.9 96.6 133.1','#8b6745',.13)+l('M91.3 82Q95.5 91 94.4 96.6M93.3 108.8Q93.5 114.1 97.4 118.6','#ffe6b1',.12));
  const rightOut=lock('right-outer-loose-tress',rightOutside,
    p('M97.2 61.5Q98.3 69.4 108.9 77.9Q120.7 86.7 120.1 93.9Q119.4 86.5 109.5 79.9Q98.7 72.1 97.2 61.5ZM119.1 99Q115.8 107.1 122.9 111.9Q117.5 111.7 116.8 107.1Z','#b58a54'),
    p('M100.9 71.6Q112.2 79.8 118.3 89Q115.1 81.6 106.2 75.3Z','#f3d9a0'),
    l('M99.1 68.8Q101.3 74 110.7 81.5M114.2 84.5Q122.5 93.6 117.7 101.1M117.7 104.6Q117.4 108.9 122 111.6','#906b45',.13));
  const tipRight=lock('right-fine-terminal-split',rightTip,
    p('M115.6 119.4Q118.6 121 116.7 124.1Q115.9 128.8 122.7 130.2Q116.8 130.4 115.9 126.6Q115.5 124.8 116.6 123Q117.3 121 115.6 119.4Z','#aa814f'),
    p('M117.2 126.2Q117.8 129 122.6 129.6Q118.9 129.7 117.2 127.8Z','#f1d5a0'),l('M116.2 120.9Q117.6 122 116.5 124.2M116.9 126.3Q117.7 129.4 122.6 130.1','#8d6944',.13));
  const flyaways=g('fine-edge-flyaways',
    l('M44.1 51Q35.8 59.9 38.2 70.2M31.7 93.1Q20.7 99.9 22.5 108.3M29.9 132.8Q22.1 139.4 24.6 141.2M96.1 52Q103.7 60.7 100.9 67.4M111.5 78.8Q124.4 83.8 124.2 94M122.8 125.7Q128.2 126.5 130.1 122.8','#a27a4e',.13)+
    l('M44.3 51.4Q37.3 60 39.1 67.8M96.4 52.5Q102.9 60.4 100.9 64.3','#efd39c',.12));
  // Native fine colour slivers are local accents at their own strand scale.
  // They never define the opaque envelope and never fill an interval.
  const grain=await nativeGrain(repo);
  const library=`<defs><g id="grok-pass-fine-strand-library" data-source="1014731-482.swf">${grain}</g><clipPath id="grok-pass-left-hair-grain"><path d="${leftShape}"/></clipPath><clipPath id="grok-pass-right-hair-grain"><path d="${rightShape}"/></clipPath></defs>`;
  const accent=(id,tf,d)=>`<defs><clipPath id="grok-pass-${id}"><path d="${d}"/></clipPath></defs><g transform="${tf}" clip-path="url(#grok-pass-${id})"><use xlink:href="#grok-pass-fine-strand-library"/></g>`;
  const grainDetail=`<g opacity=".53" clip-path="url(#grok-pass-left-hair-grain)">${accent('left-root-fibres','translate(-9 -4)','M50 40Q54 38 59 42L62 53Q55 61 50 59Z')}${accent('left-mid-fibres','translate(-16 20) rotate(25 57 60)','M52 49Q58 46 62 51L62 66L52 68Z')}${accent('left-turn-fibres','translate(-24 56) rotate(-18 57 60)','M50 49Q56 45 62 49L62 64L51 66Z')}</g><g opacity=".51" clip-path="url(#grok-pass-right-hair-grain)">${accent('right-root-fibres','translate(10 0)','M78 38L87 40L87 58Q81 63 78 54Z')}${accent('right-mid-fibres','translate(20 18) rotate(-20 82 60)','M78 49Q82 47 86 49L88 64L78 69Z')}${accent('right-turn-fibres','translate(30 48) rotate(-25 80 60)','M75 47L87 48L88 62L76 64Z')}</g>`;
  return g('separated-champagne-ponytails-v2',leftOut+left+leftIn+tipLeft+rightOut+right+rightIn+tipRight+flyaways+library+grainDetail);
}

function frontHair(markup){
  // Preserve the actual native crown drawing, then stop the shoulder curls at
  // the temple. Old long side ribbons and their repeated gloss are discarded.
  const marker=markup.indexOf('data-component="archive-crown-and-fringe"');
  if(marker<0)throw new Error('Grok archive fringe is missing');
  const start=markup.lastIndexOf('<g',marker);let depth=0,end;
  for(const m of markup.slice(start).matchAll(/<\/?g\b[^>]*>/g)){
    if(m[0].startsWith('</'))depth--;else if(!m[0].endsWith('/>'))depth++;
    if(depth===0){end=start+m.index+m[0].length;break;}
  }
  if(!end)throw new Error('Grok archive fringe is unbalanced');
  const crown=markup.slice(start,end).replace(/clip-path="url\(#[^)]+\)"/,'clip-path="url(#grok-pass-native-fringe-limit)"');
  const clip='<defs><clipPath id="grok-pass-native-fringe-limit"><path d="M0 0H140V43H85L82 47L79.5 43H60L56 47L53 43H0Z"/></clipPath></defs>';
  const left=g('left-short-face-tendrils',
    p('M55.4 42.3Q52.2 51.4 55 58.2Q57.9 65 55.8 70.4Q54.1 74.4 56.1 77.2Q51.9 75.7 53 70.1Q54.8 63.5 52.2 57.8Q49.9 51.6 53.6 42.9Z','#e4be7f','#94704a',.21)+
    p('M54 46.9Q51.8 53.9 54.6 60.6Q57.1 67.5 54.4 72.2Q54.1 74.3 55 75.7Q52.3 73.6 54.8 67.8Q55 63.8 53.1 59.6Q50.8 52.5 54 46.9Z','#b78d57')+
    p('M54.7 44Q52.2 52.1 54.1 56.2Q52.7 50.4 54.7 44ZM55.6 63.5Q57 68.9 54.5 73.7Q56.2 68.8 55.6 63.5Z','#ffe4ae')+
    l('M54.4 44.1Q51.1 53.7 54.9 60.9Q57.3 67.5 54.6 71.7M54.6 46.4Q52.6 53 55.2 59.1M55 65.6Q55.7 69.6 54.3 72.7','#936e46',.13)+
    p('M53.2 54.9Q51.3 61 52.6 64.8Q54 68.4 51.1 71.6Q52.9 67.8 51 64.5Q49.9 60.4 53.2 54.9Z','#d9b278','#94704a',.13));
  const right=g('right-short-face-tendrils',
    p('M82.7 42Q86.5 50.4 83.8 58.9Q81.9 65.1 85.2 70.9Q87.3 75.2 84.1 79Q85.4 73.9 82.5 70Q79.4 65.5 81.7 58.2Q84.2 49.6 81 43.7Z','#e4be7f','#94704a',.21)+
    p('M83.2 44.6Q86.2 51.7 83 60.4Q81.4 65 84.6 71Q87 75.4 84.6 77.8Q85.7 74.6 82.6 69.9Q80.2 65 82.3 59.1Q85.4 50.5 83.2 44.6Z','#b68b54')+
    p('M83.7 45Q86 51.2 83.5 57.2Q84.8 50.5 83.7 45ZM82.5 63.8Q82.7 68 85.1 72.3L85.7 74.7Q83.2 71.6 82.5 67.8Z','#ffe4ae')+
    l('M83.1 44.8Q86.3 52.4 83.2 59.2Q80.6 65.1 84.7 71.9M83 47.6Q85.1 53.9 82.8 58.5M82.2 64.8Q82.4 68 85.3 73M85.5 74.5Q85.9 76.5 85 77.8','#926c45',.13)+
    p('M84.4 56.1Q87.1 62 85.6 66.1Q84.5 69.5 87 72.6Q83.4 71.3 84.2 66.8Q86 61.6 84.4 56.1Z','#d9b278','#94704a',.13));
  const fringeTurns=g('soft-fringe-root-turns',
    p('M63.1 20.4C63.5 26.6 68.4 32.6 73.8 36.4C69 34.8 63.6 28.9 62.7 24Z','#b58a55','none',0,'opacity=".42"')+
    p('M69.7 20.8C72.8 25.8 75.9 29.4 79.9 31.2C76 30.3 72.2 26.7 69.7 20.8Z','#fff0c5','none',0,'opacity=".67"')+
    l('M64 21.2C64.6 26.6 68.1 31.2 72.4 34.7M66.5 20.6C67.9 26.2 73.3 31.6 77.1 33.1','#f8e1b0',.13)+
    l('M60.2 25.1C58.5 30 58.3 34.3 60.1 37.1M81.5 37.7C83.7 40.5 84.4 44.6 83.5 47.2','#a98251',.12));
  return g('native-fringe-and-short-tendrils',clip+left+right+crown+fringeTurns);
}

function softPleats(points,depth=3.5){
  return points.slice(0,-1).map(([x,y],i)=>{const [nx,ny]=points[i+1],w=nx-x,d=depth+([.2,-.4,.5,-.2,.6,-.1][i%6]);return p(`M${x} ${y}Q${x+w*.45} ${y+.9} ${nx} ${ny}L${nx-.35} ${ny+d}Q${x+w*.5} ${y+d+1.1} ${x-.35} ${y+d-.4}Z`,i%3===1?'#37303c':'#24222f',C.ink,.18)+p(`M${x+w*.27} ${y+.5}Q${x+w*.45} ${y+1.8} ${x+w*.42} ${y+d-.1}L${x+w*.65} ${y+d+.1}Q${x+w*.69} ${y+1.6} ${x+w*.67} ${y+.6}Z`,'#4a3c4b')+l(`M${x+.5} ${y+1}L${x+.2} ${y+d-.8}`,'#10121d',.18);}).join('');
}

function illustratedSkirt(){
  const rear=g('dark-turned-underskirt',
    p('M22 196Q32 203 44 204Q53 204 60 196L59 201Q51 212 42 209Q30 209 21 201Z','#171924',C.ink,.3)+
    softPleats([[22,197],[27,199.7],[32.8,202],[39,203.8],[45.1,204],[51.3,202.3],[57.1,198.9]],3.2)+
    p('M101 187Q114 196.6 125.6 188.5L127.1 193.1Q114.1 202 102.6 195.5Z','#211d2b',C.ink,.3)+
    softPleats([[102,189],[107.5,192],[113.4,193.6],[119.2,192.2],[125,189.3]],3.1));
  const lining=g('wine-inner-lining',
    p('M79 118Q87 135 92.4 150.2L109.9 190.8L102.2 196.5Q89.8 177.1 82 148.8L77.3 133Z',C.wine,C.ink,.3)+
    p('M82.8 128.6Q86 146.8 95.5 164.6L107.3 190.2L104.4 192.9Q92.2 173.2 85.8 151.3Z','#91344e')+
    p('M83.8 139.8Q87.4 159.2 96.5 176.2L102.3 190.4L101.2 193.3Q89.6 177 81.4 147.7Z','#3f1b31')+
    p('M90.6 153.1Q94.2 164.8 103 180.3L106.3 188.7Q98.5 180.4 92.7 164.5Z','#b45166','none',0,'opacity=".32"')+
    l('M81.5 133.2Q86.5 153.6 92.4 165.8M98.1 179.8L104.8 191.8','#bb6577',.18));
  const left=g('weighted-left-black-gown',
    p('M58 96Q70.1 100.4 80.1 96.8L84 117.8C81.5 135.8 74 148.5 68.1 167.2L57.5 195.6Q51.2 205 44 207L23 199.1C29.1 178.5 36.3 157.3 44.7 137.2Q49.5 116.8 58 96Z',C.black,C.ink,.42)+
    p('M61.2 101.7Q56 125.5 48.2 145.2L29.8 195.4Q32.2 198.5 37.6 198.9L53.1 155.9Q59.1 135.2 66 104Z','#3c2d3e')+
    p('M63.4 106Q58.4 129.8 55.2 144Q49.2 167.8 38.2 197.6L42.7 199.8Q55.2 171.1 58.9 149.2L68.4 108Z','#66505c','none',0,'opacity=".5"')+
    p('M68.5 104.2Q68.4 125 61.2 146.5Q56.8 164.5 48.1 187.2L46.5 200.6Q58.8 178.1 64.3 151.5Q70.5 132.6 73.1 107.3Z',C.deep)+
    p('M75.9 103.3Q73.3 124.7 66.8 145.6Q62.3 159 59.6 175.7L56.4 186.2Q63.8 169.7 70.1 147.2Q76.8 131.8 79.1 112.2Z','#574151','none',0,'opacity=".46"')+
    p('M56.4 118Q50.5 134 43.6 151.2L35.6 172.7L39.1 166Q46.5 147.7 52.4 137.9Z','#6d5968','none',0,'opacity=".27"')+
    l('M59.6 103.7Q53.7 126.2 47.1 143.3M64.2 122.2Q59.8 147.6 55.2 160.1M43.3 187.8L38.8 198.8','#8c7180',.18)+
    l('M24.1 197Q36 204.1 44.3 204.7Q51 202.7 57 196.9',C.gold,.46)+
    l('M25.4 196.6Q35.7 202.7 44.5 203.5Q50.1 201.7 54.8 198.2',C.goldLight,.16));
  const right=g('held-right-black-drape',
    p('M78.5 97Q94.2 112.2 113.5 109Q118.5 107.4 119.8 114.1Q112.6 130.4 112.7 147.8Q114 170.4 126.5 190Q115.2 198.7 102 192.7L91.7 173.5L83.2 148Q79.6 132.9 83.6 122.3Z',C.black,C.ink,.42)+
    p('M79.7 101Q90.2 116.7 111.7 111.2Q110.1 122.1 98.4 129.3L83.7 140.4Q77.7 127.2 79.7 101Z','#342737',C.ink,.25)+
    p('M111.7 111.4Q103.5 119.7 91.1 122.8Q85.1 125.2 83.6 134.8L85.2 136.4Q88.3 129.6 95.6 127.8Q107.9 123.3 111.7 111.4Z',C.deep)+
    p('M84.1 110.1Q92.8 121.6 107.8 115.5Q95.4 124.3 85.8 119.4Z','#76606b','none',0,'opacity=".38"')+
    p('M113.9 119.9Q108.8 139.3 112.4 158.1Q115.3 174.9 122.8 188.3L120 189.2Q109.3 169.9 109.6 148Q109.4 131.2 113.9 119.9Z',C.deep)+
    p('M113.1 127.7Q110.8 150.1 118.2 173.6L123.5 187.1L121.7 188.2Q111.1 169.3 110.7 151.7Q110.1 140.5 113.1 127.7Z','#715867','none',0,'opacity=".46"')+
    p('M89.3 139.6Q92.8 161.9 106 187.9L110.1 192.3L107.2 191.5Q95.6 171.3 89.3 139.6Z','#513a4c')+
    p('M85.3 142.8Q86.4 158.3 96.6 181L100.2 190.3L102.8 191.3Q94.9 174.1 91.3 163.5L86.8 144.3Z','#090d18')+
    l('M82.4 138.8Q91.9 130.2 101.3 128.2Q110.9 121.4 116.2 113.7',C.gold,.45)+
    l('M84.3 138.5Q93.1 131.2 101.4 129.8M103.2 190.5Q114.4 195.7 124.8 189.7',C.goldLight,.17)+
    l('M102.1 191.7Q114.9 198 126 190.8',C.gold,.42));
  // The lining is a turned surface, not a narrow stripe on a black tube.
  // Its two unequal waves emerge along the inner edge and lower hem of the
  // raised panel. The stocking remains visible to their screen-left.
  const turnedWine=g('visible-layered-wine-lining',
    p('M87.2 134.8Q95.8 142.1 99.4 151.4C102.8 159.1 96.9 165.8 103.2 172.7Q111.4 181.1 111.1 191.8L104.6 195.2Q97.2 190.3 94.3 178.4C91.8 166.7 86.7 160.2 86.1 150.6Z','#7e2944','#3c1b30',.28)+
    p('M87.8 139Q92.1 147.3 94.8 154.3Q98.5 163.7 95.4 168.3Q97.1 176.8 102.1 182.4L106.7 192.5L104.8 192.7Q98.6 185.1 96.1 177.1Q90 160.5 88.4 151.4Z','#431c30')+
    p('M92 143.3Q99.8 151.1 97.5 158.1Q95.1 166.7 100.3 172.6Q104.8 177 107.3 184.9L107.4 188.1Q103.7 180 98.9 175.6Q92.6 169 94.5 160.9Q96.9 152.2 92 143.3Z','#ab465e','none',0,'opacity=".46"')+
    p('M108.3 157.8Q115.3 166.7 118.1 176.4Q120.5 184.3 126 189.9Q121.3 196.3 112.3 196.4L108.2 191.5Q115.5 185.7 111.7 177.1Q107.9 167.6 108.3 157.8Z','#70213d','#3c1b30',.27)+
    p('M111 162.4Q116.9 173 116.7 180.2Q116.9 187 121.6 190.5Q118.4 193.9 114.2 194.1L112.6 192.3Q118.6 187 114.4 178.4Q110.7 169.7 111 162.4Z','#98344f')+
    p('M111.8 177.4Q115.7 184.4 111.3 190.9L112.8 193Q119.8 188.4 115.5 179.3Z','#3d172c')+
    p('M120.5 188.2Q122.1 189.7 124.4 190.1Q120.3 194.2 114.4 194.9L113.5 194Q117.6 193.5 120.5 188.2Z','#b6586c','none',0,'opacity=".3"')+
    // Two slack flounces turn across the hanging grain. Their scalloped
    // lower lips give the lining breadth instead of one continuous stripe.
    p('M96.6 158.8C102.3 159 105.1 164.2 108.4 167.8Q111.1 170.8 114.9 170.1Q113.7 176.2 109.5 178.1Q104.3 177.7 101.5 173.2Q97.9 167.9 96.6 158.8Z','#792741','#452036',.23)+
    p('M98.7 162.1Q102.4 163.2 106.1 168.8Q109.4 173.2 112.9 172.7Q111.5 175 109.4 175.5Q104.4 173.8 101.6 168.7Z','#a34359','none',0,'opacity=".53"')+
    p('M101.9 172.3Q106.9 178.2 114.4 172.8L114.1 175Q109.8 180.6 105.3 177.5Z','#34182b')+
    p('M103.6 178.2Q108.2 179.1 112.4 183.3Q117.9 188.1 123.7 186.9L126.1 190Q122.4 195.5 115.9 196Q109.2 194.2 106.7 188.8Z','#7a2944','#442035',.24)+
    p('M107.5 182.1Q112.5 188.7 119.5 190.1Q121.5 190.3 123.4 189.6Q120.8 193 116.3 193.4Q110.7 191 107.5 182.1Z','#9d3d55','none',0,'opacity=".58"')+
    p('M111.7 191Q117.2 195.6 124.6 190.4L123.2 193.2Q117.2 197.5 113.9 195.1Z','#471d33')+
    l('M103.9 170.6Q107.8 175.2 111.2 174.1M113.7 190.5Q118.5 193.2 121.9 191.5','#c16a7a',.16)+
    // A dark rolled return sits on top of each red fold and casts a fine lip.
    p('M86.9 134.7Q91.9 142.1 94.3 150.4L94.2 153.5Q90.8 143.6 86.1 137Z','#201b28')+
    p('M107.7 156.5Q113 164.3 116 174.9L115.4 178Q112.2 166.7 107.5 160Z','#231b29')+
    l('M89 144Q91.8 152.5 92.6 158.4M100.1 177.6Q104 182.6 105.9 189.7M116.9 179.1Q118.4 185 122.2 189.6','#c16a7a',.16)+
    l('M104.8 194Q108.3 193.2 110.6 191.3M113.5 195.3Q120.8 194.8 125.2 190.2','#4a2034',.27));
  const leftFacing=g('left-slit-wine-facing',
    p('M74.5 128.6C72.5 149 65.1 174.4 57.6 195.7L55.7 198.1L57.8 199.2C66.7 177.2 74.5 153.7 77.1 131.1Z','#67233d','#35202d',.21)+
    p('M74.2 139.9Q69.8 164.1 59.2 192.4L58 194.7Q66.1 174.4 70.3 157.1Z','#a8455c','none',0,'opacity=".38"')+
    l('M74.9 133.1Q71.8 153.5 67 166.1','#bd6979',.13));
  const ornament=g('skirt-gold-thread-and-chain',
    chain([[61,102,22],[63.2,103.6,28],[65.5,105.1,25],[68,106.2,20],[70.5,107,12],[73,107.3,0],[75.5,106.9,-12],[78,106.2,-22],[80.3,105.3,-26]])+
    chain([[79,107,28],[81.5,109,30],[84,111,22],[86.5,112.2,18],[89,113.1,8],[91.5,113.7,0],[94,113.7,-8],[96.5,113.2,-14],[99,112.3,-20],[101.5,111.4,-24],[104,110.5,-25],[106.5,109.7,-25],[109,109.5,-12],[111.5,109.2,-8]])+
    l('M62.2 108.1Q55.4 116.7 53.8 126.2M54 132L52.5 140',C.gold,.23)+crest(53.8,129.5,2.3)+
    p('M52.6 139.1l1.1 1.6-1.1 2.2-1.1-2.2Z',C.gold,C.goldShadow,.17)+
    vine(32,190,.75,-1)+vine(49.4,177,.56,1)+vine(116.6,184,.7,1)+
    l('M31.1 192.2Q35.8 195.9 42.2 196.7M107.9 186.6Q112.6 190.6 118.5 188.9',C.gold,.19));
  return rear+lining+left+right+turnedWine+leftFacing+ornament;
}

function bodice(variant){
  const core=g('matte-corset-and-lace',
    p('M58 65.1Q64 63.8 70.1 68.1Q76 64.1 83.3 65.7L82 83.6L80.8 96.6Q69.3 99.1 56.7 95.9L59.4 81.8Z','#28232e',C.ink,.3)+
    p('M61.5 72.6Q59.5 85.2 59.4 93.7L62 96Q63.8 88.6 64 75Z','#54404e')+
    p('M78 72.4Q80 82.7 78.6 94.4L76.5 96.4Q76 88.8 74.8 81.6Z','#0f121d')+
    p('M65.2 77.3Q68.2 74.9 71.6 77.2L72.9 83Q69.6 81 66.7 83.7Z','#51404f','none',0,'opacity=".63"')+
    p('M65.9 86.8Q67.6 89.4 68 95.8L69.4 96.2Q68.9 88 67.6 85.4Z','#87717c','none',0,'opacity=".2"')+
    l('M60.2 73.2Q58.5 84.2 58.7 93.8M78.5 72.6Q80 81.4 78.7 94.9',C.gold,.2)+
    l('M63.1 77.2Q66.9 73.1 71 77.1Q74.8 73.9 79.1 75.5',C.gold,.26)+
    // Unequal folded pieces, not a saw-tooth white strip.
    p('M58.2 68.4Q60.6 67.8 61.1 69.6Q63.5 68.8 64.5 71Q66.7 69.8 68.6 72Q70.4 70.9 72 72.8Q74 70.8 76 71.6Q77.4 69.2 79.1 70Q80.4 67.7 82 68.8L81.4 72.6Q79.4 72.2 78.6 74Q76.5 73 75 74.9Q72.9 73.4 71.6 75Q69.7 73.8 68 74.7Q66.4 72.6 64.5 73.8Q63.1 71.7 61.2 72Q60.6 70.4 58.3 71.3Z','#f6f0e8','#b4a4b4',.2)+
    p('M60.3 69.1L61.3 71.7L62.3 72L61.7 69.8ZM64.5 71Q66.4 70.4 67.6 72.3L66.8 73.2L65.3 72.4ZM71.9 72.8L72 74.5L73.1 74.2L73 72.1ZM77.5 71Q79.3 69.5 80.4 70L79.4 72L78.7 73Z','#d2c8d3')+
    l('M58.8 68.9Q60.1 68.7 60.7 70.1M64.8 71.4Q66.5 71 67.7 72.7M74.3 72Q75.8 70.7 77.1 71.7','#fffdf6',.26)+
    crest(70.4,93.5,3.25)+l('M68.5 97.8L67.9 102.1',C.gold,.25)+p('M67.9 100.8l1.2 2.2-1.2 2.1-1.3-2.1Z',C.gold,C.goldShadow,.18));
  if(variant!=='standard')return core;
  return core+g('compressed-leather-at-elbows',
    p('M49.5 84.6Q50.2 89 54.4 91.6L53.6 94.2Q49.8 92.5 48.9 89.6Z','#141320')+
    p('M50.4 84.8Q51.1 88.9 54.7 91.4L54.5 92.2Q51 90.7 50.4 87.1Z','#947786','none',0,'opacity=".28"')+
    p('M40.1 91.3Q45.4 94.6 50.8 94.1Q47.4 96.2 42.3 94.1Z','#7c6373','none',0,'opacity=".3"')+
    p('M88.2 79.4Q89.2 89.2 95.7 94.4L98.9 97.4Q94.9 97 92.2 93.3L89.2 88.1Z','#131320')+
    p('M90 84.3Q92.1 91.1 97.1 94.8L96.5 95.6Q91.8 92.6 90 86.7Z','#a48695','none',0,'opacity=".26"')+
    l('M49.7 88.9q1.8 1.3 2.5 1.2M51.1 91.4q1.5 1.3 2.6 1.2M92.1 91.4q1.5.6 2.1 1.9M94.4 94.1q1.6.7 2.3 1.5','#c3a4af',.17)+
    p('M29.1 90.2L30.5 90.4L30.2 92L31.6 93.2L30.2 94.4L31.1 96.5L29.7 97.2L28.9 95.7L29.3 94.3L28.1 92.7Z','#fff5e9','#b9a8b7',.18)+
    p('M110.2 103.2L112 103.9L112.1 105L113.4 105.7L112.2 107.2L110.8 106.6L110.6 108L109.2 107.1L109 105.4Z','#fff6e9','#b7a6b5',.18));
}

function standingSurface(){return g('standing-gown-material-and-embroidery',
  p('M61.5 107.6Q58.2 137.3 47.7 162.2L35.8 191.7L38.2 195.2Q51.1 169.3 56.1 148.3L65.1 110.6Z','#6c5262','none',0,'opacity=".27"')+
  p('M75.5 108Q73.4 132.3 78.2 155.6L91.6 190.7L95.6 195.4Q82.9 163 80.7 142.1L79.6 111Z','#0d111c','none',0,'opacity=".62"')+
  p('M70.6 133.8Q72.2 153.7 82.9 179.4L89.4 191.9L86.7 191Q77.1 174.4 72.4 154.8Z','#af4b64','none',0,'opacity=".27"')+
  vine(34.2,190,.66,-1)+vine(96.4,189,.62,1)+l('M30 194.3Q35 197.1 41.5 197.4M90.1 196.5Q96 198.8 102.3 196.3',C.gold,.18));}

function axePlanes(variant){
  const local=g('forged-blade-and-engraving',
    p('M-21.4-19Q-27.8-3.9-23.5 12.8L-20.3 21.2Q-24.9 5.2-22.8-9.1Z','#e0b87e','none',0,'opacity=".7"')+
    p('M-19.7-18.3Q-22.1-8.8-16.9-3.5L-11.8-1.4L-13.2.1Q-19.3-1.7-20.5-7.7Z','#80603f')+
    p('M20.6-20.1Q27.3-6.3 24.6 8.4Q25.2-4.9 22.1-13.4Z','#f5d49b')+
    l('M-20.6-12.3q.7 1.1 .6 2.8M-20.7-9.8l.5 1M22.9 9.2l-.2 2.1M22.2 12.7l-.4 1.2','#fff0cd',.15)+
    l('M-15.5-4q-1.2-2.5-2.7-2.4q-1.3.4-.1 1.5q1.6.4 1.5-1.1M15.3 4.7q2.5 1 2.4 2.6q-.3 1.3-1.5.1q-.5-1.6 1.1-1.5','#c5a16d',.14)+
    p('M-10.7-8.7L-.8 1.8L-1.5 2.5L-11.3-8.2Z','#f8dfb0','none',0,'opacity=".7"')+
    p('M2.8-.2L11.6 10.3L10.9 10.8L2.2.4Z','#7b573d')+
    l('M-.65 29.5L-.64 38.4M.64 59.8L.65 105.3','#dcc39d',.11)+
    l('M-.75 40.7L.7 41.3M-.75 44.1L.7 44.8M-.75 49.2L.7 50.1','#b9a58c',.15));
  return g('axe-material-placement',local,variant==='standard'?'translate(28 44) scale(.87 1.12)':'translate(46 75) rotate(-15)');
}

function ribbonPlanes(){return g('satin-bow-return-facets',
  p('M48.2 26.9Q50.8 25.2 52.3 28L50.1 29.6L48.6 29.2Z','#62515b','none',0,'opacity=".52"')+
  p('M54.1 27.7Q57 24.4 58.2 26.3L56.7 29.2L54.6 29.1Z','#66535d','none',0,'opacity=".44"')+
  l('M48.7 27.1Q50.5 26.7 51.9 28.1M54.9 27.7Q56.3 25.9 57.5 26.2','#9b7d85',.14)+
  p('M82.9 25.9Q85 24.3 87.3 27L85.9 28.8L83.5 28.4Z','#66505a','none',0,'opacity=".48"')+
  l('M83.5 26.2Q85.1 25.8 86.5 27.2M89.7 26.6Q91.4 24.8 92.7 25.4','#a98d91',.14));}

export async function refine({pieces,variant,repo}){
  const out={...pieces};
  out['back-hair']=await ponytails(repo);
  out['front-hair']=frontHair(out['front-hair']);
  out.top+=bodice(variant);
  out.bottom=variant==='standard'?illustratedSkirt():out.bottom+standingSurface();
  out.headwear+=ribbonPlanes();
  out.prop+=axePlanes(variant);
  return refineGrokAnatomy(out,variant);
}

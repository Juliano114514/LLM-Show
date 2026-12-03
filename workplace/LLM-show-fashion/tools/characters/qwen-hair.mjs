import fs from 'node:fs/promises';
import path from 'node:path';
import {namespace,strip} from '../fashion-character.mjs';

// Qwen's own swept waves and shoulder braid. The SWF is a strand source,
// never a second silhouette underneath the authored hair.
const p=(d,fill,stroke='none',w=.17,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const g=(name,s)=>`<g data-component="qwen-hair-v2-${name}">${s}</g>`;
const ink='#414c7c',mid='#7181b3',shade='#576897',light='#a6b7dc';
const clip=(name,d,s)=>`<defs><clipPath id="qwen-hair-v2-${name}"><path d="${d}"/></clipPath></defs><g clip-path="url(#qwen-hair-v2-${name})">${s}</g>`;
function component(svg,name){
  const at=svg.indexOf(`data-component="${name}"`);if(at<0)throw new Error(`Missing Qwen hair component ${name}`);
  const start=svg.lastIndexOf('<g',at),end=svg.indexOf('>',at)+1;let depth=1;
  for(const m of svg.slice(end).matchAll(/<\/?g\b[^>]*>/g)){depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;if(!depth)return svg.slice(start,end+m.index+m[0].length);}
  throw new Error(`Unclosed Qwen hair component ${name}`);
}
let sourceCache;
async function source(repo){
  if(sourceCache)return sourceCache;
  let s=strip(await fs.readFile(path.join(repo,'../qq-show-fashion/fashion/extracted/1014731-482.swf/frames/1.svg'),'utf8'));
  s=s.replace(/#[a-f\d]{6}/gi,c=>{const v=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),t=(v[0]*.213+v[1]*.715+v[2]*.072)/255;return t<.2?ink:t<.4?shade:t<.62?mid:t<.83?light:'#d4def2';});
  const crown=namespace(s,'qwen-hair-v2-native-crown');let n=0;
  const grain=namespace(s.replace(/<path\b[^>]*\/>/g,v=>n++<2?'':v),'qwen-hair-v2-native-fibre');
  sourceCache={crown,library:`<defs><g id="qwen-hair-v2-grain-root">${grain}</g></defs>`,grain:'<use xlink:href="#qwen-hair-v2-grain-root"/>'};return sourceCache;
}
// Unequal paths run from actual roots through bends to a single fine tip.
// Small closed highlight fibres occupy only a few local bends, as in the SWF.
function lock(name,d,flow,sections,grain){
  const split=sections.map(([q,width],j)=>{
    const out=[];
    for(let i=0;i<9;i++){
      const o=(i-4)*width/8,w=[.035,.06,.08,.045,.07,.1,.04,.055,.03][i];
      out.push(p(`M${q[0]+o*.35} ${q[1]}C${q[2]+o+w} ${q[3]} ${q[4]+o*.8+w} ${q[5]} ${q[6]+o*.2} ${q[7]}C${q[4]+o*.8-w} ${q[5]} ${q[2]+o-w} ${q[3]} ${q[0]+o*.35} ${q[1]}Z`,[light,shade,'#91a3cd',ink,light,mid,shade,'#b7c6e5',shade][(i+j)%9],'none',0,`opacity="${i%3===0?.7:.54}"`));
    }return out.join('');
  }).join('');
  const detail=sections.map(([q],i)=>`<g transform="translate(${q[0]-53} ${q[1]-47})" opacity=".27">${grain}</g>`).join('');
  return g(name,p(d,mid,ink,.19)+clip(name,d,p(flow,shade,'none',0,'opacity=".65"')+detail+split));
}
export async function qwenHair(oldFront,repo){
  const native=await source(repo);
  const back=[
    lock('left-inner-wave','M57 38C50 54 57 68 49 82C39 98 48 112 40 127Q34 138 29 140C35 131 34 123 39 115C45 104 39 95 45 82C52 67 49 52 54 40Z','M54 47Q49 62 50 71C50 83 41 89 43 100Q48 114 39 126L34 134Q41 126 40 117C45 106 40 98 46 85Q55 66 54 47Z',[[[54,49,49,65,54,71,47,87],4.4],[[46,89,37,105,47,112,37,131],4.7]],native.grain),
    lock('left-outward-open-curl','M48 75C39 83 29 85 28 95C25 106 38 112 33 122C29 130 19 132 22 142Q22 145 25 147Q19 144 19 139C18 128 32 125 30 117C29 110 23 106 25 97C26 85 39 82 45 75Z','M44 80Q29 87 27 96C24 108 37 111 32 122Q29 128 24 131C30 129 36 125 35 118C34 110 27 105 29 97Q30 87 44 80Z',[[[43,81,28,87,25,100,32,112],3.5],[[31,114,37,125,18,130,22,141],2.3]],native.grain),
    lock('left-separated-tip','M41 109C33 117 41 125 36 134C32 142 25 145 25 153Q24 148 26 144C29 139 35 135 35 129Q32 119 38 111Z','M38 116Q35 122 37 127Q39 136 30 143Q35 138 35 132C37 125 34 121 38 116Z',[[[38,115,34,124,41,133,27,147],2]],native.grain),
    lock('right-swept-wave','M83 38C92 52 85 65 96 80C109 96 104 106 99 115C94 125 105 133 107 140Q110 147 105 152C106 144 101 141 99 138C91 128 91 123 95 112C103 97 94 89 90 80C83 66 86 52 80 40Z','M85 46Q90 58 89 67Q89 77 98 88C107 100 96 112 96 121Q94 130 103 140Q98 132 98 127C96 119 101 111 102 102Q103 92 95 82Q85 66 85 46Z',[[[85,49,91,65,87,73,98,88],4.6],[[100,90,109,105,89,115,98,131],5],[[98,132,98,138,109,143,106,149],2.5]],native.grain),
    lock('right-open-returning-curl','M96 75C101 84 114 87 116 96C119 107 108 112 108 122Q107 131 117 134Q122 136 120 142C120 137 114 138 111 135C103 130 102 125 105 117C109 108 115 106 113 98Q111 88 97 80Z','M101 83Q114 90 114 99Q117 106 109 114Q104 121 108 128Q105 122 111 114Q120 106 116 98Q115 90 101 83Z',[[[102,85,116,90,118,103,109,113],3.1],[[108,114,101,124,110,134,119,138],2.3]],native.grain),
  ].join('');
  // Only the original crown/fringe remains; no legacy side-falls or scalp cap.
  const crown=clip('crown-cut','M0 0H140V43H94Q90 48 88 53L86 57Q85 51 82 47H60Q59 50 57.4 53.2Q55 50 54 46.5Q51 49.7 48 51.5Q50 47 48 43H0Z',`<g data-source="1014731-482.swf">${native.crown}</g>`);
  const temple=lock('left-cheek-wisp','M55 44C51 55 53 64 50 73Q47 81 50 87Q45 82 47 75C50 65 49 55 52 46Z','M53 49Q50 61 51 67Q51 74 48 80Q51 75 52 68Q51 57 53 49Z',[[[53,49,49,63,54,69,48,80],2.3]],native.grain);
  const braidRoot=g('braid-swept-temple',p('M83 43Q88 45 87 52L85 57L82 56Q85 50 81 46Z',mid,ink,.16)+p('M83 45Q87 48 84 54L84 56Q88 50 85 46Z',light)+p('M83 47Q85 50 83 54','none',shade,.13));
  const braidNodes=[[86.4,53,2.7],[86.3,59.2,2.8],[87.2,65.1,2.6],[86.9,71.2,2.75],[88,77,2.65],[87.4,83.1,2.55],[87.5,89,2.45],[87.2,95.1,2.2]];
  const braidLinks=braidNodes.map(([x,y,r],i)=>{
    // The two interlaced strands have round contact surfaces and unequal
    // root/end widths. Fibre strokes turn with the weaving direction.
    const a=`M${x-.6} ${y}C${x-r-1.4} ${y-.3} ${x-r-1.1} ${y+2.1} ${x-1.1} ${y+4.5}C${x-.4} ${y+5.4} ${x+.5} ${y+6.2} ${x+1.6} ${y+6.8}C${x+.6} ${y+4.9} ${x+.8} ${y+2.2} ${x+1} ${y+1}Z`;
    const b=`M${x+.4} ${y+.7}C${x+r+1.5} ${y-.3} ${x+r+1.6} ${y+2.2} ${x+1.2} ${y+4.5}C${x+.3} ${y+5.5} ${x-.4} ${y+6.1} ${x-1.5} ${y+6.8}C${x-.8} ${y+5.2} ${x-.7} ${y+3.6} ${x-.7} ${y+2.2}Z`;
    const shine=`M${x-r+.1} ${y+.6}C${x-r-.7} ${y+2} ${x-1.8} ${y+3.4} ${x+.2} ${y+5.4}C${x-1.7} ${y+4.2} ${x-r-1} ${y+2.6} ${x-r+.1} ${y+.6}Z`;
    return g('woven-link-'+i,p(a,mid,ink,.15)+p(b,i%3===1?'#7889b7':'#7d8dbc',ink,.15)+p(shine,light,'none',0,'opacity=".75"')+
      p(`M${x+r-.1} ${y+1.1}C${x+r+.7} ${y+2.1} ${x+r-.2} ${y+3.3} ${x+.5} ${y+4.8}L${x+1.2} ${y+5.4}C${x+r+1.3} ${y+3.3} ${x+r+1.2} ${y+1.4} ${x+r-.1} ${y+1.1}Z`,shade)+
      [0,.4,.85,1.25].map(o=>p(`M${x-r+.1+o*.45} ${y+.7+o*.25}C${x-r-.6+o*.65} ${y+2.1} ${x-2+o*.6} ${y+3.9} ${x+.2+o*.2} ${y+5.7-o*.2}M${x+1.5+o*.35} ${y+1}C${x+r+.6-o*.25} ${y+1.1} ${x+r+.2-o*.2} ${y+2.9} ${x+.8+o*.18} ${y+4.7}`,'none',o===0?'#b6c6e4':i%2?shade:'#97a8ce',.08)).join('')+
      p(`M${x-.35} ${y+5.3}Q${x+.15} ${y+6} ${x+1} ${y+6.3}`,'none','#43547d',.11));
  }).join('');
  const braid=braidRoot+braidLinks+component(oldFront,'braid-tie-and-loose-tail').replace(/url\(#qwen-hair\)/g,mid).replace(/url\(#qwen-hair-gloss\)/g,light);
  const flyaways=g('unfilled-flyaway-tips',p('M44 87Q30 91 28 103M28 127Q17 132 21 140M102 82Q116 86 118 98M112 121Q111 130 121 134','none',shade,.14));
  const fringe=g('fringe-root-turns-and-fine-cheek-curl',
    p('M65 21.9C62.4 25 61.8 29.4 63.7 33.5C61 31.7 60.3 27.8 62.1 24.4Z','#52638f','none',0,'opacity=".48"')+
    p('M67.6 21.9C65.3 26.2 68.8 31.4 72.4 34.8C69.9 33.5 67.1 30.8 66.3 28.3C65.7 26.2 66.1 23.8 67.6 21.9Z','#b2c1e0','none',0,'opacity=".61"')+
    p('M74.7 25.1C76.8 28.4 80.9 30.5 83.1 33.3C81.3 32.9 78.2 31.4 76.7 29.9Z','#52638f','none',0,'opacity=".45"')+
    p('M55.3 42.8C52.9 46.2 52.6 50.6 54.8 53.5C56.8 56.2 56.1 59.4 53.8 60.9C55.2 58.2 55.1 56.6 53.5 54.7C50.5 50.9 51.9 46.3 55.3 42.8Z',mid,ink,.13)+
    p('M54.8 45.1C53 48.7 53.3 50.6 54.5 52.6M53.7 55.3Q56 58 54.3 59.8','none',light,.1)+
    p('M61.4 24.4C58.8 28.1 59.6 32.3 60.8 35.1M63.1 23.2C61.1 27.1 62.5 31.4 64.3 34.2M68.6 23C67.6 27 71 31.2 74.8 34.2M69.5 23.7C69.2 27.3 72.6 31.2 76.3 33.9','none','#c6d1e9',.1));
  return {back:native.library+back+flyaways,front:native.library+crown+temple+fringe+g('shoulder-braid',braid)};
}

import fs from 'node:fs/promises';
import path from 'node:path';
import {namespace,strip} from '../fashion-character.mjs';

// Copper hair follows Claude's waist/upper-skirt silhouette. The closed SWF
// fibres are clipped inside separate tresses, never used as an underpainting.
const c={ink:'#8d4b2b',deep:'#a35c32',mid:'#cc8048',warm:'#df9a5d',light:'#f3ba81'};
const p=(d,fill,stroke='none',w=.15,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const g=(name,s)=>`<g data-component="claude-hair-v3-${name}">${s}</g>`;
const clip=(name,d,s)=>`<defs><clipPath id="claude-hair-v2-${name}"><path d="${d}"/></clipPath></defs><g clip-path="url(#claude-hair-v2-${name})">${s}</g>`;
let cache;
async function native(repo){
  if(cache)return cache;
  let s=strip(await fs.readFile(path.join(repo,'../qq-show-fashion/fashion/extracted/1014731-482.swf/frames/1.svg'),'utf8'));
  s=s.replace(/#[a-f\d]{6}/gi,v=>{const [r,g,b]=[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)),y=(r*.213+g*.715+b*.072)/255;return y<.18?c.ink:y<.4?c.deep:y<.63?c.mid:y<.83?c.warm:c.light;});
  const crown=namespace(s,'claude-hair-v2-native-crown');let n=0;
  const fine=namespace(s.replace(/<path\b[^>]*\/>/g,v=>n++<2?'':v),'claude-hair-v2-native-fine');
  let defs='';const draw=fine.replace(/<defs\b[^>]*>([\s\S]*?)<\/defs>/g,(_,v)=>{defs+=v;return '';});
  cache={crown,library:`<defs>${defs}<g id="claude-hair-v2-fibre-library">${draw}</g></defs>`};return cache;
}
function fibres(sections){
  return sections.map(([q,width],j)=>[-.92,-.64,-.35,-.07,.2,.43,.7,.95].map((f,i)=>{
    const o=f*width*.43,w=[.06,.09,.045,.11,.075,.055,.1,.04][i],a=q[0]+o*.35,b=q[2]+o,z=q[4]+o*.8,e=q[6]+o*.15;
    return p(`M${a} ${q[1]}C${b+w} ${q[3]} ${z+w} ${q[5]} ${e} ${q[7]}C${z-w} ${q[5]} ${b-w} ${q[3]} ${a} ${q[1]}Z`,[c.light,c.deep,c.warm,c.ink,c.light,c.mid,c.deep,c.warm][(i+j)%8],'none',0,`opacity="${i%3===0?.74:.6}"`);
  }).join('')).join('');
}
function lock(name,outline,shade,sections){
  const detail=sections.map(([q],i)=>`<g data-source="1014731-482.swf" transform="translate(${q[0]-54} ${q[1]-48})" opacity="${i%2?.2:.26}"><use xlink:href="#claude-hair-v2-fibre-library"/></g>`).join('');
  return g(name,p(outline,c.mid,c.ink,.18)+clip(name,outline,p(shade,c.deep,'none',0,'opacity=".58"')+detail+fibres(sections)));
}
export async function claudeHair(repo){
  const n=await native(repo);
  const back=n.library+[
    lock('left-main-fall','M56 35C49 48 53 63 48 78C44 92 38 102 39 115Q41 130 32 140Q27 147 23 148C30 139 30 132 33 124C37 114 33 108 37 97C41 82 48 65 50 46L53 36Z','M53 43Q48 61 49 71C49 85 40 99 38 110Q40 122 34 132Q37 123 36 117C34 106 41 92 44 83Q51 64 51 49Z',[[[52,46,49,62,52,71,46,87],4.2],[[44,88,38,102,42,116,34,132],4.8],[[33,132,31,139,28,145,24,147],2.1]]),
    lock('left-outward-wisp','M44 78C35 85 29 94 30 104C32 115 27 121 21 127Q16 134 21 140Q14 135 17 129C20 122 28 119 27 110C25 98 29 88 40 80Z','M40 83Q28 93 29 103C32 115 25 122 21 126Q28 122 30 117C34 107 28 102 32 94Q35 88 40 83Z',[[[40,83,29,90,26,103,30,111],3.4],[[29,112,32,124,14,127,19,137],2.4]]),
    lock('left-inner-taper','M54 65Q50 82 50 96C52 110 47 123 41 128Q47 116 46 109C45 96 48 80 51 67Z','M51 74Q48 91 49 99Q52 114 45 123Q48 115 47 106Q47 88 51 74Z',[[[51,75,47,91,52,108,44,122],2.7]]),
    lock('right-main-fall','M82 35C91 47 86 63 93 80C99 94 101 104 100 115C98 129 109 136 110 145Q110 150 107 153Q107 146 103 141C94 133 93 126 95 115C96 102 89 90 87 79C83 63 83 51 79 38Z','M84 45Q88 57 88 66Q88 81 95 94C100 106 96 115 97 124Q97 134 106 143Q102 136 101 131Q97 122 99 113C101 100 94 90 91 79Q86 62 84 45Z',[[[84,47,88,61,86,73,93,88],4.2],[[94,89,103,105,92,117,98,132],4.5],[[99,133,101,140,110,144,108,151],2.3]]),
    lock('right-outward-open-curl','M94 83C105 91 115 101 112 113C110 124 104 125 106 134Q108 143 117 146C108 146 101 139 102 131C103 122 111 118 109 108Q109 97 93 88Z','M99 90Q113 101 110 111C108 122 103 126 104 132Q107 122 111 118Q117 105 106 95Z',[[[100,91,114,101,114,113,106,124],3.5],[[105,125,101,136,109,144,116,146],2.3]]),
    lock('right-separated-tip','M102 116C115 123 119 136 113 144Q110 149 111 154C106 148 110 141 112 137Q114 126 101 120Z','M105 122Q116 129 114 137L111 144Q117 136 115 132Q113 126 105 122Z',[[[106,123,117,130,116,139,111,149],2.3]])
  ].join('');
  // Crop only the crown/fringe from the archive: legacy long side plates are
  // deliberately absent. No closed shape spans the rear skull or neck.
  const crown=clip('archive-crown','M0 0H140V43H94Q90 48 88 53L86 57Q85 51 82 47H60Q59 50 57.4 53.2Q55 50 54 46.5Q51 49.7 48 51.5Q50 47 48 43H0Z',`<g data-source="1014731-482.swf">${n.crown}</g>`);
  // Separately tapered fringe follows the arch of the forehead. The lower
  // Forehead locks end above the native brow. The short temple curls sit at
  // the outside of the cheek, preserving the original eyes and expression.
  const fringe=[
    lock('copper-centre-fringe','M65.3 26.7C62.8 29.3 63.2 35.6 67.8 42.7Q69.5 44.9 70.5 45.5C66.5 44.2 62.3 39.3 61.2 35C60.5 31.7 62.1 28.3 65.3 26.7Z','M63.4 29.2C62.8 33.7 65.2 40.1 68.8 43.7C64.8 41.1 61.9 36.5 62.2 33Q62.4 30.5 63.4 29.2Z',[[[64,28.6,61.3,34,65.2,40.6,69.6,44.8],3.5]]),
    lock('swept-right-fringe','M66.7 26.2C72.4 27.5 76.8 32.2 79.9 37.3C82.4 41.2 83.5 44.7 86.2 47.3C81.1 46.1 77 41.4 73.8 38.9C70 35.6 67.2 31.4 66.7 26.2Z','M68.6 28.4C70.6 33.1 74.8 37.7 78.2 40C80.7 41.9 82 44.4 84.6 46.1C81.2 45.1 77 40.8 74.8 39.1C71.2 36.2 68.9 32.8 68.6 28.4Z',[[[68.5,27.7,69,33.4,78.5,40.1,84.6,46.2],4.5]]),
    lock('left-forehead-taper','M61.5 29.1C58.1 33.5 57.8 39.1 58.5 44.4Q58.8 47.2 59.6 49.3C56.2 46.8 55.9 41.9 56.9 37.1C57.8 33.4 59.4 30.9 61.5 29.1Z','M58.8 34.3C57.1 40 57.2 44.4 58.7 47.7C56.3 45.2 56.7 39.9 58.8 34.3Z',[[[60.2,30.9,56.4,36,57.4,45.8,59,48.5],2]]),
    lock('left-soft-cheek-curl','M54.8 40.9C52.3 46.1 52.1 51.7 55.1 54.3C56.7 56 55.2 58.6 51.6 59.2C54.4 57.8 54.8 56.6 53.2 55.5C49.4 52.8 51.2 45.6 54.8 40.9Z','M52.6 47.1C51.3 51.6 52.6 53.6 54.6 55.1Q56.3 57.2 53 58.5C55 56.8 54.5 56.2 53.3 55.3C51 53.7 51.3 50.3 52.6 47.1Z',[[[53.5,43.9,49.3,52.7,58.3,56.4,52.3,58.9],1.8]]),
    lock('right-temple-curl','M84 41C86.6 44.3 87.6 49 85.5 52.7Q84.4 54.7 82.7 55.7C83.9 52.7 84.1 50.2 83.1 47.2Z','M84.8 43.9Q88 49.6 84 53.7Q86.7 49.9 84.8 43.9Z',[[[84.5,43.2,87,48.5,84.3,51.5,83.5,54.3],1.6]])
  ].map((s,i)=>i<3?`<g transform="matrix(1 0 0 .62 0 6.4)">${s}</g>`:s).join('');
  const left=lock('left-face-framing-lock','M55 43C51 56 54 67 52 81C50 95 52 106 47 116Q44 120 42 121C47 112 46 105 47 95C49 80 49 64 51 48Z','M53 49Q50 64 51 74C52 87 48 98 49 106Q50 113 45 119Q48 112 47 107Q47 90 50 78Q52 64 53 49Z',[[[53,50,49,66,54,80,50,96],2.8],[[50,97,49,107,49,114,44,120],2.1]]);
  const right=lock('right-face-framing-lock','M83 43C87 57 82 73 85 87C88 100 84 109 90 120Q92 123 94 124C86 123 81 113 81 104C84 91 80 81 80 68Q83 53 80 46Z','M83 51Q86 63 82 75C81 88 85 95 84 104Q82 116 90 121Q84 114 85 106Q87 93 83 82Q81 70 84 62Z',[[[83,52,87,65,80,77,84,92],2.9],[[84,93,86,103,81,115,91,122],2.5]]);
  const loose=g('fine-open-flyaways',p('M47 80Q35 86 31 96M26 118Q17 123 17 130M34 132Q29 145 20 149M98 88Q113 94 115 106M112 124Q121 135 117 145M105 143Q106 151 112 155','none',c.deep,.12));
  return {back:back+loose,front:n.library+crown+fringe+left+right};
}

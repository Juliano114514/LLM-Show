import {refineGlmAnatomy} from './glm-anatomy.mjs';
// GLM-only authored fashion pass. References are the actual archived SWF paths
// and their rendered frames, not a raster contour or a whole-character filter.
export const refinement={
  id:'glm',revision:'anatomy-curve-pass-3',
  sources:['1026875-402.swf','1026875-482.swf','1014731-482.swf','1000017-448.swf','1001072-442.swf','1016979-421.swf','1017617-421.swf','1012663-421.swf','1001634-476.swf','1023350-421.swf','1023351-421.swf','1023352-421.swf'],
  changes:[
    'Newly drew the complete neck, torso, shoulders, arms and legs for both poses; the body contains no archived body geometry or source drawing references. Rebuilt the chin-touch hand, book-cradling palm and four curved fingers, together with curved white sleeves and restrained directional folds.',
    'Retained the archived fine curved fringe and tiny unequal tips; added only enclosed narrow fibre planes, varied fine curved strands and short broken cool reflections, avoiding broad dark replacement plates or a serrated fringe edge.',
    'Rebuilt the blue-black straight hair with four separate rear tresses, two fine front locks and unequal individual tips ending around the upper skirt; removed the redundant scalp cap, overlapping floor-length lengths and continuous gradient bands, retaining the archived fine crown with local enclosed SWF-style colour facets and open air between the strands.',
    'Rebuilt the layered black-and-white skirt, pleated ivory underskirt, asymmetric turned drapes, soft lower flounce, local silver embroidery and a suspended Z/ribbon chain.',
    'Refined the white shirt with local elbow/waist compression planes, scalloped cuffs, tiny seams and folded lace without moving the approved chin-hand or book-cradling anchors.',
    'Added pressed silver book edges, small bell and fox-ear planes, fur-tip detail and local boot reflections, keeping the original face, sleepy closed-mouth expression and crossed-foot pose.'
  ]
};
const p=(d,f,s='none',w=.28,extra='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const l=(d,c,w=.2,extra='')=>p(d,'none',c,w,extra);
const g=(name,s,tf='')=>`<g data-component="glm-pass-${name}"${tf?` transform="${tf}"`:''}>${s}</g>`;
const clip=(id,s,d)=>`<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${id})">${s}</g>`;
const C={ink:'#292b38',deep:'#151b28',black:'#222735',mid:'#424c60',dim:'#616b7d',silver:'#b4bbc9',white:'#fffdfd',ivory:'#f3f3fa',fold:'#cdd1df',shadow:'#a8afc4'};

function backHair(){
  // 1026875/482 draws local enclosed colour facets within a few main locks.
  // These rear locks have their own silhouette; there is no scalp-to-hem sheet
  // and no second copy of the same long lock underneath the front hair.
  const ink='#0d1421',base='#182130',mid='#2e3b52',light='#53627b';
  const lock=(name,d,shade,facets,fine)=>g(name,p(d,base,ink,.2)+p(shade,'#0b1220')+facets.map(([d,c])=>p(d,c)).join('')+l(fine,'#64738c',.12));
  return lock('rear-left-outer-separated-tress',
    'M54.5 42.4C50.2 58.6 48.6 75.8 46.7 91.8Q44.2 112.5 36.6 129.9Q33.4 137.1 28.9 142.7C35.4 139.1 39.8 132.1 42.6 124.2Q49.1 107.3 50.4 91.7Q52.2 67.9 56.8 44.9Z',
    'M55.5 47Q51.3 71.4 49.4 92.8Q47.6 115.4 39.8 131.8Q36.5 137.3 32.5 140.3Q39.5 132.6 41.2 125Q46 109 47.1 94Q49.7 66.8 55.5 47Z',
    [['M53 51.9Q49.7 70.4 48.7 87.7Q49.8 79.7 50.3 72.4Q50.9 63.4 53 51.9Z',mid],
     ['M47.4 94.3Q45.1 113.4 39.9 126Q44.5 118.6 46.7 106.6Q47.4 101.6 47.4 94.3Z',mid],
     ['M45.5 107.4Q43.9 115.6 42.2 119.1Q43.4 115.1 44.4 111.4Z',light],
     ['M38.5 130Q35.1 137.5 31.2 140.6Q35.7 137.5 38.9 133.1Z','#35435a']],
    'M52.4 55.8Q50.1 69.4 49.2 80.4M46.7 97.4Q44.2 114.9 40.3 123.6M38.5 130.4Q36.2 135.5 33.6 138.2')+
    lock('rear-left-inner-forked-tress',
    'M56.2 44.1Q53.3 64.9 53.4 81.4Q52.9 101.4 49.1 115.9Q46.6 128.1 40.6 137.3Q45.7 133.6 49.2 125.9Q51.7 119.1 53 110.1Q55.6 96.3 55.9 81.7Q55.7 62.4 58.1 46Z',
    'M56.6 51.7Q54.1 76.9 54.5 86.9Q53.9 105.7 50.3 118.2Q48.4 129.8 42.8 135Q48.7 126.8 49.4 119.6Q53.9 98.2 53.9 83.8Q53.6 66.7 56.6 51.7Z',
    [['M55.2 57.3Q53.6 70 54.2 81.3L54.7 87.7Q54.6 71.8 55.2 57.3Z',mid],
     ['M53.9 92.5Q53.2 105 50.7 115.8L49.9 123.1Q53.8 111.7 54.2 100.9Z','#3a4962'],
     ['M50.2 118.9Q47.8 130.8 43.9 134.2Q48.8 129.9 51.1 122.2Z',mid]],
    'M54.6 60.1Q53.9 70.5 54.2 76.9M53.7 97.5Q52.8 108.6 51 114.2M48.4 126.4L45.2 132.6')+
    lock('rear-right-outer-separated-tress',
    'M84.9 42.3Q88.6 54.4 89.8 72.7Q90.8 94.8 96.5 113.8Q101 131.6 110.7 143.5Q103.5 140.4 98 130.4Q92.1 118.9 89.6 104.9Q86.9 92.7 86.4 75.7Q85.9 58 82.8 46Z',
    'M84.2 46.8Q87.8 63.4 87.9 77.1Q89.4 105 97 125.9Q101.5 137.6 108 142.1Q98.8 133.9 95.2 119.4Q89.7 100.7 88.8 78Q88 59.7 84.2 46.8Z',
    [['M86.7 54.9Q89.2 70.7 89.7 84.9Q88.5 77.1 88.4 72.4Q88 61.6 86.7 54.9Z',mid],
     ['M90.9 95.4Q93.1 110.9 97.4 121.9Q93.2 114.3 91.9 105.6Z','#35435d'],
     ['M95.8 116.6Q98 126.8 101.4 132Q98.3 128.3 96.5 122.7Z',light],
     ['M102 134.8Q105.2 140.1 108.7 142.1Q105.5 139.2 103.9 135.8Z',mid]],
    'M87.6 57.9Q89.4 71.3 89.4 80.1M91.5 98.1Q93.1 110.4 96.5 119.2M99.6 129.3Q102.5 136 106.4 139.8')+
    lock('rear-right-inner-forked-tress',
    'M83.3 44.8Q86 65.1 84.6 82.3Q84.1 100 88.5 114.1Q91 129.1 97.4 137.1Q91.7 135.1 88.4 125.9Q84 113.1 82.7 101.8Q81.4 89.3 82.7 76.7Q83.5 60.6 81.2 46.8Z',
    'M82.9 50.9Q85.4 69.1 83.6 83.4Q83.5 104.9 88.2 117.5Q90.7 129.9 94.6 134.8Q89.2 129.2 87.3 119.3Q82.5 104.5 82.5 88.8Q83.7 70.2 82.9 50.9Z',
    [['M84 58.6Q85.2 69.4 84.5 80.9Q84.3 87.7 84.8 92.6Q83.8 87.7 83.8 80.8Q84.6 68.7 84 58.6Z',mid],
     ['M85.3 98.8Q86.6 110.6 89.3 119.1Q90.5 125.9 93.2 130.8Q90.1 128 88.9 121.2Q86 111.4 85.3 98.8Z','#3b4860']],
    'M84.1 62.8Q84.7 71.4 84.2 77.2M86.3 106.1Q87.6 115 89.9 120.7M91.1 126.1L93.3 131.2')+
    g('rear-fine-free-terminal-strands',
      l('M49.6 79.7Q47.2 101.2 42.8 114.2Q36.1 130.9 27.1 137.4','#1b2436',.27)+
      l('M48.7 87.8Q45.7 108.3 41.3 118.1Q35.1 135.7 28.8 141.6','#56667e',.12)+
      l('M51.2 107.6Q49 125.1 43 136.2Q40.1 141.7 35.4 146.1','#1a2334',.3)+
      l('M48.2 123.5Q43.8 140 37.1 146.9','#3e4c64',.14)+
      l('M89.5 84.6Q92.7 103.8 99.4 115.6Q107.7 127.8 108.7 137.1Q109 143.8 105.7 147.6','#182031',.3)+
      l('M96.1 109.4Q104.9 123.6 107.7 134.9M108 140.6Q107.7 144.3 106.5 146.3','#5c6b84',.12)+
      l('M90.9 113.6Q95.3 134.9 104.1 147.5Q107.1 152 111 153.9','#1b2638',.24));
}

// The archive crown keeps its original tiny Flash facets. Long locks are
// authored separately, so an old broad side ribbon cannot read as a cape.
function componentMarkup(markup,name){
  const start=markup.indexOf(`<g data-component="${name}"`);
  if(start<0)throw new Error(`GLM missing source component ${name}`);
  const tags=/<\/?g\b[^>]*>/g;tags.lastIndex=start;
  let depth=0,m;
  while((m=tags.exec(markup))){
    depth+=m[0].startsWith('</')?-1:1;
    if(depth===0)return markup.slice(start,tags.lastIndex);
  }
  throw new Error(`GLM unbalanced source component ${name}`);
}
function splitDefinitions(markup){
  let depth=0,start=0,cursor=0,draw='',defs='';
  for(const m of markup.matchAll(/<\/?defs\b[^>]*>/g)){
    const end=m.index+m[0].length;
    if(m[0].startsWith('</')){
      if(--depth<0)throw new Error('GLM unbalanced source definitions');
      if(depth===0){draw+=markup.slice(cursor,start);defs+=markup.slice(start,end);cursor=end;}
    }else if(m[0].endsWith('/>')){
      if(depth===0){draw+=markup.slice(cursor,m.index);defs+=m[0];cursor=end;}
    }else{if(depth===0)start=m.index;depth++;}
  }
  if(depth)throw new Error('GLM unclosed source definitions');
  return {defs,draw:draw+markup.slice(cursor)};
}
function frontHair(original,variant){
  const {defs}=splitDefinitions(original);
  const {draw:crown}=splitDefinitions(componentMarkup(original,'archive-crown-and-fringe'));
  const side=g('left-front-true-single-tress',
    p('M55.6 44.3Q53.6 59.1 54.3 76.9Q54.8 91.8 52.4 104.6Q50.8 117.3 46.4 126.7Q51.1 122.1 53.1 113.7Q56.1 102.1 56.3 89.6Q56.1 67.6 58 46.2Z','#141d2c','#0c1420',.21)+
    p('M56.5 49.8Q54.9 68.6 55.4 82.2Q55.5 96.1 53.9 105Q52.8 117.8 48.8 123.7Q51.8 116.9 52.4 109.9Q55.4 92.4 54.9 81.2Q54.6 65.6 56.5 49.8Z','#2d3b53')+
    p('M55.4 56.4Q54.6 67.4 55.2 75.6L55.8 81.6Q55.7 67.4 55.4 56.4Z','#52617a')+
    p('M55.2 88.2Q55.3 95.7 53.7 103.6L53.1 110Q55.3 102.9 55.8 94.1Z','#45546e')+
    p('M52.3 111Q50.7 120.1 48 123.8Q51.8 119.9 53.2 114.1Z','#0b1220')+
    l('M55.3 56.1Q54.6 64.8 55 71.8M55.3 88.6Q55.1 97.7 54.2 101.1M52.4 112.2Q51.3 117.3 49.9 120.4','#71809a',.12))+
    g('right-front-true-single-tress',
    p('M82.1 43.2Q84.9 58.4 84.2 77.4Q83.8 93.6 86.8 106.8Q88 123.6 95.4 135.4Q90.1 132.1 87.8 124.6Q84.2 113.7 83.9 105.3Q80.8 87 81.7 72.4Q82.2 58.4 80.5 46Z','#161e2d','#0b1320',.21)+
    p('M82.7 49.2Q84.2 64.3 83.2 77.9Q82.8 94.5 85.8 106.9Q87.4 124.1 92.4 131.5Q89 125.3 88.6 119.3Q87.8 112.4 86.4 105.9Q84.1 93.1 84.3 80.1Q85 64.4 82.7 49.2Z','#2d3b53')+
    p('M83.5 57.9Q84.5 67.4 83.9 75.5Q83.5 82.9 84 86.1Q83.1 81.1 83.3 77.6Q84.1 67 83.5 57.9Z','#53617b')+
    p('M85.1 95.9Q86.3 109 87.7 113.5L89.2 122.3Q87.2 116.7 86.7 111.6Q85.6 105.8 85.1 95.9Z','#47566f')+
    p('M89.7 125.2Q91.7 131.4 94.8 134.8Q92.9 133.6 91.4 131.8Z','#101726')+
    l('M83.5 58.4Q84.1 67.3 83.7 72.5M84.4 90.8Q84.5 98.3 85.8 104.9M88.5 119.2Q89.2 125 91.2 128.4','#71819b',.12));
  const flyaway=g('loose-cheek-and-terminal-single-strands',
    l('M54.2 46.8Q50.9 56.4 51.4 64.2Q51.6 69.2 48.9 74.6Q48 76.7 48.4 78.9','#1b2435',.27)+
    l('M52.6 53.1Q51.5 60.8 52.2 64.2Q52.6 67.8 50.3 71.8','#6b7890',.12)+
    l('M55.3 50.5Q51.3 64 48.9 67.3Q45.4 72.3 46.2 79.2Q46.9 83.8 49 86.1','#182333',.22)+
    l('M84.5 48.4Q87.1 63.1 86 71.9Q85.3 79.6 88.1 83.9','#152033',.24)+
    l('M54.5 100.9Q53.7 117.6 47.4 127.2Q44.4 131.6 42.8 133.1','#1f2a3d',.2)+
    l('M86 107.4Q86.8 127.4 94 136.8Q96.9 140.8 99.1 141.6','#202c40',.2));
  return defs+g('crown-and-independent-straight-front-locks',side+flyaway+crown+fringe(),variant==='standard'?'rotate(-6 70 51)':'');
}

function fringe(){
  // The real 1026875 fringe already has the correct soft silhouette and
  // hundreds of unequal tapered fibres. Work within that surface instead of
  // hiding it with a second opaque cap or repeating seven broad lock tips.
  const planes=[
    ['M62.2 23.8C59.6 28.3 58.8 32.6 58.9 36.6C58.4 33.9 59 28.2 61.7 24.5Z','#67758a',.22],
    ['M65.1 23.4C63.5 27.5 62.6 30.4 62.9 33.2C62.2 30.8 62.9 27.3 64.7 23.8Z','#536177',.27],
    ['M67.6 24.1C66.9 28.1 66.3 32.8 66.8 36.2C66 33.4 66.3 28.2 67.4 24.4Z','#45546c',.32],
    ['M70.6 23.4C70.9 26.8 70.1 29.7 70.6 32.9C70 30.8 70.3 26.4 70.3 24Z','#718094',.18],
    ['M73.7 24.5C74.6 27.5 74.2 31.3 74.7 33.9C73.8 31.3 74 28.6 73.4 25Z','#59687f',.24],
    ['M77 25.2C78.6 29.2 78.5 33.2 78.8 36.5C78.1 33.3 78.2 29.8 76.7 25.6Z','#69778b',.19],
    ['M80.3 27.1C81.9 30.6 82.2 34.2 82.3 37.1C81.7 34.7 81.4 31 80 27.5Z','#536279',.26],
    ['M59.6 33.2C59 35.9 59.2 37.9 59.7 39.1C58.9 38.3 58.6 35.6 59.6 33.2Z','#0e1727',.38],
    ['M64.9 34.5C64.7 36.8 65.1 38.8 65.7 39.8C64.8 38.7 64.5 36.5 64.9 34.5Z','#627187',.2],
    ['M72.2 33.7C72.5 36.2 72.8 37.8 73.3 39C72.5 38.2 72 35.5 72.2 33.7Z','#0a1322',.31]
  ].map(([d,c,a])=>p(d,c,'none',0,`opacity="${a}"`)).join('');
  const fibres=[
    ['M61.1 25.6C59.6 28.7 58.8 31.4 58.7 33.2','#8190a4',.065],
    ['M60.4 29.3C59.5 32.6 59.4 34.9 59.7 36.8','#43536c',.095],
    ['M60.9 35.7C60.8 37.3 61 38.5 61.4 39.1','#75859c',.05],
    ['M63.4 24.1C62.6 26 62 28.1 61.9 29.9','#40516c',.105],
    ['M62.5 31.4C62.2 33.2 62.4 35.1 62.8 36.7','#6b7b93',.06],
    ['M64.9 25.8C64.1 28 63.8 30.4 64 32.3','#8490a3',.055],
    ['M64.2 34.7C64.1 36.5 64.4 38.3 64.7 39.1','#33455e',.09],
    ['M66.2 26.1C65.7 28.3 65.4 30.8 65.7 32.6','#4b5d77',.085],
    ['M66.9 34.7C66.9 36.6 67.2 38.4 67.5 39.5','#758198',.045],
    ['M68.1 25.5C67.9 27.7 67.5 29.8 67.7 31.4','#8490a3',.05],
    ['M68.6 33.9C68.4 35.4 68.7 37.5 69.1 38.5','#394d67',.1],
    ['M70.1 25.1C70.4 27 70 29.1 70.2 30.6','#566880',.065],
    ['M70.2 33.6C70.2 35.4 70.5 37 70.9 38.7','#7c8aa0',.05],
    ['M71.9 25.9C72.4 27.7 72.2 29.4 72.5 30.9','#394b64',.11],
    ['M73 33.2C73.1 35.1 73.5 36.6 73.8 37.6','#697b94',.065],
    ['M74.6 26.6C75.1 28.2 74.9 30.1 75.3 31.7','#7e8b9f',.05],
    ['M75.3 34.3C75.5 35.8 75.9 37.1 76.3 38.5','#3a4f6a',.095],
    ['M76.7 26.3C77.7 29 77.8 31.3 77.9 33.5','#556b86',.07],
    ['M78.3 35.2C78.5 36.7 78.8 37.8 79.2 38.6','#7a8b9f',.045],
    ['M78.7 26.9C79.6 29 80 31.3 80.1 33','#3e536c',.095],
    ['M80.4 34.6C80.5 36.1 81 37.5 81.5 38.1','#6d8198',.055],
    ['M81.4 29.2C82.3 31.4 82.7 33.4 82.8 35.8','#4c627c',.075]
  ].map(([d,c,w])=>l(d,c,w)).join('');
  return clip('glm-v3-fringe-local-fibres',g('fine-fringe-curvature-and-broken-reflections',planes+fibres),'M55.8 21.6C62 20.7 74.5 20.9 82.2 25.6L83.1 37.8Q70.5 40.7 57 40.3Z');
}

function hairFibres(){return g('broken-cool-hair-reflections',
  l('M53.1 52.7C51.5 65.8 51.3 73.1 50.4 80.7M49.9 87.2C48.8 98.1 47.4 108.5 43.9 117.9M41.8 123.1C40.6 126.1 39.4 128.7 38 130.8M55.5 65.5C55.2 71.2 55.4 75.8 55.1 80.1M54.8 93.1C54.6 103.5 52.8 111.4 50.5 116.7M86.6 54.5C88.2 63.5 88.5 71.6 88.8 78.1M89.7 91.7C90.7 101.9 93.7 112.5 97.4 120.8M100 126.7C102 130.3 104.2 133.9 106.5 136.7M83.4 66C83.7 71.1 83.2 75.3 83.3 79.2M84.5 94.6C85.2 104 87.4 112.4 88.7 117.4','#8290a7',.095)+
  l('M52.5 54.2C50.7 65 50.3 74.6 49.7 80.9M48.2 94.3C46.7 105.8 44.6 113.3 42.1 118.3M87.7 59C89.3 67.4 89.3 75 89.7 81.5M92 101.6C93.8 110.9 96.5 116.8 99.6 123.2','#3d4c65',.13));}

function diamond(x,y,r=1.4,fill=C.silver){return p(`M${x} ${y-r}L${x+r*.7} ${y} ${x} ${y+r} ${x-r*.7} ${y}Z`,fill,'#68758b',.17)+l(`M${x} ${y-r+.3}L${x} ${y} ${x+r*.43} ${y+.2}`,C.white,.17);}
function bow(x,y,scale=1){return g('satin-bow',p('M0 0Q-5-5-6-1L-5 3Q-2 3 0 0Q3-4 6-2L5 3Q2 3 0 0Z','#242937','#687389',.22)+p('M-.6-.4Q-3-2-4.7-1.3L-4.2.5Q-2.1.8-.6-.4ZM.7-.4Q2.7-2.3 5-1.6L4.2.2Q2.2.8.7-.4Z','#4c566b')+p('M-1.3 1L-3.2 8L-.5 6.4L1 7L1.2 1.3M1.1 1L4.7 7L4.9 4.8L7 5.9L2.5.7Z','#242b3a','#687389',.2)+p('M-1.2-.7L1.2-.6 1.4 1.1-1.3 1.2Z','#a3acbf','#5c6b80',.18),`translate(${x} ${y}) scale(${scale})`);}
function chain(x0,y0,x1,y1,bend=3){
  return g('silver-linked-chain',Array.from({length:13},(_,i)=>{const u=i/12,x=x0+(x1-x0)*u,y=y0+(y1-y0)*u+Math.sin(u*Math.PI)*bend;return `<ellipse cx="${x}" cy="${y}" rx=".78" ry=".42" fill="none" stroke="${i%2?'#8d98ae':'#e8ebf4'}" stroke-width=".2" transform="rotate(${i%2?-35:28} ${x} ${y})"/>`;}).join(''));
}
function hem(){
  const xs=[20,25,30,35,40,45,50,55,60,65,70,75,80,85,90,95,100,105,109];
  const ys=xs.map(x=>201+3.9*Math.sin((x-20)/89*Math.PI));
  let s='';for(let i=0;i<xs.length-1;i++){
    const x=xs[i],n=xs[i+1],y=ys[i],ny=ys[i+1],m=(x+n)/2;
    s+=g('underskirt-ruffle-'+i,p(`M${x} ${y}Q${m} ${y+.7} ${n} ${ny}L${n-.25} ${ny+3.6}Q${m} ${y+5.1} ${x-.35} ${y+3.1}Z`,i%3===0?'#555d71':'#3b4356','#29303f',.18)+p(`M${x+.2} ${y+.3}Q${m-.1} ${y+1.8} ${m-.3} ${y+4.2}L${m+1.1} ${y+4.1}Q${m+.3} ${y+1.3} ${n-.6} ${ny+.4}Z`,'#697286')+l(`M${x-.1} ${y+3}Q${m} ${y+4.6} ${n-.3} ${ny+3.3}`,'#adb6c8',.18));
  }return s;
}

function skirt(variant){
  const sway=variant==='standard'?1.2:0;
  const defs='<defs><linearGradient id="glm-pass-ivory" x1="0" x2="1"><stop stop-color="#d3d7e3"/><stop offset=".35" stop-color="#fffdfd"/><stop offset=".8" stop-color="#f5f4fa"/><stop offset="1" stop-color="#cdd3e0"/></linearGradient></defs>';
  const base=p('M58 96Q70 100 82 96Q89 101 90 114L91 132Q99 168 109 201Q91 208 77 204Q61 210 44 204Q31 207 20 201Q29 173 37 153Q48 123 58 96Z','#1f2532','#232936',.4);
  const folds=[
    ['M57 102Q50 130 42 153L24 200L28 202Q43 169 48 153Q53 128 61 103Z','#465167'],
    ['M53 116Q46 145 39 165L29 199L33 200Q42 176 45 162Q49 141 56 121Z','#313c51'],
    ['M61 102L68 105Q61 133 58 158L52 203L47 202Q54 176 53 161Q55 131 61 102Z','#121c2b'],
    ['M78 102Q79 129 85 150L103 200L107 201L90 151Q84 126 82 103Z','#43516a'],
    ['M83 119Q85 139 92 161L104 197L101 200Q89 171 86 156Q81 134 81 123Z','#151e2f'],
    ['M72 113Q75 141 74 164L82 204L88 203Q80 177 80 161L76 118Z','#4b566c']
  ].map(([d,c])=>p(d,c)).join('');
  const inner=g('pleated-ivory-underlayer',p('M61 101Q67 104 76 102Q72 129 74 150L80 201Q60 207 38 199Q49 166 51 146Q54 119 61 101Z','url(#glm-pass-ivory)','#9aa4b9',.28)+
    p('M61.2 104Q56 129 56.4 149L46.8 200L42.3 199Q52 169 52.7 146Q54 124 61.2 104Z','#c2c9da')+
    p('M64.1 107Q59.7 131 61 151L55 202L51.7 201Q58 174 57.8 151Q57.9 128 64.1 107Z','#e0e3ec')+
    p('M67 108Q64.5 135 66.8 157L65 203L61 203Q63.3 177 62.9 157Q61.3 132 67 108Z','#b5bfd2')+
    p('M70.8 106Q70 130 70.6 150L75.7 201L72.7 202L68.2 151Q67.5 127 70.8 106Z','#e1e6f0')+
    l('M61.7 111Q57.2 138 57.2 155L49.8 197M67.3 116Q64.7 141 66.9 157L64.7 199','#fffefe',.38)+
    l('M40 198Q59 204.4 79.2 200.1M40.8 196Q59 201.6 78.4 198.5','#a6b1c7',.24));
  const left=g('asymmetric-dark-left-drape',p('M58 98L65 103Q59 125 53 140Q47 161 42 180L31 197L22 194Q37 163 42 143Q48 118 58 98Z','#252d3c','#68748a',.3)+p('M59.8 104Q52.8 128 48 147Q44 172 29 194L25.8 193Q38 169 43.2 146Q49 121 59.8 104Z','#3f4c63')+p('M61.8 105Q56.4 128 52.2 141Q47 163 45 174L39.3 184Q45.8 164 48.4 145Q52 125 61.8 105Z','#141d2d')+l('M24 194Q27 196 31 197M45.9 144Q49.3 134 52.4 127','#adb7cb',.2));
  const right=g('white-overlay-and-turned-black-edge',p('M78 99L83 100Q88 124 91 140L101 172Q94 183 83 177Q77 158 74 139L72 118Z','url(#glm-pass-ivory)','#5d6c85',.32)+p('M79.6 104Q82 129 84.3 143L95 174Q91.2 179.6 86.3 177L78.7 147Q75.5 126 76.3 113Z','#d5dce9')+p('M78.1 106Q76.7 126 80 145L88.4 174L85.2 173Q78.4 154 76.9 142Q73.4 119 78.1 106Z','#fdfcff')+p('M82.9 101Q87.8 122 90.1 139L99 171Q95 176 91 175L84.7 151L80.2 127L79.8 106Z','#293245','#53617b',.25)+p('M82.2 108Q85.3 129 87.4 141L95.3 171L94 173Q87.2 155 85.9 143L81.4 115Z','#515e78')+l('M84.2 177Q94.8 182.6 100.5 172M84.6 174.3Q94 179.4 98.6 172.9','#b8c2d4',.22));
  const ribbons=g('long-front-ribbon-and-silver-sign',p('M78 114L80.5 116L86.6 150L86 163L82.3 162.5L79 143Z','#f4f5fa','#9ca9bf',.21)+l('M81.5 136L84.2 158','#242f44',.35)+
    l('M81.5 139.5v3.4m0-3.4 2.1 3.4v-3.4M82.7 146.2l-.8 3.4m.8-3.4 1.4 3.4m-2.1-1.1h1.7M83.1 152.7h2m-1-0v3.2m-1 0h2','#2d3547',.48)+diamond(85.4,166.1,1.4));
  const symbol=g('architectural-apron-mark',l('M55.7 178L61.8 172.9L68.2 178L61.9 183.7ZM55.7 178L61.9 183.7L68.2 178M55.7 185L61.8 190.3L68.2 185M55.7 190.5L61.8 195.4L68.2 190.5','#4b5870',.54)+l('M57.4 178L61.8 174.5L66.5 178M57.5 185L61.8 188.6L66.4 185','#7b87a0',.19)+diamond(61.8,198.1,1.8));
  const silverwork=g('local-silver-thread-embroidery',
    l('M30.8 187Q34.7 184 36.7 178Q39 172 41.7 171M36.7 178Q33.1 178.6 32.1 175.5M38.4 174.4Q41.4 174.7 42.2 171.8M92.3 187Q94.6 190.8 99.8 192M95.1 190Q94.6 186.7 96.9 184.9','#8d9bb4',.18)+
    [[32.1,175.3],[41.9,171.6],[97,184.8]].map(([x,y])=>diamond(x,y,.78,'#c0c7d5')).join('')+
    l('M39 198Q46 201 53 201.9M71 202Q77.4 201.7 81 200.9','#e7eaf2',.17));
  const waist=g('waist-chain-z-and-soft-bow',chain(55,108,77.2,111.3,4.9)+bow(80.4,109.2,.7)+p('M78.4 105.7L83.2 106L83.4 110.5L78.6 110.1Z','#222a39','#a7b2c7',.22)+l('M79.4 107h2.6l-2.3 2.1h2.6','#f0f0f6',.55)+l('M80.4 112.3Q80.9 120 81.9 127.3M83.1 112.5L87.4 137.2','#b4bdcf',.22)+diamond(81.8,125,1.1)+diamond(87.3,138.2,1.4));
  return defs+g('complete-layered-skirt',base+folds+inner+left+right+ribbons+symbol+silverwork+waist+hem(),sway?`matrix(1 0 ${sway/110} 1 ${-sway*96/110} 0)`:'');
}

function cuff(name,x,y,angle,scale=1){
  return g(name,p('M-4-1.8Q-.2-3.4 4.2-1.7L4.9 1.4Q3.8 2.2 3 1.1Q2 3.1.8 1.9Q-.4 3.9-1.7 2.3Q-3.1 3.1-4.4 1.8Z','#f8f7fc','#a8b0c3',.19)+p('M-3.8-.9Q-.3.9 4-.6L4.2.5Q-.2 2.2-3.9.5Z','#cdd3e1')+l('M-3.6 1Q-.1 2.6 4.1.3','#fff',.25)+[-2.9,-1.2,.6,2.4].map((a,i)=>l(`M${a} -.9q${i%2?.4:-.3} 1.1 .1 2`,'#aeb7ca',.14)).join(''),`translate(${x} ${y}) rotate(${angle}) scale(${scale})`);
}
function blouse(variant){
  const neck=g('folded-ruffle-collar',p('M63.2 53.4L65.1 55.2L66.7 54.6L68 57.3L66.2 59L64.8 57.6L63.2 57.9L61.9 55.8Z','#f6f6fc','#9da8be',.18)+p('M73.4 54.4L75 54L76.4 55.4L77.4 54.9L79.1 57.7L77.4 59.8L76 57.8L74.6 58.1Z','#f6f6fc','#9da8be',.18)+p('M64 55.2L65.1 56.4L66.6 56.3L67.4 57.4L66 58L64.7 57L63.4 57.2Z','#d1d7e5')+l('M74.4 55.7Q76.2 56.7 77.3 58.3','#fff',.28));
  if(variant==='standard')return neck+g('blouse-elbow-compression-folds',
    p('M43.4 76.5Q39.6 83.7 41.2 88.2Q43.4 92.1 47.6 89.3Q44.2 90 42.8 86.6Q42.1 82.9 43.4 76.5Z','#b7c0d2')+
    p('M42.8 86.1Q43.6 89.1 46.9 88.2Q44.8 90.7 42.6 88.3L41.8 85.8Z','#fafbff')+
    p('M47.9 69.9Q46.2 77.3 46.1 82.4L48.7 80.1Q48 75.7 49.5 71.6Z','#e3e7f0')+
    p('M91.9 81.3Q93.8 86.4 94.7 89.6Q98.9 95.3 95.7 99.2Q90 103.8 81.2 102.6Q91 105.1 97.1 100.8Q101.1 96.1 96.8 89.1Q95 85.9 91.9 81.3Z','#bdc7da')+
    p('M94.2 91.3Q97.5 95.4 94.7 98.8Q92.4 101.2 87.9 101.8Q95 101.4 97 97.6Q97.9 94.3 94.2 91.3Z','#fcfdff')+
    p('M69 100Q75.9 101.5 83 100.5L79.9 102.2Q73.5 103.1 68.7 101.5Z','#d7deeb')+
    l('M40.9 85.9Q42.8 88.7 45.4 88.1M42 90.5Q44.1 92.6 47.9 90.8M93.4 91.8Q95.5 93.5 98 92.8M92.6 98.9Q96.2 99 98.4 96.5M73.4 101.4Q77 102.1 80.8 101.4','#8797b1',.16)+
    l('M42.6 91.7Q45.6 93.3 48.2 91.4M96.7 99.6Q94.8 101.9 90 102.4','#fff',.26))+
    cuff('chin-wrist-folded-lace',54.8,67.8,18,.78)+cuff('book-wrist-folded-lace',60.2,104.1,32,.82)+
    g('sleeve-cuff-stitching',l('M49.2 64.8Q52.4 66.7 57.7 66.9M57.2 101.4Q60.4 104.4 63 105.3','#75859f',.16));
  return neck+g('standing-shirt-local-volume',p('M47.6 80.3Q44.4 88.4 48.9 97.3L51.7 101.2Q47.3 93 48.4 88.4L50.2 81.4Z','#c5cddd')+p('M84.6 75.2Q88.6 85.7 91.6 92.4Q94.4 95.3 96.2 92.6Q92.3 98 89.1 92.9L83.4 80.5Z','#c7d0e1')+l('M47.4 90.8L50.1 94.2M90.1 89.3Q92.5 92.9 95.2 91.8','#9cabc1',.18))+cuff('standing-lowered-wrist-lace',58.7,116.8,-15,.78)+cuff('standing-raised-wrist-lace',98.1,76.4,-12,.78);
}

function bookSurface(variant){
  const tf=variant==='standard'?'translate(59 88) rotate(10) scale(1.18)':'translate(51 125) rotate(-7)';
  return g('book-pressed-silver-and-leather',p('M-7.1-12.6Q-6.1-5.1-6.7 1.4L-6.8 11.3L-5.4 11.8Q-5 3.9-5.5-2.8Q-6.2-10-5-12.1Z','#5d6b82','none',0,'opacity=".36"')+p('M-6.6-11.5L-6.2 10.2L-5.9 7.7L-5.9-9.4Z','#bdc6d9','none',0,'opacity=".48"')+l('M-5.5-11.8L4.9-11M-5.9 10.8L5.4 11.6','#b5c0d3',.16)+l('M-6.1-10.2q.9-.4 1.2.5M-6 6.8q.9-.3 1.1.8M4-10q.7.4.6 1.2M4.8 9.9q-.9.5-1.5-.2','#899bb7',.13)+diamond(4.6,-10.8,.45,'#d9dfeb')+diamond(-5.9,10.4,.45,'#d9dfeb'),tf);
}

function headDetails(variant){
  const angle=variant==='standard'?-6:0;
  return g('silver-bells-and-fur-points',
    p('M87.4 40.9Q88.1 39.8 89.1 39.8Q88 40.6 87.6 42.2Z','#fff')+
    p('M91.4 41.8Q92.3 40.7 93.4 40.9Q92 41.6 91.7 43.1Z','#fff')+
    p('M90 43.4Q89.5 44.5 88.4 44.3L89.4 43.6Z','#737f97')+
    l('M87.1 41.3Q88.9 39.7 90.5 41.4M91.6 42.2Q93.1 40.6 94.4 42.1','#dae3f1',.19)+
    p('M46 21.1Q50 21.6 53.6 23.7L50.8 23.2L52 24.5L48.7 23.1L49.8 24.3L45.7 22Z','#f6f5fa')+
    p('M94 21.1Q90 21.6 86.4 23.7L89.2 23.2L88 24.5L91.3 23.1L90.2 24.3L94.3 22Z','#f6f5fa')+
    l('M48.8 22.3Q51.2 22.9 53 24M91.2 22.3Q88.8 22.9 87 24','#aebace',.13),angle?`rotate(${angle} 70 51)`:'');
}
function tailSurface(){
  const shape='M110 176L112.5 181L113 178.5L115 184L115.4 181L117 185.6Q114 197 101 204L102.6 202.4L98 205L98.5 203.5Q93 205 89 202C102 196 106 189 106 180L108.1 182.3L108.1 179.4Z';
  const light=p('M111.2 182Q113.5 186 111.3 190.3Q108.4 198.1 99.3 201.5Q106.9 196.3 108.6 189.3L108.5 184.1Z','#e9eaf2')+
    p('M113.6 185.8Q114.9 192.4 105.4 199Q111.7 192 111.2 187Z','#b3bacc')+
    l('M110.6 185.6Q112 191.1 104.7 197.5M107.9 189.5Q105.8 195.6 99.8 199.2M104.2 196Q99.1 200.3 94.9 201.2','#fefeff',.24)+
    l('M111.8 184.1Q114 189.2 110.1 193.7M108.6 193.8Q106.5 196.4 103.8 198.2M101.4 199.3L97.1 201.1','#8e9db7',.14);
  return clip('glm-pass-tail-tip-material',g('short-fur-tip-planes',light),shape);
}
function shoeSurface(variant){
  const a=variant==='standard'?[25,0]:[0,0],b=variant==='standard'?[-13,-7]:[0,0];
  const left=g('left-boot-local-leather',p('M25.4 215.1Q28.8 216.8 33.1 214.3L32.2 215.8Q28.7 218 25.1 216.4Z','#7a879e','none',0,'opacity=".55"')+l('M25.3 216.7Q28.7 218.1 32.7 215.8','#e6ebf5',.2)+l('M29.3 205.4L32.2 206.2M28.9 207L31.6 207.7','#8797b1',.18),`translate(${a[0]} ${a[1]})`);
  const right=g('right-boot-local-leather',p('M82 214.6Q87.2 217.7 91.2 216.3L90.7 217Q86.7 218.6 81.9 215.4Z','#7a879e','none',0,'opacity=".48"')+l('M82.8 216.1Q87 218 90.7 216.7','#e6ebf5',.18)+l('M77.9 207.4L80.6 208.8','#8797b1',.17),`translate(${b[0]} ${b[1]})`);
  return left+right;
}

export async function refine({pieces,variant}){
  const out={...pieces};
  out['back-hair']=backHair()+hairFibres();
  out['front-hair']=frontHair(pieces['front-hair'],variant);
  out.bottom=skirt(variant);
  out.top+=blouse(variant);
  out.prop+=bookSurface(variant);
  out.headwear+=headDetails(variant);
  out.back+=tailSurface();
  out.shoes+=shoeSurface(variant);
  return refineGlmAnatomy(out,variant);
}

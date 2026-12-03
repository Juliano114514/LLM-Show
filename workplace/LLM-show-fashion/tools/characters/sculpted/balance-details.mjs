import {path as p,line as l,group as g,clip,brush,fold,hand,skin,replaceComponent} from '../../fashion-brushwork.mjs';
import {refineGestureContours} from './gesture-contours.mjs';

const S={shadow:'#c9bbd6',deep:'#a99ab9',light:'#fffdfd'};
const cotton={shadow:'#c9d2e1',deep:'#9caec6',light:'#fffefe'};
const linen={shadow:'#ddc7a6',deep:'#b79870',light:'#fffbee'};
const metal=(name,d,c='#c4ad81')=>g(name,l(d,'#65515c',.33)+l(d,c,.17));

function seam(d,c,light){return l(d,c,.16)+l(d,light,.07,'stroke-dasharray=".4 .8"');}
function sprig(id,x,y,s,angle,c){
  const stem='M0 0C-1-4 2-8 0-13C-1-16 1-19 2-22';
  const leaves=[[-.2,-4,-1],[-.3,-8,1],[.4,-12,-1],[-.1,-16,1],[.7,-19,-1]];
  return g(id,l(stem,c,.17)+leaves.map(([a,b,side])=>p(`M${a} ${b}c${side*2.7} -3.6 ${side*5.4} -2.6 ${side*3.9} -.5q${-side*1.1} 1.3 ${-side*3.9} .5Z`,'none',c,.14)).join('')+p('M2-22q-3-4 0-4q3 0 0 4M2-22q-4 0-3-2q1-2 3 2M2-22q4 0 3-2q-1-2-3 2','none',c,.13),`translate(${x} ${y}) rotate(${angle}) scale(${s})`);
}
function weave(id,x,y,w,h,c,angle=0){
  let marks='';
  for(let i=0;i<13;i++){
    const u=w*i/12,offset=(i%3)*.17;
    marks+=l(`M${u} ${offset}q${w*.06} ${h*.42} ${-w*.04} ${h-offset}`,c,.075,`opacity="${.22+(i%4)*.06}"`);
  }
  for(let i=1;i<5;i++)marks+=l(`M0 ${h*i/5}q${w*.46} ${h*.05} ${w} ${-.2}`,c,.07,'opacity=".22"');
  return g(id,marks,`translate(${x} ${y}) rotate(${angle})`);
}

// Torso and neck are one flowing surface. Small unequal shoulder slopes follow
// each gesture; all wrists, garments and feet retain their own native anchors.
function torso(id){
  const data={gpt:[66.3,74.7,54.3,59.8,83.4,61.3,61,79.6,55.8,83.2],deepseek:[66.5,74.8,54.8,60.2,83.1,61.4,60.4,80.1,55.1,84.2],claude:[66.1,74.2,54.7,61.2,83.3,60.5,60.8,79.2,55.9,83.5],grok:[66,74.6,54.2,58.5,82.8,59.7,60.1,80.3,54.8,84.5]};
  const [a,b,lx,ly,rx,ry,wl,wr,hl,hr]=data[id];
  const f=`url(#${id}-new-body-skin)`;
  return g(`${id}-balance-neck-ribcage-pelvis`,
    p(`M${a} 49C${a+1} 52 ${a+1.1} 54.7 ${a-1.8} 56.5C${a-5} 58.4 ${lx+1.4} ${ly-1} ${lx} ${ly}C${lx-3.5} ${ly+2} ${lx-2} 69.7 55.9 75.2C59.3 80.5 ${wl+.5} 86.1 ${wl} 93.2C${wl-.5} 100 ${hl+1} 102.4 ${hl} 109C${hl-1.2} 114.6 62.5 118 69.2 118C76 118 ${hr+1.8} 114.7 ${hr} 109.9C${hr-1} 103.4 ${wr-1.8} 99.9 ${wr} 93.4C${wr+1.4} 85.3 80.4 80.5 83.4 74.7C86.3 69.7 ${rx+2.5} ${ry+1.7} ${rx} ${ry}C80.5 59.4 77.3 58.6 ${b+.4} 56.8C${b-1.7} 55 ${b-1.2} 51.7 ${b} 49.3Z`,f,skin.edge,.24)+
    p(`M${a+.7} 51C${a+1.5} 54.6 ${a+.6} 56.4 64.2 58.1C61.8 59.2 58.7 60 56.7 62.2C60.6 60.6 64 60.7 67.1 58.9C69 56.7 68.7 54.2 68 51Z`,skin.light)+
    p(`M${b-1.8} 51C71.4 54.9 72.5 57 75 58.4L78.7 60.7C74.4 60 71.6 58.8 70.8 56.8L71.4 51Z`,'#f5c6ab')+
    p('M58 68.6C58.6 75.6 63.2 80.1 63.7 85.3C64.4 90.7 63 94 62.5 98.8C61.1 94.2 62.6 89 61.2 84.9C59.4 80 56.8 73.7 58 68.6Z',skin.light)+
    p('M80.4 68.9C82 76.2 76.8 81.6 76.9 88.7C77 95.8 79.7 99.9 80.2 104.7C77.2 100.1 74.7 95.1 75.3 89C75.4 81.8 80.2 76.5 80.4 68.9Z','#f7c4a5')+
    l('M59.8 61.6C63.2 60.6 66 60.1 68.4 61M72 61C75.2 60.3 78.2 61.5 80.4 62.5M69.7 63.1q-.6 1.9-.2 3.5',skin.deep,.13));
}
function neck(id,d,light,shade,creases){return hand(id,d,p(light,skin.light)+p(shade,'#f3c3a6'),creases);}

function openCloudHand(){return hand('gpt-balance-soft-cloud-hand',
  'M114.6 74.4C117 73 118.7 72.6 120 70.8C121.1 69.5 121.5 67.6 122.2 66.3C122.8 65.4 123.7 65.7 123.4 66.7L122.6 70.4C124.2 69.5 126.4 67.6 127.7 66.8C128.7 66.1 129.4 66.9 128.5 67.7L124.8 71C126 70.6 127.8 69.5 129.1 69C130.1 68.6 130.5 69.5 129.5 70.1L125.2 72.5C126.7 72.2 127.9 71.6 129 71.5C130 71.4 130.1 72.3 129.2 72.6L124.9 74.2C126.2 74.1 127 73.9 127.8 73.9C128.8 73.9 128.7 74.7 127.8 75C126.3 75.5 124.3 75.8 122.6 76.2C120.8 76.9 119 77.5 117.2 77.5Z',
  p('M117.2 74.3C119.5 74.1 121 72.9 122.4 71.9C121.8 73.9 120.5 75.3 118.1 75.9Z',skin.light)+p('M120.9 70.1C120.6 71.6 121.5 72.3 122.2 72.7C120.4 72.5 119.6 73.1 118.7 73.5Z',skin.shadow),
  'M119.3 73.6C120.8 72.4 121.5 72.6 122.5 73.1M121 75.1l1.6-.7M125.9 69.4l.7-.6M126.1 72l.8-.4');}

function gpt(out,v){
  out.top+=g('gpt-balance-curved-pearl-relief',
    fold('gpt-balance-left-bodice-satin',[[61.2,65.5,0],[62,71,.55],[65.6,75.5,.75],[67.5,77,0]],S)+
    fold('gpt-balance-right-bodice-satin',[[77.8,64.5,0],[78.5,70.4,.5],[75.3,75.5,.6],[74,78,0]],S)+
    seam('M61.8 84.9C66.2 88.7 73.3 88.5 78.8 84.3','#baa9c8','#fff')+
    weave('gpt-bodice-satin-warp',63.5,80,3,5,'#b5a3c5',-9));
  out.bottom+=g('gpt-balance-silver-vines',sprig('gpt-thread-left',36.6,186,.68,-17,'#b5a4c5')+sprig('gpt-thread-right',88.3,189,.68,16,'#b2a0c2')+weave('gpt-satin-warp',47,155,3.2,11,'#b09bbf',17));
  out.headwear+=g('gpt-balance-horn-turns',l('M52.1 13.5C53.3 16.4 54.5 17.4 56.1 18.2M52.9 17.4C54.2 19.4 55.5 20.3 57 20.6M84.6 13.1C83.7 15.2 82.7 16.6 81.3 17.9M84 17C83 18.6 81.4 19.9 80 20.5','#fffdfd',.28));
  if(v==='standard')out.hands=replaceComponent(out.hands,'gpt-sculpt-supinated-palm',openCloudHand());
}

function deepseek(out,v){
  out.top+=g('deepseek-balance-cotton-pintucks',
    fold('deepseek-balance-bib-waist',[[61,79,0],[63.8,84,.65],[70,85.5,.9],[78,82,0]],cotton)+
    seam('M62.5 63.8C63.9 70 63 76.4 62.8 81.3','#a5b5ca','#fff')+
    seam('M75.6 63.6C76.6 69.8 76.4 76.2 77.6 81','#a5b5ca','#fff')+
    weave('deepseek-bib-weave',64,67,2.6,8,'#8198b6'));
  out.bottom+=g('deepseek-balance-apron-fine-gathers',
    fold('deepseek-balance-apron-gather-left',[[59.4,105,0],[56.8,113,.8],[55.7,121,.8],[58.3,128,0]],cotton)+
    fold('deepseek-balance-apron-gather-right',[[78.5,105,0],[80.1,113,.6],[79.2,121,.6],[77,126,0]],cotton)+
    weave('deepseek-cotton-selvedge',49,150,3.4,10,'#92a5bd',9)+
    seam('M31.3 191.5C52 203.7 82.5 207.4 105.6 193.9','#7c9bb6','#b0c3d7'));
  out.headwear+=g('deepseek-balance-cotton-headband',clip('deepseek-balance-headband-edge','M50 14H90V26H50Z',l('M53 22C61 17.6 76 18.2 85.2 24','#afbed2',.19)+l('M54 21.1C62 17.2 75.3 17.7 84.7 23.1','#fff',.26)));
  if(v==='standard'){
    out.hands=replaceComponent(out.hands,'ds-anatomy-right-bowl-support-palm',hand('deepseek-balance-bowl-palm',
      'M117.6 82.7C117 80.8 115.8 79.6 114.1 78.7C112.8 77.9 111.7 77.1 111.2 76.4C110.7 75.7 111.3 75.3 111.9 75.7L114.5 77C116.1 77.8 117.8 76.7 119.3 76.9C121.1 77.1 121.7 79.5 122.2 82.4L119.8 84.2Z',
      p('M113.7 77.6C116.5 78.1 117.7 79.2 118.6 81L119.3 82.5L120.1 82.1C119.6 79.8 118.5 78.3 116.7 78.2Z',skin.light),
      'M116.4 79C117.5 78.9 118.4 79.4 118.9 80.2M119.4 81.3C120.1 81 120.5 81.3 120.7 81.7'));
  }
}

function claude(out,v){
  out.top+=g('claude-balance-linen-drapery',
    fold('claude-balance-jabot-one',[[65,74,0],[68,76.2,.9],[71,76.5,.65],[74,74.8,0]],linen)+
    fold('claude-balance-jabot-two',[[64,80,0],[67.6,83,1],[71,83.5,.8],[75.4,80.3,0]],linen)+
    weave('claude-linen-sleeve-weave',89,91,3.5,12,'#b39772',-12)+
    seam('M56 63C60.5 63.7 63.6 60.4 66.5 59.6','#b49a78','#fff9eb'));
  out.bottom+=g('claude-balance-amber-threadwork',sprig('claude-embroidered-left',49,199,.8,-9,'#bd905f')+sprig('claude-embroidered-mid',65.5,202,.95,-3,'#c0915c')+sprig('claude-embroidered-right',81,200,.75,13,'#bd8b55')+weave('claude-skirt-linen-weft',61,164,5,14,'#b59a77',2));
  out.headwear+=g('claude-balance-flower-stamens',Array.from({length:8},(_,i)=>g('claude-flower-vein-'+i,l('M0-.8Q.7-2 .35-3.3','#fbe1ad',.15)+p('M0-.3q.55-.5.9 0q-.45.55-.9 0Z','#9f6a3c'),`translate(84 24.2) rotate(${i*45})`)).join(''));
  if(v==='standard')out.hands+=g('claude-balance-book-thumb-contact',p('M55 86.2C56.4 85.7 57.1 86.2 57.2 87.1C56.7 88.2 56.2 89 56.4 90.4C55.2 89.6 55.8 87.4 55 86.2Z','#f5c5aa')+l('M55.4 87C56 86.8 56.4 87 56.6 87.3',skin.light,.18));
}

function grok(out,v){
  out.top+=g('grok-balance-velvet-corset-seams',
    fold('grok-balance-left-bust',[[61,66,0],[64.5,68.1,.8],[67.6,68.7,.55],[70,68.2,0]],{shadow:'#181522',deep:'#0f1019',light:'#967b87'})+
    fold('grok-balance-right-bust',[[72,68,0],[75.3,67.2,.7],[78.1,65.5,.8],[79,63,0]],{shadow:'#1a1522',deep:'#12101c',light:'#987b89'})+
    seam('M64 72C66.1 78.3 64.2 84.6 64.8 91.2','#947d72','#c7ae8c')+
    seam('M75.3 72C72.8 79 76.8 85.7 76 91.3','#80675f','#c7ae8c'));
  out.bottom+=g('grok-balance-velvet-nap-and-gold-thread',weave('grok-velvet-nap',46,151,6,14,'#947887',20)+sprig('grok-gold-hem-vine',37.4,190,.85,21,'#b79b72')+sprig('grok-gold-held-edge',90,130,.5,56,'#bc9a6a'));
  out.headwear+=g('grok-balance-crown-bevel',metal('grok-crown-inner-rim','M64.7 17.3L63.8 12.8L67.7 14.7L71 11.6L73.4 14.9L78.2 12.6L77 17.4','#e3c38c')+l('M66 16.6L76 16.8','#fff0cb',.16));
  if(v==='standard')out.hands=replaceComponent(out.hands,'grok-curve-axe-palm-behind-shaft',hand('grok-balance-axe-grip-palm',
    'M30.3 88.8C31.9 88.5 33.5 89.6 34 91.2L33.7 95.3C32.3 96.8 30.9 97.3 29 96.8C27.1 96.3 26.5 95.1 26.5 93.8L26.7 90.6C27.3 89 28.7 88.3 30.3 88.8Z',
    p('M30.8 89.5C31.6 91.6 30.6 94.4 28.9 95.8L30.4 96C32.2 94.8 32.4 92.4 31.9 90Z',skin.light),
    'M31 92.3C31 93.6 30.7 94 29.9 94.6M27.3 91.6l-.1 1.2'));
}

function qwen(out,v){
  out.top+=g('qwen-balance-silk-yoke-and-darts',fold('qwen-balance-bust-turn',[[61.5,69,0],[64.2,72,.75],[67.2,72.6,.45],[69,72,0]],cotton)+fold('qwen-balance-shoulder-return',[[76,62,0],[78,66,.55],[78.4,70,.5],[77,75,0]],cotton)+weave('qwen-bodice-silk-weft',73.6,76,3,8,'#9da9c3',-6));
  out.bottom+=g('qwen-balance-brocade',sprig('qwen-front-peony-stem',55.5,187,.88,16,'#bca982')+sprig('qwen-blue-lapel-stem',95,186,.7,-15,'#c5ad7b')+weave('qwen-silk-warp',50,154,3.8,14,'#a9b0c9',15)+seam('M38 192C50 198.3 63.2 198.8 74 193.3','#a6a8c1','#efe7d3'));
  out.headwear+=g('qwen-balance-hat-fabric',weave('qwen-hat-diagonal-weave',50.5,12.8,5.5,4,'#bdc8de',-25));
  if(v==='standard'){
    out.hands+=g('qwen-balance-fan-thumb-pad',p('M37.1 73.2C38.8 73.4 39.6 74.6 39.1 76.2C38 77.6 37.7 78 38 78.9C36.8 78.4 37.6 76.5 38 75.7C38.5 74.7 37.9 74.1 37.1 73.2Z','#c9cddd')+l('M38.1 74.4C38.7 74.7 38.7 75.2 38.5 75.7','#fff',.2));
    out.fingers+=g('qwen-balance-bag-glove-seams',seam('M104.3 120.5C105.6 121.3 106 122.5 105.7 123.6','#929bb4','#fff')+seam('M105.5 124.3l.9.7','#929bb4','#fff'));
  }
}

function gemini(out,v){
  out.top+=g('gemini-balance-shaped-bodice',
    fold('gemini-balance-bust-left',[[61.5,68.5,0],[64.2,72.4,.65],[67.5,73.7,.65],[69,74,0]],{shadow:'#2c2643',deep:'#25203b',light:'#b3a0cc'})+
    fold('gemini-balance-bust-right',[[77.8,68.5,0],[76.2,74,.6],[75.1,80,.55],[75.5,84,0]],{shadow:'#29223c',deep:'#211e35',light:'#a28abf'})+
    seam('M64.3 78.6C66 81 65.4 83.9 64.8 85.6M74.6 80C74.3 82.1 74.9 84.1 75.7 85.5','#b09bc4','#e1cbe6'));
  out.bottom+=g('gemini-balance-skirt-sewn-edges',seam('M57 118.8L64 120.9L70.5 119.1L77.1 121.7L82 119.9','#877393','#e6d5ee')+weave('gemini-skirt-cloth-grain',65,108,3.8,7,'#b6a4cc',6));
  out.headwear+=g('gemini-balance-ear-velvet-stitches',l('M51 20.4l.7 1.1M52.2 20.8l.5.9M84 17.8l-.3 1.2M85 18.4l-.4 1.2','#e5c7ed',.16));
  if(v==='standard'){
    out.body+=g('gemini-balance-knee-contact',brush('gemini-patella-light',[[66.8,158.7,0],[68.3,160.3,.4],[70.4,160.8,.3],[72,160.2,0]],'#fff2df',.65)+brush('gemini-inner-calf-shadow',[[63.7,168.8,0],[62.7,176.9,.45],[61.3,184.8,.3],[60.9,189,0]],'#efbb9f',.55));
    out.hands+=g('gemini-balance-finger-bends',l('M120.4 79.7C121.1 80.1 121.8 80.4 122.4 80.2M124.3 75.9l.8-.9M128 76.6l.9-.2',skin.deep,.11));
  }
}

function glm(out,v){
  out.top+=g('glm-balance-cotton-ruching',fold('glm-balance-blouse-round',[[61.5,79,0],[65.4,82,.9],[69,83.1,.55],[73.2,81.4,0]],cotton)+fold('glm-balance-left-pintuck',[[62,63,0],[61.4,69,.5],[63.1,74,.45],[63.4,78,0]],cotton)+weave('glm-shirt-poplin',75.8,72,3.3,9,'#a8b4ca',-4));
  out.bottom+=g('glm-balance-blackwork-and-white-thread',sprig('glm-hem-blackwork',51.5,195,.7,2,'#7e8a9f')+seam('M38.8 194.5C49.4 199.3 65.1 201.2 77.3 197.2','#a3aec3','#fff')+weave('glm-dark-fabric-nap',36.4,177,4,11,'#9ba9be',23));
  out.headwear+=g('glm-balance-silver-bell-edges',l('M87.2 41.1C88.1 40.2 89.2 40.3 90 41.3M91.5 42.2C92.4 41.4 93.7 41.6 94.3 42.6','#fff',.27)+l('M88.2 44.3L89.4 44.1M92.2 45.2l1.4-.2','#535f76',.19));
  if(v==='standard')out.hands=replaceComponent(out.hands,'glm-sculpt-relaxed-chin-hand',hand('glm-balance-chin-palm',
    'M53.5 66.3C54.2 63.3 54.8 60.9 56.4 58.6C57.9 56.3 60.1 54.4 62.3 53.9C63.6 53.4 65.5 53.3 66.4 53.9C67 54.4 66.6 54.9 65.9 54.7C64.7 54.6 63.8 54.4 62.8 55C61.4 55.7 60.2 57 59.6 58.1C61 57.8 62.2 57.2 63.3 57.3C64.3 57.3 64.6 58 63.6 58.3L60.9 59.5C62 59.4 62.7 59.6 63.1 59.9C63.8 60.3 63.2 60.8 62.4 60.8L60.5 61.3C59.3 62.2 58.3 64.6 57.5 67.1Z',
    p('M54.8 64.4C55.7 61.5 56.9 59.1 59 57.2C57.6 60 56.8 62.5 56.3 65.5Z',skin.light),
    'M57.3 60.9C58 60.4 58.7 60.5 59.1 60.8M60 57C59.4 57.6 59.2 58.1 59.2 58.8M63.5 54.4l.7-.1'));
}

export const balanceChanges={
  gpt:['Parted silver fringe and layered long hair masses, with original SWF crown fibres.','Curved satin pressure folds, asymmetric shoulder-to-neck curves, smaller articulated supporting palm, silver hem embroidery.'],
  deepseek:['Soft broken ocean-blue bangs and full outward waves.','Cotton bib gathers, apron tension, relaxed bowl-support wrist and clear waist/shoulder volume.'],
  claude:['Copper side part, fine short fringe and separately tapered long curls.','Linen drape, copper hem sprigs, book-thumb contact and curved ribcage silhouette.'],
  grok:['Full gold twin tails, distinct swept fringe and separated ringlets.','Velvet corset planes, gold stitchwork, fitted shoulder slopes and opposed axe grip.'],
  qwen:['Blue swept bangs, an interlaced side braid and floating rear waves.','Qipao yoke and silk grain, curved neck/clavicles, glove grip seams and brocade.'],
  gemini:['Short split bangs, soft violet masses and separate curled tips.','Curved bodice shading, open shoulder/neck transition, knee contact, sleeve and skirt seams.'],
  glm:['Uneven fine blunt bangs above the eyes, straight blue-black hair with split tips.','Curved neck under tilted head, cotton ruching, blackwork hem and relaxed chin-touch hand.']
};
export function finishBalance(id,out,v){
  refineGestureContours(id,out,v);
  if(['gpt','deepseek','claude','grok'].includes(id))out.body=replaceComponent(out.body,id+'-authored-neck-and-trunk',torso(id));
  if(id==='qwen')out.body=replaceComponent(out.body,'qwen-v3-new-neck-and-clavicles',neck('qwen-balance-neck',
    'M65.2 48.5C66.3 51.9 66.2 54 64.7 55.5C63.4 56.8 61.9 57.2 60.8 58.1C64.5 60.8 66.7 61.1 70 61.3C73.7 61.2 76.7 60 78.8 58.2C76.2 57 74.5 55.6 74.1 53.9C73.6 52 74.3 50.3 74.6 48.5Z',
    'M66.4 50.3C67.8 53 67 55.2 65.4 56.9C66.4 58.5 69 59.1 70.4 58.7C67.9 56.6 69 53.8 68 50.6Z',
    'M72.5 50.1C72 53.8 72.4 55.8 75.8 57.9L77 58.3C73 58.2 70.7 55.8 70.8 53.5Z',
    'M64.5 58C66.5 58 68.2 58.4 69 59.6M71.2 59.3C73 58 74.7 58.1 76.2 58.5'));
  if(id==='glm')out.body=replaceComponent(out.body,'glm-v3-new-neck-and-clavicles',neck('glm-balance-neck',
    'M66.8 48.3C67.8 51.4 67 54 64.9 55.6C63.8 56.4 62 57 61 57.7C63.5 60.5 66.5 61.4 69.4 61.7C73.5 62 77 60.4 79.3 57.7C76.7 57 74.7 55.4 74 53.2C73.7 51.4 74 49.6 74.2 48Z',
    'M68 51C69.2 53.7 68 56 66.3 57.3C67.2 58.6 68.7 59 69.9 59C68.6 57.5 69.9 54 69 51Z',
    'M73 49.2C72.3 52.7 73.1 55.4 76 57C73.2 57 71.7 55.1 71.1 52.5Z',
    'M64 58C65.9 57.5 67.2 57.7 68.2 58.5M72 58.2C73.7 57.3 75 57.1 76.7 57.8'));
  ({gpt,deepseek,claude,grok,qwen,gemini,glm})[id](out,v);
  return out;
}

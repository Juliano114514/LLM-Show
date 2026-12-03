import {path,line,overlay,replaceGroup,replaceDrawing,groundedLegs,tailoredBodice,skin} from '../classic-refinement-kit.mjs';

// Native 140 × 226 coordinates. The bowl's right wrist anchor stays at 84,123.
const blue={ink:'#202c4c',shadow:'#2b3d61',mid:'#415d84',light:'#7897b5',shine:'#b8d2e4'};
const white={ink:'#8794ae',shade:'#bdcbdc',mid:'#e4eaf2',light:'#fbfcff'};
function cuff(d,folds){
  return path(d,white.mid,white.ink,.65)+line(folds,white.shade,.65);
}
function sleevePair(){
 const left=path('M55.5 95.2Q51.3 94.6 48.9 101.2Q46.5 107.6 45.1 113.4Q44.6 116.4 45.4 121L46 131.5Q48.1 133.3 51 131.8Q52.4 126.7 51.5 121.8Q50.7 117.8 52.7 114.2L58 104.2Q61.7 96.4 55.5 95.2Z',blue.mid,blue.ink,.65)+
  path('M53.5 98Q50.8 100.2 49.3 106.4L47.7 114Q47.4 117.4 48.3 121.4L48 129.3L49.4 130Q50.8 125.4 49.9 121.4Q49 117 50.9 112.2L55.9 100Z',blue.light)+
  path('M46.1 114.4Q44.8 118 46.9 130.9L48.1 131Q47.1 120.7 48 117Z',blue.shadow)+
  line('M53.4 99.3L51.4 104.3M46.5 116.4L48.7 117.6M49.2 120.7L50.5 119.2',blue.shine,.55)+
  cuff('M45.8 129.4Q48.2 130.2 51.2 129.7L51.7 133Q48.5 134.5 45.6 133Z','M47 130.4L47.5 132.6M49.4 130.7L49.6 132.8');
 const right=path('M80.6 95.4Q85 94.8 88.3 101.1L96.5 111.9Q99.5 115.5 95.8 119.2L88.1 125.6Q85.7 125.7 83.4 122Q88.4 118.5 91.3 115.1L83.1 107.1Q78 104.1 77.9 99.2Q78 96.5 80.6 95.4Z',blue.mid,blue.ink,.65)+
  path('M81.4 97.9Q84.6 98.1 86.5 102.4Q89.7 107.7 94.3 113.4Q96.3 115.6 93.5 117.9L87.8 122.8L86 121.4Q92 117.4 93 115.2Q91.3 112.1 87.1 108.4L82.8 102.2Z',blue.light)+
  path('M96.5 114.5Q96.5 117.7 93.4 119.4L88.1 123.8L86 123.8L88.2 125Q94.7 121.8 97 117.2Z',blue.shadow)+
  line('M82.1 98.8L86.1 104.7M92.5 111.8L94 114M93.7 116.7L89.9 119.8',blue.shine,.65)+
  cuff('M84.3 119.6Q87 120.8 89.4 123.1L87.3 125.8Q84.7 125.3 82.8 122.5Z','M84.1 121.2L86.9 124.2M86.3 121.4L88.1 123.7');
 return {left,right};
}

function sleevesAndHands(){
 const {left,right}=sleevePair();
 const pinch=path('M46.5 132.8Q47.9 133.4 49.8 133L50.4 134.1L51.7 134.7Q52.4 135.3 51.7 135.9L50 135.4L48.8 136.7L49.4 137.5L50.5 136.9Q51.5 136.5 51.8 137.2Q51.9 138 50.6 138.6Q48.5 140 47.2 138.3L46 136.4Z',skin.mid,skin.ink,.55)+
  path('M47.2 133.8L48.6 134.1L48.2 136.2L48.6 137.8L47.7 137.6L46.8 136Z',skin.light)+line('M48.8 134.8L49.7 135.2M49.2 138.1L50.2 137.8',skin.shade,.45);
 const cup=path('M85.5 121.7Q83.1 122.3 81.6 121.4L80.1 120.6Q79.3 120.3 79.1 121Q79 121.7 80 122.5L81.7 124Q83.8 125.7 85.7 125Q87.7 124.2 88.6 121.9L88.7 120.2Q88.4 119.3 87.7 119.6L87.1 121.1Q86.6 122.3 85.5 121.7Z',skin.mid,skin.ink,.55)+
  path('M80.7 122L82.7 122.9Q84.4 123.4 86.4 122.5Q85.7 124 84.3 124.1Q82.2 124.1 80.7 122Z',skin.light)+line('M86.1 123Q85.9 123.8 85.2 124.1M82.1 123.4L83.4 124',skin.shade,.45);
 return '<g id="deepseek-skirt-pinch"><g clip-path="url(#pose-forearm-left)">'+left+'</g>'+pinch+'</g><g id="deepseek-bowl-cupped-palm"><g clip-path="url(#pose-forearm-right)">'+right+'</g>'+cup+'</g>';
}

function neckline(){
  return path('M64 88.8Q69.5 91.3 75 88.8L75.3 92.1 70 94.2 63.7 92.2Z',skin.mid)+
    path('M64.2 89.3Q69.8 91.4 74.8 89.4L74.6 90.7Q69.6 92.4 64.1 90.7Z',skin.shade)+
    path('M62 92L69.3 94.2 65 98.2 60.6 94.4Z',white.light,white.ink,.55)+
    path('M70 94.3L76.7 92.2 78 95.1 74 98.1Z',white.mid,white.ink,.55)+
    path('M66 96.2L69.1 95.5 70.1 97.2 73.4 96.1 74.1 98.6 70.6 99.4 69 97.8 66.1 99.1Z',blue.ink)+
    line('M57.6 98.3Q59.1 96.2 62 95.2M77.5 95.5Q80.2 96 82.6 99',blue.light,.65)+
    line('M63.4 101.3v17.8m9.6-17.8v17.8',white.shade,.55);
}

function hairFront(){return path('M50.8 79Q45.5 86.6 47.9 94.6Q52.1 104 45.9 111.2L44.3 112.3Q48 105.1 45.4 99.1Q41.9 89.1 48.3 81Z','#365983','#20375c',.5)+path('M49.6 83Q46 89.3 49.2 96.9Q51.3 103.4 47.3 107.4L48.1 101Q45.8 93.2 47.8 88Z','#6c9cc4')+path('M90.2 80Q96.5 87.7 93.7 95.7Q90.7 103 96.3 112.8Q91.2 110.7 90.3 104.2Q89.8 99.7 91.9 93.5Q93.8 87.6 88.6 82.1Z','#365983','#20375c',.5)+line('M48 85.9Q46.6 90.8 48.4 94.2M93.1 87.4Q94.1 91.1 92.5 95.2','#b0d4e6',.65);}

function hairBack(){return path('M43.8 103Q38.1 114.1 42.5 124Q47.5 133 40.8 143.2L39.3 144.8Q42.6 137.1 40 130.6Q34.8 118.5 41.5 106Z','#36567f','#243b61',.5)+path('M96.8 104Q102.2 115.3 97.4 125.1Q94 134.9 99.9 143.3L101.1 147Q95 141.8 95.3 134.2L97.7 119.2Q98.8 112.5 95.4 107Z','#416c97','#243b61',.5)+line('M42.1 110Q39.5 117.1 42.8 123.5M98 111.9Q100.3 118 97.2 124.1','#7caed0',.8);}

function apron(){
  return path('M63.2 135Q59.5 153 59.2 163L61.3 171Q59.9 164 61 156Z','#d1dce9')+
    path('M74.8 135Q78.3 150 78 158L80.3 168Q81 154 76.5 141Z','#c2d2e5')+
    line('M66 137Q63.5 149 64.2 155M74.7 147Q77.4 157 77 163',white.light,.8)+
    line('M54.5 179Q58 182 62 182M78.5 180Q83 179 86 176','#a4bed4',.7)+
    line('M56 187l3 .6m1.5.2 3 .2m15-.9 3-.8',blue.shine,.55);
}

function feet(){return path('M58.3 175L66.1 175L63.9 188.7L61.7 198.2L57.3 198.4L56.5 190Z',white.mid,white.ink,.55)+path('M74.4 175L81 175L79.2 190L77.4 201L73 200.4L72.9 188Z',white.mid,white.ink,.55)+path('M59.3 179L62.5 179L61.3 190L59.7 196L58.3 195Z',white.light)+path('M76.2 179L78.7 179L76.1 197L74.5 197Z',white.light)+line('M57.8 190L62.7 191M74 192L78 192.4',white.shade,.7)+path('M57.2 195.8Q59 197 61.6 196L62 201Q63.2 203 65 203.7Q66 204.7 65 206.6Q60.5 208.4 56.3 206.1L55.8 202.2Z',blue.mid,blue.ink,.65)+path('M73.2 198Q75.1 199.1 77.7 198L77.9 202Q78.4 204.1 79 205.2Q79.5 207.8 76.8 209Q72.1 210 70.6 207.8L71 204.4Z',blue.mid,blue.ink,.65)+path('M57.9 199L60.4 199L60.8 202.4L63.7 204.3L63.5 205.3L57.6 204.5Z',blue.light)+path('M73.8 200L76.2 200L75.7 203.3L73 206.6L71.9 206.1Z',blue.light)+line('M56.5 205.7Q61 207.4 65.1 206M71.1 207.4Q74.4 209 78 207.4',blue.shadow,.8)+line('M57.7 200L61 200.6M73.2 202L76.5 202.5','#e1c888',.8);}

function bangs(){return path('M50.4 53Q55.9 44 68.5 46.2Q79.5 44.8 87 52Q91 58 90.5 71.7Q84.1 68.1 80.6 62.6L81.6 68Q74.9 65.7 70 57.8Q66 64.3 59.5 69.8L60.5 64.5Q56.6 70 50 73.7Q53.5 65.2 50.4 53Z','#375b88','#21375d',.6)+path('M65.7 48Q58 49.9 54.3 56L53.9 64.2Q58.8 60.1 61.9 54Z','#608cba')+path('M73 48.6Q74.8 55.8 80 60.6L85.1 64Q81 56.9 79.1 51Z','#436e9b')+path('M67.4 49Q65.7 57.6 62.7 61.4L65.1 55L66 49.1Z','#9ec9e1')+line('M57 53Q54.3 56.8 54.4 60.4M76.9 51Q78 55.6 81.6 58.8','#b1d8ec',.65)+line('M69.1 48.7Q68.9 52 70 55.1M58.2 63.7L54.6 68.7','#29436f',.65);}

export const refinement={
  id:'deepseek',fringe:bangs,
  notes:[
    'V4：服装改用与头发分离的灰海军蓝，完整肩肘腕轮廓有受力褶；托碗掌与提裙捏指独立绘制，袜筒收踝、鞋头圆润并明确鞋底。',
    'Retained the 84,123 bowl anchor; replaced the downturned fist with an upward palm, a separated contacting thumb and a warm underside shadow.',
    'Broadened the navy sleeves about 25 percent using continuous rounded shoulder caps, elbow ease and tapered wrists; both render layers share identical curves and rounded lace cuffs. The skirt hand pinches through a visible thumb/index notch.',
    'Defined the neck under-chin shadow, small turned collar and shoulder seams; separated blue curl ribbons with short highlight runs and added directional apron satin folds.',
  ],
  refine({slot,svg,poseId}){
    if(slot==='hair-front')return overlay(svg,hairFront(),'deepseek-separated-curl-ribbons');
    if(slot==='hair-back')return overlay(svg,hairBack(),'deepseek-back-curl-depth');
    if(poseId!=='deepseek')return svg;
    if(slot==='top-body'){
      const {left,right}=sleevePair();
      const shoulders=`<g clip-path="url(#pose-upper-left)">${left}</g><g clip-path="url(#pose-upper-right)">${right}</g>`;
      const replaced=replaceGroup(tailoredBodice(svg),'redrawn-shoulders',shoulders);
      return replaced.includes('id="deepseek-neck-collar-shoulders"')?replaceGroup(replaced,'deepseek-neck-collar-shoulders',neckline()):overlay(replaced,neckline(),'deepseek-neck-collar-shoulders');
    }
    if(slot==='top-arms')return replaceGroup(svg,'pose-front-arms',sleevesAndHands());
    if(slot==='bottom')return overlay(svg,apron(),'deepseek-apron-satin-folds');
    if(slot==='legs')return replaceDrawing(svg,groundedLegs(path('M60 143H68L65.4 158Q62.4 169 64.1 178L58 178Q56.9 170 58.9 161ZM72.6 143H80.6L81 161L79.7 178H73.6L73.1 162Z',skin.mid,skin.ink,.5)+feet(),210),'deepseek-v4-socks-and-rounded-shoes');
    return svg;
  },
};

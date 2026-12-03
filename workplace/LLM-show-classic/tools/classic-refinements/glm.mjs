import {path,line,overlay,replaceGroup,replaceDrawing,groundedLegs,tailoredBodice,skin} from '../classic-refinement-kit.mjs';

// Quiet, cool reflected light on black hair; soft matte white cloth keeps a
// broader highlight than the narrow satin ribbon and dark cuff edges.
const c={ink:'#383647',deep:'#a6a3b7',mid:'#d7d4e0',light:'#f1edf6',shine:'#fffafd',black:'#292b38',blackInk:'#191920',hair:'#171c28',hairMid:'#303a4c',hairLight:'#505c73',silver:'#aab1c9'};
const cloth=d=>path(d,c.mid,c.ink,.7);

// Each arm is one continuous cloth silhouette, displayed through complementary
// upper/front clips. Shoulder and forearm therefore share the same soft curve.
// Broad light clusters and gathered elbow shadows follow the actual classic
// 毛绒环扣外套 / 蓝白学院泡袖 originals, rather than outlining a thin tube.
function leftSleeve(){return cloth('M55 96.4Q51.3 96.1 49.3 100.9L46.9 110.7Q45.5 115.9 48 120.2Q50.2 123.2 53.5 121.1Q57 118.4 58.7 112.7L63.4 99.9Q64 97.2 61.8 96.8Q59.3 96.1 58.4 99L53.9 110.5Q51.6 115.8 52.3 110.6L56.3 103.6Q60.4 97.9 55 96.4Z')+
 path('M53.5 98.8Q50.8 101.2 50 106.2L48.9 112.7Q48.2 116.5 49.7 118.5Q51.9 120.1 54.2 115.6L59.6 101.3L60.8 99L59.6 98.8L54.2 112.8Q52.4 117 50.6 115.1L51.2 109.6L55.2 100.2Z',c.light)+
 path('M47.7 113.6Q46.8 117.9 49.8 120.5Q51.9 122.1 54.8 117.8L56.4 115.4Q55.5 119.6 52.1 122Q48.5 123.2 47 118Z',c.deep)+
 line('M53.3 100.1L51.4 105.5M54.1 113.1L57.1 105.5',c.shine,.75)+line('M48.6 115.9L50.1 117.5M51.7 119L53.1 117.8',c.deep,.6);}

function rightSleeve(){return cloth('M81.4 96.6Q84.8 96.1 86.7 100.7Q88.2 105.1 88.6 111.2L90 118.5Q90.8 123.1 87 125.5Q83.8 127.5 79 125.8L66.8 123.6Q65.5 121.6 66.5 118.7Q67.6 117.7 69.3 118.2L81.4 120.4Q83 120.4 82.8 118.4L79.9 108.1Q77.1 98.4 81.4 96.6Z')+
 path('M81.8 98.6Q84.3 98.7 84.9 103.8L86.6 114Q88.8 121.8 85 123.6Q82.2 124.5 77.7 122.9L69.1 121.7L67.6 120.5L68.2 119.6L80.4 122Q85.4 123.6 85 119.3L82.5 108.8Z',c.light)+
 path('M88.6 117.4Q89.3 121.7 86.9 123.6Q83.6 125.9 78.1 124.1L69 122.5L67.2 122.6L67.4 123.5L79.1 126.1Q85.7 128 88.5 123Z',c.deep)+
 line('M82.5 100.4L83.6 105.4M72.2 120.8L79.2 122M85.7 121.5L86.7 119.9',c.shine,.75)+line('M85 116.8L87.6 118.4M84.9 124.1L86.5 123.4',c.deep,.55);}

function shoulders(){
  return `<g clip-path="url(#pose-upper-left)">${leftSleeve()}</g><g clip-path="url(#pose-upper-right)">${rightSleeve()}</g>`;
}

function cheekArm(){return '<g id="glm-v4-cheek-arm"><g clip-path="url(#pose-forearm-left)">'+leftSleeve()+'</g>'+
 path('M58.6 97.3Q59.3 95.8 61.3 96.4L63.8 98.4L62.7 100.4Q60.4 100.4 58.2 98.4Z',c.black,c.blackInk,.55)+line('M59.3 97L62.6 98.9',c.silver,.65)+
 path('M60 96.5Q58.6 95.3 59.3 93.5L60 92.1L59.9 88.9Q60 87.8 60.7 87.8Q61.6 87.9 61.5 89.1L61.7 92L62.8 91.6Q63.7 91.8 63.8 92.7L64.8 93.1Q65.1 94.4 64 95.3L63 97.2Q61.6 98.5 60 96.5Z',skin.mid,skin.ink,.5)+path('M60.5 89.4L61 89.4L61 93.1L60.2 94.1L59.9 93.4Z',skin.light)+path('M61.1 94.1L62.6 92.8L63.7 93.6L62.7 96.4L61.5 96.8L60.6 95.7Z',skin.light)+line('M61.2 94.2L62.5 94.9M62.1 92.6L63 93.4',skin.shade,.45)+'</g>';}

function bookArm(){return '<g id="glm-v4-supporting-arm"><g clip-path="url(#pose-forearm-right)">'+rightSleeve()+'</g>'+
 path('M66.6 118.1L69 118.5Q70 121.2 69.3 124L66.7 124.5Q65.6 121.7 66.6 118.1Z',c.black,c.blackInk,.55)+line('M67.2 119L67.8 123.3',c.silver,.65)+
 path('M66.5 120.2L65.2 119.6L64.4 118Q63.8 117.3 63.2 117.7Q62.9 118.1 63.4 119.2L63.8 120.1L61.8 120.1Q60.7 120.2 60.8 121L61.6 121.7Q60.9 122.1 61.3 122.8L62.8 123.9Q64.5 124.7 66.8 123.2Z',skin.mid,skin.ink,.5)+path('M64.5 120.3L65.7 121L65.5 122.9L63.9 123.1L63.3 122.1Z',skin.light)+path('M61.7 120.7L63 120.7L63.1 121.2L61.8 121.3Z',skin.light)+line('M62.3 122L63.5 122.5M64 119L64.8 120.2',skin.shade,.45)+'</g>';}

function neckline(){
  return path('M65.2 87.6L65 90.5Q69.4 93.6 74.3 90.5L74.4 87.5L73 88.4L72.9 90Q69.7 92 66.6 90L66.5 88.4Z',skin.mid)+
    line('M65.5 90.2Q69.6 93.5 73.7 90.5',skin.shade,.6)+
    path('M63.4 91.7L68.9 93.8L66.6 97.2L61.7 94.3Z',c.shine,c.deep,.6)+
    path('M76 91.7L70 93.8L72.7 97.1L78 94.1Z',c.light,c.deep,.6)+
    path('M68.9 94.2L70.3 94.2L71 97.5L69.3 99.3L67.9 97.5Z',c.black,c.blackInk,.55)+
    line('M69.2 95.2L69.6 97.3',c.silver,.65);
}

function strands(front){if(front)return path('M49.7 79Q47 101 48.7 119L46.2 142.3L49.6 137.5L51.4 115L52 82Z',c.hairMid)+path('M88.4 79Q92 98.2 91 119.4L93.8 142L90.8 136.9L89.3 116.2L86.9 82Z','#283242')+line('M49.7 85.5Q48.9 101 49.7 110.7M89.7 88Q91.1 101.1 90.8 112.9',c.hairLight,.6);
 return path('M44.8 111Q41 136.8 40.5 155.3L36.1 180.2L40.2 172.7Q45.8 143.5 46.6 115Z','#293343')+path('M94.8 111Q99 134 98.9 155.3L103.9 180.7L99.5 173.9Q94.9 148.7 93 115Z','#252f40')+line('M44.1 120.2Q42.7 135.6 42.5 145.8M96.3 120.1Q98.3 136.8 98.1 147.1',c.hairLight,.65)+line('M40.9 158L38.1 173.5M99 159.1L101.9 175',c.hairMid,.75);}

function skirt(){
  return path('M67 145Q64.8 164 66.4 178L69.2 190L67.2 189Q62.7 174.4 65.4 151Z',c.deep)+
    path('M70.7 148Q71 169.3 76.2 184L79.1 190L77.4 190Q70.7 176.4 69.7 156Z',c.shine)+
    line('M66.3 149Q64.8 165.3 66.8 175M73 167Q74.1 178 77.6 186',c.light,.7)+
    line('M47 187Q70 193.4 95 187',c.silver,.65)+
    [51,57,63,69,75,81,87,93].map((x,i)=>line(`M${x} ${188.5+Math.sin(i/7*Math.PI)*3}q1.6 2.4 3.1 0`,c.shine,.55)).join('');
}

function bangs(){return path('M51 53Q58 48.2 69.3 49.4Q82 48 89.7 54L89.6 70.8L85.1 72.1L84.7 67.6L82.8 71.5L77 71.7L76 67.8L74.6 71.2L68.6 71.5L67.4 67.3L66.2 71.6L59.6 71.5L58.2 67.9L57.2 72.5L51.3 73Z',c.hair,c.blackInk,.55)+path('M55.3 53.4Q57.6 52.8 59.4 52.9L58.8 65.8L56.5 69.5L55.6 66Z',c.hairMid)+path('M65 52L68 51.8L67 65.6L65.1 68.7Z','#273040')+path('M76.4 52.1L79 52.7L80.8 67.9L78.5 69Z',c.hairMid)+path('M85.8 54.2L87.9 55.2L88.3 68.6L86.8 69.7Z','#273040')+line('M56.9 55L56.7 62M77.6 55.6L78.4 63.9',c.hairLight,.65)+line('M60.7 56.4L60.3 66.4M70.2 54.7L70.4 65.9','#222938',.65);}

function shoes(){return path('M61.7 180L69.5 180L68.8 200.8L64.8 202L63 195Z',c.mid,c.deep,.55)+path('M71.9 180L78.8 180L77.3 198.8L73.3 200L72.3 194Z',c.deep,c.ink,.5)+path('M64.6 199.2Q66.7 200.3 69.1 199.1L69.5 203Q71 204.4 72.4 205.8L72.3 208Q67.8 209.6 63.1 207.7L62.7 205Z',c.black,c.blackInk,.6)+path('M73.2 197.7L77.5 197.8L78.7 201.7L80.8 203.4L80.5 205.7Q76.7 207.2 72.3 205.3L72 202.7Z',c.hair,c.blackInk,.6)+path('M65.7 202L67.8 202.4L68.6 204.9L70.4 206L64.1 205.9Z',c.hairMid)+line('M63.6 207.2Q67.7 208.7 71.9 207.4M73 205.1L79.8 205.3',c.ink,.75)+line('M65.2 203.7L68.7 204.1M74 201.7L77.7 202.5',c.silver,.6);}

export const refinement={
  id:'glm',fringe:()=>'<g transform="translate(0 51) scale(1 .78) translate(0 -51)">'+bangs()+'</g>',fringeRegion:'M51 51H90V74H51Z',
  notes:[
    'V4：齐刘海拆成不同宽度的低对比发束并上提，露出原眉眼；白袖沿抬臂和横托方向重画，腕口、点颊掌与托书指群分层，鞋头鞋底可辨。',
    '分别绘制点颊食指与托书掌，指腹、拇指和书角接触可辨，黑袖口与短腕连续。',
    '重绘柔软泡袖肩峰、弯肘和横抱前臂，白衣明暗不再与黑长发轮廓粘连。',
    '颈侧暖肤阴影与白翻领分层，墨黑直发以低对比冷光分束，不改变困倦闭口表情。',
    '长裙补沿受力方向的缎面褶与下摆稀疏蕾丝，保留软狐耳、眼罩、双铃和Z纹书。',
  ],
  refine({slot,svg,poseId}){
    if(slot==='hair-front'||slot==='hair-back')return overlay(svg,strands(slot==='hair-front'),'glm-separated-straight-strands');
    if(poseId!=='glm')return svg;
    if(slot==='top-body')return overlay(replaceGroup(tailoredBodice(svg),'redrawn-shoulders',shoulders()),neckline(),'glm-neck-and-white-collar');
    if(slot==='top-arms')return replaceGroup(svg,'pose-front-arms',cheekArm()+bookArm());
    if(slot==='bottom')return overlay(svg,skirt(),'glm-satin-lace-separation');
    if(slot==='legs')return replaceDrawing(svg,groundedLegs(path('M60.1 143H68.4L67.5 163L69.2 183H62.2L62 164ZM72.4 143H79.8L78.9 165L78.2 182H72.2L73.4 164Z',skin.mid,skin.ink,.5)+shoes(),209),'glm-v4-rounded-strap-shoes');
    return svg;
  },
};

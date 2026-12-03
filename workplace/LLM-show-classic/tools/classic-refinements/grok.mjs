import { path, line, overlay, replaceGroup, replaceDrawing,groundedLegs, tailoredBodice, skin } from '../classic-refinement-kit.mjs';

const c={ink:'#211e31',shadow:'#332b42',leather:'#514459',light:'#7f6a7f',edge:'#b39bad',gold:'#d7ac5d',goldLight:'#fff0bd',wine:'#702c43',wineLight:'#ae5369',hairInk:'#9e6834',hair:'#edc47e',hairLight:'#ffe6ae',hairShine:'#fff4cf'};
const leather=d=>path(d,c.leather,c.ink,.75);

// Each sleeve is one continuous shoulder-to-wrist silhouette. Complementary
// clips split that same geometry around the hair instead of joining two tubes.
function leftSleeve(){return leather('M55.9 95.5Q52.9 95.3 50.4 100.3L44.8 110.4Q43.4 112.9 40.8 114.8L36.8 117.8Q35 119.4 37 122.3Q38.2 123.1 39.6 122.3L47.4 117.3Q51.2 114.7 53.5 110.5L58.8 101.7Q61 96.1 55.9 95.5Z')+
 path('M54.6 98Q52.7 100.4 51.1 104.1L46.8 112.1Q43.5 116.2 38.3 119L39.1 120.3Q44.4 117.9 48.7 113.2L54.2 104.4L56.1 99.1Z',c.light)+
 path('M47.4 114.3Q44.1 118.3 39 120.8L38.9 122Q45.7 119.4 49 115.9Z',c.shadow)+
 line('M54.4 99.7L51.9 105.4M45.8 114.7L41.8 117.6',c.edge,.65)+line('M47.8 112.6L48.8 114.1M45.2 115.3L46.5 116',c.ink,.55)+
 path('M37.5 116.9Q39.6 117.4 40.8 119.3L39.3 122.5L36.2 120.7Z',c.shadow,c.ink,.6)+line('M37.6 118L39.5 119.6',c.gold,.65);}

function rightSleeve(){return leather('M81.4 95.3Q84.9 95.4 88 101L94.8 110.7Q97.1 114.2 95.4 119L90.6 131.9Q88.9 134.3 85.7 132.2L85.2 130Q86.1 124.8 89.2 117.8Q90.3 115.3 89 113.5L81.1 104.1Q77.2 97.8 81.4 95.3Z')+
 path('M82.3 98Q84.7 98.4 86.5 102.3L92.5 112.1Q94 115 92.2 119.6L88.8 128.5L87.7 129Q88.2 123.8 91 118.1Q92.1 115.2 90.6 112.8L84.4 105.1Z',c.light)+
 path('M94.5 114.5Q95.6 116.6 92.4 123.6L89.6 131.3L87.5 131.9Q90.8 125.5 92.1 121.5Z',c.shadow)+
 line('M83.3 99.8L87.4 106.4M92.6 116.1L90.1 123.9',c.edge,.7)+line('M89.8 114L92.5 115.2M88.9 117.2L91 117.8',c.ink,.55)+
 path('M86 129.5L90.5 131L89.7 133.6L85.2 132.6Z',c.shadow,c.ink,.55)+line('M86.1 130.4L89.7 131.6',c.gold,.7);}

function shoulders(){
  return `<g clip-path="url(#pose-upper-left)">${leftSleeve()}</g><g clip-path="url(#pose-upper-right)">${rightSleeve()}</g>`;
}

function handsAndForearms(){
 const grip=path('M38.7 118.5L37.3 117.5Q36.4 117 35.8 117.8L34.2 118.9Q33.4 120.1 34.1 121.9L35 123.2Q36.1 124.4 37.9 123.7Q39.4 123 39.4 121.9L38.9 120.6L39.6 120.1Q40.1 119.2 38.7 118.5Z',skin.mid,skin.ink,.5)+
 path('M35.1 119Q36 118.3 37.4 119L37.9 120.6L36.7 121.1L35.1 120.8Z',skin.light)+path('M35.3 121.5L37.8 121.3L37.5 122.8L36 123Z',skin.light)+line('M34.6 120.9L36.6 121.2M35.3 122.5L37.1 122.4',skin.shade,.45)+path('M38.5 118.2L36.8 118.5L36.1 119.2Q36.1 120 37.1 119.7L38.6 120.2Q39.8 120.4 39.3 119.2Z',skin.light,skin.ink,.4);
 const pinch=path('M86.1 132.2L89 132.9Q90.2 134.6 89.9 136L88.8 138.1Q88 138.9 87.4 138.3L87.8 136.9L88.1 135.9L86.9 135.5L86.1 136.4L86.7 137.5Q87.1 138.5 86.3 138.8Q84.9 138.4 84.1 136.8Q83.6 134.4 86.1 132.2Z',skin.mid,skin.ink,.5)+path('M85.7 133.3L87.9 133.6L88.8 134.8L86.8 134.5L85.1 136Z',skin.light)+line('M85.2 136.4L86.1 137.5M88.4 135.6L88.8 136.2',skin.shade,.45);
 return '<g id="grok-v4-shaft-fingers"><g clip-path="url(#pose-forearm-left)">'+leftSleeve()+'</g>'+grip+'</g><g id="grok-v4-skirt-pinch"><g clip-path="url(#pose-forearm-right)">'+rightSleeve()+'</g>'+pinch+'</g>';
}

function collar(){
  return path('M66.4 85.9L73.3 85.9L74 90.8L70 95L65.8 90.1Z',skin.light,skin.ink,.55)+
    path('M66.6 86.3L68.4 86.9L68.2 90L70.5 92L69.8 93L66.5 90.1Z',skin.shade)+
    path('M63.3 90L69.8 94.3L67.8 98L62.2 94.5Z',c.wine,c.ink,.65)+
    path('M75.2 90L70.2 94.3L73 98L78 93.6Z',c.wine,c.ink,.65)+
    line('M63.5 91.7L68.2 94.8M75.6 91.7L72 95.3',c.wineLight,.8)+
    path('M68.5 95L70.8 94.4L72.4 96.5L70.5 98.8L68.5 97.4Z',c.gold,c.ink,.6)+
    path('M69.2 95.5L70.6 95.1L71.1 96L69.3 96.7Z',c.goldLight)+
    line('M63.3 102.2L62.2 115M76.6 101L77.7 114',c.edge,.65)+
    line('M64.5 103.2L64 110.5M75 103.6L75.7 111',c.shadow,.7)+
    path('M67.6 105.5l1-1h1v2h-1Z',c.gold)+
    path('M68.1 111.3h1v1.4h-1Z',c.goldLight);
}

function hairFront(){
  return path('M53 78Q48.6 84.4 50.2 92.8Q53.6 98.7 49.1 106.2L47.4 106.8Q50.4 102 48.8 98.3Q46 90.8 49.2 83Z',c.hair,c.hairInk,.5)+
    line('M51.6 81.4Q48 88 50.6 94.9Q52.1 100 48.8 104',c.hairShine,.8)+
    path('M88.3 78.6Q93.9 86 91.8 93.7Q89.8 99.8 94.6 107.5L96 107.7Q92 102 94.4 96.2Q98 88.5 91.6 81.5Z',c.hair,c.hairInk,.5)+
    line('M90.9 82.7Q95 88.9 92.5 95.9Q91.3 101.9 94.4 105.5',c.hairShine,.8)+
    line('M62.8 48.8Q62.2 54 65.1 57.8M72.8 46.8Q73.2 52.2 78.2 55.8',c.hairShine,.8)+
    line('M60.1 53.6L59.4 57.5M80.5 55.2L83.4 58.7',c.hairInk,.55);
}

function hairBack(){return path('M43.1 89Q39.1 103.9 43.3 115Q47.5 125.1 41.1 139.4L39.4 143Q42.4 130.2 39.7 121Q34.7 106 40.7 91.2Z','#d9a961',c.hairInk,.5)+path('M44.6 93.4Q41.7 104.1 45.1 114.4Q48.3 124.5 44.6 135.5L42.5 139.1Q44.5 127.7 42.2 119.2Q38.9 108.8 42 97Z',c.hairLight)+path('M97 90Q102.5 103.7 98.5 114.9Q94.5 126 101.5 140.1L103.3 143.3Q100.5 130.7 102.8 121.2Q107 104.6 99.3 92.2Z',c.hair,c.hairInk,.5)+line('M42.5 96Q40.8 104.8 43.3 111.8M99.1 97.1Q101.7 106.2 98.8 113.4',c.hairShine,.75);}

function skirt(){
  return path('M66.4 146.8Q62.9 165.8 58.4 183.5L55.8 194L58.6 194.2Q63.5 175.7 67.9 154.6Z',c.shadow)+
    line('M65.5 153L60.4 177M58.9 183L56.7 191.8',c.edge,.8)+
    path('M77.8 154Q81.3 169 91.3 184.6L96.5 191L99 189.4Q87.8 177.3 82.8 160.5Z',c.wineLight)+
    line('M81.1 158.5Q86.2 175.9 96.7 187.9',c.wine,.9)+
    line('M51.4 172.6L48.4 184.2M86.1 174.4L91 183.4',c.gold,.7)+
    line('M53.1 172L50.5 182.1M87.9 174L92.8 182.5',c.goldLight,.5);
}

function bangs(){return path('M51 53Q55 46.2 65.4 46.7Q72.8 43.4 81.5 49.5Q89.6 54.8 90.5 69.9L87.5 73Q84.8 68.4 83.7 62.7L82.9 69Q77.1 66 73.8 59.9L74.4 65.7Q67.6 63.1 63.7 55.5Q59.9 62.8 54 68.5L55.1 62.3L50.2 70.5Z',c.hair,c.hairInk,.55)+path('M64 49Q60 50.3 57.8 55L54.8 62.4Q61.5 56.9 64 49Z',c.hairLight)+path('M67 48.3Q69.5 56.5 73.3 59.4Q69.9 53.8 71.8 49Z',c.hairShine)+path('M76.4 49.8Q83 53.5 85.3 62.8L83.5 62.2Q80.9 56.9 77.9 56Z','#d4a366')+line('M57.8 53.5L55.3 58.7M72.8 49.8Q74.5 54.6 78.8 57.5M85 56.9L87.2 64.8',c.hairShine,.8)+line('M63.4 53.4L61.9 58M75 60.8L78.5 65.1',c.hairInk,.5);}

function boots(){return path('M58 146L66.6 146L64.2 168Q60.4 183.3 59 197L54.6 198L54.5 191L58.4 166Z',c.leather,c.ink,.6)+path('M74 145L81.1 145L82.8 167L82.3 193.8L78.1 194.5L75.7 174Z',c.shadow,c.ink,.6)+path('M60 151L63.5 151L62 168L57.8 191.6L56.6 192L59.5 166Z',c.light)+path('M77.1 153L79.2 153L81 175L80.6 190.7L79.2 191Z',c.leather)+line('M57.2 187L60.2 187.4M78.3 186L81.9 185.8',c.light,.65)+path('M54.6 194Q56.8 195.3 59.1 194L59.4 200Q60.2 201.9 62.5 203L62.6 206Q58.3 208.1 53 206L52.9 203Z',c.shadow,c.ink,.65)+path('M78.1 191.6L82.2 191.5L82.9 197L84.5 199.1L84 202Q79.9 203.6 75.4 201.7L75.7 199Z',c.shadow,c.ink,.65)+path('M55.8 197L57.6 197L58 200.6L60.8 203.6L54.8 203.1Z',c.leather)+path('M78.9 194L81 193.8L81.4 197.5L78.1 199.9Z',c.leather)+line('M53.4 205.2Q58 207 62.1 205.1M76 201Q80.2 202.2 83.8 201',c.ink,.8)+path('M54.8 198.4h4v2.3h-4ZM77.6 195.9h4v2.3h-4Z',c.gold)+line('M55.8 199.1h2M78.6 196.6h2',c.goldLight,.6);}

export const refinement={
  id:'grok',fringe:bangs,
  notes:[
    'V4：皮袖沿肩肘腕连续转折，亮线按拉伸方向断开；斧柄手指群与对向拇指重画，捏裙手保留负形，窄踝皮靴增加鞋头与鞋底。',
    '依据原库摇滚皮衣、白色休闲西装与黑色皮衣牛仔裤套装，整袖增厚并用连续圆肩—肘弯—腕口曲线绘制；互补裁切分层避免拼接梯形。',
    '斧杆手采用实心圆掌根、绕杆弯指和独立对握拇指；提裙手以大鱼际、拇食指对捏及收拢余指替代橙色方块。',
    '颈侧采用暖肤阴影，与酒红翻领及金扣分层；皮革的窄反光、酒红内衬的柔和宽褶相互区分。',
    '金色双马尾补连续束线与面侧独立卷束，保留发结、冠饰、自信表情和原始斧杆坐标。',
    '保持140×226经典像素比例；衣物精修只作用于Grok本姿势。',
  ],
  armReferences:['qq-show-classic/top/摇滚皮衣.gif','qq-show-classic/top/白色休闲西装.gif','qq-show-classic/outfit/黑色皮衣牛仔裤套装.gif','qq-show-classic/outfit/活力奔跑套装.gif'],
  refine({slot,svg,poseId}){
    if(slot==='hair-front')return overlay(svg,hairFront(),'grok-refined-gold-front-locks');
    if(slot==='hair-back')return overlay(svg,hairBack(),'grok-refined-twin-tail-strands');
    if(poseId!=='grok')return svg;
    if(slot==='top-body')return overlay(replaceGroup(tailoredBodice(svg),'redrawn-shoulders',shoulders()),collar(),'grok-neck-leather-collar');
    if(slot==='top-arms')return replaceGroup(svg,'pose-front-arms',handsAndForearms());
    if(slot==='bottom')return overlay(svg,skirt(),'grok-leather-and-wine-folds');
    if(slot==='legs')return replaceDrawing(svg,groundedLegs(boots(),207),'grok-v4-tapered-boots');
    return svg;
  },
};

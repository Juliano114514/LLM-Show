import {path,line,overlay,replaceGroup,replaceDrawing,groundedLegs,group,armPlane,tailoredBodice,skin} from '../classic-refinement-kit.mjs';
import {GPT_COLORS as c} from '../classic-theme.mjs';

// One shoulder-elbow-wrist contour, split around hair into complementary planes.
function sleeve(side){
  if(side==='left')return group('gpt-left-satin-sleeve',
    path('M56 95.7C52.1 96 50.5 99.5 49.9 104.2L48.3 114.7C47.7 119 49.2 122.6 52.2 122.8C56.1 123 59 117.4 61.3 113.1L66 104.5Q66.7 102.8 64.6 101.4Q62.8 100.5 61.6 102.2L55.3 111.3Q54.3 112.7 54.2 110.7L58.9 101.4Q61.3 96.3 56 95.7Z',c.mid,c.contour,.65)+
    path('M53.8 99Q51.8 103 51.5 108.6L50.2 116.2Q49.8 119.6 52 120.1Q54.3 120.2 56.6 116.5L62.4 105.4L60.9 104.5L54.4 114.1Q51.6 117.4 52.4 111.8L55.8 101.1Z',c.pearl)+
    path('M49.2 115.7Q49.2 121.5 52.1 121.7Q55.1 121.6 58.5 115.9L61.1 111.4Q60.3 115.4 56.4 120.2Q51.2 126.1 48.8 119.3Z',c.shadow)+
    line('M54.2 99.5Q52.7 102.1 52.4 105.1M53.6 116.5L58.4 109.1',c.highlight,.75)+
    line('M49.6 117.6Q51 119.1 53 118.7M52.3 121Q54.8 120.4 56.3 118.1',c.metal,.55)+
    path('M60.6 103.9L62.7 100.9Q64.9 100.7 66.8 103.2L65 106Q62.8 106.2 60.6 103.9Z',c.shadow,c.contour,.55)+
    line('M62 103Q63.4 104.4 65 104.7',c.highlight,.75));
  return group('gpt-right-satin-sleeve',
    path('M80.5 95.6Q84.4 94.8 86.4 99.1L93 113.7Q94 115.4 96 113.9L101.2 109.3Q103.3 108.2 104.8 111.6Q105.1 113 103.5 114.3L95.7 120.5Q90.1 124.2 86.7 120.4Q84.8 118 83.8 113.7L79.3 103.3Q76.4 97.5 80.5 95.6Z',c.mid,c.contour,.65)+
    path('M81.4 97.8Q83.8 97.3 85 100.6L90.7 114.3Q92.5 118.6 96.4 115.9L101.9 111.5L102.8 112.4Q97.8 118.6 92.4 120Q88.9 120.3 87.8 115.7L83.8 105.3Z',c.pearl)+
    path('M86.7 115.7Q88 123 93.3 121.4Q98.2 119.7 101.6 115.4Q97.5 118.8 93 119.3Q89.8 120.2 88.6 116.7Z',c.shadow)+
    line('M82.5 99.8L86.2 108.8M91.6 116.9Q95.2 117.4 98.1 114.8',c.highlight,.75)+
    line('M87.6 116.2L89.5 117.7M90.1 120L93.7 119.4',c.metal,.55)+
    path('M100.1 110.5Q101.7 108.6 103.3 109.1L105.3 112.5Q105 114 103.1 114.7Q101.5 113.9 100.1 110.5Z',c.shadow,c.contour,.55)+
    line('M101.6 110.2L104 113.3',c.highlight,.75));
}
function hands(){
  return group('gpt-collar-pinch',
    path('M63.3 102.7L63.2 101Q63.3 99.7 64.5 99.1L66 97.6Q66.9 97.1 67.2 97.9Q67.5 98.5 66.5 99.3L65.7 100.2L66.5 100.5L67.4 99.8Q68.4 99.2 68.7 100Q68.8 100.8 67.8 101.5L66.9 102.3Q66.1 104.5 64.8 104Z',skin.mid,skin.ink,.55)+
    path('M64.1 100.5L65.5 99.5L65 101L66.3 101.7L65.6 103.1L64.2 102.8Z',skin.light)+
    line('M65.5 100.2L66.2 101.1M64.7 102.5L65.8 102.9',skin.shade,.45))+
    group('gpt-cloud-cupped-palm',
    path('M103.5 111.7L103.8 109.6L103.8 108Q103.8 107.1 104.6 107Q105.4 107.1 105.4 108.2L105.5 109.5Q107 110.3 108.6 109.3L110.4 107.9Q111.2 107.4 111.6 108.1Q111.9 108.9 110.8 109.8L110 110.5Q110.2 111.6 108.9 112.2L107.1 113.3Q105 114.3 103.5 111.7Z',skin.mid,skin.ink,.55)+
    path('M104.6 110L105.8 110.7Q107.8 111.1 109.5 109.8L108.8 111.2Q106.9 112.8 105.2 112.4Z',skin.light)+
    line('M105.2 109.8L105.7 111M108.1 112L109.3 111.5',skin.shade,.45));
}
function collar(){return group('gpt-neck-and-lapels',
  path('M66 85.9Q70 87.6 73.8 85.9L74 90.2Q75.1 91.2 77 92L73 96L69.8 94.2L67 96L62.7 92Q65.7 91 66 89.7Z',skin.mid,skin.ink,.45)+
  path('M66.2 86.3Q70.1 88.6 73.6 86.5L73.6 88.2Q70 90 66.2 88.1Z',skin.shade)+
  path('M68 89Q70.3 89.8 72.4 89.1L73 91.4L70 93L67 91.5Z',skin.light)+
  path('M64 90.8L69.7 94.1L67 98L61.8 93.5Z',c.pearl,c.contour,.55)+
  path('M74.8 90.8L70.3 94.1L73 97.9L78.2 93.3Z',c.mid,c.contour,.55)+
  line('M64.5 92.1L67.4 94.3M74.5 92.1L72.9 93.7',c.highlight,.75)+
  path('M69.8 94.5L71.4 95.2L71.7 97.1L70 98.3L68.7 96.8Z',c.gem,c.contour,.5)+
  line('M70 95.3L70.5 96.6M63.4 102Q62 109 63.1 114.7M75.1 102Q76.7 109.4 75.4 114',c.highlight,.65));}
function hair(front){return front ? group('gpt-temple-curl-ribbons',
  path('M53 77Q49 85 51.8 92Q55.7 100 49.4 106.2Q52.1 101 49.5 96Q46.6 87 51.3 79Z',c.mid,c.contour,.5)+
  path('M88 77Q92.5 84 89.8 93Q87 100 93.3 106Q89.5 99.7 92 94Q95 86.1 89.7 79Z',c.shadow,c.contour,.5)+
  line('M51.8 82Q49.7 87.3 52.2 93.6Q53.6 98 51.7 101.4M89.1 82Q91.4 87.8 89.4 93',c.highlight,.8)+
  line('M62 49Q60.8 53 63 56.7M76 49Q76 53.9 80 57',c.pearl,1)) : group('gpt-long-curl-tips',
  path('M43.1 108Q38.4 118 43.1 126Q48.4 133.8 42 142.8Q45.2 136.4 40.9 129.5Q36 119.6 41.8 110Z',c.shadow,c.contour,.45)+
  path('M96.5 109Q102.3 118 97.4 127Q92.9 135 99.7 143Q96.8 136.4 100.1 129.6Q105.2 119.4 98.3 110Z',c.mid,c.contour,.45)+
  line('M42 113Q39.6 119.3 43.7 126.7M98.7 114Q101.2 120 97.7 126.3',c.highlight,.85));}
function skirt(){return path('M66 139Q65 159 71 180L76 197L73.5 197Q66.8 178 63.8 158Z',c.shadow)+
  path('M69 143Q69.8 163 75.7 182L80 196L78.6 196Q71 177 68.2 157Z',c.pearl)+
  line('M65.6 145Q65.2 158 68.6 168.8M72.5 177.4L77.1 191M48 174L45.5 184',c.metal,.6)+
  line('M69.6 149Q70.2 162 72.8 172',c.highlight,.8);}
function legs(){return group('gpt-calf-and-ankle',
  path('M60 143L68 143L65 165Q62.2 174 60.1 184L58.6 198L54.7 198Q53.8 194 56 183Q59.6 171 59.1 164Z',skin.mid,skin.ink,.55)+
  path('M61.4 148L65 148L62.9 166L58 190L57.3 195L56.1 194.3L57.4 183.4L61.2 165Z',skin.light)+
  path('M73 145L80 145L77.8 168L73.9 194.7L69.9 196Q69.1 191 71 181L72.4 165Z',skin.mid,skin.ink,.55))+
  group('gpt-pearl-shoes',path('M54.8 194.4Q57 195.8 59.4 194.4L59.3 199Q59.3 201.4 62 203L62.4 206Q58 207.4 53.1 205.7L53.2 202Z',c.mid,c.contour,.65)+
  path('M70 193L74.1 192.7L75.3 198L78 200.4L77.7 203Q73 204.1 69 202.5L69.2 198.5Z',c.shadow,c.contour,.6)+
  path('M55.3 197L57.8 197L58 201.9L60.3 204L54.7 204Z',c.pearl)+
  line('M53.5 205.2Q58.1 206.2 61.9 205.2M70 201.8L77.2 202',c.metal,.7)+
  path('M55.6 199.3h2v1.5h-2Z',c.gem)+line('M70.9 196.2L73.2 199.5',c.highlight,.7));}
function bangs(){return path('M50.6 53Q54.2 44.9 66.1 46Q70 46.2 71 49.7Q73.9 45.7 80.5 48Q88 51 90.7 58L90.5 73Q84 70.2 79.6 64L81.2 70.3Q73.3 67.2 69.7 56.3Q65.4 64.5 59.3 69.8L60.5 64.8Q55.8 71.9 50.1 74Q54.4 64 50.6 53Z',c.mid,c.contour,.55)+path('M69.8 49.6Q69.5 57 62.7 63.9L57.9 67.1Q62.5 59.9 64.2 51.1Z',c.pearl)+path('M73.4 50Q74.6 58.1 81 63.4L78.2 58.1L77.1 51.8Z',c.shadow)+line('M64.6 49.5Q62 56.6 58.3 60.7M74.4 50.9Q75.9 57.5 80.1 61.2M86.1 56.1Q88.6 61.7 88.6 67.8',c.highlight,.85)+line('M69.7 49.5L69.6 53.2M61.9 62.2L59.9 66.4',c.metal,.55);}

export const refinement={id:'gpt',fringe:bangs,notes:[
  'V4：肩—肘—腕采用同一完整银缎轮廓，互补图层分离前臂与头发；修正原站姿腋边残留。',
  '捻领手有对向拇指和短指腹，托云手以弧形掌根承重；颈部、翻领和胸口分层。',
  '重画面侧卷束与收尖发尾、定向缎褶及收踝鞋头；保留脸、龙角和云朵坐标。'],
  refine({slot,svg,poseId}){
    if(slot==='hair-front'||slot==='hair-back')return overlay(svg,hair(slot==='hair-front'),'gpt-v4-hair');
    if(poseId!=='gpt')return svg;
    if(slot==='top-body')return overlay(replaceGroup(tailoredBodice(svg),'redrawn-shoulders',armPlane('left','upper',sleeve('left'))+armPlane('right','upper',sleeve('right'))),collar(),'gpt-v4-neck');
    if(slot==='top-arms')return replaceGroup(svg,'pose-front-arms',armPlane('left','forearm',sleeve('left'))+armPlane('right','forearm',sleeve('right'))+hands());
    if(slot==='bottom')return overlay(svg,skirt(),'gpt-v4-satin');
    if(slot==='legs')return replaceDrawing(svg,groundedLegs(legs(),207),'gpt-v4-legs');
    return svg;
  }};

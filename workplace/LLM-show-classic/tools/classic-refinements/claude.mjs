import { path, line, overlay, replaceGroup, replaceDrawing,groundedLegs, tailoredBodice, skin } from '../classic-refinement-kit.mjs';

// Native 140 x 226 coordinates. The front hand is drawn around the book edge;
// it is deliberately different from the downward skirt-pinch on the other side.
const c = {
  ink:'#76543f', shade:'#c4ad94', mid:'#e8d6bd', light:'#fff1d8', white:'#fff9e9',
  gold:'#bc914f', goldLight:'#eacb8a', hair:'#e38a46', hairInk:'#9c4f2c', hairLight:'#ffd597',
};

function sleeve(side){
 if(side==='left')return path('M57.2 96.3Q53.3 96 51.3 101.3L47.3 111.5Q44.7 117.6 48.2 120.7Q51.6 123.6 55.3 118.8L59.3 113.2Q59.8 111.8 57.9 110.1Q56.8 108.9 55.2 110.6L52 113.4Q51.3 114 51.7 112.4L59.9 102.1Q63.5 96.7 57.2 96.3Z',c.mid,c.ink,.6)+
 path('M55.7 98.4Q52.8 101.1 51.8 105.9L48.9 113Q47.5 117.4 49.6 119Q52.1 119.2 54.6 115.8L57.6 112.1L56.3 111.6L52.5 115.4Q49.4 117.4 50.3 112.8L55.2 102.3L57.8 99Z',c.light)+
 path('M46.7 115.6Q46.8 120.1 49.6 120.4Q52.1 120.7 54.4 118.1L53.2 120.3Q49.6 123.8 47.2 119.3Z',c.shade)+
 line('M54.7 99.9L52.6 104.2M48.5 116.4L50.3 117.5M51.7 118.4L53.6 117.1',c.white,.65)+
 path('M54.4 111L56.8 108.9L59.5 112.7L57.5 114.5L56.7 113.8L55.7 114L55.2 112.7L54.1 112.3Z',c.white,c.shade,.55);
 return path('M81.5 96.3Q86.1 95.8 88.3 102L93.6 113Q95 116.3 94.7 120L93.7 128.5Q93 132.5 91.3 133.1L87.6 132.6Q85.5 129.7 85.5 125.9L86.6 116.5Q86.9 115 85.5 112.5L80 104.1Q76.2 97.3 81.5 96.3Z',c.mid,c.ink,.6)+
 path('M81.9 98.6Q84.4 98 86.2 103.5L90.5 113.6Q92.1 118.5 91 125.3L89.8 130.8L88.1 130.7Q87 126.1 88.2 120.8Q89.1 117.2 87.6 114.3L83.8 107.4Z',c.light)+
 path('M93.2 115.6Q94.3 121 92.4 129.5L91 131Q92 126 91.7 122.9L90.9 119.2Z',c.shade)+
 line('M83.2 99.9L85.1 104.4M88 119.9L89.3 122M90.1 128.4L91.5 126.2',c.white,.7)+
 line('M88.2 113.4L91 115M87.5 117.2L89.3 118.7',c.shade,.6)+
 path('M86.8 130.5Q89.3 131.5 92.1 131L91.8 134L90.7 134.2L89.9 133.8L89 134.4L87.8 133.9L86.6 132.8Z',c.white,c.shade,.55);
}
function shoulders(){return '<g clip-path="url(#pose-upper-left)">'+sleeve('left')+'</g><g clip-path="url(#pose-upper-right)">'+sleeve('right')+'</g>';}




function bookArm(){return '<g id="claude-book-edge-grip"><g clip-path="url(#pose-forearm-left)">'+sleeve('left')+'</g>'+
 path('M56.8 111Q57.6 109.6 58.8 109.3L61.7 107.2Q62.5 106.8 62.9 107.5Q63.2 108.1 62.1 108.8L60.9 109.7L63 109.2Q63.9 109.2 63.8 110Q63.4 110.7 62.5 111.1L63.3 111.2Q63.9 111.6 63.4 112.2L61.3 113.1Q59.3 114.8 57.7 113.7Z',skin.mid,skin.ink,.5)+
 path('M57.8 111.1L60 109.9L60.8 110.4L60 112.7L58.7 113Z',skin.light)+
 line('M60.8 110.4L62.5 110.1M60.9 112L62.7 111.8',skin.shade,.45)+'</g>';}

function skirtArm(){return '<g id="claude-skirt-pinch"><g clip-path="url(#pose-forearm-right)">'+sleeve('right')+'</g>'+
 path('M87.6 133.3L90.9 133.6L91.7 135.4Q92.5 136.8 91.5 138.2L90.9 139.5Q90.2 140.3 89.5 139.6Q89.1 139 89.8 138.2L90.1 137.1L89.1 136.7L88.3 138L88.9 139.2Q89.3 140.1 88.4 140.3Q87.1 140 86.4 138.4Q85.8 136.3 87.6 133.3Z',skin.mid,skin.ink,.5)+
 path('M88.1 134.3L89.6 134.5L90.6 135.9L88.8 135.7L87.6 137L87.1 136.6Z',skin.light)+line('M87.2 137.6L88 138.7M90.2 136.3L90.9 137.1',skin.shade,.45)+'</g>';}

function neckline() {
  return path('M64.8 86.8L64.7 91.8Q68.5 95.5 74.5 91.8L74.8 86.8L73.4 87.7L73.2 91Q69.6 93.6 66.3 91L66.4 87.8Z',skin.mid)
    + line('M65.2 90.6Q69.7 94.9 74.4 90.6',skin.shade,.65)
    + path('M62.9 92.1L68.9 95L66.2 98.4L60.8 94.2Z',c.white,c.shade,.65)
    + path('M76.3 92.1L70 95L72.3 98.2L78.4 94.1Z',c.light,c.shade,.65)
    + path('M68.6 95.3L70.8 95.3L71.2 99.2L69.4 101L67.9 98.8Z','#76513a',c.ink,.55)
    + line('M69.6 96.2L69.7 98.8',c.goldLight,.65);
}

function curls(front){if(front)return path('M48.7 83.1Q43.6 91.7 47.6 98.2Q52.2 104.6 47.1 112.9L44.4 115Q47.3 108.4 45.4 104.1Q39.8 94.9 46.1 85.3Z',c.hair,c.hairInk,.5)+path('M48 87Q45.1 92.8 49.1 98.6Q51.5 104.5 48.6 108.8L48.9 104Q45.1 97 45.8 93Z','#f3b274')+path('M92.8 83.1Q98.5 91.7 94 99Q89.7 105.2 95.6 113.5L97.4 115.9Q96.2 108.7 95.3 106.1Q100 97.2 96.9 91L94.7 85Z','#cd703a',c.hairInk,.5)+line('M46.8 88.9Q45.4 93.3 48 96.7M95.2 89.5Q96.8 93.3 94.5 97.6',c.hairLight,.8);
 return path('M43.4 114Q38.6 121.5 41.4 128.6Q46.7 138.3 40.3 146L38.7 147.8Q42.7 139.4 39.5 133.9Q35.4 125.8 41.5 116Z','#c76b36',c.hairInk,.5)+path('M96.2 115.7Q101.5 124 97.3 132.7Q93.9 141.4 100 148.6Q96.6 147.9 94.6 143.1Q93.1 138.7 96 131.1Q99.3 123.7 94.8 118Z',c.hair,c.hairInk,.5)+line('M41.8 119.4Q39.4 125.6 42.4 130.3M97.2 122Q99 126.1 96.5 131.2',c.hairLight,.8);}

function embroidery() {
  // Sparse jacquard follows the existing fold rather than a flat noise fill.
  const petals=[[53,155],[50,166],[47,177],[86,154],[89,165],[92,176]];
  return petals.map(([x,y])=>line(`M${x} ${y+4}q-3-2 0-4q3 2 0 4l1 3m-1-3q-3 1-3-1m3 1q3-1 3-3`,c.gold,.6)).join('')
    + line('M59 145Q56 165 53 181M80 145Q83 166 86 182','#f4dfbb',.7)
    + line('M62 146Q59 165 57 180M77 147Q79 166 81 183','#bc9870',.55)
    + line('M45 185Q69 193 95 185',c.goldLight,.7);
}

function feet(){return path('M59.9 178L67.2 178L66.6 195.7L63.8 200L60.5 198L59.9 188Z',skin.light,skin.ink,.55)+path('M72.3 178L79.4 178L79.4 192L77.8 197.6L74.2 197L72.4 190Z',skin.mid,skin.ink,.55)+path('M60.4 195.8Q62.8 197.1 65.7 195.8L66.3 200.2L68.1 203Q68.8 205.4 66.8 207Q62.6 208 59.9 205.9L59.5 201.1Z','#bf9765',c.ink,.65)+path('M73.7 192.9Q76.1 194.5 79 193L79.4 198L80.3 200.8Q80.3 203 77.4 203.8Q73.9 204.5 72.2 202.7L72.9 198.6Z','#c7a476',c.ink,.6)+path('M61.4 198.2L64.4 198.4L64.7 202L66.9 204.5Q63.3 206.1 61.1 204.5Z',c.light)+path('M74.8 195.7L77.7 196L77.5 199.3L74 201.2Z',c.mid)+line('M60.1 205.7Q63.7 207.3 67.6 205.9M72.6 202.4Q76.3 203.8 79.7 202.2',c.gold,.75)+line('M61.1 200.5L65.2 201M73.9 198.3L77.4 198.6',c.ink,.55)+line('M62.1 199.8L64 202M75 197.7L76.6 199.5',c.goldLight,.6);}

function bangs(){return path('M50.5 54Q54.7 46.7 65.1 46.3Q70 43.8 79 48.3Q89.4 52.9 90.7 66.7L89.3 73Q84.1 71.1 81.8 66.1Q76.2 67.2 71.1 62.8Q67.2 59.3 64.7 53.6Q61 58.5 61.8 64Q58.5 63.4 58.5 59.5Q56 65.2 51.3 69.9L50.2 72.5Q50.8 61.2 50.5 54Z',c.hair,c.hairInk,.55)+path('M65.2 48Q69 56 76.2 59.9Q80 62 83.5 60.9Q79.1 63 74.8 60.8Q67.8 56.9 65.2 48Z','#f4ae67')+path('M68.8 47.8Q74.3 48 80 52Q83.7 55.1 84.9 59.2Q78.8 54 73.4 52.2Z',c.hairLight)+path('M53.9 53.6Q52.5 60.4 54.1 63.2L57.3 58.6L57.9 51.7Z','#f5b978')+line('M70.7 49.5Q77.6 50.6 82.3 56.4M55 53.1Q54.1 56.1 54.5 59.7','#ffe1a8',.75)+line('M65.7 54.5Q68.5 61.7 73.8 63.7M84 64Q87 66.7 87.1 70.5','#b86635',.6);}

export const refinement = {
  id:'claude',fringe:bangs,
  notes:[
    'V4：同一肩肘腕外形贯穿主教袖，金茶阴影与绸缎亮面区分转折；抱书指群沿书边贴合，提裙负形单独留白，鞋头与鞋底重新绘制。',
    '抱书掌改为掌根承接短腕、对向拇指与三段收拢指腹，去掉横向伸指；提裙手以拇食指形成深色月牙捏合负形，其余手指并组弯曲。',
    '主教袖整体增加约四分之一松量，用连续曲线连接圆润肩峰、弯肘和饱满前臂腹，再向荷叶腕口收束；掌体原生像素分块，避免细描边吞噬指形。',
    '用低对比颈部阴影、翻领和茶金领结区分颈、肩、躯干；保留原静容眉眼。',
    '蜜橘卷发补明暗分束，裙侧按褶向添加稀疏金线提花；保留原生像素色阶与轮廓。',
  ],
  refine({slot,svg,poseId}) {
    if(slot==='hair-back'||slot==='hair-front')return overlay(svg,curls(slot==='hair-front'),'claude-curl-separation');
    if(poseId!=='claude')return svg;
    if(slot==='top-body')return overlay(replaceGroup(tailoredBodice(svg),'redrawn-shoulders',shoulders()),neckline(),'claude-neck-and-collar');
    if(slot==='top-arms')return replaceGroup(svg,'pose-front-arms',bookArm()+skirtArm());
    if(slot==='bottom')return overlay(svg,embroidery(),'claude-satin-and-jacquard');
    if(slot==='legs')return replaceDrawing(svg,groundedLegs(path('M59.8 143H67.8L66.8 163L66.9 181H60L60.9 163ZM72.1 143H79.6L79.6 161L79 181H72.9L73 162Z',skin.mid,skin.ink,.5)+feet(),208),'claude-v4-laced-shoes');
    return svg;
  },
};

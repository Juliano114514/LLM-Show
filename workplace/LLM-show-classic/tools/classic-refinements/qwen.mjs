import {path,line,overlay,replaceGroup,replaceDrawing,groundedLegs,tailoredBodice,skin} from '../classic-refinement-kit.mjs';

const c={ink:'#2c2b58',shade:'#32345f',base:'#585e9a',light:'#99a8dc',silk:'#f5f2fc',lining:'#d5d8ee',gold:'#c9b18a',paleGold:'#f1ddac'};
const cloth=d=>path(d,c.base,c.ink,.7);

// Each sleeve is one continuous rounded silhouette from shoulder to wrist.
// Complementary clips place the same shape behind/in front of the hair without
// inventing a second sleeve segment or a polygon seam at the elbow.
function leftSleeve(){return cloth('M56.3 95.8Q51.7 95.4 49.3 102.6L44.9 114.2Q43.4 119.8 42.7 124.2L40.3 133.3Q39.6 137.8 44.4 137.1Q50.3 135.8 53 129.1L57.2 112.7Q58.1 109.1 54.8 108.3Q52.4 107.8 51.3 111.5L49.1 116.3Q49.8 109.8 55.2 105.3Q62.6 99.8 56.3 95.8Z')+
 path('M54.4 98.2Q51.6 100.3 49.9 106.4L47.2 113.5Q46.6 117.2 47.5 120.9L49.4 118Q50.1 110.8 56.7 101.1Z',c.light)+
 path('M51.8 112.2Q53 109.7 54.8 110.2L54.6 114.8L50.8 125.3Q49.5 127.9 48.2 126.7Q47.8 123.7 49.1 120.2Z',c.lining,c.ink,.45)+
 path('M52.5 112.4L53.8 111.8Q53.2 118.2 50.1 123.1L50.3 119.7Z',c.silk)+
 path('M43.4 124.7Q44.4 129.4 48.4 126.9Q46.5 133.4 42.5 135.2L41.8 133.8Z',c.shade)+
 line('M41.9 135Q45.7 137 50.2 129.9M47.1 121.5L47.9 124.1',c.gold,.7)+
 line('M53.5 99.7L50.7 106M45 129.3L46.2 128.7',c.silk,.6)+
 path('M51.2 110.5Q52.5 108.5 54.6 108.4L57.2 109.7L56.3 112.1Q53.7 113.2 51.2 110.5Z',c.shade,c.ink,.5)+line('M52.5 110L55.7 110.8',c.paleGold,.7);}

function rightSleeve(){return cloth('M82.6 95.7Q86.5 95.9 89.4 103.3L94.4 116Q96.2 120.5 99 126L102 135.8Q103.1 141.8 98.9 142Q93.4 140.9 89.8 134.7Q87.2 129.9 86.4 123.2L84.4 113.7L79.5 103Q76.2 96.3 82.6 95.7Z')+
 path('M82.9 98.1Q86.1 99.2 87.9 105.6L92 115.3L91.9 119.2Q89.8 118.1 87.9 111.6L84.6 104.7Z',c.light)+
 path('M89.1 116.1Q90.4 114.8 91.7 118.1L97 130.2Q97.5 132.1 96 133L93.9 131Q89.6 124.4 89.1 116.1Z',c.lining,c.ink,.45)+
 path('M90.7 118.2L94.9 129.1L94.1 128.8Q91.9 125.1 90.7 118.2Z',c.silk)+
 path('M88.5 123.6Q90.8 133.7 97.5 139.8Q93.2 138.9 90.1 133.1L88.5 128.1Z',c.shade)+
 line('M89.2 132.5Q94.1 141 99.6 140.7M91.5 120.5L94.5 126.8',c.gold,.7)+
 line('M84 100L86.4 106.7M98.3 133.3L99.5 137',c.silk,.65)+
 path('M92.4 131.2Q94.1 129.8 96.4 130.9L97.8 133.9Q95.6 135 93 133.5Z',c.shade,c.ink,.5)+line('M93.4 131.9L96.8 133',c.paleGold,.7);}

function fanHand(){return path('M52 111.1L51.6 109.5L52 107Q52.2 105.9 53 106Q53.8 106.1 53.7 107.2L53.5 108.3L54.4 108.8L55.4 106.5Q55.9 105.6 56.6 106.1Q57.1 106.7 56.6 107.9L56.5 109.1Q57.5 109.6 57 110.4L54.8 112.4Q53.2 113.4 52 111.1Z',skin.mid,skin.ink,.5)+path('M52.6 108.7L53.8 109.7L55.1 109.4L54.2 111.4Q52.5 111.6 52.6 108.7Z',skin.light)+line('M54 109.2L55.1 109.5M55.2 111L56 110.2',skin.shade,.45);}

function chainHand(){return path('M93.5 132L95.5 132.4L96.1 133.9L97.6 132.5Q99 131.8 99.7 132.7Q100.2 133.9 98.8 135L97.8 135.8L97.5 137.9Q97.2 138.8 96.4 138.2L95.9 136.9Q93.8 137.7 93 135.8Q92.4 134 93.5 132Z',skin.mid,skin.ink,.5)+path('M94 133.1L95 133.6L95.3 135Q96.3 135.8 98.2 133.5L98.7 133.5Q98.1 135.2 96.6 136.1Q94.4 137 93.8 134.9Z',skin.light)+line('M95.9 134.3L96.6 135M96.1 136.5L97 136.2',skin.shade,.45);}

function shoulders(){
  return `<g clip-path="url(#pose-upper-left)">${leftSleeve()}</g><g clip-path="url(#pose-upper-right)">${rightSleeve()}</g>`;
}

function sleeveFronts(){
  return `<g id="qwen-folded-fan-sleeve"><g clip-path="url(#pose-forearm-left)">${leftSleeve()}</g>${fanHand()}</g><g id="qwen-chain-bearing-hand"><g clip-path="url(#pose-forearm-right)">${rightSleeve()}</g>${chainHand()}</g>`;
}

function neckline(){
  return path('M65.4 85.9L73.5 85.9L74 90.5L70.3 93.3L66 91.7Z',skin.light,skin.ink,.5)+
    path('M65.7 86.2L67.2 86.5L67.2 90.2L70 91.9L68.5 92.2L66.2 90.7Z',skin.shade)+
    path('M64 90.4L68.8 92.7L70 98L64.4 95.2L62.9 92.4Z',c.silk,c.ink,.55)+
    path('M74.5 90.4L70 92.8L70 98L75.4 95.3L76.2 92.2Z',c.lining,c.ink,.55)+
    line('M64 92L68.3 94.2L69 96.2M74.6 92L71.5 94.2',c.gold,.65)+
    path('M69.6 94.8l.7-.8.8.8-.8 1.1Z',c.gold)+
    line('M60.1 99.8Q59.4 108.2 60.9 116.1M77.2 100.2Q79 108 77.8 116.2',c.light,.65)+
    line('M65 101.7v13.5M72.9 101.5v13.8',c.gold,.5);
}

function frontHair(){let art=path('M49.9 81Q44.8 89 47.7 96Q51.2 103.3 46.8 111.1L44.3 114Q47.7 106.7 44.9 100.3Q41.5 91.6 47.7 83Z','#6876ae',c.ink,.5)+line('M48.1 86Q46.3 91.1 48.9 96.8M47.1 103.2L46.4 107.8','#b6c3eb',.75);
 for(const [x,y]of [[89.3,78],[91.1,87],[90.2,96],[91.7,105]])art+=path('M'+x+' '+y+'q5.4 2 3.1 5.7l-4.3 3.6q-4.1-2.8-2.1-5.9Z','#6673ac',c.ink,.5)+path('M'+(x-.5)+' '+(y+1.7)+'q2.8.6 2.4 2.1l-3.6 2.8-1.1-1.6Z','#a7b3db')+line('M'+(x-1.2)+' '+(y+6.5)+'l2.9-2.1',c.shade,.55);
 return art+path('M89.2 113.9L94.5 113.4L95 116L90.1 116.9Z',c.gold,c.ink,.5)+path('M91 117L94.2 116.6L96.1 124L92.5 122.1L91.5 125.5Z','#7883bb',c.ink,.45);}

function backHair(){
  return line('M44.8 101Q41.8 108 44.7 113.8Q48 121.2 42.6 130.7M94.5 101.3Q99.1 111 96.7 119.2Q94.2 127 97.8 134.6',c.ink,.7)+
    line('M44.2 104.5Q42.6 109 45 113.4M97 108Q98.2 114.2 96.5 118.1',c.light,.8)+
    line('M42.9 131.3Q45.7 136.2 42 142.5M96 129.9Q95.2 136 99.2 141.2',c.lining,.65);
}

function brocade(){
  let art=path('M65.7 139Q62.1 158.1 64.1 178L68 198L65.3 197.4Q60.5 175 62.2 157.4Z','#d3d5e9')+
    path('M74.7 143Q75.1 159 79 178.4L81.6 196.3L79.4 195.3Q76 179.1 74.1 167.7Z','#e7e7f4')+
    line('M66.1 148Q64.4 159.7 65.1 169.5M69.4 182.3L71.7 195.8',c.silk,.8)+
    line('M53.2 145Q49.8 160.5 46.6 173.2M85.4 147.4Q89 163.6 92.3 176',c.gold,.65);
  for(const [x,y,flip] of [[51,153,1],[48,168,1],[86,154,-1],[90,170,-1]]){
    art+=`<g transform="translate(${x} ${y}) scale(${flip} 1)">`+
      line('M0 0q2-2 3 0q2 2 4 0M1 1q-2 1-1 2q1 1 3 0M4 3q2-1 3 1',c.gold,.55)+
      line('M1.4-.1l1 .5M4.5 2l1 .5',c.paleGold,.45)+'</g>';
  }
  return art+line('M45.9 186.7l4.7 1.2M89.8 187.3l4.2-1.4',c.paleGold,.7);
}

function bangs(){return path('M50.6 53.7Q57.2 46.6 68.9 46.6Q79.5 45.5 86.3 53.3Q91.1 59.1 90.5 71.1L86.9 73Q82.2 69.1 79.8 61.3L79.9 67Q74.3 63.8 70.3 56.6Q64.6 65.7 57.9 68.7L59.7 63.4Q55.4 68.9 50 72.4Q52.8 62.6 50.6 53.7Z','#626caa',c.ink,.55)+path('M67.6 48.9Q61.7 50.3 57.2 55.4L54.3 64.7Q59.1 62.4 63.1 56.1Z','#95a7db')+path('M73.1 49.2Q75.3 57.2 81.6 62.9L84.2 65.1Q80.6 57.8 79.2 51.8Z','#465185')+line('M62.8 50.5Q59.3 54 57.8 58.2M75.6 51.2L78.7 57.4M86.8 59.5L88.4 65.7','#d5dcf4',.75)+line('M69.3 49.8L69.1 53.1M60.7 61.1L57.3 65.6',c.ink,.55);}

function shoes(){return path('M62 179L70.7 179L70 198.4L65.4 200.5L63.8 194Z',c.silk,c.lining,.55)+path('M73.1 179L80.5 179L79 197.6L74.6 199L73.3 192Z',c.lining,c.ink,.45)+path('M65 197.3Q67.6 198.2 70.4 197.1L71 200.7L74.2 203Q75.1 205.4 73.2 206.4Q67.6 207.8 63.5 205.4L63.8 202.2Z',c.base,c.ink,.65)+path('M74.5 195.7L78.9 195.6L80.1 200L82.2 201.6L81.7 204Q78.4 205.4 73.5 203.7L73.3 200.5Z',c.shade,c.ink,.6)+path('M65.4 199.7L68.8 199.9L70.2 202.2L72.9 204.5L65.1 203.9Z',c.light)+line('M64.4 204.9Q68.8 206.6 73.8 205.4M74 203Q78.1 204.5 81.6 203.1',c.ink,.65)+line('M65.5 201.2Q67.9 201.7 70.1 202.3M75.4 198.5L78.8 200.5',c.paleGold,.7);}

export const refinement={
  id:'qwen',fringe:bangs,
  notes:[
    'V4：宽袖按上臂、折肘、腕口与下垂袖腹重画，内衬留出连续负形；持扇手拇指对捏，提链食指弯钩，圆头布鞋收束脚踝。',
    'Second anatomy pass: shared whole-arm Bezier contours, round shoulder volume, fuller elbow-to-cuff taper and gravity-curved wide silk sleeves, with complementary front/back clipping.',
    'Second hand pass: curved palm heels and thenar pads, opposed fan fingers and a rounded chain-hook grip replace block-like palms; all prop anchors remain fixed.',
    'Rebuilt continuous shoulder caps, bent fan arm and the hanging silk sleeve, with a separate lining plane and elbow compression folds.',
    'Drew opposed thumb/index around the fan rivet and an index hooked over the bag chain; both original wrist/prop anchors are retained.',
    'Defined the neck, high turned collar and robe seams; separated face locks and alternating braid lobes, and added cloud brocade along existing silk folds.',
  ],
  refine({slot,svg,poseId}){
    if(slot==='hair-front')return overlay(svg,frontHair(),'qwen-separated-braid-locks');
    if(slot==='hair-back')return overlay(svg,backHair(),'qwen-back-curl-depth');
    if(poseId!=='qwen')return svg;
    if(slot==='top-body')return overlay(replaceGroup(tailoredBodice(svg),'redrawn-shoulders',shoulders()),neckline(),'qwen-neck-high-collar');
    if(slot==='top-arms')return replaceGroup(svg,'pose-front-arms',sleeveFronts());
    if(slot==='bottom')return overlay(svg,brocade(),'qwen-directional-cloud-brocade');
    if(slot==='legs')return replaceDrawing(svg,groundedLegs(path('M59.8 143H67.7L68.8 164L70.4 182H62.4L62.8 165ZM72.7 143H80.6L79.6 165L80.1 182H73.2L73.9 164Z',skin.mid,skin.ink,.5)+shoes(),207),'qwen-v4-silk-shoes');
    return svg;
  },
};

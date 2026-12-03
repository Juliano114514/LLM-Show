import {deepseekHair} from './deepseek-hair.mjs';
import {refineDeepseekAnatomy} from './deepseek-anatomy.mjs';
// Independent DeepSeek pass. Each material is a collection of authored, closed
// surfaces, on the same 140 × 226 fashion proportions as the archived female.
// No image contour, flat underpainting behind the hair, or whole-stage filter.
export const refinement={
  id:'deepseek',revision:'anatomy-curve-pass-3',
  sources:['1000016-436.swf','1000017-448.swf','1014731-402.swf','1014731-482.swf','1028247-482.swf','1001072-442.swf','1017839-421.swf','1012663-421.swf','1023350-421.swf','1023351-421.swf'],
  changes:[
    'Rebuilt shoulder/upper-arm contours with continuous cubic curves, receding skin rims and restrained neck shadows; both hand poses have distinct curved knuckles, relaxed fingers and precise bowl contact.',
    'Converted long tress planes to cubic Bezier contours, preserved the native fine-fibre crown with narrow sweep separations, and drew open cheek curls using the actual 1028247-482 and 1014731-482 material vocabulary.',
    'Removed duplicated sleeve fold overlays, added short recessed sewing seams and adapted the bowl-holding palm and fingers independently to the standing and illustrated poses.',
    'Replaced the entire body with newly drawn neck, trunk and legs, retaining this pass\'s independently authored shoulder and arm contours; no source mannequin drawing is kept underneath the gown.',
    'Removed the rear scalp sheet and duplicated legacy side-falls. Eight asymmetric sea-blue tresses with open curls, fine tapered fibres, short cheek curls and the native SWF crown follow the illustrated outward flow.',
    'Rounded apron is broader with smaller sewn whale, irregular folded lace and waist-tension colour planes.',
    'Bell skirt and the gathered left edge are redrawn as one continuous silhouette; hems have a turned edge, petticoat and local embroidery.',
    'Bent sleeves receive articulated elbow volume, recessed cuffs and stitched openings without changing the grip anchors.',
    'Whale tail and porcelain rice bowl have their own curved highlight, lip, shadow and reflected colour components.'
  ]
};
const p=(d,fill,stroke='none',w=.35,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const l=(d,c,w=.25,extra='')=>p(d,'none',c,w,extra);
const group=(name,inner,transform='')=>`<g data-component="ds-pass-${name}"${transform?` transform="${transform}"`:''}>${inner}</g>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;

function replaceComponent(svg,name,next){
  const start=svg.indexOf(`<g data-component="${name}"`);if(start<0)return svg;
  let depth=0;
  for(const m of svg.slice(start).matchAll(/<\/?g\b[^>]*>/g)){
    if(m[0].startsWith('</'))depth--;else if(!m[0].endsWith('/>'))depth++;
    if(depth===0)return svg.slice(0,start)+next+svg.slice(start+m.index+m[0].length);
  }
  throw new Error(`Unclosed DeepSeek component ${name}`);
}
const defs=`<defs>
<linearGradient id="ds-pass-fabric" x1="0" y1="0" x2="1" y2=".15"><stop stop-color="#20314f"/><stop offset=".35" stop-color="#2e456c"/><stop offset=".7" stop-color="#2b4166"/><stop offset="1" stop-color="#1d2b49"/></linearGradient>
<linearGradient id="ds-pass-porcelain" x1="0" y1="0" x2=".4" y2="1"><stop stop-color="#fffefa"/><stop offset=".55" stop-color="#edf3fc"/><stop offset="1" stop-color="#c8d8eb"/></linearGradient>
<linearGradient id="ds-pass-hair" x1="0" y1="0" x2="1" y2=".25"><stop stop-color="#283b63"/><stop offset=".36" stop-color="#4c71a2"/><stop offset=".62" stop-color="#6488b2"/><stop offset="1" stop-color="#2e466f"/></linearGradient>
</defs>`;

function hemFrill(points){
  let s='';
  for(let i=0;i<points.length-1;i++){
    const [x,y,h=3.4]=points[i],[ex,ey]=points[i+1],dx=ex-x;
    s+=p(`M${x} ${y}Q${x+dx*.46} ${y-.4} ${ex} ${ey}L${ex+.2} ${ey+h*.85}Q${x+dx*.58} ${y+h+1} ${x-.35} ${y+h*.7}Z`,'#f6f5f8','#7f8ba4',.19)
      +p(`M${x} ${y}Q${x+dx*.17} ${y+1} ${x+dx*.1} ${y+h*.7}L${x+dx*.34} ${y+h*.9}L${x+dx*.3} ${y+.4}Z`,'#c6cddd')
      +p(`M${x+dx*.5} ${y+.5}L${x+dx*.54} ${y+h*.82}Q${x+dx*.76} ${y+h+.2} ${ex-.35} ${ey+h*.65}L${ex-.65} ${ey+.4}Z`,'#fffdfc')
      +l(`M${x+dx*.32} ${y+1}Q${x+dx*.3} ${y+h*.4} ${x+dx*.4} ${y+h*.65}`,'#aab4ca',.14);
  }
  return group('separate-underhem-folds',s);
}
function laceEdge(points){
  return group('apron-folded-lace',points.map(([x,y,a,r=1.5],i)=>group('lace-fold',
    p(`M${-r} -.25Q-.45 .8 0 -.1Q.55 .8 ${r} -.3L${r+.25} 1.3Q${r*.8} 2.1 .3 2.2Q-.4 1.5 ${-r*.8} 2L${-r-.2} 1Z`,i%3?'#faf9fb':'#edeff6','#aab2c6',.14)
    +p(`M${-r*.78} .1L${-r*.6} 1.75L-.25 1.4L.1 .1Z`,'#c8cfdf')
    +l(`M.45 .2Q.2 1.2 .75 1.8M-.75 .2Q-.4 1-.65 1.5`,'#fff',.19)
    +dot(.35,1.15,.15,'#98a9c2'),`translate(${x} ${y}) rotate(${a})`)).join(''));
}
function bow(x,y,scale=1){return group('hem-bow',p('M0 0Q-4-3-4 .4L-3 2.2 0 .5Q3 3.1 4 .7Q4-2.5 0 0Z','#6d8caf','#bba57a',.2)+p('M0 .5L-2 5L-.4 4.3L.5 1L1 4.7L2.1 5.1L1 1Z','#3d557b','#bba57a',.17)+dot(.1,.3,.6,'#d6bc88')+l('M-3 .1L-.9 .3M1.1 .2L3-.1','#a8c5e2',.18),`translate(${x} ${y}) scale(${scale})`);}
function embroidery(){
  const stems='M30 189Q33 182 39 182Q46 182 49 188M87 190Q92 182 100 185M33 190Q39 194 48 190M88 192Q94 194 103 189';
  const leaves=[[32,186,-1.4,-2],[34.5,183.8,.4,-2.3],[37.7,182.5,1.7,-2],[41,183.4,1.9,-1.7],[45,185,2.4,-.7],[90,186.8,-.7,-2.3],[93.3,184.4,.6,-2.2],[97,184.5,2.1,-1.3],[100,186,1.7,.6]];
  return group('fine-sewn-botanical-hem',l(stems,'#bca67d',.22)+leaves.map(([x,y,dx,dy])=>p(`M${x} ${y}Q${x+dx*.2-dy*.2} ${y+dy*.25+dx*.15} ${x+dx} ${y+dy}Q${x+dx*.55+dy*.15} ${y+dy*.6-dx*.2} ${x} ${y}Z`,'#b6a47f')+l(`M${x} ${y}L${x+dx*.8} ${y+dy*.8}`,'#eadfc5',.1)).join(''));
}
function skirt(variant){
  const lifted=variant==='standard';
  const outline=lifted?'M58 98Q70 103 82 98Q90 111 90 132C93 159 101 181 109 193Q97 203 81 202Q65 205 50 201Q35 202 22 193C26 173 29 147 32.5 124Q42 129 51 117Z':'M58 98Q70 103 82 98Q90 111 90 132C93 159 101 181 109 193Q97 203 81 202Q65 205 50 201Q35 202 22 193C30 171 34 147 43 132Q51 112 58 98Z';
  const hem=[[22,193,3.7],[28,195,4.1],[34,197,3.5],[40,198,4.2],[46,198.5,3.6],[52,199.3,4.3],[58,201,3.8],[64,202,4.3],[70,202,3.8],[76,202,4.4],[82,201,3.7],[88,200.1,4.1],[94,198.5,3.5],[100,197,4.3],[105,195,3.5],[109,193]];
  let s=defs+group('closed-waist-underlay',p('M55 94H84L85 112H54Z','#213657'))+hemFrill(hem)+group('continuous-bell-skirt',p(outline,'url(#ds-pass-fabric)','#263756',.42));
  s+=group('skirt-tension-planes',
    p('M58 103Q53 122 49 145Q44 174 34 194L43 197Q57 173 59 144Q62 120 62 105Z','#1b2947')
    +p('M55 111Q48 136 46 151Q40 179 30 190L34 192Q45 175 49 154Q51 132 57 114Z','#45658b')
    +p('M67 105Q62 130 64 153Q65 175 58 199L63 201Q72 178 69 150Q69 126 72 107Z','#253b60')
    +p('M77 106Q78 134 84 157Q91 180 93 198L98 196Q92 173 89 153Q83 128 82 107Z','#1b2946')
    +p('M81 117Q84 139 87 154Q91 174 102 193L106 192Q97 172 93 153Q89 130 81 117Z','#3e5b84')
    +p('M79 177Q82 191 80 201L84 201Q86 190 82 179Z','#57749a')
    +l('M58 108Q54 132 51 152Q46 180 39 193M80 112Q83 136 86 153Q89 177 98 193','#7895b7',.22));
  if(lifted)s+=group('gathered-left-skirt-from-grip',
    p('M32.5 124Q39 127 50 121Q44 141 40 159Q35 184 26 193L22 191Q28 164 32.5 124Z','#253c62','#2d4160',.3)
    +p('M33.8 127Q35.9 140 32.7 155Q30 174 25 188L28 191Q35 174 36.7 155Q39 139 36.4 129Z','#496b96')
    +p('M34.5 126Q41.5 131 41.4 141Q40 150 36.9 157Q41 138 36.8 131Z','#162641')
    +p('M36.7 127Q43 126 48 123Q41.4 135 40.6 143L38.8 143Q40.2 134 36.7 127Z','#6482a8')
    +l('M33.1 128Q33 151 28.2 175M36.5 129Q39 140 35.7 151M44.8 127Q41.3 134 41.3 141','#91acc9',.18));
  s+=p('M24 190Q38 200 51 196Q66 202 81 199Q97 201 107 191L108 193Q98 204 81 202Q65 205 50 201Q35 203 22 193Z','#172a48','#233552',.23)
    +l('M24.2 190Q37.5 199 51.1 196Q65.8 201 81.2 199Q96 200.5 107 191','#bfa97d',.27)+embroidery()+bow(46.5,191,.8)+bow(93.2,190,.8)
    +group('outer-skirt-bronze-botanical-scroll',l('M29 181Q33 176 38 177Q43 177 46 184M93 181Q97 176 102 179','#a9936d',.2)
      +p('M32 178.8Q29.4 177.5 30.7 175.3Q33.3 176.4 32 178.8ZM35 177.4Q34 174.2 36.2 173.6Q37.6 176.2 35 177.4ZM39 177.8Q39.6 174.7 42 175.2Q42 177.9 39 177.8ZM95 179.1Q94 176.2 96.1 175.6Q97.8 178.3 95 179.1ZM99 178Q100.4 175.4 102.1 176.8Q101.4 179 99 178Z','#b49d76')
      +l('M31.4 176.5L31.9 178.3M36 175L35.2 177M40.7 176.1L39.5 177.4M96.2 176.6L95.5 178.3','#e8d7b5',.11));
  const apron='M58 103Q70 108 81 103C83 120 88 134 91 151Q94 168 79 175Q61 180 48 168Q44 164 46 153C49 134 54 119 58 103Z';
  s+=group('broad-rounded-sewn-apron',p(apron,'#f4f4fa','#8997ae',.3)
    +p('M58.2 105Q59.3 121 64.7 128Q60.2 115 61.8 106Z','#c5cfdf')
    +p('M65.8 107Q61.1 123 65.4 136L68.3 130Q64.2 118 68.1 108Z','#d3dbe7')
    +p('M75 106Q77.9 120 81.4 129L82.2 123Q79.1 115 78 106Z','#bfcadb')
    +p('M56.3 122Q64.4 136 82.4 127L83.2 131Q67.5 144 58.8 134Z','#cbd4e3')
    +p('M56.8 122.4Q64.9 133.5 79.1 128.5Q69.8 137.9 61.3 132.9Z','#fffdfd')
    +p('M51.5 141Q64.4 153 87 141.9L88.3 146.1Q70 159.3 56.7 151Z','#d5dce8')
    +p('M52.4 141.6Q63 151.5 82.9 145Q69.4 155.6 58.2 149.4Z','#fffefd')
    +p('M47.7 154Q46.6 164 58.1 170.3L60.9 170Q50.1 163.9 51.6 155.1Z','#bdcadd')
    +p('M84.9 148.1Q91.9 162.8 80.6 171.6L77.8 173Q86.7 162.2 84.9 148.1Z','#b9c7dc')
    +p('M81.8 154Q85.5 162.5 79.6 169.5L77.4 171.1Q82.3 163 81.8 154Z','#fffdfd')
    +p('M57.1 101Q69.6 105 82 100.8L82.7 105Q70.8 111 56.6 105Z','#fbfaff','#7e8da9',.23)
    +l('M58.1 104Q69.5 108.2 81.7 104.2','#d0d9e8',.27));
  s+=laceEdge([[57.2,107,75,1.45],[55.5,113,74,1.7],[53.9,119,73,1.45],[52,125,73,1.8],[50,131,73,1.5],[48.2,137,74,1.8],[46.6,143,76,1.5],[45.2,149,78,1.8],[45.4,155,68,1.6],[45.9,161,54,1.8],[49,166,35,1.5],[54,170,18,1.8],[60,173,7,1.6],[66,175,2,1.8],[72,175.6,-4,1.5],[78,174,-16,1.9],[84,171,-36,1.6],[88,166,-63,1.8],[90,160,-81,1.55],[90.5,154,-94,1.8],[88.9,148,-100,1.5],[87,142,-102,1.7],[85.4,136,-103,1.45],[83.8,130,-104,1.7],[82.1,124,-102,1.5],[81.3,118,-98,1.7],[80.9,112,-92,1.45],[80.8,107,-89,1.6]]);
  // The original design's whale is an embroidered lower-right emblem, not a
  // large cartoon sticker filling the entire apron.
  s+=group('small-sewn-whale',p('M70.2 157.1Q69.4 153.7 73 153Q76.8 152.5 78.2 155.2Q79.4 155 81.3 153.7Q81 156.4 78.5 157Q77.9 160.8 74.2 160.5Q71.4 160.3 70.2 157.1Z','#446a96')+p('M70.7 157.8Q73.7 159.9 77.5 158.1Q76 160.5 73.5 159.6Z','#d8e6f2')+dot(72.1,155.5,.24,'#fffdf9')+l('M73.5 151.6Q73.2 149.8 72.3 149.6M74.4 151.5Q75.2 149.8 76.1 150.1M75.4 152Q77.1 151.3 77.5 152','#6486aa',.24));
  return s;
}

function sleeves(svg){
  const cuff=(x,y,a)=>group('folded-cuff',p('M-3.6-1.8L3.6-1.4L3.4 2.6Q1.3 4.5-.1 3.2Q-2.4 4.3-3.8 2.4Z','#f4f4fa','#9daac1',.22)+p('M-3.2-1.4L-2.8 2.2L-.7 3.3L-.8-.8Z','#cbd4e3')+l('M.5-.6Q.2 1.1 1.2 2.8M2-.6L2.7 2.4','#fff',.28)+l('M-3.6-1.4L3.5-1.1','#e7eef8',.36),`translate(${x} ${y}) rotate(${a})`);
  const left=group('deepseek-left-skirt-lifting-sleeve',p('M53.3 64.6Q49 62.8 47.5 70.5C46 78 39 85 37.2 91Q35.8 99 27.8 114.8L35.7 121.2Q43.7 107.9 46.9 96.5C46.4 91.6 52.1 81.9 59.3 73.4Z','#263c61','#263957',.4)+p('M48.4 72.1Q45 83 39.5 90.3Q36.8 97.5 31.2 112.9L33 115.2Q40.3 99.8 42.2 92.8Q48 84.2 52 73.5Z','#476890')+p('M39.1 91.7Q40.7 96 36 103.4L38.4 102Q42.9 97.9 44.5 92.4L42.3 88.8Z','#1a2a49')+p('M42 89.6Q40.2 94.7 37.2 98.6L39.1 97.7Q43.8 94 45.1 90.1Z','#6d88aa')+l('M40.6 91.4Q42.8 92.7 45 91.2M38.1 97.7Q40 99.1 42 96.9M32.5 108.5L30.7 113.1','#8aa8c6',.2)+l('M30.2 110.6L36.7 113.9M29.5 112.1L35.7 115.3','#c3ad80',.22)+cuff(30.7,118.2,-54));
  const right=group('deepseek-right-supper-presenting-sleeve',p('M84 65.1Q87.3 65.8 89.7 72.1L101 91.6L116.1 77.4L122.2 82.5L105.6 101.3Q100.4 106.1 95.5 100.2L81.9 77.6Z','#293f65','#273959',.4)+p('M87.2 72.9L99.2 93.5Q101.2 97.2 104.7 94.5L116.8 82.3L118.4 84.4L106 97.5Q100.5 103 96.4 96.3L84.9 76.4Z','#3f5e88')+p('M97.2 94.7Q100 101.8 105.6 97.3L114.8 88.5L112.7 92.4L106 100.2Q100.5 105.8 95.8 99.2Z','#182a47')+p('M99.4 95.3Q101.8 99.7 104.9 96.8L116 85.6L116.8 85.8L106.2 98.7Q102.1 102.2 99.4 97.7Z','#7390b2')+l('M99.7 99.3Q102.5 102.7 105.9 98.7M108.2 92.3L116.9 83.5','#a3bdd4',.19)+l('M113.5 83.8L119.4 89M112.4 85.2L118.4 90.4','#c8af7f',.22)+cuff(119.2,80.7,-46));
  return replaceComponent(replaceComponent(svg,'deepseek-left-skirt-lifting-sleeve',left),'deepseek-right-supper-presenting-sleeve',right);
}
function bodice(){return group('white-bib-and-recessed-buttons',p('M63.1 62.5Q70.7 64.2 77.8 62.5L80.3 80.9Q70.5 86.6 60.6 81.6Z','#f5f7fc','#b0bfd2',.18)+p('M63.1 63.5Q64.6 68.5 63.1 73.3L62.4 80.4L64.2 81.9Q67 72.5 65.4 64Z','#c9d6e6')+p('M75.7 63.6Q75.6 72.8 78.4 79.7L76.4 82Q72.8 73.1 73.7 64.1Z','#b9c9df')+p('M67.8 64.5Q67.9 72.3 67.1 82.9L69.2 83.3Q70.4 73.1 70.2 64.7Z','#fffdfb')+[66.3,73.0,79.4].map(y=>dot(70.8,y,1.05,'#263c60')+dot(70.5,y-.3,.3,'#6988aa')).join('')+l('M60.9 80.4Q65 84.3 69.1 83.4M72.5 83.1Q76.9 83 79.8 80.3','#8198b6',.19));}
function bowl(cx,cy){return defs+group('porcelain-bowl',p(`M${cx-10.9} ${cy}Q${cx} ${cy+2.5} ${cx+10.9} ${cy}L${cx+8.2} ${cy+6.3}Q${cx} ${cy+12} ${cx-8} ${cy+6.2}Z`,'url(#ds-pass-porcelain)','#5f7595',.28)+p(`M${cx+7.2} ${cy+1.3}L${cx+6} ${cy+6.1}Q${cx+3.9} ${cy+8.4} ${cx-1} ${cy+8.9}Q${cx+5} ${cy+10.1} ${cx+8.4} ${cy+6}L${cx+10.2} ${cy+.5}Z`,'#a9bfd9')+p(`M${cx-9.4} ${cy+1.1}Q${cx-7.6} ${cy+7.4} ${cx} ${cy+8.1}Q${cx-7.9} ${cy+6} ${cx-7.3} ${cy+1.4}Z`,'#fffefb')+p(`M${cx-4.3} ${cy+8.3}L${cx-4.6} ${cy+9.9}Q${cx} ${cy+11.4} ${cx+4.8} ${cy+9.8}L${cx+4.4} ${cy+8.4}`,'#e4edf8','#647a99',.22)+`<ellipse cx="${cx}" cy="${cy}" rx="10.9" ry="2.75" fill="#d4dfef" stroke="#647a99" stroke-width=".25"/>`+p(`M${cx-10} ${cy-.6}Q${cx-9.8} ${cy-3.4} ${cx-7.1} ${cy-3}Q${cx-6.6} ${cy-5.1} ${cx-4.1} ${cy-4.3}Q${cx-2.9} ${cy-6.2} ${cx-.5} ${cy-4.3}Q${cx+2.1} ${cy-6.4} ${cx+4.1} ${cy-4.3}Q${cx+7.3} ${cy-5} ${cx+7.9} ${cy-2.7}Q${cx+10} ${cy-2.8} ${cx+10} ${cy-.6}Q${cx} ${cy+2.6} ${cx-10} ${cy-.6}Z`,'#fffdf5','#d8d9d6',.18)+[[-7,-1.5],[-4,-3.1],[-1.7,-1.2],[1,-3.8],[3,-1.6],[5.1,-3.1],[7.5,-.9],[-5.7,.1],[.3,.4],[4,.3]].map(([x,y],i)=>p(`M${cx+x-.55} ${cy+y}q.35-.6 .85-.3q.5.35-.05.65q-.6.25-.8-.35Z`,i%3?'#fffefa':'#ece9df','#dadbd7',.11)).join('')+l(`M${cx-8.5} ${cy+4}Q${cx} ${cy+7.7} ${cx+8.2} ${cy+3.5}M${cx-7.8} ${cy+5.2}Q${cx} ${cy+8.8} ${cx+7.4} ${cy+4.9}`,'#708eb6',.2)+p(`M${cx-1.7} ${cy+5.3}q1.7-1.1 3.3 0q-1.4 1.7-3.3 0Z`,'#607fa9'));
}
function tail(){return group('sculpted-whale-tail',p('M85 155C99 154 106 142 106 132C97 128 94 119 95 112C102 113 108 120 109 126C111 116 116 110 122 106C123 116 119 127 112 132C110 152 98 168 85 169Z','#263d67','#202f50',.38)+p('M86 161C101 158 106 145 108.5 131Q103.8 126 100.1 118.8Q106.1 122.5 108.4 128.5Q111.2 121.3 118.9 110.7Q116.5 123 110 132.7C109.6 149.5 98.4 163.2 86 165Z','#476891')+p('M88 166C104.7 159.4 110.3 144.4 110.5 133.1Q113.9 127.8 116 124Q112.4 130.3 112 134C111.6 151.5 99.9 166 86.1 168Z','#182b4e')+l('M88.1 163.8C102.1 158.1 107.5 145.1 108.8 133.4M97.5 116Q100.7 123.1 106 128.2M120.4 109.5Q117.3 121.6 111.1 128.4','#89accb',.22));}

export async function refine({pieces,variant}){
  const out={...pieces};
  out.bottom=skirt(variant);
  const hair=deepseekHair(pieces['front-hair']);
  out['back-hair']=hair.back;
  out.top=defs+(variant==='standard'?sleeves(pieces.top):pieces.top)+bodice();
  const [cx,cy]=variant==='standard'?[117,69]:[93,59];
  out.prop=bowl(cx,cy);
  out.back=group('tail-outside-hair-silhouette',tail(),'translate(6 0)');
  out['front-hair']=hair.front;
  return refineDeepseekAnatomy(out,variant);
}

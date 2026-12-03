import {authoredBody} from '../fashion-authored-body.mjs';
// GPT-only refinement. All geometry is authored on the fashion 140×226 stage.
// The archive crown remains at its original scale; no raster contour is used.
export const refinement={
  id:'gpt',revision:'anatomy-curve-pass-3',
  sources:['1014731-402.swf','1014731-482.swf','1026879-482.swf','1000017-448.swf','1001072-442.swf','1017705-488.swf','1023350-421.swf','1023351-421.swf','1023352-421.swf'],
  changes:[
    'Rebuilt silver falls as continuous cubic contours, separated fine fibres and shorter cheek curls; retained the finely authored SWF crown and its fringe, with small tapered overlap shadows.',
    'Redrew both illustrated shoulder/upper-arm silhouettes, pinching thumb and supporting palm with curved phalanges, a visible thenar plane and subtle warm contact creases; refined both standing hands independently.',
    'Replaced the exposed support leg with a continuous thigh/knee/calf curve and localized patella and ankle planes; softened the collarbone transition without changing the archived face.',
    'Pearl bodice compression folds, double interlaced hip clasps, sagging silver chains and restrained hem embroidery.',
    'Rebuilt both hanging sleeves with cubic folds, returned edges, oval cuff joins, small silver stitches and directional closed satin planes; narrow reflected light remains localized on the split hanging panels.'
  ]
};
const p=(d,fill,stroke='none',w=.3,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const line=(d,c,w=.2,extra='')=>p(d,'none',c,w,extra);
const group=(name,s,transform='')=>`<g data-component="gpt-pass-${name}"${transform?` transform="${transform}"`:''}>${s}</g>`;
const clip=(id,s,d)=>`<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${id})">${s}</g>`;


function replaceComponent(s,name,replacement){
  const marker=`data-component="${name}"`,at=s.indexOf(marker);
  if(at<0)return s;
  const start=s.lastIndexOf('<g',at),openEnd=s.indexOf('>',at)+1;
  let depth=1,end=openEnd;
  for(const m of s.slice(openEnd).matchAll(/<\/?g\b[^>]*>/g)){
    depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;
    if(!depth){end=openEnd+m.index+m[0].length;break;}
  }
  if(depth)throw new Error(`Unclosed GPT component ${name}`);
  return s.slice(0,start)+replacement+s.slice(end);
}

const skinDefs=`<defs>
<linearGradient id="gpt-pass-hand-skin" x1="0" x2="1" y2=".1"><stop stop-color="#ffd2b1"/><stop offset=".32" stop-color="#fff0da"/><stop offset=".75" stop-color="#ffe5ca"/><stop offset="1" stop-color="#ffc5a3"/></linearGradient>
</defs>`;

// Ten individually drawn, open-spaced falls follow the reference's light
// silver hair. There is deliberately no scalp / neck plate beneath them.
// Widths taper independently; the fibres follow the bends like 1014731/482.
const falls=[
  ['left-inner',[[59,39,1.5],[54,53,2.3],[53,71,2.2],[54,88,2.1],[50,108,2.3],[49,125,1.7],[46,140,1.3],[41,154,0]]],
  ['left-main',[[56,42,1.7],[49,58,2.6],[47,78,3],[42,98,2.7],[41,117,2.8],[35,135,2.4],[36,151,1.7],[30,169,0]]],
  ['left-outer',[[48,69,.6],[39,82,1.7],[34,97,2.3],[37,110,2.1],[31,124,1.4],[25,133,0]]],
  ['left-low',[[40,106,.5],[34,121,1.8],[35,137,2.1],[28,152,1.7],[30,165,1.2],[23,178,0]]],
  ['left-fine',[[51,51,.7],[44,69,1.3],[43,88,1.4],[37,103,1],[38,116,.8],[33,126,0]]],
  ['right-inner',[[79,39,1.4],[85,54,2.1],[85,74,2.2],[86,94,1.9],[91,111,2.1],[91,130,1.5],[96,145,1],[101,154,0]]],
  ['right-main',[[83,42,1.6],[91,59,2.6],[92,80,2.9],[98,99,2.6],[98,118,2.9],[104,137,2.4],[102,156,1.6],[109,175,0]]],
  ['right-outer',[[91,76,.5],[100,88,1.8],[105,102,2.1],[101,116,1.9],[107,128,1.3],[113,136,0]]],
  ['right-low',[[100,118,.4],[107,132,1.7],[105,148,2],[112,161,1.5],[110,175,1],[116,184,0]]],
  ['right-fine',[[86,52,.6],[94,69,1.2],[94,87,1.3],[100,103,.9],[98,116,.7],[102,128,0]]]
];
function catmull(points,samples=4){
  const out=[];
  for(let i=0;i<points.length-1;i++){
    const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(points.length-1,i+2)];
    for(let j=0;j<samples;j++){
      const u=j/samples,u2=u*u,u3=u2*u;
      out.push(b.map((v,k)=>.5*((2*v)+(-a[k]+c[k])*u+(2*a[k]-5*v+4*c[k]-d[k])*u2+(-a[k]+3*v-3*c[k]+d[k])*u3)));
    }
  }
  out.push(points.at(-1));return out;
}
const num=n=>Math.round(n*1000)/1000;
function contour(samples,fraction=0,width=1,start=0,end=1){
  const from=Math.floor(start*(samples.length-1)),to=Math.ceil(end*(samples.length-1));
  const selected=samples.slice(from,to+1);
  const side=(sign)=>selected.map((q,j)=>{
    const i=from+j,before=samples[Math.max(0,i-1)],after=samples[Math.min(samples.length-1,i+1)],dx=after[0]-before[0],dy=after[1]-before[1],len=Math.hypot(dx,dy)||1;
    const taper=Math.sin(Math.PI*j/Math.max(1,selected.length-1));
    const w=Math.max(0,q[2])*(fraction+sign*width*(width===1?1:Math.pow(Math.max(0,taper),.6)));
    return [num(q[0]+dy/len*w),num(q[1]-dx/len*w)];
  });
  const a=side(1),b=side(-1).reverse();
  // Smooth each side independently: the end joins are deliberate tips, while
  // every strand edge is a continuous cubic instead of a sampled polygon.
  const curves=points=>points.slice(0,-1).map((q,i)=>{
    const prev=points[Math.max(0,i-1)],next=points[i+1],after=points[Math.min(points.length-1,i+2)];
    const c1=[q[0]+(next[0]-prev[0])/6,q[1]+(next[1]-prev[1])/6];
    const c2=[next[0]-(after[0]-q[0])/6,next[1]-(after[1]-q[1])/6];
    return `C${c1.concat(c2,next).map(num).join(' ')}`;
  }).join('');
  return `M${a[0].join(' ')}${curves(a)}L${b[0].join(' ')}${curves(b)}Z`;
}
function fineFall(name,points,front=false){
  const samples=catmull(points),shape=contour(samples);
  const base=p(shape,front?'#e8e2f0':'#d9d1e4','#9f93ad',.15);
  const fibres=[[-.79,.03,'#a398b1',.12,.94],[-.52,.07,'#f9f6fd',.06,.45],[-.4,.045,'#f9f6fd',.55,.92],[-.26,.035,'#b9aec8',.18,.98],[.02,.1,'#fffdfd',.08,.51],[.13,.07,'#fffdfd',.6,.91],[.32,.035,'#c4b8d1',.1,.99],[.57,.055,'#f9f5ff',.14,.71],[.63,.035,'#f9f5ff',.77,.97],[.81,.025,'#aa9eb7',.2,.94]];
  const strands=fibres.map(([f,w,c,a,b],i)=>p(contour(samples,f,w,a,b),c,'none',0,`opacity="${i%3===0?.72:.92}"`)).join('');
  // Small shadows collect at a bend; there is no broad bevel or silk-band shine.
  const shade=p(contour(samples,-.55,.13,.32,.58),'#b9adc9','none',0,'opacity=".42"');
  return group(`fine-hair-${name}`,base+shade+strands);
}
function componentOnly(source,name){
  const marker=`data-component="${name}"`,at=source.indexOf(marker);
  if(at<0)throw new Error(`Missing GPT source component ${name}`);
  const start=source.lastIndexOf('<g',at),open=source.indexOf('>',at)+1;
  let depth=1,end=open;
  for(const m of source.slice(open).matchAll(/<\/?g\b[^>]*>/g)){
    depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;
    if(!depth){end=open+m.index+m[0].length;break;}
  }
  if(depth)throw new Error(`Unclosed GPT source component ${name}`);
  return source.slice(start,end);
}
function backHair(){return falls.map(([name,points])=>fineFall(name,points)).join('');}
function framingHair(source){
  // Extract the genuine crown only. Clipping the entire legacy front-hair
  // layer at y55 also kept its old side-lock bases under the new silhouette.
  const nativeCrown=componentOnly(source,'archive-crown-and-fringe').replace(' clip-path="url(#original-hair-clip)"','');
  const crown=clip('gpt-pass-crown-only',nativeCrown,'M0 0H140V44Q88 45 85 52L81 57L80 49H61L59 55L54 49Q52 46 48 46H0Z');
  const faceFalls=[
    ['front-left-outer',[[54,43,.8],[52,55,1.8],[54,69,1.9],[51,84,1.8],[52,100,1.7],[48,115,1.3],[49,127,.6],[45,136,0]]],
    ['front-left-inner',[[58,45,.7],[56,58,1.3],[58,73,1.4],[55,87,1.2],[57,103,.9],[53,119,0]]],
    ['front-right-outer',[[84,43,.7],[87,56,1.7],[84,72,1.9],[88,87,1.7],[85,103,1.6],[89,118,1.2],[88,131,.5],[92,139,0]]],
    ['front-right-inner',[[80,45,.5],[83,59,1.1],[81,74,1.3],[84,89,1],[82,106,.8],[86,121,0]]]
  ];
  const wisps=group('fine-free-endings',
    line('M53 50C49 58 50 64 46 67Q42 69 42 66','#b0a2bf',.13)+
    line('M86 52C91 59 87 66 94 67Q98 67 99 64','#b0a2bf',.13));
  const fringeFinish=group('fringe-overlap-and-cheek-curls',
    p('M67.2 25.3C65.5 30.6 68.2 36.6 72.7 39.3C69.9 38.6 67.6 36.3 66.6 33.6C65.7 30.9 65.9 27.8 67.2 25.3Z','#b9aec9','none',0,'opacity=".54"')+
    line('M68.2 25.9C67.3 31.2 70.8 36.5 74.9 39.1M62.8 27.7C58.2 32 58.6 38.4 55.4 43.8','#fffdfd',.2)+
    p('M54.6 43.2C52.6 47.6 52.8 51.7 55.6 53.4C54.3 53.7 52.7 52.6 52.5 50.9C51.9 48 52.6 45.4 54.6 43.2Z','#d4c9e0','#a79ab7',.12)+
    line('M54.2 45.5C52.8 49 53.6 51.9 55.6 52.6','#fffdfd',.15)+
    p('M84.1 43.9C86.1 47.6 85.6 51.4 83.1 54.2C86.8 52.3 87.6 48.2 85.1 44.5Z','#d4c9e0','#a79ab7',.12)+
    line('M84.7 45.5C86.6 48.7 85.1 52.1 83.4 53.6','#faf6ff',.16));
  return crown+fringeFinish+faceFalls.map(([name,points])=>fineFall(name,points,true)).join('')+wisps;
}

function knot(x,y,size){
  const loops=Array.from({length:6},(_,i)=>group('knot-loop',line('M-.15-1.8C1.4-2.4 2.9-.7 1.6.6L.35 1.75','#9f91b0',.5)+line('M-.15-1.8C1.4-2.4 2.9-.7 1.6.6L.35 1.75','#faf7fe',.27)+line('M.1-1.7Q1.1-2.15 1.9-1.2','#fff',.16),`rotate(${i*60})`)).join('');
  return group('interlaced-silver-clasp',loops,`translate(${x} ${y}) scale(${size})`);
}
function bodice(){
  return group('bodice-local-satin-planes',
    p('M66.3 58.5Q69.8 60.3 73.3 57.8L72.2 61.3L69 65.3L66 63.3Z','#ffe4cc','#ae9cba',.22)+
    line('M66.5 58.7Q69.8 60.5 73.1 58.2','#fdf9ff',.28)+
    line('M67 63.8L70.8 61.7M68.8 65L72.1 62.3','#d7cde5',.25)+
    p('M61 63Q60 70 64 75Q66 77 67 81L64.7 79.5Q59 73 60 67Z','#d3c6df','none',0,'opacity=".67"')+
    p('M64 64Q62 70 66 74L67 77Q63.2 75.5 62.1 71.7Q61 68 64 64Z','#fffefe')+
    p('M76 63Q81 69 78 76L74.5 80.5L75.2 77Q78.5 72.8 77.6 68Z','#c9bbd8','none',0,'opacity=".56"')+
    p('M76.8 65.4Q80.2 70.5 76.1 76.5L76 74.6Q78.6 70.2 76.8 65.4Z','#fffefe')+
    p('M61.4 84.8Q66 86.3 68.1 88.8L64.8 88.1L60.6 86.6Z','#d6cce2')+
    p('M74.1 86.5Q78 83.9 80.4 84.8L80 86.4Q76.9 85.7 74.1 86.5Z','#c8bad6','none',0,'opacity=".6"')+
    line('M61.2 77.8Q63 79.5 65.6 79.8M74.4 79.6Q77.1 78.7 79.1 76.9','#a99ab9',.19)+
    line('M61.5 78.7Q64 80.7 66.2 80.5M74.8 80.4Q77.5 79.8 79.1 78.3','#fff',.24)+
    line('M61.6 88.9Q69.7 93.1 80.1 88.4','#a79ab7',.23)+
    line('M62 90Q69.6 94 79.6 89.7','#fffdfd',.25));
}
function hipClasp(variant){
  const y=variant==='standard'?101.6:99.2;
  return group('double-hip-clasp-and-chain',
    line(`M58 ${y}Q67 ${y+10} 80 ${y-1}`,'#9487a6',.36)+
    line(`M58 ${y-.35}Q67 ${y+9.2} 80 ${y-1.4}`,'#fcf9ff',.2)+
    [[61.3,y+2.7],[64.4,y+4.2],[67.7,y+4.6],[71.2,y+3.9],[74.5,y+2.1]].map(([x,z],i)=>p(`M${x-.5} ${z}q.3-.6 .9-.3q.6.3.2.8q-.4.4-.9.1Z`,'#ece4f4','#a497b6',.14,`transform="rotate(${i*8-20} ${x} ${z})"`)).join('')+
    knot(58.2,y,1.12)+knot(81,y-.8,1.04)+
    line(`M58.3 ${y+3.5}L57.8 ${y+8.8}M81 ${y+2.8}L82.1 ${y+8.4}`,'#a99ab8',.2)+
    p(`M57.8 ${y+8}l.8 1.2-.8 1.3-.7-1.2Z`,'#fffdfd','#a99ab8',.2)+
    p(`M82.1 ${y+7.8}l.8 1.1-.7 1.3-.8-1.2Z`,'#fffdfd','#a99ab8',.2));
}
function panelFinish(variant){
  const silk=group('panel-silk-contact-and-turns',
    p('M35 164Q31.5 179 26.7 191.6Q29.8 194.5 34 195.9L33.5 197Q27.7 195.7 25.6 192.2Q32 175.8 35 164Z','#c2b2d2','none',0,'opacity=".47"')+
    line('M27.6 192Q30.5 194.9 34.1 195.1','#fffdfd',.38)+
    p('M87.5 167Q91.4 184 99 196.8L98.4 198.8Q92 187.1 87.5 167Z','#b7a6c9','none',0,'opacity=".4"')+
    line('M89 174Q93.8 190 98 195.7','#fffdfd',.29)+
    line('M28.3 190.9l.55-.9m1.2 2.3.6-.8m1.5 2.1.5-.7M95.1 194.8l.5.75m1.2.7.5.7','#a698b8',.16));
  // Stitched knots and climbing leaves remain in a narrow hem band, leaving
  // the cloth body readable at native resolution like the archive white vest.
  const embroidery=group('hem-silver-threadwork',
    knot(36.1,181.5,.73)+knot(92.2,193,.65)+
    line('M34.9 183.5Q33.5 186 32.2 187.8Q31.3 189.4 31.1 191.1M37.7 183.6Q38 186 39.2 188.5M90.8 194.6Q90.3 196.7 89.3 198.2M93.3 194.7Q94.9 196 96.2 196.2','#b0a1bf',.18)+
    p('M33.5 186.2q-1.8-2.1-2.1-.2q-.1 1.1 1.7 1.2M32 188.8q-2.1-.4-1.5 1q.5 1 1.2.2M38 185.4q1-2 1.9-.3q.4 1-1.5 1.3M91 196.6q-2-1.2-1.9.3q.2 1.1 1.5.8','none','#c4b7d2',.18)+
    line('M34 185.5l.8-1.3M37.6 184.7l-.7-1.3M90.5 195.7l.8-1.1','#fffdfd',.2));
  return silk+embroidery+(variant==='standard'?group('slit-edge-sewn-return',line('M63.4 123Q60.7 143 60.5 159Q61.3 183 63.8 199','#9d8bab',.22)+line('M64.1 123Q61.6 144 61.2 159Q62 183 64.3 199','#fdf8ff',.25)): '');
}

function supportingPalm(){
  const skin='url(#gpt-pass-hand-skin)';
  return group('supporting-palm-relaxed-fingers',
    p('M114.3 74.1C115.2 75.3 116.4 76.7 117.2 78C120.7 77.4 122.9 76.8 125.4 75.1C127.1 74 128.7 73.3 130.1 72.8C131.5 72.3 131.2 71.1 129.8 71.6L126 72.7C127.8 71.6 130.1 70.3 131.9 69.4C133.4 68.6 132.8 67.4 131.4 68L125.4 70.6C127 69.3 129.6 67.7 131.1 66.6C132.4 65.6 131.5 64.5 130.3 65.3L123.4 69.3C123.5 68 124.1 66.4 124.7 65C125.3 63.4 123.9 63.1 123.2 64.4C122.1 66.3 121.4 68 119.9 69.5C118.3 71 116.4 72.5 114.3 74.1Z',skin,'#e6a17e',.3)+
    p('M116.1 74.5C118.4 74.5 120.3 74.2 122 73.4C123.7 72.5 124.3 72 125.1 71.8C124.3 73.3 122.4 74.4 120.9 75C119.7 75.4 118.8 75.9 117.7 76.2Z','#fff1de')+
    p('M121.8 68.6C121.6 69.8 121.7 70.5 122.6 71.3C120.8 71 119.4 71.6 118.5 72.7C119.1 71.2 120.4 69.9 121.8 68.6Z','#ffc5a3')+
    line('M120.3 70C121.5 70.6 122 71.1 122.5 72M119.5 73.1C120.5 73 121.4 73 122.2 73.4M125.9 71.9l1.1-.7M126.3 74l1-.5','#d69b7d',.16)+
    line('M130.5 65.7l.55-.3M131.5 68.4l.55-.2M129.6 72.1l.5-.2','#fff8ec',.22));
}

const anatomySkin='url(#gpt-pass-hand-skin)';
function curvedArm(side){
  if(side==='left')return group('left-deltoid-and-inner-elbow',
    p('M56.1 59.6C52.9 59.1 50.9 61.5 49.6 65C47.5 72 43.6 81.8 40.4 88.9C39.2 91.8 39.2 94.2 41.7 95.7C44.3 97.3 46.3 95.5 48.1 92.8C51.2 88.6 54 83.7 56.4 80.1L52.3 77C49.9 80.6 46.5 86.5 44.5 90.2C47.3 83.1 50.8 75 54 68.8C55.2 66.5 57.3 63.7 56.1 59.6Z',anatomySkin,'#efa17d',.36)+
    p('M52 63.5C50.2 66.5 48.2 72.5 46.6 76.9C44.8 81.6 42.6 86.2 41.7 90.3C41.4 92 41.7 93.2 43.1 94.1C41.9 91.5 43.1 88.1 44.7 84.5C47.7 77.8 50 70.1 53.8 63.2Z','#fff1df')+
    p('M54.8 65.9C51.8 72.5 48.9 80.6 46.5 86.2C45.4 88.6 44.7 90.7 45.3 92.3C46.9 90.2 49.3 85.8 51.6 81.5L53 79.7L54.9 81C51.7 85.3 48.9 91 46.7 93.7C45.3 95.2 43.6 95.6 42.6 94.9C42 92 44.5 85.8 46.4 80.6Z','#ffc4a3')+
    line('M42 92.1C42.5 92.8 43.4 93 44.4 92.5M51.2 63.6C51.8 61.8 53.3 60.7 54.8 60.8','#d69c7e',.16));
  return group('right-deltoid-supinated-forearm',
    p('M81.3 61.3C84.4 59.8 86.6 62 89.1 66.5C92.1 71.7 95.7 78.4 99 83.8C103.8 80.6 109.4 76.3 113.9 72.7L117 77.2C112.4 82.1 106.3 88 101.6 91.9C98.7 94.4 96.1 94 93.7 90.4C88.7 83.6 84.6 76.7 80.7 71.2Z',anatomySkin,'#efa17d',.35)+
    p('M84.3 63.3C86.5 64.5 88.8 69.1 90.6 72.4L97.8 84.7C97.4 85.3 96.9 86.2 97 87.1C92.9 81.9 88.9 73.1 85.5 67.7Z','#fff1df')+
    p('M94.2 87.2C96.8 91.1 98.8 91.4 101.4 89C105.9 84.9 110.7 80.2 115.4 76.1L115.8 77C111 82.6 106.1 87.8 101.3 91.1C98.4 93.2 96.2 92.6 94.2 89.5Z','#ffc4a3')+
    line('M97.1 87.5C97.6 88.3 98.6 88.7 99.7 88.1M83 62.8C84.6 63.5 85.3 64.9 85.7 66.3','#d69b7d',.17));
}

function pinchingHand(){
  return group('curved-thumb-index-pinching-a-lock',
    p('M59.9 61.5C58.5 65.9 59.8 68.8 60.6 71.9C61.2 75.5 60.7 78.4 59.2 82.5C62.5 78.6 62.4 75.2 61.6 71.4C60.7 68.3 60.4 65.7 61.8 62.2Z','#d8cde3','#b2a3c3',.16)+
    line('M60.4 63.3C59.2 67.1 61.2 70.5 61.6 73.8','#fffdfd',.22)+
    p('M55.8 75C56.7 75.8 57.8 76.1 59.2 76.2C61 75.2 62 73.5 63 71.9C63.7 70.7 64.2 69.4 64.5 68.3C64.7 67.2 63.8 66.7 63.1 67.7L61.3 70.1C61.6 68.6 61.7 67.6 61.1 67C60.3 66.5 58.7 65.9 58 66.7C57.3 67.5 57.2 68.4 57 69.4C55.6 70.9 55.2 73 55.8 75Z',anatomySkin,'#e6a17e',.29)+
    p('M56.6 73.8C57.3 74.6 58.3 74.8 59 74.4C59.7 73.8 60 73 60.1 72.1L58.5 71.5C57.8 72 57.2 72.9 56.6 73.8Z','#fff1df')+
    p('M58.2 69.8C58.7 68.7 59.1 68 59.7 68.2C60.3 68.3 60.4 69.4 60.9 70C61.5 70.6 62.1 70 61.8 69.4L61.1 67.5',anatomySkin,'#e6a17e',.22)+
    p('M57.8 71.1C58.4 70.5 59 70.5 59.8 70.8L61.2 71.5C61.9 71.9 61.7 72.5 61.1 72.5L59.2 72C58.9 72.2 58.5 72.6 58.3 73',anatomySkin,'#e6a17e',.2)+
    line('M57.1 73.6C57.7 74 58.2 74.1 58.8 73.8M58.6 67l1 .3M63.7 68l-.3.6','#d39679',.15));
}

function supportLeg(){
  return group('curved-thigh-patella-calf-and-ankle',
    p('M62.2 112.4C65.8 112.9 69.8 113.5 73.6 114.3C75.3 130 73.9 145.8 71.1 157.8C70.6 160 70.2 162 70.6 164.9C71.7 174.1 72.5 185.4 72.9 196.8C71.4 199.5 68.6 200.1 66.2 198C64.7 188.6 62.2 179.1 62 168.9C61.8 165 62.6 162.2 62.4 158.3C61.8 143.1 61 126.8 62.2 112.4Z',anatomySkin,'#efa17d',.36)+
    p('M64.4 119.5C63.7 132.4 64.1 145.3 64.9 156.7C65.1 161.2 63.9 164.2 64 168.4C64.3 179.2 66.3 189.3 67.8 196.8L66.7 197C64.3 185.6 62.8 178.4 63.3 167.6C63.7 163.2 63 159.1 63.3 155C62.7 141.3 62.5 129 64.4 119.5Z','#fff1df')+
    p('M71.5 118.8C73.5 131.3 72.5 144.6 69 158.1C68.4 160.8 68.3 163.7 68.7 166.5C69.7 177.2 70.4 186.6 70.8 196.8L72 196.2C71.7 184.1 70.9 173.2 70.2 165.3C69.7 162.5 70.7 158.8 71.1 156.6C74 143.4 74.4 131 73 120Z','#ffc5a3')+
    p('M64.2 159C64.5 161.2 65.7 162.2 67.3 161.8C68.6 161.5 69.2 160.3 69.3 159.1C68.8 160 68 160.6 66.8 160.4C65.8 160.3 64.9 159.8 64.2 159Z','#ffddc0')+
    line('M65 162.5C65.8 163 66.8 163 67.6 162.5M70 192.4C69.8 194.1 69.9 195.6 70.2 196.6','#dca184',.15));
}

function standingLeft(){
  return group('standing-curved-relaxed-hand',
    p('M55.4 115.5L60.8 114C61.2 116.8 62 119.5 63 122C63.8 123.7 64.8 125.1 65 126.1C65.2 127.1 64.4 127.4 63.9 126.5L61.7 122.6C62.1 124.5 63 126.5 63.2 127.6C63.4 128.7 62.4 129 62 127.8L59.7 122.5C60.2 124.5 60.9 126.9 61 128.1C61.2 129.1 60.2 129.3 59.8 128.3L58 123.3C58.3 125.2 58.9 126.6 58.8 127.8C58.7 128.7 58 128.7 57.6 127.8C56.4 124.6 55.7 121.2 55.4 118.7Z',anatomySkin,'#efa17d',.3)+
    p('M56.2 116.2C56.4 120 57.5 122.5 58.6 125.2L59 125.6C57.6 121.9 58.1 118.6 57.4 115.9Z','#fff1df')+
    line('M57.2 119.6C58 120 58.4 120.7 58.8 121.8M59.7 119.8l.7 1.5M61.3 119.3l.6 1.4','#d99c7d',.16));
}

function standingRight(){
  return group('standing-curved-open-hand',
    p('M95.7 73.5L100.1 72.4C100.1 69.2 98.7 65.6 97.3 62.8C96.1 60.4 94.9 58.9 93.2 58C92 57.3 91.3 58.1 92.2 59L94.4 62C92.5 61.2 88.7 59.7 86.7 59.2C85.1 58.8 84.5 60 86 60.6L90.5 62.6L87 62C85.5 61.7 85 62.9 86.5 63.3L91.7 64.9L88.8 64.6C87.4 64.4 87 65.5 88.4 65.9L92.9 67C94.6 68.4 95.3 70.7 95.7 73.5Z',anatomySkin,'#efa17d',.3)+
    p('M93.8 59.3C95.7 60.7 96.4 63.2 97.3 65.5C98 67.6 98.7 69.6 98.5 71.8L97.5 72C97.2 68.2 96.2 65.6 95 62.9Z','#fff1df')+
    p('M94.9 65.4C95.2 63.8 95.4 63.2 95.9 63.4C96.6 64 96.4 65.7 97 66.5',anatomySkin,'#e6a17e',.2)+
    line('M91.2 63.2l2.3.9M92.3 65.2l1.9.6M94.5 68.2C95.3 69.1 95.8 70.2 95.8 71.1','#d99c7d',.16));
}

function necklineAndWeave(variant){
  const detail=group('collar-contact-and-satin-warp',
    p('M65 54.2C67.5 55.6 72 56.3 75.9 54.5L76.3 55.6C72 57.4 67.8 56.7 64.8 55.2Z','#d3c7df')+
    line('M65.3 54.4C68.6 56.1 72.3 56.1 75.4 54.7','#fffdfd',.24)+
    p('M60.2 66C59.3 70.6 60.7 74.1 62.8 76.2C62.2 73.2 60.4 71 60.2 66Z','#c3b5d2','none',0,'opacity=".36"')+
    line('M61.4 69.3C61.3 72.5 62.3 74.5 63.1 75.7M77.8 67.8C79.4 72 78.3 75 76.6 77.6','#fffdfd',.19)+
    [0,1,2,3].map(i=>line(`M${64.6+i*.4} ${84.7+i*.3}C${66.4+i*.4} ${86.3+i*.3} ${69.2+i*.35} ${87.2+i*.28} ${71.5+i*.3} ${87.5+i*.2}`,'#b6a8c7',.08,'opacity=".5"')).join('')+
    [0,1,2].map(i=>line(`M${74+i*.35} ${74.1+i*.3}C${76+i*.3} ${72.7+i*.25} ${76.9+i*.3} ${70.8+i*.3} ${76.6+i*.3} ${69.2+i*.3}`,'#c0b3cf',.085,'opacity=".52"')).join(''));
  return detail+(variant==='standard'?group('curved-elbow-cuff-edges',line('M39.8 96.8C41 97.8 42.1 98.2 43.9 97.6M40.8 99.1C42.1 100.2 43.1 100.3 44.7 99.7M96.7 92.4C98.7 93.5 100.3 93 101.8 91.7','#9c8daa',.14)+line('M41 96.3C42.1 97.1 42.9 97.1 43.5 96.7M97.6 91.4C98.8 91.9 100 91.5 101 90.9','#fffdfd',.23)): '');
}

function pearlSleeve(side){
  const silk='url(#gpt-pass-sleeve-silk)',ink='#aa9bb9',fold='#c6bad5',white='#fffdfd';
  if(side==='left')return group('left-curved-open-sleeve',
    p('M51.8 71.9C53.4 72.4 55.2 73.3 56.8 74C53.4 79.7 49.6 85.7 46.7 91.6C49.4 89.6 53.2 81.7 55.7 73.5L60.1 75.3C57.6 85.7 53.2 94.5 47.7 101.1C45.2 110.2 46.2 121.1 43.6 128.8L40.7 132C40.5 120.6 39.5 110.1 37.6 100.3C36.5 95 37.3 91 39.3 86.2C42.7 80.4 47.1 76.3 51.8 71.9Z',silk,ink,.33)+
    p('M38.8 93.8C39 98.4 40.6 101.6 42.6 103C42.9 112.6 42.3 119.8 42.2 126.9C44.1 119.9 44 108.2 45.6 101.8C41.8 101.7 40.3 98.4 38.8 93.8Z',fold)+
    p('M40.5 101C42.7 107.8 42.5 117.5 42 123.6L41.8 126.6C41.3 115.6 41.7 109.5 40.5 101Z',white)+
    p('M55.7 78.5C52.8 85.8 49.7 91.3 46.7 94.5C45.8 95.6 45 96.2 44 96C46.6 96.2 48 94.8 49.4 93.1C53.4 88.1 56.2 82.8 57.1 79.1Z','#b7a8c8')+
    line('M53.9 79C49 84.1 45.8 90.3 43.8 93.1M40 96.3C40.9 97.7 42.3 98.8 44.2 98M41 99.1C42.1 100.3 43.3 100.7 45.2 99.6M43.7 106.8C43.9 112.6 43.7 118.2 43.2 123.7',ink,.17)+
    line('M42.8 101.8C43.6 102.6 44.3 102.8 45.1 102.2M47.9 91.4C51.5 87.4 53.7 82.8 55.2 79.6',white,.27)+
    p('M55.5 72.8C57.2 73.2 58.8 74 60.3 74.7L58.8 79.7C57.1 79.8 55.6 79 54 77.5Z',silk,'#a99db7',.27)+
    line('M55.3 74.4C57 74.9 58.2 75.5 59.6 75.7M54.6 77.2C55.8 78 57 78.6 58.6 78.7M56.7 76C57.7 74.9 58.5 76.7 57.6 77.1C56.7 77.6 56.4 76.1 57.5 75.6','#b7a8c5',.19)+
    line('M57.4 79.7C57.1 81 57.3 82.8 56.8 84.2','#a294b1',.2)+p('M56.8 83.6l.65 1.1-.8 1.1-.6-1.1Z',white,'#b5a7c3',.17)+
    line('M42.9 112.5C41.6 111 40.9 112.6 41.9 113.4M42.6 118C41.3 116.6 40.9 118 41.7 118.8','#b8abc6',.15));
  return group('right-curved-supinated-sleeve',
    p('M86.5 70.9C88.2 72.7 89.6 74.6 91.3 77C93.4 80.7 95.6 83.8 97.8 85.5C102.6 82.9 108.2 77.4 112 74.2L116.8 78.7C112.8 83.8 106.6 90.5 103 94C102.4 100.7 106.5 109.9 107.3 116.6C108 121.4 106.6 126.6 105.2 130C103.6 128.9 101.9 126.2 100.1 124.1C97.8 114.7 97 105.1 93.9 96.5C91 92 87.8 86.8 86.2 82.9Z',silk,ink,.33)+
    p('M91 77.7C93.7 83.2 96.1 87.9 99.5 89.4C100.6 89.2 102.6 87.9 104.3 86.4C102.8 90.6 100.6 93.3 98.5 93.5C96.4 92.1 93.3 85.7 91 77.7Z','#bfb2cf')+
    p('M100 94C98.1 98.8 99.6 104.4 101.4 110.9C103.1 116.4 102.8 121.5 104.9 127.5C104.7 120.2 105.9 118.3 104.8 112.9C103.5 107.3 100.5 100.1 102.9 94.1Z','#d0c4dd')+
    p('M103.9 96C103.3 102 106 108 106 114.3C107.2 110 104.8 102 104.6 98.4Z',white)+
    p('M103.2 120.5C102.7 122.5 103.6 125.3 105 127.5C105.6 123.7 106.6 121.5 106.6 118.6C105.7 121.1 104.1 122 103.2 120.5Z','#e6dcee')+
    line('M96.7 91.3C98.3 92.5 100 92.3 101.9 90.8M97.8 94.1C98.7 94.7 99.7 94.4 100.7 93.5M100.4 98C99.8 103.2 102.3 108.2 103.3 113.2M103 118C103.1 121.2 103.5 124.1 104.8 126.7',ink,.17)+
    line('M98.3 91C99.5 91.7 100.5 91.1 101.4 90.5M101.6 101C101.3 105.6 104.6 112.8 104.7 118.2',white,.28)+
    p('M111.2 74C112.8 73.6 114.4 72.9 115.9 72.5C117 74 118.2 76 119 77.5C118.2 79 116.7 80.3 115.4 81.2C114.7 78.2 112.7 76.1 111.2 74Z',silk,'#a99db7',.28)+
    line('M113.2 74.5C115 75.4 116.5 77 117.4 78.7M114.7 73.9C116.4 75.2 117.4 76.2 118.2 77.6M114.7 75.5C116 75.1 117 77 116.1 77.2C115.1 77.4 115 76.2 116.1 75.9','#b5a7c4',.19)+
    line('M101.7 105.4C102.5 104 103.6 106 102.5 106.3M104.2 115.2C104.9 114.3 105.5 116.1 104.6 116.3','#b5a7c4',.15));
}

export async function refine({pieces,variant}){
  const out={...pieces};
  out['back-hair']=backHair();
  out['front-hair']=framingHair(pieces['front-hair']);
  const sleeveDefs='<defs><linearGradient id="gpt-pass-sleeve-silk" x1="0" x2="1"><stop stop-color="#d9cde5"/><stop offset=".24" stop-color="#fffdfd"/><stop offset=".63" stop-color="#fffdfd"/><stop offset="1" stop-color="#d4c8e0"/></linearGradient></defs>';
  const top=variant==='standard'?sleeveDefs+replaceComponent(replaceComponent(replaceComponent(pieces.top,'gpt-left-raised-pearl-sleeve',pearlSleeve('left')),'gpt-right-open-draped-sleeve',pearlSleeve('right')),'gpt-sleeve-curved-planes',''):pieces.top;
  out.top=top+bodice()+hipClasp(variant)+necklineAndWeave(variant);
  out.bottom=pieces.bottom+panelFinish(variant);
  if(variant==='standard'){
    out.body=authoredBody('gpt',variant,{arms:curvedArm('left')+curvedArm('right'),frontLeg:supportLeg(),extraDefs:skinDefs});
    out.hands=skinDefs+replaceComponent(replaceComponent(pieces.hands,'gpt-right-palm-beneath-cloud',supportingPalm()),'gpt-left-fingers-pinching-a-lock',pinchingHand());
  }else{
    out.body=authoredBody('gpt',variant);
    out.hands=skinDefs+replaceComponent(replaceComponent(pieces.hands,'left-relaxed-hand',standingLeft()),'right-open-hand',standingRight());
  }
  return out;
}

// Grok: the real default body vocabulary, re-posed before any clothes are added.
import {sharp,toPixelSvg} from '../pixel-svg.mjs';
import {fileURLToPath} from 'node:url';
const p=(d,fill,stroke,width=.7)=>`<path d="${d}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`:''}/>`;
const l=(d,color,width=.65)=>p(d,'none',color,width);
const g=(id,markup)=>`<g id="grok-${id}">${markup}</g>`;
const skinGroup=(id,markup)=>{
  const first=/^<path\b[^>]*\bd="([^"]+)"[^>]*\/>/.exec(markup);
  if(!first)throw new Error('Skin component must start with its complete silhouette');
  return g(id,`<defs><clipPath id="grok-${id}-skin-plane"><path d="${first[1]}"/></clipPath></defs>${first[0]}<g clip-path="url(#grok-${id}-skin-plane)">${markup.slice(first[0].length)}</g>`);
};
const sk={ink:'#df9045',shade:'#fdc68f',mid:'#fbdabb',light:'#fde7cf',shine:'#fee8cf',gripLight:'#ffddc5',gripTurn:'#e6a080',gripWrist:'#dfbea8',gripContact:'#bc9081'};
const c={ink:'#241d29',deep:'#302733',shade:'#3c303d',mid:'#4e3d4c',lit:'#786070',black:'#211c27',red:'#6b1835',redLit:'#a43c58',gold:'#c5a16b',goldLight:'#f1dcb2',goldDark:'#896647',lace:'#fff4e7'};
const h={ink:'#70421e',shade:'#ad6f2d',mid:'#e5b16a',light:'#ffdc94',shine:'#fff1ce',deep:'#8c5524'};
// Native pixel column 69 occupies SVG x69..70. Align the paired hair roots,
// crown base and neck to its center, while retaining asymmetrical curl tips.
const nativeHeadAxis=69.5;
const px=(x,y,color,w=1,height=1)=>p(`M${x} ${y}h${w}v${height}h-${w}Z`,color);
const inner=svg=>svg.replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,'');

// Source-derived cheek, jaw, ears and chin: retain the real default outline.
const originalFace=await sharp(fileURLToPath(new URL('../../../../qq-show-classic/makeup/default.png',import.meta.url))).ensureAlpha().raw().toBuffer({resolveWithObject:true});
const facePixels=Buffer.from(originalFace.data);
for(let y=55;y<85;y++){
  const xs=[];for(let x=45;x<96;x++)if(facePixels[(y*140+x)*4+3]>128)xs.push(x);
  if(!xs.length)continue;
  for(let x=xs[0]+2;x<=xs.at(-1)-2;x++){
    const n=(y*140+x)*4;if(facePixels[n+3]!==255)continue;
    const rgb=(x<57||x>81)&&y>72?[251,218,187]:[253,231,207];
    facePixels[n]=rgb[0];facePixels[n+1]=rgb[1];facePixels[n+2]=rgb[2];
  }
}
const head=inner(await toPixelSvg(await sharp(facePixels,{raw:originalFace.info}).png().toBuffer()));

// R3: continuous anatomical outlines and continuous tonal planes. The default
// supplies head/body proportions, measured volume and palette, not rounded
// per-row offsets. Rear leg is painted first so the crossed front leg retains
// its complete knee-to-ankle surface instead of interleaved color-run strips.
const legContours={
  // The near thigh starts at the screen-right hip and crosses inward toward
  // the visible stocking. The rear thigh under the train is inferred.
  rear:'M60.7 135.1C58.8 145.6 65.2 152.9 70.3 159.8C70.5 163.7 71.5 167.2 70.8 172.1C70.1 180.8 69 188 68.8 194.6Q68.8 198.1 66.9 200.9Q65.3 203 66.7 205.4Q70.9 207.3 75.1 205.8Q77.1 204.9 75.3 202.9L73.7 199.7Q73.3 197.5 74.1 193.8C76.1 186.9 81.2 178.5 81.9 171.1Q81.8 165.2 80.1 159.3C76.3 151.4 72.9 140.3 69.4 135Q65.4 132.7 60.7 135.1Z',
  front:'M69.1 134.8C67.1 141.8 63.4 155.9 62.1 163.9C62.6 168.4 61.2 171.8 59.9 177.1C58.5 184.4 57.6 191.8 57.8 198.4Q57.9 202.8 57.2 206.6Q57.1 209.2 58.2 210.8Q61.9 212.6 66.4 211.5Q67.3 211.1 66.2 209.5L64.1 205.6Q62.5 202.7 62.6 198.9C64.3 190.4 67.1 181.8 69.7 175.2C71.5 170.7 72.1 166 71.9 161.4C75.6 153.7 81.3 140.9 80.4 134.7Q76.1 131.1 69.1 134.8Z',
};
// R6 envelopes remain locked; R7 only narrows the confirmed front mid-calf.
// These edit continuous Bezier boundaries, not rows of the rendered skin.
// Half-cosine shoulders give zero displacement/slope at each edit boundary.
const preservedLegContours={...legContours};
const calfEdits={
  front:[{start:164.7,peak:171.1,end:177.5,width:1.4},{start:180.8,peak:183,end:185.2,width:-1.2},{start:186.5,peak:189.7,end:192,width:-1.45},{start:191.5,peak:194.5,end:198,width:-.85}],
  rear:[{start:162.7,peak:166.5,end:175.5,width:-1.95},{start:178,peak:182.5,end:187,width:-.7}],
};
function calfOffset(side,y){let value=0,derivative=0;for(const e of calfEdits[side]){
  if(y<=e.start||y>=e.end)continue;
  const rise=y<=e.peak,span=rise?e.peak-e.start:e.end-e.peak,t=(y-(rise?e.start:e.peak))/span;
  value+=e.width*(rise?(1-Math.cos(Math.PI*t))/2:(1+Math.cos(Math.PI*t))/2);
  derivative+=e.width*(rise?1:-1)*Math.PI*Math.sin(Math.PI*t)/(2*span);
}return[value,derivative];}
function calfBezier(side,edge,points){
  const sign=edge==='left'?-1:1,at=t=>{
    const u=1-t,[a,b,c,d]=points;
    const x=u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0];
    const y=u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1];
    const dx=3*u*u*(b[0]-a[0])+6*u*t*(c[0]-b[0])+3*t*t*(d[0]-c[0]);
    const dy=3*u*u*(b[1]-a[1])+6*u*t*(c[1]-b[1])+3*t*t*(d[1]-c[1]);
    const [offset,slope]=calfOffset(side,y);return{p:[x+sign*offset/2,y],d:[dx+sign*slope*dy/2,dy]};
  };
  const fmt=p=>p.map(v=>Number(v.toFixed(7))).join(' ');let result='';
  for(let i=0;i<16;i++){const a=at(i/16),b=at((i+1)/16),h=1/48;result+='C'+fmt(a.p.map((v,k)=>v+a.d[k]*h))+' '+fmt(b.p.map((v,k)=>v-b.d[k]*h))+' '+fmt(b.p);}
  return result;
}
legContours.front=legContours.front
 .replace('C62.6 168.4 61.2 171.8 59.9 177.1',calfBezier('front','left',[[62.1,163.9],[62.6,168.4],[61.2,171.8],[59.9,177.1]]))
 .replace('C58.5 184.4 57.6 191.8 57.8 198.4',calfBezier('front','left',[[59.9,177.1],[58.5,184.4],[57.6,191.8],[57.8,198.4]]))
 .replace('C64.3 190.4 67.1 181.8 69.7 175.2',calfBezier('front','right',[[62.6,198.9],[64.3,190.4],[67.1,181.8],[69.7,175.2]]))
 .replace('C71.5 170.7 72.1 166 71.9 161.4',calfBezier('front','right',[[69.7,175.2],[71.5,170.7],[72.1,166],[71.9,161.4]]));
const rearQ=[[81.9,171.1],[81.8,165.2],[80.1,159.3]];
legContours.rear=legContours.rear
 .replace('C70.5 163.7 71.5 167.2 70.8 172.1',calfBezier('rear','left',[[70.3,159.8],[70.5,163.7],[71.5,167.2],[70.8,172.1]]))
 .replace('C70.1 180.8 69 188 68.8 194.6',calfBezier('rear','left',[[70.8,172.1],[70.1,180.8],[69,188],[68.8,194.6]]))
 .replace('C76.1 186.9 81.2 178.5 81.9 171.1',calfBezier('rear','right',[[74.1,193.8],[76.1,186.9],[81.2,178.5],[81.9,171.1]]))
 .replace('Q81.8 165.2 80.1 159.3',calfBezier('rear','right',[rearQ[0],rearQ[0].map((v,k)=>v+(rearQ[1][k]-v)*2/3),rearQ[2].map((v,k)=>v+(rearQ[1][k]-v)*2/3),rearQ[2]]));
// R5 preserves complete native heel/dorsum/forefoot/toe clusters. Each source
// foot has one rigid mapping, never a row warp or horizontal compression.
// The original R4 skin above the join is clipped, not closed with an end-cap.
const footMappings={
  front:{source:{left:43,top:199,width:23,height:14},sourceAnchor:[53.5,199],targetAnchor:[60.5,199],angle:-10,joinY:202},
  rear:{source:{left:67,top:203,width:20,height:10},sourceAnchor:[76,203],targetAnchor:[72,198.5],angle:-10,joinY:199},
};
const defaultLower=await sharp(fileURLToPath(new URL('../../../../qq-show-classic/bottom/default.gif',import.meta.url))).ensureAlpha().raw().toBuffer({resolveWithObject:true});
const nativeFeet={};
for(const[side,mapping]of Object.entries(footMappings)){
  const rgba=Buffer.alloc(defaultLower.data.length);
  const {left,top,width,height}=mapping.source;
  const radians=mapping.angle*Math.PI/180,cos=Math.cos(radians),sin=Math.sin(radians);
  // Inverse-sample that single rotation with nearest source cells. Re-encode
  // as editable native-grid paths, retaining the exact original pigments.
  for(let y=mapping.joinY;y<226;y++)for(let x=0;x<140;x++){
    const dx=x+.5-mapping.targetAnchor[0],dy=y+.5-mapping.targetAnchor[1];
    const sx=Math.floor(mapping.sourceAnchor[0]+cos*dx+sin*dy);
    const sy=Math.floor(mapping.sourceAnchor[1]-sin*dx+cos*dy);
    if(sx<left||sx>=left+width||sy<top||sy>=top+height)continue;
    const i=(y*140+x)*4,j=(sy*140+sx)*4;defaultLower.data.copy(rgba,i,j,j+4);
  }
  const paths=inner(await toPixelSvg(await sharp(rgba,{raw:defaultLower.info}).png().toBuffer()));
  nativeFeet[side]=g(`${side}-native-rigid-foot`,paths);
}
function drawCurvedLeg(side,dressed=false,preserveOriginal=false){
  const tones=dressed?{ink:'#291f28',shade:'#4a333e',mid:'#654956',light:'#967684',shine:'#b398a4'}:sk;
  const contour=(preserveOriginal?preservedLegContours:legContours)[side],prefix=`grok-${dressed?'stocking':'skin'}-${side}`;
  const planes=side==='front'?
    p('M71 141.1Q67 151.5 64.1 161.2Q65.4 166.5 63.1 173.9C60.6 182.4 59.6 190.6 59.4 199.1Q59.3 204 58.3 207.9L60 209.4Q59.7 205.7 61 200.1C62.6 189.3 64.5 181.1 66.8 173.5Q68.4 168.1 67.6 162.2Q71.9 151.4 75.5 140.4Z',tones.light)+
    p('M77.1 141.8Q75.5 153.1 69.2 162.3Q69.6 169.1 67.6 175Q64.9 183 63.5 193.9Q66.9 184.3 69.5 175.6Q72.6 166.9 72.2 160.3Q78.5 150.6 79.5 142Z',tones.shade)+
    p('M63.4 161.6Q65.9 160.5 68.2 162L67.8 164.2Q65.7 165.4 63.9 164.2Z',tones.light)+
    l('M64.5 166.8Q66.1 167.1 67.3 166.1',tones.shade,.6)+
    p('M58.2 201.7Q57.8 205.8 58.7 207.6Q60.1 209.3 63 209.7L65.3 209.6Q65.9 211 64.3 211.5L59.7 211.4Q57.6 210.4 57.7 208.4Z',tones.shade)+
    p('M59.3 200.8Q59 204.7 60.8 207.7Q63 208.6 65 210L64.4 210.6Q61.2 210.8 59.2 208.4Q58.2 206.6 58.7 203.1Z',tones.light)+
    px(60,210,tones.ink,1,2)+px(62,211,tones.ink)+px(64,210,tones.shade):
    p('M62.3 140.6Q63.9 149.6 72.5 159.3Q72.7 164.8 73.4 168.7Q74.1 174 72.2 183.5L70.9 194.1Q70.6 198.3 69.4 201.4L68.7 203.2L70.6 204.4Q70 200 72.1 194.1C75.2 184.9 77.2 176.5 76.7 169.2Q76 163.8 76.7 159.5Q69.3 150 67.3 140Z',tones.light)+
    p('M68.9 144.1Q72.8 155.9 78.4 160.7Q80.3 166.4 78.8 173.8L74.8 190.6Q79.2 182.1 81.1 173.4Q82.6 165.9 80.1 158.9Q74.4 151.3 71.2 143.8Z',tones.shade)+
    p('M68.9 198.3Q69.4 201.6 72.4 202.9L74 203.8Q74.4 204.7 72.8 205.3L68.2 204.9Q66.4 204.4 67.6 202.1Z',tones.shade)+
    p('M70.4 198.7Q70.3 201.4 72.9 203L74 203.8L72.7 204.3Q70 203.9 69.1 202.4Z',tones.light)+
    l('M73 164.4Q74.6 165.6 76.2 164.5',tones.shade,.55)+
    px(69,204,tones.ink)+px(71,205,tones.ink)+px(73,204,tones.shade);
  const continuous=`<g id="${prefix}" shape-rendering="crispEdges"><defs><clipPath id="${prefix}-surface"><path d="${contour}"/></clipPath></defs>${p(contour,tones.mid,tones.ink,1)}<g clip-path="url(#${prefix}-surface)">${planes}</g></g>`;
  if(dressed)return continuous;
  const join=footMappings[side].joinY;
  return `<g id="${prefix}-native-foot-join"><defs><clipPath id="${prefix}-above-foot"><path d="M0 0H140V${join}H0Z"/></clipPath></defs><g clip-path="url(#${prefix}-above-foot)">${continuous}</g>${nativeFeet[side]}</g>`;
}
// Real vector-area coverage at calf boundaries. Native interior pigment
// clusters stay discrete; only alpha follows the actual stroked silhouette.
// No fitted opacity, blur, width-probe feedback or target-to-control copying.
const calfCoverageArtifacts={},legRenderCache={};
for(const side of ['front','rear']){
  const scale=32,box={left:50,top:side==='front'?164:162,width:36,height:side==='front'?35:37};
  const maskSvg=`<svg xmlns="http://www.w3.org/2000/svg" width="${box.width*scale}" height="${box.height*scale}" viewBox="${box.left} ${box.top} ${box.width} ${box.height}"><path d="${legContours[side]}" fill="#fff" stroke="#fff" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" shape-rendering="geometricPrecision"/></svg>`;
  const high=await sharp(Buffer.from(maskSvg)).ensureAlpha().raw().toBuffer();
  const coverage=[];
  for(let y=0;y<box.height;y++){const row=[];for(let x=0;x<box.width;x++){
    let area=0;for(let yy=0;yy<scale;yy++)for(let xx=0;xx<scale;xx++)area+=high[((y*scale+yy)*(box.width*scale)+x*scale+xx)*4+3];
    row.push(Math.round(area/(scale*scale)));
  }coverage.push(row);}
  calfCoverageArtifacts[side]={method:'32x geometric silhouette area integration; exact native-grid alpha, not author opacity',scale,box,maskSvg,coverage};
  for(const dressed of [false,true]){
    const nativeSvg=`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226">${drawCurvedLeg(side,dressed,true)}</svg>`;
    const data=await sharp(Buffer.from(nativeSvg)).ensureAlpha().raw().toBuffer();
    const geometrySvg=`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226">${drawCurvedLeg(side,dressed)}</svg>`;
    const geometry=await sharp(Buffer.from(geometrySvg)).ensureAlpha().raw().toBuffer();
    const pigment=dressed?[41,31,40]:[223,144,69];
    for(let y=0;y<box.height;y++)for(let x=0;x<box.width;x++){
      const i=((box.top+y)*140+box.left+x)*4,alpha=coverage[y][x];
      for(let k=0;k<3;k++)data[i+k]=geometry[i+3]?geometry[i+k]:pigment[k];
      data[i+3]=alpha;if(!alpha)data.fill(0,i,i+4);
    }
    legRenderCache[`${side}-${dressed}`]=inner(await toPixelSvg(await sharp(data,{raw:{width:140,height:226,channels:4}}).png().toBuffer()));
  }
}
function curvedLeg(side,dressed=false){return legRenderCache[`${side}-${dressed}`];}
const bareRearLeg=curvedLeg('rear'),bareFrontLeg=curvedLeg('front');
const bareLegs=g('continuous-default-volume-legs',bareRearLeg+bareFrontLeg);
function nativeLegs(dressed=false){return curvedLeg('rear',dressed)+curvedLeg('front',dressed);}

// Skin outlines are one native pixel, crisp-edged: the warm contour actually
// survives at 140×226 instead of becoming an AA-soft 0.65px vector boundary.
const sp=(d,fill=sk.mid,stroke=sk.ink,width=1)=>p(d,fill,stroke,width);
// The waist bends into the screen-right hip, with the higher shoulder on
// the skirt side and the near thigh emerging from beneath that hip.
const torso=skinGroup('pose-torso',
 sp('M65.8 85.5Q69.5 87.2 73.2 85.6L73.8 90.2Q79.6 91.1 82.4 94.2Q84.5 98.4 81.8 103.5Q78.4 109.6 77 114.4Q75.3 120.4 78.4 125.7Q82.2 131 82.2 137.7Q80.3 142.7 73.5 144.2Q67.4 146.3 61.1 142.6Q57.5 139.9 58.4 134.1Q59.2 129.5 60.3 125.5Q61.8 120.1 59.9 114.6Q57.6 109.1 56.8 103.1Q55 98.2 57.6 95.7Q61.1 92.8 65.3 91.2Z')+
 p('M66.4 89.1Q69.9 90.3 73.1 89.1L73.4 92.6Q78.4 94.4 79.9 97.8Q81.1 102.4 76.3 110.2Q73 116.7 75.2 122.8Q76.7 128.1 80.1 133.6Q79.5 138.6 74.5 141.8Q67 142.1 62.3 138.7Q60.9 134.2 63.1 127.1Q65.8 120.4 62.9 112L59.8 103Q58.9 99.1 62.2 96.6L66.2 93.9Z',sk.light)+
 p('M65.8 85.9Q69.6 88.4 73.5 86.1L73.6 89Q69.6 91 65.9 88.7Z',sk.shade)+
 p('M57.8 103.2Q58.2 109.6 60.5 115.8Q62.5 121.7 60.5 127.3L59.2 132.7Q57.9 138.4 61.7 140.5L63 140Q60.5 137.8 61.4 134.3Q63.6 127.9 64.1 122.6Q64.9 117.3 61.1 110.3Z',sk.shade)+
 p('M78.4 107.6Q75.3 114.2 75.9 120.7L78.9 127L80 126.6Q77.6 121.1 78.1 116.5L80.4 110.4Z',sk.mid)+
 l('M63.7 95.2L67.3 95.6M71.7 94.8L75.7 93.5M68.5 117.9L68.9 119.2',sk.shade,.7));
const pelvis=g('continuous-hip-thigh-turn',
 p('M60.7 129.4Q67.4 130.7 77.8 128.3Q81.3 132.7 82.1 138.1Q82.1 143.4 79.1 149.4L70.9 150.7L67.6 146.1L65.5 147.3L61.9 145.8Q58.4 142.7 58.7 138.8Q58.8 133.6 60.7 129.4Z',sk.mid)+
 p('M62.5 131.1Q65.8 132.7 69.8 132.2L69.6 137.8L66.6 142.8L66 145.8Q62 144.5 61 138.1Z',sk.light)+
 p('M70.2 132.1Q74.8 131.9 77.7 130.8Q80.3 135.2 79.6 139.5Q78.8 143.9 75.8 148.7L72.8 150.2L68.4 149.4L70.2 143.1Z',sk.light)+
 l('M60.7 129.4Q58.7 134.4 58.7 138.8Q58.7 142.9 61.1 145.2M77.8 128.3Q81.3 132.7 82.1 138.1Q82.1 143.5 79.1 149.4',sk.ink,.8)+
 p('M68.5 139.4Q68.6 142.3 67.7 144.5L66.5 146.3L65.5 145.9Q66.1 142.8 68.5 139.4Z',sk.shade));
// The sleeve and bare body share the loaded heel and wrapped fingers. The
// dressed view reveals the part of this skin that sits in front of the shaft.
const leftArm=skinGroup('axe-arm-and-grip',
  sp('M57 95Q52.4 94.6 51.4 99.5Q50.8 103.3 48.7 107.1L46.1 112.4Q44.6 115.1 42.3 116.2Q39.9 117 36.8 117.2Q34.7 117.8 33.3 117.1L32.1 116.2Q30.7 115.3 29.7 116.4L29.4 117.6Q27.8 117 26.9 118.2Q25.9 119.2 27.3 120Q26 120.6 27.2 121.9L28 122.4Q27.5 123.7 29.2 124.4L31.8 125.1Q34.2 125.9 37.1 125.2Q39.4 125.1 41.9 124.3Q47.4 123.8 51.3 120.1Q53.9 117.9 53.3 113.8Q56.1 107.1 58.7 102.2Q60.5 97.8 57 95Z')+
  p('M55.9 96.1Q53.5 98.9 52.7 103.5Q51.3 108.2 48.6 112.7Q47.9 115.8 44.6 117.7Q41 120 37.3 120L35.8 120Q34.8 121.4 35.7 123.1Q43.8 122.4 48.7 118.7Q51.2 116.7 51.5 113.9Q54.3 108.2 56.6 103Q58.4 98.8 55.9 96.1Z',sk.light)+
  p('M51.5 106.7Q52.6 105 53.5 104.4Q52.6 109 50.8 112L49.4 114L48.4 113.1Z M49.5 114.1L50.8 113.6Q51 116.7 48.7 118.3L46.8 118.7Z M45.8 119.6Q42.9 122.1 38.8 122.7L36.7 123.7L36.3 121.8Q41.1 121.7 44.9 119.3Z',sk.shade)+
  p('M30 116.9Q31.1 116.1 32.2 117.3L33.4 118.7Q35.7 118.7 36.9 120L37 121.3Q35.8 122.6 33.9 122.4L32.6 121.4L32.1 120.1Q30.4 119.1 30 116.9Z',sk.light)+
  p('M33.2 120.7Q34.9 122.6 37.3 121.7L37.6 123.1Q35.7 125 33.3 124.6L31.5 123.7L31.8 122.2Z',sk.gripTurn)+
  p('M49.3 112.6Q49.8 115.8 47.3 117.4Q43.6 120.2 39.4 120.9L37.3 121.3L37.2 120Q42.1 119.6 45.5 117.3Q47.7 115.7 48.8 113Z',sk.shine)+
  p('M33.1 120.1Q34.6 121.4 37.1 120.8Q40.4 120.6 43.1 119.4L44 120.1Q41.3 121.8 37.8 122.4Q34.9 123.9 33.2 122.8L32.3 121.9Z',sk.mid)+
  p('M34.8 122.6Q36.5 122 37.6 121.2Q40.5 121.2 42.6 120.2L43.2 120.8Q41.6 122.4 38.7 123.3Q36.3 124.3 34.7 123.8L33.9 123.3Z',sk.gripWrist)+
  p('M39.2 122.2Q45.4 120.9 48.5 118.3L49.8 117.4Q48.8 119.4 47.3 120.7Q44.8 122.9 40.9 123.1L38.4 123.4Z',sk.gripWrist)+
  p('M34.6 123.4Q36.3 122.7 37.9 122.7L38.7 123.2Q37.9 124.3 36.2 124.5L34.7 124.3L33.8 123.9Z',sk.gripContact)+
  p('M36.7 118.4Q41.3 118 44.4 116.4L45.3 116.6Q42.5 119 37.3 119.7L35.8 119.3Z',sk.shine)+
  p('M27.5 118.7Q28.5 117.9 30 118.5L31.8 119.3L31.3 120.3Q29.2 120.2 27.5 119.3Z M27.7 120.7Q29.1 120.8 31.7 121.1L31.4 122.1Q29.1 122.2 27.7 121.3Z M28.7 122.8L31.4 122.8L31.2 123.9L29.3 123.6Z',sk.gripLight)+
  px(28,118,sk.gripLight,2)+px(30,119,sk.gripLight,2)+px(28,120,sk.gripTurn)+px(29,121,sk.gripLight,2)+px(30,123,sk.gripTurn)+
  l('M27.8 120Q29.1 120.4 30.9 120.5M28.4 122.2Q29.9 122.8 31.6 122.4M32.3 118.4Q33.9 119.6 33.3 121.1','#aa643e',.68));

const rightArm=skinGroup('continuous-skirt-arm-palm',
  sp('M81.2 94Q85.1 93.8 86.7 99Q88 104.4 91 109.7Q94.1 114.1 93.5 118.5Q93.1 122.7 94.1 125.2Q94.5 128.4 96.5 131.7Q98.3 132 99.4 133.4L100.6 135.1Q101.6 136.3 100.7 137.1Q100 137.5 99.4 137L98.4 136.3L97.7 137.2L98.5 138.8Q98.6 140 97.4 140.1Q96.8 140 96.4 139.5L95.2 138.3Q93.5 139 91.8 137.2Q89.6 135.3 90.2 132.8Q88.1 128.1 86.7 123.9Q85.4 119.9 86.2 117.1Q86.2 114.7 84.7 112.1L81 104.2Q79 98.6 81.2 94Z')+
  p('M82.4 97.2Q84.5 99 85.4 104L88.6 111Q90.9 113.7 91 116.7Q89.8 121.6 91.2 126L93.6 132.1Q94.1 133.2 95.4 133.7L96.7 133.7L98.1 134.7L99.2 136.2L98.7 136L97.6 135L96.1 135.8L95.7 136.9Q93.3 136.3 92.3 133.4L90.6 128.8Q89.6 125.3 89.2 121.4Q89 117.6 87.6 114.1L83.3 105.2Q80.9 100.9 82.4 97.2Z',sk.light)+
  p('M83.3 97.2Q85 98.5 86 102.1L87.2 106.5L86.7 107.6L85.9 106.6Q85.3 101.8 83.3 97.2Z M89 111.9Q91.7 114.2 91.9 117.5L91 119.8L90.3 118.9L90.8 116.3Z',sk.shade)+
  p('M89 123Q89.6 127.9 91.6 131.1L92.7 131.9L92.1 129.4Q90.5 126 90.5 122.9Z M91.9 132.5Q93.1 132.7 94.3 134.2L94.7 135.5L93.6 136.1L92.7 135.3Z',sk.shade)+
  p('M93.8 135.6Q95 136.9 96.4 136.6L96.3 137.7L97 139L96.4 139.1L94.9 137.7L93.9 137.5Z',sk.shade)+
  p('M89.7 117.1Q88.8 120.8 90.4 124.5Q92 127.7 92.4 130.6Q93.1 132.4 94.7 133.4L96.4 133.7Q97.8 134 98.4 135.1L97.5 135.7L96.3 135Q95.9 136.6 95 136.6L93.6 136Q91.7 134.7 91 132L88.8 126.6Q87.2 123 87.7 119.4Z',sk.light)+
  p('M92 118.2Q92.5 120.4 92.5 122.5Q92.9 125.3 94.1 127.7L94.4 129.6L93.4 128.2Q91.7 125.8 91.4 122.5Z',sk.shade)+
  p('M92 133.1Q93.3 135.2 95 135.4L95.8 136.4L95 137.5Q93.6 137.7 92.4 136.6L91.6 135Z M97.6 136.7L98.3 137.4L98.2 138.4L97.2 138.8L96.3 137.5Z',sk.shade)+
  p('M94.6 132.6Q96.5 132.8 97.7 133.8L98.4 134.9L97.5 135.8L96.7 135.1Q95.2 135.2 94.4 134.2Z',sk.gripLight)+
  p('M96.4 134.7Q97.5 134.3 98.2 134.9L97.5 136.2L96.4 137.1L95.7 136.5Z',sk.gripTurn)+
  p('M91 133.3Q91.8 133.9 92.7 135L94.6 136L94.1 137.6Q92.9 137.4 91.8 136.5Q90.8 135.5 91 133.3Z',sk.gripWrist)+
  l('M94.9 134.6Q96 135.4 95.7 136.8M97.3 136.4L98.4 136.1','#bc7545',.8)+
  px(93,134,sk.light)+px(96,137,sk.mid));

// The palm and two near finger faces overlap the pole. Short gaps between
// them expose the original shaft; the far fingertips sit on the body layer.
const leftHand=g('axe-grip-front',`<defs><clipPath id="grok-grip-front-mask"><path d="M29.4 115.4H35.1L36.1 117.6L38.3 119.2L38.8 121.4L38.3 123.4L36.5 125.2L31 125.8L31 124.2L28.1 123.8L27.9 122.5L31.9 123L32 122.2L27.4 121.8L26.9 120.3L31.4 120.9L31.6 120.3L27 119.7L26.9 118.2L29.2 117.8Z"/></clipPath></defs><g clip-path="url(#grok-grip-front-mask)">${leftArm}</g>`);
// The front-of-sleeve hand is a clipped view of that same complete skin.
// Clipping changes visibility only; no stroke is redrawn across the wrist.
const rightHand=g('skirt-pinch-front',`<defs><clipPath id="grok-hand-front-mask"><path d="M90 130L96 131L102 133V143H91L90 136Z"/></clipPath></defs><g clip-path="url(#grok-hand-front-mask)">${rightArm}</g>`);
const hands=leftHand+rightHand;
const skinTorsoArms=`<g shape-rendering="crispEdges">${torso+pelvis+leftArm+rightArm}</g>`;
const body=g('independent-default-pose-body',bareLegs+skinTorsoArms+head+
  '<g shape-rendering="crispEdges">'+
 p('M59.2 100.2Q63.3 100.8 67.5 101.9L69.3 104.1L71.3 101.8Q75.7 100.8 80.3 100.2L78.8 109.3Q74.1 112.4 69.7 109.9Q65.3 113.3 60.6 109.7Z','#e0dee9','#9790a9',.7)+
 p('M61 101.6L66.6 103.3L68 105.7Q65.1 109.4 61.8 108.4Z M72.3 103.2L78.2 101.7L77 108.4Q73.4 110.4 71 106.5Z','#f2f0f7')+
 l('M69.4 104.5L69.6 108.6','#aba3bc',.65)+
 p('M61.1 132Q69.4 134.5 79.8 132L79 137.6Q75.9 139 72.1 143.5L68.4 143Q64.7 139.9 60.7 139Z','#e0dee9','#9790a9',.65)+
 p('M62.8 134.2Q69.9 136 77.9 133.9L77.3 136.3Q74.2 137.5 71.2 141.6L69.1 141.3Q66.1 138.4 62.7 137.5Z','#f2f0f7')+'</g>');

// The native lake-blue makeup supplies facial volume and the eye contours.
// The dressed portrait adjusts the glance and smile over that base.
const selectedFace=await sharp(fileURLToPath(new URL('../../../../qq-show-classic/makeup/湖蓝.gif',import.meta.url))).ensureAlpha().raw().toBuffer({resolveWithObject:true});
for(let y=79;y<=85;y++)for(let x=65;x<=75;x++){
 const i=(y*140+x)*4;if(facePixels[i+3])facePixels.copy(selectedFace.data,i,i,i+4);
}
const dressedNativeFace=inner(await toPixelSvg(await sharp(selectedFace.data,{raw:selectedFace.info}).png().toBuffer()));
const face=g('blue-eyes-and-fang-smile',dressedNativeFace+
  // The right outer brow rises under the fringe; shorter left-side shading
  // leaves the brow ends at different heights without tilting the face outline.
  px(74,67,'#b77e37')+px(75,66,'#9a703d')+px(76,66,'#8d6331',2)+px(78,66,'#b77e37')+
  px(61,66,'#e4ab77')+px(62,67,'#b77e37')+px(63,67,'#9a703d')+
  px(78,69,'#422f35')+px(79,69,'#322330')+px(80,69,'#4d342f')+
  px(59,71,'#765258')+px(60,70,'#271d29',3)+px(76,70,'#211c27',3)+px(80,70,'#534254')+
  // Pull both iris reflections to the same side and keep blue between each
  // glint and the white of the eye.
  px(62,71,'#1f4655')+px(61,72,'#7ec4de')+px(63,71,'#fff4e7')+
  px(63,72,'#3988bd')+px(62,72,'#20637d')+
  px(76,71,'#3988bd')+px(77,72,'#20637d')+px(78,72,'#095aa6')+
  px(79,71,'#fff4e7')+px(79,72,'#7ec4de')+
  p('M66.1 80Q69.8 81.1 73.9 78.9Q73.3 82.9 70.7 83.7Q67.9 83.7 66.1 80Z','#713446','#a96d69',.5)+
  p('M67.8 80.7Q70.6 81.2 72.9 79.9L72.2 81.7L71.8 81L68.8 81.6Z','#fff7e8')+
  p('M68.7 82.9Q70.7 82 72.3 82.2L71.2 83.2L69.7 83.4Z','#ce7885')+
  px(73,79,'#925155'));
// Back layers: a small pair of bat wings and a subdued sinuous tail.
let back=g('bat-wings-tail',
  p('M59 99Q48.8 85.8 43.2 82.6Q43.7 96.9 34 104Q44.5 99.3 47.6 108Q51.9 103 59 107Z',c.deep,c.ink,.85)+
  p('M81.6 99Q91.1 84.3 98.1 81.1Q96.9 93.1 109.2 102.2Q99.1 99.1 96.5 108.3Q90.6 102.6 82 107Z',c.deep,c.ink,.85)+
  p('M45 86.5Q49.6 93.7 54.8 100.6L48 101.8L42 100.3Q46 95.3 45 86.5Z',c.mid)+
  p('M96 85.4Q94.9 94.3 101.6 100.5L96 101.3L86.8 102Q90.5 94.4 96 85.4Z',c.mid)+
  p('M45.1 89.8Q46.4 96.9 48.4 101.9L46.3 100.8L43.2 101Q46 95.4 45.1 89.8Z','#645061')+
  p('M93.6 91.2Q91.1 96.6 87.5 101.5L92.6 100.4L95.2 102Q93.2 97.3 93.6 91.2Z','#645061')+
  p('M44.1 87Q45.7 95 41.1 100.1L44.9 99.4L48.1 103.1Q52.1 99.7 55.8 101.7L50.2 96.6Z','#2b2635')+
  p('M96.6 86.2Q94.6 94.6 101.7 100.5L97.7 99.7L95.8 103.4Q91.3 99.7 86.5 102.5L91.8 96.8Z','#2b2635')+
  l('M43.5 83.5Q46.6 92.4 48 102.5M47.4 96.2L39 101.7M48 102.5Q53.6 101.1 57.6 105.1M97.5 83.1Q92.9 93.9 95.8 103.3M94.7 96.9L103.4 100.8M95.8 103.3Q88.9 101.6 83.9 105.5','#856a79',.8)+
  l('M45 85.9Q48.9 96.4 47.8 105M96.3 85.6Q92.4 97.5 96.2 106',c.lit,.75)+
  l('M55.7 101.4Q49.5 96.8 43.8 85.9M84.9 101.9Q91.5 91.5 96.4 84.5','#997987',.55)+
  l('M51.3 99.4L49.8 98.2M46.7 92.8L45.8 90.6M90 95.5L91 93.7M95.3 102.2L96 104.1','#b4949d',.7)+
  p('M83.3 141.3Q106.6 151.2 110 175.7Q112.2 191.8 101.7 200.2Q113.8 192.1 113 178Q113.1 156.1 87.1 138.5Z',c.deep,c.ink,.7)+
  p('M85.3 141.7Q104.6 152.1 109.5 172.1L110.1 175.3Q107 155.4 88.4 144.5Z','#776075')+
  p('M111.1 177.5Q112.2 188.3 106.2 195.1L104.2 197.3Q110.4 186.2 110.3 180Z','#655064')+
  l('M89.6 145.2L92 146.8M109 170.1L109.7 172.9M110.7 184.1L110.3 186.4','#b194a2',.65)+
  p('M101.1 200.2L107.1 192.9L108.6 201.6L104.7 199.9Z',c.mid,c.ink,.65)+
  p('M106.3 195.8L107.2 199.8L105 198.9Z','#9c8090')+px(106,196,'#c5a8b2'));

// The tie holds a thick body of hair. Each face widens where the curl turns
// outward, then narrows and darkens as the lock passes behind its neighbor.
const tailTone={edge:'#684327',recess:'#805634',shade:'#aa784a',body:'#d9a56b',face:'#edc48b',peak:'#ffe1a8'};
const axeSideTail=g('axe-side-tail',
  p('M41.8 81.8Q39.7 91 41.6 97.2Q44.3 105.7 40.9 112.3Q39 115.8 37.2 116.7Q41.3 112.6 40.1 106.1Q37.8 97.2 39.5 89.9Z',tailTone.shade,tailTone.edge,.6)+
  p('M33.2 142.1Q29.8 147.1 31.3 151.5Q32.4 154.1 35.7 154.6Q32.7 155.1 30.9 153.8Q27.7 150.8 30.4 145.3Z',tailTone.shade,tailTone.edge,.54)+
  p('M52 53C44 52 39 61 39.5 72.7C39.8 85.2 46.3 96.2 43.4 107.5C41.2 117.2 32.7 127.6 30.5 139.8C28.5 151.2 35.3 159.3 41.3 155.4Q43.9 154.3 44.2 151.6Q39.2 155.8 35.8 151.5C30.9 145 37.1 134.4 43.9 125.6Q54.8 112.4 50.9 96.9C48.7 87.8 56.4 78.3 54.8 68.7L55 57.3Z',tailTone.body,tailTone.edge,.9)+
  p('M50.5 55.8Q43 58.1 41.7 66.5Q40.5 72.5 43.1 77.4L45.8 79.2Q45.5 76.8 45.2 73.2Q43.3 64.6 50.5 58.2Z',tailTone.face)+
  p('M43.5 79.8L45.2 80.2Q46.7 83.2 47.8 86.8L47 88.3L45.2 84.6Z',tailTone.shade)+
  p('M50.4 56Q46.3 62.2 46.7 68.7Q46.5 73.5 48.5 77.1Q50.9 82.2 49.3 90.1L51.2 86.7Q55.1 75.7 52.3 66.6L53.8 57.1Z',tailTone.shade)+
  p('M45.4 58.8L48.7 56.1L49.9 56.6L46.1 60.7L44.8 63.9L43.1 64.8Z M41.8 69.2L42.7 68.2L42.9 72.3L43.5 74.8L42.5 75.3L41.9 73.5Z',tailTone.peak)+
  p('M43 82.2Q47.4 87.4 48.9 96.6Q50.2 104.5 47.8 111.1Q46.4 113.9 44.6 115.9L45.3 111.6Q47.3 101.8 44.4 93.2L43.3 88.7Z',tailTone.recess)+
  p('M43.8 104.6Q43.7 106.9 42.8 108.4L43.5 109L45.1 107.2L45.2 104.6Z M37.2 126Q34.5 129.8 33 134.4L33 136Q35.4 130.2 38.5 127.5L38.9 125.3Z',tailTone.face)+
  p('M42.1 111.8Q43.2 110.8 44.1 110.9Q43.2 114.3 40.3 117L39.6 118.3Q39.8 115.4 41.2 113.4Z M39.1 123Q40 122.1 40.8 122.4L40.1 124.1L38.8 125.3L38.2 124.6Z',tailTone.recess)+
  p('M43.8 105.3L44.5 105L44.1 106.6L43.2 107.5L43 106.9Z M36 127.6L36.4 128.3L35.1 130.2L34.3 130.5L34.8 129.1Z',tailTone.peak)+
  p('M38.5 130.9Q37.2 134.7 34.9 138.9Q33.4 143.5 34.3 147.3Q35.3 152.2 39.4 153.5L41.8 153.2Q38.3 155.8 35.6 153.3Q31.3 149.7 31.9 144Q32.5 137.3 38.5 130.9Z',tailTone.shade)+
  p('M49.5 101.5C54.5 110.9 53.4 125.1 46.2 136.8Q41.9 142.6 44 147.4Q39.2 145.5 41.6 139.9L45.1 133Q51.2 122.1 50 111.8L47.6 104.7Z',tailTone.shade,tailTone.edge,.55)+
  p('M50.5 116.8Q51.8 122.9 47.2 132.5L45 135.9L45.7 132.5Q48.5 126.6 49.4 120.2Z',tailTone.body)+
  p('M44.4 123.7Q44.2 128.3 40.7 132.5Q38.1 136 38.1 138.4Q36.9 135.8 39.2 132.1Q42.6 127.3 43.1 124.7Z',tailTone.shade,tailTone.edge,.54)+
  l('M46.1 91.5L47.1 94.9M47.7 98.3L47.8 101.8M42.2 124.5L39.7 127.7M34 146.3Q34.5 150.8 37.1 152.2',tailTone.recess,.68));
const skirtSideTail=g('skirt-side-tail',
  p('M112.7 140.7Q112 144.1 111.3 146.4Q110.9 149.7 114 150.4Q112 151.7 110.1 149.9Q108.6 147.6 110.2 144.3Z',tailTone.shade,tailTone.edge,.58)+
  p('M116.8 138.7Q116 142.4 114 144.7Q112.7 146.8 115.6 148Q113.2 148.8 112.9 146.5Q112.6 144.7 114.2 142.6Z',tailTone.shade,tailTone.edge,.52)+
  p('M98.2 76.8Q99.1 81.8 98.9 87.4Q98.8 94.2 101.5 98.6Q98.1 97.3 97.8 90.8L97.7 85.2Z',tailTone.shade,tailTone.edge,.54)+
  p('M86 54.5C95 52.2 100.3 61.9 99.5 73.7C98.8 84.2 94.7 93 98.7 103.4C102.7 114.8 115.9 121.8 118.3 132.2C120.1 140 114.5 147.9 108.4 149.3Q106 151 110.1 154.6Q103.2 154.7 103 149.2Q102.9 145.6 106.5 142.2Q113.6 134.5 105.9 126.2C97.5 117.8 91.1 114.4 89.4 105Q86.3 95.4 88.9 86.5Q93.1 71.6 86.4 64.6L83.2 61.8Z',tailTone.body,tailTone.edge,.9)+
  p('M88.7 56.1Q95.7 56.7 97.7 64.7Q98.4 68.2 97.7 71.1L95.7 73.4Q96 64.7 88 58.9Z M95.3 76.2L96.5 74.7Q96.2 79.4 94 81.8L93.8 80.2Z',tailTone.face)+
  p('M92.5 59.3Q96.3 60.7 97.1 65.3L96.9 69.8L96 69L95.5 64.8L93.3 62Z',tailTone.peak)+
  p('M89.1 62.7Q95.5 71.2 92.9 82.8Q89.6 93.3 91.4 102.1L94.1 108.2L93.7 102.3Q92.5 97.3 94.5 90.6Q98.5 81 97.7 74.7Q95.6 65.6 89.1 62.7Z',tailTone.shade)+
  p('M96.6 85.9Q95.8 89.5 96.1 92.8L95.7 94L95 92.5Q95 89.6 96 87.8Z M96.7 102Q97.4 103.2 98.6 106.6L98.1 107.7L97.1 107.1Q95.5 104.9 95.6 102.3Z M99.1 109.1Q103.7 115.8 110.2 119.9L111.9 122.1L110.1 122.2Q103.4 119 100.8 114.7L98.3 111.2Z',tailTone.face)+
  p('M110.1 122.5Q113.6 124 114.8 128.1Q115.5 130.1 115.4 133.6L113.9 134.3Q113.4 128.7 111.3 126.7L109.6 125Z',tailTone.shade)+
  p('M96.9 91.5Q96.9 96.1 98 100.8L97.8 103.1Q95.5 100 95.8 96.1L95.6 94Z',tailTone.recess)+
  p('M95.7 88.6L96.3 87.9L96 91L95.3 91.8Z M102 113.2L104.2 115.3L106.8 118.8L106.6 120L104.9 119L102.1 115.9Z',tailTone.peak)+
  p('M92.8 103.9Q96 114.4 103.7 121.6Q107.4 125.1 108.8 128.7Q108.8 132.6 107.6 134.3Q106.9 128.5 101.1 124Q94.2 118.5 91.4 110.1Z',tailTone.recess)+
  p('M113.1 126.1Q118.2 131.2 116.9 136.1Q115.8 141.6 111.9 144.6L109.1 145.9Q113.7 140.7 114.3 135.8Q114.9 132.2 113.1 126.1Z',tailTone.shade)+
  p('M113 132Q113.8 135.5 111.9 139L109.4 142.2L107.9 143.4L108.9 141.2Q111.6 137.4 112 134.2Z',tailTone.recess)+
  p('M108.5 141Q106.3 145.1 106.2 148.2Q106.3 151.3 108.9 153.2L107.6 153.1Q103.1 151.4 104.4 147.4Q105 144.7 108.5 141Z',tailTone.recess)+
  p('M94 102.6C96.2 119.2 101.5 122.5 103.3 131.4Q104.6 138.1 100.1 143.6Q98.1 145.8 99.1 148.7Q95.4 147 97.7 142.8Q101.3 137.4 100.3 132.3Q99.5 126.6 95.9 121.4Q91.3 115.5 90.6 108Z',tailTone.shade,tailTone.edge,.55)+
  p('M98.1 125.6Q101.5 130 101.9 134.4L101 138.3L100.1 139.2Q101.3 133.7 98.7 129.4Z M114.1 132.5L115 133.3L114.7 136.7L113.5 138.4L113.6 135.8Z',tailTone.body));
let hairBack=g('asymmetric-gold-twin-tails',axeSideTail+skirtSideTail);
// R10 bangs: a round crown supports three flowing overlapping locks. The
// root-to-tip curves replace the previous angular zigzag across the forehead.
let hairFront=g('round-crown-flowing-fringe','<g shape-rendering="crispEdges">'+
 p('M51.4 55Q55.1 46.6 63.6 46Q69.5 43.8 77 46.2Q86.2 49.2 88 59.3L87 70.7Q84.6 74.7 81.8 70.1L77.8 63.2Q74.9 67.5 71.9 66.9Q66.7 64.8 63.4 61.3Q58.7 68.7 51.1 71.3L51.9 63.9Z',h.mid,h.ink,.75)+
 p('M63.7 46.8Q57.4 49.2 56 56.8Q55.5 62.7 51.5 68.8Q58 66.1 61.8 60.5Q65 55.4 63.7 46.8Z',h.light)+
 p('M63.3 49Q59.5 53.8 60 59.5Q58.1 63.4 54.8 65.6L57.6 64.6Q62.8 59.6 63.3 49Z',h.shade)+
 p('M65.3 46.7Q63.2 51.4 65.8 56.5Q68.8 62.5 73.8 65.4Q77.8 63.1 79 59.4Q73.6 57.9 70.3 54Q67.8 51.1 65.3 46.7Z',h.mid,h.ink,.45)+
 p('M66.4 47.4Q69.6 52.4 74 55.7L77.3 57.7L76.2 59.4Q70.8 57 68.6 53.9Z',h.light)+
 p('M66.6 54.1Q69.2 60.1 74.6 63L73.7 64.2Q68.7 62 66.8 58.1Z',h.shade)+
 p('M78.2 49.5Q84.6 53 86.7 59.8Q88.2 65.9 85.5 71.3Q82.5 68.3 81.4 63.9Q80.1 60.6 76.5 58.7Q80 57.2 78.2 49.5Z',h.mid,h.ink,.55)+
 p('M81.7 53Q85.3 56.9 85.9 62.6L85.5 67.7L84.5 65.9Q84.8 60.1 81.8 56.2Z',h.light)+
 p('M83.6 61L84.1 66.7L85.5 70L83.9 68.8L82.2 64.3Z',h.shade)+
 l('M59.1 51.3L57.8 54.2M57.1 57L56.7 59.2M67.2 48.8L68.4 51M71.8 54.2L73.7 55.7M81.8 54.5L83.2 56.7',h.shine,.65)+
 l('M62 51.4Q60.7 55.8 60.8 58.2M68 57.5L69.4 60.1M76.8 59.3L75.3 61.9M85 58.9L85.6 62',h.deep,.65)+
 // Unequal thin face locks turn around cheek and shoulder, with short lit peaks.
 p('M53.2 68.8Q55.8 73.3 54.7 80.2Q52 87.4 53 94.5Q55.7 102 51.5 109.3Q53.6 102.1 51.1 95.7Q49.7 88.2 52.3 80.8Q54 75.1 53.2 68.8Z',h.mid,h.ink,.65)+
 p('M54.1 75.9L54.2 80.4L52.7 84.9L52.1 85.3L52.8 81Z M52.6 94.5L53.6 97.4L53.7 100.3L52.9 99.3Z',h.light)+
 p('M84.6 69.1Q87.5 74.1 84.3 83.8Q81.1 92.6 83.6 99.9Q85.4 106.6 80.1 111.9Q83.1 105.6 80.5 98.8Q78.3 92 81.5 83.4Q84.7 75.4 84.6 69.1Z',h.mid,h.ink,.65)+
 p('M83.9 79.5L82.7 83.9L81.5 86.8L81.8 83.7Z M82.1 96.2L83 99.2L83.2 102.4L82.3 101Z',h.light)+
 l('M52.7 86.7L52.4 89.7M53.5 102L52.8 105.2M82.3 86.4L81.5 90.4M82.2 102.7L81.7 105.6',h.deep,.65)+
 px(58,51,h.shine)+px(68,50,h.shine)+px(73,56,h.light)+px(84,59,h.shine)+px(52,92,h.shade)+px(82,94,h.shade)+'</g>');

// The turned lace sits above a dark welt. Warm faces and lilac fold recesses
// separate the cream trim from the shoulder skin at the native pixel scale.
function shoulderLace(welt, piping, lace, folds){
  return l(welt,'#251b29',2.25)+l(piping,'#af805d',.8)+
    p(lace,c.lace,'#88758a',.7)+p(folds,'#aa98ab');
}

let topBody=g('shaped-corset-and-collar', '<g shape-rendering="crispEdges">'+
 '<defs><clipPath id="grok-neck-only"><path d="M45 80H95V101H45Z"/></clipPath></defs><g clip-path="url(#grok-neck-only)">'+torso+'</g>'+leftArm+rightArm+
  p('M55.1 95.8Q60.2 92.4 65.5 91.2L69.6 93L73.9 91.1Q80.9 92.3 84 96L83 103L77.6 104L70 108.5L61.1 104L55.6 102Z',sk.light,sk.ink,.8)+
  p('M56.3 98Q59 95.8 62.5 96L63.5 97.5Q59.8 97.9 57.1 100.4Z M76.5 96Q80.1 96 82.2 97.7L82.4 100.9L80.6 100.6L79.8 98.5Z',sk.shade)+
  l('M58.7 97.8Q62 96.6 65.2 98M74.7 98.1Q77.6 96.6 80.9 98',sk.shade,.85)+
  // The bare deltoid turns from the collar to the top rim of the puff sleeve.
  // The hair lock stays in front of the inner edge of this continuous plane.
  p('M78 95.4Q81.7 92.9 84.6 94.5Q87.6 96.1 89.2 100.9L89.7 103.6Q86.8 103 84.7 104.2L82.2 105.5Q81 103.2 78.9 102.6Z',sk.mid)+
  p('M81 96.5Q83 94.4 85.4 96Q87 97.4 87.7 100Q85.1 99.1 82.8 101.5L81 102.2Z',sk.light)+
  p('M82.3 102.2Q84.4 99.9 87.5 100.6L89 102.1L89.4 103.3Q86 102.8 83.3 104.4L82.3 104.7Z',sk.shade)+
  l('M82 93.8Q86.8 93.4 88.5 98.7L89.2 100.8',sk.ink,.7)+
  p('M58.6 87.6Q62.3 86.5 66.2 89.1L69.3 94.6L73.2 89.4Q76.9 86.5 80.7 87.1L78.8 92.4L74.5 97.9L69.3 96.9L64.6 98.2L60.6 93.2Z',c.black,c.ink,.9)+
  p('M59.8 88.5Q62.7 88.1 65.7 90.4L67.8 94.6L64.9 95.3L62.7 92.7Z M71.1 94.6L73.9 90.7Q76.2 88.6 79.5 88.1L77.7 91.6L74 95.6Z','#7e304c')+
  l('M61.1 89.3L64.8 90.4M76 90.1L78.4 89.1','#b06073',.75)+
  p('M65 96.5L68.9 94.9L73.7 96L75.5 99.4L71.8 98.9L69.9 101.5L68.4 98.8L64.2 100.1Z','#322631',c.ink,.7)+
  p('M57.7 102.5Q62.7 98.4 69.4 106.8Q75.1 98.8 81 101.7Q83 107.1 78.6 113.4Q76.4 118.9 78.7 128.7L75.1 130.2Q73.8 128.4 72.5 127.1Q69.8 126.1 67 127.2Q65.6 129.3 63 130.3Q59.8 128.7 60.9 124.1Q63.4 117.1 59.9 111.5Q57.2 106.8 57.7 102.5Z',c.mid,c.ink,.95)+
  p('M58.9 103.8Q60.6 102.8 62.5 103.2Q64.9 104.2 67.9 107.1L69 109.5Q65.4 112.4 62.8 110.2Q60.4 108.3 58.9 103.8Z','#665263')+
  p('M70.6 108.4Q74.1 103.3 78.6 103.3Q80.3 105.2 77.7 109Q74.6 112.4 71.2 111.7Z','#705969')+
 p('M60.2 109.6Q64.2 114.9 68.9 111.5L69.6 114.2Q64.9 117.4 62.1 113.3Z M70.1 111.5Q75.2 113.4 78.5 109.2L77.2 114.3Q73.8 115.6 70.1 114Z',c.deep)+
  // Diagonal compression folds run from the ribs into the raised waist edge.
  p('M61.7 108.7Q65.2 112.5 68.8 109.9L70.1 108.9Q73.8 112 78.6 107.3L78.5 110.5Q76 114.3 75.6 118.3Q74.9 123.1 77 127.4L75.4 128.5L73.1 125.3Q69.8 124.6 66.2 125.5L63.4 129L62 127.4Q64 122.8 63.5 117.7Q63.2 114 61.7 111.2Z','#342c37')+
  p('M63.1 112.5Q64.9 114 66.6 114.1Q65.6 116.3 66.1 118.3L69 121.8L67.6 122.4Q65.1 121.2 64.1 119.7Q64.2 116.8 63.1 112.5Z M63.7 121.1Q65.7 122.4 67.1 123.4L65.5 124.2L63.4 123.4Z','#28222c')+
  p('M73.1 105.2Q75.8 103.7 78.1 105Q78.7 107.4 77 110Q75.1 112.3 73.9 115.4Q73.2 118.2 73.5 120L71.4 121.9Q70.8 119.9 71 117.3Q71.6 113.7 73.2 111L71.6 111Q71.5 108.4 73.1 105.2Z','#504a56')+
  p('M75.8 117.7Q74.9 121.1 70.7 123.1L71.8 124.6Q74.9 123.8 76.1 122.3Z','#28222c')+
  p('M75.2 117.8Q74.7 120 72.7 121L71.7 121.4L72 120.5Z M64.1 119.5L65.6 120.2L67.7 122.1L66 122.1L64.1 120.8Z','#655465')+
  l('M62.3 104.8Q63.5 108 66.4 109.1','#867680',.65)+
  shoulderLace('M57.9 102.8Q62.1 99.7 69.3 107.3Q74.7 99.6 81 102',
    'M58.4 103.6Q62.2 100.7 69.3 108.1Q75 100.6 80.4 102.9',
    'M57.9 102.7L58.7 101L60.2 100.3L61.4 101L62.2 100.4L63.5 100.9L64.2 102L65.6 101.9L66.5 103.4L68 103.9L69.3 106L70.5 104L72 103.5L72.6 102.1L74 102L74.6 100.8L76.2 100.4L77.2 100.9L78.3 100L80.4 100.6L81 102L78.1 101.7Q74.2 102.5 69.3 107.1Q63.1 100.9 57.9 102.7Z',
    'M60.5 101.1L61.5 100.9L62.5 101.9L61.3 102.2Z M64.5 102.1L65.5 102.2L66.6 104.5L65.4 103.6Z M72.2 103.2L73.2 102.4L73.6 103.3L72.4 104.5Z M76.3 100.8L77.3 101L78 101.7L76.8 102.1Z')+
  // Dark cloth cradles the tiny fitting. Only the bevel and the rivet catch gold.
  l('M62.3 111.1Q64.6 113.3 67.3 112.8M72.5 112.7Q75.1 112.6 77.4 110.2','#28222c',.95)+
  p('M68.5 107.7L70.2 107.6L71.5 109.8L70.4 111.2L70.6 112.5L69.7 113.5L68.7 112.6L68.9 111.2L67.9 110Z',c.ink)+
  p('M68.9 108.1L70.1 108.1L70.9 109.8L69.8 111.2L68.5 109.9Z',c.goldDark)+
  p('M69 108.3L69.9 108.5L70.3 109.4L69.7 110.2L68.9 109.7Z',c.gold)+
  px(69,108,c.goldLight)+l('M69.7 111.2L69.7 112.5',c.goldDark,.8)+
  l('M65.9 114.2Q65.1 117.6 66.7 119.5M74.3 113.1Q73.6 116.3 72.8 118.2','#785a4e',.8)+
  l('M68.1 114.3L69.9 116L68.5 117.5M68.1 119.4L69.4 120.6','#866653',.68)+
  l('M65.4 115.4L65.6 117.1M73.9 114L73.4 115.4',c.goldDark,.8)+
  l('M68.5 115L69.5 116.1M68.5 119.8L69.1 120.4',c.gold,.74)+
  // Side welts frame a short opening where the skirt or trousers show their belt.
  p('M61.2 126Q64.1 126.6 66.5 126Q69.6 124.8 73 126Q75.1 127.4 78.1 126.5L78.7 128.5L75.4 129.6Q73.4 128.2 72.5 127.1Q69.7 126.2 67 127.2Q65.5 129.1 63.2 130L61.9 129Z',c.black)+
  l('M62.5 127.6Q64.8 127.5 66.3 126.6M73.1 126.5Q75 127.4 77.1 127.4','#786070',.8)+
  oBadge(69.8,96.5,2.7)+
  p('M67.9 95.3L69 94.3L70.2 94.2L70.1 94.9L69.3 95.1L68.8 96Z',c.goldLight)+
  l('M68.4 98.4Q69.9 99.4 71.3 98.3',c.goldDark,.72)+'</g>');

// Puffy shoulder volume narrows at the elbow and opens into a bell at the
// wrist. White lining is visible inside the mouth of the cuff, not a ring
// pasted around the arm. Shadows meet the same shoulder/elbow/wrist chain.
let topArms=g('gathered-sleeves-open-cuffs','<g shape-rendering="crispEdges">'+
 p('M52.3 100.3Q56.3 99.3 59.1 102.6Q60.4 106.7 58.1 110.8L54.5 114.5L49.6 111.8Q47.5 105.2 52.3 100.3Z',c.mid,c.ink,.9)+
 p('M52.3 102.3Q49.7 105.5 50.8 109.8L53.6 112.8L54.3 109.8Q52.4 106 54.5 102.1Z','#705868')+
 p('M56.4 102Q59.5 105.7 56.7 110.7L54.7 112.4L55.1 108.8Z',c.deep)+
 p('M50 110.1Q53.5 112.7 56.4 111.8L55.1 115.8L50.7 117.3L47.9 114.7Z',c.black,c.ink,.7)+
 l('M51.4 102.6L52.2 104.6M54.9 102L54.3 104.9M57.1 104L56.4 107.2M51 108.6L52.5 110.6','#ad929d',.7)+
  shoulderLace('M49.9 103.6Q53.7 100.3 58.2 102.9','M50.7 104.2Q54.3 101.6 57.8 103.7',
    'M49.8 103.4L50 102L51.3 100.8L52.5 101.2L53.3 99.9L54.6 99.9L55.4 101L56.5 100.7L58.2 101.5L58.4 103Q54.4 101.4 49.8 103.4Z',
    'M51.9 101L52.7 101.3L53.3 102.4L52 102.7Z M55.4 101.1L56.6 101.2L57.2 102.6L56 102.3Z')+
  l('M49.4 111.9Q52 114 55.6 112.4M52 113.8L51.2 115',c.goldDark,.85)+
 p('M52.3 111.1Q55.1 113.9 51.2 118.8Q46.4 123.3 38.5 125L34.4 120.1Q41.3 118.4 46.7 114.2L49.2 111.7Z',c.mid,c.ink,.85)+
 p('M50 113.7Q51.2 115.7 48.5 117.4Q45.9 119.7 42.3 120.5L38.6 121.3L37.5 120.5Q42.9 119.1 46 116.4Z','#6b556a')+
 p('M50.1 117.2Q47 120.6 43 122.3L39.1 123.4L38.3 122.8Q43.9 121.4 46.9 119.1Z','#2c2231')+
 p('M46.4 117.4L47.9 117.8L44.1 120L41.8 120.1Z',c.deep)+

 // The bell projects away from the wrist. Its mouth sits behind the fingers,
 // leaving the grip outside the cuff rather than at the centre of a white ring.
 p('M38.9 114.5Q35.7 112.4 31.7 114.6L29.7 117.6L30.9 125.9L32.8 129Q38.4 127.6 40.1 123.2Q40.5 118.2 38.9 114.5Z',c.deep,c.ink,.8)+
 p('M37.7 115.7Q38.6 118.5 37.9 121.3L35.1 125.4L34.1 124.1L35.7 120.1L35.5 117.8Z','#6b5364')+
 p('M32 117.2Q34.1 115.9 36.1 117.5Q38.2 119.9 37 122.2Q36 125.2 33.4 126.8L31.7 125.6L31.1 122.2Z','#18121e',c.ink,.6)+
 p('M39.4 119.5Q39.7 122.8 37.7 125.4Q35.8 127.5 33.2 128.3L32.7 127.2Q35.5 126.1 37.1 123.2Q38.1 121.4 37.9 119.1Z','#554456')+
 p('M38.4 118.7Q39.2 120.4 38.8 122.1Q38.3 124.8 36.6 125.8L34.6 126.9L34 125.8Q36.6 124.4 37.2 122.9Q37.7 121.1 37.4 119.4Z','#211e2d')+
 p('M34.2 116.9L35.5 117.2L35.7 118.3L37.3 119.4L37.2 120.6L36.3 121.2L36.5 122.5L35.4 124L34.4 124.2L33.9 125.4L32.8 125.6L33.2 124L34.8 122.9L35 121.1L34.9 119.5L33.9 118.4Z','#b5a8b9')+
 p('M34.3 117.2L35.3 117.4L35.3 118.3L34.5 118.1Z M36.2 122.1L36.2 123L35.3 124L34.7 123.9Z','#a699b1')+
 l('M33.1 115.2Q35.5 113.9 38.4 115.4M37 124.4L35.8 125.8','#816856',.65)+
 p('M80.8 107.5Q80.8 105 82.6 104.1Q85.2 102.7 88 103.5Q90 103.8 91 105.1Q93.7 110.4 89.5 114L85.5 115.1Q80.7 112.2 80.8 107.5Z',c.mid,c.ink,.9)+
 p('M83.3 103.2Q81.4 107.4 84.9 111.4L86.8 112.6L86.9 110.1Q84.9 106.7 86.3 103.4Z','#705868')+
 p('M89.3 104.7Q91.4 108.8 88.5 112.3L87.2 112.6L88.1 107.6Z',c.deep)+
 p('M84.8 112.9L89.9 112.8L91 115L88.9 118L85.7 116.1Z',c.black,c.ink,.65)+
 l('M83 105.2L83.1 106.6M86.9 104.5L86.2 105.9M89.3 108.6L88.2 110.6','#ad929d',.7)+
  shoulderLace('M81.9 105.1Q86.4 102.7 91 105.5','M82.4 105.9Q86.4 103.9 90.5 106.1',
    'M81.8 105L82.6 103.4L83.8 102.8L84.8 103.1L85.7 102L87.1 102L87.9 103L89 102.6L90.3 103.4L90.7 104.3L91.2 105.4Q87 103.4 81.8 105Z',
    'M84 103L85 103.2L85.6 104.2L84.3 104.3Z M87.3 102.7L88 103.1L88.8 104.5L87.7 104.2Z')+
  l('M84 112.7Q87 115 90 113.2M88.7 114.6L89.7 115.8',c.goldDark,.85)+
 p('M84.7 111.8Q87.9 113.7 91.5 114.2Q91 118.9 93.3 123.7L95 128.8L91.2 132.3Q88.1 127.6 87 122.3L85.9 117.8L84.9 115Z',c.mid,c.ink,.85)+
 p('M88.3 116.5L89.5 117.4Q89.4 120.5 91.1 122.8L92 126.1L91.5 128L90.7 126.6L89.6 123.4L89.3 120.9Z','#816977')+
 p('M88.7 120.4L90.7 121.9L90.5 124.3L89.5 123.4Z',c.deep)+

 p('M90.4 126.6Q95.7 124.8 99.2 128.4L100.4 132.6L98.1 139.4L94.6 141.5L90.7 138.7L88.7 133.9Z',c.deep,c.ink,.8)+
 p('M94.2 127.7Q97.4 127.3 98.4 130.8L97.5 133.1L95.7 130.7L92.8 130.2Z','#6b5364')+
 p('M91.3 130.3Q94.4 129.3 97.2 132.7L97.8 136.3L95.5 139.7L92.9 138.7L90.5 135.4Z',c.black,c.ink,.6)+
 p('M99.2 131.8Q99.6 134.1 98.5 136.1L97.2 139.3L94.8 140.5L93.6 139.9L95.9 138.6Q97.3 136.2 97.5 133.6Z','#554456')+
 p('M90.6 132.4L92.1 132.8L92.5 134.3L94.1 134.8L94.5 136.6L95.7 137.4L94.8 139.2L93.2 138.5L92.8 137.1L91.4 136.8L91 135.1L89.9 134.5Z',c.lace,'#b0a0b3',.5)+
 p('M92.4 134.1L93.2 134.5L93.3 136.6L92.7 137.1L92.1 136.1Z M94.3 136.8L95.2 137.4L94.6 138.5L93.8 138.1Z','#b5a8b9')+
 l('M91 127.3Q94.5 125.9 97.7 128M99 132.2L98.2 135.1',c.gold,.65)+

 // Cavity and lining are behind the shared skin. Only short pressure faces
 // are visible at the heel; the fingers are never ringed by a white cuff.
 p('M33.9 122.7Q35.5 122.9 36.9 121.6L37.3 122.4Q36.3 124.6 34.2 125.1Z','#18121e')+
 l('M36.8 123.5L35.6 125.1','#70586e',.75)+
 p('M32.1 125Q34.1 126.4 36.4 124.4L36.1 125.8L34.3 127L32.8 127.1Z','#271e2d')+
 p('M39.3 121.4Q39.4 123.9 37.7 125.6Q36.5 126.6 35 127.1L34.7 126Q36.3 125.2 37 123.7Q37.5 122.1 37.6 121.5Z','#201b2c')+
 p('M39.1 123.3Q38.7 125.1 37.3 126.4L36.3 126.9L36.8 125.5L38.5 123.4Z','#3d3548')+
 p('M33.8 125.5L35.3 124.9L34.9 125.8L33.8 126.4L33 126.3Z','#9e879f')+
 p('M92.4 131.9Q94.6 131.5 96.3 133.1L96.9 135.4L95.3 135.7L94.7 133.5L92.1 133.2Z','#18121e')+
 p('M92.1 135.4L93.6 136.6L94.7 137.3L94.2 138.8L92.5 138.1L91.2 136.6Z','#8b7890')+
 p('M92.4 136.7Q93.8 138.4 95.3 138.4L95.7 139.2L94.8 140L93.2 139.1L91.8 137.6Z','#271e2d')+
 p('M92.2 136.3L93.6 137.7L93.8 138.5L92.5 137.9L91.8 137.1Z','#c4acb7')+
  hands+'</g>');

function rosette(x,y,r=1.4){return `<g transform="translate(${x} ${y})">${l(`M-${r} 0Q0 -${r*1.8} ${r} 0Q0 ${r*1.8} -${r} 0Z`,c.gold,.6)+p('M-.5-.5h1v1h-1Z',c.goldLight)}</g>`;}
function oBadge(x,y,r=3.2){return `<g transform="translate(${x} ${y}) rotate(-20)">`+
  p(`M-${r} 0C-${r}-${r*1.35} ${r}-${r*1.35} ${r} 0C${r} ${r*1.35}-${r} ${r*1.35}-${r} 0Z`,c.black,c.gold,1)+
  l(`M-${r*.9} ${r*.95}L${r*.9}-${r*.95}`,c.goldLight,1.2)+px(-r*.6,-r*.65,c.goldLight)+`</g>`;}
function hemSprig(x,y,angle,scale){
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">`+
    l('M0 .2Q1.5-3 1.5-6.2M.7-2.1L-1.4-3.7L-2.6-3.8M1.2-3.8L3.2-5.3','#a7805e',.85)+
    p('M-.3-3.6L-2.5-4.4L-2.2-2.9L-.6-2.8Z M1.6-4.8L2.1-7.4L.9-6.4L1-5Z M2.6-4L4-5.7L2.5-5.2Z','#c4a077')+'</g>';
}
// The two satin fronts open above the stockings. Behind them, the heavier
// side train falls lower and the turned lining shows through each opening.
let bottom=g('open-front-satin-skirt','<g shape-rendering="crispEdges">'+
  p('M61 127Q55 135 49 151L43 169Q37 185 30 196L33 201L37 200L40 205L45 205L48 209L54 207L60 190L56 177L58 155L71 132Z','#322735',c.ink,.9)+
  p('M76 128Q86 133 94 135Q99 154 109 174L121 199L119 203L115 204L113 209L108 210L105 214L99 212L94 215L89 212L85 202L82 182L78 170L80 150Z','#342936',c.ink,.9)+
  p('M47 169Q42 184 34 195L36 197L40 196L42 201L46 200L48 205L53 204L57 190L54 173Z','#49394a')+
  p('M53 175L54 188L50 200L49 202L47 199Z M43 186L42 197L40 196L39 193Z','#231b29')+
  p('M89 170Q98 179 102 198L106 211L101 209L97 212L93 211L89 200L85 179Z','#4b3d50')+
  p('M88 176Q93 184 95.3 195L98.2 209L95.6 210.5Q94.5 205.8 93.1 200Q88.9 187.2 88 176Z','#29212e')+
  p('M95.1 186.7Q98.6 193.1 100.8 203.9L100.4 207.1Q98.9 199.6 96.3 194.7Z','#59485b')+
  p('M99 179Q107 185 114 199L116 203L112 203L110 208L106 208L102 197Z','#231b29')+
  p('M91 191L94 196L97 208L95 210L92 207L90 196Z M109 192L114 198L114 200L112 200Z','#66515f')+
  p('M33 193Q37 201 41 199Q46 206 51 204L54 200L53 204L49 208L45 206L40 205L36 201Z M90 204Q96 211 101 207Q106 211 110 206Q114 207 118 201L120 201L117 206L112 209L107 212L100 212L96 214L92 212Z','#25202c')+
  l('M34 195Q37 199 41 198Q45 204 50 202M91 206Q96 210 100 208M106 209L110 207L113 207','#655465',.8)+
  p('M60 147Q59 157 59 169Q57 179 53 191Q50 197 42 197L39 193L38 188Q46 177 50 164L52 155Z','#641e39',c.ink,.8)+
  p('M55 157Q53 170 45 188L43 194Q48 195 51 191Q56 181 57 169Z','#963550')+
  p('M52 180L50 189L46 193L44 193L46 188Z','#af4f67')+
  p('M83 145Q89 141 95 137Q99 151 106 161Q113 171 116 185L117 196Q112 200 107 199L103 204Q96 206 92 202Q88 187 84 176L79 157Z','#71233e',c.ink,.9)+
  p('M85 145Q86.3 157 92.6 170Q96.6 177.6 97.5 185.3Q99 194 101 198L98 202Q94 196 91 184Q85.5 170.4 83 158Z','#87304a')+
  p('M94.5 148.2Q99.5 160 101.4 169.3Q102.4 175.4 106.4 182Q110 187.2 112.5 195.3L107.1 198.7Q104.4 188.5 99.5 183.2Q95.1 178.3 93.7 170.6Q92.5 165.4 92.9 161Z','#461b31')+
  p('M103 167Q107 174.1 109.6 179.2Q112.7 186 113.9 191.9L111.6 193.8Q109.3 186.4 106.7 182.6Q103.8 177.2 103 172.2Z','#9b3a55')+
  p('M91.7 185.5Q95.3 194.9 100.6 196.9Q103.1 197.9 106.5 195.4L109 198Q106 202 102 203Q96 205 93 201Z','#4a1a30')+
  p('M90.2 177.7Q91.9 180.7 93.1 184.6L93.9 188.4L92.7 187.8L91 183Z M110 184.7Q111.4 186.6 112 189.2L111.3 189.6L110.6 187.3Z','#ad5367')+
  l('M42.1 193.1Q46.3 194.8 49.7 192.4M94.1 197.7Q96.1 200.4 99.2 200.9M110.8 194.5L114.2 193.5','#ab5265',.82)+
  // The center-front edge curves inward at the waist, then sweeps across the
  // thigh. The opposite panel rises to the same point where the hand pinches.
  p('M61 127Q68 129 77 128Q71 140 67 151Q63 165 58 177Q56 183 52 189Q48 189 44 185Q39 182 34 188Q42 170 47 155Q54 137 61 127Z','#433443',c.ink,1)+
  p('M66.3 130Q60.5 139.1 57.3 150.2Q53 163 53.5 170.6Q53.5 179.5 48 185L44.3 182.4Q41.5 182.4 39.3 183.9Q47.5 169 49.6 157.6Q52.3 146.8 58.9 135.9L61.3 132.2Z','#574a5b')+
  p('M69 133Q64 145 61 160Q57 177 53 185L50 187L51 182Q56 172 59 154Q63 137 67 132Z','#2d2230')+
  // The broad face falls toward the heel and sinks into the lower dark fold.
  p('M62.5 137.5Q59.7 144.7 58.8 150.1Q57 158.3 54.5 163.7Q53.7 166.2 54 170.6L52.6 172.4Q50.8 169 51.7 164.3Q52.5 157.7 56.1 151Q58.7 142.5 62.5 137.5Z','#655464')+
  p('M59.8 147.2Q59.2 151.2 57.1 154.2L56.3 154.9L56.9 152.5Z M55.9 161.8Q55.4 164.1 55.7 166.5L54.7 168.3L54.4 166.1L54.7 163.6Z','#886c7c')+
  // The open front has a turned satin lip, two short glints, and shadowed
  // wine lining. The low fold dies into the train beside the exposed boot.
  p('M68.8 144.1Q66.4 153.6 63 162.2Q60.4 170.9 56.4 178.3Q54.5 182.7 50.7 186.6L52.3 188.6Q57.2 183.6 59.8 177.5Q64.7 166.4 67.1 156.9L70 145.2Z','#251d29')+
  p('M66.4 154Q65.1 161.5 62.7 167.2L60.4 170.3Q61.6 165.2 64.1 159.5Z M58.4 177.8Q57.6 183 54.5 187.7L52.5 190.1L52.9 187.8Q55.9 183.9 56.7 181Z','#61243a')+
  p('M64.4 160.7L63.2 164.9L61.7 167.5L62 165.6Z M56.5 183.5L55.2 186.7L53.9 187.8L54.8 185.8Z','#904159')+
  l('M67.2 149Q66.6 152.2 65.5 155M59.1 172.1Q58 175.2 56.6 177.6','#a78065',.86)+
  p('M49.6 191.6Q52.4 191.4 55.8 188.8L55.7 191.1Q52.7 195 46.2 195.4L45.4 194.3Q48.1 193.9 49.6 191.6Z','#401a2c')+
  p('M55.5 192.6Q54.9 197.5 51.1 201.9L49.3 202.6L50.8 199.8Q52.8 197.1 53.4 194.8Z','#533d50')+
  p('M78 128Q86 134 92.3 136Q95 136.8 97.8 136.6Q99.6 145.9 104 156Q109 165 117 177Q112 175 109 177Q105 184 101 185Q96 177 90 168Q86 162 83.5 164Q82 160 81 155Q79 150 76 145L72 132Z','#493748',c.ink,1)+
  p('M75.6 130Q79.7 133.1 82.7 134L80.7 135.8Q78.7 138.6 80.2 141.8L79.3 144.4Q76.3 140.4 76.6 136.9L73.9 132.3Z','#302734')+
  p('M79 135.3Q80.3 134.4 81.6 135.1L81.3 136.6Q79.8 136.8 79.5 138.5L78.7 139.3Q78.1 137.7 79 135.3Z','#665366')+
  p('M77.8 132.7Q83.3 136.6 88.8 137.1Q92.8 137.4 95.9 136.9L97.2 137.5Q94.4 140.2 89.1 139.9Q83.6 139.3 79.9 137.3Z','#594959')+
  p('M79.8 137.2Q85.3 139.7 90.4 140.4Q94.3 140.3 96.8 138.3L95.9 140.4Q92.8 142.3 89.7 142.1Q84.4 141.2 81.4 139.6Z','#362c3b')+
  p('M97.1 137.6Q93.6 146 94.5 153.5Q95 159.9 99.1 167.4Q102.8 174.2 105.7 179.8L103.7 182.1L101.5 182.6Q97.9 173.9 91.8 168.5Q87.3 163.2 85 161.9Q83 153 80 147Z','#4f4351')+
  p('M93.8 149.4Q92.9 154.8 96.4 161.6Q99.5 166.6 100.3 171.5L98.8 170.8Q95.4 166.7 93.1 162.5Q90.3 156.6 91.1 153.2Z','#665465')+
  // The black outer lip rises into the finger notch. Below it the turn exposes
  // a short wine lining face, edged by a separate dark seam.
  p('M96 136.5Q97.4 135.6 98.7 136.1L99.6 137.7L98.7 139.7L97.9 142.3L96.7 141.5L97 138.8Z','#211824')+
  p('M98.4 137L99.1 137.6L98.5 139.1L97.8 139.4L98 138.2Z','#8a6778')+
  p('M97.7 136.7Q97.9 141.9 99.5 146.4Q101.3 153.3 104.4 158.2Q106.6 163.8 110 169L107 167Q100.6 162.4 98.7 157.4Q96.1 151.6 95.7 145.9Q94.8 141.2 97.7 136.7Z','#271e2b')+
  p('M98.6 143.8Q99.9 149 102 152.8Q104.1 157.7 106.3 161L108.3 165.6Q104.7 163.3 102.2 159.5Q99.8 155 98.6 151.9L97.6 147.9Z','#69243b')+
  p('M100 150.9Q100.9 153.6 102.7 156.5L103.1 158.9Q101 157.2 100.3 154.7Z','#a04a5d')+
  l('M97.3 139.1Q96.7 144.1 97.7 148.3Q98.2 150.8 99.4 152.9','#18131e',.88)+
  l('M97.9 138.7Q98.5 143.8 99.2 145.7M103.6 160.7L106.3 165.2','#8b6a77',.76)+
  p('M88.1 151Q87 156 89.8 161L94 167L92.8 168.6Q89 165 87 161Q85 157 86.4 152Z','#291e2a')+
  // The hand gathers the upper field diagonally. Cloth below the dark fold
  // has slack and hangs toward the red return instead of following the hem.
  p('M78.2 136.8C85.8 141 90.5 144.9 98.5 137.1C97.3 144.2 93.3 149.6 89.8 151.8Q85.5 152.3 81.1 147.7Q80.4 143.7 78.2 136.8Z','#28202b')+
  p('M82 146.3Q86.7 151.4 90.7 149.5Q94 147.6 96.3 142.4Q94.5 149.3 90.7 153.7Q88.8 155.6 86.5 155.1Q83.8 152.2 82 146.3Z','#5b4b5d')+
  p('M97.2 138.2L98.5 137.7Q97.5 142.2 94.1 145.4Q91.9 147.4 88.4 147.6L86.8 146.9Q90.6 145.9 92.4 144.3Q95.8 141.7 97.2 138.2Z','#725865')+
  p('M96.4 139.6L97.6 138.8L96.9 141.3L95.3 142.2L95.4 141.1Z','#9a7886')+
  p('M89.3 155.1Q91.5 154.4 93.4 152.2Q92.3 156.3 94.3 161.5L97.8 168.2L97 169.4Q91 164.3 89.3 155.1Z','#322933')+
  l('M87.7 152.2Q89.6 152.6 91 151.5M92.8 149.7L94.6 147.1M101.4 176.1L102.7 178.3','#867184',.86)+
  p('M33.9 188Q39 182 44 185Q49 190 52 188L52 191Q47 192 43 188Q38 185 35 191Z M83.5 163.9Q86.4 162 91 170Q97 178 101 185Q105 184 109 177Q112 175 117 177L119 180Q114 178 110 180Q108 185 102 188L100 188Q95 179 89.7 171Q85.3 165 83.5 167.5Z','#241b28')+
  p('M101.5 185.7Q105 184.4 107.5 181.2L110.2 178.2Q113.6 176.2 116.1 177.6L117.5 178.6Q114.1 177.6 111.1 179.5Q108.5 184.1 104.7 186.6L102.2 187.4Z','#664352')+
  l('M35 188Q39 182.5 44 185Q48 189 52 188M84 163.4Q86.7 163.4 88.8 167.3M94.6 175.5Q98.7 181 101 185Q103 184.1 104.2 182.8M109 177Q112 175 116 177','#8a624e',.85)+
  l('M62 132Q61.1 141 59.5 146.5Q57.7 152.1 54.7 154.3M67 131.6Q68.4 138.1 75.3 139.5Q80.7 140.4 84.7 138','#785644',.82)+
  l('M58.5 149.4L57.6 151.1M70.2 137.5L72.1 138.7','#bd9469',.8)+
  oBadge(55.9,154.4,2.9)+oBadge(84.3,144.6,3.35)+
  l('M55 157.4L52.7 164.9','#785644',.8)+
  p('M52.7 164L53.7 166.4L52.1 168.9L51 166.6Z',c.goldDark,'#604331',.5)+
  hemSprig(38.9,183.5,21,.79)+hemSprig(47.4,185.8,33,.94)+
  hemSprig(89.4,165.5,-16,.71)+hemSprig(101.2,181.5,-7,.8)+hemSprig(110.1,175.3,-31,.91)+
  l('M37 187L40 184.9M46.8 187.9L50.3 188.6M97.8 181L100.9 184.7M107.2 180.1L110.1 176.8','#c79262',.82)+
  p('M62.9 129Q65.8 125.7 69.6 124.9Q74.1 125.5 76.6 128.8L75.9 131.7Q70.2 132.7 63.2 130.6Z',c.deep,c.ink,.65)+
  oBadge(70,130.5,3)+'</g>');
let legs=g('default-volume-stockings-and-boots',`<g shape-rendering="crispEdges">`+nativeLegs(true)+
  `<defs><clipPath id="grok-stocking-material">${nativeLegs(true)}</clipPath></defs><g clip-path="url(#grok-stocking-material)">`+
  p('M64 162.2Q67.3 160.8 71.6 163L70.4 165.4L66.1 165.9L63.7 164.9Z','#3a273d')+
  p('M64.2 166.8L67.3 166.1L67.9 168.8L66 171.1L64.7 170.4Z','#ad95a6')+
  p('M64.4 172.2Q65.2 172.5 65.7 173.3Q63.2 178 62.7 182.4L61.6 186.1L60.7 185.4L60.9 181.2Q61.7 176.8 64.4 172.2Z','#9b8da7')+
  p('M62.2 180.5L63.5 179.3L62.7 183L61.4 185L61 183.6Z','#c6aebc')+
  p('M61.3 187Q62.6 186.4 63.5 185.1Q62.8 189.9 62 192.7L60.6 195.5L60.5 192.8Z','#67566d')+
  p('M72.4 165.7L75.7 163.9L77.4 165.9L76.6 168.2L73.5 168.6Z','#38263a')+
  p('M72.2 173.2L74 172.4L74.8 175.6L73.6 178L72.6 177Z','#a7899b')+
  p('M71 186.7L73 186.4L72.7 189.2L71.5 191.1Z','#927185')+
  px(65,162,'#c2a1ad',2)+px(66,168,'#c5aab9')+px(61,182,'#ceb7c5')+px(73,173,'#c4a2b0')+`</g>`+
  p('M60.4 148Q66.1 149.5 71.3 148.2L71 152.5Q66.1 153.6 60.7 151.7Z',c.black,c.ink,1)+
  p('M71.6 147.5Q76.9 148.6 81.5 147.1L81 150.8Q76.7 152.3 71.5 151Z',c.black,c.ink,1)+
  l('M61.4 150.4Q66.3 151.5 70 150.5M72.8 149.3L79.7 148.9',c.goldDark,1)+
  oBadge(66,150.5,1.8)+oBadge(76.8,149.1,1.6)+
  p('M63.4 153.6L65.4 153.6L69.9 158.2L69 160.2Z M68 153.5L70.1 153.4L64.5 160.7L62.9 160.1Z',c.black)+
  p('M73.9 152.4L75.8 152.2L79 157.7L77.3 158.3Z M77.7 151.9L79.1 152.8L73.9 159.4L72.5 158.8Z',c.black)+
  l('M64.3 155L69.1 158.8M69.2 154.9L64.3 159.7',c.goldDark,.65)+
  p('M62.1 156.3Q67.1 157.8 72.3 156.6L71.8 160.1Q66.9 161.1 62.4 159.3Z',c.black,c.ink,.8)+
  l('M63.1 158Q67.2 159 71 158.2',c.goldDark,1)+oBadge(67,158.1,1.75)+
  p('M72.4 154.9L79.6 154.7L79.3 158L72.1 158.4Z',c.black,c.ink,.8)+
  l('M73.2 156.6L78.6 156.3',c.goldDark,1)+oBadge(75.5,156.5,1.5)+
  p('M59.5 196.4Q63.9 198.1 67.8 196.9L67.8 203.6Q69.6 205.6 68.4 208.6Q65.3 213.3 58.7 213.2Q54.6 212.6 56.3 209L59.3 204.3Z',c.mid,c.ink,.9)+
  p('M61.4 199.2L65.5 199.8L65 206.1Q63.9 209.6 58.7 210.6L57.5 210.3L60.7 204.5Z','#756c82')+
  p('M60.3 205.2Q62.4 205.2 64 206.6L61.9 208.9Q59.9 210 58.5 209.5L58.7 208Z','#8c8197')+
  p('M61.2 207.3L62.5 207.7L61.3 208.7L59.5 209.2L58.7 208.8Z','#b4a0ae')+
  p('M66.8 202.2L69.1 202.7L69.4 207.7L67.4 209.9L65.7 208Z',c.black,c.ink,.6)+
  l('M57.6 211.2Q63.6 212.3 67.7 208.5M60.4 202.3L65.6 203.4M59.8 205.2L64.7 206.3',c.gold,.6)+
  l('M60.7 201.6L64.4 205.3M64.6 202.1L60.5 205M59.3 206.8L62.6 209M63.6 206.6L59.5 209',c.goldDark,.65)+
  p('M66.1 193.5Q70.3 194.6 74.4 193.4L74.4 199.5Q76.2 202.2 75.4 204.6Q72.2 207.4 66.3 207.1L64.7 205.2L66.4 200.5Z',c.deep,c.ink,.85)+
  p('M68.1 195.6L72 195.5L71.7 200.3L73.6 202.2L72.4 204.7L67.1 204.9L67 202Z',c.mid)+
  l('M66.1 205.6Q71.6 207.1 74.7 204M67.6 197.9L72.6 198.4M67.8 200.1L72 200.5',c.goldDark,1)+oBadge(62.3,203.4,1.8)+
  px(59,208,'#bfa18e',2)+px(62,206,'#8e717d')+px(57,211,'#d6b88d',2)+px(68,199,'#a38a92')+px(70,203,'#c3a68c',2)+`</g>`);

function bow(x,y,flip=1){return `<g transform="translate(${x} ${y}) scale(${flip} 1)">`+
  p('M0 0Q-4-9-8-9L-8.1-1L-4.2 4L-6.1 12L-.9 9L1.2 3Q5.2 7 9.6 6.8L8.6-2Q4.2-4.7 0 0Z',c.black,c.ink,.75)+
  p('M-6.7-6.5L-5.8-.3L-2.5 2L-1.1-.1Z M2.3.5L7.6-.4L8.6 4.3L4.3 3.1Z',c.lit)+
  p('M-6.8-6.5L-5.1-3.4L-3.2-.8L-4.4-1.2Z M4.8.1L7.4.2L8.1 2.7L6.5 2Z','#a18b9b')+
  p('M-3.2 2L-.8.7L-.2 2.3L-4.8 8.4L-4.5 5.7Z M2.5 2.7L5.6 4.2L4.1 4.9Z','#3b2d40')+
  l('M-1.4 2L-4.9 8.9M2.4 2.3L6.3 4.5',c.mid,.7)+
  p('M-1.2-.7L1.5-.3L2.2 2.2L-.2 3.1L-1.8 1Z',c.deep,c.ink,.5)+'</g>';}
let headwear=g('crown-black-ribbons-ahoge',bow(nativeHeadAxis-19.5,53.8)+bow(nativeHeadAxis+19.5,51.1,-1)+
  p('M61.2 43.3L61 37L64.2 38.7L68.2 34.3L71.7 38.4L75.1 35L77.8 42Q71.3 45.3 61.2 43.3Z',c.black,c.gold,.9)+
  p('M63 40.7L62.4 38.6L64.1 40L67.3 36.6L70.7 40.5L74.4 37.5L75.8 41.1Q69.4 43.4 63 40.7Z',c.mid)+
  p('M61.3 41.5Q68.5 44.3 76.9 40.5L77.8 41.8Q69.7 46 61.5 43.5Z','#80613f',c.ink,.5)+
  l('M61.8 43Q69.5 45 77 41.9',c.goldLight,.65)+oBadge(nativeHeadAxis,39.6,2.4)+
  px(63,40,'#f7e3b7')+px(66,36,'#e5c495')+px(72,40,'#a98250')+px(75,39,'#f7e3b7')+
  l('M66.5 35.7Q59.8 30.6 64.7 25.7Q68 23.2 71.4 24.1Q65.8 24.9 65.3 28.5Q65 31.1 68.5 34.8',h.ink,1.35)+
  l('M65.3 26.8Q63.7 30.8 67.3 33.6',h.light,.6));

// Long-handled double axe. The shaft lies behind the grip-finger layer.
const prop=`<g transform="translate(-10 0)"><defs><clipPath id="grok-axe-negative-windows"><path clip-rule="evenodd" fill-rule="evenodd" d="M0 0H140V226H0ZM25.8 45.2Q29 48.6 31.9 50.4L27.5 56.5L21.7 52.5Q23 48.2 25.8 45.2ZM53.1 45.3Q50.8 48.1 46.8 50.7L51 56.5L56.8 52.2Q55.8 48.4 53.1 45.3ZM20.5 59.7L28.1 65.1L23.9 68.2L20.6 66.8ZM58.1 59.7L50.5 65.1L54.5 68.2L57.9 66.8Z"/></clipPath></defs><g clip-path="url(#grok-axe-negative-windows)" shape-rendering="crispEdges">${g('gothic-double-axe',
  p('M38.2 45.4L41.1 45.4L42.3 211.8L39.2 218.6L37.5 211.1Z',c.deep,c.ink,.8)+
  p('M38.8 47L39.9 47L40.2 108.1L39.1 107.2Z M39.4 143.4L40.3 143.1L40.6 211.4L39.6 214.3Z','#a7845d')+
  p('M39.1 110.4L40.2 111L40.2 131.2L39.3 131.5Z','#5f4944')+
  p('M39.3 131.5L40.2 131.2L40.2 140.1L39.4 141.4Z','#51414a')+
  p('M40.5 113.2L41.3 113.3L41.3 126.3L40.7 128.3Z','#342c36')+
  p('M38.5 32.9L40.4 26.7L43 33.3L41.6 41.3L38.5 41Z',c.mid,c.ink,.8)+
  p('M39.9 29.7L40 38.4L41.4 33.4Z',c.goldLight)+
  p('M38.5 39.1H41.4L41.2 48.6H38.3Z',c.deep,c.ink,1)+
  l('M39.3 40.5L39.3 47.8M38.2 42.7H41.6M38.2 46H41.4',c.gold,1)+
  p('M35.8 46.7Q26.1 42.4 26.2 28.4Q12.2 41.9 12.6 62.9Q12.9 78.9 20.2 86.4L22.6 75.5L31.8 69.8L35.9 73.3L38.5 68.4L32.6 59.9L37.4 51.4Z',c.deep,c.ink,.85)+
  p('M43.4 47.3Q52.9 42.9 52.8 29.4Q66.1 42.1 65.9 62.5Q65.6 77.6 58.5 85.5L56.4 75.2L47 69.6L43.2 73.3L40.4 68.3L46.2 60L41.4 51.4Z',c.deep,c.ink,.85)+
  // The steel bevels sit inside the bronze lip and the pierced blade windows.
  p('M25.6 34.6Q17 46.6 16.3 59.4L19.8 66.9L25.7 64.2L30.2 59.4L24.7 55.1Q24 45.7 25.6 34.6Z','#584850')+
  p('M53.6 35.1Q61.1 47.1 62.3 59.3L58.8 66.9L53.1 63.8L48.5 59.6L54.5 54.9Q54.9 45.9 53.6 35.1Z','#51464f')+
  p('M20.9 41.4Q16.7 50.7 17.3 58.7L20 59.8L19.4 52.1L22.1 44.6Z','#8e7982')+
  p('M56.9 41.6Q61.5 50.4 61.8 58.4L59.2 60L59.5 51.9L56 44.2Z','#7d747f')+
  p('M15.7 60.3Q16.4 73.4 19.8 78.9L21.4 73.7L19.8 68.7L19.4 63Z','#74636e')+
  p('M63 60.1Q62.8 73.5 59.4 79L57.9 73.5L59.6 68.5L59.8 63Z','#655d6e')+
  p('M22.8 39.5L21.3 44.3L20 44.7L21.5 40.7Z M17.1 50.8L16.8 54.2L18.1 55L18.7 51.1Z M59.7 48.4L61.1 51.5L60.7 54L59.3 51.6Z','#c6adb0')+
  p('M23.7 56.5L31.1 61.2L28.7 64.9L22 61.7Z M55.2 56.4L47.9 61.1L50.5 64.8L57.6 61.5Z','#3c303d')+
  p('M24.2 69.8L30.2 66.8L34.6 70.7L35.9 68.1L31.9 63.9L22.4 69Z M54.6 69.4L48.9 66.7L44.6 70.5L43.2 68L47.2 63.7L56.7 68.9Z','#71616d')+
  p('M24.4 34.5Q16.4 47.3 16.2 59.7L18.9 57Q19.1 44.9 24.4 34.5Z','#8e7d80')+
  p('M54.2 35.4Q61.2 48.4 62.2 59.9L59.9 57.5Q59.4 45.2 54.2 35.4Z','#8e7d80')+
  p('M20.3 66.8L23 70.1L22.2 73.8L20.4 76.4Z','#574d5b')+
  p('M56 69.1L58.9 66.1L59.7 73.9L58.4 77.7Z','#574d5b')+
  p('M25.1 33.5Q15.9 47.3 15.7 61.7Q15.9 74.6 19.2 80.1L20.4 73.4L17.9 65.9Q16.3 51.6 25.1 33.5Z',c.gold)+
  p('M53.9 34.4Q62.5 48.7 62.8 61.8Q62.8 74 59.5 79.8L58.4 73.4L60.5 65.5Q62.4 51.1 53.9 34.4Z',c.gold)+
  p('M23.3 37.4Q17.5 48.3 17.5 57.5L16.4 59.3Q16.3 47.8 23.3 37.4Z M55.8 39Q61.4 49.3 61.6 58.2L62.3 59.5Q62.6 48.5 55.8 39Z','#ead5b1')+
  p('M16.5 65.7Q17.4 73.8 19 77.2L19.7 74.2L18.1 67.4Z M62 66.5Q61.7 72.2 60 76.7L59.5 74L60.6 68Z','#997958')+
  l('M25.2 35.2Q25.8 46.3 34.7 49.5L30.1 57.1L21.8 50.4L18.9 58.4L30.3 65.6L22.6 72.3M53.8 36Q53 46.3 44.4 49.8L49.2 57L57.3 50.7L60 58.3L48.7 65.7L56.9 72.1',c.goldDark,1.1)+
  p('M24 54.7L28.3 57L32.3 60.3L28.5 63.9L25.1 61.8L24.2 60L28.1 61.6L29.3 60.4L25.6 57.9Z','#5b5666')+
  p('M54.9 55.6L57.5 57.6L55.9 61.8L51.9 64.5L48.7 60.8L50.1 59.3L52.9 61.9L55.1 60.4L55.5 57.9Z','#4d4655')+
  p('M38 53.1L39.4 52.6L40 65.3L39 65.2Z','#e4ccb0')+
  // Warm rear rail and cool raised rail cross over a dark inner shoulder.
  p('M49.5 47.6L51.4 48.8L31 70L28.7 69.7L29.5 67.3Z','#745752','#bd986d',.85)+
  l('M49 49.4L43.9 54.6M35.1 63.9L30.9 68.4','#dbba88',.85)+
  p('M29 48.2L30.8 46.9L50.2 67.3L50 69.5L47.4 69L29.5 50.1Z','#545365','#8f7980',.72)+
  l('M30.9 48.5L35.4 53.1M37.7 55.5L42 60M44.2 62.3L48 66.5','#b4b3c0',.9)+
  l('M33.3 51.1L36.9 54.9M40.5 58.5L44 62.3M47 65.4L49.2 67.6','#302936',.85)+
  l('M24.7 57.8L28 60.5M54.7 57.1L52.1 59.9M30.8 64.7L33.7 67.1M47.7 65.1L45.4 67.5','#25212e',1.1)+
  l('M18.1 47.9L17.3 50.4M60.7 49.2L61.1 52.1M24.5 70.7L22.8 72.2M55.4 71.1L56.8 72.6','#ead7b8',.8)+
  px(18,45,'#dfc2a5')+px(17,52,'#c0a68e')+px(61,47,'#e3c9ae')+px(62,55,'#9f8e89')+
  p('M37.4 68.7L39.5 65.9L42 68.3L41.3 72.3L39.6 74.6L37.9 72.8Z','#6a4e48',c.ink,.72)+
  p('M38.3 68.5L39.6 67.3L40.8 68.7L40 69.7L39.7 72.8L38.9 72.1L39 69.5Z',c.gold)+
  px(39,68,c.goldLight)+l('M38.6 72.3L39.7 73.6L40.9 72.2','#b77f54',.75)+
  p('M40.3 79.6L41.4 79.6L41.6 95.7L40.6 93.2Z M38.2 140.3L39.1 140.1L39.6 158L38.5 155.5Z','#8d7881')+
  l('M38 87.4L41.5 87.7M38.3 175.4L41.6 175.6M38.1 194.3L41.5 194.5','#9d7e60',1)+
  l('M38.2 137.7L38.7 137.8M41 137.9L41.6 138.1','#896c57',.8)+
  l('M37.8 74.5L41.4 74.5M37.9 78L41.5 78M38.1 203.7L41.6 203.7M38 207.1L41.5 207.1',c.goldLight,.8)+
  p('M37.1 211.5L40 208.7L43.4 211.7L40 219.7Z',c.deep,c.ink,.7)+
  l('M39.6 211.2L40 217.4',c.gold,.9))}</g></g>`;

// A physical display variant for native tops with unrelated hand gestures.
// Back post + fork carry the shaft; the pointed lower end seats in a cup.
// This is actual runtime artwork, not a screenshot-only change or hidden pose.
const standBack=g('axe-display-stand-back',
  p('M40.2 169.4Q41.7 167.8 43.2 169.3L43.5 212.7L49 219.8L46.5 222.2L40.9 216.5L22.4 222.2L19.8 220.3L39.6 213.4Z','#57495a','#2c2535',.8)+
  p('M41.3 170.3H42.3V213.7L46.4 219.8L45.2 219.1L40.9 214Z','#c6a476')+
  p('M28.9 172.6L30.4 170.6L41.5 172.6L42.1 176.3L29.4 175.1Z','#584957','#2c2535',.75)+
  l('M31.1 172.6L40.9 174M24 219.5L38.8 215.2','#c6a476',.8)+
  p('M18.6 220H23.7V222.6H18.6Z M44.9 220.1H50V222.8H44.9Z M37.7 217.6H41.9V220.1H37.7Z','#342b3d','#241d2e',.55));
const standFront=g('axe-display-clamps-cup',
  p('M27.4 170.5L28.9 169.9L29 172.6Q30.3 173.8 31.7 172.8L32 170.7L33.6 171.1L33.3 175Q30.1 177 27.4 174.5Z','#8b735a','#302735',.7)+
  l('M28.4 173.2Q30.4 175 32.6 173.6','#ead3a7',.8)+
  p('M26.8 214.9L28.5 214.2L29.1 218Q30.2 219.1 31.5 217.9L32.1 214.4L33.5 215L33.2 220.1Q30.1 222 27.4 219.9Z','#8b735a','#302735',.7)+
  l('M28.1 219Q30.1 221.1 32.5 219.2','#ead3a7',.8)+
  px(29,171,'#f1dcb2')+px(31,215,'#f1dcb2')+px(41,182,'#ac906d')+px(41,200,'#ac906d'));
const nativeProp=g('native-axe-display-variant',standBack+prop+standFront);


// Pigments alternate only across the turning edge. The runs follow the
// direction of the hair or cloth and end before the silhouette.
function ditherTurn(light,shade,lightRuns,shadeRuns){
 const layer=(runs,color)=>runs.map(([x,y,width=1])=>px(x,y,color,width)).join('');
 return layer(lightRuns,light)+layer(shadeRuns,shade);
}
async function materialClusters(id,base,paint,{solidEdge=true,protectSkin=false}={}){
 const svg=m=>Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226">'+m+'</svg>');
 const [{data,info},{data:brush}]=await Promise.all([sharp(svg(base)).ensureAlpha().raw().toBuffer({resolveWithObject:true}),sharp(svg(paint)).ensureAlpha().raw().toBuffer({resolveWithObject:true})]);
 const pigments=[...new Set([...((base+paint).matchAll(/(?:fill|stroke)="#([\da-f]{6})"/gi))].map(m=>m[1].toLowerCase()))].map(v=>[0,2,4].map(n=>parseInt(v.slice(n,n+2),16)));
 const skin=Object.values(sk).map(v=>[1,3,5].map(n=>parseInt(v.slice(n,n+2),16)));
 for(let i=0;i<data.length;i+=4){
  if(!data[i+3])continue;
  const exactSkin=protectSkin&&skin.some(p=>p.every((v,k)=>Math.abs(v-data[i+k])<5));
  if(exactSkin)continue;
  if(data[i+3]<=128){if(solidEdge)data.fill(0,i,i+4);continue;}
  const rgb=brush[i+3]>128?brush.subarray(i,i+3):data.subarray(i,i+3);
  const nearest=pigments.reduce((best,p)=>{const d=p.reduce((n,v,k)=>n+(v-rgb[k])**2,0);return !best||d<best.d?{p,d}:best;},null).p;
  for(let k=0;k<3;k++)data[i+k]=nearest[k];
  if(solidEdge)data[i+3]=255;
 }
 return g(id,inner(await toPixelSvg(await sharp(data,{raw:info}).png().toBuffer(),{title:'Grok '+id+' native-scale pigment clusters'})));
}
hairBack=await materialClusters('gold-curl-pigments',hairBack,
 ditherTurn(tailTone.face,tailTone.shade,
  [[95,90],[95,92],[97,103],[98,106]],
  [[96,91],[96,93],[98,104],[97,107]])+
 ditherTurn(tailTone.body,tailTone.shade,
  [[40,105],[41,107],[39,112],[37,128],[35,131]],
  [[41,106],[41,108],[40,110],[39,113],[37,129],[36,132]])+
 ditherTurn(tailTone.face,tailTone.body,
  [[102,114],[104,116],[106,119],[108,120]],
  [[103,115],[105,118],[109,121],[110,122]])+
 ditherTurn(tailTone.body,tailTone.shade,
  [[112,129],[114,133],[114,137],[113,144]],
  [[112,128],[113,132],[115,136],[114,143]]));
hairFront=await materialClusters('r12-flowing-crown-strands',hairFront,
 p('M64.1 46.5Q61.3 50.2 62.8 54.3L63.9 56.2L64.4 54.7Q63.2 51.1 65.3 47.1Z',h.deep)+
 p('M78.3 50.7L80.7 53.4L81.3 56.2L80.1 55.7L78.2 53.2Z',h.shade));
hairFront=await materialClusters('r2-temple-short-reflection',hairFront,
 p('M53.5 74.1Q54.9 77.2 53.4 81.6L51.9 85.9L51.4 88.1L51 86Q51.4 83.8 52.5 81.5Q53.6 78.4 53.5 74.1Z',h.shade)+
 p('M52.4 84.8Q51.6 88.9 51.9 91.7L52.9 94.3L51.8 93.8Q50.5 89.5 51.5 86Z','#875329')+
 p('M54 76.8L54.5 78.7L54 80.1L53.2 79.8L53.6 77.8Z M52.2 90.8L52.6 92.6L52.3 93L51.8 91.7Z M53 98.5L53.5 100L53.4 101.1L52.8 100.2Z','#f1ca91')+
 p('M82.4 86.8Q81.5 90.4 81.3 93.2L81.8 96.2L81.1 97.1Q79.8 92.8 82.4 86.8Z M83 103.3Q83.1 107.1 80.9 110.5L81.2 107.1Z',h.deep)+
 p('M82.4 90.7L83.3 90L82.8 93.5L82 95.2L82 92.9Z M82.9 98.1L83.5 99.8L83.3 101.7L82.6 100.5Z',h.light));
topBody=await materialClusters('matte-ribcage-cloth',topBody,'',{protectSkin:true});
topArms=await materialClusters('elbow-and-open-cuff-cloth',topArms,
 p('M52.3 112.9Q52.5 117.7 47.8 120.2L43.7 121.8L43 120.8L47.9 117.6L49.3 114.2Z','#211623')+
 p('M51 113.7Q51.2 115.7 48.3 117.7L45.4 119.3L45 118.6L48.3 115.4Z','#8d6e86')+
 p('M88.2 114.5Q89.2 117.3 88.6 119.9L90 124L91.6 126.2L90.4 126.6L88.4 123.5L87.4 118.4Z','#211623')+
 p('M90.1 118.8L91.3 120.3L91.8 123.7L91 123.1Z','#907088')+
 p('M32.4 124.9L33.5 124.6L34.3 125.5L33 127L32.3 125.8Z M92.7 134L94.2 134.5L94.5 136.5L93.4 137.4L92.4 136.7Z','#88738a')+
 ditherTurn('#715d73','#493b50',
  [[49,114],[47,116],[45,117],[43,119],[40,121]],
  [[50,115],[48,117],[46,118],[44,120],[41,122],[35,127]])+
 ditherTurn('#8a7089','#59465c',
  [[89,120],[90,123],[92,128],[96,132],[97,135]],
  [[89,121],[90,124],[93,129],[97,133],[97,136]]),{protectSkin:true});
bottom=await materialClusters('hanging-and-pinched-cloth',bottom,
 ditherTurn('#665366','#403344',
  [[79,135],[80,136],[79,138],[79,141]],
  [[80,135],[79,136],[80,137],[80,140]])+
 ditherTurn('#685365','#453749',
  [[83,136],[85,137,2],[88,138],[90,138],[93,137],[95,138]],
  [[84,137],[87,138],[89,139],[91,139],[94,138],[96,139]])+
 ditherTurn('#6e596a','#3e303f',
  [[95,141],[93,144],[91,146],[89,148]],
  [[94,142],[92,145],[90,147],[88,149]])+
 // The clustered waist transition opens into shorter and then isolated runs.
 ditherTurn('#796170','#514b5e',
  [[62,137],[61,138,2],[60,140,2],[61,141],[60,143],[58,147,2],[58,151],[57,156],[57,163],[58,171]],
  [[61,137],[61,139],[62,140],[60,141],[61,142],[59,144],[59,149],[57,150],[56,155],[56,162],[57,170]])+
 ditherTurn('#775362','#482e42',
  [[96,167],[98,171],[101,175],[104,184],[107,182],[110,179]],
  [[97,168],[99,172],[102,176],[104,185],[108,182],[110,180]])+
 ditherTurn('#a44860','#71233e',
  [[105,183],[106,186],[109,190],[110,193]],
  [[104,184],[105,187],[108,191],[109,194]]));
back=await materialClusters('r8-wing-membranes',back,
 p('M44.6 89.7L46.2 92.7L46.9 96.6L45.8 95.1Z M92.6 93.5L94 90.4L93.4 96L92.2 98.1Z','#705567')+
 l('M45.3 92L45.8 94.3M48.8 101.7L51.1 101.8M93.8 96.7L93.6 98.9M98.2 100.2L100.1 100.5','#a08391',.65)+
 p('M88.4 145.6L91.5 147.5L92.1 149.1L89.8 147.4Z M107.5 165.7L108.6 169.3L108.8 171.1L107.9 169.8Z M110.7 181.1L110.5 184.7L109.9 186.1L109.9 183.6Z','#8d7087'));
headwear=await materialClusters('r8-ribbon-crown-pigments',headwear,
 l('M45.1 48.5L46.5 51.5M47.2 54L48.4 55.6M93.2 47.1L92.2 49.8M92 53.1L90.2 55.2','#b39b9f',.65));
// The clips and crown cast a short shadow where their bases rest on the hair.
headwear=await materialClusters('ribbon-and-crown-contact',
 p('M51.1 55.7Q54.9 56.7 58.7 55.2L59 58.5L57.5 59.9Q54.4 59.1 52.7 58.1Z M81 53.4Q83.7 54.1 86.9 52.9L87.4 54.8Q84.2 57.6 81 57.1Z','#34252e')+
 p('M62 42.9Q69.5 45.1 77 42.1L76.2 44.5Q73.7 45.2 71.6 46.2L68.4 46.1Q65.2 45.5 62.4 44.6Z','#33252b')+headwear,
 p('M54.4 56.3Q56.6 56.9 58.5 55.5L58.6 57.6Q56.7 58.1 55.2 57.4Z M82 54.1Q84.5 54.2 87 52.8L86.4 54.3Q84.2 55.5 82.1 55.6Z','#211921')+
 p('M52.7 54.1L54.6 52.8L56.2 53L57.4 54.3L56.1 54.2L54.3 54.8Z M82.1 51.4L83.3 49.6L85.8 49.2L86.6 50.1L84.3 50.4L83.2 52Z M91.9 49.2L93.6 46.8L94.4 46.7L93.2 49.2L92.2 50.1Z','#8d8ba4')+
 l('M64 43.7Q67 44.5 70.1 44.2M71.7 43.9L74.4 43.1','#493236',.95)+
 l('M62.2 41.7L63.8 42.1M73.4 41.9L75.6 41.1','#d1ab70',.75));

export const remake={
  id:'grok',label:'黑金血族 · 握斧提裙',
  references:[
    'ai-reference/grok/standard.jpg','ai-reference/grok/README.md','ai-reference/grok/a-pose.png','ai-reference/grok/A-POSE.md','ai-reference/grok/body-standard.png',
    'ai-girls-atlas/assets/zipzippipe/grok/normal-zipzippipe-pixiv-148186519-p07.jpg',
    'ai-girls-atlas/characters/grok/README.md','ai-girls-atlas/docs/10-variant-guide.md',
    'qq-show-classic/top/default.gif','qq-show-classic/bottom/default.gif','qq-show-classic/makeup/default.png','qq-show-classic/makeup/湖蓝.gif',
    'qq-show-classic/outfit/薄荷裙套装.gif','qq-show-classic/outfit/翩翩起舞套装.gif','qq-show-classic/outfit/粉色背心蓝裙套装.gif',
    'qq-show-classic/back-hair/白金双马尾.gif','qq-show-classic/back-hair/白金蝴蝶结波浪长发.gif','qq-show-classic/back-hair/金色长卷发.gif',
  ],
  analysis:{
    pose:'对照 standard 的可见持杆手、提裙手与前袜足，核对 body-standard 左侧胸廓、腰腹、骨盆和右侧肩肘腕、髋膝踝。右肩略高，腰段向左弯再落入画面右髋，近腿从右髋向中线交错承重。裙内后股向画面左髋归位，路径为补绘推定。保留原生足像素和已校准的小腿曲线。',
    classic:'default真实头脸外缘、耳颏直接转SVG路径；躯干与重摆四肢使用原皮肤色板、连续曲面和约1px原生实覆盖暖暗边，crispEdges保持像素笔触。R4右肩至卷指使用单一完整外廓与连续浅面，袖前手只裁出同一肤面，不重描闭合端盖；整理肘腕整厚橙箍。保留R3已认可的连续膝踝与错步轮廓，仅补足背/足弓/趾根的局部转面。全部20套女性classic已复看；四臂与六腿断面仅是体量诊断而非98风格通过证明。',
    construction:'以 ZipZipPipe normal 的金双尾、蓝瞳、黑铜斧、黑缎和酒红内衬为造型依据。握轴、夹裙使用同源肤形与前后裁切。两侧马尾用不等轮廓、短峰和转入暗谷的分束区分遮挡。裙面沿低掌提拉形成斜向主谷，下段随垂重翻出酒红内衬，短高光分别贴合弯折点。冷灰袜面和靴头转面托出近侧承重腿。',
  },
  landmarks:{head:[nativeHeadAxis,69],neck:[nativeHeadAxis,89.5],leftShoulder:[56.7,97.7],leftElbow:[49,116],leftWrist:[36,121],rightShoulder:[82,96],rightElbow:[89.5,115],rightWrist:[93,132],waist:[68.8,121],hip:[70.5,138],leftKnee:[68,165],rightKnee:[72,163],leftAnkle:[62,199],rightAnkle:[70,194],floor:213},
  body,
  nativeLayers:{prop:nativeProp},
  calibrationParts:{leftArm:`<g shape-rendering="crispEdges">${leftArm}</g>`,rightArm:`<g shape-rendering="crispEdges">${rightArm}</g>`,head,bareLegs,frontLeg:bareFrontLeg,rearLeg:bareRearLeg},
  legContours,
  calfEdits,
  calfCoverageArtifacts,
  footMappings,
  legCalibrationSamples:[['frontThigh','frontLeg',[63,153],[0,16],[70.3,153.5],[-6,23]],['frontCalf','frontLeg',[57.5,178],[-5,22],[63.7,179.5],[-4,25]],['frontAnkle','frontLeg',[53.5,196],[-2,14],[60.6,196],[-2.5,16]],['rearThigh','rearLeg',[75,153],[0,16],[70.1,152],[9,21]],['rearCalf','rearLeg',[76,179],[1,18],[74.3,177],[-2,24]],['rearAnkle','rearLeg',[76,196],[-.5,16],[71.8,192],[-3,19]]],
  calibrationSamples:[['leftUpper','leftArm',[53.5,106.5],[-7.7,19],'upper'],['rightUpper','rightArm',[85.3,106.5],[7,18],'upper'],['leftForearm','leftArm',[39,119.8],[-19,5],'forearm'],['rightForearm','rightArm',[90.5,124],[3,18],'forearm']],
  layers:{back,'hair-back':hairBack,legs,bottom,'top-body':topBody,face,'hair-front':hairFront,prop,'top-arms':topArms,headwear},
};

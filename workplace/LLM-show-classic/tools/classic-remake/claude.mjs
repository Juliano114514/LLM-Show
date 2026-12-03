// Claude: freshly authored on the classic default's small paper-doll anatomy.
// Every garment follows the same shoulder/elbow/wrist/hip coordinates as body.
import {sharp,toPixelSvg} from '../pixel-svg.mjs';
import {fileURLToPath} from 'node:url';
import {nativeSkin} from '../classic-remake-kit.mjs';
import {defaultHeadPlane} from '../classic-default-skin.mjs';
const p=(d,f,s,w=.65)=>nativeSkin(`<path d="${d}" fill="${f}"${s?` stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`:''}/>`);
const l=(d,s,w=.6)=>p(d,'none',s,w);
const g=(id,s)=>`<g id="claude-${id}">${s}</g>`;
// Material strokes have deliberate native pigment coverage. They are authored
// as short facets/creases, rather than soft continuous full-length highlight rails.
const q=(d,f,s,w=.75)=>`<path shape-rendering="crispEdges" d="${d}" fill="${f}"${s?` stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`:''}/>`;
const v=(d,s,w=.8)=>q(d,'none',s,w);
const skinEdgeRepairs=[];
async function continuousSkinEdge(id,markup){
 const {data,info}=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226">${markup}</svg>`)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const before=Buffer.from(data);let changed=0;
 for(let y=1;y<225;y++)for(let x=1;x<139;x++){
  const i=(y*140+x)*4,[r,gg,b,a]=before.subarray(i,i+4);
  if(a<=128||r<170||r-gg<12||gg-b<10)continue;
  if([i-4,i+4,i-560,i+560].some(n=>before[n+3]<=128)){
   if(r!==223||gg!==144||b!==69)changed++;
   data[i]=223;data[i+1]=144;data[i+2]=69;
  }
 }
 let alphaChanged=0;for(let n=3;n<data.length;n+=4)if(data[n]!==before[n])alphaChanged++;
 skinEdgeRepairs.push({id,pigmentPixelsChanged:changed,alphaPixelsChanged:alphaChanged});
 const svg=await toPixelSvg(await sharp(data,{raw:info}).png().toBuffer(),{title:`Claude ${id} · continuous warm rim within retained alpha`});
 return g(id,svg.replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,''));
}
const normalCalibrate=(markup,[cx,cy],[tx,ty],scale,phase=0)=>{
 const length=Math.hypot(tx,ty),nx=-ty/length,ny=tx/length;
 const a=1+(scale-1)*nx*nx,b=(scale-1)*nx*ny,d=1+(scale-1)*ny*ny;
 return `<g transform="matrix(${a} ${b} ${b} ${d} ${cx-a*cx-b*cy+nx*phase} ${cy-b*cx-d*cy+ny*phase})">${markup}</g>`;
};
const k={ink:'#df9045',shade:'#fdc68f',mid:'#fbdabb',light:'#fde7cf',shine:'#fee8cf'};
const c={ink:'#573829',dark:'#44312e',brown:'#72503b',copper:'#c97940',orange:'#e39351',gold:'#edb56e',shine:'#ffe1a1',cream:'#f7ebd9',white:'#fff9ed',fold:'#deccbb',shade:'#baa18c',black:'#302b2b'};

async function classicAmberEyes(){
 const {data,info}=await sharp(fileURLToPath(new URL('../../../../qq-show-classic/makeup/default.png',import.meta.url))).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const out=Buffer.alloc(data.length);
 for(let y=69;y<78;y++)for(let x=54;x<86;x++){
  if(x>67&&x<73)continue;
  const i=(y*140+x)*4,[r,gg,b,a]=data.subarray(i,i+4);
  if(!a||(r>175&&r>gg+10&&gg>b+10))continue;
  data.copy(out,i,i,i+4);
  const iris=(x>=60&&x<=63||x>=75&&x<=78)&&y>=71&&y<=75;
  if(iris&&r<220&&gg<220&&b<220&&Math.max(r,gg,b)>35){
   const brightness=(r+gg+b)/3,colour=brightness<75?[105,63,35]:brightness<145?[161,103,49]:[210,157,81];
   out[i]=colour[0];out[i+1]=colour[1];out[i+2]=colour[2];
  }
 }
 const svg=await toPixelSvg(await sharp(out,{raw:info}).png().toBuffer(),{title:'Claude amber gaze using actual classic eyelash, iris and highlight pigment clusters'});
 return svg.replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,'');
}
const eyePigments=await classicAmberEyes();

// R6: restore the native face's actual nose, cheek and under-eye pigment planes.
// The body keeps the expression-free head; only the dressed facial plane changes.
async function nativeAmberFace(){
 const {data,info}=await sharp(fileURLToPath(new URL('../../../../qq-show-classic/makeup/default.png',import.meta.url))).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const neutral=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226">${await defaultHeadPlane()}</svg>`)).ensureAlpha().raw().toBuffer();
 for(let y=55;y<=85;y++)for(let x=47;x<=93;x++){
  const i=(y*140+x)*4,[r,gg,b,a]=data.subarray(i,i+4);if(!a)continue;
  // The original smile and brows are cleared locally; the nose/cheek skin stays.
  if((y>=78&&y<=83&&x>=62&&x<=77)||(y>=63&&y<=67&&((x>=56&&x<=66)||(x>=74&&x<=84)))){
   neutral.copy(data,i,i,i+4);continue;
  }
  const iris=((x>=59&&x<=64)||(x>=75&&x<=80))&&y>=70&&y<=75;
  if(iris&&r>60&&r<170&&r>gg+18&&b>=gg){
   const colour=y<=72?[116,72,43]:[173,118,61];
   [data[i],data[i+1],data[i+2]]=colour;
  }
 }
 // The native cells retain their positions and alpha.
 const facePigments=[
  [60,70,0x211716],[61,70,0x271b19],[62,70,0x1e1514],
  [75,70,0x231917],[76,70,0x251a18],[77,70,0x1f1516],
  [60,71,0x704835],[61,71,0xe5cfb3],
  [76,71,0xd9bfa4],[78,71,0x704835],
  [60,72,0x855938],[78,72,0x825638],
  [61,73,0xa97748],[76,73,0x4c342b],
  // Soften the exposed brow tail, lid ends and central chin turn.
  [65,68,0xc18b59],[66,68,0xc58f62],
  [63,70,0x2c1e18],[79,70,0x211713],
  [69,85,0xf9ce9c],[70,85,0xf9ce9c],
 ];
 for(const [x,y,rgb] of facePigments){
  const i=(y*140+x)*4;
  data[i]=rgb>>16;
  data[i+1]=(rgb>>8)&255;
  data[i+2]=rgb&255;
 }
 const svg=await toPixelSvg(await sharp(data,{raw:info}).png().toBuffer(),{title:'Claude R6 native nose/cheek planes; guarded amber expression'});
 return svg.replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,'');
}

// Compile intentionally drawn small facets to native-size occupied pigment
// clusters. No grain, dithering, skin changes or outside glitter is generated.
async function materialPixels(id,markup){
 const palette=[...new Set([...markup.matchAll(/(?:fill|stroke)="(#[\da-f]{6})"/gi)].map(m=>m[1].toLowerCase()))].map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)));
 const {data,info}=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226">${markup}</svg>`)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 for(let i=0;i<data.length;i+=4){
  if(data[i+3]<=128){data[i+3]=0;continue;}
  data[i+3]=255;
  if(!palette.length)continue;
  let best=palette[0],distance=Infinity;
  for(const rgb of palette){const d=rgb.reduce((sum,n,c)=>sum+(n-data[i+c])**2,0);if(d<distance){best=rgb;distance=d;}}
  [data[i],data[i+1],data[i+2]]=best;
 }
 const svg=await toPixelSvg(await sharp(data,{raw:info}).png().toBuffer(),{title:`Claude R6 ${id} · authored finite pigment planes`});
 return g(`r6-${id}`,svg.replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,''));
}

const head=await defaultHeadPlane();
const torsoDrawing=p('M65 85.7Q69.6 87.7 74 85.7L74.2 91.8Q79.2 93 81 96.5Q83 101 80.6 107Q78.6 113 79.9 120Q81.3 126.6 82.4 132.8Q83.7 139.4 79.5 143.7Q73.8 146.5 68.3 145Q61 145 57.3 140.6Q56.5 135.7 58.1 129.6Q60.5 122.6 60 116.6Q59.3 110 58.3 105.2Q55.6 98.3 59.2 95.1Q62 92.9 65 92Z',k.mid,k.ink,.65)+
  p('M65 86.6Q69.6 89.3 73.6 86.8L73.7 89.3Q69.9 91.5 65 89Z',k.shade)+
  p('M66.1 92.5Q70 94.8 74.1 92.6Q77.7 97 76.2 103.5Q73 112 74.6 121.3Q76.2 127.2 77.1 131.2Q70 135.2 62.3 130.5Q67.5 121.1 64.7 111Q61.3 101.4 63.1 97.6Z',k.light)+
  l('M65.2 96.2Q69.2 98.1 73.5 95.8M76.4 128.7Q73.3 130 71.7 132.2',k.shade,.65);
const torso=await continuousSkinEdge('torso-native-rim',`<g transform="translate(69.5 0) scale(1.1 1) translate(-69.5 0)">${torsoDrawing}</g>`);
const leftUpperArmDrawing=p('M56.6 95.3Q54.7 96 53.7 100.7L47.1 115.3Q45.8 118.8 49 120Q51.4 120.4 52.9 117.1L59.9 100Q62 95 58.9 94.9Z',k.mid,k.ink,.65)+
  p('M56.7 98.8Q55.1 104.9 52.6 110.1L49.7 116.1Q49.1 118.3 51.2 116.8L57.8 101.1Z',k.light);
const leftUpperArm=normalCalibrate(leftUpperArmDrawing,[55,104],[-9.5,20.5],.87,.025);
const leftForearmDrawing=p('M47.5 115.3Q46.3 118.6 49.4 120.2Q51.2 120.5 52.4 118.8L62.1 112L58.9 107.3Z',k.mid,k.ink,.65)+
  p('M49.1 115.8L58.7 109.2L60.1 110.9L51.5 117.7Q49.9 119.1 49 117.9Z',k.light)+
  l('M48 116.7Q49 118.4 50.5 118.2',k.shade,.55);
const leftForearm=normalCalibrate(leftForearmDrawing,[55.8,113.2],[10.1,-7.4],.77);
const leftArm=await continuousSkinEdge('raised-arm-native-rim',leftUpperArm+leftForearm);
// R4: the calibrated proximal contour is expressed after its original .82
// normal-scale, then continues through wrist, palm, thumb and fingers. There
// is one skin perimeter, not an arm end-cap covered by another hand end-cap.
const rightArmHandOutline='M80.678 95.3Q84.122 94.8 85.762 101.1Q87.976 108 88.632 115.1C89.78 118.3 89.944 121.5 89.616 124.8Q89.206 129.3 88.96 132.7C88.65 134.5 89.65 135.7 90.7 136.8Q91.65 137.8 92.1 139.3L92.75 141.25Q92.95 142 92.35 142.25Q91.8 142.5 91.35 141.55L90.45 139.7L90.85 141.15Q90.9 141.95 90.3 141.95Q89.75 141.9 89.35 140.8L88.05 138.75Q87.4 137.65 86.85 137.05Q86.25 138.75 85.55 138.4Q84.85 138.1 85.25 137.2L86.3 135.8Q87.15 134.65 85.68 133Q85.352 130.4 85.434 125Q85.598 120.8 85.106 117.2L84.286 112.5L79.858 101.7Q78.382 97.6 80.678 95.3Z';
const rightArmHandDrawing=p(rightArmHandOutline,k.mid,k.ink,.65)+
 p('M81.826 97.7Q83.876 101.4 84.86 106.8L85.434 110.1L84.286 108.5L82.892 103.7Z',k.light)+
 p('M86.35 111.7Q87.9 114.6 88.2 117.4Q88.25 119.2 87.5 120.35L86.9 118.7L87 116.3Z',k.light)+
 p('M86.5 121.3Q87.1 122.2 87.65 122.4L88.5 120.7L88.5 124.1Q87.65 125.2 86.75 124.5Z',k.shade)+
 p('M86.2 126.1Q87.15 124.8 88.15 125.2L88 127.25L87.2 129.2L86.3 129.7Z',k.light)+
 p('M86.45 131Q87.2 130.2 87.9 129.6L88 132.7Q87.7 134.8 88.6 136.4L87.1 135.55L86.95 133.7Z',k.light)+
 p('M88.7 126L89.2 125.2L88.9 129L88.25 131.7L88.2 130.3Z',k.shade)+
 p('M87.3 135.65Q88.5 135.35 89.2 136.7L90.2 138.1L88.95 138.05L87.8 136.8Z',k.light)+
 p('M87.7 137.25L88.5 138.15L89.5 139.75L90.3 140.65L89.75 140.75L88.9 139.5Z',k.shade)+
 p('M89.65 137.3Q91 138.1 91.25 139.8L91.85 141L91.3 140.7L90.45 138.9Z',k.light)+
 l('M85.45 135.9L86.1 135.3M86.9 118.6L87.55 119.2',k.shade,.55);
// Keep the original anisotropic stroke coverage as well as its centreline.
// Merely copying transformed vertex coordinates would widen the old .82-scaled
// .65px rim to .65px in both directions and change the upper-arm alpha width.
const rightArmHandSourceFrame=rightArmHandDrawing.replace(/d="([^"]+)"/g,(_,d)=>{
 let coordinate=0;return `d="${d.replace(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi,n=>{const value=Number(n);return String(coordinate++%2===0?86.5+(value-86.5)/.82:value);})}"`;
});
const rightArmHand=await continuousSkinEdge('continuous-lowered-arm-and-hand',`<g transform="translate(86.5 0) scale(.82 1) translate(-86.5 0)">${rightArmHandSourceFrame}</g>`);
const rightArm=`<defs><clipPath id="claude-arm-above-wrist"><path d="M0 0H140V133H0Z"/></clipPath></defs><g clip-path="url(#claude-arm-above-wrist)">${rightArmHand}</g>`;

const leftHandDrawing=p('M57.3 112.6Q56.6 110.9 56.8 108.7L57 105.8Q56.5 104.5 57.2 103.9Q58 103.3 58.6 104.4L59 106.6L61.3 103.9Q62.3 102.7 63 103.4Q63.6 104.1 62.8 105L61.1 107.1L63.5 105.3Q64.5 104.6 65 105.3Q65.5 106 64.5 106.8L62.6 108.3L64 107.9Q65.1 107.8 65.1 108.6Q65 109.4 63.8 109.9L61.6 111.1Q60.8 112.8 59.7 113.7Z',k.mid,k.ink,.65)+
 p('M58.1 106.6Q59.4 108.5 60.6 108.8L62.2 107.3L61.8 109.2L59.9 110.8L58 110.8Z',k.light)+
 p('M58.4 111.2L60.1 111.6L61.7 110.6L61 112.4L59.5 113.1L58 112.6Z',k.shade)+
 l('M59.6 108.5L60.3 109.6M61.1 109L62.4 108.1M61.3 110.3L62.9 109.5',k.shade,.6);
const leftHand=await continuousSkinEdge('book-hand-native-rim',leftHandDrawing);
const rightHand=`<defs><clipPath id="claude-hand-below-wrist"><path d="M0 133H140V226H0Z"/></clipPath></defs><g clip-path="url(#claude-hand-below-wrist)">${rightArmHand}</g>`;

// R3: independently authored continuous contours. No scanline translation or
// raster-row displacement survives this revision; knee and calf light planes
// are drawn as complete curves sharing the same load-bearing leg silhouette.
const leftLegDrawing=p('M58.1 139.4C57.1 145.3 57.3 152.6 58.2 158.5C58.5 162.9 57.1 166.9 55.9 170.2C54 176.8 53.3 182.4 53.5 189.1L53.8 198.1L54.2 204.1Q52.9 207.5 53.3 210.6Q57.9 212.9 63.4 211Q64.8 210 63.2 208.7L60.6 205.7Q59.3 203.5 59.9 199.1C60.7 191.5 62.4 184.7 64.1 177.6C65.2 172.9 67.3 168.4 68 164.1C69.3 156.1 69.7 147.3 69.2 139.7Z',k.mid,k.ink,.75)+
 p('M58.9 142Q58 151.8 59 159.7Q59.5 165.6 57.1 172.4Q54.7 181.2 55.2 190.8L55.4 200.3L55 205.7L56.4 207.2L57.2 201.2Q57.1 188.5 59.7 179.1Q63 169.6 62.4 162.2L62.1 145.1Z',k.shade)+
 p('M61.1 142.2Q65.1 140.9 67.5 143.2C67.6 150.4 67 158.4 65.7 164.2Q64.9 169.4 62.6 174.7L60.8 178.9Q60.4 173.1 62.3 167.7Q64.2 163.3 63 157.1L60.9 151Z',k.light)+
 p('M59.1 181.4Q60.2 178.8 62.1 177.1Q61.6 183.9 59.3 191.5L57.5 201.8L56.4 205.5Q55.7 201.8 56.8 194.5L57.6 188.3Z',k.light)+
 p('M55 206.8Q56.8 207.7 59.7 207.1L61.6 209.3Q59 211 55 209.9Z',k.light)+
 l('M60.2 166.4Q62.3 167.7 64.5 165.9M55.1 209L55.4 210.5M57 209.5L57.1 211M59.2 209.5L59.4 211',k.shade,.7);
const rightLegDrawing=p('M70.3 139.4Q75.7 137.9 80.7 140.1C81.9 148.3 80.2 157.2 79.5 164.8C79.1 170.3 81.1 176 80.4 182.1C79.6 189.5 77.7 195.3 77.1 200.8Q77.2 203.5 80.3 204.7Q82.2 206 80.3 207.3Q75.8 208.5 71 207.1Q69.4 205.9 70.6 202.7L71.5 195.5C71.8 187.9 71.7 182.5 71.1 176.1C70.5 169.5 71.9 163.8 71 157.3Q69.9 148.7 70.3 139.4Z',k.mid,k.ink,.75)+
 p('M71.8 141.9Q71 153 73.2 161.5Q73.8 169.2 72.8 175.1L73.6 188.6L72.5 201.2L71.6 204.9L73.2 206Q75.1 195.8 75.4 187.7Q76.5 179.8 75 172.8Q73.9 164.8 75.5 156.9L76.4 142Z',k.light)+
 p('M78.5 143.1Q80.4 149.7 78.3 158.6Q76.9 166.6 78.2 172.7Q79.5 178.4 78.3 185.4L76.1 195.9L75.7 201.1L77 202.1Q77.8 193.2 79.7 185.4Q81.4 178.7 78.9 170.4L79.1 163.2L80 150.5Z',k.shade)+
 p('M72.5 203.8L75.6 203L77.4 204.9L79.1 205.8Q75.7 207.1 72.4 205.9Z',k.light)+
 l('M73.2 170Q75.1 171 77 169.8M72.3 205L72.5 206.4M74.4 205.3L74.5 206.8M76.5 205.4L76.6 206.8',k.shade,.7);

// R5 only: continuous local vector deformation of the existing right thigh.
// The R4 audit axis is fixed. No pixels/rows/alpha are manually filled. Every
// original filled boundary is mapped to a single recomputable cubic path;
// Hermite pieces share the exact transformed derivative (C1 at each split).
function rightThighContinuousVolume(markup){
 const axis=[75,75.37008437617943,74.95767810487753,75],amplitude=.19;
 const ease=t=>t*t*t*(10+t*(-15+6*t)),easeD=t=>30*t*t*(t-1)*(t-1);
 function envelope(y){
  if(y<=154||y>=167.4)return[0,0];
  if(y<159){const t=(y-154)/5;return[amplitude*ease(t),amplitude*easeD(t)/5];}
  if(y<=161)return[amplitude,0];
  if(y<163){const t=(y-161)/2;return[amplitude-(amplitude-.115)*ease(t),-(amplitude-.115)*easeD(t)/2];}
  if(y<=165.4)return[.115,0];
  const t=(y-165.4)/2;return[.115*(1-ease(t)),-.115*easeD(t)/2];
 }
 function field([x,y],[dx=0,dy=0]=[0,0]){
  const ay=y-.5,t=(ay-148)/22,[a,b,c,d]=axis,center=(1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d+.5;
  const centerD=(3*(1-t)**2*(b-a)+6*(1-t)*t*(c-b)+3*t*t*(d-c))/22,[e,ed]=envelope(ay);
  return{p:[center+(x-center)*(1+e),y],v:[dx*(1+e)+dy*(-centerD*e+(x-center)*ed),dy]};
 }
 const number=x=>String(+x.toFixed(7));
 return markup.replace(/d="([^"]+)"/g,(_,path)=>{
  let point=[0,0],start=[0,0],out=[];
  function segment(end,at,tangent,steps){
   for(let j=0;j<steps;j++){
    const u=j/steps,v=(j+1)/steps,A=field(at(u),tangent(u)),B=field(at(v),tangent(v)),h=(v-u)/3;
    out.push('C',number(A.p[0]+h*A.v[0]),number(A.p[1]+h*A.v[1]),number(B.p[0]-h*B.v[0]),number(B.p[1]-h*B.v[1]),number(B.p[0]),number(B.p[1]));
   }point=end;
  }
  for(const match of path.matchAll(/([MLQCZ])([^MLQCZ]*)/g)){
   const command=match[1],n=(match[2].match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi)||[]).map(Number),stride={M:2,L:2,Q:4,C:6}[command];
   if(command==='Z'){const a=point,b=start;segment(b,t=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])],()=>[b[0]-a[0],b[1]-a[1]],8);out.push('Z');point=start;continue;}
   for(let i=0;i<n.length;i+=stride){const a=point;
    if(command==='M'){point=[n[i],n[i+1]];start=point;out.push('M',...field(point).p.map(number));continue;}
    if(command==='L'){const b=[n[i],n[i+1]];segment(b,t=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])],()=>[b[0]-a[0],b[1]-a[1]],16);}
    if(command==='Q'){const b=[n[i],n[i+1]],c=[n[i+2],n[i+3]];segment(c,t=>[(1-t)**2*a[0]+2*(1-t)*t*b[0]+t*t*c[0],(1-t)**2*a[1]+2*(1-t)*t*b[1]+t*t*c[1]],t=>[2*(1-t)*(b[0]-a[0])+2*t*(c[0]-b[0]),2*(1-t)*(b[1]-a[1])+2*t*(c[1]-b[1])],32);}
    if(command==='C'){const b=[n[i],n[i+1]],c=[n[i+2],n[i+3]],d=[n[i+4],n[i+5]];segment(d,t=>[(1-t)**3*a[0]+3*(1-t)**2*t*b[0]+3*(1-t)*t*t*c[0]+t**3*d[0],(1-t)**3*a[1]+3*(1-t)**2*t*b[1]+3*(1-t)*t*t*c[1]+t**3*d[1]],t=>[3*(1-t)**2*(b[0]-a[0])+6*(1-t)*t*(c[0]-b[0])+3*t*t*(d[0]-c[0]),3*(1-t)**2*(b[1]-a[1])+6*(1-t)*t*(c[1]-b[1])+3*t*t*(d[1]-c[1])],48);}
   }
  }
  return 'd="'+out.join(' ')+'"';
 });
}

const leftLegPlane=await continuousSkinEdge('bezier-left-leg',leftLegDrawing);
const rightLegR5Paint=rightThighContinuousVolume(rightLegDrawing).replace('shape-rendering="crispEdges"','shape-rendering="geometricPrecision"');
const rightThighPerimeter=rightLegR5Paint.match(/<path\b[^>]*\/>/)[0];
const rightThighCoverage=rightThighPerimeter.replace(/(?:fill|stroke)="#[0-9a-f]{6}"/gi,a=>a.replace(/#[0-9a-f]{6}/i,'#ffffff'));
// The only area coverage is this one analytic SVG perimeter (including its
// .65px rim). Opaque pigment planes are masked by it; no alpha pixels are set.
const rightLegR5Vector=`<defs><mask id="claude-r5-single-thigh-area" x="0" y="0" width="140" height="226" maskUnits="userSpaceOnUse" mask-type="alpha">${rightThighCoverage}</mask></defs><g mask="url(#claude-r5-single-thigh-area)"><rect width="140" height="226" fill="${k.mid}"/>${rightLegR5Paint}</g>`;
const rightLegR5Drawing=`<defs><clipPath id="claude-r5-local-thigh-area"><path d="M0 154H140V169H0Z"/></clipPath><clipPath id="claude-r5-unchanged-thigh-outside"><path d="M0 0H140V154H0ZM0 169H140V226H0Z"/></clipPath></defs><g clip-path="url(#claude-r5-local-thigh-area)">${rightLegR5Vector}</g><g clip-path="url(#claude-r5-unchanged-thigh-outside)">${rightLegDrawing}</g>`;
const rightLegPlane=await continuousSkinEdge('bezier-right-leg',rightLegR5Drawing);
async function defaultFoot(side,dx,dy){
 const {data,info}=await sharp(fileURLToPath(new URL('../../../../qq-show-classic/bottom/default.gif',import.meta.url))).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 for(let y=0;y<226;y++)for(let x=0;x<140;x++)if(y<199||(side==='left'?(x<40||x>=65):(x<70||x>=90)))data[(y*140+x)*4+3]=0;
 const svg=await toPixelSvg(await sharp(data,{raw:info}).png().toBuffer(),{title:`Actual default ${side} foot; rigid translation only`});
 return `<g transform="translate(${dx} ${dy})">${svg.replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,'')}</g>`;
}
const leftFoot=await defaultFoot('left',4,2),rightFoot=await defaultFoot('right',-2,-1);
const leftLegBeforeCalf=`<defs><clipPath id="claude-front-calf-above-source-foot"><path d="M0 0H140V201H0Z"/></clipPath></defs><g clip-path="url(#claude-front-calf-above-source-foot)">${leftLegPlane}</g>`+leftFoot;
const rightLegBeforeCalf=`<defs><clipPath id="claude-rear-calf-above-source-foot"><path d="M0 0H140V198H0Z"/></clipPath></defs><g clip-path="url(#claude-rear-calf-above-source-foot)">${rightLegPlane}</g>`+rightFoot;
// Root-authorized R4 calf exception: preserve continuous pose and true source
// normal volume; source centreline wiggles are fit with one cubic, not row-warped.
const leftNativeCalf="<path fill=\"#df9045\" fill-opacity=\"0.9882\" d=\"M56 167h1v1h-1Z\"/><path fill=\"#fdc58e\" d=\"M57 167h1v1h-1ZM66 167h1v1h-1ZM55 184h1v1h-1Z\"/><path fill=\"#fdca98\" d=\"M58 167h1v1h-1ZM55 199h1v1h-1Z\"/><path fill=\"#fbdabb\" d=\"M59 167h1v1h-1ZM63 167h2v1h-2ZM58 168h2v1h-2ZM58 169h1v1h-1ZM58 170h1v1h-1ZM58 171h1v1h-1ZM57 172h2v1h-2ZM63 172h1v1h-1ZM63 173h2v1h-2ZM64 174h1v1h-1ZM63 176h1v1h-1ZM62 178h1v1h-1ZM56 186h1v1h-1ZM59 187h1v1h-1Z\"/><path fill=\"#fde7cf\" d=\"M60 167h2v1h-2ZM60 168h1v1h-1ZM60 169h1v1h-1ZM60 170h2v1h-2ZM60 171h2v1h-2ZM59 172h4v1h-4ZM59 173h4v1h-4ZM59 174h4v1h-4ZM59 175h3v1h-3ZM58 176h4v1h-4ZM58 177h3v1h-3ZM58 178h3v1h-3ZM58 179h3v1h-3ZM58 180h2v1h-2ZM57 181h3v1h-3ZM57 182h3v1h-3ZM57 183h2v1h-2ZM57 184h3v1h-3ZM58 185h1v1h-1ZM57 187h1v1h-1ZM57 188h1v1h-1ZM57 189h1v1h-1ZM57 190h1v1h-1ZM57 194h1v1h-1ZM57 195h1v1h-1ZM58 196h1v1h-1ZM58 197h1v1h-1ZM58 198h1v1h-1Z\"/><path fill=\"#fbdabc\" d=\"M62 167h1v1h-1ZM59 169h1v1h-1ZM59 170h1v1h-1ZM60 184h1v1h-1Z\"/><path fill=\"#fdcb9a\" d=\"M65 167h1v1h-1ZM55 182h1v1h-1ZM55 189h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.9804\" d=\"M67 167h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.0118\" d=\"M55 168h1v1h-1ZM54 171h1v1h-1Z\"/><path fill=\"#df9146\" d=\"M56 168h1v1h-1ZM55 171h1v1h-1ZM54 196h1v1h-1Z\"/><path fill=\"#fdc690\" d=\"M57 168h1v1h-1Z\"/><path fill=\"#fde7ce\" d=\"M61 168h1v1h-1ZM61 169h1v1h-1ZM62 171h1v1h-1ZM57 196h1v1h-1Z\"/><path fill=\"#fbd9ba\" d=\"M62 168h1v1h-1Z\"/><path fill=\"#fdc790\" d=\"M63 168h1v1h-1ZM57 169h1v1h-1ZM57 170h1v1h-1Z\"/><path fill=\"#fdc893\" d=\"M64 168h1v1h-1ZM55 190h1v1h-1Z\"/><path fill=\"#fdc68f\" d=\"M65 168h1v1h-1ZM64 169h2v1h-2ZM56 170h1v1h-1ZM64 170h1v1h-1ZM56 171h1v1h-1ZM56 172h1v1h-1ZM56 173h1v1h-1ZM55 196h1v1h-1Z\"/><path fill=\"#fbc38b\" d=\"M66 168h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.9451\" d=\"M67 168h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.0078\" d=\"M54 169h1v1h-1Z\"/><path fill=\"#e09147\" fill-opacity=\"0.3451\" d=\"M55 169h1v1h-1Z\"/><path fill=\"#e9a25e\" d=\"M56 169h1v1h-1Z\"/><path fill=\"#fbdbbd\" d=\"M62 169h1v1h-1ZM56 183h1v1h-1Z\"/><path fill=\"#fbd9b9\" d=\"M63 169h1v1h-1ZM63 170h1v1h-1ZM63 171h1v1h-1ZM64 172h1v1h-1ZM57 173h1v1h-1ZM57 174h1v1h-1Z\"/><path fill=\"#fbc28a\" d=\"M66 169h1v1h-1ZM65 170h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.9176\" d=\"M67 169h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.0235\" d=\"M54 170h1v1h-1ZM66 174h1v1h-1Z\"/><path fill=\"#e09147\" d=\"M55 170h1v1h-1Z\"/><path fill=\"#fde6ce\" d=\"M62 170h1v1h-1ZM58 175h1v1h-1ZM58 199h1v1h-1Z\"/><path fill=\"#e09147\" fill-opacity=\"0.9255\" d=\"M66 170h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.0902\" d=\"M67 170h1v1h-1Z\"/><path fill=\"#fccd9f\" d=\"M57 171h1v1h-1ZM55 181h1v1h-1ZM55 194h1v1h-1Z\"/><path fill=\"#fcdfc2\" d=\"M59 171h1v1h-1ZM56 181h1v1h-1ZM56 194h1v1h-1Z\"/><path fill=\"#fdca97\" d=\"M64 171h1v1h-1ZM55 195h1v1h-1ZM55 200h1v1h-1Z\"/><path fill=\"#fbc38a\" d=\"M65 171h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.9294\" d=\"M66 171h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.3529\" d=\"M54 172h1v1h-1Z\"/><path fill=\"#eaa461\" fill-opacity=\"0.9922\" d=\"M55 172h1v1h-1Z\"/><path fill=\"#f4b679\" fill-opacity=\"0.9882\" d=\"M65 172h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.7333\" d=\"M66 172h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.9529\" d=\"M54 173h1v1h-1Z\"/><path fill=\"#fcc48c\" d=\"M55 173h1v1h-1Z\"/><path fill=\"#fce0c4\" d=\"M58 173h1v1h-1ZM57 175h1v1h-1ZM62 175h1v1h-1ZM61 179h1v1h-1ZM58 187h1v1h-1ZM58 190h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.9922\" d=\"M65 173h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.9137\" d=\"M54 174h1v1h-1Z\"/><path fill=\"#fac189\" d=\"M55 174h1v1h-1Z\"/><path fill=\"#fccea1\" d=\"M56 174h1v1h-1ZM55 188h1v1h-1Z\"/><path fill=\"#fde6cd\" d=\"M58 174h1v1h-1ZM59 183h1v1h-1ZM57 191h1v1h-1Z\"/><path fill=\"#fbdbbc\" d=\"M63 174h1v1h-1ZM63 175h1v1h-1ZM62 177h1v1h-1ZM56 190h1v1h-1Z\"/><path fill=\"#e09349\" d=\"M65 174h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.8588\" d=\"M54 175h1v1h-1Z\"/><path fill=\"#f9be85\" d=\"M55 175h1v1h-1Z\"/><path fill=\"#fbd7b5\" d=\"M56 175h1v1h-1Z\"/><path fill=\"#ebb078\" d=\"M64 175h1v1h-1ZM62 179h1v1h-1Z\"/><path fill=\"#e1964e\" fill-opacity=\"0.4275\" d=\"M65 175h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.0314\" d=\"M66 175h1v1h-1ZM62 184h1v1h-1ZM53 196h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.7961\" d=\"M54 176h1v1h-1Z\"/><path fill=\"#f7bb80\" d=\"M55 176h1v1h-1ZM55 198h1v1h-1Z\"/><path fill=\"#fbd6b2\" d=\"M56 176h1v1h-1ZM56 197h1v1h-1Z\"/><path fill=\"#fde4cb\" d=\"M57 176h1v1h-1ZM58 189h1v1h-1ZM57 193h1v1h-1Z\"/><path fill=\"#fbdcbf\" d=\"M62 176h1v1h-1Z\"/><path fill=\"#e49c58\" d=\"M64 176h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.1569\" d=\"M65 176h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.7255\" d=\"M54 177h1v1h-1ZM53 186h1v1h-1Z\"/><path fill=\"#f5b77b\" d=\"M55 177h1v1h-1Z\"/><path fill=\"#fcd5af\" d=\"M56 177h1v1h-1Z\"/><path fill=\"#fce3ca\" d=\"M57 177h1v1h-1Z\"/><path fill=\"#fcdfc3\" d=\"M61 177h1v1h-1ZM56 188h1v1h-1ZM57 199h1v1h-1Z\"/><path fill=\"#e9ab70\" d=\"M63 177h1v1h-1Z\"/><path fill=\"#e29750\" fill-opacity=\"0.3451\" d=\"M64 177h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.0275\" d=\"M65 177h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.2667\" d=\"M53 178h1v1h-1ZM53 189h1v1h-1ZM53 200h1v1h-1Z\"/><path fill=\"#eaa561\" fill-opacity=\"0.8157\" d=\"M54 178h1v1h-1Z\"/><path fill=\"#f8bd83\" d=\"M55 178h1v1h-1Z\"/><path fill=\"#fcd3ab\" d=\"M56 178h1v1h-1ZM55 186h1v1h-1Z\"/><path fill=\"#fce2c8\" d=\"M57 178h1v1h-1ZM60 181h1v1h-1Z\"/><path fill=\"#fcdec2\" d=\"M61 178h1v1h-1Z\"/><path fill=\"#e8a96c\" d=\"M63 178h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.3255\" d=\"M64 178h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.5608\" d=\"M53 179h1v1h-1Z\"/><path fill=\"#f0ae6e\" d=\"M54 179h1v1h-1Z\"/><path fill=\"#fccd9d\" d=\"M55 179h1v1h-1Z\"/><path fill=\"#fbd7b4\" d=\"M56 179h1v1h-1ZM56 185h1v1h-1Z\"/><path fill=\"#fce1c6\" d=\"M57 179h1v1h-1ZM60 180h1v1h-1ZM56 187h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.4275\" d=\"M63 179h1v1h-1ZM53 188h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.4627\" d=\"M53 180h1v1h-1Z\"/><path fill=\"#eda967\" d=\"M54 180h1v1h-1Z\"/><path fill=\"#fccfa3\" d=\"M55 180h1v1h-1Z\"/><path fill=\"#fcdec1\" d=\"M56 180h1v1h-1ZM58 192h1v1h-1Z\"/><path fill=\"#fde5cd\" d=\"M57 180h1v1h-1Z\"/><path fill=\"#fad8b8\" d=\"M61 180h1v1h-1Z\"/><path fill=\"#edb580\" fill-opacity=\"0.9529\" d=\"M62 180h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.4471\" d=\"M63 180h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.3569\" d=\"M53 181h1v1h-1Z\"/><path fill=\"#eaa35f\" d=\"M54 181h1v1h-1Z\"/><path fill=\"#f1c092\" d=\"M61 181h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.6471\" d=\"M62 181h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.2471\" d=\"M53 182h1v1h-1Z\"/><path fill=\"#e69d57\" d=\"M54 182h1v1h-1Z\"/><path fill=\"#fbddc0\" d=\"M56 182h1v1h-1ZM56 189h1v1h-1Z\"/><path fill=\"#fbe0c4\" d=\"M60 182h1v1h-1Z\"/><path fill=\"#f1be8f\" fill-opacity=\"0.9490\" d=\"M61 182h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.5333\" d=\"M62 182h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.1255\" d=\"M53 183h1v1h-1Z\"/><path fill=\"#e3974e\" d=\"M54 183h1v1h-1Z\"/><path fill=\"#fdc894\" d=\"M55 183h1v1h-1ZM55 192h1v1h-1Z\"/><path fill=\"#f8d2af\" d=\"M60 183h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.8941\" d=\"M61 183h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.9961\" d=\"M54 184h1v1h-1Z\"/><path fill=\"#fbdaba\" d=\"M56 184h1v1h-1ZM56 196h1v1h-1Z\"/><path fill=\"#e09249\" d=\"M61 184h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.5216\" d=\"M53 185h1v1h-1Z\"/><path fill=\"#f2b375\" fill-opacity=\"0.9608\" d=\"M54 185h1v1h-1Z\"/><path fill=\"#fcc58d\" d=\"M55 185h1v1h-1Z\"/><path fill=\"#fde5cc\" d=\"M57 185h1v1h-1ZM58 186h1v1h-1Z\"/><path fill=\"#fde4ca\" d=\"M59 185h1v1h-1ZM57 197h1v1h-1Z\"/><path fill=\"#f2c396\" d=\"M60 185h1v1h-1ZM59 194h1v1h-1Z\"/><path fill=\"#e39b56\" fill-opacity=\"0.5843\" d=\"M61 185h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.0706\" d=\"M62 185h1v1h-1Z\"/><path fill=\"#f5b77a\" d=\"M54 186h1v1h-1Z\"/><path fill=\"#fce4ca\" d=\"M57 186h1v1h-1Z\"/><path fill=\"#fbddbf\" d=\"M59 186h1v1h-1ZM56 193h1v1h-1Z\"/><path fill=\"#e8a76a\" d=\"M60 186h1v1h-1ZM59 192h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.3216\" d=\"M61 186h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.5804\" d=\"M53 187h1v1h-1Z\"/><path fill=\"#f0af6f\" d=\"M54 187h1v1h-1ZM54 193h1v1h-1Z\"/><path fill=\"#fcd1a8\" d=\"M55 187h1v1h-1Z\"/><path fill=\"#ecb37d\" d=\"M60 187h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.4784\" d=\"M61 187h1v1h-1Z\"/><path fill=\"#eca764\" d=\"M54 188h1v1h-1Z\"/><path fill=\"#fce2c7\" d=\"M58 188h1v1h-1ZM57 198h1v1h-1Z\"/><path fill=\"#f6cca4\" d=\"M59 188h1v1h-1Z\"/><path fill=\"#e7a668\" fill-opacity=\"0.7608\" d=\"M60 188h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.1412\" d=\"M61 188h1v1h-1Z\"/><path fill=\"#e79e58\" d=\"M54 189h1v1h-1ZM54 200h1v1h-1Z\"/><path fill=\"#f5caa2\" d=\"M59 189h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.8000\" d=\"M60 189h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.1059\" d=\"M53 190h1v1h-1Z\"/><path fill=\"#e2954c\" d=\"M54 190h1v1h-1Z\"/><path fill=\"#fad7b6\" d=\"M59 190h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.9725\" d=\"M60 190h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.9216\" d=\"M54 191h1v1h-1Z\"/><path fill=\"#fbc289\" d=\"M55 191h1v1h-1Z\"/><path fill=\"#fbd8b7\" d=\"M56 191h1v1h-1Z\"/><path fill=\"#fbdcbd\" d=\"M58 191h1v1h-1Z\"/><path fill=\"#e9ab6f\" d=\"M59 191h1v1h-1Z\"/><path fill=\"#e1954d\" fill-opacity=\"0.2392\" d=\"M60 191h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.6431\" d=\"M53 192h1v1h-1Z\"/><path fill=\"#f5b87c\" d=\"M54 192h1v1h-1Z\"/><path fill=\"#fbd6b3\" d=\"M56 192h1v1h-1ZM56 199h1v1h-1Z\"/><path fill=\"#fce3c9\" d=\"M57 192h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.3294\" d=\"M60 192h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.5843\" d=\"M53 193h1v1h-1Z\"/><path fill=\"#fcd1a7\" d=\"M55 193h1v1h-1Z\"/><path fill=\"#fce0c5\" d=\"M58 193h1v1h-1Z\"/><path fill=\"#edb580\" d=\"M59 193h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.5137\" d=\"M60 193h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.4039\" d=\"M53 194h1v1h-1Z\"/><path fill=\"#eba562\" d=\"M54 194h1v1h-1Z\"/><path fill=\"#fce3c8\" d=\"M58 194h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.6118\" d=\"M60 194h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.2196\" d=\"M53 195h1v1h-1Z\"/><path fill=\"#e59b54\" d=\"M54 195h1v1h-1Z\"/><path fill=\"#fbdcbe\" d=\"M56 195h1v1h-1Z\"/><path fill=\"#f9dcbe\" d=\"M58 195h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.8784\" d=\"M59 195h1v1h-1Z\"/><path fill=\"#e1964f\" d=\"M59 196h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.0863\" d=\"M60 196h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.8235\" d=\"M54 197h1v1h-1Z\"/><path fill=\"#f7bc81\" d=\"M55 197h1v1h-1Z\"/><path fill=\"#e7a769\" d=\"M59 197h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.2784\" d=\"M60 197h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.0510\" d=\"M53 198h1v1h-1Z\"/><path fill=\"#e69c56\" fill-opacity=\"0.7294\" d=\"M54 198h1v1h-1Z\"/><path fill=\"#fcd2a9\" d=\"M56 198h1v1h-1Z\"/><path fill=\"#edb884\" d=\"M59 198h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.4745\" d=\"M60 198h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.4588\" d=\"M53 199h1v1h-1Z\"/><path fill=\"#eca866\" d=\"M54 199h1v1h-1Z\"/><path fill=\"#f2c599\" d=\"M59 199h1v1h-1Z\"/><path fill=\"#df9146\" fill-opacity=\"0.6706\" d=\"M60 199h1v1h-1Z\"/><path fill=\"#fcd9b5\" d=\"M56 200h1v1h-1Z\"/><path fill=\"#fee7ce\" d=\"M57 200h1v1h-1Z\"/><path fill=\"#fee5c9\" d=\"M58 200h1v1h-1Z\"/><path fill=\"#f8cb9c\" d=\"M59 200h1v1h-1Z\"/><path fill=\"#e09248\" fill-opacity=\"0.8627\" d=\"M60 200h1v1h-1Z\"/>";
const leftLegAssembly=`<defs><clipPath id="claude-r4-left-thigh-native-calf"><path d="M0 0H140V167H0Z"/></clipPath></defs><g clip-path="url(#claude-r4-left-thigh-native-calf)">${leftLegBeforeCalf}</g>`+leftNativeCalf+leftFoot;
const leftLegSurface=await continuousSkinEdge('complete-left-leg-connected-foot',leftLegAssembly);
const leftLeg=`<defs><clipPath id="claude-r4-left-surface-before-exact-foot"><path d="M0 0H140V201H0Z"/></clipPath></defs><g clip-path="url(#claude-r4-left-surface-before-exact-foot)">${leftLegSurface}</g>`+leftFoot;
const rightNativeCalf="<path fill=\"#df9045\" fill-opacity=\"0.9804\" d=\"M71 170h1v1h-1Z\"/><path fill=\"#fdc58e\" d=\"M72 170h1v1h-1Z\"/><path fill=\"#fdc68f\" d=\"M73 170h1v1h-1ZM72 171h3v1h-3ZM72 172h2v1h-2ZM72 173h1v1h-1ZM78 185h1v1h-1ZM76 195h1v1h-1Z\"/><path fill=\"#fdc790\" d=\"M74 170h1v1h-1ZM75 195h1v1h-1Z\"/><path fill=\"#fbdabb\" d=\"M75 170h2v1h-2ZM76 171h1v1h-1ZM75 172h1v1h-1ZM73 174h2v1h-2ZM73 175h1v1h-1ZM73 176h1v1h-1ZM73 177h1v1h-1ZM73 178h1v1h-1ZM73 179h1v1h-1ZM73 180h1v1h-1ZM73 181h1v1h-1ZM78 183h1v1h-1ZM73 185h1v1h-1ZM77 185h1v1h-1ZM73 186h1v1h-1ZM73 187h1v1h-1ZM73 188h1v1h-1ZM76 188h1v1h-1ZM76 189h1v1h-1ZM76 190h1v1h-1ZM74 191h2v1h-2ZM74 192h2v1h-2ZM74 193h2v1h-2ZM74 196h1v1h-1Z\"/><path fill=\"#fde6ce\" d=\"M77 170h1v1h-1ZM74 184h1v1h-1Z\"/><path fill=\"#fde6cd\" d=\"M78 170h1v1h-1ZM78 172h1v1h-1ZM76 186h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.9843\" d=\"M79 170h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.0157\" d=\"M70 171h1v1h-1Z\"/><path fill=\"#e09147\" d=\"M71 171h1v1h-1ZM71 185h1v1h-1Z\"/><path fill=\"#fccc9b\" d=\"M75 171h1v1h-1Z\"/><path fill=\"#fbdbbc\" d=\"M77 171h1v1h-1ZM76 172h1v1h-1ZM78 182h1v1h-1Z\"/><path fill=\"#fce4ca\" d=\"M78 171h1v1h-1ZM78 175h1v1h-1ZM76 187h1v1h-1ZM75 188h1v1h-1Z\"/><path fill=\"#e7a667\" fill-opacity=\"0.9608\" d=\"M79 171h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.2863\" d=\"M80 171h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.0706\" d=\"M70 172h1v1h-1Z\"/><path fill=\"#e1944a\" d=\"M71 172h1v1h-1Z\"/><path fill=\"#fdc893\" d=\"M74 172h1v1h-1ZM73 173h1v1h-1ZM78 184h1v1h-1Z\"/><path fill=\"#fce1c6\" d=\"M77 172h1v1h-1ZM78 178h1v1h-1ZM74 179h1v1h-1Z\"/><path fill=\"#f8d3b0\" d=\"M79 172h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.9020\" d=\"M80 172h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.1255\" d=\"M70 173h1v1h-1Z\"/><path fill=\"#e3974f\" d=\"M71 173h1v1h-1ZM77 196h1v1h-1Z\"/><path fill=\"#fbd6b1\" d=\"M74 173h1v1h-1Z\"/><path fill=\"#fbdbbd\" d=\"M75 173h1v1h-1ZM77 184h1v1h-1ZM74 186h1v1h-1Z\"/><path fill=\"#fde4ca\" d=\"M76 173h1v1h-1ZM74 182h1v1h-1Z\"/><path fill=\"#fde7cf\" d=\"M77 173h1v1h-1ZM76 174h2v1h-2ZM75 175h3v1h-3ZM75 176h3v1h-3ZM75 177h3v1h-3ZM75 178h3v1h-3ZM75 179h3v1h-3ZM75 180h3v1h-3ZM75 181h3v1h-3ZM75 182h2v1h-2ZM75 183h2v1h-2ZM75 184h2v1h-2ZM75 185h2v1h-2ZM75 186h1v1h-1Z\"/><path fill=\"#fde5cc\" d=\"M78 173h1v1h-1ZM74 183h1v1h-1Z\"/><path fill=\"#f7cfaa\" d=\"M79 173h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.8549\" d=\"M80 173h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.1882\" d=\"M70 174h1v1h-1Z\"/><path fill=\"#e59a53\" d=\"M71 174h1v1h-1ZM71 187h1v1h-1Z\"/><path fill=\"#fdca97\" d=\"M72 174h1v1h-1ZM72 187h1v1h-1Z\"/><path fill=\"#fbddbf\" d=\"M75 174h1v1h-1Z\"/><path fill=\"#fde4cb\" d=\"M78 174h1v1h-1Z\"/><path fill=\"#f6cca4\" d=\"M79 174h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.8039\" d=\"M80 174h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.2510\" d=\"M70 175h1v1h-1Z\"/><path fill=\"#e79e58\" d=\"M71 175h1v1h-1ZM80 182h1v1h-1Z\"/><path fill=\"#fccb9a\" d=\"M72 175h1v1h-1Z\"/><path fill=\"#fcddc0\" d=\"M74 175h1v1h-1ZM74 188h1v1h-1Z\"/><path fill=\"#f5c99f\" d=\"M79 175h1v1h-1Z\"/><path fill=\"#e1944a\" fill-opacity=\"0.7647\" d=\"M80 175h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.0314\" d=\"M81 175h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.3216\" d=\"M70 176h1v1h-1Z\"/><path fill=\"#e9a15d\" d=\"M71 176h1v1h-1Z\"/><path fill=\"#fccc9d\" d=\"M72 176h1v1h-1ZM75 194h1v1h-1Z\"/><path fill=\"#fcdec1\" d=\"M74 176h1v1h-1ZM78 181h1v1h-1Z\"/><path fill=\"#fce3c9\" d=\"M78 176h1v1h-1ZM74 181h1v1h-1Z\"/><path fill=\"#fcd4ad\" d=\"M79 176h1v1h-1Z\"/><path fill=\"#f4b578\" d=\"M80 176h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.6863\" d=\"M81 176h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.3922\" d=\"M70 177h1v1h-1Z\"/><path fill=\"#eba562\" d=\"M71 177h1v1h-1Z\"/><path fill=\"#fccea0\" d=\"M72 177h1v1h-1Z\"/><path fill=\"#fcdfc3\" d=\"M74 177h1v1h-1ZM78 180h1v1h-1ZM77 182h1v1h-1ZM74 190h1v1h-1Z\"/><path fill=\"#fce2c7\" d=\"M78 177h1v1h-1ZM74 180h1v1h-1Z\"/><path fill=\"#fcd2aa\" d=\"M79 177h1v1h-1ZM72 180h1v1h-1Z\"/><path fill=\"#f2b273\" d=\"M80 177h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.6235\" d=\"M81 177h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.4667\" d=\"M70 178h1v1h-1Z\"/><path fill=\"#eda967\" d=\"M71 178h1v1h-1Z\"/><path fill=\"#fccfa3\" d=\"M72 178h1v1h-1Z\"/><path fill=\"#fce0c4\" d=\"M74 178h1v1h-1Z\"/><path fill=\"#fcd1a7\" d=\"M79 178h1v1h-1ZM72 179h1v1h-1Z\"/><path fill=\"#f0ae6e\" d=\"M80 178h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.5529\" d=\"M81 178h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.5412\" d=\"M70 179h1v1h-1Z\"/><path fill=\"#efad6d\" d=\"M71 179h1v1h-1Z\"/><path fill=\"#fce0c5\" d=\"M78 179h1v1h-1Z\"/><path fill=\"#fcd0a4\" d=\"M79 179h1v1h-1Z\"/><path fill=\"#edaa69\" d=\"M80 179h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.4824\" d=\"M81 179h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.6196\" d=\"M70 180h1v1h-1Z\"/><path fill=\"#f2b173\" d=\"M71 180h1v1h-1Z\"/><path fill=\"#fccea1\" d=\"M79 180h1v1h-1ZM73 189h1v1h-1ZM74 195h1v1h-1Z\"/><path fill=\"#eba663\" d=\"M80 180h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.4078\" d=\"M81 180h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.6980\" d=\"M70 181h1v1h-1Z\"/><path fill=\"#f4b679\" d=\"M71 181h1v1h-1Z\"/><path fill=\"#fcd4ae\" d=\"M72 181h1v1h-1Z\"/><path fill=\"#fccd9d\" d=\"M79 181h1v1h-1Z\"/><path fill=\"#e9a25d\" d=\"M80 181h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.3333\" d=\"M81 181h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.4314\" d=\"M70 182h1v1h-1Z\"/><path fill=\"#efad6d\" fill-opacity=\"0.9216\" d=\"M71 182h1v1h-1Z\"/><path fill=\"#facea4\" d=\"M72 182h1v1h-1Z\"/><path fill=\"#fbd9b9\" d=\"M73 182h1v1h-1Z\"/><path fill=\"#fdcb9a\" d=\"M79 182h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.2549\" d=\"M81 182h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.8588\" d=\"M71 183h1v1h-1Z\"/><path fill=\"#f9be84\" d=\"M72 183h1v1h-1Z\"/><path fill=\"#fbd7b5\" d=\"M73 183h1v1h-1Z\"/><path fill=\"#fbdcbe\" d=\"M77 183h1v1h-1Z\"/><path fill=\"#fdc996\" d=\"M79 183h1v1h-1Z\"/><path fill=\"#e49952\" d=\"M80 183h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.1725\" d=\"M81 183h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.9412\" d=\"M71 184h1v1h-1Z\"/><path fill=\"#fbc38a\" d=\"M72 184h1v1h-1Z\"/><path fill=\"#fbd9b8\" d=\"M73 184h1v1h-1Z\"/><path fill=\"#e2954b\" d=\"M79 184h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.0941\" d=\"M80 184h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.0078\" d=\"M81 184h1v1h-1ZM80 185h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.0275\" d=\"M70 185h1v1h-1Z\"/><path fill=\"#fdc690\" d=\"M72 185h1v1h-1ZM77 191h1v1h-1Z\"/><path fill=\"#fbdcbf\" d=\"M74 185h1v1h-1ZM74 187h1v1h-1Z\"/><path fill=\"#df9045\" d=\"M79 185h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.1098\" d=\"M70 186h1v1h-1Z\"/><path fill=\"#e2964d\" d=\"M71 186h1v1h-1Z\"/><path fill=\"#fdc894\" d=\"M72 186h1v1h-1Z\"/><path fill=\"#fbd8b7\" d=\"M77 186h1v1h-1Z\"/><path fill=\"#fac189\" d=\"M78 186h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.9216\" d=\"M79 186h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.1961\" d=\"M70 187h1v1h-1Z\"/><path fill=\"#fde7ce\" d=\"M75 187h1v1h-1Z\"/><path fill=\"#fbd7b3\" d=\"M77 187h1v1h-1Z\"/><path fill=\"#f8bd83\" d=\"M78 187h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.8353\" d=\"M79 187h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.2784\" d=\"M70 188h1v1h-1Z\"/><path fill=\"#e79f59\" d=\"M71 188h1v1h-1ZM77 194h1v1h-1Z\"/><path fill=\"#fccb9b\" d=\"M72 188h1v1h-1Z\"/><path fill=\"#fcd5b0\" d=\"M77 188h1v1h-1Z\"/><path fill=\"#f5b87c\" d=\"M78 188h1v1h-1ZM72 194h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.7529\" d=\"M79 188h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.3569\" d=\"M71 189h1v1h-1Z\"/><path fill=\"#eaa35f\" d=\"M72 189h1v1h-1Z\"/><path fill=\"#fcdec2\" d=\"M74 189h1v1h-1Z\"/><path fill=\"#fce3c8\" d=\"M75 189h1v1h-1Z\"/><path fill=\"#fcd3ac\" d=\"M77 189h1v1h-1ZM73 193h1v1h-1Z\"/><path fill=\"#f3b476\" d=\"M78 189h1v1h-1ZM72 193h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.6706\" d=\"M79 189h1v1h-1ZM71 193h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.4353\" d=\"M71 190h1v1h-1Z\"/><path fill=\"#eca765\" d=\"M72 190h1v1h-1Z\"/><path fill=\"#fccfa2\" d=\"M73 190h1v1h-1Z\"/><path fill=\"#fce1c7\" d=\"M75 190h1v1h-1Z\"/><path fill=\"#fcd2a9\" d=\"M77 190h1v1h-1ZM73 192h1v1h-1Z\"/><path fill=\"#f1b070\" d=\"M78 190h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.5882\" d=\"M79 190h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.5176\" d=\"M71 191h1v1h-1Z\"/><path fill=\"#eeac6b\" d=\"M72 191h1v1h-1Z\"/><path fill=\"#fcd0a5\" d=\"M73 191h1v1h-1ZM76 191h1v1h-1ZM75 196h1v1h-1Z\"/><path fill=\"#eeab6a\" d=\"M78 191h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.5098\" d=\"M79 191h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.5922\" d=\"M71 192h1v1h-1Z\"/><path fill=\"#f1b071\" d=\"M72 192h1v1h-1Z\"/><path fill=\"#fccea2\" d=\"M76 192h1v1h-1Z\"/><path fill=\"#eca764\" d=\"M77 192h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.4275\" d=\"M78 192h1v1h-1Z\"/><path fill=\"#fccd9e\" d=\"M76 193h1v1h-1Z\"/><path fill=\"#e9a35f\" d=\"M77 193h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.3490\" d=\"M78 193h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.7412\" d=\"M71 194h1v1h-1Z\"/><path fill=\"#fcd5af\" d=\"M73 194h1v1h-1Z\"/><path fill=\"#fbdaba\" d=\"M74 194h1v1h-1Z\"/><path fill=\"#fdc791\" d=\"M76 194h1v1h-1ZM76 196h1v1h-1ZM76 197h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.2745\" d=\"M78 194h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.8118\" d=\"M71 195h1v1h-1Z\"/><path fill=\"#f7bc81\" d=\"M72 195h1v1h-1Z\"/><path fill=\"#fbd6b3\" d=\"M73 195h1v1h-1Z\"/><path fill=\"#e59b54\" d=\"M77 195h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.2039\" d=\"M78 195h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.8824\" d=\"M71 196h1v1h-1Z\"/><path fill=\"#f9bf86\" d=\"M72 196h1v1h-1Z\"/><path fill=\"#fbd8b6\" d=\"M73 196h1v1h-1Z\"/><path fill=\"#df9045\" fill-opacity=\"0.1333\" d=\"M78 196h1v1h-1Z\"/><path fill=\"#e09248\" fill-opacity=\"0.9451\" d=\"M71 197h1v1h-1Z\"/><path fill=\"#fad0a4\" d=\"M72 197h1v1h-1Z\"/><path fill=\"#fde5ca\" d=\"M73 197h2v1h-2Z\"/><path fill=\"#fcd7b2\" d=\"M75 197h1v1h-1Z\"/><path fill=\"#e1954b\" d=\"M77 197h1v1h-1Z\"/><path fill=\"#df9146\" fill-opacity=\"0.0706\" d=\"M78 197h1v1h-1Z\"/>";
const rightLegAssembly=`<defs><clipPath id="claude-r4-right-thigh-native-calf"><path d="M0 0H140V170H0Z"/></clipPath></defs><g clip-path="url(#claude-r4-right-thigh-native-calf)">${rightLegBeforeCalf}</g>`+rightNativeCalf+rightFoot;
const rightLegSurface=await continuousSkinEdge('complete-right-leg-connected-foot',rightLegAssembly);
const rightLeg=`<defs><clipPath id="claude-r4-right-surface-before-exact-foot"><path d="M0 0H140V198H0Z"/></clipPath></defs><g clip-path="url(#claude-r4-right-surface-before-exact-foot)">${rightLegSurface}</g>`+rightFoot;
const bareLegs=g('continuous-source-volume-legs',leftLeg+rightLeg);

const underwearDrawing=p('M60.2 97Q64.1 100 69.7 100Q75 99.8 79.6 97.4L78.6 112Q77.8 121.8 80.6 130L79.5 140.3Q73.3 141.1 69.7 144Q65.2 140.2 58.9 140.6L58.8 131Q61.4 122.1 60.8 113.1Z','#e6d9cb','#ad9382',.55)+
  p('M63.4 102Q69.9 104.3 75.7 102L74.5 115.3Q73.7 123.4 76.1 129.4Q68.9 127.8 62.8 130.1Q66.6 120 63.8 111.6Z','#f6ece1')+
  l('M60.5 131.8Q69.3 129.1 78 131.4M62.3 135.6Q66.1 135.9 69.8 139Q73.2 136.1 76.7 135.1','#bda899',.6);
const underwear=`<g transform="translate(69.5 0) scale(1.1 1) translate(-69.5 0)">${underwearDrawing}</g>`;
const body=g('body-bare-legs',bareLegs)+g('body-trunk',torso)+g('body-upper-arms',leftArm+rightArm)+g('body-neutral-leotard',underwear)+g('body-hands',leftHand+rightHand)+g('body-head',head);

const hairBackMain=g('back-hair-silhouette',
 p('M50.6 67Q46.6 56.3 52.5 48.6Q59.8 41.3 69.1 42.9Q84.2 41.2 90.6 53.6Q95.2 65.6 90.8 81.9Q89.2 93 95.6 109.2Q103 126.7 100.3 141.1Q98.6 155.1 87.4 161Q93.1 153.5 93.5 146.6Q91.2 156.1 81.9 163Q86.9 151.1 83.5 139.8L79.4 127.7L61.4 126.5Q55.7 139.5 54.5 153.8L51.3 148Q46.8 156.1 41 154.2Q48.3 146.4 45.5 138Q39 147.2 37.5 144.4Q44 134.9 42.3 124.3Q39.2 111.2 44.9 99.4Q49 88.1 50.6 67Z',c.copper,c.ink,.9)+
 q('M52.2 67Q49.9 77.2 51.5 86.2Q53.5 99.8 48.6 111.6Q44.2 124 48.8 135.8Q50.9 143.4 45.9 150.1Q54.8 144 51.6 129.9Q49.9 121.7 54 110.4Q57.9 98.7 55 82.5Z',c.orange)+
 q('M55.8 80Q58.9 96 56 109.9Q52.8 124.7 54.5 139.3L60.4 126.8L62.2 85.7Z','#8d4f31')+
 q('M86.4 68Q90.5 74.6 87.2 87Q86.4 98.6 92.4 113.7Q99.4 129.9 95.4 144.2Q93.9 151.8 90.6 155Q92.9 145 88.9 132.6Q82.8 114.7 83.5 101.6Z',c.orange)+
 q('M82.7 78.8Q79.7 93.6 83.7 110.2Q89.9 132.5 86.9 149.9Q92 138.3 87.5 119.3Q83.8 105.4 85.5 89.7Z','#8f5032')+
 q('M48.3 103.7Q44.1 114.4 45.9 122.7L47.4 127.7L46.9 118.4Q47.2 112.2 50.6 104.4Z','#a76037')+
 q('M51.8 77Q50.6 82.5 52.1 89L53.5 92.6L53 85.5L53.7 79Z',c.gold)+
 q('M52 96Q50.9 105.1 48.5 109.9L47.3 115.1L49.7 112Q53.2 104.6 53.5 98Z',c.gold)+
 q('M47.8 124.9L48.1 130.3Q50.2 135.8 48.3 141.9L50.6 139.6Q51 132.1 49 128.5Z',c.gold)+
 q('M88 81.7Q87 88.9 88.8 95.9L90.1 98L89.6 90.9L89.9 84.4Z',c.gold)+
 q('M91.4 107.6L93.8 114.3Q97.8 123.6 97 131.9L98.1 128Q98.2 117.9 94.1 111Z',c.gold)+
 q('M94.3 141.1L93.8 146.7L91.9 151.7L94.1 149.2L95.9 143.7Z',c.gold)+
 v('M51.7 81.3L52 85.1M50.8 101.9L49.5 106.1M49 132.7L49.5 136.4M88.8 88.4L89.1 91.8M94.3 114.8L95.7 118.9M94.8 142.9L94.4 145.4',c.shine,.8)+
 v('M46 110L44.6 116.4M55.8 111.8L54.8 120M86.2 115.6L88.8 126.3M92.1 134.3L92.5 141.6',c.ink,.75));
const hairBack=hairBackMain+g('separate-looping-locks',
 p('M47.2 98.4C45.2 112 38.3 118 32.5 122.5C27.5 128.1 29.8 136.3 35.5 137.2C39.8 138 42.1 135.4 42.2 132Q40.5 136.4 36.7 135.5C31.7 134.4 31.1 128.8 35.1 125.6C42.7 119.8 47.8 110.6 48.3 103.1Z',c.orange,c.ink,.55)+
 p('M43.8 122.2Q45.8 133.1 39.3 142.8C33.8 152.8 35.2 160.1 41 160.5Q47.2 160.9 50.5 155.7Q45.1 160 41.4 158.8C36.4 157.3 37.4 151.9 41.7 145.5Q48.2 134.4 46.3 125.6Z',c.copper,c.ink,.5)+
 p('M90.7 84.4Q94.8 99.7 103.2 108.2C108.8 115 108.5 123.2 103.1 125.5Q98.7 126.9 96.9 123.9Q100.7 126 103.9 122.1C107.4 117.5 103.1 111.7 99.9 108.9Q91.9 101 89.4 89.9Z',c.orange,c.ink,.5)+
 p('M98.3 118.5C106.8 128.7 111.1 141.9 105.1 149.7Q101 154.9 94.4 152.8Q102 153.2 104.1 147.7C109.5 138.7 102.8 128.9 98 123.1Z',c.copper,c.ink,.55)+
 p('M96.5 136.9Q102 150.8 96.3 160.8Q93.5 166.7 86.8 164.9Q93.4 164.5 94.6 158.3Q98.5 149.3 94.6 141.2Z',c.orange,c.ink,.55)+
 v('M34.3 125.2Q30.9 128.9 32.5 132.6M39.7 145.4Q36.2 151.8 37.9 155.2M102.1 110.3Q106.7 115 105.1 119.5M105 132.7Q109.2 141.5 104.9 146.7M95.5 152.4L94.8 157',c.gold,.75));

const bootsDrawing=g('cream-lace-up-boots',
 p('M56.8 190.3Q60.7 189.5 64.6 191.2L63.5 200.6Q63.4 203.8 66.6 206.7L66.4 210.5Q62.3 212.4 56.8 211.4L54.2 210.3L53.9 207.5L55.7 201.4Z',c.fold,c.brown,.9)+
 p('M69.1 189.5Q72.6 189 76.8 190.5L75.6 199.6Q76.1 202.4 79.3 204.6L79.1 207.8Q75.2 209.9 69.1 208.4L67.8 206.7L68.2 203.7Z',c.fold,c.brown,.9)+
 q('M56.5 191.7Q59.9 193 64.2 192L63.8 194Q60.1 194.4 56.2 193.5Z',c.shade)+
 q('M69 190.8Q73 191.9 76.3 191.1L76 193Q72.5 193.6 68.8 192.6Z',c.shade)+
 q('M57.7 193.8L61.3 194L60.6 201.2Q60.8 204.9 63.3 206.7Q59.6 208.3 56.1 207.2L56.3 203.8Z',c.white)+
 q('M70.2 193.1L73.6 193.4L72.9 200Q73.5 203.1 76.1 204.6L70.2 205.2L69.8 202.7Z',c.white)+
 q('M62.4 194L63.6 194L62.8 202L65.1 205.8L64.4 207.9L62.8 206.4Q60.7 202.9 61.7 199.6Z',c.shade)+
 q('M74.5 193.4L75.8 193.7L74.9 200.1L77.6 203.4L77.7 205.7L75.9 204.9Q73.8 202.5 73.7 199.8Z',c.shade)+
 v('M57.4 195.4L60.8 197.6M57.2 198.1L60.9 195.5M57 198.8L60.6 201M56.8 201.6L60.5 198.9M70.2 194.3L73.5 196.2M69.9 196.5L73.3 194.2M69.8 197.3L73.2 199.3M69.5 199.7L73.1 197.2',c.brown,.8)+
 q('M55.2 207.9Q59.8 209.7 65.7 208.2L65.5 210.2Q60.9 212 55.3 209.9Z',c.shade)+
 q('M68.7 205.8Q73.4 207.5 78.7 205.8L78.6 207.4Q74.5 209.1 69.1 207.4Z',c.shade)+
 q('M55.1 209.8L56.9 210.2L57.1 212L55.2 211.6ZM69 207.2L70.6 207.5L70.8 210L69 209.3Z',c.brown)+
 v('M57.4 205.9L60.3 206.2M71 204.1L73.2 204.5M55.7 210.4L63.4 210.8M70.2 207.8L76.8 207.7',c.cream,.75));
const boots=`<defs><clipPath id="claude-boot-front-half"><path d="M0 0H67V226H0Z"/></clipPath><clipPath id="claude-boot-rear-half"><path d="M67 0H140V226H67Z"/></clipPath></defs><g transform="translate(-1 0)"><g clip-path="url(#claude-boot-front-half)">${bootsDrawing}</g></g><g transform="translate(1 -2)"><g clip-path="url(#claude-boot-rear-half)">${bootsDrawing}</g></g>`;
const legs=`<defs><clipPath id="claude-dressed-shin"><path d="M0 0H140V192H0Z"/></clipPath></defs>`+g('dress-legs',`<g clip-path="url(#claude-dressed-shin)">${bareLegs}</g>`)+boots;

const skirt=g('bell-skirt-volume',
 q('M60.8 123Q69 124.7 78 122.9Q82.1 134.4 86.4 144Q90.5 153.9 94.5 166.8Q99.8 182.1 108.6 195.9Q106.2 199.5 101.5 199.1Q96.5 200.6 92.4 197.8Q86.9 197.8 81.7 195.6Q76.6 196.9 71.8 195.5Q66.5 198 61.8 196Q55.3 198.7 49.8 198Q44 201.2 38.4 197.7Q44.9 182.7 48.5 168Q53 143.5 60.8 123Z',c.fold,c.brown,.85)+
 q('M62.6 127.1Q59.2 137.5 57.9 151.6Q57.1 169.6 51 193.7Q55.8 196.6 61 194.8Q65.4 180.6 64 164.6Q62.9 146 66.6 128.2Z',c.cream)+
 q('M67.8 127.2Q65.3 143.2 67.4 158.6Q68.7 172.3 66.2 183.1L65.2 195.6L72.7 194.6Q74.8 185.8 73.5 174.5Q70.1 151.7 73.3 128Z',c.cream)+
 q('M74.8 128.6Q76.1 147.3 80.3 165.9Q84.2 180.5 82.4 194.5Q88.2 197.1 93.4 195.8Q88 181.7 86.2 167.6Q82.6 143.7 77.8 130Z',c.cream)+
 q('M60.7 128.9Q56.5 145.3 54.5 161.9Q52.5 181.1 47.1 194.3L50.8 195.1Q57.1 178.7 58.7 162.2Q57.5 146.4 62.1 130.5Z',c.shade)+
 q('M65.1 133L63.8 147.5L64.1 155.8L65.6 160.6L65.1 148.4L67 135Z','#d1b5a0')+
 q('M65.3 167.2Q67.1 176.9 64 190.8L65 195.1L66.6 191.3Q69.3 177.4 66.3 169.2Z',c.fold)+
 q('M74.2 144.2L74 157.8Q75.9 169 77.9 176L79.3 178.3L77.9 168.1L76.2 153.5Z','#cdb29c')+
 q('M79.4 182.2L79.4 193.7L82.2 194.6L81.5 187.9Z',c.shade)+
 p('M61.5 132.7Q58.8 141.8 58.8 151L60.4 156.5Q59.7 146.8 62 139.7L64 135.5Z',c.white)+
 p('M61 159.4Q63 168.9 59.4 179.8L57.1 186.8L60.2 184.4Q64.9 172.4 63.1 163.3Z',c.white)+
 p('M56 184Q55.6 189.5 53.9 193.6L58.2 194.5Q60.2 190.4 59.9 186.8L57.7 190.6Z',c.white)+
 p('M69.6 132.8Q67.3 141.3 69.2 150.1L71 154.3L70.8 146.5L71.8 137.8Z',c.white)+
 p('M70.9 163Q71.7 169.2 73.7 174.8Q75.8 181.9 73.4 189.7L76.2 187.2Q78 179.6 74.4 171.3Z',c.white)+
 p('M69.3 186.6L68.5 192.9L71.3 194.3L73.1 191L71.2 191.6L71 188.3Z',c.white)+
 p('M78.5 142.2Q80.3 149.8 82.3 155.4L85.9 162.2L84.8 155.7Q81.5 149.6 81 144.9Z',c.white)+
 p('M84.8 171.4L86.8 181.7L89.5 188.3L91.7 192.1L91 186.4L87.8 178Z',c.white)+
 v('M61.6 131.9L60.7 136.7M63.8 151.3L63.9 157.7M76.8 162.4L78.1 168.4M58.5 185.3L57.5 191.8',c.fold,.8));
const skirtPanels=g('black-orange-overdress',
 q('M60.3 124.8Q53.4 143.6 49.4 164.5Q44.7 184.8 39.4 195.8Q43.3 199.7 49.5 197.9Q56.8 182.7 58.9 164.1Q59.4 146.7 65.1 128.3Z',c.dark,c.ink,.85)+
 q('M77 124Q82.5 136.8 88.7 155.6Q95.3 179.4 107.2 195Q102.8 199.1 97 197Q88 182.1 83.6 162.1Q79.8 144.6 73.8 127.9Z',c.black,c.ink,.85)+
 q('M56.6 145.4L53.9 160.1Q52.6 174.1 47.3 187.2L45.1 193.8L48.1 195.5Q55.4 181.4 56.4 167.9Z','#594139')+
 q('M88.5 161Q91.2 177.3 100.6 193.7L103.6 194.9L99.1 186.4L93.2 173.2Z','#59423c')+
 q('M61.7 127.7Q58.8 140.2 55.8 151.4Q52.4 165.6 47.7 174.9Q54.4 175.9 59.8 169.2Q61.2 158.4 61.3 148.3L66.7 128.8Z',c.cream,c.brown,.75)+
 q('M77 128.1Q83.1 133.2 87.9 135.2L89.2 137Q87.3 146.2 93.3 157.3L101.3 173.9Q92.4 174.2 84.9 166.3Q80.8 158.3 79.6 147.2L73.7 128.2Z',c.cream,c.brown,.75)+
 q('M86.7 137.6Q86.2 143.1 89.5 150.1L92.1 154.1L90.5 147.2L88.5 138.8Z',c.shade)+
 q('M80.1 134L81.7 143.5L84.7 150.6L83.8 140.9Z',c.white)+
 q('M56.5 151.5L52.1 164.7L50.4 170.6Q54 170.4 56 166.9L57.4 157Z',c.white)+
 q('M70.3 127.8L75.6 129.2Q76 142.5 75.9 149.7Q76.6 165.7 79.7 178.7L74.8 186.1L67.7 180.9Q70.2 162.8 69.1 147.8Z',c.copper,c.brown,.8)+
 q('M70.9 131.2L72.8 131.8L72.4 145.8L70.8 152.7L70.3 145Z',c.orange)+
 q('M73.3 154.8Q74.1 167.1 75.9 175.9L74.8 181.3L71.6 178.6L72.6 167.3Z',c.orange)+
 q('M74.8 132.6L74.2 149.6L73.9 156.4L75.4 162.3L75.7 148.5Z','#a75b34')+
 v('M60.5 130.8Q56.9 145.7 54.2 155.3M51.7 178.6L45.8 193.3M43.8 195.3L47.9 196.6M83.6 143.8L87.4 153.9M93 181.4L99.9 193.8L104.1 194.8M69.6 179.8L74.7 183.5L78 178.8',c.gold,.85)+
 v('M57.1 146.9L56 151.1M87 143.7L88 147.5M71.2 173.9L71 177.1',c.shine,.65));
const hem=g('ruffled-ivory-hem',
 q('M38.8 195.7Q43.5 198.2 49.6 196.5Q55 196.9 61.1 194.1Q66.1 195.9 71.4 193.4Q76.3 195.2 81.2 193.9Q86.8 196.4 92.4 195.7Q98.7 198.4 106.8 194.7L108.4 198.1Q104.2 200.5 99.7 199Q94.7 200.7 91 198.3Q86 199.1 81.1 196.4Q76.1 197.3 71.5 196Q66.4 198.1 61 196.8Q54.9 199.7 49.5 199.2Q43.3 201.5 37.9 198.4Z',c.cream,c.brown,.75)+
 q('M39.5 197L41.5 197.7L41 199L39 198.4ZM45.4 198L47.2 197.7L47 199.6L45 199.9ZM53 197.5L55 197L54.7 199L53 199.6ZM60.5 195.5L62.2 195.8L62.6 197.2L60.8 197ZM68.3 195.5L69.6 194.9L70 196.7L68.4 197.1ZM77 195.2L79 195.1L79.6 196.8L77.5 196.9ZM85 196L86.5 196.4L87.1 198L85.1 197.8ZM93.8 197.4L95.5 197.7L96.6 199.3L94.6 199ZM102.4 197.9L104.4 197.3L105.8 198.9L103.4 199.4Z',c.shade)+
 v('M42.8 197.5L42.4 199.4M50.4 197.6L50 198.9M57.5 196.8L57.4 198.1M64.3 196L64.7 197M73.8 195L74.1 196.5M88.7 196.8L89.6 197.9M98 198L99.1 199.2',c.white,.85));
function sun(x,y,r=3){return `<g transform="translate(${x} ${y})">`+Array.from({length:8},(_,i)=>`<g transform="rotate(${i*45})">${q(`M0 -${r+1}C1.5 -${r*.68} 1.05 -1.2 .5 -.5L-.5 -.5C-1.05 -1.2 -1.5 -${r*.68} 0 -${r+1}Z`,c.copper,'#633b2a',.75)}${q(`M0 -${r+.45}L.45 -${r*.59}L-.15 -.85L-.5 -${r*.65}Z`,c.gold)}</g>`).join('')+q('M-1.7 -.4Q-1.5 -1.9 .1 -1.8Q1.9 -1.5 1.7 .3Q1.4 1.9 -.2 1.7Q-1.9 1.2 -1.7 -.4Z',c.gold,c.brown,.7)+q('M-.8 -1L.6 -1.1L1 .1L-.4 1L-1 .2Z',c.shine)+q('M-.5 -1h1v.8h-1Z',c.white)+'</g>';}
// Long pointed petals remain separated by dark radial notches at native size.
// The normal-reference flower has an oval copper centre, not a white star.
function normalFlower(x,y,r=5.3){return `<g transform="translate(${x} ${y}) rotate(5)">`+
 Array.from({length:8},(_,i)=>{const reach=r+(i%2===0?.6:0),width=r*.24;return `<g transform="rotate(${i*45})">`+q(`M-.7 -1.2L-${width} -${reach*.6}L0 -${reach}L${width} -${reach*.6}L.7 -1.2Z`,i%2?c.orange:c.gold,c.ink,.8)+q(`M0 -${reach-1}L.5 -2.5L0 -1.9L-.5 -${reach*.6}Z`,i%3===0?c.shine:c.copper)+'</g>';}).join('')+
 q('M-1.8 -.9Q-1.2 -2.3 .25 -1.95Q2.1 -.9 1.55 1.05Q.75 2.35 -.9 1.8Q-2.1 .75 -1.8 -.9Z',c.brown,c.ink,.7)+
 q('M-.8 -1.35L.25 -1.5L.9 -.35L.25 .9L-.65 1.1L-1.1 .15Z',c.copper)+q('M-.65 -.8L.05 -1.1L.4 -.25L-.15 .4L-.7 .25Z',c.gold)+'</g>';}
function bookSun(x,y){return `<g transform="translate(${x} ${y}) rotate(-17)">`+
 Array.from({length:8},(_,i)=>`<g transform="rotate(${i*45})">${q('M-.45 -1.2L-.7 -2.6L-.3 -3.8L.4 -2.7L.5 -1.25Z',i%3===0?c.gold:c.orange)}</g>`).join('')+
 q('M-.55 -.2L0 -.6L.6 -.15L.2 .6L-.5 .45Z',c.orange)+'</g>';}
function skirtBow(x,y){return `<g transform="translate(${x} ${y})">`+q('M-1 0L-5-2L-6 2L-3 4L-1 2L-2 10L.5 8L2 11L1 2L5 4L7 1L4-2L1 0Z',c.black,c.ink,.75)+q('M-4.5 -.6L-1.4 .6L-3 1.9ZM2 .5L4.7 -.5L4 2Z',c.brown)+v('M-1.5 3L-1 6M1.5 3L2 7',c.gold,.65)+'</g>';}
const embroidered=skirtBow(54.3,166.1)+skirtBow(92.6,165.7)+sun(54,164.7,2.5)+sun(92.4,164.3,2.5)+
 v('M51.3 191.4Q54.7 185.9 55.1 180.1M54.2 186.8L51.7 185.2M55 183.4L57.1 181.3M85.3 192.5Q85.7 186.4 83.6 181.7M85 187.8L87.3 185.7M84.6 184.6L82.5 183.2',c.copper,.7)+
 q('M52 183L53.3 183.5L53.8 184.8L52.6 184.4ZM55.8 179L56.8 179.2L56.8 180.7L55.9 180.5ZM85.8 184L87.1 183.4L86.5 185L85.8 185.4Z',c.gold);
const skirtRuffleTiers=g('layered-lower-ruffles',
 p('M50.4 183.6Q56.1 186 61.7 182.7Q66 184.8 70.3 181.9L72.7 185Q69.8 188.2 66.3 186.8Q62.5 189.1 58.5 187.3Q54.1 189.9 49.1 187.7Z',c.cream,c.shade,.65)+
 p('M72.7 181.8Q77.1 184.5 82.1 183.5Q86.5 186.5 91.7 185.2L94 189Q89.1 191 85.6 188.7Q81.8 189.7 78 187.7Q74.8 188.3 72.5 185.8Z',c.cream,c.shade,.65)+
 v('M52.2 185.4L52 187.7M56.2 186L56.6 187.9M60.5 184.8L60.4 187M65.4 185.8L66 187.4M69.4 184.6L69.8 186M75.3 184.5L75.6 186.9M80.3 185.1L81.2 187.7M85.1 186.7L86.5 188.8M90.2 187.2L91.5 189',c.white,.85));
const pinchFolds=g('pinched-side-skirt-depth',
 q('M89.1 138.4Q88.1 142.4 91 148.1L97.8 160.4L100.3 170.6L97.8 168.7L94.8 160.3L90 151.7Q86.1 143.1 87.9 138.7Z',c.fold)+
 q('M89.2 139.5Q89.3 144.5 92.3 149.4L96.7 157.8L94.4 155.3L91.1 150.1Q87.6 144.2 88.4 141Z',c.white)+
 q('M96.2 162.3L99.3 168.8L100.3 171.5L97.1 171.6L92.6 169.8L96.6 170.2L98.1 169.6Z',c.shade)+
 v('M89 138.7L90.8 140.7M92.7 153.4L94.2 157M96 170.2L98.6 171.2',c.cream,.75));
const bottom=skirt+skirtRuffleTiers+skirtPanels+pinchFolds+g('embroidery',embroidered)+hem;

const blouse=g('blouse-and-corset',
 p('M65 85.7Q69.6 87.7 74 85.7L74.2 91.8L78 95.2L74.8 99L64 99L61 95.3L65 92Z',k.mid,k.ink,.75)+
 p('M65 86.6Q69.6 89.3 73.6 86.8L73.7 89.3Q69.9 91.5 65 89Z',k.shade)+
 q('M63.8 91.9Q69.7 94.2 75 91.5Q79 94.2 80.4 98.3L78 111.9L78.3 123.2Q70.1 126.6 60.8 123.7Q63.1 115.5 60.1 107L58.9 98.4Q60 94.4 63.8 91.9Z',c.cream,c.brown,.85)+
 q('M63.1 96Q68.8 99 75.7 96.7L76.8 107.7L73.7 112.5L65 111L62.3 105.5Z',c.white)+
 q('M61.5 103.4L63.2 107.4L64 111.2L66.6 112.7L62.8 113.6L61 109Z',c.fold)+
 q('M75.1 102.9L77.1 101L76.7 108.7L75.8 111.4L73.8 112.8L75.2 108.8Z',c.shade)+
 q('M60.4 111.6Q69.4 115 78.1 111.6L79.2 125.6Q75.9 130.9 68.4 130.9Q62.9 130.4 59.3 126Z',c.dark,c.ink,.9)+
 q('M61.1 114.1L64.3 114.9L64 120.3L65.2 126.8L62.5 126L61 120Z',c.brown)+
 q('M75.4 114.3L77.3 113.6L77.8 122.4L76.8 126.2L74.6 127.5L75.5 120.2Z',c.black)+
 q('M65.2 114.9L66.6 115.1L66.5 126.9L65.2 127.2Z','#8a6549')+
 q('M61 125.2Q68.7 128.4 77.8 124.5L78.1 126.6Q70.4 131.8 59.6 127.5Z',c.black,c.ink,.7)+
 v('M67.7 116.2L71.2 118.4L67.7 120.6L72 123.1L68.2 126.1M72.1 116L68.1 118.7L72.2 120.8L68.3 123.3L72.1 125.7',c.gold,.7)+
 q('M60.7 114.1h1.2v1.5h-1.2ZM61.2 120.1h1.2v1.4h-1.2ZM76.9 113.4h1.1v1.5H76.9ZM77.1 119.4h1.1v1.5h-1.1Z',c.gold)+
 v('M62 126.5Q64.4 132.1 73.5 128.2',c.gold,.8)+
 q('M65.8 91.4L65.1 90.2L66.1 89.6L67.4 90.7L69.2 90.5L70.3 89.7L71.6 90.5L73.3 89.6L74.3 90.7L74.6 93.3Q70.3 95.5 65.1 93.1Z',c.white,c.shade,.65));
const sleevesBack=g('puffed-upper-sleeves',
 q('M59.1 95.2Q54.7 94.1 52.6 99.1Q51.7 104.2 48.5 109.2Q48.2 112 51.5 114Q54.4 115 56.8 111.3L61.2 102.8Z',c.cream,c.brown,.9)+
 q('M79.4 95.3Q84.4 94.8 87.2 101.3Q90 105.9 90.5 111.1Q89.7 114.7 86.9 116.6L82.4 115Q82.1 110.3 78.4 104.2Z',c.cream,c.brown,.9)+
 q('M55.1 98Q53.1 105.3 50.7 108.9L51.9 111.1L54.3 110.4Q57.2 104.7 58.5 99.3Z',c.white)+
 q('M82.2 98.4Q85.3 102.3 86.5 107.6L88.2 109.8L88.7 112L86.9 113.1L85.2 109.8L83.8 103.8L81.3 100.2Z',c.white)+
 q('M49 109.6L50.6 108.3L50.5 111.1L53.6 112.6L55.2 110.3L55.3 113.3L52 114L49.8 112.9Z',c.shade)+
 q('M86.3 113.2L89.6 111.5L89.3 114L87 116L83.1 114.8L82.8 112.9Z',c.shade)+
 v('M54.5 99.1L53.9 103M56.1 99.6L55.5 102M85.6 102L87 105.2M82.5 106.3L83.8 109.1',c.fold,.85));
const cape=g('ivory-short-cape',
 q('M64.3 91.7Q60.1 92.4 57.8 95.9L52.5 100.6L55.7 105.9L61.4 104.8L65.8 97.5L69 95.5Z',c.cream,c.brown,.85)+
 q('M74.3 91.3Q79.3 92.1 83.3 96.5L87.3 102.1L84.4 107.1L78.3 105.1L72.4 96.9L69.2 95.4Z',c.cream,c.brown,.85)+
 q('M61 94.5L64.1 93.2L67.5 95.5L63.3 99.4L57 102.7L55.1 100.5Z',c.white)+
 q('M76.6 93.6L80.9 96.5L84.1 101.8L81.2 102.2L75.1 96.7L71.5 95.3Z',c.white)+
 q('M55.7 103L60.2 101.8L63.6 99.2L62.8 102.2L60.3 105L56.1 105.4Z',c.fold)+
 q('M78.9 101.8L83.5 104.3L85.9 102.9L84.2 106.3L80.5 105.7Z',c.shade)+
 q('M67 97.5L70.9 97.6L74.7 108.9L70.2 112.4L65.4 109.8Z',c.black,c.brown,.85)+
 q('M68.4 99.1L69.8 99.5L68.6 106.6L67 109.1Z',c.brown)+
 v('M66.3 109L70.1 111.1L73.6 108.6M53.9 100.6L56 104.7L60.4 104.2M79.5 104.2L83.7 105.8',c.gold,.75));
const jabot=g('tiered-chest-ruffles',
 p('M64.8 100Q69.7 101.5 73.8 99.5L75 102.5L73.5 104.2L71.2 103.5L69.1 104.7L67.5 103.8L65.1 104.1L63.9 102.9Z',c.white,c.shade,.6)+
 p('M65.8 103.5L68.2 104.3L70 103.6L72.4 104.5L73.6 103.4L74 107L72.2 108.5L70 107.6L68.1 109L66.6 107.7L65 108Z',c.cream,c.brown,.55)+
 p('M66.5 107.7L68.5 108.5L70.2 107.6L72 108.6L72.7 111.6L70.6 112.4L69.2 111.7L67 112.1L65.9 110.7Z',c.white,c.shade,.55)+
 v('M66 102L67.7 103M72.4 101.4L71.4 103.1M66.9 105.8L68.2 107M72 105.5L71.2 107.3M68.1 110L69.1 110.7',c.fold,.8));
const collarFolds=g('raised-ruffle-collar',
 q('M64.3 90.9L63.8 88.2L65.4 88.7L66.6 88L68.2 89L69.8 88.4L71.1 89L73.1 88L74.3 88.4L75.2 87.8L74.8 91.7L73.2 93L71.5 92.2L69.5 93.3L67.7 92.2L66 93Z',c.cream,c.brown,.55)+
 q('M65.3 89L65.8 91.4L67.2 92.1L66.5 89.2ZM69.4 89L70.1 91.6L71.2 92L70.9 89.4ZM73.2 88.6L72.8 91.1L73.6 91.5L74.4 88.7Z',c.white)+
 v('M67.5 89L68.1 91.2M71.8 89.2L71.9 90.8',c.shade,.65));
const topBody=`<g transform="translate(69.5 0) scale(1.2 1) translate(-69.5 0)">${blouse}</g>`+sleevesBack+jabot+collarFolds+cape+normalFlower(69.3,96.8,3.8);
const frontSleeves=g('bent-sleeves-and-cuffs',
 q('M49.2 108.5L54.8 111.4L53.2 115.1L58.6 109L62 112.2Q56.3 119.9 51.9 122Q47.7 122.8 46.3 119.3Q45.5 115.3 49.2 108.5Z',c.cream,c.brown,.9)+
 q('M82.5 112.7L88.7 112.3Q91.3 118.7 90.6 126.2L90 132.4L85 133L85.1 122.9Q84.1 116.6 82.5 112.7Z',c.cream,c.brown,.9)+
 q('M48.5 112.8L50 113.3L49.4 116.4L50.4 118.3L53 117L58.4 111.9L59.7 113Q54.2 119.7 50.3 120.9L48.2 119.6L47.6 116.7Z',c.white)+
 q('M47 117.7L48.6 119.8L51.7 119.4L53.5 118.5L52.4 121L49.8 122L47.2 120.8Z',c.shade)+
 q('M52.4 115.4L56.8 112L57.9 112.8L54.9 116.5Z',c.fold)+
 q('M84.8 114.5L86.7 114.1L88.4 120.7L88.1 124.2L86.8 125.6L86.7 120.4Z',c.white)+
 q('M88.9 118L90.3 121.6L89.6 128.9L88.1 131.3L86.8 131.6L88.2 126.1Z',c.fold)+
 q('M84.7 131.6L89.8 131.1L91 133.4L89.5 135.3L87.9 134.5L86.5 135.4L85 134.6L83.9 135.1Z',c.white,c.brown,.8)+
 q('M55.9 109.3L57.8 109.7L59.3 108.8L62.1 110.6L62.6 112.6L60.6 114.4L58.8 113.3L57.1 113.5L55.4 112.1Z',c.white,c.brown,.8)+
 v('M48.7 113.9L48.2 115.5M51.8 118.7L54.1 117.2M86 115.8L87.9 118.9M85.9 122.1L88.3 122.9M86 126.4L88.6 125.4M85.9 129.5L88.2 130.1',c.shade,.85)+
 v('M87 119.7L88.9 121.2L86.9 123.3L88.6 125L86.8 127M88.8 119.7L87 121.4L88.8 123.2L86.7 125.1L88.1 127',c.brown,.65));
const cuffFolds=g('cuff-fold-planes',
 q('M84.7 132.2L86.1 131.7L86.9 133.9L85.5 134.5L84.5 134.2Z',c.cream,c.shade,.5)+
 q('M87.1 131.8L88.2 131.6L89.4 133.4L88.9 134.7L87.6 133.8Z',c.fold)+
 q('M89.2 132.1L89.9 132L90.4 133.5L89.9 134.4L89.4 133.5Z',c.white)+
 q('M56.3 110.4L57.7 110.1L58.3 112.6L57.4 113.2L56.1 112.4ZM59 110.3L60.1 109.8L61.4 111.1L60.6 112.9L59.3 112Z',c.cream,c.shade,.5)+
 v('M47.9 116L49.3 116.6M50.7 119.7L52.4 118.8M86.5 128.5L87.5 130M88.4 130L89.1 131',c.fold,.75));
const topArms=frontSleeves+cuffFolds+g('uncovered-hands',leftHand+rightHand);

// Actual native lash/iris/glint clusters provide the small-scale classic brush
// language; only the warm iris pigments change. Brows and closed mouth remain
// individually authored for the selected normal's guarded, slightly side gaze.
const face=g('calm-classic-face',head+eyePigments+'<g transform="translate(0 2)">'+
 v('M58.5 63.5Q62 62.1 65.6 64.1M74.7 63.8Q77.8 62 80.8 61.8','#956039',.8)+
 p('M68.4 73.1L68 74.5L69.6 74.8L70.2 74.3Z',k.shade)+
 q('M59.1 75.4h2.2v.7h-2.2ZM76.2 75h2.3v.7h-2.3Z','#f4bd9c')+
 p('M67.5 79.4Q69.1 78.8 70.9 79.4Q69.4 79.9 67.5 79.4Z','#985951')+
 p('M68.4 80L70.2 80L69.8 80.5L69 80.5Z','#e9a48e')+'</g>');

const hairFront=g('swept-copper-fringe',
 p('M50.1 62.5Q46.5 54.9 52.9 48Q59.4 41.9 67.2 43.7Q80.1 41 87.4 50.6Q91.8 57.2 88.6 66.1L85.9 73.3L81.7 77.9Q84.4 71.8 81.6 66.9Q75.9 64.4 71.1 55.5Q72.3 63.9 66.8 68.5L65.9 64.4L63.1 68.2Q60.1 65.7 59.4 58.1Q55.9 64.6 55 72.5L55.6 77.4Q51.5 75.6 50.2 71.1Z',c.orange,c.ink,.9)+
 q('M61.9 46.4Q64.8 43.9 68.7 45Q65.7 48.7 65.5 53.2L66.3 59.9L64.5 63L63.1 60.1Q60.2 52.5 61.9 46.4Z',c.copper)+
 q('M57.5 47.4Q53.8 49.6 52 53.9L51.4 60.2L53 63.6L53.5 56.2Q54.6 51.2 57.5 47.4Z','#ad633a')+
 q('M69.9 45.7Q77.7 45.7 83.4 51.8L85.9 56.9L84.6 59.1L81.6 55.6L79.3 51.8L74.8 48.3Z',c.gold)+
 q('M58.3 48.1Q56.6 52.8 57.7 58L59.1 61.6L59.5 57.9L58.8 53.8L60 48.3Z',c.gold)+
 q('M65.8 45.8L67.7 46.3L68.4 49.2L69 52.8L67.4 51.1L66.6 48.7Z',c.gold)+
 q('M76.6 53.8L80.2 58.9L83.3 61.6L81.5 62.3Q77.1 59 76.6 53.8Z',c.copper)+
 q('M85.5 61.4L86.8 58.8Q88.4 64.6 85.5 70.3L83.7 72.5Q85.9 67.5 85.5 61.4Z',c.copper)+
 v('M58.1 49.5L57.6 52.1M63.2 45.8L62.4 47.1M70.9 45.7L73.6 46.6M79.8 49.3L81.2 50.8M83 53.4L84 55.3',c.shine,.85)+
 v('M65.5 52.8L66.6 57.7M70.4 52.9L71.7 56.9M52 64.2L52.6 69.1',c.ink,.75));
const frontLocks=g('long-framing-strands',
 q('M54.2 71.4Q59.2 77.4 57.6 87.4Q55.6 94.7 52.4 104.3Q49.7 113 45.8 118.9Q48.7 110.3 50.3 102.1Q51.8 95.4 53.5 87.7Q55.2 80.9 54.2 71.4Z',c.orange,c.ink,.75)+
 q('M82.8 72.3Q86.2 80.1 83.9 92.6Q80.7 106.9 82.4 119.1Q84.7 131.2 79.6 137Q81.2 128.1 79.8 117.7Q78 104.6 80.7 91.8Q82.8 82.1 82.8 72.3Z',c.orange,c.ink,.75)+
 q('M55.8 81.5L55.9 87L54.1 93.7L52.9 97.1L53.4 92L54.5 85Z',c.gold)+
 q('M51.9 103L50.4 109.8L48.5 113.1L49.3 108.4L50.3 103.7Z',c.gold)+
 q('M82 88.4L81.4 96.7L80.6 101.1L81 93.4Z',c.gold)+
 q('M80.5 108.2L81.1 115.7L81.3 120.2L82.3 123.2L81.9 115L81.4 108.1Z',c.gold)+
 v('M55.5 83.4L55.3 86M52.1 103.8L51.5 106.5M81.6 92L81.3 94.6M81.3 115L81.4 117.1',c.shine,.75));
const headwear=g('ribbon-and-sun-brooch',
 p('M83.3 47.8Q88.1 47.2 91.1 51.1L92.2 56.3L89.2 60.6L84.2 59.7L81 54.9Z',c.dark,c.ink,.75)+
 q('M83.4 51.7L88.8 50.5L91.8 56.4L89.8 60L86.7 58.3L84.2 61.1L80.7 57.3Z',c.black,c.ink,.85)+
 q('M86 57.1L88.5 58.3L92.1 70.9L89.1 70.2L87.3 73.5L85.8 62L83.6 71.3L81.4 69.5L82.8 60Z',c.dark,c.ink,.75)+
 q('M82.8 54L85.3 54.3L86.4 56.8L83.9 57.2L82 56.3ZM88 53L89.6 53.7L90.4 56.2L88.6 57.2L87.4 55.6Z',c.brown)+
 q('M86.5 61.8L87.8 63.4L89.2 68.9L87.9 67.7ZM83 63.7L84.3 61L83.2 68.1L82.6 69Z',c.black)+
 v('M82.2 55.1L84.2 57.9M89.8 54.6L90.4 56.3M87.8 62.7L89.3 68.6M82.6 66.1L82.4 68.4',c.gold,.75)+normalFlower(86.1,53.1,6.2)+
 q('M86.8 72.3L88 72.7L88.2 75.6L87.5 77.3L86.4 75.8Z',c.gold,c.brown,.65)+
 q('M87 73.7h.8v1.7H87ZM84.1 75.8h1.1v3.4h-1.1Z',c.shine));
const bookDesign=g('held-book',
 q('M48.2 97.1L60.3 93.3L68 114.7L55.5 118.9L53.7 117.6Z',c.brown,c.ink,1)+
 q('M49.2 97.5L51.2 96.9L57.8 117.4L55.8 117.9Z','#432e2a')+
 q('M51.3 97.2L59.1 94.8L65.5 113.8L57.8 116.5Z',c.dark,c.copper,.75)+
 q('M60.3 94.6L61.6 94.2L67.6 113.2L67.4 114.3L65.9 114.7Z',c.cream,c.brown,.75)+
 q('M61.2 96.5L61.9 96.3L66.8 111.6L66.1 112.2Z',c.white)+
 v('M62 98.1L62.8 100.8M63.4 102.6L64.1 105M64.9 107.1L65.6 109.6',c.shade,.65)+
 q('M52.4 98.5L58.4 96.7L63.8 112.9L58.6 114.8L58.1 113.5L62.3 112.2L58 98.3L53.1 99.7Z',c.gold)+
 q('M52.2 99L53.3 98.7L54.1 100.3L53.1 100.7ZM58 97.4L59 97.7L59.3 99.2L58.2 99ZM58 113.3L59.4 113.3L59.3 114.2L58.4 114.4ZM62 111.5L63.1 111.1L63.5 112.3L62.4 112.8Z',c.shine)+
 v('M49.4 98.7L50 100.5M51 103.4L52 106.4M53.5 110.1L54.5 113.2M55.3 115.1L55.6 116.2',c.copper,.8)+
 bookSun(56.9,102));
const prop=`<g transform="translate(58 106) scale(1.2) translate(-58 -106)">${bookDesign}</g>`;
const nativeBookStand=g('native-book-on-side-lectern',
 q('M114.8 144L117.7 144L118.2 202.8L120.1 206.3L117.3 207.2L115.3 203.9Z',c.brown,c.ink,.85)+
 q('M115.8 147L116.8 147L117 166L116 166ZM116 174L117.1 174L117.3 190L116.2 190Z',c.gold)+
 q('M115.9 203.1Q111.1 206.7 107.8 211.2L108.1 212.6L111 212.5L117 207.6L123.8 211.6L127.1 211.6L127.6 210L120.2 203.9Z',c.brown,c.ink,.9)+
 q('M109.7 210.4L114.9 206.9L116.3 207.1L111.2 211.2ZM119.6 206.3L125.9 210.5L123.8 210.3L118.9 207.3Z',c.gold)+
 q('M105.6 142L126.9 142L128.3 143.6L126.4 146.2L107 146.3L103.9 144.7Z',c.brown,c.ink,.9)+
 q('M105.8 142.8L126.9 142.7L125.9 143.6L108 144.3L105 143.9Z',c.gold)+
 q('M109.3 145L124.8 144.8L124.3 145.8L109.7 146Z',c.dark)+
 // A thin tilted rest follows the book's actual lower cover edge. The rear
 // wedge reaches the unchanged tray, and the front lip overlaps its bottom
 // corner after the book is drawn, making the load-bearing contact explicit.
 q('M119.1 140.6L123.1 139.5L124 142.6L119.6 143Z',c.dark,c.ink,.7)+
 q('M112.6 141.5L126.1 137.2L126.7 138.8L114.1 143.1L112.5 142.5Z',c.brown,c.ink,.75)+
 q('M113.1 141.5L125.9 137.5L126 138.3L114 142.3Z',c.gold)+
 `<g transform="translate(58 23)">${bookDesign}</g>`+
 q('M111.3 139.7L112.5 139.3L113.6 141.8L116 141.1L116.5 142.4L113 143.7L111.6 141.3Z',c.brown,c.ink,.75)+
 q('M112 140L112.6 139.8L113.8 142.5L115.5 142L115.7 142.5L113.3 143.3Z',c.gold));

// R6 pigment drawing follows the individual scalp locks and long back strands.
// Highlights break where each lock turns away; the deep strand seams remain
// distinct from gold glints. Coordinates are the existing 140x226 design.
const scalpFacets=g('r6-crown-strands',
 q('M55 48L57 46L59 45L58 47L56 50L54 53L53 56L52 58L52 54Z','#bd703e')+
 q('M60 46L62 45L61 48L60 52L60 56L61 60L60 61L59 57L59 51Z','#a55c34')+
 q('M63 46L65 45L64 48L64 52L65 57L64 59L63 55L62 50Z','#d58a49')+
 q('M68 45L70 45L72 47L74 49L76 52L75 53L72 49L70 47Z','#ba6b3c')+
 q('M75 47L78 49L80 51L82 55L81 56L78 52L77 50Z','#f0b46e')+
 q('M53 59L54 57L54 61L53 65L53 69L52 71L52 66Z','#e5a15c')+
 q('M85 58L86 60L86 64L85 68L84 70L84 67L85 63Z','#b26838')+
 v('M56 48L55 50M57 53L57 55M63 47L63 49M68 46L69 47M72 48L73 49M77 50L78 51M82 56L83 58',c.shine,.6)+
 v('M54 61L54 64M61 49L61 53M66 53L67 57M74 52L77 57M83 62L83 65',c.brown,.55));
const backStrandFacets=g('r6-long-lock-facets',
 q('M48 100L49 98L48 105L45 112L44 118L45 121L44 121L43 118L44 111Z','#b46839')+
 q('M51 94L52 96L51 103L49 109L48 111L48 108L50 101Z','#f2b86d')+
 q('M47 122L48 124L49 130L49 135L48 138L47 137L48 132Z','#bd703e')+
 q('M51 129L52 131L52 137L50 143L48 146L47 146L49 142L50 137Z','#eaa45c')+
 q('M54 113L55 111L54 119L53 124L53 131L52 134L52 125Z','#bd703e')+
 q('M89 81L90 84L90 89L91 94L90 96L89 91L88 87Z','#d58a49')+
 q('M87 97L88 100L90 107L92 111L93 115L92 115L89 109L87 102Z','#ac6137')+
 q('M94 117L96 120L97 126L96 132L95 135L95 130L96 126Z','#efb16a')+
 q('M90 128L91 130L92 137L92 143L90 149L89 151L90 144L91 139Z','#b16739')+
 q('M96 140L97 138L96 145L94 151L92 154L91 154L93 149Z','#e6a05b')+
 v('M46 116L46 119M49 135L49 137M89 85L89 87M93 111L94 114M96 126L96 129M93 147L92 149',c.shine,.55)+
 v('M51 116L50 120M53 137L52 141M87 111L89 118M92 139L92 143',c.brown,.55));
const framingFacets=g('r6-framing-strand-seams',
 v('M55 77L56 81M56 88L55 92M53 98L52 102M50 108L48 113M83 78L84 82M83 90L82 95M81 103L81 107M81 116L82 121M82 128L81 132',c.brown,.55)+
 v('M55 82L55 84M54 93L54 95M51 103L51 105M83 85L83 87M81 97L81 99M81 111L81 113M82 124L82 126',c.shine,.55));

// The cloth folds fan from waist gathering, the left bent elbow, and the
// lowered right cuff. Short paired dark/light facets describe the turn.
const innerDressFacets=g('r6-silk-fan-creases',
 v('M65 132L63 140L62 145M66 141L65 149M62 155L63 162M64 168L64 175M61 176L60 182M68 131L67 136M70 151L71 158M73 180L72 187M77 136L78 143M80 151L82 159M84 167L85 173M86 181L88 188',c.fold,.65)+
 v('M64 135L63 138M62 147L62 150M63 164L63 167M60 185L59 189M69 135L69 139M71 160L72 164M74 182L74 185M78 144L79 147M83 159L84 162M86 174L87 177',c.white,.6)+
 q('M57 173L58 169L57 177L55 184L54 186L55 181Z','#d7bfa9')+
 q('M66 178L67 174L67 181L66 187L65 189L65 185Z','#d7bfa9')+
 q('M78 174L80 178L80 183L79 187L79 181Z','#d7bfa9')+
 v('M47 192L49 191M52 191L53 189M59 191L60 189M65 193L66 192M72 192L73 190M81 192L82 191M88 193L89 192M95 194L96 193',c.copper,.65));
const clothSleeveFacets=g('r6-elbow-cuff-pressure',
 q('M48 115L49 116L49 118L51 119L52 119L51 120L49 120L48 118Z','#cfb39e')+
 v('M50 113L51 115L53 115M52 117L54 116M55 114L57 112M86 116L87 118M88 121L87 123M87 126L88 127M86 130L88 131',c.shade,.6)+
 v('M49 116L49 117M52 118L53 117M86 119L87 120M88 124L88 125M87 128L87 129',c.white,.6));
const shoulderFacets=g('r6-shoulder-collar-contact',
 v('M56 99L55 101M58 100L57 103M81 100L83 102M82 103L84 105M64 101L65 104M74 105L73 108',c.shade,.65)+
 q('M60 111L63 112L63 113L60 113L59 112Z',c.shade)+
 q('M76 110L78 109L78 112L76 114L75 113Z',c.shade)+
 v('M65 114L66 116M75 114L75 116M62 123L63 125M76 122L77 124',c.gold,.6));
const nativeFaceR6=await nativeAmberFace();
const faceR6=g('r6-native-amber-face',nativeFaceR6+
 q('M58 65L61 64L64 65L65 66L63 65L60 65L58 66Z','#9c693f')+
 q('M75 65L78 63L80 63L81 64L78 64L76 65Z','#9c693f')+
 q('M68 80h3v.55h-3Z','#a36758')+
 q('M68 81.4h2v.4h-2Z','#edb4a0'));
const hairBackR6=await materialPixels('hair-back',hairBack+backStrandFacets);
const hairFrontR6=await materialPixels('hair-front',hairFront+scalpFacets+frontLocks+framingFacets);
const bottomR6=await materialPixels('dress',bottom+innerDressFacets);
const topBodyR6=await materialPixels('bodice',topBody+shoulderFacets);
const topArmsR6=await materialPixels('sleeves',frontSleeves+cuffFolds+clothSleeveFacets)+g('uncovered-hands-r6',leftHand+rightHand);
const headwearR6=await materialPixels('ribbon-brooch',headwear);
const propR6=await materialPixels('book',prop);

// R7: shoulder/rib/waist/pelvis are one continuous skin surface. The previous
// opaque diagnostic leotard is replaced by small neutral separates so the
// actual trunk and oblique thigh roots remain visible for independent review.
const torsoR7Drawing=p('M65 85.7Q69.7 88 74 85.7L74.3 91.6C77.6 92.3 80.6 94 81.7 97.1C82.6 101.4 80.1 106 79.3 109.5C77.7 114.4 78.2 119.4 79.8 124.1C81.4 129 82.7 133.2 82.1 137.6C81.9 140.6 80.6 143.4 79.5 145.7L71.7 146.4Q70.8 142.8 69.5 140.9Q68.8 143.9 67.4 146.5L58.2 145.8C56.8 142.7 56.3 139.9 56.8 136.4C57.1 131.7 59.4 126.4 60.3 121.2C61.2 116.9 60.4 111.3 58.8 107.1C56.8 102.6 57.2 98.2 59.5 95Q61.7 92.5 65 91.6Z',k.mid)+
 l('M65 85.7Q69.7 88 74 85.7L74.3 91.6C77.6 92.3 80.6 94 81.7 97.1C82.6 101.4 80.1 106 79.3 109.5C77.7 114.4 78.2 119.4 79.8 124.1C81.4 129 82.7 133.2 82.1 137.6Q81.9 141.9 80.6 144.2M58 144.2Q56 140.1 56.8 136.4C57.1 131.7 59.4 126.4 60.3 121.2C61.2 116.9 60.4 111.3 58.8 107.1C56.8 102.6 57.2 98.2 59.5 95Q61.7 92.5 65 91.6L65 85.7',k.ink,.65)+
 p('M65.5 88.2Q69.8 90.6 73.8 88.1L73.8 91.8Q69.7 93.4 65.3 91.8Z',k.shade)+
 p('M64.6 94.1Q69.8 96.2 75.1 93.8C78.2 96.8 79.1 100.6 77.5 104.8Q73.8 112.7 75.5 120.1Q76.3 125.4 78 130.9Q77 134.6 73.3 136.3L68.5 138.4Q64.8 135.3 61.1 134.1Q61.6 128.7 63.4 122.7C65.3 117.1 64.2 110.1 62.3 105.8Q60.6 100.3 64.6 94.1Z',k.light)+
 p('M59.3 104Q60.2 109.3 61.7 113.8Q62.2 120.4 60 126.6L58.5 133.4Q57.6 138.5 59.3 142.8L62 144.8L59 145.4Q56.9 141.6 57.5 136.2Q57.9 131.7 59.8 125.6Q62 117.7 59.3 110.4Z',k.shade)+
 p('M78.4 105.1Q77.1 113.4 78.2 120.1Q81.9 130.8 81.1 137.5Q80.6 141.4 78.8 144.9L76.3 145.5Q79 140.2 78.9 136.1Q78.9 130.4 76.7 124Q75.2 119 76.5 112.7Z',k.shade)+
 p('M62.2 130.5Q67.3 128.8 72.5 130.8Q75.1 132.6 76.4 135.4L71.7 138.1L69.8 140L66.1 136.8L60.7 135.1Z',k.light)+
 l('M65.5 95.2Q69.6 97.1 73.5 95.1M68.7 121.5L69.4 122.1M59.2 137.9Q63.7 138.2 66 141M73.3 140.2Q76 138.5 79.1 138',k.shade,.55);
const torsoR7=g('r7-continuous-rib-waist-pelvis',torsoR7Drawing);

const leftArmR7Drawing=p('M57.5 95.2C54.8 95.4 54.2 98.3 53.2 101.7L47 114.6Q44.9 118.8 48.2 120.6C50.6 121.7 53.2 119.4 55.7 117.3L61.7 112.1L59.1 108.1L51.7 114.3L57.3 102.2Q60.4 96.3 57.5 95.2Z',k.mid,k.ink,.65)+
 p('M56.1 98.1Q54.8 104.8 51.8 111L49.6 116Q49 117.5 50.3 118.2L53.1 116.2L59.7 110.2L60.6 111.9Q55.2 118 50.7 119.8Q47.5 120.5 47.2 117.6Q47.2 115.5 48.9 112.6L54.3 101.2Z',k.light)+
 p('M48.2 115.2Q46.9 117.4 48.1 119.1Q49.8 120 51.9 118.5L54 117.1L52.9 119.2Q49.9 121.5 47.7 119.6Q46.1 118.1 48.2 115.2Z',k.shade)+
 l('M49.8 116.8Q50.5 117.7 51.8 117.2',k.shade,.5);
const leftArmR7=await continuousSkinEdge('r7-continuous-book-elbow',leftArmR7Drawing);

const rightArmR7Drawing=p('M80.6 95.3C83.1 95 84.7 98 85.6 102.2C86.6 107.5 88.1 111.1 89 115.3C89.4 117.6 90.2 119.7 90.1 121.9C89.8 125.1 89 128.2 88.8 131.7Q88.5 134.3 89.8 136Q91.7 137.3 92.2 139.3L92.8 141.2Q92.8 142.1 92.2 142.2Q91.6 142.3 91.2 141.4L90.3 139.7L90.6 141.1Q90.5 142 90 141.9Q89.5 141.8 89.1 140.8L87.9 138.7Q87.3 137.6 86.7 137.1Q86.1 138.7 85.5 138.3Q84.8 138 85.2 137.1L86.2 135.8Q87 134.7 85.6 133.1C85.1 130.4 85.4 126.8 85.6 123.2Q85.9 119.6 84.9 117C83.7 113.1 82.4 109.7 81.6 106Q80.9 103.3 79.5 101.4C78.4 98.4 79.3 95.7 80.6 95.3Z',k.mid,k.ink,.65)+
 p('M81.2 97.3Q83 98.7 83.8 102.7L85.1 108.3L86.4 112.2Q87.6 115.6 87.6 118.1Q87.4 121 87 123.9L86.6 130.2L87.2 134L88.4 136L87.1 135.4L86.2 132.9Q85.8 129.9 86.2 125.5Q86.8 120.4 85.1 116Q82.6 109.5 81.5 103.8L80.4 100.2Z',k.light)+
 p('M88.6 117.6Q89.8 120.2 89.3 123.3L88.1 129.3L87.9 132.2L87 130.5L87.5 125.2Q88.7 120.4 88.6 117.6Z',k.shade)+
 p('M87.4 135.6Q88.6 135.6 89.4 136.9L90.2 138.3L89 138L87.6 136.7Z',k.light)+
 l('M86.1 117.2Q87.1 118.1 88.2 117.4M85.6 135.9L86.3 135.5M88.1 138.7L89.1 140.5',k.shade,.55);
const rightArmHandR7=await continuousSkinEdge('r7-lowered-elbow-wrist-hand',rightArmR7Drawing);
const rightArmR7='<defs><clipPath id="claude-r7-arm-above-wrist"><path d="M0 0H140V133H0Z"/></clipPath></defs><g clip-path="url(#claude-r7-arm-above-wrist)">'+rightArmHandR7+'</g>';
const rightHandR7='<defs><clipPath id="claude-r7-hand-below-wrist"><path d="M0 133H140V226H0Z"/></clipPath></defs><g clip-path="url(#claude-r7-hand-below-wrist)">'+rightArmHandR7+'</g>';
const leftHandR7=await continuousSkinEdge('r7-book-pressure-hand',
 p('M57.3 112.5Q56.5 110.7 56.9 108.5L57.4 106.4Q57.2 104.7 58 104.4Q58.7 104.4 58.9 106L59 107.4L61.1 105.2Q62.1 104.3 62.7 105Q63.1 105.6 62.4 106.4L61.2 107.9L63.5 106.7Q64.4 106.4 64.7 107.1Q64.9 107.8 63.9 108.4L62.5 109.2L63.8 109Q64.6 109.1 64.7 109.6Q64.5 110.2 63.5 110.6L61.2 111.4Q60.6 113 59.5 113.6Z',k.mid,k.ink,.6)+
 p('M58 107Q59 108.6 60.4 108.9L62.2 107.6L61.6 109.4L59.7 110.9L58.1 110.8Z',k.light)+
 p('M58.1 111.1L59.9 111.6L61.2 110.9L60.3 112.4L59.1 113L57.9 112.4Z',k.shade)+
 l('M60 108.6L60.5 109.4M61.7 109.5L63 109',k.shade,.5));
const diagnosticSeparatesR7=g('r7-small-neutral-separates',
 p('M60.1 100.2Q68.9 102.9 78.6 100L78.2 107.4Q69.4 109.1 60.6 107.1Z','#e8dfd7','#ad998d',.5)+
 p('M62.1 102Q68.4 104 75.9 102.1L75.7 106.3Q68.9 107.3 62.8 105.9Z','#faf1e8')+
 p('M58.3 133.3Q68.5 131.6 81.1 133.6L80.2 138.4Q75.9 138.8 72.5 143L69.7 145Q67.5 141.3 64.3 139.9L58.2 138.2Z','#e8dfd7','#ad998d',.5)+
 p('M60 134.6Q68.8 133.7 78.9 134.8L78.7 137.1Q73.5 137.7 69.7 142.4Q65.9 138.6 60 137Z','#faf1e8'));
const bodyR7=g('r7-native-legs-retained',bareLegs)+g('r7-trunk',torsoR7)+g('r7-arms',leftArmR7+rightArmR7)+diagnosticSeparatesR7+g('r7-hands',leftHandR7+rightHandR7)+g('r7-head',head);

const ivoryEdgeR7='#9c8070',ivoryDeepR7='#a58f83',ivoryMidR7='#ddcbb9',ivoryLightR7='#fff8e9';
const blouseR7=g('r7-rib-waist-cloth',
 p('M65 85.7Q69.6 87.7 74 85.7L74.2 91.8L78 95.2L74.8 99L64 99L61 95.3L65 92Z',k.mid,k.ink,.65)+
 p('M65 86.6Q69.6 89.3 73.6 86.8L73.7 89.3Q69.9 91.5 65 89Z',k.shade)+
 q('M62.2 92.9Q69.3 94.6 76.5 92.5Q80.3 95 81.9 100.2L79 110.3Q77.6 116.1 79.4 121.8L78.2 126.2Q68.7 130 59.4 125.8Q62.1 117.3 60.8 111.6L57.9 100Q58.8 95.7 62.2 92.9Z',c.cream,ivoryEdgeR7,.7)+
 q('M60 99.8L63.4 104.7Q62.8 109 65.5 111.8L67.1 114L63.1 112.6Q60.5 110.1 60 106.2Z',ivoryDeepR7)+
 q('M77.8 99.4L79.7 101.6L77.8 109.7Q75.7 113.3 73.5 114.1L74.7 109.2Z',ivoryDeepR7)+
 q('M64.2 99.1Q69.6 101.7 75.3 99.6L74.3 106.7L70.4 111.2L66 108.6L64.1 104.9Z',ivoryLightR7)+
 q('M63.3 110.8L67.3 113.6L65.8 116.5L62.1 114.9ZM74.4 111.7L77.7 109.4L76.6 114.5L73.3 116Z',ivoryMidR7)+
 q('M60.5 112.7Q69 115.6 78.6 112.1C78.2 116.3 77.5 120.9 79.6 126.1Q74.3 131 67.9 130.9Q62.1 130.2 58.8 126.8C61.1 121.6 61.4 116.9 60.5 112.7Z',c.dark,c.ink,.8)+
 q('M61.7 114.6L65.5 115.6Q65.7 121.4 63.3 126.7L61.4 126Q62.8 120.1 61.7 114.6Z','#926449')+
 q('M75.4 114.8L77.4 114.2Q76.6 120.2 77.9 125.5L74.2 127.8Q76.1 121.2 75.4 114.8Z','#211d22')+
 q('M65.9 116.3L70.1 116.6L70.5 125.9L66.2 127.4L67 122Z','#624a3b')+
 v('M68.3 116.9L72 119.2L68.2 121.4L72 123.6L68.4 126M72.2 116.8L68.6 119.4L72.2 121.6L68.4 123.9L71.8 125.9',c.gold,.6)+
 q('M60.3 125.7Q68.4 128.9 78.2 124.8L79 126.5Q69.1 132 58.9 128Z',c.black,c.ink,.6)+
 v('M61.5 127Q65.3 130.6 73.4 128.9',c.gold,.7));
const shouldersR7=g('r7-cape-weight-and-sleeveheads',
 q('M59.6 95.1Q55.3 94 52.6 98.8C51.2 102.4 49.9 106.4 48.9 109.5Q49.1 112.8 52.6 113.5Q55.2 113.9 57.6 110.3L62.4 102.4Z',c.cream,ivoryEdgeR7,.7)+
 q('M80 95.2Q84.5 94.1 87.4 99.3C88.9 103.6 90 108.1 91.2 111.9Q89.9 115.3 86.3 114.1L80.1 105.2Z',c.cream,ivoryEdgeR7,.7)+
 q('M53.1 101.4L55.1 99.2L55.9 104L53.9 109.7L52.1 111L51.2 108.6Z',ivoryLightR7)+
 q('M57 100.4L58.8 102.3L55.7 109.9L54.1 111.9L53 112.3L54.3 108.3Z',ivoryDeepR7)+
 q('M83.4 99.6Q86.4 102.1 87.1 107.3L88.8 110.8L87.3 112.3L85.2 108.3Z',ivoryLightR7)+
 q('M80.8 102.2L83.3 104.5L85.1 109.3L86.6 111.9L84.4 111.4L82.1 107.2Z',ivoryDeepR7));
const topBodyR7=await materialPixels('r7-blouse-cape',blouseR7+shouldersR7+jabot+collarFolds+cape+normalFlower(69.3,96.8,3.8));
const sleevesR7=g('r7-cloth-around-elbows',
 q('M54.7 101.4Q50.4 105.8 47 112.5C44.8 116.6 45.2 121 49.2 123.3C53 124.8 57.1 121 61.1 115.4L63 112.2L60.8 108.8L57.7 109.7Q54.5 114.7 51.8 116.5L54 110.8L58.2 104.2Z',c.cream,ivoryEdgeR7,.7)+
 q('M48.3 112.4Q46.8 116.3 48.2 119.3Q50.1 121.2 52.6 119.6L57.4 115.1L59.9 112.5L59.1 115.2Q55.2 121.3 51.3 122.4Q46.8 123.5 46.3 118.4Z',ivoryDeepR7)+
 q('M50.4 110.6L52.5 107.9L51.4 113L49.2 117.4L50.6 119.1L53 117.8L57.7 112.3L58.6 112.1L57.2 114.8Q53 120 50.3 120Q47.9 119 48.7 116.3Z',ivoryLightR7)+
 q('M81.5 98.5C86.2 98.1 88 102.7 89.5 108.5C90.1 111.2 92.4 114.5 92.4 118.7C92.6 123 90.7 126.6 90.5 130.9L90.5 133Q88.9 135.1 85.8 135.4L83.6 133.8L83.3 129.4C84.5 125.6 84.8 122.5 83.7 119.6L81.3 113.2L78.7 105.5Z',c.cream,ivoryEdgeR7,.7)+
 q('M83 104.1L85.3 104.9Q86.1 112.4 89 117.3Q90 120.1 88.5 123.7L87.5 128.8L86.6 131.8L85.1 132.2L85.6 126.6Q87.1 121 85 117.3L83 112.8Z',ivoryLightR7)+
 q('M89.3 111.5Q92.2 116.9 91.5 120.4L89.4 126.7L88.4 131.4L86.8 133.2L85.7 132.8L87.5 129L88.1 124Q90 119.9 89.3 116.7Z',ivoryDeepR7)+
 q('M83.9 117.5Q86.2 119.6 86.6 122.6L85.1 126.6L84.5 129.8L83.6 130.1L84.4 124.4Q85.3 121.7 83.9 117.5Z',ivoryMidR7)+
 v('M47.2 117.9L49 119.3M52.9 120L55 117.9M87.4 118.7L88.8 120.5M88.3 124.4L86.5 126.4M86 131.3L88.1 130.1',ivoryEdgeR7,.55));
const cuffRufflesR7=g('r7-cuff-gathers',
 q('M55.8 109.7L58 110.2L59.3 109.2L61.3 110.3L62.7 112.5L61.3 114L59.5 113.6L58.2 114.4L56.5 113.3L55.1 113.4Z',ivoryLightR7,ivoryEdgeR7,.55)+
 q('M83.8 131.8L86 131.4L87.3 132.2L89.3 131.6L91.3 133.7L90.1 135.6L88.3 135L86.6 136L85.1 134.9L83.4 135Z',ivoryLightR7,ivoryEdgeR7,.55)+
 q('M56.7 110.6L57.8 110.9L58.7 113.1L57.3 113.3ZM60.3 110.4L61.7 112L61 113L60 112.7ZM84.8 132.5L86 132L87.1 134.3L85.7 134.7ZM88 132.7L89 132.4L90.3 134.5L89.1 135Z',ivoryMidR7));
const topArmsR7=await materialPixels('r7-sleeve-volume',sleevesR7+cuffRufflesR7)+g('r7-gripping-and-pinching-hands',leftHandR7+rightHandR7);

const skirtR7=g('r7-waist-fanned-skirt-volume',
 q('M60.6 124.8Q68.7 126.5 77.7 123.8C82.1 136.5 87.6 148.4 92.3 166.4C97.6 179.3 103.4 188.4 109.1 196.8Q104.7 200 99.7 198.8Q94.9 200.6 91 198.2Q85.6 198.2 80.6 196.6Q75.7 198.6 71.2 196.4Q66.4 199.6 61.5 197.7Q55.6 200 50.5 198.4Q44.7 201.2 37.8 198.2C42.2 186.8 46 175.5 48.9 162.8Q53.1 140.4 60.6 124.8Z',ivoryDeepR7,ivoryEdgeR7,.7)+
 q('M61.9 129Q57.9 142.6 55.7 157.7Q54.5 173.2 47.1 194.8Q51.5 197.5 56.2 195.8C61.1 180.7 63.4 168 61.9 153.3Q61.1 140.6 65.3 130.2Z',c.cream)+
 q('M64.4 130.2Q61.9 142 63.9 154.8C65.7 165.6 64.8 180.8 60.4 195.2Q64.9 198.4 69.7 195.6C74.3 181.7 72.9 168.7 70.2 154.7Q68.5 140.9 72.7 130.3Z',c.cream)+
 q('M74.9 130.7Q75.2 145.6 79.6 160.2C84.7 176.1 86.6 185.1 84.9 195.4Q89.2 197.9 94 196.8Q90.4 189.2 88.9 178.8C86.8 160.3 81 143.6 77.8 130.7Z',c.cream)+
 q('M61.4 133.7Q57.2 144.8 57.3 155.6Q58.3 163.8 56.7 171.8L53 186.1L50.4 193.7L53 195.5Q59.3 181.2 60.3 166Q60.3 157.4 59.5 151.7Q59.9 140.7 63.1 134.9Z',ivoryLightR7)+
 q('M68.4 133.3Q65.3 144.8 67.6 157.7C70.8 174 71.4 182.4 67.2 193.1L69.5 195.3Q74.6 181.7 71 164.1Q67.9 147.4 71 135.1Z',ivoryLightR7)+
 q('M76.8 136.5Q78.7 150.1 82.4 160.7L85.5 170.4Q87.6 179.7 90.7 188.7L92.9 194.3L89.4 192.2L85.3 180.8Q83.2 167.4 79.2 156.7L77.2 146.9Z',ivoryLightR7)+
 q('M57.1 145.4Q53.9 156.8 53 169.3Q51.8 183.1 46.4 195.1L49.5 196.5Q56.1 180.4 56.3 165.7L55.8 157.7Z','#b7a093')+
 q('M63.1 151.4Q67.2 165.9 63.3 183.8L61.8 194.9L64.6 195.5Q68 182.1 67.1 171.9Q66.7 160.2 63.1 151.4Z','#b7a093')+
 q('M74.7 150.9Q73.9 158.1 77.4 170.1Q81.4 183.3 79.4 195.3L83.2 195.7Q85 182.3 80.2 169.9Z','#b7a093')+
 q('M87.3 168.8Q89.5 182.3 96.3 196.9L100.4 196.2Q93.2 184.4 90.1 173.2Z',ivoryMidR7));
const pinchedSkirtR7=g('r7-tension-from-right-hand',
 q('M88.9 138.2Q86.3 145.9 91.3 154.4L100.1 170.9L96.4 170.4L89.4 156.1Q84.3 146.6 87.5 138.5Z',ivoryDeepR7)+
 q('M88.8 140.2Q87.6 146.3 92.9 153.2L97.1 161.4L94.5 158.1L90.3 152.8Q86.5 145.8 88.8 140.2Z',ivoryLightR7)+
 q('M89.5 138.7Q91.4 143.1 94.9 146.7L93.5 147.4Q90.2 144.4 89.5 140.9Z',ivoryMidR7));
const hemR7=g('r7-corrugated-hem-depth',
 q('M38.5 195.8Q43.2 198.2 49.1 196.9Q55.1 198 61.5 195.6Q67 198 71.2 195.2Q76.6 197.6 81.1 195.5Q86.6 198.2 91.4 196.5Q98.2 199.2 106.7 195.4L109.1 199.3Q104.3 202.5 98.5 200.5Q93.5 203.2 89.7 200.5Q84.4 201.7 80.7 198.9Q76.1 201 71.6 198.7Q66 202.3 60.9 200.1Q54.4 202.6 49.8 200.8Q43.6 203 37 199.6Z',c.cream,ivoryEdgeR7,.6)+
 q('M40 197.5L42.1 198.3L41.1 200.9L39.2 200.1ZM46.2 198.1L48.4 197.9L48.5 200.7L46.3 201.3ZM54.1 198L56.2 197.6L56.5 200.4L54.5 201.5ZM61 197.2L63 197.6L63.9 200.1L61.8 200.5ZM68.8 197.5L70.4 196.6L71 198.8L69.7 200.4ZM77 197.7L79 197.2L79.8 199L78.2 200ZM85.4 198L87.3 198.4L88.1 200.4L86.1 200.7ZM94.1 198.6L96 199L97.1 201.3L95.2 201.9ZM102.4 198.9L104.1 198L105.6 200L103.9 201.3Z',ivoryDeepR7)+
 v('M43.5 198.6L43.3 201.1M50.9 198.3L51.1 200.6M58.5 197.5L59.4 200.3M65.6 198L66.6 200.3M73.9 197L74.7 199.2M82.4 197.7L83.2 200M90.5 198.4L91.7 200.6M98.9 199.1L100.3 201.2',ivoryLightR7,.65));
const bottomR7=await materialPixels('r7-dress-weight',skirtR7+skirtRuffleTiers+skirtPanels+pinchedSkirtR7+g('r7-embroidery-retained',embroidered)+hemR7);


// R8: individually shaped, tapering copper locks. Each reflection is a surface
// between a deep root/seam and the next turning plane, not repeated long rails.
const h8={ink:'#713b28',deep:'#9b4b2a',shade:'#b76131',base:'#dc8542',mid:'#eea45b',light:'#ffd08b',glint:'#ffebba'};
function copperLock8(id,outline,shadow,turn,reflection,seams,edge=true){
 return g('r8-'+id,q(outline,h8.base,edge?h8.ink:h8.deep,edge?.7:.55)+
  (shadow?q(shadow,h8.deep):'')+(turn?q(turn,h8.mid):'')+
  (reflection?q(reflection,h8.light):'')+(seams?v(seams,h8.shade,.65):''));
}
const copperBackR8=g('r8-back-root-mass',
 q('M51.2 68.9Q46.9 56.1 53.5 48.5Q60.9 41.3 69.1 42.5Q82.6 41.4 89.5 51.2Q95 61 90.2 78.7Q88.6 90.7 94.3 107.6L99.4 130.7Q102.1 147.6 86.5 162.7Q91.9 151.8 88 139.1L79.3 122.8L60.6 125Q54.9 140 52.3 150.8L46.8 156.8L41.2 154.8Q47.9 140.5 43.7 126.5Q39.4 114.3 46.1 97.8Q49.7 86 51.2 68.9Z',h8.deep,h8.ink,.7));
const leftOuterLockR8=copperLock8('left-long-turn',
 'M52.9 65.2C49.6 78.9 49.8 88.7 47.5 99.5C44.9 111.9 42.6 121.3 41.9 131.6C41.3 142.3 35.9 148.1 38.3 154.7Q40.5 159 45.9 153.3Q42.9 161.2 37.6 159Q30.9 155.4 34.5 146.1C40.2 134.2 39.7 124.4 41.4 113.5L45.8 91.9Q46.7 75.2 49 67.3Z',
 'M49.9 72.5Q48.5 86.7 46.3 98.8L42.7 116.5Q41.6 128.1 39.2 137.3L36.4 146.9Q35 153.6 38 155.4L35.9 155.5Q32.9 152.9 35.8 145.8Q40.9 133.9 41.5 120.9L45.2 100.1Q47.7 86.7 48.2 75.8Z',
 'M50.2 77.6L49.5 89.3Q48.8 100.4 45.7 110.1Q44 116.6 44.1 124.1L42.9 135.5Q40.9 142.4 39.3 146.7L38.4 151.9L40.8 154.3L38.9 154.1Q37.8 152.4 39.1 147.7L42.1 136.7Q43.2 130.2 42.8 122.2Q42.4 117.3 44.6 110.4L47.6 99.1L49 86.2Z',
 'M49.2 89.6L49 94L47.3 101.6L46.4 103.5L46.7 100.6L48 94ZM43.5 120.9L43.9 124.8L43.1 130.1L42.4 131.6L42.8 126.7ZM39.5 144.8L39 148.3L38.4 150.4L38.4 148.3Z',
 'M46.4 105.6L45.6 109.5M42.1 133.8L41 138.4M36.9 151.5L37.5 153.3');
const leftUnderLockR8=copperLock8('left-inner-weight',
 'M56.7 72.8Q58.6 86.7 55.3 100.7Q51.5 114.1 52.1 127.4Q53.4 142.4 47.4 152.3Q44.5 155.2 42.9 155.2Q47.4 149.7 46.8 143.1Q44.6 130.6 47.4 119Q50 106.7 51.4 94.2L52 78Z',
 'M53.7 80.1Q54 94.8 51.8 106.2Q49.4 118 49.5 129.5Q51.2 141.8 47.8 147.9L46.2 150.4L47.4 146Q48.1 138.2 47.4 130.4Q47 119.1 49.9 106.8L52 87.1Z',
 'M55.3 84.2Q55.6 96.2 52.5 107.1Q50.4 117.8 51.1 124.3L51.6 130.4L50.6 134.8L50.2 128.9Q49.3 119.1 51.1 110.4L53.6 99.1Z',
 'M54.6 91.2L54.2 95.6L53.6 98.5L53.5 95.9ZM51.5 112.4L51.4 116.5L50.7 119.9L50.8 115.8Z',
 'M51.7 101.8L50.6 106.5M48.9 120.4L48.5 124.6',false);
const leftFlyawayR8=copperLock8('left-low-flight',
 'M46.4 106.7Q42.1 115.7 36.1 120.1C28.2 125.9 27.4 133.1 33.3 137.9Q37.1 141.2 42.5 134.9Q41.4 140.3 36.9 140.7C29.4 141.6 25.6 133.3 29.7 126.7Q35.3 119.7 40.3 116.2L43.4 110.8Z',
 'M34.5 122.3Q28.5 128.9 30.1 133.9Q31.8 138.4 35.3 138.8L33.8 139Q27.8 136.7 29.1 130.1Q30.4 125.3 34.5 122.3Z',
 'M40.3 117.8Q35.2 122.5 32 126.6Q30 129.1 31 132.7L32.1 134.7L30.6 133.6Q29.2 129.9 31.6 126.5L36.2 121.4Z',
 'M32.8 125.7L31.3 128.2L31 130.9L30.7 129.3L31.4 126.9Z',
 'M39.5 119.4L36.5 121.8');
const rightInnerLockR8=copperLock8('right-neck-shadow-lock',
 'M81.7 69.1Q87.7 75.7 85.5 89.2C83.7 103.2 85.1 113.2 90 125.4C94.4 137.7 91.4 152.5 83.5 161.3Q86.9 152.3 85 142.8L81.5 128Q78.3 113.3 79.4 99.5L80.5 83.1Z',
 'M82.2 78.1Q81.6 96 81.1 107.1Q80.8 118.1 84.2 132.6L86.8 143.3Q88.2 151.1 85.3 156.7L83.9 158.5Q85.6 152.7 84.4 144L81.2 130.5Q78.8 118.3 79.8 107.6L80.7 88.3Z',
 'M83.6 81.5Q85 87.7 83.5 96.6Q82.6 110.9 86.9 122.5L89.6 131.3L89.4 138.3Q88.5 130.1 85.6 123Q81 111.4 82.4 96.4Z',
 'M83.4 87.4L83.3 91.3L82.6 94.2L82.9 89.8ZM85.1 118.2L86.3 121.1L87.4 124.6L86.4 123L85.2 120.5Z',
 'M81.5 103.7L81.9 108.8M86.6 135.6L87.5 141.3',false);
const rightMainLockR8=copperLock8('right-long-turn',
 'M87.4 65.7Q91.7 74 89.6 85.9C88.5 97.3 93.4 108.9 96.2 120.1C100.3 134.5 99.7 148.6 90.5 157.4L85.8 160.9Q94.3 150.4 93.5 140.6C92.8 129.2 87.5 117.6 86.2 106.5Q83.5 93.6 85.6 82.6Z',
 'M87.2 81.4Q85.5 92.6 88.5 107.4L92.9 123.8Q96.4 136.7 94.5 146.7L92.7 151.4Q93.1 146.4 92.4 139Q91.1 127.7 87.4 117.3L84.9 101Q83.7 91.6 85.5 82.4Z',
 'M88.9 73.3Q91.1 81.4 88.7 91.8Q89.1 104.6 94 117.2Q97.3 127.6 97.5 136.1Q97.6 145.8 93.2 152.1L91.8 153.7Q95.7 146 95.3 136.5Q95.4 125.9 91.6 116.7Q87.4 105.8 87 96.8Q86.9 88.1 88.4 80.4Z',
 'M89.1 80.3L88.8 84.5L88 87.3L88.1 83.6ZM90.7 106.9L92.5 111.5L93.1 114.6L91.7 111.9ZM96.4 131.8L96.7 136.4L96 140L95.7 137.3Z',
 'M88.7 95L89.1 99M93.7 122L94.9 127M95 146.1L93.5 149.1');
const rightOuterLockR8=copperLock8('right-free-tip',
 'M91 89.8Q94 101.3 100.2 109.3C108.6 120.4 111.6 135.2 107 145.1Q103.4 152.2 97.7 151.6Q105.3 146.9 104.4 137.2C103.7 125.4 97.4 117.8 93.7 108Q90.8 101.2 89.1 94.8Z',
 'M95.5 104.3Q99.6 114 103.3 122.2Q108.4 134.5 104.9 143.8L102.2 147Q104.9 139.4 102.7 130.5Q100.4 120.7 96 113.3Z',
 'M99.7 110.4Q106.7 121.4 108.4 130.5Q110.2 140 105.9 146.1L104.5 147.7Q107.2 141.5 106.8 135.2Q106.3 124.4 101.1 116Z',
 'M104.5 120.1L106 124.1L106.6 127.5L105.5 125.3ZM107.5 135.9L107.6 139.1L106.6 141.5L106.8 138.4Z',
 'M100.2 118.6L101.9 122M104.2 132.2L104.5 136.4');
const copperBackEndsR8=g('r8-separated-fan-tips',
 q('M47.4 132.4Q49.7 144.8 44.1 153.1Q41.7 156.5 39.4 156.5Q45.4 155.6 49.8 147.5Q52 142.2 50.2 137.6L50.1 145.7L48.8 148.1L49 142.2Z',h8.mid,h8.ink,.55)+
 q('M94.5 139.7Q95.8 153.3 87.8 161.1L84.1 164.4Q91.4 162.8 95.7 154.6L98.2 147.9L96.2 151.3L97 145Z',h8.base,h8.ink,.55)+
 v('M46.6 151.1L45.2 153M93.9 153.2L92.3 156',h8.light,.65));
const hairBackR8=await materialPixels('r8-authored-hair-back',copperBackR8+leftUnderLockR8+leftOuterLockR8+leftFlyawayR8+rightInnerLockR8+rightMainLockR8+rightOuterLockR8+copperBackEndsR8);

const scalpR8=g('r8-side-part-crown',
 q('M50.5 67.7C46.6 59.2 48.4 52 54.1 47.2C58.2 43.2 63 41.4 68.8 42.5C76.4 41.7 84 44.7 87.8 51.2C92.2 58.9 90.8 66.9 86.7 73.4L83.5 77.5Q84 70 81.6 66.5C77.2 64.1 73.5 60.8 70.6 55.2C71 61 68.2 65.7 65.8 68.7L64.6 64.8L62.3 67.2C59 63.7 58.4 58.5 59.1 54.6C56.7 59.8 54.7 64.3 54.6 69.9L55.2 76Q51 73.8 50.5 67.7Z',h8.base,h8.ink,.75)+
 q('M65.7 43.4Q61.3 47 59.1 54.6Q57.4 60.8 61.6 66.2L62.4 65.7Q59.6 61.9 60.8 55.2Q62.3 48.2 66.7 44.7L69.3 44Z',h8.deep)+
 q('M67.7 44Q72.3 43.3 77.1 45.6Q82.6 49 85 54.8L85.9 59.4L84.2 58.2Q82 53 78.6 50.2Q75.6 47.2 70.8 46.5Z',h8.mid)+
 q('M54.9 48.2Q49.7 54.2 50.4 60.4Q51.2 65.3 52.6 67.3L52.4 72.7L50.3 68.7Q47.6 60.2 50.3 54.1Q52 50.3 54.9 48.2Z',h8.shade)+
 q('M63.9 46Q59.6 49.2 58.4 54.7Q57.1 58.6 58.3 62L59.4 63.3L58.2 62.8Q55.8 59.4 57.5 54.1Q58.9 49.2 63.9 46Z',h8.light)+
 q('M67.2 45.9Q64.4 49 64.7 54.7Q64.6 59 66.5 62L66.5 65.5L65.2 63.6Q62.5 58.8 62.9 53.2Q63.5 48.4 67.2 45.9Z',h8.mid)+
 q('M68.1 47.2Q67.4 52.5 69.1 57.6Q69.4 61.3 67.6 64.3L67.1 65Q68.3 61 67 57Q65.3 51.8 68.1 47.2Z',h8.shade)+
 q('M71.2 46.9Q76.2 49.5 79 53.5L82.3 59.2L82.9 61L81.1 60.6Q77.5 57 75.7 53.4Q73.5 49.6 71.2 46.9Z',h8.light)+
 q('M71.7 49.7Q73.9 55 77.3 59L81.1 63.1L82.9 63.7L81.9 65.8Q77.3 63.4 74.7 59.8L71.7 53.7Z',h8.shade)+
 q('M85.9 57Q88.7 61.6 86.6 67.5L84.5 72.8L84.3 69.9L85.8 65.1Z',h8.deep)+
 q('M52.5 58.8Q53.9 52.3 58 49L56.3 51.6L54.7 56.1L53.6 60.4Z',h8.mid)+
 q('M54 64.1L54.7 62.8L54.7 67.8L54.1 71.5L53.6 69.7Z',h8.light)+
 v('M55.2 48.3L53.8 50M58.8 46.2L57 47.4M64.4 44.6L62.8 45.4M70.4 44.5L72.3 45M77.1 47.4L78.3 48.6M80.7 51L81.8 52.5',h8.glint,.65)+
 v('M60.8 50.5L60.2 53.8M63.7 56.2L64.5 60M68.7 51.1L69.7 54.9M73.7 53.2L75.8 56.6M79.9 59.8L81.7 61.3M51.7 62L52.2 65.5',h8.deep,.6));
const bookHairOutline='M54.4 69.3Q57.3 73.5 56.7 79.4Q57.1 86.8 54.3 94.4L51.3 104.1Q49.3 112 46 119Q50.1 115.8 52.9 109.5L56.1 100.3Q59.9 89.6 59 82.8Q58.6 75.4 55.9 71.8Z';
const frontLeftR8=copperLock8('left-face-framing',bookHairOutline,
 'M55.5 75.1Q57.5 80.6 56.2 88.4L53.1 100L50.6 109.1L48.6 113.9L49.1 110.5Q50.3 104 52.6 97Q55.9 86.8 55.5 80.4Z',
 'M57.4 77.6Q59 85.6 55.6 95.4L52.7 105.3L51.1 109.1L52.3 102.5L55.1 93.7Q58 86.3 57.4 80.9Z',
 'M57.1 82.9L56.7 86.3L55.8 88.9L56.1 85.1ZM53.9 98.1L53.3 101.5L52.6 103.4L52.6 101Z',
 'M55.4 90.1L54.5 93.7M50.7 108.9L49.6 112.3',false);
const frontRightR8=copperLock8('right-face-framing',
 'M82.9 71.7Q85.4 77.8 84.4 85.2Q83.3 95.9 82.3 103.9Q81 113.7 83.1 123.7Q84.2 132.6 80.1 137.9Q81.9 128 79.9 119.5Q78.3 110.4 79.7 101.7L81.7 86.1Q82.6 78.5 82.9 71.7Z',
 'M82.3 84.3Q81.8 94.3 80.7 102.2Q79.5 111.5 81.3 121.8L81.5 130.7L80.3 134L80.8 128.3L79.3 116.6Q78.7 109.6 79.9 101.1Z',
 'M83.8 80.3Q84.9 86.3 83.1 96.9Q81.1 109.1 82.6 117.6L82.8 125.6L82 129.2L82 122.6Q79.8 112.3 81.7 100.5L83 90Z',
 'M83.4 86.9L83.3 90.7L82.4 93.8L82.7 90ZM81.8 105.5L81.6 110.4L81.9 114.4L81.1 112.2L81.1 108.4Z',
 'M82.4 96.8L81.8 100.3M81.7 118.7L82.1 123.7',false);
const hairFrontR8=await materialPixels('r8-authored-side-part-and-framing',scalpR8+frontLeftR8+frontRightR8);

// R02/R03/R05 supply the compact palm/short grouped-finger grammar only.
// Book and gathered-skirt contact are newly authored for this character.
const leftHandR8=await continuousSkinEdge('r8-compact-book-palm',
 p('M57.3 112.5Q56.4 111.2 56.5 109.5L57 106.8Q57 105.3 57.8 105.3Q58.5 105.6 58.6 107.2L58.8 108.1L61.4 106.2Q62.4 105.7 62.8 106.4Q63.2 107.1 62.2 107.9L60.8 109L63.1 108Q64 107.8 64.4 108.5Q64.6 109.2 63.7 109.7L61.6 110.6L63.1 110.4Q64 110.5 64.1 111.1Q63.9 111.8 62.9 112L60.7 112.4Q60.2 113.9 58.9 113.8Z',k.mid,k.ink,.6)+
 p('M57.7 108.3Q58.6 109.6 59.7 109.8L61.5 108.8L60.9 110.5L59.9 112L58.1 112.2L57.3 110.7Z',k.light)+
 p('M58.1 112.1L59.9 112.1L60.7 111.8L60 113L58.9 113.4Z',k.shade)+
 l('M60.6 108.4L61.8 107.7M61.5 110.5L62.7 110M58.1 108.7L58.2 110.2',k.shade,.5));
const rightArmOutlineR8='M80.6 95.3C83.1 95 84.7 98 85.6 102.2C86.6 107.5 88.1 111.1 89 115.3C89.4 117.6 90.2 119.7 90.1 121.9C89.8 125.1 89 128.2 88.8 131.7L88.9 134Q89 135.2 90.2 136.1Q91.5 137.2 91.6 138.7Q91.5 140.1 90.6 140.4Q89.8 140.4 89.5 139.5L88.5 137.8L88.7 139Q88.6 139.9 87.9 139.8Q87.2 139.6 87 138.6L86.5 137.5Q85.8 138.4 85.1 138Q84.5 137.6 84.9 136.7L86.2 135.2Q86.7 134.5 85.6 132.7C85.1 130.4 85.4 126.8 85.6 123.2Q85.9 119.6 84.9 117C83.7 113.1 82.4 109.7 81.6 106Q80.9 103.3 79.5 101.4C78.4 98.4 79.3 95.7 80.6 95.3Z';
const rightHandPaintR8=p('M86.4 133.2Q87.2 133.5 87.7 133L87.8 134.8L89.2 136.3L90 138L89 137.5L87.8 135.9L86.6 135.1Z',k.light)+
 p('M86.8 136.1L87.8 136.9L88.4 138.4L87.7 138.3L86.9 137.3Z',k.shade)+l('M85.3 136.9L86.1 136.1M89.5 138L90.2 139.1',k.shade,.5);
const rightArmInnerR8=rightArmR7Drawing.slice(rightArmR7Drawing.indexOf('/>')+2);
const rightArmHandR8=await continuousSkinEdge('r8-continuous-arm-compact-cloth-pinch',p(rightArmOutlineR8,k.mid,k.ink,.65)+'<defs><clipPath id="claude-r8-arm-interior"><path d="'+rightArmOutlineR8+'"/></clipPath></defs><g clip-path="url(#claude-r8-arm-interior)">'+rightArmInnerR8+rightHandPaintR8+'</g>');
const rightArmR8='<defs><clipPath id="claude-r8-arm-before-wrist"><path d="M0 0H140V133H0Z"/></clipPath></defs><g clip-path="url(#claude-r8-arm-before-wrist)">'+rightArmHandR8+'</g>';
const rightHandR8='<defs><clipPath id="claude-r8-hand-after-wrist"><path d="M0 133H140V226H0Z"/></clipPath></defs><g clip-path="url(#claude-r8-hand-after-wrist)">'+rightArmHandR8+'</g>';
const bookContactR8=q('M57 110.9Q57.7 113.4 59.3 114Q60.9 114 62.5 112.5L63.8 111.8L63.8 112.8Q60.9 115 59 115Q57.1 114.2 56.9 112Z','#2c211b');
const skirtContactR8=q('M86.5 136Q87.9 135.6 89 136.8L89.9 139L88.5 138.3L87.6 137.3L86.5 137Z','#9f8677');
const bodyR8=g('r8-native-legs-retained',bareLegs)+g('r8-r7-trunk-retained',torsoR7)+g('r8-r7-arms-retained',leftArmR7+rightArmR8)+diagnosticSeparatesR7+g('r8-hand-contact',leftHandR8+rightHandR8)+g('r8-head',head);
const topArmsR8=await materialPixels('r8-sleeve-volume-r7-retained',sleevesR7+cuffRufflesR7)+g('r8-compact-grip-hands',leftHandR8+rightHandR8);
const propR8=await materialPixels('r8-book-contact',prop+bookContactR8);
const bottomR8=await materialPixels('r8-dress-contact',skirtR7+skirtRuffleTiers+skirtPanels+pinchedSkirtR7+g('r8-embroidery-retained',embroidered)+hemR7+skirtContactR8);


// R9: one perimeter per shoulder-elbow-wrist-palm, with clipped inner pigment
// surfaces. Hands are visibility crops of those same complete arm surfaces.
const leftArmOutline9='M57.2 95.3C54.9 95.7 53.7 99.3 52.7 103.3L46.4 114.6C44.9 117.8 45.6 120.9 48.6 122C51.3 122.9 54.4 119.4 56.6 117.2L60.7 112.4L62.9 112Q63.9 111.8 64.1 111.1Q64 110.5 63.1 110.4L61.6 110.6L63.7 109.7Q64.6 109.2 64.4 108.5Q64 107.8 63.1 108L60.8 109L62.2 107.9Q63.2 107.1 62.8 106.4Q62.4 105.7 61.4 106.2L58.8 108.1L58.6 107.2Q58.5 105.6 57.8 105.3Q57 105.3 57 106.8L56.5 109.5L51.5 114.6L56.7 103.5Q60.6 96.1 57.2 95.3Z';
const rightArmOutline9='M80.6 95.3C83.1 95 84.7 98 85.6 102.2C86.6 107.5 89.7 111.6 91.1 116.3C92 119.3 90.5 123.7 89.1 126.5L87.1 131Q86.2 133.2 87.5 135Q89.3 136 90.1 137.3Q91.1 138.5 90.6 139.7Q89.7 140.3 89.1 139.1L88.1 137.5L88.4 138.9Q88.3 139.7 87.6 139.6Q86.9 139.3 86.6 138.4L86.1 137.3Q85.4 138.3 84.7 137.8Q84.1 137.4 84.6 136.6L85.7 135.1Q86.1 134.4 84.5 132.6C84 130.3 85.4 126.3 86.1 122.7Q87.1 119.4 85.9 116.5C83.7 113.1 82.4 109.7 81.6 106Q80.9 103.3 79.5 101.4C78.4 98.4 79.3 95.7 80.6 95.3Z';
const leftArmPlanes9=
 p('M55.9 98.4Q54.7 104.7 51.6 110.7L48.8 116.4Q48 118.1 49.5 119.3Q51 119.5 53.5 117.5L58.1 112.8L59.5 111.4L59 113.7Q54.7 119.5 50.6 120.6Q47.6 121.1 46.9 118.1Q47.3 114.6 49.5 111L54.1 101Z',k.light)+
 p('M47.8 115.8Q46.7 118 48.1 120.1Q49.9 121.2 52.3 119.3L54.8 117.4L54 119.1Q51 122 48.8 121.2Q46.2 120.3 46.5 117.8Z',k.shade)+
 p('M55.6 113.4L58 110.9L58.6 109.4L59.5 109.7L59.1 111.7L57.1 114.5L54.5 117.1L53.6 117.3Z',k.light)+
 p('M57.8 108.3Q58.7 109.6 59.9 109.9L61.3 109.1L60.6 110.9L59.8 112L58.4 112.4L57.3 111Z',k.light)+
 p('M58.5 112.4L60.2 112.1L60.7 111.8L60 113.2L58.8 113.4Z',k.shade)+
 l('M49.3 117.5Q50.3 118.4 51.7 117.8M60.7 108.3L61.7 107.8M61.7 110.4L62.8 110',k.shade,.5);
const rightArmPlanes9=
 p('M81.4 98Q83.4 100 84.2 103.7L85.5 108.8L86.8 112.5L86.1 112.8L84.3 109.6L82.6 104.4L81.1 101.6Z',k.light)+
 p('M87.6 112.5Q90.1 115.2 90 118.1Q89.9 121.2 88.3 123.5L87.4 123.9L88.3 121.5Q89.1 118.5 87.9 116.4Z',k.light)+
 p('M89.6 120.6Q89.3 124.1 87.6 127.1L86.7 130.4L85.5 131.8L85.6 129.5L86.5 126.3L88.2 122.8Z',k.light)+
 p('M85 116.1Q86.7 118.9 85.8 121.9L84.9 126.7L84.5 129.1L85.1 130.4L86.3 127.2L87.3 121.6Q88.1 119.8 86.6 117.1Z',k.shade)+
 p('M85.9 131.5Q86.5 131.8 86.7 132.6Q86.3 134.3 87.6 135.9L88.9 137.4L87.7 136.8L86.3 135.2L85.4 133.2Z',k.light)+
 p('M86.2 136.2L87.3 137L87.7 138.5L87.1 138.3L86.4 137.4Z',k.shade)+
 l('M86.6 117.4Q88.2 118.2 89 117.4M84.8 136.8L85.6 135.9M88.8 137.7L89.6 139',k.shade,.5);
async function completeSkin9(id,outline,planes){
 return continuousSkinEdge(id,p(outline,k.mid,k.ink,.65)+'<defs><clipPath id="claude-'+id+'-inside"><path d="'+outline+'"/></clipPath></defs><g clip-path="url(#claude-'+id+'-inside)">'+planes+'</g>');
}
const leftArmHand9=await completeSkin9('r9-whole-book-arm-hand',leftArmOutline9,leftArmPlanes9);
const rightArmHand9=await completeSkin9('r9-whole-skirt-arm-hand',rightArmOutline9,rightArmPlanes9);
const leftHand9='<defs><clipPath id="claude-r9-book-hand-visible"><path d="M55.3 103H67V115.2H58.7L55.3 111.8Z"/></clipPath></defs><g clip-path="url(#claude-r9-book-hand-visible)">'+leftArmHand9+'</g>';
const rightHand9='<defs><clipPath id="claude-r9-skirt-hand-visible"><path d="M0 132.7H140V226H0Z"/></clipPath></defs><g clip-path="url(#claude-r9-skirt-hand-visible)">'+rightArmHand9+'</g>';
const bodyR9=g('r9-native-legs',bareLegs)+g('r9-r7-trunk',torsoR7)+g('r9-complete-arms-and-palms',leftArmHand9+rightArmHand9)+diagnosticSeparatesR7+g('r9-head',head);

// Native white garment references have quiet pale outlines, a turning middle
// tone and deep but narrow creases. Keep subpixel pigment mixtures INSIDE the
// native raster instead of quantizing every internal fold into a hard patch.
async function clothSurface9(id,markup){
 const {data,info}=await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226">'+markup+'</svg>')).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 for(let i=3;i<data.length;i+=4)data[i]=data[i]>128?255:0;
 const svg=await toPixelSvg(await sharp(data,{raw:info}).png().toBuffer(),{title:'Claude R9 '+id+' · authored cloth volume at native resolution'});
 return g('r9-'+id,svg.replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,''));
}
const w9={edge:'#b29c89',deep:'#b8aaa0',shadow:'#ccbeb1',turn:'#e7d9c9',base:'#f4e8d8',light:'#fff8ed',cream:'#f8efe4',dark:'#332b2a'};
const blouse9=g('r9-blouse-rib-wrap',
 p('M65 85.7Q69.6 87.7 74 85.7L74.2 91.8L78 95.2L74.8 99L64 99L61 95.3L65 92Z',k.mid,k.ink,.65)+
 p('M65 86.6Q69.6 89.3 73.6 86.8L73.7 89.3Q69.9 91.5 65 89Z',k.shade)+
 p('M62.3 92.9Q69.7 94.8 76.3 92.8Q80.8 96 81.4 100.9L78.3 111.5Q76.7 116.8 78.4 122.7L77.7 126Q68.7 129.3 59.8 125.9Q62 118.7 60.5 112L58.2 100.2Q58.9 95.7 62.3 92.9Z',w9.base,w9.edge,.55)+
 p('M60.2 101Q63.6 103.8 63.6 107.1Q63.3 110 66.4 112.5L64.5 114.9Q60.9 111.9 60.6 108.7Z',w9.deep)+
 p('M77.9 101.6Q78.7 105.9 76.6 109.3L73.9 113.8L72.7 113.4L74.3 109.5L75.9 105.6Z',w9.shadow)+
 p('M64.2 99.8Q68.6 101.3 74.7 99.8L73.5 106.8L69.2 111L66.3 108.3L65.1 105.1Z',w9.light)+
 p('M61.5 110.9L64.2 112L66.5 114.2L64.2 115.3L62.2 113.3ZM75.5 111.5L78.6 108.8L77.4 113.4L74.4 115.5Z',w9.turn));
const corset9=g('r9-shaped-dark-corset',
 p('M59.5 112.8Q68.9 115.5 79.3 112.7C78.4 117.2 76.6 121.8 78.7 126.5Q73.5 130 67.3 129.9Q62.2 129.4 58.5 126.7C61.9 121.4 61.5 117.1 59.5 112.8Z',w9.dark,'#594137',.65)+
 p('M60.9 115L64.8 115.9Q65.6 120.2 63 126.8L60.7 126.6Q63.2 121.1 60.9 115Z','#785441')+
 p('M65.8 116.4Q69 117.2 72.3 116.5L71.9 123.9L68.1 127.4L65.2 127.1Q68.4 121.9 65.8 116.4Z','#57423b')+
 p('M76.3 115.7L78 115.2Q76.1 120.8 77.4 125.9L74.6 127.5Q75.9 122 76.3 115.7Z','#241f22')+
 p('M63.5 116h1.2v1.4h-1.2ZM63.4 122.7h1.2v1.4h-1.2ZM75.4 115.6h1.2v1.4h-1.2ZM75.5 122h1.2v1.4h-1.2Z',c.gold)+
 l('M61.6 124.9Q66 129.7 74.6 126.8',c.gold,.65)+
 p('M60.1 126.3Q68.5 129.3 77.3 125.5L78.2 126.8Q68.5 131.4 58.7 128Z','#241f22'));
const cape9=g('r9-folded-cape-collar',
 p('M64.3 91.8Q60.3 92.7 58 95.8L52.9 100.3L55.7 105.9L61.4 104.3L66.5 98.4L69.4 95.5Z',w9.base,w9.edge,.55)+
 p('M74.3 91.4Q79 92.7 83 96.8L87 102L84.7 106.3L79.2 104.9L72.1 96.8L69.4 95.5Z',w9.base,w9.edge,.55)+
 p('M58.1 99.9L63.9 95.4L67.5 95.8L64.5 98.3L60.1 102.5L55.9 104.1Z',w9.light)+
 p('M73.1 95L77.5 95.2L82.6 100.4L84.9 102.4L82.9 103.7L78.5 100.4Z',w9.light)+
 p('M56.1 104.3L60.3 103L64.1 100.3L61.3 104.7L56.3 106.4Z',w9.deep)+
 p('M79 102.6L83.3 104.7L85.8 103.3L84.5 106.7L80.2 105.9Z',w9.deep)+
 p('M67.3 96.9L71.2 97L74.4 107.7L70.5 110.6L65.6 108.6Z',w9.dark,'#735444',.5)+
 l('M66.6 107.8L70.2 109.8L73.6 107.4',c.gold,.55)+
 p('M64.5 89.4L65.8 88.2L68.1 89L70 88.4L72 88.9L74.5 88L75 91.1L73.7 93.1L71.7 92.2L69.6 93.1L67.6 92.5L65.2 93.1Z',w9.light,w9.edge,.5));
const jabot9=g('r9-overlapping-jabot',
 p('M65.3 100Q68.8 102 72.7 100L74.1 103Q72.9 104.9 70.9 104.1L68.8 105.1L66.2 104.1L64.6 102.6Z',w9.cream,w9.edge,.45)+
 p('M66.6 103.7Q69.4 105.4 72.2 103.6L73.1 106Q71.6 107.8 69.8 106.8L67.9 107.8L66.1 105.7Z',w9.base,w9.edge,.45)+
 p('M67.9 107Q69.7 108.3 71.5 106.9L72.4 109L70.6 111L68.4 110.4L67.3 108.5Z',w9.light,w9.edge,.45)+
 p('M66.5 102.8L68.4 103.8L70.1 103.1L69.3 104.4L67.8 104.5ZM68.5 106.2L70.1 106.8L71.2 106.1L70.5 107.2L69.2 107.4Z',w9.shadow));
const sleeveBags9=g('r9-shaped-cloth-elbow-bags',
 p('M58.8 95.7Q54.6 95.6 52.3 100.1L47.6 110.5Q45.1 114.5 44.9 117.8C45.1 121.3 47.3 123.3 50.7 123.2Q55.4 122.7 59.1 117.1L62 112.3L59.7 109.5L57.4 110.1Q54.4 114.6 51.3 117L53.4 111.4L59.9 102.7Z',w9.base,w9.edge,.55)+
 p('M49.4 109.8Q46.5 114.2 46.3 117.9Q46.5 121.1 49.8 121.9Q52.5 121.7 56.2 118.1L57.7 117.7Q54.3 122.5 50.4 123.1Q45.2 122.8 45.1 118.9Q45.7 113.5 49.4 109.8Z',w9.deep)+
 p('M51.9 105.1L54.7 101.3L54.4 105.1L50.6 112.5Q48.8 115.4 48.9 117.9Q50 119.1 51.7 118.3L54.2 116.8Q52.8 119.5 50.3 120.1Q47.4 120.1 47.7 116.5L49.8 111.4Z',w9.light)+
 p('M53.3 116.8L56.6 113.1L58 111.7L59 112.4L56.3 116.4L53.8 118.7L51.8 119.3Z',w9.turn)+
 p('M81 97.5C85 97.1 86.7 100.3 88.1 105.2C88.9 109.1 92.7 113.4 93.1 116.8C94 121.7 90.5 127.9 88.4 131.2L88.8 133Q86.7 134.5 84.6 134.3L82.6 133.6L82.8 130.8C83.6 126.5 85.9 122.1 85.3 119.1L82 113.1L79.5 104Z',w9.base,w9.edge,.55)+
 p('M83 104.4Q86.9 111.3 87.2 116.9Q87.6 120.8 85.7 124.7L84.1 130L83.2 132.6L84 127.1L85 122.5Q85.6 119.2 84.5 116.5L82.8 111.4Z',w9.deep)+
 p('M84.8 101.5Q87 104 87.2 107.3Q88.3 112.1 90.3 115.1Q91.7 117.1 91.1 119.5L89.9 120.5Q89.9 117.7 88.3 115.9L86.1 112L85.3 107.4Z',w9.light)+
 p('M88.1 118.7Q90.2 120.1 92.3 118.8L91.3 121.9L89.8 123.4L87.6 122.9L87 121.5Z',w9.shadow)+
 p('M90.3 124.1L88.8 128.1L87 130.8L84.9 132.7L85.1 130.8L86.8 128.9L88.2 125.6Z',w9.light)+
 p('M84.8 129.1L86.5 130L88 129L87.3 131.1L85.8 132.4L84.6 131.5Z',w9.shadow)+
 l('M47.4 117.9Q49.2 119.6 51.2 118.8M87.6 120.6L89.6 121.6M85 132L86.8 131.3',w9.edge,.45));
const cuffs9=g('r9-cuff-compression',
 p('M55.9 110.5L57.7 111L59.2 110L60.6 110.7L62.3 112.4L61.4 114.3L59.8 114L58.7 115L57.2 113.9L55.4 114Z',w9.light,w9.edge,.45)+
 p('M82.9 132.2L84.4 131.6L86 132.4L88 131.8L89.5 133.8L88.4 135.5L86.8 135L85.4 135.7L84.3 134.7L82.7 135Z',w9.light,w9.edge,.45)+
 p('M56.7 111.4L57.9 111.6L58.4 113.5L57.4 113.8ZM60.1 111.1L61.3 112.8L60.8 113.7L59.9 112.9ZM83.8 132.8L84.7 132.4L85.3 134.4L84.3 134.8ZM86.6 132.8L87.7 132.5L88.5 134.2L87.4 134.6Z',w9.shadow));
const topBodyR9=await clothSurface9('body-cloth',blouse9+corset9+cape9+jabot9+normalFlower(69.3,96.8,3.8));
const topArmsR9=await clothSurface9('sleeve-fold-volume',sleeveBags9+cuffs9)+g('r9-visible-hands-from-whole-arms',leftHand9+rightHand9);

const innerSkirt9=g('r9-fanned-inner-dress',
 p('M60.7 125.9Q69.2 128.1 78 125C82.3 137.8 88.2 151.7 92.9 168.1Q99.6 186.7 108.8 196.5Q105 200 99.6 198.7Q94.7 200.8 90.6 198.5Q85.8 199.3 80.9 197Q75.5 198.7 71.3 196.7Q65.8 199.3 61.3 198Q55 199.9 50.1 198.8Q43.8 201.4 37.6 198.4Q44.1 181.4 48.7 164.1C51.4 149.3 55.4 136.5 60.7 125.9Z',w9.base,w9.edge,.55)+
 p('M62.9 130Q57.3 144.4 57.5 159.2Q57.3 175.3 50.5 195.6L53.7 197Q61 178.4 60.5 162.5Q59.2 144.8 65.1 131.7Z',w9.light)+
 p('M65.5 131.4Q61.6 146.2 64.6 160.8Q67.5 178 61 197L64 197.6Q71.1 178.6 67.5 161.8Q64.8 146.2 68.8 132.8Z',w9.shadow)+
 p('M68.7 132.2Q65.4 146.2 69.3 163.7C72.3 177 72.9 187 68.4 196.8L72.5 196.3Q77.1 183.6 72.2 166.2Q68.3 148.8 71.8 133Z',w9.light)+
 p('M75 132.4Q73.2 146.4 78 162.9Q83.5 181.2 79.5 196.4L82.3 197Q87.5 181.7 81.4 162.9Q76.4 147 78 134Z',w9.shadow)+
 p('M78.7 136.1Q78.5 147.3 83.1 160.9Q88.3 177.5 91.1 192.7L94 196.2L92.7 188.5Q90.9 174.6 86 161.1Q81.8 148.9 80.4 139.4Z',w9.light)+
 p('M56.7 149.6Q53.6 163.8 52.1 175.8L47.8 195.9L45.1 197.3Q49.2 182.7 50.2 172.6Q51.8 160.7 56.7 149.6Z',w9.shadow)+
 p('M63.1 162.8Q64.7 176.4 59.8 189.9L58.2 196.4L60.8 196.5Q66.2 180.7 64.8 172.4Z',w9.deep)+
 p('M79.7 166.2Q82.8 182.3 78 196.4L80.8 196.4Q86.2 181.4 81.3 170.8Z',w9.deep)+
 p('M88.8 176.1Q92.2 188.2 98.6 197.4L101.4 197.8Q94.1 187.2 91.3 179.7Z',w9.turn));
const darkPanels9=g('r9-overdress-dark-panels',
 p('M60.5 126.2Q54.7 143.2 51.6 162.4Q47.9 182.4 39.2 196.1Q43.1 200.2 49.5 198.3Q56.3 183.2 58.9 164.6Q59.3 146.8 65.2 129Z','#352b29','#604538',.6)+
 p('M76.6 126.1Q82.6 140 87.9 157.1Q93.5 179 107.1 195.4Q102.5 199.6 96.3 197.5Q86.2 181.8 82.4 162Q78.7 144.8 73.3 129Z','#2c2628','#604538',.6)+
 p('M55.9 149.4Q53 166.8 49 180.1L43.7 194.9L46.8 196.3Q53.5 181.9 56 166.6L57.4 155.6Z','#60463a')+
 p('M88.1 165.1Q91.3 181.9 100.3 194.1L103.7 195Q96.2 185 92.8 174.3Z','#5e443b')+
 l('M60.7 131.1Q56.5 148 54.9 157.2M49.5 183.9L45.2 194.1L48.4 196M85 148.5L87.9 157.7M96 186.6L101.6 194.8L104.5 195',c.gold,.7));
const liftedIvoryPanels9=g('r9-overdress-thickness',
 p('M62.6 129.5Q57.8 145.5 55.7 157.8L48.7 174.4Q55.9 175.7 61.8 170.3L63.4 149.5L67.1 130.6Z',w9.deep)+
 p('M61.9 128.3Q57.6 144.5 54.7 156.4L47.4 172Q54.5 173.9 60.5 168.5L61.9 147.8L66.8 130Z',w9.base,w9.edge,.5)+
 p('M59 140.2Q56.6 150.7 54.2 157.7L50.4 169.7L52.2 169.1Q58.3 155.3 59.1 146.4Z',w9.light)+
 p('M59.2 151.6L58.3 162.5L55.6 169.8L59.9 167.7L60.6 158.1Z',w9.shadow)+
 p('M76.4 129Q81.5 134.3 88.8 135.7L90.4 138.8Q88.8 147.4 94.5 158.2L102.2 174.1Q94 174.1 85.5 167.4Q80.6 158.2 79.5 147.5L73.5 130Z',w9.deep)+
 p('M76.7 128Q82.1 133 88.1 134.8L89.2 137.8Q87.1 145.6 92.8 156.7L100.4 172.2Q92.2 171.7 84.8 165.5Q80.6 157.5 79.1 146.3L73.6 129Z',w9.base,w9.edge,.5)+
 p('M88.2 137Q85.3 145.2 90.8 153.5L96.3 164.7L94.2 162.4L89.3 154Q84.2 145.8 86.5 137.4Z',w9.deep)+
 p('M89.2 139Q88.5 145.8 93.3 153.1L95.8 159L94.3 157.8L90.2 151.6Q86.7 145.2 89.2 139Z',w9.light)+
 p('M80.2 135.2L81.7 143.5L84.8 149.6L83.8 143.4Z',w9.light)+
 l('M49.5 171Q54.4 172.1 59.9 168.3M86 165.9Q92.7 171.3 99.1 171.5',w9.light,.55));
const orangeDrape9=g('r9-folded-copper-drape',
 p('M71.6 128.8Q75.5 130.4 79.2 129.3Q78.7 142.4 80.8 154.8C83.6 165.1 82.8 176.1 78.1 184.7L68.6 178.6Q72.8 161.9 70.6 146.3Z','#ce763e','#925132',.6)+
 p('M72.8 131.9Q75.1 133 76.9 132.1Q75.1 143.2 77.3 154.2Q79.4 165.4 76.6 178.8L71.2 176.7Q74.5 162.3 72.9 149.7Z','#e39450')+
 p('M77.8 133.7Q76.2 146.7 79.2 158Q81.3 168.5 77.3 179.6L74.6 178.3Q78.9 166.5 76.7 157.6Q74.9 147.2 77.8 133.7Z','#a85a35')+
 p('M73.7 136.5Q72.8 142.1 74.2 148.6L74.7 154.3L73.4 152Q71.6 143.6 73.7 136.5Z','#f3b675')+
 p('M77.8 160.2Q79.4 169 76.3 176.9L74.7 177.3L75.7 173.1Q78 166.7 77.8 160.2Z','#f0ae6d')+
 p('M69.8 178.2L77.6 183.5L79.7 179.6L78.4 184.7L77.5 186.1L68.6 179.7Z','#9b5030')+
 l('M70.2 178.1L77.1 182.4L79 179.3',c.gold,.65)+
 p('M78.2 131.1L79.3 131.3L81 137.6L80.3 142L79.1 140.8L79.8 137.1Z',c.gold)+
 p('M79.4 141L81.1 140.8L82 146.7L80.2 148.2L78.8 147.4Z','#cb803e',c.brown,.45));
const lowerRuffle9=g('r9-hem-fold-cavities',
 p('M38.5 195.8Q43.2 198.2 49.1 196.9Q55.1 198 61.5 195.6Q67 198 71.2 195.2Q76.6 197.6 81.1 195.5Q86.6 198.2 91.4 196.5Q98.2 199.2 106.7 195.4L109.1 199.5Q104.6 202.5 98.6 200.6Q93.5 203.1 89.7 200.5Q84.3 201.8 80.7 199Q76.1 201 71.6 198.7Q66.3 202.5 60.9 200.1Q54.5 202.7 49.8 200.8Q43.6 203.2 37 199.7Z',w9.base,w9.edge,.5)+
 p('M40 197.6L42.1 198.2L41.2 200.8L39.2 200.1ZM46.2 198.2L48.4 198L48.6 200.6L46.3 201.2ZM54.1 198.1L56.2 197.7L56.6 200.5L54.6 201.6ZM61.1 197.2L63.1 197.6L63.9 200.2L61.8 200.6ZM68.8 197.5L70.5 196.7L71.1 198.8L69.8 200.5ZM77 197.7L79.1 197.2L79.8 199.1L78.2 200ZM85.4 198.1L87.4 198.5L88.1 200.5L86.1 200.8ZM94.1 198.6L96.1 199.1L97.1 201.4L95.2 201.9ZM102.4 199L104.2 198.1L105.6 200.1L104 201.4Z',w9.deep)+
 l('M43.5 198.6L43.4 201.1M50.9 198.4L51.2 200.7M58.5 197.5L59.4 200.3M65.6 198L66.7 200.4M73.9 197L74.7 199.2M82.4 197.7L83.2 200.1M90.5 198.4L91.7 200.6M98.9 199.2L100.3 201.3',w9.light,.6));
const bottomR9=await clothSurface9('layered-skirt-volume',innerSkirt9+darkPanels9+liftedIvoryPanels9+orangeDrape9+g('r9-embroidery',embroidered)+lowerRuffle9);
const bookPressure9=p('M56.6 110.7Q57.2 113.5 59.1 114Q60.9 114 63.2 112.3L63.6 113Q61 115.4 58.9 115.2Q56.9 114.5 56.5 112.3Z','#35251b');
const propR9=await clothSurface9('book-pressure',prop+bookPressure9);

// The normal long hair fans into unequal solid bundles; no big hollow rings.
const leftHairFan9=g('r9-left-solid-fan',
 p('M53.4 77.1Q48.1 92.4 44.3 105.2C41.3 115.2 43.4 127.9 39.6 138.8Q37.4 147.3 32.9 151.9Q38.6 152.4 43.9 146.2L41.9 154.8Q49.1 150.5 52.9 139.1Q56.6 128.1 55 116.1Q58.2 100.5 57.4 86.4Z',h8.base,h8.ink,.6)+
 p('M50 91Q45.1 104.8 45.5 117.3Q47.8 129.8 43.5 140.6L38.8 148.3L36 150.5Q42.3 139.6 42.1 129.7L42.7 116.1Q42.6 105.4 47.3 96.4Z',h8.deep)+
 p('M53.1 89Q50.6 101 49.8 113.9Q51.9 128.9 47.2 139.8L44.2 145.4L45.3 139.6Q49.1 128.8 47.7 117.1Q47.6 102.5 51.2 93.4Z',h8.mid)+
 p('M50.8 102.3Q49.3 109.2 50.3 116.4L50.1 122.4L49.2 118.6Q48 110.2 50.8 102.3Z',h8.light)+
 p('M48.2 128.6Q47.9 137.8 43.5 143.4L43.1 141.7L45.5 137.7Z',h8.light)+
 p('M44.4 114.8Q40.7 124 35.6 132.5L30.4 139.8Q32.6 131 38.3 123.7Z',h8.base,h8.ink,.5)+
 p('M39.9 124.4L35.7 132.4L32.2 136.7L33.9 132.2Z',h8.mid));
const rightHairFan9=g('r9-right-solid-fan',
 p('M86 77.9Q90.6 94.5 98.9 110.1C105.2 122.5 109.6 140.3 102.1 151.9Q97.6 159 89.3 161.2Q96.2 152.4 95 141.7Q93 154.4 83.3 162.4Q87.9 150.7 84.8 136.1L80.8 115.5Q78.9 99.2 81.8 87.5Z',h8.base,h8.ink,.6)+
 p('M84.2 90.8Q82.2 106.6 86.7 121.6L90.4 136.8Q93.7 150.4 86.6 158.6L84.8 160.1Q88.5 151.4 85.7 139.2L82.2 123.6Q79.7 109.8 81.3 99Z',h8.deep)+
 p('M87.1 91.5Q89.1 104.8 94.3 117.2Q99.7 129.5 98 142.4L95.3 151.4L93.1 154.2Q96.1 146.2 95.9 138.3Q96.1 127.1 91.9 117.9Q87.3 105 87.1 91.5Z',h8.mid)+
 p('M92.4 112.3Q95.9 119.6 96.9 126L96.6 131.4L95.8 127.6Q94.5 118.5 92.4 112.3Z',h8.light)+
 p('M97.2 139.9Q96.6 147.1 92.5 152L92.8 149.8L94.7 145.8Z',h8.light)+
 p('M97.6 112.2Q106.9 128.5 105.9 140.7L103.6 147.5L99.4 152.7Q103.2 144.5 102.5 136.9Q102.2 124.1 97.6 112.2Z',h8.shade)+
 p('M101.1 122.2Q105.4 131.1 104.5 138.1L103.6 142L103.5 137.3Q103.7 129.4 101.1 122.2Z',h8.mid));
const hairBackR9=await clothSurface9('solid-copper-hair-fans',copperBackR8+leftHairFan9+rightHairFan9);
const hairFrontR9=await clothSurface9('side-part-copper-locks',scalpR8+frontLeftR8+frontRightR8);


// R10 selective distal forearm/wrist/heel volume. The shoulder and elbow retain
// R9's accepted direction; no whole-arm dilation or separate palm cap is used.
const rightArmOutline10='M80.6 95.3C83.1 95 84.7 98 85.6 102.2C86.6 107.5 89.7 111.6 91.1 116.3C92 119.3 90.5 123.7 89.1 126.5C88.2 128.5 88.1 131.3 88.6 133.5Q88.9 135.1 90.2 136.1Q91.8 137.1 91.7 138.7Q91.5 140.1 90.7 140.3Q89.8 140.5 89.3 139.5L88.2 137.7L88.7 139.1Q88.9 140.1 88.1 140.3Q87.4 140.4 86.9 139.5L85.9 137.9Q85 139.3 84 138.5Q83.2 137.8 84.1 136.4Q84.9 135.7 84 134.4C83.3 132.4 83.7 129.8 84.8 127.3L86.1 122.7Q87.1 119.4 85.9 116.5C83.7 113.1 82.4 109.7 81.6 106Q80.9 103.3 79.5 101.4C78.4 98.4 79.3 95.7 80.6 95.3Z';
const leftPressurePlanes10=
 p('M55.1 114.6Q56.6 112.4 58.2 111.1Q59.3 110.5 60.2 111L59.1 112.7Q57.8 114.1 56.1 115.7L54.8 116.2Z',k.light)+
 p('M56.9 112.1Q57.9 112.6 59 112.5L60.4 112L59.9 113.3L58.5 114.1L57.2 113.5Z',k.shade)+
 l('M59.6 109.7L60.5 109.1M60.9 111L62.3 110.7',k.shade,.5);
const heelPlanes10=
 p('M85.3 129.2Q87.1 129.4 87.3 130.8L87.5 133Q87.4 134.5 88.4 135.4L89.9 137L90 138.3L88.8 137.8L87.4 136.1Q85.3 135.9 84.9 134.3Q84.3 132.1 85.3 129.2Z',k.light)+
 p('M84.3 135.3Q85.4 134.9 86.4 136.1L87.4 138.5L86.7 139.3L85.5 137.3L84.2 138.3L83.8 137.6Z',k.shade)+
 p('M88.2 135.5Q89.3 136.2 89.9 137.5L90.6 138.9L90 139.1L88.9 137.8Z',k.light)+
 l('M85.3 136.4Q86.3 135.7 87.3 136.6M88.4 137.7L89.1 139',k.shade,.5);
const leftArmHand10=await completeSkin9('r10-book-arm-hand-pressure',leftArmOutline9,leftArmPlanes9+leftPressurePlanes10);
const rightArmHand10=await completeSkin9('r10-full-distal-arm-and-heel',rightArmOutline10,rightArmPlanes9+heelPlanes10);
const leftHand10='<defs><clipPath id="claude-r10-book-hand-visible"><path d="M55.3 103H67V115.2H58.7L55.3 111.8Z"/></clipPath></defs><g clip-path="url(#claude-r10-book-hand-visible)">'+leftArmHand10+'</g>';
const rightHand10='<defs><clipPath id="claude-r10-skirt-hand-visible"><path d="M0 132.6H140V226H0Z"/></clipPath></defs><g clip-path="url(#claude-r10-skirt-hand-visible)">'+rightArmHand10+'</g>';
const bodyR10=g('r10-native-legs-unchanged',bareLegs)+g('r10-trunk-unchanged',torsoR7)+g('r10-complete-skin-arms',leftArmHand10+rightArmHand10)+diagnosticSeparatesR7+g('r10-head',head);

// Clear material hierarchy is drawn at the actual cuff/crease/turned lip.
// These are local faces and contact depths, not a sharpen/blur operation.
const sleeveDepth10=g('r10-sleeve-bag-and-cuff-depth',
 q('M89.1 118.8Q91.2 119.3 92.2 118.1L91.9 120L90.2 121.2L88.4 120.5Z','#a38d7f')+
 q('M88.8 117.8L90.2 118.4L91.5 117.8L91 118.7L89.6 119Z',w9.light)+
 q('M86.6 123.9L87.2 125.4L86.3 128.5L85.1 130.9L84.2 131.6L84.6 129.8L85.8 126.4Z','#baa593')+
 q('M84 132.7Q85.8 133.4 88 132.4L89.1 133.3L88.3 134.1Q85.9 135 83.9 133.7Z','#947d6d')+
 q('M83 133.4L83.8 133L84.8 135L84 135.5L83.2 134.9ZM87.3 133.6L88.3 133L89.2 134.4L88.5 135.2L87.8 134.6Z',w9.light)+
 q('M46.3 118Q47.9 120.4 50.5 120L51.8 119.1L51.2 120.6L49.7 121.5L47.2 121L46.3 119.8Z','#a78f7f')+
 q('M47.4 117.2L48.4 118.1L50.1 118.4L49.3 119L47.8 118.7Z',w9.light)+
 q('M55.8 111.2L57.1 111.8L57.7 113.8L56.8 114.1L55.9 113.3Z','#a18a78')+
 q('M58 113.3L58.8 113.8L59.3 114.6L58.3 114.6L57.7 114Z',w9.light));
const capeDepth10=g('r10-cape-and-jabot-fold-lips',
 q('M55.6 104.2L60 102.9L62.7 101.1L61.2 103.7L57.1 105.6L56 105.8Z','#ac9583')+
 q('M79.2 103.6L83.2 105L85.5 103.8L84.6 105.8L82.8 106.3L80 105.2Z','#a78f7f')+
 q('M66 103L67.6 104.3L69.2 104L68.5 104.9L67 104.9ZM68 106.4L69.4 107.3L70.6 106.8L70 107.9L68.7 108Z','#b8a18e')+
 q('M65.5 101.2L66.7 102.3L68.1 102.2L67.2 102.9L66.1 102.6ZM68.2 108.5L69.2 109.4L70.4 109L69.7 110L68.8 109.8Z',w9.light));
const topBodyR10=await clothSurface9('r10-bodice-layer-depth',blouse9+corset9+cape9+jabot9+normalFlower(69.3,96.8,3.8)+capeDepth10);
const topArmsR10=await clothSurface9('r10-sleeve-layer-depth',sleeveBags9+cuffs9+sleeveDepth10)+g('r10-hands-cropped-from-complete-arms',leftHand10+rightHand10);
const skirtDepth10=g('r10-skirt-peaks-valleys-and-thick-lips',
 q('M64.7 136Q62.4 145.6 63.2 152.3L64.5 156.1L64.7 151.4Q63.8 143.7 66 137.6Z','#baa694')+
 q('M61.2 142.4Q59.2 150.5 59.6 157.2L60.5 161.8L61 158Q60.3 150.9 62.4 144.2Z',w9.light)+
 q('M66 169.2Q67.5 179.6 63.1 190.4L62.6 194.4L64.4 191.5Q69 180.5 67.4 172.8Z','#b19b88')+
 q('M70 172Q72.5 181.4 69.3 190.6L68.4 193.9L70 192.5Q74.1 181.8 71.6 175Z',w9.light)+
 q('M80.3 171.4Q82.7 183 79.6 193.6L79.3 196.5L81 194.8Q85.2 183.9 82 175.1Z','#b7a18d')+
 q('M49 171Q54.2 172.6 60 168.2L60.2 169.7Q54.9 174.1 49.4 172.8Z','#9f8775')+
 q('M50.1 170.9L53.6 171.2L57.8 169.5L57.2 170.3L53.7 172L51.2 171.8Z',w9.light)+
 q('M86.1 165.4Q92.4 170.3 99.9 171.6L100.8 173.2Q92.9 172.9 86.1 167.1Z','#a18b79')+
 q('M87.2 165.9Q92.1 169.5 97.3 170.7L98 171.4Q92.6 170.7 88 167.6Z',w9.light)+
 q('M77.8 155.1Q80 165.1 77 175.6L75.9 177.6L76.2 174.4Q78.5 165.9 76.8 159.4Z','#9e502c')+
 q('M73.2 151.8L74.6 155.8L75.2 160.8L74.2 162.7L73.8 158.7Z','#f4bc79')+
 q('M70.2 178.2L76.8 182.5L78.6 180.4L78.3 182L77.1 183.3L69.6 179Z',c.gold)+
 q('M40.5 198.5L41.6 198.7L41 200.6L40.2 200.1ZM47.3 198.7L48.3 198.5L48.4 200.4L47.5 200.8ZM55.1 198.4L56 198.2L56.2 200.5L55.4 201ZM62 198L63 198.2L63.7 200L62.8 200.2ZM69.6 197.8L70.4 197.4L70.9 198.9L70.2 200ZM78 198L78.8 197.8L79.5 199L78.7 199.7ZM86.4 198.5L87.2 198.8L87.9 200.2L87 200.4ZM95.1 199.4L95.9 199.4L96.8 201.1L96 201.5ZM103.2 199.1L104 198.9L105.3 200.2L104.5 200.9Z','#a28b78')+
 q('M43.4 199L44.2 199.1L44 201ZM51.1 198.7L51.8 198.9L52 200.6ZM58.6 198.1L59.3 198L60 200.1ZM65.6 198.4L66.5 198.3L67 200.1ZM74.1 197.7L74.9 197.6L75.6 199.2ZM82.7 198.2L83.4 198.5L84 200ZM91 199L91.8 199L92.5 200.6ZM99.3 199.7L100.1 199.6L101 201.1Z',w9.light));
const bottomR10=await clothSurface9('r10-skirt-layer-depth',innerSkirt9+darkPanels9+liftedIvoryPanels9+orangeDrape9+g('r10-embroidery',embroidered)+lowerRuffle9+skirtDepth10);
const bookPressure10=q('M56.6 111.7Q57.2 113.8 59 114.4Q60.8 114.5 62.4 113L63 112.9L62.7 114Q60.4 115.6 58.8 115.1Q56.7 114.4 56.4 112.8Z','#2a1d18');
const propR10=await clothSurface9('r10-book-palm-pressure',prop+bookPressure9+bookPressure10);

// Loose curved locks with unequal ends and dark curl valleys. Small negative
// pockets belong to the turn; neither giant empty rings nor sealed leaf slabs.
const rootHair10=g('r10-copper-root-mass',
 q('M51.3 68.1Q47 55.5 54 48.1Q61.6 41 69 42.7Q82.8 41.4 89.1 52Q94.2 63 89.5 79.3Q87.1 94.5 93.2 108.9L88.6 124.8L80.9 119.9L60.3 121.9L49 126.7Q43.4 113.7 47.9 98.2Z',h8.deep,h8.ink,.65));
const leftCurlOutline10='M53.7 80.3C50 90.8 49.6 103.3 45.5 113.8C42.6 121.1 37.4 124.8 37.7 131.5Q38.4 137.1 43.4 136.4Q40.6 140.3 36.3 138.4C31.5 135.1 32.9 128.7 36.2 124.2C40.3 118.4 41.5 109.5 43.1 101.8L47.5 89.7Z';
const leftCurl10=g('r10-left-free-curl',q(leftCurlOutline10,h8.base,h8.ink,.65)+
 '<defs><clipPath id="claude-r10-free-curl-inside"><path d="'+leftCurlOutline10+'"/></clipPath></defs><g clip-path="url(#claude-r10-free-curl-inside)">'+
 q('M48.7 94Q46.1 108.7 42.7 116.4Q37.1 124.3 35.6 130.5Q35.3 135.4 39 137.8L37.1 137.3Q32.9 134.3 34.8 128.4L40.4 118.9L44.1 106.4Z',h8.deep)+
 q('M47.8 105.1Q45.4 115.2 40.4 123.3Q37.7 128.7 38.3 132.3L40.1 134.6L38.6 134.4Q35.7 131.3 38.1 125.7L43.3 116.3Z',h8.mid)+
 q('M39.7 122.8Q36.2 128.3 37 131.8L36.3 132.8Q34.9 129 37.7 124.8Z',h8.light)+
 q('M38.2 134.1L39.4 135.1L41.1 135.7L40.5 136.5L38.8 135.7Z',h8.mid)+'</g>');
const leftLowerWave10=g('r10-left-shorter-wave',
 q('M56.9 84.7Q57.9 100.2 53.8 112.4C50.9 121.1 54.3 130.1 53 137.5C51.8 148.1 43.7 155.4 37.9 156.3Q45.6 149.1 46.6 140.5Q44.5 148.4 40.4 149.7Q43.7 141.1 44.3 135C43.7 123.5 47.6 112.9 49.8 102.3L51.8 87.9Z',h8.base,h8.ink,.6)+
 q('M51.7 100.1Q49.8 114.1 48.6 124.8Q48.6 133 49.5 139.2Q49.1 147 43.3 151.3L41.5 152.4Q45.7 146.9 45.9 140.5Q46.1 131.7 46.4 123.9L49.8 107.9Z',h8.deep)+
 q('M54.1 102.1Q51.9 112.3 50.9 121.2Q51.1 131.7 51.6 135.2L50.7 139L49.8 136.4Q48.7 125.6 50.9 117.3Z',h8.mid)+
 q('M51.7 118.3L51.6 122.9L52.1 128.8L51.2 130.2L50.5 125.7Q50.1 121.2 51.7 118.3Z',h8.light));
const rightCurl10=g('r10-right-loose-curl',
 q('M86.2 79.7C89.5 93.1 93 105.6 100.1 116.7C107.1 128.5 108.2 141.5 100.1 147.9Q96.4 151.1 92.8 148.9Q99.2 145.9 99.8 138.1C100.7 129.4 93.4 123.6 90.4 115.5Q84 101.1 82.7 86.1Z',h8.base,h8.ink,.65)+
 q('M86.3 92.1Q88.8 108.5 95.5 120.1C100.3 128.7 102.5 135.9 99.6 142.4L97.4 145.9Q103 141.6 103.2 135Q103 126.8 97.9 118.8Q91.2 106.8 88 95.8Z',h8.deep)+
 q('M92.7 106.7Q95.8 114.1 99.8 121.2C103 127.3 104.1 133 103.5 138.9L102.3 141.2Q102.9 134.5 100.7 128.3L97 120.3Z',h8.mid)+
 q('M99.6 121Q101.42 123.39 102.35 126.23L101.66 126.73L100.69 124.92ZM102.55 129.24Q103.22 130.72 103.32 131.79L102.73 133.13L102.35 131.55Z',h8.light)+
 q('M100.8 143.2L102.4 140.6L102.3 142.6L100.7 145.6L98.5 147.2L98.8 145.8Z',h8.mid));
const rightLowerWave10=g('r10-right-longer-wave',
 q('M98.9 123.8C104.6 135.8 103.6 149.6 94.7 157.1Q89.8 160.9 84 160.9Q92.8 154.1 93.8 144.7Q91.5 151.5 86.5 153.1C91.9 142.9 90.9 134.8 87.4 126.7L83.2 112.7L85.9 98.6Q87.2 113.1 93.3 124.8Q96 132 95.6 136.7Z',h8.base,h8.ink,.6)+
 q('M89.6 119.2Q93.3 131.2 94.9 139.2Q96.1 149.8 89.8 155.9L87.6 157.9Q94 155.1 97.8 148.6Q101 140.7 96.3 130.2Z',h8.deep)+
 q('M99 135.1Q101.4 144.2 96.4 152L92.6 156L90 157.4Q97.3 151.4 97.8 144L97.6 137.1Z',h8.mid)+
 q('M98.8 140.1L99 144.4L97.4 147.9L96.1 149.1L97.1 146L97.8 142.4Z',h8.light)+
 q('M89.1 137.8L90.5 140.8L89.9 145.3L88.6 147.2L89.1 143.4Z',h8.mid));
const hairBackR10=await materialPixels('r10-loose-curved-copper-bundles',rootHair10+leftLowerWave10+leftCurl10+rightLowerWave10+rightCurl10);
const crownValleys10=g('r10-side-part-depth',
 q('M64.8 45.3Q61.4 48.5 60.8 52.1L60.9 54.7L60.1 53Q59.7 48.7 63.3 46Z',h8.deep)+
 q('M70.2 48.2Q72.1 52.8 75.4 56.4L76.2 58.2L74.6 57.5Q71.3 53.8 70.2 50.8Z',h8.deep));
const hairFrontR10=await materialPixels('r10-side-part-and-framing',scalpR8+crownValleys10+frontLeftR8+frontRightR8);


// R11: a short, broad thenar/heel turn begins above the thumb roots. Wrist,
// palm and compact finger group still share one complete arm perimeter.
const rightArmOutline11='M80.6 95.3C83.1 95 84.7 98 85.6 102.2C86.6 107.5 89.7 111.6 91.1 116.3C92 119.3 90.5 123.7 89.1 126.5C88.2 128.5 88.1 130.6 88.4 132.2Q88.5 133.6 89.6 134.7C91 136 92.4 138 92.7 140.4Q92.6 141.6 91.8 141.8Q91.1 141.8 90.5 140.4L89.2 138.8L90 141.2Q90.2 142.3 89.3 142.5Q88.6 142.5 88.1 141.3L87.3 139.5L87.5 140.8Q87.4 141.7 86.6 141.5Q85.8 141.3 85.8 140.3L85.6 138.8Q84.7 139.4 84.1 138.8Q83.5 138.3 84.1 137.1L85 135.4Q84.9 134.8 84 133.4C83.3 131.4 83.7 129.8 84.8 127.3L86.1 122.7Q87.1 119.4 85.9 116.5C83.7 113.1 82.4 109.7 81.6 106Q80.9 103.3 79.5 101.4C78.4 98.4 79.3 95.7 80.6 95.3Z';
const heelPlanes11=
 p('M85.2 130.5Q86.7 130.3 87.4 131.4L87.8 133.2Q88 134.3 89.1 135.1L90.5 136.8L90.7 138.6L89.5 138L88 136.5Q86.3 136.2 85.2 135.1Q84.6 133.8 85.2 130.5Z',k.light)+
 p('M84.6 134.5Q86 133.9 87.7 135L89.2 136.5L88.5 137.4L86.8 136.4L85.8 136.9L84.6 136.2Z',k.shade)+
 p('M85.3 136.5Q86.2 136 86.8 137.1L87 138.4L85.8 138.5L84.8 137.7Z',k.light)+
 p('M88.1 137.2L89.7 137.8L90.2 139.2L89.5 139.4L88.5 138.4Z',k.shade)+
 l('M85.3 135.8Q86.6 135.3 87.6 136.1M89 137.1L90 138.1',k.shade,.5);
const bookHeelPlanes11=
 p('M55.8 113.5Q56.7 111.9 58 111.3L59.7 110.8L60.2 111.4L59.2 112.7L57.1 114.7L55.4 115.6Z',k.light)+
 p('M56.8 112.7L58.5 112.9L59.6 112.3L59.1 113.7L57.8 114.2L56.7 113.6Z',k.shade)+
 l('M60.5 109.8L61.7 109.1M59.6 111.8L60.9 111.4',k.shade,.5);
const leftArmHand11=await completeSkin9('r11-book-arm-and-heel',leftArmOutline9,leftArmPlanes9+leftPressurePlanes10+bookHeelPlanes11);
const rightArmHand11=await completeSkin9('r11-short-heel-thumb-turn',rightArmOutline11,rightArmPlanes9+heelPlanes10+heelPlanes11+p('M89.6 137.8L91.1 139.5L91.6 140.8L91 140.5L89.7 139.1Z',k.light)+p('M87.8 138.8L88.8 140.4L89.1 141.4L88.5 141.2L87.4 139.9Z',k.shade));
const leftHand11='<defs><clipPath id="claude-r11-book-hand-visible"><path d="M55.3 103H67V115.2H58.7L55.3 111.8Z"/></clipPath></defs><g clip-path="url(#claude-r11-book-hand-visible)">'+leftArmHand11+'</g>';
const rightHand11='<defs><clipPath id="claude-r11-pinch-hand-visible"><path d="M0 132.2H140V226H0Z"/></clipPath></defs><g clip-path="url(#claude-r11-pinch-hand-visible)">'+rightArmHand11+'</g>';
const bodyR11=g('r11-native-legs-unchanged',bareLegs)+g('r11-trunk-unchanged',torsoR7)+g('r11-whole-arm-palms',leftArmHand11+rightArmHand11)+diagnosticSeparatesR7+g('r11-head',head);

const cuffPressure11=g('r11-cuff-cavity-and-pressure',
 q('M55.8 111.6Q57.4 113 59.2 112.6L60.5 111.8L60.1 113Q58.3 114.7 56.6 113.5L55.7 112.9Z','#8f7766')+
 q('M55.7 112.8L56.5 112.7L57.3 114.6L56.4 114.8ZM59 113.4L60 112.9L60.5 113.7L59.9 114.7Z',w9.light)+
 q('M83.4 132.9Q85.7 134.1 88.6 132.6L89.3 133.4L88.6 134.3Q86.2 135.1 84 134Z','#856c5f')+
 q('M83.4 133.5L84.3 133.3L85.2 135L84.4 135.6L83.7 134.8ZM87.7 133.8L88.5 133.3L89.4 134.2L88.9 135.1L88.2 134.8Z',w9.light)+
 q('M89.6 120L91 119.8L91.5 119L91.3 120.7L90.2 121.4L88.8 120.8Z','#9a8272'));
const topBodyR11=topBodyR10;
const innerSkirt11=g('r11-turning-inner-pleats',
 p('M60.7 125.9Q69.2 128.1 78 125C82.3 137.8 88.2 151.7 92.9 168.1Q99.6 186.7 108.8 196.5Q105 200 99.6 198.7Q94.7 200.8 90.6 198.5Q85.8 199.3 80.9 197Q75.5 198.7 71.3 196.7Q65.8 199.3 61.3 198Q55 199.9 50.1 198.8Q43.8 201.4 37.6 198.4Q44.1 181.4 48.7 164.1C51.4 149.3 55.4 136.5 60.7 125.9Z',w9.base,w9.edge,.55)+
 p('M62.1 131.4C56.8 142.7 55.2 152.8 57.9 163.3C59.6 174.4 53.6 188.4 49.8 196.7L53.7 197.8C58.6 187.8 62 174.8 60.7 164.1Q58.3 146.4 65.1 134Z','#c8b9aa')+
 p('M61 135.5C57.1 146.9 58.6 155.7 60.3 164.4Q63.1 179.7 55.6 196.3L60.3 197.4Q67.2 180.8 64.1 164.2C61.5 152.2 63.9 141.8 67 132.4Z',w9.cream)+
 p('M62.1 141.3Q59.9 150.8 61.5 157.7L63.2 163.1L61.8 162.2Q58.6 154.5 60.6 146Z',w9.light)+
 p('M61.4 169.3Q63 179.3 57.5 189.6L55.8 193.9L58.3 192.4Q65.2 180.2 63.5 172.1Z',w9.light)+
 p('M65.3 133.2C61.7 145.6 63.6 157 66.2 169.6Q69.7 185.1 64 197.8L68.1 197.4Q73.2 185.1 70.1 172.2C66.6 159.6 65.7 146.9 69.1 134.1Z','#bcaa99')+
 p('M68.4 134Q65.7 147.6 69.5 161.4C73.6 175.5 74.3 187.2 69.8 196.4L74.7 196.1Q79.9 184.7 75.5 170.2Q70.7 153 72.4 135.1Z',w9.light)+
 p('M75.4 134.5Q73.4 148.4 78.7 161.5C83.3 172.7 85.2 184.4 80.3 196.4L83.7 197.3Q89.4 184.1 84.4 170.2C78.1 153.5 78.2 145.1 78.7 136.1Z','#c7b5a4')+
 p('M79.4 139.8Q78.4 149.8 84.2 162.9Q91.2 180 90.8 193.8L94.7 197.4Q94.4 180.2 87.8 165.1Q81.9 151.7 81.2 141.8Z',w9.light)+
 p('M87.8 173.7Q91.8 185.5 98.3 197.1L101.8 197.7Q94.9 185.9 91 177.2Z',w9.turn));
const orangeDrape11=g('r11-copper-fold-and-underturn',
 p('M71.6 128.8Q75.5 130.4 79.2 129.3Q78.7 142.4 80.8 154.8C83.6 165.1 82.8 176.1 78.1 184.7L68.6 178.6Q72.8 161.9 70.6 146.3Z','#d38345','#925132',.6)+
 p('M77.7 132.4C75.4 139.8 75.8 147.8 77.8 155.7C80.7 165.2 80.5 174.8 76.8 181.8L73.9 179.5C77.4 169.2 75.5 160.8 74.4 153.8C72.8 145.1 74.2 137.7 77.7 132.4Z','#a55732')+
 p('M73.1 133.7Q71.7 144 74.2 153.5L75.9 161.9L74.8 165.3Q73.8 157.2 72.1 151Q70.8 143.3 73.1 133.7Z','#edab64')+
 p('M74 138Q72.7 144.2 74.6 149.4L74.9 152.4L74.1 151.3Q71.8 145.1 74 138Z','#f8c682')+
 p('M78.3 157.9Q80.8 168.7 77.3 177.1L75.6 179.1L75.5 177L76.9 173.5Q79 166.4 77.7 161.5Z','#efac64')+
 p('M70 178L77.4 182.5L79.2 179.5L78.5 183.9L77.6 185.9L68.6 179.7Z','#934727')+
 q('M70.1 178.2L76.9 182.4L78.8 180.4L78.2 182.4L77.1 183.3L69.5 179Z',c.gold)+
 p('M78.2 131.1L79.3 131.3L81 137.6L80.3 142L79.1 140.8L79.8 137.1Z',c.gold)+
 p('M79.4 141L81.1 140.8L82 146.7L80.2 148.2L78.8 147.4Z','#cb803e',c.brown,.45));
const skirtContactAndLips11=g('r11-pinch-and-layer-cavities',
 p('M86.1 136.6L88.1 135.9L90.2 137.1L89.8 138.6L87.4 139.3L86.3 138.2Z',w9.base,w9.edge,.55)+
 q('M87 137L88.3 136.5L89.5 137.3L89.2 138.2L88.1 137.9Z',w9.light)+
 q('M85.4 138.2L86.5 137.4L87.6 138.8L87 139.7L85.8 139.2Z','#a28a77')+
 q('M49 171Q54.2 172.6 60 168.2L60.2 169.7Q54.9 174.1 49.4 172.8Z','#9f8775')+
 q('M50.1 170.9L53.6 171.2L57.8 169.5L57.2 170.3L53.7 172L51.2 171.8Z',w9.light)+
 q('M86.1 165.4Q92.4 170.3 99.9 171.6L100.8 173.2Q92.9 172.9 86.1 167.1Z','#a18b79')+
 q('M87.2 165.9Q92.1 169.5 97.3 170.7L98 171.4Q92.6 170.7 88 167.6Z',w9.light)+
 q('M65.4 148.2Q64.5 153.2 65.8 158.4L66.5 160.7L65.2 159.4L64.2 155.6L64.5 151.8Z','#ab947f')+
 q('M64.6 176.1Q65.1 183.5 61.6 190.5L60.7 193.9L62.3 192.8Q67.6 183.2 65.9 178.9Z','#ac947f')+
 q('M40.5 198.5L41.6 198.7L41 200.6L40.2 200.1ZM47.3 198.7L48.3 198.5L48.4 200.4L47.5 200.8ZM55.1 198.4L56 198.2L56.2 200.5L55.4 201ZM62 198L63 198.2L63.7 200L62.8 200.2ZM69.6 197.8L70.4 197.4L70.9 198.9L70.2 200ZM78 198L78.8 197.8L79.5 199L78.7 199.7ZM86.4 198.5L87.2 198.8L87.9 200.2L87 200.4ZM95.1 199.4L95.9 199.4L96.8 201.1L96 201.5ZM103.2 199.1L104 198.9L105.3 200.2L104.5 200.9Z','#a28b78')+
 q('M43.4 199L44.2 199.1L44 201ZM51.1 198.7L51.8 198.9L52 200.6ZM58.6 198.1L59.3 198L60 200.1ZM65.6 198.4L66.5 198.3L67 200.1ZM74.1 197.7L74.9 197.6L75.6 199.2ZM82.7 198.2L83.4 198.5L84 200ZM91 199L91.8 199L92.5 200.6ZM99.3 199.7L100.1 199.6L101 201.1Z',w9.light));
const bookPressure11=q('M56.4 112Q57.4 114.3 59.1 114.5Q60.8 114.6 62.4 113.3L62.9 113.2L62.5 114.3Q60.2 115.6 58.6 115.2Q56.7 114.6 56.4 113.1Z','#211916');
const propR11=await clothSurface9('r11-book-heel-pressure',prop+bookPressure9+bookPressure10+bookPressure11);

// Root overlaps and small, curved sublocks sit on the established loose C-tail
// silhouette. Seams are local turn valleys rather than equal-width full rails.
const hairRootAndSublocks11=g('r11-root-overlaps-and-curved-sublocks',
 q('M51.2 73.6Q49.8 82.7 48.2 89.7L47.6 96.1L49.5 92.9Q52 84.5 53.2 76.6Z','#874128')+
 q('M54.8 83.3Q53.9 94.8 50.6 103.1L47.5 112.9L48 116.5Q51.8 107.3 53.6 99L55.5 89.4Z',h8.shade)+
 q('M52.3 94Q51.4 100.2 49.1 104.8L48.8 107.7L50.2 105.7Q52.8 100.9 53 97.2Z',h8.light)+
 q('M44.3 115.7Q40.2 122.3 39.3 127.8L40.3 131.3L41.5 132.2L40.9 129.7Q40.9 123.9 46.1 117.2Z','#a8542d')+
 q('M41 124.8L40.6 127.9L41.6 130L42.7 130.8L42 128.5L42 126Z',h8.mid)+
 q('M50.4 122.4Q49.6 131.1 48.1 136L45.1 142.7L45 145.4Q48.6 141.9 50.2 135.8L51.3 129Z','#9a4829')+
 q('M50.3 132.2L49.3 136.1L47.9 138.6L47.2 141L49.3 139.2L50.8 135.6Z',h8.mid)+
 q('M84.1 75.8Q84 86.9 86.4 94.6L88.8 100.1L87.7 93.6L86 82.9Z','#854027')+
 q('M87.9 96.4Q88.8 105.4 92.6 111.8L95.1 117.3L95 114.2Q91.5 106 90.1 100.5Z','#ad572e')+
 q('M90.3 105.5L91.4 109.2L93.6 112.9L94.1 115L92.5 113.7L90.5 109.8Z',h8.light)+
 q('M96.5 119.8Q101.2 127.3 101.5 132.5L100.5 136.9L99.4 138.6L100 134.3Q100 128.7 94.9 122.1Z','#9c4a29')+
 q('M99.1 126L100.3 129.1L100.5 132.4L100 133.9L99.5 131.9L98.4 128.3Z',h8.mid)+
 q('M96.6 144.5Q94.9 150.3 91.4 153.7L88.5 155.9L88.8 157.5Q93.2 155.7 96 151.2L97.6 147Z','#934326')+
 q('M94.5 150.4L92.3 153.1L90.7 154.2L90 155.3L92 154.7L94.6 152.3Z',h8.mid));
const frontSublocks11=g('r11-side-part-small-lock-turns',
 q('M65.3 49.8Q63.6 54.4 65.4 58.7L66.2 61.5L65.8 64.7L64.8 62.4Q62.9 57.6 63.3 53.8Z',h8.shade)+
 q('M64.9 52L64.8 56.2L65.5 58L65.4 59.4L64.5 58.3L64.1 55.6Z',h8.light)+
 q('M72.9 49.9Q76.4 53.1 78.7 57L79.1 59.3L77.6 57.8L74.2 52.9Z','#ad572e')+
 q('M75.3 51.2L77.2 53.1L78.4 55.4L77.6 54.9L75.5 52.8Z',h8.light)+
 q('M55.5 79.4Q56.6 86.2 54.1 91.2L53.3 93.3L53.5 90.5Q55.4 85.6 55.5 79.4Z',h8.deep)+
 q('M82.6 93.8L82.1 98.3L81.2 102.2L80.9 104.1L81.9 102.5L83.2 97.7Z',h8.deep));
const templeTurnR3=g('r14-left-temple-offset-reflection',
 q('M56.3 77.3Q57.8 80.5 57.55 84.05Q57.27 87 56.22 89.2L55.7 88.25Q56.62 84.9 56.16 82.1Z',h8.base)+
 q('M57.45 78.2Q58.05 81.4 57.72 83.55L56.87 84.35L56.95 82.2L57.08 79.55Z',h8.light)+
 q('M55.55 85.7Q55.8 87 55 89.1L54.8 90.35L55.7 89.88Q56.8 87.5 56.35 85.2Z',h8.deep)+
 q('M56.5 87.4L57.4 86.7L57.23 88.04L56.59 88.93L56 89.05Z',h8.mid));
const outerCurlTurnR3=g('r14-right-curl-separate-turn',
 q('M99.4 120.9C101.3 123.2 103.55 126.85 104.5 130.6L104.2 132.8C103.6 130.35 102.1 127.8 100.75 126.04L99.5 123.65Z',h8.base)+
 q('M101.1 124.8Q103.2 127.6 103.5 130.1L102.6 129.7Q102.05 127.75 101 126.15Z',h8.light)+
 q('M102 130.8Q103.15 134.35 102.5 137.4L101.85 139.1L101.25 139.35Q101.9 137 101.55 135.2L101.1 132.55Z',h8.deep)+
 q('M101.8 134.8Q102.5 136.8 101.8 138.6L101.35 139.2L101.47 137.3L101.25 135.6Z','#874128')+
 q('M104.35 134.65Q104.9 136.4 104.25 138.7L103.65 139.9L103.95 138.2L104 136.2Z',h8.light));
const hairBackR3=await materialPixels('r14-outer-curl-turn',rootHair10+leftLowerWave10+leftCurl10+rightLowerWave10+rightCurl10+hairRootAndSublocks11+outerCurlTurnR3);
const hairFrontR3=await materialPixels('r14-temple-turn',scalpR8+crownValleys10+frontLeftR8+frontRightR8+frontSublocks11+templeTurnR3);

// Preserve the accepted book-side arm. Roll the low wrist into a single palm
// heel and compact pinch, with the cloth compression painted on the skirt only.
const rightArmOutlineR1=rightArmOutline11
 .replace('C88.2 128.5 88.1 130.6 88.4 132.2Q88.5 133.6 89.6 134.7C91 136 92.4 138 92.7 140.4',
  'C88.3 128.3 88.05 130.2 88.45 131.9C88.7 133.3 89.55 134.1 90.25 134.9C91.7 136.5 92.45 138.45 92.7 140.4')
 .replace('L85.6 138.8Q84.7 139.4 84.1 138.8Q83.5 138.3 84.1 137.1L85 135.4Q84.9 134.8 84 133.4C83.3 131.4 83.7 129.8 84.8 127.3',
  'L85.6 138.8C85.15 139.2 84.5 139.4 84 139Q83.3 138.55 83.9 137.3L84.55 135.75Q84.65 134.85 84 133.85C83.15 131.9 83.8 129.6 84.8 127.3');
const wristTurnR1=
 p('M85.5 127.8Q86.75 128.2 87.35 130.15Q87.3 132.5 88.45 134.45Q89.5 135.5 90.15 137.25L89.25 137Q88.3 135.4 86.8 135.55Q85.8 135.2 85.42 133.8Q84.85 131.4 85.5 127.8Z',k.light)+
 p('M84.55 131.5Q84.75 133.7 85.95 134.7Q86.85 135.55 88.1 135.3L88.85 136.85Q87.6 136.45 86.85 137.25Q86.1 136.3 85.2 136.85L84.65 137.5L84.3 136.85Q84.98 135.75 84.35 134.5Z',k.shade)+
 p('M85.45 135.85Q86.75 135.5 87.25 136.5L86.7 137.5L85.6 138.25L84.6 137.8Z',k.mid)+
 p('M88.4 136.9Q89.85 137.15 90.55 138.7L90.15 139.05L89.15 138.05L88.6 137.95Z',k.shade)+
 p('M89.6 137.8L91.1 139.5L91.6 140.8L91 140.5L89.7 139.1Z',k.light)+
 p('M87.8 138.8L88.8 140.4L89.1 141.4L88.5 141.2L87.4 139.9Z',k.shade);
const rightArmHandR1=await completeSkin9('r12-wrist-to-palm-turn',rightArmOutlineR1,rightArmPlanes9+wristTurnR1);
const rightHandR1=rightHand11.replace(rightArmHand11,rightArmHandR1);
const bodyR1=bodyR11.replace(rightArmHand11,rightArmHandR1);
const pinchPressureR1=g('r12-pinch-short-pressure-shadow',
 q('M85.2 138.8Q86.35 138.5 87.2 139.08L88.4 139.35L88.8 140.2L88.1 140.72L86.7 140.55L85.65 141.15L85.15 140.25Z','#957a68')+
 q('M85.9 141L87.05 140.5L88.3 141L88.2 142L87.15 141.9L86.25 142.45Z','#c4ad99')+
 q('M86.65 142.35L87.75 141.9L88.75 142.35L88.45 143.05L87.6 142.8L86.85 143.25Z',w9.light));
const waistDrapeR2=g('r13-gravity-fold-under-corset',
 p('M62.9 129.5Q66.4 130.3 70 129.8C68.6 134.1 66 139.5 65.1 144.5C63.9 151.7 65.8 156.5 66.2 162.6Q63.2 159.3 62.2 154.5C60.8 146.4 63.1 139.5 64.2 133.8Z',w9.turn)+
 p('M63.5 130.4Q66.7 131.1 69.2 130.7L68.8 131.8Q65.5 132.2 63.5 131.4Z','#9f8876')+
 p('M68.6 133.1C67 138.1 66.3 141.6 66.5 146.6C67 152.6 68.5 156.1 68.8 160.1Q66.6 158.5 65.9 154.9Q63.4 147.4 65.1 141.7Q66.1 136.8 68.6 133.1Z',w9.cream)+
 p('M66 145.8Q65.9 151.2 68.4 156.9L68.9 159.9Q67.2 159 66.8 156.9Q64.9 152.4 66 145.8Z','#bba796'));
const ivoryTurnR2=g('r13-left-ivory-overfold',
 p('M60.2 140.1Q60.5 146.4 58.5 152.5C57.3 156.6 55 162.7 53 166.8L51.3 169Q52.6 164.6 54.8 159.9Q57.7 151.9 59 144.7Z',w9.turn)+
 p('M59.1 151.4C58.3 156.8 56.8 161.5 55.2 165.2Q54.2 167.6 53 168.5Q54.5 164.8 55.4 162.1Q57.1 157.8 59.1 151.4Z',w9.light)+
 p('M49.1 172.2Q52.8 173.2 56.3 171.1Q58.4 170.2 60.1 168.8L60.6 170.4Q56.8 173.5 53.1 174.1Q50.4 174.4 49.3 173.4Z','#a78e7a')+
 p('M49.9 172.15Q53.1 172.52 55.5 171.29L57.75 170.35L57.6 171.11Q54.7 172.85 52.2 173.16Z',w9.cream));
const forearmClothR2=g('r13-book-forearm-short-occlusion',
 p('M62 106.8Q64.1 107.6 65.4 109.2Q66.1 110.3 66.8 110.6L66.5 111.6Q64.1 111.1 63.1 109.3L61.45 108.45Z','#a58b78')+
 p('M63 110.1Q64.4 111 65.95 111.45Q66.4 112.1 65.9 112.8Q64.4 112.4 63.7 111.8Z',w9.turn)+
 q('M61.3 104.3Q62.9 103.2 64.15 102.2L63.5 103.75L62.3 104.7L61.4 105Z',w9.cream));
const sleeveCompressionR2=g('r13-under-forearm-sleeve-compression',
 p('M51.7 118.95Q54 118.25 56.1 116.2L57.15 115.1L57.9 115.8Q55.5 119 53.1 120.1L51.5 120.6Z','#aa907e')+
 p('M51.9 120.5Q54.1 119.75 55.6 118.07L55.3 119.25Q53.8 121.03 52.1 121.45Z',w9.cream));
const bottomR2=await clothSurface9('r13-weighted-ivory-folds',
 innerSkirt11+waistDrapeR2+darkPanels9+liftedIvoryPanels9+ivoryTurnR2+orangeDrape11+
 g('r11-embroidery',embroidered)+lowerRuffle9+skirtContactAndLips11)+pinchPressureR1;
const hemOverBootR5=g('r16-compressed-hem-over-boot',
 q('M71.1 193.3Q72.55 194.2 73.75 194.05Q75.7 194.24 77.5 193.22L77.12 194.91Q75.2 196.2 72.65 196.25L71.25 195.55Z',w9.turn)+
 q('M71.9 195.6Q74.45 196.35 76.85 194.83L77.65 195.35Q75.95 197.02 74.22 197.05L72.7 196.72Z','#ae9885')+
 q('M73.45 196.9Q76.1 196.95 78.1 195.42L78.6 196.2Q77.3 197.7 74.57 198.03L73.58 197.65Z',w9.light)+
 q('M74.75 198.15Q76.6 197.98 77.75 197.05L77.85 197.96L77.12 198.72L75.63 199.15L74.61 198.75Z','#c7b4a2'));
const bottomR5=bottomR2+hemOverBootR5;
const topBodyR2=topBodyR11+forearmClothR2;

const bookPadR4=
 p('M57.6 106.8Q58.25 107.85 59.1 108.55L60.15 108.21L61 108.33L60.55 109.13Q59.25 109.55 58.64 109.02L57.47 108.35Z',k.mid)+
 p('M60.25 109.65Q61.25 109.59 62.07 109.04L62.7 109.28L62.15 110.07L61.32 110.36L60.67 111.22L59.87 110.99Z',k.shade)+
 p('M58.25 108.7Q59.2 109.45 60.25 109.53L59.96 110.35Q59.93 111.3 59.35 111.8L58.47 111.6Q59.05 110.68 58.78 110.24L57.98 109.81Z',k.mid)+
 p('M57.45 110.75Q58.18 111.23 59.08 111.05L58.82 111.72Q58.33 112.5 57.67 112.68L57.19 111.99Z',k.light);
const leftArmHandR4=await completeSkin9('r15-book-pad-support',leftArmOutline9,
 leftArmPlanes9+leftPressurePlanes10+bookHeelPlanes11+bookPadR4);
const leftHandR4=leftHand11.replace(leftArmHand11,leftArmHandR4);
const bodyR4=bodyR1.replace(leftArmHand11,leftArmHandR4);
const cuffOverlapR4=g('r15-book-arm-cuff-turn',
 q('M54.2 112.85Q55.3 112.95 56.4 113.55L57.07 114.3L56.42 114.77Q55.53 114.04 54.53 114.18Z','#9c816f')+
 q('M55 114.15L56 114.55L56.25 115.23L55.42 115.4L54.85 114.92Z',w9.cream));
const topArmsR4=await clothSurface9('r15-book-cuff-compression',
 sleeveBags9+cuffs9+sleeveDepth10+cuffPressure11+sleeveCompressionR2+cuffOverlapR4)+
 g('r15-visible-hands-from-whole-surfaces',leftHandR4+rightHandR1);

// The crown spreads out from one part, with different thickness and light
// turns for the central fringe, the short brow lock and the far temple.
const reviewFringe=g('r11-tapered-forehead-locks',
 q('M50.5 67.7C46.6 59.2 48.4 52 54.1 47.2C58.2 43.2 63 41.4 68.8 42.5C76.4 41.7 84 44.7 87.8 51.2C92.2 58.9 90.8 66.9 86.7 73.4L83.5 77.5Q84.1 72.2 82.6 68.9Q82 70.25 80.18 71.14Q80.38 69.67 79.55 67.4C76.41 65.33 74.2 61.75 71.9 58.9C72.18 62.89 74.79 67.51 72.82 71.14C69.99 69.86 67.55 67.33 66.28 63.82Q65.48 65.61 63.32 66.48Q61.28 65.23 61.24 62.77C59.81 65.88 57.67 68.86 54.94 70.62L55.2 76Q51 73.8 50.5 67.7Z',h8.base,h8.ink,.7)+
 q('M53.45 50.45C50.36 55.65 49.33 61.63 51.88 67.25L54.33 71.1L55.12 71.4L54.92 69.4Q51.63 64.72 52.55 59.35Q52.89 55.45 54.97 51.1Z',h8.shade)+
 q('M65.91 45.9C60.75 46.85 57.47 51.13 56.36 55.62Q55.4 59.23 55.65 62.28L54.82 66.35Q57.92 63.88 59.13 59.83C60.21 54.63 62.2 50.68 65.91 47.21Z',h8.mid)+
 q('M64.04 46.96Q60.14 48.77 58.08 52.81L57.23 55.13L58.74 54.46Q59.72 51.59 61.47 50.18L63.68 48.8Z',h8.light)+
 q('M62.51 53.23C61.32 56.77 61.23 60.62 62.2 63.05L63.41 64.75L64.09 64.24L63.22 62.29Q62.14 58.02 64.04 51.26Z','#c87339')+
 q('M66.52 46.9Q63.77 48.26 64.51 51.66C64.95 58.08 66.8 64.85 71.83 69.91L72.49 70.27L72.11 69.12C69.26 65.19 67.76 60.85 67.26 56.4Q66.91 52.8 65.86 50.08Z',h8.shade)+
 q('M66.91 48.63Q69.14 49.43 69.67 53.3C70.26 57.27 70.08 60.93 71.46 64.2L72.67 67.62L71.59 67.2Q69.31 64.64 68.54 60.03L67.58 54.72Z',h8.mid)+
 q('M67.9 50.47Q68.75 50.99 69.03 53.4L68.37 53.47Z',h8.light)+
 q('M67.31 46.58Q68.71 45.39 70.86 46.16Q73.87 47.45 75.42 50.72L74.24 50.42Q71.25 47.1 69.64 47.78L69.21 49Z',h8.deep)+
 q('M72.7 47.91Q76.53 49.24 78.97 53.75C80.75 57.43 81.01 60.58 82.91 63.58L82.65 65.8Q80.21 63.78 79.19 60.51L77.45 55.93Q75.57 51.77 72.7 49.5Z',h8.shade)+
 q('M74.95 47.32Q78.47 48.67 80.52 51.88Q82.59 55.22 83.67 59.07L82.89 58.76Q81.55 55.4 79.49 53.04L77.39 50.21Z',h8.mid)+
 q('M78.23 49.9L79.79 50.93L80.78 52.65L79.87 52.52L78.63 51.14Z',h8.light)+
 q('M76.08 57.32Q77.26 61.03 79.55 63.4L81.17 65.43L80.61 65.47Q77.27 62.96 76.08 59.93Z',h8.mid)+
 q('M84.01 61.29Q86.7 64.66 85.75 69.62L84.55 72.33L84.81 70.06Q85.42 66.54 84.01 63Z',h8.deep)+
 q('M80.11 65.3Q82.03 67.21 81.66 69.18L80.85 70.11L81.03 68.45Z',h8.mid)+
 q('M65.89 55.77C66.62 60.8 68.23 65.08 71.44 68.91L71.74 69.66L70.15 68.36Q66.64 65.08 65.87 60.76L65.49 57.68Z',h8.deep)+
 q('M68.54 58.29Q69.83 59.12 70.4 61.5Q70.86 64.01 72.24 66.15L72.25 67.45L71.4 66.94Q69.42 64.93 68.94 61.41Z',h8.mid)+
 q('M69.34 60.08Q69.88 60.5 70.2 61.72L70.76 63.72L70.23 63.33L69.53 61.83Z',h8.light)+
 q('M77.13 59.37Q78.99 62.4 80.77 63.94L81.55 65.74L80.39 65.42Q78.28 63.78 77.26 61.63Z',h8.deep)+
 q('M63.65 46.03L65.37 45.55L64.96 46.4L63.42 46.79Z',h8.glint));
// The near framing strand bends toward the dress as it crosses the sleeve.
const reviewNearHairLock=copperLock8('review-near-framing-taper',
 'M82.9 71.7Q85.4 77.8 84.4 85.2Q83.3 95.9 82.3 103.9Q81 112.65 82.2 118.8C83.2 125.35 81.6 130.6 79.65 133.85Q80.75 129.4 79.95 123.3Q78.05 112.6 79.7 101.7L81.7 86.1Q82.6 78.5 82.9 71.7Z',
 'M82.7 86.9Q81.73 93.65 80.81 98.12L80.25 102.6Q79.69 106.7 80.16 110.75L79.23 112.41Q78.8 107.13 80.05 101.15ZM80.29 116.86Q80.69 119.2 81.12 121.37Q82.17 126.47 79.88 132.39L80.23 129.53Q80.57 125.98 79.76 122.77L79.43 119.46Z',
 'M83.56 81.33Q84.33 84.92 83.89 88.14L83.23 89.45L82.71 89.31L83.15 86.93ZM83.07 92.14L82.89 93.89L82.31 95.74L81.96 95.51L82.25 93.47ZM82.13 100.38L82.42 102.02L81.47 106.28L80.94 106.86Q80.83 104.62 81.46 102.47ZM81.16 114.11L81.84 115.28Q82.15 117.08 82.06 119.4L81.42 120.16L81.01 117.58ZM82.37 122.55Q82.32 124.5 81.72 126.42L81.17 127.56L81.31 125.4Z',
 'M83 85H84V88H83ZM82 88H83V89H82ZM81 103H82V105H81Z',
 'M82.43 96.15L81.96 99.25M81.08 107.66L81.21 111.15M81.21 119.11L81.34 120.94',false);
const shoulderHairSteps=
 q('M83 84h1v1h-1ZM82 87h1v1h-1ZM81 102h1v1h-1Z',h8.mid)+
 q('M82 89h1v1h-1ZM81 105h1v1h-1Z',h8.shade);
const reviewBookHair=copperLock8('r17-bookside-wide-turn-and-fork',bookHairOutline,
 'M55.56 76.13Q57.68 81.59 56.34 87.58L53.42 98.32L50.63 109.14L48.71 113.85L49.2 110.46Q50.53 103.89 52.35 98.11Q55.98 87.37 55.56 81.36Z',
 'M56.71 77.8Q58.39 79.88 58.79 83.58Q58.76 86.6 57.68 88.91L56.43 89.57Q56.96 86.76 56.94 84.12ZM56.64 91.86Q56.23 94.92 54.78 98.09L54.12 98.84L54.49 96.73Q55.35 93.8 56.64 91.86Z',
 'M57 81h1v3h-1ZM56.59 84.74L58.13 84.35L57.74 86.55L56.77 87.18ZM55.99 92.09L55.45 94.06L54.81 95.08L55.05 93.54Z',
 'M56.47 89.3L55.62 91.91M53.65 99.13L52.94 102.43M50.61 108.72L49.64 112.02',false);
const reviewSideLockAccents='<defs><clipPath id="claude-review-side-lock-accents"><path d="M0 74H140V226H0Z"/></clipPath></defs><g clip-path="url(#claude-review-side-lock-accents)">'+frontSublocks11+'</g>';
const reviewHairFront=await materialPixels('r17-bookside-unequal-light-clusters',reviewFringe+reviewBookHair+reviewNearHairLock+reviewSideLockAccents+templeTurnR3+shoulderHairSteps);
const reviewPalmHairShadow=await materialPixels('review-hair-depth-behind-grip',
 q('M90.1 129.8Q91.7 132.4 92.2 135.8C93.13 139.05 93.48 142.2 95.25 145.2Q92.65 143.95 91.58 141.65C90.25 138.2 90.1 134.9 90.1 129.8Z',h8.deep)+
 q('M91.9 132.6Q93.7 135.8 93.98 139.43L94.85 143.3Q93.48 142.26 93.1 139.9Q92.78 136.23 91.9 132.6Z',h8.shade)+
 p('M89.78 129.49Q91.01 131.77 91.46 134.55C91.85 136.43 92.79 138.29 93.24 140.33L93.73 142.42Q92.62 141.26 92.14 139.62L90.68 136.01Q90.4 134.35 89.93 132.66Z','#613b30'));
// The lower waves darken where the outer curls cross them. Reflections end
// before the curl tips so the overlap stays visible next to the sleeves.
const reviewCurlTurns=await materialPixels('review-shoulder-curl-valleys',
 q('M49.57 88.64Q51.14 92.19 49.94 95.91Q48.79 98.94 47.91 101.71L47.36 100.49Q48.44 96.24 48.94 92.49Z',h8.ink)+
 q('M48.1 119.74C46.99 125.14 46.37 130.18 46.61 135.12Q46.53 140.08 44.89 143.59L43.8 145.81Q45.62 144.66 46.72 141.83C48.55 137.77 48.35 133.85 48.17 130.46Q48.01 127.46 48.86 124.43L49.07 121.28Z',h8.ink)+
 q('M49.85 127.01Q49.24 129.81 49.71 132.83L49.92 134.11L49.24 135.57Q48.82 133.7 48.96 131.02Z',h8.light)+
 q('M47.88 139.64L49.36 138.42L49.66 137.21L50.29 137.8Q49.72 140.12 48.2 141.68Z',h8.mid)+
 q('M86.09 89.21Q86.94 93.44 88.34 97.61C89.74 101.35 91.35 104.91 93.32 108.7L92.46 109.17Q90.3 106.13 89.34 102.34C88.12 98.52 86.9 96.08 86.26 93.17Z',h8.ink)+
 q('M89.73 96.94Q91.29 99.88 92.04 103.74L91.17 103.24L90.22 100.8L89.38 97.91Z',h8.shade)+
 q('M89.89 100.93L90.73 102.06L91.87 105.52L92.71 106.91L92.26 107.41L90.98 105.61L90.08 103.02Z','#835747')+
 q('M92.12 105.07L93.37 106.63L93.65 107.92L92.73 107.48L91.97 106.1Z',h8.mid)+
 q('M94 109h1v1h-1ZM93 108h1v1h-1Z','#cc7a45')+
 q('M93.93 112.03Q96.28 117.41 99.14 121.49Q101.83 126.21 102.51 130.45L101.68 129.5Q100.24 125.22 98.48 122.74Q96 119.37 94.12 115.06Z',h8.ink)+
 q('M100.87 125.93Q102.39 128.53 102.72 131.23L102.27 131.87L101.8 130.05L100.57 127.12Z','#8b4a31')+
 q('M103.29 134.42Q103.72 137.68 102.97 139.69L102.22 139.93Q102.71 138.21 102.6 136.57Z',h8.light)+
 q('M102.04 141.55L102.52 141.47L101.63 143.28L100.77 144.09L100.93 143.31Z',h8.mid)+
 q('M101.06 144.76Q99.61 147.47 96.62 149.02L95.67 148.65Q98.17 146.92 99.34 145.07L100.27 143.54Z',h8.deep));
const reviewHairBack=hairBackR3+reviewCurlTurns+reviewPalmHairShadow;

const reviewBookArmOutline='M57.2 95.3C54.51 95.21 52.7 98.31 51.83 102.4C50.93 106.81 49.06 110.57 47.7 114.04C46.43 117.06 46.45 119.5 48.29 120.57C50.32 121.74 53.02 120.78 55.08 118.72C57.1 116.64 58.53 114.15 60.48 112.55'+
 'Q61.39 111.79 61.77 110.99L63.76 109.54Q64.53 108.92 64.13 108.31Q63.82 107.81 63.06 108.13L61.29 109.21L63.62 106.74Q64.31 106.03 63.83 105.54Q63.37 105.09 62.61 105.73L60.42 107.61L61.78 104.92Q62.21 104.04 61.58 103.85Q61.05 103.72 60.51 104.37L58.65 106.77Q57.83 106.97 57.34 107.71L56.19 108.17Q55.43 108.97 54.98 110.33'+
 'C54.48 111.34 53.03 113.26 52.37 113.32C52.58 112.46 54.42 108.4 56.65 103.72C58.28 100.11 60.1 96.6 57.2 95.3Z';
const reviewBookArmPlanes=
 p('M55.1 97.6Q56.6 96.2 56.8 98.1C55.8 103.1 52.6 108.8 51.2 113L49.2 115.4Q49.7 112.1 51.6 108Q53.7 103.4 54.3 100.2Z',k.light)+
 p('M48.05 115.38Q47.35 118.21 48.58 119.28Q50.12 120.31 52.06 118.79L55.4 115.42L57.59 113.93Q54.89 118.32 52.3 120.03Q48.22 122.04 47.24 119.41Q46.73 117.71 48.05 115.38Z',k.shade)+
 p('M48.53 116.23Q49.87 117.41 51.95 115.84C53.03 114.99 54.42 113.33 55.91 111.81L57.41 112.29Q54.49 115.72 51.3 118.15Q49.46 119.23 48.66 118.04Z',k.light)+
 p('M51.43 113.98Q52.12 113.64 53.2 112.64L55.21 110.41L56.12 111.4Q54.38 113.93 52.43 115.03L51.84 115.15Z',k.shade)+
 p('M49.96 116.59Q51.21 116.2 52.4 115.27Q54.12 113.67 55.68 112.41L56.32 112.76Q54.32 114.88 52.47 116.25Q51.18 117.16 50.1 117.26Z','#f3c6a1')+
 p('M50.84 115.48Q52.34 114.7 53.71 113.39L55.55 111.75L56.11 112.14Q54.08 114.28 52.81 115.22Q51.81 115.95 51.13 116.11Z','#e8bb99')+
 p('M55.73 111.44Q56.23 109.58 57.72 108.53Q59.23 108.34 60.51 105.79L61.24 104.49L61.59 104.61Q60.96 105.91 60.03 107.19Q59.33 108.15 59.65 109.14Q59.14 110.55 57.92 111.29L56.53 112.5Z',k.light)+
 p('M55.91 111.76Q57.42 112.24 58.8 111.54Q59.73 110.96 60.54 109.89L62.83 108.62L62.94 108.98L61.14 110.41Q59.96 112.22 58.23 113L56.8 113.88L56.33 113.28L57.15 112.64Z',k.shade)+
 p('M60.18 108.49L62.44 106.33L63.31 105.82L63.44 106.21L61.06 108.58L60.15 109.11Z',k.light)+
 p('M59.8 108.39L60.38 108.05L60.35 108.74L59.64 109.44L59.07 109.46Z','#e6a367');
const reviewBookArmSurface=await completeSkin9('r20-bookside-inner-elbow-turn',reviewBookArmOutline,reviewBookArmPlanes);
// The thumb passes across the bound edge and then merges into the palm.
// Its working segment stays outside the dressed wrist crop.
const reviewBookThumb=g('r15-thumb-across-binding',
 p('M57.08 108.19Q56.16 108.12 55.19 107.24L52.99 105.78Q52.2 105.12 51.56 105.62Q50.92 106.11 51.47 106.89L53.03 108.59Q54.52 109.8 55.64 111.27Q56.45 110.63 56.97 109.6Z',k.mid)+
 p('M51.56 105.77Q52.12 105.43 52.76 105.91L54.58 107.3L54.89 108.18L54.05 107.86L52.83 106.8L51.88 106.69Z',k.light)+
 p('M51.52 106.9Q52.66 107.03 53.62 108.02L55.08 109.26L56.36 109.67L55.68 110.99Q54.79 109.81 53.72 109.05Z',k.shade)+
 l('M51.61 105.62Q50.98 106.06 51.59 106.97L53.4 108.79',k.ink,.73)+
 q('M54 108h1v1h-1ZM55 109h1v1h-1Z',k.mid));
const reviewBookArm=reviewBookArmSurface+reviewBookThumb;
const reviewBookHand='<defs><clipPath id="claude-r16-book-hand-visible"><path d="M55.3 103H67V115.2H58.7L54.9 112.3L55.3 109.5Z"/></clipPath></defs>'+
 `<g clip-path="url(#claude-r16-book-hand-visible)">${reviewBookArmSurface}</g>`+reviewBookThumb;
// The raised palm is in front of the chest, including on the diagnostic body.
const reviewBodyBook=bodyR4.replace(leftArmHandR4,'')
 .replace(diagnosticSeparatesR7,diagnosticSeparatesR7+reviewBookArm);

const reviewBookSleeveBack=g('review-book-sleeve-shoulder',
 p('M58.9 95.8Q54.1 94.6 51.9 100.5C50.5 103.8 49.6 108.1 47.8 111.4L46.5 114.3Q49.4 113.3 52 114.6Q53.5 110.6 55 107.7L59.4 102.6Z',w9.base,w9.edge,.58)+
 p('M51.7 102.1C50.8 105.3 49.9 109.1 48.1 112.8L48.9 114.1Q50.9 110.8 51.8 107.8L52.9 104.2Z',w9.deep)+
 p('M54.8 98.4Q56.4 98.2 55.2 101.9L52.8 108L51.2 111.7L50.2 111.3L51.3 107.2Q52.5 102.5 54.8 98.4Z',w9.light));
const reviewBookSleeveFore=g('review-book-sleeve-forearm',
 p('M47.9 111.6Q49.7 111.5 52.5 113.3C54 112.5 55.2 110.3 57 109.8Q59.2 110 60 111.9C57.5 114.3 55.9 116.6 54 118.6C51.6 121.2 49.7 122 47.7 121.1C45.3 119.9 45.4 117.5 46.2 115Z',w9.base,w9.edge,.58)+
 p('M47.3 115.2Q46.7 118.4 48.3 120Q49.8 120.9 52.2 119.4L54.3 117.6L55.1 117.8Q52.1 121.6 49.5 121.5Q46.2 121.1 45.9 118.4Z',w9.deep)+
 p('M47.53 115.01Q48.14 117.35 49.52 118.45Q50.7 119.23 52.33 118.59L51.68 119.67Q49.83 120.21 48.48 119.14Q47.26 117.84 47.06 116.07Z','#ad9988')+
 p('M49.1 115.3Q49.9 116.1 51.3 115.6Q52.51 115.16 53.73 114.03L54.55 114.13L54 115.8Q52.3 118 50.4 118.3Q49.3 118.1 49.1 117.2Z',w9.light)+
 p('M48 112.3Q49.7 112.2 52.4 113.8L51.9 114.7Q50.3 113.9 47.2 114.1Z','#a78e7d')+
 p('M48.18 112.46Q49.88 112.65 52.08 113.91Q53.17 113.88 54.21 112.92L54.8 113.29Q53.57 115.14 51.98 115.43Q50.09 114.37 48.01 114.01Z','#92786a')+
 q('M49 113h1v1h-1ZM52 114h1v1h-1Z','#82675b')+
 p('M55.6 110.7L56.8 109.6L57.8 110.5L59.1 110.2L60.3 111.2L59.5 112.2L60 113.2L58.7 114.35L57.8 113.8L56.4 114.45L55.7 113.3L54.8 113.3Z',w9.turn,w9.edge,.5)+
 p('M54.55 112.48Q55.72 110.97 57.2 111.01Q58.67 111.38 59.77 110.8L60.16 111.36L59.27 112.81Q58.04 112.44 57.38 113.01L56.1 113.98L55.06 113.46Z','#92796b')+
 p('M54.83 112.66Q56.17 111.35 57.53 111.49Q58.51 111.68 59.56 111.21L59.12 112.44Q58.02 112.27 57.29 112.94L55.95 113.81L55.17 113.69L54.91 113.21Z','#675450')+
 p('M54.62 113.21Q55.13 113.57 55.91 113.34L56.5 113.03L56.29 113.63Q55.68 114.32 54.97 114.53L54.54 114.29Z','#8f796d')+
 q('M54 114h1v1h-1ZM55 113h1v1h-1Z','#d6c3ae')+
 q('M53 115h1v1h-1ZM55 114h1v1h-1Z','#e7d9c8')+
 p('M55.64 113.41L56.48 112.93L56.83 113.59L55.94 114.11ZM57.85 113.13L58.79 112.5L59.43 113.24L58.63 114.02Z',w9.turn));
// Stop the blouse above the skirt overlap so the corset's two lower folds
// can close individually around the waist buckle.
const reviewBlouse=`<defs><clipPath id="claude-review-blouse-at-waist"><path d="M0 0H140V126H0Z"/></clipPath></defs><g clip-path="url(#claude-review-blouse-at-waist)">${blouse9}</g>`;
const reviewCorset=g('review-corset-and-short-lower-folds',
 p('M59.5 112.8Q64.4 114.75 68.1 115.1Q74.2 114.51 79.3 112.7C78.4 117.2 76.6 121.8 78.17 125.66Q76.72 126.78 74.99 127.15L72.77 126.78Q70.55 127.1 69.6 128.3Q68.31 128.45 66.55 127.04Q63.1 128.22 58.61 126.68C61.66 121.36 61.35 117.06 59.5 112.8Z',w9.dark)+
 l('M58.9 125.99Q62.15 120.71 59.5 112.8Q64.4 114.75 68.1 115.1Q74.2 114.51 79.3 112.7Q76.79 120 77.88 124.89','#594137',.65)+
 p('M60.9 115L64.8 116.02Q65.4 120.26 63.29 126.19L61.02 126.51Q63.23 121.12 60.9 115Z','#785441')+
 p('M65.8 116.53Q68.98 117.35 72.3 116.5L71.96 123.61L71.17 126.38L69.52 127.92L67.97 127.35L65.38 126.1Q68.34 121.75 65.8 116.53Z','#57423b')+
 p('M70.03 118.56L71.16 118.02Q70.79 121.01 70.8 123.39Q70.71 124.89 69.79 126.6L68.56 127.22L68.04 126.76Q69.37 125.2 69.48 123.35Z','#473633')+
 p('M76.3 115.7L78 115.2Q76.11 120.79 77.19 125.24L74.71 126.59Q75.91 121.95 76.3 115.7Z','#241f22')+
 p('M63.5 116h1.2v1.4h-1.2ZM63.4 122.7h1.2v1.4h-1.2ZM75.4 115.6h1.2v1.4h-1.2ZM75.5 122h1.2v1.4h-1.2Z',c.gold)+
 p('M59.66 125.44Q62.36 126.91 65.7 126.03L66.06 127.06L63.09 128.29Q60.58 127.98 58.84 126.73ZM74.16 126.12Q76.08 125.77 77.94 124.74L78.33 125.9Q76.71 127.16 74.9 127.45Z','#241f22')+
 l('M61.63 125.5Q62.61 126.43 64.2 126.47M73.41 126.11L75.19 125.8','#af8055',.55));
// The fore-edge of the cape rolls over the low-side sleeve. Its outline also
// clips the covered sleeve so the front hair can cross the cape at its own z.
const reviewCapeFallOutline='M74.64 91.88Q79.74 92.75 83.28 96.32C85.63 98.96 86.8 104.28 89.11 106.94Q87.73 109.09 85.07 109.56Q81.13 108.2 78.31 104.19L74.94 99.82L72.61 94.48Z';
const reviewCapeDrape=g('review-shoulder-cape-compression-and-turn',
 p(reviewCapeFallOutline,w9.base,'#aa9281',.56)+
 p('M75.58 93.28Q79.25 94.05 81.78 97.5Q83.69 100.29 85.18 104.28Q81.78 103.42 79.68 100.84Q77.98 98.31 75.6 96.98Z',w9.light)+
 p('M74.37 92.98Q75.25 95.66 77.03 97.5Q79.3 99.55 80.18 102.92Q77.93 101.49 76.36 99.57L74.64 97.05L73.51 94.95Z','#c6ad98')+
 p('M77.29 101.93Q80.74 105.39 85.26 107.18Q87.2 106.96 88.21 105.89L89.02 106.93Q87.67 109.06 85.05 109.54Q80.99 108.02 78.28 104.1Z','#a38977')+
 p('M78.08 102.82Q81.53 106.35 85.35 107.59Q87.43 107.33 88.41 106.59L88.71 107.05Q87.17 108.38 85.33 108.55Q81.24 107.06 78.48 103.91Z','#f8ebda')+
 q('M64.32 92.05L66.28 91.35L67.93 92.42L67.5 93.45L66.21 93.07L64.55 94.15Z','#b7a090')+
 q('M62.49 94.38L64.11 93.7L65.48 93.94L64.2 94.53L62.89 95.63Z',w9.light));
const slopedBlousePlane=g('r13-blouse-following-shoulder-and-waist',
 p('M76.29 99.27Q78.1 102.25 79.1 104.5Q78.99 108.6 76.43 111.89L73.58 113.68L71.61 113.27Q74.44 110.08 75.16 106.16Z',w9.turn)+
 p('M77.92 104.63L78.77 105.44Q78.25 109.27 76.6 111.45L73.91 113.45L73.18 112.99Q76.44 109.99 77.92 104.63Z','#c4b09b')+
 p('M74.83 108.53Q74.44 110.93 72.83 112.23L71.88 112.5L73.17 110.84L73.42 109.77Z',w9.light));
// The shoulder cloth is on the torso side of the held book. Only the folded
// forearm, cuff and exposed pads of the same hand pass in front of the cover.
const reviewTopBodyBook=await clothSurface9('review-sleeve-behind-book',
 reviewBlouse+slopedBlousePlane+reviewCorset+reviewBookSleeveBack+cape9+jabot9+capeDepth10+reviewCapeDrape+normalFlower(69.3,96.8,3.8));
const reviewBookSleeveFront=await clothSurface9('review-book-front-forearm',reviewBookSleeveFore);

const reviewBook=g('review-dark-hardback-and-page-block',
 p('M46.3 96.6L58.5 92.3Q59.3 92 60.2 92.6L68 116.3L55.1 120.7Q53.7 120.9 53.2 119.8Z','#392a2a','#372522',.8)+
 p('M58.45 93.45L59.72 93.08L66.88 115.88L65.46 116.4Z','#dec9a7','#765441',.55)+
 p('M59.4 94.61L60.23 94.35L61.67 99.08L60.72 99.17ZM62.94 106.74L63.87 106.52L66.64 115.35L65.43 115.77Z','#c5aa89')+
 p('M59.47 94.77L60.16 94.56L61.08 97.48L60.32 97.53Z','#faedd6')+
 p('M60.08 98.73L60.81 98.51L61.23 99.79L60.51 100.06ZM63.55 110.06L64.23 109.84L64.65 111.28L63.99 111.47Z','#d8c3a3')+
 p('M61.2 101.09L61.98 100.99L62.69 103.28L61.98 103.5Z','#f5e4c9')+
 p('M60.72 101.49L61.22 101.3L62.65 105.62L62.13 105.88Z','#c4a687')+
 q('M61.86 103.42L62.56 103.19L62.82 103.92L62.12 104.12Z','#dec8a9')+
 p('M46.81 97.15L48.72 96.49L55.8 119.74L54.72 120Z','#583831')+
 p('M48.29 101.43L49.01 101.18L50.62 106.92L50.31 107.49L49.79 106.82Z','#79503e')+
 p('M49.68 105.82L50.33 105.56Q51.49 110.13 52.85 113.94L52.24 113.33Q51.08 111.04 49.68 105.82Z','#342628')+
 p('M48.47 96.76L57.81 93.67L65.66 116.51L55.52 119.92Z','#513432','#372522',.58)+
 p('M49.49 97.82L57.16 95.26L64.28 115.71L56.67 118.27Z','#573936','#b27c4e',.55)+
 p('M50.48 99Q53.1 98.19 54.78 97.42L55.54 97.2L56.09 97.71L51.16 99.48ZM56.64 115.7Q59.36 115 61.8 114.03L62.35 114.53L57.2 116.34Z','#6f473b')+
 p('M50.79 101.6Q54.01 102.57 57.92 101.55L59.3 103.51Q57.09 104.24 55.41 105.66L53.01 107.54Z','#634034')+
 p('M53.77 111.74Q56.32 112.77 58.8 112.16L62.17 111.46L63.14 113.79Q60.41 115.78 57.04 117.01Q55.39 115.16 53.77 111.74Z','#6b4437')+
 q('M50.15 97.85L51.3 97.45L51.05 98.31L50.31 98.68ZM56.56 95.71L57.3 95.41L57.69 96.52L56.87 96.45Z','#edaa61')+
 q('M62.69 114.67L63.51 114.55L63.77 115.53L62.89 115.81Z','#9c6d49')+
 '<g transform="translate(54.8 101.25) scale(.82) translate(-54.8 -101.25)">'+bookSun(54.8,101.25)+'</g>'+
 p('M55.75 110.24Q57.01 111.84 58.6 111.47Q60.38 111.13 61.41 110.01L63.23 108.59L63.55 109.61Q62.56 111.08 60.99 112.22Q58.35 114.09 56.64 113.65L55.32 112.72Z','#503128')+
 p('M56.17 110.9Q57.67 112.29 59.33 111.68L61.55 110.36L63.57 109.05L63.81 109.72L61.59 111.55Q59.64 113.19 57.64 113.15L56.16 112.58Z','#31211f')+
 p('M51.4 106.81Q52.04 106.9 52.93 107.78L55.5 109.95L56.42 111.37L55.65 111.72Q54.87 110.68 53.51 109.78L52.05 108.74Z','#382520')+
 q('M56.62 116.54L59.49 115.8L62.46 114.65L62.68 115.16L59.78 116.45L56.9 117.1Z','#9f6d4d')+
 p('M54.43 117.82Q55.77 118.94 57.29 118.47L59.15 117.84L58.75 118.7L55.05 120.33L54.12 119.57Z','#382622')+
 p('M63.43 116.03L66.64 114.97L67.28 115.61L66.8 116.29L64.01 117.17Z','#352522')+
 p('M63.08 116.95L64.76 116.39L64.98 116.81L63.52 117.37Z','#8d6347')+
 p('M60.8 117.75L62.35 117.15L63.75 121.6L62.65 121.3L62.05 122.1Z','#97543b'));
const reviewProp=await clothSurface9('review-visible-book-binding',reviewBook);

const reviewSkirtArmOutline='M80.4 95.8C83.24 95 85.29 99.08 86.04 102.85C86.83 107.2 88.03 110.46 89.86 113.45Q91.03 115.25 91.24 117.26C91.55 120.24 90.65 123.1 89.5 125.8C88.74 128.2 88.6 130.22 88.68 132.04'+
 'C88.76 133.36 89.08 134.16 89.46 135.09C90.26 136.35 90.5 137.85 90.92 139.16L91.14 140.05Q91.3 140.84 90.66 141.05Q90.22 141.1 89.95 140.75L89.32 139.49L89.61 141.35Q89.79 142.46 89.04 142.54Q88.38 142.6 87.99 141.53L87.17 139.64L87.07 140.55Q86.81 141.26 86.23 140.95Q85.66 140.59 85.72 139.27Q84.67 139.67 84.38 139.11Q84.08 138.54 84.65 137.52Q84.82 136.72 84.59 135.64C84.42 134.74 84.05 134.12 83.92 133.28C83.68 131.5 84.28 129.1 85.4 126.3'+
 'C86.35 123.3 87.31 120.7 86.72 118.42Q86.46 117.36 85.62 115.86C83.53 112.91 82.72 111.02 82.13 108.37C81.27 104.74 81.12 103.05 79.9 100.75C78.1 98.1 79.15 96.4 80.4 95.8Z';
const reviewSkirtArmPlanes=
 p('M80.9 97.5Q82.94 97.58 84.17 101.01Q84.96 103.67 85.47 107.25Q85.99 109.5 87.5 112.2L87 113.45Q84.34 111.19 83.22 106.66Q82.47 102.16 80.75 100.05Z',k.light)+
 p('M83.42 109.12Q84.5 112.38 86.68 114.9L87.1 116.47L86.4 116.12Q84.65 114.44 83.75 112.3Z',k.shade)+
 p('M88.1 112.5Q90.6 116.2 90.25 118.65Q90.18 120.45 89.41 122.13L88.26 122.72Q89.5 119.45 88.9 117.25L87.5 114.5Z',k.light)+
 p('M87.37 118.96Q87.49 121.78 86.3 124.25L86.62 125.22Q88.03 123.43 88.3 120.68L88.03 119.74Z',k.shade)+
 p('M88.35 123.7Q87.02 126.91 87.02 129.27L86.08 131.02Q85.62 128.61 86.84 126.1L87.46 124.69Z',k.light)+
 p('M85.35 129.64Q84.96 131.47 85.35 133.21Q86.13 134.44 86.23 135.85L85.95 137.18Q85.3 135.33 84.8 134.26Q84.23 132.26 84.66 130.89Z',k.shade)+
 p('M86.48 130.82Q86.5 132.73 87.3 133.94Q88.28 135.2 88.72 136.13L89.23 137.87L88.31 137.55Q87.61 136.44 86.87 137.03L85.77 137.96L86.16 136.04Q86.35 134.72 85.99 133.46Z',k.light)+
 p('M85.47 128.97Q85.15 131.37 85.56 132.69Q85.75 133.55 86.26 134.34Q86.85 135.52 86.45 136.59L85.75 137.06Q85.72 135.91 85.31 134.95Q84.61 133.75 84.58 132.04L84.85 130.65Z','#f7c89e')+
 p('M86.19 138.07Q87.12 138.17 87.69 137.7Q88.58 138.18 89.04 139.37L89.45 140.9L88.86 141.14L88.13 139.78L87.31 139.06L86.19 139.3L85.44 139.02Z',k.shade)+
 p('M88.84 137.37Q89.67 137.94 89.98 139.11L90.27 140.37L89.72 140.14L89.33 138.99Z',k.light)+
 p('M88.66 134.91Q89.63 135.95 90.11 137.83L89.94 138.11L89.25 137.34L88.5 135.53Z','#e0a56d');
const reviewSkirtArm=await completeSkin9('r19-continuous-warm-wrist-and-palm-heel',reviewSkirtArmOutline,reviewSkirtArmPlanes);
const reviewSkirtHand=rightHand11.replace(rightArmHand11,reviewSkirtArm);
// Turn the far shin in about its existing knee. The continuous projection
// lands exactly at the offset used for the existing foot and dressed boot.
const farShinProjection=`translate(0 170) matrix(1 0 ${-5/28} ${27/28} 0 0) translate(0 -170)`;
const tuckedFarFoot=`<g transform="translate(-5 -1)">${rightFoot}</g>`;
const tuckedFarLeg=await continuousSkinEdge('r12-tucked-far-shin',
 `<defs><clipPath id="claude-r12-far-thigh"><path d="M0 0H140V170H0Z"/></clipPath><clipPath id="claude-r12-far-shin"><path d="M0 170H140V198H0Z"/></clipPath></defs>`+
 `<g clip-path="url(#claude-r12-far-thigh)">${rightLegSurface}</g>`+
 `<g transform="${farShinProjection}"><g clip-path="url(#claude-r12-far-shin)">${rightLegSurface}</g></g>`+
 tuckedFarFoot);
const reviewBareLegs=g('r12-far-ankle-behind-near-leg',tuckedFarLeg+leftLeg);
const reviewDressedLegs=`<defs><clipPath id="claude-r12-dressed-shin"><path d="M0 0H140V191H67V192H0Z"/></clipPath><clipPath id="claude-r12-near-boot"><path d="M0 0H67V226H0Z"/></clipPath><clipPath id="claude-r12-far-boot"><path d="M67 0H140V226H67Z"/></clipPath></defs>`+
 `<g clip-path="url(#claude-r12-dressed-shin)">${reviewBareLegs}</g>`+
 `<g transform="translate(-4 -3)" clip-path="url(#claude-r12-far-boot)">${bootsDrawing}</g>`+
 `<g transform="translate(-1 0)" clip-path="url(#claude-r12-near-boot)">${bootsDrawing}</g>`;
const reviewBodySkirt=reviewBodyBook.replace(rightArmHandR1,reviewSkirtArm).replace(bareLegs,reviewBareLegs);

const reviewSkirtSleeve=g('review-skirt-side-shaped-sleeve',
 p('M79.7 96.75Q83.6 95.65 85.5 99.1C87.3 102.25 87.95 107.2 89.65 110.16C91.3 112.95 93.1 115.85 92.45 119.15Q92.15 122.2 89.15 123.25Q86.4 123.65 85 121.1C85.55 118.85 84.5 116.6 83.3 114.35C81.7 111.75 81.25 108.8 80.15 105.5Q78.7 102.1 79.7 96.75Z',w9.base,'#a48b7d',.65)+
 p('M80.65 104.75Q82.2 107.55 83.3 111.2L85.45 115.45Q86.9 117.8 86.5 121.15L85.8 121.65L85 119.95Q85.2 117.55 83.2 114.25Q81.35 109.95 80.65 104.75Z',w9.deep)+
 p('M83.02 99.45Q85.42 100.15 86.43 103.95Q87.4 108.35 88.58 111.45Q91.16 115.5 90.75 118.05L89.4 118.65Q89.23 115.95 87.6 113.95Q85.49 110.21 84.82 106.35Z',w9.light)+
 p('M84.89 106.52Q85.74 110.19 87.86 113.18L88.73 115.71L88.05 115.52Q86.14 113.93 85.23 110.15Z',w9.turn)+
 p('M86.4 118.75Q88.65 120.2 91.6 118.45L91.35 120.45Q89.95 122.4 87.8 122.3L86.55 121.4Z','#ac9482')+
 p('M85.3 121.95Q87.85 122.8 90.2 121.7C89.15 125.45 87.9 129 88.65 132.9Q86.9 134.1 83.5 133.3Q83.3 130.75 84.35 127.95Q85.35 125.15 85.3 121.95Z',w9.base,'#a48b7d',.62)+
 p('M86.6 123.1Q87.45 123.45 88.38 122.85L87.7 126.25Q86.4 130.4 86.85 132.55L85.65 132.72Q85.05 130.35 86 127.15Z',w9.light)+
 p('M85.36 126.1L86.19 126.7L85.06 130.65L84.3 131.55Q84.23 129.65 85.36 126.1Z',w9.deep)+
 l('M86.5 124.2L87.8 124.8M86 126.18L87.15 126.8M85.6 128.3L86.6 128.85','#9e7e68',.53));
const reviewSkirtSleeveFront=await clothSurface9('review-puffed-and-fitted-skirt-sleeve',
 `<defs><clipPath id="claude-review-sleeve-under-cape"><path clip-rule="evenodd" d="M0 0H140V226H0Z ${reviewCapeFallOutline}"/></clipPath></defs>`+
 `<g clip-path="url(#claude-review-sleeve-under-cape)">${reviewSkirtSleeve}</g>`);
// The turned cuff sits over the wrist edge with the palm heel visible below it.
const reviewSkirtCuff=await clothSurface9('review-skirt-side-turned-cuff',
 p('M83.81 131.12Q86.1 132.02 88.46 131.94L89.45 133.1L88.78 134.45L87.65 134.02L86.55 134.36L85.46 133.69L84.03 133.73L83.39 132.48Z',w9.turn,'#9b8172',.52)+
 p('M84.11 131.8Q85.94 132.41 87.66 132.33L88.09 132.8Q86.61 133.2 84.18 132.71Z',w9.base)+
 p('M84.51 133Q86.48 133.48 88.81 133.04L88.6 133.95L87.59 133.71L86.59 134.07L85.56 133.51L84.59 133.46Z','#94786a'));
const reviewTopArms=reviewBookSleeveFront+reviewSkirtSleeveFront+reviewBookHand+reviewSkirtHand+reviewSkirtCuff;
const reviewSkirtGather=await clothSurface9('review-skirt-pinch-and-turn',
 p('M84.53 137.75Q86.62 137.6 88.24 139.18C89.83 141.14 90.44 143.73 92.4 145.87L94.65 150.74Q92.58 149.32 90.69 147.55Q88.95 145.63 88.29 143.67Q87.3 141.8 85.3 142.55Z',w9.turn,'#ae907a',.55)+
 p('M85.56 139.05Q86.72 138.87 88.16 140.04L89.36 142.23Q88.54 142.36 87.55 141.69L85.85 141.38Z','#8f725f')+
 p('M89.38 139.47Q90.23 140.33 90.73 142.49L90.59 143.65L89.96 143.2Q89.64 141.69 89.16 140.82Z','#907461')+
 p('M87.4 142.1Q88.8 141.99 89.45 143.31L90.04 144.84L89.16 144.48Q88.73 143.84 87.73 143.61L86.94 143.66Z',w9.cream)+
 q('M91.33 146.48L92.74 147.59L93.48 149.15L92.68 148.68L91.53 147.29Z',w9.base));
// The pale front pleat lies over the dark skirt, and the copper panel turns
// over its right edge. The hand gathers the top of the separate outer fold.
const reviewSkirtPanels=await clothSurface9('review-skirt-overlap-and-thickness',
 p('M65.6 137.5C63.08 143.12 63.13 150.39 64.55 157.94C66.4 167.63 68.4 176.97 64.1 190.84L63.08 194.3Q66.45 193.22 67.51 189.95C71.79 177.89 69.25 166.6 67.64 156.43Q65.69 146.24 65.6 137.5Z','#b8a28e')+
 p('M67 138.9Q66.17 148.13 68.65 158.01C70.5 165.57 72.8 173.44 71.25 181.57Q70.28 188.29 68.26 192.65L67.53 194.2L70.5 193.31Q73.64 186.36 74.34 179.27C74.7 169.87 72.02 161.82 70.47 153.4Q69.05 145.53 70.43 138.26Q68.64 138.72 67 138.9Z',w9.cream)+
 p('M69.65 167.45Q71.56 170.18 72.18 175.25Q72.17 181.22 69.96 184.4L69 185.22Q70.76 179.69 70.22 174.32Z','#e8dac9')+
 p('M67.17 147.52Q67.71 152.23 69.07 156.28L69.79 159.48L69.28 160.45Q67.63 157.29 66.99 152.96ZM71.64 174.99Q72.37 178.47 71.94 181.68L71.19 182.93L71.46 180.4L71.08 176.33Z',w9.light)+
 p('M73.74 137.5Q72.42 145.89 74.84 155.7C77.45 166.18 79.08 174.27 75.93 181.69L73.75 184.64L70.86 182.25Q74.05 173.66 71.9 164.62C69.29 153.63 69.45 145.42 72.09 137.49Z','#c5afa0')+
 p('M74.98 137.08L78.32 136.93Q78.2 146.52 80.22 154.76C82.85 164.31 82.51 174.89 78.22 183.9Q75.99 183.69 73.21 181.65C76.22 174.87 76.29 165.82 74.43 158.54Q71.26 146.37 74.98 137.08Z','#c47942','#a7623b',.5)+
 p('M77.64 142.3Q77.18 148.76 79.48 155.84L80.48 159.95L79.84 162.35L78.63 160.6Q75.76 154.55 75.49 152.1Q75.32 148.22 77.64 142.3ZM80.13 165.9Q80.57 173.58 78.39 178.88L77.29 180.08Q78.8 173.98 78.46 168.19Z','#a85b37')+
 p('M74.81 140.87Q73.49 146.76 75.11 154.05L76.7 161.44L76.02 165.79Q75.65 160.3 73.99 154.33Q72.28 147.59 74.81 140.87Z','#e9a56a')+
 p('M73.32 180.35Q75.76 182.24 78.52 181.78L78.42 183.03L77.48 184.11Q75.5 183.55 73.09 181.85Z','#8f4b30')+
 p('M55.25 174.31Q57.22 173.43 58.95 171.89Q57.94 182.18 53.81 190.89L53.31 190.01Q55.11 183.06 55.25 174.31Z','#3b2e2d')+
 p('M85.45 169.8Q87.3 171.45 90.44 172.7Q91.35 180.44 91.61 188.43Q89.7 185.42 88.16 180.47Z','#392c2c')+
 p('M86.58 171.16L87.7 172.04L90.11 180.97L90.46 184.58L89.59 182.98Z','#63463b')+
 p('M63.35 165.74Q64.73 173.05 64.17 179.15Q63.52 187.34 60.24 191.42L58.78 192.28Q62.23 185.65 62.6 178.88L62.48 173.29Z','#c9b49e')+
 p('M58.38 192.65Q60.81 192.84 63.16 191.75L62.65 193.38Q60.07 194.22 57.67 194.06Z','#ae9781'));
// Below the short copper fold, the long lining opens toward the right hem.
// Its turned lip ends above the pale ruffle and beside the covered boot.
const reviewFlaredSkirt=await clothSurface9('review-open-skirt-linings-and-hem',
 p('M51.75 187.7Q50.23 193.53 45.19 196.23L44.46 197.02Q47.52 198.59 50.71 197.25Q53.25 194.54 54.21 188.15L52.85 189.26Z','#30262a')+
 q('M44.72 196.15Q47.89 197.22 51.42 194.64L51.07 195.9Q48.48 198.02 45.34 197.2Z','#795641')+
 q('M45.2 196.17L47.29 196.55L49.93 195.55L49.41 196.34L47.33 197L45.46 196.75Z','#b2895b')+
 p('M86.99 173.04Q89.21 176.61 90.05 180.91C91.43 186.38 93.78 190.76 96.2 194.75L96.7 197.14Q95.5 197.6 94.27 197.15C90.91 191.87 88.16 184.78 86.68 176.89Z','#2d252b')+
 p('M89.38 181.97C91.51 187.71 93.89 191.95 95.79 194.46L96.14 196.12Q93.93 194.64 92.1 191.12Q90.5 188.36 89.38 184.52Z','#58403c')+
 q('M93.15 194.1Q94.56 195.78 96.32 196.09L96.5 197.06Q95.25 197.2 94.26 196.48Z','#80614b')+
 p('M78.13 156.72C81.73 164.23 82.48 172.56 84.25 179.33Q86.65 189.29 89.13 194.26Q85.58 195.28 81.06 198.41L78.95 196.97C80.34 190.91 80.46 183.66 79.2 176.19Q78.14 165.38 78.13 156.72Z','#b9693d','#88462f',.59)+
 p('M79.6 162.91C81.67 168.6 81.98 176.58 83.99 181.91Q85.1 187.74 87.45 193.39Q84.9 194.08 81.2 196.79C82.58 191.11 81.91 183.33 80.79 176.59Z','#db8e50')+
 p('M82.65 178.45Q83.38 185.88 84.28 188.89L86.21 193.01L84.02 194.33Q82.09 187.35 82.65 178.45Z','#efab68')+
 q('M79.17 196.41Q83.54 194.89 88.63 193.17L89.23 194.72Q84.97 196.18 81.14 198.61L79.21 197.71Z','#85442e')+
 q('M80.04 196.57Q84.02 194.86 88.5 193.64L88.29 194.5Q84.39 195.84 81.45 197.36L80.29 197.28Z','#f4bb78')+
 p('M64.05 157.01C63.65 166.08 65.47 172.05 65.32 179.03Q64.96 189.3 60.01 195.7L62.86 196.26C67.99 189.05 68.47 181.63 67.8 176.55Q67.06 166.63 65.39 158.85Z',w9.cream)+
 p('M64.67 170.98Q65.91 177.42 64.41 185.11L62.39 190.93L61.31 191.71Q64.08 183.83 64.09 178.95Z',w9.light)+
 p('M82.7 198.34Q85.62 199.56 89.09 199.06L91.03 199.66L94.77 198.94L95.66 201.25Q93.43 202.63 90.99 202.19Q87.9 203.36 84.74 202.24L82.77 201.28Z',w9.turn,'#a9907d',.52)+
 p('M83.54 199.41Q86.49 200.63 89.23 199.69L90.27 200.11L90.12 200.9Q87.08 201.73 84.07 200.54Z','#b39b86')+
 p('M91.92 199.9L94.65 199.22L95.34 200.44Q94.19 201.38 92.72 201.48Z','#c4ae98')+
 q('M84 200h1v1h-1ZM85 201h2v1h-2ZM92 200h1v1h-1Z','#e9dac8')+
 q('M86 200h1v1h-1ZM91 201h1v1h-1ZM93 201h1v1h-1Z','#d1bea9'));
const beltedSkirtFolds=await clothSurface9('r13-belt-tension-and-hem-return',
 p('M60.94 126.73Q63.38 127.88 65.71 127.79Q63.97 129.68 63.22 133.21L60.84 139.25L59.94 138.08Q60.52 132.29 60.94 126.73Z','#57423c')+
 p('M61.56 128.11Q62.72 128.45 63.99 128.49Q62.54 132.66 61.18 135.28L60.68 134.44Q60.94 131.18 61.56 128.11Z','#977b67')+
 p('M72.15 126.44Q75.38 127.07 77.64 125.94Q80.49 128.09 81.06 131.78L80.42 136.85Q79.25 134.6 78.54 132.77Q76.85 130.66 73.56 130.33Z','#96603e')+
 p('M74.6 128.44Q77.61 127.86 79.52 129.86Q80.32 130.95 80.42 133.12L79.75 132.9Q77.91 130.61 75.3 130.31Z','#754839')+
 q('M77.97 132.07Q79.74 133.5 79.92 135.96L79.44 137.23Q79.19 134.46 77.97 133.11Z','#ce8b53')+
 p('M61.5 148.74Q62.74 155.08 62.16 162.7Q61.74 169.56 58.75 175.65L56.94 177.36C58.89 170.33 59.65 161.27 59.2 155.21Z','#d9c9b6')+
 p('M64.23 160.7Q64.94 169.76 63.91 176.73Q62.54 184.56 59.62 188.69L57.58 189.32Q60.93 182.5 61.17 176.47Q61.45 167.97 62.53 164.24Z','#e8dcca')+
 p('M63.55 177.85Q64.32 180.77 63.3 184.38L60.55 190.58L59.3 190.74Q61.81 186.1 62.61 181.73Z',w9.light)+
 p('M67.6 129.5Q68.72 130.31 69.54 132.11C66.67 144.15 66.3 155.56 63.51 168.02C62.03 175.47 59.95 181.56 56.89 186.24L54.73 187.69Q57.35 181.7 59.4 172.85C62.69 159.21 64.12 142.19 67.6 129.5Z','#f1e5d5')+
 p('M67.62 132.18L68.37 132.57Q66.7 140.29 65.99 146.47L65.02 148.6Q65.46 140.4 67.62 132.18Z',w9.cream)+
 p('M64.86 152.11Q64.6 159.24 62.89 166.2Q61.45 172.61 58.98 177.93L57.82 178.62Q60.89 171.27 61.9 165.08L63.35 155.52Z',w9.cream)+
 p('M60.94 168.37Q60.52 172.84 58.83 176.79L58.09 177.31L59.12 174.01L59.92 169.61Z',w9.light)+
 p('M57.19 182.01L58.16 181.69Q57.52 184.42 56.15 185.86L55.26 186.61L55.96 184.75Z',w9.cream)+
 p('M56.76 184.99L57.14 186.01Q56.67 187.17 55.9 187.53L54.83 187.78L55.63 187.03Z','#c7b29d')+
 p('M54.72 189.6Q57.06 190.35 59.7 189.24L59.95 190.61Q58.2 192.2 55.76 192.2L54.3 191.64Z','#ad9380')+
 p('M54.79 190.08Q56.79 190.64 59.28 189.67L59 190.66Q57.07 191.72 54.62 191.22Z','#d9c7b2')+
 q('M54 191h1v1h-1ZM56 192h2v1h-2ZM59 191h1v1h-1Z','#aa907e')+
 q('M55 191h1v1h-1ZM57 191h1v1h-1Z','#d0bca6')+
 q('M59 181h1v1h-1ZM56 185h1v1h-1ZM55 187h1v1h-1Z','#e7d7c3')+
 q('M58 182h1v1h-1ZM57 184h1v1h-1ZM55 186h1v1h-1ZM54 188h1v1h-1Z','#cdb7a0')+
 p('M95.08 181.88Q97.46 189.08 102.16 193.33L104.34 194.63Q103.7 196.05 101.96 196.27C97.99 193.63 95.37 189.53 94.14 184.97Z','#433536')+
 p('M96.66 187.46Q98.9 191.53 102.29 193.31L103.71 194.42Q102.45 194.65 101.47 194.33Q97.89 192.32 96.64 189.77Z','#65504a')+
 p('M98.69 193.47Q100.73 195.15 103.92 194.52L104.23 195.6Q102.43 197.08 100.2 196.27L98.12 194.83Z','#2e2428')+
 q('M98 191h1v1h-1ZM99 193h1v1h-1ZM101 194h1v1h-1ZM103 194h1v1h-1Z','#86654b')+
 q('M100 193h1v1h-1ZM102 195h1v1h-1Z','#a67d57'));
const reviewSkirt=bottomR5+reviewFlaredSkirt+reviewSkirtPanels+beltedSkirtFolds+reviewSkirtGather;

// The lateral petal turns under the clasp. A darker attachment edge leads
// into the bow on the side that faces the hair.
const reviewBroochTurns=await materialPixels('review-brooch-petal-clasp-and-seat',
 p('M87.08 53.51Q89.63 52.33 92.68 52.91L93.31 53.54Q90.52 55.02 87.32 54.58Z','#6a3c2f')+
 q('M88.38 53.52Q90.04 52.95 91.85 53.26L92.09 53.62L90.16 54.02L88.47 54.07Z','#b2754b')+
 p('M85.89 54.39Q86.98 54.72 87.67 56.23L87.47 57.53L86.89 57.78Q86.31 56.45 85.46 55.62Z','#93543b')+
 q('M86.42 55.15L87.04 55.92L87.18 56.87L86.68 56.59Z','#d88b53')+
 p('M85.36 51.87Q86.63 51.29 87.29 52.71Q87.46 54.32 86.61 55.1Q85.54 54.96 85.12 53.72Q84.98 52.59 85.36 51.87Z','#5f392d')+
 p('M85.67 52.12Q86.53 51.81 86.84 52.69L86.9 53.66L86.35 54.46Q85.72 54.19 85.55 53.51Z','#c48756')+
 q('M85.91 52.21L86.41 52.15L86.62 52.73L86.31 53.42L85.92 53.02Z','#efb878')+
 p('M81.95 55.78Q83.53 57.28 84.51 58.62Q84.66 59.69 84.01 61.14L83.28 63.35L82.69 63.14L83.17 61.2Q83.56 59.38 82.49 58.19L81.48 57.49Z','#3b2926')+
 q('M82.96 62.18L83.61 62.48L83.22 66.51L82.62 67.12L82.38 65.72Z','#3e2c28'));
const reviewHeadwear=headwearR6+reviewBroochTurns;

export const remake={
 id:'claude',label:'铜橙书香 · 抱书提裙',
 revision:'claude-human-review-r20-elbow-book-and-fold-finish',
 humanReview:{round:20,focus:'Soften the inside of the book-side elbow, separate hard binding glints from sleeve light, and finish the low apron and sleeve-side curl turns.'},
 references:[
  'ai-reference/claude/standard.jpg','ai-reference/claude/README.md','ai-reference/claude/a-pose.png','ai-reference/claude/A-POSE.md','ai-reference/claude/body-standard.png',
  'ai-girls-atlas/characters/claude/README.md',
  'ai-girls-atlas/assets/zipzippipe/claude/normal-zipzippipe-pixiv-148186519-p02.jpg',
  'qq-show-classic/top/default.gif','qq-show-classic/bottom/default.gif','qq-show-classic/makeup/default.png',
  'qq-show-classic/outfit/白色公主裙黄色捧花套装.gif','qq-show-classic/outfit/蓝白学院风连衣裙.gif',
  'qq-show-classic/front-hair/红棕公主卷发.gif',
  'qq-show-classic/outfit/白色印花一字肩长袖套装.gif','qq-show-classic/outfit/白色开衫长裙套装.gif',
  'qq-show-classic/outfit/缎面白色礼服套装.gif','qq-show-classic/outfit/蓝白学院风连衣裙.gif',
  'LLM-show-classic/ai-workspace/previews/native-hand-reference-20261110/README.md'],
 analysis:{humanReview:'2026-11-25 素体参考第 10 轮。侧发饰主瓣转为深铜色，窄暖扣自瓣面提亮，贴发一侧压短暗边。素体参考第 9 轮。肩侧铜发在内外卷交叠处压深暗谷，转面只留短窄亮峰，贴袖暗缝沿用。素体参考第 8 轮。降低外露眉尾、眼睑端点及下颌转面的局部对比，沿用茶棕虹膜与原眼线位置。素体参考第 7 轮。书脊提暖棕转面，页边用薄浅层和短页纹交替，掌根下沿用两档短暗面压住封面。素体参考第 6 轮。加深象牙披肩的颈口压褶，让右侧肩幅斜铺到袖前，用短亮边区分翻折的里外。素体参考第 5 轮。短橘片下叠出外展的长橘衬，黑衬以错位厚边收口，浅褶亮面向外展开，右侧褶裾略落后于黑衬。素体参考第 4 轮。白衣胸口皱褶照旧，黑束腰下缘的连续暗条改成两侧短暗楔，中央给原生腰扣留开口。素体参考第 3 轮。放低主刘海的斜向收尖，局部分开斜分的发根、主束转面和贴脸短束，保留额顶轮廓。素体参考第 2 轮。低垂侧从肘窝转向腕掌跟，翻袖口压在腕缘前，交接处的铜发压出细暗缝。素体参考第 1 轮。依据橘白礼服立绘、A-pose 和 body-standard 核对抱书臂方向；单一掌指轮廓叠在胸带与书面前，肘弯转面和书面接触阴影随动作重画。此前正式第 5 轮。只改原生茶棕虹彩、上睑和近瞳高光的局部像素颜色，保持脸透明度、位置和表情。正式第 4 轮只调整象牙主褶、偏橙侧片和深暗后摆之间的压叠，保留提裙手下的局部褶。正式第 3 轮仅改书册封页、拇指按页边和袖口的可见接触，并保留其素体。正式第 2 轮按 A-pose 补额边低斜分、长短不等发束和花饰侧暗谷。正式第 1 轮的提裙手轮廓与指群短长重新安排，缩小袖口前缘，近侧前发束转向衣身，近掌背后的铜发压暗。以前五张试稿的第 5 张为底稿。底稿按 A-pose 修正贴眉侧束与中央垂束，头锚点保留 x69.5。保留标准立绘的抱书、提裙动作，连画两侧肩肘到掌的体块并重配袖口。采用肩袖在后、硬书居中、折回的前臂和向上指群在前的叠层。历史构造说明随下列字段保留，新旧分数独立。',pose:'保留normal p02左臂内收抱书、右手近侧裙、双脚前后承重的主要动作类别；中小角度适配不因pose扣分。R7只修肩胸腰胯、肘腕和掌指的连接/收放，不为贴合立绘小角度另摆整身。',classic:'本轮实际重看normal p02、default与20张不同穿衣姿态、人类审校和R6独立逐区反馈；不继承历史body98或旧立绘90.25作本轮通过。铜橙发、琥珀瞳、奶白/橙/深棕衣裙和金铜花饰按对应部位色相适配；明暗饱和度服务Classic材质，不强求normal具体色号。',construction:'R7肩胸腰胯改为单片连续皮肤面，取消遮住全部胸腰胯的灰直桶连体衣；只保留小胸带和曲边底裤供独立审查，躯干到股根不再描水平端盖。左抱书臂用一体肘曲，右臂以同一轮廓给出肘部与前臂收放、腕掌相接；指群随书面收拢。上衣、袖袋、肘窝、袖口收褶和胸腰主面同步重画；奶白长裙重绘整块亮峰/主面/褶谷、侧手牵引与波褶下摆，未用只补纹理代替体积。既有真实default calf/foot与source map保留，历史量测未解项不因新hash清除。素体上看不见的裸腰胯没有原生真值，不宣称精确还原。R8再从头冠偏分、彼此叠压且宽窄变化的长后发束、贴脸长短束重构头发；每束有根部深面、转面和窄反射，不使用重复等宽线圈或旧螺旋卷。已实看新原生R02/R03/R05，只借紧凑掌体/短指群/物前拓扑，重新画书面压力与捏布点；右腕到掌是完整一体轮廓，无单独腕端盖。R9接收body84/head2 84.45/body3 80.85/upper2 80.45，不继承旧通过分。左右肩到掌各为完整外轮廓，成衣手只是实际裁显；右肘外放、前臂内收，主亮面分成肩、肘、前臂短转面。实看白色印花一字肩长袖、白色开衫长裙、缎面白色礼服、蓝白学院风连衣裙4个原生源，重画浅边白袖袋/袖口压褶、收腰黑绸、内裙褶谷与外披翻边、折叠橙垂片，弃中途虚构ruffle灰楔和非normal中央绑带梯。后发改实心不等长扇出，不保留长空环。R10落实新的人类反馈：优先饱满肉面与Blingee华丽中分层/线条清楚。保R9肩肘方向，只补右远端前臂/腕/掌跟的真实体积、移除细尖锥；左已确认书指接位保留并补掌跟压力。原生R01/R02/R03/R05/R11只借可见腕掌语法。袖口、翻边与下摆画短厚边、明确暗谷/亮峰，不做全局锐化或模糊；后发恢复不等长松弯主束与主谷，保合理负形而非空环或橙叶。R9独立还原91.50/body86/head2 86.20/body3 85.20/upper2 83.70均不继承本稿。R11接收R10还原93.30/body89/head2 89.20/body3 88.85/upper2 87.35，独立分不继承。低掌跟/拇指根加短而饱满的肉面，保完整腕桥，短指群向裙布收合；书手已成立的接位保持，补袖腔/书缘短压影。白内裙主面和谷面随受力转折、宽窄变化，弃贯长等亮浅轨；橙垂片给更明确主谷/内翻。松卷/C尾保轮廓，在根叠压、卷内谷与小束转面上补层级，不回宽叶或碎亮噪。native书台保留，back N/A。'},
 landmarks:{head:[69.5,69],neck:[69.5,91],leftShoulder:[57.5,97.5],leftElbow:[49.7,118.4],leftWrist:[58.2,111.1],rightShoulder:[81.7,98.9],rightElbow:[89.1,118.1],rightWrist:[86.25,132.4],waist:[69,122.5],hip:[68.5,139],leftKnee:[62.5,167.5],rightKnee:[75.5,170.5],leftAnkle:[57.5,201.5],rightAnkle:[69.5,197.5]},
 landmarkRevision:{previousEstimatedKnees:[[61.5,170.2],[75.8,171.5]],previousEstimatedAnkles:[[56.8,203.5],[74,200.8]],reason:'Landmarks use SVG physical coordinates. The far shin terminates at the R12 translated foot. The final arm turns use the existing shoulder, elbow, and wrist anchors.'},
 body:reviewBodySkirt,
 measurementCautionR9:'Arms are whole continuous shoulder-to-palm silhouettes. Old isolated upper/forearm probes cannot blindly treat a cut crossing the nearby folded palm/upper arm as one bone width. The far shin receives a diagnostic and dressed reprojection; the prior calf construction remains baseline provenance.',
 stanceRevision:{nearAnkle:[57.5,201.5],farKnee:[75.5,170.5],farAnkle:[69.5,197.5],farFootOffset:[-5,-1],farShinProjection},
 bodyRevision:{revision:'claude-human-review-r20',previousBodyHash:'39ee02664726b1ede763b2f5b4aceeb4b7f89c8444c5fdeeb930c19625498214',scope:'Round the inside of the folded book arm with a short muted warm plane. Retain the low wrist, thumb grip, arm anchors, and foot contacts.',historicalFindings:'Pending independent audit'},
 thighRevision:{scope:'Only R4-confirmed right visible thigh middle; source/audit probes unchanged',coordinate:'Input SVG physical; envelope y in PNG array-centre = physical-.5',targetAxis:[75,75.37008437617943,74.95767810487753,75],targetRange:[148,170],geometricSupport:[154,167.4],paintAreaWindow:[154,169],peakFraction:.19,rise:[154,159],plateau:[159,161],middleTransition:{range:[161,163],from:.19,to:.115},distalPlateau:{range:[163,165.4],fraction:.115},fall:[165.4,167.4],curve:'Quintic smootherstep envelope and common-Jacobian C1 cubic Hermite vector pieces; zero displacement and derivative at support ends',coverage:'One continuous SVG perimeter with geometricPrecision and .65px rim supplies real area coverage through a single alpha mask over opaque pigment planes. Exact perimeter-to-final alpha is recomputed; no hand-filled alpha, row shifting or per-pixel opacity patches.'},
 calibration:{head,torso:torsoR7,leftArm:reviewBookArm,leftUpperArm:reviewBookArm,leftForearm:reviewBookArm,leftHand:reviewBookHand,rightArm:reviewSkirtArm,rightHand:reviewSkirtHand,rightArmHand:reviewSkirtArm,rightLegR5Drawing,rightThighPerimeter,bareLegs:reviewBareLegs,leftLeg,rightLeg:tuckedFarLeg,leftFoot,rightFoot:tuckedFarFoot,leftLegBeforeCalf,rightLegBeforeCalf,leftNativeCalf,rightNativeCalf,underwear:diagnosticSeparatesR7},
 footCorrespondence:{method:'Actual default complete feet, integer rigid translation; far calf projected from the unchanged knee to the shifted ankle',coordinateConvention:'PNG array centre; SVG physical = array +(.5,.5)',left:{sourceBox:[40,199,65,212],translation:[4,2],sourceAnkle:[53,199],targetAnkle:[57,201]},right:{sourceBox:[70,199,90,212],translation:[-7,-2],sourceAnkle:[76,199],targetAnkle:[69,197]}},
 nativeLayers:{prop:nativeBookStand},
 calfConstruction:{"method":"Continuous 2D Frenet inverse map of actual native calf, fitted cubic source/target axes and arc-length correspondence; normalScale1, bilinear alpha. Compiled editable SVG colour clusters, no bitmap embedding or per-row displacement.","source":"qq-show-classic/bottom/default.gif","sourceGifSha256":"8b46e2a0db49c6d2a26c780a9e85a59f9bd5b26932e3c8b90f215c93f2facbf9","selectedKernel":"bilinear","rim":"Warm single-pixel occupied edge cleanup; source control alpha retained","constructions":[{"side":"left","sourceKnee":163,"targetKnee":167,"sourceAnkle":199,"targetAnkle":201,"sourceBezierX":[61.5,58.55749892033344,53.53423489961937,53],"targetBezierX":[61.5,58.10456781898002,55.339836091716,57],"sourceArcLength":37.074459002411466,"targetArcLength":34.581592258095206,"axialProjectionScale":0.9327605361913949,"normalScale":1},{"side":"right","sourceKnee":164,"targetKnee":170,"sourceAnkle":199,"targetAnkle":198,"sourceBezierX":[75,76.70861319829217,76.0439244127283,76],"targetBezierX":[75,76.34740487035316,74.59820689559677,74],"sourceArcLength":35.053438722238134,"targetArcLength":28.084478093577435,"axialProjectionScale":0.8011903858025905,"normalScale":1}]},
 skinEdgeRepairs,
 layers:{'hair-back':reviewHairBack,legs:reviewDressedLegs,bottom:reviewSkirt,'top-body':reviewTopBodyBook,face:faceR6,'hair-front':reviewHairFront,headwear:reviewHeadwear,'top-arms':reviewTopArms,prop:reviewProp,back:''},
};

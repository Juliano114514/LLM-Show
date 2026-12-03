// Qwen — body first, source-calibrated classic QQ Show pose.
import {sharp,toPixelSvg} from '../pixel-svg.mjs';
import {fileURLToPath} from 'node:url';
import {readFile} from 'node:fs/promises';
const p=(d,fill,stroke,width=.75)=>`<path d="${d}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`:''}/>`;
const l=(d,stroke,width=.7)=>p(d,'none',stroke,width);
const g=(id,markup)=>`<g id="qwen-${id}">${markup}</g>`;
const sp=(d,fill,stroke,width=1)=>`<path shape-rendering="crispEdges" d="${d}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`:''}/>`;
const sl=(d,stroke,width=1)=>sp(d,'none',stroke,width);
const s={ink:'#df9045',shade:'#fdc68f',mid:'#fbdabb',light:'#fde7cf',shine:'#fee8cf'};
const c={ink:'#353454',dark:'#414366',shade:'#535d8b',mid:'#7e8bb9',light:'#adbce0',shine:'#dce5fa',white:'#fffdfb',gold:'#c2a376',paleGold:'#e9d8ad',cream:'#ece9f1',fold:'#c6c7dc',lavender:'#9399c0',silkDark:'#989bb8',silkMid:'#d9daea',robeLight:'#6878aa',robeRoot:'#292a45'};
const content=svg=>svg.replace(/^[\s\S]*?<svg\b[^>]*>/,'').replace(/<\/svg>\s*$/,'');
// R6: hand-painted directional pigment planes, clipped to the existing lock /
// garment silhouette. Materials keep finite native-scale colors and solid
// outer pixels, rather than rendering soft outlines around every tiny fold.
async function materialPixels(id,markup,paint='',materialPalette=Object.values(c),preserveSkin=true){
 const raster=svg=>sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226">'+svg+'</svg>')).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const {data,info}=await raster(markup),over=paint?(await raster(paint)).data:null;
 const colors=materialPalette.map(hex=>[0,2,4].map(n=>parseInt(hex.slice(n+1,n+3),16)));
 const skin=Object.values(s).map(hex=>[0,2,4].map(n=>parseInt(hex.slice(n+1,n+3),16)));
 for(let i=0;i<data.length;i+=4){if(data[i+3]<=128){data[i+3]=0;continue;}
  const rgb=over&&over[i+3]>128?[...over.subarray(i,i+3)]:[...data.subarray(i,i+3)];
  const pigments=preserveSkin&&rgb[0]>210&&rgb[0]>rgb[1]+20&&rgb[1]>rgb[2]+18?skin:colors;
  const nearest=pigments.reduce((best,pigment)=>{const distance=pigment.reduce((sum,value,n)=>sum+(value-rgb[n])**2,0);return !best||distance<best.distance?{pigment,distance}:best;},null).pigment;
  [data[i],data[i+1],data[i+2]]=nearest;data[i+3]=255;
 }
 return g('r6-'+id,content(await toPixelSvg(await sharp(data,{raw:info}).png().toBuffer(),{title:'Qwen R6 '+id+' · directional pigment clusters'})));
}
// Local bone placement preserves normal flesh width while changing only
// the scaffold's projected length/angle. Not whole-image/whole-body scaling.
function placeBone(markup,a,b,c,d){
 const u=[b[0]-a[0],b[1]-a[1]],v=[d[0]-c[0],d[1]-c[1]],lu=Math.hypot(...u),lv=Math.hypot(...v),t=u.map(x=>x/lu),q=v.map(x=>x/lv),n=[-t[1],t[0]],m=[-q[1],q[0]],k=lv/lu;
 const A=q[0]*k*t[0]+m[0]*n[0],B=q[1]*k*t[0]+m[1]*n[0],C=q[0]*k*t[1]+m[0]*n[1],D=q[1]*k*t[1]+m[1]*n[1],E=c[0]-A*a[0]-C*a[1],F=c[1]-B*a[0]-D*a[1];
 return '<g transform="matrix('+[A,B,C,D,E,F].join(' ')+')">'+markup+'</g>';
}
function normalCalibrate(markup,center,tangent,scale,shift=0){
 const len=Math.hypot(...tangent),tx=tangent[0]/len,ty=tangent[1]/len;
 const a=tx*tx+scale*ty*ty,b=(1-scale)*tx*ty,d=ty*ty+scale*tx*tx;
 const e=center[0]-a*center[0]-b*center[1]-ty*shift,f=center[1]-b*center[0]-d*center[1]+tx*shift;
 return `<g transform="matrix(${a} ${b} ${b} ${d} ${e} ${f})">${markup}</g>`;
}

// The real default face silhouette, ears and chin are preserved exactly.
// Internal cosmetics are cleared into discrete source-color face planes.
const faceRaw=await sharp(fileURLToPath(new URL('../../../../qq-show-classic/makeup/default.png',import.meta.url))).ensureAlpha().raw().toBuffer({resolveWithObject:true});
const faceBytes=Buffer.from(faceRaw.data);
for(let y=54;y<=84;y++){
 const xs=[];for(let x=45;x<95;x++)if(faceRaw.data[(y*140+x)*4+3]>128)xs.push(x);
 if(!xs.length)continue;
 for(let x=xs[0]+2;x<=xs.at(-1)-2;x++){
  const i=(y*140+x)*4;if(faceRaw.data[i+3]!==255)continue;
  const color=Math.abs(x-69.5)>13?[251,218,187]:[253,231,207];
  faceBytes[i]=color[0];faceBytes[i+1]=color[1];faceBytes[i+2]=color[2];
 }
}
const head=content(await toPixelSvg(await sharp(faceBytes,{raw:faceRaw.info}).png().toBuffer(),{title:'Qwen · exact default head contour'}));

// R3: each leg is one continuous contour with whole source-palette planes.
// The earlier per-row displacement broke the knee light into reverse steps.
// These editable Beziers follow the thigh/knee/calf/ankle volumes separately;
// their bone-normal widths are measured against the same default segments.
const legSkin=d=>{
 const points=/^M([\d.]+ [\d.]+)L([\d.]+ [\d.]+)([\s\S]*)Z$/.exec(d);
 if(!points)throw new Error('Leg top opening must remain explicit');
 return sp(d,s.mid)+sl('M'+points[2]+points[3]+'L'+points[1],s.ink);
};
const legParts={
 right:g('crossing-rear-leg-and-lifted-heel',
  legSkin('M70 139L80.6 139Q80.9 147 77.4 155Q75 160 73 163Q72.3 167 74.6 172.6Q78.1 180 78.9 188.5Q79.1 192 81 194.8Q82.6 197.4 81.4 199.3Q80.2 200.1 78.8 200.5L76.2 204.9Q73.2 208.1 69.7 206.4Q67.5 205.5 69.5 203L73.2 198.6Q74.3 196 73.3 191.7Q71.8 184 68.5 177Q65.6 170.8 65.7 164.7Q65.9 161.5 66.6 157Q67.5 148.5 70 139Z')+
  sp('M72 140L78.7 140Q78.8 148.6 74.6 157L71.8 163.8Q71.1 167.9 73.4 173.9Q77.1 182.6 77.2 189.4Q77.4 193.5 79 195.8L78.9 198.1L76.8 199.3L74.5 203.8Q72.3 205.5 70.5 205L72.2 202.6L75 198.3Q75.8 193.9 74.4 189.8Q72.5 182 69.9 176.8Q67 170.1 67.4 164.8Q67.8 157.4 69.2 151.2Z',s.light)+
  sp('M72.8 160.2L73 163.8L71.8 167.2L70.4 166.4L70.7 163.6ZM77.1 190.1L78.2 193.3L79.9 196L79.1 197.7L77.1 195.5L76.1 191.3ZM76.1 200L77.3 200.5L75.2 203.9L73.6 205.3L72.5 205.1Z',s.shade)),
 left:g('crossing-front-leg',
  legSkin('M57.4 139L68.8 139Q69 148.5 71 154.5Q73.3 160.5 73 164.1Q72.6 171.6 71.4 176.8Q69.1 186.1 68 194.4Q67.8 198.1 69 201.7L61.5 201.7Q62.5 196.7 62.6 191.1Q62.8 183 64.2 176.7Q65.2 170 64 165.6Q62.9 161.4 60.8 156.5Q58.2 149 57.4 139Z')+
  sp('M59.1 141L66.7 141Q66.8 148.6 69.1 155.2Q71 160 70.8 164.1Q70.3 171.2 69.4 176.1Q67.4 184.8 66.3 194.5Q66 197.5 67.5 201L63.2 201Q64.6 193.4 64.1 190.2Q65 182 66.1 177.7Q67.1 170.8 65.7 165.2L62.1 155.7Q59.8 148.9 59.1 141Z',s.light)+
  sp('M69.7 157.4Q71.8 161 70.7 165.5L69.2 169.6L67.9 169.3L68.9 165.1Q69.5 161.9 68.6 158.2Z',s.shade)+
  sp('M68 171.3L69.4 170.2Q69.1 176.1 67.5 181.3L66 191.6L65 192.3Q65.2 184.8 66.8 178.3Z',s.shine)),
};
// The planted foot uses the native instep and toes. The lifted heel is
// drawn above as part of the rear leg so the ankle and toe can carry its pitch.
const defaultFeetSource=fileURLToPath(new URL('../../../../qq-show-classic/bottom/default.gif',import.meta.url));
const foot=await sharp(defaultFeetSource).extract({left:40,top:198,width:30,height:14}).png().toBuffer();
const footPng=await sharp({create:{width:140,height:226,channels:4,background:'#00000000'}}).composite([{input:foot,left:52,top:198}]).png().toBuffer();
const nativeFoot=content(await toPixelSvg(footPng,{title:'Qwen · planted native foot translated under the front knee'}));
legParts.left=g('left-continuous-leg-and-native-foot','<defs><clipPath id="qwen-front-ankle-to-native-foot"><path d="M0 0H140V198H0Z"/></clipPath></defs><g clip-path="url(#qwen-front-ankle-to-native-foot)">'+legParts.left+'</g>'+nativeFoot);
const bareLegs=g('default-right-leg',legParts.right)+g('default-front-left-leg',legParts.left);
const torso=g('body-torso',
 sp('M65 85.5Q69.8 87.3 74 85.6L74.2 90.4Q78.7 92.3 82.3 95.6Q84 100.3 80.8 105.8Q77.1 111.3 76.1 117.9Q75.6 122.1 78.9 128.1Q82.2 134.6 80.7 142.1L79.6 147L72 147L69.9 144.9L66.7 147L57.8 147Q55.6 140.6 57.5 133.7Q59.3 128.3 61.3 123.7Q62.4 120.7 61.6 116.4Q60.3 110.2 57.4 104.1Q54.2 97.5 56.2 93.5Q60.3 90.9 64.8 89.8Z',s.mid,s.ink)+
 sp('M66.4 89L66.5 92.6Q61 93.9 59.9 98.3Q60.1 104.6 62.9 109.6Q65.5 115.2 65 121.9Q63.9 127.2 61 133.8Q58.7 139.3 60 145.3L65.8 145.3L69.7 142.1L74.1 145.1L78.8 144.7Q80.5 138.4 77.3 130.9Q73.7 123.8 73.9 117.5Q74 111 77.3 105.3Q80.8 99.3 75.3 95.4L72.3 92.8L72.3 89.1Z',s.light)+
 sp('M65.4 85.8Q69.5 88.3 73.6 86L73.8 89Q69.5 91.3 65.3 88.8Z',s.shade)+
 sp('M76 99.4Q78.3 101.4 77.4 104.2Q74.7 110 74 114.4L72.9 117.2L72.4 114.6Q73.2 108.1 75 104Z',s.shade)+
 sl('M62.5 94.4Q65.2 93.9 68.2 95M71.1 95.8Q73.6 95.4 76.1 96.5M68.8 126.2L69.2 126.9',s.shade));
const leftUpperDrawing=g('left-upper-arm',
 sp('M56.5 94.8Q53.3 94 51.7 98.9Q48.9 104.4 47.2 110.9L46.2 114.7Q45.3 117.7 47.2 119.6Q49.5 121.2 51.5 117.4L54.4 111.2Q57.3 105.9 57.9 101Q59.3 96.3 56.5 94.8Z',s.mid,s.ink)+
 sp('M54.7 97Q52.6 100.4 51.7 104.3Q50.8 109.5 48.5 113.7L47.9 116.8L49.4 117L51.4 113.2Q54.8 107.5 55.7 101Z',s.light));
const leftUpper=normalCalibrate(leftUpperDrawing,[52.5,105.5],[-8,20],.84);
const leftForeDrawing=g('left-forearm',
 sp('M46.1 113.9Q44.6 117.4 46.4 119.8Q48.4 122 51.1 119.8Q53.3 118 54.3 115.7Q55.8 113 58.3 110L55.5 106.7Q52.4 109 48.9 112.8Z',s.mid,s.ink)+
 sp('M47.2 116.5Q46.9 118.4 48.7 118.6Q50.9 118 53 114.5Q54.5 112.2 56.8 109.6L55.6 108.3Q52.7 110.8 50.8 113.1L49 115.8Z',s.light)+
 sp('M48.1 114.7L49.3 113.6L51.2 113.4L50.6 114.5L49 116.1L47.6 116.4Z',s.shade)+
 sp('M50.3 117.4Q51.8 116.2 52.4 114.8L53.5 114.7L52.1 117.2L50.6 118.7L49.6 118.9Z',s.mid));
const leftFore=normalCalibrate(leftForeDrawing,[52.5,113.4],[8.7,-9.5],.98);
// The carry-side shoulder rolls down while the arm hangs clear of the hip.
// The body and glove use the same elbow and wrist positions.
const rightUpperDrawing=g('right-upper-arm',
 sp('M81.1 95.2Q83.4 94 85.6 97Q87 99.1 87.8 101.8Q89.5 105 91.9 108.4L96.1 114.6Q96.9 116.6 96 118.4L94.9 119Q93.7 119.6 92 117.4L87.8 111Q84.4 106.8 81 103.5Q79.2 101.7 78.9 99Q79 96.7 81.1 95.2Z',s.mid,s.ink)+
 sp('M81.9 97Q83.6 96.7 85.2 99.4Q86.3 102 87.2 103.6L92.5 111.8Q95.1 115 94.5 117.1L93.1 115.6L89.7 109.6L84.1 103Q82.1 101.4 81.9 97Z',s.light)+
 sp('M82.3 99L84 99.2L85.3 101.1L85.9 103L85.1 103.3L84.2 102L83.1 101.1Z',s.shine));
const rightUpper=placeBone(normalCalibrate(rightUpperDrawing,[87.4,106],[12,20],.95),[82,97],[94,117],[81.5,99],[91.5,116]);
const rightForeDrawing=g('right-forearm',
 sp('M92.2 116.6Q93.1 114.5 95.4 115.7Q97.8 117.3 97.6 121.7Q97.3 125.9 98.3 130.4Q99.3 133.2 99.4 136.4Q99.9 138.4 98.3 139.5Q96.3 140.3 95.3 138.5Q93.2 134.3 92.7 129.8Q91.9 125.4 91.8 121.2Q91.2 118.8 92.2 116.6Z',s.mid,s.ink)+
 sp('M93.5 117.4Q95.8 117.2 96.2 120.9Q95.9 125.4 96.6 128L98 134.6L97.5 137.7Q95.4 134.5 94.9 131.5L94.2 125.9Q93.2 121.5 93.5 117.4Z',s.light)+
 sp('M93 118.1L94 118.7L94.1 121.9L93.6 123L92.9 121.2Z',s.shade)+
 sp('M95.4 127L96.1 130.4L96.8 133.4L96.7 134.4L95.7 132Z',s.shine));
const rightFore=placeBone(rightForeDrawing,[94,117],[97,138],[91.5,116],[95.2,134.6]);
// Wrist heel, thumb and two compact finger groups wrap the fan pin.
const leftHand=g('fan-grip',
 sp('M52.5 110.3Q53.1 108 54.2 106.3Q54.7 104.7 56.6 104.3Q57.8 104 58 105L57.3 106.5L59.4 106Q60.7 106.2 60.7 107.3L59.8 108.4Q59.7 110 57.9 110.8Q56.4 111.5 55.2 112.6Q53.6 113 52.5 110.3Z',s.mid,s.ink)+
 sp('M53.6 110Q54 108 55.2 106.6L56.5 105.4L56.2 107L57.3 107.9L59.4 107.5L58.6 108.7L56.1 109.5L54.7 111.1Z',s.light)+
 sp('M55.1 110.4L56.5 109.4L58.2 108.9L59.4 108.6L58.7 109.9L57.1 110.3L55.3 111.8Z',s.shade));
// The carrying hand hangs with the chain load, with the fingers curling
// inward under the knuckles and the thumb crossing the upper grip.
const rightHand=g('bag-carry',
 sp('M93.4 132.8Q94.8 132 96.1 133.1L97.8 135.8Q99.6 136.5 100.7 138.3Q101.2 139.9 100.2 141.2Q99.5 142.4 98.6 142.2Q97.5 143.1 96.5 141.8L95.8 140.7Q94.6 141.6 93.9 140.4Q93.1 139.2 93.9 137.6L94 135.8Q93.3 134.6 93.4 132.8Z',s.mid,s.ink)+
 sp('M94.7 133.8Q95.5 133.6 96.3 135.2L97.5 137.1Q99.2 137.7 99.5 138.7L98.5 139.6L97.2 139.1L96.2 137.7L95.1 137.8L94.7 139.1L94.2 138.5L94.7 136.3Z',s.light)+
 sp('M96.6 138L97.5 139.1L98.4 140L99.8 139.6L99.4 140.9L98.2 141.7L97.6 141.1L96.7 140L95.8 140.4L94.9 140.1L95.1 139.3L95.8 138.6Z',s.shade));
// Small interior skin planes remove artificial seam bars where two authored
// contours meet; the external elbow silhouette and measured arm volume remain.
const jointPlanes=g('continuous-elbow-skin-planes',
 sp('M47.7 115.8Q48.4 117.3 49.6 117.6L50.4 116.1L49.2 115.6Z',s.mid)+
 placeBone(sp('M93.2 116.3Q94.1 117.3 95.2 117.6L95.4 119.7L94.1 120L93.2 118.9Z',s.mid),[94,117],[97,138],[91.5,116],[95.2,134.6]));
// Separate neutral garments keep the real waist / iliac contour inspectable.
// They are body-study clothes, not a long board covering the torso anatomy.
const undergarment=g('neutral-cropped-vest-and-brief',
 p('M59.6 97.3Q69.2 102.1 79 99.2Q77.5 105.7 76.6 111.8L76.5 117.3Q70.5 120.2 61.5 118.1L62.3 112.2Q61.4 104.4 59.6 97.3Z','#e3dfeb','#9b93b0',.7)+
 p('M62.5 102Q69.5 105 75.8 103.3L74.4 110.3L74.2 115.9Q69.2 117.7 63.8 116.7L64.5 111.1Z','#fbf6ff')+
 l('M62.9 116.9Q69.6 118.7 75.3 116.5','#c3bace',.6)+
 p('M57.5 132.1Q68.5 133.5 80.7 129.9L80.7 137.1Q74.8 139.6 69.8 144Q64.7 140.6 57.8 139.5Z','#e3dfeb','#9b93b0',.7)+
 p('M60.2 134.5Q68.4 136 78.8 133.4L78.2 136.3Q73.1 138.6 69.8 141.3Q64.9 138.5 60.9 137.7Z','#fbf6ff')+
 l('M58.5 133.7Q68.7 135.4 79.3 131.8','#c3bace',.6));
const palmLeft=leftHand,palmRight=rightHand;
// R4 changes light only. These short planes follow the folding forearm,
// palm heel and curled fingers; the independently verified geometry stays put.
const armLightPlanes=g('r4-short-anatomical-light-planes',
 sp('M52.1 102.7Q51.5 105.4 50.3 107.3L51.7 108.6Q53.1 106.1 53.5 103.4Z',s.shade)+
 sp('M48.3 116.6Q49.5 114.2 51.8 112.5L53 111.8Q52.1 113.7 50.8 115.5L49.4 117.4L48.1 117.7Z',s.light)+
 sp('M48 114H49V115H48ZM49 113H50V114H49ZM48 118H50V119H48ZM50 117H51V118H50Z',s.shade)+
 sp('M49 114H50V115H49ZM49 115H51V116H49ZM48 117H49V118H48ZM50 117H52V118H50Z',s.mid)+
 sp('M50 116H51V117H50ZM51 115H52V116H51Z',s.light));
const gripRootPlanes=g('fan-palm-flexion',
 sp('M54.5 109.5L55.4 108.5L56.3 108.7L55.8 109.8L55 110.1Z',s.light)+
 sp('M56 109.3L57 108.7L58.6 108L58.7 108.8L57.2 109.7L56 110Z',s.shade));
const carryRootPlanes=g('carry-palm-flexion',
 sp('M94.3 133.4L95.5 134L96.4 135.3L97.5 136.4L97.9 138.2L97 138.5L96 137.3L95 136.6L94.7 135.3Z',s.light)+
 sp('M95.7 138L96.4 137.9L97.4 139.3L98.2 139.8L97.9 140.7L96.9 140.2L96.1 139.3Z',s.shade)+
 sp('M95 135H96V136H95ZM95 136H97V137H95ZM96 137H97V138H96Z',s.mid)+
 sp('M96 138H97V139H96ZM97 139H98V140H97Z',s.light));
// The bag pulls below the wrist. Split the long lit strip into a forearm
// plane, a concave wrist turn and the rounded back of the hand.
const carryTurnPlanes=g('classic-r2-carry-pressure',
 sp('M92.4 120.1L94.4 122.2L94.8 126.3L95.7 129.7L95.3 131.7L94.2 130.7L93.6 127.1L93.2 124.5L92.2 122.7Z',s.mid)+
 sp('M93.9 125L94.9 126.2L95.6 129.6L94.7 130.1L94.1 128.4Z',s.light)+
 sp('M95 130.1L96.7 131.5L97.1 133.2L96.4 134.5L95.4 133.2L95.5 132Z',s.shade)+
 sp('M94 129H95V131H94ZM95 131H96V133H95ZM96 133H97V134H96Z',s.mid));
// Join the calibrated silhouettes before final skin ink. Interior segment
// end-caps are removed, so the elbow and wrist cannot become orange cuffs.
// The union alpha stays identical to those editable source arm/palm contours.
async function finishJoinedArms(markup){
 const raw=await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226">'+markup+'</svg>')).ensureAlpha().raw().toBuffer({resolveWithObject:true}),bytes=Buffer.from(raw.data);
 const on=(x,y)=>x>=0&&x<140&&y>=0&&y<226&&raw.data[(y*140+x)*4+3]>128;
 for(let y=93;y<151;y++)for(let x=40;x<105;x++){
  const i=(y*140+x)*4;if(!on(x,y))continue;
  const edge=!on(x-1,y)||!on(x+1,y)||!on(x,y-1)||!on(x,y+1);
  if(edge){bytes[i]=223;bytes[i+1]=144;bytes[i+2]=69;}
  else if(bytes[i]===223&&bytes[i+1]===144&&bytes[i+2]===69){bytes[i]=251;bytes[i+1]=218;bytes[i+2]=187;}
 }
 const plane=async markup=>sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226">'+markup+'</svg>')).ensureAlpha().raw().toBuffer();
 const interior=await plane(armLightPlanes),grip=await plane(gripRootPlanes),carry=await plane(carryTurnPlanes+carryRootPlanes);
 for(let y=101;y<149;y++)for(let x=47;x<103;x++){
  const i=(y*140+x)*4;if(raw.data[i+3]!==255)continue;
  const edge=!on(x-1,y)||!on(x+1,y)||!on(x,y-1)||!on(x,y+1);
  if(!edge&&interior[i+3]>128)interior.copy(bytes,i,i,i+3);
  if(!edge&&grip[i+3]>128)grip.copy(bytes,i,i,i+3);
  if(!edge&&carry[i+3]>128)carry.copy(bytes,i,i,i+3);
 }
 return content(await toPixelSvg(await sharp(bytes,{raw:raw.info}).png().toBuffer(),{title:'Qwen · joined arm silhouettes, original alpha, short directional palm light planes'}));
}
const joinedArmInput=leftUpper+leftFore+rightUpper+rightFore+jointPlanes+palmLeft+palmRight;
const finishedArms=await finishJoinedArms(joinedArmInput);
// The returned fan-grip fingers are in front of the neutral leotard, just as
// their matching glove is in front of the blouse. Complementary clips place
// each unchanged arm pixel once; the right arm keeps its reviewed layer order.
const gripFrontPath='M52 103H62V114H52Z';
const bodyDrawing='<defs><clipPath id="qwen-arm-behind-leotard"><path clip-rule="evenodd" d="M0 0H140V226H0Z '+gripFrontPath+'"/></clipPath><clipPath id="qwen-left-grip-in-front"><path d="'+gripFrontPath+'"/></clipPath></defs>'+bareLegs+torso+'<g clip-path="url(#qwen-arm-behind-leotard)">'+finishedArms+'</g>'+undergarment+'<g clip-path="url(#qwen-left-grip-in-front)">'+finishedArms+'</g>'+g('source-head',head);
async function continuousArmContour(markup){
 const raw=await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226">'+markup+'</svg>')).ensureAlpha().raw().toBuffer({resolveWithObject:true}),bytes=Buffer.from(raw.data);
 const alpha=(x,y)=>x>=0&&x<140&&y>=0&&y<226?raw.data[(y*140+x)*4+3]:0;
 for(let y=94;y<140;y++)for(let x=40;x<105;x++){
  if(x>62&&x<78)continue;
  const i=(y*140+x)*4,r=bytes[i],gg=bytes[i+1],b=bytes[i+2];
  if(bytes[i+3]<=128||r<130||r-gg<12||gg-b<12)continue;
  const boundary=alpha(x-1,y)<=128||alpha(x+1,y)<=128||alpha(x,y-1)<=128||alpha(x,y+1)<=128;
  if(boundary){bytes[i]=223;bytes[i+1]=144;bytes[i+2]=69;}
 }
 return content(await toPixelSvg(await sharp(bytes,{raw:raw.info}).png().toBuffer(),{title:'Qwen · unchanged body alpha, continuous native arm contour'}));
}
// R7 merge the actual pelvis/thigh surface before final pigment ink.
// Joining separately drawn pieces must not leave horizontal orange end-caps.
async function finishPelvisJoin(markup){
 const raw=await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226">'+markup+'</svg>')).ensureAlpha().raw().toBuffer({resolveWithObject:true}),bytes=Buffer.from(raw.data);
 const on=(x,y)=>x>=0&&x<140&&y>=0&&y<226&&raw.data[(y*140+x)*4+3]>128;
 for(let y=136;y<=153;y++)for(let x=55;x<=84;x++){
  const i=(y*140+x)*4;
  if(bytes[i+3]<=128||bytes[i]!==223||bytes[i+1]!==144||bytes[i+2]!==69)continue;
  const exterior=!on(x-1,y)||!on(x+1,y)||!on(x,y-1)||!on(x,y+1);
  if(!exterior){bytes[i]=251;bytes[i+1]=218;bytes[i+2]=187;}
 }
 const planes=await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226">'+sp('M58.8 138.2Q62.6 140.1 66.5 139.6L67.2 146.8L66.8 154.8L59 154.8L58.7 148Z',s.light)+sp('M72.2 139Q75.4 140.5 79.6 139L79.3 146.1L78 155.6L71.6 154.9L72.1 147.1Z',s.light)+'</svg>')).ensureAlpha().raw().toBuffer();
 for(let y=140;y<=153;y++)for(let x=55;x<=84;x++){
  const i=(y*140+x)*4,exterior=!on(x-1,y)||!on(x+1,y)||!on(x,y-1)||!on(x,y+1);
  const skin=bytes[i]>205&&bytes[i]>bytes[i+1]+12&&bytes[i+1]>bytes[i+2]+12;
  if(!skin||exterior)continue;
  [bytes[i],bytes[i+1],bytes[i+2]]=planes[i+3]>128?[...planes.subarray(i,i+3)]:[251,218,187];
 }
 return content(await toPixelSvg(await sharp(bytes,{raw:raw.info}).png().toBuffer(),{title:'Qwen R7 · continuous pelvis/thigh light planes and exterior-only ink'}));
}
const body=g('finished-default-pose-body',await finishPelvisJoin(await continuousArmContour(bodyDrawing)));

const hairBack=g('hair-back-silhouette',
 p('M51 67C47.2 58 50.2 48 60.6 44.3Q75 39 86.7 48.8Q94.9 57.3 91.6 75.1Q89.2 87.2 95 99.5Q104 115.5 99.5 127.6Q96.8 134 100.5 139.5Q105.4 146.4 96.2 153Q99 146.4 93.2 143Q91.2 154.1 82.8 156Q89.1 149.3 84.5 140.7Q79.6 130 82.2 117.2L58.3 114.5Q55.4 124.1 48.7 126.2Q54.1 131 48.3 138.6Q43.4 143 46.5 151Q38.5 150.6 39.4 141.1Q40.4 136.3 39.2 133.9Q31.5 135.6 29.4 129.1Q32.8 132 38.5 128.6Q43.5 124.2 41.1 119.3Q36.8 112.6 41.5 103.4Q48.5 91.4 48 79.6Z',c.shade,c.ink,.85)+
 p('M53.5 56.4Q48.7 66.5 52.9 80.1Q56.1 92.4 47.5 107.2Q42.3 116.2 45.9 122Q50.2 127.1 45.2 133.4Q39.5 140 42.2 146.2Q43.7 142 47.4 137.4Q53 129.7 49.4 122.2Q46.9 116.8 52.4 108.1Q59.3 96 57 80.1Z',c.mid)+
 p('M85 56.9Q91.5 65.3 87.4 79.2Q85.2 91 92.7 104.9Q100.6 117.6 95.4 128.1Q91 136 96.2 142.1L96.5 147.5Q93.1 142 89.6 141Q91 134.2 87.6 126.3Q84.1 118.1 87.7 109.7Q89.4 103.2 83.9 94L80.4 75Z',c.mid)+
 p('M57.8 74.8Q62.3 94.7 55.4 110.8Q53 119 55.9 128.2L61.3 116L63 81Z',c.dark)+
 p('M51.8 61Q50.5 68.1 52 73.5L53.2 75.4L52.6 69.5L53.2 61.2ZM53.3 82Q55.7 89.2 52.3 98.5L51.4 98.1Q53.1 91.3 52.4 86.4ZM48.4 105.3Q44.7 111.6 44.5 116.1L45.7 119.5L45.4 113.5L49.2 106.5ZM88.1 68.5Q86.2 74.9 87.3 81.7L88.2 84.5L88.6 80L88.9 70ZM89.3 93.6Q91 100.7 94.7 105.9L94 109.5Q90.4 103.1 88.7 97.4ZM96 114.9Q96.7 119.2 94.4 124.2L93.9 127.6L96.7 123.3L97.2 118.4Z',c.light)+
 l('M52.4 64.3L52.3 68.7M53.8 88L53.6 93.5M47.7 108.1L45.6 113.6M88.2 73L87.8 78.1M91.5 100.2L94.1 105M96.2 117.3L95.3 121.4',c.shine,.7)+
 p('M48.4 81.4Q51.8 90 47.1 98.5L48.2 98.1Q53 89.5 50.5 83.3ZM48.4 123Q51.9 130.1 46.4 136.6L47.8 136.1Q53.4 129.8 50.3 125.3ZM88.5 110.5Q85.9 118 88.9 124.8L90.2 128.1L89.3 123.8Q88 118.6 90.6 112.4Z',c.dark)+
 l('M44.3 108.2Q39.8 116.9 43.2 122.9M94.4 130.1Q90.9 135.3 94.9 140.2',c.ink,.65));
const pleats=g('four-layer-skirt',
 // White underskirt: curved alternating fold mouths, not triangle teeth.
 p('M53.8 183.5Q75.1 187.8 94 183.7L102.3 199.7Q99.8 203.9 95.7 201.5Q93.9 205.8 88.5 203.4Q84.7 207.2 79.4 203.6Q74.2 206.6 70.5 202.6Q66.3 205 61.6 201.5Q56.5 204 52.2 201.3Q47.7 203.7 43.2 200.5Z',c.fold,c.ink,.85)+
 p('M53.8 187.3Q54.4 194.2 50 200Q53.7 201.8 57.1 200Q61.2 193.1 60.7 188.1ZM64 189Q63.1 195.9 60.9 199.8Q65.2 202.4 69.6 200.6Q67.2 195.8 68.9 189.4ZM73.3 189.9Q71.5 197.4 72.3 201.9Q76.2 204.9 80.2 202Q76.2 195.2 77.7 189.6ZM81.7 189.2Q82 196.8 85.9 202.4Q90 204.5 92.3 201.8Q87.8 196 87.1 187.8ZM91.2 186.8Q92.5 195.2 96.4 200.7Q99.1 202.1 100.1 199.5L95.2 186Z',c.white)+
 l('M51.1 199.7Q54.1 201.2 57 199.6M64 201Q66.1 202.1 68.5 200.9M74.4 202.2Q77.1 204 79.5 202M86.5 202Q88.9 203.4 91.3 202',c.shine,.65)+
 // Blue inner skirt follows the weight shift through long curved fold valleys.
 p('M63.1 125.7Q72.5 123.5 80.9 125.3Q84.4 147.2 86.6 160.8Q91.6 177 98 191.2Q92.8 195.3 87.8 193.6Q82.1 198.1 76.9 193.8Q69.5 196.7 64.5 192Q58.8 194.4 51.9 191.4Q58.4 171.7 58.7 155.6Z',c.mid,c.ink,.8)+
 p('M76.2 129.3Q77.7 145.3 80.3 156Q83.7 171.5 88.3 179.9L91.1 191.3L86.9 192.4Q83.7 186 82.7 179.8Q78.9 165.6 77.9 158.1L73.1 136.8Z',c.light)+
 p('M67.9 134.5Q63 151.1 64.2 164Q64.4 175.4 60.2 190.7L65.1 191.9Q69.3 177.5 68.1 165.5Q66.8 153.1 70.4 144.8Z',c.shade)+
 p('M78.7 164.8Q79.5 174 80.9 178.2L79.2 184.1L76.4 193.1L72.8 192.1Q77.2 183.2 77.7 175.8ZM84.4 151Q85.9 159.8 88.4 166.8L91.4 174.7L88.1 171.9Q84 161.4 84.4 151Z',c.shade)+
 l('M80.2 153L81.3 159.5M84.6 174.3L86.4 178.5M79.5 187.6L77.5 192M91.4 184.9L93.7 190.8',c.shine,.8)+
 // The white wrap travels diagonally over the front leg in several turns.
 p('M60.9 124Q66.2 126.1 73.6 124.9Q72 139 69.4 150.1Q66.2 162.3 66.8 173.8Q67.6 185.1 75.1 195.4Q70.2 199.7 64.9 197.9Q59.7 200 56.1 196.4Q49.6 197.9 44.3 193.7Q51.4 181.2 53.2 167.3Q55.9 141.9 60.9 124Z',c.cream,c.ink,.75)+
 p('M63.2 128.8Q59.9 139.4 59.7 148.4L63.2 145.5Q65.3 137.4 68.1 129.5ZM58.9 152.4Q56.6 161.2 57.6 169.7L61.5 165.3Q61.4 157.2 63.3 151.3ZM56.7 176Q56.8 183 51.8 191.4Q55.7 194.3 59.3 192.8Q62.1 188.5 61.5 180.1L60.1 172.8Z',c.white)+
 p('M70.8 133.8Q68.2 146.3 65.8 153.1Q61.9 163.6 64.2 174.9Q65.6 185.2 71.6 194.1L67.7 195.5Q61 185.3 61.6 174Q61.2 162 65.8 151.5Z',c.fold)+
 p('M60.2 143.3Q63.2 139.7 66.8 137.3L65.7 140.4L59.6 148.3ZM57.4 164.7Q58.9 168.8 62.3 169.9L62.4 173.4Q59.3 172.4 56.3 169.1ZM53.2 184Q55 186.4 58.7 187.1L57.3 190L50.8 191.9Z',c.shine)+
 l('M62.6 132.6L61.5 137.8M59.3 155.1L58.8 159.8M62.7 177.1Q63.5 184.2 66.5 189.1M47.9 193.1Q52.3 196 56.5 194.1M60.1 196Q63.4 198.4 67.5 196.5',c.white,.8)+
 l('M54.8 181.1Q56.8 179.2 59.1 179.9M54.2 181.1Q51.2 178.7 50.6 181.5Q51.3 184.4 54.5 183.6M54 183.2Q57.8 183.2 56.9 186M59 189Q61.1 185.7 63.9 187.5M58.9 188.8Q55.4 186.8 55.3 190.3Q56.6 192.5 59.1 191.5',c.fold,.65));
const outerSkirt=g('blue-robe-skirt',
 p('M60.4 122.8Q54.9 136.1 51.1 151.7Q47.1 173.7 35.8 196.8Q37.8 202.2 45.6 202.8Q51.6 199.8 53.9 192.9Q61.2 173.2 62.5 153.3Q63 138.7 67.1 126.8Z',c.dark,c.ink,.8)+
 p('M76.3 123Q79.6 136.5 80.3 151.9Q83.4 175 94.1 201.1Q101.7 201.4 106.7 195.7Q94.5 169.8 89.5 146.5Q86.4 130.8 81.8 124Z',c.dark,c.ink,.8)+
 p('M60.2 127.9Q53.6 147.7 51.9 165.2Q49.3 183.3 41.4 198.8L45.4 200.2Q52.1 181.6 55.2 165.4Q57.2 144.5 64.2 128.1Z',c.shade)+
 p('M80 128.5Q85.4 147.8 87.2 162.1Q91.4 184.1 99.2 198L103.5 195.8Q92.8 172.4 88.1 149Q84.9 134.5 80 128.5Z',c.shade)+
 p('M57.8 137.3Q54.4 154.5 51.3 169.2Q55.1 162.2 58.8 149.6L62.2 130.7Z',c.mid)+
 l('M61.5 127.7Q56.7 148.9 54 165.4Q50.2 186.8 43.6 199.7M79 127.1Q82.7 146.8 85.8 162.7Q90.5 184.2 98.5 199.4',c.gold,1.1)+
 l('M39.2 195.6L42 196.5L45.1 190.3L47.6 191.2M91.9 190.6L95 189.4L97.8 195.1L101.4 193.5',c.paleGold,.7));
function qwenMedal(x,y,r=3){
 const petals=[0,120,240].map(angle=>'<g transform="rotate('+angle+')">'+p('M-.9-2.5L1.1-2.5L2.1-.9L.7-.9L.1.2L-1-.4Z',c.shine)+'</g>').join('');
 return '<g transform="translate('+x+' '+y+') scale('+(r/3)+')">'+p('M0-3.3L2.8-1.7L2.8 1.7L0 3.3L-2.8 1.7L-2.8-1.7Z',c.dark,c.gold,.7)+petals+'</g>';
}
function diamond(x,y,size=2){return p(`M${x} ${y-size}l${size} ${size}l-${size} ${size}l-${size}-${size}Z`,c.mid,c.gold,.55)+p(`M${x-.5} ${y-1}h1v1h-1Z`,c.shine);}
const embroidery=g('robe-embroidery',
 l('M54.6 153.5Q48.7 148.1 50.3 142.9Q53.6 141.9 54.1 145.1Q52 147 50.8 145.9M54.1 151.4Q58.6 145.9 57.8 141.6M49.1 175.5Q44.2 170.6 45.6 166.5Q48.2 165.3 49.1 168.7M87.5 153.3Q93.2 147.9 91.9 143.6Q88.2 141.9 88.2 146.5M94.4 178Q100.1 172.6 98.3 167.5Q95.7 166.8 95.2 169.6',c.gold,.65)+
 diamond(53.6,156,1.6)+diamond(48.1,179,1.5)+diamond(88.9,158,1.6)+diamond(95.2,181,1.5)+
 l('M55.1 141.2L55.7 138.6M47.3 164.7L47.7 162.4M90.9 141.8L90.4 139.3M97 166L96.6 163.6',c.paleGold,.6));
const bottom=pleats+outerSkirt+embroidery;

const neckAndBlouse=g('mandarin-collar-blouse',
 sp('M65.1 85.9Q69.6 88 73.7 85.7L74 91.9L77.4 95.9L73.5 100.2L65.4 100.2L61.6 95.9L65.1 92Z',s.mid,s.ink)+
 p('M64.5 90.3L69.3 93.2L73.5 90L75.4 94.1L78.3 96.4Q79.3 104.3 77.4 112.9L79.4 125.8Q70 129.2 59.9 125.9L61.4 113.2Q59.6 104.4 60.4 96.5L63.1 94.2Z',c.cream,c.ink,.8)+
 p('M64.2 96.1Q69.1 98.4 74.4 95.2L73.7 101.4Q72.9 106.8 73.8 111.2L75.8 116.2L76.4 122.4L73.1 123.8Q70.4 118.7 69.7 114.5Q67.6 118.9 64.5 123.9L62.7 123Q62.7 118.1 64.6 112.1Q65.7 107.2 64.5 102.2Z',c.white)+
 p('M69.3 93.7L70.6 96.4L69.5 124.6L68.7 125L69.3 105.1Z',c.fold)+
 l('M63.7 94.4L67.8 97.3M73.5 93.8L71.3 96.8',c.gold,.65)+
 l('M67.8 100.8Q69.4 99.1 71 100.8M68 107Q69.5 105.4 71 107M68.1 113.2Q69.4 111.6 70.7 113.2M68.2 119.2Q69.7 117.7 71.1 119.1',c.gold,.8)+
 diamond(70.4,99,2.4));
const sleevesRear=g('hanging-robe-sleeves',
 p('M56.6 96.3Q53 96 51.6 102.6L46 115.8Q43.2 126.9 40.5 138.4Q40 144 44.5 151.4Q54.9 150.7 61.4 139.8L56.2 128.2Q56.2 117.5 59.4 108.3L61 100.7Z',c.dark,c.ink,.85)+
 p('M81.7 96.5Q86.3 97.4 88.4 104.5L94.6 117.5Q97.2 122.4 100.7 128.3Q102.9 135.9 107.2 147.5Q101.2 154.6 92.5 154.4Q86.4 144.3 82.3 134.6L82.1 118.5L77.7 102.3Z',c.dark,c.ink,.85)+
 p('M54.8 102Q48.6 117.1 46 131.7L44.4 146.3Q49.7 147.2 54.4 141.7L51.8 131.4Q51.5 121.1 55.3 111.5L58 103.8Z',c.shade)+
 p('M84.4 102.1Q88 112 93.2 121.2Q96.5 129.7 99.6 138.8L103.6 146.1L99.5 150Q94.8 142.3 90.9 131.7L85 118.7Z',c.shade)+
 l('M46.2 119.5L49 122.1M42.9 139.2Q48.1 142.8 54.6 139.9M92.8 123.7L96.8 122.9M93.5 148.7Q98.7 150.3 103 146.6',c.gold,.8)+
 l('M48.2 129.6Q50.3 133.9 54.2 132.2M94.8 135.2Q98.3 135.3 100.2 132.4',c.mid,.8));
const waist=g('belt-knot-and-chain',
 p('M59.9 121.9Q66.4 124.4 71.1 123.7L78.5 121.8L80.6 125.7Q73.5 129.5 68.5 128.5L58.9 125.8Z',c.mid,c.ink,.7)+
 p('M60.8 122.9Q65.1 124.6 68.1 124.8L70.7 125.8L68.6 126.8L62.3 125.5Z',c.light)+p('M59.7 125.1L68.5 127Q73.7 127.4 79 124.7L79.6 126Q72.7 129.1 68.8 128.4L59.1 126.3Z',c.shade)+
 l('M60.4 123.5Q69.8 126.2 78.8 124.1',c.gold,.8)+
 // A substantial bow at the robe crossing, with folded loops and short tails.
 p('M81.6 124Q77.6 116.7 72.1 119.3Q69.6 122.8 73.8 129.4Q78.6 131.8 81.8 128.7Q86.7 135.6 93.9 132.8Q98.2 129.7 95.4 123.4Q93.1 117.6 87.7 120.1Z',c.dark,c.ink,.8)+
 p('M74.1 120.4Q78.1 120.1 80.8 125.9Q78 124.6 75.2 127.1L72.9 123.2Z',c.mid)+
 p('M84.1 125.9Q88.1 120.6 92.1 121.4Q95.2 123.3 95 126.5Q89.1 124.1 85.3 129.1Z',c.shade)+
 p('M85.3 129.1Q90.2 127 95.1 127.4Q94.6 132 90.8 132.4Z',c.ink)+
 p('M73.9 121.6L76.8 122.2L79.9 125.5L77.9 124.5ZM88.5 121.9L91.1 121.6L93.5 123.2L90.5 122.8Z',c.light)+
 l('M72.5 120.1Q71.7 124.6 75.5 128.6M91.4 120.2Q96.9 123.8 95.2 128.7L92.9 131.3',c.gold,.8)+
 p('M80 129.3Q82.7 135 84.6 141.9L82.3 141L81.1 144.2L77.8 132.6L74.6 139.8L72.7 138.8L76.9 128.7Z',c.dark,c.gold,.65)+
 l('M79.7 131.1L82 138.9M77.1 131.1L74.5 137.4',c.shade,.95)+
 qwenMedal(82.1,126.5,3.7)+
 l('M59.5 126.6Q57.8 132.6 52.9 134.7Q51.3 137.4 54.1 139.7Q57.4 139.5 59.2 133.3L61.7 129M81.2 130.9L82.6 149.6',c.gold,.8)+
 diamond(82.7,150.7,1.7));
const bareShoulder=await continuousArmContour(`<defs><clipPath id="qwen-bare-shoulder"><path d="M78 94H89V107H78Z"/></clipPath></defs><g clip-path="url(#qwen-bare-shoulder)">${rightUpper}</g>`);
const cuffFacings=g('wide-robe-cuff-reverse-and-drapery',
 p('M45.1 113Q50.6 118.8 57.5 113.8L60 120.4Q57 130.8 49.1 132.2Q43.3 127.3 45.1 113Z',c.fold,c.ink,.8)+
 p('M46.1 117Q50.3 121.1 57 117.2L58.2 120.7Q54.9 128.2 49.5 129.8Q46.8 125.8 46.1 117Z',c.ink)+
 p('M46.2 114.5Q50.4 118.6 56.8 115.4L57.8 118.5Q51.4 122.7 46.8 119.8Z',c.cream)+
 p('M47.1 116.5Q51.1 119.1 55.5 117.4L54.1 119.2Q50.4 121 47.1 118.1Z',c.white)+
 p('M48 122.4Q50.1 125.7 54.6 123.1Q53.3 128 50.1 129.5Z',c.dark)+
 p('M93.7 130.7Q101.3 130.8 105.2 136.7L108 147.1Q101.5 154.5 94.3 153.1L91.7 147.2Q98.2 146 101.7 142.5Z',c.fold,c.ink,.75)+
 p('M94.7 133.8Q99.9 133.4 103.4 138.5L104.9 146Q100.3 151 95 151.1L93 147Q99.4 145.4 101.3 142.4Z',c.ink)+
 p('M95.2 132.7Q98.8 133.3 102.6 137.3L104.4 141.9L102.6 143.5Q100.9 136.9 95.1 136.2Z',c.cream)+
 p('M96.4 134L98.8 135.1L101.9 139.4L100.3 138L97.3 136.8Z',c.white)+
 p('M98.8 146.9Q102.2 146.4 104.2 143.6L105.1 146Q101.5 150.4 96 151.6L95.1 149.8Z',c.dark)+
 l('M43.6 141Q48.4 143.5 54.1 140.4M94.1 150.3Q100.4 151.1 105.6 145.8',c.gold,.9)+
 p('M46 130L48 133L46.8 137.8L44.8 138ZM97.2 137.2L100 140.1L98.6 142.6L96.8 141.1Z',c.light));
const blouseFolds=g('silk-blouse-fold-planes',
 p('M63.1 99.3Q66.4 103.6 65 109.2Q63 115.7 64.5 120L66.7 125L62.7 124.2Q61.6 117.6 63.1 111.4Z',c.fold)+
 p('M75.1 100.9Q74.4 107.6 76.6 113.7L77.7 120.6L76 122.2L74.3 114.5Q72.6 108 75.1 100.9Z',c.fold)+
 p('M62 103h1v2h-1ZM64 115h1v3h-1ZM74 106h1v2h-1ZM75 118h1v2h-1Z',c.shine)+
 p('M69 101h1v1h-1ZM69 107h1v1h-1ZM69 113h1v1h-1Z',c.dark)+
 l('M66.3 97.1L69.5 98.5L73.2 96.4',c.shine,.8));
const topBody=sleevesRear+cuffFacings+bareShoulder+neckAndBlouse+blouseFolds+waist;

// White gloves follow exactly the bare wrist/palm landmarks; upper arms are
// supplied by the robe, while forearms and grip fingers cross the front hair.
const glovePalette=markup=>markup.replaceAll(s.ink,c.ink).replaceAll(s.mid,c.cream).replaceAll(s.light,c.white).replaceAll(s.shade,c.fold).replaceAll(s.shine,c.shine);
// R9 gloves use the actual body forearm/palm contours, not a separate flat
// white plate. Their short creases retain the same wrist and force direction.
// Extract the already joined body pigment surface through the actual glove
// forearm/palm mask, so overlapping source end-caps cannot become dark cuffs.
async function joinedGlove9(markup){
 const raster=svg=>sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226">'+svg+'</svg>')).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const joined=await raster(finishedArms),mask=await raster(markup),out=Buffer.alloc(joined.data.length);
 for(let i=0;i<out.length;i+=4)if(mask.data[i+3]>128&&joined.data[i+3]>128)joined.data.copy(out,i,i,i+4);
 return glovePalette(content(await toPixelSvg(await sharp(out,{raw:joined.info}).png().toBuffer(),{title:'Qwen R9 · glove extracted from actual joined arm/palm surface'})));
}
const gloveLiningLight={lit:'#f6e4ce',fold:'#d5bcaa'};
const gloveLeft=g('fan-glove-and-cuff',await joinedGlove9(leftFore+leftHand)+
 p('M47.1 115.3L48.7 115.7L50.1 114.7L51.9 113.3L52.7 113.7Q50.5 116.6 48.4 117.5L47.1 116.8Z',c.fold)+
 p('M50.9 112.8L52.7 111.3L54.4 111.4L53.9 112.5L52.1 113.7L50.9 113.7Z',gloveLiningLight.fold)+
 sp('M53 111H54V112H53Z',gloveLiningLight.lit)+
 // The shallow fold above the hand heel turns into the curled finger group.
 p('M54.8 107.7L55.7 106.2L56.5 105.6L56.5 107L55.6 108.1Z',gloveLiningLight.lit)+
 sp('M56 107H57V108H56ZM55 108H56V109H55Z',gloveLiningLight.lit)+
 p('M56.2 109.3L57.6 108.4L59 107.9L58.8 108.9L57.7 109.7L56.3 110Z',gloveLiningLight.fold)+
 sp('M55 109H56V110H55Z',gloveLiningLight.fold));
const gloveRight=g('bag-glove-and-cuff',
 '<defs><clipPath id="qwen-carry-glove-below-sleeve"><path d="M89 132.1L97.3 131.1H104V147H89Z"/></clipPath></defs>'+
 '<g clip-path="url(#qwen-carry-glove-below-sleeve)">'+await joinedGlove9(rightFore+rightHand)+'</g>'+
 sp('M94 131H96V132H95V133H94Z',c.silkDark)+
 sp('M95 132H98V133H97V134H95Z',c.dark)+
 sp('M94 133H95V134H94ZM95 134H96V135H95Z',c.silkMid)+
 // The relaxed thumb stops above the two chain runs at the lower knuckles.
 p('M94.4 134.8L95.5 134.9L96.2 136.2L95.6 137.7L94.8 138.4L94.8 136.8Z',c.white)+
 sp('M95 139H96V140H95ZM98 138H99V139H98ZM99 139H100V140H99Z',c.silkDark)+
 sp('M96 138H97V139H98V140H99V141H98V142H96V141H95V140H96Z',gloveLiningLight.fold)+
 sp('M96 139H98V140H99V141H98V142H97V141H96Z',gloveLiningLight.lit)+
 sp('M98 141H99V143H98Z',c.robeRoot));
const topArms=gloveLeft+gloveRight;

// Keep the frozen face contour and violet pupils. The brow tips, upper
// lash plane and two small catchlights soften the expression in place.
const frozenFace=await readFile(new URL('./inputs/qwen/face-design-r25.svg',import.meta.url),'utf8');
const expressionRetouch=g('quiet-eye-pigments',
 sp('M59 65h1v1h-1z M62 65h1v1h-1z M76 65h1v1h-1z M79 65h1v1h-1z','#a6a1b2')+
 sp('M58 69h4v1h-4z M77 69h3v1h-3z','#705263')+
 sp('M80 69H82V70H80Z',s.light)+
 sp('M57 70h1v1h-1z M63 70h1v1h-1z M75 70h1v1h-1z M81 70h1v1h-1z','#67495d')+
 sp('M58 70h5v1h-5z M76 70h5v1h-5z','#3f2c42')+
 sp('M57 71h1v1h-1z M64 71h1v1h-1z M74 71h1v1h-1z M81 71h1v1h-1z','#372740')+
 sp('M60 71h1v1h-1z M76 71h1v1h-1z','#e3dff6')+
 sp('M66 80H74V81H66ZM69 81H71V82H69Z','#fce1ca')+
 sp('M68 80H71V81H68Z','#a87887')+
 sp('M70 81H72V82H70Z','#d5a2a4'));
const face=content(frozenFace).replace(/^<title>[^<]*<\/title><g id="qwen-face">/, '').replace(/<\/g>\s*$/, '').replaceAll('#8b00ff','#674ab9')+expressionRetouch;

const bangs=g('parted-fringe',
 p('M50.6 57.8Q51.5 47.6 63.1 45.8Q72.7 43.7 80.6 48.1Q89 51.9 91 61.5L88.9 76.4Q85.1 74.6 82.1 69.1Q78.5 63.4 75.1 53.9Q74.4 62.8 70.7 65.6Q67.1 66.5 64.8 63.7L65.5 59.9Q63.1 64.7 59.6 66.7Q56 68.5 53.4 67.3L54.1 64.4L50.4 73.7Q48.7 68.4 50.6 57.8Z',c.mid,c.ink,.85)+
 p('M69.6 48.7Q64.5 50.6 63.4 56.5Q62.9 62.8 58.2 67.3Q61.2 64.9 62.5 59.1Q63.8 52.5 69.6 48.7Z',c.light)+
 p('M76.3 50.6Q76.9 60.3 83.3 67.3Q85.8 70.6 87.9 71.3L86.7 64.9Q83.9 57 76.3 50.6Z',c.shade)+
 p('M69.5 50.4Q67 58.2 68.7 65.7L70.9 67.4Q73.1 60.1 72.3 52.2Z',c.light)+
 l('M57.9 53.2L56.2 55M54.8 58L54.1 60.2M65.1 50.6L63.7 52M72.8 51.5L73 53.4M72.8 58.6L72.5 60.1M81.6 55.6L83.1 57.3M84.8 60.4L85.4 62',c.light,.65)+
 l('M57.3 62.7L55.6 68M69.5 57.7L69.5 64.8M83.2 64.7L85.2 68.5',c.shade,.6));
const sideLocks=g('side-locks',
 p('M53.8 72Q58.9 80.1 56.1 90.9Q52.7 101.7 54 108Q55.4 114 50.2 119.4Q53 114.4 50.9 108.1Q49.4 102.4 52.2 93.1Q55.3 81.3 53.8 72Z',c.mid,c.ink,.65)+
 p('M85.1 72Q90.8 79.4 87.8 89.4L85.5 98.5Q84.7 104.9 88.2 109.6Q91.1 114.9 86.8 119.6Q88.1 113.8 84.8 110.5Q81.7 106.5 82.8 100L85.5 89Q88.3 79.9 85.1 72Z',c.mid,c.ink,.65)+
 l('M55.7 78.8Q57 86.9 53.5 96.5M86.5 82.1Q87.1 89 84.7 96.2',c.light,.9));
// Long interleaved diagonal locks: unequal crossings and a narrowed tail,
// informed by the actual native brown braid's broken, directional highlights.
const braidOutline=p('M85.3 75.3Q91.7 77.2 90.1 83.8L87.9 91.1Q89.8 97.2 86.1 104.3Q86.8 109.8 83.5 115.1Q83.8 121.9 79.9 128Q76.4 127.1 77.1 121.1L78.8 113.5Q77.9 108.2 80.5 102.6Q79.9 97.3 82 91.8Q80.8 86.8 82.6 82Z',c.dark,c.ink,.85);
const braidPlaits=
 p('M85.4 76.5Q90.5 78.2 88.9 83.2Q87.5 86.9 82.7 89.7Q81.5 86.4 83.3 82.2Z',c.mid,c.ink,.6)+
 p('M83.1 85.9Q85.9 86.4 88 90.5Q89.1 94.5 83.7 98.9Q84.6 94 82.2 91.8Z',c.mid,c.ink,.6)+
 p('M87.1 94.2Q86.9 99.8 81 105.2Q79.5 102.9 81 98.3Q82.3 96.8 87.1 94.2Z',c.mid,c.ink,.6)+
 p('M80.7 102.2Q84.6 103.4 85.8 107.5Q86.2 110.4 81.2 115.2Q82.7 110.5 79.1 108.6Z',c.mid,c.ink,.6)+
 p('M83.6 110.5Q84.3 115.2 79.1 121.8Q77.5 119.3 78.8 115.8Z',c.mid,c.ink,.6)+
 p('M78.8 119.9Q82.6 120.6 82.2 123.4L79.8 127.4Q80.5 124.1 77.5 123.8Z',c.mid,c.ink,.6)+
 p('M86.6 78.5Q88.5 80.5 86.9 83.5L83.9 87.1Q85.1 82.5 86.6 78.5ZM83.5 88.2Q86.8 90.4 86.1 92.8L84.8 95Q84.9 91.5 83.5 88.2ZM85.7 96.4Q84.2 100.4 81.4 102.7L82.2 100Q83.6 98.1 85.7 96.4ZM80.9 104.3Q83.5 107 83.2 110L81.7 112.5Q82 108.8 80.9 104.3ZM82.4 113.4Q82.1 116.7 79.4 119.5L79.7 117.1Z',c.light)+
 sp('M87 80H88V82H87ZM85 84H86V85H85ZM85 90H86V92H85ZM83 100H84V101H83ZM82 107H83V109H82ZM80 117H81V118H80Z',c.shine)+
 l('M87.6 84.2L84 88.8M84.1 92.1L85.8 94.5M84.8 101.1L81.5 104M81.7 109.7L83.6 111.8M80.8 119.9L79.5 122.4',c.shade,.65);
const braid=g('tapered-crossing-side-braid',braidOutline+braidPlaits+
 p('M76.9 124.5L82.2 125.5L81.2 128.2L76.6 127.3Z',c.dark,c.gold,.7)+
 p('M78 128L80.2 128.3L81.3 135.5L78.9 133.8L77.2 135L76.8 132.4Z',c.mid,c.ink,.65)+
 l('M78.6 129.2L79.1 132.4',c.light,.8));
const hairFront=bangs+sideLocks+braid;

const hat=g('tilted-fascinator',
 p('M52.5 53.7Q60.3 51.9 66.7 47.2Q70.1 44.8 73.8 42.5L74.5 44.5Q71.4 47.1 68.6 48.8Q61.5 53.7 55.1 55.5L52.3 55.5Z',c.robeRoot)+
 p('M51.6 48Q54.4 39.1 62.9 35.6Q66 34.1 69.5 34.1Q73.4 34.2 75 37.4Q73.4 44.7 65.5 50.7Q59.2 55.3 52.1 54.3Q46.9 52.9 51.6 48Z',c.dark,c.ink,.85)+
 p('M52 48.8Q55.4 40.1 63.9 37.1Q67.4 35.6 70 35.7Q63 39.2 59.6 44.4Q56.4 49.1 51.8 51Z',c.shade)+
 p('M70 35.2Q73.2 35.2 74.7 37.4Q73.5 42.6 69.1 46.9Q63 52.2 56.3 54.2L53.1 52.9Q61.1 49 65.8 43.7Q69.2 39.9 70 35.2Z',c.cream,c.ink,.6)+
 p('M71.2 36.1L73.1 37.3L72.1 40L69 42.3L67.4 44.9L64.7 46.3L64.1 45.5Q69.2 41.3 71.2 36.1Z',c.white)+
 p('M51.6 50.6Q48.9 46.6 46.2 48.8Q43.2 51.1 47.8 54Q43.4 56.2 46.8 60.2Q49.9 61 52.4 56.1L54.7 52.4Z',c.light,c.ink,.65)+
 p('M48.6 51.6L46.8 50.8L48.8 54L47.2 58.2Q49.1 57.4 49.7 54.7Z',c.shine));
const hatCloth=g('cap-cloth-folds-and-brim-reverse',
 p('M52.8 48.4Q56.7 40 64.9 37.2L65.3 37.7Q58.8 41.5 56.4 46.1L54.2 49.6Z',c.mid)+
 p('M69.1 41.2L70 41.8L67.1 45.7L64 47.3L61 50L58.7 50.8L59.2 49.6Q65 46.5 69.1 41.2Z',c.fold)+
 p('M55.2 52.7Q61.5 50.6 66.1 46.7Q69.7 44.1 72.1 40.8Q70.2 45.4 65.7 48.8Q60.6 52.8 55.8 53.7Z',c.fold)+
 l('M53.5 47.1L54.4 45.2M56.6 42.2L58.2 40.9M60.8 39.2L62.6 38.3',c.gold,.7));
const headwear=hat+hatCloth+qwenMedal(51.2,53.1,4)+
 g('cap-short-fabric-and-metal-clusters',
  sp('M57 41H58V42H57ZM59 39H60V40H59ZM61 38H63V39H61Z',c.light)+
  l('M48.9 49.8L49.7 48.5M46.3 51L47.7 52.1M49.5 56.6L48.3 58.7',c.dark,.65))+
 g('hat-tassels',l('M48.2 57.3L46.8 64.8M52.1 56.7L51.1 62.8',c.gold,.7)+diamond(46.8,64.9,1.6)+p('M45.8 66.5L47.7 66.7L48.3 73.9L44.7 73.5Z',c.shade,c.ink,.6)+l('M46.4 67.8L45.9 72.5',c.light,.65))+
 g('earrings',l('M54.9 77L54.3 82.7M84.6 77L85.1 82.5',c.gold,.65)+diamond(54.2,83.8,1.7)+diamond(85.2,83.6,1.7)+p('M53.6 85L54.9 85L55.4 89L53.6 89.7L53.2 87.4Z',c.gold)+p('M84.5 85L85.9 84.9L86.3 88.9L85 89.7Z',c.gold));

const fan=g('open-fan',
 '<defs><clipPath id="qwen-open-fan-paper">'+p('M31.8 87.8Q43.4 80.5 57.2 84.1Q70.2 87.1 78.1 99.1L64 105.3Q55.7 98.7 48 103.8Z','white')+'</clipPath></defs>'+
 p('M31.8 87.8Q43.4 80.5 57.2 84.1Q70.2 87.1 78.1 99.1L64 105.3Q55.7 98.7 48 103.8Z',c.mid,c.ink,.8)+
 '<g clip-path="url(#qwen-open-fan-paper)">'+
 p('M56.9 108.4L31.8 87.8L39.8 82.9ZM56.9 108.4L46.3 81.4L52.2 82.3Z',c.dark)+
 p('M56.9 108.4L57.1 83.1L63.2 85.8L59.4 99.9ZM56.9 108.4L69.6 89.7L76.7 97.3Z',c.light)+
 p('M38.1 88.3Q51.8 82.7 65.9 92.8L71.3 98.8L66.1 101.4Q56.3 92.3 45.5 96.4Z',c.cream)+
 p('M42.1 84.4L44.8 83.5L53.1 100.7L50.8 99.6ZM53.4 82.5L55.7 83L57 100.8L55.9 99.7ZM63.8 85.2L66 87.1L59.8 102.3L59.4 99.9ZM73.1 93.2L75.4 95.5L63.6 104L65.4 101Z',c.shade)+
 l('M39.3 90.3Q44.1 88.2 47 92.5M42.5 88.9L42.1 86.5M46.1 91.3L47.7 88.8M62.8 97.7Q66.3 95.7 68.7 97.6',c.gold,.65)+
 sp('M40 87H42V88H40ZM39 88H42V89H39ZM40 89H41V90H40ZM46 89H48V90H46ZM45 90H48V91H45ZM46 91H47V92H46ZM65 96H67V97H65ZM64 97H67V98H64ZM65 98H66V99H65Z',c.paleGold)+
 '</g>'+
 l('M56.9 108.4L32.4 88M56.9 108.4L39.8 84.3M56.9 108.4L46.8 83M56.9 108.4L53.3 83.5M56.9 108.4L60.4 85.5M56.9 108.4L66.8 89M56.9 108.4L72.8 94M56.9 108.4L77.2 98.9',c.gold,.6)+
 l('M49.2 103.7Q55.9 99.5 63.4 105M56.9 108.4L49.7 103.4M56.9 108.4L53 102.4M56.9 108.4L56.5 102.2M56.9 108.4L60.2 103.2',c.cream,.8)+
 p('M55.8 107.2L57.4 106.8L58.4 109.1L56.6 110.1Z',c.gold,c.ink,.5)+
 l('M56.7 109.6L56.9 116.2',c.gold,.8)+diamond(56.9,117.5,1.5)+p('M55.9 119L57.8 119L58.9 127L55 126.7Z',c.shade,c.ink,.55)+l('M56.7 120.1L56.7 125.5',c.light,.65));
const displayBagChain=
 l('M97.7 143.4Q92.8 146.3 94.1 154.8L94.8 159.3M99.1 143.4Q104.8 147.9 104.6 155.5L104.5 159',c.gold,.9)+
 l('M95 148.3L93.6 150.1M94.1 153.2L95.4 155M102.2 147.9L103.8 149.8M104.2 152.2L103.2 154.1',c.paleGold,.7);
const bagBody=
 p('M92.4 157.4Q98.4 155 105.9 158.1Q109.1 163.7 107.1 173.3Q100.6 177.4 92.1 173.9Q89.6 166.9 92.4 157.4Z',c.cream,c.ink,.8)+
 p('M94.6 159.1Q99 158.6 102.3 159.9L103.3 172.5Q97.3 174.5 93.6 172.2Q92.4 166.3 94.6 159.1Z',c.white)+
 l('M92.5 158.7Q99.5 157.2 105.6 159.4M92.5 171.3Q99.8 174 106.6 171.5',c.gold,.8)+
 p('M92.1 168.5Q99.6 171.7 107.8 168.5L107.1 173.3Q100.6 177.4 92.1 173.9Z',c.shade)+
 p('M93.3 170.5L95 171L94.8 173.1L93.4 172.8ZM104.3 171L106.4 170.2L106 172.5L104.5 173.1Z',c.light)+
 p('M93.2 159.7L94.9 159L94.3 165.7L92.5 168.8L92 165.9ZM104.4 159.2L106.1 160.2L106.5 166.6L104.7 167.1Z',c.fold)+
 sp('M93 160H94V162H93ZM94 165H95V167H94ZM105 163H106V165H105ZM96 158H98V159H96Z',c.shine)+
 l('M94.3 169.9L95.3 168.4L96.2 170.3L97.3 168.9M103 169.9L104.2 168.3L105.1 170M94.1 158.7L94.6 156.8M104.6 158.5L104.3 156.7',c.gold,.6)+
 qwenMedal(99.8,163.8,3.1)+
 p('M98.1 169.4L100.2 170.5L103.1 169.2L103.7 172.6L100.8 173L102.6 181.8L100.3 180.8L99.1 181.8L98.8 173L96.4 172.8Z',c.shade,c.ink,.6)+
 p('M99.8 175.4L102.2 175.6L103.5 188.4L101.7 187.3L100.4 189L99.1 187.8Z',c.dark,c.ink,.7)+
 l('M100.7 177L101.8 185.7',c.light,.8);
const bag=g('chain-purse',displayBagChain+bagBody);
// The two chain legs reappear below opposite sides of the curled glove.
// Keep the bag's separate native display (and its support) as authored.
const strapRuns='M98.1 141Q97.8 144.2 96.3 146.5Q94.6 148.4 94.5 151.8L95 159M100.8 140.7Q100.5 144.4 102 146.2Q103.8 148.8 104.3 153.8L104.5 158.9';
const carriedChain=g('carried-chain-with-sleeve-shadow',
 l(strapRuns,c.robeRoot,2)+
 l(strapRuns,c.gold,1.15)+
 sp('M100 143H101V144H100ZM97 144H98V145H97ZM96 147H97V148H96ZM95 150H96V151H95ZM94 153H95V154H94ZM101 146H102V147H101ZM102 148H103V149H102ZM103 151H104V152H103ZM104 154H105V155H104Z',c.paleGold));
// The source illustration raises the outside tip while the fan pin stays
// inside the grip. The folded leaf darkens toward its free rim.
const leafEdge='M32.8 85.2Q38.1 80.5 43.5 80.2L49.4 80.1L55.7 81.6L61.6 85.2L66.4 90.1L69.8 96.2L71 102.5Q71.6 109.2 68.4 115L57.7 107.4Z';
const heldFan=g('raised-blue-folding-fan',
 '<defs><clipPath id="qwen-held-fan-leaf">'+p(leafEdge,'white')+'</clipPath></defs>'+
 p(leafEdge,c.robeRoot,c.ink,.85)+
 '<g clip-path="url(#qwen-held-fan-leaf)">'+
 p('M33.5 85.2Q38.5 81.8 43.7 81.1L48.7 80.9L54.8 82L58.3 84.2L57.7 107.4Z',c.shade)+
 p('M42.9 81.5L47.5 81.1L49.6 81.9L57.7 107.4Z',c.dark)+
 p('M50 81.8L55.1 82.6L59.5 85.3L57.7 107.4Z',c.robeLight)+
 p('M61.1 85.5L65.7 89.7L68.5 94.3L57.7 107.4Z',c.shade)+
 p('M68 94.6Q70.7 99.3 70.6 104.9L68.4 114L57.7 107.4Z',c.dark)+
 p('M37.2 86Q39.1 84.7 41.7 84.3L52.7 99.8L51.1 99.3Z',c.robeLight)+
 p('M49.8 85.8L52.7 84.8L55.1 85.7L56.9 102.6L54.3 99.6Z',c.mid)+
 p('M60.7 89.7L63.2 91.3L64.2 93.3L59.2 103.3L59 100.2Z',c.robeLight)+
 p('M45.5 94.6L49.3 95.2L57.7 107.4L56 106.7ZM52.5 93.4L54.8 96.2L57.6 105.6L56 104.1ZM61 96.1L62.6 96.7L58.5 106.2L57.7 107.4Z',c.lavender)+
 l('M34.7 85Q39.1 82.4 43.7 82.2L48.8 82.1L54.9 83.6L59.6 86.2',c.paleGold,.9)+
 sp('M39 85H41V86H39ZM40 84H41V87H40ZM44 84H45V86H44Z',c.gold)+
 '</g>'+
 l('M57.7 107.4L33.5 85.5',c.gold,.85)+
 l('M57.7 107.4L68.1 114.8',c.shade,.95)+
 l('M57.7 107.4L41.1 85.8M57.7 107.4L47.3 85.9M56.9 103.8L54 87.6M57.7 107.4L60.3 91.8M57.7 107.4L65.5 98.5',c.gold,.65)+
 l('M42 87L45.2 91.8M48.6 88.6L50.9 93.7M54.5 90.8L55.1 94.2',c.paleGold,.8)+
 // The guard's two ends break around the gripping fingers.
 p('M53.1 102.4L54.4 102.1L58.8 106.2L59.1 108.6L58.7 110.6L57.3 110.4L57.2 108.3L56.3 106.3Z',c.paleGold,c.ink,.7)+
 sp('M54 103H55V104H54Z',c.gold)+
 sp('M57 110H59V111H58V112H57Z',c.robeRoot)+
 l('M58.2 111.6L58.8 114',c.shade,.8)+
 l('M58.8 114L59.5 118.5',c.gold,.8)+diamond(59.5,119.5,1.4)+
 p('M58.6 121L60.4 121.1L62.4 133L58.2 132.5Z',c.shade,c.ink,.6)+
 p('M59.5 121.7L60.2 122.4L61.3 131.3L60.6 132L59.6 128.5Z',c.dark)+
 p('M59 122.8L59.7 123.4L59.3 130.6L58.6 131.2Z',c.light));
const carriedBagPosition='<g transform="translate(-1 -1)">';
const prop=heldFan+g('carried-chain-bag',carriedBagPosition+carriedChain+bagBody+'</g>');
// The hand-held bag catches a narrow silk reflection and a warmer clasp glint.
const carriedBagLight=carriedBagPosition+g('carried-purse-light',
 p('M104.1 160.5Q106.4 161.5 106.8 164.8Q107.2 168 106.4 170.1L104.7 171.3L103.7 170.6Q105 167.3 104.6 164.3L103.7 162Z',c.silkDark)+
 p('M105.8 162.2Q106.9 164.4 106.8 166.3L106.5 167.7L105.8 168.2Q106 165.5 105.5 164Z',c.mid)+
 p('M93.2 161.4L94.3 160.4L95.1 160.5Q93.9 162.6 94.1 165.5L94.7 168L93.8 169.1Q92.9 166.6 93 164Z',c.silkMid)+
 p('M94.2 164.3Q94.6 162 96.2 160.7L97.1 160.4Q95.7 162.4 95 164.8L95.1 167L94.4 167.6Z',c.white)+
 p('M97.7 158.3Q99.3 157.6 100.5 158.1L102.3 158.9L101.6 159.5Q99.2 158.7 98.2 159.2Z',c.gold)+
 sp('M98 158H100V159H98ZM99 160H101V161H99ZM101 161H102V162H101Z',c.paleGold)+
 sp('M96 163H97V165H96ZM97 165H98V166H97ZM98 166H100V167H98Z',c.robeLight)+
 sp('M98 162H99V163H98ZM99 165H100V166H99Z',c.dark))+'</g>';
// This alternate is a real wardrobe variant when a native top controls pose.
// The fan rests in a notched easel; both bag-chain ends hook over a T-stand.
const nativeProp=g('native-boutique-fan-and-purse-display',
 p('M22.5 213.1L30.7 168.8L34.6 165.8L39 169.4L47.4 213L44.4 213.4L37.4 173.7L33.8 173.5L25.4 213.8Z',c.dark,c.ink,.85)+
 p('M30 170.1L39.1 170.1L40.6 173.4L37.5 174.2L35.3 171.5L32.2 174.2L28.6 173Z',c.gold,c.ink,.75)+
 l('M24.8 211.8L45.2 211.8',c.paleGold,.9)+
 '<g transform="translate(-22 60)">'+fan+'</g>'+
 p('M111.4 146.6H114.2V212.4H111.4Z',c.dark,c.ink,.8)+
 p('M103.3 146.6Q112.8 143 122.5 146.8L122.4 149.5L119.9 149.6L119 147.9L107.3 148L106.1 150.5L103.7 149.8Z',c.gold,c.ink,.75)+
 p('M104 211.3Q112.8 209.3 121.9 212L123.2 215L103.2 215.2Z',c.dark,c.ink,.8)+
 l('M105 213.3H121M112.2 150V206.4',c.paleGold,.85)+
 '<g transform="translate(8 5)">'+bag+'</g>');
const pumps=g('blue-pumps',
 // The rear arch lifts into a small separate heel. Its rim stays cool in shade.
 p('M73.6 193.1Q76.6 193.8 78.9 192.9L80.7 195.2Q82.4 197.2 81.4 199.7L81 201.1L79.1 201.1L79.2 199.7L76.3 204Q73.4 208.1 70.1 206.5Q67.5 205.4 69.8 202.7L73.1 198.7Q74.5 196.5 73.6 193.1Z',c.dark,c.ink,.85)+
 p('M74.6 193.7L78.1 193.5L79.6 196L77.7 198.9L75.3 200.1L74.2 199Q75.3 196.3 74.6 193.7Z',s.light,s.ink,.7)+
 p('M70 203Q71.5 203.3 72.5 203L75.7 200.6L76.2 201.3L73.9 204.4Q72.8 205.4 70.6 205.2L69.7 204.3Z',c.shade)+
 p('M79.3 197.3L80.7 196.8L80.8 198.6L80.2 200.2L79.6 200.5L79.8 199.2L78.6 199Z',c.robeRoot)+
 l('M73.9 195.3Q75.9 196.4 78.8 194.8M70.1 203.7Q71.8 204.4 73.6 203.1',c.lavender,.7)+
 diamond(72.6,202.7,1.5)+
 l('M70.2 206Q72.4 206.7 74.5 205.3',c.ink,.7)+
 // The nearer shoe crosses in front, with the lit toe above a dark sole.
 '<g transform="translate(4 0)">'+
 p('M59.2 199.8Q63.3 200.7 67.2 200L66.8 205Q67 207.1 69.5 209.3L69.6 212.1Q63.8 215 57.6 212.6L57 209.3Z',c.shade,c.ink,.85)+
 p('M60.5 202.1Q62.6 204.1 65.8 201.9L64.8 206Q63.5 207.8 61.2 205.8Z',s.light,s.ink,1)+
 p('M58.5 205.5Q61.5 208.4 64.3 207.4L66.5 205.6L66.3 208Q62.6 210.4 57.9 208.4Z',c.mid)+
 l('M58.9 206.2Q62.3 209 65.6 206.8',c.paleGold,.7)+
 p('M67 209h1v3h-1Z',c.ink)+
 p('M58.8 208.8Q60.7 208.9 61.8 210.2L62.7 211.4L59.2 211.6L58.4 210.8Z',c.light)+
 sp('M59 210H61V211H59Z',c.shine)+
 l('M61.3 201.2Q63 202.4 65.3 201.1',c.dark,.65)+
 diamond(63.1,209.1,2)+
 p('M58.4 211.6Q63.6 213 68.9 211.3L69.1 212.2Q63.2 214.1 58.6 212.5Z',c.robeRoot)+
 l('M59.4 211.8Q63.8 213.1 67.6 211.7',c.gold,.75)+
 sp('M60 213H67V214H60Z',c.robeRoot)+'</g>');
const legs=`<defs><clipPath id="qwen-dressed-leg-clip"><path d="M0 0H140V199H0Z"/></clipPath></defs><g clip-path="url(#qwen-dressed-leg-clip)">${bareLegs}</g>`+pumps;

// R6 hand-painted fissures converge at the fringe part, with separated
// light tips. Cloth valleys follow belt / elbow load, never a noise texture.
const fringePigments=g('r6-fringe-fissures',
 p('M62.4 48.8Q56.4 51.2 54.1 58L53.7 61L54.8 58.9Q57 53.3 62.4 50.4ZM69.2 47.6Q65.9 49.6 65.1 53L65.1 55L66.1 52.8Q67.1 49.8 70.6 48.1ZM74 48.8Q74.3 55.6 72.8 60.3L71.4 63L72.4 59.1L72.7 51.5ZM77.3 49.6Q84.2 53.8 87.1 61.8L88 67L86.8 63.8Q84.1 55.3 77.3 51.1Z',c.shade)+
 p('M60.1 51.6L58.4 53.2L57.7 55.3L58.9 54.1L60.8 52.4ZM68.7 50.2L67.4 52.1L67.1 55.2L68.1 53.5L69.5 51.6ZM70 56.8L69.8 59.6L70.4 61.5L71 59.9L71.1 57.3ZM79.3 53.6L81 55L82.2 57.5L81.4 57L79.7 55.3ZM83.7 60.5L85.2 62.7L85.6 64.8L84.5 63.8Z',c.light)+
 sp('M60 52H61V53H60ZM67 52H68V54H67ZM70 57H71V58H70ZM81 56H82V57H81ZM55 60H56V61H55Z',c.shine)+
 p('M57.7 59.9L56.6 63.1L55.9 65.8L56.8 64.8L58.6 60.7ZM64.2 58L63.5 61.7L61.8 64.3L63.3 63.3L65.1 59.8ZM77.6 58.7L79 62.5L81.1 65.4L80.5 63.1Z',c.shade));
const lockPigments=g('r6-curl-directional-clusters',
 p('M49.8 84.2Q51.8 91.1 48.6 99.5L47.7 100.5L49.3 95.1L49.5 89.3ZM43.2 106Q40.5 112.1 41.7 117.1L43.4 120.1L42.4 114.7L43.9 107.6ZM47 124.6Q49 129.2 46.5 133.6L43.6 137.1L45.1 133L46.1 128.9ZM88.7 86.3Q88.6 93.9 92.8 101L93 104L90.1 99L87.9 92.3ZM94 109.8Q98.1 117 94.5 124.8L93.1 126.7L94.8 121L95.1 115.9ZM89.1 132Q87.5 137 90.8 142.1L92 143L90.4 139.1L90.2 135.1Z',c.dark)+
 p('M51.3 87.8L52.1 91.2L51.5 95.4L50.7 96.1L51.1 92ZM46.9 107.7L45.1 111.1L44.4 114L45.3 115.7L45.5 112.4L47.6 109.2ZM47.4 129.5L47 132.1L44.6 135L44.8 136.2L47.8 133.7L48.7 131.7ZM88.9 96.1L90.4 99.2L92.2 101.2L92.4 103.1L89.8 100.6L88.3 97.4ZM95.9 115.8L96.3 118.4L95.5 121.2L94.6 121.7L95.2 118.7ZM91.7 136L92 138.1L94 141.1L94.3 143L92.2 141.3L90.9 138.6Z',c.light)+
 sp('M51 90H52V92H51ZM45 111H46V112H45ZM47 131H48V132H47ZM90 99H91V100H90ZM95 118H96V120H95Z',c.shine));
const skirtPigments=g('r6-skirt-load-and-folds',
 p('M63.8 130L61.3 139L59.9 146.8L61.1 143.2L64.3 133.2ZM58.6 155L56.8 163L57.1 167.6L58 165.6L59.4 158.1ZM58 175.7L55.8 182.5L52.5 188.9L55 187L58.9 179.1ZM65.1 179.8L66.6 184.7L70 190.5L69.2 190.4L65.6 185.8L63.6 181.1Z',c.fold)+
 p('M64.2 135.1L62.8 139.1L63 141.1L65 137ZM58.6 160.2L58 163.3L58.6 165L59.5 162.4ZM55.4 184.6L53.9 187.4L55.5 186.7L56.8 184.8ZM65.9 185.1L67 188L68.4 189L67.7 187.1Z',c.white)+
 p('M70.1 132.1Q68.1 146.4 68 153.4L69.1 155L69.7 146.6L71.6 136.1ZM73.5 158L74.3 169.1L73 176L74.5 174.4L76 167.2L75.3 160.9ZM83.9 177.4L86.2 184.3L89.7 190.8L88.7 187.7L86.5 179.8Z',c.shade)+
 p('M77.9 146.8L78.9 150.8L79.9 152.2L79.8 150.1ZM81.6 164.6L82.7 168.2L83.9 169.8L83.3 166.2ZM87.1 185.1L88.2 188L89.3 189.2L88.9 186.9Z',c.light)+
 sp('M61 138H62V140H61ZM58 161H59V163H58ZM79 151H80V153H79ZM83 168H84V169H83ZM88 187H89V188H88Z',c.shine));
const sleevePigments=g('r6-sleeve-elbow-contact',
 p('M53.1 102.3L50.1 110.5L48.9 117.1L50.3 114.4L53.7 105.7ZM45.6 126.5Q45.1 132.1 44.3 136L45.4 137.3L46.9 131ZM52 136.8Q49.4 141.1 46.6 143L48.3 143.2L53.9 138.8ZM86.3 106.1L88.7 113.4L92.5 120L91.7 115.7L88.3 109.1ZM96.8 128.6L98.6 133.1L101.3 135.8L100.9 132.7L98.8 129.1Z',c.ink)+
 p('M50.8 107.9L49.5 112.1L49.7 114.2L51.2 111.5ZM46.4 131.9L46.1 135.7L47.1 137L47.6 134.4ZM88.7 112.7L90.1 116.2L91.8 117.7L91.2 115.3ZM97 129.4L98.1 131.3L99.2 132.1L98.4 129.8Z',c.mid)+
 sp('M50 110H51V112H50ZM46 133H47V135H46ZM90 115H91V116H90ZM98 130H99V131H98Z',c.light)+
 p('M62.1 97.3L62.7 101.3L64.3 103.3L63.8 100.4ZM76.4 98.1L75.7 102.7L76.3 104.5L77.4 100.6ZM62 117.2L61.4 121L62.7 123.7L63.1 121.5ZM74.8 118.1L75.9 121.5L77.4 123.2L76.9 120.8Z',c.fold));
// R7 cloth is rebuilt around the shared shoulder/elbow/belt/hip scaffold.
// The outer robe hangs from the upper sleeve and falls past the returned arm;
// it has a load-bearing elbow valley and a weighted corner, not a filled pouch.
const robeSleeves7=g('r7-weighted-sleeves',
 p('M56.5 96.4Q53 96.7 51.4 102.7L46.4 115.3Q43.5 128.8 40.8 142.8L43.2 150.1Q49.7 150.7 59.9 139.4L56.4 128Q55 118.7 59.1 107.3L60.5 100.1Z',c.dark,c.ink,.8)+
 p('M81.6 96.4Q85.6 97.5 88.1 104.2L94 117Q97.4 121.8 100.7 130.2L106.4 146.9Q102 151.9 94.2 153.1Q87.5 145.3 83 134.1L81.8 119.2L77.9 101.8Z',c.dark,c.ink,.8)+
 p('M54.8 102.7Q50.8 111.1 48.5 120.9L45.5 139.5L43.7 146.5Q47.4 146 50.1 142.8Q48.8 137.3 49.9 130.1Q50.5 119.3 55.7 109.2Z',c.shade)+
 p('M56.2 106Q52.1 115.8 51.4 123.8L52.2 129.7L54.7 126.7Q53.7 118.5 57.3 109.3Z',c.ink)+
 p('M47.4 126.4L46.5 135.2L45.3 140.2L46.9 140Q49.1 134 49.3 128.8Z',c.robeLight)+
 p('M49.9 140.7Q53.3 136.9 54.8 132.6L56.8 137.1Q53.7 142.4 48.8 145.9L45.1 147.2Z',c.ink)+
 p('M85 103.1Q88 113.2 93.1 122.6Q96 130.5 97.8 136.8L102.9 145.4L99.5 148.7Q95.4 142 91.1 132.4L86.4 119.4Z',c.shade)+
 p('M85.6 109.2L87.9 116.9L90.7 121.5L90.3 117.2L87.4 110.3Z',c.robeLight)+
 p('M91.4 123.2Q94.1 126.4 94.9 130.6L98.7 139.7L98.6 135.4L95.4 125.5Z',c.ink)+
 p('M96.1 138.3L97.9 142.4L100 144.8L100.8 144.1L99.8 141.2L97.8 138.1Z',c.robeLight)+
 l('M43.3 144.8L46.2 146.5L50.6 143.5M95.1 149.5Q99.6 150.2 104.1 146.7',c.gold,.75));
const blouse7=g('r7-tailored-blouse',
 p('M61.3 97.2L64.7 98.4Q66.1 101.6 65.4 105.2L63.9 110.6Q62.8 116.9 64.2 123.4L62.4 124.4Q60.4 117.6 61.9 111.5Q63.6 104.4 61.3 97.2Z',c.fold)+
 p('M64.2 100.2L65.1 102.1L64.6 105.2L63.3 108.2L63.2 105.4Z',c.silkDark)+
 p('M75.7 97.7Q73.7 104 74.5 108.5L76.3 114.5L77.6 122.4L76 123.3Q74 118.4 73.3 112.8L72.9 105.3L74.3 98.7Z',c.fold)+
 p('M75.1 109.1L76.4 112.3L76.9 116.1L75.5 114.6Z',c.silkDark)+
 p('M65 114.3Q66 118.3 65.8 121.4L67.3 123.8L69.1 123.3L67.4 121.3L66.6 116.9Z',c.silkMid)+
 p('M71.4 116.7L72.1 120L74.3 122.3L73.7 123.6L71.6 121.7Z',c.silkMid)+
 l('M64.6 96.1L67.5 97.8M73.4 96L71.5 97.7',c.silkDark,.7));
const hem7=g('r7-underskirt-fold-mouths',
 p('M53.8 183.5Q75.1 187.8 94 183.7L102.3 199.7Q99.8 203.9 95.7 201.5Q93.9 205.8 88.5 203.4Q84.8 205.4 81.6 199.4Q79.1 196.1 76.7 197.4Q74.5 197.9 72.6 200.1Q69.7 203.6 66.3 202.4Q63.7 203.7 61.6 201.5Q56.5 204 52.2 201.3Q47.7 203.7 43.2 200.5Z',c.fold,c.ink,.75)+
 p('M53.3 188L52.3 194.8L48.7 199.9L52.1 200.5Q57.8 197.7 58.8 189.3ZM62.3 189.6Q63.1 194.5 60.3 199.9L65.1 201.5Q68.1 201.3 69 200L66.9 194L67.7 190.5ZM72.1 190.6Q71.5 196 72.8 198.3Q74.6 196.9 77.8 196.5Q76.3 193.7 77.1 190.3ZM82.4 190Q82.1 196.4 86.5 202.4L89.5 202.7L91.6 201.1Q87.4 195.4 87.2 188.9ZM92.2 188.2L94.3 195.6L97.2 200.6L100.1 200L95.4 187.1Z',c.white)+
 p('M58.9 192.1L57.3 196.3L55.5 198.5L57.1 199.9L59.9 194.5ZM68.6 191.7L68.1 195.4L69.3 200.4L70.4 201.4L70.4 196ZM79.1 191.1L79.3 194.8L81.4 197.8L82.7 200.9L81.5 196.6ZM88.8 189.9L89.9 195.3L93.2 200L94.3 199.7L92.2 195.9Z',c.silkDark));
const innerSkirt7=g('r7-blue-inner-skirt',
 p('M63.1 125.7Q72.5 123.5 80.9 125.3Q84.4 147.2 86.6 160.8Q91.6 177 98 191.2Q92.8 195.3 87.8 193.6Q82.1 198.1 76.9 193.8Q69.5 196.7 64.5 192Q58.8 194.4 51.9 191.4Q58.4 171.7 58.7 155.6Z',c.mid,c.ink,.75)+
 p('M68.8 128.5Q64.6 144.4 64.9 157.1Q66.1 173.2 60.5 190.6L65.1 191.6Q71.1 178 69.5 163.1Q67.8 147.2 72.4 129.4Z',c.shade)+
 p('M72.7 128Q73.1 145.9 76.1 159.6Q80.9 177.7 77.8 193.8L81.8 194.3Q87.2 182.4 83.4 168.9Q78.2 151.8 78.7 128.2Z',c.shade)+
 p('M75.9 133.5Q76.4 149.3 79.9 162.3Q83.8 175.9 82.9 184.8L84.6 191.6L87.8 191.8Q87.2 182 84 169.2Q80.2 154.4 79.3 139.3Z',c.light)+
 p('M80.6 137.8Q82.1 151.1 83.1 156.9L84.7 159.7L84.1 153L82 140.9Z',c.robeLight)+
 p('M74.9 160.8L76 171Q76.8 181.8 73 192.2L75.1 193.1Q80.4 182.4 78.2 172.5Z',c.dark)+
 p('M86.5 165.8L89 176L94.8 189.1L92.2 187.1Q88.4 180.8 86.4 171.2Z',c.shade)+
 p('M69.8 139.8L69.1 145.1L69.4 148.4L70.5 144.1ZM77.8 153.2L78.6 159.1L79.9 162L79.5 157.5ZM82.6 176.4L83.2 181.1L84.3 183.3L84.5 180.8ZM88 183.7L89.1 187.1L91 190.4L90.6 187.3Z',c.shine));
const frontSkirt7=g('r7-white-satin-front',
 p('M60.9 124Q66.2 126.1 73.6 124.9Q72 139 69.4 150.1Q66.2 162.3 66.8 173.8Q67.6 185.1 75.1 195.4Q70.2 199.7 64.9 197.9Q59.7 200 56.1 196.4Q49.6 197.9 44.3 193.7Q51.4 181.2 53.2 167.3Q55.9 141.9 60.9 124Z',c.cream,c.ink,.7)+
 p('M63.9 127.1Q60.1 139.4 58.7 151.8L56.9 166.4Q57.2 179 50 191.9L54.1 193.7Q61.4 183.9 61.1 173.3L60.2 163.6Q59.9 153.7 63.1 144.2L68 128.6Z',c.white)+
 p('M71.2 128Q69.7 141 66.7 151.2Q63.3 162.6 64.8 173.4Q66.6 186.3 72.4 194.7L68.7 196.2Q62.3 188 61.8 176.7Q60.3 164.3 64.4 152.7Q67.4 142.4 68.9 128.9Z',c.fold)+
 p('M69.8 131.2L68.5 140.7L66.7 147.8L66.7 144.2L68.3 134.1ZM63.8 158.1Q61.7 165.3 62.7 172.4L64.4 178L64.1 171.8L64.2 163.2ZM65.6 182.9L67 187.2L69.9 191.9L69.5 189.1L67.6 184.6Z',c.silkDark)+
 p('M62.9 135.2L61 141.5L60.4 147.9L61.9 144.5L65 135.8ZM58.1 157.1L57.2 164.4L58.1 170.7L59.8 166.7L59.7 161.9ZM58.9 178.7L56.6 184.7L53.7 189.8L56.7 190.1L60.6 184.5Z',c.silkMid)+
 p('M64.9 132.8L63.2 138.2L63.3 140.8L65.4 136.1ZM59 154.9L58.1 158.7L58.2 162.7L59.6 159.8ZM57.4 182.8L55.8 186.2L54.6 188.3L56.6 186.9ZM66.2 182.1L67 185.4L68.4 187.2L67.8 184.3Z',c.shine));
const outerShadows7=g('r7-robe-fold-valleys',
 p('M59.9 129Q55.2 144.4 54.2 157.6L52.1 169.6L53.7 167.7L57 155.4Q58.2 140.3 62.2 131.1ZM50.7 173.2L48.4 183.8L42.4 198.9L44.6 200.1Q51 188.2 53 178Z',c.ink)+
 p('M57.8 140.8L56.3 149.8L55.6 158.1L56.8 156.9L59.5 143.8ZM50.4 180.8L48.3 188.6L45 196.3L46.9 195.3L50.1 187.6Z',c.robeLight)+
 p('M82 130.8Q86.2 146.9 88 160.1Q91.9 179.5 100.3 196.9L102.3 195.3Q93.8 177.2 90.8 159.6Q87.6 141.5 84.2 133Z',c.ink)+
 p('M84.7 141.7L86.1 150.4L87.5 154.5L87.2 149.9ZM91.5 173.7L94 181.5L96.6 185.4L95.8 181.3L93.3 175.1Z',c.robeLight));
// Floral brocade belongs to the fabric and curves with its folds; no glitter
// is pasted onto skin and there is no regular per-pixel texture grid.
const brocade7=g('r7-floral-brocade',
 l('M77.9 176.1Q81.1 171.8 85.1 174.2Q85.4 177.7 81.8 177.3Q80.4 173.4 84 171.9Q88.1 172 88.3 176Q86.2 179.7 82.9 178.3M80.4 180.6Q84.7 178.3 88.8 181.7M86.7 185.9Q91.2 182.1 93.7 185.9M83 170.5L82 167.8M88.1 177.5L90.1 176.6',c.gold,.6)+
 l('M53.7 177.7Q57.2 176.8 58 180Q55.3 181.9 53.7 179.2Q53.7 175.9 51.4 176.3Q48.5 178.1 51.8 180.9M52.3 182.7L55.1 185.1M57.6 187.5Q60 184.2 61.7 186.3',c.fold,.6));
// R9 clear satin faces and deep fold mouths. Each major valley has a
// neighboring half-tone plane, with short crest reflections rather than glitter.
const frontSkirt9=g('r9-white-satin-fold-mass',
 p('M60.9 124Q66.2 126.1 73.6 124.9Q72 139 69.4 150.1Q66.2 162.3 66.8 173.8Q67.6 185.1 75.1 195.4Q70.2 199.7 64.9 197.9Q59.7 200 56.1 196.4Q49.6 197.9 44.3 193.7Q51.4 181.2 53.2 167.3Q55.9 141.9 60.9 124Z',c.fold,c.ink,.7)+
 p('M63.4 127.3Q58.8 140.4 58.3 150.5Q57.8 159.6 58.9 165.2Q60.7 174.8 55.8 185.3L50.1 193.4Q55.2 196.6 60.4 196.4Q65.8 188.1 64.2 178Q61.9 166.2 64.7 156.6Q69.2 142.8 70.1 128.6Z',c.white)+
 p('M57.9 173.1Q56.4 181.1 51.6 188.2L46.8 193.5L51.6 195Q58.2 190.5 59.5 182.3Z',c.cream)+
 p('M70.9 130.1Q70.8 141.7 67.7 151.6Q64.7 162 66.3 173.6Q67.4 185.5 73.1 194.6L69.6 196.7Q62 187.5 61.7 177.1Q59.6 164.3 64.1 152.8Q67.1 142.4 67.6 130.3Z',c.silkDark)+
 p('M68.9 133.3Q67.9 144.5 65.5 150.6L65.7 152.6L68.4 147.1Q70.1 141.7 70 135.8Z',c.silkMid)+
 p('M62 154Q59.3 159.5 60.1 164.6L63.3 168.1L64.8 169.1L63.8 171.3L61 169.4Q57.7 165.6 58.5 161.5Z',c.silkMid)+
 p('M60.5 160Q61.2 162 62.9 163.4L63.3 165L61.6 164.5L60.2 162.6Z',c.cream)+
 p('M63.4 173.8Q63.9 181.3 67 187.1L68.7 189.4L67.6 185.2L65.7 179.1L65 174.6Z',c.fold)+
 p('M65.1 134.7L63.4 139.4L63.5 142.1L65.6 137.1ZM57.6 180.9L55.9 184.9L54.5 186.8L56.1 186.1L58.2 183.2Z',c.shine));
const topBody7=robeSleeves7+cuffFacings+bareShoulder+neckAndBlouse+blouse7+waist;
const bottom7=hem7+innerSkirt7+frontSkirt9+outerSkirt+outerShadows7+embroidery+brocade7;

// R8 hair surfaces: each light shape is a narrowing bundle on a curved mass,
// separated by root valleys and unequal reflected light, never a sheet of lines.
const h={ink:'#28294b',root:'#3f4779',deep:'#6476b0',mid:'#8ca1d6',light:'#becff5',shine:'#f2f4ff'};
const recolorHair=markup=>markup.replaceAll(c.ink,h.ink).replaceAll(c.dark,h.root).replaceAll(c.shade,h.deep).replaceAll(c.mid,h.mid).replaceAll(c.light,h.light).replaceAll(c.shine,h.shine);
const hairBack8=g('r8-back-hair-volumes',
 p('M51 67C47.2 58 50.2 48 60.6 44.3Q75 39 86.7 48.8Q94.9 57.3 91.6 75.1Q89.2 87.2 95 99.5Q104 115.5 99.5 127.6Q96.8 134 100.5 139.5Q105.4 146.4 96.2 153Q99 146.4 93.2 143Q91.2 154.1 82.8 156Q89.1 149.3 84.5 140.7Q79.6 130 82.2 117.2L58.3 114.5Q55.4 124.1 48.7 126.2Q54.1 131 48.3 138.6Q43.4 143 46.5 151Q38.5 150.6 39.4 141.1Q40.4 136.3 39.2 133.9Q31.5 135.6 29.4 129.1Q32.8 132 38.5 128.6Q43.5 124.2 41.1 119.3Q36.8 112.6 41.5 103.4Q48.5 91.4 48 79.6Z',h.deep,h.ink,.7)+
 p('M51.3 75.2Q55.2 86.1 51.4 97.3Q49.8 104 45.2 111Q41.4 116.8 45.1 122.1Q48 127.6 43.9 133.6L41.5 138.2Q39.5 143.2 43 147.8L44.4 146.1Q42.9 141.8 46.8 137.4Q52 131.7 48.5 125.3Q44.8 119.5 48.3 113.6Q55.7 102 56 91.9L55.1 79.3Z',h.mid)+
 p('M50.7 81.2Q52 89.4 48.7 98.1L44.5 106.3L45.4 106Q50.1 99.1 52.4 92.2L52.1 85.1ZM42.1 113.7Q40.6 118.3 43.3 122.3Q46.1 126.8 42 131.5L39.2 133.1L42.1 132.4Q48.9 128.7 46.4 123.2Q43.6 119.8 43.5 116.9Z',h.root)+
 p('M53.6 83.3Q55.1 91.7 51.9 98.7L50.5 100.3L51.2 96.9L52.6 90.3ZM47.1 111.6Q44.7 115.7 45.5 119.2L46.8 121.6L46.2 117.4L47.9 113.1ZM45.6 132.2L43.6 135.9Q41.6 140 43.1 143.2L44 141.7Q43.4 138.4 46.3 135.4Z',h.light)+
 p('M84.3 72Q87 81.8 85.9 88.3Q85.3 96 90.9 105.2Q97.4 115.4 94.5 123.6Q90.3 132.2 93.8 138.9L97.4 145.2L97.4 141.4Q93.9 135.8 96.2 129.2Q102.3 117.1 94.7 104.3Q88.9 93.2 90.3 83L88.2 75.7Z',h.mid)+
 p('M86.2 80.8Q83.5 89.4 86.8 96.4L90.9 104.2L91.4 108.6Q85.6 100.3 84.4 95.2Q82 88.9 84.5 82.6ZM94.1 117.3Q95.7 124.4 91.8 129Q89.5 133.1 90.7 136.9L93.8 141L92.3 135.4Q91.4 132 94.4 128.1L96.8 122.4Z',h.root)+
 p('M88.2 87.5Q88.1 93.9 91.4 99.4L93.6 101.7L92.6 98.7Q90 93.9 90.1 89.6ZM95 109.3Q98.4 115 96.2 122.5L95.4 124L96 119.1L96 115.1ZM91.6 133.9L92 137.4L94.6 140.6L94.4 139L93.1 135.4Z',h.light)+
 sp('M53 88H54V90H53ZM46 114H47V116H46ZM44 138H45V139H44ZM90 96H91V98H90ZM96 115H97V117H96Z',h.shine));
const bangs8=g('r8-asymmetric-fringe-solid-bundles',
 p('M50.6 57.8Q51.5 47.6 63.1 45.8Q73.7 43.7 81.6 48.6Q89.8 53.5 91.3 63L89.1 78.3Q86.4 76.6 83.3 71.2Q80.1 66.6 76 55.4Q74.6 60 74.3 65.7Q72.9 68.2 70.1 67Q68.1 69.7 64.7 69.3L63.2 68.3Q59.6 70.3 55.6 70L54.6 68.9L50.4 75Q48.7 68.4 50.6 57.8Z',h.mid,h.ink,.7)+
 p('M51.3 58.6Q52.7 49.7 61.4 47.6L68.6 46.9Q60.5 50.7 57.2 56.8L55.3 63.4L53.4 68.9L52.7 67.6L53.1 61.4L54.4 56.9ZM74.2 48.1Q81.2 49.1 85.4 54.7Q89.9 60.7 88.6 69.4L88.3 72.6L86.7 66.1Q85.2 57.8 77.2 51.5Z',h.deep)+
 p('M72.8 49.4Q66.6 50.4 62.2 54.7Q59.9 60 60.1 63.9L57.4 67.4Q60.6 66.1 62 63.9Q65.4 59.3 65.3 56.8Q68.2 52.9 72.8 49.4Z',h.light)+
 p('M74.2 48.5Q70.2 51.7 69 55.5Q68 61 65.4 65.9L64.7 68.7L66.7 67.6Q70.3 63 71.3 58.7L75.5 52.1Z',h.deep)+
 p('M71.9 53.8Q69.4 58.9 69.8 64.1L71.2 66.2L72.4 66.6Q71.7 62.8 73.4 58.5Z',h.mid)+
 p('M75.5 51.9Q74.1 56.5 73.7 60.6L73.3 64.9L72.5 66.1L72.8 61.8L73.7 55.8Z',h.root)+
 p('M77.3 53.4Q80.4 60.7 84.9 66.5L87.9 70.1L86.8 65.1Q84.9 57.6 80.1 54.1Z',h.light)+
 p('M79.4 58.4L81.1 63.2L83.9 67.6L85.2 68.5L83.4 64.6L82.2 61.5Z',h.mid)+
 p('M58.3 61.6L56.5 66.3L55.8 68.6L57 68L59.9 63.7ZM64.4 60.8Q63.2 64.6 61.3 67.3L59.3 68.8L61.3 68.7Q65.1 66.9 66 62.7Z',h.root)+
 sp('M62 51H64V52H62ZM60 52H62V53H60ZM59 54H60V56H59ZM70 52H71V53H70ZM79 55H80V56H79ZM82 59H83V61H82Z',h.shine));
const braid8=g('r8-unequal-side-braid',recolorHair(braidOutline)+
 p('M85.3 76.4Q90.2 77.1 89.2 82.1Q87.7 85.8 82.9 88.6Q81.5 85.4 83.1 82.1Z',h.mid,h.ink,.6)+
 p('M83.3 85.9Q86.6 86.9 88.1 90.5Q89 94 84.2 98.1Q84.6 93.4 82.1 91.2Z',h.deep,h.ink,.6)+
 p('M87 94Q86.9 99.8 81 105.2Q79.4 102.8 80.8 98.4Q83.2 96.5 87 94Z',h.mid,h.ink,.6)+
 p('M80.8 102.4Q84.7 103.9 85.4 107.9Q85.8 110.8 81.5 114.5Q82.2 110 79.4 108.6Z',h.deep,h.ink,.6)+
 p('M83.6 111.4Q84.1 115.5 79.3 121Q78.1 118.9 79.1 115.4Z',h.mid,h.ink,.6)+
 p('M79 119.8Q82.6 121 81.9 123.8L79.7 127.2L78.1 124.8L77.7 122.6Z',h.deep,h.ink,.6)+
 p('M86.1 78.1Q89.2 79.1 87.1 82.1L84.2 84.6L84.8 82.2ZM83.3 87.5L84.9 88.8L86.1 91L85 93.1L84.8 90.8ZM85.8 96L84.5 98.7L81.9 101.2L82.1 99.4ZM80.9 104.3L83.4 107.1L82.8 109.6L81.8 110.6L81.8 107.9ZM82.1 113.7L81.8 116.1L79.8 118.3L80 116.1Z',h.light)+
 p('M83 86L85.3 85.3L86.7 84.3L85.4 86.8L83.6 88ZM84.1 96.1L85.9 94.3L85.7 96.9L83.8 99.1ZM80.1 107.6L82.7 109.8L83.8 110L82.8 111.5L81.3 110.5Z',h.root)+
 sp('M87 79H88V80H87ZM85 89H86V90H85ZM83 98H84V99H83ZM82 106H83V107H82Z',h.shine)+
 recolorHair(p('M76.9 124.5L82.2 125.5L81.2 128.2L76.6 127.3Z',c.dark,c.gold,.7)+p('M78 128L80.2 128.3L81.3 135.5L78.9 133.8L77.2 135L76.8 132.4Z',c.mid,c.ink,.65)));
const hairFront8=bangs8+recolorHair(sideLocks)+braid8;

// R8 local fabric turns respond to elbow suspension / waist gather rather
// than treating the blouse and lining as vertical polished plates.
const blouse8=g('r8-blouse-load-fans',
 p('M61.4 97.2Q63.7 99.2 64.2 102.8L65.6 106.5L67.8 108.4L66.5 109.3Q62.8 107.1 62.3 103.7Z',c.fold)+
 p('M62.6 101.3L63.7 102.3L64.4 104.7L65.6 106L64.4 105.9L62.9 104.1Z',c.silkDark)+
 p('M75.8 97.3Q73.2 102.1 74.4 106.4L76.2 111.2L76.6 115.1L74.5 112.8Q72.3 108.4 72.8 103.1L74.1 98.6Z',c.fold)+
 p('M74 102.8L74.8 105.8L76.1 108.5L75.7 110L74.3 108L73.5 105.7Z',c.silkDark)+
 p('M62 110.8Q63.1 112.9 65.9 113.6L68.4 115.5L67.1 116L63.2 114.9Z',c.silkMid)+
 p('M62.1 115.1Q64.9 118.1 65.5 121L67.6 124.3L64.1 124.4Q62.2 121.4 61.5 118.7Z',c.fold)+
 p('M63 118.4L64.6 120.2L65.4 122.5L64.5 122.5L63.3 120.4Z',c.silkDark)+
 p('M74.5 114.7L76.5 118.4L77.4 123L75.5 123.4L74.2 120.6L72 118.1L72.8 117.4L74.4 118.8Z',c.fold)+
 p('M68.3 116.7L69.8 118.2L70.4 120.7L69.5 122.2L68.5 119.9Z',c.silkMid)+
 l('M64.6 96.1L67.5 97.8M73.4 96L71.5 97.7',c.silkDark,.7));
const sleeveThickness8=g('r8-sleeve-thick-folds',
 p('M45.6 117.7Q48.9 121.7 55.5 118.7L56.8 120.4Q51.7 124.3 46.7 122L46.3 124.5Q50.1 127.2 53.5 124.4L52.4 126.7Q48.8 129.2 46.1 125.2Z',c.silkDark)+
 p('M46.5 118.2Q50.6 120.7 55.9 117.8L56.7 119Q51.1 122 47 120.3Z',c.white)+
 p('M48.1 124.6Q47.4 129.8 45.5 135.8L44 143.9L45.3 147.1L46.5 143.7Q46.4 136.2 49 130.4L50.1 126.2Z',c.robeLight)+
 p('M51.2 126.5Q50.5 133.2 47.1 141L46.8 145.2L50 141.7Q53.5 135.7 53.2 130Z',c.ink)+
 p('M96.2 133.3Q100.5 134.7 102.5 139.5L104.1 144.3L102.7 146Q101.9 139.5 98.9 137.5L96.1 136.2Z',c.silkDark)+
 p('M96 133Q99.9 133.6 102.2 138.7L102.6 140.8L101.1 139.2Q99.6 135.9 96 134.6Z',c.white)+
 p('M93.7 121.8Q96.6 125 97.3 128.4L100.3 135.2L101.6 138.4L100.8 133.5L98.9 127.6L96.4 122.9Z',c.ink)+
 p('M96 125.4L97.1 127.7L98 131.4L99.2 133.1L99.7 132.5L98.7 128.5L97 125.7Z',c.robeLight));
const liningGather8=g('r8-lining-hip-and-knee-turns',
 p('M64.3 129Q61.9 135 62.4 140.6L60.5 145.6L59.5 149.1L60.9 147.2Q64.3 141.7 64.7 137.7L67.2 130.1Z',c.silkMid)+
 p('M60.7 149.3Q57.6 155.6 57.9 161.8L59.5 166.7L59.9 171L58.4 169.6Q56.3 164.9 56.7 159.6L58 153.6Z',c.fold)+
 p('M59.1 154.5L58.4 158.1L58.7 161.8L59.5 163L59.1 159.5L60.1 156Z',c.white)+
 p('M61.3 166.5Q63.5 172.4 62.8 179L64.4 184.2L65.7 186L64.9 180.9L64.5 173.5L63.2 168.6Z',c.silkDark)+
 p('M54.6 182.3Q56.2 184.7 59.7 185.5L60.7 187.2L59.1 188Q55.4 186.8 53.6 185.1Z',c.silkMid)+
 p('M76.7 132.6L77.4 140L79.3 148.7L81.4 153.5L80.8 149L79.3 140.2Z',c.light)+
 p('M82.4 159.1L83 165.6L85.7 172.5L86.9 173.7L85.4 168L84.9 162.5Z',c.shade)+
 p('M84.6 177.8L85.4 182.9L87 186.2L87.6 186.5L86.7 182.4Z',c.light));
const sleeveMass9=g('r9-deep-sleeve-faces',
 p('M51.1 122.6Q50 130.9 47.9 136.1L45 146.2L43.4 148.7L46.6 147.4Q52.3 141.3 54.2 130.4Z',c.robeLight)+
 p('M53.8 126.7Q52.6 136.7 47.7 144.8L44.8 149.4L48.1 148.2Q54.1 141.8 55.7 132.2Z',c.robeRoot)+
 p('M47.1 136.3L46 140.5L45.8 143.3L46.9 142.4L48.2 138Z',c.mid)+
 p('M96.7 136.8Q100.5 136.4 103.4 140.4L105.2 146.3Q101.5 150.6 96.7 151.3L95.2 148.5Q98.6 147.2 100.7 144.7L100.4 141.7L97 139.3Z',c.robeRoot)+
 p('M96.3 134.3Q100.6 134.6 102.4 138.1L103.3 141.1L102.2 142.1Q100.8 137.8 98.2 136.9L96.2 136.1Z',c.cream)+
 p('M97.8 136.6Q100.2 137.5 101.3 140.3L101.9 143L102.8 142.4L102.1 139.7Q101 137 98.7 135.9Z',c.silkDark)+
 p('M94.4 121.9Q95.3 127.3 98 132.8L102.8 145.4L100.5 146.7Q95.3 137.9 93.3 130L92.9 124.1Z',c.robeLight)+
 p('M96.2 128.7L98.1 132.8L101.3 142.1L100.8 144.2L98.6 139.5L96.4 132.9Z',c.robeRoot)+
 p('M98.7 136.5L99.9 139.3L100.3 141.6L99.3 140.4L98.3 138Z',c.mid));
const topBody8=robeSleeves7+cuffFacings+sleeveThickness8+sleeveMass9+bareShoulder+neckAndBlouse+blouse8+waist;
const bottom8=bottom7+liningGather8;

// R9 source-derived pigment surfaces. These are explicitly AI derivatives,
// not new native100 parts: native local texture is recolored and clipped to the
// authored normal silhouette. No original source file is changed.
async function nativeHairSurface9(markup,mode){
 const {data,info}=await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226">'+markup+'</svg>')).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const sourceName=mode==='fringe'?'粉紫长直发':mode==='braid'?'黑色齐刘海麻花辫':'炫紫飘逸长发';
 const donor=await sharp(fileURLToPath(new URL('../../../../qq-show-classic/front-hair/'+sourceName+'.gif',import.meta.url))).ensureAlpha().raw().toBuffer();
 const palette=Object.values(h).map(hex=>[0,2,4].map(n=>parseInt(hex.slice(n+1,n+3),16)));
 const windows=[{y0:76,y1:88,x0:82,x1:90,src:[75,83,7,10]},{y0:88,y1:100,x0:81,x1:89,src:[76,90,7,9]},{y0:100,y1:111,x0:79,x1:86,src:[77,96,7,8]},{y0:111,y1:121,x0:78,x1:84,src:[78,100,7,7]},{y0:121,y1:125,x0:77,x1:83,src:[81,103,7,7]}];
 for(let y=0;y<226;y++)for(let x=0;x<140;x++){
  const p=(y*140+x)*4;if(data[p+3]<=128){data[p+3]=0;continue;}
  let sx=x,sy=y,active=false;
  if(mode==='fringe')active=x>=49&&x<=92&&y>=43&&y<=78;
  else if(mode==='back')active=(x<58||x>83)&&y>=74&&y<=136;
  else {const w=windows.find(w=>y>=w.y0&&y<w.y1&&x>=w.x0&&x<w.x1);if(w){active=true;sx=w.src[0]+Math.min(w.src[2]-1,Math.floor((x-w.x0)/(w.x1-w.x0)*w.src[2]));sy=w.src[1]+Math.min(w.src[3]-1,Math.floor((y-w.y0)/(w.y1-w.y0)*w.src[3]));}}
  const q=(sy*140+sx)*4;
  if(active&&donor[q+3]>128){
   const L=.2126*donor[q]+.7152*donor[q+1]+.0722*donor[q+2],cuts=mode==='braid'?[15,40,70,110,185]:[20,40,70,105,180];
   const k=cuts.filter(v=>L>=v).length;[data[p],data[p+1],data[p+2]]=palette[k];
  }else {
   // Retain hand-drawn local form outside a real donor's alpha, not its box.
   const rgb=[...data.subarray(p,p+3)],warm=rgb[0]>rgb[1]+15&&rgb[1]>rgb[2]+15;
   if(!warm){const nearest=palette.reduce((best,c)=>{const d=c.reduce((sum,v,n)=>sum+(v-rgb[n])**2,0);return !best||d<best.d?{c,d}:best;},null).c;[data[p],data[p+1],data[p+2]]=nearest;}
  }
  data[p+3]=255;
 }
 return g('r9-'+mode+'-native-pigment-study',content(await toPixelSvg(await sharp(data,{raw:info}).png().toBuffer(),{title:'Qwen R9 '+mode+' · AI-derived native local pigment study, not native100'})));
}

// R10 cloth is redrawn as hanging masses, rolled lips and unequal fold
// mouths. These are actual surfaces, not a bank of white texture lines.
const leftSleeve10=g('r10-fan-sleeve-load-and-mouth',
 p('M56.5 96.4Q53 96.7 51.4 102.7L46.4 115.3Q43.5 128.8 40.8 142.8L43.2 150.1Q49.7 150.7 59.9 139.4L56.4 128Q55 118.7 59.1 107.3L60.5 100.1Z',c.dark,c.ink,.8)+
 p('M54.6 100.6Q51.7 107.6 49.7 116.2L47.3 125.9Q45.8 137.1 43.8 145.2L45.9 146.7Q49.2 143.3 50.6 139.9L49.5 133.8Q49.1 124.4 52.6 114.3L56.9 104.2Z',c.shade)+
 p('M53.8 108.8Q51 116.3 51.7 124.3L53.3 130.2L55.2 126Q54.5 118.1 57.1 110.7Z',c.robeRoot)+
 p('M49.8 126.8Q50.7 132.8 48.2 140.7L44.2 149L47.3 147.6Q53.4 142.4 55.5 134.8L54.7 130.9L52.3 134.5Q51.5 131 52.4 126.9Z',c.robeRoot)+
 p('M46.8 128.1L45.4 136.9L44.6 141.1L45.6 141.9L47.1 138L48.6 130.1Z',c.robeLight)+
 p('M49.8 140.6L47.5 144.8L48.3 144.7L51.4 142.3L53.4 138.4L52.7 137.7Z',c.mid)+
 p('M45.2 112.9Q51 117.5 57 113.6L59.1 118.3Q57.8 125.3 50.2 129.2Q45.3 125.2 45.2 112.9Z',c.fold,c.ink,.7)+
 p('M46.2 116.6Q51.2 119.9 56.8 116.8L57.4 119.3Q55.3 124.9 50.3 127.1Q47.2 123.1 46.2 116.6Z',c.robeRoot)+
 p('M45.9 114.5Q51.2 118.3 56.6 115.3L57.3 117Q51.7 120.2 46.4 117.1Z',c.cream)+
 p('M55.8 119Q54.7 123.4 50.1 126.3L50.3 128Q56.9 124.8 58.1 119.5Z',c.silkDark)+
 p('M51.2 125.2L50.2 126.3L51 127.1L53.2 125.5L55.2 122.6L54.1 123Z',c.cream)+
 l('M43.5 146.4L45.6 147.4L48.1 145.7M45.9 114.7Q49.1 117 52 116.9',c.gold,.7));
const rightSleeve10=g('r10-carry-sleeve-hollow-and-weight',
 p('M81.6 96.4Q85.6 97.5 88.1 104.2L92.7 114.5Q97.3 120.1 100.7 130.2L106.4 146.9Q102 151.9 94.2 153.1Q87.5 145.3 83 134.1L81.8 119.2L77.9 101.8Z',c.dark,c.ink,.8)+
 p('M84.2 102.7Q86.1 110.5 90 118.3L93.2 124.6Q94.8 132.7 100.7 144L99.4 147.6Q93.3 141.6 90.1 132.4L85.8 120Z',c.shade)+
 p('M88.1 112.5Q89.4 119.7 92 125.9L98.6 139.8L97.4 145.6Q91.8 140.3 88.2 131L86.3 123.5L87.2 119.8Z',c.robeRoot)+
 p('M85.5 106.8L86.6 111.8L89.2 117.6L90.3 118.3L89.4 114.5L87.7 110.1Z',c.robeLight)+
 p('M91.5 128Q93.5 134.1 96.9 138.2L98.4 141.7L97.6 142.8L94.8 139.2L92.3 134.4Z',c.robeLight)+
 p('M94.2 145Q98.1 149.5 102.2 147L104.4 144.9L105.3 146.8Q100.7 152.5 95 151.2Z',c.robeRoot)+
 p('M92.8 128.8Q98.2 129.4 102.3 134.2Q105.4 138.4 105.4 143.9Q100.8 148.2 95.5 146.1L92.6 141Q99.3 140.9 101.3 137.4Q98.5 132.4 92.8 132.1Z',c.fold,c.ink,.65)+
 p('M94.3 131.6Q99.4 131.5 102 135.6L103.4 141.1Q99.9 144.8 95.7 143.9L94.2 141.1Q99.9 140.3 100.7 136.6Q98.2 133.2 94.2 133.1Z',c.robeRoot)+
 p('M92.8 129.5Q98.4 130.1 102 135.8L103 138.2L101.8 139.1Q99.8 134.7 96.8 133.4L93.1 132.1Z',c.cream)+
 p('M98.3 144Q101.6 142.9 103.4 140.3L104.4 142.7Q100.9 147.2 96.8 146.1L95.6 144.4Z',c.silkDark)+
 p('M99.2 144L102.1 141.8L103.1 142.4L101.1 144.3L98.6 145Z',c.cream)+
 p('M97.2 131.7L99.4 133.3L101 135.5L100.6 136.1L98.7 133.9Z',c.white)+
 l('M94.7 149Q98.3 150.5 102.4 147.1M93.3 130Q96.5 130.4 98.3 132.2',c.gold,.7));
const innerSkirt10=g('r10-blue-silk-turning-faces',
 p('M63.1 125.7Q72.5 123.5 80.9 125.3Q84.4 147.2 86.6 160.8Q91.6 177 98 191.2Q92.8 195.3 87.8 193.6Q82.1 198.1 76.9 193.8Q69.5 196.7 64.5 192Q58.8 194.4 51.9 191.4Q58.4 171.7 58.7 155.6Z',c.mid,c.ink,.75)+
 p('M67.5 128.3Q65.5 140.2 66.8 150.5L69.1 161.8Q70 173.8 64.1 191.8L67.9 193Q74.9 177.4 73 165.1L70.3 152Q68.7 140.2 71 128.8Z',c.shade)+
 p('M75.7 128.4Q75.5 140.9 78.5 152.8L81.6 165.1Q84.1 176.9 80.5 189.7L77 193.5L80.7 195Q86.5 190 86.5 179.9Q87.1 169.5 83.9 159.8Q79.5 145.9 79.2 128.9Z',c.shade)+
 p('M76.7 155.8Q77.4 165.6 79.2 173.1L79.7 181.2L77 190.9L78.8 192.3Q83.4 184.9 82.3 176.7L79.9 166.1L78.7 158.2Z',c.dark)+
 p('M78.1 130.7Q78.7 142.2 81.8 152.2L84.7 163.4L86.1 166.1L85.7 159.9L82.9 147.8L81.1 135.6Z',c.light)+
 p('M84.9 166.5Q87.1 177 92.2 186L95.3 189.8L91.5 188.7Q87.9 185 85.9 178.3L84.4 172.1Z',c.robeLight)+
 p('M68.9 164.1Q70.2 173.9 67.4 182.2L67.8 185.5L69.2 181.8Q72.3 174.2 71.1 167.2Z',c.light)+
 p('M79.8 171.8L81 175.6L81.1 180L80.2 182L80.3 176.5Z',c.shine)+
 p('M52.6 190.1Q58.1 192.4 63.8 190.7Q68.8 194 75.8 191.9L78 190.8Q81.8 195.1 86.6 192.6L88.3 191.5Q93.2 194.1 97.3 190.4L98 191.8Q93.2 196.6 87.8 194.4Q82.7 198.9 77 195.2Q69.3 197.7 64 193Q57.5 195 51.9 192Z',c.ink)+
 p('M64.8 191.2L68.1 192.6L71.9 192.9L72.8 193.6L68.6 194L65.4 192.9ZM79.9 192.7L82.8 193.6L85.2 192.9L84.1 194.3L81.5 194.7Z',c.light));
const frontSkirt10=g('r10-white-satin-broad-turns-and-hem',
 p('M60.9 124Q66.2 126.1 73.6 124.9Q72 139 69.4 150.1Q66.2 162.3 66.8 173.8Q67.6 185.1 75.1 195.4Q70.2 199.7 64.9 197.9Q59.7 200 56.1 196.4Q49.6 197.9 44.3 193.7Q51.4 181.2 53.2 167.3Q55.9 141.9 60.9 124Z',c.cream,c.ink,.7)+
 p('M63 127.6Q62 135.6 58.9 146.5Q56.6 155.5 57.8 163.4L60 171.2Q60.4 181.5 53.5 190.7L48.5 193.7L53.3 195.8L58.7 195.2Q65.1 186.5 63.8 177.9L61.2 164.7Q60.2 157.8 64.4 149.7Q69 141.4 70.1 128.9Z',c.white)+
 p('M69.4 128.6Q69.1 140.5 65 149.9L61.4 158.4Q60.3 164.8 63 169.4L65.5 173.1L65.7 169.6Q63.4 164.7 65 159.3L68.5 150.7Q71.5 140.1 72.1 129.2Z',c.fold)+
 p('M65.5 148.1Q62.1 154.4 61.3 159.5L62 164L63 164.8L63.1 160.7L65.1 154.3L66.8 149.8Z',c.silkDark)+
 p('M57 158.7Q56.8 164.8 59.3 168.7L61.8 171.7L62.7 171L60.2 167.2L58.7 162.1Z',c.silkMid)+
 p('M63.9 174.9Q64.9 184 69.6 190.5L72.9 194.6L69.6 196.2Q63.1 189.4 61.8 180.1L61.9 175.6Z',c.fold)+
 p('M64.8 181L66.5 185.2L69.4 189.3L68.8 186L66.8 182.1Z',c.silkDark)+
 p('M62.7 127.6L61.3 134.1L59.5 138.1L59.1 141.3L61.1 137.7L64.5 129.1ZM67.7 128.6L66.2 133.1L65.5 137L66.9 135.5L69.1 129.1Z',c.silkMid)+
 p('M57.6 179.2Q55.9 185 52.8 189.5L54.1 189.8L57.3 186L59.2 181.2Z',c.shine)+
 p('M45.5 193.2Q51.5 197 56.4 194.6Q60.6 198.2 65.4 196.2Q70.4 198.4 73.7 194.7L75.1 195.8Q70.5 201.3 64.9 198.6Q59.3 200.8 55.7 197.1Q49.5 199 44.3 194.5Z',c.silkDark)+
 p('M47.1 193.8L51 195.3L54.3 195L55.1 195.7L51.4 196.4L48.1 195.3ZM60 197.1L63.1 197L64.8 197.8L62.5 198.3L60.9 198Z',c.white));
const outerFold10=g('r10-outer-robe-fold-depth',
 p('M58.1 137.6Q54.6 148.5 54.6 159.4L52.6 168.9L54.6 165.9Q58.1 153.9 59.2 145.6L62.1 131.8Z',c.robeRoot)+
 p('M50.1 174.2Q48.5 184.1 42.9 197L44.8 200.1Q50.3 191.9 52.4 182.5L52.6 176.5Z',c.robeRoot)+
 p('M85.4 143.3Q86.7 154.9 89.8 165.3L91 170.1L92.2 170.8L91.1 163L88.4 150.8Z',c.robeRoot)+
 p('M92.1 174.2Q95.4 184.7 100.5 195.9L103.3 194.6L99.8 187.7L95.9 179.7Z',c.robeRoot)+
 p('M38.1 196.5Q40.4 200.8 45.5 201.1L46.4 202.4Q39.1 204.2 36.6 198.6ZM94.8 199.6Q100.8 199.7 105.5 195L106.5 196Q102.5 201.3 95.5 202Z',c.ink));
const blueDrape10=g('r10-hip-suspended-blue-drape',
 p('M74.2 134Q70.3 148 73.8 155Q79.7 160.9 85.2 149.9L83.8 158.7Q78.4 168.5 72.7 159Q68.7 152.8 72.5 141Z',c.shade)+
 p('M72.8 149Q75.1 157.8 80 156.3Q83.6 154.5 85.2 150.4L85.9 152.8Q80.1 164.5 74 157.8L72.3 153Z',c.light)+
 p('M74.2 157.8Q78.7 162.6 83.3 157.6L82.2 160.9Q77.2 165 73.6 160.5Z',c.dark)+
 p('M74.6 158.7Q72 168.4 76.3 173.7Q80.8 176.5 86.2 169.1L87.9 176.7Q81.9 184.4 75.6 179.2Q71.8 174 72.2 168.7Z',c.shade)+
 p('M73.5 169.4Q76.4 177.2 81.2 175.4L85.8 171.9L86.3 173.9Q80.8 181.4 75.1 176.7L73 173.1Z',c.robeLight)+
 p('M75.4 174L77.3 175.4L79.8 175.8L79 176.8L76.8 176.2L75.1 175.2Z',c.light)+
 p('M77 179.2Q81 182.6 85.4 178.9L86.6 179.2Q84 183.4 79.1 183.2L76.8 181.3Z',c.dark)+
 p('M78.7 184.1Q79.3 190.3 83.6 192.5L85.7 192.8L83.2 193.9Q78.7 193.4 77.2 188.4Z',c.robeLight));
const topBody10=leftSleeve10+rightSleeve10+bareShoulder+neckAndBlouse+blouse8+waist;
const bottom10=hem7+innerSkirt10+blueDrape10+frontSkirt10+outerSkirt+outerFold10+embroidery+brocade7;
// The cap compresses the root. Three broad turns share a shadow band before
// they open over the forehead, with light on just the fullest part of each turn.
const hair12={ink:'#262544',valley:'#353358',root:'#46487e',body:'#5d65a6',turn:'#777ec0',light:'#9ba4d9',shine:'#c6c9ee'};
const fringe12=g('r12-parted-fringe',
 p('M49.8 62.7Q50.2 51.2 58.9 47.6Q64.8 44.6 74 45.8Q84 45.8 89.8 56.4Q93.5 64.5 89.3 77.5Q87 76.4 84.5 72.8Q79.5 67.2 75.3 56.2Q74.7 63.1 71.2 67.2L70.4 65.9Q68.6 69.1 64.4 69.1L63.8 67.8Q61.1 70 56.4 69.3L54.2 67.9L50.8 74.5Q48.5 69.2 49.8 62.7Z',hair12.root,hair12.ink,.85)+
 p('M51 60.7Q53 52.8 59.7 50.9L63.2 50.3Q59.3 54.1 57 59.2Q55.4 63.5 52.8 69.2L51.3 71.4Q50 66.1 51 60.7Z',hair12.body)+
 p('M54.1 64.2Q55.4 56.5 61.2 53.4L62.5 52.5Q59.4 56.3 58.3 60L56 65.2L54.5 67.1Z',hair12.turn)+
 p('M63.2 51.2Q69.5 49.8 74.1 47.7Q68.3 52.5 66.4 57Q65.6 61.8 64 65.4Q62.3 68.1 57.1 68.7L55.3 67.3Q59 64 60.3 58.9Q61.4 53.7 63.2 51.2Z',hair12.body)+
 p('M65.4 52.8Q66.8 51.5 69.4 50.6Q66.3 55.3 65.5 59.2Q64.3 64.7 60.2 66.8L59 66.4Q62 62.7 62.7 59.4Q63.3 55.6 65.4 52.8Z',hair12.turn)+
 p('M61 56.5Q60.7 62 57.2 65.8L55.9 67.4L54.7 66.4Q56.5 63.8 57.1 61.2Q58.2 57.3 60.7 55.1Z',hair12.valley)+
 p('M71.7 49.6Q73.2 47.9 75.4 47.8Q73.2 51.1 73.2 54.9Q73.9 61.9 69.9 65.8L65 68Q67.6 64.1 67.8 60.5Q68.2 54.4 71.7 49.6Z',hair12.body)+
 p('M69.9 54.6Q70.6 53.1 71.9 52.6Q70.7 55.6 71 58L70.7 61.8L68.7 65.3L67.8 65.9Q69.2 62.3 69.4 58.9Z',hair12.turn)+
 p('M72.3 49.8Q69.5 51.9 67.9 57.3Q66.7 63 64.1 65.8L62.4 66.9Q64.1 63.7 64.9 59.9Q65.9 54.1 70 51.3Z',hair12.valley)+
 p('M76.1 47.1Q84 49 88.5 57.3Q91.8 64.2 89.4 73.4L88.6 75.5Q87.6 69.5 83.6 64Q80 59.4 78.2 53.8L75.6 49.4Z',hair12.body)+
 p('M78.9 50.4Q85.3 52.4 87.5 58.5L88 60.4L86.7 59.8Q83.1 57.3 81.3 54.1Z',hair12.turn)+
 p('M87.1 62.1Q89.6 64.6 88.8 67.2L88.3 69.2L87.6 66.6L86.2 64.5L86 62.8Z',hair12.turn)+
 sp('M86 62H87V63H86ZM87 64H88V65H87Z',hair12.root)+
 p('M75 50.4Q76.2 52.4 77.2 56.8Q79 62.8 83.4 67.5L85.6 70.3L86.9 72.6Q83.2 71.3 80.1 66.8Q76.3 62.3 75 57.4Q73.9 54.4 75 50.4Z',hair12.valley)+
 p('M54.9 57.1L56.2 54.7L57.8 53.5Q56.7 55.6 55.7 58.5L54.8 59.8ZM65 54.4L66.5 52.4L68.2 51.8Q66.6 53.4 66.1 55.6L64.8 57.5ZM82.4 54.5L84.3 55.4L85.6 57.6L86.6 60.5L85.2 59.5Z',hair12.light)+
 p('M62.6 51.4Q69.5 47.4 74.2 46.1L75.6 47.8Q70.8 48.6 67 51.8L64.3 53.4L60.4 53.7Z',hair12.valley)+
 sp('M65 53H66V54H65ZM84 56H85V57H84Z',hair12.shine));

// Soft outer curls flank the matte cloak. Each has its own hollow behind the
// outward turn and a shorter highlight at the crown of the curl.
const backHair12=g('r12-rear-wave-masses',
 p('M50.6 67Q46.2 54.1 57.8 46.4Q72.9 37.6 85 47Q95.9 54.5 91.8 75.4Q89.3 86.2 96.2 97.3Q102.7 106.7 104.1 114.1Q104.6 121 100.7 123.5Q99.7 117.4 97.4 115.6Q100.3 123.1 96.9 129Q93 136.3 97.6 141.1Q101.4 146 96.4 151.5Q97.2 146.1 92.8 143.2Q91 150.8 85 154.6Q88.1 149.3 85 142.2Q79.6 131.4 81.6 116.1L56.5 114Q54.3 123 48.5 126.1Q51.4 131.6 47.2 137.8Q44.2 142.6 46.3 149.8Q39.7 150 39.8 141.7Q40.4 138.8 39.7 134.3Q33.3 137 29.7 130.2Q35.4 133.2 39.8 127.7Q42.8 124.2 39.9 119.3Q37 112.5 41.5 104.2Q48.5 93.4 48.2 80Z',hair12.root,hair12.ink,.8)+
 p('M53.9 77.2Q56.5 91.3 50.9 101.2L46.5 108.5Q43.6 113.1 46 120.2Q46.8 125 44.5 128.8L41.5 131.6L37.2 132.6Q41.7 129.5 42.8 124.7Q43.2 121.7 41.6 117.7Q39.6 112.5 43.9 105.8Q50.6 97 50.7 85.5Z',hair12.body)+
 p('M50.5 94.6Q49.2 102.7 45.2 107.9Q43 111.6 43.3 116.2L44.1 120.6Q41.7 119 41.4 115.9Q40.8 110.6 44.4 105.6L47.7 100.3Z',hair12.turn)+
 p('M46.7 119.7Q48.9 126.7 44.4 133.7Q41.4 138.5 41.8 143.7L40.9 147.2Q38.7 140.3 41.4 134.9Q45.7 128.5 44.7 124.6L43.6 121.6Z',hair12.valley)+
 p('M46.9 128.9Q48.6 132.7 45.2 137.6Q43 141.2 44.9 148.2L43 147Q40.4 142.2 43.4 136.8Q46 132.6 46.9 128.9Z',hair12.body)+
 p('M87.6 74Q88.1 86.4 92.9 93.9Q101.8 106.5 102.6 112.5L102.8 117.9L100.8 121.1Q99.8 113.5 94.8 108.3Q86.8 101.3 85.2 91Q84.1 84.9 85.3 79Z',hair12.body)+
 p('M89.2 91Q90 94.4 92.4 97L92.7 99.1Q90.6 98 89.3 94.6L88.6 92.7Z',hair12.turn)+
 p('M97.2 105.1Q99.9 108 100.9 111.2L100.4 113.2L98.4 109.3L96.5 107.3Z',hair12.turn)+
 p('M93.6 100.1Q94.9 102.2 96.7 103.8L96.1 105.5Q93.9 104.2 92.8 102.7L92.3 100.8Z',hair12.valley)+
 p('M88.2 89.5Q87.8 98.5 93.6 106.2Q100 114 99.8 119.9Q99.5 124.9 96.2 129.2L95.3 127.5Q98 120.8 95.1 114.6Q91.5 109.7 88.9 105.3Q85.7 98.8 86.5 92.4Z',hair12.valley)+
 p('M92.8 110.9Q97 115.8 96 123.5Q95.6 129 93.3 132.1Q92.1 137 95.6 140.8Q98.1 143.3 97.8 147.7L96.6 148.8Q96 143.9 92.4 142.1Q88.2 138.4 89.9 132Q93.1 125.2 92.8 120.8L90.8 112.8Z',hair12.body)+
 p('M93.8 117.3Q95 120.3 94.6 123.4L93.7 124.6L93.8 122.4L92.5 119.9Z',hair12.turn)+
 p('M93.7 125.4L93.9 126.6L92.6 129.4L91.6 130.5L92 128.3Z',hair12.turn)+
 p('M93 128.5Q94 130.2 93 132.3L92 133.9L92.3 131.9L91.9 130.6Z',hair12.root)+
 p('M89 124.2Q87.6 131.6 89.7 137.4Q92.3 142.8 88.8 149.5L86.9 152Q88.7 145.6 85.2 139.9Q82.8 134.5 84.6 130Z',hair12.valley)+
 p('M89.8 94.1Q90.7 96.1 91.9 97.3L92.2 98.7L91.2 98Q89.9 96.4 89.7 95.5ZM98.5 107.4L100.1 109.1L100.5 110.8L99.6 110.6ZM44.5 107.7L45.8 106.3L45.2 109.2L44.4 110.6L43.8 110.1ZM93 135.5L94 136.5L94.3 137.9L93.8 138.3L92.9 137.1Z',hair12.light)+
 sp('M94 139H95V140H94ZM95 140H96V141H95ZM97 143H98V144H97Z',hair12.turn));

// The side lock curls away from the exposed shoulder before the front
// braid crosses it. The small stripe at the crown is the returning plait.
const temple12=g('r12-temple-locks-and-rear-plait',
 p('M53.3 71.9Q58.5 77.8 56.7 86.5Q55.3 94.4 52.9 100.2Q52 106.2 54 110.7Q54.5 115 50.5 118.3Q52.6 114.3 50.2 109.4Q48.7 104.1 50.6 97.5Q54.6 85.1 53 76.2Z',hair12.body,hair12.ink,.7)+
 p('M54.3 77.1Q55.9 80 55.5 82.2L54.9 83.2L54.5 82Q54.8 80.3 54.1 79Z',hair12.turn)+
 p('M54.9 82.2L55.7 83.2L55.5 85.4L54.8 86L54.9 84.4L54.2 83.4L54 82Z',hair12.root)+
 p('M54.9 86.9Q55.1 90 53.9 92.5L52.6 94.9L52.5 93.3L53.3 90.7L54 88.9Z',hair12.turn)+
 p('M51.8 97.4Q50.6 101.2 51.1 104L52.7 105.8L53.1 107.7L52.3 107.2Q50.6 105.8 50.1 103.4Q50 100.1 51.1 98Z',hair12.valley)+
 p('M85 72.5Q90.5 77.1 89.5 83.2Q89 88.3 87.1 91.7Q85.8 97.5 87.3 103.7Q90.2 109.4 89.3 114.3Q88.3 118.1 85.6 119.5Q87.7 115.8 86.5 112.4Q83.6 108.8 82.9 103.5Q81.8 98.3 84 92.7Q87.1 85.9 85.8 80.5Z',hair12.valley,hair12.ink,.7)+
 p('M87.5 83.4Q87.9 85.7 87.1 87.1L86.3 88.2L85.8 87.3Q86.7 85.6 86.6 84.7Z',hair12.body)+
 p('M87.4 87.7L87.4 89L86.4 90.8L85.6 91.6L85.5 90.5L86.3 89Z',hair12.root)+
 p('M86 91.3L86.6 91.9Q85.6 94.7 85.1 97.4L84.2 98.3Q84.1 94.3 85.2 92.4Z',hair12.body)+
 sp('M86 86H87V87H86ZM87 85H88V86H87Z',hair12.turn)+
 p('M85.2 103.8Q85.8 106 87.2 108.2L87.5 109.9L86.6 109.3L84.9 107.3Z',hair12.root)+
 p('M87.3 109.2Q89 111.1 88.2 113.6L87 115.1L87.7 112.9L86.9 111Z',hair12.body)+
 sp('M87 110H88V112H87ZM86 109H87V110H86Z',hair12.turn)+
 p('M84.5 75.7Q87.4 75.9 89.4 73L90.5 74.2Q88.6 78.8 85.2 78.6L83.7 77Z',hair12.valley)+
 p('M86.8 75.7L87.8 74.4L88.7 74.5L88.1 76.3L86.7 77.2Z',hair12.turn));
const braid12=g('r12-braid-crossings',
 p('M85.3 75.3Q91.7 77.2 90.1 83.8L87.9 91.1Q89.8 97.2 86.1 104.3Q86.8 109.8 83.5 115.1Q83.8 121.9 79.9 128Q76.4 127.1 77.1 121.1L78.8 113.5Q77.9 108.2 80.5 102.6Q79.9 97.3 82 91.8Q80.8 86.8 82.6 82Z',hair12.valley,hair12.ink,.75)+
 p('M85.2 77.1Q89.4 77.8 88.7 81.5Q87.3 86.1 82.7 88.4Q82.2 86 83.1 83.8Z',hair12.body)+
 p('M85.5 78.5Q88.1 78.8 87.5 80.3Q86.3 83.5 84 84.8L83.5 84Q84.8 82.3 85.5 78.5Z',hair12.turn)+
 p('M83.4 87.4Q87 88.1 87.2 92.9Q86.3 94.5 84.8 96.2Q84.7 92.2 82.4 90.7Z',hair12.body)+
 p('M83.8 88.9L85.5 89.9L86.2 92L85.4 93.4L84.9 91.6L83.3 90.2Z',hair12.turn)+
 p('M86.7 95.1Q87.3 100.2 81.4 104.4Q80.1 102.4 81.5 100Q83.6 96.9 86.7 95.1Z',hair12.body)+
 p('M84.8 96.8L84.2 99.2L81.9 101.8L81.8 100.2L83.2 98.1Z',hair12.turn)+
 p('M80.8 104Q84.1 104.9 84.8 108.6Q84.3 111.1 81.8 113.7Q81.8 109.7 79.8 108.5Z',hair12.body)+
 p('M81.4 105.9L82.9 107.1L83.2 109L82.4 110.1L81.8 108.4L80.6 107Z',hair12.turn)+
 p('M82.9 113.6Q83 118.3 79.4 121.6Q78.3 119 79.5 116.7Z',hair12.body)+
 p('M79 120.9Q82 121.4 81.3 123.7L79.7 126.2L78.4 124.8L77.9 123.6Z',hair12.body)+
 sp('M85 80H86V81H85ZM84 97H85V98H84ZM80 117H81V118H80Z',hair12.light)+
 p('M76.9 124.5L82.2 125.5L81.2 128.2L76.6 127.3Z',hair12.root,c.gold,.7)+
 p('M78 128L80.2 128.3L81.3 135.5L78.9 133.8L77.2 135L76.8 132.4Z',hair12.body,hair12.ink,.65));
const hairPalette=Object.values(hair12);
const finishedHairBack=await materialPixels('r12-back-hair',backHair12,'',hairPalette,false);
const finishedHairFront=await materialPixels('r12-front-hair',fringe12+temple12+braid12,'',[...hairPalette,c.gold,c.paleGold],false);

// Waist gathers start under the blue binding. Keep the top lip narrow and
// deepen its underside only where it presses the white panel.
const waistCompression=g('classic-r3-waist-compression',
 p('M60 124.6Q63.3 126 67.2 126.6L70.9 126.1L69.8 127.9Q65 128.5 60.2 126.4Z',c.shade)+
 p('M61.8 123.2L64.6 123.8L65.9 124.5L64.1 124.8L62.2 124.1Z',c.mid)+
 sp('M62 123H63V124H62Z',c.light));
const skirtCompression=g('classic-r3-skirt-lapped-folds',
 p('M65.2 128.5Q67.7 129.3 71.7 127.9L70.1 130.2Q67.2 131.7 65.9 133.7L65.1 133.2Z',c.silkDark)+
 p('M66.3 131.2Q68 130.3 69.7 130.2L68.5 132.4L66.3 134.1L65.9 133.7Z',c.fold)+
 p('M66.2 134.7L68.3 132.8L67.1 136.1L65.5 138.2L64.8 138.1Z',c.white)+
 // The hanging blue fold has one short lit turn over a longer dark face.
 p('M73.3 146Q74 150.5 76.3 152.8Q79 155 80.7 155.5L80.4 157.5Q78.1 157.2 75.5 155L76.6 160.3L76.2 162.5Q73.7 158.9 73.8 154.4L72.9 149.6Z',c.shade)+
 p('M75 152.9Q76.7 155.6 79.4 156.2L80.2 157.5L79.1 158.3L77.4 157.7L76.3 156.3L76.6 160.3L76.2 161.7L75.3 158.7Z',c.dark)+
 p('M75.3 149.7Q76.8 152.6 79.2 153.3L80.5 153.4L80.8 154.3Q78.8 154.8 76.8 153.8L74.7 151.6Z',c.mid)+
 sp('M77 152H78V154H77Z',c.light));

// The front satin panel opens over the near knee. The cloth gathers below
// the belt, then relaxes into two unequal folds before it clears the rear shoe.
const centerSatin13=g('r13-satin-folds',
 p('M62 125.9Q67.4 127.4 73.4 125.7Q72.6 137.2 70 151.7Q67.9 163 68 174.4Q68.4 185.6 72 194.5Q68.2 198.3 62.3 196.5Q57.7 198.5 53.2 195.7L49.7 196.1Q54.7 185.5 55.1 175.4Q56.8 156.1 59.4 145.2Z',c.cream,c.silkDark,.75)+
 p('M63.2 127.2Q66 128.4 68.3 128L65.3 132.6Q62.9 137 62.1 143.8L60 150.1L58.5 154.9Q60.6 144.5 61 137.9Z',c.fold)+
 p('M66.6 128Q64.5 132.8 62.2 135.6L60.8 138L61.4 134.8L63.5 131.8L64.7 128.2Z',c.silkDark)+
 p('M66.4 132L70.7 128.7Q69.7 139 66.6 147.9Q64.2 154.5 64.7 161.7L63.3 165.4Q61.4 160.8 62 155.1Q62.7 149.7 64.7 144.4Q66 139.4 66.4 132Z',c.silkMid)+
 p('M65 143.1Q67.1 139 68.1 134.4Q68 141.2 66.3 145.6L64.5 150.4L63.8 151.2Z',c.white)+
 p('M71 137.7Q69.6 148.2 67.9 155.9Q66.2 163.7 67 172.5L68.9 180.8L69.8 185.9Q66.9 181.6 65.8 175.1Q64.4 168.9 65.3 160.8Q66.6 150.5 69.2 142.1Z',c.silkMid)+
 p('M60.3 152.9Q58.8 164 59.1 172.9Q59.4 181.2 56.4 187.9L53.7 192.6Q55.7 184.4 56.2 178.4Q57.1 169.2 57.4 164.1Z',c.fold)+
 p('M61.5 168.9Q63.7 174 63.7 179.6Q64.3 186.7 61.6 192.9L58.1 195.3L56.4 194.4Q60.4 189.3 61.1 183.9Q61.7 177.9 61.5 168.9Z',c.silkMid)+
 p('M60.3 186.6L61.1 187.8Q60.2 190.3 58.5 191.8L56.2 192.9L55.2 192.7Q58.1 190 60.3 186.6Z',c.cream)+
 p('M60.4 190.5Q60.1 193 58.4 194.2Q56.7 195.2 54.5 194.6L53.1 194L54.5 193.6Q57.4 194.4 58.8 192.8Z',c.silkMid)+
 sp('M57 193H58V194H57ZM55 194H56V195H55Z',c.fold)+
 p('M65.4 176.3Q66.7 181.4 66.7 187.1Q67.2 191 70.1 193.5L68.7 195.4L66.9 195.8Q63.9 193.2 64.3 189.9Q65.1 184 64.4 179.9Z',c.fold)+
 p('M51.8 194.5Q54.9 196 59.5 195.8Q61 195.6 62.5 194.8Q67.4 196.7 70.8 194L72 194.9Q68.1 198.1 62.3 196.7Q57.8 198 53.3 196.3L50.7 196.2Z',c.silkDark)+
 l('M56.6 187.2Q58.5 185.2 60 186.6Q60.4 188 58.8 188.3Q58 189.5 59.6 190.3M59.8 190.8Q61.6 189.1 62.8 190.6',c.silkMid,.75));
const wovenCapeEdges=g('r13-woven-cape-edges',
 l('M39.5 194.3Q42.2 196.8 46 195.7L47.5 192.4L45.1 191.4L43.6 194.1L41.9 193.3M95.5 196.5Q100.1 196.7 103.8 193.9L102.2 190.9L99.5 192.7L100.7 194.4L102 193.5',c.gold,.85)+
 l('M48.3 174.4Q50.4 170.8 49.1 169.1Q46.6 168.2 46.7 165.9Q47 164.8 48.3 164.1M96.1 178.8Q98 176.4 97.4 173.7Q94.5 171.8 95.2 169.9L96.7 168.6',c.silkDark,.8));
const innerSkirtBands=g('indigo-woven-bands',
 l('M73.9 187.4Q78.4 190.4 84.4 187.5L87.2 185.8M74.3 188.8Q79.1 192 85.2 188.9L87.6 187.5',c.lavender,.8)+
 l('M76.5 190.3L78.4 188.8L80.7 190.2L83.1 188.4L85.6 189.1',c.gold,.65));
const rightFrontHem=g('right-front-panel-folded-hem',
 p('M85.4 165.6Q85.7 176.8 88.7 185.1L91 190.8Q86.1 195.7 80.4 195.7Q76.7 194.8 74.5 191.9L76.5 189.9Q80.3 193.3 84.4 190.4L88.4 188.3Q85.5 181.4 84.6 174.4Z',c.ink)+
 p('M76.7 190.5Q79.9 193.2 84.5 191L88.6 188.7L89.1 190Q84.2 194 80.6 193.7Q78.7 193.4 76.1 191.4Z',c.shade));
const coolSkirtLining=g('violet-interlining-under-white-panel',
 p('M71.5 139.5Q72.6 145.3 71.6 153Q70.6 158.3 70 163.7Q69.6 173.4 71.6 181.7Q72.9 187.4 76.3 193.8Q73.1 197.4 69.6 196.3Q66.2 191.1 65.7 185.5Q64.5 175 65.4 164Q66.5 151.5 71.5 139.5Z',c.lavender)+
 p('M71.3 148Q70.3 157.6 69.1 163.9Q68 172.3 69.4 180Q71.1 188.3 74.3 193.6L72.6 194.7Q69.1 187.8 67.8 181.1Q66.1 171.8 67.5 164.2L69.1 155.4Z',c.silkMid));
const skirtValley18=g('r18-blue-white-fold-valley',
 // Closely spaced pairs mark the pressure over the leading leg. Along the
 // rear face the same two tones recur at wider intervals before the hem.
 p('M70.2 151.1Q69.7 158 68.3 164.8Q66.6 173.2 68.6 179.1L67.8 181.7Q65.9 175.8 66.3 171.8Q66.7 164.9 68.8 158.1Z',c.fold)+
 p('M70.9 154.1Q70 163.3 69.2 168.5Q68.8 174.7 70.5 179.9L71.6 183.5L70.6 183.2Q68.6 179.7 68.2 174.5Q67.7 170.1 68.9 164.5Z',c.lavender)+
 sp('M68 163H69V164H68ZM67 165H68V166H67ZM68 166H69V167H68ZM67 168H68V169H67ZM67 171H68V172H67ZM69 179H70V180H69ZM71 187H72V188H71Z',c.lavender)+
 sp('M67 164H68V165H67ZM68 165H69V166H68ZM67 167H68V168H67ZM68 169H69V170H68ZM68 173H69V174H68ZM70 182H71V183H70ZM72 190H73V191H72Z',c.fold));
const hemReflection19='#5a617f';
const hemTurn20='#4b4c6c';
const outerHem20=g('r20-rolled-robe-hem',
 // The broad lower turn sits over a narrow, dark underside. Embroidery
 // remains above it and the pale underskirt still clears the trailing heel.
 p('M37.1 196.8Q39.5 200.2 45.1 201Q47.4 199.9 49.4 197.7L48.7 199.7Q47.4 201.5 45.1 202.3Q40.7 201.9 38.2 199.6Z',c.robeRoot)+
 p('M37.5 195.1Q39.2 197.6 42.6 198.6L45.6 199Q48.4 197.1 50 194.8L49.3 197.3Q47.4 199.6 45.3 200.3Q40.4 199.7 38.1 197.1Z',hemReflection19)+
 p('M94.1 198.3Q99.6 199.5 105.3 194.9L106 195.7Q101.7 200.3 95 200.8Z',c.robeRoot)+
 p('M93.5 195.8Q98.1 197.7 104.2 193.6L105 194.7Q100.3 198.9 94.3 198.3Z',hemReflection19)+
 sp('M39 198H40V199H39ZM40 199H42V200H40ZM42 200H45V201H42ZM96 199H99V200H96ZM99 198H101V199H99ZM101 197H103V198H101Z',hemTurn20)+
 sp('M41 198H42V199H41ZM98 197H99V198H98Z',c.shade));
const bottomSatin=hem7+innerSkirt10+blueDrape10+rightFrontHem+outerSkirt+outerFold10+outerHem20+coolSkirtLining+centerSatin13+wovenCapeEdges+innerSkirtBands;
const finishedBottom=await materialPixels('r20-bottom',bottomSatin,skirtCompression+skirtValley18,[...Object.values(c),hemReflection19,hemTurn20],false);

// The open carry sleeve hangs from the rolled edge under the bare shoulder.
// Its outer face pulls into the cuff while the weight returns toward the hip.
const carrySleeve13=g('r13-dropped-sleeve',
 p('M80.2 104.2Q84.1 102.4 86.3 99.7Q89.5 102.1 90.4 107.9Q92.1 114.3 97 119.4Q102.7 126 104.8 137.3L106.3 146.8Q101.8 151.7 94.1 153.1Q88.8 148.4 85.6 141.6Q81.4 133.1 81.1 125.9Q81.2 118.4 77.5 109.1Z',c.dark,c.ink,.8)+
 p('M82.4 105.4L86.2 102.8Q88.3 104.7 88.9 109.2Q90.5 115.1 93.6 119.4Q95.4 122 96.5 126.1L95.1 127.3Q90.3 124.4 87.1 118.5Q84.6 114.3 82.4 105.4Z',c.shade)+
 p('M79.8 107.2L83.2 105.7Q85.7 113.1 88.8 118.6Q91.1 122.5 94.9 125.7L96.5 127.4Q93 128.3 89.5 126Q85.4 122.9 82.3 117.1Z',c.robeRoot)+
 p('M86.4 108.4Q88.4 109.5 89.6 112.8L92.1 117.6L90.9 117.1Q88.1 112.5 86.6 111Z',c.robeLight)+
 p('M90.2 110.5Q91.6 115 95.4 118.8L97.1 121.6L96.2 121.9Q92.6 118.7 90.1 113.5Z',c.mid)+
 p('M87.4 124Q90.2 126.6 93.9 128Q96.5 128.3 99.4 128.1L101.2 131.4Q97.8 134.1 93.5 132.7Q90.5 130.8 87.4 124Z',c.robeRoot)+
 p('M90.8 128.5Q93.7 130 96.1 129.3L99.3 128.3L100.4 130.6Q97 133.5 93.6 132.3L91.8 131.1Z',c.fold)+
 p('M92.3 130.2Q96 131.5 99.6 129.4L100 130.6Q97.3 133.5 94 133L93.3 134.5L92.7 133.4Z',c.silkDark)+
 p('M91.6 129.2Q95.1 130.5 98.8 128.9L99.6 129.6Q96.1 131.5 92.2 130.4Z',c.cream)+
 p('M81.4 103.7Q84.2 102.7 86.6 100.5L87.7 102Q85.7 104.6 81.6 105.6L80.2 105.4Z',c.silkDark)+
 p('M81.9 103.8Q84.6 102.4 86.6 101.2L87.1 102.3Q84.9 104.4 82.5 104.9Z',c.paleGold)+
 p('M86 133.4Q91.2 139.7 95.1 142.7Q98.7 146.1 103.7 144.2L104.6 146.6Q100.6 150.6 94.4 151.7Q89.5 147.7 86 139.5Z',c.robeRoot)+
 p('M87 135.4Q91.6 141.9 96.4 146.5Q99 148.8 102.1 147.5L100.6 149.1Q96.9 150.1 94 147.3Q89.7 143.8 88.2 140.5Z',c.shade)+
 p('M101 132.8Q103.4 137.8 104.6 142.9L103.3 143.5L101.1 139.1L99.8 135.9Z',c.shade));
const fanSleeve13=g('r13-fan-sleeve-roll',
 p('M46.2 117Q50.4 120.1 55.7 118.5L57.1 117.3Q55.7 121.9 50.6 124.3L49.3 122.6L49.7 121.7L47 119.8Z',c.silkMid)+
 p('M47.7 121.5Q47.6 126 49.4 129.2L49.5 134.8Q48.4 140.3 45.8 143.2L43.8 144.8Q46 140.2 46.9 135.1Q48 129.8 46 126.8Z',c.robeRoot)+
 p('M49.6 135.2Q49 140.2 46.7 143.6L45.8 143.7L46.8 141.4L48.7 136.2Z',c.robeLight));
const topBody13=leftSleeve10+bareShoulder+carrySleeve13+neckAndBlouse+blouse8+waist;
const contactShadows15=g('r15-sleeve-contact-shadows',
 p('M46.2 111.2Q50.4 112.2 54 109.1L56.7 106.7L58.9 107.3Q57.7 113.3 54.7 116Q50.7 118.2 46.8 115.3Z',c.robeRoot)+
 p('M47.2 115.1Q49.4 117.1 53.7 116L52.5 117.9L49.6 119.5L47.5 118.6Z',c.silkDark)+
 p('M94.4 138.1Q97.5 140.3 100.4 138.4L102.1 140.6Q100.6 142 101.6 144.4Q101.2 146.8 99.8 147.2L98.1 145.9L95 144.7L94.3 142.7Z',c.robeRoot)+
 sp('M98 141H99V143H98ZM97 142H98V143H97Z',c.robeRoot)+
 p('M91.1 129.1Q92.9 129.8 94.6 129.8L95.3 130.5L93.1 130.8L91.5 130.2Z',c.silkDark));
const cloth16={valley:'#38354e',turn:'#504b72',edge:'#67638d'};
const sleeveTurns16=g('r16-sleeve-turns-at-elbow-and-wrist',
 // The raised arm compresses the front of the cuff, then the sleeve falls
 // outward from a dark velvet return alongside the lower fan guard.
 p('M47 110.2Q49.1 109 52.3 109.1L54.5 110Q52.7 112.4 49.8 113.1L47 114.8L45.8 116.6Z',cloth16.valley)+
 p('M45.8 115.1Q48 116.3 50.8 115.2L53.9 113.8L53.4 116.5Q50.4 119.1 46.3 117.8L45.2 116.6Z',cloth16.turn)+
 p('M46.6 118.8Q49.4 120.5 52.5 119.3L54.2 117.7L53.6 120.8Q50.2 123.7 48.1 122.4L46.5 121.1Z',cloth16.valley)+
 p('M46.5 118.6Q49.1 120 52 118.8L53.2 118.1L53.6 119.2Q50.6 121.4 47.7 120.1Z',c.silkDark)+
 p('M47.2 124.4Q50 126.7 49.9 130.8Q49.8 136.7 46.8 140.5L45.5 143.5L46.4 137.5Q48.9 131.4 47.4 127.8Z',cloth16.turn)+
 // Two small alternating clusters follow the oblique compressed fold.
 sp('M47 119H48V120H47ZM49 120H50V121H49ZM51 119H52V120H51ZM49 128H50V129H49ZM48 131H49V132H48Z',cloth16.edge)+
 sp('M48 120H49V121H48ZM50 120H51V121H50ZM48 129H49V130H48ZM49 131H50V132H49Z',cloth16.turn)+
 // The hanging cuff thickens where it crosses the wrist, then its outside
 // fold recedes. The return stays dark under the finger and chain.
 p('M89.9 128.1Q91.9 129.8 94.7 129.9L98.7 129.1L99.3 130.5Q96.2 132.6 92.9 131.7L91.3 130.8Z',cloth16.edge)+
 p('M92 131.2Q94.3 132.7 97.2 131.7L98.3 131.4Q96.6 133.5 93.6 133.2L92.3 132.6Z',cloth16.valley)+
 p('M99.4 133.6Q101.1 135 101.7 137.3L103.2 139.4L102.5 140.5Q100.4 138.3 100.2 136.5L99.3 135.2Z',cloth16.turn)+
 sp('M92 130H93V131H92ZM94 131H95V132H94ZM96 131H97V132H96ZM101 136H102V137H101Z',cloth16.valley)+
 sp('M93 131H94V132H93ZM95 131H96V132H95ZM100 135H101V136H100Z',cloth16.edge));
const sleeveContact17=g('r17-lining-returns-under-grips',
 p('M50.6 115.4Q53.7 114.9 55.4 112.8L57.5 110.8L58.6 111.3Q56.8 114.7 54.5 116.6Q52.1 118.1 50.2 117.4Z',cloth16.valley)+
 sp('M54 115H55V116H54ZM52 116H54V117H52Z',cloth16.edge)+
 p('M91.2 129.4Q93.2 130.6 95.7 130.2L96.4 130.9Q94.8 132.2 92.8 131.6L91.4 130.6Z',c.silkDark)+
 sp('M96 131H97V132H96ZM98 142H99V144H98Z',c.robeRoot));
const fanCuffTurn18=g('r18-loaded-fan-cuff',
 p('M45.9 114.6Q48.5 117 51.4 115.9L54 114.3L54.2 115.7Q51.6 118.4 48.9 118.2L46.4 117.2Z',c.silkDark)+
 p('M46.9 119Q49.4 120.7 51.4 120.2L53.2 119.3L52.4 121.1Q49.3 122.9 47.2 121.4Z',cloth16.turn)+
 p('M48.7 119.9L50.3 120.2L52 119.6L51.6 120.6L50.2 121.1L49.1 120.8Z',cloth16.edge)+
 p('M48.1 117.9Q51 118.2 53.1 116.5L54.6 114.9L55.3 115.8Q52.2 119.2 49 119.4Z',c.robeRoot)+
 sp('M52 117H53V118H52ZM50 118H51V119H50Z',cloth16.valley));
const deepCuffs20=g('r20-cuff-undersides',
 p('M49.2 118.5Q51.8 118.5 53.1 117L54.1 115.4L54.9 116.4Q52.8 120.1 49.7 120L48.5 119.4Z',cloth16.valley)+
 p('M92.3 131.5Q94.6 132.1 97.5 131.8L98.5 132.4Q96.9 133.8 94.7 133.6L93.2 133.1Z',c.robeRoot)+
 sp('M92 131H93V132H92ZM93 132H94V133H93Z',cloth16.turn));
const finishedTopBody=await materialPixels('r20-top-body',topBody13,waistCompression+fanSleeve13+contactShadows15+sleeveTurns16+sleeveContact17+fanCuffTurn18+deepCuffs20,[...Object.values(c),...Object.values(cloth16)]);

export const remake={
 id:'qwen',label:'云锦蓝扇 · 持扇提袋',
 references:[
  'ai-reference/qwen/standard.jpg','ai-reference/qwen/README.md','ai-reference/qwen/a-pose.png','ai-reference/qwen/A-POSE.md','ai-reference/qwen/body-standard.png',
  'ai-girls-atlas/assets/zipzippipe/qwen/normal-zipzippipe-pixiv-148186519-p12.jpg',
  'qq-show-classic/top/default.gif','qq-show-classic/bottom/default.gif','qq-show-classic/makeup/default.png','qq-show-classic/makeup/紫瞳.gif',
  'qq-show-classic/back-hair/default.gif','qq-show-classic/front-hair/default.gif',
  'qq-show-classic/outfit/白色公主裙黄色捧花套装.gif','qq-show-classic/outfit/蓝白学院风连衣裙.gif',
  'qq-show-classic/outfit/白色碎花吊带牛仔套装.gif','qq-show-classic/outfit/粉色背心蓝裙套装.gif',
  'qq-show-classic/outfit/高开衩朱砂红旗袍.gif','qq-show-classic/front-hair/棕橙长编发.gif',
  'qq-show-classic/front-hair/黑色齐刘海麻花辫.gif','qq-show-classic/front-hair/粉紫长直发.gif','qq-show-classic/front-hair/炫紫飘逸长发.gif','qq-show-classic/front-hair/亚麻紫中长发.gif',
  'ai-girls-atlas/characters/qwen/README.md','ai-girls-atlas/docs/10-variant-guide.md',
 ],
 analysis:{
  pose:'标准图近正面、头微偏，提袋侧肩头稍低。左肘低于持扇手，左手裹住胸前的浅色扇轴；右手顺腕垂在裙侧，指组承接双链。髋线与肩线反向倾斜，近膝从胯侧收向中线，后小腿从近膝后面折出，后跟抬起，前脚承重。',
  classic:'实看原default与20套穿衣体态，头缘/耳/下巴保留原default像素；腰胯股根、膝踝与掌跟为连续实体绘制。R9补default/R08/R10/R09同140×226可见关节坐标与遮挡区间：两骨段和与端到端弦分开，R10肩及R09肘腕不冒称真值，原有不利宽度值也保留供独立复核。',
  construction:'斜帽底压住三束刘海，侧卷、辫结和披袖之间分别有暗谷、倒面和窄布边。提袋侧露肩口接袖褶，翻口绕到低垂腕后，双链出口对准手掌。腰口压住两扇不等长的白裙褶，里层在后鞋处抬起。沿用原生道具陈列。',
 },
 landmarks:{head:[69.5,69],neck:[69.5,89],leftShoulder:[56.5,97],leftElbow:[48,117],leftWrist:[54,110],rightShoulder:[81.5,99],rightElbow:[91.5,116],rightWrist:[95.2,134.6],waist:[68.5,121],hip:[69.2,134],leftKnee:[68.5,165],rightKnee:[69.5,163],leftAnkle:[65.3,195.5],rightAnkle:[76.4,191.5],floor:214},
 body,
 calibrationParts:{head,torso,leftUpper,leftFore,rightUpper,rightFore,palmLeft,palmRight,jointPlanes,finishedArms,bareLegs,leftLeg:legParts.left,rightLeg:legParts.right},
 calibrationJoinedArmInput:joinedArmInput,
 calibrationGripOcclusion:{frontPath:gripFrontPath,meaning:'Unchanged returned fan-grip fingers render in front of the neutral leotard; all remaining arm pixels stay behind it. Complementary clips are the actual body draw order, not measurement masks.'},
 calibrationArmLightPlanes:{interior:armLightPlanes,leftGripRoot:gripRootPlanes,rightGripRoot:carryRootPlanes},
 calibrationSamples:[
  {part:'leftUpper',key:'leftUpper',center:[52.5,105.5],tangent:[-8,20],baseline:'upper'},
  {part:'leftFore',key:'leftFore',center:[52.5,113.4],tangent:[8.7,-9.5],baseline:'forearm'},
  {part:'rightUpper',key:'rightUpper',center:[86.3,107],tangent:[10,17],baseline:'upper'},
  {part:'rightFore',key:'rightFore',center:[93.2,124.5],tangent:[3.7,18.6],baseline:'forearm'},
 ],
 calibrationDrawings:{leftUpper:leftUpperDrawing,leftFore:leftForeDrawing,rightUpper:rightUpperDrawing,rightFore:rightForeDrawing},
 nativeLayers:{prop:await materialPixels('native-prop',nativeProp,'',Object.values(c),false)},
 layers:{back:'','hair-back':finishedHairBack,legs:await materialPixels('legs',legs),bottom:finishedBottom,'top-body':finishedTopBody,face,'hair-front':finishedHairFront,prop:await materialPixels('prop',prop,carriedBagLight,Object.values(c),false),'top-arms':await materialPixels('top-arms',topArms,'',[...Object.values(c),...Object.values(gloveLiningLight)],false),headwear:await materialPixels('headwear',headwear)},
};

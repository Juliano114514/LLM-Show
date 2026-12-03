// Gemini: default QQ Show pigment and body volumes, independently reposed.
// The skin underdrawing is retained separately from its clothing and hair.
import {fileURLToPath} from 'node:url';
import {sharp,toPixelSvg} from '../pixel-svg.mjs';
import {nativeSkin,skin as s,doc} from '../classic-remake-kit.mjs';
const p=(d,fill,stroke,width=.65)=>nativeSkin(`<path d="${d}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"`:''}/>`);
const l=(d,stroke,width=.6)=>p(d,'none',stroke,width);
const g=(id,markup)=>`<g id="gemini-${id}">${markup}</g>`;
const c={ink:'#403654',deep:'#38364f',navy:'#484564',fold:'#5f547e',purple:'#8970bb',violet:'#a98bd7',pale:'#d8c5ed',white:'#fbf5ff',ivory:'#ece3f3',shadow:'#b6a8c6',gold:'#c8ae78',goldLight:'#f6e2aa',goldDark:'#8e7954'};
const h={ink:'#403257',deep:'#59477e',shade:'#7962ae',mid:'#8c7ad0',blue:'#8d98e6',light:'#bbb7fa',pink:'#cc9fe8',shine:'#eee7ff'};
const inside=svg=>svg.replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,'');
// R8: clothing/hair are native pigment planes, with deliberate short marks.
// The calibrated skin/face/limbs bypass this material-only conversion.
async function classicMaterial(markup){
 const {data,info}=await sharp(Buffer.from(doc(markup))).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const palette=[...new Set([...markup.matchAll(/(?:fill|stroke)="(#[0-9a-f]{6})"/gi)].map(m=>m[1].toLowerCase()))].map(hex=>[1,3,5].map(n=>parseInt(hex.slice(n,n+2),16)));
 for(let i=0;i<data.length;i+=4){
  data[i+3]=data[i+3]>128?255:0;if(!data[i+3]||!palette.length)continue;
  const chosen=palette.reduce((best,color)=>{const distance=color.reduce((sum,v,k)=>sum+(v-data[i+k])**2,0);return !best||distance<best.distance?{color,distance}:best;},null).color;
  for(let k=0;k<3;k++)data[i+k]=chosen[k];
 }
 return inside(await toPixelSvg(await sharp(data,{raw:info}).png().toBuffer(),{title:'Gemini R8 · finite authored material pigments at native scale'}));
}
const skinEdgeEvidence=[];
async function nativeSkinEdge(markup,maxY=226,coverageRectangle=null,coverageContour=null){
 const {data,info}=await sharp(Buffer.from(doc(markup))).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const output=Buffer.from(data),occupied=(x,y)=>x>=0&&x<140&&y>=0&&y<226&&data[(y*140+x)*4+3]>128;
 let pigmentedBoundaryPixels=0;
 for(let y=0;y<maxY;y++)for(let x=0;x<140;x++){
  if(!occupied(x,y))continue;
  if(occupied(x-1,y)&&occupied(x+1,y)&&occupied(x,y-1)&&occupied(x,y+1))continue;
  const n=(y*140+x)*4;output[n]=223;output[n+1]=144;output[n+2]=69;pigmentedBoundaryPixels++;
 }
 const localCoverage=[];
 if(coverageRectangle){
  // R7 short calf transition: use actual SVG curve area coverage at native
  // resolution, rather than forcing its two subpixel flanks to whole pixels.
  // Only boundary alpha in the declared rectangle is transferred. Native warm
  // edge pigment and the rest of the original pixel drawing stay unchanged.
  if(!coverageContour)throw Error('Local boundary coverage needs its actual outer contour');
  const coverage=await sharp(Buffer.from(doc(`<path d="${coverageContour}" fill="${s.ink}" shape-rendering="geometricPrecision"/>`))).ensureAlpha().raw().toBuffer();
  const [x0,y0,x1,y1]=coverageRectangle;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const n=(y*140+x)*4,a=coverage[n+3];if(a===255&&data[n+3]===255)continue;
   if(a!==output[n+3])localCoverage.push({position:[x,y],oldRGBA:Array.from(output.subarray(n,n+4)),nativeSvgCoverageAlpha:a});
   output[n+3]=a;if(a){output[n]=223;output[n+1]=144;output[n+2]=69;}
  }
 }
 skinEdgeEvidence.push({component:/id="([^"]+)"/.exec(markup)?.[1],pigmentedBoundaryPixels,alphaBytesChanged:localCoverage.length,method:'Pigment existing occupied boundary pixels; optional declared R7 native-SVG outer-contour area coverage only, rendered once without clothing/plane overlays.',coverageRectangle,coverageContour,localCoverage});
 return inside(await toPixelSvg(await sharp(output,{raw:info}).png().toBuffer()));
}

// Transfer only the small-scale strand lighting of a real classic hairstyle.
// The separately authored silhouette and locks remain Gemini's, with blue,
// violet and pink areas phased by strand rather than a blurred image gradient.
const strandReference=await sharp(fileURLToPath(new URL('../../../../qq-show-classic/front-hair/炫紫飘逸长发.gif',import.meta.url))).ensureAlpha().raw().toBuffer();
const strandRows=[];const strandLight=[];
for(let y=0;y<226;y++){
 const xs=[];for(let x=0;x<140;x++){const n=(y*140+x)*4;if(strandReference[n+3]>128){xs.push(x);strandLight.push(strandReference[n]*.28+strandReference[n+1]*.55+strandReference[n+2]*.17);}}
 strandRows.push(xs);
}
strandLight.sort((a,b)=>a-b);
const textureLow=strandLight[Math.floor(strandLight.length*.08)],textureHigh=strandLight[Math.floor(strandLight.length*.94)];
const mix=(a,b,t)=>a.map((v,i)=>v*(1-t)+b[i]*t);
async function classicHairSurface(markup,mode,pigmentMarkup=null){
 const {data,info}=await sharp(Buffer.from(doc(markup))).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 if(mode==='back'){
  const gaps=p('M45.9 112C51 121.4 46.3 132.6 38.6 141.1C32.7 147.2 30.9 153.8 31.7 159.6C28.7 154.6 31.4 146.9 36.7 140.1Q46.8 130 44.5 119Z','#ffffff')+
   p('M96.9 106.9C103.3 114.1 99 120.2 98.6 125.8C101.2 131.8 109.6 136.9 107.7 144.6Q107.2 148.7 103.9 152.2L103.6 155.7Q101.7 150.8 105.2 146Q109.2 139.8 100.3 133.6Q92.4 128.7 96.6 120.3Q101.2 115.6 96.9 106.9Z','#ffffff');
  const mask=await sharp(Buffer.from(doc(gaps))).ensureAlpha().raw().toBuffer();
  for(let i=3;i<data.length;i+=4)if(mask[i]>128)data[i]=0;
 }
 if(pigmentMarkup){
  const pigment=await sharp(Buffer.from(doc(pigmentMarkup))).ensureAlpha().raw().toBuffer();
  // Paint only inside the already-authored silhouette and its existing gaps.
  // No rank-remapping of these deliberate hairline and short-glint marks.
  for(let i=0;i<data.length;i+=4)if(data[i+3]>128&&pigment[i+3]>128)for(let k=0;k<3;k++)data[i+k]=pigment[i+k];
 }
 const out=Buffer.from(data),opaque=(x,y)=>x>=0&&x<140&&y>=0&&y<226&&data[(y*140+x)*4+3]>128;
 const blue=[[49,48,91],[117,132,205],[206,219,255]],violet=[[66,44,102],[160,112,211],[231,207,255]],pink=[[85,48,112],[204,132,221],[255,216,250]];
 for(let y=0;y<226;y++){
  const xs=[];for(let x=0;x<140;x++)if(opaque(x,y))xs.push(x);
  if(!xs.length)continue;
  let sy=Math.round(mode==='front'?Math.min(109,45+(y-44)*.78):y<78?y:76+(y-78)*.32);
  sy=Math.max(40,Math.min(112,sy));while(!strandRows[sy].length&&sy>40)sy--;
  const sourceXs=strandRows[sy];if(!sourceXs.length)continue;
  for(const[rank,x]of xs.entries()){
   const n=(y*140+x)*4,sx=sourceXs[Math.round(rank/Math.max(1,xs.length-1)*(sourceXs.length-1))],q=(sy*140+sx)*4;
   const sourceLight=strandReference[q]*.28+strandReference[q+1]*.55+strandReference[q+2]*.17;
   const texture=Math.max(0,Math.min(1,(sourceLight-textureLow)/(textureHigh-textureLow)));
   const geometric=Math.max(0,Math.min(1,((data[n]*.28+data[n+1]*.55+data[n+2]*.17)-61)/150));
   let tone=Math.round(Math.max(.04,Math.min(.97,texture*.16+geometric*.84))*6)/6;
   if(!opaque(x-1,y)||!opaque(x+1,y)||!opaque(x,y-1)||!opaque(x,y+1))tone=.03;
   const phase=(x<70?-7:8)+5*Math.sin((x-31)*.19),height=y+phase;
   const first=Math.round(Math.max(0,Math.min(1,(height-72)/43))*4)/4,second=Math.round(Math.max(0,Math.min(1,(height-127)/48))*4)/4;
   const palettes=blue.map((color,i)=>mix(mix(color,violet[i],first),pink[i],second));
   const rgb=tone<.56?mix(palettes[0],palettes[1],tone/.56):mix(palettes[1],palettes[2],(tone-.56)/.44);
   for(let k=0;k<3;k++)out[n+k]=Math.round(rgb[k]);
   // An occupied native boundary receives pigment, not an outward extra stroke.
   out[n+3]=data[n+3]>128?255:0;
  }
 }
 const pigmentPalette=['#3d3157','#514274','#66538f','#7966ad','#8c97d2','#9684ca','#a4afdF','#b7c6f2','#bda5e8','#a77bc8','#b68bd7','#b76fd1','#ca91df','#d2a8e6','#e5bced','#eee4fb'].map(hex=>[1,3,5].map(n=>parseInt(hex.slice(n,n+2),16)));
 for(let i=0;i<out.length;i+=4)if(out[i+3]){
  const chosen=pigmentPalette.reduce((best,color)=>{const distance=color.reduce((sum,v,k)=>sum+(v-out[i+k])**2,0);return !best||distance<best.distance?{color,distance}:best;},null).color;
  for(let k=0;k<3;k++)out[i+k]=chosen[k];
 }
 return inside(await toPixelSvg(await sharp(out,{raw:info}).png().toBuffer()));
}

// Keep the native face perimeter, ears and eye positions as the base.
const sourceFace=await sharp(fileURLToPath(new URL('../../../../qq-show-classic/makeup/default.png',import.meta.url))).ensureAlpha().raw().toBuffer({resolveWithObject:true});
const faceBytes=Buffer.from(sourceFace.data),at=(x,y)=>(y*140+x)*4;
for(let y=65;y<=68;y++)for(let x=56;x<=83;x++){
  const n=at(x,y),r=faceBytes[n],gg=faceBytes[n+1],b=faceBytes[n+2];
  if(r<205&&r>gg*1.2&&gg>b*1.8){const above=at(x,64);for(let k=0;k<3;k++)faceBytes[n+k]=sourceFace.data[above+k];}
}
for(const[xx,colors]of [[60,['#663452','#b7468b','#df7eb9']],[77,['#725529','#bd913c','#e5c579']]]){
  for(let y=71;y<=74;y++)for(let x=xx;x<=xx+2;x++){
    const n=at(x,y),r=faceBytes[n],gg=faceBytes[n+1],b=faceBytes[n+2];
    if(Math.max(r,gg,b)<170&&Math.max(r,gg,b)>20){const t=(r+gg+b)/3,hex=colors[t<30?0:t<65?1:2];for(let k=0;k<3;k++)faceBytes[n+k]=parseInt(hex.slice(1+k*2,3+k*2),16);}
  }
}
// Remove only the 15 actual pink-lip / white-mouth pixels. The neighboring
// skin and the complete native chin row stay untouched. Interpolate vertically
// between inner skin planes; the outer jaw pigment is never a fill donor.
const nativeLipMask=[[80,66,72],[81,67,71],[82,68,70]];
const faceRepairEvidence={method:'Explicit native lip/white-mouth mask only; vertical interpolation of same-column inner skin at y78 and y83. No rectangle fill and no outer-jaw donor.',donorRows:[78,83],nativeLipMask,pixels:[],preservedChinRow:83,alphaBytesChanged:0};
for(const[y,x0,x1]of nativeLipMask)for(let x=x0;x<=x1;x++){
  const n=at(x,y),before=Array.from(sourceFace.data.subarray(n,n+4));
  const t=(y-78)/5,above=at(x,78),below=at(x,83);
  for(let k=0;k<3;k++)faceBytes[n+k]=Math.round(sourceFace.data[above+k]*(1-t)+sourceFace.data[below+k]*t);
  faceRepairEvidence.pixels.push({position:[x,y],originalRGBA:before,repairedRGBA:Array.from(faceBytes.subarray(n,n+4)),donors:[[x,78],[x,83]]});
}
// Small changes in lid, iris and cheek pigment suggest the turn in the portrait.
const expressionPigments=[
 ['513047',[[60,69],[61,69],[59,70],[60,70]]],
 ['663f4e',[[62,69],[62,70]]],
 ['634137',[[76,69],[77,69],[77,70],[78,70]]],
 ['7b4e45',[[78,69],[79,70]]],
 ['fff1f7',[[61,71]]],
 ['fff4de',[[76,71]]],
 ['ce75a6',[[60,72],[61,73]]],
 ['d7ae62',[[77,72]]],
 ['99743e',[[78,74]]],
 ['f1c8b1',[[59,76],[60,76],[59,77]]],
 ['f1c6b4',[[77,76],[78,76],[79,76],[78,77]]],
 ['e6a370',[[81,76],[81,77],[80,78],[80,79],[79,80],[78,81]]],
];
for(const[hex,pixels]of expressionPigments){
 const pigment=Buffer.from(hex,'hex');
 for(const[x,y]of pixels)pigment.copy(faceBytes,at(x,y));
}
const faceBase=inside(await toPixelSvg(await sharp(faceBytes,{raw:sourceFace.info}).png().toBuffer()));
const face=g('default-derived-face',faceBase+
 `<path d="M58 65.7Q60.9 64.1 64.8 65.6M74.7 65.2Q78.5 63.6 81.5 64.9" fill="none" stroke="#8b7090" stroke-width=".55" stroke-linecap="round"/>`+
 `<path d="M68.3 80.2Q69.5 81.1 71 79.8" fill="none" stroke="#b47a78" stroke-width=".65" stroke-linecap="round"/>`);

const torsoDrawing=g('body-torso',
 p('M65.9 84.4Q69.6 86.7 73.8 84.5L74.1 89.7C76.8 91.4 81.4 91.6 84.2 94.5Q86.6 97.2 83.6 102.7C80.2 108.4 78.5 114.3 77.9 120.3Q77.5 126.7 80.7 131.9C83.2 136.1 85 141.3 82.5 145.5Q78.4 149.2 71.4 149.4Q62.5 149.9 58.4 145.6C55.7 142.5 56.1 137.5 58.5 132.4Q61.5 125 60.8 119.6C60.1 114.5 57.6 109.4 55.4 104.2C53.6 99.4 54.4 96 58 93.9L65.5 90.5Z',s.mid)+
 p('M66.3 85.6Q69.7 88 73.7 85.5L73.8 88.9Q70.4 91.5 65.9 88.6Z',s.shade)+
 p('M67 89.7Q69.9 91 72.7 89.7L73.9 92.5L79.6 94.6Q82.5 96.5 80.5 100Q78.1 103 76.4 107.3Q71.4 110.7 65.9 108.5L61 104.5Q58.5 101.5 59.4 98Q60.6 95.5 67 92.2Z',s.light)+
 p('M58.3 104.6Q62.3 109.2 63.3 115.6Q64.8 121.4 62.4 127.4Q60.5 131.9 60.6 135.2Q61 139.6 63.7 142.5L61.7 145Q58.7 143.1 58 140.1Q57.9 136.8 60.1 131Q62.1 125.5 62 121.1Q61.4 114.6 58.5 110.1Z',s.shade)+
 p('M81.3 104.9Q77.3 115.1 77.2 121.7Q76.8 127.2 80.6 133.5Q83.9 139.8 81.9 143.8L78.6 146.8Q80.5 142 78.5 138Q74.6 130.7 74.7 123.5Q75.4 115.9 81.3 104.9Z',s.shade)+
 p('M65.5 109.5Q70.1 112.5 75.9 109.5L74.6 115.4Q74.2 120.8 75 125.2Q75.7 128.4 77 130.5Q73.4 132.6 68.5 132.8L62.7 131Q65.5 123.8 65.6 120Q65.8 114.6 65.5 109.5Z',s.light)+
 p('M61.2 135.5Q64.8 136.2 67 138.5L65.3 143.9Q62.4 146.3 60.4 144.6Q58.8 141.2 61.2 135.5Z',s.light)+
 p('M72 138.4Q76.1 136.1 78.3 135.6Q81.2 140.2 78 144.4Q76 147 73.1 147L74 142.8Z',s.light)+
 l('M62.8 95.8Q65.4 96.6 68.3 95.4M71.8 95.2Q74.3 95.9 76.5 95M69.4 125L69.2 126.3',s.shade,.55));
const torso=await nativeSkinEdge(torsoDrawing,142);

// The shoulder, bent elbow, and lower wrist are explicit contour anchors.
// Isolated limb masks and the combined body use the same authored geometry.
const skinPiece=(id,contour)=>g(id,p(contour,s.mid,s.ink,.6));
const upperArmDrawings={
 left:skinPiece('left-upper-drawing','M59.2 94.4C56.3 93.1 53.5 95 51.8 98.2C49.8 101.4 49.1 105.2 46.6 108.4Q44.8 110.8 45.7 113.4Q46.7 115.4 49.3 113.8Q51 112.7 52.7 109.9C55 106 57.3 104.3 59.3 100.7Q61.2 97.4 59.2 94.4Z'),
 right:skinPiece('right-upper-drawing','M80.7 94.2C84.2 92.9 87.5 95.2 89.4 98.7C91.5 102.6 92 107 94.4 109.5Q97 111.8 97.1 114.7Q96.8 118.3 93.5 118.3C89.3 117.8 87.5 112.8 84.8 109.5Q81.6 105.9 80.1 102.8Q77.6 97.2 80.7 94.2Z'),
};
const forearmDrawings={
 left:skinPiece('left-fore-drawing','M46 110.7Q46.5 108.6 47.7 106.3C49.2 103.1 49.8 100.3 51.9 97.6L54 93.8Q55.1 92 56.8 92.1Q59 93.1 58.3 95.4C57.2 98.6 56.9 101.9 55.3 105C53.7 108.7 52.2 112.2 49.1 113.8Q46.5 114.8 46 110.7Z'),
 right:skinPiece('right-fore-drawing','M90.8 113.2Q92.4 110.9 95.5 110.7C98.5 110.2 100.9 107.9 103.7 106.8Q105.2 106.2 106.2 104.8Q108.8 104.3 110 106.3L109.5 109.3Q108.6 111 105.7 112.2C102.6 113.8 99.3 117.9 95.2 118.8Q91.4 119.4 90.5 116Z'),
};
const handDrawings={
 left:g('r5-cheek-hand',
  p('M53.2 95.1Q53.1 92.7 54.7 90.4Q55.7 89.1 57.5 88L60.7 82.9Q61.1 82.1 61.9 82.5Q62.6 82.9 62.1 83.9L59.9 88.2Q60.7 88.8 61.8 88.9Q62.6 89.1 62.4 89.9L60.6 90.9Q61.4 91.5 61.1 92.1Q60.6 92.6 59.5 92.5Q59 94.3 57.9 95.2Q57 96.3 56.3 98.2Q55.3 99.2 53.9 97.8Q53.2 96.9 53.2 95.1Z',s.mid,s.ink,.6)),
 right:g('outward-hand',
  p('M103.6 108.1Q104.8 106.1 107.4 104.8Q109.4 103.8 109.9 102L110.7 100.3Q111.3 99.4 112 99.8Q112.6 100.2 112.1 101.2L111.5 103Q111.1 103.8 112 103.7L116.4 102.6Q117.3 102.4 117.8 102.9Q118 103.5 117.4 103.8L114.5 105Q114 105.3 114.4 105.8Q114.7 106.5 113.8 107L112.6 107.3Q112.2 108.6 111 109.5Q109.6 111.2 107.5 111.7Q105.9 111.9 104.6 111.2Q103.5 110.3 103.6 108.1Z',s.mid,s.ink,.6)),
};
// Arm contours share compact shoulder, elbow and palm pigment planes.
const vp=(d,fill)=>'<path d="'+d+'" fill="'+fill+'" shape-rendering="crispEdges"/>';
const armVolumePaint={
 left:
 vp('M0 0H140V226H0Z','#fbd6b4')+
 vp('M53.7 97.9Q55.9 94.8 58.2 95.6Q59.8 96.4 58.7 99.3L57.4 101.9Q55.8 103.8 54.1 106.5L53.6 104.8Q54.7 101.7 56.5 99.1L56.3 97.9Z','#fee8cf')+
 vp('M58.1 89.8Q60 89 61.5 89.7L60.3 90.9L59 91.1L59.5 92.7Q58.6 95 57.8 96.2C56.6 100 56 103 54.4 106.2Q52.7 111.2 49.9 113.3Q47.8 114.6 47 112.8L47.3 111.7Q48.9 112.2 50.3 110.3Q52.4 107.2 53.7 102.7Q54.8 99.1 56.1 96.3L57.6 93.5L57.8 91.1Z','#efab70')+
 vp('M54.5 93.1Q55.4 90.3 57.2 90Q58 91.6 56.9 93.5L55.7 95.1C54.8 98.4 54.1 101.3 52.4 104.6Q50.7 108.6 48.7 110.9L47.3 111.4Q47.5 109.7 48.8 107.6C50.1 105.3 50.9 102.5 52.3 99.9L54.1 95.1Z','#fee8cf')+
 vp('M51.1 103.3L52.8 100.1L54 98.5L54.2 99.6Q53.2 102.7 51.5 105.2L50.4 106.2L50.6 104.8Z','#f6c6a0')+
 vp('M53 103.4L53.6 103.8Q52.8 107 51.1 109.4Q50.1 111 48.9 111.7L48.1 111.4Q49.7 109.6 50.3 107.8Q51.4 105.2 53 103.4Z','#e9ae82')+
 vp('M49 109h1v1h-1ZM50 108h1v1h-1ZM51 106h1v1h-1Z','#f5c29c')+
 vp('M57 90.1L58.5 89.3L59.6 89.7L58.9 90.7L58.2 92.5L57.5 93.3L57.6 91.6Z','#f2bf95')+
 vp('M57.9 87.7L60.9 83.2L61.3 83.4L59.3 87.7L58.5 88.4Z','#fee8cf')+
 vp('M54.1 94.1L55.4 93.7L56.1 94.4L55.7 96.4L55 97.3L54.1 96.3Z','#ffe8ce'),
 right:
 vp('M0 0H140V226H0Z','#fbd6b4')+
 vp('M81 95.8Q83 94.3 85.6 96Q87.3 97.5 88.3 100.6Q89.1 103.7 90.6 106.6L91.6 109.9Q89.3 108.7 88 106.4L86.3 102.4Q84.5 98 81 96.8Z','#fee8cf')+
 vp('M83.7 102.2Q86.9 105.5 89 110.3Q91 114.7 94.6 115.4C98.3 116 101.3 112 104.3 110.7Q105.7 109.4 107.1 109.7L106.8 110.8C102.4 113.1 99.9 117.4 95.4 118.1Q91.4 118.8 89.5 114.8Q86.5 109.7 83.7 106.4Z','#efab70')+
 vp('M93.7 112.7Q96.4 111.8 98.6 110.3Q102.1 107.7 105.4 106.5L106 107.8Q103.6 109 100.5 111.5Q97 114.5 94.4 113.8Z','#fee8cf')+
 vp('M105.2 107.6Q106.8 105.3 109.3 104.5L110.6 104.9L110.3 105.9Q109 106.5 108.7 107.7L107 108.8L105.7 108.6Z','#f7caa7')+
 vp('M104.2 109.4Q106.8 110 108.3 108.8Q109.4 108.2 109.8 106.8L110.9 106.2L111.7 107.1Q110.8 109.1 109.4 110L107.4 110.5Q105.3 111 104.4 110Z','#eaa56d')+
 vp('M106.1 108.4Q106.9 106.7 108.6 105.9L109.6 105.6L110.3 106.3L109.4 107.5Q108.4 108.9 107.1 109.1L106.1 108.8Z','#f7c499')+
 vp('M103.9 107.8Q105 107 106.5 107.2L107.3 107.8Q106.8 108.6 106 108.8L104.8 109.3L104.1 108.8Z','#f6c6a0')+
 vp('M103.4 109.4L104.7 109L105.6 109.5Q107 109.9 108.5 109.2L110 108.1L110.7 108.4Q109.3 110.6 107.2 111.1L105.4 111L104 110.4Z','#d99e81')+
 vp('M104.4 109L105.3 108.5L106.5 108.8L107.2 108.6L108.5 107.8L108.8 108.6L107.8 109.5L106.6 109.8L105.4 109.5L104.5 109.6Z','#f0bb95')+
 vp('M105 107h1v-1h2v1h-1v1h-2Z','#ffe6ca')+
 vp('M94 114h1v1h-1ZM96 114h1v1h-1ZM100 111h1v1h-1ZM108 109h1v1h-1Z','#f2b990')+
 vp('M95 114h1v1h-1ZM99 112h1v1h-1ZM105 109h1v1h-1Z','#e5ab87')+
 vp('M110.1 103.3L110.9 101.3L111.6 100.3L111.8 100.9L111.1 102.6ZM111.1 104.7L113.1 104.1L116.8 103.3L117.4 103.5L115 104.4L112.9 105.2L111.4 105.7Z','#fee8cf')+
 vp('M111.3 107L112 106L113.5 105.5L113.7 106.1L112.6 106.8L112 107.4Z','#efab70')
};

const armUnionEvidence=[];
async function continuousArm(side){
 const pieces={upper:upperArmDrawings[side],forearm:forearmDrawings[side],hand:handDrawings[side]},all=Object.values(pieces).join('');
 const rgba=await sharp(Buffer.from(doc(all))).ensureAlpha().raw().toBuffer();
 const withoutCaps=all.replace(/ stroke="#df9045"[^>]*?(?=\/>)/g,'');
 const tones=await sharp(Buffer.from(doc(withoutCaps))).ensureAlpha().raw().toBuffer();
 const painted=await sharp(Buffer.from(doc(armVolumePaint[side]))).ensureAlpha().raw().toBuffer();
 const output=Buffer.from(rgba),occupied=(x,y)=>x>=0&&x<140&&y>=0&&y<226&&rgba[(y*140+x)*4+3]>128;
 let internalCapsReplaced=0;
 for(let y=0;y<226;y++)for(let x=0;x<140;x++){
  const n=(y*140+x)*4;if(!occupied(x,y))continue;
  const edge=!occupied(x-1,y)||!occupied(x+1,y)||!occupied(x,y-1)||!occupied(x,y+1);
  const color=edge?[223,144,69]:painted[n+3]>128?[painted[n],painted[n+1],painted[n+2]]:tones[n+3]>128?[tones[n],tones[n+1],tones[n+2]]:[251,218,187];
  if(!edge&&rgba[n]===223&&rgba[n+1]===144&&rgba[n+2]===69)internalCapsReplaced++;
  for(let k=0;k<3;k++)output[n+k]=color[k];
 }
 const creasePixels=side==='left'?[[59,91]]:[[111,107]];
 for(const[x,y]of creasePixels){const n=(y*140+x)*4;if(occupied(x,y)){output[n]=223;output[n+1]=144;output[n+2]=69;}}
 const svg=inside(await toPixelSvg(await sharp(output,{raw:{width:140,height:226,channels:4}}).png().toBuffer()));
 const isolated={};
 for(const[name,markup]of Object.entries(pieces)){
  const mask=await sharp(Buffer.from(doc(markup))).ensureAlpha().raw().toBuffer(),pixels=Buffer.from(output);
  for(let n=0;n<pixels.length;n+=4)pixels[n+3]=Math.min(pixels[n+3],mask[n+3]);
  isolated[name]=inside(await toPixelSvg(await sharp(pixels,{raw:{width:140,height:226,channels:4}}).png().toBuffer()));
 }
 armUnionEvidence.push({side,internalCapsReplaced,creasePixels,method:'Redrawn shoulder, forearm and palm masks share a pigment field. Warm internal elbow and palm turns remain after cleaning overlaps.'});
 return {full:svg,...isolated};
}
const leftArm=await continuousArm('left'),rightArm=await continuousArm('right');
const leftUpper=leftArm.upper,leftForearm=leftArm.forearm,leftHand=leftArm.hand;
const rightUpper=rightArm.upper,rightForearm=rightArm.forearm,rightHand=rightArm.hand;

// The support foot uses the default front contact. The suspended foot turns
// outward from the skewed ankle seen in the crossed-leg mannequin.
const sourceLower=await sharp(fileURLToPath(new URL('../../../../qq-show-classic/bottom/default.gif',import.meta.url))).ensureAlpha().raw().toBuffer();
const calfProfiles={left:[[0,10],[.2,11.3],[.35,9.7],[.5,8.3],[.65,8.1],[.8,7.005],[1,6.8]],right:[[0,9.2],[.2,9.9],[.35,10.75],[.5,10.1],[.65,9],[.8,7.9],[1,6.8]]};
const calfControls={left:[[62.5,166],[62.5,177],[60.4,185],[59,196.5]],right:[[69.6,168],[73.5,174.9],[81.7,181.8],[85.5,189.7]]};
// R9 support calf no longer overshoots left of its ankle before returning.
// The source-width envelope supplies muscle volume around the new smooth axis.
// R6/R7 probe-local corrections are retired below, with old drafts preserved.
// Compact C1 bumps leave the knee/ankle axes and the original foot graft fixed.
// R9 removes probe-local micro-bumps; source muscle-belly profiles remain.
// This is a new candidate, not an independent clearance of previous findings.
const calfLocalAdjustments={left:[],right:[]};
function localCalfWidth(side,sValue){
 return calfLocalAdjustments[side].reduce((sum,{from,peak,peakTo=peak,to,totalWidth})=>{
  if(sValue<=from||sValue>=to)return sum;
  const phase=sValue<peak?(sValue-from)/(peak-from):sValue>peakTo?(to-sValue)/(to-peakTo):1;
  return sum+totalWidth*phase*phase*(3-2*phase);
 },0);
}
const bezier=(points,t)=>{
 const u=1-t;return [0,1].map(k=>u*u*u*points[0][k]+3*u*u*t*points[1][k]+3*u*t*t*points[2][k]+t*t*t*points[3][k]);
};
const bezierTangent=(points,t)=>{
 const u=1-t;return [0,1].map(k=>3*u*u*(points[1][k]-points[0][k])+6*u*t*(points[2][k]-points[1][k])+3*t*t*(points[3][k]-points[2][k]));
};
const coord=point=>point.map(v=>Number(v.toFixed(4))).join(' ');
function continuousCurve(points){
 let d='';for(let i=0;i<points.length-1;i++){
  const a=points[Math.max(0,i-1)],b=points[i],cc=points[i+1],dd=points[Math.min(points.length-1,i+2)];
  d+=`C${coord(b.map((v,k)=>v+(cc[k]-a[k])/6))} ${coord(cc.map((v,k)=>v-(dd[k]-b[k])/6))} ${coord(cc)}`;
 }return d;
}
function widthAt(profile,sValue){
 let i=0;while(i<profile.length-2&&sValue>profile[i+1][0])i++;
 const [a,b]=[profile[i],profile[i+1]],t=(sValue-a[0])/(b[0]-a[0]),ease=t*t*(3-2*t);
 return a[1]*(1-ease)+b[1]*ease;
}
function makeCalf(side){
 const controls=calfControls[side],arc=[{t:0,length:0}],profile=calfProfiles[side];let length=0,previous=controls[0];
 for(let n=1;n<=500;n++){const t=n/500,point=bezier(controls,t);length+=Math.hypot(point[0]-previous[0],point[1]-previous[1]);arc.push({t,length});previous=point;}
 const sample=(sValue,adjust=true)=>{
  const target=sValue*length,j=Math.min(500,Math.max(1,arc.findIndex(v=>v.length>=target))),lo=arc[j-1],hi=arc[j],t=lo.t+(hi.t-lo.t)*(target-lo.length)/(hi.length-lo.length);
  const center=bezier(controls,t),axis=bezierTangent(controls,t),norm=Math.hypot(...axis),normal=[-axis[1]/norm,axis[0]/norm],width=widthAt(profile,sValue)+(adjust?localCalfWidth(side,sValue):0);
  return {s:sValue,t,center,axis,normal,width,offset:amount=>center.map((v,k)=>v+normal[k]*width*.5*amount)};
 };
 const samples=Array.from({length:21},(_,i)=>sample(i/20,false));
 const left=samples.map(v=>v.offset(1)),right=samples.map(v=>v.offset(-1));
 // Preserve every original cubic outside the three compact supports. Within
 // them, split that same cubic and add a C1 Hermite normal displacement. This
 // prevents a changed Catmull neighbour from pulling a protected calf/ankle.
 const split=(P,t)=>{
  const lerp=(a,b)=>a.map((v,k)=>v*(1-t)+b[k]*t),a=lerp(P[0],P[1]),b=lerp(P[1],P[2]),c=lerp(P[2],P[3]),d=lerp(a,b),e=lerp(b,c),f=lerp(d,e);
  return [[P[0],a,d,f],[f,e,c,P[3]]];
 };
 const portion=(P,a,b)=>{const q=b<1?split(P,b)[0]:P;return a>0?split(q,a/b)[1]:q;};
 const displaced=(sValue,sign)=>sample(sValue,false).normal.map(v=>v*localCalfWidth(side,sValue)*sign*.5);
 const derivative=(sValue,sign)=>{const d=.00001,a=displaced(sValue-d,sign),b=displaced(sValue+d,sign);return b.map((v,k)=>(v-a[k])/(2*d));};
 const curve=(sign,reverse=false)=>{
  const points=sign>0?left:right,segments=[];
  for(let i=0;i<20;i++){
   const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(20,i+2)],P=[b,b.map((v,k)=>v+(c[k]-a[k])/6),c.map((v,k)=>v-(d[k]-b[k])/6),c],lo=i/20,hi=(i+1)/20;
   if(!calfLocalAdjustments[side].some(v=>v.from<hi&&v.to>lo)){segments.push(P);continue;}
   const cuts=[lo,hi,...calfLocalAdjustments[side].flatMap(v=>[v.from,v.peak,v.peakTo??v.peak,v.to]),...Array.from({length:101},(_,n)=>n/100)].filter(v=>v>=lo&&v<=hi).sort((a,b)=>a-b);
   const positions=[...new Set(cuts)];
   for(let n=0;n<positions.length-1;n++){
    const s0=positions[n],s1=positions[n+1],q=portion(P,(s0-lo)/.05,(s1-lo)/.05),f0=displaced(s0,sign),f1=displaced(s1,sign),v0=derivative(s0,sign),v1=derivative(s1,sign),ds=(s1-s0)/3;
    segments.push([q[0].map((v,k)=>v+f0[k]),q[1].map((v,k)=>v+f0[k]+v0[k]*ds),q[2].map((v,k)=>v+f1[k]-v1[k]*ds),q[3].map((v,k)=>v+f1[k])]);
   }
  }
  return(reverse?segments.reverse().map(P=>[...P].reverse()):segments).map(P=>`C${coord(P[1])} ${coord(P[2])} ${coord(P[3])}`).join('');
 };
 return {side,controls,length,profile,sample,left,right,curve};
}
const calves={left:makeCalf('left'),right:makeCalf('right')};
function calfBand(calf,from,to,outer,inner){
 const points=Array.from({length:17},(_,i)=>calf.sample(from+(to-from)*i/16));
 const a=points.map(v=>v.offset(typeof outer==='function'?outer(v.s):outer)),b=points.map(v=>v.offset(typeof inner==='function'?inner(v.s):inner)).reverse();
 return `M${coord(a[0])}${continuousCurve(a)}L${coord(b[0])}${continuousCurve(b)}Z`;
}
const legContours={
 left:`M58 141C56.9 148.1 56.8 155 57.6 161.5Q57.9 164.6 ${coord(calves.left.left[0])}${calves.left.curve(1)}C55.5 202 54.9 205 55.2 208Q55.4 210.3 57.5 211.8Q60.2 213.1 64.5 211.9Q66.1 211.4 64.6 209.6C62.4 206.9 61.9 203.9 ${coord(calves.left.right.at(-1))}${calves.left.curve(-1,true)}C67.7 155.6 68.6 147.5 68 141Z`,
 right:`M70.9 141C70.7 149.4 68.5 157.1 65.8 162.8Q64.2 166.3 ${coord(calves.right.left[0])}${calves.right.curve(1)}Q83.7 194.4 84.9 198.2Q85.4 200.7 87.1 202.6Q88.9 204.6 91.3 203.6Q93.1 202.7 92.6 200.8Q91.9 198.1 90.4 195.7Q88.6 192.4 ${coord(calves.right.right.at(-1))}${calves.right.curve(-1,true)}Q74.5 165.9 75.4 164.2C78.4 159 82.8 148.3 81.7 141Z`,
};
const nativeFootTransfers=[
 {side:'left',sourceSide:'left',sourceRect:[48,196,14,16],translation:[6,0],sourceAnkle:[53,196.5],targetAnkle:[59,196.5]},
];
async function graftNativeFoot(markup,side){
 const transfer=nativeFootTransfers.find(v=>v.side===side),[sx,sy,width,height]=transfer.sourceRect,[dx,dy]=transfer.translation;
 const pixels=await sharp(Buffer.from(doc(markup))).ensureAlpha().raw().toBuffer();
 for(let y=sy+dy;y<226;y++)for(let x=0;x<140;x++)pixels[(y*140+x)*4+3]=0;
 let opaqueCopied=0;
 for(let y=sy;y<sy+height;y++)for(let x=sx;x<sx+width;x++){
  const a=(y*140+x)*4,b=((y+dy)*140+x+dx)*4;sourceLower.copy(pixels,b,a,a+4);if(sourceLower[a+3]>128)opaqueCopied++;
 }
 let mismatch=0;for(let y=sy;y<sy+height;y++)for(let x=sx;x<sx+width;x++){
  const a=(y*140+x)*4,b=((y+dy)*140+x+dx)*4;if(!sourceLower.subarray(a,a+4).equals(pixels.subarray(b,b+4)))mismatch++;
 }
 Object.assign(transfer,{opaqueCopied,rgbaMismatchCount:mismatch,source:'qq-show-classic/bottom/default.gif',method:'Original foot+lower ankle crop; whole crop integer translation; no per-row transformation and no outline added on the cut row.'});
 return inside(await toPixelSvg(await sharp(pixels,{raw:{width:140,height:226,channels:4}}).png().toBuffer()));
}
async function curvedLeg(side){
 const id=`gemini-r5-${side}-leg`,contour=legContours[side],calf=calves[side];
 const thigh=side==='left'?
  p('M59.5 142C58.8 150.3 59.6 157.9 60.5 162.6L60.5 167.3Q63.2 168.1 65 165.8C64.2 154.4 65.4 147.2 65.3 142Z',s.light)+p('M66 143Q67.1 153.6 65.9 162.1L66.8 166.7L68 164.4L68 142Z',s.shade):
  p('M72.3 142Q72 152.1 69.4 161.3Q67.4 167 69.3 171.5L73 171.7Q71.5 167.4 73.4 162.8C76.4 153.2 77.3 147.5 77.4 142Z',s.light)+p('M79.7 142Q80.1 151.1 76.7 160.9L74.6 166.6L76.2 168.2L77.1 164.1Q81.1 151.6 81.4 142Z',s.shade);
 const planes=thigh+
  p(calfBand(calf,0,1,sValue=>.46-.16*Math.sin(sValue*Math.PI),sValue=>-.42+.14*Math.sin(sValue*Math.PI*1.4)),s.light)+
  p(calfBand(calf,.05,.76,sValue=>.98,sValue=>.56-.12*Math.sin(sValue*Math.PI)),s.shade)+
  p(calfBand(calf,.20,.47,.14,-.19),s.shine)+
  p(calfBand(calf,.50,.67,.49,.23),s.mid)+
  p(side==='left'?'M60.7 164.2Q62.1 163.8 63.7 164.4L63.8 165.2L62.7 165.8L61.1 165.2Z':'M69.2 165.8Q70.7 165.4 71.9 166.1L72.4 167.4L71.8 168L70.3 167.6Z',s.shine)+
  l(side==='left'?'M61.1 167.9Q62.8 168.5 64.2 167.8':'M69.8 171.5Q71.2 172 73 170.9',s.shade,.6)+
  (side==='right'?
   p('M84.2 188.8Q86.2 190.7 87.4 193.8Q88.8 196.2 90.1 199.5L90.2 201.3Q88.6 201.4 87.6 198.6L86 195.2Q85.1 192 84.2 191.1Z',s.light)+
   p('M89.3 194.2Q91.5 196.8 92.4 200.7Q93 202.5 91.3 203.3Q89.5 203.9 88.1 202.1L87.4 200.4Q89.8 202.3 90.4 201.1Q91.1 199.7 89.3 196Z',s.shade)+
   p('M86.4 191.9L87.7 193.8L88.3 196.3L87.2 196.2L86.3 194.1Z',s.shine)+
   l('M89.1 200.2L90 201.9M90.9 200.1L91.7 201.7',s.shade,.55):'');
 const drawn=await nativeSkinEdge(g(`r5-${side}-leg`,`<defs><clipPath id="${id}-planes"><path d="${contour}"/></clipPath></defs>`+p(contour,s.mid)+`<g clip-path="url(#${id}-planes)">${planes}</g>`),226);
 return side==='left'?graftNativeFoot(drawn,side):drawn;
}
const legEdgeEvidence=[{method:'Continuous calf volumes with a default support-foot transfer and a separately shaped suspended ankle and foot.',limits:'The bare lifted foot and hidden thigh are production inferences from the standard pose.'}];
const leftLeg=await curvedLeg('left'),rightLeg=await curvedLeg('right');
const bareLegs=leftLeg+rightLeg;
const leftTarget=[[141,63,141],[166,62.5,166],[196.5,59,196.5],[212,61,212]];
const rightTarget=[[141,76,141],[168,69.6,168],[189.7,85.5,189.7],[203.5,89.4,203.5]];

const neutralUnderwear=g('neutral-underwear',
 p('M59.5 99Q69.9 102.6 80.2 99.5L78.2 117Q70.1 119.1 61.3 117Z','#d7d1e2','#a49aad',.5)+
 p('M60.1 131.3Q70.5 134 81 131.6L79.1 140.5L70.8 146.1L61.5 140.3Z','#d7d1e2','#a49aad',.5)+
 l('M61.6 115.9Q69.8 118 77.9 115.9','#eee8f4',.6));
// Body and dressed skin share shoulder contacts. Remove only overlap caps
// internal to the torso, keeping external silhouettes and real armpit edges.
async function joinShoulderPigments(markup){
 const {data,info}=await sharp(Buffer.from(doc(markup))).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const out=Buffer.from(data),occupied=(x,y)=>x>=0&&x<140&&y>=0&&y<226&&data[(y*140+x)*4+3]>128;
 let changed=0;
 for(const[x0,y0,x1,y1]of [[53,93,61,102],[78,93,86,103],[56,135,83,153]])for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
  const p=(y*140+x)*4;if(data[p]!==223||data[p+1]!==144||data[p+2]!==69||!occupied(x-1,y)||!occupied(x+1,y)||!occupied(x,y-1)||!occupied(x,y+1))continue;
  let donor=null;
  for(const[dx,dy]of [[0,1],[0,-1],[-1,0],[1,0]]){const n=((y+dy)*140+x+dx)*4;if(data[n+3]>128&&data[n]>240&&data[n+1]>=190&&data[n+2]>=135){donor=n;break;}}
  const rgb=donor===null?[251,218,187]:[data[donor],data[donor+1],data[donor+2]];
  for(let k=0;k<3;k++)out[p+k]=rgb[k];changed++;
 }
 armUnionEvidence.push({scope:'R10 shoulder and upper-thigh interior join cleanup',regions:[[53,93,61,102],[78,93,86,103],[56,135,83,153]],changedPigmentPixels:changed,alphaChanges:0,method:'Only fully internal default-orange shoulder/hip overlap caps; existing neighbouring warm planes; external anatomy borders retained.'});
 return inside(await toPixelSvg(await sharp(out,{raw:info}).png().toBuffer()));
}
const connectedBodyUpper=await joinShoulderPigments(torso+leftArm.full+rightArm.full+bareLegs);
const body=g('body-head',face)+connectedBodyUpper+neutralUnderwear;

const star=(x,y,r=3.6)=>g(`star-${x}-${y}`,
 '<g shape-rendering="crispEdges">'+
 p(`M${x} ${y-r}L${x+r*.32} ${y-r*.3}L${x+r} ${y}L${x+r*.3} ${y+r*.28}L${x} ${y+r}L${x-r*.3} ${y+r*.3}L${x-r} ${y}L${x-r*.3} ${y-r*.3}Z`,c.pale,c.goldDark,r>3?.8:.55)+
 p(`M${x} ${y}L${x} ${y-r*.8}L${x-r*.25} ${y-r*.25}L${x-r*.8} ${y}Z`,'#c4d7fa')+
 p(`M${x} ${y}L${x} ${y-r*.8}L${x+r*.25} ${y-r*.25}L${x+r*.8} ${y}Z`,'#edb7dd')+
 p(`M${x} ${y}L${x+r*.8} ${y}L${x+r*.25} ${y+r*.25}L${x} ${y+r*.8}Z`,'#aaa7e5')+
 p(`M${x} ${y}L${x} ${y+r*.8}L${x-r*.25} ${y+r*.25}L${x-r*.8} ${y}Z`,'#a5d6d6')+
 p(`M${x-.35} ${y-.35}h.7v.7h-.7Z`,'#fff8ff')+'</g>');
const fiveStar=(x,y,r)=>{
 const points=Array.from({length:10},(_,n)=>{const angle=(-90+n*36)*Math.PI/180,rr=n%2?r*.46:r;return[x+Math.cos(angle)*rr,y+Math.sin(angle)*rr];});
 const coord=v=>v.map(n=>Number(n.toFixed(2))).join(' '),outline=`M${points.map(coord).join('L')}Z`;
 const facets=['#78b5e8','#8f74d5','#d37bc5','#edc1e5','#79c6d5'];
 return g('five-point-prism-star','<g shape-rendering="crispEdges">'+p(outline,c.goldLight)+points.filter((_,n)=>n%2===0).map((tip,n)=>p(`M${x} ${y}L${coord(tip)}L${coord(points[(n*2+1)%10])}L${coord(points[(n*2+9)%10])}Z`,facets[n])).join('')+
 l(outline,'#7b5f3e',.85)+p(`M${x-.5} ${y-.6}h1v1h-1ZM${x-3.2} ${y-1.7}h1v1h-1Z`,'#fff3cf')+'</g>');
};
const tailOutline='M80 151C95.3 156.7 100.8 173.2 88.2 183.8Q78.4 191.4 66.8 185.6C55.5 180.7 48.9 185.6 49.1 194.3Q49.6 202.1 57.3 202.2Q45 208.4 42.2 195.2C39.4 182.9 47.4 173.7 60.2 177.4Q71.4 184.1 80.6 178.1C90.4 171.9 84 161.4 76.3 157.6Z';
const tail=g('cat-tail',
 p(tailOutline,'#9782c0',h.ink,.75)+
 `<defs><clipPath id="gemini-tail-material"><path d="${tailOutline}"/></clipPath></defs><g clip-path="url(#gemini-tail-material)">`+
 // Root is behind hair/hip: dark contact, then a rounded blue-violet shoulder.
 p('M77 151Q88.8 153.1 94 165.3L91.6 171.8L88.6 169.9Q89 161.9 78 158.8Z','#514774')+
 p('M80.1 155.4Q89 158.8 92.3 166.2L90.9 170L88.3 165.9Q87.1 160.9 80.1 158.3Z','#8091c6')+
 p('M84.2 159.1L87.9 161.6L89.5 165L87.6 164.8L85.8 162.4Z','#a8b8df')+
 p('M89.7 166.3Q92.2 172.1 87.3 176.9L83.8 179.1L83.1 177.7Q88.3 174.2 88.2 169.5Z','#ada6dc')+
 p('M91.9 170.9Q91.8 178.1 84.8 183.3Q78 188 70.2 186.4L66.5 183.4Q76.3 185.8 83.5 180.5Z','#6d5898')+
 // The inner bend turns away from light, rather than continuing a bright tube.
 p('M82.5 178.5Q74.1 184.9 65.1 180.4L59.4 177Q66.9 178.6 71.2 180.4Q77 181.5 82.5 178.5Z','#5a477f')+
 p('M81.8 181.2Q75.8 186 69.1 184L65.5 181.6Q72.1 184.1 78.3 181.2Z','#b39bd3')+
 p('M67.4 178.9L70.7 179.9L72.1 182.2L68.8 181.2L67.3 181.8L64.5 179.8Z','#9d83be')+
 p('M63.4 180.2Q56.9 177.3 51.3 180.1L47.2 184.6L46.6 188.9L44.2 187.9Q45 180.4 53.4 177.4Z','#8a69ad')+
 p('M58.7 180.3Q53.5 179.2 49.9 183.1L47.6 185.7L47.5 188.1L45.4 189Q45.8 184.4 50.1 181.4Q54.4 177.7 58.7 180.3Z','#c2a0dc')+
 // Short fur planes change direction around the lower curl and taper at its tip.
 p('M44.4 186.8Q41.7 194.4 47.3 199.5L51.7 202.2L56.3 202.2L54.1 203.8Q45.2 204.9 42.4 197Q40.6 190.3 44.4 186.8Z','#73548f')+
 p('M45.9 188Q43.8 195.8 48.8 199.4L53.9 201.9L51.2 202.4L46.5 199.3Q42.6 194.7 45.9 188Z','#b98dca')+
 p('M46 193.4L47.5 196.4L50.6 198.8L52 201L49 200.6L46.8 198.3L45.2 195.9Z','#dfb1df')+
 p('M50.1 198.9L52.6 200.6L55.1 201.6L53 202.1L50.8 201Z','#edc9eb')+
 '<g shape-rendering="crispEdges">'+
 p('M82 157h1v2h-1ZM85 159h2v1h-2ZM88 163h1v2h-1ZM90 168h1v2h-1Z','#c4c4e8')+
 p('M88 173h1v2h-1ZM85 177h2v1h-2ZM78 182h2v1h-2ZM73 183h2v1h-2Z','#d0b9e5')+
 p('M61 181h2v1h-2ZM56 180h2v1h-2ZM50 182h1v2h-1ZM47 186h1v2h-1Z','#d8b5e6')+
 p('M46 191h1v2h-1ZM47 195h1v2h-1ZM49 198h2v1h-2ZM53 201h1v1h-1Z','#efc7e9')+
 p('M79 156h1v2h-1ZM88 170h1v2h-1ZM81 180h2v1h-2ZM65 181h2v1h-2ZM48 186h1v2h-1ZM44 193h1v2h-1Z','#70538d')+
 p('M85 160L87 163L86 164L84 161ZM89 168L91 170L89 173L88 172ZM83 180L80 183L77 183L80 181ZM55 179L52 181L50 183L49 182L51 179Z','#8875ae')+
 p('M46 186L47 188L46 192L45 193L44 191ZM46 195L48 197L50 199L49 200L46 198Z','#9f7fbd')+
 p('M86 163L88 165L88 167L87 166ZM83 179L81 181L79 181L81 179ZM51 182L50 184L48 186L48 184ZM46 192L47 194L47 196L46 195Z','#d9b7e4')+
 '</g></g>');
const backR9=await classicMaterial(tail);
const mainHairBackDrawing=g('back-hair',
 p('M51.2 58Q52 45.8 65.2 43.8C80.3 40.4 92.8 50.6 91.8 65.6Q90.1 78.6 96.4 90.6Q109.6 108.1 100.1 120.1Q95.7 127.3 104.9 132Q115.5 140.1 107.5 151.1Q100.8 160.2 105.3 168.9Q108.7 179.3 99.6 186.1Q104.6 177.8 98.1 173.6Q93.2 184.8 82.3 184.6Q91.7 179.7 89.3 169.7Q85.1 159.3 88.9 150.1L53.6 141.3Q47.8 149.2 43.3 155.5Q36.4 166.2 41.4 173.9Q29.8 170.6 33.2 161.8Q21.5 168.7 24.9 155.8Q26.7 149.2 34.5 142.2Q40.6 136.4 38 128.5Q29 128.9 29.4 121.4Q30 114.1 41.1 107.3Q47.5 103.2 45.4 93.6Q39.6 84.6 44.5 76.9Q50.1 70.1 51.2 58Z',h.shade,h.ink,.75)+
 p('M55.2 59.3Q51.2 74.7 52.5 88.1Q56.3 103 44.3 112.1Q33.2 119.9 35 123.7Q37.5 129.4 45.1 121.1Q42.5 130.7 46.7 138.1Q42.7 148.2 33.5 155.7Q27.9 160.7 29.2 163.6Q24.6 158.9 30.5 152.7Q39.8 143.8 41 138.3Q35.5 124.1 41.5 117.3Q52.3 107 50.2 96.4Q45.8 81.4 50.5 67.2Z',h.mid)+
 p('M83.3 58Q92.8 70.2 88.4 83.5Q85.5 95.5 96.4 107.4Q104 118.2 94.7 125.8Q95.9 133.4 102.1 138Q110.1 146.5 100.2 154.6Q95.1 164.6 100.1 173.4Q98.8 169.6 95.5 169Q92.3 155.8 99 149.3Q105.1 143.7 97.7 136.2Q89.3 129.6 93.1 120.3Q100.4 115.1 92.1 104.7Q80.8 93 84.8 81Z',h.mid)+
 p('M50.1 70.9Q46.9 85.1 50.3 94.4Q54 104.4 43.6 113.7Q38.5 117 36.3 120.2Q40.2 118.2 44.7 117.8Q54.9 108.5 53.2 97.6Q48.5 83.4 53.2 70Z',h.blue)+
 p('M42.9 140.4Q42.6 148.4 34.9 155.3L31.2 160.2Q29 154 36.4 148.8Z',h.light)+
 p('M91.3 86.9Q88.6 97.7 97 106.7Q102.7 116.2 98.1 121.4Q99.1 114.8 94.4 108.3Q87.6 99.2 88.3 94Z',h.blue)+
 p('M99.3 138.5Q105.4 143.8 100.2 150.6Q93.6 157.1 96.9 167.2Q89.4 157.6 97.1 148.7Q102.9 144.3 99.3 138.5Z',h.pink)+
 l('M53.7 65.3Q50.8 77.8 52.2 86.5M51.3 101.1Q50.1 107.3 44.7 112.4M36.8 150.5L32.5 156M87.8 72.4Q89.7 80.3 87.3 87.2M94.6 109.8Q99.6 116.2 95.3 120.7M96.6 155.4Q94.8 160.2 97 165',h.shine,.65)+
 l('M46.8 115.6Q43.5 121.4 45 129.1M50.5 130.8Q51.6 140.3 43.8 149M89 138.3Q86.9 150.2 89.2 159.3',h.deep,.65)+
 l('M55.5 66.8Q52.4 80.6 55 91.4Q57 104 47.8 112.5M48 115.8Q43.3 122.6 45.7 129.4Q47.1 138.1 40.1 147.3M37.8 151.9L32.1 158M84.2 71.9Q87.8 80.3 84.7 90.5Q82.7 98.3 90.8 107.3M88.4 110.4Q95.4 117.4 89.1 127.7M91.6 131.9Q96.6 139.8 92 147.2M101.8 143.5Q104.6 149 99.9 154.4M92.9 158.6Q92 165 94.6 170.3',h.light,.55)+
 l('M50.4 75.8Q48.7 82.9 50.5 90M51.5 99.4Q52.4 104.8 47.6 109.7M35.5 153.8L32.9 156.7M89.2 92.3Q88.7 97.3 93.3 102.8M94.9 112.7Q97.1 116.6 94.8 120.3M98.7 140.2Q102.7 144.1 100.4 148.2',h.shine,.5));

const hairBackDrawing=mainHairBackDrawing+g('r5-fine-return-curls',
 p('M35.2 118.7C25.5 122.9 24.8 131.3 28.5 137.4Q32.6 143.2 29.9 147.4Q35.4 143.3 31.1 136.7C26.2 129.7 28.2 124.2 35.2 118.7Z',h.mid,h.ink,.65)+
 p('M29.5 124.9Q26.8 131 30.7 137L31.5 140.1Q29.7 136.9 28.8 135.2Q25.5 129.6 29.5 124.9Z',h.blue)+
 p('M103.5 131C116 135.7 117 146.6 111.2 153.4Q105 160.3 108.3 165.3Q101.4 161.4 107.3 153.1C114.3 144.6 111.6 138 103.5 131Z',h.mid,h.ink,.65)+
 p('M109.7 137.4Q115 144.4 109.8 151.3L107.9 153.8Q113 145.1 109.7 137.4Z',h.pink)+
 p('M47.7 153.8Q43.7 165.5 47.5 171.4Q50.9 176.5 47.1 180.4Q53.4 179.1 51.1 172Q46.5 164 47.7 153.8Z',h.mid,h.ink,.55)+
 p('M44.3 111Q37.2 116.2 35.4 121.3L37.1 124.3L40.4 120.9Q35.1 125.7 34.9 122.2Q35 115.5 44.3 111Z',h.deep)+
 p('M43.1 130.8Q40.8 138.2 34.8 144.3L31.4 150.1L31.8 146.6Q37.2 138.6 40.8 134.6Z',h.shade)+
 p('M95.1 108.1Q102.3 114 98.4 120.3L96.2 123.8L96.3 120.3Q100.1 115.1 95.1 108.1Z',h.deep)+
 p('M102.2 137.7Q107.5 142.9 101.8 150.5L99.7 156Q99.1 151.1 102.6 146.3Q105.6 142.5 102.2 137.7Z',h.deep)+
 p('M41.4 145.2L38.3 150.7L33 155.2L31.5 158.2Q30.7 154.2 36.3 149.5Z',h.light)+
 p('M96.4 155Q94.3 161.8 97.6 166.9L96.9 169.8Q93.4 165.5 94.5 160.5Z',h.pink)+
 l('M29.4 126.7Q27.9 131.1 30.5 135.3M111.4 141.2Q113.4 145.4 109.9 150M48.7 169.8Q51.4 175.3 49.1 177.4',h.light,.55));

const supportBoot=g('r5-slouch-platform-boots',
 // Weight-bearing boot: upright cuff, soft ankle folds, grounded platform.
 p('M54.6 185.5Q59.6 183.7 64.2 185.3L64.7 190.7L64.1 194.7L65.1 198.3L64.5 201.9Q65.2 204.8 67.4 206.9L68.7 209Q69.4 211.8 66.8 212.5Q60.5 214.1 54.5 212.1L53.2 209.5L54.4 205L54.5 200.5L53.8 196.3L55.2 191.8Z',c.ivory,c.ink,.75)+
 p('M55.4 186.1Q59.4 184.9 63.6 186.2L63.5 187.3Q59.6 186.2 55.6 187.5Z','#887998')+
 p('M56.2 187.5L58.3 187.2L57.9 191.6L60.4 194.2L56.3 196.7L59.3 200.1L56.7 204L55.1 203L56.4 198.9L54.8 196.2L56.3 192Z',c.white)+
 p('M61.9 187L63.4 187.5L62.8 192.9L59.9 195.6L63.5 194.6L64.3 197.3L61.8 200.3L64 201.1L63.3 204.4L60.6 205.8L62.5 201.9L58.9 200.4L61.5 197.6L57.7 196.6L61.3 193.2Z','#baabc9')+
 p('M55.7 198.1L57.7 199.1L59.1 198.5L58.3 200L56.6 200.7Z','#ddd0e8')+
 p('M55.2 203.4Q58 204.7 62.7 202.9L61.2 205.2L56.1 205.9Z','#a192b4')+
 p('M56.3 204.3L58.7 205L60.3 204.6L59.3 205.8L56.4 205.6Z',c.white)+
 p('M54.5 207Q60.5 204.8 65.4 207L68 209Q69.4 211.2 66.9 212Q60.8 214 54.7 211.7L53.9 209.5Z',c.navy,c.ink,.7)+
 p('M55.2 207.6Q59.7 206.1 64.8 207.5L65.5 208.4Q60.1 207.6 55.5 208.8Z','#8b95cb')+
 p('M55.1 209.1Q60.7 207.6 66.9 209.4L67.4 210.5Q61.9 211.6 55.4 210.4Z',c.purple)+
 p('M57.3 209.9L60.1 210.3L62.8 210L61.8 210.8L58.1 210.8Z','#e7dcf8')+
 p('M54.7 211Q61.1 213.3 68 210.9L67.9 212.4Q61.5 214.4 54.9 212.9Z','#91c8e4',c.ink,.4)+
 p('M59.8 212.1L63.4 211.9L63.5 213.6L59.8 213.7Z','#b5a5e5')+
 p('M63.6 211.9L67.8 211L67.7 212.3L63.7 213.5Z','#dda3d9')+
star(55.2,188.1,2.1));
const raisedBoot=g('raised-wrap-and-downturned-shoe',
 p('M72.2 178.6Q75 175.5 79.9 175.5L83.4 180Q83.2 183.2 84.9 186.2L86.1 190.1Q88.2 192.9 90.3 195.7L93.5 199.1Q95 201.7 93.5 203.1Q91.1 205.1 88.4 204.8Q85.2 204.5 83.6 201.9L83.4 199.2Q83.5 197.9 82.3 196.5L80.7 193.1L78.4 189.9L77.7 186.5L75.1 183.7Z','#d6c8dd',c.ink,.65)+
 p('M72.8 178.5Q76 175.8 80 176L81.9 178.4Q78 178.6 75.2 181.2L74.1 180.8Z','#302b4d')+
 p('M74.2 178.7Q76.6 177.1 79.8 177L80.6 177.9Q77.6 178.1 75.1 179.5Z','#757294')+
 p('M76.4 181.2Q77.3 180.3 78.7 180.4L79.8 181.9L79.1 183.6L81.4 186.1L80.5 188.4L82.9 190.6L82.6 192.3L84.1 194.7L83.4 196.1Q82.1 195.5 81.8 193.6L80.2 190.5L79.9 188.8L78.4 186.4L77.9 184.1Z','#f0e2ee')+
 p('M80.5 179.9L82.1 180.8L82.2 184L84 186.6L85 189.8Q86.2 192.2 88 194.4L88 196.2L85.9 197.1L84.2 194.6L83.1 192.6L83.5 190.5L81.3 188.3L82 186.6L80.2 184.1L80.8 182.2Z','#9082a9')+
 p('M78.1 181.8L79.5 182.3L79.4 183.5L80.5 184.7L79.8 185.5L78.7 184.5Z','#fff2ed')+
 p('M81 187.1L82.2 186.8L83.4 188.3L83 189.2L81.6 188.9Z','#e6d9eb')+
 p('M83 192.1L84 191.6L85.7 193.6L85.7 194.4L84.4 194.5Z','#c1b4d1')+
 p('M84.1 196.7Q86.4 194.7 89.5 195.5L91.6 197.4L93.7 199.9Q94.8 201.5 93.4 202.9Q91.2 204.5 88.4 204.2Q85.6 204 84.5 202Q83.4 200.4 84.1 196.7Z','#34334f','#302a44',.63)+
 p('M84.5 197.2Q86.5 195.8 89.1 196.3L90.8 197.5Q88.1 197 85.5 198.1L84.8 198.7Z','#727fae')+
 p('M86 199.3Q88.1 198.5 90.5 199L92 200.5Q90.9 201.6 89.5 201.9L87.7 201.6Z','#786ca5')+
 p('M87 199.6L88.5 199.2L89.8 199.5L90.4 200.3L89.2 200.6L87.8 200.3Z','#c2abdf')+
 p('M85 201.1Q86.7 203.5 89.8 203.1Q92.1 202.9 94 201L94.1 202.5Q92.8 204.6 89.8 205Q87 205.1 85.4 203.6Z','#83abce','#45375a',.42)+
 p('M88.1 203.3L89.5 203.6L91 203.2L91.3 204.3L89.6 204.6L88.2 204.4Z','#beb1e0')+
 p('M91.8 203.2L93 202.3L93 203.1L92.1 203.8Z','#b995b8')+
 star(78.9,179.4,1.75));
const boots=raisedBoot+supportBoot;

const garter=g('r4-thigh-star-garter',
 p('M57.2 160.1Q61.8 159.9 66.9 160.8L66.5 162.9Q62 162.1 57.1 162.3Z',c.deep,c.ink,.45)+
 l('M58 160.7Q61.8 160.5 65.8 161.3',c.fold,.6)+
 l('M60.1 163.1L59.7 166.4',c.gold,.6)+star(60.1,162,1.9)+star(59.7,166.2,1.2));
// R5: paint the clasp and pendant after material conversion to keep the boot palette intact.
const garterDetail=g('r5-garter-pendant','<g shape-rendering="crispEdges">'+
 p('M59 161h1v1h-1Z M58 166h1v1h-1Z','#d9bd79')+
 p('M60 161h1v1h-1Z','#c3d8f5')+
 p('M60 162h1v1h-1Z','#9695db')+
 p('M60 163h1v1h-1Z M59 164h1v1h-1Z','#a98a56')+
 p('M59 166h1v1h-1Z','#acd7f1')+
 p('M59 167h1v1h-1Z','#715e97')+'</g>');
const legs=`<defs><clipPath id="gemini-r4-support-skin"><path d="M0 0H140V186H0Z"/></clipPath><clipPath id="gemini-r4-raised-skin"><path d="M0 0H140V173H83L70 179H0Z"/></clipPath></defs><g clip-path="url(#gemini-r4-support-skin)">${leftLeg}</g><g clip-path="url(#gemini-r4-raised-skin)">${rightLeg}</g>`+await classicMaterial(garter+boots)+garterDetail;

const skirt=g('r5-cut-panel-and-white-fan-skirt',
 // Long side panels hang behind a real flared short skirt, not a briefs shape.
 p('M58.3 133.7C53.2 141.1 50.4 148.9 47.8 157.9L37.8 172.2L43.5 176.1Q53.2 168 58.8 154.4L64.2 137.3Z',c.navy,c.ink,.7)+
 p('M57.8 137.8L60.6 138.7L55.8 153.5Q50.6 167.7 43.2 172.9L40.8 172.2L49.4 157.4Z','#615681')+
 p('M54.9 144.2L57.9 140.1L53.5 153.5L47.1 164.9L48.7 159.6Z','#8480b4')+
 p('M55 151.8L57.4 149.4Q52.8 165.5 43.8 173.6L42.3 173Z','#36324e')+
 p('M81.1 132.1Q88 135.2 90 142.4C94.2 151.4 97.9 161.9 98.1 169.7L90.9 177Q89.6 164.4 84.7 155.1L78.1 140Z',c.purple,c.ink,.7)+
 p('M84.4 138.3Q88.7 144.1 92.2 156.1L95.4 169L92.2 173.4Q90 159.9 86.5 153.8Z','#b59bdd')+
 p('M82.6 139.8Q84.7 150.4 88.4 158.8L91 173.2L91.1 175.5L89.9 169.3L85.2 156.5Z','#6a568f')+
 p('M89.2 150.9L90.8 152.8L94 163.3L93.9 166.1L92.4 161Z','#d5b7ea')+
 l('M59 135.4Q54.5 146.7 51.7 155.8L40.1 172.4L43.3 174.2M83.4 135.2Q88.9 150.7 91 158.4L95.9 169.6L91.4 175',c.gold,.75)+
 // White under-ruffle is a connected skirt circumference with unequal folds.
 p('M59 134Q70.5 136.5 81.8 132.4C86 136.6 91.4 142 94 147.9Q95.1 151 92.3 153.4L90 152.4Q89.1 156.7 86.8 158.1L84.5 155.8L81 160.1Q78.8 158.5 77 159L73.2 160.7L70.5 159.1Q66.4 161.4 63.9 158.9Q60.6 159.5 58.5 157.8Q55.1 158.6 53.8 156.1L51 155.4L53.6 143Z',c.ivory,c.ink,.65)+
 p('M80.8 136.2L84.6 139.4L91.3 148.8L91.8 151.8L89.5 150.9L85.4 145L82.2 142.1Z',c.white)+
 p('M81.2 137.7L82.7 139.8L86.3 149.1L88.1 155.8L86.2 156.3L82.7 149.6L81.7 144.8Z','#b09fbe')+
 p('M79.3 141.1L81.2 139.2L82 148.9L84.8 155.1L82.4 157.4L79.8 152.4Z',c.white)+
 p('M77.8 145.1L79.4 142.7L79.6 151.5L81 158.3L78.6 158.4L76.4 154.4Z','#b9a8c7')+
 p('M75.9 147L76.6 145.9L76.4 152.7L77.6 157.8L74.2 159L73.7 155.2Z',c.white)+
 p('M71.3 151.1L72.4 150L72.4 155.5L73.2 159.7L70.7 158.1L69.8 155.9Z','#a99ab8')+
 p('M63.2 153.4L65 152.5L66.4 157.4L68.5 158.6L66.3 159.1L63.5 157.8ZM56.1 150.2L57.5 149.8L56.2 154L58.2 156.8L55.7 156.1L54.7 154Z','#bcaccb')+
 l('M86.7 141.9L90.5 147.3M84.4 147.3L86.6 152.4M78 149.8L78.2 153.8M67.5 154.8L68.9 157.9',c.white,.65)+
 // The navy front panel slopes lower on the support side, with a diagonal hem.
 p('M59.4 132.4Q69.8 134.8 81.4 131.2L83.4 138.4Q80.6 142.3 76.1 145.8L65 156.2Q59.3 155.1 52.9 151Q54.1 141.3 59.4 132.4Z',c.navy,c.ink,.75)+
 p('M61.4 135.1Q67 136.5 72.7 135.2Q68.3 144.7 64.6 153.3L57.1 149.7Q57.7 142.3 61.4 135.1Z','#35324e')+
 p('M79.2 134.2L81.7 136.6L81.2 139.3L73.7 145.9L66.7 152.6L67.8 148.4L74.8 139.6Z','#5b629a')+
 p('M75.5 141.4L79.8 138.8L78.5 141.5L72.4 146.8L67.8 151.3Z','#8198c9')+
 p('M59.5 137.8L61 136.4L59.2 145.8L60 149.2L58 148.4Z','#67618c')+
 l('M58.4 134.7Q69.7 138.3 80.9 133M54.1 149.9Q59.1 153.2 64.7 155L75.5 145.2L82.2 138.6',c.gold,.85)+
 l('M54.3 150.9Q60.6 155 64.9 156M66.2 154.8L73.7 147.4',c.goldLight,.4)+
 // Separate linked waist chain, lower than the structural waistband.
 l('M59.9 135.9Q63.2 145.4 70.1 143.3Q75 142 80.2 135.1','#6a573f',1.3)+
 l('M59.9 135.5Q63.2 144.9 70.1 142.8Q75 141.5 80.2 134.7',c.goldLight,.65)+
 l('M58.7 138.4Q55.5 151.4 47.2 163.7L44 169.1','#6a573f',1.1)+
 l('M58.5 138.2Q55.3 151.1 47 163.4L43.8 168.8',c.goldLight,.55)+
 '<g shape-rendering="crispEdges">'+
 p('M61 138h1v1h-1ZM63 141h1v1h-1ZM66 142h1v1h-1ZM69 142h1v1h-1ZM72 141h1v1h-1ZM75 139h1v1h-1ZM78 136h1v1h-1ZM56 145h1v1h-1ZM53 152h1v1h-1ZM49 159h1v1h-1ZM45 166h1v1h-1Z',c.goldDark)+
 p('M55 150h1v1h-1ZM61 153h2v1h-2ZM68 155h1v1h-1ZM83 141h1v1h-1ZM91 157h1v2h-1ZM94 166h1v1h-1Z',c.goldLight)+'</g>'+
 star(80.7,136.4,3.2)+star(58.8,136,2.1)+star(43.7,170.8,2.8)+star(92.1,174.2,2.6));
const skirtPressure=g('r8-waist-and-ruffle-pressure',
 p('M57.2 138.3L59.1 135.3L61.8 136.2L59.6 139.2L58.9 143.8L57.5 145.5Z','#302d47')+
 p('M62.1 138.1L64.7 136.8L67.5 137.4L65.2 139.3L63.8 143L62.5 144.4Z','#56516f')+
 p('M69.2 135.8L72.8 135.3L70.8 138L68.7 140.1L67.6 140.5Z','#6f6a9a')+
 p('M77.6 135.3L79.1 134.7L78.2 138.3L75.6 141.1L74.3 141.6L76.2 138Z','#8c9ac9')+
 p('M80.1 141.3L81.3 141.6L82.2 145.2L81.8 148L80.5 147Z','#c1b1d0')+
 p('M83.1 143.6L84.3 145.7L85.1 150.1L86.4 152.8L85.5 153.7L83.8 151Z','#d4c6df')+
 p('M76.8 153.1L77.5 153L78.5 156.6L78.2 158.1L77.1 156.3Z','#9887ad')+
 p('M88.8 148.1L90.2 149.9L90.3 151.3L89.3 150.9Z','#fff7ff')+
 l('M60.8 140.9L60 143.3M65.4 145.6L64.3 147.6M72.8 142.3L74.2 140.7M82 147.5L82.8 149.1','#8580aa',.55)+
 p('M63 155h1v1h-1ZM66 157h1v1h-1ZM80 156h1v1h-1ZM85 153h1v1h-1Z','#fff8ff'));
const bottomR9=await classicMaterial(skirt+skirtPressure);

const bodice=g('cropped-star-bodice',
 p('M63.5 91.4L68.2 93.8L72.6 92.8L76.4 91.1L79 99.8L77.4 105.4L78.4 115.1L72.5 119.1L66.3 116.7L61.4 112L62.3 102.2Z',c.navy,c.ink,.65)+
 p('M63.9 98.2L69 100.4L75.2 97.9L74.8 104.9L69.5 110.7L63.6 105.7Z',c.white,c.ink,.5)+
 p('M62.3 107.3L68.8 112.1L75.7 105.6L76.4 113.6L71.2 116.4L66.3 114.9Z',c.deep)+
 p('M63.3 110.9L66.7 113.4L63.1 118.8L57.2 120.4L57.6 116.4Z',c.purple,c.ink,.55)+
 p('M72.6 115.4L77.1 113.8L83.8 117.1L81.3 122.1L73 119.2Z',c.purple,c.ink,.55)+
 l('M63.6 99.1L69.1 101.4L74.7 99.1M62.1 108.6L66.2 114.9L70.7 117.2L76.4 113.7',c.gold,.65)+
 p('M65.2 88.7Q69.3 90.4 74.2 88.6L74.5 91.5Q70.8 94.3 65.3 91.3Z',c.deep,c.ink,.55)+
 l('M66.4 89.9L72.8 90.1M69.3 92.2L69 97.5',c.gold,.6)+
 star(69,103.2,2.6)+star(69.6,114.2,2.7)+star(73.8,119.8,3.1)+
 l('M63.9 94.9L63.2 98M76.1 94.6L77.1 99.3M63.4 107.9L64.8 110.1M75.4 109.5L75.7 112.2',c.fold,.55)+
 p('M65.1 106.6h.7v1.3h-.7ZM73.1 106.1h.7v1.2h-.7Z',c.goldLight)+
 p('M64.1 94L65.6 95.4L65.2 98.2L63.5 97.7Z','#68617f')+
 p('M74.1 94.8L75.4 93.9L76.5 98.4L75.3 99.1Z','#302e48')+
 p('M64.5 102.2L65.3 104.8L68.1 107.8L66.2 107L64.1 105.2Z','#d2c3e0')+
 p('M72.7 100.1L74 99.8L73.6 104L71.5 106.4L72 103.1Z','#ece2f3')+
 p('M63 109.1L65.1 111.1L67 115L65.6 114.5Z','#77708f')+
 p('M74.6 108.7L75.8 107.7L76 112.7L73.4 114.4L74.3 112.2Z','#55506e')+
 p('M59.6 116.8L62.7 114.9L64.2 114.4L62.2 117.3L58.6 118.8Z','#b092ce')+
 p('M75 116.2L77.1 115.1L81.5 117.2L80.3 119.6L78.8 117.9Z','#a48dcb')+
 '<g shape-rendering="crispEdges">'+p('M64 95h1v1h-1ZM75 101h1v2h-1ZM64 110h1v1h-1ZM75 112h1v1h-1Z','#8b819f')+p('M66 91h2v1h-2ZM72 90h1v1h-1ZM63 108h1v1h-1ZM76 114h1v1h-1Z','#dcc18b')+'</g>');
const sleeveBack=g('bell-sleeve-backs',
 p('M51.4 99.7Q47.7 101.8 43.5 102.6L36.4 119.7L34.9 132.4Q42.9 131.8 49.3 123.1L58.4 104.4Z',c.navy,c.ink,.75)+
 p('M45.4 105.7L49.4 103.7L53.2 106.2L47.2 121.2Q42.8 128.5 37.3 130L39.3 120.3Z',c.deep)+
 p('M49.2 106.4L54.6 104.9L48.9 118.5Q45 125.2 39 128.4L42.3 117.7Z',c.ivory,c.fold,.5)+
 p('M48.8 109.7L52.9 106.4L47.8 118.3L41.7 125.4L44.3 118.5Z',c.white)+
 p('M43.8 118.7L45.5 118.1L42.3 124.7L39.9 127L41.1 122.4Z',c.shadow)+
 l('M44.5 103.4L38.5 119.9L36.5 130.9Q43.5 129.1 48.1 122.8M50.4 102.3L56.3 105.8',c.gold,.75)+
 l('M41 116.8L39.2 123.7M45.2 111.1L42.7 118.1M39.8 128.7L44.2 125.1',c.fold,.65)+
 p('M85.4 105.8Q89.7 103.3 93.6 109.1L101.6 116.7L112.7 130.3L108.8 134.1Q98.8 130.5 91.6 122.4Q85.8 116.8 85.4 105.8Z',c.navy,c.ink,.75)+
 p('M88.8 108.4Q91.4 112.8 96.2 116.6L109.5 130.5L106.8 131.9Q97.2 126.9 92.1 120.2Z',c.deep)+
 p('M97.8 116L103.6 119.8L109.7 129.7Q101.8 125.2 97.4 120.4Z',c.purple)+
 l('M86.9 107.3Q88.1 116.4 93 121.1Q100.4 129.4 109.1 132.2L111.4 130.1',c.gold,.75));
const fittedRibs=g('r8-bodice-side-panels',
 p('M60.8 94.8Q56.1 96.2 57.9 102.6L61.8 111.1L65.3 115.3L66.3 113.8L63 105.8L63.7 98.1Z',c.navy,c.ink,.6)+
 p('M59.4 99.1L60.8 97.5L61.6 100.7L60.6 103L62 108.8L60.7 107.8Z','#65607e')+
 p('M59.3 103.7L60.2 104.7L62.9 111L64.4 113L63.7 113.6L61.3 110.1Z',c.deep)+
 p('M77.6 95L81.7 99.7L80.8 105.6L78.4 112.4L76.1 114.1L75.5 112L77.2 105.6L78.5 100.7Z',c.deep,c.ink,.6)+
 p('M79.1 100.2L80.2 100.3L79.7 104.8L78.6 108.3L77.3 109.7L78.1 105.2Z','#68617f'));
const bodicePressure=g('r8-collar-and-bodice-pressure',
 p('M65.3 91.8L66.5 92.5L67.4 96.2L66.3 95.4Z','#2f2c46')+
 p('M73.3 92.2L74.6 91.5L75.3 95.1L74.6 96.2Z','#82769e')+
 p('M62.8 101.7L63.6 102.9L63.6 105.4L64.5 107.2L63.6 106.4Z','#ada0bc')+
 p('M65.7 109.7L67.7 111.5L68.7 112L67.8 113.1L66.3 112Z','#827697')+
 p('M73.3 109.9L74.4 108.9L74.7 111.6L73.6 113L72.8 112.9Z','#706181')+
 l('M66.9 98.7L68.6 99.5M71.5 98.6L73.1 98M64.7 116.4L63.3 117.2M77.4 116.7L79.1 117.3','#d6bb86',.55));
const topBodySkin=`<defs><clipPath id="gemini-clothed-trunk"><path d="M0 0H140V129L81.2 131Q71.4 135.3 59.7 132.3L0 130Z"/></clipPath><clipPath id="gemini-shoulder-skin"><path d="M0 0H140V105H0Z"/></clipPath></defs><g clip-path="url(#gemini-clothed-trunk)">${torso}</g><g clip-path="url(#gemini-shoulder-skin)">${leftUpper+rightUpper}</g>`;
const topBodyR9=await joinShoulderPigments(topBodySkin)+await classicMaterial(sleeveBack+fittedRibs+bodice+bodicePressure);
const sleeveFront=g('front-sleeves',
 p('M52.8 94.2L55.3 91.8L58.7 93.6L59.2 97.1L54.5 103.5L49.7 115.7L45.7 119.4L43.6 116.6L48.2 104.8Z',c.navy,c.ink,.7)+
 p('M53.8 95.1L56.5 94.8L57.1 96.3L52.2 104.5L48.3 115.7L45.6 117L48.8 107.2Z',c.ivory)+
 p('M54.3 97L55.8 96.1L52.5 103.8L49.1 112L47.3 114.4L49.9 105.4Z',c.white)+
 p('M51.4 104.4L52.3 103.7L50.4 112.6L47.4 116.4L48.8 111.4Z',c.shadow)+
 p('M53.1 94.3L54.7 92.6L56.1 93.3L57.3 92.7L59 94.5L58.2 96.6L56.8 96L55.1 97.3Z',c.white,c.shadow,.45)+
 l('M53.8 98.1L56.8 98.4L58.2 96.8M45.2 117.6L49.5 114.8',c.gold,.65)+
 p('M84.5 103.4Q88.4 100.3 91.7 102.7L93.2 106.3Q90.1 109.7 85.7 108.8Z',c.ivory,c.ink,.6)+
 p('M85.1 103.1L86.2 102L87.4 102.4L88.7 101.5L90 102.1L91.6 102.6L92.1 104.5L88.1 106.8L85.2 106.9Z',c.white,c.shadow,.4)+
 p('M85.8 107.6Q88.9 108.7 92.2 105.8L94 110.4L90.9 113.7L86.8 111.8Z',c.navy,c.ink,.6)+
 p('M90.8 112Q92.9 114.2 96.3 112.1L104.5 104.5L109.5 104.7L113 111Q111.9 121 109.4 130.6Q101.1 128.4 93.9 121.3L88.8 117.1Z',c.navy,c.ink,.75)+
 p('M106 108.7L110.4 108.3L109.8 126.9Q104.2 124.3 99.5 119.7Z',c.ivory,c.fold,.55)+
 p('M107.5 109.7L109.4 109.5L108.7 124.2L104.1 121.9Z',c.white)+
 p('M103 117.9L106.5 116.5L105.9 119.6L109.4 123.7L109.2 126.1L102.2 121.5L100.5 119.6Z',c.shadow)+
 p('M92.2 114.8Q94.4 117.2 98.1 114.5L105.3 108.5L106 110.3L98.3 117.7L95.9 121L92 118.3Z',c.deep)+
 p('M94.1 113.7Q96.5 114.8 99.3 112.2L105.6 106.7L105.9 108.3L99.1 115L96.8 118L94 116.7Z',c.fold)+
 l('M95.4 115.4L98.4 113.6M101.9 110.2L104.9 107.9M44.7 113.9L42.8 119.8M40.3 126.8L43.2 124.8','#aaa2c2',.45)+
 p('M104.4 104.5L105.5 103L107 103.6L108 102.8L109.5 104L110.1 106L108.5 107.8L106.9 106.5L105.4 107.5Z',c.white,c.shadow,.45)+
 l('M105 108.1L110.5 107.7L111.4 111.4L108.1 128.7Q100.2 125.5 94.8 120.2M87 109.6L90.8 110.3',c.gold,.75)+
 l('M110.4 115.1L109.4 120.8M96 119L99.1 121.8M48.9 104.1L46.5 111.1',c.fold,.65)+star(54.1,99.2,2.5)+star(89.7,109.4,2.6));
const sleevePressure=g('r8-bent-sleeve-pressure',
 p('M51.9 100.9L53.4 98.3L54.8 98.8L53.7 102.4L51.8 105.4L50.6 106.5Z','#b4a3c5')+
 p('M47.7 109.3L49.1 107.1L48.8 110.1L47.2 113.8L46.1 114.9Z','#dacde5')+
 p('M46.4 115.6L47.6 114.5L48.7 114.9L47.1 116.7L46.1 117.1Z','#847293')+
 p('M86.3 104.8L88.6 104.6L90.3 103.6L91 104.9L88.9 106.4L87 106.3Z','#b5a4c7')+
 p('M88.4 108.3L90.7 107.6L91.5 109.1L90.2 110L88.4 109.8Z','#2d2b43')+
 p('M94.6 115.6L96.1 116.1L98 115.6L97.5 117.1L95.9 118L94.7 117.3Z','#82769d')+
 p('M102.8 112.8L104 111.5L105 111.7L103.9 113.7L102.7 114.2Z','#d7c7e5')+
 p('M106.1 116.5L107.6 116.7L107.9 119.2L107.5 120.8L106.5 119.7Z','#ad9bc0')+
 p('M104.9 121L106.3 121.5L107.5 123.6L107.2 124.6L105.7 123.1Z','#ede3f4')+
 l('M50.5 105.9L49.8 107.8M92.7 114.5L93.8 115.4M99.2 120.4L100.5 121.3','#9082a7',.6));
const topArmsR9=await classicMaterial(sleeveFront+sleevePressure)+leftHand+rightHand;

const bangs=g('fringe',
 p('M49.6 56.7Q52.8 44.5 65.6 44.2Q70.6 44.6 72.2 48.8Q77.7 44.5 84.5 49.1Q91.1 53.6 91.3 61.9L89.7 75.1Q85.2 73.1 82.2 67.3L82.3 70Q74.6 65.9 71.3 56.9Q71.5 65.6 67.1 69.1L67.6 64.8Q64.4 68.4 61.3 67.3L62.3 61.4Q57.1 67.3 51.4 69.3Q54.2 62.6 49.6 56.7Z',h.mid,h.ink,.65)+
 p('M66.8 47.1Q72.6 51.5 68.8 62.3Q65.8 67.6 61.5 69.8Q66.3 61.9 63.7 53.8Z',h.blue)+
 p('M73.6 49.9Q75.2 61.8 83.7 67.6L80 61.8L79.9 52.3Z',h.shade)+
 p('M53 54.2Q53.6 49.8 60.9 47.9L60.2 53.3Q54.3 57.6 54.8 64.2L52.2 67.1Z',h.light)+
 p('M68 49.8Q69.7 54.5 67.8 58.5L65.7 61.2L66.5 55.4L64.7 52.6Z',h.light)+
 l('M56.2 51.3Q53.3 56.6 55.3 62M64.3 47.6Q68.7 51.8 67.8 55.7M75.8 51.2Q76.6 58.6 81.9 63.9M86.1 55.8Q88.7 61.3 88.4 67.4',h.shine,.7)+
 l('M61.6 47.2Q57.8 53.3 59.3 59.6M64.4 52.4Q65.7 59.7 61.9 65.4M72.6 51Q72.7 60.9 78.8 67.2M81.8 51.6Q86 56.4 85.3 62.8',h.light,.55)+
 l('M51.8 58.7L53.3 64.7M70.1 54.8Q70.1 61.4 66.9 66.8M78 59.1L80.6 64.1',h.deep,.5));
const faceLocks=g('face-locks',
 p('M52.6 70.4Q49.3 79.1 51.4 87.4Q52.9 93.8 51.6 97.8Q51 100 49.5 102.2Q47.2 106 48.1 111.5Q44 106.8 46.7 101.9Q49.4 97.1 48.3 91.3Q45 81 49.7 73Z',h.mid,h.ink,.55)+
 p('M86.6 70.9Q91.4 78.7 87.5 89.6Q84.7 100.3 91.7 108.4Q94.6 114.7 88.2 121.2Q92.1 113.4 86.6 108.7Q79.5 102.4 83.4 89Q86.5 78.6 84.3 73Z',h.mid,h.ink,.55)+
 p('M49.8 78Q48.7 85.4 50.5 91.7Q51.3 95.2 50.7 98.2L49.3 100.4Q50.3 96.8 48.7 91.7Q46.6 84.4 49.8 78Z',h.blue)+
 p('M86.7 81Q87.7 86.4 85.3 93.3Q82.4 102.2 87.1 107.8L90.3 112Q87.4 112 84.8 106.8Q81.8 101.8 84.7 92Z',h.blue)+
 l('M49.8 79.2Q47.7 84.5 50.2 90.3M84.9 94.7Q83.3 101.8 86.6 106.9',h.shine,.65));
const hairFrontDrawing=bangs+faceLocks;
const hairBackPigments=g('r8-separated-flowing-strands',
 // Short marks follow separate curl crests; no continuous white ribbon line.
 l('M52.1 68L50.3 75M49 80L49.3 85.9M52.8 94L53.4 98.1M49.5 108.3L46.4 112.1M43.1 119.2L42.9 123.4M44.1 130.9L43 135.1M40.2 143.6L37.3 147.5M33.9 153.4L31.8 157.2',h.deep,.7)+
 l('M85.1 76.1L85.8 81.1M85 86L84.1 90.5M87 97L89.1 100.5M94.2 107.6L96.1 110.9M97.4 115.2L96.4 118.4M95 125.9L95.7 128.8M100.1 135.6L102.1 138.9M103.1 144.8L101.2 148.5M98.1 155.5L97.1 160.2M98.2 166.9L99 169',h.deep,.7)+
 l('M28.8 126.7L28.1 129.5M29.2 133L30.5 136.1M111.1 140.3L112 142.7M111.4 147.4L109.3 150.2M47.4 162.2L47.9 165.1M49.5 171.2L50.2 174.1',h.shade,.65)+
 l('M53.6 70.3L53.1 73.3M52.3 79.5L52.5 82.2M54.3 96.6L54.4 99.2M49.3 110.3L47.4 112.4M40.2 118.9L38.3 120.8M43.2 137.9L42.2 140.8M37 149.9L34.8 152.6',h.shine,.75)+
 l('M87.7 75.1L88.1 77.8M86.4 85.3L85.9 88.2M90.7 99.7L92.4 102.1M97.1 111.5L98.1 113.5M96.4 122.3L96.4 124M100.9 138.4L102.3 140.5M101.9 148.3L100.3 150.1M95.3 159.1L95.4 161.7',h.light,.8)+
 l('M28.8 128.7L28.7 131M110.8 143L110.6 145.4M48.5 170.6L49.3 173.1',h.shine,.6)+
 p('M34 155h1v2h-1ZM40 143h1v2h-1ZM51 90h1v2h-1ZM88 82h1v2h-1ZM98 116h1v2h-1ZM100 153h1v2h-1Z',h.light));
const hairFrontPigments=g('r8-crown-and-cheek-fine-strands',
 l('M60.8 48.8L58.5 51.2M57.2 54L56.8 57.2M64.4 48.3L66.1 50.3M67.4 53.1L67.7 55.6M74.6 51.1L75.2 54.3M76.9 57.5L78.7 59.8M83.9 54.1L85.6 56.8M87 60L87.4 63.2',h.light,.75)+
 l('M62.5 48.3L60.9 51M60 54.4L59.4 57M65.7 53.8L65.8 57M65 60.8L63.5 63.8M72.7 53.1L73.3 56.7M75.5 61.2L77.2 63.5M82.3 56.7L83.7 59.5M86.1 65L87.1 67',h.deep,.65)+
 l('M55 53.1L54.4 55.1M64.9 49.3L66.2 50.9M77.9 54.7L78.8 56.9M85 58.8L85.8 60.5',h.shine,.65)+
 l('M49.4 80.2L48.9 83M50 87.1L50.9 89.2M50.9 95.5L50.3 97.5M85.9 82.8L85.9 85.2M84.3 95.6L83.9 98M84.7 102.1L85.7 104.1M88.8 109.7L89.9 111.5',h.light,.7)+
 l('M48.7 84.9L49 87.4M50.8 92.5L51.1 95M85.7 88.8L84.9 91.3M83.8 99.2L84.1 101.7M87.2 106.8L88.5 108.6',h.deep,.6));
const hairBase=markup=>markup.replaceAll('stroke="'+h.shine+'"','stroke="'+h.blue+'"');
const hairBackR9=await classicHairSurface(hairBase(hairBackDrawing),'back',hairBackPigments);
const hairFrontR9=await classicHairSurface(hairBase(hairFrontDrawing),'front',hairFrontPigments);
const palmPrism=g('palm-prism','<g shape-rendering="crispEdges">'+
 p('M117.2 91.2L118.7 94.9L121.3 96.4L118.6 97.8L117.1 101L115.8 97.9L113 96.4L115.8 95Z','#62548e','#443954',.7)+
 p('M117.2 92.4L118.3 95.2L117 96.4L116.1 95.5Z','#dfa3d2')+
 p('M116.1 95.5L117 96.4L115.9 97.5L113.9 96.4Z','#a8dcec')+
 p('M117 96.4L118.3 95.2L120.5 96.4L118.1 97.3Z','#8d99e0')+
 p('M115.9 97.5L117 96.4L117.2 99.9Z','#72b4c9')+
 p('M117 96.4L118.1 97.3L117.2 99.9Z','#6f5cb2')+
 l('M114.1 96.3L115.9 95.5L116.5 94.2','#f5e0ba',.65)+
 p('M116.6 95.9H117.4V96.7H116.6Z','#fcf2fc')+'</g>');
const prop=g('floating-prism-stars',palmPrism+star(30.2,85,3.4));

// R10: independently authored volumes. No transferred texture or quantized
// brightness field constructs the hair, sleeve or skirt geometry below.
const r10Lock=(outline,shade,light,crest,base=h.mid)=>
 p(outline,base,h.ink,.65)+p(shade,h.deep)+p(light,h.light)+l(crest,h.shine,.55);
const r10BackCap=p('M51 59Q51.6 45 65 43.8Q81 40.4 91 55L91.9 76Q89.1 89 94 102L87 134L50 135Q42.5 118 46.9 99L45 80Z',h.shade,h.ink,.7);
const r10BackLocks=
 r10Lock('M52 62C43.6 76.4 47 90.5 43.1 100.7C40.5 108 33.9 112 32 120.4Q29.6 127.8 33.4 134.5C37.9 141.6 35.4 148.2 29.4 153.6Q32.6 148.3 28.9 140.9C22.6 130.8 25.9 121.7 33.1 113.3Q42.1 102.7 41.9 92.3Q39.4 76.9 49.5 62Z',
 'M48.3 68Q42.8 82.5 44.5 93Q45.4 105 36.8 114.5Q28.5 124.7 30.6 132.8L34.3 139.8Q34 145 31.4 147.5Q33.4 141.9 28.6 135Q23.5 125.5 33.7 113L40.3 103.9Q43.1 93.4 41.9 85Z',
 'M48.7 68.8Q43.7 82.4 45.9 92.8Q47 105 38.7 113.2Q29.2 123.7 31.5 129.9L33 130.9Q30.5 123.5 39.3 115.6Q49.2 105.9 48.7 96L47.2 86.6Q46.8 76.2 48.7 68.8Z',
 'M46.7 76.5L46 81.6M46 97.7Q46.2 101.2 44.7 104.2M35.9 118.7Q33.1 122 33.4 125.1',h.blue)+
 r10Lock('M57.3 70.7Q53.7 86.3 55.3 99.3C55.5 111.2 49 119.3 47.2 125.6Q45.2 131.1 49.7 138.7Q53.4 148.2 47.3 157.9L41.1 163.1Q45.1 154.6 43.4 147.8L39.9 135.3Q36.4 125.7 43.5 116.8C49.7 109.8 51.6 102.2 50 91.3Q48.4 78.9 54.1 70Z',
 'M52.6 78.7Q49.9 90.6 52.4 99Q54 109.5 47.5 118.6Q40 128.6 43.5 136.1Q49 147.8 43.7 157.3L45.4 155.2Q49.1 147.8 44.7 137.4Q40.4 128.5 48.4 119.7C55.2 110.5 57.5 102.1 54.8 89.4Z',
 'M54.3 78.9Q52 89.1 54.3 97.9Q56.4 108 49.6 117.4L46.7 122.5Q49.3 117.2 52.4 116Q59 105.1 56.2 93.8ZM46.8 139.6Q50 147.6 45.7 155.2L43.1 158.1Q49.2 148.2 46.8 139.6Z',
 'M53.8 83.6L53.5 88.3M54.6 100.7Q55 104.9 53.1 108.6M47.2 146L46.8 149.3')+
 r10Lock('M62.9 84Q59.5 105.8 56.9 121.2Q54.8 134.5 52.3 145.3Q47.6 158 49.9 168.9L53 175.6Q53.3 179.4 48.4 182.1Q51 178.8 47.4 174.4Q42.2 166.9 46.4 154.1L49.6 140.3Q50.8 128 51.6 116L55.9 86Z',
 'M57.5 91.1Q52.9 115.4 54 128.2Q53.3 143.8 49.7 153.7Q46.6 166.8 50.8 173.4L51.1 176.6Q45.5 170.1 47.3 159L51.5 142Q52.1 129.3 51.9 119.3Z',
 'M59.1 91.3Q55.8 109 56.1 121.3L54.7 133.2Q57.3 125.4 57.5 117.7L59.9 98.8ZM50.3 153.6Q47.8 163.1 50.9 168.4L52.4 170.3Q49.9 163.7 51.2 157.8Z',
 'M56.6 105L56 111M50.1 158.7L50.2 162.6',h.pink)+
 r10Lock('M85 60Q92.7 73.6 91.1 85.5Q89.4 96.4 99.8 107.6C107.9 116.8 100.8 124.4 102.7 130.9Q104.3 136 110.6 141.9Q116.3 149.2 109.5 157.5Q106.4 161.1 109.6 166.5Q101.1 163.2 104.6 156.5Q110.5 147.4 104.2 140.9C97.8 134.9 94.2 129.7 98.5 121.1Q102.3 115.1 94.4 108.6Q84.2 98.1 85.4 87.4Q87.8 74.7 81.3 62Z',
 'M86 67.5Q90.3 79.1 87.9 87.7Q85.5 97.8 96.2 108.5Q104.3 116.1 100.2 123Q96.5 130 102.8 136.3L108.2 142.6Q111 148.6 107.2 153.6Q111.1 150.3 110.1 145.3Q108.8 138.9 103.8 134.9Q98.8 130.1 102 123.9Q107 115.6 99 108.4L91 98.3Q87.4 90.9 90.2 82.6Z',
 'M87.1 70.2Q90 78.3 88 86.7Q86.6 94.7 92.6 101.7L95.9 103.6Q90.5 96.3 90.6 89.8Q93.4 80.4 87.1 70.2ZM102.1 134.3Q109.8 141.3 109.1 145.8L107.5 149.3Q110.9 145.4 108.2 140.7L104.4 136.4Z',
 'M89.4 77.1L89.4 81.6M93 100.8L95.4 104.3M107.9 141.8L108.9 144.7',h.blue)+
 r10Lock('M82.4 76.4Q82.2 96.1 88.5 109.9Q94.1 120.6 91.4 131.6C89.3 140.2 94.8 145.3 97.7 152.9Q102 165.9 94 174.4L88.3 179.6Q94.1 170.8 92.4 164.5L88.1 151.1Q83.6 140.4 85.9 129.4Q88.4 120.6 81.3 109.4Q77.4 96.3 78.7 78Z',
 'M80.2 84Q78.6 99.4 84.5 111.6Q90.6 122 88.6 132.3Q86.2 143.6 91.6 154.8L94.1 164.8Q95.1 169 91.4 174.6Q98.7 168.9 96.6 159.9L91.8 146.3Q88.1 139.3 91.1 130.9Q93.3 121.5 87.1 109.7Q81.8 98.7 82.3 90.2Z',
 'M82 87Q81 100.8 86.9 110.4Q92 119.3 90.4 126.8L89 130.3Q90.2 122.8 85.8 115.7Q78.8 103.6 82 87ZM91.9 150.9Q97.9 162.6 93.9 169.6L91.5 172.7Q95.3 165 91.9 157.3Z',
 'M84.7 103.2L86.6 107.3M90.1 119.2L90.9 122.7M94.6 159.3L95.2 163.3')+
 r10Lock('M77.6 88.6Q75 109.2 79.4 126.1Q83.4 140.5 85.1 151.9Q90.6 166.3 85 178.6L81.1 185.4Q84.4 176.2 81.8 166.9L77.6 153.6Q73 139.8 74.2 128.5Q76.3 114.8 72.8 99.1Z',
 'M74.8 99.4Q78 113.6 76.4 126.9Q75.5 139.8 79.7 152.4L84.1 167.3Q86 174.4 82.9 181.3Q88.6 174.1 85.1 163.9L81.9 153Q77.7 139.4 78.6 129.3Q80 116.9 77.1 105.9Z',
 'M77.1 111Q77.5 121.1 76.5 126.5Q75.2 136.2 78.7 146.2L80.3 148.1Q76.7 135.4 78.4 128.6ZM82.5 157Q86.1 166.1 84.8 171.4L83.5 174.2Q85.2 166.6 82.5 157Z',
 'M77.1 129.2L77.4 133.7M83.7 163.6L84.4 167.1',h.pink);
const r10FrontDetails=
 p('M63.6 46.3Q67.8 47.5 68.2 51.8Q69.2 56.9 65.8 61.7Q67.2 55.6 64.7 52.3L62.7 49.3Z','#7366b0')+
 p('M56.3 50Q58.7 47.7 61.5 47.4L59.8 49.6Q56.5 53 56.1 57.7L54.3 61.4Q52.6 55.2 56.3 50Z','#a5a9eb')+
 p('M73.5 48.8Q79.4 49.4 81.3 54.7Q81.7 59.9 84.7 64.1Q79.8 60.4 78.6 56L77.6 52.8Z','#a2a0e9')+
 l('M57.6 49.6Q54.7 53.4 54.9 57.8M61.7 48.4Q59.6 53.4 59.8 57.2M65.7 47.7Q69 51.3 68.2 55.3M73.4 51.7Q74.7 59.2 78.3 62.9M81.7 53.9Q84.2 57.5 84.2 61.3',h.deep,.65)+
 l('M55.5 52L54.9 55.1M64.4 49L66.4 51.9M77.7 53.3L78.7 56.5M84.8 59.2L85.6 62.4',h.shine,.65)+
 l('M49 78.2Q47.4 83.4 49.4 88.6M49.7 92.8Q50.7 96.8 49.3 99.2M85.4 84Q86 88.5 84.1 93.7M84.4 100.2Q84.7 103.6 87.4 106.4',h.deep,.7)+
 l('M50.5 80.8L50.3 83.8M50.2 89.9L50.6 92M86.3 95L85.5 98.5M86.8 106.9L89.2 110.3',h.light,.75);
const hairBackR10=await classicMaterial(r10BackCap+r10BackLocks);
const hairFrontR10=await classicMaterial(bangs+faceLocks+r10FrontDetails);

// Sleeves are open cloth tubes. Rolled cuffs, tucked elbow folds and the
// turning lining are authored as one connected volume around the same arm.
const r10LeftSleeve=
 p('M53.4 92.6Q57 91.8 59.1 95.4C55.7 101.5 52.6 111.2 49.1 118.4Q45.1 126.2 37.2 132L35.4 130.3Q36.1 121.1 40.1 111.9L44.7 102.2Q49.6 100.6 51.3 96.8Z',c.navy,c.ink,.7)+
 p('M47.6 104.4L51.5 98.7L54.1 98.4Q51.6 105.1 48.3 111.8L42.3 124.2L38 129.4Q39.3 121.4 42.8 114.4Z','#302e47')+
 p('M53.6 97.5L55.5 97.2C52.6 103.2 51.2 108 47.8 113.2Q44.2 119.4 40.1 123.9Q41.4 119 44.3 113.6L48.1 104.8L51.5 98.2Z','#e4dbef')+
 p('M53.2 99.4L54.2 98.6Q52 104.7 49.5 108.4L45.8 113.6L43.8 118.4Q44.6 114.4 47.1 110L50.9 102.4Z','#fff8ff')+
 p('M47.7 111.1Q48.8 111.6 48.1 114.3Q45.5 119.4 41.9 122.2L40.8 123.1L42 120.1L45 116.5Z','#b3a3c4')+
 p('M48.6 109.9Q50.1 110.4 49.1 113.5L46.7 118.1L44.9 119.5L46.7 114.5Z','#77708e')+
 p('M41 108.9L43.3 106.4L41.9 112.6L39.2 118.8L38.2 121.7L38.7 117.2Z','#686284')+
 p('M39.5 125.3Q42.4 125 44.6 122.5L43 126Q39.4 130.1 36.7 130.8L36.7 129.1Z','#59506f')+
 l('M44.8 103.2Q40.7 111.6 38.4 119.6L36.6 130Q41.7 128.4 45.8 123.1',c.gold,.7)+
 l('M43 108L41.4 111.9M38.7 120.4L38.1 123.9M40 128.6L42.1 127.4',c.goldLight,.5)+
 p('M52.7 94.4Q54.3 91.7 56.2 92.1L58.8 94.3L57.6 96.8Q54.8 97.6 52.6 95.6Z','#c1b1d0',c.ink,.45)+
 p('M53.2 93.7L54.8 92.6L56.2 92.8L58.2 94.3L57.6 95.1Q55.3 94.5 53.8 95.2Z','#fff9ff')+
 l('M53.6 96L55.9 96.8L57.8 96',c.gold,.55)+star(54.6,98.6,2.2);
const r10RightSleeve=
 p('M87.1 107.9Q91.2 110.3 94.8 112.2C99.2 111.9 102.7 108.1 105.1 104.8Q107.5 103.4 110.4 105.5L112.8 110.6C112.4 117.7 111.2 125 109.7 131.4Q103.8 130.3 98.8 125.9L91.9 120.6Q88.7 116.8 87.1 107.9Z',c.navy,c.ink,.7)+
 p('M90.1 111.3Q92.8 114.2 95.7 114.4Q99.7 114.1 103.4 110.7L100.8 114.5Q96.1 118.8 92.6 116.9L94 120.3L91.9 119.4Z','#2e2d46')+
 p('M93.1 115.8Q97.3 117.2 101.2 113.4L104.1 111L102.6 114.3Q99.7 118 95.6 118.9L94.2 118Z','#6d6791')+
 p('M105.5 108.2Q108.4 107.3 110.6 109.2C110.4 115.3 109.4 120.6 108.5 125.9L105.3 123.8Q106.5 119.7 103.2 118.1Q101.3 116.3 103.5 113.6Z','#ddd2e9')+
 p('M106.9 109.7Q108.5 109.1 109.2 110.9L108.2 119.3L106.7 118.8Q106.7 114.2 106.9 109.7Z','#fff9ff')+
 p('M103.6 115.6L104.8 113.7L105.6 114.2L104.8 117.8L106.6 120.5L105.7 122Q102.9 120 102.4 118.2Z','#aa99be')+
 p('M103.8 117.8L106.3 118.4Q106.4 121.2 109 122.7L108.5 126.2Q104.5 124.7 102.4 121.5L101.8 119.6Z','#bcadcf')+
 p('M96.6 120.7Q100 122.3 103.5 124.9L108.2 128.1L108.9 129.8Q103.4 128.5 98.7 124.7L96 122.1Z','#514b6c')+
 p('M109.9 112.9L111.2 111.2L111.3 116.1L110.2 121.1L109 124L109.5 120.6Z','#72638c')+
 l('M105.1 107.8Q108 107.2 110.6 108.6L111.5 111.5Q110.4 121.3 108.8 129.7Q104 128.6 99.4 125',c.gold,.7)+
 l('M110.9 113.6L110.7 117.5M106.8 128.2L104.3 127M94.7 115.9L96.6 115.9',c.goldLight,.5)+
 p('M85.2 103.3Q88.2 100.7 91 102.9L92.9 106.3Q90.7 109.1 86.6 109L84.8 106.4Z','#b5a6c9',c.ink,.45)+
 p('M85.5 103.7L86.8 102.6L88.1 103.1L89.4 102.1L91 103.6L91.8 105.2L89 106.3L87.2 105.7L85.5 106.5Z','#fff7ff')+
 l('M86.9 108.5Q89.8 109.1 92.1 106.9',c.gold,.65)+
 p('M104.3 104.5L105.8 103.2L107.1 103.7L108.4 103.2L110 105.1L109.7 106.7L108 107.4L106.3 106.7L104.8 107.2Z','#eee5f6',c.ink,.45)+star(89.9,109.5,2.1);
const r10Bodice=
 p('M63.9 91.4Q67.8 94.6 72.8 93.2L76.1 91.8Q78.5 95.9 80.8 99.6L79.4 106.2L78.6 114.2Q76 117.7 72.4 119L66.4 116.9Q62.5 114.1 60.7 109.4L58.9 102.3Q59.1 98.9 62.5 96.2Z','#45415f',c.ink,.65)+
 p('M61.6 98.8Q60.1 102.7 62.2 107.1L64.9 111.6L67.6 114.3L66.6 115.9Q62.8 113.7 61 109.1L59.6 103Q59.8 100.4 61.6 98.8Z','#302d47')+
 p('M76.9 97.1L79.3 100.5L78.1 107.2L77.5 112.8L75.4 115.1L74.8 113Q77.2 107.8 76.9 104.3Z','#716c94')+
 p('M63.2 97.9Q65.8 99.2 68.9 99.9Q72.2 98.8 75.8 97.2L75.5 103.3Q73.3 105.1 69.6 108.8Q65.9 106.8 63.2 104.1Z','#ede4f4')+
 p('M63.4 99.1L65.1 100.5L65.9 103.4L68 106.5L66.7 105.9L64.6 104.3Z','#bcadcc')+
 p('M74.7 98.6L74.8 102.3L72.1 104.7L71.2 106.4L69.9 107.5L71 104.1Z','#fffaff')+
 p('M64.1 108.3Q67.7 111.7 70.3 112.1Q74.5 110.6 77.8 106.9L77.8 110.6Q74.9 114.6 71.3 115.4Q67.8 115.1 64.1 111.5Z','#322e49')+
 p('M65.5 111.7L68.1 113.4L70.8 113.8L73.6 112.8L72.2 114.3L70.4 114.8L68.3 114.3Z','#82769f')+
 p('M63.1 111.7L66.7 114.5L65.3 117.3Q61.9 119.9 58.7 120.9L57.4 118.1Z','#8c6fb5',c.ink,.5)+
 p('M62.7 113.4L64.6 114.5L62.8 116.9L59.9 118.7L59.1 118.8Z','#b593d3')+
 p('M74.7 115.4L77.2 113.9L83 117.8L81.1 122.4L73.2 119.6Z','#8f71bb',c.ink,.5)+
 p('M76.1 115.2L77.1 115.2L81.4 117.7L80.6 119.3L77.5 117.4Z','#bba0dd')+
 p('M65.2 88.7Q69.3 90.4 74.2 88.6L74.7 91.5Q70.8 94.3 65.3 91.3Z','#353147',c.ink,.5)+
 l('M66.1 90L69.2 90.8L73.4 89.8M62.8 98.3Q65.9 100.5 68.9 100.9L74.7 98.8M62.4 108.5Q65.3 114.5 71.7 117.5L77.6 113.2',c.gold,.55)+
 star(69.3,103.7,2.45)+star(69.8,114.8,2.35)+star(73.8,120,2.65);
const topBodyR10=await joinShoulderPigments(topBodySkin)+await classicMaterial(r10Bodice);
const topArmsR10=await classicMaterial(r10LeftSleeve+r10RightSleeve)+leftHand+rightHand;

const r10SkirtSides=
 p('M58.2 133.5Q54.3 140.6 51.3 152.7Q47 164.6 38 172.2L42.8 176Q53.9 167.8 58.8 154.5L64.1 136.8Z','#3a3655',c.ink,.65)+
 p('M57.5 137.5L60 137.4L56.6 150.4Q52.6 164.5 43.5 172.5L41.7 172.8Q51 162.4 53.8 150.1Z','#6d6397')+
 p('M55.7 143.4L57.2 141.3L55.9 149.1L52.5 157.1L50.8 158.9L53.6 151.6Z','#a6a0ce')+
 p('M81.4 132.8Q86.5 135.2 89.5 141.9Q95.3 155 98.4 169.2L91.3 176.1Q89.6 163.1 84.3 153.4L78.7 138.4Z','#896bb3',c.ink,.65)+
 p('M84.7 138.6Q89.3 147.1 92.6 160L95.5 168.4L93.1 171.5Q91.7 162.1 88.9 154.3L85.8 146Z','#c1a4df')+
 p('M82.6 138.8L85.7 144.6L89.3 156.7L90.7 168.6L90.6 172.6Q88.2 159.1 83.8 151.4Z','#5c487c')+
 l('M58.8 135.5Q54.1 148 52 155L40.2 172.3L43.2 174.2M83.2 135.3Q89.2 152.4 92.1 159.5L96.1 169.5L91.6 174.7',c.gold,.65);
const r10WhiteSkirt=
 p('M58.4 135.2Q70 136.9 81.9 133.4C86.2 136.7 88.1 141.8 91.8 145.8Q95 150.2 92.5 152.1L90.4 151.5Q89.7 156.1 86.9 156.7L84.5 155.8Q82.5 159.7 79.7 158.4Q76 160.9 72.8 159.2Q68 161.5 64 158.7Q60.4 160 57.7 157.7Q53.8 158.6 52.2 155.1L53.1 150.8Z','#b7a7c9',c.ink,.6)+
 p('M60.4 139.2L64.1 138.1Q62.2 145.7 60.2 150.3Q58.7 154.1 60.6 156.1L58.9 157.2Q55.1 155.8 56.8 152L59.1 146.4Z','#ede5f5')+
 p('M66.8 144.5L69.4 141.4Q67.3 149.5 67.9 153Q68.2 156 70.5 157.1L68.9 158.8Q64.1 158.5 64.6 154L65.7 149.4Z','#faf5ff')+
 p('M73.5 142.6L75.7 139.9Q74.1 148.6 75.6 153.1L77.2 156.9Q76.6 159.4 73.8 157.9Q71.5 155.8 71.9 152.7L72.6 148Z','#ded2eb')+
 p('M79.4 137.8L81.3 137.5Q80.9 143.9 83.6 149.1L85.1 152.6Q84.7 155 82.9 156.8L81.1 157Q81.7 153.1 79.7 149.9L78.4 145.4Z','#fff8ff')+
 p('M84.1 139.5Q86.1 140.6 87.6 143.6L91.4 149.1Q92 150.7 90.6 151.2L89.5 150Q88.8 147.3 85.7 144.9Z','#eee7f5')+
 p('M80.1 141.9Q79.4 145.4 81.8 149.9L83.2 153.4L82.1 155.6Q81.7 152.3 79.6 149.6L78.1 146.7Z','#b39fc5')+
 p('M76.2 147.4L77.3 145.8Q76.5 151.8 78.6 155.5L79.5 156.8L78.3 157.8Q75.9 155.6 75.7 152.5Z','#9380ac')+
 p('M70.8 150.6L71.7 148.2L71 153.8L72.1 157.9L70.9 158.1L69.9 155.8Z','#9e8db3')+
 l('M57.8 155.9Q58.8 157.2 60.1 157.1M65.4 157.4L67.8 158.4M73.4 157.8L75.3 158.4M83 155.3L84.3 154.1M88.4 151.9L89.2 150.3','#fffaff',.6);
const r10NavyPanel=
 p('M59.4 132.4Q70.1 135.3 81.4 131.6L83.2 138.2Q80.1 142.6 75.3 145.8L64.8 155.4Q58.6 154.3 52.7 150.4Q54.1 141.2 59.4 132.4Z','#45425f',c.ink,.7)+
 p('M60.4 135.2Q64.1 137.1 67.6 136.9L65.1 140.1Q59.3 144.8 57.2 149.8L55 149.4Q57.3 141.3 60.4 135.2Z','#302e47')+
 p('M77.2 135.2L80.4 134.3L81.1 137.7Q78 140.6 73.9 142.8L67 149.6Q69.8 143.6 73.2 140.3Z','#6a719f')+
 p('M78.7 137.1L79.8 136.6L78.7 138.3L74.6 140.9L72.8 142.8L74.1 140.4Z','#a4abd7')+
 p('M64.8 138.9L66.7 137.7L65.7 139.8L62.6 143.4L61.4 145.9L60.9 145.6Q61.6 142.3 64.8 138.9Z','#716a8e')+
 l('M58.4 134.6Q62.4 136.3 66.3 136.4M74.5 135.7Q78.1 134.9 81 133.3','#9b866d',.65)+
 l('M54.1 149.8Q59.2 153.3 64.6 154.5L74.4 145.5L82.1 138.5',c.gold,.65)+
 l('M56.1 151.2L59.3 152.8M66.9 151.8L69 149.8M77.5 142.5L79.2 141',c.goldLight,.45)+
 l('M60.1 136.4Q63.4 145.6 70.1 142.9Q75.1 140.8 80.3 135.1','#6f5942',1.2)+
 l('M60 135.9Q63.4 145.1 70.1 142.4Q75.1 140.3 80.1 134.7',c.goldLight,.55)+
 l('M58.3 138.2Q54.9 151 47.2 163.6L44.1 169.2',c.gold,.8)+
 star(80.7,136.4,2.9)+star(58.8,136,1.9)+star(43.7,170.8,2.8)+star(92.1,174.2,2.6);
const bottomR10=await classicMaterial(r10SkirtSides+r10WhiteSkirt+r10NavyPanel);

const r10Tail=
 p('M80 151C95.3 156.7 100.8 173.2 88.2 183.8Q78.4 191.4 66.8 185.6C55.5 180.7 48.9 185.6 49.1 194.3Q49.6 199.2 53.1 200.4L56.8 200.9L55.7 202.2L58.4 202Q54.7 204.6 51.8 204L52.7 205Q46 205.4 43.9 200.8L42.8 201.5L42.9 198.2Q39.4 187.5 46.6 179.9C51.3 175 57 175 61.5 178.1Q71.4 184.1 80.6 178.1C90.4 171.9 84 161.4 76.3 157.6Z','#a67bc6',h.ink,.65)+
 p('M78.2 153Q90.6 157 92.6 166.4Q94.3 175.1 86.2 181.6Q78.8 188.2 69.4 184.8L64.4 181.3Q74.9 185.4 83 179.7Q92.3 172.6 86.6 162.9L79.4 158.7Z','#624980')+
 p('M80 155Q90.8 159.7 91.1 168.8Q90.1 174.5 85.5 178.5L82.5 179.1Q88.9 173.1 87.4 166Q85.5 160.7 79 158Z','#8a92d4')+
 p('M84 160.4L86.4 161.8L88.2 165.2L88 167.6L86.7 165.4L85 163.3Z','#b8b5ec')+
 p('M80.9 181.2Q75.7 185.3 68.8 181.9L62 177.8L59.5 177.6Q64.3 178.9 67 182.3L70.8 184.7Q76.7 186.1 80.9 181.2Z','#c69de1')+
 p('M60.9 179.1Q53.5 175.8 48.3 181.9Q42.2 188 45.1 196Q47.2 202.1 53.2 203.2L49.1 203.6Q43.3 202.2 42.7 195.4Q40.8 185.9 47.9 180.9Q54 175.2 60.9 179.1Z','#80569d')+
 p('M56.4 180.2Q49.4 180.3 47.1 186.2L45.7 191L46.7 193.9Q45.7 184.4 52.5 182.2L56.4 181.3Z','#d1a8e7')+
 p('M46.2 188.1L47.3 185.7L48.2 185.2L47.3 189.5L48.1 191.8L46.7 191.2Z','#b681c8')+
 p('M46.4 194.4L47.8 197.3L50.3 198.9L49.5 199.1L51.1 200.6L53.5 201.2L51.4 201.9L48.8 200.8L46.7 198.3Z','#ddb3e6')+
 p('M49.7 199.4L51.2 199.8L52.4 201L54.4 201.6L52.6 202.1L51 201.4Z','#f2cdec')+
 l('M87 166.7L87.3 169.5M81 180L78.6 181.5M51.7 181.9L49.8 183.4M46.8 194.4L47.5 196.3','#dfc3ef',.55);
const back=await classicMaterial(r10Tail);

// R11 uses authored broad turning faces and native-scale curved pressure folds.
// Gradients are local cloth/fur planes, not a repeating texture or a global
// brightness field; small dark/bright facets still define each physical fold.
async function clothPlane(markup){
 const {data,info}=await sharp(Buffer.from(doc(markup))).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 for(let i=3;i<data.length;i+=4)data[i]=data[i]>128?255:0;
 return inside(await toPixelSvg(await sharp(data,{raw:info}).png().toBuffer()));
}
const r11Defs=`<defs>
 <linearGradient id="gemini-r11-left-cloth" gradientUnits="userSpaceOnUse" x1="36" y1="114" x2="55" y2="117"><stop stop-color="#242238"/><stop offset=".24" stop-color="#49405e"/><stop offset=".48" stop-color="#777095"/><stop offset=".69" stop-color="#4e4569"/><stop offset="1" stop-color="#29263f"/></linearGradient>
 <linearGradient id="gemini-r11-right-cloth" gradientUnits="userSpaceOnUse" x1="94" y1="115" x2="112" y2="122"><stop stop-color="#242238"/><stop offset=".28" stop-color="#53496f"/><stop offset=".52" stop-color="#776d94"/><stop offset=".73" stop-color="#4c435f"/><stop offset="1" stop-color="#28253c"/></linearGradient>
 <linearGradient id="gemini-r11-white-left" gradientUnits="userSpaceOnUse" x1="53" y1="96" x2="40" y2="125"><stop stop-color="#d2c2df"/><stop offset=".17" stop-color="#fff8ff"/><stop offset=".34" stop-color="#e4d9ef"/><stop offset=".49" stop-color="#a897bd"/><stop offset=".64" stop-color="#d8cbe6"/><stop offset=".77" stop-color="#fff9ff"/><stop offset="1" stop-color="#a18db5"/></linearGradient>
 <linearGradient id="gemini-r11-white-right" gradientUnits="userSpaceOnUse" x1="106" y1="105" x2="108" y2="127"><stop stop-color="#cdbbdc"/><stop offset=".19" stop-color="#fff8ff"/><stop offset=".43" stop-color="#dfd2eb"/><stop offset=".63" stop-color="#aa96bf"/><stop offset=".83" stop-color="#eee3f4"/><stop offset="1" stop-color="#bba7d0"/></linearGradient>
 <linearGradient id="gemini-r11-gold-roll" gradientUnits="userSpaceOnUse" x1="0" y1="103" x2="0" y2="131"><stop stop-color="#e7d39b"/><stop offset=".12" stop-color="#b79c69"/><stop offset=".32" stop-color="#796447"/><stop offset=".58" stop-color="#5c4b3d"/><stop offset=".75" stop-color="#a58d61"/><stop offset=".9" stop-color="#eed79a"/><stop offset="1" stop-color="#9b8259"/></linearGradient>
 <linearGradient id="gemini-r11-chest" gradientUnits="userSpaceOnUse" x1="59" y1="99" x2="80" y2="104"><stop stop-color="#242337"/><stop offset=".28" stop-color="#514966"/><stop offset=".46" stop-color="#77708f"/><stop offset=".65" stop-color="#49425f"/><stop offset="1" stop-color="#29263d"/></linearGradient>
 <linearGradient id="gemini-r11-white-inset" gradientUnits="userSpaceOnUse" x1="63" y1="98" x2="75" y2="104"><stop stop-color="#a995b7"/><stop offset=".2" stop-color="#e6daef"/><stop offset=".48" stop-color="#fffaff"/><stop offset=".73" stop-color="#d3c3df"/><stop offset="1" stop-color="#a28db2"/></linearGradient>
 <linearGradient id="gemini-r11-white-roll" gradientUnits="userSpaceOnUse" x1="62" y1="148" x2="84" y2="154"><stop stop-color="#9883aa"/><stop offset=".12" stop-color="#e1d2eb"/><stop offset=".28" stop-color="#fff8ff"/><stop offset=".43" stop-color="#bca8cf"/><stop offset=".57" stop-color="#8e789f"/><stop offset=".75" stop-color="#ece1f4"/><stop offset=".88" stop-color="#fff9ff"/><stop offset="1" stop-color="#b5a1c7"/></linearGradient>
 <linearGradient id="gemini-r11-navy-roll" gradientUnits="userSpaceOnUse" x1="55" y1="140" x2="81" y2="146"><stop stop-color="#292639"/><stop offset=".19" stop-color="#4d4665"/><stop offset=".36" stop-color="#797399"/><stop offset=".52" stop-color="#4d4768"/><stop offset=".73" stop-color="#2d2941"/><stop offset=".9" stop-color="#5e5f83"/><stop offset="1" stop-color="#39334c"/></linearGradient>
 <linearGradient id="gemini-r11-hair-mass" gradientUnits="userSpaceOnUse" x1="50" y1="69" x2="67" y2="174"><stop stop-color="#8893d8"/><stop offset=".36" stop-color="#8b75c5"/><stop offset=".65" stop-color="#b087d5"/><stop offset="1" stop-color="#ce9ce1"/></linearGradient>
 </defs>`;
const r11SleevePressure=
 p('M49.7 106.2Q48.8 110.4 45.8 114.9L42.2 119.5Q45.1 115.8 45.3 113.1L47.5 109.6Z','#2b2940')+
 p('M48.6 107.4L49.2 107Q48.3 112.1 45.8 114.9L43.7 116.1Q46.2 111.8 48.6 107.4Z','#817495')+
 p('M53.2 95.4Q55.3 96.1 57.3 95.6L57.5 97.1L55.5 98.1L53.7 97.4Z','#81708f')+
 p('M92.1 114.7Q95.5 116.2 98.8 112.9L98.2 115.7Q95.8 118.9 93.4 118L91.4 116.3Z','#29273c')+
 p('M97.6 117.2Q99.4 115.6 101.8 112.8L102.9 113.4Q101.4 116.2 99.5 118.4L97.9 121.5L96.7 120.9Z','#70638b')+
 p('M104.9 118.9Q106.8 121.1 108.8 121.8L108.4 125.9L106.6 124.9Q105.8 122.9 104.1 121.9Z','#9f8aad')+
 p('M38.9 126.2Q41.4 125.8 43 124.1L42.3 126L39.6 128.5L37.3 129.6Z','#615375')+
 p('M106 106.8L108.1 107.4L109.7 106.4L110.7 108.6L109.1 109.4L107.6 108.9L106.1 109Z','#b8a6c9');
const r11LeftSleeve=r10LeftSleeve
 .replace('fill="'+c.navy+'"','fill="url(#gemini-r11-left-cloth)"')
 .replaceAll('fill="#fff8ff"','fill="url(#gemini-r11-white-left)"')
 .replaceAll('fill="#e4dbef"','fill="url(#gemini-r11-white-left)"')
 .replaceAll('stroke="'+c.gold+'"','stroke="url(#gemini-r11-gold-roll)"');
const r11RightSleeve=r10RightSleeve
 .replace('fill="'+c.navy+'"','fill="url(#gemini-r11-right-cloth)"')
 .replaceAll('fill="#fff9ff"','fill="url(#gemini-r11-white-right)"')
 .replaceAll('fill="#ddd2e9"','fill="url(#gemini-r11-white-right)"')
 .replaceAll('stroke="'+c.gold+'"','stroke="url(#gemini-r11-gold-roll)"');
const r11Inset=
 p('M63.1 97.5Q65.2 98.1 68.7 99.4L75.8 96.5L75.1 101.8L70.4 105.3L67.8 104.5L64.1 103.3Z','url(#gemini-r11-white-inset)')+
 p('M63.7 98.8L65 99.6L65.6 102L68 103.7L67.1 103.5L64.7 102.6Z','#b8a6c6')+
 p('M73.7 98.2L74.5 97.6L74.3 100.7L72.5 102.4L71.6 102.8Z','#fff9ff')+
 p('M62 105.8Q65 108.4 67.9 109.7L70.5 110.6L74.1 109Q71.5 112 69.7 112.3Q65.9 111 62.9 108.9Z','#2c293e')+
 p('M63 106.8Q65 108.7 67.9 109.7L67 110.2L64.8 109.3Z','#8d80a2')+
 p('M75.8 103.7L77.1 102.4L76.7 106.6L75.4 109.2L74.5 109.2Z','#6c6084')+
 star(69.3,103.5,2.15);
const r11Bodice=r10Bodice
 .replace(star(69.3,103.7,2.45),'')
 .replace('fill="#45415f"','fill="url(#gemini-r11-chest)"')
 // Replace the old shield-like white insert as a whole, not just its outline.
 .replace(/<path\b[^>]*d="M63\.2 97\.9[^"]*"[^>]*\/>/,'')
 .replace(/<path\b[^>]*d="M63\.4 99\.1[^"]*"[^>]*\/>/,'')
 .replace(/<path\b[^>]*d="M74\.7 98\.6[^"]*"[^>]*\/>/,'');
const topBodyR11=await joinShoulderPigments(topBodySkin)+await clothPlane(r11Defs+r11Bodice+r11Inset);
const topArmsR11=await clothPlane(r11Defs+r11LeftSleeve+r11RightSleeve+r11SleevePressure)+leftHand+rightHand;
const r11WhiteSkirt=r10WhiteSkirt
 .replaceAll('fill="#fff8ff"','fill="url(#gemini-r11-white-roll)"')
 .replaceAll('fill="#ede5f5"','fill="url(#gemini-r11-white-roll)"')
 .replaceAll('fill="#faf5ff"','fill="url(#gemini-r11-white-roll)"');
const r11SkirtPressure=
 p('M77.9 140.7Q77 145.4 79.7 150.2L81.8 154.8L80.6 156.5Q80.5 152.5 77.7 149.3L76.8 145.6Z','#9d86b3')+
 p('M68.1 151.5L69.2 149.3Q68.6 153.2 70 155.6L69.3 157.3L68.3 156Z','#a68fb7')+
 p('M84.6 141.3Q88.4 145.1 90 149.8L89.3 150.5Q87.7 146.6 85 145.3Z','#c3b1d4')+
 p('M59.4 136.4L61 134.9L63.9 136.1L62.8 139.5L61.2 141.8L60.9 139.7Z','#696183')+
 p('M79.7 135.5L81.3 134.6L81.7 138L80.1 139.5L78.9 139.1Z','#5a526e');
const bottomR11=await clothPlane(r11Defs+r10SkirtSides+r11WhiteSkirt+r10NavyPanel.replace('fill="#45425f"','fill="url(#gemini-r11-navy-roll)"')+r11SkirtPressure);

// Broad primary curl groups fan into unequal smaller locks. Deep roots and
// shaded return valleys supply volume before the fine strands are laid over.
const r11HairMasses=
 p('M51.1 61Q47.9 78.9 50.6 92.7C53.1 105 45.9 113.7 42.5 120.3C38.1 128.1 44.8 135.1 43.5 143Q42.1 153 34.4 162L39.6 168.5Q51.9 163.6 52.2 153.3L53.3 140.7Q57.9 132.3 55.2 122.9L54.4 116.1C61.1 103 57.2 87.1 59.5 73Z','url(#gemini-r11-hair-mass)',h.ink,.7)+
 p('M47.5 86.9Q50.9 100.4 46.1 108.1L40.5 119.3Q36.4 127.8 40.6 136.2L43.4 140.3Q41.6 134.1 42.7 130.8Q44.8 125.1 49.9 121Q55.2 112.3 53 104.5Z','#594477')+
 p('M42.1 141.7Q42.8 150.6 37.9 158.2L36.1 162.6L39.4 165.7Q47.4 159.9 48.2 153.3L47.7 147.1Q46.6 156.3 40.8 159.1L40 157.4Q43.8 149.7 42.1 141.7Z','#806099')+
 p('M53.1 78.5Q50.2 91.6 52.3 99.3Q53.9 109 48.1 117.2L44.5 121.4Q47.9 115.8 48.2 111.8L49.6 102Q47.9 90.8 53.1 78.5Z','#aaa3e8')+
 p('M46.7 126Q44.1 132.2 47.6 139L48.1 144Q51.1 137.2 49 131.5Z','#c5a4e0')+
 p('M86.1 65.2Q95.8 78.1 93 93.7Q91 102.8 99.6 113.2C107.2 121 105.9 132.7 102.6 140.7Q100.5 147.9 105.7 154.9Q110.3 169.7 99.6 180.4L94.1 176.9Q97.8 168.7 92.8 160.7Q86.8 150.9 88.7 140.2L91.2 127.1Q92.2 120.8 85.3 109.4Q80 97.3 82 81.3Z','url(#gemini-r11-hair-mass)',h.ink,.7)+
 p('M89 88.1Q87.1 100.4 94.7 110.1Q103.5 119.6 100.7 129L98.5 135.1Q98.2 126.1 92.9 121.9Q84.4 111.8 84.6 103.3Z','#584477')+
 p('M96.5 141.3Q92.9 148 98 155.7Q104.7 166.4 98.3 175.9L95.7 175.8Q98.4 168.4 93.9 161Q88.4 151.2 91.2 143.9Z','#79558f')+
 p('M90.7 79.6Q93.3 89.2 90.4 96.8Q89.9 104.3 96.5 111.4L98.3 111.6Q93 104.3 92.8 98.3Q96.3 86.9 90.7 79.6Z','#aba8e5')+
 p('M100.8 123.1Q102 128.7 99.6 134.5L98.2 138.2Q101.3 135 102.1 130.4Z','#d3b5e9');
const r11RootCrown=
 p('M66.9 44.6Q72.9 45.8 72.9 51.6L71.6 57.9Q71.8 50.9 68.2 48.1Z','#514173')+
 p('M54.7 51.4Q58.1 47.6 61.6 47.4L60.5 49.8Q57.5 52.7 56.6 55.9L54.3 57.5Q53.9 54.1 54.7 51.4Z','#cbc5f5')+
 p('M77.8 52Q81.6 53 83.5 57.1L84.2 61.9L82.8 61.1Q80.4 55.1 77.8 52Z','#b9b6f0');
const r11CurlTurnDefs="<defs><linearGradient id=\"gemini-r11-left-curl-turn\" gradientUnits=\"userSpaceOnUse\" x1=\"35\" y1=\"0\" x2=\"56\" y2=\"0\"><stop stop-color=\"#69528c\"/><stop offset=\".2\" stop-color=\"#9a80c2\"/><stop offset=\".45\" stop-color=\"#d4b0e9\"/><stop offset=\".7\" stop-color=\"#a380c6\"/><stop offset=\".87\" stop-color=\"#8463aa\"/><stop offset=\"1\" stop-color=\"#5b467d\"/></linearGradient><linearGradient id=\"gemini-r11-right-curl-turn\" gradientUnits=\"userSpaceOnUse\" x1=\"89\" y1=\"0\" x2=\"106\" y2=\"0\"><stop stop-color=\"#57406f\"/><stop offset=\".3\" stop-color=\"#9570ba\"/><stop offset=\".5\" stop-color=\"#c2a0dd\"/><stop offset=\".7\" stop-color=\"#aa82cd\"/><stop offset=\".85\" stop-color=\"#806096\"/><stop offset=\"1\" stop-color=\"#56436f\"/></linearGradient></defs>";
const hairBackR11=await clothPlane(r11Defs+r11CurlTurnDefs+r10BackCap+r11HairMasses.replace('fill="url(#gemini-r11-hair-mass)"','fill="url(#gemini-r11-left-curl-turn)"').replace('fill="url(#gemini-r11-hair-mass)"','fill="url(#gemini-r11-right-curl-turn)"')+r10BackLocks);
const hairFrontR11=await clothPlane(bangs+faceLocks+r10FrontDetails+r11RootCrown);

// R12: clear primary silhouettes, fold valleys and sparse bright crests.
// All pigment faces are deliberately drawn before native-scale rendering;
// no gradient/blur field or random texture supplies the layer separation.
const clearSvg=markup=>'<g shape-rendering="crispEdges">'+markup+'</g>';
const r12LeftSleeve=r11LeftSleeve
 .replaceAll('fill="url(#gemini-r11-left-cloth)"','fill="#4c4565"')
 .replaceAll('fill="url(#gemini-r11-white-left)"','fill="#bca9cd"')
 .replaceAll('stroke="url(#gemini-r11-gold-roll)"','stroke="#9e865b"');
const r12RightSleeve=r11RightSleeve
 .replaceAll('fill="url(#gemini-r11-right-cloth)"','fill="#49415e"')
 .replaceAll('fill="url(#gemini-r11-white-right)"','fill="#bca8ce"')
 .replaceAll('stroke="url(#gemini-r11-gold-roll)"','stroke="#9e865b"');
const r12SleeveFaces=
 p('M51.4 98.4L53.2 96.7L53.7 98.4Q51 103.4 48.7 107.3L46.7 109.7Q47.6 105.5 49.5 102.7Z','#776b91')+
 p('M52.3 99Q54 98.1 54.3 98.7L52.3 103Q50.9 106.2 49.6 107.2L49.5 105.1Z','#fff7ff')+
 p('M48.3 107.3L49 106.5Q47.8 112.2 44.4 115.9L42.2 119.6Q42.4 116.4 45.5 112.5Z','#7e678f')+
 p('M45.4 115.8Q46.3 114.6 46.4 116.1L43 121.1L41.2 122.6L42 119.6Z','#eee6f5')+
 p('M41 122.2Q40.9 125.1 38.4 128.3L36.8 129.6L37.6 125.5Z','#6c597e')+
 p('M39 127.7L40.5 126.7L41.7 126.4L39.2 128.7L37.8 129.4Z','#c5b1cf')+
 p('M52.4 95.3Q55.8 93.9 58.9 95.1L58.9 97.4Q55.4 99.1 52.1 97Z','#81708d',c.ink,.45)+
 p('M52.9 95.4Q55.8 94.7 58.1 95.8L57.8 96.6L55.9 96.1L53.4 96.7Z','#f7edf8')+
 p('M93.3 113.9Q95 115.3 98.3 112.8L100.8 110.5L102.2 110.8Q100.6 114.2 97.2 116.1L94.5 117.1Z','#766589')+
 p('M91.5 115.3Q94 116.9 96.3 115.7L96.8 117.6Q94.3 119.6 92.6 117.8Z','#252439')+
 p('M97.7 119Q99.5 117.5 101.8 113.9L103.7 113.3L102.7 116.1L100.2 119.1L99.3 121.7Z','#9380a4')+
 p('M106.1 110Q108.4 109.1 109.2 110.1L108.9 114.9L107.2 116L106.5 114.2Z','#fff4ff')+
 p('M104.7 115.1L106.4 114.4L105.9 118.4L107.5 120.7L106.1 122.2L103.5 119.5Z','#8d759e')+
 p('M104.1 118.9Q105.6 118.4 106.5 120.1L108.3 122.2L108.1 124.7L106.5 123.9L104.7 121.8Z','#e7dcef')+
 p('M102.4 122.1Q105.4 124.8 108.4 125.6L108.3 127.7Q103.9 126.4 101.6 123.5Z','#6c587f')+
 p('M104.1 106.4Q106.9 104.5 110.3 106.2L111 108Q107.8 110.4 104.8 108.4Z','#9c88ae',c.ink,.4)+
 p('M104.8 106.6L106.1 105.8L108.1 106L109.6 106.5L109.8 107.2L108.2 107.5L106.6 106.9L105.4 107.4Z','#fff7ff')+
 l('M38.1 120.3L37.6 123.2M41.3 127.4L43 126M110.5 112.1L110.3 114.3M107.4 128.1L105.5 127.4','#e7d19b',.6);
const r12Bodice=r11Bodice
 .replaceAll('fill="url(#gemini-r11-chest)"','fill="#48425f"');
const r12ChestFaces=
 p('M61.6 99.3Q60.8 102.9 63.5 107.5L66.1 110L67.7 112.7L65.8 112.6Q61.6 109.9 60.6 105.4L60.3 102.1Z','#29263c')+
 p('M64.5 95.6L66.5 96.8L67.8 99.1L65.1 100.6L63.8 100.1Z','#817294')+
 p('M75.6 97.5L77.4 98.8L77.3 103L76.4 106L74.8 107L74.8 104.2Z','#75678a')+
 p('M63.1 97.5Q65.2 98.1 68.7 99.4L75.8 96.5L75.1 101.8L70.4 105.3L67.8 104.5L64.1 103.3Z','#d3c2df')+
 p('M64.3 98.9L66.4 100.2L66.9 102L68.8 103.3L67.3 103.6L64.9 102.2Z','#a58daf')+
 p('M70 100.2L73.9 98.3L73.9 100.4L71 102.9L69.8 103.2Z','#fff8ff')+
 p('M64.8 108.5Q67.8 111.4 70.4 111.6L73.7 110.8L72.7 112.8L70.1 113.7L67.2 112.5Z','#262337')+
 p('M67.3 112.7L69.1 113.8L71.4 113.8L72.8 113.1L72.3 114.3L70.4 114.9L68.4 114.2Z','#8b769d')+
 star(69.3,103.5,2.15);
const topBodyR12=await joinShoulderPigments(topBodySkin)+clearSvg(r12Bodice+r12ChestFaces);
const topArmsR12=clearSvg(r12LeftSleeve+r12RightSleeve+r12SleeveFaces)+leftHand+rightHand;
const r12WhiteSkirt=r11WhiteSkirt.replaceAll('fill="url(#gemini-r11-white-roll)"','fill="#d7c4e3"');
const r12PleatFaces=
 p('M64.9 146.7L66.5 145.5Q65.1 150.5 65.8 154.4L67.1 157.8L65.8 158.3L64.3 156.3L64 152.3Z','#957da7')+
 p('M66.7 150.8L67.5 149L67.3 154.4L68.3 156.8L67.7 157.2L66.4 155.7Z','#fff7ff')+
 p('M72.4 148.7L73.7 146.4L73 152.4L74.5 156.3L73.5 157.7L72.1 155.6Z','#ab91ba')+
 p('M77.9 142.3L79.4 140.2Q78.9 146.8 81.5 151.8L83.1 155.8L81.8 157Q81.3 152.9 78.8 150.2L77.5 146.7Z','#8e719f')+
 p('M80.8 142.2L82 141.3L82.2 145.1L84.2 149.7L84.4 152.4L83.2 152L81.4 148.2Z','#fff8ff')+
 p('M85.5 143.2L87 143.4L90.1 148.3L90.3 150.2L89.2 149.8L87.4 146.7Z','#f8effa')+
 p('M86.8 149.8L88.2 150.7L88.4 153.2L87 154.4L85.7 154.5L86.4 152.9Z','#a087b1')+
 p('M58.2 154.9Q61.3 156.5 64.4 155.9L66 154.9L65.2 157.1L62.4 157.8L59.1 157.1Z','#9c80ac');
const r12NavyPanel=r10NavyPanel.replace('fill="#45425f"','fill="#37324e"');
const r12NavyFaces=
 p('M60.1 137.1L62.2 135.7L64.6 137L63.1 140.7L59.4 144.8L57.8 148.4L56.4 149.2Q57.1 143.1 60.1 137.1Z','#221f35')+
 p('M73.7 137.2L78.9 135.5L79.7 136.8L77.1 139.6L72.5 141.8L69.1 145.6L67.4 146.5L69.1 142.2Z','#69618e')+
 p('M74.6 138.2L77 137.3L76.6 138.4L73 140.6L71.7 141L72.7 139.3Z','#b2a7ce')+
 p('M56.4 149.4Q60.4 152.3 64.1 153.3L68.1 149.9L67.8 152.1L64.9 155Q59.7 154.2 54.7 151Z','#29243c')+
 l('M58.6 151.9L61.2 153M68.6 150L70.4 148.4M78 141.6L80 139.9','#e2c78e',.55);
const bottomR12=clearSvg(r10SkirtSides+r12WhiteSkirt+r12PleatFaces+r12NavyPanel+r12NavyFaces);

const r12HairMass=r11HairMasses.replace('fill="url(#gemini-r11-hair-mass)"','fill="#8d73bc"').replace('fill="url(#gemini-r11-hair-mass)"','fill="#9e79c8"');
const r12HairFaces=
 p('M50.8 84.4Q49.8 94.3 51.9 99.9Q53.1 108.7 46.2 116.5L43.1 118Q47.7 111.2 47.6 106.5L46.9 96.6Z','#b5afe8')+
 p('M50 91Q51 95.8 50.1 99.1L48.4 101L48.4 97.8Z','#e8ddf7')+
 p('M45.4 114.9Q40 120.8 42.2 128.7L43.7 133.6L42.4 136Q38.2 129.2 40 122.7L42.3 117.3Z','#5e447f')+
 p('M47 127.9Q45.3 134.5 48.5 140.4L49 143.7L47.9 146Q47.3 141.7 44.7 138.6L43.9 134.8Z','#d0b0e7')+
 p('M43.4 144.1Q45.7 151.3 40.4 158.8L37.4 162.1L39.7 163.3Q46.9 158.5 47.4 151.7L46.8 147.5Z','#a17fc4')+
 p('M90.4 82.1Q93.3 90.3 90.4 97.4Q90.4 105.6 96.5 112L98.4 112.6Q94.2 106.2 94 101Q97.2 92.3 93.3 85.7Z','#b3a6e5')+
 p('M94.5 106.2Q103.9 114.8 102.5 123.4L100.3 128.8L99.1 130.3Q100.9 121.6 96.2 116.3L92.2 111.7Z','#634781')+
 p('M100.1 124Q103 129.4 99.8 136.5L97.3 140.6L96.4 138.4Q99.6 132.8 98.3 128.3Z','#d9b6eb')+
 p('M95 143.3Q91.9 150.1 97 157.9L98.8 163.2L98.6 168.2Q95.7 166.5 94.8 162.1L91.4 154.6Q89.1 149.4 92.3 144.5Z','#715189')+
 p('M98.6 151.8Q103 159.3 101.2 168.4L98.6 173.7L96.8 175.3Q99.2 167.5 97.4 162.2L95.5 157.8Z','#c9a1e1');
const r12OuterLocks=
 p('M45 107Q32 116 30 128C28.9 136 35.3 141 31.8 150L28.9 154Q31 148 27.6 140C20 129 29 116 39.5 111Z','#9383ce',h.ink,.6)+
 p('M35.2 117Q27.4 125.8 29.6 132L31.2 135.2L30.8 138Q26 132.9 27.8 126.7L31.2 120.8Z','#c8b9ee')+
 p('M29.6 137.4L32.4 140.6L32.4 144.8L31.3 147.5Q32.1 141.7 29.6 137.4Z','#67518c')+
 p('M49 139Q46 151 45 161Q44.7 168.8 49 175L47.7 179Q44 177 42.9 170.5C39.4 159 47 149 47 143Z','#b190d6',h.ink,.55)+
 p('M44.7 159.7Q43.9 167.4 47.2 172.4L48 175.5L46.5 174.6Q43 170.4 43.3 164.7Z','#dbbcec')+
 p('M98 109C111 116 114 130 108 139Q103 147 108 156L110 161Q103 159 102 153Q100 147 105 138C112 128 108 119 99 115Z','#a889d3',h.ink,.6)+
 p('M107.5 121Q111.7 129.1 106.9 136.7L105.4 139.5L104.8 137.3Q110.3 129.4 107.5 121Z','#d0b0e8')+
 p('M98 149Q104 159 99 170Q94 179 87 183Q95 173 93 163L91 156Z','#c69bdf',h.ink,.55)+
 p('M96.5 157Q100.4 165.1 95.7 172.9L92.7 177L91.3 177.9Q97.6 167.9 95.4 162Z','#e0baed');
const hairBackR12=clearSvg(r10BackCap+r12HairMass+r12HairFaces+r12OuterLocks);
const hairCrown=g('review-rolled-buns-and-cowlick',
 p('M52.5 54.4Q51 49.3 46.5 51.1Q41.6 52.8 41.9 58.5Q41.9 63.4 46.1 66L48.8 64.3Q44.9 62.1 46.5 58.9Q48.3 56.7 52.4 57.5Z','#6062a3','#3d385f',.6)+
 p('M49.6 52.6Q45.7 52.3 43.9 56.3L43.5 59L44.6 60.3Q45 55.9 48.1 54.9L50.8 54.8Z','#a7b2ef')+
 p('M48.3 55.6Q46.3 56.3 45.2 59.5L46.1 62.4L47.2 62.1Q46.5 58.8 49.8 57Z','#7d82c7')+
 p('M87.8 53.8Q87.4 49.5 91.9 47.9Q96.8 47.6 99.1 52.7Q101.3 58.1 97.1 62.5L94.3 64.6L92.8 61.8Q96.6 58.8 94.9 55.3Q93 53 89.9 55.9Z','#6662a4','#40365f',.6)+
 p('M91.2 49.6Q95.8 48.8 97.8 54.2L98 56.5L97 57.3Q96.7 53 93.6 52.1L91 52.1Z','#a6b2ec')+
 p('M94.1 52.8Q96.9 54.4 96.6 57.6L95.5 59.5L94.6 58.6Q96 55.8 92.6 54.1Z','#8c86ca')+
 p('M68.2 46.8Q63.6 40.4 64.6 35.2Q66.1 28.2 74.2 29.6L76.1 31Q68.9 29.7 67.8 35.7Q67 41.1 71.4 45.2Z','#888ed0','#433a66',.6)+
 l('M66.6 34.4Q65.3 39.1 68.5 43.6','#b9c5f0',.6));
const blueFrontStrands=g('review-blue-front-strands',
 p('M54.1 52.9Q56.2 49 60.3 47.9L61.6 48.9Q57.6 51.1 56.5 55.3L55.2 60.7L54.4 62Q53.7 57.1 54.1 52.9Z','#9baee9')+
 p('M65.1 46.4Q68.6 48.3 69.5 52.5Q69.8 56.2 68.3 59.1L67.4 59.9Q68.2 55 66.1 51.6L64.1 48.7Z','#98a5e4')+
 p('M74.3 50.2Q76.1 52.2 76.9 56.4Q78.1 60.1 80.4 62.4L80.7 64L79.3 63.2Q75.6 60.6 74.7 56.9L73.4 53.2Z','#acb9ee')+
 p('M49.4 77.2Q49 82 50.1 87.4L51 90.7L51.1 92.7L50.5 92.1Q48.8 88.8 48.3 83.6L48.5 78.7Z','#a49bdd')+
 p('M86.4 82.6Q87.5 86.3 86 91.9L85.2 96.9L84.8 95.2Q84.8 91.9 85.2 89Z','#8797df')+
 l('M56.6 52.2L58.1 50.6M67.2 51.4L68.4 54.1M76.4 56.2L77.5 58.7','#d0d6f6',.55));
const crownAtEarRoots=g('crown-at-ear-roots',
 p('M55.8 46.8L57.8 47.4Q55.9 49 54.3 50.7Q52.4 52.6 51 55.6L49.5 57.2Q49.7 53.5 51.6 50.9Q53.4 48.5 55.8 46.8Z','#515586')+
 p('M54.7 49.9Q56.5 48.7 58 48.1Q56.2 50.4 54.1 52.4L51.9 55.1L52 52.7Z','#8295d0')+
 p('M82.4 47.7Q84 47.9 85.2 49.3Q86.6 50.6 87.1 52.7L86.5 54.5Q85.7 52.4 83.8 51.5L82.1 49.9Z','#515586')+
 p('M83.5 49.5Q85.1 50.2 85.5 51.6L86.2 53.6L85.3 53.2Q84.5 51.5 83 50.7Z','#8895d3')+
 p('M89.6 50.1Q91.6 50.2 93.5 52.6L93.1 54.2Q91.4 52.7 89.6 52.3L87.9 51.5Z','#5e65a0'));
const cheekLockLastTurn=
 p('M50.8 84.8Q51.9 88.6 52.1 92.9Q52.4 96.4 51.4 98.4L50 100.1L50.4 98Q51.1 94.7 50.3 90.5L49.7 87.6Z','#494b7d')+
 p('M49.9 95.8L50.6 96.1L50.3 98L49.5 99.6L48.5 100.3L49 98.8Z','#97a4de');
const hairFront=clearSvg(hairCrown+bangs+faceLocks+r10FrontDetails+r11RootCrown+blueFrontStrands+crownAtEarRoots+cheekLockLastTurn);
const integratedEars=g('review-cat-ears',
 // Taper into the crown pigment where each ear meets the adjacent lock.
 p('M49.6 50.5Q46.8 46.7 45.3 42.4L42.7 33.4Q48 34.1 51.7 38.6Q55.3 41.8 57.8 46.6L55.2 48.6L53.1 48L50.5 51.4Z','#777dbd')+
 p('M50 50.3Q46.7 46.7 45.3 42.1L42.7 33.4Q48.8 34.7 53.2 40.4L57.8 46.6L56 46.4L51.7 41.4L47.7 37.3L44.5 35.4L46.4 42.2Q47.4 46.3 50 50.3Z','#3d385e')+
 p('M44.5 35.5Q49.1 37.1 53.3 43.4L51.9 44.7Q49.2 40.8 46.8 39.1L47.9 43.1L47 42.5Z','#a3a9e5')+
 p('M46.6 38.4Q50.5 40.6 53.6 45.8L52.1 45.8L51.5 47.7L50.4 46.9L50.1 48.4Q48.3 45.7 46.6 38.4Z','#d5a7cf')+
 p('M47.9 40.1Q51 42.6 52.2 45.4L50.7 45.3L50.2 46.8Q48.9 44.8 47.9 40.1Z','#f6cedf')+
 p('M48.9 47.3L50.7 46.4L52.6 46.8L54.4 45.4L56.4 44.9L57.6 46.1Q55.6 46.9 53.8 48.3Q51.9 49.6 50.9 51.3L49.3 51.6Z','#6879b4')+
 p('M49.5 49.2L51 48.5Q53.3 47.8 55.5 46.5L56.8 46.4Q54.7 48 53.3 49.4L51.5 51.6L49.7 52.1L50.2 50.7Z','#515586')+
 p('M50.6 48.3L52.4 47.7L54 46.9L53.7 48L51.9 48.9L50.7 50.2Z','#8d9fd7')+
 p('M80.2 46.3Q83.1 42 88.7 31.4Q91.9 37.8 92 45.2L91 51.8L88.5 50L86.2 50.7L84.7 48.5L82.7 49Z','#7779b7')+
 p('M80.2 46.3Q83.8 40.1 88.7 31.4Q92.1 37.9 92 45.2L91.5 49.4L90 48.2L90.4 44.1Q90.4 38.1 88.7 34.1Q85.5 41.4 82.2 46.8Z','#3d365d')+
 p('M83 44.2L88.4 34.8L89.6 38.3L89 42.3L87.8 41.1L86.2 44.5Z','#9da9e5')+
 p('M84.4 45.2Q86.6 41.1 88.2 37Q90.3 41.7 88.9 47.7L87.2 46.2L86.6 47.5L85.6 45.7Z','#d3a1cb')+
 p('M85.4 45.1L88.1 39.3L88.8 42.1L88.1 45.6L87.5 44.4L86.7 46.1Z','#f4cde1')+
 p('M81.6 46.1Q84.6 45.7 86.1 47.6L87.2 47.1L89.9 48.3L91.1 50.3L89.6 52.1Q88.2 49.3 85.7 49.9L84.4 49.2L82.7 48.7Z','#7782c2')+
 p('M81.9 47.4Q83.7 46.8 85.2 48.1L86.5 49.5L86.8 50.8Q85.3 49.7 84 49.4L82.7 49Z','#515586')+
 p('M83.1 46.5Q85 46.1 86.6 48L87.3 49.1L86.7 49.4Q85.2 47.9 83.8 47.7Z','#949edb'));
const rootStarMount=g('ear-root-star-mount',
 p('M87.1 48.5L88.7 47.9L90.3 49.3L91.6 50.8L91.4 52.3L89.6 52.1L88.5 50.7L87 50.1Z','#626aa4')+
 p('M89 48.8L90.5 49.8L91.1 51L90 51.6L89.2 50.4L88.4 49.8Z','#ae966f')+
 p('M89.1 49.2L89.7 49.2L90.4 50.3L89.7 50.3Z','#f1d9a7'));
const headwear=clearSvg(integratedEars+rootStarMount+fiveStar(88.4,54.6,6.8)+star(87.4,63.5,2.4)+
 g('star-earring',l('M86.7 72.4L86.5 78.2',c.gold,.6)+star(86.5,78.4,1.9)));

const r13CurlStrata=
 l('M49.5 88.5Q50.6 94.3 51 97.2M52.5 100.9Q52.1 105.9 49 110.4M38.8 120.2Q34.7 125.7 35.3 129.4M39.7 135.4L42.4 139.7M46.6 148.1Q47.1 153.4 43.9 157.1M26.4 121.4Q22.9 126.7 25.4 131.5M29.6 138.7Q32.4 142.6 31.5 145.9M38.3 163.8Q35.7 169.3 39 173M89 88.5Q88.7 93.8 90.9 97.8M95.9 105.4L100.3 108.8M106.3 119.6Q110 125 106.5 131.8M102.7 138.4Q97.7 145.3 100.8 151.8M105.8 160.1Q110.3 169.5 107.1 173.8M117.8 122.5Q120.6 129.1 116.3 134.2M111.2 142.1Q110.2 146.2 113.1 148.8M91.3 164.6Q87.9 172 93.4 176.2','#6d5088',.55)+
 l('M52.9 97.4L53.3 101.7M37.7 125.1L37.4 127.5M43.6 150.3L43 153M24.3 127L25.1 130.7M90 91.5L90.2 94.8M105.6 118.2L106.8 120.4M102.2 146L102.7 149M118.6 126.4L118.7 128.9M92.2 171L93.2 173.1','#efe0f5',.45);

const reviewBodice=g('review-open-shoulder-bodice',
 p('M61.6 117.1Q65.8 114.5 69.9 114.5Q74.4 115.1 78.2 119L78.7 122.2Q74.8 120.2 70.5 119.4Q68.8 119.1 66.1 120Q63.2 120.8 61.6 122Z','#edb78e')+
 p('M65.6 89Q69.6 90.4 74 89.2L74.6 92.8Q77.5 93.9 79.6 96.6Q76.9 99.8 77.9 104Q78.1 108 76.8 111L77 114.4Q74 117 70.5 117.9Q64.4 118.5 60.9 114Q57.8 110.3 58.3 105.4Q57.6 100 60.6 96.4L65.2 93.3Z','#3b4064','#322c4d',.65)+
 p('M60.8 96.6Q62.3 95.1 66 94L65.7 96.2Q62.3 97.9 61.4 102.7Q60.6 106.3 62.8 109.3L64.4 112.7Q60.3 110.7 59.5 106.7Q58.9 101.5 60.8 96.6Z','#535c85')+
 p('M76.8 95.2L79 96.7Q76.6 100.5 77.4 104.2Q77.8 108 76.3 111.4L74.5 113.5Q76.1 109.6 75 106.4Q74.6 100.8 76.8 95.2Z','#2a2e4d')+
 p('M64.1 98.6L68.1 97.8L74.6 98.3Q73.1 100.3 73.6 102.6L68.2 107.5L64.2 104.6L62.5 101.7Z','#ebdef0')+
 p('M63.3 100.8L65.5 101.4L66.6 104.1L68.5 106.3L67.8 106.8L64.8 104.5L62.9 102Z','#a79dbc')+
 p('M67.1 99.3L68.7 98.8L73.6 98.9L72.7 100.8L70 101L68.5 102.3Z','#fff6fb')+
 p('M60.9 103.7Q63.6 106.8 67.9 107.7Q71.6 107.8 76 103.9Q76.2 106 75 108Q72.5 110.8 69.1 111.6Q65.1 111.1 62.8 108.7Q61.3 106.8 60.9 103.7Z','#59648e')+
 p('M62.6 106.5Q65.7 108.9 69.2 108.8Q71.8 108.4 74.2 106.7Q73.2 109.1 69.1 110.6Q65.1 110.1 62.6 106.5Z','#737ca3')+
 p('M62.1 110.4Q65.9 113 69.8 112.5Q73.8 111.8 76.1 110Q75.6 113.6 71.2 115Q66.2 116 63.4 113.6Z','#353657')+
 p('M60.9 117.8Q65.2 113.5 69.5 111.5Q73.5 112.5 76.6 115.2L83.1 120.2L81.1 124.5Q75.8 121.9 70 117.1Q68.8 116.7 66.5 118.1Q63.4 120.1 60.3 123.5L57.9 120.8Z','#8a64ae','#513a6d',.6)+
 p('M61.2 117.8Q64.2 114.8 67.8 112.8L69.4 113.1Q68.3 114.9 65.6 116.8L62.4 118.9L59.6 121.2L59.3 120.2Z','#ba9cdb')+
 p('M70.3 113.2Q74.8 114.5 78.7 118.4L81 120.2L80.4 121.5Q76.5 119.7 73.9 117.1Q72.7 115.9 71.1 115.7Z','#ab8bd0')+
 p('M67.3 116.3Q69.9 115.3 72.3 116.6L73.4 118.1Q71.8 119.9 70 120.7Q68.1 120.2 67.3 119.2Z','#745496')+
 p('M69.2 117.4Q70.2 117 71.7 117.7L71.9 118.7L70 119.9L68.9 119Z','#9776b3')+
 p('M65.5 89.1Q69.7 90.3 74.1 89.1L74.5 92.7Q70.7 94.7 65.3 92.7Z','#262943','#302746',.55)+
 l('M66.2 90.3L69 91L73.6 90.1M69.6 92.2L69.8 96.9M63.5 98.6L68.5 97.9L74.6 98.3M66.8 114.2L68.8 113.2L72.4 115.4','#c8a976',.55)+
 l('M62.9 100.2L64.1 98.6L67.2 98.1','#3a3459',.7)+star(69.3,101.7,2.05)+star(69.2,112.7,2.05)+star(70.2,117.8,2.55));
const bodiceSeams=g('seated-bodice-seams',
 p('M60.4 97.5Q58.8 103 60.3 107.7Q61.7 111.3 64.5 113.6L65.8 113.4Q62.1 111 61.1 107.4Q59.8 103.6 61.3 98.4Z','#2d3154')+
 p('M60.1 101.1L60.5 100.5Q60.1 103.4 61.3 106.4L61.1 107.3Q59.7 105 60.1 101.1Z','#8494b9')+
 p('M72.2 93.4L74.3 92.4L75.7 93L74.8 94.1L72.7 94.8L71.1 95.1L71.5 94.2Z','#82789e')+
 l('M62.4 110L63.2 111.1M64.1 112L65 112.6M75.2 111.1L74.6 112.1','#a69ab3',.6));
const sashFold=g('sash-overlap-and-pressure',
 p('M59.4 120.5Q64.1 117.3 67.4 115.2L69.3 115.3L68.6 117.2Q65.3 119.1 62.2 122L60.3 123.4L59.1 122.3Z','#553b74')+
 p('M60.8 119.8L63.2 118.2L65.9 116.4L66.5 117.1L64.2 119L61.9 120.6L60.3 121Z','#a387ca')+
 p('M71.8 117.1Q76.6 119.7 81.7 122.5L81 124.3Q76.4 122.9 72.9 119.9L71.8 119Z','#513d70')+
 p('M75.8 117.2L77.8 118.5L80.4 120.5L80.3 121.3L78.4 120.7L76.2 119.1L75.3 118.4Z','#c3a4db')+
 p('M65.9 116.4L67.9 114.7L69.2 115L68.8 115.9L67.5 116.5Z','#d1b494'));
const topBody=await joinShoulderPigments(topBodySkin)+clearSvg(reviewBodice+bodiceSeams+sashFold);
// Suspended outer cloth is distinct from the pale inner return and wrist opening.
const cheekSleeve=g('review-cheek-sleeve',
 p('M52 96.7Q54.9 94.7 59.1 96.2L60.2 99.4Q58.2 104.3 56.3 109.4Q54.1 117.6 49 125.6Q45 132.4 36.4 136.8Q35.2 129.1 36.7 121.1L40 111.9Q42.4 106.3 47.3 103.8Q50 101.8 52 96.7Z','#40466a','#2c2648',.7)+
 p('M58.7 100.7Q57 107.5 54.2 113.4Q50.7 126.2 40 133.6L37.4 135.2L37.6 130.3Q43.5 125.8 47.5 118.2Q51.8 112.5 53.5 104.4Z','#222541')+
 p('M52.5 101.1L55.5 101.5Q53.5 106.8 49.9 110.9Q47.5 113.7 45.3 117.8Q43.2 123.2 38.9 127L37.2 128.2Q36.9 121.8 40 115.7Q43.2 109.3 47.9 107Q50.7 105 52.5 101.1Z','#aa9ebf','#4f4a70',.55)+
 p('M52.9 102.4L54.1 102.6Q52.3 106.9 48.7 110.4Q45.8 114.1 44.4 117.9Q41.9 123.5 38.1 125.9L38.3 121.2Q40 116.1 43.2 112.2L47.8 108.6Q50.6 106.6 52.9 102.4Z','#e5d9eb')+
 p('M43.1 112.9Q45.8 111 47.4 108.9L49.7 107.2L48.4 110Q45.6 112.7 44.3 115.8L42.8 117.7Q41.4 119.3 39.8 119.9Q40.7 116.1 43.1 112.9Z','#fbefd9')+
 p('M40.8 120.1Q43.1 118.9 44.1 117.7L43.6 120.5Q42.3 123.5 39.7 124.7L38.4 125.6L38.6 123.4Z','#9b8cac')+
 p('M46.7 117.1L48.7 114.2L50.5 112.6Q49.3 117.1 47.3 120.3L45.9 121.8L46.2 120.1Z','#322b53')+
 p('M52.6 109.9Q54.5 106.5 55.7 102.2L57.9 101Q57.4 104.7 55.7 107.8Q54.4 110.6 52 113.7L50.7 114.2Z','#6975a2')+
 p('M49.9 115.8Q48.4 121.1 44 125.2Q41.4 127.9 38.4 129.1L38 128.4Q42.2 125.4 44 122.2L47.5 117.9Z','#535b85')+
 p('M48.7 120.5Q47.9 123.8 44.7 126.6L42.6 127.8L43.3 126.3Q45.3 124.5 46.6 122.1Z','#a09dbd')+
 p('M38.9 132.5Q43.5 129.5 46.5 126.2L48.1 125.7L47 127.7Q43.8 131.3 39 134Z','#89708b')+
 p('M39.7 132.3L42.8 130L44.7 127.9L45.4 128L44.1 130L40.3 132.8Z','#d9bb89')+
 l('M55.2 105.7L55.7 104.4M53.8 109.2L54.3 107.7M51.8 113.4L52.5 111.9','#b6a084',.58));
const extendedSleeve=g('review-extended-sleeve',
 p('M85.9 104.9Q89 102.6 91.3 105.3Q93.3 109.8 95.8 110.8Q99.8 110.3 103 106.4Q106.5 103.2 110.6 105.4L113.7 109.7Q116 116.3 114.3 124.7Q113.2 134.5 109.4 139.2Q102.6 137.5 96 129Q92.7 124.7 90.1 119.7Q88 115.5 85.9 104.9Z','#414a70','#282642',.7)+
 p('M87.5 106.1Q91 111.1 95.6 113.1Q99.7 112.6 103.5 107.8L105 110Q101.4 115.5 96.6 118.1L92.3 117.3Q94.3 122.4 98 125.9L101.5 129.8L102.1 133.3Q96.1 129.4 92 121.9Q88.6 115.4 87.5 106.1Z','#252642')+
 p('M89.8 111.6Q92 115.2 95.5 115.5Q98.4 115.4 101.3 112.4Q102.5 110.5 104 108.7L105.7 108.7L106.2 109.1L106 110.1L105.3 110.7Q103.6 111.9 102.6 113.8Q100.6 116.5 97.5 117.4Q94.3 118.4 91.3 116.4Z','#1e203c')+
 p('M90.1 108.2Q92.9 112.1 95.9 112.7L98.8 111.7L98.5 113.7Q96.9 115 94.7 114.7Q92.4 114.2 91.1 112.4Z','#7f8bb3')+
 p('M102.1 114.1L104.1 111.7Q103.8 116.2 101.2 119.7L98.4 122.8L97.5 121.8Q100.5 118.1 102.1 114.1Z','#5c6c99')+
 p('M105.6 109.1Q108.4 108.4 111 110.3Q112.7 113.3 112.1 117.1Q111.6 122.7 109.4 128.3L108.4 135.7Q104.9 134.6 102.8 130.4Q101.8 127.2 100 124.8Q102.3 121.6 104 116.3Z','#ad9fc3','#483d60',.58)+
 p('M106.5 112.1L109.5 111.5Q111.2 114.6 110.1 119.2Q109.5 123.3 107.7 125.1L106.7 130.2Q103.8 129.5 103.6 125.3L102.7 123.8Q105.2 119.2 106.5 112.1Z','#cbbdd9')+
 p('M105.5 112.8L107.2 111.9L108.9 112.3L109.7 113.6L109.4 114.8L108.4 114.5Q106.7 114 105.4 115.3L104.8 115.4Z','#665d84')+
 p('M107.3 115.6L108.4 115L109.1 115.8L108.8 117L108 118.3L107 118.3L107.3 117.2Z','#ebdfeb')+
 p('M105.8 121.2L106.5 120.7L106.8 121.3L106.3 122.5L105.5 123Z','#dbcce5')+
 p('M105.4 124.8Q107.4 124.8 108.6 122.3L108.3 125Q107.6 128.4 108 131.2L107.8 133.7Q104.9 132.7 104.2 128.3L104.3 126Z','#c8b7d4')+
 p('M92.1 116.2Q94.1 118.9 96.1 119.2Q97.4 119.4 99.4 118.1L100 118.8Q98.6 121 96.4 121.2L94.5 120.8L93 119Z','#536187')+
 p('M94.6 118.9L96.2 119.8L98.4 119L98.6 119.7L97.3 120.6L96.4 120.6L95.4 120.1Z','#8996bc')+
 p('M112.8 115Q114.7 121 112 130.9Q110.8 135.8 109.4 137.5L106.7 136.4L105.2 134.4Q107.5 135.2 108.4 134.7Q111.9 129 112.3 122Z','#585a83')+
 p('M111.8 129.6Q111.1 134.1 109.7 136.6L108.8 136.1Q109.8 134 110.5 130.9Z','#b89875')+
 p('M110.6 132.4L111.2 131.8L110.8 133.9L109.7 135.9L109.4 135.2Z','#e4c595')+
 p('M102.8 116.1Q104.5 114.1 105.1 112.7L106 112.6Q105.2 116.2 103.9 118.8L102.6 120.8L101.4 121.5Q102.2 118.7 102.8 116.1Z','#333754')+
 p('M104.9 112.1L105.7 112.4L105.3 113.7L104.3 114.2L103.6 115.6L102.3 116.5L101.5 118.1L99.8 119L98.3 120.2L96.8 120.9L95.2 120.6L94 119.8L92.6 118.6L91.8 116.9L93.6 117.7L94.8 118.9L96.4 119.4L98.1 118.7L99.4 117.6L100.8 116.7L101.5 115.3L102.9 114.6L103.4 113.5Z','#252944')+
 p('M92.8 119.1L94.4 120.1L95.5 121.1L97.1 121.5L98.6 120.7L99.8 120.3L99.4 121.4L97.5 122.4L95.4 122.1L94.1 121.2L93.2 120.5Z','#596487')+
 p('M102 118h1v1h-1ZM103 116h1v1h-1ZM105 126h1v1h-1Z','#6e688c')+
 p('M103 117h1v1h-1ZM104 115h1v1h-1ZM106 125h1v1h-1Z','#9488ae')+
 l('M89.8 111.3L90.8 112.9M91.8 114.5L92.6 115.4','#9b856e',.55));
const gatherBands=g('review-gather-bands',
 p('M86 102.4Q88.9 100.7 91.6 102.4L93.8 105.1L92.1 106Q93 107.5 92.3 108.5Q89.9 110.4 86.5 109.1L85.1 106.9L85.7 105.7Z','#d9cce6','#584c75',.55)+
 p('M85.8 103.4L87.6 102.8L88.8 103.4L90.4 102.7L92.1 104L91.6 105.3L89.9 104.8L88.4 105.8L86.2 105.2Z','#faf0fb')+
 p('M86.5 106.7Q88.2 107.3 89.4 106.7L91.4 106.5L92 107.8Q89.8 109 87.1 108.4Z','#a897c0')+
 l('M87.6 109.1Q90.5 110.1 92.7 108.4','#ba9f6f',.55)+star(90.2,110,1.65));
const cuffOpenings=g('review-cuff-openings',
 p('M52.2 95.4Q54.6 93.7 57.1 94.3Q59.7 94.7 60.2 96.9L58.8 99.4Q56.3 100.6 53.2 99.4Q51.7 98 52.2 95.4Z','#87759f','#463c61',.55)+
 p('M52.7 95.8Q54.4 94.3 56.5 94.8L58.5 95.4L59.6 96.6L58.2 96.6Q55.9 95.4 53.8 96.6L53.2 97.2Z','#e3d0df')+
 p('M53.2 97Q54.6 95.7 56.9 96.3L59.2 97.2L58.7 98.9Q56.1 100.2 53.5 98.7Z','#352b4a')+
 p('M102.9 106.9Q105.7 105.8 108.4 106.4Q111 107.4 112 109Q112.7 110.5 111.8 111.9Q110.2 113.4 108.1 112.9L104.4 111.3Q102.4 109.9 102.9 106.9Z','#837198','#433859',.55)+
 p('M103.2 107.1Q104.2 106.6 105.6 106.7L105.5 107.4L104.5 107.5L103.7 108.1Z','#c6b6d3')+
 p('M109.9 108.3L111.2 109.3L111.2 110L110.7 109.9L109.8 109.1Z','#9f93b9')+
 p('M103.6 108.6Q105.4 107.8 107.8 108.1L110 109.4L110.6 110.9Q109.3 112 107.5 111.4Q105.3 111.3 104.3 110.2Z','#302740'));
const cuffLips=g('review-cuff-lips',
 p('M52.4 98.3Q54.4 99.8 56.4 99.3Q58.2 98.7 59.2 97.8L59.6 98.6Q58.6 100.2 57.1 100.6L56.1 101.2L54.4 101L53.2 100.6L52.3 99.7Z','#aa9ac0','#534369',.48)+
 p('M54 99.1Q55.3 99.9 56.5 99.5L58.4 98.7Q57.8 99.6 56.9 100L55.3 100.4L54 99.9Z','#e6d6dc')+
 p('M103.3 109.3Q104.6 110.7 105.8 111.1L106.6 111.1L107.4 111.8L108.2 112Q110 112.1 111.5 110.3L112 109.8L112.2 110.9L111.6 112.2L110.2 113.1L108.4 113.6L106.7 113.1L105.1 112.8L103.8 111.4Z','#ac9ac0','#514364',.48)+
 p('M103.1 109.5L104.5 110.4L104.8 111.2L105.9 111.7L106.7 111.8L107.7 112.7L107 113.1L105.7 112.6L104.7 112.3L103.7 111.4Z','#3e426a')+
 p('M104.1 110.8L105.1 111.5L106 111.7L106.5 112.3L106 112.5L105 112.2L104.3 111.5Z','#c1afd0')+
 p('M109.3 112.3L110.3 112L110.2 112.6L109.5 112.9L109 112.8Z','#cbbbd7')+
 l('M53.7 101.2L55.7 101.8M106 113.1L108.5 114.2L110 113.7','#b59376',.57)+star(54.8,103.7,1.55));
const topArms=clearSvg(cheekSleeve+extendedSleeve+gatherBands+cuffOpenings)+leftHand+rightHand+clearSvg(cuffLips);

// The near folds turn over three short scallops. The same shadow plane
// continues underneath all three and thins toward the outer hip.
const skirtNearFold=g('skirt-near-fold-and-return',
 p('M58.4 135.3Q69.9 136.9 81.7 133.5Q85.3 136.4 87 141.1Q89.2 145.2 92.1 148.1Q93.1 149 92.8 150.6L91.2 151.9L89.8 151.7Q89.2 154.7 86.8 155.2L84.5 154.6Q82.7 158.4 79.6 157.6Q76 160 73 158.6Q68 160.9 64.3 158.1Q60.3 159.7 57.3 157.5Q54.2 158.4 52.3 155.3L53.1 150.9Z','#8b759b',c.ink,.58)+
 p('M59.5 136.7Q71 138.1 81.1 135Q84.3 137.7 86.1 141.8L88.9 146.4L91.1 148.8L91.1 150.2L89.4 150.4L88.9 152.2L87 153.6L84.3 153L82.6 155.2L81 155.8L79.4 155.3L76.8 156.9L73.1 156.1L70.6 157.4L67.8 157.3L64 155.6L59.7 157L56.5 155.5L55.3 153.1Z','#d2c2dd')+
 p('M83 136.8Q85.6 139 86.7 142.7Q88.2 145.9 90.7 148.5L90.9 150L89.2 150.5L88.3 148.9Q85.8 146.3 84.5 142.8L82.8 140.3Z','#a494b7')+
 p('M80.6 138.3L82 138.7Q83.4 141.6 84.1 144.1L86.4 147.7L88.2 149.5L88 151.3L86.2 152.2L84.9 150.4L83.5 148.8L81.6 144.9L80.8 142.5Z','#eadce9')+
 p('M81.5 141.3L82.5 141.8L83.6 144.8L85.2 147L85.3 148.8L84.2 148.6L83.3 146.4L82 144.5Z','#faf0ed')+
 p('M78.3 144Q79.4 147.4 81.4 149.5Q82.8 151.4 82.2 153.4L80.8 154.6L79.9 154.3Q80.4 152.1 79.3 150.7L77.9 147.2Z','#9d89ae')+
 p('M76.4 146.6L77.6 147.2Q77.5 149.5 78.5 151.4L79.5 153.3L78.9 154.7L77.3 155.2L75.9 153.6Q74.8 150.5 76.4 146.6Z','#ede0ec')+
 p('M76.8 149.6L77.6 149.8L77.6 151.6L78.5 152.7L78 153.9L77 153.6L76.3 152.1Z','#fbf0ee')+
 p('M82 143h1v2h-1ZM83 145h1v2h-1ZM84 147h1v1h-1ZM75 149h1v1h-1ZM76 150h1v2h-1Z','#cbbad7')+
 p('M81 143h1v1h-1ZM82 145h1v1h-1ZM83 147h1v1h-1ZM75 150h1v1h-1Z','#e2d2e4')+
 p('M69.8 150.6L71.7 149.7Q71.7 152.2 72.9 153.5L73.4 155.4L72 156.1L70.6 155.2L69.6 152.8Z','#a191b0')+
 p('M85.8 146.2Q87.4 148 88.6 148.8L89 150.6L88.3 152.4L87.1 153L85.9 152.1L86.4 150.8Q86.8 148.8 85.6 147.6Z','#8d7ca3')+
 p('M83.8 151.3L84.7 151.4L85.5 152.5L85 153.4L83.7 154.3L83.1 153.9L83.6 153Z','#a596b4')+
 p('M67.3 151.9L68.8 151.5L68.5 153.1L69.6 154.5L69.1 155.8L67.4 155.4L66.6 154Z','#eee0ee')+
 p('M65.6 155.9Q68.1 157.3 70.3 156.1L72 155.8L73.7 156.9Q76.7 157.4 78.8 155.5L80.2 155.8Q82.7 155.8 84 153.2L85 153.8Q87.6 154.2 88.7 151.9L89.6 151.7Q89 154.4 87.1 155.2L84.6 154.7Q82.9 157.4 80.6 157.3L79.6 157.5Q76.6 159.4 73.6 158.5L72.7 158.1Q69.6 159.6 66.6 157.9Z','#715b83')+
 p('M67.5 155.8L68.9 155.5L70 155.7L69.5 156.5L68.1 156.6ZM75.5 156.2L76.8 156.3L78 155.3L78.8 155.4L78.5 156.3L77.1 157Z','#e8d4e7')+
 p('M81.4 155.3L82.6 154.7L83.2 153.6L84 153.8L83.6 154.9L82.3 155.9ZM86.4 153.7L87.4 153.1L87.9 152.2L88.4 152.4L88.1 153.4L87.4 154Z','#ecdaeb'));
const r13PanelPressure=
 p('M75.1 145.1L79.8 141.2L81.6 138.7L82.6 140L80.4 143.4L77.1 146.2L73.9 149.9L70.6 152L67.3 155.2L65.4 155.8L67.6 152.9L71.3 149.1Z','#51416a')+
 p('M77.0 145.9L79.6 143.6L79 145.2L76.5 147.2L74.9 149.4L73.5 149.7Z','#a58bb7')+
 p('M71.8 151.1L73.3 150.4L71.7 152.5L69.6 154.4L68.3 154.9L69.1 153.7Z','#9d83ae');
// R4: the short lit crest crosses the front lap under tension; its hollow continues diagonally into the overlap.
const r4NavyLap=
 p('M61.1 133.1Q64.3 134.4 68.3 134.3L67.4 135.6Q63.7 135.7 60.6 134.6Z','#574966')+
 p('M74.8 133.6Q77.2 133.2 79.7 132.4L80.6 132.5L79.9 133.5Q77.2 134.6 75.5 134.5Z','#65577a')+
 p('M56.2 144.1Q58.1 140.3 60 138L60.3 139.2Q58.4 142.5 57.2 146.2Q56.5 148.5 56.8 149.8L55.8 149.3Q55.3 147.3 56.2 144.1Z','#584d72')+
 p('M54.2 151.9L56 152.7Q53.9 157.1 51.1 160.7L49.5 161.8Q52.6 156.8 54.2 151.9Z','#332b4b')+
 p('M65.1 143.8Q65.5 145.4 64.4 147.1L61.5 151L60.2 151.2L61.3 149.4L63.2 147.2Z','#292641')+
 p('M66.1 144.1L67.3 143.7Q66.5 146.4 64.9 148.4L63.5 150.2L62.8 150.4L63.3 148.8Z','#696b99')+
 p('M66.4 144.4L67.0 144.1L66.6 146.0L65.4 147.9L64.8 148.4L65.4 146.8Z','#aab0d6')+
 p('M92.6 155.1Q94.2 157.8 94.9 161.4L96 164.9L95.8 166.2L95 164.7L94.1 161.7Q93.5 158.6 92.4 156.1Z','#6f548f')+
 p('M93.5 155.8L94 156.5L94.8 158.4L94.7 159.9L94.1 158.7L93.4 157.2Z','#c8abdf');
const skirtWaistReturns=g('pressure-at-front-waist',
 p('M58.9 132.5Q62.7 133.9 66.7 133.7Q70 134.8 73.1 133.7Q77 132.2 81.1 131.2L81.8 132.4Q77.4 134.3 73.2 135.8Q67.4 137.2 62.8 135.6L58.7 134.6Z','#282945')+
 p('M59.4 133.5Q63 135.1 66.1 134.6L68.2 135.3Q64.6 136.1 61.3 135.3L59.2 134.8Z','#5c577f')+
 p('M73.1 134.8Q77.8 133.8 80.8 132.1L81.2 132.7L79.2 134.1L74.2 135.6Z','#746f8d')+
 p('M61.2 134.2L64.6 134.8L65.7 134.6L66.3 135.1Q63.4 135.6 61.4 134.9Z','#a08f78')+
 p('M76.2 134.6L77.4 133.8L79.1 133.3L78.9 134L77.1 134.8Z','#bba586')+
 p('M67.1 135.3Q69.5 136 72.1 135.4L73.8 134.9L73.5 136.4Q71.9 137.2 70.8 138.7L69.5 140.1L68.2 139.7L68.6 138.2L66.2 136.9Z','#2a223b')+
 p('M72.8 136.8L73.3 137.6L72 139.2L70.4 140.4L69.6 140.3L70.3 139.6Z','#534364')+
 l('M59.8 136.6L61.6 137.1M76.1 136.7L77.5 136.3','#938479',.55));
const nearHipFold=g('front-skirt-fold-below-waist',
 p('M61.4 139.5L62.6 139.2Q60.9 143.3 59.3 146.2L58.2 148.2L56.6 149.5L55.5 151L54.5 150.6L55.4 149L56.7 147.8L58.4 144.7Z','#514767')+
 p('M60.1 142L61.1 141.7L60.5 143.5L59.5 144.4L59.2 145.7L58.2 146.5L57.8 146L58.6 144.2Z','#696080')+
 p('M59 145h1v1h-1ZM57 148h1v1h-1Z','#726789')+
 p('M79.9 138L81.1 138.7Q79.8 141.7 77.4 144.1L74.6 147.1L72.1 148.9L70.4 149.2L71 148Q73.8 145.9 75.3 143.5Q77.7 141.2 79.9 138Z','#2e2745')+
 p('M77.5 143.2L78.8 142.4L78.5 143.5L76.2 145.7L75 146.5L74.8 145.8Z','#655574')+
 p('M75 145h1v1h-1ZM73 147h1v1h-1Z','#4d405f')+
 p('M74 146h1v1h-1ZM72 147h1v1h-1Z','#625171'));
const bottom=clearSvg(r10SkirtSides+skirtNearFold+r13PanelPressure+r12NavyPanel+r12NavyFaces+r4NavyLap+nearHipFold+skirtWaistReturns);

// Primary loose curls fan out from the roots, turn in separate shaded valleys,
// and split at unequal depths. No full-length bright rail supplies the volume.
const r13HairRoots=
 p('M50.6 66Q47.3 80.9 50.5 95.4Q52.3 102 48.3 109.5L43 116.8L44.1 121.8Q54.1 116.3 56.8 105.6Q58.4 97 55.7 87.8L58.9 72Z','#7a69ae',h.ink,.65)+
 p('M50.3 76.2Q49.2 88.5 52.2 95.9L52.8 101.3L51.8 104.4Q49 99.9 48.5 94.6L48.2 84.1Z','#aaa7e2')+
 p('M51.6 99.9Q50.1 108.3 45.8 112.2L44.9 116.7Q52.6 112.8 54.5 105.6L54.5 102.2Z','#493960')+
 p('M87.4 67.6Q94.2 79.4 92.4 91.1Q92.7 100.3 100.7 107.8L99.3 114.7Q89 108.4 86.2 99.2Q82.4 88.2 83.2 78.3Z','#8270b5',h.ink,.65)+
 p('M89.2 78.2Q92.3 86.1 90.2 92.4L90.3 95L89 95.5L88.1 94.1L88.4 88.6Z','#b5b1e9')+
 p('M89.9 97.5Q91.8 100.9 94.5 103.2L94.5 105.3L93.3 104.4L91.6 102.4L90.5 102.3L89.7 100Z','#a9a1dc')+
 p('M88 97.4Q90.4 104.2 97.3 109.4L101.2 111L101.6 115.2Q94.1 113.6 89.8 108.5L86.6 103.3Z','#514069');
const r13LeftCurls=
 p('M48.1 101.4Q49.1 112.9 40.4 120.8C34.6 126.1 35.8 132 40 137.8Q44.9 144.5 42.6 151.7Q40.8 159.1 32.8 164.5L36.9 169.8Q47.8 164.8 49.4 155Q50.8 146.9 46.2 139.6C41.6 132 43 126.9 49 121.9Q57.7 112.3 53.9 103.6Z','#9776bd',h.ink,.7)+
 p('M43.3 115.9Q36.4 122.3 35.8 127.9Q35.6 133.4 39.5 137L42.2 140.1L42.9 144.3Q36 140.1 33.5 133.4Q31.7 124.1 39.3 118.8Z','#5c427b')+
 p('M40.5 121.7Q37.7 126 38.6 130.3L41.3 134.3L41.3 137L39.2 135.5Q34.7 129.6 37.3 124.6Z','#c6a1df')+
 p('M45.7 141Q48.3 146.9 46.5 153.6L43.4 158.8L40.6 160.7Q44.1 154.9 44.2 150.1L43.5 145.1Z','#d2abe6')+
 p('M44.8 156.6Q40.8 162.4 36.8 164.3L36.3 166L38.4 166.3Q45.2 162.8 47 158.8L47.1 155.2Z','#75518e')+
 p('M41.9 103.8C33.9 111.1 24.7 115.9 22.5 125.5Q20.5 134.2 26.8 140.4C31.9 145.5 32.4 149.4 27.4 154.2Q36.9 151.9 35.2 142.7L31.8 136.7Q25.9 129 31.2 121.8Q34.5 117.3 42.9 114.4Z','#9381ca',h.ink,.65)+
 p('M29.7 116.2Q23 124.4 24.7 130.9L28.4 137.1L27.3 138.2Q21.8 133.6 22.8 126.9Q24.1 120.8 29.7 116.2Z','#bfc1ed')+
 p('M27.5 132.3Q29.8 135.8 32.3 139.6L33.3 143.1L32.4 146.2L30.9 144.8Q31.2 140 28 136.8Z','#5a467b')+
 p('M41.5 149Q43.2 155.6 38.1 162.7Q33.5 169.2 37.7 175L42.8 179.5L45.7 178.4Q39.8 173.3 41.8 166.8L47 155.8L46.2 150.8Z','#ae88ce',h.ink,.6)+
 p('M38 164.1Q35.3 169.7 39.7 174.4L42.4 175.8L43.6 177.8Q38.3 176.6 36.1 172.3Q34.9 167.6 38 164.1Z','#d5ade6')+
 p('M42.8 162Q41.2 167.4 42.3 170.6L44.5 173.8L44.2 175.3Q39.6 171.4 40.3 166.4Z','#785292');
const r13RightCurls=
 p('M97 101.7C105.2 109.6 113.5 114.9 112.4 126.3Q111.7 134.4 105.7 141.5C101.2 147.9 104.8 154.3 109.2 160.4Q114.9 170.4 107.6 179.2L102.6 182.4Q106.9 172.1 102.7 165.4C96.5 157.3 93.2 148.9 99.1 140.7Q105.9 132.4 104.5 125.7Q103.5 118.8 94.4 113.9Z','#ab84ce',h.ink,.7)+
 p('M99.9 108.6Q105.5 113.3 107.7 117.6L107.5 119.3L106.2 118.4Q104.8 116 102.2 114.3L99.8 112.8L97.8 110.7Z','#b9a4df')+
 p('M108.6 121.5L109.6 122.2L109.4 124.7L108.4 126.4L107.3 126.9L107.6 124.7L108.3 123.8Z','#c6afe3')+
 p('M106 118h1v1h-1ZM108 125h1v1h-1Z','#d8c4ee')+
 p('M107 119h1v1h-1ZM107 126h1v1h-1Z','#a28ac7')+
 p('M106.8 126.8Q105.7 134.2 100 140.8L98.2 145L100.1 148.5Q101.1 140.5 107.8 135.2L110.2 128Z','#614477')+
 p('M101.6 145.1Q99.1 151.8 105.6 159.5L107.3 163.1L107.5 166.4L105.4 164.7Q101.3 158.8 99.9 154.5Q98.5 149.4 101.6 145.1Z','#d4ace7')+
 p('M106.7 167Q109.2 172.8 105.1 177.6L105.8 179Q111.5 176.3 110.2 169.8L109.2 167.4Z','#805694')+
 p('M100.4 109.8Q114 110.6 119.8 121.3Q124.9 132.1 116.3 140.7Q111.2 146.8 116 152.2L118.8 154.2Q110.2 155.3 108.5 148.2Q106.8 142.3 113.2 136.5C120 130.4 117.8 123.5 111.9 119.5L103.6 116.5Z','#9d86d2',h.ink,.65)+
 p('M115.7 118.2Q122.6 125.2 119.2 132.5L116.7 135.7L115.2 136.3Q119.5 128.5 116.7 123.1L114.2 120.6Z','#d0c2f1')+
 p('M114.6 136.2Q109.7 141.7 110.8 146.3L113.5 150.7L115.3 151.2L113.7 148.1Q111.3 143.8 115.7 139.1Z','#604b7c')+
 p('M96 146.4Q99.1 155.3 96 162.8Q93.7 167.9 95.7 173.4L100 180.1Q102.1 184.6 98.5 188L96.4 188.7Q98.5 183.9 94.8 181.3Q87.8 177.1 88.6 170Q89.2 165.5 92.2 160.8L91.5 150.6Z','#bc91d7',h.ink,.65)+
 p('M93.9 162.6Q89.5 169.7 92.8 174.6L96.2 177.2L96.6 179.4Q91.2 177.7 89.9 173.7Q87.6 167.2 93.9 162.6Z','#dfb5ec')+
 p('M96.8 176.3Q99.9 180.3 98.9 183.5L97.8 184.8L97.3 182.9Q97.6 180.3 95.4 178.1Z','#855998');
const r13FineLocks=
 l('M49.2 82.4Q48.4 88.4 49.7 92.6M48.7 106.6L46.8 110.6M38.1 124.7Q36.9 128.1 38.8 130.8M45.1 146.1Q46 149.5 44.7 153.2M24.1 126.1L24.8 130.8M37.2 167.4Q36.5 170.6 38.7 172.7','#e3c5ef',.48)+
 l('M91 84.6Q92.1 88.2 90.8 91M102.3 112.3Q106.1 115.1 107.8 118.8M103 147.5Q102.1 151.3 104 154.6M119.3 124.9L119.4 128.3M91.2 168.6Q90.9 172.2 93.1 174.2','#e2c4ee',.48)+
 l('M52.2 86.6L53.1 92.5M46.8 121.5Q42.8 126 43.2 129.1M43.9 157.5L40.2 161.7M31.3 121.4L29.6 125.1M94.3 99.5L96.1 103M107 131.8L104.7 136.1M104.1 161.4L106 166.2M115 121.6L116.1 124.4M93.8 173.7L96.1 176.2','#79609c',.55);
// The former flat cap continued to y135. End it behind the shoulder roots,
// and carry the lower hair with separate curved volumes instead of that sheet.
const r13BackCap=
 p('M51 59Q51.6 45 65 43.8Q81 40.4 91 55L91.9 76Q88.5 87 94 102L89 115L84 106L79 91L60 91L55 109L48 116Q43.5 109 46.9 99L45 80Z','#6e5798',h.ink,.65);
const r13InnerCurls=
 p('M56.7 85.5Q54.7 99.3 57.7 109.3Q60.4 119.4 54.2 129.4Q48.8 138.3 51.9 146.1Q56.2 157.1 50.7 165.5L47.5 168.4Q50.9 159.4 47.2 151.8Q42.8 142.5 48.6 132.1L51.3 126.5Q55 118.6 52.1 110L51.5 98.7Z','#a486cb',h.ink,.6)+
 p('M53.3 95.4Q52 103.1 54.9 110.4L55.1 116.6L53.9 121.1L53.3 117.6Q51.3 107.1 50.9 104.6Z','#c2b9eb')+
 p('M54.6 122.6Q49.5 132.9 49.7 138.2L51.6 145L50.6 145.9Q45.1 138.6 49.8 129.4L52.6 124.5Z','#6b4b87')+
 p('M50.7 149.5Q53.2 155.9 50.7 161.1L49.6 162.4L49.9 159.8Q51 155 49.4 151.7Z','#dcb1e9')+
 p('M82 84.8Q80.1 98.7 87 110.2Q94.7 122.1 90.1 133.6C86.6 141.8 88.6 149.6 93 157.4Q96.5 165 91.4 172.5L88.5 175.8Q91.4 168.4 87.3 160.9Q81.2 149.4 82.9 141.5L85.5 129.5Q88.2 123.3 81.4 111.8Q76.2 99.6 77.7 88Z','#a183c9',h.ink,.6)+
 p('M81 91.4Q80.1 101.1 85.9 111.4L89 116.2L89.3 120.8Q85.3 114.6 82.6 110.9Q77.8 102.7 79.3 96.2Z','#c0b3e9')+
 p('M87.9 128.7Q83.4 140.7 86.8 149.5L89.8 155.7L89.2 158.2Q83.7 151.7 82.7 145Q82.4 138.7 85.8 131.3Z','#66467d')+
 p('M91.3 158.9Q94.2 164 91.4 168.9L90.3 170.1L90.8 167.8Q92 163.4 89.6 160.8Z','#d5a8e5');
const r13StrandFaces=
 p('M28.2 120.1Q24.9 125.4 26.6 130.8L28.3 133.8L28.3 136L26.8 134.9Q23.6 128.8 26.2 123.2Z','#aba2df')+
 p('M36.5 126.4Q35.6 130.7 38.2 134L39.1 136.6L38.6 138L36.7 135.6Q33.8 131 35.2 128Z','#9c7cc0')+
 p('M43.7 144.4Q46.1 149.2 43.3 154.5L41.8 156.6L41.2 156.1Q44 150.3 42.5 147.4Z','#b28bd1')+
 p('M41 162.5Q39.2 167.1 40.3 169.4L40.2 171.1L38.9 169.2Q37.7 166.6 39.8 163.5Z','#a880c7')+
 p('M99.4 109.3Q104.2 112 106.2 116.6L106.3 118.8L104.7 117Q102.9 113.3 100 111.7Z','#9c83c9')+
 p('M109 121.8Q110.7 127.7 106.4 132.9L104.4 135L104.8 132.5Q107.4 128.4 107.6 124.2Z','#b291d2')+
 p('M117.4 122.3Q120 127.3 117.4 131.8L115.9 133.4L115.9 132.2Q118 126.9 116.3 124.2Z','#b7a3dd')+
 p('M103.7 151.6Q104.8 155.8 107.1 158.2L108.5 161L108.3 163L106.9 161.3L104 156.5Z','#bd94d9')+
 p('M92.1 166.9Q90.9 170.7 93 173.4L94.5 174.4L95.2 176.7L93.4 175.8Q89 172.5 90.6 168.8Z','#c599db');


const r13OuterCrestFaces=
 p('M40.1 109.7Q33.5 113.7 29.1 119.5L26.3 124L25.1 125Q26.2 118.8 33.6 113.6Z','#77639e')+
 p('M35.5 114.5L38.1 113.1Q34.1 116.7 31.5 119.3L29.5 121.6L28.7 120.5Q30.6 117.4 35.5 114.5Z','#9dace3')+
 p('M28.5 120.2L29.7 119.6Q27.5 123.3 27.1 125.6L26.1 126.7L25.9 124.6Z','#d0d7f4')+
 p('M25.5 126.4Q25.3 130.9 28.3 134.7L29.7 137.7L29.2 139L27.2 136.7Q23.2 132 24.2 128.6Z','#7865a6')+
 p('M111.4 116.2Q115 117.4 117.5 120.8L118.4 123.4L117.7 125.3Q116.7 121.5 113.5 119.5Z','#9da8df')+
 p('M117.5 120.3Q119.8 123.5 119.4 126.4L118.6 128Q118.6 124.4 117 122.2Z','#ddd4f5')+
 p('M116.9 126.8Q117.2 130.3 115.5 132.5L112.5 136.3L111.7 137.2L111.5 135.4Q112.8 132 115.3 130Z','#6f518d')+
 p('M102.3 155.2Q105.6 159.8 106.2 164.1L105.4 168.6L104.4 170.3L104.1 167.8Q105.3 162.8 102.5 158.8Z','#b48ad0')+
 p('M101 151.5Q102.9 154.5 103.8 157.5L103.7 159.6L102.6 158.4L101 155.2L100.2 152.9Z','#d6b3e8');

const underCurlMasses=g('review-back-hair-internal-volume',
 p('M48 93.1Q50.2 101.8 45.3 109.1C40.3 116.8 31.7 119.3 29 126.9Q27.5 132.9 32.8 137.3L34.3 140.9Q24.3 138.7 24.5 129.8Q25.7 121.3 36.2 115.4Q43.1 111.4 45.1 105L45.9 96.2Z','#7f85c8','#4b3f70',.55)+
 p('M34.6 138.2Q40.9 144.5 38 152.8Q35.3 158.7 31.1 160.9L27.7 161.1Q33.7 157.7 34.5 153Q35.8 146.8 31.3 142.6L30 139.3Z','#9b7cc8','#5c467e',.55)+
 p('M87.5 88.2Q99.3 92.2 103.6 101.8Q106.8 107.8 111.6 109.9Q117.3 112 120.3 116.5Q121.4 119.2 120 121.8Q119.7 117.4 113.8 115.2L107.1 113.3Q100.5 110.6 97.5 104.6Q94.7 97.1 89.1 95.2Z','#8b8bd1','#504474',.55)+
 p('M110.8 141.9Q107.2 147.8 111.7 153.3Q115.7 158.6 114.2 164.2L111.8 167.6L109.5 169.2Q112.7 163.7 110.6 159.5Q107.5 154.4 105.7 150Q104.6 146.8 107.4 144Z','#a37ace','#624580',.55));
const graduatedCurlFaces=g('review-blue-violet-and-rose-curl-faces',
 p('M48.4 86.7Q48.7 98.1 44 105.2Q42.1 108.5 38.6 110.9L37.1 111.2L40.1 106.8Q45.1 98.7 46.5 90Z','#819add')+
 p('M36.7 113.6Q29.9 118.7 27.8 123.6Q25.8 128.1 28.1 132.5L28.3 135.1Q23.9 132 24.7 127.4Q25.6 120 34.2 114.2Z','#9eb6ee')+
 p('M28.7 132.2Q29.5 135.8 32.6 139.5Q35.1 143.3 33.2 147L31.8 148.3Q33.1 143.6 30.6 140.7L28.5 137L27.8 134.5Z','#9c8ed8')+
 p('M37.1 144.7Q39.7 149.7 37.8 154.7L35.1 158.5L33.6 158.6L35.1 155.3Q36.7 150.7 35.7 147.4Z','#bc96de')+
 p('M41.2 158.9Q38.6 163 37.9 166.6Q37.9 171.8 42.1 174.2L43 176.1Q38 174.5 36.8 171.2Q35.2 165.6 38.1 161.9Z','#d2a4e8')+
 p('M91.4 85.6Q93.4 94.1 100.6 99.9L103.4 103.1L104.6 107.1Q98.7 103.5 96.7 100.9Q91.7 96.7 89.9 90.5Z','#829cdf')+
 p('M100.1 102.8Q102.9 108.7 110 111.7L115.1 114.5L116.7 116.7L114.4 116.2Q108 113.7 104.6 111.7Q100.9 109.2 99.7 106.2Z','#a5b9ee')+
 p('M115.8 119.9Q121 124.4 119.3 131.3Q118.7 134 116.8 136.1L115.5 136.4Q119 130.1 117.4 125.1L115.1 121.1Z','#c4b2ee')+
 p('M105.5 136.4Q103.3 140.8 101.5 144.2Q100.1 148.1 102.1 152.7L102.2 155.1Q98 152.4 98.6 148.3Q99.1 142.1 102.6 138.5Z','#a48bd3')+
 p('M105.1 157.5Q109.2 162.6 109.6 167.5Q109.8 173 106.6 176.7L105.4 177.7Q107.7 172.1 106.4 167.5Q105.1 163.8 103.6 161.5Z','#d1a7e5')+
 l('M31.8 119.1L29.6 121.5M26.6 126.7L26.3 129.1M37.3 151.9L36.6 154.1M107 112.4L109.7 113.5M118 126.4L118.2 128.3M107.4 165L108.2 167.1','#e2d2f7',.5));
const scatteredCurlTips=g('loose-split-curl-tips',
 p('M32.9 140.1Q36.5 144.2 33.3 150.4Q31.8 153.6 27.6 156.3Q25.8 157.3 23.3 156.7Q28.1 154.1 29.9 150.1Q32 145.5 30 143.4Z','#856cae','#594277',.53)+
 p('M31.7 145.5L32.5 146.1Q32.5 149.1 30.4 151.6L28.4 153.4L28.7 152.1Q31.2 149 31.7 145.5Z','#c6a4d9')+
 p('M41.1 155.6Q37.8 160.7 38.1 165.8Q38.4 168.6 41.2 171.2L43 173.5L42 174.2Q37.9 171.6 36.9 167.9Q35.3 162.4 39.7 157.1Z','#aa76bd')+
 p('M36.8 164.4Q35.8 169 38.8 172.8L42.2 175.4L43 177.1L41.6 177L38.9 175.3Q34.4 171.5 35.7 167.1Z','#cea0d5')+
 p('M115.4 141.6Q111.8 146.5 114.2 150.9Q116 153.5 121.1 154.5L121.8 155.6Q116.7 156 113.5 153.5Q109.9 150.7 111.1 146.6L113.2 143.2Z','#986ab0','#634780',.53)+
 p('M113.1 146.2L113.8 145.9Q112.3 149.9 115.6 151.8L117.3 152.7L116.5 153.2L115.1 152.9Q111.3 150.7 112.5 147.9Z','#c5a2d8')+
 p('M106.5 158.9Q110.1 163.8 108.9 168.5Q108.1 173.4 105.6 176.3L104.7 178.1L103.6 178.5L104.4 175.8Q107.5 170.8 106.4 165.1L105.2 162Z','#9b70b3')+
 p('M108 166.8L108.6 167.7L108.3 169.2L107.5 170L107 169.9L107.6 168.6Z','#dab0de')+
 p('M106 163h1v1h-1ZM108 169h1v1h-1ZM39 167h1v1h-1Z','#ad81bd')+
 p('M107 164h1v1h-1ZM107 169h1v1h-1ZM38 167h1v1h-1Z','#c699d2')+
 p('M92.3 173.1Q95.1 174.7 96.6 177.4L97.2 180.2L96.7 181.7L95.9 180.7Q95.1 176.6 92.6 175.1L91.5 173.6Z','#d29dd1'));
// These openings follow the existing split at the bottom of the inner wave.
const backCurlParting='<defs><clipPath id="gemini-back-curl-parting"><path clip-rule="evenodd" d="M0 0H140V226H0Z M94 152h1v6h-1Z M95 156h1v5h-1Z M96 158h1v5h-1Z"/></clipPath></defs>';
const backHairShape='<g id="gemini-review-back-hair-shape" clip-path="url(#gemini-back-curl-parting)">'+clearSvg(r13BackCap+underCurlMasses+r13HairRoots+r13InnerCurls+r13LeftCurls+r13RightCurls+r13StrandFaces+r13FineLocks+r13CurlStrata+r13OuterCrestFaces+graduatedCurlFaces+scatteredCurlTips)+'</g>';
// Pigment follows the existing curl silhouette, including its narrow openings.
const coolCurlPlanes=g('review-cool-curl-planes',
 p('M45.4 100.7Q47.7 108 40.8 115L33.8 121.7Q30.6 126.7 33.3 132.8C36.6 138.4 38.6 142 39.2 146.5L37.5 150.6L34.2 149.9Q36.6 145.5 33 140.4L28.6 133.4Q25.2 126.3 30 120.4L37.3 114.4Q44.6 108.6 45.4 100.7Z','#555b99')+
 p('M96.2 98.4Q101.1 105.8 109.2 109.5Q116.7 114 118.8 120.3Q121.1 126.9 117.6 132.8L111.8 140.8Q108.8 144.7 111.1 150.4L108.7 151.2Q104.8 145.9 108.6 140.1L114.2 132.4Q117.9 126.5 114.5 120.2Q111.5 115.4 106.2 112.7Q99.8 109.6 96.2 103.7Z','#555b9a')+
 p('M47.1 86.7L49.6 87Q50.1 94.5 46.7 101.1L45.4 103.4L44.2 102.8Q46.3 95.7 47.1 86.7Z','#789cdb')+
 p('M43.7 104.8L45.2 104.6Q42 110.1 36.2 113.8L34.7 114.2L35.4 112.1Q40.7 108.8 43.7 104.8Z','#8092cf')+
 p('M32.6 115.5L35 114.7L34 116.1L30.2 119.8Q26.6 125.1 27.3 129.3L26.2 131.6L24.5 131.9Q22.8 127.8 25.8 122.5Q28.3 118.1 32.6 115.5Z','#88a9e6')+
 p('M24.6 131.5Q26.1 131.9 27.5 130.7Q28.5 136 31.9 139.7L32.7 142L31.2 143.4Q27.8 140.3 26.3 137.4L25.4 134.4Z','#786bb1')+
 p('M90 85.7Q94.4 90.7 98.3 97.8L99.8 100.4L99.1 101.8L97.5 100.7Q94 96 91 93.9L89.4 92Z','#7296d7')+
 p('M99.7 103L101.1 102.2Q104.3 106.1 107.4 108.1L108.3 109.5L107.2 110.3L106.6 109.7L105.5 109.5Q102.2 108 100 105.9Z','#8196d3')+
 p('M108.8 109.7L110 110.1L111.1 111.1L109.7 112.7L108.6 112L108.6 111.2L107.7 111L107.8 110.3Z','#625b91')+
 p('M107 109h1v1h-1ZM108 110h1v1h-1Z','#9ca8dc')+
 p('M97 98h1v1h-1ZM99 100h1v1h-1ZM104 106h1v1h-1Z','#a5b4e8')+
 p('M98 99h1v1h-1ZM101 104h1v1h-1ZM103 106h1v1h-1Z','#949ed8')+
 p('M112.1 113.6L113.4 113.4Q118.7 117.5 120.1 122.1L119.7 124.3L118.5 124Q117.8 121.1 115.5 118.4L112.9 116.1Z','#7d9bd6')+
 p('M119.3 126.3L120.4 125.5L120 128.6L119 130.5L117.9 130.9L118.3 129.2Z','#8ba5dd')+
 p('M117.7 132.4L119.4 132.1Q118 135.6 114.8 138.1L112.5 141.3L111.2 143.3L109.7 142.5Q110.1 138.4 113.6 135.3Z','#8074ba')+
 p('M43.8 105.5L45.8 103.3Q45 107.8 39.5 112.4L36.9 113.7L38.4 111.6ZM27.3 121.5L29.7 119.6Q27.6 123.8 27.3 127.1L26.3 129L25.9 126.9Q26.1 123.5 27.3 121.5Z','#adc5ee')+
 p('M95.5 96.8L97.3 96.8Q99.4 101.6 103.3 104.6L102.6 105.4Q98.4 102.8 95.5 96.8ZM119 122.8L119.8 124.5L119.4 128.5L118.3 130L118.6 126.6Z','#adc3eb')+
 p('M29.5 137.7Q33.2 141.6 33.8 145.7L33.3 149.2L31.8 150.3Q32.4 147.5 31.9 145L29.9 141.6L28.5 139Z','#7a77b7')+
 p('M112.3 137.7L113.3 138.8Q110.6 143.8 112 146.3L113.7 149.8L112.9 150.8L110.8 148.4Q108.8 145.3 110.1 141.7Z','#7774b5')+
 // Follow the long shoulder curls through the turns next to the outer sleeves.
 p('M45.3 104.9Q43.9 111.5 38.7 117.2Q35.1 121.3 34.9 127.6Q34.8 133.4 39.2 138.8L41 143.7L40.2 147.3L38.9 144.6Q38.1 142.2 36.3 139.7Q31.3 134.1 31.7 128.2Q31.9 121.3 36.5 116.8Q42.3 111.5 45.3 104.9Z','#504777')+
 p('M45.8 98.5Q45.1 104 43 107L41.8 107.4L42.1 106Q43.9 103.1 44.6 101.6Z','#9dade7')+
 p('M39.6 111.8L41 110.9L40.6 112.3Q36.8 115.1 34.9 117.6L33.8 118.3L34 117.1Q35.9 114.7 39.6 111.8Z','#a7b5e5')+
 p('M35.8 123.9Q34.5 131.5 39 136.2Q42.6 140.5 43.3 146.1Q43.5 150.5 41.1 154.7L39.7 156.3Q41.7 151.4 41.6 147.5Q41.3 142.2 37.5 137.6Q33.7 133.6 34.2 128.8Z','#c49cdc')+
 p('M53.7 113.3Q53.2 121.4 50.2 127.1Q46.4 135.5 49.4 142.7L51 146.3L51.1 149.7Q47 144.4 46.2 139.3Q45.2 132.3 49.2 125.7Q51.4 120.3 52.3 116.4Z','#5d447a')+
 p('M92.6 96.1Q95.5 103.2 101.7 107.1Q107.8 111.3 110.5 118L111.4 124.5L109.7 127.1Q109.6 120.6 106.3 116.4Q103.8 112.5 99.2 109.8Q94.3 106.4 91.7 101.4Z','#554777')+
 p('M92.5 94.5Q95.1 99.9 99.3 102.8L101.5 104.8L101.3 105.9L99.9 105.5Q94.3 102.2 92.5 96.9Z','#9faee3')+
 p('M102.6 105.9Q105.4 107.8 107.3 110.2L108.6 112.9L107.2 112Q105.3 110 102.5 108L101.9 106.7Z','#665385')+
 p('M107.6 127.2Q107.2 133.3 103.5 138.8Q99.7 144.6 101.3 149.8L103.7 154.7L103.3 157.5Q100 154 98.8 149.2Q97.7 144.4 101.3 138.7Q104.8 133.9 105.8 129.3Z','#56416f')+
 p('M110.1 130.4Q108.6 136 105 140.6Q101.8 144.6 103.2 149.2L105.3 153.5L105.8 156.7L104.3 155.2Q101.3 151.7 101.2 147.6Q101 143.3 104.7 138.3Q108.3 134.2 108.9 131.2Z','#c39ddd'));
const curlPigmentMask='<defs><mask id="gemini-review-curl-pigment-mask" x="0" y="0" width="140" height="226" maskUnits="userSpaceOnUse" style="mask-type:alpha"><use href="#gemini-review-back-hair-shape"/></mask></defs>';
const hairBack=backCurlParting+backHairShape+curlPigmentMask+'<g mask="url(#gemini-review-curl-pigment-mask)">'+clearSvg(coolCurlPlanes)+'</g>';

export const remake={
 id:'gemini',label:'双星猫灵 · 点颊交膝',
 references:[
  'ai-reference/gemini/standard.jpg','ai-reference/gemini/README.md','ai-reference/gemini/a-pose.png','ai-reference/gemini/A-POSE.md',
  'qq-show-classic/top/default.gif','qq-show-classic/bottom/default.gif','qq-show-classic/makeup/default.png',
  'qq-show-classic/outfit/薄荷裙套装.gif','qq-show-classic/outfit/粉色背心蓝裙套装.gif','qq-show-classic/outfit/灵动开衩裙套装.gif',
  'qq-show-classic/front-hair/炫紫闪耀双马尾卷发.gif',
  'qq-show-classic/front-hair/炫紫飘逸长发.gif',
  'qq-show-classic/front-hair/白金蝴蝶结波浪长发.gif','qq-show-classic/front-hair/红棕公主卷发.gif','qq-show-classic/top/白色毛绒环扣外套.gif',
  'qq-show-classic/bottom/黑色短裙白靴.gif','qq-show-classic/outfit/吊带猫印花白长靴套装.gif','qq-show-classic/headwear/灵动猫耳.gif',
  'ai-girls-atlas/characters/gemini/README.md','ai-girls-atlas/encyclopedia/personas/gemini.md','ai-girls-atlas/docs/10-variant-guide.md',
 ],
 analysis:{
  pose:'标准立绘为点颊、外托、交膝单足承重。以同版几何体块的胸廓和骨盆倾斜、关节人偶的肩肘腕及交膝承重对齐，抬脚裸足的外旋体面和被裙遮挡的上腿转面为制作推定。',
  classic:'肩臂、掌跟和膝踝用连续主面交接。袖装用受力折面、窄峰和暗谷区分里布与外层，金边随翻口转暗。',
  construction:'第20轮。托袖里外暗边踏阶延至肘后，暖腕背只留一簇亮色，短裙斜褶偏向承重脚，邻袖蓝发先收亮再分短岔。',
 },
 landmarks:{head:[69.5,69],neck:[70,89],shoulders:[[56.7,96],[82,96.5]],elbows:[[48.5,112],[94,115]],wrists:[[56,94],[107,107]],waist:[69.5,121],hips:[71,137],knees:[[62.5,166],[69.6,168]],ankles:[[59,196.5],[85.5,189.7]],floor:214},
 body,
 calibrationParts:{head:face,torso,leftUpper,leftForearm,rightUpper,rightForearm,leftHand,rightHand,leftArm:leftArm.full,rightArm:rightArm.full,leftLeg,rightLeg,bareLegs},
 poseCorrespondence:{leftForearm:{reason:'The bent-arm silhouette is directly authored from elbow to cheek hand. Old anchors remain historical comparison points.',oldProbeCenter:[51.3322,102.4729],newProbeCenter:[52.8,102.1],tangent:[7.5,-19],oldWrist:[55.6322,92.5729],newWrist:[56,94],pointingFingertipUnchanged:true,palmContourUnchanged:false,notForScoreSampling:true}},
 calibrationGeometry:{leftTarget,rightTarget,legContours,calfControls,calfProfiles,calfLocalAdjustments,calfArcLengths:Object.fromEntries(Object.entries(calves).map(([side,calf])=>[side,calf.length])),calfSamples:Object.fromEntries(Object.entries(calves).map(([side,calf])=>[side,[.2,.35,.5,.65,.8].map(sValue=>{const point=calf.sample(sValue);return {s:sValue,center:point.center,axis:point.axis,desiredNativeWidth:point.width};})])),calfNeighbourSamples:Object.fromEntries(Object.entries(calves).map(([side,calf])=>[side,[.74,.76,.78,.8,.82,.84,.86].map(sValue=>{const point=calf.sample(sValue);return {s:sValue,center:point.center,axis:point.axis,desiredNativeWidth:point.width};})])),legConstruction:'Continuous calf envelopes, source-default belly and taper, default support foot and authored angled lifted foot.',leftUpper:{center:[52.4,104.5],tangent:[-9,16]},leftForearm:{center:[52.8,102.1],tangent:[7.5,-19]},rightUpper:{center:[87.1,105.4],tangent:[12,18]},rightForearm:{center:[100.1,111.1],tangent:[15,-9]}},
 calibrationCleanup:{skinEdgeEvidence,legEdgeEvidence,armUnionEvidence,nativeFootTransfers,faceRepairEvidence,limits:'Local correspondence and pixel-transfer diagnostics are not an aesthetic pass or a whole-body dimension guarantee.'},
 calibrationSamples:[{part:'leftUpper',center:[52.4,104.5],tangent:[-9,16],baseline:'upper'},{part:'leftForearm',center:[52.8,102.1],tangent:[7.5,-19],baseline:'forearm'},{part:'rightUpper',center:[87.1,105.4],tangent:[12,18],baseline:'upper'},{part:'rightForearm',center:[100.1,111.1],tangent:[15,-9],baseline:'forearm'}],
 layers:{back,'hair-back':hairBack,legs,bottom,'top-body':topBody,face,'hair-front':hairFront,prop,'top-arms':topArms,headwear},
};

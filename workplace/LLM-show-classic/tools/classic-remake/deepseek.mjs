// DeepSeek — separately authored classic doll. All clothes follow this body.
// Coordinates are native 140 × 226, with the original default head/feet anchors.
import {sharp,toPixelSvg} from '../pixel-svg.mjs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {readFile} from 'node:fs/promises';
import {doc,group,nativeSkin,normalContour} from '../classic-remake-kit.mjs';
import {contactInputKey,upperContactInputs} from '../../../frontend/classic/src/classic-compatibility.mjs';
const p=(d,fill,stroke,width=.65)=>nativeSkin(`<path d="${d}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"`:''}/>`);
const l=(d,stroke,width=.6)=>p(d,'none',stroke,width);
const g=(id,markup)=>`<g id="deepseek-${id}">${markup}</g>`;
const pixels=(points,color)=>`<path shape-rendering="crispEdges" fill="${color}" d="${points.map(([x,y])=>`M${x} ${y}h1v1h-1Z`).join('')}"/>`;
const sk={ink:'#ce8c5c',shadow:'#efb58c',mid:'#f7d5b8',light:'#fbe4cc',shine:'#fee9d5'};
const h={ink:'#202b47',dark:'#2e4268',shadow:'#3b5783',mid:'#507bad',light:'#83b8dd',shine:'#b8d9e7'};
const b={ink:'#25283e',deep:'#2b304b',shadow:'#3d4768',mid:'#4b577b',light:'#7a8da8',shine:'#a6bbce'};
const w={ink:'#7c8ba6',shadow:'#b4bdd1',mid:'#dde2ed',light:'#f8f7fb',shine:'#ffffff'};
const gold='#bea677';
const leftPose=markup=>`<g transform="rotate(11.5 57 97)">${markup}</g>`;
const nativeSource=relative=>fileURLToPath(new URL(`../../../../qq-show-classic/${relative}`,import.meta.url));
async function frozenLayer(layer){
 const svg=await readFile(new URL(`./inputs/deepseek/r25-${layer}-design.svg`,import.meta.url),'utf8');
 const prefix=`<g id="deepseek-${layer}">`;
 const start=svg.indexOf(prefix);
 if(start<0||!svg.endsWith('</g></svg>'))throw new Error(`Invalid frozen DeepSeek ${layer} source`);
 return svg.slice(start+prefix.length,-'</g></svg>'.length);
}

async function leftNativeSkinCoverage(markup){
 const {data,info}=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226">${markup}</svg>`)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 // The real GIF arms have fully covered pigment steps. Resolve only this
 // rotated skin silhouette at native size before composing sleeves or cloth.
 // Its alpha threshold remains inspectable in the retained raw measurements.
 for(let n=3;n<data.length;n+=4)if(data[n]>128)data[n]=255;
 return (await toPixelSvg(await sharp(data,{raw:info}).png().toBuffer())).replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,'');
}

async function continuousSkinEdge(markup){
 const {data,info}=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226">${markup}</svg>`)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const original=Buffer.from(data);
 for(let y=88;y<146;y++)for(let x=1;x<139;x++){
  const n=(y*140+x)*4,[r,gg,b,alpha]=original.subarray(n,n+4);
  if(alpha<=128||r<170||r-gg<12||gg-b<10)continue;
   const litEdge=original[n-4+3]<=128||original[n-560+3]<=128;
   const shadedEdge=original[n+4+3]<=128||original[n+560+3]<=128;
   if(litEdge||shadedEdge){
    const pigment=shadedEdge?[201,134,93]:[219,157,113];
    [data[n],data[n+1],data[n+2]]=pigment;
   }
 }
 // Alpha is retained byte-for-byte: this repairs pigment coverage inside the
 // existing native silhouette, without widening the calibrated arm/hand mask.
 return (await toPixelSvg(await sharp(data,{raw:info}).png().toBuffer(),{title:'DeepSeek native skin pigment continuity'})).replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,'');
}

async function liftLeftSkirt(markup){
 const {data,info}=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" shape-rendering="crispEdges">${markup}</svg>`)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const result=Buffer.alloc(data.length);
 const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
 const tension=(x,y)=>smooth((64-x)/20)*smooth((y-122)/15);
 for(let y=0;y<226;y++)for(let x=0;x<140;x++){
  // Inverse mapping covers each destination once, preventing forward-shift holes.
  // The waist/right skirt stay anchored; the left cloth pinch and hem rise as one.
  let sx=x,sy=y;
  for(let pass=0;pass<12;pass++){const amount=tension(sx,sy);sx=x+7*amount;sy=y+6*amount;}
  const xx=Math.round(sx),yy=Math.round(sy);
  if(xx<0||xx>=140||yy<0||yy>=226)continue;
  data.copy(result,(y*140+x)*4,(yy*140+xx)*4,(yy*140+xx)*4+4);
 }
 return (await toPixelSvg(await sharp(result,{raw:info}).png().toBuffer(),{title:'DeepSeek lifted left skirt following its pinching hand'})).replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,'');
}

// Preserve the real default cheek/chin/ear silhouette rather than approximating
// it with a generic oval. Only internal feature pixels are cleared for repaint.
const faceReference=await sharp(nativeSource('makeup/default.png')).ensureAlpha().raw().toBuffer({resolveWithObject:true});
const neutralFace=Buffer.from(faceReference.data);
const at=(x,y)=>(y*140+x)*4;
for(let y=55;y<=84;y++){
 const xs=[];for(let x=45;x<95;x++)if(faceReference.data[at(x,y)+3]>128)xs.push(x);
 if(!xs.length)continue;
 for(let x=xs[0]+2;x<=xs.at(-1)-2;x++){
  const n=at(x,y);if(faceReference.data[n+3]!==255)continue;
  // A coherent warm face plane avoids rectangular eye-erasing seams while
  // keeping the source's outer two-pixel skin contour, chin and ear shading.
  const t=Math.min(1,Math.abs(x-69.5)/17),shade=Math.max(0,(y-76)/10);
  const center=[253,231,207],edge=[251,218,187];
  for(let c=0;c<3;c++)neutralFace[n+c]=Math.round(center[c]*(1-t*.62)+edge[c]*t*.62-shade*(c===0?0:c===1?2:4));
 }
}
const head=(await toPixelSvg(await sharp(neutralFace,{raw:faceReference.info}).png().toBuffer())).replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,'');

const faceBase=g('face',head+
 // Slightly lifted brows, full classic eyes and tiny rice-grain highlights.
 l('M57.3 65.2Q61.2 63.2 65 65.3M74.3 65.1Q78.3 62.9 81.8 64.8','#4a5c7c',.7)+
 p('M56.8 69Q60.4 65.7 64.7 68.2L65.2 72.7Q61.4 75.3 57.8 72.6Z','#fffbf4','#685461',.5)+
 p('M73.9 68.2Q78.1 65.8 82 68.8L81 73Q77.5 75.1 74 72.9Z','#fffbf4','#685461',.5)+
 p('M59.2 68.2Q61.8 66.8 63.5 68.6L63.6 72Q61.4 74.8 59.3 72.4Z','#43507d')+
 p('M75.6 68.3Q77.7 66.8 79.9 68.3L79.7 72Q77.6 74.7 75.7 72.5Z','#43507d')+
 p('M59.4 71.2Q61.3 72.1 63.4 70.8L63 72.7Q61.3 74 59.8 72.8Z','#8bbfd4')+
 p('M75.8 71.1Q77.7 71.9 79.8 70.8L79.3 72.8Q77.8 74 76.2 72.8Z','#8bbfd4')+
 p('M60.7 68.2h1.4v3.7h-1.4Z M77.1 68.2h1.3v3.5h-1.3Z','#252b49')+
 p('M59.7 68h1.4v1.5h-1.4Z M76 68h1.5v1.5H76Z M62.4 72.1h.7v.7h-.7Z M78.8 72.1h.7v.7h-.7Z','#ffffff')+
 l('M56.6 68.7Q60.8 65.7 64.9 68M56.5 68.7L55.6 67.7M74.1 68Q78.1 65.4 82.2 68.6M82.2 68.6L83.1 67.6','#3e334b',.95)+
 l('M69 74.4L68.5 76L69.5 76.4',sk.shadow,.6)+
 p('M56.8 77Q59.6 75.9 62.5 77.3L61.4 79Q58.9 79.2 57.1 78.3Z','#efb5a5')+
 p('M77.4 77.1Q80.3 75.7 82.5 77.1L81.9 78.6L78.3 79.1Z','#efb5a5')+
 l('M65.6 79.5Q67.1 81.6 69.1 79.6Q71.2 81.7 72.7 79.5','#a9747a',.65)+
 l('M67.4 82Q69.3 82.7 71 82','#f2bbb1',.6)+
 p('M74.7 79.5Q75.2 78.8 76.1 79.3L76.2 80.4L74.9 80.5Z','#fffdf0',w.shadow,.3)+
 // Small full-coverage clusters recover the depth of native lashes and pupils.
 pixels([[57,68],[58,67],[59,67],[60,67],[61,67],[62,67],[63,67],[64,68],[74,68],[75,67],[76,67],[77,67],[78,67],[79,67],[80,67],[81,68]],'#362c42')+
 pixels([[60,69],[61,69],[61,70],[61,71],[77,69],[78,69],[78,70],[78,71]],'#282b48')+
 pixels([[59,68],[60,68],[76,68],[77,68]],'#fffef8')+
 pixels([[60,73],[61,73],[62,72],[77,73],[78,73],[79,72]],'#83bddb')+
 pixels([[66,80],[67,81],[68,81],[69,80],[70,81],[71,81],[72,80]],'#a96979')+
 pixels([[74,79],[75,79],[74,80]],'#fffef4')+
 pixels([[57,77],[58,77],[80,77],[81,77]],'#e9ac9b'));

const torso=g('body-torso',
 // Incline the ribs toward the raised screen-left shoulder. The pelvis turns
 // back toward the forward leg and eases into the existing thigh anchors.
 p('M65.8 85.3Q69.8 87.3 74 85.6L74.2 90.7C77.2 92 81.8 93.7 82.9 95.7Q83.8 102 81.1 107.7C78.9 112.1 77.2 115.6 78.1 120.1C79.2 124.5 82.9 129.3 83 134.7Q84.5 140.6 81 146.8L80.8 150.3L72.2 150.3Q71.3 147.1 69.5 145.9Q67.7 147.1 66.7 150.3L57.2 150.3Q54.8 142.5 58.5 136.8C60.2 130.1 62.4 125 61.2 119.5C60.3 114.4 56.4 108.7 55.6 104Q53.8 97.5 55.7 93.7C59.1 91.8 63.1 91.9 65.2 90.7Z',sk.mid,sk.ink,.65)+
 p('M67.1 91.2Q69.2 92.3 72.7 91.5L73.8 93.5Q70.7 94.7 67.7 93.9L63.6 95.2Q61.4 100.1 64.4 106.5L67.6 111.3Q70.3 116.2 69.3 122.5Q68.8 128.7 63 133.6Q65.7 127.5 65.5 122Q65.5 116.1 62.2 110.7Q59.9 106.3 59.6 101.1L60.7 95.9L66.5 93.1Z',sk.light)+
 p('M78.4 100.5Q79 104.9 76.1 109.8Q73.9 114 74.3 118.1Q74.8 122.5 77.4 128.4L75.4 127.8Q71.9 122.2 72.3 117.4Q72.1 113.5 75.3 108.1Z','#efbd9d')+
  p('M63.3 132.6Q66.1 130.3 68.9 130.6L69.8 131.5Q66.1 131.3 62.5 134.4L61 136.4Z','#fbe4cc')+
 p('M58.6 131.8Q57.9 139.4 58.5 145.7L60.2 149.2L61.4 148.9Q59.7 142.3 61.3 136.2L63.4 129.9Z',sk.shadow)+
 p('M77.6 125.8Q80 131 80.8 136.1L80.9 141.3L79.4 145.2Q80.4 135.7 77.6 130.3Z',sk.shadow)+
 l('M61.9 129.8Q64.6 128.2 66.5 128.8M73.8 129Q75.6 128.4 78 130.1',sk.shadow,.42)+
 p('M65.6 85.8Q69.8 88.9 74 86L74.1 89.3Q69.7 92 65.8 88.9Z',sk.shadow)+
 l('M62.3 95.4Q65.2 94.4 68.5 95.3M71.3 95.6L75.5 95.6M70 117.6L70.5 119.3',sk.shadow,.45));

// R8 left arm is authored in its actual final coordinates. The shoulder and
// pinching wrist are retained, while the elbow is placed toward the torso so
// upper arm, forearm belly and taper are no longer one narrow diagonal rail.
const pinchingThumb=g('thumb-over-the-pinch',
 p('M37.1 134.8Q38.1 133.1 39.8 133.8L41.7 134.8Q42.8 135.4 42 136.3Q41.4 136.9 40.3 136.3L38.8 135.7L37.5 136.6Z',sk.mid,'#b47553',.48)+
 p('M38 134.5Q38.6 134.1 39.4 134.4L41 135.3L40.8 135.7L39.1 135.1L37.8 135.6Z',sk.light)+
 p('M38.5 135.2L39.5 135.2L41 136.1L40.5 136.4L38.9 135.9L38.1 136.2Z','#e1a984'));
const leftArmDrawing=g('body-left-arm',
  p('M56.8 94.6C54.5 93.9 52.4 96.5 52 100.4C51.9 105.9 50.6 110.3 49.2 114Q48.4 116.2 48.7 118.2C46.8 121.5 42.9 124.4 39.3 127.8L37 130.5Q34.1 131.8 33.6 134.3Q32.8 136.5 33.5 138.3Q34.1 139.6 35.6 139.7Q37 139.8 37.7 138.8Q39 138.8 39.6 137.6Q41.5 138.4 42.1 137.2Q42.7 136.3 41.9 135.1L40.6 133.8Q42 133.1 42.8 132L47.9 127.7Q51.3 123.6 53.1 120.6Q54.2 118.6 53.6 116.4Q53.5 115.1 54.8 111.7L58 102.2C59.6 98.3 59.1 96 56.8 94.6Z',sk.mid,sk.ink,.65)+
 // Deltoid/brachialis are a short round field, not a full-length white stripe.
  p('M55.3 96.1Q53.7 98.3 54 102.3Q53.6 107.4 51.9 111.4L51.1 113.8Q53.2 111.9 54.6 108L56.9 101.2L57.1 97.2Z',sk.light)+
  p('M58 98.7Q59 101 56.9 105.6L54.9 108.8L54.1 108.4Q56.5 102.8 56.6 100.7Z','#efbd9d')+
  p('M53.3 106.7Q53.4 110.5 51.5 114.3L50.2 116.2L49.5 115.7Q50.1 112.7 51.9 110Z',sk.shadow)+
 // A short elbow turn leads into a fuller proximal forearm and narrow wrist.
 p('M50.5 114.8Q49.1 116.9 49.6 118.8Q50.6 119.8 52 119.2L53 118.3L52.4 116.5Z',sk.shadow)+
 p('M49.9 117.4Q50.1 118.8 51.7 118.6L52.1 117.8L51.4 117Z',sk.light)+
 p('M50.1 120.2Q47.1 121.7 44.2 125.2L39.3 130.4L38.5 132.3L39.7 133.2Q43.5 130.3 45.4 128.1Q48.6 124.4 51.1 121.2Z',sk.light)+
 p('M46.7 125Q43.8 127.5 41.7 130.5L40.8 132.1L42.2 131.9Q45.6 129.1 48.1 125.6Z',sk.shadow)+
 // The heel is a small rounded fleshy plane, not the pointed end of a rail.
 p('M37.1 131.5Q34.6 132.8 34.3 135.1Q34 137.1 35.5 137.6L37 137.2Q38.2 135.4 39.4 134.5L39.2 133Z',sk.light)+
 p('M39.5 130.6Q40.1 131.1 40.7 132L39.7 133.3Q38.8 133.6 38.2 134.5L37.1 134.1Q37.3 132.7 39.5 130.6Z','#efbd9d')+
 p('M38.1 132Q38.4 132.9 37.7 133.8L36.6 135.6L35.9 135Q36.1 133.6 38.1 132Z','#f1c8a6')+
 p('M37 135Q38.1 134.4 39.1 135.7L38.9 136.7L37.5 137.8L36.2 138.1L35.8 137Z',sk.light)+
 p('M35.5 138.1L36.5 138.7L37.3 138L38.1 136.7L37.2 136.8Z',sk.shadow)+
 p('M39.1 136.8L40 136.2L41.5 136.8L41.1 137.4L40.3 137.7Z','#dfa580')+
 l('M36.1 137.7L36.8 137.4',sk.shadow,.42));
const leftFingerRoot=g('r5-pinching-finger-root',
 pixels([[35,136],[35,137]],'#f8d2ae')+pixels([[36,138]],'#f2c29e'));
const leftArm=leftArmDrawing+leftFingerRoot+pinchingThumb;
const leftHand=''; // Palm and fingers are continuous with leftArmDrawing above.
const rightArm=g('body-right-arm',
 // A rising forearm turns into a flatter, fuller heel under the ceramic foot.
 // Short bent fingers wrap up the outside of the bowl away from its foot.
 p('M81.2 97.1C84.3 96.1 86.1 100.4 87.4 104.2L91.5 112.8Q92.9 114.9 95 113.7L101.4 109.1Q102.9 107.2 104.8 107.8L106 108.5Q107.6 109 109.1 108.1L110.3 105.8Q110.8 104.6 111.8 104.8Q112.6 105.3 111.8 106.7L111.5 107.5L113.2 106Q114.3 105.1 115 105.8Q115.4 106.6 114.4 107.4L113.4 108.3Q113.7 109.3 112.6 110.2Q109.2 113.7 104 113.4C101.3 115.4 98.5 118.2 95.2 119.2Q91.7 121.1 89.5 117.9Q88.2 115.9 88 112.4L81.5 103.9Q79.6 100 81.2 97.1Z',sk.mid,sk.ink,.65)+
 p('M82 98.9Q84.2 98.5 85.5 102.5L90.4 113.9Q91.1 115.8 92.8 116.1L92.6 117.5Q90.7 117.7 89.5 113.9L84.8 106.3Z',sk.light)+
 p('M84.6 99.2Q85.8 100.7 86.8 104L88.6 108.9L88.1 111Q86.4 107.6 85.9 105Z','#efbd9d')+
 p('M94 114.8Q97 113.3 100 110.8L102.7 108.5Q104 108.1 104.4 109.2Q100.5 114.2 95.6 117.4L93.4 117.2Z',sk.light)+
 p('M95.2 117.3Q98.5 115.4 101.4 112.2L102.7 111.2Q101.2 114.6 97.7 117.1L95.1 118.2L93.7 118Z',sk.shadow)+
 p('M89.7 113.4Q91.4 116.8 94.1 116.4L95.3 117.4Q93.2 119.4 91.1 117.4L89.7 115.4Z',sk.shadow)+
 p('M90.8 114.9Q92 116 93.6 115.8L94.4 116.5Q92.5 117.2 91.1 116.2Z','#f5d8ba')+
 p('M102.1 110.4Q103.3 108.8 105 109.3Q107.2 110 109.8 108.9Q109 110.4 107.9 110.9Q105.9 112.2 103.4 111.8L102.4 112Z',sk.light)+
 p('M102.4 109.3Q103.4 107.9 104.6 108.4L106.4 109.5L105.6 110.1L104.1 109.5L102.6 110Z','#efbd9d')+
 p('M109.7 108.1L110.8 105.9L111.4 105.4L111 107.2L110.5 108.3Z M111.6 108.6L113.5 106.8L114.5 106L114.6 106.6L113.8 107.4L112.4 108.8Z',sk.light)+
 p('M103.9 112.2Q106.5 112.8 109 111.3L112.7 109.2Q111.7 111 109.3 112.1Q106.7 113.2 104.1 112.9Z',sk.shadow)+
 l('M105.6 110.7Q107.2 110.7 109 109.3M111 109.3L112.6 108.4','#c88a68',.48)+
 p('M99.8 111.2L98.1 113.8L96.4 115L96.2 116.1Q99.1 114.9 100.8 112.3Z',sk.shadow)+
 l('M90.3 115.4L91.4 115.7',sk.shadow,.42));
const rightHand=''; // One arm/palm silhouette; only intrinsic turning planes.

// A second calibration pass uses the real default skin contour and its tonal
// clusters, translated row-by-row rather than approximated with thinner calves.
// No bitmap is embedded: the result is colored, editable SVG pixel-run paths.
const referenceLegPixels=await sharp(nativeSource('bottom/default.gif')).ensureAlpha().raw().toBuffer();
function defaultLegPaths(stockings=false){
 const palette=new Map();
 for(let y=145;y<212;y++)for(let x=45;x<85;x++){
  const n=(y*140+x)*4,a=referenceLegPixels[n+3];if(!a)continue;
  const left=x<69, yy=left?145+Math.round((y-145)*61/66):y;
  if(stockings&&yy>202)continue;
  const xx=x+Math.round((y-145)/66*(left?3:-1));
  let rgb=[...referenceLegPixels.subarray(n,n+3)];
  if(stockings){
   // Warm source pigment is reinterpreted as an opaque knitted stocking:
   // indigo side shadow, cool gray turning plane and ivory shin, not flat white.
   const lum=(rgb[0]*.3+rgb[1]*.5+rgb[2]*.2)/255;
   rgb=lum<.77?[149,155,181]:lum<.86?[188,192,210]:lum<.94?[221,223,234]:[248,247,251];
  }
  const key=rgb.map(v=>v.toString(16).padStart(2,'0')).join('');
  if(!palette.has(key))palette.set(key,[]);
  palette.get(key).push(`M${xx} ${yy}h1v1h-1Z`);
 }
 return [...palette].map(([color,paths])=>`<path fill="#${color}" d="${paths.join('')}"/>`).join('');
}
async function tuckRearFoot(markup){
 const {data,info}=await sharp(Buffer.from(doc(markup))).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const feet=Buffer.from(data);
 const stride=info.width*4;
 // Keep the calf above the break and the entire near foot in place. Two
 // one-pixel steps bring the rear ankle and shoe inward as the heel rises.
 for(let y=194;y<214;y++)feet.fill(0,y*stride+49*4,y*stride+67*4);
 for(let y=194;y<214;y++){
  const step=y>=201?2:y>=195?1:0;
  const src=y*stride+49*4;
  const dest=(y-step)*stride+(49+step)*4;
  data.copy(feet,dest,src,y*stride+65*4);
 }
 return (await toPixelSvg(await sharp(feet,{raw:info}).png().toBuffer())).replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,'');
}
const bareLegs=g('default-calibrated-body-legs',await tuckRearFoot(defaultLegPaths()));
const calibratedTorso=torso;
// The independent body uses its continuous neck-to-thigh torso; no separate
// pelvis patch or closed seam is painted over the native upper thighs.
const body=g('complete-natural-body',calibratedTorso+bareLegs+leftArm+rightArm+leftHand+rightHand+head+
 p('M58.9 99.2Q68.5 102.7 79.1 101.1L77.4 111.4Q68.5 113.7 60.4 110.4Z','#d6d4de','#9f9ba9',.5)+
 p('M59.8 133.3Q70.7 135.7 81.5 132.9Q82 136.8 79.6 140.2L70.4 144.7L60.9 140.8Q58.9 137.2 59.8 133.3Z','#d6d4de','#9f9ba9',.5));

const back=g('whale-tail',
 p('M79 173Q105.9 171.8 111.2 150.5Q113 143 109.9 136.4C104.3 133.4 101.3 128.8 101.8 122.2Q106.2 128.6 114.4 128.9Q119.6 128.6 125.5 120.5Q128 129.6 122.9 135Q120.9 137.1 118 138.4C119.8 160.3 106.2 181 84.3 186Z',h.dark,h.ink,.8)+
 p('M84.9 178Q108.7 174 115.8 150.9Q114.9 164.3 104.6 173.9Q96.5 182.1 85.4 182.4Z',h.mid)+
 p('M103.4 125.8Q108.6 130.9 114.9 131Q121.2 129.5 124.3 124.1Q123.3 131 117.9 134.4L115.3 136.9Q111.5 132.2 107.2 131.5Z',h.shadow)+
 p('M111.8 138Q114.4 147.7 110.4 158.2L107.4 163.4Q112 151.5 110.2 143Z',h.ink)+
 p('M113.9 137.9Q118.5 149.5 110.1 166.4L105 172.9Q113.6 155.5 112.5 147.2Z',h.shadow)+
 p('M88 178.5Q102.8 173.9 108.1 166.1L103.1 174.6Q96.3 180.2 87.3 182.4Z',h.light)+
 p('M104.1 125.9Q108.2 130.8 112.1 131.1L113.5 133.5Q107.3 132 105.3 129.5Z',h.mid)+
 p('M119 130.2Q122.1 127.2 124.2 124.2Q124.7 129.6 121 133.2L117.8 135.6Z',h.mid)+
 l('M91.3 179.9L95.1 178.6M99.1 176.6L102.1 174.6M107.6 169.7L109.2 167.4M115.9 141.8L116.2 146',h.shine,.6)+
 pixels([[112,151],[112,152],[111,156],[110,160],[104,174],[103,175],[96,179]],h.light)+
 p('M117.9 130.4Q120.6 128.2 123 124.8L122.7 128L119.2 132.1Z','#557da5')+
 p('M105.9 128.9Q109.3 132.1 112.3 132.1L113.5 134.1Q108.8 133.8 106.6 131.4Z','#557da5')+
 p('M114.7 143.7Q115.2 151.5 112 158.7L110.7 160.2Q113.4 151.9 113.3 147.6Z','#416086')+
 p('M106.2 169.7Q100.1 176.7 91.8 179L89.7 178.8Q99.3 174.8 104.3 169.9Z','#638db1')+
 l('M110.2 132.1L112 133M120.3 129.2L121.8 127.6M114.5 151.7L113.9 154M102.5 172.7L100.6 174.1','#92b9d3',.55));

const hairBackBase=g('flowing-hair-back',
 p('M51.1 57.3C52.1 45.7 65.8 41.6 77.8 45.8C90.7 47.2 94.4 59.1 91.3 74.8C91.1 85.3 100.7 91.6 101.5 102.4Q103 114.2 94.6 122.1Q102 132 93.9 143.1Q91.2 149.2 98.3 153.5Q87.6 153.3 85.8 144.2Q80.2 150.2 76.3 146.6Q82.6 141.1 79.3 132.3L57.9 127.3Q48.6 130 43.2 140.2Q37.6 150.8 27.8 146.7Q36.9 147.6 38.3 139.2Q30.5 142.3 27.6 135.1Q25.1 126.9 36.9 120.8Q42.7 117.5 44.1 112.8Q35.9 116.7 31.1 112Q28.2 108.8 31.6 102.8Q31.1 110.5 37.7 108.9Q48.4 105.8 46.2 94Q41.9 91 43 82.6Q44.9 76.5 48.3 72.3Z',h.shadow,h.ink,.8)+
 p('M54.2 61.4Q52.7 78.7 52.7 89.3Q52.5 103.3 43.4 111.9Q39 117.1 33.6 118.2Q43.2 115.3 47.1 118.1Q43.9 127.8 35.6 132.6Q31.9 135.4 34.7 138.5Q27.4 134.7 32.6 129.6Q46.8 120.8 48.8 111.9Q58.7 101.6 56.6 87.8L58.9 67.2Z',h.mid)+
 p('M84.7 61.7Q90.8 71.9 87.2 87.9Q85.3 96.9 91.5 105Q98 113.4 90.6 122.8Q87.7 129.9 91.5 136.1Q86.9 134.4 86.9 128.5Q86.6 122.8 91.4 116.7Q93.2 110.9 88.8 105.5Q82 97.1 84.4 86.7Z',h.mid)+
 p('M51.2 88.3Q55.9 99.7 47.7 109.9L46 110.8Q50.7 103.1 49.7 95.5Z',h.light)+
 p('M43.2 122.8Q43.2 128.4 37.2 133.8L35.1 136.5Q34.9 132.7 38.2 129.7Z',h.light)+
 p('M88.5 91.1Q87.8 100 93.3 106.7Q96.8 113.2 92.4 117.3Q94.3 110.9 90.5 106.3Q86.5 101.9 86.1 96.8Z',h.light)+
 l('M50 78.3Q47.4 89 50.4 96M54.6 98.2Q55 107 49.3 113.4M42 127.8L37.1 132.1M89.6 80.2Q88 87.2 89.8 92.4M90.2 120.8Q87.3 126.5 89.1 131.4',h.shine,.65)+
 l('M47.7 88.7Q44.6 98 41.5 101.9M57.2 99.1Q55.8 113.2 48.3 121.4M85 112.9Q81.8 127.8 84.2 136.9',h.dark,.65));
const hairBack=g('layered-windblown-hair',
 '<defs><mask id="deepseek-hair-air-gaps"><path fill="#fff" d="M0 0H140V226H0Z"/>'+p('M40.6 117.7Q33.3 125.5 30.8 132.3Q27.8 126.1 37.9 120.5Z','#000')+p('M92.9 112.6Q94.8 119 90.9 123Q89.1 127.4 90.1 130.2Q86.7 126.3 90 120.4Z','#000')+'</mask></defs><g mask="url(#deepseek-hair-air-gaps)">'+hairBackBase+'</g>'+
 // Thin locks cross the larger mass, leaving actual air between their tips.
 p('M47.4 84.7Q42.4 91.6 33.5 93.6Q27.6 94.9 24.7 91Q27.3 97.3 34.4 96.7Q42.8 96 47.8 90.4Z',h.shadow,h.ink,.65)+
 p('M45.5 91.8Q40.3 100.8 29.6 102.8Q23.3 104 22.9 109.2Q22 103 28.3 100.9Q40.1 97.4 43.6 92.5Z',h.mid,h.ink,.6)+
 p('M47.9 105.9Q43 113.5 34 115.9Q26.8 117.5 25.5 122.3Q24.7 116.2 32.6 113.8Q42.4 111.4 45.8 106.2Z',h.shadow,h.ink,.55)+
 p('M46.5 122.5Q46.2 132.3 38.3 139.3Q32.5 145 23.9 141.5Q31.3 143.8 37 137.1Q43.8 130.6 43.9 124.6Z',h.mid,h.ink,.6)+
 p('M45.8 134.6Q43.7 146.5 35.2 151.1Q30.9 153.5 25.9 152.8Q35.4 156.9 42.5 149Q46.8 144.4 48.2 137.5Z',h.shadow,h.ink,.6)+
 p('M95 97.7Q104.1 105.6 104.1 113.2Q103.1 121.3 98 124.4Q105.2 120.8 106.3 113.5Q106.4 103.4 96.8 97Z',h.shadow,h.ink,.6)+
 p('M93.8 131.1Q92.5 141.1 97.7 148.4Q101.6 153.1 105.5 152.9Q97.8 155.9 93 147.5Q89.7 139.1 92.1 133.3Z',h.dark,h.ink,.55)+
 p('M45 95Q38.3 100.1 32.7 101.1L30.4 100.5Q39.4 98 43.1 94.6Z',h.light)+
 p('M42.3 109.8Q39.2 113.3 34.2 114.6L31.8 114.5Q39.8 111.7 42.3 109.8Z',h.light)+
 p('M41.6 132.6Q37.4 139.5 32.1 141L30.6 140.7Q37.6 137.1 40 132.2Z',h.light)+
 l('M29 95L33.2 95.5M31.8 102L35.9 100.7M29.1 117.7L32 116.7M38.9 137.9L41.2 135.4M37.7 149.8L40.3 147.7M100.6 106.1L102.4 110.1M94.8 139.9L95.5 143.9',h.shine,.6)+
 l('M44.9 100.6Q39.1 105.9 35.2 107M48.4 117.7Q48.2 126 43.4 131.8M91.9 96Q94.3 99.3 97.5 101.8M94.1 135.4Q92.9 139.9 94.5 143.1',h.dark,.75)+
 pixels([[39,98],[38,99],[35,100],[44,108],[43,109],[42,110],[38,137],[37,138],[35,140],[99,104],[100,105],[101,107],[94,145],[95,147]],h.light)+
 // Fine inner locks interrupt wide ribbon faces: short specular facets follow
 // different portions of the curl, while the roots remain dark and separated.
 p('M49.6 88.1Q51.6 95.1 48.1 102.1L46.1 104.1Q48.8 98.6 47.8 94.5Z',h.dark)+
 p('M49.2 91.4Q50.1 94.7 48.8 98.1L47.6 99.9Q48.9 94.8 48 93Z','#6d97bb')+
 p('M46.4 102.2Q44.7 106.9 39.6 109L36.9 109.8Q42.5 106.9 44.7 102.9Z','#6d97bb')+
 p('M46 113.1Q47.2 117.6 43.1 122.2L41 123.6Q44.8 118.7 44.8 115.4Z',h.dark)+
 p('M40.7 121.9Q36.7 125.5 33.5 130.8L32.7 133.1Q32.8 127.8 38.3 123.8Z','#648fb5')+
 p('M36.4 129.2L34.4 132.6L34.9 135.4L33.8 134.2L33.7 131.4Z','#a4c9de')+
 p('M40.3 132.1Q38.5 137.4 34.1 140.2L31.6 140.8Q36.9 137.2 38.6 133.2Z','#648fb5')+
 p('M44.9 137Q45.3 142.1 40.8 147.4L39.5 147.9Q42.9 143.6 43.3 140Z',h.dark)+
 p('M88.8 89.2Q87.8 95.4 91.1 100.2L92.8 102Q87.3 99.2 87.1 92.7Z',h.dark)+
 p('M91.7 104Q95.1 108.2 94.3 113.3L93.3 114.6Q93.8 108.8 90.7 105.5Z','#7baccf')+
 p('M93.1 118.8Q89.3 124.1 91 129.3L92.7 132.4Q88.1 130 88.9 124.5L91.2 120.7Z',h.dark)+
 p('M94.4 137.4Q94 143.2 98.4 148.8L100.4 150.1Q94.9 147.8 93 141.9Z','#648fb5')+
 l('M46.9 95.9L47 98M44.6 104.6L42.7 106.5M36 126.5L34.9 128.2M37.6 138.6L35.9 139.7M90 94.4L90.5 96.4M93.6 108.1L94 110.5M90.9 126.3L91.1 128.4','#a8cde0',.55)+
 l('M49.9 99.3Q49.5 103.4 46.2 106.1M44.4 124.3Q42.3 129.4 39.5 130.8M91.2 106.5Q93 109.5 92.8 111.9',h.ink,.55));

const stockings=g('default-calibrated-stockings',defaultLegPaths(true)+
 p('M54.1 195.9Q57.3 197 60.9 196.3L61.5 201.5Q63.5 203 63.7 205.7L62.3 207.9Q56.2 209.1 52.9 206.4Q52.4 203.7 54.1 195.9Z',b.deep,b.ink,.7)+
 p('M71 200.9Q74.5 202.4 78.4 201.2L78.1 206.3Q80.2 208.8 79.5 211.7Q73.6 214.4 69.2 211.2L69.3 207.1Z',b.deep,b.ink,.7)+
 p('M55.3 198.4L58.9 198.4L58.8 202.1Q61.9 203.8 62.1 205.7Q57 207.1 54.3 204.7Z',b.mid)+
 p('M72.1 203L76.7 203.3L75.6 206.6Q72.7 209.1 71 210.6L70.2 209.3Z',b.mid)+
 l('M53.2 206.3Q57.9 208.4 62.9 206.7M69.8 211Q74.3 213.1 79 211',h.mid,.7)+
 l('M54.4 200.3L60.4 201M70.7 205.3L77.8 205.9',gold,.9)+
 p('M55.5 200h1.3v1.3h-1.3Z M75.4 205.3h1.3v1.3h-1.3Z','#f2d5a0')+
 // Satin-sock knee turns and ankle compression stay inside the calibrated leg.
 p('M60 166Q62.7 164.5 66.5 165L65.4 167.8L61.2 168.9L59.1 168Z','#c4c7db')+
 p('M59.3 171.1Q61.4 171.2 64.5 170.2L63.8 172.2L59 173.4Z','#ebeaf2')+
 p('M73.6 164.7L78.4 164L78.3 166L74.1 167.7Z','#c4c7db')+
 p('M73.1 180.3L75 178.6L74.1 192.4L72.5 198.1L71.3 198.4Z','#f8f7fb')+
 l('M54.9 192.5L59.4 193.4M54.7 194.2L59.1 194.9M72.3 197.5L77.2 198M72.1 199L76.6 199.5','#b8bbd0',.65)+
 p('M53.8 200.2Q56.4 198.9 60.1 200L60.3 201.3L54.2 202Z','#171f38')+
 p('M71.2 204.1Q74.2 202.9 77.8 204.3L77.5 205.6L71 205.6Z','#171f38')+
 p('M54.3 204Q57.2 203.5 60.9 205L61.9 206.3Q57.6 207.1 54 205.4Z','#647d9d')+
 p('M71 209.6Q74.5 207.4 77.7 209L78.1 210.5Q74.4 212.1 70.6 210.8Z','#647d9d')+
 l('M55.3 204.3L58.1 204.8M71.7 209.8L73.5 209.2',w.light,.85)+
 pixels([[54,205],[55,206],[59,207],[61,206],[71,210],[73,211],[76,211],[78,210]],'#8399b4')+
 pixels([[54,207],[55,208],[56,208],[60,208],[61,207],[70,212],[71,213],[72,213],[76,213],[78,212]],'#202b43'));

const skirt=g('lifted-skirt-and-apron',
 p('M60.5 121.6Q69.6 123.3 78.4 121.9Q83.9 137.1 86.9 150.6C91 166 94.9 181.1 98.1 194.6Q85.1 201.7 66.9 199.5Q49.1 196.3 35.5 181.7Q37.9 158.4 43.9 139.2Q55.4 136.1 60.5 121.6Z',b.mid,b.ink,.8)+
 p('M60.7 125.1Q56 139.8 46.5 143.4L39.3 178.3Q45 186.1 54.8 190.7Q51.3 172.8 59.3 153.3Q64.6 137.8 65.3 126Z',b.deep)+
 p('M46.6 142Q49.4 147.8 47.7 158.1Q44.7 171.1 43.7 178.9Q39.9 178 40.1 175.4Z',b.light)+
 p('M62.6 132.7Q62.4 149.3 58.4 163Q54.4 179.6 62.3 194.6L65.3 194.9Q59.5 180.1 63.9 166.7L67.5 139Z',b.light)+
 p('M77.5 127Q79.9 142.6 84.2 151.7Q87.2 165.4 92 189.6L88 192.1Q84.7 166.8 79.6 158Q73.9 146.4 74.1 132.5Z',b.shadow)+
 p('M70.2 146Q73.8 162.6 73.3 181.6L75.8 197.2L78 197.1Q74.8 183.8 75.2 172.4Z',b.light)+
 p('M37 179.1Q40 181.9 42.8 184.1L42.1 187L45.7 187.9L47 191.1L50.4 191L53.1 194.8L56.8 194L59.4 198.1L63.1 197L66.1 201.1L69.8 199.7L73.8 202.1L77 200.4L80.8 202L84 199.9L88.4 200.1L90.2 197.9L94 198.1L99.6 195.6L98 192Q87.6 197.2 70.6 196.9Q52.4 194.2 37.6 177.9Z',w.mid,w.ink,.55)+
 l('M40.5 182.6L40.3 184.2M46.1 187.7L45.8 189.3M52.1 191.5L52 193M58.1 194.4L58.1 196.3M65.5 197L65.6 198.6M72.8 198L72.8 200M79.8 198.6L80.1 200M86.1 197.8L86.7 199M93 196L94 197',w.light,.9)+
 l('M39.1 173.8Q53.7 190.6 72.9 192.4Q85.5 193.4 95.5 189.7',gold,.7)+
 l('M40.4 172.9Q53.3 187.7 72.2 190.4Q85.3 191.2 94.5 187.8',b.shine,.45)+
 // Gold botanical hem: concise readable clusters, not all-over texture.
 l('M43.3 172.3Q48.4 170 51.9 175.4Q54.3 179.6 60.8 180.6M48 174L47.2 170.7M50.9 176L54 174.8M55 179.1L55.1 175.9M79.5 186.6Q85.6 182.3 90.1 185.6M83.2 184.8L83.2 182.7M86 183.8L87.4 181.6',gold,.55)+
 // Cloth radiates from the skirt pinch rather than dropping in parallel boards.
 p('M45 137.5Q50.2 137.2 60.5 127.7Q55.6 138.1 47.3 141.3Q52.4 147.9 55.2 159.9Q49.5 152.2 45.4 144.2L42.7 141Z',b.deep,b.ink,.55)+
 p('M44.2 140.7Q47.4 146.1 51.7 151.9L48.5 150.2L43.7 144Z',b.light)+
 p('M44.8 148.4Q49.4 157.5 56.5 163.8L54.5 165.4Q47.6 161.5 43.5 151.5Z',b.shadow)+
 p('M43.4 155.2Q46.4 163.5 52.2 168L49.8 168.3Q44.1 165.2 42.7 160.3Z',b.light)+
 p('M40.7 169.2Q47 182.5 60.6 187.2L63.8 190Q48.1 187.4 39.4 175.4Z',b.deep)+
 p('M39.8 177.2Q51.3 190.8 67.9 193.3Q84.5 195.8 96.4 189.9L97.2 192.5Q84.5 199.4 67.9 195.8Q49.6 193.8 38.4 180.1Z',w.shadow,w.ink,.55)+
 p('M40 178.6Q51.6 191.4 67.8 194.2Q84.2 196.6 96.9 191.4L95.8 193.6Q84.1 198.3 67.8 195.7Q50.4 192.4 39.6 180.2Z',w.light)+
 l('M44.1 139.8L47.1 140.2M48.8 147.1L51.1 150M44 159.1L45.6 162.1M52.8 184.9L56.2 186.3M83.9 192.8L87.9 192',b.shine,.55)+
 pixels([[44,140],[45,141],[46,143],[50,150],[51,152],[44,160],[45,162],[62,192],[64,193],[81,195],[85,194]],b.light)+
 '<g transform="translate(0 124) scale(1 .75) translate(0 -124)">'+
 p('M60.8 124.3Q69.5 126.3 78.9 123.7Q83.8 142.2 82 158.7Q80.4 174.9 70.4 180.7Q60.3 179 56.9 165.5Q53.5 150.4 60.8 124.3Z',w.light,w.ink,.7)+
 p('M59.8 128.5Q58.3 143 57.9 151.7Q57.5 167.4 66.3 175.9Q59.1 164.8 61.2 157.2Q64.3 146.3 62.7 138Z',w.mid)+
 p('M64.6 127Q68.5 136.1 77.3 139.5L78 143Q70.7 140.7 65.8 136.7L61.4 134.7Z',w.mid)+
 p('M61.6 144.8Q67.7 150.1 77.8 152.5L77.1 154.1Q67.9 153.2 62.1 148.2Z','#d4d4e3')+
 p('M62.2 147.9Q68.7 152.4 77.4 153.2L76.4 154.4Q67.6 153.7 62.2 149.1Z','#b9bdcf')+
 p('M62.5 150.2Q67.9 153.8 76.6 154.7L75.9 156.1Q69.6 155.8 64.2 152.8Z','#fefcff')+
 p('M78.5 130.2Q81.6 148.5 78.9 162.9L73.2 175.4Q82.5 169 83 154.7Q84 143.2 80.8 133.8Z',w.mid)+
 p('M60.5 126.2Q61.7 133.2 63.2 136.2L61.5 135.5L59.4 131.8Z','#afb3c8')+
 p('M64.1 125.7Q66.5 132 72.6 134.7L75.1 135.6Q69.3 135.2 65.6 132.1L62.9 127.2Z',w.mid)+
 p('M76.5 126.3Q79 133.6 80.3 138.9L80 143.1Q77.9 132.4 75.3 128.4Z','#c2c4d6')+
 p('M60.9 128.5Q60.5 132.7 61.8 136.5L60.8 139.5L59.9 135.4Z','#d0d2e0')+
 p('M64.1 126.4L65.6 130.8L65.4 133.2L63.1 128.3Z','#bfc2d5')+
 p('M68.3 126.5Q69.6 130.4 72.3 132.8L71.1 133.2L68.2 130.1Z','#d6d7e4')+
 p('M75.2 131.8Q77.7 136.4 78.6 141.2L78.1 143.8Q76.8 136.3 74.4 133.4Z','#d9dbe7')+
 p('M59.2 144.4Q58.1 152.6 60.1 159.3L61.3 161.1Q57.8 158.3 57.6 150.3Z','#c3c7d9')+
 p('M79.8 148.1Q79.2 158.2 76.1 165.8L74.6 167.3Q78 157.4 78.7 151.8Z','#c8ccdd')+
 p('M63.1 159.3Q66.2 164.8 71.1 167.2L72.5 169.2Q67.7 167.9 64.7 164.5Z','#dbdce7')+
 l('M61.9 130.4L62.5 133.2M66.9 129.3L68.1 131.2M75.6 135.4L76.7 138M59.2 148.5L59.1 152M77.5 155.8L76.9 159M64.3 163.2L66.2 165.1','#ffffff',.65)+
 p('M62 158.9Q64.1 166.5 69.1 170.2L72.5 172.3Q66.8 171.1 63.9 167.7Z',w.mid)+
 l('M64 129.1Q68.2 134.1 73.6 135.8M60.1 154.9Q61.5 164.7 65.1 169.6M74.3 162.7Q73 169.5 70 172.4',w.shine,.8)+
 // Apron ruffle follows its curved border.
 p('M60.6 125.5L58.2 127.1L58.6 130.6L56.4 133.3L57.1 136.8L54.8 140.2L56 143.6L54.4 147.1L55.6 150.9L54.8 154.4L56.2 158.1L55.9 162L58.1 165.2L58 168.4L61.2 170.8L61.9 174.5L65.2 175.5L66.4 179.2L70.5 182.9L74.5 180.3L77.4 177.6L78.5 174.3L80.7 173.2L81.2 169.8L83.2 167.3L82.6 163.5L84.3 161.1L83.6 156.8L85 153.8L84.1 150L85.1 146.9L83.6 143.4L84 139.8L82.3 136.6L82.1 132.8L79.1 126.1L78.8 130.1Q82.9 147.6 80.4 162.4Q78 176.3 70.3 178.6Q62.2 176.5 59.2 163.7Q55.5 148.7 62.2 125.7Z',w.mid,w.ink,.45)+
 l('M58.7 132.7L60.6 133.3M57 140.7L59 141.1M56.8 149L58.5 149.6M57.5 158.3L59.3 158.2M60.3 167L62 166.5M65 174.9L66.1 173.4M73.1 178.8L72.2 177M79.1 171.3L77.7 170.5M81.8 161.9L80.1 161.7M82.6 152.6L80.9 152.9M81.6 142.2L83.2 141.9',w.shine,.8)+
 // Small whale embroidery keeps DeepSeek readable without literal text.
 p('M65.1 165.8Q67.4 163.8 71.6 166.2Q73.9 167 75.6 164.4L74.8 168.4Q71.5 172.3 67.7 170.5Q65.5 169.5 65.1 165.8Z',h.shadow)+
 p('M73.5 165.1Q75.5 162.2 77.3 163.8Q77 166.4 74.7 167Z',h.shadow)+
 p('M67 166.8h.8v.8H67Z',w.shine)+l('M67.1 162.9Q69.2 160.6 71.4 162.7M69.2 161.4L69.5 159.9',h.mid,.55)+'</g>');

const top=g('bodice-and-neck',
 // The independent mannequin is not a garment layer. Only the shoulder/neck
 // skin is visible in this open-shoulder dress; the old full torso leaked as
 // orange strips beside the fitted bodice all the way to the waist.
 '<defs><clipPath id="deepseek-dressed-torso"><path d="M0 0H140V99H0Z"/></clipPath></defs><g clip-path="url(#deepseek-dressed-torso)">'+calibratedTorso+'</g>'+
 // Side panels follow the real curved ribcage/underarm surface rather than
 // merely erasing its old exposed side strips or narrowing the mannequin.
 p('M58.8 96.9Q55.9 99.9 57.7 106.4Q60.4 112.7 60.6 119.9L60.1 123.4Q69.6 127 79 123.4L79 118.8Q79.5 112.5 82 106.2Q84 99.4 80 96.7L75.4 95.7L65 96Z',b.deep,b.ink,.65)+
 p('M58.7 98.6Q57.5 101.8 59.4 106.8L61.8 111.3L61.3 113.6Q57.9 110.3 57.2 104.3Z',b.mid)+
 p('M79.9 98.4Q82 100.4 80.9 104.8L78.8 110.7L78.1 109.2Q80.3 103.7 79.9 98.4Z',b.shadow)+
 l('M58.6 103.7L59.5 106.2M80.8 101.6L80.4 104.1',b.light,.6)+
 p('M60.4 96.4Q62.1 94.8 65 94L69.8 96L74.3 93.9Q78.4 94.2 80.6 97.2Q82.1 103.1 78.6 110.5L78 123.3Q69.1 126.4 60.6 122.6L61.6 110Q57.3 103.6 60.4 96.4Z',b.deep,b.ink,.7)+
 p('M62.1 98Q69.2 101.6 77.8 98.1L78.9 106.4Q76.8 110.2 74.7 111.5L64.7 111.7Q60.6 108.7 60.8 103.5Z',w.light,w.ink,.55)+
 p('M63.1 99.9Q64.6 105.4 65.2 109.3L67.5 110.6L66.2 101.2Z',w.mid)+
 p('M72.7 100.7Q75.1 101 76.5 99.9L76.9 106.6L74.4 109.2Z',w.mid)+
 p('M62.5 100.3Q63.9 103.5 63.8 107.6L65 109.7L64.1 109.9L62.5 107.4Z','#b9bed2')+
 p('M66 101.1L67.4 101.7L68.2 108.8L67.3 110L66.9 105.1Z','#d7d9e5')+
 p('M71.6 101.4L72.4 100.9L73.1 106.7L72.7 109.9L71.8 110.1Z','#bdc3d5')+
 p('M75.3 100.5L76.6 100L76.2 106.8L74.9 108.8L74.4 108.1Z','#d0d3e1')+
 l('M68.9 101.5L69.3 106.8M72.4 101.4L73.1 110.4',w.shadow,.55)+
 l('M64.9 101.6L65.7 105M69.6 103L70.1 107.1M74.8 101.8L74.4 104.1','#ffffff',.7)+
 pixels([[70,102],[70,103],[71,106],[72,109]],'#36425c')+
 p('M61 111.3Q69.6 113.4 78.7 111.3L78.1 121.7Q69.9 124.2 60.8 121.6Z',b.shadow,b.ink,.6)+
 l('M64.4 113.1L64.8 120.9M75.4 113L74.8 121',b.light,.7)+
 p('M65.6 114h1.3v1.5h-1.3Z M74 113.7h1.3v1.5H74Z M65.7 118.6H67v1.5h-1.3Z M73.6 118.3h1.3v1.5h-1.3Z',gold)+
 p('M60.6 120.8Q69.4 123.1 78.8 120.8L79.2 123.9Q74.4 125.7 69.5 125Q64 124.7 60.2 123.5Z',w.mid,w.ink,.45)+
 p('M61 122.1Q68 124.2 74 123.3L78.5 122.4L78.8 124Q74 125.8 68.3 124.7L61 123.8Z',w.shadow)+
 l('M62.1 121.9Q65.9 123.1 69 123.1M72.2 123Q75.1 122.7 77.2 121.9',w.shine,.65)+
 p('M64.8 91.1Q70 93.9 74.6 91.2L75.7 94.4L72.5 97.8L69.8 96.4L67.1 98.1L63.5 94.4Z',w.mid,w.ink,.55)+
 p('M65.1 91.4L67.2 94L69.8 94.8L72.9 93.9L74.2 91.6L73.7 95.1L69.7 96.2L65.4 95Z',w.light)+
 p('M68.9 96.6Q65.6 94.1 63.3 96.3L64.1 100.1L69.8 98.7L75.8 100.1L75.9 96.2Q72.9 94.7 70.9 96.8Z',b.deep,b.ink,.55)+
 p('M69.8 97L71.2 97.5L71.2 99L69.6 99.7L68.6 98.2Z',h.light,gold,.45)+
 p('M69.8 99.5L68.2 104.2L70.6 105.5L72.4 104.1L70.7 99.1Z',b.shadow)+
 l('M66.5 97.1L68.2 97.7M72.1 97.5L74.3 96.9',b.light,.55));

const leftSleeve=g('r8-left-sleeve-with-elbow-volume',
 p('M53.2 103.7Q56.1 102.8 58.2 105.3Q56.7 111.6 54 115.6Q53 117.5 53.5 119.6Q50.2 125 45.8 128.6L40.6 133.4Q37.7 134.7 35.1 132.7L39.3 127.5Q43.1 123.8 46.2 119.5Q47.8 117.1 47.1 115.6Q50.9 110.3 51.2 106.3Z',b.shadow,b.ink,.65)+
 p('M54.1 105.9Q55.9 106.1 55.5 108.7L52.9 113.3L51.5 114.2Q51.8 110.5 54.1 105.9Z',b.light)+
 p('M49 114.7Q51.1 116.6 53 116L52.8 118.3L50.4 119L48.3 117.3Z',b.deep)+
 p('M48.1 119.5Q49.4 119.6 50 120.8L47.1 124.3L43.4 127.8L41.1 128.2Q43.4 124.8 46 122.3Z',b.light)+
 p('M39.5 129L42 130L40.1 132L37.9 132.3Z',b.mid)+
 l('M51 116.8L52.3 117.2M46.3 122.2L47.3 121.5M42.6 127.3L43.9 126.4',b.shine,.6)+
 p('M36.3 129.8Q38.8 131.4 40.9 130.2L42 132.6Q39.8 135.4 35.1 134L34.8 131.8Z',w.mid,w.ink,.55)+
 p('M35.6 132Q38.3 133.7 41 132.2L40.7 133.7Q38 135.1 35.2 133.8Z',w.shadow)+
 l('M36.7 131.2L36.9 132.8M39 131.5L39.3 133',w.shine,.65)+
 p('M53.6 99.6Q55.3 98.9 57.3 100.4Q58.9 102.1 58.5 104.6Q57.7 108.3 54.1 108.7Q51.1 109 50 106.7Q49.5 104.4 51.4 101.9Z',b.deep,b.ink,.65)+
 p('M53.1 101.3Q54.8 100.3 56.7 101.4Q57.5 103.8 56.1 105.8Q55.2 107.1 53.6 106.9Q51.2 106.8 51 104.9Q51.5 102.6 53.1 101.3Z',b.shadow)+
 p('M52.2 103.8Q52.8 102.5 54.1 101.9L54.9 102.8Q54.1 104.2 52.9 105.1L51.8 105.1Z',b.light)+
 p('M50.8 106.4Q52 107.2 54.1 107.1L55.7 106.3L55.1 107.8Q53.3 108.8 51.3 107.6Z',b.mid)+
 l('M54.7 101L55.8 102.1L57 101.3M55.8 102.1L55.1 103.6',gold,.58)+
 l('M53.2 108L54.7 107.4L55.5 107.8',b.ink,.55));
const rightSleeve=g('right-cupping-sleeve',
 p('M86 104.1Q89.2 104 90.3 108L92.2 112.5Q93.3 115.6 95.4 113.5L101.3 106.9L104.6 110.2Q100.7 116.3 96.2 119.2Q92.3 122 89.4 118.3Q87.5 115.5 86.9 112.9L83.3 108.1Z',b.shadow,b.ink,.65)+
 p('M86 106.2L87.9 107.3L90.1 111.9L89.8 114.1L87.8 111.9Z',b.light)+
 p('M92.4 115.9Q94.1 117 95.8 115.1L99.8 111.4L100.9 111.3Q98.6 115.5 95.1 117.9L93.4 117.9Z',b.light)+
 p('M89.1 111.4L92.3 113.7L93.1 116.1L90.9 115.5Z',b.deep)+
 p('M90.1 117.1Q92.9 120.5 96.2 118.3L100.2 114.6Q97.6 119.2 94.5 120Q91.5 120.7 90.1 117.1Z',b.deep)+
 p('M98.7 109.7L102.1 108.1L102.9 109.7L100.4 112.5Z',b.shadow)+
 l('M90.9 114.9L92.8 114.1M92.7 119.5L95.7 118.8',b.shine,.55)+
 p('M100.9 106.6Q102.5 107.8 104.8 109.3L102.9 112Q100.3 110.9 98.9 109.3Z',w.mid,w.ink,.55)+
 p('M99.5 108.8Q101.1 110.6 103.5 111L102.9 112Q100.5 112.1 98.7 109.7Z',w.shadow)+
 l('M100.6 108.6L102 110M102 107.5L103.4 109.2',w.light,.7)+
 pixels([[87,108],[88,110],[92,117],[95,117],[97,115]],b.shine)+
 p('M83.7 101.4Q85.7 100.4 87.6 102Q89.8 103.7 90 106Q90 108.4 88 109.4Q85.5 110.2 83.8 108.3Q82.2 107 82.3 104.8L82.5 102.8Z',b.deep,b.ink,.65)+
 p('M84.1 102.7Q85.4 101.8 87.1 103.2Q88.9 104.6 88.8 106.4Q88.1 108.3 86.3 108.2Q84.5 107.9 83.8 106.2Z',b.shadow)+
 p('M85.5 102.7Q87.3 103.1 88.1 104.6L88 105.8Q86.2 105.6 85.2 104.2Z',b.light)+
 p('M85.7 107.9Q87.5 108.5 89.1 107.2L88.7 108.4Q87.2 109.5 85.7 108.7Z',b.mid)+
 l('M84.2 102.5L85.6 103.5L86.8 103.1M85.6 103.5L85.3 105.2',gold,.58)+
 l('M85.2 108.4L86.3 108L87.3 108.7',b.ink,.55));
const sleeves=g('sleeves-and-hands',leftArm+rightArm+leftSleeve+rightSleeve+leftHand+rightHand);

const hairFront=g('fringe-and-front-locks',
 p('M49.7 58.2Q51.8 46.4 67.1 45.3Q81.5 43.5 88.8 54Q92 62.5 87.5 74.7L84 78.2Q86.6 69.4 82.2 62.1Q82.3 65.2 78.2 66.4Q72.2 63.6 69 56Q67.1 63.3 59.9 65.8L61.2 62.7Q57.4 68.1 52.8 75.3Q53.9 70.7 51.3 68Q47.2 65.5 49.7 58.2Z',h.shadow,h.ink,.7)+
 p('M53.1 57.6Q57.8 48.8 66.4 48.5L66.1 54.4Q62.5 60.1 56.5 64.5L57.9 60.1L53.4 68Q55.1 60.8 53.1 57.6Z',h.mid)+
 p('M72.1 48.4Q82 47.5 86.7 56Q88.8 61.6 86.7 67.8L83.5 61.6Q79.7 56.5 72.1 48.4Z',h.mid)+
 p('M67.1 47.8Q70.4 51.5 69 59.1L67.2 63.2L67.1 56.3L64.7 62Q67.4 52.4 65.8 49Z',h.light)+
 p('M75.8 49.6Q80.4 51.3 83.5 55.5L83.5 58.7Q80.2 55.6 78.2 55.4Z',h.light)+
 l('M55.2 53.5L54.2 56.3M58.8 51.4L57.3 54.6M62.3 49.6L61 52.3M73.1 49L75.2 52.6M85.6 58.8L86 61.9',h.shine,.75)+
 l('M69.9 48.3Q73 56.4 77.1 61.5M62.5 59.6L58.1 64.8',h.dark,.6)+
 // Fin-shaped side locks and curved face-framing tresses.
 p('M49.2 72Q47.7 79 39 82.8Q46.7 85.7 52.7 80.2L54.7 75.4Z',h.dark,h.ink,.6)+
 p('M89.5 71.1Q92.1 78.1 100.2 80.4Q94.4 84.9 86.2 79.2Z',h.dark,h.ink,.6)+
 l('M42.4 82.1Q47 82.6 50.4 79.5M90.6 77L96.7 80.1',w.shadow,.7)+
 p('M53.1 73.4Q49.5 80.1 52.2 86.5Q58.5 94.4 53.7 101.5Q56.2 99.7 57.4 96.7Q59.8 90.7 55.8 85.1Q53 80.8 56.2 76.7Z',h.shadow,h.ink,.55)+
 p('M86.9 73.2Q91 80.1 86.5 85.3Q81.9 90.8 84.7 97.7L87.8 101Q84 92.7 89.1 87.4Q94.5 81 89.2 74Z',h.shadow,h.ink,.55)+
 l('M53.8 78.4Q51.9 82.5 55.7 87.9Q58.7 92.6 56.1 96.7M88.4 77.1Q91.4 81.7 87.7 86.3Q84.5 90.4 85 93.2',h.light,.9)+
 p('M59.6 50.4Q56.8 53.2 55.7 57.7L55.5 60.3Q54.4 56.2 57.2 52Z','#668fb6')+
 p('M63.3 49.1Q62.9 54.4 59.8 58.1L58.7 58.8Q61.1 54.3 61.2 51.4Z','#83abc9')+
 p('M66.7 50Q67.2 54 65.9 57.8L64.6 59.6Q65.3 54.4 65.3 52Z',h.dark)+
 p('M72.7 49.4Q74.8 55.5 78.1 58.5L80.2 59.7Q75 57.8 72.4 52.5Z',h.dark)+
 p('M78.8 51.9Q82 54.1 83.6 57.6L83.7 59.2Q80.6 54.8 78.8 54.3Z','#7ea7c7')+
 l('M58.1 51.9L57 54M62.6 50.9L62.2 52.7M76.1 52.5L77.1 54M84.8 60.1L85.1 62.1','#b8d9e7',.55)+
 l('M54 83.4L55.3 85.6M56.9 91.1L56.5 93.8M88.8 81.1L88.5 83.7M85.3 90.1L85.4 92.2',h.dark,.55));

const cap=g('maid-cap-and-ribbon',
 p('M49 53L47.9 49.5L50.2 47.4L50 44.1L53.5 43.3L54.7 40.5L58 41.1L60 38.5L63.4 39.4L65.4 37.5L69.1 38.9L72.2 37.9L75 40L78.7 39.9L80.5 42.4L84.1 42.6L85.3 45.4L88.6 46.4L88.4 49.7L90.9 51.3L89.7 55.5Q83.6 47.6 70.8 45.5Q58.7 44.9 49 53Z',w.light,w.ink,.7)+
 p('M50.1 48.1L52.7 47.4L54.1 43.6L56.3 46L58.5 41.8L61.5 44.8L64.3 40.2L66.2 44L69.4 40.5L71.1 44.4L74.6 42L75.6 45.1L79 43.1L79.6 47L83 45.4L82.8 48.8L87.8 50.9L88.9 53.8Q80.1 46.8 70.1 45.5Q58.9 45 50.1 51.5Z',w.shadow)+
 p('M49.7 50.3Q60.9 42.2 71.9 45Q82.7 46.8 89.3 53.5L89.4 55.1Q81.1 48 71.6 46.7Q59.9 44.2 49.8 52.9Z','#989eb7')+
 p('M51.6 44.4L53.4 44L53 47.1L50.6 48.7Z','#d9d8e5')+
 p('M59.8 39.4L62.7 40L61.6 43.2L59.5 43.7Z','#d5d3e3')+
 p('M68 39.1L70.6 39.8L70.5 43.8L68.7 43.4Z','#e3e2eb')+
 p('M78.9 41.1L80.3 43L79.8 46.1L78.3 45.1Z','#b4b7cc')+
 p('M85.1 46.3L87.4 47.5L87.2 50.9L85.7 49.7Z','#c2c5d7')+
 p('M54.8 41.9L56 42.2L55.7 45.3L54.5 46Z','#aeb4ca')+
 p('M64.3 39.7L65.5 40.7L65.7 43.2L64.8 44Z','#c3c7d8')+
 p('M73.4 40.3L74.5 41.3L73.9 43.4L73.2 43.1Z','#aab3c9')+
 p('M81 44.4L82.1 44.2L82.4 47.6L81.2 47Z','#d8dce6')+
 l('M51.6 47.5L53.1 46.4M57 43.4L58.8 44.6M63.5 40.7L64.7 43M70 40.1L70.8 42.9M77 42.4L77.8 44.6M84.1 46.1L84.9 48.4',w.shine,.8)+
 p('M88.5 64Q91.1 60.7 94.5 62.6L93.7 67.1Q91.5 68.4 89.7 66.5L86.9 68.6L85.4 64.1Z',h.mid,h.ink,.6)+
 p('M89.2 64.6L90.8 64.2L91.2 66L89.7 66.7Z',h.light)+
 l('M91.4 63.1L93.2 63.1M86.5 64.6L88.3 65.5',h.shine,.6)+
 // The characteristic soft hooked ahoge is above, not a geometric halo.
 l('M64.1 38.1C60.7 27.2 48.4 26.8 44.9 34.2Q42.1 40.4 47.8 41.2',h.ink,1.7)+
 l('M64 37.4C60.8 28 49.4 27.4 45.8 34.2Q43.6 38.7 47.4 40.5',h.mid,.8));

const rice=g('rice-bowl',
 // Rim, inner well, porcelain body and foot are distinct small material planes.
 p('M96.3 99.1Q105.7 95.3 115.7 99.1Q114.1 106.6 107 107.2Q100.5 106.9 96.3 99.1Z','#d8e0ef',h.ink,.85)+
 p('M98 100.4Q102 103.6 104.4 105.1L108.6 106.4Q102.8 107.5 99.6 103.8Z','#9baec9')+
 p('M105.8 101Q110.2 101.5 114 100.5Q113 104 109.9 105.5L107.4 105.3Z','#fefeff')+
 p('M104.1 106Q106.4 106.7 109 106L108.5 108L104.9 108Z','#8298b6',h.ink,.4)+
 p('M97.5 98.2Q106.2 95.7 115.1 98.6L115.3 100.1Q106.7 103.7 96.9 100Z','#bac7dd',h.ink,.45)+
 p('M97.8 99.3Q99.2 96.6 100.8 97.3Q101.5 94.9 103.4 96.6Q105 94.6 106.6 96.1Q108.3 94.8 109.6 96.8Q111.5 95.8 112.8 97.8Q115.2 96.8 115.3 99.3Q106.4 101.5 97.8 99.3Z',w.light,w.ink,.5)+
 l('M97.1 100Q105.8 103.3 115.1 100',h.mid,.9)+
 l('M99.5 100.1L103.1 100.9M111.2 100.8L113.4 100.2',w.shine,.8)+
 pixels([[101,103],[105,104],[110,103]],h.mid)+
 pixels([[100,98],[102,97],[105,98],[108,97],[111,98]],'#d2d3d9')+
 pixels([[101,97],[104,96],[107,96],[110,97],[112,98]],'#ffffff')+
 pixels([[110,104],[111,103],[108,106]],'#eef7ff'));
// The carried bowl shares the porcelain drawing and sits a pixel lower.
// Its foot overlaps the palm's load-bearing plane rather than its wrist.
const heldRice=`<g transform="translate(0 1)">${rice}</g>`+
 pixels([[105,108],[106,108]],'#455b78')+
 pixels([[107,108],[108,108]],'#65768d');

// The same bowl has a permanent native-pose display variant. Its ceramic foot
// sits on a visible tray, which is connected to the floor by a slim pedestal.
// No native hand is moved or added to make the prop appear supported.
const nativeRice=g('native-rice-pedestal',
 p('M112.9 165.5Q115 166.2 116 165.5L115.6 197.6Q115.3 202.2 117.9 205.1L122.6 209.2L122.9 211.2L119.7 211.4L114.4 206.1L108.8 211.3L105.5 210.8L106.1 208.9L111.3 204.2Q113.5 201.8 113.1 197.4Z','#4c6583',h.ink,.7)+
 p('M113.7 166.7L115 166.7L114.6 198.5Q114.5 202.7 116.5 205.7L119.9 209.4L119.4 210L114.1 204.5L109.2 209.6L107.8 209.9L112.6 204.1Q114.1 201.8 113.6 197.5Z','#a8bfd0')+
 p('M103.2 163Q113.9 160.5 125.2 162.9L124.5 165.4Q114.8 168 103.7 165.7Z','#7189a4',h.ink,.75)+
 p('M103.9 162.9Q114.2 161.1 124.7 163L124 164.1Q114.5 166 104.2 164.5Z','#c2d0df')+
 l('M105 163.2Q110.6 162.5 115.6 162.8M120.2 163L123.5 163.3','#edf3f7',.65)+
 l('M104.7 165.3Q114.4 167.1 123.8 165.1','#385272',.65)+
 p('M105.4 210.4Q108.2 209.7 110.2 210.4L109.9 212L105.2 211.9Z',h.dark,h.ink,.45)+
 p('M119.2 210.6Q121.4 209.9 123 210.6L123.2 212.2L119.6 212.2Z',h.dark,h.ink,.45)+
 pixels([[114,174],[114,175],[114,187],[114,188],[114,200],[113,203],[110,207],[118,208]],'#d4dfe7')+
 `<g transform="translate(8 56)">${rice}</g>`);

const liftedSkirt=await liftLeftSkirt(skirt)+g('pinched-cloth-contact',
 p('M37.3 132.8Q40 131.6 42.5 129.2Q41.2 132.7 40.1 134.9L44.5 142Q39.7 138.7 37.3 135.4Z',b.deep,b.ink,.6)+
 p('M38.3 133.1L40.3 132.4L39.5 135.4L41.2 138.1Q38.8 136.5 38.3 133.1Z',b.light)+
 l('M38.9 134.7Q42.4 139.6 48.2 144.1',b.shadow,.7));

// Resolve pigment coverage per material at the native canvas, using only its
// deliberately authored colours. No enlargement or noise is added. Skin keeps
// its existing coverage, including the calibrated arm/hand contours.
async function clusterMaterial(markup,{skin=false}={}){
 const {data,info}=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226">${markup}</svg>`)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 // Explicit artist pigments: tracing the lifted skirt introduces many edge
 // blends, so those raster intermediates must not become a new paint palette.
 const pigments=[...Object.values(h),...Object.values(b),...Object.values(w),gold,
  '#648fb5','#6d97bb','#a3cde8','#a4c9de','#668fb6','#b9bed2','#d7d9e5',
  '#bdc3d5','#d0d3e1','#adb6ca','#ccd0de','#b6bfd2','#c7ccdc','#c0c7d8',
  '#d0d5e2','#bcc5d7','#e5cb99','#171f38','#647d9d','#fefcff','#aeb4ca','#73829d','#b1bbd0','#a5b1c9','#29334f','#6584a6','#536f97','#3b5278','#7b9bbc','#8abbdc','#bbdff1'];
 const palette=[...new Set(pigments)].map(hex=>[1,3,5].map(n=>parseInt(hex.slice(n,n+2),16)));
 for(let i=0;i<data.length;i+=4){
  if(skin&&((data[i]>data[i+1]+12&&data[i+1]>data[i+2]+10)||((i/4)%140>=102&&(i/4)%140<=114&&Math.floor(i/560)>=104&&Math.floor(i/560)<=112&&r9PalmPixelPalette.has('#'+data.subarray(i,i+3).toString('hex')))))continue;
  if(data[i+3]<118){data[i+3]=0;continue;}
  const rgb=[data[i],data[i+1],data[i+2]],nearest=palette.reduce((best,colour)=>{
   const d=colour.reduce((sum,v,k)=>sum+(v-rgb[k])**2,0);return !best||d<best.d?{colour,d}:best;
  },null);
  if(nearest)[data[i],data[i+1],data[i+2]]=nearest.colour;
  data[i+3]=255;
 }
 return (await toPixelSvg(await sharp(data,{raw:info}).png().toBuffer(),{title:'DeepSeek R5 directional classic pigment clusters'})).replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,'');
}

const face=await frozenLayer('face');
// Keep the classic face silhouette and rice fleck. Two small iris reflections
// and a two-tone mouth opening supply the expression at native resolution.
const expressiveFace=face+g('iris-glints-and-open-smile',
 pixels([[59,71],[75,71]],'#7b9fcb')+
 pixels([[62,72],[78,72]],'#d3eff3')+
 pixels([[62,65],[79,65]],'#8b8294')+
 pixels([[63,66],[80,66]],'#808092')+
 pixels([[60,68],[78,68],[64,69],[74,69]],'#45384c')+
 pixels([[58,69],[80,69]],'#594658')+
 pixels([[57,71],[81,71]],'#a98280')+
 pixels([[66,78]],'#dfb3a0')+
 pixels([[72,78]],'#e6b7a1')+
 pixels([[66,79],[72,79]],'#c28e89')+
 pixels([[67,79],[71,79],[67,80],[71,80]],'#9f626d')+
 pixels([[68,79],[69,79],[70,79]],'#8f555f')+
 pixels([[68,80]],'#f6ccbc')+
 pixels([[69,80],[70,80]],'#b66d77')+
 pixels([[68,81],[70,81]],'#cb8288')+
 pixels([[69,81]],'#e99ca0'));

const r5Fringe=hairFront+g('normal-central-bang',
 p('M65.5 47.4Q70.1 48.3 70.3 54.7Q69.2 61.5 73.6 67.9L72.1 69.3Q66.9 66.7 65.6 60.9Q64 63.7 61.9 65Q64.8 57.8 65.5 47.4Z',h.shadow,h.ink,.55)+
 p('M66.6 49.6Q68.8 52 68 56.5Q67.4 61.8 70.3 65.5L68.2 64Q65.9 60.1 67 54.5Z',h.mid)+
 l('M66.8 50.7L66.6 53.7M68.1 61.7L69 63.3',h.light,.6)+
 l('M57 55.2L55.9 57.6M61 53L60.1 55.6M78.9 54.2L80.3 56.1M83.1 59.5L83.7 61.3',h.dark,.6)+
 pixels([[56,55],[57,53],[61,51],[62,50],[76,51],[78,53],[81,56],[54,80],[55,84],[56,90],[87,80],[88,83]],h.light));

const r5BackHair=hairBack+g('fine-windblown-fibres',
 l('M48.4 85.5Q46.4 91.3 42 94.4M47.4 96.8Q44.5 102.4 38.1 104.8M44 114.6Q40.1 116.9 37.2 120.2M40.6 127.2Q38.7 132.1 34.2 134.7M44.1 139.1Q42.2 145 37.3 148.2',h.light,.7)+
 l('M49.1 87.8Q48.3 91.2 46.2 94.6M45.8 100.5L42.4 103.3M42.3 117.3L39.1 120.6M38.2 131.2L35.5 133.8M93.1 106.5Q95.2 109.3 95.1 113.2M92.6 139.4Q93 143.9 96 147.4',h.dark,.65)+
 pixels([[42,95],[41,96],[38,98],[45,108],[43,111],[37,123],[35,126],[33,130],[39,140],[38,142],[92,103],[93,105],[94,111],[92,122],[92,128],[94,143],[96,147]],'#a3cde8'));

const r5Skirt=liftedSkirt+g('apron-and-pinch-facets',
 '<g transform="translate(0 124) scale(1 .75) translate(0 -124)">'+
 // Short diagonals follow waist gathers and the hanging apron; no dotted
 // noise is distributed over the silhouette or the independent body.
 p('M62 127L63 130L62 134L61 131Z','#adb6ca')+
 p('M66 128L67 131L70 134L68 133L66 131Z','#ccd0de')+
 p('M75 130L77 134L78 140L77 137Z','#b6bfd2')+
 p('M59 141L60 145L59 150L59 154L58 151L58 147Z','#c7ccdc')+
 p('M78 147L79 151L78 157L77 160L77 156Z','#c0c7d8')+
 p('M62 155L64 158L67 160L65 160L63 158Z','#d0d5e2')+
 p('M63 162L65 166L68 169L66 169L64 166Z','#bcc5d7')+
 l('M61 137L61 140M60 145L60 147M76 144L77 147M75 158L74 162M64 166L66 168','#ffffff',.65)+'</g>'+
 // Fine gold embroidery follows the curved hem.
 l('M43 163Q46 163 47 166L49 168M46 165L45 162M52 172L55 174M56 176L59 176M81 183L83 181M85 181L87 182',gold,.6)+
 pixels([[44,164],[47,167],[50,170],[54,173],[57,175],[82,182],[86,182],[89,184]],'#e5cb99')+
 l('M39 148L41 151M42 156L44 159M46 169L48 171M86 176L87 180',b.deep,.65));

const r6Bodice=top+g('ribcage-gathered-linen',
 p('M64 102L65 103L65 106L66 108L65 109L64 106Z','#bdc3d5')+
 p('M67 103L68 104L68 108L67 110L67 107Z','#d0d3e1')+
 p('M72 103L73 102L73 106L72 109L71 110L72 107Z','#b4bdd1')+
 p('M75 101L76 102L76 105L75 107L74 108L75 104Z','#d0d3e1')+
 p('M60.6 101.8Q60.4 106.8 64.3 109.6L65.2 111.4L63.3 111.1Q60 109.6 59.7 105.5Z','#73829d')+
 p('M77.3 100.3Q78.3 104.1 76.6 106.9L74.8 109.1L74.2 110.9Q77.6 109.4 78.2 106.8Z','#b1bbd0')+
 l('M63.5 102.4Q63.9 106.1 65.9 109.2M66.9 103.3L67.6 107.7M71.8 103.7L71.9 108.9M75.5 102L75 105.5','#a5b1c9',.65)+
 l('M64.5 102.9L65.1 105.7M68.5 104L68.9 107.5M73.5 102.8L73.6 105.7','#ffffff',.7)+
 p('M61.1 111.4Q69.8 113.6 78.1 111.5L77.8 113.3Q69.8 114.8 61 113Z',b.ink)+
 // The fitted fabric turns into the waist instead of a floating straight hem.
 p('M61.2 117.2Q62.5 120.2 67.3 121.1L65.7 122Q62.4 121.9 60.8 120.2Z',b.mid)+
 p('M76.1 117.4Q75.6 120.4 72.6 121.2L76.1 121.8L78.1 120.4Z',b.deep)+
 l('M61.4 118.2L62.8 120M76.5 118.6L75.7 120',b.light,.6));
const r6Sleeves=sleeves+leftPose(g('left-elbow-compression',
 p('M51.6 106.7Q53.4 107 52.7 109.4L50.9 113.4L49.6 114.2L50.5 110.7Z','#6584a6')+
 p('M46.5 123.4Q47.8 123.1 48.3 124.5L46.7 129.9L45.1 131L45.5 128Z','#4b577b')+
 p('M47.4 114.1Q48.5 116.2 51.6 116.2L50.9 118.4Q48.5 117.8 46.6 116.8Z',b.deep)+
 p('M47.3 117.5L49.1 118.2L49.7 120.8L48.4 122.6Q48.2 119.3 47.3 117.5Z',b.light)+
 l('M47 119.5L48.1 120.7M47.2 123.6L48.6 124',b.shine,.6)))+
 g('right-elbow-compression',
 p('M89.1 111.8Q90.9 113.3 92.4 113.2L93.8 115.9L92.1 116.9Q91.3 113.8 89.1 111.8Z',b.deep)+
 p('M91.1 117Q93.3 119.7 96.3 117.8L98.3 115.8L97.6 117.5Q93.8 121.6 91.1 117Z',b.mid)+
 l('M92.9 118.1L94.5 118.4M98.3 113.9L99.2 112.5',b.shine,.6));
const r6Skirt=r5Skirt+g('satin-under-apron',
 p('M63.9 169Q71.1 171.3 78.5 167.7Q80.8 180.3 85 193.5Q76 197.8 63.6 194.5Q61.8 181.7 63.9 169Z','#536f97')+
 p('M64.8 169.2Q62.7 181.9 67 195.1L72.2 196.7Q68.3 182 69.5 169.5Z','#3b5278')+
 p('M67.4 172.2Q65.8 182.1 68.5 190.9L69.8 194.6L70.7 194.8Q68.5 183.4 69.6 176Z','#7b9bbc')+
 p('M73 168.8Q75.5 179.4 76.7 195.8L79.4 195.2Q77 179.1 75.7 169Z','#3b5783')+
 p('M80 166.6Q82.3 178.3 86.6 190.8L88.9 190Q85.4 175.8 82.5 167.2Z','#7a8da8')+
 l('M67.8 176.1L67.7 179.7M68.2 185.3L68.8 188.2M77.9 179.3L78.5 182.7M84.3 181.9L85.5 186.2','#a6bbce',.65)+
 // Fold fans begin at the actual pinched cloth point next to the left palm.
 p('M37.4 134.6Q42.1 135.6 48.9 144.1L51.3 149Q43.8 141.7 37.4 136.1Z','#25283e')+
 p('M38.3 135.4Q44.7 142.8 48 151.4L46.5 150.1Q42.7 141.7 38.3 135.4Z','#7a8da8')+
 l('M39.2 139.7L41.8 144.1M43.1 149.5L44.5 152.8','#a6bbce',.6)+
 l('M63.6 190.7Q75.3 193.1 88 189.8',gold,.55)+
 l('M73 190.8L74 188.7L75.4 190.4M80.4 190.8L82 188.9L83 190',gold,.5));

const r7FrontHair=g('r7-normal-fringe-and-fins',
 // Offset crown flow, dense central bang and short stepped face locks follow
 // normal. Their internal seams are thin, differently spaced dark clusters.
 p('M49.1 58.3C50.6 50.4 58.7 46.4 65.4 45.6Q76.2 43.7 84 50.4Q90.3 56.4 88.9 65.2L87 74.7L83.8 77.7Q85.1 69.2 81.7 62.8Q78.3 59.2 75 57.2Q75.4 62.6 79 65.7L76.9 67.3Q71.9 65.9 68.4 61.2Q68.7 66.2 72.5 68.8Q66.1 68.9 64.1 62.7Q61.4 67 56.8 69.1L58.8 64.7Q54.7 69.1 52.8 75.1L50.5 77.8Q51.1 72.2 48.9 69.4Q46.8 64.3 49.1 58.3Z',h.shadow,h.ink,.7)+
 p('M52.3 57.8Q55.7 49.4 63.4 48.1L62.7 53.7Q58.3 57.3 55.3 63L54 65.4Q55.1 60 52.3 57.8Z',h.mid)+
 p('M65.5 47.6Q69.8 48.7 68.4 54.8Q66.9 59.4 69.4 64.2L70.4 66.8Q65.4 64.4 65.3 59.1Q67.2 51.6 65.5 47.6Z',h.mid)+
 p('M72.2 48.3Q80.8 49.1 85.1 56.4L86.6 62.9L83.3 60Q79.2 54 72.2 48.3Z',h.mid)+
 p('M58.8 50.4L60.6 50L58.3 54.6L55.6 58.4L54.7 59.1L56.3 54.5Z',h.light)+
 p('M63.3 49L64.1 50L63.5 53L61.1 56.3L60.4 56.4L62 52.6Z','#8abbdc')+
 p('M74.7 50.3L76.6 51L79.9 54.8L80.8 57L79.8 56.6L77 53.9Z',h.light)+
 p('M82 55.9L83.6 57.4L84.8 60.2L84.5 61.6L83.6 60.5Z','#8abbdc')+
 l('M64 48.8Q62.9 55.4 59.2 59.2M67.5 49.3Q70.5 54.1 68.8 58.8M72.1 50.2Q73.7 57.4 76.1 60.4M53.3 58.4L52.6 62.2',h.dark,.7)+
 pixels([[55,54],[56,52],[60,50],[61,49],[65,50],[65,51],[75,51],[77,53],[80,56],[84,60]],'#bbdff1')+
 pixels([[57,59],[57,60],[60,57],[61,56],[65,61],[66,63],[70,62],[72,64],[79,61],[81,64],[85,65]],'#2e4268')+
 // Actual fin silhouette and small inner feather planes, never a spare tail.
 p('M50.1 72.1Q46.7 78.5 39.9 81.8Q46.7 85.1 53.8 79.1L55.2 75.7Z',h.dark,h.ink,.65)+
 p('M89.1 71.3Q93.1 77.9 99.4 80.4Q93.6 84.3 86.1 78.8Z',h.dark,h.ink,.65)+
 l('M43.3 81.5L45.2 81.7L48.3 80.6M90.2 77.8L92.6 79.7L96.2 80.4','#b4bdd1',.7)+
 // Each cheek curl narrows to a fork and is not a repeated solid S slab.
 p('M53.9 74.6Q50.6 80.8 54 85.1Q58.5 90.3 55.9 96.4L53.7 98.7Q56 92.3 52.1 87.8Q48.9 81.7 51.7 76.2Z',h.shadow,h.ink,.6)+
 p('M87.7 74.5Q91 80.7 87.2 85.4Q83.1 90.8 85.4 95.9L87.1 98.1Q82.5 94.3 83.1 90.4Q83.9 86.5 87.2 82.5Q88.5 79.5 86 76.6Z',h.shadow,h.ink,.6)+
 l('M52.5 78.8L52.4 81.7M53.8 85.5L55.1 87.4M55.8 91L55.2 93.5M88.1 79.3L88 81.3M86 85.6L84.7 88.2M84.6 91.5L85 93.7',h.light,.7)+
 pixels([[52,80],[53,83],[55,88],[56,91],[88,80],[87,83],[85,87],[84,91]],'#bbdff1'));
const r7Skirt=r6Skirt+g('r7-waist-to-pinching-hand',
 p('M37.2 134.2Q47.6 133.2 59.8 125.7L60.1 127.4Q48.8 136 38 136.4Z',b.deep)+
 p('M38.1 135.2Q48.9 134.8 58.1 129.2L55.3 132Q47.2 136.6 39.3 136.8Z',b.light)+
 p('M39.5 137.1Q45 138.8 51.9 147.2L53.1 150.2Q45.9 142.2 38.6 138.3Z',b.deep)+
 l('M40 139L43.8 143.1M46.3 146.8L48 149.1',b.shine,.65));
const r7CottonApron=r7Skirt+g('r7-rebuilt-gathered-cotton-face',
 // Repaint the actual apron face as gathered cotton, rather than keeping the
 // rejected large diagonal grey strips and making their outline sharper.
 p('M61.2 127.2Q69.2 129.2 77 127.3Q80 139.5 78.1 150.4Q76.2 159.1 70.1 163.1Q63.7 161 60.8 152.4Q57.8 141.1 61.2 127.2Z',w.light)+
 p('M61.2 128Q59.7 135.3 60.7 140.2L62.3 144Q60.9 136.4 63 130.2Z','#c0c7d8')+
 p('M76.3 128.7Q78.9 139.2 77.2 148.8L75.3 153.7Q77.5 140.3 75.1 131.8Z','#b4bdd1')+
 p('M62.1 132.9Q66.2 135.3 72.9 135.1L75 136.9Q67.6 138.2 62.2 134.3Z','#dde2ed')+
 p('M62.1 134.1Q65.4 135.8 70.3 136.2L68.8 137.1Q64.7 136.8 62.3 135.1Z','#c0c7d8')+
 p('M64.2 128.7L65.4 129.1Q66.4 133.2 68.9 135.2L67.7 135.3Q64.6 133.2 64.2 128.7Z','#d0d3e1')+
 p('M70.5 130.1L71.9 129.6L73.1 135.4L72.4 137.4Q72.4 133.1 70.5 130.1Z','#d0d3e1')+
 p('M61.5 138.8Q66.3 141.4 72.9 141.7L74.8 143Q66.7 143.6 61.8 140.4Z','#b4bdd1')+
 p('M63.4 141.5Q68.4 144.2 74.3 143.5L73.4 145Q68.5 146.1 64.3 143.4Z','#dde2ed')+
 p('M62.3 143.2Q65.1 147.4 72.8 148L74.3 149.2Q66.2 150.8 62.7 146Z','#c0c7d8')+
 p('M63.4 146.1Q68.2 149 73.2 149.2L71.8 151.1Q66.8 150.9 64.7 148.8Z','#dde2ed')+
 p('M73.4 135.5Q75.3 139 73 143.5L71.8 144.6Q73.6 140.8 72.3 137Z','#d0d3e1')+
 p('M61.3 146Q61.3 152.8 66.1 157.6L67.7 158.2Q63.6 152.4 63.2 148.3Z','#c0c7d8')+
 p('M75.9 148.4Q75.5 153.3 72.8 156.1L71.5 157.5Q74.8 155.8 76.5 151.3Z','#dde2ed')+
 l('M62.4 130.4L62 133.3M65 132.2L66.1 134M72.7 132L73.1 134.2M63 145.6L63.3 148.7M74.5 147.5L74 150.2','#ffffff',.7)+
 // Preserve a readable, single whale emblem on this shortened apron.
 p('M65.5 156.9Q67.4 154.3 71.1 156.2Q73 157.2 75.1 154.9L74.7 158.3Q72.4 161.5 68.5 160.5Q65.5 160 65.5 156.9Z',h.shadow)+
 p('M73.5 155.5Q74.5 152.9 77 153.6Q76.8 156 74.7 157Z',h.shadow)+
 pixels([[67,157]],'#ffffff'));
const r7DrapedSleeves=r6Sleeves+leftPose(g('r7-sleeve-pressure-faces',
 p('M53.4 105.8L54.4 106.8L52.9 109.6L51.6 110.4Z','#7a8da8')+
 p('M50.8 111.4L53.4 112.5L51.5 114.9L49.3 114.8Z',b.mid)+
 p('M48.3 117.9L50.2 118.7L48.9 121.3L47.8 120.3Z','#7a8da8')+
 p('M46.4 124.8L48.6 125.3L46.5 128.8L45.4 129.1Z',b.mid)+
 l('M51.1 112.6L52.2 112.9M48.6 118.8L49.3 119.2',b.shine,.6)))+
 g('r7-cupping-forearm-fabric',
 p('M93.8 116.4Q97.2 114.2 100.5 110.1L101.9 110.7Q98.8 115.6 95.8 117.4Z',b.mid)+
 l('M95.9 115.8L97.5 114.6M99.6 111.8L100.1 111.1',b.light,.65))+
 // At the dressed hand, a short cloth tongue enters between finger planes.
 // It is not copied into the independent naked hand or any native reference.
 g('r7-pinched-cloth-between-fingers',
 p('M36.5 133.9L38.6 133.1L38.4 134.7L37.5 136.2L36.8 135.6Z',b.deep)+
 p('M36.2 134.7L37.1 135.1L37.1 136.1L36.3 136.4Z',sk.light)+
 p('M37.5 135.9L38.3 135.2L38.4 136L37.8 136.7Z',sk.mid));
const crispMaterial=(markup,options={})=>clusterMaterial(`<g shape-rendering="crispEdges">${markup}</g>`,options);

// R8 materials are organised by primary shadow, turning plane and a narrow
// broken crest. Original alpha/semantic material membership constrain repaint;
// these are authored fold fields, never automatic random texture or glitter.
const cloth8={deep:'#a6aeba',shade:'#bdc5d0',mid:'#d9dee5',turn:'#edf0f3',light:'#faf9f5',shine:'#ffffff'};
async function r8Material(markup,palette,{skin=false}={}){
 const {data,info}=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226">${markup}</svg>`)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const colors=[...new Set(palette)].map(hex=>[1,3,5].map(k=>parseInt(hex.slice(k,k+2),16)));
 for(let i=0;i<data.length;i+=4){
  if(skin&&data[i]>data[i+1]+12&&data[i+1]>data[i+2]+10)continue;
  if(data[i+3]<118){data[i+3]=0;continue;}
  const rgb=[data[i],data[i+1],data[i+2]];
  const nearest=colors.reduce((a,c)=>{const d=c.reduce((v,q,k)=>v+(q-rgb[k])**2,0);return !a||d<a.d?{c,d}:a;},null);
  [data[i],data[i+1],data[i+2]]=nearest.c;data[i+3]=255;
 }
 return (await toPixelSvg(await sharp(data,{raw:info}).png().toBuffer())).replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,'');
}
async function paintOccupied(base,paint,predicate=()=>true,{asOpaqueOverlay=false}={}){
 const render=m=>sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226">${m}</svg>`)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const [{data,info},{data:ink}]=await Promise.all([render(base),render(paint)]);
 const result=asOpaqueOverlay?Buffer.alloc(data.length):data;
 const minimumAlpha=asOpaqueOverlay?255:129;
 for(let y=0;y<226;y++)for(let x=0;x<140;x++){
  const i=(y*140+x)*4;if(data[i+3]<minimumAlpha||ink[i+3]<=118||!predicate(data,i,x,y))continue;
  result[i]=ink[i];result[i+1]=ink[i+1];result[i+2]=ink[i+2];result[i+3]=data[i+3];
 }
 return (await toPixelSvg(await sharp(result,{raw:info}).png().toBuffer())).replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,'');
}
const r8TopBody=g('r8-fitted-ribs-linen-and-wrap',
 '<defs><clipPath id="deepseek-r8-visible-neck"><path d="M0 0H140V99H0Z"/></clipPath></defs>'+`<g clip-path="url(#deepseek-r8-visible-neck)">${calibratedTorso}</g>`+
 p('M58.5 95.8Q63.2 93.5 69.2 95.9Q75.5 94.2 80.3 97.7Q82.7 102.5 79.6 108.3C77.6 111.9 77 115.2 78.2 119.9Q79.4 122 79.8 124.4Q70.1 127.2 59.7 124.2Q61.5 119.9 61.8 115.8Q61.5 111.2 58.9 106.8Q55.9 101.7 58.5 95.8Z',b.deep,b.ink,.7)+
 p('M58.9 97.3Q57.7 103 61.1 108.4L63.1 111.9L62.8 116.1Q59.7 112.7 58.2 108.4Q56.2 102.6 58.9 97.3Z',b.mid)+
 p('M79.3 99.7Q81.6 104.8 78.2 109.8L77.5 114.9L76.1 114.4Q76.8 108.6 78.6 105.4Z',b.shadow)+
 // A curved gathered bib turns beneath the bust and into the corset; no flat
 // black horizontal separator or white plate is stacked over a naked torso.
 p('M60.9 97.8Q64.7 97.5 69.7 99.8Q74 98.2 77.2 99.2Q79.1 104.8 75.6 109.2Q72.9 112.6 68.5 112Q62.2 111.3 60.4 105.9Q58.9 102 60.9 97.8Z',cloth8.light,w.ink,.5)+
 p('M61.6 100.1Q61 105.2 64.5 109.5L66.2 110.9Q62.8 110.6 61.4 107.6Q59.8 103.3 61.6 100.1Z',cloth8.shade)+
 p('M75.9 100.2Q78.4 105 74.7 109.3L72.8 111Q77.4 110.1 78.1 106.5L77.6 102.1Z',cloth8.mid)+
 p('M65.1 101.1Q64.8 105.8 67.4 109.6L68.7 110.6Q65.3 109.2 64.1 106.3L63.8 101.6Z',cloth8.mid)+
 p('M70.3 101.9Q72 106.9 70.5 110.6L69 111.1Q70.6 106.9 69.2 102.4Z',cloth8.shade)+
 l('M65.4 103.2Q65.6 107 67.4 108.6M73.5 102.4Q74.2 105.7 73.2 108.3',cloth8.shine,.7)+
 p('M63.7 109.5Q69.5 112.7 75.8 109.5L76 111.1Q69.8 113.6 64.3 111.2Z',cloth8.deep)+
 p('M61.6 111.7Q69.3 114 78.1 111.7Q76.7 115.8 78.3 122Q69.6 124.9 60.6 121.8Q62.2 116.6 61.6 111.7Z',b.shadow,b.ink,.55)+
 p('M63.2 113.7Q62.3 117.6 64.8 121.2L67.3 122L66 118.7L65.8 114.1Z','#526785')+
 p('M74.2 113.3Q75.8 116.6 74.3 121.9L77.3 121.3Q76.3 117 77.2 113Z',b.deep)+
 l('M64.2 115.1L64.5 117.9M75.8 115.1L75.5 118.3',b.light,.65)+
 pixels([[65,114],[66,114],[74,114],[75,114],[65,119],[66,119],[74,119],[75,119]],gold)+
 // The waist sash wraps asymmetrically around the compressed waist.
 p('M60.8 121.7Q69.8 124 78.9 121.2L79.8 124.6Q69.9 127.8 59.9 124.3Z',cloth8.mid,w.ink,.45)+
 p('M60.9 122.9Q69.2 125.1 78.6 122.5L78.9 124.3Q70.2 126.8 61 124.3Z',cloth8.shade)+
 l('M62.4 122.4Q66.6 123.8 70.1 123.6M73.2 123.4L77.4 122.1',cloth8.shine,.65)+
 p('M64.8 91.1Q70 93.9 74.6 91.2L75.7 94.4L72.5 97.8L69.8 96.4L67.1 98.1L63.5 94.4Z',cloth8.mid,w.ink,.55)+
 p('M65.1 91.4L67.2 94L69.8 94.8L72.9 93.9L74.2 91.6L73.7 95.1L69.7 96.2L65.4 95Z',cloth8.light)+
 p('M68.9 96.6Q66 94.9 64.2 96.4L64.8 99.2L69.8 98.7L75.1 99.3L75.3 96.3Q73.1 95.1 70.9 96.8Z',b.deep,b.ink,.55)+
 p('M69.8 97L71.2 97.5L71.2 99L69.6 99.7L68.6 98.2Z',h.light,gold,.45)+
 p('M69.3 99.2L66.8 102.4L68.2 103.2L70.2 100.4L72.3 102.7L73.5 101.8L70.5 99.1Z',b.shadow)+
 p('M69.7 103.1Q71 104.7 70.9 108.7L72.1 109.7L71.1 104Z',cloth8.mid)+
 pixels([[70,104],[70,107],[70,110]],b.shadow)+
 l('M65 97.2L67 97.7M73.1 96.8L74.9 96.9',b.light,.6)+
 // The ruffle turns over the dark apron strap. The sleeve cap sits lower,
 // with a narrow skin opening separating the two at the outside shoulder.
 p('M60.9 92.5Q58.3 91.2 56.4 93.1L56.6 94.4L55.5 95.8L56.2 97.2L55.7 98.7L57.4 100.2L57.5 102L59.7 104L60.6 100.3L62.1 96.7Z','#b2a5c1',w.ink,.5)+
 p('M59.9 92.6L57.4 93.4L57.6 94.8L56.6 96L57.3 97.2L56.9 98.6L58.4 99.5L58.1 101.5L59.4 102.6L60.2 98.8L61.6 95.9Z',cloth8.light)+
 p('M57.2 94.9L58.5 95.4L59.3 94.9L58.7 96.3L57.4 96.7Z M57.2 98.3L59.8 98.9L59.1 100.1L58.3 99.5Z',cloth8.shade)+
 p('M78.2 94.2Q80.3 92.8 82.1 94.9L83.6 96.6L83.2 98.2L84.1 99.7L83.2 101.2L83.1 102.8L81 105.2L79.4 103.5L79.3 100.6L77.5 96.8Z','#b2a5c1',w.ink,.5)+
 p('M79.6 94.4L81.8 95.1L82.7 96.8L81.8 97.5L83.1 99.5L82.2 100.8L82.3 102.4L81.1 103.8L80.4 100L79.5 97.4L78.2 96.5Z',cloth8.light)+
 p('M82.1 96.2L81.9 97.5L80.3 97.2L79.7 96.3Z M82.4 100.1L81.7 101.2L80.8 101L80.5 99.9Z',cloth8.shade)+
 l('M60.8 95.1Q59.3 98.8 59.9 103.7M78.4 96.4Q80 99.8 80.1 104',b.ink,.68));
const clothPalette8=[...Object.values(b),...Object.values(w),...Object.values(cloth8),gold,h.light,'#526785','#536f97','#6687aa','#394865','#24334e'];
const r8TopArms=leftArm+rightArm+leftSleeve+rightSleeve+
 g('r8-right-sleeve-turns',
 p('M88.4 109.3Q90.7 110.4 92.8 113.8L93.6 116.1L91.9 116.7Q91.2 112.8 88.4 109.3Z',b.deep)+
 p('M93.7 117.3Q97.4 114.8 100.3 110.6L102 110.7Q99.7 115.6 95.3 118.5Z','#526785')+
 l('M94.4 117L96.1 116.2M99.3 112.6L100.3 111.6',b.shine,.6))+
 g('r8-fabric-between-pinching-fingers',
 p('M36.9 134.2L39.5 133.7L39.3 135L37.6 136.6L36.8 135.9Z',b.deep)+
 p('M36.5 135.2L37.5 135.4L37.2 136.5L36.5 136.7Z',sk.light));

const bluePalette7=new Set([...Object.values(b),...Object.values(h),'#394865','#536f97','#3b5278','#7b9bbc','#6584a6','#647d9d','#648fb5','#6687aa'].map(v=>v.toLowerCase()));
const blueFoldFields8=g('r8-satin-primary-fold-fields',
 p('M20 123H105V199H20Z',b.shadow)+
 // Pinched left cloth releases into a broad sagging face, then turns inward.
 p('M37.6 136.1Q40.1 144.3 43.1 151.9Q48.7 165.9 60.7 181.8L63 190Q48.3 181.5 39.3 167.1Q30.6 153.9 33.5 141.3Z','#24334e')+
 p('M38.8 139.1Q40.5 151.6 49.2 164.3L52.6 170.2Q44.5 165.4 39.9 155.4L36.7 146.4Z',b.mid)+
 p('M39.7 143.8Q42.6 153 46.9 158.8L48.8 159.9Q44.6 152.9 42 146.6Z',b.light)+
 p('M40.3 135.4Q49 135.1 59.5 126.9L60 129.3Q48 138.7 40.3 137.1Z','#24334e')+
 p('M40.4 137.5Q48.6 139.7 54.1 151.3L52.8 155.3Q48.1 144.7 38.8 139.4Z',b.mid)+
 // The center satin folds have unequal width and bend with the hanging mass.
 p('M64.1 168.6Q66.9 175.5 64.7 183.9Q63.5 190.4 68.8 196.9L75.2 197.2Q70.4 190.1 71.5 182.7Q72.8 174.2 70.2 168.2Z','#24334e')+
 p('M67.4 169.8Q70.9 177.6 68.9 184.8Q68 190.5 71.4 195.8L74.1 196.8Q71.8 190.7 72.4 184.5Q74 176.3 70.3 169.6Z','#6687aa')+
 p('M76 167.9Q78.6 176.9 77.9 184.6Q77.3 191.4 81.3 195.2L84.1 194.3Q80.5 188 81.2 181.6L79.8 168.6Z',b.mid)+
 p('M82.2 155.1Q85.4 165.5 87.1 177.6L92.2 191.5L96.3 191Q91.5 177.6 90.1 169.9L86.2 155.7Z','#24334e')+
 p('M85.2 164.3Q88 176.8 92.5 187.9L90.3 190.1Q84.7 179 83.9 168.6Z','#536f97')+
 l('M68.8 173.6L69.4 177.6M69.2 187.3L70.2 190.2M79.9 184.1L80.6 188M87.1 177.3L88.3 181.1',b.shine,.6));
const whitePigments7=new Set([...Object.values(w),'#73829d','#b1bbd0','#a5b1c9','#bdc3d5','#c0c7d8','#d0d3e1','#adb6ca','#ccd0de','#b6bfd2','#c7ccdc','#d0d5e2','#bcc5d7'].map(v=>v.toLowerCase()));
const bottomBefore8=await crispMaterial(r7CottonApron);
const r8BlueSkirt=await paintOccupied(bottomBefore8,blueFoldFields8,(data,i,x,y)=>{const c='#'+data.subarray(i,i+3).toString('hex');return !(y<170&&x>54&&x<85)&&!whitePigments7.has(c)&&((data[i+2]>data[i]+10&&data[i+1]>=data[i]-8)||bluePalette7.has(c));});
const r8Apron=r8BlueSkirt+g('r8-cotton-main-valley-turned-hem',
 p('M61.2 127.2Q69.2 129.2 77 127.3Q80 139.5 78.1 150.4Q76.2 159.1 70.1 163.1Q63.7 161 60.8 152.4Q57.8 141.1 61.2 127.2Z',cloth8.light)+
 p('M61.3 128.7Q59 136.2 61.3 143.5Q64.3 149.9 71.8 152.9L74.3 155.3Q65.9 153.8 60.8 147.6Q57.6 141.4 59.3 134.1Z',cloth8.shade)+
 // One major turning valley crosses the belly; its light crest is narrow and
 // breaks where the cloth changes direction instead of becoming grey steps.
 p('M63.3 128.3Q63.1 135.3 69.8 139.4Q74.3 142 77.2 146.1L76.2 148.4Q70.8 143.9 65.1 141.8Q59.9 137.4 61.3 131.5Z',cloth8.mid)+
 p('M62.5 130.4Q62.4 135.3 67.7 139.1L72.2 141.4L71.1 142.6Q65 140.8 62.1 137.4L61.6 133.3Z',cloth8.shade)+
 p('M63.5 128.7Q65.1 135 71.5 138.2L75.4 140.9L74.8 142.3Q68.7 139.9 64.5 136.2Q62.7 133.1 63.5 128.7Z',cloth8.shine)+
 p('M76.5 129.2Q79 139 76.4 150.5Q74.7 156.3 70.3 159.5L69.1 159Q74 152.8 73.9 146.4Q74.6 136.8 73.9 132Z',cloth8.mid)+
 p('M60.9 146.3Q62.4 154.9 68.6 157.4L72.8 158.6L71.6 161Q64.2 159.8 61.3 153.7Z',cloth8.shade)+
 p('M63.1 149.2Q66.5 155.4 73.2 157.4L73.8 158.5Q67 158.6 64 153.7Z',cloth8.turn)+
 l('M61.8 131.5L61.4 134.2M77.1 143.7L76.8 147M62.4 150.7L63.5 153.1',cloth8.shine,.65)+
 p('M65.6 157.4Q66.1 155.3 68.4 155.2Q70.3 155.2 72.2 157L74.1 157L74.8 155L76.7 154.6L76.3 156.5L74.9 158.3Q73.6 160.7 70 160.8Q66.5 160.9 65.6 157.4Z',h.shadow)+
 p('M66.7 158.8Q68.6 159.6 70.2 159.4L72.3 158.8L71.5 160.1Q68.3 161 66.7 158.8Z',h.light)+
 pixels([[67,157]],'#ffffff')+pixels([[68,153],[70,152],[71,153]],h.mid));
const r8Bottom=await r8Material(r8Apron,[...clothPalette8,...Object.values(h),'#526785','#6687aa']);
const r8FinishedTop=await r8Material(r8TopBody,clothPalette8,{skin:true});
const r8FinishedArms=await r8Material(r8TopArms,clothPalette8,{skin:true});

const r25BackHair=await frozenLayer('hair-back');
// Build two unequal outer rolls behind the existing filaments. Their tips
// turn back toward the body, leaving real open pockets between the curves.
const outerHairRolls=g('outer-windblown-rolls',
 p('M46 86Q44 95 33 100Q23 105 22.5 111Q22 116 28 117Q31 118 34 114.2Q31 121 26 121Q17.6 119 19 112Q20 105 29 100Q40 94 46 86Z',h.dark,h.ink,.6)+
 p('M41.5 92Q38 98 29 103Q23 106.7 22.1 112Q21.7 115.3 24.5 116.9Q22 117.3 21 115.6Q19.5 110 24.5 105L29 101.6Q37.5 96.6 41.5 92Z',h.mid)+
 p('M33.5 113.5Q29.3 117.4 28.5 122.5Q27.7 125.8 23.2 128.5Q18 130.8 17.3 134.9Q16.8 138.8 21.1 139Q24 138.7 25.7 136.5Q24.6 142 20 142.7Q13.2 142.2 13.8 135.3Q14.4 130.5 20.5 126.7Q25 124.1 25.9 120.6Q28 116.6 33.5 113.5Z',h.shadow,h.ink,.6)+
 p('M27.8 121Q25.8 125.7 20.3 129Q16 131.8 15.4 135.1Q14.8 138.3 17.6 139.9Q16.8 137.7 17.1 135.1Q18.5 132 22.2 130Q27.4 126 27.8 121Z',h.mid)+
 p('M25 104L23.3 106.2L22.6 108.8L23.7 108L25.4 105.5Z',h.light)+
 p('M20.6 129L17.2 132L16.4 134.5L17.5 133.9Q18.5 132 20.2 131.1Z',h.light));
const r1HairSeparation=g('defined-lock-turns',
 p('M45.8 90.7Q46.8 96.7 42.8 101.7Q39.2 105.7 35.6 108.1Q32.4 110.7 32.3 114.7Q30.2 113.7 30.8 111.4Q31.6 107.5 36.7 104.2Q43.4 99.4 45.8 90.7Z','#263d5c')+
 p('M33.7 109.6Q36.1 106.3 41 102.9Q43 101.5 44.7 98.4Q43.7 102.6 40.5 105Q37.7 107.1 34.5 110L33.1 112.2Z',h.mid)+
 p('M40.7 112.4Q41.4 117.1 38.9 121.1L36.4 124.7Q34.2 128 33.6 133.5L32.1 132.3Q32 128.1 34.4 124.2L37.5 119.3Q39.6 116.9 40.7 112.4Z','#203651')+
 p('M46.2 109.9Q46.1 114.6 43.9 118.2L40.1 123.3Q43.1 121.9 45.5 119.5L48 114.7Q48.6 111.1 49.8 108.1Z','#1c304b')+
 p('M90.2 110.1Q93.2 111.3 94.3 114Q95.1 116.4 94 119.1Q92.6 122.6 93.8 126.5L92.1 125.2Q90.9 122.5 92.1 119.6Q93.3 115.5 90.2 110.1Z','#1c304b')+
 l('M38.2 105L40.6 103.2M34.5 126.8L33.7 129M94 123.1L94.5 125',h.light,.65));
const r1BackHair=await paintOccupied(
 await r8Material(outerHairRolls,Object.values(h))+r25BackHair,
 r1HairSeparation,
 (data,index)=>data[index+2]>data[index]+10,
);
// The two established outer rolls reverse at different heights. Narrow light
// faces stop before each tip, leaving the under-turn darker than the crest.
const r4CurlPlanes=g('r4-left-hair-return-planes',
 p('M39.7 95.3Q36.5 99 30.2 102.5L27.3 104.6L26.1 104.3Q29.8 101.1 34 99.1Z','#648fb5')+
 p('M25.4 104.7Q22.8 107.3 21.9 111.1L21.6 113.1Q20.5 111.7 21.4 109.3Q22.5 106.2 25.4 104.7Z',h.mid)+
 p('M20.9 113Q21.1 115.5 23.8 117.1Q25.8 118.4 28.7 116.7Q27.1 119.5 24.1 119.1Q21.8 118.6 20.5 116.8Z','#263d5c')+
 p('M31.9 114.3Q30.3 117.3 27.7 118.6L25.4 119.2L26.8 117.9Q29.3 116.7 31.9 114.3Z',h.shadow)+
 p('M27.2 122.8Q25.7 126.2 21.7 128.8L20.2 129.1Q24.6 126.1 26.2 123.2Z','#6d97bb')+
 p('M19.5 131.2Q17.3 133.8 17 135.6L17.8 137.3L16.5 136.7Q15.5 134.8 17.3 132.6Z',h.mid)+
 p('M16.8 137.9Q19 140.2 22.5 139.1L24.9 137.7Q23.3 140.8 20.2 141.6Q17.8 141.2 16.4 139.8Z','#263d5c')+
 p('M31.2 129.7Q30.6 134.3 32 137.8L31.3 140.2Q28.9 136.3 29.8 133.6Z',h.dark)+
 pixels([[29,102],[28,103],[27,104],[23,106],[22,107],[20,130],[19,131],[17,134]],'#6088ae')+
 pixels([[28,102],[27,103],[26,104],[22,106],[19,130],[18,132],[18,133]],'#81aacc'));
const r4BackHair=await paintOccupied(r1BackHair,r4CurlPlanes,(data,index,x)=>x<48&&data[index+2]>data[index]+10);
// The short rear crown meets the cap ends behind the fringe. Its connection
// is independent of the long, asymmetric hair ends below the face.
const attachedBackHair=r4BackHair+g('rear-crown-under-cap',
 p('M49.6 53.1Q53.7 48.7 61.1 46.5Q64.9 45.5 69.5 45.5Q81.9 45.3 88.4 51.9Q90.1 54.1 90 57.6L87.6 58.9Q86.9 54 83.7 51.5Q77.1 46 69.7 46.3Q59.1 46.7 52.9 52.4L50.6 55.9Z',h.dark)+
 pixels([[50,52],[89,54],[89,55]],h.dark));

// The layers from the nape fan out into two heavier turns. Repaint their
// existing pixels so the narrow openings and pinching-hand silhouette stay open.
const leftRollPlanes=g('left-long-hair-broad-rolls',
 p('M50.6 85.8Q54.8 91.2 49.7 99.9Q45.9 105.4 39.5 110.4Q35.3 113.8 34.1 118.7L34 108Q38.7 103.9 43.5 98.4Q47.8 93.3 47.5 86.9Z','#3f638b')+
 p('M49.6 88Q51.7 92.5 47.5 98.3Q43.6 103.7 38.2 107.6L35.2 111Q36.7 106.5 42.5 101.7Q47.3 96.5 49.6 88Z','#5f8ab2')+
 p('M52.1 88Q55.2 93.4 50.7 101.3Q47.6 106.5 43.5 109.1Q40.4 111.8 39.1 115.3L36.8 116.3Q38.2 110.6 42.6 107.3Q50.9 99.7 52.1 88Z','#243c5d')+
 p('M51.4 99.2Q52.4 106.8 47.4 113Q44.6 116.6 40.8 120.9Q37.9 124.3 34.7 130.9L34 126.3Q36 119.4 41.6 114.6Q47.9 107.2 51.4 99.2Z','#496d97')+
 p('M48.2 108.4Q47.6 113.6 43.3 118.1Q39.2 122 36.6 127.3L35.6 127.3Q37.3 121.9 40.4 118.6Q44.3 114.7 48.2 108.4Z','#587fa6')+
 p('M49.9 113.4Q47.9 120.3 42 125.2Q39.2 127.5 37.2 131.1L35.2 131.3Q36.6 127.3 40.5 123.7Q45.1 119.8 49.9 113.4Z','#233c5e')+
 p('M36.2 139.2Q40.2 143 44.6 140.1Q43.3 146 39 149.6L36 150.7Q37.1 147.8 37.4 145.2L34.7 143.5Z','#3e628a')+
 p('M36 144.7Q39.6 145.9 42.4 143.9Q40.8 147.2 37.5 148.4L35 148.7Z','#668eb1')+
 p('M46.3 120.2Q42.7 125.5 39.9 129.3Q37.6 132.4 37.7 135.7Q35.7 135.3 35.2 132.9Q35.8 129.3 39.6 125.3L43.8 121.9Z','#293d5c')+
 p('M38.1 137.7Q38.7 140.2 41.7 140.8L39.5 143.4Q36.5 142.2 35.8 139.9L34.3 137.6Z','#304969')+
 p('M38.2 126.3L36.1 130.2L35.1 131.1L35.8 128.6Z M35.1 138.9L36.2 140.3L36.6 142.1L35.2 141.1Z','#557997')+
 p('M51.4 108.1Q51.4 113.4 46.4 117.9Q42.8 121.3 40.5 126.6L38.9 128.6Q39.7 123.3 43.1 119.4Q48.4 114.8 48.9 109.1Z','#263c5b')+
 p('M54 108.8Q55.7 112.4 53.4 116.4Q51.5 120 47.9 122.7Q45.2 125.1 44.4 129.8L42 132.2Q43 125.5 46.8 121.9Q51.2 117.7 52.2 112.1Z','#203652')+
 pixels([[47,110],[46,111],[45,113],[43,117],[42,118],[41,120],[39,122],[38,124]],'#688eb1')+
 pixels([[46,112],[44,114],[42,119],[39,123]],'#7aa4c2'));
const backHairRolls=attachedBackHair+await paintOccupied(attachedBackHair,leftRollPlanes,
 (data,index,x,y)=>x>=34&&x<=57&&y>=86&&y<=151&&data[index+2]>data[index]+10,
 {asOpaqueOverlay:true});
const bowlSideHairTurn=g('short-crest-behind-raised-wrist',
 p('M92 99H99V119H92Z','#537aa3'));
const bowlSideHairCrest=g('raised-wrist-hair-return',
 pixels([[93,103],[93,104],[94,106],[95,106],[96,116]],'#6289ad')+
 pixels([[92,103],[93,105],[94,105]],'#779bb9')+
 pixels([[96,105],[96,106],[97,106],[96,107],[97,107],[97,108]],'#3b587a'));
const collarHairTurn=g('collar-lock-turn',
 p('M82 85L85 85L84 88L82 91H80V89Z','#4d7198')+
 pixels([[82,85],[83,85],[82,86]],'#779bbb'));
const roundedBackHair=backHairRolls+await paintOccupied(backHairRolls,bowlSideHairTurn,
 (data,i,x,y)=>x>=92&&x<=98&&y>=99&&y<=118&&data[i]>=125&&data[i+2]>data[i]+25,
 {asOpaqueOverlay:true})+await paintOccupied(backHairRolls,bowlSideHairCrest,
 (data,i,x,y)=>x>=92&&x<=97&&y>=103&&y<=116&&data[i]>=55&&data[i+2]>data[i]+25,
 {asOpaqueOverlay:true})+await paintOccupied(backHairRolls,collarHairTurn,
 (data,i,x,y)=>x>=80&&x<=85&&y>=85&&y<=91&&data[i]>=126&&data[i+2]>data[i]+25,
 {asOpaqueOverlay:true});

// The crown turns down into the fringe. Keep the central bend visible below
// a low brim and send the outer strands off at different angles.
const frontHairBeforeBrim=await crispMaterial(r7FrontHair);
const fringeUnderBrim=g('crown-to-fringe-turns',
 p('M58.2 49.6Q64.7 45.1 70.8 46.3Q76.5 46.8 81.9 50.8L80.7 52.6Q75.9 49.7 71.3 49.3Q64.1 48.6 59 52Z','#344a6c')+
 p('M53.5 57.6Q56 54 60.3 52.2L61.8 53.1Q57.9 56.8 56.6 60.4L54.6 64.8L53.9 63.9Z','#658eb5')+
 p('M57.6 58.7Q59.2 56.1 61.6 55.2L62.2 56.6Q59.1 59.4 57.5 63.1L55.6 65.5L55.5 63.7Z','#354e72')+
 p('M64.4 49.3Q68.2 51.3 67 54.9Q65 59.2 67.5 62.4L69.5 65.1L68.4 66.6Q65.8 65 64 62.4Q62.1 58.4 64.3 54.7Q65.1 52.7 64.4 49.3Z','#293e60')+
 p('M68.8 52.5Q70.7 54.6 69.8 57.5Q68.8 60.6 70.3 63.4L71.8 66.6L71.5 68.5Q69.1 67.9 67.9 64.8Q65.7 61.1 67.5 56.8Z','#537fac')+
 p('M68.6 57.7Q69.1 59.8 69.7 62.2L71.2 65.5L70.7 66.5L69 65.5Q67.6 62.3 67.8 59.5Z','#86b2d3')+
 p('M72.9 54.6Q75.5 56 77.3 60.3L78.8 63.9L77.4 64.9Q74.2 61.8 72.9 58.6Z','#365273')+
 p('M79.8 54.2Q83.7 57.8 84.7 62.3L84.1 65.3Q82.2 62.5 81.1 59.4L79 56.2Z','#7298ba')+
 pixels([[60,54],[68,60],[68,61],[69,62],[70,66]],'#a3c8e1')+
 pixels([[57,65],[59,66],[69,67],[70,67],[83,65]],'#648bb5'));
const brimReadyFrontHair=frontHairBeforeBrim+await paintOccupied(frontHairBeforeBrim,fringeUnderBrim,
 (data,i,x,y)=>x>=53&&x<=85&&y>=42&&y<=70&&data[i+2]>data[i]+10,
 {asOpaqueOverlay:true});

// The dark seams narrow toward the ends of three differently curved locks.
// Wide middle tones join the roots to each tip; short pixel crests sit inside them.
const fringeStrandPlanes=g('fringe-strand-planes',
 p('M63 49Q57 52 54 60L51.5 68Q56 65 57 60Q60 54 64 51Z','#344b73')+
 p('M62 50Q57 53 55 59L53.5 64Q56 61 57 57Q59 54 62.5 51.5Z','#5784ae')+
 p('M65 49Q62 52 61 56Q59 60 57 65L59.5 63.5Q63 60 63.5 56L66 50Z','#426992')+
 p('M65.5 50Q64.6 53 63.1 56Q61.8 59.4 63.3 62.3Q64 64.2 66 65.7Q64.1 62.7 64.5 59.6Q65 55.4 66.5 53Z','#273b5c')+
 p('M67 50Q71 52 69.5 57.5Q68 62.6 71.7 67.2Q68.5 66.6 66.9 62.9Q65.4 59.9 66.4 56.2Z','#4d78a5')+
 p('M69.8 50.4Q71.6 52.1 72.2 55.4Q73.5 61.3 76.6 64.5L75.1 64.7Q72.5 62.7 71.3 59.2Q71.4 54.5 69.8 50.4Z','#2d4569')+
 p('M73 50.5Q79.1 53.1 83.3 59.7L85 65.9Q82.5 63.6 81.1 60.3Q77.9 55.5 74 53.5Z','#547da5')+
 p('M78.4 51.8Q83.1 53.8 85.2 58.9L86.5 64.4L84.9 63.5Q84 58.7 80.5 55.6Z','#334d76')+
 pixels([[54,61],[55,59],[55,60],[56,57],[57,56],[58,54],[59,53],[60,53]],'#749ec1')+
 pixels([[60,59],[61,57],[62,55],[63,54],[67,55],[67,56],[67,57],[68,60],[68,61],[69,63],[76,54],[77,55],[78,56],[79,57],[81,59]],'#749ec1')+
 pixels([[56,57],[58,54],[67,56],[68,61],[77,55],[78,56]],'#97bfd8')+
 pixels([[63,58],[63,59],[63,60],[64,62],[65,63],[70,55],[71,58],[72,60],[82,56],[83,57]],'#29405f'));
const finishedFringe=brimReadyFrontHair+await paintOccupied(brimReadyFrontHair,fringeStrandPlanes,
 (data,index,x,y)=>x>=51&&x<=86&&y>=49&&y<=67&&data[index+2]>data[index]+10&&data[index]>=35,
 {asOpaqueOverlay:true});

// A narrow root emerges from behind the skirt into a rounded tail stock.
// Its two lobes turn away from the hinge on different faces.
const whaleTailBase=await crispMaterial(back);
const whaleTailPlanes=g('tail-root-and-fluke-turns',
 p('M91.8 174.5Q99.2 172.4 104.5 168.4Q110 164 113.6 155.8L114.1 159.2Q110.6 167.4 104.3 172.4Q100.2 176.4 92.7 178.4Z','#456e95')+
 p('M92 179Q100.4 177.8 106.1 172.5Q110.9 169.1 114 161.8L113.2 165.4Q109.5 174.5 100 179L92.8 182.7Z','#29466c')+
 p('M110.1 141.2Q111.5 143.2 112 147.8Q112.5 152.9 110.4 157.9L108.5 159.9Q110.1 154.1 110.3 149.5Z','#304d72')+
 p('M114.5 138.4Q118.1 145.3 115.3 151.9L113.1 156.6L112.8 154.3Q115.2 147 113.4 142.2Z','#537499')+
 p('M102.8 124Q105.8 129.2 111.4 130.1L114 133L113.2 134.8Q107.7 132.9 104 129.3L102.9 127.4Z','#537ca0')+
 p('M109.2 132.5Q112.5 134 114.7 132.8Q116.8 132.4 119.5 129.1L119.6 132.6Q117.9 135 115.7 136L114.9 138L112.8 136.4Z','#2b4263')+
 p('M115.5 132.9Q117.5 131.4 119.5 129.1L119.8 130.8Q118.1 133.4 115.6 134.5Z','#7095b8')+
 p('M102 171.3Q107.4 166.5 110.1 162.2L111.4 162Q108.7 168.2 104 171.5L101.5 173Z','#52799f')+
 pixels([[98,175],[99,174],[111,161],[114,147],[115,146],[106,128]],'#8caec8'));
const finishedWhaleTail=whaleTailBase+await paintOccupied(whaleTailBase,whaleTailPlanes,
 (data,i,x,y)=>x>=86&&x<=119&&y>=123&&y<=184&&data[i+2]>data[i]+10,
 {asOpaqueOverlay:true});

// The sleeve mouths are behind the shared naked wrist. Only clipped portions
// of that same continuous arm are raised in front; no substitute palm/cap is
// created and no closed orange seam is drawn across the wrist.
const r9CuffCavities=g('r9-cuff-cavities-behind-flesh',
 p('M101.4 107.8Q103.9 108 105 110.1L103.4 112Q101.5 111.3 100.8 109.5Z','#1b2941')+
 p('M36.2 131.9Q39.5 131.9 41 133.1L40.4 134.5Q37.5 134.5 35.6 133.8Z','#1b2941'));
const r9SharedHandFront='<defs><clipPath id="deepseek-r9-flesh-in-cuff"><path d="M102.2 103H117V114.5H102.2Z M33 132.6H43V141H33Z"/></clipPath></defs>'+`<g clip-path="url(#deepseek-r9-flesh-in-cuff)">${leftArm+rightArm}</g>`;
const r9FrontCuffLips=g('r9-rolled-cuff-lips',
 p('M99.6 109.3Q101.1 111.2 103.1 111.5L102.7 112.7Q100.6 112.3 98.8 110.2Z',cloth8.mid,w.ink,.4)+
 p('M99.7 109.8L100.4 110.8L102.6 111.7L102.2 112.1Q100.9 111.8 99.7 110.5Z',cloth8.shine)+
 p('M34.8 132Q37.2 133.5 40.4 132.8L40.5 134.1Q37.1 135.6 34.6 133.7Z',cloth8.mid,w.ink,.4)+
 l('M35.5 132.7Q37.5 133.7 39.6 133.2',cloth8.shine,.6)+
 l('M99.5 111.8L101 112.7M35.8 134.4L37.5 134.8','#65758c',.45));
const r9SleeveFaces=g('r9-satin-facing-planes',
 p('M51.2 108.1Q51.1 112.4 48.5 115.9L49.1 118Q52.3 115.8 53.2 112.4L54.2 107.2Z','#637b9b')+
 p('M45.7 122Q42.6 124.7 40.6 128.1L40.4 129.6L42.3 128.8Q45.4 126.1 47.7 123.4Z','#637b9b')+
 p('M93.8 115.5Q96.9 113.6 99.8 110.3L101.2 110.5Q99 114.4 96.4 116.2L94.4 117.1Z','#637b9b')+
 l('M49.8 114.5L50.5 113M43.8 125.3L44.7 124.4M96.8 113.9L98 112.9',b.shine,.55));
const r9TopArmsRaw=r8TopArms+r9SleeveFaces+r9CuffCavities+r9SharedHandFront+r9FrontCuffLips+
 g('r9-cloth-in-short-finger-group',
 p('M36.9 134.4L39.7 134L39.4 135.4L37.9 136.8L36.9 136.2Z',b.deep)+
 p('M36.3 135.5L37.4 135.7L37.3 136.7L36.4 137Z',sk.light));
const palette9=[...clothPalette8,'#1b2941','#65758c','#637b9b','#7a869c','#e7e9ec'];
const r9FinishedArms=await r8Material(r9TopArmsRaw,palette9,{skin:true});
const r3CuffPress=g('r3-right-sleeve-pressure-and-facing',
 p('M93.6 117.7Q96.7 116.4 99.2 113.3L100.7 111.5L101.3 112.2Q99.7 114.7 98 116.1Q96.2 117.6 93.7 118.3Z','#33445f')+
 p('M89.1 113.1Q90.4 113.7 91.3 115.5Q91.9 116.3 93 116.4L92.5 117.4Q90.7 117.3 90 115.9Z','#596b87')+
 p('M95.4 116.2Q97.3 114.9 98.8 112.8L99.1 113.4Q97.9 115.7 95.7 116.8Z','#526785')+
 p('M99.2 109.3Q100.5 110.6 101.8 111.1L103.1 111.6L102.6 112.7Q100.4 112.3 99 110.4Z',cloth8.deep)+
 p('M99.4 109.5Q100.3 110.4 101 110.7L100.7 111.4Q99.9 111.1 99.3 110.2Z',cloth8.mid)+
 p('M101 111.1L102.2 111.6L102 112.2L101.4 112.1L100.9 111.8Z',cloth8.light)+
 p('M101.6 108.4Q102 108.4 102.5 108.8L102.2 109.2L101.7 109.1Z','#1b2941'));
const r3CuffPaintable=new Set(palette9.filter(color=>color!==gold));
const r3TopArms=await paintOccupied(r9FinishedArms,r3CuffPress,(data,index)=>r3CuffPaintable.has('#'+data.subarray(index,index+3).toString('hex')));
const r5PinchingCuff=g('r5-left-sleeve-turn-at-pinched-cloth',
 p('M42.8 124.8Q41.4 127.9 38.4 130.5L37.3 130.7L37.7 129.7Q40.8 127.8 42.8 124.8Z','#33445f')+
 p('M41.7 128.6Q40.4 130.5 38.7 131.5L38 131.1Q40.4 129.3 41 128.1Z','#637b9b')+
 p('M35.3 132Q36.1 133.1 38.1 133.4L39.8 133.2L39.4 134.2Q37.1 134.9 35.3 133.6Z',cloth8.deep)+
 p('M35.1 132.1L36.1 132.4L36.8 133.2L36.3 133.5L35.3 132.9Z',cloth8.light)+
 p('M39.8 132.9L40.6 132.5L40.4 133.4L39.5 133.9Z',cloth8.mid)+
 p('M36.8 134.6Q38 134.2 39.9 134.5L39.3 135.2L37.5 135.7Z','#1b2941'));
const r5TopArms=await paintOccupied(r3TopArms,r5PinchingCuff,(data,index)=>r3CuffPaintable.has('#'+data.subarray(index,index+3).toString('hex')));
// The collar of the upper sleeve feeds a broad outer fold into the bent
// elbow. Its curve ends under pressure, and the forearm catches a new face.
const leftSleeveTurn=g('left-sleeve-satin-over-compression',
 p('M52.6 108.2Q55.5 108 55.1 110.7Q54.3 113.6 51.9 115.7L49.1 116.7Q50.5 114.6 51.1 112.2Z','#788ca4')+
 p('M52.7 109.1L53.8 109.3Q53.4 111.5 51.7 113.5L50.4 114.5Q51.9 111.9 52.7 109.1Z','#93a9bb')+
 p('M49.4 115.9Q51.3 116.3 53.5 115L53.9 116.4Q52.2 118.5 49.4 119.2L47.2 118.4L48.1 117Z','#29344f')+
 p('M48.6 119.6Q47.5 122.8 44.9 125.1L40.7 129.9L40.1 128Q42 125.1 44 123.5L47.2 119.6Z','#758ca7')+
 p('M47.7 121Q46.4 123.2 44 125L42.6 125.8L43.3 124.2Q45.4 122.6 46 121.2Z','#91a5ba')+
 p('M46.2 124.8Q44.7 127.4 41.5 130.1L40.8 129.8Q43.2 127.1 44.3 125.7Z','#4e6385'));
const leftSleeveFinish=await paintOccupied(r5TopArms,leftSleeveTurn,
 (data,i,x,y)=>x>=39&&x<=58&&y>=108&&y<=130&&data[i+2]>data[i]+10&&data[i]<150,
 {asOpaqueOverlay:true});
const loadedPalm=g('held-bowl-palm-pressure',
 pixels([[105,109],[106,109],[107,109],[108,109]],'#b77b5c')+
 pixels([[103,110],[104,110],[105,110],[109,110],[110,109]],'#db9e7b')+
 pixels([[105,111],[106,110],[106,111],[107,110],[107,111],[108,110]],'#f6ceb0')+
 pixels([[102,111],[103,111],[104,111],[103,112],[104,112],[105,112],[106,112],[108,111],[110,110],[112,109]],'#ecbc99'));
// Expose the same wrist heel below the turned cuff. The short fabric fold
// then crosses the hidden fingers. The shared thumb is painted last.
const pinchingWristClip='<defs><clipPath id="deepseek-pinching-wrist-front"><path d="M35.5 132.9Q38.2 134 40.8 132.9L40.6 134.3L39 136.3L36.9 137.1L35.4 136.3Z"/></clipPath></defs>';
const pinchedClothDark='#202c46';
const pinchedClothTurn='#637b9b';
const finishedTopArms=r5TopArms+leftSleeveFinish+pinchingWristClip+
 `<g clip-path="url(#deepseek-pinching-wrist-front)">${leftArmDrawing}</g>`+
 g('pinched-skirt-fold',
  p('M40.9 134.6Q43.4 134.9 46.7 134.3L45.7 136.1L42.7 136.9L44 139Q41.9 138.9 39.9 137.3L38.3 136.4Z',pinchedClothDark)+
  p('M41.8 136.1L45.3 135.4L43.7 136.7L42.6 136.9L43.3 138.2L41.9 137.8L41 136.6Z',pinchedClothTurn)+
  pixels([[40,138],[41,138],[41,139]],'#263552'))+
 pinchingThumb+loadedPalm+
 g('thumb-and-fold-contact',
  pixels([[34,134],[35,134],[35,135],[36,135],[36,136],[37,135]],'#f8d7b5')+
  pixels([[34,136],[35,136],[36,137],[37,136],[37,137],[38,137]],'#efbb97')+
  pixels([[37,133],[36,134],[37,134]],'#e6b28f')+
  pixels([[37,135],[38,135],[38,136]],'#d59b77')+
  pixels([[35,138],[36,138]],'#bf8664')+
  pixels([[39,136],[39,137],[40,137]],pinchedClothDark)+
  pixels([[41,136],[42,136]],pinchedClothTurn)+
  pixels([[38,134],[39,134]],'#fbe4cc')+
  pixels([[39,135],[40,135]],'#efc19c'));

// The accepted R8 large folds remain; refine only their turned edges. Each
// facing has an underside, a lighter front and a few unequal fold peaks.
const r9OldHemWhites=new Set([...Object.values(w),...Object.values(cloth8),'#c0c7d8','#7a869c'].map(v=>v.toLowerCase()));
const r9BlueTurnedBase=await paintOccupied(r8Bottom,p('M20 171H105V204H20Z',b.mid),(data,i,x,y)=>y>=171&&r9OldHemWhites.has('#'+data.subarray(i,i+3).toString('hex')));
const r9TurnedHems=g('r9-apron-and-skirt-turned-edges',
 p('M58.1 154.6Q60.6 162.3 69.8 166.3Q78.5 163.9 81.5 155.2L81.2 158Q78.2 166.4 70.4 169.3Q60.6 166.5 58.2 159.1Z',cloth8.mid,'#7a869c',.45)+
 p('M60 158L62 159.8L61.9 162.5L60.6 161.7Z',cloth8.light)+
 p('M64 163.1L66.6 164.4L66.5 167.2L64.7 166.1Z',cloth8.light)+
 p('M69 166L71.1 166.9L71.5 169.4L69.4 168.7Z',cloth8.light)+
 p('M74.7 164.7L77 163.2L76.3 166.8L74.7 167.8Z',cloth8.light)+
 l('M62.2 161.3L63.2 163.6M67.3 165.8L68.1 168.1M78.7 161.4L77.7 164.3',cloth8.deep,.5)+
 // White lining is visibly below the blue turned cloth, not one pale stroke.
 p('M29.8 172.5Q44.6 187.2 62 192.9Q79.9 200.3 97.2 191.7L98.3 194.4Q81.7 202.1 63.3 197.1Q44.9 191.2 28.9 176.1Z',cloth8.mid,'#7a869c',.5)+
 p('M31 175.4Q45 189 63.8 195Q81.1 200 97.1 193.6L97.7 195.1Q81.4 202.1 63.5 197Q44.2 191.6 29.6 176.4Z',cloth8.light)+
 l('M30 173Q45 186 62 192.1Q80 198.3 96.8 191.5',b.ink,.55)+
 p('M36.5 180.2L38.8 181.7L38.6 184.2L37.4 183.2Z',cloth8.shade)+
 p('M47.5 188.1L49.2 188.9L50.1 192.1L48.3 191.2Z',cloth8.shade)+
 p('M61.3 194.2L63.1 194.8L64.2 197.7L62.4 197.1Z',cloth8.shade)+
 p('M76 197.2L77.8 197.1L78.6 199.8L76.9 200Z',cloth8.shade)+
 p('M89.1 195.8L90.4 195.4L92.1 197.4L90.7 197.9Z',cloth8.shade)+
 p('M35.8 178.8L37.1 179.6L38.2 183.8L36.9 183.2Z',cloth8.deep)+
 p('M45.4 185.8L47.1 186.6L48.3 190.3L46.7 189.5Z',cloth8.shade)+
 p('M56.2 190.4L57.8 191.1L59.4 195.2L57.7 194.8Z',cloth8.deep)+
 p('M67.8 195.6L69.4 195.9L70.4 200.2L68.8 199.8Z',cloth8.shade)+
 p('M78.9 196.4L80.6 196.2L82 199.7L80.5 200Z',cloth8.deep)+
 p('M90.7 194.5L92 194.3L94 197L92.6 197.4Z',cloth8.shade)+
 l('M37 180L37.8 182M57.7 192L58.4 194M80.1 197L80.7 199',w.ink,.45)+
 l('M39.8 182.4L41.3 183.4M52.7 190.6L54.4 191.4M67.4 196.7L69.2 197M82.7 197.8L84.6 197.5',cloth8.shine,.55));
const r9Bottom=await r8Material(r9BlueTurnedBase+r9TurnedHems,[...palette9,...Object.values(h),'#526785','#6687aa']);

// Keep the existing silhouettes and use related shadow shapes across the
// wrap and apron. The left gathers compress toward the raised skirt hand.
const waistAndHems=new Set([...Object.values(w),...Object.values(cloth8),'#7a869c']);
const onPaleCloth=(data,index)=>waistAndHems.has('#'+data.subarray(index,index+3).toString('hex'));
const r2ApronTurns=g('r2-apron-compression-and-turned-facing',
 p('M60.8 125.2Q65.3 126.1 70 126L75.7 125.6L78.1 126.8Q73.7 128.3 67.5 127.5Q64.9 127.3 62.7 128.7L60.4 129.7Z',cloth8.shade)+
 p('M61.3 127.1Q63.3 127.2 65.7 127.8Q63.3 129.5 63.8 131.5Q64.3 134.1 67.6 136.3L68.4 138.3Q64.2 137.5 61.9 134.1Q60.3 131.8 61.3 127.1Z',cloth8.mid)+
 p('M61.4 127.9Q62.2 127.5 63.2 128.3Q61.8 131.5 64.2 134.5L64.6 135.7Q61.8 134.9 61.2 132.3Q60.5 130.1 61.4 127.9Z',cloth8.shade)+
 p('M66.3 128.3Q68.3 129.4 71.3 129.7Q71 131.7 72.4 134L72.1 135.1Q69 133.2 69.2 131Q67.4 130.6 66.3 130Z',cloth8.turn)+
 p('M64.8 132.2Q66.1 134.4 68.5 136.1L70.2 138L67.8 137.2Q65.2 135.4 64.2 133.2Z',cloth8.light)+
 p('M75.7 127.7Q78.2 126.8 79.1 127.6Q79 130.3 79.2 133.2Q77.3 131 75.7 127.7Z',cloth8.mid)+
 p('M60.4 158.3Q64.6 164.6 69.3 165.3Q73.5 166.8 77.1 162.3L79.6 159.9Q77.7 164 75.1 166.3Q72.5 168.4 69.8 167.7Q63.5 166.1 60.4 160.8Z',cloth8.shade)+
 p('M61.2 160.8Q64.6 164.4 67.1 164.9L67.8 166.7Q63.5 165.6 62.1 163.3Z',cloth8.deep)+
 p('M67.6 165.5Q70.2 166.6 71.7 166.3L72.5 167.9Q70.8 168.5 68.5 167.6Z',cloth8.light)+
 p('M73.6 166.2Q75.4 165.2 76.9 163.7L76.1 165.8Q74.8 167.1 73.9 167.4Z',cloth8.turn));
const r2Bottom=await paintOccupied(r9Bottom,r2ApronTurns,onPaleCloth);

// The dark outer skirt takes the tension of the pinched cloth. The forward
// steel-blue panel hangs from the waist and turns separately below the apron.
const skirtPlanes=g('outer-and-front-skirt-planes',
 p('M50 138Q56.6 145.4 60.3 158.6Q63.4 171 67.5 183.6L71.5 195.1Q61.9 192.3 57.7 182.9Q52.3 171.3 50 159.4Z','#353c5d')+
 p('M50.3 142.8Q56.7 150.3 60.1 163.2Q63.7 178.6 68.7 190.7L65.2 190.3Q61.6 181 56.8 166.5Q53.9 154.9 50.1 149Z','#272e4a')+
 p('M51.4 151.4Q54.7 156.7 57 164.1L56 166.4Q52.8 160.1 51.4 155.7Z','#484f72')+
 p('M67.4 169.2Q75 167.8 82 164.7L85.7 173.9L85.8 192.1Q79.8 195 70.6 193.8Q67.5 188.1 67.7 181.7Q68.3 174.6 67.4 169.2Z','#4e6b99')+
 p('M68.9 171.8Q72 176.7 70.5 183.6Q70.2 188.5 73.4 194.1L70.7 193.8Q67.4 187.8 68 181.4Q68.8 176.2 67.7 173.1Z','#354d77')+
 p('M73.1 172.2Q77.1 170.9 79.5 170.2Q79.1 176.8 77.4 181.4Q75.6 186.3 77.6 193.7L74.9 194.2Q72.6 187.6 73.9 183.3Q75.6 176.8 73.1 172.2Z','#5b7cab')+
 p('M81.7 171.2Q83.6 172.7 83.7 176.5Q83 181.3 83.7 185.5L85.2 191.8L82.6 193Q80.1 185.6 81 181.4Q82 176.3 81.7 171.2Z','#3c5785')+
 p('M74.7 177.6L75 174.9L76.2 174.4Q76.5 178.1 74.5 182.2L74.1 181.2Z','#6b8bb4')+
 p('M75.3 188.8L75.6 190.3L76.7 192.6L75.2 192.8L74.8 190.9Z','#6b8bb4'));
const skirtLining=g('lavender-visible-skirt-lining',
 p('M49 185Q58 190.4 67 193.3Q76.9 197.2 86 193.6L86 199H49Z','#dfd6e7')+
 p('M49 187.3Q57.4 192.5 67.2 195.7Q77.5 198.9 86 196.9L86 199.9H49Z','#b2a5c1')+
 p('M51 188.8L55.4 191.2L55.4 194L53.6 193.5Z M60.2 192.4L63.5 193.3L64.7 196.8L62.8 196.4Z M69.4 195L73.5 195.7L74.1 198.7L71.8 198.6Z M79.5 196.4L83.3 195.9L84.2 198.8L81 198.8Z','#ddd1e8')+
 p('M51.8 187.9L54.8 189.4L55.2 191.5L53.4 191Z M57.2 190.5L60.2 191.7L60.8 193.9L59 193.6Z M64.3 193.4L66.7 194.2L68.1 196.5L65.6 196Z M75.2 195.2L77.8 195.6L78.3 197.7L75.9 197.5Z','#f4eef6'));
const skirtBeforePinch=r2Bottom+
 await paintOccupied(r2Bottom,skirtPlanes,(data,i,x,y)=>
  x>=51&&x<=85&&y>=138&&y<=198&&(y>=170||x<=53||x===85)&&data[i]<=124&&data[i+2]>data[i]+11,
 {asOpaqueOverlay:true})+
 await paintOccupied(r2Bottom,skirtLining,(data,i,x,y)=>
  x>=51&&x<=85&&y>=186&&y<=198&&data[i]>=145&&data[i+2]>data[i]+3,
 {asOpaqueOverlay:true});
// The tucked corner continues from the fingers into a tension fold leading
// toward the waist. The heavier skirt falls away beneath that raised face.
const skirtPinchPlanes=g('lifted-skirt-corner-and-tension-folds',
 p('M37.8 137.9Q41.6 136.4 46.1 135.4Q51.6 134.4 57.8 128.9L58.8 130.7Q54 137.4 46.4 138.7Q43.4 138.9 41.6 140.2Z',pinchedClothDark)+
 p('M41.7 137.7Q45.2 136.4 48.9 136.1Q52.6 135.3 55.9 132.7L55.2 134.7Q51.5 137.2 47.5 137.6Q45.8 137.7 44.5 138.5Z',pinchedClothTurn)+
 p('M41 137.5Q46.8 139 50.7 144.7Q54.7 151.4 55.7 160.3L53.1 158.2Q51.1 150.8 47.5 147.3Q44.4 143.5 40.2 140.4Z','#52688e')+
 p('M42.2 138.1Q46.9 139.5 49 142.5L50.4 145.2L48 144.8Q45.8 141.1 42.4 140Z','#708bad')+
 p('M44.5 142.6Q50.4 147.6 52.4 155.7L54.3 163.1L52.8 162.5Q50.1 154 48.7 151.6L43 144.7Z','#2f405f')+
 p('M39.4 140Q41.4 144 42.5 148.7Q45 157.1 50.6 164.3L48.9 165.1Q42.2 158.9 39.8 150.1L37.4 141.6Z',pinchedClothDark)+
 p('M37.5 141.7Q39.5 147.5 40.1 151.5L39.1 153Q37.4 148.2 36.7 143.6Z','#465675')+
 pixels([[43,139],[44,137],[47,136],[52,135]],'#849bb4'));
const skirtAtWaist=skirtBeforePinch+await paintOccupied(skirtBeforePinch,skirtPinchPlanes,(data,i,x,y)=>
 x>=35&&x<=58&&y>=130&&y<=166&&data[i]<=120&&data[i+2]>data[i]+10,
 {asOpaqueOverlay:true})+g('apron-header-under-waist',
  pixels([[65,125],[66,125],[73,125],[74,125]],'#536785')+
  pixels([[67,125],[68,125],[72,125]],w.ink)+
  pixels([[69,125],[70,125],[71,125]],cloth8.deep));

// The trailing folds roll under the weight of the skirt. Its front face
// turns away above the shoe before the exposed lavender lining catches light.
const skirtFootFolds=g('satin-folds-above-the-lining',
 p('M54.2 157.9Q58.7 168.8 59.3 175.3Q61 184.8 67.2 192.8L63.6 191.8Q57.1 183.6 56.5 176.2Q55.6 168.2 52.7 161.1Z','#242c49')+
 p('M51.9 162Q53.8 168 54.1 174.5Q55.1 182.1 59.4 187.8L57 187.2Q52.5 181.7 51.6 174.5Q51 169.4 50.3 166Z','#3c486c')+
 p('M70.1 169Q73 172.9 71.8 178.4Q70.1 184.8 73.6 191.7L72.7 193.7L70.2 193.2Q67 186.3 68.7 180.4Q69.8 175.3 67.8 172Z','#324d77')+
 p('M74 172.6Q76.6 171.8 78.7 171.5Q78.5 178.6 76.2 183.6Q75 187.6 78.4 192.9L75.5 193.6Q72.6 188.1 74 182.9Q75.7 177.3 74 172.6Z','#6483ab')+
 p('M82.8 173.3Q89 180.1 89.2 186.8Q90 190.2 93.4 193.2L90.1 194.6Q86.8 191.9 86.4 188.7L85.1 182.3Z','#313d60')+
 p('M61.8 190.2Q71.4 196.4 81.1 194.7Q86.7 193.5 91.4 192.7L92 194.8Q84 197.2 77.6 197.5Q69.1 197.4 64 194Z','#293653')+
 p('M65.9 198Q75.8 201.4 84.5 198.4L84.6 202H66Z','#242b48'));
const skirtFootLining=g('short-folds-through-lavender-hem',
 p('M47.2 187.7Q52.6 189.9 56.9 192.9L56.2 194.7Q51.7 192.7 48.8 190.5Z','#9b99b8')+
 p('M50.4 188.9L54.2 191.2L56 193.2L54.7 193.1L51.4 191.2Z','#e6dcf2')+
 p('M60.4 192.5Q65.3 194.3 67.7 196.3L66.1 197.6Q62.2 196.2 60.6 194.2Z','#a4a0bd')+
 p('M67.6 196.1Q72.4 196.9 75.4 196.7L76.2 199.3Q72.3 199.7 68.4 198.2Z','#948fad')+
 p('M69.2 196.6L73 197.2L74.6 196.9L75 198.1Q72.9 198.7 70 197.7Z','#d7cce6')+
 p('M76.6 197Q81.6 196.6 84.1 196L85.1 197.7Q82.7 198.9 78 199.2Z','#9d98b5')+
 p('M84 195.9L89.8 194.6L91.6 195.3L91 196.6L85.6 197.7Z','#c5b8d6'));
// Tension leads toward the screen-left pinch at the top of the apron.
// Below it the fold turns toward the ground and releases across the front.
const pulledApronCotton=g('left-pulled-apron-cotton',
 p('M56.4 129.4Q57.7 131.8 57.5 135L58.3 139.2Q58.6 141.5 59.4 144.4L57.9 143.4Q55.9 140 55.8 135.2L55 132.1Z','#a5aec4')+
 p('M55.6 135.1Q59.1 135.6 62.2 138.7Q65.2 141.5 65 146.6L65.5 150L64.2 150.6Q62.9 145.8 62.2 143.1Q60.5 139.2 56.7 138.2Z','#bfc5d7')+
 p('M57.1 137.7Q61.2 138.8 63.6 143.2L63.1 144.7Q60.9 140.7 58.2 140Z','#e8e9f0')+
 p('M62.1 138.3Q65.8 139.4 69.3 142.6Q71 145 71.4 148L70 149.1Q68.2 143.4 64.2 141.8Z','#d6d9e7')+
 p('M60.7 147.7Q61.1 153.4 63.3 157.3Q64.2 159.5 66 161.6L64.5 162.2Q60.9 158.6 59.6 154.1L59.1 150.4Z','#bfc5d7')+
 p('M63 161.1Q64.8 162.7 67 163.8L68.2 165.5L66.4 165.2Q63.8 164.6 62.8 162.7Z','#d6d9e7'));
const apronHemReturn=g('apron-hem-return',
 p('M59 157.1Q60.5 161.6 64.8 164.4Q69.9 168 75.1 164.4Q77.9 162.4 80.1 158.1Q79.1 163.4 75.8 166Q72.6 169.5 68.4 168.7Q62.5 167.4 59.7 163.1Z','#8e99b2')+
 p('M62.1 162Q65.1 165.7 68.6 166.1L67.4 167.3Q63.6 166.1 62.1 163.6Z','#b4bed2')+
 p('M68.7 165.5Q71.2 165.8 73.7 164.4L73.2 166.1Q71.4 167.5 69.3 166.8Z','#e8e6ef')+
 p('M75.2 164.2Q77.6 162.1 78.8 159.9L79.1 160.7Q78.6 162.9 76.4 164.7Z','#d0d4e4')+
 pixels([[63,164],[66,166],[70,166],[71,166],[76,163]],'#e8e6ef'));
const skirtCottonAndSatin=skirtAtWaist+
 await paintOccupied(skirtAtWaist,skirtFootFolds,(data,i,x,y)=>
  x>=42&&x<=95&&y>=154&&y<=201&&data[i]<145&&data[i+2]>data[i]+10,
  {asOpaqueOverlay:true})+
 await paintOccupied(skirtAtWaist,skirtFootLining,(data,i,x,y)=>
  x>=42&&x<=95&&y>=185&&y<=199&&data[i]>=145&&data[i+2]>=data[i],
  {asOpaqueOverlay:true})+
 await paintOccupied(skirtAtWaist,pulledApronCotton,(data,i,x,y)=>
  x>=55&&x<=82&&y>=129&&y<=169&&data[i]>=155&&data[i+2]>=data[i],
  {asOpaqueOverlay:true})+
 await paintOccupied(skirtAtWaist,apronHemReturn,(data,i,x,y)=>
  x>=59&&x<=81&&y>=157&&y<=169&&(y>=162||x<=63||x>=78)&&data[i]>=145&&data[i+2]>=data[i],
  {asOpaqueOverlay:true});
const skirtTensionPlanes=g('waist-to-hem-satin-tension',
 p('M41.4 137.1Q43.7 139.5 43.4 143.9Q43.9 149.2 47.3 154.7L51.7 162.4L47.5 160.6Q43.3 155.4 40.9 149.2Q39.8 145.4 39.7 141.2Z','#23314e')+
 p('M41.5 138.1Q45.7 139.7 47 144.3Q48.2 148.7 51.6 152.4L53.5 154.3Q49.5 153 47.4 149.5Q45.3 145.5 43.4 142.3L41 139.9Z','#536b90')+
 p('M42.2 139.7Q45.1 140.7 46.7 143.4L47.4 145.2Q45.2 142.8 43.8 142.5Z','#687f9e')+
 p('M40.7 139.5Q41.6 145.1 39.5 151.4L36.7 159.3L35.9 156.2Q38.7 148.4 38.5 143Z','#465779')+
 p('M43.2 137.9Q50.8 136.6 57.2 130L59.4 128.7Q57.1 135.4 51.5 138.8L46.3 141Z','#3c4c70')+
 p('M46.4 140.1Q53.3 144.5 56.5 151.3Q60.3 159.3 61.5 165.9L59 164.6Q55.4 155.7 52.1 150.8Q49.1 145.4 44.3 141.2Z','#293654')+
 p('M46.4 140.4Q51 143 54.5 149.6Q60 160 60.1 167.5L58 164.5Q55.6 155.1 51.3 149.2Q48.7 145 45.8 143Z','#566c92')+
 p('M58.6 167.2Q62 173.9 62.8 179Q64.1 185.7 67.9 190.9L66.5 191Q62.5 185.6 61.2 180.3Z','#4b6088')+
 p('M72.4 173.6Q77.5 170.6 81.2 170.2Q78.7 177.2 77.8 181.8Q76.1 185.7 78.5 191.3L75.4 192.3Q73.3 188.3 74.5 182.4Q76.5 178.3 76.7 174.6Z','#587aa6')+
 p('M77.4 175.6L79 174.2L77.7 179.3L76.8 179.9L76.5 178.8Z M75.6 185.9L76.3 186.7L77.2 189.9L76.3 190.3L75.4 188.5Z','#6688ad')+
 pixels([[43,147],[44,148],[44,149],[45,150],[45,151],[47,154],[48,155],[49,157]],'#3a5074')+
 pixels([[43,146],[44,147],[45,149],[47,153],[48,154]],'#567092')+
 pixels([[63,179],[63,180],[64,181],[64,182],[66,186],[67,187],[67,188]],'#58739a'));
const apronLaceFaces=g('alternating-apron-lace-faces',
 p('M56 143Q58 147 59.6 151L61.2 157Q63.7 163.9 68.9 165.7Q73.7 167.3 77.4 161.7Q80.6 157.7 82.7 150.5L84 153.7Q83.1 160.4 78.4 165.7Q74.3 170.4 69.4 169.3Q62.5 167.5 59.2 161.4Q56.2 156.2 55.7 152Z','#c2c7d7')+
 p('M58.1 153.5L61.7 155.5L61.4 158.6L59.4 157.6Z M62.4 161.2L65.1 162.8L64.4 165.2L62.9 164.4Z M69.1 166.1L71.5 165.9L72.6 168.4L69.7 168.5Z M77.7 163.1L80.5 159.9L80.1 162.8L78.4 165Z','#a1acc3')+
 p('M60.6 159.1L62 160.1L62.1 161.8L61.4 161.3Z M66.5 165L68.1 166L68.2 167.2L67.3 166.8Z M74.1 166.3L75.7 165.4L75.7 166.5L74.9 167.5Z M81.7 155.9L82.6 154.8L82.6 156.1L82.1 157.2Z','#eeeaf3'));
const layeredSkirt=skirtCottonAndSatin+
 await paintOccupied(skirtCottonAndSatin,skirtTensionPlanes,(data,i,x,y)=>
  x>=35&&x<=82&&y>=128&&y<=194&&data[i]<137&&data[i+2]>data[i]+10,
  {asOpaqueOverlay:true})+
 await paintOccupied(skirtCottonAndSatin,apronLaceFaces,(data,i,x,y)=>
  x>=55&&x<=83&&y>=143&&y<=169&&(y>=163||x<=63||x>=78)&&data[i]>=153&&data[i+2]>=data[i],
  {asOpaqueOverlay:true});
const nearerShoeStockings=await tuckRearFoot(await crispMaterial(stockings))+g('front-shoe-opening-under-hem',
 pixels([[72,202],[73,202],[74,202],[75,203]],'#52698d')+
 pixels([[73,203],[74,203]],'#7384a2')+
 pixels([[72,204],[73,204],[74,204]],'#344665'));

// The bib tucks into the bodice at unequal depths. At the waist, three
// short white faces turn into a navy underside before meeting the lower.
const blouseFoldPlanes=g('bib-tucks-and-segmented-waist-facing',
 p('M62.1 108L64.4 109.3L66.8 110.8L66.4 112.6L63.4 111.5L61.6 109.5Z',cloth8.deep)+
 p('M65.4 108L67 108.8L67.8 110.7L69.4 110.5L68.3 112.3L66.9 112Z',cloth8.shade)+
 p('M71.8 108.2Q72.1 109.7 71.5 110.4L70.7 111.8L71.4 112.7L73.3 111.5L74 109Z',cloth8.deep)+
 p('M65.9 110.5L67 111.1L67.8 110.9L67.4 111.7L66.8 111.7Z M73.3 109.5L75.5 108.3L75 109.9L73.3 110.8Z',cloth8.turn)+
 p('M59 121.8Q64.9 122.4 69.9 123.4Q75 122.6 79.8 121L80.2 125.9H59Z',b.mid)+
 p('M59 123.6Q63.5 124.8 68.5 124.7Q74 125.9 80 122.7V126.3H59Z',b.deep)+
 p('M59.7 121.8Q62.9 122.4 65.4 122.6L67.5 124.1Q63.5 124.4 60.6 123.6Z',cloth8.deep)+
 p('M60.3 122.1Q62.9 122.3 64.9 123.1L64.7 123.7L62.1 123.5Z',cloth8.turn)+
 p('M68.1 122.7Q71 123.5 74.3 122.7L74.7 123.6Q71.5 124.4 68.7 123.9Z','#63758e')+
 pixels([[69,123],[70,123],[71,123]],'#8a98ab')+
 p('M64.8 124.7Q69.8 124.2 74.9 124.7L74.8 125.1H64.9Z',b.deep)+
 p('M75.4 122.5Q77.4 122.4 79.7 121.4L79.7 122.8Q78.3 123.9 76.9 124.2Z',cloth8.deep)+
 p('M76.9 122.4L79.1 121.7L79 122.5L77.5 123.1Z',cloth8.turn)+
 p('M62.7 124.5L65.4 125.2L67.3 125.1L66.7 125.8L63.8 125.9Z M74.6 125.1L77.9 124.2L77.2 125.4L74.9 125.9Z','#536f97'));
const fittedWaistFront=await paintOccupied(r8FinishedTop,blouseFoldPlanes,()=>true);
// The facing ends a pixel higher at center front. Own-pose apron cloth and
// high-waist native belt tops are both visible through the same contour.
const fittedWaistTop='<defs><clipPath id="deepseek-raised-front-waist"><path d="M0 0H140V226H75V125H65V226H0Z"/></clipPath></defs>'+
 `<g clip-path="url(#deepseek-raised-front-waist)">${fittedWaistFront}</g>`;

// Each contact is drawn against the visible original lower at native scale.
// Leave the plated buckles, chain, and high-chroma skirt trim below the fold.
const waistContacts={
 'native-lower-2':{
  regions:[[58,124,6,3],[76,123,6,3]],
  pigments:{
   '#8a4500':[[59,124],[60,125],[61,125],[77,125],[79,124],[80,123]],
   '#b45a00':[[59,125],[62,125],[78,125],[80,124]],
  },
 },
 'native-lower-6':{
  regions:[[58,124,10,4],[68,125,13,3]],
  pigments:{
   '#a6aeba':[[59,125],[60,125],[61,126],[62,126],[76,125],[77,125],[78,125]],
   '#bdc5d0':[[60,126],[63,126],[64,126],[65,126],[66,126],[70,126],[71,126],[72,126],[75,126]],
   '#c897ec':[[58,125],[59,126],[60,127],[67,126],[68,126],[69,126],[73,126],[74,126],[79,125]],
   '#f2c6ff':[[61,127],[62,127],[63,127],[64,127]],
  },
 },
 'native-lower-12':{
  regions:[[56,121,7,7],[75,123,7,4]],
  pigments:{
   '#7c8ba6':[[59,121],[58,122],[59,122],[58,123],[60,125],[61,126],[79,124]],
   '#a6aeba':[[57,124],[58,124],[59,125],[78,125],[79,125]],
   '#573300':[[56,124],[57,123],[57,125],[58,125],[59,126],[80,124],[80,125]],
   '#8b6516':[[58,126],[60,126],[79,126],[81,125]],
  },
 },
 'native-lower-13':{
  regions:[[58,123,10,5],[74,123,8,5]],
  pigments:{
   '#5396d9':[[59,124],[59,125],[60,125],[61,126],[62,126],[63,127],[76,127],[77,126],[78,126],[79,125],[80,124]],
   '#6eaad6':[[58,124],[61,125],[62,125],[64,126],[75,126],[76,126],[78,125],[79,124]],
  },
 },
 'native-lower-16':{
  regions:[[58,123,10,5],[74,123,8,5]],
  pigments:{
   '#1271ad':[[59,124],[59,125],[60,125],[61,126],[62,126],[63,126],[76,126],[77,125],[78,125],[79,124],[80,123]],
   '#4a95ce':[[60,126],[61,127],[62,127],[64,126],[75,126],[76,125],[78,124],[80,124]],
  },
 },
 'native-lower-19':{
  regions:[[57,124,12,4],[69,125,13,3]],
  pigments:{
   '#7c8ba6':[[59,125],[59,126],[60,126],[61,126],[67,126],[68,126],[75,126],[77,126],[78,125],[79,126]],
   '#a6aeba':[[60,125],[61,125],[64,126],[65,126],[66,126],[69,126],[70,126],[71,126],[72,126],[73,126],[74,126],[77,125]],
   '#182d45':[[58,125],[62,126],[63,126],[69,127],[70,127],[71,127],[76,126],[78,126],[79,125],[80,125],[81,125]],
   '#1c1c1c':[[62,127],[63,127],[64,127],[65,127],[66,127],[67,127],[68,127],[72,127],[73,127],[74,127],[75,127],[76,127],[77,127]],
  },
 },
};
const nativeReview=JSON.parse(await readFile(new URL('../../ai-workspace/runtime/assets-classic/native-review.json',import.meta.url),'utf8'));
const sha=buffer=>createHash('sha256').update(buffer).digest('hex');
const topBodyHash=sha(await sharp(Buffer.from(doc(group('deepseek-top-body',fittedWaistTop)))).png().toBuffer());
const nativeBottomTopContacts=Object.fromEntries(Object.entries(waistContacts).map(([key,{regions,pigments}])=>{
 const native=nativeReview.items.find(item=>item.slot==='bottom'&&item.nativePartition?.sourceKey===key)?.nativePartition;
 if(!native)throw new Error(`DeepSeek waist contact has no matching source ${key}`);
 const inputs=upperContactInputs(topBodyHash,native);
 return [key,{
  enabled:true,
  placeholder:false,
  inputs,
  inputDigest:sha(Buffer.from(contactInputKey(inputs))),
  regions,
  maxDistance:3,
  palette:Object.keys(pigments),
  contactSvg:Object.entries(pigments).map(([color,points])=>pixels(points,color)).join(''),
  author:'DeepSeek · 原生下装腰口接触',
 }];
}));

export const remake={
 id:'deepseek',label:'蓝鲸女仆 · 提裙托饭',
 references:[
   'ai-reference/deepseek/standard.jpg','ai-reference/deepseek/README.md',
   'ai-reference/deepseek/a-pose.png','ai-reference/deepseek/A-POSE.md',
   'ai-reference/deepseek/body-standard.png',
   'ai-girls-atlas/assets/zipzippipe/deepseek/normal-zipzippipe-pixiv-148186519-p00.jpg',
  'ai-girls-atlas/characters/deepseek/README.md','ai-girls-atlas/docs/10-variant-guide.md',
  'qq-show-classic/top/default.gif','qq-show-classic/bottom/default.gif','qq-show-classic/makeup/default.png',
  'qq-show-classic/outfit/蓝白学院风连衣裙.gif',
  'qq-show-classic/outfit/薄荷裙套装.gif','qq-show-classic/outfit/白色碎花吊带牛仔套装.gif',
  'qq-show-classic/outfit/秋千白色薄纱裙套装.gif','qq-show-classic/outfit/吊带牛仔裤麦克风套装.gif',
  'qq-show-classic/top/斜肩红色毛衣.gif','qq-show-classic/outfit/翩翩起舞套装.gif',
  'qq-show-classic/outfit/波点黑白裙套装.gif','qq-show-classic/outfit/白色开衫长裙套装.gif','qq-show-classic/outfit/深蓝一字肩连衣裙.gif','qq-show-classic/outfit/典雅白色礼服套装.gif','qq-show-classic/outfit/蓝色套衫白袍套装.gif',
  'tools/classic-remake/inputs/deepseek/r25-hair-back-design.svg','tools/classic-remake/inputs/deepseek/r25-face-design.svg',
  'qq-show-classic/front-hair/白金蝴蝶结波浪长发.gif',
 ],
 analysis:{
  bodyReferenceRoundOne:'标准版 body-standard.png（SHA-256 0051c8713a21b8ee07c400899157f9a5949bf2fd343f58680fa29cbc1ef9ded0）。依标准立绘低位捏裙、高位翻掌、错足站姿调整 x55–83 / y92–145 的胸廓和骨盆；侧背制作用 A-pose 核对。裙内骨盆及碗底受压是制作推定。x102–114 / y105–113 画出可见掌跟和碗侧短屈指；x50–62、x77–90 / y92–110 分开白褶、深带、窄露肩与海军蓝袖泡。保留面部锚点、腰口接触坐标及原生托盘分支。',
  bodyReferenceRoundTwo:'依第一轮内置浏览器反馈，把白领兜的底褶收进 x62–76 / y108–112 的深胸衣，在 x59–80 / y121–126 把束腰白翻面分成错高的左、中、右短折。原生 2/13/16 的搭口使用上下装实际色，在带扣、裤缝左右落短碎影。托碗侧 x103–110 / y108–111 加碗足底色和掌压影，加深指群分界，沿用第一轮抬掌、低手和错步。',
  bodyReferenceRoundThree:'依第二轮内置浏览器反馈，在 x36–42 / y135–138 将拇指、夹布暗缝、收指和裙角亮折分开。裙片折线从夹布点往 x58/y130 拉回腰侧，垂下的裙料在其下另转暗面。x35–46 / y120–143 的后发收暗，保留手、袖、发和裙的原轮廓。',
  bodyReferenceRoundFour:'依第三轮内置浏览器反馈，仅在额前原有发面内改色。x58–82 / y46–53 收低冠部最亮处，x64–73 / y52–68 让中央刘海从暗根转到窄亮峰，左右外缘改成不同的斜束；低帽沿遮盖后的额前发尖仍有可见层次。',
  bodyReferenceRoundFive:'依第四轮内置浏览器反馈，在 x39–55 / y108–132 调整提裙臂与后发相贴的暗谷。鼓袖外面用较灰的钢蓝，肘处折进深色，前臂另起一段较短的亮面；后发仍沿卷向收为冷蓝暗面。中央刘海、夹裙和托碗接触初始像素保留。',
  bodyReferenceRoundSix:'第五轮混搭例 2 的下装为 native-lower-2 经典牛仔短裤。x65–74/y125 的衣身中门抬高一像素，露出原生腰带顶部及下方银扣，左右搭口只留短棕影。标准裙在同处露出灰蓝围裙头，继续沿衣身中线向下。',
  bodyReferenceRoundSeven:'依第六轮内置浏览器反馈，把 x50–93/y158–201 的裙脚分为深蓝折底、冷蓝前垂面及两段淡紫衬边透叠。在近足上方加短暗褶，x72–75/y202–204 补蓝鞋口转面，保持原鞋底和裙边。',
  bodyReferenceRoundEight:'依第七轮内置浏览器反馈，在 x55–71/y129–165 的白围裙上补往画面左侧提裙点回折的浅灰转面。袖下短暗面往下落，左褶中段垂下来，鲸徽、裙里衬、鞋和原生腰口接触保留。',
  bodyReferenceRoundNine:'依第八轮内置浏览器反馈，在 x92–119/y124–182 给鲸尾根、尾柄和双叶尾鳍内侧重分深蓝转面。裙右侧露出的尾根有短亮弧，尾柄亮面沿弯折上移，叶间留冷暗谷；尾部外轮廓、围裙和鞋保持。',
  bodyReferenceRoundTen:'依第九轮内置浏览器反馈，在 x57–81/y65–79 轻提眉边和眼尾暗线，嘴角留两点暖转面。蓝瞳、开口笑的中心、米粒和头部锚点保持。',
  pose:'保持normal低位提裙、另一侧屈肘托掌和前后错足承重；饭碗/鼓腮为授权适配。R8肩与提裙腕保持，局部将左肘移至[50.7,117]，使上臂与前臂轴向分开并恢复肉面/腕掌收放；右腕约[104,109.7]承托碗底。不是以中小pose偏差扣分或为追姿势重排整身。',
  classic:'default肩颈窄，腰胯过渡连续，肘腕和膝踝并非粗直管。借蓝白学院裙的收口袖、裙褶层次，借波浪长发的分束暗边和细长亮带；肤色用暖暗边、亮面和小范围影面，不用黑色机械关节。',
  construction:'R9保留R8独立素体保留R6连续躯干/腰胯与default来源腿；左臂在最终坐标完整连续绘制，肩[56.5,97.8]—肘[50.7,117]—腕[39,132.4]，不再使用旧normalContour/旋转斜轨。远端腕掌有新增连续肉面、右可见掌面有真实原生观察色簇支撑；袖腔—共享腕掌—前翻口分层。胸围兜沿肋廓转面、束腰包裹、提裙点向腰胯受力、围裙与蓝缎各有主暗谷和短亮峰；所有十层仍独立可复审。',
  version:'固定ZipZipPipe normal初始长裙p00；上善无形为原角色、ZipZipPipe为二次设计。排除p01变体、后期短裙、JAdpp、maid-atelier、school-op、ApprenTice及DSH/宫廷侍女分支。饭碗、米粒、鼓腮为本轮用户已授权适配，不冒称normal原图自带。',
  secondRevision:'按round-01原生五套100对照，重分风吹发束与真实镂空间隙、局部断续色簇、肘窝/袖口暗面、握裙侧拉褶与双层白裙边、袜膝胫踝和鞋口底面、帽褶根部及瓷碗厚沿。皮肤仅原alpha内补连续暖暗边，294个像素改色，alpha差0；四个统一法线截面保持原结果。独立98/90验收待复评。',
  nativePropVariant:'AI自己上装使用原坐标手托饭碗；原生上装defaultVariant使用画面右侧落地细支柱托盘，饭碗同一份瓷器SVG位移至托盘上，足圈与盘面接触。托盘—支柱—底脚连续可见，不移动原生手，也不修改normal全套动作。',
  thirdRevision:'已收R2 body95/default96/20例95–97与全套未取整89.90拒绝报告，实际看六组真实多AI+原生5+5、扫描补图及default/20着装姿态；补收六多件正式分94.10/93.45/93.00/94.75/98.50静态/95.05。R3修左外展臂与提裙夹点、两掌分面和左摆受力抬升，并将发束亮带细分为随卷向的短面/发缝，胸与围裙细分为棉布聚褶/折底/窄亮面，帽布与尾鳍各自转面，不撒均匀噪声。暖暗边、原default头缘/腿和native饭碗支架保留。旧固定法向四点实测仍在±5%内，但不代表审美98或整套通过。',
  fourthRevision:'已收round-04独立body96/default97及20例96–98未过98、旧成品90.95通过的原始证据。R4仅修掌臂：在同一肤面轮廓中连接腕根、对向拇指与短收指；左臂分成肩/肘/渐收前臂短暖面，并在原生分辨率补强旋转肤面有效覆盖，不修改全局材质。右托掌去掉直立拇指加长横条形成的U口，掌根与收指用局部转面承碗。body与成衣top-arms使用同源轮廓，头、腿和完整足、提裙布及两版碗均保留。新哈希待独立复评，不把四法向合格推成全身5%或审美98。',
  fifthRevision:'根据2026-11-10人类审校（仅旧newest头发/表情和衣料融合75），与user-selected及真实原生不同着装同看。去掉上衣中y99以下的素体漏绘，保留normal露肩和独立身体。头发保留风吹卷束轮廓，补normal中央贴脸长刘海和沿卷向短明暗簇；衣料采用原分辨率离散色阶和腰/夹点受力褶，围裙与金线细化。面部复用user-selected认可的同角色经典像素底，保留鼓腮米粒适配。未自授任何验收分，身体哈希沿用原稿，等待独立审阅。',
  sixthRevision:'接收R5真实React独立评分：head2最低84.80、body3最低74.20、upper2最低74.95、full85.80、default人体79；并重新看齐20种原生着装姿态。实改腰胯—股根为单一连续轮廓，消除独立pelvis矩形/双描边；左肘增加自然收放和短转面、右肘圆转并重绘承碗掌根/拇指/收指。袖管同时改变外廓与肘窝压力褶，胸前围兜加肩腋压影和聚褶/胸下承力面，腰带改弧形包裹。参考normal比例把过长围裙缩短到裙长约57%，露出蓝缎内裙的折底与细长反光，并把受力褶从真实左掌夹点展开。新身体/衣料均新hash，保留R5完整快照，不继承其旧分；未声称全身尺寸或98通过。',
  seventhRevision:'按R6当前人体/手掌与衣料独立反对意见继续：优先增加承碗掌底肉面与腕掌连续，左臂改短转面并提袖口显露掌根，提裙处布边进入指群且力褶连向腰胯。实看原生手R01/R04/R05及12例资料；R04腕根有袖挡、R05大部指被裙挡，未把crop当裸手或拷入衣物。头发已换掉长灰S片：以user-selected同角色细密像素卷簇分左右独立改流向，新normal偏流贴脸刘海/鲸鳍/分叉梢另绘；白围裙正面重新画聚褶而非保留大斜灰条锐化。皮肤与衣料按自身可见体积连续组织，全部新hash待React独立审阅，不自给通过分。',
  eighthRevision:'实收R7还原92.65/人体86/head2 89.30/body3 84.30/upper2 83.05；全部仍按新hash复审。先将左臂改在最终坐标连续绘制：肩和提裙腕保留，肘向体侧局部转位以恢复上臂—前臂的不同轴向、近端肉量与腕部渐收；新袖布沿同一关节重裁。右托掌维持已确认的碗底接点，改上/下臂及掌根承压短面。再实看6件原生白袖/白裙/蓝黑裙，按主暗谷—转面—短亮峰重画胸围兜、束腰包裹、围裙主褶与蓝缎大折面，清掉旧平行纵条；后发保细卷簇并将左向外展开，降低碎亮感，以少数不等宽主谷组织主束。新增同尺度R04/R05原生接触对照，未知/被袖布遮挡部分不当裸手真值。',
  ninthRevision:'实收DS8还原93.35/body89/head2 91.15/body3 88.30/upper2 86.45；集中远端腕掌与层次，不退已改善肌腹/肘前和主裙谷。左远端前臂与掌跟增连续肉面，保留肩肘主轴。右手在自绘连续腕/掌跟上加入R04已逐像素核实的可见掌/指表面（手工8行范围、11色白名单，排除黑灰袖色；被袖挡的腕跟不冒充原生裸手），其SVG色簇归AI、不继承100。袖腔在同一身体后，局部共享手腕前置、翻口边在前；发袖同蓝区改内暗发谷/袖布转面分工。围裙下端和蓝裙翻面增加前后厚度，去双白轨并重分白衬褶。最新5%规则只作真实对应的可感知比较，不机械锁default单点或削肉。',
  currentRoundOne:'以可逐字节复现的 R25 为基线。根据上轮关于左侧大束偏收及蓝色发袖明面相连的反馈，把左肩后两只宽窄不等的风卷向外展开，并在内侧重分短暗谷和局部窄亮峰。维持 central bang、脸和标志动作。新的发层及全套哈希等内置浏览器独立复评。',
  currentRoundTwo:'Reviewer 在 R1 实际画面指出白腰口与围裙边尺度太均齐。R2 用长短不同的棉布转面把束腰压影连到向左偏的围裙聚褶，将浅亮下缘收成分段的正面/背面，并保住裙脚、鲸徽及整体衣装 alpha。新全套、上衣主体和下装 hash 待独立复评。',
  currentRoundThree:'根据 R2 复评缩短托碗侧袖口亮面，在腕侧蓝缎补受压暗折和局部翻缘。腕掌跟用同一肤面短色簇，维持碗底和手围轮廓。R1 发束及 R2 腰裙保持。新素体和成品待浏览器复评。',
  currentRoundFour:'左侧高低卷束保持 R1 外展轮廓和开口。高束的窄亮面止于回卷前，低束填短暗面和两处不等长色阶，内侧分叉仍有真实空隙。变化限背发像素，新组合待实际浏览器复评。',
  currentRoundFive:'左侧提裙手补指根暖转面。袖褶从前臂顺势收向夹点，局部翻边明暗分开。现有夹布深色边和手势轮廓保留，托碗侧、左卷发和腰裙各层保持前轮版本。五轮作者稿完成，最终评审交内置浏览器。',
   humanReviewRoundOne:'托碗侧把腕跟、承力掌面、拇指和并拢指群在同一轮廓内重画。碗足落低一像素，跨在 x105–109、y108–109 的承力区。A-pose 空手提供肩部结构依据，原画提裙和向上张掌提供动作依据，饭碗为既有适配。',
   humanReviewRoundTwo:'A-pose 正面与侧面均可见白褶沿围兜外侧向上跨肩，蓝袖泡位于其下。依原画保留外肩窄开口。在 x55–62 / x77–84、y93–104 将白褶和深色肩带并入衣身，放在前发下面。x50–59 / x82–90、y100–109 重画海军蓝鼓袖、袖根暗褶与短金色蝴蝶结。',
   humanReviewRoundThree:'统一脸下方的暖肤色阶，分设迎光与背光的边缘色。左上臂外缘在 x52–53、y101–109 局部增肉，颈窝到腰腹的亮面连续收束，在 x73–79、y100–128 起侧转面；同源肤面用于露肩、素体和腕掌。头缘、腿和鞋保留原生位置。',
   humanReviewRoundFour:'逐行对照经典原生默认脸、前发和后发。保留与原生完全同坐标的脸部轮廓，前发冠顶 x63–74 校向原生发冠轴 x69.5 附近。x50、y52 和 x89、y54–55 补后发冠与帽沿接触，保持左右鳍、呆毛及长卷发的非对称轮廓。',
   humanReviewRoundFive:'降低托碗侧 x106、y104–107 前景拇指的上扬幅度，保留右端收指抵碗壁与掌面托足的接触。左手 x36–41、y134–137 用深布夹点隔开拇指、收指并引回裙褶。胸兜 x64–76、y96–110 收短领结、增加白布与三颗沿中缝的纽扣。围裙 x65–77、y152–161 分开鲸背、尾鳍、眼点与喷水。',
   reviewedRoundOne:'以试稿 R5 为底稿。x59–79、y123–126 把全套束腰的底层色收回阴面。在粉色百褶短裙、紧身浅蓝牛仔裤、银链宽松牛仔裤的实际原生腰口补不同的翻边与压影，保留各自下方钮扣、腰扣或装饰，等待正式上身混搭复评。',
   reviewedRoundTwo:'A-pose 正背面的大卷离开颈肩后向外打开并逐渐变亮。x34–57、y86–151 的左后发将近肩与中段的细亮碎色并成两条卷面，暗谷沿各自转向相接；小梢亮面停在左手的夹布区前。只在原有后发像素内改色。',
   reviewedRoundThree:'对照 A-pose 正面、侧面的分裙结构，在 x51–85、y138–198 内把提裙侧低位深折与正面钢蓝片拆为连续色面，并将露出的内衬按浅紫翻边与压影重分。白围裙、鲸徽和金饰保留。',
   reviewedRoundFour:'在 x37–50、y127–141 内改提裙侧手腕、掌跟及手指的连接。袖口外露接同一素体腕掌，裙折压后指，拇指在最前面形成一个夹布点。',
   reviewedRoundFive:'参照原画的亮蓝色眼睛与小开口笑，在 x59–62、x75–78、y71–72 补眼内转光，x66–72、y79–81 换连续唇弧、口腔暗面与暖玫瑰下沿。脸部中轴、轮廓、额/下巴和嘴边米粒保留。',
 },
 landmarks:{head:[70,68],neck:[70,89],shoulders:[[56.5,96],[82,98]],elbows:[[51.5,118],[93,117]],wrists:[[38.5,132.4],[103.5,110.4]],waist:[70,122],hips:[70.7,139],knees:[[63,164],[75,165]],ankles:[[57,197],[75,201]]},
 body:await continuousSkinEdge(body),
 calibrationParts:{head,torso:await continuousSkinEdge(calibratedTorso),leftArm:await continuousSkinEdge(leftArm),rightArm:await continuousSkinEdge(rightArm),legs:bareLegs},
  layers:{back:finishedWhaleTail,'hair-back':roundedBackHair,legs:nearerShoeStockings,bottom:layeredSkirt,'top-body':fittedWaistTop,face:expressiveFace,'hair-front':finishedFringe,'top-arms':finishedTopArms,headwear:await crispMaterial(cap),prop:await crispMaterial(heldRice)},
 nativeLayers:{prop:await crispMaterial(nativeRice)},
  nativeBottomTopContacts,
};

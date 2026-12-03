// GPT · independently authored classic QQ Show paper doll.
// All clothed contours use the same shoulder/elbow/wrist/hip/knee landmarks as
// the retained mannequin. Native coordinates are never stretched per layer.
import {fileURLToPath} from 'node:url';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {doc,group} from '../classic-remake-kit.mjs';
import {contactInputKey,contactInterfaceInputs,upperContactInputs} from '../../../frontend/classic/src/classic-compatibility.mjs';
import {sharp,toPixelSvg} from '../pixel-svg.mjs';
import {nativeSkin} from '../classic-remake-kit.mjs';
import {defaultHeadPlane} from '../classic-default-skin.mjs';
const classicSource=file=>fileURLToPath(new URL(`../../../../qq-show-classic/${file}`,import.meta.url));
const p=(d,fill,stroke,width=.65)=>nativeSkin(`<path d="${d}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`:''}/>`);
const l=(d,stroke,width=.6)=>p(d,'none',stroke,width);
const g=(id,markup)=>`<g id="gpt-${id}">${markup}</g>`;
// These four principal skin tones are sampled from bottom/default.gif.
const s={ink:'#df9045',shade:'#fdc68f',mid:'#fbdabb',light:'#fde7cf',shine:'#fff1dd'};
const c={ink:'#6f617e',deep:'#9985b2',shade:'#b7a6ce',mid:'#ded5eb',light:'#f4effa',white:'#fffdfd',silver:'#c6bdd4',metal:'#9581ad',gem:'#8c80b6',dark:'#877398',fold:'#c3b3d5',pearl:'#eae2f3',shadow:'#a18aB7'};

// A one-native-pixel pigment rim INSIDE the already calibrated silhouette.
// Unlike increasing stroke width, recolouring existing occupied edge pixels
// leaves the alpha mask, limb thickness and fixed normal cuts unchanged.
async function skinPlane(id,markup){
 // Each complete skin contour is followed by its interior pigment planes.
 // Clip those interiors first, so a highlight never leaks past the body edge.
 const tags=[...markup.matchAll(/<path\b[^>]*\/>/g)].map(m=>m[0]),parts=[];let current=null;
 for(const tag of tags){
  if(tag.includes(`fill="${s.mid}"`)&&tag.includes(`stroke="${s.ink}"`)){
   current={base:tag,inside:[]};parts.push(current);
  }else if(current)current.inside.push(tag);
 }
 if(parts.length)markup=parts.map(({base,inside},i)=>{
  const d=/\bd="([^"]+)"/.exec(base)[1],transform=/\btransform="([^"]+)"/.exec(base)?.[1],clip=`gpt-${id}-${i}-pigment`;
  return `<defs><clipPath id="${clip}"><path d="${d}"${transform?` transform="${transform}"`:''} shape-rendering="crispEdges"/></clipPath></defs>${base}<g clip-path="url(#${clip})">${inside.join('')}</g>`;
 }).join('');
 const {data,info}=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226">${markup}</svg>`)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const out=Buffer.from(data),at=(x,y)=>(y*140+x)*4;
 for(let y=0;y<226;y++)for(let x=0;x<140;x++){
  const i=at(x,y);if(data[i+3]<=128)continue;
  const boundary=[[x-1,y],[x+1,y],[x,y-1],[x,y+1]].some(([xx,yy])=>xx<0||xx>=140||yy<0||yy>=226||data[at(xx,yy)+3]<=128);
  if(boundary){out[i]=223;out[i+1]=144;out[i+2]=69;}
 }
 const svg=await toPixelSvg(await sharp(out,{raw:info}).png().toBuffer(),{title:`GPT ${id} · continuous default pigment edge; original alpha retained`});
 return g(id,svg.replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,''));
}
// Classic GIF materials use solid, native-scale pigment clusters. These local
// layers are rendered once; no interpolation halo is added to their outside.
async function materialPlane(id,markup){
 const {data,info}=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226">${markup}</svg>`)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 for(let i=0;i<data.length;i+=4)data[i+3]=data[i+3]>128?255:0;
 const svg=await toPixelSvg(await sharp(data,{raw:info}).png().toBuffer(),{title:`GPT ${id} · native solid pigment clusters`});
 return g(id,svg.replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,''));
}
// Revision 04 pigment drawing: paint only the existing occupied surface, so
// material turns cannot enlarge a lock, wing, skirt opening or calibrated limb.
// Short paths describe actual strand/fold/scale directions. No texture noise.
async function surfacePaint(id,base,paint,{protectSkin=false}={}){
 const raster=markup=>sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226">${markup}</svg>`)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const planes=Array.isArray(paint)?paint:[paint];
 const [{data,info},...colours]=await Promise.all([raster(base),...planes.map(raster)]);
 for(const [index,plane] of planes.entries()){
  const {data:colour}=colours[index];
  const pigments=[...new Set([...plane.matchAll(/(?:fill|stroke)="#([\da-f]{6})"/gi)].map(m=>m[1].toLowerCase()))].map(hex=>[0,2,4].map(n=>parseInt(hex.slice(n,n+2),16)));
  for(let i=0;i<data.length;i+=4){
   if(data[i+3]<=128||colour[i+3]<=128)continue;
   if(protectSkin&&data[i]>data[i+1]+10&&data[i+1]>data[i+2]+10)continue;
   // Keep each plane's finite pigments without shifting the underpainting.
   const rgb=[...colour.subarray(i,i+3)];
   const nearest=pigments.reduce((best,pigment)=>{
    const distance=pigment.reduce((sum,value,n)=>sum+(value-rgb[n])**2,0);
    return !best||distance<best.distance?{pigment,distance}:best;
   },null)?.pigment||rgb;
   [data[i],data[i+1],data[i+2]]=nearest;
  }
 }
 const svg=await toPixelSvg(await sharp(data,{raw:info}).png().toBuffer(),{title:`GPT R4 ${id} · directional pigment planes within unchanged alpha`});
 return g(id,svg.replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,''));
}
async function nativeFacePigments(){
 const {data,info}=await sharp(classicSource('makeup/default.png')).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const original=Buffer.from(data),at=(x,y)=>(y*140+x)*4;
 // Keep the whole native face's nose/cheek/chin light planes. The mannequin
 // deliberately clears these, but a dressed face must retain their volume.
 // The wine-coloured iris pixels are distinct from the near-black pupil,
 // brown lid/skin, grey sclera and white reflected-light clusters.
 for(let y=70;y<=74;y++)for(let x=57;x<=82;x++){
  if(x>65&&x<74)continue;
  const i=at(x,y),[r,gg,b]=original.subarray(i,i+3);
  if(r>60&&r<115&&r>gg+20&&b>=gg){
   const colour=y<73?[111,97,136]:[159,144,183];
   [data[i],data[i+1],data[i+2]]=colour;
  }
 }
 // Secondary iris reflection: preserve the original white glints and central
 // near-black pupils, while the adjacent grey lower reflection turns lilac.
 for(const [x,y,colour]of [[60,72,[135,119,158]],[78,72,[135,119,158]],[62,73,[192,176,205]],[77,73,[192,176,205]]]){
  const i=at(x,y);[data[i],data[i+1],data[i+2]]=colour;
 }
 // Only the actual eyebrow's brown pigment changes family; neighbouring
 // peach eyelids/cheek shadows stay warm. No by-row recolouring of dark eyes.
 for(let y=63;y<=67;y++)for(let x=57;x<=83;x++){
  if(x>66&&x<73)continue;
  const i=at(x,y),[r,gg,b]=original.subarray(i,i+3);
  if(r<200&&r>gg+22&&gg>b+20){
   const value=r<130?[126,109,143]:[165,147,170];
   [data[i],data[i+1],data[i+2]]=value;
  }
 }
 // Remove only genuine pink lip / white mouth pixels, using inner cheek skin
 // as the replacement. Never fill a rectangular mouth box from outer jaw ends.
 for(let y=79;y<=82;y++)for(let x=65;x<=74;x++){
  const i=at(x,y),[r,gg,b]=original.subarray(i,i+3);
  if(!(b>gg+8&&r>gg+8))continue;
  const pigment=y===82?[251,218,187]:[253,231,207];
  [data[i],data[i+1],data[i+2]]=pigment;
 }
 // A four-pixel closed lip arc, with a muted lower-lip/cheek turn. Keep the
 // quiet normal expression, rather than using a native open grin for contrast.
 for(const [x,y,colour]of [[68,80,[193,127,145]],[71,80,[198,137,152]],[69,81,[178,111,133]],[70,81,[187,122,142]],[69,82,[244,199,181]],[70,82,[244,199,181]]]){
  const i=at(x,y);[data[i],data[i+1],data[i+2]]=colour;
 }
 const svg=await toPixelSvg(await sharp(data,{raw:info}).png().toBuffer(),{title:'GPT R5 native complete warm face; distinct lavender iris, original black pupil/lash/sclera, quiet closed lip'});
 return svg.replace(/fill-opacity="([\d.]+)"/g,(_,value)=>`fill-opacity="${Math.round(Number(value)*255)/255}"`).replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,'');
}
async function nativeHairSurface(id,markup){
 const {data,info}=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226">${markup}</svg>`)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const native=await sharp(classicSource('front-hair/白金中分卷长发.gif')).ensureAlpha().raw().toBuffer();
 const pigment=new Map([['255,185,0',[167,154,185]],['255,195,88',[196,181,213]],['254,214,108',[222,210,235]],['251,223,148',[240,230,247]],['254,237,190',[255,249,255]]]);
 // Selected long/short wave pieces are moved independently inside the new
 // authored locks. Native silhouette pixels do not replace the new outline.
 const placements=[{mirror:false,dx:-1,dy:8,from:82,to:138},{mirror:true,dx:0,dy:16,from:88,to:139}];
 for(const {mirror,dx,dy,from,to}of placements)for(let y=from;y<=to;y++)for(let x=42;x<=62;x++){
  const fromIndex=(y*140+x)*4;if(!native[fromIndex+3])continue;
  const tx=(mirror?140-x:x)+dx,ty=y+dy;if(tx<0||tx>=140||ty<0||ty>=226)continue;
  const i=(ty*140+tx)*4;
  const colour=pigment.get([...native.subarray(fromIndex,fromIndex+3)].join(','));
  if(colour){data[i]=colour[0];data[i+1]=colour[1];data[i+2]=colour[2];data[i+3]=255;}
 }
 for(let i=0;i<data.length;i+=4)data[i+3]=data[i+3]>128?255:0;
 const svg=await toPixelSvg(await sharp(data,{raw:info}).png().toBuffer(),{title:'GPT new hair silhouette with locally rearranged native classic wave pigments'});
 return g(id,svg.replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,''));
}
async function hairPigmentSteps(id,markup){
 // Native GIF strands use finite pigment steps. Keep the authored fine-lock
 // positions, but remove the many incidental interpolation colours left where
 // a vector's small highlight and shadow cross at native scale.
 const {data,info}=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226">${markup}</svg>`)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const palette=[c.ink,c.dark,c.deep,c.shade,c.silver,c.mid,c.pearl,c.light,c.white].map(hex=>[1,3,5].map(n=>parseInt(hex.slice(n,n+2),16)));
 for(let i=0;i<data.length;i+=4){
  if(!data[i+3])continue;
  const rgb=[...data.subarray(i,i+3)];let distance=Infinity,nearest;
  for(const pigment of palette){const next=pigment.reduce((sum,value,n)=>sum+(value-rgb[n])**2,0);if(next<distance){distance=next;nearest=pigment;}}
  [data[i],data[i+1],data[i+2]]=nearest;
 }
 const svg=await toPixelSvg(await sharp(data,{raw:info}).png().toBuffer(),{title:'GPT R5 finite classic hair pigment planes; original alpha and strand positions'});
 return g(id,svg.replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,''));
}
async function materialSteps(id,markup,colours,protectSkin=false){
 const {data,info}=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226">${markup}</svg>`)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const palette=colours.map(hex=>[1,3,5].map(n=>parseInt(hex.slice(n,n+2),16)));
 for(let i=0;i<data.length;i+=4){
  if(!data[i+3]||(protectSkin&&data[i]>data[i+1]+10&&data[i+1]>data[i+2]+10))continue;
  const rgb=[...data.subarray(i,i+3)];let best=Infinity,nearest;
  for(const colour of palette){const delta=colour.reduce((sum,v,n)=>sum+(v-rgb[n])**2,0);if(delta<best){best=delta;nearest=colour;}}
  [data[i],data[i+1],data[i+2]]=nearest;
 }
 const svg=await toPixelSvg(await sharp(data,{raw:info}).png().toBuffer(),{title:`GPT R6 ${id} · separate native-scale material steps; skin and alpha retained`});
 return g(id,svg.replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,''));
}
async function continuousPelvis(markup){
 const {data,info}=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226">${markup}</svg>`)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const original=Buffer.from(data),corrections=[];
 for(let y=120;y<145;y++)for(let x=54;x<84;x++){
  const i=(y*140+x)*4;
  if(original[i]!==223||original[i+1]!==144||original[i+2]!==69)continue;
  const interior=[[x-1,y],[x+1,y],[x,y-1],[x,y+1]].every(([xx,yy])=>original[(yy*140+xx)*4+3]>128);
  if(interior)corrections.push(`M${x} ${y}h1v1h-1Z`);
 }
 return markup+g('pelvis-joined',`<path d="${corrections.join('')}" fill="${s.shade}" shape-rendering="crispEdges"/>`);
}
// A whole bent arm is authored before splitting its front-facing portion.
// Reusing the same occupied pixels in both depth planes avoids a separately
// outlined elbow cap, a square inside corner or a second pigment seam.
function forearmPlane(id,markup,region,invert=false){
 const clip=`gpt-r3-${id}-clip`;
 const paths=markup.replace(/<\/?g\b[^>]*>/g,'').replace(/<path\b/g,`<path clip-path="url(#${clip})"`);
 return g(id,`<defs><clipPath id="${clip}"><path d="${invert?'M0 0H140V226H0Z':''}${region}" clip-rule="${invert?'evenodd':'nonzero'}" fill-rule="${invert?'evenodd':'nonzero'}" shape-rendering="crispEdges"/></clipPath></defs>${paths}`);
}
async function defaultOpenPalm(){
 const {data,info}=await sharp(classicSource('top/default.gif')).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const hand=Buffer.alloc(data.length);
 for(let y=123;y<=134;y++)for(let x=94;x<=109;x++){
  const i=(y*140+x)*4;if(data[i+3]&&data[i]>data[i+1]+10&&data[i+1]>data[i+2]+10)data.copy(hand,i,i,i+4);
 }
 const svg=await toPixelSvg(await sharp(hand,{raw:info}).png().toBuffer(),{title:'Actual default palm and grouped finger pigments, turned palm-up'});
 const inner=svg.replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,'');
 return materialPlane('right-palm-native',`<g transform="translate(107 109) rotate(-18) scale(.9 -.9) translate(-96.5 -127)">${inner}</g>`);
}

// Retain the default planted leg and thigh interface. The rear shin recedes
// into a lifted heel while keeping its native row widths and skin pigments.
const defaultLower=await sharp(classicSource('bottom/default.gif')).ensureAlpha().raw().toBuffer({resolveWithObject:true});
const rearFootLift=4;
const nativeLegPixels=Buffer.alloc(defaultLower.data.length);
for(let y=153;y<226;y++)for(let x=0;x<140;x++){
 const lift=x>=69?Math.min(rearFootLift,Math.round(Math.max(0,y-165)*rearFootLift/28)):0;
 if(y+lift>=226)continue;
 const from=((y+lift)*140+x)*4;
 const [r,green,b]=defaultLower.data.subarray(from,from+4);
 if(r>green+10&&green>b+10)defaultLower.data.copy(nativeLegPixels,(y*140+x)*4,from,from+4);
}
const nativeLegSvg=await toPixelSvg(await sharp(nativeLegPixels,{raw:defaultLower.info}).png().toBuffer(),{title:'GPT mannequin · default thigh registration and lifted rear heel'});
const nativeLegs=g('default-calibrated-legs',nativeLegSvg.replace(/^[\s\S]*?<svg[^>]*>/,'').replace(/<\/svg>\s*$/,''));
// The raised near hip takes the turn under the chest. Both drawings meet the
// default lower-leg pixels on y153 with the same thigh profile and pigments.
const hipToThigh='C80.2 133.9 82.1 139.1 81 145.8L80.5 153.5H70L69.9 146.6Q69.8 143.3 68.5 142.3Q67.6 142.2 67.5 146L68.1 153.5H57.1L55.8 145.2Q54.6 136.2 57.7 130.8';
const thighTurns=
 p('M57.4 134.7Q55.8 140.4 57.6 147.4L58.5 153.5H60.2L59.5 147Q58.5 141.2 60.1 136Z',s.shade)+
 p('M61.1 134Q58.8 140.5 60.1 147.3L60.5 153.5H66.4L66.4 144.7Q66.4 139.3 64.9 135.7Z',s.light)+
 p('M72.4 136Q70.9 140.6 71.5 146.9L72 153.5H78.4L78.6 147.4Q79.1 141.7 76.6 137Z',s.light)+
 p('M78.3 135.3Q81 140.2 80.1 147.1L79.7 153.5H78.4L78.7 146.6Q79 141.7 77.4 138Z',s.shade);
const upperThighs=await skinPlane('dressed-continuous-hip-roots',
 p(`M79 131.4${hipToThigh}Q67.7 127.1 79 131.4Z`,s.mid,s.ink,.65)+thighTurns);
const neckToShoulder='M65.7 84.8Q69.8 86.5 73.7 84.8L74 90.1C76.1 91.6 81.6 91.6 83 95.3';
const shoulderToNeck='Q54.9 96.3 58.9 94L65.4 90.6Z';
const torso=await skinPlane('continuous-trunk-pelvis-thighs',
 p(`${neckToShoulder}Q84.2 99 81.9 104C80 108.1 77.6 111.4 76.9 115.7Q75.9 122.3 79 131.4${hipToThigh}Q60.6 124.1 60.5 118.5C60.4 113.2 58.5 107 57.1 102${shoulderToNeck}`,s.mid,s.ink,.65)+
 p('M66.3 85.4Q70 87.3 73.3 85.6L73.1 88.7Q69.6 90.1 66.1 88.5Z',s.shade)+
 p('M66.9 89.5L67 93.1Q65.2 95.7 61.5 97Q61 100.2 63.4 104.8Q65.8 109.1 70.8 108.8Q75.9 107.8 78.2 103.4Q80 99.2 76.7 96.6Q72 95.1 71.5 90Z',s.light)+
 p('M79.7 100Q81.8 103.4 78.4 109.5Q75.7 114.4 75.9 119.3Q75.9 125.2 78.9 131.4L78.7 135Q74.8 132.6 73.4 127.9Q71.1 121.8 72.8 115.7Q73.7 112.7 75.4 109.8Q78 105.3 79.7 100Z',s.shade)+
 p('M64.7 111.6Q68.2 113.7 72.4 112.3Q69.9 117.7 70.6 122.7Q71.3 126.5 73.1 129.2Q65.2 128.5 60.2 132.7Q62.8 126.9 63.1 122.4Q63.6 117.8 64.7 111.6Z',s.light)+
 p('M57.9 134.5Q61.7 130.3 67.6 130.5Q71.1 131 74.4 134Q68.5 132.9 65.4 136.7L61.1 135.3Z',s.light)+
 thighTurns+
 l('M63.9 94.1Q66.2 94.3 69.1 93.7M71 93.5Q73.7 93.4 76 94.9',s.shade,.55));
// Each continuous arm contour is shared by the mannequin and clothed planes.
// The upper arms taper into rounded elbow turns, widening again at the top
// of each forearm before the wrist passes through the cuff.
const leftArm=await skinPlane('left-whole-arm',
 p('M58.8 94.8C55.5 94.1 53.4 96.3 52.8 99.4C51.9 103.6 50.5 107.1 48.9 110.5C47.4 113.6 47.6 116.7 49.5 117.7C51.8 119 54.7 117.5 56.6 115.1C59.4 112 60 107.9 61.2 105Q62 103.9 62.8 103.5Q64.6 103.9 65.3 101.7L67 100.4Q67.6 99.6 66.7 99.3L64.5 100Q64 99.8 64.4 99.2L66.2 97.6Q67 96.5 65.8 96.2Q64.7 96.1 63.7 96.9L60.9 98.8Q59.2 99.7 58.9 102C57.8 104.5 55.7 107.4 54.4 109.5Q55 106.3 57.2 102.1C59.4 98.9 60.2 96.5 58.8 94.8Z',s.mid,s.ink,.65)+
 p('M56.8 95.8Q54.7 96.9 54.1 100.8Q53.7 104.7 51.7 108.5L50.5 111.5L52.5 110.5Q53.7 106.8 55.4 103.7Q57.5 100.1 58 97Z',s.light)+
 p('M49 113.1Q50.9 115.5 53.7 112.2Q56.6 109.1 58.2 105.1L59.2 103.9L60.3 104.5Q59.3 110.2 56.4 114.1Q52.4 118.7 49.7 116.3Q48.7 115.4 49 113.1Z',s.shade)+
 p('M50.6 112.8Q52.5 112.7 54.5 110.3Q56.9 107.2 58.6 104.8L59.3 104.9Q58.6 110.1 54.8 113.6Q52.4 116.5 50.6 114.1Z',s.light)+
 // The inner wrist turns away from the light as it descends into the elbow.
 p('M60.5 103.9Q59.9 106.8 58.6 109.1L56.7 111.7L56.1 111.3Q57.3 109.2 58 107Q59 104.9 60.5 103.9Z','#efb77f')+
 p('M59 105h1v2h-1ZM58 107h1v1h-1ZM57 109h1v1h-1Z',s.shade)+
 p('M58 106h1v1h-1ZM57 108h1v1h-1ZM56 110h1v1h-1Z',s.mid)+
 p('M55 111h1v1h-1ZM54 113h1v1h-1ZM53 114h1v1h-1Z',s.mid)+
 p('M56 111h1v1h-1ZM55 112h1v1h-1ZM54 114h1v1h-1Z',s.shade)+
 p('M59.8 101.5Q60.9 100.2 62.5 99.4L64 98.5L63.3 99.9Q64 100.6 63 101.7Q61.6 102.7 60.2 103.5Z',s.light)+
 p('M60.4 104.1Q61 102.6 62.4 102.2Q63.6 101.5 64.2 101L65.3 100.4Q64.4 102.8 63.2 103Q61.7 103.4 60.4 104.1Z',s.shade)+
 p('M62 102h1v1h-1ZM63 101h1v1h-1Z',s.mid));
// The thumb rises above the grouped fingers; the lower palm rolls into the wrist.
const rightArm=await skinPlane('right-whole-arm',
 p('M80.5 93.3C83.8 92.8 86.2 94.9 87 98.4C87.9 102.5 89 106.6 90.7 109.7C91.3 110.9 92.7 111.5 94.2 110.5C97.7 108.9 101.5 108 104.4 106.9Q106.2 106.2 107.7 105.4L110.1 102.8Q111.1 101.8 112.4 101.4Q113.7 101 113.3 102.1Q112 103.1 111.9 104.1Q113.5 103.7 114.9 102.8Q116.2 102.1 117.1 102.5Q117.9 103.1 116.9 103.7L115 104.8L117.6 104.5Q118.6 104.7 117.7 105.5L115.2 106.3Q114.8 107.6 113.1 108.3Q112.2 110.1 110.3 110.7Q108.9 110.9 107.7 111C105.1 111.7 101.4 113.8 98.1 116.4Q94.2 119.5 91.7 119.2Q89.8 119.1 88.7 117.6Q86.9 115.5 85.2 111.1Q82.2 104 80 99.4Q78.5 95.9 80.5 93.3Z',s.mid,s.ink,.65)+
 p('M81.4 94.2Q84.4 94.7 85.4 98.7Q86.2 103.3 88.8 108.8L88.9 111.5Q86.9 109.7 85.7 106.2Q83.8 101.8 82.2 99.2Q81 96.6 81.4 94.2Z',s.light)+
 p('M88.2 113Q89.6 117 91.8 117.7Q94 118.4 97.6 115.4Q100.5 113.1 103.4 111.6L106.4 110.4Q108 110.2 110.2 109.8Q112.4 108.7 113.8 107.3L114 106.2L112.6 106.8Q111.2 108.2 109.7 108.1Q107.5 108.1 105.7 108.9Q102.3 110.4 98.2 113Q94.7 115.8 92.6 116Q90.7 116.2 88.2 113Z',s.shade)+
 p('M90.4 111.6Q92.3 114.1 95.1 112.4Q99.1 110.5 103.5 109Q106.5 108 108.5 106.8Q109.8 105.4 111.2 104.6L111.9 105.1L111.4 106.4Q110.2 107.4 107.9 107.6Q104.3 108.5 100.7 110.7Q96 113.9 93.5 114.8Q91.4 115.6 90.4 111.6Z',s.light)+
 // Cross the flexed elbow with two warm tones before the forearm faces light.
 p('M90.9 111.1Q92.4 112.6 94.3 111.8L95.9 111.3Q94.9 112.9 93.6 113.3Q92.2 113.7 90.9 112.7Z',s.mid)+
 p('M91 112h1v1h-1ZM92 113h2v1h-2ZM94 112h1v1h-1Z',s.shade)+
 p('M92 112h2v1h-2ZM94 113h1v1h-1Z',s.mid)+
 p('M107.7 107.4Q109.2 106.5 110.1 104.4L111.3 103.8L111.1 105.1L112.7 105.7Q111.9 106.6 110.4 107.1L108.8 108Z',s.shine)+
 p('M105.9 109.8Q107.4 108.5 109.1 108.2L110.9 107.6Q110.9 109.8 109.2 110.5L106.7 110.5Z','#efb57e')+
 p('M108 108h1v1h-1ZM108 109h3v1h-3ZM111 108h1v1h-1Z',s.shade)+
 p('M109 108h2v1h-2ZM110 107h1v1h-1Z',s.mid)+
 p('M112.2 105.4L114.7 104.5L115.3 104.8L114.5 105.4L112.5 106.4Z','#e6ab77'));
// These are actual internal overlap faces at the arm/trunk roots. Only the
// tiny shared skin area is painted; the native-scale outer contour is retained.
const shoulderJoins=g('shoulder-root-turns',
 p('M77.8 93.7Q80.4 93.2 82.2 94.9Q84 96.7 84.3 99.9L83.5 101.7Q82.3 98.2 80.9 97.3L79.2 96.8Z',s.mid)+
 p('M79.2 94.1Q82.7 94.6 83.2 98.4L82.1 98.1Q81.4 96.3 79.2 95.5Z',s.light)+
 p('M55.6 96.2Q57.8 94.7 60.5 94.9L60.4 96Q57.2 98.1 56.9 101L55.4 102.8Q55.1 100 55.6 96.2Z',s.mid)+
 p('M55.5 97.4Q56.3 96 58.8 95.5L58.4 96.7Q56.8 97.4 56.2 99.7L55.4 100.3Z',s.light));
const leftForeRegion='M46 119V114L51.7 110.9L55.8 106L59 101L61 94H71V112L55 124H46Z';
const rightForeRegion='M83 111.6L92.6 112L99 107V100H120V124H83Z';
const upperArms=g('upper-arms',(
 forearmPlane('left-upper-segment',leftArm,leftForeRegion,true)+
 forearmPlane('right-upper-segment',rightArm,rightForeRegion,true)
).replace(/<\/?g\b[^>]*>/g,''));
const leftForearm=forearmPlane('left-forearm',leftArm,leftForeRegion);
const rightForearm=forearmPlane('right-forearm',rightArm,rightForeRegion);
// Fingers are already part of each whole arm. The same complementary depth
// clips expose them in front of the neutral cover and finished chest garment.
const hands='';
const head=g('head',await defaultHeadPlane());
// R8 returns to the user-selected fine, separated iris/lid clusters. The full
// native cheek/nose/jaw palette remains; only the tiny closed lip is adapted.
const selectedFace=await readFile(new URL('./inputs/gpt/face-design.svg',import.meta.url),'utf8');
const faceBase=g('r8-selected-face-material',selectedFace.replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,'').replace(/<g id="character-mouth-and-blush">[\s\S]*?<\/g>/,`<g id="quiet-closed-normal-mouth"><path fill="#b7808a" d="M68 80h3v1h-3Z"/><path fill="#efd0c0" d="M69 81h2v1h-2Z"/></g>`));
const eyeDetailR10=g('r10-fine-lavender-eyes',
 p('M60 68h3v1h-3ZM76 68h3v1h-3Z','#594762')+
 p('M59 69h1v1h-1ZM63 69h1v1h-1ZM75 69h1v1h-1ZM79 69h1v1h-1Z','#71617d')+
 p('M61 70h1v2h-1ZM77 70h1v2h-1Z','#302336')+
 p('M59 71h1v1h-1ZM62 71h2v1h-2ZM75 71h1v1h-1ZM78 71h2v1h-2Z','#8e7eaa')+
 p('M60 72h1v1h-1ZM62 72h1v1h-1ZM76 72h1v1h-1ZM78 72h1v1h-1Z','#b8a8ce')+
 p('M61 72h1v1h-1ZM77 72h1v1h-1Z','#7a6a93')+
 p('M60 70h1v1h-1ZM76 70h1v1h-1ZM58 71h1v1h-1ZM64 71h1v1h-1ZM74 71h1v1h-1ZM80 71h1v1h-1Z','#fffaf7'));
// Keep the native face silhouette and half-lowered lids, with warmer lavender
// at the eye corners and iris for the standard GPT portrait.
async function calmNativeFace(){
 const {data,info}=await sharp(classicSource('makeup/罗兰.gif')).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 for(let y=68;y<=73;y++)for(let x=55;x<=83;x++){
  if(x>=67&&x<=71)continue;const i=(y*140+x)*4,[r,green,b]=data.subarray(i,i+3);
  if(!data[i+3]||!(b>green+12&&r>green+8&&green<145))continue;
  const light=(r+green+b)/3;
  const rgb=light<45?[67,48,79]:light<85?[109,84,132]:light<125?[151,127,177]:[201,185,218];
  [data[i],data[i+1],data[i+2]]=rgb;
 }
 // Keep one narrow plum accent at the centre of each upper lid. The brow and
 // the corners soften into the forehead, while the iris positions stay put.
 const eyePigments=[
  [[196,156,172],[[66,[75,76]],[67,[64]]]],
  [[147,113,134],[[69,[61,77,78]],[70,[62,76]]]],
  [[177,133,139],[[69,[62,76]],[70,[63,75]]]],
  [[73,54,79],[[70,[61,77]]]],
  [[111,84,110],[[70,[60,78]]]],
  [[132,101,129],[[70,[58,59,79,80]],[71,[57,58,63,75,80,81]]]],
  [[85,62,91],[[71,[59,62,76,79]]]],
  [[161,132,175],[[72,[60,62,75,78]]]],
  [[246,237,247],[[72,[61,76]]]],
  [[238,226,232],[[73,[58,59,79,80]]]],
  [[242,230,234],[[73,[64,74]]]],
  [[163,121,138],[[74,[59,64,74,79]]]],
 ];
 for(const [rgb,rows] of eyePigments)for(const [y,xs] of rows)for(const x of xs){
  const i=(y*140+x)*4;
  if(data[i+3])data.set(rgb,i);
 }
 for(let y=79;y<=82;y++)for(let x=66;x<=73;x++){
  const i=(y*140+x)*4,[r,green,b]=data.subarray(i,i+3);
  if(r-green>50&&green-b>35){const rgb=y<81?[253,231,207]:[251,218,187];[data[i],data[i+1],data[i+2]]=rgb;}
 }
 for(const[x,y,rgb]of [[68,80,[183,122,139]],[69,80,[174,114,132]],[70,80,[183,122,139]],[69,81,[239,200,185]]]){const i=(y*140+x)*4;[data[i],data[i+1],data[i+2]]=rgb;}
 const svg=await toPixelSvg(await sharp(data,{raw:info}).png().toBuffer(),{title:'GPT face with preserved native alpha and warm lavender eye details'});
 return g('calm-native-face',svg.replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,''));
}
const face=await calmNativeFace();

const mannequin=torso+nativeLegs+upperArms+shoulderJoins+head+
 g('mannequin-cover',
  p('M59.7 99.1Q68.5 102.4 80 97.9Q81 104.2 77.4 109.2Q74.5 113.3 74.6 118.3Q74.6 123.1 76.8 127.4L68.1 136.3L61.7 124.2Q63.5 118.6 62.8 113.4Q62.2 108.4 59.7 99.1Z','#e8e2f0','#ad9dbb',.6)+
  p('M61 101.6Q68.2 104 77.4 100.8Q77 106 73.6 108.5Q68.8 111.5 64.4 108.7Z','#f2edf6')+
  p('M78.1 101.8L79.6 99.8Q79.9 104.3 76.6 109.4Q73.5 114.1 74 119.8Q74.3 124 76.3 127.2L74.1 129Q71.5 124.2 71.4 119Q71.3 114.5 74 110.2Q77.6 105.4 78.1 101.8Z','#d2c6e0')+
  l('M62.5 124.6Q68.2 122.9 75.4 126.7','#b6a8c4',.55))+
 leftForearm+rightForearm+hands+
 l('M59 70.6Q62 68.8 65.3 70.7M74.6 70.4Q77.6 68.7 80.7 70.3M68.7 81.1h2', '#b693a4',.55);
const body=await continuousPelvis(mannequin);

const shoeLeft=g('left-pearl-shoe',
 p('M54.8 200.8Q57 202 60 201.5L59.4 205.4Q61.7 207.9 62.1 210.7Q61 213.8 57.3 213.4Q53.3 212.3 52.7 209.1Q52.3 207.3 54.8 200.8Z',c.light,c.ink,.65)+
 p('M55.3 204Q57 204.9 58.7 204.6L60.5 209.8Q58.6 212.8 54.3 209.7Z',c.white)+
 l('M54 210.6Q57.5 213.2 60.9 211.3M53.7 205.1L60 206.5',c.silver,.7)+
 p('M56.5 205.8l1.3-1.2 1.4 1.5-1.6 1.7Z',c.gem,c.ink,.4));
const shoeRight=g('right-pearl-shoe',
 p('M71.6 199.2Q74 200.2 76.5 199.6L76 204.9L79.8 207.5Q80.2 210.4 77.9 211.2L72.1 211.6Q69.7 211.6 69.4 210.1L68.9 208.1Q69.3 206.7 70.7 205.9L72 203.3Z',c.mid,c.ink,.65)+
 p('M72.8 203.9Q74.6 204.7 76.1 204.3L78.2 207.8Q75.3 209 71.6 208.1Z',c.light)+
 p('M70.3 206.5Q71.2 205.8 72.2 206.3L73.2 207.9Q72.1 208.3 70.6 208L69.9 207.5Z','#d9dbea')+
 p('M70.5 206.7h1v1h-1ZM71.5 207h1v1h-1Z','#faf6ff')+
 l('M69.8 209.1Q71 210.4 74.1 210.2L78.5 209.6M71.1 201L76.4 202.2',c.silver,.7));
const raisedRearShoe=markup=>`<g transform="translate(0 ${-rearFootLift})">${markup}</g>`;
const legs=upperThighs+nativeLegs+raisedRearShoe(shoeRight)+`<g transform="translate(-4 0)">${shoeLeft}</g>`+
 g('thigh-chain',l('M60.6 151.8Q63.9 154.6 67.2 152.7M59.8 156.3Q63.7 154.8 66.8 157.8',c.metal,.7)+p('M63 154.2l1.5-1.6 1.5 2-1.4 2Z',c.light,c.ink,.45));

function rosette(x,y,r=3.2){return `<g transform="translate(${x} ${y}) scale(${r/3.2})">`+
 p('M0-3.1Q2.4-4 3.1-1.7Q5-.4 3.4 1.4Q3.7 3.8 1.1 3.8Q-.8 5-2.4 2.9Q-4.9 2.4-3.6 0Q-4.1-2.5-1.7-3Z',c.light,c.ink,.65)+
 l('M-1.4-2.2Q1.2-2.8 1.8-.5L-.2.8L-2.2-.3Q-2.8-1.8-1.4-2.2ZM1.8-.5Q3.5.4 2.1 2L-.2.8M2.1 2Q.8 3.6-.9 2.1L-.2.8M-.9 2.1Q-3 2.3-2.4.2L-2.2-.3',c.ink,.65)+'</g>';}

const gownOutline='M61 122.2Q68.8 125.4 77 122.8Q81.1 134.4 86.7 153.6C92.7 175 99.2 194.5 106.7 203.8Q113 205.2 116.5 209Q117.6 211.8 112.4 213.3Q107.9 216.2 103.6 213.5Q96.7 216.7 91.9 213.7Q86.8 216 82.4 212.2Q76.3 215.1 74.8 210.4C73.2 206.2 71.4 202.4 69.8 194.4C69.3 187.1 71.2 178.5 69.2 172.4Q67.5 168.3 67.03 165.33C66.59 156.37 64.93 146.01 62.9 141.8C62 146.4 59.5 150.3 57.9 155.9C54.3 166.6 54.3 175.8 52.5 184.5C51 192.4 48.5 202.9 48.7 209.7Q45.7 213.3 40.6 211.3Q37.5 210.9 40.3 207.4Q43 205.4 44.2 200C48.4 179.3 49.9 155.9 56.1 137Q59.4 128.3 61 122.2Z';
const fabric={ink:'#7b698e',well:'#a293b6',turn:'#c5b6d5',half:'#e5daec',face:'#f6f1f8',light:'#fffdf9'};
const dress=g('white-satin-skirt',
 '<defs><clipPath id="gpt-satin-skirt"><path d="'+gownOutline+'"/></clipPath></defs>'+
 p(gownOutline,fabric.face,fabric.ink,.76)+
 '<g clip-path="url(#gpt-satin-skirt)">'+
 // Volume builds from a narrow valley where the fabric hangs from the hip
 // into a wider, curved return under the front of the train.
 p('M69 130C73 138 76.8 153 78 167C79 186 84.8 197 91 202.6Q95 206 102 209L98 213Q87 209.8 80.7 201.2C75.8 193.3 75.5 181 74.4 173.5Q73.9 149.7 68 139L64 134Z','#e1d7ea')+
 p('M72 139Q77 149 78 162L79.4 173.5L77.7 172.1Q75.4 155.9 73.3 149.1Z','#bcaecd')+
 p('M78.6 174.2Q81.7 187.4 85.6 195.2Q90.5 203.8 99 207.7L97 211Q86.7 206.3 81.7 193Q79.4 186.5 78.6 174.2Z','#c5b8d6')+
 p('M81.5 181.2Q84.3 191.9 87.5 196.7Q91 202.6 95.6 204.9L94.8 207.4Q88.5 203.9 85.6 197Q82.3 190.6 81.5 181.2Z','#9a8bab')+
 // Light leaves the outer fold as the fabric turns toward the floor.
 p('M77 128Q82 141 86 155C90.4 176 97.4 192.7 107 202.8Q111.7 205.3 116 208L113 212Q104.6 208.7 98.8 201.6C89.3 187.8 87.5 173.7 82.2 153.6L78 137Z',fabric.half)+
 p('M81.6 140.4Q85.1 148.7 87.1 159.5L88 166.4Q85.4 161.6 83.9 155.1Z',fabric.turn)+
 p('M89 170.2Q92.9 181.8 97.2 188.5L95 187.3Q90.6 181.1 89 170.2Z','#c2b5d3')+
 p('M96.6 190.1Q101.9 199.4 107.4 202.2L113.4 206.4Q114.1 208 112.9 209.2Q105.4 206.6 101 200.4Q98.9 197.7 96.6 190.1Z','#b5a9ca')+
 p('M104.2 201.3Q108.8 205.4 113.7 206.8L114 208.3L111.8 208.4Q107 205.9 104.2 201.3Z','#9290ab')+
 // The slit opens over the forward thigh. The two returns roll in opposite
 // directions, with the gauze behind the near panel and the longer satin turn.
 p('M62 138.2Q65.3 141 66.6 147.7C69.7 156.6 73.1 168.2 73.1 178.4C72.8 190.1 72.6 201.1 78.9 208.5L79.5 213C73.4 210.2 69 202.3 68.1 194.2Q67.3 187.7 68.6 179.6Q69.2 171 66.3 156.8Q64.8 149.2 61 142.8Z',fabric.well)+
 p('M64 141Q67 144.7 68.5 154.1Q72.9 167.2 73.8 178.9Q72.8 190.3 74.5 199.6Q76 205 79.2 209.2L76.6 208.6Q72.9 204.3 71.9 195.6Q70.7 189.7 71.6 180.8Q72.5 169.8 69 158.4Q67 147.5 64 141Z',fabric.turn)+
 p('M63.7 142.8Q65.9 146.3 67.2 153.4L68.5 159.1L67 157.7Q66.5 150.1 63.7 142.8ZM67.9 161.3Q69.2 164.7 69.8 169.9L70.5 173.7Q70.8 178.3 69.8 182.6Q70 176.7 69 172.1Z','#746987')+
 // Tension from the supporting knee draws this small fold toward the slit.
 p('M74.2 151.8Q74.7 157 73.1 160.3Q71.7 163.3 69.7 165.4L68.9 165Q71.1 162.4 71.8 159Q73 154.6 74.2 151.8Z','#b3a4c7')+
 p('M73.5 156.7Q72.4 161.1 70.2 163.7L69.8 164.6Q72.1 163.8 73.1 161.1L74 158.5Z','#ded4e9')+
 p('M66.7 146.5Q69.5 155.3 70.6 165.3L69.1 162.8Q68.8 156.1 66.7 146.5ZM71 170.8Q73.1 176.6 72.3 182.9L71.3 185.7Q72 177.7 71 170.8ZM71.3 191.6Q71.9 198.1 74.4 202.9L73.1 202.1Q70.6 196.8 71.3 191.6Z','#e9e0ef')+
 // The rolled slit casts a short cool shadow just beyond the rear shoe toe.
 p('M70.6 199.2Q71.5 201.7 73.1 203.7L74.7 206.1L76.4 208.2L74.8 208.1Q72.8 206.6 72.2 204.4Q71.1 202.2 70.6 199.2Z','#766e8b')+
 p('M72.9 202.9Q74.1 205.3 75.9 206.5L77.1 208.6L75.5 208Q73.6 206.1 72.9 202.9Z','#a3a0bb')+
 p('M61.1 136.6Q62.8 138.8 62.8 143.2C61.2 148.1 58.9 152.8 57.5 157.8C54.3 170.1 54.3 174.6 52.5 184.4L48.1 205.2L45.2 209.2C46.9 198.6 50 190.1 50.5 181.7Q51.9 164.3 56.2 151.9Q59.8 144 61.1 136.6Z',fabric.turn)+
 p('M61.9 140Q62.7 142.7 61.5 146.9Q58.8 151.9 57.8 157.5L54.8 169.6L54.5 167.1Q55.9 157.2 59.1 150.1Q61.5 145.8 61.9 140ZM52.9 180.9Q51.7 190.8 48.9 199.6L48.9 196.1Q50.8 188.1 52.9 180.9Z',fabric.well)+
 p('M58.3 147.9Q56.1 153.7 54.5 159.5L53.7 162.1Q53.7 157.5 57 150.4Z',fabric.light)+
 p('M60.9 133.1L63.2 135.6L65.1 140.9L63.4 140.1L60.9 136Z',fabric.well)+
 // One satin face broadens into the train. The other fold crests retain
 // reflected half-tones, with a small break where the supporting knee turns.
 p('M78 147Q80.6 153.1 81.5 160.5C83.2 175.4 86.3 188.1 92.1 195.9Q95.7 200.8 100.6 202.9L101.6 204.5Q96.8 203.9 91.8 199.6C85.9 194.5 82.2 181.4 81.4 171.8Q80.7 157.1 78 147Z','#fff9fd')+
 p('M69.3 146.8Q70.5 149.6 71.4 154.2L70.5 153.2ZM71.6 161.9L71.3 163.4L69.8 165.8L69.4 165.5Z','#eee6f2')+
 p('M75.8 182.5Q77.1 189.3 79.4 193.8L77.4 192.7Q75.9 188.8 75.8 182.5ZM80.5 197.1Q83.5 201.8 87.6 204.1L89.4 205.7Q85.5 205.6 82.9 202Z','#e5d9ed')+
 p('M84.1 161Q85.6 164.7 86.6 168.3L85.5 167.1ZM88.5 176.2Q91.3 182.2 94.9 186.3L92.5 185.8Q89.9 182.5 88.5 176.2Z','#eee6f3')+
 p('M96.5 192.6Q99 197.1 101.3 198.9L105.1 201.4L103.3 202.7Q99.4 200.3 96.5 192.6Z','#e8dff1')+
 p('M56.4 153.4Q55.8 156.4 54.8 159.1L54.9 156.7ZM54.1 162.2L54.3 164.3L53.3 167L53.6 164.8Z','#faf6fc')+
 // Turned hem pockets are visible past the short facing on each crest.
 p('M39 208.9L44.4 210L48.5 207.4L48.3 211.8L43.1 213.2Z',fabric.well)+
 p('M76 206.9L83.6 210.9L87.8 209.5L92.1 212.7L86 214L82.2 212.6L78.4 213.6Z',fabric.well)+
 p('M90.2 208.7Q96.3 212.4 100.7 209.8L105.4 212.7L101.5 215L96.7 213L93.8 214.3Z',fabric.well)+
 p('M103.9 207.6Q109.9 211.3 114.1 208.9L116 210.9L111.5 213.8L106.6 213.6Z',fabric.turn)+
 // The turned outer hem shows a thicker contact face on top of the floor shadow.
 p('M101.5 207.7Q104.4 208 107.1 209.4Q110 210.7 114.1 209.1L114.8 210.4Q112.2 212 108.9 211.8Q105.4 211.7 103.3 210Z','#b0a0c4')+
 p('M104.5 208.8Q106.9 209.2 109 210.2L111 210.5L110.1 211.3Q107.9 211.3 105.7 210Z','#d2c4df')+
 // At the floor the upright fold turns across its own underside. A few
 // alternating native pixels join the cool return to the lifted turned edge.
 p('M82.8 197.9Q85.4 202.2 90.8 205.1L93.1 206.7L91.2 207.3Q85.4 204.9 82.8 197.9Z','#c4b4d2')+
 p('M85 201h1v1h-1ZM87 203h1v1h-1ZM89 204h2v1h-2ZM92 206h1v1h-1ZM105 209h1v1h-1ZM107 210h1v1h-1ZM109 211h1v1h-1Z','#a89abb')+
 p('M86 201h1v1h-1ZM88 203h1v1h-1ZM91 205h1v1h-1ZM106 209h1v1h-1ZM108 210h1v1h-1ZM110 211h1v1h-1Z','#d0c4df')+
 p('M81.3 209Q83.9 210.2 86.2 209.1L85.1 210.5L82.7 210.4ZM94.9 209.9L97.1 210.2L99.5 209.4L99.3 210.7L97.3 211.1Z','#ede6f2')+
 l('M108.1 208.9Q110.3 209.8 112.4 208.9','#eae3f1',.8)+
 '</g>');
const drapedSide=g('waterfall-train',
 p('M55.6 119.8Q52.7 141.3 44.4 161.8C41.6 171 38.1 183.8 34.8 195.5Q33.4 200.4 36.5 201.8L40.8 200Q38.6 204.5 37.5 207.7Q36.4 211 40.1 211.6L46.8 211Q43.6 209.2 44.2 205.4Q47.6 199.4 45.5 197.6L42.9 196.7Q49.2 184.9 48.6 180.9Q48.5 178.9 45.8 178.9Q53.6 159.2 51.9 154.6L49.8 153.7Q57.4 134.4 58.9 122.5Z',fabric.half,fabric.ink,.72)+
 p('M56.4 126Q54 142.9 48 156.5L50.1 157.8Q49.5 165.1 44.1 178.2L47.2 181.5Q45.8 190 41.9 196.7L44.2 199.4Q44.9 202 41.8 207.3L43.1 210.2L39.2 210.5Q37.8 209.8 39.2 206.9L42.3 200.4L40.2 198.4L36.7 200Q40 185 43.5 173Q50.4 151.5 56.4 126Z',fabric.turn)+
 p('M49.4 156.6L51.3 157.5Q51 164.9 45.8 176.2L44.7 177.6Q48.2 166.7 49.4 156.6ZM45.7 181.2L47.7 182.2Q46.4 190.3 41.8 196.1L40.7 196.9Z',fabric.well)+
 // The separate side panel flips inward where it approaches the floor.
 p('M42 196.1Q43.9 197.6 44.4 200.6Q44.2 202.7 43 204.7L41.5 206.5Q42.2 204.2 42.9 201.7Q43.1 198.8 42 196.1Z','#a393b3')+
 p('M42 198h1v1h-1ZM43 199h1v2h-1ZM42 203h1v1h-1ZM41 205h1v1h-1Z','#8e82a4')+
 p('M41 198h1v1h-1ZM42 199h1v2h-1ZM43 202h1v1h-1ZM42 204h1v1h-1Z','#d2c5de')+
 l('M54.9 135Q53.1 143.6 49.7 151.9M45.6 163.1Q44.6 168.6 41.9 175.9M39.2 185.2L36.9 194.6',fabric.light,.85));
const hipJewellery=g('hip-knot-and-silver-chain',
 // A displaced contact shadow follows the chain on the satin. Light hits
 // individual links and the raised knot; the dips carry the pendant hooks.
 '<g clip-path="url(#gpt-satin-skirt)">'+
 l('M59.4 130.2Q69.2 140.9 81.6 134.3M69.4 137.4L69.8 143.7M79.8 135.2L81.8 146.3','#c2bed4',1.2)+
 p('M77.2 130.5Q77.2 127.9 81.7 127.8Q85.2 129.5 84 134.3Q82.2 136.6 78 134.6Z','#b7aec7')+
 '</g>'+
 l('M58.2 129.1Q68.9 139.7 80.7 132.9','#797890',1.05)+
 l('M61 131.4L62.7 132.5M66.7 134.6L68.2 135M72 135.3L73.7 135.1M77.2 134.2L78.8 133.5','#f8f5fa',.75)+
 l('M68.4 135.3L68.9 140.1M78.4 134.1L79.6 140.1L80.9 146.4','#77768f',.9)+
 p('M68.8 139.2L70.1 141L69.9 144L68.1 143.8L67.8 141.2Z','#f5edf9','#79758e',.6)+
 p('M79.5 138.2L81.1 140.4L80.2 142.8L78.4 140.8Z','#e5d9ed','#79758e',.6)+
 p('M80.8 145.6L82.2 148.4L82 151.8L80.1 151.9L79.9 148.9Z','#f4ecf8','#79758e',.6)+
 p('M68 135h1v1h-1ZM78 134h1v1h-1ZM80 140h1v1h-1ZM81 149h1v2h-1Z','#fffdf9')+
 rosette(58,128.6,2.3)+
 p('M78.7 125.7Q80.1 124.8 81.5 126.2Q83.6 125.7 84.4 127.9Q85.4 129.1 84.3 130.6Q84.5 132.8 82.4 133.4Q81.2 134.9 79.4 133.7Q76.7 134 76.1 131.8Q74.7 130.1 76.3 128.5Q76.3 126.4 78.7 125.7Z','#cfcae0','#767088',.68)+
 p('M78.1 127.4Q79.4 125.7 81.2 126.9Q82.3 128 81.9 129.6L80.4 130.1L80.8 128.1Q79.7 127.3 78.6 128.7L77.5 130Z','#fffdf9')+
 p('M82.3 127.6Q84.1 128.4 83.6 130.1Q83.3 132 81.1 132.6L80 131.8L81.5 131.2Q83.1 130.3 82.3 129.3Z','#fffdf9')+
 p('M76.8 130.5Q77.2 132.8 79.1 133Q80.2 132.3 80.1 131L79.2 130.1L78.8 131.3Q77.7 131.6 76.8 130.5Z','#fffdf9')+
 l('M77.7 129.5Q78.6 128.5 79.8 128.7M82.1 128.7Q82.2 130 80.9 131M79.2 132Q78.3 132.4 77.1 131.3','#766986',.95)+
 p('M79 130h1v1h-1ZM81 129h1v1h-1Z','#81738f'));
const bottom=dress+drapedSide+hipJewellery+
 rosette(98.8,204,3.6)+rosette(85.6,191.6,2.2)+
 g('hem-embroidery',
 l('M87.6 205.9Q90.1 205.4 92.1 206.1M101.6 207.2Q104.1 208.5 106.5 208.5M109.6 208.6L112 208',fabric.turn,.78)+
 p('M88 204h1v1h-1ZM92 206h1v1h-1ZM105 207h1v1h-1ZM108 208h1v1h-1Z',fabric.well)+
 l('M43.5 190.7L46.5 188.3L48.2 191.8L45.8 194.4Z',c.silver,.55));

const corsetOutline='M65.8 90.1Q69.5 92.8 74.1 89.9L76.7 94.1L81.1 99.1C82 103.9 79.9 108.2 77.4 111.5C75.2 115.8 75.5 120.2 78.1 124.6Q74.8 127.9 69.2 129.1Q63.3 128.3 59.7 124.5C61.9 120.1 62.1 115.3 60.8 111.7C59.2 108 58.1 104.5 58.6 101.3L62 95.6Z';
const bodice=g('white-satin-bodice',
 '<defs><clipPath id="gpt-r9-corset-clip"><path d="'+corsetOutline+'"/></clipPath></defs>'+
 p(corsetOutline,fabric.half,fabric.ink,.72)+
 '<g clip-path="url(#gpt-r9-corset-clip)">'+
 // The broad upper satin face ends at the curved compression fold.
 p('M63 96.3Q66.3 97.9 70.3 96.7L74.8 95.2Q78.1 97.3 78.9 101.5Q79.2 105.1 76.3 107.8Q71 111.2 65.3 109.2Q62.2 108 60.6 105.9L59.1 102.3Z',fabric.face)+
 p('M64.8 102Q67 100.4 70.1 100.7Q69.2 102.4 67 103.2L65.4 103.5Z','#f5eef8')+
 p('M71.4 101.8Q73.6 101.4 75.7 100.4Q75.7 102.1 74.1 103.5Q72.7 104.7 70.2 105.1Z','#fdf9fd')+
 p('M59.2 104.2Q62.2 107.2 66.2 108.9Q70.2 110 74.7 107.6L77.4 106.1Q75.5 108.9 72.8 109.8Q68.4 112.2 64.7 111.5L61.1 110.7Z','#d9cfe4')+
 p('M61.1 108.8Q63.6 110.6 66.5 111.3L68.6 111.8Q66 112.7 63.4 111.8ZM72.2 109.6Q74.4 108.6 75.9 107.4Q74.9 109.9 72.1 110.7Z',fabric.turn)+
 // The side turn continues towards the hip, where the hem goes into shadow.
 p('M78.1 98.3Q81.8 101.1 79.5 106.4Q77.8 110.5 75.9 113.6Q74.3 119.3 77.8 124.9L74.5 127.5Q72 123.1 71.7 119.1Q71.4 115.4 73.1 112.4Q78 107.4 78.8 103.3Z',fabric.turn)+
 p('M77.5 110.8Q74.3 117 76.5 123.1L77.8 124.9L76.2 125.9Q73.6 121.9 73.9 117.4Q74.2 114.3 76.1 112.3Z',fabric.well)+
 p('M64.7 113.7Q68.9 115.4 72.6 113.5Q70.4 116 70.6 119.4Q71.1 122.2 70.2 123.7Q66.5 125 63.2 122.8Q64.5 119.6 64.7 113.7Z',fabric.face)+
 p('M60.5 123.1Q62.3 125.1 66.8 126.5Q71.3 127.3 76.7 123.8L78 124.8Q74.7 128.2 69.3 129.1Q63.3 128.6 59.7 124.7Z',fabric.turn)+
 p('M65.8 90.1L69.8 93.5L74.1 89.9L74.8 94.1L70 97.5L65.1 94.6Z',fabric.half,fabric.ink,.55)+
 p('M66.5 91.5L69.8 94L72.8 91.6L72.4 93.8L69.8 95.5L67 93.8Z',fabric.light)+
 // The thumb/forefinger pinch has one local compression fold, not a paper rim.
 p('M64.8 101L66.7 101.8L66 104.5L64.4 105L64.6 103.2Z','#9485ae')+
 p('M66.3 103.7L68.2 105L67.4 106.3L65.6 105Z','#d7dcf0')+
 l('M69.2 98.8L69.5 100L71.2 101.4M70.1 103.5L71.1 105.1L70 106.8M70.3 108.6L70 109.8','#a89bb9',.75)+
 p('M70.2 111L71.5 113.2L70 115.2L68.6 113.2Z','#d6cbe3',fabric.ink,.5)+
 p('M71 101h1v1h-1ZM71 104h1v1h-1ZM70 112h1v1h-1Z','#fffaff')+
 p('M70 102h1v1h-1ZM70 105h1v1h-1ZM70 113h1v1h-1Z','#c1b4d3')+
 '</g>');
const cuffs=g('cuffs-with-turned-inner-lips',
 '<g transform="translate(-1.4 -1.7)">'+
 p('M57.8 105.1L60.4 102.1Q62.3 101.1 64 103.3L65.1 104.6L62.7 107.8Q60.4 108 57.8 105.1Z',c.mid,c.ink,.55)+
 p('M60.4 102.2Q62.5 101.6 64.3 103.8L64.8 104.7L64.2 105.1Q62.8 103.6 60.7 103.2L59.9 103.1Z','#8c82a4')+
 p('M59 104.4Q59.6 103.6 60.3 103.3Q61.8 103.7 62.9 105Q62.6 105.9 61.8 106.4Q60.1 106 59 104.4Z','#cdd2e1')+
 p('M59.9 104.1Q60.7 103.8 61.6 104.5L62.1 105.1Q61 104.9 60.2 104.6Z','#ecebf4')+
 p('M58.3 105.3Q60.2 107.6 62.6 107L62.7 107.8Q60.5 108.4 58 106.1Z','#a097ba')+
 l('M61.3 103.7L62.4 104.9M58.5 105.6L60.1 106.7',c.silver,.5)+'</g>'+
 // The wrist slopes out from the oval opening, with a turned silver lip under it.
 p('M102.8 108.6Q103.9 107.1 105.8 106.4Q107 106.3 107.9 107.8Q108.5 109.5 107.4 110.3L105.2 112Q103.8 112.7 102.9 111.2Q102.1 110.2 102.8 108.6Z',fabric.turn,fabric.ink,.6)+
 p('M105.5 106.8Q106.8 106.5 107.4 107.6Q107.9 108.4 108.2 109.1L107.6 110.3L106.7 109.6Q106.7 108.1 105.5 106.8Z','#655a7d')+
 p('M104.9 107.3Q105.9 107.4 106.8 108.5L107.1 109.5L106.5 110L105.9 108.9L105.2 109.1Z','#8b7ba4')+
 p('M103.2 108.9Q104.1 107.9 105.2 107.7Q106 108.3 106.1 109Q104.9 110.3 103.7 110.6Z',fabric.half)+
 l('M103.3 109.7Q103.8 109.2 104.4 109','#e6deee',.78)+
 p('M103.4 111.1Q105.2 111 106.2 110.1L107 109.9Q106.4 111 105.3 111.8L104.4 112.1Z',fabric.well)+
 p('M104.2 110.6Q105.4 110.4 106.2 109.8L106.9 110Q106.3 111.1 105.5 111.4L104.7 111.8Z','#756987')+
 // A diagonal of two pigments at the roll separates the aperture from the lip.
 p('M106 107h1v2h-1ZM107 108h1v2h-1ZM106 110h1v1h-1Z','#625777')+
 p('M105 107h1v1h-1ZM105 108h1v2h-1ZM105 110h1v1h-1Z','#9585a8')+
 l('M57.3 104.7L56.7 112.3M105.4 112.1L106.8 119',c.metal,.55)+
 p('M56 111.6l1 2.1-.7 3.4h-1.2ZM106 118.7l1-1 1 1.4-.1 3.6h-1.6Z',c.light,c.ink,.45));
const sleeveDrapes=g('sleeve-drapes',
 p('M55.2 105.2Q48.6 123.7 46 140.5L51.3 137.7Q48.2 146.2 49.5 150.1L55.2 146.2Q51.8 137.6 56.8 120.6Q58.6 113.9 60.2 106.6Z',fabric.half,fabric.ink,.72)+
 // One cool return follows the weight of the drape away from the two
 // highlights where the sleeve and the near-chest lock glance past each other.
 p('M55.8 106.7L58 107.8Q55.8 114.8 54 121.1Q52.1 128 51.9 134L53 137.1Q51 143 51.9 146.6L54.1 145.5Q52.8 140.5 54.1 134.9Q54.1 130 56.7 121.2Q58.4 114.1 59.6 108L58.4 106.4Z','#8a839f')+
 p('M53.7 113.6Q52.5 117.1 51.2 119.9L50.1 123.8L51.2 123Q52.8 118.6 53.7 113.6Z','#bcc0d3')+
 p('M50.8 126.3Q51.2 129.2 50.4 132.7L49.2 134.3Q49.7 130 50.8 126.3Z','#f5eef8')+
 p('M50.1 145.8L52.4 145L54.8 145.7L51 148.9L49.6 149.3Z',fabric.turn)+
 p('M85.1 104.6L89.6 107.1Q88.5 116.7 92.5 125.8Q96 133.3 101 136.5L97.2 137.2Q101.6 143 103.8 149.4Q100.7 149.1 98.3 151Q95.4 145.9 94.7 142.5Q93.2 138.4 91.4 134.6Q86.6 126.2 85.3 117.1Z',fabric.half,fabric.ink,.8)+
 p('M85.5 107.7L87.9 109.1Q87.8 120.9 92.7 130.3L95.1 135.3L92.8 134.3Q97.5 141.3 99.5 148.1L98.1 149.6Q95.3 145.6 94.6 141.3Q91.5 135.9 88.9 129.5Q86.2 123.9 85.5 115.9Z',fabric.well)+
 p('M88.8 113.7Q90 122.9 94.1 129.4L96.2 133.8L94.4 132.7Q89.3 127 88.8 113.7Z','#d6cce4')+
 p('M92.3 128.1Q95.1 132.9 99.3 135.9L97.3 136.1Q94.4 133.7 92.3 130.8Z','#dedeea')+
 p('M96.7 134.6L100.1 136.5L97.2 137.2L94.2 135.7Z','#9391ab')+
 p('M97.4 145.8Q99.7 145.7 102.8 148.7L100.6 148.7L98.4 150L97.4 148.5Z','#9391ab')+
 l('M49 137.4L50.6 136.3M51.6 146.3L53.2 145.7',fabric.light,.8)+
 l('M96 134.9L98.4 136M98.3 147.3Q100 147.2 101.6 148.5','#efeff6',.82));
// Only the skin visible above the dress belongs to the dressed torso layer;
// the full waist/hip remains in the retained mannequin, under the skirt.
const dressedNeck=g('dressed-neck',
 p(`${neckToShoulder}L81.4 101.4L76.4 98.5L69.4 99.1L62.1 99.8L57.1 102${shoulderToNeck}`,s.mid,s.ink,.65)+
 p('M66.3 85.4Q70 87.3 73.3 85.6L73.1 88.7Q69.6 90.1 66.1 88.5Z',s.shade)+
 p('M67.1 89.3L67 93.4Q65.5 95.5 61.7 96.3L63.3 98.3L76 97.3L73.1 94.6L71.4 90.3Z',s.light));
// The open shoulder leads into a band at the upper arm. Its cascading front
// panel passes in front of the hair and curls down from the elbow opening.
const nearArmSleeve=g('near-arm-sleeve-and-facing',
 p('M82.6 102.8Q83.8 101.1 86.6 101.3Q88.9 102.6 90.3 106.5Q90.7 109.1 92.7 111.7Q91.3 112.9 89.6 112.9Q89.3 118.1 90.8 123Q92 127.9 94.6 131.2L92.5 133.4Q89.2 130.9 87.6 126.5Q85.4 122.8 85.2 117.1Q83.9 111.6 84.6 106.9Z','#e5dff1',fabric.ink,.72)+
 p('M83.4 103.4Q84.8 101.7 86.7 102L88.3 104.1Q86.2 103.4 84.5 105.3Z',fabric.well)+
 p('M84 103.4Q85.3 102.4 86.7 102.7L87.1 103.5Q85.5 103.4 84.7 104.5Z',fabric.light)+
 p('M84.7 105.8L86.3 106.3Q86 111 86.4 115.8Q87 122.4 89.8 128.2L90.9 131.8Q87.2 128.9 86.1 124.1Q84.3 117.8 84.7 105.8Z',fabric.turn)+
 p('M89.6 108Q91.5 109.4 92.5 111.7Q91.5 113 89.7 113L88.7 115.7Q88.4 111.4 89.6 108Z','#807594')+
 p('M89.9 109.1Q91.3 109.9 91.8 111.4Q91 112.1 90 112.1L89.2 113.8Q89.1 111.2 89.9 109.1Z','#665a7d')+
 p('M90.8 111.4Q89.9 114.1 89.7 117.9Q90.1 122.1 91.3 125.1L90.4 124.6Q88.9 121.8 88.6 118Q88.3 114.5 89.1 112.1Z','#ad9cbf')+
 p('M89.9 111.8Q89.1 115.3 89.8 118.3L89.6 120.4Q88.4 116.6 89 112.8Z','#8e7fa7')+
 p('M87.2 105.3Q88.4 108.3 87.8 112.2L87.3 114.4Q86.7 113.9 86.8 112.1Q86.6 109.6 87.2 105.3Z','#fbf7ff')+
 p('M86.8 116.2Q87.8 119.6 88.3 121L89.3 124.6L88.2 123.5Q87 120.3 86.8 116.2Z','#e9e0f1')+
 p('M89.2 121.5Q90.8 127.6 93.5 130.8L92.8 132Q89.9 128.9 88.6 123.2Z','#f8f3fa')+
 // The lower facing rotates into the sleeve's shadow, before the hair behind it.
 p('M89.8 119Q90.5 123 91.7 125.7L94 129.6L93.8 131.1Q92.2 129.8 91.1 127.5Q89.2 124.6 89.8 119Z','#9989b1')+
 p('M90.3 122.6Q91.3 126.1 93.2 128.7L94 130.1L93.6 131.2Q91.5 128.9 90.6 126.3Z','#7b6d96')+
 p('M90 122h1v1h-1ZM91 125h1v1h-1ZM92 127h1v1h-1Z','#b9a9cb')+
 p('M90 110h1v2h-1ZM89 112h1v1h-1ZM89 114h1v1h-1Z','#706184')+
 p('M89 110h1v1h-1ZM89 113h1v1h-1ZM88 114h1v1h-1Z','#9d8db2')+
 l('M89.9 109.8L91 110.7','#bcb0cf',.7));
const liftedCollar=g('r15-fabric-pinched-under-finger',
 // The raised seam casts a small shadow on the pinched cloth under the fingers.
 p('M64.1 98L65.2 97.5Q66.9 98 68.1 98.7L67.5 100.2Q67.7 101.3 67.1 102.2L66.4 102.7Q66.4 101.4 65.9 100.8L65.1 100.2Z','#887e9c')+
 p('M63.8 96.4Q63 98.5 64.1 100.1L65.1 101.4Q66.3 101.1 67.1 100L65.8 99.1L66.1 96.8Z','#f1f1fa',c.metal,.5)+
 p('M64 99.6L65.2 100.5L66.6 100L65.8 101.5L64.9 101.8L64 100.8Z','#b5badd')+
 p('M65 101.3Q66.5 101.6 67.2 100.7L66.9 102.4L65.9 103.3L64.7 102.8Z','#8e81a7')+
 p('M66.5 103.2Q68 104.2 69.2 106.5L68.4 107.1L67.3 105.1L66 104.1Z','#b6bde0')+
 l('M66.1 103.8L67 104.5','#ece5f4',.58));
const topBody=dressedNeck+upperArms+shoulderJoins+sleeveDrapes+bodice+liftedCollar;
const topArms=leftForearm+rightForearm+nearArmSleeve+cuffs+hands;

const hairBack=g('flowing-hair-back',
 p('M53.1 58Q48.1 65 47.8 76.7C46.9 87.8 42.7 96.5 42.1 105Q41.3 113.7 44.1 119.8Q46.6 126.2 40.7 134.8Q35.2 142.7 38.8 150.2Q41.8 155.2 37 163.1Q44.6 159.7 46.1 151.6Q47.2 158.5 43.8 164.9Q54.2 159.6 54 149.4Q51.6 139.2 56.9 127.6Q61.7 116.4 58.6 102.9L62.5 80Z',c.mid,c.ink,.7)+
 p('M81.5 56Q89.7 58.8 91.8 68.9Q92.6 78.3 97.4 85.5Q101.8 91.7 100.8 99.6Q99.7 108.6 105.7 114.5Q111.9 120.3 108 129.1Q104 137.3 110.8 143.1Q116 148.4 111 154.7Q114.8 154.8 118 152.5Q115.6 161.1 106.6 159.4Q108.4 166.1 102.6 170.4Q104.8 163.3 99.9 157.4Q94.9 151.3 96.7 143.7Q99.4 134.4 94 126.1Q87.4 117 89.5 108.1Q91 99.3 86.7 91.2L79.5 77Z',c.mid,c.ink,.7)+
 p('M51.3 67Q50 83.3 46.6 95.9Q42.8 109 47.5 120.6Q49.1 129.1 43.5 137.2Q40.2 142.8 42.6 149.5L41.1 157.9Q47.1 151.4 44.5 145.6Q43 140.7 48.7 132.1Q53.5 122.9 49.4 114.6Q46.6 107.4 51.9 94.5L56 75Z',c.light)+
 p('M88.1 67.4Q88.7 80.6 94.9 91.1Q98.7 97.8 96.9 103.9Q96.1 112.8 103.4 119.5Q107.3 124.2 102.1 132.3Q98.6 140.7 104.6 146.8Q109.3 151.1 106.1 156L108.9 156.9Q112.9 151.8 107.5 145.2Q103.1 139.5 107.1 132.7Q112.4 123.1 105.9 117.4Q99.3 110.8 100.3 103.6Q101.5 94.5 96.2 87.2L90.7 68.6Z',c.light)+
 p('M55.3 80.9Q51.7 94.5 53.6 107.8Q56.5 119.4 52.4 128.8Q48.8 139.1 50.9 146.4Q52.7 154.1 47.8 159.2Q55.8 155.4 53.3 147.1Q51.3 139.5 57.6 126.4Q61.8 115.1 58.1 102L59.7 81Z',c.shade)+
 p('M88.8 85.5Q93.1 96.3 91.4 108.7Q90.1 118.3 96.4 126.8Q101.1 134.5 99.5 142.1Q96.9 151 102.9 158.1L105.1 163.1Q104.1 156.7 101.6 152.3Q99 147.4 102.4 139.8Q104.3 133 99.6 125Q93 115.3 94.6 107.2Q96.4 97.4 91.3 86.8Z',c.shade)+
 l('M49.8 78.3Q48.9 90.5 45.6 101.4Q43.4 110 46.3 116.7M47.4 121Q48 129.2 41.6 138.6Q39 143.3 41 148.3M89.5 74Q90.6 83.7 96.1 92.8Q98 97.8 97.2 102.2M99.6 111.7Q101.4 116.8 105.5 120.1Q108 125.2 104.3 131.1M101.7 140.4Q102.5 145.5 106.1 148.7',c.white,.8)+
 l('M54.1 91.8Q50.6 101.9 53.1 112.4M54.8 122.4Q50 134.2 50 141M94 99.2Q93.1 109.2 96.5 117.2M99.2 130.2Q102.7 136.4 99.8 144.8',c.silver,.7));
const hairFront=g('crown-and-bangs',
 p('M50.2 68.2C48.4 58.9 51.5 50.5 58.7 47.1Q65.2 43.6 71.4 46.8Q78.5 43.7 84.4 49Q91.7 54.2 90 65.5L88.8 75.5Q85.8 75.6 83.6 70.6L80.7 60.6Q80.4 67.8 84.3 72Q77.6 70.3 72.9 63.6L70 56Q69.6 64 65 68.9L61.6 71.8L63.9 64.6Q58.9 70 54.5 72.1L54.4 66.5Q53.6 71.8 50.8 75.5Z',c.mid,c.ink,.65)+
 p('M54.1 56.4Q58 48.6 67.9 48.4Q63.2 51.8 62.7 59.5L58.1 65.2L59.5 59Q55.8 65.2 53 68.4Z',c.light)+
 p('M70.9 48.7Q72.9 53.9 73 57.7Q74.3 63.4 79.7 67.8Q74.5 65.5 71.3 59.2L69.7 53Z',c.white)+
 p('M76.2 48.6Q83.4 48.7 86.6 55.4Q88.9 60.1 87.6 68.7L84.9 64Q85.5 57.2 82.8 54.8Z',c.light)+
 p('M64.7 51.5Q63.8 60.8 59.3 66.8L55.9 69.4Q60.3 61.4 60.4 57.4Z',c.silver)+
 p('M74.1 48.2Q79.1 50.1 80.6 56Q81.2 61.2 84.1 66.3L82.3 65.5Q79.6 62.9 78.2 56.5Z',c.shade)+
 l('M56.4 52.9Q60.3 49.5 65.9 49.3M65.8 52.3Q65.3 59.9 62.7 63.7M72 50.1Q72.8 57.4 76.9 62.4M82.1 51.3Q87.9 56 86.8 62.7',c.white,.85)+
 l('M69.7 48.5Q69.2 55.5 71.5 60.7M51.1 63Q51.2 57.5 53.6 54',c.silver,.55))+
 g('face-framing-locks',
 p('M53.5 68.1Q50.6 77.3 53.6 85.7Q56.3 91.5 51.5 98.2Q48.7 103.1 51.8 108.1Q47.3 107.1 47.8 101.9Q48.1 97.5 51.3 91.8Q53.4 87 50.4 80.9Q48.8 74.5 51.2 69.7Z',c.mid,c.ink,.55)+
 p('M84.4 67.3Q84.6 77.6 88.4 83Q94.3 89.9 89.7 96.1Q87.6 100.1 90.8 103.3Q92.6 105 94.4 104.7Q91.9 108.9 88.1 104.7Q84.4 100.1 87.6 95Q91.3 89.4 86 84.6Q81.2 79.2 81.3 71.4Z',c.light,c.ink,.55)+
 l('M52.1 73Q50.8 79.6 53 84.1M52.4 91.2Q53.1 95.1 50.4 99.3M83.9 73.5Q84.3 79.3 88.5 83.9Q92.4 89 89.6 93.9M87.9 99Q87.8 102 90.7 103.9',c.white,.8)+
 l('M49.6 101.4Q49.1 104.5 51 106M85.3 84.1Q89.8 88.4 87.8 92.2',c.shade,.65));
// The two outer ridges flare below the bend. A tucked inner root meets the
// silver temple lock. The standard portrait lifts the farther tip slightly.
const hornProfile='M49 35.8C52.5 36.9 54.8 39.4 55 42.2Q55.2 44.6 54.3 46.5Q54.1 48.4 56.2 49.7L58.3 51.4Q56.8 52.2 56.1 54Q55.5 56 55.8 58.2L52.9 57.2L50.1 55.4L49.5 53.5L47.9 51.5L48.6 49.1Q49.2 47.6 51 45.6Q53.8 41.8 51.2 38.4Z';
const hornBody=p(hornProfile,'#e4dae9','#736483',.8)+
 p('M54 45.8Q54 48.2 55.9 50L57.7 51.5Q56.1 52.8 55.5 55.2L55.4 57.5L53.2 56.5Q52.6 54.9 53.6 52.8Q54.8 50.6 53.3 48.3Z','#a692b3')+
 p('M55.9 52.3Q55.5 54 55.4 56L55.6 57.6L53.1 56.4Q53 54.9 53.9 54Z','#887597')+
 p('M52.2 39.6Q54 41.7 53.4 44.2Q53 45.8 51.8 47.6Q50.6 49.7 51.3 51.3L52.5 53L51.6 53.5Q49.5 51.8 50.1 49.8Q50.5 48.2 51.8 46.2Q53.2 43 52.2 39.6Z','#fffaff')+
 l('M52.7 42.1Q53.8 42 54.6 42.6M51.6 46.5Q53 46.4 54.2 47.4M49 50.1Q51 49.5 52.9 51.2M50.3 54.1Q51.8 53.8 53.5 55','#a393b2',.62);
const horns=g('dragon-horns',hornBody+`<g transform="translate(140 -1) scale(-1 1)">${hornBody}</g>`);
const headwear=horns+rosette(85.1,63.8,3.7)+
 g('ear-chain',l('M85.6 68L85.4 73.5L86.3 78',c.metal,.7)+p('M84.5 70.8l1-1.3 1 1.4-1.1 1.4ZM85.6 75.6l1.1-1.2 1.1 1.4-1.2 1.3ZM85.5 78.3l1.2-.5 1.1 5.6-2.2.2Z',c.light,c.ink,.45))+
 g('ahoge',p('M69.2 46.9Q65 40.8 69.1 37.4Q73 34.6 75.3 38Q71.8 36.7 70.7 39Q68.8 42 71.4 46.7Z',c.light,c.ink,.65));

const wingTail=g('dragon-wings-tail',
 p('M55.1 98Q46.8 94.6 42.2 88.1Q39.6 100.6 30.6 110.3Q20.7 119.8 17.4 137Q24.5 127.2 31.5 127.8Q36.2 128.7 36.9 135.8Q41.3 124.9 48.9 126.6Q48.8 115 55.1 98Z',c.mid,c.ink,.7)+
 p('M81.6 97.6Q91.1 96.5 96.7 90.1Q99.1 102.8 108.8 112.9Q120 125.7 123.7 142.8Q117.5 134.8 110.8 132.8Q104 130.6 102.4 138.1Q99.9 128.3 91.2 129.8Q91.9 112.2 81.6 97.6Z',c.mid,c.ink,.7)+
 p('M43.3 94.9Q41 107.8 26.7 122Q25 124.1 22.5 129.8Q29 122.8 35 125L40 116L48.2 102Z',c.light)+
 p('M96.1 97.4Q100.4 111.2 112.2 121.5L120 136.9Q111.8 129.7 106 131.6L101.7 121.3L88.7 103.2Z',c.light)+
 l('M52.1 100.3Q40.2 110.9 36.8 133.2M50.3 103.1Q37 111 21.8 130.1M85.7 101.8Q100.3 113.4 102.4 135.3M89 103Q106.8 116.7 119.5 135.1',c.silver,.7)+
 // The same continuous tail starts behind the hip and tapers under the hem.
 // The sleeve and skirt supply the foreground occlusion at those contacts.
 p('M74.6 126.4C85 127.4 94.5 134.9 101.5 142.4Q103.8 143.8 105.6 145.5Q107.6 145.2 108.6 143.8Q108.9 146.1 107.7 148.2C117.9 158.4 121.3 170.4 117.8 184.3C113 201.2 98.9 208.2 87.4 211Q80.3 213.1 76.1 210.4Q87.4 211.5 98.1 200C108.6 188.5 110.6 175.5 105 163.2C102.4 156.3 97.5 151.3 91.7 147.1C85.2 142.4 79.8 139.4 73.9 138.2Z',c.mid,c.ink,.75)+
 p('M75.6 127.1C84.8 128.9 93.9 135.5 101.2 143.3Q110.4 153 113.6 161.2L109.6 160Q101.9 148.5 92.9 143.1Q82.4 136.8 75 136.6Z','#ad96c0')+
 p('M84.1 132.8Q96.8 138.9 107.2 151.4Q112.4 158 114.4 165.8Q116.7 185 103.2 198.1Q95.5 205.2 86 208.6Q103.2 199.3 108 183.6Q112.7 164.9 100.4 152.4Q92.8 143.5 83 139.1Z',c.light)+
 p('M116.6 169.7Q118 188.8 101.2 202.6Q91.9 209.3 81.5 210.6Q97.8 207.1 108.4 193.1Q116.4 182.5 116.6 169.7Z',c.shade)+
 l('M99.5 151.8L103.4 151.1L103.6 156.7L108 156.1L107.1 162.3L112 162L110.2 168.1L115 169L112.7 175.5L116.3 177.6L112.4 183L114.9 186L109.5 190L110.8 193.4L104.5 196.2L104.6 199.5L97.8 201.4L96.7 204.9',c.silver,.65)+
 l('M102.3 157.2L105 161.2L101.9 164.7M107.2 163.7L109.7 168.5L106.9 173M111.1 171.3L112.5 176.3L109 179.9M109.7 182L111 186.2L106.8 189.5M105.7 191L106.4 194.8L101.7 196.3M100.1 199L100 201.5L95.2 203.2',c.silver,.6));
// Revision 02: finite fold/strand planes, based on the classic satin dress's
// d7dcf0 / c1c8e8 / a6aed8 / 848baf value steps and the native split-wing
// material hierarchy. These are directional surfaces, never uniform noise.
const skirtStructure=g('separate-satin-folds',
 p('M60.3 123.8Q67.7 127.2 77.8 124.2L79.7 128.6Q69.2 131.5 58.5 128.4Z','#a6aed8',c.ink,.65)+
 p('M60.7 125.4Q68.1 128.1 77.5 126L77.8 127.2Q68.3 129.5 60.2 126.8Z','#ebecf7')+
 p('M60.6 130.1Q62.4 138.3 64.3 147.6L60.8 154Q61.4 145.6 58.9 138.4L56.3 146.6Q57.4 135.1 60.6 130.1Z','#a6aed8')+
 p('M59.8 135Q60.3 143.6 58.7 150.8L56.3 155.4L58 144.1Z','#ebecf7')+
 p('M65.1 133.8Q73.2 142 74 155.9Q76 177.5 82.5 196.8Q77 188.2 74.7 176.3L70.8 154.6Z','#c1c8e8')+
 p('M65.9 136.6L70.7 150.5L71.8 162.9L69.3 155.4Z','#ebecf7')+
 p('M73.5 137.4Q77.5 146.7 79.2 161.1Q82.5 184.1 91.5 200.1L97 207.5Q92.1 207.3 88.1 201Q80.9 188.7 77.4 169.2Z','#9da4c9')+
 p('M76.9 145L79.6 156.9L82.8 177.4L79.1 166.9Z','#d7dcf0')+
 p('M84.9 162.2Q90.6 185.8 101.3 200.6L109 207Q104.4 206.1 100.1 201.9Q90.9 191.9 84.9 162.2Z','#c1c8e8')+
 p('M88.3 181.1Q94.7 199.2 105.5 205.2L111.4 209.1L106.2 210.5Q97.2 207.2 93.6 198.7Z','#ebecf7')+
 p('M72.5 182.3Q75 199.8 77.8 208.6L82.7 212.1L77.1 211.1L74.7 207.5Z','#949cc5')+
 p('M79.7 203.7L84.4 208.8L91.4 208.7L94.7 211.4L88.2 212.3L84.2 210.6L80.6 212.2Z','#a6aed8')+
 p('M96.1 209.7L101.4 208.3L105.2 211.8L109 210.1L113.8 210.3L111.8 212.2L104.4 213L101.1 211Z','#ffffff')+
 p('M54.6 151.4Q52.2 171 48.6 185.2L46.2 198.4Q44.4 205.4 41.8 208.5L44.4 209.4Q49.6 200.2 51.8 186.9L55.4 163.7Z','#9da4c9')+
 p('M52.4 166.1L50.8 177.9L47.1 193.9L48 185Z','#ebecf7')+
 p('M48 159.8Q46.5 170.5 43.5 178.6L46.4 181.6L44.2 187.7L43.7 182.6L40.7 182Q44.9 169.1 48 159.8Z','#a6aed8')+
 p('M40.6 190.2L38.3 199L41.8 198.5L43.5 200.2L39.3 202.3L37.8 207.9L40.2 209.3L43.5 208.9L42.9 211.2L38.3 211Q35.7 209.4 37.4 205.5L39.3 201.6L36.5 201.2Z','#949cc5')+
 l('M61.9 130.7L62.4 134.9M65 132L67 137.9M77.9 131.7L80.2 141M48.6 181.4L46.9 186.2M75.1 186.3L77 195.4M86.2 200.5L89.4 205.1','#ffffff',1)+
 l('M63.5 146.9Q60.4 165.7 58.5 174.6M57.5 179.2L54.6 193.4M79.1 171.4L82.8 186.7M95.2 201.9L99.1 206.7','#848baf',.8)+
 // Silver chain is on top of the gathered waist, with separate dark links.
 l('M58.9 128.9Q67.8 136 80.5 131.9','#817598',1)+
 l('M59.5 128.9L63.2 131.4M65 132.1L68 132.9M70 133.5L73 133.6M75 133.2L78.1 132.7','#ffffff',.8)+
 p('M63 135h1v2h-1ZM72 135h1v3h-1ZM79 135h1v4h-1Z','#84789c')+
 p('M62 138h3v1h-3ZM71 139h3v1h-3ZM79 142h3v1h-3Z','#ffffff'));

const bodiceStructure=g('collar-corset-and-silver-fittings',
 // Top high collar overlays a darker folded undercollar, rather than a bib.
 p('M66 90L70 93L74 90L76 94L70 98L64 95Z','#a6aed8',c.ink,.7)+
 p('M66 91L70 94L73.6 91.4L74 94L70 96L66 94Z','#ebecf7')+
 p('M66.5 92L69.5 94L69 95L66 93Z','#ffffff')+
 p('M76.8 97.5Q81 101 78.5 106.8Q76.9 110.9 72.9 111.3L74.1 108.1Q78.1 106.3 76.8 102.1Z','#a6aed8')+
 p('M59.7 102.8Q60.8 107.9 64.2 109.9L66.4 111Q61.6 112.3 60.4 108.4Z','#9da4c9')+
 p('M62.6 100Q62 104.1 65.4 106.6L67.6 107.3L66.8 108.2Q62.2 107 61.9 103Z','#ffffff')+
 p('M74.7 99.7Q75.8 103.3 72.3 106.9L71.1 107.3L73 104.5Z','#ffffff')+
 p('M60.1 114.4Q63.2 119.7 61.5 124.1L65.4 128.2Q61.4 128.1 59.9 124.1Z','#a6aed8')+
 p('M77.8 112.9Q75.3 119.4 78.2 124.3L74.1 127.2L75.1 123.4Q73.9 119.1 75.5 115.2Z','#9da4c9')+
 p('M68.1 115.9L69.3 121.8L68.8 127.1L67.4 124.6Z','#ffffff')+
 l('M68 98H70L69 100L71 102L68 104L71 106L69 108','#8c80a7',.8)+
 p('M67 99h1v1h-1ZM71 99h1v1h-1ZM67 103h1v1h-1ZM71 103h1v1h-1ZM68 107h1v1h-1Z','#ffffff')+
 p('M69 111L71 113L69 115L68 113Z','#84749d',c.ink,.5)+
 p('M69 112h1v2h-1Z','#ffffff')+
 // Dark fold lips and changing highlight widths on the free-hanging cloth.
 p('M54.2 117.7Q50.9 131 48.2 139.4L51.8 137.7L51.2 140.7L47.4 142.2L46.5 139.9Z','#949cc5')+
 p('M51.9 139.1L50.3 145.7L52.7 144.6L54 147L50.3 149.2L49.7 145.9Z','#a6aed8')+
 p('M99 118L101.4 131.3L104.2 136.5L101 135.8L100.4 138.1L104.4 140.6L103 136.9Z','#9da4c9')+
 p('M102.3 138.4L105.7 146.9L105.6 150.2L101 148L101.7 145.6L104.2 147.6Z','#a6aed8')+
 l('M53 119.6L50.6 130.5M50.6 141.8L50.5 145M99.6 123.2L100.3 128.6M103.4 142.1L104.2 145.8','#ffffff',1));
const cuffStructure=g('cuff-contact-planes',
 p('M57.3 105.4L60.4 107.5L62.9 108L62.2 109L59.5 108.5L57 106.7Z','#84769c')+
 p('M60.8 102.2L63.4 103.2L64.9 104.8L64 105.7L62.7 104.2L60.1 103.4Z','#a6aed8')+
 p('M58.7 105L60.5 103.6L61.6 104.2L59.9 106.3Z','#ffffff')+
 p('M101 110.1L102.8 112.2L105.4 112.8L104.7 114L102.5 113.3L100.4 111.2Z','#84769c')+
 p('M105.3 106.3L107.1 107.3L108.7 109L107.7 110L106.8 108.6L104.8 107.6Z','#a6aed8')+
 p('M102.6 109.4L104.5 107.8L105.1 108.6L103.6 110.4Z','#ffffff')+
 p('M56 112h1v3h-1ZM106 119h1v3h-1Z','#78668f')+
 p('M56 111h1v1h-1ZM106 118h1v1h-1Z','#ffffff'));

const hairInternalBack=g('independent-inner-locks',
 p('M53.5 80Q48.4 92.4 50.2 103.3Q51.6 113 46.6 121.4Q41.8 130 44.2 137.9Q47.9 148.2 42.7 157.4Q49 152.1 46.6 141.2Q43.9 131.5 49.5 124Q55.7 113.9 53.1 104.6Q51.6 94.8 56.5 84.4Z',c.dark)+
 p('M51.8 86.2Q48.3 98.6 51.3 108.9Q53.1 115.9 47.7 124.8Q43.6 132.7 46.2 138.1L47.1 142.8Q44.2 140.2 44 136.6Q42.7 129 48.1 120.4Q51.9 114.1 49.8 104.1Q47.8 95.1 51.8 86.2Z',c.pearl)+
 p('M56.9 91.6Q60.8 105.9 57.5 116.1L53.6 127.6Q50.3 136.9 52.5 145Q54.3 153.1 49.6 158.8Q53 157.3 55 152.9Q56.9 147.6 54.6 140.3Q53.2 135 58.3 124Q63.2 112.6 59.7 100.7Z',c.deep)+
 p('M56.7 104.1Q58.4 111.3 54.9 120.6Q52.7 125.8 52 130.3L54.1 127.6Q58.9 117.9 58.8 112.8Z',c.light)+
 p('M42.4 112.1Q39.4 120.1 43 127Q45.4 132.2 40.7 139.9Q37.7 145.1 39.8 149.5L38.5 157Q43 151.1 41.6 146.8Q40.3 141.5 45.7 134.6Q49.2 128.7 45.5 122Z',c.fold)+
 p('M43 116Q41.7 120 44.7 125.9Q45.5 127.8 44.8 130L43.6 129.3Q44.2 127.5 42.6 124.2Q40.8 119.5 43 116Z',c.white)+
 p('M88.4 79.6Q91.7 88 96.1 92.9Q100.7 98.7 97.4 106.5Q95.7 114 102.4 120.3Q107.8 125.6 102.4 133.8Q99.6 138.8 102.2 143.2Q105.7 147.3 106.2 150.7Q103 147.9 100.5 145.5Q95.6 139.5 100.4 131.3Q104.2 125.6 99.6 120.6Q92.7 113.5 95.2 105.6Q98.3 97.7 93.1 92.3Z',c.dark)+
 p('M90.1 83.1Q91.4 88.3 96.1 94Q99.8 99.6 96.4 106.5Q94.5 113.1 100.6 119.4L102 122.7Q94.1 117.2 94.5 110.8Q94.5 107.4 96.5 103Q98.1 97.5 93.6 92.9Z',c.pearl)+
 p('M90.6 104.7Q88.4 113.9 94.2 123.2Q99.5 131.4 96.8 139.5Q94.7 148.6 100.6 155.6Q104.2 159.6 102.9 165L105.4 160.7Q105 156 101.5 152.7Q97.2 148.1 99.6 140.1Q102.9 131.9 97 123.3Q92.3 115 93.2 110.9Z',c.deep)+
 p('M105.4 129.8Q102.5 135.3 104.4 140.2Q106.1 145.1 110.8 147.3L112.2 149.6Q111.6 151.9 109 153.5Q115.8 153.6 115.9 149.8Q115.8 146.3 110.7 144.4Q105.1 141.5 106.6 136.1Z',c.fold)+
 l('M48.5 94.6L47.6 100.6M51.8 107.1Q53.1 113.1 49.6 119.4M45.1 130.1Q42.9 134.4 43.5 138.3M55.6 135.1L55 141.4M93.7 91.9L95.5 95M97.2 98.3L97.3 101.8M96.1 109.3L96.7 113.2M102 121.2Q104.7 125.2 102.8 129M99.1 139Q97.5 144.4 100.5 148.9M108.1 145.4L111.7 147.6',c.white,.9)+
 l('M47.6 81.8Q46.8 90 44.8 96.1M50 139.3L50.5 146.6M58.9 112L57.2 119M90.5 96.7L91.6 103.1M105 153.5L107.1 155.5',c.silver,.7));

const hairInternalFront=g('asymmetric-part-and-fine-fringe',
 // One longer forelock crosses toward the face centre; side locks differ.
 p('M67.2 48.5Q64.4 54.2 65.5 60.2Q66.9 66.6 72.8 70.9Q68.9 70.1 65.7 67Q62.4 63.3 62.7 58.3Q62.7 52.7 67.2 48.5Z',c.light,c.ink,.55)+
 p('M65.6 51.6Q63.6 59 67.4 64.9L70.2 67.7Q66.1 66.2 64.1 62.9Q62.1 57.6 65.6 51.6Z',c.silver)+
 p('M67.1 51.1Q66.2 57.6 68.7 63L70.3 65Q66.2 61.6 66.3 57.2Z',c.white)+
 p('M57 52Q53 56 53.3 62.8L52.1 69.3L54.2 66.9Q54.7 59.2 59 55.4L62 51Z',c.fold)+
 p('M59 55.2Q56.1 60.1 56.5 64.7L54.8 68.5L56.1 63Q55.8 59.5 59 55.2Z',c.white)+
 p('M73.6 49.1Q78.5 51.3 80.1 57.6L82.2 63.2Q79 60.9 77.5 55.6Z',c.deep)+
 p('M77.1 49.7Q82.1 51.1 84.4 57.5L85.6 61.6L83.5 60Q82.1 54.4 79.1 52.5Z',c.pearl)+
 p('M85.4 57.3L86.6 61L86 66.5L84.8 64.4Z',c.white)+
 p('M51.8 76.3Q53.5 81.1 54.3 85.7Q54.9 90.4 52.2 94.2L50.4 96.7Q54.7 95.8 56 91.6Q57.5 86.7 54.5 81.7Z',c.deep)+
 p('M52 78.9L53.5 83.5Q55.1 88.2 52.5 91.9L52 92.3Q53.6 88.7 52.6 85Z',c.white)+
 p('M50.1 96.4Q47.1 101.7 50.4 106.5L52.1 107.3Q49.8 104 51.5 100.1Z',c.silver)+
 p('M83.4 76.4Q85.5 81.4 89.5 85.3Q94.2 90.6 90.8 94.6L88.8 97.8Q89.1 94.6 91 91.2Q91.2 88.2 87.1 85Q83.4 82.7 82.7 79Z',c.silver)+
 l('M69 48.5L69.8 51M59.4 50.3L56.7 52.4M62.7 55.1L62.3 59.3M75.7 53L77.2 56.7M82.9 52.9L84.4 55M50.7 74.1L50.1 79.3M54.7 86.9L54 90.1M89.3 87.4L90.1 89.8',c.white,.85)+
 l('M60.8 64.1L58.8 67.5M72.8 62.2L75.7 65.9M85.7 68L86.7 70.7M88.1 100.3L90 103.1',c.dark,.7));

const wingStructure=g('wing-bones-membrane-and-tail-volume',
 p('M49.8 99.4Q42.6 106.6 36.9 121.8L36.8 131.6Q35 125.7 31.5 126.5Q37.8 115 42.3 107.8Z',c.deep)+
 p('M44.9 99.4Q38.4 113 26.5 122.3L22.4 129Q29.4 123.2 34.5 124.7L35.6 121.9Q39.2 110.8 44.9 99.4Z',c.fold)+
 p('M45.8 97.1L50.8 99.4Q42.3 108.5 37.6 122.7L38.8 116.3Q41 106.1 45.8 97.1Z',c.light)+
 p('M48 112.8Q45.8 118.3 45.6 125.2L42.7 126Q42.8 120.4 48 112.8Z',c.dark)+
 p('M91.2 101.2Q101 112 103.9 129.7L104 133.4Q103.3 130 99.6 128.7L98.5 119.2Z',c.deep)+
 p('M96.1 99.2Q99.3 111.2 110.5 121.9L117.6 133.4Q111.2 128.9 106.6 130L105.2 124.8Q101.5 112.9 96.1 99.2Z',c.fold)+
 p('M88.8 100.6L91.9 101.4Q99.6 110.2 102 123.7Q96.2 111.1 88.8 100.6Z',c.light)+
 l('M47.2 98.6Q37 112 23.8 127.1M50.8 100.9Q40.3 112.1 37.6 130.7M89 102Q100.5 114.2 103 132.9M93.8 103.6Q106.7 115.8 118.6 135.7',c.silver,1)+
 l('M48.7 100.3L45 105.7M41.5 110.5L38 115.5M94.2 105.9L98.4 111.4M104.3 118L108 121.6',c.white,.85)+
 p('M91.5 142.2Q104.5 149.2 108.3 160.2Q114.6 176.9 105.4 191.4L100.2 197.9Q111.7 188.3 113.7 175.2Q116.5 155.5 97.1 144.8Z',c.fold)+
 p('M110.8 162.1Q118.7 181.2 104.5 196.6Q97.1 204.2 88.3 207.5Q103.1 203 111.6 191Q119.7 178 114 165.2Z',c.deep)+
 p('M97.8 148Q108.4 156.2 110.9 165L111.2 171Q109.3 160.3 101.8 153.7Z',c.white)+
 p('M112.1 178.5Q110.4 189.7 100.5 198.6L95.1 202.9Q106.5 196.7 111.6 186.4Z',c.light)+
 l('M105.9 154.5L109.3 157.8L106.8 161.7M110.4 163L113.2 167.1L110.6 171.9M112.7 175.8L114.2 179.2L111 183.1M109.1 187.7L109.9 190.8L106.1 193.8M103.7 197L103.5 199.2L98.9 201',c.metal,.8)+
 l('M106.7 157.4L108.6 157.7M111.5 167.5L112.3 168.2M112.4 179.5L113.2 180M108.1 191.7L108.9 192',c.white,.8));

const hornStructure=g('horn-facets-and-jewel',
 p('M82 65h1v2h-1ZM85 61h2v1h-2ZM87 65h1v2h-1ZM84 66h2v1h-2Z',c.dark)+
 p('M83 62h2v1h-2ZM86 64h1v1h-1ZM84 65h1v1h-1Z',c.white));
const shoeStructure=g('planted-pearl-pump-contact-and-sole',
 p('M49 205L51 203L52 207L55 209L56 211L53 212L50 210Z','#a6aed8')+
 p('M49 209L51 211L55 212L57 210V212L54 214L50 213L48 211Z',c.ink)+
 p('M51 204h2v1h-2ZM52 208h2v1h-2ZM53 210h2v1h-2Z','#ffffff')+
 l('M50 202.5Q52.6 203.9 55.7 202.6',c.dark,1))+
raisedRearShoe(g('lifted-pearl-pump-contact-and-sole',
 p('M70 205L71 203L73 205L77 207L78 209H73L70 208Z','#a6aed8')+
 p('M70 208L73 209H78L79 208V210L77 211H72L69 209Z',c.ink)+
 p('M72 205h2v1h-2ZM75 207h2v1h-2ZM74 200h1v1h-1Z','#ffffff')+
 l('M71 201Q73.2 202.2 76.2 201.3',c.dark,.9)));

const pixelCloud=g('native-pixel-cloud',`<g shape-rendering="crispEdges">`+
 p('M113 84H118V85H120V87H123V88H124V90H125V94H123V96H120V98H114V97H110V96H108V94H107V90H108V88H110V87H112V85H113Z','#657da9')+
 p('M113 86H118V87H119V89H123V91H124V94H122V95H119V97H115V96H111V95H109V93H108V90H110V89H112V88H113Z','#c3def8')+
 // The crown and side lobe catch light independently. The underside turns
 // through a mid-blue face before the thin outer edge.
 p('M113 86H117V87H118V89H117V90H114V89H112V88H113ZM110 89H112V91H109V90H110Z','#edf6ff')+
 p('M119 89H122V90H123V92H121V91H119Z','#dcecff')+
 p('M109 93H111V94H114V95H118V94H121V93H123V94H122V95H120V96H119V97H115V96H112V95H110V94H109Z','#99bae2')+
 p('M110 94H112V95H115V96H112V95H110Z','#accbec')+
 p('M124 90H125V94H123V96H120V98H116V97H119V96H121V95H122V94H124Z','#56749f')+
 p('M112 90H114V91H115V94H112ZM118 89H120V90H121V93H118Z','#315a9c')+
 p('M112 90H113V91H112ZM118 89H119V90H118Z','#ffffff')+
 p('M113 93H114V94H113ZM119 92H120V93H119Z','#739fe0')+`</g>`);

// R4: hair keeps a soft pale body, with narrow strand lights that change width
// at each curl. Deep values sit under overlaps rather than outlining all hairs.
const wavePigments=g('r4-strand-turns',
 p('M48.8 80Q47.4 89 45.8 96L44.1 103.8Q43.2 109 45.6 114.2L44.1 111.3Q42.7 106.8 44.8 98L47.8 83Z',c.fold)+
 p('M46.6 88.5L45.2 96.9L44.7 102.5L45.6 98L47.1 90Z',c.pearl)+
 p('M43.6 106Q43.4 111.7 45.7 115.3L46.4 117.9L45 116.6Q42.4 112.1 43.6 106Z',c.deep)+
 p('M44.5 109.2L45 112.4L46.7 116.3L47.1 115.1L45.8 112Z',c.white)+
 p('M46.6 121.5Q46.8 128 42.6 133.9L41.1 138.9L40.2 140.2Q40.6 134.9 43.3 131.5L45.8 125Z',c.shade)+
 p('M45 125.3Q43.8 129.2 41.6 132.2L42.2 130L44 125.4Z',c.white)+
 p('M40.5 138.8Q39.6 144.2 42 148.3L42.8 147.6L41.4 143.3Z',c.light)+
 p('M45 145.4Q46 151.3 42.9 155L41.9 157.1L44.6 155.1Q47.6 151.6 45 145.4Z',c.deep)+
 p('M51.7 94.6Q50.2 100.7 51.7 107.3L52.9 111.2L52.4 106.6L51.7 102.2Z',c.white)+
 p('M54.2 115Q53 123 50.2 128.8L49.6 133.3L48.9 132.3Q49.9 125.9 52.2 120.6Z',c.fold)+
 p('M52.7 121.8L50.8 127.3L50.2 130.2L51.8 128.4L53.7 122.2Z',c.light)+
 p('M51.3 137.8Q50.8 143 52.5 147.7L52.6 151.2L53.5 148.9L52.3 142Z',c.pearl)+
 p('M90.5 82.4Q92.6 90 96.1 94.2L97.2 97.8L97 94.2Q93.1 88.6 92.4 85.4Z',c.fold)+
 p('M94.7 91.8L96.5 95.3L96.7 99L97.6 100.2L98 96.4Z',c.light)+
 p('M96.1 102.6Q94.5 108.3 96.7 113.1L99.3 116.4L98.1 113.1Q96.5 110.8 96.1 106.5Z',c.white)+
 p('M100.7 119Q106 122.2 104.1 127.6L102.1 131.7L102.5 128.5Q104.8 124 100.7 119Z',c.pearl)+
 p('M104.1 123.3L104.5 126L103.6 128.2L104.4 127.6L105.2 125Z',c.white)+
 p('M100.9 134.6Q98.9 139.6 101.2 143.7L103.7 146.1L102 142.9Q100.4 139.3 100.9 134.6Z',c.shade)+
 p('M102.6 140.9L103.5 144L106.8 147.5L107.8 147.4L105.6 145.2Z',c.white)+
 p('M109 148Q111.2 151.2 107.8 153.6L107.2 154.9Q111.4 153.8 111.7 151.4Z',c.pearl)+
 p('M105.7 155.2L106.9 158.8L106.3 162.2L105.4 163.3L105.8 160.3Z',c.dark));
const crownPigments=g('r4-crown-strands',
 p('M55.6 53.8Q59 49.8 64.5 49.3L61 51.1Q57.6 53.4 55.6 56.6Z',c.pearl)+
 p('M56.3 54.5Q54.3 57.1 54.2 61.5L53.4 63.8L53.8 58.5Z',c.white)+
 p('M61.5 50.5Q58.8 55.3 57.9 59L57.5 62.9L56.7 63.9Q56.5 59.5 59 54.6Z',c.silver)+
 p('M61.9 53.1L60.1 57.8L59.5 61.6L60.6 59.6L62.3 54Z',c.white)+
 p('M66.1 49.1Q63.9 52.9 64.2 57.4L65.6 61.2L64.8 60.8L63.3 57.3Q62.7 53 66.1 49.1Z',c.pearl)+
 p('M66.8 59.4Q68.1 63.5 71.2 66.9L69.9 66.2L67.4 63.3Z',c.light)+
 p('M72.1 48.8L73 52.4L73.4 57L75.1 60L74 59Q72.4 56.6 72.4 53.6Z',c.pearl)+
 p('M77.9 50.5Q80.8 52.3 82 55.5L83.3 58.7L83.4 60.1L81.8 57.7L80.6 54.6Z',c.white)+
 p('M85.7 55.7Q87.4 59.8 86.6 64.1L86 63.2L86.1 59.8Z',c.silver)+
 p('M52.4 79L53.8 82.9L54.1 85.9L53.5 87L53 83Z',c.pearl)+
 p('M54 89.2L53.9 91.9L51.7 95L51.5 94.2L53 91.7Z',c.light)+
 p('M85.9 82Q87 84.4 89 86.2L90.1 88L88.3 86.9L86.9 85Z',c.pearl)+
 p('M89.2 90L89.4 92.3L88.4 94.2L88.8 92.2Z',c.white));

// Satin's highlights are sharp at tension ridges, widening only on exposed
// folded lips. The long broad pale column is replaced with several cloth faces.
const satinPigments=g('r4-force-folds',
 p('M63.8 134.9Q69.4 143.3 72.6 159.4L74.9 174.8L73.1 168.6L70.5 153.4L66.3 143.1Z','#d7dcf0')+
 p('M66.2 138.8L69.2 147.2L71 151.3L70.1 151.1L67.6 145Z','#ffffff')+
 p('M70.4 153.5L73.4 160.7L74.8 174.4L73.4 171L72.6 164.5Z','#ebecf7')+
 p('M78.5 133.8Q82.4 146.4 85.5 159.7L89.2 175.5L87.2 170.9L84.3 161.9L81.9 149.2Z','#c1c8e8')+
 p('M79.5 140.3L81.3 146.2L82.7 154.3L81.7 152.9L80.5 146.5Z','#ffffff')+
 p('M84.5 160.5L87.7 171.3L88.2 173.8L86.1 170.5L85.7 167Z','#ebecf7')+
 p('M87.9 175.1Q91.2 188.6 98 198.5L101.9 203.4L98.4 201.3Q90.6 190.3 87.9 175.1Z','#a6aed8')+
 p('M90.1 180.4L92.2 186.3L95.2 192.4L94.7 193L92.1 189Z','#ffffff')+
 p('M97.4 199.6L100.9 203.5L104.9 206.2L107.8 208.3L104.5 207.8L101.2 205.5Z','#ebecf7')+
 p('M84.8 195.3Q88.2 204.9 93.7 208.5L97.5 208.2L96.5 210.4L92.2 210.2L89 207Z','#c1c8e8')+
 p('M89.6 203.9L91.3 206.7L94.3 208.3L95.8 208.4L93.9 209L91.8 208Z','#ffffff')+
 // Short oblique cloth turns grow out of the waist gathering and slit lip.
 p('M61.4 132.3L64.2 139.9L64 144.2L62.8 139.8L61 137.4Z','#949cc5')+
 p('M61.4 138.9L60.6 146.3L58.5 151.8L59.1 148.2L59.9 143.4Z','#ffffff')+
 p('M57.3 153.9L56.7 160.2L54.9 164.5L55.3 160.3Z','#d7dcf0')+
 p('M56.1 164.1L53.7 175.8L51.5 181.8L52.3 176.2L54 168.4Z','#a6aed8')+
 p('M53.3 176.3L51.8 183.1L50.8 185.3L51.3 181.6Z','#ffffff')+
 p('M49.7 189.6L48.7 196.8L46.8 201.6L47.6 197L48.3 193.6Z','#d7dcf0')+
 p('M48.6 197.9L47.4 202.4L45.2 206L43.3 207.4L45.5 204.5Z','#ebecf7')+
 p('M39.1 204.2L38.2 207.7L39.5 209L42.8 209.7L40.6 210.5L38 209.7L37.5 207.4Z','#a6aed8')+
 p('M74.2 203.2L77.7 208.2L80.9 209.9L82.1 211.5L79.3 210.9L76.1 208.9Z','#848baf')+
 p('M82.5 210.7L86.9 212L90.1 211.7L92.3 212.7L89.2 213.1L85.4 212.5Z','#ffffff')+
 p('M104.2 211L108.2 211.7L111.3 210.8L114.5 210.1L111.5 212L108.3 212.6Z','#a6aed8'));
const sleevePigments=g('r4-sleeve-cloth-and-clasp',
 p('M53.3 116.8Q50.6 126.4 49.4 132.1L50.1 130.5L52.3 125.8Z','#d7dcf0')+
 p('M51.2 126L50.4 130L49 135.1L48.7 134L49.6 130Z','#ffffff')+
 p('M49 138.2L47.4 140.3L49.7 140.1L51.3 139.1L50.2 141.7L48.1 142.1Z','#848baf')+
 p('M50.9 143L50.7 145.7L52.4 146.5L53.2 145.4L52.3 148L50.2 147.2Z','#d7dcf0')+
 p('M98.6 120.1L99.8 127L101.6 131.9L101.5 129.4L100.2 124.2Z','#d7dcf0')+
 p('M100.8 133.9L103.3 137.6L102.3 138.8L100.5 136.4Z','#848baf')+
 p('M102.9 140.4L104.3 143.9L104.6 146.1L103.6 144.7Z','#ffffff')+
 // Metal receives short opposed light/dark edges, unlike cloth folds.
 p('M60 103L62 103V104H60ZM63 104H64V106H63ZM59 106H60V107H59Z','#ffffff')+
 p('M62 106H63V108H62ZM104 108H105V109H104ZM106 109H108V110H106Z','#78668f')+
 p('M103 110H105V111H103ZM105 107H106V108H105Z','#ffffff'));

// Membranes fan between bones; their deepest value follows the bone root.
// Tail facets overlap around the tail's bend instead of sharing cloth's shine.
const membranePigments=g('r4-membrane-tension',
 p('M42 93.9Q39.8 104.3 30.1 115.8L22.3 127Q31.2 117.9 35.6 115.5Q38.3 106.7 43.1 99.6Z',c.shade)+
 p('M44.4 98.9Q39.4 108.5 36 121.9L35.9 127.8L34.5 126.5Q35.7 114.5 40.9 104.7Z',c.dark)+
 p('M42.6 98.7Q38.2 108.4 30 118.2L26.2 121.6L29.9 116.5L36.1 110Z',c.mid)+
 p('M38.4 112.5L36.4 117.8L35.8 121.7L36.7 120.1L39.4 113.5Z',c.light)+
 p('M47.7 104.2Q43.4 113 42.7 121.1L44.5 116.8L47.7 111.4Z',c.shade)+
 p('M23.9 126.6L28 123.1L32.4 123.2L33.8 124.3L29.6 124.1L26.1 125.5Z',c.pearl)+
 p('M96.7 96.5Q100.1 108.9 109.5 118.6L118.3 133Q111.7 126.8 106.1 127.7Q103.8 113.2 96.7 101.5Z',c.shade)+
 p('M91.2 103.1Q99.8 114.3 101.6 128.8L102.5 132.1L103.3 129.9Q102.6 116.9 94.1 106.1Z',c.dark)+
 p('M99.2 108.1Q104.6 116.5 110.6 121.8L115.1 128.2L109.8 123.4L105.7 120.3Z',c.mid)+
 p('M98 110.3L100.1 115.1L100.7 118.9L99.5 116.5Z',c.light)+
 p('M109.2 127.8L113.2 128.6L117.8 132.7L114.9 131.1L111.4 129.5Z',c.pearl)+
 p('M95 115.9L96.8 122.8L96.7 126.6L95.9 124.1Z',c.fold)+
 // Mid-value cover removes the continuous pale tube down the outer tail.
 p('M104.9 153.9Q114.3 165.1 113.9 176.3Q113.5 189 102.3 199.8L96.6 204.5Q108.8 197.8 115.5 184.6Q120.4 169.2 108.3 156.9Z',c.shade));
const tailScaleRows=[
 [80.8,132.3,3.4,-58],[84.7,134.5,3.4,-55],[88.8,137.4,3.4,-50],
 [92.9,140.5,3.2,-47],[96.6,144.2,3,-44],[100.5,149.6,2.8,-40],
 [103.8,155.9,2.3,-35],[106.6,159.2,2.7,-28],[108.6,162.8,3,-20],
 [110.3,166.7,3.4,-12],[111.6,170.7,3.7,-3],[111.9,174.8,3.7,7],
 [111.3,179,3.7,17],[110.2,183.1,3.6,28],[108.4,186.9,3.4,36],
 [106.1,190.4,3.2,43],[103.3,193.5,3,48],[100.1,196.2,2.8,53],
 [96.5,198.8,2.6,57],[93.1,201,2.3,61],[89.8,203.1,1.8,64],
];
const tailOcclusion=g('tail-under-the-drape',
 p('M83.1 134Q90 136.1 97.9 142.7Q104 147.9 110.6 158.4L108.4 157.1Q103.5 151 97.4 147Q90.1 142.6 82.8 140.4Z','#9985b2')+
 p('M92.6 143.5Q101.1 148.4 108.3 158.1Q112 163.3 114.3 169.9L112.4 167.3Q105.2 154.2 94.5 148Z','#af95c5'));
const scales=tailScaleRows.map(([x,y,r,angle])=>`<g transform="translate(${x} ${y}) rotate(${angle})">`+
 // Two offset overlapping scales per cross-section, small enough to read as
 // skin plates rather than a row of pearls. Inner facets stay in half-tone.
 p(`M${-r} -1.5L${-r*.28} -2.2L${r*.18} -.8L${-r*.25} 1.6L${-r*.85} .2Z`,y<153?'#b7a6ce':c.mid)+
 p(`M${-r*.85} .2L${-r*.25} 1.6L${r*.18} -.8L${-r*.22} 2.4Z`,c.deep)+
 p(`M${r*.12} -1.2L${r*.74} -2.1L${r*1.06} -.8L${r*.62} 1.6L${r*.1} .3Z`,y<153?'#c8b3d8':c.pearl)+
 p(`M${r*.1} .3L${r*.62} 1.6L${r*1.06} -.8L${r*.64} 2.3Z`,c.deep)+
 p(`M${-r*.72} -.9L${-r*.3} -1.5L${-r*.04} -.9L${-r*.37} -.2Z`,y<153?'#c8b3d8':c.pearl)+
 p(`M${r*.38} -1.15L${r*.72} -1.55L${r*.88} -.9L${r*.51} -.3Z`,y>=163&&y<=187?c.light:y<153?'#b7a6ce':c.mid)+
 `</g>`).join('');

// R5 head2: separate fine fibres inside the existing locks. The long reflection
// is interrupted by an actual turn under the next lock, rather than glitter or
// an equidistant field of lines. These marks never alter the outer silhouette.
const fineCrown=g('r5-native-scale-crown-fibres',
 p('M64.6 49.3Q58.1 52.2 55.7 60.5L54.7 64.1L54.4 61.4Q55.7 53.9 62.4 50.3Z',c.pearl)+
 p('M61.4 51.4Q57.7 55.2 56.3 60.8L56.7 57.8Q57.6 54.5 61.4 51.4Z',c.silver)+
 p('M59.1 54.9L57.8 57.5L57.1 60.5L57 62.8L56.3 63.9L56.8 59.2Z',c.white)+
 p('M55.7 64.3L54.4 67L53 68.4L53.9 66.6Z',c.light)+
 p('M64.6 52.2Q63.8 57.5 65.8 61.1L67.3 63.7L65.3 61.7Q63 58.9 64.6 52.2Z',c.fold)+
 p('M65 54L64.8 56.9L65.4 59.4L66.1 60L65.5 57.5Z',c.white)+
 p('M67.2 62L69.3 65.1L70.6 66.1L69.9 65.9L67.9 64.5Z',c.light)+
 p('M75.5 49.2Q80 51.2 82.1 55.3L84.4 61.2L85.8 64.2L83.8 62.3L81.4 56.7L78.7 52.7Z',c.pearl)+
 p('M78.2 51.2Q81.3 53.6 82.2 57.2L81.2 55.3L79.4 53.1Z',c.white)+
 p('M82.4 58.1L83.4 61.1L84.7 63.6L85.2 63.8L84.2 61.3Z',c.light)+
 p('M77 52.6L78.5 55.6L79.7 59L79.1 58.4L77.8 55.3Z',c.fold)+
 p('M71.5 50.1L71.9 53.6L72.6 56.8L74.1 59.7L75.2 60.7L73.8 58.1L72.8 54.6Z',c.pearl)+
 p('M73.1 56.9L74.2 59.6L76.4 62.4L75.8 62.2L74.1 60.7Z',c.white)+
 p('M85 56.7L85.8 59.9L85.8 62.4L85.3 64L84.9 63L85.1 60.9Z',c.white)+
 p('M51.5 75.4Q51.1 79.1 52.7 82.4L53 84.8L52.2 83.5L51.2 81.3Z',c.silver)+
 p('M53.5 86.7L53.8 89.1L52.8 91L52.9 89.2Z',c.white)+
 p('M84.1 78.2L85.3 80.9L87.2 83.2L86.7 83L84.9 81.6Z',c.white)+
 p('M88.7 86.4L90.3 89L90.3 91.2L89.4 92.9L89.8 90.2Z',c.pearl));
const fineWaves=g('r5-broken-wave-reflections',
 p('M46 94.5Q43.4 103.5 45.9 111.5L47.5 115.6L46.2 114.4Q43.5 109.3 44.4 102.2Z',c.pearl)+
 p('M45.4 98.8L44.8 101.9L44.7 105L45.5 107.1L45 103.6Z',c.white)+
 p('M46.1 109.4L47.4 112.4L48 114.9L47.6 116.8L47 114.2Z',c.light)+
 p('M49.6 96.7Q48.2 102.2 50 107.8L51 110.7L49.9 109.2Q47.6 105 49.6 96.7Z',c.silver)+
 p('M51.8 111.4Q52.2 117.4 49.5 121.7L48.5 123.3L49.3 120.7Q51 117.8 51.8 111.4Z',c.light)+
 p('M44.3 128.2Q41.4 133.1 41.2 138.1L41.6 141.6L40.5 139.1Q40.4 133.6 44.3 128.2Z',c.pearl)+
 p('M42.8 131.8L42.1 134.8L42 137L41.5 138.4L41.2 137.6L41.7 134.6Z',c.white)+
 p('M42.8 142.3L43.6 145.7L43.6 149.3L42.9 151.4L43.2 147.8Z',c.silver)+
 p('M44.5 149.2L43.7 152.8L42.3 155.3L42.8 153.3Z',c.light)+
 p('M53.7 134.4L53 138.7L53.2 141.2L54.1 144.6L53.1 143.3L52.3 139.8Z',c.pearl)+
 p('M53.3 141.4L53.9 144L54 146.8L53.4 148L53.4 145.2Z',c.white)+
 p('M93.1 87.4Q97.5 92.1 98.5 97.1L98.5 101.3L97.7 99.7L97.3 95.8L95.4 91.6Z',c.pearl)+
 p('M95.8 92.1L97.1 94.7L97.7 97.8L97.3 99.3L96.8 95.9Z',c.white)+
 p('M97.9 104.9Q97.6 110.2 101.7 114.2L103.2 117.1L100.9 114.9Q96.9 110.7 97.9 104.9Z',c.pearl)+
 p('M98.6 108.7L99.3 111L101 113.5L100.8 112.1L99.7 110.6Z',c.white)+
 p('M103.3 119.5Q106.2 122.6 106 125.9L104.3 130L104.7 126.2Q105.5 123.6 103.3 119.5Z',c.silver)+
 p('M105 122.9L105.1 125.1L104.5 127.1L103.9 128L104.1 126.3Z',c.white)+
 p('M102.5 135.5Q101.5 139.9 105.1 143.8L107.9 146.2L105.7 145.6Q100.7 142.5 102.5 135.5Z',c.pearl)+
 p('M104.7 141.7L106.4 143.5L108.3 144.7L109.3 146.1L107.9 145.7L106.1 144.8Z',c.white)+
 p('M110.9 147.4L112.1 149.3L111.9 151L110.2 152.5L110.9 151L111.2 149.6Z',c.light)+
 p('M106.7 155.4L107.2 158L106.7 160.8L106 161.9L106.2 160L106.6 158.6Z',c.pearl));

// R6: cloth turns are short oblique fold lips growing from the gathers, not
// parallel white tubes. Metal is a separate, opposed one-pixel light/dark pair.
const clothR6=g('r6-satin-weight-and-fold-lips',
 p('M62 133Q65 140.1 65.2 145.1L64.1 146.4L62.5 140.5L60.8 137.4Z','#a6aed8')+
 p('M61.5 137.5L63.4 141.4L63.6 144.1L62.7 142.3L61.7 140.7Z','#ffffff')+
 p('M67.1 140.8Q71.7 147.2 72.8 155.5L74 161L72.2 158L70.5 151.7L68.3 147.3Z','#d7dcf0')+
 p('M68.5 145L71.3 149.7L71.9 153.6L70.7 151.6L69.2 148.5Z','#ffffff')+
 p('M73.1 158.6L75.8 166.2L76.2 172.2L74.8 169.3L74.2 165Z','#a6aed8')+
 p('M75.1 174.5Q77.5 181.5 80.8 185.9L81.4 188.7L78.8 186.1L77.4 182.7Z','#ebecf7')+
 p('M79 190L81.2 195.8L84.2 199.4L86.3 204L83.3 201.6L81.6 198.1Z','#c1c8e8')+
 p('M83.5 200.8L86.7 204.6L89.5 205.9L90.3 207.5L87.8 207.3L85.8 205.6Z','#ffffff')+
 p('M80.8 145.4L82.5 150.9L84.5 154.8L84.6 158.7L83 156.9L81.9 153.8Z','#ebecf7')+
 p('M84.5 158.1L87 166L88.6 169.6L89.3 174.1L87.3 171.4L85.3 165.9Z','#d7dcf0')+
 p('M86.1 165.5L88.1 169.3L89.1 173.2L88.3 172.3L86.8 168.9Z','#ffffff')+
 p('M89.5 177.6L92.3 184.4L94.8 187.7L95.5 190.9L93 188.6L91.3 185Z','#a6aed8')+
 p('M93.2 190.4L96.7 196L100.4 199.9L101.9 203.8L98.5 201L96 197.7Z','#d7dcf0')+
 p('M97.6 199.3L100.5 202.6L102.7 203.8L105.5 205.7L103.7 205.5L100.8 204.1Z','#ffffff')+
 p('M78 131.5L80.3 135.5L80.8 140.1L79.5 138.8L78.3 135.8Z','#949cc5')+
 p('M56.8 150.7L55.7 156.5L54.5 159L54 162.5L53.4 160.2L54.1 156.9Z','#ebecf7')+
 p('M52.9 166.7L51.2 172.8L50.4 177.8L49.2 180.5L49.6 177L50.2 172.7Z','#d7dcf0')+
 p('M48.4 184.1L47.4 189.8L45.8 194.5L45.6 197.4L44.4 199.1L44.8 194.7Z','#ebecf7')+
 p('M42.5 200.2L41.3 203.1L40.1 205.1L40.3 207L39.6 208.4L39 206.3L40 203.5Z','#d7dcf0')+
 // Short folds turn inward at the slit; the dark backing is a narrow lip.
 p('M64.2 147L65.3 152.7L65.7 157.8L65 156.9L64 152.8Z','#848baf')+
 p('M63.4 151.5L62.9 155L62.1 157.7L62 155.3Z','#ffffff')+
 p('M61.8 165.5L60.5 172.1L59.8 174.3L60 171.2Z','#a6aed8')+
 p('M57.4 183.1L56.4 187.5L55.6 189.6L56 186.3Z','#949cc5')+
 // Drape underside and folding hem: dark/shiny faces have different lengths.
 p('M44.5 175.7L43.7 178.4L46.3 180.1L47.2 181.7L45 181.3L42.8 179.7Z','#848baf')+
 p('M38.2 197.8L40 197.5L42.6 198.8L43.8 200.5L41.7 200L40 199.2Z','#ffffff')+
 p('M92.9 211L96.9 212L100 211L102.6 212L101.5 213L98.5 212.5L96 213Z','#949cc5')+
 p('M107 208.2L110.5 209.8L114 209.9L112.1 211L108.5 210.7Z','#ebecf7')+
 p('M59 128h2v1h-2ZM63 130h1v2h-1ZM66 132h2v1h-2ZM70 133h2v1h-2ZM75 132h2v1h-2ZM79 131h1v2h-1Z','#6f617e')+
 p('M60 128h1v1h-1ZM64 131h1v1h-1ZM67 132h1v1h-1ZM71 133h1v1h-1ZM76 132h1v1h-1ZM80 132h1v1h-1Z','#ffffff'));
const topR6=g('r6-corset-hem-and-sleeve-weight',
 p('M60 121.5Q61.9 125.7 67.5 128.6L69.5 130.5Q74.4 128.5 78.8 123.5L79 125.6Q75.5 130.6 69.4 132L66 130.7Q61.6 128.4 59.5 124.6Z','#949cc5')+
 p('M61 123.9L63 126.4L67 128.9L69.4 129.8L69.8 130.6L67.2 129.9L63.8 127.9Z','#ebecf7')+
 p('M72.2 129L75.4 126.9L77.7 124.3L78.2 123.8L77.2 126.3L74.5 129.1Z','#ffffff')+
 p('M61.4 106L63 109.1L65.6 111L66.4 113.3L64.8 112.8L62.5 110.8Z','#c1c8e8')+
 p('M75.8 106L74.2 109.3L72 110.7L71.5 112.3L73.2 111.6L75.2 109.4Z','#ebecf7')+
 p('M76.9 115.3L75.8 118.4L75.7 120.9L76.8 123.2L75.6 122.7L74.7 119.5Z','#a6aed8')+
 p('M52.9 122.5L51.3 128L50.6 131L49.9 132.4L50.3 128.8Z','#ebecf7')+
 p('M50.4 138.2L48.8 140L48 141.2L50 140.8L51.5 139.7L50.8 141.8L48.1 142.7Z','#949cc5')+
 p('M101.1 131.4L102.6 134.2L104.1 136.1L103.9 138L102.6 137.3L102 134.4Z','#ebecf7')+
 p('M103.1 140.9L104.7 144.4L105 147L104.4 147.9L104 145.9Z','#ffffff'));
const cuffR6=g('r6-cuff-short-metal-faces',
 p('M58 105h1v1h-1ZM59 106h2v1h-2ZM61 107h2v1h-2ZM103 111h2v1h-2ZM105 110h1v1h-1Z','#6f617e')+
 p('M59 104h1v1h-1ZM60 105h2v1h-2ZM63 104h1v1h-1ZM104 109h2v1h-2ZM106 108h1v1h-1Z','#ffffff')+
 p('M56 113h1v2h-1ZM106 120h1v2h-1Z','#9581ad'));
const wingR6=g('r6-membrane-transmitted-light',
 // Thin bone lips surround duller translucent membranes; no satin gloss stripe.
 p('M42.7 94.7Q39.3 105.8 30.6 114.8L24.1 124.4L29.3 120.4Q38.1 113.1 44.1 101.2Z','#c8b3d8')+
 p('M42.2 98.6Q37.5 109.2 32.2 115L29.3 119.5L33.6 115.6Q40.6 108.5 42.2 98.6Z','#af95c5')+
 p('M38.8 109L36.3 114.5L34.3 118L34.7 121L36.4 117.2L38.1 113.7Z','#d9c9e9')+
 p('M45.3 103.3Q40.8 113.8 39.1 123.3L38.4 126.5L38.9 119.6Q40 110.5 45.3 103.3Z','#8f76a6')+
 p('M41.3 112.8L39.8 117.4L39.4 120.4L40.4 118.7L42.1 113.8Z','#eae2f3')+
 p('M47.3 108.2L44.6 115.6L44.3 120.5L45.3 118.8L46.3 114.4Z','#c8b3d8')+
 p('M24 125.7L27.4 123L31.2 123.3L33.8 125.1L30.1 124.3L27.4 124.3Z','#d9c9e9')+
 p('M97.1 98.3Q101.4 109.7 109 116.9L116.8 129.7L111.9 126.5L108.1 124Q103 113.7 97.1 104Z','#c8b3d8')+
 p('M100 107L103.2 113.4L108 118.9L112.1 125.6L109.7 124.4L106.8 120.7Z','#af95c5')+
 p('M93.4 104.9Q100 114.6 102.5 128.6L102.7 131.5L101.1 127.5Q99.5 115.4 93.4 104.9Z','#8f76a6')+
 p('M97.5 113.2L99.2 117L100.4 122.2L99.4 120.5L98.4 117.8Z','#eae2f3')+
 p('M106.3 124.2L107.4 127.3L111.2 128.4L114 130.2L110.7 129.5L106.6 129Z','#d9c9e9')+
 p('M94.4 118.1L95.4 122.2L95.3 125.7L94.6 124.3Z','#b7a6ce')+
 // Dorsal tail rows keep their overlap shadows, with fewer pearl-like spots.
 p('M108 161L109.3 162.5L109.7 164.8L109 165.3L108.8 163.4Z','#d9c9e9')+
 p('M111 171L113 171.8L114.2 173.4L112.6 173L111.1 172.4Z','#c8b3d8')+
 p('M111.5 182.3L112.4 183.7L111.4 185.6L110.1 186.3L111 184.5Z','#b7a6ce')+
 p('M103 194.2L104.9 195.1L103.7 196.9L101.9 197.3L103 196Z','#c8b3d8')+
 // Narrow the old satin-like white strip into a thin anatomical wing rib.
 p('M44.8 99.2Q41.9 105.8 38.8 111.1L37.1 118.4L39.7 114.7Q42.8 107.8 47.5 101.3Z','#b7a6ce')+
 p('M95.9 99.4Q100.3 109.7 109.2 118.7L113.7 127.5L111.5 125.7Q104.9 116.7 101.1 113.6Z','#c8b3d8')+
 l('M44.8 100.2L42.5 105.2M40.6 109L38.5 116M97.4 103.2L100.3 108.8M103 113.2L106.8 117.8','#f4effa',.7));
const shoeR6=g('planted-silver-pump-toe-and-setting',
 p('M50 204h1v2h-1ZM51 207h2v1h-2ZM54 210h2v1h-2Z','#84769c')+
 p('M52 205h2v1h-2ZM53 207h1v1h-1ZM55 209h2v1h-2Z','#ffffff')+
 p('M52 204h1v1h-1ZM54 208h1v1h-1Z','#b7a6ce')+
 p('M51 210h1v1h-1ZM55 211h1v1h-1Z','#6f617e'))+
raisedRearShoe(g('lifted-silver-pump-toe-and-setting',
 p('M70 205h1v2h-1ZM73 208h3v1h-3Z','#84769c')+
 p('M72 204h2v1h-2ZM75 206h2v1h-2Z','#ffffff')+
 p('M73 205h1v1h-1Z','#b7a6ce')+
 p('M71 208h1v1h-1ZM77 208h1v1h-1Z','#6f617e')+
 p('M70 207h2v1h-2Z','#eae7f4')));
const dressedLegRootR6=g('r6-dressed-upper-thigh-turn',
 p('M58.7 138.3Q57.7 141.1 57.4 145L58.9 145.2Q59.1 142.3 60 139.7Z',s.shade)+
 p('M66.3 138.2Q68.1 141 68.1 144.7L67.2 146L67.1 142.1Z',s.shade)+
 p('M70.8 138.7L70.1 145L71.4 145.5L71.6 141.9Z',s.shade));
// R8: coherent native-scale fold faces. The wide pale satin area is broken by
// gathered folds at the waist, a shadowed slit lip, and changing hem turns.
// Earlier overlapping R4/R6 white streaks are omitted, preserving broad fabric.
const satinR8=g('r8-satin-folds',
 p('M60.5 128.8Q59.6 139 57.1 150.6L55.6 154.6Q57.1 141.1 60.5 128.8Z','#a6aed8')+
 p('M63.4 132.7Q68.9 144.4 71 158.9L74.3 177.7Q74.7 166.1 71.9 153.1L67.2 139.4Z','#c1c8e8')+
 p('M63.8 134.6L68.7 147L70 154.1L69 151.8L65.4 140.1Z','#ebecf7')+
 p('M75.7 136.7Q79.5 151.3 81.9 166.2Q86.2 189.5 95.1 203.6L98.2 207.6Q91.7 204.6 87 193.6Q80.9 179.8 78.5 160.7Z','#a6aed8')+
 p('M76.9 140.3Q80.7 155.5 82.6 170.1L81.3 166.5L78 148.8Z','#d7dcf0')+
 p('M84.1 158.3Q91.1 185.6 102.1 199.4L108.4 205.4L105.4 204.3Q93 194.2 84.1 158.3Z','#d7dcf0')+
 p('M65 148.3Q68.7 165.8 70.2 180.2L68.9 174.5L65 155Z','#949cc5')+
 p('M63 151.6L62.1 158.7L61 161.5L62 155Z','#fffdfd')+
 p('M55.2 157.7Q52.9 179.2 48.8 196.7L46.4 204L45.7 203.5Q50.5 185.3 52.6 168Z','#c1c8e8')+
 p('M49.4 185.9L47.6 196L46.1 199.7L46.9 195.4Z','#fffdfd')+
 p('M37.3 198.5L40.2 198.1L42.2 199.5L43.4 201L41.2 200L38.1 200.7Z','#a6aed8')+
 p('M77 206L81.9 209.5L85.8 210L87.6 212L83.8 211.1L81.4 211.4Z','#848baf')+
 p('M90 210L94.1 211L98 210.4L101.9 212L98.9 212.6L95 211.7Z','#a6aed8')+
 p('M104 210.4L108.6 211.5L112.7 210L114.6 210.6L111.7 212.4L108.3 212.9Z','#d7dcf0')+
 l('M62 128.5L64.4 130.1M66.2 131.2L68.3 132M72 132.6L74 132.4M77.1 131.7L79.3 131.1','#fffdfd',.55));
const fineHairR8=g('r8-fine-hair-fibres',
 l('M57.2 51.9Q53.6 55.7 53.3 60.7M59 52Q55.7 56.7 55.4 61.8M62 50.5Q58.7 54.7 58.1 58.5M65.4 50Q64.3 54.2 65 57.7M68.1 48.8Q66.8 55.8 69.5 61.1M70.5 49.3Q72.1 55.1 73.5 58.1M75.2 49.7Q78.3 52.3 80 56.7M80 52.2Q83 55.4 83.9 59.2',c.white,.45)+
 l('M51.5 74Q50.7 79.5 53.1 84.4M54.1 86.8Q54.8 91.4 51.6 95.5M49.8 98.6Q48.3 102.8 50.5 105.4M85 75.5Q85.8 80.8 89.8 85.4M90.8 88Q92 91.5 89.7 94.9',c.pearl,.45));

const remadeLegs=await surfacePaint('legs-final',await materialPlane('legs-base',legs+shoeStructure),shoeR6+dressedLegRootR6);
const remadeBottom=await materialPlane('white-satin-skirt-final',bottom);
// Native satin has short interlocking step faces around the tension points.
// These clusters follow the under-bust arc, held collar and converging waist.
const satinTurnClustersR9=g('r9-satin-tension-clusters',
 p('M63 101h3v1h-3ZM62 102h2v1h-2ZM65 100h2v1h-2ZM73 101h2v1h-2ZM75 102h2v1h-2ZM73 104h3v1h-3Z','#ebecf7')+
 p('M62 108h2v1h-2ZM64 109h2v1h-2ZM66 110h2v1h-2ZM73 109h2v1h-2ZM75 108h2v1h-2Z','#a6aed8')+
 p('M64 114h2v1h-2ZM65 115h3v1h-3ZM67 116h2v1h-2ZM65 117h2v1h-2ZM64 118h2v1h-2Z','#fffdfd')+
 p('M72 114h2v1h-2ZM73 115h2v1h-2ZM72 116h2v1h-2ZM73 119h1v2h-1Z','#c1c8e8')+
 p('M64 121h2v1h-2ZM66 122h3v1h-3ZM69 121h2v1h-2ZM63 124h2v1h-2ZM64 125h3v1h-3ZM66 126h2v1h-2ZM70 127h2v1h-2Z','#ebecf7')+
 p('M61 122h1v2h-1ZM62 125h1v1h-1ZM74 123h1v2h-1ZM75 125h1v1h-1Z','#949cc5'));
const sleeveHemTurnsR13=g('r13-sleeve-return-faces',
 p('M98.2 146.6L101.7 151.1L98.8 149.8L96.8 148.1Z','#9985b2')+
 p('M97.1 146.8L99.2 148.8L100.2 149.2L98.2 146.9Z','#eae2f3')+
 p('M50.4 147.1L53.4 145.8L55.2 146.2L49.5 150.1Z','#a18ab7')+
 p('M50.5 147.2L52.6 146.4L53.9 146.6L51 148.5Z','#eae2f3'));
const remadeTopBody=await materialPlane('white-satin-bodice-final',topBody);
const remadeTopArms=await materialPlane('top-arms-with-turned-cuffs',topArms);
// R10 hair is redrawn as overlapping tapering locks. Three-dimensional hair
// seams are stable dark wedges; narrow white reflections end before the next
// lock turns. The membranes keep their broad dull surfaces, a different material.
const hc={ink:'#887494',deep:'#9a83af',shadow:'#c4b1d8',mid:'#e6ddee',pale:'#f3edf8',light:'#fcf9ff',white:'#fffdfd'};
const hairBackR10=g('r10-tapered-back-hair',
 p('M55 59C48 64 48 77 46 88C44 100 39 107 41 118C43 126 38 135 39 145Q39.2 151.5 36.6 155.5L39.4 154.4Q38.7 158 35.8 160.9Q41.9 158.6 44.2 154Q45.7 151.3 45.8 148.5Q47.1 154.2 43.2 161.8Q50.2 158.1 52.2 151.6Q53.4 147.9 53 143.5L55 142C53 132 59 124 59 113Q60 101 56 90L63 77Z',hc.mid,hc.ink,.65)+
 p('M83 57C91 61 92 73 93 82C96 94 100 98 99 111C98 119 105 124 104 133Q103.8 140.3 107 144.5L111.1 147.7Q108.7 148.2 106 146.8L106.8 150.1Q104.5 149.8 103.1 147.7Q104.8 155.6 99.8 162Q101.5 155.4 98.5 150.1L97 145C93 139 97 132 93 124C87 115 89 106 87 97L78 77Z',hc.mid,hc.ink,.65)+
 // Left locks overlap in a descending fan, with unequal pointed ends.
 p('M52 68Q50 83 47 94Q41 108 44 119Q47 130 42 139Q40 145 42 150L40 154Q47 150 46 143Q44 136 49 127Q53 119 49 108Q47 101 52 89L56 75Z',hc.pale)+
 p('M55 82Q51 95 53 107Q56 118 51 128Q47 136 49 143L47 151Q53 147 52 141Q50 134 55 125Q60 115 56 102Z',hc.shadow)+
 p('M49 89Q44 101 45 111L47 117L46 110Q45 103 50 95Z',hc.light)+
 p('M44 122Q45 129 42 135L41 141L42 138Q47 131 46 126Z',hc.light)+
 p('M52 104Q54 112 52 118L50 123L51 119Q52 112 51 108Z',hc.light)+
 p('M54 126Q50 134 51 141L52 145L51 147Q55 143 53 138L54 130Z',hc.pale)+
 // Firm narrow seams separate the fibres; no repeated full S-shaped white rim.
 p('M51 82Q48 94 48 102L49 105L49 100Q49 91 53 85Z',hc.deep)+
 p('M46 112Q49 120 46 127L44 132L45 127Q47 121 45 117Z',hc.deep)+
 p('M54 114Q56 121 52 128L51 132L54 128Q58 121 55 117Z',hc.deep)+
 p('M48 141Q49 148 45 153L44 156Q50 152 50 146Z',hc.deep)+
 // Right locks fan behind the shoulder and end in several free forked tips.
 p('M87 69Q88 82 93 93Q97 103 95 111Q93 120 100 128Q102 133 100 138Q99 144 103 148L105 151Q102 144 103 139Q107 130 100 121Q96 116 98 108Q101 98 95 88L91 74Z',hc.pale)+
 p('M88 86Q93 98 91 107Q89 116 95 124Q99 130 97 136Q95 143 100 149L101 155L99 151Q93 145 95 137Q97 131 92 123Q86 113 89 104Z',hc.shadow)+
 p('M93 92Q97 101 95 107L95 112L94 108Q95 102 92 97Z',hc.light)+
 p('M97 117Q100 120 102 124L103 128L102 130Q102 124 98 122Z',hc.light)+
 p('M98 134Q97 140 100 145L102 147L102 149Q96 145 96 140Z',hc.light)+
 p('M90 91Q94 100 92 106L91 111L91 107Q93 101 89 96Z',hc.deep)+
 p('M96 113Q95 118 99 124L100 127L98 125Q93 119 94 115Z',hc.deep)+
 p('M101 128Q104 135 101 140L101 143L100 141Q102 135 100 131Z',hc.deep)+
 l('M49 98L48 102M46 108L46 112M45 124L45 127M43 138L43 141M52 113L52 116M51 131L50 134M94 98L95 101M96 107L95 110M98 120L100 123M99 138L99 141',hc.white,.6));
const silverCrown=g('silver-crown-and-temple-locks',
 p('M50 68C49 59 52 52 57.5 48.2Q63.6 43.6 68.7 46.2Q74.1 44.3 80.1 47Q87.3 49.7 89 57.8Q90.3 63.7 87.9 73.8Q85.1 73.6 83.3 69.3L81.5 63.8L79.2 65.3L80.1 61.5Q76.8 65.6 78.4 68Q75.9 67.5 74.3 64.2L73.1 60.8Q73.1 65.9 75.5 68.3Q71.9 67.8 69.8 63.9L68.3 60.4Q68.6 65.6 71 69.1Q69 70.1 66.7 67.1Q65.4 65.2 65.1 62.6Q63.7 68 59.4 70.4L56.7 71.9L57.6 68.3Q55.6 72.6 51.4 74.5Z',hc.mid,hc.ink,.65)+
 // Wide foreground sweep. The lit belly narrows where the lock turns under.
 p('M67.6 47Q61.8 45.8 57.4 50.8Q52.6 55.3 52.1 62.5L52 67.7Q54.7 66.2 55.6 61Q57.2 53.7 63.4 50.6Z',hc.pale)+
 p('M65.7 48.2Q60.1 52.6 59.1 58.3Q58.2 65 55.3 69.4L57.8 68.2Q60 65.8 61.2 60.2Q62.4 54.1 65.7 48.2Z',hc.shadow)+
 p('M64.5 50.8Q61.7 55.2 61.3 60.2Q60.8 64.7 58 68.1L59.4 68Q62.6 64.8 63.1 59.2Q63.8 55 64.5 50.8Z',hc.deep)+
 p('M61.1 49.9Q56.5 52.8 54.6 57.6L53.9 60.3Q56.3 56.2 58.4 54.8L60.3 52Z',hc.light)+
 p('M58.5 55.2Q56.5 57.3 55.7 60.8L55.4 62.7Q57.6 60.3 58.6 56.9Z','#eee5f3')+
 // The central lock folds through two dark valleys. Its ends stay uneven.
 p('M67.8 47.4Q64.4 51.7 64.6 56.9Q65.2 62.9 68.6 66.6L69.5 67.3Q67.8 64.2 67.4 61.1Q65.7 55.1 67.8 47.4Z',hc.deep)+
 p('M69 48.7Q66.7 53.4 68.2 58.6Q69.8 64.1 73 66.8L72.5 65Q70.6 62.2 70 58.1Q68.8 53.8 70.8 49.7Z',hc.light)+
 p('M71.1 47.9Q70.2 52.4 71.2 56.7Q72.4 61.1 75.6 64.6L76.9 65.6Q74.4 62.2 73.4 58.4Q71.9 53.5 71.1 47.9Z',hc.shadow)+
 p('M73 48.4Q78.1 49.2 81.6 54.2Q83.6 57.3 82.6 61.4L81.1 61.9Q81.4 56.5 77.1 53.4Z',hc.pale)+
 // The far sweep has its own crest and shaded temple return.
 p('M72.8 46.9Q80.8 47.7 84.3 54.2Q86.7 58.6 86.4 64.1L87.5 67.9Q88.6 63.4 87.9 58.7Q86 50.2 78.3 48Z',hc.shadow)+
 p('M75 48.9Q79 49.4 82.1 52.7L83.4 55.4L81.2 53.9Q79 51.3 76 50.5Z',hc.light)+
 p('M83.5 57.4Q85.6 60.4 85.6 64.3L87.3 70.6L85.2 68.8Q83.2 64.6 83.5 57.4Z',hc.deep)+
 p('M85 57.2Q86.6 59.8 86.5 63.1L86.2 64.6Q85.7 60.5 85 57.2Z',hc.light)+
 l('M62.8 48.3Q60.4 48.9 58.7 50.5M69.1 51.9Q68.7 55.2 70 58.4M76.6 50.9L79.8 53.2',hc.white,.86)+
 l('M63.7 56.2Q62.8 59.7 62.4 62.2M67.5 59.8L68.9 63.3M74.7 58.7L76.6 61.2M80.5 55.2L82 57.6',hc.shadow,.7)+
 // The near temple lock bends toward the cheek, then recedes behind the jaw.
 p('M52.2 66.9C49.4 70.6 48.9 76.4 50.8 81.4Q54.3 88.6 51 94L48 102.5Q48.3 97.9 49.4 93.5Q51.2 87.4 48.9 81.8C46.9 76.4 48.1 70.8 51.3 67.1Z',hc.pale,hc.ink,.58)+
 p('M53.1 68.7C51.3 71.3 51.2 75.4 53.2 78.6L54.7 81.5L53.5 81.4Q50.3 79.3 50 75.9Q49.5 72.2 52 69.1Z',hc.pale,hc.ink,.55)+
 p('M50.7 72.1Q50 76.1 52 79L52.2 79.5L51.4 79.8Q49.5 77.8 49.6 75Z',hc.shadow)+
 p('M50.2 82Q53.4 87.1 51.5 91.5L50.6 94.3Q51.4 90.8 51.2 88.3Z',hc.shadow)+
 l('M51.3 70.7L50.9 72.3','#eee5f3',.8)+
 p('M82 66Q83 76 88 82Q92 88 89 94L87 99Q86 96 88 91Q89 86 84 83Q80 77 79 70Z',hc.pale,hc.ink,.55)+
 p('M82.3 71.7Q84.3 78.6 87.9 82.6Q92.2 88.3 89 93L87.9 95.4L89 90.7Q90.2 87 85.6 83.7Q82.5 81 81.4 76.6Z',hc.shadow)+
 l('M84.7 77.7Q85.9 80.4 87.2 81.4',hc.light,.75));

// Fine strands are drawn along each new lock. The rejected donor-coordinate
// trial is retained in revision-10; it broke the flow and is not production.
const backFibresR10=g('r10-back-fibre-direction',
 l('M51 79Q49 89 46 97Q43 104 44 111M52 91Q49 100 50 106M53 109Q55 115 52 122L49 127M46 130Q43 136 43 141M46 145Q46 150 42 154M90 83Q92 91 95 98Q97 104 95 109M93 113Q92 118 96 123L100 128M99 132Q97 138 100 143L103 146',hc.deep,.7)+
 l('M49 83L48 89M46 98Q44 103 45 107M46 114L47 119M51 111Q53 116 51 120M49 126L47 130M43 138L43 143M91 88L93 93M95 99L96 103M94 115L95 119M98 122L100 126M98 136L99 140',hc.white,.85)+
 l('M54 91Q52 98 54 104M42 114Q44 120 42 125M49 135Q47 140 48 145M88 98Q91 104 90 110M101 128L102 133M103 143L106 147',hc.shadow,.7)+
 l('M48 88L47 93M44 102L43 107M45 116L45 120M42 132L41 137M45 145L44 150M54 101L55 106M54 118L53 122M52 130L51 135M92 88L94 93M96 101L97 106M97 120L99 124M102 132L102 137M101 144L103 147',hc.shadow,.6));
// R12 local material study: real violet long-hair pigment turns are converted
// to silver/lavender inside the authored rear locks. All target alpha, normal
// silhouette and parting remain ours. This remains AI-derived, never native100.
async function rearHairMaterialR12(markup){
 const target=await sharp(Buffer.from(doc(markup))).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const donor=await sharp(classicSource('front-hair/炫紫飘逸长发.gif')).ensureAlpha().raw().toBuffer();
 const original=Buffer.from(target.data),at=(x,y)=>(y*140+x)*4;
 const stops=[[18,[129,113,144]],[29,[156,135,176]],[45,[192,172,212]],[57,[217,202,230]],[81,[233,223,243]],[121,[245,239,250]],[163,[255,253,255]]];
 const recolor=value=>{let n=1;while(n<stops.length-1&&value>stops[n][0])n++;const[a,ca]=stops[n-1],[b,cb]=stops[n],t=Math.max(0,Math.min(1,(value-a)/(b-a)));return ca.map((v,k)=>Math.round(v+(cb[k]-v)*t));};
 const patches=[{box:[40,86,59,144],sx:x=>x+2,sy:y=>78+(y-86)*.93},{box:[87,84,105,145],sx:x=>x-3,sy:y=>78+(y-84)*.95}];
 for(const patch of patches){const[l,t,r,b]=patch.box;for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){
  const i=at(x,y);if(original[i+3]<=128||[[x-1,y],[x+1,y],[x,y-1],[x,y+1]].some(([xx,yy])=>original[at(xx,yy)+3]<=128))continue;
  const sx=Math.round(patch.sx(x)),sy=Math.round(patch.sy(y)),j=at(sx,sy);if(donor[j+3]<=128)continue;
  const support=[[sx-1,sy],[sx+1,sy],[sx,sy-1],[sx,sy+1]].filter(([xx,yy])=>donor[at(xx,yy)+3]>128).length;if(support<3)continue;
  const value=.2126*donor[j]+.7152*donor[j+1]+.0722*donor[j+2],rgb=recolor(value);
  const edge=Math.min(x-l+1,r-x+1,y-t+1,b-y+1),weight=edge>1?1:.7;
  for(let c=0;c<3;c++)target.data[i+c]=Math.round(original[i+c]*(1-weight)+rgb[c]*weight);
 }}
 const svg=await toPixelSvg(await sharp(target.data,{raw:target.info}).png().toBuffer(),{title:'GPT R12 AI-derived local violet-hair material study; authored rear-lock alpha retained, full tonal steps'});
 return g('r12-rear-lock-material',svg.replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,''));
}
const rearTipTurnsR12=g('r12-varying-tipped-lock-turns',
 p('M44.8 145.1Q45.8 152 41.3 157L43.6 155.7Q47.5 151.1 46.3 147.2Z','#ad94c1')+
 p('M50.9 145.2Q52 151 48.6 156.4L47.4 158Q50.1 154 49.8 149Z','#f4edf9')+
 p('M100.8 142Q103.2 149.2 102.2 155.2L100.5 159.5Q102.1 152.5 98.9 146.7Z','#b59dca')+
 p('M103.4 144.9L105.9 148.8L106.8 149.4L105 147.7L103.7 145.5Z','#efe5f7'));
// The main overlap valleys remain readable at native size. These are a few
// changing-width surfaces belonging to whole locks, not evenly sprinkled white
// dashes, uniformly thick outlines, or a softened blend of pale layers.
const rearValleysR12=g('r12-clear-layered-rear-valleys',
 p('M51.2 88.8C47.6 97.8 47 104.8 49.2 111.2Q51 117.8 47.5 124.6L44.1 131Q48.7 126.8 50.8 120.9Q53.5 113.9 50.9 107.1Q49.1 100 52.4 93Z','#9d83b3')+
 p('M53.4 99.7Q55.5 108.8 53.6 115.1L51 122.3Q55.7 116.9 55.7 111.2Q55.3 104.1 53.4 99.7Z','#c2add9')+
 p('M45 132.8Q43.4 139.7 45 145.7Q46.1 151 41.4 157.1L43.4 155.7Q48.5 150.6 46.6 143.1Q45.4 138.4 46.2 135.6Z','#a48bba')+
 p('M91.3 87.2Q95.1 97 94.3 104.8Q92.6 112.3 96.4 118.4L100.7 125.1Q99.1 119.1 97.1 114.9Q94.5 109.3 96.3 102.3Q97.1 95.7 93.3 91.2Z','#a58bb8')+
 p('M100.8 128Q103.6 133.6 100.8 140L100.3 145Q102 150.6 101.1 155.7L100.2 159.2Q104 154.7 103 148.8L102 143.8Q105 137.2 103.2 132Z','#aa90c1'));

// The broad-plane trial flattened the real native fine pigment study. Retain
// its local strand detail, but repair the specific topology of the target
// locks: stable valley, occluded root and highlights ending before that valley.
const rearRepairsR14=g('r14-rear-fine-layer-repairs',
 p('M50.4 83.2Q49.1 92 47.3 99.3Q45.9 105 48.4 112.2Q50.3 119 46.2 126.8L43.3 133.5Q47 129.8 49.1 124Q51.9 117.4 49.6 110.7Q47.8 105 49.3 98.6Q51.6 90.4 50.4 83.2Z','#b59bc9')+
 p('M47.9 99.2Q46.5 105.1 48.7 111.6L49.5 117.4L48.2 120Q48.8 114.8 47.1 110.6Q45.9 106.2 47.9 99.2Z','#c3acd8')+
 p('M48.5 85.3L50.4 80.7L51.3 84L49.7 89.4Z','#88719e')+
 p('M53.5 97.1Q55.3 103.2 55.9 110.4L54.6 114.6L53.8 108.5L52.8 103.4Z','#a38ab9')+
 p('M43.5 119.1Q46.9 120.9 46 124.3L44.8 127.4L44.5 124.5L42.8 122.1Z','#9b81af')+
 p('M43 131.6Q42 138.1 43.4 144.4Q44.7 150.9 39.5 157.4L41.7 156.2Q47.3 150.7 45 143.5Q43.4 138 44.1 135Z','#a48bb9')+
 p('M46.1 135Q48.7 133.2 49.6 129.8L48.9 135.6L47.2 140.2Z','#b69bc9')+
 p('M89.9 84.3Q91.1 91.8 94.3 98.7Q96 103.8 93.8 110.8Q92.5 116.7 97.1 122.4L100.2 127.4L98.8 121.3Q94.6 115.1 95.8 109.7Q98.4 101.4 94.8 94.9Q92.5 89.6 89.9 84.3Z','#b39aca')+
 p('M90.2 81.1L92.2 84.3L93.3 89.9L91.3 88.9Z','#8a72a0')+
 p('M93.7 109.5L95.4 113L94.2 116.7L92.4 114.4Z','#8b71a0')+
 p('M99.2 125.2Q104.2 131.1 101.1 138.9Q99.5 143.6 102.4 148.1L103.1 153.3L101.1 158Q101.9 150.5 99.7 146.5Q97.9 141.9 100.3 136.7Q102.1 131.7 99.2 125.2Z','#a58bba')+
 p('M100.2 128.6L102.2 130.6L102.3 133.7L101.1 133.3Z','#8d72a4')+
 // Correct only the formerly crossing bright patches with an actual turn face.
 p('M43.1 113.8L44.8 115.5L45 118.8L43.3 117.2Z','#c8b4dc')+
 p('M50.7 120.6L52.5 118.8L53.7 117.8L52.8 121.2L51.1 124.6Z','#d3bfe5')+
 p('M96.6 118.1L99.6 121.2L100.4 124.8L98.3 123.2Z','#cab5df')+
 p('M99.6 137.3L100.2 141.3L102 144L101.5 146.1L99.2 143.6Z','#d1bee3')+
 // Short narrow peaks belong to the outward plane, separate from its seam.
 l('M46.1 99.4L44.8 103.3L45 106M43.5 125.5L42.1 129.7M43.3 146.5L43.2 149M53.1 110.3L53.5 113.5M92.7 96.5L94.1 100.2M95.7 118.9L97.1 121M99.2 136.9L99.8 139.2', '#f5eafa',.65)+
 p('M49.2 90.4Q46.8 101 48.3 108.5Q51.5 117.9 47.7 124.4L45.9 127.8Q48.3 121.4 48.6 117.3Q48.9 112.2 47.4 108.7Q45.7 101.5 49.2 90.4Z','#9c82b2')+
 p('M92.2 90.4Q96.6 100.2 94.8 107.4Q92.7 114.8 97.8 121.8L99 124.7Q92 117.2 93.4 111Q95.8 101.9 92.2 90.4Z','#9d82b3'));

// Each waist lock catches light on its outer turn, then recedes behind the
// sleeve. The two locks face the light at different heights.
const waistRearLocks=g('waist-lock-turns',
 p('M49.2 86.3Q49.6 91.2 46.9 97.3C44.3 103.1 42.3 108.8 43.1 114.7Q43.6 120.2 45.4 123.5L44.5 127.8Q42.3 124 41.9 118.6C40.5 111.8 41.3 106.8 43.7 101.3Q47.4 93.4 49.2 86.3Z','#e7dcf1')+
 p('M50.6 92.1Q47.7 99.4 47.8 104.8C47.6 110 50.2 114.1 48.4 119.7Q47.3 124.2 44.8 128.7L45.5 124.4Q48.1 119.4 47.2 114Q45.8 109.3 46.3 105.2Q46.6 99.4 50.6 92.1Z','#8b73a2')+
 p('M44.7 102.6Q44.2 105.8 43.7 107.7L43.1 108Q43 105.9 44.7 102.6Z','#f9f0fb')+
 p('M43.8 112.9Q44.5 115.2 45 117.7L43.8 117.1Q43.1 115.5 43.8 112.9Z','#d8c9e4')+
 p('M44.9 125.5Q44.5 130.8 42.6 135.7Q41.2 140.2 42.6 146L40.9 146Q39.4 141.9 40.8 136.9Q42.1 132.7 44.9 125.5Z','#f3eaf8')+
 p('M47.8 128.3Q44.2 135.1 45.2 140.8L46.6 145.5L45.1 146.2Q42.9 141.8 43.9 136.4Q44.8 132 47.8 128.3Z','#967dad')+
 p('M90.7 86.4Q94.5 91.5 96.6 98.2L96.3 99.7L95.3 98.8Q92.7 92.4 90.7 86.4Z','#eee4f5')+
 p('M96.2 101.1Q98.6 105.6 96.4 110.1L95.4 108.7Q96.8 105.1 96.2 101.1Z','#d8c9e7')+
 p('M89.8 91.6Q93.3 97.6 92.9 104.1Q92.4 107.6 93.2 111.1L91.8 112Q89.8 108.6 91.1 103.4Q91.8 98.1 89.8 91.6Z','#8b73a2')+
 p('M96.2 116.2Q99.4 120.4 101.4 124.5L101.7 126.1L100.6 125.3Q98.7 121.2 96.2 116.2Z','#d0bfdf')+
 p('M102.1 128.8Q104.1 132.2 102.6 138.3Q102.1 141.9 104.3 145.3L103.1 146Q100.4 142.6 101.3 138Q102.6 133.1 102.1 128.8Z','#e1d4ed')+
 p('M94.8 117.9Q96.5 122.1 99.2 126.1Q101.6 130.6 100.3 135.7L99.9 138.7L98.6 137.1Q100.3 132.4 97.9 128.1Q95.2 124.5 94.1 121.1Z','#8b73a2')+
 p('M101 125.7Q102.8 127.6 103 129.1L102.7 130.1Q102.1 128.1 101 125.7Z','#e9ddf1')+
 p('M102.6 138.8Q102.6 141.9 104.4 145L103.5 145.6Q101.5 142.7 102.6 138.8Z','#fffaff'));
const repairedRearLocks=await surfacePaint('r14-root-valley-repairs',await surfacePaint('r12-clear-rear-hair',await rearHairMaterialR12(await materialPlane('r12-hair-back-base',hairBackR10+backFibresR10+rearTipTurnsR12)),rearValleysR12),rearRepairsR14);
// The outward faces catch reflected colour. The curls turn into shadow at
// the left shoulder and recede farther where the opposite sleeve overlaps.
const shadedRearHairEdge=g('receding-shoulder-wave-edges',
 p('M48.1 81.6Q47.5 88.8 44.7 96.2L43.2 98.7Q44.4 93.6 46.1 89Z','#83718f')+
 p('M43.5 100.7Q41.1 107.5 42.1 114.3L43.4 118.1L41.4 116.1Q39.3 108.9 43.5 100.7Z','#7b688c')+
 p('M41.9 103.5Q43.2 103.7 42.6 108.1L42.5 111.8Q41.7 109.3 41.9 103.5Z','#aa98b9')+
 // The lock alongside the chest leaves its narrow highlight before its
 // lower wave divides. The short fork follows the shoulder-side valley.
 p('M45.7 104.4Q45.9 108.6 44.6 111.1L43.5 111.9Q44.3 109.3 44.5 106.5Z','#b2a0c4')+
 p('M47.3 112.6Q47.5 116.2 46 119.3Q45.3 121 44.7 123.8L44.2 124.7Q44.1 121.1 45.2 118.8Q46.4 116.4 47.3 112.6Z','#826c99')+
 p('M46 118h1v1h-1ZM45 120h1v1h-1ZM44 122h1v1h-1Z','#a895bd')+
 p('M44 113h1v1h-1ZM44 114h1v1h-1ZM45 116h1v1h-1Z','#e1d3ea')+
 p('M42.6 129.2Q40.3 135.4 40.3 143.2L41.1 146.1L39.2 145.2Q38.4 138.2 42.6 129.2Z','#82708e')+
 p('M41.1 151.8Q40.9 155.8 37 159.5L38.1 157.1Q39 154.6 39.1 153.6Z','#8d7c9e')+
 // At the neck two locks turn in different directions toward the shoulder.
 p('M87.5 86.2Q89 89.1 89.3 92.3Q89.6 95.3 88.8 98.1L88 98.8Q88.4 95.1 87.8 93.4L87.3 90.1Z','#ac98bf')+
 p('M89.7 88.2Q91.7 91.9 91 95.1L90.4 97.9L89.7 96.7Q90.6 93 89.7 88.2Z','#8f7ca8')+
 p('M88 88h1v2h-1ZM89 90h1v1h-1ZM88 94h1v1h-1Z','#f2e8f6')+
 p('M89 88h1v1h-1ZM88 91h1v1h-1ZM89 94h1v2h-1ZM88 97h1v1h-1Z','#c8b7da')+
 p('M96.6 102.8Q98.1 106.7 97.5 110.2Q97.7 113.2 99.3 116.7L97.6 116.2Q95.9 112.5 96.2 109.2Q97 106 96.6 102.8Z','#bdabcf')+
 p('M97.5 115.5Q99.4 119.6 102 121.8L102.3 124.4Q99.4 121.5 98.4 118.8Z','#b5a1c8')+
 p('M100.6 121.3Q103.7 124 104.2 128.5L103.1 129Q102.6 125.3 100.6 121.3Z','#c6b5d9')+
 // The inner lock turns into the sleeve and divides before the pale crest.
 p('M93.9 115.8Q95.2 119.2 97.5 122.1Q99.3 124.1 99.8 127.8L99.3 129.2Q98.3 125 96.7 123.3Q94.7 120.6 93.9 115.8Z','#7d6a98')+
 p('M97.5 122.2Q99.8 123.2 100.6 125.6L101 127.4L100.1 126.5Q99.2 124.1 97.5 122.2Z','#a18ab8')+
 p('M99 121h1v1h-1ZM100 122h1v1h-1ZM101 124h1v1h-1Z','#dccbe8')+
 p('M98 121h1v1h-1ZM99 122h1v1h-1ZM100 124h1v1h-1Z','#b7a2cc'));
const remadeHairBack=await surfacePaint('silver-waist-locks',repairedRearLocks,[waistRearLocks,shadedRearHairEdge]);

const shadedCrownEdge=g('shaded-crown-and-temple-turn',
 p('M54.8 50.2Q51.6 53.3 51.2 57.1L50.2 60.9L49.1 63Q49.1 55.2 54.8 50.2Z','#7a6887')+
 p('M50.6 62.2Q49.9 65.1 50.7 69L50 71.5Q48.7 68 49.7 64.1Z','#8b7798')+
 p('M49.9 72.1Q49.1 76.2 50.3 79.5L51.3 81.6L49.7 80.5Q48.1 76.6 49.9 72.1Z','#7e6a8f')+
 p('M50.7 83.4Q52.8 87.1 51.6 90.7L50.3 93.8Q51 90.8 50.7 87.3Z','#907d9f')+
 // The cheek-side wave catches light on either side of its recessed bend.
 p('M49.7 81.6Q51.5 82.7 52 85.3Q52.3 87.5 51.2 89.9L50.5 90.7Q51.4 87.5 50.6 85.6L49.5 83.1Z','#917ba6')+
 p('M49 80h1v2h-1ZM50 91h1v2h-1Z','#f3eaf7')+
 p('M50 82h1v1h-1ZM50 90h1v1h-1ZM49 93h1v1h-1Z','#c0aed1')+
 // The collar-side lock turns away at the shoulder. Its shine steps across
 // the bend and the violet underside stays in one piece behind the collar.
 p('M84.4 83.2Q88 85 88.7 87.4Q89.4 91.9 87.6 95.7L87.1 97.7Q87 94.9 88 91.1Q88.7 87.3 84.4 83.2Z','#8a759f')+
 p('M84 82h1v1h-1ZM85 83h1v1h-1ZM86 84h1v1h-1Z','#f3eaf8')+
 p('M85 82h1v1h-1ZM86 83h1v1h-1ZM87 85h1v1h-1ZM88 90h1v1h-1ZM87 94h1v1h-1Z','#c5b4d7')+
 p('M89 89h1v1h-1ZM88 91h1v1h-1Z','#ded0ea'));
const remadeHairFront=await surfacePaint('silver-crown-edge-turns',await materialPlane('silver-crown-and-temples-final',silverCrown),shadedCrownEdge);

const backMaterials=await materialSteps('back-final',await surfacePaint('back-membranes',await materialPlane('back-base',wingTail+wingStructure),membranePigments+tailOcclusion+scales+wingR6),['#6f617e','#877398','#8f76a6','#9985b2','#af95c5','#b7a6ce','#c8b3d8','#d9c9e9','#eae2f3','#f4effa','#fffdfd']);
// The wing face stays dull above the tail. The root is recessed beneath the
// hair, with the next scale face turning along the same continuous curve.
const wingAndTailTurns=g('wing-and-tail-depth-under-the-drape',
 p('M103.9 125.7Q110.2 125.1 116.8 133.6L118.3 136.3Q112.4 131.6 106.4 131.5L104.5 130.2Z','#b3a4c8')+
 p('M80.6 129.2C88.1 130.5 94.4 135.7 99.4 140.4L98.9 143.6Q90.8 136.7 82 134.6Z','#786785')+
 p('M84.8 134.9Q93.9 138.4 100.5 145.7Q104.2 149.4 106.1 154L103.4 152.2Q97.1 144.5 90.3 141.2L85.4 138.4Z','#aa96bd')+
 p('M104.2 145.5Q106.1 146.7 108.6 143.8Q108.3 146.3 107 148.1L105.8 150.4L104.2 148.5Z','#9c87ae')+
 p('M106.5 148.4C113 153.8 117.1 161.9 117.8 169.8Q118.5 175.2 117.2 180.4L115.8 178.7Q117.1 169.4 112.9 160.6Q110.2 154.8 105.6 150.8Z','#857398')+
 p('M103.1 151.6C108.2 155.2 112.3 161.8 113.5 168.7Q115.2 178 111.4 185.6L111 183.4Q113.8 176.5 111.9 168.9Q110.4 161.7 106.3 157.3Z','#c1afd2'));
const remadeBack=await surfacePaint('wing-and-tail-edge-pigments',backMaterials,wingAndTailTurns);
const remadeHeadwear=await materialPlane('headwear-final',headwear+hornStructure);
// Retain authored local contact geometry, but bind it to this actual changed
// garment PNG and the current native partition. The interface renderer still
// checks every contact pixel and support, so this never bypasses validation.
const sha=buffer=>createHash('sha256').update(buffer).digest('hex');
const nativeReview=JSON.parse(await readFile(new URL('../../ai-workspace/runtime/assets-classic/native-review.json',import.meta.url),'utf8'));
const nativeWaistShadows={
 'native-lower-2':['#8a4500','#af5d0b'],
 'native-lower-5':['#5a6289','#7886b1'],
 'native-lower-14':['#151133','#302c4d'],
 'native-lower-15':['#263067','#333e7d'],
};
const slitContactRegions=[[59,145,6,7],[57,153,9,8],[56,163,11,3],[51,150,1,3]];
const nativeSlitShadows={
 'native-lower-1':p('M62 145h1v1h-1ZM61 148h1v1h-1ZM59 153h1v1h-1ZM65 154h1v1h-1Z','#fdc68f')+
  p('M62 146h1v1h-1ZM59 154h1v1h-1ZM65 155h1v1h-1Z','#fbdabb'),
 'native-lower-3':p('M62 145h1v1h-1ZM60 150h1v1h-1ZM57 159h1v1h-1Z','#eb9a4a')+
  p('M62 146h1v1h-1ZM60 151h1v1h-1Z','#fdb773'),
 'native-lower-7':p('M51 150h1v1h-1ZM62 145h1v1h-1Z','#b5c6dd')+
  p('M51 151h1v1h-1ZM62 146h1v1h-1ZM59 153h1v1h-1Z','#cad5eb')+
  p('M59 154h1v1h-1Z','#dce4f3'),
 'native-lower-8':p('M60 150h1v1h-1ZM65 154h1v1h-1Z','#feb66f')+
  p('M60 151h1v1h-1ZM58 156h1v1h-1Z','#fdc58e'),
 'native-lower-11':p('M59 153h1v1h-1ZM65 154h1v1h-1Z','#fcb46d')+
  p('M59 154h1v1h-1ZM58 156h1v1h-1Z','#fdc68f')+
  p('M58 157h1v1h-1Z','#fbdabb'),
 'native-lower-13':p('M64 149h1v1h-1ZM65 154h1v1h-1ZM66 164h1v1h-1Z','#fdc68f')+
  p('M64 150h1v1h-1ZM65 155h1v1h-1ZM66 165h1v1h-1Z','#fbdabb'),
 'native-lower-14':p('M64 149h1v1h-1ZM66 164h1v1h-1ZM69 176h1v1h-1Z','#ce7628')+
  p('M64 150h1v1h-1ZM65 154h1v1h-1ZM69 177h1v1h-1Z','#e69b52')+
  p('M65 155h1v1h-1Z','#fbb367')+
  p('M66 166h1v1h-1ZM67 169h1v1h-1Z','#5f4040'),
 'native-lower-15':p('M64 149h1v1h-1ZM59 153h1v1h-1Z','#263067')+
  p('M65 154h1v1h-1ZM59 154h1v1h-1Z','#333e7d')+
  p('M65 155h1v1h-1Z','#4d568a'),
};
async function reboundContacts(filename,slot,markup){
 const records=JSON.parse(await readFile(new URL('./inputs/gpt/'+filename,import.meta.url),'utf8'));
 const png=await sharp(Buffer.from(doc(group('gpt-'+slot,markup)))).png().toBuffer();
 for(const[key,record]of Object.entries(records)){
  const native=nativeReview.items.find(i=>i.slot===(slot==='bottom'?'legs':'bottom')&&i.nativePartition?.sourceKey===key)?.nativePartition;
  if(!native)continue;
  const slitShadow=slot==='bottom'&&nativeSlitShadows[key];
  if(slitShadow&&record.enabled){
   record.regions=slitContactRegions;
   record.contactSvg='<g shape-rendering="crispEdges">'+slitShadow+'</g>';
   if(key==='native-lower-14'){
    // The raised shoe and the planted shin meet different heights of the slit.
    record.regions=[[64,149,2,7],[66,164,2,7],[69,176,1,2]];
    record.palette=['#ce7628','#e69b52','#fbb367','#5f4040'];
   }
  }
  const waistShadow=slot==='top-body'&&nativeWaistShadows[key];
  if(waistShadow&&record.enabled){
   const [dark,turn]=waistShadow;
   // The dipped satin hem casts short clusters in the native fabric colours.
   record.palette=waistShadow;
   record.contactSvg='<g shape-rendering="crispEdges">'+
    p('M60 126h1v1h-1ZM68 129h2v1h-2ZM76 127h1v1h-1Z',dark)+
    p('M61 127h1v1h-1ZM70 129h1v1h-1ZM75 128h1v1h-1Z',turn)+'</g>';
  }
  record.inputs=(slot==='bottom'?contactInterfaceInputs:upperContactInputs)(sha(png),native);
  record.inputDigest=sha(Buffer.from(contactInputKey(record.inputs)));
  record.author=slot==='bottom'
   ?'remake_gpt · authored skirt contact bound to current skirt and native source'
   :'remake_gpt · authored bodice contact with current satin and native colours';
 }
 return records;
}
const nativeLegInterfaces=await reboundContacts('authored-contact.json','bottom',remadeBottom);
const nativeBottomTopContacts=await reboundContacts('authored-top-contact.json','top-body',remadeTopBody);

export const remake={
 id:'gpt',label:'银缎云使 · 抚胸托云',
 references:[
  'ai-reference/gpt/standard.jpg','ai-reference/gpt/README.md','ai-reference/gpt/a-pose.png','ai-reference/gpt/A-POSE.md',
  'qq-show-classic/top/default.gif','qq-show-classic/bottom/default.gif',
  'qq-show-classic/makeup/default.png','qq-show-classic/back-hair/default.gif','qq-show-classic/front-hair/default.gif',
  'qq-show-classic/outfit/白色吊带开衩长礼裙.gif','qq-show-classic/front-hair/白金蝴蝶结波浪长发.gif',
  'qq-show-classic/outfit/缎面白色礼服套装.gif','qq-show-classic/front-hair/白金中分卷长发.gif','qq-show-classic/wings/天使恶魔.gif',
  'ai-girls-atlas/characters/gpt/README.md','ai-girls-atlas/docs/10-variant-guide.md',
  'LLM-show-classic/results/user-selected/gpt/face-design.svg',
  'qq-show-classic/outfit/白色天使套装.gif','qq-show-classic/top/斜肩红色毛衣.gif',
  'qq-show-classic/front-hair/炫紫飘逸长发.gif','qq-show-classic/front-hair/深紫色斜马尾长发.gif','qq-show-classic/makeup/罗兰.gif',
 ],
 analysis:{
  pose:'胸廓朝画面右转，腰腹回到偏左的近胯。画面左手抬到领边，肘沉在腕下；画面右肘下沉，前臂斜向外上，掌心朝上承接浮云。近腿从开衩处露出并跨前，裙内后腿由鞋尖和体块图推定。',
  classic:'以原生140×226像素、default皮肤和白色礼装为参照。以同组肩峰、肘转面和腕掌重新连接裸露皮肤与两侧袖口，保留default大腿接口和承重腿，以R04作掌块和归并指群的像素参照。胸衣与裙片共享白缎的象牙白主面和冷紫灰谷。',
  construction:'头和前后发沿用x=70配准，在其两侧重画成对龙角。尾根从髋后进入翼与袖后方，鳞片沿单尾曲线收窄。素体与衣装共用两臂，前后景分别裁出；白缎衣料的主谷、亮面和翻边按本角色腰胯、开衩和裙摆绘制，接口沿兼容的原生部件位置着色。',
  version:'固定ZipZipPipe normal / Pixiv148186519 p03；白紫色调、白长发、龙角翼尾、银白开衩礼服。排除Image2黑龙娘、Codex、school-op人类耳绿领结、JAdpp/ApprenTice再设计和GPT-6 Astra后期差分。',
  revision:'标准立绘体块第20轮：扶胸腕向肘补短暖暗面，垂袖冷色回折与脸侧两段银光错开，拖摆双色像素簇沿回卷斜转。',
 },
 landmarks:{head:[70,69],neck:[70,89],leftShoulder:[56.5,96],leftElbow:[50.7,114.8],leftWrist:[60,102],rightShoulder:[82.8,95.5],rightElbow:[91.6,114.9],rightWrist:[106.5,108.3],waist:[68.3,120],hip:[67.8,132],leftKnee:[62,161],rightKnee:[75,162],leftAnkle:[53,197],rightAnkle:[76,193],floor:213},
 body,
 nativeLegInterfaces,
 nativeBottomTopContacts,
 layers:{'hair-back':remadeHairBack,legs:remadeLegs,bottom:remadeBottom,'top-body':remadeTopBody,face,'hair-front':remadeHairFront,headwear:remadeHeadwear,'top-arms':remadeTopArms,prop:pixelCloud,back:remadeBack},
};

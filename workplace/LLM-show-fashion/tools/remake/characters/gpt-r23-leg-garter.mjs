import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {path as p,line as l,group as g} from '../../fashion-brushwork.mjs';
import {wrap,namespace} from '../../fashion-character.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const n=v=>Math.round(v*1000)/1000;

// Sample the real front-leg alpha, not a generic leg or garment silhouette.
// Hip/knee anchors locate the two original thigh bands; actual skin crossings
// determine their width, local axis and side compression in each pose.
export async function gptR23LegGarter(leg,{pose='standard',hip=[62.7,118],knee=[60.5,148]}={}){
 const key='gpt-r23-'+pose+'-wrapped-thigh-bands';
 const scale=4,{data,info}=await sharp(Buffer.from(wrap(leg)),{density:72*scale}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const alpha=(x,y)=>{const px=Math.round(x*scale),py=Math.round(y*scale);return px<0||px>=info.width||py<0||py>=info.height?0:data[(py*info.width+px)*4+3];};
 function rowCenter(y,expected){
  const runs=[];let start=null;
  for(let px=0;px<=info.width;px++){
   const visible=px<info.width&&alpha(px/scale,y)>=128;
   if(visible&&start===null)start=px;
   if(!visible&&start!==null){runs.push([(start+px-1)/(2*scale),(px-start)/scale]);start=null;}
  }
  if(!runs.length)throw Error('Missing actual thigh section '+pose+' '+y);
  return runs.sort((a,b)=>Math.abs(a[0]-expected)-Math.abs(b[0]-expected))[0][0];
 }
 function frame(t){
  const y=hip[1]+(knee[1]-hip[1])*t,expected=hip[0]+(knee[0]-hip[0])*t,cx=rowCenter(y,expected);
  const slope=(rowCenter(y+2,cx)-rowCenter(y-2,cx))/4,length=Math.hypot(1,slope),nx=1/length,ny=-slope/length;
  const reach=sign=>{let distance=0;while(distance<30&&alpha(cx+nx*distance*sign,y+ny*distance*sign)>=128)distance+=.125;return distance-.2;};
  const a=reach(-1),b=reach(1),shift=(b-a)/2;
  return {cx:cx+nx*shift,cy:y+ny*shift,nx,ny,tx:-ny,ty:nx,r:(a+b)/2};
 }
 const frames=[frame(.45),frame(.76)],parts=[];
 for(const [index,f]of frames.entries()){
  const r=f.r,x=f.r*.18,curve=n(Math.min(.85,r*.16)),left=n(-r),right=n(r);
  const band=`M${left} -.55C${n(-r*.6)} ${curve} ${n(r*.6)} ${curve} ${right} -.55L${right} .4C${n(r*.6)} ${n(curve+.94)} ${n(-r*.6)} ${n(curve+.94)} ${left} .4Z`;
  const transform=`matrix(${[f.nx,f.ny,f.tx,f.ty,f.cx,f.cy].map(n).join(' ')})`;
  const face=index?'M0 -2.8L1.6 -.35L0 1.9L-1.6 -.35Z':'M0 -2.7L1.15 -.4L0 1.55L-1.15 -.4Z';
  const inset=index?'M0 -2.08L1.02 -.35L0 1.12L-1.02 -.35Z':'M0 -1.95L.62 -.35L0 .82L-.62 -.35Z';
  parts.push(g(key+'-'+index,
   p(`M${left} .3C${n(-r*.6)} ${n(curve+1.1)} ${n(r*.6)} ${n(curve+1.1)} ${right} .3L${right} .8C${n(r*.6)} ${n(curve+1.5)} ${n(-r*.6)} ${n(curve+1.5)} ${left} .8Z`,'#bf8e7e','none',0,'opacity=".48"')+
   p(band,'url(#'+key+'-silk)','#9077a3',.19)+
   l(`M${n(-r*.82)} -.28C${n(-r*.4)} ${n(curve+.25)} ${n(r*.3)} ${n(curve+.25)} ${n(r*.67)} -.03`,'#fffaff',.22)+
   // Narrow dark returns make the two ends turn around the skin cross-section.
   p(`M${left} -.55L${n(-r+.55)} -.07L${n(-r+.55)} 1L${left} .4Z`,'#a78db9')+
   p(`M${n(r-.5)} -.05L${right} -.55V.4L${n(r-.5)} .97Z`,'#9579a8')+
   g(key+'-diamond-'+index,p(face,'#eee5f5','#856b98',.22)+p(inset,'#cbd0e4','#a08cb5',.12)+l('M0 -1.8L-.5 -.45L0 .8','#fffaff',.24),`translate(${n(x)} ${n(curve-.05)})`),transform));
  if(index){
   // The pendant is gravity-aligned in stage space, independently of thigh tilt.
   const px=f.cx+f.nx*x+f.tx*(curve+1.85),py=f.cy+f.ny*x+f.ty*(curve+1.85);
   parts.push(l(`M${n(px)} ${n(py)}v1.15`,'#8f75a1',.24)+p(`M${n(px)} ${n(py+1)}l.88 1.15-.88 1.55-.88-1.55Z`,'#eee6f7','#8c73a0',.18)+l(`M${n(px-.1)} ${n(py+1.5)}v1.4`,'#fffaff',.16));
  }
 }
 const mask=`<defs><linearGradient id="${key}-silk" gradientUnits="userSpaceOnUse" x1="-4" y1="0" x2="4" y2="0"><stop stop-color="#b39cc6"/><stop offset=".34" stop-color="#f9f3fd"/><stop offset=".68" stop-color="#e4d5f0"/><stop offset="1" stop-color="#a68cbb"/></linearGradient><mask id="${key}-actual-leg" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226" style="mask-type:alpha">${namespace(leg,key+'-mask')}</mask></defs>`;
 return {markup:g(key,mask+`<g mask="url(#${key}-actual-leg)">${parts.join('')}</g>`),registration:{pose,hip,knee,frames:frames.map(f=>Object.fromEntries(Object.entries(f).map(([k,v])=>[k,n(v)]))),method:'Actual front-leg alpha crossings at two source-proven upper-thigh positions. Bands are painted before the retained gown; no skin/pose/foot transforms.'}};
}

import {namespace} from '../../fashion-character.mjs';
import {path as p,line as l,group as g,tress,fold} from '../../fashion-brushwork.mjs';

// Rooted sublocks replace the broad R09 reflected ribbons. The caller owns
// the unchanged complete native mother-fall selector and rigid placement.
export function glmR10FallSurface(id,source){
 const right=id.includes('right'),key='glm-r10-fall-'+id;
 const locks=right?[
  [[84.9,43.8,.08],[88.3,60,2.3],[91.4,79.1,2.6],[89.2,94,1.6],[86.5,106.2,.02]],
  [[88.9,52,.06],[93,68,1.7],[94.4,86.8,1.8],[92.4,100,.8],[90.3,108.4,.01]],
  [[92,63,.03],[96.3,80,1.2],[96.3,96,.8],[91.6,110.4,.01]],
 ]:[
  [[54.6,43.6,.07],[52.3,61,2.1],[46.3,81.7,2.3],[46.2,96,1.3],[49.3,107.5,.02]],
  [[51.7,53,.06],[48,70.4,1.6],[43.6,91.9,1.7],[46,104.8,.8],[49,111.4,.01]],
  [[49.1,63.6,.03],[43.8,81.5,1.04],[41.3,98.8,.9],[47.8,112.1,.01]],
 ];
 const c={base:'#242733',mid:'#383744',shadow:'#191e29',edge:'#131822',light:'#71677b',glint:'#a99bad'};
 let paint='';
 for(const [i,knots]of locks.entries())paint+=tress(key+'-unequal-lock-'+i,knots,c,{density:[25,21,16][i],shine:.29});
 paint+=right?
  p('M89.5 65.7C92.3 76.2 92.5 86.5 89.9 95.4C89.2 98.1 87.6 100.7 86.7 103.3C87.5 98.8 89.2 95.6 89.8 91.6C91.3 82.7 90.9 73.7 89.5 65.7Z','#121a25','none',0,'opacity=".67"')+
  l('M91.4 76.8C92.1 83.5 91.5 90.7 90.3 94.3M92.8 96.6Q92.1 101 89.8 105.1','#a69aae',.09,'stroke-opacity=".55"'):
  p('M50.8 65C48.9 76.3 44.9 84.8 44.9 93.1C44.8 98.8 46.1 103.2 48.7 106.8C44.9 103.4 43.7 98.8 43.8 93.3C43.8 84.5 48.3 75.7 50.8 65Z','#121a25','none',0,'opacity=".67"')+
  l('M46.9 84.6Q45.9 91.5 46.5 96.5M45.2 98.9Q45.5 103 48.1 107.1','#a69aae',.09,'stroke-opacity=".55"');
 return g(key,`<defs><mask id="${key}-alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226">${namespace(source.replace(/#[a-f\d]{6}/gi,'#ffffff'),key+'-source')}</mask></defs><g mask="url(#${key}-alpha)">${paint}</g>`);
}

export function glmR10ApronPlanes(){
 const c={shadow:'#ab9ab8',deep:'#877396',light:'#fffafd'};
 const defs=`<defs>
  <linearGradient id="glm-r10-apron-rounded-face" gradientUnits="userSpaceOnUse" x1="47" y1="155" x2="64" y2="159"><stop stop-color="#b9a9c5"/><stop offset=".2" stop-color="#e5dbe9"/><stop offset=".49" stop-color="#fffbfc"/><stop offset=".77" stop-color="#eee5ee"/><stop offset="1" stop-color="#c6b6d0"/></linearGradient>
  <linearGradient id="glm-r10-apron-short-return" gradientUnits="userSpaceOnUse" x1="54" y1="161" x2="60" y2="164"><stop stop-color="#f8f2f7" stop-opacity="0"/><stop offset=".43" stop-color="#fefafd"/><stop offset=".68" stop-color="#b2a0c0"/><stop offset="1" stop-color="#897697" stop-opacity=".15"/></linearGradient>
 </defs>`;
 let s=defs+
  p('M65.5 111.2C65.7 130.1 63.2 145.3 59.2 160.7C55.5 174.9 56.1 189.5 52 205.7L43.7 204.2C49.3 187.8 51.1 173.5 54.4 159.4C58.1 143.3 59.8 125.5 65.5 111.2Z','url(#glm-r10-apron-rounded-face)')+
  fold('glm-r10-outer-waist-fan',[[60.8,108,.12],[58.3,126,1.4],[49.8,152,1.95],[44.7,179,1.25],[34.3,202,.03]],c)+
  fold('glm-r10-short-weight-fork',[[65.6,110,.1],[64.3,131,.6],[59.9,153,1.6],[57.1,167.8,.02]],c)+
  fold('glm-r10-deep-centre-return',[[66,129,.04],[67.3,151,.7],[64.7,182,1.7],[62,207.4,.03]],c)+
  p('M59.9 148.6C61.1 158.4 57.6 166 57.5 176.6C56.1 171.8 56.6 167.7 57.3 163.9C58.4 158.5 59.9 153.1 59.9 148.6Z','url(#glm-r10-apron-short-return)')+
  p('M66.1 174.9C66.2 186.2 68.7 192.9 68.2 204.8L65.7 205.3C67.3 194.7 64.9 185.2 66.1 174.9Z','#b4a2c1','none',0,'opacity=".59"');
 for(const [i,knots]of [
  [[50.2,177,.05],[48.2,187,.95],[43.9,199,1.2],[41.5,204,.02]],
  [[56.2,183,.04],[54.8,194,.72],[54.3,208,.03]],
  [[62.9,191,.03],[62.3,201,.6],[61.4,209,.02]],
 ].entries())s+=fold('glm-r10-lower-gather-'+i,knots,c);
 // Curved border stitches remain attached to the apron surface; their
 // changing orientation follows the fan rather than a screen-space texture.
 for(const [i,[x,y,a]]of [[53.4,141,-13],[51.7,149,-15],[49.8,157,-16],[47.7,165,-17],[45.6,173,-18],[43.5,181,-19],[41.2,189,-20],[39.3,196,-21]].entries()){
  s+=g('glm-r10-apron-fine-diamond-'+i,l('M0-1.9L.7 0L0 2L-.7 0ZM0-1.2V1.25M-1.1 2.9L-.9 4.2','#9d8da9',.13)+l('M-.49 0L0 1.4L.45.1','#fffafd',.15),`translate(${x} ${y}) rotate(${a})`);
 }
 return g('glm-r10-weighted-apron-folds',s);
}

export function glmR10CuffCutwork(id){
 const key='glm-r10-cuff-'+id;
 let s=p('M-5.1 1.14Q-2.7 2.05-.1 1.8Q2.7 1.64 4.8 .73L4.56 2.03Q2.1 2.99-.2 2.83Q-2.9 3.13-5.13 2.18Z','#95839f','none',0,'opacity=".62"')+
  l('M-5.03 1.35Q-2.65 2.28-.1 2.01Q2.68 1.88 4.7 .99','#fffafd',.2);
 for(let i=0;i<13;i++){
  const x=-4.8+i*.77,y=.75+.7*Math.sin(i/12*Math.PI),q=[.38,.47,.35,.51][i%4];
  s+=g(key+'-eyelet-'+i,
   p(`M0 ${-q}Q${q*.85} ${-q*.7} ${q*.65} 0Q0 ${q*.9} ${-q*.65} 0Q${-q*.9} ${-q*.65} 0 ${-q}Z`,'#74637f')+
   l(`M${-q*.76} ${-q*.1}Q${-q*.83} ${-q*1.1} 0 ${-q*1.1}Q${q*.95} ${-q} ${q*.8} 0M0 ${q*.48}L-.12 ${q+.46}`,'#fffafd',.11),`translate(${x} ${y}) rotate(${(i-6)*4})`);
 }
 return g(key,s);
}

export function glmR10GatheredHem(){
 const widths=[3.1,6.5,2.7,4.2,9,5.1,3.3,7.9,10.1,4.4,6,3,7.3,4.7,6.1,5.9];
 const heights=[5,6.9,5.2,6.1,7.5,6,7,8,6.8,5.3,7.7,6,7.2,6.3,5.7,5.1];
 let x=19.4,s=p('M20.4 203.7C44.1 214.3 89.5 218.1 118.8 204.2L120 209.4C91.5 223.1 45.4 220.1 18.5 208.1Z','#747889','#555a70',.26);
 const scale=99.3/widths.reduce((a,b)=>a+b,0);
 for(let n=0;n<widths.length;n++){
  const w=widths[n]*scale,y=205.2+6.1*Math.sin((x-19.4)/99.3*Math.PI),h=heights[n],k='glm-r10-hem-'+n,near=n%3!==1;
  const d=`M${x} ${y-.6}Q${x+w*.55} ${y+.6} ${x+w} ${y-1}C${x+w-.5} ${y+1.6} ${x+w*.73} ${y+h-2} ${x+w+.2} ${y+h-.8}Q${x+w*.45} ${y+h+1.2} ${x-.3} ${y+h-.3}C${x+.8} ${y+h-2.3} ${x-.7} ${y+1.7} ${x} ${y-.6}Z`;
  s+=`<defs><linearGradient id="${k}" x1="0" x2="1" y2=".3"><stop stop-color="#555a6e"/><stop offset=".34" stop-color="${near?'#aaa8b8':'#858999'}"/><stop offset=".76" stop-color="${near?'#b8b4c2':'#a3a0b2'}"/><stop offset="1" stop-color="#64687e"/></linearGradient></defs>`+
   p(d,`url(#${k})`)+
   p(`M${x+w*.23} ${y+.16}C${x+w*.5} ${y+h*.3} ${x+w*.44} ${y+h*.6} ${x+w*.79} ${y+h-.3}Q${x+w*.54} ${y+h*.7} ${x+w*.36} ${y+h-1}C${x+w*.28} ${y+h*.48} ${x+w*.32} ${y+1.4} ${x+w*.23} ${y+.16}Z`,'#4e5368','none',0,`opacity="${near?.69:.43}"`)+
   p(`M${x+w*.55} ${y+1.5}Q${x+w*.56} ${y+h*.58} ${x+w*.95} ${y+h-1}L${x+w*.8} ${y+h-1.5}Q${x+w*.62} ${y+h*.6} ${x+w*.55} ${y+1.5}Z`,'#ded8e2','none',0,'opacity=".62"')+
   l(`M${x+.15} ${y+h-.64}Q${x+w*.5} ${y+h+.65} ${x+w-.06} ${y+h-1.02}`,'#d3cbd9',.13)+
   l(`M${x+w*.08} ${y+.1}Q${x+w*.35} ${y+1.5} ${x+w*.6} ${y+.25}`,'#454a60',.25);
  x+=w;
 }
 return g('glm-r10-layered-pinched-hem',s+l('M20.7 203.5C45.7 213.8 88.7 216.4 118.3 204','#dcdbe2',.3));
}

import {path as p,line as l,group as g,fold,clip} from '../../fashion-brushwork.mjs';
import {namespace} from '../../fashion-character.mjs';
import {claudeSleeveVolume} from './claude-cloth-volume.mjs';
const tag=(id,s)=>g('claude-standard-sleeve-'+id,s);
const linen={shadow:'#d5bc98',deep:'#ad8e68',light:'#fffaf0'};
function clothPaint(svg){return svg.replace(/#[a-f\d]{6}/gi,hex=>{
 const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),v=(c[0]*.3+c[1]*.5+c[2]*.2)/255,t=Math.max(0,Math.min(1,(v-.48)/.5));
 return '#'+[168,140,103].map((a,i)=>Math.round(a+([255,248,230][i]-a)*t).toString(16).padStart(2,'0')).join('');
});}
function panel(id,d,details){const k='claude-standard-'+id+'-linen';return tag(id,p(d,'#fcf0da','#a68a64',.31)+clip(k+'-clip',d,claudeSleeveVolume(id)+details));}

export function claudeRolledCuff(name,start,end,distal,depth=1.8,style='plain'){
 const width=Math.hypot(end[0]-start[0],end[1]-start[1]);
 const x=[(end[0]-start[0])/width,(end[1]-start[1])/width];
 const center=[(start[0]+end[0])/2,(start[1]+end[1])/2];
 const normal=[-x[1],x[0]];
 const direction=normal[0]*(distal[0]-center[0])+normal[1]*(distal[1]-center[1])>=0?1:-1;
 const y=normal.map(component=>component*direction);
 const half=width/2,edge=half+.55;
 const cuffTone='claude-r50-'+name+'-cuff-tone';
 const facingTone='claude-r50-'+name+'-facing-tone';
 const pressed=style!=='plain';
 const raised=style==='raised';
 const recess=pressed?
  p(`M${-edge-.03} ${depth*.45}Q${-half*.81} .24 ${-half*.5} .13Q${-half*.55} .46 ${-half*.32} ${depth*.51}Q${-half*.64} ${depth*.57} ${-edge-.03} ${depth*.45}Z`,'#75543c','none',0,'opacity=".71"')+
  p(`M${half*.69} .19Q${half*.91} .31 ${edge+.24} ${depth*.61}Q${half*.9} ${depth*.66} ${half*.78} ${depth*.54}Z`,'#8d684c','none',0,'opacity=".66"')+
  l(`M${-half*.66} -.34q.11-.32 .14-.69M${half*.5} -.41q.16-.26 .13-.62`,'#fff9ee',.16,'opacity=".85"'):'';
 const turnedLip=raised?
  p(`M${-edge-.23} ${depth*.42}C${-half*.83} .18 ${-half*.48} -.16 ${-half*.2} -.16Q${-half*.63} .37 ${-half*.53} ${depth*.64}Q${-half*.81} ${depth*.91} ${-edge-.23} ${depth*.42}Z`,'#73523d','none',0,'opacity=".85"')+
  p(`M${-half*.67} ${depth*.58}Q${-half*.4} ${depth*.78} ${-half*.17} ${depth*.53}C${half*.32} ${depth*.26} ${half*.66} ${depth*.48} ${edge+.39} ${depth*.65}Q${half*.88} ${depth*.89} ${half*.56} ${depth*.81}Q${half*.24} ${depth*.98} ${-half*.16} ${depth*.91}Q${-half*.49} ${depth*.88} ${-half*.67} ${depth*.58}Z`,'#f6e1c4','#bd9976',.13)+
  p(`M${half*.35} ${depth*.69}Q${half*.78} ${depth*.60} ${edge+.34} ${depth*.65}Q${half*.94} ${depth*.89} ${half*.75} ${depth*.85}Q${half*.49} ${depth*1.01} ${half*.21} ${depth*.91}Z`,'#a58061','none',0,'opacity=".74"'):'';
 // The pale bell, turned lip and recessed fold follow the same wrist opening.
 // The hand is painted later and intersects the opening at the original seam.
 return g('claude-r50-'+name,
  `<defs><linearGradient id="${cuffTone}" x1="0" y1=".12" x2="1" y2=".15"><stop stop-color="#ceb28c"/><stop offset=".23" stop-color="#ead4b3"/><stop offset=".5" stop-color="#fff6e3"/><stop offset=".73" stop-color="#fff8e7"/><stop offset="1" stop-color="#d7b897"/></linearGradient><linearGradient id="${facingTone}" x1="0" y1=".14" x2="1" y2=".21"><stop stop-color="#aa8666"/><stop offset=".38" stop-color="#cab08e"/><stop offset=".63" stop-color="#b69776"/><stop offset="1" stop-color="#997657"/></linearGradient></defs>`+
  p(`M${-edge} -2.75C${-half*.5} -2.47 ${half*.66} -1.95 ${edge} -2.83C${edge+.13} -1.52 ${edge+.45} .5 ${edge+.67} ${depth*.65}Q${edge+.15} ${depth+1} ${half*.62} ${depth*.78}Q${half*.28} ${depth+1.08} ${-half*.02} ${depth*.8}Q${-half*.44} ${depth+1.03} ${-half*.63} ${depth*.7}Q${-edge-.24} ${depth+.12} ${-edge-.53} ${depth*.48}C${-edge-.28} -.6 ${-edge+.08} -1.45 ${-edge} -2.75Z`,`url(#${cuffTone})`,'#9c7b5e',.25)+
  p(`M${-edge-.13} ${depth*.39}C${-half*.74} .17 ${-half*.34} -.46 ${-half*.04} -.32C${half*.43} -.38 ${half*.67} .2 ${edge+.32} ${depth*.61}Q${half*.70} ${depth+.35} ${half*.44} ${depth*.64}Q${-half*.01} ${depth+.65} ${-half*.21} ${depth*.63}Q${-edge*.75} ${depth+.43} ${-edge-.13} ${depth*.39}Z`,`url(#${facingTone})`)+
  p(`M${-edge-.2} ${depth*.52}C${-half*.45} .5 ${-half*.35} .22 ${-half*.12} .42C${half*.36} .06 ${half*.81} .61 ${edge+.52} ${depth*.65}Q${edge*.99} ${depth+.62} ${half*.61} ${depth*.7}Q${half*.27} ${depth+.9} ${-half*.03} ${depth*.73}Q${-half*.68} ${depth+.75} ${-edge-.2} ${depth*.52}Z`,'#f8ebd4')+
  p(`M${-half*.57} -2C${-half*.24} -1.65 ${-half*.18} -.87 ${-half*.29} -.33Q${-half*.46} -.11 ${-half*.57} .08Q${-half*.43} -1.01 ${-half*.57} -2Z`,'#b99976','none',0,'opacity=".62"')+
  p(`M${half*.59} -1.92Q${half*.81} -1.35 ${half*.63} .15L${half*.43} -.05Q${half*.57} -.77 ${half*.59} -1.92Z`,'#c4a480','none',0,'opacity=".70"')+
  l(`M${-half*.69} .56Q${-half*.35} .11 ${-half*.1} .4M${half*.18} .41Q${half*.56} .22 ${half*.87} .9`,'#fff7e8',.22)+recess+turnedLip,
  `matrix(${x[0]} ${x[1]} ${y[0]} ${y[1]} ${center[0]} ${center[1]})`);
}

export function claudeStandardSleeves(arms){
 const coverage=namespace(clothPaint(arms.left),'claude-standard-left-pattern')+namespace(clothPaint(arms.right),'claude-standard-right-pattern');
 const left=panel('book-puff',
  'M54.42 56.34C50.79 55.9 48.67 60.32 47.02 66.02C45.65 71.06 45.03 76.68 43.2 81.85C41.78 86.06 39.94 90.45 39.15 95.33C38.48 99.46 40.78 102.55 44.9 102.8C48.51 102.97 50.07 100.21 50.99 96.79C51.8 93.73 51.73 89.2 51.2 85.72L43.94 85.33C43.7 86.67 43.59 87.83 43.64 88.77C45.48 84.18 47.06 79.42 49.01 75.5C52.17 69.24 55.41 64.36 56.91 60.18C57.59 58.19 56.39 56.67 54.42 56.34Z',
  p('M48.92 63.44C47.91 72.7 46.22 79.11 43.85 85.43C42.1 90.12 40.04 94.59 40.31 97.4C40.63 99.73 41.94 101.08 43.73 101.45C42.6 99.48 42.49 97.38 43.31 94.26C44.31 90.54 46.37 85.9 47.53 80.93C49.04 74.89 49.74 68.64 48.92 63.44Z','#d7bd9b','none',0,'opacity=".63"')+
  p('M46.64 86.2C46.35 91.72 44.01 95.17 44.17 99.16C45.28 99.16 46.22 98.56 46.95 97.53C48.88 94.92 48.58 90.37 48.82 86.73Z','#fff7e9','none',0,'opacity=".84"')+
  fold('claude-r57-book-elbow-pressure',[[40.3,94.8,0],[42.86,97.11,.73],[45.9,97.13,.57],[48.71,94.8,0]],linen)+
  l('M40.58 94.7C41.18 96.03 42.55 96.41 43.59 96.45M41.75 91.55C42.25 92.65 43.3 92.9 44.17 92.75','#aa8a68',.2));
 // The soft upper sleeve gathers above the fitted forearm guard.
 const puff='M81.44 60.55C86.24 60.93 89.79 66.84 92.22 72.66C94.14 77.17 97.57 81.38 99.34 86.15C100.53 89.2 102.66 91.1 102.8 93.65C102.91 95.33 101.7 96.35 100.27 97.29C98.59 97.33 96.45 96.93 94.79 96.34C94.62 94.79 92.44 93.49 90.8 91.8C87.48 88.06 87.01 84.31 85.2 80.8C82.15 74.82 78.96 66.23 81.44 60.55Z';
 const right=tag('low-puff',p(puff,'#fcf0da','#a68a64',.31)+
  clip('claude-skirt-sleeve-pleats',puff,claudeSleeveVolume('low-puff')+
   p('M88 76C91.2 80.3 91 85.1 94 89.5C95.8 92.1 99 93.3 99.7 96.4C97.4 94.4 95.2 94.2 93.6 92.5C90.3 89.1 91.8 84.5 88 76Z','#d8bea0')+
   p('M92.08 91.2C94.38 92.38 95.53 94.35 97.62 94.95C99.19 95.36 100.63 94.66 101.38 93.37C100.98 95.47 99.8 96.5 98.12 96.42C95.83 96.17 94.44 94.74 92.08 91.2Z','#bd9b79','none',0,'opacity=".75"')+
   l('M94.02 92.75C95.19 93.5 96.43 94.09 97.19 95.18M101.54 91.98C101.54 93.02 100.99 94.15 100.44 94.93','#977453',.22)+
   l('M96.82 94.61Q97.67 95.04 98.56 94.9M99.8 94.61q.47-.18 .81-.49','#fff7e8',.24)));
 const cuff=tag('cuffs-and-lacing',
  claudeRolledCuff('standard-book',[43.68,85.61],[51.31,86.2],[46.4,81.4],1.65)+
  p('M94.67 95.88Q98.15 97.34 101.29 96.26C100.54 100.4 99.62 105.36 99.52 109.68C99.37 113.24 100.16 116.51 100.79 119.38L95.86 120.35C94.99 116.75 94.24 111 94.64 106.2C94.95 102.09 95.34 99.21 94.67 95.88Z','#fbefd8','#ab8d69',.25)+
  p('M95.39 97.27C97.08 97.82 98.72 98.07 100.32 97.49C99.31 100.39 98.97 103.38 98.6 105.97C97.98 110.29 98.41 114.19 99.48 118.42C97.91 116.32 97.48 113.75 97.45 110.44C97.4 106.82 98.04 101.87 97.37 99.27Z','#e2c7a8')+
  p('M94.91 98.09C95.74 100.43 95.42 103.3 95.42 105.98C95.21 110.37 95.66 114.71 96.42 117.93C95.3 115.92 95.02 113.5 94.84 110.79C94.67 107 95.15 102.14 94.91 98.09Z','#ba9876','none',0,'opacity=".63"')+
  l('M95.53 97.2Q97.96 98.39 100.15 97.6M96.36 118.54Q97.87 118.75 99.86 118.06','#a58565',.2)+
  l('M99.28 101.36C98.82 103.55 98.71 105.24 98.53 107.13M98.61 114.06q.18.98 .36 1.84','#fff9ec',.23,'stroke-dasharray=".47 .58"')+
  [99.2,103.1,107.2,111.2,115.2].map((y,i)=>{
   const x=[96.1,95.8,95.55,95.6,96.1][i],next=[95.8,95.55,95.6,96.1,96.8][i];
   return l(`M${x} ${y}Q${x+1.1} ${y+1.7} ${next+2.85} ${y+3.7}M${x+2.95} ${y-.2}Q${x+1.4} ${y+1.8} ${next} ${y+3.7}`,'#99764e',.19);
  }).join('')+
  claudeRolledCuff('standard-low',[95.16,119.58],[100.92,118.58],[98.24,124],1.92,'pressed'));
 return coverage+left+right+cuff;
}

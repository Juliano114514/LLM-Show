import {drawHair} from './hair-designs.mjs';
import {path as p,line as l,group as g,tress,fold,brush,replaceComponent} from '../../fashion-brushwork.mjs';
const H={edge:'#394c76',shadow:'#536c97',base:'#7c92bb',mid:'#99aed0',light:'#bfd2e8',glint:'#e0e7f6'};
const W={shadow:'#bec6de',deep:'#8e9abb',light:'#fffefe'};
const B={shadow:'#293a60',deep:'#24304f',light:'#9aafcf'};
export const changes=['Rebuilt the braid as interlaced curved strands with recessed crossings, a tie and two loose ends; five rear waves carry fine directional fibres.','Blue and ivory silk: curved panel folds, bodice seams and separate elbow/hanging-sleeve tension.','Glove palm pads, finger seams and contact shading distinguish the fan grip from the bag grip.'];
const lock=(n,q,front=false)=>tress('qwen-sculpt-'+n,q,H,{density:17,front,shine:.6});
function braid(){
  const nodes=[[86.3,52,2.6],[86.4,58.2,2.75],[87.3,64.5,2.6],[87,70.9,2.6],[88,77,2.5],[87.3,83.3,2.35],[87.6,89.3,2.2]];
  return g('qwen-sculpt-interlaced-three-strand-braid',
    p('M85 52C85.7 65 85 78 86 94L88.7 95C89.2 81 89.9 68 88.2 53Z','#40577e')+
    lock('braid-root',[[83,43,.3],[85.9,46,1.35],[85.2,51,1.7],[87,54,.3]],true)+
    nodes.map(([x,y,w],i)=>g('qwen-sculpt-braid-crossing-'+i,
      tress('qwen-braid-under-'+i,[[x-.9,y,.35],[x-w,y+1.6,1.1],[x-.5,y+4.8,1],[x+1.3,y+6.8,0]],H,{density:8,shine:.5,front:true})+
      tress('qwen-braid-over-'+i,[[x+.8,y+.4,.4],[x+w,y+1.7,1.4],[x+.3,y+4.4,1.1],[x-1.2,y+6.6,0]],H,{density:9,shine:.65,front:true})+
      l(`M${x-1.6} ${y+4.3}C${x-.3} ${y+5} ${x+.7} ${y+5.8} ${x+1.1} ${y+6.5}`,H.edge,.13))).join('')+
    p('M84.9 95.3Q87.4 96.4 90 95.5L89.8 98.1Q87.4 99.1 85 97.8Z','#394b75','#293856',.2)+l('M85.2 96.3Q87.5 97.1 89.6 96.5','#c8ad77',.2)+
    lock('braid-loose-tail-left',[[86,98,1],[83.8,105,1.8],[85.8,113,1.4],[82.5,120,0]],true)+
    lock('braid-loose-tail-right',[[88.1,98,.7],[90,105,1.6],[87.5,112,1.3],[90.3,120,0]],true)+
    p('M86.5 97.1C82 93.1 78.8 95.7 80.7 98.7Q83.3 101 86.5 98C88.8 94.4 93.7 94.8 93 98.2Q91.1 100.1 88 98.3Z','#4b628e','#3b4e78',.2)+l('M81.5 97C82.8 96.5 84.5 97.1 85.8 97.6M88.5 97.4Q90.9 95.9 92.2 97','#a0b7d8',.22));
}
export function finish(out,variant){
  const h=drawHair('qwen',variant,{braid:braid(),texture:out['front-hair']});
  out['back-hair']=h.backHair;
  out['front-hair']=h.frontHair;
  out.top+=g('qwen-sculpt-woven-bodice',fold('qwen-bodice-left',[[62,64,0],[60.7,72,.65],[62.2,80,.7],[62,85,0]],W)+fold('qwen-bodice-right',[[77,64,0],[78.8,72,.8],[77.6,79,1],[80,85,0]],W)+l('M65.1 62.8C66.3 69.1 67.3 77.8 66.6 85.2','#a4b0ce',.12,'stroke-dasharray=".55 1.15"')+l('M64.5 62.8C65.7 69.1 66.7 77.8 66 85.2','#fff',.2));
  out.bottom+=g('qwen-sculpt-silk-panels',
    fold('qwen-ivory-front-fold',[[65,109,0],[61,135,1.2],[57,164,1.8],[53,191,1.5],[57,197,0]],W)+
    fold('qwen-front-inner-fold',[[71,112,0],[68,142,1],[67,173,1.2],[72,199,0]],W)+
    fold('qwen-blue-right-fold',[[82,111,0],[85,143,1.2],[91,171,1.7],[101,195,0]],B)+
    fold('qwen-blue-left-fold',[[55,110,0],[47,140,1.1],[38,167,1.6],[28,191,0]],B));
  if(variant==='standard'){
    out.top+=g('qwen-sculpt-sleeve-pressure',fold('qwen-fan-elbow',[[42,89,0],[47,92,1],[51,90.8,.8],[53,87,0]],B)+fold('qwen-hanging-left-sleeve',[[43,96,0],[45,111,1],[40,127,1.25],[39,132,0]],B)+fold('qwen-right-sleeve-turn',[[87,73,0],[91,88,.8],[98,103,1.1],[104,114,0]],B));
    out.hands+=g('qwen-sculpt-glove-palm-anatomy',p('M35.9 74.8C36.4 76.5 37.2 77.6 38.9 78.6C38 78.6 36.4 77.7 35.9 74.8Z','#b6bbd0')+l('M36.9 75.8C37.8 76.3 38.6 76.8 39.1 77.5M104 121.4C105.2 121.9 105.6 123 105.5 124.2','#7a85a2',.12));
    out.fingers+=g('qwen-sculpt-finger-sewn-panels',l('M35.4 72.6l1.1-.4M35.4 74.9l1.1-.4M36 77l.9-.3M103.5 124.2l.9-.6M104.8 126l.8-.6','#b6bfd4',.12));
  }else out.hands+=g('qwen-sculpt-standing-glove',l('M58.5 120C59.1 121.4 60.3 122.3 61.1 122.9M94.9 66.4C96 67.5 96.5 69 96.8 70.3','#8792ac',.12));
  return out;
}

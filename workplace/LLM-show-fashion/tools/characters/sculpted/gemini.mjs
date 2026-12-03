import {drawHair} from './hair-designs.mjs';
import {path as p,line as l,group as g,fold,brush,hand,skin,replaceComponent} from '../../fashion-brushwork.mjs';
const W={shadow:'#c4b2d8',deep:'#a18ebc',light:'#fffbff'};
const V={shadow:'#302744',deep:'#25233d',light:'#b19dcf'};
export const changes=['Blue-to-lilac hair: separate flowing locks, open curled tips, small side coils and fine layered fringe strokes.','Redrew the outward gesture with two extended fingers, two curled fingers and an opposed thumb; refined cheek contact, knee and calf planes.','Added satin sleeve folds, short-skirt tension and small yarn stitches on both pose-specific leg warmers.'];
function hair(out,variant){
  const h=drawHair('gemini',variant,{texture:out['front-hair']});
  out['back-hair']=h.backHair;
  out['front-hair']=h.frontHair;
}
function point(){return g('gemini-sculpt-pointing-wrist',hand('gemini-sculpt-peace-palm',
  'M-3.2 2.6C-1.9 3.1-.4 4 1 4C2.7 4 3.7 3 4 1.6L4.1.2L9.7-1.6C10.8-2 11.2-2.3 11-2.8C10.8-3.3 10.1-3.1 9.6-3L3.4-1.5C4.2-2.8 5.4-4.4 6.2-5.8C6.7-6.6 6.6-7.1 6.2-7.3C5.6-7.5 5.2-6.9 4.8-6.5L1-2.4C-.2-2.9-1.7-2.6-2.3-1.4L-3.2.2Z',
  p('M-1.8 2.1C-2 .5-1.3-1.2-.2-1.6L1.3-1.3C.4.2.8 1.7 1 3C-.2 3.4-1.1 2.7-1.8 2.1Z',skin.light),
  'M-.1-.4C.7-.1 1.3.3 1.8.7M.1 1.2C.8 1.8 1.4 2 1.7 2.5M4.1-3.8l.4-.5M7.4-2.1l.8-.25')+
  hand('gemini-sculpt-curled-last-fingers','M1.2-.7C2.2-.6 4 .1 4.6.6C5.3 1.2 4.8 1.7 4.1 1.3L2.1.5C3 1.3 4.1 1.7 4.3 2.2C4.7 2.8 4.1 3.3 3.4 2.9L1.4 1.6C2 2.5 2.4 3 2 3.5C1.6 4 .8 3.6.3 3.2L-.5 2.6',p('M1.3.1C1.8.4 2.3.8 2.6 1.3','none',skin.light,.2),'M1.1 1.1l.7.4'), 'translate(122 78) rotate(5)');}
export function finish(out,variant){
  hair(out,variant);
  out.top+=g('gemini-sculpt-corset-satin',fold('gemini-corset-left',[[61.4,68,0],[63,74,.9],[64.9,80,.8],[64.8,85,0]],V)+fold('gemini-corset-right',[[78.5,67.5,0],[76.2,73,.7],[75.9,81,1],[77,86,0]],V));
  out.bottom+=g('gemini-sculpt-pleat-compression',fold('gemini-skirt-left',[[61,108,0],[59.8,114,.9],[57.3,120,.6],[55.7,123,0]],V)+fold('gemini-skirt-right',[[77,108,0],[78,114,.75],[81,120,.6],[82,123,0]],V)+l('M62.1 107.6C60.5 111.7 60 115 59.4 116.7M75.4 108.6C75.3 112.3 76.1 116.3 77 118','#a198bf',.14));
  const knit=(x,y,angle)=>g('gemini-sculpt-yarn-stitches',Array.from({length:4},(_,row)=>Array.from({length:7},(_,col)=>l(`M${col*.8} ${row*.8}q.1.5.35.65q.3-.25.35-.65`,'#b8a7cb',.1,'opacity=".7"')).join('')).join(''),`translate(${x} ${y}) rotate(${angle})`);
  out.bottom+=variant==='standard'?knit(54,188,0)+knit(52.8,198,-5)+knit(82,181,-15)+knit(84,190,-10):knit(32.5,187,-16)+knit(77,189,-4)+knit(77.4,201,0);
  if(variant==='standard'){
    out.hands=replaceComponent(out.hands,'gemini-anatomy-articulated-pointing-hand',point());
    out.body+=g('gemini-sculpt-knees-and-calf-volume',
      brush('gemini-weight-bearing-thigh',[[60,128,0],[58.5,141,.6],[58.5,153,.8],[59.2,160,0]],'#fff8e8',.75)+
      brush('gemini-near-calf-light',[[58.2,167,0],[57.7,174,.6],[56.9,181,.5],[56.6,187,0]],'#fff5e4',.8)+
      brush('gemini-crossed-thigh-turn',[[79,128,0],[76.5,143,.55],[72,155,.65],[71.6,161,0]],'#e7ae93',.55)+
      p('M65.6 160.8C67.3 163 69.4 163.5 71.8 162.9C70.3 164.4 67.1 163.9 65.6 162.3Z','#f0c3a9')+
      l('M57.5 164.4C58.9 165.2 60.5 165.1 61.6 164.6M66.6 162.3C67.9 163.3 69.1 163.6 70.4 163.3','#d5a088',.12));
    out.top+=g('gemini-sculpt-sleeve-turns',fold('gemini-left-white-sleeve',[[51,71,0],[49,83,.8],[42,96,1.1],[39.2,106,0]],W)+fold('gemini-right-white-sleeve',[[112,88,0],[107,98,1.2],[104.6,109,1.3],[106,120,0]],W)+l('M36.8 102.6C39.1 105.3 41.2 106.8 44.1 107.7M102.2 119.3l1 2.4 5.7-3.7','#d8c5df',.14,'stroke-dasharray=".55 1"'));
    out.hands+=g('gemini-sculpt-cheek-finger-pad',p('M50.8 61.5C51.5 59.1 53 57.9 54.7 57C53.9 58.7 53.6 60.1 53.7 61.7L52.6 64Z',skin.light)+l('M55.1 57.9C55.5 58.3 55.7 59 55.6 59.5',skin.deep,.12));
  }else out.hands+=g('gemini-sculpt-standing-thumb-contour',l('M57.4 120C58.3 120.5 58.9 121.5 59.2 122.5M96 67.2C97 68.3 97.4 69.5 97.4 71',skin.deep,.12));
  return out;
}

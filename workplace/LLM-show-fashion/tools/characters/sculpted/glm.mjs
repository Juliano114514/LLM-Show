import {drawHair} from './hair-designs.mjs';
import {path as p,line as l,group as g,fold,hand,skin,replaceComponent,clip} from '../../fashion-brushwork.mjs';
const W={shadow:'#bdc7da',deep:'#8998b4',light:'#fffefe'};
const D={shadow:'#152033',deep:'#101929',light:'#627690'};
export const changes=['Blue-black hair: four rear tresses and two front locks with unequal tapered ends, interrupted cool highlights and preserved fine SWF bangs.','Rebuilt the ivory underlayer with curved pleats and stitched hem; added shirt pin-tucks and dark drape volume.','Redrew the chin hand, separated book-finger joint planes and rounded the cotton elbow turns.'];
function hair(out,variant){
  const h=drawHair('glm',variant,{texture:out['front-hair']});
  out['back-hair']=h.backHair;
  out['front-hair']=h.frontHair;
}
function underlayer(){
  const d='M61 101C66.1 103.7 71.4 104.1 76 102C73.2 119.5 72.8 136.4 74 150L80 201C66.3 205.6 51.4 204.7 38 199C48 169 50.1 156 51 146C54 119 57.5 107 61 101Z';
  return g('glm-sculpt-cotton-underlayer',p(d,'#f8f9fd','#96a3b9',.23)+clip('glm-sculpt-underlayer-clip',d,
    p('M61 108C56 132 56 150 51 172L45 199L48 200C54 181 57 162 58 146C58.7 129 61 116 61 108Z','#c9d1e1')+
    p('M67 109C63 137 65 152 64 170L61 202L63 202C65 186 66.8 172 66 156C64.7 135 68 118 67 109Z','#bdc8da')+
    [[[61,106,0],[56.6,130,1.4],[55.1,156,1.5],[46,198,0]],[[65,108,0],[61.6,136,1.3],[62.2,161,1.8],[56.2,201,0]],[[69,108,0],[67.2,133,.8],[69,164,1.3],[68,202,0]],[[73.4,108,0],[71.4,138,.75],[73,171,1.1],[77.5,200,0]]].map((q,i)=>fold('glm-ivory-weight-'+i,q,W)).join(''))+l('M40.6 197.5C52.3 201.9 66.3 203.2 78.3 199.7','#aab8cf',.15,'stroke-dasharray=".6 1.15"'));
}
function chin(){return hand('glm-sculpt-relaxed-chin-hand',
  'M53.5 66.3C54.4 62.7 54.8 60.1 56.7 57.7C58.3 55.4 60.2 54 62.7 53.4C64.1 53 65.7 53 66.6 53.7C67.2 54.2 67 54.6 66.4 54.6C65.4 54.7 64.5 54.1 63.3 54.7C61.7 55.4 60.4 56.5 59.7 58C61.1 57.4 62.6 56.8 64 56.8C64.8 56.8 65 57.5 64.2 57.8L61.2 59.3C62.2 59.1 63.1 59.3 63.6 59.6C64.1 60.1 63.5 60.6 62.8 60.7L60.6 61.2C59.1 62.1 58.2 64.4 57.4 67.3Z',
  p('M54.7 65C55.6 61.4 56.9 58.8 59.2 56.7C57.7 59.4 56.7 62.1 56.2 65.7Z',skin.light)+p('M58.2 61.2C59.3 60.5 60.4 60.3 61.5 60.3C60 61.1 59.2 62.1 58.5 64L57.9 65.4Z',skin.shadow),
  'M56.9 60.8C57.6 60.2 58.4 60.1 59.1 60.3M59.6 57.5C59.2 58 59.1 58.7 59 59.1M63.6 54.1l.8-.1');}
export function finish(out,variant){
  hair(out,variant);
  out.bottom=replaceComponent(out.bottom,'glm-pass-pleated-ivory-underlayer',underlayer());
  const skirtDetails=g('glm-sculpt-dark-drape-folds',fold('glm-left-dark-fabric',[[58,108,0],[49,139,1.3],[43,164,1.6],[29,192,0]],D)+fold('glm-right-white-turn',[[78,113,0],[79.4,138,.7],[84.7,161,1],[90,174,0]],W)+fold('glm-right-black-edge',[[83,112,0],[87,140,.8],[91,157,1],[97,171,0]],D));
  out.bottom+=g('glm-sculpt-skirt-detail-alignment',skirtDetails,variant==='standard'?'matrix(1 0 .010909 1 -1.04727 0)':'');
  out.top+=g('glm-sculpt-shirt-pin-tucks',fold('glm-shirt-left-dart',[[61,64,0],[59,73,.7],[61,82,.75],[61,88,0]],W)+fold('glm-shirt-right-dart',[[77.2,64,0],[79.2,75,.8],[77.8,83,1],[78,89,0]],W)+l('M63.2 62.7C62.5 68.2 63.3 75.4 63 80.6M76 63C76.8 68.6 76.8 76.8 78 81.8','#8e9eb8',.11,'stroke-dasharray=".5 1"'));
  if(variant==='standard'){
    out.hands=replaceComponent(out.hands,'glm-v3-chin-touch-articulated-palm',chin());
    out.top+=g('glm-sculpt-elbow-cotton',fold('glm-chin-elbow-turn',[[43,81,0],[40.6,87,1],[41.7,91,1.25],[46,93,0]],W)+fold('glm-book-elbow-turn',[[89,84,0],[92.5,94,.8],[90.5,99,1.05],[86,101,0]],W)+l('M40.5 90.7C41.5 92.5 43.3 93.1 45.3 92.6M87.1 99.9C88.5 99.2 89.1 98.4 89.3 97.4','#8394b0',.13));
    out.fingers+=g('glm-sculpt-book-finger-joints',p('M54 99.4C55.2 99.4 56.1 100.1 56.6 101.2C55.4 100.7 54.2 100.7 53.1 100.5Z',skin.shadow)+l('M51.2 98.9l.8.3M51.8 100.7l.8.2M53.1 102.1l.7.15',skin.deep,.11));
  }else out.hands+=g('glm-sculpt-standing-wrist-flexion',l('M58.4 119.6C59.3 120.4 59.8 121.5 60 122.7M95.2 67.3C96.2 68.1 96.5 69.7 96.8 71.1',skin.deep,.12));
  return out;
}

import {drawHair} from './hair-designs.mjs';
import {path as p,line as l,group as g,fold,brush,hand,skin,replaceComponent} from '../../fashion-brushwork.mjs';
const S={shadow:'#c0b1cf',deep:'#a293b6',light:'#fffdfd'};
export const changes=['Silver hair: eight asymmetric rear locks, three face-framing locks, feathered fibres and separated fringe turns.','Satin: curved pressure folds on the bodice and four hanging panels; shoulders have local rounded light planes.','Rebuilt the supporting palm with four unequal extended fingers, an opposed thumb and wrist contact.'];
function hair(out,variant){
  const h=drawHair('gpt',variant,{texture:out['front-hair']});
  out['back-hair']=h.backHair;
  out['front-hair']=h.frontHair;
}
function openPalm(){return hand('gpt-sculpt-supinated-palm',
  'M114.9 74.5C117 73.1 118.5 72.2 120 70.4C121.7 68.7 122.5 66.8 123.4 65.1C124 63.9 125.1 64 124.8 65.1C124.4 66.7 123.8 68 123.9 69.2C125.6 68.2 128.2 66.6 129.9 65.6C131 64.9 131.7 65.9 130.6 66.7L125.8 70.1C127.5 69.6 129.6 68.5 131.2 68C132.4 67.5 133 68.5 131.8 69.2L126.3 72C127.6 71.7 129 71.1 130.2 70.9C131.5 70.7 131.7 71.8 130.5 72.2L125.3 74.2C126.2 74 127.3 73.6 128.1 73.6C129.1 73.5 129.3 74.4 128.3 74.8C126.7 75.3 124.7 75.6 123.1 76.1C121.2 76.9 119.5 77.2 117.5 77.8Z',
  p('M118.1 74.5C120.3 74.2 121.8 72.7 122.8 71.6C122.3 73.7 120.8 75.2 118.4 75.7Z',skin.light)+p('M122 68.9C121.6 70.2 121.8 71.2 122.7 72C121.6 71.8 120.4 72.3 119.3 73C120 71.2 121.3 70 122 68.9Z','#f2b99a'),
  'M120.1 72.6C121.3 71.7 122.3 71.7 123 72.4M119.6 75.5C121.1 75.3 122.5 74.5 123.4 73.7M126.8 69l.65-.4M127 71.7l.8-.3M124.1 75l.9-.3');}
export function finish(out,variant){
  hair(out,variant);
  out.top+=g('gpt-sculpt-pearl-seams',fold('gpt-chest-fold',[[62,66,0],[61.8,71,.9],[65,76,.5],[67,80,0]],S)+fold('gpt-waist-fold',[[79,78,0],[76.3,82,1.3],[70,85,.7],[64,85,0]],S)+l('M61.5 86.5C66 90.4 73.4 90.1 79 86.7','#b6a7c5',.17)+l('M61.5 86.9C66 91 73.4 90.7 79 87.1','#fff',.22));
  out.bottom+=g('gpt-sculpt-curved-satin-panels',
    fold('gpt-left-satin-turn',[[57,108,0],[51,133,1.4],[43,160,1.8],[30,190,1],[28,193,0]],S)+
    fold('gpt-left-satin-return',[[58.5,121,0],[54,153,.7],[50,180,1],[46,195,0]],S)+
    fold('gpt-right-satin-turn',[[80,111,0],[82,139,1.1],[88,171,1.7],[97,194,.8],[98,197,0]],S)+
    fold('gpt-right-inner-fold',[[75.8,128,0],[75.7,156,1],[81.3,181,1.3],[88,197,0]],S));
  if(variant==='standard'){
    out.hands=replaceComponent(out.hands,'gpt-pass-supporting-palm-relaxed-fingers',openPalm());
    out.hands+=g('gpt-sculpt-pinch-thumb-pad',p('M56.3 72.6C56.7 71.2 57.6 70.7 58.4 70.7C58.1 72 58.5 73.1 59.5 73.4C58.5 74.5 57 74.4 56.3 72.6Z','#f8d5bc')+l('M57 73.3C57.5 73.8 58.1 73.9 58.6 73.7M59.1 68.3C59.5 68.1 60 68.3 60.2 68.6',skin.deep,.11));
    out.body+=g('gpt-sculpt-clavicle-deltoid-turn',brush('gpt-deltoid-left',[[53.7,61,0],[51.4,63.6,.38],[50.4,67.9,.18],[48.6,72,0]],skin.light)+brush('gpt-deltoid-right',[[83.5,62,0],[86.1,64.6,.35],[88.8,70,.18],[91.1,74,0]],skin.light));
    out.top+=fold('gpt-draped-elbow-return',[[99,95,0],[100.4,104,.65],[103.7,114,.75],[104.5,125,0]],S);
  }else out.hands+=g('gpt-sculpt-standing-knuckle-turns',l('M57.2 118.3C58.6 119.5 59.1 120.8 59.3 122.1M95.2 65.8C96.4 66.5 96.9 68.4 97 70.3',skin.deep,.13));
  return out;
}

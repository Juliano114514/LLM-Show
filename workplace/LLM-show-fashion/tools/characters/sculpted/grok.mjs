import {drawHair} from './hair-designs.mjs';
import {path as p,line as l,group as g,fold,brush,hand,skin,replaceComponent} from '../../fashion-brushwork.mjs';
const V={shadow:'#17131f',deep:'#0f101b',light:'#7f6371'};
export const changes=['Champagne ponytails: eight separate asymmetric locks and short temple curls, with fine gold fibres and split ends.','Velvet and wine lining: directional curved folds, corset volume and leather elbow reflections tied to each pose.','Rebuilt the axe fingers around the shaft and reduced the skirt-pinching palm to naturally curled fingers.'];
function hair(out,variant){
  const h=drawHair('grok',variant,{texture:out['front-hair']});
  out['back-hair']=h.backHair;
  out['front-hair']=h.frontHair;
}
function pinch(){return hand('grok-sculpt-curled-skirt-palm',
  'M111 105.8C112.7 106.3 113.6 107.1 114 108.4C114.5 109.7 115.3 110.2 116.6 110.9C117.8 111.5 118.1 112.2 117.5 112.6C117 112.9 115.8 112.1 115 111.7C115.3 112.9 116.2 113.7 116.7 114.6C117.4 115.6 116.7 116.1 116 115.6L114 113.8C114.2 114.7 114.6 115.4 114.8 116C115 116.7 114.3 117 113.8 116.5L112.1 114.2C112.3 115.1 112.7 115.7 112.4 116.1C112 116.5 111.3 116.1 110.9 115.3C110.1 113.7 109.6 112.2 109.6 110.7L109.5 107.8Z',
  p('M110.3 108.2C111.7 108.8 113 109.7 113.6 110.8C112.1 110.6 111 111.1 110.4 111.7Z',skin.light)+p('M113.9 111C113.2 111.5 112.7 112.2 112.7 113.2C111.8 112.5 112 111.3 112.5 110.7Z',skin.shadow),
  'M110.6 110.2C111.3 110.4 112.2 110.9 112.8 111.6M113.1 112.9l.6.8M115 112.3l.7.6');}
function grip(){
  const rows=[[89.6,25.4,29.9],[91.7,25,30.1],[93.7,25.4,30],[95.5,26.2,29.6]];
  return g('grok-sculpt-axe-wrapped-phalanges',rows.map(([y,x,end],i)=>hand('grok-sculpt-shaft-finger-'+i,`M${end} ${y-.6}C${end-.8} ${y-.9} ${x+.8} ${y-1.1} ${x} ${y-.35}C${x-.6} ${y+.25} ${x+.2} ${y+.85} ${x+1} ${y+.75}L${end-.5} ${y+.5}C${end+.5} ${y+.4} ${end+.6} ${y-.1} ${end} ${y-.6}Z`,p(`M${x+.4} ${y-.35}Q${x+1} ${y-.65} ${x+1.8} ${y-.4}`,'none',skin.light,.24),`M${end-.8} ${y-.3}Q${end-.3} ${y} ${end-.6} ${y+.3}`)).join('')+
    hand('grok-sculpt-opposed-axe-thumb','M31.8 89.3C30.7 88.1 29.1 87.8 28.1 88.1C27.3 88.5 27.6 89.1 28.4 89.5L30.3 90.7C31 91.1 31.7 90.8 32 90.3Z',p('M28.4 88.6Q29.1 88.3 29.9 88.9','none',skin.light,.2),'M30.4 89.3l.6.5'));
}
export function finish(out,variant){
  hair(out,variant);
  out.top+=g('grok-sculpt-velvet-bodice',fold('grok-left-corset-round',[[61,67,0],[62.7,76,1.25],[61.3,86,1],[60.7,92,0]],V)+fold('grok-right-corset-round',[[77.5,66,0],[76.3,76,1.1],[78.3,85,1.4],[80,92,0]],V)+l('M63.2 70C66.8 68.6 71.5 68.5 75.6 70','#a58b78',.13));
  const q=variant==='standard'?
    [[[61,105,0],[55,131,1.5],[45,164,2],[31,194,0]],[[69,106,0],[65,132,1.6],[59,166,1.9],[55,185,0]],[[111,116,0],[101,125,1.2],[89,131,1.6],[79,136,0]],[[91,147,0],[96,160,1.8],[108,175,1.2],[114,180,0]]]:
    [[[61,105,0],[54,134,1.6],[43,171,2],[32,195,0]],[[79,108,0],[82,139,1.5],[92,174,1.9],[102,197,0]]];
  out.bottom+=g('grok-sculpt-dress-weight-and-held-return',q.map((v,i)=>fold('grok-dress-volume-'+i,v,i===3?{shadow:'#4b1b31',deep:'#381326',light:'#ba6178'}:V)).join(''));
  if(variant==='standard'){
    out.hands=replaceComponent(out.hands,'grok-curve-curved-cloth-pinch-palm',pinch());
    out.fingers=replaceComponent(out.fingers,'grok-curve-articulated-axe-fingers',grip());
    out.top+=g('grok-sculpt-leather-sleeve-light',brush('grok-left-elbow-edge',[[49.6,88,0],[51.7,90.8,.32],[54.1,92,.2],[55.1,91.6,0]],'#bea2ac',.7)+fold('grok-left-sleeve-round',[[50.7,72,0],[51,80,1],[52.8,88,.8],[54,90,0]],V)+fold('grok-right-sleeve-round',[[86.2,73,0],[89,82,.7],[94,90,1],[98,94,0]],V));
    out.body+=g('grok-sculpt-deltoid-falloff',brush('grok-left-shoulder-turn',[[54.6,59.6,0],[52,61.7,.34],[50.9,65.1,.25],[49.8,69,0]],skin.light)+brush('grok-right-shoulder-turn',[[81.6,61,0],[84.2,63.1,.3],[85.8,66.5,.18],[87,70,0]],skin.light));
  }else out.hands+=g('grok-sculpt-standing-knuckles',l('M57.5 119.5C58.4 120.2 58.8 121.4 58.9 122.7M95 65.3C96.1 66.2 96.5 67.4 96.7 68.7',skin.deep,.12));
  return out;
}

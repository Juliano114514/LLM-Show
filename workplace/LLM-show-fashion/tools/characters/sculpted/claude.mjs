import {drawHair} from './hair-designs.mjs';
import {path as p,line as l,group as g,fold,hand,skin,replaceComponent,clip} from '../../fashion-brushwork.mjs';
const C={shadow:'#d1b896',deep:'#ad8d68',light:'#fffbee'};
export const changes=['Copper hair: six long curved locks and three face curls, with amber side light and deep separation at each returning bend.','Rebuilt linen underskirt folds and added sewn edges, cape pressure folds and fine localized woven strokes.','Redrew the cloth-pinching wrist and thumb; placed tension folds at the held cloth and knuckle creases at the book edge.'];
function hair(out,variant){
  const h=drawHair('claude',variant,{texture:out['front-hair']});
  out['back-hair']=h.backHair;
  out['front-hair']=h.frontHair;
}
function innerSkirt(){
  const d='M63 101C67.5 104.3 72 104.2 77 102L86 158C89.2 175 93.5 190 98 201C88.5 206.9 76.9 207.5 65 205C54.3 207.9 43.8 206 33 201C46 177 49 149 56 127Z';
  const q=[[[63,108,0],[57.5,131,1.8],[54,160,2.3],[45,192,1.8],[40,201,0]],[[67,110,0],[65,138,1.3],[64.8,169,2],[59,201,0]],[[72,110,0],[71.5,137,1.9],[76,166,1.4],[79,201,0]],[[76.5,112,0],[78,140,1.2],[84.5,172,1.8],[93,200,0]]];
  return g('claude-sculpt-linen-inner-skirt',p(d,'#fff3de','#a88b66',.23)+clip('claude-sculpt-linen-boundary',d,q.map((v,i)=>fold('claude-linen-weight-'+i,v,C)).join(''))+l('M35.7 200.5C44.6 204.9 55 206.1 65.4 203.6C77.1 205.9 86.5 205.1 95.4 200.4','#b89a70',.14,'stroke-dasharray=".65 1.2"'));
}
function skirtPinch(){return hand('claude-sculpt-skirt-pinch',
  'M98.1 125.9C99.2 125.6 100.6 125.3 101.6 124.9C102.2 126.6 103.6 128 104.1 129.5C104.7 131.5 104.2 132.9 103 134L102.3 134.6C101.8 135.1 101.2 134.8 101.5 134.2L102.5 132.5C102.9 131.8 102.8 131.2 102.3 130.8C101.4 131.9 100.4 132.8 99.6 132.9C98.9 133.1 98.5 132.5 99.2 132L100.6 130.6C99.5 131.3 98.9 131.7 98.3 131.4C97.8 131.1 98.1 130.5 98.7 130.2L100 129.4C99.1 128.4 98.3 127.2 98.1 125.9Z',
  p('M99 126.5L100.7 126C101.4 127.5 102.2 128.3 102.4 129.5L101.4 129.7C100.5 128.8 99.6 127.7 99 126.5Z',skin.light),
  'M99.9 128.4C100.6 128.6 101.3 129 101.6 129.6M102.9 131.7l-.2.7M99 131.1l.7-.4');}
export function finish(out,variant){
  hair(out,variant);
  out.bottom=replaceComponent(out.bottom,'claude-pass-pleated-cream-inner-skirt',innerSkirt());
  out.bottom+=g('claude-sculpt-overdrape-and-silk-folds',fold('claude-left-gather',[[60,109,0],[57.6,133,1.1],[51.3,154,1.4],[43,175,0]],C)+fold('claude-copper-silk',[[74,109,0],[74.9,135,.75],[80.7,166,1.1],[89,194,0]],{shadow:'#a36137',deep:'#87512e',light:'#f3c88d'}));
  out.bottom+=g('claude-sculpt-local-linen-warp',Array.from({length:9},(_,i)=>l(`M${51.6+i*.43} ${178+i*.16}q-.1 3.7-1.1 7.4M${65.6+i*.39} ${188+i*.1}q.2 3.3-.2 7`,'#c6ae87',.09,'opacity=".55"')).join('')+l('M50.7 181.3l4.2.8M50.1 183.4l4.1.8M65.3 190.2l3.5.2M65.2 192.1l3.5.2','#d8c6a4',.08));
  out.top+=g('claude-sculpt-cape-fabric',fold('claude-cape-left',[[63,59,0],[59,62,.8],[54.5,65,1.1],[49.9,66.4,0]],C)+fold('claude-cape-right',[[77.2,59,0],[81,64,.8],[85.5,69,1],[87,71,0]],C)+l('M50 69C55.1 71 61.3 66.9 65 64M78 63C80.8 69 84.6 72.1 88 72.3','#aa8b60',.12,'stroke-dasharray=".55 .85"')+fold('claude-jabot-lower',[[64,78,0],[67.2,80,1],[71,80.3,.8],[74,79,0]],C));
  if(variant==='standard'){
    out.hands=replaceComponent(out.hands,'claude-v3-curved-skirt-pinch',skirtPinch());
    out.bottom+=fold('claude-pinch-radiating-tension',[[100,133,0],[95.1,140,.8],[94,150,1],[98,167,0]],C);
    out.top+=fold('claude-elbow-compression',[[90,95,0],[92,97,.65],[94,96.5,.45],[95,95,0]],C);
    out.fingers+=g('claude-sculpt-book-knuckle-planes',l('M55 85.1l.55-.4M55.8 87.4l.6-.4M56.2 89.3l.6-.3',skin.deep,.13));
  }else out.hands+=g('claude-sculpt-standing-palm',l('M59.4 120.2C60.6 121.2 61.1 122.5 61.2 123.8M95.1 66.8C96.2 67.5 96.5 69.1 96.8 70.4',skin.deep,.12));
  return out;
}

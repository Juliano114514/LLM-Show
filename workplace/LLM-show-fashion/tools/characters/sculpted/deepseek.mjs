import {drawHair} from './hair-designs.mjs';
import {path as p,line as l,group as g,fold,brush,hand,skin,replaceComponent,clip} from '../../fashion-brushwork.mjs';
const W={shadow:'#c2ccdd',deep:'#a2b2c9',light:'#fffefd'};
const B={shadow:'#142640',deep:'#0f2038',light:'#7295b7'};
export const changes=['Blue hair: eight open flowing locks with darker returning edges and fine pale fibres; short cheek curls stay separate from the neck.','Rebuilt the apron as one rounded cotton contour with curved gathered folds, sewn edges and a softly shaded navy skirt.','Redrew the skirt-pinching fingers, bowl thenar plane, upper-sleeve pressure and bib darts.'];
function hair(out,variant){
  const h=drawHair('deepseek',variant,{texture:out['front-hair']});
  out['back-hair']=h.backHair;
  out['front-hair']=h.frontHair;
}
function apron(){
  const d='M58 103C64 106.2 74.4 106.2 81 103C82.3 116.5 86.8 132.3 90.5 149.5C94.8 166.5 81.6 175.7 68 175.7C59.4 175.4 51 172.8 47.8 167.1C45.7 163.7 45 159.7 46.2 153C49.1 135 54.3 118.4 58 103Z';
  const folds=[
    [[60,106,0],[57.6,115,1.4],[59.2,124,2.2],[67.6,129,2],[77,126,.8],[82,123,0]],
    [[67,108,0],[65,117,.8],[67.8,124,.9],[73,125,0]],
    [[54,130,0],[56.2,140,1.5],[66,145,2.3],[77,144,1.9],[86.6,138,0]],
    [[50,147,0],[53.6,156,2.4],[63,162,1.8],[72.4,163,.7],[84.3,158,0]],
    [[82,111,0],[84,126,.65],[88.6,146,1],[90,157,0]],
    [[48.5,158,0],[51,167,.9],[59.5,172,1.2],[69,173,0]]
  ].map((q,i)=>fold('deepseek-apron-soft-'+i,q,W)).join('');
  const stitches=l('M58.7 105.5C55.6 120.3 49.5 139.2 47.7 154.6C44.4 170.8 65 179.8 80.3 172.8C90.4 168 93 161.1 89 147.5C85 132.1 81.5 116.3 80.3 105.3','#8e9fb7',.13,'stroke-dasharray=".55 1.15"');
  return g('deepseek-sculpt-rounded-cotton-apron',p(d,'#f7f8fc','#8e9fb5',.27)+clip('deepseek-sculpt-apron-boundary',d,folds)+stitches);
}
function pinch(){return hand('deepseek-sculpt-skirt-pinch',
  'M28.7 118.9C30.2 119.5 31.6 120.2 33 121C34.5 120.4 35.9 120.3 37.1 121.3L38.7 122.8C39.5 123.6 39 124.3 38.3 123.9L36.5 122.8C35.5 122.2 34.8 122.7 35.1 123.6C35.6 124.8 36.4 125.4 37 126C37.8 126.7 37.2 127.4 36.5 126.9L34.1 125.2C34.4 126.1 34.8 126.8 35.1 127.4C35.5 128.2 34.8 128.7 34.2 128L32.5 126.2C32.6 127 32.9 127.3 32.8 127.8C32.7 128.5 32 128.5 31.4 127.7C29.7 125.7 28.4 123.8 28.3 122Z',
  p('M29.4 120.3C30.8 120.6 32.1 122 33.6 122C32.5 123 32.5 124 32.9 124.9C31.2 124.5 30.1 122.8 29.4 120.3Z',skin.light),
  'M30.5 122.2C31.1 122.5 31.6 123.1 31.8 123.8M33 124.3l.8.8M35.8 122l.9.6');}
export function finish(out,variant){
  hair(out,variant);
  out.bottom=replaceComponent(out.bottom,'ds-pass-broad-rounded-sewn-apron',apron());
  const tension=brush('deepseek-skirt-left-convex-surface',[[55,113,0],[50,136,2.4],[45,161,3],[36,189,2],[34,194,0]],'#52749b',.6)+brush('deepseek-skirt-right-convex-surface',[[83,116,0],[87,139,2.3],[93,164,2.8],[101,189,1.7],[104,193,0]],'#4d6d96',.65)+brush('deepseek-front-hem-surface',[[70,168,0],[72,181,2.1],[70,198,2.4],[68,200,0]],'#52719a',.5)+[[[58,106,0],[52,133,1.8],[48,161,2.3],[38,190,0]],[[76,108,0],[77,137,1.1],[83,166,2],[84,196,0]],[[84,124,0],[90,151,1.6],[99,183,1.8],[104,193,0]]].map((q,i)=>fold('deepseek-navy-weight-'+i,q,B)).join('');
  out.bottom=replaceComponent(out.bottom,'ds-pass-skirt-tension-planes',g('deepseek-sculpt-navy-cloth-weight',tension));
  out.bottom+=g('deepseek-sculpt-navy-woven-wave-motifs',[0,1,2].map(row=>[0,1,2,3].map(col=>{
    const x=52+col*7,y=181+row*4;
    return l(`M${x} ${y}q1.8-2 3.5 0t3.5 0M${x+.4} ${y+.65}q1.5-1.6 3.1 0t3.1 0`,'#839cba',.11,'opacity=".38"');
  }).join('')).join(''));
  out.top+=g('deepseek-sculpt-bib-dart-and-piping',fold('deepseek-bib-dart-left',[[63.2,64,0],[63.8,70,.75],[62,79,0]],W)+fold('deepseek-bib-dart-right',[[76,65,0],[76,73,.6],[79,80,0]],W)+l('M58.7 88.7C65.5 90.2 73.1 90.3 80.3 88.4','#9baecd',.13,'stroke-dasharray=".6 1.1"'));
  if(variant==='standard'){
    out.hands=replaceComponent(out.hands,'ds-anatomy-left-curved-skirt-pinch',pinch());
    out.hands+=g('deepseek-sculpt-bowl-thenar-turn',p('M117.4 78.3C119.6 77.7 120.5 79.9 120.8 81.5C119.9 81.1 119.5 79.8 118.6 79.6Z',skin.shadow)+l('M119 80.5C119.6 80.3 120.1 80.5 120.4 80.8',skin.deep,.12));
    out.top+=g('deepseek-sculpt-sleeve-flexion',fold('deepseek-left-upper-sleeve',[[51,67,0],[48.4,77,.85],[43.1,87,1],[41,91,0]],B)+fold('deepseek-right-upper-sleeve',[[85,69,0],[89.3,80,.75],[96.7,92,1],[100,95,0]],B)+l('M38.9 95.6C40.3 97 41.4 96.6 42.4 95.6M99 98C100.5 100.2 102 100.6 103.7 99.4','#91abc6',.17));
  }else out.hands+=g('deepseek-sculpt-standing-palm-turn',l('M58 117.8C58.7 119 59.1 120.1 59.4 121.4M94 69.5C94.9 69.1 95.6 69.5 96.1 70.3',skin.deep,.12));
  return out;
}

import {makeGrokAnatomy,farLegD,nearLegD} from './grok-anatomy.mjs';
import {path as p,line as l,group,clip,fold,replaceComponent} from '../../fashion-brushwork.mjs';
import {hairSurface,hairPalettes} from '../../fashion-hair-surface.mjs';
import {sourceGrokAnatomy} from './grok-source-anatomy.mjs';
import {grokTextileVocabulary,textilePatch,grokBoundBoots,grokStockings,grokStandardSleeves} from './grok-wardrobe.mjs';
import {grokCollarReturns,grokHeadwearVolume,grokAxeFaces,grokVampireEars,grokOrnamentalHollows} from './grok-hardware.mjs';
import {grokMotherHair} from './grok-mother-hair.mjs';
import {grokNativeMaterial as material,grokMaterialProvenance} from './grok-native-materials.mjs';
import {grokBodiceMother,grokGownPressure,grokGarmentMotherProvenance} from './grok-garment-mothers.mjs';
import {grokLayeredSkirt} from './grok-layered-skirt.mjs';
import {grokPinchedCloth} from './grok-grip.mjs';
const g=(n,s,tf='')=>group('grok-remake-'+n,s,tf);
const C={ink:'#29232f',dark:'#24212b',deep:'#11131e',plum:'#574252',fold:'#745766',wine:'#63243e',wineLight:'#a14c65',gold:'#bf9d67',goldLight:'#f2d8a7',goldDark:'#76543a',white:'#fff7ec'};
const metal=`<defs><linearGradient id="grok-remake-gold" x1="0" y1=".1" x2="1" y2=".7"><stop stop-color="#72513a"/><stop offset=".28" stop-color="#c5a06b"/><stop offset=".48" stop-color="#f7dfb2"/><stop offset=".7" stop-color="#ba8d57"/><stop offset="1" stop-color="#7e5b3e"/></linearGradient></defs>`;
function seal(x,y,r=2.1,tilt=-21){
 return g('orb-seal',p(`M${-r} 0C${-r} ${-r*1.35} ${r} ${-r*1.35} ${r} 0C${r} ${r*1.35} ${-r} ${r*1.35} ${-r} 0Z`,'#201e29','url(#grok-remake-gold)',.53)+
 p(`M${-r-1.4} ${r+.6}L${r+1.5} ${-r-.75}L${r+.8} ${-r-.8}L${-r-1.3} ${r-.1}Z`,'url(#grok-remake-gold)')+
 l(`M${-r*.6} ${-r*.6}C0 ${-r*.95} ${r*.4} ${-r*.78} ${r*.7} ${-r*.43}`,C.goldLight,.18)+
 p(`M0 ${-r-1.7}l.6 .9-.6 .8-.5-.8ZM${r+1.3} .1l-.65 .48-.45-.48 .45-.45ZM0 ${r+1.5}l-.5-.7.5-.6.5.6Z`,C.gold,C.goldDark,.14),`translate(${x} ${y}) rotate(${tilt})`);
}
function branch(x,y,scale=1,mirror=1){
 return g('embroidered-sprig',l('M0 0C.8-4.8-1.5-8.7.2-13.2C1.3-16 .7-18.6-.4-20M-.2-6.6C-3.1-8.5-4.2-10.2-4.9-13M.2-10.1C3.6-12.5 4.5-14.1 4.3-17.4',C.gold,.18)+
 p('M-.2-7.3C-3.8-8.1-4.2-10-3.6-11C-1.2-10.6-.4-8.9-.2-7.3ZM.2-10.4C3.1-10.5 4.1-12.7 3.7-13.8C1.5-13.4.7-12 .2-10.4ZM-.2-13.7C-3.4-14.9-3.6-16.7-2.8-17.3C-.4-16.6-.1-15.4-.2-13.7ZM.2-16.5C2.2-16.5 3.2-18.4 2.7-19.1C.9-18.7.5-17.6.2-16.5Z',C.gold)+
 p('M-.2-20C-1.8-21.5-.8-22.8.4-22.4C1.1-22 .8-20.7-.2-20Z',C.gold,C.goldDark,.13),`translate(${x} ${y}) scale(${scale*mirror} ${scale})`);
}
function chain(points){return points.map(([x,y,a=0],i)=>`<ellipse cx="${x}" cy="${y}" rx=".63" ry=".36" transform="rotate(${a} ${x} ${y})" fill="none" stroke="${i%4===1?C.goldDark:C.gold}" stroke-width=".19"/>`+l(`M${x-.27} ${y-.17}q.28-.15 .55-.02`,C.goldLight,.1)).join('');}

function top(includeSleeves=true){
 const bodiceD='M54.7 65.8C60 64.5 65.9 66.6 70 70.3C74.2 66.5 79.4 66.5 83.2 67.1C84.8 71.3 85.7 75.3 82.7 80.5C80.8 83.8 80.5 86.7 81.4 90.2C84.3 94.8 88 98.2 90.7 103.1C85.6 103.2 80.7 104.7 76.1 105.7L70.7 110.1L64.3 106C60.2 104.7 55.4 103.6 51.7 102.9C54.5 97.5 57.2 92.9 58.8 88.6C59.8 84.6 57.4 80.4 55.9 76.1C54.8 72.8 54.1 69.1 54.7 65.8Z';
 const volume='<defs><linearGradient id="grok4-corset-side-return" gradientUnits="userSpaceOnUse" x1="52" y1="88" x2="91" y2="98"><stop stop-color="#191521"/><stop offset=".3" stop-color="#4b3349"/><stop offset=".58" stop-color="#332336"/><stop offset=".8" stop-color="#4e3549"/><stop offset="1" stop-color="#17131e"/></linearGradient></defs>';
 let s=metal+volume+g('fitted-velvet-bodice',p(bodiceD,'url(#grok4-corset-side-return)',C.ink,.42)+clip('grok-remake-bodice-volume',bodiceD,
 grokBodiceMother()+clip('grok4-corset-whole-waist-fan','M47 95H95V112H47Z',grokGownPressure('corset-peplum-whole-pressure','translate(0 1)')))+
 clip('grok4-corset-open-hem-return',bodiceD,p('M52.1 102.7C57.2 103.5 61.4 105.2 65.9 107.3C67.9 108.2 69.4 109.3 70.7 109.7C72.6 108.9 74.5 107.2 76.8 106.1C81.2 104.2 85.3 103.1 90.5 102.8C86 103.3 81.8 104.5 77 106.8C74.6 108 72.6 109.7 70.7 110.1C69.1 109.6 67.3 108.3 65.4 107.5C60.7 105.2 56.8 104.1 52.1 103.1Z','#17131f'))+
 l('M57.2 67.5C62 67 66.8 69.4 70.1 72C73.9 68.6 78.2 68.2 81.6 68.3',C.gold,.34)+
 l('M61.7 77.4C61.8 83.3 61 89.5 58.4 96.2M78.1 77.7C77.6 84.7 78.1 91.4 82.1 98.5','#8e714f',.21)+
 l('M62.2 78C62.3 85 61.2 91.5 59.2 96.1M78.8 78.6C78.1 84.5 79.3 91.9 82.5 97.7','#bca079',.1)+
 seal(70.9,93.1,3.5,-12)+seal(70,72.6,1.3,-20));
 // R07 / GK-R06-01: the original p07 has tall wine-lined collar leaves,
 // a dark turned lip and a scalloped neck band, not a shallow lapel V.
 // The lower sewing edge, bow, throat seal and shoulder ruffles stay fixed.
 const collarTone='<defs><linearGradient id="grok-r07-wine-collar-left" gradientUnits="userSpaceOnUse" x1="54" y1="52" x2="66" y2="63"><stop stop-color="#9e3654"/><stop offset=".48" stop-color="#8c2f4b"/><stop offset="1" stop-color="#5c2038"/></linearGradient><linearGradient id="grok-r07-wine-collar-right" gradientUnits="userSpaceOnUse" x1="84" y1="52" x2="75" y2="63"><stop stop-color="#8d304c"/><stop offset=".55" stop-color="#7a2944"/><stop offset="1" stop-color="#4f1c32"/></linearGradient></defs>';
 s+=g('high-vampire-collar',collarTone+p('M52.5 50.5C58.4 51.8 64.7 57.1 70.4 61C75.4 57.6 80.4 52.3 85.8 50.9L82.2 66.7C77.8 65 73.8 64.1 70.4 65.5C66.5 64.4 62.1 65.1 57.6 67.2Z',C.dark,C.ink,.39)+
 p('M54.1 52.2C60 54 65.1 57.9 69.2 61.8L63.9 65.1C58.9 62.9 56.3 57.6 54.1 52.2Z','url(#grok-r07-wine-collar-left)')+
 p('M84.1 52.5C78.9 54.6 75.3 58.2 71.4 61.9L77.8 65.1C80.7 62.2 82.8 57.5 84.1 52.5Z','url(#grok-r07-wine-collar-right)')+
 p('M54.1 52.2C55.6 57.8 57 61.8 59.3 64.6L60.6 64.2C58.2 61.4 56.8 57.5 54.1 52.2Z','#451b30')+
 p('M84.1 52.5C82.7 57.6 81.9 61.7 80.2 64.4L79.2 64C80.7 61.2 82.3 57.4 84.1 52.5Z','#351527')+
 // Post-release R07 audit: native1031454-442 p19 uses a short returned
 // light, while1017384-448 p52.s5 compresses unequal folds at one root.
 // These are new Grok facing planes, not transplanted native silhouettes.
 g('r07-native-informed-collar-facings',
  clip('grok-r07-left-facing-pressure','M54.1 52.2C60 54 65.1 57.9 69.2 61.8L63.9 65.1C58.9 62.9 56.3 57.6 54.1 52.2Z',
   p('M58.9 54.5C60.5 56.2 63.5 57.5 65.8 59.6C66.8 60.4 67.7 61.1 68.4 61.8C67 61.5 65.7 61 64.5 60.3C62 58.9 60.2 57.8 58.9 54.5Z','#a34560')+
   p('M62.8 59.9C63.9 60.7 64.7 62.1 64.8 63.8L63.9 65.1C63.8 63.1 63.4 61.8 62.8 59.9Z','#43192f')+
   p('M61.6 59.3C62.8 60.5 63.2 61.8 63.5 63.3C62.9 62.4 62.3 61.7 61.5 61.1C62.3 61.6 62.2 60.4 61.6 59.3Z','#bb6475'))+
  clip('grok-r07-right-facing-pressure','M84.1 52.5C78.9 54.6 75.3 58.2 71.4 61.9L77.8 65.1C80.7 62.2 82.8 57.5 84.1 52.5Z',
   p('M80.7 55.9C78.9 58.1 76.9 59.7 75.1 61.1C75.8 61 76.3 61.5 76.6 62.6C77.2 61.4 78.4 60.8 79.2 59.9C80 58.8 80.5 57.4 80.7 55.9Z','#a1465f')+
   p('M78.4 60.8C78 61.9 78.4 63.3 79.4 64.2C78 64 77.4 63 77.5 62C77.5 61.4 77.9 61 78.4 60.8Z','#341729')+
   p('M79.8 59.1C79.2 60.4 79.4 61.6 80.1 62.5C79.1 62 78.8 60.8 79.2 59.8Z','#b35c70'))+
  p('M53.7 51.8C56.1 52.6 58.4 54 60.1 55.2C57.8 54 55.8 53.2 54 52.3Z','#c17a83')+
  p('M83.8 52.4C81.7 53.4 80 54.8 78.8 56.1C80 55.3 81.8 54.3 83.6 53.5Z','#b86b7a'))+
 p('M64.4 56.1C65.3 56.3 65.3 57.4 66.6 57C67.8 56.8 68.6 58.4 70.4 58.3C72.2 58.3 73 56.8 74.2 57C75.4 57.1 75.8 55.8 76.4 55.7L75.7 61.8C73.7 63 71.9 64.5 70.4 65.5L64.5 62.8Z','#211a27','#95704f',.19)+
 p('M69.4 60.8C67.1 59.9 64.1 60.6 63.4 62.2C64.9 64 67.4 65.1 69.8 64.8C72.7 65 75.1 63.5 76.2 62C74 60.3 71.4 60.1 69.4 60.8Z','#1a1823',C.ink,.23)+seal(70.1,62.4,2.05,-14)+
 p('M67.8 64.8L63.9 70.8L68.4 69.8L70.1 66.8L73.3 70.1L76.5 70.8L72.1 64.5Z',C.dark,C.goldDark,.19));
 // Two complete turned linen bands, with unequal return thickness. Native
 // pressure paint is inside the band; its closed plane never forms the hem.
 const laceLeft='M52.9 65.8C54.1 63.5 55.3 65.3 56.7 64.1C58.1 63.7 59 65.9 60.4 65.1C62.1 64.7 63.1 67 64.2 66.7C66.1 66.1 66.9 68.3 68.8 68.9L69.3 71.3C66.4 71 65 68.8 62.9 69.1C60.8 69.5 59.1 67.3 57 68.1C55.1 68.9 53.9 67.6 52.9 65.8Z';
 const laceRight='M72.4 69.2C73.5 68.3 74.5 66.4 76 66.9C77.6 67.2 77.5 64.9 79.1 65.1C81.3 65.5 81.9 63.8 83.8 65C85 66.5 83.5 68.5 81.7 68.8C79.3 67.7 78 69.9 76.2 69.4C74.8 69.2 73.7 71.7 72.1 71.3Z';
 s+=g('unequal-turned-linen-neckline',p(laceLeft,C.white,'#9b8b92',.17)+clip('grok4-left-linen-pressure',laceLeft,material('cloth-white-pressure-fork','left-linen-fork',{palette:'linen',transform:'translate(56 62) rotate(-17)'}))+p('M63.1 66.8C64.3 68.3 66.2 68.1 66.8 69.7L65.6 69.5C64.8 68.7 63.4 68.7 63.1 66.8Z','#b6a0ac')+p(laceRight,C.white,'#9b8b92',.17)+clip('grok4-right-linen-pressure',laceRight,material('cloth-white-pressure-fork','right-linen-fork',{palette:'linen',transform:'translate(82 63) rotate(12) scale(-1 1)'}))+p('M74 69.2C75.3 68.3 76.2 68.7 77.3 67.8L76.8 69.3L75.6 69.4L74.2 70.3Z','#b8a6af'));
 s+=grokCollarReturns();
 if(includeSleeves)s+=sleeves();
 return s;
}

function sleeves(){
 const velvet={shadow:'#17131e',deep:'#0c0d17',light:'#8b687a'};
 const leftD='M48.6 66.7C51.3 68.2 54.7 68.5 57.3 67.2C58.7 73.4 57.6 82.5 56.4 88.7C56.5 94 54.8 97.9 50.2 98.9C43.8 100.4 36 98.9 28.3 96.8L29.8 86.8C35.6 87.7 41.3 89.2 46 89C45.8 82.5 45.8 73.7 48.6 66.7Z';
 const rightD='M82.8 67.4C86.1 68.8 88.4 69.5 91.3 69.1C91.6 78.6 95.5 87.3 101 94.1C105.5 97.7 110 99.7 115.7 102L113.2 111.2C105.4 109.2 98.3 105.1 92.9 99C86.8 91.3 82.6 79.6 82.8 67.4Z';
 return g('articulated-black-sleeves',p(leftD,C.dark,C.ink,.45)+clip('grok-remake-left-sleeve',leftD,
 p('M50 68.5C47.9 75.5 47.6 83.5 49.1 88.9C50.5 92.7 50.6 94.3 47.9 95.6C42.5 96.8 35.8 94.7 29.2 93.3L29 95.7C35.8 98.1 43.8 99.2 49.8 97.7C54.7 96.6 53.5 92.3 52.4 88.2C50.9 81.6 52.8 73.5 53.9 69Z','#4a3547')+
 p('M54.5 71.9C53 78.7 53.9 86.2 54.6 88.8C55.8 91.4 54.6 94.9 52.6 96.5C55.6 96.2 57 93.4 56 89.5C55.5 84.2 56.7 76.1 54.5 71.9Z','#0f1019')+
 fold('grok-remake-left-puff',[[50,69,0],[48.9,74,.8],[48.7,79,.45],[49.3,82,0]],velvet)+
 fold('grok-remake-left-elbow',[[48,87,0],[51,90,1.1],[51.9,93,.7],[49.8,95.5,0]],velvet)+
 fold('grok-remake-left-forearm',[[31.9,91,0],[39,93.4,.55],[45.5,94,.65],[49.1,93.1,0]],velvet))+
 l('M48.7 70.1C47.4 78 47.2 83.8 48 88M32.6 88.9C38.1 90.8 43.7 91.2 48.7 91.1',C.goldDark,.27)+
 p(rightD,C.dark,C.ink,.45)+clip('grok-remake-right-sleeve',rightD,
 p('M86 69.5C86.8 78.5 89.5 86.6 94.7 94.7C99.7 102.4 106.7 105.9 113.8 108L114.4 106.1C105.6 103.4 99.6 99 95.7 92.8C90.8 84.9 89.8 77 89.1 70.7Z','#50394c')+
 p('M84.3 74.7C85.5 84.7 88.6 91.5 93.9 98.7C98 103.3 102.5 106 107.7 107.3C98 103.1 94.4 96.6 90.9 88.9C88.6 83.8 86.7 77.7 84.3 74.7Z','#15131e')+
 fold('grok-remake-right-puff',[[88.6,71,0],[90.6,77,.7],[91.3,81,.6],[93,85,0]],velvet)+
 fold('grok-remake-right-elbow',[[92.4,90,0],[95,93.6,.8],[98,95.3,.9],[100.9,96.5,0]],velvet)+
 fold('grok-remake-right-forearm',[[103,101,0],[108,104,.6],[113.1,105.9,.5],[114,107,0]],velvet))+
 l('M87.3 70.8C87.6 81.6 91.9 91.2 98.6 97.1M99.1 97.6L111.7 104.6',C.goldDark,.25)+
 // Two returned cuffs with separate gold edging and unequal linen tabs.
 p('M29.2 86.3C32.2 86.5 35.2 87.4 37.3 88.4L36.1 100C33.3 99.9 29.9 98.8 27.4 97.9Z','#29202d',C.gold,.3)+
 p('M30.7 88.3C31.2 88.8 31.9 89.8 31.4 90.7C32.6 90.4 33 91.4 32.2 92.4C33.7 92.7 33.6 93.8 32.5 94.5C33.6 95.3 33.1 96.3 31.8 96.4C32.4 97.5 31.5 98.2 30.5 97.6L29.4 96.1L30.4 94.5L29.3 92.8L30.2 91Z',C.white,'#b5a2a5',.21)+
 l('M33.5 88.3L32.8 98.4',C.goldLight,.18)+branch(35.7,97.9,.28,-1)+
 p('M108.1 98.4C111.2 99.6 114.7 101 117 102.5L114.5 112C112 110.9 109 109.9 105.5 109Z','#29202d',C.gold,.3)+
 p('M112.9 101.8C113.8 101.3 115 102.3 114.5 103.6C116 103.5 116.4 104.8 115.1 105.6C116.1 106.8 115.3 107.8 114.1 107.5C114.2 108.9 113.1 109.3 112.4 108.2C111.3 109.1 110.4 108.2 110.9 107L109.2 106.8L110.5 105.3L110 103.6L111.7 103.6Z',C.white,'#b3a0a5',.21)+
 l('M108.4 101L115.4 104',C.goldLight,.16)+branch(109,108,.24,1));
}

function skirt(){
 const V={shadow:'#14111c',deep:'#0b0c16',light:'#876976'};
 const groundD='M53 100.8C62.2 103.1 72.5 104.2 80.1 102.9C81.3 119.7 75.8 138.5 69.9 154.4C63 171.2 60.8 190.9 57.6 208.7C44.4 213.3 28.4 209.3 16.9 203.5C24.6 184.8 31.1 165 37.9 146.9C44.3 129.4 49.1 114.4 53 100.8Z';
 let s=metal+g('covered-hip-under-drapes',p('M53 99.5C65 103.6 82 104.2 91.5 101.5C92.7 108.1 95.2 115 95.7 123L81 135L69 134L51 126Z','#302533',C.ink,.3)+p('M78.9 105.9C86.3 106.8 89.7 111 91.3 116.7L85.2 123.5C84.4 117 82.4 111.4 78.9 105.9Z','#4a3447'))+g('weighted-inner-skirt',p(groundD,C.dark,C.ink,.48)+clip('grok-remake-skirt-ground',groundD,
 p('M58.2 104.4C43.5 133.9 39.4 169.5 24.1 201.8L31 206.1C47.7 168.2 49.3 132.1 64 105.8Z','#4f3a4c')+
 p('M74.3 107.9C68.6 141.8 62.8 175 56.6 205.3L62 207.3C69.6 174.3 73.1 141.8 76.9 109.2Z','#3d2e40')+
 p('M91.8 111.7C92.6 140.8 101.5 178 113.2 202.6L117.5 204.4C108.7 181.2 98.1 142.7 96.3 124Z','#50384a')+
 fold('grok-remake-left-ground-fold',[[53,115,0],[44,146,1.4],[33,181,1.8],[23,201,0]],V)+
 fold('grok-remake-front-ground-fold',[[68,112,0],[64,146,1.3],[59,183,1.6],[56.4,207,0]],V)+
 fold('grok-remake-far-ground-fold',[[86,119,0],[89,153,1.7],[102,187,1.4],[112.7,205,0]],V)));
 const pleats=[20,25,31,37,44,50,55];
 s+=g('turned-black-petticoat',pleats.map((x,i)=>p(`M${x} ${202.5+(i%3)*.7}C${x+1} 205.1 ${x+.5} 207.4 ${x+1.8} ${209+(i%2)*1.1}L${x+6} ${209.8+(i%3)*.5}L${x+4.4} ${203.5+(i%2)*.8}Z`,i%2?'#342c3b':'#4a3b4b',C.ink,.23)+l(`M${x+2.2} 204.5l1.1 4.7`,'#7e6571',.14)).join(''));
 // Visible wine facing runs from the raised hand, then rolls under at the hem.
 const wineD='M83.9 107.1C95.1 113.8 106 113.8 115.1 108.3C116.8 116.6 112.7 127.2 112.3 137.7C111.7 156.5 117.9 179 128 192.8C121.9 200.2 112.1 203 103.4 198.4C94.8 188.3 87.1 169.2 82.5 151.2C78.5 134.6 79.6 120.8 83.9 107.1Z';
 s+=g('wine-return-and-lifted-front',p(wineD,C.wine,C.ink,.4)+clip('grok-remake-wine-facing',wineD,
 p('M86.5 121.6C86.1 139.1 92.9 164.6 106.6 192.3L112.6 196C101.4 173.4 95.6 148.8 92.4 130.7Z','#87304e')+
 p('M110.1 122.8C105.9 143.1 111.9 169.5 121.7 191.3C113.9 191.9 107.1 187.2 101.5 180.3C106.6 189.9 114.7 197.7 123.6 194.1C116.3 177.2 110.6 150.5 113 137.7Z','#a14e66')+
 fold('grok-remake-wine-fall',[[89,128,0],[92,152,1.3],[103,183,2],[110,195,0]],{shadow:'#41142c',deep:'#241321',light:'#c47083'})+
 fold('grok-remake-wine-return',[[111,144,0],[112,164,1.4],[120,186,1.5],[126,192,0]],{shadow:'#42152c',deep:'#241321',light:'#c77d8d'})));
 const leftD='M53.1 100.9C61.4 102.4 69 103.8 76.6 104.5C75.8 125.2 69.7 144.5 61.6 165C55.4 181.2 48.5 195.8 43.8 205.8C34.3 206.1 25 202.2 21.5 199.5C29.9 179.2 35.5 156.8 43.3 135.9C47.9 123.9 50.9 111.3 53.1 100.9Z';
 s+=g('long-left-embroidered-drape',p(leftD,'#2d2433',C.ink,.4)+clip('grok-remake-left-drape',leftD,
 p('M56.6 104.4C48.1 132.4 43.2 166 28.9 198.3L33 201C48.6 169.8 49.9 137.9 60.9 105.1Z','#5a4053')+
 p('M71.2 108.8C68.8 134.5 59.4 160.9 51.2 180.6C47 190.7 43.8 198.7 41.8 203.9L44 204.5C58.4 175.6 69.1 143.4 74.2 116.2Z','#15121e')+
 fold('grok-remake-left-drape-fold',[[56,111,0],[50,140,1.1],[43,171,1.8],[30,199,0]],V))+
 l('M54.1 104.2C50.6 123.6 44.4 141.6 38.8 160.8C33.7 178.2 28.5 191.4 24.2 198.8C29 202.1 35.8 204.1 42.8 204.4',C.gold,.42)+
 l('M55.4 104.7C51.4 124.2 46.5 142.3 40.4 160.6M25.4 198.5C30.4 201.2 36.4 203 42.4 202.8',C.goldLight,.15)+
 branch(38,190,.83,-1)+branch(46,167,.65,1)+branch(53,143,.42,-1)+seal(62.4,124,2.15,-18));
 const liftedD='M76.1 103.7C87.4 112.7 100.9 117.2 114.9 107.7C118.8 112.5 115.7 121.8 113.4 127.6C108.4 140 108.5 154.4 113.5 168.9C118.5 180.2 122.8 186.8 125.8 190.2C115.4 198.7 105 197.4 99.2 190.7C89.4 177.5 83.5 161 80.9 147C78.5 134 76.3 120.2 76.1 103.7Z';
 s+=g('skirt-held-at-right-hand',p(liftedD,'#302431',C.ink,.42)+clip('grok-remake-raised-drape',liftedD,
 p('M81.4 109.3C87.5 117.9 100.4 123.4 112.8 112.5C106.6 122.2 97.2 127.4 86.8 123.2L82.4 131.6Z','#574052')+
 p('M113.7 119.4C105.4 127.2 99.6 130.8 87.7 133.5C84.5 135 83.2 138.4 84.1 143.1C88.7 136.1 95.2 134.9 101.6 131.6C109.3 127.8 112.3 124.7 113.7 119.4Z','#15121e')+
 p('M110.1 135.8C107.5 155.7 112 175.6 121.1 188C116.9 191.1 111.8 192.6 107.1 191.4C115.5 196.3 120.1 193.8 124.7 190.3C115.8 178.1 110.9 158.1 113.1 144.7Z','#5b4051')+
 fold('grok-remake-lift-tension',[[113.7,110.5,0],[106,119,1.15],[96.2,124.8,1.5],[86.7,128.8,.65],[82.9,136.2,0]],V)+
 fold('grok-remake-raised-weight',[[91,141,0],[94,161,1.2],[105,183,1.6],[111,193,0]],V))+
 l('M77.6 106.8C86 120.6 99.1 126.9 114.5 111M83.1 140.7C93.3 134.6 106.8 132.3 114.8 117M101.1 189.7C107.6 196.4 116.4 196.1 124 190',C.gold,.42)+
 l('M84.3 139.8C93.1 134.4 102.5 133.4 109.4 126M102.3 189.2C108.1 194.6 116 194.6 122.9 190',C.goldLight,.14)+branch(110,186,.72,1)+branch(92.4,139,.52,1)+seal(104,128.3,2.9,-22));
 s+=g('hip-chain-belts',chain([[54,100.5,-10],[57,101,0],[60,102.1,15],[63,103.3,20],[66,104.4,17],[69,104.8,5],[72,104.6,-5],[75,103.9,-15],[78,103,-15],[81,102.4,-10],[84,102.3,5],[87,103,15],[90,104.4,20],[93,105.6,20],[96,107,20],[99,108.1,15],[102,108.8,5],[105,108.9,-5],[108,108.4,-15],[111,107.7,-20],[113,107,-20]])+
 seal(52.2,104.8,2.5,-15)+seal(84.4,111,2.8,-16)+
 p('M52.2 108.6l-.8 4.1-1.6-.1 1.1-3.8ZM83.9 115.3l1.2 5.2-2.2-.3.1-4.7Z','url(#grok-remake-gold)',C.goldDark,.17));
 return s;
}

function stockingsAndShoes(a){
 const defs=`<defs><linearGradient id="grok-remake-stocking" x1="0" x2="1"><stop stop-color="#302837"/><stop offset=".35" stop-color="#554453"/><stop offset=".7" stop-color="#715b6a"/><stop offset="1" stop-color="#382b3d"/></linearGradient></defs>`;
 const stockings=g('stockings-on-same-legs',defs+clip('grok-remake-far-stocking','M0 139H140V219H0Z',p(farLegD,'url(#grok-remake-stocking)',C.ink,.35))+
 clip('grok-remake-near-stocking','M0 138H140V220H0Z',p(nearLegD,'url(#grok-remake-stocking)',C.ink,.36))+
 p('M75 139.4C78 140.4 83.5 140.7 87.1 139L86.3 144C82.7 145.3 77.3 144.8 74.3 143.8Z','#2d2333',C.goldDark,.2)+
 seal(80.9,141.1,1.6,-20));
 const nativeToe=g('source-footprint-boot-toe',`<style>.grok-remake-boot-foot path:not([fill="none"]){fill:#302635!important}.grok-remake-boot-foot path[stroke]{stroke:#29232f!important}</style><g class="grok-remake-boot-foot">${clip('grok-remake-boot-toe-silhouette','M54 207H85V220H54Z',a.parts['front-leg'])}</g>`);
 const boots=g('native-scale-heeled-boots',metal+nativeToe+
 p('M52.1 201.2C54.3 202 57.3 202 59.9 201.1L59.6 210.5C60.2 213 62.2 214.7 62.1 216.8C62.2 219.2 59.7 220.4 56.3 220C53 219.7 50.4 218.8 50.5 216.8C50.4 213.6 51.6 208.1 52.1 201.2Z','#292330',C.ink,.43)+
 p('M54.1 204.3C55.4 205.2 56.8 205.1 58.6 204.5L58.4 209.8C57.1 210.6 55.6 210.5 53.6 209.6Z','#705869')+
 p('M52.5 214.8C55.2 213.7 58.8 214.7 60.2 216.6C58.4 216.1 54.5 216.1 52.5 216.7Z','#8a6e7c')+
 l('M51.9 217.5C54.6 219 58.6 219.5 61 218',C.goldDark,.28)+
 p('M68.1 199.1C70.6 201 74.5 201.3 77 199.3C76.4 203.9 76.4 207.9 78.6 210.2C80.7 212 83.5 212.8 84.5 214.2C85.3 216.3 81 218 77.6 218.3C72.2 220.1 68 221 64.8 220.1C62.1 219.5 62.7 217.4 64.5 215C66.2 212.4 67.6 209 67.8 205.5Z','#28212e',C.ink,.47)+
 p('M77.8 211.2C78.9 212 80.8 212.8 82.1 213.4L81.7 217L80.1 217.4L79.7 215.3L76.2 215.8Z','#171520',C.ink,.2)+
 p('M69.8 201.8C71.4 202.8 73.4 202.7 75.4 201.8L74.6 207.3C72.7 207.8 70.4 207.5 68.8 206.7Z','#5e485b')+
 p('M69.3 208.6C71.1 209.9 73.9 210 75.7 209.1L77.7 211.8C74.5 212.9 70.9 212.2 68.4 210.9Z','#15141f')+
 p('M67.4 214.7C70.8 213.7 73.9 214.1 76.1 215.2C73.2 214.9 68.8 216.7 65.6 218.2C64.7 217.8 65.9 215.9 67.4 214.7Z','#947680')+
 l('M64.2 218.4C66.9 220 71.6 219.3 77 217.5C80.5 216.9 82.7 216.1 84 214.9',C.gold,.31)+
 l('M69.1 200.3C71.5 201.6 74 201.9 76.6 200.2',C.goldDark,.31)+seal(72,208.6,2.2,-18));
 return stockings+boots;
}

function hair(){
 const P=hairPalettes.grok;
 const panel=(name,left,right,n=24)=>hairSurface('grok-remake-'+name,left,right,P,{density:n,shine:.6});
 let back=panel('left-tail-volume',[[49,29],[40,44],[44,62],[39,81],[27,99],[28,117],[20,133]],[[55,29],[53,44],[56,63],[54,82],[42,103],[43,123],[20,133]],31)+
 panel('left-tail-return',[[43,87],[34,101],[36,114],[32,126],[24,132]],[[48,88],[44,103],[46,117],[41,132],[24,132]],19)+
 panel('right-tail-volume',[[86,29],[87,45],[85,64],[93,84],[105,102],[106,120],[119,132]],[[92,29],[101,44],[101,63],[110,82],[120,100],[117,120],[119,132]],32)+
 panel('right-curl-return',[[99,97],[95,112],[102,127],[116,136],[124,129]],[[105,96],[107,112],[112,124],[124,133],[124,129]],19)+
 g('loose-gold-curls',l('M43 62C35 75 42 81 35 88M26 104C19 112 22 120 17 126M29 134C23 138 19 137 19 134M112 80C123 88 126 97 122 104M119 136C129 136 132 128 129 124',P.edge,.2));
 back+=g('unequal-hooked-tail-endings',
 p('M31.8 103C22.8 107.5 19.8 114.7 21.8 120.8C24.4 128.4 17.9 135 12.8 131.8C14.1 136.6 20.5 137.4 25 133.7C33 128.8 28.9 121.2 27.4 118.4C24.9 113.1 29.3 107.4 33.3 106.4Z',P.base,P.edge,.19)+
 p('M29.9 106.6C24.8 112.1 23.6 116.3 25.8 121.4C29 127.4 23.6 133.4 19.1 134.7C24.3 134.3 29.8 130 28.1 124.4C25.3 117.9 26.3 112.7 29.9 106.6Z',P.shadow)+
 p('M25.3 109.8C20.8 115.3 22.2 120.1 23.4 123.3C24.4 127.1 22.2 130.2 19.9 131.8C22.1 127.6 22.8 125.4 21 121.4C19.7 116.6 22.5 112.8 25.3 109.8Z',P.light)+
 l('M28.6 108C22 115.3 24.2 119 25.9 123.6C27.4 127.3 24.2 131.6 20.6 133M26.3 109.9C20.9 116 23 120.3 23.9 124.4',P.edge,.11)+
 p('M112.4 113.4C120 113 123.9 118 122 123C120.2 126.6 122.8 130.2 128.2 129.1C123.6 135.1 115.4 131.2 116.2 124.5C117.9 118.8 114.9 117 111.1 117.3Z',P.base,P.edge,.2)+
 p('M115.8 115.3C120.3 116.7 121 120.1 119.4 123.5C117.5 127.4 120.7 130.5 124.5 130.8C119 131 116.2 127.6 118 123.6C119.1 120.2 119 118.3 115.8 115.3Z',P.shadow)+
 p('M116 115.6C121.8 116.1 122.7 119.9 120.9 123.4C121 119.9 119.2 117.8 116 115.6Z',P.light)+
 l('M117 115.6C121.1 117.6 120.9 121.6 119.6 124.1C118.3 127.3 120.5 129.3 124 129.5',P.edge,.11));
 const front=panel('left-face-curl',[[53.4,41],[50.2,51],[52,62],[49,72],[53,78],[57,74]],[[56.5,40],[56.2,51],[57.7,63],[54.5,72],[55.4,76],[57,74]],19)+
 panel('right-face-curl',[[83.4,41],[83,51],[80.5,63],[84,73],[81.6,81],[79,77]],[[87.1,41],[89,52],[86,64],[88.4,73],[85.6,80],[79,77]],19);
 return {back,front};
}

function headwear(){
 let s=metal+g('black-gold-crown',p('M61.5 22.1L60.3 14.8L64 17.1L66.8 12.5L70.5 15.9L74 12.3L77.1 16.9L81.4 14.7L80.3 22.3C74.3 20.9 67.8 20.6 61.5 22.1Z','#2c2430',C.gold,.45)+
 l('M62.4 20C68.7 18.5 73.9 18.9 79.7 20.2',C.goldLight,.2)+seal(70.4,17.3,2.2,-18)+
 p('M69.2 13.4C67.1 10.3 69.4 7.8 72.1 6.9C68.6 7.2 65.7 10.5 66.9 13.7Z','url(#grok-remake-gold)',C.goldDark,.18));
 const bow=(name,x,y,mirror)=>g(name,p('M0 0C-3.8-4.1-8.6-4.8-8.3-.1C-8.1 3.2-4.9 4.5-.3 2.4C3.5 6 8.2 5.9 8.3 1.8C8.8-2.5 4.9-2.5 1.1-.4Z','#28212d',C.ink,.3)+
 p('M-6.9-2C-4.3-1.5-2.5.5-.7 1.4C-3.2 1.2-5.2.4-6.5.8ZM2.5.6C4.2-1 6.8-.8 7.2.8C5.4.6 4.6 1.3 3.4 2.2Z','#66505f')+
 p('M-.4-.6C.7-.9 1.8-.3 1.5 1C1.4 2.4.1 2.7-.7 1.7Z','#493443',C.goldDark,.16)+l('M-7-1.7C-4.8-1.7-2.4.2-1.2.6M3.3.5C4.9-.4 6.3-.3 6.8.2','#967582',.12),`translate(${x} ${y}) scale(${mirror} 1)`);
 s+=bow('left-tail-bow',51.7,28,1)+bow('right-tail-bow',88.3,27.8,-1);
 s+=g('small-bat-wing',p('M89 30C92.8 29.4 96.4 26 98.6 24.2C97.9 27.6 99.9 28.5 103.6 29.8C103.9 31.6 105.9 33.8 108.9 35.4C105.1 34.8 102.5 34.5 100.3 36.1C97.1 33.2 94.8 32.8 92.6 34.1Z','#332535',C.ink,.34)+
 l('M91.6 31.8C96.8 30.5 101.4 31.3 106 34M97.8 27.8L98.7 33.3',C.goldDark,.2));
 return s+grokHeadwearVolume()+grokVampireEars();
}

export const grokCompatibilityBodice=()=>top(false);
export const grokCurrentSkirt=(mode='held',footType)=>grokLayeredSkirt({seal,branch,metal,mode,footType});
export {headwear as grokCurrentHeadwear};

export async function remake({pieces,base}){
 await grokTextileVocabulary();
 const out={...pieces},a=await sourceGrokAnatomy(),ownHair=await grokMotherHair(),h=ownHair;
 out.body=['rear-leg','front-leg','left-arm','right-arm','torso','neck'].map(k=>a.parts[k]).join('');
 out.hands=a.hands.backs;out.fingers=a.hands.front;
 out.top=top(false)+grokStandardSleeves(a.sleeves);out.bottom=grokCurrentSkirt()+grokPinchedCloth(a.sleeves.transforms.screenRight);
 const officialOffsets={right:[3,-4,1],left:[-4,8,-9]};
 out.shoes=grokStockings([a.parts['rear-leg'],a.parts['front-leg']],a.lower)+grokBoundBoots(officialOffsets,a.bootPlacements);
 out['back-hair']=h.back;
 out['front-hair']=h.front;
 // Retain a complete native face, including its450 ear anatomy, when the
 // AI face is selected alone. The pointed pair lies on those same roots
 // and fully covers450; it is never a second pair beside the native ears.
 out.face=base['450']+base['451']+base['465'];
 out.headwear=headwear();
 out.prop=replaceComponent(out.prop,'grok-pass-forged-blade-and-engraving',grokAxeFaces());
 out.prop=out.prop.replace(/<path\b(?=[^>]*d="M-18,-26)[^>]*\/>/g,'');
 out.prop+=metal+g('axe-gothic-tracery',
 p('M28 57.7C25.9 61.4 22.6 61.6 23.4 65.2C24.1 67.3 25.4 68.7 28 70.7C30.4 68.6 31.7 67.3 32.4 65.2C33.2 61.8 30.2 61.3 28 57.7Z','#352737',C.gold,.28)+
 p('M28 60.7L30.2 64.5L28 68.2L25.8 64.5Z','url(#grok-remake-gold)',C.goldDark,.15)+
 l('M26.2 62.3C24.2 61.1 23.7 63.6 25.4 64.4M29.9 62.3C31.7 61.4 32.1 63.4 30.7 64.4M25.5 67.1C26.1 66 26.8 67.1 27 68.1M30.3 67.1C29.8 66 29.2 67.2 28.9 68.2',C.goldLight,.14)+
 l('M10 41.9C9 34.8 10.5 27.3 12.1 23.7M45.7 42C47 35 46.5 28.6 44.4 23.4',C.goldLight,.16)+
 p('M27.2 191.7L28.1 188.4L29.1 191.7L28.2 195.4Z',C.gold,C.goldDark,.16));
 out.prop=grokOrnamentalHollows(out.prop);
 out.features=replaceComponent(pieces.features,'mouth',g('friendly-vampire-smile',p('M67.5 46.5C69 47.1 70.7 46.8 72.2 45.9C72.3 47.7 71.2 49.2 69.8 49.2C68.7 49.2 67.8 48.1 67.5 46.5Z','#9f5460','#a06f68',.2)+p('M68.4 47.1L69.4 47.2L68.9 48.3Z','#fffbec','#c6aba1',.13)+p('M69.4 48.5C70 48.1 70.9 48.2 71.4 48.4C70.8 49 70.1 49.1 69.4 48.5Z','#e4a1a1')));
 out.effect='';
 return {pieces:out,anatomy:{parts:a.parts},analysis:{
  r40Embroidery:{source:'ai-reference/grok/standard.jpg (ZipZipPipe p07)',change:'Front velvet panels now carry two authored, unequally spaced copper vine turns along the curved skirt hem. Existing cloth-pressure planes, lining, silhouette, hand pinch, chains and native pose bindings are retained.',artReview:'Pending independent review.'},
  r41NativeSkirt:{sourceRound:40,nativeTarget:'footType 0',change:'Raise the black inner flounce at the outstepped ankle. Bow the wine return away from the near shin and separate three unequal pressure planes. The standard skirt and copper outer hems keep their original size and registration.',artReview:'Pending independent review.'},
  r42PropCopper:{sourceRound:41,change:'Each ornamental crescent has a returned copper lip around its upper and lower inner hollows. The backed shadow, two differently lit returns and short highlights follow the inner curves. The X, outer silhouette, shaft, standard palm and native palm bindings are held.',artReview:'Pending independent review.'},
  r43ChestCurl:{sourceRound:42,asset:'front-hair',change:'One satin champagne curl turns back on itself over the left collar, rooted into the existing native temple fall below the cheek. The other front hair, rear hair and headwear are retained.',artReview:'Pending independent review.'},
  r46Contact:{sourceRound:45,standard:'Continuous curved fist over the shaft at (28,94), compact opposed fingertips at (120.8,115.3), rolled sleeve hem above the wrist.',mixed:'Three palm-web cut-ins follow each native hand family. Each has genuine skin covering the shaft at the distal knuckles. Black and wine front facing crosses the upper skirt opening, with separate returned ponytail tips and scalloped sleeve shoulder edges.'},
  r47PonytailTurns:{sourceRound:46,reference:'ZipZipPipe p07 for the blonde twin falls; the A-pose front and side show the continuous curled outer profile.',layer:'back-hair',change:'Replace the repeated outer-hook parcels and separate tips with two continuous, unequal outer locks. Closed underside planes turn around the tips and the internal native root, crossing and inner-fall shapes stay registered.',artReview:'Pending independent review.'},
  r48ShoulderLace:{sourceRound:47,reference:'ZipZipPipe p07 and the A-pose front/side studies of the exposed shoulder, gathered lace, and dark sleeve caps.',layer:'top',change:'Gathered ivory peaks roll into a shaded lace underside, a narrow cast shadow, and a rounded velvet cap. Reused for all native sleeve families and the standard pose, at their current shoulder anchors.',artReview:'Pending independent review.'},
  r49PonytailRoots:{sourceRound:48,reference:'A-pose temple attachment and the R47 single rear-hair comparison with native dark front hair.',layer:'back-hair',change:'Draw both outer edges in at the upper root, soften the transition from dark honey to pale gold, and start the short surface reflection below the attachment.',artReview:'Pending independent review.'},
  r50WineReturn:{sourceRound:49,reference:'ZipZipPipe p07 for the asymmetric wine facing, with the A-pose side and back as construction guides for the rolled hem.',layer:'bottom',change:'A curved facing turns over its dark return below the lifted black panel. Its lower frill has one continuous edge with unequal lengths and two short highlights. Uses the same panel in each native foot stance.',artReview:'Pending independent review.'},
  r51StaggeredFeet:{sourceRound:50,reference:'ZipZipPipe p07 for visible forefoot placement; the same-version construction sheet supports the direction of the stance.',layers:['body','shoes'],change:'Roll the entire near leg inward around its hip, and raise the far leg with a small inward turn so the sole reads behind. Each boot and stocking follows the same adjusted frame. Native target poses and all garment layers use their existing registration.',artReview:'Pending independent review.'},
  r52LowPalmClearance:{sourceRound:51,reference:'R51 pair-hands_prop N2 shows the low native palm placing the axe blade in front of the face.',layer:'compatibility prop (pose-0)',change:'Rotate the complete axe and hand occlusion aperture 24 degrees outward around the same measured palm point. The standard vertical axe still aligns with its authored grip.',artReview:'Pending independent review.'},
  r53SoftGrip:{sourceRound:52,reference:'ZipZipPipe p07 shows a softly rounded palm closing around the vertical shaft; R52 shows three strong crease lines and a wrist edge.',layers:['hands','fingers'],change:'Open the inside wrist outline to blend into the forearm, use softer tapered knuckle half tones, and shade the thumb where it rolls into the fingertips. The shaft still passes between the back palm and foreground fingers.',artReview:'Pending independent review.'},
  r54PinchCuff:{sourceRound:53,reference:'ZipZipPipe p07 and the A-pose sleeve show a flared cuff rolling before the lace meets the wrist.',layer:'top (standard pinch wrist)',change:'Replace the straight cuff rim and aligned lace tabs with a rounded velvet opening, a narrow turned dark rim, and uneven scallops following the wrist arc. Use the existing pinch pose and native cuff interfaces.',artReview:'Pending independent review.'},
  r55SkirtChains:{sourceRound:54,reference:'ZipZipPipe p07 for hip chain drape and metal drops. The A-pose supports how the separate runs attach to the hip and raised skirt.',layer:'bottom',change:'Give each chain a curved continuous shadow with alternating copper links and bright catches. Increase the drape and add two small weighted drops. Anchor the raised-side runs to the pulled fabric or pinned gather.',artReview:'Pending independent review.'},
  r56PonytailOverlap:{sourceRound:55,reference:'ZipZipPipe p07 for the pale gold double waves, and the A-pose profile for how each outer wave passes a smaller inner lock.',layer:'back-hair',change:'Tuck a second tapered lock inside each lower wave and paint warmer inner shadows and shorter reflections on the turning face. Keep the registered upper roots and the placement of the full silhouette.',artReview:'Pending independent review.'},
  r57PonytailFibres:{sourceRound:56,reference:'Native looks 06 and 09 for interrupted highlights and narrow dark grooves. ZipZipPipe p07 and the A-pose remain the sources for the asymmetrical twin-tail silhouette.',layer:'back-hair',change:'Shape thin satin reflections, warm grooves and fine tapered fibres to the direction of each outer bend and returning tip.',artReview:'Pending independent review.'},
  r58HemAndPinch:{sourceRound:57,reference:'R57 bottom-only N2, native tiered skirts, ZipZipPipe p07 and the body construction sheet.',layers:['bottom','hands','fingers'],change:'Taper the copper piping into the outer curves and shape two staggered wine folds with lit faces and shaded undersides. Use the shorter inner hem for footType 4 to clear the verified wide-step left shoe. Fold the three spare fingers closer below the standard thumb-index pinch at the existing gather.',artReview:'Pending independent review.'},
  r59NativePalmWeb:{sourceRound:58,reference:'R58 hands + prop N1 and the original low-hand native palm parcel.',layer:'compatibility prop (pose-0)',change:'Move the long shaft slightly toward the thumb-index web. The native forearm and distal fingers cover the ends of a short exposed crossing. A narrow warm shadow follows the contact.',artReview:'Pending independent review.'},
  r60RaisedSleeve:{sourceRound:59,reference:'R59 top + hands N4, the native pose-0 right arm and the original elbow-to-wrist registration.',layers:['compatibility top (pose-0)','compatibility prop (pose-0)'],change:'Draw the raised sleeve as one connected shape with compressed elbow folds and a narrow returned edge against the wrist. Add the finger cast shadow over the exposed shaft at the existing grip.',artReview:'Pending independent review.'},
  r61WaistCurlsAndCuff:{sourceRound:60,reference:'ZipZipPipe p07 and the A-Pose profile for the unequal small hair returns. R60 top + hands N1 and its registered elbow and wrist for garment pressure.',layers:['back-hair','compatibility top (pose-0)'],change:'Add two short separate curls behind the main waist waves, with tapered reflected edges. The bent native sleeve gets offset inner elbow creases and layered light and shadow through the wrist return.',artReview:'Pending independent review.'},
  r62WristAndGather:{sourceRound:61,reference:'R61 top + hands N2 for the raised native cuff. The p07 and body sheet place the standard pinch wrist higher and bend the forearm toward the raised fabric.',layers:['body','hands','fingers','top','bottom','compatibility top (pose-0)'],change:'Lift the standard pinch side about 2.6 stage units at the fingertips while fixing its shoulder. Match the sleeve, fabric contact and chain to the new pose and draw new tension folds between the gather and hip. Shape the pose-0 inner elbow and the depth of its cuff rim around the registered native wrist.',artReview:'Pending independent review.'},
  r63PelvisAndFrontDrape:{sourceRound:62,reference:'R62 top + bottom N5 and the p07 geometry and wooden mannequin. Use the original native knee locations for footType 2 and footType 6.',layers:['body','shoes','bottom','compatibility top (pose-0)'],change:'Move the pelvis towards the pinch side around the fixed waist and compensate through the planted leg. Turn the far knee in. Add short folds at the front knee, a narrow rolled wine facing and a separate long fall away from contact. Give the raised native cuff a short velvet underside beneath the rim.',artReview:'Pending independent review.'},
  r64PinchAndShortFolds:{sourceRound:63,reference:'R63 N4 and N2 skirt studies and the p07 wooden mannequin wrist direction.',layers:['body','hands','fingers','top','bottom','compatibility top (pose-0)'],change:'Bring the standard pinch wrist inward and up while holding its shoulder. Fit the raised skirt edge and chain to the same contact. Give the front panel separate hip and knee pressure folds and a short wine return. Relieve the footType 6 inner skirt over the native shoes.',artReview:'Pending independent review.'},
  r65WaistAndHandContact:{sourceRound:64,reference:'R64 N5 with the native silver top and low hand. The p07 closed shaft grip provides the standard finger placement.',layers:['compatibility bottom (native-body-7)','fingers'],change:'Turn a short waist fold diagonally under the silver hem, shade the black fabric under the native lower palm and reduce the bright line at the top of the slit. Add succinct lower-finger and thumb shadows to the standard grip at its current hand placement.',artReview:'Pending independent review.'},
  r06CarryingGripAndSplitStance:{sourceRound:'results/R05/grok',reference:'R05 N4 hands + prop and N5 body + bottom; standard p07 closed grasp and black/wine skirt construction.',layers:['compatibility hands (pose-0)','compatibility anatomy.hands (pose-0)','compatibility prop (pose-0)','compatibility bottom (footType 1)'],change:'Replace the low selected AI distal hand with curled fingers and an opposed thumb at the preserved wrist and axe axis. Shorten and shade the prop web crossing while retaining native occlusion for prop-only use. Lift the footType 1 inner skirt over the original left shoe and turn a shaded waist fold beneath the silver top. Standard identity, full costume, mannequin and weapon silhouette unchanged.',artReview:'Author diagnostics only. Formal freeze and review belong to root.'},
  r07StandingWineCollar:{sourceRound:'results/R06/grok/review.json',finding:'GK-R06-01 collar subdefect only',layers:['top','compatibility top (all twelve targets)'],change:'After explicit release, preserve the audited higher tips and neck band from the unaccepted WIP; replace its continuous edge light with short tapered faces, unequal lining pressure folds and dark root returns. Visually confirmed1031454-442 shape0 p19.s0 chest return,1017384-448 shape2 p52.s5 lower-bodice return and1001072-442 shape0 p0.s13 waist pressure. New collar paths are authored from those material observations; no source geometry is transplanted. Preserve lower sewing edge, throat seal, bow, shoulder ruffles, sleeves, all anatomical joints, crown, hair and waist details.',remaining:'Crown base and waist-side strap portions of GK-R06-01 remain unchanged. No new scores; author regression only.'},
  r45ShoulderAndRegistration:{sourceRound:44,crownRoot:[70,24],neckAttachment:[70,50.5],reference:'Original p07 supporting hand and lifted skirt, with the A-pose for upper-arm taper.',change:'The axebearing upper arm tapers below a fuller deltoid, the inner elbow curves continuously into the carrying forearm, and the skirt-hand wrist has a softer dorsal transition. The front crown moves half a unit right at the native root.'},
  r44OrnamentalHollows:{sourceRound:43,reference:'ZipZipPipe p07 standard illustration for the curved black-copper form and pose. Detached A-pose inset confirms the cutout shape only.',change:'Two curved transparent openings in the crescent interiors join the small existing openings. The dark X inlay, restrained bronze risers and warm rims leave the outer silhouette, shaft, grip and right pinching hand fixed.',artReview:'Pending independent review.'},
  round4:{sourceRound:30,rightWrist:'Measured native section x105.5 upper108.25/lower116 joins one open distal forearm/wrist/palm contour; no stroked Z cap, continuous narrow underside flesh plane.',fabric:'Complete native bodice base/pressure order with a local light roll; whole native sleeve upper/fore constructions blend around the actual elbow instead of hard rectangle cuts; whole gown fan, coherent skirt volume and continuous returned hem underfaces. Solved mixed hands/fingers and complete axe logic unchanged.'},
  humanReview20261110:{earRepair:'Complete native450 face anatomy stays available for face-only mixes. One small pointed pair fully covers those same native ear roots, instead of adding another pair on the hair; crown, bows and bat wing stay.',hair:'Previously paused complete champagne native mother-form hair now exported for independent review against the coarse frozen newest.',footwear:'Complete closed boot underlay covers genuine open-toe gaps; every mother colour now maps to leather, removing orange source paint.'},
  pose:'R28 third repair: standard left elbow49,90.5 replaces the overlong U-bent upper arm; continuous changing shoulder/upper-arm/elbow/forearm flesh reaches the preserved wrist33,94 and closed grasp28,94. Four separately shaped unequal fingers and thumb are real foreground anatomy around the vertical axe. Native right arm and proximal wrist stub remain, with explicitly authored opposed thumb/index pinching the skirt near120.5,115.3. Original436 torso and official0503 narrow-stance pelvis/legs remain; hidden lower-pose detail is uncertain.',
  proportions:{canvas:[140,226],head:'Original Fashion face geometry retained without scaling',shoulders:[[55,58],[82,61]],elbows:[[49,90.5],a.skirtSide.elbow],wrists:[[33,94],a.skirtSide.wrist],waist:[69.7,87.7],pelvis:a.pelvis,knees:[a.lower.screenLeft.knee.point,a.lower.screenRight.knee.point],ankles:[a.lower.screenLeft.ankle.point,a.lower.screenRight.ankle.point],landmarkNote:'Joint points transfer from their original manual source annotations through the standard arm and leg placements. Hidden joint positions are construction estimates.'},
  sources:['1000016-436.swf','1000018-406.swf','1000017-448.swf','1023350-421.swf','1023351-421.swf','1023352-421.swf','1014731-482.swf','1026879-482.swf','1016979-421.swf','1017617-421.swf','1005959-415.swf','1000503-406.swf','1017384-430.swf','1017384-448.swf','1026875-482.swf','1014947-482.swf','1031454-442.swf','1001072-442.swf','1017290-421.swf','ai-girls-atlas/characters/grok/README.md'],
  nativeBorrowing:[...a.provenance,h.provenance,grokGarmentMotherProvenance(),...grokMaterialProvenance(['cloth-black-pressure-return','cloth-black-fold-pair','cloth-white-pressure-fork','cloth-gown-long-gradient']),{component:'local skirt and bodice cloth pressure planes',source:'1017384-430.swf / 1017384-448.swf',transform:'Individual bounded cloth fragments rigidly translated within authored Grok panel silhouettes; colours repainted to black/plum or wine',method:'Source closed irregular pressure planes and returned folds retained locally; Grok layered skirt silhouette, black-red partition, gold borders, symbols and chains remain authored. No native garment is substituted as the AI design.'},{component:'front-hair / crown and cheek curls',source:'Complete1014731-482 mother plus1014731-402 rear crown',transform:'identity; champagne palette',method:'Whole original side-part crown and natural temple curls replace the previous semantic artificial crown/cheek fields; head and face dimensions retained'},{component:'stocking cloth over native legs',source:'Standard official1000503 legs; compatibility uses each unchanged contract target leg',method:'Flatten native skin paint to own nylon colour, close antialias-only plane seams by feMorphology at0.18 stage px on the cloth base only, then add few local calf/knee reflections. Native bare body files, full palms, shoes and embroidery receive no such filter.'},{component:'prop / axe',source:'Existing semantic Grok axe, originally constructed from the supplied illustration',transform:'Existing standard-pose placement retained',method:'Retained exact open-X double-crescent geometry and small metal facets'}],
  changes:['Standard complete body now uses actual 436 skin and official 1000503 narrow-stance leg curves/paint, plus the complete native right arm/proximal wrist stub with an authored standard skirt pinch, plus a complete authored left arm and wrist-rooted closed grip; identical anatomy participates in the outfit.','Replaced long coat-like skirt panels with an asymmetric bell, rounded raised black front, separate wine returns, unequal black/red ruffles and sagging three-chain waist details.','Native 1017384 bounded pressure-plane fragments are explicitly repainted and clipped inside the new Grok garment silhouettes, rather than multiplying equal-width strips.','Fitted black/plum corset, vampire collar, white turned ruffles and two articulated sleeves remain the Grok design; compatibility variants follow measured full native hand/stub interfaces.','Fifth draft rebuilds Grok twin falls from complete1026875 outer curves and paint together, with distinct crossing and hooked rigid layers. Full1014731 side-part crown and temple curls replace old artificial broad crown/cheek fields; champagne twin-tail volume, length, crown and black bows remain.','Black-gold ankle boots now join Grok ankle shafts and orb straps to complete original1005959 leather/sole/heel mothers, with its flower sprites excluded. Each side receives its single original official offset.'],
  uncertainties:['Reference long skirt hides the far hip, knee and foot; their pose is an authored anatomical estimate, not an observation.','This module is a review candidate. Width profiles and successful render do not establish 98+ mixed-component integration or 90+ illustration likeness.','Visible rim matching follows the shared FFDec export render; original-stroke-width metadata is smaller and is not equated with the exported visible 1px rim.']
 }};
}

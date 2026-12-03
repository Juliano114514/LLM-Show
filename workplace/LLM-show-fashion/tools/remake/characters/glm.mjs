import {glmR25SideDrape} from './glm-r25-side-drape.mjs';
import {glmR23ChestFrill} from './glm-r23-chest-frill.mjs';
import {glmR22FrontWaist,glmR22FrontCollar} from './glm-r22-front-dress.mjs';
import {glmR11Thorax} from './glm-r11-surfaces.mjs';
import {glmTailLayers} from './glm-r6-tail.mjs';
import {glmR40Ears} from './glm-r40-ears.mjs';
import {glmR4BodiceSurface} from './glm-r4-cloth.mjs';
import {glmBookContactShadow,glmBookPlacement} from './glm-r3-contact.mjs';
import {glmR3Tail,glmR3TailRoot,glmR3Ears,glmGownSurface} from './glm-r3-surfaces.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import {glmAnatomy,glmNativeArms,glmSkinSources,glmAssembleBody} from './glm-anatomy.mjs';
import {glmBoundBoots,GLM_STANDARD_REAR_SHIN_TURN} from './glm-footwear.mjs';
import {glmStandardSleeves,glmForegroundBookCuff} from './glm-standard-sleeves.mjs';
import {GLM_SKIRT_WAIST_SCALE,glmSkirtWaistFacing,glmBodiceFields,glmFrontApron,glmIvorySkirtFields,glmIrregularHem,glmDarkSkirtFields,glmLoadedSkirtSides,glmWristRufflePaint} from './glm-cloth.mjs';
import {glmSoftFoxEars,glmRemoveOldEarPaint,glmBodyLinkedCloth,glmWaistLinkedSkirt} from './glm-human-refinement.mjs';
import {glmFurTail,glmLongHair,glmClothRepaint,glmMaterialLibrary,glmTailRoot} from './glm-materials.mjs';
import {namespace,strip} from '../../fashion-character.mjs';
import {path as p,line as l,group as g,fold,clip} from '../../fashion-brushwork.mjs';

const C={ink:'#444d60',deep:'#171d29',dark:'#252d3c',mid:'#465167',silver:'#aeb9cb',white:'#f8f8fc',ivory:'#eeeef5',blue:'#487fbd'};
const W={shadow:'#c1b9ca',deep:'#9e94ac',light:'#fffefe'};
const standardThoraxTurn='matrix(1 -.065 0 1 0 4.55)';
const tag=(name,svg,tf='')=>g('glm-remake-'+name,svg,tf);
const dot=(x,y,r,color)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const defs=`<defs>
 <linearGradient id="glm-remake-cotton" x1="0" x2="1" y2=".2"><stop stop-color="#bbb3c6"/><stop offset=".28" stop-color="#eee8f2"/><stop offset=".57" stop-color="#fffdfd"/><stop offset=".83" stop-color="#e9e5ed"/><stop offset="1" stop-color="#c3bbcd"/></linearGradient>
 <linearGradient id="glm-remake-black" x1="0" x2="1" y2=".2"><stop stop-color="#15131d"/><stop offset=".28" stop-color="#39313f"/><stop offset=".62" stop-color="#25232e"/><stop offset="1" stop-color="#100f18"/></linearGradient>
 <linearGradient id="glm-remake-leather" x1="0" y1="0" x2=".6" y2="1"><stop stop-color="#737f93"/><stop offset=".22" stop-color="#242d3d"/><stop offset=".64" stop-color="#121a29"/><stop offset=".87" stop-color="#39465b"/><stop offset="1" stop-color="#121927"/></linearGradient>
 <radialGradient id="glm-remake-book" gradientUnits="userSpaceOnUse" cx="67" cy="87" r="25"><stop stop-color="#33313f"/><stop offset=".42" stop-color="#222431"/><stop offset="1" stop-color="#141a26"/></radialGradient>
 <radialGradient id="glm-remake-ivory-bounce" gradientUnits="userSpaceOnUse" cx="66" cy="155" r="59" gradientTransform="translate(0 -48) scale(1 1.3)"><stop stop-color="#fffefd"/><stop offset=".64" stop-color="#f1f2f8"/><stop offset="1" stop-color="#bdc7d8"/></radialGradient>
 </defs>`;
function nativeClip(name,d,svg){const id='glm-native-'+name;return `<defs><clipPath id="${id}">${p(d,'#fff')}</clipPath></defs><g data-component="glm-native-${name}" clip-path="url(#${id})">${namespace(svg,id)}</g>`;}
const placed=(svg,id)=>svg.replace(/<use\b[^>]*\/>/g,entry=>entry.includes(`href="#${id}"`)?entry:'');
function diamond(x,y,r=1.4){return tag('small-blue-crystal',p(`M${x} ${y-r}L${x+r*.65} ${y}L${x} ${y+r}L${x-r*.65} ${y}Z`,'#aebfd6','#7788a1',.16)+p(`M${x} ${y-r+.25}L${x+r*.32} ${y}L${x} ${y+r-.2}Z`,'#547eae')+l(`M${x-.15} ${y-r+.25}L${x-r*.4} ${y}L${x} ${y+.4}`,'#fff',.14));}
function zBadge(x,y,size=4){return tag('silver-framed-z',p(`M${x-size} ${y-size}L${x+size} ${y-size+.6}L${x+size-.3} ${y+size}L${x-size-.5} ${y+size-.4}Z`,'#242a36','#c4cbd9',.38)+l(`M${x-size+.65} ${y-size+.8}L${x+size-.7} ${y-size+1.2}L${x-size+.4} ${y+size-1}L${x+size-.8} ${y+size-.65}`,'#f7f7fb',.8));}
function bow(x,y,s=1,angle=0){return tag('black-satin-bow',
 p('M-.4 0C-2.7-2.9-5.9-3.3-6.6-2.3C-6.2-.4-6.1 1.9-5.5 2.8C-3.4 3.2-1.7 1.5-.4 0ZM.3 0C3-2.5 5.7-3.1 6.3-1.9C6.5-.2 5.6 2 5 2.9C3.4 3 1.6 1.2.3 0Z','#1d2535','#64728a',.23)+
 p('M-5.2-1.5C-3.3-1.2-2-.6-.6.2L-4.5.1Z','#4b5a72')+p('M1.1-.1C3.1-.6 4.1-1.3 5.2-1.4L4.3.3Z','#3c4a62')+
 p('M-1.2-.9Q.1-1.6 1.1-.5L.8 1.2Q-.3 1.6-1.2.7Z','#303c51','#8694ab',.15),`translate(${x} ${y}) rotate(${angle}) scale(${s})`);}
function cuff(name,x,y,angle){
 const outline='M-4.3-2.8C-2.1-3.6.8-3.4 3.7-2.4L4.8-.8C4.9.4 4.1 1.1 3.4.3C3 2.1 1.7 2.6.7 1.5C.2 3.1-1.2 3.7-2 2.1C-3.2 3.2-4.5 2.7-4.2 1.1C-5.5 1.7-5.6.6-5-1Z';
 const binding=p('M-4.8 1.3Q-.2-.4 4.1.5L3.8 2Q-.5 1.3-4.5 2.7Z','#252936','#71677c',.19)+
  l('M-4.08 1.35Q-.46.26 3.74.65','#968a9f',.17,'stroke-opacity=".72"')+bow(-.2,1.4,.4);
 return tag(name,p(outline,'#f4edf5','#8d8297',.24)+clip('glm-cuff-'+name,outline,glmWristRufflePaint(name))+binding,`translate(${x} ${y}) rotate(${angle})`);
}
function blouse(arms=null,coreOnly=false,materials=null){
 const bodice=tag('high-waist-blouse',p('M66.7 53.8C63.7 55.4 59.4 55.6 55.1 58C53.4 62.2 55.2 67.2 56.3 72.7C57.7 78.1 60.9 82.7 60.8 87C60.2 91.1 57.2 95.3 56.4 99.2C65.2 102.4 77.8 103 86.5 99.1C84.3 93.9 81 90 81.1 85.7C81 80.8 83.8 76.6 84.3 71.3C84.7 65.1 81.9 60.6 76.1 57.4L73.5 53.3Z','url(#glm-remake-cotton)','#8d9bb1',.4)+
 p('M57 61.3C57.9 67.8 57.7 71.8 60.9 76.8C62.4 79.4 63.2 83.8 62.9 87.1L65 86.6C66.4 78.5 60.9 74.3 60.7 67Z','#c3ccdd')+
 p('M77.6 60.3C80.4 66 80 72.4 77.9 77.7C76.4 81.6 76.7 85.8 78.6 89.3L81 88.5C78.5 83.9 79.9 80.2 81.1 76.7C83.2 70.9 81.8 63.9 77.6 60.3Z','#c3bbcd')+
 p('M64.5 76.8C66.5 81.6 72.6 82.7 76.7 79.6C74.6 84.2 68 85 64.5 80.2Z','#d5dcea')+l('M62.1 64.5C61.7 70.1 62.4 75 64 78.6M77.2 65.5C78.2 70.3 77.6 74.2 76.8 77.2','#fff',.3));
 const corset=glmR22FrontWaist();
 const collar=glmR22FrontCollar();
 const neckwear=tag('z-neck-bow',bow(70.3,62.9,.9,10)+p('M68.4 65.1L66.8 78.5L70.1 77.6L72.2 79.2L72 65.7Z','#222b3b','#65738a',.23)+l('M69.3 68L68.6 75.5M71 68.4L71.7 76.7','#a3aec0',.18)+zBadge(70.7,63.8,2.9));
 const armBadge=tag('right-arm-gothic-insignia',p('M88.9 76.4C91.4 78.8 93.2 82.3 94.1 84.4L90.7 85.8C89.7 82.4 87.8 79.4 86.1 77.7Z','#273243','#718098',.28)+bow(92,80.3,.55,72)+zBadge(93.1,81.7,2)+l('M93.6 84.9L95.4 93.3','#9faec5',.24)+diamond(95.5,94.3,1.2));
 const shoulderRuffles=tag('r23-chest-frill-registration',glmR23ChestFrill(),coreOnly?'':standardThoraxTurn);
 const bodicePaint=bodice+glmR4BodiceSurface();
 const chest=coreOnly?bodicePaint:tag('r65-turned-chest',bodicePaint,standardThoraxTurn);
 const waistTurn=coreOnly?'':tag('r65-short-book-waist-fold',
  p('M77.71 87.68C78.91 89.1 79.22 91.16 79.84 93.02C80.34 94.47 81.22 96.04 82.32 97.2C80.58 96.88 79.81 95.39 79.13 93.68C78.65 92.23 78.13 90.31 77.71 87.68Z','#5a5267','none',0,'opacity=".67"')+
  l('M77.23 90.03C77.45 91.55 77.77 93.02 78.18 94.15M80.14 95.62C80.46 96.34 80.85 97.02 81.28 97.63','#938ba3',.21,'stroke-opacity=".69"'));
 return defs+(coreOnly?'':glmStandardSleeves(arms,cuff,materials))+chest+shoulderRuffles+corset+waistTurn+collar+neckwear+(coreOnly?'':tag('arm-badge-synchronous-placement',armBadge,'translate(-4 -4.4)'));
}
function hem(materials){return glmIrregularHem(materials);}
function skirt(materials,hemEnd,lowerStance,lowHand=''){
 const shape='M57.2 96.3C64.4 99 75.4 99.9 83.6 97.2C88.5 106.1 91.5 118 94.1 131.6C99.3 157.3 107.9 183.8 118.1 205C91.3 219.1 46.2 217.5 20.3 205.4C32.9 180.2 42.1 154 47.9 127C51 113.6 52.9 102.5 57.2 96.3Z';
 const ground=tag('continuous-ivory-skirt',p(shape,'#f7f3fa','#91849d',.36)+(materials?glmIvorySkirtFields(materials,shape):''));
 const centreD='M70.7 101C70.1 114 73.2 126.7 72 140.6C70.4 153.2 72.2 166.1 73 180.5C74.8 194.8 75.3 207.1 71.1 214C81.5 216 90.3 213.2 97 209.1C92.6 198.4 92.5 183 88.7 166.8C83 143.2 86.8 124.3 82.8 108L80.3 99.8Z';
 const centralBlack=tag('black-centre-skirt-under-apron',p(centreD,'url(#glm-remake-black)','#625d70',.3)+(materials?glmDarkSkirtFields(materials,'centre',centreD,-4):'')+l('M69.3 207.7C76.7 210.5 89.5 210.1 96 208M69.9 206.3C76.8 209.2 89.5 209.1 95.4 206.9','#a7a0b3',.19));
 const {left,right,rightPull}=glmLoadedSkirtSides(materials,lowerStance);
 const sideDrape=glmR25SideDrape(rightPull,shape);
 const apronFrame=tag('fine-apron-frame',l('M54.7 118C50.1 143 43 169.2 32 201.7C43.5 206.7 58.1 208.4 74.5 207.4L74.2 198.8M57 119.1C52 144.5 46.2 168.8 35.4 200C46.5 204.1 59.6 206.3 71.8 205.3','#68758d',.35)+diamond(35.4,199.8,1.2)+diamond(72.8,205.9,1.25));
 const pixels=[];const cells=[[1,0],[3,0],[0,1],[1,1],[3,1],[1,2],[2,2],[3,2],[4,2],[0,3],[1,3],[3,3],[4,3],[1,4],[2,4],[3,4],[3,5]];
 for(const [x,y] of cells)pixels.push(p(`M${46.8+x*2.05} ${185.8+y*2.0}h1.65v1.65h-1.65Z`,'#283143'));
 const motif=tag('glm-pixel-apron-emblem',pixels.join(''), 'rotate(-4 52 191)');
 const ribbons=tag('long-zai-ribbon',p('M78.8 112.3L83.1 113.2C83.6 127 85.9 144.3 88.6 160.6L87.5 165L82.1 163.5C82.4 148.1 78.3 130.5 78.8 112.3Z','#f5f5fa','#9ba9c0',.25)+p('M81.8 117.5C81.8 133.5 85.5 149.6 85.8 161.6L83.9 161.1C84 145.3 80.8 130.6 80.4 120Z','#c9d2e2')+l('M81.8 132H84L81.9 134.3H84.2M82.7 138.7L82 142.1M82.7 138.7L84.4 142.1M82.4 141H83.7M82.9 146H85M83.8 146V149.4M82.9 149.4H85','#273247',.5)+dot(83.1,136.6,.35,'#273247')+diamond(87.2,166.2,1.25));
 let chains='';for(let i=0;i<16;i++){const x=56+i*1.42,y=105.1+3.6*Math.sin(i/15*Math.PI);chains+=`<ellipse cx="${x}" cy="${y}" rx=".92" ry=".55" fill="none" stroke="${i%3===0?'#e5e9f1':'#9da9be'}" stroke-width=".24" transform="rotate(${i<8?22:-18} ${x} ${y})"/>`;}
 const waist=tag('waist-chain-and-z-bow',chains+bow(83,108.7,.75,8)+zBadge(83,108.7,2.5)+l('M80.8 112.2C80.5 118.1 81 121.8 82.2 125.8M85.3 112.3L90.5 139.2','#a6b5cc',.25)+diamond(82.1,125.4,1.1)+diamond(90.6,140.2,1.5));
 const apron=glmFrontApron(lowHand)+sideDrape+apronFrame;
 const skirtBase=defs+ground+centralBlack+left+right+apron;
 const finish=glmSkirtWaistFacing(shape)+ribbons+waist+hem(materials);
 const waistFit=`translate(0 96) scale(1 ${GLM_SKIRT_WAIST_SCALE}) translate(0 -96)`;
 if(hemEnd===null)return tag('full-skirt-waist-anchored-fit',skirtBase+motif+finish,waistFit);

 // The skirt is altered below its hanging return. Keep the waist and upper
 // panel registered and carry all lower seams through the same alteration.
 const seamY=170,standardHemY=211;
 const scale=(hemEnd-seamY)/(standardHemY-seamY);
 const lowerFit=`translate(0 ${seamY}) scale(1 ${scale}) translate(0 ${-seamY})`;
 const patternId='glm-skirt-registered-pattern';
 const pattern=`<defs><g id="${patternId}">${tag('pose-waist-anchored-skirt',skirtBase+finish,waistFit)}</g></defs>`;
 const usePattern=`<use xlink:href="#${patternId}"/>`;
 // Blend the complete upper pattern as a group, so the multiple pleat
 // and apron paints share the same transition across the alteration.
 const upper=`<defs>
  <linearGradient id="glm-skirt-panel-blend" gradientUnits="userSpaceOnUse" x1="0" y1="169" x2="0" y2="172">
   <stop stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/>
  </linearGradient>
  <mask id="glm-skirt-upper-blend" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226">
   <path d="M0 0H140V226H0Z" fill="url(#glm-skirt-panel-blend)"/>
  </mask>
 </defs><g mask="url(#glm-skirt-upper-blend)">${usePattern}</g>`;
 const lower=tag('altered-lower-skirt',clip('glm-skirt-lower-panel','M0 166.5H140V226H0Z',usePattern),lowerFit);
 const emblemY=185.28;
 const emblemShift=(emblemY-seamY)*(scale-1);
 return pattern+lower+upper+tag('unaltered-weave-emblem',motif,`translate(0 ${emblemShift}) ${waistFit}`);
}
function book(emblemTransform='translate(-3 -9)'){return defs+tag('chest-held-black-book',
 `<defs>
  <linearGradient id="glm-book-page-top" gradientUnits="userSpaceOnUse" x1="60" y1="78.5" x2="59.7" y2="81.9"><stop stop-color="#514b51"/><stop offset=".37" stop-color="#aca4a4"/><stop offset=".65" stop-color="#cec5bf"/><stop offset="1" stop-color="#88828d"/></linearGradient>
  <linearGradient id="glm-book-page-edge" gradientUnits="userSpaceOnUse" x1="71" y1="98.8" x2="73.8" y2="99"><stop stop-color="#8e8792"/><stop offset=".35" stop-color="#c4bbb7"/><stop offset=".66" stop-color="#ded4cc"/><stop offset="1" stop-color="#a59ca5"/></linearGradient>
  <linearGradient id="glm-book-spine-bevel" gradientUnits="userSpaceOnUse" x1="43.5" y1="94.1" x2="48.4" y2="94.8"><stop stop-color="#787482"/><stop offset=".28" stop-color="#595664"/><stop offset=".7" stop-color="#292733"/><stop offset="1" stop-color="#292733" stop-opacity="0"/></linearGradient>
 </defs>`+
 p('M48.72 77.15L74.71 81.45Q75.64 81.64 75.47 82.62L71.13 117.21Q70.97 118.13 70.18 118.03L43.43 112.57Q42.55 112.36 42.73 111.46L47.65 78.13Q47.83 77.04 48.72 77.15Z','#10111a','#33303d',.3)+
 p('M48.85 77.96L74.37 81.97Q75.19 82.11 75.05 83.03L70.83 116.68Q70.72 117.44 69.88 117.42L43.92 112.16Q43.12 111.99 43.26 111.12L47.88 78.81Q48.02 77.84 48.85 77.96Z','#151b27','#0e1521',.65)+
 p('M48 77.8L75.2 82.1C74.6 82.33 73.96 82.76 73.2 83L47.5 79.1Z','url(#glm-book-page-top)','#59535b',.13)+
 p('M72.8 82.8C73.58 82.77 74.33 82.48 75.2 82.1L70.7 117.6C69.97 117.4 69.2 117.11 68.6 116.8Z','url(#glm-book-page-edge)','#554d57',.18)+
 l('M51.4 78.51C56.7 79.25 62.6 80.25 67.1 81.06M68.5 81.29L73.77 82.15M74.21 83.21C73.61 87.43 73.15 91.23 72.7 94.75M72.55 95.84C72.01 100.4 71.34 105.32 70.51 110.74M70.4 111.73L69.77 116.66','#756c75',.12,'stroke-opacity=".65"')+
 l('M73.55 83.63C73.16 87.26 72.79 89.87 72.39 92.96M72.23 94.36C71.46 99.93 70.69 107.75 69.85 113.27M69.77 114.06l-.22 2.02','#f0e7df',.15,'stroke-opacity=".83"')+
 p('M47.5 79.1L73.2 83L68.6 116L44.8 111.1Z','url(#glm-remake-book)','#7e8a9f',.35)+
 p('M47.5 79.1L49.25 79.45C48.59 88.69 47.2 101.29 45.87 110.91L44.8 111.1C45.2 103.49 46.2 88.43 47.5 79.1Z','url(#glm-book-spine-bevel)')+
 l('M49.3 81.5L70.9 84.8L67.1 113.3L46.9 109.5ZM50.5 83.2L59.3 84.6M66.9 85.8L69.4 86.2L68.1 95.4M66.9 104.2L66 111.5L57.6 110.2M50.4 108.5L48.6 108.1L49.5 100.6','#b6bdce',.24)+
 // Keep the single cover mark on the exposed centre panel. The previous
 // lower-right placement sat under the standard gripping hand and cuff.
 tag('clear-cover-z-emblem',
  p('M59.75 99.75L67.08 100.88Q67.75 100.99 67.62 101.73L66.58 109.12Q66.47 109.83 65.75 109.72L58.47 108.55Q57.75 108.44 57.88 107.72L58.95 100.39Q59.07 99.65 59.75 99.75Z','#1b1b24','#b7b4c4',.32)+
  p('M60.25 101.16L66.21 102.07L66.05 103.22L61.43 106.21L65.51 106.83L65.32 108.06L59.21 107.13L59.39 105.96L63.89 102.93L60.08 102.36Z','#f5f2f8')+
  l('M59.34 100.57Q59.41 100.17 59.84 100.24L62.27 100.61','#e2dce7',.12,'stroke-opacity=".7"'),emblemTransform)+
 `<text x="56.8" y="110.55" fill="#cfd5df" font-family="Arial" font-size="1.55" transform="${emblemTransform?emblemTransform+' ':''}rotate(9 56.8 110.55)">GLM Model</text>`+
 l('M50.29 82.15Q50.49 83.27 51.49 83.54M50.18 83.74Q51.08 83.56 51.36 84.28M66.86 85.37Q67.54 85.7 67.66 86.66M47.67 107.43Q48.01 108.53 49.13 108.39','#b3a8b8',.14,'stroke-opacity=".75"')+
 l('M49.7 83.5l.6 2.3 2.4-.4M68.8 86.5l-2.3.1-.2 2.4M47.9 106.5l1.9.3.3-1.8M64.4 109.7l.1 2 1.9.1','#a5b0c2',.16)+
 l('M46.6 80C46 88.9 44.2 100.7 44.1 110.6','#b2bdcf',.25)+p('M45.1 111.7L68.6 116L70.6 117.4L44 112.2Z','#454e5f')+p('M47.7 83C48.3 88.4 46.5 97.3 46.1 100.6L46.1 94.4L47.7 83Z','#4c4759','none',0,'opacity=".55"')+p('M69.1 110.1L71.5 94.8L72.3 86.6L72.6 87.6L70.6 106.6Z','#8b8795','none',0,'opacity=".46"')+l('M73.8 86.2L72.8 93.7M72.3 97.2L70.8 108.1M70.1 111.8L69.6 115.1','#b7b1bf',.17)+l('M47.7 80.7Q49 80.8 49.1 82.5M67.2 113.8L66.1 113.4M46.3 109.5L47.3 110.1','#d0c4d5',.2)+p('M48.1 80.6C49.2 80.9 50.5 81.1 52.1 81.8C49.9 81.8 48.8 82 48 83Z','#696171','none',0,'opacity=".48"')+p('M66.9 111.6C66.2 112.6 64.4 113.3 62.5 113.6L66.9 114.2Z','#736879','none',0,'opacity=".48"')+l('M47.7 84.5l.4 1.4M47.2 105.1q.7 1.1 1.4 1.3M65 112.3q1.2-.2 1.7-.8','#8b8093',.12));
}
export const glmCompatibilityBodice=materials=>blouse(null,true,materials);
// Native palms use a different contact area; retain their already-visible mark.
export const glmCurrentBook=()=>book('');
export const glmCurrentSkirt=(materials,hemEnd,lower,lowHand)=>skirt(materials,hemEnd,lower,lowHand);
function hairPalette(svg){return svg.replace(/#[a-f\d]{6}/gi,color=>{const [r,g,b]=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));if(b>r*1.08&&b>g&&b<215){const luminance=(r*.25+g*.5+b*.25)*.92;const values=[Math.round(luminance*.84),Math.round(luminance*.91),Math.round(luminance)];return '#'+values.map(v=>v.toString(16).padStart(2,'0')).join('');}return color;});}

// The native head assets already share the stage crown and neck axis.
// Remove the old whole-head tilt while retaining each individual lock's pose.
const registerHead=svg=>svg.replaceAll(' transform="rotate(-6 70 51)"','');
function registeredMask(svg){
 const silhouette='M56.99 22.08C59.03 19.68 62.69 18.63 65.59 19.05C67.03 19.22 68.45 19.7 69.76 20.32C71.34 19.45 73.57 18.95 75.24 19.05C78.35 19.12 80.94 20.37 83.16 22.02C82.91 24.65 81.9 26.43 80.23 27.12C77.24 28.24 72.72 26.48 70.01 24.45C67.22 26.49 63.73 27.83 60.73 27.49C58.32 27.21 57.21 25.19 56.99 22.08Z';
 const ruffle='M56.89 23.9C56.48 24.24 55.98 24.99 56.15 25.88Q56.18 27.24 57.38 27.39Q57.35 28.63 58.84 28.48Q59.35 29.53 60.85 29.02Q61.86 29.8 63.01 28.88Q64.5 29.14 65.3 28.14Q66.65 28.29 67.3 27.21Q68.55 27.44 69.12 26.2Q70.18 25.81 71.07 26.35Q71.52 27.39 72.95 27.31Q73.77 28.43 75.05 28.36Q76.14 29.32 77.37 29.12Q78.63 29.91 79.92 29.03Q81.4 29.22 81.89 28.17Q83.2 28.03 83.31 26.91Q84.33 26.18 83.44 24.63L81.25 24.4L70.05 22.23L58.32 24.45Z';
 const maskPaint=`<defs>
  <linearGradient id="glm-r47-eye-mask-satin" gradientUnits="userSpaceOnUse" x1="66" y1="19" x2="68" y2="27">
   <stop stop-color="#4a4651"/><stop offset=".34" stop-color="#302e38"/><stop offset=".79" stop-color="#262733"/><stop offset="1" stop-color="#363341"/>
  </linearGradient>
  <linearGradient id="glm-r47-eye-mask-binding" gradientUnits="userSpaceOnUse" x1="60" y1="19" x2="73" y2="27">
   <stop stop-color="#655e73"/><stop offset=".44" stop-color="#292831"/><stop offset=".72" stop-color="#40394a"/><stop offset="1" stop-color="#181b24"/>
  </linearGradient>
  <linearGradient id="glm-r47-eye-mask-lace" gradientUnits="userSpaceOnUse" x1="69" y1="25" x2="69" y2="29.5">
   <stop stop-color="#8c8191"/><stop offset=".58" stop-color="#c5bbca"/><stop offset="1" stop-color="#e8dfe9"/>
  </linearGradient>
  <linearGradient id="glm-r51-mask-crown-binding" gradientUnits="userSpaceOnUse" x1="70" y1="15" x2="70" y2="26">
   <stop stop-color="#252630"/><stop offset=".33" stop-color="#393743"/><stop offset=".75" stop-color="#29262e"/><stop offset="1" stop-color="#4a4350"/>
  </linearGradient>
  <linearGradient id="glm-r51-mask-hair-contact" gradientUnits="userSpaceOnUse" x1="70" y1="25" x2="70" y2="32">
   <stop stop-color="#1b1721" stop-opacity=".49"/><stop offset=".44" stop-color="#241b24" stop-opacity=".24"/><stop offset="1" stop-color="#3b2939" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="glm-r56-mask-satin-facing" gradientUnits="userSpaceOnUse" x1="70" y1="16.9" x2="70.4" y2="22.8">
   <stop stop-color="#37343e"/><stop offset=".34" stop-color="#4b4653"/><stop offset=".71" stop-color="#282630"/><stop offset="1" stop-color="#22212a"/>
  </linearGradient>
  <linearGradient id="glm-r56-mask-turned-seam" gradientUnits="userSpaceOnUse" x1="68" y1="23.5" x2="68.5" y2="28.1">
   <stop stop-color="#5a515e"/><stop offset=".28" stop-color="#3f3847"/><stop offset=".64" stop-color="#2e2935"/><stop offset="1" stop-color="#1b1822"/>
  </linearGradient>
 </defs>`;
 const crownBinding=p('M55.08 22.61C58.74 18.47 64.28 16.05 69.61 16.16C75.32 16.08 81.49 18.17 85.82 22.16C85.79 23.85 85.31 25.57 84.18 26.67C83.04 26.34 82.76 25.65 82.62 24.88C83.23 23.93 83.5 23.23 83.42 22.52C79.39 19.65 74.29 18.51 69.98 18.53C65.63 18.32 60.7 19.8 57.14 22.96C56.92 24.06 57.37 24.96 58.04 25.75L56.47 26.56C55.39 25.68 55.03 24.15 55.08 22.61Z','url(#glm-r51-mask-crown-binding)')+
  l('M56.17 22.7C60.16 18.67 65.24 17.09 70.04 17.11C75.09 17.23 80.13 18.93 84.39 22.37','#676373',.18,'stroke-opacity=".66"');
 const maskFacing=p('M56.88 22.16C59.98 19.64 64.16 17.79 68.74 17.9C71.35 17.89 74.63 18.22 77.61 19.3C79.79 20.04 81.79 21.12 83.2 22.15L82.64 23.46C80.39 21.43 76.6 20.45 73.64 20.88C72.03 21.06 70.93 21.4 69.86 21.93C68.65 21.1 67.1 20.7 65.34 20.52C62.18 20.16 59.66 21.09 57.41 23.31Z','url(#glm-r56-mask-satin-facing)')+
  l('M60.16 20.05C63.12 18.7 65.91 18.35 68.65 18.49M70.44 18.49C73.57 18.55 77.38 19.51 79.91 20.8','#6e6876',.14,'stroke-opacity=".65"');
 const hairContact=p('M55.58 23.63C57.79 25.69 60.28 26.71 63.17 27.01C65.71 27.11 67.91 26.13 70.1 25.27C72.7 26.52 75.19 27.17 77.87 27.43C80.03 27.57 82.74 26.77 84.14 24.84L83.77 28.46C81.91 30.45 79.22 31.48 76.64 31.53C73.82 31.48 71.65 29.67 69.92 28.74C67.83 29.92 64.57 31.85 61.57 31.72C58.95 31.57 56.56 29.88 55.42 28.14Z','url(#glm-r51-mask-hair-contact)');
 const trim=p(ruffle,'url(#glm-r47-eye-mask-lace)','#6d6473',.16)+
  p('M57.65 26.35Q58.37 26.87 58.84 28.48Q59.13 28.54 59.38 28.74Q59.54 27.57 59.38 26.89ZM61.24 27.24Q61.9 28.06 60.99 29.23Q61.6 29.6 62.13 29.35Q63 28.21 63 27.15ZM64.56 26.9Q65.04 27.63 64.32 28.64Q64.99 28.61 65.3 28.14Q66.09 27.36 65.78 26.52ZM71.57 25.53Q72.29 25.96 72.95 27.31Q73.17 27.56 73.34 27.67Q73.69 27.01 73.39 26.17ZM75.53 27.09Q76.17 28.03 75.56 28.72Q76.09 29.01 76.49 29.05Q77.18 28.64 77.12 27.51ZM79.26 27.49Q79.98 27.75 79.92 29.03Q80.16 29.08 80.59 28.95Q81.2 28.23 80.62 27.13Z','#a195a4')+
  l('M58.4 27.58Q58.51 28.14 59 28.4M62.17 28.22Q62 28.81 61.64 29.07M66.38 27.07Q66.29 27.6 65.93 27.88M76.63 28.05Q76.85 28.61 77.25 28.78M81 28.29Q81.38 28.27 81.7 27.62','#f2eaf2',.22,'stroke-opacity=".67"');
 const board=p(silhouette,'url(#glm-r47-eye-mask-satin)','url(#glm-r47-eye-mask-binding)',.34)+
  p('M57.06 22.34C57.67 24.94 58.8 26.02 60.75 26.32C63.7 26.59 67.12 25.54 69.99 23.68C72.62 25.47 76.56 26.96 79.66 26.25C81.25 25.82 82.38 24.45 83.16 22.02C82.91 24.65 81.9 26.43 80.23 27.12C77.24 28.24 72.72 26.48 70.01 24.45C67.22 26.49 63.73 27.83 60.73 27.49C58.32 27.21 57.21 25.19 57.06 22.34Z','url(#glm-r56-mask-turned-seam)')+
  l('M57.99 22.32C61.17 19.76 65.5 19.42 69.43 21.1M72.01 20.49C75.51 19.23 79.12 20.12 82.04 22.15','#91869a',.16,'stroke-opacity=".66"')+
  l('M58.54 25.1C59.08 26.04 60.21 26.58 61.32 26.64C62.33 26.76 63.44 26.53 64.27 26.18M67.22 25.24C68.06 24.94 69 24.51 69.61 24.09M72.1 25.09C74.04 26.15 76.61 26.97 78.55 26.75M80.98 25.92Q81.65 25.31 82.03 24.47','#aca0b3',.17,'stroke-opacity=".62"');
 return registerHead(glmRemoveOldEarPaint(svg)).replace(/<path\b[^>]*\/>/g,entry=>{
  const d=/\bd="([^"]+)"/.exec(entry)?.[1]||'';
  if(/^M[\d.]+,25\.[59]q\.8,1\.4/.test(d))return '';
  if(d.startsWith('M58,22.2Q'))return '';
  if(d.startsWith('M55,22Q'))return tag('curved-satin-crown-band',maskPaint+hairContact+crownBinding+maskFacing);
  if(d.startsWith('M57,22Q'))return tag('sewn-satin-eye-mask',trim+board);
  return entry;
 });
}

export async function remake({pieces,base,repo}){
 const lower=strip(await fs.readFile(path.join(repo,'LLM-show-fashion/ai-workspace/workspace/research/native-recovered/extracted/1000502-406.swf/frames/1.svg'),'utf8'));
 const holding=await glmNativeArms(repo),materials=await glmMaterialLibrary(repo);
 const parts=glmAnatomy({
  nativeNeck:nativeClip('short-neck','M0 0H140V61.5H0Z',base['436']),
  nativeTrunk:tag('r65-thorax-turn',glmR11Thorax(nativeClip('thorax','M0 59.8H140V88.55H0Z',base['436'])),standardThoraxTurn)+tag('native-narrow-stance-pelvis',namespace(placed(lower,'shape0'),'glm-native-pelvis')),
  nativeRear:tag('native-rear-leg',namespace(placed(lower,'shape1'),'glm-native-rear-leg'),GLM_STANDARD_REAR_SHIN_TURN),
  nativeFront:tag('native-front-leg',namespace(placed(lower,'shape2'),'glm-native-front-leg')),
  arms:holding,
 });
 const out={...pieces};
 out.body=glmAssembleBody(parts);
 // The naked study uses the full blended wrists. In the dressed stack the
 // same palms terminate at the inside of each sleeve opening.
 out.hands=clip('glm-chin-hand-at-cuff','M45 47H66V70L52.6 68.15L47 66.88H45Z',holding.chin)+holding.bookDressed;
 out.fingers=holding.bookForeground+glmForegroundBookCuff(cuff);
 const heldBook=glmBookPlacement([66,113],[68,91.6],5,.72);
 out.top=blouse(holding,false,materials);out.bottom=skirt(materials,203.5,holding.standardLower);
 out.prop=tag('higher-standard-chest-held-book',book(),heldBook.transform)+glmBookContactShadow(holding.bookForeground,heldBook.cover,'standard');
 out.shoes=glmBoundBoots(holding.standardShoeOffsets,{standard:true});
 out.face=registerHead(pieces.face);out.features=registerHead(pieces.features);
 const hair=glmLongHair(hairPalette(pieces['front-hair']),materials);out['back-hair']=hair.back;out['front-hair']=registerHead(hair.front);
 Object.assign(out,glmTailLayers());
 out.headwear=glmR40Ears()+registeredMask(pieces.headwear)+tag('earring-contact-detail',l('M86.7 33.2L88.4 41.7M90.1 34L92.3 43.2','#c2ccdc',.18));
 return {pieces:out,anatomy:{parts},analysis:{
  pose:'Screen-left full native folded arm brings the hand beside the lower cheek/chin. Screen-right whole presenting arm is turned from the shoulder so its forearm crosses in front of the abdomen and the complete pinching palm holds the Z book. Official native 1000502 narrow overlapped legs preserve the Fashion short-thigh/long-shin volume beneath the floor-length dress.',
  proportions:'Native 436 neck and 1000502 pelvis and leading leg keep their original scale and placement. The R65 thorax and bodice share a slight tilt toward the raised shoulder. The designated R62 rear shin and its boot turn inward together about the rear knee.',
  sources:['1000016-436.swf','1000017-448.swf','1000502-406.swf','1014731-482.swf','1026875-402.swf','1026875-482.swf','1017386-482.swf','1017290-421.swf','1043299-421.swf','1043299-442.swf','1043302-421.swf','1001072-442.swf','1016979-421.swf','1017617-421.swf','1012663-421.swf','1001634-476.swf','1023350-421.swf','1023351-421.swf','1023352-421.swf'],
  sourceAudit:[...holding.sourceAudit,...materials.provenance],
  materialBorrowing:materials.provenance,
  armBorrowing:holding.provenance,
  r15:{findings:['HUM-R08-06','R14-GLM-01'],changes:'R15 replaces long-fall interior fibre stacks with unequally spaced rooted fibres and convex peak groups of different lengths, preserving the exact mother-fall masks and rigid placements. Apron waist pressure divides into a short upper fork, broad bent receiving face and unequal lower release. Existing dark skirt panels gain short curved load returns within their exact pattern clips. Independently accepted R14 anatomy, face/fringe, sleeves/cuffs, book/grip, tail, joints and compatible target bindings retained. Exact frozen R14 comparison and residual locations are in the GLM r15 author handoff.'},
  r14:{findings:['HUM-R08-06','GLM-R13-01'],changes:'R14 only: split and rejoin daughter-lock occlusion and fine unequal peak groups within retained rooted long falls; rooted fine paint develops the original rear shell inside its exact alpha. Two waist/gravity-loaded apron returns and shape-following stitched diamond rails/short folds enrich the actual white hanging panel, using its existing rightPull and outline. R13 tail and sleeves/cuffs, validated body/palm, sleepy face/fringe, shoulder/neck/chest/wrist/waist registrations, book Z/contact, target bindings and shoes retained. See role r14 evidence and handoff for exact R13 frozen comparison and remaining locations.'},
  r13:{findings:['HUM-R08-06','GLM-R12-01'],changes:'R13 only: shorten and separate long mother-fall reflection peaks along retained rooted locks; add unequal root/turn valleys and tapered split fibres. New apron waist-loaded fork returns and inset sewn eyelets break broad white cloth; standard and compatible sleeves gain short unequal elbow-pressure planes inside their accepted boundaries, including identical cross-body foreground replay. Tail coat receives unequal overlapping tuft return faces following its original curved axis. Passed body, identity, wrist/cuff/neck/shoulder/waist registrations, book Z and grip, skirt outline and every compatible target binding are retained. See role r13 evidence for exact frozen R12 comparison, native IDs and remaining issues.'},
  r12:{findings:['HUM-R08-06','GLM-R11-01'],changes:'R12 after explicit release preserves the independently passed R11 anatomy, hands, costume fit, identity and registrations. Existing long-fall rooted locks gain unequal shorter peak bundles and darker continuous fibres along actual tangents. The tail keeps its exact outline/root/black-white boundary and back-effect masks but its light follows cross-sectional surface normals around the curved axis, with finer denser guard hair and narrower local swells. Cloth side curtains gain hip/knee-loaded short branches and selective facings; a thin returned hem and dense unequal stitched eyelets follow the existing apron edge. Accepted apron S folds, wrist lace/sleeve outline, neck/shoulder/chest/waist joints, book Z/contact, original body and shoe placements unchanged. Native1005072/1026875 hair,1001072/1031454/1017290/1018139 cloth and1043302/1043299 fur are exact visual guides, no new native outlines transplanted. Remaining rear-cap/loose-strand uniformity, chest/sleeve reflectance and dense original JPG lace require independent verification.'},
  r11:{findings:['GLM-R10-02','GLM-R10-01','HUM-R08-06'],changes:'R11 after explicit release: real palm heel silhouette thickened with a curved thumb-root pad, shared between naked anatomy and dressed hand; wrist endpoints and contact fingertips retained. Short deltoid/clavicle skin planes enter the actual torso/right-arm constituents. Complete long-fall interior paint replaces wide native bands with unequal rooted charcoal locks and interrupted fine peaks inside original source alpha, selectors and rigid placements. Standard book sleeve underside widens locally into a returned fold around the fuller palm at the unchanged wrist/cuff anchor, and gains loaded short returns and a sewn lace row, shared with its foreground replay; two-row cuff lace travels with every actual sleeve. Confirmed R10 apron/hem, face/fringe, shoulder/elbow/wrist registrations, book placement/Z, tail and shoes retained. Native1/8/9 body and native1005072/1026875 hair,1001072/1031454/1017290/1018139 cloth are visual guides; no new native geometry transplanted. Tail cylinder, dense garment lace and broader pelvis/knee modelling remain open.'},
  r10:{findings:['GLM-R09-01','HUM-R08-06'],changes:'R10 after explicit release: white apron broad planes replaced by asymmetrical waist fans, a short loaded fork and a deeper long return, with smaller lower gathering folds and curve-following geometric stitching. Lower ruffle rebuilt as unequal pinched faces/inner seams rather than repeated bright cylinders. Shared cuff painter gains two-depth cutwork and thin edge threads; standard foreground book cuff replays the identical revised paint. Long mother-falls retain masks/rigid placements but replace broad R09 highlights with finer unequal rooted locks and curved dark valleys. Visual guides1005072/1026875 hair,1001072/1031454/1017290 cloth and1018139 layered returns. Standard body/face/fringe, joints, collar, chest/waist attachments, book Z and tail/shoes remain unchanged. Tail cylindrical volume and bare palm/shoulder remain for later verification.'},
  r09:{findings:['GLM-R08-01','GLM-R08-02','HUM-R08-06'],changes:'R09 after explicit release: continuous round curved tail coat replaces equal feather planes, with a curved irregular black-to-white boundary and unequal guard fibres; hip root/spine and identical back/effect replay mask retained, with subpixel swept guard-fur tips along the outer contour. Three rooted darker sub-locks with broken narrow peaks refine each long mother-fall inside existing paint and selectors. White apron gains split gravity valleys and curved sewn loops; black centre underdress gains waist-loaded folds and selective returns. Own new paint uses exact native1005072/1026875 hair,1001072/1031454/1017290 cloth as visual guides; no new native outline is transplanted. Standard body, fringe/face/ears, book Z, sleeve/wrist/chest/waist contacts and shoes remain unchanged. Dense cuff lace, lower ruffle variation and bare palm/shoulder remain open.'},
  r08:{findings:['HUM-R08-06','GLM-R07-02'],changes:'The original1017386 fringe silhouette, with a 0.22px close of internal slits, becomes an alpha mask for six authored rooted charcoal locks with unequal tapered fibres and interrupted narrow peaks. Complete1026875 mother-falls retain their native boundaries and rigid transforms, with additional split/rejoined fibre bundles masked to their actual paint. Native visual guides1005072-482 and1026875-482 inform root/valley/highlight hierarchy. The apron replaces regular wide stripes with three unequal hanging folds and a short mid-fold return, retaining waist anchoring, pressure forks, border, stitching, pixel mark and hem clearance. Body, face, garments above the waist, book Z/contact, ears, tail and shoe placements are retained. Tail volume and bare-body shaping remain unresolved.'},
  r07:{findings:['GLM-R06-01','GLM-R06-02','M2.FM5'],changes:'After explicit release: retained the visible central standard Z and unchanged native book layouts. Added sewn eyelet recesses/thread to the existing cuff lobes; unequal apron pressure forks, a turned facing and small GLM geometric embroidery remain inside the same skirt pattern. Replaced the even chest U band with unequal short converging folds above the corset. Visual guides: exact1001072-442 white waist forks,1031454-442 collar/short returns and1017290-421 long folds. Curves are newly authored, not transplanted native outlines or rose print. Body, joint placement, sleeve/cuff cuts, garment seams, book contact and shoe bindings are unchanged.'},
  r06:{changes:'R06 after results/R05: the skirt owns a curved satin waist facing, lower turned edge and short contact shadow, shared by the standard and twelve native poses. The book sleeve has a weighted lower fold and unequal compression folds from its fixed wrist toward the elbow; its exact foreground replay uses the same revised drawing. Anatomy, head, hands, book placement and shoe bindings are retained.'},
  r65:{changes:'Upper apron pressure sits under the waist fall and the compatible low hand casts a short contact shadow. Unequal hem pleat spacing and lower turned edges make the trim read at different thicknesses. The standard thorax and bodice tilt together, and the inner book sleeve covers the small skin edge.'},
  r64:{changes:'The standard forearm rises from the existing book grip to a higher elbow, with a matching sleeve and short inner fold. Near-knee pressure breaks into uneven turns, while the rear curtain carries short folded planes and a visibly thicker hem return.'},
  r63:{changes:'The leading hip-to-shin load pulls a longer fold over the knee. The trailing side keeps a shorter gather, with a narrow lining lip and a shaded turn. Three separated side strands bring back the uneven waist-level outline of the original long hair.'},
  r62:{changes:'The long skirt uses hip and knee anchors to shape two different loaded side panels, with sewn facings and visible fold returns. The standard trailing shin and boot turn inward together beneath the overlapped knee, leaving the leading leg planted. A short cuff shadow meets the measured native wrist cut.'},
  r61:{changes:'The standard book sleeve follows the bent forearm in a continuous cotton silhouette, with a recessed elbow fold and wrist gathers. Native cuffs follow the measured wrist edge and the raised sleeve turns around the matching elbow. The R60 body, hand geometry and face are reused.'},
  r60:{changes:'Slightly shortened outer ears bend into asymmetric rounded fur locks, with soft temple shadows and muted silver at the return. The curved book elbow keeps its R58 placement, with a tangent adjustment where the native upper-arm paint meets it. A narrow contact shadow follows the fingers on the Z book.'},
  r59:{changes:'Separate near and far ear outlines curve into uneven, slightly drooping guard-hair tips. The folds enclose the silver underfur beneath the return. Short translucent root tufts let the host hair show through toward the lace crown.'},
  r58:{changes:'The standard book arm bends inward through a round elbow. A lowered wrist carries the hand under a slightly smaller, centred book. The turned palm, thumb and two lower fingers wrap the board. Separate skin planes show the chin-side wrist and span to the raised index. The twelve native slots use their existing hand parcels.'},
  r57:{changes:'The charcoal fox ears follow the crown into overlapping temple tufts. Tapered highlights flow from the upper root toward each tip. A muted silver undercoat sits inside the folded lower edge, with shorter locks and a shaded return.'},
  r56:{changes:'The mask has a satin facing between the crown band and face panel. Its folded lower seam follows both lobes into the centre bridge, with a thinner silhouette edge and short curved highlights. The forehead registration and eye decoration follow the same construction.'},
  r55:{changes:'The illustration skirt lifts its lower edge to stage y203.5. A sewn facing and lace bow on the front white boot become visible under the apron. Both boots keep their pose-2 registration, and the native compatible skirts keep their per-pose clearances.'},
  r54:{changes:'The white wrist ruffles turn from a light outer lip into shaded inner folds and a recessed binding. The raised book wrist uses the same cuff paint in the sleeve and in the overlay above the hand and board.'},
  r53:{changes:'Each native compatible skirt clears the projected toe heights by shortening its lower section below stage y170. The emblem moves with the cloth while retaining its scale. The standard illustration skirt still uses its registered floor-length silhouette.'},
  r52:{changes:'The ivory front apron hangs as a distinct panel. Long folds begin at the waist and carry into a curved sewn hem. A narrow overlap shadow separates its free edge from the black layer, and the side panel shows a facing fold, a turned lip and its darker underfold.'},
  r51:{changes:'The satin band bends toward the temples and casts shallow occlusion below the lower ruffle. The wide charcoal ears have round turned tips and finer silver underfur. The trailing root paint lets the host hair show through. Crown and face stage anchors stay registered.'},
  r50:{changes:'The standard cross-body forearm turns 13 degrees around its original elbow and brings the palm and cuff toward the lower chest. The hardback rotates onto that grasp. Rounded finger pads overlap the fore-edge, with a shallow skin return and book-cast contact shadow. At native low wrists, the palm heel sets the rounded book corner and the natural wrist-to-palm axis sets the book angle.'},
  r49:{changes:'Replaced repeating tail clumps with authored continuous charcoal planes that curve from the hip around the outer turn. Long dark guard-hair ends overlap an uneven pearl-grey undercoat, whose lighter folds follow the same spine toward the tip. Kept the R48 tail silhouette and back/effect occlusion geometry.'},
  r48:{changes:'The rear slot includes the single hip-rooted complete tail from root to pale tip, so short clothing cannot reveal a truncated root. The front slot follows the same fur geometry solely at the lower apron return. Its upper edge fades into the same rear coat plane, and the offset pale rows wrap asymmetrically around the tip.'},
  r47:{changes:'Repainted the continuous wrist-to-palm contours over the measured native cuts, with tapered contours and local skin-plane fades. The chin fingertip and wrapping book contact retain their registered stage positions. Redrew the eye mask with satin, binding and underlaid ivory pleats. Extended each fox ear root with narrow fur planes into the upper hair without moving the stage crown. The same headwear is exported to all twelve native targets.'},
  r46Hands:{changes:'Replaced both distal standard hand parcels at their measured forearm cuts. The index reaches the jaw at (64.8,49.2). A smaller book sits in the grip with the hand behind the board and only thumb and turning fingertips replayed above the cover. The R45 skull anchors and expression are retained. Ear return has a broken fur edge and the lower mask welt is darker.'},
  r45Registration:{canvas:[140,226],crown:[70,24],neckTop:[70,50.5],headTransform:'identity',changes:'Removed the six-degree skull rotation from the face, expression, fringe, mask and ear assembly. Individual tress angles, paired drooping ears, asymmetric bell placement and narrow crossed stance remain. The chin-side sleeve, elbow, wrist and curled hand are posed as a unit. The index now flexes toward the jaw, ear roots overlap the hair with tapered fur, and the lower mask has a variable-width joined welt.'},
  r40FoxEars:{reference:'ai-reference/glm/standard.jpg (ZipZipPipe p06)',changes:'Authored matte charcoal upper faces and continuous folded return. The horizontally swept tips droop, with an irregular lower edge and silver undercoat restricted to the inner lower curve. Original head tilt, ear roots, ruffle mask, bell contact, body and tail are retained.'},
  r41FoxEars:{feedback:'R40 native single-headwear N4 exposed a pointed, flat-profile tip on light hair.',changes:'Round the end of the ear silhouette while retaining its original breadth and lower fur fringe. A soft contour plane turns into the short matte return instead of ending in a long hard stripe. Silver tufts, hat, bells, and hair stay in their R40 positions.'},
  r42ReturnedApron:{reference:'ZipZipPipe p06, lower viewer-right apron edge beside the tail',changes:'The lower panel widens slightly into a rounded weighted end and rolls back through a narrow darker fold into two shallow ivory pleats. Front, seam and native cloth receive the same cut edge. The waist, floor-length hem and shoe registration retain their previous positions.'},
  r43BookBinding:{reference:'ZipZipPipe p06, black hardback Z book',changes:'Warm page-edge material now forms a continuous top-to-fore-edge block with fine lengthwise leaf seams and a recessed cover hinge. The footprint, cover mark, palm shadow and hand/cuff occlusion remain in their previous registrations; all native targets reuse the same book drawing.'},
  r44BookEmblem:{reference:'ai-reference/glm/standard.jpg and a-pose.png (ZipZipPipe p06 design)',changes:'The framed silver Z sits in the lower-right cover area visible beside and below the unchanged gripping palm. A filled letter and fine corner filigree remain legible at small scale. The original page thickness, cover geometry and palm-facing masks are retained on the standard and twelve native registrations.'},
  bodyOcclusion:'All six non-hand parts are real body constituents; R3 right-arm includes the explicitly authored continuous shoulder reattachment plus the intact original elbow/forearm, as recorded in armBorrowing. Original torso occludes the upper-arm roots. Below y86, the SAME complete original right-arm SVG/transform is replayed only within the original torso silhouette to reveal its natural cross-body foreground. No second arm design or displaced source elbow; R11 adds short shoulder/chest skin planes and a rounded complete palm/thumb-root pad to the actual anatomy. The dressed hand uses the same changed palm at its existing cuff cut.',
  nativeBorrowing:[...glmSkinSources,...materials.provenance.map(v=>({source:v.source,part:v.part,sha256:v.sha256,transformation:v.changes})),
   {source:'1000016-436.swf',part:'neck and thorax',transformation:'Original placement, contours and default mannequin bra retained; R11 adds short authored shoulder/chest skin turns inside exact source alpha. Two overlapping source-space clips y<=61.5 and y>=60.5<=88.5 divide the semantic study parts without a new outline.'},
   {source:'1000502-406.swf',part:'pelvis and full legs/feet',transformation:'Official F_1_0 narrow/overlapping stance. Retained placed shape0/1/2 and their referenced paint. The standard rear shin/foot stage layer and its boot receive the same additional knee-centred turn; native compatible legs and shoe placements retain the supplied matrices.'},
   {source:'official-female1017386-482.swf +1026875-402/482.swf and authored furry fox ears',part:'fringe, face, sleepy features, fox ears, mask and bells',transformation:'R08 keeps officialF1017386 jagged outer tips and scalp registration as an alpha boundary, replaces native internal paint with six rooted charcoal lock/fibre groups, and closes fine internal skin leaks through a 0.22px source-mask closing. The R40 fox ears retain authored charcoal faces, folded returns and silver tufts. Complete1026875 mother falls retain outer curves, base paint and existing rigid transforms; R08 adds own masked fibre bundles. Internal material units are not passed off as outer silhouettes. Face/headwear remain at source scale.'},
  ],
  changes:['2026-11-10 R6 after frozenR38: effect tail only. Full broad rounded organic clump volumes now carry the entire curved coat, incorporating the original1043302 closed multi-plane fur face/return hierarchy at scale1 plus authored irregular fine-lobed silhouettes and actual overlap/contact shadows. One continuous spine/hip root; no V-glyph surface treatment or rectangular pelt packages. All other standard/12compat layers and bindings protected. Native outer anchor paths are recorded transparently but are not passed off as the authored silhouette. Round40 is a hard deadline; no automatic41.','2026-11-10 R3 after frozenR29: shoulder root is reconnected at the measured native upper-arm cross-section, body paint fades into the intact original forearm without a horizontal seam; complete wrist/palm volume is narrowed with unequal curled fingers; complete1017290 native cloth construction replaces the small-patch skirt fields; complete1043302 bag fur body and1043299 matched fur layers reconstruct directional tail/ear volume, with88 intact actual source tuft paths at the ear border; book cover rim and physical palm contact shadow updated. Existing R2 improvements protected: officialF1017386 native thick broken flat fringe; shorter textured furry ear volumes; actual original1017384 internal load folds within own black/white skirt with narrower black centre; complete chin hand rebuilt at the real wrist with curled fingers/index under chin, full chin limb/sleeve moved inward4px/down1px; full book limb/hand/sleeve/book raised4px. Source and limits in ROUND2_20261110.md. No old score inherited.','Complete native-proportion mannequin retained separately and actually used below the costume. Complete pose3 folded and pose1 presenting native arms, including their ORIGINAL elbows and full repaired hand/stub parcels, are rigidly moved together. Two former authored elbow joins are removed; only the right shoulder root overlaps an original448 shoulder patch. No wrist-only fragment or additional fingers appear only after costume.','Own white blouse, pressure-fold puff sleeves and black corset retain the design. R14 allAI costume overdraw is fixed only in fingers: the unchanged full bare hand/forearm parcel is drawn first, then the same own distal white puff is replayed above it and the book, ending at the anatomical wrist. The full naked mannequin and native compatibility targets remain byte-identical; no palm/finger curve is erased or moved.','New layered black/white full-length skirt with black central underdress, irregular returned overlay, curved gathered folds, two-line apron border and pixel-like GLM apron mark replace the old geometric diamond motif.','New Z.AI long ribbon, waist chain, blue diamonds, Z clasp, arm badge and perspective black GLM Model book are individually editable.','New white laced black-toe boots follow both original 1000502 foot shapes. The newly authored skirt is fitted about waist y96 by a local vertical factor .93, leaving the boots visibly exposed; the body and head are not scaled. The fox tail has a root in the back layer and a newly widened clustered fur volume/white tip in the final foreground layer to preserve the illustration occlusion; the discarded smooth tail implementation is removed.'],
  uncertainties:['The long dress hides both knees and pelvis in the selected illustration; the official native narrow stance is a perceptual match, not a reconstruction of hidden exact joints.','Original mannequin bra/shorts are retained. This is an undressed wardrobe study, not an invented reconstruction of concealed nude anatomy.','Original pose3/pose1 elbows/forearms and holding hand remain; R2 reconstructs the complete chin palm at its true wrist to close the gesture and become actual naked-study anatomy; the R3 authored shoulder-to-original-arm reattachment and complete authored chin palm require independent inspection; the old448 shoulder replay is gone. New clothing/hair/tail surfaces combine authored geometry with transparent, native-scale local paint borrowing and must be judged independently. Retaining native torso/legs and close measurements does not prove fusion98 or identity90.','OfficialF thick broken fringe, furry short ears, mask and bells target GLM identity and need new review. Complete native mother-fall derivatives rebuild the long black hair with honest source/rigid placement disclosure; their curve/identity fit needs new review. Fur patch direction, white boundary, internal cloth pressure and allAI foreground cuff need independent inspection, not automatic native100.'],
 }};
}

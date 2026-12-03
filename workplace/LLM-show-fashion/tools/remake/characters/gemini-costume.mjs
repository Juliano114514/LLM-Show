import {geminiR15SashMaterial} from './gemini-r15-cloth.mjs';
import {geminiR13LiningFaces} from './gemini-r13-cloth.mjs';
import {geminiR12SleeveFaces} from './gemini-r12-cloth.mjs';
import {geminiR14Panel} from './gemini-r14-cloth.mjs';
import {geminiSoftPointEars} from './gemini-ears.mjs';
import {geminiRound7Tail} from './gemini-round7-tail.mjs';
import {geminiRoundedChest} from './gemini-round2-materials.mjs';
import {path as p,line as l,group,clip} from '../../fashion-brushwork.mjs';
import {nativeClothPlanes,geminiNativePatch} from './gemini-material.mjs';
import {geminiElbowCompression,geminiHipCompression} from './gemini-human-materials.mjs';
import {geminiR07LiningDefs,geminiR07LiningTurn,geminiR07SleeveLoad} from './gemini-r07-sleeves.mjs';
import {geminiR08LawnHem} from './gemini-r08-cloth.mjs';
const g=(name,s,tf='')=>group('gemini-remake-'+name,s,tf);
const C={ink:'#49405f',navy:'#343453',deep:'#252540',mid:'#66659d',violet:'#9c83c8',light:'#d3bce8',lining:'#fff8ff',shadow:'#c8b7d7',gold:'#bea47a',goldLight:'#f4dfb8',blue:'#80a9de',pink:'#dca8e4'};
export function prism(x,y,r=2.8,name='star'){
 const d=`M${x} ${y-r}C${x+.45*r} ${y-.2*r} ${x+.3*r} ${y-.25*r} ${x+.78*r} ${y}C${x+.2*r} ${y+.3*r} ${x+.3*r} ${y+.3*r} ${x} ${y+r}C${x-.3*r} ${y+.3*r} ${x-.2*r} ${y+.3*r} ${x-.78*r} ${y}C${x-.3*r} ${y-.25*r} ${x-.45*r} ${y-.2*r} ${x} ${y-r}Z`;
 return g(name,p(d,'#8276bc',C.gold,.32)+p(`M${x} ${y-r+.5}L${x} ${y}L${x+.78*r-.3} ${y}C${x+.25*r} ${y-.23*r} ${x+.24*r} ${y-.35*r} ${x} ${y-r+.5}Z`,'#efd4f3')+p(`M${x} ${y}L${x} ${y+r-.5}Q${x-.25*r} ${y+.32*r} ${x-.78*r+.3} ${y}Z`,'#83bad9')+p(`M${x} ${y}L${x+.78*r-.3} ${y}Q${x+.27*r} ${y+.36*r} ${x} ${y+r-.5}Z`,'#b79cdb')+l(`M${x-.78*r+.35} ${y}L${x} ${y-r+.5}M${x} ${y-r+.5}V${y}L${x+.78*r-.3} ${y}`,C.goldLight,.16));
}
function facetedPrism(name,x,y,r){
 const id='gemini-prism-'+name;
 const north='M0 -1';
 const east='C.15 -.49 .24 -.19 .88 0';
 const south='C.31 .15 .19 .32 0 1';
 const west='C-.16 .35 -.29 .16 -.88 0';
 const close='C-.31 -.14 -.18 -.44 0 -1';
 const gradient=(face,x1,y1,x2,y2,stops)=>`<linearGradient id="${id}-${face}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([at,color])=>`<stop offset="${at}" stop-color="${color}"/>`).join('')}</linearGradient>`;
 const defs='<defs>'+
  gradient('lilac',.72,0,.34,.92,[[0,'#f4d9f4'],[.54,'#b9a2de'],[1,'#796ab8']])+
  gradient('rose',.24,.05,.83,.93,[[0,'#f6e4f9'],[.52,'#d0a5e1'],[1,'#9a77c7']])+
  gradient('violet',.88,.14,.22,.86,[[0,'#8871ca'],[.51,'#b3a0e5'],[1,'#7561b9']])+
  gradient('teal',.15,.1,.87,.8,[[0,'#d8fff3'],[.44,'#81d4da'],[1,'#5099c3']])+
  '</defs>';
 const fill=face=>`url(#${id}-${face})`;
 const shape=north+east+south+west+close+'Z';
 const ridge='L.035 -.06Z';
 return g(name,defs+p(shape,'#826bb6')+
  p(north+east+ridge,fill('rose'))+
  p('M.88 0'+south+ridge,fill('violet'))+
  p('M0 1'+west+ridge,fill('teal'))+
  p('M-.88 0'+close+ridge,fill('lilac'))+
  p('M-.86 .002C-.39 .09 -.23 .29 -.15 .48C-.33 .25 -.47 .14 -.71 .05Z','#e3fff7','none',0,'opacity=".68"')+
  p(shape,'none','#987d63',.046)+
  l('M-.8 -.022C-.31 -.17 -.16 -.46 -.014 -.91M.057 .78C.2 .33 .37 .21 .68 .084','#f5ddb6',.025)+
  l('M-.71 -.002L.035 -.06L.015 -.85M.035 -.06L.72 -.004M.035 -.06L.006 .63','#f8e7ff',.022,'opacity=".75"')+
  p('M.025 -.139Q.046 -.074 .123 -.061Q.054 -.037 .033 .033Q.006 -.027 -.067 -.057Q.007 -.076 .025 -.139Z','#fff7ee','none',0,'opacity=".86"'),
  `translate(${x} ${y}) scale(${r})`);
}
function chain(name,d){return g(name,l(d,'#8c7557',.48)+l(d,C.goldLight,.18));}
export function geminiTop({includeSleeves=true}={}){
 const shell='M65.6 52.5C68.2 53.6 71.7 53.5 74 52.2C75.4 56.3 78.6 60 81.2 61.9C81.6 65.5 82.9 68.5 85.1 70.6C85.7 74.6 83.9 78.2 81.9 81.3C81.1 83.4 80.9 85.4 81.1 87.5C77.3 86.1 73 83.9 70.6 81.5C67 84.3 63.4 87.2 58 89.5C58.7 86.3 59.2 82.9 57.8 79.7C56.4 76.7 56 74.6 56.5 71.4C59.4 69 60.7 65.7 61 62.6C63.3 59.7 64.9 56.2 65.6 52.5Z';
 let s=`<defs>
  <radialGradient id="gemini-bodice-silk" cx=".39" cy=".39" r=".65"><stop stop-color="#77769f"/><stop offset=".37" stop-color="#55537d"/><stop offset=".72" stop-color="#383753"/><stop offset="1" stop-color="#282840"/></radialGradient>
  <linearGradient id="gemini-collar-facing" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#65628a"/><stop offset=".44" stop-color="#3d3d5c"/><stop offset="1" stop-color="#272840"/></linearGradient>
  <linearGradient id="gemini-sash-silk" x1="0" y1=".12" x2="1" y2=".82"><stop stop-color="#615381"/><stop offset=".25" stop-color="#967cb5"/><stop offset=".47" stop-color="#b597ca"/><stop offset=".67" stop-color="#8b73ab"/><stop offset="1" stop-color="#59517b"/></linearGradient>
 </defs>`;
 s+=g('sculpted-halter-shell',p(shell,'url(#gemini-bodice-silk)',C.ink,.35)+clip('gemini-bust-side-returns',shell,
  nativeClothPlanes('bodice','fitted-cropped')+
  p('M57 68.9C58.8 74.9 64 76.8 69.9 77.2C65.7 78.4 61.2 77.1 58 74.8C57.2 77.7 58.8 79.8 59.3 81.3L56.7 82Z','#29283f','none',0,'opacity=".62"')+
  p('M83.5 68.3C82.3 73.5 78.1 76.4 72 77.6C77 77.7 81.2 75.5 83.8 72.3C83.5 77.3 80 78.8 79 80.7L83.1 81.1L86 72.7Z','#26253e','none',0,'opacity=".62"')+
  l('M61.5 63.8C61.2 67.6 59.6 70.3 57.6 72.3M80.8 63.1C81 67.6 82.7 69.6 84.1 71.2','#a99cb9',.22)));
 s+=g('ivory-chest-inset',geminiRoundedChest()+prism(70.6,68.3,3.4,'breast-prism'));
 s+=g('stood-collar-and-front-seam',
  p('M65.3 51.4C67.2 52.2 68.9 54 70 56.1C71.2 53.7 72.8 52.1 74 51.3C75 53.4 76 55.2 77.4 57.2C74.6 57.8 72 59.7 70.6 61.7C68.4 59.5 65.8 58 63 57.4C64 55.4 64.8 53.4 65.3 51.4Z','url(#gemini-collar-facing)',C.ink,.3)+
  p('M65.3 52.3C66.6 53.1 68.1 54.5 68.8 56.3C67.7 55.7 66.4 55.2 64.7 55.2ZM74 52.2C73.1 53.3 72.3 54.3 71.4 56.4C72.8 55.7 74.4 55.4 75.2 55.4Z','#7f779e','none',0,'opacity=".63"')+
  l('M64.4 56.7C66.9 57.1 69 58.8 70.6 60.5C72.2 58.7 74.1 57.5 76.3 56.9',C.gold,.25));
 const sash='M57.4 80.8C62.9 79.3 67 76.8 70.7 75.4C74.5 76.1 79.1 79.8 83.1 80.4C82.1 82.6 81.8 84.7 81.8 87.4C77.1 85.4 73.4 82.8 70.7 80.9C66.8 83.3 62.6 87.7 58.1 89.7C58.6 86 58.3 83.5 57.4 80.8Z';
 s+=g('split-waist-sash',p(sash,'url(#gemini-sash-silk)',C.ink,.34)+
  p('M58.1 82.2C61.4 81.2 65.8 78.9 70.7 76.1C68.5 78.9 64.2 83 59 85.4C59.1 84.1 58.7 83.4 58.1 82.2Z','#c1a4d6','none',0,'opacity=".53"')+
  p('M71.5 77C75.5 79.6 78.5 81.3 82.5 81.9L82 84.7C77.3 83.1 74.1 80.2 71.5 77Z','#60537e','none',0,'opacity=".7"')+
  geminiR15SashMaterial(sash)+
  l('M58.7 88.8C63.7 86.4 67.2 82.6 70.6 80.5C74.7 83.5 78 85.3 81.4 86.6',C.gold,.29)+prism(70.7,77.6,2.4,'sash-link')+prism(70.7,82.8,3.2,'sash-drop'));
 if(includeSleeves)s+=sleeves();
 return s;
}

export function geminiPuffedBand(name,transform){
 const band='M-4.7 -2.4C-4.1 -3.2 -3.5 -2.8 -3 -3.3Q-2.1 -3.7 -1.1 -3.3Q-.5 -3.8 .7 -3.45Q2 -3.7 2.65 -3Q4.1 -3.2 4.8 -2.25C4.55 -.75 4.65 .95 4.25 2.6C2.8 2.65 2.45 3.25 .7 3.1Q-.7 3.75 -1.75 3.15Q-3.2 3.4 -4.3 2.65C-4.95 .95 -5.15 -.75 -4.7 -2.4Z';
 return g(name,p(band,'url(#gemini-bell-ivory)','#8f7998',.25)+
  p('M-4.7 -2.4C-3.75 -2.1 -3.3 -1.5 -2.9 -.4Q-2.7 -1.4 -2.9 -2.3C-1.1 -1.9 1.6 -1.9 3.3 -2.2Q3 -1.5 3.35 -.95L4.7 -1.95L4.7 -2.45Q2.5 -3.65 .45 -3.45C-1.5 -3.7 -3.6 -3.35 -4.7 -2.4Z','#a994c0')+
  p('M-3.6 -.4Q-2.65 .95 -2.8 2.95L-1.3 3.1Q-2.15 1.9 -2.15 .3ZM2.95 -.05Q2.6 1.05 2.95 2.8L4.1 2.55Q3.55 1.15 2.95 -.05Z','#cab4d3')+
  p('M-4.35 1.65C-2.2 2.35 .6 2.7 4.35 1.7L4.25 2.6C1.2 3.55 -1.5 3.4 -4.3 2.65Z','#e9dbe9','#a68dab',.12)+
  l('M-3.8 2.05C-1.3 2.85 1.1 2.93 3.8 2.12','#fff6f8',.15)+
  l('M-4.05 2.55C-2.25 3.3 .95 3.55 4.1 2.43','#ad939e',.24),transform);
}

// Local x follows the wrist cut. Positive y points back into the sleeve.
export function geminiTurnedCuff(name,x,y,angle,radius,turn=0) {
 const r=radius;
 const drift=turn*2.1;
 const mouth=`M${-r-.24} .33C${-.72*r} -.31 ${.53*r} -.96 ${r+.16} -.23C${r+.48} .09 ${r+.42} .68 ${r+.12} 1.02C${.55*r} 1.92 ${-.65*r} 2.17 ${-r-.21} 1.28C${-r-.48} .93 ${-r-.46} .63 ${-r-.24} .33Z`;
 const returnPlane=`M${-r-.18} .91C${-.93*r} 2.36 ${-r-.47+drift} 3.68 ${-.69*r+drift} 5.19C${-.35*r+drift} 6.18 ${.43*r+drift} 6.0 ${.71*r+drift} 4.86C${.97*r+drift} 3.12 ${r+.28} 2.32 ${r+.28} .44C${.45*r} 1.76 ${-.5*r} 2.34 ${-r-.18} .91Z`;
 const lip=`M${-r-.21} .54C${-.71*r} 1.33 ${.47*r} 1.61 ${r+.05} .11C${r+.19} -.05 ${r+.29} .17 ${r+.28} .42C${r+.17} 1.09 ${r+.13+drift} 1.73 ${r+.24+drift} 2.10C${.47*r+drift} 3.05 ${-.43*r+drift} 3.32 ${-r-.31+drift} 2.38C${-r-.28+drift} 1.75 ${-r-.24} 1.16 ${-r-.21} .54Z`;
 const socket=`M${-.83*r} .21C${-.38*r} -.34 ${.52*r} -.53 ${.87*r} -.29C${.7*r} .21 ${.49*r} .55 ${.20*r} .69C${-.18*r} .95 ${-.62*r} .61 ${-.83*r} .21Z`;
 const pinch=`M${-.49*r+drift} 2.85C${-.26*r+drift} 3.14 ${.20*r+drift} 3.13 ${.52*r+drift} 2.86C${.32*r+drift} 3.43 ${.11*r+drift} 3.45 ${-.07*r+drift} 3.75C${-.30*r+drift} 4.17 ${-.51*r+drift} 4.86 ${-.77*r+drift} 5.38C${-.65*r+drift} 4.44 ${-.42*r+drift} 3.71 ${-.49*r+drift} 2.85Z`;
 return g(name,p(returnPlane,'url(#gemini-cuff-sleeve-return)')+p(pinch,'url(#gemini-cuff-squeeze)')+
  p(mouth,'url(#gemini-cuff-mouth)','#807085',.13)+
  p(socket,'#514157','none',0,'opacity=".6"')+p(lip,'url(#gemini-cuff-facing)')+
  p(`M${-r-.13} .78C${-.72*r} 1.4 ${-.49*r} 1.49 ${-.26*r} 1.52C${-.55*r+drift} 1.96 ${-.58*r+drift} 2.25 ${-.69*r+drift} 2.6C${-.91*r+drift} 2.22 ${-r-.12} 1.34 ${-r-.13} .78Z`,'#ab90b5','none',0,'opacity=".52"')+
  l(`M${-r-.15+drift} 2.30C${-.64*r+drift} 2.92 ${-.24*r+drift} 2.97 ${.14*r+drift} 2.86M${.35*r+drift} 2.68Q${.77*r+drift} 2.58 ${r+.16+drift} 2.07`,C.gold,.17),`translate(${x} ${y}) rotate(${angle})`);
}

export const geminiBellDefs=geminiR07LiningDefs+`<defs>
 <linearGradient id="gemini-bell-left" x1="0" y1=".25" x2="1" y2=".6"><stop stop-color="#302b4b"/><stop offset=".24" stop-color="#454064"/><stop offset=".49" stop-color="#6e6596"/><stop offset=".66" stop-color="#51496e"/><stop offset="1" stop-color="#29283e"/></linearGradient>
 <linearGradient id="gemini-bell-right" x1="0" y1=".55" x2="1" y2=".33"><stop stop-color="#29283e"/><stop offset=".31" stop-color="#51496e"/><stop offset=".53" stop-color="#72699a"/><stop offset=".73" stop-color="#484368"/><stop offset="1" stop-color="#302b4b"/></linearGradient>
 <linearGradient id="gemini-bell-ivory" x1="0" y1=".2" x2="1" y2=".72"><stop stop-color="#a58bb8"/><stop offset=".26" stop-color="#d7c4dc"/><stop offset=".56" stop-color="#f9f1f8"/><stop offset=".76" stop-color="#e8dce9"/><stop offset="1" stop-color="#b199bf"/></linearGradient>
 <linearGradient id="gemini-bell-hem-return" x1=".29" y1="0" x2=".55" y2="1"><stop stop-color="#685779" stop-opacity="0"/><stop offset=".38" stop-color="#6e5b82" stop-opacity=".45"/><stop offset=".82" stop-color="#5c4b72" stop-opacity=".76"/><stop offset="1" stop-color="#514365" stop-opacity=".93"/></linearGradient>
 <linearGradient id="gemini-cuff-mouth" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#8f789b"/><stop offset=".56" stop-color="#665373"/><stop offset="1" stop-color="#403954"/></linearGradient>
 <linearGradient id="gemini-cuff-facing" x1="0" y1=".16" x2="1" y2=".72"><stop stop-color="#a78cb3"/><stop offset=".31" stop-color="#e5d3e4"/><stop offset=".56" stop-color="#fff4f7"/><stop offset=".78" stop-color="#e3d4e6"/><stop offset="1" stop-color="#b39abd"/></linearGradient>
 <linearGradient id="gemini-cuff-sleeve-return" x1=".48" y1="0" x2=".53" y2="1"><stop stop-color="#6d5685" stop-opacity=".25"/><stop offset=".51" stop-color="#66517c" stop-opacity=".63"/><stop offset="1" stop-color="#66517c" stop-opacity="0"/></linearGradient>
 <linearGradient id="gemini-cuff-squeeze" x1=".42" y1="0" x2=".58" y2="1"><stop stop-color="#39304e" stop-opacity=".85"/><stop offset=".58" stop-color="#574469" stop-opacity=".42"/><stop offset="1" stop-color="#66517c" stop-opacity="0"/></linearGradient>
</defs>`;

export function geminiBellSleeve(name,side,shell,facing,seam,hem,outerPaint='',liningPaint='',liningTurn=''){
 const ink=side==='left'?'#54465f':'#473c58';
 return g(name,p(shell,`url(#gemini-bell-${side})`,ink,.34)+clip('gemini-'+name+'-shell',shell,
  outerPaint+geminiR12SleeveFaces(liningTurn)+p(facing,'url(#gemini-bell-ivory)','#a58eaa',.21)+clip('gemini-'+name+'-lining',facing,liningPaint+(liningTurn?geminiR07LiningTurn(liningTurn)+geminiR13LiningFaces(liningTurn):''))+
  p(hem,'url(#gemini-bell-hem-return)')+l(seam,'#8f7190',.53)+l(seam,'#e7c99c',.21)));
}

function sleeves(){
 const left='M50.7 71.7C52.7 73.6 56.3 74.2 59.3 73.2C58.8 82 56 90.7 51.9 96.8C48.0 102.7 42.4 107.6 37.3 109.8C34.6 111.2 32.8 110.2 32.5 107.7C32.0 103.9 32.2 99.4 32.8 95.3C33.5 86.9 37.4 79.9 41.9 74.2C44.2 71.2 45 68.1 45.6 65.3L51.3 67Z';
 const leftFacing='M45.4 66.5C46.8 67.4 48.9 68.4 51.5 68.1C50.3 76 47 84.3 44 90.6C41.6 96.1 40.2 101.1 37.6 104.9C36.4 106.8 34.7 107.9 34.2 106.9C33.1 103.3 32.9 99.7 33.8 94.3C35.5 86.1 39.9 79.1 43.1 74.2C44.3 72.2 45.2 68.9 45.4 66.5Z';
 const leftHem='M44.5 103.6C41.4 106.1 38.6 107.8 36.6 108.2C34.9 108.6 33.8 107.7 33.2 106.4C33.0 108.5 33.9 110.2 35.9 110.0C38.4 109.8 41.6 107.3 44.5 103.6Z';
 const right='M85.2 71.1C87.8 69.8 90.5 69.5 93.3 69.7C92.8 74.3 93.4 77.6 94.8 79.5C95.8 81.0 98.0 80.4 100.1 79.3C104.5 77.0 108.6 74.5 111.9 73.25C113.5 73.55 115.0 75.3 116.1 76.95C113.8 82.3 112 89.5 113.3 96.3C114.3 102.4 117.0 108.2 116.7 112.0C116.6 114.8 115.3 115.9 113.1 115.0C106.9 112.9 100.7 109.2 95 102.4C89.1 95.5 85.4 87.7 84.2 80Z';
 const rightFacing='M111.5 74.9C113.4 74.5 114.7 76.0 115.4 77.6C112.6 84.1 111.4 91.6 112.8 98.5C113.9 103.6 115.9 107.7 115.4 110.8C115.2 112.3 114.1 113.1 112.7 112.6C108.5 111.3 104.6 108.8 101.4 104.9C101.7 92.9 106.1 81.2 111.5 74.9Z';
 const rightHem='M103.4 107.9C107.1 110.5 110.4 112.0 112.9 112.7C114.5 113.1 115.4 112.2 115.8 110.6C116.1 113.2 114.9 114.8 113.1 114.3C109.6 113.4 106.4 110.9 103.4 107.9Z';
 let s=geminiBellDefs;
 s+=geminiBellSleeve('folded-cutaway-bell','left',left,leftFacing,'M51.4 68C50.1 77.1 46.7 84.3 44 90.6C41.6 96.1 40.2 101.1 37.6 104.9C36.4 106.8 35.0 107.7 34.2 106.9',leftHem,
  p('M54 75.8C53.9 85.3 51.2 93.5 46.2 100.9C49.9 98.7 53.1 94 55.2 88.1C56.5 84.3 57 80 57.2 75.8Z','#8b7daa','none',0,'opacity=".56"')+
  geminiR07SleeveLoad('standard-left',[55.5,74.2],[53,95.8],[48.25,66.6]),
  p('M46.9 71.2C44.9 80.2 40.5 86.8 38.4 95C37.3 99.4 36.8 103.5 35.9 107C35.8 101.8 34.7 98.1 36.2 91.9C38.2 84.6 43.3 78.1 46.9 71.2Z','#b69ac0','none',0,'opacity=".32"'),'standard-left');
 s+=geminiBellSleeve('presenting-cutaway-bell','right',right,rightFacing,'M111.4 75.1C105.4 83.9 101.8 92.8 101.5 104.8C105.3 109.1 109.0 111.8 112.7 112.6',rightHem,
  p('M87.0 76.2C89.7 81.7 92.3 84.0 96.1 84.2C100.3 83.4 104.4 79.8 108.8 78.0C105.0 81.9 100.5 86.3 96.3 87.2C92.0 87.8 88.7 83.3 87.0 76.2Z','#8d7bad','none',0,'opacity=".30"')+
  geminiElbowCompression('standard-presenting',[94.4,84.6],[111.35,76.05],[85.5,64.2])+
  geminiR07SleeveLoad('standard-right',[88.8,72.3],[94.4,84.6],[111.35,76.05]),
  p('M111.8 80C109 88.2 108.9 96.1 110.3 103.7C111.4 107.9 113.3 111.2 114.5 114.9C110.3 111.1 107.6 105.4 106.9 100.6C105.9 93.4 108.1 85.3 111.8 80Z','#b69ac0','none',0,'opacity=".28"')+
  p('M112.0 76.9C109.6 80.9 108.7 83.4 107.4 87.4C106.6 89.8 105.0 91.9 104.0 92.6C104.4 88.7 106.5 85.0 107.3 81.9C108.1 79.5 109.7 77.5 112.0 76.9Z','url(#gemini-cuff-squeeze)'),'standard-right');
 s+=geminiPuffedBand('folded-upper-arm-ruffle','translate(55.5 72.1) rotate(16)')+geminiPuffedBand('presenting-upper-arm-ruffle','translate(88.8 70.2) rotate(-14)');
 s+=geminiTurnedCuff('cheek-wrist-return',48.25,66.6,-7,2.9,.17)+geminiTurnedCuff('presenting-wrist-return',111.35,76.05,49,3.2,-.27);
 s+=prism(45.25,70.8,1.95,'cheek-cuff-link');
 return s;
}
function ivoryUnderskirt(){
 const shell='M55.7 100.5C63.9 104.1 76.8 105.1 84.6 101.3C85.2 108.4 88.4 114.7 92.6 121.9C94.1 124.4 93.2 125.9 91.1 126.2C88.9 126.4 88.0 125.2 86.7 126.1C85.6 127.0 86.0 128.8 83.6 129.5C81.8 130.0 80.0 128.6 78.6 129.2C77.0 130.1 77.3 132.2 74.7 133.0C71.9 133.8 69.8 131.1 67.8 131.5C65.9 131.9 65.3 133.0 62.5 132.3C60.3 131.8 60.3 130.3 58.8 130.0C57.2 129.8 55.3 130.6 53.5 129.5C52.1 128.7 52.3 127.7 51.0 127.1C49.3 126.3 47.2 125.8 46.8 124.0C48.5 116.5 52.0 107.5 55.7 100.5Z';
 const defs=`<defs>
  <linearGradient id="gemini-ivory-lawn" x1=".1" y1=".35" x2=".95" y2=".64"><stop stop-color="#c5b2cf"/><stop offset=".26" stop-color="#ece0ee"/><stop offset=".51" stop-color="#fff8f9"/><stop offset=".77" stop-color="#efe4f2"/><stop offset="1" stop-color="#c4b4d1"/></linearGradient>
  <linearGradient id="gemini-ivory-fold-turn" x1=".12" y1="0" x2=".84" y2=".87"><stop stop-color="#8b76a2" stop-opacity="0"/><stop offset=".48" stop-color="#a48cb3" stop-opacity=".28"/><stop offset="1" stop-color="#9881ad" stop-opacity=".57"/></linearGradient>
  <linearGradient id="gemini-ivory-fold-light" x1=".38" y1="0" x2=".65" y2="1"><stop stop-color="#fff9fb" stop-opacity="0"/><stop offset=".56" stop-color="#fff9fb" stop-opacity=".83"/><stop offset="1" stop-color="#fff9fb" stop-opacity=".18"/></linearGradient>
  <linearGradient id="gemini-ivory-hem-reverse" x1=".43" y1="0" x2=".55" y2="1"><stop stop-color="#b9a3c9" stop-opacity="0"/><stop offset=".59" stop-color="#b5a0c6" stop-opacity=".42"/><stop offset="1" stop-color="#a48eb7" stop-opacity=".64"/></linearGradient>
  <linearGradient id="gemini-ivory-raised-fold" x1=".52" y1=".12" x2=".46" y2="1"><stop stop-color="#827295" stop-opacity=".61"/><stop offset=".47" stop-color="#9c87b2" stop-opacity=".44"/><stop offset="1" stop-color="#ddcce4" stop-opacity="0"/></linearGradient>
  <linearGradient id="gemini-ivory-folded-lip" x1=".17" y1=".22" x2=".71" y2=".79"><stop stop-color="#a991b6" stop-opacity=".32"/><stop offset=".46" stop-color="#f7eaf2"/><stop offset=".79" stop-color="#d2bdd7"/><stop offset="1" stop-color="#a28eb3" stop-opacity=".19"/></linearGradient>
 </defs>`;
 const folds=
  p('M58.2 109.5C57.1 116.3 54.0 119.9 51.2 127.1C53.7 128.2 54.9 129.2 57.0 129.8C55.6 126.1 58.1 122.2 58.8 118.7C59.3 115.4 59.0 112.8 58.2 109.5ZM67.2 112.6C66.3 120.0 66.1 126.9 60.0 131.4C62.7 132.4 65.4 133.5 67.8 131.5C66.4 129.8 68.5 126.4 69.0 123.7C69.5 120.2 68.1 116.6 67.2 112.6Z','url(#gemini-ivory-fold-turn)')+
  p('M75.9 108.7C74.5 115.3 78.2 119.7 75.1 127.3C74.1 129.5 72.9 131.0 72.7 133.0C74.2 133.3 76.1 132.5 77.0 131.3C76.7 129.1 79.1 127.2 79.5 124.8C80.3 119.0 76.4 114.9 75.9 108.7ZM84.4 110.8C84.6 116.7 89.0 121.1 86.6 126.2C87.8 125.3 90.1 126.6 91.9 125.9C92.4 122.0 86.2 116.4 84.4 110.8Z','url(#gemini-ivory-fold-turn)')+
  p('M59.8 114.2C60.1 120.3 57.1 124.2 57.8 128.6C59.8 127.7 61.8 124.7 63.1 122.0C64.0 119.5 64.0 116.9 64.6 114.0ZM70.6 114.0C70.4 120.4 71.4 123.2 68.4 130.0C71.0 128.8 73.9 124.8 74.0 121.4C74.2 118.3 73.0 116.4 72.6 113.4ZM80.5 113.4C81.9 117.8 84.2 122.8 80.5 128.3C83.7 127.1 85.1 123.9 84.1 120.4C83.5 117.9 82.1 115.4 80.5 113.4Z','url(#gemini-ivory-fold-light)');
 const reverse='M46.8 123.6C49.1 125.5 51.5 125.5 53.0 127.3C54.3 129.0 57.3 128.0 59.0 128.7C60.8 129.4 60.9 130.8 62.9 131.0C65.2 131.4 65.9 130.6 67.8 130.5C70.2 130.1 71.9 132.0 74.3 131.6C76.6 131.1 76.9 128.2 78.8 128.1C80.3 127.7 81.1 128.8 83.1 128.4C85.1 128.0 85.2 126.3 86.5 125.3C88.5 123.9 90.0 125.7 92.5 124.8L94.6 128.4L75.2 135.3L51.4 132.8L45.6 125.8Z';
 const overlap='M48.5 117.5C53.0 119.1 58.7 124.8 63.5 123.8C66.1 123.2 68.2 120.5 70.5 120.7C74.6 121.1 79.0 123.0 83.2 120.2C86.9 117.9 89.9 115.3 90.7 113.3L86.5 111.7L72.0 117.2L57.0 118.2Z';
 return defs+g('gathered-ivory-underskirt',p(shell,'url(#gemini-ivory-lawn)','#a896b2',.2)+clip('gemini-ivory-skirt-surface',shell,
  folds+p(overlap,'#88769a','none',0,'opacity=".25"')+
  p('M69.6 120.0C73.2 119.6 76.3 121.5 80.4 120.4C83.7 119.4 86.3 117.4 88.4 115.8C88.0 118.6 86.4 120.6 83.5 122.3C80.2 124.2 79.1 126.3 78.3 128.4C76.1 127.2 76.6 125.2 77.4 123.9C74.3 124.0 72.5 122.6 69.6 120.0Z','url(#gemini-ivory-raised-fold)')+
  p(reverse,'url(#gemini-ivory-hem-reverse)')+
  p('M77.4 127.1C79.3 126.4 80.5 127.4 82.0 126.8C84.3 126.0 84.0 124.6 86.0 123.9C85.9 125.2 85.5 126.1 86.0 126.7C85.4 127.9 84.2 128.7 82.9 128.6C81.2 128.7 79.8 127.6 78.3 128.8C77.8 128.6 77.4 127.8 77.4 127.1Z','url(#gemini-ivory-folded-lip)')+
  l('M54.4 128.3C55.5 128.7 56.1 128.5 57.4 128.5M61.7 130.6C63.2 131.3 64.7 131.2 66.2 130.7M72.1 131.1Q73.8 131.9 75.0 131.2M82.1 125.1C83.6 124.4 84.5 123.3 85.0 122.3M81.0 128.2Q82.8 128.8 84.0 128.0','#fffbfa',.19,'opacity=".79"')+geminiR08LawnHem()));
}

function outerDrapes(hipSlopes){
 const left=geminiR14Panel('left',hipSlopes[0]),right=geminiR14Panel('right',hipSlopes[1]);
 return g('left-hanging-tailored-panel',left.paint+
  p('M18.4 167.5C19.5 168.0 19.6 169.2 18.7 170.3C17.6 170.3 17.2 168.7 18.4 167.5Z','none',C.gold,.35)+
  l('M18.6 170.2C18.5 171.4 18.8 171.9 19.2 172.6',C.gold,.39)+facetedPrism('left-panel-drop',19.4,176.0,3.55))+
  g('right-hanging-lined-panel',right.paint+
  p('M118.0 170.2C119.2 170.8 119.2 172.1 118.7 173.0C117.7 173.1 117.2 171.2 118.0 170.2Z','none',C.gold,.35)+
  l('M118.7 173.0C119.0 174.1 119.4 174.8 119.7 175.7',C.gold,.39)+facetedPrism('right-panel-drop',119.9,179.6,4.0));
}

export function geminiBottom({includeGarter=true,wideWaist=false,hipSlopes=[.025,-.14]}={}){
 const outer='M58.8 95.7C65.3 98.5 74.3 98.9 82 95.7C85.2 101.2 85.9 109.2 88.9 114.7C86.1 118.5 81.6 122.4 76.6 122.0C73.8 121.9 71.9 120.0 69.5 120.6C66.8 121.5 64.9 124.7 62.3 124.7C57.4 124.3 51.6 122.0 48.0 119.3C50.4 110.9 53.9 102.6 58.8 95.7Z';
 let s=`<defs>
  <radialGradient id="gemini-r3-skirt-convex" cx=".45" cy=".33" r=".79"><stop stop-color="#6f678e"/><stop offset=".47" stop-color="#504866"/><stop offset=".76" stop-color="#393651"/><stop offset="1" stop-color="#2b2944"/></radialGradient>
  <linearGradient id="gemini-navy-skirt-turn" x1=".11" y1=".33" x2=".89" y2=".71"><stop stop-color="#38324f" stop-opacity="0"/><stop offset=".55" stop-color="#766b99" stop-opacity=".56"/><stop offset="1" stop-color="#3a3254" stop-opacity=".25"/></linearGradient>
 </defs>`;
 if(includeGarter)s+=g('thigh-garter-and-drop',
  p('M57.6 130.0C61.2 132.1 66.8 132.4 70.8 131.4L70.2 134.7C66.8 135.8 61.6 135.0 58.2 133.2Z',C.navy,C.ink,.24)+
  l('M58.2 131.0C61.5 132.9 66.7 133.4 70.4 132.3',C.gold,.22)+prism(60.8,133.1,2.15,'thigh-garter-prism')+
  l('M60.5 135.2C60.2 137.3 61.1 139.6 60.8 141.6',C.gold,.27)+p('M60.8 141.2L62 143.2L60.7 145.5L59.7 143.3Z','#c7b6dd',C.gold,.24));
 s+=g('own-standard-right-hip-facing',p('M79.7 97.1L84.3 95.1C86.7 99.6 88.4 106.1 89 113.2L84.8 118.9L79.8 109.7Z',C.navy,C.ink,.3));
 s+=ivoryUnderskirt();
 s+=g('asymmetric-navy-short-skirt',p(outer,'url(#gemini-r3-skirt-convex)',C.ink,.27)+clip('gemini-remake-short-skirt',outer,
 '<g opacity=".58">'+geminiNativePatch('cloth-black-fold-pair','r3-skirt-left',{x:54,y:101,angle:8,tone:'navy'})+
 geminiNativePatch('cloth-black-fold-pair','r3-skirt-right',{x:85.5,y:99,angle:-6,mirror:true,tone:'navy'})+geminiHipCompression()+'</g>'+
 p('M66.6 100.2C67.0 107.1 60.7 117.2 62.1 123.9C63.8 120.3 67.5 119.3 68.5 115.7C69.7 111.2 67.6 105.0 66.6 100.2ZM76.4 100.6C76.1 107.1 77.7 115.1 74.3 122.1C78.3 120.3 80.4 116.4 80.1 111.6C80.0 107.0 77.9 103.9 76.4 100.6Z','url(#gemini-navy-skirt-turn)')+
 l('M49.1 118.4C53.0 121.1 58.3 123.1 62.2 123.5C64.5 123.7 66.9 120.3 69.4 119.6C72.1 118.9 74.4 120.7 76.7 120.8C81.2 121.3 85.4 117.8 88.1 114.8','#a98775',.43)+
 l('M50.4 119.2C54.0 121.5 58.4 123.0 62.0 123.4C64.8 123.5 67.2 120.2 69.4 119.6C72.3 118.9 74.4 120.7 76.7 120.8C80.1 121.2 82.9 119.2 85.3 117.3',C.goldLight,.15,'opacity=".78"')));
 const waist=wideWaist?{
  shell:'M54.6 94.7C62.1 97.9 77.7 98.7 86.7 94.4C87.3 95.7 87.9 97.3 88.4 99.0C79.3 102.9 63.2 102.6 53.3 99.0C53.8 97.5 54.2 95.8 54.6 94.7Z',
  seam:'M54.8 95.9C63.1 99.1 76.1 99.7 86.6 95.9',
  underside:'M53.6 98.4C64.0 101.2 78.0 101.8 88.1 98.3L88.4 99C79.7 102.8 63.5 102.6 53.3 99Z',
 }:{
  shell:'M58.9 95.45C65.4 97.9 74.7 98.2 82 95.3C82.7 96.65 83.0 98.05 83.15 99.45C75.2 102.8 65.5 101.9 56.75 99.85C57.55 98.4 58.25 96.8 58.9 95.45Z',
  seam:'M59.0 96.7C65.7 99.15 74.3 99.35 81.8 96.6',
  underside:'M57.2 99.1C66.1 100.9 75.0 101.8 83.0 98.6L83.15 99.45C75.2 102.8 65.5 101.9 56.75 99.85Z',
 };
 // R06: the facing rolls over the pelvis, then releases into two unequal
 // pressure folds. The recessed upper edge belongs to the skirt itself, so it
 // remains a complete contact surface when a native bodice replaces our top.
 const waistPaint=`<defs>
  <linearGradient id="gemini-waist-roll" x1=".16" y1="0" x2=".58" y2="1"><stop stop-color="#464463"/><stop offset=".32" stop-color="#666187"/><stop offset=".59" stop-color="#463f62"/><stop offset="1" stop-color="#282740"/></linearGradient>
  <linearGradient id="gemini-waist-contact" gradientUnits="userSpaceOnUse" x1="0" y1="96.5" x2="0" y2="100.5"><stop stop-color="#201e35" stop-opacity=".92"/><stop offset=".48" stop-color="#29243e" stop-opacity=".72"/><stop offset="1" stop-color="#423653" stop-opacity="0"/></linearGradient>
  <linearGradient id="gemini-waist-pressure" x1=".44" y1="0" x2=".59" y2="1"><stop stop-color="#242239" stop-opacity=".8"/><stop offset=".58" stop-color="#39304c" stop-opacity=".52"/><stop offset="1" stop-color="#534663" stop-opacity="0"/></linearGradient>
  <linearGradient id="gemini-waist-crest" x1=".18" y1=".14" x2=".71" y2="1"><stop stop-color="#a193b5" stop-opacity=".62"/><stop offset=".61" stop-color="#8e7ca5" stop-opacity=".28"/><stop offset="1" stop-color="#76638e" stop-opacity="0"/></linearGradient>
 </defs>`;
 const contact=wideWaist?
  'M54.6 94.7C62.1 97.9 77.7 98.7 86.7 94.4L87.15 95.65C79.0 99.7 74.0 100.5 68.0 99.7C62.3 99.0 58.3 97.7 54.2 96.4Z':
  'M58.9 95.45C65.4 97.9 74.7 98.2 82 95.3L82.65 96.8C76.3 99.5 71.7 100.3 67.0 99.5C63.4 99.0 60.7 97.9 58.2 97.1Z';
 s+=waistPaint+g('hip-load-below-facing',clip('gemini-waist-pressure-surface',outer,
  p('M58.3 99.0C59.6 101.0 61.8 102.3 64.6 102.8C62.7 103.1 60.5 103.0 59.2 104.1C57.6 105.5 56.5 108.0 55.0 109.4C55.7 105.8 57.5 102.3 58.3 99.0Z','url(#gemini-waist-pressure)')+
  p('M59.5 102.0C61.3 102.9 62.7 103.1 64.4 103.1C62.7 103.9 61.6 104.4 60.4 105.6C59.3 106.8 58.7 107.4 57.9 107.9C58.2 105.8 59.3 104.0 59.5 102.0Z','url(#gemini-waist-crest)')+
  p('M82.3 98.9C80.9 101.0 79.7 102.0 77.8 103.5C79.6 103.4 80.4 103.6 81.0 104.6C81.9 106.1 82.3 107.6 83.1 108.4C83.0 104.7 81.8 102.2 82.3 98.9Z','url(#gemini-waist-pressure)')+
  p('M78.2 103.5C79.5 103.5 80.0 104.1 80.4 105.3C79.1 104.7 78.0 105.2 76.5 106.0C77.1 104.9 77.6 104.1 78.2 103.5Z','url(#gemini-waist-crest)')));
 s+=g('waist-facing-and-chains',p(waist.shell,'url(#gemini-waist-roll)',C.ink,.24)+
  clip('gemini-waist-contact-surface',waist.shell,p(contact,'url(#gemini-waist-contact)'))+
 p(waist.underside,'#292741','none',0,'opacity=".66"')+l(waist.seam,'#a58982',.32)+l(waist.seam,'#d3b88b',.13)+
 chain('upper-hip-chain','M57.5 100.7C64.2 106.3 72.8 108.6 82.3 103.1')+chain('lower-hip-chain','M56 102.7C63.9 110.2 74 111.8 83.2 105.7')+
 prism(58.1,103.5,2.9,'hip-left-star')+prism(82.5,107,3.8,'hip-right-star')+prism(70.1,100.9,2,'waist-centre-star'));
 return s+outerDrapes(hipSlopes);
}
export function geminiHeadwear(){
 const ears=geminiSoftPointEars();
 const clasp=g('hair-prism-clasp',p('M85.8 25.5C87.4 26.1 88.9 27.3 88.4 29.8C87.9 30.8 87.0 31.4 86.0 31.4C86.5 29.9 86.6 27.2 85.8 25.5Z','#464474','none',0,'opacity=".66"'));
 const accents=facetedPrism('large-hair-prism',87.4,27,5.45)+g('hair-prism-dangle',l('M87.6 32.5C88.0 34.0 88.4 35.3 88.0 36.45',C.gold,.21)+p('M88 36.4L89.5 38.9L88.1 42.1L86.6 39.2Z','none',C.gold,.32)+l('M88.1 38.7V40.5',C.goldLight,.16));
 return g('registered-cat-ears-and-star',ears+clasp+accents);
}
export function geminiTail(){
 return geminiRound7Tail();
}

export function geminiEffects(){
 return facetedPrism('left-floating-prism',30.8,58.5,5.25)+
  facetedPrism('right-floating-prism',111.5,43.9,6.35)+prism(24.7,160.1,1.7,'lower-floating-prism');
}

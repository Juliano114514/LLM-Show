import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {path as p,line as l,group as g,clip} from '../../fashion-brushwork.mjs';
import {namespace,strip} from '../../fashion-character.mjs';
import {loadGrokNativeMaterials,grokNativeMaterial as material} from './grok-native-materials.mjs';
import {loadGrokGarmentMothers,grokMotherSleevePressure,grokFootMother} from './grok-garment-mothers.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const C={ink:'#29232f',black:'#27202c',shade:'#17131f',plum:'#604355',wine:'#76223e',gold:'#bf9d67',goldLight:'#f2d8a7',white:'#fff7ec'};
const tag=(n,s,tf='')=>g('grok-wardrobe-'+n,s,tf);
let vocabulary;
function clothPalette(raw,kind){
 return raw.replace(/#[a-f\d]{6}/gi,hex=>{
  const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  const t=Math.max(0,Math.min(1,(rgb[0]*.85+rgb[1]*.15)/235));
  const stops=kind==='wine'?[[31,13,27],[100,24,49],[185,71,99]]:[[15,14,24],[43,30,46],[104,72,94]];
  const at=t*2,i=Math.min(1,Math.floor(at)),f=at-i;
  return '#'+stops[i].map((v,k)=>Math.round(v+(stops[i+1][k]-v)*f).toString(16).padStart(2,'0')).join('');
 });
}
export async function grokTextileVocabulary(){
 await loadGrokNativeMaterials();
 await loadGrokGarmentMothers();
 if(vocabulary)return vocabulary;
 const folder=path.join(root,'ai-workspace/workspace/research/official-female-catalog/extracted');
 const read=async id=>strip(await fs.readFile(path.join(folder,id+'.swf/frames/1.svg'),'utf8'));
 const dress=await read('1017384-430'),sleeve=await read('1017384-448');
 vocabulary={blackDress:clothPalette(dress,'black'),wineDress:clothPalette(dress,'wine'),blackSleeve:clothPalette(sleeve,'black')};
 return vocabulary;
}
export function textilePatch(name,vocabularyKey,d,{dx=0,dy=0,angle=0,cx=0,cy=0}={}){
 if(!vocabulary)throw new Error('Load Grok textile vocabulary first');
 const raw=namespace(vocabulary[vocabularyKey],'grok-textile-'+name);
 return tag('native-textile-fragment-'+name,clip('grok-textile-'+name+'-region',d,tag(name+'-placement',raw,`translate(${dx} ${dy}) rotate(${angle} ${cx} ${cy})`)));
}
const point=e=>e.point||e;
// Keep the source outline as a sewing pattern, without recolouring the long
// anatomical shin/arm glints into velvet. Cloth pressure is painted locally.
const clothPaint=raw=>raw.replace(/\bfill="(?:#[a-f\d]{6}|url\([^"]+\))"/gi,'fill="#29202e"').replace(/\bstroke="#[a-f\d]{6}"/gi,'stroke="#29232f"');
function cuff(name,a){
 const family=a.familyId,side=name.includes('left')?'left':'right';
 const edge=a.cuffEdge||{
  'pose-0':{left:'M47.5 101.2C50.3 101.9 53.1 101 56.1 102.8L55.3 105.3H48.7Z',right:'M94.8 82.7C97.2 82.2 99.7 82.7 102 82L101.2 78.6L95.4 78.8Z'},
  'pose-1':{left:'M39.9 78.1L36.6 73.9L32 79.9L35.9 83.5Z',right:'M100.6 104.6C102.1 104.9 103.3 105.2 104.6 106L104.5 114.8C103.1 114.8 101.6 114.1 100.2 113.4Z'},
  'pose-3':{left:'M46.1 101.1C48.4 101.4 51.7 101.4 54.2 101.1L53.4 105.6H46.1Z',right:'M88.5 76.7C90.6 76.1 93.5 76.2 96 75.8L95.1 72.5L88.5 72.6Z'},
 }[family]?.[side];
 if(!edge)throw new Error('Unsupported Grok cuff '+family+'/'+side);
 const c=point(a.handAttachment),runs=a.handAttachment.boundaryRuns||[],best=runs[0];
 const elbow=point(a.elbow),dx=elbow[0]-c[0],dy=elbow[1]-c[1],angle=Math.atan2(dy,dx)*180/Math.PI;
 const bell=tag(name+'-own-flared-velvet-cuff',
  p('M0-6.1C3-5.3 7.1-3.9 12-3.2L12 3.1C7.6 3.8 3.1 5.5 0 6.1C-1.3 2.4-1.2-3.1 0-6.1Z','#2c2030',C.ink,.32)+
  p('M1.4-4.8C4.8-3 7.5-2.3 10.5-2.3C7.9-.8 4.7-1.8 1.4-4.8Z','#654557')+
  p('M.3 4.4C3.1 3.3 6.4 2.9 8.6 2.8C6 4.3 3.3 5.3.3 5.4Z','#17131f')+
  p('M3.5-2.9C5.1-2 7.2-1.6 8.1-2.1L6.2-2.2L4.4-3.2Z','#937080')+
  l('M.1-5.5C1.1-1.6 1.2 1.1.2 5.4',C.gold,.27)+
  p('M.5-4.4C-.5-3.3.5-2.4 1.3-2.5C.1-1.1.9-.2 1.6-.2C.3 1.2 1 2.5 1.5 2.5L.5 4.5L-1.2 4.8L-1.7 2.5L-1.2.2L-1.9-1.6L-1.2-4.3Z',C.white,'#9f8994',.15),`translate(${c[0]} ${c[1]}) rotate(${angle})`);
 let trim='';
 if(best){
  const min=best.range[0],max=best.range[1],axis=best.axis,coord=best.sampleCoordinate;
  // The entire measured contact edge is covered. Ruffles stay proximal to the
  // true cut, so an unselected native forearm parcel can remain untouched.
  const distal=point(a.palmDirectionPoint),w=point(a.anatomicalWrist),dx=distal[0]-w[0],dy=distal[1]-w[1];
  const sign=axis==='y'?(dy>0?-1:1):(dx>0?-1:1);
  for(let i=0;i<4;i++){
   const at=min+(max-min)*(i+.5)/4;
   if(axis==='y')trim+=p(`M${at-.85} ${coord+sign*.1}C${at-1.5} ${coord+sign*1.2} ${at-.7} ${coord+sign*2.6} ${at+.1} ${coord+sign*2}C${at+.9} ${coord+sign*2.7} ${at+1.6} ${coord+sign*1.1} ${at+.9} ${coord+sign*.1}Z`,C.white,'#a18b94',.16);
   else trim+=p(`M${coord+sign*.1} ${at-.85}C${coord+sign*1.3} ${at-1.5} ${coord+sign*2.6} ${at-.4} ${coord+sign*1.9} ${at+.1}C${coord+sign*2.5} ${at+.9} ${coord+sign*1} ${at+1.5} ${coord+sign*.1} ${at+.85}Z`,C.white,'#a18b94',.16);
  }
 }
 return bell+tag(name+'-gold-lace-cuff',p(edge,'#2b2030',C.gold,.26)+trim+p(`M${c[0]-1.1} ${c[1]-2.5}l.7-.8.8.7-.7.7Z`,C.gold));
}

function raisedNativeSleeve(){
 // The original pose-0 wrist parcel meets the forearm at y78.875. The
 // sleeve follows that raised forearm back through the compression at y87.
 const volume='<defs><linearGradient id="grok60-raised-sleeve-volume" gradientUnits="userSpaceOnUse" x1="81" y1="79" x2="102" y2="91"><stop stop-color="#302332"/><stop offset=".32" stop-color="#463246"/><stop offset=".6" stop-color="#2e2232"/><stop offset=".82" stop-color="#4f3748"/><stop offset="1" stop-color="#221a27"/></linearGradient><linearGradient id="grok60-raised-cuff-return" gradientUnits="userSpaceOnUse" x1="94" y1="77" x2="102" y2="81"><stop stop-color="#231825"/><stop offset=".52" stop-color="#795765"/><stop offset="1" stop-color="#2c202e"/></linearGradient></defs>';
 const sleeve='M79.8 68.8C81.8 68.1 84.4 69.1 86.05 70.5C87.35 75.2 89.2 79.45 91.65 84.2C92.5 85.8 92.9 86.53 93.42 86.7C94.1 84.86 94.56 81.93 94.45 79.02C96.49 78.1 100.38 77.8 102.24 78.63C102.28 82.65 102.1 86.55 101.24 90.9C100.63 94.08 100.02 96.99 98.52 98.56C97.02 99.73 94.5 99.74 92.56 98.15C86.72 93.28 81.88 84.08 79.62 77.13C78.64 74.08 78.67 70.95 79.8 68.8Z';
 return tag('pose-0-right-bent-velvet-sleeve',volume+
  p('M94.45 79.02C94.8 77.81 96.44 77.17 98.33 77.16C100.1 77.11 101.82 77.65 102.24 78.63C101.29 79.83 96.87 81.1 94.45 79.02Z','url(#grok60-raised-cuff-return)','#211824',.23)+
  p(sleeve,'url(#grok60-raised-sleeve-volume)',C.ink,.28)+
  p('M81.72 72.55C84.96 78.96 87.16 84.88 91.17 90.04C92.17 91.37 93.54 92.65 95.4 93.97C90.5 92.03 86.83 87.63 84.58 83.28C82.72 79.76 81.54 76.13 81.72 72.55Z','#5a3f52')+
  p('M86.86 77.76C89.38 82.14 92.04 85.52 93.42 86.7C94.18 87.35 95.03 87.7 96.68 87.55C95.32 89.16 94.55 89.26 93.53 88.97C90.19 87.71 88.11 82.98 86.86 77.76Z','#251927')+
  p('M95.3 80.5C95.11 84.1 95.08 86.65 93.68 89.21C94.78 88.96 95.99 88.02 96.48 86.84C97.13 85.13 97.38 83.03 97.23 80.42Z','#52384c')+
  p('M99.68 80.7C100.29 83.81 99.8 87.17 98.38 89.97C97.87 91.02 97.2 91.83 96.42 92.41C98.02 91.98 99.28 90.94 99.91 89.55C100.98 87.21 101.16 83.63 100.96 80.1Z','#6c4a5d')+
  p('M91.31 89.26C93.16 90.97 95.19 91.62 96.98 91.36C96.11 92.23 94.61 92.37 93.48 91.89C92.62 91.48 91.83 90.53 91.31 89.26ZM90.07 93.16C92.24 95.41 94.8 97.13 97.6 97.27C96.49 98.55 94.46 98.11 93.07 97.08C91.65 95.99 90.5 94.46 90.07 93.16Z','#211824')+
  p('M90.92 85.92C92.15 87.23 93.19 87.82 94.58 87.52C95.41 87.34 95.99 86.91 96.34 86.37C96.08 87.48 95.31 88.05 94.42 88.28C93.02 88.65 91.91 87.52 90.92 85.92Z','#92697a')+
  p('M92.16 88.83C93.16 89.74 94.56 90.09 95.67 89.48C96.45 89.06 97.07 88.57 97.51 87.8C97.05 89.3 96.44 89.94 95.52 90.24C94.2 90.68 92.83 89.86 92.16 88.83Z','#6c4c5d')+
  p('M92.83 88.62C94.58 89.01 95.73 88.5 96.66 87.59C96.25 88.69 95.64 89.2 94.7 89.31C94.07 89.39 93.34 89.17 92.83 88.62Z','#231824')+
  p('M93.61 91.43C95.12 91.96 96.66 91.71 97.98 90.65C97.52 91.75 96.52 92.47 95.58 92.43C94.71 92.39 94.03 91.99 93.61 91.43Z','#795265')+
  p('M97.74 92.72C97.15 94.11 96.07 94.93 94.85 95.08C96.1 94.35 96.73 93.61 97.07 92.89Z','#473141')+
  l('M92.41 89.53C93.64 90.52 94.64 90.66 95.65 90.47M98.94 86.85C98.76 87.75 98.51 88.44 98.1 89.13M94.35 96.89C95.11 97.28 95.79 97.4 96.43 97.33','#896171',.24)+
  p('M94.45 79.02C95.97 79.76 97.16 79.95 98.63 79.85C100.02 79.75 101.24 79.26 102.24 78.63C101.86 79.79 101.02 80.62 99.98 81.09C97.85 81.85 95.83 81.18 94.43 80.07Z','#795765')+
  p('M95.19 79.31C95.3 78.93 95.89 78.93 96.09 79.31C96.41 79.02 96.85 79.16 97.05 79.52C97.45 79.23 97.87 79.4 98.01 79.74C98.38 79.37 98.83 79.37 99.05 79.71C99.34 79.33 99.88 79.14 100.09 79.44C100.31 79.08 100.67 78.93 101 79.15C100.58 79.91 99.63 80.36 98.48 80.41C97.23 80.45 95.87 80.09 95.19 79.31Z','#dfcbd0','#88717b',.15)+
  p('M95.23 79.67C96.12 80.39 97.38 80.73 98.84 80.56C100 80.42 101.02 79.9 101.83 79.02C101.54 79.93 100.54 80.72 99.29 80.98C97.84 81.27 96.43 80.93 95.23 79.67Z','#694653')+
  p('M94.75 79.16C94.96 78.61 95.63 78.32 96.07 78.28C95.95 78.66 95.92 79.08 95.94 79.39C96.24 79.66 96.57 79.85 96.96 79.97C96.01 79.92 95.33 79.6 94.75 79.16ZM100.59 78.12C101.23 78.28 101.71 78.43 101.94 78.73C101.6 79.18 101.14 79.47 100.69 79.63C100.79 79.14 100.75 78.6 100.59 78.12Z','#2d1d2c')+
  p('M94.65 80.23C95.96 81.19 97.71 81.58 99.09 81.23C100.4 80.9 101.22 80.45 101.78 79.8C101.52 81.21 100.64 82.13 99.36 82.42C97.93 82.77 96.1 82.37 94.84 81.52Z','#2c1d2c')+
  p('M94.84 80.63C95.98 81.37 97.39 81.77 98.77 81.53C98.12 82.03 97.25 82.06 96.52 81.92C95.75 81.78 95.17 81.39 94.84 80.63Z','#785161')+
  l('M99.64 81.76C100.11 81.62 100.71 81.24 101.06 80.88','#ad7c76',.21)+
  l('M96.19 79.36C97.12 79.77 98.22 79.9 99.1 79.68','#51323f',.28)+
  l('M94.86 78.81C95.22 78.38 95.65 78.24 96.23 78.22M100.7 77.82C101.13 77.98 101.45 78.14 101.65 78.43','#a98680',.17)+
  l('M94.71 80.26C95.56 80.91 96.6 81.16 97.41 81.28M99.71 81.2C100.44 80.96 101.17 80.56 101.63 80.06','#b39169',.25));
}

export function grokLowCuffR12(a){
 const c=point(a.handAttachment),w=point(a.anatomicalWrist),e=point(a.elbow),angle=Math.atan2(w[1]-e[1],w[0]-e[0])*180/Math.PI;
 const tf=`translate(${c.join(' ')}) rotate(${angle})`;
 const bell=tag('r12-native-body5-axis-cuff-cavity',
  p('M-11-3.1C-7.2-3.4-3.3-4.8-.4-5.55C1.5-3.8 1.8 3.9-.4 5.55C-3.4 4.7-7.1 3.6-11 3.1Z','#2c2030',C.ink,.28)+
  p('M-10-2.3C-6.6-2.6-3.4-3.7-.5-4.5C-1.3-2.9-4.1-1.8-6.3-1.6Z','#624557')+
  p('M-9.1 2.7C-5.8 3.2-2.9 4.5-.5 4.65C-3.4 4.6-7.2 3.5-9.1 2.7Z','#17131f')+
  p('M-9.5-.9C-6.7-.8-4.6-.1-3.3 1.15C-4.9.65-6.3.8-7.35.3Z','#493247')+
  p('M-7.7 1.65C-5.5 1.7-3.6 2.55-2.1 3.6C-4.2 3.1-6 2.7-7.7 1.65Z','#201824')+
  p('M-.6-4.9C1.4-4.6 1.85 3.85-.6 4.9C-2.05 3.2-2.05-3.2-.6-4.9Z','#17131f')+
  l('M-.9-5C.75-4.3 1.15 3.95-.9 5',C.gold,.27)+
  l('M-4.4-3.2C-2.7-3.8-1.5-4.2-.65-4.3','#8d687a',.18),tf);
 const trim=tag('r12-native-body5-curved-cuff-lace',
  p('M-.55-4.45C.5-4.65 1.25-3.8.6-3.1C1.65-3.05 1.85-2 .95-1.5C2.05-1.25 1.95-.15 1.05.15C2.05.6 1.6 1.65.65 1.7C1.55 2.35 1.1 3.45.15 3.25C.8 4.1-.1 4.95-.85 4.4C.2 2.5.3-2.55-.55-4.45Z',C.white,'#a18b94',.15)+
  l('M.45-2.9C.8-2.3.8-1.9.5-1.6M.75.35C1 1 .8 1.4.35 1.6','#c9abb5',.14)+
  p('M-2.3-3.75L-1.7-4.45L-1-3.75L-1.7-3.1Z',C.gold),tf+' translate(-2.4 0)');
 return {bell,trim};
}

export function grokCompatibleSleeves(upper,arms,onlySides=['screenLeft','screenRight'],rightCuff){
 let s='';
 for(const [side,key] of [['screenLeft','left'],['screenRight','right']]){
  if(!onlySides.includes(side))continue;
  const a=upper[side],family=a.familyId;
  const threshold=key==='left'?68:69;
  const isRaised=side==='screenRight'&&family==='pose-0'&&!rightCuff;
  if(isRaised){
   s+=raisedNativeSleeve();
  }else{
   const raw=namespace(clothPaint(arms[side]),'grok-compat-'+family+'-'+side+'-velvet-pattern');
   s+=tag(family+'-'+side+'-sleeve',clip('grok-compat-'+family+'-'+side+'-shoulder-cut',`M0 ${threshold}H140V226H0Z`,raw));
   const patch=grokMotherSleevePressure(side,a);
   s+=clip('grok-compat-'+family+'-'+side+'-pressure-mask',`M0 ${threshold}H140V226H0Z`,
    `<defs><mask id="grok-compat-${family}-${side}-pattern-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><g>${namespace(arms[side].replace(/#[a-f\d]{6}/gi,'#ffffff'),'grok-pressure-mask-'+side)}</g></mask></defs><g mask="url(#grok-compat-${family}-${side}-pattern-mask)">${patch}</g>`);
  }
  const shoulder=point(a.shoulder),x=shoulder[0],y=Math.max(threshold+.8,shoulder[1]+10);
  const paintId=`grok-${family}-${key}-shoulder-velvet`;
  const paint=`<defs><linearGradient id="${paintId}" x1=".1" y1="0" x2=".8" y2="1"><stop stop-color="#2a202c"/><stop offset=".32" stop-color="#624557"/><stop offset=".65" stop-color="#3f2d41"/><stop offset="1" stop-color="#201925"/></linearGradient></defs>`;
  s+=tag(family+'-'+side+'-rolled-shoulder-cap',paint+
    p('M-5.1-.5C-2.2-1.8 2.1-.8 4.4 1.3C5.3 4 4.5 7 2.5 8.6C.7 7.6-.4 6.8-2.3 6.5C-3.4 6.3-4.6 6.4-5.5 5.8C-6.1 3.9-6.2 1.5-5.1-.5Z','url(#'+paintId+')',C.ink,.29)+
    p('M-5.2 1.4C-2.5 3.2 1.1 3.1 4.3 2.1C3.5 4 1.7 4.6-.3 4.6C-2.2 4.5-3.9 3.6-5.2 2.5Z','#251925')+
    p('M-4.7 3.2C-3.9 4.7-2.7 5.5-1.1 6.2C-3 5.8-4.4 5.2-4.7 3.2ZM.6 4.8C1.7 4.7 2.8 4.1 3.5 3.8C3.2 5.2 2.9 6.3 2.4 6.7C1.8 5.8 1.3 5.2.6 4.8Z','#795766')+
    p('M-5.6.25C-3.6 1.56-1.2 1.13.8 1.52C2.2 1.79 3.6 1.33 4.82 1.1L4.66 2.35C2.88 3 1.66 3.27.1 2.81C-2.14 2.47-3.91 2.77-5.48 1.6Z','#9d818d','#513949',.18)+
    p('M-5.6.39C-6.12-.54-5.72-1.42-5.11-1.6C-4.73-1.73-4.41-1.47-4.12-1.07C-3.9-1.87-3.26-2.06-2.77-1.68C-2.43-1.42-2.39-1.07-2.33-.82C-1.87-1.73-1.32-1.6-.99-1.17C-.76-.85-.8-.52-.6-.44C.04-1.27.71-1.02.96-.43L1.11.04C1.55-.62 2.32-.62 2.66.05L2.81.37C3.24-.04 3.88-.15 4.22.34L4.43.73C4.77.58 5.05.83 4.82 1.1C3.19 2.02 1.69 2.13.26 1.84C-1.55 1.44-3.78 1.81-5.6.39Z','#f6e9df','#af909b',.19)+
    p('M-4.18-1.02C-4.15-.38-4.23.16-4.47.66L-3.91.88C-3.65.29-3.64-.32-3.78-.7ZM-2.38-.79C-2.34-.24-2.5.36-2.72.85L-2.21.96C-2.02.52-1.97.02-2.03-.4ZM-.64-.39C-.61.19-.84.66-1.04 1.13L-.55 1.14C-.23.73-.18.18-.31-.13ZM1.13.1C1.21.53 1.09.86.86 1.31L1.37 1.35C1.56 1.01 1.69.62 1.54.33Z','#c3a5ae')+
    l('M-5.43-.89Q-5.23-1.42-4.75-1.12M-3.83-1.35Q-3.47-1.81-3.09-1.5M-2.04-.98Q-1.69-1.46-1.24-1.16','#fff6eb',.18)+
    l('M-2.7 6.42C-.7 6.67.8 7.37 2.52 8.19','#a88465',.23),
    `translate(${x} ${y}) scale(${key==='left'?1:-1} 1)`);
  if(!isRaised)s+=side==='screenRight'&&rightCuff?rightCuff():cuff(family+'-'+key,a);
 }
 return s;
}

function standardPinchCuff(){
 const paint='<defs><linearGradient id="grok-standard-pinch-cuff-velvet" x1="0" y1="0" x2=".55" y2="1"><stop stop-color="#301f31"/><stop offset=".45" stop-color="#4b3448"/><stop offset="1" stop-color="#211924"/></linearGradient></defs>';
 return tag('standard-pinch-cuff-rolled-facing',paint+
  p('M94.63 100.96C98.23 102.44 101.65 104.33 104.33 105.57C105.76 107.66 106.39 110.44 105.73 112.94C105.27 114.66 104.17 116.08 102.75 116.66C99.94 113.44 97.14 110.2 93.87 107.47C94.57 105.53 94.86 103.28 94.63 100.96Z','url(#grok-standard-pinch-cuff-velvet)',C.ink,.27)+
  p('M95.46 103.87C97.51 105.18 100.88 107.24 102.63 110.03C101.13 108.99 99.88 108.91 98.29 108.16C96.77 107.41 95.88 105.75 95.46 103.87Z','#654655')+
  p('M95.54 105.8C97.62 107.15 99.15 109.14 101.32 109.9C99.21 109.8 97.07 108.42 95.54 105.8ZM96.69 109.24C98.96 110.45 100.42 112.17 102.41 112.68C100.43 112.73 98.62 111.38 96.69 109.24Z','#221a29')+
  l('M97.41 106.58C98.78 107.62 99.72 108.33 100.7 108.77','#8f6476',.19)+
  p('M103.52 105.82C105.02 106.96 105.96 109.21 105.86 111.13C105.8 113.15 104.81 115.19 103.1 115.98L102.37 115.06C103.63 113.89 104.39 112.05 104.44 110.29C104.47 108.64 103.92 107.33 102.73 106.44Z','#211824')+
  l('M103.18 106.14C104.55 107.48 105.15 109.47 104.89 111.46M104.7 112.65C104.43 113.75 103.93 114.61 103.33 115.22','#b8936f',.28)+
  tag('standard-turned-wrist-lace',
   p('M104.28 106.69C104.76 106.31 105.39 106.58 105.47 107.42C106.21 107.3 106.5 108.14 105.98 108.72C106.82 108.82 106.9 109.79 106.29 110.26C106.89 110.58 106.62 111.51 106.14 111.84C106.57 112.26 106.18 113.03 105.63 113.25C105.87 113.93 105.28 114.74 104.56 114.71C104.69 115.25 104.18 115.74 103.72 115.58C104.61 114.06 104.92 112.52 104.93 111.1C104.92 109.48 104.68 108.09 104.28 106.69Z','#f2e5df','#a28a94',.17)+
   p('M104.97 107.53C105.31 108.02 105.56 108.16 105.93 108.14L105.91 108.67C105.55 108.71 105.34 108.56 105.02 108.22ZM105.18 110.19C105.57 110.47 105.84 110.52 106.22 110.33L106.16 110.79C105.78 111.01 105.53 110.93 105.16 110.76ZM104.86 112.69C105.16 112.89 105.46 112.99 105.71 112.8L105.62 113.24C105.35 113.4 105.02 113.27 104.75 113.14Z','#bfa1ad'),
   'translate(-1.35 -.08)'));
}

export function grokStandardSleeves(layout){
 return ['screenLeft','screenRight'].map(side=>tag('standard-whole-'+side+'-sleeve',
  grokCompatibleSleeves(layout.upper,layout.arms,[side],standardPinchCuff),layout.transforms[side])).join('');
}

export function grokBoundBoots(offsets,placements={}){
 const defs=`<defs><linearGradient id="grok-bound-boot-tone" x1="0" x2="1" y2=".25"><stop stop-color="#171520"/><stop offset=".25" stop-color="#342536"/><stop offset=".6" stop-color="#5f4357"/><stop offset="1" stop-color="#211b2b"/></linearGradient></defs>`;
 const crest=(x,y)=>tag('boot-orb',p('M-1.8 0C-1.8-2.4 1.8-2.4 1.8 0C1.8 2.4-1.8 2.4-1.8 0Z','#211b2a',C.gold,.4)+l('M-2.7 1.8L2.7-1.9',C.gold,.5)+l('M-1-1.1Q.2-1.8 1.1-.9',C.goldLight,.14),`translate(${x} ${y})`);
 const left=tag('default-left-black-gold-ankle-boot',
  p('M25.4 197.1C27.9 198 30.7 198 33.1 197.2L33 206.5C32.9 210 35.7 212.5 36.6 215.4C37.7 218.6 35.9 220.7 32.3 220.8C28.7 220.6 25 219.8 23.6 217.6C22.3 215.7 23.7 211.9 24.3 208.8Z','url(#grok-bound-boot-tone)',C.ink,.4)+
  p('M25.3 207.3C27.7 208.1 30.7 208.1 32.8 207.4L33.4 210.1C30.7 211 27.1 210.9 24.9 210Z','#191723',C.gold,.2)+
  p('M26.1 199.2C28.1 200 30.2 199.8 32.2 199L31.8 204.1C30.3 205 27.3 204.8 25.6 204.2Z','#624657')+
  p('M25.8 215.6C28.8 214.1 32.2 214.8 34.4 216.5C31.4 215.9 28.8 216.8 26.1 217.4Z','#8c6573')+
  p('M24.9 202.7C27.6 204 30.3 203.4 32.8 202.3L32.5 203.5C30 205 27.1 205.6 25 204.5Z','#211a2b')+
  p('M25.7 204.4C27.1 205.7 30 205.4 31 205L30.1 205.9L27.4 206.3Z','#745365')+
  p('M24.1 211.1C25 212.7 25.1 213.8 24.8 215.1L23.7 214.1Z','#171520')+
  p('M27.1 213.7C28.5 213.4 30 213.9 30.5 214.4L28.9 214.2Z','#bd8d97')+
  l('M24.3 217.6C27.1 220 32.9 220.7 35.8 218.9',C.gold,.24)+l('M25.8 198.5C28 199.4 30.2 199.5 32.9 198.4',C.gold,.24)+crest(29.4,208.1));
 const right=tag('default-right-black-gold-ankle-boot',
  p('M75.2 197.1C77.2 198.9 80.1 199.3 81.9 198.1L82.6 204.7C83.2 207.9 85.5 210.4 88 211.8C90.4 213.3 93.3 215 93.9 217C94.4 219.3 92.1 221.1 88.8 220.6C84.7 220 82 217.9 79.1 217.1L75.6 216.8L74.7 219.2L72.5 218.8L72.5 211.9C72.5 207.2 74.2 203.2 75.2 197.1Z','url(#grok-bound-boot-tone)',C.ink,.42)+
  p('M75.9 199.8C77.1 201.4 79.7 201.4 81.3 200.3L81.7 205.3C80.3 206.4 77.2 206.3 75.1 205.5Z','#654558')+
  p('M74.6 207.1C78.4 209.1 82.4 211.4 83.3 214L81.6 215.2C79.3 213 76.4 211.7 73.8 210.6Z','#171520',C.gold,.22)+
  p('M86.1 214.7C88.5 215 90.8 216.2 91.8 217.6C89.7 217 87.9 217 86.5 216.7Z','#947281')+
  p('M75 202.6C77.2 204.2 79.9 203.5 82 202.6L81.7 204C79.6 205.1 76.3 205.4 74.6 204.3Z','#211a2a')+
  p('M76.3 204.1C78 205.3 79.7 205.1 80.8 204.8L80 205.7L77.1 205.7Z','#806071')+
  p('M76.1 212.3C78.3 212.2 79.7 213.3 80.7 214.1C78.8 213.5 77 213.9 75.7 213.7Z','#5d3e52')+
  p('M87.3 214.7L88.7 215.1L88 215.6L86.8 215.4Z','#c699a1')+
  l('M73.5 216C78.4 216.5 84 219.5 88.8 219.9C90.5 219.9 92.2 219 93 218',C.gold,.25)+l('M75.7 198.9C77.6 200.1 79.5 200.4 81.6 199.4',C.gold,.25)+crest(79.3,210.8));
 const move=(side,svg)=>{
  const [dx,dy,angle]=offsets[side]||[0,0,0];
  const registered=tag('official-shoe-binding-'+side,svg,`translate(${dx} ${dy}) rotate(${angle} 0 0)`);
  return placements[side]?tag('standard-shoe-placement-'+side,registered,placements[side]):registered;
 };
 // These are closed ankle boots. Keep the complete own leather underlay,
 // rather than only the shaft: the mother shoe has genuine open-toe holes
 // which otherwise expose the native body through the purported boot.
 const completeLeft=left+grokFootMother('left')+crest(29.4,208.1);
 const completeRight=right+grokFootMother('right')+crest(79.3,210.8);
 return defs+move('right',completeRight)+move('left',completeLeft);
}
export function grokStockings(legs,lower){
 const tone='grok-nylon-local-cloth-glow';
 const defs='<defs><radialGradient id="'+tone+'" cx=".42" cy=".43" r=".62"><stop stop-color="#765b70" stop-opacity=".42"/><stop offset=".55" stop-color="#5a435a" stop-opacity=".28"/><stop offset="1" stop-color="#423344" stop-opacity="0"/></radialGradient></defs>';
 const silhouette=legs.map((raw,i)=>namespace(raw.replace(/#[a-f\d]{6}/gi,'#ffffff'),'grok-stocking-cloth-mask-'+i)).join('');
 const mask='<defs><mask id="grok-stocking-cloth-mask" maskUnits="userSpaceOnUse" x="0" y="132" width="140" height="76">'+silhouette+'</mask></defs>';
 // Source skin colour planes tile edge-to-edge. Flattening the palette can
 // expose antialias-only transparent seams, especially through native 0.05
 // matrices. Join the cloth paint by 0.18 stage px; do not dilate the boots,
 // embroidery, bare source contours or any of the 120 native interface files.
 const nylon=raw=>raw.replace(/\bfill="(?:#[a-f\d]{6}|url\([^"]+\))"/gi,'fill="#423344"').replace(/\bstroke="(?:#[a-f\d]{6}|url\([^"]+\))"/gi,'stroke="#423344"');
 const union='<defs><filter id="grok-nylon-paint-union" filterUnits="userSpaceOnUse" x="0" y="130" width="140" height="80"><feMorphology in="SourceGraphic" operator="dilate" radius=".18"/></filter></defs>';
 const base=union+'<g filter="url(#grok-nylon-paint-union)">'+legs.map((raw,i)=>clip('grok-stockings-'+i,'M0 132H140V208H0Z',namespace(nylon(raw),'grok-nylon-base-'+i))).join('')+'</g>';
 let cloth='';
 for(const [i,side]of ['screenLeft','screenRight'].entries()){
  const a=lower?.[side];if(!a)throw new Error('Grok stockings require actual target lower anchors');
  const k=point(a.knee),ankle=point(a.ankle),dx=ankle[0]-k[0],dy=ankle[1]-k[1],angle=Math.atan2(dy,dx)*180/Math.PI-90;
  const cx=k[0]+dx*.48,cy=k[1]+dy*.48;
  const glow=i===0?'M-.3-8C-1.8-4-1.9.6-1 5.6C-.5 9 .8 7.4 1.5 3.6C2.3-.7 1.6-4.9-.3-8Z':'M0-6.7C-1.4-3.8-1.5.9-.5 5.4C.2 7.6 1.2 5.1 1.6 1.8C1.8-2.1 1-5.2 0-6.7Z';
  cloth+=tag(side+'-local-calf-reflection',p(glow,'url(#'+tone+')'), 'translate('+cx+' '+cy+') rotate('+angle+')');
  cloth+=tag(side+'-soft-knee-return',p('M-1.4-3.2C-2.6-.7-1.1 3.2.4 3.8C1.2 2.1 1.6-.6.4-2.1Z','url(#'+tone+')'), 'translate('+k[0]+' '+k[1]+') rotate('+angle+')');
  cloth+=tag(side+'-short-ankle-return',p('M-2.5-3.6C-.9-2.4 1-3 2.1-3.8L2.3-2.5C.6-1.6-1.4-1.7-2.5-2.6Z','#2d2435')+p('M-1.1-2.6C.1-2.2 1.1-2.5 1.8-2.8L1.5-2.1L.1-1.9Z','#634c61'),'translate('+ankle[0]+' '+ankle[1]+') rotate('+angle+')');
 }
 const garter=p('M44 132.3C58 133.9 76 134.3 91 132.5L91 136.2C75 138 58 136.6 44 135.4Z','#211b2a',C.goldDark,.22)+l('M44 133.8C59 135.7 76 136.3 91 134.2',C.gold,.26)+p('M74.3 134.6L75.5 136.1L77 134.8L78.2 136.4L79.6 135.1L81 136.8L82.5 135.3L83.9 136.8L85 135.5',C.black,C.gold,.14)+p('M77 136.6C77 133.5 81.2 133.5 81.2 136.6C81.2 139.4 77 139.4 77 136.6Z','#30222e',C.gold,.42)+l('M75.8 139L82.3 133.6',C.gold,.5)+l('M78 135.4Q79.1 134.5 80.1 135.5',C.goldLight,.14);
 return defs+mask+tag('source-contour-own-nylon-cloth',base+'<g mask="url(#grok-stocking-cloth-mask)">'+cloth+garter+'</g>');
}

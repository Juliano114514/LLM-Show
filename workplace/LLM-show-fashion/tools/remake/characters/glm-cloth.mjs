import {glmR15ApronReturns,glmR15DarkSkirtReturns} from './glm-r15-surfaces.mjs';
import {glmR14ReturnedCloth} from './glm-r14-surfaces.mjs';
import {glmR13ApronPlanes} from './glm-r13-surfaces.mjs';
import {glmR12Curtain,glmR12ApronEdge} from './glm-r12-surfaces.mjs';
import {glmR11CuffLace} from './glm-r11-surfaces.mjs';
import {glmR10ApronPlanes,glmR10CuffCutwork,glmR10GatheredHem} from './glm-r10-surfaces.mjs';
import {glmR09ApronRelief,glmR09DarkSkirt} from './glm-r09-surfaces.mjs';
import {glmGownSurface} from './glm-r3-surfaces.mjs';
import {namespace} from '../../fashion-character.mjs';
import {path as p,line as l,group as g,clip} from '../../fashion-brushwork.mjs';
const tag=(n,s,tf='')=>g('glm-r3-cloth-'+n,s,tf);
function ivory(hex){const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),v=(c[0]*.3+c[1]*.5+c[2]*.2)/255;return '#'+[133,123,149].map((n,i)=>Math.round(n+([255,250,255][i]-n)*Math.pow(v,1.2)).toString(16).padStart(2,'0')).join('');}
export function glmLocalCloth(materials,id,{x,y,angle=0,kind='whiteFork',opacity=1}={}){
 const raw=materials?.[kind];if(!raw)throw Error('Missing GLM internal cloth material '+kind);
 const color=kind==='darkPressure'?h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),v=(c[0]*.3+c[1]*.5+c[2]*.2)/120;return '#'+[20,22,29].map((n,i)=>Math.round(n+([81,73,91][i]-n)*Math.min(1,v)).toString(16).padStart(2,'0')).join('');}:ivory;
 return tag('r4-local-internal-'+id,`<g opacity="${opacity}">${namespace(raw.replace(/#[a-f\d]{6}/gi,color),'glm-r4-local-cloth-'+id)}</g>`,`translate(${x} ${y}) rotate(${angle})`);
}
export function glmBodiceFields(materials){
 const native=materials.vest.replace(/#[a-f\d]{6}/gi,ivory);
 const left='M57.8 65.7C60.8 67.3 62.3 70.6 63.5 74.7L65.2 80.6C61.1 79.5 59.5 75.9 58.1 71.8Z';
 const right='M78.2 65.9C81.2 69 81.6 73.8 79 78L76.1 82C75.7 79.1 77.6 76.2 78.3 73.5Z';
 return tag('native-pressure-fields',clip('glm-r3-bodice-pressure-left',left,namespace(native,'glm-r3-vest-left'))+clip('glm-r3-bodice-pressure-right',right,namespace(native,'glm-r3-vest-right'))+
 clip('glm-r4-bodice-left-local',left,glmLocalCloth(materials,'bodice-left',{x:58.8,y:69.7,angle:-18,kind:'whiteSide',opacity:.8}))+clip('glm-r4-bodice-right-local',right,glmLocalCloth(materials,'bodice-right',{x:77.2,y:74.6,angle:125,opacity:.9}))+
 p('M60 78.4C62.6 81.1 64.2 81.9 67.1 82.1L63.6 83.5C61.6 82.5 60.9 80.8 60 78.4Z','#c7bdcf')+
 p('M76.7 79.2C74.9 81.7 73.5 82.7 70.3 83.3L74.8 83C76 82.2 76.6 80.6 76.7 79.2Z','#b4a5c0')+
 l('M59.6 64.6L61.5 66.7L62.1 69.1M78.3 62.8L79 65.7M61.8 80.9L64.5 82.5L66.7 82.4','#9c8da9',.17));
}

export function glmWristRufflePaint(id){
 const key='glm-wrist-ruffle-'+id;
 const defs=`<defs>
  <linearGradient id="${key}-base" gradientUnits="userSpaceOnUse" x1="0" y1="-3.4" x2="0" y2="2.9">
   <stop stop-color="#eee7f0"/><stop offset=".27" stop-color="#fcf7fb"/><stop offset=".48" stop-color="#e6deea"/><stop offset=".74" stop-color="#b2a5be"/><stop offset="1" stop-color="#756983"/>
  </linearGradient>
  <linearGradient id="${key}-turn" gradientUnits="userSpaceOnUse" x1="0" y1="-2.9" x2=".5" y2="2.8">
   <stop stop-color="#fffafd"/><stop offset=".31" stop-color="#e6ddec"/><stop offset=".6" stop-color="#ada0b9"/><stop offset=".82" stop-color="#7e718e"/><stop offset="1" stop-color="#625a74" stop-opacity=".53"/>
  </linearGradient>
  <linearGradient id="${key}-lit" gradientUnits="userSpaceOnUse" x1="0" y1="-3" x2=".75" y2="1.4">
   <stop stop-color="#fffafe"/><stop offset=".48" stop-color="#fcf5fb"/><stop offset="1" stop-color="#dacde2"/>
  </linearGradient>
 </defs>`;
 const shadow=p('M-5.4 .5C-3.18-.27-1.8-.53.45-.56C2.33-.67 3.81-.29 5.26.25L4.73 3.36H-5.4Z',`url(#${key}-turn)`);
 const folds=
  p('M-4.4-2.55C-4.66-1.82-4.55-1.05-3.99-.65C-3.63-.39-3.32.11-3.47.68C-3.01.53-2.75.02-2.81-.42C-2.94-1.41-3.69-2.05-4.4-2.55Z',`url(#${key}-turn)`)+
  p('M-2.59-3C-2.22-2.51-1.93-1.71-2.14-1.11C-2.34-.48-2.05.24-1.72.7C-1.34.38-1.2-.06-1.25-.58C-1.28-1.61-1.61-2.7-2.59-3Z',`url(#${key}-lit)`)+
  p('M-.8-3.14C-.08-2.48-.14-1.7-.51-.94C-.81-.32-.55.22-.19.56C.41.15.58-.56.54-1.46C.52-2.37-.02-2.83-.8-3.14Z',`url(#${key}-turn)`)+
  p('M.89-2.84C1.57-2.44 1.85-1.89 1.67-1.32C1.5-.74 1.47-.1 1.78.48C2.29.36 2.62-.14 2.6-.81C2.64-1.73 1.93-2.62.89-2.84Z',`url(#${key}-lit)`)+
  p('M2.83-2.57C3.82-2.07 4.27-1.38 4.21-.76C4.15-.3 3.87-.06 3.68.31C3.42.24 3.22-.13 3.27-.56C3.43-1.32 3.12-2.1 2.83-2.57Z',`url(#${key}-turn)`);
 const rolledEdge=l('M-4.56-2.5Q-3.8-2.11-3.38-1.34M-2.5-2.67C-2.2-2.31-2.05-1.89-2.15-1.47M-.57-2.8Q-.04-2.23-.29-1.47M1.1-2.47Q1.69-2.23 1.75-1.62M3.13-2.19Q3.76-1.87 4.02-1.35','#fffaff',.2,'stroke-opacity=".9"');
 // Sewn eyelets sit on the individual folded lobes, not over the wrist.
 // The darker recess and offset thread distinguish lace from the satin band.
 let lace='';
 for(const [x,y,s] of [[-3.75,.05,.72],[-2.08,.48,.86],[-.18,.72,.95],[1.7,.28,.78],[3.55,-.04,.64]]){
  lace+=g(key+'-folded-eyelet',
   p('M0-.5C.55-.48.75.02.39.37C.03.72-.52.38-.5-.02Q-.45-.39 0-.5Z','#8e819c')+
   l('M-.51-.16C-.65-.74.24-.96.6-.4M-.58.27Q-.01.99.62.31','#fffafd',.2)+
   l('M0 .74L-.18 1.02M.51.54L.66.77','#b5a7bf',.13),`translate(${x} ${y}) scale(${s})`);
 }
 return defs+p('M-5.8-3.8H5.8V3.6H-5.8Z',`url(#${key}-base)`)+shadow+folds+rolledEdge+lace+glmR10CuffCutwork(id)+glmR11CuffLace(id);
}

export function glmIvorySkirtFields(materials,shape){return glmGownSurface(materials,'whole-ivory-apron',shape);}

export const GLM_SKIRT_WAIST_SCALE=.93;

// This facing belongs to the skirt, so a native top can uncover its sewn
// edge without relying on the GLM corset to supply the waist thickness.
export function glmSkirtWaistFacing(outline){
 const key='glm-r06-skirt-waist';
 const facing='M57.2 96.3C64.4 99 75.4 99.9 83.6 97.2L85.8 102.1C78.22 105.14 65.03 105.2 55.54 101.35Z';
 return tag('r06-independent-skirt-waist',`<defs>
  <linearGradient id="${key}-satin" gradientUnits="userSpaceOnUse" x1="57" y1="98" x2="86" y2="102">
   <stop stop-color="#24202d"/><stop offset=".3" stop-color="#504757"/><stop offset=".58" stop-color="#322c3c"/><stop offset=".83" stop-color="#221f2b"/><stop offset="1" stop-color="#4c4354"/>
  </linearGradient>
  <linearGradient id="${key}-pressure" gradientUnits="userSpaceOnUse" x1="68" y1="101.5" x2="68" y2="108.8">
   <stop stop-color="#29202f" stop-opacity=".66"/><stop offset=".37" stop-color="#65546f" stop-opacity=".36"/><stop offset="1" stop-color="#73647e" stop-opacity="0"/>
  </linearGradient>
 </defs>`+clip(key+'-within-skirt',outline,
  p('M55.64 100.39C65.23 104.27 77.64 104.35 85.1 101.4L87.17 106.34C80.45 107.17 79.04 107.5 75.2 107.03C70.19 105.52 65.7 107.65 61.64 106.14C59.6 105.37 56.71 106.38 54.2 105.47Z',`url(#${key}-pressure)`)+
  p(facing,`url(#${key}-satin)`,'#655b70',.22)+
  p('M57.1 97.3C64.88 100.08 75.9 100.75 83.98 98.18L84.28 99.06C76.36 101.67 64.45 100.8 56.65 98.42Z','#92869a','none',0,'opacity=".35"')+
  p('M59.27 100.94C63.63 102.2 67.8 102.65 72.49 102.52C69.02 103.31 62.52 103.15 59.27 101.62Z','#aaa0b1','none',0,'opacity=".42"')+
  l('M56.07 101.34C63.75 104.35 76.94 104.8 85.47 102.18','#18141f',.33)+
  l('M60.15 103.4Q59.43 105.61 58.24 107.1M66.24 104.18Q66.5 105.97 65.86 107.44M79.17 103.75Q80.83 104.82 81.4 106.5','#71637c',.18,'stroke-opacity=".65"')));
}

function apronHandShadow(hand){
 if(!hand)return '';
 const key='glm-r65-apron-low-hand';
 const silhouette=namespace(hand.replace(/#[a-f\d]{6}/gi,'#463b51'),key+'-source');
 // A native hand parcel is already in stage coordinates. Undo the skirt's
 // local waist fit for the cast shadow before the whole apron is fitted.
 const stage=`translate(0 96) scale(1 ${1/GLM_SKIRT_WAIST_SCALE}) translate(0 -96)`;
 return `<defs><filter id="${key}" x="-15%" y="-10%" width="130%" height="120%"><feGaussianBlur stdDeviation=".26"/></filter></defs>`+
  tag('low-hand-shadow-on-apron',`<g transform="translate(.48 .72)" opacity=".38" filter="url(#${key})">${silhouette}</g>`,stage);
}

export function glmFrontApron(lowHand=''){
 const shape='M60.25 100.5C63.94 101.5 67.55 101.88 71.12 101.3C70.34 116.93 72.62 131.71 71.61 146.07C70.86 160.84 72.41 178.41 73.91 195.2C74.62 202.2 74.24 207.37 72.64 211.75C56.9 212.96 39.47 209.16 28.64 204.34C37.2 183.59 43.87 161.7 49.36 140.49C52.5 126.4 56.36 113.58 60.25 100.5Z';
 const hangingEdge='M71.1 102.2C70.31 117.4 72.65 134.25 71.63 146.1C70.86 160.84 72.41 178.41 73.91 195.2C74.62 202.2 74.24 207.37 72.64 211.75C74.46 211.6 77.35 211.48 78.57 211.09C78.94 205.29 78.18 199.13 77.31 192.89C75.17 175.92 74.63 161.45 74.68 146.47C74.74 132.64 73.33 116.58 72.77 104.69Z';
 const defs=`<defs>
  <linearGradient id="glm-apron-ivory-field" gradientUnits="userSpaceOnUse" x1="29" y1="193" x2="75" y2="196">
   <stop stop-color="#d3c7d9"/><stop offset=".44" stop-color="#f4edf4"/><stop offset="1" stop-color="#e6dbe9"/>
  </linearGradient>
  <linearGradient id="glm-apron-hollow-fold" gradientUnits="userSpaceOnUse" x1="54" y1="108" x2="54" y2="215">
   <stop stop-color="#7d7089" stop-opacity=".14"/><stop offset=".39" stop-color="#9e90a7" stop-opacity=".51"/><stop offset=".82" stop-color="#aa9db2" stop-opacity=".35"/><stop offset="1" stop-color="#877a94" stop-opacity=".6"/>
  </linearGradient>
  <linearGradient id="glm-apron-warp-light" gradientUnits="userSpaceOnUse" x1="66" y1="107" x2="60" y2="211">
   <stop stop-color="#fff8fb" stop-opacity=".18"/><stop offset=".4" stop-color="#fffcfd" stop-opacity=".64"/><stop offset="1" stop-color="#fffcff" stop-opacity=".86"/>
  </linearGradient>
  <linearGradient id="glm-apron-hanging-shadow" gradientUnits="userSpaceOnUse" x1="72" y1="164" x2="77.4" y2="163">
   <stop stop-color="#292330" stop-opacity=".76"/><stop offset=".48" stop-color="#191721" stop-opacity=".54"/><stop offset="1" stop-color="#211d2a" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="glm-apron-folded-hem" gradientUnits="userSpaceOnUse" x1="58" y1="202" x2="57" y2="212">
   <stop stop-color="#f9f4f8" stop-opacity=".1"/><stop offset=".61" stop-color="#f3eaf4"/><stop offset="1" stop-color="#b1a3b9"/>
  </linearGradient>
  <linearGradient id="glm-r65-apron-waist-pressure" gradientUnits="userSpaceOnUse" x1="65" y1="110.6" x2="64" y2="119.8">
   <stop stop-color="#76677e" stop-opacity=".59"/><stop offset=".42" stop-color="#918398" stop-opacity=".37"/><stop offset="1" stop-color="#9b8ba3" stop-opacity="0"/>
  </linearGradient>
 </defs>`;
 const foldedLength=glmR10ApronPlanes()+glmR09ApronRelief();
 const hem=p('M30.51 200.22C40.94 205.42 57.15 208.8 73.54 207.51L72.64 211.75C56.9 212.96 39.47 209.16 28.64 204.34Z','url(#glm-apron-folded-hem)')+
  l('M30.17 202.57C42.1 207.9 57.32 210.41 73.25 209.1','#fffafd',.29,'stroke-opacity=".8"');
 const waistPressure=p('M55.93 106.68C60.21 109.2 65.1 109.65 71.74 109.32L72.16 114.15C70.16 114.01 69.35 115.59 67.9 114.64C66.61 113.8 65.47 116.32 63.69 115.43C61.68 114.43 60.88 116.52 59.03 116.03C57.68 115.65 56.76 117.08 55.45 116.83Z','url(#glm-r65-apron-waist-pressure)')+
  p('M60.26 114.82C61.28 114.14 62.12 114.33 62.84 115.12C62.14 116.39 61.08 117.7 59.68 118.66C60.16 117.49 60.39 116.29 60.26 114.82ZM67.08 114.98C68.05 114.41 69.06 114.33 69.97 114.59C69.33 115.88 68.31 117.13 67.08 117.68C67.34 116.63 67.38 115.86 67.08 114.98Z','#9e8da6','none',0,'opacity=".33"');
 const pressureFacets=tag('r07-waist-loaded-apron-forks',
  p('M61.3 104.7C60.35 113.05 58.87 120.84 56.77 127.65C55.16 132.51 52.8 136.45 51.09 140.44C52.02 135.93 53.52 131.42 54.95 126.95C57.65 119.32 59.28 111.78 61.3 104.7Z','#b7a9c2','none',0,'opacity=".68"')+
  p('M59.04 118.47C58.21 123.98 56.13 129.12 55.28 134.78C54.94 137.35 55.03 140.28 54.62 142.75C53.28 139.42 53.54 136.14 54.28 132.87C55.42 128.04 57.63 122.77 59.04 118.47Z','#fdf9fc')+
  p('M67.92 105.83C67.65 114.07 66.45 121.39 64.25 127.53C63.51 129.56 63.36 131.86 63.58 134.74C62.38 132.11 62.2 129.67 63.12 126.85C65.11 120.81 66.8 113.25 67.92 105.83Z','#a99bb4','none',0,'opacity=".52"')+
  l('M57.31 127.81Q55.9 132.26 55.84 136.03M64.51 126.97Q63.75 129.45 63.95 131.51','#fefbfd',.24,'stroke-opacity=".86"'));
 const facing=p('M31.21 198.86C43.22 204.38 58.94 207.47 74.15 206.42L73.65 208.13C58.06 209.36 42.4 206.13 30.42 200.66Z','#c4b8cc','none',0,'opacity=".67"')+
  l('M31.7 199.17C43.33 204.36 58.86 207.26 73.88 206.24','#fffafc',.28);
 let embroidery='';
 for(const [x,y,a,s]of [[47.4,164,-15,.8],[44.4,177,-17,.94],[40.8,189,-19,1.03]]){
  embroidery+=g('glm-r07-apron-thread-diamond',
   p('M0-3L1.3 0L0 3.1L-1.3 0Z','none','#8c879b',.24)+
   l('M0-2L.67 0L0 1.7M-.27 3.5L-.27 5.2M-1.41.6Q-3.1 1.25-2.7 3.08Q-1.43 2.68-1.41.6M1.25 1.43Q3.2 2.1 2.72 3.65Q1.35 3.13 1.25 1.43','#aaa1b4',.21)+
   l('M-.68-.05L-.03-1.84M-.78 1.25L-.04 2.67','#f9f4fa',.18),`translate(${x} ${y}) rotate(${a}) scale(${s})`);
 }
 return tag('r52-ivory-front-apron',defs+p(hangingEdge,'url(#glm-apron-hanging-shadow)')+
  p(shape,'url(#glm-apron-ivory-field)','#988da1',.22)+clip('glm-r52-apron-panel',shape,foldedLength+pressureFacets+waistPressure+glmR13ApronPlanes()+glmR15ApronReturns()+apronHandShadow(lowHand)+hem+facing+embroidery+glmR12ApronEdge()));
}

export function glmReturnedPanelFields(materials,d,rightPull=0){return tag('real-returned-apron-edge',glmGownSurface(materials,'whole-returned-panel',d)+
 clip('glm-r4-return-pressure-within-own-panel',d,glmLocalCloth(materials,'return-upper',{x:79.8,y:119.2,angle:-23,kind:'whiteSide',opacity:.8})+glmLocalCloth(materials,'return-hem',{x:102.7,y:167.7,angle:132,opacity:.9}))+
 `<defs><linearGradient id="glm-r5-return-round-volume" gradientUnits="userSpaceOnUse" x1="96.6" y1="170.7" x2="106.9" y2="178.9"><stop stop-color="#f6edf7"/><stop offset=".25" stop-color="#fffaff"/><stop offset=".57" stop-color="#d6c7df"/><stop offset=".79" stop-color="#a393b5"/><stop offset="1" stop-color="#857991"/></linearGradient><linearGradient id="glm-r5-return-front" gradientUnits="userSpaceOnUse" x1="92" y1="155" x2="110" y2="173"><stop stop-color="#f4edf7" stop-opacity="0"/><stop offset=".35" stop-color="#f8f2fa"/><stop offset=".76" stop-color="#fffaff"/><stop offset="1" stop-color="#d2c3dc"/></linearGradient><linearGradient id="glm-r5-return-under" gradientUnits="userSpaceOnUse" x1="98" y1="174" x2="109" y2="177"><stop stop-color="#8c7e9e" stop-opacity="0"/><stop offset=".25" stop-color="#8c7e9e" stop-opacity=".67"/><stop offset=".6" stop-color="#a595b3"/><stop offset="1" stop-color="#c1afcb" stop-opacity=".1"/></linearGradient></defs>`+
 clip('glm-r42-apron-tip-folds',d,
  p('M93.1 162C95.1 166.6 96.6 172.1 98.9 174.9C100.7 177.2 104 176.2 106 175.3C108 174.5 109.3 174.6 110.5 173.1C109.1 176.2 107.3 177.4 105.9 177.4C104.3 177.2 103.6 178.7 102.1 178.7C98.8 179.4 95.9 176.2 94.6 173C93.9 170.6 93.4 166.2 93.1 162Z','url(#glm-r5-return-round-volume)')+
  p('M90.3 148.2C93.2 153.9 95.8 160.5 97.5 165.7C98.7 169.3 100.2 172.7 102.2 173.8C104.4 175 107.8 174.1 110.6 172.8C109.1 175.4 105.9 176.3 103.4 176.1C99.7 175.8 97.7 171.8 96.7 168.7C94.9 162.8 92.5 155.2 90.3 148.2Z','url(#glm-r5-return-front)')+
  p('M96.7 173C98.8 176.8 102.3 177.9 105.7 176.3C104.3 178.2 101.4 179.1 99.4 177.7C98.3 176.8 97.3 174.7 96.7 173Z','url(#glm-r5-return-under)')+
  p('M99.5 173.7C100.5 175 102 176.8 103.5 176.7C102.2 177.4 100.3 176.3 99.5 173.7Z','#f7f1f9')+
  l('M97 173.1C98.5 175.4 100.5 176.6 102.5 176.6M104.1 175.9C105.8 175.4 107.2 175.5 108.2 174.6','#9f91ab',.22)+
  l('M97.8 174.9C99 176.6 100.5 177.25 101.8 177.3M105.3 176.65C106.35 176.22 107.1 176.35 108 175.55','#f8f4fa',.25))+
 p('M82.9 118.2C84 127.4 86.7 135.1 90.4 141.4L89.9 136C86.1 130.4 85.3 123.4 82.9 118.2Z','#c5b8d0')+
 p('M91.2 148C94.8 155.7 96.4 162.7 101.3 166.4L98.9 166C95.4 162 92.8 154.5 91.2 148Z','#e2d6e8')+clip('glm-r14-return-inner-detail',d,glmR14ReturnedCloth(rightPull)));
}

export function glmApronSideReturn(panel){
 const defs=`<defs>
  <linearGradient id="glm-apron-return-contact-shadow" gradientUnits="userSpaceOnUse" x1="98" y1="171" x2="96" y2="180">
   <stop stop-color="#211b2b" stop-opacity=".57"/><stop offset=".48" stop-color="#31283a" stop-opacity=".46"/><stop offset="1" stop-color="#31283a" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="glm-apron-return-satin-face" gradientUnits="userSpaceOnUse" x1="90" y1="150" x2="108" y2="173">
   <stop stop-color="#b8a9c0" stop-opacity=".08"/><stop offset=".53" stop-color="#eee4ed" stop-opacity=".72"/><stop offset=".78" stop-color="#fff9fb"/><stop offset="1" stop-color="#d0bed5"/>
  </linearGradient>
  <linearGradient id="glm-apron-return-lip" gradientUnits="userSpaceOnUse" x1="101" y1="172.4" x2="102.5" y2="178.9">
   <stop stop-color="#fff9fd"/><stop offset=".28" stop-color="#f2e6f1"/><stop offset=".63" stop-color="#c8b7cf"/><stop offset="1" stop-color="#8d7a9b"/>
  </linearGradient>
  <linearGradient id="glm-apron-return-undertuck" gradientUnits="userSpaceOnUse" x1="96" y1="173" x2="105" y2="179">
   <stop stop-color="#8b799b" stop-opacity="0"/><stop offset=".36" stop-color="#9784a6"/><stop offset=".81" stop-color="#b09cbf"/><stop offset="1" stop-color="#bbacbf" stop-opacity=".43"/>
  </linearGradient>
 </defs>`;
 const shadow=tag('r52-apron-return-shadow',defs+p('M86.8 148.75C90.3 159.76 92.58 170.2 97.37 176.16C100.07 179.41 104.71 178.89 109.55 175.35C108.66 179.58 103.8 183.54 98.9 181.01C93.61 178.27 90.92 167.72 88.8 158.71Z','url(#glm-apron-return-contact-shadow)'));
 const folds=
  p('M83.05 115.92C86.51 126.56 90.06 138.05 93.11 148.35C95.82 157.94 100.56 167.07 104.71 171.55C103.69 172.1 102.37 172.2 101.27 171.86C96.16 167.27 93.09 158.84 90.32 149.05C87.75 139.92 84.91 126.21 83.05 115.92Z','url(#glm-apron-return-satin-face)')+
  p('M89.94 140.87C93.26 150.54 96.47 157.93 101.24 162.17C103.89 164.76 105.59 167.97 106.66 170.53C104.86 170.66 103.58 169.87 102.66 168.94C100.98 165.89 98.3 164.45 96.21 161.57C92.43 156.45 91.09 148.88 89.94 140.87Z','#c4b3cd','none',0,'opacity=".68"')+
  p('M94.4 170.15C96.86 173.47 98.82 175.45 101.65 175.05C103.56 174.77 104.54 173.67 106.11 173.67C108.43 173.65 109.35 171.7 110.27 170.69L111.07 173.1C109.9 175.23 108.41 177.36 105.97 177.38C104.34 177.23 103.31 178.45 101.87 178.61C98.7 179.04 96.3 177.15 94.4 170.15Z','url(#glm-apron-return-lip)')+
  p('M96.24 174.08C97.96 176.89 100.3 177.42 102.2 177.05C101.86 177.7 102.04 178.27 102.42 178.64C99.43 179.15 97.37 177.78 96.24 174.08ZM104.54 175.68C106.08 175.25 107.99 175.4 109.65 173.18C109.26 175.02 108.11 176.76 106.33 177.39C105.7 177.02 105.11 176.25 104.54 175.68Z','url(#glm-apron-return-undertuck)')+
  l('M96.47 173.24C98.06 175.3 99.82 176.04 101.83 175.76M104.19 175.04C105.72 174.39 107.65 174.56 108.89 173.02','#fff9fc',.26,'stroke-opacity=".88"');
 return {shadow,roll:tag('r52-apron-satin-turn',clip('glm-r52-apron-return-fit',panel,folds))};
}

export function glmIrregularHem(materials){return glmR10GatheredHem();}

export function glmDarkSkirtFields(materials,name,d){return glmGownSurface(materials,'whole-dark-'+name,d,'black')+clip('glm-r09-dark-'+name,d,glmR09DarkSkirt(name)+glmR15DarkSkirtReturns(name));}

function rearSkirtReturn(x,y,direction){
 const shortFold=p('M-4.3-20.4C.07-17.76 3.89-12.91 5.74-8.18C2.74-10.28.82-14.65-4.3-20.4Z','#18151f','none',0,'opacity=".85"')+
  p('M-3.3-19.68C.25-17.34 3.52-13.57 4.84-10.2C2.74-12.48-.4-16.15-3.3-19.68Z','#71667d','none',0,'opacity=".64"')+
  p('M2.49-8.45C4.53-7.52 6.14-5.29 7.39-2.33C8.11-.61 8.94.36 10.86 3.03C6.42 1.41 4.61-2.37 2.49-8.45Z','#18151d','none',0,'opacity=".87"')+
  p('M3.43-7.1C5.15-5.6 5.99-3.12 7.13-1.03C8.01.42 8.77 1.08 9.57 1.78C6.93.71 5.44-1.41 3.43-7.1Z','#776c83','none',0,'opacity=".69"');
 const liningShadow=p('M4.83 2.14C7.37 5.38 10.42 7.46 12.57 8.73C15.89 10.71 17.27 13.15 17.58 15.31C13.41 12.64 8.41 11.72 6.68 8.7C5.66 6.99 5.17 4.72 4.83 2.14Z','#181521','none',0,'opacity=".86"');
 const lining=p('M5.08 2.62C7.43 5.94 9.44 6.76 11.71 8.64C13.72 10.25 15.22 11.85 16.63 13.95C14.08 13.36 11.56 10.93 8.78 9.84C6.54 8.97 5.43 5.4 5.08 2.62Z','#93869e','none',0,'opacity=".88"')+
  p('M7.17 5.37C9.07 6.82 10.1 7.51 11.71 8.64C13.37 9.82 14.8 11.27 15.66 12.65C13.66 11.86 11.43 9.56 9.71 8.76C8.61 8.26 7.82 7.38 7.17 5.37Z','#c6bdce','none',0,'opacity=".83"');
 return tag('rear-leg-short-skirt-return',shortFold+liningShadow+lining,`translate(${x} ${y}) scale(${direction} 1)`);
}

function frontSkirtKneeFolds(x,y,direction){
 const pressure=p('M-4.08-13.13C-.15-10.94 2.91-7.16 4.2-3.18C4.98-.73 5.46 1.52 6.7 3.82C3.98 1.81 2.91-.09 2.13-2.73C.92-6.48-.73-9.37-4.08-13.13Z','#1c1824','none',0,'opacity=".76"')+
  p('M-2.9-11.54C.08-9.8 2.64-6.73 3.63-3.13C1.73-5.55.49-8.66-2.9-11.54Z','#95889f','none',0,'opacity=".76"');
 const rebound=p('M3.08 2.84C4.81 4.28 5.56 6.66 7.31 8.02C9.05 9.39 10.9 9.87 13.19 9.74C10.8 11.35 8.25 11.07 6.58 9.82C4.9 8.54 3.72 6 3.08 2.84Z','#1b1721','none',0,'opacity=".77"')+
  p('M4.43 5.04C6.66 8.28 8.78 9.22 11.71 9.27C10.45 9.95 8.53 9.76 7.13 8.84C5.94 8.05 5.09 6.67 4.43 5.04Z','#786d84','none',0,'opacity=".73"');
 return tag('front-knee-skirt-pressure',pressure+rebound,`translate(${x} ${y}) scale(${direction} 1)`);
}

export function glmLoadedSkirtSides(materials,lower){
 // The cloth panels start at the screen-left and screen-right hips. On a
 // crossover stance the anatomical leg names can be opposite at the pelvis.
 const [leftLeg,rightLeg]=[lower.screenLeft,lower.screenRight].sort((a,b)=>a.hip.point[0]-b.hip.point[0]);
 // A lower projected toe lifts the near curtain. For close toe rows, the
 // visible heel gives the overlap cue without guessing an occluded knee.
 const toeDifference=leftLeg.toe.point[1]-rightLeg.toe.point[1];
 const leftNear=Math.abs(toeDifference)>2?toeDifference>0:leftLeg.heel.point[1]>=rightLeg.heel.point[1];
 const pull=({hip,knee,ankle},near)=>{
  const thigh=(knee.point[0]-hip.point[0])*(near ? .52 : .31);
  const shin=near ? (ankle.point[0]-knee.point[0])*.12 : 0;
  return Math.round(Math.max(-8.8,Math.min(8.8,thigh+shin))*10)/10;
 };
 const leftPull=pull(leftLeg,leftNear),rightPull=pull(rightLeg,!leftNear);
 const lY=151+Math.round((leftLeg.knee.point[1]-151)*.57);
 const rY=151+Math.round((rightLeg.knee.point[1]-151)*.57);
 const lX=49+leftPull+(leftNear?0:-1.65),rX=101.5+rightPull+(leftNear?-1.8:0);
 const leftD=`M57.3 95.3C60.06 97.07 62.6 99.55 65.7 101.1C62.18 113.35 ${lX+9} ${lY-19} ${lX} ${lY+4}C${lX-7} ${lY+24} 35.47 190.69 26.1 206.7L16.8 202.4C29.9 177.4 ${lX-11} ${lY-5} ${lX-3.8} 127.5C50.48 111.05 51.58 102.2 57.3 95.3Z`;
 const rightD=`M79.9 97.4C82.75 97.7 85.32 98.02 87.8 98.8C93.5 113.35 ${rX-8} ${rY-18} ${rX} ${rY+3.3}C${rX+7.1} ${rY+24.5} 116.7 191.7 124.5 204.9L114.2 210.5C105.1 190.8 ${rX-5.7} ${rY+18.9} ${rX-11.5} ${rY+.3}C86.2 132.01 83.03 113.66 79.9 97.4Z`;
 const wardrobeSide=(name,d,paint)=>tag(name+'-hip-loaded-panel',p(d,'url(#glm-remake-black)','#5e586d',.26)+glmDarkSkirtFields(materials,name,d)+clip('glm-r64-'+name+'-panel',d,paint+glmR12Curtain(name,name==='left'?lX:rX,name==='left'?lY:rY)));
 const leftFacing=p(`M63.78 104.28C60.46 118.95 ${lX+7.9} ${lY-15.3} ${lX-.15} ${lY+4.1}C${lX-7.6} ${lY+24.8} 35.35 191.02 26.1 206.7L23.51 205.46C31.9 192.67 ${lX-9.4} ${lY+24.06} ${lX-3.5} ${lY+4.83}C${lX+4.43} ${lY-16.84} 59.63 115.4 63.78 104.28Z`,'#16151e','none',0,'opacity=".86"');
 const leftLoad=leftNear?
  p(`M${lX+1.5} ${lY-16.8}C${lX-.4} ${lY-9.1} ${lX-2.4} ${lY-1.3} ${lX-5.8} ${lY+7.8}C${lX-8.13} ${lY+14.04} ${lX-9.34} ${lY+19.23} ${lX-9.8} ${lY+23.4}C${lX-7.15} ${lY+18.1} ${lX-4.52} ${lY+12.2} ${lX-2.26} ${lY+5.7}C${lX+.12} ${lY-1.7} ${lX+1.22} ${lY-9} ${lX+1.5} ${lY-16.8}Z`,'#81788d','none',0,'opacity=".5"')+
  frontSkirtKneeFolds(lX-2.7,lY+3.8,-1):
  rearSkirtReturn(lX-7.9,lY+7.5,-1);
 const left=wardrobeSide('left',leftD,leftFacing+
  p(`M56.6 110.7C54.36 124.83 ${lX-4.21} ${lY-11.56} ${lX-8.45} ${lY+3.64}C${lX-13.44} ${lY+20.66} 27.43 184.86 22.45 194.79C30.7 173.17 ${lX-10.8} ${lY+11.8} ${lX-7.1} ${lY-2.1}C${lX-3.17} ${lY-16.9} 49.28 121.08 56.6 110.7Z`,'#565060','none',0,'opacity=".66"')+
  p(`M54.44 114.7C${lX+3.1} ${lY-15.4} ${lX-5.35} ${lY-3.21} ${lX-8.6} ${lY+8.61}C${lX-6.1} ${lY+4.1} ${lX-4.5} ${lY+2.1} ${lX-2.97} ${lY-3.3}C${lX+1.48} ${lY-17.59} 53.07 124.2 54.44 114.7Z`,'#7b7286','none',0,'opacity=".6"')+
  l(`M${lX-2.82} ${lY+6.21}C${lX-7.6} ${lY+24.5} 34.14 189.81 25.42 203.89`,'#a399b0',.25,'stroke-opacity=".7"')+
  p('M19.14 199.11C20.85 201.22 23.01 202.46 26.4 202.74L26.13 205.94C23 205.5 20.26 204.52 17.42 202.28Z','#1a1721')+
  p('M19.14 199.11C20.85 201.22 23.01 202.46 26.4 202.74L26.04 203.95C22.66 203.51 20.5 202.16 18.62 200.31Z','#746981')+
  l('M18.81 201.1Q21.49 203.29 25.42 203.89','#7e748a',.25)+leftLoad);
 const rightFacing=p(`M83.01 110.84C87.34 124.75 ${rX-14.2} ${rY-9.7} ${rX-9.1} ${rY+4.8}C${rX-3.4} ${rY+22.2} 109.64 190.1 118.3 206.88L114.2 210.5C107.71 194.12 ${rX-6.74} ${rY+19.6} ${rX-11.5} ${rY+.3}C86.73 133.55 85.16 122.13 83.01 110.84Z`,'#1b1924','none',0,'opacity=".82"');
 const rightLoad=leftNear?rearSkirtReturn(rX-2.7,rY+12.2,1):
  p(`M${rX-6.62} ${rY-12.6}C${rX-2.83} ${rY-6.9} ${rX-.82} ${rY-1.76} ${rX+1.12} ${rY+5.56}C${rX+2.8} ${rY+11.03} ${rX+6.12} ${rY+18.13} ${rX+9.39} ${rY+25.35}C${rX+5.06} ${rY+22.02} ${rX+1.74} ${rY+14.39} ${rX-.67} ${rY+7.54}C${rX-3.14} ${rY+.32} ${rX-5.27} ${rY-5.7} ${rX-6.62} ${rY-12.6}Z`,'#847a90','none',0,'opacity=".51"')+
  frontSkirtKneeFolds(rX-5.9,rY+7.1,1);
 const right=wardrobeSide('right',rightD,rightFacing+
  p(`M91.72 127.86C95.23 138.15 ${rX-1.1} ${rY-3.3} ${rX+1.43} ${rY+4.2}C${rX+6.45} ${rY+18.15} 118.97 190.13 121.45 200.5C112.28 185.67 ${rX+2.58} ${rY+18.9} ${rX-2.5} ${rY+6.65}C${rX-6.6} ${rY-3.1} 94.18 136.51 91.72 127.86Z`,'#61586c','none',0,'opacity=".72"')+
  p(`M${rX-8.92} ${rY-2.35}C${rX-4.4} ${rY+2.18} ${rX-2.18} ${rY+7.47} ${rX-1.95} ${rY+12.43}C${rX-4.5} ${rY+6.27} ${rX-8.07} ${rY+4.03} ${rX-8.92} ${rY-2.35}Z`,'#7e7389','none',0,'opacity=".61"')+
  l(`M${rX-6.8} ${rY+11.15}C${rX-1.4} ${rY+28.55} 111.22 192.4 118.15 206.88`,'#92899e',.26,'stroke-opacity=".74"')+
  p('M112.9 202.89C116.12 203.65 119.54 202.86 122.21 201.33L124.38 204.79C120.98 206.89 117.76 208.21 114.2 210.5Z','#181620')+
  p('M112.9 202.89C116.12 203.65 119.54 202.86 122.21 201.33L122.81 202.39C119.91 204.56 116.53 205.15 113.5 204.15Z','#776e86')+rightLoad);
 return {left,right,rightPull};
}

export function glmElbowPressure(materials,id,x,y,angle=0){
 const raw=materials.vest.replace(/#[a-f\d]{6}/gi,ivory),k='glm-r3-pressure-'+id;
 return tag('original-local-pressure-'+id,`<defs><radialGradient id="${k}-fade" gradientUnits="userSpaceOnUse" cx="60" cy="87" r="7"><stop stop-color="white"/><stop offset=".64" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient><mask id="${k}-mask" maskUnits="userSpaceOnUse" x="53" y="80" width="14" height="14"><rect x="53" y="80" width="14" height="14" fill="url(#${k}-fade)"/></mask></defs><g mask="url(#${k}-mask)" opacity=".8">${namespace(raw,k+'-paint')}</g>`,`translate(${x} ${y}) rotate(${angle}) translate(-60 -87)`);
}

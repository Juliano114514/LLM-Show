import {path as p,line as l,group as g,clip} from '../../fashion-brushwork.mjs';
import {namespace} from '../../fashion-character.mjs';

const S='#ffecd9',E='#fd9e66',D='#f5c4a6',H='#fff3e5';
const tag=(n,s,tf='')=>g('grok-grip-'+n,s,tf);

// A complete authored shoulder–elbow–forearm, not the former presenting palm
// rotated as a whole. Its wrist and the separate closed hand share one socket.
export function grokStandardGripArm({sewingPattern=false}={}){
 // The bare shoulder now meets the actual436 cap at55,54.9. Its outward
 // tangent continues the native55,54.9 ->56.15,54.75 segment; the distal arm
 // and all grasp anchors stay fixed. The accepted off-shoulder sleeve keeps
 // its previous sewing boundary; it never supplies the bare shoulder paint.
 const start=sewingPattern?'M55 57C51.6 57.3 49.7 61.4 49.2 65.8':'M55 54.9C51.8 55.3 50.2 59 49.7 61.9C49.5 63.3 49.4 64.6 49.2 65.8';
 const end=sewingPattern?'C58.2 62.5 58.3 58.3 55 57Z':'C58.2 62.5 58.3 55.4 55 54.9Z';
 const d=start+'C48.8 69.7 48.3 74.2 47.2 78.5C46.6 81.1 45.6 83.5 44.7 86C44 87.7 43.4 88.8 41.5 89.3C38.7 90 35.8 90.8 33.3 91.2L31.8 95.8C35 96.7 40.7 97 45.7 96.1C49.7 95.4 52.4 93.7 53.5 90.5C54.1 88.3 54.1 85.6 54.7 83C55.9 77.6 57.1 72.3 57.4 67.4'+end;
 const defs='<defs><linearGradient id="grok-grip-arm-tone" gradientUnits="userSpaceOnUse" x1="46" y1="79" x2="54" y2="80"><stop stop-color="#ffdfbf"/><stop offset=".53" stop-color="#ffecd9"/><stop offset="1" stop-color="#fff2e6"/></linearGradient></defs>';
 return tag('complete-standard-arm',defs+p(d,'url(#grok-grip-arm-tone)',E,.56)+
  p('M50.6 64.9C50.1 74.3 47.4 82 47 86.6C46.6 89.6 45.4 91.2 42.9 92C39.5 93 35.9 92.8 32.7 93.7L32.2 95C36.1 96.1 41.6 95.6 45.9 94.5C49.6 93.6 51.5 91.1 52.3 87.4C53.8 80.5 54.9 72.3 55 68.2C53.2 69 51.7 67.9 50.6 64.9Z','#ffdfbf')+
  p('M51.7 59.5C53 57.9 55 58.3 55.9 60.2C56.4 63.5 55.8 66.2 54.7 69C54.4 65 52.6 62.4 51.7 59.5Z',H)+
  p('M45.2 88.1C45.2 89.8 46.2 91.2 47.8 91.5C49.7 91.8 51 90.7 51.9 89.2C51.7 91.7 50 93.1 47.7 93C45.7 92.9 44.8 91.2 45.2 88.1Z',D)+
  p('M38.4 91.8C41.3 91.7 44.1 91.7 46.3 90.5C44.9 92.8 41.1 93.8 38 93.7L34.8 93.5C36 92.7 37.2 92.1 38.4 91.8Z',H)+
  l('M46.4 90.2C46.9 90.8 47.4 91 48.1 90.9','#e7b391',.16));
}

export function grokClosedGrip({name,wrist,direction,distance=3.6,shaftAngle=0,stub='',palmOutline,palmEdgeColor='#dc9b79'}){
 if(name==='standard-vertical-axe')return grokStandardPalmR13();
 const length=Math.hypot(...direction),u=direction.map(n=>n/length),n=[-u[1],u[0]],c=[wrist[0]+u[0]*distance,wrist[1]+u[1]*distance];
 const at=(along,across)=>[c[0]+u[0]*along+n[0]*across,c[1]+u[1]*along+n[1]*across].map(v=>+v.toFixed(3));
 const w1=[wrist[0]+n[0]*2.35,wrist[1]+n[1]*2.35],w2=[wrist[0]-n[0]*2.35,wrist[1]-n[1]*2.35];
 const q=a=>a.join(' ');
 // R09: the wrist opens into a metacarpal wedge before the distal knuckles.
 // Socket, grip centre and shaft axis remain fixed; this is no fist scaling.
 const palmEdge=palmOutline||`M${q(w1)}C${q(at(-3.1,2.5))} ${q(at(-1.2,3.25))} ${q(at(.8,3.2))}C${q(at(2.6,3.1))} ${q(at(4.1,1.6))} ${q(at(4.3,.1))}C${q(at(4.3,-1.5))} ${q(at(2.8,-3))} ${q(at(1,-3.25))}C${q(at(-1.3,-3.1))} ${q(at(-3.1,-2.45))} ${q(w2)}`;
 const skinEdge='#dc9b79';
 const palm=tag(name+'-whole-palm',p(palmEdge+'Z',S)+
  p(`M${q(at(-2.7,2.3))}C${q(at(-.7,2.6))} ${q(at(2.2,3))} ${q(at(3,-1.4))}C${q(at(2,1.5))} ${q(at(-.2,2.1))} ${q(at(-2.7,2.3))}Z`,'#f7d2b8')+
  tag(name+'-r09-metacarpal-turn',
   p(`M${q(at(-4,1.8))}C${q(at(-2.4,2.4))} ${q(at(-.9,2.9))} ${q(at(.7,2.8))}C${q(at(-.6,2.3))} ${q(at(-2.4,1.8))} ${q(at(-4,1.8))}Z`,H)+
   p(`M${q(at(-3.5,-1.5))}C${q(at(-1.7,-2.25))} ${q(at(.5,-2.7))} ${q(at(2.2,-1.9))}C${q(at(.7,-3.05))} ${q(at(-1.5,-2.7))} ${q(at(-3.5,-1.5))}Z`,'#efbea0'))+
  l(palmEdge,palmEdgeColor,.34));
 const tf=`translate(${c.join(' ')}) rotate(${shaftAngle})`;
 // One continuous knuckle plane crosses the shaft. Broken crease strokes
 // stop before the tips; the thumb then wraps diagonally across the index.
 const paintId=`grok-grip-${name}-knuckle-tone`;
 const paint=`<defs><linearGradient id="${paintId}" x1=".28" y1="0" x2=".48" y2="1"><stop stop-color="#fff1e1"/><stop offset=".48" stop-color="#ffe8d3"/><stop offset="1" stop-color="#f4c4a8"/></linearGradient></defs>`;
 const fingers=paint+p('M-3.15-2.6C-2.35-3.18-.65-3.28.72-2.85C1.82-2.47 2.42-1.65 2.1-.9C2.6-.2 2.4.7 1.8 1.2C2 1.9 1.4 2.6.6 2.8C.5 3.3-.1 3.9-.8 3.8C-1.72 3.58-2.75 2.75-3.25 1.85C-3.78.9-4.05-.28-3.85-1.25C-3.77-1.8-3.58-2.24-3.15-2.6Z',`url(#${paintId})`,skinEdge,.27)+
  p('M-3.9-.7C-3.12.54-2.69 1.93-1.55 2.67C-.84 3.03-.13 3.25.38 2.88C-.16 3.82-1.14 3.59-2.14 3.01C-3.17 2.35-4.16.73-3.9-.7Z','#eebfa5')+
  p('M-1.34 2.69C-.73 2.93-.19 3.04.38 2.89C.15 3.45-.39 3.61-.94 3.39C-1.32 3.23-1.61 2.99-1.81 2.74Z','#bd7b65','none',0,'opacity=".74"')+
  p('M-3.2-1.91C-2.46-2.33-.9-2.15.37-1.51C-.71-1.75-2.4-1.78-3.2-1.91ZM-3.13-.47C-2.22-.7-1.06-.34-.18.23C-1.13.11-2.25-.24-3.13-.47Z','#edbea3')+
  l('M-2.34-2C-1.88-2.07-1.21-1.97-.69-1.78M-2.85.97C-2.12 1.04-1.58 1.4-1.29 1.74','#d39a80',.16)+
  p('M-2.8-2.85C-1.5-3.2-.6-2.9.2-2.44C-.9-2.8-1.7-2.6-2.65-2.4Z',H)+
  p('M2.85-3.39C2.1-4.39 1.1-4.66.02-4.3C-.98-4-1.42-3.45-1.16-2.92C-.88-2.36.07-2.52.64-2.25C1.19-1.94 1.12-1.15 1.25-.45C1.39.36 2.12 1.16 2.87 1.13C3.37.88 3.48.22 3.42-.45C3.36-1.71 3.32-2.72 2.85-3.39Z',S,skinEdge,.25)+
  p('M2.97-1.87C3.12-.93 3.3.02 2.82.67C2.13.51 1.81-.08 1.64-.75C1.81.18 2.21 1.02 2.91 1.05C3.59.8 3.48-.68 2.97-1.87Z','#efc0a4')+
  p('M.68-2.52C1.35-2.35 1.68-1.89 1.71-1.36C1.75-.85 1.85-.45 2.33-.14C1.76-.14 1.51-.44 1.45-.96C1.41-1.62 1.14-2.15.68-2.52Z','#edbea3')+
  l('M1.24.01C1.49.34 1.87.48 2.23.38','#c5846c',.2)+
  l('M.21-3.85C.88-4.03 1.6-3.86 2.05-3.45',H,.25);
 const front=tag(name+'-four-curled-fingers-and-thumb',fingers,tf);
 return {backs:stub+palm,front,full:stub+palm+front,contact:c,wrist,shaftAngle,occluders:front};
}

// R13 / GK-R12-01: the same-edition puppet's hand block has a proximal
// wedge and opposed thumb, rather than a ball on a thin wrist. Only the
// standard grip changes: elbow, wrist33,94, shaft28,94 and cuff stay fixed.
function grokStandardPalmR13(){
 const edge='M34.3 91.1C33.4 91.1 31.9 90.8 30.5 90.5C28.8 90.1 27.2 90.4 25.8 91.2C24.4 92 23.8 93.2 24 94.6C24.2 96.2 25.5 97.1 27 97.3C28.9 97.5 30.1 96.8 31.6 96.4C32.8 96.1 34 96.2 34.3 96.5';
 const palm=tag('r13-standard-metacarpal-wedge','<defs><linearGradient id="grok-r13-standard-palm-tone" gradientUnits="userSpaceOnUse" x1="30" y1="94" x2="34.3" y2="94"><stop stop-color="#ffecd9"/><stop offset="1" stop-color="#ffdfbf"/></linearGradient></defs>'+p(edge+'Z','url(#grok-r13-standard-palm-tone)')+
  p('M34.4 91.35C31.9 91.5 30.7 90.9 29 91C27.3 91 26.4 91.7 25.8 92.6C28.2 91.8 29.1 92 30.9 92.3C32.2 92.5 33.2 92.2 34.4 91.35Z',H)+
  p('M25 94.3C25.4 95.6 26.6 96.2 28.2 96.1C30.3 95.9 31.5 95.2 33.8 95.6L34.3 96.5C33.4 96.1 32.5 96.1 31.1 96.6C29.5 97.2 27.9 97.6 26.5 97C25.4 96.5 24.9 95.5 25 94.3Z','#efbea0')+
  l(edge,'#e09c77',.36));
 const fingers=tag('r13-standard-four-knuckle-planes-and-thumb',
  p('M25.4 91.9C26.5 91.5 28.1 91.6 29 92.1L29.4 92.8L29.1 93.7L29.3 94.5L28.8 95.4L28.3 96L27 96.4C25.7 96.2 24.8 95.4 24.4 94.3C24 93.3 24.3 92.5 25.4 91.9Z',S,'#d99b7b',.25)+
  p('M24.5 93.9C25.3 95.1 26.2 95.5 27.4 95.4L28.5 95.3C28.1 96.2 27.4 96.5 26.4 96C25.4 95.7 24.7 95 24.5 93.9Z','#f2c5a6')+
  l('M24.9 92.7C25.9 92.4 27.2 92.7 28 93M24.7 93.7C25.9 93.5 27 94 27.8 94.2M25.2 94.8C26 94.6 27 95 27.5 95.3','#dca084',.16)+
  p('M28.4 90.6C29.5 90.3 30.6 90.6 31.2 91.4C31.9 92.4 32 93.9 31.5 94.9C31 95.5 30.1 95.4 29.8 94.7C29.4 93.9 29.8 93.1 29.3 92.6C28.8 92.2 27.8 92.3 27.6 91.8C27.4 91.2 27.8 90.8 28.4 90.6Z',S,'#d99b7b',.27)+
  p('M30.9 91.7C31.7 92.9 31.8 94.2 31.2 94.7C30.7 95 30.2 94.5 30.1 93.9C30 94.8 30.5 95.4 31.2 95.2C32.1 94.7 31.9 92.8 30.9 91.7Z','#edba9a')+
  l('M28.3 91.2C29.1 90.9 30 91.1 30.4 91.6',H,.24)+
  l('M29.9 93.9C30 94.3 30.5 94.6 30.9 94.5','#c8896e',.18));
 return {backs:palm,front:fingers,full:palm+fingers,contact:[28,94],wrist:[33,94],shaftAngle:0,occluders:fingers};
}

// R12 selected native-body-5 interface: one forearm/palm volume begins under
// the actual cuff. It replaces the old y112 graft and its narrow neck, without
// moving the native wrist anchor or the fixed carrying-rod contact.
export function grokLowForearmGripR12(nativeLeft,contact){
 const angle=-24,a=angle*Math.PI/180,c=[contact.point[0]-Math.sin(a)*3.2,contact.point[1]+Math.cos(a)*3.2];
 const stub=clip('grok-r12-low-proximal-parcel','M0 0H140V105.7H0Z',nativeLeft);
 // Proximal contour centres follow the actual1000017 source, rather than
 // mistaking its outer stroke bounds for new path centres at the hand cut.
 const edge='M49.3 104.8L50.15 106.45L50.95 107.85L51.05 107.95L51.55 108.85L52.2 110.65C53.2 113.6 53.8 117.3 54.2 120.5C54.35 123.9 55.2 126.8 57.2 128.5C59.4 130 62.8 128.6 63 125.4C63.2 122.5 61.9 119.2 60.5 116.5C59.1 113.7 57.7 111.1 56.65 109.65L55.9 108.45L55.65 107.95L54.75 105.85L54.75 105.8L54.3 104.8';
 const skin=tag('r12-low-continuous-forearm-metacarpal',
  p(edge+'Z',S)+clip('grok-r12-low-skin-tone-boundary',edge+'Z',
  p('M54.7 106.1C55.4 109.3 57.7 113 59.2 116.6C60.7 119.9 62.1 123.3 61.2 125.9C61.2 122.9 59.4 120.9 58.2 118.7C56.2 114.8 55.8 111 54.7 106.1Z',H)+
  p('M51.8 111.8C53.8 115.4 54.2 119 55 122.2C55.5 124.9 56.5 126.4 58.2 127.7C55.4 126.8 54.1 124.3 53.8 121.8C53.5 118.3 53.2 115 51.8 111.8Z','#f3c2a2')+
  p('M55.9 115.2C58.2 117.8 59.5 120 59.6 122.1C58.2 120.3 57 119 55.9 115.2Z','#ffe1c2'))+
  l(edge,E,.9));
 const tf=`translate(${c.join(' ')}) rotate(${angle})`;
 const fingers=tag('r12-low-folded-knuckles-and-opposed-thumb',
  p('M-3.5-2.3C-2.2-2.9-.6-2.85.8-2.4C1.75-2.1 2.15-1.6 1.85-.8C2.3-.2 2.1.55 1.55 1.05C1.6 1.75.9 2.25.15 2.45C-.15 3.02-.9 3.25-1.6 2.85C-2.8 2.2-3.6 1.15-3.85-.1C-4.1-1.1-4.05-1.85-3.5-2.3Z',S,'#d59878',.25)+
  p('M-3.8-.7C-3.3.7-2.4 1.8-1.25 2.25C-.65 2.5-.2 2.5.2 2.25C-.1 2.95-.8 3.05-1.6 2.6C-2.8 2.05-3.9.65-3.8-.7Z','#edb99b')+
  l('M-3.05-1.6C-2.1-1.75-1.1-1.5-.25-1.1M-3.3-.35C-2.3-.45-1.4-.1-.7.3M-2.8 1C-2.1.95-1.4 1.35-.95 1.8','#dca086',.17)+
  p('M2.7-3.15C1.85-4.1.65-4.2-.35-3.7C-1.1-3.3-1.3-2.7-.65-2.4C.1-2.2.8-2.2 1.1-1.5C1.45-.7 1.2.15 1.85.55C2.6 1.1 3.35.6 3.25-.35C3.2-1.5 3.25-2.45 2.7-3.15Z',S,'#d59878',.26)+
  p('M2.85-2.25C3.1-1.2 3.2-.15 2.65.3C2.05.4 1.7-.2 1.6-.9C1.65.2 2.15.95 2.9.7C3.6.2 3.4-1.2 2.85-2.25Z','#efbc9d')+
  l('M.05-3.35C.75-3.65 1.5-3.45 2.03-3.05',H,.22)+
  l('M1.35-.7C1.55-.15 1.85.15 2.3.2','#d2977c',.16),tf);
 return stub+skin+fingers;
}

// Preserve the proximal native parcel to its measured open x105.5 section.
// One authored distal forearm/wrist/palm continues it without a closed rim.
export function grokStandardSkirtPinch(nativeRight){
 // Native8x alpha at x105.5 has upper/lower silhouette y108.25/116.
 // Continue those real forearm tangents through the wrist into the palm.
 // The fill closes INSIDE the source, but the air-facing outline stays OPEN:
 // no stroked Z cap at the old rectangular wrist/palm graft.
 const region='M0 0H105.5V226H0Z';
 const stub=clip('grok-standard-pinch-native-wrist-stub',region,namespace(nativeRight,'grok-pinch-preserved-right-stub'));
 const outline='M105.5 108.25C106.4 109.13 107.55 109.9 109.05 110.23C110.42 110.54 111.71 110.53 113.05 110.97C114.52 111.46 115.72 112.06 116.8 112.8C117.62 113.45 118.2 114.25 118.55 115.17C118.84 115.96 118.31 116.43 117.69 116.15L116.7 115.72C117.33 116.48 117.52 117.19 117.06 117.6C116.58 118.02 115.87 117.57 115.12 116.96C115.52 117.78 115.32 118.49 114.68 118.55C114.16 118.6 113.81 118.15 113.36 117.93C112.26 117.46 110.48 117.24 109.1 117.05C107.62 116.8 106.45 116.39 105.5 116';
 const tone='<defs><linearGradient id="grok4-pinch-continuous-flesh" gradientUnits="userSpaceOnUse" x1="107" y1="109" x2="113" y2="117"><stop stop-color="#fff0de"/><stop offset=".56" stop-color="#ffecd9"/><stop offset="1" stop-color="#ffdfbf"/></linearGradient></defs>';
 const palm=tag('standard-continuous-forearm-wrist-palm',tone+p(outline+'Z','url(#grok4-pinch-continuous-flesh)')+
  p('M105.5 114.8C108.1 116 109.8 115.4 111.3 115.1C113.3 114.8 114.5 115.45 115.5 116.85C114.15 116.48 113.2 116.1 111.7 116.5C109.5 117.1 107.7 116.7 105.5 116Z','#f8cba9')+
  p('M108.2 111.2C110.8 111.1 113.8 111.9 115.8 113.6C113.8 113.1 111.9 113.4 110.6 114.2C110.2 112.8 109.3 112 108.2 111.2Z',H)+
  l(outline,E,.42)+l('M108.6 115.2C109.6 114.7 110.7 114.9 111.7 115.4','#e8b393',.13));
 const front=tag('standard-opposed-pinch-fingers',
  p('M115.65 113.22C116.7 112.12 118.16 112.02 119.52 112.62C120.64 113.13 121.46 113.97 121.61 114.85C121.73 115.46 121.28 115.81 120.83 115.63C120.2 115.42 120.23 114.73 119.5 114.36C118.78 113.99 118.06 114.08 117.52 114.58L117.1 115.31Z',S,E,.24)+
  p('M113.03 112.98C114.36 112.67 115.51 113.09 116.46 113.87C117.36 114.69 118.21 115.21 119.18 115.1C119.9 114.95 120.43 114.8 120.8 115.14C121.2 115.54 121.02 115.99 120.5 116.28C119.67 116.75 118.55 116.68 117.5 116.23C116.11 115.63 115.14 115.09 113.65 114.97Z',S,E,.24)+
  p('M116.91 115.47C117.91 116.01 118.77 116.14 119.75 115.85C119.6 116.21 119.07 116.29 118.57 116.19C117.99 116.12 117.37 115.87 116.91 115.47Z','#edba9c')+
  l('M119.67 115.38C120.01 115.25 120.38 115.24 120.55 115.36',H,.2));
 return {backs:stub+palm,front,full:stub+palm+front,nativeWristClip:region};
}

export const grokPinchedCloth=transform=>tag('standard-fabric-between-thumb-index',p('M116.5 117.3C118.8 115.6 120 114 122.1 113.9L123.1 115.3L121.5 117.8C119.7 117.3 118.2 118.2 116.5 117.3Z','#302431','#17131f',.22)+p('M118.1 116.8L121.6 114.7L122.1 115.4L119.2 117.1Z','#6a4c60'),transform);

export const grokStandardGripAnchors={
 shoulder:{point:[55,58]},elbow:{point:[49,90.5]},anatomicalWrist:{point:[33,94]},palmDirectionPoint:{point:[28,94]},familyId:'pose-1',
 handAttachment:{point:[34.2,93.8],boundaryRuns:[{axis:'x',sampleCoordinate:34.2,range:[90.8,96.4]}]},
 cuffEdge:'M34.7 89.7L31.9 89.1L30.5 95.9L33.6 97.3Z',
};

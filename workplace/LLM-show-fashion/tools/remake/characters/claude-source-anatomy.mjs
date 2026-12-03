import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {namespace,strip} from '../../fashion-character.mjs';
import {rigidTransformFromAnchors} from '../pose-contracts.mjs';
import {path as p,line as l,group as g,clip} from '../../fashion-brushwork.mjs';
import {claudeStandardStance} from './claude-footwear.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const tag=(name,s,tf='')=>g('claude-source-'+name,s,tf);
export const claudeChestTurn='matrix(.973 -.083 -.052 .984 4.31 6.61)';
export const claudeStandardShoulders={book:[54.97,56.07],low:[79.88,60.31]};
function warm(hex){
 if(!/^#[a-f\d]{6}$/i.test(hex||''))return false;
 const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
 return r>=225&&g>=135&&b>=100&&r-g>=6&&r-g<=78&&g-b>=5&&g-b<=65;
}
function skinPath(entry,source){
 const {fill='',stroke=''}=entry.attrs;
 if(warm(fill))return true;
 const gradient=/^url\(#([^)]*)\)$/.exec(fill)?.[1],colors=source.gradients[gradient]||[];
 return colors.length?colors.filter(warm).length/colors.length>=.5:(fill==='none'||!fill)&&(warm(stroke)||/^#(?:fd9e66|ff966b|fc8963|fc9774)$/i.test(stroke));
}
const region=(name,s,d)=>clip('claude-source-'+name,d,namespace(s,'claude-source-'+name));
const point=e=>e.point||e;
function handZone(id,raw,a,distal){
 const w=point(a.anatomicalWrist),q=point(a.palmDirectionPoint),dx=q[0]-w[0],dy=q[1]-w[1],len=Math.hypot(dx,dy),u=[dx/len,dy/len],n=[-u[1],u[0]];
 const at=(a,b)=>[w[0]+u[0]*a+n[0]*b,w[1]+u[1]*a+n[1]*b];
 const ends=distal?[-2.5,35]:[-35,.5];
 return region(id,raw,'M'+[at(ends[0],-22),at(ends[1],-22),at(ends[1],22),at(ends[0],22)].map(v=>v.join(' ')).join('L')+'Z');
}
const radical=(id,cx,cy,r)=>`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}"><stop stop-color="#fccab6"/><stop offset=".63" stop-color="#ffdfbf"/><stop offset="1" stop-color="#ffecd9"/></radialGradient>`;
function arm(name,d,edge,shade,light,shadowCenter){
 const id='claude-source-'+name+'-shade';
 return tag(name,`<defs>${radical(id,...shadowCenter)}</defs>`+p(d,'#ffecd9')+p(shade,`url(#${id})`)+p(light,'#fff2e6')+l(edge,'#ee9b71',.82));
}

// R11 actual skin planes; garment coverage keeps its established cloth seed.
function jointArm(name,d,edge,planes){
 const id='claude-r11-'+name;
 return tag(id,`<defs><radialGradient id="${id}-cap" gradientUnits="userSpaceOnUse" cx="${name==='book'?54.3:82.5}" cy="${name==='book'?59.5:65.4}" r="7.8"><stop stop-color="#fff6e9"/><stop offset=".48" stop-color="#fbd6b7" stop-opacity=".72"/><stop offset="1" stop-color="#f5c5a5" stop-opacity="0"/></radialGradient><linearGradient id="${id}-turn" x1="0" y1="0" x2="1" y2=".34"><stop stop-color="#efbc9d"/><stop offset=".46" stop-color="#f8d0b2"/><stop offset="1" stop-color="#ffe5ce"/></linearGradient></defs>`+
  p(d,'#ffecd9')+clip(id+'-skin-only',d,planes(id))+l(edge,'#ee9b71',.82));
}

// Authored standard-pose hand, studied against the initial Claude illustration.
// The full bare study and the dressed back-palm/front-finger stack share these
// exact pieces. This is a new local drawing, not a recovered native grip.
function standardBookGrip(){
 // The thumb turns around the spine and the four fingers cross the cover at
 // different angles. The smallest finger turns down over the lower corner.
 const rearEdge='M45 86.4C45.25 84.9 44.87 83.13 43.72 81.92C42.62 80.74 41.74 79.26 41.5 77.4C41.3 76.4 41.4 75.5 41.9 74.9C42.3 74.4 42.9 74.6 43 75.3L43.16 76.48C43.4 77.24 43.85 77.73 44.54 78.02C45.48 78.33 46.76 76.55 47.65 75.94C48.63 75.27 49.71 75.76 49.83 76.9C50.22 79.22 49.38 82.12 48.44 84.38C47.96 85.59 47.5 86.3 46.96 87';
 const palm=tag('book-palm-and-far-thumb',
  p(rearEdge+'Z','#ffe9d4')+l(rearEdge,'#df9e77',.43)+
  p('M41.75 76.32C42.03 77.55 42.81 78.22 43.69 78.97C44.63 79.8 45.07 80.85 45.2 81.67C43.95 80.59 42.8 79.54 42.13 78.31Z','#f4c4a3')+
  l('M41.93 76.23Q41.99 75.72 42.25 75.46','#fff6e8',.25));
 const nearEdge='M45.1 86.37C45.3 85.02 44.76 83.6 44.14 82.38C43.34 80.8 43.62 78.44 45.24 76.64C46.25 75.47 47.49 74.19 48.59 73.02C49.37 72.19 50.64 71.55 51.43 71.5C52.14 71.45 52.32 72.04 51.83 72.53C51.07 73.24 50.08 73.91 49.4 74.78L47.76 77.15C49.36 75.99 50.93 74.73 52.55 73.85C53.66 73.24 54.95 72.65 55.47 73.18C55.94 73.67 55.07 74.42 54.23 74.96C52.93 75.83 51.27 76.84 50.5 77.82L49.67 79.26C51 78.55 52.46 77.63 53.91 76.93C54.89 76.46 55.68 76.45 55.86 76.94C56.02 77.48 55.11 78.12 54.23 78.55C52.91 79.26 51.93 80 51.25 80.95C52.27 80.69 53.13 80.17 54.16 79.96C54.78 79.83 55.2 80.12 54.86 80.58C54.4 81.29 53.01 81.67 51.94 82.45C50.22 83.38 49.37 84.8 49.03 86.98';
 const fingers=tag('book-front-knuckles-and-pads',
  p(nearEdge+'Z','#ffeddc')+l(nearEdge,'#dd9975',.42)+
  p('M44.17 78.83C43.73 80.34 44.18 81.56 45.22 82.36C46.13 82.98 47.33 83.05 48.25 82.74C47.16 82.67 46.19 82.06 45.85 81.14C45.47 80.2 45.64 79.36 46.06 78.5C45.33 78.37 44.6 78.39 44.17 78.83Z','#edbc9c')+
  p('M44.78 79.18C44.43 80.19 44.84 81.22 45.56 81.67C46.17 82.06 46.83 82.14 47.53 81.98C46.84 81.41 46.35 80.51 46.62 79.3C45.99 78.92 45.31 78.86 44.78 79.18Z','#ffdfc2')+
  p('M45.28 84.48C46.01 85.16 47.93 85.45 49.38 84.28L49.03 86.98C47.91 86.18 46.18 86.18 45.1 86.37Q45.34 85.49 45.28 84.48Z','#fbd8ba')+
  l('M45.77 84.27Q46.65 84.64 47.67 84.37','#dba385',.17)+
  l('M46.04 85.18Q46.65 85.44 47.21 85.37','#fff8ef',.17)+
  p('M45.13 78.63C46.12 76.98 47.43 75.3 48.71 74.25C47.92 75.74 46.67 77.53 46.29 79.15C45.99 80.43 46.38 81.64 46.8 82.32C45.82 81.98 44.61 80.26 45.13 78.63Z','#fff6eb')+
  p('M48.7 80.35C50.63 78.93 53.07 77.67 55.07 77.03C54.46 77.72 52.66 78.56 51.43 79.55L49.95 80.98Z','#f4c8ac')+
  l('M47.7 77.59Q47.09 78.15 47 78.74M49.46 79.37Q48.99 79.82 48.83 80.33M51.03 81.13l-.71.58M50.32 72.3l.64-.27M54.11 73.92l.59-.27','#d6a083',.2));
 return {palm,fingers,complete:palm+fingers};
}

function standardLegs(){
 const {front,rear}=claudeStandardStance;
 const nearEdge='M57.26 116.28C56.91 123.86 59.15 132.47 61.15 139.62C63.26 147.05 64.75 151.41 64.12 157.47C63.44 164.05 61.79 170.47 61.85 178.36C61.9 187.04 62.63 195.64 63.02 202.73C63.25 206.64 62.2 209.39 61.25 212.19C60.61 214.09 60.85 215.9 62.08 217.02C62.63 217.57 63.35 217.52 63.89 217.28C64.41 218.02 65.16 218.07 65.95 217.66C66.83 218.17 67.61 218 68.21 217.49C69.17 217.71 70.12 217.2 70.35 216.37C70.79 214.82 69.87 212.99 69.38 211.34C68.55 208.45 68.7 205.36 68.74 202.51C68.84 194.51 69.54 185.69 70.42 177.47C71.16 170.28 70.63 162.42 70.76 156.75C70.83 152.64 71.81 149.22 72.26 144.81C73.18 136.12 72.16 125.16 71.6 117.24';
 const near=tag('planted-near-leg',
  `<defs>${radical('claude-r58-near-knee-tone',...front.knee,17)}${radical('claude-r58-near-ankle-tone',...front.ankle,13)}</defs>`+
  p(nearEdge+'Z','#ffecd9')+
  p('M59.2 123.6C60.62 128.92 61.55 134.55 63.07 139.24Q64.01 142.16 64.51 145.2C62.38 141.72 60.51 135.02 59.85 130.56Q59.3 126.7 59.2 123.6Z','#ffdfbf')+
  p('M64.07 147.14C65.54 149.91 66.38 152.82 65.73 157.13Q65.23 160.57 64.57 163.17C64.11 159.89 65.02 156.74 64.63 153.61Q64.3 150.68 64.07 147.14Z','url(#claude-r58-near-knee-tone)')+
  p('M63.3 168.74C62.89 174.81 63.17 181.76 63.85 185.64Q64.37 188.92 64.36 192.63C62.72 188.37 62.12 180.54 62.44 176.11Q62.7 171.18 63.3 168.74Z','#ffdfc2')+
  p('M66.99 130.11C70.85 137.94 69.52 146.53 68.49 151.52C68.02 153.77 67.87 155.51 67.97 158.07C66.37 154.62 67.06 151.14 67.49 147.95C68.07 143.96 68.16 136.63 66.99 130.11Z','#fff5e8')+
  p('M68.63 197.13C68.02 201.53 67.54 205.17 68.42 210.37C68.88 212.54 70.33 214.58 69.97 216.19C69.28 214.59 67.78 212.74 67.16 210.63C65.79 206.31 67.58 201.08 68.63 197.13Z','url(#claude-r58-near-ankle-tone)')+
  l(nearEdge,'#f39970',.84)+l('M65.2 151.64Q66.87 153.16 68.85 152.78M64.21 205.94Q64.97 207.16 65.9 207.2M63.51 215.85l.38 1.43M65.58 216.18l.37 1.48M67.95 216.06l.26 1.43','#d99c7b',.24));
 const farEdge='M73.31 116.83C75.29 127.34 73.26 137.79 71.18 145.48C70.06 149.94 69.04 153.26 69.68 157.47C70.59 163.22 71.76 168.41 72.5 173.7C73.72 182.46 74.89 190.2 75.01 197.06C75.1 200.66 74.48 203.6 72.65 206.5C71.43 208.28 68.94 210.57 68.46 212.09C68.16 213.1 68.69 214.3 69.6 214.53C70.69 214.84 71.49 214.19 72.09 213.72C73.16 213.74 73.89 213.17 74.74 212.42C76.41 211.03 78.64 210.81 80.45 209.99C82.32 209.15 82.11 207.91 81.34 206.01C80.31 203.53 79.45 200.69 79.36 197.4C79.2 190.09 80.28 182.25 79.33 173.98C78.73 168.08 76.16 162.15 76.71 156.29C77.24 151.61 79.44 146.96 81.01 142.14C83.52 134.85 86.97 125.2 87.09 116.36';
 const trailing=tag('tucked-rear-leg',
  `<defs>${radical('claude-r58-rear-knee-tone',...rear.knee,17)}${radical('claude-r58-rear-ankle-tone',...rear.ankle,14)}</defs>`+
  p(farEdge+'Z','#ffe7d2')+
  p('M83.73 121.71C83.18 129.07 80.72 136.68 78.43 142.74C79.18 137.1 81.36 129.63 81.34 123.24Z','#fbd8b9')+
  p('M76.73 146.8C75.78 150.69 75.03 153.7 75.45 157.05Q75.64 160.04 76.69 163.33C74.56 161.55 73.89 158.93 74.03 155.99Q74.29 150.93 76.73 146.8Z','url(#claude-r58-rear-knee-tone)')+
  p('M75.18 168.75C76.13 171.63 77.62 176.84 77.85 181.29C76.37 177.89 75.16 173.52 75.18 168.75Z','#f5c9a9')+
  p('M76.05 181.32C75.98 191.42 78.61 197.73 77.94 203.17C77.56 206.05 75.54 208.28 72.41 211.31C75.35 209.97 79.37 208.49 79.59 205.11C79.61 201.75 78.77 198.17 78.62 194.54C78.48 189.29 77.88 185.25 76.05 181.32Z','url(#claude-r58-rear-ankle-tone)')+
  p('M76.95 170.78C78.14 175.14 78.15 181.24 77.95 187.39C76.94 182.71 76.52 177.88 76.95 170.78Z','#fff1e4')+
  l(farEdge,'#ec926d',.75)+l('M73.16 151.02Q74.5 152.07 76.64 151.32M76.53 199.63Q77.02 201.2 78.08 201.71M71.62 212.91l.47.81','#cf9274',.23));
 return {front:near,rear:trailing};
}

export async function sourceFaithfulClaudeAnatomy(){
 const bank=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/workspace/mix-catalog/placed-paths.json'),'utf8'));
 const drawing=(id,include=()=>true)=>{
  const source=bank[id];if(!source)throw new Error('Missing Claude native source '+id);
  return `<defs>${source.defs}</defs>`+source.paths.filter(include).map(e=>{
   if(e.clipWrappers?.length)throw new Error('Unexpected source clip '+id);
   return `<g transform="matrix(${e.matrix.join(' ')})">${e.markup}</g>`;
  }).join('');
 };
 const upper=drawing('1000016-436');
 // The native lower packet mixes two leg shapes with the waist and shorts.
 // Keep the waist (shape0) plus the shorts paint starting at placed path 51.
 const lower=drawing('1000502-406',(entry,index)=>entry.definitionId==='shape0'||index>=51);
 const legs=standardLegs();
 const neutral=tag('covered-pelvis-reconstruction',
  `<defs>${radical('claude-source-pelvis-left',58,111,11)}${radical('claude-source-pelvis-right',85,112,10)}</defs>`+
  p('M60.1 100.3C66.5 103.1 78.1 102.5 84.1 99.9C85.8 103.2 88.3 108.5 88.1 112.7C87.7 117.6 83.8 121 79.2 123C74.3 125.1 68.8 125.4 64.1 122.8C59.5 120.5 56.8 117.8 56.3 113.5C55.8 108.7 58.2 103.8 60.1 100.3Z','#ffecd9')+
  p('M58.6 101.5C57.9 106 56.2 109.7 57 113.7C57.9 118 60.5 120.4 63.6 122C61 118.5 60.2 114.6 60.9 110.4C61.3 106.6 60.6 103.2 58.6 101.5Z','url(#claude-source-pelvis-left)')+
  p('M83.5 102.4C85.1 106.4 86.5 111.1 85.9 114.9C85.4 118.2 83 120.4 80.3 121.9C82.8 118.8 82.9 115.5 82.4 112C81.8 108.4 82.1 105.3 83.5 102.4Z','url(#claude-source-pelvis-right)'));
 const grip=standardBookGrip();
 const bookParcel=grip.complete,bookHand=grip.complete;
 const lowArmEdge='M79.88 60.31C83.32 60.27 86.01 62.67 88.12 66.22C91.62 72.17 92.91 78.8 96.06 84.03C98.13 87.46 100.25 90.04 100.61 93.43C101.1 97.88 99.7 102.2 99.37 106.52C99.02 111.21 99.21 116.1 100.19 119.82M95.96 120.37C95.05 115.19 94.98 109.81 95.29 105.12C95.54 101.21 96.22 97.64 95.22 94.53C92.28 90.51 88.62 85.55 85.66 79.52C84.06 76.26 82.81 73.09 81.24 70.48';
 const lowArmFill=lowArmEdge.replace('M95.96 120.37','L95.96 120.37')+'C79.71 67.4 78.75 63.24 79.88 60.31Z';
 const garmentRightArm=arm('standard-skirt-arm',lowArmFill,lowArmEdge,
  'M86.48 72.46C89.38 78.63 91.47 84.34 94.9 88.74C97.98 92.67 98.27 95.43 97.34 99.51C96.18 105.57 96.29 113.05 97.38 119.88C95.82 115.31 95.7 110.2 96.05 104.99C96.38 100.55 96.98 97.35 96.14 94.71C93.99 90.27 89.58 85.84 86.8 79.72Z',
  'M98.76 91.8C100.51 96.25 97.97 103.42 97.97 108.93C97.3 104.79 98.99 98.11 98.06 94.17C97.88 93.15 97.44 92.19 96.99 91.41Z',[96,94,27]);
 // The thumb drops onto the skirt gathering. The other fingers hang past it
 // with different lengths and a common turn through the knuckle plane.
 const handEdge='M100.14 119.73C100.45 121.61 101.37 122.93 102.52 124.26C103.63 125.54 104.33 126.69 104.5 128.01L104.69 130.07C104.73 130.64 104.36 130.75 104.11 130.28L103.33 128.57C103.52 129.81 103.97 131.51 103.95 132.71C103.93 133.44 103.48 133.43 103.08 132.88C102.57 132.11 102.34 131.1 102.03 130.13C102.26 131.45 102.56 132.85 102.38 134.02C102.3 134.59 101.81 134.69 101.46 134.13C100.65 132.77 100.71 131.24 100.12 129.86C99.93 130.78 100.19 131.92 99.84 132.63C99.61 133.17 99.1 132.9 98.88 132.41C98.41 131.42 98.37 130.3 97.88 129.59C97.65 129.28 97.31 129.51 97.17 129.88L96.8 130.79C96.56 131.43 96.1 131.5 95.94 130.88C95.64 129.89 95.91 128.72 96.14 127.54C96.28 126.72 96.27 125.96 96.01 125.1C95.63 123.64 95.61 121.92 95.97 120.26';
 const skirtHand=tag('standard-skirt-pinching-hand',
  p(handEdge+'Z','#ffecd9')+l(handEdge,'#e2a07b',.46)+
  p('M97.13 120.5C97.1 122.59 97.5 124.28 98.16 125.45C99.12 126.55 99.95 127.2 100.54 128.55C99.96 128.11 99.63 128.58 99.04 128.15C98.12 127.26 97.41 128.4 96.51 129.86C96.8 128.06 96.98 126.58 96.56 124.78C96.21 123.28 96.56 121.57 97.13 120.5Z','#f5c8ad')+
  p('M98.12 121.45C99.54 121.8 100.23 123.47 101.32 124.91C102.37 126.29 102.66 127.26 102.7 128.09C101.77 127.16 100.78 126.35 99.58 125.69C98.46 125.03 98.09 123.49 98.12 121.45Z','#fff5e9')+
  l('M97.92 128.29Q98.47 127.91 98.9 128.35M100.18 129.71Q100.03 129.02 99.66 128.6M102.11 130.06Q101.96 129.36 101.64 128.89M103.42 128.5l-.39-.67','#d99c7b',.23));
 // The inside edge follows the bent forearm back into the upper arm.
 // Both pieces meet the hand through the open wrist rather than a line across it.
 const bookArmOuter='M54.97 56.07C52.14 56.08 50.36 58.74 49.34 62.83C47.95 68.48 47.32 74.18 45.46 80.15C43.89 85.19 41.9 90.66 41.13 95.11C40.6 98.15 41.82 100.37 44.09 100.77C46.65 101.22 48.22 99.28 48.93 96.93C49.88 93.67 49.36 89.04 49.56 85.37';
 const bookArmInner='M45.02 85.43C44.95 87.71 45.05 89.75 45.42 91.63C46.53 88.76 47.73 84.94 49.24 80.43C51.09 74.92 53.62 70.01 55.53 65.7';
 const garmentLeftArm=arm('standard-book-bent-arm',
  bookArmOuter+'L'+bookArmInner.slice(1)+'C57.18 62.16 58.24 57.02 54.97 56.07Z',bookArmOuter+bookArmInner,
  'M50.97 60.98C49.44 69.22 48.73 76.92 46.31 83.79C44.89 87.86 42.67 93.29 42.43 96.67C42.31 98.4 43.37 99.63 44.83 99.84C46.36 99.65 47.27 98.3 47.54 96.81C48.7 93.44 47.84 89.8 48.44 86.25C47.23 88.77 47.66 92.63 46.59 94.93C45.78 97.65 43.8 97.38 44.02 95.51C44.47 91.43 46.59 87.17 47.65 83.4C49.61 76.21 50.52 69.83 50.97 60.98Z',
  'M47.77 87.18C47.39 89.62 47.53 92.64 46.75 94.6C46.37 96.03 45.58 97.13 44.79 97.61C45.33 95.84 45.85 94.39 46.14 92.54C46.41 90.69 46.85 88.53 47.77 87.18Z',[43.8,96.5,27]);
 const leftArm=jointArm('book',bookArmOuter+'L'+bookArmInner.slice(1)+'C57.18 62.16 58.24 57.02 54.97 56.07Z',bookArmOuter+bookArmInner,id=>
  p('M50.58 60.68C51.35 57.9 53.15 56.16 55.01 56.46C57.46 57.06 56.55 60.91 55.43 63.56C53.85 65.92 51.77 67.55 49.79 68.42C50.14 65.72 50.02 63.18 50.58 60.68Z',`url(#${id}-cap)`)+
  p('M50.61 65.4C49.76 69.11 49.12 73.57 47.9 77.2C48.81 76.63 49.68 74.61 50.16 72.65C50.79 70.1 51.16 67.62 50.61 65.4Z',`url(#${id}-turn)`)+
  p('M44.62 86.31C43.76 89.76 42.21 93.09 42.04 95.75C41.89 97.84 43.01 99.22 44.47 99.29C45.8 99.26 46.87 98.33 47.45 96.63C45.77 98.2 44.54 97.81 44.17 96.56C43.55 94.37 44.33 90.42 44.62 86.31Z',`url(#${id}-turn)`)+
  p('M48.43 87.1C49 90.15 48.71 93.9 47.79 95.89C47.16 96.69 46.28 97.01 45.59 96.73C47.13 95.2 47.84 91.27 48.43 87.1Z','#ffe0c4')+
  p('M43.48 91.54C42.81 94.34 42.76 95.9 43.39 97.06Q44.28 98.34 45.56 97.38C44.02 97.36 43.4 95.66 43.48 91.54Z','#fff7ec')+
  l('M44.9 97.96Q46.16 97.88 46.69 96.96M46.24 87.25Q47.15 87.54 48.05 87.15','#dca084',.22));
 const rightArm=jointArm('low',lowArmFill,lowArmEdge,id=>
  p('M80.05 61C83.07 60.55 85.69 63.21 87.3 66.12C88.58 68.45 89.47 70.99 89.91 73.31C87.92 71.34 86.09 69.87 84.61 67.98C82.6 65.42 81.07 63.09 80.05 61Z',`url(#${id}-cap)`)+
  p('M86.66 73.13C88.82 78.63 91.49 83.57 93.54 86.52C91.5 85.7 89.23 82.65 87.97 79.93C87.08 77.97 86.61 75.79 86.66 73.13Z',`url(#${id}-turn)`)+
  p('M95.24 87.75C98.03 91.03 99.25 93.36 98.69 96.6C98.44 98.46 97.6 100.33 96.86 101.5C97.04 98.81 97.55 96.43 96.91 94.34C96.38 92.51 95.15 90.49 95.24 87.75Z',`url(#${id}-turn)`)+
  p('M97.23 103.22C96.42 107.12 96.79 111.37 97.15 113.86C95.89 111.69 95.84 108.56 96.19 106.31Q96.57 104.19 97.23 103.22Z','#f6d0b2')+
  p('M97.52 116.72Q98.01 118.62 99.97 119.15L100.19 119.82Q98.09 120.4 95.96 120.37Q96.52 118.66 97.52 116.72Z','#f5c7a8')+
  p('M99.35 93.41C99.84 95.45 99.3 97.44 98.7 99.08Q99 96.39 98.68 94.78Z','#fff7ec')+
  l('M97.19 95.15Q97.88 95.93 98.48 95.66M97.12 118.21Q98.17 119.06 99.48 118.75','#d9a084',.2));
 const bookPlacement={source:'Claude standard illustration and same-version body blocks',anchors:{shoulder:claudeStandardShoulders.book,elbow:[45.1,96.9],wrist:[47.29,85.4],palm:[46.4,80.5],farThumb:[42.35,74.7],coverPads:[[51.43,71.5],[55.47,73.18],[55.86,76.94],[54.86,80.58]]}};
 const skirtPlacement={source:'Claude standard illustration and puppet wrist axis',anchors:{shoulder:claudeStandardShoulders.low,elbow:[97.91,93.7],wrist:[98.08,120.02],thumbContact:[96.54,130.9]}};
 // The tilted thorax and neck use the same transform. A narrow skin bridge
 // covers the transition into the unrotated pelvis before native paint.
 const ribBridge=p('M56.54 79.44C63.1 80.27 73.29 80.37 79.1 79.23C78.42 83.31 78.42 86.04 79.05 89.71C73.84 91.12 65.19 90.19 59.3 89.21C58.94 87.42 57.67 84.75 56.83 83.33Z','#ffecd9')+
  p('M56.79 82.81C59.61 83.47 60.61 86.11 61.11 89.1L59.31 89.22C58.99 87.59 57.95 85.82 56.79 82.81Z','#fedabc');
 const tiltedThorax=tag('turned-thorax',region('thorax',upper,'M43 60.8H97V87.8H43Z'),claudeChestTurn);
 const thorax=clip('claude-r64-below-tilted-ribs','M0 0H140V79.25H82.98C79.2 79.76 70.73 81.89 63.16 83.19C60.23 83.79 57.56 84.06 55.46 84.31H0Z',tiltedThorax);
 const nativeTrunk=ribBridge+region('abdomen-and-pelvis',lower,'M43 87.6H97V120H43Z')+thorax;
 // Recede the far flank into the loaded hip while keeping the native study
 // clothing and rib cage. Both ends rejoin the original outer line.
 const flank='M78.86 80.62C78.42 83.14 77.21 85.89 77.74 88.53C78.53 91.79 82.58 95.9 85.8 98.85';
 const torso=clip('claude-turned-far-waist','M0 0H140V80.62H78.86'+flank.slice(flank.indexOf('C'))+'H140V226H0Z',nativeTrunk)+
  l(flank,'#ed9972',.72)+l('M56.95 83.49C57.8 85.19 58.91 87.46 59.32 89.34','#f39b72',.7)+
  p('M78.12 82.98C77.23 85.52 77.05 87.86 77.57 89.8C78.23 92.36 79.74 94.24 81.15 95.81C79.15 94.57 76.25 91.62 75.86 88.42C75.52 86.21 76.78 83.95 78.12 82.98Z','#ffdfbf')+
  p('M62.46 84.61C64.43 85.25 66.53 85.5 68.5 85.17C67.8 86.19 67.35 87.2 67.25 88.38C65.71 87.61 63.97 86.32 62.46 84.61Z','#ffe6d3','none',0,'opacity=".79"')+
  l('M74.79 97.68C77.3 98.12 79.51 98.08 81.62 97.42','#fff2e5',.35,'opacity=".78"')+
  l('M58.63 115.99C62.24 117.89 66.69 118.52 70.63 117.19M74.7 116.63C78.34 117.48 83.03 116.69 85.57 115.22','#fbf8f5',.38)+
  p('M71.15 111.08C69.87 113.34 68.34 114.24 65.89 114.93C67.99 114.84 69.37 114.58 70.8 113.82L71.28 112.38Z','#d5d1ce','none',0,'opacity=".66"');
 // R11 clavicle-to-chest planes sit on the existing native thorax. They do
 // not alter the neck transform, shoulder endpoints or native study bra.
 const chestVolume=tag('r11-clavicle-chest-volume',
  '<defs><radialGradient id="claude-r11-chest-turn" gradientUnits="userSpaceOnUse" cx="68.4" cy="64.7" r="12.1"><stop stop-color="#f3c3a2" stop-opacity=".58"/><stop offset=".54" stop-color="#fbd8ba" stop-opacity=".42"/><stop offset="1" stop-color="#ffecd9" stop-opacity="0"/></radialGradient></defs>'+
  p('M55.65 57.35C59.03 58.43 62.16 59.11 65.42 59.71C67.16 60.05 67.8 61.09 68.34 61.78C66.91 60.84 65.4 61.05 63.7 60.93C60.51 60.78 57.36 59.41 55.65 57.35Z','#f1bf9e','none',0,'opacity=".72"')+
  p('M55.79 60.99C60.09 61.11 64.22 62.46 67.55 62.83C71.79 63.31 75.34 62.14 78.07 63.28C79.11 63.71 79.96 64.64 80.35 65.61C77.41 65.16 75.24 64.76 72.16 65.1C69.78 65.39 67.19 65.1 64.6 65.16C61.67 65.26 58.28 65.6 55.58 66.1C54.81 64.87 54.77 62.8 55.79 60.99Z','url(#claude-r11-chest-turn)','none',0,'opacity=".66"')+
  p('M72.31 61.1C74.38 61.95 77.15 62.92 79.84 62.49C79.08 63.37 77.91 63.65 76.46 63.29C74.49 62.82 73.07 61.98 72.31 61.1Z','#efbf9f','none',0,'opacity=".63"')+
  p('M55.88 58.85C54.21 59.6 53.09 61.18 52.61 63.58C54.16 63.38 55.41 61.68 55.88 58.85Z','#fff8ed','none',0,'opacity=".92"')+
  l('M60.02 62.25C62.04 62.5 64.1 63.43 65.72 63.57M74.49 64.46Q76.29 64.01 77.82 64.51','#fff8ed',.27,'opacity=".85"'));
 const parts={
  'rear-leg':legs.rear,
  'front-leg':legs.front,
  torso,
  neck:tag('turned-neck',region('short-native-neck',upper,'M43 43H97V61.2H43Z'),claudeChestTurn)+chestVolume,
  'left-arm':leftArm,
  'right-arm':rightArm,
  hands:bookHand+skirtHand,
 };
 return {parts,bookHand,bookRearPalm:grip.palm,bookFingers:grip.fingers,skirtHand,bookParcel,skirtParcel:skirtHand,garmentArms:{left:garmentLeftArm,right:garmentRightArm},provenance:[
  {part:'neck/torso',source:'1000016-436',nativeBorrowing:'实际短颈、非对称锁骨胸廓轮廓及皮肤局部gradient；原默认study内衣保留在素体稿，成装由Claude自己的衬衫覆盖，未把原生内衣冒充角色服装。'},
  {part:'abdomen/pelvis',source:'1000502-406',nativeBorrowing:'保留官方腹髋和素体短裤的绘制，重新刻画薄裤口和近侧拉褶。'},
  {part:'standard legs and feet',source:'Claude same-version geometric blocks and puppet joints',nativeBorrowing:'标准稿腿足为新绘。近腿沿重心轴通过膝和踝，脚底承重；远腿以更短的投影收入近腿后方，远跟抬起，脚尖向回。',anchors:claudeStandardStance},
  {part:'standard arms and hands',source:'Role-local p02 illustration and same-version body study; native parts remain in the compatible poses',nativeBorrowing:'R11: replace long inner-arm stripes with separate shoulder caps, elbow returns and wrist planes; round the thenar and foreshorten the heel with a short transverse wrist turn. Four fingertip contacts, wrist endpoints, book transform and sleeve coverage remain fixed.',bookPlacement,skirtPlacement}

 ]};
}

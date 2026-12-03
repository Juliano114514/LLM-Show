import {path as p,line as l,group as g,clip} from '../../fashion-brushwork.mjs';
import {gptR09BodiceSurface} from './gpt-r09-surfaces.mjs';
import {gptR14ChestBinding} from './gpt-r14-material-fit.mjs';
import {gptR22ChestStructure} from './gpt-r22-chest-structure.mjs';
import {gptR25WaistCuts} from './gpt-r25-waist-cuts.mjs';

const edge='#9481a6',paper='#fffdf9';
const group=(id,s)=>g('gpt-material-'+id,s);

// Local fields belong to a particular compression or returned edge. The field
// never spans the whole garment and there is no blur or tiled texture.
export function pressurePatch(id,d,cx,cy,rx,ry,color='#b9b1c6',strength=.75){
 const key='gpt-pressure-'+id;
 return `<defs><radialGradient id="${key}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="matrix(${rx} 0 0 ${ry} ${cx} ${cy})"><stop stop-color="${color}" stop-opacity="${strength}"/><stop offset=".39" stop-color="${color}" stop-opacity="${strength*.67}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs>`+p(d,`url(#${key})`);
}

export function softGptBodice({standardTurn=false,waistCutTransform=''}={}){
 const d='M64.8 56.4C68.1 58.1 72.1 58.5 75.6 57.2L79.6 61.4C79.1 65.5 83.8 67.4 84.7 71.6C85.3 74.7 83.4 77.1 81.1 78.8C80.8 82.2 79.3 85.3 80.2 88.5C81.7 92.5 84.4 95.2 85.8 99.2C86.7 101.5 85.3 104.7 82.8 106.5C75.7 109.1 64.7 108.5 55.4 105.5C56.3 101.6 58.1 97.9 59.3 94.2C61 88.6 59 83.1 57.3 79C55.8 75.1 53.3 71.7 54.4 68.2C55.4 64.6 60.8 62.4 64.8 56.4Z';
 const hemReturn=group('rolled-bodice-hem',
  p('M55.43 104.1C63.25 106.34 73.51 108.16 81.3 105.44C83.57 104.75 85.14 103.86 85.69 102.32C85.35 104.77 84.14 105.69 82.8 106.5C75.7 109.1 64.7 108.5 55.4 105.5Z','#b6a3c7')+
  p('M55.8 103.78C63.36 105.27 73.11 107.14 81.53 104.75C83.09 104.38 84.03 103.82 85.62 102.49C84.93 104.06 83.23 105.09 81.09 105.72C72.96 108.25 62.44 106.39 55.55 104.68Z','#f7eef7')+
  l('M56.64 105.04C63.53 107.27 74.17 108.25 80.56 106.87','#9c87ad',.23));
 const lace=group('retained-bodice-lacing',
  l('M65.4 62.1C63.9 66.4 65.4 71.8 67.4 76.8C69.2 80.8 70 83.2 70.6 85.7',edge,.2)+
  l('M68.5 62.5C67 66.3 69.7 71.5 71.5 75.7C73.1 79.6 73.6 82 73.2 84.7',edge,.2)+
  [0,1,2,3,4,5].map(i=>{const y=63.3+i*3.4,x=65.1+i*.73;return l(`M${x} ${y}C${x+1} ${y+.5} ${x+3} ${y+1.9} ${x+4} ${y+2.4}M${x+3} ${y-.4}C${x+2.4} ${y+.8} ${x+1.2} ${y+2.3} ${x+.7} ${y+3.1}`,'#b5a7c3',.18)+p(`M${x-.1} ${y}q-.45-.5-.7 0q.1.6.7 0M${x+3.1} ${y-.4}q.5-.45.6.1q-.1.55-.6-.1`,'#fcf9ff',edge,.11);}).join('')+
  p('M71.1 85.7l1.3 2.4-1.2 2.5-1.1-2.4Z','#faf6ff',edge,.22));
 const collarOutline='M65.2 51.7C68.1 53.1 72.6 53.2 75.1 51.8L76.8 58.7C73.5 60.2 68.9 59.7 64.3 57.3Z';
 const collar=group('rolled-pearl-collar',p(collarOutline,'#eee3f0',edge,.32)+
  clip('gpt-r52-collar-paint',collarOutline,
   '<defs><linearGradient id="gpt-r52-collar-band" gradientUnits="userSpaceOnUse" x1="65.1" y1="55.3" x2="76" y2="55"><stop stop-color="#b6a3c8"/><stop offset=".26" stop-color="#eae0ee"/><stop offset=".65" stop-color="#fffaf6"/><stop offset="1" stop-color="#cbb8d9"/></linearGradient></defs>'+
   p('M64.21 51.59C67.22 52.37 70.38 53.65 74.97 51.72L75.87 54.68C71.76 55.87 67.72 55.43 64.6 53.98Z','#a891bc')+
   p('M64.8 53.05C68.48 54.7 72.18 54.49 75.61 53.11L76.51 57.66C73.12 59.21 69.32 58.61 64.38 56.92Z','url(#gpt-r52-collar-band)')+
   p('M64.47 56.82C68.13 57.63 71.76 58.86 76.34 57.02L77.1 58.63C73.69 60.47 68.79 59.76 64.02 57.55Z','#9c87b0')+
   p('M64.72 56.07C67.98 57.04 72.49 58.63 76.27 56.74L76.46 57.34C72.08 59.2 68.49 57.9 64.52 56.89Z','#faf3fa')+
   l('M65.71 53.69C68.8 55.06 72.25 54.76 74.92 53.73','#fffaf8',.28)+
   l('M66.79 58.03C69.65 59.08 73.49 59.55 75.42 58.44','#cdbbda',.25))+
  p('M70.62 54.67L71.58 55.44L70.75 56.49L69.88 55.69Z','#e6d7ed','#a18eb4',.18)+
  p('M70.62 54.89L71.27 55.4L70.73 55.81L70.13 55.67Z','#fff8fc'));
 const fabric=p(d,paper,edge,.44)+clip('gpt-soft-bodice-paint',d,gptR09BodiceSurface({standardTurn})+gptR14ChestBinding()+hemReturn)+clip('gpt-r22-retained-lower-lacing','M0 66.1H140V226H0Z',lace);
 return group('soft-fitted-bodice',gptR25WaistCuts(gptR22ChestStructure(fabric),d,waistCutTransform)+collar);
}


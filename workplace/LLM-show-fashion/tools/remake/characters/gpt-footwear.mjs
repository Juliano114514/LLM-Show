import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {namespace,strip} from '../../fashion-character.mjs';
import {path as p,line as l,group as g} from '../../fashion-brushwork.mjs';
import {gptRibbonKnot} from './gpt-jewels.mjs';
import {gptStandardPumpTransforms} from './gpt-standard-feet.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const sources=[];
function pearl(hex){
 const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),v=(rgb[0]*.23+rgb[1]*.65+rgb[2]*.12)/255;
 const stops=[[91,75,109],[157,137,177],[216,202,231],[255,252,255]],f=Math.min(2.999,v*3),i=Math.floor(f),t=f-i;
 return '#'+stops[i].map((n,j)=>Math.round(n+(stops[i+1][j]-n)*t).toString(16).padStart(2,'0')).join('');
}
function mother(side,omit){
 const file=path.join(root,'ai-workspace/runtime/native/shoe-physical',`1025969-${side}.svg`),bytes=fs.readFileSync(file);let n=0;
 // Product-specific tiny toe lettering gives way to GPT's sixfold ribbon.
 // The complete shoe/sole/opening curves and gradient matrices stay together.
 const content=strip(bytes.toString()).replace(/<path\b[^>]*\/?\s*>/g,m=>omit.includes(n++)?'':m).replace(/#[a-f\d]{6}/gi,pearl);
 sources.push({source:'1025969-'+side,file,sha256:crypto.createHash('sha256').update(bytes).digest('hex'),removedToeLetteringPathIndices:omit,changes:'Monotonic silver/lilac palette; original complete shoe curves and paint at scale1. Own raised ribbon emblem and small low heel return; no cloth pressurePatch on leather.'});
 return namespace(content,'gpt-r6-shoe-'+side);
}
const far=mother('415',[13,14,15,16]),near=mother('418',[24,25,26,27,28,29]);

function nearStocking(){
 const shape='M26.73 197.83C28.4 198.5 30.49 198.72 32.68 198.11C32.53 201.66 32.29 203.89 32.64 206.36L33.13 209.71C30.66 210.61 27.64 210.4 25.69 209.31C25.67 207.69 26.49 204.13 26.66 201.55C26.72 200.36 26.73 199.24 26.73 197.83Z';
 return g('gpt-r54-near-stocking-gusset',
  '<defs><linearGradient id="gpt-r54-satin-instep" gradientUnits="userSpaceOnUse" x1="25.8" y1="204" x2="33.1" y2="204.5"><stop stop-color="#d6bdcf" stop-opacity=".51"/><stop offset=".48" stop-color="#fff6f7" stop-opacity=".71"/><stop offset="1" stop-color="#e2cedd" stop-opacity=".69"/></linearGradient></defs>'+
  p(shape,'url(#gpt-r54-satin-instep)')+
  p('M26.49 197.68C28.32 198.38 30.52 198.59 32.69 197.98L32.62 199.13C30.59 199.76 28.43 199.61 26.48 198.99Z','#d0b6d5','#a890b1',.2)+
  l('M26.83 198.03C28.47 198.69 30.52 198.91 32.32 198.31','#fcf2fd',.22)+
  p('M29.53 198.27L30.31 199.11L29.55 200.14L28.77 199.19Z','#eee3f0','#a18aac',.19));
}

function nearLeather(){
 return g('gpt-r54-near-leather-throat',
  p('M25.7 208.92C27.14 209.8 28.2 209.68 29.82 210.41C30.95 209.88 32.03 210.02 33.11 209.43L33.42 210.17C32.45 210.93 31.17 210.82 29.83 211.52C28.34 210.66 27.04 210.8 25.55 209.91Z','#c4afd1')+
  l('M25.85 209.13C27.47 210.01 28.56 210.01 29.82 210.67C30.8 210.27 32.48 210.15 32.95 209.81','#fef5fe',.25)+
  p('M25.23 214.23C25.81 215.85 27.59 216.76 29.73 217.48C31.44 216.93 33.2 216.52 34.1 215.11C33.76 216.31 32.56 217.54 30.11 218.11C27.71 217.75 25.96 216.53 25.23 214.23Z','#a18cb0','none',0,'opacity=".57"')+
  l('M26.25 215.25C27.05 216.31 28.99 217.07 29.72 217.26C31.19 216.84 32.52 216.47 33.22 215.62','#fffbff',.22));
}

function farOpening(){
 return g('gpt-r54-far-quarter-and-lining',
  p('M74.08 206.08C75.72 206.73 77.77 208.43 80.02 210.01C82.62 211.86 84.76 212.2 86.68 211.04C86.18 212.4 85.76 213.28 84.3 213.07C80.19 212.53 77.59 210.2 74.01 208.11Z','#e9dbe9','none',0,'opacity=".71"')+
  l('M74.04 207.18C76.4 208.66 78.83 210.46 81.15 212.05C83.18 213.28 85.02 213.35 86.31 212.57','#a18aaf',.26));
}

function farLeather(){
 return g('gpt-r54-far-tapered-return',
  p('M73.19 210.54C73.72 211.71 76.17 212.18 78.47 212.92C82.44 214.18 84.79 216.77 89.15 216.12C90.31 215.92 91.52 215.41 92.54 214.47C92.03 215.94 90.7 216.68 89.15 216.92C84.3 217.5 82.24 214.94 78.32 214.06C75.77 213.51 73.85 212.82 73.19 210.54Z','#ad94c1','none',0,'opacity=".54"')+
  l('M74.4 210.99C75.63 211.75 77.82 212.18 79.17 212.8C82.86 214.32 84.69 216.19 88.86 215.78','#faf3fd',.27));
}
export function gptNativePumps(offsets){
 const nearKnot=gptRibbonKnot('near-shoe-ribbon',30.1,214.3,.46);
 const farKnot=gptRibbonKnot('far-shoe-ribbon',88,213.7,.39);
 const heel=p('M72.7 211.7L75.7 212.6L75.6 216.6C74.7 217 73.8 216.7 73.1 216.3Z','#b29cc3','#9580a7',.12)+p('M73.1 212.3L73.9 212.7L73.9 216.6L73.1 216.3Z','#f9f3fc');
 const assembled={left:g('gpt-compatible-near-pump',nearStocking()+near+nearLeather()+p('M27.9 214.4C29.1 213.5 31.1 213.5 32.1 214.3C31.3 215.5 29.8 215.9 28.4 215.2Z','#b19bc3')+nearKnot),right:g('gpt-compatible-far-pump',farOpening()+heel+far+farLeather()+p('M86.2 213.8C87.3 213.1 89.3 213.3 90.1 214C89.4 214.8 87.8 215 86.8 214.6Z','#b39fc4')+farKnot)};
 if(!offsets)return g('gpt-r58-tucked-far-pump',assembled.right,gptStandardPumpTransforms.far)+
  g('gpt-r58-supporting-near-pump',assembled.left,gptStandardPumpTransforms.near);
 const move=side=>{const [x,y,a]=offsets[side]||[0,0,0];return `<g data-native-shoe-binding="${side}" transform="translate(${x} ${y}) rotate(${a} 0 0)">${assembled[side]}</g>`;};
 return move('right')+move('left');
}
export const gptFootwearProvenance=()=>({sources,method:'Matched complete native white shoe1025969 serves as the leather/body construction mother, with GPT silver/lilac recoloring and own sixfold ribbon emblem. The standard near ankle wears the pearl pump, and the far pump rotates into a lifted and foreshortened lavender profile. Compatibility poses retain their target offsets.'});

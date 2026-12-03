import {path as p,line as l,group as g,clip} from '../../fashion-brushwork.mjs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {wrap} from '../../fashion-character.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
export async function gptR25WaistRegistration(torso,reference){
 async function span(svg){
  const{data,info}=await sharp(Buffer.from(wrap(svg)),{density:144}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const spans=[94,96,98].map(y=>{const xs=[];for(let x=90;x<192;x++)if(data[(y*2*info.width+x)*4+3]>192)xs.push(x/2);if(!xs.length)throw Error('Missing actual waist section');return[xs[0],xs.at(-1)];});
  return {left:spans.map(x=>x[0]).sort((a,b)=>a-b)[1],right:spans.map(x=>x[1]).sort((a,b)=>a-b)[1],rows:[94,96,98],spans};
 }
 const actual=await span(torso),base=await span(reference),scale=(actual.right-actual.left)/(base.right-base.left),offset=actual.left-scale*base.left;
 const round=x=>Math.round(x*1000)/1000;
 return {transform:`matrix(${round(scale)} 0 0 1 ${round(offset)} 0)`,scaleX:round(scale),offsetX:round(offset),actual,reference:base,method:'Only the waist cut masks, bindings and local pressure paint follow measured torso widths; body, neckline, sleeves, hip band and skirt stay in their existing stage coordinates.'};
}

// Original JPG and garment-parts front view prove the side-waist openings.
// The retained body supplies all exposed skin. The cuts stop above the old
// underwear/hip band and leave the existing waist/skirt/flower anchors intact.
export function gptR25WaistCuts(fabric,outer,transform=''){
 const key='gpt-r25-side-waist-openings';
 const place=content=>transform?`<g transform="${transform}">${content}</g>`:content;
 const left='M58.95 89.05C59.65 93.45 61.15 96.9 62.7 99.4C60.55 99.92 58.65 100.78 56.8 101.7L49 101.7V88.4Z';
 const right='M79.8 89.15C78.8 93.3 78.65 97.2 78.1 99.6C80.2 99.8 82.65 100.75 85.15 101.9L91 101.9V88.3Z';
 const pressure=
  p('M61.3 96C62.9 96.2 64.4 95.5 65.9 94.9C64.5 95.9 63.15 96.8 61.65 96.6Z','#bea3d0')+
  l('M62 96.05C63.35 95.9 64.2 95.45 64.95 95.1','#fff8ff',.18)+
  p('M78.8 96.1C77.5 95.9 76.45 94.65 75.4 93.8C77.05 94.4 78.15 94.85 78.95 95.4Z','#b497c8')+
  l('M78.35 95.9C77.45 95.55 76.7 94.85 76.15 94.3','#fff7ff',.18)+
  p('M62.7 99.4C64.15 100 65.25 100.3 66.1 100.65C64.85 100.8 63.65 100.3 62.7 99.4Z','#b69ac9')+
  p('M78.1 99.6C76.65 100.05 75.35 100.65 74.3 101C75.95 101.3 77.15 100.75 78.1 99.6Z','#c3a9d6');
 const bindings=
  // Short warm contact shadows lie on the exposed side, under the binding.
  l('M59.05 90C59.7 93.75 61.1 97.1 62.3 99.25C60.2 99.8 58.6 100.6 57.15 101.35','#b98a79',.42,'opacity=".45"')+
  l('M79.35 90.1C78.5 93.3 78.2 97.05 77.8 99.65C80.15 100 82.1 100.65 84.5 101.75','#bc8d7e',.42,'opacity=".43"')+
  p('M58.95 89.05C59.65 93.45 61.15 96.9 62.7 99.4C60.55 99.92 58.65 100.78 56.8 101.7L57.12 102.14C59.3 101 61.1 100.35 63.5 99.7C61.7 96.7 60.05 92.8 59.45 88.8Z','#e7d8ef','#9d80b0',.17)+
  p('M79.8 89.15C78.8 93.3 78.65 97.2 78.1 99.6C80.2 99.8 82.65 100.75 85.15 101.9L84.9 102.32C82.25 101.15 79.95 100.4 77.45 100.13C78.1 96.8 78.25 93.1 79.3 88.95Z','#e3d3ed','#9677aa',.17)+
  l('M59.48 90.15C60.15 93.7 61.5 96.9 62.95 99.3M62.5 99.95C60.65 100.45 59.05 101.1 57.65 101.77','#fff9ff',.19)+
  l('M79.12 90.25C78.45 93.15 78.2 96.4 77.85 99.4M78.2 100.04C80.3 100.3 82.35 101.08 84.2 101.83','#fff7ff',.19);
 return g(key,
  `<defs><mask id="${key}-cuts" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226" style="mask-type:luminance"><path d="M0 0H140V226H0Z" fill="white"/>${place(`<path d="${left} ${right}" fill="black"/>`)}</mask></defs>`+
  `<g mask="url(#${key}-cuts)">${fabric+place(pressure)}</g>`+
  clip(key+'-retained-garment',outer,place(bindings)));
}

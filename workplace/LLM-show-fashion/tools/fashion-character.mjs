import fs from 'node:fs/promises';
import path from 'node:path';
import {hair} from './fashion-head.mjs';
import {makeFeatures} from './fashion-face.mjs';
import {clothes} from './fashion-clothes.mjs';
import {accessories} from './fashion-accessories.mjs';
import {hands,handCutouts} from './fashion-hands.mjs';

export const characters=[
  {id:'gpt',name:'GPT',ref:'03',ink:'#817492',dark:'#625873',mid:'#d6cfe4',light:'#e8e1f1',white:'#fffdfc',metal:'#b9b3cb'},
  {id:'deepseek',name:'DeepSeek',ref:'00',ink:'#293754',dark:'#233153',mid:'#42689c',light:'#b1d4ee',white:'#faf9ff',metal:'#c9b084'},
  {id:'claude',name:'Claude',ref:'02',ink:'#60443c',dark:'#3d3030',mid:'#cb8248',light:'#efd1a5',white:'#fff5e5',metal:'#b99558'},
  {id:'grok',name:'Grok',ref:'07',ink:'#292331',dark:'#24212b',mid:'#564152',light:'#bc9caf',white:'#fff7ef',metal:'#c6a36b'},
  {id:'qwen',name:'Qwen',ref:'12',ink:'#383a64',dark:'#303459',mid:'#657cb4',light:'#c5d5ee',white:'#f9f7ff',metal:'#c0a37b'},
  {id:'gemini',name:'Gemini',ref:'04',ink:'#3c315d',dark:'#343155',mid:'#7f76bc',light:'#d4b9eb',white:'#fff5ff',metal:'#ceaf85'},
  {id:'glm',name:'GLM',ref:'06',ink:'#20212d',dark:'#202531',mid:'#48536d',light:'#bec5d3',white:'#f8f7fb',metal:'#aeb7c9'},
];
export const order=['back','back-hair','body','shoes','bottom','top','face','features','front-hair','headwear','hands','prop','fingers','effect'];
export const originals=[['1000013','402'],['1000018','406'],['1000016','436'],['1000017','448'],['1000012','450'],['1000014','451'],['1000020','461'],['1000011','465'],['1000019','469'],['1000015','473'],['1000013','482']];
export const wrap=inner=>`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:ffdec="https://www.free-decompiler.com/flash" width="140" height="226" viewBox="0 0 140 226">${inner}</svg>`;
export const strip=svg=>svg.replace(/^[\s\S]*?<svg\b[^>]*>/,'').replace(/<\/svg>\s*$/,'');
export function namespace(inner,prefix){
  for(const id of new Set([...inner.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])))inner=inner.replaceAll(`id="${id}"`,`id="${prefix}-${id}"`).replaceAll(`url(#${id})`,`url(#${prefix}-${id})`).replaceAll(`href="#${id}"`,`href="#${prefix}-${id}"`);
  return inner;
}
export async function readBase(repo){
  const base={};
  for(const [item,layer] of originals)base[layer]=namespace(strip(await fs.readFile(path.join(repo,`qq-show-fashion/fashion/extracted/${item}-${layer}.swf/frames/1.svg`),'utf8')),`base-${layer}`);
  return base;
}
export async function composeStanding({t,base,repo,nativeRepo=repo}){
  const id=t.id,h=await hair(id,{repo:nativeRepo}),dress=clothes(id,t),a=accessories(id,t),q=hands(id);
  const arms=`<defs><mask id="source-hands-removed" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><path d="M0 0H140V226H0Z" fill="white"/><path d="${handCutouts}" fill="black"/></mask></defs><g mask="url(#source-hands-removed)">${base['448']}</g>`;
  const legs=`<defs><clipPath id="legs-above-footwear"><path d="M0 0H140V198H0Z"/></clipPath></defs><g clip-path="url(#legs-above-footwear)">${base['406']}</g>`;
  return {back:a.back,'back-hair':h.backHair,body:legs+base['436']+(q.arms||arms),shoes:dress.shoes,bottom:dress.bottom,top:dress.top,face:base['450']+base['451']+base['465'],features:await makeFeatures(id,{repo,baseEyes:base['469']}),'front-hair':h.frontHair,headwear:a.headwear,hands:q.hands,prop:a.prop,fingers:q.grip,effect:a.effect};
}

import fs from 'node:fs';
import crypto from 'node:crypto';
import {strip,namespace} from '../../fashion-character.mjs';
import {deepseekOuterCurls,deepseekUpperCurl} from './deepseek-outer-curls.mjs';
import {rightLongFibreVolume} from './deepseek-long-fibres.mjs';

// Complete source curls retain their outer curves and the small, interrupted
// internal strokes together. Semantic cuts are buried underneath an upper fall.
const sources=new Map(),placements=[];
function blue(hex){
 const a=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
 const v=Math.min(1,(a[0]*.23+a[1]*.65+a[2]*.12)/205),stops=[[21,38,63],[40,65,97],[65,100,141],[100,141,178],[151,190,215]];
 const q=Math.min(3.999,v*4),i=Math.floor(q),t=q-i;
 return '#'+stops[i].map((n,j)=>Math.round(n+(stops[i+1][j]-n)*t).toString(16).padStart(2,'0')).join('');
}
function source(id){
 if(!sources.has(id)){
  const file=new URL(`../../../../../qq-show-fashion/fashion/extracted/${id}.swf/frames/1.svg`,import.meta.url),bytes=fs.readFileSync(file);
  sources.set(id,{raw:strip(bytes.toString()).replace(/#[a-f\d]{6}/gi,blue),source:`qq-show-fashion/fashion/extracted/${id}.swf/frames/1.svg`,sha256:crypto.createHash('sha256').update(bytes).digest('hex')});
 }
 return sources.get(id).raw;
}
function part(id,name,d,transform=''){
 placements.push({source:id,name,selector:d||'complete original component',rigidTransform:transform||'identity',scale:1});
 const fibreSide=name==='left-middle-fall'?'left':name==='left-broad-middle-wave'||name==='right-long-fall'?'right':null;
 const original=source(id),alpha='ds-r70-native-alpha-'+name;
 const fibrePaint=name==='right-long-fall'?rightLongFibreVolume():fibreSide?longFallFibrePlanes(fibreSide):'';
 const fibres=fibrePaint?`<defs><mask id="${alpha}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226" style="mask-type:alpha">${namespace(original,'ds-r70-alpha-paint-'+name)}</mask></defs><g mask="url(#${alpha})">${fibrePaint}</g>`:'';
 const raw=namespace(original+fibres,'ds-r6-'+name),clip='ds-r6-cut-'+name;
 return `<g data-native-derived-hair="${name}"${transform?` transform="${transform}"`:''}>${d?`<defs><clipPath id="${clip}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${clip})">${raw}</g>`:raw}</g>`;
}
function longFallFibrePlanes(side){
 // R10: studied exact 1026875 p4.s8 and 1014731 p14.s0. Break the
 // longest reflected planes into unequal rooted bundles before the entire
 // fall receives its established rigid placement and semantic boundary.
 const P=(d,c)=>`<path d="${d}" fill="${c}"/>`;
 const T=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
 const left=
 P('M53.71 55.69C52.98 64.1 46.91 71.07 44.85 79.39C42.88 87.2 45.49 92.04 48.36 96.12C44.23 93.05 41.89 87.76 43.57 80.17C45.61 71.27 51.11 64.63 53.71 55.69Z','#2a4262')+
 P('M50.91 64.25C49.42 71.14 45.87 77.55 45.7 82.35C45.46 87.13 47.86 90.45 49.6 93.43C47.08 91.93 44.2 87.93 44.57 83.43C44.79 77.56 48.28 70.84 50.91 64.25Z','#7a9fbc')+
 P('M53.72 66.51C52.69 73.78 49.07 80.86 49.22 85.88C49.42 90.72 52.17 94.61 51.07 99.37C50.49 102.17 48.82 105.4 46.94 107.59C48.46 103.64 49.91 100.77 49.54 97.11C49.14 92.79 46.55 89.7 47.2 84.49C47.96 78.5 51.65 72.24 53.72 66.51Z','#263e5d')+
 P('M53.12 75.24C51.91 80.47 51.19 85.06 52.4 88.51C53.81 92.24 54.51 95.77 53.04 99.15C52.06 101.57 50.56 103.87 48.9 105.73C49.94 102.29 52.1 98.44 51.82 95.43C51.6 91.78 49.71 88.51 50.18 85.14C50.51 82.16 51.57 78.14 53.12 75.24Z','#4b7195')+
 P('M51.73 79.93C50.94 83.55 51.12 85.73 51.98 88.07C52.84 90.28 53.25 92.12 53.22 93.71C52.37 91.94 51.14 90.09 50.66 87.71C50.11 85.25 50.57 82.54 51.73 79.93Z','#8ca9c2')+
 P('M46.07 92.04C47.91 96.32 47.44 100.29 45.91 103.03C44.69 105.31 42.77 107.22 40.91 108.32C43.18 105.75 44.95 102.8 45.52 100.44C46.03 98.23 45.85 95.07 46.07 92.04Z','#324c6d')+
 T('M52.36 61.86Q50.82 67.64 48.99 70.72M46.13 77.65Q44.59 82.46 45.44 85.91M46.78 89.01Q47.81 91.03 48.91 92.43M52.63 80.87Q52.05 83.41 52.33 85.07M52.61 96.57Q52.2 99.26 50.78 101.43M45.44 102.23Q44.25 104.87 42.76 106.46','#b2c6d4',.1)+
 T('M49.52 76.93Q48.22 80.68 48.21 83.12M48.81 88.54Q49.56 90.93 50.02 92.47M47.88 97.26Q48.18 100.17 47.07 102.41','#6487a8',.15);
 const right=
 P('M88.06 57.51C91.76 65.28 95.13 73.31 94.48 80.89C93.94 87.52 89.54 93.97 86.12 98.64C88.91 92.45 91.87 87.17 92.29 81.71C92.81 74.83 90.62 66.32 88.06 57.51Z','#294362')+
 P('M92.53 68.74C96.13 75.52 96.25 81.38 94.43 86.31C93.08 89.9 91.3 92.75 89.74 94.63C90.65 91.27 92.77 87.97 93.59 84.72C94.67 80.44 94.13 75.2 92.53 68.74Z','#799ab6')+
 P('M88.83 73.36C90.09 78.37 90.1 82.72 88.49 86.81C87.01 90.47 84.55 94.42 84.34 97.92C83.73 94.7 85.67 90.5 86.81 87.5C88.42 83.43 88.57 79.42 88.83 73.36Z','#253d5c')+
 P('M95.61 83.57C95.67 89.13 93.25 93.38 91.68 96.58C90.49 98.98 90.46 102.32 91.05 104.82C89.31 102.6 88.83 99.18 90.13 96.25C91.63 92.76 94.49 88.56 95.61 83.57Z','#38597c')+
 P('M95.37 91.48C94.24 95.63 92.86 98.59 93.39 101.68C93.61 103.45 94.42 104.8 95.21 105.39C93.29 105.06 91.5 102.84 91.86 100.1C92.22 97.23 93.84 94.08 95.37 91.48Z','#668aaa')+
 T('M90.01 61.95Q91.64 66.49 92.47 70.61M94.73 77.66Q95.34 81.31 94.49 84.48M93.73 87.06Q92.85 89.27 91.91 90.76M94.1 95.8Q93.04 98.46 93.22 100.59M93.85 103.15Q94.36 104.36 95.06 104.88','#b1c4d3',.1)+
 T('M89.04 79.88Q89.19 83.72 87.8 87.02M86.7 90.07Q85.66 92.11 85.24 94.17M91.37 96.76Q90.31 99.35 90.81 101.65','#6f91af',.16);
 return `<g data-component="deepseek-r10-${side}-unequal-long-bundles">${side==='left'?left:right}</g>`;
}
function staggerHipReflection(markup){
 // The shifted native lock contributes parallel light strokes beside the
 // authored hooks. Compress its light range before painting the short planes.
 const shade=[47,68,95];
 const softened=markup.replace(/#[a-f\d]{6}/gi,hex=>{
  const channels=[1,3,5].map(index=>parseInt(hex.slice(index,index+2),16));
  const strength=Math.min(.36,Math.max(0,(channels[2]-136)/195));
  if(!strength||channels[2]-channels[0]<20)return hex;
  return '#'+channels.map((channel,index)=>Math.round(channel+(shade[index]-channel)*strength).toString(16).padStart(2,'0')).join('');
 });
 return softened+`<g data-component="deepseek-hip-middle-reflection">
  <path d="M41.15 85.28C41.21 89.7 39.55 94.35 37.03 97.42C36.17 98.36 35.19 99.22 34.14 99.81C36.01 96.84 36.9 95.52 38.13 92.78C39.15 90.41 40.09 87.77 41.15 85.28Z" fill="#2b4262"/>
  <path d="M34.87 91.68C33.04 93.72 31.39 95.28 29.38 96.52C30.61 95.09 32.32 93.3 34.87 91.68ZM28.26 100.24C26.87 101.75 26.18 103.27 26.09 105.43C25.56 104.23 26.01 102.59 28.26 100.24Z" fill="#809db9"/>
  <path d="M34.69 99.72C33.92 101.88 32.32 104.03 31.39 105.38C31.5 103.84 32.93 101.45 34.69 99.72ZM30.4 108.64C29.87 110.08 29.71 111.43 30 112.54C28.95 111.95 29.53 109.77 30.4 108.64ZM27.46 119.07Q27.05 120.59 26.15 121.54Q26.51 120.4 27.46 119.07Z" fill="#637f9f"/>
  <path d="M33.2 93.96Q31.41 96.03 30.62 96.74M26.39 102.85Q25.94 104.4 26.06 105.47M28.93 114.63Q28.57 116.25 28.83 117.12" fill="none" stroke="#a1b5ca" stroke-width=".13" stroke-linecap="round"/>
 </g>`;
}
function leftSideTurns(){
 // The native falls cover the roots. The upper lock turns away from the body
 // at the elbow, and the lower lock hangs before closing beside the skirt.
 return `<g data-component="deepseek-remake-left-side-turns"><defs>
  <mask id="ds-r09-separated-left-curls" maskUnits="userSpaceOnUse" x="7" y="84" width="36" height="62"><path d="M7 84H43V146H7Z" fill="#fff"/>
   <path d="M32.97 98.16C28.41 102.33 20.51 105.45 15.65 109.71C12.34 112.57 11.68 115.45 13.72 117.65C15.24 119.07 18.12 118.43 21.37 116.27L21.74 117.13C18.1 119.92 14.73 120.03 13 118.11C10.58 116 11.08 112.96 14.65 109.6C20 105.13 27.83 102.2 32.97 98.16Z" fill="#000"/>
   <path d="M36.62 108.03C36.03 114.64 31.74 120.6 28.56 125.91C25.74 130.6 24.69 134.42 26.92 137.6C28.65 140.03 32.15 140.97 34.71 138.52C35.6 137.51 35.31 135.96 34.02 134.07L34.69 133.4C36.56 135.41 36.78 137.82 35.32 139.4C32.47 142.66 28.38 140.72 26.31 138.15C23.64 134.95 25.11 130.13 27.78 125.6C31.16 120 35.1 114.63 36.62 108.03Z" fill="#000"/>
  </mask>
  <linearGradient id="ds-side-wave-upper" gradientUnits="userSpaceOnUse" x1="17" y1="94" x2="26" y2="111"><stop stop-color="#29405f"/><stop offset=".38" stop-color="#4d6f92"/><stop offset=".67" stop-color="#405f82"/><stop offset="1" stop-color="#263d5c"/></linearGradient>
  <linearGradient id="ds-side-wave-lower" gradientUnits="userSpaceOnUse" x1="26" y1="118" x2="35" y2="124"><stop stop-color="#273f61"/><stop offset=".35" stop-color="#3e5b7f"/><stop offset=".66" stop-color="#406184"/><stop offset="1" stop-color="#253a5b"/></linearGradient>
 </defs><g mask="url(#ds-r09-separated-left-curls)">
 <path d="M38.66 86.12C39.13 94.32 33.99 99.97 27.68 103.76C23.04 106.55 18.38 108.46 15.67 111.12C13.12 113.8 12.83 116.48 14.85 117.94C16.72 119.34 19.2 118.61 20.77 117.01C20.1 119.56 17.53 121.47 14.47 120.89C11.62 120.46 9.77 118.73 10.19 115.69C10.52 111.79 13.71 108.88 19.5 105.54C26.58 101.51 32.42 96.95 33.48 90.65Z" fill="url(#ds-side-wave-upper)" stroke="#293d5d" stroke-width=".23" stroke-linejoin="round"/>
 <path d="M37.59 89.7C37.14 96.21 32.7 100.62 27.2 103.8C22.91 106.28 18.14 108.5 15.67 111.12C13.46 113.28 12.9 116.56 14.85 117.94C16.77 119.33 19.27 118.55 20.77 117.01C19.81 119.39 17.25 120.35 14.86 119.68C12.3 119.11 11.55 116.48 12.36 114.05C13.66 109.84 17.5 107.61 22.78 104.56C28.99 101.15 34.28 98.25 37.59 89.7Z" fill="#263d5e"/>
 <path d="M36.71 88.75C36.42 92.92 34.49 95.89 31.7 98.31C32.74 97.61 34.07 96.77 34.76 95.77C37.03 92.89 37.58 90.84 38.24 87.19Z" fill="#223955"/>
 <path d="M31.09 98.83Q30.15 100.12 28.55 101.01Q29.17 100.07 31.09 98.83ZM18.89 106.72C17.79 107.57 16.98 108.03 15.92 108.62C16.67 107.65 17.64 107.07 18.89 106.72ZM11.61 114.75Q11.4 115.41 11.49 116.14Q11.06 115.68 11.61 114.75Z" fill="#81a0bf"/>
 <path d="M32.96 100.11C30.33 105.63 24.44 110.28 22.7 115.86C21.89 118.66 22.27 122.13 20.29 124.9C18.87 126.85 15.97 127.4 14.45 125.86C16.5 126.2 18.46 125.62 19.48 123.78C21.01 120.97 20.39 118.02 21.18 115.41C22.97 109.71 28.81 105.29 31.16 101.13Z" fill="#3c5b7d" stroke="#283f60" stroke-width=".16" stroke-linejoin="round"/>
 <path d="M27.94 107.33Q25.06 110.12 24.04 112.77M21.65 119.21Q21.6 121.36 20.81 123M18.09 125.42Q16.91 126.16 15.49 126.07" fill="none" stroke="#82a2bf" stroke-width=".17" stroke-linecap="round"/>
 <path d="M36.4 99.62C42.23 107.92 37.83 117.31 32.12 124.93C28.14 130.04 25.48 133.59 26.85 137.09C27.68 139.34 30.98 140.57 33.56 139.1C35.88 137.74 35.69 135.4 34.25 134.23C36.72 134.85 37.48 137.82 35.72 140.21C33.74 143.02 29.7 143.39 26.76 141.68C23.59 139.86 22.55 136.35 23.61 132.4C24.87 127.76 28.54 123.29 31.49 118.76C34.35 114.32 36.08 108.92 33.9 105.16Z" fill="url(#ds-side-wave-lower)" stroke="#2a3e5c" stroke-width=".23" stroke-linejoin="round"/>
 <path d="M34.79 115.92C34.09 119.43 31.1 123.54 28.8 126.82C26.17 130.56 24.86 134.86 26.66 137.41C23.99 135.75 24.32 131.98 26.55 128.18C29.15 123.82 33.26 118.99 34.79 115.92Z" fill="#273d59"/>
 <path d="M36.46 101.26C37.72 106.39 36.11 110.65 34.86 113.58C35.91 112.72 36.62 111.47 37.1 109.66C38.05 106.29 37.66 103.55 36.46 101.26Z" fill="#233958"/>
 <path d="M34.22 117.44Q33.67 119.13 32.38 120.98Q32.7 119.31 34.22 117.44ZM29.19 125.03Q28.26 126.63 27.27 128.1Q27.62 126.66 29.19 125.03ZM25.94 132.05Q25.55 133.27 25.67 134.36Q25.16 133.7 25.94 132.05Z" fill="#7292b0"/>
 <path d="M26.66 137.41C28.23 140.4 31.53 141.21 34.17 140.01C35.69 139.31 36.09 138.23 36.18 137.13C36.72 139.48 34.51 141.51 31.91 141.76C28.83 142.03 27.25 140.31 26.66 137.41Z" fill="#243752"/>
 <path d="M27.53 137.96Q28.63 139.35 30.29 139.71Q28.69 140 27.53 137.96ZM32.47 140.39Q34.36 140.02 35.16 138.8Q34.78 140.29 32.47 140.39Z" fill="#829db9"/>
 <path d="M33.3 104.43C34.6 110.83 30.1 116.35 26.95 120.43C24.63 123.29 22.12 126.44 21.14 129.57C21.36 126.22 24 122.68 26.12 119.51C29.5 114.56 31.7 109.77 31.96 106.72Z" fill="#365475"/>
 <path d="M32.65 98.63Q31.91 100.16 30.93 100.84M21.21 107.06Q20.24 107.55 19.47 108.2M13.31 112.43Q12.69 113.62 12.61 114.27M35.45 110.7Q35.18 112.2 34.76 113.44M30.41 122.82Q29.36 124.48 28.58 125.49M25.14 133.82Q25.15 134.77 25.38 135.52" fill="none" stroke="#7795b3" stroke-width=".145" stroke-linecap="round"/>
 ${leftCurlVolume()}</g></g>`;
}
function leftCurlVolume(){
 // Visually studied 1014731-482 p3.s2/p14.s0 and 1026875-482 p6.s0,
 // p12.s0. These are new pressure/return paintings inside our unchanged
 // complete locks, not transplanted closed native colour islands.
 const upper='M38.66 86.12C39.13 94.32 33.99 99.97 27.68 103.76C23.04 106.55 18.38 108.46 15.67 111.12C13.12 113.8 12.83 116.48 14.85 117.94C16.72 119.34 19.2 118.61 20.77 117.01C20.1 119.56 17.53 121.47 14.47 120.89C11.62 120.46 9.77 118.73 10.19 115.69C10.52 111.79 13.71 108.88 19.5 105.54C26.58 101.51 32.42 96.95 33.48 90.65Z';
 const lower='M36.4 99.62C42.23 107.92 37.83 117.31 32.12 124.93C28.14 130.04 25.48 133.59 26.85 137.09C27.68 139.34 30.98 140.57 33.56 139.1C35.88 137.74 35.69 135.4 34.25 134.23C36.72 134.85 37.48 137.82 35.72 140.21C33.74 143.02 29.7 143.39 26.76 141.68C23.59 139.86 22.55 136.35 23.61 132.4C24.87 127.76 28.54 123.29 31.49 118.76C34.35 114.32 36.08 108.92 33.9 105.16Z';
 return `<g data-component="deepseek-r07-rooted-curl-planes"><defs>
  <clipPath id="ds-r07-upper-lock"><path d="${upper}"/></clipPath>
  <clipPath id="ds-r07-lower-lock"><path d="${lower}"/></clipPath>
  <linearGradient id="ds-r07-upper-volume" gradientUnits="userSpaceOnUse" x1="16" y1="106" x2="25" y2="115"><stop stop-color="#2a4264"/><stop offset=".36" stop-color="#547b9f"/><stop offset=".62" stop-color="#46688b"/><stop offset="1" stop-color="#263d5c"/></linearGradient>
  <linearGradient id="ds-r07-lower-volume" gradientUnits="userSpaceOnUse" x1="25" y1="121" x2="34" y2="129"><stop stop-color="#273f61"/><stop offset=".42" stop-color="#56789b"/><stop offset=".72" stop-color="#3e5f84"/><stop offset="1" stop-color="#263d5b"/></linearGradient>
  <linearGradient id="ds-r07-angled-reflection" gradientUnits="userSpaceOnUse" x1="13" y1="113" x2="29" y2="102"><stop stop-color="#567c9e"/><stop offset=".45" stop-color="#8caac2"/><stop offset="1" stop-color="#6288aa"/></linearGradient>
 </defs>
 <g clip-path="url(#ds-r07-upper-lock)">
  <path d="${upper}" fill="url(#ds-r07-upper-volume)"/>
  <path d="M37.73 87.76C38.29 94.02 34.16 99.3 28.26 103.14C22.78 106.74 19.81 107.58 16.58 110.43C14.11 112.71 13.03 115.38 14.85 117.94C11.65 116.46 12.47 112.98 14.49 110.52C18.17 106.54 23.61 104.69 28.07 101.62C32.45 98.56 35.22 94.88 35.67 90.12Z" fill="#294361"/>
  <path d="M35.58 92.62C33.75 97.95 28.84 101.87 23.67 104.48C18.72 107.03 14.79 109.57 13.14 113.06C12.34 114.93 12.44 116.55 13.5 117.58C11.91 116.79 11.42 115.55 12.06 113.51C13.06 110.09 16.46 107.24 20.74 104.7C27.46 100.6 32.97 97.73 35.58 92.62Z" fill="url(#ds-r07-angled-reflection)"/>
  <path d="M28.48 102.42C26.36 104.47 23.08 106.05 20.18 107.69C22.32 105.8 25.76 104.15 28.48 102.42ZM15.04 112.03C13.93 113.81 13.73 115.43 14.41 116.77C13.17 116.25 13.43 113.87 15.04 112.03Z" fill="#9bb3c9"/>
  <path d="M10.84 115.25C10.69 117.94 12.31 119.43 14.74 119.62C17.25 119.83 19.02 118.71 20.77 117.01C19.93 119.12 17.38 120.98 14.47 120.89C11.7 120.65 9.88 118.59 10.84 115.25Z" fill="#243853"/>
  <path d="M14.36 119.04C16.76 119.57 18.51 118.59 19.52 117.83C18.68 119.25 17.34 119.84 16.21 119.77ZM17.2 120.02Q18.31 119.6 19.02 119.02Q18.14 120.17 17.2 120.02Z" fill="#6d91b0"/>
  <path d="M34.59 92.34Q33.93 94.61 32.29 96.51M30.96 98.52Q28.62 100.68 26.13 102.12M23.87 103.6Q21.78 104.83 20.06 105.73M17.46 107.43Q15.94 108.54 15.03 109.65M12.27 113.13Q11.62 114.71 11.93 115.95" fill="none" stroke="#b0c3d2" stroke-width=".115" stroke-linecap="round"/>
  <path d="M33.41 97.69Q31.77 100.61 28.87 102.74M18.37 108.97Q16.41 110.23 15.75 111.38M14.69 118.14Q16.18 118.78 17.28 118.18" fill="none" stroke="#547a9b" stroke-width=".18" stroke-linecap="round"/>
 </g>
 <g clip-path="url(#ds-r07-lower-lock)">
  <path d="${lower}" fill="url(#ds-r07-lower-volume)"/>
  <path d="M35.55 102.04C39.17 109.25 35.24 117.56 30.36 124.44C27.18 128.9 24.82 133.16 26.2 136.63C23.9 134.26 24.53 130.12 26.94 126.14C30.31 120.73 34.8 115.03 35.23 109.86C35.49 106.98 34.79 105.19 35.55 102.04Z" fill="#263d59"/>
  <path d="M37.06 105.08C38.53 110.24 35.52 116.62 31.67 121.96C29.27 125.22 26.51 128.26 25.36 131.82C25.79 127.71 28.22 124.38 30.37 121.13C33.52 116.59 36.32 110.41 37.06 105.08Z" fill="#6c91b0"/>
  <path d="M32.39 120.51C30.87 123.66 28.68 126.18 27.09 128.7C27.82 125.94 30.18 122.83 32.39 120.51ZM25.51 133.13Q25.12 135.13 26.05 136.56Q24.58 135.61 25.51 133.13Z" fill="#a1b9cd"/>
  <path d="M26.01 135.89C26.72 139.08 29.87 140.63 33.16 139.38C35.22 138.69 35.9 136.79 34.25 134.23C36.87 135.32 37.13 138.31 35.72 140.21C33.28 143.41 28.16 142.91 25.95 140.83C23.99 138.89 23.37 136.9 24.23 134.34C24.14 136.33 24.85 137.35 26.01 135.89Z" fill="#263a56"/>
  <path d="M26.65 137.21C28.52 139.45 30.81 140.09 33.56 139.1C31.62 141.11 28.2 140.62 26.65 137.21ZM34.33 140.17Q35.48 139.32 35.85 138.07Q36.13 139.79 34.33 140.17Z" fill="#7b9ab7"/>
  <path d="M36.92 108.84Q36.57 110.78 35.86 112.49M34.83 115.05Q33.81 117.26 32.8 118.62M30.88 122.64Q29.55 124.33 28.6 125.86M26.9 128.96Q25.88 130.96 25.56 132.11M27.76 139.07Q28.87 139.82 30.29 139.94" fill="none" stroke="#b3c6d5" stroke-width=".105" stroke-linecap="round"/>
  <path d="M31.85 125.54Q29.65 128.82 28.97 131.1M26.12 136.51Q26.42 138.41 27.59 139.2M31.09 141.21Q33.31 141.31 34.67 140.33" fill="none" stroke="#476987" stroke-width=".17" stroke-linecap="round"/>
 </g></g>`;
}
function crownPartReturn(){
 // A shallow under-layer covers the view of a taller native rear crown.
 // The return falls behind the flyaway stem and underneath the fringe groups.
 return `<g data-component="deepseek-crown-part-return"><defs>
  <linearGradient id="ds-crown-part-return" gradientUnits="userSpaceOnUse" x1="57" y1="24" x2="82" y2="16"><stop stop-color="#314c71"/><stop offset=".46" stop-color="#436287"/><stop offset=".69" stop-color="#426389"/><stop offset="1" stop-color="#304b70"/></linearGradient>
 </defs>
 <path d="M54.48 31.63C55.16 28.09 56.92 24.7 58.81 22.43C60.07 20.74 61.21 19.28 62.46 18.4C64.4 16.92 67.65 15.91 70.57 15.7C73.45 15.46 76.14 15.94 78.21 17.5C80.69 19.27 82.53 21.98 83.85 25.19C84.79 27.47 85.28 29.41 85.64 32.14C83.71 30.55 81.58 29.21 78.96 27.88C75.2 25.85 70.47 25.1 66.74 25.48C62.74 25.71 58.22 28.21 54.48 31.63Z" fill="url(#ds-crown-part-return)" stroke="#283d5b" stroke-width=".18" stroke-linejoin="round"/>
 <path d="M59.15 22.52C62.18 18.58 66.21 16.81 70.18 16.41C68.98 17.12 67.85 18.24 67.08 19.55C65.3 19.46 62.94 20.71 59.15 22.52Z" fill="#54769a"/>
 <path d="M70.09 16.41C73.57 16.33 76.01 16.8 78.11 18.64C75.54 17.76 73.28 17.68 71.44 18.65C70.6 19.11 70.02 19.56 69.46 20.7C69.16 19.12 69.5 17.62 70.09 16.41Z" fill="#2a4466"/>
 <path d="M72.07 18.88C75.23 18.76 78.76 20.38 81.06 22.85C78.31 21.59 75.8 21.3 73.04 21.99C73.57 21.01 72.87 19.76 72.07 18.88Z" fill="#527499"/>
 <path d="M61.84 19.57Q64.64 17.73 66.83 17.21M71.23 17.01Q73.82 16.83 75.9 17.68M78.7 18.89Q79.98 19.8 80.76 21.05" fill="none" stroke="#7291ae" stroke-width=".14" stroke-linecap="round"/>
 </g>`;
}
function referenceFringe(){
 const paint=(d,fill,stroke='none',width=.2)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const threads=(d,color,width=.13)=>paint(d,'none',color,width);
 const outer='#283d60',valley='#324d70',middle='#4a6d95',sheen='#7094b8';
 const roots='M52.96 35.36C53.38 29.95 56.55 25.56 61.91 23.17C65.96 21.3 71.75 21.26 76.07 23.02C81.93 25.43 85.95 30.12 86.8 35.91C87.68 41.05 85.45 45.2 83.42 47.23C81.95 49.17 81.17 51.07 81.29 53.76C79.87 52.41 79.64 49.99 80.52 47.27C81.42 45.67 82.28 44.03 82.84 42.21C81.55 44.73 79.67 45.75 76.53 45.76C79.78 44.58 80.72 42.71 80.13 40C79.61 37.62 77.43 34.87 74.97 33.65C71.65 31.88 65.51 32.47 61.94 35.97C60.3 37.67 59.37 40.54 60.17 42.9C60.66 44.33 61.88 45.4 63.28 45.89C60.98 46.11 58.62 44.99 57.31 42.92C57.54 46.14 59.13 48.1 61.11 49.18C59.28 49.35 57.92 48.65 56.84 47.65C57.34 49.82 58.18 51.22 59.61 53.09C57.56 52.24 56.2 50.34 55.36 47.89C52.9 44.54 52.34 39.48 52.96 35.36Z';
 const left='M64.54 22.6C60.98 23.48 57.14 26.04 55.45 30.05C53.92 33.47 53.63 37.73 54.56 41.25C55.58 45.54 57.99 48.79 61.11 49.18C59.26 48.2 57.85 45.99 57.54 43.19C58.99 45.06 60.96 46.02 63.28 45.89C61.83 45.19 60.56 43.99 60.18 42.21C59.42 38.04 62.43 34.64 63.16 30.43C63.45 27.86 63.96 25.02 64.54 22.6Z';
 const right='M68.11 22.41C72.52 21.93 78.13 23.64 81.97 27.61C85.3 30.67 86.58 35.25 85.97 39.75C85.42 43.97 82.86 47.02 79.73 48.23C81.43 46.97 82.59 45.47 82.84 42.21C81.38 44.5 79.17 45.97 76.53 45.76C79.6 44.58 80.32 42.61 79.91 40.71C79.42 37.79 77.46 35.04 75.26 32.97C72.7 30.84 70.59 26.84 68.11 22.41Z';
 const center='M63.03 23.22C64.73 22.28 66.08 22.04 67.49 22.12C69.47 23.28 70.66 25.26 71.63 27.56C72.35 29.23 72.4 30.43 73.03 31.96C72.28 31.88 71.57 31.38 71.06 30.83C71.75 33.03 71.52 34.38 70.94 35.31C71.11 36.17 71.53 36.46 71.86 36.62C71.03 36.81 70.53 36.66 69.97 36.32C68.62 37.92 67.21 38.53 65.85 38.49C66.73 38.01 67.12 37.5 67.24 36.71C65.53 36.81 63.41 34.87 62.62 32.35C61.67 29.55 62.03 25.21 63.03 23.22Z';
 const slender='M66.56 22.2C69.05 21.97 71.25 22.46 72.99 24.18C74.42 25.67 75.18 28.24 76.05 30.22C76.78 31.73 77.65 32.39 78.49 32.77C76.84 32.8 75.76 32.16 74.84 31.22C75.42 32.83 76.06 33.68 77.02 34.35C75.44 34.21 74.03 33.53 73.04 32.32C71.81 30.98 71.27 28.45 70.38 26.53C69.56 24.71 68.23 23.21 66.56 22.2Z';
 return `<g data-component="deepseek-fringe-brow-lock-and-cheek-returns"><defs>
  <linearGradient id="ds-fringe-cap-turn" gradientUnits="userSpaceOnUse" x1="54" y1="24" x2="83" y2="49"><stop stop-color="#48668d"/><stop offset=".39" stop-color="#425f86"/><stop offset=".74" stop-color="#354e75"/><stop offset="1" stop-color="#293e61"/></linearGradient>
  <linearGradient id="ds-fringe-left-turn" gradientUnits="userSpaceOnUse" x1="53" y1="35" x2="63" y2="37"><stop stop-color="#314e71"/><stop offset=".43" stop-color="#507399"/><stop offset=".71" stop-color="#4b6d93"/><stop offset="1" stop-color="#354d70"/></linearGradient>
  <linearGradient id="ds-fringe-right-turn" gradientUnits="userSpaceOnUse" x1="86" y1="33" x2="76" y2="35"><stop stop-color="#365273"/><stop offset=".43" stop-color="#52759b"/><stop offset=".75" stop-color="#4a6a92"/><stop offset="1" stop-color="#344e73"/></linearGradient>
  <linearGradient id="ds-fringe-middle-turn" gradientUnits="userSpaceOnUse" x1="63" y1="26" x2="72.5" y2="35"><stop stop-color="#43648d"/><stop offset=".46" stop-color="#4e7299"/><stop offset=".76" stop-color="#44678e"/><stop offset="1" stop-color="#34557c"/></linearGradient>
  <linearGradient id="ds-fringe-slender-turn" gradientUnits="userSpaceOnUse" x1="71.1" y1="25" x2="74.6" y2="29.1"><stop stop-color="#2b4369"/><stop offset=".45" stop-color="#557ca4"/><stop offset=".69" stop-color="#6387ad"/><stop offset="1" stop-color="#36557e"/></linearGradient>
  <linearGradient id="ds-fringe-warm-bend" gradientUnits="userSpaceOnUse" x1="64" y1="23.7" x2="68" y2="37"><stop stop-color="#395981"/><stop offset=".36" stop-color="#7499bd"/><stop offset=".68" stop-color="#648bb0"/><stop offset="1" stop-color="#4a6e99"/></linearGradient>
 </defs>`
  +paint(roots,'url(#ds-fringe-cap-turn)',outer,.25)
  +paint(left,'url(#ds-fringe-left-turn)',valley,.19)
  +paint(right,'url(#ds-fringe-right-turn)',valley,.19)
  +paint(slender,'url(#ds-fringe-slender-turn)',outer,.2)
  +paint(center,'url(#ds-fringe-middle-turn)',outer,.18)
  +paint('M62.61 28.94C61.93 31.15 62.42 34.96 64.4 37.68C62.75 36.87 61.92 35.63 61.62 34.08C61.48 32.59 61.87 30.75 62.61 28.94Z','#344f76')
  +paint('M74.97 29.07C75.25 31.13 76.37 33.81 78.02 35.36C76.76 35.28 75.48 34.39 74.97 33.26C74.38 32.1 74.51 30.89 74.97 29.07Z','#4b6c94')
  +threads('M62.51 33.18Q62.64 34.69 63.37 35.93M75.41 31.66Q75.74 32.92 76.53 33.82','#7d9dbd',.135)
  +paint('M61.55 31.78C61.12 34.01 61.31 35.06 62.68 36.39C61.54 36.24 60.89 35.13 60.91 34.14C61 33.26 61.23 32.38 61.55 31.78Z','#304b71')
  +paint('M74.04 28.01C74.9 29.48 75.02 31.1 75.97 32.34C75.07 31.84 74.51 31.06 74.23 30.12C74.06 29.48 74.02 28.7 74.04 28.01Z','#92aac5')
  +paint('M64.1 22.83C63.23 23.64 62.4 24.61 61.99 26.04C61.97 24.9 62.48 23.71 64.1 22.83ZM70.43 22.61C71.76 23.1 72.41 23.78 73.14 24.96C72.03 24.31 71.26 23.71 70.43 22.61Z','#324d73')
  +threads('M65.23 23.24Q64.7 23.92 64.48 25.13M72.42 23.76Q73.21 24.25 73.63 25.1M76.13 24.79Q77.1 25.44 77.52 26.07','#85a1c0',.145)
  +paint('M64.02 23.91C63.22 26.36 63.46 30.21 64.47 32.55C65.22 34.41 66.55 36.16 67.24 36.71C65.73 36.4 64.44 35.15 63.57 33.36C62.38 30.66 62.71 26.93 64.02 23.91Z','#2c476d')
  +paint('M66.31 23.63C65.53 26.58 66.35 30.54 67.7 33.15C68.54 34.83 68.82 35.94 68.25 36.93C69.44 36.17 69.47 34.71 68.74 33.21C67.36 30.45 66.56 27.11 66.31 23.63Z','url(#ds-fringe-warm-bend)')
  +paint('M69.47 24.02C70.86 25.74 71.45 28.61 72.55 30.13C72.94 30.75 73.51 31.32 74.06 31.55C73.43 30.38 73.08 29.6 72.69 28.54C71.99 26.77 70.91 24.83 69.47 24.02Z','#738fb1')
  +paint('M57 28.27C54.97 31.06 53.9 35.67 54.52 39.58C54.93 42.53 55.99 44.34 57.11 45.53C55.35 44.94 53.62 42.34 53.41 39.67C53.05 35.41 54.32 31.46 57 28.27Z','#2d4568')
  +paint('M80.44 26.76C83.52 29.81 85.19 33.81 85.37 37.9C85.42 39.4 84.97 40.98 84.6 41.94C84.89 38.99 84.73 36.4 83.68 33.45C82.95 31.4 81.91 28.88 80.44 26.76Z','#7595b7')
  +paint('M61.43 24.34C58.24 27.06 56.33 31.65 55.93 35.85C55.53 40.31 57.09 43.47 59.33 45.06C56.47 43.84 54.86 40.32 55.01 36.39C55.15 32.27 57.62 26.76 61.43 24.34Z','#6087ad')
  +paint('M54.33 34.4C53.9 38.86 54.8 43.69 56.73 45.8C57.57 47.21 59.03 48.3 60.28 48.82C58 48.32 56.89 47.78 55.77 46.48C54.09 44.3 52.94 39.43 54.33 34.4Z','#3b5881')
  +paint('M64.65 25.92C64.23 27.92 64.42 30.33 65.17 32.63C64.14 31.5 63.83 28.46 64.65 25.92Z','#7397ba')
  +paint('M72.7 24.36C74.21 25.83 74.82 27.54 75.3 29.11C75.89 30.77 76.53 31.45 77.34 32.12C76.18 31.68 75.35 30.51 74.82 29.05C74.2 27.25 73.61 25.86 72.7 24.36Z','#81a1c1')
  +paint('M77.56 25.17C80.34 27.22 82.38 30.6 83.42 34.08C84.69 38.04 84.13 40.63 83.16 42.56C84.83 40.87 85.4 37.9 84.12 33.79C83.04 30.28 80.77 26.82 77.56 25.17Z','#638ab0')
  +paint('M81.09 45.78C83.21 44.16 84.31 42.77 84.81 40.11C85.02 42.64 83.62 44.55 81.09 45.78Z','#5f87ab')
  +paint('M64.1 26.17C63.81 27.27 63.83 28.42 64.03 29.44C63.64 29.03 63.52 27.79 63.71 26.96ZM66.05 27.11C66.34 28.56 66.59 29.44 67.34 30.51C66.71 30.36 66.18 29.44 66 28.57Z','#7697b7')
  +paint('M68.26 26.18C68.59 27.06 68.95 28.2 69.5 28.98C69 28.78 68.71 28.27 68.44 27.72ZM70.76 29.18C71.05 29.52 71.26 30.17 71.54 30.47C71.14 30.4 70.8 29.9 70.58 29.63ZM57.94 30.63C57.56 31.55 57.24 32.72 57.23 33.42C56.99 32.98 57.13 31.56 57.94 30.63ZM79.39 29.42C80.24 30.22 80.75 31.59 81.04 32.45C80.55 31.84 80.1 30.73 79.39 29.42Z','#7a9cbd')
  +threads('M56.16 28.57Q54.96 30.52 54.63 32.4M55.4 34.5Q55.08 35.72 55.15 37.16M61.91 25.93Q61.2 27.2 60.98 28.84M63.26 31.68Q63.67 33.6 64.82 34.67M65.14 24.42Q64.91 25.21 64.88 26.62M68.83 24.51Q69.29 25.25 69.55 26.11M71.77 27.74Q72.39 28.96 73.21 29.88M74.12 25.16Q75.37 26.14 75.93 27.29M77.27 30.48Q78.45 32.35 79.05 33.04M82.32 34.17Q82.98 35.64 83.09 36.89M85.22 37.16Q85.43 38.84 84.84 40.5','#8aa5c1',.12)
  +threads('M61.04 25.32C59.2 27.36 58.17 30.35 57.69 33.25M57.32 34.69C57.09 36.84 57.13 37.94 57.53 39.71M55.29 37.73C55.47 40.41 56.09 42.34 57.12 43.92M56.64 46.39Q58.08 47.89 59.52 48.49M66.39 24.4C66.42 25.36 66.54 26.21 66.8 27.15M67.79 29.78C68.42 31.39 68.89 32.39 69.03 33.5M64.24 30.46C64.58 32.69 65.28 33.73 66.39 34.88M74.07 26.08Q75.77 28.49 77.27 29.95M79.09 26.85C80.98 28.65 81.7 30.02 82.37 31.92M83.05 33.2C83.66 34.7 83.79 35.93 83.8 36.96M83.52 39.64C83.39 41.08 82.95 42.17 82.39 42.84M80.45 45.15Q82.09 44.6 83.36 43.24',sheen)
  +threads('M61.63 24.74C58.78 27.61 57.89 30.62 57.25 33.61M55.55 28.92Q54.29 30.56 53.64 32.3M54.6 35.65Q54.31 38.87 55.51 41.54M64.8 25.06Q64.34 26.54 64.47 27.59M64.73 30.11C65.06 32.45 65.92 33.7 66.98 34.9M67.4 24.7Q67.65 26.21 68.12 27.14M68.78 30.05Q69.65 31.83 70.01 33.44M71.1 24.14Q73.1 26.3 74.32 28.62M78.8 29.35Q80.38 31.39 81.21 33.39M84.53 34.1C85.15 36.16 85.22 38.7 84.73 40.29', '#6488ad',.14)
  +threads('M59.92 26.42C57.89 28.98 56.61 33.01 56.48 36.32M53.17 34.44C52.85 37.35 53.24 39.66 53.88 41.43M62.2 28.34C61.94 31.34 62.47 33.73 63.46 35.06M69.27 29.42C69.92 31.42 71.4 33.64 70.02 36.26M73.66 30.25Q74.97 32.2 76.2 32.78M79.79 35.18C80.78 36.71 81.21 38.31 81.26 39.99M85.86 36.29C86.1 39.87 85.37 42.23 83.63 44.39',middle,.17)
  +threads('M53.03 35.9C52.59 37.87 52.24 38.75 51.13 39.64M55.68 45.4C56.32 46.41 56.99 47.21 57.77 47.78M83.99 30.86C85.1 32.95 86 35.56 85.98 37.5',valley,.17)
  +threads('M64.19 24.03Q63.88 25.05 63.79 25.58M64.75 31.23C65.02 32.59 65.56 33.8 66.23 34.73M66.85 26.51Q66.92 27.23 67.17 28.2M68.05 31.3Q68.39 32.41 68.88 33.14M69.43 24.64Q69.87 25.19 70.47 26.49M71.41 28.74Q71.81 29.88 72.59 30.67M54.27 37.38Q54.6 39.41 55.12 40.48M55.76 42.17Q56.34 43.56 57.02 44.45M84.98 37.82Q85.08 40.1 84.31 41.33','#94b2ce',.11)
  +'</g>';
}
function tuckedTempleStrands(){
 // The near wisps cross the rear contour around the cheek, then return into
 // the existing steel-blue falls. The longer outer strand stays behind them.
 return `<g data-component="deepseek-tucked-temples"><defs>
  <linearGradient id="ds-temple-tuck-left" gradientUnits="userSpaceOnUse" x1="54" y1="46" x2="62.7" y2="63"><stop stop-color="#304a6c"/><stop offset=".43" stop-color="#527497"/><stop offset=".77" stop-color="#436487"/><stop offset="1" stop-color="#2b4364"/></linearGradient>
  <linearGradient id="ds-temple-tuck-right" gradientUnits="userSpaceOnUse" x1="84.5" y1="44" x2="79.2" y2="60"><stop stop-color="#355071"/><stop offset=".5" stop-color="#56799d"/><stop offset="1" stop-color="#2d466a"/></linearGradient>
 </defs>
 <path d="M55.05 43.08C55.2 46.16 56.21 48.68 58.04 50.49C57.42 52.18 57.91 54.8 58.93 57C60.14 60.05 62.01 62.31 63.19 63.62C60.81 62.73 58.69 60.54 57.27 58.08C55.69 55.35 55.39 52.38 55.61 49.9C54.87 48.48 54.62 46.24 55.05 43.08Z" fill="#2a4264"/>
 <path d="M56.32 45.83C56.94 47.63 58 49.55 59.67 50.91C58.89 52.48 59.19 54.7 60.19 57.2C61.18 59.86 62.91 61.95 64.1 62.93C61.97 62.6 59.64 60.45 58.32 57.64C57.13 55.44 56.77 53.42 56.94 51.33C56.18 49.45 56.03 47.66 56.32 45.83Z" fill="url(#ds-temple-tuck-left)"/>
 <path d="M56.39 46.57C56.49 48.31 57.17 50.24 58.52 51.7C58.12 52.63 58.2 53.84 58.34 54.63C57.32 53.54 57.1 52.31 57.13 51.26C56.46 50.12 56.03 48.67 56.39 46.57Z" fill="#273e60"/>
 <path d="M83.86 43.28C84.17 46.04 83.61 48.57 82.22 50.92C81.79 51.81 81.47 53.28 81.45 54.7C81.33 57.23 80.72 59.5 78.72 61.27C79.69 58.92 79.38 57.13 79.38 55.16C79.39 52.94 80.06 50.87 81.36 48.8C81.97 47.26 83.12 45.52 83.86 43.28Z" fill="#2d4669"/>
 <path d="M83.05 44.72C83.35 46.87 82.65 48.95 81.77 50.66C80.71 52.51 80.38 54.42 80.52 56.52C80.58 58.01 80.05 60.3 79.28 61.17C79.56 59.36 79.69 57.77 79.28 56.1C78.83 53.55 79.73 51.52 80.45 49.91C81.65 47.91 82.4 46.63 83.05 44.72Z" fill="url(#ds-temple-tuck-right)"/>
 <path d="M82.4 46.04C82.18 47.9 81.54 48.95 80.95 50.17C80.56 50.96 80.48 51.56 80.55 52.09C79.97 51.49 80.11 50.65 80.46 49.94C81.05 48.82 81.92 47.57 82.4 46.04Z" fill="#283f62"/>
 <path d="M56.94 47.56C57.19 48.77 57.89 49.71 58.66 50.58M58.17 52.45C58.08 53.93 58.29 54.94 58.72 55.89M59.35 57.8C60 59.32 60.85 60.12 61.74 60.85M82.31 47.67C81.91 48.98 81.43 49.73 81.07 50.44M80.96 51.93C80.34 53.17 80.12 54.18 80.24 55.24M80.32 56.66Q80.23 57.93 79.91 58.58" fill="none" stroke="#7f9fb9" stroke-width=".16" stroke-linecap="round"/>
 </g>`;
}
function rootedChestStrands(){
 // R08: original 1028247 fine loose ends remain below. Remove the two
 // overlapping 1026875 medium falls that made a parallel chest comb, and
 // connect the existing temple roots with asymmetric, tapered S locks.
 const P=(d,f)=>`<path d="${d}" fill="${f}"/>`;
 const T=(d,c,w=.11)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
 return `<g data-component="deepseek-r08-rooted-chest-strands"><defs>
 <linearGradient id="ds-r08-chest-left" gradientUnits="userSpaceOnUse" x1="52" y1="61" x2="59" y2="65"><stop stop-color="#253e60"/><stop offset=".35" stop-color="#6387aa"/><stop offset=".56" stop-color="#4d7197"/><stop offset="1" stop-color="#2b4568"/></linearGradient>
 <linearGradient id="ds-r08-chest-right" gradientUnits="userSpaceOnUse" x1="78" y1="64" x2="84" y2="63"><stop stop-color="#294366"/><stop offset=".41" stop-color="#5c80a3"/><stop offset=".64" stop-color="#517398"/><stop offset="1" stop-color="#293f61"/></linearGradient>
 </defs>`+
 P('M55.2 48.9C53.5 53.9 52.55 58.52 54.1 63.4C55.31 67.04 58.56 70.7 58.09 74.65C57.75 77.65 56.63 80.56 54.31 82.07C57.95 81.51 60.16 77.81 60.01 73.94C59.88 69.53 56.49 65.66 55.93 62.45C55.28 58.45 56.76 53.21 55.2 48.9Z','url(#ds-r08-chest-left)')+
 P('M53.15 52.1C51.43 56.7 50.53 61.08 51.92 65.05C53.21 68.62 55.36 71.37 54.67 74.1C54.04 76.42 52.27 78.19 50.88 78.94C52.41 77.25 53.08 75.35 52.67 73.29C52.07 70.56 49.96 67.62 49.94 63.7C49.99 59.36 51.64 55.3 53.15 52.1Z','#344f73')+
 P('M56.41 56.62C55.98 60.41 56.88 63.32 58.39 66.19C60.3 69.93 62.73 73.71 61.91 77.15C61.49 79.03 60.38 80.31 58.87 81.06C60.27 79.35 60.9 77.89 60.41 75.51C59.83 72.47 57.68 69.26 56.52 66.34C55.27 63.23 55.09 59.39 56.41 56.62Z','#3d5e82')+
 P('M54.32 55.74C53.48 59.12 54.3 62.57 55.74 65.12C57.3 68.01 59.34 70.99 59.36 73.97C58.69 71.24 56.21 68.4 54.95 65.6C53.54 62.58 53.33 58.57 54.32 55.74Z','#8aa7c2')+
 P('M58.11 74.13C58.56 76.61 56.54 80.13 54.31 82.07C57.46 80.9 58.95 77.48 58.11 74.13Z','#223b5c')+
 P('M51.17 61.57C51.07 65.64 53.88 68.96 54.26 71.37C53.21 69.47 50.82 66.37 50.86 63.62Z','#7b9ab9')+
 T('M54.75 52.1Q53.99 54.21 53.8 56.03M53.62 58.12Q53.56 60.14 54.15 61.66M55.36 64.84Q56.24 66.5 57.29 67.82M58.38 70.1Q59.18 71.54 59.28 72.85M58.69 77.12Q57.92 79.31 56.26 80.63','#b3c5d4',.09)+
 T('M52.32 54.54C51.02 58.2 50.71 60.12 50.96 62.74M51.76 66.49Q53.25 69.19 53.56 70.94M53.65 74.85Q52.82 77.03 51.42 78.2M57.27 62.09Q57.6 64.08 58.72 66.17M60.94 71.11Q61.78 72.61 61.88 74.01','#8faac2',.12)+
 P('M82.9 47.7C82.4 52.4 79.6 55.8 79.4 59.6C79.24 63.6 82.02 67.1 81.51 70.95C81.02 74.73 79.5 77.59 77.62 79.6C80.76 78.48 83.14 74.84 83.29 71.15C83.54 66.93 80.87 63.8 81.23 59.86C81.58 55.94 84 51.63 82.9 47.7Z','url(#ds-r08-chest-right)')+
 P('M84.7 51.4C84.33 56.16 85.77 59.49 85.33 63.17C84.86 66.77 82.64 69.15 82.99 72.47C83.18 74.56 84.29 75.93 85.37 76.51C82.84 75.72 81.47 73.92 81.75 71.18C82.13 67.95 84.32 65.3 84.02 61.93C83.8 58.2 83.48 54.25 84.7 51.4Z','#345578')+
 P('M80.45 60.69C80.12 64.38 82.59 67.73 82.58 70.96C82.59 73.87 81.2 76.39 79.64 77.82C80.49 75.64 81.25 73.41 81.13 71.05C81.16 68.15 79.02 63.83 80.45 60.69Z','#7b9bb9')+
 P('M80.45 52.76C78.97 56.17 77.81 59.77 78.07 62.62C78.25 65.42 79.54 68.49 79.18 70.66C78.95 72.32 77.88 73.35 76.6 73.85C78.15 71.99 77.93 70.15 77.27 67.63C76.37 63.94 76.56 59.17 80.45 52.76Z','#2b4669')+
 T('M82.26 49.61Q82.05 51.76 81.17 53.67M80.09 56.89Q79.4 59.1 79.65 60.72M80.08 63.15Q80.58 65.13 81.4 66.7M82.22 71.82Q81.88 74.56 80.68 76.41M84.34 57.48Q84.66 59.58 84.5 61.23M83.53 65.32Q82.93 66.78 82.63 68.52','#b0c4d4',.09)+
 T('M79.31 57.46Q77.82 60.74 78.38 63.76M78.86 66.16Q79.71 68.44 79.4 70.17M81.18 75.86Q79.66 78.39 77.62 79.6M84.47 71.09Q83.85 73.97 85.37 76.51','#7193b3',.14)+'</g>';
}
export function deepseekNativeHair(){
 placements.length=0;
 const left='M56.3 42.4C57.5 46.8 59.3 51.5 61.3 57.7C63 69 64 78 64 84C65 96 63 105 55 112C47 116 38 108 38 94C38 76 44 62 47 56C50 50 54.7 47.2 56.3 42.4Z';
 const right='M86.3 43C87 49 91 54 94.6 62C102 78 100 94 94 105C88 113 79 110 77 102C74 90 75 76 76 63C78 54 82.3 47.8 86.3 43Z';
 const leftRoot='M63 27C64 45 64 68 64 84C65 96 63 105 55 112C47 116 38 108 38 94C38 76 44 62 47 49C49 36 54 27 63 27Z';
 const rightRoot='M77 27C88 28 94 45 97 61C102 78 100 94 94 105C88 113 79 110 77 102C74 90 75 76 76 63C76 48 76 36 77 27Z';
 const back=
  part('1014731-402','continuous-head-and-rear-roots','')+
  part('1026875-482','central-complete-broad-fall',leftRoot,'translate(15 39) rotate(6 55 50)')+
  part('1026875-482','central-returned-long-lock',rightRoot,'translate(-21 38) rotate(3 86 50)')+
  leftSideTurns()+
  deepseekOuterCurls()+
  part('1026875-482','right-long-fall',right,'translate(6 42) rotate(-9 86 50)')+
  part('1026875-482','right-upper-fall',right,'translate(1 14) rotate(-5 86 50)')+
  deepseekUpperCurl()+
  part('1026875-482','continuous-left-native-root',leftRoot)+
  part('1026875-482','continuous-right-native-root',rightRoot);
 const front=part('1028247-482','original-complete-lower-loose-ends','M0 52.8L54 50.95L58.5 50.6L62.7 53.6H78.2L82 48.55L85.8 49.4L140 52.15V226H0Z')+
  rootedChestStrands()+
  crownPartReturn()+
  '<g data-component="deepseek-remake-crown-antenna">'+
  '<path d="M69.46 23.23C69.38 22.42 69.28 21.62 69.3 20.8C69.8 13.3 67.2 7.4 62.3 6.7C57 5.9 51.5 9.5 48.6 14.3C47.1 16.9 47.2 20.4 49.3 21.3C50.2 21.7 51 21.5 51.7 21C50.1 21.3 49.1 20.7 48.8 19.4C48.2 16.7 51.5 12.3 54.6 10.6C58.4 8.4 62.2 8.1 64.7 10.4C67 12.5 67.9 16.3 67.6 20.2C67.57 21.36 67.49 22.62 67.07 23.41Z" fill="#395678" stroke="#233956" stroke-width=".25" stroke-linejoin="round"/>'+
  '<path d="M49 15.6C51 11.6 56.9 7.3 61.9 7.5C64.4 7.6 66.2 9.7 67 11.8C65.3 9.7 64.1 8.8 62.1 8.4C57.1 7.7 52 11.4 49 15.6Z" fill="#7898b7"/>'+
  '<path d="M66 10.8C67.5 12.8 68.2 16.4 68.2 19.2" fill="none" stroke="#9db3ca" stroke-width=".19" stroke-linecap="round"/></g>'+
  referenceFringe()+
  tuckedTempleStrands();
 return {back,front};
}
export function deepseekHairProvenance(){
 return {
  kind:'Native-derived long falls with an authored front fringe',
  revision:'r75-exposed-inner-rear-volume',
  sources:[...sources.values()].map(({raw,...entry})=>entry),
  placements:[...placements],
  authoredReturn:'R67 preserves the complete two authored left curl silhouettes and original upper occlusion. Following visually inspected 1014731-482 curl returns and 1026875-482 long turns, their internal paint now separates rooted dark valleys, oblique broad half-tones, interrupted outer glints, short sparse curved threads and uneven tip returns. Native paint islands are studied, not used as complete silhouette substitutes. Crown, face, cap and hair anchors remain unchanged.',
  authoredFringe:'The standard illustration and front A-pose show an irregular descending middle lock, curved cheek returns and a broken blue reflection. R61 splits the centre into a deep forward lock and a shallow fan swept to the screen-right brow. The lighter convex plane of each lock follows the curve from crown to tip, with varied short glints and separate inward shadows. The temple strands still cross the rear hairline into the lower curls.',
  nativeStudy:[
   {source:'1026875-482 ROI39,48,24,68 /1014731-482 p3.s2; R14 1028247-482',observation:'R15 source-location renders confirmed both central placed falls are hidden in the standard costume. New own paint therefore refines the actually exposed inner rear fan lock: unequal receiving valleys, changing-width convex faces and sparse tapered fibres inside the unchanged full R13 root/outline. R14 right-long-fall remains exact.'},
   {source:'1026875-482 shape0 p4.s8 / 1005072-482 native n8',observation:'R14 refines only the existing right-long-fall source-space paint within its unchanged original alpha and semantic boundary. Unequal dark valleys narrow/widen through the bend, short convex peaks interrupt the broad bands and fine tapered root fibres share the same curvature. Both R13 root-connected inner curls, upper loop and low hooks remain byte-identical.'},
   {source:'1014731-482 p3.s2 / 1026875-482 p6.s0; R12 1026879-482 deep curls',observation:'R13 reads the signed 12x full-versus-hair-only supplement. The old inner/lower fan cut at(40,84) is removed by extending both full middle/lower lock contours to their actual buried temple roots near(56,49). Convex paint and narrow unequal valleys continue along the same curves. R12 upper coil, low hooks, front hair and face stay exact; no sleeve masking shortcut.'},
   {source:'1014731-482 p3.s2/p14.s0 and R11 N1 1002062-482',observation:'R12 retains the three authored R11 middle returns and replaces the remaining straight upper-left placed fall with a full outward coil above the gripping forearm. The complete lock has buried temple roots, an asymmetric inner valley and interrupted convex fibres; all new geometry is authored.'},
   {source:'1014731-482 p3.s2 and 1026875-482 p6.s0; R10 N2 1028247-482',observation:'R11 actually viewed exact source-proof boards and the signed material board. Replaced the two placed middle left long falls with three fully authored outer locks of different diameters, layered roots, turned tips, internal dark valleys, convex gradients and short unequal fibres. Upper roots/face/headwear and established two low hooks remain. No donor colour island is substituted for a complete lock.'},
   {source:'1026875-482 shape0 p4.s8 and 1014731-482 shape0 p14.s0',observation:'R10 actually viewed both exact source-proof boards. New unequal dark valleys, interrupted convex faces and sparse narrow fibres follow the long left-middle, reflected outer-wave and right-long fall before each original rigid placement. Original source d and alpha remain under the new authored local paint; no patch is treated as a complete silhouette.'},
   {source:'Current R08 native front-hair/n7 (1002062-482) and n10 (1012245-482)',observation:'R09 actually viewed the signed native material board and enlarged exact frozen SVGs. Long waves branch into unequal pointed locks with dark internal valleys and air gaps. Two tapered channels now split the authored broad left upper/lower hooks into narrower returning locks while preserving their common roots, outer envelope, original convex paint and the finer R08 front strands.'},
   {source:'1005072-482 and 1028247-482 original frames',observation:'R08 actually viewed the black taper-separated lower temple strands and the full fine curled long frame. Removed two duplicate medium-fall overlays on the chest. Asymmetric S-locks have independent roots, intermittent convex threads and sparse pointed returns over the retained complete 1028247 loose ends; no native head/ear paint is replaced.'},
   {source:'1014731-482, front-hair/n2',observation:'Complete curved temple falls have a dark receiving edge, a broad turning plane, then several short threads that disappear into the long curl.'},
   {source:'1014731-482, shape0 p3.s2 and p14.s0',svgSha256:'e27b3b1103bd5097847342fbc2c2581ce2f9c9da23f1a0869370f534fc30c32c',observation:'R67 actually viewed original-frame-3x.png and hair-curl-return-leaf/source-proof.png. A broad convex half-tone, narrow dark returning edge and a few curved light fibres turn together. These informed new paint inside the unchanged authored left hooks; no donor fragment geometry is newly transplanted.'},
   {source:'1026875-482, shape0 p6.s0 and p12.s0',svgSha256:'89c9fc7f24e63be734e8242bfc85eef132a9e3808ebd316d040aeb46a0163279',observation:'R67 actually viewed original-frame-3x.png and hair-brown-gradient-turn/source-proof.png. The crown-to-temple gradient narrows and splits unevenly toward the lower return. New left-curl reflection faces change width and stop before the dark valley instead of making parallel full-length ribbons.'},
   {source:'1017386-482 and 1017387-482, front-hair/n13 and n14',observation:'Rounded front-bang masses preserve tapered gaps between uneven locks. Their interrupted strokes follow each lock from crown to tips.'},
   {source:'1017283-482, front-hair/n17',observation:'Fine adjacent threads and broader oblique bands share the fringe direction; the long temple fall reads behind its front mass.'},
   {source:'1026875-402, back-hair/n3',observation:'R58 N2 exposes a second dark brown contour at the shoulder. The rear edge at the cheek sits between the outer blue strand and the face; the short temple folds cross this line and let the brown underlayer show below.'},
   {source:'1006428-402, back-hair/n9',observation:'R61 N3 exposes the higher brown crown between the flyaway and the thick front lock. R62 places a shallow blue root return behind the flyaway and inside the original cheek silhouette.'}
  ],
  palette:'The retained native falls use the existing steel-blue family. The authored fringe joins with blue half-tones, short reflected threads and a darker returning contour.',
  limits:'Compare cheek and shoulder overlaps at native stage scale and in independent mixes.'
 };
}

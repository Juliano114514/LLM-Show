import fs from 'node:fs/promises';
import path from 'node:path';
import {strip,namespace} from '../../fashion-character.mjs';
import {geminiStandardLegs} from './gemini-standard-legs.mjs';
const p=(d,f,s='none',w=.2,extra='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const l=(d,c='#fd9e66',w=.65)=>p(d,'none',c,w);
const g=(n,s,tf='')=>`<g data-component="gemini-remake-${n}"${tf?` transform="${tf}"`:''}>${s}</g>`;
const S='#ffecd9',D='#ffdfbf',E='#fd9e66',H='#fff4e8';
function clip(name,d,s){const id='gemini-remake-'+name;return `<defs><clipPath id="${id}">${p(d,'#fff')}</clipPath></defs><g clip-path="url(#${id})">${namespace(s,'gemini-cut-'+name)}</g>`;}
function without(name,d,s){const id='gemini-remake-'+name;return `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226">${p('M0 0H140V226H0Z','white')}${p(d,'black')}</mask></defs><g mask="url(#${id})">${namespace(s,'gemini-mask-'+name)}</g>`;}
function plane(name,d,x1,y1,x2,y2,a=D,b=S){const id='gemini-remake-skin-'+name;return `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`+p(d,`url(#${id})`);}
export function geminiHands(){
 const cheekEdge='M45.85 61.7C46.1 59.7 47.2 58.1 48.7 57C50.7 55.5 52.3 54.6 54 53.55C55.4 52.6 57.15 51.1 58.5 50.05C59.3 49.4 60 48.65 60.55 48.68C61.15 48.72 61.25 49.25 60.88 49.79C60 51.1 58.55 52.4 57 53.75C56.55 54.15 56.15 54.6 56.02 55.11C56.7 54.85 57.28 54.77 57.79 55.03C58.18 55.23 58.22 55.7 57.9 56.02C57.45 56.43 56.7 56.66 56.01 57.06C56.65 57.32 57.12 57.69 57.28 58.11C57.48 58.68 56.98 59.1 56.44 59.02C55.88 58.95 55.4 58.56 54.65 58.47C55.02 58.93 55.33 59.42 55.05 59.91C54.78 60.42 54.17 60.48 53.67 60.15C53.25 59.89 52.93 59.54 52.55 59.36C52.5 60.5 52.22 61.31 51.62 61.69C51.09 62.03 50.66 61.89 50.31 61.63C50.16 62.48 50.36 63.65 50.6 64.25';
 const cheek=g('cheek-contact-hand',
  p(cheekEdge+'C49.2 65.1 47.3 64.4 45.95 63Z',S)+
  plane('cheek-palmar-arch','M46.53 61.4C46.96 59.3 48.74 57.97 50.65 56.88C52.27 55.95 53.63 55.43 55.08 54.35C53.32 56.28 50.84 57.76 50.46 61.43L50.35 63.5C48.51 63.1 47.61 62.05 46.53 61.4Z',47,58,51.2,62,H,S)+
  p('M50.29 58.38C51.37 57.15 53.04 56.49 54.49 56.51C53.55 57.04 52.73 57.56 52.34 58.4C51.7 59.74 51.54 60.79 50.93 61.16C50.1 60.77 50.06 59.39 50.29 58.38Z',D)+
  l(cheekEdge,E,.51)+l('M50.79 58.34C51.72 57.32 53.13 56.84 54.57 56.92M53.16 58.39Q53.79 58.22 54.65 58.47M57.28 52.98Q57.79 52.48 58.26 52.23','#d7a381',.23));
 const outsideEdge='M111.4 75C113.05 73.91 114.59 73.13 116.19 73.19C117.33 73.18 118.15 73.57 118.87 73.28C119.58 72.98 119.9 72.01 120.44 71.37C121.07 70.59 121.78 69.98 122.45 69.48C123 69.08 123.48 69.41 123.34 70.05C123.18 70.79 122.4 71.7 121.95 72.43C121.6 73.02 121.5 73.77 121.94 74.03C122.47 74.35 123.72 73.63 124.97 73.58C126.86 73.43 128.35 73.7 129.43 74.32C129.88 74.57 129.73 75.04 129.24 75.17C128.28 75.39 126.87 75.06 125.91 75.33C124.8 75.63 123.91 75.92 123.16 76.41C122.8 76.65 122.93 77.02 123.23 77.38C123.6 77.84 123.56 78.34 123.17 78.61C122.76 78.91 122.24 78.76 121.77 78.44C121.96 78.94 121.85 79.38 121.45 79.61C121.04 79.83 120.5 79.64 120.1 79.31C120.23 79.79 119.96 80.19 119.55 80.3C118.68 80.55 117.75 79.69 117.23 79.18C116.85 78.81 116.55 78.67 116.22 78.72';
 const point=g('outward-finger-gun',
  p(outsideEdge+'Z',S)+
  plane('point-palmar-heel','M111.5 75.35C112.7 74.46 114.36 73.8 116.18 73.7C115.35 74.42 114.66 75.21 114.9 76.04C115.09 76.7 115.95 77.21 116.63 77.58C116.43 77.92 116.31 78.4 116.22 78.72C114.9 77.66 113.18 76.92 111.5 75.35Z',112.8,76.2,116.2,75.1,'#dfac99','#fce9d6')+
  plane('point-thumb-mound','M112.91 75.78C114.82 74.7 116.68 73.8 118.24 74.14C119.49 74.31 120.18 73.25 121.05 72.25C120.62 73.87 119.75 74.53 118.78 75.22C117.78 75.94 117.43 77.03 117.78 78.69C115.77 78.21 114.25 77.79 112.91 75.78Z',115,74,118,78,H,S)+
  p('M115.62 76.15C116.18 76.83 117.26 77.14 118.09 77.45C117.65 77.84 117.19 78.4 117.23 79.18C116.85 78.81 116.55 78.67 116.22 78.72C116.29 77.91 115.87 77.2 115.62 76.15Z','#edc5aa','none',0,'opacity=".66"')+
  p('M118.41 75.81C119.51 75.24 120.58 75.42 121.5 75.42C121.06 75.69 120.78 76.14 120.89 76.56C121.11 77.1 121.55 77.68 121.52 78.23C120.86 78.16 120.57 77.72 120.1 77.64C120.13 78.06 120.34 78.44 120.31 78.83C119.48 78.46 119.01 78.05 118.38 77.62C117.86 77.25 117.75 76.32 118.41 75.81Z',D)+
  l(outsideEdge,E,.52)+l('M115.15 75.53C115.16 76.22 115.4 76.62 115.88 76.94M117.83 75.17C118.76 75.51 119.47 75.41 120.24 74.94M119.06 76.21C120.25 76.42 121.13 77.03 121.77 78.44M118.55 77.33C119.22 77.63 119.73 78.21 120.1 79.31','#d5a27e',.26));
 return {full:cheek+point,cheek,point};
}
export async function makeGeminiAnatomy({base,repo}){
 const rawLower=strip(await fs.readFile(path.join(repo,'LLM-show-fashion/ai-workspace/workspace/research/native-recovered/extracted/1000505-406.swf/frames/1.svg'),'utf8'));
 const reflect=s=>g('native-leg-five-reflection',s,'translate(140 0) scale(-1 1)');
 const fullLower=reflect(namespace(rawLower,'gemini-native-whole-lower'));
 const legs=geminiStandardLegs();
 const source=async file=>strip(await fs.readFile(path.join(repo,'LLM-show-fashion/ai-workspace/runtime/native',file),'utf8'));
 const stub=async(family,side)=>strip(await fs.readFile(path.join(repo,`LLM-show-fashion/ai-workspace/workspace/pose-contracts/native/${family}/screen-${side}-forearm-stub.svg`),'utf8'));
 const handSource=geminiHands(),hands={cheek:g('lower-cheek-hand',handSource.cheek,'translate(0 4)'),point:g('palm-to-native-open-arm',handSource.point,'translate(-2 -1) rotate(-7 111.4 75)')},parts={};hands.full=hands.cheek+hands.point;
 parts['rear-leg']=legs.lifted;
 parts['front-leg']=legs.support;
 parts.torso=g('native-ribcage-abdomen-pelvis',clip('original-ribcage','M0 60H140V88.1H0Z',reflect(base['436']))+clip('original-pelvis','M0 87.5H140V119.7H0Z',fullLower));
 parts.neck=g('native-short-neck',clip('original-short-neck','M0 0H140V60.1H0Z',reflect(base['436'])));
 const oldFolded=reflect(namespace(await source('body-right-arm/n4.svg'),'gemini-native-folded-arm'))+clip('folded-distal-stub-only','M0 69H140V80H0Z',reflect(namespace(await stub('pose-3','right'),'gemini-native-cheek-stub')));
 const wrist='M46.05 63.8C45.6 65.4 45.65 68.5 45.9 71.5C45.94 72.5 46.65 75.5 47.06 77.5L52.8 78C51.7 75.1 50.7 72.4 50.5 70.3C50.4 68.4 50.5 67.6 51 66.8Z';
 const wristPaint=p(wrist,S)+
  plane('cheek-wrist-continuous-volume','M46.4 65.1C45.9 69.6 46.7 73.1 47.4 76.8L49.3 77.3C48.4 73.5 48.1 69.4 48.6 66.6Z',46,70,50,70,H,S)+
  l('M45.8 65.4C45.7 67.9 45.7 69.8 45.9 71.5C45.94 72.5 46.65 75.5 47.06 77.5',E,.8)+
  l('M50.6 68.2C50.1 70.6 51.3 74.7 52.4 77.2',E,.58);
 const wristFade='<defs><linearGradient id="gemini-r3-wrist-native-blend" gradientUnits="userSpaceOnUse" x1="0" y1="74.5" x2="0" y2="79"><stop stop-color="white"/><stop offset=".12" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient><mask id="gemini-r3-wrist-join-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><path d="M0 0H140V226H0Z" fill="url(#gemini-r3-wrist-native-blend)"/></mask></defs>';
 parts['left-arm']=g('native-folded-cheek-arm',without('replace-distal-cheek-wrist','M38 50H53V72L52 74H38Z',oldFolded)+wristFade+'<g mask="url(#gemini-r3-wrist-join-mask)">'+wristPaint+'</g>');
 const oldPointArm=reflect(namespace(await source('body-left-arm/n2.svg'),'gemini-native-open-arm-contour'))+reflect(namespace(await stub('pose-1','left'),'gemini-native-open-stub'));
 // The source cut cap at(110,70.5) was above the old strip. Remove that cap,
 // reconnect both actual forearm contours, and let the complete palm start
 // upstream at (109.4,74). The standard palm rolls upward at this same pivot.
 const pointWrist='M103.7 76.55C105.9 74.8 107.8 73.5 109.4 74C110.9 73 112.5 72.3 114.5 72.8L115.5 77.9C112.7 77.6 111 78.6 109.4 79.4C107.7 80.3 105.5 81.75 103.7 83.85L102.6 82Z';
 const pointBlend='<defs><linearGradient id="gemini-r5-point-wrist-blend" gradientUnits="userSpaceOnUse" x1="101.8" y1="0" x2="104.4" y2="0"><stop stop-color="black"/><stop offset="1" stop-color="white"/></linearGradient><mask id="gemini-r5-point-wrist-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><path d="M0 0H140V226H0Z" fill="url(#gemini-r5-point-wrist-blend)"/></mask></defs>';
 const pointJoin=p(pointWrist,S)+plane('point-wrist-bone-plane','M104.9 77.2C107.3 75.2 109.2 74.9 111.8 74.7L113.8 76.7C110.6 76.6 108.9 78.4 106.1 81.1Z',107,76,110,79,H,S)+l('M103.7 76.55C105.9 74.8 107.8 73.5 109.4 74',E,.75)+l('M114.6 77.7C112.5 77.8 110.9 78.6 109.4 79.4C107.7 80.3 105.5 81.75 103.7 83.85',E,.72);
 parts['right-arm']=g('native-open-pointing-arm',without('replace-pointing-wrist-cap','M104.4 67H117V84.8H104.4Z',oldPointArm)+pointBlend+'<g mask="url(#gemini-r5-point-wrist-mask)">'+pointJoin+'</g>');
 // The two bends are built on their source arm cross-sections at y83.
 // Carry the native planes through the meeting edge, then taper them at the turn.
 const elbowSections=[
  ['left-arm','cheek','M47.7 82.3C48.3 85.4 48.7 89.9 49.9 93.3C50.6 95.4 51.8 96.4 53 95.8C55.5 94.6 57.9 88.9 59.1 82.3Z','M48 83.1C48.5 86.3 49 90.1 50 93.2C50.8 95.3 52 96.2 53.1 95.6C55.8 93.7 57.7 88.8 58.9 83','M50 86.1C50.6 90 51.1 92.7 52 93.7C53.7 93.3 54.9 91.7 55.7 89.6C54.2 93.3 52.6 95 51.7 94.5C50.9 93.5 50.3 90.8 50 86.1Z'],
  ['right-arm','presenting','M87.5 82.3C88 85.7 88.9 89.5 90.1 91.7C90.9 93.2 92.1 93.9 93.6 93.4C96.7 92.5 101 87.1 105.3 82.3Z','M87.9 83C88.5 86.2 89.3 89.5 90.5 91.5C91.2 92.7 92.2 93.4 93.6 93C96.6 91.9 100.7 87.1 104.8 82.9','M89.6 84.4C90.3 88.8 90.8 91.1 92.4 91.9C94.2 92.1 97.9 88.5 100 86.5C97.7 89.7 94.2 92.9 92.4 92.6C90.7 92.3 89.9 88.4 89.6 84.4Z']
 ];
 for(const [arm,name,envelope,edge,shade] of elbowSections){
  const blendId='gemini-r45-'+name+'-elbow-blend';
  const fade=`<defs><linearGradient id="${blendId}" gradientUnits="userSpaceOnUse" x1="0" y1="82.5" x2="0" y2="86"><stop stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient><mask id="${blendId}-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><path d="M0 0H140V226H0Z" fill="url(#${blendId})"/></mask></defs>`;
  parts[arm]=g(name+'-articulated-elbow',p(envelope,S)+p(shade,D)+l(edge,E,.74)+fade+`<g mask="url(#${blendId}-mask)">${parts[arm]}</g>`);
 }
 const bend='M92.8 76.2C93.6 78.5 94 80.1 94.9 80.95C95.5 81.6 96.3 81.45 97.25 80.85C98.9 79.85 100.25 78.55 101.6 77.85';
 parts['right-arm']+=g('soft-inner-elbow',p(bend+'L101.8 79.55C99.2 81.7 97.1 83.7 95.1 84.8C93.6 84.2 92.6 80.1 92.1 77.2Z',S)+l(bend,'#eda881',.52));
 parts.hands=hands.full;
 return {parts,hands,nativeBorrowing:[
  {source:'1000016-436.swf',use:'Original unscaled ribcage, short neck, skin gradients and neutral base bra reflected with the original pelvis. Original source paint retained; independent namespaces at overlapping y60 split.'},
  {source:'1000505-406.swf',use:'Original abdomen, pelvis and neutral shorts reflected rigidly about x70 and retained to y119.7. The standard thighs, knees, calves, ankles and feet have independently authored contours. The exact hip overlap is inferred from the same-version body-structure image and continuous under the retained shorts.'},
  {source:'1023352-421.swf',use:'Original visible folded shoulder/elbow and proximal forearm preserved with source curves/paint. R29 follow-up replaces only the distal old horizontal stub edge at x44..53/y64..74 with a continuous authored wrist wrap; the actual complete cheek palm heel is redrawn to join it. Overlap returns to the unchanged native forearm belowy74 with a gradual paint blend; the old diagonal gap/step is not hidden by clothing. Full cheek fingers and contact tip remain at the same pose.'},
   {source:'1023350-421.swf',use:'Original presenting shoulder, elbow, proximal forearm and distal stub reflected about x70. The authored wrist blends into the source skin from x101.8 to 104.4 and follows the palm root at (109.4,74). R62 rolls the complete standard palm upward by seven degrees around that root. Native-containing target arms and complete original hand parcels retain their source registration.'}
 ]};
}

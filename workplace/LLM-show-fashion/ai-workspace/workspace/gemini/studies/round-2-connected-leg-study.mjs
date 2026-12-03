import fs from 'node:fs/promises';
import path from 'node:path';
import {strip,namespace} from '../../fashion-character.mjs';
const p=(d,f,s='none',w=.2,extra='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const l=(d,c='#fd9e66',w=.65)=>p(d,'none',c,w);
const g=(n,s,tf='')=>`<g data-component="gemini-remake-${n}"${tf?` transform="${tf}"`:''}>${s}</g>`;
const S='#ffecd9',D='#ffdfbf',E='#fd9e66',H='#fff4e8';
function clip(name,d,s){const id='gemini-remake-'+name;return `<defs><clipPath id="${id}">${p(d,'#fff')}</clipPath></defs><g clip-path="url(#${id})">${namespace(s,'gemini-cut-'+name)}</g>`;}
function plane(name,d,x1,y1,x2,y2,a=D,b=S){const id='gemini-remake-skin-'+name;return `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`+p(d,`url(#${id})`);}
function warm(c){const m=c?.match(/^#([0-9a-f]{6})$/i);if(!m)return false;const [r,gg,b]=[0,2,4].map(i=>parseInt(m[1].slice(i,i+2),16));return r>200&&gg>125&&r>=gg+3&&r>=b+8;}
// All untouched gradient definitions and stage transforms remain present.
// Only non-skin paths of the black/pale garment sources are removed.
function skinOnly(svg){
 const gradients=new Set();
 for(const m of svg.matchAll(/<(?:linearGradient|radialGradient)\b[^>]*id="([^"]+)"[^>]*>[\s\S]*?<\/(?:linearGradient|radialGradient)>/g))if([...m[0].matchAll(/stop-color="(#[\da-f]{6})"/gi)].some(c=>warm(c[1])))gradients.add(m[1]);
 const masks=[];svg=svg.replace(/<(?:mask|clipPath)\b[\s\S]*?<\/(?:mask|clipPath)>/g,m=>`GEMINI_KEEP_SKIN_MASK_${masks.push(m)-1}_END`);
 return svg.replace(/<path\b[^>]*\/>/g,tag=>{const fill=tag.match(/\sfill="([^"]+)"/)?.[1],stroke=tag.match(/\sstroke="([^"]+)"/)?.[1],gradient=fill?.match(/^url\(#([^\)]+)\)$/)?.[1];return warm(fill)||warm(stroke)||gradients.has(gradient)?tag:'';}).replace(/GEMINI_KEEP_SKIN_MASK_(\d+)_END/g,(_,i)=>masks[+i]);
}
function keepUses(svg,indices){let n=0;return svg.replace(/<use\b[^>]*\/>/g,tag=>indices.includes(n++)?tag:'');}
export function geminiHands(){
 const cheekD='M46.2 59.8C47 57.7 48.6 56.1 50.6 54.8C53.5 53.2 56 51.5 58.4 49.2C59.5 48.1 60.6 46.7 61.3 46.5C62.1 46.3 62.4 47 61.9 47.7C60.8 49.5 59.2 51.1 57.6 52.6L54.9 55.3C56.1 55 57.1 54.7 58.1 54.9C59 55.1 59.3 56 58.5 56.4C57.4 56.8 56.2 57.1 55.2 57.3C56.4 57.6 57.2 58.2 57.5 58.9C57.7 59.5 57.1 60.1 56.4 59.7L53.9 58.7C54.8 59.5 55.7 60.4 55.5 61C55.3 61.8 54.5 61.7 53.9 61.1L52.3 60C52.7 61.2 52.4 62.1 51.9 62.9C51.3 63.6 50.5 62.9 50 62.3L50.8 64Z';
 const cheekOutline='M46 62C45.9 61.2 46 60.4 46.2 59.8'+cheekD.slice(10,-1);
 const cheek=g('cheek-contact-hand',p(cheekD,S)+plane('cheek-thenar','M47.4 59.5C49 57.7 50.7 56.7 53 55.4C51.6 57.3 51 59.7 51.3 61.6C49.5 61.9 48.5 60.8 47.4 59.5Z',48,58,52,60,H,S)+plane('cheek-index-return','M54.7 53.4C57.9 51.1 59.4 49.6 61.1 47.5C60 49.6 58.4 51.4 55.6 54.2Z',55,52,58,53,D,S)+l(cheekOutline,E,.7)+l('M51.5 57.6C52.7 57.3 53.9 57.4 54.9 58.1M51.2 59.2C52.2 59 53.2 59.2 54 59.8M56.9 52.5l.75-.7','#e6af8d',.24));
 const pointD='M113.4 74.5C114.7 73.2 116.5 72.7 118.4 73.5C120.3 71.6 122.3 69.5 124 67.8C124.7 67.1 125.5 67.4 125.4 68.1C125.2 69 123.9 70.5 123.1 71.7L121.6 74.2C124.9 73.7 128.5 73.2 131.8 73C132.8 72.9 133.5 73.2 133.5 73.7C133.5 74.4 132.6 74.6 131.9 74.8L123.2 76.6C122.7 78.1 121.9 79.5 120.6 80.2C119.1 81 117.5 79.8 116.6 78.7Z';
 const point=g('outward-finger-gun',p(pointD,S)+l(pointD.slice(0,-1),E,.75)+plane('point-thenar','M113.6 75.6C115.2 74.2 116.8 74.1 118.1 74.8C117 76.5 117.1 78.4 118.3 79.5C116.3 79.7 114.8 78.9 113.5 78.2Z',113,75,118,78,H,S)+
 p('M119.4 75.7C120.6 75.8 122.2 76.4 123.1 77.2C123.9 77.9 123.5 78.8 122.6 78.5L120.1 77.4C121.2 78.2 122.7 79.1 122.7 79.7C122.8 80.5 121.9 80.9 121.2 80.4L119.3 79C120 80 120.5 80.7 120.1 81.1C119.6 81.6 118.6 81 118 80.3C117.5 79.6 117.5 78.4 117.9 77.4Z',S,E,.55)+
 plane('folded-finger-pad','M119 76.5C120.6 76.4 121.8 77.2 122.5 77.8C120.9 77.9 119.8 77.2 119 76.5Z',119,76,122,78,H,S)+l('M119.3 77.7l1.5 1.1M118.6 79l1 .95M127.5 74.4l1.3-.2M122.6 70.2l.55-.6','#dfa786',.22));
 return {full:cheek+point,cheek,point};
}
export async function makeGeminiAnatomy({base,repo}){
 const recovered=path.join(repo,'LLM-chan-fashion/remake/research/native-recovered/extracted/1000505-406.swf/frames/1.svg');
 const rawLower=strip(await fs.readFile(recovered,'utf8'));
 const lower=namespace(rawLower,'gemini-native-legpose');
 const reflect=s=>g('native-pose-five-reflection',s,'translate(140 0) scale(-1 1)');
 const publicInner=async file=>strip(await fs.readFile(path.join(repo,'LLM-chan-fashion/review-react/public/native',file),'utf8'));
 const supportSource=skinOnly(await publicInner('body-front-leg/n1.svg'));
 const rear=g('source-default-support-leg',namespace(supportSource,'gemini-native-standing-leg'),'translate(0 -3) rotate(-21 61 113)');
 const raisedOriginal=reflect(namespace(keepUses(rawLower,[0,2]),'gemini-native-raised-branch'));
 const liftD='M78.3 113.9C82.6 114.7 84 117.7 82.8 121.7C80.9 129.2 75.7 137.8 71 144.3C71.9 150.7 75.3 158.5 78.7 167.4C82 176 86.6 185.2 87.3 190.8L87.7 193L81.3 193C78.6 184.2 73.1 176.3 69.6 168.1C66.6 160.8 63.6 152.8 62.2 147.7C61.5 145 62.4 142.3 64.2 139.9C68.7 132.6 71.5 122.9 74 116.7C75.1 114.7 76.5 113.6 78.3 113.9Z';
 const sourcePaint=raisedOriginal.replace(/<path\b[^>]*\sfill="none"[^>]*\/>/g,'');
 const nativeFoot=g('complete-original-raised-foot',clip('native-raised-foot-only','M74.5 189.8H89V208H74.5Z',raisedOriginal),'translate(4 0)');
 const front=g('new-raised-leg-native-local-paint',p(liftD,S)+clip('raised-femur-local-paint',liftD,clip('raised-femur-paint-limit','M55 110H90V144C80 147 73 143 66 145L55 145Z',g('native-femur-paint',sourcePaint,'rotate(-12 79 115)')))+
  clip('raised-shin-paint',liftD,plane('calf-front-light','M67.4 151.2C68.1 157.9 71.4 164.8 74.1 171.7C77 179 78.4 183.7 79.3 188.7C76.9 185.6 75.4 180.8 73 175.5C69 167.6 66.7 160.4 65.2 154.9C64.9 152.8 65.8 151.3 67.4 151.2Z',67,162,76,162,H,S)+plane('calf-inner-turn','M62.2 146.6C63.5 153.6 67.1 162.3 70.7 169.7C75.2 178.4 78.3 185.9 81.2 192.1L82 189.3C78.7 180.1 74.9 172.7 72.4 166.4C68.8 158.2 66.9 151.7 66.5 147.2Z',63,158,70,158,D,S))+
  p(liftD,'none',E,.85)+l('M65.3 144.1C66.3 145.4 67.3 146.4 68.6 146.4','#e9ae8c',.25)+nativeFoot);
 const fullLower=reflect(lower);
 const handSource=geminiHands(),hands={cheek:g('lower-cheek-hand',handSource.cheek,'translate(0 4)'),point:g('palm-to-native-open-arm',handSource.point,'translate(-2 -1)')},parts={};hands.full=hands.cheek+hands.point;
 parts['rear-leg']=g('native-standing-leg-and-foot',clip('standing-leg-visible','M0 114H140V226H0Z',rear));
 parts['front-leg']=g('native-raised-leg-and-foot',clip('raised-leg-visible','M0 114H140V226H0Z',front));
 parts.torso=g('native-ribcage-abdomen-pelvis',clip('original-ribcage','M0 60H140V88.1H0Z',reflect(base['436']))+clip('original-pelvis','M0 87.5H140V119.7H0Z',fullLower));
 parts.neck=g('native-short-neck',clip('original-short-neck','M0 0H140V60.1H0Z',reflect(base['436'])));
 const stub=async(family,side)=>strip(await fs.readFile(path.join(repo,`LLM-chan-fashion/remake/pose-contracts/native/${family}/screen-${side}-forearm-stub.svg`),'utf8'));
 parts['left-arm']=g('native-folded-cheek-arm',reflect(namespace(await publicInner('body-right-arm/n4.svg'),'gemini-native-folded-arm'))+clip('folded-distal-stub-only','M0 69H140V80H0Z',reflect(namespace(await stub('pose-3','right'),'gemini-native-cheek-stub')))+p('M46 66C47.7 66.1 49.5 67.2 50.8 68L50.5 71.2C48.8 71.2 47 70.5 45.8 69.6Z',S)+l('M46 66C45.8 67.1 45.7 68.5 45.8 69.6',E,.7));
 parts['right-arm']=g('native-open-pointing-arm',reflect(namespace(await publicInner('body-left-arm/n2.svg'),'gemini-native-open-arm-contour'))+reflect(namespace(await stub('pose-1','left'),'gemini-native-open-stub'))+p('M110.3 71.6C111.2 71.9 112 72.5 113 73.3L115.2 77.4C113.7 77 112.2 76.3 110.5 75.7Z',S)+l('M110.3 71.6C111.2 71.9 112 72.5 113 73.3',E,.7));
 parts.hands=hands.full;
 return {parts,hands,nativeBorrowing:[
  {source:'1000016-436.swf',use:'Original unscaled ribcage, short neck, skin gradients and neutral base bra, rigidly reflected with the pelvis; split only at y60 with overlapping clips.'},
  {source:'1000505-406.swf',use:'Original abdomen/pelvis and shorts reflected rigidly. Raised leg has a new connected femur/knee/calf contour using original femur paint rotated-12 degrees about(79,115), with new calf light/inner turn. Complete original raised-foot shape/paint/toes retained from reflected original at y189.8..208, translated4px right, and joined at ankle. Rejected articulated clips exposed unavailable hidden source surfaces and were removed. No TPS or whole-image tracing.'},
  {source:'1000018-406.swf',use:'Default screen-left complete leg, including entire foot, rigidly rotate(-21 61 113) translate(0 -3) as supporting leg. Original local planes, knee return and outline retained.'},
  {source:'1023352-421.swf',use:'Complete visible right folded arm and forearm-stub segment at y69..80 reflected about x70 with source curves/gradients/outline. A small curved wrist strip joins the new cheek-contact palm moved4px down; distal source palm excluded.'},
  {source:'1023350-421.swf',use:'Complete left presenting arm and its original distal forearm stub reflected about x70. New complete finger-gun hand meets that stub at translate(-2 -1); original source palm excluded.'}
 ]};
}

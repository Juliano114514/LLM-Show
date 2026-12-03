import fs from 'node:fs';
import crypto from 'node:crypto';
import {namespace,strip} from '../../fashion-character.mjs';
import {path as p,line as l,clip,group as g} from '../../fashion-brushwork.mjs';

const sourceUrl=new URL('../../../ai-workspace/workspace/research/official-female-catalog/extracted/1017384-448.swf/frames/1.svg',import.meta.url);
const bytes=fs.readFileSync(sourceUrl),source=bytes.toString('utf8');
const sleeve=source.match(/<g\b[^>]*id="shape4"[^>]*>([\s\S]*?)<\/g>/)?.[1];
if(!sleeve)throw new Error('Gemini native sleeve mother is missing');
const gradients=[...source.matchAll(/<(?:linearGradient|radialGradient)\b[\s\S]*?<\/(?:linearGradient|radialGradient)>/g)].map(m=>m[0]).join('');
const fillPaths=[...sleeve.matchAll(/<path\b[^>]*\/>/g)].map(m=>m[0]).filter(tag=>!(/\sfill="none"/.test(tag))).map(tag=>tag.replace(/\sstroke="[^"]*"/,' stroke="none"')).join('');
const ivory=svg=>svg.replace(/#[a-f\d]{6}/gi,hex=>{
 const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),v=(c[0]*.23+c[1]*.58+c[2]*.19)/255;
 const t=Math.pow(v,.85);return '#'+[156,136,174].map((n,i)=>Math.round(n+([255,249,255][i]-n)*t).toString(16).padStart(2,'0')).join('');
});
const nativePaint=ivory(`<defs>${gradients}</defs><g transform="translate(73.6 87.45)">${fillPaths}</g>`);
const tailUnits=['hair-curl-s-return','hair-curl-return-leaf'].map(id=>{
 const url=new URL(`../../../ai-workspace/workspace/research/native-material-units/units/${id}/paint-patch-local.svg`,import.meta.url);
 const bytes=fs.readFileSync(url),metadata=JSON.parse(fs.readFileSync(new URL('metadata.json',url),'utf8'));
 const svg=strip(bytes.toString('utf8')).replace(/#[a-f\d]{6}/gi,hex=>{
  const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),v=(c[0]*.24+c[1]*.52+c[2]*.24)/255;
  return '#'+[121,114,173].map((n,i)=>Math.round(n+([209,183,233][i]-n)*v).toString(16).padStart(2,'0')).join('');
 });
 return {id,svg,source:metadata.source,paintSha256:crypto.createHash('sha256').update(bytes).digest('hex')};
});

export function geminiNativeLiningMother(name,whiteD,{side='left',family='standard'}={}){
 const tf=side==='left'?'':family==='standard'||family==='pose-0'?'translate(148 0) scale(-1 1)':'translate(3 6)';
 // Original closed material faces carry the continuous fold relationships;
 // own Gemini lining/cuff/outer sleeve contours stay authoritative.
 return clip('gemini-r3-mother-lining-'+name,whiteD,
  g('gemini-r3-complete-native-sleeve-paint',namespace(nativePaint,'gemini-r3-sleeve-'+name),tf));
}
export function geminiRound3MaterialProvenance({includeTail=true}={}){
 return {source:'1017384-448.swf / shape4',sourceSvgSha256:crypto.createHash('sha256').update(bytes).digest('hex'),scope:'All original closed sleeve paint faces/gradient definitions, no original skin or costume ornaments. Original d and gradient matrices kept; outline-only paths omitted. Original whole sleeve paint relationships are rigidly registered and recolored ivory inside Gemini own lining contours. Original native garment outer silhouette is not substituted for the Gemini garment.',tailLocalReturns:includeTail?tailUnits.map(({id,source,paintSha256})=>({id,source,paintSha256,scale:1,geometryEdits:[],scope:'Native closed local return paint only, recolored violet and rigidly turned along the same complete cat-tail silhouette. Not a new native component count.'})):[],tailStatus:includeTail?'Three local native tail returns rendered':'R31 follow-up removes these three native return parcels; current tail uses the documented continuous authored S-axis surface.'};
}

export function geminiNativeTailReturns(){
 const one=(unit,name,tf)=>g('gemini-r3-tail-native-'+name,namespace(tailUnits[unit].svg,'gemini-r3-tail-'+name),tf);
 return one(0,'lower-s-return','translate(35.8 167.7) rotate(12 3 6)')+
  one(1,'upper-fur-turn','translate(54.4 153.3) rotate(68 2 3)')+
  one(1,'tip-fur-turn','translate(42.8 180.4) rotate(78 2 3)');
}

export function geminiCentralForelock(tintedNativeCrown){
 const d='M65.8 22.1C62.7 25.6 61.8 29.7 63.5 33.1C64.7 35.2 66 37.7 68 39C70.1 38.5 72 36.8 72.9 34.8C74.6 30.8 73.1 26.1 70.7 23.5C68.8 21.6 67.2 21.2 65.8 22.1Z';
 const defs='<defs><linearGradient id="gemini-r3-central-lock-tone" gradientUnits="userSpaceOnUse" x1="63" y1="28" x2="73.6" y2="37"><stop stop-color="#515da0"/><stop offset=".3" stop-color="#7c86c8"/><stop offset=".58" stop-color="#8c94d4"/><stop offset="1" stop-color="#515c9b"/></linearGradient></defs>';
 return g('gemini-r3-thick-central-tapered-forelock',defs+p(d,'url(#gemini-r3-central-lock-tone)','#414d81',.18)+clip('gemini-r3-central-source-paint',d,
  g('gemini-r3-native-crown-paint',namespace(tintedNativeCrown,'gemini-r3-central-source'))+
  p('M65.3 25.2C63.6 31 65.8 38.1 67.8 42.2C67.9 38.2 66 34.4 66.1 30.7Z','#7e89ce','none',0,'opacity=".72"')+
  p('M71 27.2C73 33 72.7 39.1 69.8 42.4C71.4 37.6 70.9 32.5 69.7 29.2Z','#505b9e','none',0,'opacity=".65"')+
  l('M65.1 27.1C64.6 31.8 66 36.9 67.5 39.4','#a3afe3',.16,'opacity=".66"')));
}

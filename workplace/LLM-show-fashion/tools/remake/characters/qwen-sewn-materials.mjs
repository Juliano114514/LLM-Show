import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {namespace} from '../../fashion-character.mjs';
import {path as p,clip,group as g} from '../../fashion-brushwork.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const bank=JSON.parse(fs.readFileSync(path.join(root,'ai-workspace/workspace/research/native-material-units/inspection/placed-paths.json'),'utf8'));
const used=new Map(),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const sleeveFile=path.join(root,'ai-workspace/workspace/research/official-female-catalog/extracted/1017384-448.swf/frames/1.svg');
const whiteFile=path.join(path.dirname(root),'../qq-show-fashion/fashion/extracted/1001072-442.swf/frames/1.svg');
const sleeveBytes=fs.readFileSync(sleeveFile),whiteBytes=fs.readFileSync(whiteFile);
const placed=entry=>`<g transform="matrix(${entry.matrix.join(' ')})">${entry.markup}</g>`;
const redToBlue=hex=>{const r=parseInt(hex.slice(1,3),16),t=Math.max(0,Math.min(1,(r-49)/141)),a=[29,35,65],b=[100,124,165];return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const whiteToSilk=hex=>{const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),t=Math.max(0,Math.min(1,((c[0]*.23+c[1]*.65+c[2]*.12)/255-.43)/.57)),a=[135,148,182],b=[255,252,255];return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const sleeveEntries=bank['1017384-448'].paths.filter(entry=>entry.definitionId==='shape4');
const sleevePaint=sleeveEntries.map(placed).join('').replace(/#[a-f\d]{6}/gi,redToBlue);
const whitePaint=(`<defs>${bank['1001072-442'].defs}</defs>`+bank['1001072-442'].paths.map(placed).join('')).replace(/#[a-f\d]{6}/gi,whiteToSilk);
const point=a=>a?.point||a;
const rigid=(s,e,a,b)=>{const angle=Math.atan2(b[1]-a[1],b[0]-a[0])-Math.atan2(e[1]-s[1],e[0]-s[0]),c=Math.cos(angle),n=Math.sin(angle);return [c,n,-n,c,a[0]-c*s[0]+n*s[1],a[1]-n*s[0]-c*s[1]];};
const half=(at,axis,lo,hi)=>{const q=(u,v)=>[at[0]+axis[0]*u-axis[1]*v,at[1]+axis[1]*u+axis[0]*v];return 'M'+[q(lo,-80),q(hi,-80),q(hi,80),q(lo,80)].map(x=>x.join(' ')).join('L')+'Z';};
const unit=(a,b)=>{const n=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[0]-a[0])/n,(b[1]-a[1])/n];};

export function qwenSewnArmPaint(id,side,anchors){
 const s=point(anchors.shoulder),e=point(anchors.elbow),w=point(anchors.handAttachment);
 const source=side==='screenLeft'?{s:[54,55],e:[48,91],w:[44,118]}:{s:[83,62],e:[92,94],w:[103,119]};
 const upper=rigid(source.s,source.e,s,e),fore=rigid(source.e,source.w,e,w),u=unit(s,e),v=unit(e,w);
 const raw=clip('qw-r3-mother-side-'+id,side==='screenLeft'?'M0 0H70V226H0Z':'M70 0H140V226H70Z',namespace(sleevePaint,'qw-r3-mother-'+id));
 used.set(id,{source:'1017384-448',sourceSvgSha256:sha(sleeveBytes),definition:'shape4',placedPathIndices:sleeveEntries.map(e=>e.placedPathIndex),kind:'complete actual sleeve paint, excluding skin/rose/lace',upperMatrix:upper,forearmMatrix:fore,scale:1,target:{s,e,w},note:'Rigid sewn upper/forearm fields are joined at the actual elbow; the Qwen sleeve casing and native target hand/stub define coverage.'});
 return clip('qw-r3-upper-field-'+id,half(e,u,-100,2),`<g transform="matrix(${upper.join(' ')})">${namespace(raw,id+'-upper')}</g>`)+
  clip('qw-r3-fore-field-'+id,half(e,v,-1,Math.hypot(w[0]-e[0],w[1]-e[1])+3),`<g transform="matrix(${fore.join(' ')})">${namespace(raw,id+'-fore')}</g>`);
}

export function qwenSewnHangingFaces(id,side,e,outerTip,returnTip){
 // Both actual sleeve mothers keep their complete internal curves and paint.
 // They become the two sewn faces of Qwen's own wide suspended sleeve. This
 // replaces the R28 use of a skirt pressure field rotated into a sleeve.
 const left=clip('qw-r3-left-mother-'+id,'M0 0H70V226H0Z',namespace(sleevePaint,'qw-r3-left-'+id));
 const right=clip('qw-r3-right-mother-'+id,'M70 0H140V226H70Z',namespace(sleevePaint,'qw-r3-right-'+id));
 const outerRoot=[e[0]+(side==='screenLeft'?-5.5:5.5),e[1]],innerRoot=[e[0]+(side==='screenLeft'?5.5:-5.5),e[1]+1];
 const a=rigid([54,55],[44,118],outerRoot,outerTip),b=rigid([83,62],[103,119],innerRoot,returnTip);
 used.set(id+'-hanging',{source:'1017384-448',sourceSvgSha256:sha(sleeveBytes),definition:'shape4',kind:'two complete actual sleeve cloth faces rigidly re-sewn inside Qwen wide sleeve casing',matrices:[a,b],scale:1,targetRoot:e,outerTip,returnTip,excludes:'No waist-hung skirt field, skin or separate lace/rose is pasted into the sleeve.'});
 return `<g transform="matrix(${a.join(' ')})">${namespace(left,id+'-outer')}</g><g transform="matrix(${b.join(' ')})">${namespace(right,id+'-inner')}</g>`;
}

export function qwenFittedSilkBodice(boundary){
 const id='qw-r3-fitted-silk';
 used.set('white-bodice',{source:'1001072-442',sourceSvgSha256:sha(whiteBytes),kind:'complete native fitted white-garment paint',rigidTransform:'identity',scale:1,ownBoundary:boundary,note:'Native pressure/return construction sits inside Qwen closed standing-collar bodice; Qwen frogs, collar, chest chains and sash remain separate own components.'});
 return clip(id,boundary,namespace(whitePaint,id+'-mother')+
  `<defs><linearGradient id="${id}-waist" x1="61" y1="80" x2="71" y2="85" gradientUnits="userSpaceOnUse"><stop stop-color="#8f9dbd" stop-opacity=".55"/><stop offset=".55" stop-color="#bdc8dd" stop-opacity=".27"/><stop offset="1" stop-color="#f7f5fd" stop-opacity="0"/></linearGradient></defs>`+
  g(id+'-waist-compression',p('M57.1 74.5C58.6 78.4 61.8 79.7 63.6 82.4C64.5 84.5 64.4 86.5 63.2 89.3L60.6 88.9C61.4 86.3 61.1 83.9 59.7 81.8C58.2 79.3 57.3 77.2 57.1 74.5Z',`url(#${id}-waist)`)+p('M65.2 85.2C68 86.1 71 86.2 74.2 84.9C72.1 87.1 68.4 87.6 65.2 85.2Z','#e4e7f1')));
}

export const qwenSewnClothProvenance=()=>({sources:[{source:'1017384-448',svg:sleeveFile,sha256:sha(sleeveBytes),definition:'shape4',pathCount:sleeveEntries.length},{source:'1001072-442',svg:whiteFile,sha256:sha(whiteBytes)}],placements:[...used.values()],review:'Derived character sewing construction; native-source use does not imply art100 or integration98.'});

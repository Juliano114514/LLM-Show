import fs from 'node:fs';
import crypto from 'node:crypto';
import {namespace} from '../../fashion-character.mjs';

const file=new URL('../../../ai-workspace/workspace/research/native-material-units/inspection/placed-paths.json',import.meta.url);
const bytes=fs.readFileSync(file),data=JSON.parse(bytes),uses=new Map();
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const source=(id,predicate)=>`<defs>${data[id].defs}</defs>`+data[id].paths.filter(predicate).map(e=>`<g transform="matrix(${e.matrix.join(' ')})">${e.markup}</g>`).join('');
function navy(s){return s.replace(/#[a-f\d]{6}/gi,h=>{
 const rgb=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),v=Math.max(...rgb)/255;
 const a=v<.48?[23,38,61]:[52,73,104],b=v<.48?[52,73,104]:[125,149,177],t=v<.48?v/.48:(v-.48)/.52;
 return '#'+a.map((n,i)=>Math.round(n+(b[i]-n)*t).toString(16).padStart(2,'0')).join('');
});}
const sleeveMother=navy(source('1017384-448',e=>e.definitionId==='shape4'));
const bodyMother=navy(source('1017384-448',e=>e.definitionId==='shape2'));
const hangingMother=navy(source('1017290-421',e=>e.definitionId==='shape0'&&e.placedPathIndex>=6));
const point=p=>p.point||p;
const angle=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
function clip(id,d,s){return `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${id})">${s}</g>`;}
// R15: own elbow compression uses each existing target arm axis. The sleeve
// outline, native placements and palm/cuff contacts remain unchanged. Native
// 1017384 shape4 at(38,74,22,37) supplies the unequal short returned planes.
function elbowCompression(id,target){
 const unit=a=>{const n=Math.hypot(...a);return a.map(v=>v/n);};
 const up=unit(target.s.map((v,i)=>v-target.e[i])),fore=unit(target.w.map((v,i)=>v-target.e[i]));
 let across=[-up[1],up[0]];if(across[0]*fore[0]+across[1]*fore[1]<0)across=across.map(v=>-v);
 const n=v=>Number(v.toFixed(6)),tf='matrix('+[...across,...up,...target.e].map(n).join(' ')+')',key='ds-r15-elbow-'+id;
 const p=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
 return '<g data-component="deepseek-r15-elbow-compression-'+id+'" transform="'+tf+'"><defs><linearGradient id="'+key+'" gradientUnits="userSpaceOnUse" x1="-2" y1="3.7" x2="1.8" y2="1.1"><stop stop-color="#344f6d"/><stop offset=".48" stop-color="#5c7996"/><stop offset="1" stop-color="#344f6c"/></linearGradient></defs>'+
 p('M-3.2 5.1C-1.8 3.97-.56 2.2 2.82 .49C1.79 2.05 .84 2.71-.18 3.01C-1.58 3.48-2.04 4.81-3.2 5.1Z','#1c314b')+
 p('M-2.66 4.79C-1.13 3.76 .26 2.31 2.45 1.23C1.39 2.66 .64 3.24-.57 3.67C-1.33 3.93-2.16 4.67-2.66 4.79Z','url(#'+key+')')+
 p('M-2.64 -.95C-.81 -.92 .96 -.14 2.81 .24C1.85 -.61 .72 -1.38-.57 -1.47C-1.52 -1.5-2.3 -1.31-2.64 -.95Z','#233b56')+
 p('M-2.2 -.76C-.71 -.88 .53 -.18 1.38 .11C.27 .25-1.22 -.16-2.2 -.76Z','#687f98')+
 p('M-1.91 7.33C-.56 5.55 .73 4.43 1.82 3.77C1.06 5.05 .43 5.76-.53 6.15C-1.07 6.42-1.46 7.08-1.91 7.33Z','#263f5b')+
 p('M-.99 6.27C-.22 5.77 .53 4.96 1.14 4.57C.66 5.64 .02 6.14-.99 6.27Z','#526f8b')+
 '<path d="M-1.42 3.91Q-.29 3.24 .38 2.65M-.68 -1.1Q.12 -1.04 .76 -.62M-.8 6.05Q-.1 5.67 .27 5.23" fill="none" stroke="#879caf" stroke-width=".075" stroke-linecap="round"/></g>';
}
export function completeNativeSleevePressure(id,side,anchors,d){
 const right=side==='right',src=right?{s:[87,62],e:[96,92],w:[103,122]}:{s:[50,61],e:[47,92],w:[40,122]};
 const target={s:point(anchors.shoulder),e:point(anchors.elbow),w:point(anchors.anatomicalWrist)};
 const upper=angle(target.s,target.e)-angle(src.s,src.e),lower=angle(target.e,target.w)-angle(src.e,src.w);
 const region=right?'M82 45H140V140H98L95 110L88 82Z':'M0 45H57L55 83L52 111L46 138H0Z';
 const raw=clip('ds-mother-region-'+id,region,namespace(sleeveMother,'ds-whole-sleeve-'+id));
 const tf=a=>`translate(${target.e.join(' ')}) rotate(${a}) translate(${-src.e[0]} ${-src.e[1]})`;
 const blend=(lower)=>{const key='ds-native-sleeve-joint-'+id+(lower?'-lower':'-upper');return `<defs><linearGradient id="${key}-ramp" gradientUnits="userSpaceOnUse" x1="0" y1="90.8" x2="0" y2="93.6"><stop stop-color="white" stop-opacity="${lower?0:1}"/><stop offset="1" stop-color="white" stop-opacity="${lower?1:0}"/></linearGradient><mask id="${key}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><path d="M0 0H140V226H0Z" fill="url(#${key}-ramp)"/></mask></defs><g mask="url(#${key})">${namespace(raw,id+(lower?'-lower':'-upper'))}</g>`;};
 const top=blend(false),bottom=blend(true);
 uses.set(id,{source:'1017384-448',sourceShape:'complete shape4 sleeve construction; lace/skin/bodice/flower omitted',side,sourceAnchors:src,targetAnchors:target,upperRotation:upper,forearmRotation:lower,jointPaintTransition:'Complementary source-space90.8..93.6 alpha ramps; native wrinkles stay sharp, no hard rectangular paint slice',scale:1,support:d});
 return clip('ds-whole-sleeve-support-'+id,d,`<g data-complete-native-sleeve-pressure="${id}" opacity=".83"><g transform="${tf(upper)}">${top}</g><g transform="${tf(lower)}">${bottom}</g></g>${elbowCompression(id,target)}`);
}
export function completeNativeBodicePressure(id,d){
 uses.set(id,{source:'1017384-448',sourceShape:'complete shape2 bodice, paths51..57',transform:'identity',scale:1,support:d});
 return clip('ds-whole-bodice-support-'+id,d,`<g data-complete-native-bodice-pressure="${id}" opacity=".77">${namespace(bodyMother,'ds-whole-bodice-'+id)}</g>`);
}
export function completeNativeHangingPressure(id,d){
 uses.set(id,{source:'1017290-421',sourceShape:'Complete native single-hem gown gradient/return planes6..41; printed floral base/silhouette0..5 omitted',transform:'translate(0 13)',scale:1,support:d});
 return clip('ds-whole-hanging-support-'+id,d,`<g data-complete-native-hanging-pressure="${id}" opacity=".78">${`<g transform="translate(0 13)">${namespace(hangingMother,'ds-whole-hanging-'+id)}</g>`}</g>`);
}
export function cottonBodiceVolume(d){
 const p=(d,f)=>`<path d="${d}" fill="${f}"/>`;
 const defs='<defs><linearGradient id="ds-cotton-full-left" gradientUnits="userSpaceOnUse" x1="59" y1="72" x2="63" y2="73"><stop stop-color="#b8c3d5"/><stop offset=".52" stop-color="#d3dce8"/><stop offset="1" stop-color="#fbfbfe"/></linearGradient><linearGradient id="ds-cotton-full-right" gradientUnits="userSpaceOnUse" x1="76" y1="73" x2="81" y2="73"><stop stop-color="#fbfbfe"/><stop offset=".55" stop-color="#d9e1ec"/><stop offset="1" stop-color="#acbdd3"/></linearGradient><linearGradient id="ds-cotton-full-underbust" gradientUnits="userSpaceOnUse" x1="68" y1="78" x2="69" y2="85"><stop stop-color="#e6ebf3" stop-opacity="0"/><stop offset=".8" stop-color="#bdcbdc" stop-opacity=".73"/><stop offset="1" stop-color="#8c9fb9" stop-opacity=".65"/></linearGradient></defs>';
 const left=p('M62.2 62.2C62.5 66.1 60.1 68.1 60.4 72.5C60.6 76.3 63.2 80.7 64.7 83.5C60.1 81.8 57.9 78.7 58.4 74C58.8 69.9 61.2 66.1 62.2 62.2Z','url(#ds-cotton-full-left)')+
  p('M63.4 63.4C64.3 67.5 62.9 71.5 63.4 75.8C63.6 78.6 65.1 81.4 65.7 83.6C63.4 80.9 62 77.8 62 74.6C62 70.5 63.9 67.1 63.4 63.4Z','#d7dfeb')+
  p('M65.7 64.1C65.8 68.7 65.1 72.9 65.5 77.2C65.8 80.2 66.4 82.2 67 84L65.4 83.5C64.6 80.4 64.2 77.8 64.5 74.7C64.7 70.7 65.9 67.8 65.7 64.1Z','#bfcddd')+
  p('M62.2 65.8C61.9 69.4 60.4 72.9 61.2 76.3C61.7 78.9 63.3 81.1 64.2 82C61.1 80.1 59.8 77.3 60.1 74.8C60.5 71.4 62 68.5 62.2 65.8Z','#fffefd');
 const right=p('M77.7 62.9C78.7 66.9 81.1 69.5 81.2 73.3C81.5 78.3 78.4 82 74.4 83.4C76.6 79.8 78.9 76.2 78.9 72.6C78.9 68.6 77.4 65.7 77.7 62.9Z','url(#ds-cotton-full-right)')+
  p('M75.5 64.1C75.1 68.4 76.6 72.8 76.4 76.2C76.2 79.6 75.2 82 74.8 83.6C77 81.4 77.8 78.5 77.6 75.7C77.5 71.1 75.7 67.4 75.5 64.1Z','#bdcadd')+
  p('M77.5 67.7C78.1 71.2 79.1 73.8 78.2 77.5C79.8 74.7 79.1 70.8 77.5 67.7Z','#fffefd');
 const under=p('M57.5 77C60 81.6 64.7 82.9 69.2 83C74.9 83 80.1 80.2 82.2 76.2C82.3 80 78.2 84.3 70.3 85C62.9 85.4 58.7 82.5 57.5 77Z','url(#ds-cotton-full-underbust)')+
  p('M59.4 80.4C62.7 82.8 65.5 83.4 68.5 83.6L67 84.2C63.8 84 61 83.1 59.4 80.4Z','#b1bfd3')+
  p('M74.5 83.5C77.4 82.7 79.2 81.4 80.7 79.3C80.1 81.6 78.1 83.5 75.9 84.1Z','#acbcd1');
 uses.set('cotton-bib-whole-volume',{source:'1001072-442 complete cotton body, paths0..20 studied',kind:'New own connected cotton geometry, not copied original path data',support:d,pressureRoots:'Own collar62..78/63, convex bust60..81/73, compressed underbust58..82/84'});
 return defs+clip('ds-whole-cotton-bib-support',d,`<g data-whole-cotton-bodice-volume="true">${left}${right}${under}</g>`);
}
export function wholeClothProvenance(){return {kind:'transparent complete native cloth construction derivatives',inspectionSource:'ai-workspace/workspace/research/native-material-units/inspection/placed-paths.json',inspectionSha256:sha(bytes),nativeSources:['1017384-448','1017290-421','1001072-442'],placements:[...uses].map(([id,use])=>({id,...use})),method:'Full original sleeve, bodice and waist-hung closed pressure groups are retained together. Sleeve segments use separate rigid placement about the annotated elbow; source length is never stretched. Own garment boundaries/cuffs and native target palms/stubs remain the final support. Full hanging pressure is clipped to the own dress, not used as a new scalloped garment silhouette. White cotton is newly drawn as a connected bib/convex bust/underbust system after studying the complete original cotton body. Source authenticity is not an art score.'};}

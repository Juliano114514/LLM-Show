import {geminiNativeLiningMother} from './gemini-round3-surfaces.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {strip,namespace} from '../../fashion-character.mjs';
const patchCache=new Map();
export function geminiNativePatch(id,name,{x=0,y=0,angle=0,tone='white',mirror=false}={}){
 let raw=patchCache.get(id);if(!raw){raw=strip(fs.readFileSync(new URL(`../../../ai-workspace/workspace/research/native-material-units/units/${id}/paint-patch-local.svg`,import.meta.url),'utf8'));patchCache.set(id,raw);}
 const masks=[];let paint=raw.replace(/<mask\b[\s\S]*?<\/mask>/g,m=>`GEMINI_CLOTH_MASK_${masks.push(m)-1}_END`);
 paint=paint.replace(/#[a-f\d]{6}/gi,h=>{const a=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),v=(a[0]*.23+a[1]*.65+a[2]*.12)/255;const lo=tone==='navy'?[35,33,57]:[139,120,158],hi=tone==='navy'?[145,126,174]:[255,249,255];return '#'+lo.map((n,i)=>Math.round(n+(hi[i]-n)*v).toString(16).padStart(2,'0')).join('');});
 paint=paint.replace(/GEMINI_CLOTH_MASK_(\d+)_END/g,(_,i)=>masks[+i]);
 return group('gemini-r4-source-pressure-'+name,namespace(paint,'gemini-r4-patch-'+name),`translate(${x} ${y}) rotate(${angle})${mirror?' scale(-1 1)':''}`);
}

import {path as p,line as l,group,clip} from '../../fashion-brushwork.mjs';
// Only closed pressure-plane geometry is borrowed. The original clothes,
// outlines, lace, motifs, skin and native garment silhouette are not exported.
const read=(id,shape)=>{
 const svg=fs.readFileSync(new URL(`../../../ai-workspace/workspace/research/official-female-catalog/extracted/${id}.swf/frames/1.svg`,import.meta.url),'utf8');
 const body=svg.match(new RegExp(`<g\\b[^>]*id="${shape}"[^>]*>([\\s\\S]*?)<\\/g>`))?.[1];
 if(!body)throw new Error('Missing native local material '+id+'/'+shape);
 return [...body.matchAll(/<path\b[^>]*\/>/g)].map(m=>m[0].match(/\sd="([^"]+)"/)?.[1]);
};
const long=read('1017384-430','shape0'),sleeve=read('1017384-448','shape4'),bodice=read('1017384-448','shape2');
const P={navy:['#55517a','#24243b','#37344f','#71638e','#423b5f','#5b4b77'],white:['#dfd5e6','#ac9abf','#c4b2d3','#fbf5ff','#c9bddb','#e9e0f0'],purple:['#ad91ca','#675384','#8870a8','#c5a4dc','#8c78b3','#b79bce']};
export function nativeClothPlanes(kind,name,{tone='navy',transform=''}={}){
 const data=kind==='long'?long:kind==='bodice'?bodice:sleeve;
 const ids=kind==='long'?[2,3,6,8,9,11]:kind==='bodice'?[3,4,5,6]:kind==='left'?[18,19,20,21,22,23,24,26]:[2,3,4,7,9,11,14,16];
 const placement=kind==='long'?'translate(72.8 156.6)':kind==='bodice'?'translate(74.45 93.25)':'translate(73.6 87.45)';
 const palette=P[tone],paint=ids.map((i,j)=>p(data[i],palette[j%palette.length])).join('');
 return group('gemini-local-native-pressure-'+name,group('source-placement',paint,placement),transform);
}
export function whiteChestPressure(){
 const defs='<defs><linearGradient id="gemini-ivory-chest-soft" x1="0" y1=".1" x2=".85" y2="1"><stop stop-color="#fffaff"/><stop offset=".46" stop-color="#dfd4e9"/><stop offset="1" stop-color="#c1afce"/></linearGradient></defs>';
 return defs+p('M62.5 60.1C65.4 60.6 68.6 62.1 69.3 64.8C67.8 64.6 66.1 63.3 64.4 63.1L61.8 63.8Z','url(#gemini-ivory-chest-soft)')+
 p('M78.5 61.2C78.4 64.8 75.9 67.6 73.5 69.4C74.6 66.5 76.4 64.2 75.7 62.7Z','#c7b5d3')+
 p('M62.2 66.8C65.2 67.1 67.9 69.4 69.2 71.3L67.3 70.9C65.7 68.8 63.7 68.4 62.2 66.8Z','#eee4f4')+
 l('M62.2 59.5C65.6 60.7 67.7 61.8 69.5 64.1M77.1 61.3C77.2 64.2 75.6 66.4 74 67.7','#fffaff',.18);
}
export function violetPressure(){
 return p('M59.1 80.1C62.6 80.4 65.8 82.7 68.3 83.1C65.9 83.7 63.4 82.9 61.9 83L58.6 82.5Z','#bca0d6')+
 p('M75.5 84.1C76.9 84.9 78.1 85.8 80.9 86.6L79.3 89.5C78.2 87.6 77.7 86.8 75.5 84.1Z','#775d98')+
 p('M66 87.1C69.2 86.3 72 85.8 73.4 85.8C71.8 87.3 69.6 87.5 67.7 89L65.1 90.9Z','#766590')+
 l('M60.3 80.9C62.8 81.3 65 83 66.3 83.3M75.7 86C77.7 86.5 78.6 87.3 79.1 88.4','#dcc2ec',.16);
}
export function shortSkirtPressure(){
 return p('M60.7 101.8C58.7 107.4 57.7 111 55.5 114.9L54.3 118.8C54 114.8 56.5 111.8 56.8 109C57.3 105.7 59 103.5 60.7 101.8Z','#655984')+
 p('M72.1 103C69.9 109.8 72 114.1 69.6 118.5L70.6 122.6C74.1 117.1 72 111.7 74.6 105.3Z','#29273f')+
 p('M79 104.4C81.9 108.7 81 114.5 84.8 118.1L82.1 121.3C82.5 116.3 79.6 112 79 104.4Z','#8675a2')+
 l('M61 103.2C59.8 107.8 59 110.5 57 113.4M75.7 105.2C74.2 108.5 75.5 111.8 74.5 113.6','#a38ab9',.17);
}
export function liningPressure(){
 return p('M76.7 113.3C75.4 118.8 76.8 123.1 74.9 127.9L76.6 129.4C76.3 124.9 78.4 122.1 77.8 117.8Z','#b9a5cb')+
 p('M81.2 117.4C79.6 122.3 81.9 125.1 79.1 130.2C81.9 129.3 83.5 125.1 81.2 117.4Z','#eee3f6')+
 p('M87.2 121.7C85.6 123.3 86.4 126.3 85.5 128.5L87 129C87.8 126.7 86.2 125 87.2 121.7Z','#ac97c1')+
 l('M77.8 119.7C77.4 123.1 77.9 125.8 76.6 127.9M83.2 122C82.7 124.4 84 126.7 82.4 128.7','#fffaff',.2);
}
export function hangingPressure(d,name,side){
 const id='gemini-r4-panel-'+name;
 const defs=`<defs><linearGradient id="${id}-face" x1="0" y1=".15" x2="1" y2=".75"><stop stop-color="#292a49"/><stop offset=".35" stop-color="#60598c"/><stop offset=".55" stop-color="#76709f"/><stop offset="1" stop-color="#33314f"/></linearGradient><linearGradient id="${id}-return" x1="0" y1="0" x2="1" y2=".4"><stop stop-color="#b398ce"/><stop offset=".5" stop-color="#796795"/><stop offset="1" stop-color="#504363"/></linearGradient></defs>`;
 const field=side==='left'?
 p('M53 107C49.7 117.6 46.5 126.8 42 137.1C40.7 140.4 39.9 144.2 39.3 148.4L40.5 151.5C42 143.8 46.4 134.2 48.1 127C50.3 119.3 51.7 113.8 53 107Z',`url(#${id}-face)`)+
 p('M37 145.9C40.7 141.4 43.8 135.2 45.5 129.3C45.3 136.3 42.3 141.5 41.4 147.4Q42.7 148.8 45.1 149.5C43.9 151.7 42.1 153.1 40.4 153.6C38.7 152.4 37.4 149.8 37 145.9Z',`url(#${id}-return)`)+
 p('M40.8 143.5C39.8 147.3 40.9 150.4 43.5 151.7Q42 153.3 40.1 154.2C38 151.2 38.7 147.7 40.8 143.5Z','#37304d')+
 p('M54.2 108.7C53.9 113.3 55.4 115.5 56.8 118.7L54.9 123C54.5 118.8 51.4 115.7 54.2 108.7Z','#34304d')+
 l('M39.4 145.8C40.5 142.6 41.3 140.6 42.7 137.8M45.7 127.7C46.4 124.5 47.3 121.6 48.2 119.2','#b29acb',.15):
 p('M80.5 112C85.7 124.7 85.5 135.2 87.7 145.7C88.8 151 90.6 154.2 91.2 160.4L94.6 156.1C91.5 149.3 92 145.8 89.5 138.1C87.9 132.9 85.4 118.8 80.5 112Z',`url(#${id}-face)`)+
 p('M86.9 136.2C89.3 142.2 88.5 148.2 91.7 152.7Q92.8 154.2 93.9 155.5C93.6 157.4 92.4 159.3 90.8 160.6Q88.8 160.4 87.2 158.8C88.6 153.8 85.5 147.4 86.9 136.2Z',`url(#${id}-return)`)+
 p('M90.4 149.8C90.9 152.9 92 155.3 94.7 156.1C93.7 158.7 92.5 160.7 90.8 162C89.8 158.9 91.3 155.5 90.4 149.8Z','#3d3153')+
 p('M81.1 115.8C84 122.2 82.3 127.3 84.2 132.5L83 138C81.9 129.3 79.8 122.4 81.1 115.8Z','#29273f')+
 l('M88.1 146.3C88.5 150.3 90 153.4 90.2 155.8M85.8 132.7C85.3 128.2 84.9 125.6 84.1 122.7','#af94c7',.15);
 return defs+clip('gemini-long-pressure-'+name,d,field);
}

export const geminiIvoryDrapeDefs='<defs><radialGradient id="gemini-r4-ivory-drape" cx=".31" cy=".29" r=".88"><stop stop-color="#fffaff"/><stop offset=".3" stop-color="#f6eefb"/><stop offset=".59" stop-color="#e6d8ef"/><stop offset=".8" stop-color="#cdb8df"/><stop offset="1" stop-color="#a992bc"/></radialGradient></defs>';
export function geminiSleevePressure(side,name,whiteD,{family='standard'}={}){
 const patterns={
 'standard-left':[[44,68,13],[39,97,-24],[49,78,9]],
 'standard-right':[[103,90,34],[99,111,-14],[94,83,-36]],
 'pose-0-left':[[43,76,8],[40,109,-27],[48,93,-22]],
 'pose-0-right':[[99,85,-14],[101,113,9],[94,95,-27]],
 'pose-1-left':[[43,88,20],[42,110,-19],[49,85,27]],
 'pose-1-right':[[90,100,-17],[91,121,-2],[89,96,-23]],
 'pose-3-left':[[44,80,6],[43,111,-25],[48,96,-17]],
 'pose-3-right':[[91,80,-8],[93,111,-6],[87,96,-29]]
 };
 const v=patterns[family+'-'+side];if(!v)throw Error('Unknown Gemini drape pressure '+family+'/'+side);
 const [[x,y,a],[xx,yy,aa],[dx,dy,da]]=v;
 const ivory=geminiNativePatch('cloth-white-side-return',name+'-main-return',{x,y,angle:a})+geminiNativePatch('cloth-white-pressure-fork',name+'-local-pressure',{x:xx,y:yy,angle:aa});
 const dark=geminiNativePatch('cloth-red-sleeve-return',name+'-navy-elbow',{x:dx,y:dy,angle:da,tone:'navy'});
 const mask='gemini-r4-dark-excludes-white-'+name;
 const darkMask=`<defs><mask id="${mask}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><path d="M0 0H140V226H0Z" fill="white"/><path d="${whiteD}" fill="black"/></mask></defs>`;
 return darkMask+`<g mask="url(#${mask})">${dark}</g>`+clip('gemini-r4-ivory-pressure-'+name,whiteD,geminiNativeLiningMother(name,whiteD,{side,family})+ivory);
}

export function geminiMaterialProvenance(){
 return [...patchCache.keys()].map(id=>{const file=new URL(`../../../ai-workspace/workspace/research/native-material-units/units/${id}/paint-patch-local.svg`,import.meta.url),bytes=fs.readFileSync(file),meta=JSON.parse(fs.readFileSync(new URL('metadata.json',file),'utf8'));
 const sha=crypto.createHash('sha256').update(bytes).digest('hex');if(sha!==meta.files.paintPatchLocal.sha256)throw Error('Gemini source pressure unit changed '+id);
 return {unit:id,source:meta.source,patchSha256:sha,originalPathDataEdits:[],scale:1,autonomousSilhouette:false,use:'Original internal pressure curves/paint kept together and recolored ivory/navy. Rigid registration to sleeve/ankle pressure points inside own complete garment. Source boundary never becomes own garment outer edge.'};});
}

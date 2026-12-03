import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {namespace} from '../../fashion-character.mjs';
import {group as g,clip} from '../../fashion-brushwork.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
let bank,records;
const pt=e=>e.point||e,deg=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
function velvet(s){return s.replace(/#[a-f\d]{6}/gi,h=>{
 if(h.toLowerCase()==='#000000')return '#100d18';
 const r=parseInt(h.slice(1,3),16),t=Math.min(1,r/205);
 const a=[20,15,28],b=[91,63,84];return '#'+a.map((x,i)=>Math.round(x+(b[i]-x)*t).toString(16).padStart(2,'0')).join('');
});}
function leather(s){return s.replace(/#[a-f\d]{6}/gi,h=>{
 const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 // The mother shoe contains warm leather and an open-toe skin plane, not
 // just gray pixels. Repaint all its closed planes to the same opaque boot
 // leather, retaining the mother sole/heel contour and local paint turns.
 const t=(c[0]*.3+c[1]*.58+c[2]*.12)/255,a=[14,12,22],b=[119,86,108];return '#'+a.map((x,i)=>Math.round(x+(b[i]-x)*t).toString(16).padStart(2,'0')).join('');
});}
export async function loadGrokGarmentMothers(){
 if(bank)return;
 const clothPath=path.join(root,'ai-workspace/workspace/research/native-material-units/inspection/placed-paths.json'),shoePath=path.join(root,'ai-workspace/workspace/mix-catalog/placed-paths.json');
 const cb=await fs.readFile(clothPath),sb=await fs.readFile(shoePath),cloth=JSON.parse(cb),shoes=JSON.parse(sb);
 bank={upper:cloth['1017384-448'],gown:cloth['1017384-430'],right:shoes['1005959-415'],left:shoes['1005959-418']};
 records={clothBankSha256:sha(cb),shoeBankSha256:sha(sb),sources:{}};
 for(const [key,id,folder]of [['upper','1017384-448','ai-workspace/workspace/research/official-female-catalog/extracted'],['gown','1017384-430','ai-workspace/workspace/research/official-female-catalog/extracted'],['right','1005959-415','../../qq-show-fashion/fashion/extracted'],['left','1005959-418','../../qq-show-fashion/fashion/extracted']]){
  const file=path.join(root,folder,id+'.swf/frames/1.svg');records.sources[key]={id,svgSha256:sha(await fs.readFile(file)),source:path.relative(path.dirname(root),file).replaceAll('\\','/')};
 }
}
function replaceSubpath(d,start,replacement){
 const at=d.indexOf(start);if(at<0)throw Error('Missing native pressure subpath '+start);
 const end=d.indexOf(' M',at+1);return d.slice(0,at)+replacement+(end<0?'':d.slice(end));
}
function pressureCurves(index,entry){
 let d=entry.attrs.d;
 // Retain every native paint layer/subpath. Only the load-bearing boundaries
 // are locally re-curved; palette, placement and the rest of each form stay.
 if(index===52)d=d.replace('L3.85 -14.4 1.45 -14.75 -0.25 -15.1 -3.65 -14.05 -10.7 -13.75','C4.1 -14.1 1.7 -15.05 -0.25 -15.1C-1.15 -15 -2.1 -14.35 -3.65 -14.05C-5.6 -13.6 -8.45 -13.85 -10.7 -13.75');
 if(index===53)d=d.replace('L-3.65 -14.05 -0.25 -15.1 1.45 -14.75 3.85 -14.4 6.6 -14.55','C-8.45 -13.85 -5.6 -13.6 -3.65 -14.05C-2.1 -14.35 -1.15 -15 -0.25 -15.1C1.7 -15.05 4.1 -14.1 6.6 -14.55');
 if(index===56)d=replaceSubpath(d,'M7.35 -22.85','M7.35 -22.85C5.8 -23.4 3.5 -23.1 1.55 -21.95C0.1 -20.8 -0.65 -20.5 -1.65 -20.9C-4.6 -22.2 -7.4 -22.95 -9.75 -22.55C-11.4 -22.2 -12.05 -21.15 -11.4 -20.05C-10.8 -18.95 -9 -18.65 -7.4 -18.65C-4.9 -18.65 -3 -19.7 -0.3 -19.7C1.3 -19.7 2.4 -18.9 4.1 -18.7C6.8 -18.35 8.1 -19.35 8.1 -20.65C8.1 -21.5 7.65 -22.3 7.35 -22.85');
 if(index===91)d=replaceSubpath(d,'M16.85 -3.5','M16.85 -3.5C17.2 -1.5 18 0.2 18.55 1.65C19.4 3.8 20.35 6.8 21 9.9C21.6 13.3 22.2 18.4 21.55 22.1L21.45 22.15C21.8 18 21.3 13.2 20.65 10.6C20.2 8.3 19.45 5.2 18.25 3.7C17.65 3.05 17.45 3.25 17.2 3.85C16.7 4.7 16.4 5.7 16.15 5.85L16.1 5.75C16.75 3.5 17.1 1.4 16.85 -0.7Z');
 if(index===100)d=replaceSubpath(d,'M-19.0 11.85','M-19 11.85C-19.15 14.6 -19.45 17.1 -20.05 20.7C-20.45 22.6 -21.15 24.45 -22.75 26.15C-22.3 23.9 -21.9 21.1 -21.2 18.9C-20.5 16.7 -19.65 14.55 -19 11.85Z');
 return d===entry.attrs.d?entry.markup:entry.markup.replace(`d="${entry.attrs.d}"`,`d="${d}"`);
}
function art(key,indices,name,palette=velvet){
 if(!bank)throw Error('Load Grok garment mothers');const src=bank[key];
 const markup='<defs>'+src.defs+'</defs>'+indices.map(i=>{const p=src.paths[i];if(!p)throw Error('Missing mother path '+key+'/'+i);return '<g transform="matrix('+p.matrix.join(' ')+')">'+(key==='upper'?pressureCurves(i,p):p.markup)+'</g>';}).join('');
 return namespace(palette(markup),'grok5-'+name);
}
export function grokBodiceMother(){
 // Retain the complete native bodice base AND its ordered pressure planes.
 // A local light roll on the base now travels underneath all original dark
 // returns, instead of making every broad chest/waist plane a flat swatch.
 const id='grok4-complete-native-corset-light';
 const defs=`<defs><radialGradient id="${id}" cx=".43" cy=".25" r=".88"><stop stop-color="#75556b"/><stop offset=".35" stop-color="#50384f"/><stop offset=".7" stop-color="#302334"/><stop offset="1" stop-color="#1a1624"/></radialGradient></defs>`;
 const body=art('upper',[51,52,53,54,55,56,57],'bodice-mother').replace(/(<path\b[^>]*\bfill=")#[a-f\d]{6}("[^>]*>)/i,`$1url(#${id})$2`);
 return defs+g('grok5-complete-native-bodice-pressure',body,'translate(0 8)');
}
export function grokGownPressure(name,transform){return g('grok5-waist-hung-gown-pressure-'+name,art('gown',[7,8,9,10,11],name),transform);}
export function grokMotherSleevePressure(side,a){
 const left=side==='screenLeft',indices=left?[87,95,96,97,98,99,100,101]:[75,80,88,89,91,92];
 const elbow=pt(a.elbow),shoulder=pt(a.shoulder),wrist=pt(a.handAttachment),se=left?[48,89]:[90,94],ss=left?[53,62]:[85,64],sw=left?[43,116]:[104,117];
 const src=art('upper',indices,'arm-'+side),bounds=left?[38,53,21,67]:[80,58,29,64],from=left?83:87,to=left?96:101;
 // Both complete mother constructions meet around the real elbow. Opposed
 // short opacity transitions replace the old overlapping hard rectangular
 // cuts; shoulder pressure, elbow compression and forearm returns stay as
 // one original ordered paint system, not tiled material fragments.
 const blended=(name,front)=>{
  const id='grok4-'+side+'-'+name,gradient=id+'-opacity';
  return `<defs><linearGradient id="${gradient}" gradientUnits="userSpaceOnUse" x1="0" y1="${from}" x2="0" y2="${to}"><stop stop-color="${front?'black':'white'}"/><stop offset="1" stop-color="${front?'white':'black'}"/></linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><rect x="${bounds[0]}" y="${bounds[1]}" width="${bounds[2]}" height="${bounds[3]}" fill="url(#${gradient})"/></mask></defs><g mask="url(#${id})">${namespace(src,id+'-whole-mother')}</g>`;
 };
 const tf=angle=>`translate(${elbow[0]} ${elbow[1]}) rotate(${angle}) translate(${-se[0]} ${-se[1]})`;
 return g('grok5-'+side+'-upper-sleeve-return',blended('upper-mother',false),tf(deg(shoulder,elbow)-deg(ss,se)))+
  g('grok5-'+side+'-forearm-sleeve-return',blended('forearm-mother',true),tf(deg(elbow,wrist)-deg(se,sw)));
}
export function grokFootMother(side){
 const indices=Array.from({length:side==='right'?17:12},(_,i)=>i);
 return g('grok5-original-leather-sole-mother-'+side,art(side,indices,'foot-'+side,leather));
}
export function grokGarmentMotherProvenance(){
 const selections={upperBodice:[51,52,53,54,55,56,57],leftSleeve:[87,95,96,97,98,99,100,101],rightSleeve:[75,80,88,89,91,92],waistGown:[7,8,9,10,11],rightFoot:[...Array(17).keys()],leftFoot:[...Array(12).keys()]};
 return {component:'Grok fifth cloth and ankle-boot mother constructions',...records,selections,
  method:'Actual1017384 bodice multi-plane construction replaces old long artificial bust/waist fields. Original sleeve pressure groups are rigidly registered by shoulder/elbow/actual parcel cut and masked by the unchanged target sleeve pattern; native bare parts do not change. Full original430 waist-fan opacity planes are placed around the actual Grok waist or held/pinned gather, not long cropped bridal stripes. Original1005959 leather/sole/heel contour+paint are retained together below the new Grok ankle shaft; its flower sprite paths are omitted and the Grok orb strap remains. All shoes receive the same single official side transform as the unchanged target feet.',
  transforms:'Bodice translate(0 8), complete native base and all ordered pressure layers retained. R5 locally re-curves the shared52/53 underbust load boundary,56 light-face boundary and91/100 inner sleeve returns, without deleting a layer/subpath or changing palette. Sleeve upper/fore constructions keep their real elbow rotation and short transition. Gown transforms remain at each panel; foot mother unchanged.',
  limit:'No source swaps across standard/compatibility; these same Grok cloth/boot constructions are used for both. Sources and path counts do not award98 automatically.'};
}

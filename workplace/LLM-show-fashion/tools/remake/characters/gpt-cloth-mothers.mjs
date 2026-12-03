import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {namespace} from '../../fashion-character.mjs';
import {path as p,line as l,group as g,clip} from '../../fashion-brushwork.mjs';
import {gptRibbonKnot} from './gpt-jewels.mjs';
import {gptR08SleeveCavity,gptR08CurtainDepth} from './gpt-r08-surfaces.mjs';
import {gptR09HangingReturn} from './gpt-r09-surfaces.mjs';
import {gptR11GroundedFacing} from './gpt-r11-cloth-facings.mjs';
import {gptR12DiagonalPressure} from './gpt-r12-material-detail.mjs';
import {gptR15LoadedCurtain,gptR15LayeredOuterHem} from './gpt-r15-loaded-surfaces.mjs';
import {gptR24ElbowReturn} from './gpt-r24-elbow-return.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const file=path.join(root,'ai-workspace/workspace/research/native-material-units/inspection/placed-paths.json');
const bytes=fs.readFileSync(file),bank=JSON.parse(bytes),used=new Map();
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function pearl(hex){
 const r=parseInt(hex.slice(1,3),16),v=Math.max(0,Math.min(1,(r-32)/160));
 const a=[133,111,157],b=[255,250,255];
 return '#'+a.map((n,i)=>Math.round(n+(b[i]-n)*v).toString(16).padStart(2,'0')).join('');
}
function silkTone(hex,silkWhite){
 const r=parseInt(hex.slice(1,3),16),v=Math.max(0,Math.min(1,(r-26)/130));
 const shade=[148,125,168];
 return '#'+shade.map((channel,i)=>Math.round(channel+(silkWhite[i]-channel)*v).toString(16).padStart(2,'0')).join('');
}
const silk=hex=>silkTone(hex,[255,252,249]);
const frontSilk=hex=>{
 const v=Math.max(0,Math.min(1,(parseInt(hex.slice(1,3),16)-26)/130));
 const shade=[183,164,202],light=[255,250,253];
 return '#'+shade.map((n,i)=>Math.round(n+(light[i]-n)*v).toString(16).padStart(2,'0')).join('');
};
function art(id,indices,name,treatment){
 const source=bank[id];
 if(!source)throw new Error('Missing GPT cloth mother '+id);
 const markup='<defs>'+source.defs+'</defs>'+indices.map(index=>{const entry=source.paths[index];if(!entry)throw new Error('Missing native paint path '+id+'/'+index);return '<g transform="matrix('+entry.matrix.join(' ')+')">'+entry.markup+'</g>';}).join('');
 used.set(name,{source:id,placedPathIndices:indices,bankSha256:sha(bytes),palette:treatment===silk||treatment===frontSilk?'Pearl silk repaint; off-white high points and mauve shadow preserve original gradient matrices and geometry.':'Monotonic pearl/lilac repaint; original closed native paint planes, opacities and gradient matrices retained.',ownDesign:'GPT high collar/lacing, detached bell sleeves and high-slit pearl gown are the final design, not the native red costume.'});
 const tone=treatment??(id==='1001072-442'?hex=>{const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),v=Math.max(0,Math.min(1,((c[0]*.23+c[1]*.65+c[2]*.12)-120)/135)),a=[174,153,194],b=[255,250,255];return '#'+a.map((n,i)=>Math.round(n+(b[i]-n)*v).toString(16).padStart(2,'0')).join('');}:pearl);
 return namespace(markup.replace(/#[a-f\d]{6}/gi,tone),'gpt-r2-mother-'+name);
}
function rigid(s,e,a,b){const angle=Math.atan2(b[1]-a[1],b[0]-a[0])-Math.atan2(e[1]-s[1],e[0]-s[0]),c=Math.cos(angle),v=Math.sin(angle);return [c,v,-v,c,a[0]-c*s[0]+v*s[1],a[1]-v*s[0]-c*s[1]];}
function half(point,axis,lo,hi){const q=(u,v)=>[point[0]+axis[0]*u-axis[1]*v,point[1]+axis[1]*u+axis[0]*v];return 'M'+[q(lo,-60),q(hi,-60),q(hi,60),q(lo,60)].map(p=>p.join(' ')).join('L')+'Z';}

export function gptBodiceMother(){
 return g('gpt-r2-native-bust-and-waist-pressure',art('1001072-442',[0,1,2,3,4,5,7,9],'bodice'));
}
const patterns={
 'default-left':{left:true,s:[53.5,57],e:[44,94],w:[53,106]},
 'default-right':{left:false,s:[82.5,62],e:[98,99],w:[98,80]},
 'open-left':{left:true,s:[53.5,57],e:[43,88],w:[34,77]},
 'open-right':{left:false,s:[83,61],e:[95,101],w:[104,110]},
 'raised-left':{left:true,s:[54,56],e:[49,99],w:[50,105]},
 'raised-right':{left:false,s:[82.5,61],e:[92,94],w:[92,73]},
 'collar-standard':{left:true,s:[55.5,57],e:[43.7,94],w:[51.9,75]}
};
export function gptSleeveMother(id){
 const a=patterns[id];if(!a)throw new Error('Unknown GPT sleeve pattern '+id);
 const src=a.left?{s:[54,55],e:[48,91],w:[44,118]}:{s:[83,62],e:[92,94],w:[103,119]};
 const indices=a.left?[87,95,96,97,98,99,100,101]:[75,80,88,89,91,92];
 const artwork=art('1017384-448',indices,id+'-complete-sleeve');
 const len=Math.hypot(a.e[0]-a.s[0],a.e[1]-a.s[1]),u=[(a.e[0]-a.s[0])/len,(a.e[1]-a.s[1])/len];
 const fLen=Math.hypot(a.w[0]-a.e[0],a.w[1]-a.e[1]),v=[(a.w[0]-a.e[0])/fLen,(a.w[1]-a.e[1])/fLen],n=[-v[1],v[0]];
 const matrices=[rigid(src.s,src.e,a.s,a.e),rigid(src.e,src.w,a.e,a.w)];
 used.set(id+'-sewing',{source:'1017384-448 complete original sleeve paint',sourceAnchors:src,targetAnchors:a,rigidMatrices:matrices,scale:1,method:'Upper and forearm original paint follow their own bone directions; curved local elbow compression joins the fields. Native-target wrist/hand contracts are untouched.'});
 return clip('gpt-r2-'+id+'-upper',half(a.e,u,-90,1.8),`<g transform="matrix(${matrices[0].join(' ')})">${namespace(artwork,id+'-upper')}</g>`)+
  clip('gpt-r2-'+id+'-fore',half(a.e,v,-1,fLen+3),`<g transform="matrix(${matrices[1].join(' ')})">${namespace(artwork,id+'-fore')}</g>`)+
  g('gpt-r2-'+id+'-compression',p('M-4.5-2.9C-2.5-4.8 1.4-5.2 4.3-2.1C2.8-2.8 1.5-1.7 .7-.8C-.4.6-2.1 1-4.2.6C-2.8-.2-3.2-1.2-4.5-2.9Z','#b7a0ca')+p('M-3.8.1C-1.4.4 .6-1.6 2.5-2.1C1.4-.7-.2 1-2.5 1.2Z','#fff9ff'),`matrix(${n[0]} ${n[1]} ${v[0]} ${v[1]} ${a.e.join(' ')})`);
}
export function gptHangingCloth(id,x,y){
 // A full waist-to-hem original drape, uniformly reduced with its closed
 // uneven folds together. It is not a tiny unit stretched into a sleeve.
 const transform=`translate(${x-31.5} ${y-40}) scale(.45)`;
 used.set(id+'-fall',{source:'1017384-430',transform,uniformScale:.45,role:'Continuous native gravity fold construction inside the independently drawn GPT bell-sleeve return.'});
 return `<g transform="${transform}">${art('1017384-430',[6,7,8,9,10,11],id+'-hanging-drape')}</g>`+gptR09HangingReturn(id,x,y);
}
export function gptSoftSleeveReturn(id,d,x,y){
 const key='gpt-r4-return-'+id;
 return `<defs><linearGradient id="${key}" gradientUnits="userSpaceOnUse" x1="${x-4}" y1="${y+12}" x2="${x+5}" y2="${y+15}"><stop stop-color="#ae94c2"/><stop offset=".23" stop-color="#d4bfe2"/><stop offset=".5" stop-color="#eee2f5"/><stop offset=".74" stop-color="#cbb2db"/><stop offset="1" stop-color="#aa8dc0"/></linearGradient></defs>`+
  p(d,`url(#${key})`)+clip(key+'-fold',d,
   p(`M${x+1.7} ${y+12}C${x+4.3} ${y+18} ${x+.8} ${y+24} ${x-1.5} ${y+27.5}C${x+.7} ${y+25.5} ${x+2.8} ${y+22.5} ${x+2.9} ${y+20}C${x+2.7} ${y+16.7} ${x+1.9} ${y+15.2} ${x+1.7} ${y+12}Z`,'#b198c6','none',0,'opacity=".38"')+
   p(`M${x+.3} ${y+23}C${x-.3} ${y+26.9} ${x-1.8} ${y+29.6} ${x-3.4} ${y+31.1}C${x-1.2} ${y+30.2} ${x+.5} ${y+27.7} ${x+.3} ${y+23}Z`,'#f2e8f8'))+gptR08SleeveCavity(id,d,x,y);
}
export function gptElbowLining(id,{fold,shade,lip,x,y}){
 const key='gpt-r55-elbow-turn-'+id;
 const defs='<defs><linearGradient id="'+key+'" gradientUnits="userSpaceOnUse" x1="'+(x-2.1)+'" y1="'+(y-1.2)+'" x2="'+(x+2.8)+'" y2="'+(y+3.7)+'"><stop stop-color="#e7d9ee"/><stop offset=".23" stop-color="#f8effb"/><stop offset=".44" stop-color="#c5afd7"/><stop offset=".7" stop-color="#8e73a2"/><stop offset="1" stop-color="#c0a8cf"/></linearGradient></defs>';
 return g(key+'-sewn-return',defs+p(shade,'#967aaa','none',0,'opacity=".43"')+
  p(fold,'url(#'+key+')')+gptR24ElbowReturn(id,fold)+l(lip,'#e9dcf1',.16));
}
export function gptGownMother(id,x,palette=silk){
 const offset=id==='left'?-1.1:17,transform=`translate(${offset} 43.48) scale(.78)`;
 const tone=hex=>{const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),v=(rgb[0]+rgb[1]+rgb[2])/765,a=id==='left'?[157,136,178]:[177,157,196],b=[255,249,255];return '#'+a.map((n,i)=>Math.round(n+(b[i]-n)*v).toString(16).padStart(2,'0')).join('');};
 used.set(id+'-curtain',{source:'1017290-421',transform,uniformScale:.78,sourceWaistY:84,targetWaistY:109,role:'Original continuous long-skirt gradient planes and unequal returned hem. Native rose print and outline are excluded; GPT sewing boundary and all slit facings remain.'});
 return `<g transform="${transform}">${art('1017290-421',[1,2,3,...Array.from({length:35},(_,i)=>i+6)],id+'-r08-gown',tone)}</g>`+gptR08CurtainDepth(id);
}
function gptDiagonalGownMother(){
 const transform='translate(61 110) rotate(-36) scale(.45) translate(-70 -89)';
 used.set('diagonal-gravity-drape',{source:'1017384-430',transform,uniformScale:.45,sourceWaist:[70,89],targetWaist:[61,110],role:'Whole curved native gravity-fold construction suspended at the diagonal hip anchor; not a straight stripe painted over the garment.'});
 return `<g transform="${transform}">${art('1017384-430',[2,6,7,8,9,10,11],'diagonal-gravity-drape',silk)}</g>`;
}
const kneeSlitEdge='M69.7 118.2C67.6 129.9 68.4 138.25 69.43 145.98C70.49 153.48 67.34 158.95 65.9 166.6';
function gptSlitReturn(clearShoes,kneeHinge){
 const key='gpt-r50-slit-return';
 const edge=(kneeHinge?kneeSlitEdge:'M69.7 118.2C67.9 131.3 67.1 150.5 65.9 166.6')+(clearShoes?
  'C65.8 180.5 71.2 194.8 78.3 204.1C82.7 209.8 89.3 214.3 97.4 213.7':
  'C65 181.1 67.5 193.8 71.1 204.1C74.2 211.3 83 216.3 97.4 213.7');
 const lining=edge+(clearShoes?
  'C91.45 211.65 86.63 207.02 82.71 201.55C78.65 196.22 76.77 190.48 74.38 184.01C71.03 174.94 69.86 167.34 69.8 157.8C70 143.9 71.7 128.5 73.38 117.23Z':
  'C85.13 211.76 80.79 207.85 77.14 200.61C73.98 194.2 73.4 187.09 71.49 180.71C69.64 174.73 69.47 166.51 69.8 157.8C70 143.9 71.7 128.5 73.38 117.23Z');
 const localCrease=clearShoes?
  'M67.2 174.1C68.76 181.03 70.1 184.98 72.28 189.41M76.16 197.49C77.47 199.58 78.81 201.69 80.51 203.85C83.25 207.22 86.25 209.29 89.31 211.12':
  'M67.2 173.8C67.49 180.5 68.25 185.49 69.5 190.19M71.86 198.47C73.96 204.18 77.25 208.07 80.59 210.19';
 const rolledLip=clearShoes?
  'M68.78 128.29C67.42 141.37 67.06 154.17 65.9 166.6C65.8 180.5 71.2 194.8 78.3 204.1C82.7 209.8 89.3 214.3 97.4 213.7C89.22 213.42 83.76 208.98 79.3 203.58C72.54 195.4 67.08 180.82 67.22 168.47C67.46 158.59 68.65 144.06 68.78 128.29Z':
  'M68.78 128.29C67.42 141.37 67.06 154.17 65.9 166.6C65 181.1 67.5 193.8 71.1 204.1C74.2 211.3 83 216.3 97.4 213.7C86.76 214.92 77.35 211.96 72.55 203.59C68.62 194.6 66.51 179.95 67.14 167.62C67.35 157.95 68.65 143.97 68.78 128.29Z';
 return g(key,`<defs><linearGradient id="${key}-silk" gradientUnits="userSpaceOnUse" x1="65.1" y1="165" x2="76.9" y2="164"><stop stop-color="#917aa7"/><stop offset=".19" stop-color="#ad97c4"/><stop offset=".36" stop-color="#dfcee9"/><stop offset=".54" stop-color="#f4edf8"/><stop offset=".82" stop-color="#d1bddf"/><stop offset="1" stop-color="#a991bf"/></linearGradient><linearGradient id="${key}-knee" gradientUnits="userSpaceOnUse" x1="67" y1="130" x2="69" y2="176"><stop stop-color="#7e658f" stop-opacity=".08"/><stop offset=".43" stop-color="#7e658f" stop-opacity=".52"/><stop offset=".76" stop-color="#866d9c" stop-opacity=".37"/><stop offset="1" stop-color="#866d9c" stop-opacity="0"/></linearGradient></defs>`+
  p(lining,`url(#${key}-silk)`)+
  p(clearShoes?'M67.4 177.7C68.7 187.6 73.2 197.3 78.3 204.1C82.7 209.8 89.3 214.3 97.4 213.7C88.7 211.4 82.7 204 79.7 199.5C74.5 192.4 70.8 185.2 67.4 177.7Z':'M66 166.8C64.9 181.1 67.4 193.8 71.1 204.1C73.5 209.7 79.6 214.5 88.6 214.6C80.1 212.6 75.1 206.6 72.5 200.5C68.8 189.3 67.6 178.8 66 166.8Z','#b09ac3','none',0,'opacity=".47"')+
  p(clearShoes?'M68.97 178.75C73.03 191.2 78.46 201.56 86.56 209.11C89.56 211.62 92.7 213.23 97.4 213.7C93.22 213.7 88.29 212.22 84.72 209.67C75.23 201.24 71.82 193.02 68.97 178.75Z':'M67.44 175.19C68.3 184.12 70.39 193.98 74.28 201.51C77.42 207.7 83.29 212.25 89.73 214.15C83.71 213.92 77.98 209.89 74.61 205.48C69.41 198.03 67.68 185.65 67.44 175.19Z','#806b98','none',0,'opacity=".55"')+
  p('M69.17 123.27C68.09 135.14 66.91 151.91 65.93 165.08C65.82 169.41 66.22 172.8 67.23 175.89C67.38 169.73 68.08 163.68 68.63 156.98C69.2 146.99 70.11 133.81 69.17 123.27Z',`url(#${key}-knee)`)+
  p(rolledLip,'#6c507e','none',0,'opacity=".68"')+
  l(edge,'#89729e',.31)+
  l('M70.38 125.28C69.77 129.83 69.64 132.9 69.43 135.72M68.57 146.77C68.25 151.43 68.06 155.72 67.79 159.54'+localCrease,'#f7eefb',.26));
}
function gptWovenFrontHem(){
 const motif='M0-1.49C.41-.9.75-.69 1.25-.38C.91-.05.57.39.38 1.08C-.07.75-.62.49-1.15.16C-.74-.27-.31-.74 0-1.49Z';
 const stitchedMotifs=[[96.6,204.3,-18,.7],[103.05,205.15,12,.92],[108.45,201.75,-13,.73],[118.45,203.67,-27,.83],[123.77,205.23,11,.56]].map(([x,y,angle,scale])=>
  g('gpt-r56-hem-leaf',p(motif,'#aa95bb','none',0,'opacity=".58"')+
   p('M-.08-1L.5-.37L.31.51L-.57.13Z','#fff7fc','none',0,'opacity=".84"'),
  'translate('+x+' '+y+') rotate('+angle+') scale('+scale+')')).join('');
 // The old two flat parallel painted bands concealed the new folded facing.
 // Keep the small woven motifs; physical cloth now provides the lower turns.
 return g('gpt-r56-front-hem-brocade',stitchedMotifs);
}
export const gptSewnClothProvenance=()=>({sourceBank:file,sourceBankSha256:sha(bytes),uses:[...used.values()],drawing:'Source construction mothers retain native curves/paint; GPT sewing boundaries, collar/lacing, bell returns, slit, hip/hem knots, front hem embroidery and diagonal overlap are separately authored.',score:'No artistic score inferred.'});

export function gptSewnGown(footType){
 const standard=footType===undefined,broadStep=footType===0,leadStep=footType===1,kneeHinge=footType===2,clearShoes=standard||leadStep||kneeHinge||footType===5;
 const left=leadStep?
  'M54.2 103.6C51.9 116.75 44.84 130.83 38.9 143.9C33.39 156.3 26.34 171.27 23.71 183.83C21.36 195.07 16.47 202.1 14.2 208.95C17.9 210.29 20.71 208.9 22.92 210.55C26.05 212.45 29.57 211.58 32.22 209.07C34.1 201.6 33.81 195.33 37.78 189.64C41.58 184.13 42.49 177.21 46.43 171.96C49.1 168.53 50.58 164.91 50.14 160.69C49.67 156.74 53.62 153.23 54.83 149.4C57.09 142.27 62.33 132.31 65.8 122.3C67.2 117.7 68.5 112 67.2 108.4Z':broadStep?
  'M54.2 103.6C51.7 117.5 40.9 130.1 30.8 144.5C21.1 158.4 16.7 178.3 12.3 192.8C10.7 198.1 9.1 203 7.7 206.4C10.2 208.8 13.4 206.9 16.1 208.3C19.3 210 22.2 209.8 24.1 207.7C23.2 202.7 24.2 194.6 26 187.1C28.3 176.7 30.3 165.6 35.6 154.2C42.1 140.3 53 128 65.8 122.3C67.2 117.7 68.5 112 67.2 108.4Z':
  'M54.2 103.6C52.3 117.5 47.1 137 43.7 150.2C39.6 166.6 36.8 181.6 30.8 195.7C28.3 201.7 25.5 206.5 22.6 209.6C26 212.6 29.3 210.9 32.5 212.7C36.1 215.2 39.5 214.2 43.1 213.4C47.8 215 52.4 213.9 53.1 209.4C54.6 198.7 52.5 190 54 179.1C56.4 159.8 60.6 140.4 65.8 122.3C67.2 117.7 68.5 112 67.2 108.4Z';
 const right='M73.5 108.9C78.8 108.3 83.8 106.5 88.7 103.9C92.4 118 95.4 135.2 99.2 151.5C104.3 172.4 115 195.5 129.3 209.5C132 211.5 127.9 211.8 127.9 214C124.5 212.9 121.8 217 118 215.6C114.3 213.8 112.3 217.2 108.7 215.9C104.2 214.4 101.4 216.6 97.4 213.7'+(clearShoes?
  'C89.3 214.3 82.7 209.8 78.3 204.1C71.2 194.8 65.8 180.5 65.9 166.6':
  'C83 216.3 74.2 211.3 71.1 204.1C67.5 193.8 65 181.1 65.9 166.6')+(kneeHinge?
  'C67.34 158.95 70.49 153.48 69.43 145.98C68.4 138.25 67.6 129.9 69.7 118.2Z':
  'C67.1 150.5 67.9 131.3 69.7 118.2Z');
 const diagonal='M59.6 109.8C62.4 119.59 70.07 124.11 77.11 132.03C84.2 139.9 87.5 148.43 91.38 157.42C93.86 163.06 98.24 168.84 103.35 172.48C101.12 165.59 98.37 161.54 96.08 155.64C94.04 149.99 92.53 143.27 88.59 136.5C83.57 127.6 76.2 119.2 73.5 111Z';
 const diagonalReturn='M75.21 124.34C82.92 132.5 88.65 142.6 91.44 151.62C94.24 160.07 98.37 167.85 103.35 172.48C98.24 168.84 93.86 163.06 91.38 157.42C87.5 148.43 84.2 139.9 77.11 132.03C72.42 126.74 67.62 123.28 64.33 118.66C67.9 121.45 71.63 122.85 75.21 124.34Z';
 const facing='<defs><linearGradient id="gpt-r50-drape-face" gradientUnits="userSpaceOnUse" x1="68" y1="128" x2="96" y2="138"><stop stop-color="#f7f0f7" stop-opacity=".23"/><stop offset=".42" stop-color="#fffdfb" stop-opacity=".87"/><stop offset=".66" stop-color="#f7edf4" stop-opacity=".57"/><stop offset="1" stop-color="#a48db7" stop-opacity=".71"/></linearGradient><linearGradient id="gpt-r50-drape-return" gradientUnits="userSpaceOnUse" x1="78" y1="135" x2="90" y2="128"><stop stop-color="#8d75a6"/><stop offset=".34" stop-color="#b49cc7"/><stop offset=".7" stop-color="#e1d3e9"/><stop offset="1" stop-color="#f2e9f4"/></linearGradient></defs>';
 const rearFold= broadStep?
  'M51.12 123.24C34.24 139.04 24.38 157.69 20 176.56C17.52 186.65 16.34 196.05 12.29 207.16L8.21 206.49C16.03 195.53 14.78 181.7 20.58 164.4C26.53 147.94 38.18 132.92 51.12 123.24Z':
  'M54.8 121.05C52.17 138.71 42.96 157.51 40.51 174.6C38.48 188.63 34.37 201.89 27.91 211.52L22.99 210.01C32.14 196.27 35.64 181.48 39.62 165.54C42.53 153.48 47.91 138.57 54.8 121.05Z';
 const frontFold='M84.87 128.08C88.24 134.87 90.07 140.4 91.36 146.83C89.69 144.79 87.97 139.79 86.84 136.69Z M93.69 153.93C95.33 161.2 98.03 169.69 100.63 175.11C97.77 172.79 96.14 168.6 95.09 165.11C94.02 161.07 93.25 157.32 93.69 153.93Z M108.24 191.29C111.73 196.85 115.16 201.12 119.84 205.62C116.23 204.43 111.81 200.19 109.69 196.74C108.48 194.86 108.11 193.09 108.24 191.29Z';
 const press='<defs><linearGradient id="gpt-r60-curtain-pressure" gradientUnits="userSpaceOnUse" x1="71" y1="121" x2="89" y2="190"><stop stop-color="#a690b8" stop-opacity=".05"/><stop offset=".32" stop-color="#a690b8" stop-opacity=".52"/><stop offset=".57" stop-color="#8e75a4" stop-opacity=".59"/><stop offset="1" stop-color="#a690b8" stop-opacity="0"/></linearGradient></defs>'+
  p('M75.15 120.63C80.12 130.58 84.19 138.4 84.62 147.57C85 155.15 86.04 161.77 88.04 168.9C90.11 176.43 94.23 184.18 99.79 190.73C92.19 187.24 87.65 179.86 84.45 173.6C80.62 166.32 78.74 159.35 79.28 152.3C79.81 141.99 77.91 132.92 75.15 120.63Z','url(#gpt-r60-curtain-pressure)')+
  p('M70.18 146.16C73.69 151.22 76.06 154.88 76.31 160.05C76.45 164.5 77.76 170.66 79.75 175.43C75.89 173.01 73.41 167.54 72.76 162.76C72.09 156.91 71.86 151.81 70.18 146.16Z','#9f87b3','none',0,'opacity=".45"');
 const rearTurn=broadStep?'M40.36 141.65C32.6 154.51 29.49 166.53 27.11 179.02C26.47 182.3 25.89 185.16 24.91 188.77C27.27 184.99 28.78 179.44 30.16 173.32C32.38 163.37 35.63 151.39 40.36 141.65Z':'M57.71 151.65C54.86 161.15 52.6 169.94 50.85 180.73C49.49 188.92 49.27 196.6 48.64 205.3C51.45 198.97 51.52 189.75 52.65 181.3C54.08 170.45 56.19 160.67 57.71 151.65Z';
 const rearRecess='M63.41 127.65C59.73 140.61 57.21 150.56 55.47 161.39C54.09 167.65 52.64 174.82 52.22 181.24C50.91 176.05 51.92 168.68 53.11 162.45C55.19 152.54 59.3 137.69 63.41 127.65Z';
 const waist='M54.4 103.5C65.2 106.8 77.8 108 88.7 103.9C86.6 108.8 82.2 112 75.7 113.3C68.4 114 59.3 111.1 53.8 108.4Z';
 const hems=p(leadStep?'M14.7 208.11C18.24 209.25 20.9 207.96 23.45 209.45C26.59 211.22 29.61 210.33 32.29 208.35L32.22 209.07C29.57 211.58 26.05 212.45 22.92 210.55C20.71 208.9 17.9 210.29 14.2 208.95Z':broadStep?'M8.5 205.2C11.2 207 13.9 206.2 16.8 207.5C20.1 209 22.2 208.2 23.8 207L24.1 207.7C22.2 209.8 19.3 210 16.1 208.3C13.4 206.9 10.2 208.8 7.7 206.4Z':'M23.9 208.3C28 210.8 30.2 209.3 33.5 211.4C37.1 214.2 40.8 211.8 43.7 212.4C46 214 49.1 212.9 51.4 211.2L50.7 213C48.3 215 44.7 214.6 43.3 213.5C39.7 214.7 36.5 215 32.8 212.9C29.1 211.1 27.3 212.6 23.1 210Z','#d1bce1')+
  p('M98.8 212.5C103 214.7 105.2 212.6 109.1 214C113 215.6 114.6 212.7 118.4 214.5C121.4 216.1 124.3 212.4 127.7 212.8L126.7 214.2C123.6 214 121.2 217 117.8 215.8C114.2 214 112.4 217.2 108.4 215.7C104.8 214.5 102.8 216.4 99.8 214.8Z','#d0b8e0');
 const walkingReturn=broadStep?
  p('M48.3 129.2C35.3 142.3 27 159.6 23.3 177.1C20 191.6 17.5 199.8 14 207L9.3 206.5C15.1 193.5 16 182.2 21.6 165.7C26.2 152.4 34.7 139.3 48.3 129.2Z','#b5a3c6','none',0,'opacity=".43"')+
  p('M65.8 122.3C53 128 42.1 140.3 35.6 154.2C30.3 165.6 28.3 176.7 26 187.1C24.2 194.6 23.2 202.7 24.1 207.7C21.4 204.3 21.3 198.3 22.7 191C25.4 176.7 25.3 167.5 31.2 154.1C37.8 139.1 49.1 127.3 61.9 121.2Z','#d4c3df','none',0,'opacity=".75"'):'';
 const leftHemHighlight=leadStep?'M15.52 208.18C18.08 209.19 21.18 208.25 23.54 209.91':broadStep?'M8.8 205.8C11.4 207.3 13.9 206.7 16.4 207.7':'M25.2 209.1C29.7 211.2 31.3 209.8 34.5 212.1';
 const leadingLining=leadStep?g('gpt-r63-leading-leg-lining',
  '<defs><linearGradient id="gpt-r63-split-lining" gradientUnits="userSpaceOnUse" x1="46.8" y1="157" x2="53.7" y2="160"><stop stop-color="#f0e5f2"/><stop offset=".31" stop-color="#c9b6da"/><stop offset=".66" stop-color="#ad95c1"/><stop offset="1" stop-color="#785f93"/></linearGradient></defs>'+
  p('M66.01 121.36C63.56 133.09 57.23 142.27 54.82 149.4C53.56 153.1 49.63 156.77 50.14 160.69C50.56 163.89 49.53 167.68 46.43 171.96C45.5 170.19 45.62 166.32 46.6 162.76C47.62 159.1 47.02 157.52 48.44 154.76C50.36 150.77 54.31 148.69 55.38 145.32C57.63 137.5 61.98 130.36 66.01 121.36Z','url(#gpt-r63-split-lining)')+
  p('M49.42 155.55C48.63 158.16 49.07 160.38 48.98 162.49C48.91 165.68 47.84 168.39 46.44 171.37C48.29 169.4 49.46 166.52 50.2 163.8C51 160.29 49.01 159.09 49.42 155.55Z','#785d91','none',0,'opacity=".72"')+
  p('M45.5 171.92C44.62 179.64 41.68 186.8 38.42 191.97C35.36 197.04 35.02 203.2 32.22 209.07C33.29 203.56 31.92 197.91 34.23 193.05C35.42 190.63 37.41 189.83 38.31 187.61C40.3 183.07 42.77 175.65 45.5 171.92Z','#b39bc8','none',0,'opacity=".68"')+
  l('M64.23 124.52C62.95 127.74 60.86 131.61 58.87 135.3M51.43 151.71C49.82 153.52 48.64 155.77 48.58 158.12M39.26 184.33C38.38 186.72 37.86 188.06 36.59 190.04','#fcf1fc',.33)):'';
 // The standard slit has a continuous sewn reverse, following the curtain's
 // real inside boundary from the hip to its grounded hem. Unequal turns give
 // the facing thickness without adding skin or changing the leg opening.
 const bearingLining=standard?g('gpt-r06-standing-slit-satin-reverse',
  '<defs><linearGradient id="gpt-r06-slit-cross-section" gradientUnits="userSpaceOnUse" x1="50" y1="174" x2="57" y2="175"><stop stop-color="#8c74a4"/><stop offset=".28" stop-color="#bea8d0"/><stop offset=".61" stop-color="#f6edf8"/><stop offset=".83" stop-color="#ddcce8"/><stop offset="1" stop-color="#a68bbb"/></linearGradient></defs>'+
  p('M64.8 125.64C61.9 137.1 58.5 148.3 57.1 157.7C56.2 164.4 55.9 170.8 54.2 179C53.1 187.4 54.1 195.8 53.5 203.7C53.3 207.3 52.8 210.9 50.5 212.5C51.2 207.6 49.4 203.8 49.6 199.8C49.8 194.1 51.7 188.2 50.7 182.9C49.4 176.1 51.7 171.2 53 165.9C54.2 161 52.4 157.8 54.2 152.1C56.8 143.8 61.7 132.2 64.8 125.64Z','url(#gpt-r06-slit-cross-section)')+
  p('M54.1 169.5C53.1 174.5 51.1 177.9 52.1 182.8C53.1 188.7 51.5 194.7 51.1 200.1C50.8 204.1 52.3 207.6 51.6 210.3C52.9 207.8 52.6 204.2 52.4 200.6C52.1 194.9 53.5 188.4 52.9 183.2C52.3 177.7 53.6 173.2 54.1 169.5Z','#faf3fb')+
  l('M62.1 135.8C59.4 144.2 56.8 151.3 56.3 157.4M52.5 174.9C51.8 177.3 51.4 179.6 51.8 182.2M51.2 193.4C50.4 198.4 50.8 201.8 51.2 204.3','#a18ab6',.24)):'';
 const hingedLining=kneeHinge?g('gpt-r64-near-knee-folded-hem',
  '<defs><linearGradient id="gpt-r64-knee-satin-return" gradientUnits="userSpaceOnUse" x1="69" y1="148" x2="75" y2="157"><stop stop-color="#b69ccc"/><stop offset=".38" stop-color="#e6d6eb"/><stop offset=".63" stop-color="#c7b0d7"/><stop offset="1" stop-color="#9276a8"/></linearGradient></defs>'+
  p('M69.14 141.83C70.5 144.38 72.99 146.51 73.57 149.32C74.34 153.07 72.18 155.71 71.34 159.07C70.82 161.04 70.26 162.75 68.71 164.91C68.91 161.45 69.5 158.25 70.57 155.29C71.88 151.88 71.03 147.56 69.14 141.83Z','url(#gpt-r64-knee-satin-return)')+
  p('M69.31 144.7C71.09 148.75 70.99 152.76 69.78 155.95C68.59 159.2 67.42 162.1 65.91 166.56C66.56 162.78 68.72 157.74 69.42 153.51C69.94 150.53 69.68 147.36 69.31 144.7Z','#73598a','none',0,'opacity=".76"')+
  l('M70.79 146.98C71.8 149.22 72.31 151.14 71.49 153.18M69.5 158.92C69.01 160.34 68.69 161.91 68.1 163.11','#fcf1fb',.34)):'';
 const hipReturn=leadStep||standard?g('gpt-r63-hip-and-knee-facing',
  p('M73.4 112.74C72 119.36 72.2 125 70.91 131.94C70.05 136.08 69.29 138.06 68.54 140.17C69.22 134.26 68.49 130.5 69.67 125.14C70.2 122.77 70.53 117.22 69.68 114.17Z','#aa91bf','none',0,'opacity=".73"')+
  p('M69.46 141.86C70.69 145.42 72.52 148.75 72.52 153.15C72.34 157.54 71.24 160.18 71.64 164.42C69.1 160.9 69.58 157.55 68.72 154.44C67.94 151.28 68.31 148.37 69.46 141.86Z','#d9c8e5')+
  p('M68.31 146.35C68.23 151.08 69.54 155.19 69.55 158.09C69.66 161.74 69.31 163.29 70.43 167.38C67.97 164.72 67.56 161.3 67.55 158.35C67.54 154.48 67.48 151.31 68.31 146.35Z','#896b9f','none',0,'opacity=".64"')+
  l('M70.1 123.23C69.67 126.49 69.3 129.14 69.36 131.29M70.58 147.7C71.52 150.33 71.64 152.93 71.18 155.21','#fbf0fa',.29)):'';
 const slitFacing=standard?g('gpt-r58-weight-bearing-slit-facing',
  p('M64.2 110.81C67.89 112.47 71.07 113.07 74.3 112.47C70.83 119.5 69.62 125.02 67.76 131.05C66.31 135.87 64.71 140.08 61.24 143.5C62.34 140.29 61.66 137.15 62.28 133.73C63.42 127.1 65.99 121.21 64.2 110.81Z','#f3e9f3','#a38db3',.29)+
  p('M67.41 114.58C67.73 122.22 64.52 127.93 64.14 134.48C63.95 138.35 62.72 141.45 61.24 143.5C64.74 140.08 66.28 135.85 67.76 131.05C69.23 126.29 70.92 120.01 73.11 115.2Z','#ccb8da')+
  l('M66.2 119.3C66.07 124.28 63.91 128.66 63.3 133.61C63.08 135.44 63.17 137.24 62.84 138.46','#fdf6fc',.3)):'';
 return g('gpt-r2-sewn-high-slit-gown',
  p('M64.8 109.4C68.6 112.7 72.9 112.9 76.9 110.8L80 126.9C75.5 125.5 68.9 124.9 62.4 128.2Z','#dcc9e9')+
  p(left,'#f1e8f3','#8f7da2',.39)+clip('gpt-r2-left-sewn-curtain',left,gptGownMother('left',2.5,pearl)+walkingReturn+p(rearFold,'#9c86b1','none',0,'opacity=".32"')+p(rearTurn,'#917ca5','none',0,'opacity=".43"')+p(rearRecess,'#79648d','none',0,'opacity=".31"')+leadingLining+bearingLining)+
  p(right,'#f9f4f8','#9280a4',.39)+clip('gpt-r2-right-sewn-curtain',right,gptGownMother('right',26,frontSilk)+gptR15LoadedCurtain()+gptSlitReturn(clearShoes,kneeHinge)+hipReturn+hingedLining+gptR11GroundedFacing()+gptR15LayeredOuterHem()+gptWovenFrontHem())+
  facing+p(diagonal,'#fcf6fa','#917ca3',.31)+clip('gpt-r50-diagonal-sewn-drape',diagonal,gptDiagonalGownMother()+
   p(diagonal,'url(#gpt-r50-drape-face)')+p(diagonalReturn,'url(#gpt-r50-drape-return)')+gptR12DiagonalPressure()+
   l('M72.71 122.97C80.27 130.49 86.36 141.22 90.58 151.14M94.25 158.98C96.5 163.46 98.95 166.98 101.1 169.54','#fff9fd',.31))+

  slitFacing+hems+p(waist,'#eee3f3','#907ca2',.36)+p('M55.3 105.2C62.7 108.6 69.9 110.8 77.8 109.4C73.1 113.1 63.5 111.7 54.1 108.3Z','#cbb4dc')+
  p('M82.8 107.7C80.1 110.3 76.4 112.2 71.6 112.7C77.8 113 84.8 110.9 86.5 107Z','#e5d5f0')+
  l('M55.4 108.6C64.6 112.8 75 114 84.5 109.8'+leftHemHighlight+'M101.7 214C104.8 213.7 106.3 213.7 109 214.9M117.2 214.8C120.3 216.8 124 212.9 126.6 213.5','#fffaff',.26)+
  gptRibbonKnot('left-hem-sewn-knot',leadStep?24.6:broadStep?17.6:33.8,broadStep?193.5:201.6,broadStep ? .8 : 1.04)+gptRibbonKnot('right-hem-sewn-knot',112.7,205.5,1.04));
}

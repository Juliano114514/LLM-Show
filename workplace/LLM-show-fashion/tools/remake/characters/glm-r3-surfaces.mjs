import {namespace} from '../../fashion-character.mjs';
import {path as p,line as l,group as g,clip} from '../../fashion-brushwork.mjs';

const group=(id,s,tf='')=>g('glm-r3-'+id,s,tf);
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
function furColor(hex,white){
 const c=rgb(hex),light=c[0]*.32+c[1]*.5+c[2]*.18,t=Math.max(0,Math.min(1,(light-25)/150));
 const a=white?[142,135,153]:[10,11,18],b=white?[255,251,255]:[126,117,137];
 return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('');
}

function wholeFurMother(materials,id,white=false){
 // 421 shape2 and 442 sprite0 are the matching original physical fur
 // surfaces. The fringe, buckle bands and underlying garments are omitted.
 const shell=materials.r3FurBase.replace(/<use\b[^>]*\/>/g,use=>use.includes('href="#shape2"')?use:'');
 const paint=materials.r3FurDetail.replace(/<use\b[^>]*\/>/g,use=>/href="#(?:sprite0|shape0)"/.test(use)?use:'');
 return group('whole-native-fur-mother-'+id,namespace(shell.replace(/#[a-f\d]{6}/gi,h=>furColor(h,white)),id+'-shell')+namespace(paint.replace(/#[a-f\d]{6}/gi,h=>furColor(h,white)),id+'-paint'));
}

function wholeBagFur(materials,id,white=false){
 const native=namespace(materials.fur.replace(/#[a-f\d]{6}/gi,h=>furColor(h,white)),'glm-r3-complete-bag-fur-'+id);
 return clip('glm-r3-bag-body-only-'+id,'M63 155H101V179H63Z',native);
}
function tailFurBand(raw,id,x,y,angle){
 const key='glm-r3-band-'+id;
 return group('whole-pelt-band-'+id,`<defs><linearGradient id="${key}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="white" stop-opacity="0"/><stop offset=".12" stop-color="white"/><stop offset=".88" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><mask id="${key}-mask" maskUnits="userSpaceOnUse" x="63" y="155" width="38" height="24"><rect x="63" y="155" width="38" height="24" fill="url(#${key})"/></mask></defs><g mask="url(#${key}-mask)">${namespace(raw,key+'-paint')}</g>`,`translate(${x} ${y}) rotate(${angle} 82 166)`);
}
export function glmR3Tail(materials){
 const d='M88.2 118.8C96.5 122.5 101.4 130.1 107 138L106.2 135.9C112.1 140.7 115.6 145.2 120 149.5L118.5 148.9C126.5 156 130.6 162.7 132.8 170.5L131.7 169.8C134.4 178.6 132.6 186.4 127.5 192.7L128.1 190.4C123.4 198.1 115.4 203.3 105.8 206.9L108.4 204.2C101.8 207.2 96.4 207.6 92.3 206C100.9 201.4 107.9 196.3 109.2 190.4C110.5 183.7 107.5 177.9 102.8 173.2L103.2 175C99.2 168.1 96.7 161.1 94.2 155.2L94.3 157.5C90.8 149.3 89.5 141.6 87.8 134.4L87.6 136C86.4 129.5 86.7 122.9 88.2 118.8Z';
 const tip='M109.3 187.6C112.9 185.7 114.2 183.1 116.8 180.5L115.9 183C119 181.2 121.3 179.5 123.7 178.8L122.8 180.7C125.4 180.3 128.1 180.5 130.8 182C129.9 190.4 121.5 198.8 111.9 203.3L113.4 201.5C105.3 205.8 99.1 207.3 92.3 206C101.6 201.2 108.3 195.6 109.3 187.6Z';
 const mother=wholeBagFur(materials,'tail-dark'),white=wholeBagFur(materials,'tail-pale',true);
 const volume=group('root-to-tip-whole-native-fur',
  tailFurBand(mother,'upper',14,-31,-25)+tailFurBand(mother,'middle',28,-12,-11)+tailFurBand(mother,'turn',32,-2,10)+tailFurBand(mother,'right-turn',40,7,20)+tailFurBand(mother,'lower',35,18,35));
 const whiteVolume=group('native-white-tip-volume',tailFurBand(white,'pale-tip-upper',46,21,55)+tailFurBand(white,'pale-tip-main',35,29,55)+tailFurBand(white,'pale-tip-inward',23,36,68));
 return group('complete-fur-fox-tail',p(d,'#23202c')+clip('glm-r3-whole-tail-field',d,volume)+
  p(tip,'#ded7e4')+clip('glm-r3-whole-white-tip-field',tip,whiteVolume)+
  l('M128.5 184.6C126.4 190.8 120.4 196.2 115.9 198.8','#a59aad',.15));
}

export function glmR3TailRoot(materials){
 const d='M85.5 107.8C93.5 109.3 99.6 117.6 103.7 126.1C107.2 134.2 109.2 143 107.7 151.9C104 143.3 99.1 137.8 94.2 131.5C88.2 123.7 85.2 116.5 85.5 107.8Z';
 return group('continuous-native-fur-tail-root',p(d,'#24202d')+clip('glm-r3-tail-root-native-volume',d,group('whole-mother-root',wholeFurMother(materials,'root'),'translate(20 57) rotate(-25 76 74)')));
}

export function glmR3Ears(materials){
 const outer='M58.8 21.2C54.8 19.5 51.6 20.5 48.2 22.2C45.7 23.7 42.5 24.1 39.9 24.4L41.4 25.7L40.6 25.6C43 28.2 45.4 29.6 48.4 30.1L47.2 30.1C50.9 32 54.1 30.2 56.4 28.4C58.6 26.6 59.1 23.9 58.8 21.2Z';
 const inner='M55.3 23.5C52.3 23.7 49.5 25.2 47 25.7L48 26.6L47.6 26.5C49 28 50.7 28.6 52.2 28L51.8 27.2L53 27.6L52.9 26.7C54.2 26.1 55 25.2 55.3 23.5Z';
 const mother=wholeFurMother(materials,'ear-main'),white=wholeBagFur(materials,'ear-pale',true);
 const halo='M59.5 20C55.2 18.9 51.1 19.3 47.2 21.2C44.4 22.8 40.4 23.6 38.4 23.7L39.2 26.3C41.8 29.4 45.9 32.2 49.6 32.3C54.6 32.5 58.9 29.6 60.1 26.4Z';
 const earStrip=namespace(materials.r3EarStrip.replace(/#[a-f\d]{6}/gi,h=>furColor(h,false)),'glm-r3-real-complete-ear-strip');
 const one=group('thick-fur-left-ear',p(halo,'#282231')+p(outer,'#2d2637')+
  clip('glm-r3-ear-whole-native-dark',outer,group('whole-sideways-fur',mother,'translate(-38 -42) rotate(-55 88 67)'))+
  clip('glm-r3-fur-pile-border-halo',halo,group('actual-native-outer-fur-edge',namespace(earStrip,'glm-r3-ear-strip-lower'),'translate(-20 -141) rotate(-90 70 166)'))+
  p(inner,'#b4a8bc')+clip('glm-r3-ear-whole-native-pale',inner,group('whole-pale-tufts',white,'translate(-30 -139) rotate(-75 82 166)'))+
  clip('glm-r3-inner-ear-fibre-depth',inner,group('actual-inner-fur-clumps','<g opacity=".22">'+namespace(earStrip,'glm-r3-inner-depth-clumps')+'</g>','translate(-20 -141) rotate(-90 70 166)'))+
  p('M45.1 28.2C47.1 30 49.5 30.7 52.1 29.8L50.8 29.3C48.8 29.3 46.8 28.8 45.1 28.2Z','#74627b','none',0,'opacity=".55"'));
 return group('whole-native-fur-soft-paired-ears',one+group('right-furry-ear',namespace(one,'glm-r3-right-furry-ear'),'translate(140 0) scale(-1 1)'),'rotate(-6 70 51)');
}

export function glmGownSurface(materials,id,shape,tone='white'){
 const source=materials.whiteSkirt.replace(/<path\b[^>]*\/>/g,(()=>{let i=0;return path=>i++===4?'':path;})());
 const recolor=hex=>{
  if(tone==='white')return hex;
  const c=rgb(hex),v=Math.max(0,Math.min(1,(c[0]*.3+c[1]*.5+c[2]*.2)/255));
  const a=tone==='hem'?[52,46,61]:[11,10,16],b=tone==='hem'?[175,165,183]:[78,66,86];
  return '#'+a.map((n,i)=>Math.round(n+(b[i]-n)*v).toString(16).padStart(2,'0')).join('');
 };
 const native=namespace(source.replace(/#[a-f\d]{6}/gi,recolor),'glm-r3-complete-bridal-cloth-'+id);
 return clip('glm-r3-continuous-gown-'+id,shape,group('whole-native-load-construction-'+id,native,`translate(${id.includes('dark-left')?-11:id.includes('dark-right')?8:id.includes('dark-centre')?-1:id.includes('returned')?7:-10} 12)`));
}

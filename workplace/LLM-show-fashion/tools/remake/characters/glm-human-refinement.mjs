import {namespace} from '../../fashion-character.mjs';
import {path as p,line as l,group as g,clip} from '../../fashion-brushwork.mjs';

const tag=(name,svg,tf='')=>g('glm-human-'+name,svg,tf);
const darkFur=hex=>{const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),t=Math.max(0,Math.min(1,(c[0]*.38+c[1]*.45+c[2]*.17-28)/158));return '#'+[23,22,30].map((v,i)=>Math.round(v+([82,72,91][i]-v)*t).toString(16).padStart(2,'0')).join('');};
const paleFur=hex=>{const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),t=Math.max(0,Math.min(1,(c[0]*.38+c[1]*.45+c[2]*.17-28)/158));return '#'+[181,172,194].map((v,i)=>Math.round(v+([255,250,255][i]-v)*t).toString(16).padStart(2,'0')).join('');};

export function glmSoftFoxEars(rawFur){
 const outer='M59.1 22.3C55.4 20.2 52 20.5 48.3 22.3C45.6 23.7 42.9 24.3 39.8 24.6L41.3 25.8L40.4 25.7C42.4 27.4 44.1 28.2 46.5 28.9L45.4 29C48.3 30.2 50.9 30.4 53.5 28.9L52.9 29.8C56.9 28.5 58.6 26.1 59.1 22.3Z';
 const inner='M55.6 23.9C51.3 23.7 47.7 25.7 43.8 25.8C45 27.3 46.8 28.4 49.2 28.6L48.6 27.9L50.6 28.4L50.2 27.5L52.3 27.6L51.7 26.8C53.3 26.2 54.7 25.1 55.6 23.9Z';
 const nativeField=(id,white)=>clip('glm-r2-ear-source-'+id,'M75 160H94V174H75Z',namespace(rawFur.replace(/#[a-f\d]{6}/gi,white?paleFur:darkFur),'glm-r2-ear-source-'+id));
 const defs='<defs><radialGradient id="glm-r2-ear-volume" gradientUnits="userSpaceOnUse" cx="53" cy="23" r="12"><stop stop-color="#5c5265"/><stop offset=".5" stop-color="#2c2733"/><stop offset="1" stop-color="#17151e"/></radialGradient></defs>';
 const one=tag('r2-thick-soft-left-ear',defs+p(outer,'url(#glm-r2-ear-volume)','#211b2b',.16)+
  clip('glm-r2-ear-outer-fur',outer,tag('sideways-native-fur',nativeField('dark',false),'translate(-35 -141) rotate(-68 84 167)'))+
  p('M58.2 23.5C53.4 23.3 49.9 25.3 46.3 26.2C49.1 25.9 52.1 25.9 54.8 25.6L55.7 27C57 26.1 57.8 24.9 58.2 23.5Z','#716376','none',0,'opacity=".55"')+
  p(inner,'#c8becd')+clip('glm-r2-inner-fur-clumps',inner,tag('native-white-fur-volume',nativeField('pale',true),'translate(-35 -141) rotate(-68 84 167)'))+
  p('M43.3 26.5C45.1 27.7 47 28.8 49 28.9L47.8 28.4L49.4 28.4L48.5 27.8C46.5 27.8 44.9 27.3 43.3 26.5Z','#eee6ef')+
  l('M47.6 29.6C50.5 30 53.7 28.8 55.4 27.1','#15121d',.27)+
  l('M52 22.1C54.2 21.6 56.1 21.9 57.2 22.8','#8d7b93',.12));
 return tag('r2-soft-furry-short-fox-ears',one+tag('r2-right-ear',namespace(one,'glm-r2-right-ear'),'translate(140 0) scale(-1 1)'),'rotate(-6 70 51)');
}

export function glmSleeveCompression(name){
 if(name==='chin')return tag('chin-elbow-load-folds',
  p('M85.2 79.5C86.2 84.9 87.6 89.2 90.5 90.9C91.2 91.4 91.7 91.9 91.9 92.6C88.1 92.1 86.1 88.4 85.2 84.7Z','#a596b1')+
  p('M87.9 86.1C89.6 89.1 91.8 90.2 94.7 88.9C92.9 91.5 89.7 91 87.9 88.7Z','#c2b4ce')+
  p('M87.3 92.7C89 95.7 92.5 97.1 95.4 94.4C93.9 98.4 89.7 97.9 87.3 94.2Z','#8f7d9e','none',0,'opacity=".7"')+
  p('M91.4 75.5C93.3 76.1 94.6 77.2 95.3 79.1C93.5 78.2 92.1 78.3 91.9 79.4Z','#a292b0')+
  l('M87.9 89.7C89.2 91.3 90.7 91.6 92.2 91.2M90.6 73.6C92.6 74.6 93.6 75.8 94 77.1','#fdf8ff',.25));
 return tag('book-elbow-and-wrist-compression',
  p('M50.9 67.4C51.1 73.1 48.7 82.9 45.3 86.3C43.9 87.8 41.6 88.1 39.5 86.9C41.5 89.9 44.2 90.1 46.6 87.3C50 83.1 52.9 73.8 50.9 67.4Z','#a493b2')+
  p('M34.4 80.8C36.8 84.1 39.4 86.4 42.2 86.7L40.7 87.5C37.7 86.5 35.2 83.6 34.4 80.8Z','#c7b8d1')+
  p('M30.1 73.8C32.7 74.7 34.7 77.5 35.9 80.5C33.2 78.7 31.4 76.7 29.4 76.7Z','#aa9ab9')+
  p('M29.2 77C31.2 79.1 32 81.4 32.3 83.4L33.6 83.7C33.4 80.8 31.8 78.3 29.2 77Z','#fdf8ff')+
  l('M40 89.6C42.7 91 44.4 89.8 45.8 87.9M31.6 76.5L34.1 79.2','#fcf7ff',.27));
}

export function glmPoseSleeveCompression(x,y,angle){
 return tag('compatible-elbow-compression',
  p('M-4.8-8.6C-4.4-3.3-2.4.1 1.2 1.9C2.3 2.4 3.7 2.1 4.8 1.4C2.6 4.6-.2 3.5-2.3 1.2C-4.5-1.3-5-4.8-4.8-8.6Z','#a698b4')+
  p('M-3.1-1.5C-.4.3 2.2.8 4.8-.8C3.1 1.9.1 2.1-2 .7Z','#e5dbe9')+
  p('M-4.3 3.2C-1.6 5.1.4 5.7 2.7 4.9C.4 7-2 5.8-4.3 4.6Z','#b9a9c6')+
  l('M-3.3 2.5C-.4 4.8 1.7 4.7 3.4 3.5','#fbf7ff',.23),
  `translate(${x} ${y}) rotate(${angle})`);
}

export function glmRemoveOldEarPaint(svg){
 // Only the old rigid ear paths and ear highlights are removed. The eye
 // mask, pleated band, Z clasp, bells and their transforms remain intact.
 const starts=['M56,28','M42,21','M44,19.7','M46 21.1','M94 21.1','M48.8 22.3'];
 return svg.replace(/<path\b[^>]*\/>/g,path=>{
  const d=/\bd="([^"]*)"/.exec(path)?.[1];
  return starts.some(prefix=>d?.startsWith(prefix))?'':path;
 });
}

export function glmBodyLinkedCloth(){
 return tag('blouse-body-linked-contact',
  p('M55.8 60.5C57.9 61.9 59.4 65 60.5 69.4C62 74.9 61.9 79.4 65 83.9L62.1 83.5C59.3 80.1 58.4 74.9 58 70.9C57.7 66.8 56.8 63.5 55.8 60.5Z','#a99bb5','none',0,'opacity=".75"')+
  p('M77.3 59.8C81.1 63.8 82.6 68.5 81.7 73.5C80.9 78 78.4 81.4 78.7 85.6L80.1 84.8C79.7 81.1 83.3 77 83.6 72.1C83.5 66.2 80.7 61.9 77.3 59.8Z','#a194ad')+
  p('M61 77.7C63.7 79.3 66.5 80.7 68.9 80.6C71.1 80.4 72.1 79.6 73 78.1C72.9 81.5 70.1 83.2 67.4 82.6C64.8 81.9 62.6 79.9 61 77.7Z','#ded3e5')+
  p('M62 82.2C66.4 84 73.6 84.6 78.4 83.4L78.5 85.6C73.6 87 65.9 86.1 61.9 84.6Z','#8e819d','none',0,'opacity=".65"')+
  l('M59.1 68.4C59.2 72.3 60.3 75.9 61.8 78.1M78.7 65.1C80.2 69.3 79.6 73.3 77.9 76.1','#fffaff',.26));
}

export function glmWaistLinkedSkirt(){
 const left='M57.5 99.1C53.2 111.5 51.9 123.1 48.7 138.4C44 161.1 38.6 183.2 29.3 204.8L33.4 206.4C43.7 183.2 48 161.4 52 138.5C54.5 124.6 55.4 110.8 59.6 101.1Z';
 const right='M63.7 102.8C60.7 114.1 60.2 128.3 59.5 146.7C59 169.3 57.7 190.6 54.8 212.5L58.6 213.4C60.7 191.2 61.6 170.6 61.3 148.6C60.9 129.5 62.3 113.4 65.6 104.1Z';
 return tag('waist-to-floor-load-folds',
  p(left,'#b4a6bf','none',0,'opacity=".67"')+p(right,'#c5b8d0','none',0,'opacity=".72"')+
  p('M53.8 115.8C53.8 121.9 51.9 128.9 50.9 134.3C53.9 129.9 55.4 123.2 55.5 119.1Z','#fffaff')+
  p('M57.1 99.7C61 101.7 64.3 103.2 68.5 103.4L67.9 105.5C63.7 104.6 59.8 102.4 57.1 99.7Z','#8f819f','none',0,'opacity=".65"')+
  p('M81.1 100.7C84 107.5 86 117.2 87.8 127.4C88.9 135.3 90.7 144.8 93.1 152.1C91.8 139.3 90.2 124.9 86.8 113.2C85.6 107.9 83.9 103.7 81.1 100.7Z','#655c72','none',0,'opacity=".62"')+
  l('M58.2 105.7C55.7 112.8 54.3 121.6 52.7 129.1M62.8 111.9C61.2 125.9 61.9 133.6 61 141.9','#fdf8ff',.26));
}

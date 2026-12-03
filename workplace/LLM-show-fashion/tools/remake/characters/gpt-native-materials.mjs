import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {namespace,strip} from '../../fashion-character.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const bank=path.join(root,'ai-workspace/workspace/research/native-material-units/units'),cache=new Map(),uses=new Map();
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const gownFile=path.join(root,'ai-workspace/workspace/research/official-female-catalog/extracted/1017290-421.swf/frames/1.svg');
const gownBytes=fs.readFileSync(gownFile);
// Keep the native pressure construction, but lower its printed rose opacity:
// GPT's reference reserves its strongest ornament for hem/hip rosettes.
const gown=strip(gownBytes.toString()).replace(/(<path\b[^>]*fill="#000000"[^>]*fill-opacity=")0\.14117648("[^>]*>)/g,(_,before,after)=>before+'0.045'+after);
function cloth(hex){
 const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),v=(rgb[0]*.23+rgb[1]*.65+rgb[2]*.12)/255;
 const stops=[[139,122,158],[183,168,201],[222,211,235],[255,253,255]],f=Math.min(2.999,v*3),i=Math.floor(f),t=f-i;
 return '#'+stops[i].map((n,j)=>Math.round(n+(stops[i+1][j]-n)*t).toString(16).padStart(2,'0')).join('');
}
export function gptNativeCloth(id,name,{x=0,y=0,angle=0,mirror=false,opacity=1}={}){
 if(!cache.has(id)){
  const meta=JSON.parse(fs.readFileSync(path.join(bank,id,'metadata.json'),'utf8')),bytes=fs.readFileSync(path.join(bank,id,'paint-patch-local.svg'));
  if(sha(bytes)!==meta.files.paintPatchLocal.sha256)throw new Error('GPT native cloth source changed: '+id);
  cache.set(id,{content:strip(bytes.toString()).replace(/#[a-f\d]{6}/gi,cloth),meta,file:path.join(bank,id,'paint-patch-local.svg'),sha256:sha(bytes)});
 }
 const u=cache.get(id),transform=`translate(${x} ${y}) rotate(${angle})${mirror?' scale(-1 1)':''}`;
 uses.set(name,{name,unit:id,source:u.meta.source,file:u.file,sha256:u.sha256,transform,scale:1,role:'Internal original cloth pressure/return paint, not an outer sleeve/panel silhouette.'});
 return `<g data-gpt-native-material="${id}" opacity="${opacity}" transform="${transform}">${namespace(u.content,'gpt-r5-cloth-'+name)}</g>`;
}
export function gptNativeGown(name,transform='',placement={}){
 uses.set(name,{name,source:'1017290-421',file:gownFile,sha256:sha(gownBytes),transform:transform||'identity',...placement,paintEdit:'The original printed-rose path keeps its geometry but opacity changes from0.14117648 to0.045; the original37 gradient matrices and other paint remain.',role:'Whole native white-gown paint construction used as mother inside the separately rebuilt GPT high-slit curtains. Its actual waist/root is aligned with this curtain suspension; GPT own hip/hem rosettes stay the principal ornament.'});
 return `<g data-gpt-native-mother="1017290-421"${transform?` transform="${transform}"`:''}>${namespace(gown.replace(/#[a-f\d]{6}/gi,cloth),'gpt-r5-gown-'+name)}</g>`;
}
export function gptClothProvenance(){return {placements:[...uses.values()],derivation:'Current placements above are authoritative. Original local pressure-unit path data, gradient matrices and paint order are retained with a monotonic pearl/lilac palette at scale1. The R27 white whole-gown mother is retired from current assembly; current complete sleeve/white-bodice/red-gown construction mothers and own GPT sewing boundaries are recorded separately by gptSewnClothProvenance.',review:'Fifth candidate, independently unscored.'};}

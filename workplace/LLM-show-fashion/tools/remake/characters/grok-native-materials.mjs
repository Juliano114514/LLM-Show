import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {strip,namespace} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const ids=['hair-brown-long-return','hair-brown-gradient-turn','hair-pale-long-plane','hair-pale-interrupted-light','hair-curl-return-leaf','hair-curl-s-return','hair-brown-split-tip','cloth-black-pressure-return','cloth-black-fold-pair','cloth-white-pressure-fork','cloth-red-pressure-triangle','cloth-red-sleeve-return','cloth-gown-long-gradient'];
let bank;
export async function loadGrokNativeMaterials(){
 if(bank)return bank;bank={};
 for(const id of ids){
  const dir=path.join(root,'ai-workspace/workspace/research/native-material-units/units',id),meta=JSON.parse(await fs.readFile(path.join(dir,'metadata.json'),'utf8'));
  const bytes=await fs.readFile(path.join(dir,'paint-patch-local.svg')),hash=crypto.createHash('sha256').update(bytes).digest('hex');
  if(hash!==meta.files.paintPatchLocal.sha256)throw new Error('Grok native material source changed '+id);
  bank[id]={art:strip(bytes.toString()),meta,hash};
 }
 const bytes=await fs.readFile(path.join(root,'../../qq-show-fashion/fashion/extracted/1026875-482.swf/frames/1.svg'));
 bank.__longHair={art:strip(bytes.toString()),svgSha256:crypto.createHash('sha256').update(bytes).digest('hex'),swfSha256:crypto.createHash('sha256').update(await fs.readFile(path.join(root,'../../qq-show-fashion/fashion/raw/1026875-482.swf'))).digest('hex')};
 const mother=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/workspace/mix-catalog/placed-paths.json'),'utf8'))['1026875-482'];
 const placed=mother.paths[29];
 if(placed.matrix.join(',')!=='1,0,0,1,0,0')throw new Error('Unexpected native long paint placement');
 const subpaths=placed.attrs.d.split(/(?=M)/).filter(Boolean);
 bank.__longHair.regions={left:subpaths[3],right:subpaths[0]};
 bank.__longHair.sidePaint='<defs>'+mother.defs+'</defs>'+mother.paths.filter((p,i)=>![0,7,8,9,10,11].includes(i)).map(p=>'<g transform="matrix('+p.matrix.join(' ')+')">'+p.markup+'</g>').join('');
 return bank;
}
export function grokLongHairPaint(name,transform){
 if(!bank?.__longHair)throw new Error('Load complete native long-hair paint');
 return `<g data-component="grok4-complete-native-long-paint-${name}" transform="${transform}">${namespace(grokRecolorNative(bank.__longHair.sidePaint,'hair'),'grok4-long-mother-'+name)}</g>`;
}
export function grokLongHairPaintProvenance(){return {source:'1026875-482.swf',svgSha256:bank.__longHair.svgSha256,swfSha256:bank.__longHair.swfSha256,regions:[{path:29,subpath:3,side:'left',dSha256:crypto.createHash('sha256').update(bank.__longHair.regions.left).digest('hex')},{path:29,subpath:0,side:'right',dSha256:crypto.createHash('sha256').update(bank.__longHair.regions.right).digest('hex')}],removedPlacedPaintIndices:[0,7,8,9,10,11],kind:'Long side-mass paint from the complete1026875 mother component, with the unrelated whole backdrop/fringe/central forelock paint removed by original placed-path index. Remaining original side branching, gradients and short fibre paint are rigidly placed at scale1 inside six complete curved Grok locks. The removedp0/p10 front-bang edge must not become an internal horizontal step. Original native stroke/paint geometry is retained; own lock boundary/roots are complete.'};}
export function grokRecolorNative(s,palette){
 return s.replace(/#[a-f\d]{6}/gi,hex=>{
  const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),lum=(r+g*2+b)/4;
  let a,z,t;
  if(palette==='hair'){
   const stops=[[119,83,48],[181,137,78],[222,184,121],[255,236,190]],x=Math.max(0,Math.min(2.999,lum/245*3)),i=Math.floor(x);a=stops[i];z=stops[i+1];t=x-i;
  }
  else if(palette==='linen'){a=[164,142,155];z=[255,249,235];t=Math.max(0,Math.min(1,(lum-110)/145));}
  else if(palette==='black-gown'){a=[18,15,25];z=[57,39,54];t=Math.pow(lum/255,2);}
  else{a=[15,13,24];z=[99,67,87];t=Math.max(0,Math.min(1,lum/170));}
  return '#'+a.map((v,i)=>Math.round(v+(z[i]-v)*t).toString(16).padStart(2,'0')).join('');
 });
}
export function grokNativeMaterial(id,name,{palette='hair',transform=''}={}){
 if(!bank?.[id])throw new Error('Load Grok native material '+id);
 if(/scale\(/.test(transform)&&!/scale\(-1 1\)/.test(transform))throw new Error('No stretching native material');
 const art=namespace(grokRecolorNative(bank[id].art,palette),'grok4-native-material-'+name);
 return `<g data-component="grok4-native-material-${name}"${transform?` transform="${transform}"`:''}>${art}</g>`;
}
export function grokMaterialProvenance(selected=ids){
 return selected.map(id=>({component:'bounded internal paint material',unit:id,source:bank[id].meta.source,localPaintSvgSha256:bank[id].hash,nativeDimensions:bank[id].meta.nativeControlHullSize,classification:bank[id].meta.classification,borrowed:'Native closed internal colour-plane paint, palette changed and rigidly placed at scale1 inside an independently drawn Grok lock or garment panel. It is not a complete hair/garment silhouette; source-proof annotations are never imported.',limit:bank[id].meta.limit}));
}

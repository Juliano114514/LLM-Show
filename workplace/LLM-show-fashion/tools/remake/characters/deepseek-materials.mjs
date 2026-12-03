import fs from 'node:fs';
import crypto from 'node:crypto';
import {strip,namespace} from '../../fashion-character.mjs';

// These are original internal colour/paint units, never standalone hair or
// garment outlines. Every use has an authored supporting mass and keeps native
// scale: translations, rotations and reflections only. No patch cap is exposed.
const root=new URL('../../../ai-workspace/workspace/research/native-material-units/',import.meta.url);
const cache=new Map();
const palettes={hair:[[28,49,74],[73,106,139],[161,196,215]],navy:[[19,34,55],[48,72,100],[122,148,174]]};
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function tint(svg,kind){
 if(!kind)return svg;
 const [lo,mid,hi]=palettes[kind];
 return svg.replace(/#[a-f\d]{6}/gi,c=>{
  const rgb=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),v=(rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722)/255;
  const a=v<.53?lo:mid,b=v<.53?mid:hi,t=v<.53?v/.53:(v-.53)/.47;
  return '#'+a.map((x,i)=>Math.round(x+(b[i]-x)*t).toString(16).padStart(2,'0')).join('');
 });
}
export function nativePaint(id,kind,transform,instance,{plane=false}={}){
 const file=`units/${id}/${plane?'original-closed-color-plane':'paint-patch-local'}.svg`,key=file+'|'+kind;
 if(!cache.has(key)){
  const bytes=fs.readFileSync(new URL(file,root));let raw=strip(bytes.toString());
  // The original closed gown plane is in stage space, unlike local patches.
  if(plane&&id==='cloth-gown-long-gradient')raw=`<g transform="translate(-83.4 -89)">${raw}</g>`;
  const metadata=JSON.parse(fs.readFileSync(new URL(`units/${id}/metadata.json`,root)));
  cache.set(key,{raw:tint(raw,kind),source:file,sha256:sha(bytes),original:metadata.source,uses:new Map()});
 }
 cache.get(key).uses.set(instance,{instance,transform,scale:1,support:'Own complete mass/garment silhouette, source internal boundary never used as the air outline'});
 return `<g data-native-internal-paint="${id}" transform="${transform}">${namespace(cache.get(key).raw,'ds-native-'+instance)}</g>`;
}
export function nativeHairVolume(side,transform,instance){
 const file='sources/1026875-482/original-frame.svg',key=file+'|hair';
 if(!cache.has(key)){const bytes=fs.readFileSync(new URL(file,root)),metadata=JSON.parse(fs.readFileSync(new URL('units/hair-brown-long-return/metadata.json',root)));cache.set(key,{raw:tint(strip(bytes.toString()),'hair'),source:file,sha256:sha(bytes),original:metadata.source,uses:new Map()});}
 cache.get(key).uses.set(instance,{instance,semanticParcel:side,transform,scale:1,root:'Own continuous rear shell/flow buries source parcel top/inner boundary; original entire free tips and source air curves retained'});
 const raw=namespace(cache.get(key).raw,'ds-native-hair-volume-'+instance);
 if(side==='whole')return `<g data-native-hair-volume="whole-source-shell" transform="${transform}">${raw}</g>`;
 // Semantic LEFT/RIGHT locks preserve the original complete free lower curves.
 // The inner/top parcel boundaries lie inside the own continuous hair masses.
 // Their source-sized top roots are buried; neither viewport nor patch cap is
 // used as an air silhouette. The original native tips finish above y100.
 const d=side==='left'?'M34 0H71V33C65 38 63 43 62 51L64 109H34Z':'M76 34C85 30 94 31 98 38L98 109H76Z',id='ds-native-hair-parcel-'+instance;
 return `<g data-native-hair-volume="${side}-source-lock" transform="${transform}"><defs><clipPath id="${id}"><path d="${d}" fill="white"/></clipPath></defs><g clip-path="url(#${id})">${raw}</g></g>`;
}
export function nativeCottonField(transform,instance){
 const file='inspection/placed-paths.json',key='cotton-field|original';
 if(!cache.has(key)){
  const bytes=fs.readFileSync(new URL(file,root)),data=JSON.parse(bytes)['1001072-442'],metadata=JSON.parse(fs.readFileSync(new URL('units/cloth-white-pressure-fork/metadata.json',root)));
  const paths=data.paths.filter(p=>p.placedPathIndex<20&&p.definitionId==='shape0');
  const raw=paths.map(p=>`<g transform="matrix(${p.matrix.join(' ')})">${p.markup}</g>`).join('');
  cache.set(key,{raw,source:file,sha256:sha(bytes),original:{...metadata.source,placedPathIndex:'1001072-442 shape0 placed cloth paths0..19; accessory paths21..28 excluded'},uses:new Map()});
 }
 cache.get(key).uses.set(instance,{instance,transform,scale:1,support:'Full source-sized internal cotton pressure organization under the own apron silhouette, lace, waist and whale badge; source garment air outline is not substituted'});
 return `<g data-native-cotton-pressure-field="1001072-shape0-paths0-19" transform="${transform}">${namespace(cache.get(key).raw,'ds-native-cotton-'+instance)}</g>`;
}
export function materialProvenance(){
 return [...cache].map(([key,v])=>({source:'ai-workspace/workspace/research/native-material-units/'+v.source,sourceSha256:v.sha256,originalSwf:v.original.swfPath,originalSwfSha256:v.original.swfSha256,originalSvg:v.original.svgPath,originalSvgSha256:v.original.svgSha256,sourceShape:v.original.shapeId,sourcePlacedPath:v.source.startsWith('sources/')?'Complete original frame and explicit left/right semantic parcels':v.original.placedPathIndex,kind:v.source.startsWith('sources/')?'native-derived complete hair component/locks':'native-derived internal paint/pressure field',palette:key.split('|')[1]||'original',placements:[...v.uses.values()],placement:'Scale1; rigid translations/rotations/reflections only. Internal paint needs its own supporting silhouette. Complete native hair locks keep original free ends; semantic inner cuts are buried in the continuous own masses.'}));
}

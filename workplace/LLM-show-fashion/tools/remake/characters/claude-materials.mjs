import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {namespace,strip} from '../../fashion-character.mjs';
import {path as p,group as g,clip,tress,brush} from '../../fashion-brushwork.mjs';

// These are internal material patches, never autonomous hair/garment outlines.
// Original d, gradient matrices, dependency graph and paint order stay intact.
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../ai-workspace/workspace/research/native-material-units/units');
const units=new Map(),motherPlacements=new Map();
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const longPaintFile=fileURLToPath(new URL('../../../../../qq-show-fashion/fashion/extracted/1026875-482.swf/frames/1.svg',import.meta.url));
const longPaintBytes=fs.readFileSync(longPaintFile);
const longPaint=strip(longPaintBytes.toString());
const fringePaintFile=longPaintFile.replace('1026875-482','1014731-482');
const fringePaintBytes=fs.readFileSync(fringePaintFile),fringePaint=strip(fringePaintBytes.toString());
function unit(id,mode){
 const key=id+'/'+mode;if(units.has(key))return units.get(key);
 const meta=JSON.parse(fs.readFileSync(path.join(root,id,'metadata.json'),'utf8'));
 const file=mode==='plane'?'original-closed-color-plane.svg':'paint-patch-local.svg';
 const bytes=fs.readFileSync(path.join(root,id,file));
 if(hash(bytes)!==meta.files[mode==='plane'?'base':'paintPatchLocal'].sha256)throw new Error('Native material changed '+key);
 let content=strip(bytes.toString());
 if(mode==='plane')content=`<g transform="translate(${-meta.viewport[0]} ${-meta.viewport[1]})">${content}</g>`;
 const result={content,meta,file,sha256:hash(bytes)};units.set(key,result);return result;
}
function palette(hex,kind){
 const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
 const v=(rgb[0]*.23+rgb[1]*.65+rgb[2]*.12)/255;
 const stops=kind==='hair'?[[128,60,29],[193,105,49],[226,143,72],[247,195,136]]:
  kind==='velvet'?[[39,31,33],[74,54,46],[113,88,66],[156,129,94]]:
  [[156,131,101],[205,183,150],[237,220,189],[255,249,233]];
 const f=Math.max(0,Math.min(2.999,v*3)),i=Math.floor(f),t=f-i;
 return '#'+stops[i].map((a,j)=>Math.round(a+(stops[i+1][j]-a)*t).toString(16).padStart(2,'0')).join('');
}
export function claudeMaterial(id,name,{x=0,y=0,angle=0,mirror=false,kind='linen',opacity=1,mode='patch'}={}){
 const u=unit(id,mode),content=u.content.replace(/#[a-f\d]{6}/gi,h=>palette(h,kind));
 return `<g data-native-material="${id}" data-native-material-mode="${mode}" opacity="${opacity}" transform="translate(${x} ${y}) rotate(${angle})${mirror?' scale(-1 1)':''}">${namespace(content,'claude-r4-'+name)}</g>`;
}
export function claudeNativeLongHairPart(name,{boundary='',transform='',internalPaint='',specularStrength=1}={}){
 motherPlacements.set(name,{name,curvedSemanticSelector:boundary||null,rigidTransform:transform||'identity',scale:1,specularStrength,authoredInternalPaint:!!internalPaint,study:'R08/R09/R10/R11/R12/R13/R14: 1014731-482 shape0 p14.s0 and 1026875-482 shape0 p4.s8; returning fibres, split-reflection wedges, fine fans, short root valleys and R14 shoulder-fall concavities and unequal rejoining filament bundles follow each original fall, with the native outer curve and root registration retained.'});
 const hairTone=hex=>{
  const tone=palette(hex,'hair'),rgb=[1,3,5].map(i=>parseInt(tone.slice(i,i+2),16));
  // Narrow the value span of the broad inherited reflections so the new
  // actual split-valley/rim paths, rather than an even bright ribbon, read.
  const light=(rgb[0]*.23+rgb[1]*.65+rgb[2]*.12)/255,t=Math.min(1,Math.max(0,(light-.38)/.36))*(1-specularStrength);
  return '#'+rgb.map((v,i)=>Math.round(v+([193,124,66][i]-v)*t).toString(16).padStart(2,'0')).join('');
 };
 const content=namespace(longPaint.replace(/#[a-f\d]{6}/gi,h=>hairTone(h)),'claude-r4-mother-'+name);
 // The semantic selector spans the whole fall, including holes between its
 // real curls. Internal fibres must also respect the mother's actual alpha.
 const mask='claude-r08-'+name+'-paint-footprint';
 const detail=internalPaint?`<defs><mask id="${mask}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226" style="mask-type:alpha">${namespace(content,'claude-r08-'+name+'-alpha')}</mask></defs><g mask="url(#${mask})">${internalPaint}</g>`:'';
 const part=boundary?clip('claude-r4-mother-'+name+'-semantic-part',boundary,content+detail):content+detail;
 return g('claude-r4-native-derived-'+name,part,transform);
}
export function claudeNativeFringe(){
 // Same side-part archive mother used by the previous Claude crown, now keep
 // its genuine complete fringe/temple curves instead of inherited flat caps.
 return g('claude-r4-native-1014731-complete-fringe',namespace(fringePaint.replace(/#[a-f\d]{6}/gi,h=>palette(h,'hair')),'claude-r4-native-fringe'));
}
export function claudeMaterialProvenance(){
 return [...units.entries()].map(([key,u])=>({unit:key,source:u.meta.source,sourceFile:u.file,sourceFileSha256:u.sha256,
  classification:u.meta.classification,autonomousSilhouette:false,geometryEdits:[],scale:1,
  derivation:'Rigid internal placement with warm monotonic palette; original subpath/dependencies/gradient matrices retained. Own enclosing silhouette clips the patch; no source patch becomes an outer contour.'})).concat({source:longPaintFile,sourceSvgSha256:hash(longPaintBytes),classification:'native complete long-hair component used as mother form for character-specific derived falls',originalComponentComplete:true,semanticDerivativesAreNotTheSmallMaterialUnits:true,originalPathDataEdits:[],placements:[...motherPlacements.values()],scale:1,derivation:'Original outer fall curves and paint retained. Curved semantic selection isolates left/right falls; selected roots are joined beneath continuous upper falls/crown. Different rigid rotations/offsets rebuild Claude copper length, volume and curls. No raster, rectangular root crop, stretching, TPS, or internal material patch passed off as an outer silhouette.'},{source:fringePaintFile,sourceSvgSha256:hash(fringePaintBytes),classification:'original complete side-part fringe/crown mother component',rigidTransform:'identity',scale:1,originalPathDataEdits:[],derivation:'Same native side-part fringe source as the former inherited Claude crown; genuine crown/temple paint retained and recolored consistently with the new long copper falls. No flat inherited geometric caps or polygon-cut fringe.'});
}
export function claudeSleevePressure(id){
 const placements={
  'book-puff':[[39.5,71,12,'cloth-white-side-return',.68],[36.4,87.8,-32,'cloth-white-pressure-fork',.9]],
  'low-puff':[[85.3,73.2,-19,'cloth-white-side-return',.72],[96.8,89.9,28,'cloth-white-pressure-fork',.86]],
  'default-left-puff':[[46.1,67.2,9,'cloth-white-side-return',.7],[43.7,89.8,-40,'cloth-white-pressure-fork',.92]],
  'default-right-puff':[[82.2,71.3,-19,'cloth-white-side-return',.73],[96.3,93.2,54,'cloth-white-pressure-fork',.9]],
  'open-left-puff':[[46.3,63.1,13,'cloth-white-side-return',.72],[39.7,81.7,-31,'cloth-white-pressure-fork',.93]],
  'open-right-puff':[[83.4,72.4,-12,'cloth-white-side-return',.7],[93.6,96.2,-35,'cloth-white-pressure-fork',.9]],
  'raised-left-puff':[[46.9,69.7,-5,'cloth-white-side-return',.71],[47.2,91.6,-12,'cloth-white-pressure-fork',.92]],
  'raised-right-puff':[[81.8,68.8,-13,'cloth-white-side-return',.72],[88.9,88.8,-40,'cloth-white-pressure-fork',.9]]
 }[id];
 if(!placements)throw new Error('Unknown Claude sleeve pattern '+id);
 return placements.map(([x,y,angle,unit,opacity],i)=>claudeMaterial(unit,id+'-pressure-'+i,{x,y,angle,opacity})).join('');
}

// Reuse the existing Claude lock boundary byte-for-byte; replace the shared
// root-to-tip strips with distinct internal paint, rather than adding fibres.
export function claudeMaterialLock(id,knots,{front=false,placements=[]}={}){
 const c={base:'#b7753e',edge:'#805033',shadow:'#a36134',mid:'#c88b4c',light:'#efc38b',glint:'#ffe0af'};
 const original=tress(id,knots,c,{density:0,shine:0,front});
 const d=original.match(/<path d="([^"]+)"/)[1],tone=id+'-soft-volume';
 const bounds=knots.reduce((a,q)=>[Math.min(a[0],q[0]-q[2]),Math.min(a[1],q[1]),Math.max(a[2],q[0]+q[2]),Math.max(a[3],q[1])],[Infinity,Infinity,-Infinity,-Infinity]);
 const defs=`<defs><radialGradient id="${tone}" gradientUnits="userSpaceOnUse" cx="${(bounds[0]+bounds[2])*.5}" cy="${bounds[1]+(bounds[3]-bounds[1])*.41}" r="${(bounds[3]-bounds[1])*.63}"><stop stop-color="#c88b4c"/><stop offset=".62" stop-color="#b7763f"/><stop offset="1" stop-color="#a76436"/></radialGradient></defs>`;
 const left=id.includes('left')||id.includes('temple');
 // Register actual native long-paint direction to two different turns of
 // this lock. This is a rigid placement per local bend, not a texture sheet
 // running in one stage direction across all of the authored hair.
 const mirror=front&&!left,ref=left||front?[mirror?-55:55,65]:[94,80],axis=left||front?[mirror?9:-9,34]:[3,30];
 const locations=front?[2,Math.max(3,knots.length-4)]:[2,Math.max(3,knots.length-3)];
 let detail=locations.map((k,i)=>{
  k=Math.min(k,knots.length-2);const q=knots[k],a=knots[k-1],b=knots[k+1];
  const angle=(Math.atan2(b[1]-a[1],b[0]-a[0])-Math.atan2(axis[1],axis[0]))*180/Math.PI;
  return `<g data-native-paint="1026875-482/internal-only" opacity="${i?.72:.78}" transform="translate(${q[0]} ${q[1]}) rotate(${angle}) translate(${-ref[0]} ${-ref[1]})${mirror?' scale(-1 1)':''}">${namespace(longPaint.replace(/#[a-f\d]{6}/gi,h=>palette(h,'hair')),id+'-native-long-'+i)}</g>`;
 }).join('');
 detail+=placements.map((v,i)=>claudeMaterial(v.unit,id+'-material-'+i,{...v,kind:'hair'})).join('');
 // Unequal tapered windows follow each actual lock's local tangents. They
 // interrupt at the concave return and do not run uniformly root to tip.
 const windows=front?[[1,2,.22],[3,4,-.26]]:[[1,3,-.27],[4,6,.21]];
 for(const [index,[from,to,side]] of windows.entries()){
  const q=knots.slice(from,Math.min(to+1,knots.length));if(q.length<2)continue;
  const paint=q.map(([x,y,w],j)=>[x+side*w,y,j===0||j===q.length-1?0:Math.min(.48,w*.13)]);
  detail+=brush(id+'-turn-shade-'+index,paint,index?'#8e512e':'#e4ad70',index?.68:.78);
 }
 return g(id,defs+p(d,`url(#${tone})`,c.edge,front?.19:.16)+clip(id+'-material-boundary',d,detail));
}

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {namespace,strip,wrap,order} from '../../fashion-character.mjs';
import {path as p,line as l,group as g,clip,fold} from '../../fashion-brushwork.mjs';
import {validateCompatibilityManifest,ANATOMY_KEYS} from '../pose-contracts.mjs';
import {claudeCompatibilityBodice,claudeCurrentBook,claudeCurrentSkirt,claudeBookAtContact} from './claude.mjs';
import {claudeBoundBoots} from './claude-footwear.mjs';
import {claudeSleevePressure,claudeMaterialProvenance} from './claude-materials.mjs';
import {claudeSleeveVolume,claudeVolumeProvenance} from './claude-cloth-volume.mjs';
import {claudeBackHair} from './claude-back-hair.mjs';
import {claudeRolledCuff} from './claude-standard-sleeves.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),repo=path.dirname(root);
const publicRoot=path.join(root,'ai-workspace/runtime'),contractRoot=path.join(root,'ai-workspace/workspace/pose-contracts');
const output=path.join(root,'ai-workspace/workspace/claude/compatibility');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
sharp.cache(false);
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const read=async file=>strip(await fs.readFile(file,'utf8'));
const native=src=>read(path.resolve(publicRoot,'.'+src));
const point=v=>v.point||v;
const tag=(id,s,tf='')=>g('claude-compatible-'+id,s,tf);
const linen={shadow:'#d8c1a0',deep:'#ae8d65',light:'#fffaf0'};

// The selected native arm provides an exact sewing-pattern boundary only. Its
// native skin paint is replaced by Claude's ivory linen; all puff/drape/cuff,
// lacing, cape, jabot, corset, book and shoes remain Claude's own design.
function linenArmPattern(svg){return svg.replace(/#[a-f\d]{6}/gi,hex=>{
 const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),light=(r*.3+g*.5+b*.2)/255;
 const t=Math.max(0,Math.min(1,(light-.48)/.5)),dark=[170,141,103],pale=[255,248,229];
 return '#'+dark.map((v,i)=>Math.round(v+(pale[i]-v)*t).toString(16).padStart(2,'0')).join('');
});}
function puff(id,d,planes,folds){
 const k='claude-compatible-'+id+'-linen';
 const turningFinish=id.startsWith('default-')?planes+l(folds,'#a78b6b',.19):'';
 return tag(id,p(d,'#fcf0da','#a28662',.35)+clip(k+'-inside',d,claudeSleeveVolume(id)+turningFinish));
}
function cuff(id,arm,depth=1.8,style='plain'){
 const runs=arm.handAttachment.boundaryRuns;
 if(!runs?.length)throw new Error('Measured Claude cuff interface is required');
 const elbow=point(arm.elbow),wrist=point(arm.anatomicalWrist);
 const dx=wrist[0]-elbow[0],dy=wrist[1]-elbow[1];
 const cross=([x,y])=>-dy*x+dx*y;
 const samples=runs.flatMap(({axis,sampleCoordinate,range})=>range.map(v=>axis==='x'?[sampleCoordinate,v]:[v,sampleCoordinate]));
 samples.sort((a,b)=>cross(a)-cross(b));
 const start=samples[0],end=samples.at(-1);
 if(cross(end)===cross(start))throw new Error('Measured Claude cuff interface has no breadth');
 return claudeRolledCuff(id,start,end,wrist,depth,style);
}
function lacedPanel(id,a,turning=false){
 const e=point(a.elbow),t=point(a.handAttachment),dx=t[0]-e[0],dy=t[1]-e[1],len=Math.hypot(dx,dy),u=[dx/len,dy/len],n=[-u[1],u[0]];
 const at=(v,w)=>[e[0]+u[0]*v+n[0]*w,e[1]+u[1]*v+n[1]*w],start=Math.min(5,len*.25),end=len-2;
 const corners=[at(start,turning?-1.22:-2.2),at(end,-2.2),at(end,2.2),at(start,turning?1.35:2.2)];
 const panel=turning?`M${corners[0]}Q${at(start+3,-2.02)} ${corners[1]}Q${at(end+.48,0)} ${corners[2]}Q${at(start+5,2.32)} ${corners[3]}Q${at(start-.44,0)} ${corners[0]}Z`.replaceAll(',',' '):'M'+corners.map(v=>v.join(' ')).join('L')+'Z';
 let s=p(panel,'#f9ecd4','#b49a77',.17);
 if(turning)s+=p(`M${corners[0]}Q${at(start+3,-2.02)} ${corners[1]}L${at(end,-1.47)}Q${at(start+5,-1.72)} ${corners[0]}Z`.replaceAll(',',' '),'#d3b595','none',0,'opacity=".72"');
 const eyeletWidth=v=>turning?Math.min(1.6,1.12+(v-start)*.049):1.6;
 for(let v=start;v<end-3;v+=3.1){const w=eyeletWidth(v),next=eyeletWidth(v+3),a=at(v,-w),b=at(v,w),c=at(v+3,-next),d=at(v+3,next);s+=`<circle cx="${a[0]}" cy="${a[1]}" r=".22" fill="#9a7b55"/><circle cx="${b[0]}" cy="${b[1]}" r=".22" fill="#9a7b55"/>`+l(`M${a}Q${at(v+1.4,.2)} ${d}M${b}Q${at(v+1.6,-.2)} ${c}`.replaceAll(',',' '),'#96724d',.18);}
 return tag(id,s);
}
export function claudeCompatibleTop(target,arms){
 const family=target.families['left-arm'];
 let s=namespace(linenArmPattern(arms['left-arm']),'claude-pattern-left')+namespace(linenArmPattern(arms['right-arm']),'claude-pattern-right');
 if(family==='pose-0'){
  s+=puff('default-left-puff',
   'M53.7 56.5C50.6 56 48.9 60.9 47.8 67.9C46.2 76.9 41.9 84.4 40.9 90.4C39.5 96.7 45 102 49.1 107L56.6 104.4C52.5 98.8 49.7 94.9 49.5 91.4C50.4 85 54 77.5 56 70C57.5 64.1 57.5 58.2 53.7 56.5Z',
   p('M46.31 92.4C47.89 93.69 49.13 95.55 49.86 97.63C51.11 101.25 53.02 102.18 54.16 104.58C52.1 103.25 49.95 101.84 48.66 99.06C47.59 96.81 47.29 94.63 46.31 92.4Z','#b99b7c','none',0,'opacity=".63"')+
   p('M47.25 97.49C48.66 98.39 49.15 99.92 50.04 101.2C50.69 102.17 51.52 102.72 52.24 103.84C49.88 102.92 48.13 100.36 47.25 97.49Z','#fff7e8','none',0,'opacity=".85"')+
   p('M49.29 103.89Q51.93 104.44 54.52 103.57L55.41 104.39Q52.45 105.8 50.52 105.17Z','#a98769','none',0,'opacity=".57"')+
   l('M50.19 103.84q.57.16 1.03.12M52.6 103.71q.52-.04 1-.2','#fffaf1',.20),
   'M46.33 97.26C47.12 98.94 48.61 100.21 49.61 100.61M51.24 102.66q.68.49 1.18.66');
  s+=puff('default-right-puff',
   'M82.8 61.8C86.7 61.6 88.7 67.6 91.4 74.6C93.88 81.37 96.57 88.05 98.34 91.28C99.45 89.58 98.49 85.85 97.78 83.83C97.32 82.36 96.64 80.69 96.29 79.03Q98.82 78.33 101.03 78.66C101.8 82.62 102.51 85.84 103.17 89.28C103.89 93.25 103.95 97.35 101.95 99.8C100.29 101.89 97.85 101.7 95.82 99.5C90.71 93.89 84.19 81.47 81.1 72.9C79.2 66.9 79.9 62.4 82.8 61.8Z',
   p('M96.24 90.21C97.35 90.94 97.83 92.15 98.88 92.52C99.76 92.82 100.41 92.12 100.76 91.42C100.57 92.66 99.91 93.7 99.03 94.01C97.71 94.05 96.91 92.26 96.24 90.21Z','#8f6f54','none',0,'opacity=".83"')+
   p('M93.85 93.5C95.13 94.57 96.31 96.37 97.54 97.19C99.11 98.28 100.7 97.62 101.58 96.12C101.31 97.91 100.01 99.09 98.4 98.84C96.48 98.41 94.91 96.16 93.85 93.5Z','#e0c5a2','none',0,'opacity=".84"')+
   p('M100.64 82.47C101.19 85.13 101.83 88.04 102.2 91.23C102.47 93.36 102.37 94.75 101.77 96.16C101.95 93.82 101.51 91.78 100.94 89.87C100.22 87.46 100.12 84.88 100.64 82.47Z','#e8ccaa','none',0,'opacity=".85"')+
   p('M96.68 79.52C97.67 79.84 98.5 79.83 99.44 79.67C98.94 80.18 97.87 80.63 96.96 80.33Z','#8d6c51','none',0,'opacity=".75"')+
   l('M98.15 95.29Q99.67 96.25 101.13 94.8M97.07 81.05Q98.48 81.29 99.76 80.92','#fff6e7',.34),
   'M95.27 94.01C96.25 95.74 97.43 96.37 98.48 96.25M99.61 94.69C100.48 94.15 101.01 93.12 101.08 92.25');
 }else if(family==='pose-1'){
  s+=puff('open-left-puff',
   'M53.5 57.1C50 57 48.5 62.2 47.4 67.8C45.6 76.3 43.6 82.5 41.2 86.6C38.1 84.6 35.8 81.8 33.1 78.3L36.9 73.8C41.4 77.2 44.5 81.4 47 84.5C49.3 78.6 51.1 71.3 53.5 65.6C55.2 61.4 57.1 57.5 53.5 57.1Z',
   p('M49 66.1C47.8 74.5 45.7 82.8 42 88.4C39.9 88.4 37.6 85.5 35 82L33.6 79.9C36.9 83.4 39.1 85.5 41.4 86.8C43.7 81.4 45.7 73.6 49 66.1Z','#d3b996')+fold('claude-compatible-open-elbow',[[40,86.9,0],[43,88.6,.8],[46,87.4,.6],[47.5,84.9,0]],linen),
   'M38 83.7C39.7 85.4 41 86.2 42.5 85.8M43.5 91.6C46.4 91.5 48.3 87.7 49.1 84.9');
  s+=puff('open-right-puff',
   'M82.9 61.3C86.3 60.6 88.5 65.5 90.2 72.2C92.3 81 94.3 89.5 97.3 96.7C99.5 101.6 102.7 104.9 105.1 106.6L104.6 115.4C99.5 111.3 94.7 105.2 91.9 99C88.1 90.3 85 79.3 82.6 72.4C80.6 67 79.7 62.8 82.9 61.3Z',
   p('M86.3 66.6C88.1 75.5 91.2 87.7 95 96C97.8 102 101 107.1 104.5 110.6L104.3 113C99.7 108.9 96.3 103 94 98.3C89.8 89.1 87.1 77.8 85.7 70.3Z','#d1b38c')+fold('claude-compatible-open-right-elbow',[[91.6,97.1,0],[93.6,99.3,.7],[96.4,99.9,.5],[98.4,98.6,0]],linen),
   'M91.7 94.8C92.5 96.3 94.4 97.5 95.8 97.3M98.9 105.1C100 106.8 101.6 108 103.7 109.2');
 }else if(family==='pose-3'){
  s+=puff('raised-left-puff',
   'M54.1 56.4C50.4 55.8 48.8 61 48.2 68.7C47.6 77.3 46.3 85.4 45.8 92.9C45.5 98.4 46 102.6 46.3 106.3L53.8 106.1C54.1 99.7 54 91.9 54.7 84C55.6 75.4 56.6 67.2 56.6 62.2C56.6 59.4 56.1 56.8 54.1 56.4Z',
   p('M49.6 65.4C50 76.1 47.9 88.6 47.7 97.3L47.9 105.7L50 105.8C49.9 98.7 50.5 92.3 51.6 83.4C52.5 75.6 52.2 69.3 51.8 66.6Z','#d6be9e')+fold('claude-compatible-raised-left-elbow',[[46.3,93.3,0],[48.3,94.7,.6],[51.6,94.1,.7],[53.9,92.9,0]],linen),
   'M46.5 91.9C48.1 93 50.3 93.1 52.1 92.2M47 99.7C48.8 100.6 50.6 100.5 52.8 99.9');
  s+=puff('raised-right-puff',
   'M82.5 61.2C85.8 60.8 87.5 65.5 88.6 72.1C89.4 79.3 90.6 85.3 91.7 88.5C92.5 84.5 91.8 78 90.6 72.6L95.5 72.4C97.8 79.1 98 86.6 95.7 92.8C94.1 97 90.2 97.9 87.8 94.2C84.6 88.6 83.3 78.9 81.6 72C80.1 66.5 79.5 62 82.5 61.2Z',
   p('M84.6 65.2C86.5 72.4 86.1 82.3 89.3 89.5C90 91.6 90.9 93.5 92.3 93.3C94 93.4 94.4 91.5 94.8 89.7C94.3 93.5 93 95.9 90.7 94.5C87.6 92.3 86 86.8 85.2 80.7C84.3 74.2 83.4 69.1 84.6 65.2Z','#d2b691')+fold('claude-compatible-raised-right-elbow',[[87.9,91.8,0],[90,93.3,.7],[92.9,92.6,.5],[94.6,90.7,0]],linen),
   'M88 89.4C89.2 91.2 90.9 91.6 92.7 90.7M92.2 81.1C93.3 82.6 94.3 83 95 82.9');
 }else throw new Error('Unsupported Claude arm family '+family);
 const raisedAtShoulder=family==='pose-0';
 s+=lacedPanel(family+'-right-lacing',target.anchors.upper.screenRight,raisedAtShoulder);
 s+=cuff(family+'-left-cuff',target.anchors.upper.screenLeft,1.8,raisedAtShoulder?'pressed':'plain')+
  cuff(family+'-right-cuff',target.anchors.upper.screenRight,raisedAtShoulder?1.1:1.8,raisedAtShoulder?'raised':'plain');
 return s+claudeCompatibilityBodice();
}

function foregroundHand(id,raw,family){
 if(!['pose-0','pose-1','pose-3'].includes(family))throw new Error('No verified Claude book hand for '+family);
 // Pose 0 carries four visible pads on the near cover. Only the short far
 // web turns behind the spine, leaving the wrist and all finger tips intact.
 if(family==='pose-0'){
  const nearWeb='M0 0H140V115.4H64.1Q61.35 116.5 61.05 117.41Q60.88 118.08 61.8 118.57Q62.73 118.84 64.65 118.03H140V226H0Z';
  return tag(id,clip(id+'-near-web',nearWeb,raw));
 }
 return tag(id,raw);
}
function bookBinding(target){
 const family=target.families['left-arm'],pal=point(target.anchors.upper.screenLeft.palmDirectionPoint);
 if(family==='pose-1')return {family,sourceAnchor:[51.5,98.5],targetAnchor:[pal[0]+3.2,pal[1]-1],angle:65,meaning:'Original open presenting palm supports the book lower edge; no invented closed grip or moved palm.'};
 if(family==='pose-0')return {family,sourceAnchor:[43.5,81],targetAnchor:[pal[0]+2.7,pal[1]+.8],angle:24,scale:.91,pressure:true,meaning:'The downturned pads cross the angled book spine, and the spine covers the short far web. The native hand stays in place.'};
 return {family,sourceAnchor:[43.8,81.1],targetAnchor:[pal[0]+.35,pal[1]+.3],angle:19,meaning:'The downturned palm covers the spine below the wrist. The upper rounded corner sits past the sleeve opening and the free edge rotates away from the forearm direction.'};
}
export function claudeCompatibleBook(target,handParcel){
 const binding=bookBinding(target);
 const frontFingers=foregroundHand('claude-compatible-foreground-fingers',namespace(handParcel,'claude-compatible-finger-paint'),binding.family);
 const book=claudeBookAtContact('compatible-'+binding.family,frontFingers,binding);
 // Prop-only must work with the unselected original hand as well. Reveal its
 // genuine near hand through the book at the spine, continuously through
 // the native wrist. The mask changes only this prop, never native layers.
 const silhouette=namespace(frontFingers.replace(/#[a-f\d]{6}/gi,'#000000'),'claude-compatible-book-mask-paint');
 const prop=`<defs><mask id="claude-compatible-book-behind-native-palm" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><path d="M0 0H140V226H0Z" fill="white"/>${silhouette}</mask></defs><g mask="url(#claude-compatible-book-behind-native-palm)">${book}</g>`;
 return {prop,fingers:frontFingers,binding};
}
async function save(file,s){
 const svg=wrap(s),ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]),set=new Set(ids);
 if(ids.length!==set.size)throw new Error('Duplicate SVG ids '+file);
 for(const m of svg.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!set.has(m[1]))throw new Error('Unresolved SVG '+m[1]);
 if(/<image\b|<script\b|<foreignObject\b|\son\w+=/i.test(svg))throw new Error('Unexpected active/raster SVG '+file);
 await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,svg);
 await sharp(file,{density:216}).png().toFile(file.replace(/\.svg$/,'-3x.png'));
 return {sha256:sha(svg),bytes:Buffer.byteLength(svg)};
}
const caption=(s,w=280)=>Buffer.from(`<svg width="${w}" height="28"><text x="${w/2}" y="20" text-anchor="middle" font-family="Arial" font-size="12" fill="#6a5544">${s}</text></svg>`);
export async function buildClaudeCompatibility(){
 const contractsBytes=await fs.readFile(path.join(contractRoot,'contracts.json'));
 const contracts=JSON.parse(contractsBytes),catalog=JSON.parse(await fs.readFile(path.join(publicRoot,'catalog.json'),'utf8'));
 if(contracts.nativeHash!==catalog.nativeHash||!contracts.roiRepairVersion)throw new Error('Current repaired native contracts are required');
 const slots=Object.fromEntries(catalog.slots.map(s=>[s.id,s])),standard={};
 for(const k of order)standard[k]=await read(path.join(root,'ai-workspace/workspace/claude/parts',k+'.svg'));
 const codeHashes={};for(const file of ['claude.mjs','claude-source-anatomy.mjs','claude-standard-sleeves.mjs','claude-back-hair.mjs','claude-materials.mjs','claude-cloth-volume.mjs','claude-footwear.mjs','claude-compatibility.mjs'])codeHashes[file]=sha(await fs.readFile(new URL(file,import.meta.url)));
 const standardLayerHashes={};for(const key of order)standardLayerHashes[key]=sha(await fs.readFile(path.join(root,'ai-workspace/workspace/claude/parts',key+'.svg')));
 const manifest={contractVersion:'fashion-pose-compatibility-v1',character:'claude',nativeHash:catalog.nativeHash,contractSha256:sha(contractsBytes),nativeRoiRepairVersion:contracts.roiRepairVersion,standard:'../character.svg',iteration:'R15 from passed signed R14 input56e9961b637478a0. HUM-R08-06/R14-CLAUDE-01: unequal braid over-under fibres, local sleeve pressure returns and right ivory flower release. R14 body/book grip, identity, casing/cuff geometry, orange lip and12 native bindings retained. Independent review pending.',codeHashes,standardLayerHashes,poses:{}};
 const compatibleRearHair=await claudeBackHair(repo);
 const panels=[];
 for(const [id,target] of Object.entries(contracts.poses)){
  const anatomy={},anatomyMarkup={},provenance=[],hashes={};
  for(const key of ANATOMY_KEYS){
   const entry=target.parts[key],markup=await native(entry.src),rel=`${id}/anatomy/${key}.svg`;
   hashes['anatomy.'+key]=await save(path.join(output,rel),namespace(markup,'claude-compat-'+id+'-anatomy-'+key));
   anatomy[key]=rel;anatomyMarkup[key]=markup;
   provenance.push({part:key,nativeBorrowing:'Target original local contours, paint, clipping and placement retained transparently for mixed-pose compatibility; not a new native garment or the all-AI authored standard pose.',sourceCandidateId:entry.candidateId,sourceGeometryHash:entry.geometryHash,sourceHashes:entry.sourceHashes,sourceRefs:entry.sourceRefs,sourceGeometryIds:entry.sourceGeometryIds});
  }
  const hands=[];
  let book;
  for(const side of ['screenLeft','screenRight']){
   const a=target.anchors.upper[side],file=path.join(contractRoot,a.nativeParcelSrc),raw=await read(file);
   hands.push(namespace(raw,'claude-compat-'+id+'-'+side));
   if(side==='screenLeft')book=claudeCompatibleBook(target,raw);
   provenance.push({part:side,kind:'complete repaired native hand and forearm stub',nativeBorrowing:'Entire visible parcel remains at target stage coordinates; no palm-only displacement, rescale or unselected native mutation.',source:a.nativeParcelSrc,sourceSha256:sha(await fs.readFile(file)),handAttachment:a.handAttachment,anatomicalWrist:a.anatomicalWrist});
  }
  const bareHands=hands.join(''),body=await native(target.nativeBodySrc);
  const pieces={...standard,'back-hair':compatibleRearHair,body,hands:bareHands,top:claudeCompatibleTop(target,anatomyMarkup),shoes:claudeBoundBoots(target.binding.shoeOffsets),prop:book.prop,fingers:book.fingers,bottom:claudeCurrentSkirt({held:false,footTarget:target})};
  const layers={};
  for(const key of order){const rel=`${id}/parts/${key}.svg`;hashes[key]=await save(path.join(output,rel),namespace(pieces[key],'claude-compat-'+id+'-'+key));layers[key]=rel;}
  provenance.push({part:'top',kind:'same Claude garment adapted to three upper families',nativeBorrowing:'Target arm boundaries remain exact sewing interfaces. Complete1001072 white fitted shirt paint and1017384-448 shape4 sleeve cloth are transparent mothers; sleeve paint is rigidly registered per segment, recolored ivory, and reassembled inside the own continuous puff casing. Native skin/rose/lace excluded. Own cape, laced forearm, black-copper waist and asymmetric jabot remain the same Claude design as standard.'},{part:'bottom',kind:'same cream/orange/black layered skirt, hanging variant',nativeBorrowing:'Same1017384-430 six waist-hung pressure planes as standard. The outer panels hang from the waist. The lower skirt, rolled panels and pleats follow a tapered lift computed from each native knee, ankle and toe; native shoe geometry and offset are kept.'},{part:'prop/fingers',kind:'own Claude leather book at target palm',nativeBorrowing:'Same complete own Claude leather book remains own artwork. Spine is rigidly bound to the actual downturned palm/finger axis; open pose1 palm instead supports the lower book edge. The exact original left hand parcel through its measured forearm interface masks this prop / forms the optional front layer, keeping knuckles and wrist continuous. Native palm, stub and unselected layers are never moved or removed; prop-only never adds an AI hand selection.'},{part:'shoes',kind:'own cream laced ankle boots',nativeBorrowing:'Own Claude boot geometry and local mouth/vamp/ankle/sole pressure in original415/418 registration, with verified official per-foot offsets already applied; no native shoes copied.'});
  provenance.push({part:'back-hair',kind:'Claude copper rear crown shell',source:'1014731-402.swf',nativeBorrowing:'Original crown shell at its own registration with a copper palette. Visible long strands come from the existing front-hair component.'});
  manifest.poses[id]={targetGeometryHash:target.targetGeometryHash,targetSvgSha256:target.targetSvgSha256,layers,anatomy,binding:{...target.binding,officialShoeOffsetsAlreadyApplied:true,shoeGeometryMode:'already-positioned-stage-space-variant',applyShoeOffsetsAgain:false,partFamilyMap:target.families,armFamilies:{screenLeft:target.families['left-arm'],screenRight:target.families['right-arm']},book:book.binding},hashes,provenance};
  const head=namespace(await native(slots.face.native[0].src),'claude-compat-head-face')+namespace(await native(slots.features.native[0].src),'claude-compat-head-features')+namespace(await native(slots['front-hair'].native[0].src),'claude-compat-head-hair');
  const neutral=namespace(body,'claude-compat-neutral-body')+head+bareHands;
  const interfaceSvg=namespace(body,'claude-compat-interface-body')+namespace(pieces.shoes,'claude-compat-interface-shoes')+namespace(pieces.top,'claude-compat-interface-top')+head+bareHands+namespace(pieces.prop,'claude-compat-interface-book')+namespace(pieces.fingers,'claude-compat-interface-fingers');
  await save(path.join(output,id,'native-reference.svg'),neutral);
  await save(path.join(output,id,'top-book-interface.svg'),interfaceSvg);
  await save(path.join(output,id,'full-compatible.svg'),order.map(k=>namespace(pieces[k],'claude-compat-full-'+k)).join(''));
  const i=panels.length/4,row=Math.floor(i/4),col=i%4;
  panels.push({input:caption(id+' / NATIVE'),left:col*600+10,top:row*520+2},{input:await sharp(Buffer.from(wrap(neutral)),{density:144}).png().toBuffer(),left:col*600+10,top:row*520+40},{input:caption('CLAUDE / POSE INTERFACE'),left:col*600+300,top:row*520+2},{input:await sharp(Buffer.from(wrap(interfaceSvg)),{density:144}).png().toBuffer(),left:col*600+300,top:row*520+40});
  console.log(JSON.stringify({character:'claude',target:id,armFamily:target.families['left-arm'],footType:target.footType,rendered:true}));
 }
 const validation=validateCompatibilityManifest(manifest,contracts);if(!validation.valid)throw new Error(validation.errors.join('\n'));
 manifest.validation={...validation,artReview:'Unscored repair; structure/render success is not fusion98/identity90 approval.'};
 const standardAnalysisBytes=await fs.readFile(path.join(root,'ai-workspace/workspace/claude/analysis.json'));
 manifest.standardAnalysisSha256=sha(standardAnalysisBytes);
 // Hair is copied from the actual standard exports in this process, so its
 // placement record must come from that build rather than an empty runtime
 // mother-form registry. Sleeve pressure uses the same four source families.
 manifest.materialBorrowing=JSON.parse(standardAnalysisBytes).materialBorrowing;
 manifest.compatibleClothMaterialBorrowing=claudeMaterialProvenance().filter(x=>x.unit);
 manifest.standardClothVolumeBorrowing=JSON.parse(standardAnalysisBytes).clothVolumeBorrowing;
 manifest.compatibleClothVolumeBorrowing=claudeVolumeProvenance();
 await fs.writeFile(path.join(output,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 await sharp({create:{width:2400,height:1560,channels:4,background:'#f0ebf4'}}).composite(panels).png().toFile(path.join(output,'twelve-interfaces.png'));
 return manifest;
}
export async function updateClaudeBottomOnly(){
 const contractsBytes=await fs.readFile(path.join(contractRoot,'contracts.json'));
 const contracts=JSON.parse(contractsBytes),file=path.join(output,'manifest.json');
 const manifest=JSON.parse(await fs.readFile(file,'utf8'));
 if(manifest.contractSha256!==sha(contractsBytes))throw new Error('Bottom-only update requires the unchanged current native contracts');
 for(const [id,pose] of Object.entries(manifest.poses)){
  const bottom=claudeCurrentSkirt({held:false,footTarget:contracts.poses[id]});
  const partFile=path.join(output,pose.layers.bottom);
  const oldBottom=strip(await fs.readFile(partFile,'utf8')).replaceAll('claude-compat-'+id+'-bottom-','');
  const fullFile=path.join(output,id,'full-compatible.svg'),full=await fs.readFile(fullFile,'utf8');
  const oldFullBottom=namespace(oldBottom,'claude-compat-full-bottom');
  if(full.split(oldFullBottom).length!==2)throw new Error('Cannot isolate one old bottom in '+id);
  pose.hashes.bottom=await save(partFile,namespace(bottom,'claude-compat-'+id+'-bottom'));
  await save(fullFile,strip(full.replace(oldFullBottom,namespace(bottom,'claude-compat-full-bottom'))));
  console.log(JSON.stringify({character:'claude',target:id,bottomOnly:true,sha256:pose.hashes.bottom.sha256}));
 }
 for(const code of Object.keys(manifest.codeHashes))manifest.codeHashes[code]=sha(await fs.readFile(new URL(code,import.meta.url)));
 manifest.standardLayerHashes.bottom=sha(await fs.readFile(path.join(root,'ai-workspace/workspace/claude/parts/bottom.svg')));
 manifest.standardAnalysisSha256=sha(await fs.readFile(path.join(root,'ai-workspace/workspace/claude/analysis.json')));
 manifest.iteration='R07 from exact signed R06 input e09174912508cb7d: CL-R06-01 asymmetric upper orange apron, diagonal returned lining, dark side facing and waist black/orange pendant tails. Bottom-only update; every non-bottom layer, native hand/book interface and target binding is unchanged. Fine hem layers remain for later review. Independent art review pending.';
 manifest.validation={...validateCompatibilityManifest(manifest,contracts),artReview:'Bottom-only working repair. No new art score or acceptance is inferred.'};
 if(!manifest.validation.valid)throw new Error(manifest.validation.errors.join('\n'));
 await fs.writeFile(file,JSON.stringify(manifest,null,2)+'\n');
 return manifest;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 if(process.argv.includes('--bottom-only'))await updateClaudeBottomOnly();
 else await buildClaudeCompatibility();
}

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {namespace,strip,wrap,order} from '../../fashion-character.mjs';
import {group as g,path as p,clip,replaceComponent} from '../../fashion-brushwork.mjs';
import {validateCompatibilityManifest,ANATOMY_KEYS} from '../pose-contracts.mjs';
import {grokCompatibilityBodice,grokCurrentSkirt} from './grok.mjs';
import {grokTextileVocabulary,grokCompatibleSleeves,grokBoundBoots,grokStockings,grokLowCuffR12} from './grok-wardrobe.mjs';
import {grokGarmentMotherProvenance} from './grok-garment-mothers.mjs';
import {grokMaterialProvenance} from './grok-native-materials.mjs';
import {grokClosedGrip,grokLowForearmGripR12} from './grok-grip.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),repo=path.dirname(root);
const publicRoot=path.join(root,'ai-workspace/runtime'),contractRoot=path.join(root,'ai-workspace/workspace/pose-contracts'),out=path.join(root,'ai-workspace/workspace/grok/compatibility');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const read=async file=>strip(await fs.readFile(file,'utf8'));
const native=src=>read(path.resolve(publicRoot,'.'+src));
const point=e=>e.point||e;
const tag=(n,s,tf='')=>g('grok-compatible-'+n,s,tf);
function validateSvg(svg,name){
 if(/<image\b|<script\b|<foreignObject\b|\son\w+\s*=|(?:href|src)\s*=\s*["'](?:https?:|file:)/i.test(svg))throw new Error('Unexpected active/raster content '+name);
 const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]),set=new Set(ids);
 if(ids.length!==set.size)throw new Error('Duplicate ids '+name);
 for(const m of svg.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!set.has(m[1]))throw new Error('Unresolved '+m[1]+' '+name);
}
async function save(file,inner){
 const svg=wrap(inner);validateSvg(svg,file);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,svg);
 await sharp(Buffer.from(svg),{density:216}).png().toFile(file.replace(/\.svg$/,'-3x.png'));
 return {svgSha256:sha(svg),bytes:Buffer.byteLength(svg)};
}
const palmContacts=new Map();
async function nativePalmContact(target,left){
 const family=target.families['left-arm'];if(palmContacts.has(family))return palmContacts.get(family);
 const a=target.anchors.upper.screenLeft,palm=point(a.palmDirectionPoint),wrist=point(a.anatomicalWrist),d=[palm[0]-wrist[0],palm[1]-wrist[1]],len=Math.hypot(...d),u=d.map(v=>v/len),scale=4;
 const {data,info}=await sharp(Buffer.from(wrap(left)),{density:72*scale}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const alpha=(x,y)=>{const px=Math.round(x*scale),py=Math.round(y*scale);return px<0||py<0||px>=info.width||py>=info.height?0:data[(py*info.width+px)*4+3];};
 let best=null;
 // The manual point gives the palm neighborhood, not a guaranteed interior.
 // Choose an actually painted interior point, away from the wrist/stub and
 // finger gaps. This is geometric registration, never an aesthetic score.
 for(let y=palm[1]-4;y<=palm[1]+4;y+=.5)for(let x=palm[0]-4;x<=palm[0]+4;x+=.5){
  // On the high outward hand, the full unscaled blade needs the thumb-side
  // part of the SAME painted palm. Keep that object clearance without moving
  // the native hand or accepting a point outside its actual skin.
  if(family==='pose-1'&&x<palm[0]+1.5)continue;
  // The low hand takes the shaft in its thumb-side web, beside the wrist.
  // Keep the axis away from the bracelet and use actual native skin samples.
  if(family==='pose-0'&&(x>palm[0]+.5||Math.abs(y-(palm[1]-1))>.25))continue;
  if(alpha(x,y)<250||(x-wrist[0])*u[0]+(y-wrist[1])*u[1]<1.3)continue;
  let clearance=0;
  for(let r=.25;r<=3;r+=.25){if(Array.from({length:8},(_,k)=>k*Math.PI/4).some(t=>alpha(x+Math.cos(t)*r,y+Math.sin(t)*r)<128))break;clearance=r;}
  const score=clearance-.06*Math.hypot(x-palm[0],y-palm[1]);
  if(!best||score>best.score)best={point:[x,y],score,clearancePx:clearance,sourcePalmPoint:palm,wrist,method:'Local painted-palm interior, native4x alpha; proximal wrist excluded. The high hand uses the thumb-side clearance and the low hand uses the thumb-index web. Source palm and stub unchanged.'};
 }
 if(!best)throw Error('No real native palm interior for Grok '+family);
 palmContacts.set(family,best);return best;
}
function axeAtPalm(target,axe,hands,contact,leftArm){
 const family=target.families['left-arm'],palm=contact.point;
 // The low palm is close to the torso axis. Turn around its measured interior
 // so the blade clears the face and still fits within the 140-unit stage.
 const angle=family==='pose-1'?7:family==='pose-3'?-10:-24;
 const anchor=family==='pose-1'?[28,69]:family==='pose-3'?[28,122]:[28,115];
 const art=tag('complete-axe-at-actual-native-palm',axe,`translate(${palm.join(' ')}) rotate(${angle}) translate(${-anchor[0]} ${-anchor[1]})`);
 // Let the shaft enter the palm web before the curved finger edge covers it.
 // Each window is local to the measured interior of that specific hand family.
 const low=family==='pose-0';
 const web=family==='pose-1'?'M-3.6-14H2.3V-.25Q.5.65-2.6.18Z':
  family==='pose-3'?'M-2.7-18H2.1V-1.45Q-.1-.55-2.4.12Z':
  'M-2.5-6.45C-1.01-5.83.07-5.86 1.43-4.36C1.87-3.79 2.3-3.05 2.3-2.42C.9-1.84-.7-1.28-2.47-.91Z';
 const handFrame=`translate(${palm.join(' ')}) rotate(${angle})`;
 const aperture=`<path d="${web}" fill="white" transform="${handFrame}"/>`;
 // The low rod passes behind the forearm, above a short palm channel, then
 // behind the actual distal fingers. Keep the native fingers as the matte.
 const nativeMatte=namespace(((low?leftArm:'')+hands).replace(/#[a-f\d]{3,6}\b/gi,'#000000'),'grok-axe-actual-native-hand-occlusion');
 const rodShade=low?tag('axe-finger-cast-shadow-on-shaft',
  p('M-1.23-1.83C-.38-2.03.66-2.46 1.34-2.84L1.34-2.13C.55-1.7-.34-1.27-1.23-1.07Z','#211826','none',0,'opacity=".65"'),handFrame):'';
 const contactShade=low?tag('axe-shadow-at-native-finger-web',
  p('M-1.32-1.09C-.23-1.49.77-2.04 1.55-2.43C1.31-1.75.35-1.41-.45-.99C-.76-.83-1.03-.7-1.28-.68Z','#a96349','none',0,'opacity=".62"'),handFrame):'';
 return {art:`<defs><mask id="grok-compatible-axe-behind-actual-native-hand" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><path d="M0 0H140V226H0Z" fill="white"/>${nativeMatte}${aperture}</mask></defs><g mask="url(#grok-compatible-axe-behind-actual-native-hand)">${art}${rodShade}</g>`+contactShade,complete:art,contact:palm,angle};
}

function lowCarryingHand(target,nativeLeft,contact){
 if(target.nativeBodySrc.endsWith('/n5.svg'))return grokLowForearmGripR12(nativeLeft,contact);
 // Re-articulate only the selected AI hand. Keep the actual proximal parcel
 // and wrist; the native source used for prop-only occlusion stays untouched.
 const wrist=point(target.anchors.upper.screenLeft.anatomicalWrist);
 const angle=-24,along=3.2,a=angle*Math.PI/180;
 const center=[contact.point[0]-Math.sin(a)*along,contact.point[1]+Math.cos(a)*along];
 const direction=[center[0]-wrist[0],center[1]-wrist[1]];
 // At y112 the actual parcel spans x52.125–58.875 (8x alpha samples).
 // Continue both native contour tangents; never close-stroke the graft.
 const stub=clip('grok-r06-low-carrying-native-stub','M0 0H140V112.05H0Z',nativeLeft);
 const palmOutline='M52.12 111.9C52.65 114.6 53.5 116.6 53.95 118.55C54.3 120.1 54.15 121.8 54.85 123.65C55.6 126.2 57.3 128.7 59.2 129.2C61.3 129.1 62.8 127.3 62.8 125C62.7 122.2 61.15 120.05 60.05 117.8C59.05 115.8 58.95 113.75 58.6 111.8';
 const grip=grokClosedGrip({name:'r06-low-carrying',wrist,direction,distance:Math.hypot(...direction),shaftAngle:angle,stub,palmOutline,palmEdgeColor:'#fd9e66'});
 const returnPlane=tag('r09-low-wrist-to-thenar-turn',
  p('M58.55 112.1C58.95 115.3 59.8 117.4 60.8 119.3C62.4 121.8 63.4 125.1 61.9 127.2C62.2 124.9 61.15 122.6 59.8 120.9C58.55 119.1 57.8 117.5 57.8 115.7Z','#ffdfbf')+
  p('M53.9 117.9C54.8 119.7 55.05 121.65 55.5 123.3C56 124.7 56.8 125.6 57.5 126.1C55.85 125.45 55.05 123.9 54.75 122.5C54.4 120.9 54.2 119.5 53.9 117.9Z','#f3c0a0')+
  p('M55.2 118.5C56.4 119.65 57.15 121.1 57.45 122.9C56.4 122.1 55.75 121.1 55.2 118.5Z','#fff3e5'));
 return grip.backs+returnPlane+grip.front;
}
function body5CuffR12(top,anchor){
 const cuff=grokLowCuffR12(anchor);
 const revised=top.includes('data-component="grok-wardrobe-r12-native-body5-axis-cuff-cavity"');
 return replaceComponent(replaceComponent(top,revised?'grok-wardrobe-r12-native-body5-axis-cuff-cavity':'grok-wardrobe-pose-0-left-own-flared-velvet-cuff',cuff.bell),revised?'grok-wardrobe-r12-native-body5-curved-cuff-lace':'grok-wardrobe-pose-0-left-gold-lace-cuff',cuff.trim);
}
const caption=(s,w=280)=>Buffer.from(`<svg width="${w}" height="28"><text x="${w/2}" y="20" text-anchor="middle" font-family="Arial" font-size="12" fill="#62516d">${s}</text></svg>`);

async function updateFrontHair({contracts,catalog,contractBytes,standard,standardLayerHashes,codeHashes}){
 const manifest=JSON.parse(await fs.readFile(path.join(out,'manifest.json'),'utf8'));
 if(manifest.nativeHash!==catalog.nativeHash||manifest.contractSha256!==sha(contractBytes))throw Error('Hair update requires unchanged native contracts');
 const layer='front-hair';
 for(const [id,target] of Object.entries(contracts.poses)){
  const pose=manifest.poses[id];
  if(!pose||pose.targetGeometryHash!==target.targetGeometryHash)throw Error('Changed target '+id);
  const art=namespace(standard[layer],'grok-compat-'+id+'-'+layer);
  pose.hashes[layer]=await save(path.join(out,pose.layers[layer]),art);
  const elements=await Promise.all(order.map(async key=>namespace(await read(path.join(out,pose.layers[key])),'grok-full-'+key)));
  await save(path.join(out,id,'full-compatible.svg'),elements.join(''));
  console.log(JSON.stringify({character:'grok',target:id,updated:[layer]}));
 }
 const validation=validateCompatibilityManifest(manifest,contracts);
 if(!validation.valid)throw Error(validation.errors.join('\n'));
 Object.assign(manifest,{standardLayerHashes,codeHashes,sourceRound:42,iteration:'R43 left champagne chest curl on the standard and compatible front-hair layer. Native body registration, props, hands and costume are unchanged. New art unscored.',validation});
 await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 return manifest;
}

async function updateProp({contracts,catalog,contractBytes,slots,standard,standardLayerHashes,codeHashes}){
 const manifest=JSON.parse(await fs.readFile(path.join(out,'manifest.json'),'utf8'));
 if(manifest.nativeHash!==catalog.nativeHash||manifest.contractSha256!==sha(contractBytes))throw Error('Prop update requires unchanged native contracts');
 const head=namespace(await native(slots.face.native[0].src),'grok-interface-face')+namespace(await native(slots.features.native[0].src),'grok-interface-features')+namespace(await native(slots['front-hair'].native[0].src),'grok-interface-native-hair');
 const panels=[];
 for(const [id,target] of Object.entries(contracts.poses)){
  const pose=manifest.poses[id];
  if(!pose||pose.targetGeometryHash!==target.targetGeometryHash)throw Error('Changed target '+id);
  const register=pose.provenance.find(record=>record.part==='source-faithful target hand / complete rod contact');
  if(!register?.contact?.point||!register.completeProp)throw Error('Missing measured prop registration '+id);
  const parcels=[];
  for(const side of ['screenLeft','screenRight']){
   const file=path.join(contractRoot,target.anchors.upper[side].nativeParcelSrc),raw=await fs.readFile(file);
   const previous=pose.provenance.find(record=>record.part===side);
   if(sha(raw)!==previous?.sourceSvgSha256)throw Error('Native palm source changed '+id+'/'+side);
   parcels.push(namespace(strip(raw.toString()),'grok-compat-'+id+'-'+side+'-full-parcel'));
  }
  const contact=await nativePalmContact(target,parcels[0]);
  const prop=axeAtPalm(target,standard.prop,parcels.join(''),contact,await native(target.parts['left-arm'].src));
  pose.hashes.prop=await save(path.join(out,pose.layers.prop),namespace(prop.art,'grok-compat-'+id+'-prop'));
  register.contact=contact;
  register.angle=prop.angle;
  register.completePropHash=await save(path.join(out,register.completeProp),namespace(prop.complete,'grok-complete-prop-'+id));
  const pieces={};
  for(const key of order)pieces[key]=await read(path.join(out,pose.layers[key]));
  const interfaceSvg=namespace(pieces.body,'grok-interface-body')+namespace(pieces.shoes,'grok-interface-shoes')+namespace(pieces.top,'grok-interface-top')+head+namespace(pieces.hands,'grok-interface-hands')+namespace(pieces.prop,'grok-interface-axe')+namespace(pieces.fingers,'grok-interface-fingers');
  await save(path.join(out,id,'top-axe-interface.svg'),interfaceSvg);
  await save(path.join(out,id,'full-compatible.svg'),order.map(key=>namespace(pieces[key],'grok-full-'+key)).join(''));
  const neutral=await read(path.join(out,id,'native-reference.svg'));
  const i=panels.length/4,row=Math.floor(i/4),col=i%4;
  panels.push({input:caption(id+' / NATIVE'),left:col*600+10,top:row*520+2},{input:await sharp(Buffer.from(wrap(neutral)),{density:144}).png().toBuffer(),left:col*600+10,top:row*520+40},{input:caption('GROK / EXACT INTERFACES'),left:col*600+300,top:row*520+2},{input:await sharp(Buffer.from(wrap(interfaceSvg)),{density:144}).png().toBuffer(),left:col*600+300,top:row*520+40});
  console.log(JSON.stringify({character:'grok',target:id,updated:['prop'],nativePalmUnchanged:true}));
 }
 const validation=validateCompatibilityManifest(manifest,contracts);
 if(!validation.valid)throw Error(validation.errors.join('\n'));
 Object.assign(manifest,{standardLayerHashes,codeHashes,sourceRound:59,iteration:'R60 adds a narrow cast shadow on the visible part of the low-palm shaft beneath the native gripping fingers.',validation});
 await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 await sharp({create:{width:2400,height:1560,channels:4,background:'#f0ebf4'}}).composite(panels).png().toFile(path.join(out,'twelve-interfaces.png'));
 return manifest;
}

async function updateClothes({contracts,catalog,contractBytes,slots,standardLayerHashes,codeHashes,skirtOnly=false}){
 const manifest=JSON.parse(await fs.readFile(path.join(out,'manifest.json'),'utf8')),panels=[];
 if(manifest.nativeHash!==catalog.nativeHash||manifest.contractSha256!==sha(contractBytes))throw Error('Cloth-only update requires unchanged native contracts');
 manifest.standardLayerHashes=standardLayerHashes;manifest.codeHashes=codeHashes;manifest.sourceRound=skirtOnly?40:33;
 manifest.iteration=skirtOnly
  ?'R41 preserves the Grok copper embroidery. On footType0, the outstepped foot has ankle clearance and the near shin clears the shaped wine return. The standard costume and other foot families remain unchanged. New art unscored.'
  :'Post-R33 fifth clothing-only repair: original bodice and sleeve load boundaries locally re-curved, continuous unequal skirt returns, two isolated authored hard lips removed. Standard anatomy, native hands, complete axe, occlusion and every non-clothing file remain unchanged. New art unscored.';
 for(const [id,target]of Object.entries(contracts.poses)){
  const pose=manifest.poses[id],pieces={},arms={};if(!pose||pose.targetGeometryHash!==target.targetGeometryHash)throw Error('Changed target '+id);
  if(skirtOnly){
   const bottom=grokCurrentSkirt(pose.binding.skirtSupportMode,target.footType);
   const file=path.join(out,pose.layers.bottom),art=namespace(bottom,'grok-compat-'+id+'-bottom');
   if(sha(await fs.readFile(file))===sha(wrap(art)))continue;
   pose.hashes.bottom=await save(file,art);
   for(const key of order)pieces[key]=await read(path.join(out,pose.layers[key]));
   const full=order.map(key=>namespace(pieces[key],'grok-full-'+key)).join('');
   await save(path.join(out,id,'full-compatible.svg'),full);
   if(target.footType===0){
    pose.provenance=pose.provenance.filter(record=>record.part!=='R41 native skirt clearance');
    pose.provenance.push({part:'R41 native skirt clearance',referenceCase:'grok--r40--bottom--n4',footType:0,change:'Authored shorter inner flounce and a deeper curved wine return clear the original ankles and shin. The outer black panels and copper embroidery retain their previous curves and position.'});
   }
   console.log(JSON.stringify({character:'grok',target:id,updated:['bottom']}));
   continue;
  }
  for(const side of ['screenLeft','screenRight'])arms[side]=await native(target.parts[side==='screenLeft'?'left-arm':'right-arm'].src);
  const clothing={top:grokCompatibilityBodice()+grokCompatibleSleeves(target.anchors.upper,arms),bottom:grokCurrentSkirt(pose.binding.skirtSupportMode,target.footType)};
  for(const key of ['top','bottom'])pose.hashes[key]=await save(path.join(out,pose.layers[key]),namespace(clothing[key],'grok-compat-'+id+'-'+key));
  for(const key of order)pieces[key]=await read(path.join(out,pose.layers[key]));
  const head=namespace(await native(slots.face.native[0].src),'grok-interface-face')+namespace(await native(slots.features.native[0].src),'grok-interface-features')+namespace(await native(slots['front-hair'].native[0].src),'grok-interface-native-hair');
  const interfaceSvg=namespace(pieces.body,'grok-interface-body')+namespace(pieces.shoes,'grok-interface-shoes')+namespace(pieces.top,'grok-interface-top')+head+namespace(pieces.hands,'grok-interface-hands')+namespace(pieces.prop,'grok-interface-axe')+namespace(pieces.fingers,'grok-interface-fingers');
  const full=order.map(key=>namespace(pieces[key],'grok-full-'+key)).join(''),neutral=await read(path.join(out,id,'native-reference.svg'));
  await save(path.join(out,id,'top-axe-interface.svg'),interfaceSvg);await save(path.join(out,id,'full-compatible.svg'),full);
  pose.provenance=pose.provenance.filter(p=>p.component!=='Grok fifth cloth and ankle-boot mother constructions');
  const clothRecord=pose.provenance.find(p=>p.part==='top/bottom');if(clothRecord)clothRecord.nativeBorrowing='Complete native1017384 bodice, sleeve and gown pressure groups retain all ordered layers/subpaths within Grok own black/wine silhouettes. R5 locally re-curves shared underbust boundaries and inner-elbow returns; authored skirt return faces become continuous with unequal thickness, and short frills lose their isolated hard bright lip. Native arms remain only the unchanged sewing boundary. Grok collar, ruffles, gold seals, cuffs, asymmetric black/red tiers, chains and embroidery remain.';
  pose.provenance.push(grokGarmentMotherProvenance());
  const i=panels.length/4,row=Math.floor(i/4),col=i%4;
  panels.push({input:caption(id+' / NATIVE'),left:col*600+10,top:row*520+2},{input:await sharp(Buffer.from(wrap(neutral)),{density:144}).png().toBuffer(),left:col*600+10,top:row*520+40},{input:caption('GROK / EXACT INTERFACES'),left:col*600+300,top:row*520+2},{input:await sharp(Buffer.from(wrap(interfaceSvg)),{density:144}).png().toBuffer(),left:col*600+300,top:row*520+40});
  console.log(JSON.stringify({character:'grok',target:id,updated:['top','bottom'],nonClothingFilesUnwritten:true}));
 }
 const structural=validateCompatibilityManifest(manifest,contracts);if(!structural.valid)throw Error(structural.errors.join('\n'));
 manifest.validation={...structural,artReview:'Unscored clothing-only repair; render/hash validity is not aesthetic acceptance.'};
 await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 if(!skirtOnly)await sharp({create:{width:2400,height:1560,channels:4,background:'#f0ebf4'}}).composite(panels).png().toFile(path.join(out,'twelve-interfaces.png'));
 return manifest;
}

async function updateStandingCollar({contracts,catalog,contractBytes,slots,standardLayerHashes,codeHashes}){
 const manifest=JSON.parse(await fs.readFile(path.join(out,'manifest.json'),'utf8')),panels=[];
 if(manifest.nativeHash!==catalog.nativeHash||manifest.contractSha256!==sha(contractBytes))throw Error('R07 collar update requires unchanged native contracts');
 const head=namespace(await native(slots.face.native[0].src),'grok-interface-face')+namespace(await native(slots.features.native[0].src),'grok-interface-features')+namespace(await native(slots['front-hair'].native[0].src),'grok-interface-native-hair');
 for(const [id,target]of Object.entries(contracts.poses)){
  const pose=manifest.poses[id],arms={},pieces={};
  if(!pose||pose.targetGeometryHash!==target.targetGeometryHash)throw Error('Changed target '+id);
  for(const side of ['screenLeft','screenRight'])arms[side]=await native(target.parts[side==='screenLeft'?'left-arm':'right-arm'].src);
  const top=grokCompatibilityBodice()+grokCompatibleSleeves(target.anchors.upper,arms);
  pose.hashes.top=await save(path.join(out,pose.layers.top),namespace(top,'grok-compat-'+id+'-top'));
  for(const key of order)pieces[key]=await read(path.join(out,pose.layers[key]));
  const interfaceSvg=namespace(pieces.body,'grok-interface-body')+namespace(pieces.shoes,'grok-interface-shoes')+namespace(pieces.top,'grok-interface-top')+head+namespace(pieces.hands,'grok-interface-hands')+namespace(pieces.prop,'grok-interface-axe')+namespace(pieces.fingers,'grok-interface-fingers');
  await save(path.join(out,id,'top-axe-interface.svg'),interfaceSvg);
  await save(path.join(out,id,'full-compatible.svg'),order.map(key=>namespace(pieces[key],'grok-full-'+key)).join(''));
  pose.provenance=pose.provenance.filter(record=>record.part!=='R07 standing wine collar');
  pose.provenance.push({part:'R07 standing wine collar',finding:'GK-R06-01 collar only',reference:'ZipZipPipe p07; signed R06 02-identity and04-detail; visually inspected1031454-442 shape0 p19.s0 and1017384-448 shape2 p52.s5 with1001072-442 shape0 p0.s13 as adjacent linen/pressure control',change:'Post-release audit retains tall wine-lined leaves and scalloped neck band. New authored short highlights, unequal compression planes and dark root returns replace the WIP continuous edge light. No native geometry is transplanted. Lower collar sewing edge, throat seal, bow, shoulder ruffles and all native sleeve registration are unchanged. Body, both hands, prop, hair, headwear, bottom and shoe files are not rewritten.'});
  const i=panels.length/4,row=Math.floor(i/4),col=i%4;
  panels.push({input:caption(id+' / NATIVE'),left:col*600+10,top:row*520+2},{input:await sharp(Buffer.from(wrap(await read(path.join(out,id,'native-reference.svg')))),{density:144}).png().toBuffer(),left:col*600+10,top:row*520+40},{input:caption('R07 / COLLAR AND INTERFACES'),left:col*600+300,top:row*520+2},{input:await sharp(Buffer.from(wrap(interfaceSvg)),{density:144}).png().toBuffer(),left:col*600+300,top:row*520+40});
  console.log(JSON.stringify({character:'grok',target:id,updated:['top'],nearbyLayersUnwritten:true}));
 }
 const validation=validateCompatibilityManifest(manifest,contracts);if(!validation.valid)throw Error(validation.errors.join('\n'));
 Object.assign(manifest,{standardLayerHashes,codeHashes,sourceRound:66,authorTurn:'R07',releaseState:'audited after explicit team release',iteration:'GK-R06-01 collar only: retained higher wine leaves; native-informed short facing lights, unequal root pressure folds and dark returns replace the unaccepted WIP edge light. All twelve target bodies, hands, sleeves, props, hair, headwear, skirts and shoes preserve their registration.',validation:{...validation,artReview:'R07 author draft, unscored; formal freeze and review belong to root.'}});
 await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 await sharp({create:{width:2400,height:1560,channels:4,background:'#f0ebf4'}}).composite(panels).png().toFile(path.join(out,'twelve-interfaces.png'));
 return manifest;
}

async function updateR08HairAndCloth({contracts,catalog,contractBytes,standard,standardLayerHashes,codeHashes}){
 const manifest=JSON.parse(await fs.readFile(path.join(out,'manifest.json'),'utf8')),panels=[];
 if(manifest.nativeHash!==catalog.nativeHash||manifest.contractSha256!==sha(contractBytes))throw Error('R08 surface update requires unchanged native contracts');
 for(const [id,target]of Object.entries(contracts.poses)){
  const pose=manifest.poses[id],pieces={};
  if(!pose||pose.targetGeometryHash!==target.targetGeometryHash)throw Error('Changed target '+id);
  const changed={'back-hair':standard['back-hair'],bottom:grokCurrentSkirt(pose.binding.skirtSupportMode,target.footType)};
  for(const [key,art]of Object.entries(changed))pose.hashes[key]=await save(path.join(out,pose.layers[key]),namespace(art,'grok-compat-'+id+'-'+key));
  for(const key of order)pieces[key]=await read(path.join(out,pose.layers[key]));
  const full=order.map(key=>namespace(pieces[key],'grok-full-'+key)).join('');
  await save(path.join(out,id,'full-compatible.svg'),full);
  pose.provenance=pose.provenance.filter(record=>record.part!=='R08 hair and cloth surfaces');
  pose.provenance.push({part:'R08 hair and cloth surfaces',finding:'HUM-R08-06; skirt material portion of GK-R07-03',reference:'Visually confirmed1014731-482 p3.s2,1026875-482 p6.s0,1018139-421 p2.s4 and frozen native1015358-421; R07 07-material native1028247 hair.',change:'Authored split tapering outer-light branches, amber valleys and root-to-tip fine fibres inside unchanged ponytail envelopes. Short separated waist/gravity/gather planes and rounded rolled frill lights replace broad fields and triangular highlights. Native mother curves, front crown, hair roots, anatomy, collar, top, hands, axe, shoe placement, embroidery and chains remain unchanged. No new native curve transplant.'});
  const i=panels.length/2,row=Math.floor(i/4),col=i%4;
  panels.push({input:caption(id+' / R08 HAIR + CLOTH'),left:col*300+10,top:row*490+2},{input:await sharp(Buffer.from(wrap(full)),{density:144}).png().toBuffer(),left:col*300+10,top:row*490+32});
  console.log(JSON.stringify({character:'grok',target:id,updated:['back-hair','bottom'],bindingsUnchanged:true}));
 }
 const validation=validateCompatibilityManifest(manifest,contracts);if(!validation.valid)throw Error(validation.errors.join('\n'));
 Object.assign(manifest,{standardLayerHashes,codeHashes,sourceRound:67,authorTurn:'R08',iteration:'HUM-R08-06 hair and clothing: unequal fine strands and amber valleys in the existing outer ponytails; separated cloth pressure/fall/return planes and rolled frill lights. Native target registration, all anatomy and non-surface layers retained.',validation:{...validation,artReview:'R08 author candidate only, unscored; root owns formal freeze and review.'}});
 await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 await sharp({create:{width:1200,height:1470,channels:4,background:'#f0ebf4'}}).composite(panels).png().toFile(path.join(out,'r08-twelve-full.png'));
 return manifest;
}

async function updateR10Material({contracts,catalog,contractBytes,standard,standardLayerHashes,codeHashes}){
 const manifest=JSON.parse(await fs.readFile(path.join(out,'manifest.json'),'utf8')),panels=[];
 if(manifest.nativeHash!==catalog.nativeHash||manifest.contractSha256!==sha(contractBytes))throw Error('R10 surface update requires unchanged native contracts');
 for(const [id,target]of Object.entries(contracts.poses)){
  const pose=manifest.poses[id],pieces={};
  if(!pose||pose.targetGeometryHash!==target.targetGeometryHash)throw Error('Changed target '+id);
  const changed={'back-hair':standard['back-hair'],bottom:grokCurrentSkirt(pose.binding.skirtSupportMode,target.footType)};
  for(const [key,art]of Object.entries(changed))pose.hashes[key]=await save(path.join(out,pose.layers[key]),namespace(art,'grok-compat-'+id+'-'+key));
  for(const key of order)pieces[key]=await read(path.join(out,pose.layers[key]));
  const full=order.map(key=>namespace(pieces[key],'grok-full-'+key)).join('');
  await save(path.join(out,id,'full-compatible.svg'),full);
  pose.provenance=pose.provenance.filter(record=>record.part!=='R10 divided hair and supported cloth volume');
  pose.provenance.push({part:'R10 divided hair and supported cloth volume',finding:'GK-R09-02 hair/cloth portions; HUM-R08-06',reference:'Visually confirmed1014731-482 p3.s2,1026875-482 p6.s0,1018139-421 p2.s4 and frozen native1015358-421; R07 07-material native1028247 hair.',change:'Four native middle/inner hair constructions retain all their curves, selections and rigid placements; authored alpha-bounded forked amber valleys, unequal reflected faces and fibres divide broad light planes. Supported skirt folds replace the former raised native fan with mode-specific hand/waist pressure and separate curved hanging/return faces. Left waist fall has new broad unequal planes. Hands, anatomy, collar/top, axe, shoes, chains, main silhouettes and bindings remain unchanged. No new native geometry borrowed.'});
  const i=panels.length/2,row=Math.floor(i/4),col=i%4;
  panels.push({input:caption(id+' / R10 HAIR + CLOTH'),left:col*300+10,top:row*490+2},{input:await sharp(Buffer.from(wrap(full)),{density:144}).png().toBuffer(),left:col*300+10,top:row*490+32});
  console.log(JSON.stringify({character:'grok',target:id,updated:['back-hair','bottom'],bindingsUnchanged:true}));
 }
 const validation=validateCompatibilityManifest(manifest,contracts);if(!validation.valid)throw Error(validation.errors.join('\n'));
 Object.assign(manifest,{standardLayerHashes,codeHashes,sourceRound:69,authorTurn:'R10',iteration:'R10 GK-R09-02 / HUM-R08-06: divided main native hair-fall volume and supported major cloth planes; protected geometry and attachment layers retained.',validation:{...validation,artReview:'R10 author candidate only, unscored; root owns formal freeze and review.'}});
 await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 await sharp({create:{width:1200,height:1470,channels:4,background:'#f0ebf4'}}).composite(panels).png().toFile(path.join(out,'r10-twelve-full.png'));
 return manifest;
}

async function updateR11Material({contracts,catalog,contractBytes,standard,standardLayerHashes,codeHashes}){
 const manifest=JSON.parse(await fs.readFile(path.join(out,'manifest.json'),'utf8')),panels=[];
 if(manifest.nativeHash!==catalog.nativeHash||manifest.contractSha256!==sha(contractBytes))throw Error('R11 surface update requires unchanged native contracts');
 for(const [id,target]of Object.entries(contracts.poses)){
  const pose=manifest.poses[id],pieces={};
  if(!pose||pose.targetGeometryHash!==target.targetGeometryHash)throw Error('Changed target '+id);
  const changed={'back-hair':standard['back-hair'],bottom:grokCurrentSkirt(pose.binding.skirtSupportMode,target.footType)};
  for(const [key,art]of Object.entries(changed))pose.hashes[key]=await save(path.join(out,pose.layers[key]),namespace(art,'grok-compat-'+id+'-'+key));
  for(const key of order)pieces[key]=await read(path.join(out,pose.layers[key]));
  const full=order.map(key=>namespace(pieces[key],'grok-full-'+key)).join('');
  await save(path.join(out,id,'full-compatible.svg'),full);
  pose.provenance=pose.provenance.filter(record=>record.part!=='R11 exposed lock branches and soft inner skirt');
  pose.provenance.push({part:'R11 exposed lock branches and soft inner skirt',finding:'GK-R10-02 hair/cloth portions; HUM-R08-06',reference:'Visually confirmed1014731-482 p3.s2,1026875-482 p6.s0,1018139-421 p2.s4 and frozen native1015358-421; R07 07-material native1028247 hair.',change:'Exposed outer left and right ponytail bends receive unequal amber valleys, off-centre reflected faces and root-aligned fine strands. Original outer contours, roots, native inner falls and R10 volume stay intact. Inner black skirt repeating pressure texture is replaced by authored curved suspended valleys and short returns, with six unequal rolled hem pockets. R10 pull fan, hip waist, outer panels, wine lining, embroidery, chains, all hands/anatomy, collar/top, axe, shoes and native target bindings remain unchanged. No new native geometry borrowed.'});
  const i=panels.length/2,row=Math.floor(i/4),col=i%4;
  panels.push({input:caption(id+' / R11 HAIR + CLOTH'),left:col*300+10,top:row*490+2},{input:await sharp(Buffer.from(wrap(full)),{density:144}).png().toBuffer(),left:col*300+10,top:row*490+32});
  console.log(JSON.stringify({character:'grok',target:id,updated:['back-hair','bottom'],bindingsUnchanged:true}));
 }
 const validation=validateCompatibilityManifest(manifest,contracts);if(!validation.valid)throw Error(validation.errors.join('\n'));
 Object.assign(manifest,{standardLayerHashes,codeHashes,sourceRound:70,authorTurn:'R11',iteration:'R11 GK-R10-02 / HUM-R08-06: exposed outer-lock branches and curved suspended inner-skirt returns/rolled hem; protected geometry and attachment layers retained.',validation:{...validation,artReview:'R11 author candidate only, unscored; root owns formal freeze and review.'}});
 await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 await sharp({create:{width:1200,height:1470,channels:4,background:'#f0ebf4'}}).composite(panels).png().toFile(path.join(out,'r11-twelve-full.png'));
 return manifest;
}

async function updateR13Material({contracts,catalog,contractBytes,standard,standardLayerHashes,codeHashes}){
 const manifest=JSON.parse(await fs.readFile(path.join(out,'manifest.json'),'utf8')),panels=[];
 if(manifest.nativeHash!==catalog.nativeHash||manifest.contractSha256!==sha(contractBytes))throw Error('R13 surface update requires unchanged native contracts');
 for(const [id,target]of Object.entries(contracts.poses)){
  const pose=manifest.poses[id],pieces={};
  if(!pose||pose.targetGeometryHash!==target.targetGeometryHash)throw Error('Changed target '+id);
  const changed={'back-hair':standard['back-hair'],bottom:grokCurrentSkirt(pose.binding.skirtSupportMode,target.footType)};
  for(const [key,art]of Object.entries(changed))pose.hashes[key]=await save(path.join(out,pose.layers[key]),namespace(art,'grok-compat-'+id+'-'+key));
  for(const key of order)pieces[key]=await read(path.join(out,pose.layers[key]));
  const full=order.map(key=>namespace(pieces[key],'grok-full-'+key)).join('');
  await save(path.join(out,id,'full-compatible.svg'),full);
  pose.provenance=pose.provenance.filter(record=>record.part!=='R13 rooted hair and lifted cloth');
  pose.provenance.push({part:'R13 rooted hair and lifted cloth',finding:'GK-R12-02 hair/cloth portions; HUM-R08-06',reference:'Visually confirmed1014731-482 p3.s2,1026875-482 p6.s0,1018139-421 p2.s4 and frozen native1015358-421; R07 07-material native1028247 hair.',change:'Unequal tapered root-lock planes and fine fibres over preserved1026875 mothers; lifted velvet panel gains staggered curved valleys and short returns. Standard grip repair is deliberately absent from native target hands. All native bindings, target body, top, hands, axe, joints, crown and other layers retain their R12 hashes.'});
  const i=panels.length/2,row=Math.floor(i/4),col=i%4;
  panels.push({input:caption(id+' / R13 HAIR + CLOTH'),left:col*300+10,top:row*490+2},{input:await sharp(Buffer.from(wrap(full)),{density:144}).png().toBuffer(),left:col*300+10,top:row*490+32});
  console.log(JSON.stringify({character:'grok',target:id,updated:['back-hair','bottom'],bindingsUnchanged:true}));
 }
 const validation=validateCompatibilityManifest(manifest,contracts);if(!validation.valid)throw Error(validation.errors.join('\n'));
 Object.assign(manifest,{standardLayerHashes,codeHashes,sourceRound:72,authorTurn:'R13',iteration:'R13 GK-R12-02 / HUM-R08-06: rooted hair planes and lifted cloth; compatibility bodies, hands and top remain exact R12.',validation:{...validation,artReview:'R13 author candidate only, unscored; root owns formal freeze and review.'}});
 await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 await sharp({create:{width:1200,height:1470,channels:4,background:'#f0ebf4'}}).composite(panels).png().toFile(path.join(out,'r13-twelve-full.png'));
 return manifest;
}

async function updateR14Material({contracts,catalog,contractBytes,standard,standardLayerHashes,codeHashes}){
 const manifest=JSON.parse(await fs.readFile(path.join(out,'manifest.json'),'utf8')),panels=[];
 if(manifest.nativeHash!==catalog.nativeHash||manifest.contractSha256!==sha(contractBytes))throw Error('R14 surface update requires unchanged native contracts');
 for(const [id,target]of Object.entries(contracts.poses)){
  const pose=manifest.poses[id],pieces={};
  if(!pose||pose.targetGeometryHash!==target.targetGeometryHash)throw Error('Changed target '+id);
  const changed={'back-hair':standard['back-hair'],bottom:grokCurrentSkirt(pose.binding.skirtSupportMode,target.footType)};
  for(const [key,art]of Object.entries(changed))pose.hashes[key]=await save(path.join(out,pose.layers[key]),namespace(art,'grok-compat-'+id+'-'+key));
  for(const key of order)pieces[key]=await read(path.join(out,pose.layers[key]));
  const full=order.map(key=>namespace(pieces[key],'grok-full-'+key)).join('');
  await save(path.join(out,id,'full-compatible.svg'),full);
  pose.provenance=pose.provenance.filter(record=>record.part!=='R14 middle hair and released velvet');
  pose.provenance.push({part:'R14 middle hair and released velvet',finding:'GK-R13-02 hair/cloth portions; HUM-R08-06',reference:'Visually confirmed1014731-482 p3.s2,1026875-482 p6.s0,1018139-421 p2.s4 and frozen native1015358-421; R07 07-material native1028247 hair.',change:'Six existing root/crossing/inner hair falls gain unequal branching valleys, narrowing reflected leaves and directional fine strands. The left skirt panel gains curved released pressure folds and short turns. The R14 independent rear-ankle repair stays in the standard pose and its stocking mask only; all target anatomy, hands, top, shoes, props and bindings retain their R13 hashes.'});
  const i=panels.length/2,row=Math.floor(i/4),col=i%4;
  panels.push({input:caption(id+' / R14 HAIR + CLOTH'),left:col*300+10,top:row*490+2},{input:await sharp(Buffer.from(wrap(full)),{density:144}).png().toBuffer(),left:col*300+10,top:row*490+32});
  console.log(JSON.stringify({character:'grok',target:id,updated:['back-hair','bottom'],bindingsUnchanged:true}));
 }
 const validation=validateCompatibilityManifest(manifest,contracts);if(!validation.valid)throw Error(validation.errors.join('\n'));
 Object.assign(manifest,{standardLayerHashes,codeHashes,sourceRound:73,authorTurn:'R14',iteration:'R14 GK-R13-02 / HUM-R08-06: branching middle falls and curved left velvet release; compatibility bodies, hands and top remain exact R13.',validation:{...validation,artReview:'R14 author candidate only, unscored; root owns formal freeze and review.'}});
 await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 await sharp({create:{width:1200,height:1470,channels:4,background:'#f0ebf4'}}).composite(panels).png().toFile(path.join(out,'r14-twelve-full.png'));
 return manifest;
}

async function updateR15Material({contracts,catalog,contractBytes,standard,standardLayerHashes,codeHashes}){
 const manifest=JSON.parse(await fs.readFile(path.join(out,'manifest.json'),'utf8')),panels=[];
 if(manifest.nativeHash!==catalog.nativeHash||manifest.contractSha256!==sha(contractBytes))throw Error('R15 surface update requires unchanged native contracts');
 for(const [id,target]of Object.entries(contracts.poses)){
  const pose=manifest.poses[id],pieces={};
  if(!pose||pose.targetGeometryHash!==target.targetGeometryHash)throw Error('Changed target '+id);
  const changed={'back-hair':standard['back-hair'],bottom:grokCurrentSkirt(pose.binding.skirtSupportMode,target.footType)};
  for(const [key,art]of Object.entries(changed))pose.hashes[key]=await save(path.join(out,pose.layers[key]),namespace(art,'grok-compat-'+id+'-'+key));
  for(const key of order)pieces[key]=await read(path.join(out,pose.layers[key]));
  const full=order.map(key=>namespace(pieces[key],'grok-full-'+key)).join('');
  await save(path.join(out,id,'full-compatible.svg'),full);
  pose.provenance=pose.provenance.filter(record=>record.part!=='R15 exposed hair and supported velvet');
  pose.provenance.push({part:'R15 exposed hair and supported velvet',finding:'R14-GROK-01 hair/cloth portions; HUM-R08-06',reference:'Visually confirmed1014731-482 p3.s2,1026875-482 p6.s0,1018139-421 p2.s4 and frozen native1015358-421; R07 07-material native1028247 hair.',change:'Two exposed root-to-mid falls gain branching unequal valleys and tapered fine strands. The raised black skirt gains compressed short folds, curved released valleys and soft returned reflections. The R15 near-knee source contour/volume intervention stays in the standard pose and its stocking mask only; all target anatomy, hands, top, shoes, props and bindings retain their R14 hashes.'});
  const i=panels.length/2,row=Math.floor(i/4),col=i%4;
  panels.push({input:caption(id+' / R15 HAIR + CLOTH'),left:col*300+10,top:row*490+2},{input:await sharp(Buffer.from(wrap(full)),{density:144}).png().toBuffer(),left:col*300+10,top:row*490+32});
  console.log(JSON.stringify({character:'grok',target:id,updated:['back-hair','bottom'],bindingsUnchanged:true}));
 }
 const validation=validateCompatibilityManifest(manifest,contracts);if(!validation.valid)throw Error(validation.errors.join('\n'));
 Object.assign(manifest,{standardLayerHashes,codeHashes,sourceRound:74,authorTurn:'R15',iteration:'R15 R14-GROK-01 / HUM-R08-06: visible rooted fine strands and compressed/released raised-skirt folds; compatibility bodies, hands and top remain exact R14.',validation:{...validation,artReview:'R15 author candidate only, unscored; root owns formal freeze and review.'}});
 await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 await sharp({create:{width:1200,height:1470,channels:4,background:'#f0ebf4'}}).composite(panels).png().toFile(path.join(out,'r15-twelve-full.png'));
 return manifest;
}

async function updateR12Local({contracts,catalog,contractBytes,standard,standardLayerHashes,codeHashes}){
 const manifest=JSON.parse(await fs.readFile(path.join(out,'manifest.json'),'utf8')),panels=[];
 if(manifest.nativeHash!==catalog.nativeHash||manifest.contractSha256!==sha(contractBytes))throw Error('R12 surface update requires unchanged native contracts');
 for(const [id,target]of Object.entries(contracts.poses)){
  const pose=manifest.poses[id],pieces={};
  if(!pose||pose.targetGeometryHash!==target.targetGeometryHash)throw Error('Changed target '+id);
  const changed={'back-hair':standard['back-hair'],bottom:grokCurrentSkirt(pose.binding.skirtSupportMode,target.footType)};
  if(id==='native-body-5'){
   const left=await read(path.join(contractRoot,target.anchors.upper.screenLeft.nativeParcelSrc)),right=await read(path.join(contractRoot,target.anchors.upper.screenRight.nativeParcelSrc));
   const contact=pose.provenance.find(r=>r.part==='source-faithful target hand / complete rod contact').contact;
   changed.hands=grokLowForearmGripR12(left,contact)+right;
   changed.top=body5CuffR12(await read(path.join(out,pose.layers.top)),target.anchors.upper.screenLeft);
   pose.hashes['anatomy.hands']=await save(path.join(out,pose.anatomy.hands),namespace(changed.hands,'grok-compat-'+id+'-anatomy-source-faithful-hands'));
   for(const record of pose.provenance.filter(r=>['screenLeft','hands'].includes(r.part))){record.kind='R12 native proximal parcel with authored continuous low forearm/palm';record.nativeBorrowing='R12 native-body-5 only: proximal source parcel retained through y105.7; distal forearm/palm and curled fingers authored from beneath the cuff, replacing the former y112 graft. Same wrist anchor, shoulder/elbow, contact57.5,122 and rod angle-24; right parcel remains unchanged.';}
  }
  for(const [key,art]of Object.entries(changed))pose.hashes[key]=await save(path.join(out,pose.layers[key]),key==='top'?art:namespace(art,'grok-compat-'+id+'-'+key));
  for(const key of order)pieces[key]=await read(path.join(out,pose.layers[key]));
  const full=order.map(key=>namespace(pieces[key],'grok-full-'+key)).join('');
  await save(path.join(out,id,'full-compatible.svg'),full);
  pose.provenance=pose.provenance.filter(record=>record.part!=='R12 native-body5 wrist socket and rooted material');
  pose.provenance.push({part:'R12 native-body5 wrist socket and rooted material',finding:'GK-R11-01; GK-R11-02 hair/cloth portions; HUM-R08-06',reference:'Visually confirmed1014731-482 p3.s2,1026875-482 p6.s0,1018139-421 p2.s4 and frozen native1015358-421; R07 07-material native1028247 hair.',change:'GK-R11-01: native-body-5 only replaces the low distal forearm/palm from under the unchanged measured cuff interface; no y112 horizontal graft, broader gradual metacarpal volume and asymmetric curled fingers at the same rod contact. Its top cuff now has a forearm-axis cavity, curved gold facing and lace. Matching anatomy.hands updated. Other targets keep their hand/top hashes. HUM-R08-06: two long root falls gain unequal valleys/fibres; left outer skirt fan uses authored forked pressure/return planes. R10 pull folds, R11 soft inner hem, crown, other joints, chains and all native target bindings retained.'});
  const i=panels.length/2,row=Math.floor(i/4),col=i%4;
  panels.push({input:caption(id+' / R12 HAIR + CLOTH'),left:col*300+10,top:row*490+2},{input:await sharp(Buffer.from(wrap(full)),{density:144}).png().toBuffer(),left:col*300+10,top:row*490+32});
  console.log(JSON.stringify({character:'grok',target:id,updated:Object.keys(changed),bindingsUnchanged:true}));
 }
 const validation=validateCompatibilityManifest(manifest,contracts);if(!validation.valid)throw Error(validation.errors.join('\n'));
 Object.assign(manifest,{standardLayerHashes,codeHashes,sourceRound:71,authorTurn:'R12',iteration:'R12 GK-R11-01; GK-R11-02 / HUM-R08-06: native-body5 axis-aligned wrist/palm and sleeve cavity; rooted hair valleys and forked left-skirt cloth; protected geometry and attachment layers retained.',validation:{...validation,artReview:'R12 author candidate only, unscored; root owns formal freeze and review.'}});
 await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 await sharp({create:{width:1200,height:1470,channels:4,background:'#f0ebf4'}}).composite(panels).png().toFile(path.join(out,'r12-twelve-full.png'));
 return manifest;
}

async function updateR09Local({contracts,catalog,contractBytes,standard,standardLayerHashes,codeHashes}){
 const manifest=JSON.parse(await fs.readFile(path.join(out,'manifest.json'),'utf8')),panels=[];
 if(manifest.nativeHash!==catalog.nativeHash||manifest.contractSha256!==sha(contractBytes))throw Error('R09 local update requires unchanged native contracts');
 for(const [id,target]of Object.entries(contracts.poses)){
  const pose=manifest.poses[id],pieces={};
  if(!pose||pose.targetGeometryHash!==target.targetGeometryHash)throw Error('Changed target '+id);
  const changed={'back-hair':standard['back-hair'],bottom:grokCurrentSkirt(pose.binding.skirtSupportMode,target.footType)};
  if(target.families['left-arm']==='pose-0'){
   const left=await read(path.join(contractRoot,target.anchors.upper.screenLeft.nativeParcelSrc));
   const right=await read(path.join(contractRoot,target.anchors.upper.screenRight.nativeParcelSrc));
   const contact=pose.provenance.find(r=>r.part==='source-faithful target hand / complete rod contact').contact;
   changed.hands=lowCarryingHand(target,left,contact)+right;
   pose.hashes['anatomy.hands']=await save(path.join(out,pose.anatomy.hands),namespace(changed.hands,'grok-compat-'+id+'-anatomy-source-faithful-hands'));
  }
  for(const [key,art]of Object.entries(changed))pose.hashes[key]=await save(path.join(out,pose.layers[key]),namespace(art,'grok-compat-'+id+'-'+key));
  for(const key of order)pieces[key]=await read(path.join(out,pose.layers[key]));
  const full=order.map(key=>namespace(pieces[key],'grok-full-'+key)).join('');
  await save(path.join(out,id,'full-compatible.svg'),full);
  pose.provenance=pose.provenance.filter(r=>r.part!=='R09 grip and fine material repair');
  pose.provenance.push({part:'R09 grip and fine material repair',finding:'GK-R08-01; hem portion of GK-R08-02; HUM-R08-06',nativeReferences:['1000017-448 native low wrist/palm','1023350-421 native outward palm','1014731-482 curl leaf','1026875-482 long turn','1018139-421 layered return','1015358-421 black compression/fall'],change:'Low selected AI hand retains proximal parcel, measured wrist, contact centre and shaft angle; authored palm wedge, short wrist/thenar planes and less circular distal contour replace the thin-root transition. Matching anatomy.hands updated. Other hand families and all prop-only native-hand mattes untouched. Upper pony lights split into unequal fine branches; skirt inner return surfaces and uneven hem fans updated. Body targets, collar/top, cuffs, right palm, axe placement, feet, waist/pinch roots and other part bindings retained.'});
  const i=panels.length/2,row=Math.floor(i/4),col=i%4;
  panels.push({input:caption(id+' / R09 LOCAL REPAIR'),left:col*300+10,top:row*490+2},{input:await sharp(Buffer.from(wrap(full)),{density:144}).png().toBuffer(),left:col*300+10,top:row*490+32});
  console.log(JSON.stringify({character:'grok',target:id,updated:Object.keys(changed),bindingsUnchanged:true}));
 }
 const validation=validateCompatibilityManifest(manifest,contracts);if(!validation.valid)throw Error(validation.errors.join('\n'));
 Object.assign(manifest,{standardLayerHashes,codeHashes,sourceRound:68,authorTurn:'R09',iteration:'GK-R08-01 wrist/palm wedge with unchanged rod contact; HUM-R08-06 upper hair strands and cloth return/uneven hem. Role-local candidate, unscored.',validation:{...validation,artReview:'R09 author candidate only; root owns formal freeze and independent review.'}});
 await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 await sharp({create:{width:1200,height:1470,channels:4,background:'#f0ebf4'}}).composite(panels).png().toFile(path.join(out,'r09-twelve-full.png'));
 return manifest;
}

export async function buildGrokCompatibility(){
 await grokTextileVocabulary();
 const contractBytes=await fs.readFile(path.join(contractRoot,'contracts.json')),contracts=JSON.parse(contractBytes);
 const catalog=JSON.parse(await fs.readFile(path.join(publicRoot,'catalog.json'),'utf8'));
 if(contracts.nativeHash!==catalog.nativeHash||!contracts.roiRepairVersion)throw new Error('Current repaired native contract/catalog required');
 const slots=Object.fromEntries(catalog.slots.map(s=>[s.id,s])),standard={},standardLayerHashes={};
 for(const key of order){const file=path.join(root,'ai-workspace/workspace/grok/parts',key+'.svg');standard[key]=await read(file);standardLayerHashes[key]=sha(await fs.readFile(file));}
 const codeHashes={};for(const file of (await fs.readdir(path.dirname(fileURLToPath(import.meta.url)))).filter(x=>/^grok.*\.mjs$/.test(x)).sort())codeHashes[file]=sha(await fs.readFile(new URL(file,import.meta.url)));
 if(process.argv.includes('--r15-material'))return updateR15Material({contracts,catalog,contractBytes,standard,standardLayerHashes,codeHashes});
 if(process.argv.includes('--r14-material'))return updateR14Material({contracts,catalog,contractBytes,standard,standardLayerHashes,codeHashes});
 if(process.argv.includes('--r13-material'))return updateR13Material({contracts,catalog,contractBytes,standard,standardLayerHashes,codeHashes});
 if(process.argv.includes('--r12-local'))return updateR12Local({contracts,catalog,contractBytes,standard,standardLayerHashes,codeHashes});
 if(process.argv.includes('--r11-material'))return updateR11Material({contracts,catalog,contractBytes,standard,standardLayerHashes,codeHashes});
 if(process.argv.includes('--r10-material'))return updateR10Material({contracts,catalog,contractBytes,standard,standardLayerHashes,codeHashes});
 if(process.argv.includes('--r09-local'))return updateR09Local({contracts,catalog,contractBytes,standard,standardLayerHashes,codeHashes});
 if(process.argv.includes('--hair-cloth-only'))return updateR08HairAndCloth({contracts,catalog,contractBytes,standard,standardLayerHashes,codeHashes});
 if(process.argv.includes('--top-only'))return updateStandingCollar({contracts,catalog,contractBytes,slots,standardLayerHashes,codeHashes});
 if(process.argv.includes('--front-hair-only'))return updateFrontHair({contracts,catalog,contractBytes,standard,standardLayerHashes,codeHashes});
 if(process.argv.includes('--prop-only'))return updateProp({contracts,catalog,contractBytes,slots,standard,standardLayerHashes,codeHashes});
 const skirtOnly=process.argv.includes('--skirt-only');
 if(skirtOnly||process.argv.includes('--cloth-only'))return updateClothes({contracts,catalog,contractBytes,slots,standardLayerHashes,codeHashes,skirtOnly});
 const manifest={contractVersion:'fashion-pose-compatibility-v1',character:'grok',nativeHash:catalog.nativeHash,nativeRoiRepairVersion:contracts.roiRepairVersion,contractSha256:sha(contractBytes),standardLayerHashes,codeHashes,standard:'../character.svg',iteration:'R07 author draft after signed R06: restore tall wine-lined collar leaves, dark returned lips and scalloped neck band at the unchanged lower sewing edge. Prior carrying grip, axe placement, footType 1 clearance and waist fold retained. Unscored.',sourceRound:66,authorTurn:'R07',purpose:'Only selected AI slots in native/multi-AI contexts use these pose variants. Full AI continues to use the separate illustration-pose character and its real complete mannequin.',poses:{}};
 const panels=[];
 for(const [id,target] of Object.entries(contracts.poses)){
  const dir=path.join(out,id),anatomy={},art={},provenance=[],hashes={};
  for(const key of ANATOMY_KEYS){
   const entry=target.parts[key];if(!entry)throw new Error('Missing target part '+id+'/'+key);
   const raw=await native(entry.src),rel=`${id}/anatomy/${key}.svg`;
   hashes['anatomy.'+key]=await save(path.join(out,rel),namespace(raw,'grok-compat-'+id+'-anatomy-'+key));
   anatomy[key]=rel;art[key]=raw;
   provenance.push({part:key,kind:'source-faithful native skin pose interface',sourceCandidateId:entry.candidateId,sourceGeometryHash:entry.geometryHash,sourceHashes:entry.sourceHashes,sourceRefs:entry.sourceRefs,sourceGeometryIds:entry.sourceGeometryIds,nativeBorrowing:'Actual target local contours, paint, mask and stage placement retained explicitly. This is a mixed-pose interface, not a newly recovered nude, own native garment, or substitute for the standard Grok pose.'});
  }
  const parcels={},parcelHashes={};
  for(const side of ['screenLeft','screenRight']){
   const a=target.anchors.upper[side],file=path.join(contractRoot,a.nativeParcelSrc),raw=await read(file);
   parcels[side]=namespace(raw,'grok-compat-'+id+'-'+side+'-full-parcel');parcelHashes[side]=sha(await fs.readFile(file));
   provenance.push({part:side,kind:'complete repaired bare hand and forearm stub',source:a.nativeParcelSrc,sourceSvgSha256:parcelHashes[side],handAttachment:a.handAttachment,anatomicalWrist:a.anatomicalWrist,nativeBorrowing:'Complete original palm, visible fingers and proximal forearm stub remain at their actual target coordinates. No standard closed-grip fingers are imported into mixed poses. No unselected native layer is moved or erased.'});
  }
  const contact=await nativePalmContact(target,parcels.screenLeft);
  const lowGrip=target.families['left-arm']==='pose-0';
  const nativeHands=parcels.screenLeft+parcels.screenRight;
  const hands=(lowGrip?lowCarryingHand(target,parcels.screenLeft,contact):parcels.screenLeft)+parcels.screenRight,body=await native(target.nativeBodySrc);
  art.hands=hands;
  hashes['anatomy.hands']=await save(path.join(out,anatomy.hands),namespace(hands,'grok-compat-'+id+'-anatomy-source-faithful-hands'));
  const oldHandRecord=provenance.find(record=>record.part==='hands');
  if(oldHandRecord&&lowGrip)oldHandRecord.kind='native proximal parcels with authored low distal carrying grip';
  if(oldHandRecord)oldHandRecord.nativeBorrowing=lowGrip?'R06: original proximal low-left parcel and wrist retained; distal palm and four curled fingers with opposed thumb are authored at the unchanged rod axis. Right palm and stub unchanged. The same hand participates in this compatibility anatomy and costume.':'Both complete native palms, all visible original fingers and full proximal stubs remain at original coordinates.';
  if(lowGrip){
   const record=provenance.find(record=>record.part==='screenLeft');
   record.kind='native forearm stub with authored carrying grip';
   record.nativeBorrowing='Original proximal parcel retained to the measured y112 cross-section (x52.125–58.875 at 8x alpha). Authored continuous distal palm and curled fingers replace the former open hanging fingers; no original distal fingers are retained underneath. Manual wrist anchor, shoulder, elbow and rod placement unchanged.';
  }
  // The native foreground-fingers slot is a whole right palm parcel. Preserve
  // that semantic and all fingers; do not relabel a few fingertip strips.
  const fingers=namespace(parcels.screenRight,'grok-foreground-source-faithful-right-whole-parcel');
  let top=grokCompatibilityBodice()+grokCompatibleSleeves(target.anchors.upper,{screenLeft:art['left-arm'],screenRight:art['right-arm']});
  if(id==='native-body-5')top=body5CuffR12(top,target.anchors.upper.screenLeft);
  const shoes=grokStockings([art['rear-leg'],art['front-leg']],target.anchors.lower)+grokBoundBoots(target.binding.shoeOffsets);
  const skirtMode=target.families['right-arm']==='pose-1'?'held':'waist-pinned';
  const prop=axeAtPalm(target,standard.prop,nativeHands,contact,art['left-arm']);
  const completeProp=`${id}/prop-unoccluded.svg`,completePropHash=await save(path.join(out,completeProp),namespace(prop.complete,'grok-complete-prop-'+id));
  const pieces={...standard,body,hands,top,bottom:grokCurrentSkirt(skirtMode,target.footType),shoes,prop:prop.art,fingers};
  provenance.push({part:'source-faithful target hand / complete rod contact',source:'Actual native palm registration; role-authored low carrying grip',nativeBorrowing:'Complete unscaled axe and its axis unchanged. Prop-only keeps the original native forearm/palm occlusion and a short shaded web crossing. Selecting AI hands replaces only the low distal palm with curled fingers at that same axis. No unselected native hand is moved or painted over.',contact,angle:prop.angle,completeProp,completePropHash,sourceHandAttachment:target.anchors.upper.screenLeft.handAttachment});
  const layers={};
  for(const key of order){const rel=`${id}/parts/${key}.svg`;hashes[key]=await save(path.join(out,rel),namespace(pieces[key],'grok-compat-'+id+'-'+key));layers[key]=rel;}
  provenance.push({part:'top/bottom',kind:'own Grok black/wine layered gown',nativeBorrowing:'Only native arm boundaries/paint are retained as a sewing pattern and repainted to black velvet; small 1017384 cloth-pressure fragments are explicitly reused and repainted inside own Grok silhouettes. Grok off-shoulder ruffles, standing collar, gold corset/orb seals, cuffs, black/red asymmetric tiered skirt and chains remain own design. No native clothing candidate is substituted.'},{part:'shoes',kind:'own Grok black-gold boots and stockings',nativeBorrowing:'Stockings retain the complete target leg contour as a fabric pattern. Original skin plane paint is flattened and antialias-only plane seams are closed by0.18 stage px on the nylon base only; bare native source files, boots and emblems are not filtered. Own few soft calf/knee reflections and short ankle returns follow actual target lower anchors, without parallel skin glint outlines. New ankle boots are drawn at original415/418 registration, with official per-side stage-origin transforms already applied; Native1005959 leather/sole/heel mothers replace old authored shoe-foot fields under the same Grok ankle shafts and orb straps; flower sprites are excluded.'},{part:'prop/fingers',kind:'own Grok double-crescent axe at target palm',nativeBorrowing:'Prop-only occlusion uses the original native hand; the shorter web crossing has a narrow contact shade. The AI hands layer carries the low curled grip. The independent foreground fingers slot remains the original screen-right palm parcel.'});
  provenance.push(grokGarmentMotherProvenance());
  provenance.push({part:'bottom support',mode:skirtMode,rightArmFamily:target.families['right-arm'],nativeBorrowing:'Own standard hand-held Grok skirt remains for low outward right-palm family1. Face-side right-hand families0/3 use a new waist-pinned gather/black bow and shortened support chains; the native hand is not moved, and the skirt corner does not pretend to be held. High opening/wine return are preserved.'},{part:'local fabric paint',materials:grokMaterialProvenance(['cloth-black-pressure-return','cloth-black-fold-pair','cloth-white-pressure-fork','cloth-gown-long-gradient'])});
  manifest.poses[id]={targetGeometryHash:target.targetGeometryHash,targetSvgSha256:target.targetSvgSha256,layers,anatomy,binding:{...target.binding,officialShoeOffsetsAlreadyApplied:true,shoeGeometryMode:'already-positioned-stage-space-variant',applyShoeOffsetsAgain:false,partFamilyMap:target.families,skirtSupportMode:skirtMode,armFamilies:{screenLeft:target.families['left-arm'],screenRight:target.families['right-arm']},handAttachments:{screenLeft:target.anchors.upper.screenLeft.handAttachment,screenRight:target.anchors.upper.screenRight.handAttachment}},hashes,provenance};
  const head=namespace(await native(slots.face.native[0].src),'grok-interface-face')+namespace(await native(slots.features.native[0].src),'grok-interface-features')+namespace(await native(slots['front-hair'].native[0].src),'grok-interface-native-hair');
  const neutral=namespace(body,'grok-neutral-body')+head+hands;
  const interfaceSvg=namespace(body,'grok-interface-body')+namespace(shoes,'grok-interface-shoes')+namespace(top,'grok-interface-top')+head+hands+namespace(pieces.prop,'grok-interface-axe')+namespace(fingers,'grok-interface-fingers');
  const full=order.map(key=>namespace(pieces[key],'grok-full-'+key)).join('');
  await save(path.join(dir,'native-reference.svg'),neutral);await save(path.join(dir,'top-axe-interface.svg'),interfaceSvg);await save(path.join(dir,'full-compatible.svg'),full);
  const i=panels.length/4,row=Math.floor(i/4),col=i%4;
  panels.push({input:caption(id+' / NATIVE'),left:col*600+10,top:row*520+2},{input:await sharp(Buffer.from(wrap(neutral)),{density:144}).png().toBuffer(),left:col*600+10,top:row*520+40},{input:caption('GROK / EXACT INTERFACES'),left:col*600+300,top:row*520+2},{input:await sharp(Buffer.from(wrap(interfaceSvg)),{density:144}).png().toBuffer(),left:col*600+300,top:row*520+40});
  console.log(JSON.stringify({character:'grok',target:id,armFamily:target.families['left-arm'],footType:target.footType,rendered:true}));
 }
 const structural=validateCompatibilityManifest(manifest,contracts);if(!structural.valid)throw new Error(structural.errors.join('\n'));
 manifest.validation={...structural,artReview:'Unscored author draft; structural validity and successful render do not establish FM98/FR95/FB95 acceptance.'};
 await fs.mkdir(out,{recursive:true});await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 await sharp({create:{width:2400,height:1560,channels:4,background:'#f0ebf4'}}).composite(panels).png().toFile(path.join(out,'twelve-interfaces.png'));
 return manifest;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))await buildGrokCompatibility();

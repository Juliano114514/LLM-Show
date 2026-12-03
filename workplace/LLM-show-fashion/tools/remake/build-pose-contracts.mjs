import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {namespace,strip,wrap} from '../fashion-character.mjs';
import {UPPER_FAMILIES,HAND_REGIONS,HAND_CLIPS,createPoseContracts} from './pose-contracts.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),repo=path.dirname(root),publicRoot=path.join(root,'ai-workspace/runtime'),out=path.join(root,'ai-workspace/workspace/pose-contracts');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const catalog=JSON.parse(await fs.readFile(path.join(publicRoot,'catalog.json'),'utf8'));
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const sources=new Map();
async function asset(src){if(!sources.has(src))sources.set(src,await fs.readFile(path.join(publicRoot,'.'+src),'utf8'));return sources.get(src);}
const rect=(x,y,w,h)=>`M${x} ${y}H${x+w}V${y+h}H${x}Z`;
const clipped=(inner,d,id)=>`<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${id})">${inner}</g>`;
const masked=(inner,d,id)=>`<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><path fill="white" d="M0 0H140V226H0Z"/><path fill="black" d="${d}"/></mask></defs><g mask="url(#${id})">${inner}</g>`;
async function save(rel,inner){const file=path.join(out,rel);await fs.mkdir(path.dirname(file),{recursive:true});const svg=wrap(inner);await fs.writeFile(file,svg);await sharp(Buffer.from(svg),{density:288}).png().toFile(file.replace('.svg','-4x.png'));return {svgSha256:sha(Buffer.from(svg)),path:rel};}
async function pixels(inner,scale=8){return sharp(Buffer.from(wrap(inner)),{density:72*scale}).ensureAlpha().raw().toBuffer({resolveWithObject:true});}
function contactMeasurement(arm,hand){
  const {width,height}=arm.info,points=[],active=new Set();
  for(let y=1;y<height-1;y++)for(let x=1;x<width-1;x++){
    const at=y*width+x;if(hand.data[at*4+3]<128)continue;
    let contact=false;
    for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1],[-2,0],[2,0],[0,-2],[0,2]]){
      const ax=x+dx,ay=y+dy;if(ax>=0&&ay>=0&&ax<width&&ay<height&&arm.data[(ay*width+ax)*4+3]>=128){contact=true;break;}
    }
    if(contact){points.push(at);active.add(at);}
  }
  const groups=[];
  while(active.size){const first=active.values().next().value,queue=[first],group=[];active.delete(first);for(let i=0;i<queue.length;i++){const at=queue[i];group.push(at);const x=at%width,y=Math.floor(at/width);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy,n=ny*width+nx;if(nx>=0&&ny>=0&&nx<width&&ny<height&&active.delete(n))queue.push(n);}}groups.push(group);}
  groups.sort((a,b)=>b.length-a.length);if(!groups.length)return {point:null,status:'no-measured-contact',method:'No opaque arm/hand adjacency within 0.25 native pixel; inspect source crop and occlusion.'};
  const group=groups[0],xs=group.map(n=>(n%width+.5)/8),ys=group.map(n=>(Math.floor(n/width)+.5)/8);
  const boundaryRuns=[];
  for(const [axis,values,other] of [['x',xs,ys],['y',ys,xs]])for(const edge of [Math.min(...values),Math.max(...values)]){
    const selected=values.map((v,i)=>Math.abs(v-edge)<.01?other[i]:null).filter(v=>v!==null);
    if(selected.length>=6&&Math.max(...selected)-Math.min(...selected)>=.5)boundaryRuns.push({axis,sampleCoordinate:edge,range:[Math.min(...selected),Math.max(...selected)],sampleCount:selected.length});
  }
  return {point:[xs.reduce((a,b)=>a+b,0)/xs.length,ys.reduce((a,b)=>a+b,0)/ys.length].map(n=>+n.toFixed(4)),contactBounds:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)],boundaryRuns,sampleCount:group.length,otherContactClusters:groups.slice(1).map(g=>g.length),uncertaintyPx:.25,method:'Largest connected cluster of hand alpha>=128 samples adjacent to arm alpha>=128 within 2 pixels of an 8x render; a semantic cut-interface measurement, not an anatomical joint. Boundary-run coordinates are pixel centers just inside the clip, not exact SVG vertices.'};
}
function proximalHalfPlane(attachment,wrist){
  const dx=wrist[0]-attachment[0],dy=wrist[1]-attachment[1],len=Math.hypot(dx,dy)||1,u=[dx/len,dy/len],v=[-u[1],u[0]],k=300;
  const points=[[wrist[0]+v[0]*k,wrist[1]+v[1]*k],[wrist[0]-v[0]*k,wrist[1]-v[1]*k],[wrist[0]-v[0]*k-u[0]*k,wrist[1]-v[1]*k-u[1]*k],[wrist[0]+v[0]*k-u[0]*k,wrist[1]+v[1]*k-u[1]*k]];
  return 'M'+points.map(p=>p.map(n=>+n.toFixed(5)).join(' ')).join('L')+'Z';
}
const attachmentMeasurements={},parcels={},handPanels=[];
await fs.mkdir(out,{recursive:true});
for(const [family,annotation] of Object.entries(UPPER_FAMILIES)){
  const hands=catalog.slots.find(slot=>slot.id==='body.hands').native.find(item=>item.familyId===family||item.familyIds?.includes(family));
  const paired=strip(await asset(hands.src));attachmentMeasurements[family]={};parcels[family]={};
  for(const [side,key] of [['screenLeft','left-arm'],['screenRight','right-arm']]){
    const sideName=side==='screenLeft'?'screen-left':'screen-right',arm=catalog.slots.find(slot=>slot.id==='body.'+key).native.find(item=>item.familyId===family||item.familyIds?.includes(family));
    const handInner=clipped(namespace(paired,`${family}-${sideName}`),HAND_CLIPS[family][side],`${family}-${sideName}-parcel`);
    const armInner=strip(await asset(arm.src)),measurement=contactMeasurement(await pixels(armInner),await pixels(handInner));
    attachmentMeasurements[family][side]=measurement;
    const fallback=annotation[side].handAttachment.point,attachment=measurement.point||fallback;
    const parcel=await save(`native/${family}/${sideName}-hand.svg`,handInner);
    const stubInner=clipped(handInner,proximalHalfPlane(attachment,annotation[side].anatomicalWrist.point),`${family}-${sideName}-stub`);
    const stub=await save(`native/${family}/${sideName}-forearm-stub.svg`,stubInner);
    parcels[family][side]={...parcel,stub,sourceCandidateId:hands.id,sourceCandidateSvg:hands.src,sourceGeometryHash:hands.geometryHash,sourceHashes:hands.sourceHashes,sourceIds:hands.sources,semanticClip:HAND_CLIPS[family][side],attachmentMeasurement:measurement,anatomicalWrist:annotation[side].anatomicalWrist,palmDirectionPoint:annotation[side].palmDirectionPoint,stubBoundaryMethod:'Proximal half-plane through manually annotated wrist, perpendicular to attachment-to-wrist direction. It is an adaptation aid, not a newly measured bone boundary.',coverageWarning:annotation[side].palmVisibility||null};
    const [x,y,w,h]=HAND_REGIONS[family][side],bounds=[Math.max(0,x-6),Math.max(0,y-6),Math.min(140,x+w+6),Math.min(226,y+h+6)];
    const markers=`<path d="${HAND_CLIPS[family][side]}" fill="none" stroke="#b54483" stroke-width=".18"/><circle cx="${attachment[0]}" cy="${attachment[1]}" r=".8" fill="#b54483"/><circle cx="${annotation[side].anatomicalWrist.point[0]}" cy="${annotation[side].anatomicalWrist.point[1]}" r=".8" fill="#148b99"/><path d="M${annotation[side].anatomicalWrist.point.join(' ')}L${annotation[side].palmDirectionPoint.point.join(' ')}" stroke="#148b99" stroke-width=".25"/>`;
    const png=await sharp(Buffer.from(wrap(armInner+handInner+markers)),{density:432}).extract({left:Math.floor(bounds[0]*6),top:Math.floor(bounds[1]*6),width:Math.ceil((bounds[2]-bounds[0])*6),height:Math.ceil((bounds[3]-bounds[1])*6)}).png().toBuffer();
    const row=Number(family.slice(-1)),col=side==='screenLeft'?0:1,label=Buffer.from(`<svg width="360" height="30"><text x="180" y="20" text-anchor="middle" font-family="Arial" font-size="13">${family} / ${sideName}</text></svg>`);
    handPanels.push({input:label,left:col*380,top:row*360},{input:png,left:col*380+10,top:row*360+34});
  }
}
const contracts=createPoseContracts(catalog,{attachmentMeasurements});
contracts.nativeHandParcels=parcels;
contracts.roiRepairVersion='native-hand-roi-repair-v1';
contracts.roiRepairEvidence=['raw-hand-coverage-audit.png','pose-1-right-hand-original-grid.png','pose-3-right-hand-original-grid.png','roi-corrections.json','raw-vs-mask-recomposition.png','recomposition-diagnostics.json'];
await fs.writeFile(path.join(out,'contracts.json'),JSON.stringify(contracts,null,2)+'\n');
await fs.writeFile(path.join(out,'hand-interface-measurements.json'),JSON.stringify(attachmentMeasurements,null,2)+'\n');
await sharp({create:{width:760,height:1800,channels:4,background:'#f9f6fb'}}).composite(handPanels).png().toFile(path.join(out,'hand-parcels-and-anchors.png'));

// Native target bodies plus their paired native hands, with human landmarks.
const bodyPanels=[];
for(const [i,pose] of Object.values(contracts.poses).entries()){
  const body=namespace(strip(await asset(pose.nativeBodySrc)),'target-body')+namespace(strip(await asset(pose.parts.hands.src)),'target-hands'),draw=[];
  for(const side of ['screenLeft','screenRight']){
    const a=pose.anchors.upper[side],joints=['shoulder','elbow','anatomicalWrist','palmDirectionPoint'].map(key=>a[key].point);
    draw.push(`<path d="M${joints.map(p=>p.join(' ')).join('L')}" fill="none" stroke="#247f9c" stroke-width=".25"/>`);
    for(const [key,p] of Object.entries(a))if(p?.point&&Array.isArray(p.point))draw.push(`<circle cx="${p.point[0]}" cy="${p.point[1]}" r=".65" fill="${key==='handAttachment'?'#b54483':'#247f9c'}"/>`);
    const leg=pose.anchors.lower[side],legPoints=['hip','knee','ankle','toe'].map(key=>leg[key].point);
    draw.push(`<path d="M${legPoints.map(p=>p.join(' ')).join('L')}" fill="none" stroke="#437957" stroke-width=".24" stroke-dasharray="1 1"/>`);
    for(const p of legPoints)draw.push(`<circle cx="${p[0]}" cy="${p[1]}" r=".65" fill="#437957"/>`);
  }
  const svg=wrap(body+draw.join('')),file=`targets/${pose.id}-anchors.svg`;
  await fs.mkdir(path.join(out,'targets'),{recursive:true});await fs.writeFile(path.join(out,file),svg);
  const png=await sharp(Buffer.from(svg),{density:144}).png().toBuffer();await fs.writeFile(path.join(out,file.replace('.svg','-2x.png')),png);
  const left=(i%4)*300+10,top=Math.floor(i/4)*500,label=Buffer.from(`<svg width="280" height="28"><text x="140" y="18" text-anchor="middle" font-size="12">${pose.id} / foot-${pose.footType}</text></svg>`);
  bodyPanels.push({input:label,left,top},{input:png,left,top:top+30});
}
await sharp({create:{width:1200,height:1500,channels:4,background:'#f9f6fb'}}).composite(bodyPanels).png().toFile(path.join(out,'twelve-target-pose-anchors.png'));

// Diagnostic recomposition against the original placed paths. This is an image
// diagnostic of semantic masks, not a test or a perceptual/art approval score.
const rawSources=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/workspace/mix-catalog/placed-paths.json'),'utf8'));
const roi=JSON.parse(await fs.readFile(path.join(root,'tools/remake/data/native-roi.json'),'utf8'));
const inverse=matrix=>{const [a,b,c,d,x,y]=matrix,det=a*d-b*c;return [d/det,-b/det,-c/det,a/det,(c*y-d*x)/det,(b*x-a*y)/det];};
function placed(entry){let inner=`<g transform="matrix(${entry.matrix.join(' ')})">${entry.markup}</g>`;for(const clip of [...(entry.clipWrappers||[])].reverse())inner=`<g transform="matrix(${clip.matrix.join(' ')})" clip-path="${clip.clipPath}"><g transform="matrix(${inverse(clip.matrix).join(' ')})">${inner}</g></g>`;return inner;}
function warmSkin(color){const hex=/^#([\da-f]{6})$/i.exec(color||'');if(!hex)return false;const n=parseInt(hex[1],16),r=n>>16,g=(n>>8)&255,b=n&255;return r>=225&&g>=135&&b>=100&&r-g>=6&&r-g<=78&&g-b>=5&&g-b<=65;}
function isSkin(entry,source){const fill=entry.attrs.fill||'',stroke=entry.attrs.stroke||'';if(warmSkin(fill))return true;const id=/^url\(#([^)]*)\)$/.exec(fill)?.[1],colors=id?source.gradients[id]||[]:[];return !!((colors.length&&colors.filter(warmSkin).length/colors.length>=.5)||((fill==='none'||!fill)&&(/^#(?:fd9e66|ff966b|fc8963|fc9774)$/i.test(stroke)||warmSkin(stroke))));}
const diagnosticPanels=[],diagnostics=[];
for(let i=0;i<5;i++){
  const family='pose-'+i,sourceId=['1000017-448','1023350-421','1023351-421','1023352-421','1031454-442'][i],source=rawSources[sourceId];
  const rawInner=`<defs>${source.defs}</defs>`+source.paths.filter(entry=>i===0||isSkin(entry,source)).map(placed).join('');
  const reference=clipped(rawInner,roi.armRegionDs[i].join('')+roi.handRegionDs[i].join(''),'diagnostic-raw-union');
  const selected=[];
  for(const key of ['left-arm','right-arm','hands']){const item=catalog.slots.find(s=>s.id==='body.'+key).native.find(c=>c.familyId===family||c.familyIds?.includes(family));selected.push(namespace(strip(await asset(item.src)),'diagnostic-'+key));}
  const assembled=selected.join('');
  for(const [name,inner] of [['raw-union',reference],['assembled',assembled]])await fs.writeFile(path.join(out,`native/${family}/${name}.svg`),wrap(inner));
  const render=inner=>sharp(Buffer.from(wrap(inner)),{density:288}).flatten({background:'#fff'}).removeAlpha().extract({left:0,top:160,width:560,height:420}).raw().toBuffer();
  const [ref,got]=await Promise.all([render(reference),render(assembled)]),diff=Buffer.alloc(ref.length,255);let changed=0,maxDelta=0,totalDelta=0;
  for(let p=0;p<ref.length;p+=3){const d=Math.max(Math.abs(ref[p]-got[p]),Math.abs(ref[p+1]-got[p+1]),Math.abs(ref[p+2]-got[p+2]));if(d>2)changed++;maxDelta=Math.max(maxDelta,d);totalDelta+=d;diff[p]=255;diff[p+1]=255-d;diff[p+2]=255;}
  const metrics={family,sourceId,sourcePathCount:source.paths.filter(entry=>i===0||isSkin(entry,source)).length,changedPixelsOver2:changed,changedNativeAreaEquivalentPx:changed/16,maxChannelDelta:maxDelta,meanMaxChannelDelta:totalDelta/(ref.length/3),method:'4x render, white-composited RGB; raw clipped to union of declared arm/hand semantic regions versus actual catalog left-arm+right-arm+hands. Diff magenta intensity is maximum channel delta. Not an art score.'};
  diagnostics.push(metrics);
  for(const [col,bytes,label] of [[0,ref,'raw source / ROI union'],[1,got,'catalog arms + hands'],[2,diff,'pixel delta / magenta']]){
    const png=await sharp(bytes,{raw:{width:560,height:420,channels:3}}).png().toBuffer(),top=i*470;
    await fs.writeFile(path.join(out,`native/${family}/${col===0?'raw-reference':col===1?'mask-reassembled':'recomposition-diff'}-4x.png`),png);
    const title=Buffer.from(`<svg width="560" height="35"><text x="280" y="22" text-anchor="middle" font-family="Arial" font-size="15">${family} / ${label}</text></svg>`);
    diagnosticPanels.push({input:title,left:col*580,top},{input:png,left:col*580,top:top+38});
  }
}
await fs.writeFile(path.join(out,'recomposition-diagnostics.json'),JSON.stringify({nativeHash:catalog.nativeHash,diagnostics,limitations:['Source extraction skin classification is the same declared rule as the catalog; this checks semantic mask coverage, not correctness of every skin classification.','Raster antialiasing at adjacent masks may produce small pixel differences. Inspect reference/assembly/delta before assigning meaning.','Source pose2 screen-left palm is occluded and is not recovered by recomposition.']},null,2)+'\n');
await sharp({create:{width:1740,height:2350,channels:4,background:'#f9f6fb'}}).composite(diagnosticPanels).png().toFile(path.join(out,'raw-vs-mask-recomposition.png'));
console.log(JSON.stringify({nativeHash:catalog.nativeHash,poses:Object.keys(contracts.poses).length,handParcels:10,anchors:'human annotated; measured attachment interfaces recorded separately',output:path.join(out,'contracts.json')}));

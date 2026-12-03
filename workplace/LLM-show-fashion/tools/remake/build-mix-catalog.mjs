import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {order,namespace,wrap} from '../fashion-character.mjs';
import {remakeCharacters} from './roster.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const repo=path.dirname(root),out=path.join(root,'ai-workspace/runtime');
const work=path.join(root,'ai-workspace/workspace/mix-catalog');
const nativeOnly=process.argv.includes('--native-only');
const previousCatalog=nativeOnly?JSON.parse(await fs.readFile(path.join(out,'catalog.json'),'utf8')):null;
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const run=promisify(execFile),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const archive=JSON.parse(await fs.readFile(path.join(repo,'../qq-show-fashion/fashion/manifest.json'),'utf8')).items;
const bySource=new Map(archive.map(item=>[`${item.item_id}-${item.variant_code}`,item]));
const recoveredRoot=path.join(root,'ai-workspace/workspace/research/native-recovered');
const recovered=JSON.parse(await fs.readFile(path.join(recoveredRoot,'manifest.json'),'utf8')).items.filter(item=>item.status==='parsed');
for(const item of recovered)bySource.set(item.id,{...item,svg:path.join(recoveredRoot,'extracted',item.id+'.swf/frames/1.svg'),raw:path.join(recoveredRoot,'raw',item.id+'.swf'),recovered:true});
const femaleRoot=path.join(root,'ai-workspace/workspace/research/official-female-catalog');
const officialFemale=JSON.parse(await fs.readFile(path.join(femaleRoot,'manifest.json'),'utf8'));
for(const item of officialFemale.items.filter(item=>item.status==='parsed'))bySource.set(item.id,{...item,svg:path.join(femaleRoot,'extracted',item.id+'.swf/frames/1.svg'),raw:path.join(femaleRoot,'raw',item.id+'.swf'),recovered:true});
const sourceFiles=Object.fromEntries([...bySource].map(([id,item])=>[id,item.recovered?item.svg:path.join(repo,'../qq-show-fashion',item.svg)]));
const femaleFamilies=['1017386','1017387','1017365','1017281','1017283','1017290'];
const hairFamilies=['1000013','1014731','1026875','1026879','1028247','1001587','1002062','1005072','1006428','1012245','1014735','1014947',...femaleFamilies];
const shoeFamilies=['1003589','1005950','1005959','1013161','1013420','1016352','1017707','1017890','1017891','1018344','1022433','1025969','1017365','1017380','1017281','1017283','1017290','1017384'];
const shoeLayers=id=>bySource.has(id+'-415')?['415','418']:['424','427'];
const faceFamilies=['1012245','1018223','1018224','1018225','1018226','1020200','1024564','1024566','1028442','1028563','1028686','1028687',...femaleFamilies.filter(id=>id!=='1017387')];
const topSources=['1001072-442','1031454-442','1043298-421','1043299-421','1043303-421','1017281-442','1017283-442','1017290-442'];
const bottomSources=['1014704-421','1015358-421','1017839-421','1018570-421','1018252-421','1018139-421','1018144-421','1018572-421','1018768-421','1014214-430','1024778-421','1026698-421','1017281-430','1017283-430','1017290-430','1017384-430'];
const headSources=['1008227-488','1008601-488','1012614-488','1017705-488'];
const propSources=['1023351-421','1043302-421','1028933-421','1028915-421','1024572-421'];
const earrings=['1001004-476','1001634-476','1016681-476'];
const baseSources=['1000018-406','1000016-436','1000017-448','1000012-450','1000014-451','1000011-465','1000020-461','1000019-469','1000015-473'];
const alternateBodies=['1023350-421','1023351-421','1023352-421','1031454-442','1026703-421'];
const recoveredLegs=recovered.map(item=>item.id);
const additionalSources=['1016674-421','1028934-421','1043299-442','1043303-442','1043303-430','1012663-421'];
const sourceIds=[...new Set([...baseSources,...alternateBodies,...recoveredLegs,...additionalSources,...hairFamilies.flatMap(id=>[`${id}-402`,`${id}-482`]),...shoeFamilies.flatMap(id=>shoeLayers(id).map(layer=>`${id}-${layer}`)),...faceFamilies.flatMap(id=>['450','451','461','465','469','473'].map(layer=>`${id}-${layer}`)),...topSources,...bottomSources,...headSources,...propSources,...earrings,'1018144-421','1043120-421'])].filter(id=>bySource.has(id));
await fs.mkdir(work,{recursive:true});await fs.mkdir(out,{recursive:true});
const request=path.join(work,'source-request.json'),flattened=path.join(work,'placed-paths.json');
await fs.writeFile(request,JSON.stringify({repo,ids:sourceIds,sourceFiles}));
const parsed=await run('python',[path.join(root,'tools/remake/flatten-native-svg.py'),request,flattened],{maxBuffer:1024*1024});
console.log(parsed.stdout.trim());
const sourceData=JSON.parse(await fs.readFile(flattened,'utf8'));
const sourceHashes=Object.fromEntries(await Promise.all(sourceIds.map(async id=>[id,sha(await fs.readFile(bySource.get(id).recovered?bySource.get(id).raw:path.join(repo,'../qq-show-fashion/fashion/raw',id+'.swf')))])));
const inverse=matrix=>{const [a,b,c,d,x,y]=matrix,det=a*d-b*c;if(!det)throw new Error('Singular original native clipping transform');return [d/det,-b/det,-c/det,a/det,(c*y-d*x)/det,(b*x-a*y)/det];};
function placed(entry){
  let result=`<g transform="matrix(${entry.matrix.join(' ')})">${entry.markup.replace(/<path\b/,'<path data-native-path="true"')}</g>`;
  for(const clip of [...(entry.clipWrappers||[])].reverse())result=`<g transform="matrix(${clip.matrix.join(' ')})" clip-path="${clip.clipPath}"><g transform="matrix(${inverse(clip.matrix).join(' ')})">${result}</g></g>`;
  return result;
}
const original=(id,filter=()=>true)=>{
  const source=sourceData[id];if(!source)throw new Error('Missing native source '+id);
  const selected=source.paths.filter((entry,index)=>filter(entry,source,index));
  const inner=`<defs>${source.defs}</defs>`+selected.map(placed).join('');
  return {inner,geometryInner:inner,pathCount:selected.length,sources:[id],sourceGeometryIds:selected.map(entry=>`${id}#${entry.definitionId||'stage'}/placed-path-${entry.placedPathIndex}`)};
};
const join=(...items)=>({inner:items.map((item,i)=>namespace(item.inner,'joined-'+i)).join(''),geometryInner:items.map((item,i)=>namespace(item.geometryInner||item.inner,'joined-'+i)).join(''),sources:[...new Set(items.flatMap(item=>item.sources))],sourceGeometryIds:[...new Set(items.flatMap(item=>item.sourceGeometryIds||[]))],pathCount:items.reduce((total,item)=>total+item.pathCount,0)});
let serial=0;
function crop(item,d,note){const id='native-clip-'+serial++,clip=inner=>`<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${id})">${inner}</g>`;return {...item,inner:clip(item.inner),geometryInner:clip(item.geometryInner||item.inner),semanticRegion:d,derivation:note||'Stage-space semantic clip; native curves, paints and placements retained; no new contour stroke.'};}
const rect=(x,y,w,h)=>`M${x} ${y}H${x+w}V${y+h}H${x}Z`;
function mask(item,d,note){const id='native-mask-'+serial++,masked=inner=>`<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><path fill="white" d="M0 0H140V226H0Z"/><path fill="black" d="${d}"/></mask></defs><g mask="url(#${id})">${inner}</g>`;return {...item,inner:masked(item.inner),geometryInner:masked(item.geometryInner||item.inner),excludedSemanticRegion:d,derivation:note||'Original native content with only the specified semantic region excluded.'};}
function moved(item,transform,note){return {...item,inner:`<g transform="${transform}">${item.inner}</g>`,placementTransform:transform,derivation:note};}
function warmSkin(color){
  const value=/^#([\da-f]{6})$/i.exec(color||'');if(!value)return false;
  const n=parseInt(value[1],16),r=n>>16,g=(n>>8)&255,b=n&255;
  return r>=225&&g>=135&&b>=100&&r-g>=6&&r-g<=78&&g-b>=5&&g-b<=65;
}
function isSkin(entry,source){
  const fill=entry.attrs.fill||'',stroke=entry.attrs.stroke||'';
  if(warmSkin(fill))return true;
  const id=/^url\(#([^)]*)\)$/.exec(fill)?.[1],colors=id?source.gradients[id]||[]:[];
  if(colors.length&&colors.filter(warmSkin).length/colors.length>=.5)return true;
  return (fill==='none'||!fill)&&(/^#(?:fd9e66|ff966b|fc8963|fc9774)$/i.test(stroke)||warmSkin(stroke));
}
const skin=id=>original(id,isSkin);
const cloth=id=>original(id,(entry,source)=>!isSkin(entry,source));
const anatomyKeys=['rear-leg','front-leg','torso','neck','left-arm','right-arm','hands'];
const bodyContexts=[];
// Semantic borders audited against the raw SWF frame at 8x. Expanded rectangles
// alone cut fingers or include adjacent shoulders/thighs; preserve gap polygons.
const nativeRoi=JSON.parse(await fs.readFile(new URL('./data/native-roi.json',import.meta.url),'utf8'));
const handRegions=nativeRoi.handRegionDs;
const armRegions=nativeRoi.armRegionDs;
const trunk=join(original('1000016-436'),crop(original('1000018-406'),rect(43,84,54,32)));
for(let i=0;i<5;i++){
  const lowerCasual=crop(skin('1026703-421'),rect(40,165,65,61),'Visible native skin below the dotted skirt; the similarly warm-colored skirt is deliberately excluded.');
  const visible=i===0?join(original('1000016-436'),original('1000018-406'),original('1000017-448')):i===4?join(skin('1031454-442'),lowerCasual):skin(alternateBodies[i-1]);
  const upper=i===0?original('1000017-448'):i===4?skin('1031454-442'):skin(alternateBodies[i-1]);
  const lower=i===0?original('1000018-406'):i===4?lowerCasual:skin(alternateBodies[i-1]);
  const handsD=handRegions[i].join('');
  // Covered trunk surfaces are not present in the posed outfits. Reuse only the
  // actual default native trunk there; no invented naked geometry is generated.
  const neckSource=i===0?original('1000016-436'):join(original('1000016-436'),visible);
  const torsoSource=i===0?trunk:join(trunk,crop(visible,rect(53,63,36,54)));
  const parts={
    'rear-leg':crop(lower,`M73 114H140V226H67L70 164Z`,'Visible native far-side leg region. Covered portions remain absent; not a recovered full nude leg.'),
    'front-leg':crop(lower,`M0 114H73L70 164L67 226H0Z`,'Visible native near-side leg region, complementary to the far-side clip; native contour/paint unchanged.'),
    torso:crop(torsoSource,rect(43,61,54,55),'Default original trunk reused only as an explicit covered-area stand-in, with visible posed skin retained; no new body curve.'),
    neck:crop(neckSource,rect(45,43,52,18),'Original neckline and shoulder region; default native source can remain under an outfit-occluded area.'),
    'left-arm':mask(crop(upper,armRegions[i][0]),handsD,'Original arm region with separately catalogued native hand regions excluded; stage-space masks do not add outlines.'),
    'right-arm':mask(crop(upper,armRegions[i][1]),handsD,'Original arm region with separately catalogued native hand regions excluded; stage-space masks do not add outlines.'),
    hands:crop(upper,handsD,'Native palm/finger regions from this pose; occluded fingers are not fabricated.'),
  };
  const body=join(...anatomyKeys.filter(key=>key!=='hands').map(key=>parts[key]));
  bodyContexts.push({parts,body,familyId:'pose-'+i,label:['默认女性 F_1_0','外展托掌女体','错胯屈肘女体','抬腕并腿女体','叉腰休闲女体'][i],note:i===0?'Default native female physical layers, including their original underwear.':'Visible original posed skin plus explicitly reused default covered trunk. Does not claim recovery of a full nude body hidden under the source outfit.'});
}
const officialShoeOffsets=[[0,0,0,0,0,0],[3,-2,1,8,1,-1],[6,-9,4,14,2,-4],[3,-4,1,-4,8,-9],[-2,-1,0,15,0,0],[1,-6,3,55,-15,7],[18,-18,12,-42,37,-28]];
for(let i=0;i<recoveredLegs.length;i++){
  const source=recoveredLegs[i],lower=original(source),base=bodyContexts[0];
  const parts={...base.parts,
    'rear-leg':crop(lower,'M73 114H140V226H67L70 164Z','Native recovered lower-body right-side semantic region. The frame also has original underwear; no unseen geometry is inferred.'),
    'front-leg':crop(lower,'M0 114H73L70 164L67 226H0Z','Complementary native recovered lower-body left-side semantic region; geometric boundary is a clip, not a new anatomical contour.'),
    torso:crop(join(original('1000016-436'),crop(lower,rect(40,84,60,32))),rect(40,61,60,55),'Actual default upper trunk plus recovered native lower-body pelvis. Shared upper trunk is explicitly retained, not a new independent torso design.'),
  };
  bodyContexts.push({parts,body:join(...anatomyKeys.filter(key=>key!=='hands').map(key=>parts[key])),familyId:'foot-'+(i+1),footType:i+1,shoeOffsets:{right:officialShoeOffsets[i+1].slice(0,3),left:officialShoeOffsets[i+1].slice(3)},label:'官方女体腿姿 '+source,note:'Official F_1_0 lower-body pose recovered from _arrBdCfg. Actual original upper body/arms are shared; not twelve independently drawn naked trunks.'});
}
{
  const lower=skin('1028934-421'),base=bodyContexts[0],parts={...base.parts,
    'rear-leg':crop(lower,'M73 104H140V226H67L70 164Z','Original visible crossed-leg region from the short-skirt frame; covered pelvis is not recovered.'),
    'front-leg':crop(lower,'M0 104H73L70 164L67 226H0Z','Original visible crossed-leg region; original skirt/footwear paints excluded, no new leg contour.'),
  };
  bodyContexts.push({parts,body:join(...anatomyKeys.filter(key=>key!=='hands').map(key=>parts[key])),familyId:'crossed-short-skirt',label:'原生交叉膝女体',note:'Original visible legs paired with the actual shared default upper body; covered hip/thigh regions remain absent.'});
}

const slotLabels={back:'背饰与场景物件','back-hair':'后发',body:'完整素体','shoes':'鞋袜',bottom:'下装',top:'上装',face:'脸型与鼻耳',features:'眉眼与嘴','front-hair':'刘海与前发',headwear:'头饰',hands:'双手',prop:'道具',fingers:'持物手指',effect:'点缀'};
const anatomyLabels={'rear-leg':'后侧腿与足','front-leg':'前侧腿与足',torso:'胸廓·腹·骨盆',neck:'肩颈','left-arm':'画面左臂','right-arm':'画面右臂',hands:'掌指'};
const slots=[],assetReport=[],availability=[];
let geometryCache=new Map();
try{geometryCache=new Map(Object.entries(JSON.parse(await fs.readFile(path.join(work,'geometry-cache-v2.json'),'utf8'))));}catch{}
async function geometryIdentity(item,edges=true){
  const inner=item.geometryInner||item.inner;
  const cacheKey=sha(Buffer.from('native-geometry-v2|'+(edges?'edge|':'silhouette|')+inner));
  if(geometryCache.has(cacheKey))return geometryCache.get(cacheKey);
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:ffdec="https://www.free-decompiler.com/flash" width="420" height="678" viewBox="-140 -226 420 678">${edges?'<style>[data-native-path]{fill:none!important;stroke:#000!important;stroke-width:1!important;stroke-opacity:1!important;fill-opacity:1!important;vector-effect:non-scaling-stroke!important}</style>':''}${namespace(inner,'geometry')}</svg>`;
  const {data,info}=await sharp(Buffer.from(svg),{density:144}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  let left=info.width,top=info.height,right=0,bottom=0;
  for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++)if(data[(y*info.width+x)*4+3]>=128){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x+1);bottom=Math.max(bottom,y+1);}
  if(left>=right){geometryCache.set(cacheKey,null);return null;}
  const width=right-left,height=bottom-top,alpha=Buffer.alloc(width*height);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++)alpha[y*width+x]=data[((top+y)*info.width+left+x)*4+3]>=128?255:0;
  const identity=sha(Buffer.concat([Buffer.from(`${width},${height}:`),alpha]));geometryCache.set(cacheKey,identity);return identity;
}
async function writeCandidate(slotId,index,label,item,note=''){
  const folder=slotId.replaceAll('.','-'),relative=`native/${folder}/n${index+1}.svg`,target=path.join(out,relative);
  const inner=namespace(item.inner,folder+'-n'+(index+1)),svg=wrap(inner);
  if(/<image\b|<script\b|<foreignObject\b|data:image\/|\son\w+\s*=|(?:href|src)\s*=\s*["'](?:https?:|file:)/i.test(svg))throw new Error('Unexpected active or non-vector content '+relative);
  await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,svg);
  const {data,info}=await sharp(Buffer.from(svg),{density:144}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const bounds={left:140,top:226,right:0,bottom:0};let visiblePixels=0;
  for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++)if(data[(y*info.width+x)*4+3]>0){visiblePixels++;bounds.left=Math.min(bounds.left,x/2);bounds.top=Math.min(bounds.top,y/2);bounds.right=Math.max(bounds.right,(x+1)/2);bounds.bottom=Math.max(bounds.bottom,(y+1)/2);}
  if(!visiblePixels)throw new Error('Empty native candidate '+relative+' / '+item.sources.join(','));
  const png=await sharp(Buffer.from(svg),{density:144}).png().toBuffer();await fs.writeFile(target.replace('.svg','.png'),png);
  const geometryHash=await geometryIdentity(item),silhouetteHash=await geometryIdentity(item,false);
  const nativeSourceGeometryId=sha(JSON.stringify({sourceGeometryIds:item.sourceGeometryIds||[],semanticRegion:item.semanticRegion||null,excludedSemanticRegion:item.excludedSemanticRegion||null}));
  const entry={id:`native-${folder}-${index+1}`,label,src:'/'+relative,sources:item.sources,note,derived:!!(item.derivation||item.placementTransform),derivation:item.derivation||'Placed native SVG paths and paint unchanged.',placementTransform:item.placementTransform||null,sourceHashes:Object.fromEntries(item.sources.map(id=>[id,sourceHashes[id]])),sourceRefs:item.sources.map(id=>{const record=bySource.get(id);return {id,url:record.source_url||record.url,raw:path.relative(repo,record.recovered?record.raw:path.join(repo,'../qq-show-fashion/fashion/raw',id+'.swf')).replaceAll('\\','/'),svg:path.relative(repo,sourceFiles[id]).replaceAll('\\','/'),sha256:sourceHashes[id]};}),sourceGeometryIds:item.sourceGeometryIds||[],nativeSourceGeometryId,geometryHash,silhouetteHash,geometryHashMethod:'Tight raster of native path contours at 2x before candidate-specific rigid repositioning; paint colors ignored, original internal plane boundaries included. silhouetteHash separately records opaque outer shape. Neither is a perceptual score.',pathCount:item.pathCount,svgSha256:sha(svg),bounds};
  if(slotId==='shoes'){
    entry.physicalParts=[];
    for(const source of item.sources){
      const layer=Number(source.slice(-3)),part=original(source),partRelative=`native/shoe-physical/${source}.svg`,partSvg=wrap(namespace(part.inner,'shoe-physical-'+source));
      await fs.mkdir(path.join(out,'native/shoe-physical'),{recursive:true});await fs.writeFile(path.join(out,partRelative),partSvg);
      await sharp(Buffer.from(partSvg),{density:144}).png().toBuffer();
      entry.physicalParts.push({src:'/'+partRelative,side:[415,424].includes(layer)?'right':'left',physicalLayer:layer,source,sourceSha256:sourceHashes[source],svgSha256:sha(partSvg),registrationNote:'Original exported stage coordinates retained. Apply the official pose offsets per side; verify the Flash rotation registration convention visually rather than assuming a pivot.'});
    }
  }
  assetReport.push({...entry,slot:slotId,index:index+1,visiblePixels});
  return entry;
}
async function slot(id,candidates,group='outfit'){
  const native=[],geometries=new Map(),rejected=[];
  for(const candidate of candidates){
    const identity=await geometryIdentity(candidate.item);
    if(!identity){rejected.push({label:candidate.label,reason:'No opaque visible original geometry in this semantic region.'});continue;}
    if(geometries.has(identity)){const existing=native[geometries.get(identity)];existing.familyIds=[...new Set([...(existing.familyIds||[]),...(candidate.familyId?[candidate.familyId]:[])])];rejected.push({label:candidate.label,reason:'Same original visible geometry as '+existing.id});continue;}
    const entry=await writeCandidate(id,native.length,candidate.label,candidate.item,candidate.note);
    Object.assign(entry,{familyId:candidate.familyId||null,familyIds:candidate.familyId?[candidate.familyId]:[],partFamilyMap:candidate.partFamilyMap||null,footType:candidate.footType??null,shoeOffsets:candidate.shoeOffsets||null,completeForSampling:candidate.completeForSampling??null,includesNativeFeatures:!!candidate.includesNativeFeatures,includesNativeHair:!!candidate.includesNativeHair,coverage:candidate.coverage||'Visible original native component; coverage depends on its source physical layer.'});
    geometries.set(identity,native.length);native.push(entry);
  }
  if(native.length<5)throw new Error(`Fewer than five trustworthy native geometries: ${id} (${native.length})`);
  const item={id,label:group==='anatomy'?anatomyLabels[id.slice(5)]:slotLabels[id],group,native,nativeCount:native.length,nativeUniqueGeometryCount:native.length,targetNativeCount:18,meetsRequestedPoolMinimum:native.length>=10};
  slots.push(item);availability.push({slot:id,group,available:native.length,target:18,minimum:10,meetsMinimum:native.length>=10,rejected,limitation:native.length<18?'Fewer than eighteen distinct recovered geometries in this semantic slot; original-only provenance retained.':null});
}
function prop(index){
  const id=propSources[index];
  if(index===0)return crop(original(id,(entry,source)=>!isSkin(entry,source)&&entry.controlBounds&&entry.controlBounds[1]>=109&&entry.controlBounds[2]>=83),rect(82,109,27,25),'Native handbag paths selected by their stage-space control hull and skin exclusion; original bag geometry retained.');
  if(index===1)return original(id,(entry,source)=>!isSkin(entry,source)&&entry.controlBounds&&entry.controlBounds[1]>=127);
  if(index===2)return original(id,(entry,source)=>!isSkin(entry,source)&&entry.controlBounds&&entry.controlBounds[1]>=109&&(entry.controlBounds[2]>=84||entry.controlBounds[0]>=74));
  if(index===3)return original(id);
  return crop(original(id),rect(0,107,108,119),'Original pouf/sitting-accessory frame, including the associated clothing visible in that original component.');
}
const propLabels=['原生手包','原生毛绒提包','原生梯架','原生皮椅','原生坐凳组件'];
const accessoryObjects=[...headSources.map(id=>({label:'原生帽饰物件 '+id,item:moved(original(id),'translate(77 101)','Original hat ornament rigidly placed as an outfit accessory; not a recovered standalone back/handheld item.'),note:'原生帽饰用于自由饰物上下文，保持真实几何。'})),...earrings.map(id=>({label:'原生珠饰物件 '+id,item:moved(original(id),'translate(21 66)','Original jewelry rigidly translated as an outfit accessory, keeping its complete original native shape.'),note:'原生珠饰作饰物上下文，非新增绘制。'}))];
accessoryObjects.push({label:'原生银灰持物件',item:moved(crop(cloth('1023352-421'),rect(73,43,23,19),'Actual original silver handheld object and original glyph detail. The apparent pale body rectangle is transparent, not a garment.'),'translate(25 62)','Original handheld object rigidly repositioned as an outfit accessory; no new geometry.'),note:'原1023352持物件；其透明胸腹区域不作为原服装。'});
await slot('back',[...propSources.map((id,i)=>({label:propLabels[i],item:prop(i),note:'原生物件用于背饰上下文；非商城原始尾巴或翅膀。'})),...accessoryObjects]);
await slot('back-hair',hairFamilies.map(id=>({label:'后发 '+id,item:original(id+'-402'),familyId:'hair-'+id})));
const wholeBodyCandidates=[];
for(let foot=0;foot<7;foot++){
  const lowerId=foot?recoveredLegs[foot-1]:'1000018-406';
  const item=join(original(lowerId),original('1000016-436'),mask(original('1000017-448'),handRegions[0].join(''),'Original default arm physical layer, with separately catalogued complete hand regions excluded.'));
  wholeBodyCandidates.push({label:foot?'官方原生女体组合 · 腿姿'+foot:'官方默认女体组合',item,note:'Complete original lower-body frame plus actual original upper body and arms. Native assembly, not a newly authored or recovered hidden nude body.',completeForSampling:true,familyId:foot?'foot-'+foot:'pose-0',footType:foot,shoeOffsets:{right:officialShoeOffsets[foot].slice(0,3),left:officialShoeOffsets[foot].slice(3)},coverage:'Original complete lower-body/upper-body physical layers; original underwear retained.'});
}
for(const [foot,armContext] of [[0,1],[0,3],[1,1],[2,3],[6,1]]){
  const lowerId=foot?recoveredLegs[foot-1]:'1000018-406',arms=bodyContexts[armContext].parts;
  wholeBodyCandidates.push({label:'原生组合 · 腿姿'+foot+' / 臂姿'+armContext,item:join(original(lowerId),original('1000016-436'),arms['left-arm'],arms['right-arm']),note:'Explicit combination of actual original complete lower body, default trunk and visible original exposed arms. No shape retargeting, recoloring or hidden-anatomy reconstruction.',familyId:`upper-${armContext}-foot-${foot}`,footType:foot,shoeOffsets:{right:officialShoeOffsets[foot].slice(0,3),left:officialShoeOffsets[foot].slice(3)},partFamilyMap:{'rear-leg':foot?'foot-'+foot:'pose-0','front-leg':foot?'foot-'+foot:'pose-0',torso:foot?'foot-'+foot:'pose-0',neck:'pose-0','left-arm':'pose-'+armContext,'right-arm':'pose-'+armContext,hands:'pose-'+armContext},coverage:'Actual full native legs and default torso; original alternative exposed-arm regions may omit areas hidden by the original dress.'});
}
await slot('body',wholeBodyCandidates);
await slot('shoes',shoeFamilies.map(id=>({label:'成对鞋履 '+id,item:join(...shoeLayers(id).map(layer=>original(id+'-'+layer))),note:'原左右鞋物理层成对保留；新增来源来自官方明确F型目录；未改鞋形或色彩。'})));
await slot('bottom',bottomSources.map(id=>({label:'女装 '+id,item:id==='1024778-421'?crop(cloth(id),rect(40,80,68,52),'Original plaid skirt region; the original separate stocking/boot region is excluded.'):id==='1026698-421'?crop(cloth(id),rect(40,90,70,75),'Original pink skirt region; exposed legs and heels excluded.'):original(id)})));
const topCandidates=topSources.map((id,i)=>({label:'上装 '+id,item:i===2?mask(original(id),rect(62,43,20,17)+rect(86,116,20,24),'Original cream jacket with exposed neck/hand semantic regions masked out; garment paths and paints retained.'):i===0||i===3?original(id):cloth(id),note:'原生上装，嵌入的裸肤按颜色/区域拆至身体与手部；不新增衣料路径。'}));
topCandidates.push(...['1023350-421','1023351-421'].map(id=>({label:'原连衣装衣身 '+id,item:crop(cloth(id),rect(40,45,68,58),'Native dress bodice region, retaining original garment curves/paint; extracted at the waist, not a newly drawn shirt.'),note:'原套装上身语义区域；非独立恢复商品。'})),...['1043299-442','1043303-442','1043303-430'].map(id=>({label:'原衣装独立层 '+id,item:cloth(id),note:'原始独立物理层，可能只覆盖一侧衣袖/皮草，按可见覆盖范围评判。'})),{label:'原荷叶边披肩派生',item:moved(original('1018139-421'),'translate(0 -44)','Native ruffle-skirt component rigidly repositioned as a capelet; no new contour or material.'),note:'原生荷叶边整体平移搭配；明确本地穿法派生。'});
// Partial physical sleeves and translated ruffles remain inspectable, but are
// not randomly treated as complete everyday upper garments.
for(const [index,candidate] of topCandidates.entries())candidate.completeForSampling=index<2;
await slot('top',topCandidates);
await slot('face',[...faceFamilies.filter(id=>!['1024564','1024566','1028563'].includes(id)).map(id=>({label:'女性脸型 '+id,item:join(original(id+'-451'),...(bySource.has(id+'-450')?[original(id+'-450')]:[]),...(bySource.has(id+'-465')?[original(id+'-465')]:[])),note:'已实看原脸片，排除合并眼妆/马尾的原生脸，保证单组件替换语义。'})),{label:'默认女性脸型 F_1_0',item:join(original('1000012-450'),original('1000014-451'),original('1000011-465'))}]);
await slot('features',[...faceFamilies.filter(id=>bySource.has(id+'-469')).map(id=>({label:'女性五官 '+id,item:join(...['461','469','473'].filter(layer=>bySource.has(id+'-'+layer)).map(layer=>original(id+'-'+layer)))})),{label:'默认女性五官 F_1_0',item:join(original('1000020-461'),original('1000019-469'),original('1000015-473'))}]);
await slot('front-hair',hairFamilies.map(id=>({label:'刘海 '+id,item:original(id+'-482'),familyId:'hair-'+id})));
const bow=original('1018144-421',entry=>entry.controlBounds&&entry.controlBounds[0]>=46&&entry.controlBounds[1]>=100&&entry.controlBounds[2]<=72&&entry.controlBounds[3]<=126);
function paintMatches(entry,source,predicate){const fill=entry.attrs.fill||'',id=/^url\(#([^)]*)\)$/.exec(fill)?.[1],colors=id?source.gradients[id]||[]:[fill];return colors.length>0&&colors.filter(predicate).length/colors.length>=.5;}
function colorChannels(value){const match=/^#([\da-f]{6})$/i.exec(value||'');if(!match)return null;const n=parseInt(match[1],16);return [n>>16,(n>>8)&255,n&255];}
const garmentOrnaments=[
 {label:'原裙装蝴蝶结',item:moved(bow,'translate(27 -83)','Original garment bow crop rigidly repositioned as a head ornament; not a recovered standalone headwear item.')},
 {label:'原裙装米色结饰',item:moved(crop(original('1017839-421',(entry,source)=>paintMatches(entry,source,color=>{const rgb=colorChannels(color);return rgb&&rgb[0]>=120&&rgb[1]>=100&&rgb[2]>=40&&rgb[0]>=rgb[1]&&rgb[1]>=rgb[2]*.95&&rgb[0]-rgb[1]<80;})),rect(63,86,25,22),'Original cream waist-knot paint paths; pink skirt ground excluded before the semantic clip.'),'translate(0 -69)','Original waist-knot rigidly repositioned as a head accent.')},
 {label:'原夹克红结饰',item:moved(crop(original('1043298-421',(entry,source)=>paintMatches(entry,source,color=>{const rgb=colorChannels(color);return rgb&&rgb[0]>=60&&rgb[0]>rgb[1]*1.5&&rgb[0]>rgb[2]*1.2;})),rect(63,76,14,24),'Original jacket red-ribbon paint paths; cream jacket ground excluded.'),'translate(14 -59)','Original jacket ribbon rigidly repositioned as a head accent.')},
 {label:'原腰封独立Shape',item:moved(original('1012663-421',entry=>entry.definitionId==='shape3'),'translate(0 -85)','Complete original independent waistband shape rigidly repositioned as a headband; not a rectangular crop of the skirt.')},
 {label:'原皮草独立Shape',item:moved(original('1043299-442',entry=>entry.definitionId==='shape1'),'translate(6 -48)','Complete original independent fur-strip shape rigidly repositioned as a head accent; no clipped background patch.')},
];
await slot('headwear',[...headSources.map(id=>({label:'原生头饰 '+id,item:moved(original(id),'translate(62 12)','Original small stage-origin ornament rigidly translated to the head; no scaling or recoloring.')})),...earrings.map(id=>({label:'原生耳饰 '+id,item:original(id),note:'实际原生耳/面部饰物，归入头部饰物上下文。'})),...garmentOrnaments.map(item=>({...item,note:'明确的原生衣装语义饰片派生；不是原商城独立头饰商品。'}))]);
const additionalHands=[
 {label:'原夹克露出单手',item:crop(skin('1043298-421'),rect(87,118,17,23),'Complete visible original jacket-hand region; sleeve-occluded arm is not inferred.'),note:'只提取原件实际露出的单手。'},
 {label:'原提袋握持单手',item:crop(skin('1043302-421'),rect(81,122,14,17),'Complete visible original bag-holding hand region; no hidden finger reconstruction.'),note:'原提袋单手，可见指腹与虎口。'},
 ...[[0,0],[0,1],[1,0],[1,1],[3,1]].map(([context,index])=>({label:bodyContexts[context].label+' · 原'+(index?'右':'左')+'单手',item:crop(bodyContexts[context].parts.hands,handRegions[context][index],'One complete original visible palm/hand selected from the original paired-hand region; not a fabricated finger fragment.'),note:'原始左/右手为不同真实几何；单手覆盖范围明确。',familyId:bodyContexts[context].familyId})),
];
const primaryHands=bodyContexts.slice(0,5).map(context=>({label:context.label+' · 手',item:context.parts.hands,note:'只保留来源中可见的原生掌指；遮挡部分不臆造。',familyId:context.familyId}));
await slot('hands',[...primaryHands,...additionalHands]);
await slot('prop',[...propSources.map((id,i)=>({label:propLabels[i],item:prop(i),note:'真实原生物件或其语义区域；保留原有位置与形态。'})),...accessoryObjects]);
await slot('fingers',[...bodyContexts.slice(0,5).map((context,i)=>({label:context.label+' · 持物指',item:crop(context.parts.hands,handRegions[i][1],'Original right-hand/palm/finger region used as the front-of-prop hand layer; no finger shape invented.'),note:'原手掌/指区作为前置持物层；并非恢复了被遮挡的单根手指。',familyId:context.familyId})),...additionalHands,...[[3,0],[4,0]].map(([context,index])=>({label:bodyContexts[context].label+' · 原完整左手前置层',item:crop(bodyContexts[context].parts.hands,handRegions[context][index],'Complete actual original visible left hand used in a front-of-prop layer; not a subdivided finger fragment.'),note:'补充真实不同的原完整左手几何；未以同一手反复平移凑数。'}))]);
await slot('effect',[{label:'原生散光点',item:original('1043120-421')},...earrings.map(id=>({label:'原生耳饰 '+id,item:original(id),note:'原生小饰物作为点缀候选，非新生成光效。'})),...headSources.map(id=>({label:'原生帽饰点缀 '+id,item:moved(original(id),'translate(103 102)','Unmodified native ornament rigidly translated as an outfit accent.'),note:'原头饰作为点缀，非原商城独立光效。'})),...garmentOrnaments.slice(0,4).map(candidate=>({...candidate,label:candidate.label+'点缀',note:'原衣装饰片，只在可见原生材质/笔触范围作比较。'}))]);
for(const key of anatomyKeys)await slot('body.'+key,bodyContexts.map(context=>({label:context.label+' · '+anatomyLabels[key],item:context.parts[key],note:context.note,familyId:context.familyId,footType:context.footType,shoeOffsets:context.shoeOffsets,coverage:'Original semantic inspection region; source shapes are not guaranteed to be a complete independently authored anatomical limb.'})),'anatomy');

const characterRows=nativeOnly?previousCatalog.characters:[];
for(const character of nativeOnly?[]:remakeCharacters){
  const sourceDir=path.join(root,'ai-workspace/workspace',character.id),targetDir=path.join(out,'ai',character.id);
  const layers=Object.fromEntries(order.map(key=>[key,`/ai/${character.id}/parts/${key}.svg`]));
  const anatomy=Object.fromEntries(anatomyKeys.map(key=>[key,`/ai/${character.id}/anatomy-parts/${key}.svg`]));
  let ready=true;
  for(const [folder,keys] of [['parts',order],['anatomy-parts',anatomyKeys]])for(const key of keys){
    const from=path.join(sourceDir,folder,key+'.svg');try{await fs.access(from);}catch{ready=false;}
  }
  if(ready){
    for(const [folder,keys] of [['parts',order],['anatomy-parts',anatomyKeys]])for(const key of keys){const target=path.join(targetDir,folder,key+'.svg');await fs.mkdir(path.dirname(target),{recursive:true});await fs.copyFile(path.join(sourceDir,folder,key+'.svg'),target);}
    await fs.copyFile(path.join(sourceDir,'character.svg'),path.join(targetDir,'character.svg'));
  }
  await fs.mkdir(path.join(out,'references'),{recursive:true});
  await fs.copyFile(path.join(repo,'../ai-reference',character.id,'standard.jpg'),path.join(out,'references',character.id+'.jpg'));
  const notes=path.join(repo,'../ai-girls-atlas/characters',character.id,'README.md');let referenceNotes=null;
  try{await fs.copyFile(notes,path.join(out,'references',character.id+'.md'));referenceNotes=`/references/${character.id}.md`;}catch(error){if(error.code!=='ENOENT')throw error;}
  const inputFiles=[];
  if(ready){
    for(const [folder,keys] of [['parts',order],['anatomy-parts',anatomyKeys]])for(const key of keys){const relative=`ai/${character.id}/${folder}/${key}.svg`,bytes=await fs.readFile(path.join(out,relative));inputFiles.push({path:relative,sha256:sha(bytes),bytes:bytes.length});}
    for(const extension of ['jpg',...(referenceNotes?['md']:[])]){const relative=`references/${character.id}.${extension}`,bytes=await fs.readFile(path.join(out,relative));inputFiles.push({path:relative,sha256:sha(bytes),bytes:bytes.length});}
  }
  characterRows.push({id:character.id,name:character.name,ready,reference:`/references/${character.id}.jpg`,referenceNotes,layers,anatomy,inputHash:ready?sha(JSON.stringify(inputFiles)):null,inputFiles,source:'ai-workspace/workspace/'+character.id,acceptance:'Pending independent review; existence is not an art pass.'});
}
const nativeHash=sha(JSON.stringify(slots.map(slot=>({slot:slot.id,native:slot.native.map(item=>({svgSha256:item.svgSha256,sourceHashes:item.sourceHashes,geometryHash:item.geometryHash,nativeSourceGeometryId:item.nativeSourceGeometryId,derivation:item.derivation,placementTransform:item.placementTransform,completeForSampling:item.completeForSampling,familyIds:item.familyIds,partFamilyMap:item.partFamilyMap,physicalParts:item.physicalParts||null,shoeOffsets:item.shoeOffsets,coverage:item.coverage}))}))));
const catalog={revision:'native-fashion-mix-2-pool',canvas:[140,226],nativeHash,nativeBaselineScore:100,nativeBaselineMeaning:'User-defined calibration for combinations made exclusively of original native paths; not an independent rating of arbitrary styling.',slots,characters:characterRows,nativeAvailability:availability,bodyContextLimit:'Seven full lower-body families are actual official default/recovered lower-body poses. Other outfit SWFs contain only visible skin around clothing; covered trunk reuse is explicitly marked. Supplementary anatomical clips can have fewer than ten independent source geometries and are reported honestly.',nativeDerivationRules:'No AI recoloring or new curves are used in native candidates. Original SWF/FFDec paths, colors, gradients and placement transforms are retained; semantic clips and explicitly labelled rigid translations are permitted.',nativeSourceCount:sourceIds.length,officialFemaleShoeOffsets:{source:'LLM-show-fashion/ai-workspace/native-recovery/research/avatar-model.js F_1_0 _arrBdCfg, line 551',columns:['rightX','rightY','rightRotation','leftX','leftY','leftRotation'],values:officialShoeOffsets}};
await fs.writeFile(path.join(out,'catalog.json'),JSON.stringify(catalog,null,2)+'\n');
try{await fs.access(path.join(out,'reviews.json'));}catch{await fs.writeFile(path.join(out,'reviews.json'),'{}\n');}
const ruleDirectory=path.join(root,'rating-rules');
try{
  const ruleNames=['README','SCORING','PROCESS','ITERATION_RULES','POSE_INTERFACE','STANDARD_BODY_REVIEW'];
  await fs.mkdir(path.join(out,'rating-rules'),{recursive:true});
  for(const name of ruleNames)await fs.copyFile(path.join(ruleDirectory,name+'.md'),path.join(out,'rating-rules',name+'.md'));
  const ruleText=await Promise.all(['README','SCORING','PROCESS'].map(name=>fs.readFile(path.join(ruleDirectory,name+'.md'),'utf8')));
  await fs.writeFile(path.join(out,'review-protocol.md'),'# Current Fashion review rules\n\nCanonical entry: [rating-rules/README.md](/rating-rules/README.md). The following sections are copied from the current persistent rules; the old remake protocol is historical only.\n\n'+ruleText.join('\n\n---\n\n'));
}catch{await fs.copyFile(path.join(root,'ai-workspace/workspace/REVIEW_PROTOCOL.md'),path.join(out,'review-protocol.md'));}
await fs.writeFile(path.join(work,'asset-report.json'),JSON.stringify({slots:slots.length,nativeCandidates:assetReport.length,sources:sourceIds.length,nativeHash,availability,aiReady:characterRows.filter(c=>c.ready).map(c=>c.id),items:assetReport},null,2)+'\n');
await fs.writeFile(path.join(work,'geometry-cache-v2.json'),JSON.stringify(Object.fromEntries(geometryCache)));
await fs.writeFile(path.join(out,'native-availability.json'),JSON.stringify(availability,null,2)+'\n');
await fs.writeFile(path.join(work,'SOURCE_AVAILABILITY.md'),'# Native Fashion pool availability\n\nEvery count below is geometry-deduplicated; no score is implied.\n\n| Slot | Actual distinct candidates | Target | At least 10 |\n| --- | ---: | ---: | --- |\n'+availability.map(item=>`| ${item.slot} | ${item.available} | 18 | ${item.meetsMinimum?'yes':'NO — recovered source coverage is insufficient'} |`).join('\n')+'\n\nAnatomical inspection slots are explicitly derived semantic regions. Shared default trunk/arms remain shared; no claim of twelve recovered complete naked bodies is made. Native accessories derived from clothing/hat/jewelry preserve the original geometry and are labelled accordingly.\n','utf8');
const contactDir=path.join(out,'native-contact');await fs.mkdir(contactDir,{recursive:true});
for(const entry of slots){
  const cells=[];
  for(let i=0;i<entry.native.length;i++){
    const native=entry.native[i],left=(i%6)*300+10,top=Math.floor(i/6)*530;
    const label=Buffer.from(`<svg width="280" height="48"><text x="140" y="18" text-anchor="middle" font-family="Arial" font-size="12">N${i+1} / ${native.sources.join(' + ')}</text><text x="140" y="38" text-anchor="middle" font-family="Arial" font-size="11">${entry.id}</text></svg>`);
    cells.push({input:label,left,top:top+4},{input:await fs.readFile(path.join(out,native.src.replace(/^\//,'').replace('.svg','.png'))),left,top:top+58});
  }
  await sharp({create:{width:1800,height:Math.ceil(entry.native.length/6)*530,channels:4,background:'#eeebf2'}}).composite(cells).png().toFile(path.join(contactDir,entry.id.replaceAll('.','-')+'.png'));
}
console.log(JSON.stringify({catalog:path.join(out,'catalog.json'),slots:slots.length,nativeCandidates:assetReport.length,ready:characterRows.filter(c=>c.ready).map(c=>c.id),sourceCount:sourceIds.length,nativeHash,underTen:availability.filter(item=>!item.meetsMinimum).map(item=>({slot:item.slot,count:item.available})),renderedAll:true}));

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {assertSvgPathCommands} from './svg-path-commands.mjs';

// Isolated research authoring. This script never writes the native catalog,
// frozen rounds, React, character modules, contracts or scores.
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const repo=path.dirname(root),out=path.join(root,'ai-workspace/workspace/research/native-material-units');
const publicRoot=path.join(root,'ai-workspace/runtime');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const run=promisify(execFile),sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const sources=['1014731-482','1026875-482','1005072-482','1014947-482','1001072-442','1031454-442','1018139-421','1017290-421','1017290-448','1017384-430','1017384-448'];
const activeNativeHash=JSON.parse(await fs.readFile(path.join(publicRoot,'catalog.json'),'utf8')).nativeHash;
await fs.mkdir(out,{recursive:true});
const sourceFiles={},rawFiles={};
for(const id of sources){
  const original=path.join(repo,'../qq-show-fashion/fashion/extracted',id+'.swf/frames/1.svg');
  try{await fs.access(original);sourceFiles[id]=original;rawFiles[id]=path.join(repo,'../qq-show-fashion/fashion/raw',id+'.swf');}
  catch{sourceFiles[id]=path.join(root,'ai-workspace/workspace/research/official-female-catalog/extracted',id+'.swf/frames/1.svg');rawFiles[id]=path.join(root,'ai-workspace/workspace/research/official-female-catalog/raw',id+'.swf');}
}
await fs.mkdir(path.join(out,'inspection'),{recursive:true});
const request=path.join(out,'inspection/source-request.json'),flatFile=path.join(out,'inspection/placed-paths.json');
await fs.writeFile(request,JSON.stringify({repo,ids:sources,sourceFiles},null,2));
await run('python',[path.join(root,'tools/remake/flatten-native-svg.py'),request,flatFile],{maxBuffer:1024*1024});
const flat=JSON.parse(await fs.readFile(flatFile,'utf8'));
const rawSvg=Object.fromEntries(await Promise.all(sources.map(async id=>[id,await fs.readFile(sourceFiles[id],'utf8')])));
const strip=svg=>svg.replace(/^[\s\S]*?<svg\b[^>]*>/,'').replace(/<\/svg>\s*$/,'');
const fullSvg=(inner,box=[0,0,140,226])=>`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:ffdec="https://www.free-decompiler.com/flash" width="${box[2]}" height="${box[3]}" viewBox="${box.join(' ')}">${inner}</svg>`;
function vectorOnly(svg){if(/<image\b|<script\b|<foreignObject\b|data:image\/|\son\w+\s*=|(?:href|src)\s*=\s*["'](?:https?:|file:)/i.test(svg))throw new Error('Unexpected raster/active source content');}
const label=(text,width,height=30)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><text x="${width/2}" y="20" text-anchor="middle" font-family="Arial" font-size="12" fill="#4f465a">${String(text).replaceAll('&','&amp;').replaceAll('<','&lt;')}</text></svg>`);
const inverse=matrix=>{const [a,b,c,d,x,y]=matrix,det=a*d-b*c;if(!det)throw new Error('Singular native placement');return [d/det,-b/det,-c/det,a/det,(c*y-d*x)/det,(b*x-a*y)/det];};
function placed(entry,markup=entry.markup){
  let content=`<g transform="matrix(${entry.matrix.join(' ')})">${markup}</g>`;
  for(const clip of [...(entry.clipWrappers||[])].reverse())content=`<g transform="matrix(${clip.matrix.join(' ')})" clip-path="${clip.clipPath}"><g transform="matrix(${inverse(clip.matrix).join(' ')})">${content}</g></g>`;
  return content;
}
function splitAbsoluteMoves(d){
  // FFDec absolute M commands/numbers are retained; only surrounding whitespace
  // is trimmed from a selected substring. Relative m would
  // require a coordinate rewrite; such paths are not split by this research.
  if(/m/.test(d))return [{d,split:false,index:0}];
  return [...d.matchAll(/M[^M]*/g)].map((match,index)=>({d:match[0].trim(),split:true,index}));
}
function subpathInfo(d){
  const commands=[...d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)];let first=null,last=null,explicit=false;
  for(const [,command,args] of commands){
    const n=[...args.matchAll(/[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?/g)].map(m=>Number(m[0]));
    if(command==='M'){first??=n.slice(0,2);last=n.slice(-2);}
    else if(command==='Z'||command==='z'){last=first;explicit=true;}
    else if(command==='H'&&last)last=[n.at(-1),last[1]];
    else if(command==='V'&&last)last=[last[0],n.at(-1)];
    else if(['L','Q','C','S','T','A'].includes(command)&&n.length>=2)last=n.slice(-2);
  }
  const points=[...d.matchAll(/[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?/g)].map(m=>Number(m[0]));
  const xs=[],ys=[];for(let i=0;i+1<points.length;i+=2){xs.push(points[i]);ys.push(points[i+1]);}
  return {explicitClose:explicit,endpointsCoincide:!!first&&!!last&&Math.hypot(first[0]-last[0],first[1]-last[1])<1e-7,localControlHull:xs.length?[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]:null};
}
function stageHull(info,matrix){const b=info.localControlHull;if(!b)return null;const [a,c,e,f,x,y]=matrix,points=[[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]].map(([u,v])=>[a*u+e*v+x,c*u+f*v+y]);return [Math.min(...points.map(p=>p[0])),Math.min(...points.map(p=>p[1])),Math.max(...points.map(p=>p[0])),Math.max(...points.map(p=>p[1]))];}
function originalPath(entry,d){return entry.markup.replace(/\bd="[^"]*"/,`d="${d}"`);}
function atomSvg(id,entry,d,box,paint=false){
  const boundary=`<path d="${d}" fill="white" fill-rule="${entry.attrs['fill-rule']||'nonzero'}" clip-rule="${entry.attrs['fill-rule']||'nonzero'}" transform="matrix(${entry.matrix.join(' ')})"/>`;
  return paint?fullSvg(`<defs><clipPath id="research-native-boundary">${boundary}</clipPath></defs><g clip-path="url(#research-native-boundary)">${strip(rawSvg[id])}</g>`,box):fullSvg(`<defs>${flat[id].defs}</defs>`+placed(entry,originalPath(entry,d)),box);
}
async function alphaBounds(svg,density=216){
  const {data,info}=await sharp(Buffer.from(svg),{density}).ensureAlpha().raw().toBuffer({resolveWithObject:true});let left=info.width,top=info.height,right=0,bottom=0,count=0;
  for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++)if(data[(y*info.width+x)*4+3]>0){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x+1);bottom=Math.max(bottom,y+1);count++;}
  return {visiblePixels:count,bounds:count?[left,top,right,bottom]:null,raster:[info.width,info.height]};
}

const reuseInspection=process.argv.includes('--export');
const sourceInfo=reuseInspection?JSON.parse(await fs.readFile(path.join(out,'inspection/source-analysis.json'),'utf8')):[];
const atoms=reuseInspection?JSON.parse(await fs.readFile(path.join(out,'inspection/atoms.json'),'utf8')):[];
if(reuseInspection)for(const source of sourceInfo){if(sha(rawSvg[source.id])!==source.svgSha256||sha(await fs.readFile(rawFiles[source.id]))!==source.swfSha256)throw new Error(`Source changed since inspection: ${source.id}; rerun --inspect.`);}
if(!reuseInspection)for(const id of sources){
  const dir=path.join(out,'sources',id);await fs.mkdir(dir,{recursive:true});
  const bytes=await fs.readFile(rawFiles[id]);
  sourceInfo.push({id,swfPath:path.relative(repo,rawFiles[id]).replaceAll('\\','/'),swfSha256:sha(bytes),svgPath:path.relative(repo,sourceFiles[id]).replaceAll('\\','/'),svgSha256:sha(rawSvg[id]),swfHeader:{compression:bytes.subarray(0,3).toString('ascii'),version:bytes[3],declaredUncompressedBytes:bytes.readUInt32LE(4),fileBytes:bytes.length},placedPaths:flat[id].paths.length,gradients:Object.keys(flat[id].gradients).length});
  vectorOnly(rawSvg[id]);await fs.writeFile(path.join(dir,'original-frame.svg'),rawSvg[id]);
  await sharp(Buffer.from(rawSvg[id]),{density:216}).png().toFile(path.join(dir,'original-frame-3x.png'));
  const selected=[];
  for(const entry of flat[id].paths){
    if(!entry.attrs.d||entry.attrs.fill==='none')continue;
    for(const sub of splitAbsoluteMoves(entry.attrs.d)){
      const info=subpathInfo(sub.d),bounds=stageHull(info,entry.matrix);if(!bounds)continue;
      const width=bounds[2]-bounds[0],height=bounds[3]-bounds[1];
      if(width<.65||height<2||width*height<3||bounds[2]<0||bounds[3]<0||bounds[0]>140||bounds[1]>226)continue;
      const box=[bounds[0]-1,bounds[1]-1,width+2,height+2];
      const svg=atomSvg(id,entry,sub.d,box,false),visible=await alphaBounds(svg);
      if(visible.visiblePixels<9)continue;
      const atom={source:id,path:entry.placedPathIndex,shape:entry.definitionId,subpath:sub.index,d:sub.d,fill:entry.attrs.fill,stroke:entry.attrs.stroke||'none',strokeWidth:entry.attrs['stroke-width']||null,originalStrokeWidth:entry.attrs['{https://www.free-decompiler.com/flash}original-stroke-width']||null,matrix:entry.matrix,bounds,width,height,closure:{explicitZ:info.explicitClose,endpointsCoincide:info.endpointsCoincide,originalFillImplicitlyCloses:!info.explicitClose&&!info.endpointsCoincide},visiblePixels:visible.visiblePixels,alphaBoundsPixels:visible.bounds,raster:visible.raster};
      atoms.push(atom);selected.push(atom);
    }
  }
  const pageSize=18;
  for(let offset=0;offset<selected.length;offset+=pageSize){
    const cells=[];
    for(const [i,atom] of selected.slice(offset,offset+pageSize).entries()){
      const entry=flat[id].paths[atom.path],box=[atom.bounds[0]-1,atom.bounds[1]-1,atom.width+2,atom.height+2];
      const base=await sharp(Buffer.from(atomSvg(id,entry,atom.d,box,false)),{density:216}).resize(130,210,{fit:'contain',background:'#eeeaf2'}).png().toBuffer();
      const painted=await sharp(Buffer.from(atomSvg(id,entry,atom.d,box,true)),{density:216}).resize(130,210,{fit:'contain',background:'#eeeaf2'}).png().toBuffer();
      const x=(i%6)*290,y=Math.floor(i/6)*270;
      cells.push({input:label(`p${atom.path}.s${atom.subpath} / ${atom.width.toFixed(1)} x ${atom.height.toFixed(1)}`,280),left:x+5,top:y},{input:base,left:x+7,top:y+34},{input:painted,left:x+146,top:y+34});
    }
    await sharp({create:{width:1740,height:810,channels:4,background:'#eeeaf2'}}).composite(cells).png().toFile(path.join(dir,`atom-atlas-${offset/pageSize+1}.png`));
  }
}
if(!reuseInspection){await fs.writeFile(path.join(out,'inspection/source-analysis.json'),JSON.stringify(sourceInfo,null,2)+'\n');await fs.writeFile(path.join(out,'inspection/atoms.json'),JSON.stringify(atoms,null,2)+'\n');}

// Frozen authoring context is rendered only into this isolated research folder.
const frozen=[];await fs.mkdir(path.join(out,'context'),{recursive:true});
for(const [round,id] of [[12,'gemini'],[11,'gpt']]){
  const catalogFile=path.join(publicRoot,`review-rounds/round-${round}/catalog.json`),catalog=JSON.parse(await fs.readFile(catalogFile,'utf8'));
  const character=catalog.characters.find(c=>c.id===id),layers=[];
  for(const key of ['back-hair','top','bottom']){const file=path.join(publicRoot,character.layers[key].replace(/^\//,'')),bytes=await fs.readFile(file);await sharp(bytes,{density:216}).png().toFile(path.join(out,'context',`${id}-round-${round}-${key}-3x.png`));layers.push({layer:key,path:path.relative(repo,file).replaceAll('\\','/'),sha256:sha(bytes)});}
  frozen.push({id,round,inputHash:character.inputHash,layers});
}
await fs.writeFile(path.join(out,'inspection/frozen-context.json'),JSON.stringify({nativeHashReadOnly:activeNativeHash,frozen},null,2)+'\n');
if(process.argv.includes('--inspect')){console.log(JSON.stringify({sources:sourceInfo.length,atoms:atoms.length,output:out,mode:'inspection only',nativeCatalogUnchanged:activeNativeHash===JSON.parse(await fs.readFile(path.join(publicRoot,'catalog.json'),'utf8')).nativeHash}));process.exit(0);}

const specPath=path.join(root,'tools/remake/research-material-units.json');
const spec=JSON.parse(await fs.readFile(specPath,'utf8'));
const rel=file=>path.relative(out,file).replaceAll('\\','/');
const renderedFiles=[],units=[];
async function writeSvg(file,svg){vectorOnly(svg);assertSvgPathCommands(svg,file);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,svg);return {path:rel(file),sha256:sha(svg)};}
async function renderScales(svg,dir,stem){
  const result={};for(const scale of [3,6]){const file=path.join(dir,`${stem}-${scale}x.png`);await sharp(Buffer.from(svg),{density:72*scale}).png().toFile(file);result[`${scale}x`]={path:rel(file),sha256:sha(await fs.readFile(file))};renderedFiles.push(file);}return result;
}
function recolor(svg,palette){
  // Monotone luminance transfer preserves ordering; it is an explicitly
  // derived demo palette, never original native color or an acceptance score.
  const anchors=palette==='silver-lilac'?[[0,62,54,79],[.35,125,113,145],[.7,199,191,214],[1,250,248,255]]:[[0,31,23,58],[.35,74,59,121],[.7,137,121,188],[1,227,220,250]];
  const colors=new Map();
  const mapped=svg.replace(/#[0-9a-fA-F]{6}\b/g,color=>{
    if(colors.has(color))return colors.get(color);
    const rgb=[1,3,5].map(start=>parseInt(color.slice(start,start+2),16)),v=(.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2])/255;
    let index=0;while(index<anchors.length-2&&v>anchors[index+1][0])index++;
    const lo=anchors[index],hi=anchors[index+1],t=(v-lo[0])/(hi[0]-lo[0]);
    const value='#'+lo.slice(1).map((c,i)=>Math.round(c+(hi[i+1]-c)*t).toString(16).padStart(2,'0')).join('');colors.set(color,value);return value;
  });return {svg:mapped,colorMap:Object.fromEntries(colors)};
}
async function bandSpans(svg,box){
  const {data,info}=await sharp(Buffer.from(svg),{density:432}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  return [.1,.25,.5,.75,.9].map(fraction=>{const y=Math.min(info.height-1,Math.floor(info.height*fraction)),runs=[];let start=-1;for(let x=0;x<=info.width;x++){const visible=x<info.width&&data[(y*info.width+x)*4+3]>=128;if(visible&&start<0)start=x;if(!visible&&start>=0){runs.push(Number(((x-start)/6).toFixed(3)));start=-1;}}return {stageY:Number((box[1]+box[3]*fraction).toFixed(3)),filledHorizontalRunWidths:runs};});
}
for(const item of spec.units){
  const atom=atoms.find(a=>a.source===item.source&&a.path===item.path&&a.subpath===item.subpath);if(!atom)throw new Error(`Missing selected atom ${item.id}`);
  const entry=flat[item.source].paths[item.path],source=sourceInfo.find(s=>s.id===item.source);
  const pad=.75,box=[atom.bounds[0]-pad,atom.bounds[1]-pad,atom.width+pad*2,atom.height+pad*2],dir=path.join(out,'units',item.id);
  const base=atomSvg(item.source,entry,atom.d,box,false),paint=atomSvg(item.source,entry,atom.d,box,true),stage=atomSvg(item.source,entry,atom.d,[0,0,140,226],true);
  const local=fullSvg(`<g transform="translate(${-box[0]} ${-box[1]})">${strip(paint)}</g>`,[0,0,box[2],box[3]]);
  const files={base:await writeSvg(path.join(dir,'original-closed-color-plane.svg'),base),paintPatch:await writeSvg(path.join(dir,'paint-patch.svg'),paint),paintPatchLocal:await writeSvg(path.join(dir,'paint-patch-local.svg'),local),paintPatchStage:await writeSvg(path.join(dir,'paint-patch-stage.svg'),stage)};
  files.basePng=await renderScales(base,dir,'original-closed-color-plane');files.paintPatchPng=await renderScales(paint,dir,'paint-patch');
  // Annotation is separate from the extracted art and cannot be imported as a
  // hair/cloth contour. No rectangle clips or newly closed curves are used.
  const annotation=fullSvg(`${strip(rawSvg[item.source])}<g transform="matrix(${entry.matrix.join(' ')})"><path d="${atom.d}" fill="#ff2b91" fill-opacity=".32" stroke="#ff2b91" stroke-width=".45" vector-effect="non-scaling-stroke"/></g>`);
  files.annotation=await writeSvg(path.join(dir,'ANNOTATION-source-boundary.svg'),annotation);
  const original=await sharp(Buffer.from(rawSvg[item.source]),{density:216}).flatten({background:'#eeeaf2'}).png().toBuffer();
  const marked=await sharp(Buffer.from(annotation),{density:216}).flatten({background:'#eeeaf2'}).png().toBuffer();
  const baseZoom=await sharp(Buffer.from(base),{density:432}).resize(180,570,{fit:'contain',background:'#eeeaf2'}).png().toBuffer();
  const paintZoom=await sharp(Buffer.from(paint),{density:432}).resize(180,570,{fit:'contain',background:'#eeeaf2'}).png().toBuffer();
  const proof=path.join(dir,'source-proof.png');await sharp({create:{width:1250,height:750,channels:4,background:'#eeeaf2'}}).composite([
    {input:label(item.id,1250,35),left:0,top:0},{input:label('Original frame / 3x',420),left:0,top:35},{input:original,left:0,top:65},
    {input:label('Pink = native subpath (annotation)',420),left:420,top:35},{input:marked,left:420,top:65},
    {input:label('Native plane / exact-boundary paint patch',400),left:840,top:35},{input:baseZoom,left:850,top:100},{input:paintZoom,left:1055,top:100},
    {input:label('Right panels: uniform display zoom only',400),left:840,top:700}
  ]).png().toFile(proof);files.proof={path:rel(proof),sha256:sha(await fs.readFile(proof))};
  const demos=[];if(item.demo)for(const palette of ['silver-lilac','blue-purple']){const demo=recolor(paint,palette),demoDir=path.join(dir,'derived-palette-demo'),svgFile=await writeSvg(path.join(demoDir,`${palette}.svg`),demo.svg),pngs=await renderScales(demo.svg,demoDir,palette);demos.push({palette,derived:true,geometryChanged:false,originalColor:false,colorMap:demo.colorMap,svg:svgFile,png:pngs,acceptanceScore:null});}
  const metadata={...item,sourceId:item.source,classification:'native-closed-color-plane-and-source-paint-patch',autonomousHairOrGarmentSilhouette:false,source:{...source,shapeId:entry.definitionId,placedPathIndex:entry.placedPathIndex,subpathIndex:atom.subpath,originalSubpathSha256:sha(atom.d),originalPlacedMarkupSha256:sha(entry.markup),originalDefsSha256:sha(flat[item.source].defs)},nativeBounds:atom.bounds,nativeControlHullSize:[atom.width,atom.height],viewport:box,placement:{sourceMatrix:entry.matrix,stageExportTransform:'identity',localExportRigidTranslation:[-box[0],-box[1]],scale:1,rotationDegrees:0,mirror:false},closure:atom.closure,geometryEdits:[],paintStrategy:{base:'Exact source subpath substring, exact original path attributes, source affine placement and dependency definitions.',patch:'Entire original SVG placement/dependency graph and paint order, intersected with this exact original filled subpath. No rectangular ROI clip.',coverage:'Only this original color-plane footprint; possible overlap from other original paints within it. Patch edge is not asserted to be an outer object contour.',completeOriginalDependencyGraph:true,gradientMatricesChanged:false},lineLanguage:{baseExplicitStroke:atom.stroke,baseStrokeWidth:atom.strokeWidth,baseFfdecOriginalStrokeWidth:atom.originalStrokeWidth,note:'Filled-plane edge width is variable, not a constant stroke. Horizontal 6x raster runs below are diagnostic native-pixel widths, not Flash stroke widths or aesthetic scores.',horizontalSpans:await bandSpans(base,box)},files,derivedPaletteDemos:demos,acceptanceScore:null};
  await fs.writeFile(path.join(dir,'metadata.json'),JSON.stringify(metadata,null,2)+'\n');units.push(metadata);
}
const overviewCells=[];
for(const [i,unit] of units.entries()){
  const x=(i%4)*380,y=Math.floor(i/4)*330;
  const base=await sharp(path.join(out,unit.files.base.path)).resize(155,255,{fit:'contain',background:'#eeeaf2'}).png().toBuffer(),patch=await sharp(path.join(out,unit.files.paintPatch.path)).resize(155,255,{fit:'contain',background:'#eeeaf2'}).png().toBuffer();
  overviewCells.push({input:label(unit.id,375),left:x,top:y},{input:base,left:x+20,top:y+35},{input:patch,left:x+200,top:y+35},{input:label(`${unit.sourceId} p${unit.path}.s${unit.subpath} | ${unit.nativeControlHullSize.map(v=>v.toFixed(1)).join(' x ')} native px`,375),left:x,top:y+292});
}
await sharp({create:{width:1520,height:Math.ceil(units.length/4)*330,channels:4,background:'#eeeaf2'}}).composite(overviewCells).png().toFile(path.join(out,'overview.png'));
const manifest={revision:spec.revision,nativeHashObservedReadOnly:activeNativeHash,acceptanceScoresWritten:false,sourceScope:'Fashion only; original local SWF / FFDec first-frame vectors; no classic art; no bitmap tracing; no network installation.',inspectionCandidateCount:atoms.length,inspectionCandidatesAreNotAcceptedUnits:true,selectedUnitCount:units.length,autonomousCompleteLockCount:0,rawSubpathCurvesChanged:0,rectangularRoiClipCount:0,sources:sourceInfo,frozenContext:frozen,units};
await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
const lines=['# Fashion 原生局部材料单元研究 R1','','研究只读取 Fashion 原始 SWF / FFDec SVG，在本目录导出局部。没有修改 native catalog、角色、冻结轮次、React、评分、共享模块或原素材。','',`当前只读 nativeHash：\`${activeNativeHash}\`。原生组合100是用户定义；本研究不给任何AI融合98分或验收结论。`,'','## 先看什么','','- `overview.png`：每格左边是原单个闭合色面，右边是沿同一原生边界保留原帧paint的patch。展示统一缩放，产物原生几何没有缩放。','- `units/<id>/source-proof.png`：原帧、粉色标注的真实子路径位置、单色面与paintpatch并排。粉色只属于说明，不得导入角色。','- `units/<id>/paint-patch-local.svg`：刚性平移到局部原点的自含向量，比例1，保留原曲线、依赖、渐变矩阵和叠放顺序。','- `units/<id>/metadata.json`：SWF/SVG SHA、Shape/placed-path/subpath索引、d哈希、覆盖、限制、尺寸、路径属性、宽度诊断、派生调色记录。','- `sources/<id>/original-frame.svg`、`atom-atlas-*.png`：11源的全路径索引；1959个可见候选仅用于研究，不等于1959个可用独立单元。','','## 两种证据必须分开','','所有选中子路径都保留原字符串和原填色闭合语义。原路径末端重合、显式Z与由SVG fill隐式闭合已分别记录；本工具没有补Z、补根部闭合线、改曲线、TPS或位图追踪。','', '**原闭合色面**证明这一曲线/填色岛真实存在；**paintpatch**保留原帧在该原色面内的完整叠色。闭合的内侧阴影、反光面或细回边，不等于完整发束/袖子/裙片。此次没有将任何单元认定为可独立使用的完整发束外轮廓（0个）。', '', 'patch的边界可能只是内部色块的分界；必须由角色自己的实体底形、发束走向或服装裁片承托，根部按自身遮挡关系内埋。禁止将patch封口、标注线或viewport矩形当人物外轮廓。viewport仅留透明边，不作为剪切路径。','','## 可复用的笔触组织观察','','1. 卷发转面：小暗回边、次暗面、浅纤维共用一个弯返方向；不是只增加细线。`hair-curl-return-leaf`保留多色局部，`hair-curl-s-return`是细边，应在同一发束里分工。','2. 长发：`hair-brown-long-return`和`hair-brown-gradient-turn`原本已有约36/47px长的自然弯面；`hair-pale-long-plane`约61px。宽度、转折、分支和留空沿长度变化，不能把小卷片拉成通长反光带，不能从根部细密突然换成下段净色大带。','3. 浅色头发：亮面必须有中暗实体承托。`hair-pale-interrupted-light`保留断续与留空；用均匀细线把留空填满会改变原组织。','4. 衣料：`cloth-white-pressure-fork`、`cloth-white-side-return`显示褶面由局部受力聚合后分散；先定义裁片和压力点，再安排短楔面、返缘和空白。不能按等距U圈平铺。','5. 深色衣料：`cloth-black-pressure-return`的短亮回缘不绕满全片；大平面需要受力分区，不应以连续亮边或整幅金属渐变解释所有折面。','6. 长裙：`cloth-gown-long-gradient`保留原长褶渐变和原蕾丝paint，供长度与软硬转面参考，不能作为纯白通用贴图。红衣两单元显示局部压力方向，不能替换自身袖型/裁片。','','## 单元索引','','| ID | 原源 / 路径 | 原生控制点包围尺寸(px) | 用途 | 限制 |','|---|---|---:|---|---|'];
for(const u of units)lines.push(`| ${u.id} | ${u.sourceId} / p${u.path}.s${u.subpath} | ${u.nativeControlHullSize.map(v=>v.toFixed(2)).join(' × ')} | ${u.label} | ${u.limit} |`);
lines.push('','## 尺寸、线宽与调色限制','','3x/6x PNG按原生SVG像素倍率导出；本地SVG仅做刚性平移，未拉伸/旋转/镜像。控制点包围尺寸是保守范围，可能略大于真实曲线可见边界。','', '多数原发束和衣褶通过填色面制造宽窄，并无恒定stroke。metadata列原显式stroke和FFDec original-stroke-width；另用6x渲染在五条横截线上报告填色run宽度（折回面可能多段），它不是Flash笔压恢复或审美分数。','', '少量 `derived-palette-demo/` 提供银白淡紫与蓝紫演示，以单调亮度映射保留深浅次序；颜色已改，明确属于native-derived。未改几何，不代表匹配任何角色配色，更没有通过评分。','', '白衣1001072在FFDec放置图有原生clip；本导出保留整个依赖图与原clip。1031454及两件448含真实皮肤路径；所选布料局部按路径索引区分，不能整帧当布面。1017290的430/442为空，本研究使用421裙面与448上装/手臂的实际向量；448本轮只分析未选为材料单元。红裙430存在大量重复玫瑰放置，未把每次放置计成独立布料材料。','', '原图可恢复的是静态首帧向量和局部paint，不等于Flash运行时笔压、动画、遮罩时序或作者完整绘画过程。补丁拼入AI设计后的视觉融合及身份还原必须另走独立随机混搭评审。','','## 复现','','```powershell','node tools/remake/research-material-units.mjs --inspect','node tools/remake/research-material-units.mjs --export','```','','只复用本机既有sharp/Python解析工具，不安装依赖，不下载JS。提取工具写入范围为本研究目录。研究R1到此停笔；后续角色只读消费。');
await fs.writeFile(path.join(out,'README.md'),lines.join('\n')+'\n');
if(activeNativeHash!==JSON.parse(await fs.readFile(path.join(publicRoot,'catalog.json'),'utf8')).nativeHash)throw new Error('Native catalog changed during isolated research; inspect before consuming.');
console.log(JSON.stringify({selectedUnits:units.length,autonomousCompleteLocks:0,curveEdits:0,rectangularClips:0,pngs:renderedFiles.length,output:out,nativeCatalogUnchanged:true,artScoresWritten:false}));

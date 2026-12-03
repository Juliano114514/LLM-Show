import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {sharp,toPixelSvg} from './pixel-svg.mjs';
import {resolveClassicLayers} from '../../frontend/classic/src/classic-layers.mjs';
import {CONTACT_ALGORITHM_VERSION,NATIVE_CONTACT_POLICY,contactInterfaceInputs,contactInputKey,compatibilityFamilyPayload} from '../../frontend/classic/src/classic-compatibility.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const publicRoot=path.join(root,'ai-workspace/runtime');
const sha=b=>createHash('sha256').update(b).digest('hex');
const raw=png=>sharp(png).ensureAlpha().raw().toBuffer();
const asPng=data=>sharp(data,{raw:{width:140,height:226,channels:4}}).png().toBuffer();
const readAsset=src=>fs.readFile(src.startsWith('/@fs/')?src.slice(5):path.join(publicRoot,src));
const stageUrl=file=>'/@fs/'+file.replaceAll('\\','/');
const colorAt=(b,p)=>'#'+b.subarray(p,p+3).toString('hex');
async function loadNative(native){
  const [unfilled,patch]=await Promise.all([readAsset(native.visibleLegs.src),readAsset(native.hiddenPatch.src)]);
  if(sha(unfilled)!==native.visibleLegs.artworkHash||sha(patch)!==native.hiddenPatch.artworkHash)throw new Error('Native interface source PNG hash mismatch');
  const original=await sharp(path.resolve(root,'../..',native.source),{animated:false,page:0,pages:1}).ensureAlpha().raw().toBuffer();
  if(sha(original)!==native.sourceRawHash)throw new Error('Native original source RGBA fingerprint mismatch');
  return {unfilled,patch};
}

// No automatic shadow painter. Authors supply actual source-specific clusters.
// Disabled/transparent templates never become active runtime compatibility.
export async function renderNativeLegInterfaces({bottomPng,authored={},nativeReview}){
  const active=Object.entries(authored).filter(([,r])=>r.enabled===true&&!r.placeholder);
  if(!active.length)return {};
  nativeReview??=JSON.parse(await fs.readFile(path.join(publicRoot,'assets-classic/native-review.json'),'utf8'));
  const defaultNative=nativeReview.items.find(i=>i.id==='native-legs-1')?.nativePartition;
  const defaultBytes=defaultNative?await readAsset(defaultNative.visibleLegs.src):null;
  if(defaultBytes&&sha(defaultBytes)!==defaultNative.visibleLegs.artworkHash)throw new Error('Default palette donor hash mismatch');
  const defaultRaw=defaultBytes?await raw(defaultBytes):null;
  const bottomRaw=await raw(bottomPng),bottomHash=sha(bottomPng),output={};
  for(const[sourceKey,record]of active){
    const native=nativeReview.items.find(i=>i.slot==='legs'&&i.nativePartition?.sourceKey===sourceKey)?.nativePartition;
    if(!native)throw new Error('Unknown native lower source '+sourceKey);
    const inputs=contactInterfaceInputs(bottomHash,native),inputKey=contactInputKey(inputs),inputDigest=sha(Buffer.from(inputKey));
    if(contactInputKey(record.inputs)!==inputKey||record.inputDigest!==inputDigest)throw new Error(sourceKey+': stale bottom/native fingerprint; regenerate authored inputs');
    const markup=record.contactSvg;
    if(typeof markup!=='string'||/<(?:image|script|foreignObject|filter|fe\w+)\b|(?:href|src)\s*=|\b(?:undefined|NaN|Infinity)\b/i.test(markup))throw new Error(sourceKey+': contact art must be authored local pixel SVG, without filters or embedded images');
    const regions=record.regions;
    if(!Array.isArray(regions)||!regions.length||regions.length>4||regions.some(r=>!Array.isArray(r)||r.length!==4||r.some(v=>!Number.isInteger(v))||r[0]<0||r[1]<130||r[2]<1||r[2]>32||r[3]<1||r[3]>8||r[0]+r[2]>140||r[1]+r[3]>196)||regions.reduce((n,r)=>n+r[2]*r[3],0)>192)throw new Error(sourceKey+': declare 1..4 small contact rectangles (<=192 total area)');
    const depth=record.maxDepth??4;
    if(!Number.isInteger(depth)||depth<1||depth>4)throw new Error(sourceKey+': maxDepth must be 1..4 native pixels below AI cloth');
    const {unfilled,patch}=await loadNative(native),legRaw=await raw(unfilled),patchRaw=await raw(patch);
    const donorColors=new Set();
    for(const b of[legRaw,patchRaw,defaultRaw].filter(Boolean))for(let p=0;p<b.length;p+=4)if(b[p+3]===255)donorColors.add(colorAt(b,p));
    const palette=(record.palette||[]).map(c=>String(c).toLowerCase());
    if(!palette.length||palette.length>4||new Set(palette).size!==palette.length||palette.some(c=>!/^#[a-f0-9]{6}$/.test(c)||!donorColors.has(c)))throw new Error(sourceKey+': choose <=4 exact original visible/native donor colours');
    const svg=markup.trim().startsWith('<svg')?markup:`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" shape-rendering="crispEdges">${markup}</svg>`;
    const contactPng=await sharp(Buffer.from(svg)).png().toBuffer(),info=await sharp(contactPng).metadata();
    if(info.width!==140||info.height!==226)throw new Error('Contact art must retain 140x226 full coordinates');
    const contactRaw=await raw(contactPng);let pixels=0,maxRun=0;
    for(let y=0;y<226;y++){let run=0,last=null;for(let x=0;x<140;x++){
      const p=(y*140+x)*4;if(!contactRaw[p+3]){run=0;last=null;continue;}pixels++;
      if(!regions.some(([a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h)||(!legRaw[p+3]&&!patchRaw[p+3]))throw new Error(sourceKey+': contact pixel lies outside declared native-leg support');
      let nearCloth=false;for(let d=0;d<=depth;d++)if(y>=d&&bottomRaw[((y-d)*140+x)*4+3]>=128)nearCloth=true;
      if(!nearCloth)throw new Error(sourceKey+': contact pixel is not adjacent to the current AI cloth');
      const c=colorAt(contactRaw,p);if(!palette.includes(c))throw new Error(sourceKey+': rasterized contact introduced undeclared colours');
      run=c===last?run+1:1;last=c;maxRun=Math.max(maxRun,run);
    }}
    if(!pixels||pixels>96||maxRun>8)throw new Error(sourceKey+': contact must be nonempty local clusters (<=96 pixels, no long constant-colour band)');
    const png=await sharp(patch).composite([{input:contactPng}]).png().toBuffer();
    output[sourceKey]={png,contactPng,svg:await toPixelSvg(png),contactDesign:svg,metadata:{enabled:true,placeholder:false,authoringStatus:'authored-contact-candidate',compatibilityPolicy:NATIVE_CONTACT_POLICY,algorithmVersion:CONTACT_ALGORITHM_VERSION,inputs,inputKey,inputDigest,z:31,generatedInterface:true,author:record.author||'role profile author',authoredContactSvgHash:sha(Buffer.from(svg)),contactTone:{artworkHash:sha(contactPng),pixels,palette,regions,maxDepth:depth,maxIdenticalColorRun:maxRun},artworkHash:sha(png),donorSource:native.source,paletteDonors:[{source:native.source,sourceRawHash:native.sourceRawHash},{source:defaultNative?.source,sourceRawHash:defaultNative?.sourceRawHash}],reviewStatus:'pending independent AI fusion review; never native100'}};
  }
  return output;
}

async function stage(characterId,withAuthored){
  const ids=['gpt','deepseek','claude','grok','qwen','gemini','glm'];if(!ids.includes(characterId))throw new Error('Choose one known frozen character');
  const directory=path.join(root,'ai-workspace/previews/classic-compatibility',characterId);await fs.mkdir(directory,{recursive:true});
  const mainBytes=await fs.readFile(path.join(publicRoot,'assets-classic/manifest.json')),main=JSON.parse(mainBytes);
  const nativeBytes=await fs.readFile(path.join(publicRoot,'assets-classic/native-review.json')),review=JSON.parse(nativeBytes);
  const character=main.characters.find(c=>c.id===characterId),item=main.items.find(i=>i.id===character.preset.bottom),own=item.poseVariants?.[characterId]||item;
  const bottomPng=await readAsset(own.src);if(sha(bottomPng)!==own.artworkHash)throw new Error('Frozen AI bottom PNG differs from manifest hash');
  const templates={};for(const p of review.partitions){const native=review.items.find(i=>i.id===p.legs).nativePartition,inputs=contactInterfaceInputs(sha(bottomPng),native);templates[p.sourceKey]={enabled:false,placeholder:true,inputs,inputDigest:sha(Buffer.from(contactInputKey(inputs))),regions:[],palette:[],maxDepth:4,contactSvg:'',note:'Author actual source-specific contact clusters; never enable this empty template.'};}
  await fs.writeFile(path.join(directory,'templates.json'),JSON.stringify(templates,null,2));
  const authored=withAuthored?JSON.parse(await fs.readFile(path.join(directory,'authored.json'),'utf8')):{};
  const rendered=await renderNativeLegInterfaces({bottomPng,authored,nativeReview:review}),entries={};
  for(const[key,value]of Object.entries(rendered)){
    const pngFile=path.join(directory,key+'-interface.png'),contactFile=path.join(directory,key+'-contact.png'),svgFile=path.join(directory,key+'-interface.svg');
    await fs.writeFile(pngFile,value.png);await fs.writeFile(contactFile,value.contactPng);await fs.writeFile(svgFile,value.svg);
    await fs.writeFile(path.join(directory,key+'-contact-design.svg'),value.contactDesign);
    const provenanceFile=path.join(directory,key+'-provenance.json');
    entries[key]={...value.metadata,src:stageUrl(pngFile),svg:stageUrl(svgFile),provenanceSrc:stageUrl(provenanceFile),contactTone:{...value.metadata.contactTone,src:stageUrl(contactFile)}};
    await fs.writeFile(provenanceFile,JSON.stringify(entries[key],null,2));
  }
  const before={...main,nativeReview:review,items:[...main.items,...review.items]},replacement={...item};
  if(Object.keys(entries).length){replacement.nativeLegInterfaces=entries;replacement.reviewFamilyHash=sha(Buffer.from(JSON.stringify(compatibilityFamilyPayload(own,item.defaultVariant?.variantRole==='native-display'?item.defaultVariant:null,entries))));}
  const after={...before,items:before.items.map(i=>i.id===item.id?replacement:i)};
  async function compose(layers){return sharp({create:{width:140,height:226,channels:4,background:'#00000000'}}).composite(await Promise.all(layers.map(async layer=>{const input=await readAsset(layer.src);if(layer.artworkHash&&sha(input)!==layer.artworkHash)throw new Error('Frozen layer changed: '+layer.src);return{input};}))).png().toBuffer();}
  const cases=[];
  for(let i=0;i<15;i++){
    const p=review.partitions[i],selection={...review.fixtures[i].preset,bottom:item.id},a=resolveClassicLayers(before,selection),b=resolveClassicLayers(after,selection);
    const pngA=await compose(a),pngB=await compose(b),id=String(i+1).padStart(2,'0');
    await fs.writeFile(path.join(directory,id+'-before.png'),pngA);await fs.writeFile(path.join(directory,id+'-after.png'),pngB);
    for(const[name,png]of[['before',pngA],['after',pngB]])await sharp(png).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(directory,id+'-'+name+'-4x.png'));
    cases.push({id,sourceKey:p.sourceKey,selection,inputTemplate:templates[p.sourceKey],activeAuthoredInterface:entries[p.sourceKey]||null,beforeLayers:a,afterLayers:b,beforeHash:sha(pngA),afterHash:sha(pngB),score:null});
  }
  if(sha(await fs.readFile(path.join(publicRoot,'assets-classic/manifest.json')))!==sha(mainBytes)||sha(await readAsset(own.src))!==sha(bottomPng)||sha(await fs.readFile(path.join(publicRoot,'assets-classic/native-review.json')))!==sha(nativeBytes))throw new Error('Frozen inputs changed during staging; rerun against one freeze');
  const report={schema:'classic-contact-interface-staging-v1',character:characterId,manifestHash:sha(mainBytes),nativeReviewHash:sha(nativeBytes),poolHash:review.poolHash,bottomHash:sha(bottomPng),activeAuthoredSources:Object.keys(entries),status:Object.keys(entries).length?'authored candidate; independent review pending':'transparent disabled hook only; no visual correction proved',nativePoolModified:false,publicModified:false,cases};
  await fs.writeFile(path.join(directory,'provenance.json'),JSON.stringify(report,null,2));await fs.writeFile(path.join(directory,'staging-manifest.json'),JSON.stringify(after,null,2));
  await fs.writeFile(path.join(directory,'index.html'),`<!doctype html><meta charset="utf-8"><title>AI contact interface staging</title><style>body{font:14px system-ui;background:#eeeaf2}section{display:inline-block;vertical-align:top;border:1px solid #ccc;margin:8px;padding:8px}img{width:280px;height:452px;image-rendering:pixelated}</style><h1>${characterId} / AI-owned contact interface staging</h1><p>${report.status}. No automatic 98; not a live React acceptance capture. Native originals remain unchanged.</p>${cases.map(c=>`<section><h2>${c.id} ${c.sourceKey}</h2><img src="${c.id}-before.png"><img src="${c.id}-after.png"><p>before / after · ${c.activeAuthoredInterface?'authored candidate':'disabled transparent hook'}</p></section>`).join('')}`);
  console.log(JSON.stringify({directory,activeAuthoredSources:report.activeAuthoredSources,cases:15,status:report.status,poolHash:review.poolHash}));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  if(process.argv.some(a=>a==='--apply'||a==='--apply-selected'))throw new Error('Staging only; public apply is not supported');
  await stage(process.argv.slice(2).find(a=>!a.startsWith('--'))||'gemini',process.argv.includes('--authored'));
}

import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {sharp,toPixelSvg,alphaBox} from './pixel-svg.mjs';
import {doc,group,escapeXml,layerOrder,layerZ} from './classic-remake-kit.mjs';
import {resolveClassicLayers} from '../../frontend/classic/src/classic-layers.mjs';
import {remakeAura} from './classic-remake-auras.mjs';
import {NATIVE_PROP_TOP_POLICY,compatibilityFamilyPayload} from '../../frontend/classic/src/classic-compatibility.mjs';
import {renderNativeLegInterfaces} from './classic-contact-interfaces.mjs';
import {renderNativeBottomTopContacts} from './classic-upper-contacts.mjs';
import {classicCharacters, classicCharacterIds as ids} from './classic-roster.mjs';
import {expansionScene} from './classic-expansion-scenes.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
// Replace completed outputs atomically; Windows readers may map the prior file.
const atomicWrite=async(file,bytes,...options)=>{const tmp=file+'.writing-'+process.pid;await fs.writeFile(tmp,bytes,...options);await fs.rename(tmp,file);};
const previewRoot=path.join(root,'ai-workspace/previews/classic/remake');
const publicRoot=path.join(root,'ai-workspace/runtime');
const hash=buffer=>createHash('sha256').update(buffer).digest('hex');
const blank=()=>sharp({create:{width:140,height:226,channels:4,background:'#00000000'}});
const local=url=>path.join(publicRoot,url);
const exists=async file=>fs.access(file).then(()=>true,error=>{if(error.code==='ENOENT')return false;throw error;});
const label=(width,height,text)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><g font-family="Microsoft YaHei,sans-serif" font-size="14" fill="#51445e">${text}</g></svg>`);

function registerCharacter(manifest,id){
  const details=classicCharacters[id];
  if(!details?.title)throw new Error(`Missing existing wardrobe entry ${id}`);
  const preset=Object.fromEntries(manifest.slots.map(({id:slot})=>[slot,`${id}-${slot}`]));
  const prefix=`/assets-classic/${id}`;
  manifest.characters.push({id,...details,preset,portrait:`${prefix}/portrait.png`,preview:`${prefix}/preview.png`});
  for(const {id:slot,label:slotLabel} of manifest.slots){
    manifest.items.push({id:preset[slot],slot,characterId:id,name:`${details.name} · ${slotLabel??slot}`});
  }
}

export async function renderRemake(profile,{directory:outputDirectory}={}) {
  const {id,body,layers}=profile;
  if(!ids.includes(id)||!body||typeof body!=='string')throw new Error('Missing independently authored body');
  for(const name of layerOrder)if(typeof layers[name]!=='string')throw new Error(`${id}: missing ${name} drawing`);
  const nativeMarkup=Object.entries(profile.nativeLayers||{}).flatMap(([slot,value])=>{
    if(!['prop','top'].includes(slot))throw new Error(`${id}: authored native variants support prop or complete top only`);
    if(typeof value==='string')return[value];
    if(slot!=='top'||!value||typeof value.body!=='string'||typeof value.arms!=='string')throw new Error(`${id}: nativeLayers.top must supply a complete SVG or both body and arms; no own-arm fallback`);
    return[value.body,value.arms];
  });
  for(const markup of [body,...Object.values(layers),...nativeMarkup])if(typeof markup!=='string'||/<(?:image|script|foreignObject)\b|(?:href|src)\s*=\s*["'](?:https?:|data:)/i.test(markup))throw new Error(`${id}: use local SVG paths only`);
  for(const markup of [body,...Object.values(layers),...nativeMarkup])if(/\b(?:fill|stroke|d|points|transform|x|y|width|height|r|rx|ry|opacity|fill-opacity|stroke-width)\s*=\s*["'][^"']*\b(?:undefined|null|NaN|Infinity)\b[^"']*["']/i.test(markup))throw new Error(`${id}: invalid SVG attribute value; refusing silent black fills or broken geometry`);
  const directory=outputDirectory?path.resolve(outputDirectory):path.join(previewRoot,id);
  if(!directory.startsWith(path.join(root,'ai-workspace/previews')+path.sep))throw new Error('Authoring output must remain inside project previews');
  await fs.mkdir(directory,{recursive:true});
  const bodySvg=doc(body,`${id} · independent default-style pose body`);
  await atomicWrite(path.join(directory,'01-body-design.svg'),bodySvg);
  const bodyPng=await sharp(Buffer.from(bodySvg)).png().toBuffer();
  await atomicWrite(path.join(directory,'01-body.png'),bodyPng);
  await atomicWrite(path.join(directory,'01-body-4x.png'),await sharp(bodyPng).resize(560,904,{kernel:'nearest'}).flatten({background:'#f0edf4'}).png().toBuffer());
  const pngs={},svgs={};
  for(const name of layerOrder){
    svgs[name]=doc(group(`${id}-${name}`,layers[name]),`${id} · ${name} · independently remade`);
    pngs[name]=await sharp(Buffer.from(svgs[name])).png().toBuffer();
    await atomicWrite(path.join(directory,`${name}-design.svg`),svgs[name]);
    await atomicWrite(path.join(directory,`${name}.png`),pngs[name]);
  }
  const nativeVariants={};
  for(const [slot,value]of Object.entries(profile.nativeLayers||{})){
    const parts=[];
    if(slot==='top'&&typeof value==='object'){
      for(const[name,markup,z]of [['body',value.body,value.bodyZ??50],['arms',value.arms,value.armsZ??101]]){
        if(!Number.isInteger(z)||z<0||z>120)throw new Error('Native top sublayer z must be an explicit integer 0..120');
        const design=doc(markup,`${id} native top ${name}`),png=await sharp(Buffer.from(design)).png().toBuffer();
        if(!await alphaBox(png))throw new Error(`${id}: native top ${name} is empty`);
        parts.push({name,markup,design,png,z});
        await atomicWrite(path.join(directory,`native-top-${name}-design.svg`),design);await atomicWrite(path.join(directory,`native-top-${name}.png`),png);
      }
      parts.sort((a,b)=>a.z-b.z);
    }
    const markup=parts.length?parts.map(p=>p.markup).join(''):value;
    const design=doc(markup,`${id} · ${slot} · authored native-pose display`);
    const png=parts.length?await blank().composite(parts.map(p=>({input:p.png}))).png().toBuffer():await sharp(Buffer.from(design)).png().toBuffer();
    if(!await alphaBox(png))throw new Error(`${id}: native display ${slot} must contain visible artwork`);
    nativeVariants[slot]={design,png,...(slot==='top'?{compatibilityPolicy:NATIVE_PROP_TOP_POLICY,parts}: {})};
    await atomicWrite(path.join(directory,`native-${slot}-design.svg`),design);
    await atomicWrite(path.join(directory,`native-${slot}.png`),png);
    for(const [surface,background]of [['light','#f0edf4'],['dark','#292337']])await atomicWrite(path.join(directory,`native-${slot}-4x-${surface}.png`),await sharp(png).resize(560,904,{kernel:'nearest'}).flatten({background}).png().toBuffer());
  }
  const nativeLegInterfaces=await renderNativeLegInterfaces({bottomPng:pngs.bottom,authored:profile.nativeLegInterfaces});
  for(const[key,value]of Object.entries(nativeLegInterfaces)){
    await atomicWrite(path.join(directory,`${key}-interface.png`),value.png);await atomicWrite(path.join(directory,`${key}-contact.png`),value.contactPng);await atomicWrite(path.join(directory,`${key}-contact-design.svg`),value.contactDesign);await atomicWrite(path.join(directory,`${key}-interface.svg`),value.svg);await atomicWrite(path.join(directory,`${key}-interface.json`),JSON.stringify(value.metadata,null,2));
  }
  const nativeBottomTopContacts=await renderNativeBottomTopContacts({topBodyPng:pngs['top-body'],authored:profile.nativeBottomTopContacts});
  for(const[key,value]of Object.entries(nativeBottomTopContacts)){
    await atomicWrite(path.join(directory,`${key}-top-contact.png`),value.png);
    await atomicWrite(path.join(directory,`${key}-top-contact-design.svg`),value.design);
    await atomicWrite(path.join(directory,`${key}-top-contact.json`),JSON.stringify(value.metadata,null,2));
  }
  // The body is an inspectable underdrawing, not an extra runtime limb layer.
  const stages=[
    ['01-body',body],
    ['02-clothes',layers.legs+layers.bottom+layers['top-body']+layers.face+layers['top-arms']],
    ['03-hair',layers['hair-back']+layers.legs+layers.bottom+layers['top-body']+layers.face+layers['hair-front']+layers['top-arms']],
    ['04-complete',layerOrder.map(name=>group(`${id}-${name}`,layers[name])).join('')],
  ];
  const stageCells=[];
  for(const [n,[name,markup]] of stages.entries()){
    const svg=doc(markup,`${id} · ${name}`);
    await atomicWrite(path.join(directory,`${name}-design.svg`),svg);
    const png=await sharp(Buffer.from(svg)).png().toBuffer();
    await atomicWrite(path.join(directory,`${name}.png`),png);
    stageCells.push({input:await sharp(png).resize(280,452,{kernel:'nearest'}).png().toBuffer(),left:n*300+10,top:40});
  }
  const complete=await blank().composite(layerOrder.map(name=>({input:pngs[name]}))).png().toBuffer();
  await atomicWrite(path.join(directory,'character.png'),complete);
  for(const [name,background]of [['light','#f0edf4'],['dark','#292337']])await atomicWrite(path.join(directory,`character-4x-${name}.png`),await sharp(complete).resize(560,904,{kernel:'nearest'}).flatten({background}).png().toBuffer());
  await atomicWrite(path.join(directory,'hands-8x.png'),await sharp(complete).extract({left:25,top:80,width:95,height:70}).resize(760,560,{kernel:'nearest'}).flatten({background:'#f0edf4'}).png().toBuffer());
  const stageLabels=stages.map(([name],n)=>`<text x="${n*300+18}" y="25">${escapeXml(name)}</text>`).join('');
  await atomicWrite(path.join(directory,'construction.png'),await sharp({create:{width:1200,height:510,channels:4,background:'#f0edf4'}}).composite([...stageCells,{input:label(1200,510,stageLabels)}]).png().toBuffer());
  await atomicWrite(path.join(directory,'analysis.json'),JSON.stringify({id,references:profile.references,analysis:profile.analysis,landmarks:profile.landmarks,canvas:[140,226],stages:stages.map(([name])=>name),layers:layerOrder.map(name=>({name,z:layerZ[name]})),nativeDisplayVariants:Object.keys(nativeVariants).map(slot=>({slot,design:`native-${slot}-design.svg`,png:`native-${slot}.png`,artworkHash:hash(nativeVariants[slot].png),...(nativeVariants[slot].compatibilityPolicy?{compatibilityPolicy:nativeVariants[slot].compatibilityPolicy,layers:nativeVariants[slot].parts.map(p=>({name:p.name,z:p.z,artworkHash:hash(p.png)}))}:{})})),nativeLegInterfaces:Object.fromEntries(Object.entries(nativeLegInterfaces).map(([key,value])=>[key,value.metadata]))},null,2));
  if(Object.keys(nativeBottomTopContacts).length){
    const analysisFile=path.join(directory,'analysis.json'),analysis=JSON.parse(await fs.readFile(analysisFile,'utf8'));
    analysis.nativeBottomTopContacts=Object.fromEntries(Object.entries(nativeBottomTopContacts).map(([key,value])=>[key,value.metadata]));
    await atomicWrite(analysisFile,JSON.stringify(analysis,null,2));
  }
  return {profile,directory,pngs,svgs,complete,bodyPng,nativeVariants,nativeLegInterfaces,nativeBottomTopContacts};
}

async function applyRemakes(rendered,{partial=false}={}) {
  const manifestFile=path.join(publicRoot,'assets-classic/manifest.json');
  const manifestBytes=await fs.readFile(manifestFile);
  const manifest=JSON.parse(manifestBytes);
  const previousCharacters=manifest.remake?.characters||[];
  const changedIds=new Set(rendered.map(result=>result.profile.id));
  if(partial&&(manifest.poseFamily!=='classic-body-first-remake-v1'||manifest.characters.some(({id})=>!previousCharacters.some(row=>row.id===id))))throw new Error('Selected-character apply requires an existing complete freeze');
  const beforeDir=path.join(previewRoot,'before');
  await fs.mkdir(beforeDir,{recursive:true});
  if(!await exists(path.join(beforeDir,'manifest.json')))await atomicWrite(path.join(beforeDir,'manifest.json'),manifestBytes);
  const compose=async(preset,excludeSlots=[])=>blank().composite(resolveClassicLayers(manifest,preset,{excludeSlots}).map(l=>({input:local(l.src)}))).png().toBuffer();
  const defaultBefore=await compose(manifest.basePreset);
  const sourceFiles=['back-hair/default.gif','bottom/default.gif','top/default.gif','makeup/default.png','front-hair/default.gif'];
  const sourceHashes=Object.fromEntries(await Promise.all(sourceFiles.map(async file=>[file,hash(await fs.readFile(path.resolve(root,'../../qq-show-classic',file)))])));
  for(const c of manifest.characters){const dest=path.join(beforeDir,`${c.id}.png`);if(!await exists(dest))await atomicWrite(dest,await compose(c.preset,['background','aura','effect']));}
  const report={version:'classic-body-first-remake-v1',canvas:[140,226],characters:[],sourceHashes,defaultPixelsChanged:0,compatibility:'Current-family own-pose and authored native-display variants share the wardrobe/review resolver. Historical variants remain preserved as files, but are excluded for remade items. Arbitrary mixed outfits still require independent visual acceptance.',validation:{svg:'All authored layers rendered with sharp at native resolution; no embedded raster images.',visualReview:'See per-character notes and construction sheets.',productionBuild:'not run',tests:'no test code added'}};
  for(const result of rendered){
    const {profile,pngs,svgs,complete}=result,{id}=profile;
    if(!manifest.characters.some(character=>character.id===id))registerCharacter(manifest,id);
    const directory=path.join(publicRoot,'assets-classic',id,'remake');
    await fs.mkdir(directory,{recursive:true});
    const urls={};
    async function save(name,design,png){
      const svg=await toPixelSvg(png,{title:`${id} ${name} · classic body-first remake · native pixel paths`});
      await atomicWrite(path.join(directory,`${name}-design.svg`),design);
      await atomicWrite(path.join(directory,`${name}.svg`),svg);
      await atomicWrite(path.join(directory,`${name}.png`),png);
      const prefix=`/assets-classic/${id}/remake/${name}`;
      return {src:`${prefix}.png`,svg:`${prefix}.svg`,design:`${prefix}-design.svg`,artworkHash:hash(png)};
    }
    const bodyAsset=await save('body',doc(profile.body,`${id} · frozen review body`),result.bodyPng);
    for(const name of layerOrder)urls[name]={...await save(name,svgs[name],pngs[name]),z:layerZ[name]};
    urls.hair=await save('hair',doc(profile.layers['hair-back']+profile.layers['hair-front']),await blank().composite([{input:pngs['hair-back']},{input:pngs['hair-front']}]).png().toBuffer());
    urls.top=await save('top',doc(profile.layers['top-body']+profile.layers['top-arms']),await blank().composite([{input:pngs['top-body']},{input:pngs['top-arms']}]).png().toBuffer());
    const nativeUrls={};
    for(const [slot,{design,png,parts,compatibilityPolicy}]of Object.entries(result.nativeVariants)){
      nativeUrls[slot]={...await save(`${slot}-native`,design,png),poseFamily:report.version,variantRole:'native-display',...(compatibilityPolicy?{compatibilityPolicy}: {})};
      if(parts?.length)nativeUrls[slot].layers=await Promise.all(parts.map(async p=>({...await save(`${slot}-native-${p.name}`,p.design,p.png),z:p.z})));
    }
    const interfaceUrls={};
    for(const[key,value]of Object.entries(result.nativeLegInterfaces||{})){
      const asset=await save(`bottom-interface-${key}`,value.svg,value.png),tone=await save(`bottom-contact-${key}`,value.contactDesign,value.contactPng),provenanceSrc=`/assets-classic/${id}/remake/bottom-interface-${key}.json`;
      interfaceUrls[key]={...value.metadata,...asset,provenanceSrc,contactTone:{...value.metadata.contactTone,...tone}};
      await atomicWrite(local(provenanceSrc),JSON.stringify(interfaceUrls[key],null,2));
    }
    const upperContactUrls={};
    for(const[key,value]of Object.entries(result.nativeBottomTopContacts||{})){
      const asset=await save(`top-contact-${key}`,value.design,value.png),provenanceSrc=`/assets-classic/${id}/remake/top-contact-${key}.json`;
      upperContactUrls[key]={...value.metadata,...asset,provenanceSrc};
      await atomicWrite(local(provenanceSrc),JSON.stringify(upperContactUrls[key],null,2));
    }
    for(const slot of ['hair','legs','bottom','top','face','headwear','prop','back']){
      const item=manifest.items.find(i=>i.id===`${id}-${slot}`);
      if(!item)throw new Error(`Missing item ${id}-${slot}`);
      if(!item.defaultVariant&&item.src)item.defaultVariant={src:item.src,svg:item.svg,...(item.layers?{layers:structuredClone(item.layers)}:{})};
      const variant={...urls[slot],variantRole:'own-pose'};
      if(slot==='hair')variant.layers=[urls['hair-back'],urls['hair-front']];
      if(slot==='top')variant.layers=[urls['top-body'],urls['top-arms']];
      item.poseVariants??={};item.poseVariants[id]=variant;
      Object.assign(item,variant,{poseFamily:report.version});
      if(nativeUrls[slot]){
        item.legacyDefaultVariant??=structuredClone(item.defaultVariant);
        item.defaultVariant=nativeUrls[slot];
      }else if(item.defaultVariant?.variantRole==='native-display'){
        if(item.legacyDefaultVariant)item.defaultVariant=structuredClone(item.legacyDefaultVariant);
        else delete item.defaultVariant;
      }
      if(slot==='bottom'){if(Object.keys(interfaceUrls).length)item.nativeLegInterfaces=interfaceUrls;else delete item.nativeLegInterfaces;}
      if(slot==='top'){if(Object.keys(upperContactUrls).length)item.nativeBottomTopContacts=upperContactUrls;else delete item.nativeBottomTopContacts;}
      item.reviewFamilyHash=hash(Buffer.from(JSON.stringify(compatibilityFamilyPayload(variant,nativeUrls[slot],slot==='bottom'?interfaceUrls:null,slot==='top'?upperContactUrls:null))));
      item.reviewVariants={own:variant.artworkHash,...(nativeUrls[slot]?{native:nativeUrls[slot].artworkHash}:{})};
      if(nativeUrls[slot]?.compatibilityPolicy)item.reviewVariants.compatibilityPolicy=nativeUrls[slot].compatibilityPolicy;
      if(nativeUrls[slot]?.layers)item.reviewVariants.nativeLayers=nativeUrls[slot].layers.map(({artworkHash,z})=>({artworkHash,z}));
      if(slot==='bottom'&&Object.keys(interfaceUrls).length)item.reviewVariants.nativeLegInterfaces=Object.fromEntries(Object.entries(interfaceUrls).map(([key,e])=>[key,e.artworkHash]));
      if(slot==='top'&&Object.keys(upperContactUrls).length)item.reviewVariants.nativeBottomTopContacts=Object.fromEntries(Object.entries(upperContactUrls).map(([key,e])=>[key,e.artworkHash]));
      if(!variant.layers)delete item.layers;
      if(slot==='top')item.poseId=id;
      item.description=`${item.name} · ${profile.label} · 独立素体重制 · 140×226`;
      const bounds=await alphaBox(local(item.src));
      item.availability=bounds?'available':'not-applicable';
      if(!bounds){
        const reason=profile.notApplicable?.[slot];
        if(slot!=='back'&&(!['headwear','prop'].includes(slot)||!reason))throw new Error(`${id}: required ${slot} has no visible artwork`);
        item.applicabilityReason=reason||'所选标准立绘无独立背饰。';
        item.description=item.applicabilityReason;
      }else delete item.applicabilityReason;
      if(bounds)item.thumbnailCrop={left:Math.max(0,bounds[0]-3),top:Math.max(0,bounds[1]-3),width:Math.min(140,bounds[2]+3)-Math.max(0,bounds[0]-3),height:Math.min(226,bounds[3]+3)-Math.max(0,bounds[1]-3)};
    }
    const newScene=expansionScene(id);
    for(const slot of ['background','aura','effect']){
      const item=manifest.items.find(i=>i.id===`${id}-${slot}`);
      if(!item)throw new Error(`Missing scene item ${id}-${slot}`);
      if(slot==='aura'||newScene){
        const design=slot==='aura'?remakeAura(id):newScene[slot];
        const png=await sharp(Buffer.from(design)).png().toBuffer();
        Object.assign(item,await save(slot,design,png),{poseFamily:report.version,animation:{kind:'static'},description:slot==='aura'?'角色像素光环 · 实覆盖小色簇与局部星芒':newScene.name});
        delete item.animatedSrc;
        delete item.defaultVariant;
        delete item.poseVariants;
        delete item.layers;
        const bounds=await alphaBox(png);
        if(bounds)item.thumbnailCrop={left:bounds[0],top:bounds[1],width:bounds[2]-bounds[0],height:bounds[3]-bounds[1]};
      }
      item.artworkHash=hash(await fs.readFile(local(item.src)));
      urls[slot]={src:item.src,svg:item.svg,artworkHash:item.artworkHash};
    }
    const preview=await compose(manifest.characters.find(c=>c.id===id).preset,['background']);
    await atomicWrite(path.join(publicRoot,'assets-classic',id,'preview.png'),preview);
    await atomicWrite(path.join(result.directory,'scene.png'),await compose(manifest.characters.find(c=>c.id===id).preset));
    await atomicWrite(path.join(publicRoot,'assets-classic',id,'portrait.png'),await sharp(preview).extract({left:43,top:42,width:53,height:50}).resize(106,100,{kernel:'nearest'}).png().toBuffer());
    report.characters.push({id,label:profile.label,body:path.relative(root,path.join(result.directory,'01-body-design.svg')).split(path.sep).join('/'),bodySrc:bodyAsset.src,bodySvg:bodyAsset.svg,bodyDesignSvg:bodyAsset.design,bodyHash:bodyAsset.artworkHash,artworkHashes:Object.fromEntries(Object.entries(urls).map(([name,url])=>[name,url.artworkHash])),reviewFamilyHashes:Object.fromEntries(manifest.items.filter(item=>item.characterId===id&&item.reviewFamilyHash).map(item=>[item.slot,item.reviewFamilyHash])),nativeDisplayVariants:nativeUrls,...(Object.keys(interfaceUrls).length?{nativeLegInterfaces:interfaceUrls}:{}),construction:path.relative(root,path.join(result.directory,'construction.png')).split(path.sep).join('/'),layers:layerOrder.length,completeHash:hash(complete),landmarks:profile.landmarks});
  }
  for(const result of rendered){
    const contacts=manifest.items.find(item=>item.id===`${result.profile.id}-top`)?.nativeBottomTopContacts;
    if(contacts)report.characters.find(row=>row.id===result.profile.id).nativeBottomTopContacts=contacts;
  }
  manifest.poseFamily=report.version;
  manifest.artwork='Independently authored default-style pose bodies, rebuilt layer by layer in classic QQ Show pixel language';
  report.appliedCharacters=[...changedIds];
  report.preservedCharacters=partial?previousCharacters.filter(({id})=>!changedIds.has(id)).map(({id})=>id):[];
  report.aggregatePreviewsUpdated=!partial;
  if(partial)report.characters=ids.map(id=>report.characters.find(row=>row.id===id)||previousCharacters.find(row=>row.id===id)).filter(Boolean);
  manifest.remake={version:report.version,report:'ai-workspace/previews/classic/remake/report.json',characters:report.characters};
  const defaultAfter=await compose(manifest.basePreset);
  const before=await sharp(defaultBefore).ensureAlpha().raw().toBuffer(),after=await sharp(defaultAfter).ensureAlpha().raw().toBuffer();
  for(let i=0;i<before.length;i+=4)if(!before.subarray(i,i+4).equals(after.subarray(i,i+4)))report.defaultPixelsChanged++;
  if(report.defaultPixelsChanged)throw new Error('Original default changed');
  const originalDefault=await blank().composite(sourceFiles.map(file=>({input:path.resolve(root,'../../qq-show-classic',file)}))).ensureAlpha().raw().toBuffer();
  report.defaultDifferenceFromOriginal=0;
  for(let i=0;i<after.length;i+=4)if(!originalDefault.subarray(i,i+4).equals(after.subarray(i,i+4)))report.defaultDifferenceFromOriginal++;
  if(report.defaultDifferenceFromOriginal)throw new Error('Default composition differs from original five source layers');
  for(const [file,expected]of Object.entries(sourceHashes))if(hash(await fs.readFile(path.resolve(root,'../../qq-show-classic',file)))!==expected)throw new Error(`Original source changed: ${file}`);
  // Partial freezes must never import or overwrite another author's mutable
  // draft. Keep aggregate authoring boards until the next complete freeze.
  if(!partial){
  const boards={light:[],dark:[],body:[],comparison:[],reference:[],scene:[]};
  const captions=[];
  for(const [n,result]of rendered.entries()){
    const {profile,bodyPng,complete}=result,{id}=profile,c=manifest.characters.find(c=>c.id===id);
    const own=await compose(c.preset,['background','aura','effect']);
    const scene=await compose(c.preset);
    await atomicWrite(path.join(result.directory,'scene.png'),scene);
    for(const [name,png]of [['light',own],['dark',own],['body',bodyPng],['scene',scene]])boards[name].push({input:await sharp(png).resize(280,452,{kernel:'nearest'}).png().toBuffer(),left:n*300+10,top:40});
    const previousImage=path.join(beforeDir,`${id}.png`);
    if(await exists(previousImage))boards.comparison.push({input:await sharp(previousImage).resize(280,452,{kernel:'nearest'}).png().toBuffer(),left:n*300+10,top:40});
    boards.comparison.push({input:await sharp(complete).resize(280,452,{kernel:'nearest'}).png().toBuffer(),left:n*300+10,top:550});
    const ref=path.resolve(root,'../../ai-reference',id,'standard.jpg');
    boards.reference.push({input:await sharp(ref).resize(280,370,{fit:'contain',background:'#fff'}).png().toBuffer(),left:n*300+10,top:35});
    boards.reference.push({input:await sharp(complete).resize(280,452,{kernel:'nearest'}).png().toBuffer(),left:n*300+10,top:430});
    captions.push(`<text x="${n*300+18}" y="23">${escapeXml(c.name)} · ${escapeXml(profile.label)}</text>`);
  }
  for(const [name,cells]of Object.entries(boards)){
    const height=name==='comparison'?1030:name==='reference'?910:520;
    const width=rendered.length*300;
    await atomicWrite(path.join(previewRoot,`${name}.png`),await sharp({create:{width,height,channels:4,background:name==='dark'?'#292337':'#f0edf4'}}).composite([...cells,{input:label(width,height,captions.join(''))}]).png().toBuffer());
  }
  const bodyComparison=[{input:await sharp(defaultAfter).resize(280,452,{kernel:'nearest'}).png().toBuffer(),left:10,top:40},...boards.body.map(cell=>({...cell,left:cell.left+300}))];
  const bodyWidth=(rendered.length+1)*300;
  await atomicWrite(path.join(previewRoot,'body-default-comparison.png'),await sharp({create:{width:bodyWidth,height:520,channels:4,background:'#f0edf4'}}).composite([...bodyComparison,{input:label(bodyWidth,520,`<text x="18" y="23">原版 default · 比例基准</text>${rendered.map(({profile:p},n)=>`<text x="${(n+1)*300+18}" y="23">${escapeXml(p.id.toUpperCase())} · 专属素体</text>`).join('')}`)}]).png().toBuffer());
  const strip=[await sharp(defaultAfter).resize(280,452,{kernel:'nearest'}).png().toBuffer(),...boards.light.map(cell=>cell.input)];
  const stripColumns=Math.min(7,strip.length), stripWidth=stripColumns*300, stripHeight=Math.ceil(strip.length/stripColumns)*510;
  const stripNames=['原版 default',...rendered.map(({profile})=>manifest.characters.find(({id})=>id===profile.id).name)];
  const stripCells=strip.map((input,n)=>({input,left:n%stripColumns*300+10,top:Math.floor(n/stripColumns)*510+40}));
  const stripLabels=stripNames.map((name,n)=>`<text x="${n%stripColumns*300+18}" y="${Math.floor(n/stripColumns)*510+24}">${escapeXml(name)}</text>`).join('');
  const stripPng=await sharp({create:{width:stripWidth,height:stripHeight,channels:4,background:'#f0edf4'}}).composite([...stripCells,{input:label(stripWidth,stripHeight,stripLabels)}]).png().toBuffer();
  await atomicWrite(path.join(publicRoot,'assets-classic','default-comparison.png'),stripPng);
  }
  await atomicWrite(manifestFile,JSON.stringify(manifest,null,2));
  await atomicWrite(path.join(previewRoot,'report.json'),JSON.stringify(report,null,2));
  if(!partial)await writeGallery(rendered);
  return report;
}

async function writeGallery(rendered){
  const cards=rendered.map(({profile})=>{
    const {id,label:pose,analysis}=profile;
    const refUrl=path.relative(previewRoot,path.resolve(root,'../../ai-reference',id,'standard.jpg')).split(path.sep).join('/');
    return `<section id="${id}" class="character"><header><span>◆ ${escapeXml(id.toUpperCase())}</span><small>${escapeXml(pose)}</small></header><div class="study"><figure class="reference"><img src="${escapeXml(refUrl)}" alt="标准比例立绘"><figcaption>标准比例立绘 · pose reference</figcaption></figure>${[['01-body','专属素体'],['02-clothes','衣装与体态'],['03-hair','发型与刘海'],['04-complete','配件与完整形象']].map(([stage,title])=>`<figure class="pixel"><a href="${id}/${stage}-design.svg"><img src="${id}/${stage}.png" alt="${escapeXml(title)}"></a><figcaption>${title} <a href="${id}/${stage}-design.svg">SVG ↗</a></figcaption></figure>`).join('')}</div><div class="observations"><p><b>动作与重心</b> ${escapeXml(analysis.pose)}</p><p><b>经典画风依据</b> ${escapeXml(analysis.classic)}</p><p><b>分块构建</b> ${escapeXml(analysis.construction)}</p><a href="${id}/notes.md">逐人分析</a> · <a href="${id}/character-4x-dark.png">深色背景</a> · <a href="${id}/hands-8x.png">手部 8×</a> · <a href="${id}/construction.png">阶段总览</a></div></section>`;
  }).join('');
  const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AI SHOW · CLASSIC REMAKE ATELIER</title><style>*{box-sizing:border-box}body{margin:0;background:#e9e6ef;color:#393148;font:14px/1.65 system-ui,'Microsoft YaHei',sans-serif}main{max-width:1600px;margin:auto;padding:36px 26px}.eyebrow{font-size:11px;letter-spacing:3px;color:#786493}h1{font-size:30px;letter-spacing:-1px;margin:7px 0}nav{display:flex;gap:7px;flex-wrap:wrap;margin:20px 0 26px}a{color:#66518d}nav a{background:#faf8ff;border:1px solid #beb2d1;padding:5px 16px;text-decoration:none;box-shadow:inset 1px 1px white,2px 2px #d2cbdc}.intro{max-width:850px;color:#756983}.character{margin:25px 0 40px;border:1px solid #a397b7;background:#fcfbff;box-shadow:3px 3px #cbc1d8;scroll-margin-top:16px}.character header{display:flex;justify-content:space-between;color:white;background:linear-gradient(90deg,#76638e,#aba0c0);padding:8px 15px;letter-spacing:1px}.character small{letter-spacing:0}.study{display:grid;grid-template-columns:1.2fr repeat(4,1fr);padding:18px 10px 5px;gap:5px;background:#f4f1f8}figure{margin:0;text-align:center;min-width:0}figure img{height:auto;width:100%;max-width:280px;aspect-ratio:140/226;object-fit:contain}.pixel img{image-rendering:pixelated}.reference img{background:white}figcaption{font-size:12px;color:#766785;margin:10px 0}figcaption a{font-size:10px;padding-left:8px}.observations{padding:12px 22px 20px;font-size:13px}.observations b{color:#78638f;margin-right:10px}.observations p{margin:7px 0}.foot{font-size:12px;color:#807189}@media(max-width:800px){main{padding:20px 10px}.study{grid-template-columns:repeat(2,1fr)}.reference{grid-column:1/-1}.reference img{max-height:330px}h1{font-size:24px}}</style><main><div class="eyebrow">140 × 226 · BODY FIRST · SEVEN INDIVIDUAL STUDIES</div><h1>AI SHOW / 经典重制工坊</h1><p class="intro">用经典 QQ 秀 default 的身体语言，重新摆出每位模型娘的立绘动作。先看无发型和长裙遮挡的素体，再逐步核对服装、发束和配件；点击每张阶段图可打开可编辑 SVG。</p><nav>${rendered.map(({profile:p})=>`<a href="#${p.id}">${escapeXml(p.id.toUpperCase())}</a>`).join('')}</nav>${cards}<p class="foot">原始 default 与标准立绘保持原样。本页为本地同人创作过程；新角色姿态单独绘制，混穿继续保留现有适配边界。<a href="report.json">产物与核查记录</a></p></main></html>`;
  await atomicWrite(path.join(previewRoot,'index.html'),html);
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const requested=process.argv.slice(2).filter(arg=>!arg.startsWith('--'));
  const renderRootArg=process.argv.slice(2).find(arg=>arg.startsWith('--render-root='));
  const renderRoot=renderRootArg?path.resolve(root,renderRootArg.slice('--render-root='.length)):null;
  if(renderRoot&&!renderRoot.startsWith(path.join(root,'ai-workspace/previews')+path.sep))throw new Error('Render output must remain inside project previews');
  const selected=requested.length?requested:ids;
  if(selected.some(id=>!ids.includes(id)))throw new Error('Unknown classic character');
  if(new Set(selected).size!==selected.length)throw new Error('Duplicate classic character');
  if(process.argv.includes('--apply')&&process.argv.includes('--apply-selected'))throw new Error('Choose one apply mode');
  if(process.argv.includes('--apply')&&(selected.length!==ids.length||ids.some(id=>!selected.includes(id))))throw new Error('Apply requires all independently completed characters');
  if(process.argv.includes('--apply-selected')&&(!requested.length||selected.length===ids.length))throw new Error('Selected apply requires explicitly naming a proper subset');
  const rendered=[];
  for(const id of selected){const{remake}=await import(pathToFileURL(path.join(root,'tools/classic-remake',`${id}.mjs`)));rendered.push(await renderRemake(remake,renderRoot?{directory:path.join(renderRoot,id)}:{}));}
  const report=process.argv.includes('--apply')||process.argv.includes('--apply-selected')?await applyRemakes(rendered,{partial:process.argv.includes('--apply-selected')}):{previewOnly:true,characters:selected};
  console.log(JSON.stringify(report));
}

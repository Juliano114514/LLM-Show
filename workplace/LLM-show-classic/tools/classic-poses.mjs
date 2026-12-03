import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { sharp, toPixelSvg, svgDocument, alphaBox } from './pixel-svg.mjs';
import { poseTopLayers } from './classic-pose-tops.mjs';
import { poseLegs, poseSkirt, CLASSIC_STANCES } from './classic-pose-lower.mjs';
import { resolveClassicLayers } from '../../frontend/classic/src/classic-layers.mjs';
import { buildSoftFoxEars } from './classic-fox-ears.mjs';
import { refineClassicDesign, refineClassicPose } from './classic-refinements.mjs';

const arm = (shoulder, elbow, wrist, hand, detail={}) => ({ shoulder, elbow, wrist, hand, ...detail });
// Left and right always mean the viewer's left and right. The face and neck
// remain on the classic base; only the articulated clothing/body parts move.
export const CLASSIC_POSES = [
  { id:'gpt', label:'抚胸托云', hipShift:-1.4, reference:'gpt/normal-zipzippipe-pixiv-148186519-p03.jpg',
    left:arm([57,98],[54,114],[65,101],'collar'), right:arm([82,97],[89,117],[105,111],'palm',{handAngle:-10}) },
  { id:'deepseek', label:'提裙托饭', hipShift:1.7, reference:'deepseek/normal-zipzippipe-pixiv-148186519-p00.jpg',
    left:arm([56,98],[49,115],[48,135],'grip'), right:arm([81,99],[94,115],[84,123],'support') },
  { id:'claude', label:'抱书提裙', hipShift:-1.8, reference:'claude/normal-zipzippipe-pixiv-148186519-p02.jpg',
    left:arm([57,98],[50,116],[59,111],'grip'), right:arm([82,99],[90,116],[89,135],'grip') },
  { id:'grok', label:'握斧错步', hipShift:2.2, reference:'grok/normal-zipzippipe-pixiv-148186519-p07.jpg',
    left:arm([56,98],[47,113],[37,119],'pole-grip'), right:arm([81,97],[93,115],[87,133],'grip') },
  { id:'qwen', label:'持扇提袋', hipShift:-.8, reference:'qwen/normal-zipzippipe-pixiv-148186519-p12.jpg',
    left:arm([56,99],[48,120],[54,110],'grip'), right:arm([81,98],[90,117],[95,134],'carry') },
  { id:'gemini', label:'点颊翘腿', hipShift:2.5, reference:'gemini/normal-zipzippipe-pixiv-148186519-p04.jpg',
    left:arm([58,98],[48,113],[59,91],'touch',{handAngle:25}), right:arm([81,99],[94,118],[106,106],'side-point',{handAngle:-4}) },
  { id:'glm', label:'点颊抱书', hipShift:-1.3, reference:'glm/normal-zipzippipe-pixiv-148186519-p06.jpg',
    left:arm([57,99],[51,117],[61,93],'touch',{handAngle:12}), right:arm([82,98],[85,122],[64,121],'book-hold') },
].map(refineClassicPose);
const CLASSIC_POSE_REFERENCES = [
  'top/default.gif','top/绑带白色背心.gif','top/薄荷绿露肩上衣.gif',
  'top/粉色百褶抹胸.gif','top/白色碎花背心.gif','top/学生白衫.gif',
  'outfit/绿色吊带长裙.gif','outfit/白色礼裙套装.gif','outfit/灵动开衩裙套装.gif',
  'bottom/default.gif','bottom/经典牛仔短裤.gif','bottom/粉色短裙皮靴.gif','bottom/黑色短裙白靴.gif',
];
const body = svg => svg.replace(/^[\s\S]*?<svg\b[^>]*>/,'').replace(/<\/svg>\s*$/,'');
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const blank = () => sharp({create:{width:140,height:226,channels:4,background:'#00000000'}});
const xml = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;');

function poseProp(sourceSvg, id, pose) {
  const prefix = `prop-${id}-${pose.id}`;
  const definitions = `<defs><g id="${prefix}">${body(sourceSvg)}</g></defs>`;
  let counter = 0;
  function move(anchor, target, scale=1, clip=null) {
    const clipId = `${prefix}-clip-${counter++}`;
    const inside = clip ? `<clipPath id="${clipId}"><path d="M${clip[0]} ${clip[1]}h${clip[2]}v${clip[3]}h-${clip[2]}Z"/></clipPath><g clip-path="url(#${clipId})"><use href="#${prefix}"/></g>` : `<use href="#${prefix}"/>`;
    return `<g transform="translate(${target[0]} ${target[1]}) scale(${scale}) translate(${-anchor[0]} ${-anchor[1]})">${inside}</g>`;
  }
  // Put props on the same wrist anchors as the sleeves. Small finger pixels
  // pass in front of book covers/axe shafts, making the grip unambiguous.
  function fingers(x,y,vertical=false,scale=.75) {
    return `<g transform="translate(${x} ${y})${vertical?' rotate(-12)':''} scale(${scale})" fill="#fbd3ac" stroke="#c98a58" stroke-width=".6"><path d="M-2.6-2.5Q-1.8-3.5-.8-2.7L2.2-2.6Q3.2-2.4 2.8-1.5L.2-1.1Q2.8-1.2 3.1-.2Q3.2.6 2 .8L.1 1Q2.6.9 2.8 1.8Q2.7 2.7 1 2.7L-2 2.5Q-3 .8-2.6-2.5Z"/><path d="M-1.6-1.7L1.7-1.8M-1.5.2L1.8 0M-1.3 1.8L1.4 1.8" fill="none" stroke="#e7ac78" stroke-width=".55"/><path d="M-1.7-2.2l1.8-.1" stroke="#ffe5c6" stroke-width=".6"/></g>`;
  }
  let artwork = '';
  if (id === 'gpt') artwork = move([120,126],[pose.right.wrist[0]+1,pose.right.wrist[1]-6],.82);
  if (id === 'deepseek') {
    const support=pose.right.hand==='support';
    const bowlAt=[pose.right.wrist[0]+(support?-1:1),pose.right.wrist[1]-2];
    artwork = move([24,135],bowlAt,.83,[0,100,44,45]) + move([119,128],[117,143],.83,[103,105,37,40]);
    if(support&&pose.id!=='deepseek')artwork+=fingers(bowlAt[0]+5,bowlAt[1]-2,false,.52);
  }
  if (id === 'claude') {
    const hand=pose.left.wrist[1]>=105?pose.left:pose.right;
    artwork = move([114,131],[hand.wrist[0]-1,hand.wrist[1]],.88) + (pose.id==='claude'?'':fingers(hand.wrist[0],hand.wrist[1],true));
  }
  if (id === 'grok') {
    const leftIsGrip=pose.left.wrist[0]<55&&pose.left.wrist[1]>110;
    const rightIsGrip=pose.right.wrist[0]>97&&pose.right.wrist[1]>=102;
    const hand=leftIsGrip?pose.left:rightIsGrip?pose.right:null;
    // A cheek-touching hand cannot hold a long pole across the face. In such
    // mixed looks, show it beside the character as a separate accessory.
    const [x,y]=hand?hand.wrist:[115,131];
    // Separate the axe head from its old short handle: the standard drawing
    // carries a tall polearm with its blades alongside the head, not the waist.
    const headY=Math.min(68,y-38),tipY=214;
    artwork=`<path d="M${x} ${headY-10}V${tipY-5}" fill="none" stroke="#392938" stroke-width="2.4"/><path d="M${x-.4} ${headY-10}V${tipY-6}" fill="none" stroke="#d8b66c" stroke-width=".8"/>`+
      move([122,112],[x,headY],1.1,[102,94,38,33])+
      [headY+19,y+9,191,204].map(at=>`<path d="M${x-1.5} ${at}h3v2h-3Z" fill="#c49b58"/>`).join('')+
      `<path d="M${x-1.5} ${tipY-6}l1.5 7 2-7Z" fill="#c49b58" stroke="#45312d" stroke-width=".6"/>`+(hand&&hand.hand!=='pole-grip'?fingers(x,y):'');
  }
  if (id === 'qwen') {
    const hand=pose.left.wrist[1]<107&&pose.left.wrist[0]>55?pose.right:pose.left;
    artwork = move([28,128],hand.wrist,.92,[8,93,38,64]) + move([108,130],pose.right.wrist,.85,[101,124,32,53]) + (pose.id==='qwen'?'':fingers(...hand.wrist));
  }
  if (id === 'gemini') artwork = move([120,112],[pose.right.wrist[0]+12,pose.right.wrist[1]-6],.8,[103,95,37,43]) + move([20,96],[24,95],.9,[5,80,29,42]);
  if (id === 'glm') {
    // The supporting hand sits beneath the book. In the standard GLM gesture
    // its other hand stays at the cheek; the book must not cover that wrist.
    const at = pose.id==='glm' ? [70,124] : [pose.right.wrist[0],pose.right.wrist[1]];
    artwork = move([122,145],at,.78) + (pose.id==='glm'?'':fingers(at[0]+5,at[1]-2,false,.6));
  }
  return svgDocument(definitions+artwork,`${id} · ${pose.label} · wrist-aligned classic prop`);
}

async function protectedHashes(outputRoot, ids) {
  const results = {};
  for (const id of ['base',...ids]) {
    for (const name of await fs.readdir(path.join(outputRoot,id))) {
      if (!/\.(svg|png|gif)$/.test(name)) continue;
      if (id!=='base' && !/^(face|hair|headwear|background|back)([.-]|$)/.test(name)) continue;
      results[`${id}/${name}`] = hash(await fs.readFile(path.join(outputRoot,id,name)));
    }
  }
  return results;
}

export async function buildClassicPoses({root,manifest,fresh=false}) {
  const outputRoot = path.join(root,'ai-workspace/runtime/assets-classic');
  const previewRoot = path.join(root,'ai-workspace/previews/classic');
  const beforeRoot = path.join(previewRoot,'pose-before');
  const ids = manifest.characters.map(c=>c.id);
  const local = url => path.join(root,'ai-workspace/runtime',url);
  const url = (id,name) => `/assets-classic/${id}/${name}`;
  await fs.mkdir(beforeRoot,{recursive:true});
  const protectedBefore = await protectedHashes(outputRoot,ids);
  const roleBeforeRoot=path.join(previewRoot,'pose-role-before');
  await fs.mkdir(roleBeforeRoot,{recursive:true});
  const roleBaselinePath=path.join(roleBeforeRoot,'protected-hashes.json');
  let roleBaseline;
  try { roleBaseline=JSON.parse(await fs.readFile(roleBaselinePath,'utf8')); }
  catch(error) { if(error.code!=='ENOENT')throw error;roleBaseline=protectedBefore;await fs.writeFile(roleBaselinePath,JSON.stringify(roleBaseline,null,2)); }
  for(const name of ['headwear.svg','headwear.png','headwear-design.svg']) {
    try { await fs.copyFile(path.join(outputRoot,'glm',name),path.join(roleBeforeRoot,`glm-${name}`),fs.constants.COPYFILE_EXCL); }
    catch(error) { if(!['EEXIST','ENOENT'].includes(error.code))throw error; }
  }
  const softFoxEars=await buildSoftFoxEars({sharp,outputRoot,toPixelSvg,fresh});
  for (const c of manifest.characters) {
    await fs.mkdir(path.join(beforeRoot,c.id),{recursive:true});
    // Only the comparison image is consumed below. Standing sources are kept
    // under runtime standing/; do not recreate retired pre-18:00 SVG backups.
    for (const name of ['preview.png']) {
      const destination = path.join(beforeRoot,c.id,name);
      try { await fs.copyFile(path.join(outputRoot,c.id,name),destination,fs.constants.COPYFILE_EXCL); }
      catch (error) { if(error.code!=='EEXIST')throw error; }
    }
  }
  const posedSlots = ['top','bottom','legs','prop'];
  let generated=0;
  for (const item of manifest.items.filter(i=>posedSlots.includes(i.slot))) {
    const id = item.characterId;
    const sourceSvg = await fs.readFile(local(!fresh&&item.defaultVariant?.svg||item.svg),'utf8');
    // Persist the original pose separately. It is still selected when wearing
    // the default top, and is the stable input for repeated pose-only rebuilds.
    const standing = `standing/${item.slot}`;
    if (id!=='base') {
      await fs.mkdir(path.join(outputRoot,id,'standing'),{recursive:true});
      await fs.writeFile(path.join(outputRoot,id,`${standing}.svg`),sourceSvg);
      const originalPng=local(!fresh&&item.defaultVariant?.src||item.src),standingPng=path.join(outputRoot,id,`${standing}.png`);
      if(path.resolve(originalPng)!==path.resolve(standingPng))await fs.copyFile(originalPng,standingPng);
      item.defaultVariant = {src:url(id,`${standing}.png`),svg:url(id,`${standing}.svg`)};
    } else item.defaultVariant = {src:item.src,svg:item.svg};
    const propSource = item.slot==='prop' ? await fs.readFile(path.join(outputRoot,id,'prop-design.svg'),'utf8') : null;
    item.poseVariants = {};
    for (const pose of CLASSIC_POSES) {
      const folder = path.join(outputRoot,id,'poses',pose.id);
      await fs.mkdir(folder,{recursive:true});
      const write = async (name,design) => {
        design=refineClassicDesign(id,name,design,pose.id);
        const png = await sharp(Buffer.from(design)).resize(140,226).png().toBuffer();
        const svg = await toPixelSvg(png,{title:`${id} ${name} · ${pose.label} · 140×226`});
        await fs.writeFile(path.join(folder,`${name}-design.svg`),design);
        await fs.writeFile(path.join(folder,`${name}.svg`),svg);
        await fs.writeFile(path.join(folder,`${name}.png`),png);
        generated++;
        return {src:url(id,`poses/${pose.id}/${name}.png`),svg:url(id,`poses/${pose.id}/${name}.svg`)};
      };
      let variant;
      if(item.slot==='top') {
        const {bodySvg,frontSvg} = poseTopLayers(sourceSvg,id,pose);
        const back = await write('top-body',bodySvg), front = await write('top-arms',frontSvg);
        const top = await blank().composite([{input:local(back.src)},{input:local(front.src)}]).png().toBuffer();
        const combined = await write('top',await toPixelSvg(top));
        variant = {...combined,layers:[{...back,z:50},{...front,z:85}]};
      } else {
        const design = item.slot==='legs' ? poseLegs(sourceSvg,id,pose) : item.slot==='bottom' ? poseSkirt(sourceSvg,id,pose) : poseProp(propSource,id,pose);
        variant = await write(item.slot,design);
        if(item.slot==='prop'&&id===pose.id&&['claude','grok','glm'].includes(id))variant.z=82;
      }
      item.poseVariants[pose.id] = variant;
    }
    if (item.slot==='top') item.poseId=id==='base'?'default':id;
    if (id!=='base') {
      const own = item.poseVariants[id];
      item.src=own.src; item.svg=own.svg;
      if(own.layers)item.layers=own.layers;
      else delete item.layers;
      item.description=`${item.name} · ${CLASSIC_POSES.find(p=>p.id===id).label} · 姿势随上装适配 · 140×226 可编辑像素 SVG`;
    }
  }
  manifest.poseFamily='classic-refined-anatomy-v4';
  manifest.artwork='Seven independently refined classic pixel characters with fuller continuous curved arms, tapered wrists and distinct natural palms';
  manifest.poses=CLASSIC_POSES.map(({id,label,reference})=>({id,label,reference:`ai-girls-atlas/assets/zipzippipe/${reference}`}));
  for (const item of manifest.items) item.poseFamily = item.characterId==='base'?'default-standing-v1':manifest.poseFamily;
  const compose = async (selection,scene=false) => blank().composite(resolveClassicLayers(manifest,selection,{excludeSlots:scene?[]:['background']}).map(l=>({input:local(l.src)}))).png().toBuffer();
  const newCells=[],beforeAfter=[],referenceCells=[],darkCells=[],labels=[];
  for (const [n,c] of manifest.characters.entries()) {
    const pose=CLASSIC_POSES.find(p=>p.id===c.id);
    const current=await compose(c.preset),scene=await compose(c.preset,true);
    await fs.writeFile(path.join(outputRoot,c.id,'preview.png'),current);
    await sharp(current).extract({left:43,top:42,width:53,height:50}).resize(106,100,{kernel:'nearest'}).png().toFile(path.join(outputRoot,c.id,'portrait.png'));
    for(const [name,png] of [['transparent',current],['scene',scene]])await sharp(png).resize(420,678,{kernel:'nearest'}).png().toFile(path.join(previewRoot,`${c.id}-${name}-3x.png`));
    const enlarged=await sharp(current).resize(280,452,{kernel:'nearest'}).png().toBuffer();
    newCells.push({input:current,left:n*140,top:0});
    darkCells.push({input:enlarged,left:n*300+10,top:54});
    beforeAfter.push({input:await sharp(path.join(beforeRoot,c.id,'preview.png')).resize(280,452,{kernel:'nearest'}).png().toBuffer(),left:n*300+10,top:48});
    beforeAfter.push({input:enlarged,left:n*300+10,top:552});
    referenceCells.push({input:await sharp(path.resolve(root,'../../ai-girls-atlas/assets/zipzippipe',pose.reference)).resize(280,340,{fit:'contain',background:'#fff'}).png().toBuffer(),left:n*300+10,top:42});
    referenceCells.push({input:enlarged,left:n*300+10,top:432});
    labels.push(`<text x="${n*300+150}" y="26">${xml(c.name)} · ${pose.label}</text>`);
    for(const item of manifest.items.filter(i=>i.characterId===c.id&&posedSlots.includes(i.slot))){const b=await alphaBox(local(item.src));if(b)item.thumbnailCrop={left:Math.max(0,b[0]-3),top:Math.max(0,b[1]-3),width:Math.min(140,b[2]+3)-Math.max(0,b[0]-3),height:Math.min(226,b[3]+3)-Math.max(0,b[1]-3)};}
  }
  const labelSvg=(height,color='#54465f',extra='')=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="2100" height="${height}"><g font-family="Microsoft YaHei,sans-serif" text-anchor="middle" font-size="15" fill="${color}">${labels.join('')}${extra}</g></svg>`);
  await sharp({create:{width:980,height:226,channels:4,background:'#00000000'}}).composite(newCells).png().toFile(path.join(previewRoot,'poses-native.png'));
  for(const [name,background,color] of [['light','#eeeaf2','#54465f'],['dark','#27243c','#e8dfef']])await sharp({create:{width:2100,height:530,channels:4,background}}).composite([...darkCells,{input:labelSvg(530,color)}]).png().toFile(path.join(previewRoot,`poses-${name}.png`));
  const firstPass=path.join(previewRoot,'pose-first-pass/poses-light.png');
  try {
    await fs.access(firstPass);
    const current=await fs.readFile(path.join(previewRoot,'poses-light.png'));
    const titles=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="2100" height="1120"><g font-family="Microsoft YaHei,sans-serif" font-size="18" fill="#54465f"><text x="20" y="26">上一轮 · 关节折线与固定重心</text><text x="20" y="586">本轮 · 参考经典素体的肩腕弧线、柔和膝踝与重心</text></g></svg>');
    await sharp({create:{width:2100,height:1120,channels:4,background:'#eeeaf2'}}).composite([{input:firstPass,left:0,top:30},{input:current,left:0,top:590},{input:titles}]).png().toFile(path.join(previewRoot,'poses-relaxed-comparison.png'));
  } catch(error) { if(error.code!=='ENOENT')throw error; }
  const roleBefore=path.join(roleBeforeRoot,'poses-light.png');
  try {
    await fs.access(roleBefore);
    const titles=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="2100" height="1120"><g font-family="Microsoft YaHei,sans-serif" font-size="18" fill="#54465f"><text x="20" y="26">角色逐一复核前</text><text x="20" y="586">角色逐一复核后 · 手腕、长袖、腿部衔接与独立手势</text></g></svg>');
    await sharp({create:{width:2100,height:1120,channels:4,background:'#eeeaf2'}}).composite([{input:roleBefore,left:0,top:30},{input:path.join(previewRoot,'poses-light.png'),left:0,top:590},{input:titles}]).png().toFile(path.join(previewRoot,'poses-role-review-comparison.png'));
  } catch(error) { if(error.code!=='ENOENT')throw error; }
  const gestureIds=['gpt','deepseek','gemini'],gestureCopy=['捻领抚胸 · 低开横掌托云','低位提裙 · 胸前内收托碗','指尖点颊 · 外展侧指抬腿'],gestureCells=[];
  for(const [n,id] of gestureIds.entries())gestureCells.push({input:await sharp(path.join(outputRoot,id,'preview.png')).extract({left:20,top:37,width:105,height:112}).resize(315,336,{kernel:'nearest'}).png().toBuffer(),left:n*355+20,top:50});
  const gestureTitles=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1065" height="425"><g font-family="Microsoft YaHei,sans-serif" text-anchor="middle" fill="#54465f">${gestureIds.map((id,n)=>`<text x="${n*355+177}" y="27" font-size="18">${manifest.characters.find(c=>c.id===id).name}</text><text x="${n*355+177}" y="410" font-size="14">${gestureCopy[n]}</text>`).join('')}</g></svg>`);
  await sharp({create:{width:1065,height:425,channels:4,background:'#eeeaf2'}}).composite([...gestureCells,{input:gestureTitles}]).png().toFile(path.join(previewRoot,'gestures-gpt-deepseek-gemini.png'));
  const rowLabels=manifest.characters.map((c,n)=>`<text x="${n*300+150}" y="531" font-size="13">标准动作适配 · ${CLASSIC_POSES.find(p=>p.id===c.id).label}</text>`).join('');
  await sharp({create:{width:2100,height:1020,channels:4,background:'#eeeaf2'}}).composite([...beforeAfter,{input:labelSvg(1020,'#54465f',rowLabels)}]).png().toFile(path.join(previewRoot,'poses-before-after.png'));
  const referenceBoard=await sharp({create:{width:2100,height:910,channels:4,background:'#eeeaf2'}}).composite([...referenceCells,{input:labelSvg(910)}]).png().toBuffer();
  await fs.writeFile(path.join(previewRoot,'poses-standard-comparison.png'),referenceBoard);
  await fs.writeFile(path.join(previewRoot,'standard-reference-comparison.png'),referenceBoard);
  const profiles=[{id:'base',name:'原版 default',preset:manifest.basePreset},...manifest.characters];
  for(const scene of [false,true]) {
    const cells=[];
    for(const [n,c] of profiles.entries())cells.push({input:await sharp(await compose(c.preset,scene)).resize(280,452,{kernel:'nearest'}).png().toBuffer(),left:n*300+10,top:48});
    const titles=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="520"><g font-family="Microsoft YaHei,sans-serif" text-anchor="middle" font-size="15" fill="#54465f">${profiles.map((c,n)=>`<text x="${n*300+150}" y="28">${xml(c.name)}</text>`).join('')}</g></svg>`);
    const board=await sharp({create:{width:2400,height:520,channels:4,background:'#eeeaf2'}}).composite([...cells,{input:titles}]).png().toBuffer();
    await fs.writeFile(path.join(previewRoot,`default-and-seven-${scene?'scenes':'plain'}.png`),board);
    if(!scene)await fs.writeFile(path.join(outputRoot,'default-comparison.png'),board);
  }
  // Each row holds one top/pose; columns cover all seven lower-body materials
  // plus default. This is a contact sheet, not an assertion about external items.
  const mixed=[],mixLabels=[];
  for(const [row,c] of manifest.characters.entries())for(const [col,donor] of ['base',...ids].entries()) {
    const selection={...c.preset,bottom:`${donor}-bottom`,legs:`${donor}-legs`,prop:donor==='base'?null:`${donor}-prop`};
    mixed.push({input:await compose(selection),left:col*150+5,top:row*252+22});
    mixLabels.push(`<text x="${col*150+75}" y="${row*252+14}">${xml(c.name)} × ${donor}</text>`);
  }
  const mixTitles=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1764"><g font-family="Microsoft YaHei,sans-serif" text-anchor="middle" font-size="10" fill="#54465f">${mixLabels.join('')}</g></svg>`);
  await sharp({create:{width:1200,height:1764,channels:4,background:'#eeeaf2'}}).composite([...mixed,{input:mixTitles}]).png().toFile(path.join(previewRoot,'poses-mixing-grid.png'));
  // Old default assets and approved head/face/background files are immutable.
  const protectedAfter = await protectedHashes(outputRoot,ids);
  const changedProtectedFiles=[...new Set([...Object.keys(protectedBefore),...Object.keys(protectedAfter)])].filter(key=>protectedBefore[key]!==protectedAfter[key]);
  const approvedEarFiles=new Set(softFoxEars.files);
  const unexpectedProtectedChanges=changedProtectedFiles.filter(file=>!approvedEarFiles.has(file));
  if(unexpectedProtectedChanges.length)throw new Error(`Pose pass changed protected assets: ${unexpectedProtectedChanges.join(', ')}`);
  const approvedAssetChanges=[...new Set([...Object.keys(roleBaseline),...Object.keys(protectedAfter)])].filter(key=>roleBaseline[key]!==protectedAfter[key]&&approvedEarFiles.has(key));
  const originalDefault=await blank().composite(['back-hair/default.gif','bottom/default.gif','top/default.gif','makeup/default.png','front-hair/default.gif'].map(file=>({input:path.resolve(root,'../../qq-show-classic',file)}))).ensureAlpha().raw().toBuffer();
  const currentDefault=await sharp(await compose(manifest.basePreset)).ensureAlpha().raw().toBuffer();
  let defaultPixelsChanged=0;
  for(let at=0;at<originalDefault.length;at+=4)if(!originalDefault.subarray(at,at+4).equals(currentDefault.subarray(at,at+4)))defaultPixelsChanged++;
  if(defaultPixelsChanged)throw new Error(`Original default composition changed ${defaultPixelsChanged} pixels`);
  const report={poseFamily:manifest.poseFamily,canvas:[140,226],generatedLayers:generated,mixedCompositions:56,defaultPixelsChanged,classicPoseReferences:CLASSIC_POSE_REFERENCES.map(file=>`qq-show-classic/${file}`),poses:CLASSIC_POSES.map(p=>({...p,stance:CLASSIC_STANCES[p.id]})),roleReviews:ids.map(id=>({id,scope:['wrist','sleeve','legs'],report:`ai-workspace/previews/classic/role-review/${id}/review.json`})),softFoxEars,protectedFileCount:Object.keys(protectedBefore).length,changedProtectedFiles,approvedAssetChanges,unexpectedProtectedChanges,protectedHashes:protectedAfter,compatibility:'Top controls the pose of the provided body variants. Head/face anchors remain fixed. Mixed prop/body silhouettes still need visual judgement; arbitrary external old items have not been adapted.',animation:'Character poses are static. Existing background animations remain separate.'};
  await fs.writeFile(path.join(previewRoot,'pose-report.json'),JSON.stringify(report,null,2));
  return report;
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
  const manifestPath=path.join(root,'ai-workspace/runtime/assets-classic/manifest.json');
  const manifest=JSON.parse(await fs.readFile(manifestPath,'utf8'));
  const report=await buildClassicPoses({root,manifest});
  await fs.writeFile(manifestPath,JSON.stringify(manifest,null,2));
  console.log(JSON.stringify({poseFamily:report.poseFamily,generatedLayers:report.generatedLayers,changedProtectedFiles:report.changedProtectedFiles}));
}

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {characters as chars,order,originals,wrap,strip,namespace,composeStanding} from './fashion-character.mjs';
import {applyStandardPose} from './fashion-poses.mjs';
import {refineCharacter} from './character-refinements.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const repo=path.dirname(root);
// Reuse the existing local tool dependency; no install or environment change.
const require=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'));
const sharp=require('sharp');
const W=140,H=226;
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const requireRefinements=process.argv.includes('--require-refinements');
const comparisonArg=process.argv.find(a=>a.startsWith('--comparison-baseline='));
const comparisonBaseline=comparisonArg?path.resolve(root,comparisonArg.slice('--comparison-baseline='.length)):null;
const sourceHashes=[];
const base={};
await fs.mkdir(path.join(root,'ai-workspace/resources/base'),{recursive:true});
for(const [item,layer] of originals){
  const rel=`qq-show-fashion/fashion/extracted/${item}-${layer}.swf/frames/1.svg`;
  const bytes=await fs.readFile(path.join(repo,'..',rel));
  sourceHashes.push({path:rel,sha256:sha(bytes)});
  const inner=namespace(strip(bytes.toString('utf8')),`base-${layer}`);
  base[layer]=inner;
  await fs.writeFile(path.join(root,'ai-workspace/resources/base',`${item}-${layer}.svg`),wrap(inner));
}
async function saveSvg(rel,inner){
  const target=path.join(root,rel), svg=wrap(inner);
  if(/<image\b|<script\b|<foreignObject\b|data:image\//i.test(svg))throw new Error(`Non-vector content in ${rel}`);
  await fs.mkdir(path.dirname(target),{recursive:true});
  await fs.writeFile(target,svg);
  const png=await sharp(Buffer.from(svg)).png().toBuffer();
  await fs.writeFile(target.replace(/\.svg$/,'.png'),png);
  return png;
}
const female=originals.map(([,n])=>base[n]).join('');
await saveSvg('ai-workspace/resources/base/female-base.svg',female);
const body=base['406']+base['436']+base['448'];
// This is the source mannequin for comparison. Final characters replace its
// entire body layer with newly authored necks, trunks and articulated limbs.
await saveSvg('ai-workspace/resources/base/body.svg',body);
await saveSvg('ai-workspace/resources/base/face.svg',base['450']+base['451']+base['465']);
await saveSvg('ai-workspace/resources/base/alignment.svg',`<g opacity=".38">${body+base['450']+base['451']}</g>`);
const slotNames=['背饰与尾','后发','身体与肢体','鞋袜','下装','上装','原脸型与鼻耳','眉眼与嘴','前发','头饰','手掌与手腕','道具','握持手指','点缀'];
const pngs=[],raws=[],report=[];
const generatedSourceKeys=new Set();
const beforeSvg=[];
for(const c of chars){
  const dir=path.join(root,'ai-workspace/drafts/assets',c.id);
  await fs.mkdir(dir,{recursive:true});
  const baseline=await composeStanding({t:c,base,repo});
  const standard=applyStandardPose(c.id,{pieces:baseline,base,t:c});
  beforeSvg.push(comparisonBaseline
    ?await fs.readFile(path.join(comparisonBaseline,'ai-workspace/drafts/assets',c.id,'character.svg'),'utf8')
    :wrap(order.map(key=>`<g id="layer-${key}">${namespace(standard.pieces[key],'before-'+c.id+'-'+key)}</g>`).join('')));
  const standingPass=await refineCharacter(c.id,{pieces:baseline,variant:'ai-workspace/drafts/standing',base,t:c,repo},{required:requireRefinements});
  const standardPass=await refineCharacter(c.id,{pieces:standard.pieces,variant:'standard',base,t:c,repo},{required:requireRefinements});
  const standing=standingPass.pieces,pieces=standardPass.pieces;
  for(const inner of [...Object.values(standing),...Object.values(pieces)])for(const match of inner.matchAll(/data-source="(\d+-\d+)\.swf"/g))generatedSourceKeys.add(match[1]);
  for(const source of standardPass.metadata?.sources||[])for(const match of source.matchAll(/(\d{7}-\d{3})/g))generatedSourceKeys.add(match[1]);
  const standingParts=Object.fromEntries(Object.entries(standing).map(([key,inner])=>[key,namespace(inner,'standing-'+c.id+'-'+key)]));
  for(const key of order)await saveSvg(`ai-workspace/drafts/standing/${c.id}/parts/${key}.svg`,standingParts[key]);
  const standingInner=order.map(key=>`<g id="layer-${key}">${standingParts[key]}</g>`).join('');
  await saveSvg(`ai-workspace/drafts/standing/${c.id}/character.svg`,standingInner);
  await sharp(Buffer.from(wrap(standingInner)),{density:216}).png().toFile(path.join(root,'ai-workspace/drafts/standing',c.id,'character-vector-3x.png'));
  const parts=Object.fromEntries(Object.entries(pieces).map(([key,inner])=>[key,namespace(inner,c.id+'-'+key)]));
  for(const key of order) await saveSvg(`ai-workspace/drafts/assets/${c.id}/parts/${key}.svg`,parts[key]);
  const inner=order.map(key=>`<g id="layer-${key}">${parts[key]}</g>`).join('');
  const png=await saveSvg(`ai-workspace/drafts/assets/${c.id}/character.svg`,inner);
  // Both 3× filenames render the vector directly; neither enlarges the native PNG.
  const vector3x=await sharp(Buffer.from(wrap(inner)),{density:216}).png().toBuffer();
  await fs.writeFile(path.join(dir,'character-3x.png'),vector3x);
  await fs.writeFile(path.join(dir,'character-vector-3x.png'),vector3x);
  const raw=await sharp(png).ensureAlpha().raw().toBuffer();raws.push(raw);pngs.push(png);
  const bounds={left:W,top:H,right:0,bottom:0};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(raw[(y*W+x)*4+3]){bounds.left=Math.min(bounds.left,x);bounds.top=Math.min(bounds.top,y);bounds.right=Math.max(bounds.right,x+1);bounds.bottom=Math.max(bounds.bottom,y+1);}
  await fs.mkdir(path.join(root,'ai-workspace/resources/references'),{recursive:true});
  await fs.mkdir(path.join(root,'ai-workspace/drafts/classic'),{recursive:true});
  const reference=`ai-girls-atlas/assets/zipzippipe/${c.id}/normal-zipzippipe-pixiv-148186519-p${c.ref}.jpg`;
  await fs.copyFile(path.join(repo,reference),path.join(root,'ai-workspace/resources/references',`${c.id}.jpg`));
  await fs.copyFile(path.join(repo,`LLM-show-classic/results/archived/legacy-deliverables/classic-final/${c.id}/${c.id}-transparent.png`),path.join(root,'ai-workspace/drafts/classic',`${c.id}.png`));
  report.push({id:c.id,name:c.name,poseName:standard.name,headRotationDegrees:standard.headAngle,refinement:standardPass.metadata,refinementLayers:{standard:standardPass.changedLayers,standing:standingPass.changedLayers},reference,svg:`ai-workspace/drafts/assets/${c.id}/character.svg`,png:`ai-workspace/drafts/assets/${c.id}/character.png`,preview:`ai-workspace/drafts/assets/${c.id}/character-vector-3x.png`,standing:`ai-workspace/drafts/standing/${c.id}/character.svg`,layers:order,visibleBounds:bounds,sha256:sha(png),bytes:png.length,svgBytes:Buffer.byteLength(wrap(inner)),pathCount:(inner.match(/<path\b/g)||[]).length});
}
const characterPass={revision:'illustration-fashion-balance-5',completedCharacters:report.filter(c=>c.refinement).length,required:requireRefinements,comparisonBaseline:comparisonBaseline?path.relative(root,comparisonBaseline).split(path.sep).join('/'):null};
await fs.writeFile(path.join(root,'manifest.json'),JSON.stringify({canvas:[W,H],pose:'standard-illustration gesture variants at fashion proportions',variants:['standard','ai-workspace/drafts/standing'],characterPass,method:'Independently drawn neck, torso and limbs; no mannequin drawing underneath clothing. Per-character semantic SVG refinement; archive face geometry retained at scale 1',authoredBody:true,slots:order.map((id,i)=>({id,name:slotNames[i]})),characters:report.map(c=>({...c,parts:Object.fromEntries(order.map(key=>[key,`ai-workspace/drafts/assets/${c.id}/parts/${key}.svg`]))}))},null,2)+'\n');
await fs.mkdir(path.join(root,'ai-workspace/previews'),{recursive:true});
const label=(text,w=140)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="24"><text x="${w/2}" y="17" font-family="Arial" font-size="12" text-anchor="middle" fill="#5b536b">${text}</text></svg>`);
const labels=chars.map((c,i)=>({input:label(c.name),left:i*160+10,top:5}));
const native=await sharp({create:{width:1120,height:260,channels:4,background:'#eeeaf3'}}).composite([...labels,...pngs.map((png,i)=>({input:png,left:i*160+10,top:28}))]).png().toBuffer();
await fs.writeFile(path.join(root,'ai-workspace/previews/all-seven-native.png'),native);
const vectors=await Promise.all(chars.map(async(c,i)=>({input:await sharp(path.join(root,'ai-workspace/drafts/assets',c.id,'character.svg'),{density:144}).png().toBuffer(),left:i*320+20,top:55})));
await sharp({create:{width:2240,height:520,channels:4,background:'#eeeaf3'}}).composite([...vectors,...chars.map((c,i)=>({input:label(c.name,280),left:i*320+20,top:14}))]).png().toFile(path.join(root,'ai-workspace/previews/all-seven.png'));
await fs.mkdir(path.join(root,'ai-workspace/previews/character-pass'),{recursive:true});
const passPanels=[];
for(let i=0;i<chars.length;i++){
  const c=chars[i],before=await sharp(Buffer.from(beforeSvg[i]),{density:216}).png().toBuffer();
  const after=await fs.readFile(path.join(root,'ai-workspace/drafts/assets',c.id,'character-vector-3x.png'));
  const reference=await sharp(path.join(root,'ai-workspace/resources/references',c.id+'.jpg')).resize(320,678,{fit:'contain',background:'#fff'}).png().toBuffer();
  const headings=Buffer.from(`<svg width="1240" height="30"><text x="160" y="20" text-anchor="middle" font-family="Arial" font-size="14">${c.name} / REFERENCE</text><text x="550" y="20" text-anchor="middle" font-family="Arial" font-size="14">BEFORE</text><text x="1010" y="20" text-anchor="middle" font-family="Arial" font-size="14">CHARACTER PASS</text></svg>`);
  await sharp({create:{width:1240,height:728,channels:4,background:'#eeeaf3'}}).composite([{input:headings,left:0,top:5},{input:reference,left:0,top:40},{input:before,left:340,top:40},{input:after,left:800,top:40}]).png().toFile(path.join(root,'ai-workspace/previews/character-pass',c.id+'.png'));
  passPanels.push({input:label(c.name+' / BEFORE',280),left:i*320+20,top:14},{input:await sharp(before).resize(280,452).png().toBuffer(),left:i*320+20,top:55},
    {input:label(c.name+' / CHARACTER PASS',280),left:i*320+20,top:534},{input:await sharp(after).resize(280,452).png().toBuffer(),left:i*320+20,top:575});
}
await sharp({create:{width:2240,height:1040,channels:4,background:'#eeeaf3'}}).composite(passPanels).png().toFile(path.join(root,'ai-workspace/previews/character-pass-before-after.png'));
await fs.writeFile(path.join(root,'ai-workspace/previews/character-pass/manifest.json'),JSON.stringify(report.map(c=>({id:c.id,comparison:`${c.id}.png`,module:`tools/characters/${c.id}.mjs`,refinement:c.refinement,changedLayers:c.refinementLayers})),null,2)+'\n');
const panels=[];
for(let i=0;i<chars.length;i++){
  const c=chars[i];
  const reference=await sharp(path.join(root,'ai-workspace/resources/references',`${c.id}.jpg`)).resize(170,248,{fit:'contain',background:'#ffffff'}).png().toBuffer();
  panels.push({input:reference,left:i*190+10,top:30},{input:await sharp(path.join(root,'ai-workspace/drafts/classic',`${c.id}.png`)).resize(140,226).png().toBuffer(),left:i*190+25,top:292},{input:await sharp(path.join(root,'ai-workspace/drafts/assets',c.id,'character.svg'),{density:108}).resize(140,226).png().toBuffer(),left:i*190+25,top:552},{input:label(c.name,190),left:i*190,top:3});
}
await sharp({create:{width:1330,height:795,channels:4,background:'#eeeaf3'}}).composite(panels).png().toFile(path.join(root,'ai-workspace/previews/standard-classic-fashion.png'));
const posePanels=[];
for(let i=0;i<chars.length;i++){
  const c=chars[i];
  posePanels.push({input:await sharp(path.join(root,'ai-workspace/resources/references',`${c.id}.jpg`)).resize(170,248,{fit:'contain',background:'#fff'}).png().toBuffer(),left:i*190+10,top:30},
    {input:pngs[i],left:i*190+25,top:292},
    {input:await sharp(path.join(root,'ai-workspace/drafts/standing',c.id,'character.png')).png().toBuffer(),left:i*190+25,top:552},
    {input:label(c.name,190),left:i*190,top:3});
}
await sharp({create:{width:1330,height:795,channels:4,background:'#eeeaf3'}}).composite(posePanels).png().toFile(path.join(root,'ai-workspace/previews/standing-vs-standard.png'));
// Edge review: the same transparent export is shown against both backgrounds.
await sharp({create:{width:1120,height:520,channels:4,background:'#f6f3f8'}}).composite([{input:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="260"><path fill="#292736" d="M0 0H1120V260H0Z"/></svg>'),left:0,top:260},...pngs.flatMap((input,i)=>[{input,left:i*160+10,top:28},{input,left:i*160+10,top:288}])]).png().toFile(path.join(root,'ai-workspace/previews/light-dark.png'));
// Compare source SWF costume frames and the new characters at exactly 2×.
const sourceHead=base['450']+base['451']+base['465']+base['473']+base['469']+base['461']+base['482'];
const swfExamples=[];
for(const item of ['1023350','1023351']){
  const rel=`qq-show-fashion/fashion/extracted/${item}-421.swf/frames/1.svg`;
  const source=(await fs.readFile(path.join(repo,'..',rel),'utf8')).replace(/^[\s\S]*?<svg\b[^>]*>/,'').replace(/<\/svg>\s*$/,'');
  const svg=wrap(base['402']+namespace(source,`style-${item}`)+sourceHead);
  swfExamples.push({id:`SWF ${item} / 421`,svg});
}
const comparison=[{id:'FASHION DEFAULT',svg:wrap(female)},...swfExamples,...await Promise.all(chars.map(async c=>({id:c.name,svg:await fs.readFile(path.join(root,'ai-workspace/drafts/assets',c.id,'character.svg'),'utf8')})))];
const poseSources=[{id:'FASHION DEFAULT',svg:wrap(female)},...swfExamples];
for(const [item,layer] of [['1023352','421'],['1016674','421']]){
  const rel=`qq-show-fashion/fashion/extracted/${item}-${layer}.swf/frames/1.svg`;
  const source=(await fs.readFile(path.join(repo,'..',rel),'utf8')).replace(/^[\s\S]*?<svg\b[^>]*>/,'').replace(/<\/svg>\s*$/,'');
  const upper=item==='1016674'?base['436']+base['448']:'';
  poseSources.push({id:`SWF ${item} / ${layer}`,svg:wrap(base['402']+namespace(source,`pose-source-${item}`)+upper+sourceHead)});
}
const poseSourcePanels=[];
for(let i=0;i<poseSources.length;i++)poseSourcePanels.push({input:label(poseSources[i].id,300),left:i*300,top:7},{input:await sharp(Buffer.from(poseSources[i].svg),{density:144}).png().toBuffer(),left:i*300+10,top:35});
await sharp({create:{width:1500,height:500,channels:4,background:'#eeeaf3'}}).composite(poseSourcePanels).png().toFile(path.join(root,'ai-workspace/previews/swf-poses.png'));
const cellW=300,cellH=500,columns=5,items=[];
for(let i=0;i<comparison.length;i++){
  const x=(i%columns)*cellW,y=Math.floor(i/columns)*cellH;
  items.push({input:label(comparison[i].id,cellW),left:x,top:y+7},{input:await sharp(Buffer.from(comparison[i].svg),{density:144}).png().toBuffer(),left:x+10,top:y+35});
}
await sharp({create:{width:cellW*columns,height:cellH*2,channels:4,background:'#eeeaf3'}}).composite(items).png().toFile(path.join(root,'ai-workspace/previews/swf-comparison.png'));
// A separate head board makes jaw width, eye level and the native lash density reviewable.
const headItems=[];
for(let i=0;i<chars.length+1;i++){
  const svg=i===0?wrap(female):await fs.readFile(path.join(root,'ai-workspace/drafts/assets',chars[i-1].id,'character.svg'),'utf8');
  const crop=await sharp(Buffer.from(svg),{density:576}).extract({left:42*8,top:15*8,width:58*8,height:44*8}).png().toBuffer();
  headItems.push({input:label(i===0?'FASHION DEFAULT':chars[i-1].name,464),left:(i%4)*464,top:Math.floor(i/4)*385},{input:crop,left:(i%4)*464,top:Math.floor(i/4)*385+25});
}
await sharp({create:{width:1856,height:770,channels:4,background:'#eeeaf3'}}).composite(headItems).png().toFile(path.join(root,'ai-workspace/previews/face-comparison.png'));
for(const source of sourceHashes)if(sha(await fs.readFile(path.join(repo,source.path)))!==source.sha256)throw new Error('Original changed');
const archive=JSON.parse(await fs.readFile(path.join(repo,'../qq-show-fashion/fashion/manifest.json'),'utf8'));
const refs=new Set([...originals.map(([a,b])=>`${a}-${b}`),'1014731-482','1028247-482','1026875-482','1018224-469','1012245-469','1023350-421','1023351-421','1023352-421','1016674-421','1001072-442','1017839-421','1012663-421','1005959-415','1017705-488','1008601-488','1001634-476','1003589-415','1005950-415','1007171-415','1008264-415','1010944-415','1013161-415','1013420-415','1013650-415','1017707-415']);
for(const item of ['1014731','1028247','1026875','1026879'])for(const layer of ['402','482'])refs.add(`${item}-${layer}`);
for(const item of ['1016979','1017617','1017840'])refs.add(`${item}-421`);
for(const source of generatedSourceKeys)refs.add(source);
const swfSources=[];
for(const item of archive.items.filter(i=>refs.has(`${i.item_id}-${i.variant_code}`))){
  const swfPath=`qq-show-fashion/${item.file}`,bytes=await fs.readFile(path.join(repo,swfPath));
  const actual=sha(bytes);if(actual!==item.sha256)throw new Error(`Source SWF hash changed: ${swfPath}`);
  swfSources.push({path:swfPath,sha256:actual,signature:bytes.subarray(0,3).toString(),frame:`qq-show-fashion/${item.svg}`,canvas:[item.swf.stage_width,item.swf.stage_height],shapes:item.swf.shape_count,bitmaps:item.swf.bitmap_count});
}
await fs.writeFile(path.join(root,'asset-report.json'),JSON.stringify({canvas:[W,H],pose:'standard-illustration gestures plus standing comparison',characterPass,artwork:'Independently authored Bezier neck, torso, limbs and per-character clothing; archive face geometry retained at scale 1',animation:false,authoredBody:true,originalMannequinInCharacterBody:false,baseSources:sourceHashes,swfSources,sourceFilesUnchanged:true,faceScale:1,handReplacement:true,rasterTracing:false,characters:report},null,2)+'\n');
console.log(JSON.stringify({characters:chars.length,refinedCharacters:report.filter(c=>c.refinement).length,variants:2,partsPerVariant:chars.length*order.length,canvas:[W,H],sourceFilesUnchanged:true,output:root},null,2));

import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {sharp,toPixelSvg} from './pixel-svg.mjs';
import {buildHair} from './classic-hair.mjs';
import {buildClassicPoses} from './classic-poses.mjs';
import {CLASSIC_REFINEMENTS} from './classic-refinements.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const outputRoot=path.join(root,'ai-workspace/runtime/assets-classic');
const previewRoot=path.join(root,'ai-workspace/previews/classic');
const manifestPath=path.join(outputRoot,'manifest.json');
const manifest=JSON.parse(await fs.readFile(manifestPath,'utf8'));
const armsOnly=process.argv.includes('--arms-only');
const before=path.join(previewRoot,'refinement-v4','before');
await fs.mkdir(before,{recursive:true});
for(const character of manifest.characters){
  try{await fs.copyFile(path.join(outputRoot,character.id,'preview.png'),path.join(before,`${character.id}.png`),fs.constants.COPYFILE_EXCL);}
  catch(error){if(error.code!=='EEXIST')throw error;}
}
// Rebuild hair from its authored source so repeated refinement never stacks ink.
if(!armsOnly){
  await buildHair({sharp,classicRoot:path.resolve(root,'../../qq-show-classic'),outputRoot,toPixelSvg});
  for(const character of manifest.characters)for(const name of ['hair-back','hair-front','headwear']) {
    const svgPath=path.join(outputRoot,character.id,`${name}.svg`);
    await sharp(await fs.readFile(svgPath)).png().toFile(svgPath.replace(/\.svg$/,'.png'));
  }
}
const poses=await buildClassicPoses({root,manifest,fresh:false});
// The standing inputs remain separate. Top-level filenames now also show the
// current own-pose drawing instead of silently retaining a superseded version.
for(const item of manifest.items.filter(item=>item.characterId!=='base'&&item.poseVariants)) {
  const variant=item.poseVariants[item.characterId];
  for(const [ext,url] of [['svg',variant.svg],['png',variant.src]]) {
    await fs.copyFile(path.join(root,'ai-workspace/runtime',url),path.join(outputRoot,item.characterId,`${item.slot}.${ext}`));
  }
}
manifest.refinement={version:4,date:'2026-11-09',focus:armsOnly?'Continuous shoulder-elbow-wrist volumes and distinct palms':'Articulated silhouettes, grouped hair locks, tailored textiles and grounded feet',profiles:CLASSIC_REFINEMENTS.map(({id,notes})=>({id,notes}))};
await fs.writeFile(manifestPath,JSON.stringify(manifest,null,2));
const panels=[],details=[],previousDetails=[];
const changes=[];
for(const [n,character] of manifest.characters.entries()) {
  const current=path.join(outputRoot,character.id,'preview.png');
  const previous=path.join(before,`${character.id}.png`);
  const oldRaw=await sharp(previous).ensureAlpha().raw().toBuffer();
  const newRaw=await sharp(current).ensureAlpha().raw().toBuffer();
  let changedPixels=0;
  for(let p=0;p<newRaw.length;p+=4)if(!newRaw.subarray(p,p+4).equals(oldRaw.subarray(p,p+4)))changedPixels++;
  changes.push({id:character.id,changedPixels,sha256:createHash('sha256').update(newRaw).digest('hex')});
  panels.push({input:await sharp(previous).resize(280,452,{kernel:'nearest'}).png().toBuffer(),left:n*300+10,top:40});
  panels.push({input:await sharp(current).resize(280,452,{kernel:'nearest'}).png().toBuffer(),left:n*300+10,top:540});
  details.push({input:await sharp(current).extract({left:32,top:80,width:80,height:62}).resize(320,248,{kernel:'nearest'}).png().toBuffer(),left:n*330,top:35});
  if(armsOnly)previousDetails.push({input:await sharp(previous).extract({left:32,top:80,width:80,height:62}).resize(320,248,{kernel:'nearest'}).png().toBuffer(),left:n*330,top:35});
}
const labels=manifest.characters.map((c,n)=>`<text x="${n*300+150}" y="24">${c.name}</text>`).join('');
const title=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="2100" height="1010"><g font-family="Microsoft YaHei,sans-serif" font-size="16" text-anchor="middle" fill="#50475f">${labels}<text x="1050" y="520">${armsOnly?'V5 · articulated arm volumes and separate palms':'V5 · shoulder / elbow / wrist / palm / hair / fabric / feet'}</text></g></svg>`);
await sharp({create:{width:2100,height:1010,channels:4,background:'#eeeaf2'}}).composite([...panels,{input:title}]).png().toFile(path.join(previewRoot,armsOnly?'arms-before-after.png':'refinement-before-after.png'));
await sharp({create:{width:2310,height:290,channels:4,background:'#eeeaf2'}}).composite(details).png().toFile(path.join(previewRoot,armsOnly?'arms-hand-details.png':'refined-anatomy-details.png'));
if(armsOnly){
  const labels=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="2310" height="610"><g font-family="Microsoft YaHei,sans-serif" font-size="16" text-anchor="middle" fill="#50475f">${manifest.characters.map((c,n)=>`<text x="${n*330+160}" y="22">${c.name}</text>`).join('')}<text x="1155" y="313">V5: articulated sleeves and distinct palms (before above / after below)</text></g></svg>`);
  await sharp({create:{width:2310,height:610,channels:4,background:'#eeeaf2'}}).composite([...previousDetails,...details.map(cell=>({...cell,top:cell.top+290})),{input:labels}]).png().toFile(path.join(previewRoot,'arms-palms-before-after-closeup.png'));
}
await fs.writeFile(path.join(previewRoot,armsOnly?'arms-refinement-report.json':'refinement-report.json'),JSON.stringify({version:4,characters:changes,profiles:manifest.refinement.profiles,defaultPixelsChanged:poses.defaultPixelsChanged,generatedPoseLayers:poses.generatedLayers,mixedCompositions:poses.mixedCompositions},null,2));
console.log(JSON.stringify({characters:changes,defaultPixelsChanged:poses.defaultPixelsChanged,generatedPoseLayers:poses.generatedLayers}));

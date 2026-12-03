import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {sharp,toPixelSvg} from './pixel-svg.mjs';
import {buildHair} from './classic-hair.mjs';
import {CLASSIC_POSES} from './classic-poses.mjs';
import {poseTopLayers} from './classic-pose-tops.mjs';
import {poseLegs,poseSkirt} from './classic-pose-lower.mjs';
import {refineClassicDesign} from './classic-refinements.mjs';
import {resolveClassicLayers} from '../../frontend/classic/src/classic-layers.mjs';

// Isolated authoring preview: one character can be reviewed while the other
// character modules are being edited, without replacing any runtime asset.
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const manifest=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/runtime/assets-classic/manifest.json'),'utf8'));
const id=process.argv[2],character=manifest.characters.find(c=>c.id===id);
if(!character)throw new Error('Pass one of the classic character IDs.');
const directory=path.join(root,'ai-workspace/previews/classic/refinement-v4',id);
await fs.mkdir(directory,{recursive:true});
const pose=CLASSIC_POSES.find(p=>p.id===id);
const local=url=>path.join(root,'ai-workspace/runtime',url);
const readSource=slot=>fs.readFile(path.join(root,'ai-workspace/runtime/assets-classic',id,'standing',`${slot}.svg`),'utf8');
const top=poseTopLayers(await readSource('top'),id,pose);
const designs={
  'top-body':refineClassicDesign(id,'top-body',top.bodySvg,id),
  'top-arms':refineClassicDesign(id,'top-arms',top.frontSvg,id),
  bottom:refineClassicDesign(id,'bottom',poseSkirt(await readSource('bottom'),id,pose),id),
  legs:refineClassicDesign(id,'legs',poseLegs(await readSource('legs'),id,pose),id),
};
const hair=await buildHair({sharp,toPixelSvg,characters:[id],classicRoot:path.resolve(root,'../../qq-show-classic'),outputRoot:directory});
designs['hair-back']=hair[id].hairBack;
designs['hair-front']=hair[id].hairFront;
const pngs={};
for(const [slot,svg] of Object.entries(designs)){
  await fs.writeFile(path.join(directory,`${slot}-design.svg`),svg);
  pngs[slot]=await sharp(Buffer.from(svg)).png().toBuffer();
  await fs.writeFile(path.join(directory,`${slot}.png`),pngs[slot]);
}
const layers=resolveClassicLayers(manifest,character.preset,{excludeSlots:['background','effect']});
const composite=layers.map(layer=>{
  const name=path.basename(layer.src,'.png');
  return {input:pngs[name]||local(layer.src)};
});
const image=await sharp({create:{width:140,height:226,channels:4,background:'#00000000'}}).composite(composite).png().toBuffer();
await fs.writeFile(path.join(directory,'character.png'),image);
await sharp(image).resize(560,904,{kernel:'nearest'}).flatten({background:'#eeeaf2'}).png().toFile(path.join(directory,'character-4x.png'));
await sharp(image).extract({left:30,top:78,width:84,height:67}).resize(672,536,{kernel:'nearest'}).flatten({background:'#eeeaf2'}).png().toFile(path.join(directory,'arms-8x.png'));
await sharp(image).extract({left:38,top:150,width:66,height:67}).resize(396,402,{kernel:'nearest'}).flatten({background:'#eeeaf2'}).png().toFile(path.join(directory,'feet-6x.png'));
console.log(JSON.stringify({id,directory,files:['character.png','character-4x.png','arms-8x.png','feet-6x.png'],note:'Own-pose drawing; existing prop anchors and unchanged layers.'}));

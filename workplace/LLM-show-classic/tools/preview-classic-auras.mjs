import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {sharp} from './pixel-svg.mjs';
import {remakeAura} from './classic-remake-auras.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const directory=path.join(root,'ai-workspace/previews/classic/remake/aura-study');
await fs.mkdir(directory,{recursive:true});
const ids=['gpt','deepseek','claude','grok','qwen','gemini','glm'];
const cells=[],records=[];
for(const [index,id]of ids.entries()){
  const design=remakeAura(id),aura=await sharp(Buffer.from(design)).png().toBuffer();
  const figure=await fs.readFile(path.join(root,'ai-workspace/previews/classic/remake',id,'character.png'));
  const composite=await sharp({create:{width:140,height:226,channels:4,background:'#00000000'}}).composite([{input:aura},{input:figure}]).png().toBuffer();
  await fs.writeFile(path.join(directory,`${id}-aura-design.svg`),design);
  await fs.writeFile(path.join(directory,`${id}-aura.png`),aura);
  await fs.writeFile(path.join(directory,`${id}-with-figure.png`),composite);
  for(const [surface,background]of [['light','#eeeaf3'],['dark','#282435']]){
    await sharp(aura).resize(560,904,{kernel:'nearest'}).flatten({background}).png().toFile(path.join(directory,`${id}-aura-4x-${surface}.png`));
    await sharp(composite).resize(560,904,{kernel:'nearest'}).flatten({background}).png().toFile(path.join(directory,`${id}-with-figure-4x-${surface}.png`));
  }
  cells.push({input:await sharp(composite).resize(280,452,{kernel:'nearest'}).png().toBuffer(),left:index*300+10,top:40});
  records.push({id,auraHash:createHash('sha256').update(aura).digest('hex'),figurePreviewHash:createHash('sha256').update(figure).digest('hex'),formalScore:null});
}
const labels=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="2100" height="520"><g font-family="sans-serif" font-size="14" fill="#5b4e6a">${ids.map((id,i)=>`<text x="${i*300+16}" y="25">${id} · author preview, not applied</text>`).join('')}</g></svg>`);
await sharp({create:{width:2100,height:520,channels:4,background:'#eeeaf3'}}).composite([...cells,{input:labels}]).png().toFile(path.join(directory,'all.png'));
await fs.writeFile(path.join(directory,'source-record.json'),JSON.stringify({purpose:'Root aura authoring preview, not actual React acceptance evidence',records},null,2));
console.log(JSON.stringify({directory,characters:ids,applied:false}));

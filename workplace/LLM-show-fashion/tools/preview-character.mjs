import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {characters,order,readBase,composeStanding,namespace,wrap} from './fashion-character.mjs';
import {applyStandardPose} from './fashion-poses.mjs';
import {refineCharacter} from './character-refinements.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),repo=path.dirname(root);
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const id=process.argv[2],t=characters.find(c=>c.id===id);
if(!t)throw new Error('Specify gpt, deepseek, claude, grok, qwen, gemini or glm');
const base=await readBase(repo),standing=await composeStanding({t,base,repo});
const standard=applyStandardPose(id,{pieces:standing,base,t}).pieces;
const out=path.join(root,'ai-workspace/work/character-pass',id);await fs.mkdir(out,{recursive:true});
const svg=pieces=>wrap(order.map(key=>`<g id="layer-${key}">${namespace(pieces[key],id+'-'+key)}</g>`).join(''));
const previews=[];const summary=[];
for(const [variant,before] of [['standard',standard],['ai-workspace/drafts/standing',standing]]){
  const result=await refineCharacter(id,{pieces:before,variant,t,base,repo},{required:true});
  for(const [name,pieces] of [['before',before],['after',result.pieces]]){
    const text=svg(pieces);if(/<image\b|<script\b|<foreignObject\b|data:image\//i.test(text))throw new Error('Non-vector artwork');
    await fs.writeFile(path.join(out,`${variant}-${name}.svg`),text);
    await sharp(Buffer.from(text)).png().toFile(path.join(out,`${variant}-${name}.png`));
    const png=await sharp(Buffer.from(text),{density:216}).png().toBuffer();
    await fs.writeFile(path.join(out,`${variant}-${name}-3x.png`),png);
    if(variant==='standard')previews.push(png);
  }
  for(const key of result.changedLayers){
    await fs.mkdir(path.join(out,variant+'-parts'),{recursive:true});
    const text=wrap(namespace(result.pieces[key],id+'-'+key));
    await fs.writeFile(path.join(out,variant+'-parts',key+'.svg'),text);
    await sharp(Buffer.from(text),{density:216}).png().toFile(path.join(out,variant+'-parts',key+'-3x.png'));
  }
  summary.push({variant,changedLayers:result.changedLayers,refinement:result.metadata});
}
const ref=await sharp(path.join(root,'ai-workspace/resources/references',id+'.jpg')).resize(320,678,{fit:'contain',background:'#fff'}).png().toBuffer();
const label=Buffer.from(`<svg width="1240" height="30"><text x="160" y="20" text-anchor="middle" font-size="15">${t.name} / STANDARD REFERENCE</text><text x="550" y="20" text-anchor="middle" font-size="15">BEFORE</text><text x="1010" y="20" text-anchor="middle" font-size="15">CHARACTER REFINEMENT</text></svg>`);
await sharp({create:{width:1240,height:728,channels:4,background:'#eeeaf3'}}).composite([{input:label,left:0,top:5},{input:ref,left:0,top:40},{input:previews[0],left:340,top:40},{input:previews[1],left:800,top:40}]).png().toFile(path.join(out,'comparison.png'));
await fs.writeFile(path.join(out,'refinement-report.json'),JSON.stringify(summary,null,2)+'\n');
console.log(JSON.stringify({id,output:out,variants:summary.map(r=>({variant:r.variant,changedLayers:r.changedLayers}))},null,2));

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const out=path.join(root,'ai-workspace/workspace/gpt');
const prior=path.join(root,'results/R05/gpt');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const evidence={role:'gpt',style:'Fashion',round:'R06',status:'author_candidate_unscored',prior:'results/R05/gpt',sources:['ai-reference/gpt/standard.jpg','ai-reference/gpt/a-pose.png','results/R05/gpt/iteration-review.json'],changes:['The front curtain retains its complete native fold geometry but separates pearl face from lavender return with a lighter bounded paint range.','The standard left slit has a continuous cross-section with unequal folded returns from hip-side inner edge to the hem; existing leg opening, outer garment boundary and footwear stay in place.'],layers:[],anatomy:[],compatibility:[],commands:['node tools/remake/build.mjs gpt','node tools/remake/characters/gpt-compatibility.mjs','node tools/remake/characters/gpt-r06-author-evidence.mjs'],unresolved:['R05 mixed silver front-hair / native red-brown back-hair temple transition is unchanged.','R05 shoulder/chest turn, far-foot depth, sleeve length and fine hair/hem detail remain for later visual repair.','No artistic scores or formal sampling performed by the author.']};
for(const [folder,target]of [['parts','layers'],['anatomy-parts','anatomy']])for(const f of await fs.readdir(path.join(prior,folder))){
 if(!f.endsWith('.svg'))continue;
 const before=await fs.readFile(path.join(prior,folder,f)),after=await fs.readFile(path.join(out,folder,f));
 evidence[target].push({file:f,before:sha(before),after:sha(after),changed:sha(before)!==sha(after)});
}
for(const pose of await fs.readdir(path.join(prior,'compatibility'))){
 const folder=path.join(prior,'compatibility',pose,'parts');
 try{for(const f of await fs.readdir(folder)){
  if(!f.endsWith('.svg'))continue;
  const before=await fs.readFile(path.join(folder,f)),after=await fs.readFile(path.join(out,'compatibility',pose,'parts',f));
  if(sha(before)!==sha(after))evidence.compatibility.push({pose,file:f,before:sha(before),after:sha(after)});
 }}catch(e){if(e.code!=='ENOENT')throw e;}
}
evidence.actualChangedLayers=evidence.layers.filter(x=>x.changed).map(x=>x.file);
evidence.actualChangedAnatomy=evidence.anatomy.filter(x=>x.changed).map(x=>x.file);
if(evidence.actualChangedLayers.join(',')!=='bottom.svg'||evidence.actualChangedAnatomy.length)throw new Error('Unexpected GPT artwork delta');
const panels=[];
for(const [i,dir]of [prior,out].entries()){
 const svg=await fs.readFile(path.join(dir,'character.svg'));
 panels.push({input:await sharp(svg,{density:216}).png().toBuffer(),left:i*420,top:30});
 panels.push({input:Buffer.from(`<svg width="420" height="30"><text x="210" y="20" text-anchor="middle" font-size="14" font-family="Arial" fill="#55445e">${i?'R06 AUTHOR CANDIDATE':'R05 FROZEN'}</text></svg>`),left:i*420,top:0});
}
await sharp({create:{width:840,height:708,channels:4,background:'#eeebf2'}}).composite(panels).png().toFile(path.join(out,'r06-before-after.png'));
await sharp(path.join(out,'character.svg'),{density:432}).extract({left:43*6,top:121*6,width:25*6,height:94*6}).png().toFile(path.join(out,'r06-slit-facing-6x.png'));
await fs.writeFile(path.join(out,'r06-author-metadata.json'),JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify({changedLayers:evidence.actualChangedLayers,changedAnatomy:evidence.actualChangedAnatomy,changedCompatibility:evidence.compatibility.map(x=>x.pose+'/'+x.file),out,status:evidence.status}));

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
const root=path.resolve(import.meta.dirname,'../../..'),repo=path.resolve(root,'../..'),out=path.join(root,'results/R26/seed/author'),source=path.join(root,'ai-workspace/workspace/seed/r06-standard');
const sharp=createRequire(import.meta.url)(path.join(root,'../LLM-show-classic/tools/.deps/node_modules/sharp'));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const before=await fs.readFile(path.join(out,'before-character.svg')),after=await fs.readFile(path.join(source,'character.svg'));
const crops={};
for(const[name,svg]of [['before',before],['after',after]]){
 const vector=await sharp(svg,{density:288}).flatten({background:'#f7f5f0'}).png().toBuffer();await fs.writeFile(path.join(out,name+'-character-4x-vector.png'),vector);
 const crop=await sharp(vector).extract({left:60*4,top:190*4,width:55*4,height:30*4}).png().toBuffer();await fs.writeFile(path.join(out,name+'-footwear-4x.png'),crop);crops[name]=crop;
 const raster=await sharp(svg).flatten({background:'#f7f5f0'}).png().toBuffer();await sharp(raster).extract({left:60,top:190,width:55,height:30}).png().toFile(path.join(out,name+'-footwear-1x.png'));
}
const label=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="560" height="26"><text x="92" y="19" font-family="Arial" font-size="14" fill="#4b4960">R25 / 1x</text><text x="372" y="19" font-family="Arial" font-size="14" fill="#4b4960">R26 / 1x</text></svg>');
await sharp({create:{width:560,height:430,channels:4,background:'#f7f5f0'}}).composite([{input:label,left:0,top:0},{input:path.join(out,'before-character-1x.png'),left:70,top:28},{input:path.join(out,'after-character-1x.png'),left:350,top:28},{input:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="560" height="24"><text x="85" y="18" font-family="Arial" font-size="14" fill="#4b4960">R25 / shoes 4x</text><text x="365" y="18" font-family="Arial" font-size="14" fill="#4b4960">R26 / shoes 4x</text></svg>'),left:0,top:260},{input:crops.before,left:30,top:290},{input:crops.after,left:310,top:290}]).png().toFile(path.join(out,'comparison-1x-4x.png'));
const nativeHashes={};const nativePanels=[];let ix=0;
for(const id of ['1007171-415','1017380-418','1005959-418','1013650-415']){
 const file=path.join(repo,'qq-show-fashion/fashion/previews',id+'.swf/1.png');nativeHashes[id]=sha(await fs.readFile(file));const trimmed=await sharp(file).trim().png().toBuffer();const meta=await sharp(trimmed).metadata();const png=await sharp(trimmed).resize(meta.width*8,meta.height*8,{kernel:'nearest'}).flatten({background:'#dfe2e7'}).png().toBuffer();await fs.writeFile(path.join(out,'native-'+id+'-8x.png'),png);nativePanels.push({input:png,left:ix*240+12,top:35});ix++;
}
const names=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="960" height="25">'+Object.keys(nativeHashes).map((id,i)=>`<text x="${i*240+8}" y="18" font-family="Arial" font-size="13" fill="#333">${id}</text>`).join('')+'</svg>');
await sharp({create:{width:960,height:260,channels:4,background:'#dfe2e7'}}).composite([{input:names,left:0,top:0},...nativePanels]).png().toFile(path.join(out,'native-footwear-comparison.png'));
const manifest=JSON.parse(await fs.readFile(path.join(source,'compatibility/manifest.json')));const checked=[];
for(const[id,v]of Object.entries(manifest.poses)){
 const b=await fs.readFile(path.join(source,'compatibility',v.layers.shoes));if(sha(b)!==v.hashes['layers.shoes'])throw new Error('Mismatched shoes hash '+id);
 checked.push({pose:id,shoeSha256:sha(b),targetGeometryHash:v.targetGeometryHash});
 const svg=await fs.readFile(path.join(out,id+'.svg'));await sharp(svg,{density:288}).extract({left:0,top:178*4,width:140*4,height:48*4}).flatten({background:'#f7f5f0'}).png().toFile(path.join(out,id+'-footwear-4x.png'));
}
const oldHashes=JSON.parse(await fs.readFile(path.join(out,'before-hashes.json')));const preserved=[];for(const[f,h]of Object.entries(oldHashes)){
 if(f.startsWith('anatomy-parts/')||f.includes('/anatomy/')||f.includes('adapter')||f==='integration.json'||f==='mannequin.svg'){
  if(sha(await fs.readFile(path.join(source,f)))!==h)throw new Error('Changed anatomical/adapter file '+f);preserved.push(f);
 }
}
const proof={round:'R26',role:'seed',nativeHashes,compatibility:checked,exactPreservedAnatomyAndAdapterFiles:preserved,standardCharacterSha256:sha(after),resultCharacterMatches:after.equals(await fs.readFile(path.join(root,'results/R26/seed/character.svg'))),referenceMannequinMatches:sha(await fs.readFile(path.join(root,'results/R26/seed/mannequin.svg')))===oldHashes['mannequin.svg'],notAnIndependentArtScore:true};
await fs.writeFile(path.join(out,'evidence-check.json'),JSON.stringify(proof,null,2)+'\n');console.log(JSON.stringify({compatible:checked.length,preservedAnatomyAndAdapters:preserved.length,resultMatches:proof.resultCharacterMatches}));


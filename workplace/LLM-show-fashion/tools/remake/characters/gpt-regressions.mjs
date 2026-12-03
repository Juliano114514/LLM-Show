import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,namespace,wrap,order} from '../../fashion-character.mjs';

// Rendered diagnostics, not a test suite or a score generator. No frozen
// review package/catalog/native file is written by this character script.
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),repo=path.dirname(root);
const local=path.join(root,'ai-workspace/workspace/gpt'),out=path.join(local,'round-5-study/tail-roots');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const read=async file=>strip(await fs.readFile(file,'utf8'));
const manifest=JSON.parse(await fs.readFile(path.join(local,'compatibility/manifest.json'),'utf8'));
const head=await read(path.join(local,'parts/face.svg'))+await read(path.join(local,'parts/features.svg'));
const label=s=>Buffer.from(`<svg width="420" height="28"><text x="210" y="19" text-anchor="middle" font-family="Arial" font-size="13" fill="#51455d">${s}</text></svg>`);
await fs.mkdir(out,{recursive:true});
const targets=[{id:'standard',files:{back:'parts/back.svg',body:'parts/body.svg',hands:'anatomy-parts/hands.svg'},base:local},...Object.entries(manifest.poses).map(([id,p])=>({id,files:p.layers,base:path.join(local,'compatibility'),geometryHash:p.targetGeometryHash}))];
const records=[];
const ownLayers=Object.fromEntries(await Promise.all(order.map(async key=>[key,await read(path.join(local,'parts',key+'.svg'))])));
for(const t of targets){
 const files={},layers={};
 for(const key of ['back','body','hands']){const file=path.join(t.base,t.files[key]),bytes=await fs.readFile(file);files[key]={file,sha256:sha(bytes)};layers[key]=strip(bytes.toString());}
 const svg=wrap(namespace(layers.back,'gpt-tail-diag-back')+namespace(layers.body,'gpt-tail-diag-body')+namespace(head,'gpt-tail-diag-head')+namespace(layers.hands,'gpt-tail-diag-hands'));
 await fs.writeFile(path.join(out,t.id+'.svg'),svg);
 await sharp(Buffer.from(svg),{density:216}).png().toFile(path.join(out,t.id+'.png'));
 await sharp(Buffer.from(svg),{density:576}).extract({left:67*8,top:94*8,width:45*8,height:72*8}).png().toFile(path.join(out,t.id+'-root-8x.png'));
 const costumeLayers={...ownLayers};
 if(t.id!=='standard')for(const key of ['back','body','hands','top','shoes'])costumeLayers[key]=await read(path.join(t.base,t.files[key]));
 const costumeSvg=wrap(order.map(key=>namespace(costumeLayers[key],'gpt-complete-costume-'+key)).join(''));
 await fs.writeFile(path.join(out,t.id+'-complete-costume.svg'),costumeSvg);
 await sharp(Buffer.from(costumeSvg),{density:216}).png().toFile(path.join(out,t.id+'-complete-costume.png'));
 records.push({id:t.id,targetGeometryHash:t.geometryHash||null,files,bodyBackPngSha256:sha(await fs.readFile(path.join(out,t.id+'.png'))),rootPngSha256:sha(await fs.readFile(path.join(out,t.id+'-root-8x.png'))),completeCostumePngSha256:sha(await fs.readFile(path.join(out,t.id+'-complete-costume.png')))});
}
for(let page=0;page<3;page++){
 const entries=[],details=[],costumes=[];
 for(let j=0;j<5;j++){
  const t=targets[page*5+j];if(!t)continue;
  entries.push({input:label(t.id+' / BODY + COMPLETE BACK'),left:j*420,top:0},{input:await fs.readFile(path.join(out,t.id+'.png')),left:j*420,top:30});
  details.push({input:await sharp(label(t.id)).resize(360,24).png().toBuffer(),left:j*360,top:0},{input:await fs.readFile(path.join(out,t.id+'-root-8x.png')),left:j*360,top:28});
  costumes.push({input:label(t.id+' / SAME GPT DESIGN'),left:j*420,top:0},{input:await fs.readFile(path.join(out,t.id+'-complete-costume.png')),left:j*420,top:30});
 }
 await sharp({create:{width:2100,height:710,channels:4,background:'#eeeaf2'}}).composite(entries).png().toFile(path.join(out,`complete-body-back-${page+1}.png`));
 await sharp({create:{width:1800,height:610,channels:4,background:'#eeeaf2'}}).composite(details).png().toFile(path.join(out,`root-details-${page+1}.png`));
 await sharp({create:{width:2100,height:710,channels:4,background:'#eeeaf2'}}).composite(costumes).png().toFile(path.join(out,`complete-costumes-${page+1}.png`));
}
// Own sleeves/palm interface at high magnification; the neutral anatomy stays
// unchanged. This view reveals any distal skin parcel covering its own cuff.
const costume=wrap(namespace(await read(path.join(local,'parts/body.svg')),'gpt-cuff-body')+namespace(await read(path.join(local,'parts/top.svg')),'gpt-cuff-top')+namespace(await read(path.join(local,'parts/hands.svg')),'gpt-cuff-hands'));
const cuffLeft=await sharp(Buffer.from(costume),{density:576}).extract({left:30*8,top:50*8,width:31*8,height:48*8}).png().toBuffer();
const cuffRight=await sharp(Buffer.from(costume),{density:576}).extract({left:88*8,top:64*8,width:40*8,height:34*8}).png().toBuffer();
await sharp({create:{width:600,height:430,channels:4,background:'#eeeaf2'}}).composite([{input:cuffLeft,left:0,top:30},{input:cuffRight,left:270,top:30}]).png().toFile(path.join(out,'own-sleeves-and-hands-8x.png'));
await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify({purpose:'Thirteen actual unoccluded body+back assemblies and source hashes, plus own sleeve/palm magnification. No own long gown, hair or props conceal the tail root. Not an independent artistic score.',nativeHash:manifest.nativeHash,root:[77,103],targets:records},null,2)+'\n');
console.log(JSON.stringify({tailTargets:records.length,out}));

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,namespace,wrap} from '../../fashion-character.mjs';

// A read-only replay of R26's actual native inputs with NEW local Grok layers.
// Outputs stay in Grok's work folder: this never overwrites a frozen round or
// claims to be a new randomized review, acceptance score or automated test.
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const repo=path.dirname(root),out=path.join(root,'ai-workspace/workspace/grok/pose-repair'),runtime=path.join(root,'ai-workspace/runtime');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const frozen=path.join(root,'results/archived/rounds/grok/round-26');
const packetBytes=await fs.readFile(path.join(frozen,'cases.json')),packet=JSON.parse(packetBytes);
const cmBytes=await fs.readFile(path.join(root,'ai-workspace/workspace/grok/compatibility/manifest.json')),cm=JSON.parse(cmBytes);
if(cm.nativeHash!==packet.nativeHash)throw Error('R26 native hash changed; cannot call this a same-input regression.');
await fs.mkdir(out,{recursive:true});
const records=[],panels=[];
const caption=s=>Buffer.from(`<svg width="280" height="34"><text x="140" y="23" text-anchor="middle" font-family="Arial" font-size="12" fill="#59445f">${s}</text></svg>`);
for(const [i,item]of packet.cases.filter(c=>c.kind==='pair'&&c.slot==='hands + prop').entries()){
 let inner='';const sources=[];
 for(const [j,layer]of item.layers.entries()){
  const file=layer.origin==='ai'?path.join(root,'ai-workspace/workspace/grok/compatibility',cm.poses[item.selection.__pose].layers[layer.key]):path.join(runtime,layer.src.replace(/^\//,''));
  const bytes=await fs.readFile(file);
  if(layer.origin==='native'&&sha(bytes)!==layer.sha256)throw Error('Frozen native input changed '+layer.src);
  const raw=namespace(strip(bytes.toString()),'grok-pose-proof-'+i+'-'+j);
  inner+=layer.transform?`<g transform="${layer.transform}">${raw}</g>`:raw;
  sources.push({key:layer.key,origin:layer.origin,file:path.relative(root,file).replaceAll('\\','/'),sha256:sha(bytes)});
 }
 const svg=wrap(inner),name='hands-prop-context-'+(i+1),file=path.join(out,name+'.svg');
 await fs.writeFile(file,svg);await sharp(Buffer.from(svg),{density:216}).png().toFile(path.join(out,name+'.png'));
 const row=Math.floor(i/2),col=i%2,left=col*840,top=row*500;
 const inputs=[path.join(frozen,item.nativePng),path.join(frozen,item.png),path.join(out,name+'.png')];
 for(let n=0;n<3;n++)panels.push({input:caption(`N${i+1} / ${['NATIVE 100','R26 FAILED','NEW GRIP (UNSCORED)'][n]}`),left:left+n*280,top:top+2},{input:await sharp(inputs[n]).resize(280,452).png().toBuffer(),left:left+n*280,top:top+38});
 records.push({originalCaseId:item.id,selection:item.selection,sources,newSvgSha256:sha(svg),newPngSha256:sha(await fs.readFile(path.join(out,name+'.png')))});
}
await sharp({create:{width:1680,height:1500,channels:4,background:'#eee9f2'}}).composite(panels).png().toFile(path.join(out,'five-context-hands-prop.png'));
const own=await fs.readFile(path.join(root,'ai-workspace/workspace/grok/character.svg'));
await sharp(own,{density:432}).extract({left:18*6,top:82*6,width:42*6,height:30*6}).png().toFile(path.join(out,'standard-closed-grip-6x.png'));
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify({character:'grok',purpose:'Same-input regression against failed R26, NOT a new review round or score',sourcePacketSha256:sha(packetBytes),compatibilityManifestSha256:sha(cmBytes),standardSvgSha256:sha(own),records},null,2)+'\n');
console.log('Grok five-context same-input pose regression exported without changing R26.');

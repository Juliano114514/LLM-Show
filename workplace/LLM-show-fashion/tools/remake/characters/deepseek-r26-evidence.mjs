import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {wrap,strip,namespace,order} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),repo=path.resolve(root,'../..');
const work=path.join(root,'ai-workspace/workspace/deepseek'),old=path.join(root,'ai-workspace/runtime/ai/deepseek/v-00c9b86ea8675056'),out=path.join(root,'results/R26/deepseek');
const sharp=createRequire(path.join(repo,'workplace/LLM-show-classic/tools/.deps/package.json'))('sharp'),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const changed=[],stable=[];
for(const folder of ['parts','anatomy-parts',...Array.from({length:12},(_,i)=>`compatibility/native-body-${i+1}/parts`),...Array.from({length:12},(_,i)=>`compatibility/native-body-${i+1}/anatomy`)])for(const f of (await fs.readdir(path.join(work,folder))).filter(n=>n.endsWith('.svg'))){const rel=folder+'/'+f,a=await fs.readFile(path.join(old,rel)),b=await fs.readFile(path.join(work,rel));(sha(a)===sha(b)?stable:changed).push({path:rel,before:sha(a),after:sha(b)});}
if(changed.some(f=>!/(top|back-hair)\.svg$/.test(f.path)))throw Error('Unexpected changed layer');
const beforeManifest=JSON.parse(await fs.readFile(path.join(old,'compatibility/manifest.json'))),manifest=JSON.parse(await fs.readFile(path.join(work,'compatibility/manifest.json'))),normal=JSON.parse(JSON.stringify(manifest));
for(const slot of ['top','back-hair'])normal.standardLayerHashes[slot]=beforeManifest.standardLayerHashes[slot];
for(const [id,pose]of Object.entries(normal.poses))for(const slot of ['top','back-hair'])pose.hashes[slot]=beforeManifest.poses[id].hashes[slot];
if(JSON.stringify(normal)!==JSON.stringify(beforeManifest))throw Error('Compatibility contract drift');
for(const [slot,hash]of Object.entries(manifest.standardLayerHashes))if(sha(await fs.readFile(path.join(work,'parts',slot+'.svg')))!==hash)throw Error('Standard hash mismatch '+slot);
for(const pose of Object.values(manifest.poses))for(const [slot,hash]of Object.entries(pose.hashes)){const file=slot.startsWith('anatomy.')?pose.anatomy[slot.slice(8)]:pose.layers[slot];if(sha(await fs.readFile(path.join(work,'compatibility',file)))!==hash)throw Error('Compatible hash mismatch '+slot);}
const bodyStable=sha(await fs.readFile(path.join(old,'mannequin.svg')))===sha(await fs.readFile(path.join(work,'mannequin.svg')));if(!bodyStable)throw Error('Body changed');
const a=await sharp(await fs.readFile(path.join(old,'character.svg')),{density:288}).ensureAlpha().raw().toBuffer(),b=await sharp(await fs.readFile(path.join(work,'character.svg')),{density:288}).ensureAlpha().raw().toBuffer();
let pixels=0,alpha=0;const bounds=[560,904,0,0];for(let i=0;i<a.length;i+=4){if(a[i+3]!==b[i+3])alpha++;if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3]){const n=i/4,x=n%560,y=Math.floor(n/560);pixels++;bounds[0]=Math.min(bounds[0],x);bounds[1]=Math.min(bounds[1],y);bounds[2]=Math.max(bounds[2],x);bounds[3]=Math.max(bounds[3],y);}}
const sources=['ai-reference/deepseek/standard.jpg','ai-reference/deepseek/a-pose.png',...['01-hair','02-garment-parts','03-dressing-sequence','04-accessories'].map(n=>'ai-reference/deepseek/drawing-study/'+n+'.png'),'qq-show-fashion/fashion/extracted/1014731-482.swf/frames/1.svg','qq-show-fashion/fashion/extracted/1043298-421.swf/frames/1.svg'];
const sourceHashes=[];for(const p of sources)sourceHashes.push({path:p,sha256:sha(await fs.readFile(path.join(repo,p)))});
const nativeSources=sources.slice(-2),inputs=[];for(const p of nativeSources)inputs.push(await sharp(await fs.readFile(path.join(repo,p))).flatten({background:'#edf0f5'}).png().toBuffer());
for(const base of [old,work])inputs.push(await sharp(await fs.readFile(path.join(base,'character.svg'))).flatten({background:'#edf0f5'}).png().toBuffer());
await sharp({create:{width:560,height:226,channels:4,background:'#edf0f5'}}).composite(inputs.map((input,i)=>({input,left:i*140,top:0}))).png().toFile(path.join(out,'native-R25-R26-1x.png'));
const cells=[];for(const [row,base]of [old,work].entries())for(const [i,n]of [1,4,5,6,7].entries()){const layers=[];for(const slot of order)layers.push(namespace(strip(await fs.readFile(path.join(base,`compatibility/native-body-${n}/parts/${slot}.svg`),'utf8')),'proof-'+slot));cells.push({input:await sharp(Buffer.from(wrap(layers.join('')))).flatten({background:'#edf0f5'}).png().toBuffer(),left:i*140,top:row*226});}
await sharp({create:{width:700,height:452,channels:4,background:'#edf0f5'}}).composite(cells).png().toFile(path.join(out,'R25-R26-fixed-five-1x.png'));
const nimg=await sharp(await fs.readFile(path.join(repo,nativeSources[0])),{density:288}).extract({left:48*4,top:22*4,width:40*4,height:61*4}).flatten({background:'#edf0f5'}).png().toBuffer();await fs.writeFile(path.join(out,'native-hair-4x.png'),nimg);
await fs.copyFile(path.join(work,'character.svg'),path.join(out,'character.svg'));
await fs.copyFile(path.join(work,'mannequin.svg'),path.join(out,'mannequin.svg'));
const result={baseline:'R25 / v-00c9b86ea8675056',changedLayers:changed,stableLayerCount:stable.length,poseCount:12,manifestHashesVerified:true,poseGeometryAndBindingsUnchanged:true,bodyUnchanged:bodyStable,fullStagePixelDiff:{scale:4,pixels,alphaChanged:alpha,bounds:bounds.map(x=>x/4)},sources:sourceHashes};
await fs.writeFile(path.join(out,'integrity.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({changed:changed.length,stable:stable.length,pixels,alpha,bodyStable}));

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,namespace,wrap,readBase} from '../../fashion-character.mjs';

// Focused visual proof exported from actual vector layers; no scores or tests.
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const repo=path.dirname(root),dir=path.join(root,'ai-workspace/workspace/grok');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const read=async key=>strip(await fs.readFile(path.join(dir,'parts',key+'.svg'),'utf8'));
const base=await readBase(repo),layers={};
for(const key of ['back-hair','face','features','front-hair','headwear'])layers[key]=await read(key);
const head=face=>wrap(['back-hair','face','features','front-hair','headwear'].map(key=>namespace(key==='face'?face:layers[key],'grok-human-proof-'+key)).join(''));
const own=head(layers.face),nativeFace=head(base['450']+base['451']+base['465']);
const caption=s=>Buffer.from(`<svg width="600" height="36"><text x="300" y="24" text-anchor="middle" font-family="Arial" font-size="17" fill="#49384f">${s}</text></svg>`);
const crop=async svg=>sharp(Buffer.from(svg),{density:432}).extract({left:45*6,top:10*6,width:65*6,height:50*6}).png().toBuffer();
await fs.writeFile(path.join(dir,'ear-root-own.svg'),own);
await fs.writeFile(path.join(dir,'ear-root-native-face.svg'),nativeFace);
await sharp({create:{width:1200,height:372,channels:4,background:'#e9e4ed'}}).composite([
 {input:caption('AI face / one pointed pair'),left:0,top:4},
 {input:caption('Native face450 + AI hair/headwear'),left:600,top:4},
 {input:await crop(own),left:90,top:48},{input:await crop(nativeFace),left:690,top:48},
]).png().toFile(path.join(dir,'ear-root-comparison.png'));
const records=[];
for(const key of ['character.svg','parts/face.svg','parts/headwear.svg','parts/back-hair.svg','parts/front-hair.svg','parts/shoes.svg','ear-root-own.svg','ear-root-native-face.svg','ear-root-comparison.png']){
 const bytes=await fs.readFile(path.join(dir,key));records.push({file:key,sha256:crypto.createHash('sha256').update(bytes).digest('hex')});
}
await fs.writeFile(path.join(dir,'human-review-evidence.json'),JSON.stringify({character:'grok',date:'2026-11-10',purpose:'Focused same-root ear check; native450 ears remain in the second input. Not a fusion score or exhaustive mixed-context acceptance.',files:records},null,2)+'\n');
console.log('Grok focused ear-root comparison exported.');

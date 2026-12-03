import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {replaceComponent,path as p,line as l} from '../fashion-brushwork.mjs';
import {assertSvgPathCommands} from '../remake/svg-path-commands.mjs';

const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../..');
const base=path.join(repo,'workplace/LLM-show-fashion'),work=path.join(base,'ai-workspace/workspace/grok');
const adopted=path.join(base,'ai-workspace/runtime/ai/grok/v-f23a0a1d04d84df9');
const frozen=path.join(base,'ai-workspace/runtime/review-rounds/round-83/assets/ai/grok/v-f23a0a1d04d84df9');
const out=path.join(base,'results/R24/grok/author');
const sharp=createRequire(path.join(repo,'workplace/LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const name='grok-remake-high-vampire-collar';
function group(s){
 const at=s.indexOf(`data-component="${name}"`);if(at<0)throw Error('Missing high collar');
 const start=s.lastIndexOf('<g',at),open=s.indexOf('>',at)+1;let depth=1;
 for(const m of s.slice(open).matchAll(/<\/?g\b[^>]*>/g)){
  depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;
  if(!depth)return {open:s.slice(start,open),inner:s.slice(open,open+m.index),all:s.slice(start,open+m.index+m[0].length)};
 }
 throw Error('Unclosed high collar');
}
// Same-edition high wine-red turnbacks. The central band/clasp/bow is retained.
const wings='<g data-component="grok-r24-high-wine-turnback-wings">'+
 p('M49.5 47.8C56.5 48.6 64.3 55.3 70.4 61C76.5 56.5 81.5 49.6 88.2 48.4C85.8 54.5 83.5 60.7 82.2 66.7C77.8 65 73.8 64.1 70.4 65.5C66.5 64.4 62.1 65.1 57.6 67.2C55.3 60.4 52.7 53.5 49.5 47.8Z','#24212b','#29232f',.39)+
 // Red inner faces have separate load axes and a subdued, narrow reflection.
 p('M51.6 49.4C57.6 50.8 64.2 56.4 69.2 61.8L63.9 65.1C58.9 62.9 55 55.6 51.6 49.4Z','#812a46')+
 p('M86.4 50C80.7 52.2 75.3 58.2 71.4 61.9L77.8 65.1C81.3 61.7 83.7 55.3 86.4 50Z','#70233e')+
 p('M52.8 50.1C57.8 51.9 61.4 54.6 64.5 57.7C61.6 56.1 58.6 54.3 56.8 53.8C55.6 53.3 54.4 51.8 52.8 50.1Z','#9b3d56')+
 p('M84.9 51.1C82 53.2 79.8 55.6 77.9 58.1C79.8 57.1 81.4 56 82.4 54.7C83.3 53.5 84.1 52.1 84.9 51.1Z','#934058')+
 // Firm outer cloth rolls away from the red lining; no all-around metal shine.
 p('M49.5 47.8C52.7 53.5 55.3 60.4 57.6 67.2L58.9 66.3C56.6 59.5 54.1 53.8 51.2 49.4Z','#15131e')+
 p('M88.2 48.4C85.8 54.5 83.5 60.7 82.2 66.7L80.9 66C82.6 59.8 84.7 54.2 86.6 50Z','#15121c')+
 p('M50.8 49C56.5 49.9 62 54.1 66.4 58.4C61.2 54.2 56.3 51.2 51.6 50Z','#ad5c6d')+
 p('M87 49.6C82.7 51.2 78.5 55.9 75.4 59.4C79.4 55.8 82.4 52.7 86.5 50.5Z','#a35065')+
 l('M51.3 49.5C54.4 50.2 57.2 51.8 59.4 53.3M84.9 51C82.7 52.4 80.6 54.4 79.3 55.9','#c27a84',.13)+
 // At the neck attachment the rigid turnback collapses into short soft folds.
 p('M59.9 57C62.2 58.2 64.5 60.2 65.7 62.8L63.9 65.1C64.1 62.6 62.1 59.5 59.9 57Z','#4d1c32')+
 p('M61.6 58.3C63.7 59.8 65 61.6 65.1 63.2C64.2 61.5 63.2 60.3 61.6 59.5Z','#b2556c')+
 p('M79.7 57.6C78.4 59.7 76.8 61.4 75.2 62.4L77.8 65.1C76.9 63 78.1 60.2 79.7 57.6Z','#3b172c')+
 p('M79 59.3C78 60.9 77.8 62.4 78.3 63.4C77.2 62.9 77.5 60.8 79 59.3Z','#a04a62')+
 l('M63.7 61.5C64.3 62.3 64.6 63 64.5 63.7M77.4 61.2C77 61.9 77 62.4 77.2 62.9','#c17a88',.13)+
 '</g>';
function redraw(s){
 const c=group(s),at=c.inner.indexOf('<path d="M64.4 56.1');
 if(at<0)throw Error('Retained neck band/clasp missing');
 return replaceComponent(s,name,c.open+wings+c.inner.slice(at)+'</g>');
}
await fs.mkdir(out,{recursive:true});
if(sha(await fs.readFile(path.join(adopted,'character.svg')))!==sha(await fs.readFile(path.join(frozen,'character.svg'))))throw Error('Adopted/frozen83 differ');
let prior=[];try{prior=JSON.parse(await fs.readFile(path.join(out,'source-diff.json'))).files;}catch(e){if(e.code!=='ENOENT')throw e;}
const files=[];
async function edit(relative,preview=false){
 const old=await fs.readFile(path.join(work,relative)),source=await fs.readFile(path.join(preview?work:adopted,relative));
 const after=Buffer.from(redraw(source.toString()));
 if(!preview&&sha(old)!==sha(source)&&sha(old)!==sha(after)&&sha(old)!==prior.find(x=>x.path===relative)?.after)throw Error('Unexpected role source '+relative);
 assertSvgPathCommands(after.toString(),relative);
 await fs.writeFile(path.join(work,relative),after);
 files.push({path:relative,before:prior.find(x=>x.path===relative)?.before??sha(source),after:sha(after),previewOnly:preview});
 for(const scale of [1,3])await sharp(after,{density:72*scale}).png().toFile(path.join(work,relative.slice(0,-4)+(scale===1?'':'-3x')+'.png'));
}
for(const f of ['parts/top.svg','character.svg'])await edit(f);
for(let n=1;n<=12;n++)await edit(`compatibility/native-body-${n}/parts/top.svg`);
for(const f of ['03-costume.svg','body-under-costume.svg'])await edit(f,true);
for(let n=1;n<=12;n++)for(const f of ['full-compatible.svg','top-axe-interface.svg'])await edit(`compatibility/native-body-${n}/${f}`,true);
const manifest=JSON.parse(await fs.readFile(path.join(adopted,'compatibility/manifest.json')));
manifest.standardLayerHashes.top=sha(await fs.readFile(path.join(work,'parts/top.svg')));
for(const pose of Object.values(manifest.poses)){
 const b=await fs.readFile(path.join(work,'compatibility',pose.layers.top));
 pose.hashes.top={svgSha256:sha(b),bytes:b.length};
}
await fs.writeFile(path.join(work,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
await fs.writeFile(path.join(out,'source-diff.json'),JSON.stringify({baseline:'v-f23a0a1d04d84df9',frozenRound:83,files,manifestChanges:['standardLayerHashes.top','12 poses.*.hashes.top'],preserved:'The exact central neck band/clasp/bow suffix; all hands/fingers, moon crown, hair, body, bottom, shoes and prop art.'},null,2)+'\n');
console.log(JSON.stringify({changed:files.length,authorDirectory:out}));

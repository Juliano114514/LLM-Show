import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {assertSvgPathCommands} from '../remake/svg-path-commands.mjs';

// R21: draw only the held panel's internal pressure planes from retained R20.
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../..');
const base=path.join(repo,'workplace/LLM-show-fashion');
const work=path.join(base,'ai-workspace/workspace/grok');
const frozen=path.join(base,'ai-workspace/runtime/ai/grok/v-f29b3679140f1306');
const out=path.join(base,'results/R21/grok/author');
const sharp=createRequire(path.join(repo,'workplace/LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const p=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const planes='<g data-component="grok-r21-held-cloth-short-pressure-heavy-return">'+
 // Broad catenary face from waist to pinch. Its underside is a thick, short lip.
 p('M79.4 108.3C89.5 117.6 103.5 121.3 118.9 112.1C115.5 117.4 110.4 121.2 104.8 122.1C95.2 123.8 85.4 118.6 79.4 108.3Z','#543b50')+
 p('M84.3 116.8C94 123.4 104.9 126.8 116.9 116.6C112.6 122.8 108.2 125 101.7 124.7C93.7 124.3 87.1 121.1 84.3 116.8Z','#211827')+
 // Two tucked folds end at unequal distances beneath the pulling hand.
 p('M120.5 111.1C118.6 115.7 114.1 119.8 108.3 121.3C112.2 118.9 115.9 116.1 118.3 112.8Z','#7b586d')+
 p('M119.3 116.5C115.8 121.8 111.1 124.5 106 126.4C109.7 126.3 114 124.4 116.2 122.1C117.6 120.6 118.6 118.4 119.3 116.5Z','#1e1726')+
 p('M115.6 123.1C112.3 127.5 108.2 128.8 104.2 129.4C106.4 127.7 109.6 126.8 112.1 125.6Z','#61435a')+
 // The loaded cloth lip curls into a short shadow pocket before opening out.
 p('M111.5 126.9C106.4 128.3 103.4 129.6 103.5 132C103.6 134.1 105.4 135.7 107.1 137C103.6 136.8 100.3 134.4 100.9 131.5C101.6 128.3 106.4 128 111.5 126.9Z','#201725')+
 p('M108.5 128.7C105.1 129.9 104.6 131.4 105.3 133.1C105.6 134 106.2 134.7 107 135.3C105.2 135 103.6 133.3 104 131.9C104.4 130.4 106.6 129.4 108.5 128.7Z','#775367')+
 // Released cloth turns across a broad face; its ridge fades before the hem.
 p('M94 128.6C93.2 139.8 98.1 151.7 106.5 158.1C111.6 162.1 118.1 163.6 123.5 160.4C119.7 165.4 112.3 165 106.5 161.3C96.5 154.9 91.2 140.5 94 128.6Z','#51374e')+
 p('M96.6 137.4C97.6 145.4 101.1 151.9 106.8 156C104.4 152.4 102.2 148.7 100.9 144.9C99.9 141.8 98.3 139.4 96.6 137.4Z','#715166')+
 p('M104.8 139.1C105.4 148.3 112.5 157 120 157.3C116.7 158.9 112.9 157 110.2 154.1C106.4 150.2 104.6 144.7 104.8 139.1Z','#24192a')+
 p('M106.8 137.1C106 142.2 107.4 147.2 111.7 151.3C114.4 153.7 117.9 155.1 120.7 155.5C116.6 156.1 112.5 153.8 109.6 150.6C106.4 147.1 105.6 141.9 106.8 137.1Z','#5d3e54')+
 p('M108.6 145C110.6 148.8 113.2 151.1 116.8 152.6C114.6 152.4 111.9 151.4 110.4 149.6C109.4 148.4 108.9 146.6 108.6 145Z','#7d586d')+
 p('M115.2 132.5C113.8 138.8 115.8 145 120.1 148.2C117.1 147.7 114.5 144.9 113.9 142C113.3 138.9 113.7 135.4 115.2 132.5Z','#3d293e')+
 p('M116.2 140.2C116.9 143.7 119 146.2 121.8 147.3C119.7 147.5 117.5 145.9 116.8 144Z','#755267')+
 p('M108.2 160.9C113.3 164.8 118.9 165.1 124.6 161.4C121.9 164.8 117.6 166.4 113.9 165.3C111.6 164.7 109.7 162.9 108.2 160.9Z','#6a475d')+
 '<path d="M105.2 130.3C104.4 131.1 104.6 132 105.1 132.8M98.8 146.9C99.6 149.2 100.8 151 102.1 152.5M116.4 164.6C118.1 164.8 120 164.2 121.2 163.6" fill="none" stroke="#967181" stroke-width=".16" stroke-linecap="round"/>'+
 '</g>';

function redraw(text){
 const starts=[...text.matchAll(/<g clip-path="url\(#([^"]*grok-raised-native-pressure)\)">/g)];
 if(starts.length!==1)throw Error('Expected one held-panel pressure clip');
 const start=starts[0].index+starts[0][0].length;
 let depth=1;
 for(const m of text.slice(start).matchAll(/<\/?g\b[^>]*>/g)){
  depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;
  if(!depth)return text.slice(0,start)+planes+text.slice(start+m.index);
 }
 throw Error('Unclosed pressure clip');
}
await fs.mkdir(out,{recursive:true});
const ledger=[];
let prior=[];
try{prior=JSON.parse(await fs.readFile(path.join(out,'source-diff.json'))).files;}catch(e){if(e.code!=='ENOENT')throw e;}
for(const relative of ['parts/bottom.svg','character.svg']){
 const before=await fs.readFile(path.join(frozen,relative)),old=await fs.readFile(path.join(work,relative)),after=Buffer.from(redraw(before.toString()));
 if(sha(old)!==sha(before)&&sha(old)!==sha(after)&&sha(old)!==prior.find(r=>r.path===relative)?.after)throw Error('Unexpected workspace '+relative);
 assertSvgPathCommands(after.toString(),relative);
 await fs.writeFile(path.join(work,relative),after);
 ledger.push({path:relative,before:sha(before),after:sha(after)});
}
const manifest=JSON.parse(await fs.readFile(path.join(frozen,'compatibility/manifest.json')));
manifest.standardLayerHashes.bottom=sha(await fs.readFile(path.join(work,'parts/bottom.svg')));
await fs.writeFile(path.join(work,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
for(const relative of ['03-costume.svg','body-under-costume.svg']){
 const old=await fs.readFile(path.join(work,relative));
 const after=old.toString().includes('grok-r21-held-cloth-short-pressure-heavy-return')?old:Buffer.from(redraw(old.toString()));
 await fs.writeFile(path.join(work,relative),after);
 ledger.push({path:relative,before:prior.find(r=>r.path===relative)?.before??sha(old),after:sha(after),previewOnly:true});
}
for(const relative of ['character.svg','parts/bottom.svg','03-costume.svg','body-under-costume.svg']){
 const svg=await fs.readFile(path.join(work,relative));
 for(const scale of [1,3])await sharp(svg,{density:72*scale}).png().toFile(path.join(work,relative.slice(0,-4)+(scale===1?'':'-3x')+'.png'));
}
for(const [source,prefix] of [[frozen,'before'],[work,'after']]){
 const svg=await fs.readFile(path.join(source,'character.svg'));
 await sharp(svg).png().toFile(path.join(out,prefix+'-full-1x.png'));
 await sharp(svg,{density:576}).extract({left:88*8,top:105*8,width:42*8,height:65*8}).png().toFile(path.join(out,prefix+'-lift-8x.png'));
 const bottom=await fs.readFile(path.join(source,'parts/bottom.svg'));
 await sharp(bottom,{density:576}).extract({left:88*8,top:105*8,width:42*8,height:65*8}).png().toFile(path.join(out,prefix+'-cloth-isolated-8x.png'));
}
const catalog=JSON.parse(await fs.readFile(path.join(base,'ai-workspace/runtime/catalog.json')));
const unchanged=[];
for(const relative of ['mannequin.svg',...['prop','fingers','hands','body','top','back-hair','front-hair','shoes','headwear','face','features'].map(x=>'parts/'+x+'.svg')]){
 if(sha(await fs.readFile(path.join(work,relative)))!==sha(await fs.readFile(path.join(frozen,relative))))throw Error('Protected part changed '+relative);
 unchanged.push(relative);
}
let count=0;
for(const [poseId,pose] of Object.entries(manifest.poses)){
 if(pose.targetGeometryHash!==catalog.slots.find(s=>s.id==='body').native.find(n=>n.id===poseId).geometryHash)throw Error('Target geometry changed');
 for(const relative of [...Object.values(pose.layers),...Object.values(pose.anatomy)]){
  const rel='compatibility/'+relative;
  if(sha(await fs.readFile(path.join(work,rel)))!==sha(await fs.readFile(path.join(frozen,rel))))throw Error('Compatible part changed '+rel);
  count++;
 }
}
await fs.writeFile(path.join(out,'source-diff.json'),JSON.stringify({baseline:'v-f29b3679140f1306',inputHash:'f29b3679140f1306ae28a889a8e6963987a51757b91dfed568195e07117e1321',files:ledger,protectedUnchanged:unchanged,compatibilityPoses:12,unchangedCompatibilityFiles:count,manifestChange:'standardLayerHashes.bottom only',originalPressurePlanes:planes},null,2)+'\n');
const label=(text,width)=>Buffer.from(`<svg width="${width}" height="25"><text x="7" y="18" font-size="13" fill="#443b49" font-family="Arial">${text}</text></svg>`);
const images=[];
for(const [i,state]of ['before','after'].entries())images.push({input:label(state==='before'?'Retained R20 / 1x':'R21 author / 1x',180),left:i*180,top:0},{input:await fs.readFile(path.join(out,state+'-full-1x.png')),left:i*180+20,top:28});
await sharp({create:{width:360,height:270,channels:4,background:'#f0edf2'}}).composite(images).png().toFile(path.join(out,'normal-size-before-after.png'));
const details=[];
for(const [i,state]of ['before','after'].entries())for(const [j,kind]of ['lift','cloth-isolated'].entries())details.push({input:label(`${state} / ${kind} / 8x`,336),left:i*352,top:j*560},{input:await fs.readFile(path.join(out,`${state}-${kind}-8x.png`)),left:i*352,top:j*560+28});
await sharp({create:{width:704,height:1120,channels:4,background:'#f0edf2'}}).composite(details).png().toFile(path.join(out,'held-cloth-before-after.png'));
const poses=[];
for(let n=1;n<=12;n++){
 const bytes=await fs.readFile(path.join(work,`compatibility/native-body-${n}/full-compatible.svg`));
 poses.push({input:label('native-body-'+n,160),left:((n-1)%6)*160,top:Math.floor((n-1)/6)*260},{input:await sharp(bytes).png().toBuffer(),left:((n-1)%6)*160+10,top:Math.floor((n-1)/6)*260+28});
}
await sharp({create:{width:960,height:520,channels:4,background:'#f0edf2'}}).composite(poses).png().toFile(path.join(out,'compatibility-12-unchanged-1x.png'));
console.log(JSON.stringify({files:ledger.length,compatibilityFiles:count,authorDirectory:out}));

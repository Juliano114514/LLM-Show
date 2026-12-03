// Author diagnostics only. Reuse R05 selections without freezing or scoring.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,wrap,namespace} from '../../fashion-character.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const runtime=path.join(root,'ai-workspace/runtime');
const role=path.join(root,'ai-workspace/workspace/grok');
const output=path.join(role,'r06-evidence');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const frozen=path.join(runtime,'review-rounds/round-65');
const model=await import(new URL('../../../ai-workspace/runtime/review-rounds/round-65/review-model.mjs',import.meta.url));
const catalog=JSON.parse(await fs.readFile(path.join(frozen,'catalog.json'),'utf8'));
catalog.reviewSession=JSON.parse(await fs.readFile(path.join(frozen,'session.json'),'utf8'));
const character=catalog.characters.find(c=>c.id==='grok');
const report=JSON.parse(await fs.readFile(path.join(root,'results/R05/grok/iteration-review.json'),'utf8'));
if(character.inputHash!==report.inputHash)throw Error('R05 Grok input mismatch');
const cases=model.makeCases(catalog,character);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const readSvg=async file=>strip(await fs.readFile(file,'utf8'));
await fs.mkdir(output,{recursive:true});

async function compose(entry,current){
 const layers=model.visualLayers(catalog,entry.selection,character),records=[],art=[];
 for(const [i,layer] of layers.entries()){
  const file=current&&layer.ai
   ?path.join(role,layer.poseVariant==='standard'?'parts/'+layer.key+'.svg':'compatibility/'+layer.poseVariant+'/parts/'+layer.key+'.svg')
   :path.resolve(runtime,'.'+layer.src);
  const bytes=await fs.readFile(file),inner=namespace(strip(bytes.toString()),'grok-r06-diagnostic-'+i);
  // Keep each independently exported SVG in its own rendering document,
  // matching the wardrobe's separate layers (including native paint defs).
  const document=wrap(layer.transform?`<g transform="${layer.transform}">${inner}</g>`:inner);
  art.push(`<image x="0" y="0" width="140" height="226" href="data:image/svg+xml;base64,${Buffer.from(document).toString('base64')}"/>`);
  records.push({key:layer.key,origin:layer.ai?'grok':'native',file:path.relative(root,file).replaceAll('\\','/'),sha256:sha(bytes),transform:layer.transform||null,poseVariant:layer.poseVariant||null});
 }
 return {svg:wrap(art.join('')),records};
}
const title=(text,width)=>Buffer.from(`<svg width="${width}" height="30"><text x="12" y="21" font-family="Arial" font-size="14" fill="#493e50">${text}</text></svg>`);
async function png(svg,file,density=216){return sharp(Buffer.from(svg),{density}).png().toFile(path.join(output,file));}
const records=[];
const diagnostics=[...report.integration.cases,{id:'grok--r65--prop--n4'},{id:'grok--r65--hands--n4'}];
for(const item of diagnostics){
 const entry=cases.find(c=>c.id===item.id);if(!entry)throw Error('Missing R05 case '+item.id);
 const name=item.id.split('--').slice(2).join('-');
 for(const current of [false,true]){
  const {svg,records:layers}=await compose(entry,current),state=current?'after':'before';
  await fs.writeFile(path.join(output,name+'-'+state+'.svg'),svg);
  await png(svg,name+'-'+state+'.png');
  records.push({historicalCaseId:item.id,state,selection:entry.selection,layers});
 }
}
for(const [name,file] of [['full','character.svg'],['body','mannequin.svg']]){
 for(const current of [false,true]){
  const state=current?'after':'before',source=path.join(current?role:path.join(root,'results/R05/grok'),file);
  const svg=await fs.readFile(source,'utf8');
  await fs.writeFile(path.join(output,name+'-'+state+'.svg'),svg);await png(svg,name+'-'+state+'.png');
 }
}
const panels=[];
for(const [i,item] of report.integration.cases.entries()){
 const name=item.id.split('--').slice(2).join('-');
 for(const [j,state] of ['before','after'].entries()){
  panels.push({input:title(`${name} / ${state==='before'?'R05':'R06 draft'}`,440),left:j*440,top:i*724});
  panels.push({input:await fs.readFile(path.join(output,name+'-'+state+'.png')),left:j*440+10,top:i*724+35});
 }
}
await sharp({create:{width:880,height:2172,channels:4,background:'#f2edf4'}}).composite(panels).png().toFile(path.join(output,'mixed-before-after.png'));
// Explicit stage-space crops keep before/after registration identical.
const details=[['grip','pair-hands_prop-n4',{left:45,top:108,width:26,height:29}],['waist','pair-body_bottom-n5',{left:46,top:93,width:46,height:30}],['shoe','pair-body_bottom-n5',{left:30,top:191,width:65,height:32}]];
const crops=[];
for(const [i,[label,name,box]] of details.entries())for(const [j,state] of ['before','after'].entries()){
 const svg=await fs.readFile(path.join(output,name+'-'+state+'.svg'));
 const input=await sharp(svg,{density:864}).extract(Object.fromEntries(Object.entries(box).map(([k,v])=>[k,v*12]))).resize(480,384,{fit:'contain',background:'#fff'}).png().toBuffer();
 crops.push({input:title(label+' / '+(state==='before'?'R05':'R06 draft'),500),left:j*500,top:i*430});
 crops.push({input,left:j*500+10,top:i*430+34});
}
await sharp({create:{width:1000,height:1290,channels:4,background:'#f2edf4'}}).composite(crops).png().toFile(path.join(output,'details-before-after.png'));
await sharp(path.join(root,'../../ai-reference/grok/standard.jpg')).resize({height:1000}).png().toFile(path.join(output,'reference-standard.png'));
await fs.writeFile(path.join(output,'sources.json'),JSON.stringify({purpose:'R06 author diagnostics, not a freeze, review or scores. R05 historical selections reused without a new draw.',r05InputHash:report.inputHash,records},null,2)+'\n');
const images=['reference-standard.png','full-before.png','full-after.png','body-before.png','body-after.png','mixed-before-after.png','details-before-after.png'];
images.push('prop-n4-before.png','prop-n4-after.png','hands-n4-before.png','hands-n4-after.png');
await fs.writeFile(path.join(output,'index.html'),'<!doctype html><meta charset="utf-8"><title>Grok R06 author diagnostics</title><style>body{font:16px Arial;background:#eee9f1;color:#493e50}img{display:block;max-width:100%;background:white}section{display:inline-block;vertical-align:top;margin:12px}h2{font-size:16px}</style><h1>Grok R06 author diagnostics</h1><p>R05 historical selections; current role draft. Unscored. Root owns formal freeze and review.</p>'+images.map(f=>`<section><h2>${f}</h2><img src="${f}"></section>`).join(''));
console.log(JSON.stringify({role:'grok',output:path.relative(root,output),historicalCases:3,scored:false}));

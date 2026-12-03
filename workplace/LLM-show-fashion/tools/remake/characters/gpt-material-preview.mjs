import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {namespace,strip,wrap} from '../../fashion-character.mjs';

// Local visual iteration against frozen review combinations. This does not modify
// the frozen package, choose a new review seed, or generate artistic scores.
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const repo=path.dirname(root),publicRoot=path.join(root,'ai-workspace/runtime');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const round=Number(process.argv.find(a=>a.startsWith('--round='))?.slice(8)||5);
const revision=Number(process.argv.find(a=>a.startsWith('--revision='))?.slice(11)||4);
const frozen=path.join(root,`results/archived/rounds/gpt/round-${round}`);
const report=JSON.parse(await fs.readFile(path.join(frozen,'cases.json'),'utf8'));
const local=path.join(root,'ai-workspace/workspace/gpt'),out=path.join(local,`material-study/revision-${revision}-same-seed-r${round}`);
await fs.mkdir(out,{recursive:true});
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const cases=revision>=5?['back--n4','back--n1','back-hair--n4','front-hair--n4','top--n3','bottom--n2','pair-back-hair_front-hair--n4','pair-top_hands--n3','multi-8-1--n4','multi-13-1--n4','multi-anatomy-5--n1','all-ai']:['back-hair--n4','front-hair--n4','top--n3','bottom--n2','shoes--n2','pair-back-hair_front-hair--n4','pair-top_hands--n3','pair-top_bottom--n2','multi-8-1--n1','multi-13-1--n5','multi-anatomy-5--n4','all-ai'];
const entries=[];
for(const suffix of cases){
 const c=report.cases.find(c=>c.id.endsWith('--'+suffix));
 if(!c)throw new Error('Frozen context missing: '+suffix);
 const layers=[],sources=[];
 for(const [i,layer] of c.layers.entries()){
  const file=layer.origin==='ai'
   ?path.join(local,layer.src.replace(/^.*\/v-[^/]+\//,''))
   :path.join(publicRoot,'.'+layer.src);
  const bytes=await fs.readFile(file),inner=namespace(strip(bytes.toString()),'gpt-r3-local-'+i);
  layers.push(layer.transform?`<g transform="${layer.transform}">${inner}</g>`:inner);
  sources.push({key:layer.key,origin:layer.origin,file,sha256:sha(bytes)});
 }
 const svg=wrap(layers.join('')),name=suffix.replaceAll('--','-');
 await fs.writeFile(path.join(out,name+'.svg'),svg);
 const candidate=await sharp(Buffer.from(svg),{density:216}).png().toBuffer();
 await fs.writeFile(path.join(out,name+'.png'),candidate);
 const nativeMarkup=[];
 for(const [i,layer]of c.nativeLayers.entries()){
  const inner=namespace(strip(await fs.readFile(path.join(publicRoot,'.'+layer.src),'utf8')),'gpt-r3-native-'+i);
  nativeMarkup.push(layer.transform?`<g transform="${layer.transform}">${inner}</g>`:inner);
 }
 const native=path.join(out,name+'-native.png');
 await sharp(Buffer.from(wrap(nativeMarkup.join(''))),{density:216}).png().toFile(native);
 entries.push({caseId:c.id,native,candidate:path.join(out,name+'.png'),sources});
}
const title=s=>Buffer.from(`<svg width="420" height="30"><text x="210" y="19" text-anchor="middle" font-family="Arial" font-size="12" fill="#554863">${s}</text></svg>`);
for(let page=0;page<Math.ceil(entries.length/4);page++){
 const cells=[];
 for(let row=0;row<4;row++){
  const e=entries[page*4+row],top=row*710;if(!e)continue;
  cells.push({input:title(e.caseId+' / FROZEN NATIVE'),left:0,top},{input:title('CURRENT GPT MATERIAL / UNSCORED'),left:420,top},
   {input:await sharp(await fs.readFile(e.native)).resize(420,678).png().toBuffer(),left:0,top:top+30},{input:await fs.readFile(e.candidate),left:420,top:top+30});
 }
 await sharp({create:{width:840,height:2840,channels:4,background:'#eeeaf3'}}).composite(cells).png().toFile(path.join(out,'contexts-'+(page+1)+'.png'));
}
await fs.writeFile(path.join(out,'provenance.json'),JSON.stringify({purpose:`Unscored local revision${revision} comparison against frozen Round${round} native combinations; same frozen seed, not a new independent score.`,seed:report.seed,frozenInputHash:report.inputHash,nativeHash:report.nativeHash,entries},null,2)+'\n');
// The independently judged standard body is distinct from compatible native
// targets. Keep a current complete-standard/body comparison beside this local
// iteration, without overwriting or relabeling the frozen formal study.
const study=JSON.parse(await fs.readFile(path.join(frozen,'standard-study/study.json'),'utf8'));
const standard=await sharp(await fs.readFile(path.join(local,'mannequin.svg')),{density:216}).png().toBuffer(),bodyCells=[];
for(const [i,c]of study.nativeContexts.entries()){
 const native=[];
 for(const [j,layer]of c.layers.entries())native.push(namespace(strip(await fs.readFile(path.join(publicRoot,'.'+layer.src),'utf8')),'gpt-r4-body-context-'+i+'-'+j));
 const x=i%3*840,y=Math.floor(i/3)*710;
 bodyCells.push({input:title('R'+round+' NATIVE '+c.context+' / SAME SEED'),left:x,top:y},{input:title('CURRENT COMPLETE STANDARD / UNSCORED'),left:x+420,top:y},
  {input:await sharp(Buffer.from(wrap(native.join(''))),{density:216}).png().toBuffer(),left:x,top:y+30},{input:standard,left:x+420,top:y+30});
}
await sharp({create:{width:2520,height:1420,channels:4,background:'#eeeaf3'}}).composite(bodyCells).png().toFile(path.join(out,'standard-body-contexts.png'));
console.log(JSON.stringify({rendered:entries.length,out}));

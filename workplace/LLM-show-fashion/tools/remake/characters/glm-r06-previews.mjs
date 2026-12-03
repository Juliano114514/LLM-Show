// Author evidence only: exact R05 contexts, no new sampling, scoring or catalog writes.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {wrap,strip,namespace} from '../../fashion-character.mjs';

const root=fileURLToPath(new URL('../../..',import.meta.url)),repo=path.dirname(root);
const work=path.join(root,'ai-workspace/workspace/glm'),before=path.join(root,'results/R05/glm'),out=path.join(work,'r06');
const runtime=path.join(root,'ai-workspace/runtime'),round=path.join(runtime,'review-rounds/round-65');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const {makeCases,nativeSelection,visualLayers}=await import(pathToFileURL(path.join(round,'review-model.mjs')));
const catalog=JSON.parse(await fs.readFile(path.join(round,'catalog.json')));
catalog.reviewSession=JSON.parse(await fs.readFile(path.join(round,'session.json')));
const old=catalog.characters.find(c=>c.id==='glm');
const prefixes=new Map([['/__glm_r06_before__/',before],['/__glm_r06_after__/',work]]);
async function localCharacter(folder,prefix){
 const manifest=JSON.parse(await fs.readFile(path.join(folder,'compatibility/manifest.json')));
 const map=items=>Object.fromEntries(Object.entries(items).map(([key,file])=>[key,prefix+'compatibility/'+file]));
 return {...old,layers:Object.fromEntries(Object.keys(old.layers).map(k=>[k,prefix+'parts/'+k+'.svg'])),
  anatomy:Object.fromEntries(Object.keys(old.anatomy).map(k=>[k,prefix+'anatomy-parts/'+k+'.svg'])),
  compatibility:{poses:Object.fromEntries(Object.entries(manifest.poses).map(([id,p])=>[id,{...p,layers:map(p.layers),anatomy:map(p.anatomy)}]))}};
}
const oldRole=await localCharacter(before,'/__glm_r06_before__/'),newRole=await localCharacter(work,'/__glm_r06_after__/');
async function compose(selection,role){
 const ledger=[],layers=[];
 for(const [i,e] of visualLayers(catalog,selection,role).entries()){
  const prefix=[...prefixes.keys()].find(k=>e.src.startsWith(k));
  const file=prefix?path.join(prefixes.get(prefix),e.src.slice(prefix.length)):path.join(runtime,e.src.slice(1));
  const bytes=await fs.readFile(file),markup=namespace(strip(bytes.toString()),'glm-r06-evidence-'+i);
  layers.push(e.transform?`<g transform="${e.transform}">${markup}</g>`:markup);
  ledger.push({key:e.key,ai:e.ai===true,src:e.src,transform:e.transform||null,sha256:sha(bytes)});
 }
 return {svg:wrap(layers.join('')),ledger};
}
const label=(s,w)=>Buffer.from(`<svg width="${w}" height="30"><text x="${w/2}" y="20" text-anchor="middle" font-family="Arial" font-size="13" fill="#423b4d">${s}</text></svg>`);
const reports=[];
await fs.mkdir(out,{recursive:true});
const ids=['glm--r65--pair-body_bottom--n2','glm--r65--pair-top_hands--n4','glm--r65--pair-top_bottom--n3'];
const panels=[];
for(const [i,id] of ids.entries()){
 const entry=makeCases(catalog,old).find(c=>c.id===id);
 const native=await compose(nativeSelection(catalog,entry.context),oldRole),a=await compose(entry.selection,oldRole),b=await compose(entry.selection,newRole);
 for(const [j,item] of [native,a,b].entries()){
  const file=`old-case-${i+1}-${['native','before','after'][j]}.svg`;
  await fs.writeFile(path.join(out,file),item.svg);
  const png=await sharp(Buffer.from(item.svg),{density:144}).png().toBuffer();
  panels.push({input:label(['R05 native context','R05 actual layers','R06 author draft'][j],280),left:j*300+10,top:i*505+5},
   {input:png,left:j*300+10,top:i*505+40});
 }
 reports.push({oldCaseId:id,selection:entry.selection,before:a.ledger,after:b.ledger,
  unselectedNativeSourcesPreserved:a.ledger.filter(e=>!e.ai).every(e=>b.ledger.some(q=>!q.ai&&q.key===e.key&&q.src===e.src&&q.sha256===e.sha256&&q.transform===e.transform))});
}
await sharp({create:{width:900,height:1515,channels:4,background:'#f2eff5'}}).composite(panels).png().toFile(path.join(out,'old-cases-before-after.png'));
const full=[];
const reference=await sharp(path.join(repo,'../ai-reference/glm/standard.jpg')).resize(340,678,{fit:'contain',background:'#fff'}).png().toBuffer();
full.push({input:label('Same-version reference',340),left:0,top:0},{input:reference,left:0,top:35});
for(const [i,folder] of [before,work].entries()){
 const png=await sharp(path.join(folder,'character.svg'),{density:216}).png().toBuffer();
 full.push({input:label(i?'R06 author draft':'R05 actual',420),left:340+i*420,top:0},{input:png,left:340+i*420,top:35});
}
await sharp({create:{width:1180,height:720,channels:4,background:'#f2eff5'}}).composite(full).png().toFile(path.join(out,'standard-before-after.png'));
async function detailBoard(name,files,box,scale){
 const width=box.width*scale,height=box.height*scale,pieces=[];
 for(const [i,file] of files.entries()){
  const png=await sharp(file,{density:72*scale}).extract(Object.fromEntries(Object.entries(box).map(([k,v])=>[k,v*scale]))).png().toBuffer();
  pieces.push({input:label(i?'R06 author draft':'R05 actual',width),left:i*(width+16),top:0},{input:png,left:i*(width+16),top:35});
 }
 await sharp({create:{width:2*width+16,height:height+45,channels:4,background:'#f2eff5'}}).composite(pieces).png().toFile(path.join(out,name));
}
await detailBoard('sleeve-waist-detail.png',[path.join(before,'character.svg'),path.join(work,'character.svg')],{left:36,top:54,width:64,height:61},6);
await detailBoard('native-silver-waist-detail.png',['old-case-1-before.svg','old-case-1-after.svg'].map(f=>path.join(out,f)),{left:45,top:88,width:47,height:35},8);
const standardLayers=[];
for(const key of Object.keys(old.layers)){
 const a=await fs.readFile(path.join(before,'parts',key+'.svg')),b=await fs.readFile(path.join(work,'parts',key+'.svg'));
 standardLayers.push({key,beforeSha256:sha(a),afterSha256:sha(b),changed:sha(a)!==sha(b)});
}
const mannequinSvgBytesUnchanged=sha(await fs.readFile(path.join(before,'mannequin.svg')))===sha(await fs.readFile(path.join(work,'mannequin.svg')));
const mannequinBefore=await sharp(path.join(before,'mannequin.svg'),{density:216}).ensureAlpha().raw().toBuffer();
const mannequinAfter=await sharp(path.join(work,'mannequin.svg'),{density:216}).ensureAlpha().raw().toBuffer();
const mannequinPixelsUnchanged=mannequinBefore.equals(mannequinAfter);
const compatibilityLayerChanges=[];
const currentCompatibility=JSON.parse(await fs.readFile(path.join(work,'compatibility/manifest.json')));
for(const [id,pose] of Object.entries(currentCompatibility.poses)){
 const changed=[];
 for(const [key,file] of Object.entries(pose.layers)){
  const a=await fs.readFile(path.join(before,'compatibility',file)),b=await fs.readFile(path.join(work,'compatibility',file));
  if(sha(a)!==sha(b))changed.push(key);
 }
 compatibilityLayerChanges.push({pose:id,changedLayers:changed});
}
const manifest={kind:'R06 GLM author evidence, not formal freeze or review',priorResults:'results/R05/glm',priorInputHash:old.inputHash,
 rulesVersion:'2026-11-26',scoresGenerated:false,standardLayers,mannequinSvgBytesUnchanged,mannequinPixelsUnchanged,
 mannequinComparison:'3x RGBA pixels; frozen exporter uses different SVG ID namespaces',compatibilityLayerChanges,oldCaseRegressions:reports,
 browserEvidence:'Unavailable: Chrome DevTools could not connect and the in-app browser access host was unavailable. PNG boards were directly viewed by the author.',
 sources:await Promise.all(['glm.mjs','glm-cloth.mjs','glm-standard-sleeves.mjs','glm-compatibility.mjs','glm-r06-previews.mjs'].map(async file=>({file,sha256:sha(await fs.readFile(path.join(root,'tools/remake/characters',file)))}))),
 unresolved:['Chest/pelvis turn and foot volume remain R05 geometry.','Headwear lace and fine hair ends remain R05 artwork.','Independent current-round native sampling, face/expression switching and formal review belong to root.']};
await fs.writeFile(path.join(out,'author-evidence.json'),JSON.stringify(manifest,null,2)+'\n');
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><title>GLM R06 author comparison</title><style>body{font:16px Arial;background:#f2eff5;color:#423b4d;margin:20px}img{max-width:100%;height:auto;display:block;margin:12px 0 28px}p{max-width:1000px}.normal{display:flex;gap:40px}.normal img{width:140px;height:226px}</style><h1>GLM R06 — author draft</h1><p>Actual R05 results against the current role-only draft. Same old native contexts, no new sampling or scores. Formal freeze and review remain with root.</p><div class="normal"><div>R05 native size<img src="../../../../results/R05/glm/character.svg"></div><div>R06 native size<img src="../character.svg"></div></div><h2>Reference and full set</h2><img src="standard-before-after.png"><h2>Book sleeve and skirt waist</h2><img src="sleeve-waist-detail.png"><h2>Old silver-top waist case</h2><img src="native-silver-waist-detail.png"><h2>Three exact R05 contexts</h2><img src="old-cases-before-after.png"><p>Unresolved: standard chest/pelvis turn, foot volume, headwear lace and hair-end refinement. No new formal score or full wardrobe acceptance is claimed.</p></html>`;
await fs.writeFile(path.join(out,'index.html'),html);
console.log(JSON.stringify({role:'glm',round:'R06',changedStandardLayers:standardLayers.filter(e=>e.changed).map(e=>e.key),mannequinPixelsUnchanged,compatibilityLayerChanges,oldNativeSourcesPreserved:reports.every(e=>e.unselectedNativeSourcesPreserved),evidence:'ai-workspace/workspace/glm/r06',scoresGenerated:false}));

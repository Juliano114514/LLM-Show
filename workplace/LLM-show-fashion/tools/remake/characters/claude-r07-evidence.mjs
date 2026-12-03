import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {namespace,strip,wrap,order} from '../../fashion-character.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const runtime=path.join(root,'ai-workspace/runtime'),work=path.join(root,'ai-workspace/workspace/claude');
const out=path.join(work,'r07-evidence'),phase=process.argv[2];
if(!['before','after'].includes(phase))throw Error('Use before or after');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const readJson=async file=>JSON.parse(await fs.readFile(file,'utf8'));
const publicFile=src=>path.resolve(runtime,'.'+src);
const reportFile=path.join(root,'results/R06/claude/review.json');
const review=await readJson(reportFile),ledger=await readJson(path.join(root,'results/R06/claude/browser/evidence.json'));
const frozenCatalog=await readJson(path.join(runtime,'review-rounds/round-66/catalog.json'));
const frozen=frozenCatalog.characters.find(c=>c.id==='claude');
const prefix=frozen.layers.bottom.split('/parts/')[0];
if(review.reportStatus!=='signed'||review.inputHash!==frozen.inputHash||ledger.inputHash!==review.inputHash)throw Error('Signed report / frozen role / browser ledger mismatch');
await fs.mkdir(path.join(out,phase),{recursive:true});
const protectedFiles=new Set([reportFile,path.join(root,'results/R06/claude/author.md'),path.join(root,'results/R06/claude/browser/evidence.json'),path.join(runtime,'catalog.json'),...['catalog.json','session.json','review-model.mjs','standard-outfit.mjs'].map(f=>path.join(runtime,'review-rounds/round-66',f))]);
for(const image of review.evidence.boards){
 const file=path.join(root,'results/R06/claude',image.file);
 if(hash(await fs.readFile(file))!==image.sha256)throw Error('Signed browser proof hash mismatch: '+image.file);
 protectedFiles.add(file);
}
for(const src of [...Object.values(frozen.layers),...Object.values(frozen.anatomy),...Object.values(frozen.compatibility.poses).flatMap(p=>[...Object.values(p.layers),...Object.values(p.anatomy)])])protectedFiles.add(publicFile(src));
for(const item of ledger.cases)for(const layer of [...item.nativeLayers,...item.mixedLayers])protectedFiles.add(publicFile(layer.path));
const protectedHashes={};
for(const file of protectedFiles)protectedHashes[path.relative(root,file)]=hash(await fs.readFile(file));
const currentHashes={};
for(const file of frozen.inputFiles.filter(f=>f.path.endsWith('.svg')||f.path==='compatibility/manifest.json')){
 const bytes=await fs.readFile(path.join(work,file.path));currentHashes[file.path]=hash(bytes);
 if(phase==='before'&&currentHashes[file.path]!==file.sha256)throw Error('Active source output differs from exact R06 input: '+file.path);
}
const manifest=await readJson(path.join(work,'compatibility/manifest.json'));
for(const file of ['character.svg','mannequin.svg',...order.map(k=>'parts/'+k+'.svg'),'compatibility/manifest.json']){
 const target=path.join(out,phase,file);await fs.mkdir(path.dirname(target),{recursive:true});
 await fs.copyFile(path.join(work,file),target);
}
for(const file of ['claude.mjs','claude-compatibility.mjs'])await fs.copyFile(new URL(file,import.meta.url),path.join(out,phase,file));

// Compose the exact captured layer list, including physical shoe transforms.
// Only selected Claude files change in the after image. Native assets and the
// independently locked selections remain the signed R06 ones.
async function compose(layers,name){
 const inputs=[];
 for(const [i,entry] of layers.entries()){
  const file=phase==='after'&&entry.source==='ai'&&entry.path.startsWith(prefix+'/')?path.join(work,entry.path.slice(prefix.length+1)):publicFile(entry.path);
  const bytes=await fs.readFile(file);
  if(phase==='before'&&entry.sha256&&hash(bytes)!==entry.sha256)throw Error('Frozen layer hash mismatch: '+entry.path);
  const inner=namespace(strip(bytes.toString()),'r07-'+name+'-'+i);
  inputs.push({slot:entry.slot,path:path.relative(root,file),sha256:hash(bytes),transform:entry.transform??null,source:entry.source});
  inputs.at(-1).markup=`<g${entry.transform?' transform="'+entry.transform+'"':''}>${inner}</g>`;
 }
 await fs.writeFile(path.join(out,phase,name+'.svg'),wrap(inputs.map(x=>x.markup).join('')));
 for(const x of inputs)delete x.markup;
 return inputs;
}
const assemblies={F1:await compose(ledger.full.layers,'F1')};
for(const [i,item] of ledger.cases.entries())assemblies['M'+(i+1)]=await compose(item.mixedLayers,'M'+(i+1));
const m2=ledger.cases[1],target=m2.mixed.__pose;
const diagnostic=m2.mixedLayers.map(entry=>entry.slot==='bottom'?{...entry,source:'ai',path:frozen.compatibility.poses[target].layers.bottom,sha256:frozen.inputFiles.find(f=>f.path==='compatibility/'+target+'/parts/bottom.svg').sha256}:entry);
assemblies['M2-plus-bottom-diagnostic']=await compose(diagnostic,'M2-plus-bottom-diagnostic');
for(const name of ['F1','M2','M2-plus-bottom-diagnostic']){
 await sharp(path.join(out,phase,name+'.svg'),{density:216}).flatten({background:'#fff'}).png().toFile(path.join(out,phase,name+'-3x.png'));
 if(name!=='M2')await sharp(path.join(out,phase,name+'.svg'),{density:432}).extract({left:57*6,top:101*6,width:40*6,height:75*6}).flatten({background:'#fff'}).png().toFile(path.join(out,phase,name+'-sash-6x.png'));
}
await fs.writeFile(path.join(out,phase,'inputs.json'),JSON.stringify({phase,iteration:'R07',defect:'CL-R06-01',baseline:prefix,inputHash:review.inputHash,reviewSha256:protectedHashes[path.relative(root,reportFile)],seed:review.seed,target,assemblies,currentHashes,protectedHashes},null,2)+'\n');
if(phase==='before'){
 await sharp(publicFile(prefix+'/reference.jpg')).extract({left:1000,top:1550,width:1300,height:2000}).resize({width:390}).png().toFile(path.join(out,'reference-sash.png'));
}else{
 const before=await readJson(path.join(out,'before/inputs.json'));
 const changedFiles=Object.keys(currentHashes).filter(f=>currentHashes[f]!==before.currentHashes[f]);
 const observedDrift=Object.keys(before.protectedHashes).filter(f=>before.protectedHashes[f]!==protectedHashes[f]);
 const liveCatalog=path.relative(root,path.join(runtime,'catalog.json'));
 const frozenInputsUnchanged=observedDrift.every(f=>f===liveCatalog);
 if(!frozenInputsUnchanged)throw Error('Immutable signed R06 proof or frozen inputs changed');
 const liveCatalogDrift=observedDrift.includes(liveCatalog)?{file:liveCatalog,before:before.protectedHashes[liveCatalog],after:protectedHashes[liveCatalog],note:'Observed live catalog change during work. Author commands only wrote Claude source/draft; regression uses frozen R06 assets, never this live catalog.'}:null;
 const oldManifest=await readJson(path.join(out,'before/compatibility/manifest.json'));
 const bindingsUnchanged=Object.keys(manifest.poses).every(id=>JSON.stringify(manifest.poses[id].binding)===JSON.stringify(oldManifest.poses[id].binding));
 const mannequinUnchanged=(await fs.readFile(path.join(out,'before/mannequin.svg'))).equals(await fs.readFile(path.join(out,'after/mannequin.svg')));
 const formalM2Unchanged=(await fs.readFile(path.join(out,'before/M2.svg'))).equals(await fs.readFile(path.join(out,'after/M2.svg')));
 const formalCasesUnchanged={};
 for(const name of ['M1','M2','M3'])formalCasesUnchanged[name]=(await fs.readFile(path.join(out,'before',name+'.svg'))).equals(await fs.readFile(path.join(out,'after',name+'.svg')));
 const pixelChanges={};
 for(const name of ['F1','M2-plus-bottom-diagnostic']){
  const images=[];
  for(const stage of ['before','after'])images.push(await sharp(path.join(out,stage,name+'.svg'),{density:432}).ensureAlpha().raw().toBuffer({resolveWithObject:true}));
  const a=images[0],b=images[1],bounds=[a.info.width,a.info.height,0,0];let changed=0;
  for(let y=0;y<a.info.height;y++)for(let x=0;x<a.info.width;x++){
   const offset=(y*a.info.width+x)*4;
   if(a.data.subarray(offset,offset+4).equals(b.data.subarray(offset,offset+4)))continue;
   changed++;bounds[0]=Math.min(bounds[0],x);bounds[1]=Math.min(bounds[1],y);bounds[2]=Math.max(bounds[2],x+1);bounds[3]=Math.max(bounds[3],y+1);
  }
  pixelChanges[name]={renderScale:6,changedPixels:changed,stageBounds:bounds.map(v=>Number((v/6).toFixed(3))),meaning:'Pixel difference locates actual visual changes; it is not an art score.'};
 }
 const sourceHashes={};
 for(const file of ['claude.mjs','claude-compatibility.mjs','claude-r07-evidence.mjs'])sourceHashes[file]=hash(await fs.readFile(new URL(file,import.meta.url)));
 const outputHashes={};
 for(const file of ['character.svg','parts/bottom.svg','compatibility/manifest.json'])outputHashes[file]=hash(await fs.readFile(path.join(work,file)));
 const changes={iteration:'R07',defect:'CL-R06-01',changedFiles,sourceHashes,outputHashes,frozenInputsUnchanged,protectedFileCount:Object.keys(protectedHashes).length,liveCatalogDrift,bindingsUnchanged,mannequinUnchanged,formalM2Unchanged,formalCasesUnchanged,pixelChanges,sourceRole:'claude',baseline:prefix,formalSampling:'R06 selections reused for author regression. R07 formal sample remains independently controlled by the judge.',remaining:['CL-R06-01 dense hem layers are still simplified.','CL-R06-02 repeated hair highlights and missing fine braids remain.','CL-R06-03 shoulder/thorax and book palm volume remain.','CL-R06-04 chest folds and regular hem returns remain.']};
 await fs.writeFile(path.join(out,'changes.json'),JSON.stringify(changes,null,2)+'\n');
 const caption=label=>Buffer.from(`<svg width="840" height="30"><text x="210" y="22" font-family="Arial" text-anchor="middle">R06 frozen / ${label}</text><text x="630" y="22" font-family="Arial" text-anchor="middle">R07 draft / ${label}</text></svg>`);
 for(const [name,file,width,height] of [['full','F1-3x.png',420,678],['sash','F1-sash-6x.png',240,450],['compatible','M2-plus-bottom-diagnostic-sash-6x.png',240,450]]){
  const panels=[{input:caption(name),left:0,top:0}];
  for(const [i,stage] of ['before','after'].entries())panels.push({input:await fs.readFile(path.join(out,stage,file)),left:i*420+Math.floor((420-width)/2),top:30});
  await sharp({create:{width:840,height:height+30,channels:4,background:'#fff'}}).composite(panels).png().toFile(path.join(out,name+'-before-after.png'));
 }
 const html=`<!doctype html><meta charset="utf-8"><title>Claude R07 author regression</title><style>body{font:15px system-ui;background:#eeeae5;color:#43392f;margin:20px}section{display:inline-block;vertical-align:top;background:white;padding:12px;margin:8px}h1{font-size:22px}table{border-collapse:collapse}th,td{padding:8px;text-align:center}img{display:block}p{max-width:900px}</style><h1>Claude R07 author proof — CL-R06-01</h1><p>Exact signed R06 baseline versus local R07 draft. Author regression only; no new formal draw or score. Same standard composite and native-body-5 arrangement. The supplementary bottom view adds only Claude bottom to the fixed M2 arrangement.</p><section><h2>Normal size</h2><table><tr><th>R06 frozen</th><th>R07 draft</th></tr><tr><td><img width="140" src="before/F1.svg"></td><td><img width="140" src="after/F1.svg"></td></tr></table></section><section><h2>Visible source design</h2><img width="260" src="reference-sash.png"></section>${[['Full composite','full'],['Sash at 6x','sash'],['Compatible target, diagnostic at 6x','compatible']].map(([title,name])=>`<section><h2>${title}</h2><img width="840" src="${name}-before-after.png"></section>`).join('')}<section><h2>Fixed formal M2: top + hands, unchanged</h2><table><tr><th>R06 frozen</th><th>R07 draft</th></tr><tr><td><img width="280" src="before/M2.svg"></td><td><img width="280" src="after/M2.svg"></td></tr></table></section>`;
 await fs.writeFile(path.join(out,'index.html'),html);
 const handoff=`# Claude Fashion R07 author handoff

Status: R07 draft complete; independent review pending. No author score or acceptance. Stop here before R08.

## Exact baseline and selected defect

- Signed report: results/R06/claude/review.json; judge ${review.judge}; signed ${review.signedAt}.
- R06 inputHash: \`${review.inputHash}\`.
- Report SHA-256: \`${before.reviewSha256}\`.
- Frozen role root: \`${prefix}\`.
- Before editing, all ${Object.keys(before.currentHashes).length} captured live SVG/manifest files matched the recorded frozen R06 input hashes. All five signed browser boards were opened by the author and their hashes verified by this evidence script.
- Selected P1: CL-R06-01. This iteration addresses its visible asymmetric orange upper apron and waist-side long black pendant. Dense fine hem layers from the same finding remain unresolved.

## Concrete vector changes and material impact

1. \`claude.mjs / asymmetricSash()\`: distinct orange upper apron with an oblique edge, approximately stage x68–92, y105–173; it no longer reads solely as the uninterrupted floor-length stripe. The original long insert remains behind it.
2. A copper returned lining and short cast separate the apron tip from the lower insert. A narrow black side facing and double warm-gold piping identify the folded cut edge. Local orange planes follow the hanging cloth and the fold; no recolor of the original layers.
3. The existing corset covers the same waist anchor. A long black tail, shorter orange tab, bead chain and small linen-gold tassel hang from beneath it, following the visible standard reference. Original skirt rosettes remain above the apron edge where they overlap.
4. \`claude-compatibility.mjs\`: existing bottom-only generation updates the same design in all 12 actual compatible targets. The existing foot-dependent projection affects only the lower apron tip; no new pose or fit rule was added.
5. \`claude-r07-evidence.mjs\`: role-local before/after composition, hash manifest and author evidence generation. No tests were added.

## Connectivity and protected neighbors

- Only standard \`bottom\` and the twelve compatible \`bottom\` art layers changed. Character/full-compatible composites and local metadata were regenerated accordingly.
- Top, corset, cape, sleeves, hair, face, expression, headwear, skin/anatomy, hands, fingers, book and shoes retain their exact prior exported bytes.
- Shoulder/elbow/wrist/book-contact, pelvis/knee/ankle/foot coordinates and paint are unchanged. Complete mannequin bytes are unchanged: ${mannequinUnchanged}. All twelve target bindings are unchanged: ${bindingsUnchanged}.
- The signed R06 M1, M2 and M3 actual layer-list composites are byte-identical before/after: ${JSON.stringify(formalCasesUnchanged)}. Their sampled slots do not include bottom; this proves preservation of these cases, not a new judgment on the changed skirt.
- Supplementary \`M2-plus-bottom-diagnostic\` retains M2's exact native-body-5, native assets, physical shoe transforms, Claude top and hands, adding only Claude compatible bottom. It is an author diagnostic, not a replacement formal case or fresh random sample.

## Executed validation and exact proof

- \`node tools/remake/build.mjs claude\` completed successfully, including SVG path/reference guards and rendering.
- \`node tools/remake/characters/claude-compatibility.mjs --bottom-only\` completed for all 12 targets. Existing structural/provenance validation: ${manifest.validation.valid}. This does not establish visual acceptance.
- \`node --check\` passed for the three edited/new Claude source files.
- [Normal-size and detailed gallery](index.html), [full before/after](full-before-after.png), [standard sash 6x](sash-before-after.png), [same compatible target 6x](compatible-before-after.png).
- Exact composed SVGs and source snapshots are in \`before/\` and \`after/\`; their input lists preserve paths, hashes, transforms and the fixed R06 selections. [Change manifest](changes.json).
- F1 changed pixels at 6x: ${pixelChanges.F1.changedPixels}; native-stage bounds ${JSON.stringify(pixelChanges.F1.stageBounds)}. Same-target diagnostic bounds ${JSON.stringify(pixelChanges['M2-plus-bottom-diagnostic'].stageBounds)}. Pixel differences locate the actual edit; they assign no score.
- Character SHA-256: \`${outputHashes['character.svg']}\`.
- Bottom SHA-256: \`${outputHashes['parts/bottom.svg']}\`.

## Evidence boundary and remaining work

All immutable signed R06 proof and frozen inputs remain unchanged: ${frozenInputsUnchanged}. ${liveCatalogDrift?'A live runtime/catalog.json hash change was observed during this turn and recorded in changes.json. Author commands wrote only the allowed Claude source/draft; the catalog was neither edited nor restored. All regression images use the frozen R06 assets instead of that changing live catalog.':'The watched live runtime/catalog.json hash is unchanged.'}

The browser new-page action was blocked by the tool approval gate (approval policy never). No new browser screenshot, expression-switch run or formal acceptance is claimed. Existing signed R06 browser proof was reviewed locally; R07 proof is SVG/PNG rendered from the recorded actual layer lists.

${changes.remaining.map(item=>'- '+item).join('\n')}

No other role, shared runtime/catalog/tooling, references, earlier results, review hashes or scoring records were written. No GitNexus, HDC, Feishu, agents, tests, commit, push or publication.
`;
 await fs.writeFile(path.join(out,'R07-AUTHOR-HANDOFF.md'),handoff);
}
console.log(JSON.stringify({iteration:'R07',phase,baseline:prefix,verifiedSignedProofs:review.evidence.boards.length,output:out}));

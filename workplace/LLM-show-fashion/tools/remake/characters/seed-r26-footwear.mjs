import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const root=path.resolve(import.meta.dirname,'../../..'),repo=path.resolve(root,'../..');
const source=path.join(root,'ai-workspace/workspace/seed/r06-standard'),out=path.join(root,'results/R26/seed/author');
const sharp=createRequire(import.meta.url)(path.join(root,'../LLM-show-classic/tools/.deps/node_modules/sharp'));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
await fs.mkdir(out,{recursive:true});
const before=await fs.readFile(path.join(source,'character.svg'));
const frozen=await fs.readFile(path.join(root,'results/R25/seed/character.svg'));
if(!before.equals(frozen))throw new Error('Expected retained R25 Seed');
for(const file of ['character.svg','parts/shoes.svg','parts/top.svg']){
 const b=await fs.readFile(path.join(source,file));const name=file==='character.svg'?'character':path.basename(file,'.svg');
 await sharp(b).flatten({background:'#f7f5f0'}).png().toFile(path.join(out,'before-'+name+'-1x.png'));
 const png=await sharp(b).png().toBuffer();await sharp(png).resize(560,904,{kernel:'nearest'}).flatten({background:'#f7f5f0'}).png().toFile(path.join(out,'before-'+name+'-4x.png'));
}
const refs=['standard.jpg','a-pose.png','drawing-study/01-hair.png','drawing-study/02-garment-parts.png','drawing-study/03-dressing-sequence.png','drawing-study/04-accessories.png'];
const refHashes={};for(const file of refs){const p=path.join(repo,'ai-reference/seed',file),name=file.replace('drawing-study/','').replace(/\.(jpg|png)$/,'');refHashes[file]=sha(await fs.readFile(p));await sharp(p).resize({width:1150,height:1600,fit:'inside'}).jpeg({quality:94}).toFile(path.join(out,'ref-'+name+'.jpg'));}
await fs.writeFile(path.join(out,'reference-hashes.json'),JSON.stringify(refHashes,null,2)+'\n');
console.log(JSON.stringify({baselineSha256:sha(before),source,out,referenceImages:6}));

// R26 changes visible footwear interiors only. Existing outer silhouettes,
// sock masks, registration transforms, anatomy and all other slots are retained.
if(process.argv.includes('--apply')){
 const {spawnSync}=await import('node:child_process');
 const {order,strip,wrap}=await import('../../fashion-character.mjs');
 const {assertSvgPathCommands}=await import('../svg-path-commands.mjs');
 const polygon=(pts,fill)=>`<polygon points="${pts}" fill="${fill}"/>`;
 const ring=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx=".84" ry=".88" fill="#68bfd2"/><ellipse cx="${x}" cy="${y}" rx=".38" ry=".43" fill="#f3f2fa"/>`;
 const buckle=(x,y,lean=0)=>`<g transform="translate(${x} ${y}) skewY(${lean})">`+polygon('0,0 2.2,0 2.2,2.45 0,2.45','#6878aa')+polygon('.25,.2 1.95,.2 1.95,2.16 .25,2.16','#d7e4f2')+polygon('.67,.58 1.53,.58 1.53,1.78 .67,1.78','#44a9c4')+polygon('.25,.2 1.95,.2 1.95,.54 .25,.54','#f2f7fb')+'</g>';
 const near=()=>{
  const art=polygon('65.1,200.0 69.2,199.25 73.9,200.0 74.05,203.05 71.6,204.5 65.4,203.45','#68759b')+
   polygon('66.8,200.45 68.45,199.8 71.9,200.12 72.65,205.28 70.3,206.0 66.65,205.2','#f3f0fa')+
   polygon('71.15,200.18 71.9,200.12 72.65,205.28 71.75,205.55 71.43,202.35','#c1c6df')+
   polygon('65.35,202.9 69.2,203.22 73.85,202.83 74.15,204.7 70.3,205.45 65.55,204.97','#5d53b6')+
   polygon('66.15,203.0 69.2,203.22 73.85,202.83 73.93,203.43 69.15,203.87 66.0,203.56','#8c84d9')+
   buckle(65.55,203.25,-4)+ring(69.6,201.55)+
   polygon('66.7,206.9 69.7,206.65 73.4,207.03 74.0,208.4 70.15,208.12 66.45,208.45','#5faabe')+
   polygon('67.1,206.96 69.7,206.65 73.4,207.03 73.63,207.69 70.05,207.45 66.83,207.84','#f0f2fa')+
   polygon('66.75,209.05 70.1,208.76 74.12,209.2 75.72,211.67 73.95,211.01 70.2,210.1 67.23,210.24','#c7d5e5')+
   polygon('67.4,210.48 70.6,210.16 74.9,211.34 73.48,211.5 70.2,211.04 67.7,211.15','#fcfaff')+
   polygon('63.45,213.7 66.0,214.32 69.05,214.9 69.1,215.7 65.1,215.18 63.48,214.6','#6dc4d2')+
   polygon('71.8,214.5 75.0,214.4 78.82,214.2 79.0,215.5 77.6,216.58 73.1,216.8 71.65,216.2','#6555ad')+
   polygon('63.55,215.2 67.0,216.0 71.72,216.35 77.8,215.96 77.4,216.67 72.1,217.03 66.0,216.6 63.83,215.95','#3f4b80')+
   polygon('72.25,214.55 75.35,214.5 77.9,214.37 77.66,214.91 74.0,215.07 72.05,215.02','#9586cc');
  return art;
 };
 const far=()=>polygon('90.95,193.65 93.7,192.95 96.7,193.15 97.25,195.45 92.05,197.2','#64749b')+
  polygon('92.35,193.8 94.0,193.35 95.8,193.45 98.2,198.76 96.6,199.72 93.6,197.1','#f3f0fa')+
  polygon('95.25,193.45 95.8,193.45 98.2,198.76 97.45,199.22 96.1,196.8','#c2c9df')+
  polygon('91.35,195.5 96.6,194.75 97.8,196.5 92.2,198.05','#5049a4')+
  polygon('91.35,195.5 96.6,194.75 96.95,195.32 92.0,196.25','#8a82ce')+buckle(95.8,195.5,-10)+ring(93.75,194.55)+
  polygon('94.5,199.25 98.65,198.37 100.6,199.74 96.1,201.08','#51a4c1')+
  polygon('94.8,199.25 98.65,198.37 99.4,198.91 95.75,200.12','#f0f3fa')+
  polygon('99.35,201.45 102.1,201.0 106.5,202.67 107.9,203.56 103.85,202.88 101.0,202.58','#fcfaff')+
  polygon('93.85,204.4 98.2,205.65 103.5,206.7 104.55,207.45 99.2,206.7 94.9,205.45','#68bdcd')+
  polygon('106.8,204.8 110.65,204.68 110.88,206.25 109.35,207.5 106.95,208.0 105.9,207.32','#6455a9')+
  polygon('94.3,205.45 99.3,207.05 104.7,208.05 108.3,208.0 107.2,208.42 103.7,208.23 98.4,206.85 94.5,205.95','#434f83');
 const compatibleLeft=()=>polygon('54.1,199.4 57.4,198.45 60.8,199.55 60.35,202.0 54.1,203.3','#68759b')+
  polygon('55.2,199.55 57.4,199.18 59.7,199.6 60.03,204.7 57.6,205.45 54.9,204.7','#f2eff9')+
  polygon('59.08,199.5 59.7,199.6 60.03,204.7 59.12,205.02 59.05,202.15','#c1c7dd')+
  polygon('53.8,202.9 57.4,203.35 60.67,203.03 61.05,205.2 57.48,206.0 53.55,205.47','#5e52b5')+
  polygon('53.8,202.9 57.4,203.35 60.67,203.03 60.77,203.69 57.4,204.08 53.76,203.61','#9587d6')+buckle(53.92,203.15,-3)+ring(57.5,201.0)+
  polygon('54.65,207.45 57.23,207.08 59.65,207.55 60.4,208.9 57.55,208.48 54.27,209.09','#58adc3')+
  polygon('54.65,207.45 57.23,207.08 59.65,207.55 59.94,208.05 57.5,207.8 54.48,208.31','#f2f2fa')+
  polygon('54.18,211.3 56.22,210.4 58.38,210.58 60.4,212.42 58.0,211.55 55.5,211.96','#fbfaff')+
  polygon('51.35,216.6 54.2,217.9 56.78,218.26 56.5,219.03 53.45,218.6 51.5,217.64','#66c0cf')+
  polygon('56.5,219.15 59.3,218.47 62.75,217.7 63.1,218.61 62.0,220.15 59.76,221.03 56.22,221.21 55.8,220.3','#6859b2')+
  polygon('51.75,218.82 54.2,220.03 57.9,220.65 61.2,220.3 60.3,221.13 57.3,221.4 53.4,220.4 51.93,219.53','#424c80');
 const compatibleRight=()=>polygon('74.4,199.0 77.5,198.16 80.65,198.9 80.9,201.2 75.0,202.65','#64739b')+
  polygon('75.6,199.2 77.7,198.8 79.65,199.1 81.2,203.6 78.7,204.75 75.8,202.76','#f4f1fa')+
  polygon('79.05,199.03 79.65,199.1 81.2,203.6 80.45,204.0 79.57,201.33','#c5c9e0')+
  polygon('73.8,201.93 77.75,201.74 80.6,201.15 81.64,203.7 77.9,204.8 73.7,204.67','#5049a9')+
  polygon('74.0,201.93 77.75,201.74 80.6,201.15 80.92,201.85 77.7,202.43 73.93,202.59','#9288d5')+buckle(79.45,202.2,-12)+ring(77.4,200.35)+
  polygon('75.7,206.15 78.4,205.75 80.65,206.88 81.67,208.43 79.0,207.45 76.2,207.26','#58abc2')+
  polygon('75.7,206.15 78.4,205.75 80.65,206.88 81.0,207.39 78.3,206.45 76.02,206.83','#f3f3fa')+
  polygon('81.15,209.1 84.25,210.0 87.15,212.2 85.8,212.2 82.2,210.7 80.6,210.36','#fcfaff')+
  polygon('73.24,211.86 77.38,213.49 81.1,214.9 82.24,215.98 77.7,214.45 74.24,213.3','#65c0ce')+
  polygon('85.83,214.82 88.1,214.3 90.5,214.15 91.15,215.0 90.65,216.65 88.42,217.64 85.7,217.39 84.86,216.48','#6555ad')+
  polygon('74.0,213.7 78.65,215.46 83.1,216.93 87.5,217.66 86.6,218.0 82.83,217.51 78.05,215.95 74.25,214.4','#434e82');
 function groupRange(s,re){const match=re.exec(s);if(!match)throw new Error('Missing footwear group '+re);const tokens=/<g\b[^>]*>|<\/g>/g;tokens.lastIndex=match.index;let depth=0,m;while((m=tokens.exec(s))){depth+=m[0].startsWith('</')?-1:1;if(!depth)return{start:match.index,end:tokens.lastIndex,close:m.index,open:match[0]};}throw new Error('Unclosed footwear group');}
 function insert(s,re,art,clipId,makeClip=false){const r=groupRange(s,re),old=s.slice(r.start,r.end);const outer=old.match(/<path\b[^>]*d="([^"]+)"/)?.[1];if(makeClip&&!outer)throw new Error('Missing original authored shoe contour');const defs=makeClip?`<defs><clipPath id="${clipId}"><path d="${outer}"/></clipPath></defs>`:'';const add=defs+`<g data-component="seed-r26-tongue-double-straps-and-colored-sole" clip-path="url(#${clipId})">${art}</g>`;return s.slice(0,r.close)+add+s.slice(r.close);}
 async function allFiles(dir){let arr=[];for(const e of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);arr.push(...(e.isDirectory()?await allFiles(p):[p]));}return arr;}
 const files=await allFiles(source),old=new Map(await Promise.all(files.map(async p=>[path.relative(source,p).split(path.sep).join('/'),await fs.readFile(p)])));
 const manifest=JSON.parse(old.get('compatibility/manifest.json')),beforeManifest=JSON.stringify(manifest),beforeTarget=Object.fromEntries(Object.entries(manifest.poses).map(([id,v])=>[id,v.targetGeometryHash]));
 if(Object.keys(manifest.poses).length!==12)throw new Error('Expected twelve compatible targets');
 await fs.writeFile(path.join(out,'before-hashes.json'),JSON.stringify(Object.fromEntries([...old].map(([f,b])=>[f,sha(b)])),null,2)+'\n');
 await fs.writeFile(path.join(out,'before-compatibility-manifest.json'),beforeManifest+'\n');
 const changes=[];let standard=old.get('parts/shoes.svg').toString();
 standard=insert(standard,/<g id="r08-standard-bearing-sneaker"[^>]*>/,near(),'r09-bearing-shoe-cut');
 standard=insert(standard,/<g id="r08-standard-lifted-sneaker"[^>]*>/,far(),'r09-lifted-shoe-cut');
 changes.push(['parts/shoes.svg',standard]);
 for(const[id,pose]of Object.entries(manifest.poses)){
  const rel='compatibility/'+pose.layers.shoes;let s=old.get(rel).toString();
  s=insert(s,/<g data-component="seed-left-trainer-master"[^>]*>/,compatibleLeft(),'seed-r26-left-detail-cut',true);
  s=insert(s,/<g data-component="seed-right-trainer-master"[^>]*>/,compatibleRight(),'seed-r26-right-detail-cut',true);
  changes.push([rel,s]);pose.hashes['layers.shoes']=sha(s);
  pose.provenance.push({round:'R26',part:'shoes / separate tongue, upper strap with buckle, lower instep strip and colored sole faces',method:'Original polygonal interior faces fitted to each existing left/right trainer master, using its retained registration transform and existing authored outer contour for clipping. No contour, body/foot datum, target geometry, sock masks, anatomy, hands or adapter changes. New visible shapes use basic closed polygons and ellipses; no copied native asset geometry.',compatibilityGeometryChanged:false});
 }
 manifest.r26Notes='Standard and twelve compatible shoes: distinct pale tongues, violet upper straps with outer silver/cyan buckles, separate pale/cyan lower instep straps, narrow vamp returns and cyan/violet sole faces. All previous target/master transforms, outer contours, stockings and native target geometry remain exact.';
 manifest.r26SourceSha256=sha(await fs.readFile(fileURLToPath(import.meta.url)));
 for(const[rel,text]of changes)await fs.writeFile(path.join(source,rel),text);
 await fs.writeFile(path.join(source,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 const meta=JSON.parse(old.get('manifest.json'));meta.iteration='R26';meta.r26Authoring={part:'shoes',code:'tools/remake/characters/seed-r26-footwear.mjs',baselineCharacterSha256:sha(before),contoursPreserved:true,compatibleTargets:12};
 await fs.writeFile(path.join(source,'manifest.json'),JSON.stringify(meta,null,2)+'\n');
 const assembled=spawnSync(process.execPath,['tools/remake/assemble-standard-layers.mjs','seed','--outfit-only'],{cwd:root,encoding:'utf8'});if(assembled.status!==0)throw new Error(assembled.stderr||assembled.stdout);
 const after=await fs.readFile(path.join(source,'character.svg'));await fs.writeFile(path.join(out,'before-character.svg'),before);await fs.writeFile(path.join(out,'before-shoes.svg'),old.get('parts/shoes.svg'));await fs.writeFile(path.join(root,'results/R26/seed/character.svg'),after);await fs.copyFile(path.join(source,'mannequin.svg'),path.join(root,'results/R26/seed/mannequin.svg'));
 for(const[name,svg]of [['after-character',after],['after-shoes',Buffer.from(standard)]]){const png=await sharp(svg).png().toBuffer();await sharp(png).flatten({background:'#f7f5f0'}).png().toFile(path.join(out,name+'-1x.png'));await sharp(png).resize(560,904,{kernel:'nearest'}).flatten({background:'#f7f5f0'}).png().toFile(path.join(out,name+'-4x.png'));}
 const compatRows=[];const compatBeforeRows=[];let idx=0;
 for(const[id,pose]of Object.entries(manifest.poses)){
  const compose=async(beforeMode)=>{const chunks=[];for(const key of order){const rel=pose.layers[key]?'compatibility/'+pose.layers[key]:'parts/'+key+'.svg';const bytes=beforeMode?old.get(rel):await fs.readFile(path.join(source,rel));if(bytes)chunks.push(strip(bytes.toString()));}return wrap(chunks.join(''));};
  const afterSvg=await compose(false),beforeSvg=await compose(true);await fs.writeFile(path.join(out,id+'.svg'),afterSvg);
  compatRows.push({input:await sharp(Buffer.from(afterSvg)).flatten({background:'#f7f5f0'}).png().toBuffer(),left:(idx%4)*140,top:Math.floor(idx/4)*226});
  compatBeforeRows.push({input:await sharp(Buffer.from(beforeSvg)).flatten({background:'#f7f5f0'}).png().toBuffer(),left:(idx%4)*140,top:Math.floor(idx/4)*226});idx++;
 }
 for(const[name,rows]of [['before',compatBeforeRows],['after',compatRows]])await sharp({create:{width:560,height:678,channels:4,background:'#f7f5f0'}}).composite(rows).png().toFile(path.join(out,name+'-compatible-12-1x.png'));
 const allowed=new Set([...changes.map(x=>x[0]),'character.svg','compatibility/manifest.json','manifest.json']);const changed=[];
 for(const[rel,b]of old){const n=await fs.readFile(path.join(source,rel));if(!b.equals(n)){if(!allowed.has(rel))throw new Error('Unexpected changed source '+rel);changed.push(rel);}}
 const topology=[];for(const[rel,text]of changes){assertSvgPathCommands(text,rel);const ids=[...text.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);if(new Set(ids).size!==ids.length)throw new Error('Duplicate IDs '+rel);for(const m of text.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!ids.includes(m[1]))throw new Error('Unresolved ref '+rel+' '+m[1]);const oldText=old.get(rel).toString();const transforms=x=>[...x.matchAll(/<g\b[^>]*transform="([^"]+)"[^>]*>/g)].map(m=>m[1]).filter(t=>!t.startsWith('translate(65.55 ')&&!t.startsWith('translate(95.8 ')&&!t.startsWith('translate(53.92 ')&&!t.startsWith('translate(79.45 '));topology.push({file:rel,sourceOuterPathsRetained:[...oldText.matchAll(/<path\b[^>]*d="([^"]+)"/g)].every(m=>text.includes(m[0])),existingTransformsRetained:transforms(oldText).every(t=>transforms(text).includes(t))});}
 if(topology.some(r=>!r.sourceOuterPathsRetained||!r.existingTransformsRetained))throw new Error('Original contour/transform changed');
 if(JSON.stringify(beforeTarget)!==JSON.stringify(Object.fromEntries(Object.entries(manifest.poses).map(([id,v])=>[id,v.targetGeometryHash]))))throw new Error('Native target geometry changed');
 const audit={round:'R26',internalRound:86,role:'seed',baseline:'R25',beforeCharacterSha256:sha(before),afterCharacterSha256:sha(after),changedSourceFiles:changed,preservedSourceFiles:old.size-changed.length,compatiblePoseCount:12,topology,targetGeometryHashes:beforeTarget,mannequinUnchanged:old.get('mannequin.svg').equals(await fs.readFile(path.join(source,'mannequin.svg'))),anatomyUnchanged:[...old].filter(([f])=>f.startsWith('anatomy-parts/')||/\/anatomy\//.test(f)).every(([f,b])=>topology&&!changed.includes(f)),adapterFiles:[...old.keys()].filter(f=>f.includes('adapter')||f==='integration.json'),sourceFeedbackSha256:sha(await fs.readFile(path.join(root,'results/R25/seed/feedback.md'))),referenceHashes:refHashes,sharedCatalogWritten:false,scoringPerformed:false,nextRoundStarted:false,newVisibleGeometry:'Filled polygons and ellipses; no new painted curve/gradient, no variable-width stroke. Preserved baseline contour reused only for clipping.',limitations:'One-round footwear revision only. R25 remaining sleeve, hair, skirt and small-accessory feedback stays open for independent review; no score claim.'};
 await fs.writeFile(path.join(out,'verification.json'),JSON.stringify(audit,null,2)+'\n');console.log(JSON.stringify({round:'R26',role:'seed',changed:changed.length,compatible:12,hash:audit.afterCharacterSha256}));
}


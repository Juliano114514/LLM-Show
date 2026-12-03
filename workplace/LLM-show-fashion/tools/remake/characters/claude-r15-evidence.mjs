import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {namespace,strip,wrap} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const runtime=path.join(root,'ai-workspace/runtime'),work=path.join(root,'ai-workspace/workspace/claude'),out=path.join(work,'r15-evidence');
const phase=process.argv[2];if(!['before','after'].includes(phase))throw Error('Use before or after');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),read=async f=>JSON.parse(await fs.readFile(f,'utf8'));
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const report=await read(path.join(root,'results/R14/claude/review.json')),ledger=await read(path.join(root,'results/R14/claude/browser/evidence.json'));
const reportSha256=sha(await fs.readFile(path.join(root,'results/R14/claude/review.json'))),feedbackSha256=sha(await fs.readFile(path.join(root,'results/R14/claude/feedback.md')));
if(reportSha256!=='c23042c3ba41995f50cb1bcdb80262a6dd45d01245939fa89b97d4c2c999a89b'||feedbackSha256!=='104ef79ef106e04ce5183362cfb5b1a50da1b48efea2524a0f7749a029ee7f8b'||report.reportStatus!=='signed'||report.verdict!=='passed')throw Error('Passed signed R14 mismatch');
const catalog=await read(path.join(runtime,'review-rounds/round-74/catalog.json')),frozen=catalog.characters.find(c=>c.id==='claude'),prefix=frozen.layers.bottom.split('/parts/')[0];
if(report.inputHash!==frozen.inputHash)throw Error('Frozen input mismatch');
await fs.mkdir(path.join(out,phase),{recursive:true});
const currentHashes={},protectedHashes={},sourceHashes={};
for(const f of frozen.inputFiles.filter(f=>f.path.endsWith('.svg')||f.path==='compatibility/manifest.json')){
 currentHashes[f.path]=sha(await fs.readFile(path.join(work,f.path)));
 if(phase==='before'&&currentHashes[f.path]!==f.sha256)throw Error('Active/frozen drift '+f.path);
}
async function protect(file){protectedHashes[path.relative(root,file)]=sha(await fs.readFile(file));}
async function protectTree(dir){for(const e of await fs.readdir(dir,{withFileTypes:true})){const f=path.join(dir,e.name);if(e.isDirectory())await protectTree(f);else await protect(f);}}
await protectTree(path.join(root,'results/R14/claude'));
for(const dir of ['r07-evidence','r07-native-evidence','r08-evidence','r09-evidence','r10-evidence','r11-evidence','r12-evidence','r13-evidence','r14-evidence'])await protectTree(path.join(work,dir));
for(const board of report.evidence.boards)if(sha(await fs.readFile(path.join(root,'results/R14/claude',board.file)))!==board.sha256)throw Error('Signed board drift');
for(const f of ['catalog.json','session.json','review-model.mjs','standard-outfit.mjs'])await protect(path.join(runtime,'review-rounds/round-74',f));
for(const src of [...Object.values(frozen.layers),...Object.values(frozen.anatomy),...Object.values(frozen.compatibility.poses).flatMap(p=>[...Object.values(p.layers),...Object.values(p.anatomy)])])await protect(path.resolve(runtime,'.'+src));
await protect(path.join(root,'ai-workspace/state/fashion-art-direction.md'));
const sourceFiles=['claude.mjs','claude-back-hair.mjs','claude-source-anatomy.mjs','claude-materials.mjs','claude-compatibility.mjs','claude-standard-sleeves.mjs','claude-cloth-volume.mjs','claude-footwear.mjs'];
for(const file of sourceFiles){const b=await fs.readFile(new URL(file,import.meta.url));sourceHashes[file]=sha(b);await fs.writeFile(path.join(out,phase,file),b);}
const main=await fs.readFile(new URL('claude.mjs',import.meta.url),'utf8');
const orangeApronSha256=sha(main.slice(main.indexOf('function asymmetricSash('),main.indexOf('\nfunction ',main.indexOf('function asymmetricSash(')+10)));
for(const file of ['character.svg','mannequin.svg','parts/body.svg','parts/top.svg','parts/hands.svg','parts/fingers.svg','parts/prop.svg','parts/front-hair.svg','parts/bottom.svg','compatibility/manifest.json']){
 await fs.mkdir(path.dirname(path.join(out,phase,file)),{recursive:true});await fs.copyFile(path.join(work,file),path.join(out,phase,file));
}
const assemblies={};
const cases=[['F1',ledger.full.layers],['B1',ledger.standardBody.layers],...ledger.cases.map((c,i)=>['M'+(i+1),c.mixedLayers]),...ledger.priorRegression.cases.map((c,i)=>['P'+(i+1),c.currentLayers])];
async function assemble(name,layers,stage=phase){
 const records=[],parts=[];
 for(const [i,e] of layers.entries()){
  const file=stage==='after'&&e.source==='ai'&&e.path.startsWith(prefix+'/')?path.join(work,e.path.slice(prefix.length+1)):path.resolve(runtime,'.'+e.path);
  const b=await fs.readFile(file);if(stage==='before'&&e.sha256&&sha(b)!==e.sha256)throw Error('Frozen layer drift '+e.path);
  records.push({slot:e.slot,path:path.relative(root,file),sha256:sha(b),source:e.source,transform:e.transform});
  parts.push(`<g${e.transform?' transform="'+e.transform+'"':''}>${namespace(strip(b.toString()),'r15-'+name+'-'+i)}</g>`);
 }
 const svg=wrap(parts.join(''));await fs.writeFile(path.join(out,stage,name+'.svg'),svg);return records;
}
const crops=[['B1','body',40,52,63,54,8],['B1','palm',40,70,18,19,12],['F1','contact',36,65,33,32,8],['F1','hair',30,43,76,88,6],['F1','braid',81,59,13,50,12],['F1','sleeves',35,64,70,42,8],['F1','neck',59,45,22,21,8],['F1','cuff',42,80,14,5,12],['F1','waist',57,90,26,16,8],['F1','hem',14,191,105,28,6],['F1','right-drape',79,126,24,48,10],['M3','right-drape',79,126,24,48,10],['M1','sleeves',35,64,70,42,8],['M1','neck',59,45,22,18,8],['M1','waist',58,91,24,13,8],['M2','sleeves',35,64,70,42,8],['M2','head-contact',45,32,50,19,8],['M3','sleeves',35,64,70,42,8],['M3','waist',58,91,24,13,8],['P2','braid',81,59,13,50,12],['P2','head-contact',45,32,50,19,8],['P3','sleeves',35,64,70,42,8]];
for(const [name,layers] of cases){assemblies[name]=await assemble(name,layers);await sharp(path.join(out,phase,name+'.svg'),{density:216}).flatten({background:'#fff'}).png().toFile(path.join(out,phase,name+'-3x.png'));}
for(const stage of phase==='after'?['before','after']:['before'])for(const [name,label,x,y,w,h,s] of crops)await sharp(path.join(out,stage,name+'.svg'),{density:72*s}).extract({left:x*s,top:y*s,width:w*s,height:h*s}).flatten({background:'#fff'}).png().toFile(path.join(out,stage,name+'-'+label+'.png'));
const nativeEvidence=[];
const nativeRoot=path.join(root,'ai-workspace/workspace/research/native-material-units');
await fs.mkdir(path.join(out,'native'),{recursive:true});
for(const id of ['hair-curl-s-return','hair-brown-long-return','cloth-gown-long-gradient','cloth-red-sleeve-return','cloth-ruffle-return-plane','cloth-black-pressure-return']){
 const m=await read(path.join(nativeRoot,'units',id,'metadata.json')),frame=path.join(nativeRoot,'sources',m.source.id,'original-frame.svg');
 if(sha(await fs.readFile(frame))!==m.source.svgSha256)throw Error('Native unit drift '+id);
 nativeEvidence.push({id,source:m.source.id,shape:m.source.shapeId,placedPath:m.source.placedPathIndex,subpath:m.source.subpathIndex,bounds:m.nativeBounds,sha256:m.source.svgSha256});
 if(phase==='before')await fs.copyFile(path.join(nativeRoot,'units',id,'source-proof.png'),path.join(out,'native',id+'.png'));
}
for(const e of report.evidence.nativeComparables){
 const b=e.layers.find(l=>l.slot==='body');nativeEvidence.push({id:e.label,path:b.path,sha256:b.sha256,sourceIds:b.sourceIds,region:[40,52,63,54]});
 if(phase==='before'){if(sha(await fs.readFile(path.resolve(runtime,'.'+b.path)))!==b.sha256)throw Error('Native body drift');await sharp(path.resolve(runtime,'.'+b.path),{density:432}).extract({left:40*6,top:52*6,width:63*6,height:54*6}).flatten({background:'#fff'}).png().toFile(path.join(out,'native',e.label+'-6x.png'));}
}
const nativeLayer=(i,slot)=>report.evidence.materialComparables[i].layers.find(e=>e.slot===slot);
for(const [id,e,r] of [['1018139-421',nativeLayer(0,'bottom'),[30,99,80,65]],['1017387-482',nativeLayer(0,'front-hair'),[30,15,80,100]],['1028247-482',nativeLayer(1,'front-hair'),[30,15,80,100]],['1005072-482',nativeLayer(2,'front-hair'),[30,15,80,100]],['1015358-421',nativeLayer(1,'bottom'),[30,94,80,70]],['1001072-442',nativeLayer(0,'top'),[35,50,70,65]],['1043303-421',nativeLayer(1,'top'),[35,50,70,65]],['1043299-421',nativeLayer(2,'top'),[35,50,70,65]]]){
 nativeEvidence.push({id,path:e.path,sha256:e.sha256,region:r});
 if(phase==='before'){if(sha(await fs.readFile(path.resolve(runtime,'.'+e.path)))!==e.sha256)throw Error('Native material drift');await sharp(path.resolve(runtime,'.'+e.path),{density:432}).extract({left:r[0]*6,top:r[1]*6,width:r[2]*6,height:r[3]*6}).flatten({background:'#fff'}).png().toFile(path.join(out,'native',id+'-6x.png'));}
}
if(phase==='before'){
 await fs.writeFile(path.join(out,'before.json'),JSON.stringify({iteration:'R15',reportSha256,feedbackSha256,inputHash:frozen.inputHash,prefix,currentHashes,protectedHashes,sourceHashes,orangeApronSha256,assemblies,nativeEvidence},null,2)+'\n');
}else{
 const before=await read(path.join(out,'before.json'));
 const oldAnatomy=await fs.readFile(path.join(out,'before/claude-source-anatomy.mjs'),'utf8'),newAnatomy=await fs.readFile(new URL('claude-source-anatomy.mjs',import.meta.url),'utf8');
 const jointInvariants={};
 for(const name of ['claudeChestTurn','claudeStandardShoulders','lowArmEdge','bookArmOuter','bookArmInner','bookPlacement','skirtPlacement']){
  const re=new RegExp('const\\s+'+name+'\\s*=([^;]+);');
  const old=oldAnatomy.match(re)?.[1],current=newAnatomy.match(re)?.[1];
  jointInvariants[name]={unchanged:!!old&&old===current,sha256:sha(current||'')};
 }
 const fingerContact=s=>s.slice(s.indexOf('C46.25 75.47'),s.indexOf('51.94 82.45')+12);
 jointInvariants.fourCoverFingerContours={unchanged:fingerContact(oldAnatomy)===fingerContact(newAnatomy),sha256:sha(fingerContact(newAnatomy))};
 if(Object.values(jointInvariants).some(v=>!v.unchanged))throw Error('Fixed joint or book contact drift');
 const drift=Object.keys(before.protectedHashes).filter(f=>before.protectedHashes[f]!==protectedHashes[f]);
 if(drift.length||orangeApronSha256!==before.orangeApronSha256)throw Error('Protected input or orange apron changed '+drift.join(','));
 const oldManifest=await read(path.join(out,'before/compatibility/manifest.json')),manifest=await read(path.join(work,'compatibility/manifest.json'));
 const bindingsUnchanged=Object.keys(manifest.poses).every(id=>JSON.stringify(manifest.poses[id].binding)===JSON.stringify(oldManifest.poses[id].binding));
 const changedFiles=Object.keys(currentHashes).filter(f=>currentHashes[f]!==before.currentHashes[f]);
 const acceptedNeighbors=Object.fromEntries(Object.keys(currentHashes).filter(f=>!f.startsWith('compatibility/')&&!['character.svg','parts/front-hair.svg','parts/top.svg','parts/bottom.svg'].includes(f)).map(f=>[f,{unchanged:currentHashes[f]===before.currentHashes[f],sha256:currentHashes[f]}]));
 if(Object.values(acceptedNeighbors).some(v=>!v.unchanged)||sourceHashes['claude-source-anatomy.mjs']!==before.sourceHashes['claude-source-anatomy.mjs'])throw Error('Accepted body or neighbor changed');
 const allowed=changedFiles.every(f=>['character.svg','compatibility/manifest.json'].includes(f)||/^parts\/(front-hair|top|bottom)\.svg$/.test(f)||/^compatibility\/native-body-\d+\/parts\/(front-hair|top|bottom)\.svg$/.test(f));
 if(!allowed||!bindingsUnchanged)throw Error('R15 exceeded role art/binding scope '+changedFiles.join(','));
 const formalCases={};for(const name of ['M1','M2','M3','P1','P2','P3'])formalCases[name]=JSON.stringify(assemblies[name].map(e=>e.sha256))===JSON.stringify(before.assemblies[name].map(e=>e.sha256))?'unchanged':'selected local art changed';
 const faceSwitchAssemblies={};
 const steps=ledger.switches.filter(s=>s.selection.__pose==='standard'),switchPanels=[];
 for(const [i,step] of steps.entries())for(const [row,stage] of ['before','after'].entries()){
  faceSwitchAssemblies[stage+'-'+i]=await assemble('switch-'+i,step.layers,stage);
  const input=await sharp(path.join(out,stage,'switch-'+i+'.svg'),{density:288}).extract({left:30*4,top:15*4,width:75*4,height:75*4}).flatten({background:'#fff'}).png().toBuffer();
  switchPanels.push({input,left:i*300,top:row*328+28});
  switchPanels.push({input:Buffer.from(`<svg width="300" height="28"><text x="150" y="19" text-anchor="middle" font-family="Arial" font-size="12">${stage==='before'?'R14 frozen':'R15 draft'} / switch ${i}</text></svg>`),left:i*300,top:row*328});
 }
 await sharp({create:{width:1500,height:656,channels:4,background:'#fff'}}).composite(switchPanels).png().toFile(path.join(out,'face-switch-before-after.png'));
 const pairs=[...cases.map(([name])=>[name,name+'-3x.png',420,678]),...crops.map(([name,label,,,w,h,s])=>[name+'-'+label,name+'-'+label+'.png',w*s,h*s])];
 for(const [name,file,w,h] of pairs){
  const title=Buffer.from(`<svg width="${w*2}" height="28"><text x="${w/2}" y="19" text-anchor="middle" font-family="Arial" font-size="13">R14 frozen / ${name}</text><text x="${w*1.5}" y="19" text-anchor="middle" font-family="Arial" font-size="13">R15 draft / ${name}</text></svg>`);
  await sharp({create:{width:w*2,height:h+28,channels:4,background:'#fff'}}).composite([{input:title,left:0,top:0},...await Promise.all(['before','after'].map(async(stage,i)=>({input:await fs.readFile(path.join(out,stage,file)),left:i*w,top:28})))]).png().toFile(path.join(out,name+'-before-after.png'));
 }
 const changes={iteration:'R15',findings:report.findings.map(f=>f.id),reportSha256,feedbackSha256,previousInputHash:frozen.inputHash,changedFiles,allowedArtScope:allowed,bindingsUnchanged,jointInvariants,acceptedNeighbors,acceptedBodySourceUnchanged:true,mannequinUnchanged:before.currentHashes['mannequin.svg']===currentHashes['mannequin.svg'],compatiblePoseCount:Object.keys(manifest.poses).length,immutableInputsUnchanged:true,protectedFileCount:Object.keys(protectedHashes).length,orangeApronSha256,orangeApronSourceUnchanged:true,formalCases,sourceHashes,currentHashes,assemblies,nativeEvidence,faceSwitchAssemblies};
 await fs.writeFile(path.join(out,'changes.json'),JSON.stringify(changes,null,2)+'\n');
 await fs.writeFile(path.join(out,'index.html'),`<!doctype html><meta charset="utf-8"><title>Claude R15 author proof</title><style>body{font:15px system-ui;background:#eeeae5;margin:20px;color:#43382c}section{background:white;padding:12px;margin:14px 0;display:table}img{display:block;max-width:100%}</style><h1>Claude R15 — braid crossings and sleeve folds; accepted body preserved</h1><p>Exact signed R14 frozen input → author R15. Reused R14 layer selections; R15 formal sample remains the judge's. SVG raster author regression, no new browser acceptance or score.</p><section><h2>Normal size</h2><img width="140" src="after/F1.svg"></section>${pairs.map(([n])=>`<section><h2>${n}</h2><img src="${n}-before-after.png"></section>`).join('')}<section><h2>Face and expression layer sequence</h2><img src="face-switch-before-after.png"></section>${nativeEvidence.map(n=>`<section><h2>Native ${n.source||n.id}</h2><img src="native/${n.source?n.id:n.id+'-6x'}.png"></section>`).join('')}`);
}
console.log(JSON.stringify({phase,output:out,inputs:Object.keys(currentHashes).length,protected:Object.keys(protectedHashes).length}));

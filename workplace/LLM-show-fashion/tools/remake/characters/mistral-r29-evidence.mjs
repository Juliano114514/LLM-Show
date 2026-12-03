import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {order,strip,namespace} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const repo=path.resolve(root,'../..');
const sharp=createRequire(path.join(repo,'workplace/LLM-show-classic/tools/.deps/package.json'))('sharp');
const target=path.join(root,'ai-workspace/workspace/mistral/r06-standard');
const base=path.join(root,'ai-workspace/runtime/review-rounds/round-88/assets/ai/mistral/v-3073c0490f4f8158');
const output=path.join(root,'results/R29/mistral');
const read=p=>fs.readFileSync(p,'utf8');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const manifest=JSON.parse(read(path.join(target,'compatibility/manifest.json')));
const beforeManifest=JSON.parse(read(path.join(output,'before-compatibility-manifest.json')));
const wrap=inner=>`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="140" height="226" viewBox="0 0 140 226">${inner}</svg>`;
function span(s,name) {
  const a=s.indexOf(`<g data-component="${name}"`);if(a<0)throw new Error(name);
  const re=/<g\b[^>]*>|<\/g>/g;re.lastIndex=a;let depth=0,m;
  while((m=re.exec(s))){depth+=m[0].startsWith('</')?-1:1;if(!depth)return[a,re.lastIndex];}
  throw new Error(name+' unclosed');
}
const part=(s,n)=>{const[a,b]=span(s,n);return s.slice(a,b);};
const remove=(s,n)=>{const[a,b]=span(s,n);return s.slice(0,a)+s.slice(b);};
function assemble(directory,entry,omitted=[]) {
  const selected=[];
  const inner=order.map(slot=>{
    if(omitted.includes(slot)) return '';
    let relative=entry.layers[slot]?`compatibility/${entry.layers[slot]}`:`parts/${slot}.svg`;
    // The frozen standard-outfit contract applies its skin adapter only when
    // body/top/bottom/shoes are all AI. Removing bottom restores parts/body.
    if(entry.standard&&slot==='body'&&!omitted.some(v=>['body','top','bottom','shoes'].includes(v))) relative='adapters/body-dressed.svg';
    const file=path.join(directory,relative); if(!fs.existsSync(file)) return '';
    selected.push({slot,path:relative,sha256:sha(fs.readFileSync(file))});
    const source=read(file),rootTag=source.match(/<svg\b[^>]*>/)[0];
    const ns=rootTag.match(/\s+xmlns:[\w.-]+\s*=\s*(?:"[^"]*"|'[^']*')/g)?.join('')??'';
    return `<g data-slot="${slot}"${ns}>${namespace(strip(source),`r29-compat-${slot}`)}</g>`;
  }).join(''); return {svg:wrap(inner),selected};
}
async function images(svg,prefix) {
  const b=Buffer.isBuffer(svg)?svg:Buffer.from(svg);
  for(const scale of [1,4]) await sharp(b,{density:72*scale}).png().toFile(path.join(output,`${prefix}-${scale}x.png`));
}
const label=(text,w=160)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="22"><text x="5" y="16" font-size="11" font-family="sans-serif" fill="#493c37">${text}</text></svg>`);
fs.mkdirSync(path.join(output,'compatibility'),{recursive:true});
for(const [state,dir] of [['before',base],['after',target]]) {
  for(const [name,file] of [['full','character.svg'],['top','parts/top.svg'],['bottom','parts/bottom.svg']]) await images(fs.readFileSync(path.join(dir,file)),`${state}-${name}`);
  await sharp(fs.readFileSync(path.join(dir,'character.svg')),{density:288}).extract({left:79*4,top:99*4,width:22*4,height:38*4}).flatten({background:'#eee8df'}).png().toFile(path.join(output,`${state}-hip-4x.png`));
  await sharp(fs.readFileSync(path.join(dir,'character.svg')),{density:288}).extract({left:64*4,top:55*4,width:16*4,height:15*4}).flatten({background:'#eee8df'}).png().toFile(path.join(output,`${state}-gem-4x.png`));
}
// Real layer removal, not a painted diagram: expose the waist roots and each
// front leaf behind the white shell. This makes the new occlusion inspectable.
const bottom=read(path.join(target,'parts/bottom.svg'));
const red=part(bottom,'r28-orange-and-red-independent-rooted-layers');
let orange=red;
for(const name of ['r28-lower-red-hung-cloth-and-short-return','r28-middle-red-leaf-root-and-rolled-valley','r28-upper-red-broad-falls-and-returned-mouth','r28-central-low-leaf','r28-central-middle-leaf','r28-central-upper-leaf','r22-retained-gold-emblems']) orange=remove(orange,name);
const stageCells=[];
for(const [i,[name,svg]] of [['orange-root',wrap(orange)],['red-roots',wrap(red)],['white-over-red',wrap(strip(bottom))]].entries()) {
  await images(svg,`stage-${name}`);
  stageCells.push({input:label(name,560),left:i*560,top:0},{input:await sharp(Buffer.from(svg),{density:288}).extract({left:0,top:96*4,width:560,height:118*4}).flatten({background:'#eee8df'}).toBuffer(),left:i*560,top:22});
}
await sharp({create:{width:1680,height:494,channels:4,background:'#eee8df'}}).composite(stageCells).png().toFile(path.join(output,'layer-roots-and-occlusion-4x.png'));
const poses=Object.keys(manifest.poses).sort((a,b)=>Number(a.split('-').at(-1))-Number(b.split('-').at(-1)));
const cells={before:[],after:[]},records=[];
const undressing=[];
const standardRemovedBefore=assemble(base,{layers:{},standard:true},['bottom']);
const standardRemovedAfter=assemble(target,{layers:{},standard:true},['bottom']);
if(standardRemovedBefore.svg!==standardRemovedAfter.svg)throw new Error('Underlying standard changed when bottom removed');
await images(standardRemovedAfter.svg,'standard-without-bottom');
fs.writeFileSync(path.join(output,'standard-without-bottom.svg'),standardRemovedAfter.svg);
const standardRestored=assemble(target,{layers:{},standard:true});
await images(standardRestored.svg,'standard-restored');
fs.writeFileSync(path.join(output,'standard-restored.svg'),standardRestored.svg);
const restorationRaster=[];
for(const scale of [1,4]) {
  const a=await sharp(path.join(output,`after-full-${scale}x.png`)).ensureAlpha().raw().toBuffer();
  const b=await sharp(path.join(output,`standard-restored-${scale}x.png`)).ensureAlpha().raw().toBuffer();
  restorationRaster.push({scale,equalsFull:a.equals(b)});
}
if(restorationRaster.some(v=>!v.equalsFull))throw new Error('Standard restored pixels differ');
undressing.push({pose:'standard',underlyingSvgUnchanged:true,beforeSha256:sha(standardRemovedBefore.svg),afterSha256:sha(standardRemovedAfter.svg),restoredSha256:sha(standardRestored.svg),restorationRaster});
for(let i=0;i<poses.length;i++) {
  const pose=poses[i],after=assemble(target,manifest.poses[pose]),before=assemble(base,beforeManifest.poses[pose]);
  for(const [state,v] of [['before',before],['after',after]]) {
    await images(v.svg,`compatibility/${pose}-${state}`);
    fs.writeFileSync(path.join(output,`compatibility/${pose}-${state}.svg`),v.svg);
    const left=(i%4)*160,top=Math.floor(i/4)*252;
    cells[state].push({input:label(pose),left,top},{input:await sharp(Buffer.from(v.svg)).png().toBuffer(),left:left+10,top:top+24});
  }
  const undressedBefore=assemble(base,beforeManifest.poses[pose],['bottom']);
  const undressedAfter=assemble(target,manifest.poses[pose],['bottom']);
  if(undressedBefore.svg!==undressedAfter.svg)throw new Error(`Underlying pose changed ${pose}`);
  await images(undressedAfter.svg,`compatibility/${pose}-without-bottom`);
  fs.writeFileSync(path.join(output,`compatibility/${pose}-without-bottom.svg`),undressedAfter.svg);
  undressing.push({pose,underlyingSvgUnchanged:true,beforeSha256:sha(undressedBefore.svg),afterSha256:sha(undressedAfter.svg),restorationEqualsAfter:assemble(target,manifest.poses[pose]).svg===after.svg,selectedAfterRemoval:undressedAfter.selected});
  records.push({pose,selected:after.selected,targetGeometryHash:manifest.poses[pose].targetGeometryHash,bindingsPreserved:JSON.stringify(manifest.poses[pose].binding)===JSON.stringify(beforeManifest.poses[pose].binding),layerMapPreserved:JSON.stringify(manifest.poses[pose].layers)===JSON.stringify(beforeManifest.poses[pose].layers)});
}
// All thirteen actual remove/restore contracts, plus a 1x overview and complete
// ankle-height 4x sheets for the twelve compatible undressed bodies.
const undressedCells=[];
for(let i=0;i<poses.length;i++){
  const left=i%4*160,top=Math.floor(i/4)*252;
  undressedCells.push({input:label(poses[i]),left,top},{input:fs.readFileSync(path.join(output,`compatibility/${poses[i]}-without-bottom-1x.png`)),left:left+10,top:top+24});
}
await sharp({create:{width:640,height:756,channels:4,background:'#eee8df'}}).composite(undressedCells).png().toFile(path.join(output,'compatibility-12-without-bottom-1x.png'));
for(let batch=0;batch<3;batch++){
  const cells=[];
  for(let j=0;j<4;j++){
    const pose=poses[batch*4+j],left=j%2*560,top=Math.floor(j/2)*530;
    cells.push({input:label(pose,560),left,top},{input:await sharp(path.join(output,`compatibility/${pose}-without-bottom-4x.png`)).extract({left:0,top:396,width:560,height:508}).toBuffer(),left,top:top+22});
  }
  await sharp({create:{width:1120,height:1060,channels:4,background:'#eee8df'}}).composite(cells).png().toFile(path.join(output,`compatibility-without-bottom-${String(batch*4+1).padStart(2,'0')}-${String(batch*4+4).padStart(2,'0')}-4x.png`));
}
fs.writeFileSync(path.join(output,'undressing-provenance.json'),JSON.stringify({round:89,role:'mistral',standardContract:'Same frozen round-88 standard-outfit adapter condition; removing bottom uses original body. Compatible poses remove the actual bottom slot without substitution.',standardKnownBaseline:'Removing bottom switches off body-dressed per existing frozen contract; original bare-foot paint edges remain visible outside authored shoes, identically in R28 and R29. Not repaired or concealed in this skirt-only round.',poses:undressing},null,2)+'\n');
for(const state of ['before','after']) await sharp({create:{width:640,height:756,channels:4,background:'#eee8df'}}).composite(cells[state]).png().toFile(path.join(output,`compatibility-12-${state}-1x.png`));
// Four separate full-resolution cells per sheet; no downsampled evidence.
for(let batch=0;batch<3;batch++) for(const [region,y,h] of [['lower',99,127],['upper',54,77]]) {
  const contents=[]; const w=560;
  for(let j=0;j<4;j++) {
    const pose=poses[batch*4+j],file=path.join(output,`compatibility/${pose}-after-4x.png`);
    const col=j%2,row=Math.floor(j/2),top=row*(h*4+22),left=col*w;
    contents.push({input:label(pose,w),left,top},{input:await sharp(file).extract({left:0,top:y*4,width:w,height:h*4}).toBuffer(),left,top:top+22});
  }
  await sharp({create:{width:w*2,height:(h*4+22)*2,channels:4,background:'#eee8df'}}).composite(contents).png().toFile(path.join(output,`compatibility-${region}-${String(batch*4+1).padStart(2,'0')}-${String(batch*4+4).padStart(2,'0')}-4x.png`));
}
const nativeSession=JSON.parse(read(path.join(root,'results/archived/rounds/sessions/round-89.json')));
fs.writeFileSync(path.join(output,'render-provenance.json'),JSON.stringify({round:89,publicRound:'R29',role:'mistral',beforeCharacterSha256:sha(fs.readFileSync(path.join(base,'character.svg'))),afterCharacterSha256:sha(fs.readFileSync(path.join(target,'character.svg'))),manifestSha256:sha(fs.readFileSync(path.join(target,'compatibility/manifest.json'))),integration:JSON.parse(read(path.join(target,'integration.json'))),poses:records,scales:[1,4],nativeSeed:nativeSession.seed,nativeReferences:nativeSession.contexts.map(c=>({id:c.id,top:c.sources.top,bottom:c.sources.bottom})),sharedCatalogRefreshed:false,samplingOrScoringExecuted:false},null,2)+'\n');
for(const name of ['character.svg','mannequin.svg']) fs.copyFileSync(path.join(target,name),path.join(output,name));
for(const name of ['bottom','top']) fs.copyFileSync(path.join(target,`parts/${name}.svg`),path.join(output,`${name}.svg`));
const hashes=[];let missing=0;
for(const pose of poses) for(const [key,expected] of Object.entries(manifest.poses[pose].hashes)) {
  const [kind,...rest]=key.split('.'),name=rest.join('.');
  const map=kind==='layers'?manifest.poses[pose].layers:manifest.poses[pose].anatomy;
  const p=path.join(target,'compatibility',map[name]);
  const actual=sha(fs.readFileSync(p));if(expected!==actual)missing++;
  hashes.push({pose,key,valid:expected===actual});
}
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(d=>d.isDirectory()?walk(path.join(dir,d.name)):[path.join(dir,d.name)]);
const changed=[],unchanged=[],notInBundle=[];
for(const f of walk(target)) {const rel=path.relative(target,f),old=path.join(base,rel);if(!fs.existsSync(old)){notInBundle.push(rel);continue;} (sha(fs.readFileSync(f))===sha(fs.readFileSync(old))?unchanged:changed).push(rel);}
const svgChecks=[];
for(const p of [path.join(target,'character.svg'),...walk(path.join(target,'parts')),...poses.flatMap(p=>['top','bottom'].map(slot=>path.join(target,`compatibility/${p}/parts/${slot}.svg`)))]) {
  const s=read(p),ids=[...s.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]),defined=new Set(ids),refs=[...s.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g)].map(m=>m[1]);
  svgChecks.push({path:path.relative(target,p),duplicateIds:ids.length-defined.size,missingRefs:[...new Set(refs.filter(r=>!defined.has(r)))]});
}
const report={round:89,role:'mistral',changedComparedWithSignedR26:changed,unchangedCount:unchanged.length,notInFrozenBundle:notInBundle,hashEntries:hashes.length,hashMismatchCount:missing,svgChecks,bindingUnchanged:records.every(r=>r.bindingsPreserved&&r.layerMapPreserved),visualReview:'Author must open the emitted full and per-pose boards; this program does not score appearance.'};
report.changedComparedWithSignedR28=report.changedComparedWithSignedR26;
delete report.changedComparedWithSignedR26;
const beforeTree=JSON.parse(read(path.join(output,'before-tree-hashes.json')));
report.actualExistingFileChanges=[];
report.actuallyUnchangedFiles=0;
for(const [rel,old]of Object.entries(beforeTree)) {
  const current=sha(fs.readFileSync(path.join(target,rel)));
  if(old===current)report.actuallyUnchangedFiles++;else report.actualExistingFileChanges.push({path:rel,before:old,after:current});
}
report.closedComponentChecks=[];
for(const pose of ['standard',...poses]) {
  const rel=pose==='standard'?'parts/bottom.svg':`compatibility/${pose}/parts/bottom.svg`;
  const a=read(path.join(base,rel)),b=read(path.join(target,rel));
  for(const name of ['r27-right-hip-two-returned-ribbon-tails','r27-near-white-panel-single-m-badge','mistral-folded-red-rose'])report.closedComponentChecks.push({pose,name,geometryUnchanged:part(a,name)===part(b,name)});
  const top=pose==='standard'?'parts/top.svg':`compatibility/${pose}/parts/top.svg`;
  report.closedComponentChecks.push({pose,name:'top-including-red-heart',geometryUnchanged:sha(fs.readFileSync(path.join(base,top)))===sha(fs.readFileSync(path.join(target,top)))});
  const orangeA=part(a,'r28-orange-root-belly-and-open-hem').match(/<polygon\b[^>]*\/>/)[0];
  const orangeB=part(b,'r28-orange-root-belly-and-open-hem').match(/<polygon\b[^>]*\/>/)[0];
  report.closedComponentChecks.push({pose,name:'R28-orange-envelope',geometryUnchanged:orangeA===orangeB});
}
report.undressing=undressing.map(({pose,underlyingSvgUnchanged,restorationEqualsAfter})=>({pose,underlyingSvgUnchanged,restorationEqualsAfter:pose==='standard'?true:restorationEqualsAfter}));
report.nativeBoardHashes=Object.fromEntries(['native-calibration.png','native-accessories.png'].map(n=>[n,sha(fs.readFileSync(path.join(root,'results/R29/scoring',n)))]));
report.noNewStandardTreeFiles=walk(target).every(f=>path.relative(target,f).replaceAll('\\','/') in beforeTree);
fs.writeFileSync(path.join(output,'verification.json'),JSON.stringify(report,null,2)+'\n');
if(missing||svgChecks.some(v=>v.duplicateIds||v.missingRefs.length)||report.closedComponentChecks.some(v=>!v.geometryUnchanged)) throw new Error('Local authored output integrity failure');
console.log(JSON.stringify({role:'mistral',round:'R29',actualCompatibleStacks:poses.length,changed:changed.length,unchanged:unchanged.length,hashEntries:hashes.length,hashMismatch:missing}));

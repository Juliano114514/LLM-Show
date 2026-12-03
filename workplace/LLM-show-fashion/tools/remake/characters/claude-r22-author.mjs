// R22 Claude-local front hardware and staged jabot; no catalog or old-round writes.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {assertSvgPathCommands} from '../svg-path-commands.mjs';
import {validateCompatibilityManifest} from '../pose-contracts.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const work=path.join(root,'ai-workspace/workspace/claude'),out=path.join(root,'results/R22/claude/author');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),read=f=>fs.readFile(f,'utf8');
const rel=f=>path.relative(work,f).replaceAll('\\','/');
await fs.mkdir(out,{recursive:true});
function group(svg,marker){
 const start=svg.indexOf(marker);if(start<0)throw Error('Missing '+marker);
 const re=/<\/?g\b[^>]*>/g;re.lastIndex=start;let depth=0,m;
 while((m=re.exec(svg))){depth+=m[0].startsWith('</')?-1:1;if(!depth)return {start,end:re.lastIndex,svg:svg.slice(start,re.lastIndex)};}
 throw Error('Unclosed group');
}
const oldJabot='<g data-component="claude-r07-unequal-linen-jabot">';
const corsetMarker='<g data-component="claude-remake-fitted-double-breasted-waist">';
const jabot=`<g data-component="claude-r22-layered-jabot">
 <path d="M65.7 73.8C68.2 75.7 72.7 75.7 75.6 73.2L76 75.3C73.1 78.5 67.4 77.5 65.7 73.8Z" fill="#b49a7e" opacity=".52"/>
 <g data-component="claude-r22-jabot-lower">
 <path d="M66.1 79.7C68 80.9 71.5 81.1 73.6 79.4C74.3 81.2 74.6 82.7 73.7 83.4L74.2 84.8C73.5 85.3 72.8 85.1 72.4 84.8L71.8 87.3C70.5 87.7 69.8 86.9 69.1 86L68.7 86.8C67.6 86.4 66.6 85.1 66.4 84L65.7 83.9C65.7 82.7 66.6 81.2 66.1 79.7Z" fill="#f5e5ce" stroke="#987f66" stroke-width=".18" stroke-linejoin="round"/>
 <path d="M67.3 82.4C67.6 83.8 68.4 84.7 69.1 85.1L69.4 82.8C69.8 84.2 70.2 85.8 71.2 86.7L71.4 84C72 83 72.5 81.8 72.9 80.7C71.2 82.1 69 82.9 67.3 82.4Z" fill="#fff9ed"/>
 <path d="M66.4 84Q67.3 84.5 68.7 86M69.6 85.5Q70.5 87 71.8 87.3M72.3 82.7Q72.1 83.8 72.4 84.8" fill="none" stroke="#b49a7c" stroke-width=".2" stroke-linecap="round"/>
 </g>
 <g data-component="claude-r22-jabot-middle">
 <path d="M64.7 74.8C67 76.7 72.4 76.9 75.3 74.7C76.1 76.6 75.8 78.3 74.9 79.1L75.2 80.8C74.5 81.5 73.5 81.4 72.9 80.9L72.1 83.1C70.5 83.2 69.9 82.5 69.1 81.6L68.5 82.3C66.9 81.8 66.2 80.9 66.1 79.8L64.8 80C64.1 78.6 65.3 76.7 64.7 74.8Z" fill="#f4e4cc" stroke="#9e8468" stroke-width=".19" stroke-linejoin="round"/>
 <path d="M65.7 76.3C67 77.7 68.7 78.1 70.1 77.9C69.1 79 68.6 79.9 68.5 81.5C67.1 81.1 66.6 79.9 66.4 78.8L65.5 79C65.7 78.1 66 77.2 65.7 76.3Z" fill="#fff9ed"/>
 <path d="M70.2 78.2C71.8 78.1 73.5 77.4 74.7 76.1L74.4 78.7L73.5 79.3L72.1 82.4C71.4 81.2 71.2 79.3 70.2 78.2Z" fill="#fffcf2"/>
 <path d="M69.1 78.4Q68.4 79.4 68.5 81.5M70.2 78.2Q70.6 79.5 71.5 80.4M73.5 79.3l-.6 1.6M66.3 79.7Q67 80.4 67.5 80.5" fill="none" stroke="#bea184" stroke-width=".24" stroke-linecap="round"/>
 </g>
 <g data-component="claude-r22-jabot-upper">
 <path d="M65.7 67.8C68.5 68.4 71.9 68.8 74.7 67.5C74.5 69 75.5 70.6 76.3 71.7L75.6 73.5L76.1 74.8C75.1 75.5 74 75.1 73.4 74.6L72.7 77.2C71.1 77.4 70.3 76.3 69.6 75.2L68.6 76.4C67.2 76.2 66.3 75.1 66.1 73.9L64.5 74.2C63.9 73.1 64.6 71.8 65.1 70.8C65.7 69.8 65.9 68.7 65.7 67.8Z" fill="#f3e3ca" stroke="#a28a6f" stroke-width=".2" stroke-linejoin="round"/>
 <path d="M65.9 69.7C66 71.1 65.1 72.2 65.1 73.4L66.6 73.1C66.7 74.2 67.3 75.2 68.4 75.7C68.1 73.9 68.7 73.1 69.3 72.2C67.9 72 66.7 71.1 65.9 69.7Z" fill="#fff9ed"/>
 <path d="M70.4 72.2C71.4 71.9 72.6 70.9 73.6 69.5C73.9 70.9 74.6 71.8 75.4 72.2L74.8 73.7L73.6 73.6L72.6 76.5C71.6 75.5 71.3 73.7 70.4 72.2Z" fill="#fffcf2"/>
 <path d="M66.6 73.1Q66.7 74.6 67.7 75.4M69.3 72.2Q68.6 73.3 68.6 75M70.4 72.2Q71 73.5 71.1 74.4M73.6 73.6l-.4 1.3" fill="none" stroke="#bea184" stroke-width=".24" stroke-linecap="round"/>
 </g>
</g>`;
const ellipse=(x,y,rx,ry,fill,stroke,width)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
function hardware(compatible){
 const buttons=compatible?[[63,92.3],[77.5,92.1],[61.4,99],[79.6,98.6]]:[[62.6,93],[78.3,92.8],[61.1,99.8],[80.7,99.5]];
 const links=Array.from({length:21},(_,i)=>{
  const t=i/20,x=58.7+21.9*t,y=101.1+.6*t+3*Math.sin(Math.PI*t);
  const a=Math.atan2(.6+3*Math.PI*Math.cos(Math.PI*t),21.9)*180/Math.PI;
  return `<g transform="rotate(${a.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)})">${ellipse(x.toFixed(2),(y+.19).toFixed(2),.65,.46,'none','#33262a',.34)}${ellipse(x.toFixed(2),y.toFixed(2),.65,.46,'none','#c69a55',.23)}<path d="M${(x-.32).toFixed(2)} ${(y-.3).toFixed(2)}l.48 -.06" fill="none" stroke="#f8dba0" stroke-width=".16" stroke-linecap="round"/></g>`;
 }).join('');
 return `<g data-component="claude-r22-front-corset-hardware"><path d="M69.1 91C69.5 94.6 69.5 98.1 69.1 102.6" fill="none" stroke="#211e25" stroke-width=".28" opacity=".45"/>`+buttons.map(([x,y])=>`<g data-component="claude-r22-amber-front-button">${ellipse(x+.12,y+.23,.88,1.08,'#241d22','none',0)}${ellipse(x,y,.81,1.01,'#d6a15c','#8e633f',.19)}${ellipse(x-.08,y-.1,.51,.66,'#eac181','#f8db9f',.1)}<path d="M${x-.32} ${y-.22}q.02 -.43 .3 -.46" fill="none" stroke="#fff1c4" stroke-width=".19" stroke-linecap="round"/>${ellipse(x+.16,y+.33,.22,.28,'#a56f3e','none',0)}</g>`).join('')+links+`<circle cx="58.7" cy="101.1" r=".35" fill="#d4aa68"/><circle cx="80.6" cy="101.7" r=".35" fill="#d4aa68"/></g>`;
}
function revisedCorset(original){
 const compatible=original.includes('claude-r49-velvet-facing');let count=0;
 let svg=original.replace(/<path\b[^>]*\bd="([^"]+)"[^>]*\/>/g,(tag,d)=>{
  const cross=compatible?/^M(?:68\.2|67\.95|67\.7|67\.45) /.test(d)&&d.includes('Q71.4 '):/^M69 /.test(d)&&d.includes('M74.7 ');
  if(cross){count++;return '';}
  if(!compatible&&d==='M55.2 103.7C65.5 108.9 78.5 109.5 88.8 104.2')return '';
  return tag;
 }).replace(/<ellipse\b[^>]*\/>/g,'');
 if(count!==4)throw Error('Unexpected lacing count '+count);
 return svg.slice(0,-4)+hardware(compatible)+'</g>';
}
function revise(svg){
 const c=group(svg,corsetMarker);svg=svg.slice(0,c.start)+revisedCorset(c.svg)+svg.slice(c.end);
 const j=group(svg,oldJabot);return svg.slice(0,j.start)+jabot+svg.slice(j.end);
}
function restoreOriginal(after,before){
 const c=group(after,corsetMarker),oldC=group(before,corsetMarker);after=after.slice(0,c.start)+oldC.svg+after.slice(c.end);
 const j=group(after,'<g data-component="claude-r22-layered-jabot">'),oldJ=group(before,oldJabot);return after.slice(0,j.start)+oldJ.svg+after.slice(j.end);
}
function validate(svg,file){
 assertSvgPathCommands(svg,file);const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]),set=new Set(ids);
 if(ids.length!==set.size)throw Error('Duplicate id '+file);
 for(const m of svg.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!set.has(m[1]))throw Error('Unresolved ref '+m[1]+' '+file);
}
async function writeArt(file,svg,{png=true,three=true}={}){
 validate(svg,file);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,svg);
 if(png)await sharp(Buffer.from(svg)).png().toFile(file.replace('.svg','.png'));
 if(three)await sharp(Buffer.from(svg),{density:216}).png().toFile(file.replace('.svg','-3x.png'));
 return {sha256:sha(svg),bytes:Buffer.byteLength(svg)};
}
const manifestFile=path.join(work,'compatibility/manifest.json');
const baselineFile=path.join(out,'baseline.json');let baseline;
try{baseline=JSON.parse(await read(baselineFile));}catch(e){
 if(e.code!=='ENOENT')throw e;
 const manifest=JSON.parse(await read(manifestFile));const targets=['character.svg','03-costume.svg','body-under-costume.svg','parts/top.svg'];
 for(const id of Object.keys(manifest.poses))targets.push(`compatibility/${id}/parts/top.svg`,`compatibility/${id}/full-compatible.svg`,`compatibility/${id}/top-book-interface.svg`);
 const files={};async function scan(dir){for(const ent of await fs.readdir(dir,{withFileTypes:true})){const f=path.join(dir,ent.name);if(ent.isDirectory())await scan(f);else if(ent.name.endsWith('.svg'))files[rel(f)]=sha(await fs.readFile(f));}}
 for(const dir of ['parts','anatomy-parts','compatibility'])await scan(path.join(work,dir));
 for(const f of targets){const b=await fs.readFile(path.join(work,f)),saved=path.join(out,'before/workspace',f);await fs.mkdir(path.dirname(saved),{recursive:true});await fs.writeFile(saved,b);files[f]=sha(b);}
 const catalog=JSON.parse(await read(path.join(root,'ai-workspace/runtime/catalog.json'))),role=catalog.characters.find(x=>x.id==='claude');
 const immutable=path.join(root,'ai-workspace/runtime',role.full.slice(1));
 if(role.inputHash!=='4634d2fa7106afc9b33e2ec9e9ff94fd11182cdd8283cede385e5eb3874af6be'||sha(await fs.readFile(immutable))!==files['character.svg'])throw Error('Not the exact adopted R21 source');
 baseline={role:'claude',round:'R21',inputHash:role.inputHash,immutableFull:role.full,manifest,files,targets};
 await fs.writeFile(baselineFile,JSON.stringify(baseline,null,2)+'\n');
}
const before=await read(path.join(out,'before/workspace/character.svg'));
const evidence={round:'R22',role:'claude',kind:'author proof; unscored',baselineInputHash:baseline.inputHash,baselineCharacterSha256:sha(before),changed:[],protectedUnchanged:[],compatibility:[]};
for(const file of baseline.targets){
 const before=await read(path.join(out,'before/workspace',file)),after=revise(before);
 if(restoreOriginal(after,before)!==before)throw Error('Outside two groups changed '+file);
 evidence.changed.push({file,...await writeArt(path.join(work,file),after,{png:!file.includes('/full-compatible'),three:true}),onlyTwoLocalGroupsChanged:true});
}
const manifest=JSON.parse(JSON.stringify(baseline.manifest));
manifest.standardLayerHashes.top=sha(await fs.readFile(path.join(work,'parts/top.svg')));
for(const [id,pose] of Object.entries(manifest.poses)){
 const bytes=await fs.readFile(path.join(work,'compatibility',pose.layers.top));pose.hashes.top={sha256:sha(bytes),bytes:bytes.length};
 pose.provenance=pose.provenance.filter(p=>p.iteration!=='R22');pose.provenance.push({part:'top',iteration:'R22',construction:'Original four amber front buttons and sag chain replace incorrect central back lacing. Original staged jabot replaces smooth U frill inside existing chest transform. Corset shell, cape/collar, sleeves and wrist interfaces preserved.',source:'claude-r22-author.mjs; original standard authority; native cloth visual comparison only.'});
 evidence.compatibility.push({id,targetGeometryHash:pose.targetGeometryHash,bindingUnchanged:JSON.stringify(pose.binding)===JSON.stringify(baseline.manifest.poses[id].binding),top:pose.hashes.top});
}
manifest.iteration='R22 author: front corset hardware and layered jabot only; R21 standing body, book/grip, relaxed face, ribbon/bottom and12 exact target geometries retained.';
manifest.codeHashes['claude-r22-author.mjs']=sha(await fs.readFile(fileURLToPath(import.meta.url)));
const contracts=JSON.parse(await read(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json')));
manifest.validation={...validateCompatibilityManifest(manifest,contracts),artReview:'R22 author-only visual proof, no formal sampling or scoring.'};
if(!manifest.validation.valid)throw Error(JSON.stringify(manifest.validation.errors));
await fs.writeFile(manifestFile,JSON.stringify(manifest,null,2)+'\n');
for(const [file,hash] of Object.entries(baseline.files))if(!baseline.targets.includes(file)){
 const actual=sha(await fs.readFile(path.join(work,file)));if(actual!==hash)throw Error('Protected file changed '+file);evidence.protectedUnchanged.push({file,sha256:actual});
}
const after=await read(path.join(work,'character.svg'));evidence.characterSha256=sha(after);evidence.validation=manifest.validation;
evidence.feedbackSha256=sha(await fs.readFile(path.join(root,'results/R21/claude/feedback.md')));
await writeArt(path.join(out,'before.svg'),before,{three:false});await writeArt(path.join(out,'after.svg'),after,{three:false});
const paper='#f0ede7';
await sharp({create:{width:300,height:246,channels:4,background:paper}}).composite([{input:path.join(out,'before.png'),left:5,top:10},{input:path.join(out,'after.png'),left:155,top:10}]).png().toFile(path.join(out,'normal-before-after.png'));
const crop=async svg=>sharp(Buffer.from(svg),{density:576}).extract({left:52*8,top:58*8,width:39*8,height:52*8}).png().toBuffer();
await sharp({create:{width:648,height:436,channels:4,background:paper}}).composite([{input:await crop(before),left:4,top:10},{input:await crop(after),left:332,top:10}]).png().toFile(path.join(out,'front-before-after-8x.png'));
const bottomSolo=await read(path.join(work,'parts/top.svg'));await writeArt(path.join(out,'top-alone.svg'),bottomSolo,{three:false});
const isolated=async file=>sharp(file,{density:576}).extract({left:48*8,top:52*8,width:46*8,height:61*8}).png().toBuffer();
await sharp({create:{width:368,height:488,channels:4,background:paper}}).composite([{input:await isolated(path.join(work,'parts/top.svg')),left:0,top:0}]).png().toFile(path.join(out,'top-alone-8x.png'));
const tiles=[];for(const id of Object.keys(manifest.poses))tiles.push({input:await sharp(path.join(work,'compatibility',id,'parts/top.svg'),{density:288}).extract({left:56*4,top:65*4,width:30*4,height:43*4}).png().toBuffer(),left:(tiles.length%6)*124,top:Math.floor(tiles.length/6)*176});
await sharp({create:{width:744,height:352,channels:4,background:paper}}).composite(tiles).png().toFile(path.join(out,'twelve-top-details.png'));
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify({out,characterSha256:evidence.characterSha256,changed:evidence.changed.length,protected:evidence.protectedUnchanged.length,poses:evidence.compatibility.length,validation:manifest.validation.valid}));

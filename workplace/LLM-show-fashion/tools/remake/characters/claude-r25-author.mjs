// Final R25 Claude-local lining volume. Native/reference art is visual study only.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {assertSvgPathCommands} from '../svg-path-commands.mjs';
import {validateCompatibilityManifest} from '../pose-contracts.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const work=path.join(root,'ai-workspace/workspace/claude'),out=path.join(root,'results/R25/claude/author');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),read=f=>fs.readFile(f,'utf8');
const rel=f=>path.relative(work,f).replaceAll('\\','/');
const marker='<g data-component="claude-r25-right-lining-volume">',liningMarker='<g data-component="claude-remake-right-overdrape-rolled-lining">';
await fs.mkdir(out,{recursive:true});
function groupAt(svg,start){
 const re=/<\/?g\b[^>]*>/g;re.lastIndex=start;let depth=0,m;
 while((m=re.exec(svg))){depth+=m[0].startsWith('</')?-1:1;if(!depth)return {start,end:re.lastIndex,svg:svg.slice(start,re.lastIndex)};}
 throw Error('Unclosed group');
}
function strip(svg){const at=svg.indexOf(marker);if(at<0)return svg;const g=groupAt(svg,at);return svg.slice(0,g.start)+svg.slice(g.end);}
function boundary(svg){
 const at=svg.indexOf(liningMarker);if(at<0)throw Error('Missing original rolled lining');const g=groupAt(svg,at);
 const d=g.svg.match(/<path\b[^>]*\bd="(M101\.3 [^"]+)"/)?.[1];if(!d)throw Error('Missing original outer lining boundary');
 const nums=d.match(/-?\d+(?:\.\d+)?/g).map(Number);if(nums.length!==26)throw Error('Unexpected original lining construction');
 return {...g,d,points:Array.from({length:13},(_,i)=>nums.slice(i*2,i*2+2))};
}
const cubic=(p0,p1,p2,p3,t)=>[0,1].map(k=>(1-t)**3*p0[k]+3*(1-t)**2*t*p1[k]+3*(1-t)*t*t*p2[k]+t**3*p3[k]);
function liningPaint(svg){
 const b=boundary(svg),p=b.points,prefix=svg.match(/id="([^"]*)claude-human-velvet-skirt-body"/)?.[1];if(!prefix)throw Error('Missing original namespace');
 const clip=prefix+'claude-r25-right-return-boundary';
 const outer=t=>t<=.5?cubic(p[0],p[1],p[2],p[3],t*2):cubic(p[3],p[4],p[5],p[6],(t-.5)*2);
 const inner=t=>t<=.5?cubic(p[0],p[11],p[10],p[9],t*2):cubic(p[9],p[8],p[7],p[6],(t-.5)*2);
 const point=(t,v)=>{const a=outer(t),b=inner(t);return a.map((x,k)=>x+(b[k]-x)*v);};
 function band(t0,t1,center,width,color,opacity){
  const edge=sign=>Array.from({length:33},(_,i)=>{const u=i/32,t=t0+(t1-t0)*u,taper=Math.sin(Math.PI*u)**.7;return point(t,center+sign*width*taper);});
  const pts=[...edge(-1),...edge(1).reverse()],d=pts.map((v,i)=>(i?'L':'M')+v.map(x=>x.toFixed(3)).join(' ')).join('')+'Z';
  return `<path d="${d}" fill="${color}" opacity="${opacity}"/>`;
 }
 return `${marker}<defs><clipPath id="${clip}"><path d="${b.d}"/></clipPath></defs><g clip-path="url(#${clip})">`+
 band(.18,.995,.82,.23,'#704833',.72)+
 band(.28,.94,.40,.24,'#c78f63',.66)+
 band(.38,.87,.17,.10,'#e3b589',.78)+
 band(.78,.999,.39,.32,'#6f4735',.65)+
 band(.59,.79,.115,.045,'#f2cca1',.71)+
 '</g></g>';
}
function revise(svg){svg=strip(svg);const b=boundary(svg);return svg.slice(0,b.end-4)+liningPaint(svg)+svg.slice(b.end-4);}
function validate(svg,file){
 assertSvgPathCommands(svg,file);const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]),set=new Set(ids);
 if(ids.length!==set.size)throw Error('Duplicate id '+file);
 for(const m of svg.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!set.has(m[1]))throw Error('Unresolved SVG ref '+m[1]+' '+file);
}
async function save(file,svg,{png=true,three=true}={}){
 validate(svg,file);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,svg);
 if(png)await sharp(Buffer.from(svg)).png().toFile(file.replace('.svg','.png'));
 if(three)await sharp(Buffer.from(svg),{density:216}).png().toFile(file.replace('.svg','-3x.png'));
 return {sha256:sha(svg),bytes:Buffer.byteLength(svg)};
}
const baselineFile=path.join(out,'baseline.json');let baseline;
try{baseline=JSON.parse(await read(baselineFile));}catch(e){
 if(e.code!=='ENOENT')throw e;const manifest=JSON.parse(await read(path.join(work,'compatibility/manifest.json')));
 const targets=['character.svg','03-costume.svg','body-under-costume.svg','parts/bottom.svg'];
 for(const id of Object.keys(manifest.poses))for(const name of ['parts/bottom.svg','full-compatible.svg','top-book-interface.svg']){
  const file=`compatibility/${id}/${name}`;if((await read(path.join(work,file))).includes(liningMarker))targets.push(file);
 }
 const files={};async function scan(dir){for(const ent of await fs.readdir(dir,{withFileTypes:true})){const f=path.join(dir,ent.name);if(ent.isDirectory())await scan(f);else if(ent.name.endsWith('.svg'))files[rel(f)]=sha(await fs.readFile(f));}}
 for(const dir of ['parts','anatomy-parts','compatibility'])await scan(path.join(work,dir));
 for(const file of targets){const b=await fs.readFile(path.join(work,file)),dest=path.join(out,'before/workspace',file);await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,b);files[file]=sha(b);}
 const catalog=JSON.parse(await read(path.join(root,'ai-workspace/runtime/catalog.json'))),role=catalog.characters.find(x=>x.id==='claude');
 if(role.inputHash!=='657decbbc35cbc69b473acb59f30bab1290205051e782edc217cac0732ef8a79'||files['character.svg']!==sha(await fs.readFile(path.join(root,'ai-workspace/runtime',role.full.slice(1)))))throw Error('Not the adopted R24 source');
 baseline={role:'claude',round:'R24',inputHash:role.inputHash,immutableFull:role.full,files,targets,manifest};await fs.writeFile(baselineFile,JSON.stringify(baseline,null,2)+'\n');
}
const evidence={round:'R25',role:'claude',kind:'final author proof, unscored',baselineInputHash:baseline.inputHash,baselineCharacterSha256:baseline.files['character.svg'],changed:[],protectedUnchanged:[],compatibility:[]};
for(const file of baseline.targets){
 const before=await read(path.join(out,'before/workspace',file)),after=revise(before);
 if(strip(after)!==before||boundary(after).d!==boundary(before).d)throw Error('Original geometry or nonlocal content changed '+file);
 evidence.changed.push({file,...await save(path.join(work,file),after,{png:!file.endsWith('/full-compatible.svg')}),newGroupRemovalRestoresR24:true,liningBoundarySha256:sha(boundary(before).d)});
}
const manifest=JSON.parse(JSON.stringify(baseline.manifest));manifest.standardLayerHashes.bottom=sha(await fs.readFile(path.join(work,'parts/bottom.svg')));
for(const [id,pose] of Object.entries(manifest.poses)){
 const file=path.join(work,'compatibility',pose.layers.bottom),b=await fs.readFile(file);pose.hashes.bottom={sha256:sha(b),bytes:b.length};
 pose.provenance=pose.provenance.filter(x=>x.iteration!=='R25');pose.provenance.push({part:'bottom',iteration:'R25',construction:'Original matte convex/concave planes follow the existing right outer rolled lining cubic boundaries, including each target foot-lift deformation. Short low-point shadow, tapered crest and soft reflected face; no silhouette, hem or support edit.',source:'claude-r25-author.mjs; no new native geometry/paint transfer.'});
 evidence.compatibility.push({id,targetGeometryHash:pose.targetGeometryHash,bindingUnchanged:JSON.stringify(pose.binding)===JSON.stringify(baseline.manifest.poses[id].binding),liningBoundarySha256:sha(boundary(b.toString()).d),bottom:pose.hashes.bottom});
}
manifest.iteration='Final R25 author: right outer rolled lining material turn only. Exact original lining/hem geometry, R24 elbow pressure, R23 orange panel, R22 top, body/book/face and12 target geometries retained.';
manifest.codeHashes['claude-r25-author.mjs']=sha(await fs.readFile(fileURLToPath(import.meta.url)));
const contracts=JSON.parse(await read(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json')));
manifest.validation={...validateCompatibilityManifest(manifest,contracts),artReview:'Final author local visual proof only; no sample or score.'};
if(!manifest.validation.valid)throw Error(JSON.stringify(manifest.validation.errors));await fs.writeFile(path.join(work,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
for(const [file,hash] of Object.entries(baseline.files))if(!baseline.targets.includes(file)){
 const actual=sha(await fs.readFile(path.join(work,file)));if(actual!==hash)throw Error('Protected file changed '+file);evidence.protectedUnchanged.push({file,sha256:actual});
}
const before=await read(path.join(out,'before/workspace/character.svg')),after=await read(path.join(work,'character.svg'));
await save(path.join(out,'before.svg'),before,{three:false});await save(path.join(out,'after.svg'),after,{three:false});
const paper='#f0ede7';await sharp({create:{width:300,height:246,channels:4,background:paper}}).composite([{input:path.join(out,'before.png'),left:5,top:10},{input:path.join(out,'after.png'),left:155,top:10}]).png().toFile(path.join(out,'normal-before-after.png'));
const crop=async svg=>sharp(Buffer.from(svg),{density:432}).extract({left:96*6,top:164*6,width:24*6,height:34*6}).png().toBuffer();
await sharp({create:{width:308,height:224,channels:4,background:paper}}).composite([{input:await crop(before),left:4,top:10},{input:await crop(after),left:160,top:10}]).png().toFile(path.join(out,'lining-before-after-6x.png'));
const wrap=x=>`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226">${x}</svg>`;
const oldBottom=await read(path.join(out,'before/workspace/parts/bottom.svg')),bottom=await read(path.join(work,'parts/bottom.svg'));
// Isolated lining needs no original gradients; the existing solid path paint is retained.
await save(path.join(out,'lining-alone.svg'),wrap(boundary(bottom).svg),{three:false});
await sharp({create:{width:308,height:224,channels:4,background:paper}}).composite([{input:await crop(wrap(boundary(oldBottom).svg)),left:4,top:10},{input:await crop(wrap(boundary(bottom).svg)),left:160,top:10}]).png().toFile(path.join(out,'lining-isolated-before-after-6x.png'));
const tiles=[];for(const id of Object.keys(manifest.poses))tiles.push({input:await crop(await read(path.join(work,'compatibility',id,'parts/bottom.svg'))),left:(tiles.length%6)*148,top:Math.floor(tiles.length/6)*208});
await sharp({create:{width:888,height:416,channels:4,background:paper}}).composite(tiles).png().toFile(path.join(out,'twelve-lining-details-6x.png'));
const referenceFile=path.join(root,'../../ai-reference/claude/standard.jpg');
const nativeFile=path.join(root,'ai-workspace/runtime/review-rounds/round-84/assets/native/bottom/n2.svg');
const native=await read(nativeFile),nativeNormal=await sharp(Buffer.from(native)).png().toBuffer();
await fs.writeFile(path.join(out,'native-bottom-2.png'),nativeNormal);
const labels=(width,positions)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="24"><style>text{font:11px Arial;fill:#43352e}</style>${positions.map(([x,s])=>`<text x="${x}" y="16">${s}</text>`).join('')}</svg>`);
await sharp({create:{width:600,height:254,channels:4,background:paper}}).composite([
 {input:labels(600,[[8,'Original H226'],[158,'Native 1015358'],[308,'R24'],[458,'R25']]),left:0,top:0},
 {input:await sharp(referenceFile).resize({height:226}).png().toBuffer(),left:8,top:24},
 {input:nativeNormal,left:155,top:24},{input:path.join(out,'before.png'),left:305,top:24},{input:path.join(out,'after.png'),left:455,top:24}
]).png().toFile(path.join(out,'reference-native-normal.png'));
await sharp({create:{width:576,height:232,channels:4,background:paper}}).composite([
 {input:labels(576,[[4,'Original H226 x6'],[120,'Native x6'],[272,'R24 x6'],[424,'R25 x6']]),left:0,top:0},
 {input:await sharp(referenceFile).resize({height:1356}).extract({left:640,top:938,width:112,height:180}).png().toBuffer(),left:4,top:44},
 {input:await sharp(Buffer.from(native),{density:432}).extract({left:80*6,top:116*6,width:24*6,height:34*6}).png().toBuffer(),left:120,top:24},
 {input:await crop(before),left:272,top:24},{input:await crop(after),left:424,top:24}
]).png().toFile(path.join(out,'reference-native-lining-6x.png'));
evidence.visualSources=[{file:'ai-reference/claude/standard.jpg',sha256:sha(await fs.readFile(referenceFile)),normalization:'Full illustration height226 for normal board; height1356 for6x crop at640,938,112,180.'},{file:'ai-workspace/runtime/review-rounds/round-84/assets/native/bottom/n2.svg',sha256:sha(native),physicalId:'1015358-421',normalization:'Original140x226 canvas, then exact6x vector render crop x80/y116/w24/h34. Native is visual comparison only.'}];
evidence.characterSha256=sha(after);evidence.validation=manifest.validation;evidence.feedbackSha256=sha(await fs.readFile(path.join(root,'results/R24/claude/feedback.md')));
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(evidence,null,2)+'\n');console.log(JSON.stringify({out,characterSha256:evidence.characterSha256,changed:evidence.changed.length,protected:evidence.protectedUnchanged.length,poses:evidence.compatibility.length,valid:manifest.validation.valid}));

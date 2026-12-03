// R27 Claude: original rear fan/rings and local reduction of repeated bright fibres.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {assertSvgPathCommands} from '../svg-path-commands.mjs';
import {validateCompatibilityManifest} from '../pose-contracts.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const work=path.join(root,'ai-workspace/workspace/claude'),out=path.join(root,'results/R27/claude');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),read=f=>fs.readFile(f,'utf8');
const backRoot='<g data-component="claude-r3-native-402-back-shell">';
const frontRoot='<g data-component="claude-r4-native-derived-front-lengths">';
const marker='<g data-component="claude-r27-original-rear-ring-fan">';
function groupAt(s,start){let depth=0,m;const re=/<\/?g\b[^>]*>/g;re.lastIndex=start;while((m=re.exec(s))){depth+=m[0].startsWith('</')?-1:1;if(!depth)return {start,end:re.lastIndex};}throw Error('Unclosed group');}
const strands=[
 {id:'left-high',p:[[57,51],[53,63],[46,76],[36,87],[28,96],[25,103],[26,108],[29,111],[33,110],[36,106],[39,101],[44,97]],w:[2,3,3.6,3.2,2.8,2.2,1.8,1.5,1.3,1.2,.8,0]},
 {id:'left-low',p:[[58,58],[51,74],[45,90],[37,104],[32,114],[32,121],[35,126],[39,127],[43,124],[44,120],[43,116]],w:[3,3.8,3.5,3.1,2.8,2.5,2.1,1.8,1.6,1,0]},
 {id:'left-inner',p:[[54,70],[48,88],[42,101],[37,111],[36,118],[38,121],[42,122],[46,119],[48,115]],w:[3.5,3.4,3.1,2.8,2.4,2.1,1.7,1,0]},
 {id:'right-high',p:[[83,49],[90,64],[99,78],[108,90],[114,100],[116,108],[114,113],[110,115],[106,113],[105,108],[106,103]],w:[2.8,3.5,4.1,3.7,3.1,2.6,2.2,1.8,1.4,.9,0]},
 {id:'right-low',p:[[85,58],[93,73],[99,89],[105,102],[110,114],[111,123],[109,129],[105,132],[101,131],[99,127],[99,121],[102,117]],w:[3.2,4,4.1,3.8,3.3,2.8,2.4,2,1.8,1.4,.8,0]},
 {id:'right-inner',p:[[86,68],[93,83],[98,98],[102,112],[103,122],[101,128],[97,131],[93,129]],w:[3.3,3.8,3.6,3.2,2.8,2.2,1.5,0]}
];
function ribbon(points,widths){const sides=[-1,1].map(sign=>points.map((p,i)=>{const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;return [p[0]-dy/len*widths[i]*sign,p[1]+dx/len*widths[i]*sign];}));return [...sides[0],...sides[1].reverse()].map((p,i)=>(i?'L':'M')+p.map(v=>v.toFixed(3)).join(' ')).join('')+'Z';}
// Densify the author's broad control-point turns into short straight segments.
// The delivered geometry remains M/L/Z only, with no imported asset contours.
function segmented(points,widths){const p=[],w=[];for(let i=0;i<points.length-1;i++){const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(points.length-1,i+2)];for(let j=0;j<8;j++){const t=j/8,t2=t*t,t3=t2*t;p.push([0,1].map(k=>.5*((2*b[k])+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(-a[k]+3*b[k]-3*c[k]+d[k])*t3)));w.push((widths[i]*(1-t)+widths[i+1]*t)*.55);}}p.push(points.at(-1));w.push(widths.at(-1)*.55);return {p,w};}
const paint=marker+strands.map((s,i)=>{
 const a=segmented(s.p,s.w);
 const base=`<path d="${ribbon(a.p,a.w)}" fill="#925a38"/>`;
 const mid=`<path d="${ribbon(a.p,a.w.map(x=>x*.81))}" fill="${i%3===0?'#c4834d':i%3===1?'#c68b53':'#bd7b49'}"/>`;
 const end=Math.min(s.p.length-3,6),p=s.p.slice(1,end),w=s.w.slice(1,end).map((v,j)=>j===0||j===end-2?0:v*.26),f=segmented(p,w);
 const face=`<path d="${ribbon(f.p,f.w)}" fill="#dfab71"/>`;
 const tail=s.p.slice(-5,-1),tw=s.w.slice(-5,-1).map((v,j)=>j===0||j===3?0:v*.25),t=segmented(tail,tw);
 return `<g data-component="claude-r27-${s.id}">${base}${mid}${face}<path d="${ribbon(t.p,t.w)}" fill="#a5693e"/></g>`;
}).join('')+'</g>';
const fine=/<g data-component="(claude-r(?:10-(?:left|right)-(?:upper|lower)-fine-fans|14-(?:left|right)-(?:upper|lower)-shoulder-fibre-bundles))">/g;
function revise(s){if(s.includes(marker))throw Error('Already R27');if(s.includes(backRoot)){const g=groupAt(s,s.indexOf(backRoot));s=s.slice(0,g.end-4)+paint+s.slice(g.end-4);}if(s.includes(frontRoot))s=s.replace(fine,'<g data-component="$1" opacity=".32" data-r27-reduced="true">');return s;}
function restore(s){const at=s.indexOf(marker);if(at>=0){const g=groupAt(s,at);s=s.slice(0,at)+s.slice(g.end);}return s.replace(/ opacity="\.32" data-r27-reduced="true"/g,'');}
function valid(s,file){assertSvgPathCommands(s,file);const ids=[...s.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]),set=new Set(ids);if(ids.length!==set.size)throw Error('Duplicate ids '+file);for(const m of s.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!set.has(m[1]))throw Error('Broken ref '+file+' '+m[1]);}
await fs.mkdir(out,{recursive:true});
let baseline;try{baseline=JSON.parse(await read(path.join(out,'baseline.json')));}catch(e){if(e.code!=='ENOENT')throw e;const delivery=JSON.parse(await read(path.join(root,'results/R26/scoring/feedback-delivery.json')));if(delivery.verified!==13||delivery.nextRound!==87)throw Error('R27 gate closed');const files={},targets=[];async function scan(dir){for(const ent of await fs.readdir(dir,{withFileTypes:true})){const f=path.join(dir,ent.name);if(ent.isDirectory())await scan(f);else if(ent.name.endsWith('.svg')){const b=await fs.readFile(f),r=path.relative(work,f).replaceAll('\\','/');files[r]=sha(b);if(b.toString().includes(backRoot)||b.toString().includes(frontRoot)){targets.push(r);const dest=path.join(out,'before/workspace',r);await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,b);}}}}await scan(work);const prev=JSON.parse(await read(path.join(root,'results/R26/claude/evidence.json')));if(files['character.svg']!==prev.characterSha256)throw Error('Not latest adopted R26');baseline={round:'R26',targets,files,manifest:JSON.parse(await read(path.join(work,'compatibility/manifest.json')))};await fs.writeFile(path.join(out,'baseline.json'),JSON.stringify(baseline,null,2)+'\n');}
const before=await read(path.join(out,'before/workspace/character.svg')),after=revise(before);
for(const [name,s] of [['before',before],['after',after]]){await fs.writeFile(path.join(out,name+'.svg'),s);await sharp(Buffer.from(s)).png().toFile(path.join(out,name+'.png'));await sharp(Buffer.from(s),{density:288}).png().toFile(path.join(out,name+'-4x.png'));}
const paper='#eee9e2';await sharp({create:{width:300,height:246,channels:4,background:paper}}).composite([{input:path.join(out,'before.png'),left:5,top:10},{input:path.join(out,'after.png'),left:155,top:10}]).png().toFile(path.join(out,'normal-before-after.png'));
const crop=async s=>sharp(Buffer.from(s),{density:288}).extract({left:19*4,top:65*4,width:104*4,height:72*4}).png().toBuffer();await sharp({create:{width:848,height:296,channels:4,background:paper}}).composite([{input:await crop(before),left:4,top:4},{input:await crop(after),left:428,top:4}]).png().toFile(path.join(out,'rear-ring-before-after-4x.png'));
if(!process.argv.includes('--apply')){console.log('R27 preview ready');process.exit(0);}
const evidence={role:'claude',round:'R27',status:'unscored-author',baselineCharacterSha256:baseline.files['character.svg'],changed:[],protected:[],poses:[]};
for(const file of baseline.targets){const b=await read(path.join(out,'before/workspace',file)),a=revise(b);if(restore(a)!==b)throw Error('Nonlocal change '+file);valid(a,file);const f=path.join(work,file);await fs.writeFile(f,a);await sharp(Buffer.from(a)).png().toFile(f.replace('.svg','.png'));await sharp(Buffer.from(a),{density:216}).png().toFile(f.replace('.svg','-3x.png'));evidence.changed.push({file,sha256:sha(a),bytes:Buffer.byteLength(a),restoringR27RecoversR26:true,r26InnerValleyRetained:b.includes('claude-r26-ring-inner-turn-planes')===a.includes('claude-r26-ring-inner-turn-planes')});}
const manifest=structuredClone(baseline.manifest);for(const part of ['back-hair','front-hair'])manifest.standardLayerHashes[part]=sha(await fs.readFile(path.join(work,'parts',part+'.svg')));
for(const [id,p] of Object.entries(manifest.poses)){for(const part of ['back-hair','front-hair']){const b=await fs.readFile(path.join(work,'compatibility',p.layers[part]));p.hashes[part]={sha256:sha(b),bytes:b.length};}p.provenance.push({part:'back-hair/front-hair',iteration:'R27',construction:'Six original polygonal copper long rear strands form asymmetric open rings from the shoulders toward the skirt sides; solid intermediate/inner faces. Eight repeated fine-fan groups locally reduced to .32 opacity, R26 valleys unchanged.',source:'claude-r27-author.mjs; no new native tracing/transfer.'});evidence.poses.push({id,targetGeometryUnchanged:p.targetGeometryHash===baseline.manifest.poses[id].targetGeometryHash,bindingUnchanged:JSON.stringify(p.binding)===JSON.stringify(baseline.manifest.poses[id].binding)});}
manifest.iteration='R27 original rear outward ring fan and local repeated-fibre reduction, original pose and R26 valley retained.';manifest.codeHashes['claude-r27-author.mjs']=sha(await fs.readFile(fileURLToPath(import.meta.url)));const contracts=JSON.parse(await read(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json')));manifest.validation={...validateCompatibilityManifest(manifest,contracts),artReview:'Author 1x/4x, no score/sample.'};if(!manifest.validation.valid)throw Error(JSON.stringify(manifest.validation.errors));await fs.writeFile(path.join(work,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
for(const [f,h] of Object.entries(baseline.files))if(!baseline.targets.includes(f)){if(sha(await fs.readFile(path.join(work,f)))!==h)throw Error('Protected changed '+f);evidence.protected.push(f);}
evidence.characterSha256=sha(after);evidence.validation=manifest.validation;evidence.feedbackSha256=sha(await fs.readFile(path.join(root,'results/R26/claude/feedback.md')));await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(evidence,null,2)+'\n');console.log(JSON.stringify({changed:evidence.changed.length,protected:evidence.protected.length,poses:evidence.poses.length,sha256:evidence.characterSha256,valid:manifest.validation.valid}));

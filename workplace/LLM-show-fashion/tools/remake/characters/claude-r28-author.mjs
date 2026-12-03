// R28 Claude: original rear fan/rings and local reduction of repeated bright fibres.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {assertSvgPathCommands} from '../svg-path-commands.mjs';
import {validateCompatibilityManifest} from '../pose-contracts.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const work=path.join(root,'ai-workspace/workspace/claude'),out=path.join(root,'results/R28/claude');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),read=f=>fs.readFile(f,'utf8');
const backRoot='<g data-component="claude-r3-native-402-back-shell">';
const frontRoot='<g data-component="claude-r4-native-derived-front-lengths">';
const oldMarker='<g data-component="claude-r27-original-rear-ring-fan">';
const marker='<g data-component="claude-r28-rear-turning-planes">';
function groupAt(s,start){let depth=0,m;const re=/<\/?g\b[^>]*>/g;re.lastIndex=start;while((m=re.exec(s))){depth+=m[0].startsWith('</')?-1:1;if(!depth)return {start,end:re.lastIndex};}throw Error('Unclosed group');}
const strands=[
 {id:'left-high',p:[[57,51],[53,63],[46,76],[36,87],[28,96],[25,103],[26,108],[29,111],[33,110],[36,106],[39,101],[44,97]],w:[2,3,3.6,3.2,2.8,2.2,1.8,1.5,1.3,1.2,.8,0]},
 {id:'left-low',p:[[58,58],[51,74],[45,90],[37,104],[32,114],[32,121],[35,126],[39,127],[43,124],[44,120],[43,116]],w:[3,3.8,3.5,3.1,2.8,2.5,2.1,1.8,1.6,1,0]},
 {id:'left-inner',p:[[54,70],[48,88],[42,101],[37,111],[36,118],[38,121],[42,122],[46,119],[48,115]],w:[3.5,3.4,3.1,2.8,2.4,2.1,1.7,1,0]},
 {id:'right-high',p:[[83,49],[90,64],[99,78],[108,90],[114,100],[116,108],[114,113],[110,115],[106,113],[105,108],[106,103]],w:[2.8,3.5,4.1,3.7,3.1,2.6,2.2,1.8,1.4,.9,0]},
 {id:'right-low',p:[[85,58],[93,73],[99,89],[105,102],[110,114],[111,123],[109,129],[105,132],[101,131],[99,127],[99,121],[102,117]],w:[3.2,4,4.1,3.8,3.3,2.8,2.4,2,1.8,1.4,.8,0]},
 {id:'right-inner',p:[[86,68],[93,83],[98,98],[102,112],[103,122],[101,128],[97,131],[93,129]],w:[3.3,3.8,3.6,3.2,2.8,2.2,1.5,0]}
];
function ribbon(points,widths,shift=0){const sides=[-1,1].map(sign=>points.map((p,i)=>{const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;return [p[0]-dy/len*widths[i]*(sign+shift),p[1]+dx/len*widths[i]*(sign+shift)];}));return [...sides[0],...sides[1].reverse()].map((p,i)=>(i?'L':'M')+p.map(v=>v.toFixed(3)).join(' ')).join('')+'Z';}
// Densify the author's broad control-point turns into short straight segments.
// The delivered geometry remains M/L/Z only, with no imported asset contours.
function segmented(points,widths){const p=[],w=[];for(let i=0;i<points.length-1;i++){const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(points.length-1,i+2)];for(let j=0;j<8;j++){const t=j/8,t2=t*t,t3=t2*t;p.push([0,1].map(k=>.5*((2*b[k])+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(-a[k]+3*b[k]-3*c[k]+d[k])*t3)));w.push((widths[i]*(1-t)+widths[i+1]*t)*.55);}}p.push(points.at(-1));w.push(widths.at(-1)*.55);return {p,w};}
const shapeFactors=[
 [1.25,1.30,1.45,1.25,.68,.55,.82,.68,.55,.45,.35,0],
 [1.20,1.35,1.35,.95,.62,.52,.80,.64,.48,.30,0],
 [1.25,1.35,1.25,.78,.52,.72,.55,.30,0],
 [1.30,1.40,1.45,1.15,.70,.50,.78,.70,.50,.30,0],
 [1.25,1.45,1.35,1.05,.65,.50,.70,.62,.48,.35,.22,0],
 [1.35,1.40,1.30,.85,.55,.68,.45,0]
];
const paint=marker+strands.map((s,i)=>{
 const widths=s.w.map((v,j)=>v*shapeFactors[i][j]),a=segmented(s.p,widths);
 const base=`<path d="${ribbon(a.p,a.w)}" fill="#a96f43"/>`;
 const mid=`<path d="${ribbon(a.p,a.w.map(x=>x*.90),.08)}" fill="${i%3===0?'#ca8b52':i%3===1?'#c48a52':'#bf7f49'}"/>`;
 const lightPts=s.p.slice(1,5),lightW=widths.slice(1,5).map((v,j)=>v*[.05,.46,.37,0][j]),f=segmented(lightPts,lightW);
 const face=`<path d="${ribbon(f.p,f.w,-.45)}" fill="#dfa86b"/>`;
 const start=i%3===2?3:4,end=Math.min(start+5,s.p.length-1),ip=s.p.slice(start,end),iw=widths.slice(start,end).map((v,j)=>j===0||j===end-start-1?0:v*.58),t=segmented(ip,iw);
 const reverse=`<path d="${ribbon(t.p,t.w,.33)}" fill="#9b613b"/>`;
 const tp=s.p.slice(-4),tw=widths.slice(-4).map((v,j)=>v*[0,.32,.22,0][j]),tip=segmented(tp,tw);
 return `<g data-component="claude-r28-${s.id}">${base}${mid}${face}${reverse}<path d="${ribbon(tip.p,tip.w,-.25)}" fill="#d79c5f"/></g>`;
}).join('')+'</g>';
const repeated=/<g data-component="(claude-r13-(?:left|right)-(?:upper|lower)-narrow-peak-[01])">/g;
function revise(s){if(s.includes(marker))throw Error('Already R28');if(s.includes(oldMarker)){const g=groupAt(s,s.indexOf(oldMarker));s=s.slice(0,g.start)+paint+s.slice(g.end);}if(s.includes(frontRoot))s=s.replace(repeated,'<g data-component="$1" opacity=".45" data-r28-reduced="true">');return s;}
function restore(s,before){const at=s.indexOf(marker);if(at>=0){const g=groupAt(s,at),old=groupAt(before,before.indexOf(oldMarker));s=s.slice(0,at)+before.slice(old.start,old.end)+s.slice(g.end);}return s.replace(/ opacity="\.45" data-r28-reduced="true"/g,'');}
function valid(s,file){assertSvgPathCommands(s,file);const ids=[...s.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]),set=new Set(ids);if(ids.length!==set.size)throw Error('Duplicate ids '+file);for(const m of s.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!set.has(m[1]))throw Error('Broken ref '+file+' '+m[1]);}
await fs.mkdir(out,{recursive:true});
let baseline;try{baseline=JSON.parse(await read(path.join(out,'baseline.json')));}catch(e){if(e.code!=='ENOENT')throw e;const delivery=JSON.parse(await read(path.join(root,'results/R27/scoring/feedback-delivery.json')));if(delivery.verified!==13||delivery.nextRound!==88)throw Error('R28 gate closed');const files={},targets=[];async function scan(dir){for(const ent of await fs.readdir(dir,{withFileTypes:true})){const f=path.join(dir,ent.name);if(ent.isDirectory())await scan(f);else if(ent.name.endsWith('.svg')){const b=await fs.readFile(f),r=path.relative(work,f).replaceAll('\\','/');files[r]=sha(b);if(b.toString().includes(backRoot)||b.toString().includes(frontRoot)){targets.push(r);const dest=path.join(out,'before/workspace',r);await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,b);}}}}await scan(work);const prev=JSON.parse(await read(path.join(root,'results/R27/claude/evidence.json')));if(files['character.svg']!==prev.characterSha256)throw Error('Not latest adopted R27');baseline={round:'R27',targets,files,manifest:JSON.parse(await read(path.join(work,'compatibility/manifest.json')))};await fs.writeFile(path.join(out,'baseline.json'),JSON.stringify(baseline,null,2)+'\n');}
const before=await read(path.join(out,'before/workspace/character.svg')),after=revise(before);
for(const [name,s] of [['before',before],['after',after]]){await fs.writeFile(path.join(out,name+'.svg'),s);await sharp(Buffer.from(s)).png().toFile(path.join(out,name+'.png'));await sharp(Buffer.from(s),{density:288}).png().toFile(path.join(out,name+'-4x.png'));}
const paper='#eee9e2';await sharp({create:{width:300,height:246,channels:4,background:paper}}).composite([{input:path.join(out,'before.png'),left:5,top:10},{input:path.join(out,'after.png'),left:155,top:10}]).png().toFile(path.join(out,'normal-before-after.png'));
const crop=async s=>sharp(Buffer.from(s),{density:288}).extract({left:19*4,top:65*4,width:104*4,height:72*4}).png().toBuffer();await sharp({create:{width:848,height:296,channels:4,background:paper}}).composite([{input:await crop(before),left:4,top:4},{input:await crop(after),left:428,top:4}]).png().toFile(path.join(out,'rear-ring-before-after-4x.png'));
if(!process.argv.includes('--apply')){console.log('R28 preview ready');process.exit(0);}
const evidence={role:'claude',round:'R28',status:'unscored-author',baselineCharacterSha256:baseline.files['character.svg'],changed:[],protected:[],poses:[]};
for(const file of baseline.targets){const b=await read(path.join(out,'before/workspace',file)),a=revise(b);if(restore(a,b)!==b)throw Error('Nonlocal change '+file);valid(a,file);const f=path.join(work,file);await fs.writeFile(f,a);await sharp(Buffer.from(a)).png().toFile(f.replace('.svg','.png'));await sharp(Buffer.from(a),{density:216}).png().toFile(f.replace('.svg','-3x.png'));evidence.changed.push({file,sha256:sha(a),bytes:Buffer.byteLength(a),restoringR28RecoversR27:true,r26InnerValleyRetained:b.includes('claude-r26-ring-inner-turn-planes')===a.includes('claude-r26-ring-inner-turn-planes')});}
const manifest=structuredClone(baseline.manifest);for(const part of ['back-hair','front-hair'])manifest.standardLayerHashes[part]=sha(await fs.readFile(path.join(work,'parts',part+'.svg')));
for(const [id,p] of Object.entries(manifest.poses)){for(const part of ['back-hair','front-hair']){const b=await fs.readFile(path.join(work,'compatibility',p.layers[part]));p.hashes[part]={sha256:sha(b),bytes:b.length};}p.provenance.push({part:'back-hair/front-hair',iteration:'R28',construction:'Same six rear ring routes with independently varied wide roots, thin bellies, short reverse faces and tapered return tips. Broad middle faces replace full long dark rims. Eight old narrow-peak highlight groups reduced to .45; R26 valleys and R27 fine-fan reduction retained.',source:'claude-r28-author.mjs; own R27 routes revised, no native tracing/transfer.'});evidence.poses.push({id,targetGeometryUnchanged:p.targetGeometryHash===baseline.manifest.poses[id].targetGeometryHash,bindingUnchanged:JSON.stringify(p.binding)===JSON.stringify(baseline.manifest.poses[id].binding)});}
manifest.iteration='R28 root/belly/return material planes and old narrow-peak reduction; ring count and routes, original pose/contact, R26 valley retained.';manifest.codeHashes['claude-r28-author.mjs']=sha(await fs.readFile(fileURLToPath(import.meta.url)));const contracts=JSON.parse(await read(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json')));manifest.validation={...validateCompatibilityManifest(manifest,contracts),artReview:'Author 1x/4x, no score/sample.'};if(!manifest.validation.valid)throw Error(JSON.stringify(manifest.validation.errors));await fs.writeFile(path.join(work,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
for(const [f,h] of Object.entries(baseline.files))if(!baseline.targets.includes(f)){if(sha(await fs.readFile(path.join(work,f)))!==h)throw Error('Protected changed '+f);evidence.protected.push(f);}
evidence.characterSha256=sha(after);evidence.validation=manifest.validation;evidence.feedbackSha256=sha(await fs.readFile(path.join(root,'results/R27/claude/feedback.md')));await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(evidence,null,2)+'\n');console.log(JSON.stringify({changed:evidence.changed.length,protected:evidence.protected.length,poses:evidence.poses.length,sha256:evidence.characterSha256,valid:manifest.validation.valid}));

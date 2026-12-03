import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),w=path.join(root,'ai-workspace/workspace/gpt'),out=path.join(root,'results/R26/gpt');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const read=f=>fs.readFile(f,'utf8');
async function files(d){let a=[];for(const e of await fs.readdir(d,{withFileTypes:true})){let f=path.join(d,e.name);a.push(...(e.isDirectory()?await files(f):[f]));}return a;}
const all=(await files(w)).filter(f=>/\.(svg|json)$/.test(f));
await fs.mkdir(path.join(out,'baseline'),{recursive:true});
try{await fs.access(path.join(out,'baseline-hashes.json'));}catch{let h={};for(const f of all){const b=await fs.readFile(f);h[path.relative(w,f).replaceAll('\\','/')]=sha(b);if(f.endsWith('.svg')&&b.includes(Buffer.from('data-component="gpt-r15-outer-grounded-layer-return"'))){const target=path.join(out,'baseline',path.relative(w,f));await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,b);}}for(const f of ['analysis.json','compatibility/manifest.json']){const target=path.join(out,'baseline',f);await fs.mkdir(path.dirname(target),{recursive:true});await fs.copyFile(path.join(w,f),target);}await fs.writeFile(path.join(out,'baseline-hashes.json'),JSON.stringify(h,null,2)+'\n');}
function component(s,name){const at=s.indexOf(`data-component="${name}"`);if(at<0)return null;const start=s.lastIndexOf('<g',at),open=s.indexOf('>',at)+1;let depth=1;for(const p of s.slice(open).matchAll(/<\/?g\b[^>]*>/g)){depth+=p[0].startsWith('</')?-1:p[0].endsWith('/>')?0:1;if(!depth)return{start,end:open+p.index+p[0].length,text:s.slice(start,open+p.index+p[0].length)};}throw Error('Unclosed '+name);}
const poly=(points,fill)=>`<polygon points="${points}" fill="${fill}"/>`;
const line=(points,color)=>`<polyline points="${points}" fill="none" stroke="${color}" stroke-width="0.24" stroke-linecap="round" stroke-linejoin="round"/>`;
// The outer garment's existing clip remains in place. New paint is closed
// straight-edged cloth planes and constant-width short seam/reflection lines.
const paint='<g data-component="gpt-r15-outer-grounded-layer-return" data-author-revision="R26">'+
 poly('99.1,201.3 104.4,204.7 110.6,208.6 117.6,210.2 123.5,209.5 129,209.2 127.8,211.6 122.3,214.1 116.1,213.3 110.6,211.1 105.8,207.5','#e8d8ed')+
 // First compressed pocket turns under at the foot of the long waist fold.
 poly('99.1,201.3 104.4,204.7 108.5,208.5 112.5,210.4 108.8,210.3 105.8,208.6 103.6,205.9','#c5abd4')+
 poly('102.2,203.8 105.4,205.8 108.6,208.1 111.3,209.6 108.8,209.1 106.5,207.8 104.5,205.6','#f8eff8')+
 // Short middle ridge is broad and pale; its trough is unequal to the first.
 poly('108.8,210.3 113.1,209.8 117.1,211.1 119.3,212.1 116.1,213.3 112.8,212.7 110.6,211.1','#bda0cc')+
 poly('110.6,210.6 113.5,210.4 116.7,211.3 118.1,212 115.8,212.1 113.5,211.6','#f9eff9')+
 // The last released lip rolls back up before the actual outer edge.
 poly('117.6,210.2 121.1,210.4 125,209.6 129,209.2 127.8,211.6 124.7,213 122.3,214.1 119.9,213.3 118.5,212','#ae8fbe')+
 poly('118.9,210.9 121.6,211.6 124.1,210.9 127.5,210.1 125.9,211.9 123.6,212.8 121.8,213 120.3,212.3','#d9c3e3')+
 poly('119.2,210.5 121.4,211 124.4,210.2 127.8,209.7 125.2,210.8 122.2,211.7 120.2,211.2','#fff7fc')+
 line('103.8,205.5 105.7,207.5 108,208.8','#ac8ebd')+
 line('110.8,211.1 112.6,211.9 114.5,212.3','#a98ab9')+
 line('120.3,212.8 121.9,213.2 123.7,212.7','#9976ad')+
 '</g>';
const changed=[];
for(const f of all.filter(f=>f.endsWith('.svg'))){let s=await read(f),c=component(s,'gpt-r15-outer-grounded-layer-return');if(!c)continue;if(c.text===paint)continue;const rel=path.relative(w,f).replaceAll('\\','/');s=s.slice(0,c.start)+paint+s.slice(c.end);await fs.writeFile(f,s);changed.push(rel);if(rel==='parts/bottom.svg'){for(const scale of [1,3])await sharp(Buffer.from(s),{density:72*scale}).png().toFile(f.replace('.svg',scale===1?'.png':'-3x.png'));}else if(rel==='character.svg'){for(const scale of [1,3])await sharp(Buffer.from(s),{density:72*scale}).png().toFile(f.replace('.svg',scale===1?'.png':'-3x.png'));}else if(rel.startsWith('compatibility/'))await sharp(Buffer.from(s),{density:216}).png().toFile(f.replace('.svg','-3x.png'));}
const m=JSON.parse(await read(path.join(w,'compatibility/manifest.json')));m.sourceRound=26;m.iteration='R26 author candidate: three unequal shallow return faces and short compressed valleys in the retained right grounded drape; original garment silhouette, waist anchors, body pose and all anatomy are unchanged.';for(const p of Object.values(m.poses)){p.provenance=p.provenance.filter(x=>x.kind!=='own GPT R26 grounded cloth return');p.provenance.push({kind:'own GPT R26 grounded cloth return',layer:'bottom',component:'gpt-r15-outer-grounded-layer-return',svgSha256:sha(await fs.readFile(path.join(w,'compatibility',p.layers.bottom))),construction:'Closed polygon color planes and constant 0.24px polyline; existing stage-space right drape clip, knot and all anchors retained.'});}await fs.writeFile(path.join(w,'compatibility/manifest.json'),JSON.stringify(m,null,2)+'\n');
const a=JSON.parse(await read(path.join(w,'analysis.json')));a.sha256=sha(await fs.readFile(path.join(w,'character.svg')));a.referenceRefinementR26={finding:'gp25-drape / gp25-cloth',change:'Only right grounded curtain: three unequal shallow return faces and compressed short valleys, preserving actual outer silhouette and knot, waist, leg and foot placements.',newBrush:'Closed polygon color planes, constant 0.24px polylines; no new gradient or tapered brush.',geometry:'Standard anatomy and 12 native target geometry hashes and bindings unchanged.',round:26};a.pathCount=(await read(path.join(w,'character.svg'))).match(/<path\b/g)?.length;await fs.writeFile(path.join(w,'analysis.json'),JSON.stringify(a,null,2)+'\n');
console.log(JSON.stringify({changedSvg:changed,characterSha256:a.sha256}));

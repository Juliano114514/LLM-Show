// Gemini-only R26 author drawing. No shared catalog, sample or score writes.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {wrap,strip,namespace,order} from '../../fashion-character.mjs';
import {assertSvgPathCommands} from '../svg-path-commands.mjs';
import {validateCompatibilityManifest} from '../pose-contracts.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const work=path.join(root,'ai-workspace/workspace/gemini'),out=path.join(root,'results/R26/gemini');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const read=f=>fs.readFile(f,'utf8'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
await fs.mkdir(out,{recursive:true});
const P=(pts,c)=>`<polygon points="${pts}" fill="${c}"/>`;
const L=(pts,c)=>`<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/>`;
// Each sheet is a closed, originally drafted polygon. Faces are separate filled
// polygons; independent interior strokes stay 1 stage px from start to end.
function sheet(name,knots,base,turn,light){
 // Subdivide the author's control polygon into short straight segments. Output
 // remains closed polygons and 1px polylines, with no SVG curve or gradient.
 const control=knots;
 knots=control.flatMap((b,i)=>{if(i===control.length-1)return [b];const a=control[Math.max(0,i-1)],c=control[i+1],d=control[Math.min(control.length-1,i+2)];return Array.from({length:6},(_,j)=>{const t=j/6;return b.map((v,k)=>.5*((2*v)+(-a[k]+c[k])*t+(2*a[k]-5*v+4*c[k]-d[k])*t*t+(-a[k]+3*v-3*c[k]+d[k])*t*t*t));});});
 const edge=(side,scale=1)=>knots.map(([x,y,w],i)=>{const a=knots[Math.max(0,i-1)],b=knots[Math.min(knots.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;return [x-side*dy/d*w*scale,y+side*dx/d*w*scale];});
 const pts=a=>a.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ');
 const a=edge(1),b=edge(-1),inner=edge(1,.14),spine=knots.map(k=>k.slice(0,2));
 const band=(start,end,center,width,color)=>{
  const from=Math.floor(knots.length*start),to=Math.floor(knots.length*end),e1=edge(1),e2=edge(-1);
  const flank=sign=>knots.slice(from,to).map((k,j)=>{const i=from+j,u=j/(to-from-1),v=center+sign*width*Math.sin(Math.PI*u)**.65;return[k[0]+(e1[i][0]-e2[i][0])/2*v,k[1]+(e1[i][1]-e2[i][1])/2*v];});
  return P(pts([...flank(1),...flank(-1).toReversed()]),color);
 };
 return `<g data-component="gemini-r26-${name}">`+P(pts([...a,...b.toReversed()]),'#474872')+P(pts([...edge(1,.9),...edge(-1,.9).toReversed()]),'#6d79b8')+band(.25,.99,-.08,.78,base)+band(.44,.98,-.36,.42,turn)+band(.54,.85,.34,.17,light)+band(.08,.48,-.58,.15,'#54639d')+L(pts(spine.slice(Math.floor(knots.length*.2),Math.floor(knots.length*.32))),'#8f9cce')+'</g>';
}
function bun(side){
 const left=side==='left',x=left?49:89.9,y=left?35.5:30.5,rx=left?5.8:6.7,ry=left?6.2:7.3;
 const local=P('-4,-1 -3,-4 0,-5 3,-3 4,0 1,3 -1,3 -2,1 0,-1 2,0 1,1 0,0 -1,1 0,2 3,1 4,-2 2,-4 -1,-4 -3,-2','#8f8ac6')+P('-4,0 -3,3 0,5 3,3 4,1 1,4 -2,3 -3,1','#655b9e')+L('-3,-2 -1,-3 2,-2 3,0 1,2 -1,1 0,-1','#aaa4d9')+P('-5,1 -4,5 -6,6 -7,4 -6,5 -5,4','#8c77bc');
 return `<g data-component="gemini-r26-${side}-coiled-bun" transform="translate(${x} ${y})"><ellipse rx="${rx}" ry="${ry}" fill="#3c3c70"/><ellipse rx="${rx-.8}" ry="${ry-.8}" fill="#7475ba"/>${local}</g>`;
}
const hair=wrap(`<g data-component="gemini-r26-wide-wave-hair">`+
P('49,30 52,25 61,21 71,20 82,23 90,29 93,44 91,61 96,78 103,94 98,117 85,132 73,137 57,130 42,117 39,95 46,76 46,55','#545994')+
sheet('left-back-wave',[[52,42,2],[50,53,4],[49,64,5],[45,76,6],[38,86,7],[33,96,7],[34,106,7],[40,114,6],[42,123,5],[38,131,4],[31,135,2],[28,132,0]],'#7477bf','#9b78ca','#bca1e4')+
sheet('right-back-wave',[[87,37,3],[91,49,5],[92,62,6],[96,73,7],[104,82,8],[113,90,8],[116,100,8],[112,110,7],[106,119,6],[109,129,5],[116,136,3],[118,131,0]],'#7475bc','#9b78c9','#bea0e3')+
sheet('left-open-return',[[47,66,1],[43,77,3],[33,87,5],[23,95,5],[21,105,5],[25,113,4],[32,115,3],[35,111,2],[33,108,0]],'#777ac0','#b187d3','#cba4e6')+
sheet('right-open-return',[[95,64,1],[100,73,3],[112,78,5],[122,87,5],[125,97,5],[122,106,4],[116,111,3],[112,108,2],[114,104,0]],'#7c7ac2','#ac80d0','#d0a5e9')+
sheet('left-low-return',[[42,94,2],[36,105,5],[29,116,6],[26,127,6],[29,137,5],[36,141,4],[42,138,3],[44,132,0]],'#8581c5','#b98ad8','#d5aae8')+
sheet('right-low-return',[[105,96,2],[110,106,5],[118,116,6],[120,126,6],[116,136,5],[110,141,4],[103,139,3],[102,134,0]],'#8580c4','#b488d4','#d3a8e7')+
sheet('left-shoulder-wave',[[52,43,2],[49,56,3],[47,68,4],[41,80,5],[36,90,6],[38,100,5],[45,106,4],[47,114,3],[44,120,0]],'#6673b5','#8a7cc5','#aaa6e1')+
sheet('right-shoulder-wave',[[86,41,2],[89,53,3],[88,65,4],[92,77,5],[100,88,6],[103,99,5],[98,108,4],[96,116,3],[100,122,0]],'#6673b5','#8d7cc6','#aaa7df')+
bun('left')+bun('right')+'</g>');
function groupAt(s,start){const re=/<\/?g\b[^>]*>/g;re.lastIndex=start;let n=0,m;while((m=re.exec(s))){n+=m[0].startsWith('</')?-1:1;if(!n)return{start,end:re.lastIndex,svg:s.slice(start,re.lastIndex)};}throw Error('Unclosed group');}
function changeLayer(s){const start=s.indexOf('<g id="layer-back-hair">');if(start<0)throw Error('Missing standard back hair');const g=groupAt(s,start);return s.slice(0,start)+'<g id="layer-back-hair">'+namespace(strip(hair),'r26-character-back-hair')+'</g>'+s.slice(g.end);}
function valid(s,f){assertSvgPathCommands(s,f);const ids=[...s.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]),set=new Set(ids);if(ids.length!==set.size)throw Error('Duplicate IDs '+f);for(const m of s.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!set.has(m[1]))throw Error('Unresolved '+m[1]+' '+f);}
async function save(f,s,png=true){valid(s,f);await fs.writeFile(f,s);if(png){await sharp(Buffer.from(s)).png().toFile(f.replace('.svg','.png'));await sharp(Buffer.from(s),{density:216}).png().toFile(f.replace('.svg','-3x.png'));}return {svgSha256:sha(s),bytes:Buffer.byteLength(s)};}
const baselineFile=path.join(out,'baseline.json');let baseline;
try{baseline=JSON.parse(await read(baselineFile));}catch(e){if(e.code!=='ENOENT')throw e;baseline={files:{}};async function record(dir){for(const f of await fs.readdir(dir,{withFileTypes:true})){const abs=path.join(dir,f.name);if(f.isDirectory())await record(abs);else if(f.name.endsWith('.svg'))baseline.files[path.relative(work,abs).replaceAll('\\','/')]=sha(await fs.readFile(abs));}}await record(path.join(work,'parts'));await record(path.join(work,'anatomy-parts'));await record(path.join(work,'compatibility'));baseline.characterSha256=sha(await fs.readFile(path.join(work,'character.svg')));await fs.writeFile(baselineFile,JSON.stringify(baseline,null,2)+'\n');await fs.copyFile(path.join(work,'character.svg'),path.join(out,'before.svg'));await fs.copyFile(path.join(work,'parts/back-hair.svg'),path.join(out,'hair-before.svg'));for(const id of await fs.readdir(path.join(work,'compatibility')))if(id.startsWith('native-body-'))await fs.copyFile(path.join(work,'compatibility',id,'full-compatible.svg'),path.join(out,id+'-before.svg'));}
const before=await read(path.join(out,'before.svg')),after=changeLayer(before);
await save(path.join(work,'parts/back-hair.svg'),hair);await save(path.join(work,'character.svg'),after);await save(path.join(out,'after.svg'),after);await save(path.join(out,'hair-after.svg'),hair);
for(const name of ['02-hair','03-costume','body-under-costume']){
 const original=path.join(out,name+'-before.svg');try{await fs.access(original);}catch{await fs.copyFile(path.join(work,name+'.svg'),original);}
 await save(path.join(work,name+'.svg'),changeLayer(await read(original)));
}
const manifest=JSON.parse(await read(path.join(work,'compatibility/manifest.json'))),report={round:86,displayRound:'R26',kind:'Unscored Gemini-local author evidence',changedLayer:'back-hair',protected:[],poses:[],outputCharacterSha256:sha(after)};
for(const [id,p] of Object.entries(manifest.poses)){
 p.hashes['back-hair']=await save(path.join(work,'compatibility',p.layers['back-hair']),hair);
 let full='';for(const key of order)full+=namespace(strip(await read(path.join(work,'compatibility',p.layers[key]))),'gmc-r26-full-'+key);
 await save(path.join(work,'compatibility',id,'full-compatible.svg'),wrap(full),false);
 await sharp(Buffer.from(wrap(full)),{density:216}).png().toFile(path.join(work,'compatibility',id,'full-compatible-3x.png'));
 p.provenance=p.provenance.filter(v=>v.iteration!=='R26');p.provenance.push({part:'back-hair',iteration:'R26',construction:'Original discrete polygon wide S sheets, unequal turn planes, two asymmetric coiled buns; constant 1px independent lines. No native geometry copied.'});report.poses.push({id,targetGeometryHash:p.targetGeometryHash,hash:p.hashes['back-hair']});
}
for(const [f,h] of Object.entries(baseline.files)){if(f.endsWith('/back-hair.svg')||f.endsWith('/full-compatible.svg'))continue;const actual=sha(await fs.readFile(path.join(work,f)));if(actual!==h)throw Error('Protected changed '+f);report.protected.push({file:f,sha256:h});}
manifest.standardLayerHashes['back-hair']=sha(hair);manifest.sourceRound=86;manifest.iteration='R26: Gemini-only original wide-wave rear hair and asymmetric coiled side buns. R25 front hair, ears, eyes, hands, tail, garments, pose and all anatomy unchanged.';manifest.codeHashes['gemini-r26-author.mjs']=sha(await fs.readFile(fileURLToPath(import.meta.url)));
manifest.validation={...validateCompatibilityManifest(manifest,JSON.parse(await read(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json')))),artReview:'Author local 1x/4x check only; independent review pending.'};if(!manifest.validation.valid)throw Error(JSON.stringify(manifest.validation.errors));await fs.writeFile(path.join(work,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');report.validation=manifest.validation;
const paper='#f0edf5';for(const [name,a,b] of [['full',before,after],['hair',await read(path.join(out,'hair-before.svg')),hair]])for(const scale of [1,4]){const tiles=await Promise.all([a,b].map(s=>sharp(Buffer.from(s),{density:72*scale}).png().toBuffer()));await sharp({create:{width:280*scale,height:226*scale,channels:4,background:paper}}).composite(tiles.map((input,i)=>({input,left:i*140*scale,top:0}))).png().toFile(path.join(out,name+'-before-after-'+scale+'x.png'));}
const tiles=[];for(const id of ['native-body-1','native-body-4','native-body-5','native-body-6','native-body-7']){for(const [col,f]of [path.join(out,id+'-before.svg'),path.join(work,'compatibility',id,'full-compatible.svg')].entries())tiles.push({input:await sharp(Buffer.from(await read(f))).png().toBuffer(),left:col*140,top:Math.floor(tiles.length/2)*226});}await sharp({create:{width:280,height:1130,channels:4,background:paper}}).composite(tiles).png().toFile(path.join(out,'existing-five-poses-before-after-1x.png'));
await fs.writeFile(path.join(out,'author-evidence.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({role:'gemini',round:86,poses:report.poses.length,protected:report.protected.length,hash:sha(after),valid:manifest.validation.valid}));

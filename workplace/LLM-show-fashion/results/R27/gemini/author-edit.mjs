// R27 Gemini author-only edit from the exact R26 frozen character.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {wrap,strip,namespace,order} from '../../../tools/fashion-character.mjs';
import {assertSvgPathCommands} from '../../../tools/remake/svg-path-commands.mjs';
import {validateCompatibilityManifest} from '../../../tools/remake/pose-contracts.mjs';
const out=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(out,'../../..'),work=path.join(root,'ai-workspace/workspace/gemini');
const frozen=path.join(root,'ai-workspace/runtime/review-rounds/round-86/assets/ai/gemini/v-3b4ae314afc87dbb');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const read=f=>fs.readFile(f,'utf8'),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const coords=a=>a.map(p=>p.map(x=>x.toFixed(3)).join(',')).join(' '),poly=(a,c)=>`<polygon points="${coords(a)}" fill="${c}"/>`;
// The author-drafted point lists become short straight polygon segments, never
// imported paths. Each filled face widens/narrows independently at each turn.
function points(k){return k.flatMap((b,i)=>{if(i===k.length-1)return[b];const a=k[Math.max(0,i-1)],c=k[i+1],d=k[Math.min(k.length-1,i+2)];return Array.from({length:7},(_,j)=>{let t=j/7;return b.map((v,n)=>.5*(2*v+(-a[n]+c[n])*t+(2*a[n]-5*v+4*c[n]-d[n])*t*t+(-a[n]+3*v-3*c[n]+d[n])*t*t*t));});});}
function brush(knots){const k=points(knots),normal=i=>{let a=k[Math.max(0,i-1)],b=k[Math.min(k.length-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/d,(b[0]-a[0])/d];},edge=(i,v)=>{let n=normal(i);return[k[i][0]+n[0]*k[i][2]*v,k[i][1]+n[1]*k[i][2]*v];};
 return{body:c=>poly([...k.map((_,i)=>edge(i,1)),...k.map((_,i)=>edge(i,-1)).reverse()],c),
 face:(start,end,center,width,c,twist=0)=>{let a=Math.floor((k.length-1)*start),b=Math.ceil((k.length-1)*end),flank=sign=>k.slice(a,b+1).map((_,j)=>{let u=j/(b-a),v=center+twist*(u-.5)+sign*width*Math.sin(Math.PI*u)**.65;return edge(a+j,v);});return poly([...flank(1),...flank(-1).reverse()],c);},
 line:(start,end,center,c)=>{let a=Math.floor((k.length-1)*start),b=Math.ceil((k.length-1)*end);return`<polyline points="${coords(k.slice(a,b+1).map((_,j)=>edge(a+j,center)))}" fill="none" stroke="${c}" stroke-width="1" stroke-linecap="round"/>`;}};
}
function lock(name,k,variant=0,front=false){const p=brush(k),purple=front?'#6879b1':variant%3===1?'#8c79b9':'#7c79b7',light=front?'#95a6d0':variant%3===2?'#b397d4':'#9aa5d4';return`<g data-component="gemini-r27-${name}">`+p.body('#3d4775')+p.face(.015,.99,0,.94,front?'#52669f':'#6073aa',.16)+p.face(.11,.6,-.16,.63,'#7188be',-.45)+p.face(.33,.96,.05,.68,purple,.8)+p.face(.59,.94,-.13,.48,front?'#7c7fb7':'#a387c7',-.65)+p.face(.17,.43,.18,.23,light,.42)+p.face(.66,.83,.28,.20,front?'#a3afd5':'#bfabd9',-.38)+p.face(.38,.61,-.67,.19,'#454b82',.32)+p.face(.79,.96,.56,.2,'#555084',-.25)+p.line(.23,.31,.48,'#abb6dd')+(front?'':p.line(.69,.77,-.3,'#c5acdf'))+'</g>';}
function bun(name,x,y,scale){
 const a=[[0,-4.5,1.5],[3,-3.2,2],[4,0,2.3],[2.8,3.3,2],[-.5,4.3,1.8],[-3,2.8,1.5],[-3.4,.4,.9],[-1.7,-1.5,0]],b=[[-4,2,1.3],[-4.2,-.7,1.7],[-2.3,-3.8,1.6],[1,-4.7,1.4],[3.4,-3,1],[3.7,-1.5,0]],c=[[-2,3.3,1.1],[-3.8,5.6,.9],[-5.9,5.9,.5],[-7,4.5,0]];
 return`<g data-component="gemini-r27-${name}-coiled-bun" transform="translate(${x} ${y}) scale(${scale})">`+poly([[-4,-3],[-2,-5],[1,-5],[4,-3],[5,0],[4,3],[1,5],[-2,4],[-4,2],[-4,-3]],'#4d5d96')+poly([[-2,-3],[1,-4],[3,-2],[3,1],[1,3],[-1,2],[-2,0]],'#7384b7')+lock(name+'-inner-coil',a,0,true)+lock(name+'-overlap-coil',b,1,true)+lock(name+'-outturned-tip',c,2,true)+'</g>';
}
const rear=wrap(`<g data-component="gemini-r27-wide-wave-hair">`+poly([[48,31],[56,24],[69,21],[82,24],[91,32],[94,55],[91,74],[101,94],[99,117],[86,132],[67,136],[49,126],[39,109],[41,87],[47,63]],'#4d5b91')+
lock('left-main-wave',[[52,42,2],[49,57,3.8],[48,72,4.5],[42,85,5.8],[32,98,6.5],[29,110,5.4],[34,120,4.3],[37,128,3.3],[33,136,2.5],[27,138,1.2],[24,135,0]],0)+
lock('right-main-wave',[[87,40,2.2],[90,57,4],[91,73,4.8],[102,84,6.4],[112,94,7],[114,104,6],[108,115,4.3],[109,123,3.8],[115,130,2.8],[121,127,1.3],[120,123,0]],1)+
lock('left-upper-throw',[[48,65,1.2],[42,76,2.5],[30,81,4.5],[22,88,4.6],[21,97,3.5],[26,103,2.8],[31,101,1.7],[29,96,0]],0)+
lock('right-high-throw',[[94,57,1.1],[100,67,2.4],[111,71,3.5],[122,75,3.3],[127,82,2.8],[123,89,2.1],[119,87,1],[119,84,0]],2)+
lock('left-outward-return',[[41,88,1.5],[32,96,3.4],[20,102,4.3],[14,112,3.6],[15,122,2.8],[21,127,2],[26,124,1],[26,121,0]],1)+
lock('right-long-throw',[[97,77,2],[110,82,4.2],[122,91,5.6],[128,101,5.1],[127,112,4.3],[121,121,3.2],[124,130,2],[129,127,1],[129,124,0]],0)+
lock('left-low-loop',[[43,94,2],[35,105,4.8],[26,113,5.1],[24,124,4.4],[29,133,3.8],[34,136,2.5],[38,132,1.2],[37,127,0]],2)+
lock('right-low-return',[[102,96,2],[109,107,4.1],[116,116,4.5],[115,125,4.2],[108,133,3.5],[109,143,2.8],[115,148,1.7],[121,145,.8],[120,140,0]],1)+
lock('left-free-fork',[[29,108,1.1],[22,114,2.1],[17,123,2],[18,132,1.4],[24,137,.7],[28,135,0]],2)+
lock('right-outer-fork',[[112,97,1.2],[122,103,2.3],[132,112,2.5],[132,120,1.6],[128,124,.7],[125,121,0]],2)+
lock('right-inner-fork',[[105,112,1.7],[100,124,2.8],[101,136,2.3],[105,143,1.3],[106,148,0]],0)+
bun('left',49,35.7,.94)+bun('right',90,30.5,1.12)+'</g>');
function groupAt(s,start){let re=/<\/?g\b[^>]*>/g,n=0,m;re.lastIndex=start;while(m=re.exec(s)){n+=m[0].startsWith('</')?-1:1;if(!n)return{start,end:re.lastIndex,svg:s.slice(start,re.lastIndex)};}throw Error('Unclosed group');}
function comp(s,n){const start=s.indexOf(`<g data-component="${n}"`);if(start<0)throw Error('Missing '+n);return groupAt(s,start);}
function replace(s,g,r){return s.slice(0,g.start)+r+s.slice(g.end);}
const line=(a,c)=>`<polyline points="${coords(a)}" fill="none" stroke="${c}" stroke-width="1" stroke-linejoin="round"/>`;
function panelStar(side,x,y){const shape=[[0,-2.4],[.8,-.7],[2.3,0],[.7,.7],[0,2.7],[-.6,.7],[-2.1,0],[-.6,-.7]];return`<g data-component="gemini-r27-${side}-wide-panel-star" transform="translate(${x} ${y})">`+line([[0,-4],[0,-2]],'#c7af83')+poly(shape,'#d2b58b')+poly([[0,-1.8],[.4,-.3],[1.7,0],[0,.6],[-1.5,0]],'#a6c6e9')+poly([[0,.3],[1.6,0],[.5,.5],[0,2],[-.5,.5]],'#9b82c7')+'</g>';}
function panels(s){for(const side of ['left','right']){const name=side==='left'?'gemini-remake-left-hanging-tailored-panel':'gemini-remake-right-hanging-lined-panel',g=comp(s,name),opening=g.svg.slice(0,g.svg.indexOf('>')+1),drop=comp(g.svg,'gemini-remake-'+side+'-panel-drop').svg;let paint;
 if(side==='left')paint=
  poly([[55.5,104],[49,115],[39,132],[28,151],[22,165],[19.4,172.4],[19.6,162],[25,142],[37,122],[50,108]],'#343956')+
  poly([[51,109],[42,127],[31,147],[23,163],[20,169],[23,155],[32,134],[44,117]],'#50577e')+
  line([[51,108],[38,130],[26,153],[19.6,171]],'#c4ad84')+
  poly([[55.4,103.5],[52.5,115],[47,130],[40.5,144.5],[31,152],[25.5,147],[29,135],[40,117]],'#353454')+
  poly([[52,109],[48,125],[40,142],[31,149],[28,146],[33,131],[43,116]],'#6866a1')+
  poly([[48,116],[45,130],[39,143],[31,149],[33,136],[42,120]],'#9180be')+
  poly([[51,108],[45,126],[40,141],[42,136],[49,120]],'#464471')+
  line([[53.8,106],[49.6,120],[43.4,136],[39.4,144.5],[31,151],[26.5,147]],'#c6ad87')+
  poly([[36,139],[32,145],[30,147],[32,142]],'#b19acb')+panelStar('left',31,155.5);
 else paint=
  poly([[83,104],[91,117],[102,136],[113,157],[119.9,175.6],[113,166],[103,151],[93,135],[86,118]],'#303653')+
  poly([[86,111],[95,130],[106,148],[116,169],[114,158],[105,139],[95,122]],'#505579')+
  line([[85,108],[95,128],[107,150],[119,174]],'#c1a782')+
  poly([[82.5,104],[89,113],[95,128],[101.5,145],[104,153],[95.4,161],[86,154],[82,135],[80.8,116]],'#39395c')+
  poly([[84,111],[87,126],[91,141],[96,155],[103,152],[99,140],[93,124]],'#7566a7')+
  poly([[85,118],[86,136],[90,150],[95,158],[98,155],[94,139],[90,127]],'#9c83c6')+
  poly([[87,114],[92,129],[99,145],[101,152],[98,148],[91,135]],'#52507f')+
  line([[83.5,108],[83.6,127],[87.5,148],[95.4,160],[103,153]],'#cbb08a')+
  poly([[88,140],[90,148],[93,152],[91,143]],'#bba0d5')+panelStar('right',95.4,164.5);
 s=replace(s,g,opening+`<g data-component="gemini-r27-${side}-wide-and-narrow-cloth">`+paint+'</g>'+drop+'</g>');}return s;}
const frontPlans={
 'gemini-r15-crown-left':[[[64.8,22,1],[61.2,26,3],[57.1,32,3.6],[54.6,39,2],[54.8,47.7,0]],[[65.4,23.4,.5],[64,29,1.6],[61,35,2],[59.1,41.9,0]],[[61.5,24.4,.4],[57.2,28.5,1.2],[54.2,35.4,1.3],[55.4,42.6,0]]],
 'gemini-r15-crown-right':[[[70.2,21.9,1],[74.3,27,2.8],[78,33.5,3.1],[82.3,40,2],[86,48.2,0]],[[75,22.9,.5],[80.2,27,2],[84.1,33,2.4],[86.5,40.1,0]],[[72.5,24,.3],[75.3,29.4,1.3],[78.5,35,1.5],[80,41.3,0]]],
 'gemini-r15-central-forelock':[[[66.5,23,.6],[65.2,27,1.6],[66,32,2],[68.4,39,0]],[[69,24,.4],[71,28.3,1.2],[71,33,1.2],[70,37.6,0]]],
 'gemini-r13-chest-return':[[[90.5,53.5,.3],[91.8,61.5,1.7],[89,70,1.8],[86.5,79,1.3],[84,91.6,0]]]
};
function front(s){for(const [name,plans]of Object.entries(frontPlans)){const g=comp(s,name),opening=g.svg.slice(0,g.svg.indexOf('>')+1),d=g.svg.match(/<path\b[^>]*\bd="([^"]+)"/)[1],id='gemini-r27-'+name+'-clip';const paint=`<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="#465789"/><g clip-path="url(#${id})">`+plans.map((k,i)=>lock(name+'-broad-'+i,k,i,true)).join('')+'</g>';s=replace(s,g,opening+paint+'</g>');}
 for(const name of ['gemini-r15-front-hair-lock-planes','hair-refit-gemini-finish-front'])if(s.includes(`data-component="${name}"`)){const g=comp(s,name);s=replace(s,g,'');}return s;}
function fullLayer(s,key,layer){const start=s.indexOf(`<g id="layer-${key}">`);if(start<0)throw Error('Missing layer '+key);return replace(s,groupAt(s,start),`<g id="layer-${key}">`+namespace(strip(layer),'gemini-r27-standard-'+key)+'</g>');}
function valid(s,f){assertSvgPathCommands(s,f);const ids=[...s.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]),set=new Set(ids);if(set.size!==ids.length)throw Error('Duplicate ids '+f);for(const x of s.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!set.has(x[1]))throw Error('Unresolved '+x[1]+' '+f);}
async function save(f,s,png=true){valid(s,f);await fs.mkdir(path.dirname(f),{recursive:true});await fs.writeFile(f,s);if(png)await sharp(Buffer.from(s)).png().toFile(f.replace('.svg','.png'));await sharp(Buffer.from(s),{density:216}).png().toFile(f.replace('.svg','-3x.png'));return{svgSha256:hash(s),bytes:Buffer.byteLength(s)};}
const baselineFile=path.join(out,'baseline.json');let baseline;
try{baseline=JSON.parse(await read(baselineFile));}catch(e){if(e.code!=='ENOENT')throw e;const character=await fs.readFile(path.join(work,'character.svg')),frozenCharacter=await fs.readFile(path.join(frozen,'character.svg'));if(!character.equals(frozenCharacter))throw Error('Working character not frozen R26');baseline={frozen:path.relative(root,frozen).replaceAll('\\','/'),characterSha256:hash(character),files:{}};async function record(dir){for(const f of await fs.readdir(dir,{withFileTypes:true})){const abs=path.join(dir,f.name);if(f.isDirectory())await record(abs);else if(f.name.endsWith('.svg'))baseline.files[path.relative(work,abs).replaceAll('\\','/')]=hash(await fs.readFile(abs));}}await record(path.join(work,'parts'));await record(path.join(work,'anatomy-parts'));await record(path.join(work,'compatibility'));for(const name of ['character.svg','02-hair.svg','03-costume.svg','body-under-costume.svg']){await fs.copyFile(path.join(work,name),path.join(out,'before-'+name));}await fs.mkdir(path.join(out,'before'),{recursive:true});for(const name of ['parts/back-hair.svg','parts/front-hair.svg','compatibility/manifest.json']){let dst=path.join(out,'before',name);await fs.mkdir(path.dirname(dst),{recursive:true});await fs.copyFile(path.join(work,name),dst);}await fs.writeFile(baselineFile,JSON.stringify(baseline,null,2)+'\n');}
const manifest=JSON.parse(await read(path.join(out,'before/compatibility/manifest.json'))),frontSource=await read(path.join(out,'before/parts/front-hair.svg')),frontAfter=front(frontSource);
const bottomBefore=await read(path.join(frozen,'parts/bottom.svg'));await fs.writeFile(path.join(out,'before/parts/bottom.svg'),bottomBefore);
await save(path.join(work,'parts/back-hair.svg'),rear);await save(path.join(work,'parts/front-hair.svg'),frontAfter);
await save(path.join(work,'parts/bottom.svg'),panels(bottomBefore));
for(const name of ['character.svg','02-hair.svg','03-costume.svg','body-under-costume.svg']){const source=await read(path.join(out,'before-'+name));let changed=fullLayer(fullLayer(source,'back-hair',rear),'front-hair',frontAfter);if(changed.includes('data-component="gemini-remake-left-hanging-tailored-panel"'))changed=panels(changed);await save(path.join(work,name),changed);}
const report={round:87,displayRound:'R27',sourceRound:86,sourceCharacterSha256:baseline.characterSha256,kind:'Unscored author art and evidence only',changedLayers:['back-hair','front-hair','bottom.long-panels'],poses:[],protected:[]};
for(const [id,p]of Object.entries(manifest.poses)){
 for(const key of ['back-hair','front-hair']){const source=await read(path.join(frozen,'compatibility',p.layers[key]));p.hashes[key]=await save(path.join(work,'compatibility',p.layers[key]),key==='back-hair'?rear:front(source));}
 p.hashes.bottom=await save(path.join(work,'compatibility',p.layers.bottom),panels(await read(path.join(frozen,'compatibility',p.layers.bottom))));
 let full='';for(const key of order)full+=namespace(strip(await read(path.join(work,'compatibility',p.layers[key]))),'gmc-r27-full-'+key);await save(path.join(work,'compatibility',id,'full-compatible.svg'),wrap(full),false);
 p.provenance=p.provenance.filter(v=>v.iteration!=='R27');p.provenance.push({part:'back-hair/front-hair',iteration:'R27',construction:'Original unequal open hook groups; overlapping short coiled locks; retained front envelopes with broad convex face/concave return and local short highlights. Original pose and attachment transforms retained.'});report.poses.push({id,targetGeometryHash:p.targetGeometryHash,hashes:Object.fromEntries(['back-hair','front-hair'].map(k=>[k,p.hashes[k]]))});
}
for(const [f,h]of Object.entries(baseline.files)){if(/\/(?:front-hair|back-hair|bottom)\.svg$/.test(f)||f.endsWith('/full-compatible.svg'))continue;let actual=hash(await fs.readFile(path.join(work,f)));if(actual!==h)throw Error('Protected file changed '+f);report.protected.push({file:f,sha256:h});}
manifest.sourceRound=87;manifest.standardLayerHashes['back-hair']=hash(rear);manifest.standardLayerHashes['front-hair']=hash(frontAfter);manifest.standardLayerHashes.bottom=hash(await fs.readFile(path.join(work,'parts/bottom.svg')));manifest.iteration='R27 Gemini asymmetric hook/coil volumes, unified front/rear material faces, and wide lined hip panels separated from narrow tails. Bodies, bindings, ears, eyes, hands, upper garment, white short skirt, waist chains and tail retained from R26.';
manifest.authorScriptHashes={...(manifest.authorScriptHashes||{}),'results/R27/gemini/author-edit.mjs':hash(await fs.readFile(fileURLToPath(import.meta.url)))};manifest.validation={...validateCompatibilityManifest(manifest,JSON.parse(await read(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json')))),artReview:'Author 1x/4x and 12 existing target visual review; independent scores pending.'};if(!manifest.validation.valid)throw Error(JSON.stringify(manifest.validation));await fs.writeFile(path.join(work,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');report.validation=manifest.validation;
const before=await read(path.join(out,'before-character.svg')),after=await read(path.join(work,'character.svg'));report.characterSha256=hash(after);report.artifacts={};
for(const [label,a,b]of [['full',before,after],['hair',wrap(strip(await read(path.join(out,'before/parts/back-hair.svg')))+strip(frontSource)),wrap(strip(rear)+strip(frontAfter))]])for(const scale of [1,4]){const f=label+'-before-after-'+scale+'x.png';await sharp({create:{width:280*scale,height:226*scale,channels:4,background:'#f0edf5'}}).composite(await Promise.all([a,b].map(async(s,i)=>({input:await sharp(Buffer.from(s),{density:72*scale}).png().toBuffer(),left:i*140*scale,top:0})))).png().toFile(path.join(out,f));report.artifacts[f]=hash(await fs.readFile(path.join(out,f)));}
const tiles=[];for(const [i,id]of Object.keys(manifest.poses).entries()){const svg=await read(path.join(work,'compatibility',id,'full-compatible.svg'));tiles.push({input:await sharp(Buffer.from(svg)).png().toBuffer(),left:i%6*140,top:Math.floor(i/6)*226});}await sharp({create:{width:840,height:452,channels:4,background:'#f0edf5'}}).composite(tiles).png().toFile(path.join(out,'twelve-compatible-1x.png'));
for(let page=0;page<4;page++){const tiles=[];for(let j=0;j<3;j++){const id=Object.keys(manifest.poses)[page*3+j],svg=await read(path.join(work,'compatibility',id,'full-compatible.svg'));tiles.push({input:await sharp(Buffer.from(svg),{density:288}).png().toBuffer(),left:j*560,top:0});}await sharp({create:{width:1680,height:904,channels:4,background:'#f0edf5'}}).composite(tiles).png().toFile(path.join(out,'twelve-compatible-page'+(page+1)+'-4x.png'));}
for(const scale of [1,4]){const tiles=await Promise.all([bottomBefore,await read(path.join(work,'parts/bottom.svg'))].map(async(s,i)=>({input:await sharp(Buffer.from(s),{density:72*scale}).png().toBuffer(),left:i*140*scale,top:0})));await sharp({create:{width:280*scale,height:226*scale,channels:4,background:'#f0edf5'}}).composite(tiles).png().toFile(path.join(out,'bottom-before-after-'+scale+'x.png'));}
await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({round:87,source:report.sourceCharacterSha256,after:report.characterSha256,poses:report.poses.length,protected:report.protected.length,valid:manifest.validation.valid}));

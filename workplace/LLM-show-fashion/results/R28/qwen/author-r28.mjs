// Qwen R28 only: separately rooted waist flower/ribbon, badge and cloak knot.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {wrap,strip,namespace,order} from '../../../tools/fashion-character.mjs';
import {assertSvgPathCommands} from '../../../tools/remake/svg-path-commands.mjs';
import {validateCompatibilityManifest} from '../../../tools/remake/pose-contracts.mjs';
const out=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(out,'../../..'),role=path.join(root,'ai-workspace/workspace/qwen'),compat=path.join(role,'compatibility');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const read=f=>fs.readFile(f,'utf8'),sha=b=>crypto.createHash('sha256').update(b).digest('hex'),png=(s,n=1)=>sharp(Buffer.from(s),{density:72*n}).png().toBuffer();
const p=(d,c,extra='')=>`<path d="${d}" fill="${c}" ${extra}/>`;
const l=(d,c)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>`;
function group(s,value,attr='data-component'){const m=new RegExp(`<g\\b[^>]*\\b${attr}="${value}"[^>]*>`).exec(s);if(!m)throw Error('Missing '+value);let d=0;for(const t of s.slice(m.index).matchAll(/<\/?g\b[^>]*>/g)){d+=t[0].startsWith('</')?-1:1;if(!d)return{start:m.index,end:m.index+t.index+t[0].length,text:s.slice(m.index,m.index+t.index+t[0].length)};}throw Error('Unclosed '+value);}
function valid(s,label){assertSvgPathCommands(s,label);const ids=[...s.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);if(new Set(ids).size!==ids.length)throw Error('Duplicate IDs '+label);for(const m of s.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!ids.includes(m[1]))throw Error('Unresolved '+m[1]);if(/<image\b|<script\b|<foreignObject\b|\son\w+\s*=|data:image\//i.test(s))throw Error('Unexpected payload');}
async function files(d){const a=[];for(const e of await fs.readdir(d,{withFileTypes:true})){const f=path.join(d,e.name);if(e.isDirectory())a.push(...await files(f));else a.push(f);}return a;}
async function protectedAssets(){const a={};for(const d of ['parts','anatomy-parts','compatibility'])for(const f of await files(path.join(role,d))){const rel=path.relative(role,f).replaceAll('\\','/');if(!rel.endsWith('.svg')||rel==='parts/top.svg'||/^compatibility\/[^/]+\/(?:parts\/top|full-compatible|top-interface)\.svg$/.test(rel))continue;a[rel]=sha(await fs.readFile(f));}return a;}
async function save(f,s,scales=[1,3]){valid(s,f);await fs.writeFile(f,s);for(const n of scales)await fs.writeFile(f.replace('.svg',n===1?'.png':`-${n}x.png`),await png(s,n));}
function ornaments(){
 let a='<g data-component="qwen-r28-independent-waist-ornaments" data-pen-width="1">';
 // Left ribbon starts at the flower. Its own diamond/tassel cannot share the central chain.
 a+='<g data-component="qwen-r28-left-waist-flower-and-slant-ribbon" data-root="58.8,91.1">';
 a+=p('M58.3 91.5L60.1 92.8L57.5 100.4L54.7 106.2L51.7 111.8L49.8 110.4L52.7 104.9L55.7 98.5Z','#b49d82');
 a+=p('M58.6 92.9L59.2 93.4L56.7 100.4L53.8 106.3L51.1 110.8L50.7 110.3L53.6 104.9L56.6 98.4Z','#748fbf');
 a+=p('M57.7 95.6L58.6 94.4L56.7 100.4L53.8 106.3L52.4 108.2L55.1 102.4Z','#9fb3d4');
 a+=l('M51 111.2L51 112.4','#bda587');
 a+=p('M51 112.2L53.1 115.1L51 118.3L48.9 115.1Z','#b8a084');
 a+=p('M51 113.3L52.1 115.1L51 117.3L49.8 115.1Z','#668ac0');
 a+=p('M51 113.3L50.8 115.2L49.8 115.1Z','#c0d0e8');
 a+=p('M50.5 118.1L51.5 118.1L51.5 119.5L50.4 119.5Z','#c5ac89');
 a+=p('M50.3 119.3L51.8 119.3L51.9 124.4L52.8 129.8L49.1 129.6L49.8 124.2Z','#6885b6');
 a+=p('M50.5 120L51.1 120L51.1 124.5L50.6 129.2L49.9 129.3L50.3 124.2Z','#a7badb');
 a+=p('M51.3 120L51.7 120L51.9 124.4L52.6 129.5L51.7 129.4L51.3 125Z','#415b91');
 // Four independently folded petals, not a second metal shield.
 a+=p('M58.7 90.8L56 89.7L55.1 87.8L57.1 87.1L59.1 89.1L60.1 87L62.2 87.2L62.1 89.2L60 91.2L62.3 92L62.8 94L60.8 94.8L58.8 92.9L57.2 94.7L55.2 94.1L55.5 92.2Z','#b8a083');
 a+=p('M58.4 90.4L56.6 89.2L56.3 88.2L57.1 88.1L58.7 89.8Z','#7f9ac5');
 a+=p('M59.6 90.2L60.6 88L61.3 88.1L61.1 89.1Z','#657fac');
 a+=p('M59.8 91.8L61.4 92.8L61.7 93.5L60.9 93.7Z','#8da5cb');
 a+=p('M58.2 92L56.9 93.7L56.2 93.4L56.4 92.8Z','#5e7baa');
 a+=p('M58.8 90L59.7 91L58.8 92L57.9 91Z','#d7c09b');
 a+='</g>';
 // A separate fabric ribbon from the existing right bow to the cloak's own knot.
 a+='<g data-component="qwen-r28-right-cloak-ribbon-knot-and-tassel" data-root="85.6,96.4" data-knot="94,160.5">';
 a+=p('M84.8 95.3L87.3 95.8L89.5 116.2L91.9 137L95.4 157.4L93.5 158.4L90 137.3L87.7 116.5Z','#a68e7b');
 a+=p('M85.5 96.2L86.6 96.4L88.8 116.3L91.2 137.1L94.5 157.4L94 157.7L90.7 137.2L88.3 116.5Z','#647fab');
 a+=p('M86 100L86.4 100.1L88.5 119.5L87.9 118.4Z','#98acd0');
 a+=l('M94.3 157.8L94 158.8','#bea17e');
 const ring='M94 159L92.4 157.2L91 157L90.1 158.1L90.7 159.5L92 160.5L90.6 161.8L90.2 163L91.4 164L93 163.1L94 161.9L95.2 163.2L96.6 163.9L97.7 162.8L97.3 161.5L96 160.5L97.3 159.4L97.8 158.2L96.6 157.1L95.2 157.9Z '+
 'M91 158L92.5 158L92.5 159.5L91 159.5Z '+
 'M95.5 158L97 158L97 159.5L95.5 159.5Z '+
 'M91 161.8L92.4 161.8L92.4 163.2L91 163.2Z '+
 'M95.5 161.8L96.9 161.8L96.9 163.2L95.5 163.2Z';
 a+=p(ring,'#bca382','fill-rule="evenodd"');
 a+=l('M90.8 158L91.2 157.7M95.7 163.2L96.3 163.5','#e0c69d');
 a+=p('M93.5 163.8L94.5 163.8L94.5 165.2L93.5 165.2Z','#b89d7b');
 a+=p('M93.3 165.1L94.7 165.1L94.8 166.9L93.1 166.9Z','#cfb48d');
 a+=p('M93 166.7L95 166.7L95.1 171.2L95.9 176.5L92.1 176.4L92.8 171Z','#7894c3');
 a+=p('M93.4 167.5L94 167.5L93.9 171.2L93.5 176L92.8 176L93.2 171Z','#b0c3df');
 a+=p('M94.5 167.5L94.8 167.5L94.9 171.2L95.6 176.2L94.7 176.2L94.3 171.6Z','#4d679f');
 a+='</g>';
 // Shield is under the unchanged bow, with the original three white shapes instead of a star.
 a+='<g data-component="qwen-r28-independent-blue-white-waist-badge" data-root="79.9,94.6">';
 a+=p('M80 90.3L81.5 91.3L83 91.6L83.5 93.1L84.5 94.6L83.3 96L83 97.6L81.4 97.9L80 99L78.7 97.7L77 97.5L76.5 95.9L75.6 94.6L76.7 93.3L77 91.7L78.5 91.2Z','#baa17e');
 a+=p('M80 91.7L81.3 92.2L82.4 93.2L83 94.6L82.4 96L81.4 97L80 97.6L78.6 97L77.5 96L77 94.6L77.6 93.2L78.7 92.2Z','#526ba8');
 a+=p('M80 92.4L81.2 92.8L81.8 93.7L80.6 94.4L79.7 93.5Z','#f6f1e8');
 a+=p('M78.3 93.8L79.6 94.4L79.7 95.6L78.5 96L77.9 95Z','#f6f1e8');
 a+=p('M80.5 94.9L81.6 94.2L82.1 95.3L81.3 96.6L80.1 96.7Z','#f6f1e8');
 a+=l('M77.4 96.6L78.3 97.2','#e1c79e');
 a+='</g>';
 return a+'</g>';
}
function updateTop(s){if(s.includes('qwen-r28-independent-waist-ornaments'))throw Error('Already R28');const bow=group(s,'qwen-remake-side-sash-bow'),newArt=ornaments(),result=s.slice(0,bow.start)+newArt+s.slice(bow.start);if(result.replace(newArt,'')!==s)throw Error('Changed original top');valid(result,'R28 top');return result;}
function withTop(s,top){const g=group(s,'layer-top','id');return s.slice(0,g.start)+`<g id="layer-top">${namespace(strip(top),'qwen-r28-top')}</g>`+s.slice(g.end);}
async function assemble(p){return wrap((await Promise.all(order.map(async k=>namespace(strip(await read(path.join(compat,p.layers[k]))),'qw-r28-'+k)))).join(''));}
async function comparison(name,a,b,roi=null,n=1){let one=await png(a),two=await png(b);if(roi){const[x,y,w,h]=roi;one=await sharp(one).extract({left:x,top:y,width:w,height:h}).resize(w*n,h*n,{kernel:'nearest'}).png().toBuffer();two=await sharp(two).extract({left:x,top:y,width:w,height:h}).resize(w*n,h*n,{kernel:'nearest'}).png().toBuffer();}const m=await sharp(one).metadata();await sharp({create:{width:m.width*2,height:m.height,channels:4,background:'#eeeaf2'}}).composite([{input:one,left:0,top:0},{input:two,left:m.width,top:0}]).png().toFile(path.join(out,name));}
if(process.argv.includes('--prepare')){
 try{await fs.access(path.join(out,'baseline.json'));throw Error('Baseline already exists');}catch(e){if(e.code!=='ENOENT')throw e;}
 const runtime=path.join(root,'ai-workspace/runtime'),frozen=JSON.parse(await read(path.join(runtime,'review-rounds/round-87/catalog.json'))).characters.find(c=>c.id==='qwen'),before=await read(path.join(role,'character.svg')),m=JSON.parse(await read(path.join(compat,'manifest.json')));
 if(sha(before)!==sha(await fs.readFile(path.join(runtime,frozen.full.slice(1)))))throw Error('R27 full mismatch');for(const k of order)if(sha(await fs.readFile(path.join(role,'parts',k+'.svg')))!==sha(await fs.readFile(path.join(runtime,frozen.layers[k].slice(1)))))throw Error('R27 layer mismatch '+k);
 const backup=['character.svg','parts/top.svg','compatibility/manifest.json',...Object.entries(m.poses).flatMap(([id,p])=>['compatibility/'+p.layers.top,'compatibility/'+id+'/full-compatible.svg','compatibility/'+id+'/top-interface.svg'])];for(const rel of backup){const dest=path.join(out,'baseline',rel);await fs.mkdir(path.dirname(dest),{recursive:true});await fs.copyFile(path.join(role,rel),dest);}
 await fs.writeFile(path.join(out,'baseline.json'),JSON.stringify({round:88,priorInputHash:frozen.inputHash,previousCompositeSha256:sha(before),topSha256:sha(await fs.readFile(path.join(role,'parts/top.svg'))),protected:await protectedAssets(),targetGeometryHashes:Object.fromEntries(Object.entries(m.poses).map(([id,p])=>[id,p.targetGeometryHash]))},null,2)+'\n');await save(path.join(out,'before.svg'),before,[1]);console.log(JSON.stringify({prepared:true,out}));
}else if(process.argv.includes('--preview')||process.argv.includes('--apply')){
 const b=JSON.parse(await read(path.join(out,'baseline.json'))),before=await read(path.join(out,'baseline/character.svg')),old=await read(path.join(out,'baseline/parts/top.svg')),updated=updateTop(old),after=withTop(before,updated);await save(path.join(out,'after.svg'),after,[1]);await save(path.join(out,'before-top.svg'),old,[1]);await save(path.join(out,'after-top.svg'),updated,[1]);
 await comparison('before-after-1x.png',before,after);await comparison('top-before-after-1x.png',old,updated);await comparison('waist-before-after-4x.png',before,after,[46,85,56,96],4);await comparison('top-before-after-4x.png',old,updated,[46,85,56,96],4);await comparison('badge-before-after-4x.png',before,after,[73,86,21,23],4);
 if(process.argv.includes('--apply')){
  if(sha(await fs.readFile(path.join(role,'character.svg')))!==b.previousCompositeSha256||sha(await fs.readFile(path.join(role,'parts/top.svg')))!==b.topSha256)throw Error('Workspace changed');await save(path.join(role,'parts/top.svg'),updated);await save(path.join(role,'character.svg'),after);
  const m=JSON.parse(await read(path.join(compat,'manifest.json'))),contracts=JSON.parse(await read(path.join(role,'../pose-contracts/contracts.json'))),targets=[],fulls=[],tops=[];
  for(const[id,p]of Object.entries(m.poses)){
   if(p.targetGeometryHash!==b.targetGeometryHashes[id]||p.targetGeometryHash!==contracts.poses[id].targetGeometryHash)throw Error('Geometry changed '+id);
   const f=path.join(compat,p.layers.top),current=updateTop(await read(f));await save(f,current,[3]);p.hashes.top={svgSha256:sha(current),bytes:Buffer.byteLength(current)};
   p.provenance.push({kind:'R28 independent waist ornament group',part:'top',source:'standard.jpg; drawing-study/04-accessories.png; fashion-design/04-accessories.md 5.9,5.11,5.12,5.14',method:'Add left soft flower with independently connected slant ribbon/diamond/tassel, right hard blue/three-white shield under existing bow, and separately rooted cloak ribbon/four-hole knot/tassel. All original top art remains byte-for-byte after removing the new component, including central pendant, cuffs, sash and bow. Original body/hand/prop and target bindings retained.'});
   const full=await assemble(p);await save(path.join(compat,id,'full-compatible.svg'),full,[3]);await save(path.join(compat,id,'top-interface.svg'),updateTop(await read(path.join(compat,id,'top-interface.svg'))),[3]);const im=await png(full),tm=await png(current);fulls.push(im);tops.push(tm);await fs.writeFile(path.join(out,id+'-full.png'),im);await fs.writeFile(path.join(out,id+'-top.png'),tm);targets.push({id,targetGeometryHash:p.targetGeometryHash,topSha256:sha(current),fullSha256:sha(full),rendered:true});
  }
  m.previousSourceRound=m.sourceRound;m.sourceRound=88;m.iteration='R28: independently rooted left waist flower/slant ribbon, right blue-white waist shield, and cloak four-hole knot/tassel. R27 broad curls/braid, R26 shawl and all body, hand, prop and binding sources retained.';m.codeHashes['results/R28/qwen/author-r28.mjs']=sha(await fs.readFile(fileURLToPath(import.meta.url)));m.standardLayerHashes=Object.fromEntries(await Promise.all(order.map(async k=>[k,sha(await fs.readFile(path.join(role,'parts',k+'.svg')))])));
  const validation=validateCompatibilityManifest(m,contracts);if(!validation.valid)throw Error(validation.errors.join('; '));m.validation={...validation,artReview:'R28 author proof only; pending independent review.'};await fs.writeFile(path.join(compat,'manifest.json'),JSON.stringify(m,null,2)+'\n');const now=await protectedAssets();for(const[f,h]of Object.entries(b.protected))if(now[f]!==h)throw Error('Protected SVG changed '+f);
  for(const[name,panels]of [['twelve-full-1x.png',fulls],['twelve-top-1x.png',tops]])await sharp({create:{width:560,height:678,channels:4,background:'#eeeaf2'}}).composite(panels.map((input,i)=>({input,left:i%4*140,top:Math.floor(i/4)*226}))).png().toFile(path.join(out,name));
  await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify({round:'R28',internalRound:88,role:'qwen',priorInputHash:b.priorInputHash,beforeSha256:sha(before),afterSha256:sha(after),changedStandardLayers:['top'],protectedSvgCount:Object.keys(now).length,protectedSvgUnchanged:true,originalTopRetainedByteForByte:true,sourceFindings:['qw27-waist-ornaments'],newComponents:['qwen-r28-left-waist-flower-and-slant-ribbon','qwen-r28-right-cloak-ribbon-knot-and-tassel','qwen-r28-independent-blue-white-waist-badge'],newCommands:['M','L','Z'],newStrokeWidths:[1],newGradientCount:0,compatibility:targets,validation,remaining:['qw27-bangs','qw27-drape','qw27-inner-hem','qw27-shoe-shape','qw27-small-ornaments','qw27-chest-jewel','qw27-int-hair','qw27-style-hair','qw27-style-top','qw27-style-bottom','qw27-style-shoe'],scope:'No shared runtime/catalog, sampling, scoring, or R29.'},null,2)+'\n');console.log(JSON.stringify({applied:true,out,targets:targets.length,protectedSvgCount:Object.keys(now).length,afterSha256:sha(after)}));
 }else console.log(JSON.stringify({preview:true,out}));
}else throw Error('Use --prepare, --preview, --apply');

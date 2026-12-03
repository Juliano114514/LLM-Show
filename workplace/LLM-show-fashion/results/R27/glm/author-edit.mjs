// Role-local R27 revision of the signed R26 SVGs. No shared runtime writes.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {replaceComponent} from '../../../tools/fashion-brushwork.mjs';
import {order,strip,wrap,namespace} from '../../../tools/fashion-character.mjs';
import {validateCompatibilityManifest} from '../../../tools/remake/pose-contracts.mjs';
const root=fileURLToPath(new URL('../../../',import.meta.url)),out=path.dirname(fileURLToPath(import.meta.url));
const work=path.join(root,'ai-workspace/workspace/glm');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');sharp.cache(false);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const p=(d,fill,stroke='none')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>`;
const g=(name,s)=>`<g data-component="${name}">${s}</g>`;
function component(s,name){const at=s.indexOf(`data-component="${name}"`),start=s.lastIndexOf('<g',at);if(at<0)throw Error(name);let depth=0;for(const m of s.slice(start).matchAll(/<\/?g\b[^>]*>/g)){depth+=m[0].startsWith('</')?-1:1;if(!depth)return s.slice(start,start+m.index+m[0].length);}throw Error('Unclosed '+name);}
async function collect(dir=work,rel=''){let rows=[];for(const e of await fs.readdir(dir,{withFileTypes:true})){const r=rel+e.name;if(e.isDirectory()){if(rel||['parts','anatomy-parts','compatibility'].includes(e.name))rows.push(...await collect(path.join(dir,e.name),r+'/'));}else{const b=await fs.readFile(path.join(dir,e.name));rows.push({path:r,sha256:sha(b),bytes:b.length});}}return rows;}
const baselineFile=path.join(out,'baseline.json');let baseline;
try{baseline=JSON.parse(await fs.readFile(baselineFile));}catch{
 const manifest=JSON.parse(await fs.readFile(path.join(work,'compatibility/manifest.json')));
 const review=JSON.parse(await fs.readFile(path.join(root,'results/R26/glm/review.json')));
 const receipts=[];for(const role of ['claude','deepseek','gpt','grok','qwen','gemini','glm','llama','hunyuan','kimi','minimax','mistral','seed']){const r=JSON.parse(await fs.readFile(path.join(root,'results/R26',role,'feedback-received.json')));if(r.round!==86||r.status!=='received')throw Error('Incomplete R26 '+role);receipts.push({role,reportSha256:r.reportSha256});}
 if(sha(await fs.readFile(path.join(work,'character.svg')))!==manifest.standardSha256||review.status!=='signed')throw Error('Baseline not signed current');
 baseline={round:'R27',internalRound:87,previousInputHash:review.inputHash,characterSha256:manifest.standardSha256,files:await collect(),receipts,reviewSha256:sha(await fs.readFile(path.join(root,'results/R26/glm/review.json'))),feedbackSha256:sha(await fs.readFile(path.join(root,'results/R26/glm/feedback.md'))),catalogSha256:sha(await fs.readFile(path.join(root,'ai-workspace/runtime/catalog.json'))),seed:JSON.parse(await fs.readFile(path.join(root,'results/R27/scoring/regional-seed.json')))};
 await fs.writeFile(baselineFile,JSON.stringify(baseline,null,2)+'\n');
 await fs.mkdir(path.join(out,'before','parts'),{recursive:true});
 for(const f of ['character.svg','03-costume.svg','body-under-costume.svg','analysis.json','compatibility/manifest.json','parts/bottom.svg']){await fs.mkdir(path.dirname(path.join(out,'before',f)),{recursive:true});await fs.copyFile(path.join(work,f),path.join(out,'before',f));}
 for(const id of Object.keys(manifest.poses)){await fs.mkdir(path.join(out,'before','compatibility',id,'parts'),{recursive:true});for(const f of ['parts/bottom.svg','full-compatible.svg'])await fs.copyFile(path.join(work,'compatibility',id,f),path.join(out,'before','compatibility',id,f));}
}
// Two weighted cloth panels begin behind the old waist seam. Their reverse
// edges and unequal tips remain separate from the original waist chain above.
const points=g('glm-r27-waist-front-points',
 p('M56 103L68 105L64 115L55 134L47 127L50 114Z','#b7acbf')+
 p('M67 103L79 104L78 115L66.5 128L61.5 122Z','#bcb0c3')+
 p('M57.5 97.8L69.2 101.8L64 113L53.7 131.6L47.4 125.1L51.6 110.5Z','#22242f','#252735')+
 p('M57.5 99.6L60.7 102.8L56.2 114L50.2 125L49 124.1L53.4 110.2Z','#3b3a48')+
 p('M60.7 102.8L63 104.2L57.9 117.4L53.7 131.6L52.9 128.8L56.2 114Z','#171b26')+
 p('M48.9 124.4L53.2 128.9L62.5 112.8','none','#95919e')+
 p('M50 123.9L52.8 126.9L61 112.4','none','#464452')+
 p('M52.1 120.3L53.2 122.2L52.6 123.5L51.5 121.5Z','#aaa5b0')+
 p('M66.1 98.8L78.2 101L76.4 112.8L65.4 125.3L61 118.9Z','#252630','#292936')+
 p('M67.8 101.8L71.2 103L68.5 113.2L63.5 119.4L62.8 118.5L65.5 111Z','#47434f')+
 p('M72 102.5L76.8 102L75.2 112.2L65.5 123.8L65.7 120.2L72.6 111.6Z','#191d28')+
 p('M63.1 118.5L65.4 122.4L74.7 111.7','none','#aaa5af')+
 p('M65.3 117.1L66.6 117.4L66.4 118.8L65.1 118.5Z','#a3a0ab'));
function gem(x,y,rx,ry,name){return g(name,
 p(`M${x} ${y-ry}L${x+rx} ${y}L${x} ${y+ry}L${x-rx} ${y}Z`,'#c5cad5','#777e91')+
 p(`M${x} ${y-ry+.9}L${x+rx-.8} ${y}L${x} ${y+ry-.9}L${x-rx+.8} ${y}Z`,'#376f9d')+
 p(`M${x} ${y-ry+.9}L${x+rx-.8} ${y}L${x} ${y+.4}Z`,'#b0d3e7')+
 p(`M${x} ${y+.4}L${x+rx-.8} ${y}L${x} ${y+ry-.9}Z`,'#204567'));}
const ribbon=g('glm-remake-long-zai-ribbon',
 p('M79 111.8L82.8 112.6L84 128L85 144.7L84.5 151.1L80.7 150.6L80.9 144.4L79.9 128.2Z','#252934','#454653')+
 p('M79.4 115L80.7 116.3L82.2 143.7L81.6 149.2L81 148.9L81.1 143.1Z','#414653')+
 p('M80.9 127.7L83.1 128L81.1 130.1L83.3 130.4M81.6 134.4L81 137.7M81.6 134.4L83.4 137.9M81.3 136.8L82.8 137M81.8 141.9L84 142.1M82.9 142L83 145.1M82 145L84.1 145.3','none','#e3e1e9')+
 p('M81.4 149.1L84.9 149.6L84.7 151.1L81.2 150.8Z','#467ba7','#2d5274')+
 p('M82.5 151.1L83 154.4','none','#9ca5b7')+
 gem(83,156.6,1.8,2.7,'glm-r27-streamer-bottom-blue-diamond')+
 p('M83 159.3L83.2 166.3L84.2 171.6L84 178.5','none','#9da6b8')+
 p('M82.7 160.6L83.6 163.3L82.9 166L83.8 168.5','none','#d8dbe4')+
 gem(84,180.4,1.6,2.3,'glm-r27-streamer-lower-blue-diamond')+
 p('M84 182.7L81.5 185.6L82 187.2M84 182.7L87.6 185L88 188','none','#aab0bd')+
 p('M81.4 186.7L82.4 186.7L83 191L81.1 190.4Z','#e2e1e9','#9b9dac')+
 p('M87.6 187.4L88.7 187.4L89.2 192.6L87.5 192Z','#d5d6df','#8a90a0'));
const bow=g('glm-r27-waist-z-bow-and-jewels',
 // Tail bases behind the two wings; blue trim stops at their exposed edges.
 p('M82.5 109.3L79.1 113L77.9 122.8L83.4 118.9L85.1 121L86 111.4Z','#222632','#62616f')+
 p('M86 109.2L89.5 113L91.8 119L87.6 117.2L86.4 119.8L84.8 111Z','#242735','#535563')+
 p('M79.4 120.7L82.9 118.2M88 116.4L90 117.3','none','#b0a9b8')+
 p('M83.4 107.8L78 104.8L74.5 105.8L76.1 111L80 111.5Z','#252936','#365273')+
 p('M85.2 107.6L89 105.8L93 107.1L91.4 112.4L87.6 111.4Z','#282a36','#365273')+
 p('M76 106.4L79.1 106.7L82.4 108.4L79.4 108Z M87.1 108.4L90.8 107.4L91.5 108L88.4 109.4Z','#4e4c5c')+
 p('M81.4 105.8L86.5 106.6L86.1 111.2L81 110.5Z','#252a35','#b8bdca')+
 p('M82.1 107L85.1 107.4L82 109.5L85 109.9','none','#eeedf4')+
 p('M74.8 103.6L75.2 106.2','none','#969eaf')+
 gem(75.2,109,2.3,2.8,'glm-r27-large-waist-blue-diamond')+
 p('M75.2 111.8L74.8 113.5','none','#aeb7c7')+
 gem(74.7,115.5,1.65,2,'glm-r27-small-waist-blue-diamond')+
 p('M74.7 117.5L74.5 120','none','#aab5c6')+
 p('M73.5 119.4L75.6 119.7L76.2 128.7L72.7 130.4Z','#dfe1e9','#979eae')+
 p('M74 120.1L74.7 120.2L74.9 126.4L73.6 128.5Z','#447aa6')+
 p('M76 112.3L78.4 115.2L78.7 121.4','none','#aeb3c0')+
 p('M78.3 121.2L79.2 121.3L80.2 126.9L78.3 126.1Z','#dbdce4','#9597a6'));
function revise(s){
 if(s.includes('glm-r27-waist-front-points'))return s;
 const oldRibbon=component(s,'glm-remake-long-zai-ribbon');
 s=s.replace(oldRibbon,points+ribbon);
 const oldWaist=component(s,'glm-remake-waist-chain-and-z-bow');
 const chain=[...oldWaist.matchAll(/<ellipse\b[^>]*\/>/g)].map(m=>m[0]).join('');
 if(!chain)throw Error('Original waist chain missing');
 return replaceComponent(s,'glm-remake-waist-chain-and-z-bow',g('glm-remake-waist-chain-and-z-bow',chain+bow));
}
const manifest=JSON.parse(await fs.readFile(path.join(work,'compatibility/manifest.json')));
async function save(file,s){await fs.writeFile(file,s);await sharp(Buffer.from(s)).png().toFile(file.replace('.svg','.png'));await sharp(Buffer.from(s),{density:216}).png().toFile(file.replace('.svg','-3x.png'));}
for(const f of ['parts/bottom.svg','character.svg','03-costume.svg','body-under-costume.svg'])await save(path.join(work,f),revise(await fs.readFile(path.join(work,f),'utf8')));
for(const [id,row] of Object.entries(manifest.poses)){
 const file=path.join(work,'compatibility',row.layers.bottom);await save(file,revise(await fs.readFile(file,'utf8')));const b=await fs.readFile(file);row.hashes.bottom={sha256:sha(b),bytes:b.length};
 const full=path.join(work,'compatibility',id,'full-compatible.svg');await save(full,revise(await fs.readFile(full,'utf8')));
}
manifest.standardSha256=sha(await fs.readFile(path.join(work,'character.svg')));
manifest.iteration='R27 / Visible pointed black waist panels, separately rooted waist bow and unequal blue gems/tassels, black pale-letter streamer and segmented hanging metal group; bottom-local revision of signed R26, with body, top/fingers/prop and all bindings retained.';
manifest.authorRevision={round:87,previousCharacterSha256:baseline.characterSha256,script:'results/R27/glm/author-edit.mjs',sha256:sha(await fs.readFile(fileURLToPath(import.meta.url))),layers:['bottom']};
const contracts=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json')));manifest.validation=validateCompatibilityManifest(manifest,contracts);if(!manifest.validation.valid)throw Error(JSON.stringify(manifest.validation));
await fs.writeFile(path.join(work,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
const analysis=JSON.parse(await fs.readFile(path.join(work,'analysis.json')));analysis.sha256=manifest.standardSha256;await fs.writeFile(path.join(work,'analysis.json'),JSON.stringify(analysis,null,2)+'\n');
// Actual R27 fixed native references and chapter-cited related metal/cloth.
const sources=[['R27-N1-top7-1023351-421',path.join(root,'ai-workspace/runtime/native/top/n7.svg')],['R27-N5-bottom13-1017384-430',path.join(root,'ai-workspace/runtime/native/bottom/n13.svg')],['1006540-bow',path.resolve(root,'../../qq-show-fashion/fashion/thumbnails/1006540.gif')],['1014626-gem',path.resolve(root,'../../qq-show-fashion/fashion/thumbnails/1014626.gif')]];
const ledger=[];for(const [id,file] of sources){const b=await fs.readFile(file),meta=await sharp(b).metadata();ledger.push({id,file:path.relative(path.resolve(root,'../..'),file).replaceAll('\\','/'),sha256:sha(b),width:meta.width,height:meta.height});await sharp(b).flatten({background:'#eeeaf2'}).png().toFile(path.join(out,'native-'+id+'-1x.png'));await sharp(b).flatten({background:'#eeeaf2'}).resize(meta.width*4,meta.height*4,{kernel:'nearest'}).png().toFile(path.join(out,'native-'+id+'-4x.png'));}
await fs.writeFile(path.join(out,'native-sources.json'),JSON.stringify(ledger,null,2)+'\n');
for(const [name,file] of [['before','before/character.svg'],['after',path.join(work,'character.svg')],['bottom-before','before/parts/bottom.svg'],['bottom-after',path.join(work,'parts/bottom.svg')]]){
 const b=await fs.readFile(path.isAbsolute(file)?file:path.join(out,file));await sharp(b).flatten({background:'#eeeaf2'}).png().toFile(path.join(out,name+'-1x.png'));await sharp(b).flatten({background:'#eeeaf2'}).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(out,name+'-4x.png'));await sharp(b,{density:288}).extract({left:43*4,top:90*4,width:54*4,height:104*4}).flatten({background:'#eeeaf2'}).png().toFile(path.join(out,name+'-waist-4x-vector.png'));
}
await fs.copyFile(path.join(work,'character.svg'),path.join(out,'after.svg'));
const panels=[];for(const [i,id] of Object.keys(manifest.poses).entries()){const left=(i%4)*292,top=Math.floor(i/4)*250;for(const [j,dir] of [path.join(out,'before'),work].entries()){const b=await fs.readFile(path.join(dir,'compatibility',id,'full-compatible.svg'));panels.push({input:await sharp(b).flatten({background:'#eeeaf2'}).png().toBuffer(),left:left+j*144,top:top+20});}panels.push({input:Buffer.from(`<svg width="280" height="20"><text x="3" y="15" font-family="Arial" font-size="11" fill="#403748">${id} R26 | R27</text></svg>`),left,top});}
await sharp({create:{width:1168,height:750,channels:4,background:'#eeeaf2'}}).composite(panels).png().toFile(path.join(out,'twelve-poses-before-after-1x.png'));
// Synchronize existing derived displays without replacing their non-art content.
const full3x=await fs.readFile(path.join(work,'character-3x.png')),blank=(w,h,c)=>Buffer.from(`<svg width="${w}" height="${h}"><path d="M0 0H${w}V${h}H0Z" fill="${c}"/></svg>`);
const cmp=await fs.readFile(path.join(work,'comparison.png')),cm=await sharp(cmp).metadata();await sharp(cmp).composite([{input:blank(420,678,'#eeeaf2'),left:cm.width-420,top:42},{input:full3x,left:cm.width-420,top:42}]).png().toFile(path.join(work,'comparison.png'));
const ld=await fs.readFile(path.join(work,'light-dark.png'));await sharp(ld).composite([{input:blank(420,678,'#eeebf2'),left:0,top:30},{input:blank(420,678,'#252334'),left:420,top:30},{input:full3x,left:0,top:30},{input:full3x,left:420,top:30}]).png().toFile(path.join(work,'light-dark.png'));
const rows=await collect(),was=new Map(baseline.files.map(r=>[r.path,r.sha256])),changed=rows.filter(r=>was.get(r.path)!==r.sha256);
await fs.writeFile(path.join(out,'changed-files.json'),JSON.stringify(changed,null,2)+'\n');
console.log(JSON.stringify({round:'R27',before:baseline.characterSha256,after:manifest.standardSha256,changed:changed.length,poses:Object.keys(manifest.poses).length,validation:manifest.validation}));

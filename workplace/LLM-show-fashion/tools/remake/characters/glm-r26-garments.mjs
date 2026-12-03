// R26 role-local edit of adopted R25 SVGs; never invokes the character generator.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {order,strip,wrap,namespace} from '../../fashion-character.mjs';
import {replaceComponent} from '../../fashion-brushwork.mjs';
import {validateCompatibilityManifest} from '../pose-contracts.mjs';
const root=fileURLToPath(new URL('../../..',import.meta.url));
const work=path.join(root,'ai-workspace/workspace/glm'),out=path.join(root,'results/R26/glm');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
sharp.cache(false);
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const p=(d,fill,stroke='none')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/>`;
const g=(name,s,tf='')=>`<g data-component="${name}"${tf?` transform="${tf}"`:''}>${s}</g>`;
function component(s,name){const start=s.lastIndexOf('<g',s.indexOf(`data-component="${name}"`));if(start<0)throw Error(name);let depth=0;for(const m of s.slice(start).matchAll(/<\/?g\b[^>]*>/g)){depth+=m[0].startsWith('</')?-1:1;if(!depth)return s.slice(start,start+m.index+m[0].length);}throw Error(name);}
const bow=g('glm-r26-split-tail-blue-edged-neck-bow',
 // Two separately cut ribbons start behind the knot, rather than a single tie.
 p('M68 63L65 69L62.8 77L67.5 75.5L69 77.8L71 65Z','#222631','#636473')+
 p('M71.3 64L72.5 70L74 78L78 75.7L75.2 68L73 63.7Z','#262a35','#636473')+
 p('M67.7 67L65.3 74.7L66.4 74.4L69.1 66Z','#414656')+
 p('M73 66L74.2 71.6L76.3 75.1L77 74.8L75 69Z','#454957')+
 p('M63.5 75.8L67.3 74.5M74.8 76.4L77 75.2','none','#bab9c7')+
 // Unequal broad wings converge on the fixed collar knot.
 p('M69.5 63L65 60L61.6 60.5L62.1 65.8L66 65.4Z','#252935','#304e72')+
 p('M71.2 62.9L75.2 60.9L79.1 61.8L77.5 67L74 65.9Z','#242834','#304e72')+
 p('M63 61.2L66.1 61.8L68 63.1L65 62.8Z','#55586a')+
 p('M72.5 63L76.8 62.2L77.8 62.9L74.2 63.7Z','#505467')+
 p('M62.6 64.8L65.8 64L68.2 63.5L66 65Z','#141924')+
 p('M73 64L76.8 65L77 66L74.1 65.2Z','#131923')+
 p('M70.2 60.5L73.8 63.2L70.8 66.7L67.5 63.5Z','#252b38','#bfc5d1')+
 p('M69 62.2L72.2 62.8L69.2 64.6L72 65','none','#f2f3f7'));
function frill(name,tf){return g(name,
 p('M-5.4-1.2L-3.9-1.8L-2.4-1L-.9-1.5L.9-1L2.5-1.5L4.6-.6L4.5 1.4L3 1L2.3 2.5L.5 1.7L-.6 2.9L-2.1 1.9L-3.6 2.3L-4.1.9L-5.5.9Z','#252630','#464551')+
 p('M-4.1-.5L-2.9-.1L-2.3 1.7L-3.5 1.1Z M-.8-.7L.3-.3L.6 1.7L-.3 1.1Z M2.6-.6L3.6-.1L3 1.2L2.3 1.7Z','#565260'),tf);}
async function files(dir=work,rel=''){let rows=[];for(const e of await fs.readdir(dir,{withFileTypes:true})){const r=rel+e.name;if(e.isDirectory()){if(rel||['parts','compatibility','anatomy-parts'].includes(e.name))rows.push(...await files(path.join(dir,e.name),r+'/'));}else{const b=await fs.readFile(path.join(dir,e.name));rows.push({path:r,sha256:hash(b),bytes:b.length});}}return rows;}
await fs.mkdir(out,{recursive:true});
const baselinePath=path.join(out,'baseline.json');
let baseline;
try{baseline=JSON.parse(await fs.readFile(baselinePath));}catch{
 const rows=await files();baseline={round:'R26',internalRound:86,files:rows,catalogSha256:hash(await fs.readFile(path.join(root,'ai-workspace/runtime/catalog.json'))),r25FeedbackSha256:hash(await fs.readFile(path.join(root,'results/R25/glm/feedback.md')))};
 await fs.writeFile(baselinePath,JSON.stringify(baseline,null,2));
 await fs.copyFile(path.join(work,'character.svg'),path.join(out,'before.svg'));
 await fs.copyFile(path.join(work,'parts/top.svg'),path.join(out,'top-before.svg'));
 await fs.copyFile(path.join(work,'compatibility/manifest.json'),path.join(out,'manifest-before.json'));
}
const manifest=JSON.parse(await fs.readFile(path.join(work,'compatibility/manifest.json')));
async function edit(file,pose){let s=await fs.readFile(file,'utf8');if(s.includes('glm-r26-split-tail-blue-edged-neck-bow'))return;
 s=replaceComponent(s,'glm-remake-z-neck-bow',g('glm-remake-z-neck-bow',bow));
 const owner=pose?'glm-compatible-black-arm-bow-z-insignia':'glm-remake-right-arm-gothic-insignia';
 let old=component(s,owner);
 // Keep the badge, its arm registration, pendant and surrounding sleeve intact.
 // The ruffle lives below that same arm band and inherits its pose binding.
 const f=frill('glm-r26-black-upper-arm-gather',pose?'translate(0 1.2)':'translate(91.4 85) rotate(-18)');
 const open=old.indexOf('>')+1;old=old.slice(0,open)+f+old.slice(open);s=replaceComponent(s,owner,old);
 await fs.writeFile(file,s);
 await sharp(Buffer.from(s)).png().toFile(file.replace('.svg','.png'));
 await sharp(Buffer.from(s),{density:216}).png().toFile(file.replace('.svg','-3x.png'));
}
await edit(path.join(work,'parts/top.svg'),false);
async function compose(pose=null,keys=order){let s='';for(const key of keys){const f=pose?path.join(work,'compatibility',manifest.poses[pose].layers[key]):path.join(work,'parts',key+'.svg');s+=namespace(strip(await fs.readFile(f,'utf8')),'r26-'+(pose||'standard')+'-'+key);}return wrap(s);}
async function aggregate(file,svg){await fs.writeFile(file,svg);await sharp(Buffer.from(svg)).png().toFile(file.replace('.svg','.png'));await sharp(Buffer.from(svg),{density:216}).png().toFile(file.replace('.svg','-3x.png'));}
for(const id of Object.keys(manifest.poses)){
 const row=manifest.poses[id],base=path.join(work,'compatibility',id);await edit(path.join(work,'compatibility',row.layers.top),true);
 const top=await fs.readFile(path.join(work,'compatibility',row.layers.top));row.hashes.top={sha256:hash(top),bytes:top.length};
 await aggregate(path.join(base,'full-compatible.svg'),await compose(id));
 await edit(path.join(base,'top-book-interface.svg'),true);
}
await aggregate(path.join(work,'character.svg'),await compose());
// Keep the two original auxiliary display recipes (including mannequin alpha).
function unprefix(s,prefix){for(const id of new Set([...s.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]))){if(!id.startsWith(prefix+'-'))continue;const next=id.slice(prefix.length+1);s=s.replaceAll(`id="${id}"`,`id="${next}"`).replaceAll(`url(#${id})`,`url(#${next})`).replaceAll(`href="#${id}"`,`href="#${next}"`);}return s;}
async function displayComposite(exclude=[]){let s='';for(const key of order){const p=exclude.includes(key)?'':unprefix(strip(await fs.readFile(path.join(work,'parts',key+'.svg'),'utf8')),'glm-part-'+key);s+=`<g id="layer-${key}">${namespace(p,'remake-'+key)}</g>`;}return s;}
await aggregate(path.join(work,'03-costume.svg'),wrap(await displayComposite(['prop','fingers','effect'])));
await aggregate(path.join(work,'body-under-costume.svg'),wrap(`<g opacity=".3">${await displayComposite(['body','hands','fingers','features','face'])}</g><g opacity=".78">${namespace(unprefix(strip(await fs.readFile(path.join(work,'mannequin.svg'),'utf8')),'glm-mannequin'),'glm-under-costume')}</g>`));
manifest.standardSha256=hash(await fs.readFile(path.join(work,'character.svg')));
const analysis=JSON.parse(await fs.readFile(path.join(work,'analysis.json')));analysis.sha256=manifest.standardSha256;await fs.writeFile(path.join(work,'analysis.json'),JSON.stringify(analysis,null,2)+'\n');
manifest.iteration='R26 / Split-tail blue-edged neck bow and upper-arm gathered black edge; edit adopted R25 SVG components in place. No pose/body/book/hair/bottom edits.';
manifest.codeHashes['glm-r26-garments.mjs']=hash(await fs.readFile(fileURLToPath(import.meta.url)));
const contracts=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json')));
manifest.validation=validateCompatibilityManifest(manifest,contracts);
await fs.writeFile(path.join(work,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
const now=await files(),was=new Map(baseline.files.map(r=>[r.path,r.sha256]));
const changed=now.filter(r=>was.get(r.path)!==r.sha256);
const protectedChanged=changed.filter(r=>/^anatomy-parts\/|^mannequin|^parts\/(?!top[.\-])/.test(r.path)||(/^compatibility\/native-body/.test(r.path)&&!/\/(?:parts\/top|full-compatible|top-book-interface)(?:\.svg|\.png|-3x\.png)$/.test(r.path)));
const oldManifest=JSON.parse(await fs.readFile(path.join(out,'manifest-before.json')));
const poses=Object.entries(manifest.poses).map(([id,row])=>({id,geometryUnchanged:row.targetGeometryHash===oldManifest.poses[id].targetGeometryHash,bindingUnchanged:JSON.stringify(row.binding)===JSON.stringify(oldManifest.poses[id].binding)}));
const verification={round:'R26',internalRound:86,validation:manifest.validation,characterSha256:manifest.standardSha256,protectedChanged,poses,changed,catalogUnchanged:hash(await fs.readFile(path.join(root,'ai-workspace/runtime/catalog.json')))===baseline.catalogSha256,r25FeedbackUnchanged:hash(await fs.readFile(path.join(root,'results/R25/glm/feedback.md')))===baseline.r25FeedbackSha256};
await fs.writeFile(path.join(out,'verification.json'),JSON.stringify(verification,null,2)+'\n');
if(protectedChanged.length||!manifest.validation.valid||poses.some(p=>!p.geometryUnchanged||!p.bindingUnchanged)||!verification.catalogUnchanged||!verification.r25FeedbackUnchanged)throw Error('R26 integrity failed');
// Native-scale exports and nearest-neighbour 4x proofs, plus true vector 4x crop.
for(const [name,file] of [['after',path.join(work,'character.svg')],['before',path.join(out,'before.svg')],['top-after',path.join(work,'parts/top.svg')],['top-before',path.join(out,'top-before.svg')]]){
 const b=await fs.readFile(file);await sharp(b).flatten({background:'#eeeaf2'}).png().toFile(path.join(out,name+'-1x.png'));
 await sharp(b).flatten({background:'#eeeaf2'}).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(out,name+'-4x.png'));
 await sharp(b,{density:288}).extract({left:45*4,top:53*4,width:55*4,height:57*4}).flatten({background:'#eeeaf2'}).png().toFile(path.join(out,name+'-upper-vector-4x.png'));
}
const montage=[];
for(const [i,id] of Object.keys(manifest.poses).entries()){montage.push({input:await sharp(path.join(work,'compatibility',id,'full-compatible.svg')).flatten({background:'#eeeaf2'}).png().toBuffer(),left:(i%4)*146,top:Math.floor(i/4)*234});}
await sharp({create:{width:584,height:702,channels:4,background:'#eeeaf2'}}).composite(montage).png().toFile(path.join(out,'twelve-poses-1x.png'));
const natives=[['1018297',path.resolve(root,'../../qq-show-fashion/fashion/thumbnails/1018297.gif')],['1043298-421',path.resolve(root,'../../qq-show-fashion/fashion/previews/1043298-421.swf/1.png')]];
const sources=[];for(const [id,file] of natives){const b=await fs.readFile(file),meta=await sharp(b).metadata();sources.push({id,file:path.relative(path.resolve(root,'../..'),file).replaceAll('\\','/'),sha256:hash(b),width:meta.width,height:meta.height,use:'Read actual collar/bow/sleeve layering and broad cloth planes only; no geometry copied.'});await sharp(b).flatten({background:'#eeeaf2'}).png().toFile(path.join(out,'native-'+id+'-1x.png'));await sharp(b).flatten({background:'#eeeaf2'}).resize(meta.width*4,meta.height*4,{kernel:'nearest'}).png().toFile(path.join(out,'native-'+id+'-4x.png'));}
await fs.writeFile(path.join(out,'native-sources.json'),JSON.stringify(sources,null,2)+'\n');
console.log(JSON.stringify({round:'R26',changed:changed.length,poses:poses.length,protectedChanged:protectedChanged.length,validation:manifest.validation,characterSha256:manifest.standardSha256}));

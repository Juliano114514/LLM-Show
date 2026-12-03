// R21 Qwen author pass; retained R20 gallery hair and one standard sleeve repair.
// No catalog, old results, target geometry, or compatibility artwork is written.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {wrap,strip,namespace,order} from '../../fashion-character.mjs';
import {assertSvgPathCommands} from '../svg-path-commands.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const role=path.join(root,'ai-workspace/workspace/qwen');
const out=path.join(root,'results/R21/qwen/author');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const read=p=>fs.readFile(p,'utf8');
const png=(svg,scale=1)=>sharp(Buffer.from(svg),{density:72*scale}).png().toBuffer();
function group(svg,attribute,value){
 const re=new RegExp(`<g\\b[^>]*\\b${attribute}="${value}"[^>]*>`),m=re.exec(svg);
 if(!m)throw Error('Missing group '+value);
 const tags=/<\/?g\b[^>]*>/g;tags.lastIndex=m.index;let depth=0,t;
 while((t=tags.exec(svg))){depth+=t[0].startsWith('</')?-1:1;if(depth===0)return {start:m.index,end:tags.lastIndex,text:svg.slice(m.index,tags.lastIndex)};}
 throw Error('Unclosed group '+value);
}
function replaceGroup(svg,attribute,value,replacement){const found=group(svg,attribute,value);return svg.slice(0,found.start)+replacement+svg.slice(found.end);}
function valid(svg,name){assertSvgPathCommands(svg,name);const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);if(new Set(ids).size!==ids.length)throw Error('Duplicate IDs '+name);for(const ref of svg.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!ids.includes(ref[1]))throw Error('Missing '+ref[1]+' in '+name);}
async function files(dir){const found=[];for(const e of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())found.push(...await files(p));else found.push(p);}return found;}
async function protectedHashes(){const result={};for(const p of [...await files(path.join(role,'compatibility')),...await files(path.join(role,'anatomy-parts'))])result[path.relative(role,p).replaceAll('\\','/')]=sha(await fs.readFile(p));for(const key of order)if(!['back-hair','front-hair','top'].includes(key))result['parts/'+key+'.svg']=sha(await fs.readFile(path.join(role,'parts',key+'.svg')));return result;}
async function crop(svg,roi,scale=6){const[x,y,w,h]=roi;return sharp(Buffer.from(svg),{density:72*scale}).extract({left:x*scale,top:y*scale,width:w*scale,height:h*scale}).png().toBuffer();}
await fs.mkdir(out,{recursive:true});
const baselineFile=path.join(out,'baseline.json');
if(process.argv.includes('--prepare')){
 try{await fs.access(baselineFile);throw Error('R21 baseline already exists');}catch(e){if(e.code!=='ENOENT')throw e;}
 const before=await read(path.join(root,'results/R20/qwen/character.svg'));
 await fs.writeFile(path.join(out,'before.svg'),before);
 await fs.writeFile(path.join(out,'before.png'),await png(before));
 await fs.writeFile(path.join(out,'before-sleeve-6x.png'),await crop(before,[10,95,42,102]));
 const baseline={round:'R21',role:'qwen',r20GallerySha256:sha(before),userBaseline:[95.5,92,97],protected:await protectedHashes(),originalTop:sha(await fs.readFile(path.join(role,'parts/top.svg'))),compatibilityTargets:JSON.parse(await read(path.join(role,'compatibility/manifest.json'))).poses};
 await fs.writeFile(baselineFile,JSON.stringify(baseline,null,2)+'\n');
 console.log(JSON.stringify({prepared:true,out}));
}else if(process.argv.includes('--apply')){
 const baseline=JSON.parse(await read(baselineFile)),before=await read(path.join(out,'before.svg'));
 if(sha(before)!==baseline.r20GallerySha256)throw Error('R20 input changed');
 // Extract exact top-level R20 semantic groups, including their own definitions.
 // Retain the group itself: no namespace rewrite and no duplicated transform.
 for(const key of ['back-hair','front-hair']){
  const markup=wrap(group(before,'id','layer-'+key).text);valid(markup,key);
  const file=path.join(role,'parts',key+'.svg');await fs.writeFile(file,markup);
  for(const scale of [1,3])await fs.writeFile(file.replace('.svg',scale===1?'.png':'-3x.png'),await png(markup,scale));
 }
 let top=await read(path.join(role,'parts/top.svg'));
 if(sha(top)!==baseline.originalTop)throw Error('Top changed after baseline');
 const component='qwen-round2-left-draped-sleeve-complete-returned-lining-face';
 const face=group(top,'data-component',component);
 const originalD=face.text.match(/<path\b[^>]*\bd="([^"]+)"/)[1];
 // Keep the outer return, sleeve point, piping and hem. Move only its inner
 // wall toward the cut edge, so the former broad lavender band becomes a roll.
 const narrow='M41 110C44.8 117.2 44.1 125.1 41.1 135.2C37.5 145.5 35.3 158.3 35 166.8C35 174.7 32.1 184.5 28.5 190.1L29.2 192.1C32.5 187.5 35.5 180.1 36.2 175.3C37 165.6 36.9 157.7 39.3 148.2C41.7 137.8 46.1 126.8 45.7 119.2C45.4 115.4 43.7 111.9 41 110Z';
 const newFace=face.text.replace(`d="${originalD}"`,`d="${narrow}"`);
 top=replaceGroup(top,'data-component',component,newFace);
 const clipPattern=/(<clipPath\b[^>]*id="[^"]*left-draped-sleeve-silk-return"[^>]*>\s*<path\b[^>]*d=")[^"]+("[^>]*\/?>)/;
 if(!clipPattern.test(top))throw Error('Missing lining light clip');
 top=top.replace(clipPattern,`$1${narrow}$2`);
 // Two unequal compressed returns interrupt the broad uninterrupted facing.
 // All new paint is clipped to the *new* lining wall, with a dark cavity and
 // a narrow rolled rim instead of another full-length bright highlight.
 const folds=`<defs><clipPath id="qwen-r21-narrow-lining"><path d="${narrow}"/></clipPath></defs><g data-component="qwen-r21-unequal-lining-compression" clip-path="url(#qwen-r21-narrow-lining)"><path d="M43.1 117.6C44.5 121.2 44.3 125 43 128.3C42.3 130.2 41.8 131.1 40.8 132.7C43.7 130.5 45.3 127.5 45.1 124.1C45.2 121.8 44.4 119.4 43.1 117.6Z" fill="#253451" fill-opacity=".83"/><path d="M42.9 120.3C44.5 122.5 44.5 125.6 42.8 128.5C43.5 125.3 43.5 122.9 42.9 120.3Z" fill="#9ba9ca" fill-opacity=".64"/><path d="M36.8 155.1C36.3 159.9 36.2 163.5 36.2 167.4C35.7 171.3 35 174.4 33.6 177.5C35.6 175.7 36.4 172.4 36.8 168.7C37 163.9 36.4 160.1 36.8 155.1Z" fill="#263551" fill-opacity=".8"/><path d="M35.6 161.6C35.7 166.6 35.1 170.7 33.8 174.7" fill="none" stroke="#9daac8" stroke-width=".22" stroke-linecap="round" stroke-opacity=".65"/></g>`;
 const lining=group(top,'data-component',component);
 top=top.slice(0,lining.end)+folds+top.slice(lining.end);
 valid(top,'top');await fs.writeFile(path.join(role,'parts/top.svg'),top);
 for(const scale of [1,3])await fs.writeFile(path.join(role,'parts',scale===1?'top.png':'top-3x.png'),await png(top,scale));
 // Replace exact top-level layer only; every other R20 group stays byte-exact.
 let after=replaceGroup(before,'id','layer-top',`<g id="layer-top">${namespace(strip(top),'qwen-r21-top')}</g>`);
 valid(after,'character');
 await fs.writeFile(path.join(role,'character.svg'),after);
 for(const scale of [1,3])await fs.writeFile(path.join(role,scale===1?'character.png':'character-3x.png'),await png(after,scale));
 await fs.writeFile(path.join(out,'after.svg'),after);await fs.writeFile(path.join(out,'after.png'),await png(after));
 await fs.writeFile(path.join(out,'after-sleeve-6x.png'),await crop(after,[10,95,42,102]));
 const protectedNow=await protectedHashes();for(const[k,h]of Object.entries(baseline.protected))if(protectedNow[k]!==h)throw Error('Protected asset changed: '+k);
 const changed=[];for(const key of order)if(group(before,'id','layer-'+key).text!==group(after,'id','layer-'+key).text)changed.push(key);
 if(JSON.stringify(changed)!=='["top"]')throw Error('Unexpected composite changes '+changed);
 const evidence={round:'R21',character:'qwen',userBaseline:baseline.userBaseline,priorFeedbackStatus:'R20/feedback.md contains carried R15 text; historical deductions are causes, not current human scores.',retainedGalleryHair:['back-hair','front-hair'].map(key=>({slot:key,sha256:sha(group(before,'id','layer-'+key).text),exactGalleryGroupRetained:true})),originalRepair:{slot:'top',component,region:[28,110,18,83],construction:'Narrowed inner lining wall; two unequal compressed return pockets with local dark cavities and short rims. Outer boundary, hem, gold piping, shoulder opening and arm pose unchanged.'},changedCompositeLayers:changed,protectedAssetCount:Object.keys(protectedNow).length,protectedAssetsUnchanged:true,beforeSha256:sha(before),afterSha256:sha(after),compatibilityTargets:[]};
 const manifests=JSON.parse(await read(path.join(role,'compatibility/manifest.json')));
 const cells=[];
 for(const [id,pose]of Object.entries(manifests.poses)){
  if(pose.targetGeometryHash!==baseline.compatibilityTargets[id].targetGeometryHash)throw Error('Target changed '+id);
  const svg=wrap((await Promise.all(order.map(async k=>namespace(strip(await read(path.join(role,'compatibility',pose.layers[k]))),'qw-r21-'+id+'-'+k)))).join(''));
  valid(svg,id);const im=await png(svg);cells.push(im);
  await fs.writeFile(path.join(out,id+'-replay.png'),im);
  evidence.compatibilityTargets.push({id,targetGeometryHash:pose.targetGeometryHash,allLayerBytesUnchanged:true,replayed:true});
 }
 await sharp({create:{width:560,height:678,channels:4,background:'#eeeaf2'}}).composite(cells.map((input,i)=>({input,left:(i%4)*140,top:Math.floor(i/4)*226}))).png().toFile(path.join(out,'twelve-target-replay-1x.png'));
 await sharp({create:{width:280,height:226,channels:4,background:'#eeeaf2'}}).composite([{input:await png(before),left:0,top:0},{input:await png(after),left:140,top:0}]).png().toFile(path.join(out,'before-after-1x.png'));
 await sharp({create:{width:504,height:612,channels:4,background:'#eeeaf2'}}).composite([{input:await crop(before,[10,95,42,102]),left:0,top:0},{input:await crop(after,[10,95,42,102]),left:252,top:0}]).png().toFile(path.join(out,'before-after-sleeve-6x.png'));
 await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(evidence,null,2)+'\n');console.log(JSON.stringify({out,changed,compatibilityReplays:evidence.compatibilityTargets.length,protectedAssets:Object.keys(protectedNow).length}));
}else if(process.argv.includes('--finalize')){
 const evidence=JSON.parse(await read(path.join(out,'evidence.json'))),baseline=JSON.parse(await read(baselineFile));
 const now=await protectedHashes();for(const[k,h]of Object.entries(baseline.protected))if(now[k]!==h)throw Error('Protected asset changed: '+k);
 const native=path.join(root,'ai-workspace/workspace/research/native-material-units/sources/1017384-448/original-frame.svg');
 const nativeSvg=await read(native);await fs.writeFile(path.join(out,'native-sleeve-reference-6x.png'),await crop(nativeSvg,[80,78,34,57]));
 const referenceRoot=path.resolve(root,'../../ai-reference/qwen');
 evidence.references=await Promise.all(['standard.jpg','drawing-study/01-hair.png','drawing-study/02-garment-parts.png','drawing-study/03-dressing-sequence.png','drawing-study/04-accessories.png'].map(async file=>({source:'ai-reference/qwen/'+file,sha256:sha(await fs.readFile(path.join(referenceRoot,file))),role:'Read-only same-character illustration or construction reference'})));
 await sharp(path.join(referenceRoot,'standard.jpg')).resize({height:850}).png().toFile(path.join(out,'standard-reference-fit.png'));
 evidence.nativeReference={id:'1017384-448',source:path.relative(root,native).replaceAll('\\','/'),sha256:sha(nativeSvg),region:[80,78,34,57],scale:6,role:'Read-only material reference: short elbow compression, curved narrow returning rim and separate darker wall. No native vector copied in R21.'};
 evidence.standardLayerHashes=Object.fromEntries(await Promise.all(order.map(async key=>[key,sha(await fs.readFile(path.join(role,'parts',key+'.svg')))])));
 evidence.compatibilityManifestNote='The exact original compatibility manifest and all 12 target resources remain byte-identical. Its standardLayerHashes describe the historical target-authoring input; current R21 standard layer hashes are recorded separately here.';
 evidence.finalStructuralCheck={svgPathCommands:true,resolvedLocalReferences:true,uniqueIds:true,compositeOnlyTopChangedAgainstR20:true,allProtectedHashesRechecked:true,formalReview:false};
 await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify(evidence,null,2)+'\n');
 const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Qwen R21 作者证据</title><style>body{font:16px/1.6 system-ui;max-width:1060px;margin:32px auto;padding:0 20px;background:#f5f2f7;color:#35334a}img{max-width:100%;background:#eeeaf2}figure{margin:28px 0}figcaption{margin:8px 0}.native{image-rendering:auto}a{color:#475b9a}</style><h1>Qwen R21 作者证据</h1><p>左为 R20 展示稿，右为 R21。用户基线 95.5 / 92 / 97 原样保留；本页没有评分。</p><p><a href="author.md">作者说明</a> · <a href="evidence.json">源文件与保护检查</a> · <a href="after.svg">R21 矢量</a></p><figure><img class="native" width="280" height="226" src="before-after-1x.png"><figcaption>同尺度 1×；原生画布每人 140×226。保留 R20 展示发型；本轮原创修复在持扇侧长袖。</figcaption></figure><figure><img width="504" height="612" src="before-after-sleeve-6x.png"><figcaption>同位 6×，舞台裁区 x10 y95 w42 h102。左 R20，右 R21：已有淡紫内衬回面收窄；短暗返面和局部窄亮边终止整条连续反光。</figcaption></figure><figure><img width="204" height="342" src="native-sleeve-reference-6x.png"><figcaption>只读原生参照 1017384-448：舞台 x80 y78 w34 h57，6×。参照肘下短压褶、窄转边及暗返面；未移植原生矢量。</figcaption></figure><figure><img width="560" height="678" src="twelve-target-replay-1x.png"><figcaption>12 个既有目标姿态完整重放（按 native-body-1 至 12）；每格 140×226。目标几何、兼容衣发、手掌及配件源文件全数保持原字节。本轮标准袖修改未外推至这些不同姿态。</figcaption></figure></html>`;
 await fs.writeFile(path.join(out,'evidence.html'),html);
 console.log(JSON.stringify({finalized:true,out,protectedAssets:Object.keys(now).length,nativeReferenceSha256:sha(nativeSvg)}));
}else throw Error('Use --prepare, --apply, or --finalize');

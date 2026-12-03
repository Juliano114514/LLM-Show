// Qwen author R27 only. No catalog, sample, scoring, or shared runtime writes.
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
const read=f=>fs.readFile(f,'utf8'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const png=(s,n=1)=>sharp(Buffer.from(s),{density:72*n}).png().toBuffer();
const p=(d,c)=>`<path d="${d}" fill="${c}"/>`,l=(d,c)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>`;
function group(s,value,attr='data-component',optional=false){const m=new RegExp(`<g\\b[^>]*\\b${attr}="${value}"[^>]*>`).exec(s);if(!m){if(optional)return null;throw Error('Missing '+value);}let d=0;for(const t of s.slice(m.index).matchAll(/<\/?g\b[^>]*>/g)){d+=t[0].startsWith('</')?-1:1;if(!d)return{start:m.index,end:m.index+t.index+t[0].length,text:s.slice(m.index,m.index+t.index+t[0].length)};}throw Error('Unclosed '+value);}
function replace(s,name,art){const g=group(s,name);return s.slice(0,g.start)+art+s.slice(g.end);}
function valid(s,label){assertSvgPathCommands(s,label);const ids=[...s.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);if(new Set(ids).size!==ids.length)throw Error('Duplicate IDs '+label);for(const m of s.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!ids.includes(m[1]))throw Error('Unresolved '+m[1]);if(/<image\b|<script\b|<foreignObject\b|\son\w+\s*=|data:image\//i.test(s))throw Error('Unexpected payload');}
async function files(d){const a=[];for(const e of await fs.readdir(d,{withFileTypes:true})){const f=path.join(d,e.name);if(e.isDirectory())a.push(...await files(f));else a.push(f);}return a;}
async function protectedAssets(){const map={};for(const d of ['parts','anatomy-parts','compatibility'])for(const f of await files(path.join(role,d))){const rel=path.relative(role,f).replaceAll('\\','/');if(!rel.endsWith('.svg')||/^parts\/(?:front-hair|back-hair)\.svg$/.test(rel)||/^compatibility\/[^/]+\/(?:parts\/(?:front-hair|back-hair)|full-compatible)\.svg$/.test(rel))continue;map[rel]=sha(await fs.readFile(f));}return map;}
async function save(f,s,scales=[1,3]){valid(s,f);await fs.writeFile(f,s);for(const n of scales)await fs.writeFile(f.replace('.svg',n===1?'.png':`-${n}x.png`),await png(s,n));}
function braid(){
 let art='<g data-component="qwen-r27-wide-interlaced-chest-braid" data-pen-width="1">';
 art+=p('M83.2 40.6L86.5 42.6L88.9 46L89.5 49.4L87.8 53.1L84.9 54.3L83.5 51.4L84.8 47.6L84.4 44.5Z','#536b9b');
 art+=p('M84 42.6L86.1 44.1L87.5 47.2L87.7 49.5L85.4 52.4L84.4 50.7L85.7 47.5Z','#8ca7d1');
 art+=p('M86.4 49L89.2 52.4L88.1 58L89.1 65L88.6 72L89.6 79L89.4 86L88.3 93L85.9 93.7L84.9 87L83.9 80L83.7 72L83.1 65L83.2 58L83.3 53Z','#405986');
 for(let i=0;i<8;i++){
  const cx=86.3+i*.09,y=49.7+i*5.15,side=i%2?-1:1,w=1-i*.035;
  const pts=a=>a.map(([x,z])=>[Number((cx+x*side*w).toFixed(3)),Number((y+z).toFixed(3))]);
  const poly=a=>'M'+pts(a).map(q=>q.join(' ')).join('L')+'Z';
  art+=`<g data-component="qwen-r27-braid-crossing-${i}">`;
  art+=p(poly([[1.8,-.6],[-.3,.4],[-2.9,2],[-3.7,3.7],[-3.2,5.4],[-1.5,6.6],[.7,6.7],[2.6,5.3],[3.2,3.6],[2.8,1.5]]),i%2?'#728bc0':'#7f99c9');
  art+=p(poly([[1.8,-.6],[2.8,1.5],[3.2,3.6],[2.6,5.3],[.7,6.7],[-1.5,6.6],[-.2,5.6],[1.2,4.4],[1.9,2.9],[1.7,1]]),'#536da3');
  art+=p(poly([[.4,.9],[-1.7,2],[-2.6,3.5],[-2.5,4.6],[-1.4,5.2],[-.9,3.6],[.6,2.5],[1.3,1.8]]),'#a7bee1');
  art+=p(poly([[-2.5,5.1],[-1.5,6.6],[.7,6.7],[2.6,5.3],[1.9,5.2],[.2,5.8],[-1,5.8]]),'#3e588b');
  art+='</g>';
 }
 // Waist bow remains an independent top parcel; terminate the visible braid above it.
 art+=p('M85.4 91.3L88.6 90.3L88.6 92.5L87.5 94L85.7 93.4Z','#617eb2');
 return art+'</g>';
}
function curls(){
 let a='<g data-component="qwen-r27-broad-asymmetric-curl-groups" data-pen-width="1">';
 // Rear roots are continuous but hidden by body/cap. Visible outer bends are original polygons.
 a+=p('M81 31L86 36L90 44L95 52L103 57L112 62L118 67L120 72L118 77L113 81L110 85L111 88L114 91L111 90L107 87L107 83L111 78L115 74L115 70L111 66L103 62L95 57L89 50L85 41L80 36Z','#5a6d9e');
 a+=p('M88 44L94 52L103 58L112 63L117 68L118 72L116 75L112 78L114 74L114 70L110 66L101 61L94 56Z','#8ea5d1');
 a+=p('M111 79L109 83L110 87L113 90L110 88L108 85L109 82Z','#a4b9de');
 a+=p('M85 41L90 50L95 57L103 61L110 65L114 70L114 75L111 79L105 82L101 86L102 89L107 92L109 96L108 101L104 105L104 109L107 114L104 112L101 108L100 104L102 99L104 96L102 94L97 92L95 88L95 84L98 80L104 77L108 74L109 71L107 68L101 65L93 61L88 55L84 47Z','#6f84b5');
 a+=p('M89 50L94 57L102 62L109 66L112 70L112 74L110 77L105 80L100 84L98 87L99 90L103 92L100 92L97 90L97 86L100 82L106 78L109 75L110 72L108 69L100 65L94 61Z','#9eb3d9');
 a+=p('M104 93L107 96L106 100L103 105L104 110L102 107L102 104L104 99L105 96Z','#4b6295');
 a+=p('M82 39L87 50L90 60L95 68L103 74L107 79L108 84L105 88L100 91L97 94L97 98L100 101L101 105L99 109L96 112L97 116L100 120L97 119L94 115L94 111L96 106L96 103L92 100L91 96L93 91L97 88L101 85L102 82L101 79L96 75L89 69L85 62L81 49Z','#697eaf');
 a+=p('M87 56L91 64L97 71L103 76L105 80L105 83L103 85L99 88L96 91L94 95L94 99L92 97L94 92L97 88L101 84L102 81L99 77L93 72L89 66Z','#92a9d1');
 a+=p('M100 102L99 106L96 111L96 115L99 119L97 117L95 113L97 107L98 104Z','#a6bade');
 // Screen-left fan-side loops. The empty loop interiors are real transparent background.
 a+=p('M55 39L56 49L54 59L50 69L46 79L41 87L34 92L28 95L25 99L25 102L28 105L33 106L36 104L36 102L34 100L32 99L35 98L39 100L40 104L38 108L34 110L28 110L24 108L21 104L20 100L22 96L26 92L34 88L40 83L44 74L48 63L51 52L52 42Z','#7186b7');
 a+=p('M53 47L52 59L48 70L44 81L39 88L31 92L25 96L23 100L24 104L27 107L24 106L22 102L23 98L27 94L35 90L41 85L45 76L49 64Z','#a4b9de');
 a+=p('M28 105L33 106L36 104L36 102L35 100L38 102L38 105L35 108L30 108Z','#4a6296');
 a+=p('M52 58L52 72L48 84L43 96L37 106L34 112L34 115L38 118L42 117L45 114L45 111L43 109L46 109L48 112L48 116L45 120L40 122L35 120L32 117L31 113L33 108L39 99L44 88L47 76L48 63Z','#627aaa');
 a+=p('M49 71L48 83L43 95L37 106L34 112L34 115L37 118L34 117L32 114L34 109L40 99L45 87L47 76Z','#8fa6ce');
 a+=p('M40 118L44 116L46 112L46 115L44 118L40 120L37 119Z','#a5bade');
 a+=l('M105 63L108 65M111 69L112 71M99 79L97 81M102 94L104 95M46 73L45 76M29 94L27 96M36 109L35 111','#c0ceea');
 // Keep the visible curls near the original waist length. Width is authored
 // into closed parcels; this changes coordinates rather than scaling the pen.
 a=a.replace(/\bd="([^"]+)"/g,(_tag,d)=>{
  let left=false;
  return 'd="'+d.replace(/([ML])\s*(-?[\d.]+)\s+(-?[\d.]+)/g,(_m,cmd,x,y)=>{
   x=Number(x);y=Number(y);if(cmd==='M')left=x<65;
   return cmd+Number((left?x:85+(x-85)*.9).toFixed(3))+' '+Number((left?50+(y-50)*.8:42+(y-42)*.86).toFixed(3));
  })+'"';
 });
 return a+'</g>';
}
function front(s){return replace(s,'qwen-sculpt-interlaced-three-strand-braid',braid());}
function back(s){
 for(const name of [...Array.from({length:10},(_,i)=>'hair-refit-qwen-rear-'+i),'qwen-r15-rear-hair-lock-planes']){const g=group(s,name,'data-component',true);if(g)s=s.slice(0,g.start)+s.slice(g.end);}
 // The standard's historical rear source is intentionally clipped above y56
 // to seat the ear. Keep that head parcel and put visible curls beside it;
 // compatible slots have the original un-clipped curl parcel instead.
 const headClip='<g clip-path="url(#hair-refit-qwen-ear-seat)">';
 if(s.includes(headClip))return s.replace(headClip,curls()+headClip);
 return replace(s,'qwen-r11-continuous-rooted-curl-cascades',curls());
}
function withLayers(s,layers){for(const[k,v]of Object.entries(layers)){const g=group(s,'layer-'+k,'id');s=s.slice(0,g.start)+`<g id="layer-${k}">${namespace(strip(v),'qwen-r27-'+k)}</g>`+s.slice(g.end);}return s;}
async function assemble(pose){return wrap((await Promise.all(order.map(async k=>namespace(strip(await read(path.join(compat,pose.layers[k]))),'qw-r27-'+k)))).join(''));}
async function comparison(name,a,b,roi=null,n=1){let one=await png(a),two=await png(b);if(roi){const[x,y,w,h]=roi;one=await sharp(one).extract({left:x,top:y,width:w,height:h}).resize(w*n,h*n,{kernel:'nearest'}).png().toBuffer();two=await sharp(two).extract({left:x,top:y,width:w,height:h}).resize(w*n,h*n,{kernel:'nearest'}).png().toBuffer();}const m=await sharp(one).metadata();await sharp({create:{width:m.width*2,height:m.height,channels:4,background:'#eeeaf2'}}).composite([{input:one,left:0,top:0},{input:two,left:m.width,top:0}]).png().toFile(path.join(out,name));}
async function isolateHair(h){return wrap(namespace(strip(h['back-hair']),'back')+namespace(strip(h['front-hair']),'front'));}
if(process.argv.includes('--prepare')){
 try{await fs.access(path.join(out,'baseline.json'));throw Error('Baseline already exists');}catch(e){if(e.code!=='ENOENT')throw e;}
 const runtime=path.join(root,'ai-workspace/runtime'),frozen=JSON.parse(await read(path.join(runtime,'review-rounds/round-86/catalog.json'))).characters.find(c=>c.id==='qwen'),before=await read(path.join(role,'character.svg')),manifest=JSON.parse(await read(path.join(compat,'manifest.json')));
 if(sha(before)!==sha(await fs.readFile(path.join(runtime,frozen.full.slice(1)))))throw Error('R26 full mismatch');for(const k of order)if(sha(await fs.readFile(path.join(role,'parts',k+'.svg')))!==sha(await fs.readFile(path.join(runtime,frozen.layers[k].slice(1)))))throw Error('R26 layer mismatch '+k);
 await fs.mkdir(path.join(out,'baseline'),{recursive:true});for(const rel of ['character.svg','parts/front-hair.svg','parts/back-hair.svg','compatibility/manifest.json',...Object.entries(manifest.poses).flatMap(([id,p])=>['compatibility/'+p.layers['front-hair'],'compatibility/'+p.layers['back-hair'],'compatibility/'+id+'/full-compatible.svg'])]){const d=path.join(out,'baseline',rel);await fs.mkdir(path.dirname(d),{recursive:true});await fs.copyFile(path.join(role,rel),d);}
 await fs.writeFile(path.join(out,'baseline.json'),JSON.stringify({round:87,priorInputHash:frozen.inputHash,previousCompositeSha256:sha(before),sourceLayerHashes:Object.fromEntries(await Promise.all(['front-hair','back-hair'].map(async k=>[k,sha(await fs.readFile(path.join(role,'parts',k+'.svg')))]))),protected:await protectedAssets(),targetGeometryHashes:Object.fromEntries(Object.entries(manifest.poses).map(([id,p])=>[id,p.targetGeometryHash]))},null,2)+'\n');await save(path.join(out,'before.svg'),before,[1]);console.log(JSON.stringify({prepared:true,out}));
}else if(process.argv.includes('--preview')||process.argv.includes('--apply')){
 const b=JSON.parse(await read(path.join(out,'baseline.json'))),before=await read(path.join(out,'baseline/character.svg')),old=Object.fromEntries(await Promise.all(['front-hair','back-hair'].map(async k=>[k,await read(path.join(out,'baseline/parts',k+'.svg'))]))),updated={'front-hair':front(old['front-hair']),'back-hair':back(old['back-hair'])},after=withLayers(before,updated),oldHair=await isolateHair(old),newHair=await isolateHair(updated);
 await save(path.join(out,'after.svg'),after,[1]);await save(path.join(out,'after-hair.svg'),newHair,[1]);await save(path.join(out,'before-hair.svg'),oldHair,[1]);
 await comparison('before-after-1x.png',before,after);await comparison('hair-before-after-1x.png',oldHair,newHair);await comparison('dressed-hair-before-after-4x.png',before,after,[18,32,106,92],4);await comparison('hair-before-after-4x.png',oldHair,newHair,[18,32,106,92],4);await comparison('braid-before-after-4x.png',before,after,[77,38,18,60],4);
 if(process.argv.includes('--apply')){
  if(sha(await fs.readFile(path.join(role,'character.svg')))!==b.previousCompositeSha256)throw Error('Workspace changed');for(const k of Object.keys(updated)){if(sha(await fs.readFile(path.join(role,'parts',k+'.svg')))!==b.sourceLayerHashes[k])throw Error('Layer changed '+k);await save(path.join(role,'parts',k+'.svg'),updated[k]);}await save(path.join(role,'character.svg'),after);
  const manifest=JSON.parse(await read(path.join(compat,'manifest.json'))),contracts=JSON.parse(await read(path.join(role,'../pose-contracts/contracts.json'))),targets=[],fulls=[],hairs=[];
  for(const[id,pose]of Object.entries(manifest.poses)){
   if(pose.targetGeometryHash!==b.targetGeometryHashes[id]||pose.targetGeometryHash!==contracts.poses[id].targetGeometryHash)throw Error('Geometry changed '+id);
   const pair={};for(const[k,fn]of [['front-hair',front],['back-hair',back]]){const f=path.join(compat,pose.layers[k]),current=fn(await read(f));await save(f,current,[3]);pose.hashes[k]={svgSha256:sha(current),bytes:Buffer.byteLength(current)};pair[k]=current;}
   pose.provenance.push({kind:'R27 wider chest plait and broad asymmetric outer curls',part:'front-hair/back-hair',source:'standard.jpg; drawing-study/01-hair.png; fashion-design/02-hair.md 3.5/3.6',method:'Original unequal interlaced closed plait parcels terminate above retained waist bow. Broad rooted curl ribbons retain transparent negative shapes and use short highlights. New geometry M/L/Z and fixed 1px pen only. Target body, hand, prop, garment and original hair root frames retained.'});
   const full=await assemble(pose),hair=await isolateHair(pair);await save(path.join(compat,id,'full-compatible.svg'),full,[3]);const im=await png(full),hm=await png(hair);fulls.push(im);hairs.push(hm);await fs.writeFile(path.join(out,id+'-full.png'),im);await fs.writeFile(path.join(out,id+'-hair.png'),hm);targets.push({id,targetGeometryHash:pose.targetGeometryHash,layerHashes:Object.fromEntries(Object.keys(pair).map(k=>[k,sha(pair[k])])),fullSha256:sha(full),rendered:true});
  }
  manifest.previousSourceRound=manifest.sourceRound;manifest.sourceRound=87;manifest.iteration='R27: substantial chest braid and broad asymmetric outer curls, replacing narrow strand stacks. R26 continuous shawl, R25 cuff, all clothing/prop and anatomy sources retained.';manifest.codeHashes['results/R27/qwen/author-r27.mjs']=sha(await fs.readFile(fileURLToPath(import.meta.url)));manifest.standardLayerHashes=Object.fromEntries(await Promise.all(order.map(async k=>[k,sha(await fs.readFile(path.join(role,'parts',k+'.svg')))])));
  const validation=validateCompatibilityManifest(manifest,contracts);if(!validation.valid)throw Error(validation.errors.join('; '));manifest.validation={...validation,artReview:'R27 author proof only; independent review pending.'};await fs.writeFile(path.join(compat,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');const now=await protectedAssets();for(const[f,h]of Object.entries(b.protected))if(now[f]!==h)throw Error('Protected source changed '+f);
  for(const[name,panels]of [['twelve-full-1x.png',fulls],['twelve-hair-1x.png',hairs]])await sharp({create:{width:560,height:678,channels:4,background:'#eeeaf2'}}).composite(panels.map((input,i)=>({input,left:i%4*140,top:Math.floor(i/4)*226}))).png().toFile(path.join(out,name));
  await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify({round:'R27',internalRound:87,role:'qwen',priorInputHash:b.priorInputHash,beforeSha256:sha(before),afterSha256:sha(after),changedStandardLayers:['front-hair','back-hair'],protectedSvgCount:Object.keys(now).length,protectedSvgUnchanged:true,sourceFindings:['qw26-braid','qw26-outer-curls','qw26-int-hair','qw26-style-hair'],newCommands:['M','L','Z'],newStrokeWidths:[1],newGradientCount:0,compatibility:targets,validation,remaining:['qw26-bangs','qw26-drape','qw26-inner-hem','qw26-shoe-shape','qw26-waist-ornaments','qw26-small-ornaments','qw26-chest-jewel','qw26-style-top','qw26-style-bottom','qw26-style-shoe'],scope:'No sample, score, shared runtime, catalog or R28 writes.'},null,2)+'\n');console.log(JSON.stringify({applied:true,out,targets:targets.length,protectedSvgCount:Object.keys(now).length,afterSha256:sha(after)}));
 }else console.log(JSON.stringify({preview:true,out}));
}else throw Error('Use --prepare, --preview, --apply');

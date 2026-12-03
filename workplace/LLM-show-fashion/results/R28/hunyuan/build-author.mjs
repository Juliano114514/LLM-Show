// R28 Hunyuan: the visible right cloak opens into a broad dark reverse.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {wrap,strip,namespace,order} from '../../../tools/fashion-character.mjs';
import {assertSvgPathCommands} from '../../../tools/remake/svg-path-commands.mjs';
import {validateCompatibilityManifest} from '../../../tools/remake/pose-contracts.mjs';
const out=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(out,'../../..'),role=path.join(root,'ai-workspace/workspace/hunyuan');
const src=path.join(role,'r27-standard'),dst=path.join(role,'r28-standard');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const read=f=>fs.readFile(f,'utf8'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const p=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const line=(d,c)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/>`;
function group(s,k,v){const m=new RegExp(`<g\\b[^>]*${k}="${v}"[^>]*>`).exec(s);if(!m)throw Error('Missing '+v);let n=0;for(const t of s.slice(m.index).matchAll(/<\/?g\b[^>]*>/g)){n+=t[0].startsWith('</')?-1:1;if(!n)return{start:m.index,end:m.index+t.index+t[0].length,text:s.slice(m.index,m.index+t.index+t[0].length)};}throw Error('Unclosed '+v);}
function replace(s,k,v,newText){const g=group(s,k,v);return s.slice(0,g.start)+newText+s.slice(g.end);}
function valid(s,label){assertSvgPathCommands(s,label);const ids=[...s.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);if(new Set(ids).size!==ids.length)throw Error('Duplicate id '+label);for(const m of s.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!ids.includes(m[1]))throw Error('Unresolved '+m[1]+' '+label);if(/<image\b|<script\b|<foreignObject\b|\son\w+\s*=|data:image\//i.test(s))throw Error('Payload '+label);}
async function files(d){const a=[];for(const e of await fs.readdir(d,{withFileTypes:true})){const f=path.join(d,e.name);if(e.isDirectory())a.push(...await files(f));else a.push(f);}return a;}
const raster=s=>sharp(Buffer.from(s)).png().toBuffer();
async function png(name,s,n=1){let im=sharp(await raster(s));if(n!==1)im=im.resize(140*n,226*n,{kernel:'nearest'});await im.png().toFile(path.join(out,name));}
async function compare(name,svgs,roi=null,n=1){const w=(roi?.[2]||140)*n,h=(roi?.[3]||226)*n,ims=await Promise.all(svgs.map(async s=>{let im=sharp(await raster(s));if(roi)im=im.extract({left:roi[0],top:roi[1],width:roi[2],height:roi[3]});return im.resize(w,h,{kernel:'nearest'}).png().toBuffer();}));await sharp({create:{width:w*ims.length,height:h,channels:4,background:'#e8e6ec'}}).composite(ims.map((input,i)=>({input,left:i*w,top:0}))).png().toFile(path.join(out,name));}
const foldEdge=[[95,117.2],[99.5,125],[106,133],[113.5,140],[119.2,147],[118.3,153],[113,159],[108.4,165],[107.8,171],[109.5,179],[113.7,188],[118,198],[120.4,205],[124.4,205.5],[127.3,202.8]];
function ribbon(points,radius,c,jagged=false){
 if(points.length<2)return '';
 const q=points.flatMap((a,i)=>{if(i===points.length-1)return[a];const b=points[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(len/1.5));return Array.from({length:n},(_,j)=>[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]);});
 const side=sign=>q.map((a,i)=>{const b=q[Math.max(0,i-1)],d=q[Math.min(q.length-1,i+1)],len=Math.hypot(d[0]-b[0],d[1]-b[1])||1,w=radius+(jagged?[0,.18,-.06,.24,.02,-.1,.15][i%7]:0);return[Number((a[0]-(d[1]-b[1])/len*w*sign).toFixed(3)),Number((a[1]+(d[0]-b[0])/len*w*sign).toFixed(3))];});
 const a=side(1),b=side(-1).reverse();return p('M'+[...a,...b].map(x=>x.join(' ')).join('L')+'Z',c);
}
function lowerCloth(){return '<g data-component="hunyuan-r28-wide-right-cloak-and-deep-reverse" data-pen-width="1">'+
 // The dark lining is one closed, continuous hanging face behind the outward roll.
 p('M92.3 112L104.2 113.5L112 124L124.6 137.5L131.3 152L133.2 174L132 193L127.2 203L122.4 207.2L107.2 208L103.5 191L98.4 171L92.7 147L87.5 127L85.2 114Z','#172033')+
 p('M95.4 118L103 123L113 137L117.6 148.5L113.3 160L109.7 168.7L111.5 181L116.9 197.5L117.9 204.9L113.7 192L108.1 173L103.7 153L98.9 132Z','#223049')+
 p('M96.2 120L101 137L105.1 158L108.9 176L113 190L110.5 174L107.5 153L102.4 132Z','#0f182a')+
 // The shell is a separate broad outer piece; its opening follows the white roll.
 p('M102 113.2L109 121L120.7 133.5L130.8 150.7L134 170L133.1 190L128.5 202.2L122 207.5L115.2 206.7L112.4 194L106.5 178L105.9 170L108.6 162.7L115 156L119.8 150L119.2 145L114.1 137L106.9 129L100.5 119L94.6 115.7Z','#252c3b')+
 p('M110 122.7L119.5 134L127.8 151L130 169.5L129.8 187.5L126.7 198.4L122.8 202.7L124.3 189L123 174L123.3 160.1L121 147.8L116 135.1Z','#343e51')+
 p('M125.2 147L131.1 159L133 174.2L131.2 190.3L127.4 200.8L128.1 184.5L126.8 171.3L128 160.5Z','#1c2435')+
 // A turning face lives on the lip; it is not a painted stripe on the flat shell.
 p('M111.5 135L119.7 143.9L121.5 149.3L119.3 155L113.2 162.7L109.2 169.2L110.7 179.3L115.5 191.9L112.8 188L108 178L107.1 170L109.8 162.7L115.7 155.6L118.2 150.7L117.7 145.7Z','#4a5065')+
 p('M117.3 145L119.5 148.5L118.2 153.2L112.2 160.9L109.7 166L110.5 160.9L115.8 153.8L117.4 150Z','#697086')+
 p('M111.9 181L115.6 192L120 203.1L123.6 204.1L121.6 206L117.4 204.6L114.4 194.7Z','#39445a')+
 // Two short root compressions support the longer hanging faces.
 p('M103.4 116.9L109 123.7L114.7 127.3L111.4 126.5L105.4 121.6Z','#414c60')+
 p('M116 132.5L121.5 137.9L125.7 145.9L121.3 140.1L118.2 138Z','#171f32')+
 '</g>';}
function fur(points=foldEdge,id='lower') {return `<g data-component="hunyuan-r28-${id}-fur-on-actual-turn">`+ribbon(points,1.9,'#747887')+ribbon(points,1.35,'#e2e0e7',true)+
 ribbon(points.slice(2,7),.73,'#faf6f0',true)+ribbon(points.slice(9),.75,'#f4f0ed',true)+
 (id==='lower'?line('M97.1 119.4L101.4 126.7M115.9 143.1L117.9 147M107.3 168L108.1 173.5M116 194.4L119.8 202','#b8b6c2'):'')+'</g>';}
function standardTop(s){
 const old=group(s,'data-component','r21-right-slimmer-vertical-cape-drop'),open=old.text.slice(0,old.text.indexOf('>')+1),inner=old.text.slice(open.length,-4);
 const replacement=open+'<defs><clipPath id="r28-unchanged-right-upper-cloak"><path d="M0 0H140V118H0Z"/></clipPath></defs><g clip-path="url(#r28-unchanged-right-upper-cloak)">'+inner+'</g>'+lowerCloth()+'</g>';
 s=s.slice(0,old.start)+replacement+s.slice(old.end);
 const f=group(s,'data-component','r24-right-fur-following-turned-cloth'),fo=f.text.slice(0,f.text.indexOf('>')+1),fi=f.text.slice(fo.length,-4);
 s=s.slice(0,f.start)+fo+'<defs><clipPath id="r28-unchanged-right-upper-fur"><path d="M0 0H140V118H0Z"/></clipPath></defs><g clip-path="url(#r28-unchanged-right-upper-fur)">'+fi+'</g>'+fur()+'</g>'+s.slice(f.end);
 return s;
}
function compatibleTop(s){
 const sleeve=group(s,'data-component','hunyuan-compatible-right-cape-sleeve');
 const upper=[[82.7,58],[84,68],[85.3,78],[87,87],[89.4,97],[92,108],[95,117.2]];
 const hanging='<g data-component="hunyuan-r28-registered-right-shoulder-hung-cloak" transform="matrix(.94 0 0 1 4.95 0)">'+
 p('M82.5 54.5L89.6 61L95 77L98.5 95L104.2 113.5L102 122L95 124L90.4 109L85.9 88L82 72Z','#232c3d')+
 p('M86.6 62L91.1 78L95.2 98L102.6 115.7L99.7 118.6L93.3 103.3L88.1 83Z','#354055')+
 lowerCloth()+fur(upper,'upper')+fur()+'</g>';
 return s.slice(0,sleeve.start)+hanging+s.slice(sleeve.start);
}
async function assemble(base,pose){return wrap((await Promise.all(order.map(async k=>namespace(strip(await read(pose.layers[k]?path.join(base,'compatibility',pose.layers[k]):path.join(base,'parts',k+'.svg'))),'r28-'+k)))).join(''));}
async function main(){
 const report=JSON.parse(await read(path.join(root,'results/R27/hunyuan/review.json'))),frozen=JSON.parse(await read(path.join(root,'ai-workspace/runtime/review-rounds/round-87/catalog.json'))).characters.find(c=>c.id==='hunyuan'),runtime=path.join(root,'ai-workspace/runtime');
 if(report.status!=='signed'||report.inputHash!==frozen.inputHash)throw Error('Unsigned source');
 const inputFiles=await files(src),sourceHashes=Object.fromEntries(await Promise.all(inputFiles.map(async f=>[path.relative(src,f).replaceAll('\\','/'),sha(await fs.readFile(f))]))),before=await read(path.join(src,'character.svg'));
 if(sha(before)!==sha(await fs.readFile(path.join(runtime,frozen.full.slice(1)))))throw Error('R27 composite mismatch');
 const prior=JSON.parse(await read(path.join(src,'compatibility/manifest.json')));
 for(const[k,f]of Object.entries(frozen.layers))if(sourceHashes['parts/'+k+'.svg']!==sha(await fs.readFile(path.join(runtime,f.slice(1)))))throw Error('Standard layer mismatch');
 for(const[id,v]of Object.entries(prior.poses))for(const cat of ['layers','anatomy'])for(const[k,f]of Object.entries(v[cat]))if(sourceHashes['compatibility/'+f]!==sha(await fs.readFile(path.join(runtime,frozen.compatibility.poses[id][cat][k].slice(1)))))throw Error('Variant mismatch');
 const oldTop=await read(path.join(src,'parts/top.svg')),newTop=standardTop(oldTop),g=group(before,'data-slot','top'),after=before.slice(0,g.start)+'<g data-slot="top">'+namespace(strip(newTop),'top')+'</g>'+before.slice(g.end);valid(after,'standard');valid(newTop,'top');
 await fs.writeFile(path.join(out,'before.svg'),before);await fs.writeFile(path.join(out,'character.svg'),after);await fs.writeFile(path.join(out,'top.svg'),newTop);
 for(const[n,s]of [['before',before],['after',after]]){await png(n+'-1x.png',s);await png(n+'-4x.png',s,4);}await compare('standard-before-after-1x.png',[before,after]);await compare('right-cloak-before-after-4x.png',[before,after],[83,108,56,103],4);await compare('top-before-after-4x.png',[oldTop,newTop],[84,108,55,103],4);
 if(!process.argv.includes('--apply')){console.log(JSON.stringify({preview:true,out}));return;}
 try{await fs.access(dst);if(!process.argv.includes('--revise')||(JSON.parse(await read(path.join(dst,'integration.json'))).round!=='R28'&&sha(await fs.readFile(path.join(dst,'character.svg')))!==sha(after)))throw Error('R28 exists');}catch(e){if(e.code!=='ENOENT')throw e;}
 await fs.cp(src,dst,{recursive:true});await fs.writeFile(path.join(dst,'parts/top.svg'),newTop);await fs.writeFile(path.join(dst,'character.svg'),after);
 const m=JSON.parse(await read(path.join(dst,'compatibility/manifest.json'))),contracts=JSON.parse(await read(path.join(role,'../pose-contracts/contracts.json'))),variants=[];
 for(const[id,v]of Object.entries(m.poses)){
  const f=path.join(dst,'compatibility',v.layers.top),old=await read(f),updated=compatibleTop(old);valid(updated,id+' top');await fs.writeFile(f,updated);v.hashes['layers.top']=sha(updated);
  v.provenance.push({revision:'R28',part:'top.right-cloak',source:'standard.jpg; garments.md 3.7/3.8.2; drawing-study/02; R28 fixed N3 top4',changes:'Own broad shoulder-hung right outer cloth, continuous deep reverse and turned fur edge. Existing native sleeves/cuffs remain in front at their original registration, all hand/anatomical parcels and R27 prop unchanged. Original compatible left sleeve remains; no invented rear closure.'});
  const svg=await assemble(dst,v);valid(svg,id);const im=await raster(svg);await fs.writeFile(path.join(out,id+'-1x.png'),im);variants.push({id,im,beforeTopSha256:sha(old),afterTopSha256:sha(updated),fullSha256:sha(svg),targetGeometryHash:v.targetGeometryHash});
 }
 m.authorRevision={round:'R28',internalRound:88,baseline:'v-'+frozen.inputHash.slice(0,16),scope:'Right cloak lower shell/reverse/fur volume; shoulder, cuffs, hands, R27 abacus and R26 skirt retained.'};m.standardLayerHashes=Object.fromEntries(await Promise.all(order.map(async k=>[k,sha(await fs.readFile(path.join(dst,'parts',k+'.svg')))])));m.standardSha256=sha(after);m.authorCodeSha256=sha(await fs.readFile(fileURLToPath(import.meta.url)));
 const validation=validateCompatibilityManifest(m,contracts);if(!validation.valid)throw Error(validation.errors.join(';'));await fs.writeFile(path.join(dst,'compatibility/manifest.json'),JSON.stringify(m,null,2)+'\n');const integration=JSON.parse(await read(path.join(dst,'integration.json')));integration.round='R28';integration.baseline='v-'+frozen.inputHash.slice(0,16);await fs.writeFile(path.join(dst,'integration.json'),JSON.stringify(integration,null,2)+'\n');
 const diffs=[];let svgCount=0,protectedSvgCount=0;
 for(const rel of Object.keys(sourceHashes)){const a=await fs.readFile(path.join(src,rel)),b=await fs.readFile(path.join(dst,rel)),allowed=rel==='character.svg'||rel==='parts/top.svg'||/^compatibility\/native-body-\d+\/parts\/top\.svg$/.test(rel)||rel==='integration.json'||rel==='compatibility/manifest.json';if(sha(a)!==sourceHashes[rel])throw Error('R27 changed');if(sha(a)!==sha(b)){if(!allowed)throw Error('Protected '+rel);diffs.push({file:rel,before:sha(a),after:sha(b)});}if(rel.endsWith('.svg')){svgCount++;valid(b.toString(),rel);if(!allowed)protectedSvgCount++;}}
 for(const[id,v]of Object.entries(m.poses)){for(const k of ['targetGeometryHash','targetSvgSha256','binding','layers','anatomy'])if(JSON.stringify(v[k])!==JSON.stringify(prior.poses[id][k]))throw Error('Binding changed');for(const cat of ['layers','anatomy'])for(const[k,f]of Object.entries(v[cat]))if(v.hashes[cat+'.'+k]!==sha(await fs.readFile(path.join(dst,'compatibility',f))))throw Error('Hash mismatch');}
 await sharp({create:{width:560,height:678,channels:4,background:'#e8e6ec'}}).composite(variants.map((v,i)=>({input:v.im,left:i%4*140,top:Math.floor(i/4)*226}))).png().toFile(path.join(out,'compatibility-12-1x.png'));
 const crops=await Promise.all(variants.map(v=>sharp(v.im).extract({left:78,top:55,width:60,height:155}).resize(240,620,{kernel:'nearest'}).png().toBuffer()));await sharp({create:{width:960,height:1860,channels:4,background:'#e8e6ec'}}).composite(crops.map((input,i)=>({input,left:i%4*240,top:Math.floor(i/4)*620}))).png().toFile(path.join(out,'compatibility-12-right-4x.png'));
 const a=await sharp(await raster(before)).ensureAlpha().raw().toBuffer(),b=await sharp(await raster(after)).ensureAlpha().raw().toBuffer();let changedPixels=0,bounds={left:140,top:226,right:0,bottom:0};for(let y=0;y<226;y++)for(let x=0;x<140;x++){const i=(y*140+x)*4;if([0,1,2,3].some(k=>a[i+k]!==b[i+k])){changedPixels++;bounds.left=Math.min(bounds.left,x);bounds.top=Math.min(bounds.top,y);bounds.right=Math.max(bounds.right,x+1);bounds.bottom=Math.max(bounds.bottom,y+1);}}
 await fs.writeFile(path.join(out,'evidence.json'),JSON.stringify({round:'R28',internalRound:88,priorInputHash:frozen.inputHash,source:'r27-standard',target:'r28-standard',beforeSha256:sha(before),afterSha256:sha(after),changedPixels,changedPixelBounds:bounds,sourceFrozenComparisons:194,sourceUnchanged:true,svgCount,protectedSvgCount,newArtCommands:['M','L','Z'],newStrokeWidths:[1],bindingsUnchanged:12,diffs,validation,compatibility:variants.map(({im,...v})=>v)},null,2)+'\n');console.log(JSON.stringify({applied:true,dst,beforeSha256:sha(before),afterSha256:sha(after),changedPixels,bounds,svgCount,protectedSvgCount,diffCount:diffs.length}));
}
await main();

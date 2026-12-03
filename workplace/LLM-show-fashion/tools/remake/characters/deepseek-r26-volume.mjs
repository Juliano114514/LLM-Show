// R26: local authored planes only. Never rebuild historical character sources.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const repo=path.resolve(root,'../..'), work=path.join(root,'ai-workspace/workspace/deepseek'),out=path.join(root,'results/R26/deepseek');
const sharp=createRequire(path.join(repo,'workplace/LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const polygon=(points,fill)=>`<polygon points="${points}" fill="${fill}"/>`;
const line=points=>`<polyline points="${points}" fill="none" stroke="#9fb8cc" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" opacity=".42"/>`;
function component(s,name){const a=s.indexOf(`<g data-component="${name}"`);if(a<0)return null;let depth=0;for(const m of s.slice(a).matchAll(/<\/?g\b[^>]*>/g)){depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;if(!depth)return {a,b:a+m.index+m[0].length,text:s.slice(a,a+m.index+m[0].length)};}throw Error('Unclosed '+name);}
const planes={
 upper:polygon('54,56 50,66 44,75 37,81 29,86 23,90 19,94 17,99 18,103 21,106 22,106 20,102 20,98 23,94 29,90 37,86 44,80 49,72','#6b8fac')+
 polygon('43,79 38,84 31,88 26,91 23,94 22,97 24,95 29,93 36,89 41,85 45,80','#2d4968')+
 polygon('20,100 22,104 26,108 28,112 27,115 24,118 22,118 24,115 25,112 24,110 20,107 18,104','#365575')+
 polygon('24,108 26,110 27,112 26,114 25,111 23,109','#83a2bc')+
 polygon('19,95 18,98 18,101 19,103 20,103 19,100 20,96','#9ab5ca')+
 line('29,88 33,86 36,84')+line('21,94 20,96'),
 middle:polygon('54,56 51,66 47,74 42,81 36,88 31,95 29,100 30,104 32,105 31,101 33,96 38,90 44,84 49,76 52,67','#7294b1')+
 polygon('46,77 41,84 36,91 34,96 34,99 36,95 40,90 45,84 48,79','#294664')+
 polygon('32,100 33,103 36,105 39,107 41,110 41,113 39,116 37,118 38,115 38,112 37,110 34,108 31,106 30,103','#2c4665')+
 polygon('35,108 38,110 39,112 38,114 37,112 34,110','#8aa7c0')+
 polygon('35,117 32,119 28,120 31,120 35,119 38,117','#688eac')+
 line('39,86 37,89 35,92'),
 lower:polygon('54,59 50,68 45,76 42,82 41,89 39,97 36,105 33,113 32,118 33,122 36,124 39,125 42,123 42,125 39,127 35,126 32,124 31,120 31,116 33,109 36,101 38,94 39,86 40,81 44,74 49,67','#507796')+
 polygon('51,68 46,77 44,83 43,90 41,97 38,104 36,111 35,116 35,120 37,122 39,123 37,123 34,121 33,118 34,113 37,104 39,96 40,88 41,82 45,75','#88a6bd')+
 polygon('44,83 44,89 42,98 39,106 36,114 36,119 38,122 41,122 43,121 42,124 39,125 36,124 34,121 34,117 35,112 38,104 40,96 42,87','#2c4662')+
 polygon('39,99 37,107 35,113 35,117 36,119 36,114 38,108 40,102','#668aa8')+
 polygon('34,122 36,124 39,125 41,124 39,126 36,125','#789bb5')+
 line('45,77 43,81 42,84')
};
function repaintHair(s){for(const key of Object.keys(planes)){const c=component(s,'deepseek-r11-outer-'+key);if(!c)throw Error('Missing own curl '+key);const old=c.text,clip=old.match(/<g clip-path="url\(#([^\"]+)\)">/);if(!clip)throw Error('Missing curl clip');const start=old.indexOf(clip[0]);const next=old.slice(0,start)+`<g clip-path="url(#${clip[1]})" data-r26-own-plane="${key}">${planes[key]}</g></g>`;s=s.slice(0,c.a)+next+s.slice(c.b);}return s;}
function repaintCotton(s){const c=component(s,'deepseek-remake-bib-local-unequal-pressure-planes');if(!c)return s;let t=c.text;const changes=[
 ['M61.5 65.4',polygon('62,65.6 61.5,68 60.6,70.2 60,72.5 60.8,71.5 62,69.6 63,67.7 63.2,65.8','#dce1ec')],
 ['M76.5 65.2',polygon('76.8,65.5 77.6,68 78.6,70.2 79.4,72.4 79.5,70.7 78.9,68.4 78.1,65.7','#d5dce8')],
 ['M64 75.4',polygon('64,76.2 64.4,78.8 64.2,81.7 65.1,80.4 65,78.4','#e1e5ee')],
 ['M75.1 75.4',polygon('75,76.3 74.6,78.3 74.8,81.8 75.6,80.5 75.5,78.3','#d8dfeb')]
 ];for(const [prefix,next] of changes){const re=new RegExp('<path d="'+prefix.replaceAll('.','\\.')+'[^>]+>');if(!re.test(t))throw Error('Cotton patch drift '+prefix);t=t.replace(re,next);}return s.slice(0,c.a)+t+s.slice(c.b);}
await fs.mkdir(out,{recursive:true});
if(sha(await fs.readFile(path.join(work,'character.svg')))!=='382beec5df037cdeb2d3455b0ff8b8bd53da26b57b9d97ae287f8191c0381781')throw Error('R26 author patch requires the adopted R25 character; do not replay over newer work.');
const before=new Map(),files=[];
async function edit(rel,fn){const b=await fs.readFile(path.join(work,rel));before.set(rel,b);const s=fn(b.toString());if(s===b.toString())return;await fs.writeFile(path.join(work,rel),s);files.push({path:rel,before:sha(b),after:sha(s)});}
for(const rel of ['parts/back-hair.svg','02-hair.svg'])await edit(rel,repaintHair);
for(const rel of ['parts/top.svg'])await edit(rel,repaintCotton);
for(const rel of ['character.svg','03-costume.svg','body-under-costume.svg'])await edit(rel,s=>repaintCotton(repaintHair(s)));
for(let n=1;n<=12;n++){
 const pre=`compatibility/native-body-${n}/`;
 await edit(pre+'parts/back-hair.svg',repaintHair);await edit(pre+'parts/top.svg',repaintCotton);
 await edit(pre+'full-compatible.svg',s=>repaintCotton(repaintHair(s)));
}
const manifestPath=path.join(work,'compatibility/manifest.json'),manifestBefore=await fs.readFile(manifestPath),manifest=JSON.parse(manifestBefore);
for(const slot of ['back-hair','top'])manifest.standardLayerHashes[slot]=sha(await fs.readFile(path.join(work,'parts',slot+'.svg')));
for(const pose of Object.values(manifest.poses))for(const slot of ['back-hair','top'])pose.hashes[slot]=sha(await fs.readFile(path.join(work,'compatibility',pose.layers[slot])));
await fs.writeFile(manifestPath,JSON.stringify(manifest,null,2)+'\n');
for(const f of files){const s=await fs.readFile(path.join(work,f.path)),stem=f.path.slice(0,-4);for(const k of [1,3]){const p=path.join(work,stem+(k===1?'':'-3x')+'.png');if(k===1&&f.path.startsWith('compatibility/'))continue;await sharp(s,{density:72*k}).png().toFile(p);}}
for(const [key,rel] of [['full','character.svg'],['hair','parts/back-hair.svg'],['top','parts/top.svg']])for(const state of ['before','after']){const b=state==='before'?before.get(rel):await fs.readFile(path.join(work,rel));for(const k of [1,4])await sharp(b,{density:72*k}).flatten({background:'#edf0f5'}).png().toFile(path.join(out,`${key}-${state}-${k}x.png`));}
for(const [name,rel,roi] of [['hair','parts/back-hair.svg',[8,68,40,60]],['cotton','parts/top.svg',[56,62,28,23]]]){
 const imgs=[];for(const state of ['before','after']){const s=state==='before'?before.get(rel):await fs.readFile(path.join(work,rel));imgs.push(await sharp(s,{density:288}).extract({left:roi[0]*4,top:roi[1]*4,width:roi[2]*4,height:roi[3]*4}).flatten({background:'#edf0f5'}).png().toBuffer());}
 await sharp({create:{width:roi[2]*8,height:roi[3]*4,channels:4,background:'#edf0f5'}}).composite(imgs.map((input,i)=>({input,left:i*roi[2]*4,top:0}))).png().toFile(path.join(out,name+'-before-after-4x.png'));
}
const proof={round:'R26',internalRound:86,baselineCharacterSha256:sha(before.get('character.svg')),characterSha256:sha(await fs.readFile(path.join(work,'character.svg'))),files,manifestBefore:sha(manifestBefore),manifestAfter:sha(await fs.readFile(manifestPath)),newTools:'Polygons and 1px fixed-width polylines. Existing own curl outlines and clipping retained.',poseGeometryPreserved:true,notes:'Only own outer curl inner planes and four white-cotton planes changed. No body, hand, feet, tail, costume silhouette, waist or layer order change.'};
await fs.writeFile(path.join(out,'diff.json'),JSON.stringify(proof,null,2)+'\n');
console.log(JSON.stringify({svgFiles:files.length,character:proof.characterSha256,out}));

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {wrap,strip,namespace,order} from '../../../tools/fashion-character.mjs';
const out=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(out,'../../..'),work=path.join(root,'ai-workspace/workspace/gemini'),read=f=>fs.readFile(f,'utf8'),sha=b=>crypto.createHash('sha256').update(b).digest('hex'),sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
function group(s,start){const re=/<\/?g\b[^>]*>/g;re.lastIndex=start;let n=0,m;while(m=re.exec(s)){n+=m[0].startsWith('</')?-1:1;if(!n)return{start,end:re.lastIndex,svg:s.slice(start,re.lastIndex)};}throw Error('Unclosed');}
function comp(s,n){const i=s.indexOf(`<g data-component="${n}"`);if(i<0)throw Error('Missing '+n);return group(s,i);}
function omit(s,names){for(const n of names){const g=comp(s,n);s=s.slice(0,g.start)+s.slice(g.end);}return s;}
const m=JSON.parse(await read(path.join(work,'compatibility/manifest.json'))),old=JSON.parse(await read(path.join(out,'before/compatibility/manifest.json'))),findingNames=['gemini-remake-folded-cutaway-bell','gemini-remake-presenting-cutaway-bell'],compatNames=['gemini-remake-screenLeft-hanging-bell-sleeve','gemini-remake-screenRight-hanging-bell-sleeve'],changes={'#cdb9d3':'#e3d5e7','#d4c0d9':'#e9dce9','#cbb5d0':'#e0d0e4','#d8c5dc':'#e8ddea'};
function inverseWhite(s){const n='gemini-remake-gathered-ivory-underskirt',g=comp(s,n);let c=g.svg;for(const[a,b]of Object.entries(changes))c=c.replaceAll('fill="'+b+'"','fill="'+a+'"');return s.slice(0,g.start)+c+s.slice(g.end);}
const report={round:89,sourceCharacterSha256:sha(await fs.readFile(path.join(out,'before/character.svg'))),afterCharacterSha256:sha(await fs.readFile(path.join(work,'character.svg'))),standardOutsideSleevesAndFourWhiteFillsExact:true,poses:[],allStandardHashesValid:true};
for(const f of ['character.svg','03-costume.svg','body-under-costume.svg','parts/top.svg','parts/bottom.svg']){const a=await read(path.join(out,'before',f)),b=await read(path.join(work,f));const x=f.endsWith('top.svg')?b:inverseWhite(b);if(f.endsWith('bottom.svg')){if(a!==x)throw Error('Skirt geometry/order drift');}else if(omit(a,findingNames)!==omit(x,findingNames))throw Error('Other top changes '+f);}
for(const[k,h]of Object.entries(m.standardLayerHashes))if(sha(await fs.readFile(path.join(work,'parts',k+'.svg')))!==h)throw Error('Standard hash '+k);
const tiles=[];
for(const[i,[id,p]]of Object.entries(m.poses).entries()){
 if(JSON.stringify(p.binding)!==JSON.stringify(old.poses[id].binding)||p.targetGeometryHash!==old.poses[id].targetGeometryHash)throw Error('Binding '+id);
 for(const[k,f]of Object.entries(p.layers))if(sha(await fs.readFile(path.join(work,'compatibility',f)))!==p.hashes[k].svgSha256)throw Error('Manifest '+id+'/'+k);
 const a=await read(path.join(out,'before/compatibility',p.layers.top)),b=await read(path.join(work,'compatibility',p.layers.top));if(omit(a,compatNames)!==omit(b,compatNames))throw Error('Other top parts '+id);
 const aBottom=await read(path.join(out,'before/compatibility',p.layers.bottom)),bBottom=await read(path.join(work,'compatibility',p.layers.bottom));if(aBottom!==inverseWhite(bBottom))throw Error('Skirt geometry/order '+id);
 let nude='';for(const key of order)if(key!=='top')nude+=namespace(strip(await read(path.join(work,'compatibility',p.layers[key]))),'r29-strip-'+id+'-'+key);
 const full=await read(path.join(work,'compatibility',id,'full-compatible.svg')),row=Math.floor(i/3),col=i%3;for(const[j,s]of [full,wrap(nude)].entries())tiles.push({input:await sharp(Buffer.from(s)).png().toBuffer(),left:col*280+j*140,top:row*226});
 report.poses.push({id,targetGeometryHash:p.targetGeometryHash,bindingUnchanged:true,allLayerHashesValid:true,outsideSleeveGroupsExact:true,whiteSkirtOnlyFourFills:true,upperCuffsWristReturnsAndAllHandsExact:true});
}
await sharp({create:{width:840,height:904,channels:4,background:'#f0edf5'}}).composite(tiles).png().toFile(path.join(out,'twelve-compatible-wear-strip-1x.png'));
if(sha(await fs.readFile(path.join(out,'author-edit.mjs')))!==m.authorScriptHashes['results/R29/gemini/author-edit.mjs'])throw Error('Script hash');
report.pages=Object.keys(m.poses).reduce((a,id,i)=>{(a[Math.floor(i/3)]??=[]).push(id);return a;},[]);await fs.writeFile(path.join(out,'verification.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({poses:12,standardHashesValid:true,bindingsUnchanged:true,protectedCuffsWristHandsExact:true,skirtGeometryAndOrderExact:true,after:report.afterCharacterSha256}));

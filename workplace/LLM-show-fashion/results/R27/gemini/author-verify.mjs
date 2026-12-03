import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const out=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(out,'../../..'),work=path.join(root,'ai-workspace/workspace/gemini');
const read=f=>fs.readFile(f,'utf8'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const baseline=JSON.parse(await read(path.join(out,'baseline.json'))),manifest=JSON.parse(await read(path.join(work,'compatibility/manifest.json')));
function group(s,start){let re=/<\/?g\b[^>]*>/g,n=0,m;re.lastIndex=start;while(m=re.exec(s)){n+=m[0].startsWith('</')?-1:1;if(!n)return{start,end:re.lastIndex,svg:s.slice(start,re.lastIndex)};}throw Error('Unclosed');}
function component(s,name){let i=s.indexOf(`<g data-component="${name}"`);if(i<0)throw Error('Missing '+name);return group(s,i);}
function omit(s,names,layer=false){for(let n of names){let i=s.indexOf(layer?`<g id="layer-${n}">`:`<g data-component="${n}"`);if(i<0)throw Error('Missing '+n);let g=group(s,i);s=s.slice(0,i)+s.slice(g.end);}return s;}
const panelNames=['gemini-remake-left-hanging-tailored-panel','gemini-remake-right-hanging-lined-panel'];
const report={sourceCharacterSha256:baseline.characterSha256,afterCharacterSha256:sha(await fs.readFile(path.join(work,'character.svg'))),changed:[],protected:0,poses:[],frontEnvelopes:[],artifacts:{}};
const before=await read(path.join(out,'before-character.svg')),after=await read(path.join(work,'character.svg'));
if(omit(before,['back-hair','front-hair','bottom'],true)!==omit(after,['back-hair','front-hair','bottom'],true))throw Error('Outside standard changed');report.outsideThreeStandardLayersExact=true;
for(const [f,beforeSha]of Object.entries(baseline.files)){let afterSha=sha(await fs.readFile(path.join(work,f)));if(beforeSha!==afterSha){if(!/\/(?:front-hair|back-hair|bottom|full-compatible)\.svg$/.test(f))throw Error('Unexpected changed '+f);report.changed.push({file:f,beforeSha256:beforeSha,afterSha256:afterSha});}else report.protected++;}
for(const key of Object.keys(manifest.standardLayerHashes))if(sha(await fs.readFile(path.join(work,'parts',key+'.svg')))!==manifest.standardLayerHashes[key])throw Error('Standard hash '+key);
for(const [id,p]of Object.entries(manifest.poses)){
 for(const [key,f]of Object.entries(p.layers))if(sha(await fs.readFile(path.join(work,'compatibility',f)))!==p.hashes[key].svgSha256)throw Error('Manifest '+id+'/'+key);
 const a=await read(path.join(root,baseline.frozen,'compatibility',p.layers.bottom)),b=await read(path.join(work,'compatibility',p.layers.bottom));if(omit(a,panelNames)!==omit(b,panelNames))throw Error('Other bottom contents '+id);
 for(const side of ['left','right']){let n='gemini-remake-'+side+'-panel-drop';if(component(a,n).svg!==component(b,n).svg)throw Error('Tail star drift '+id+'/'+side);}
 const old=JSON.parse(await read(path.join(out,'before/compatibility/manifest.json'))).poses[id];if(JSON.stringify(old.binding)!==JSON.stringify(p.binding)||old.targetGeometryHash!==p.targetGeometryHash)throw Error('Binding drift '+id);
 report.poses.push({id,targetGeometryHash:p.targetGeometryHash,bindingsUnchanged:true,outsideLongPanelsExact:true,allLayerHashesValid:true});
}
for(const name of ['gemini-r15-crown-left','gemini-r15-crown-right','gemini-r15-central-forelock','gemini-r13-chest-return']){let a=component(await read(path.join(out,'before/parts/front-hair.svg')),name).svg,b=component(await read(path.join(work,'parts/front-hair.svg')),name).svg;const d=s=>s.match(/<path\b[^>]*\bd="([^"]+)"/)[1],opening=s=>s.slice(0,s.indexOf('>')+1);if(d(a)!==d(b)||opening(a)!==opening(b))throw Error('Envelope '+name);report.frontEnvelopes.push({name,envelopeUnchanged:true,registrationUnchanged:true});}
if(sha(await fs.readFile(path.join(out,'author-edit.mjs')))!==manifest.authorScriptHashes['results/R27/gemini/author-edit.mjs'])throw Error('Author script hash');
for(const f of await fs.readdir(out))if(f.endsWith('.png')||f==='author-edit.mjs')report.artifacts[f]=sha(await fs.readFile(path.join(out,f)));
report.inspectionPages=Object.keys(manifest.poses).reduce((a,id,i)=>{(a[Math.floor(i/3)]??=[]).push(id);return a;},[]);
await fs.writeFile(path.join(out,'verification.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({source:report.sourceCharacterSha256,after:report.afterCharacterSha256,changed:report.changed.length,protected:report.protected,poses:report.poses.length,frontEnvelopes:report.frontEnvelopes.length,outsideThreeStandardLayersExact:true}));

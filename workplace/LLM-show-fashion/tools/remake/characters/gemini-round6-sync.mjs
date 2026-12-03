import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,namespace,wrap} from '../../fashion-character.mjs';
import {assertSvgPathCommands} from '../svg-path-commands.mjs';
import {validateCompatibilityManifest} from '../pose-contracts.mjs';
import {geminiRound6TailProvenance} from './gemini-round6-tail.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),base=path.join(root,'ai-workspace/workspace/gemini'),out=path.join(base,'compatibility');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const baseline=JSON.parse(await fs.readFile(path.join(base,'ROUND6_PROTECTED_R38.json'))),manifest=JSON.parse(await fs.readFile(path.join(out,'manifest.json')));
async function protect(){
 for(const [name,v] of Object.entries(baseline.files)){const bytes=await fs.readFile(path.resolve(path.dirname(root),v.currentPath));if(sha(bytes)!==v.sha256)throw new Error('Non-back standard changed '+name);}
 for(const v of baseline.compatibility.filter(v=>!v.mayChange)){const bytes=await fs.readFile(path.join(root,v.currentPath));if(sha(bytes)!==v.sha256)throw new Error('Non-back compatibility changed '+v.currentPath);}
}
await protect();
const standardBytes=await fs.readFile(path.join(base,'parts/back.svg')),standard=strip(standardBytes.toString());
const oldStandard=strip(await fs.readFile(path.resolve(path.dirname(root),baseline.mutableFiles.back.frozenPath),'utf8'));
const oldFullTail=namespace(oldStandard,'gmc-full-back'),newFullTail=namespace(standard,'gmc-full-back'),records=[],panels=[];
async function save(file,svg){
 assertSvgPathCommands(svg,file);const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]),seen=new Set(ids);if(seen.size!==ids.length)throw new Error('DuplicateID '+file);
 for(const m of svg.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!seen.has(m[1]))throw new Error('UnresolvedID '+file);
 await fs.writeFile(file,svg);await sharp(Buffer.from(svg),{density:216}).png().toFile(file.replace(/\.svg$/,'-3x.png'));return {svgSha256:sha(Buffer.from(svg)),bytes:Buffer.byteLength(svg)};
}
let index=0;
for(const [id,pose] of Object.entries(manifest.poses)){
 const file=path.join(out,pose.layers.back),before=await fs.readFile(file);pose.hashes.back=await save(file,wrap(namespace(standard,'gmc-'+id+'-back')));
 const fullFile=path.join(out,id,'full-compatible.svg'),old=await fs.readFile(fullFile,'utf8');if(old.split(oldFullTail).length!==2)throw new Error('Expected one old tail in '+id);
 const updated=old.replace(oldFullTail,newFullTail);await save(fullFile,updated);
 pose.provenance.push({part:'back',iteration:'R38 tail-only follow-up for39',nativeBorrowing:geminiRound6TailProvenance});
 const png=await sharp(Buffer.from(updated),{density:144}).png().toBuffer(),label=Buffer.from(`<svg width="280" height="26"><text x="140" y="19" text-anchor="middle" font-family="Arial" font-size="12">${id} / current tail only</text></svg>`);
 panels.push({input:label,left:index%6*300+10,top:Math.floor(index/6)*520+2},{input:png,left:index%6*300+10,top:Math.floor(index/6)*520+34});
 records.push({pose:id,file:pose.layers.back,before:sha(before),after:pose.hashes.back.svgSha256,otherFullCompositionBytesPreserved:true});index++;
}
for(const name of [...Object.keys(manifest.codeHashes),'gemini-round6-tail.mjs','gemini-round6-sync.mjs','gemini-round6-preview.mjs','gemini-round6-donor.mjs'])manifest.codeHashes[name]=sha(await fs.readFile(new URL(name,import.meta.url)));
manifest.standardLayerHashes.back=sha(standardBytes);manifest.iteration='R38 back-only follow-up for39;complete same-axis native fur body replaces old leaf planes;all non-back outputs byte-protected';
const contracts=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json'))),validation=validateCompatibilityManifest(manifest,contracts);if(!validation.valid)throw new Error(validation.errors.join('\n'));
manifest.validation={...validation,artReview:'No new score. Back-only source/hash/structure check and private visual regressions do not replace independent review.'};
await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
await sharp({create:{width:1800,height:1040,channels:4,background:'#f0ebf4'}}).composite(panels).png().toFile(path.join(out,'twelve-designs.png'));
await protect();await fs.writeFile(path.join(base,'ROUND6_COMPAT_DELTA_20261110.json'),JSON.stringify({sourceRound:38,standardNonBackPreserved:20,compatibilityNonBackPreserved:240,onlyBackChanged:true,targets:records,validation},null,2)+'\n');
console.log('Twelve back-only layers/composites refreshed;all20 standard and240 compatibility non-back SVGs preserved');

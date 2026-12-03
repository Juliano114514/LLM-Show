import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {replaceComponent} from '../../../tools/fashion-brushwork.mjs';
import {validateCompatibilityManifest} from '../../../tools/remake/pose-contracts.mjs';
const root=fileURLToPath(new URL('../../../',import.meta.url)),out=path.dirname(fileURLToPath(import.meta.url)),w=path.join(root,'ai-workspace/workspace/glm');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),read=async f=>fs.readFile(f,'utf8');
const base=JSON.parse(await read(path.join(out,'baseline.json'))),before=JSON.parse(await read(path.join(out,'before/compatibility/manifest.json'))),m=JSON.parse(await read(path.join(w,'compatibility/manifest.json'))),checks=[];
const add=(id,valid)=>checks.push({id,valid});
function normal(s,hasNew){if(hasNew)s=replaceComponent(s,'glm-r27-waist-front-points','');return replaceComponent(replaceComponent(s,'glm-remake-long-zai-ribbon','<g data-component="ribbon"/>'),'glm-remake-waist-chain-and-z-bow','<g data-component="waist"/>');}
function component(s,name){const at=s.indexOf(`data-component="${name}"`),start=s.lastIndexOf('<g',at);let depth=0;for(const t of s.slice(start).matchAll(/<\/?g\b[^>]*>/g)){depth+=t[0].startsWith('</')?-1:1;if(!depth)return s.slice(start,start+t.index+t[0].length);}throw Error(name);}
function ellipses(s){return [...component(s,'glm-remake-waist-chain-and-z-bow').matchAll(/<ellipse\b[^>]*\/>/g)].map(m=>m[0]).join('');}
const pairFiles=['parts/bottom.svg','character.svg','03-costume.svg','body-under-costume.svg',...Object.keys(m.poses).flatMap(id=>['compatibility/'+id+'/parts/bottom.svg','compatibility/'+id+'/full-compatible.svg'])];
for(const f of pairFiles){const old=await read(path.join(out,'before',f)),now=await read(path.join(w,f));add(f+'-outside-waist-identical',normal(old,false)===normal(now,true));add(f+'-original-silver-chain-identical',ellipses(old)===ellipses(now));}
for(const row of base.files){const isProtected=/^anatomy-parts\/|^mannequin|^parts\/(?!bottom(?:\.|-3x))/.test(row.path)||(/^compatibility\/native-body/.test(row.path)&&!/\/(?:parts\/bottom|full-compatible)(?:\.svg|\.png|-3x\.png)$/.test(row.path));if(isProtected)add(row.path+'-protected-hash',sha(await fs.readFile(path.join(w,row.path)))===row.sha256);}
for(const [id,p] of Object.entries(m.poses)){
 add(id+'-binding',JSON.stringify(p.binding)===JSON.stringify(before.poses[id].binding));add(id+'-geometry',p.targetGeometryHash===before.poses[id].targetGeometryHash&&p.targetSvgSha256===before.poses[id].targetSvgSha256);
 add(id+'-provenance',JSON.stringify(p.provenance)===JSON.stringify(before.poses[id].provenance));
 for(const [key,value] of Object.entries(p.hashes)){const f=key.startsWith('anatomy.')?p.anatomy[key.slice(8)]:p.layers[key],b=await fs.readFile(path.join(w,'compatibility',f));add(id+'-'+key+'-hash',sha(b)===value.sha256&&b.length===value.bytes);}
}
for(const key of ['contractVersion','character','nativeHash','contractSha256','nativeRoiRepairVersion','standard','materialSourceAudit','standardArmSources','codeHashes'])add(key+'-metadata-contract',JSON.stringify(m[key])===JSON.stringify(before[key]));
add('signed-R26-review',sha(await fs.readFile(path.join(root,'results/R26/glm/review.json')))===base.reviewSha256);add('signed-R26-feedback',sha(await fs.readFile(path.join(root,'results/R26/glm/feedback.md')))===base.feedbackSha256);
add('current-character-manifest',sha(await fs.readFile(path.join(w,'character.svg')))===m.standardSha256);add('current-character-analysis',JSON.parse(await read(path.join(w,'analysis.json'))).sha256===m.standardSha256);add('export-after',sha(await fs.readFile(path.join(out,'after.svg')))===m.standardSha256);
const top=await read(path.join(w,'parts/bottom.svg'));
for(const name of ['glm-r27-waist-front-points','glm-remake-long-zai-ribbon','glm-r27-waist-z-bow-and-jewels']){const s=component(top,name);add(name+'-basic-paths-only',![...s.matchAll(/\bd="([^"]+)"/g)].some(m=>/[CQASTHV]/i.test(m[1])));add(name+'-one-pixel-strokes',[...s.matchAll(/stroke-width="([^"]+)"/g)].every(m=>m[1]==='1'));}
const validation=validateCompatibilityManifest(m,JSON.parse(await read(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json'))));add('compatibility-contract',validation.valid);
const live=JSON.parse(await read(path.join(root,'ai-workspace/runtime/catalog.json'))),role=live.characters.find(c=>c.id==='glm');
const result={round:'R27',internalRound:87,checks:checks.length,passed:checks.filter(c=>c.valid).length,failures:checks.filter(c=>!c.valid),beforeCharacterSha256:base.characterSha256,afterCharacterSha256:m.standardSha256,changedSemanticLayers:['bottom'],compatiblePoses:12,scriptSha256:sha(await fs.readFile(path.join(out,'author-edit.mjs'))),manifestScriptHashMatches:sha(await fs.readFile(path.join(out,'author-edit.mjs')))===m.authorRevision.sha256,catalogFileUnchanged:sha(await fs.readFile(path.join(root,'ai-workspace/runtime/catalog.json')))===base.catalogSha256,catalogGlmInputUnchanged:role.inputHash===base.previousInputHash,validation};
await fs.writeFile(path.join(out,'verification.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result));if(result.failures.length||!result.manifestScriptHashMatches)process.exitCode=1;

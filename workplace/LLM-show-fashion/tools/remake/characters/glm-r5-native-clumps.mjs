import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const source='qq-show-fashion/fashion/extracted/1043302-421.swf/frames/1.svg';
export async function loadGlmNativeClumps(repo){
 const file=path.join(repo,'LLM-show-fashion/ai-workspace/workspace/glm/r5-native-fur-clumps.json'),bytes=await fs.readFile(file),data=JSON.parse(bytes);
 if(sha(await fs.readFile(path.join(path.dirname(repo),data.source)))!==data.sourceSha256)throw new Error('GLM R5 native fur mother SHA changed');
 return {glyphs:data.glyphs,provenance:{part:'R5 complete original branched fur colour-plane vocabulary',source:data.source,sha256:data.sourceSha256,derivedSource:path.relative(repo,file).replaceAll('\\','/'),derivedSha256:sha(bytes),changes:'Complete original branched closed colour planes, d and stage matrix retained at scale1. Modest local root-to-tip registration inside continuous authored overlapping clump volume, no whole-pelt package or rectangular tile. Used to articulate naturally uneven soft clump ends, not as a path-count acceptance claim.'}};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),repo=path.dirname(root),work=path.join(root,'ai-workspace/workspace/glm'),data=JSON.parse(await fs.readFile(path.join(work,'../mix-catalog/placed-paths.json'),'utf8'))['1043302-421'];
 const indices=[185,215,218,242,245,248,250,254,260,272,279,282,287,295,299,303,306,311,319,327,331];
 const glyphs=indices.map(index=>{const p=data.paths[index];return {index,markup:p.markup,matrix:p.matrix,bounds:p.controlBounds,pathSha256:sha(p.attrs.d)};});
 await fs.writeFile(path.join(work,'r5-native-fur-clumps.json'),JSON.stringify({source,sourceSha256:sha(await fs.readFile(path.join(path.dirname(repo),source))),selection:'Individually selected complete branched colour planes from the lower fur bag; original d/matrix and scale1 retained; no pelt rectangle.',glyphs},null,2)+'\n');
 const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp'),panels=[];
 for(const [i,v] of glyphs.entries()){
  const [x,y,xx,yy]=v.bounds,cx=(x+xx)/2,cy=(y+yy)/2,s='<svg xmlns="http://www.w3.org/2000/svg" width="160" height="180"><text x="80" y="20" text-anchor="middle" font-size="12">native path '+v.index+'</text><g transform="translate(80 100) scale(10) translate('+(-cx)+' '+(-cy)+')"><g transform="matrix('+v.matrix.join(' ')+')">'+v.markup+'</g></g></svg>';
  panels.push({input:await sharp(Buffer.from(s)).png().toBuffer(),left:i%7*160,top:Math.floor(i/7)*180});
 }
 await sharp({create:{width:1120,height:540,channels:4,background:'#eeeaf2'}}).composite(panels).png().toFile(path.join(work,'round5-native-branched-paint-source.png'));
}

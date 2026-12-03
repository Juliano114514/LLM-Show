import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {wrap,strip,namespace} from '../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),repo=path.dirname(root);
const out=path.join(root,'ai-workspace/workspace/research/official-female-catalog');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const manifest=JSON.parse(await fs.readFile(path.join(out,'manifest.json'),'utf8'));
const label=(text,width=280)=>Buffer.from(`<svg width="${width}" height="40"><text x="${width/2}" y="24" text-anchor="middle" font-family="Arial" font-size="13" fill="#493d52">${text}</text></svg>`);
const raw=[],visibility=[];await fs.mkdir(path.join(out,'renders'),{recursive:true});
for(const item of manifest.items.filter(item=>item.status==='parsed')){
 const svg=await fs.readFile(path.join(out,'extracted',item.id+'.swf/frames/1.svg'));
 const png=await sharp(svg,{density:144}).resize(280,452).png().toBuffer();
 const raster=await sharp(png).ensureAlpha().raw().toBuffer({resolveWithObject:true});let nonzeroAlpha=0;
 for(let i=3;i<raster.data.length;i+=4)if(raster.data[i])nonzeroAlpha++;
 visibility.push({id:item.id,item:item.item,layer:item.layer,name:item.name,sourceSha256:item.sha256,firstFrameVisible:nonzeroAlpha>0,nonzeroAlphaPixelsAt2x:nonzeroAlpha,pathElements:(svg.toString('utf8').match(/<path\b/g)||[]).length,gradientElements:(svg.toString('utf8').match(/<(?:linear|radial)Gradient\b/g)||[]).length,coverage:'First exported frame only; no animation/interaction recovery is claimed.'});
 await fs.writeFile(path.join(out,'renders',item.id+'.png'),png);raw.push({...item,png,svg:svg.toString('utf8')});
}
async function sheet(name,entries){
 const panels=[];for(let i=0;i<entries.length;i++){const x=i%5*300,y=Math.floor(i/5)*510;panels.push({input:label(entries[i].id),left:x+10,top:y+2},{input:entries[i].png,left:x+10,top:y+44});}
 await sharp({create:{width:1500,height:Math.ceil(entries.length/5)*510,channels:4,background:'#eeeaf3'}}).composite(panels).png().toFile(path.join(out,name));
}
 const garments=raw.filter(item=>[421,430,442,448].includes(item.layer));
for(let i=0;i<garments.length;i+=20)await sheet('garments-'+(Math.floor(i/20)+1)+'.png',garments.slice(i,i+20));
const assemblies=[];
for(const family of manifest.families){
 const parts=raw.filter(item=>item.item===family.id).sort((a,b)=>a.layer-b.layer);
 // Declared physical layers only. No guessed body, default head, paint edits,
 // or binding corrections are introduced into this research contact sheet.
 const svg=wrap(parts.map(part=>namespace(strip(part.svg),'official-'+part.id)).join(''));
 await fs.writeFile(path.join(out,'renders',family.id+'-declared-layers.svg'),svg);
 const png=await sharp(Buffer.from(svg),{density:144}).resize(280,452).png().toBuffer();
 await fs.writeFile(path.join(out,'renders',family.id+'-declared-layers.png'),png);assemblies.push({id:family.id+' / DECLARED LAYERS',png});
}
await sheet('ten-declared-female-groups.png',assemblies);
await fs.writeFile(path.join(out,'visibility-audit.json'),JSON.stringify({declaredParts:raw.length,visibleFirstFrames:visibility.filter(item=>item.firstFrameVisible).length,emptyFirstFrames:visibility.filter(item=>!item.firstFrameVisible).length,items:visibility},null,2)+'\n');
await fs.writeFile(path.join(out,'README.md'),'# Additional official female Fashion evidence\n\nSource: [Tencent saved catalog](https://imgcache.qq.com/qqshow/v2/js/mk/iteminfo_list.js). The downloaded script is parsed as quoted data, never executed. Female sex/type-1/million-series entries yield ten declared groups and 106 SWFs, all structurally parsed at the Fashion stage dimensions and actually exported by the existing FFDec. See manifest.json for original URLs, layer IDs, names, stage metadata and SHA256.\n\nThe first-frame alpha audit identifies 84 visible and 22 empty frames; see visibility-audit.json. A parsed SWF is not automatically a visible component. The garments/arm contact sheets show raw original frames unchanged. The ten-group sheet is a local numeric-physical-layer assembly of declared source parts only. Missing heads/body regions remain absent; official pose/footwear binding has not been validated for these groups. This is additional research, not ten accepted complete outfits, not a new calibrated native pool, and not an art score. No active/frozen review input has been changed.\n\nVerified material references: 1017290-421 is the real white long skirt (42 paths/37 gradients); 1017290-448 contains the bodice/arms/rose (150 paths/124 gradients). The coordinator initially misread the sheet column and called 430 the white skirt; this was corrected against the actual SVG and alpha audit: 1017290-430 and -442 are empty first frames. 1017384-430 is the visible red tiered long skirt (20 paths/0 gradients); -448 contains its bodice/sleeves/arms (72 paths/6 gradients). Counts do not grade artistic quality: the red skirt demonstrates volume with very few unblurred color planes.\n');
console.log(JSON.stringify({parts:raw.length,visibleFirstFrames:visibility.filter(item=>item.firstFrameVisible).length,rawGarmentArmFrames:garments.length,declaredGroups:assemblies.length,changedReviewCatalog:false}));

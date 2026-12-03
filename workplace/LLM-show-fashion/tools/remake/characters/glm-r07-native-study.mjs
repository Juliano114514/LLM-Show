// GLM-only released R07 native comparison and handoff. No scoring or publication.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const root=fileURLToPath(new URL('../../..',import.meta.url)),repo=path.dirname(root);
const work=path.join(root,'ai-workspace/workspace/glm'),out=path.join(work,'r07'),study=path.join(out,'native-study');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
await fs.mkdir(study,{recursive:true});
const sources=[
 {id:'1001072-442',file:path.resolve(repo,'../qq-show-fashion/fashion/extracted/1001072-442.swf/frames/1.svg'),region:{left:69,top:87,width:16,height:23},geometry:'shape0, placed path0/subpath13; original waist fork at73.147..79.492,92.732..103.29',confirmed:'White short forks converge then separate; unequal face/return widths and exposed light cloth between pressure planes.'},
 {id:'1031454-442',file:path.resolve(repo,'../qq-show-fashion/fashion/extracted/1031454-442.swf/frames/1.svg'),region:{left:44,top:47,width:64,height:66},geometry:'shape0, placed path19/subpath0 is the short dark return; full frame also shows pleated collar, sleeve hem and actual native skin contacts',confirmed:'Neck/collar sits on the shoulders; short sleeve edge has a pale folded lining and adjacent dark cloth; waist returns stay short and selective.'},
 {id:'1017290-421',file:path.join(work,'../research/official-female-catalog/extracted/1017290-421.swf/frames/1.svg'),region:{left:65,top:88,width:43,height:131},geometry:'shape0, placed path10/subpath0 long gradient region; full original skirt retained only as comparison',confirmed:'Long unequal gradient folds fan from the waist and change width at the hem. Rose-print overlay is visible; it is not GLM lace and is not transplanted.'},
];
for(const source of sources){
 const bytes=await fs.readFile(source.file);source.sha256=sha(bytes);
 await sharp(bytes,{density:216}).png().toFile(path.join(study,source.id+'-full.png'));
 const region=Object.fromEntries(Object.entries(source.region).map(([k,v])=>[k,v*6]));
 await sharp(bytes,{density:432}).extract(region).png().toFile(path.join(study,source.id+'-region.png'));
}
const label=(s,w)=>Buffer.from(`<svg width="${w}" height="30"><text x="${w/2}" y="20" text-anchor="middle" font-family="Arial" font-size="13" fill="#403748">${s}</text></svg>`);
const files=[path.join(out,'frozen-character.svg'),path.join(out,'held-before-release/active-character.svg'),path.join(work,'character.svg')];
const labels=['R06 exact frozen','R07 held, unaccepted','R07 after explicit release'];
async function board(file,assets,box=null,scale=3){
 const width=(box?.width||140)*scale,height=(box?.height||226)*scale,pieces=[];
 for(const [i,asset]of assets.entries()){
  let raster=sharp(asset.file,{density:72*scale});
  if(box)raster=raster.extract(Object.fromEntries(Object.entries(box).map(([k,v])=>[k,v*scale])));
  pieces.push({input:label(asset.label,width),left:i*(width+12),top:0},{input:await raster.png().toBuffer(),left:i*(width+12),top:34});
 }
 await sharp({create:{width:assets.length*width+(assets.length-1)*12,height:height+42,channels:4,background:'#f1edf5'}}).composite(pieces).png().toFile(path.join(out,file));
}
await board('combined-full-before-after.png',files.map((file,i)=>({file,label:labels[i]})));
await board('combined-cuff-before-after.png',files.map((file,i)=>({file,label:labels[i]})),{left:43,top:58,width:52,height:40},7);
await board('combined-apron-before-after.png',files.map((file,i)=>({file,label:labels[i]})),{left:26,top:99,width:55,height:112},5);
await board('M2-chest-wrist-before-after.png',['before','after'].map((suffix,i)=>({file:path.join(out,'fixed-M2-'+suffix+'.svg'),label:i?'Released R07 / same target':'R06 fixed M2 / native n2'})),{left:41,top:53,width:65,height:61},6);
const gallery=[];
for(const source of sources){
 const image=await sharp(path.join(study,source.id+'-region.png')).resize(360,570,{fit:'contain',background:'#ded9e4'}).png().toBuffer();
 gallery.push({input:label(source.id+' exact native region',360),left:gallery.length/2*372,top:0},{input:image,left:gallery.length/2*372,top:34});
}
await sharp({create:{width:1104,height:612,channels:4,background:'#f1edf5'}}).composite(gallery).png().toFile(path.join(out,'native-regions.png'));
const evidence=JSON.parse(await fs.readFile(path.join(out,'author-evidence.json')));
evidence.nativeVisualStudy=sources.map(s=>({...s,file:path.relative(root,s.file).replaceAll('\\','/')}));
evidence.artDirection={file:'ai-workspace/state/fashion-art-direction.md',sha256:sha(await fs.readFile(path.join(root,'ai-workspace/state/fashion-art-direction.md')))};
evidence.heldDraft={status:'unaccepted before release; preserved for audit',folder:'held-before-release',characterSha256:sha(await fs.readFile(files[1]))};
evidence.nativeMethod='Visual guides for newly authored short fold geometry, eyelet/thread lobes and apron facing. No new native silhouette, skin, rose print or patch is transplanted; existing previously disclosed GLM material borrowing remains.';
evidence.sourceFiles=[];
for(const name of ['glm.mjs','glm-cloth.mjs','glm-r4-cloth.mjs','glm-compatibility.mjs','glm-r07-previews.mjs','glm-r07-native-study.mjs'])evidence.sourceFiles.push({file:'tools/remake/characters/'+name,sha256:sha(await fs.readFile(path.join(root,'tools/remake/characters',name)))});
for(const [i,item]of evidence.fixedCases.entries())item.beforeAfterSvgBytesIdentical=(await fs.readFile(path.join(out,'fixed-M'+(i+1)+'-before.svg'))).equals(await fs.readFile(path.join(out,'fixed-M'+(i+1)+'-after.svg')));
await fs.writeFile(path.join(out,'author-evidence.json'),JSON.stringify(evidence,null,2)+'\n');
const text=`# GLM Fashion R07 — completed after explicit team release

The earlier R07 draft was unaccepted and held. It is preserved in held-before-release. This handoff covers the combined current source after release, rebuilt and compared against the exact signed R06 freeze (report SHA-256 ${evidence.prior.reportSha256}). No formal sample or score is generated.

## Concrete changes

- GLM-R06-01: preserved the substantive held improvement: one existing framed Z and its caption move (-3,-9) in book-local coordinates onto the exposed standard cover. Native compatible books keep their established emblem layout. Book dimensions, leather, binding, palm shadow, masks and transforms are unchanged.
- GLM-R06-02: glmWristRufflePaint now draws unequal recessed eyelets with offset thread over individual existing cuff lobes; it does not paint over or move skin. glmFrontApron adds two different waist-loaded fork folds, a narrow folded lower facing and three small GLM-style stitched diamond/branch ornaments. The pixel emblem, outer panel silhouette, hanging return and hem registration remain.
- M2.FM5: glmR4BodiceSurface replaces the even broad U band with unequal short converging chest folds immediately above the corset. The same own blouse pattern is used on the standard and all native-compatible tops. No neckline, shoulder, sleeve or corset attachment is displaced.

## Exact native regions actually viewed

${sources.map(s=>`- **${s.id}**: ${s.geometry}. Viewed the original full frame and region x${s.region.left}..${s.region.left+s.region.width}, y${s.region.top}..${s.region.top+s.region.height}. ${s.confirmed} SVG SHA-256 ${s.sha256}.`).join('\n')}

These are cloth visual guides. New curves are authored for GLM; no new native garment silhouette, rose pattern or skin is copied. The full1031454 frame supplies an actual neck/shoulder/sleeve/waist attachment example; the1001072 piece itself has no visible native skin and is used only for fabric pressure. No hair change or newly inspected hair-source claim is made.

## Material and connectivity

White cotton now has short broad pressure faces separated by open light cloth; the cuff has darker eyelet recesses and thin thread edges; the apron has long soft gradients, a narrow folded facing and restrained silver-grey stitching. The black corset remains a distinct darker material and the existing ivory/silver Z remains on charcoal leather. This is not a uniform texture applied over all surfaces.

Garment outlines and existing clip boundaries retain the practical shoulder/neck, sleeve/wrist, chest/corset and waist/skirt attachments. Standard body, bare hands, head, hair, headwear, tail and shoes keep their frozen layer bytes; mannequin 3x pixels identical: ${evidence.mannequinPixelsIdentical}. Standard fingers changes only its existing foreground cuff replay. Native compatible top/bottom paint changes use the same hand parcels, shoulder roots, waist fit, shoe clearance and bindings. All compatible bindings unchanged: ${evidence.compatibilityChanges.every(p=>p.bindingUnchanged)}. Native compatible props, anatomy and bare hands are preserved; no emblem is shifted under a native resting palm.

## Current proof and checks

- [Exact R06 / held R07 / released R07 full set](combined-full-before-after.png)
- [Cuff and book contact](combined-cuff-before-after.png)
- [Apron folds, facing and stitching](combined-apron-before-after.png)
- [Fixed M2 chest/wrist target](M2-chest-wrist-before-after.png)
- [Exact native regions](native-regions.png), original full-frame PNGs in native-study
- Fixed M1/M3 remain identical; M2 retains the exact native n2 inputs and now has revised top/cuff paint. The three additional compatible-body1/8/9 arrangements and face/expression sequence remain author regressions, not a formal sample.

Fresh execution: node tools/remake/build.mjs glm; node tools/remake/characters/glm-compatibility.mjs; glm-r07-previews.mjs; glm-r07-native-study.mjs. Actual changed layers: ${evidence.standardChanges.filter(v=>v.changed).map(v=>v.key).join(', ')}. The exact before composition matches the frozen full PNG pixels: ${evidence.beforeCompositePixelsMatchExactFrozenFull}. All unselected native sources/registrations preserved: ${evidence.authorCases.every(v=>v.unselectedNativePreserved)}. Current PNGs are directly inspected; formal browser freeze and judge review remain with root. Shared runtime, catalog, original native frames, prior results/review/receipt and other roles are not written.

## Remaining

GLM-R06-02 is partially addressed: original ornament density, sleeve detailing and lower ruffle variation are still reduced. GLM-R06-03 tail volume/feather-like white tip and GLM-R06-04 shoulder/palm volume and hair flow remain. No current score or acceptance prediction.
`;
await fs.writeFile(path.join(out,'COMBINED_HANDOFF.md'),text);
const oldHtml=await fs.readFile(path.join(out,'index.html'),'utf8');
await fs.writeFile(path.join(out,'index.html'),oldHtml.replace('<h1>GLM R07 / GLM-R06-01</h1>','<h1>GLM R07 after explicit release</h1><p>Combined native-informed completion: retained Z, folded cuff stitching, short chest/waist pressure forks, apron facing and ornament.</p><img src="combined-full-before-after.png"><img src="combined-cuff-before-after.png"><img src="combined-apron-before-after.png"><img src="M2-chest-wrist-before-after.png"><img src="native-regions.png">'));
console.log(JSON.stringify({role:'glm',round:'R07',nativeSourcesVisuallyConfirmed:sources.map(s=>s.id),combinedHandoff:'ai-workspace/workspace/glm/r07/COMBINED_HANDOFF.md',changedLayers:evidence.standardChanges.filter(v=>v.changed).map(v=>v.key),mannequinPixelsIdentical:evidence.mannequinPixelsIdentical}));

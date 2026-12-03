// Role-local author evidence; no shared inputs, score or formal sample writes.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const root=fileURLToPath(new URL('../../..',import.meta.url)),repo=path.dirname(root);
const work=path.join(root,'ai-workspace/workspace/glm'),out=path.join(work,'r09'),study=path.join(out,'native-study');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
await fs.mkdir(study,{recursive:true});
const sources=[
 {id:'1005072-482',file:path.resolve(repo,'../qq-show-fashion/fashion/extracted/1005072-482.swf/frames/1.svg'),region:{left:43,top:16,width:46,height:56},confirmed:'Black split fringe: root convergence, curved dark valleys and narrow unequal peaks separate identifiable locks. Full frame and fringe/side-tip region visually confirmed.'},
 {id:'1026875-482',file:path.resolve(repo,'../qq-show-fashion/fashion/extracted/1026875-482.swf/frames/1.svg'),region:{left:35,top:14,width:72,height:92},confirmed:'Long side falls: reflected colour follows the same curve as each dark valley, splits/rejoins through the middle and tapers to unequal ends. Full frame and both falls visually confirmed.'},
 {id:'1001072-442',file:path.resolve(repo,'../qq-show-fashion/fashion/extracted/1001072-442.swf/frames/1.svg'),region:{left:52,top:60,width:34,height:50},confirmed:'White waist/chest pressure forks: local short dark faces are separated by open light cloth; no even ring of shading. Shape0 placed path0/subpath13 is the documented waist fork. This cloth-only layer does not prove skin attachment.'},
 {id:'1031454-442',file:path.resolve(repo,'../qq-show-fashion/fashion/extracted/1031454-442.swf/frames/1.svg'),region:{left:43,top:46,width:65,height:67},confirmed:'Actual neck/collar, shoulders, sleeve hems, wrist and waist: pleated pale edging has thickness beside short selective dark returns. Shape0 placed path19/subpath0 is the documented cloth return; native skin is a comparison, not transplanted.'},
 {id:'1017290-421',file:path.join(work,'../research/official-female-catalog/extracted/1017290-421.swf/frames/1.svg'),region:{left:30,top:88,width:104,height:132},confirmed:'Unequal long gravity folds fan from the waist and change width toward the hem. Shape0 placed path10/subpath0 is the documented long gradient. The original rose overlay is visible but is neither GLM lace nor copied into the new paint.'},
];
const title=(s,w)=>Buffer.from(`<svg width="${w}" height="30"><text x="${w/2}" y="20" text-anchor="middle" font-family="Arial" font-size="13" fill="#403748">${s}</text></svg>`);
const gallery=[];
for(const [i,source]of sources.entries()){
 const bytes=await fs.readFile(source.file);source.sha256=sha(bytes);
 await sharp(bytes,{density:216}).png().toFile(path.join(study,source.id+'-full.png'));
 const png=await sharp(bytes,{density:432}).extract(Object.fromEntries(Object.entries(source.region).map(([k,v])=>[k,v*6]))).png().toBuffer();
 await fs.writeFile(path.join(study,source.id+'-region.png'),png);
 gallery.push({input:title(source.id+' exact native',280),left:i*292,top:0},{input:await sharp(png).resize(280,540,{fit:'contain',background:'#e3deea'}).png().toBuffer(),left:i*292,top:34});
}
await sharp({create:{width:1448,height:582,channels:4,background:'#f1edf5'}}).composite(gallery).png().toFile(path.join(out,'native-comparison.png'));
const panels=[];
for(const [i,file]of ['F1-before.svg','F1-after.svg'].entries())panels.push({input:title(i?'R09 / actual current composite':'R08 / exact frozen composite',410),left:i*422,top:0},{input:await sharp(path.join(out,file),{density:720}).extract({left:50*10,top:25*10,width:41*10,height:30*10}).png().toBuffer(),left:i*422,top:34});
await sharp({create:{width:832,height:342,channels:4,background:'#f1edf5'}}).composite(panels).png().toFile(path.join(out,'fringe-before-after.png'));
const headPanels=[];
for(const [i,label]of ['F1','Native face','Face restored','Native expression','Expression restored'].entries())headPanels.push({input:title(label,300),left:i*312,top:0},{input:await sharp(path.join(out,'switch-'+i+'-after.svg'),{density:360}).extract({left:40*5,top:14*5,width:60*5,height:49*5}).png().toBuffer(),left:i*312,top:34});
await sharp({create:{width:1548,height:287,channels:4,background:'#f1edf5'}}).composite(headPanels).png().toFile(path.join(out,'face-expression-head.png'));
const evidence=JSON.parse(await fs.readFile(path.join(out,'author-evidence.json')));
evidence.nativeVisualStudy=sources.map(s=>({...s,file:path.relative(root,s.file).replaceAll('\\','/')}));
evidence.signedNativeMaterialBoard={file:'native-R08-material-board.png',source:'results/R08/glm/browser/07-material.png',sha256:sha(await fs.readFile(path.join(out,'native-R08-material-board.png')))};
evidence.artDirection={file:'ai-workspace/state/fashion-art-direction.md',sha256:sha(await fs.readFile(path.join(root,'ai-workspace/state/fashion-art-direction.md')))};
evidence.fringeMethod='R08 six-lock fringe and 0.22px alpha close preserved. R09 adds three lower-fall sublocks per mother fall, masked inside the original paint and existing selectors; no head registration change.';
evidence.currentFullSvgSha256=sha(await fs.readFile(path.join(work,'character.svg')));
const currentFullPixels=await sharp(path.join(work,'character.svg'),{density:216}).ensureAlpha().raw().toBuffer();
const currentProofPixels=await sharp(path.join(out,'F1-after.svg'),{density:216}).ensureAlpha().raw().toBuffer();
evidence.afterCompositePixelsMatchCurrentFull=currentFullPixels.equals(currentProofPixels);
evidence.afterCompositeComparisonScale=3;
if(!evidence.afterCompositePixelsMatchCurrentFull)throw Error('Current proof/full pixels differ');
evidence.sourceFiles=[];
for(const name of ['glm.mjs','glm-materials.mjs','glm-cloth.mjs','glm-r6-tail.mjs','glm-compatibility.mjs','glm-r09-surfaces.mjs','glm-r09-previews.mjs','glm-r09-native-study.mjs','glm-r09-tail-preview.mjs'])evidence.sourceFiles.push({file:'tools/remake/characters/'+name,sha256:sha(await fs.readFile(path.join(root,'tools/remake/characters',name)))});
for(const [i,item]of evidence.fixedCases.entries()){
 const a=await sharp(path.join(out,'fixed-M'+(i+1)+'-before.svg'),{density:216}).raw().toBuffer();
 const b=await sharp(path.join(out,'fixed-M'+(i+1)+'-after.svg'),{density:216}).raw().toBuffer();
 item.beforeAfterPixelsIdentical=a.equals(b);
}
evidence.validation={build:'node tools/remake/build.mjs glm: exit0',compatibility:'node tools/remake/characters/glm-compatibility.mjs: exit0,12 targets',scope:'author structural/hash/render evidence; no formal sample, scores or acceptance claim'};
evidence.connectivity={tail:'Same exact cubic spine, hip root and apron-overlap mask; subpixel swept guard-fur contour tips added. Back and effect replay the identical new coat.',hair:'Original mother-fall boundaries, masked root regions and rigid transforms unchanged. R08 fringe and eyes preserved.',cloth:'New apron paint stays in existing panel clip; black valleys stay in centre underdress clip. Both travel with shared skirt and target-specific hem fitting.',unchanged:['body/anatomy','neck/collar','shoulder/sleeve roots','sleeve/wrist cuts and cuff replay','chest/corset seam','waist facing/chain','book Z/hand overlap','shoe/ankle transforms']};
await fs.writeFile(path.join(out,'author-evidence.json'),JSON.stringify(evidence,null,2)+'\n');
const text=`# GLM Fashion R09 author handoff

R09 only, after explicit team release. Exact signed R08 report SHA-256: ${evidence.prior.reportSha256}; frozen input ${evidence.prior.inputHash}. All four findings were read in full. Author work addresses GLM-R08-01, GLM-R08-02 and standing HUM-R08-06; GLM-R08-03 remains open. No score, sample, freeze or acceptance is authored.

## Actual named vector changes

1. **Curved round fox-tail coat** — glm-r6-tail.mjs / glmTailLayers, back + effect. The equal wide feather colour planes are removed. A continuous cross-lit rounded coat follows the original cubic spine; a softly irregular black-to-cold-white boundary bends around that volume. Unequal short underfur, long guard fibres and narrow reflected strands follow the same axis. The original hip root/spine and apron overlap mask remain; unequal swept guard-fur tips vary the outer contour by less than0.9 stage pixels. Both layers replay the identical new surface, retaining a single tail. The first cell-mesh attempt had visible grid seams and was rejected; the current SVG uses overlapping curved gradient bands. No raster texture is embedded.

2. **Long-fall sublocks** — glm-r09-surfaces.mjs / glmR09FallSurface, called from glm-materials.mjs. Three darker sublocks per left/right fall replace broad bright portions with distinct valleys, split/rejoined fibres and interrupted narrow peaks. Widths and tips differ. Paint is masked to the actual1026875 source paint and the unchanged GLM selectors; the complete mother-fall boundaries, rigid movements, scalp/root registration and straight-hair identity remain. R08 fringe, mask morphology and visible sleepy eyes are preserved.

3. **Apron and black underdress relief** — glmR09ApronRelief / glmR09DarkSkirt, called from glm-cloth.mjs. The white panel gains a split waist-to-hem valley, a short returned light face and a surface-following geometric sewn loop chain with recessed eyelets. The black centre gains unequal waist-loaded gravity valleys and selective short return light. The dark satin-like narrow reflections differ from the softer white hanging cloth and from hair/fur fibres. These are actual bottom.svg paths, shared with all native target skirts; the pixel emblem, border, ribbon, waist facing/chain and lower ruffle silhouette remain.

## Exact native sources and visually checked regions

${sources.map(s=>`- **${s.id}**: x${s.region.left}..${s.region.left+s.region.width}, y${s.region.top}..${s.region.top+s.region.height}. ${s.confirmed} SVG SHA-256 ${s.sha256}.`).join('\n')}

The seven signed R08 browser boards were opened, including07-material: native1002062-482/402 long dark valleys and roots;1017387-482/402 fringe fibres and separated ends;1012245-482/402 curved lock/valley hierarchy;1043299-421 soft layered shoulder/chest;1023350-421 and1023351-421 neckline/waist/arm edges;1015358-421 gathered waist, short return folds and lower hem. The board is an exact native-composite visual reference, not a newly transplanted component.1005072 and1026875 meet the latest art direction's two suited hair examples.1001072 is a cloth-only pressure guide;1031454's full frame is the practical neck/shoulder/sleeve/wrist/chest/waist attachment guide.1017290's rose overlay is visible but is not GLM lace and is not copied. All new R09 surfaces are authored; prior disclosed mother-fall/native body borrowing remains.

## Connectivity, material and unchanged nearby layers

Changed standard layers: ${evidence.standardChanges.filter(v=>v.changed).map(v=>v.key).join(', ')}.
Unchanged standard layer bytes: ${evidence.standardChanges.filter(v=>!v.changed).map(v=>v.key).join(', ')}.
Independent mannequin pixels identical to exact R08: ${evidence.mannequinPixelsIdentical}.
All twelve compatible target bindings unchanged: ${evidence.compatibilityChanges.every(v=>v.bindingUnchanged)}.

No shoulder, neck, sleeve, wrist, palm, chest or waist joint is reshaped. Short material relief begins below existing waist seams; cuff/hand/book contact, central bookZ, raised index gesture and crossed-foot placement are protected. Back/effect replay the same revised contour, root/spine and existing mask, so no second tail or new occlusion layer is introduced. Current normal-size and close images check tail against skirt edge and both shoes. Compatibility is rebuilt from the current role source; no master catalog or shared runtime is written.

## Before/after and regression evidence

- [Exact frozen R08/current R09 full](F1-before-after.png) and [normal140x226](normal-size-before-after.png).
- [Tail6x](tail-before-after.png), [long hair7x](hair-before-after.png), [skirt5x](skirt-before-after.png), [apron5x](apron-before-after.png).
- [Exact native study](native-comparison.png), with source/region images in native-study.
- [Actual head/face/expression restoration](face-expression-head.png) and [book/cuff contact](face-expression-contact.png).
- Fixed R08 M1 bottom, M2 top+hands, M3 shoes: fixed-M1/2/3-before-after.png. M2 and M3 retain identical rendered pixels: ${evidence.fixedCases.slice(1).every(v=>v.beforeAfterPixelsIdentical)}. M1 carries the new skirt paint on the exact same native waist/hand/feet arrangement.
- Earlier R07 top/hair/shoes cases: prior-fixed-0/1/2-before-after.png. Additional full compatible body1/8/9 arrangements: compatible-native-body-1/8/9-before-after.png.

Exact frozen before composite matches the frozen full pixels: ${evidence.beforeCompositePixelsMatchExactFrozenFull}. Current after composite matches current full pixels: ${evidence.afterCompositePixelsMatchCurrentFull}. Signed old layer references verified: ${evidence.recordedLayersVerified}. All author-case unselected native sources/transforms preserved: ${evidence.authorCases.every(v=>v.unselectedNativePreserved)}. See author-evidence.json and frozen-input-integrity.json for paths/hashes and exact selected layers.

Fresh execution: node tools/remake/build.mjs glm; node tools/remake/characters/glm-compatibility.mjs; glm-r09-previews.mjs; glm-r09-native-study.mjs. Current SVG/PNG proof is direct author inspection, not formal browser acceptance. Root owns formal freeze/review and independently locked R09 sampling.

## Remaining mapped locations

- GLM-R08-01: tail outer silhouette tufts and the white boundary around x113..137,y174..205 still need independent verification; the new swept contour tips may still need finer directional branching in a later round.
- GLM-R08-02: dense cuff lace x44..58,y61..70 and x66..76,y82..91; repeated lower ruffle around y202..214; side-return drape x84..108,y125..180 remain simplified. New apron stitch relief does not claim full reference lace restoration.
- GLM-R08-03: bare book palm/thumb root and shoulder/clavicle volume remain unchanged, x58..77,y85..98 and x57..79,y53..68.
- HUM-R08-06: rear crown shell, outermost loose strands and large sleeve highlight faces remain future checks. New lower-fall locks/central skirt valleys require judge verification at normal and6x sizes.

Earlier R08 proof and report are read-only. Active-before source copies record the unaccepted starting draft; the evidence uses exact frozen R08 as its before, not that draft. No other role, shared catalog/runtime, tests, prior result or formal review was edited.
`;
await fs.writeFile(path.join(out,'AUTHOR_HANDOFF.md'),text);
const html=await fs.readFile(path.join(out,'index.html'),'utf8');
await fs.writeFile(path.join(out,'index.html'),html.replace('</body>','<h2>Tail and cloth relief</h2><img style="max-width:100%" src="tail-before-after.png"><img style="max-width:100%" src="skirt-before-after.png"><h2>Signed R08 native composite / current native study</h2><img style="max-width:100%" src="native-R08-material-board.png"><h2>Face restoration / exact native regions</h2><img style="max-width:100%" src="face-expression-head.png"><img style="max-width:100%" src="native-comparison.png"></body>'));
console.log(JSON.stringify({role:'glm',round:'R09',changedLayers:evidence.standardChanges.filter(v=>v.changed).map(v=>v.key),handoff:'ai-workspace/workspace/glm/r09/AUTHOR_HANDOFF.md',mannequinPixelsIdentical:evidence.mannequinPixelsIdentical}));

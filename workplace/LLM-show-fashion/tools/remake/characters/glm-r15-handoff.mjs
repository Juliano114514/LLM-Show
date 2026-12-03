// Role-local R15 delivery, derived from actual final proof and build results.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../..',import.meta.url));
const work=path.join(root,'ai-workspace/workspace/glm'),out=path.join(work,'r15');
const read=f=>fs.readFile(f),json=async f=>JSON.parse(await read(f));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const e=await json(path.join(out,'author-evidence.json'));
const start=await json(path.join(out,'start-state.json'));
const integrity=await json(path.join(out,'frozen-input-integrity.json'));
const validation=await json(path.join(out,'validation.json'));
const manifest=await json(path.join(work,'compatibility/manifest.json'));
const study=await json(path.join(out,'native-study-sources.json'));
const construction=await json(path.join(out,'protected-construction.json'));
if(!construction.hairSourceOnlyPaintCallAndImportChanged||!construction.clothSourceOnlyPaintCallsAndImportChanged)throw Error('Unexpected original construction change');
if(!start.active.every(v=>v.identical))throw Error('Active baseline mismatch');
if(!e.beforeCompositePixelsMatchExactFrozenFull||!e.afterCompositePixelsMatchCurrentFull)throw Error('Full/composite proof mismatch');
if(!e.mannequinPixelsIdentical||e.anatomyChanges.some(v=>v.changed))throw Error('Accepted anatomy changed');
if(e.compatibilityChanges.some(v=>!v.bindingUnchanged)||e.compatibleAnatomyPreserved.some(v=>!v.allTargetAnatomyBytesIdentical))throw Error('Accepted target changed');
if(!e.authorCases.every(v=>v.unselectedNativePreserved)||!integrity.frozenInputs.every(v=>v.unchanged))throw Error('Native/frozen input changed');
if(validation.standardBuild.exitCode!==0||validation.compatibilityBuild.exitCode!==0)throw Error('Required build incomplete');
const finalHash=sha(await read(path.join(work,'character.svg')));
if(manifest.standardSha256!==finalHash)throw Error('Final standard/compatibility mismatch');
const changedSources=[];
for(const name of await fs.readdir(path.join(root,'tools/remake/characters'))){
 if(!/^glm.*\.mjs$/.test(name))continue;
 const after=sha(await read(path.join(root,'tools/remake/characters',name))),before=start.sources[name]||null;
 if(after!==before)changedSources.push({file:'tools/remake/characters/'+name,beforeSha256:before,afterSha256:after});
}
await fs.writeFile(path.join(out,'source-scope.json'),JSON.stringify({changedSources,generatedRoot:'ai-workspace/workspace/glm',earlierResultsWritten:false,sharedRuntimeCatalogToolingWritten:false},null,2)+'\n');
const changed=e.standardChanges.filter(v=>v.changed).map(v=>v.key),unchanged=e.standardChanges.filter(v=>!v.changed).map(v=>v.key);
const fixed=[];
for(const item of e.fixedCases){
 const name=item.file.replace('-before-after.png','');
 fixed.push({...item,layerMarkupIdentical:(await read(path.join(out,name+'-before.svg'))).equals(await read(path.join(out,name+'-after.svg')))});
}
const nativeNotes=study.hairClothing.map(v=>`- ${v.id}: crop [${v.region.left},${v.region.top},${v.region.width},${v.region.height}], source SHA-256 ${v.sha256}.`).join('\n');
const text=`# GLM Fashion R15 author handoff

R15 follows explicit team release. Complete signed R14 review, written feedback, all current findings/dimensions/cases, all seven browser boards and latest fashion-art-direction.md were read. This is author regression evidence, with no score or formal sampling. The formal next sample stays independently locked by the judge.

Signed report SHA-256 ${e.prior.reportSha256}; written feedback SHA-256 ${e.prior.feedbackSha256}. Exact frozen round74 input ${e.prior.inputHash}, seed ${e.prior.seed}. Frozen full SHA-256 ${e.prior.frozenFullSvgSha256}; final draft full SHA-256 ${finalHash}. All 14 active part SVGs matched frozen R14 before work. F1-before.svg and F1-after.svg recompose actual exported layers and match the respective exact full SVG pixels. frozen-character.svg and draft-character.svg retain exact full bytes. Build-generated generic before.svg is not the baseline.

## Selected high priority defect and actual vector changes

R14-GLM-01 / HUM-R08-06 P1: long black reflections remain near equal width/spacing, and broad cloth valleys repeat locally. Both applicable hair and clothing regions receive actual vector changes.

1. **glmR15FallPaint** in glm-r15-surfaces.mjs, wired by glm-materials.mjs: replaces the R14 long-fall paint stack instead of adding more light lines over it. Each of the five original mother-lock centre curves carries a dark receiving face, 23–39 unevenly spaced tapered root-linked fibres, one differently placed short convex peak group and a smaller subsidiary group. Peak lengths, offsets, widths and density differ between locks and between sides. The old long fine reflection stack is removed from these falls. Root convergence and separation follow the actual retained lock tangents. The same six accepted rigid mother-fall placements, selectors and source alpha remain. No new source geometry or native outline is transplanted.
2. **glmR15ApronReturns** in glm-cloth.mjs: replaces the two R14 return folds with a bent broad receiving face following waist load, a short upper fork, a longer released lower fold and a small lower return. These interrupt the broad light field at different heights/widths. The apron pattern/clip, established S folds, waist compression, hand shadow, hem, original geometric stitch vocabulary and pixel emblem stay in their prior order. No parallel decorative stripes are added as a substitute for volume.
3. **glmR15DarkSkirtReturns**: the left and right fitted dark panels gain short curved dark valleys and selective light return faces inside their existing per-panel clips. This makes the local cloth turn rather than a uniform curtain. Existing target lower-body pattern fitting, knee/hip pressure paint and hem-clearance alterations continue to move the entire component. The new paint neither relocates a seam nor alters the waist or shoe clearance.

## Native sources and regions visually confirmed

R14 signed 07-material was visually opened: 1017387-482/402 short brown fringe/root hierarchy, 1028247-482/402 long light-brown waves and 1005072-482/402 black side-part lock peaks; 1001072-442 chest/waist pressure, 1018139-421 layered white edges, 1043303-421 shawl diagonal returns, 1015358-421 black skirt valleys and 1043299-421 fringe/material contrast. Native 1001004-476 and 1001634-476 ear attachments are preserved. Signed source paths/physical IDs/SHA are in report materialRegionSourceTraces and the replay ledgers.

Exact additional source crops opened this round:

- **1005072-482**: scalp/side-part to pointed ends; uneven narrow peaks and dark valleys follow each same curved lock.
- **1026875-482**: complete long side falls and converging roots; convex reflections and inner returns split/rejoin through the actual lock. This existing mother-fall boundary remains the geometry source, not a newly substituted hairstyle.
- **1001072-442**: white waist/chest pressure forks and side returns, broad open light cloth between short dark pressure planes. This isolated cloth layer does not establish skin connectivity.
- **1031454-442**: actual neck/collar, shoulder, chest curve, sleeve hem/wrist and waist contact. Pale edging has thickness; selective dark folds return into the load points. No skin geometry copied.
- **1017290-421**: waist-to-hem gravity fan, changing long valley widths and selective lower returns. Its rose pattern is not copied.
- **1018139-421**: compressed waist gathers, staggered layer edges and darker inner returns. The short-skirt silhouette is not substituted.

Exact crop boxes and source hashes (stage x/y/width/height):
${nativeNotes}

Native 1/8/9 shoulder/palm/foot relations were inspected on signed 03; current standard and compatible body drawings retain them and the accepted R14 book-palm/shoulder repair. The matching original JPG/F1/APose comparison on 02 confirms sleepy half-open eyes/closed mouth, book Z, black-white identity and the retained pose. Hidden side/back details are not inferred as confirmed defects.

## Material, connectivity and protected neighbours

Changed standard layers: ${changed.join(', ')}. Byte-identical standard layers: ${unchanged.join(', ')}.

Hair remains matte charcoal with local narrow reflected groups, distinct from the broader cloth folded light planes. Native mother-fall source alpha/selectors and rigid placements remain, while interior opacity coverage can change; exact alpha deltas are reported below rather than assumed absent. Neck/collar and temple/face ordering, shoulder roots, chest/waist anchors, elbow/sleeve pressure, cuff/wrist and palm/book pressure use unchanged geometry. Frontal book sleeve replay, naked palm and fingers are unchanged. All seven independent anatomy parts and rendered mannequin are identical. Tail back/effect, ears/headwear/bells, face/features, top/sleeves, prop/book Z, foreground cuff/hands and shoes remain byte-identical. Original waistband/chain, apron emblem, stitched borders and returned white panel are retained; lower hem clearance and all target binding/geometry registrations are preserved. protected-construction.json verifies that reversing only the declared paint-call/import substitutions reproduces the exact starting hair and cloth source hashes.

All ${e.compatibilityChanges.length} compatible target arrangements were rebuilt with the role-only builder. Every target anatomy and binding matches R14. Nonselected native layers retain exact source hashes/transforms in every replay. Current fixed R14 cases use actual targets native-body-3 top, native-body-1 top+hands, native-body-4 top+bottom. Previous round73 cases are causal regressions only, not a new formal sample. Native-body-1/8/9 full compatible views and five face/expression swap/restore views are included.

Fixed-case exact markup status: ${JSON.stringify(fixed)}.
6× pixel evidence: ${JSON.stringify(e.pixelEvidence)}.

Screen-space regions can overlap overlying hair or cloth; a changed pixel in the book/sleeve or tail box does not mean the unchanged book/sleeve or tail vector was edited. Layer hashes establish the protected neighbours. Signed layer records verified: ${e.recordedLayersVerified}. All recorded frozen inputs, signed boards, report, feedback and browser ledger remain unchanged.

## Verification and remaining issues

Completed: node tools/remake/build.mjs glm; node tools/remake/characters/glm-compatibility.mjs. Exit codes are in validation.json. Current direct vector renders at normal size and 6×, exact frozen/draft full/composite equality, case source hashes, layer/anatomy/binding equality and original input integrity are in author-evidence.json and frozen-input-integrity.json. No tests added or run, no shared runtime/catalog/tooling edited, no other role changed, no publication or formal scoring.

R14-GLM-01 / HUM-R08-06: new hair peak hierarchy, apron receiving face and dark cloth returns require independent next-round verification. Some outer loose hair remains broad; fringe micropeaks and sleeves can still look regular. Broad tail cylinder and pale-tip clump grouping are retained residuals, with no tail repair claimed this round.

R14-GLM-02: original JPG dense sleeve/chest microtrim, some secondary accessories and small layered edges remain simplified. Keep verified counts/proportions and avoid guessing occluded back details.

R14-GLM-03: independent body retained intentionally; local chest/hip/palm flatness and long uniform leg-skin returns remain for future verification. Full wardrobe combinations and animation were not traversed.

Proof entry: index.html. Exact full bytes: frozen-character.svg / draft-character.svg. Full recompositions: F1-before.svg / F1-after.svg. Normal, hair, apron, skirt, book/cuffs/hem, mannequin, fixed cases, prior cases, native studies and switch views are linked from the entry page.
`;
await fs.writeFile(path.join(out,'AUTHOR_HANDOFF.md'),text);
const proofFiles=['normal-size-before-after.png','F1-before-after.png','hair-before-after.png','hair-layers-before-after.png','apron-before-after.png','skirt-before-after.png','book-contact-before-after.png','cuffs-before-after.png','hem-before-after.png','anatomy-before-after.png','fixed-M1-before-after.png','fixed-M2-before-after.png','fixed-M3-before-after.png','prior-fixed-0-before-after.png','prior-fixed-1-before-after.png','prior-fixed-2-before-after.png','face-expression-heads.png','face-expression-contact.png','native-comparison.png'];
proofFiles.push('fixed-M1-attachments-before-after.png','fixed-M2-attachments-before-after.png','fixed-M3-attachments-before-after.png','compatible-native-body-1-before-after.png','compatible-native-body-8-before-after.png','compatible-native-body-9-before-after.png','returned-panel-before-after.png','tail-before-after.png');
for(const f of proofFiles)await fs.access(path.join(out,f));
await fs.writeFile(path.join(out,'index.html'),`<!doctype html><html lang="en"><meta charset="utf-8"><title>GLM R15 author handoff</title><style>body{font:16px Arial;background:#eeeaf2;color:#302c39;margin:24px}img{max-width:100%;height:auto}figure{margin:28px 0}a{color:#524382}</style><h1>GLM R15 author draft</h1><p>Exact signed R14 frozen artwork / actual R15 vector draft. Author regression only; no formal score or new sample.</p><p><a href="AUTHOR_HANDOFF.md">Author handoff</a> · <a href="author-evidence.json">Evidence ledger</a> · <a href="frozen-input-integrity.json">Frozen integrity</a> · <a href="source-scope.json">Source scope</a> · <a href="validation.json">Build results</a> · <a href="frozen-character.svg">Exact before SVG</a> · <a href="draft-character.svg">Exact after SVG</a></p>${proofFiles.map(f=>`<figure><figcaption><a href="${f}">${f}</a></figcaption><img src="${f}" loading="lazy"></figure>`).join('')}</html>`);
console.log(JSON.stringify({finalHash,changedLayers:changed,changedSources:changedSources.map(v=>v.file),fixed,output:out}));

// GLM-only author delivery; no formal review or sample writes.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../..',import.meta.url));
const work=path.join(root,'ai-workspace/workspace/glm'),out=path.join(work,'r14');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const read=async f=>fs.readFile(f),json=async f=>JSON.parse(await read(f));
const e=await json(path.join(out,'author-evidence.json'));
const start=await json(path.join(out,'start-state.json'));
const integrity=await json(path.join(out,'frozen-input-integrity.json'));
const validation=await json(path.join(out,'validation.json'));
const study=await json(path.join(out,'native-study-sources.json'));
const manifest=await json(path.join(work,'compatibility/manifest.json'));
if(!start.active.every(v=>v.identical))throw Error('Active source did not begin at frozen R13');
if(!e.beforeCompositePixelsMatchExactFrozenFull||!e.afterCompositePixelsMatchCurrentFull)throw Error('Proof/full mismatch');
if(!e.mannequinPixelsIdentical||e.anatomyChanges.some(v=>v.changed))throw Error('Accepted anatomy changed');
if(e.compatibilityChanges.some(v=>!v.bindingUnchanged)||e.compatibleAnatomyPreserved.some(v=>!v.allTargetAnatomyBytesIdentical))throw Error('Native target changed');
if(!e.authorCases.every(v=>v.unselectedNativePreserved)||!integrity.frozenInputs.every(v=>v.unchanged))throw Error('Frozen/native input changed');
if(validation.standardBuild.exitCode!==0||validation.compatibilityBuild.exitCode!==0)throw Error('Required builds incomplete');
const fullHash=sha(await read(path.join(work,'character.svg')));
if(manifest.standardSha256!==fullHash)throw Error('Compatibility manifest does not reference final standard');
const sources=[];
for(const f of await fs.readdir(path.join(root,'tools/remake/characters'))){
 if(!/^glm.*\.mjs$/.test(f))continue;
 const after=sha(await read(path.join(root,'tools/remake/characters',f))),before=start.sources[f]||null;
 if(after!==before)sources.push({file:'tools/remake/characters/'+f,beforeSha256:before,afterSha256:after});
}
const scope={kind:'R14 role-only source scope relative to start-state',changedSources:sources,allowedSourcesOnly:sources.every(v=>/^tools\/remake\/characters\/glm.*\.mjs$/.test(v.file)),generatedRoot:'ai-workspace/workspace/glm',priorResultsWritten:false,sharedRuntimeCatalogToolingWritten:false};
await fs.writeFile(path.join(out,'source-scope.json'),JSON.stringify(scope,null,2)+'\n');
const unchanged=e.standardChanges.filter(v=>!v.changed).map(v=>v.key),changed=e.standardChanges.filter(v=>v.changed).map(v=>v.key);
const fixed=[];
for(const item of e.fixedCases){
 const name=item.file.replace('-before-after.png','');
 const before=await read(path.join(out,name+'-before.svg')),after=await read(path.join(out,name+'-after.svg'));
 fixed.push({...item,layerMarkupIdentical:before.equals(after)});
}
const nativeNotes=study.hairClothing.map(v=>`- **${v.id}**: stage x${v.region.left}..${v.region.left+v.region.width}, y${v.region.top}..${v.region.top+v.region.height}; ${v.confirmed} Source SHA-256 ${v.sha256}.`).join('\n');
const text=`# GLM Fashion R14 author handoff

R14 only, after explicit team release and confirmed full prior receipts. The complete signed R13 report and written feedback, current art direction, all three cases/dimensions/findings and all seven matching browser boards were read. Report SHA-256 ${e.prior.reportSha256}; feedback SHA-256 ${e.prior.feedbackSha256}. Previous independent verdict passed every gate; no new scores or formal sample are created.

Before is the exact round73 frozen input ${e.prior.inputHash}, seed ${e.prior.seed}, full SVG SHA-256 ${e.prior.frozenFullSvgSha256}. All 14 active part SVGs matched that input at the start. F1-before.svg recomposes signed frozen layers and matches the frozen full pixels; F1-after.svg recomposes final current exported parts and matches current full pixels. frozen-character.svg/draft-character.svg retain exact full bytes. Generic build before.svg is not used as the baseline.

## Priority and concrete vector changes

**HUM-R08-06 P1 / GLM-R13-01**: some long hair peaks remain regular and the white skirt/side-return fields lack the JPG's loaded folds and dense small edges. R14 concentrates on those remaining regions and retains the accepted R13 tail/sleeve improvement and validated anatomy.

- **glmR14FallPaint, glm-r14-surfaces.mjs / glm-materials.mjs**: each of the five actual rooted centre-lines in each of six accepted mother-fall placements gains a daughter-lock receiving shadow. The offset separates around a different bend position for each lock/side, then rejoins; it is not a set of parallel full-length stripes. Twelve tapered reflected fibres have different start/end windows for each lock, plus seven finer root fibres. R13 base paint, native alpha/selector boundaries and every rigid translation/rotation remain. The accepted fringe boundary and face are unchanged; visible temple interior paint is refined below.
- **glmR14RearShell / glm-materials.mjs**: four explicit root-to-temple/rear-fall locks with uneven fine fibres develop the formerly broad, plain native1026875-402 shell. All new paint is masked to its exact existing alpha. The source crown/face clearance is preserved. The isolated proof showed that much of this shell is hidden in F1, so glmR14TempleFibres also adds three rooted returns and tapered peak fibres on the visible temple band. Those use the accepted R08 fringe output as their exact alpha, including its subpixel slit closing. Fringe tip shape, eye clearance and head registration are retained. The native402 source itself is mostly a flat boundary shell, not a claimed fine-hair texture reference; actual strand hierarchy comes from visually inspected1005072/1026875 front-hair examples.
- **glmR14ApronReturns / glm-cloth.mjs**: two differently sized waist/gravity-loaded valleys, short light returns and a small fork vary the broad white apron field. The new paint stays inside its prior clip and before the accepted hand shadow, frame, embroidery and hem. Existing S folds, inset lace, pixel emblem and waist registration remain.
- **glmR14ReturnedCloth / glm-cloth.mjs / glm.mjs**: the hanging white overpanel gains a short waist-loaded fold and a longer lower return, with a thin two-face stitched rail and 31 small unequal diamond motifs. These motifs and edge rails follow the actual panel's two curved outer-edge segments. Its upper controls receive the same per-target rightPull as the actual silhouette; the existing lower alteration/hem-clearance path moves the entire panel and detail together. This is the original JPG's small geometric border vocabulary, not copied native rose print or a replacement garment. Original outline, turned tip and ribbon/lettering layers remain.

No R14 change to tail, standard or compatible sleeves/cuffs, body/palm geometry, face/features, ears/headwear/bells, bookZ/grip, shoe registration or target anatomy. R13 tail broad-core residual remains open; this round does not claim another tail repair.

## Exact native examples and observed regions

On signed R13 07-material:1005072-482/402 black side-part roots/curved peaks,1014947-482/402 light straight root-to-tip separation,1014731-482/402 curved multi-lock hierarchy;1001072-442 white chest/waist forks,1018252-421 purple layer returns,1023350-421 black upper edges,1015358-421 black skirt valleys and1043303-421 diagonal cloth turns were visually inspected.1001004-476 /1001634-476 ear roots and actual native face/neck layers remain. Exact physical IDs/paths/SHA are in signed materialRegionSourceTraces and author replay ledgers.

Additional exact source crops were rendered and visually inspected this round:

${nativeNotes}

1005072 and1026875 front-hair are the two detailed hair guides: narrow reflected peaks follow the same curve as dark valleys and converge toward the same root.1031454 visibly provides neck/collar, shoulder, chest, sleeve hem/wrist and waist contact with selective short returned faces;1001072 is cloth-only and does not establish a skin attachment.1017290 supplies long gravity/value planes, not its rose motif;1018139 supplies layered edges/dark returns.1043302/1043299 fur guides are retained in the study for comparison with the unchanged tail; bag/strap geometry is not used. The original JPG was opened at full resolution: hanging white panel diamond rail and layered facings, unequal long apron folds, sleeve pressure and chest edging were observed. BookZ, sleepy custom face and actual accepted silhouette remain the design constraints.

## Connectivity, material and protected neighbours

Changed standard layers: ${changed.join(', ')}.
Byte-identical standard layers: ${unchanged.join(', ')}.
All seven anatomy part SVGs and independent mannequin pixels are identical to R13. Standard hands/fingers, book and fore-edge pressure, raised chin gesture and crossed-leg geometry are unchanged. Existing torso/shoulder short planes and compact palm/thumb-root repair are protected; GLM-R13-02 remains residual.

Neck/collar, shoulder/sleeve head, chest/corset, elbow/wrist/cuff and waist-chain registrations remain. Complete top and foreground sleeve/cuff exports are byte-identical. New hair stays in the original cap/mother-fall alpha and selectors; it does not cover previously bare joints. New skirt paint follows the original waist scale, hip/knee load, rightPull, lower alteration and toe clearance. The panel's physical turned edge is retained and its new sewn rail sits inside that pattern. Metal bell peaks remain distinct from soft cloth faces and rooted hair fibres.

All 12 compatible target bindings and native anatomy sets unchanged. Every unselected native source/hash/transform in author replay preserved. Full 6x material changes: ${e.pixelEvidence.full.changedPixels} changed colour/alpha pixels; ${e.pixelEvidence.full.changedAlphaPixels} changed-alpha pixels, maximum delta ${e.pixelEvidence.full.maxAlphaDelta}/255; new covered=${e.pixelEvidence.full.newCoveredPixels}, lost covered=${e.pixelEvidence.full.lostCoveredPixels}. Masked paint changes alpha on existing antialiased coverage; exact alpha equality is not claimed. Screen-region measurements in author-evidence.json overlap hair/panel paint: changes in book-sleeve or tail boxes do not mean those protected layers changed. Layer hashes are the component-level evidence. These measurements are not scores.

## Fixed cases, exact proof and validation

${fixed.map(v=>`- **${v.caseId}**: ${v.file}; full layer markup identical=${v.layerMarkupIdentical}.`).join('\n')}

R13 M1 bottom/native6 shows new white panel/apron material at the original transparent top/waist, native black side-part hair, hands and shoes. M2 front+back hair/native2 shows new rooted hair while native face/ears/neck, earrings and black clothing remain. M3 top+hands/native5 protects the accepted original arm/cuff/waist behaviour. R12 prior headwear/native6, top+hands/native3 and top/native7 are replayed; native1/8/9 full compatible arrangements and independent face/expression substitution/restoration are retained. These fixed-case author regressions do not select the next formal sample.

- [Normal size](normal-size-before-after.png), [F1](F1-before-after.png), [long hair6x](hair-before-after.png), [rear shell6x](rear-shell-before-after.png), [isolated hair layers6x](hair-layers-before-after.png).
- [White apron6x](apron-before-after.png), [hanging panel6x](returned-panel-before-after.png), [skirt](skirt-before-after.png), [hem](hem-before-after.png).
- [Unchanged book/cuff contact](book-contact-before-after.png), [independent body](anatomy-before-after.png), [face/expression heads](face-expression-heads.png), [nearby switch contacts](face-expression-contact.png).
- [M1 waist/panel6x](fixed-M1-attachments-before-after.png), [M2 hair/neck6x](fixed-M2-attachments-before-after.png), [M3 sleeve/wrist6x](fixed-M3-attachments-before-after.png), [native source guides](native-comparison.png).

Required node tools/remake/build.mjs glm exited0; existing role-only node tools/remake/characters/glm-compatibility.mjs exited0, all 12 targets. Final manifest references current full SHA-256 ${fullHash}. No tests added/run, no scoring. All ${e.recordedLayersVerified} signed layer records, seven signed board hashes, report, feedback, browser ledger and all recorded frozen inputs remain unchanged. validation.json, frozen-input-integrity.json and source-scope.json record outputs and exact scope. Only glm*.mjs and GLM-local generated draft/evidence were written.

## Remaining locations

- **HUM-R08-06 / GLM-R13-01**: independently verify daughter-lock roots/peak rhythm at x39..101,y26..138, rear shell at x54..84,y22..66, apron at x29..75,y116..203 and hanging return at x76..113,y108..181. Outer long loose strands remain broad; original JPG chest edging, some sleeve microtrim and portions of dark underdress/white panel still need density/material comparison. Tail core and some white-tip clump regularity remain unchanged after R13's verified partial improvement.
- **GLM-R13-02**: palm-belly thickness/thumb-root short return, chest/hip soft volume and long-leg inner shadows remain future verification work. Current wrist length, shoulder/palm repair, sleepy identity and book pose are preserved exactly.
- Hidden back occlusion, other wardrobe combinations and animation remain outside this author regression. Preserve black hair silhouette, ears/bells, Z book and waist/pixel emblems.
`;
await fs.writeFile(path.join(out,'AUTHOR_HANDOFF.md'),text);
const boards=['normal-size','F1','hair','hair-layers','rear-shell','apron','returned-panel','skirt','book-contact','anatomy','fixed-M1','fixed-M1-attachments','fixed-M2','fixed-M2-attachments','fixed-M3','fixed-M3-attachments','prior-fixed-0','prior-fixed-1','prior-fixed-2'];
await fs.writeFile(path.join(out,'index.html'),'<!doctype html><html lang="en"><meta charset="utf-8"><title>GLM R14 author proof</title><body style="background:#eeeaf2;color:#302b3b;font:16px Arial"><h1>GLM R14 author draft</h1><p>Exact frozen R13 before / actual exported R14 after. No formal score.</p><p><a href="AUTHOR_HANDOFF.md">R14 handoff</a> · <a href="author-evidence.json">Layer and integrity evidence</a></p>'+boards.map(v=>'<figure><figcaption>'+v+'</figcaption><img style="max-width:100%" src="'+v+'-before-after.png"></figure>').join('')+'<img style="max-width:100%" src="face-expression-heads.png"><img style="max-width:100%" src="native-comparison.png"></body></html>');
console.log(JSON.stringify({output:out,changedLayers:changed,unchangedLayers:unchanged,sourceCount:sources.length,fullHash,fixedCases:fixed}));

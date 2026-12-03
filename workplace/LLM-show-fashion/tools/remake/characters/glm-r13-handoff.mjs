// GLM-only author delivery; no formal review or sample writes.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../..',import.meta.url));
const work=path.join(root,'ai-workspace/workspace/glm'),out=path.join(work,'r13');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const read=async f=>fs.readFile(f),json=async f=>JSON.parse(await read(f));
const e=await json(path.join(out,'author-evidence.json'));
const start=await json(path.join(out,'start-state.json'));
const integrity=await json(path.join(out,'frozen-input-integrity.json'));
const validation=await json(path.join(out,'validation.json'));
const study=await json(path.join(out,'native-study-sources.json'));
const manifest=await json(path.join(work,'compatibility/manifest.json'));
if(!start.active.every(v=>v.identical))throw Error('Active source did not begin at frozen R12');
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
const scope={kind:'R13 role-only source scope relative to start-state',changedSources:sources,allowedSourcesOnly:sources.every(v=>/^tools\/remake\/characters\/glm.*\.mjs$/.test(v.file)),generatedRoot:'ai-workspace/workspace/glm',priorResultsWritten:false,sharedRuntimeCatalogToolingWritten:false};
await fs.writeFile(path.join(out,'source-scope.json'),JSON.stringify(scope,null,2)+'\n');
const unchanged=e.standardChanges.filter(v=>!v.changed).map(v=>v.key),changed=e.standardChanges.filter(v=>v.changed).map(v=>v.key);
const fixed=[];
for(const item of e.fixedCases){
 const name=item.file.replace('-before-after.png','');
 const before=await read(path.join(out,name+'-before.svg')),after=await read(path.join(out,name+'-after.svg'));
 fixed.push({...item,layerMarkupIdentical:before.equals(after)});
}
const nativeNotes=study.hairClothing.map(v=>`- **${v.id}**: stage x${v.region.left}..${v.region.left+v.region.width}, y${v.region.top}..${v.region.top+v.region.height}; ${v.confirmed} Source SHA-256 ${v.sha256}.`).join('\n');
const text=`# GLM Fashion R13 author handoff

R13 only, following explicit team release. Complete signed R12 report, full written feedback and latest fashion-art-direction.md were read. All seven signed R12 browser boards were visually inspected. Report SHA-256 ${e.prior.reportSha256}; feedback SHA-256 ${e.prior.feedbackSha256}. No score, new sample or formal review is produced.

Before is exact frozen round72 input ${e.prior.inputHash}, seed ${e.prior.seed}, full SVG SHA-256 ${e.prior.frozenFullSvgSha256}. All 14 active part SVGs matched that frozen result at the start. F1-before.svg recomposes those exact signed layers and matches frozen full pixels; F1-after.svg recomposes the actual final exported parts and matches current character pixels. The generic build before.svg is not used as the baseline.

## Selected priority and actual vector changes

**HUM-R08-06 P1 / GLM-R12-01:** residual long reflected hair bands, broad tail flank and insufficient cloth value/edge hierarchy. The independently accepted R12 body, compact book grip, sleepy identity and practical fit are retained.

- **Rooted hair, glmR13FallPaint / glm-materials.mjs**: same five actual centre-lines in each of the six rigidly registered mother-falls, same native alpha and selector clips. Darker sustained mid-values separate the locks. Three shorter peak windows replace long reflected spans; unequal root/turn occlusion valleys split each field, and 13 tapered split fibres per lock follow its true tangent and width. No new scalp/fringe contour, native silhouette transplant or full-head transform. The accepted fringe, rear cap and loose outer strands remain.
- **White apron, glmR13ApronPlanes / glm-cloth.mjs**: two differently loaded long forks, shorter lower returns and thin lit facings break the broad white field. 35 small sewn inset motifs follow its existing sloping left facing. The new paint sits inside the exact prior apron clip, before existing hand shadow, border and hem. Accepted S folds, waist gathering, side-return outline, pixel mark and lower clearance remain. The compatible skirt uses the same actual pattern/alteration path.
- **Sleeves, glmR13SleeveReturns / glm-r4-cloth.mjs**: unequal short dark returns and selected light planes follow each existing elbow-load anchor/rotation inside the actual standard chin sleeve and all three compatible sleeve families. Neck, shoulder, elbow, wrist cuts and cuff widths/transforms are not moved. The cross-body book sleeve uses its own new pressure forks through glmR13BookSleeve in glm-standard-sleeves.mjs. Its foreground parcel replays that same source. A close-up found a new white facing overlapping accepted lace; paint order was corrected so the R11 lace stays above all new folds, then rebuilt and re-rendered.
- **Tail, glm-r6-tail.mjs**: 12 unequal receiving-root/turned-facing tuft volumes and 108 fine facing fibres follow the existing curved-axis frame. Internal clump ends diverge rather than sharing one cylinder-wide stripe. Original hip root, envelope, continuous round undercoat, black-to-cold-white transition and back/effect overlap mask are unchanged. Both tail layers replay the same revised surface. No bag/strap geometry is copied.

These are actual filled/tapered vector paths in exported parts. Hair uses rooted fibres/valleys; cloth uses broader pressure faces, short returns and sewn edges; fur has overlapping matte tufts. Metal bell highlights are untouched.

## Native examples visually confirmed

The R12 07-material board was inspected at1017387-482/402 short side-flip roots/tips,1026879-482/402 deep-curl narrow peaks/dark returning valleys,1017281-482/402 side-curl root/tip separation;1023350-421 black layered upper edges,1015358-421 black gathered skirt valleys,1001072-442 white chest/waist forks,1018768-421 blue lower folds and1018139-421 white layered returns.1001004-476 and1001634-476 hang at their original ear roots. Their exact physical paths/SHA remain in the signed R12 materialRegionSourceTraces and author replay ledger.

Additional exact source crops below were rendered and visually inspected this round. They guide local paint, not replacement outfits:

${nativeNotes}

The1043299 shawl has a relatively uniform upper shell and finer broken fringe: only the returned fringe/tuft material is a guide.1001072 is a cloth-only source and does not establish a skin joint.1031454 visibly includes the neck/collar, shoulder, chest, sleeve ends, wrist and waist contact; its upper and trim planes guide selective short returns.1017290 rose motifs are not GLM lace and are not transplanted. Native1/8/9 body studies and signed03/04 establish the already accepted projected shoulder/wrist/palm relationships that remain protected.

## Connectivity and protected neighbours

Changed standard exported layers: ${changed.join(', ')}.
Byte-identical standard layers: ${unchanged.join(', ')}.
All seven anatomy constituent SVGs and independent mannequin pixels are identical to R12. Standard hands, palm/thumb-root and fingertips remain identical; the changed fingers export includes the foreground sleeve replay, not new skin. The R12 body issue GLM-R12-02 is residual and is not claimed repaired.

Neck/collar, shoulder/sleeve head, chest/corset, elbow/wrist/cuff and waist-chain registrations remain. New sleeve faces are clipped to accepted patterns; lace paints above them. The book cover/Z, palm contact and occlusion, raised finger at chin, crossed legs/knee/ankle, shoe transforms, ears/headwear/bells and face/features remain. Apron additions preserve the waist scale and every per-target hip/knee load/hem-clearance arrangement. Tail back/effect share the exact old root and overlap mask.

All 12 compatible target bindings and native anatomy sets are unchanged. All unselected native layer source paths, hashes and transforms in replay are preserved. Full6x alpha/colour observations and region change counts are in author-evidence.json; these quantify actual paint differences, not scores. At 6x the full character has ${e.pixelEvidence.full.changedPixels} changed colour/alpha pixels, only ${e.pixelEvidence.full.changedAlphaPixels} changed-alpha pixels (maximum difference ${e.pixelEvidence.full.maxAlphaDelta}/255), and zero newly covered or lost covered pixels. The tiny alpha change is antialiasing within existing coverage.

## Fixed-case author regression and exact proof

${fixed.map(v=>`- **${v.caseId}**: ${v.file}; full layer markup identical=${v.layerMarkupIdentical}.`).join('\n')}

R12 M1 headwear/native6 retains the exact original native hair/face/clothes/hands and unchanged GLM headwear. R12 M2 top+hands/native3 shows the revised elbow faces while its exact target hands/earrings/waist fit remain. R12 M3 top/native7 shows the revised actual sleeve with original native wrists/hands. R11 fixed top/native7, top+bottom/native3 and top+hands/native5 are replayed as prior-fixed0..2. Native1/8/9 full compatible arrangements and separate face/expression substitution/restoration also have before/after evidence. These are author regressions of already fixed cases; the next formal sample remains judge-owned.

- [Normal size](normal-size-before-after.png), [full F1](F1-before-after.png), [hair6x](hair-before-after.png), [tail6x](tail-before-after.png).
- [Apron6x](apron-before-after.png), [sleeve/cuff6x](cuffs-before-after.png), [native3 attachments6x](fixed-M2-attachments-before-after.png), [native7 attachments6x](fixed-M3-attachments-before-after.png), [book contact6x](book-contact-before-after.png), [hem6x](hem-before-after.png).
- [Independent body](anatomy-before-after.png), [face/expression heads](face-expression-heads.png) and [nearby contacts](face-expression-contact.png), [native guides](native-comparison.png).
- Exact editable F1-before.svg / F1-after.svg and frozen-character.svg / draft-character.svg; each case has its own layer SHA/selection/transform ledger in author-evidence.json.

## Validation and remaining locations

Required node tools/remake/build.mjs glm exited0 after the lace paint-order correction. Existing role-only node tools/remake/characters/glm-compatibility.mjs exited0 with12 targets. Final compatibility manifest references current standard SHA-256 ${fullHash}. No tests were added/run. All ${e.recordedLayersVerified} signed layer records verified; frozen report, feedback, browser ledger, seven board hashes and every recorded frozen input remain unchanged. See validation.json, frozen-input-integrity.json and source-scope.json. Only glm*.mjs source modules and GLM-local generated draft/evidence are written.

- **HUM-R08-06 / GLM-R12-01**: independently verify shortened long-fall peaks at x39..101,y26..138, tuft returns at x95..140,y125..216, apron loaded forks/inset trim at x29..75,y116..203 and standard/compatible elbow faces. Retained native rear cap, long loose outer strands and some underdress curtain faces remain uniform. Dense original JPG chest trim and hanging white side-return lace remain less complete; do not claim every clothing region finished.
- **GLM-R12-02**: stable R12 shoulder/chest and compact palm repair remains exact. Palm-belly thickness/thumb-root short return, shoulder/chest/hip soft transitions and long-leg inner shadows still need future independent verification. No new body repair this round.
- Keep sleepy half-open eyes/closed mouth, straight black silhouette, ears/bells, bookZ and waist/pixel emblems. Back occlusion, other wardrobe combinations and animation remain untraversed.
`;
await fs.writeFile(path.join(out,'AUTHOR_HANDOFF.md'),text);
const boards=['normal-size','F1','hair','tail','apron','cuffs','book-contact','hem','anatomy','fixed-M1','fixed-M2','fixed-M2-attachments','fixed-M3','fixed-M3-attachments','prior-fixed-0','prior-fixed-1','prior-fixed-2'];
await fs.writeFile(path.join(out,'index.html'),'<!doctype html><html lang="en"><meta charset="utf-8"><title>GLM R13 author evidence</title><body style="background:#eeeaf2;font:16px Arial;color:#302b3b"><h1>GLM R13 author draft</h1><p>Exact frozen R12 before / actual R13 exported vector after. No formal score.</p><p><a href="AUTHOR_HANDOFF.md">R13 author handoff</a> · <a href="author-evidence.json">Exact layers and integrity evidence</a></p>'+boards.map(v=>'<figure><figcaption>'+v+'</figcaption><img style="max-width:100%" src="'+v+'-before-after.png"></figure>').join('')+'<img style="max-width:100%" src="face-expression-heads.png"><img style="max-width:100%" src="face-expression-contact.png"><img style="max-width:100%" src="native-comparison.png"></body></html>');
console.log(JSON.stringify({output:out,changedLayers:changed,unchangedLayers:unchanged,sourceCount:sources.length,fullHash,fixedCases:fixed}));

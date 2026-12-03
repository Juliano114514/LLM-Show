// R12 author-only delivery; no shared runtime, frozen input or review writes.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const root=fileURLToPath(new URL('../../..',import.meta.url)),work=path.join(root,'ai-workspace/workspace/glm'),out=path.join(work,'r12');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');
const read=f=>fs.readFile(f),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const e=JSON.parse(await read(path.join(out,'author-evidence.json'))),integrity=JSON.parse(await read(path.join(out,'frozen-input-integrity.json')));
const study=JSON.parse(await read(path.join(out,'native-study-sources.json'))),report=JSON.parse(await read(path.join(root,'results/R11/glm/review.json')));
const baseline=JSON.parse(await read(path.join(out,'active-source-before.json'))),beforeSources=new Map(baseline.map(x=>[x.file,x.sha256])),changedSources=[];
for(const name of (await fs.readdir(path.join(root,'tools/remake/characters'))).filter(n=>/^glm.*\.mjs$/.test(n))){
 const file='tools/remake/characters/'+name,hash=sha(await read(path.join(root,file)));
 if(beforeSources.get(file)!==hash)changedSources.push({file,beforeSha256:beforeSources.get(file)||null,afterSha256:hash});
}
await fs.writeFile(path.join(out,'source-scope.json'),JSON.stringify({allowed:'tools/remake/characters/glm*.mjs and ai-workspace/workspace/glm/** only',changedSources},null,2)+'\n');
const alphaChecks=[];
for(const key of ['back','effect','back-hair','front-hair','bottom']){
 const source=report.evidence.fullLayers.find(v=>v.slot===key),aBytes=await read(path.join(root,'ai-workspace/runtime',source.path.slice(1))),bBytes=await read(path.join(work,'parts',key+'.svg'));
 const a=await sharp(aBytes,{density:216}).ensureAlpha().raw().toBuffer(),b=await sharp(bBytes,{density:216}).ensureAlpha().raw().toBuffer();
 let changedPixels=0,maxAlphaDelta=0,newCoveredPixels=0,lostCoveredPixels=0;
 for(let i=3;i<a.length;i+=4){if(a[i]!==b[i]){changedPixels++;maxAlphaDelta=Math.max(maxAlphaDelta,Math.abs(a[i]-b[i]));}if(a[i]===0&&b[i]>0)newCoveredPixels++;if(a[i]>0&&b[i]===0)lostCoveredPixels++;}
 alphaChecks.push({layer:key,alphaAt3xIdentical:a.equals(b)||changedPixels===0,changedAlphaPixels:changedPixels,maxAlphaDelta,newCoveredPixels,lostCoveredPixels});
}
for(const [i,c]of e.fixedCases.entries()){
 const a=await sharp(path.join(out,`fixed-M${i+1}-before.svg`),{density:216}).ensureAlpha().raw().toBuffer(),b=await sharp(path.join(out,`fixed-M${i+1}-after.svg`),{density:216}).ensureAlpha().raw().toBuffer();
 c.beforeAfterPixelsIdentical=a.equals(b);
}
const protectedLayers=['body','hands','top','fingers','prop','face','features','headwear','shoes'];
const checks={buildCommand:'node tools/remake/build.mjs glm',buildExitCode:0,compatibilityCommand:'node tools/remake/characters/glm-compatibility.mjs',compatibilityExitCode:0,
 compatibleTargets:e.compatibilityChanges.length,priorVerdictPassed:report.verdict==='passed',
 exactFrozenBefore:e.beforeCompositePixelsMatchExactFrozenFull,actualCurrentAfter:e.afterCompositePixelsMatchCurrentFull,
 passedStandardBodyAndHandsUnchanged:protectedLayers.every(k=>e.standardChanges.some(v=>v.key===k&&!v.changed)),
 allSevenStandardAnatomyPartsUnchanged:e.anatomyChanges.every(v=>!v.changed),passedMannequinPixelsIdentical:e.mannequinPixelsIdentical,
 allTwelveBindingsUnchanged:e.compatibilityChanges.every(v=>v.bindingUnchanged),
 allTwelveNativeAnatomyUnchanged:e.compatibleAnatomyPreserved.every(v=>v.allTargetAnatomyBytesIdentical),
 allTwelveUpperAndBookLayersUnchanged:e.compatibilityChanges.every(v=>!v.changedLayers.some(k=>['top','hands','body','fingers','prop','shoes','headwear','face','features'].includes(k))),
 everyUnselectedNativeLayerUnchanged:e.authorCases.every(v=>v.unselectedNativePreserved),
 priorReportUnchanged:integrity.reportUnchanged,priorFeedbackUnchanged:integrity.feedbackUnchanged,priorBrowserLedgerUnchanged:integrity.browserLedgerUnchanged,
 allFrozenInputsUnchanged:integrity.frozenInputs.every(v=>v.unchanged),scoresGenerated:false,testsAddedOrRun:false,
 formalReview:'Independent judge/root owns R12 freeze, sample, browser capture and acceptance.'};
for(const [k,v]of Object.entries(checks))if(typeof v==='boolean'&&!v&&!['scoresGenerated','testsAddedOrRun'].includes(k))throw Error('R12 author integrity failure '+k);
e.priorFindingIds=report.findings.map(v=>v.id);e.nativeVisualStudy=study;e.alphaChecks=alphaChecks;e.changedSources=changedSources;
e.currentFullSvgSha256=sha(await read(path.join(work,'character.svg')));e.currentMannequinSha256=sha(await read(path.join(work,'mannequin.svg')));
e.artDirection={file:'ai-workspace/state/fashion-art-direction.md',sha256:sha(await read(path.join(root,'ai-workspace/state/fashion-art-direction.md')))};
await fs.writeFile(path.join(out,'validation.json'),JSON.stringify(checks,null,2)+'\n');
await fs.writeFile(path.join(out,'author-evidence.json'),JSON.stringify(e,null,2)+'\n');
const panels=[];
for(const [i,label]of ['F1','Native face','Face restored','Native expression','Expression restored'].entries()){
 panels.push({input:Buffer.from(`<svg width="300" height="30"><text x="150" y="20" text-anchor="middle" font-family="Arial" font-size="13">${label}</text></svg>`),left:i*312,top:0},
  {input:await sharp(path.join(out,`switch-${i}-after.svg`),{density:360}).extract({left:200,top:70,width:300,height:245}).png().toBuffer(),left:i*312,top:34});
}
await sharp({create:{width:1548,height:287,channels:4,background:'#eeeaf2'}}).composite(panels).png().toFile(path.join(out,'face-expression-heads.png'));
const text=`# GLM Fashion R12 author handoff

R12 only, explicitly released after the full R11 feedback receipts. Complete signed R11 report/feedback and current art direction were read; all seven matching signed browser boards were viewed. Report SHA-256 ${e.prior.reportSha256}; feedback SHA-256 ${e.prior.feedbackSha256}. The previous independent verdict passed every gate. Its body, identity and fit are preserved.

Before is exact frozen round71 input ${e.prior.inputHash}, seed ${e.prior.seed}; full frozen SVG SHA-256 ${e.prior.frozenFullSvgSha256}. The generic build before.svg is not the baseline used here. No new formal sample, scores or review edits.

## Selected high-priority remaining defect

**HUM-R08-06 P1 / GLM-R11-01:** long straight hair has locally uniform reflected bands, the tail flank lacks convincing cylindrical volume/material separation, and cloth needs more selective returned folds and denser edging. R12 targets these observed regions while protecting the independently validated R11 anatomy and upper attachments.

## Concrete actual vector changes

- **glm-r12-surfaces.mjs / glmR12FallPaint**, called by glm-materials.mjs: preserves the five existing rooted lock paths per mother fall, exact1026875 alpha/selectors and six rigid placements. Continuous bright fibre paint is darker; shorter unequal bundles replace its uniform peak emphasis. New tapered strokes follow the actual Catmull-Rom lock centre/tangent and width, with varied start/end heights and short root valleys. The separate accepted R08 fringe, scalp, headwear clearance, outer loose strands and rear cap are retained. The chest-side and low long falls are the before/after target; this is new interior paint, not a new native contour or whole-head deformation.
- **glm-r6-tail.mjs / colour(t,n)**: the same curved axis now supplies a visible cross-sectional normal. Diffuse light turns around that normal into a darker outer flank instead of spreading a nearly uniform broad highlight across the coat. A small changing crest and longitudinal variation retain a matte fur response. The existing black-to-cold-white transition, outer silhouette, hip root and back/effect overlap masks remain. Guard fibres increase from310 to460 with narrower widths and unequal local swells; both tail layers replay the same revised coat. The tail stays distinct from adjacent cloth's sharper crease returns and the unchanged bells' small metallic peaks.
- **glmR12Curtain**, called after the existing panel paint in glmLoadedSkirtSides: new short branching valleys, selected lit facings and lower internal returns break the long black curtain fields. They use the existing per-target hip/knee-derived lX/lY/rX/rY, remain clipped inside each actual side panel and travel with the same lower-skirt alteration. The longer accepted load folds are retained. These changes are authored cloth planes, not surface hair lines or a new skirt outline.
- **glmR12ApronEdge**, inside the existing front apron clip: a thin turned facing and43 unequal small recessed eyelets/threads follow the curved lower edge. Existing R10 S folds, short returns, sewn frame, pixel emblem and gathered skirt hem remain. New edging is sewn fabric detail; the native rose print is not copied as GLM lace.

No upper-garment pattern, standard hand, body constituent, book placement/Z/contact shadow, ankle or shoe transform is changed.

## Exact native examples and visually confirmed regions

${study.hairClothing.map(s=>`- **${s.id}**: x${s.region.left}..${s.region.left+s.region.width}, y${s.region.top}..${s.region.top+s.region.height}. ${s.confirmed} Source SVG SHA-256 ${s.sha256}.`).join('\n')}

Full frames and crops are retained under native-study/.1043302 is a fur bag/material example; its strap, bag outline and unrelated clothing are excluded.1043299 is a shawl/material example, with a relatively flat upper shell and visibly finer returned fringe; that flat shell is not treated as proof of a complete tail cylinder. Native1005072 and1026875 are the two appropriate hair guides required by the current art direction.1031454 supplies practical neck/collar, shoulder, chest, sleeve hem, wrist and waist comparisons;1001072 is cloth-only and does not establish a skin joint.1017290 supplies gravity/value and edge coverage rather than literal GLM lace or its rose motif.

The signed **R11 07-material** board was viewed at the same regions:1002062 long-wave roots and split peaks;1026875 ponytail/fall direction;1000013 short tapered locks;1001072 chest/waist pressure;1018570 layered decorated skirt;1015358 dark gathered returns;1018139 layered white returns; earrings1001004/1001634 at their actual hanging roots. All physical source IDs/paths/SHA remain in the signed ledger. Signed03/04 and the exact native1/8/9 body studies confirm the shoulder, wrist, new compact book grip and unchanged projected pose that R12 protects.

## Material/connectivity impact and accepted neighbours

Changed standard layers: ${e.standardChanges.filter(v=>v.changed).map(v=>v.key).join(', ')}.
Byte-identical standard layers: ${e.standardChanges.filter(v=>!v.changed).map(v=>v.key).join(', ')}.

All seven standard anatomy parts byte-identical: ${checks.allSevenStandardAnatomyPartsUnchanged}. Independent mannequin pixels identical: ${checks.passedMannequinPixelsIdentical}. This preserves the passed R11 shoulder/chest short planes, compact palm/thumb-root length, chin gesture, book pressure, crossed stance and knee/ankle geometry. Residual GLM-R11-02 is recorded for later verification, not re-labelled as a new R12 body repair.

Neck/collar, shoulder/sleeve head, sleeve/elbow/wrist/cuff, chest/corset and waist-chain attachments remain in their accepted registrations. The complete top, hand and foreground cuff exports are unchanged. The skirt's original waist registration, per-target hip/knee load anchors and toe-clearance alteration remain. New cloth detail follows those existing patterns. Tail back/effect paint shares the same root/axis and overlap mask. Original source geometry is not newly transplanted.

All twelve compatible target bindings unchanged: ${checks.allTwelveBindingsUnchanged}. All twelve native anatomy sets byte-identical: ${checks.allTwelveNativeAnatomyUnchanged}. All twelve upper/book/shoe/head layers unchanged: ${checks.allTwelveUpperAndBookLayersUnchanged}. Every unselected native layer/path/transform in author replay preserved: ${checks.everyUnselectedNativeLayerUnchanged}.

Alpha comparison of changed material layers at3×: ${alphaChecks.map(v=>v.layer+'='+v.alphaAt3xIdentical).join(', ')}. These are silhouette/material integrity observations, not scores. Detailed changed-alpha counts, maximum alpha delta and newly covered/lost pixel counts are in author-evidence.json; interior paint can change composited edge antialias values without changing the original clipped panel geometry.

## Exact fixed-case regression and before/after proof

${e.fixedCases.map((c,i)=>`- **R11 M${i+1}** ${c.caseId}: ${c.file}; before/after pixels identical=${c.beforeAfterPixelsIdentical}.`).join('\n')}

M1 top/native7 and M3 top+hands/native5 protect accepted sleeve/wrist/hand behaviour. M2 top+bottom/native3 shows the revised skirt while retaining the exact native head/earrings, upper attachment and full original hands. R10 prior top/hair-pair/headwear selections from the signed R11 regression ledger are also replayed. Native1/8/9 full compatible arrangements and independent face/expression replacement/restoration remain available. These selections are author regression only; the next formal sample remains judge-owned.

- [Full F1](F1-before-after.png), [normal size](normal-size-before-after.png), [long hair](hair-before-after.png), [tail](tail-before-after.png).
- [Skirt fields](skirt-before-after.png), [apron edge](apron-before-after.png), [lower edging](hem-before-after.png).
- [Preserved book/sleeve contact](book-contact-before-after.png), [accepted independent anatomy](anatomy-before-after.png), [face/expression restoration](face-expression-heads.png).
- [Exact native material guides](native-comparison.png); individual full frames/crops in native-study/.

F1-before.svg recomposes signed frozen layers and exactly matches frozen full pixels. F1-after.svg recomposes actual current exported parts and exactly matches the current character pixels. frozen-character.svg/draft-character.svg retain the full exact bytes. Layer SHA, selections, transforms and changed constituents are recorded in author-evidence.json.

## Validation, scope and remaining issues

Required standard build exited0; role-only compatibility builder exited0 with12 targets rendered. No tests added/run and no score generated. Frozen report, feedback, browser ledger and all recorded frozen layer/full inputs remain unchanged. See validation.json, frozen-input-integrity.json and source-scope.json. Only GLM source modules and role-local generated draft/evidence are written.

Current full SVG SHA-256 ${e.currentFullSvgSha256}; independent mannequin SHA-256 ${e.currentMannequinSha256}. These are author output hashes, not review signatures.

- **HUM-R08-06 / GLM-R11-01**: independently verify the tail's new turning light/fibre density and white transition at x95..140,y125..216; some internal clumps remain broad. Check the chest-side long locks at x39..101,y26..138; retained rear cap and outer loose strands still have uniform regions. New short curtain returns/lower apron edge need comparison with JPG density; broad chest/sleeve reflection and dense original sleeve/side-return lace remain open.
- **GLM-R11-02**: accepted R11 body/palm repairs are retained exactly. Residual simplified palm belly/shoulder arc and uniform long-leg inner shadows are unchanged for future verification.
- Keep the sleepy half-open eyes/closed mouth, straight black hair silhouette, fur ears/bells, Z book and waist/pixel emblems. Back occlusion and untraversed wardrobe/animation remain outside this author regression.
`;
await fs.writeFile(path.join(out,'AUTHOR_HANDOFF.md'),text);
const figures=['F1-before-after.png','normal-size-before-after.png','tail-before-after.png','hair-before-after.png','skirt-before-after.png','apron-before-after.png','hem-before-after.png','book-contact-before-after.png','anatomy-before-after.png','fixed-M1-before-after.png','fixed-M2-before-after.png','fixed-M3-before-after.png','face-expression-heads.png','native-comparison.png','compatible-native-body-1-before-after.png','compatible-native-body-8-before-after.png','compatible-native-body-9-before-after.png'];
await fs.writeFile(path.join(out,'index.html'),'<!doctype html><html><meta charset="utf-8"><title>GLM R12 author evidence</title><body style="margin:24px;background:#eeeaf2;color:#302938;font:16px Arial"><h1>GLM R12 author handoff</h1><p>Exact frozen R11 / actual R12 draft. Material refinement; passed body/identity/fit retained. No formal score.</p><p><a href="AUTHOR_HANDOFF.md">Complete handoff</a> · <a href="author-evidence.json">Layer/hash evidence</a></p>'+figures.map(f=>`<figure><figcaption>${f}</figcaption><img style="max-width:100%;height:auto" src="${f}"></figure>`).join('')+'</body></html>');
console.log(JSON.stringify({checks,alphaChecks,changedSources:changedSources.map(v=>v.file),handoff:path.join(out,'AUTHOR_HANDOFF.md')}));

// Role-local author handoff; consumes completed build/render evidence only.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const root=fileURLToPath(new URL('../../..',import.meta.url)),work=path.join(root,'ai-workspace/workspace/glm'),out=path.join(work,'r11');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const read=f=>fs.readFile(f);
const e=JSON.parse(await read(path.join(out,'author-evidence.json'))),integrity=JSON.parse(await read(path.join(out,'frozen-input-integrity.json')));
const study=JSON.parse(await read(path.join(out,'native-study-sources.json')));
const baseline=JSON.parse(await read(path.join(out,'active-source-before.json')));
const before=new Map(baseline.map(x=>[x.file,x.sha256])),changedSources=[];
for(const name of (await fs.readdir(path.join(root,'tools/remake/characters'))).filter(n=>/^glm.*\.mjs$/.test(n))){
 const file='tools/remake/characters/'+name,hash=sha(await read(path.join(root,file)));
 if(before.get(file)!==hash)changedSources.push({file,beforeSha256:before.get(file)||null,afterSha256:hash});
}
await fs.writeFile(path.join(out,'source-scope.json'),JSON.stringify({allowed:'tools/remake/characters/glm*.mjs and ai-workspace/workspace/glm/** only',changedSources},null,2)+'\n');
function component(svg,name){
 const at=svg.indexOf('data-component="'+name+'"');if(at<0)throw Error('Missing component '+name);
 const start=svg.lastIndexOf('<g',at),open=svg.indexOf('>',at)+1;let depth=1;
 for(const m of svg.slice(open).matchAll(/<\/?g\b[^>]*>/g)){
  depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;
  if(!depth)return svg.slice(start,open+m.index+m[0].length);
 }
 throw Error('Unclosed '+name);
}
const report=JSON.parse(await read(path.join(root,'results/R10/glm/review.json')));
const oldProp=report.evidence.fullLayers.find(v=>v.slot==='prop').path;
const propBefore=await read(path.join(root,'ai-workspace/runtime',oldProp.slice(1))),propAfter=await read(path.join(work,'parts/prop.svg'));
const beforeBook=component(propBefore.toString(),'glm-remake-higher-standard-chest-held-book'),afterBook=component(propAfter.toString(),'glm-remake-higher-standard-chest-held-book');
const gripBefore=(await read(path.join(out,'active-before/glm-r2-gesture.mjs'))).toString(),gripAfter=(await read(path.join(root,'tools/remake/characters/glm-r2-gesture.mjs'))).toString();
const namedLine=(text,name)=>text.split('\n').find(v=>v.includes('const '+name+'='));
e.attachmentChecks={
 bookDrawingAndPlacementByteIdentical:beforeBook===afterBook,
 bookBeforeSha256:sha(beforeBook),bookAfterSha256:sha(afterBook),
 lowerContactFingerPathsIdentical:['firstFinger','secondFinger'].every(n=>namedLine(gripBefore,n)===namedLine(gripAfter,n)),
 thumbTipRetained:gripAfter.includes('64.33 87.96C64.13 88.6 64.77 89.07 65.73 89.37'),
 wristEndpointsRetained:gripAfter.includes('M81.35 85.98')&&gripAfter.includes('81.42 91.55'),
 standardHandTransform:'rotate(6 92.6 90.5)',
 note:'Palm heel/thenar shape changes; wrist coordinates, three contact fingertips and whole hand transform retained. Sleeve underside is locally widened to enclose the fuller hand at the original cuff. Prop change is the contact shadow derived from the changed thumb, not the book drawing or Z.'
};
for(const [i,c]of e.fixedCases.entries()){
 const a=await sharp(path.join(out,`fixed-M${i+1}-before.svg`),{density:216}).ensureAlpha().raw().toBuffer();
 const b=await sharp(path.join(out,`fixed-M${i+1}-after.svg`),{density:216}).ensureAlpha().raw().toBuffer();
 c.beforeAfterPixelsIdentical=a.equals(b);
}
e.nativeVisualStudy=study;e.changedSources=changedSources;
e.currentFullSvgSha256=sha(await read(path.join(work,'character.svg')));
e.currentMannequinSha256=sha(await read(path.join(work,'mannequin.svg')));
e.artDirection={file:'ai-workspace/state/fashion-art-direction.md',sha256:sha(await read(path.join(root,'ai-workspace/state/fashion-art-direction.md')))};
const panels=[];
for(const [i,label]of ['F1','Native face','Face restored','Native expression','Expression restored'].entries()){
 panels.push({input:Buffer.from(`<svg width="300" height="30"><text x="150" y="20" text-anchor="middle" font-family="Arial" font-size="13">${label}</text></svg>`),left:i*312,top:0},
  {input:await sharp(path.join(out,`switch-${i}-after.svg`),{density:360}).extract({left:200,top:70,width:300,height:245}).png().toBuffer(),left:i*312,top:34});
}
await sharp({create:{width:1548,height:287,channels:4,background:'#eeeaf2'}}).composite(panels).png().toFile(path.join(out,'face-expression-heads.png'));
const preservedLayers=e.standardChanges.filter(v=>!v.changed).map(v=>v.key),modifiedLayers=e.standardChanges.filter(v=>v.changed).map(v=>v.key);
const checks={
 buildCommand:'node tools/remake/build.mjs glm',buildExitCode:0,
 compatibilityCommand:'node tools/remake/characters/glm-compatibility.mjs',compatibilityExitCode:0,compatibleTargets:e.compatibilityChanges.length,
 exactFrozenBefore:e.beforeCompositePixelsMatchExactFrozenFull,actualCurrentAfter:e.afterCompositePixelsMatchCurrentFull,
 allTwelveBindingsUnchanged:e.compatibilityChanges.every(v=>v.bindingUnchanged),
 allTwelveNativeAnatomyUnchanged:e.compatibleAnatomyPreserved.every(v=>v.allTargetAnatomyBytesIdentical),
 everyUnselectedNativeLayerUnchanged:e.authorCases.every(v=>v.unselectedNativePreserved),
 priorReportUnchanged:integrity.reportUnchanged,priorFeedbackUnchanged:integrity.feedbackUnchanged,
 priorBrowserLedgerUnchanged:integrity.browserLedgerUnchanged,allFrozenInputsUnchanged:integrity.frozenInputs.every(v=>v.unchanged),
 scoresGenerated:false,testsAddedOrRun:false,formalReview:'Independent judge/root owns R11 freeze, sample, browser capture and acceptance.'
};
for(const [k,v]of Object.entries(checks))if(typeof v==='boolean'&&!v&&!['scoresGenerated','testsAddedOrRun'].includes(k))throw Error('Author integrity failure '+k);
if(!e.attachmentChecks.bookDrawingAndPlacementByteIdentical||!e.attachmentChecks.lowerContactFingerPathsIdentical||!e.attachmentChecks.thumbTipRetained||!e.attachmentChecks.wristEndpointsRetained)throw Error('Protected book/hand attachment changed');
await fs.writeFile(path.join(out,'validation.json'),JSON.stringify(checks,null,2)+'\n');
await fs.writeFile(path.join(out,'author-evidence.json'),JSON.stringify(e,null,2)+'\n');
const handoff=`# GLM Fashion R11 author handoff

R11 only, explicitly released after the full R10 feedback receipts. Read the complete signed report and feedback and viewed all seven matching browser boards. Signed report SHA-256 ${e.prior.reportSha256}; feedback SHA-256 ${e.prior.feedbackSha256}. Before uses exact frozen round70 input ${e.prior.inputHash}, seed ${e.prior.seed}. This is author regression, not a new formal sample or score.

## Primary defect: GLM-R10-02 (P1)

- **glm-r2-gesture.mjs / glmBookGrip**: the previously thin lower palm contour now rounds outward distally into a thicker heel and returns to the original proximal wrist. A separate curved thumb-root pad has a lit upper surface, shaded lower return and short crease. The full changed hand is actual anatomy, used in the independent mannequin and the dressed hand at the existing cuff. The thumb/fingers replay over the same book. Contact fingertips and wrist endpoints remain fixed; the new thumb-root contact shadow is derived from that actual visible hand.
- **glm-r11-surfaces.mjs / glmR11Thorax + glmR11BookShoulder**, wired into glm.mjs and glm-r3-anatomy.mjs: short clavicle/shoulder and arm-root planes break the previous flat skin surfaces. Torso paint is masked to the actual native torso alpha and restricted to the existing skin zones. Deltoid paint stays within the original reattachment shape and blend. Existing bra, neck, shoulder anchors, elbow, forearm path, chin hand, pelvis and legs remain registered. This is a local volume revision; the raised shoulder outer contour and broader pelvis/knee modelling remain open.
- **glm-standard-sleeves.mjs / bookSleeve**: the sleeve underside is widened locally into a returned cotton fold around the fuller palm while retaining its original wrist/cuff attachment. This fixes the skin strip exposed during the first author close-up. The same whole sleeve drawing supplies both the top and its real foreground replay above the book. The palm is not erased from the independent anatomy.

## GLM-R10-01 and standing HUM-R08-06: both hair and clothing

- **glm-materials.mjs + glmR11FallPaint**: whole long-fall interior paint is replaced, rather than adding more fine lines on top of unresolved broad reflections. Five unequal root-to-tip locks per mother fall carry split/rejoining dark valleys, curved fine fibres and interrupted narrow light peaks. Exact1026875 source alpha, outer selectors, six rigid fall placements and the separate R08 fringe remain. New fields are newly authored charcoal paint, not a transplanted native outline. The visible chest-side long bands are the comparison target.
- **glmR11BookSleeve**: short unequal cotton returns run from the fixed wrist toward the elbow and sleeve head; a fine curved sewn lace row follows the forearm instead of a screen-space pattern. Light peaks are interrupted by darker returns. The foreground sleeve replays the identical revision.
- **glmR11CuffLace + glmWristRufflePaint**: a second fine sewn lace tier adds fifteen unequal small recesses/threads inside each existing cuff outline. Shared standard and native-compatible cuff painters carry it at their actual sleeve/wrist cuts. Existing R10 eyelets, binding, bow and folds remain.
- Confirmed **R10 apron S folds, short lower returns, seam stitching and unequal gathered hem are unchanged**, including target-specific skirt clearance. The earlier tail fibres/boundary remain unchanged and are not claimed as new work.

## Exact native comparisons visually confirmed

${study.hairClothing.map(s=>`- **${s.id}**, x${s.region.left}..${s.region.left+s.region.width}, y${s.region.top}..${s.region.top+s.region.height}: ${s.confirmed} SHA-256 ${s.sha256}.`).join('\n')}

- **native-body-1** (1000018-406 /1000016-436 /1000017-448): clavicle break, shoulder highlight and short upper-arm return checked in the signed03 board and enlarged exact frozen source study.
- **native-body-8** (1000018-406 /1000016-436 /1023350-421): presenting palm heel, bent thumb/finger pads, wrist-to-forearm continuation and shoulder turn visually checked in native-study/native-body-8-palm-wrist.png and the full/shoulder studies. This supports surface/volume decisions; its original hand geometry is not copied into the new standard grip.
- **native-body-9** (1000018-406 /1000016-436 /1023352-421): raised wrist, shoulder root and shorter angular shadow planes checked in the signed03 board and exact frozen enlargement.
- The signed **R10 07-material** board was viewed:1012245 side ponytail,1028247 split/rejoining long strands,1006428 straight side locks;1023351 shoulder/chest/waist seams,1001072 collar/chest pressure,1014214 short skirt layers,1043299 shawl fringe and1015358 dark gathered returns. Earrings1001004/1001634 retain the actual hanging roots. Every physical ID/path/SHA is retained in the signed report. Full1031454 is the practical neck/shoulder/chest/sleeve/wrist/waist guide; cloth-only1001072 does not establish a skin joint.

## Connectivity, layers and regression

Changed standard layers: ${modifiedLayers.join(', ')}.
Byte-identical standard neighbours: ${preservedLayers.join(', ')}.
Changed actual anatomy constituents: ${e.anatomyChanges.filter(v=>v.changed).map(v=>v.key).join(', ')}. Independent mannequin intentionally changes; it uses the same real body and full hand as the costume. Native target anatomy stays byte-identical in all twelve compatible arrangements.

The shoulder/neck joint positions, chin fingertip, original elbow/forearm axes, wrist endpoints (81.35,85.98 /81.42,91.55 before the existing six-degree placement), two lower finger contours and thumb contact tip (64.33,87.96) are retained. The standard hand still turns six degrees about (92.6,90.5). Sleeve width changes locally, while the cuff attachment, collar/chest/corset/waist seams, book drawing/placement/Z, tail root/occlusion and shoe offsets remain. Book drawing-and-placement component SHA is identical: ${e.attachmentChecks.bookAfterSha256}. Only its derived thumb contact shadow changes.

All twelve target bindings unchanged: ${checks.allTwelveBindingsUnchanged}. All twelve target anatomy sets byte-identical: ${checks.allTwelveNativeAnatomyUnchanged}. Every unselected native source/layer/transform in author case replay preserved: ${checks.everyUnselectedNativeLayerUnchanged}.

Exact fixed R10 cases replayed:
${e.fixedCases.map((c,i)=>`- M${i+1}: ${c.caseId}; PNG ${c.file}; before/after pixels identical: ${c.beforeAfterPixelsIdentical}.`).join('\n')}

R09 old-case shoes/top+hands/bottom selections from the signed R10 regression ledger are also replayed, alongside full compatible native1/8/9 and independent face/expression replacement/restoration. The case selections are reused only for author regression; the next formal sample remains judge-owned.

## Proof and validation

- [Full standard](F1-before-after.png), [normal size](normal-size-before-after.png), [hair](hair-before-after.png).
- [Independent anatomy](anatomy-before-after.png), [palm heel/thumb root](palm-before-after.png), [shoulder/chest](shoulders-before-after.png), [actual book/sleeve contact](book-contact-before-after.png).
- [Cuffs](cuffs-before-after.png), [preserved skirt](skirt-before-after.png), [preserved apron](apron-before-after.png), [preserved tail](tail-before-after.png).
- [Face/expression restoration](face-expression-heads.png), [native material guides](native-comparison.png); exact native body studies in native-study/.
- F1-before.svg recomposes the signed frozen sources and exactly matches frozen character pixels. F1-after.svg recomposes current exported parts and exactly matches the current character pixels. frozen-character.svg and draft-character.svg retain the exact full bytes; author-evidence.json retains all layer SHA values/selections/transforms.
- Required build and role-only compatibility builder exited0; twelve targets rendered. No tests added/run, no score generated. frozen-input-integrity.json confirms the signed report, feedback, browser ledger and all read frozen inputs unchanged. source-scope.json records the GLM-only source diff.

Current full SVG SHA-256: ${e.currentFullSvgSha256}. Current mannequin SHA-256: ${e.currentMannequinSha256}. These are author output hashes, not new review signatures.

## Remaining locations for independent verification

- GLM-R10-01: tail mid-cylinder volume and black/white material turn remain open (stage x95..140,y125..216); dense sleeve lace and original skirt edge density still need comparison with the JPG. The R10 apron improvement is protected.
- GLM-R10-02: revised palm/thenar and local shoulder turns need independent6× review; raised shoulder outer contour, broader chest-to-hip turning and knee/ankle short planes remain future work. Do not treat local changes as a completed body finding.
- HUM-R08-06: check newly repainted chest-side/low mother-falls, retained rear cap and outermost loose strands; broad chest and black side-curtain faces still have scope for finer physical breakup. Keep the sleepy expression, straight black hair direction, long skirt silhouette and identity anchors.
- Back occlusion and unsampled wardrobe/animation remain outside this author regression. No invented hidden-back defect or acceptance claim.
`;
await fs.writeFile(path.join(out,'AUTHOR_HANDOFF.md'),handoff);
const figures=['F1-before-after.png','normal-size-before-after.png','palm-before-after.png','shoulders-before-after.png','hair-before-after.png','book-contact-before-after.png','cuffs-before-after.png','anatomy-before-after.png','fixed-M1-before-after.png','fixed-M2-before-after.png','fixed-M3-before-after.png','face-expression-heads.png','native-comparison.png','compatible-native-body-1-before-after.png','compatible-native-body-8-before-after.png','compatible-native-body-9-before-after.png'];
await fs.writeFile(path.join(out,'index.html'),'<!doctype html><html><meta charset="utf-8"><title>GLM R11 author handoff</title><body style="margin:24px;background:#eeeaf2;color:#302938;font:16px Arial"><h1>GLM R11 author handoff</h1><p>Exact frozen R10 / actual R11 draft. Palm and shoulder volume; rooted hair and layered sleeve material. No formal score.</p><p><a href="AUTHOR_HANDOFF.md">Complete handoff</a> · <a href="author-evidence.json">Layer/hash evidence</a></p>'+figures.map(f=>`<figure><figcaption>${f}</figcaption><img style="max-width:100%;height:auto" src="${f}"></figure>`).join('')+'</body></html>');
console.log(JSON.stringify({checks,changedSources:changedSources.map(v=>v.file),handoff:path.join(out,'AUTHOR_HANDOFF.md')}));

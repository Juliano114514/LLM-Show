# GLM Fashion R15 author handoff

R15 follows explicit team release. Complete signed R14 review, written feedback, all current findings/dimensions/cases, all seven browser boards and latest fashion-art-direction.md were read. This is author regression evidence, with no score or formal sampling. The formal next sample stays independently locked by the judge.

Signed report SHA-256 6720228e9f4508d79fbbf2b00b58b800ca4764cd8b3eeca2f44017997b5c20f6; written feedback SHA-256 a7d375d2541ba6014bfdfd71107f822f09f4e8e208966b82fd4eaf45714b763e. Exact frozen round74 input 9268b78d65ba65fcf2c537c5a25eadc3f24db859e111c851d80577fc6f66efa9, seed fb9a132395dbaef379d38e529bec85afcc0dbf8e52fc3fc4. Frozen full SHA-256 125590395cb91fb21ae043b765b50a052de881b7591edec83d1738c425e966d6; final draft full SHA-256 7ceafc46371b718be373bc16a2984098c483314848513f18f8b8f7302c9e0740. All 14 active part SVGs matched frozen R14 before work. F1-before.svg and F1-after.svg recompose actual exported layers and match the respective exact full SVG pixels. frozen-character.svg and draft-character.svg retain exact full bytes. Build-generated generic before.svg is not the baseline.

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
- 1026875-402: crop [40,15,62,65], source SHA-256 8619515840a625590b7f08e6add5eff0650189de13e7510a04358af1a9abdbb0.
- 1043302-421: crop [60,148,48,38], source SHA-256 a58276e6d9f59f93c9d52957bd0729601906153c0c305310182db9c43332ee7f.
- 1043299-421: crop [29,56,85,65], source SHA-256 b5aab729999119c70c0493fa313ac54711af0e1b561877d33e2ae671394c880e.
- 1005072-482: crop [43,16,46,56], source SHA-256 49aa86ddd0530e53d535a82b0d588e1eacaa7a7cff4df35ba810c2bfbce534ca.
- 1026875-482: crop [35,14,72,92], source SHA-256 89c9fc7f24e63be734e8242bfc85eef132a9e3808ebd316d040aeb46a0163279.
- 1001072-442: crop [52,60,34,50], source SHA-256 0c9ba77d4c610819eb530542bf9e71999cc12f64ef42db383cafc139b0f07a5b.
- 1031454-442: crop [43,46,65,67], source SHA-256 824111e1fc59140624a21e943acfa9d56caecb622490cf940477dedd8854dfde.
- 1017290-421: crop [30,88,104,132], source SHA-256 d09a293ca19638c39b946446dcaaa5ff20eb73727501ad206b1044d3e870152e.
- 1018139-421: crop [37,90,64,66], source SHA-256 f659a012bc180e693c643a13c58edc4afba693d50ab882520477657bc0e701a1.

Native 1/8/9 shoulder/palm/foot relations were inspected on signed 03; current standard and compatible body drawings retain them and the accepted R14 book-palm/shoulder repair. The matching original JPG/F1/APose comparison on 02 confirms sleepy half-open eyes/closed mouth, book Z, black-white identity and the retained pose. Hidden side/back details are not inferred as confirmed defects.

## Material, connectivity and protected neighbours

Changed standard layers: back-hair, bottom, front-hair. Byte-identical standard layers: back, body, shoes, top, face, features, headwear, hands, prop, fingers, effect.

Hair remains matte charcoal with local narrow reflected groups, distinct from the broader cloth folded light planes. Native mother-fall source alpha/selectors and rigid placements remain, while interior opacity coverage can change; exact alpha deltas are reported below rather than assumed absent. Neck/collar and temple/face ordering, shoulder roots, chest/waist anchors, elbow/sleeve pressure, cuff/wrist and palm/book pressure use unchanged geometry. Frontal book sleeve replay, naked palm and fingers are unchanged. All seven independent anatomy parts and rendered mannequin are identical. Tail back/effect, ears/headwear/bells, face/features, top/sleeves, prop/book Z, foreground cuff/hands and shoes remain byte-identical. Original waistband/chain, apron emblem, stitched borders and returned white panel are retained; lower hem clearance and all target binding/geometry registrations are preserved. protected-construction.json verifies that reversing only the declared paint-call/import substitutions reproduces the exact starting hair and cloth source hashes.

All 12 compatible target arrangements were rebuilt with the role-only builder. Every target anatomy and binding matches R14. Nonselected native layers retain exact source hashes/transforms in every replay. Current fixed R14 cases use actual targets native-body-3 top, native-body-1 top+hands, native-body-4 top+bottom. Previous round73 cases are causal regressions only, not a new formal sample. Native-body-1/8/9 full compatible views and five face/expression swap/restore views are included.

Fixed-case exact markup status: [{"caseId":"glm--r74--top--n1","file":"fixed-M1-before-after.png","layerMarkupIdentical":true},{"caseId":"glm--r74--pair-top_hands--n4","file":"fixed-M2-before-after.png","layerMarkupIdentical":true},{"caseId":"glm--r74--pair-top_bottom--n2","file":"fixed-M3-before-after.png","layerMarkupIdentical":false}].
6× pixel evidence: {"full":{"stageBox":[0,0,140,226],"scale":6,"changedPixels":35291,"changedAlphaPixels":161,"newCoveredPixels":0,"lostCoveredPixels":0,"maxAlphaDelta":45},"hair":{"stageBox":[39,26,62,112],"scale":6,"changedPixels":24542,"changedAlphaPixels":161,"newCoveredPixels":0,"lostCoveredPixels":0,"maxAlphaDelta":45},"apron":{"stageBox":[29,116,46,87],"scale":6,"changedPixels":14573,"changedAlphaPixels":10,"newCoveredPixels":0,"lostCoveredPixels":0,"maxAlphaDelta":42},"bookSleeve":{"stageBox":[68,58,27,34],"scale":6,"changedPixels":6856,"changedAlphaPixels":9,"newCoveredPixels":0,"lostCoveredPixels":0,"maxAlphaDelta":37},"chinSleeve":{"stageBox":[41,63,17,34],"scale":6,"changedPixels":3370,"changedAlphaPixels":6,"newCoveredPixels":0,"lostCoveredPixels":0,"maxAlphaDelta":15},"tail":{"stageBox":[95,125,45,91],"scale":6,"changedPixels":48,"changedAlphaPixels":0,"newCoveredPixels":0,"lostCoveredPixels":0,"maxAlphaDelta":0},"rearShell":{"stageBox":[54,22,30,44],"scale":6,"changedPixels":8953,"changedAlphaPixels":23,"newCoveredPixels":0,"lostCoveredPixels":0,"maxAlphaDelta":3},"returnedPanel":{"stageBox":[76,108,37,73],"scale":6,"changedPixels":48,"changedAlphaPixels":0,"newCoveredPixels":0,"lostCoveredPixels":0,"maxAlphaDelta":0}}.

Screen-space regions can overlap overlying hair or cloth; a changed pixel in the book/sleeve or tail box does not mean the unchanged book/sleeve or tail vector was edited. Layer hashes establish the protected neighbours. Signed layer records verified: 80. All recorded frozen inputs, signed boards, report, feedback and browser ledger remain unchanged.

## Verification and remaining issues

Completed: node tools/remake/build.mjs glm; node tools/remake/characters/glm-compatibility.mjs. Exit codes are in validation.json. Current direct vector renders at normal size and 6×, exact frozen/draft full/composite equality, case source hashes, layer/anatomy/binding equality and original input integrity are in author-evidence.json and frozen-input-integrity.json. No tests added or run, no shared runtime/catalog/tooling edited, no other role changed, no publication or formal scoring.

R14-GLM-01 / HUM-R08-06: new hair peak hierarchy, apron receiving face and dark cloth returns require independent next-round verification. Some outer loose hair remains broad; fringe micropeaks and sleeves can still look regular. Broad tail cylinder and pale-tip clump grouping are retained residuals, with no tail repair claimed this round.

R14-GLM-02: original JPG dense sleeve/chest microtrim, some secondary accessories and small layered edges remain simplified. Keep verified counts/proportions and avoid guessing occluded back details.

R14-GLM-03: independent body retained intentionally; local chest/hip/palm flatness and long uniform leg-skin returns remain for future verification. Full wardrobe combinations and animation were not traversed.

Proof entry: index.html. Exact full bytes: frozen-character.svg / draft-character.svg. Full recompositions: F1-before.svg / F1-after.svg. Normal, hair, apron, skirt, book/cuffs/hem, mannequin, fixed cases, prior cases, native studies and switch views are linked from the entry page.

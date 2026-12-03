# Qwen R15 author handoff

Explicit team release received. The full current signed R14 report and written feedback were read, including all six current findings, inherited HUM priorities, scores/subitems, source cases, observations, actions, prior regression and evidence boundaries. All seven matching signed browser boards and the latest fashion-art-direction.md were visually/read inspected. This is an author draft only.

## Exact baseline and protected results

R14 report SHA-256 11c9b5965d3ed3cbcac068eee2f8c73a6aeb1b949400a09d52b49cc57cd44ecd; feedback SHA-256 02d5cdbe3fdb458a8f44f807e8964f245fe091e231222b46da662e950afff6c8. Input 0edf66c771b3921f986fcc86b3a193fe9ed9cb40b823b4b92fa632a8458f1438; session 6545e8e0f68039dda8d5d13c690037922d7da2a694b455495ff58a133dfa7ad8; sample f0df2d2331be057f8ffb986b1838b3f80b5d3bac1e7a3e3ece0e09212b26b5d7; seed fb9a132395dbaef379d38e529bec85afcc0dbf8e52fc3fc4. Fourteen active standard pieces matched the exact frozen R14 before editing. The 34 prior role files, including browser evidence and receipt, keep their hashes. baseline.json records the original source/draft hashes; before-qwen*.mjs snapshots preserve the previous source. Existing earlier workspace evidence is retained.

## Concrete vector repairs

**Hair — woven braid and connected curls.** R14-QWEN-01 and HUM-R08-02/06. Eight existing continuous shoulder curls keep their root-to-tip geometry; broad reflection strength is reduced and the long valleys now have unequal start/end phases. Thirteen short curved light/dark fibres follow each sampled lock normal, with staggered ends. Braid crossing heights change below the same root; eleven curved fibres per crossing and tapered exiting contact shadows replace the repeated triangular stamp. No new lock, hat ornament or native crop conceals a gap.

**Cloth — elbow compression and near flap.** R14-QWEN-01 and HUM-R08-01/06. wideSleeve gains three short filled compression/return faces on each actual target elbow/upper-arm axis, masked inside its existing sleeve. Long hanging-sleeve sheen is reduced to 38 percent of the prior overlay. shoulderWrap gains three separately filled cool dark returns and narrower reflected faces on the broad near flap between its own shoulder lip and elbow turn. Silhouette, gold piping, cuff and waist connection remain. Metal keeps warm narrow glints while cloth has short cool returned faces.

**One body intervention — fan palm heel/thumb root.** R14-QWEN-03. qwenStandardGrip expands the hypothenar heel and thumb-root contour only. Its convex outer heel, short warm underside and thumb mound now have visible thickness. Curled fingertip endpoints, gripPoint [49.3,76.8], anatomical wrist [45,82], handAttachment [45.2,86], y86 partition and the entire forearm contour stay fixed. The bare independent hand, rear glove palm and front thumb all use the same revised source paint. No clothing patch hides the nude intervention.

Independent body changed-pixel bounds at 3x, expressed in 140×226 stage coordinates: {"left":26.333333333333332,"top":76.33333333333333,"right":36,"bottom":86}. Nude and glove/fan closeups use direct SVG rendering at 16x/12x. A fuller outer contour is visible in both, with the unchanged wrist narrowing beneath it. The source contour changes are local around the original palm x41–51/y79–84 before the retained forearm/arm transforms. No unrelated body contour is edited.

## Material and attachment protection

Confirmed cold shoulder openings, thin straps and anatomical gold wraps are retained. Neck/collar, chest/bodice, sash/waist, sleeve/upper-arm and cuff/wrist retain their existing contours/anchors. Fan hub, staves and grip masks stay registered; its front-finger split uses the same shape as the bare palm. Bag chain/lowered hand, both shoes, feet and knees remain unchanged. The left-arm SVG serializes full palm paint inside its distal clipping definition, so its file changes even though the visible body difference is confined to the hand. Gold-band masks also serialize that forearm; actual metal paths and whole masked band pixels are verified unchanged at 6x. The standard prop layer changes only because its behind-hand occlusion mask follows the revised palm silhouette; fan/bag painted vectors and placements remain unchanged.

The shoulder, neck, chest and sash contours come from the same prior composite. Sleeve paint follows shoulder→elbow and elbow→wrist frames for each actual compatible target; no independent generic pose is substituted. The near flap compression uses its own shoulder lip and elbow-turn coordinates; short reflections end before the original edge. All twelve compatible target geometry hashes and anatomy parcels remain the exact prior frozen native arrangement. Standard-only palm changes do not flow into native target hands.

Standard changed layers: back-hair, body, top, front-hair, hands, prop, fingers. Standard byte-identical layers: back, shoes, bottom, face, features, headwear, effect. Anatomy byte-identical: rear-leg, front-leg, torso, neck, right-arm. Left-arm serialization and hand parcel changes are documented above. Protected head-root and gold components are recorded individually in evidence.json.

## Native sources and regions visually confirmed

Same-edition block/puppet: /review-rounds/round-74/assets/ai/qwen/v-0edf66c771b3921f/reference-body-standard.png; SHA bfb8709a3b18d64b57c51fcb741b9ca0fc26204ab38083dfaf9febaeb7bdd82e. The palm wedge behind curled fingers and puppet wrist-to-hand turn were inspected. They inform the palm-heel thickness without copying an outline. Signed board03 native-body-1/8/9 and saved exact current native palm assemblies show metacarpal thickness and short wrist/finger returns. Their gestures differ; target native hands are kept intact.

- 1014731-482; shape0; region [71,48,11,22]; source ai-workspace\workspace\research\native-material-units\sources\1014731-482\original-frame.svg; SHA e27b3b1103bd5097847342fbc2c2581ce2f9c9da23f1a0869370f534fc30c32c. Curled lock has an outer bend, inner valley and a narrower returning tip; fibres follow each turn.

- 1026875-482; shape0; region [67,14,17,51]; source ai-workspace\workspace\research\native-material-units\sources\1026875-482\original-frame.svg; SHA 89c9fc7f24e63be734e8242bfc85eef132a9e3808ebd316d040aeb46a0163279. Long locks separate into unequal-width reflected strands, with dark valleys and tapered exits.

- 1001072-442; shape0; region [71,90,11,16]; source ai-workspace\workspace\research\native-material-units\sources\1001072-442\original-frame.svg; SHA 0c9ba77d4c610819eb530542bf9e71999cc12f64ef42db383cafc139b0f07a5b. Short converging waist/chest pressure folds; highlights terminate before the contact shadow.

- 1017384-448; shape2; region [65,81,12,16]; source ai-workspace\workspace\research\native-material-units\sources\1017384-448\original-frame.svg; SHA 36caca3267a5621698dbb55ade7c5b0ff9c172277f3ed64973d90030796b0fad. Bodice pressure planes beside the sleeve root; elbow/wrist returns are inspected in the full frame and a separate right-sleeve crop below.

- 1031454-442; shape0; region [56,52,37,27]; source ai-workspace\workspace\research\native-material-units\sources\1031454-442\original-frame.svg; SHA 824111e1fc59140624a21e943acfa9d56caecb622490cf940477dedd8854dfde. Selective short contact shadows and reflected edges at the neck/chest/sleeve.

- 1028247-482; signed native component; region [40,20,61,95]; source ai-workspace\runtime\review-rounds\round-74\assets\native\front-hair\n5.svg; SHA 91b99b90f8506d8759664aa8d3973bb703a534d5bce61760f65e7591c4f9b41b. Signed R14 native long waves: narrow and unequal strand reflections follow the bends and keep root continuity.

- 1005072-482; signed native component; region [46,20,55,90]; source ai-workspace\runtime\review-rounds\round-74\assets\native\front-hair\n8.svg; SHA 669094205464a69db5ddc8b6ec0fd8d8f9013e47b39e4793987f6632a8fa2cf3. Signed R14 black straight locks: root merging and unequal pointed tips; short glints stay within the same lock.

- 1015358-421; signed native component; region [45,90,51,38]; source ai-workspace\runtime\review-rounds\round-74\assets\native\bottom\n2.svg; SHA d3adae7d92d58d30cace29b5d71525c848db24ef1136e822e444f6d5860befef. Waist-loaded black skirt has short pinched valleys and alternating returned hem faces rather than full-height stripes.

- 1017384-448; original full frame; region [80,78,34,57]; source ai-workspace\workspace\research\native-material-units\sources\1017384-448\original-frame.svg; SHA 36caca3267a5621698dbb55ade7c5b0ff9c172277f3ed64973d90030796b0fad. Original right sleeve below elbow: short overlapping folds turn into a narrow rim and dark return beside the wrist; examined as a full frame and this additional crop.

- native-body-1; Exact signed body/face/features/hands assembly; region [72,48,35,43]; source ai-workspace\workspace\qwen\r15\native-study\native-body-1-body.svg; SHA f6ab5b6a4c67f0864c08e38558a2232eb7f9a1df136305ad770ff02826c9cb62. Native raised curled palm: convex heel, distinct thumb root and short inner wrist return. Shape and paint reference only; actual source layers listed.

- native-body-8; Exact signed body/face/features/hands assembly; region [0,48,54,46]; source ai-workspace\workspace\qwen\r15\native-study\native-body-8-body.svg; SHA 49b9500599301846fdf6ff214328ad3feaede5e70296036378254b18018132c1. Exact native upper-limb and palm parcel: finger fan joins a rounded metacarpal pad, with short joint returns. Different gesture; no contour is copied or hidden foot inferred.

- native-body-9; Exact signed body/face/features/hands assembly; region [72,42,42,44]; source ai-workspace\workspace\qwen\r15\native-study\native-body-9-body.svg; SHA e6ab6154670b96a20e009ec8c513c720d21f71f7de935309c534d9b51993c384. Exact native upper-limb and palm parcel: finger fan joins a rounded metacarpal pad, with short joint returns. Different gesture; no contour is copied or hidden foot inferred.

1014731-482 shape0 p14.s0 [71,48,11,22] and 1026875-482 shape0 p6.s0 [67,14,17,51] confirm curved fibres, interrupted peaks and unequal tips. Current signed 1028247-482 waves [40,20,61,95] and 1005072-482 tips [46,20,55,90] provide the same native strand style. 1001072-442 shape0 p0.s13 [71,90,11,16] confirms converging short cloth pressure. 1017384-448 full right-sleeve [80,78,34,57] confirms elbow-to-wrist return thickness; its shape2 p52.s5 [65,81,12,16] is a bodice-side pressure study, not an elbow. 1031454-442 shape0 p19.s0 [56,52,37,27] confirms neck/chest contact planes, and current signed 1015358-421 [45,90,51,38] confirms layered waistband folds. Actual current M1 white 1018139-421 skirt and M2/M3 native neck/shoulder/wrist/waist interfaces were also inspected in signed01/07 and the exact before/after boards.

No new native vector transplant. Existing left 1014731-482 curl region [0,38,65,48] and transform translate(54 45) rotate(12) scale(1.35 1.75) translate(-54 -38) are retained. Original native frames, source hashes and named regions are in native-study/sources.json. Native originals are read only.

## Exact before/after and regression

[Proof index](evidence.html) · [Source/layer/hash ledger](evidence.json) · [Nude palm](palm-nude-before-after.png) · [Glove, wrist and fan](palm-glove-fan-before-after.png) · [Braid](braid-before-after.png) · [Curl strands](curl-strands-before-after.png) · [Sleeve](sleeve-before-after.png) · [F1 sleeves](F1-sleeves-before-after.png). Normal 1x and full 3x boards use the same coordinates and layer ordering. Each before is assembled from exact frozen R14 files, never from a recreated approximation.

R14 fixed cases: qwen--r74--top--n1 / native-body-3; qwen--r74--pair-top_hands--n4 / native-body-1; qwen--r74--pair-top_bottom--n2 / native-body-4. Current cases use their exact signed selections, native pieces, transforms and compatible target geometry. F1 and independent body use their signed full-layer lists. Prior R13 bottom/native6, grouped-hair/native2 and top+hands/native5 replay their actual R14 currentLayers as causal regression. Face-only and expression-only switch/restores replay exact signed lists. Formal sample remains independently locked by the judge.

## Verification and remaining issues

Required node tools/remake/build.mjs qwen and existing role-only node tools/remake/characters/qwen-compatibility.mjs completed. Compatibility structure/source freshness, twelve target geometry hashes, unchanged native anatomy, protected result hashes and signed board hashes checked. Modified source syntax checked. No tests added or run. Offline direct SVG author proofs do not substitute for live browser acceptance or independent scoring.

The curl trajectories and braid volume still require independent reference evaluation; some broad smooth strand surfaces remain. White skirt lower field, blue skirt long valleys and fine embroidery are retained from R14 and remain future material-verification locations. Hat flower/bead layers and small hanging ornaments are still simplified (R14-QWEN-02). Chest/hip/upper-arm volume, lowered palm, other elbow/ankle turns and free forefoot findings are not claimed repaired. The focused palm itself needs independent body review; no gate or score is inferred. Hidden side/back surfaces, animation and the complete wardrobe were not exhausted. Judge owns the next freeze and formal browser evidence.

Modified implementation: qwen.mjs, qwen-standard-grip.mjs, qwen-hair.mjs, qwen-wide-costume.mjs, qwen-compatibility.mjs. Added only qwen-r15-native-study.mjs and qwen-r15-evidence.mjs. Generated files stay under ai-workspace/workspace/qwen. Earlier results, established review hashes, shared runtime/catalog/tooling and other roles were not written.

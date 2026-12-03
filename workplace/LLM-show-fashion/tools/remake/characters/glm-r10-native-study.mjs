// Role-local author evidence; no shared inputs, score or formal sample writes.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const root=fileURLToPath(new URL('../../..',import.meta.url)),repo=path.dirname(root);
const work=path.join(root,'ai-workspace/workspace/glm'),out=path.join(work,'r10'),study=path.join(out,'native-study');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
await fs.mkdir(study,{recursive:true});
const sources=[
 {id:'1005072-482',file:path.resolve(repo,'../qq-show-fashion/fashion/extracted/1005072-482.swf/frames/1.svg'),region:{left:43,top:16,width:46,height:56},confirmed:'Black split fringe: root convergence, curved dark valleys and narrow unequal peaks separate identifiable locks. Full frame and fringe/side-tip region visually confirmed.'},
 {id:'1026875-482',file:path.resolve(repo,'../qq-show-fashion/fashion/extracted/1026875-482.swf/frames/1.svg'),region:{left:35,top:14,width:72,height:92},confirmed:'Long side falls: reflected colour follows the same curve as each dark valley, splits/rejoins through the middle and tapers to unequal ends. Full frame and both falls visually confirmed.'},
 {id:'1001072-442',file:path.resolve(repo,'../qq-show-fashion/fashion/extracted/1001072-442.swf/frames/1.svg'),region:{left:52,top:60,width:34,height:50},confirmed:'White waist/chest pressure forks: local short dark faces are separated by open light cloth; no even ring of shading. Shape0 placed path0/subpath13 is the documented waist fork. This cloth-only layer does not prove skin attachment.'},
 {id:'1031454-442',file:path.resolve(repo,'../qq-show-fashion/fashion/extracted/1031454-442.swf/frames/1.svg'),region:{left:43,top:46,width:65,height:67},confirmed:'Actual neck/collar, shoulders, sleeve hems, wrist and waist: pleated pale edging has thickness beside short selective dark returns. Shape0 placed path19/subpath0 is the documented cloth return; native skin is a comparison, not transplanted.'},
 {id:'1017290-421',file:path.join(work,'../research/official-female-catalog/extracted/1017290-421.swf/frames/1.svg'),region:{left:30,top:88,width:104,height:132},confirmed:'Unequal long gravity folds fan from the waist and change width toward the hem. Shape0 placed path10/subpath0 is the documented long gradient. The original rose overlay is visible but is neither GLM lace nor copied into the new paint.'},
 {id:'1018139-421',file:path.resolve(repo,'../qq-show-fashion/fashion/extracted/1018139-421.swf/frames/1.svg'),region:{left:37,top:90,width:64,height:66},confirmed:'Layered short skirt: compressed gathering at the waist, varied folded planes, darker inner returns and thin separated lower edges. Used as a layering/material guide, not as a GLM silhouette transplant.'},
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
await sharp({create:{width:1740,height:582,channels:4,background:'#f1edf5'}}).composite(gallery).png().toFile(path.join(out,'native-comparison.png'));
if(!process.argv.includes('--native-only')){
 const headPanels=[];
 for(const [i,label]of ['F1','Native face','Face restored','Native expression','Expression restored'].entries())headPanels.push({input:title(label,300),left:i*312,top:0},{input:await sharp(path.join(out,'switch-'+i+'-after.svg'),{density:360}).extract({left:200,top:70,width:300,height:245}).png().toBuffer(),left:i*312,top:34});
 await sharp({create:{width:1548,height:287,channels:4,background:'#f1edf5'}}).composite(headPanels).png().toFile(path.join(out,'face-expression-head.png'));
 const e=JSON.parse(await fs.readFile(path.join(out,'author-evidence.json')));
 e.nativeVisualStudy=sources.map(s=>({...s,file:path.relative(root,s.file).replaceAll('\\','/')}));
 e.signedNativeMaterialBoard={file:'native-R09-material-board.png',source:'results/R09/glm/browser/07-material.png',sha256:sha(await fs.readFile(path.join(out,'native-R09-material-board.png')))};
 e.artDirection={file:'ai-workspace/state/fashion-art-direction.md',sha256:sha(await fs.readFile(path.join(root,'ai-workspace/state/fashion-art-direction.md')))};
 e.currentFullSvgSha256=sha(await fs.readFile(path.join(work,'character.svg')));
 e.sourceFiles=[];
 for(const name of ['glm.mjs','glm-materials.mjs','glm-cloth.mjs','glm-compatibility.mjs','glm-r10-surfaces.mjs','glm-r10-previews.mjs','glm-r10-native-study.mjs'])e.sourceFiles.push({file:'tools/remake/characters/'+name,sha256:sha(await fs.readFile(path.join(root,'tools/remake/characters',name)))});
 for(const [i,item]of e.fixedCases.entries()){
  const a=await sharp(path.join(out,'fixed-M'+(i+1)+'-before.svg'),{density:216}).ensureAlpha().raw().toBuffer();
  const b=await sharp(path.join(out,'fixed-M'+(i+1)+'-after.svg'),{density:216}).ensureAlpha().raw().toBuffer();
  item.beforeAfterPixelsIdentical=a.equals(b);
 }
 e.validation={build:'node tools/remake/build.mjs glm: exit0',compatibility:'node tools/remake/characters/glm-compatibility.mjs: exit0,12 targets',scope:'author structural/hash/render evidence; formal sample and review remain independent'};
 await fs.writeFile(path.join(out,'author-evidence.json'),JSON.stringify(e,null,2)+'\n');
 const text=`# GLM Fashion R10 author handoff

R10 only, after explicit team release. Complete signed R09 report/feedback were read; SHA-256 ${e.prior.reportSha256} / ${e.prior.feedbackSha256}. The before is the exact frozen R09 asset set, input ${e.prior.inputHash}, not an earlier active draft. No new scores, formal sampling, review edits or acceptance claim.

## Specific high-priority repair and actual vector changes

**GLM-R09-01 / standing HUM-R08-06: front-skirt and cuff structure, plus long-hair bands.**

- glm-r10-surfaces.mjs / glmR10ApronPlanes replaces the R08 broad apron plane drawing in glm-cloth.mjs. New main faces follow the waist-chain loading: an outer fan curves down-left, a shorter fork ends around y168, a deeper centre return reaches the hem, and smaller lower gathers vary in length. A rounded light face has a short dark return rather than an uninterrupted wide stripe. Fine diamond stitches follow the flaring surface. Existing R09 relief, sewn border, waist facing, chain, pixel emblem and right-hand cast shadow stay with the skirt.
- glmR10GatheredHem replaces the earlier repeated bright trough treatment. Sixteen unequal gathered faces have differently compressed dark seams and thin returned edges. The hem continues through the same target-specific lower-skirt fit; it does not borrow a boot or change ankle placement. Small individual ruffle lobes differ from R09 while the long skirt outline and clearance remain visually checked.
- glmR10CuffCutwork adds a recessed inner lace band and thirteen smaller unequal eyelets/threads across each existing folded cuff. The shared glmWristRufflePaint call supplies the same added drawing to the standard sleeve and the foreground book-cuff replay, and to the native-compatible sleeves. Existing wrist cuts and cuff clipping remain; no skin is added or removed.
- glmR10FallSurface replaces the R09 long-fall reflected ribbon painter with wider unequal root groups subdivided into finer curved fibres and darker split/rejoining valleys. The same complete1026875 source masks, selectors and rigid transforms contain the paint. R08/R09 fringe, eye clearance, back shell and outer loose-strand silhouettes remain. Straight black long-hair identity is retained.

These are editable paths/gradients in the actual parts and compatibility exports. Hair uses narrow interrupted peaks and dark root valleys; the apron uses soft light faces/pressure returns; the hem has pinched opaque folded edges; lace has recessed holes and thin threads. New paint is authored; no new native contour, skin or rose pattern is transplanted.

## Exact native sources and regions visually confirmed

${sources.map(s=>`- **${s.id}**: x${s.region.left}..${s.region.left+s.region.width}, y${s.region.top}..${s.region.top+s.region.height}. ${s.confirmed} Original SVG SHA-256 ${s.sha256}.`).join('\n')}

The signed R09 07-material board was also viewed:1017386/1017387/1012245 hair roots, fine strands and valleys;1043303 shawl edge/layering;1001072 neck/chest/waist tension;1015358 gathered black skirt returns;1014704 and1018252 layered short-skirt edges. Their physical source paths and hashes remain in the judge's signed ledger. Exact1005072 and1026875 provide the two suited hair examples required by the current art direction. Full1031454 is the practical neck/shoulder/chest/sleeve/wrist/waist attachment guide; cloth-only1001072 does not prove a skin joint.1017290 is a gravity/printed-edge guide; its roses are not treated as GLM lace.

## Material/connectivity impacts and protected neighbours

Changed standard layers: ${e.standardChanges.filter(v=>v.changed).map(v=>v.key).join(', ')}.
Unchanged standard layer bytes: ${e.standardChanges.filter(v=>!v.changed).map(v=>v.key).join(', ')}.
Independent mannequin pixels identical: ${e.mannequinPixelsIdentical}. All twelve bindings unchanged: ${e.compatibilityChanges.every(v=>v.bindingUnchanged)}.

Shoulder and neck roots, blouse/chest/corset seam, sleeve endpoints, palm/forearm parcels, wrist cuts, skirt waist registration, book transform/Z/contact shadow, tail root/back-effect masks and shoe transforms are unchanged. Cuff detail follows the cuff in both actual draw orders. The apron and hem travel with the same skirt fitting rather than a floating overlay. The R09 tail improvement is deliberately retained, not re-labelled as new R10 work.

## Exact proof and author regressions

- [Full R09/R10 before/after](F1-before-after.png) and [normal140x226](normal-size-before-after.png).
- [Hair7x](hair-before-after.png), [apron5x](apron-before-after.png), [skirt5x](skirt-before-after.png), [hem7x](hem-before-after.png), [cuffs9x](cuffs-before-after.png).
- [Face/expression restoration](face-expression-head.png), [book/wrist contact](face-expression-contact.png).
- [Exact native study](native-comparison.png); full sources/regions are saved in native-study. The exact signed native material board is native-R09-material-board.png.
- Fixed R09 M1 shoes/n2, M2 top+hands/n1, M3 bottom/n3: fixed-M1/2/3-before-after.png. M1 unchanged pixels: ${e.fixedCases[0].beforeAfterPixelsIdentical}. M2 carries the shared cuff paint; M3 carries the new skirt on its original native top/palm/feet.
- R08 fixed-case regressions: prior-fixed-0/1/2-before-after.png. Full compatible body1/8/9: compatible-native-body-1/8/9-before-after.png. All unselected native source files/transforms preserved: ${e.authorCases.every(v=>v.unselectedNativePreserved)}.

Before composite matches exact frozen full pixels: ${e.beforeCompositePixelsMatchExactFrozenFull}. After composite matches actual current full pixels: ${e.afterCompositePixelsMatchCurrentFull}. Signed layer references verified: ${e.recordedLayersVerified}. Report, written feedback and all referenced frozen inputs remain unchanged. See author-evidence.json and frozen-input-integrity.json.

Fresh execution: node tools/remake/build.mjs glm; node tools/remake/characters/glm-compatibility.mjs; glm-r10-previews.mjs; glm-r10-native-study.mjs. Current SVG/PNG proof is direct author evidence. Root owns formal freeze/browser review and the independently locked new sample.

## Remaining locations for R11–R15 verification

- GLM-R09-01 / HUM-R08-06: R09 tail cylindrical volume, x98..138,y115..216, remains open; no new tail change this round. Reference cuff motifs remain simplified despite new cutwork. Dense sleeve lace/material outside the two cuffs, chest/sleeve broad highlight faces and right returned panel x84..110,y120..180 remain simplified.
- The new apron short/long folds at x34..72, pre-fit pattern y108..210 (current standard approximately y107..202), and pinched hem pattern y202..215 (standard approximately y192..205) need independent normal-size/6x verification; geometric stitching does not claim complete reference-pattern restoration.
- GLM-R09-02: bare book palm/thumb root, shoulder/clavicle and knee/ankle short skin faces remain unchanged. Preserve the confirmed gesture/contact when addressing them later.
- HUM-R08-06: rear crown and outermost loose long strands still need future refinement. New masked falls x40..99,y43..112 need review with the same original grey-shawl/native-hair cases and restored sleepy face.

## Changed files and scope

${e.sourceFiles.map(s=>'- '+s.file+' (SHA-256 '+s.sha256+')').join('\n')}

Generated files are confined to ai-workspace/workspace/glm; R10 proof/handoff is in r10. Existing source copies are preserved in active-before. Earlier results, signed hashes, shared catalogs/runtime/tooling, other roles and test files are not modified.
`;
 await fs.writeFile(path.join(out,'AUTHOR_HANDOFF.md'),text);
 const html=await fs.readFile(path.join(out,'index.html'),'utf8');
 await fs.writeFile(path.join(out,'index.html'),html.replace('</body>','<h2>R10 cloth structure</h2><img style="max-width:100%" src="hem-before-after.png"><img style="max-width:100%" src="cuffs-before-after.png"><h2>Face restoration / native sources</h2><img style="max-width:100%" src="face-expression-head.png"><img style="max-width:100%" src="native-comparison.png"><img style="max-width:100%" src="native-R09-material-board.png"></body>'));
 console.log(JSON.stringify({role:'glm',round:'R10',changedLayers:e.standardChanges.filter(v=>v.changed).map(v=>v.key),handoff:'ai-workspace/workspace/glm/r10/AUTHOR_HANDOFF.md'}));
}

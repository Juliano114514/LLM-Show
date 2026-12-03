// Role-local author evidence; no shared inputs, score or formal sample writes.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const root=fileURLToPath(new URL('../../..',import.meta.url)),repo=path.dirname(root);
const work=path.join(root,'ai-workspace/workspace/glm'),out=path.join(work,'r08'),study=path.join(out,'native-study');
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
for(const [i,file]of ['F1-before.svg','F1-after.svg'].entries())panels.push({input:title(i?'R08 / actual current composite':'R07 / exact frozen composite',410),left:i*422,top:0},{input:await sharp(path.join(out,file),{density:720}).extract({left:50*10,top:25*10,width:41*10,height:30*10}).png().toBuffer(),left:i*422,top:34});
await sharp({create:{width:832,height:342,channels:4,background:'#f1edf5'}}).composite(panels).png().toFile(path.join(out,'fringe-before-after.png'));
const headPanels=[];
for(const [i,label]of ['F1','Native face','Face restored','Native expression','Expression restored'].entries())headPanels.push({input:title(label,300),left:i*312,top:0},{input:await sharp(path.join(out,'switch-'+i+'-after.svg'),{density:360}).extract({left:40*5,top:14*5,width:60*5,height:49*5}).png().toBuffer(),left:i*312,top:34});
await sharp({create:{width:1548,height:287,channels:4,background:'#f1edf5'}}).composite(headPanels).png().toFile(path.join(out,'face-expression-head.png'));
const evidence=JSON.parse(await fs.readFile(path.join(out,'author-evidence.json')));
evidence.nativeVisualStudy=sources.map(s=>({...s,file:path.relative(root,s.file).replaceAll('\\','/')}));
evidence.artDirection={file:'ai-workspace/state/fashion-art-direction.md',sha256:sha(await fs.readFile(path.join(root,'ai-workspace/state/fashion-art-direction.md')))};
evidence.fringeMethod='Native1017386 outer paint boundary with a 0.22px SVG morphological close of fine internal slits; old interior paint replaced by six rooted authored locks. No broad backing or eye-covering patch remains.';
evidence.currentFullSvgSha256=sha(await fs.readFile(path.join(work,'character.svg')));
evidence.sourceFiles=[];
for(const name of ['glm.mjs','glm-materials.mjs','glm-cloth.mjs','glm-compatibility.mjs','glm-r08-surfaces.mjs','glm-r08-previews.mjs','glm-r08-native-study.mjs'])evidence.sourceFiles.push({file:'tools/remake/characters/'+name,sha256:sha(await fs.readFile(path.join(root,'tools/remake/characters',name)))});
for(const [i,item]of evidence.fixedCases.entries())item.beforeAfterSvgBytesIdentical=(await fs.readFile(path.join(out,'fixed-M'+(i+1)+'-before.svg'))).equals(await fs.readFile(path.join(out,'fixed-M'+(i+1)+'-after.svg')));
evidence.validation={build:'node tools/remake/build.mjs glm: exit0',compatibility:'node tools/remake/characters/glm-compatibility.mjs: exit0,12 targets',scope:'author structural/hash/render evidence; no new score or formal sample'};
await fs.writeFile(path.join(out,'author-evidence.json'),JSON.stringify(evidence,null,2)+'\n');
const text=`# GLM Fashion R08 author handoff

This round follows explicit team release and the signed complete R07 report (SHA-256 ${evidence.prior.reportSha256}, input ${evidence.prior.inputHash}). HUM-R08-06 is the primary user priority; GLM-R07-02 is the related clothing defect. No new score, sample, formal review or acceptance claim is generated.

## Actual hair changes

glm-r08-surfaces.mjs / glmR08Fringe replaces the old interior fringe paint with six distinct root-to-tip charcoal locks. Unequal tapered fibres, dark valleys and broken narrow peaks follow each lock. The original1017386 boundary/registration is retained with a **0.22px SVG morphological close** of fine internal slits. Those slits previously exposed skin as bright equal short marks in the actual composite. A broad opaque backing was rejected during author inspection; it is not in the current source. Eye clearance, thick jagged fringe identity and sleepy expression remain visible.

glmR08FallFibres adds two curved, split/rejoined fibre bundles to each complete1026875 mother-fall selection. Native base paint and rigid placement remain; new fibre paint is masked to the real source paint and the existing GLM selectors. This is still straight long hair, not a conversion to curls. Root/cap contacts, rear/front ordering and tips remain at the previous registrations.

## Actual clothing changes

glmR08ApronPlanes replaces the old regular wide bands with three unequal hanging folds, a broad softly returning light face and a short mid-length compression return. Each begins below the unchanged waist, changes width and direction, then returns to the original facing/hem. The material differs from hair: soft cotton gradients and pressure faces rather than dark fibre valleys/narrow reflected peaks. The black underdress, waist chain, border stitching, GLM pixel emblem, returned side panel and lower facing remain. Dense lace and repeated lower ruffle treatment are still incomplete.

## Native examples actually viewed

${sources.map(s=>`- **${s.id}**: region x${s.region.left}..${s.region.left+s.region.width}, y${s.region.top}..${s.region.top+s.region.height}. ${s.confirmed} Original SVG SHA-256 ${s.sha256}.`).join('\n')}

Sources are visual guides; no new1005072 outline, native skin, rose pattern or short material patch is transplanted. Previously disclosed1026875 mother-fall borrowing remains. The native1031454 full clothing/skin frame is the practical neck/shoulder/sleeve/wrist/chest/waist reference; no claim is made that the cloth-only1001072 export proves those skin joints.

## Connectivity and protected work

Current standard changed layers: ${evidence.standardChanges.filter(v=>v.changed).map(v=>v.key).join(', ')}. Other standard layer bytes remain frozen: ${evidence.standardChanges.filter(v=>!v.changed).map(v=>v.key).join(', ')}. Bare mannequin 3x RGBA pixels identical: ${evidence.mannequinPixelsIdentical}. All twelve target bindings unchanged: ${evidence.compatibilityChanges.every(v=>v.bindingUnchanged)}. Shoulder/neck roots, sleeve/wrist cuts, chest/corset contact, waist/skirt registration, native hand parcels, book grip/shadow/Z, tail root and both shoe transforms are retained. No joint or body contour is altered to fit the new paint.

The exact R07 fixed M1 top and M3 shoes remain unchanged. Fixed M2 shows the new hair on the same native grey shawl/black skirt arrangement; original native sources/transforms are unchanged. Additional compatible body1/8/9 and all three old R06 selections are author regressions. Before composition matches the frozen full pixels: ${evidence.beforeCompositePixelsMatchExactFrozenFull}. Verified signed old layer references: ${evidence.recordedLayersVerified}. No earlier result, signed hash, shared runtime/catalog, other role or test file is written.

## Proof and fresh execution

- [Full before/after](F1-before-after.png), [normal size](normal-size-before-after.png)
- [Fringe with actual face](fringe-before-after.png), [hair and long falls](hair-before-after.png)
- [Apron material](apron-before-after.png)
- [Fixed M2 hair/native neck interface](fixed-M2-before-after.png)
- [Exact native regions](native-comparison.png); originals and regions are in native-study
- [Face/expression head and eye clearance](face-expression-head.png), [book/cuff contact sequence](face-expression-contact.png)

Fresh current-source execution: node tools/remake/build.mjs glm; node tools/remake/characters/glm-compatibility.mjs; glm-r08-previews.mjs; glm-r08-native-study.mjs. Exports and hash checks do not establish independent visual acceptance. Current SVG/PNG proof is directly inspected. Root and judge retain the formal freeze, locked sample and scoring authority.

## Remaining locations for R09–R15 verification

- GLM-R07-01: tail root-to-tip volume and feather-like white boundary, approximately x98..138,y115..220, unchanged this round.
- GLM-R07-02: dense sleeve lace, larger black side-curtain fields, and repeated lower ruffles around y200..214 remain simplified. The retained M1 chest U treatment still needs future review.
- GLM-R07-03: bare shoulder/clavicle and book thumb/palm volume remain unchanged.
- HUM-R08-06: rear cap and longest low falls around x38..55/x85..101,y90..145, plus the black skirt/side-return surfaces, need further coarse-mass/fibre/material verification. This round does not claim all hair or clothing fields are resolved.
`;
await fs.writeFile(path.join(out,'AUTHOR_HANDOFF.md'),text);
const html=await fs.readFile(path.join(out,'index.html'),'utf8');
await fs.writeFile(path.join(out,'index.html'),html.replace('</body>','<h2>Actual fringe/face</h2><img style="max-width:100%" src="fringe-before-after.png"><img style="max-width:100%" src="face-expression-head.png"><h2>Native visual references</h2><img style="max-width:100%" src="native-comparison.png"></body>'));
console.log(JSON.stringify({role:'glm',round:'R08',changedLayers:evidence.standardChanges.filter(v=>v.changed).map(v=>v.key),nativeExamples:sources.map(s=>s.id),handoff:'ai-workspace/workspace/glm/r08/AUTHOR_HANDOFF.md',mannequinPixelsIdentical:evidence.mannequinPixelsIdentical}));

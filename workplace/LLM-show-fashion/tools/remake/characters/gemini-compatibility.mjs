import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,wrap,namespace,order} from '../../fashion-character.mjs';
import {ANATOMY_KEYS,validateCompatibilityManifest} from '../pose-contracts.mjs';
import {assertSvgPathCommands} from '../svg-path-commands.mjs';
import {geminiCompatibilityTop,geminiCompatibilityBottom,geminiBoundBoots,geminiKnitMaterial} from './gemini-compatible-costume.mjs';
import {makeGeminiHair} from './gemini-hair.mjs';
import {geminiMaterialProvenance} from './gemini-material.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const repo=path.dirname(root),publicRoot=path.join(root,'ai-workspace/runtime'),contractsRoot=path.join(root,'ai-workspace/workspace/pose-contracts'),out=path.join(root,'ai-workspace/workspace/gemini/compatibility');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const read=async file=>strip(await fs.readFile(file,'utf8'));
const native=async src=>read(path.resolve(publicRoot,'.'+src));
async function save(file,inner){
 const svg=wrap(inner),ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]),unique=new Set(ids);
 assertSvgPathCommands(svg,file);
 if(unique.size!==ids.length)throw new Error('Duplicate ids '+file);
 for(const m of svg.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!unique.has(m[1]))throw new Error('Unresolved reference '+file+'/'+m[1]);
 if(/<image\b|<script\b|<foreignObject\b|\son\w+\s*=|(?:href|src)\s*=\s*["'](?:https?:|file:)/i.test(svg))throw new Error('Active/raster content '+file);
 await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,svg);await sharp(Buffer.from(svg),{density:216}).png().toFile(file.replace(/\.svg$/,'-3x.png'));
 return {svgSha256:hash(svg),bytes:Buffer.byteLength(svg)};
}
const title=(s,w)=>Buffer.from(`<svg width="${w}" height="26"><text x="${w/2}" y="19" text-anchor="middle" font-family="Arial" font-size="12" fill="#554363">${s}</text></svg>`);
export async function buildGeminiCompatibility(){
 const contractBytes=await fs.readFile(path.join(contractsRoot,'contracts.json')),contracts=JSON.parse(contractBytes),catalog=JSON.parse(await fs.readFile(path.join(publicRoot,'catalog.json')));
 if(contracts.nativeHash!==catalog.nativeHash||!contracts.roiRepairVersion)throw new Error('Current repaired native contracts are required');
 const standard={},standardLayerHashes={};for(const key of order){const bytes=await fs.readFile(path.join(root,'ai-workspace/workspace/gemini/parts',key+'.svg'));standard[key]=strip(bytes.toString());standardLayerHashes[key]=hash(bytes);}
 const codeHashes={};for(const name of ['gemini.mjs','gemini-anatomy.mjs','gemini-standard-legs.mjs','gemini-costume.mjs','gemini-hair.mjs','gemini-ears.mjs','gemini-material.mjs','gemini-compatible-costume.mjs','gemini-compatibility.mjs','gemini-regressions.mjs','gemini-human-materials.mjs','gemini-round2-materials.mjs','gemini-round3-surfaces.mjs','gemini-round4-fur.mjs','gemini-round4-preview.mjs','gemini-round5-surfaces.mjs','gemini-round5-preview.mjs','gemini-round5-details.mjs','gemini-round7-tail.mjs']){try{codeHashes[name]=hash(await fs.readFile(new URL(name,import.meta.url)));}catch(e){if(e.code!=='ENOENT')throw e;}}
 codeHashes['gemini-r07-sleeves.mjs']=hash(await fs.readFile(new URL('gemini-r07-sleeves.mjs',import.meta.url)));
 for(const name of ['gemini-r08-hair.mjs','gemini-r08-cloth.mjs','gemini-r09-hair.mjs','gemini-r09-cloth.mjs','gemini-r10-hair.mjs','gemini-r10-cloth.mjs','gemini-r11-hair.mjs','gemini-r11-cloth.mjs','gemini-r12-hair.mjs','gemini-r12-cloth.mjs','gemini-r13-hair.mjs','gemini-r13-cloth.mjs','gemini-r14-hair.mjs','gemini-r14-cloth.mjs','gemini-r15-hair.mjs','gemini-r15-cloth.mjs'])codeHashes[name]=hash(await fs.readFile(new URL(name,import.meta.url)));
 const manifest={contractVersion:'fashion-pose-compatibility-v1',character:'gemini',nativeHash:catalog.nativeHash,nativeRoiRepairVersion:contracts.roiRepairVersion,contractSha256:hash(contractBytes),standardLayerHashes,codeHashes,standard:'../character.svg',sourceRound:75,iteration:'R15 / R14-GEMINI-01 and HUM-R08-06: three crown clefts with twenty-one rooted fine lock bodies; short matte sash compression faces. Exact R14 cheek/chest hair, rear hair, sleeve folds, all joints, body and ornaments retained',purpose:'Only native-containing mixes select these target-bound layers. Gemini standard illustration gesture is preserved separately. Exact skin and hand parcels are transparently reused; all clothing, accessories and footwear remain Gemini designs.',poses:{}};
 const panels=[],fullPanels=[];
 const knitMaterial=await geminiKnitMaterial(repo);
 const mixedBackHair=namespace((await makeGeminiHair({repo,compatibilityRoot:true})).backHair,'gemini-part-back-hair');
 const slot=id=>catalog.slots.find(s=>s.id===id).native[0].src;
 const head=namespace(await native(slot('face')),'gmc-native-face')+namespace(await native(slot('features')),'gmc-native-features')+namespace(await native(slot('front-hair')),'gmc-native-fringe');
 let i=0;
 for(const [id,target] of Object.entries(contracts.poses)){
  const anatomy={},rawParts={},provenance=[],hashes={};
  for(const key of ANATOMY_KEYS){
   const entry=target.parts[key],raw=await native(entry.src),rel=`${id}/anatomy/${key}.svg`;rawParts[key]=raw;
   hashes['anatomy.'+key]=await save(path.join(out,rel),namespace(raw,'gmc-'+id+'-anatomy-'+key));anatomy[key]=rel;
   provenance.push({part:key,kind:'exact target native skin interface',nativeBorrowing:'Original local contour, gradient, visible-part ownership, clip and stage placement retained for this native-containing variant.',sourceCandidateId:entry.candidateId,sourceGeometryHash:entry.geometryHash,sourceHashes:entry.sourceHashes,sourceRefs:entry.sourceRefs,sourceGeometryIds:entry.sourceGeometryIds});
  }
  const handParts=[];
  for(const side of ['screenLeft','screenRight']){
   const a=target.anchors.upper[side],file=path.join(contractsRoot,a.nativeParcelSrc),bytes=await fs.readFile(file);
   handParts.push(namespace(strip(bytes.toString()),'gmc-'+id+'-'+side+'-complete-hand'));
   provenance.push({part:'hands.'+side,kind:'original complete hand plus forearm stub',source:a.nativeParcelSrc,sourceSvgSha256:hash(bytes),attachment:a.handAttachment,stub:a.nativeStubSrc,changes:'No paint/path/position change. Complete native parcel retained at its own arm-family coordinates; Gemini cuff is drawn at the measured semantic cut, not only the anatomical wrist.'});
  }
  const hands=handParts.join(''),body=await native(target.nativeBodySrc);
  const pieces={...standard,body,hands,fingers:'','back-hair':mixedBackHair,top:geminiCompatibilityTop(target.anchors.upper,{screenLeft:rawParts['left-arm'],screenRight:rawParts['right-arm']}),bottom:geminiCompatibilityBottom(target.anchors.lower),shoes:geminiBoundBoots(target.binding.shoeOffsets,knitMaterial)};
  const layers={};for(const key of order){const rel=`${id}/parts/${key}.svg`;hashes[key]=await save(path.join(out,rel),namespace(pieces[key],'gmc-'+id+'-'+key));layers[key]=rel;}
  provenance.push({part:'top/bottom local pressure material',kind:'native curve geometry, new own paint',source:'1017384-430 shape0 paths2/3/6/8/9/11 and1017384-448 shapes2/4 selected cloth planes',changes:'Only local closed native pressure-curve geometry is placed inside own cropped bodice/sleeves/short skirt. R10 long panels use separately authored fold geometry. Original source red paint/color transforms, garment contours, skin, lace and motifs are excluded; new navy/ivory palette is explicit.'},{part:'top',kind:'new Gemini clothing using native arm as sewing pattern',nativeBorrowing:'Target upper-arm outline and local skin planes retained beneath broad drapes and recolored navy as exact sleeve coverage. No native garment is substituted.',changes:'Own cropped mandarin collar, crossed violet chevron bodice, white inset hanging bell sleeves, gold seams, measured-cut cuffs and faceted four-point stars; three explicit upper-family patterns.'},{part:'bottom',kind:'new Gemini skirt and target-thigh garter',changes:'Own asymmetrical draped ivory lining, layered navy skirt, expanded pelvis side facings and four-point stars. Garter follows target annotated visible thigh direction; crossed hidden limb identity remains uncertain.'},{part:'shoes',kind:'new Gemini default-registered platform shoes and knitted warmers',nativeBorrowing:'Only white-cap local closed pressure-fold paint from1017387-424/427 (y153..166.5) is rigidly translated into independently drawn warmer contours and recolored ivory/lilac; source outlines and whole native shoe/boot excluded.',changes:'Original white pressure-paint units rigidly registered to ankle compression within own warmers, new uneven lower soft returns, cuff ribs, violet platform vamp, gold star and iridescent sole. Each physical side is transformed by official translate(dx dy) rotate(angle 0 0), once.'});
  provenance.push({part:'back-hair',iteration:'R55',construction:'For mixed native sets, the complete crown root and four nape anchors share a muted overlap tone that blends into the original violet. Temple rolls use the matching contact ramp. The same contours, source brush planes and pink-lavender lower falls remain in place.'},...geminiMaterialProvenance());
  provenance.push({part:'front-hair',iteration:'R11',construction:'Seventeen closed unequal subordinate locks follow the six unchanged R10 envelopes. Root convergence, varying widths, split/rejoin and staggered tips replace the R10 long uniform divisions. All outer envelopes, ahoge and rear hair unchanged.',nativeBorrowing:'New front lock geometry is authored; visual references 1005072-482, 1014731-482 and 1026875-482 are not full hairstyle transplants.'},{part:'bottom.long-drapes',iteration:'R11',construction:'Accepted R10 free-edge contours and lower returns remain exact. New closed compression pockets and narrow lilac lining reveals divide the upper loaded planes; cloth crests are shorter and warmer than blue hair. Waist roots, hip-slope adaptation and hanging star/link endpoints remain exact.',nativeBorrowing:'Old long-panel native pressure patches and R09 long-band surface stacks are retired. Current panel contours and fold geometry are authored, visually informed by 1031454-442,1018139-421,1017290-421 and R09 native1018252-421 tier returns.'});
  provenance.push({part:'front-hair/back-hair',iteration:'R12',construction:'Unequal cleft tips replace three single crown/fringe leaf ends; R11 rooted surface curves remain. Two native inner tip packets and R08 lower strand overlay are retired; four complete authored subordinate curls follow the lower main falls. Native outer curls, root shell, temple rolls and long mothers retain exact placement.',nativeBorrowing:'New tip/inner-curl geometry is authored, visually informed by1005072-482,1014731-482,1026875-482. Existing retained native rear donors remain disclosed.'},{part:'top.sleeve-shell',iteration:'R12',construction:'Closed matte load pocket, rolled secondary fold, narrow reverse and short interrupted crest follow eight explicit standard/arm-family sewing plans. Painted inside the existing shell before the unchanged ivory facing. Sleeve shell/facing/seam/hem, upper bands, measured cuff cuts, collar/bodice and skin/hand parcels do not move.',nativeBorrowing:'New fold geometry is authored; visual references1031454-442 and1017384-448, with1001072-442 shoulder/chest load in the current native board.'});
  provenance.push({part:'front-hair and top.lining',iteration:'R13',construction:'Six unchanged R12 front envelopes receive dark root/valley beds and unequal expanded closed subordinate lock volumes with sparse fibres. Ivory linings gain short unequal pockets, rolled faces and broken crests inside exact existing facing clips across eight sewing-family plans. No cuff/shoulder band, chest/collar, waist, rear hair, body/hand parcel, ornament or shoe registration changes.',nativeBorrowing:'New R13 geometry is authored; visual comparisons:1005072-482,1026875-482,1014731-482 hair;1001072-442 pale cloth,1031454-442 short dark returns,1017384-448 sleeve pressure.'});
  provenance.push({part:'back-hair and bottom.drapes',iteration:'R14',construction:'Authored unequal curl volumes cover subdued isolated lines inside original native outer-curl alpha masks. Existing native source geometry and rigid placements remain. Short drape compression folds and matte lips stay within unchanged panel cuts; waist roots, stars, all anatomy, front hair and full top unchanged.',nativeBorrowing:'Existing1014731-482 outer packets supply retained silhouette masks; new body/fibre geometry authored. Visual cloth references1031454-442 and1015358-421.'});
  manifest.poses[id]={targetGeometryHash:target.targetGeometryHash,targetSvgSha256:target.targetSvgSha256,layers,anatomy,binding:{...target.binding,officialShoeOffsetsAlreadyApplied:true,shoeGeometryMode:'already-positioned-stage-space-variant',applyShoeOffsetsAgain:false,partFamilyMap:target.families},hashes,provenance};
  const neutral=namespace(body,'gmc-neutral-body')+head+namespace(hands,'gmc-neutral-hands');
  const joined=namespace(body,'gmc-interface-body')+namespace(pieces.shoes,'gmc-interface-shoes')+namespace(pieces.top,'gmc-interface-top')+head+namespace(hands,'gmc-interface-hands');
  const composed=order.map(k=>namespace(pieces[k],'gmc-full-'+k)).join('');
  await save(path.join(out,id,'native-reference.svg'),neutral);await save(path.join(out,id,'top-interface.svg'),joined);await save(path.join(out,id,'full-compatible.svg'),composed);
  const nr=await sharp(Buffer.from(wrap(neutral)),{density:144}).png().toBuffer(),jr=await sharp(Buffer.from(wrap(joined)),{density:144}).png().toBuffer(),fr=await sharp(Buffer.from(wrap(composed)),{density:144}).png().toBuffer();
  const left=(i%4)*600,top=Math.floor(i/4)*520;
  panels.push({input:title(id+' / native',280),left:left+8,top:top+2},{input:nr,left:left+8,top:top+34},{input:title('Gemini / measured interfaces',280),left:left+302,top:top+2},{input:jr,left:left+302,top:top+34});
  fullPanels.push({input:title(id+' / Gemini design',280),left:(i%6)*300+10,top:Math.floor(i/6)*520+2},{input:fr,left:(i%6)*300+10,top:Math.floor(i/6)*520+34});
  console.log(JSON.stringify({character:'gemini',target:id,upper:target.families['left-arm'],foot:target.footType,targetHash:target.targetGeometryHash}));i++;
 }
 const validation=validateCompatibilityManifest(manifest,contracts);if(!validation.valid||Object.keys(manifest.poses).length!==12)throw new Error(validation.errors.join('\n')||'Expected12 targets');
 manifest.validation={...validation,artReview:'Not independently assessed. Matching native paths and successful rendering are not an integration98/identity90 pass.'};
 await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 await sharp({create:{width:2400,height:1560,channels:4,background:'#f0ebf4'}}).composite(panels).png().toFile(path.join(out,'twelve-interfaces.png'));
 await sharp({create:{width:1800,height:1040,channels:4,background:'#f0ebf4'}}).composite(fullPanels).png().toFile(path.join(out,'twelve-designs.png'));
 return manifest;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))await buildGeminiCompatibility();

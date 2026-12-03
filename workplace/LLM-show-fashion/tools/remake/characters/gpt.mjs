import {path as p,line as l,group as g,tress,replaceComponent} from '../../fashion-brushwork.mjs';
import {hairPalettes} from '../../fashion-hair-surface.mjs';
import {sourceFaithfulGptAnatomy,gptNativeArmTransforms} from './gpt-source-anatomy.mjs';
import {completeGptBack,gptTailRoot} from './gpt-tail.mjs';
import {rebuildGptHair} from './gpt-native-hair.mjs';
import {gptClothProvenance} from './gpt-native-materials.mjs';
import {gptNativePumps,gptFootwearProvenance} from './gpt-footwear.mjs';
import {softGptBodice} from './gpt-materials.mjs';
import {gptStoneHorns,gptPointedEar} from './gpt-human-materials.mjs';
import {gptSewnGown,gptSewnClothProvenance} from './gpt-cloth-mothers.mjs';
import {gptCollarSleeve,gptPresentingSleeve,gptPinchedCollar} from './gpt-collar-pose.mjs';
import {gptRibbonKnot,gptMetalDrop,gptSilkTassel} from './gpt-jewels.mjs';
import {gptStandardFootContacts} from './gpt-standard-feet.mjs';
import {gptR12Eyes,gptR12EyeStudy} from './gpt-r12-eyes.mjs';
import {gptR12ShoulderClasp} from './gpt-r12-material-detail.mjs';
import {gptR23LegGarter} from './gpt-r23-leg-garter.mjs';

const P={edge:'#a495b3',shadow:'#c9bdd8',deep:'#aa9bbd',light:'#fffdfd'};
const tag=(name,s)=>g('gpt-remake-'+name,s);

function gptCrownAccent(){
  const c={...hairPalettes.gpt,base:'#e8e1f0',mid:'#f4eff8',shadow:'#c9bdd8',light:'#fffcff'};
  // Start under the part on the common scalp, rise off the crown and taper
  // into the open sweep visible above the illustration's silver forelock.
  return tress('gpt-remake-hair-ahoge',[[70,24,.76],[68.3,21,.8],[67.6,18.1,.67],[68.1,15.5,.56],[69.9,14.2,.47],[72.2,14.6,.36],[73.4,16.4,0]],c,{front:true,density:12,shine:.48});
}

function hipJewels(){
  const ink='#8d7c9f';
  const rose=(name,x,y,size)=>gptRibbonKnot(name,x,y,size);
  const tassel=(x,y,h)=>gptSilkTassel('waist-'+String(x).replace('.','_'),x,y,h);
  return tag('front-hip-rosettes-chains-and-tassels',
    p('M56.6 107.95C64.4 113.55 75.6 115.65 86.1 109.05L86.3 109.55C75.7 116.35 64.1 114.2 56.4 108.45Z','#a68bb9','#8d749e',.08)+l('M56.6 107.9C64.4 113.4 75.6 115.5 86.1 109','#fdfaff',.22)+
    l('M58.1 109.2C61.8 112.8 65.6 116.1 70.6 117.1C75.1 118.1 80.5 116.8 84.7 113.3',ink,.3)+
    rose('left-signature-hip-rosette',55.7,105.8,1.25)+rose('right-signature-hip-rosette',86.4,106.8,1.35)+
    [[61.8,112.4],[69.2,114.5],[77,114.2],[82.2,112.2]].map(([x,y],i)=>gptMetalDrop('waist-drop-'+i,x,y,.75)+l(`M${x} ${y+2}L${x} ${y+4.1}`,ink,.19)+tassel(x,y+4.1,3+i*.6)).join('')+
    l('M85.8 110.4C85.6 115.5 85.3 120.3 84.8 123.9',ink,.35)+p('M84.8 121.8l1.7 2.6-1.7 3.4-1.7-3.4Z','#fcfaff',ink,.27)+l('M84.8 122.5v4.3',P.shadow,.16)+l('M84.8 127.8v2.2',ink,.24)+tassel(84.8,130.2,6.9));
}

function replaceHornGroup(svg){
  const m=/<g\b[^>]*\bid="[^"]*faceted-horns"[^>]*>/.exec(svg);
  if(!m)throw new Error('Original GPT horn group missing');
  const open=m.index+m[0].length;let depth=1;
  for(const part of svg.slice(open).matchAll(/<\/?g\b[^>]*>/g)){depth+=part[0].startsWith('</')?-1:part[0].endsWith('/>')?0:1;if(!depth)return svg.slice(0,m.index)+gptStoneHorns()+svg.slice(open+part.index+part[0].length);}
  throw new Error('Unclosed GPT horn group');
}

export async function remake({pieces,repo}){
  const out={...pieces},faithful=await sourceFaithfulGptAnatomy({repo}),parts=faithful.parts;
  out.back=completeGptBack(pieces.back);
  out.body=Object.entries(parts).filter(([id])=>id!=='hands').map(([,svg])=>svg).join('');
  out.hands=parts.hands;
  out.fingers='';
  const materialHair=await rebuildGptHair({repo,accent:gptCrownAccent()});
  out['back-hair']=materialHair.back;out['front-hair']=materialHair.front;
  out.top=gptCollarSleeve()+gptPresentingSleeve(gptNativeArmTransforms.right)+softGptBodice({standardTurn:true})+gptPinchedCollar()+gptR12ShoulderClasp();
  const legGarter=await gptR23LegGarter(parts['front-leg']);
  out.bottom=legGarter.markup+gptSewnGown();out.shoes=gptNativePumps();
  out.prop+=hipJewels();
  // The cheek edge and temple hair both pass in front of the ear root.
  out.face=gptPointedEar(out.face);
  out.features=replaceComponent(out.features,'mouth',g('mouth',l('M68.5 47.32C69.2 47.16 70.2 47.12 71.1 47.26','#b7837c',.25)+l('M69.2 47.86C69.8 48 70.3 47.95 70.8 47.81','#e4aa98',.16)));
  out.features=gptR12Eyes(out.features);
  const roseBase=p('M85.5 28.8C85.5 27.1 87.4 26.4 88.4 27.7C90.2 27.4 91.3 29.2 90.4 30.7C91.1 32.4 89.9 34 88.3 33.6C86.9 34.8 84.9 33.9 85 32.2C83.6 31.4 84 29.5 85.5 28.8Z','#faf6fe','#a294b0',.17);
  // The former flat-horn highlights were added outside the original horn
  // group. They cannot follow the new curved bone boundary or its rotation.
  const currentHornBase=replaceComponent(out.headwear,'gpt-balance-horn-turns','');
  out.headwear=tag('opaque-returning-side-rosette',roseBase)+replaceHornGroup(currentHornBase)+tag('horn-and-pendant-silver-edges',l('M86.6 45.8C87.3 46.9 87.5 48.3 87.2 49.5','#fffdfd',.2));
  return {pieces:out,anatomy:{parts},analysis:{
    pose:'The near foot carries the standard stance under the counterturned chest and pelvis. The farther foot is lifted behind the skirt. The inward hand pinches the collar and the raised cupped palm approaches the cloud.',
    r23LegGarter:legGarter.registration,
    proportions:{head:'Original Fashion face geometry retained',sourceUpper:'1000016-436 neck and clavicle with authored thorax',sourceLower:'Authored around the standard body-studies joint observations',leftWholeArm:'Authored continuous collar arm and complete opposing-thumb grip, shared anatomy/outfit',rightWholeArm:'1023350-421 upper arm with authored elbow/forearm and open palm fitted to the raised standard cuff',rigidTransforms:{right:gptNativeArmTransforms.right,left:'identity authored collar grip'}},
    sources:['ai-workspace/resources/references/gpt.jpg','ai-workspace/resources/base/female-base.png','qq-show-fashion/fashion/extracted/1000016-436.swf/frames/1.svg','qq-show-fashion/fashion/extracted/1000017-448.swf/frames/1.svg','qq-show-fashion/fashion/extracted/1023350-421.swf/shapes/1.svg','ai-workspace/previews/swf-poses.png','ai-workspace/previews/swf-brushwork-reference.png'],
    changes:['R27 feedback applied without inheriting its scores. The standard left arm and complete collar grip are explicitly authored from native/illustration study; no hidden native bouquet fingers are claimed recovered.','GPT own high collar/lacing, detachable long bell sleeves and high-slit asymmetric pearl gown remain. Complete1001072 white-shirt chest/waist paint and1017384 original sleeve/gravity-fold constructions supply cloth volume inside these own sewing boundaries.','Upper and forearm native sleeve paint is rigidly aligned to the own elbow/wrist; the standard collar sleeve now follows the changed bare wrist. Native-target interfaces remain unchanged.','The former smooth horn wrap highlight is replaced with unequal curved matte plates and stepped outer taper; the pointed ear keeps its original-root placement and natural hair occlusion.','Hip/hem flowers now use the folded opaque GPT ribbon-knot material already used for the shoes; complete tail/root remains.','Front-hair is byte-preserved fromR27. Two complete native hair fall bridges refine the back-shell/mid-length density transition; no fine-line array is added.'],
    bodyReferenceMetrics:{method:'compare.mjs 8x alpha>=128 outer spans, interpreted against the actual original body/foot-pose family',sourceNeckAndThorax:'1000016-436',sourceLowerPose:'1000502-406',note:'Current measurements are in proportion-comparison.json; no fixed percentage or perceptual artistic pass is inferred from local source reuse.'},
    sourceFaithfulAnatomy:faithful.provenance,
    nativeBorrowing:faithful.provenance.nativeBorrowing,
    completeTail:{root:gptTailRoot,scope:'The tapered root is anchored behind the pelvis in standard and twelve native-target back layers. The same silhouette continues into a rounded lower return.'},
    standardCuffOcclusion:'The standard collar cuff follows its returning forearm. The new presenting cuff has an axis perpendicular to the palm join, with no hand clipping mask.',
    referenceRefinementR09:{input:'R08 c53ca78a62bcdb682a8ec70af1153d3e5ff4ed14b5d3c00aa47520245432db87',findings:['GPT-R08-01','HUM-R08-06'],bodice:'A newly authored cut-and-loaded surface replaces the complete transferred 1001072 shirt paint and the accumulated triangular patches. 1001072-442 is now a visual load/pressure reference for this body piece. Original neckline, lacing, collar and hem interface stay.',sleeveAndHem:'A bounded bell mouth/lining return follows each sleeve fall; two observed left sleeve tails gain unequal folded lower outlines. Near-ground hem returns have short depth/shadow planes below the retained embroidery.',hair:'Only the actual front-right-upper curl receives a restrained broad light face, concave valley, interrupted peaks and unequal rooted fibres.',protected:'All anatomy, both shoe bindings, face/expression, wings/tail, R08 gown curtain construction, slit reverse and lower front curl groups. Independent scoring pending.'},
    authorR07Feet:{contacts:gptStandardFootContacts,construction:'Both distal silhouettes now distinguish ankle, heel, arch and forefoot inside the retained R06 pump volumes. The naked forefeet do not substitute the shoe contour. Standard shoe transforms and all native-pose shoes are unchanged; no global body scaling.',prior:'R06 signed finding GPT-R06-01',status:'Author candidate, no score.'},
    hairMaterialSource:materialHair.source,
    clothMaterialSource:gptClothProvenance(),
    sewnClothMother:gptSewnClothProvenance(),
    referenceRefinementR10:{input:'R09 c421bae1768e83ee1bce132ab21c4df8530438a505d1f7bc31bce82407b12e52',findings:['GPT-R09-02','GPT-R09-01','HUM-R08-06'],body:'Actual 1000016-436 native thorax and unequal gathered chest surface replace the flat study bar within the retained torso silhouette. Local right deltoid gains a rounded convex root and side plane. The near forefoot gains unequal toe volumes and a finite front plane; far heel and forefoot gain physical side thickness.',hairAndSleeve:'One left chest-side mother fall now turns through unequal rooted bundles, concave valleys and short tapered highlights. A finite-width bent satin facing and muted lining replace the standard collar-sleeve end patch.',protected:'R09 cut-and-loaded costume bodice, collar/lacing, gown/slit reverse, both pump transforms, wrists/hands/face/gesture and all native-target body/hand/foot contracts. Independent judging pending.'},
    referenceRefinementR11:{input:'R10 9c545c52fa69f1603b018c7edfe85bd928d2fdae33f317be1f72d6d2110ca695',findings:['GPT-R10-01','HUM-R08-06'],hair:'Whole repeated native curl mother paths are repainted into unequal rooted bundles with fine source residue and narrow interrupted peaks; original alpha silhouette, root placement, crown and complete ends remain.',cloth:'The standard collar sleeve and default native-target lower sleeve ends gain finite bent facings and a lining plane. One collapsing grounded front hem fold links to a short local vertical load valley. No body, shoe, eye, wing, hand, cuff or accepted chest/waist geometry changes.',unresolved:'Other sleeve families, broad upper gown fields, wing membrane and chain separation, eye precision remain independently unverified.'},
    referenceRefinementR12:{input:'R11 35eeaf43ebe81e2b16670a41adb334bd6a4196fa57ecb401466940fcc76fd8b4',findings:['GPT-R11-01','GPT-R11-02','HUM-R08-06'],eyes:gptR12EyeStudy,wing:'Original membrane outline/root/rib connections retain their geometry. Lower-gloss broad turning planes, narrow muted ribs and darker concave edge returns separate membrane from satin; tail protected.',detail:'Three interlinked small metal loops sit on the measured shoulder-sleeve band from the original JPG, with pose-family placements and narrow metal glints.',hair:'A continuous concave side-return and reflected fibres deepen the whole implicated left native curl mother before every retained placement.',cloth:'A short root-pressure fold and satin turning plane follow the diagonal hip drape; all R11 grounded/sleeve facings, R09 bodice, cuffs and body are retained.',unscored:true},
    referenceRefinementR13:{input:'R12 10c80136ebebc13cd91cb03d5bc5714057b59b08c8991f0a0681359632c5e1c5',findings:['GPT-R12-01','HUM-R08-06'],cloth:'Selected standard collar sleeve and pose0 lowered-left sleeve tails are redesigned as a fuller near satin face, separate matte rear lining, deep closing pocket and a finite rolled hem. The old thin local tip treatments in those selected areas are replaced. Cuffs, wrists, hands, torso and all skirt/slit/grounded returns stay.',hair:'Whole right mother paint changes from four superimposed tress arrays to two unequal curved faces, a dark actual concavity, a light convex turning surface and twenty-two unequal tapered fibres. Original1026875 alpha/placements and complete tips remain;1026879 dark curl valleys supply the visual construction reference.',protected:'R12 eye opening, full features/face, wing membrane/clasp, all body/feet/shoes, R12 diagonal pressure, R11 grounded hem and R09 chest/waist remain.',unscored:true},
    referenceRefinementR14:{input:'R13 60b35755924fb555dc47daf4449d1c7467d601283f69aac877a1ed9a9391e980',findings:['GPT-R13-01','HUM-R08-06'],chest:'Narrow bias binding and rectangular slider follow the original JPG collar-to-bust-side path, with separate satin face, short contact shade and converging pressure reflection. The accepted R09 load surface/lacing, collar boundary and torso are retained.',cloth:'The standard cloud-side and native pose0 opposite lower sleeve tail gain a finite turned satin facing, separate muted reverse and closing lip. Existing cuff contacts and silhouettes, R13 collar-side weighted bell and entire gown/slit remain.',hair:'The implicated whole left curl mother uses three unequal rooted bundles with reduced overlap density, two short curve-following dark valleys, unequal divided fibres and interrupted narrow peaks. R13 right curl paint/transition, original alpha/placements, R42 ends and head roots remain.',protected:'All standard/native anatomy and shoe contact; R12 narrow-eye face/features, wing/linked clasp, R13 right curl and weighted left sleeve, R09 chest/waist load, gown/slit/grounded returns; pose and identity.',unscored:true},
    referenceRefinementR15:{input:'R14 cfba9cff317508ad2a67036049680e38287cc4a542fa01b9a7337e81a24ff799',findings:['R14-GPT-01','R14-GPT-02','HUM-R08-06'],cloth:'The wide right-front lower curtain is re-painted as a loaded opaque cloth face, unequal short compression pockets, diffuse released outer plane and a thick doubled outer hem. Old R60 long pressure/bright fragment overlays in this selected curtain are replaced. Original cut/slit, waist, all body/shoe and R14 top/sleeve contacts stay.',hair:'Whole left curl mother changes from overlapping repeated S tress arrays and local overlays to interlocking unequal front/inner faces, a wide-to-pinched upper valley, a separate short lower return, three interrupted peaks and fifteen unequal rooted fibres. Original alpha, root/rigid placement, R42 ends and whole right curl remain.',references:['Original GPT JPG front drape/hem crop [700,2220,1950,3150]','R14 1015358-421 weighted hem pockets','R14 1018139-421 white stacked returns','R14 1028247-482 unequal curled bundles','R14 1005072-482 narrow curved valley'],protected:'R14 loaded chest bias binding and sleeve facings, full top, R12 eyes/wing clasp, all anatomy/face/hands/feet/shoes/props/pose, R06 slit reverse and R11 existing grounded pocket; original garment cut/waist registration and native target bindings.',unscored:true},
    standardCollarPose:faithful.collarPose,
    referenceRefinementR40:{source:'ai-reference/gpt/standard.jpg, ZipZipPipe p03',zone:'bottom curtain and inner slit return',change:'The screen-right curtain crosses the rear shin and falls into a fuller hem. A bounded lavender silk return follows the same sewn opening and tucks into the hem. The original gravity-fold construction continues inside the edited silhouette.',reviewStatus:'Pending independent IAB review of full outfit and bottom mixing.'},
    referenceRefinementR43:{source:'ai-reference/gpt/standard.jpg, ZipZipPipe p03',zone:'collar fold, stage x64.3–76.8/y51.7–59.7',change:'A cool lavender satin turn crosses the collar diagonally and closes at a small pale clasp. The neckline boundary and adjacent hand-to-tab contact use the existing geometry for every pose.'},
    referenceRefinementR46:{
      grip:{wrist:[51.9,75],indexPad:[62.3,64.6],thumbPad:[62.3,65],elbow:[45.1,89]},
      cloudArm:{upperJoinY:75.2,innerElbow:[91.8,86.9],wrist:[103.8,80.4],indexTip:[120.2,68.1],method:'The forearm is redrawn below the retained native upper arm to round the inner elbow. A continuous upturned palm meets the same cuff and fans five unequal digit silhouettes toward the cloud.'},
      source:'R45 reviewed hand and elbow details; ZipZipPipe p03 collar contact and open presenting palm.',
    },
    referenceRefinementR45:{
      registration:{stage:[140,226],axisX:70,hairRoot:[70,24],neckTop:[70,50.5],method:'Native standing face/feature geometry and the 436 neck keep their original stage coordinates. The open crescent grows from the common hair-root datum into the native-derived parted front; native-targets use the standard head layers.'},
      standardCollarArm:{shoulder:[55,54.9],elbow:[45.1,89],wrist:[51.9,75],pinch:[62.3,64.2],change:'A shorter folded arm now broadens below the deltoid, turns at a rounded elbow and narrows at the existing grip. The cuff and elbow drape follow its silhouette.'}
    },
    referenceRefinementR44:{
      sources:[
        {path:'ai-reference/gpt/standard.jpg',sha256:'c47948cd25efcf7ad4a5179288c8452445d57d6dfc379fb27ab6e809a6970157',role:'ZipZipPipe p03 illustration and translucent pale lavender wing paint'},
        {path:'ai-reference/gpt/README.md',sha256:'6d1afef06f033514f2a3390cf03dde24d2025178e158bcf3b359ab7df600d39d',role:'Identity, author and local reference scope'},
        {path:'ai-reference/gpt/A-POSE.md',sha256:'a421be8bebceb1b6e7d077beaf0cf3a8188dd3077518db7f12bc679012ffe3e8',role:'Wing membrane arc, continuous single tail and hair overlap guidance'},
        {path:'ai-reference/gpt/a-pose.png',sha256:'a8783b0d3e3bf3996b1cb83e61305b54986f5de3a057e40dad4b5001e64719f2',role:'Local front/profile/back sheet, used to check wing ribs beneath back hair and the pelvic tail root'},
      ],
      features:'One pelvic-rooted scaled tail, paired wings with a fine pale leading support and a cool lower return, long hair layered in front of the wing roots.',
      change:'Extend a clipped pearl-to-lavender support return from each preexisting shoulder-side wing socket into its first two visible membrane bays. Existing body anchors, paired silhouettes, scaled tail and hair layer order carry through.',
    },
    sixthRefinement:{inputRound:38,inputHash:'9c110a3686b161af37237e7cda0a0013fa7573f9d90a92350c7401deae6c4723',feedback:'R38 exact436/native/GPT shoulder audit and native-short-hair horn-root audit.',shoulder:'Standard collar-arm outer root returns to preserved436 endpoint[55,54.9]. The old first cubic is exactly split at t=.25 and its distal remainder retained. Fill/exterior share the same tangent; no cap removal or sleeve cover.',hornRoot:'Left horn own continuous keratin root extends inward to scalp contact around[60,31], with local returned bone and contact shadow. Former floating closed cup edge is opened into that root. Upper bone/ridge definitions and right horn protected; no native hair edit or automatically selected AI hair.',protected:'All standard art except body/left-arm/headwear; right shoulder/neck/torso, complete hands/pose, clothes, wings/tail and all hair. All12 compatibility target files remain byte-identical; the shared headwear root is used consistently in standard and mixed cases.',deadline:'Candidate forR39; stop afterR40, noR41.',unscored:true},
    fifthRefinement:{feedback:'FrozenR35 fusion97/identity91/standardbody97,95of246 viewed.',shoulder:'R35 actual full-source comparison proves an older rectangular arm cut across436 clavicle. Replace only its proximal selector and rejoin measured native neck/shoulder tangents as one local surface, keep all distal source paths/palm and full collar hand.',horns:'Remove the obsolete gpt-balance-horn-turns highlights outside the actual bone clip; vary two shallow bounded ridge surfaces, retain solid continuous horns and buried roots.',rearHair:'Matched1026875 complete rear mother and its continuous upper falls replace the unrelated short1014731 rear cap and cut side roots. Protected own front/ahoge unchanged. No added opaque covering lobe or fibre array.',protected:'R35 top/bottom/back/prop/shoes/effect; standard hands/face/features/front hair, collar arm and legs; all108 native-target skin/hand/anatomy files.',unscored:true},
    fourthRefinement:{feedback:'FrozenR31 bottom94, top/back/waist ornaments95; accepted standardbody98 is byte-protected.',gown:'Removed authored long straight white/purple overlay strips which hid the original uneven native gravity curves. Left/right curtains and diagonal overlay are suspended from actual own waist anchors; high slit and own silhouette remain.',sleeve:'Original cloth mother and all target wrists protected; long straight bright return replaced by local curved cross-section and unequal lower turn.',appendages:'Wing membrane receives continuous tension dome and rib thickness. Whole tail cylinder/inside-bend shade shapes the existing scale field; no extra rows of scales.',ornaments:'Hip/hem ribbons now have turned silk cross-section/contact shade; small metal drops and silk tassels share consistent materials. Shoe knots retain previous bytes.',protected:'All seven standard anatomical layers, body, hands, face, features, front/back hair and pose stay identical to frozenR31.',unscored:true},
    thirdRefinement:{feedback:'FrozenR29 headwear/front-hair92 and standard collar wrist95',horns:'Single continuous opaque curved volume with bounded gradients, unequal shallow bony ridges, root return and compressed hair lip. No polygon cells or punch-out surfaces.',wrist:'Preserve all closed skin fill; only actual open exterior contours are stroked. Remove proximal Z closures across wrist and palm, keep collar contact/pose, add continuous thenar flesh.',protected:'Original cloth mother construction, front/back hair, torso, both legs, right presenting arm, cloud, waist objects and shoe design. Standard hanging sleeve receives only one small returned lower-edge thickness field.',unscored:true},
    humanReviewIteration:{date:'2026-11-10',revision:6,feedback:['ai-workspace/workspace/reviews/20261110/r38-gpt-joint-audit.json','ai-workspace/workspace/reviews/20261110/gpt-r38-native-horn-root-audit.json'],prior:{round:38,inputHash:'9c110a3686b161af37237e7cda0a0013fa7573f9d90a92350c7401deae6c4723',scores:'No old scores copied into this candidate.'},body:'Standard left shoulder outer connects to unchanged436 short orange end. Exact distal curve, elbow/wrist/palm/gesture anchors, right shoulder and native paint stay unchanged.',headwear:'Own left bone root now reaches native-short-hair scalp envelope; no selected hair layer is edited or added.',costume:'All R38 clothing, sleeves, wings/tail, ornaments and all12 compatible target files are byte-protected.',color:'Existing corresponding hues retained; no shade/saturation adjustment.',status:'Unscored candidate forR39; hard stop afterR40, noR41.'},
    retainedComponents:['Original436 neck/clavicle and collar-arm overlap, with the established local right shoulder root','Original face and the signature wings, tail, waist jewelry and cloud','All twelve native-target hand/stub/foot bindings'],
    referenceRefinementR47:{
      sources:[
        {path:'ai-reference/gpt/standard.jpg',sha256:'c47948cd25efcf7ad4a5179288c8452445d57d6dfc379fb27ab6e809a6970157',role:'Pale pearl facing, cooler sleeve and slit returns, folded collar and presenting posture.'},
        {path:'ai-reference/gpt/a-pose.png',sha256:'a8783b0d3e3bf3996b1cb83e61305b54986f5de3a057e40dad4b5001e64719f2',role:'Mirrored horn roots and tips, distinct cut of fitted body and hanging sleeves.'},
        {path:'ai-reference/gpt/body-standard.png',sha256:'783e6e2ca435137c6cb4ec52af2b6ab0f0167da3c5139bc91506587c39e77465',role:'Shoulder, elbow, wrist and palm axes; used to identify remaining anatomy work.'},
      ],
      hornAxisX:70,
      changes:'Two matched ivory horn volumes use mirrored arches and roots with independently directed light. Pearl facing and lavender underturn are separated by colored edges and a fitted cuff return. Native white-shirt material and original gravity folds remain in the new surface treatment.',
      evidence:'R46 groups 24, 35 and 49; human review of asymmetric horns and low contrast among white garments.',
    },
    referenceRefinementR48:{
      baseline:'R47 pair-top_hands N1 and multi-4-1 N3 visible cuts at the raised sleeve wrist; body-standard and standard.jpg hands and elbows.',
      standard:'A rounded inside elbow and relaxed palm heel lead into a more transverse collar-contact index. The presenting hand curls its thumb and foreshortens the distal row; the original upper arm meets the turned palm through a continuous narrower forearm. The custom sewn sleeve follows the new wrist opening.',
      mixing:'Three screen-right cuff openings meet the measured distal parcel edges. Three screen-left hanging sleeves turn above their former hem. Twelve target hand/arm sources remain native.',
      sourceAnchors:{collarWrist:[52.55,76.15],collarTouch:[62.55,64.78],cloudElbow:[89.64,95.36],cloudWrist:[104.1,80.1]},
    },
    referenceRefinementR49:{
      baseline:'R48 archived identity notes and multi-6-2 N5; R47 short-hair pair; standard.jpg and turnaround front/back.',
      temple:'Replace the visible right 450 round ear with a single pointed cartilage shell beneath the cheek. Keep the other native ear, iris and aligned front/back hair registration.',
      hornRoots:'Mirrored tips and crowns remain at their R47 positions. Taper both base ends into the scalp through a longer keratin root and shorter visible shadow.',
      wingRoots:'The shoulder socket is integrated into the continuous membrane silhouette at the scapula, with a narrower load-bearing rib and shaded departure into the membrane. Seen attachment beneath short hair is a turnaround-derived inference.',
    },
    referenceRefinementR50:{
      baseline:'R49 standard identity costume notes, contrasting front/side fold planes and return edges in standard.jpg, and the A-Pose gown layering.',
      construction:'A cooler rear curtain stays behind the warmer forward silk plane. The hip drape runs into one turned edge below the knee, with its own contact shadow. The slit edge uses separate crown, lining and inner shadow under the hem. The native gravity folds and the step/crossed foot silhouettes remain.',
      zone:{waist:[54,104,89,115],turnedDrape:[59,109,104,173],slit:[66,118,98,215]},
    },
    referenceRefinementR51:{
      baseline:'R49 short-garment tail departure and lower return, R50 standard art, and the A-Pose profile/back continuous tail.',
      root:'The tail leaves the right posterior pelvis at [77,108]. Its first arc gains a gradual downward tangent and contact shade, with scale planes following the changed curvature.',
      turn:'One lower coil turns over a thicker inner wall at stage y167–214, then closes in a single narrowed tip. The original mid-tail scale composition remains visible.',
      interpretation:'The clothed illustrations hide part of the attachment; the root depth follows the visible turnaround and the lower-pose contract.',
    },
    referenceRefinementR52:{
      baseline:'R51 white chest and short dark skirt junction; standard illustration p03 high collar, bust fold and corset waist.',
      collar:'A shade under the top rim, a circumferential pearl band and a shadowed lower roll show cloth thickness. The standard grip approaches the same tab as R51.',
      corset:'The reflected bust fold tapers into the lacing, a lighter rise leads into the pinched waist, and the hem rolls into a narrow underturn before the skirt.',
    },
    referenceRefinementR53:{
      baseline:'R52 full outfit and pointed ear junction, with the original illustration and A-Pose temple overlap.',
      temple:'Retain the native parted crown mother. The lower temple edge ends in two asymmetric silver locks that part around the ear tip and reveal a small patch of cartilage. The ear, earrings, horn roots and rear-fall paint remain registered.',
      zone:[82.67,29.85,89.31,42.4],
    },
    referenceRefinementR54:{
      baseline:'R53 standard and p03 close view of the pale forefoot, visible anklet and lavender far heel below the gown slit.',
      footwear:gptFootwearProvenance(),
      near:'The stocking panel and narrow fastener turn into the pearl shoe throat. A separate sole seam cups the visible front toe.',
      far:'The visible quarter is cooler lavender at the lower edge, with a shorter reflection following the laid-back instep.',
    },
    referenceRefinementR55:{
      baseline:'R54 full identity and p03 dark inner folds at the raised sleeve elbow and falling drape.',
      presentingSleeve:'A rounded pearl lip turns into lavender lining under the forearm. A short fold at the hanging piece leaves the lining angle legible beneath the original sleeve.',
      compatibility:'The default, open and raised natively posed right sleeves get separate lining shapes inside their existing boundaries. Native geometry, contact points and original palette all remain.',
    },
    referenceRefinementR56:{
      baseline:'R55 front skirt finish and p03 close view of its lower woven silver decoration.',
      frontHem:'A low-contrast woven double border follows the front curtain around its separate lower folds. The diamonds sit around the existing knot and are clipped inside the curtain.',
      zone:[90.8,200.6,130.2,212.6],
      fit:'All previous slit and hem contours, skin colors, shoes and positions carry through.',
    },
    referenceRefinementR57:{
      baseline:'Newest R56, human horn feedback, the p03 standard and A-pose front/profile, and the geometry blocks and joint mannequin from body-standard.png.',
      nativeStudy:['1008227-488 and 1008601-488: local changes of edge weight and short highlights across curved headwear surfaces','1014731-482 and 1026875-482: short highlights follow curved locks into their darker roots','1001072-442: the cream crest and lilac return follow each fold','1000017-448 and 1023350-421: small warm wrist contours, palm heel and staggered finger pads'],
      horns:'Two taller-looking slim profiles rise beside the crown, with locally stepped edges, silver-lilac lengthwise highlights and sparse growth ridges. The root paint fades into the underlying hair between stage y29 and y33.6.',
      posing:'Screen-right elbow is rounded. The wrist keeps its opening while the palm lifts toward the cloud, and the thumb separates from a shorter curved finger line. The bare hand and dressed hand share these curves, with a matching satin cuff return.',
    },
    referenceRefinementR58:{
      baseline:'Independent R57 identity pose audit and same-version standard.jpg and body-standard.png.',
      anatomy:'The left geometry study separates the chest and pelvic directions. The right mannequin establishes the grounded near foot and foreshortened rear ankle. The standard anatomy and dressed render share the new torso, legs and raised offering wrist.',
      costume:'The close pearl pump follows the standing shin. The deeper lavender pump rotates and lifts behind the lower opening. A silk facing keeps the thigh covered higher up and a reshaped cuff follows the raised forearm.',
      scope:'Standard-pose body, footwear, skirt slit and cuff. The R57 horn layer and native target contracts retain their own inputs.',
    },
    referenceRefinementR59:{
      baseline:'Independent R58 headwear N4 and body/bottom N1 reviews, with the same-version p03 illustration and body study.',
      hornRoots:'The terminal edges draw in toward the scalp, with a localized contact shadow and two tapered removals in each horn mask. They show the native or GPT hair underneath as fine returns over the socket.',
      cloth:'A knee-height pressure plane and a deeper local slit return separate the front and rear curtains. Interrupted highlights follow the curvature of the opening in the standard and compatible skirt geometries.',
      body:'R58 standard load and hand placement carry through.',
    },
    referenceRefinementR60:{
      baseline:'Independent R59 N3 crossed-leg skirt and N4 pale native hair.',
      cloth:'The broad front silk plane has a lower peak sheen. Three narrow uneven lights sit over moving knee folds and a dark turned slit lip. The rear curtain falls away into its own recess, and the support shoe and the far foot keep their established clearance.',
      hornRoot:'One additional fine return at the left root reveals the selected hair. A short edge shadow marks the point where it folds across the pearl base.',
    },
    referenceRefinementR61:{
      baseline:'Independent R60 standard-body and identity observations, p03 shoulder and free sleeve, A-Pose front/profile, and both panels of the same-version body study.',
      anatomy:'The offering elbow traces a rounder, shallower turn. The palm and satin cuff rise 1.15 stage units and angle toward the cloud, with the forearm anchored to both existing upper-arm joins.',
      cloth:'A shaped opening shows the actual skin at the bend. The sleeve drape curls in two unequal in-and-out folds with a pearl ridge and purple lining at the lower turn. The satin wrist seam and shoulder band follow the same arm pose.',
    },
    referenceRefinementR62:{
      baseline:'Independent R61 N3 crown seam, N2 raised default pose cuff, and the standard body study.',
      anatomy:'The offering forearm extends a little farther outward with a softer onset below the elbow. The enclosed palm and satin opening are moved together.',
      mixing:'A local mixed-pose crown bridge fits within the brown short-hair rear envelope. The default raised sleeve gains separate cuff contact and short elbow and drape lining turns.',
    },
    referenceRefinementR63:{
      baseline:'Independent R62 N1 top and bottom integration, N2 raised sleeve, and p03 standing leg and slit returns.',
      skirt:'Foot family 1 gains a left curtain registered to the leading leg. The lining opens more under the hip, compresses and turns around the knee, then narrows down the shin before the rolled hem. The standard slit gains its own shorter knee return.',
      sleeve:'The concave elbow returns have deeper violet contact with interrupted satin highlights in the standard sleeve and native default raised adapter.',
    },
    referenceRefinementR64:{
      baseline:'Independent R63 N4 near-knee lining and N1 raised sleeve contact, plus the same-version body blocks and supporting knee from the wooden joint study.',
      anatomy:'The standing near knee turns slightly toward the outside, with a short patella light and a shin that returns to the original ankle and shoe line.',
      mixedGarments:'Foot family 2 gains a narrow raised knee opening, a thick satin return that tapers above the shin, and a preserved shoe opening. The default raised sleeve has a compact drape contact shadow and separated glints.',
    },
    referenceRefinementR65:{
      baseline:'Independent R64 N1 lowered cuff, N3 waist contact and the p03 pinch-side shoulder and chest.',
      mixedGarments:'The default lowered cuff follows the native palm parcel opening and stops short of the former thick overhang. A small contact shadow sits by the thumb-side and a separate short shadow lies on the adjacent waist band.',
      standard:'The near-chest fabric turns under the pinching hand and eases into the existing diagonal lacing. The standing knee, offering hand and the slit and shoe clearances retain their R64 geometry.',
    },
    reviewStatus:'R65 final candidate pending independent review of the lowered cuff and near-chest cloth turn.',
    uncertainties:['The gown obscures the original far hip and knee. Their construction follows the pose study.','The visible FFDec orange rim follows its export conventions.','Local hair, cloth, footwear and mixed poses require independent scrutiny.']
  }};
}

// Mixed-wardrobe variants reuse the character's own bodice design while their
// sleeves follow the selected native arm contract. This is not a native shirt.
export const gptCompatibilityBodice=()=>softGptBodice();

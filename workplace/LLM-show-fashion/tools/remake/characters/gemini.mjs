import {geminiRound3MaterialProvenance} from './gemini-round3-surfaces.mjs';
import {geminiRound4FurProvenance} from './gemini-round4-fur.mjs';
import {geminiRound5Provenance} from './gemini-round5-surfaces.mjs';
import {geminiRound7TailProvenance} from './gemini-round7-tail.mjs';
import {makeGeminiAnatomy} from './gemini-anatomy.mjs';
import {geminiTop,geminiBottom,geminiHeadwear,geminiTail,geminiEffects} from './gemini-costume.mjs';
import {geminiIllustrationBoots,geminiKnitMaterial} from './gemini-compatible-costume.mjs';
import {geminiMaterialProvenance} from './gemini-material.mjs';
import {makeGeminiHair} from './gemini-hair.mjs';

const geminiIrisStops = {
 'face-gemini-archive-gradient3':['#583047','#c64969','#ec8c99','#bf4664'],
 'face-gemini-archive-gradient13':['#674733','#db9b30','#f3c456','#d99a36'],
};

function matchStandardIrisColors(features){
 for(const [id,stops] of Object.entries(geminiIrisStops)){
  const iris=new RegExp(`(<linearGradient\\b[^>]*\\bid="${id}"[^>]*>)([\\s\\S]*?)(</linearGradient>)`,'g');
  let fieldCount=0;
  features=features.replace(iris,(_,open,field,close)=>{
   let stopIndex=0;
   const paint=field.replace(/stop-color="#[0-9a-f]{6}"/gi,()=>`stop-color="${stops[stopIndex++]}"`);
   if(stopIndex!==stops.length)throw new Error('Unexpected Gemini iris stop count: '+id);
   fieldCount++;
   return open+paint+close;
  });
  if(fieldCount!==1)throw new Error('Expected one Gemini archive iris: '+id);
 }
 return features;
}

export async function remake(context){
 const anatomy=await makeGeminiAnatomy(context),pieces={...context.pieces};
 pieces.body=Object.entries(anatomy.parts).filter(([key])=>key!=='hands').map(([,svg])=>svg).join('');
 pieces.hands=anatomy.parts.hands;pieces.fingers='';
 for(const key of ['face','features']){
  if(!pieces[key].startsWith('<g transform="rotate(-6 70 51)">'))throw new Error('Unexpected Gemini head registration: '+key);
  pieces[key]=pieces[key].replace('<g transform="rotate(-6 70 51)">','<g>');
 }
 pieces.features=matchStandardIrisColors(pieces.features);
 const hair=await makeGeminiHair(context);pieces['back-hair']=hair.backHair;pieces['front-hair']=hair.frontHair;
 pieces.top=geminiTop();pieces.bottom=geminiBottom();
 pieces.shoes=geminiIllustrationBoots(await geminiKnitMaterial(context.repo));
 pieces.headwear=geminiHeadwear();pieces.back=geminiTail();pieces.effect=geminiEffects();pieces.prop='';
 return {pieces,anatomy:{parts:anatomy.parts},analysis:{
  headRegistration:{axisX:70,crownRoot:[70,24],neckTop:[70,50.5],basis:'Native stage frame. The neck, face plates, archived features, crown, rear root and ears use identity stage registration.'},
  pose:'Screen-left lower-cheek contact index, screen-right outward finger gun, a nearly plumb left-visible support leg and a higher folded leg whose shin exits to viewer right. Pose similarity is independent-review work.',
  proportions:'Original436 ribcage/short neck and 1000505 pelvis retain native contours. Standard thighs, knees, calves and feet are rebuilt as continuous surfaces, with a planted calf and shorter projected rear shin. Each platform is rigidly registered at the matching ankle. Native shoulders and proximal forearm contours are retained; the elbow turn and wrist seam are locally authored.',
  sources:['1000016-436.swf','1000505-406.swf','1023352-421.swf','1023350-421.swf','1014731-482.swf','1002062-482.swf','1026875-482.swf','1014731-402.swf','1017384-430.swf','1017384-448.swf','1017387-424.swf','1017387-427.swf','1001072-442.swf','1031454-442.swf'],
  changes:[
   "R15 / R14-GEMINI-01 and HUM-R08-06: three crown envelopes gain unequal tip clefts and twenty-one finer rooted lock bodies. Crossed waist sash receives closed matte compression pockets and short returned lips under unchanged star/seam geometry. R14 rear hair, cheek/chest rolls, sleeve folds, joints, anatomy, drapes and ornaments retain registration.",
   'R14 / GEM-R13-01 and HUM-R08-06: two outer purple native curl packets gain unequal closed curl bodies and sparse lock-bound fibres inside their existing alpha silhouettes; isolated donor lines are subdued. Waist drapes gain short loaded compression folds and matte returned lips inside exact existing cuts. Front hair, sleeve folds, collar, cuff, body, waist and ornaments retain R13 registration.',
   'R13 / GM-R12-01 and HUM-R08-06: six front-hair surfaces are rebuilt as unequal closed lock volumes over darker root valleys, with sparse curve-following fibres. Ivory sleeve linings gain short unequal compression pockets and rolled returns at all eight sewing-family plans. Exact R12 silhouettes, rear hair, cuffs, shoulder bands, collar, chest, waist, all anatomy and ornaments retained.',
   'R12 / GEM-R11-01 and HUM-R08-06: single crown/fringe leaf tips are cut into unequal clefts; two dense inner donor curls are replaced by four complete sparse turns, retaining outer curls and roots. Navy sleeve shells gain closed matte load pockets and short warm crests under the original ivory lining. Cuffs, all anatomy, chest/collar and accepted waist drapes remain unchanged.',
   'R11 / GEM-R10-01 and HUM-R08-06: seventeen unequal rooted subordinate front locks replace the broad R10 surfaces within unchanged envelopes; loaded drape faces gain closed compression pockets, short crests and narrow lining reveals above the accepted soft returns. Rear hair, all nearby joints and other garment layers remain unchanged.',
   'R10 / GEM-R09-01 and HUM-R08-06 replaces the dense front donor crown and cheek stack with six complete graduated locks, inner valleys and sparse unequal fibres. The two waist drapes are reconstructed as bent cloth contours and layered folded reverses, preserving their original roots and star endpoints. Rear hair, ears, collar/top/sleeves, all anatomy/hands and footwear remain unchanged.',
   'R09 / GEM-R08-01 and HUM-R08-06 reduces duplicated pale donor paint before tint, separates crown and chest locks using tapered valleys and sparse uneven fibres, and replaces the long drapes broad equal-reflection paint with curved load-bearing faces, local crests and folded inner lips. Existing outline, waist/star anchors, sleeves and all anatomy remain at their R08 registration.',
   'R08 / HUM-R08-06 and GEM-R07-01 refines both hair and cloth: repeat white donor hatches are quieter, explicit tapered strands and valleys follow the crown/chest locks/lower curls, and the two long waist drapes gain loaded gravity folds, separate rolled returns and dark seams. Small ivory hem returns add a second layer at the skirt edge. R07 top/sleeves, wrist cuffs, all skin and hand parcels, waist anchors, suspended stars, shoes and head registration are preserved.',
   'R07 targets GEM-R06-02 sleeve stiffness: standard and pose-0 bell drops end in round folded returns, with smaller open linings, cavity shadows, unequal short compression folds and a thin upper-arm binding strip. All three compatibility arm families receive independently drafted lining turns. Shoulder/elbow/wrist/hand registration, standard anatomy, other costume layers and identity anchors retain the signed R06 construction.',
   'R06 (following frozen R05/R65) recesses the skirt facing under the bodice and releases two unequal hip pressure folds below it. Both standard and native-target warmers use rounded alternating compression folds and matching soft contour turns; existing calf, ankle and platform registrations are retained. Standard anatomy, hands, hair and identity accessories are unchanged.',
   'R65 shortens the near drape highlight into a small hip contact turn under the higher layer. Two short compression creases gather the standard supporting warmer above its vamp.',
   'R64 bends each outer drape at the visible hip according to its own thigh slope. The more open side shows a rounder lilac facing and the crossed return narrows under load. A small local cloth shadow seats the raised native cuff.',
   'R63 carries the two loaded hip folds farther into their separate drapes. The inward right fold exposes an ivory return that thins into the cloth, while the support side has a deeper spreading seam. The standard support knee shifts slightly toward the raised leg and follows through with a rounded front plane. The raised native sleeve tightens at the wrist and breaks into a short inner-elbow return.',
   'R62 turns the standard presenting palm and cuff upwards together. On the raised right wrist of native pose-0, a short cloth return links the measured cut to the inside elbow and narrows the ivory lining at the bend. Each drape root receives its own fold direction based on the visible hip-to-knee line.',
   'R61 brings the turning planes of the long drapes up into their waist attachments. The support-side drape falls through a longer tension fold, while the lifted-knee side has a separate folded return and deeper lower edge. The white skirt compresses diagonally under the rising navy hem. A short dark return splits the close shoulder hair shine.',
   'R60 puts the sleeve compression on the inside of each measured elbow and carries it along the forearm. A thinner rolled cuff with a short socket shadow reveals the standard offering palm heel. At the waist, the two restored outer drapes receive short folds under their anchor points.',
   'R59 restores the two spreading outer drapes. Each has a pointed navy fall, a lilac folded-back inside, and a separate faceted star on a hanging link. The standard single thigh garter is revealed and longer, and the supporting warmer carries a chain and side tab while the raised warmer reveals the dark inner sock.',
   'R58 carries the upper ear inward to the crown and fades the roots along the hair. Small exposed locks split the contact edge, with a short reflected ridge following the turn. The star gets a small clasp shadow. The cut-edge cuff lips round over the same wrist anchors on the standard and compatible sleeves.',
   'R57 softens the shared skirt where it falls away from the waist. The navy edge rounds toward the raised knee and reveals a wider ivory tier with irregular lobes, tapered fold lights and a rolled reverse. The two hanging panels turn inward at their ornament anchors, carrying the existing native-derived paint into the curved hems.',
   'R56 gives the hair star and two main floating stars four glass faces in cyan, lilac and blue-violet, with a narrow warm rim and small center glint. The floating pair grows and shifts toward the positions visible in the illustration; the hair star keeps its attachment next to the right ear.',
   'R55 uses a quieter crown contact color in native-containing mixes. The four upper hair pieces and temple rolls turn from muted overlap tones into blue-violet above the unchanged pink-lavender lower curls. Standard hairstyle and tail retain their artwork.',
   'R54 shortens the heavy lower tail clumps and turns the darker purple underside into a single curled tip, preserving the original hip anchor and upper sweep.',
   'R53 rebuilds the ivory underskirt as a continuous gathered panel. Wider center folds and tighter side turns lead into an uneven rolled hem under the dark skirt. The waist and hanging dark panels carry forward.',
   'R52 curves the lower edges of both standard and all six pose-family bell sleeves. Each hanging point has a broad turn on the cloth underside and a softer ivory lining end. The upper sleeve and measured wrist entries carry forward.',
   'R51 softens the upper-to-forearm bend and fits the rolled ivory cuff over a tapered return plane. Native-target cuffs use the measured wrist cuts and bend toward their own elbows. The skirt has one continuous curved waist facing with a shaded underside in both standard and native-fitting versions.',
   'R50 draws the temple rolls with a narrower crown attachment and continuous outer strands into the shoulder falls. Their lower ends sit under the nape mothers. The lower pink-lavender curl paths and the entire standard pose carry forward.',
   'R49 strengthens pink-lavender return planes on the complete lower hair falls and curls, adds two temple knots behind the crown, and curves the near ear root into an open crown overlap with a darker inner turn. Head registration and standard lower-body anchors carry forward.',
   'R48 replaces the close-crossed standard leg pose with a straight weight-bearing leg and high knee fold. The lifted calf exits to screen right. Both complete platform shoes and knit warmers reuse their own surfaces and bind once to the new standard ankle anchors. Native-target shoes and anatomy retain their own assemblies.',
   'R47 redrafts the halter side returns, fitted collar, cross-sash and both lined bell sleeves with convex silk fronts and rolled cuff faces. The standard cheek and presenting hands have distinct finger bases and softer palm turns at the existing wrist anchors. The cat ear bases taper into the crown paint with a fading overlap.',
   'R46 shortens both expressive gestures and rounds the web between thumb and index. Each standard and all six native-family sleeve mouths now have a folded facing and an opening cut around the wrist. Crown hair interrupts each ear base.',
   'R45 redrafts the split halter sash, detached ruched upper sleeves and open triangular bell faces against the reference portrait. Crown, face plates, rear root and accessory share native head orientation.',
   'R44 matches the original red-pink viewer-left iris and warm amber viewer-right iris more distinctly. Only the two archived iris gradient color fields change. The eyelid, pupil, glints, ears, expressive hands, thigh accessories and tail root are unchanged.',
   'R43 removes the single ink rail at the ear base seen over R42 N2 blonde hair. The outer ear edge and star are retained; tiny uneven roots and a narrow translucent contact shadow follow the crown without adding any front-hair patch.',
   'R42 changes the Gemini headwear ear geometry only. Closer/larger and farther/smaller points use short curved envelopes, muted blue-violet ear cups and a rolled edge meeting the same tilted crown. Star ornament, rear curl, full tail and posed anatomy are protected.',
   'R41 corrects the exposed flat tail arc in R40 back N4 with a shorter convex saddle and uneven cool underfold. One connected terminal hair curl follows the illustrated outer fall. Body, wrists, costume and orbital pose are unchanged.',
   'R40 back-only follow-up: replace the registered short-fur carriers with continuous convex and return planes following the entire Gemini S-axis. Staggered fur groups overlap inside the retained hip anchor and profile. Other materials, posed wrist and anatomy are untouched.',
   'R38 tail-only follow-up for39: all20 non-back standard/anatomy outputs and240 non-back compatibility outputs are byte-protected. Old long leaf-shaped tail faces are removed from rendering. The actual1043302 complete short-fur body paint/gradient hierarchy, including compound background/contact planes, is rigidly registered at seven same-S-axis frames with Gemini hues inside the unchanged complete own tail/root envelope. No whole native garment replaces the tail design; full provenance and source6x are recorded. No other component or standard joint changes.',
   'R36 targeted follow-up: only standard point-wrist cap/root is replaced and joined to the same finger gun; original complete native target hand parcels remain untouched. Right temple root uses a curved covered root behind the complete crown, with unchanged central forelock/eye window. Two original inner curl groups begin higher as intermediate turns and two complete nape mother-fall bridges carry crown-shell paint into the side falls. Four soft overlapping tail-fur groups follow the same S-axis; R36 accepted ears/clothing/skirt/shoes and other limbs are byte-protected.',
   'R31 follow-up protects all eleven accepted standard body/hand/face/anatomy inputs by SHA. One thick ear envelope with inner cavity, variable-width rim and root-growing ivory fur replaces flat inner-ear stars. One continuous S-axis tail fur surface replaces the three native curl-return patches. Only two independently matched side/back mother-fall endpoint hues move from blue-violet to violet; no change to brightness, saturation, source geometry or fade range.',
   'R29 follow-up rebuilds the actual standard cheek wrist/palm connection, restores a thick central tapered forelock, and uses complete native sleeve paint relationships inside own curved ivory lining surfaces. Native mixed hand parcels and original main pose remain protected. Short-skirt face strips are replaced by original1031454 black fold-pair paint following both hips; three original1014731 local S/leaf returns add coherent tail-fur turn planes without changing its complete outline.',
   'R27 follow-up: round cloth surfaces, curved ivory breast inset, six flared native-pose lining patterns with returned hems, ear fold depth, softened tail paint and knit cuff lips. Original standard pose/body/palms retained. Original rear-head shell moved behind actual detailed native hair falls rather than painted over them; hues unchanged and audited under the current hue-only rule.',
   '2026-11-10 human review repair: stronger source-native blue/violet hair planes, fewer duplicate falls, and removal of the broad empty authored rear-hair plate; continuous shoulder/ribcage and waist-bearing cloth volume, local chest inset contact, elbow compression and skirt hip load. Complete body, palms, face and feline identity retained.',
   'Twelve target-bound mixed variants retain repaired native body/anatomy and whole hand parcels; own Gemini garments and platforms use real target hashes and one official stage-origin shoe transform.',
   'Standard actual assembled mannequin retains complete native posed lower body, both natural native arm contours and full separately articulated cheek/finger-gun hands; rejected reconstructed-leg trial remains as a study.',
   'Complete native402 root and eight overlapping whole native long-hair mother falls now carry the actual outer silhouette without the old empty authored hair-mass plate and four actual side curl components. Genuine outer fall curves, branching paint and gradients are reassembled rigidly, not pasted internal patches on broad empty strips; own fringe, ahoge, blue-purple palette, feline ears and stars preserve identity.',
   'White/red original pressure-paint units registered to cuff/elbow/ankle folds replace hard repeated returns; layered sleeve white lining is excluded from dark outer-sleeve paint. Own long panels use coherent hanging faces and turned hems rather than parallel stripe fragments; segmented fur returns replace continuous tail bands.'
  ],
  uncertainties:[
   'The pose reconstruction follows the reference ankle, shin and visible knee relationship. Exact hip rotation under the skirt is inferred.',
   'Recolored complete native mother hair components and local knit closed planes are transparently borrowed; source authenticity is not an integration98 or identity90 score.',
   'New random246-case mixed review, standard-body98 review and full illustration/Markdown90 assessment remain required.'
  ],
  nativeBorrowing:[...anatomy.nativeBorrowing,...hair.nativeBorrowing,...geminiMaterialProvenance(),geminiRound3MaterialProvenance({includeTail:false}),geminiRound4FurProvenance,geminiRound5Provenance,{source:'1017384-430/448.swf',use:'Only local closed pressure-plane geometry from native skirt shape0 paths2/3/6/8/9/11 and bodice/sleeve shapes2/4. Original placed geometry is rigidly offset inside own garment contours and repainted navy/ivory. Native garment silhouettes, outlines, lace, motifs, skin and original red paint are excluded.'},{source:'1017387-424/427.swf',use:'Only white-cap closed pressure-fold paint at y153..166.5, rigidly shifted into own warmer contour and recolored ivory/lilac. Source outline, boot silhouette, fastenings and native footwear design excluded.'}],
  currentTail:geminiRound7TailProvenance,
  referenceStudy:{
   standard:{path:'ai-reference/gemini/standard.jpg',sha256:'1353cf80c62b1841f0b59671a693aef945a297c586c9ad32f1a36efc5e3e15ab',scope:'Author ZipZipPipe, Pixiv original p04. Primary posed front design, including screen-left pink-red and screen-right warm gold eyes and floating stars.'},
   setting:{path:'ai-reference/gemini/README.md',sha256:'476639dee6556420b9c9e0fd068992e148d10eedb7b572549332d031f5179e1a',scope:'Confirms warm gold / red-pink heterochromia, asymmetric leg details, clothing layers and four-point star motifs.'},
   turnaround:{path:'ai-reference/gemini/a-pose.png',sha256:'0d559a6e2cdfd480bb64025297439e01e9f4067049698ef0c683330256e29126',scope:'Front supports different iris hues and unilateral leg ornament. Side keeps hair/sleeve/tail silhouette separate. Rear supports the waist-level tail root. Turnaround is a derived design aid.'},
   turnaroundNotes:{path:'ai-reference/gemini/A-POSE.md',sha256:'faa14f2d089ab040b84ec52984729047bc206b25f5f8a130b97b20d4624b29ed',scope:'The neutral outstretched stance and absent floating stars simplify the turnaround. Preserve the standard portrait gesture and floating effect layer in the actual Fashion design.'},
   bodyStructure:{path:'ai-reference/gemini/body-standard.png',sha256:'71eed2a48dbd401e6b93f561844055afe575c124c962ffe171cd0f186e195606',scope:'Same-illustration construction aid for the folded and presenting wrist axes and palm volumes. The standard portrait determines visible gesture and outfit.'},
  },
 }};
}

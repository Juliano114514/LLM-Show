import {deepseekNativeHair,deepseekHairProvenance} from './deepseek-native-hair.mjs';
import {refineDeepseekLashes} from './deepseek-eye-refinement.mjs';
import {makeDeepseekSourceAnatomy} from './deepseek-anatomy.mjs';
import {deepseekDrape} from './deepseek-drape.mjs';
import {nativePaint,materialProvenance} from './deepseek-materials.mjs';
import {deepseekTail} from './deepseek-tail.mjs';
import {completeNativeSleevePressure,completeNativeBodicePressure,cottonBodiceVolume,wholeClothProvenance} from './deepseek-cloth-mothers.mjs';
import {apronVolumeProvenance} from './deepseek-apron-volume.mjs';
import {deepseekFinVolume,deepseekFinProvenance} from './deepseek-fin-volume.mjs';
import {deepseekStandardHemY,deepseekStandardShoes} from './deepseek-standard-stance.mjs';
import {waistPressure} from './deepseek-waist-volume.mjs';

// DeepSeek at the original Fashion stage size. The complete standard mannequin
// now retains transparently borrowed native limbs/paint and is the actual body
// in the clothed assembly; the costume design and drapery are authored here.
import {innerElbow} from './deepseek-gesture.mjs';
const p=(d,f,s='none',w=.2,extra='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const l=(d,c,w=.16,extra='')=>p(d,'none',c,w,extra);
const g=(name,s)=>`<g data-component="deepseek-remake-${name}">${s}</g>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const defs=`<defs>
 <linearGradient id="ds-remake-bust-cotton" gradientUnits="userSpaceOnUse" x1="57" y1="72" x2="84" y2="75"><stop stop-color="#bac7d8"/><stop offset=".17" stop-color="#f5f7fc"/><stop offset=".48" stop-color="#fffefd"/><stop offset=".76" stop-color="#e5ebf3"/><stop offset="1" stop-color="#aebfd3"/></linearGradient>
 <linearGradient id="ds-remake-underbust" gradientUnits="userSpaceOnUse" x1="62" y1="77" x2="65" y2="84"><stop stop-color="#edf1f7" stop-opacity="0"/><stop offset=".76" stop-color="#a9bbd0" stop-opacity=".5"/><stop offset="1" stop-color="#839ab6" stop-opacity=".7"/></linearGradient>
 <linearGradient id="ds-remake-cotton" x1="0" x2="1" y2=".2"><stop stop-color="#d8deea"/><stop offset=".29" stop-color="#fafaff"/><stop offset=".7" stop-color="#fffdfc"/><stop offset="1" stop-color="#c3ccdf"/></linearGradient>
 <linearGradient id="ds-remake-navy" x1="0" x2="1" y2=".15"><stop stop-color="#263750"/><stop offset=".33" stop-color="#3c5578"/><stop offset=".66" stop-color="#334b71"/><stop offset="1" stop-color="#23324f"/></linearGradient>
 <linearGradient id="ds-remake-bowl" x1="0" x2=".3" y2="1"><stop stop-color="#fffef9"/><stop offset=".55" stop-color="#edf3fa"/><stop offset="1" stop-color="#b9cce0"/></linearGradient>
 <linearGradient id="ds-porcelain-local-return" gradientUnits="userSpaceOnUse" x1="118" y1="70.3" x2="126" y2="74.2"><stop stop-color="#dfeaf4"/><stop offset=".62" stop-color="#92aec8"/><stop offset="1" stop-color="#dbe7f0"/></linearGradient>
 <linearGradient id="ds-bib-left-local-turn" gradientUnits="userSpaceOnUse" x1="59" y1="78" x2="68" y2="81.5"><stop stop-color="#b7c3d6"/><stop offset=".62" stop-color="#dbe1eb"/><stop offset="1" stop-color="#f8f8fc"/></linearGradient>
 <linearGradient id="ds-bib-right-local-turn" gradientUnits="userSpaceOnUse" x1="80" y1="75" x2="75" y2="81"><stop stop-color="#bac5d9"/><stop offset=".63" stop-color="#e0e5ee"/><stop offset="1" stop-color="#f9f9fc"/></linearGradient>
</defs>`;
const hair=deepseekNativeHair;

function shoulderYoke(compatibleWaist){
 // The open sleeve heads sit below the exposed deltoids. Each gathered edge
 // descends into its own upper-arm direction under the apron strap.
 const left=g('pinching-shoulder-sleeve-seat',
  p('M48.51 68.89C48.84 66.52 50.33 64.67 52.71 64.47C54.82 64.24 56.55 65.8 57.68 67.89C58.25 68.89 58.95 69.59 59.68 70.09L58.58 74.39C56.3 73.06 54.04 71.4 51.91 71.33L48.22 72.71Z','url(#ds-remake-navy)','#293a56',.25)+
  p('M48.65 68.86C49.25 66.52 50.62 64.94 52.74 64.72C54.07 64.6 55.29 65.31 56.55 66.64C54.94 66.12 53.75 65.85 52.73 66.25C51.21 66.71 50.13 68.24 49.78 69.97Z','#516b89')+
  p('M53.29 66.25C54.86 66.22 56.1 67.05 57.05 68.91L58.04 71.32C56.45 70.05 54.91 68.88 53.29 66.25Z','#263a58')+
  l('M49.63 67.48C50.11 66.5 51.04 65.66 52.15 65.37M52.72 65.55C53.5 65.55 54.34 65.89 55.06 66.51','#8195aa',.18));
 const right=g('supporting-shoulder-sleeve-seat',
  p('M80.52 68.74C81.51 67.3 83.62 66.9 85.57 67.67C87.95 68.61 89.49 71.63 89.56 74.04L90.24 76.59C87.81 75.71 86.12 74.89 83.83 74.96L81.89 76.2C81.3 73.72 80.67 71.25 80.52 68.74Z','url(#ds-remake-navy)','#283952',.24)+
  p('M81.37 68.53C82.83 67.57 84.64 67.74 86.03 68.89C87.16 69.83 87.94 71.4 88.23 72.65C87.16 71.62 86.4 70.56 85.12 70.21C83.92 69.85 82.69 70.4 81.91 71.04Z','#506984')+
  p('M85.19 69.49C86.57 70.26 87.46 72.27 87.73 74.03C86.7 73.17 85.76 72.66 84.69 72.47C85.3 71.7 85.46 70.79 85.19 69.49Z','#243955')+
  l('M81.97 68.68Q83.52 68 84.79 68.55M86.09 69.27Q87.11 70.27 87.49 71.47','#7a90a7',.18));
 return g('open-shoulder-sleeve-seats',left+(compatibleWaist?`<g transform="translate(0 -1.65)">${right}</g>`:right));
}
function shoulderFrills(){
 // The outer folds roll toward the sleeve. The dark strap continues to the waist.
 const strap=p('M60.4 54.8C57.6 57 56.6 61.4 56.5 65.9C56.4 73.4 58.4 80.2 61.4 84.3L63.8 84.3C60.7 78.2 59.8 72.2 60.3 66.2C60.6 62.8 61.8 59.4 64 57Z','#27344f','#243048',.22)
  +l('M62.3 57.6C59.9 61.8 59 66.4 59.4 72.2C59.6 77 60.5 80.7 62.3 84','#546987',.26)
  +p('M60.8 54.8C58.7 53.4 56.1 53.1 54.9 54.7C54.3 55.5 55.2 56.3 55.5 56.8C54.1 56.7 53.9 57.9 54.4 58.7C55 59.5 55.9 59.9 56 60.6C54.6 61.4 55.2 62.6 56.1 63.3C56.6 63.7 56.8 64.2 56.4 64.8C54.8 65.7 55.3 67 56.5 68.1C55.9 69.7 56.7 70.6 58 71.2C57.4 72.6 57.9 73.8 59.1 74.6C58.9 76.9 60 78.6 61.2 79.4C59.4 74.2 58.3 69.8 58.5 64.7C58.6 61.1 59.5 57.5 60.8 54.8Z','url(#ds-remake-cotton)','#8290aa',.23)
  +p('M55.5 56.8C56.7 56.7 57.5 57.4 59.2 58.6C58.4 58.6 57.1 58.1 56.5 58.6ZM56 60.6C57.2 60.2 57.7 60.8 58.8 61.5C57.8 61.5 57 61.5 56.8 62.1ZM56.4 64.8C57.1 64.4 58.2 64.9 58.6 65.5L56.9 66.4ZM56.5 68.1C57.4 67.6 58.2 67.8 58.6 68.6L57.6 69.5ZM58 71.2C58.6 70.9 59 71 59.2 71.7L58.6 72.5ZM59.1 74.6C59.6 74.5 59.8 75 60 75.8L59.7 76.3Z','#b4b8ce')
  +l('M59.7 55.3C58.5 58.7 57.9 61.9 57.9 65.9C57.9 70.5 59 75.6 60.9 78.8','#fffdfa',.26);
 const knot=p('M50.5 66.2L48.2 65.1L48.4 67.8L50.6 67.1L52.7 68.1L52.8 65.4Z','#dbc5a5','#68586a',.18)
  +p('M50.5 66.8L49.6 69.1L50.5 68.7L51.1 67.5L52.2 68.9L52.1 67.7Z','#a28d78')
  +dot(50.6,66.7,.38,'#f2d7b4');
 return g('apron-over-shoulder-frills',strap+knot+'<g transform="translate(139.6 2) scale(-1 1)">'+strap+knot+'</g>');
}
function standardWaistContact(corset){
 // Visual study: 1031454-442 shape0 p19.s0 (short waist return) and
 // 1001072-442 shape0 p0.s13 (unequal pressure fork). New authored paint
 // stays inside the existing standard corset; source geometry is not copied.
 return g('r07-body-following-lower-waist',`<defs>
  <clipPath id="ds-r07-waist-existing-pattern">${p(corset,'#fff')}</clipPath>
  <linearGradient id="ds-r07-waist-entry-fade" gradientUnits="userSpaceOnUse" x1="0" y1="94" x2="0" y2="98"><stop stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient>
  <mask id="ds-r07-waist-soft-entry" maskUnits="userSpaceOnUse" x="54" y="93" width="37" height="12">${p('M54 93H91V105H54Z','url(#ds-r07-waist-entry-fade)')}</mask>
  <linearGradient id="ds-r07-waist-cloth-turn" gradientUnits="userSpaceOnUse" x1="57" y1="98" x2="88" y2="101"><stop stop-color="#243b57"/><stop offset=".28" stop-color="#3d5877"/><stop offset=".59" stop-color="#38516f"/><stop offset="1" stop-color="#1e334e"/></linearGradient>
 </defs><g clip-path="url(#ds-r07-waist-existing-pattern)" mask="url(#ds-r07-waist-soft-entry)">`+
  p('M58.08 94.12C66.32 96.82 75.74 97.15 83.37 94.06C84.21 96.72 86.02 99.01 88.99 101.3C80.02 104.52 65.35 103.79 56.37 100.91C57.23 98.82 57.69 96.46 58.08 94.12Z','url(#ds-r07-waist-cloth-turn)')+
  p('M57.74 96.51C60.48 98.01 63.22 99.03 66.41 99.91C63.41 99.93 60.71 99.46 58.81 98.51L57.08 100.33C57.26 98.93 57.59 97.65 57.74 96.51Z','#1c314a')+
  p('M58.59 98.08C60.28 99.63 63.57 100.62 66.35 101.03C63.94 101.36 61.28 100.95 59.53 99.99C58.82 99.42 58.47 98.79 58.59 98.08Z','#55718d')+
  p('M82.92 95.66C82.84 97.77 80.97 99.46 78.65 100.2C81.2 100.22 83.2 99.45 84.52 98.32L86.18 100.75C85.25 98.75 83.93 97.18 82.92 95.66Z','#192e48')+
  p('M84.2 99.15C82.83 100.2 81.54 100.71 79.99 101.05C82.29 101.21 84.37 100.73 85.58 100.08Z','#48627e')+
  p('M56.36 100.9C62.66 102.37 68.54 102.95 73.85 102.91C79.33 102.86 84.23 102.39 88.94 101.29L89.2 101.5C79.6 105 64.3 104.1 56.1 101Z','#172b43')+
  l('M59.84 101.26Q63.28 102.3 66.15 102.51M77.8 102.94Q81.42 102.68 83.91 102.08','#6b8198',.16)+
  l('M58.04 100.49Q61.56 101.65 64.47 102.03M83.68 101.9l2.2-.6','#b6a080',.12)+'</g>');
}
function top({sleeveMarkup='',torsoMarkup='',compatibleWaist=false}={}){
 // The real torso silhouette is the sewing pattern for concealed side panels.
 // It is coloured as cloth only inside the waist, retaining the designed bare
 // shoulder opening and the complete unchanged study body underneath.
 const masks=[],pattern=torsoMarkup.replace(/<mask\b[\s\S]*?<\/mask>/g,m=>`DS_TORSO_MASK_${masks.push(m)-1}_END`);
 const lining=pattern.replace(/#[a-f\d]{6}/gi,()=> '#263b57').replace(/DS_TORSO_MASK_(\d+)_END/g,(_,i)=>masks[+i]);
 const waistLining=compatibleWaist?
  'M0 81H140V96.5H94C90.2 98.2 87.4 100.1 84 101.3C76.1 103.9 66.7 103.4 59.4 101.3C54.5 100.14 51 98.39 47.6 96.5H0Z':
  'M0 81H140V101H0Z';
 const sideLining=torsoMarkup?`<defs><clipPath id="ds-real-torso-waist-lining"><path d="${waistLining}"/></clipPath></defs><g data-component="deepseek-real-torso-waist-sewing-lining" clip-path="url(#ds-real-torso-waist-lining)">${lining}</g>`:'';
 const bibD='M61.2 59C64.5 61.5 75.4 61.8 79.2 59.9C81 65 84.2 70.9 83.5 76.3C83 81.1 78.4 85.2 70.5 85.3C62.2 85.7 57.2 81.6 57.7 75.7C58.1 70.3 59.8 64.6 61.2 59Z';
 const cottonPressure=cottonBodiceVolume(bibD);


 let s=defs+sideLining+shoulderYoke(compatibleWaist)+g('shirt-full-bust-pattern',p('M56.1 65.2C63 68 76 68 81 63.5C82 66 86 70.5 84.4 74.5C83 78.7 79.7 81 79.6 83.4C72.2 85 64.9 85.5 57.6 84C57 80.5 55 77 54.9 73.5C54.5 69.8 55.3 67 56.1 65.2Z','#f6f7fb','#8e9fb7',.24))+g('shirt-shoulder-cutouts',p('M61.2 59C64.5 61.5 75.4 61.8 79.2 59.9C81 65 84.2 70.9 83.5 76.3C83 81.1 78.4 85.2 70.5 85.3C62.2 85.7 57.2 81.6 57.7 75.7C58.1 70.3 59.8 64.6 61.2 59Z','url(#ds-remake-bust-cotton)','#899bb8',.18)+cottonPressure+
 p('M61.8 64.1C60 69.6 59.1 74.2 60.5 78.4C61.3 80.6 62.8 81.7 65 82.5C61.3 78.5 64.5 70.3 64.4 65Z','#c4cddd')+
 p('M76.5 64.3C77.2 70.9 80.6 75.4 78.7 80.1C81.5 77.4 79.6 70.3 78.5 65Z','#b5c3d7')+
 l('M65.3 64.9C65.8 72.2 63.3 77.5 65.1 82M75 65C74.8 72 77.8 77.4 76.3 81.6','#95aac3',.17)+
 p('M68 64.4C69.3 70.3 67.7 78.2 68.6 83.8L72.2 83.9C71.2 77.9 72.8 70 71.4 64.5Z','#fffefe','#aebbd0',.12)+
 [69.2,75.6,81].map(y=>dot(70.2,y,.76,'#293d5c')+dot(69.95,y-.2,.22,'#819cbb')).join(''));
 s+=g('bib-local-unequal-pressure-planes',
 p('M58.3 75.9C59.2 80.1 62.7 82.4 68.9 82.5C73.2 82.8 78.2 80.6 80.7 77.2C79 81.3 75.2 83.9 69.1 84.3C62.7 84.8 59.1 81.7 58.3 75.9Z','url(#ds-remake-underbust)')+
 p('M61.5 65.4C60.8 68.9 59.5 70.6 59.5 73.2C60.7 70.2 62.9 68.7 63.4 65.6Z','#d0dae7')+
 p('M76.5 65.2C78 68.2 79.2 70.1 79.8 72.8C80.1 70.5 78.8 67.2 78.3 65.4Z','#c5d2e2')+
 p('M64 75.4C64.1 78.2 63.3 80.1 64.4 82.1C65.2 80.3 65.4 78 64 75.4Z','#d5deeb')+
 p('M75.1 75.4C74.4 78.4 75.1 80.7 74.5 82.2C76.1 80.8 76.1 78.3 75.1 75.4Z','#c5d2e2')+

 p('M59.1 76.9C61.9 79.2 64.6 80.4 68.2 80.9C65.3 82.2 61.6 81.5 58.7 79.4Z','url(#ds-bib-left-local-turn)')+
 p('M80.9 73.8C79.2 77.3 76.9 79.8 74.3 81.3C76.1 81.5 78.6 80.7 79.7 78.9Z','url(#ds-bib-right-local-turn)')+
 p('M60.1 82.2C63.5 83.2 65.7 82.9 68.8 81.5L67.3 83.2C64.6 84.1 61.7 83.6 60.1 82.2Z','#d2dbe7')+
 l('M59.7 78C61.2 79.9 63 80.7 65 80.8M77.8 78.4C78.8 77.7 79.5 76.7 80 75.8','#fbfcff',.19));
 // The stitched tucks narrow into the blue waist seam on either side of the buttons.
 s+=g('bib-stitched-cotton-tucks',
  p('M65.91 66.06C67.35 68.46 67.69 71.17 67.09 74.31C66.63 76.8 66.2 79.18 66.85 81.58L65.66 81.04C65.1 78.89 65.9 76.26 66.19 74.11C66.53 71.6 66.5 68.71 65.91 66.06Z','#c6ccdf')+
  p('M66.5 67.64C67.72 70.31 67.82 72.9 67.22 75.44C66.84 77.19 66.74 79.36 67.02 80.74C66.45 79.3 66.56 77.37 66.8 75.53C67.31 72.16 67.27 70.25 66.5 67.64Z','#fffdfd')+
  p('M73.01 65.77C72.62 68.23 72.98 71.44 73.55 74.38C73.94 76.41 74.31 79.11 73.94 81.06L72.75 81.76C73.25 79.26 73.09 77.21 72.73 74.47C72.36 71.79 72.41 68.25 73.01 65.77Z','#bdc6db')+
  p('M73.26 70.25C73.88 72.37 74.26 75.36 74.55 77.31C74.7 78.49 74.54 79.38 74.15 80.43C74.4 78.65 74.11 77.27 73.86 75.07Z','#fffafa')+
  p('M61.08 81.48C63.68 82.2 66.18 82.34 68.57 82.1L68.67 83.23C66.39 83.77 63.72 83.31 61.08 81.48ZM72.1 82.23C74.61 82.4 77.07 81.88 79.33 80.86C77.77 82.47 75.01 83.42 72.21 83.24Z','#bdc7da')+
  l('M66.08 75.26C65.78 77.51 65.66 78.65 65.92 79.83M73.44 76.29C73.7 77.57 73.83 78.54 73.74 79.68','#e5e7f2',.16));
 s+=g('neck-ruffle-and-bow',p('M64.7 56.5Q65.3 55.6 66.3 56.4Q67.5 55.5 68.6 56.4Q69.7 55.7 70.7 56.6Q71.8 55.9 72.9 56.8Q74 56.1 75.1 57.1L76.7 60.1Q70.7 63.2 63.9 59.7Z','#f8f8fd','#a2afc5',.18)+p('M70.3 61.3C66.3 57.8 63.2 60.1 64.7 63.7L69.7 62.1L67 67.2L69 66.9L71 62.8L73.6 67.8L75.2 68L73.1 62.7C77.5 64.5 78 59.7 74.8 59.9Z','#293951','#9baac2',.18)+p('M69.5 60.4L72 59.7L73.3 61.5L71.3 63.2L69.6 62.6Z','#8bb2cf','#bca77e',.2));
 const corsetEdge=compatibleWaist?'C86.78 98.43 88.1 100 89.2 101.5C85.27 102.02 82.38 104.22 77.56 104.96C69.81 106.17 62.51 104.12 56.1 101':'C86.9 98.5 88.1 100 89.2 101.5C79.6 105 64.3 104.1 56.1 101';
 const corset='M56.8 82.6C63 84.5 74.5 85 82 82.7C80 87.6 82 92.1 84.6 95.5'+corsetEdge+'C57 97.3 59.8 93.2 59.4 89C59.3 86.8 57.9 84.8 56.8 82.6Z';
 const corsetStitch=compatibleWaist?'M57.8 84.8Q68.8 87 81.4 84.7':'M57.8 84.8Q68.8 87 81.4 84.7M57.2 100.3Q72.6 104.4 87.8 101.2';
 s+=g('four-button-corset',p(corset,'url(#ds-remake-navy)','#142740',.25)+
  p('M61.2 85.5C62.5 90.5 61.7 96.1 60.4 100.5L63 101.5C64.1 95.9 63.6 90.4 63.2 85.7Z','#42587a')+
  p('M77.8 85.3C76.4 90.3 79.6 96.5 83.1 101.7L85.8 102.1C81.4 95.8 78.7 90.4 79.6 85.4Z','#172b46')+
  completeNativeBodicePressure('standard-and-compatible-navy-waist',corset)+waistPressure(corset)+l(corsetStitch,'#9c896c',.14)+
  (compatibleWaist?'':standardWaistContact(corset))+
  [[62.8,89],[77.6,89],[62.2,97.2],[82,98.1]].map(([x,y])=>dot(x,y,.95,'#a58b68')+dot(x-.1,y-.2,.65,'#d9c296')+l(`M${x-.3} ${y-.3}l.3-.2`,'#fff3d1',.12)).join(''));
 // The turned lower seam wraps from the tucked side into the front face.
 const lowerReturn=compatibleWaist?
  p('M56.29 100.47C59.19 101.18 63.53 102.86 67.33 103.39C71.2 104.02 74.19 103.91 77.38 103.31C82.64 102.45 85.3 100.91 88.8 100.94L89.2 101.5C85.27 102.02 82.38 104.22 77.56 104.96C69.81 106.17 62.51 104.12 56.1 101Z','#182b46')+
  p('M58.5 98.55C61.11 99.42 62.19 100.69 64.9 101.66C61.9 101.3 59.89 100.76 57.98 99.46Z','#4a6380')+
  p('M85.4 98.32C84.4 99.27 82.71 100.79 80.95 101.47C83.04 101.45 84.79 100.34 86.11 99.77Z','#38516c')+
  l('M60.6 102.44C62.76 103.11 64.34 103.51 66.63 103.72M77.2 104.5C79.4 104.12 80.81 103.47 82.38 103.04','#526987',.16):
  p('M56.3 100.7C59.2 100.7 63.4 101.7 67 101.8C74.5 102.8 83.4 102.7 88.7 100.8L89.2 101.5C80.5 104.9 65.3 104.4 56.1 101Z','#182a43')+
  p('M58.37 100.52Q61.18 101.51 63.43 101.64L64.15 102.18Q60.71 101.98 58.37 100.52Z','#4c6482')+
  l('M61.4 102.38Q63.47 102.89 65.46 103.13M79.53 103.44Q82.17 103.04 83.81 102.51','#4e6381',.16);
 s+=g('corset-lower-edge-return',lowerReturn);
 s+=sleeveMarkup+shoulderFrills();
 return s;
}
function registeredStandardSleeves(source){
 const lining=inner=>{
  const masks=[];inner=inner.replace(/<mask\b[\s\S]*?<\/mask>/g,m=>`DS_PATTERN_MASK_${masks.push(m)-1}_END`);
  inner=inner.replace(/#[a-f\d]{6}/gi,c=>{const a=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),v=Math.max(0,Math.min(1,(a[0]*.22+a[1]*.56+a[2]*.22-130)/125));return '#'+[28,44,69].map((q,i)=>Math.round(q+([55,78,109][i]-q)*v).toString(16).padStart(2,'0')).join('');});
  return inner.replace(/DS_PATTERN_MASK_(\d+)_END/g,(_,i)=>masks[+i]);
 };
 const clip=(id,d,inner)=>`<defs><clipPath id="${id}">${p(d,'#fff')}</clipPath></defs><g clip-path="url(#${id})">${inner}</g>`;
 const left=g('registered-left-sleeve',clip('ds-standard-native-left-pattern','M0 66H140V116.8H0Z',lining(source.clothingArms.left))+
  p('M51.4 65.2C47.4 63.5 45 67.1 45.4 71.2C43.6 74.8 45.3 77.9 44.5 81.1C46.7 79.4 49.6 79.8 52.8 81.6C54.3 77.2 57.8 72.9 57.4 69.5C56.8 66.9 54.5 65.9 51.4 65.2Z','url(#ds-remake-navy)','#263951',.27)+
  p('M46.8 71.3C46.3 73.8 47.1 75.5 49.5 76.7C48 74.2 49.4 72.7 49.9 70.5Z','#20344e')+
  p('M50.7 66.9C53.7 67.5 55.5 69 55.8 71.2C54.3 69.8 52.9 69.8 51.3 70Z','#69819c')+
  p('M47.6 78.7C48.3 83 43.4 87.4 42.5 91.4C42.2 94 45.4 98.7 49.8 103.4C46.1 100.5 42 96.5 41.2 93.3C40.7 89.9 45.1 82.9 47.6 78.7Z','#1d324c','none',0,'fill-opacity=".68"')+
  p('M43.4 95.3C44.8 98.4 47.7 100.7 49.7 100.9C48.6 98.8 46.1 96.7 43.4 95.3Z','#4d698a')+
  p('M46 96C49 100.8 50.2 107 54.1 115.6L56.2 116.3C54.1 110.1 52.8 104.4 49.5 99.1Z','url(#ds-remake-navy)')+
  p('M49.8 105.2C52.7 108.1 54 111.2 55.2 114.2C56 112 54.8 108 52.7 106.4Z','#1c304a')+
  p('M53 114.4C55.1 115.6 57.5 116.2 60 115.8L60.7 118.4C58.5 119.8 55.7 119.5 53.8 118Z','#f7f6fc','#9fadc2',.23)+
  l('M54.7 115.5L55.5 118M58.1 116.2l.5 2','#c6d0e0',.3)+
  completeNativeSleevePressure('standard-left-upper-native-whole','left',{shoulder:[55.5,57],elbow:[44,91],anatomicalWrist:[54.5,117]},'M52.7 65.8C48.3 63.6 45.6 66.9 45.4 71C44.1 73.7 46.2 76.3 45 80C43.5 84.6 40.6 89.1 40.9 92.3C41.3 97 45.9 102.3 49.1 105.3L55.5 105.3C51.9 101.1 48.8 96 48.6 92.7C49.9 86.3 54.9 79.1 57.4 72.6C58.4 68.3 56.4 66.6 52.7 65.8Z'));
 const right=g('registered-right-sleeve',clip('ds-standard-native-right-pattern','M28.4 66H140V226H28.4Z',lining(source.clothingArms.right))+
  p('M51.5 65C47.6 63.5 45.1 67.5 45.2 71.5C44.1 74 45.5 77 44.6 79.8C47 79.9 49 81.1 51.2 83C53.1 79.1 55.2 75.8 57.1 71.5C58.8 67.6 55.3 65.8 51.5 65Z','url(#ds-remake-navy)','#263951',.27)+
  p('M48.7 67.5C50.1 70 52.4 71.6 54.2 71.8C52.6 69.4 51.2 68.6 48.7 67.5Z','#69819c')+
  p('M46 74.1C46.8 77.1 48.5 78.4 50.2 79.1C48.4 76.6 49 74.6 49.2 73.1Z','#1c304c')+
  p('M47.5 77C47.5 81 47.2 85 44.8 87.3C42.3 88 36 82 30.9 76.2L29.8 77.7C35.6 84.1 41.6 90.5 45.6 91.9C49.3 93 51.6 87.3 52 81.4Z','#1d3049','none',0,'fill-opacity=".58"')+
  p('M37.3 80.3C39.4 80.4 41.9 82.9 42.6 84.6C40.2 84 38.3 82.6 37.3 80.3Z','#607c99')+
  p('M27.1 70.8C28.55 71.12 30.19 72.08 31.67 72.81C31.51 74.38 31.08 75.46 30.63 76.79C28.98 76.68 27.31 75.82 26.13 74.54C26.61 73.24 26.68 72.1 27.1 70.8Z','#f8f7fb','#9eacc2',.23)+
  p('M26.39 73.85C27.75 74.41 29.12 75.43 30.94 75.56L30.63 76.79C28.98 76.68 27.31 75.82 26.13 74.54Z','#aebed3')+
  p('M26.97 71.7C27.98 72.03 29.12 72.66 30.2 73.35C28.89 73.04 27.74 72.59 26.8 72.15Z','#ffffff')+
  l('M28.9 72.2C28.5 73.15 28.43 74.48 28.31 75.17M30.35 72.96C30.14 73.67 29.97 74.29 29.66 74.82','#c1ccdc',.25)+
  l('M26.62 74.24C27.39 75 28.14 75.36 28.71 75.56','#eef1f8',.24)+
  completeNativeSleevePressure('standard-bowl-original-left-whole','left',{shoulder:[55,58],elbow:[49,92],anatomicalWrist:[28,73]},'M51.3 65.6C47.4 63.8 44.9 67.9 45.2 71.8C44.4 77.4 42.9 82.5 40.5 86.8C38.4 84.9 36.3 81.1 34.9 78.6L31.9 80.6C35 85.7 39.4 90.4 43.1 93.9C46.1 96.5 49.6 95.5 51.5 91C53.5 85 54.2 78.2 57.6 71.8C59.1 68.1 55.7 66.2 51.3 65.6Z'));
 return source.placeLeftSleeve(left)+`<g transform="${source.transforms.right}">${right}</g>`;
}
function skirt(options){return deepseekDrape(options);}
function bowl(){
 const cx=117,cy=69;
 return defs+g('porcelain-and-rice',p('M106.1 69C110.1 70.5 123.8 70.9 127.9 69C126.1 73 125.2 75 122.3 76.4C118 78.4 112.3 76.9 109.4 74.4Z','url(#ds-remake-bowl)','#7287a4',.24)+p('M125.8 70.5C125 73.4 123.6 75.7 120.6 76.5C124.1 76.6 126.4 73.9 127 70.1Z','#a9bfd5')+p('M109.8 70.8C111.4 74.6 114.3 75.7 116.2 76.1C111.9 75.7 109.4 73.5 108.6 70.8Z','#fffefa')+p('M113 76.4L112.7 78C115.7 79 119.6 79.1 122 78L121.7 76.3Z','#d7e4f0','#7289a6',.2)+`<ellipse cx="${cx}" cy="${cy}" rx="10.9" ry="2.7" fill="#d9e3ee" stroke="#8a9bb0" stroke-width=".2"/>`+p('M107.1 68.7C107 66.3 109.3 65 111.3 65.7C111.8 63.3 114.5 63.2 116.4 64.7C117.7 62.9 120 63.8 121.5 65.2C123.9 64.1 126.2 66 127 68.6C121.5 70.4 112.7 70.5 107.1 68.7Z','#fffdf4','#d6d6cf',.16)+[[-7,-1],[-4.5,-2.4],[-1,-1.1],[1,-3.1],[4,-1.4],[7,-.4],[-3,.2],[2,.2]].map(([x,y])=>p(`M${cx+x-.5} ${cy+y}q.3-.6.8-.2q.5.3-.1.6q-.5.2-.7-.4Z`,'#f4f1e7','#d7d7d0',.09)).join('')+l('M108.7 72.6C114 76 121.5 76.6 125.9 72.5M109.9 74C114.9 77 121.2 77.2 124.8 74.2','#7493b4',.18)+p('M115.5 74.2q1.6-1.2 3.1-.1q-1.4 1.8-3.1.1Z','#5b7da5'))+
 g('porcelain-convex-return',p('M109.2 70.8C112.3 72.1 116 72.5 120.2 71.9C122.9 71.5 125.1 70.9 126.3 70.3C125.9 72.4 124.7 74.6 123.3 75.5C124 73.9 124.5 73.4 124.8 72.1C119.7 73.9 113.7 73.6 109.2 70.8Z','url(#ds-porcelain-local-return)')+p('M111 72.4C113.1 73.8 115.2 74.1 117.1 74.1C115.5 74.6 113.1 74.3 111.9 73.6Z','#fffefa')+l('M111.4 70.8C115.6 71.5 120.2 71.4 123.4 70.6','#fffefa',.23))+
 g('steam',l('M112.7 59.5C109.7 57.8 113.5 56.1 112.3 54.4M121.3 59.6C124 57.3 120.7 55.7 122 53.9','#b6cfdf',.31));
}
const tail=deepseekTail;

function referenceSmile(features){
 const mouth=/<g data-component="mouth">[^<]*(?:<path\b[^>]*\/>[^<]*)+<\/g>/;
 if(!mouth.test(features))throw new Error('DeepSeek mouth layer unavailable');
 const opening='M67.25 46.65C68.02 47.01 68.71 46.12 69.72 46.15C70.49 46.17 71.43 46.08 72.24 45.77C72.22 47.39 71.13 48.81 69.87 48.97C68.77 49.10 67.73 48.08 67.25 46.65Z';
 return features.replace(mouth,`<g data-component="mouth">`+
  p(opening,'#983f50','#925565',.14)+
  p('M67.91 47.86C68.43 47.63 69.04 47.47 69.61 47.59C70.31 47.27 70.99 47.31 71.61 47.53C71.19 48.35 70.52 48.88 69.79 48.89C69.06 48.88 68.33 48.44 67.91 47.86Z','#ed8d8f')+
  p('M67.63 46.7C68.55 46.82 68.96 46.26 69.72 46.25C70.52 46.25 71.2 46.16 71.58 46.03C71.21 46.52 70.86 46.76 70.45 46.8C69.85 46.57 68.57 47.14 67.63 46.7Z','#fff1e9')+
  l('M67.0 46.48Q67.11 46.64 67.32 46.7M72.19 45.8Q72.45 45.68 72.59 45.46','#a26468',.18)+
  l('M69.17 49.32Q70.24 49.46 70.75 48.99','#f0b8a7',.17)+
  l('M60.8 44.6Q60.35 45.65 61.5 46.05M78.35 44.3Q79.15 45.0 78.55 45.8','#d99e8c',.22,'opacity=".8"')+'</g>');
}

export function deepseekBoundShoes(offsets,{standard=false}={}){
 const left=g('default-front-mary-jane',
 p('M25.3 197.6C27 198.4 31 198.6 33.7 197.4L33.5 204.4C33.6 208 34.4 211 35.6 213.4L31 215C29.5 215 26 215 24.7 213.2Z','#f6f5fb','#8fa1b9',.24)+
 p('M25.2 201C27.7 202 31.7 202.1 33.5 201L33.4 204C30.7 204.7 27.3 204.5 25.1 203.7Z','#bdc9dc')+
 l('M25.4 198.6C27.8 199.7 31.1 199.4 33.5 198.5','#fff',.3)+
 p('M24.7 207.9C27 209 30 210 33.7 209C34 211 35.5 213 36.3 215C37.2 218 35 220.1 31.7 220.2C28.5 220.3 24.6 219.1 23.8 217.1C22.8 214.5 24 211.1 24.7 207.9Z','#26364f','#19283e',.36)+
 p('M25.6 209.4C28 211.1 31.2 211.5 33.7 210.8L34.5 213C31.9 214.6 28.4 214.4 25.2 212.8Z','#f7f5fb','#95a7be',.18)+
 p('M24.8 210.9C28 212.5 31.4 213 34.1 211.8L34.7 213.3C31.7 214.9 27.8 214.2 24.5 212.4Z','#314866','#7c94af',.18)+
 p('M26.1 216C28.3 215.4 31.7 215.6 33.9 216.4C31.6 216.3 28.6 216.7 26.1 217Z','#86a2bc')+
  p('M25.6 214.6C28.5 214.1 32.2 214.8 34.6 216.6C32.1 215.6 28.5 215.5 25.2 216.3Z','url(#ds-shoe-left-turn)')+
  p('M24.5 213.9C24.1 215.9 24.7 217.2 26.4 217.9C24.2 217.8 23.8 216.4 24.5 213.9Z','#18283f')+
  l('M26.1 213.5l1.1.5M30.8 214.2l1.8.9','#5c7795',.12)+
  p('M25.1 211.8C27.4 213 31.2 213.4 34.1 212.1L34.6 213C31.6 214.4 27.8 213.6 25.1 211.8Z','#13253e')+
  p('M24.1 215.5C24.4 218 28.4 219.6 31.5 219.4C33.4 219.4 35 218.4 35.9 217.3C35.7 219.4 33.8 220 31.7 220.2C28.2 220.4 24.1 218.8 24.1 215.5Z','#101d32')+
  p('M26.2 218C28.5 219.1 31.9 219.3 33.5 218.5C31.8 219.6 28.3 219.2 26.2 218Z','#91a6bb')+dot(33.6,213,.6,'#c5ad84'));
 // The far stocking edge follows the whole ankle and instep of the official foot.
 const stockingToe=standard?'C92.54 214.33 92.74 215.69 92.78 216.81L88.06 218.49':'C93.02 214.49 93.53 215.83 93.55 217.11L88.06 218.49';
 const rightStocking=p('M74.55 195.3C76.68 196.15 80.2 196.27 82.4 195.44L82.35 202.82C82.58 205.21 84.61 207.95 86.83 210.09C88.52 211.52 90.51 211.89 91.88 213.29'+stockingToe+'C83.16 216.69 78.12 215.72 74.19 210.93C73.78 208.93 73.68 207.17 73.38 205.08C73.92 201.24 74.04 198.46 74.55 195.3Z','url(#ds-shoe-right-stocking)','#929ab4',.21)+
 p('M74.62 200.43C75.34 201.5 77.64 202.05 79.35 202.27C80.71 202.43 81.56 202.32 82.34 202C82.5 203.3 82.91 204.41 83.38 205.41C82.33 204.95 81.53 204.87 80.46 204.86C78.65 204.82 76.51 204.22 74.39 202.94Z','#c8c9db')+
 p('M83.41 207.76C84.8 209.15 86.58 210.63 88.65 211.57C89.53 212.02 90.38 212.56 91 213.31C88.86 212.54 86.61 212.41 84.95 210.9Z','#b9c6d9')+
 l('M75.03 196.23C77.3 197.07 80.29 197.12 82.06 196.55M76.75 205.05C78.09 205.71 79.34 206.03 80.53 206.07','#fffdfd',.26);
 const rightLeather=standard?
 p('M74.1 205.8C76.15 206.89 78.28 208.16 80.65 209.22C84.19 209.61 87.58 211.2 90.06 212.94C92.14 214.4 93.32 216.01 93.13 217.62C92.96 219.49 91.02 220.35 88.61 219.95C83.97 219.24 80.41 216.94 77.5 216.6L74.6 217.1L74.1 219L72.2 218.4L71.9 210.9C72 208.72 73.17 206.88 74.1 205.8Z','#293a54','#17273e',.34)+
 p('M75.02 207.52C77.01 208.59 79.05 209.75 81.68 210.53L82.61 211.95C79.38 211.74 76.92 210.53 74.71 209.24Z','#f5f4fa','#94a4bc',.17)+
 p('M73.43 208.82C76.43 209.67 79.14 211.4 81.93 212.85L81.02 214.02C78.66 212.67 76.26 211.52 72.97 210.48Z','#304966','#7991af',.18)+
 p('M83.97 213.36C86.19 213.05 89.16 214.36 90.84 216.07C88.87 215.75 86.31 215.39 84.69 214.82Z','url(#ds-shoe-right-turn)')+
 p('M73.06 211.85C74.22 212.8 75.49 213.06 77.06 212.96C75.8 213.88 74.36 213.91 73.12 213.07Z','#17283e')+
 p('M72.27 215.04C74.05 214.43 76.46 215.03 79.02 216.02C83.52 217.92 89.8 220.53 92.36 218.01C91.54 219.73 90.36 220.2 88.61 219.95C83.97 219.24 80.2 216.8 77.43 216.58L74.69 217.15L74.1 219L72.2 218.4Z','#17253c')+
 l('M85.45 217.64C87.09 218.38 88.8 218.81 90.13 218.56','#8ca4bb',.18)+dot(81.3,212.82,.56,'#c7ae83'):
 p('M74.1 205.8C75.9 207.1 78 209.8 80.4 210.9C83.2 211.3 85.5 212.9 89.2 214C92 214.9 93.5 216 93.9 217.5C94.2 219.4 91.7 220.6 88.7 220C83.3 219.1 80.5 216.9 77.5 216.6L74.6 217.1L74.1 219L72.2 218.4L71.9 210.9C72 208.7 73.1 207 74.1 205.8Z','#293a54','#17273e',.36)+
 p('M75.2 207.8C77.8 210.1 80.1 211.5 83.6 212.4L84.9 214.2C81.9 214.4 78.5 213.1 75.1 210.7Z','#f5f4fa','#94a4bc',.18)+
 p('M73.5 208.6C76.7 209.7 80.5 211.6 83.8 214L82.5 215.3C79.4 212.8 76.4 211.3 73 210.3Z','#304966','#7991af',.18)+
 p('M86.1 214.7C88.9 215.6 90.8 216.4 91.7 217.4C89.1 217 87.5 217 86.2 216.4Z','#7a99b5')+
  p('M83.6 214.3C87.4 214.3 91.7 215.9 92.6 217.7C90.2 216.6 87 216.4 85 216.1Z','url(#ds-shoe-right-turn)')+
  p('M72.8 211.4C74 213 75.2 213.3 77.2 213.2C75.5 214.3 74.1 214 72.9 213.1Z','#17283e')+
  l('M79.8 212.5l1.2 1.5M83.8 215.1l1.9.4','#6783a0',.13)+
  p('M77.2 211.7C79 213 81.2 214 83.5 214.4L82.6 215.2C80.3 214.6 78.1 213.4 77.2 211.7Z','#102139')+
  p('M72.2 215.1C74 214.4 76.4 215.1 79 216C84 218.3 90 220.5 93 217.9C92.8 219.8 90.8 220.4 88.3 219.8C84.5 219 81 216.6 78.4 216.5L75.1 216.8L74.8 218.8L72.4 218.2Z','#17253c')+
  p('M84.8 218.2C87.9 219.3 90.6 219.7 92.3 218.4C91.5 220 88.6 219.7 84.8 218.2Z','#8ca4bb')+dot(81.5,213.7,.58,'#c7ae83');
 const right=g('default-rear-mary-jane',rightStocking+rightLeather);
 const move=(side,inner)=>{const [x,y,a]=offsets[side];return `<g data-official-shoe-side="${side}" transform="translate(${x} ${y}) rotate(${a} 0 0)">${inner}</g>`;};
 return '<defs><linearGradient id="ds-shoe-left-turn" gradientUnits="userSpaceOnUse" x1="26" y1="214" x2="34" y2="218"><stop stop-color="#496782"/><stop offset=".49" stop-color="#9aaec0"/><stop offset="1" stop-color="#304765"/></linearGradient><linearGradient id="ds-shoe-right-turn" gradientUnits="userSpaceOnUse" x1="84" y1="214" x2="92" y2="218"><stop stop-color="#4f6f8d"/><stop offset=".61" stop-color="#a3b7ca"/><stop offset="1" stop-color="#2d425c"/></linearGradient><linearGradient id="ds-shoe-right-stocking" gradientUnits="userSpaceOnUse" x1="74" y1="199" x2="88" y2="210"><stop stop-color="#d6d8e8"/><stop offset=".36" stop-color="#fbf8fc"/><stop offset=".74" stop-color="#f2eef8"/><stop offset="1" stop-color="#cbd4e4"/></linearGradient></defs>'+move('right',right)+move('left',left);
}
export const deepseekBodice=(torsoMarkup='',sleeveMarkup='')=>top({sleeveMarkup,torsoMarkup,compatibleWaist:true});
export const deepseekCurrentSkirt=hemAtFoot=>skirt({grip:false,hemAtFoot});
export const deepseekCurrentBowl=()=>bowl();

export async function remake({pieces,base,repo}){
 const source=await makeDeepseekSourceAnatomy(repo),parts=source.parts,out={...pieces},h=hair();
 // Shared fashion-poses wraps these three inherited layers before the remake.
 // Keep their other independently registered details at original stage scale.
 for(const key of ['face','features','headwear']){
  const tilt='<g transform="rotate(1.5 70 51)">';
  if(!out[key].includes(tilt))throw new Error('Missing DeepSeek source head pose on '+key);
  out[key]=out[key].replace(tilt,'<g data-native-head-registration="true">');
 }
 out.body=['rear-leg','front-leg','left-arm','right-arm','torso','neck'].map(k=>parts[k]).join('');
 out.hands=source.hands.dressed;out.fingers=source.hands.foreground;
 out['back-hair']=h.back;out['front-hair']=h.front;
 out.top=`<g transform="${source.lean}">${top({sleeveMarkup:registeredStandardSleeves(source),torsoMarkup:source.patternTorso})}</g>`+g('bowl-elbow-sleeve-return',innerElbow(true));out.bottom=skirt({grip:true,gripTransform:source.gripTransform,hemAtFoot:deepseekStandardHemY});out.prop=`<g transform="translate(-4.15 -.6)">${bowl()}</g>`;out.back=tail();out.shoes=deepseekStandardShoes();out.effect='';
 out.features=referenceSmile(refineDeepseekLashes(out.features))+g('satisfied-cheek-roundness',l('M59.7 43.5C59.3 45.1 61.2 47.2 63.5 47.2M76.2 47C78.4 46.9 80 45.8 80.1 44.3','#e5a087',.2)+p('M61.5 44.9C62.9 44.3 64.1 44.6 65.3 45.1C64.1 45.9 62.5 45.8 61.5 44.9Z','#fff6e5','none',0,'opacity=".5"'));
 // The finely folded cap is retained at the existing crown anchor.
 out.headwear=deepseekFinVolume(out.headwear)+g('cap-stitching',l('M53.4 21.2C62.7 17.3 75.9 18.1 84.5 23.4','#a5b4c9',.13,'stroke-dasharray=".4 .6"')+l('M54 20.6C63.4 17.1 75.9 17.8 84.4 22.8','#fffefd',.2));
 out.prop=`<g transform="${source.lean}">${out.prop}</g>`;
 return {pieces:out,anatomy:{parts},analysis:{
  headRegistration:{stage:[140,226],axisX:70,crownRoot:[70,24],neckTop:[70,50.5],headLayerTransform:'identity',scope:'Standard and all 12 compatible head layers'},
  pose:'The lifted skirt pinch near(23,115) follows a shallower forearm curve, while the shoulder joint, bowl hand and neck retain their anchors. The pelvis turns opposite the upper ribcage. The screen-left foot draws back under the lifted skirt, and the screen-right foot carries the body beneath the waist with a lower, flatter sole.',

  proportions:{canvas:[140,226],shoulders:[[55.1,55.6],[81.8,59.8]],waist:'Native upper thorax continues into a narrowed waist and left-shifted pelvis with a descending screen-right hip',hips:'Back hip [61,110], weight-bearing hip [79,116]',knees:'Rear knee [65,151], planted knee [73,155], inferred from the wooden-joint study',ankles:'Rear ankle [58,196], planted ankle [71,204]',soleY:'Rear shoe about 213, planted shoe about 221',head:'Original Fashion face geometry',defaultComparison:'Native standard upper arm/neck anchors with separately authored abdomen, pelvis and legs for the standard pose. Official target lower legs and shoe offsets are used by compatibility.'},
  nativeBorrowing:[...source.nativeBorrowing,deepseekHairProvenance(),deepseekFinProvenance(),wholeClothProvenance(),...materialProvenance(),apronVolumeProvenance(),{source:'Native448 and1023350 body contours used as sleeve sewing patterns only',use:'Own DeepSeek navy cloth overlays follow the same complete limb rigid matrices. Source skin silhouettes are explicitly reused as a lining pattern; puffs, local cloth folds, cuffs and costume design are authored separately. No native clothing is substituted.'}],
  sources:['1017384-430.swf','1013420-415.swf','1025969-418.swf','1017290-421.swf','1017290-448.swf','1017290-402.swf','1000503-406.swf','1000018-406.swf','1000016-436.swf','1000017-448.swf','1023350-421.swf','1023351-421.swf','1001072-442.swf','1014731-482.swf','1028247-482.swf'],
  changes:[
   'R36 formal integration97 / identity90 / standard98, poseConsistent=true is this round input. All accepted standard anatomy and native curled palms, legs, bowl arm, actual skirt contact and3degree lean are protected byte-for-byte, along with top/bottom/three hand-bowl interfaces that independently reached98.',
   'Rear hair removes the two coarse1014731 low solid parcels that remained visibly separate in short-skirt contexts. Complete1026875 falls and their returning/free-tip surfaces replace them. The preserved original posterior is now underneath the same-family roots and middle falls, joining broad and fine masses in one actual overlap order.',
   'Front hair keeps the accepted thick upper sweep, centre parting, face scale and antenna. Complete native medium temple bodies connect the upper sweep to the loose ends; the original fine lower temples sit beneath those supported bodies, with their complete native free ends retained and an opaque native upper parcel covering the new roots. No extra line system or source mother is added.',
   'Whale head fins retain their exact outer silhouettes, original root anchors, cap and bow. Broad convex faces turn into a supported ridge and closed white underside instead of a flat triangle with detached narrow highlight.',
   'The complete tail retains its exact pelvis-to-flukes outer silhouette and root. Continuous curved pressure faces now carry the S bend through its low turn and up into both fleshy flukes, with a closed underside/return rather than isolated bright narrow sticks.',
   'Hue families stay close to the same standard. No exact-code/value/saturation/area matching work is introduced. All new artistic claims await the independent formal round; protected98 pieces are not re-opened merely because hair is unpassed.'
  ],
  continuityAudit:source.continuityAudit,
  referenceRefinements:[
   {round:40,scope:'Apron whale embroidery separates the paired flukes, pale underside and jets in the initial long blue maid dress.'},
   {round:41,scope:'After the R40 wide-stance review, eased the outside skirt edge through a short turn and staggered the visible cotton behind it. Preserves the badge, waist, grip and hem endpoints in the standard and mixed poses.'},
   {round:42,scope:'After the R41 identity review, the reference-style asymmetric open smile replaces only the mouth artwork. Blue eyes, hair, cheeks, pose, receiving hand and garment remain unchanged.'},
   {round:43,scope:'A tapered left-side curl follows the existing native fall and returns outwards. The native hair foundation and front assembly stay in their original registration.'},
   {round:44,scope:'The regular long-dress reference shows a separate blue front skirt panel beneath the white apron. Added its draped blue surface, contact shadow and two fine seams within the existing hem, leaving the R41 fold and petticoat intact.',reference:'ai-reference/deepseek/standard.jpg, Pixiv p00, SHA-256 73264faff3511347b1b9668d5d937cbb3f2402f8bb03cc158fc8a81bfc2d077c',secondary:'ai-reference/deepseek/a-pose.png, front and side overlap, SHA-256 42bccf63212fc4b98f21be8708de09b491937487e3a8f571db8729eb6539f885'},
   {round:45,scope:'Registered the standard face, hair and cap in native stage coordinates. A neck shear joins the leaned torso to the native head socket. The maid shoulder now closes with a navy gathered cap and white apron strap with a continuous scalloped return. The skirt-side fitted sleeve follows a new elbow-to-cuff curve. Shifted the rice bowl toward the supporting palm heel.'},
   {round:46,scope:'Closed the exposed shoulder cut and rounded the bowl-side elbow on the bare body. Authored a gripping hand with opposed thumb and individual fingers and a separate bowl-supporting heel, far digits and two near fingertips. Native mixed props occlude the far hand while selected near digits return over the porcelain.'},
   {round:47,scope:'Redrew the off-shoulder sleeve seat, gathered front apron straps and small shoulder ribbon knots from the standard and turnaround. Added a turned lower corset seam to reduce the flat edge in native skirts and trousers. Kept the body paths, hand contact, skirt and bowl geometry unchanged.'},
   {round:48,scope:'Set the existing bowl lower and further onto the raised heel of the hand, with a near thumb that crosses the porcelain and a contact shadow at the foot. Refined the compatible raised cuffs at their native hand-parcel seams.'},
   {round:49,scope:'Raised the tapered crown curl above the maid cap, preserving the Fashion head axis and cap. Replaced the compatible apron’s full-width bright band with an inset cotton fold and navy hip returns. Preserved the standard waist and bowl contact.'},
   {round:50,scope:'Built a continuous pale petticoat with deeper folds under the lifted side and shorter folds under the hanging side. Raised the standard skirt hem to expose the shoe and stocking transition; compatible hemlines follow the native ankle and the higher toe.'},
   {round:51,scope:'Rebuilt the screen-right stocking contour and instep fold to cover the exposed orange native ankle edge above the Mary Jane. The same contour follows each existing shoe transform and maintains the petticoat clearance.'},
   {round:52,scope:'The fabric crest now passes between the pinching thumb and the far fingertips. The cloth and its exact hand occlusion share the standard pose transform while the original bare palm remains complete.'},
   {round:53,scope:'The compatible bodice follows the hip with a curved lining and narrow navy return, softening its lower join with native shorts. The standard assembly is retained.'},
   {round:54,scope:'The raised cuff turns from a curved cotton face into a narrow gray-blue underside. The standard bowl wrist and each compatible presenting sleeve retain their existing hand contact.'},
   {round:55,scope:'The standard rear Mary Jane has a rounder, less projected toe and a smaller blue-trimmed side opening. The stocking follows the existing ankle and compatible variants retain their individual official foot registrations.'},
   {round:56,scope:'Shaped two unequal stitched cotton tucks around the navy buttons. A cool, narrow return seats the bib against the waist. The cut, shoulder straps and wrist openings stay registered.'},
   {round:57,scope:'Rebuilt the front hair fan around a descending centre lock and separate curved cheek returns. Replaced the shoulder harness-like borders with off-shoulder sleeve heads at different depths for the pinching and supporting arms. Eased the bare shoulder-root contour into the exposed deltoid while retaining the elbow, grip, supporting palm and feet.'},
   {round:58,scope:'Authored a pelvis that descends on the screen-right side against the retained ribcage. Redrew the thigh, knee, ankle and foot silhouettes with the rear screen-left leg drawn inside the skirt and the right sole carrying weight. Recut both stockings and Mary Janes on those exact leg silhouettes and set the petticoat above the tucked toe. The bowl and skirt contacts keep their existing coordinates.'},
   {round:59,scope:'Narrowed the outer crown around the R57 fringe, replaced the brow-wide reflection with staggered highlights in the direction of the strands, and tucked two uneven temple strands across the 1026875-402 rear silhouette. Added a shaded cloth return from the apron at the right hip and a crease pulled by the existing skirt pinch.'},
   {round:60,scope:'Replaced the long parallel left-side hair arcs with a broad outward curl and a slimmer lower return. Both have separated tips, shaded inner planes and staggered reflected threads. The crown flyaway is seated into the fringe for the hatless mix. Added a turned pale lining edge beneath the left skirt tension while keeping the original pinch, bowl and foot registration.'},
   {round:61,scope:'Separated the front crown into a dropped central lock and a slimmer swept group with independent tip geometry. Sculpted contrasting convex faces and shadowed seams through the centre and cheek wraps. In the standard pose, the pinched navy fold turns over a deeper, staggered lavender lining on the lifted side; the unsupported side and both ankle clearances keep the earlier geometry.'},
   {round:62,scope:'Added a short curved return at the flyaway root to cover the exposed native crown under the parted steel-blue groups. Raised the standard pinching wrist and palm 4.25 stage units, redrew the forearm and sleeve to the raised cuff, and brought the navy grip fold, mask and lining to the same hand contact.'},
   {round:63,scope:'Redrew the upper lateral hook as a tapered volume with a separate thin wisp, a dark turn from the root to the tip and interrupted reflection. Added short uneven brow strands and temple occlusion beneath the existing crown return. Widened and turned the pale lavender underlayer at the skirt pull to give the visible fold its own edge and shadow.'},
   {round:64,scope:'Set short broken glints inside the existing hip curls and darkened the turning faces by the elbow and hip. Kept the front crown overlap and refined uneven brow strands and temple shadows. The held side of the navy hem curves higher from the existing pinch, exposing deeper lavender flounces with turned lower lips and a slim light face at the cloth pinch.'},
   {round:65,scope:'Softened the parallel native ribbons along the left hip. Separate near-facing glints and shorter dark returns on the roots and curl sides retain the silhouette and crown overlap. The lifted underskirt has a separate scalloped back plane behind the brighter front fold, and a small deltoid turn follows the valid standard shoulder anchor.'},
   {round:66,scope:'Opened the standard lifted cotton lining into a wider fan with three unequal soft lobes. Its front faces turn independently over lavender undersides instead of sharing the narrow R65 ribbon. Added a tapered outer deltoid plane over the standard pinching upper arm; all wrist, palm, bowl, foot and outer navy skirt registrations are retained. The relaxed compatible skirt and native compatible anatomy remain unchanged.'},
   {round:67,scope:'Rebuilt the standard bare feet below the established ankles with separate heel returns, instep turns and short forefoot/toe contours. The tucked foot keeps its higher sole and the planted foot its lower sole. The standard stockings use the same foot envelopes; Mary Jane artwork, bowl, fingers, skirt grip and widened lining retain their exact R06 registration. Continued the same R07 with native-informed repainting inside the unchanged left upper/lower hair hooks: rooted inner valleys, angled outer planes, sparse interrupted strands and tip returns. After all thirteen R06 reports were acknowledged and the team was released, softened the standard lower-corset entry into uneven short side-pressure folds and a turned lower contact edge. Native target footwear, top and anatomy are unchanged.'},
   {round:68,scope:'Removed two overlapping straight medium chest falls, retaining the complete fine native loose ends and adding unequal rooted S locks with interrupted fine fibres. Rebuilt the apron around two waist roots with unequal cotton pressure valleys and a returned lower edge. Added short matte pressure returns to the raised navy skirt panel, preserving the R07 corset, bare body, feet, shoes, face, headwear, whale tail, left rear curls, rice support and exact pinch/lining artwork.'},
   {round:69,scope:'Rebuilt apron edge pleats as unequal curved cotton faces with short underside returns and overlaps instead of diamond repeats. Added local cotton return folds and short heavy-cloth pressure returns from the same waist/pinch roots. Gold fan stitches meet the existing curved stems and share the skirt transform. Two tapered air channels separate the broad left rear curls into unequal rooted returning locks. Bare body, feet, hands, bowl, R08 front strands, R07 corset and exact lifted lining/pinch are retained.'},
   {round:70,scope:'Compared the same-edition geometric foot blocks/puppet and native-body-1 bare heel/forefoot. Added short heel-pad, forefoot and toe-root returns inside the unchanged standard foot envelopes, plus short opposed waist planes on the bare study only; the older sewing-pattern body is retained for garment lining. Divided long left-middle/reflected outer/right-long hair reflections into unequal rooted dark/bright bundles before their existing rigid placements. Replaced equal-pitch apron edging with independently sized overlapping cotton returns, added a short layered fold in its loose middle, and soft short returns in the separate blue front panel. Bowl, palms, lifted lining/grip, source shoulder contours, shoes/stockings, front hair and outfit interfaces are retained.'},
   {round:71,scope:'Replaced the two left middle native-derived long falls with three fully authored outward returning locks of different diameters, shared buried roots, layered convex gradients, inner valleys and short uneven fibres, following the same-edition outward curl gesture and native 1014731/1026875 return planes. The earlier low hooks and the R10 right long-fall treatment remain. Apron edging now groups compressed small tucks against wider hanging faces, with nested dark return lips. Added fine joined botanical stitching along the actual curved navy tension-plane border. R10 bare anatomy/feet, face/eyes, front hair, all palms/bowl interfaces, corset, lifted lining and exact gripping components are retained.'},
   {round:72,scope:'Rebuilt the bare left deltoid from the same-edition shoulder sphere and native-body-1/8/9 short turns; eroded original-body alpha constrains the new skin paint inside the existing outline. Added short bare chest-side planes without changing the garment sewing pattern. Replaced only four native eyelash colour planes with unequal upper/lower tapers, retaining every iris/sclera/highlight path, blue hues, brow, face and mouth. The remaining straight upper-left hair fall becomes a rooted outward coil; the R11 middle fan and older hooks remain. Tail flukes receive smoother lower-contrast convex planes and a short rim reflection, keeping the complete outer tail/root. Feet, palms, bowl, top, bottom, R11 gold/apron folds and exact grip/lining interfaces remain.'},
   {round:73,scope:'After all13 R12 receipts and explicit release, rebuilt the exposed inner fan cut as complete middle/lower locks continuing from the temple to their existing rounded curls, with unequal root valleys and fine broken fibres. R12 upper coil is exact. Cotton edge now compresses into small paired waist/lift tucks and opens along the unsupported low arc. New short navy right-panel turns follow the waist load inside the unchanged skirt outline. Bare anatomy, tapered lashes, front hair, tail, all hands/bowl, lifted lining, actual pinch and gold motifs remain exact.'},
   {round:74,scope:'After all13 complete R13 receipts and explicit release, reshape the visible right-long-fall paint into unequal turning valleys, short convex peaks and tapered root fibres inside the original source alpha. The R13 continuous inner-root contours, upper coil and old low hooks are preserved. Add short opposing matte pressure folds in the existing corset, converging toward its compressed sides with small returned faces. Existing corset outline, button placement, sleeve/hand contacts and lower waist entry remain. Entire bottom/apron thin edge, bare mannequin, tapered eyes, all hands/bowl, shoes, front hair and tail are exact R13.'},
   {round:75,scope:'After explicit all13 R14 receipt release, refine only the exposed inner rear fan paint, with no root/outline change or sleeve masking. Preserve R14 right-long-fall, matte corset folds, apron thin returns, whole bare body/eyes and hand-bowl assembly. Short unequal elbow compression planes follow existing shoulder-elbow-wrist axes under the exact sleeve support clip in standard and all12 compatible targets; native placements and cuffs are unchanged.'}
  ],
  nativeClothContactStudy:[
   {source:'1031454-442, shape0 p19.s0',svgSha256:'824111e1fc59140624a21e943acfa9d56caecb622490cf940477dedd8854dfde',observation:'Original frame and cloth-black-pressure-return/source-proof.png actually viewed after team release. The garment darkens toward the compressed waist side and uses a short light return rather than a continuous bright perimeter. Newly authored standard corset planes retain the original pattern and body position; no native geometry is copied.'},
   {source:'1001072-442, shape0 p0.s13',svgSha256:'0c9ba77d4c610819eb530542bf9e71999cc12f64ef42db383cafc139b0f07a5b',observation:'Original frame and cloth-white-pressure-fork/source-proof.png actually viewed after team release. Two unequal pressure branches converge locally at the waist seam. The left and right navy corset tucks use different lengths and a soft upper entry, with the cotton lining and apron unchanged.'}
  ],
  colorAudit:{reference:'Selected ZipZipPipe initial normal-proportion JPG, same atlas version; actually viewed beside current full candidate.',scope:'Latest user clarification: corresponding hue family only. Exact hex, brightness, saturation, area and gradient coverage are not matching targets.',hair:'Blue main hair and lighter blue reflections remain in the reference blue family; native source fine brushwork and its light/dark are retained, without repeated colour matching.',eyes:'Blue irises remain blue, corresponding to the selected reference; source-native highlight structure is retained.',garment:'Navy-blue bodice/sleeves/skirt, white bib/apron/lining and small warm gold trim correspond to reference hue families. Native cloth light/dark and local cotton shadow are retained; area or value differences are not claimed as hue faults.',tail:'The established indigo-blue family remains. This round changes actual tail/fin cross-section surfaces and returned faces; it does not match exact blue codes, light/dark values, saturation or colour area.',limits:'This is the drawing-agent hue audit, not an independent identity score or calibrated display colour measurement.'},
  uncertainties:['The exact knees and pelvis in the reference remain hidden by the skirt; official503 close stance is a perceptual pose match, not a recovery of concealed reference anatomy.','The rice bowl is an established project customization; the supplied reference presents an empty palm.','Cap, face outline and blue eyes retain existing component paths at Fashion-scale anchors.','Original study bra/shorts are retained transparently; the source does not reveal the nude anatomy beneath them.','Rendering, source borrowing, local torso measurements and matched interfaces do not establish integration98 or identity90; new randomized independent review remains required.']
 }};
}

import {path as p,line as l,group as g,clip} from '../../fashion-brushwork.mjs';
import {gptSleeveMother,gptHangingCloth,gptSoftSleeveReturn,gptElbowLining} from './gpt-cloth-mothers.mjs';
import {gptOfferingWristTransform} from './gpt-standard-load.mjs';
import {gptR11SleeveFacing} from './gpt-r11-cloth-facings.mjs';
import {gptR13WeightedSleeve} from './gpt-r13-weighted-material.mjs';
import {gptR14SleeveFacing} from './gpt-r14-material-fit.mjs';

// Authored local standard-pose arm and gripping palm, studied against the
// illustration and native 448/1017290 shoulder, elbow and wrist paint. It is
// not described as recovery of fingers hidden behind the native bouquet.
export function gptCollarPose(){
 // The acromion stays on the original 436 shoulder. The returning forearm
 // overlaps the upper arm at the inner elbow before tapering into the grip.
 const shoulderToWrist='M55 54.9C52.8 55.1 51.6 57.3 50.9 59.7C49.8 63.7 49.1 67.3 47.9 71.1C46.1 76.4 43.7 81.1 43.1 85.1C42.66 87.87 43.21 90.19 44.67 90.45C46.15 90.75 47.29 89.17 48.52 87.24C50.41 84.16 52.57 80.13 54.29 77.55';
 const insideArm='M50.76 75.53C49.77 77.24 48.9 79.2 48.08 80.46C47.72 81.05 47.43 80.72 47.72 80.04C48.69 77.58 50.94 73.69 52.4 69.6C53.9 65.3 56.7 61.1 57.4 58.9C57.3 57.6 56.3 57 55.3 56.9';
 const arm=g('gpt-r48-standard-collar-arm',
  p(shoulderToWrist+'L'+insideArm.slice(1)+'Z','#ffecd9')+
  p('M51.8 58.9C50.7 64.3 49.7 68.5 48.5 72.2C46.8 77.3 44.5 82.2 44.2 85.5C43.9 87.7 44.1 89.1 44.8 89.6C43.3 89.2 43.2 87.5 43.6 84.9C44.2 81.5 46.1 76.8 47.9 71.3C49 67.9 49.9 61.8 51.8 58.9Z','#ffdfbf')+
  p('M53.6 59.1C52.6 61.7 51.7 64.8 50.7 67.9C51.3 64.6 51.6 61.7 53.6 59.1Z','#fff4e7')+
  p('M44.9 88.4C46.5 88.6 49 83.4 51.4 79.5C50.2 83.3 48.6 87.3 46.7 89C45.9 89.7 45.2 89.5 44.9 88.4Z','#ffdfc2')+
  l(shoulderToWrist+' '+insideArm,'#f3a178',.59)+
  l('M46.02 84.03C46.29 83.01 46.76 81.82 47.39 80.82','#edb18e',.24));
 const fingers='M50.76 75.53C51.27 73.41 51.16 71.38 51.97 69.96C52.81 68.45 54.14 67.71 55.38 66.9L58.06 65.1C59.43 64.22 60.02 63.54 60.92 63.25C61.76 63.05 62.98 63.53 63.32 64.13C63.56 64.64 63.08 64.94 62.55 64.78L61.11 64.49C60.55 64.41 60.17 64.83 59.65 65.42L58.63 66.61C59.18 66.38 59.92 66.1 60.5 65.85C61.14 65.58 61.97 65.12 62.34 65.27C62.87 65.55 62.16 66.47 61.51 67C60.8 67.59 59.91 67.99 59.21 68.41C59.83 68.35 60.25 68.7 60.11 69.18C59.94 69.75 59.18 70.43 58.35 70.8C59.03 70.94 58.95 71.49 58.55 72.02C58.16 72.6 57.67 72.89 57.06 73.18C57.55 73.33 57.39 73.96 56.89 74.41C55.93 75.11 55.22 76.04 54.29 77.55';
 const hand=g('gpt-r48-relaxed-collar-contact',
  p(fingers+'Z','#ffecd9')+l(fingers,'#ec9c78',.43)+
  p('M51.34 74.65C51.83 72.34 52.07 70.7 53.64 69.65C55.13 68.49 57.65 68.34 59.18 67.49C57.41 69.31 56.29 70.08 55.24 72.23C54.69 73.29 54.53 74.61 53.9 75.84Z','#ffdfc6')+
  p('M52.1 70.49C52.75 69.03 54.42 68.29 55.74 67.58L58.38 66.05C57.89 66.86 56.37 67.85 55.5 68.32C54.11 69 52.85 69.57 52.1 70.49Z','#fff6e9')+
  l('M56.75 68.81C57.66 68.47 58.34 68.62 59.21 68.41M56.18 71.03C57.18 70.92 57.66 71.12 58.35 70.8M55.75 73.46Q56.4 73.44 57.06 73.18','#e2a281',.18)+
  l('M61.54 63.74Q62.31 63.76 62.92 64.2','#fff8f0',.18));
 return {arm,hand,anchors:{shoulder:[55,54.9],elbow:[44.5,89.7],wrist:[52.55,76.15],pinch:[62.55,64.78]},provenance:{method:'The collar hand rises from a narrow palm heel into a relaxed set of bent pads; index folds towards the collar tab and the overlapping thumb touches under it.',placement:'The bare palm follows the returning forearm, with both silhouette edges continuing across the wrist. The sewn opening follows that same axis.',contact:'Index and thumb approach opposite sides of the tab around [62.55,64.8]. The same pad silhouettes are present on the mannequin and outfit.'}};
}

export function gptCollarSleeve(){
 const d='M47.8 70.8C46.5 75.7 43.6 81.2 42.9 85.3C42.2 88.8 43.4 91.8 45.3 91.4C48.5 90.7 51.9 82.7 54.8 77.6L51 74.1C49.6 76.7 48.1 78.8 47.1 80.7C48.8 76.6 50.8 73.8 51.8 72.7Z';
 const weighted=gptR13WeightedSleeve('standard-collar'),fall=weighted.fall;
 return g('gpt-r2-standard-sewn-collar-sleeve',p(fall,'#e2d6ea','#8f7ba2',.43)+clip('gpt-r2-collar-fall',fall,gptHangingCloth('collar-standard',41,95)+weighted.paint)+
  p(d,'#f7f2f8','#8f7ba2',.41)+clip('gpt-r2-collar-sleeve-paint',d,g('gpt-r45-fitted-sleeve-folds',gptSleeveMother('collar-standard'),'translate(1 -4)'))+
  p('M50.5 73.5C52.1 74.6 53.7 75.3 55.3 76.5L54.7 78C53.2 77.1 51.6 76.2 50.1 75.3Z','#c0acd2','#8f779f',.24)+
  l('M50.8 74.1C52.1 75.1 53.7 75.8 54.8 76.7M32.7 138.5C36.1 134.6 38.6 130.5 40.1 126.9','#fffaff',.25));
}

export function gptPresentingSleeve(armTransform){
 const panel='M82.88 71.9C84.55 70.8 87.3 71.16 89.49 72.74C89.71 77.79 90.24 81.5 91.63 84.05C92.42 85.35 94.25 81.92 96.33 79.07C98.62 76.3 101.68 73.61 103.97 72L107.24 75.69C104.19 78.2 100.8 80.87 98.43 84.34C95.78 88.22 93.1 94.77 89.76 95.34C86.82 95.84 85.37 91.08 84.08 86.64C82.72 81.91 82.56 77.26 82.88 71.9Z';
 const hanging='M90.42 90.15C92.93 89.14 96.08 87.3 98.34 86.32C97.86 93.42 98.51 98.57 101.15 103.16C102.9 106.27 105.06 107.68 104.76 109.45C104.48 111.13 102.98 111.64 103.62 114.18C104.8 119.12 107.58 124.55 108.45 132.12C105.47 132.06 102.04 129.93 100.58 125.54C98.11 125.24 96.74 121.32 96.08 117.94C95.56 115.2 96.63 114.26 95.61 111.73C94.41 108.8 93.83 105.78 93.83 102.89C93.78 98.43 92.1 94.55 90.42 90.15Z';
 const turned='M95.69 94.6C95.84 101.16 98.21 105.03 100.96 109.07C102.29 111.27 100.12 112.31 100.86 115.56C102.01 120.18 106.48 125.13 108.45 132.12C105.51 131.94 102.03 129.88 100.58 125.54C101.4 124.6 101.19 123.23 100.55 121.75C98.62 117.32 97.01 114.6 98.07 110.92C98.91 108.71 96.55 105.76 95.69 103.66C94.53 100.93 94.86 97.52 95.69 94.6Z';
 const elbowWindow='M86.21 82.8C87.37 85.11 89.02 86.73 90.45 87.08C91.24 87.31 92.21 86.98 92.94 86.39C92.69 88.32 91.86 90.17 90.8 91.27C89.88 92.22 88.8 91.65 88.02 90.49C87.05 88.95 86.5 86.19 86.21 82.8Z';
 const elbowLining=gptElbowLining('standard',{x:91.4,y:91.2,
  fold:'M85.55 82.07C87.82 85.42 89.33 87.01 91.1 86.67C93.12 86.25 95.03 83.55 96.19 82.11C95.42 84.74 92.78 90.83 91.16 92.51C88.81 94.97 86.2 90.11 85.55 82.07Z',
  shade:'M87.26 88.09C88.23 90.59 89.7 92.16 91.34 90.63C93.41 88.63 95.62 85.3 96.31 84.92C95.51 89.38 93.06 92.78 91.23 94.4C89.62 95.74 87.69 92.89 87.26 88.09Z',
  lip:'M86.14 82.36C87.14 84.5 89.44 86.89 91.03 86.58C92.18 86.36 93.03 85.4 93.89 84.69',
 });
 const wrist='M101.52 78.44C101.98 78.09 102.51 77.73 103.02 77.55C104.32 78.39 105.48 79.69 106.08 81.39C105.69 81.77 105.04 82.16 104.51 82.46C103.95 80.81 102.67 79.44 101.52 78.44Z';
 const mask='<defs><mask id="gpt-r61-elbow-opening" maskUnits="userSpaceOnUse" x="82" y="70" width="28" height="64">'+p('M82 70H110V134H82Z','white')+p(elbowWindow,'black')+'</mask></defs>';
 const cloth=p(hanging,'#e3d7eb','#907da4',.37)+clip('gpt-r61-cloud-sleeve-fall',hanging,
  gptHangingCloth('cloud-standard',98,98)+gptSoftSleeveReturn('cloud-standard',turned,101,99)+
  p('M99.2 106.77C99.98 107.88 101.1 109.04 101.16 110.53C101.2 112.19 100.45 113.11 100.86 115.56C102.18 120.73 106.47 125.03 108.42 131.8C105.12 130.52 102.05 127.35 102.16 124.26C102.17 122.95 101.62 121.53 100.55 119.63C98.23 115.53 98.68 113.58 98.98 111.89C99.34 109.93 98.58 108.24 99.2 106.77Z','#8f76a4','none',0,'opacity=".74"')+
  p('M95.02 97.4C95.86 101.22 96.66 104.84 98.46 107.28C99.44 108.99 99.56 110.43 98.54 111.31C99.19 109.45 97.08 107.1 96.19 105.11C95.12 102.68 95.31 99.78 95.02 97.4Z','#fff9fc')+
  l('M99.57 116.9C100.17 119.41 101.57 121.89 101.9 123.73M104.54 127.7C105.39 128.79 106.19 129.5 107.18 130.22','#f6effa',.28)+gptR14SleeveFacing('standard-cloud'))+
  p(panel,'#f1e8f4','#88749d',.39)+clip('gpt-r61-cloud-sleeve-body',panel,
   g('gpt-r61-cloud-sleeve-native-folds',gptSleeveMother('open-left'),armTransform)+
   p('M102.26 74.99C99.73 77.25 97.41 80.67 95.52 84.19C94.24 86.86 92.55 91.22 89.7 92.72C92.43 92.32 94.64 89.06 96.75 85.99C99.35 82.21 102.36 78.9 105.57 75.74L104.42 74.1Z','#baa4ce','none',0,'opacity=".69"')+
   p('M102.11 75.59C100.23 78.34 97.66 81.15 95.29 83.92C96.52 81.13 98.66 78.52 100.16 77.17C100.74 76.61 101.36 75.96 102.11 75.59Z','#fff8fd')+elbowLining);
 return g('gpt-r61-standard-split-offering-sleeve',mask+`<g mask="url(#gpt-r61-elbow-opening)">${cloth}</g>`+
  l(elbowWindow,'#8c749f',.31,'opacity=".89"')+
  p('M89.82 92.72C90.81 91.97 91.46 90.58 92.28 89.15C93.03 87.81 93.78 86.94 94.67 86.36C93.98 87.33 93.82 88.47 93.27 89.66C92.57 91.05 91.68 92.22 89.82 92.72Z','#8c719f','none',0,'opacity=".70"')+
  l('M92.7 90.23C93.3 89.22 93.62 88.58 93.78 87.82M97.07 82.8C97.85 81.62 98.76 80.59 99.58 79.89','#fff4fc',.29)+
  p('M82.88 72.66C84.98 71.98 87.55 72.67 89.59 74.09L89.75 75.77C87.18 74.37 85.19 73.82 82.97 74.56Z','#c3acd4','#9680ab',.2)+
  l('M83.78 73.11C85.37 72.77 86.91 73.29 88.27 74.15','#fff9ff',.26)+
  g('gpt-r61-raised-satin-wrist',p(wrist,'#d7c6e1','#937aa5',.26)+
   p('M101.95 78.32C103.14 79.15 104.24 80.58 104.83 82.23C105.13 82.01 105.38 81.91 105.61 81.71C104.91 80.01 103.92 78.76 102.58 77.82Z','#987bab','none',0,'opacity=".63"')+
   l('M103.2 77.95C104.15 78.66 104.97 79.64 105.51 80.84','#fff9ff',.29),gptOfferingWristTransform));
}

export function gptPinchedCollar(){
 return g('gpt-r52-contacting-collar-return',
  p('M65.9 60.6C65.3 62.6 64.5 64.4 62.8 65.7L61.5 65.2C62.7 63.2 64.2 61.7 65.9 60.6Z','#f8eff8','#9f87b2',.22)+
  p('M65.61 61.53C64.62 63.45 63.79 64.68 62.8 65.7L62.25 65.43C63.12 63.83 64.49 62.34 65.61 61.53Z','#ba9ecc')+
  l('M64.36 62.43C63.62 63.1 62.82 64.13 62.39 64.78','#fff8fd',.21));
}

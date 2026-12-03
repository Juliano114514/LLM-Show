import {glmR13BookSleeve} from './glm-r13-surfaces.mjs';
import {glmR11BookSleeve} from './glm-r11-surfaces.mjs';
import {glmR4SleeveSurface} from './glm-r4-cloth.mjs';
import {glmSleeveCompression} from './glm-human-refinement.mjs';
import {namespace} from '../../fashion-character.mjs';
import {path as p,line as l,group as g,clip} from '../../fashion-brushwork.mjs';
import {GLM_CHIN_TRANSFORM,GLM_BOOK_TRANSFORM} from './glm-anatomy.mjs';
import {glmRaisedBookGrip} from './glm-r3-anatomy.mjs';
import {glmClothRepaint} from './glm-materials.mjs';
import {glmLocalCloth} from './glm-cloth.mjs';
const tag=(n,s,tf='')=>g('glm-r3-standard-cloth-'+n,s,tf);
function cloth(id,d,planes){return glmR4SleeveSurface(id,d,planes);}
function chinSource(materials){const d='M82.2 61.2C86.4 60.5 89.1 65.7 89.9 72.4C91 79.9 91 85 91.8 88.5C92.6 84.7 91.5 77.4 90.2 73.1L95.8 72.6C98.4 79.6 99 88.1 96.3 94.3C94.3 99.2 89.5 99.1 86.7 95C83.3 89.5 81.9 78.9 80.7 72.5C79.2 67 78.4 62.4 82.2 61.2Z';return cloth('source-chin-puff',d,
 p('M84.6 67C85.4 74 85.8 81.9 87.2 85.8L88.7 87.5C87.6 81.6 87.3 75.1 86.5 70.6Z','#d5cbdc')+
 p('M88.4 89.5C89.7 92.5 91.5 94 93.5 92.9L95.1 90.9C94.7 94.8 91.7 96.5 89.6 94.5Z','#b3a4bf')+
 p('M93 77.2C94 81.1 94.7 84.8 94.3 87L95.7 84.5L94.7 79Z','#fffaff')+
 p('M87.3 91.6C88.9 92.1 90.2 92 91.1 91L89.9 93.3Z','#ece3f1')+
 l('M87 89.7Q90 93.7 93 90.8M94.8 86.6L94.3 89.7L92.6 91.6','#9c8aaa',.19)+glmSleeveCompression('chin')+glmLocalCloth(materials,'chin-elbow-pressure',{x:85.4,y:88.4,angle:-62,opacity:.83}),92,86);}
function bookSleeve(){
 const silhouette='M79.9 58.2C84.33 57.48 87.1 61.84 88.84 68.39C90.24 73.39 91.9 77.23 93.06 81.09C94.2 84.71 94.61 87.77 92.49 89.25C90.54 90.75 87.48 91.05 84.63 90.66C79.1 90.02 75.3 92.17 71.45 90.82C70.24 90.26 69.32 89.08 68.56 88.16L69.64 81.74C75.17 82.32 79.61 81.86 83.35 80.86C84.4 80.59 84.85 79.95 84.51 79.06C84.02 77.53 83.21 76.13 82.69 74.85C81.45 71.06 79.08 63.95 79.9 58.2Z';
 const defs=`<defs>
  <linearGradient id="glm-r61-book-cotton" gradientUnits="userSpaceOnUse" x1="80" y1="79" x2="84" y2="94">
   <stop stop-color="#e1dce5"/><stop offset=".28" stop-color="#f8f5f7"/><stop offset=".55" stop-color="#fffdfb"/><stop offset=".8" stop-color="#e3dce8"/><stop offset="1" stop-color="#b8a9c4"/>
  </linearGradient>
  <linearGradient id="glm-r61-book-fold-turn" gradientUnits="userSpaceOnUse" x1="69" y1="82" x2="92" y2="92">
   <stop stop-color="#8d7e9d"/><stop offset=".41" stop-color="#cabfd2"/><stop offset=".75" stop-color="#b1a3bf"/><stop offset="1" stop-color="#8b779c"/>
  </linearGradient>
 </defs>`;
 const folds=p('M70.01 85.72C74.27 86.23 78.51 86.95 83.27 87.28C87.38 87.52 90.02 87.77 91.29 86.02C92.13 84.86 91.11 82.75 90.8 80.83C92.33 83.47 94.13 86.48 92.1 88.53C91.28 89.33 88.47 89.16 85.48 89.04C79.51 88.76 74.83 88.08 69.7 87.59Z','url(#glm-r61-book-fold-turn)')+
  p('M83.62 75.86C85.06 77.74 86.87 79.86 86.97 81.97C87.09 83.51 86.07 84.28 84.32 84.33C81.08 84.42 77.11 84.68 74.21 84.01C77.81 83.93 81.43 83.37 83.96 82.99C85.15 82.8 85.98 82.27 85.57 81.29Z','#9b8aa9','none',0,'opacity=".64"')+
  p('M74.19 85.12C77.42 85.52 81.05 86.3 84.27 86.17C86.82 86.12 88.24 85.71 89.22 84.96C88.9 86.32 87.21 87 84.28 87.07C80.87 87.17 77.06 86.35 74.19 85.12Z','#fffdfc')+
  p('M84.75 79.27C85.56 79.87 86.12 80.54 86.31 81.26C86.47 82.08 86.19 82.67 85.38 82.81C85.81 81.64 85.49 80.57 84.75 79.27Z','#82718f','none',0,'opacity=".55"')+
  p('M83.15 61.26C85.71 65.42 86.15 72.31 88.53 77.54C86.05 75.48 84.75 69.75 84.36 67.75Z','#b6abbf','none',0,'opacity=".62"')+
  l('M69.81 83.47Q71.2 83.46 72.52 84.04M69.64 85.35Q70.9 85.32 72.35 86.04M89.13 86.99Q90.43 86.71 91.05 85.85','#8d7e9e',.17,'stroke-opacity=".65"');
 const compression=
  p('M70.13 82.05C73.3 82.22 75.17 82.47 77.43 83.45C79.55 84.33 81.91 84.81 85.32 84.47C82.67 85.5 79.96 85.23 77.53 84.49C74.98 83.56 73.36 82.84 70.13 82.05Z','#b7a8bf')+
  p('M70.1 84.16C73.35 84.76 75.2 85.62 77.7 86.03C79.39 86.25 81.18 86.28 82.67 86.03C80.83 87.1 78.54 86.97 76.65 86.59C74.49 86.14 72.75 85.2 70.1 84.16Z','#9b88a9','none',0,'opacity=".64"')+
  p('M72.25 85.28C74.41 86.35 76.9 87.49 79.68 87.83C82.79 88.25 86.35 88.05 88.94 87.33C86.42 88.7 82.88 89.05 79.48 88.47C76.65 87.96 74.15 86.95 72.25 85.28Z','#fffafb')+
  p('M86.78 76.71C88.41 78.78 90.07 80.35 91.09 81.62C92.03 82.97 92.48 84.53 91.78 85.96C91.66 83.87 90.41 82.73 89.34 81.72C88.07 80.36 87.57 78.73 86.78 76.71Z','#b6a7bf')+
  p('M69.37 87.22C74.41 87.76 79.55 89.35 84.73 89.77C88.05 90.15 90.59 89.51 92.55 88.25C91.85 90.12 88.69 90.89 84.63 90.66C79.1 90.02 75.3 92.17 71.45 90.82C70.24 90.26 69.32 89.08 68.56 88.16Z','#a293ae')+
  l('M70.3 83.38Q72.82 83.56 74.36 84.3M70.02 86.6Q71.28 86.77 72.25 87.29M90.14 86.94Q91.02 86.42 91.22 85.73','#867390',.17,'stroke-opacity=".68"');
 return tag('book-cotton-elbow-and-forearm',defs+p(silhouette,'url(#glm-r61-book-cotton)','#9c8ca9',.25)+clip('glm-r61-book-sleeve-volume',silhouette,folds+compression+glmR13BookSleeve()+glmR11BookSleeve()));
}
function bookCuff(cuff,name){
 return glmRaisedBookGrip('glm-'+name,tag(name,cuff(name,28.1,73.1,135),GLM_BOOK_TRANSFORM));
}
export function glmStandardSleeves(arms,cuff,materials){
 return namespace(glmClothRepaint(arms.left),'glm-r3-chin-cloth-pattern')+
 tag('whole-chin-sleeve',chinSource(materials)+cuff('native-chin-stub-frill',91.75,72.875,180),GLM_CHIN_TRANSFORM)+
 bookSleeve()+bookCuff(cuff,'native-book-anatomical-wrist-frill');
}
export function glmForegroundBookCuff(cuff){
 // The forearm passes across the bodice and outside the book board.
 const distal=clip('glm-r64-book-forearm-over-board','M64 79H80.42C82.78 80.55 86.53 79.63 87.98 80.19L94.8 81.71V94H64Z',namespace(bookSleeve(),'glm-r64-book-sleeve-foreground'));
 return distal+bookCuff(cuff,'foreground-native-book-wrist-frill');
}

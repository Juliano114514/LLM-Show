import {path as p,group,clip} from '../../fashion-brushwork.mjs';

// Closed compression pockets follow the crossed sash towards its central
// clasp. Short soft cloth crests stop before the unchanged metallic seam.
export function geminiR15SashMaterial(outline){
 const id='gemini-r15-sash-material';
 const defs=`<defs><linearGradient id="${id}-matte" gradientUnits="userSpaceOnUse" x1="59" y1="82" x2="68" y2="79"><stop stop-color="#78678f"/><stop offset=".6" stop-color="#9580a8"/><stop offset="1" stop-color="#645574"/></linearGradient></defs>`;
 const left=
  p('M58.1 81.5C61.9 80.5 65.5 78.4 69.2 76.9C66.8 79.6 63.1 83.5 59.0 86.7C59.3 84.8 58.8 82.8 58.1 81.5Z',`url(#${id}-matte)`)+
  p('M68.7 77.8C66.2 79.6 63.7 80.4 61.0 81.3C63.8 81.1 65.8 80.6 67.0 79.6C67.8 78.9 68.4 78.2 68.7 77.8Z','#4e435f')+
  p('M66.0 81.1C63.7 82.6 61.1 84.3 59.0 84.8C60.3 84.9 61.4 84.8 62.8 84.0C64.0 83.3 65.4 82.2 66.0 81.1Z','#5b4b6d')+
  p('M63.0 85.0C61.2 85.8 60.1 86.7 58.7 87.6L58.5 88.5C60.0 87.8 61.7 86.4 63.0 85.0Z','#54445f')+
  p('M61.0 81.3C63.2 81.2 64.8 80.9 66.1 80.2C65.3 81.2 63.3 81.9 61.9 81.9Z','#b8a2c5','none',0,'opacity=".65"')+
  p('M59.3 84.8C60.9 84.9 62.2 84.4 63.7 83.4C62.8 84.7 61.1 85.4 59.6 85.4Z','#b8a0be','none',0,'opacity=".61"');
 const right=
  p('M72.4 78.3C74.5 80.0 78.0 82.0 81.9 82.8L81.8 84.0C77.5 83.2 74.1 81.1 72.4 78.3Z','#746080','none',0,'opacity=".8"')+
  p('M73.5 79.7C76.1 82.1 78.3 82.7 81.9 83.1L81.8 83.8C78.6 83.9 75.7 82.1 73.5 79.7Z','#463f58')+
  p('M76.9 83.2C78.6 84.3 80.1 84.7 81.7 84.8L81.7 85.7C79.7 85.0 78.5 84.4 76.9 83.2Z','#51455f')+
  p('M75.5 81.8C76.9 82.7 78.3 83.4 79.7 83.5C78.8 83.9 76.9 83.2 75.5 81.8Z','#b49cb9','none',0,'opacity=".63"')+
  p('M79.0 84.7C79.9 85.1 80.6 85.3 81.6 85.6L81.6 86.0C80.6 85.7 79.6 85.1 79.0 84.7Z','#9e86a3','none',0,'opacity=".61"');
 return group(id,defs+clip(id+'-inside-existing-cut',outline,left+right));
}

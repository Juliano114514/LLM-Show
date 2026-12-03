import {path as p,line as l,group as g} from '../../fashion-brushwork.mjs';

// Standard JPG collar/chest crop and garment-study detail 1 prove these
// separate narrow ties and shoulder-side openings. Windows reveal the actual
// unchanged body layer; no skin patch or inferred back construction is drawn.
export function gptR22ChestStructure(fabric){
 const key='gpt-r22-open-collar-crossed-bindings';
 const left='M63.8 58.65L66.45 60.45C63.95 61.9 60.45 63.35 57.75 65.45C59.25 62.55 61.35 60.35 63.8 58.65Z';
 const right='M73.65 60.35L75.7 58.85C77.15 60.05 78.35 61.55 78.95 63.95C77.3 62.75 75.65 61.65 73.65 60.35Z';
 const far='M75.7 57.95C71.2 59.75 66.6 61.75 62.35 63.8L57.55 66.45L58.05 67.25C63.95 64.35 70.5 61.55 76.2 58.85Z';
 const near='M64.4 57.6C68.75 59.2 73.1 61.4 76.6 63.4L80.1 65.65L79.65 66.75C74.3 63.6 69.05 60.65 64.15 58.65Z';
 return g(key,
  `<defs><mask id="${key}-windows" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226" style="mask-type:luminance"><path d="M0 0H140V226H0Z" fill="white"/><path d="${left} ${right}" fill="black"/></mask><linearGradient id="${key}-silk" gradientUnits="userSpaceOnUse" x1="68" y1="59.5" x2="68.9" y2="61.6"><stop stop-color="#fcf7ff"/><stop offset=".4" stop-color="#f7effb"/><stop offset=".7" stop-color="#c8b3d9"/><stop offset="1" stop-color="#a68abc"/></linearGradient></defs>`+
  `<g mask="url(#${key}-windows)">${fabric}</g>`+
  // The short contact rims terminate at the ties rather than outlining a
  // second torso. They sit inside the removed fabric, above the original skin.
  l('M63.8 58.65C61.55 60.3 59.55 62.25 58.4 64.35M75.7 58.85C77.15 60.05 78.35 61.55 78.95 63.95','#9276a5',.22)+
  l('M63.45 59.25C61.5 60.65 60.15 62.3 59.35 63.55M76.2 59.55C77.1 60.65 77.8 61.8 78.1 62.95','#f8effc',.17)+
  p(far,`url(#${key}-silk)`,'#9b80af',.18)+
  l('M74.95 58.65C69.75 60.8 64.3 63.2 59.05 65.95','#fff9ff',.22)+
  // Near tie has its own rolled lower edge and casts a short contact shadow
  // over the far tie at the crossing. The original grip tab is layered later.
  p('M65.05 58.8C70.3 60.6 75.6 63.3 79.65 66.75L79.75 67.1C74.75 64.2 69.75 61.4 64.95 59.25Z','#a68ab8','none',0,'opacity=".52"')+
  p(near,`url(#${key}-silk)`,'#9275a5',.2)+
  l('M64.85 58.05C69.1 59.7 73.55 61.9 77.1 64.1','#fffaff',.25)+
  p('M68.75 59.55L70.45 60.9L68.95 62.8L67.25 61.35Z','#e4d4ee','#886c9d',.22)+
  p('M68.75 60.05L69.85 60.95L68.95 62.2L67.85 61.3Z','#fbf6ff','#b49ac7',.14)+
  p('M68.75 60.25L69.65 60.95L68.95 61.3L68.1 61.25Z','#fffaff')+
  l('M68.65 62.7L67.1 66.1','#9d82b1',.25)+
  // Unequal short folds transmit the tie load into the retained bust fabric.
  p('M60.35 65.7C61.15 66.25 62.15 66.4 63.25 66.55C61.9 66.9 60.8 66.65 60.35 65.7Z','#c7afd9')+
  l('M60.7 65.65C61.5 66.05 62.3 66.15 63.1 66.2','#fff8ff',.18)+
  p('M78.85 65.9C77.65 66.5 76.65 66.85 75.8 67.65C77.35 67.25 78.65 66.9 78.85 65.9Z','#bfa2d1')+
  l('M78.6 65.75C77.7 66.15 77 66.5 76.6 66.95','#fff8ff',.17));
}

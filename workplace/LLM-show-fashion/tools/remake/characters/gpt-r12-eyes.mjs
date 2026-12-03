import {path as p,line as l,group as g,clip,replaceComponent} from '../../fashion-brushwork.mjs';

// Authored from this GPT standard.jpg, not another role/native eye opening.
// Keep the registered Fashion centres and the original violet-blue identity;
// the outer corners rise and the upper lids sit lower over the iris.
export function gptR12Eyes(features){
 const openings=[
  {id:'left',cx:64.65,cy:39.05,d:'M61.6 38.72C62.9 38.19 64.04 37.98 65.19 38.1C66.14 38.18 66.96 38.7 67.61 39.22C66.6 40.53 65.44 40.77 64.34 40.51C63.22 40.28 62.38 39.61 61.6 38.72Z',
   lid:'M61.05 38.43C62.4 37.83 63.9 37.6 65.22 37.81C66.34 37.96 67.13 38.58 67.61 39.22L67.26 39.21C66.4 38.68 65.65 38.4 64.77 38.37C63.4 38.27 62.4 38.63 61.6 38.98Z',lower:'M62.7 39.97C64.01 40.8 65.7 40.89 66.89 40.3',crease:'M62.7 37.23C63.7 36.98 64.8 37.02 65.68 37.31'},
  {id:'right',cx:75.45,cy:38.98,d:'M72.61 39.11C73.26 38.43 74.4 37.85 75.49 37.9C76.76 37.94 77.73 38.3 78.64 38.65C77.84 39.77 76.85 40.4 75.75 40.51C74.62 40.68 73.5 40.24 72.61 39.11Z',
   lid:'M72.61 39.11C73.17 38.37 74.24 37.62 75.47 37.6C76.79 37.61 77.96 38.02 79.14 38.31L78.61 38.91C77.69 38.47 76.57 38.22 75.48 38.2C74.37 38.18 73.57 38.63 72.92 39.12Z',lower:'M73.34 40.14C74.61 40.83 76.27 40.79 77.57 40.04',crease:'M74.52 37.09C75.49 36.78 76.61 36.87 77.57 37.12'}
 ];
 const eyes=g('eyes',openings.map(o=>{
  const k='gpt-r12-'+o.id+'-iris';
  return g('gpt-r12-'+o.id+'-tensed-eye',
   `<defs><linearGradient id="${k}" gradientUnits="userSpaceOnUse" x1="${o.cx}" y1="${o.cy-1.4}" x2="${o.cx}" y2="${o.cy+1.25}"><stop stop-color="#514365"/><stop offset=".37" stop-color="#8d7fae"/><stop offset=".73" stop-color="#aea7d3"/><stop offset="1" stop-color="#c4c3e7"/></linearGradient></defs>`+
   p(o.d,'#fff4f3')+clip(k+'-opening',o.d,
    `<ellipse cx="${o.cx}" cy="${o.cy}" rx="1.5" ry="1.7" fill="url(#${k})" stroke="#76658d" stroke-width=".12"/>`+
    `<ellipse cx="${o.cx}" cy="${o.cy-.03}" rx=".31" ry=".44" fill="#574965"/>`+
    `<ellipse cx="${o.cx-.48}" cy="${o.cy-.5}" rx=".26" ry=".2" fill="#fffaff" opacity=".94"/>`+
    l(`M${o.cx-.8} ${o.cy+.68}Q${o.cx} ${o.cy+1.1} ${o.cx+.77} ${o.cy+.65}`,'#d8d8ef',.16))+
   p(o.lid,'#4c374e')+l(o.lower,'#a77982',.13,'opacity=".85"')+
   l(o.crease,'#b58a96',.14,'opacity=".65"'));
 }).join(''));
 features=replaceComponent(features,'eyes',eyes);
 return replaceComponent(features,'brows',g('brows',
  l('M61.3 35.9Q63.7 35.48 65.95 35.88M74.2 35.67Q76.55 35.15 78.75 35.52','#9c8fac',.3,'opacity=".85"')));
}
export const gptR12EyeStudy={reference:'ai-reference/gpt/standard.jpg',sha256:'c47948cd25efcf7ad4a5179288c8452445d57d6dfc379fb27ab6e809a6970157',originalSize:[3072,5504],originalEyeRegion:[1164,700,684,409],viewCrop:{resizedHeight:700,region:[148,89,87,52]},nativeCalibration:'1018224-469 prior own feature registration only; no native eye geometry transplanted',centres:[[64.65,39.05],[75.45,38.98]],method:'New asymmetric almond apertures, finite upper-lid wedge and lower return; same iris centres and cool purple-blue hue. All eye paint lives in features, with a transparent exterior. Face, cheeks, mouth, hair/ear/neck contact and body geometry remain.'};

import {path as p,group as g,clip} from '../../fashion-brushwork.mjs';
import {namespace} from '../../fashion-character.mjs';
import {gptR13RightCurlVolume} from './gpt-r13-weighted-material.mjs';
import {gptR15LeftCurlVolume} from './gpt-r15-loaded-surfaces.mjs';

// Whole 1026875 side-fall coordinates, before each existing rigid placement.
// The old broad pale bands are no longer the lit surface. Unequal complete
// bundles turn through one root/valley/return; source alpha retains every gap
// and the old silhouette. Native1014731 curved returns and1028247 tapered
// curled fibres were inspected at their actual shoulder-to-tip regions.
export function gptR11CurlMother(source,side){
 const key='gpt-r11-'+side+'-whole-curl';
 const original=namespace(source,key+'-source');
 const planes=side==='left'?gptR15LeftCurlVolume(key):gptR13RightCurlVolume(key);
 return g(key+'-surface',`<defs><g id="${key}-original">${original}</g><mask id="${key}-alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226" style="mask-type:alpha"><use href="#${key}-original"/></mask><linearGradient id="${key}-underpaint" x1="0" x2="1" y2=".15"><stop stop-color="#baa0cf"/><stop offset=".5" stop-color="#dbc8e6"/><stop offset="1" stop-color="#b59ac9"/></linearGradient></defs><g mask="url(#${key}-alpha)">`+
  p('M30 39H106V112H30Z',`url(#${key}-underpaint)`)+planes+
  // A low-opacity original paint pass keeps its genuinely irregular tiny
  // source fibres, without restoring the old uniformly bright wide ribbon.
  `<use href="#${key}-original" opacity=".12"/></g>`);
}
export function gptR11BothFalls(source){
 return source+g('gpt-r11-continuous-rear-two-curl-surfaces',
  clip('gpt-r11-rear-left-whole-fall','M30 43H70V112H30Z',namespace(gptR11CurlMother(source,'left'),'rear-left'))+
  clip('gpt-r11-rear-right-whole-fall','M70 43H106V112H70Z',namespace(gptR11CurlMother(source,'right'),'rear-right')));
}
export const gptR11CurlStudy={mother:'1026875-482',sourceRegions:{left:[47,42,17,56],right:[82,42,17,56]},visualReferences:[{id:'1014731-482',region:[47,32,19,55],use:'Curved returns and unequal branch roots.'},{id:'1028247-482',region:[47,38,42,41],use:'Real tapered wavy fibres, short peak and dark concavity rather than a constant-width shine.'},{id:'1014947-482',region:[49,36,16,62],use:'Interrupted pale highlights; silver tone remains GPT.'}],method:'R15 left mother has unequal interlocking front/inner faces, separate variable-length valleys and rooted fibres; R13 right mother is retained. Both stay source-alpha-bound before each existing rigid placement. Fine source residue remains at0.12 opacity; old repeated S arrays are removed from the active paint.'};

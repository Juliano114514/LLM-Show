import fs from 'node:fs';
import crypto from 'node:crypto';
import {namespace} from '../../fashion-character.mjs';
const source=new URL('../../../ai-workspace/workspace/research/native-material-units/sources/1017384-430/original-frame.svg',import.meta.url),bytes=fs.readFileSync(source),raw=bytes.toString();
const shape=raw.match(/<g id="shape0">([\s\S]*?)<\/g>/)?.[1];
if(!shape)throw Error('Qwen native cloth mother shape0 missing');
const paths=shape.match(/<path\b[^>]*\/>/g);if(paths.length!==12)throw Error('Native1017384 main cloth path inventory changed');
// Main mother has12path definitions, not20 independent cloth pieces. Keep
// full connected pressure systems6..11; omit source3/4 scallop seam/5 waist
// trim and all repeated rose/lace sprites, which are not Qwen identities.
export function qwenMotherCloth(id,transform='',kind='navy'){
 const base=kind==='ivory'?'#fdfbff':kind==='blue'?'#859bc7':'#465b88',shade=kind==='ivory'?'#a3b0cb':'#101d37';
 const pressure=paths.slice(6).join('').replaceAll('#000000',shade);
 return `<g data-component="qwen-r5-native-mother-cloth-${id}"${transform?` transform="${transform}"`:''}><g transform="matrix(1 0 0 1 72.8 156.6)">${namespace(paths[2].replace('#a52033',base)+pressure,'qw-r5-mother-cloth-'+id)}</g></g>`;
}
export function qwenSuspendedMotherPressure(id,transform){
 const pressure=paths.slice(6).join('').replaceAll('#000000','#17213e');
 return `<g data-component="qwen-native-derived-suspended-pressure-${id}" transform="${transform}"><g transform="matrix(1 0 0 1 72.8 156.6)">${namespace(pressure,'qw-suspended-mother-'+id)}</g></g>`;
}
export const qwenClothProvenance={source:'1017384-430.swf',sourceSvg:source.pathname,sourceSvgSha256:crypto.createHash('sha256').update(bytes).digest('hex'),sourceSwf:'LLM-show-fashion/ai-workspace/workspace/research/official-female-catalog/raw/1017384-430.swf',sourceSwfSha256:crypto.createHash('sha256').update(fs.readFileSync(new URL('../../../ai-workspace/workspace/research/official-female-catalog/raw/1017384-430.swf',import.meta.url))).digest('hex'),sourceShape:'shape0',sourcePlacedPathIndices:[2,6,7,8,9,10,11],matrix:[1,0,0,1,72.8,156.6],originalPathDataEdits:[],scale:1,classification:'Complete skirt mother pressure construction spanning from waist roots to long folds and returns; not a vest placket patch or autonomous small internal material island',derivedParts:{ground:'Complete Qwen blue underskirt reuses the entire source pressure system beneath the own blue-white overlapping robe, in original waist coordinates. Character silhouette replaces the source ball-gown/scallop edge, original lace/rose sprites removed.',ivory:'The same waist-hung connected pressure system rigidly rotated14deg about70,94 inside an independently derived ivory front panel; source shadows recolored ivory-grey while their unequal opacities/order/curves remain.',robe:'Source full long pressure organization in own narrow indigo side panels, same waist registration, not stretched.',sleeves:'R27 repair: own suspended sleeve boundaries follow the actual upper-arm/elbow/wrist. Entire source pressure organization paths6..11, without the source garment ground or trim, is rigidly re-anchored from source waist[72.8,94] to the actual elbow and rotated20/-18degrees down each hanging sleeve; the exact per-use transform is embedded in SVG. Original target-compatibility arm/stub interfaces stay unchanged. This is derived cloth paint, not an unchanged native sleeve or an art pass.'},rootPressurePatch:{unit:'cloth-white-pressure-fork',source:'1001072-442.swf',classification:'Internal original 6.34 by10.56 pressure patch only, used at sleeve root without scaling',placement:'Embedded translate/rotation in top SVG; same native local patch/hash retained in qwen-material-units.json'},limitations:'Qwen exterior panel boundaries and suspended sleeve pressure planes are derived/new curves, not claimed native100. Full source pressure provenance does not prove fusion98.'};

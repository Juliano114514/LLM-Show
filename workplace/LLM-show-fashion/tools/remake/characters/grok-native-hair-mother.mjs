import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {namespace,strip} from '../../fashion-character.mjs';
import {path as p,group as g,clip} from '../../fashion-brushwork.mjs';
import {grokRecolorNative,grokMaterialProvenance} from './grok-native-materials.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
export async function grokNativeMotherHair(front,base402){
 const file=path.join(root,'../../qq-show-fashion/fashion/extracted/1026875-482.swf/frames/1.svg'),bytes=await fs.readFile(file);
 const art=grokRecolorNative(strip(bytes.toString()),'hair');
 // Complete native long side masses are the mother components. Their split
 // boundaries run inside the rear head shell; neither viewport nor internal
 // paint island is used as the air-facing tail contour.
 const leftRegion='M0 21C28 21 47 21 63 23C64 38 64 52 65 65C66 96 69 130 69 170H0Z';
 const rightRegion='M76 23C94 21 116 21 140 21V170H72C73 128 75 96 74 66C73 51 74 36 76 23Z';
 const leftTf='translate(52 28) rotate(14) translate(-55 -31)',rightTf='translate(88 28) rotate(-16) translate(-85 -29)';
 const left=g('grok4-native-left-complete-long-mass',clip('grok4-left-native-long-mass',leftRegion,namespace(art,'grok4-native-long-left')),leftTf);
 const right=g('grok4-native-right-complete-long-mass',clip('grok4-right-native-long-mass',rightRegion,namespace(art,'grok4-native-long-right')),rightTf);
 const shell=namespace(base402.replace(/#[a-f\d]{6}/gi,'#c5a16c'),'grok4-native-rear-head-shell');
 const rootBridges=p('M61 26C55 22 48 25 46 31C45 36 50 41 56 40L62 33Z','#d1ad73','#a7804f',.2)+p('M80 26C85 22 93 25 95 31C97 37 91 41 85 40L79 33Z','#d1ad73','#a7804f',.2);
 return {back:left+right+g('grok4-complete-native402-root-shell',rootBridges+shell),front,provenance:{component:'complete Grok gold twin long masses',source:'1026875-482.swf complete native long-hair component as mother',sourceSvgSha256:crypto.createHash('sha256').update(bytes).digest('hex'),sourceSwfSha256:crypto.createHash('sha256').update(await fs.readFile(path.join(root,'../../qq-show-fashion/fashion/raw/1026875-482.swf'))).digest('hex'),nativeBorrowing:'Complete native long side masses preserve original air-facing loops, branches, paint and32 local gradients. Original central high updo/fringe is excluded at buried head-shell semantic boundaries. The two masses are rigidly placed around their own root anchors, palette remapped gold; complete402 rear shell and own small root bridges cover those internal cuts. Own Grok fringe, cheek curls, black bows, crown/bat wing and gold twin-side identity remain. No stretch/TPS, no replacement by an unrelated shop outfit; the exact same hair design is used in standard and compatibility layers.',leftPlacement:{sourceRoot:[55,31],targetRoot:[52,28],rotation:14,region:leftRegion},rightPlacement:{sourceRoot:[85,29],targetRoot:[88,28],rotation:-16,region:rightRegion},frontMaterials:grokMaterialProvenance(['hair-curl-return-leaf','hair-curl-s-return'])}};
}

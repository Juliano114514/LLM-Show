import {namespace} from '../../fashion-character.mjs';
import {path as p,line as l,group as g,clip} from '../../fashion-brushwork.mjs';
import {loadGrokNativeMaterials,grokNativeMaterial as material,grokMaterialProvenance,grokLongHairPaint,grokLongHairPaintProvenance} from './grok-native-materials.mjs';
const P={edge:'#9e774f',deep:'#ad8753',shadow:'#c09c66',base:'#dbbb83',mid:'#edd09a',light:'#fae6b8'};
const tag=(n,s,tf='')=>g('grok4-hair-'+n,s,tf);
function lock(name,d,paint,base=P.base){return tag(name,p(d,base,P.edge,.2)+clip('grok4-lock-'+name,d,paint));}
const patch=(id,name,transform)=>material(id,name,{transform,palette:'hair'});
export async function grokRootedHair(_oldFront,base402){
 await loadGrokNativeMaterials();
 const shell=namespace(base402.replace(/#[a-f\d]{6}/gi,P.shadow),'grok4-whole-native402-head-shell');
 let back=tag('complete-native-rear-head-shell',shell);
 // Each piece below is an authored, complete lock with an air-facing contour.
 // Native material units are internal paint only and never close its root.
 back+=lock('left-outer-return','M45 58C43 75 38 86 30 94C21 102 18 110 21 118C23 125 20 132 13 132C22 136 29 128 26 120C20 111 26 103 32 99C40 92 47 78 45 58Z',
  p('M41 77C38 88 28 95 24 102C21 107 22 112 24 115C23 106 29 101 33 98C39 92 43 85 41 77Z',P.shadow)+
  p('M25 114C29 123 25 131 18 133C25 132 29 126 27 120Z',P.deep)+
  grokLongHairPaint('left-outer','translate(45 62) rotate(20) translate(-55 -20)')+
  patch('hair-curl-s-return','left-outer-small-return','translate(29 96) rotate(17)')+
  patch('hair-curl-return-leaf','left-outer-return-leaf','translate(23 119) rotate(-22)'));
 back+=lock('left-main-root-to-hook','M60 29C54 24 45 26 42 34C38 45 43 55 41 65C39 78 33 88 28 99C24 107 28 116 25 125C23 131 18 135 13 133C18 139 29 134 32 126C36 117 31 111 35 103C44 90 52 77 54 64C57 50 53 39 60 29Z',
  p('M46 30C40 41 45 51 44 59C46 51 46 40 49 33Z',P.shadow)+
  patch('hair-brown-gradient-turn','left-root-turn','translate(54 28) scale(-1 1)')+
  patch('hair-brown-long-return','left-main-long-turn','translate(43 62) rotate(15)')+
  p('M39 76C35 89 30 96 29 104C32 100 37 95 40 89C43 83 43 79 39 76Z',P.mid)+
  p('M27 112C28 121 28 126 23 131C29 128 31 122 28 116Z',P.deep)+
  patch('hair-brown-split-tip','left-hook-inner-return','translate(27 117) rotate(11)')+
  grokLongHairPaint('left-main','translate(55 45) rotate(18) translate(-55 -20)')+
  l('M47 37C44 46 47 52 45 61M42 69C40 79 34 88 32 94M30 105C28 113 32 119 29 126',P.edge,.1));
 back+=lock('left-inner-free-lock','M52 43C56 59 51 75 44 88C40 97 43 106 41 115C40 121 36 126 32 127C39 120 34 115 34 109C33 101 37 95 40 87C45 74 47 62 47 47Z',
  p('M50 49C52 64 47 79 43 88C39 99 42 107 40 115C42 105 38 100 43 91C49 78 54 61 50 49Z',P.deep)+
  patch('hair-pale-long-plane','left-inner-interrupted-plane','translate(46 51) rotate(7)')+
  patch('hair-brown-split-tip','left-inner-tip','translate(36 112) rotate(8)')+
  grokLongHairPaint('left-inner','translate(50 51) rotate(8) translate(-55 -20)')+
  p('M39 97C36 104 38 111 38 115C39 109 37 104 39 97Z',P.mid));
 back+=lock('right-outer-return','M96 53C100 70 108 78 119 86C132 95 134 107 127 114C121 119 122 125 128 126C117 126 115 118 121 111C128 103 120 96 111 90C101 81 94 68 96 53Z',
  p('M104 76C109 87 121 92 127 101C131 108 126 112 124 116C131 112 133 106 129 100C123 90 112 86 104 76Z',P.shadow)+
  grokLongHairPaint('right-outer','translate(96 53) rotate(-18) translate(-85 -20)')+
  patch('hair-curl-s-return','right-outer-return-edge','translate(122 100) rotate(-14)')+
  patch('hair-curl-return-leaf','right-outer-tip-return','translate(122 118) rotate(24)'));
 back+=lock('right-main-root-to-hook','M80 29C87 24 96 27 98 36C100 47 95 56 100 68C105 80 116 90 121 102C125 112 118 118 119 124C120 129 125 132 131 128C125 138 112 130 114 122C119 112 112 104 103 95C92 83 87 73 87 61C88 47 84 37 80 29Z',
  p('M89 32C86 44 91 55 89 65C92 63 93 52 91 45C90 41 90 35 89 32Z',P.shadow)+
  patch('hair-brown-gradient-turn','right-root-turn','translate(86 28)')+
  patch('hair-brown-long-return','right-main-long-turn','translate(104 69) rotate(-25) scale(-1 1)')+
  p('M106 84C111 95 122 102 120 112C123 108 121 101 116 96C113 92 109 87 106 84Z',P.mid)+
  patch('hair-curl-s-return','right-main-hook-return','translate(117 113) rotate(-12)')+
  p('M116 122C116 128 123 131 127 130C122 130 119 126 119 122Z',P.shadow)+
  grokLongHairPaint('right-main','translate(88 46) rotate(-18) translate(-85 -20)')+
  l('M93 36C95 46 91 51 94 61M97 72C101 83 106 88 111 94M118 103C122 109 116 116 117 121',P.edge,.1));
 back+=lock('right-inner-free-lock','M89 47C85 63 89 77 100 91C110 104 112 114 108 124C116 121 117 113 113 104C107 92 100 86 96 75C91 65 94 55 89 47Z',
  p('M90 59C88 73 97 87 103 96C109 104 114 113 111 119C116 113 109 103 105 96C97 85 90 71 90 59Z',P.deep)+
  grokLongHairPaint('right-inner','translate(89 52) rotate(-8) translate(-85 -20)')+
  patch('hair-pale-interrupted-light','right-inner-interrupted-plane','translate(94 59) rotate(-22)')+
  patch('hair-brown-split-tip','right-inner-tip','translate(108 109) rotate(-10) scale(-1 1)'));
 // The cheek locks are complete own curls too; short native returned planes
 // follow the same turn, without the old evenly interpolated long fibres.
 const front=lock('left-cheek-lock','M54 40C50 46 51 53 53 60C55 67 50 71 52 75C53 78 55 79 58 76C53 78 54 72 56 68C60 60 55 54 56 48L58 41Z',
  p('M54 45C52 52 55 56 56 61C58 67 52 70 53 74C54 68 57 65 55 60C53 54 53 49 54 45Z',P.shadow)+
  patch('hair-curl-s-return','left-cheek-turn','translate(51 52) rotate(-8)')+
  patch('hair-curl-return-leaf','left-cheek-lower-return','translate(53 69) rotate(14)'))+
 lock('right-cheek-lock','M85 40C88 47 87 54 84 61C81 67 88 72 85 78C84 81 81 82 79 78C84 81 84 75 82 71C77 62 84 57 83 50L82 42Z',
  p('M85 46C87 52 83 59 82 64C81 69 86 73 84 77C85 70 82 69 83 63C85 56 87 52 85 46Z',P.shadow)+
  patch('hair-curl-s-return','right-cheek-turn','translate(87 52) rotate(8) scale(-1 1)')+
  patch('hair-curl-return-leaf','right-cheek-lower-return','translate(85 72) rotate(-12) scale(-1 1)'));
 return {back,front,provenance:{component:'complete own Grok rear/cheek locks with native internal paint',sources:['1000013-402.swf','1026875-482.swf','1014947-482.swf','1014731-482.swf'],nativeBorrowing:'Complete recoloured default402 rear head shell retained. Six long air-facing lock contours and two cheek locks are authored around unequal bends/overlaps. Internal native36/47/61px planes are separately rigidly translated/rotated/reflected at scale1; palette remapped to champagne. Old dense1017290 root/tip packages and old hairSurface linear fibres are removed, rather than tiled or stretched. Every material closed boundary remains inside an actual own lock; no rectangular patch clipping defines the outer figure.',completeLongHairMother:grokLongHairPaintProvenance(),longPaintRigidPlacements:{"left-outer":"translate(45 62) rotate(20) translate(-55 -20)","left-main":"translate(55 45) rotate(18) translate(-55 -20)","left-inner":"translate(50 51) rotate(8) translate(-55 -20)","right-outer":"translate(96 53) rotate(-18) translate(-85 -20)","right-main":"translate(88 46) rotate(-18) translate(-85 -20)","right-inner":"translate(89 52) rotate(-8) translate(-85 -20)"},materials:grokMaterialProvenance(['hair-brown-long-return','hair-brown-gradient-turn','hair-pale-long-plane','hair-pale-interrupted-light','hair-curl-return-leaf','hair-curl-s-return','hair-brown-split-tip'])}};
}

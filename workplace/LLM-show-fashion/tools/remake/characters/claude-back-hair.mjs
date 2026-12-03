import fs from 'node:fs/promises';
import path from 'node:path';
import {strip,namespace} from '../../fashion-character.mjs';
import {group as g,path as p,line as l,brush,clip} from '../../fashion-brushwork.mjs';
import {claudeNativeLongHairPart} from './claude-materials.mjs';

function copper(hex){
 const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),v=Math.min(1,(rgb[0]*.23+rgb[1]*.65+rgb[2]*.12)/190);
 const stops=[[107,62,38],[151,88,46],[193,124,66],[228,174,111]],a=Math.min(2,Math.floor(v*3)),t=v*3-a;
 return '#'+stops[a].map((n,i)=>Math.round(n+(stops[a+1][i]-n)*t).toString(16).padStart(2,'0')).join('');
}
const leftPart='M56.3 42.4C57.5 46.8 59.3 51.5 61.3 57.7C63 69 64 78 64 84C65 96 63 105 55 112C47 116 38 108 38 94C38 76 44 62 47 56C50 50 54.7 47.2 56.3 42.4Z';
const rightPart='M86.3 43C87 49 91 54 94.6 62C102 78 100 94 94 105C88 113 79 110 77 102C74 90 75 76 76 63C78 54 82.3 47.8 86.3 43Z';
const leftRoot='M63 27C64 45 64 68 64 84C65 96 63 105 55 112C47 116 38 108 38 94C38 76 44 62 47 49C49 36 54 27 63 27Z';
const rightRoot='M77 27C88 28 94 45 97 61C102 78 100 94 94 105C88 113 79 110 77 102C74 90 75 76 76 63C76 48 76 36 77 27Z';

function waistSideLocks(){
 return g('claude-r65-front-waist-branches',
  '<defs><linearGradient id="claude-r65-copper-branches" x1="0" x2=".92" y2=".22"><stop stop-color="#8f4c2f"/><stop offset=".48" stop-color="#c27d49"/><stop offset=".7" stop-color="#dda46b"/><stop offset="1" stop-color="#a5613a"/></linearGradient></defs>'+
  p('M44.96 95.15C41.95 99.01 38.63 103.41 36.48 108.29C34.15 113.55 33.58 118.34 36.25 121.14C38.06 123.14 40.64 122.98 42.24 121.28C40.17 122.1 38.35 121.63 37.22 120.28C35.29 118.04 35.96 113.82 37.69 109.68C39.56 105.05 42.55 99.69 44.96 95.15Z','url(#claude-r65-copper-branches)','#864b33',.14)+
  p('M89.32 101.24C91.94 105.94 94.12 111.76 94.38 116.97C94.53 120.68 93.03 124.07 90.45 124.23C92.48 123.28 93.25 120.1 93.12 117.02C92.89 112.55 90.91 105.68 89.32 101.24Z','url(#claude-r65-copper-branches)','#8e4f31',.13)+
  l('M36.25 110.37C34.92 113.7 34.91 116.8 35.63 118.57M93.22 114.03C93.66 116.41 93.73 119.01 93.21 120.48','#eab47a',.16,'opacity=".85"')+
  p('M43.55 101.02C39.08 105.15 36.75 110.4 36.32 115.71C36.39 110.24 38.84 104.82 43.55 101.02Z','#ae633c','none',0,'opacity=".78"')+
  l('M91.06 110.15C92.43 114.58 92.44 117.79 92.35 120.7','#b57849',.14,'opacity=".79"'));
}

function dividedLockPaint(side,name){
 const right=side==='right';
 const valley=right?[[88.8,52,0],[91.1,65,.34],[89.2,78,.55],[84.9,92,.31],[86.8,105,0]]:[[55.5,50,0],[53.3,65,.3],[46.1,80,.53],[44.8,93,.32],[52.2,106,0]];
 const strands=right?[
  [[89.1,54,0],[90.4,65,.1],[88.3,77,.14],[85.3,89,.08],[85.6,99,0]],
  [[91.3,60,0],[92.1,70,.13],[90.1,81,.1],[87.1,92,.07],[87.6,105,0]],
  [[87.4,63,0],[87.9,73,.08],[84.4,86,.12],[84.1,95,.06],[88.4,108,0]],
  [[93.4,72,0],[92.1,83,.11],[88.5,94,.08],[88.8,101,0]],
  [[85.9,80,0],[83.1,89,.09],[83.5,97,.12],[86.3,103,0]],
  [[90.7,88,0],[88.1,98,.12],[88.9,105,.08],[90.8,109,0]]
 ]:[
  [[54.8,53,0],[52.5,66,.09],[46.1,80,.14],[44.5,90,.08],[47.7,99,0]],
  [[56.3,61,0],[54.3,74,.12],[48.9,85,.1],[49.1,96,.06],[54.3,105,0]],
  [[51.9,63,0],[47.9,75,.08],[43.1,88,.12],[44.6,97,.08],[50.5,105,0]],
  [[50.5,73,0],[46.1,84,.1],[46.3,92,.07],[49.8,99,0]],
  [[42.7,86,0],[43.1,95,.1],[47.1,102,.06],[52.4,108,0]],
  [[48.4,94,0],[51.3,101,.1],[55.1,105,.06],[56.8,108,0]]
 ];
 return g('claude-r08-'+name+'-divided-fibres',brush('claude-r08-'+name+'-inner-valley',valley,'#864b2d',.76)+
  strands.map((q,i)=>brush('claude-r08-'+name+'-fibre-'+i,q,['#eab57b','#9d5a33','#f0c188','#d19457','#8f4c2e','#dba164'][i],[.87,.65,.91,.72,.63,.81][i])).join('')+
  returningFibreSplits(side,name)+fineLockFans(side,name)+rootValleyReturns(side,name)+narrowPeakValleys(side,name)+shoulderFallFilaments(side,name));
}

// R14: the previously broad inner reflection gets a separate concave face
// and two unequal bundles. They share roots, fan at the bend and rejoin;
// the original mother alpha owns every outer edge and open curl gap.
function shoulderFallFilaments(side,name){
 const right=side==='right',lower=name.endsWith('lower');
 const valley=right?
  [[81.4,53,0],[80.7,63,.43],[82.3,76,.94],[85.7,87,.39],[85.4,96.4,0]]:
  [[59.8,53.8,0],[59.4,65.2,.72],[56.7,78.4,1.12],[52.8,89.5,.47],[54.6,99.3,0]];
 const fibres=right?[
  [[81.4,53,0],[81.8,63.5,.12],[83.3,75.8,.19],[86.3,87.1,.08],[86.1,94.7,0]],
  [[81.4,53,0],[82.6,66.2,.08],[84.8,78.2,.13],[87.4,86.1,.05],[87.1,91.4,0]],
  [[82.1,67.8,0],[81.7,74.1,.09],[83.4,82.6,.12],[85.4,88.8,0]],
  [[85.1,83.2,0],[84.4,89.6,.11],[84.8,95.1,.07],[87.3,101.7,0]]
 ]:[
  [[59.8,53.8,0],[60.1,64.8,.15],[57.8,78.3,.2],[54.1,89.7,.07],[55.6,97.6,0]],
  [[59.8,53.8,0],[59.1,65.7,.08],[55.8,77.6,.13],[51.6,87.9,.05],[52.2,93.8,0]],
  [[58.9,65.4,0],[56.9,73.3,.1],[53.2,81.7,.12],[51.3,87.5,0]],
  [[53.4,84.4,0],[51.8,91.1,.11],[52.8,97.2,.06],[56.8,103.7,0]]
 ];
 return g('claude-r14-'+name+'-shoulder-fibre-bundles',
  brush('claude-r14-'+name+'-reflection-recess',valley,'#a76238',lower?.73:.86)+
  fibres.map((q,i)=>brush('claude-r14-'+name+'-filament-'+i,q,
   ['#efba7d','#b06c3d','#f5ca91','#e5aa6a'][i],lower?.79:.91)).join(''));
}

// R12: short concave facets interrupt specific broad inherited light bands.
// Unequal narrow peaks split around a valley and rejoin before the next curl;
// the original mother alpha and semantic selectors still own the silhouette.
function narrowPeakValleys(side,name){
 const right=side==='right',lower=name.endsWith('lower');
 // R13: replace the even ribbon's center with a narrowing concavity. Lower
 // falls release sooner; their highlights do not repeat the upper fall.
 const axes=right?[
  [[91.4,59.4,0],[93.1,69.8,.58],[91.3,80.6,1.14],[87.7,89.9,.31],[86.5,95.1,0]],
  [[85.1,90.2,0],[84.3,96.3,.82],[87.8,103.1,.47],[91.7,107.4,.12],[93.6,108.5,0]]
 ]:[
  [[55.6,57.9,0],[52.8,68.2,.69],[48.1,79.9,1.02],[45.1,88.8,.24],[45.9,94.6,0]],
  [[43.9,89.8,0],[44.8,96.8,.86],[49.1,103.5,.38],[54.3,107.5,.12],[56.6,108.8,0]]
 ];
 return g('claude-r13-'+name+'-tapered-valley-peaks',axes.map((axis,i)=>{
  const q=axis.map(([x,y,w],j)=>[x+(lower&&j===2?(right?-.38:.31):0),y,lower?w*[1,.83,.71,.55,1][j]:w]);
  const peak=(offset,width,shift=0)=>q.map(([x,y,w],j)=>[x+(right?-1:1)*(offset+[0,.31,-.18,.06,0][j]),y+shift,j===0||j===q.length-1?0:width*[0,.86,.53,.19,0][j]]);
  const fork=right?
   [[92.7,73.1,0],[90.9,77.6,.12],[88.7,81.9,.07],[87.2,85.1,0]]:
   [[52.7,69.8,0],[50.3,74.1,.13],[47.5,77.8,.06],[46.3,81.6,0]];
  return brush('claude-r13-'+name+'-concave-face-'+i,q,'#93502f',.86)+
   brush('claude-r13-'+name+'-warm-return-'+i,peak(-.48,.31,.17),'#b37343',.84)+
   brush('claude-r13-'+name+'-narrow-peak-'+i,peak(1.07,.18,.29),'#eeb97b',.94)+
   brush('claude-r13-'+name+'-inner-fibre-'+i,peak(.43,.075,.54),'#dca167',.86)+
   (i===0?brush('claude-r13-'+name+'-diverging-fibre',fork,'#edb87b',.85):'');
 }).join(''));
}

// R11: open selected broad light ribbons at their root and S-turn. These
// short branching valleys taper into the existing lock, not parallel stripes.
function rootValleyReturns(side,name){
 const right=side==='right',lower=name.endsWith('lower');
 const axes=right?[
  [[89.2,55.7,0],[91.4,62.6,.32],[92,68.2,.6],[90.7,74.6,.24],[89.7,77.5,0]],
  [[92.8,79.4,0],[90.8,86.8,.41],[87.3,93.2,.59],[85.7,98.4,.19],[86.8,102.1,0]]
 ]:[
  [[55.3,56.1,0],[54.9,62.7,.35],[52.9,70.4,.57],[49.4,77.1,.23],[47.4,79.9,0]],
  [[45.8,85.7,0],[43.4,91.8,.45],[44.5,98.5,.62],[48.6,103.4,.18],[51.5,105,0]]
 ];
 return g('claude-r11-'+name+'-root-valley-turns',axes.map((q,i)=>{
  const a=lower&&i===0?q.slice(1).map(([x,y,w],j)=>[x,y,j===0?0:w*.7]):q;
  const fine=a.map(([x,y,w],j)=>[x+(right?-.48:.49),y+.26,j===0||j===a.length-1?0:Math.min(.105,w*.26)]);
  const fork=i===0?(right?[[91.6,65.8,0],[89.3,69.3,.11],[87.8,73.7,.055],[88.2,76.1,0]]:[[53.7,67.2,0],[50.9,70.1,.11],[48.6,73.9,.055],[47.7,77.2,0]]):
   (right?[[88.5,90.8,0],[89.2,95.5,.095],[90.4,98.7,0]]:[[44.2,95.4,0],[46.4,98.1,.085],[49.2,99.8,0]]);
  return brush('claude-r11-'+name+'-short-valley-'+i,a,'#8b4a2d',lower?.78:.82)+
   brush('claude-r11-'+name+'-fine-turn-rim-'+i,fine,'#e6ad71',.9)+
   brush('claude-r11-'+name+'-root-fork-'+i,fork,'#efbf84',.88);
 }).join(''));
}

// R10: grouped fibres follow the native S-turn, with a common root and
// staggered, rejoining ends. This paint stays inside the real mother alpha.
function fineLockFans(side,name){
 const axes=side==='right'?[
  [[90.8,61,0],[92.7,70,.1],[91.6,80,.14],[88.4,90,.06],[88.3,98,0]],
  [[90.8,61,0],[91.5,72,.08],[88.8,82,.12],[85.5,92,.06],[87,103,0]],
  [[93.4,76,0],[91.1,87,.1],[87.8,98,.13],[88.8,106,.04],[91.1,109,0]],
  [[85.3,87,0],[83.6,94,.08],[85,101,.12],[88.4,106,.05],[91.8,108.6,0]]
 ]:[
  [[53.3,62,0],[51.6,72,.09],[47.1,82,.14],[45.3,91,.05],[47.1,98,0]],
  [[53.3,62,0],[53.1,74,.06],[49.6,85,.12],[49.5,95,.05],[52.2,104,0]],
  [[47.1,80,0],[42.4,90,.09],[43.9,99,.13],[48.3,105,.07],[54,109,0]],
  [[45.3,86,0],[44.1,95,.07],[47.4,103,.11],[52.7,107,.03],[56.4,108,0]]
 ];
 return g('claude-r10-'+name+'-fine-fans',axes.map((q,i)=>
  brush('claude-r10-'+name+'-fine-shadow-'+i,q.map(([x,y,w])=>[x+.23,y+.31,w*1.55]),'#8c492c',.74)+
  brush('claude-r10-'+name+'-fine-rim-'+i,q,i%2?'#f0be83':'#e5a868',.9)).join(''));
}

// R09: open the remaining broad reflective ribbons into converging fibres.
// Each dark wedge closes before the next outward turn; its two fine rims
// split and rejoin instead of becoming parallel root-to-tip stripes. The
// mother's alpha mask in claudeNativeLongHairPart retains every curl gap.
function returningFibreSplits(side,name){
 const lower=name.endsWith('lower');
 const axes=side==='right'?[
  [[89.6,55,0],[91.7,65,.32],[91.3,73,.48],[89.3,82,.17],[87.4,87,0]],
  [[94,67,0],[94,77,.26],[92,86,.43],[88.6,96,.2],[89.2,104,0]],
  [[86.1,82,0],[83.3,91,.32],[84,99,.47],[87.5,105,.13],[90.6,109,0]]
 ]:[
  [[55.8,56,0],[54.3,68,.27],[50.8,77,.49],[46.9,84,.19],[45.6,90,0]],
  [[50.8,72,0],[46.2,84,.31],[45.6,91,.48],[48.2,98,.15],[52,103,0]],
  [[42.4,89,0],[43.1,97,.26],[47.1,104,.4],[52.8,108,.14],[56.8,108.9,0]]
 ];
 return g('claude-r09-'+name+'-split-reflections',axes.map((axis,i)=>{
  const q=lower&&i===0?axis.slice(1).map(([x,y,w],j)=>[x+.16,y,j===0?0:w*.82]):axis;
  const rim=q.map(([x,y,w],j)=>[x+(side==='right'?-.38:.4),y+.27,j===0||j===q.length-1?0:Math.min(.13,w*.3)]);
  const fork=q.slice(1).map(([x,y,w],j,a)=>[x+(side==='right'?-1:1)*(j===1?.8:.26),y+.8,j===0||j===a.length-1?0:.07]);
  return brush('claude-r09-'+name+'-valley-'+i,q,i===1?'#94512f':'#a15a31',lower?.8:.7)+
   brush('claude-r09-'+name+'-rim-'+i,rim,'#e8b277',.85)+
   brush('claude-r09-'+name+'-fork-'+i,fork,'#f1c18a',.72);
 }).join(''));
}

// A small visible braided sub-lock follows the reference's narrow inner lock.
// It sits inside the established right fall; its root is buried below the
// unchanged temple fringe and its unequal terminal fibres rejoin that fall.
export function claudeFrontHairDetail(){
 const axis=[[84.6,60.7],[84.2,63.7],[83.5,66.4],[83.1,69.5],[83.4,72.2],[84,75.5],[84.4,78.1],[84.7,80.6],[84.3,83.3],[84.2,86.1],[84.5,89.1],[85.3,92.1],[86.2,95],[87,98],[87.7,101],[88.1,103.7]];
 const widths=[.53,.6,.54,.56,.5,.43,.36,.43,.48,.51,.48,.43,.38,.31,.21];
 return g('claude-r08-inner-braided-sublock',axis.slice(0,-1).map(([x,y],i)=>{
  const [nx,ny]=axis[i+1],w=widths[i];
  const d=`M${x-w} ${y}C${x-w-.28} ${y+.9} ${nx+w} ${ny-.9} ${nx+w*.6} ${ny}C${nx-w*.15} ${ny-.2} ${x-w*.5} ${y+1.5} ${x-w} ${y}Z`;
  const sign=i%2?-1:1,mx=(x+nx)/2,my=(y+ny)/2;
  // R15: retain the sewn axis and cell contour. The near bundle folds
  // across a recessed far bundle, with staggered short fibres that return
  // into the same lock instead of a continuous bright ladder edge.
  const depth=[.68,.92,.57,.81,.74,.54,.89,.62,.79,.59,.85,.71,.52,.76,.63][i];
  const crossY=my+[-.18,.16,-.09,.27,-.14,.08,.21,-.12,.17,-.04,.24,-.16,.12,.04,-.07][i];
  const local=(name,q,tone,opacity=1)=>brush('claude-r15-braid-'+i+'-'+name,q,tone,opacity);
  return p(d,'#ae693d','#80482e',.13)+clip('claude-r15-braid-cell-'+i,d,
   p(`M${x-sign*w*.85} ${y+.18}Q${mx+sign*w*.22} ${crossY-.38} ${nx+sign*w*.81} ${ny-.16}L${nx-sign*w*.24} ${ny-.27}Q${mx-sign*w*.59} ${crossY+.42} ${x-sign*w*.85} ${y+.18}Z`,'#78452d')+
   // The cast is wider below the near crossing and closes before its end.
   local('cast',[[x-sign*w*.35,y+.42,0],[mx-sign*w*.08,crossY+.12,w*depth],[nx+sign*w*.44,ny-.3,0]],'#623b29',.9)+
   local('overpass',[[x+sign*w*.35,y+.3,0],[mx+sign*w*.31,crossY-.08,w*.54],[nx-sign*w*.32,ny-.34,0]],i%4===1?'#c88a50':'#d69a5c',.97)+
   local('crest',[[x+sign*w*.26,y+.5,0],[mx+sign*w*.4,crossY-.27,.085],[nx-sign*w*.2,ny-.66,0]],'#efbd7f',.96)+
   local('return-fibre',[[mx+sign*w*.1,crossY-.13,0],[mx-sign*w*.22,crossY+.42,.055],[nx-sign*w*.4,ny-.19,0]],'#a7683d',.91)+
   local('split-fibre',[[x+sign*w*.18,y+.68,0],[mx+sign*w*.02,crossY-.09,.048],[nx-sign*w*.36,ny-.79,0]],'#edb87a',.89));
 }).join('')+brush('claude-r08-braid-fine-end',[[88.1,103.5,.2],[88.2,105.4,.13],[89,107.2,.05],[90.2,108.2,0]],'#b97644',.9)+
  l('M87.94 104.2C87.8 105.62 88.12 107.4 89.63 108.56M88.58 105.5q.67 1.53 1.76 1.78','#e2ab71',.12));
}

export function claudeFrontHairLengths(){
 return g('claude-r4-native-derived-front-lengths',
  waistSideLocks()+claudeNativeLongHairPart('front-left-upper',{boundary:leftRoot,specularStrength:.57,internalPaint:dividedLockPaint('left','left-upper')})+
  claudeNativeLongHairPart('front-right-upper',{boundary:rightRoot,specularStrength:.53,internalPaint:dividedLockPaint('right','right-upper')})+
  claudeNativeLongHairPart('front-left-lower',{boundary:leftPart,transform:'translate(-3 32) rotate(10 55 50)',specularStrength:.25,internalPaint:dividedLockPaint('left','left-lower')})+
  claudeNativeLongHairPart('front-right-lower',{boundary:rightPart,transform:'translate(0 34) rotate(-10 86 50)',specularStrength:.29,internalPaint:dividedLockPaint('right','right-lower')}));
}
export async function claudeBackHair(repo){
 const native=strip(await fs.readFile(path.join(repo,'../qq-show-fashion/fashion/extracted/1014731-402.swf/frames/1.svg'),'utf8')).replace(/#[a-f\d]{6}/gi,copper);
 // The archive shell supplies only the volume behind the crown. Claude's
 // refined visible lengths stay in the independent front-hair component.
 return g('claude-r3-native-402-back-shell',namespace(native,'claude-r3-native-402-root'));
}

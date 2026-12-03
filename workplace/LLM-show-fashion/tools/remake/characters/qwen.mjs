import {qwenStructuredFan,qwenFanPaperBoundary,qwenBagStructureFinish,qwenBagHandle,qwenBagHandleAnchor} from './qwen-fan-structure.mjs';
import {qwenFittedSilkBodice,qwenSewnClothProvenance} from './qwen-sewn-materials.mjs';
import {clip,replaceComponent} from '../../fashion-brushwork.mjs';
import {qwenHair} from './qwen-hair.mjs';
import {qwenHatOrnaments} from './qwen-headwear.mjs';
import {qwenAnatomy,qwenNativeStandardArms} from './qwen-anatomy.mjs';
import {path as p,line as l,group as g,tress} from '../../fashion-brushwork.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import {namespace,strip} from '../../fashion-character.mjs';
import {wideQwenSleeves,fanFlowerPattern,softQwenBag,qwenAnkleJewels} from './qwen-wide-costume.mjs';

const C={ink:'#3d426a',navy:'#30375e',blue:'#596da5',mid:'#8496c7',light:'#c6d1ed',white:'#fcf9ff',gold:'#b5a077',shine:'#e9d6aa'};
const tag=(n,s,tf='')=>g('qwen-remake-'+n,s,tf);
const defs=`<defs>
 <linearGradient id="qw-silk" x1="0" x2="1"><stop stop-color="#aab5d3"/><stop offset=".27" stop-color="#edf0fa"/><stop offset=".55" stop-color="#fffdfd"/><stop offset=".8" stop-color="#e0e1ef"/><stop offset="1" stop-color="#b3bdd8"/></linearGradient>
 <linearGradient id="qw-indigo" x1="0" x2="1"><stop stop-color="#293151"/><stop offset=".29" stop-color="#4b5e91"/><stop offset=".7" stop-color="#374773"/><stop offset="1" stop-color="#222c4b"/></linearGradient>
 <linearGradient id="qw-paper" x1="0" y1="0" x2=".65" y2="1"><stop stop-color="#536ba6"/><stop offset=".45" stop-color="#9dafd5"/><stop offset=".76" stop-color="#ebe5f0"/><stop offset="1" stop-color="#faf2e7"/></linearGradient>
 <linearGradient id="qw-leather" x1="0" y1="0" x2=".5" y2="1"><stop stop-color="#c3d1e8"/><stop offset=".35" stop-color="#576da1"/><stop offset=".62" stop-color="#2e3c68"/><stop offset="1" stop-color="#1e2c4c"/></linearGradient>
 </defs>`;
const dot=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const diamond=(x,y,r=1.5)=>tag('faceted-pendant',p(`M${x} ${y-r}L${x+r*.7} ${y}L${x} ${y+r}L${x-r*.7} ${y}Z`,C.gold,C.ink,.15)+p(`M${x} ${y-r+.35}L${x+r*.43} ${y}L${x} ${y+r-.35}L${x-r*.43} ${y}Z`,'#718dc1')+l(`M${x-.3} ${y-r+.6}L${x-.6} ${y}L${x} ${y+.8}`,'#d4e3f8',.14));
function emblem(x,y,r=2.2){
 let s='';for(let i=0;i<3;i++)s+=tag('qwen-knot-lobe',p('M-.3-.3L-1.3-1.5Q-1.7-2-.8-2L.4-1.9Q.9-1.8.8-1.3L.4-.1Q.3.25.75.55L-.15.65Q-.65.4-.3-.3Z','#fffdf8'),`rotate(${i*120}) scale(${r/2.4})`);
 return tag('qwen-knot',s,`translate(${x} ${y})`);
}
function flower(x,y,r=1,c=C.gold){let s='';for(let i=0;i<5;i++)s+=tag('plum-petal',p(`M0 0C${-r} ${-.4*r} ${-.8*r} ${-1.4*r} 0 ${-r}C${r*.7} ${-1.2*r} ${r*.7} ${-.3*r} 0 0Z`,'none',c,.12),`rotate(${i*72})`);return tag('plum',s+dot(0,0,.2,c),`translate(${x} ${y})`);}
function sprig(x,y,s=1,c=C.gold){return tag('embroidered-plum',l('M0 0C-2-5-1-10 3-15M-.5-5C2-6 4-7 5-9M0-10C-3-11-4-12-4.5-14',c,.16)+flower(3,-15,1.2,c)+flower(5,-9,.8,c)+flower(-4.5,-14,.9,c)+p('M-.6-4C2-4.3 3-5.5 2.6-6.6C.6-6.3-.2-5.5-.6-4ZM-.4-9C-2.9-9.2-3.1-10.9-3.4-12C-1.2-11.7-.6-10.8-.4-9Z','none',c,.12),`translate(${x} ${y}) scale(${s})`);}
function tassel(x,y,length=8){return tag('silk-tassel',l(`M${x} ${y-3}L${x} ${y+1}`,C.gold,.2)+diamond(x,y-1,1)+p(`M${x-1} ${y+1}C${x-1.1} ${y+length*.5} ${x-1.5} ${y+length-.6} ${x-1.8} ${y+length}Q${x} ${y+length+1} ${x+1.7} ${y+length}C${x+1} ${y+length-2} ${x+1} ${y+length*.5} ${x+.8} ${y+1}Z`,C.blue,C.ink,.18)+l(`M${x-.5} ${y+2}C${x-.1} ${y+length*.5} ${x-.6} ${y+length-1} ${x-.7} ${y+length}M${x+.35} ${y+2}L${x+.8} ${y+length-.1}`,C.light,.16));}

function standingCollar(){
 const left='M66.15 53.13C67.65 53.39 68.64 53.87 69.31 54.69C70.06 55.58 70 56.59 69.67 57.55C68.15 59 65.62 60.78 63.71 61.69C63.33 60.48 63.77 58.43 64.61 56.72C65.21 55.49 65.67 54.27 66.15 53.13Z';
 const right='M73.28 51.62C72.15 51.92 70.82 52.59 70.13 53.64C69.41 54.78 69.24 56.19 69.7 57.52C71.16 58.89 73.8 59.65 76.18 60.26C75.85 58.57 74.86 57.21 74.23 55.93C73.68 54.75 73.45 53.36 73.28 51.62Z';
 const silk=`<defs>
  <linearGradient id="qw-collar-under" x1="0" y1="0" x2="1" y2=".74"><stop stop-color="#a5acc8"/><stop offset=".5" stop-color="#dedce9"/><stop offset="1" stop-color="#f5edf0"/></linearGradient>
  <linearGradient id="qw-collar-face" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ada3b2"/><stop offset=".4" stop-color="#e6dce4"/><stop offset=".74" stop-color="#f3ecee"/><stop offset="1" stop-color="#c4c8dd"/></linearGradient>
 </defs>`;
 const placket=p('M69.59 57.23C69.31 62.37 69.54 67.55 69.33 72.3C69.16 77.4 69.5 82.9 69.86 87.24L71.03 87.29C70.55 82.86 70.52 77.29 70.5 72.49C70.55 67.32 70.45 62.15 70.46 57.52Z','#b7b8ca','none',0,'opacity=".58"')+
  l('M69.89 58.21C69.74 62.39 69.9 66.71 69.7 71.16C69.54 75.78 69.76 81.66 70.11 86.17','#988fa7',.25,'opacity=".7"')+
  l('M70.63 60.17C70.31 65.09 70.55 69.77 70.46 73.09C70.5 77.79 70.55 81.41 70.82 85.16','#fdf7f7',.23);
 const collar=p('M65.14 55.61C66.93 56.56 68.87 56.65 70.03 55.16C71.19 53.52 72.71 53.49 74.41 54.68L76.45 58.9L73.9 60.41L66.1 60.27Z','#8d90aa','none',0,'opacity=".42"')+
  p(left,'url(#qw-collar-under)','#857f96',.23)+
  p('M66.17 53.53C66.28 55.38 65.61 57.36 64.86 59.02C65.9 58.38 67.19 57.83 68.37 57.4C67.3 57.14 66.99 55.6 67.01 53.79Z','#a4adc7','none',0,'opacity=".48"')+
  p(right,'url(#qw-collar-face)','#877e90',.24)+
  p('M73.04 52.17C71.6 52.74 70.61 53.57 70.25 54.64C70.05 55.27 70.04 55.99 70.26 56.54C70.66 55.31 71.6 54.53 73.31 53.97Z','#b1a6b8','none',0,'opacity=".59"')+
  l('M66.21 53.52C67.62 53.78 68.49 54.31 69.1 55.12M73.12 52.06C72 52.46 71.09 53.1 70.57 54.01C70.15 54.71 70.03 55.55 70.04 56.24','#f5e8df',.24)+
  l('M64.01 61.18C65.97 60.02 68.24 58.47 69.59 57.25C71.2 58.52 73.46 59.15 75.79 59.89','#ad9575',.25)+
  l('M65.11 59.51C65.05 58.81 65.52 58.13 66.11 58.04C66.64 57.97 66.79 58.26 66.5 58.48C66.15 58.72 65.93 58.39 66.28 57.84L67.09 56.8M73.74 58.49C73.13 58.21 73.07 57.62 73.4 57.23C73.71 56.84 74.22 57.41 73.78 57.55C73.36 57.68 73.04 57.14 73.07 56.67L73.15 55.66','#949bb8',.2);
 return tag('standing-collar-and-folded-placket',silk+placket+collar);
}

function nativeWaistFacing(){
 const edge='M58.43 92.15C64.59 93.4 74.25 94.28 83.53 92.79C85.26 95.15 86.14 98.44 88.15 101.39C84.43 102.63 79.81 102.18 75.19 102.29C71.22 102.92 68.02 102.9 64.2 102.18C60.82 101.55 57.6 101.26 54.38 100.54C56.17 97.91 57.31 94.95 58.43 92.15Z';
 return tag('sash-turned-inner-facing',`<defs><linearGradient id="qw-sash-facing-indigo" x1="0" y1="0" x2=".28" y2="1"><stop stop-color="#687ba8"/><stop offset=".32" stop-color="#5b70a0"/><stop offset=".74" stop-color="#4a608f"/><stop offset="1" stop-color="#394d74"/></linearGradient></defs>`+
  p(edge,'url(#qw-sash-facing-indigo)','#49577b',.23)+
  clip('qw-sash-facing-inside',edge,
   p('M58.6 94.03C64.38 95.71 76.72 96.84 83.77 93.79L84.29 95.58C76.7 98.02 64.35 97.77 57.93 95.51Z','#34486e','none',0,'opacity=".54"')+
   p('M61.2 95.91C62.4 97.58 63.17 99.22 65.49 102.14C62.05 101.44 60.32 99.6 59.77 97.66Z','#8e9fc2','none',0,'opacity=".47"')+
   p('M79.3 95.76C78.75 97.35 78.86 99.33 80.56 101.97C79 102.05 77.78 102.15 76.49 102.28C75.7 100.03 76.22 97.72 77.92 96.06Z','#344a76','none',0,'opacity=".55"')+
   l('M55.62 100.13C61.46 101.15 68.02 102.55 73.1 101.99C77.51 101.74 82.24 102.08 86.71 101.16','#7d90b5',.22,'opacity=".7"')));
}

function shawlShoulder(arm,side){
 const point=anchor=>anchor.point||anchor;
 const [sx,sy]=point(arm.shoulder);
 return {
  crest:[sx-side*1.5,sy+1.4],
  lip:[sx+side*2.7,sy+7.1],
  elbow:point(arm.elbow),
  wrist:point(arm.handAttachment)
 };
}

function shoulderBack(upper){
 const left=shawlShoulder(upper.screenLeft,-1);
 const right=shawlShoulder(upper.screenRight,1);
 const {crest:[lx,ly],lip:[lbx,lby]}=left;
 const {crest:[rx,ry],lip:[rbx,rby]}=right;
 const rightWaistX=Math.min(101.1,rbx+13.4),rightWaistY=right.elbow[1]+15.9;
 const nearTurnX=rightWaistX-2.2,nearTurnY=rightWaistY+10.8;
 const tailX=69.2+(right.elbow[0]-94)*.15,tailY=185.4;
 // Keep the rear cloth free of the waist: one falling tangent replaces the
 // old outward bulge and inward notch exposed by a back-only native dress.
 const edge=`M${lx} ${ly}C60.3 56.7 64.1 59.1 70.7 59.4C75.8 59.6 ${rx-2.4} ${ry-.6} ${rx} ${ry}C${rx+1.8} ${ry+1.2} ${rbx+3.7} ${rby-1.1} ${rbx+4.6} ${rby+3.5}C${rbx+6.7} ${rby+13.7} ${rightWaistX-2.8} ${rightWaistY-11.4} ${rightWaistX} ${rightWaistY}C${rightWaistX+1.1} ${rightWaistY+4.5} ${nearTurnX+2.5} ${nearTurnY-3.6} ${nearTurnX} ${nearTurnY}C94.2 130.8 90.5 139.4 85.7 150.4C81.9 160.1 ${tailX+7.5} 178.1 ${tailX} ${tailY}C63.2 180.8 59 169.7 55.2 159.1C50.1 146.1 47.8 134.5 44.9 124.5C42.1 114.8 43.1 104.7 45.2 95.1C47.3 85.5 ${lbx-5.8} ${lby+12.1} ${lbx-3.9} ${lby+3.4}C${lbx-2.1} ${lby-.4} ${lx-2.2} ${ly+1.6} ${lx} ${ly}Z`;
 const seat=`M${rx} ${ry}C${rx+2.7} ${ry+2} ${rbx+3.3} ${rby-.1} ${rbx+5.2} ${rby+6.6}C${rbx+5.2} ${rby+10.6} ${rbx+4.8} ${rby+14.1} ${rbx+3.6} ${rby+15.4}C${rbx+2.6} ${rby+8.1} ${rx+1.4} ${ry+3.4} ${rx} ${ry}Z`;
 const turned=`M${rbx+4.6} ${rby+5}C${rbx+6.8} ${rby+15.1} ${rightWaistX-7.2} ${rightWaistY-12.1} ${rightWaistX} ${rightWaistY}C${rightWaistX+1.4} ${rightWaistY+4.4} ${nearTurnX+2.8} ${nearTurnY-3.4} ${nearTurnX} ${nearTurnY}C${nearTurnX-3.2} ${nearTurnY+3.2} 89.9 131.3 87.7 133.7C90.5 129.1 ${nearTurnX-3.9} ${nearTurnY-.4} ${nearTurnX-2.4} ${nearTurnY-3.4}C${rightWaistX-.2} ${rightWaistY+4.6} ${rightWaistX-5.2} ${rightWaistY-3.8} ${rightWaistX-7.3} ${rightWaistY-9.2}C${rightWaistX-9.8} ${rightWaistY-15.8} ${rbx+3.8} ${rby+10.5} ${rbx+4.6} ${rby+5}Z`;
 const waistShadow=`M${rightWaistX-7.4} ${rightWaistY-12.3}C${rightWaistX-7.2} ${rightWaistY-7.2} ${rightWaistX-3.3} ${rightWaistY-.8} ${rightWaistX-3.3} ${rightWaistY+4.3}C${rightWaistX-3.6} ${rightWaistY+8.7} ${nearTurnX-3.5} ${nearTurnY-1.9} 92.3 ${nearTurnY+4.8}C93.7 ${nearTurnY-1.9} ${rightWaistX-7.7} ${rightWaistY+5.9} ${rightWaistX-8.6} ${rightWaistY+.6}C${rightWaistX-9.8} ${rightWaistY-5.4} ${rightWaistX-6.9} ${rightWaistY-9.1} ${rightWaistX-7.4} ${rightWaistY-12.3}Z`;
 return tag('shawl-rear-continuous-panel',`<defs>
  <linearGradient id="qw-shawl-back-silk" x1=".1" y1=".13" x2=".67" y2=".95"><stop stop-color="#626894"/><stop offset=".38" stop-color="#474e79"/><stop offset=".73" stop-color="#303761"/><stop offset="1" stop-color="#292e50"/></linearGradient>
  <linearGradient id="qw-shawl-back-turn" x1=".21" y1=".18" x2=".7" y2=".96"><stop stop-color="#4a557f"/><stop offset=".4" stop-color="#68749c"/><stop offset=".65" stop-color="#8584a3"/><stop offset="1" stop-color="#5e607d"/></linearGradient>
  <linearGradient id="qw-shawl-tail-return" x1=".28" y1="0" x2=".75" y2=".93"><stop stop-color="#6e7598" stop-opacity=".05"/><stop offset=".68" stop-color="#666b94" stop-opacity=".57"/><stop offset="1" stop-color="#555a85" stop-opacity=".39"/></linearGradient>
 </defs>`+
  p(edge,'url(#qw-shawl-back-silk)','#3d456a',.32)+clip('qw-shawl-back-surface',edge,
   p(`M${lbx-1.7} ${lby+1.4}C${lbx-4.5} ${lby+20.2} 51.2 102.3 55.9 119.4C59.9 137.3 60.1 161.9 ${tailX} ${tailY-2}C59.8 171.2 51.3 138.8 47.1 118.2C44.5 110 47.2 102.7 44.9 94.3C43.1 86.8 46.9 ${lby+7.9} ${lbx-1.7} ${lby+1.4}Z`,'#7886ae','none',0,'opacity=".45"')+
   p(`M${rbx-1.8} ${rby+4.3}C${rbx+5.5} ${rby+15.2} 94.5 96.7 92 107.9C89.3 122.1 82.8 137.6 79.7 149.6C77 160.4 75.8 175.2 ${tailX} ${tailY}C77.3 177 83.1 159.7 86.2 150.3C90.3 131.5 96.6 126.2 97.3 116.2C98.6 102.2 93.3 85.8 ${rbx-1.8} ${rby+4.3}Z`,'#252a4c','none',0,'opacity=".63"')+
   p(seat,'#a6afd0','none',0,'opacity=".43"')+p(waistShadow,'#252b4a','none',0,'opacity=".71"')+p(turned,'url(#qw-shawl-back-turn)')+
   p(`M86.1 138.3C83.7 154.8 ${tailX+8.1} 174.3 ${tailX} ${tailY}C${tailX+2.5} 179.7 ${tailX+6} 169.9 78 158.5C81 150.2 83.4 144.3 86.1 138.3Z`,'url(#qw-shawl-tail-return)')+
   l(`M42 111.4C41.9 120.5 47.4 123.7 50.4 130.9C53.6 141.1 58.3 174.3 ${tailX} ${tailY-2}C80.5 169.3 84.2 143.6 89 134.2C92.6 128.1 ${nearTurnX-3} ${nearTurnY+1.2} ${nearTurnX-.5} ${nearTurnY-.9}C${nearTurnX+2} ${nearTurnY-3.4} ${rightWaistX+.35} ${rightWaistY+3.5} ${rightWaistX-.62} ${rightWaistY+.6}`,'#b8a088',.37)+
   l(`M${rbx+4.1} ${rby+10.1}C${rightWaistX-10.9} ${rightWaistY-18.7} ${rightWaistX-8.6} ${rightWaistY-12.3} ${rightWaistX-7.6} ${rightWaistY-7.9}M${rightWaistX-2.6} ${rightWaistY+2.6}Q${rightWaistX-1.7} ${rightWaistY+8.9} ${nearTurnX-.3} ${nearTurnY-.4}`,'#a8afc8',.27,'opacity=".7"')+
   sprig(tailX,tailY-5.8,1.05,'#b5a48c')));
}

function shoulderWrap(upper,armCoverage,bodiceBoundary,sashBoundary){
 const left=shawlShoulder(upper.screenLeft,-1),right=shawlShoulder(upper.screenRight,1);
 const [lx,ly]=left.crest,[lbx,lby]=left.lip,[rx,ry]=right.crest,[rbx,rby]=right.lip;
 const leftFall=[Math.max(42,left.elbow[0]+6),Math.min(109,left.elbow[1]+3.4)];
 const [rex,rey]=right.elbow;
 const rightFall=[Math.max(88,rex-4.4),rey+21.5];
 const shoulderTurn=[rex+5.9,rey+2.1];
 const [stx,sty]=shoulderTurn;
 const [lfx,lfy]=leftFall,[rfx,rfy]=rightFall;
 const far=`M${lx} ${ly}C${lx+2.1} ${ly+.7} 59.1 62.7 61 65.6C63.4 69.7 63.7 75.7 61.3 80.7C59.2 85.1 56.2 90.2 54.1 94.3C51.4 99.7 48.3 ${lfy-1.4} ${lfx} ${lfy}C${lfx-6} ${lfy-4} ${lbx-8.5} 89.1 ${lbx-6} 79.1C${lbx-4.3} ${lby+8.6} ${lbx-1.7} ${lby+.3} ${lx} ${ly}Z`;
 const near=`M${rx} ${ry}C${rx+1.9} ${ry+.3} ${rbx+2.8} ${rby-1.5} ${rbx+4.1} ${rby+2.4}C${rbx+6.1} 75.9 ${stx-2.9} ${sty-12.6} ${stx} ${sty}C${stx+1.3} ${sty+7.4} ${rfx+5.4} ${rfy-4} ${rfx} ${rfy}C${rfx-5.4} ${rfy-3.1} 88.1 101.1 85.9 96.8C83.3 96.4 80.7 95.1 79 93.5C76.7 91.4 76.8 89 77.2 86.8C77.5 84.8 77.7 82.7 78.4 80.6C79.8 76.1 75.9 72.5 77.3 68.3C78 66.1 ${rx-2.3} ${ry+1.2} ${rx} ${ry}Z`;
 const paints=`<defs>
  <linearGradient id="qw-shawl-far-face" x1=".2" y1=".13" x2=".82" y2=".84"><stop stop-color="#5f6495"/><stop offset=".45" stop-color="#414772"/><stop offset="1" stop-color="#293054"/></linearGradient>
  <linearGradient id="qw-shawl-near-face" x1=".27" y1=".09" x2=".89" y2=".88"><stop stop-color="#575d8d"/><stop offset=".34" stop-color="#474e7e"/><stop offset=".68" stop-color="#343a64"/><stop offset="1" stop-color="#2b3055"/></linearGradient>
  <linearGradient id="qw-shawl-elbow-lining" x1=".14" y1=".05" x2=".8" y2=".81"><stop stop-color="#474d78"/><stop offset=".45" stop-color="#6b648a"/><stop offset=".69" stop-color="#8b809f"/><stop offset=".84" stop-color="#716687"/><stop offset="1" stop-color="#49456b"/></linearGradient>
  <linearGradient id="qw-shawl-woven-edge" x1=".3" y1=".05" x2=".72" y2=".91"><stop stop-color="#cfbd9e"/><stop offset=".4" stop-color="#9e8b9d"/><stop offset=".71" stop-color="#b9a8ba"/><stop offset="1" stop-color="#746889"/></linearGradient>
 </defs>`;
 const shadow=clip('qw-shawl-body-contact',bodiceBoundary,
  p('M58.5 63.7C63.2 65.3 65 70.4 64.8 75.7C64.6 79.7 62.4 83.5 61 84.7C62.4 79.4 62 72.4 58.5 63.7ZM79.3 64.7C76.6 66.8 74.3 69.2 74.5 72.1C74.5 74.9 76.2 77.5 75.9 80.5C75.7 83.4 74.7 85 75.3 87.9C76 88 77.2 88.8 78.3 89.6C77.6 86.4 79.3 83.2 79.5 79.9C79.6 76.7 77.1 71.9 79.3 64.7Z','#555875','none',0,'opacity=".45"'))+
  clip('qw-shawl-belt-contact',sashBoundary,p('M77.2 87.7C77.9 89.6 79.2 90.6 81.6 92C83.1 92.8 84 93.7 84.2 94.5C81.8 94.5 79.9 93.6 78.2 92.4C76.4 91.1 76.7 89.1 77.2 87.7Z','#303653','none',0,'opacity=".69"'));
 const farSurface=clip('qw-r08-visible-far-wrap',far,
  p(`M${lbx+1.7} ${lby+3.8}C${lbx+4} ${lby+12.5} 54.8 82.6 50.2 89.1C47.8 92.8 ${lfx-.6} ${lfy-3.7} ${lfx} ${lfy-1.3}C${lfx-3.5} ${lfy-5.9} 46.8 96.4 48.6 91.1C52.1 82.3 ${lbx+2.1} ${lby+12} ${lbx+1.7} ${lby+3.8}Z`,'#202849','none',0,'opacity=".65"')+
  p(`M${lbx+3.2} ${lby+7.7}C${lbx+4.2} ${lby+16} 54.7 80.9 52.7 84.8C53.1 80.4 ${lbx+2.9} ${lby+14} ${lbx+3.2} ${lby+7.7}Z`,'#a8b8db','none',0,'opacity=".58"')+
  p(`M52 88.4C50 92.8 ${lfx+1.5} ${lfy-8} ${lfx+.9} ${lfy-3}C${lfx-.4} ${lfy-5.9} 48.9 94 52 88.4Z`,'#768bb5','none',0,'opacity=".72"')+
  l(`M${lbx+3} ${lby+10.4}Q${lbx+3.6} ${lby+15} 54.6 79.5`,'#c9d0e5',.22,'opacity=".62"'));
 const farCloth=p(far,'url(#qw-shawl-far-face)','#383d64',.36)+clip('qw-shawl-far-face-clip',far,
  p(`M${lx} ${ly}C${lx+3.7} ${ly+2.3} 61.4 63.6 62.4 69.2C61.2 68.5 59.9 67.7 59.1 65.9C57.2 62.6 ${lx+1.5} ${ly+3.3} ${lx-1.8} ${ly+2.3}Z`,'url(#qw-shawl-woven-edge)')+
  p(`M${lbx+.9} ${lby+1.1}C58.2 71.7 55 81.3 50.6 87.2C45 94.8 ${lfx-2.4} ${lfy-7.8} ${lfx} ${lfy}C${lfx-4.4} ${lfy-3.4} 41.5 95.8 44.8 90C48.4 83.6 54.7 78.7 ${lbx+.9} ${lby+1.1}Z`,'#272e50','none',0,'opacity=".66"')+
  l(`M61.5 75.7C60.7 84.5 55 93.6 49.6 101.4Q46.4 105.9 ${lfx+.5} ${lfy-1.5}`,'#c4a682',.4)+
  l('M56.1 88.4C56.8 87.4 58 86.4 58.6 85.1M55.4 90.9Q54.7 92.8 53.3 93.6','#e1c6a0',.2,'opacity=".75"'))+farSurface;
 const nearCloth=p(near,'url(#qw-shawl-near-face)','#343a62',.42)+clip('qw-shawl-near-face-clip',near,
  p(`M${rx} ${ry}C${rx+2} ${ry+.7} ${rbx+1.1} ${rby-2.4} ${rbx+2.7} ${rby-.4}C${rbx+.3} ${rby+.3} 79.1 68 77.4 70.8C77.2 67 ${rx-.8} ${ry+1.1} ${rx} ${ry}Z`,'url(#qw-shawl-woven-edge)')+
  p(`M${rbx+1.3} ${rby+3.5}C84.6 73.1 81.1 76.8 80.7 82.3C80.2 88.8 85.1 94.7 90.1 97.4C85.2 96.4 81.4 94.2 79.4 89.8C77.5 85.4 80.9 80 82.1 75.8C83 73.3 ${rbx-1} ${rby+4} ${rbx+1.3} ${rby+3.5}Z`,'#7481af','none',0,'opacity=".66"')+
  p(`M80.9 83.8C82 89.1 87.8 94.7 92.7 94.1C95.7 93.8 ${stx-3.4} ${sty-1.4} ${stx-2.6} ${sty+.3}C${stx-5.1} ${sty+2.6} 91.7 97.1 87.9 95.3C84.7 93.6 82.2 90.3 80.9 83.8Z`,'#858eb5','none',0,'opacity=".48"')+
  p(`M${rbx+1.1} ${rby+6.9}C${rbx+6.2} 81.1 ${stx-4.5} ${sty-5.3} ${stx-2.3} ${sty}C${stx} ${sty+4.7} ${rfx+7.5} ${rfy-7.1} ${rfx+4.6} ${rfy-3.7}C${rfx+1.6} ${rfy-.7} ${rfx+.8} ${rfy-.4} ${rfx} ${rfy}C${rfx-4.8} ${rfy-3} 88.6 103.1 86.1 97.1C82.7 96.4 79.6 94.9 78.8 92.4C80.7 93.8 83.3 94.5 86.3 94.8C91.9 95.1 ${stx-3.5} ${sty+3.7} ${stx-4.4} ${sty-.7}C${stx-5.4} ${sty-5.9} ${rbx+2.4} 80.5 ${rbx+1.1} ${rby+6.9}Z`,'#282a50','none',0,'opacity=".69"')+
  p(`M${rbx+2.4} ${rby+5.1}C${rbx+6.4} 82.8 ${stx+.7} ${sty-3.5} ${stx} ${sty+2.8}C${stx-1.1} ${sty+10} ${rfx+4.2} ${rfy-2.7} ${rfx} ${rfy}C${rfx-2.8} ${rfy-1.8} 89.3 104.1 86.5 98.9C84.4 97.9 80.6 95.5 79.7 92.7C79.2 91.3 79.1 89.5 79.3 88.4C80.3 91.9 82.6 94.1 85.2 95.4C89.9 98.3 ${rfx+.1} ${rfy-6.3} ${stx-3.2} ${sty+6.2}C${stx-2.4} ${sty+3.1} ${stx-3.1} ${sty-.5} ${stx-4.1} ${sty-3.5}C${stx-5.4} ${sty-7.3} ${rbx+3.5} 80.4 ${rbx+2.4} ${rby+5.1}Z`,'url(#qw-shawl-elbow-lining)')+
  l(`M${stx-.5} ${sty+2.3}C${stx-.5} ${sty+6} ${rfx+5.9} ${rfy-6} ${rfx+.17} ${rfy-1.4}C${rfx-3.7} ${rfy-3.5} 89.1 102.8 87.9 100.6`,'#d1b696',.34)+
  l(`M${stx-1.9} ${sty+.6}C${stx-1.7} ${sty+3.9} ${stx-3.4} ${sty+6.2} ${stx-5} ${sty+7.9}M${rfx+3} ${rfy-6.2}Q${rfx+1.8} ${rfy-4.1} ${rfx+.5} ${rfy-3}`,'#cec0d2',.25,'opacity=".77"'))+
  clip('qw-r08-visible-near-wrap',near,
   p(`M${rbx+2.9} ${rby+7.3}C${rbx+7.1} ${rby+18.2} ${stx-5.6} ${sty-10.3} ${stx-4.7} ${sty-1.7}C${stx-3.3} ${sty+3.8} ${rfx+3.1} ${rfy-4.8} ${rfx+1.2} ${rfy-2.8}C${rfx+2.4} ${rfy-6.7} ${stx-5.4} ${sty+3.8} ${stx-6.3} ${sty-1.1}C${stx-7.9} ${sty-10.8} ${rbx+4.2} ${rby+13} ${rbx+2.9} ${rby+7.3}Z`,'#22294a','none',0,'opacity=".63"')+
   p(`M${stx-6.8} ${sty-8.8}C${stx-5.7} ${sty-4.8} ${stx-4.6} ${sty-.8} ${stx-5.5} ${sty+2.8}C${stx-4.7} ${sty+3.2} ${stx-4.3} ${sty+3.5} ${stx-4.1} ${sty+4.5}C${stx-6.1} ${sty+3.9} ${stx-7.2} ${sty+2.7} ${stx-6.7} ${sty+.8}C${stx-6.4} ${sty-2.3} ${stx-6.8} ${sty-5.5} ${stx-6.8} ${sty-8.8}Z`,'#b5bada','none',0,'opacity=".48"')+
   p(`M${stx-4.8} ${sty+4.2}C${stx-6.5} ${sty+6} ${rfx+5.1} ${rfy-6.8} ${rfx+2.7} ${rfy-5.5}C${rfx+4.5} ${rfy-8.4} ${stx-6.3} ${sty+4.3} ${stx-4.8} ${sty+4.2}Z`,'#111e3b','none',0,'opacity=".61"'));
 // R15: the broad front flap needs real compression faces above the elbow,
 // separate from the hanging sleeve below. Route them from its own shoulder
 // lip toward the elbow turn; keep the existing silhouette and gold edge.
 const flapDx=stx-rbx,flapDy=sty-rby,flapLength=Math.hypot(flapDx,flapDy)||1;
 const flapAt=(t,v)=>`${rbx+flapDx*t-flapDy/flapLength*v} ${rby+flapDy*t+flapDx/flapLength*v}`;
 let flapPressure='';
 for(const [i,[t,spread,drop]]of [[.24,-4.2,.33],[.57,3.7,.22],[.82,-3.3,.16]].entries()){
  const edge=`M${flapAt(t,spread)}C${flapAt(t+.05,spread*.75)} ${flapAt(t+drop-.06,-1.4)} ${flapAt(t+drop,0)}`;
  const shadow=edge+`Q${flapAt(t+drop-.08,.5)} ${flapAt(t+.04,spread+1.8)}Q${flapAt(t,spread+.65)} ${flapAt(t,spread)}Z`;
  const face=`M${flapAt(t,spread-.2)}C${flapAt(t+.07,spread*.3-1.1)} ${flapAt(t+drop-.07,-1.9)} ${flapAt(t+drop,0)}C${flapAt(t+drop-.12,-.3)} ${flapAt(t+.05,spread*.75)} ${flapAt(t,spread-.2)}Z`;
  flapPressure+=p(shadow,'#1f294a','none',0,'opacity=".82"')+p(face,i===1?'#7185ab':'#8998bc','none',0,'opacity=".72"')+l(edge,'#c0c7dc',i===1?.14:.22,'opacity=".55"');
 }
 const nearPressure=clip('qw-r15-near-flap-elbow-compression',near,flapPressure);
 const nearArm=armCoverage?.screenRight;
 const nearArmMask='qw-shawl-near-sleeve-contact';
 const sleeveShadow=nearArm?`<defs><mask id="${nearArmMask}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226">${namespace(nearArm.replace(/#[a-f\d]{6}/gi,'#ffffff'),'qw-shawl-near-arm-mask')}</mask></defs><g mask="url(#${nearArmMask})">${p(`M${rex-4} ${rey+1.7}C${rex-1.1} ${rey+2.7} ${stx+.7} ${sty+2.3} ${stx+.1} ${sty+7}C${stx-.7} ${sty+10.9} ${rfx+5} ${rfy-1.5} ${rfx+2.3} ${rfy+.4}C${rfx+6.2} ${rfy-5.6} ${rex+3.6} ${rey+6.9} ${rex-4} ${rey+1.7}Z`,'#232b4b','none',0,'opacity=".65"')}</g>`:'';
 // The far flap drops behind the posed lower arm. Preserve its shoulder
 // contact by restricting the native occlusion to the elbow-to-wrist region.
 const farArm=armCoverage?.screenLeft;
 let farWithArm=farCloth;
 if(farArm){
  const [ex,ey]=left.elbow,[wx,wy]=left.wrist;
  const distance=Math.hypot(wx-ex,wy-ey)||1,dx=(wx-ex)/distance,dy=(wy-ey)/distance;
  const edge=(along,across)=>`${ex+along*dx-across*dy} ${ey+along*dy+across*dx}`;
  const sweep='M'+[edge(2,-9),edge(distance+8,-9),edge(distance+8,9),edge(2,9)].join('L')+'Z';
  const silhouette=namespace(farArm.replace(/#[a-f\d]{6}/gi,'#000000'),'qw-shawl-far-arm-mask');
  farWithArm=`<defs><mask id="qw-shawl-behind-forearm" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><rect width="140" height="226" fill="white"/>${clip('qw-shawl-elbow-wrist-area',sweep,silhouette)}</mask></defs><g mask="url(#qw-shawl-behind-forearm)">${farCloth}</g>`;
 }
 return tag('wearable-shoulder-wrap',paints+shadow+sleeveShadow+tag('shawl-far-flap',farWithArm)+tag('shawl-near-flap',nearCloth+nearPressure)+tag('shawl-waist-return',clip('qw-shawl-waist-return-clip',near,p('M79.4 84.2C78.5 88 79.5 91.7 83 94C85.4 95.6 88.1 96.2 90.6 96.3L92.4 100.5C88.5 99.1 84.8 98.5 81.7 96.3C77.9 93.7 77.1 89.3 79.4 84.2Z','#202847','none',0,'opacity=".67"')+l('M79.7 86.4C79.4 90.2 81.2 92.5 84.5 94C86.4 94.9 88.6 95.3 90.1 95.2','#a1a6c4',.33,'opacity=".78"'))));
}

function qwenR08ArmBands(upper,coverage){
 const point=a=>a.point||a;
 return ['screenLeft','screenRight'].map((side,i)=>{
  const [sx,sy]=point(upper[side].shoulder),[ex,ey]=point(upper[side].elbow),len=Math.hypot(ex-sx,ey-sy),u=[(ex-sx)/len,(ey-sy)/len],n=[-u[1],u[0]],center=[sx+u[0]*10.5,sy+u[1]*10.5];
  const at=(across,along)=>[center[0]+n[0]*across+u[0]*along,center[1]+n[1]*across+u[1]*along].join(' ');
  const id='qw-r08-upperarm-band-'+i,mask=id+'-mask',arm=coverage?.[side];
  if(!arm)return '';
  const metal=`<defs><linearGradient id="${id}" x1=".12" y1="0" x2=".88" y2=".7"><stop stop-color="#8f7c69"/><stop offset=".3" stop-color="#d2bc94"/><stop offset=".52" stop-color="#f4dfb5"/><stop offset=".73" stop-color="#b59b78"/><stop offset="1" stop-color="#88736b"/></linearGradient><mask id="${mask}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226">${namespace(arm.replace(/#[a-f\d]{6}/gi,'#ffffff'),id+'-skin')}</mask></defs>`;
  // A rear lip, convex front wall, end returns and lower contact shadow
  // wrap the actual selected upper arm. The native mask owns the silhouette.
  const band=l(`M${at(-5,-.4)}Q${at(0,-3)} ${at(5,-.4)}`,'#9b856c',.7)+
   l(`M${at(-4.7,-.4)}Q${at(0,-2.5)} ${at(4.7,-.4)}`,'#ead5a8',.25)+
   p(`M${at(-5,-.4)}Q${at(0,2.5)} ${at(5,-.4)}L${at(5,3.1)}Q${at(0,6.3)} ${at(-5,3.1)}Z`,`url(#${id})`,'#8e7a67',.16)+
   p(`M${at(-5,2.8)}Q${at(0,6.2)} ${at(5,2.8)}L${at(5,3.6)}Q${at(0,7)} ${at(-5,3.6)}Z`,'#3b3f5e','none',0,'opacity=".65"')+
   p(`M${at(-5,-.4)}Q${at(-4.2,.7)} ${at(-3.7,1)}L${at(-3.7,3.4)}Q${at(-4.8,2.7)} ${at(-5,2)}Z`,'#806d61')+
   p(`M${at(5,-.4)}Q${at(4.4,.8)} ${at(3.9,1.1)}L${at(3.9,3.4)}Q${at(4.9,2.8)} ${at(5,2)}Z`,'#8c755f')+
   l(`M${at(-4.4,.3)}Q${at(0,3)} ${at(4.4,.3)}`,'#fff0c9',.27)+
   [-2.8,-.7,1.4].map(a=>l(`M${at(a,1.1+(1-Math.abs(a)/5)*.8)}q.4.8 1 .25`,'#a78b70',.16)).join('');
  return tag('r08-anatomical-upperarm-band-'+side,metal+`<g mask="url(#${mask})">${band}</g>`);
 }).join('');
}
function qwenR08BodiceReturn(boundary){
 return clip('qw-r08-bodice-inner-facing',boundary,
  p('M66.5 54.6C62.7 56.9 59.3 58.5 56.1 62.1C54.8 65.4 54.5 69 54.9 72.6L56 71C55.9 67.3 56.5 64.5 57.6 62.6C60.2 59.8 63.4 57.8 66.5 54.6ZM73.9 54.8C77.2 57.2 80.2 59.1 81.4 62.2C82.8 65.3 83.3 68.9 82.3 72.4L81.2 71C82 67.8 81.3 64.7 80.2 62.9C78.8 59.6 76.5 57.7 73.9 54.8Z','#bdc3d8','none',0,'opacity=".68"')+
  l('M65.2 55.9C61.9 57.8 59 59.6 57 62.3M75 55.9C77.4 57.7 79.7 59.6 80.6 62.4','#fff9fc',.29));
}

function top({sleeves=true,upper,armCoverage,mixedFit=false}={}){
 const boundary='M66.6 54.3C63.1 55.8 58.6 58 56.1 62.1C54.7 66.1 54.1 71.3 55 75.5C56.8 79.6 59.5 84.7 60.7 89.5C66.6 92 74.8 92.4 81.1 89.7C81.1 84.3 80.3 80.9 82 77.3C84 73.3 84.5 68.4 81.4 62.2C79.5 59.1 75.4 57.8 73.7 54.4Z';
 const bodice=tag('qipao-bodice',p(boundary,'#fbf8ff','#929fbb',.35)+qwenFittedSilkBodice(boundary)+qwenR08BodiceReturn(boundary));
 const frogs=tag('frog-closures',[[69.84,56.77,.73],[70.06,60.74,.78],[70.07,68.9,.82],[70.03,76.4,.85],[70.32,83.1,.85]].map(([x,y,s])=>
  `<g transform="translate(${x} ${y}) scale(${s})">`+
  l('M-2.75.14C-1.88-.46-1.2-.3-.47-.02C.36.29 1.29.31 2.7-.2','#7c6d69',.48)+
  p('M-2.16-.13C-2.43-.78-3.12-.86-3.2-.21C-3.28.45-2.63.61-2.16-.13ZM2.08-.05C2.63-.82 3.12-.75 3.27-.21C3.39.31 2.8.61 2.08-.05Z','#c2a889','#877768',.2)+
  dot(-.02,.11,.49,'#a98968')+l('M-.37-.02Q.01-.32.35-.11','#ecd9b4',.2)+'</g>').join(''));
 const sashBoundary='M59.6 86.6C65.7 89.3 75.1 89.7 81.5 87.5L84.5 94C77.7 97.8 64.7 96.6 57.5 93.2Z';
 const belt=tag('high-waist-sash',p(sashBoundary,'#687db0',C.ink,.46)+p('M60.4 88.8C66.7 91.7 75.5 92 82.1 89.5L83 92.8C76.5 95 66.1 94.1 59 91.3Z','#9dadd3')+l('M60.3 88.5C66.6 91.4 75.7 91.5 82 89.3M58.8 92.9C66.4 96.1 76.9 96.3 83.8 93.9',C.gold,.32)+diamond(70.4,92.1,2.2)+l('M59.8 87.8L60.2 93.6M64.2 89.2l-.2 5.1M76.2 89.7l.7 5.4M80 88.8l1.1 5',C.shine,.18));
 const ornaments=tag('crossed-chest-chains',l('M65.51 59.72C66.49 61.48 67.91 62.38 70.66 63.64M75.39 58.55C73.98 60.9 72.89 62.3 70.6 63.65M73.62 59.2C72.4 61.1 71.25 62.16 69.48 63.32',C.gold,.25)+dot(65.51,59.72,.33,'#c7a77d')+dot(75.39,58.55,.33,'#c7a77d')+diamond(70.5,63.7,2.05)+tassel(70.5,66.7,4.5))+tag('side-sash-bow',p('M83.8 91.9C79.5 87.1 75.2 88.8 76.5 92.3C77.3 94.5 81.1 94.4 83.8 92.6C87.3 87.8 93.2 89.3 91.2 92.9C90.2 94.6 86.7 94.3 83.9 92.6Z','#617bb0',C.ink,.28)+p('M82.3 92.3L85.3 92.2L85.8 95.2L82.4 95.5Z','#d6c19d',C.ink,.2)+emblem(84,94,1.2)+tassel(84.2,97.4,11));
 return defs+(sleeves?wideQwenSleeves(upper,armCoverage,mixedFit):'')+bodice+standingCollar()+frogs+(mixedFit?nativeWaistFacing():'')+belt+(sleeves?shoulderWrap(upper,armCoverage,boundary,sashBoundary):'')+(sleeves&&upper?qwenR08ArmBands(upper,armCoverage):'')+ornaments;
}

// The cream front panel, indigo facings and blue dress share the same waist seam.
function skirt(){
 const petticoat='M24.7 192.1C35.6 196.4 44.2 196.7 55.3 198C71 196.4 91 198.5 115.6 191.8L117.1 196C113.6 200.2 109.4 203.6 103.2 203.5C98.8 205 92.9 206.5 87.9 204.3C83.7 205.2 79.9 204.2 76 202.7C72.2 202.7 68.5 201.4 64.3 202.1C59.9 204.9 54.7 205.2 50.3 204.4C45.2 207 41.2 204.7 37.5 204.8C32.4 203.5 27.7 200.4 24.1 197.6Z';
 const ground='M58.4 91.1C65 93.8 76.3 94.6 83.5 92.5C89.6 103.2 91 118.6 94.3 133.6C98.3 153.7 103.6 174.1 117.1 193.9C111.8 197.4 104.7 198.8 98.7 198.2C92.2 200.4 86.3 201.6 80.4 199.7C74.2 198.8 69.7 197.2 64.1 198.9C57.9 201.7 52.1 200.6 46.5 200.9C39.2 200.1 31.1 198.6 23.1 193.6C32.8 177.1 37.9 161.8 41.2 145.7C44.8 127.9 50.1 105.2 58.4 91.1Z';
 const ivory='M63 94.1C67.6 95.7 74.5 96 78.1 94.8C76.1 108.7 72.6 128.1 69.3 148.2C66 166.4 65.2 179.1 69.1 189.8C65.3 193.1 61.1 191.5 57.5 194C53.8 196.5 50.8 194.9 46.8 195.2C43.8 195.4 41.2 194.5 38.9 193.2C45 176.3 48.4 157.7 52.8 137.5C56.3 121.3 60.1 106.8 63 94.1Z';
 const hem='M24.9 192.6C32.6 197.2 39.4 198.8 46.5 199.4C52.4 199.2 57.2 200.2 63.8 197.7C69.3 195.7 73.8 197.6 80.5 198.6C86.9 200.3 93.1 198.4 98.3 197.1C105.3 197.5 112 195.6 115.3 193.3';
 const gradient=(id,x1,y1,x2,y2,stops)=>`<linearGradient id="qw-skirt-${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([offset,color,opacity=1])=>`<stop offset="${offset}" stop-color="${color}" stop-opacity="${opacity}"/>`).join('')}</linearGradient>`;
 const paint=name=>`url(#qw-skirt-${name})`;
 const finish=(name,contour,fill,edge,details)=>tag('skirt-'+name,p(contour,fill,edge,.36)+clip('qw-skirt-detail-'+name,contour,details));
 const shade=(d,color,opacity=.8)=>p(d,color,'none',0,`opacity="${opacity}"`);
 const silk=`<defs>${[
  gradient('petticoat',28,191,111,204,[[0,'#b1b5d0'],[.22,'#e9e6f4'],[.5,'#c7cae1'],[.75,'#f3eef8'],[1,'#b5b8d6']]),
  gradient('dress',28,153,112,162,[[0,'#5969a4'],[.21,'#8192c7'],[.42,'#626fb1'],[.64,'#8899d3'],[.84,'#6276b4'],[1,'#7082c2']]),
  gradient('light',58,101,74,191,[[0,'#9faddb',.09],[.5,'#a0b0e0',.67],[.82,'#a6b2d9',.43],[1,'#a3b0d5',.19]]),
  gradient('ivory',43,154,73,156,[[0,'#b6b8d4'],[.36,'#eeecf6'],[.62,'#f5f2fa'],[.82,'#d9dbea'],[1,'#a7adcd']]),
  gradient('upper-blue',77,111,96,128,[[0,'#566798'],[.32,'#8b9dce'],[.59,'#a1add5'],[.79,'#687bb0'],[1,'#475a8d']]),
  gradient('ivory-ridge',61,102,57,184,[[0,'#fffaf7',.2],[.26,'#fffaf7',.9],[.65,'#fffaf7',.66],[1,'#fffaf7',.12]]),
  gradient('ivory-fold',65,103,59,189,[[0,'#8e99ba',.15],[.3,'#a2aac7',.64],[.73,'#949fbe',.6],[1,'#8997b7',.18]])
 ].join('')}</defs>`;
 const underlayer=finish('petticoat',petticoat,paint('petticoat'),'#777fa5',
  shade('M26 193C44 199.3 58 196.8 65 196.8C76 195.1 99 198.9 111 190L112 194C101 199 90 200 79 198.9C65 196.5 60 201.3 48 200.1C38 199.4 33 198.7 26 196Z','#7b83a8',.56)+
  shade('M39 197.1C40 199.5 40.1 201.7 41.9 202.7L38 202.2C37.3 201 36.6 198.1 36.4 196.3ZM79 197.1C79.9 199.6 81.3 202 83.4 202.5L80.1 201.1C79 200.3 78.5 198.6 78 197.2ZM97 196.4C97.6 199.2 99 201 100.7 201.4L97.1 201.1C96.2 200 95.6 198.2 95.4 197.1Z','#838aaf',.52)+
  l('M37.4 195C37.4 197.3 37.4 200.3 38.2 202.1M49.9 196.6L50.5 201.5M57.5 197.8L58 201.1M66.6 195.9L66.4 199.6M78.1 196.2L79.8 200.7M90.1 197L91.1 202.6M102.5 194.6L103.3 200.9','#9299ba',.42)+
  l('M32 198.1Q32.6 200.6 34.1 201.9M44.4 201Q44.8 203.1 46.3 204.4M54 200.5L55.2 203.9M72.4 199.8L73.5 201.7M84 201.4Q85 203.6 87 204M95.4 201.8L96.8 204.5M107.4 199.5Q108.7 201.5 109.5 201.4','#fff9ff',.59)+
  l('M27.3 198.6Q32.4 202.6 36.8 203.4M52.1 203.6Q58.4 204.3 63.4 201.6M89.2 203.5Q93.5 205.3 97.7 202.8M104.1 202.8Q109.8 202.2 114.2 198.1','#fcf6ff',.45,'opacity=".84"'));
 const blue=finish('blue-pleats',ground,paint('dress'),'#3d466c',
  shade('M59.4 94C58 104.7 51.1 115.7 49.2 127.5C47.9 135.8 48.2 141.9 44.7 148.8C45.5 137.4 43.6 131.9 46.7 122.7C50.6 111.2 55.4 102.5 59.4 94Z','#354a7d',.76)+
  shade('M55.6 108.2C51.7 120 50.7 126.9 49.7 134.2C49.1 138.1 47.4 140.2 46.2 143.3C46.5 136.8 47.4 129.8 48.8 124.4C50.4 118.1 53.2 112.9 55.6 108.2Z','#a0b2d7',.63)+
  shade('M44.9 145.6C44.1 156.4 38 164.7 36.6 174.4C35.9 181.4 38.1 188.2 36.7 195.9L32.5 194.8C35.1 186.3 32.5 182.1 34.1 174.2C36.3 162.7 41.8 155.7 44.9 145.6Z','#334773',.78)+
  shade('M43.1 153.3C41.5 163.6 38.1 170.6 39.6 178C40.7 183.3 39.4 190 38.1 194.9C37.5 188.8 38.8 184.6 37.2 179.4C35.1 171.8 40.1 161.6 43.1 153.3Z','#a9b9dc',.62)+
  shade('M78.3 95.1C76.4 108.8 72.4 123.4 74.8 135.5C76 141.3 77.8 145.9 78 150.1C74.5 146.4 71.6 139.8 71.6 134.6C71.5 120.2 76 105 78.3 95.1Z','#33456f',.83)+
  shade('M84.1 99.2C88 112.2 88.4 121.9 92.1 132.5C94.7 139.3 98.1 143.1 98.4 149.8C95.8 146.3 91.1 143.9 90.1 139.8C86.6 126.4 85.4 111.2 84.1 99.2Z','#3d527f',.71)+
  shade('M89.1 171C90.4 180.3 86.1 188.6 89.8 198.9L84.8 198.3C81.8 192.7 84 181.6 89.1 171Z','#334873',.77)+
  shade('M96.9 178.8C98.6 184.1 103.1 188 105.4 195.4L101.5 196.4C99.8 188.8 97.1 185.7 96.9 178.8Z','#b5c2e1',.67)+
  l(hem,'#354378',1.13)+l(hem,'#bcc4e7',.38)+
  l('M68.8 190.7C73.5 189.7 77 190.5 81.7 191.1C87.5 192.2 91.1 191.3 96.5 190.2M70.5 188.2C78.5 186.8 83.4 190.8 94.3 187.4','#c4ad89',.43)+
  l('M71.6 188.6L74.4 186.8L77.1 189.2L74.5 191ZM79.1 189.6L82.2 187.6L85.5 190.2L82.2 192.1ZM87.2 190.2L90.5 187.3L93.4 189L90.7 191.7Z','#c4ad89',.32)+
  sprig(80.4,186.1,.74,'#b9a789')+sprig(91.3,184.8,.66,'#ac9b85'));
 // A waist-sewn upper blue leaf ends before the long skirt; its own lower
 // return casts onto the continuous skirt, rather than flattening into it.
 const upperBlue='M80.8 95.1C82.3 102.2 84.1 112.9 88.1 122.6C90 127.4 94 133 96.6 135.2C91.5 137 84.4 138.5 76 136.6C76.3 125.5 78.5 106.2 80.8 95.1Z';
 const upperHem='M76.4 134.3C83.5 136.6 90.7 135.3 94.6 133.8';
 const overlap=clip('qw-r07-upper-skirt-shadow',ground,
  shade('M76.1 136.5C84.3 138 91.8 136.8 96.6 135.2L97 136.6C91 138.1 83.9 139 75.9 137.9Z','#283a65',.4))+
  finish('waist-sewn-blue-leaf',upperBlue,paint('upper-blue'),'#48567e',
   shade('M81 97.6C79.5 112.8 78.5 124.8 80.3 135.1L76.3 136.2C76.7 119.4 78 108.1 81 97.6Z','#415787',.67)+
   shade('M82.3 102.2C82.8 111.6 84.6 116.9 86.7 121.4C85.2 119.4 82.6 116.8 82 113.9C81.4 109.5 81.8 105.6 82.3 102.2Z','#a7b7d6',.66)+
   shade('M83.1 113.7C85 117.5 87.5 119.1 88.3 123.4Q85.4 120.7 84.1 121.2Q84.6 117.8 83.1 113.7Z','#2b4069',.78)+
   l(upperHem,'#d2b98d',.35)+l('M76.7 132.3C83.8 134.2 88.2 133.9 92.8 132.3','#b7a17d',.23)+
   l('M78.5 133.1l1.6.4l.4-1.4l1.4.3l-.3 1.5l1.7.1l.1-1.4l1.5.1l.1 1.4l1.6-.1l-.2-1.4l1.5-.1l.3 1.4l1.5-.3','#ceb48d',.21));
 const blueReturns=clip('qw-r08-blue-local-returns',ground,
  shade('M83.6 98C85.9 105.4 84.7 116.7 87.3 123.5C86.9 115.3 89.7 110.5 87.8 105.8C86.7 103.1 85.4 101 83.6 98Z','#33456f',.48)+
  shade('M88.4 141.5C87.4 152 92.1 163.3 92.5 173.5C93.1 180.1 93.3 184.3 95.4 189.4C92.1 184.9 90.5 179 90.4 173.3C90.4 160.7 86.3 153.7 88.4 141.5Z','#344875',.51)+
  shade('M88.2 145.8C89.4 152.4 91.3 156.2 91.4 161.5C92.9 164.4 94.2 168 94.2 171.2C92 167.9 90.7 164.8 90 161.5C89.1 156.4 88.6 150.4 88.2 145.8Z','#b4bfdf',.48)+
  l('M90.1 159.1C90.8 162.2 92.2 164.5 92.6 167.1','#d1d7eb',.2,'opacity=".6"'));
 const front=finish('ivory-front',ivory,paint('ivory'),'#8993b6',
  // Waist forks separate and rejoin down the curved face. Reflections stop
  // and change width instead of running as one broad stripe to the hem.
  shade('M65.7 96C65.1 105.2 60.7 111.2 58.6 120.7C57.1 127.2 57 133 54.4 139C55.4 130.2 54.9 124.6 57 117.8C59.6 108.9 63.8 103.9 65.7 96Z','#929ebf',.57)+
  shade('M67.3 97C66.4 106.1 64.2 112.9 61.4 119.2C61.7 113.2 64 105.7 65 100.3Z','#fffaf7',.89)+
  shade('M72.2 99C72.8 110.1 67.2 120.1 65 132.8C63.8 140 65 146.3 63.7 153.2C63.1 157 61.4 159.1 60.5 163C60.2 155.2 62.5 149.2 61.7 143C60.5 133.2 64.4 123.8 66.8 116.8C69 110.3 70.4 104 72.2 99Z','#9aa6c4',.56)+
  shade('M69.3 109.1C67 118.1 62.3 126.7 60.9 135.6C60.1 140.4 60.1 143.9 58.9 147.6C58.9 140.8 57.9 136.7 59.4 130.7C61.8 120.9 65.4 115.1 69.3 109.1Z','#fffaf8',.78)+
  shade('M56.7 134.5C58.1 143.8 54.1 152.7 52.7 162.8C52 168 52.4 172.5 50.8 178.1C50.6 172.5 50.3 167.2 51.4 160.9C53.6 150 54.6 143.3 56.7 134.5Z','#9ba6c4',.62)+
  shade('M58.5 145.1C58 154.2 54.3 163.2 53.5 170.7C52.7 177.4 54 183.8 52.4 188.4C51.8 182 50.4 177.6 51.6 171.5C53.4 161.6 56.6 154.5 58.5 145.1Z','#fffaf8',.82)+
  shade('M64.7 155.2C65.1 165.1 61.4 173.3 62.2 180.7C62.4 185.5 65.4 188.3 66.9 190.6L63.6 191.4C61.2 188.1 59.5 185.2 59.9 180.7C60.5 171.6 64.1 164.1 64.7 155.2Z','#95a2c1',.6)+
  shade('M61.2 168.6C60.5 174.9 57.6 179.7 58.1 185.3C58.3 188.6 59.8 191.1 60.2 192.2L57.5 193.1C55.7 189.9 56.2 185.7 56.7 182.8C57.6 177.5 59.2 173.2 61.2 168.6Z','#fffafa',.81)+
  shade('M47.6 178.6C47.2 185.1 43.5 190.2 44.5 193.8L41.9 193.4C41.5 190.7 44.7 184.1 47.6 178.6Z','#a6afcb',.62)+
  shade('M61.2 119.2C60.5 123.3 58.6 125.4 57.3 128C60.8 127.2 62.6 124.7 63.2 122.9Z','#8796b6',.43)+
  shade('M63.7 153.2C62.6 155.8 60.8 156.8 58.8 157.9C60.4 158.8 62 158.1 63.1 156.8Z','#8796b6',.52)+
  l('M64.6 99.1Q63.9 104.5 61.8 108.4M58.1 137.5Q58.3 142.8 57.1 146.5M53.6 170.8Q53 175.2 53.2 178.6M60.6 180.3Q60.2 184.2 61.6 187.4','#8f9dbb',.19)+
  shade('M40.1 190.2C44.8 192.4 47.5 192.5 50.5 191.7C53.5 190.9 55 192.6 57.5 191.6C61.1 190.1 64 191.1 68 188.8L69.1 189.8C65.3 193.1 61.1 191.5 57.5 194C53.8 196.5 50.8 194.9 46.8 195.2C43.8 195.4 41.2 194.5 38.9 193.2Z','#a9b0cd',.62)+
  l('M40.2 191.9C43.2 193.4 46.7 194.7 50.1 193.8C53 193.2 54.8 195.1 57.5 193.1C60.6 190.9 64.4 192.5 67.9 190.2','#fef8fb',.34)+
  l('M40.6 190.7C43.4 192.3 46.3 193.1 49.7 192.3C52.5 191.6 54.5 193.1 57.1 191.5C60.8 189.3 63.7 191 67.5 188.7','#b9ab9d',.27)+
  l('M62.8 99.3C62.1 103.7 60.7 107.4 58.7 110.1M57.1 139.4C56.6 145.9 57 151.6 55.8 155.9M48.7 184.3Q47.9 189.6 48.6 192.7M62.5 178.9Q61.8 186.4 63 190.2','#b2b7ce',.22)+
  l('M53.3 190.1Q54.9 189.9 55.5 191.7M64.5 187.7Q66 188.8 66.9 188.5','#fffafc',.38)+
  shade('M58.8 133.5C59 140.8 56.2 146.5 56.3 150.4C55.1 147.4 57.8 143.8 57.7 140.1C57.6 137.3 58 135.4 58.8 133.5Z','#a5aecb',.43)+
  shade('M55.8 148C54.9 154.1 52.6 158.2 51.9 162.1C51.1 158.8 53.1 155.2 53.9 152.8C54.6 151 55.2 149.7 55.8 148Z','#fffafb',.76)+
  sprig(47.7,191.2,1,'#a5a8c0')+sprig(58.5,187.5,1.12,'#ada4ae')+sprig(59.9,171,.64,'#b0afc8'));
 const middle='M76.2 135.3C82 138 90 136.7 96.8 134.8C97.8 144.5 98.3 151.4 100.4 158.8C95.5 162.7 90.1 164 83.8 161.3C79.4 153.5 77.3 144.3 76.2 135.3Z';
 const lower='M86 157.9C91 161.7 95.5 162.4 100.4 159C103 170 105 178 109 185C103 189.8 97.5 190.3 91.3 187.9C88.7 176.7 86.5 166.7 86 157.9Z';
 const tierPaint=`<defs>${gradient('middle-r10',79,144,100,153,[[0,'#344675'],[.29,'#637ca7'],[.46,'#8099bd'],[.61,'#5c76a2'],[.8,'#455e8a'],[1,'#334672']])}${gradient('lower-r10',87,166,108,184,[[0,'#334875'],[.28,'#6e87b0'],[.44,'#889fc3'],[.6,'#5b74a0'],[.8,'#455e89'],[1,'#354a79']])}</defs>`;
 const tiers=clip('qw-r10-blue-tier-ownership',ground,tierPaint+
  shade('M86 159C92 162.5 98 161.7 101 158.5L102.2 161.2C98 165 92 165.5 86 162Z','#23355b',.85)+
  finish('r10-lower-overlap',lower,paint('lower-r10'),'#43547c',
   shade('M88.6 164C90.5 173.3 93.9 179.7 93.4 187.8C96.1 185.3 95.1 181.9 93.5 178.2C91.2 172.8 90.8 168.1 88.6 164Z','#2f426b',.72)+
   shade('M91.5 163.5C92.9 168.6 98.8 171.8 100.6 177.4C98.1 174.4 94.7 174.4 93.4 171.4C92.3 168.6 92 166 91.5 163.5Z','#a5b8d5',.75)+
   shade('M94.4 170.8C96 174.3 101.1 176.6 102.3 180.7Q99.3 178.9 97.2 178.7Q96.4 174.5 94.4 170.8Z','#2b426c',.8)+
   shade('M102.2 181Q104.2 182.8 105.1 185.7L102.9 186.3Q103.1 183.7 102.2 181Z','#b8c9e3',.66)+
   l('M91.5 185.8Q100.1 189.3 107.1 184.8','#c5b18e',.27)+
   l('M92.4 184.7l1.4.6l.4-1.5l1.2.3l-.3 1.6l1.5.2l.1-1.6l1.3.1l.2 1.6l1.5-.1l-.1-1.5l1.4-.2l.3 1.5l1.4-.3l-.3-1.5l1.3-.4','#c8b58f',.18))+
  shade('M83.8 160.6Q92.9 164.2 100.4 158.8L101.1 161.1Q93 167.4 84.8 163.4Z','#22345a',.8)+
  finish('r10-middle-overlap',middle,paint('middle-r10'),'#46577e',
   shade('M79 138C80.2 146 83.2 150.8 85 159.5C87 157.2 85.8 153.8 84.1 150C81.9 144.9 81 141.1 79 138Z','#2c406b',.78)+
   shade('M82.1 138.2C83.1 143.4 88.7 145.9 90.5 151.2C87.4 148 82.7 147.3 82.1 141.3Z','#aebfdb',.78)+
   shade('M83.2 141.4C84.4 145.8 90.2 148 91.8 153.5C88.7 150.1 85.5 150 84.3 147.8C83.3 145.6 83 143.4 83.2 141.4Z','#2b4069',.72)+
   shade('M92 151.7Q94.4 156.5 94 159.5Q91.7 158.5 91.9 155Z','#b8c8e0',.64)+
   l('M84.2 159.7Q91.5 163 98.9 158.4','#d7bf95',.3)+
   l('M85 158.2l1.3.5l.5-1.3l1.1.3l-.3 1.4l1.5.3l.1-1.4l1.1.1l.1 1.4l1.4-.1l-.1-1.3l1.1-.1l.3 1.3l1.4-.3l-.3-1.2l1.2-.4','#cab38e',.18)));
 const ivoryLeaf='M63 94.1C67.6 95.7 74.5 96 78.1 94.8C76.5 109 74 126.3 72.3 137.2C69.2 142.2 62.4 146.2 53 151.1C55.5 131 59 111.7 63 94.1Z';
 const frontLap=clip('qw-r10-ivory-lap-ownership',ivory,
  shade('M53 151.1Q65.8 148.7 72.3 137.2L72.1 140.1Q65.5 150.1 52.7 153.1Z','#8797b9',.72)+
  finish('r10-ivory-overlap',ivoryLeaf,paint('ivory'),'#a0a9c3',
   shade('M65.7 96C65.3 108.1 60.7 116 59.6 126.5C59.2 132.8 59.7 138.8 57.2 144.6C57.2 134.6 56.4 130.3 57.7 123.1C60.1 111.7 63.9 105.6 65.7 96Z','#8798bb',.66)+
   shade('M71.5 99.6C71.9 111.8 65.9 119.9 65.4 129.3C65.2 135 67.4 137.7 65.1 143.4C63.2 137.1 62.9 132.7 63.6 128.6C65.1 118.1 69 111 71.5 99.6Z','#b5bed5',.66)+
   shade('M67.7 104C65.2 115.3 61.7 124.5 62.7 132.3C63 135 63.4 138.4 61.7 141.8C61.7 136.4 59.6 133.7 60.3 129C61.7 117.1 64.8 111.1 67.7 104Z','#fffbf8',.88)+
   l('M54 149.8Q64.7 145.2 71.3 136.9','#fffaf8',.5)+
   l('M54.2 148.9Q64.3 144.5 70.8 136.1','#bcae9e',.23)));
 const waistValleys=clip('qw-r13-waist-loaded-ivory-valleys',ivoryLeaf,
  shade('M64 95.7C61.8 106 57.8 111.1 57.5 119.8C55.8 114.5 59.7 103.4 64 95.7Z','#8c9ab8',.76)+
  shade('M69.4 96.6C71.1 105.9 65.6 112.3 64.8 117.3C62.9 111.4 67.5 104.4 69.4 96.6Z','#9ca9c3',.63)+
  shade('M74.8 96.8C76.2 109.9 69.7 123.3 70.4 131C67.9 124.4 72.5 109.5 74.8 96.8Z','#7e8faf',.62)+
  shade('M62.9 101.2C59.1 112.7 60.6 117.9 58.8 122.5C58.3 116.1 57.9 113.4 62.9 101.2Z','#fffdf9',.85));
 return silk+underlayer+blue+blueReturns+tiers+overlap+front+frontLap+waistValleys;

}

function props({part='all',bagDrop=0}={}){
 const pendant=l('M34.12 76.18C33.45 79.3 33.23 82.6 32.9 85',C.gold,.31)+tassel(32.9,88,15.5);
 const fan=tag('open-silk-fan',qwenStructuredFan()+clip('qw-fan-floral-print',qwenFanPaperBoundary,fanFlowerPattern())+pendant);
 const softBag=qwenBagHandle(bagDrop)+tag('suspended-pouch',softQwenBag(emblem)+qwenBagStructureFinish(),`translate(0 ${bagDrop})`);
 return defs+(part==='fan'?fan:part==='bag'?softBag:fan+softBag);
}

export function qwenCompatibilityBodice(){return top({sleeves:false});}
export function qwenCompatibilityBack(upper){return shoulderBack(upper);}
export function qwenCompatibilityTop(upper,armCoverage){return top({upper,armCoverage,mixedFit:true});}
export function qwenCurrentLower(){return skirt();}
export function qwenCurrentProps({bagDrop=0}={}){return {fan:props({part:'fan'}),bag:props({part:'bag',bagDrop})};}

function standardRearFoot(nativeCalf){
 // R07 / QW-R06-03: preserve the proximal calf anchors and lifted inward
 // direction; separate the heel pad, concave arch and rounded forefoot.
 const foot='M67.54 192.7C67.42 194.26 67.13 195.8 66.81 197.39C66.67 199.17 66.5 200.4 66.17 201.28C65.97 201.83 66.15 202.4 66.65 202.78C66.5 203.6 65.7 204.1 65.1 204.9C64 206 63.7 207.4 64.2 208.2C64.5 208.8 65.2 209.1 65.85 209.2C66.2 209.7 66.8 209.8 67.4 209.5C69.2 208.6 70.6 207.5 71.3 206.1C71.65 205.75 71.7 205.8 71.83 205.38C72.12 205.08 72.54 205.14 72.94 204.8C73.61 204.21 73.76 203.28 73.49 202.31C73.19 201.29 72.83 200.16 72.71 199.28C72.5 197.6 72.33 195.91 72.61 192.72Z';
 const calf=`<defs><linearGradient id="qw-rear-calf-taper" gradientUnits="userSpaceOnUse" x1="0" y1="194.7" x2="0" y2="198.1"><stop stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><mask id="qw-rear-calf-transition" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><rect width="140" height="226" fill="url(#qw-rear-calf-taper)"/></mask></defs><g mask="url(#qw-rear-calf-transition)">${nativeCalf}</g>`;
 return tag('rear-ankle-inward-and-lifted',p(foot,'#ffecd9','#fd9e66',.68)+
  clip('qw-standard-rear-foot-turn',foot,
   p('M72.24 197.6C71.78 199.18 71.77 200.42 72.1 201.58C72.41 202.65 72.6 203.62 71.95 204.19C72.65 204.68 73.3 204.31 73.48 203.5C73.7 202.66 72.95 200.24 72.71 199.28Z','#ffdbbd')+
   p('M64.1 207.1C65.1 208.1 66.2 208.2 67.4 207.8C69.1 207.2 70.5 206.3 71.5 205.3C71.1 206.9 69.4 208.4 67.4 209.5C66.8 209.8 66.2 209.7 65.85 209.2C64.7 209.1 64 208.4 64.1 207.1Z','#f3c29e')+
   p('M65 205.3C66 204.5 67.5 204.4 68.8 204.8C69.5 205 69.8 205.7 69.5 206.1C68.3 207.1 66.8 207.7 65.8 207.1C65 206.7 64.6 206 65 205.3Z','#fff4e4')+
   p('M68.32 199.19C67.88 200.74 68.12 201.92 67.65 203.4C67.17 204.96 65.77 206.29 65.24 207.78C66.24 206.9 67.58 206.21 68.2 205.03C68.94 203.64 69.32 201.38 68.32 199.19Z','#fff3e6')+
   p('M66.48 201.11C66.05 201.9 66.25 202.42 66.81 202.66C67.27 202.32 67.46 201.72 67.24 201.07Z','#ffdfc6')+
   l('M71.83 205.38C71.3 205.16 70.7 205.1 70.25 205.29M65.85 209.2Q66.2 208.7 65.95 208.2M67.1 209.45Q67.5 209 67.3 208.6','#e9b694',.19)+
   l('M72.13 202.33Q72.65 203.28 72.19 203.79M65.4 207.8Q66.04 207.11 66.76 206.93','#fff4e8',.24))+
  calf);
}

function posedShoes(){
 const rear=tag('rear-inward-pump',
  p('M72.65 199.67C73.65 201.58 74.31 203.55 73.77 205.25C73.25 206.91 72.21 208.72 70.2 210.63C68.48 212.28 65.93 212.64 64.37 211.23C63.18 210.23 63.21 208.97 64.03 207.55C64.86 206.05 65.5 204.5 65.81 203.16L66.31 203.3C66.08 204.85 65.64 206 65.38 207.02C67.25 206.73 69.6 205.77 71.05 203.95C71.95 202.83 72.34 201.63 72.31 200.45Z','url(#qw-leather)',C.ink,.33)+
  p('M72.48 204.95C71.17 207.65 68.61 210.67 66.24 210.67C65.32 210.67 64.8 210.37 64.32 209.89C65.15 211.69 67.2 211.7 68.91 210.58C70.52 209.57 71.61 207.37 72.48 204.95Z','#243556')+
  l('M64.94 207.76C66.71 207.01 68.45 206.98 70.32 206.59M64.65 209.78C65.54 210.87 67.23 210.63 68.66 209.77',C.shine,.19)+
  l('M66.52 206.88C68.36 206.17 70.12 205.24 71.05 203.95C71.6 203.2 71.95 202.27 72.13 201.41','#a0b1d0',.14)+
  diamond(67.35,207.47,1.12)+qwenAnkleJewels(69.58,199.52,6.4,9));
 const near=tag('forward-pump',
  p('M54.21 201.32C54.11 204 53.71 206.26 53.65 208.32C53.65 209.29 53.76 210.56 54.13 211.52C56.25 209.93 59.15 209.17 61.46 209.81C61.18 208.3 60.3 205.79 59.79 203.74C59.55 202.81 59.58 202.06 59.56 201.41L60.28 201.22C60.78 203.83 61.66 206.65 62.53 208.81C63.34 210.86 64.13 212.07 63.74 214.34C63.4 216.62 61.81 218 58.82 218.21C56.13 218.2 53.51 217.14 52.58 215.11C51.79 213.43 52.08 211.43 52.45 209.43C53.05 205.86 53.12 203.44 53.61 201.57Z','url(#qw-leather)',C.ink,.38)+
  p('M53.23 213.59C54.32 215.49 56.5 216.74 59.2 216.48C61.42 216.24 62.48 215.23 63.26 213.49C62.97 215.79 61.57 217.14 59.17 217.57C56.84 217.97 54.2 216.73 53.23 214.76Z','#25375f')+
  p('M55.22 214.43C56.55 213.99 60.13 213.97 61.56 213.24C60.96 214.51 59.58 215.27 57.86 215.36C56.85 215.42 55.55 215.17 55.22 214.43Z','#9aafd1','none',0,'opacity=".67"')+
  l('M54.46 211.64C55.9 210.34 59 210.16 61.34 210.59M53.72 214.54C54.97 216.32 57.16 216.56 58.66 216.5',C.shine,.19)+
  diamond(57.89,211.6,1.69)+emblem(57.89,211.6,.78)+qwenAnkleJewels(56.84,200.82,6.6,-3));
 return defs+rear+near;
}

const palette=s=>s.replaceAll('#7c92bb','#7c89bc').replaceAll('#99aed0','#a7b4db').replaceAll('#bfd2e8','#c4d0eb').replaceAll('#394c76','#414b7d').replaceAll('#536c97','#5a6e9e');
function hairFinishing(){
 const H={edge:'#3f4a7d',shadow:'#5c6b9e',base:'#7b88bb',mid:'#a8b5da',light:'#c7d2ec',glint:'#edf0fb'};
 return tag('new-face-framing-hair',tress('qwen-remake-forehead-lock',[[66,23,.2],[62.9,27,1.15],[64.1,32,1.05],[64.7,35,0]],H,{density:8,front:true,shine:.35})+
  tress('qwen-remake-cheek-curl',[[54.8,43.8,.1],[52.9,50.2,.8],[54.8,55.3,.65],[53.7,59.4,0]],H,{density:8,front:true,shine:.4})+
  l('M79 28C81.3 33.5 85 36.7 86.2 42M84.4 53C86.6 55.6 86.2 58 87 60.4','#becbeb',.1));
}
function clipped(name,d,svg){return `<defs><clipPath id="qw-native-${name}">${p(d,'#fff')}</clipPath></defs><g data-component="qwen-remake-native-${name}" clip-path="url(#qw-native-${name})">${namespace(svg,'qw-native-'+name)}</g>`;}
function placement(svg,id){return svg.replace(/<use\b[^>]*\/>/g,m=>m.includes(`href="#${id}"`)?m:'');}
export async function remake({pieces,base,repo}){
 const lower=strip(await fs.readFile(path.join(repo,'LLM-show-fashion/ai-workspace/workspace/research/native-recovered/extracted/1000502-406.swf/frames/1.svg'),'utf8'));
 const source0=placement(lower,'shape0'),source1=placement(lower,'shape1'),source2=placement(lower,'shape2');
 const nativeArms=await qwenNativeStandardArms(repo),bareHands=nativeArms.hands;
 const parts=qwenAnatomy({
  nativeNeck:clipped('neck','M0 0H140V61.5H0Z',base['436']),
  nativeTrunk:clipped('thorax','M0 60.5H140V88.5H0Z',base['436'])+tag('native-pose-abdomen',namespace(source0,'qw-native-abdomen')),
  nativeRear:standardRearFoot(namespace(source1,'qw-native-rear-leg')),
  nativeFront:tag('native-pose-front-leg',namespace(source2,'qw-native-front-leg')),
  nativeHands:bareHands,nativeLeftArm:nativeArms.arms['left-arm'],nativeRightArm:nativeArms.arms['right-arm']
 }),out={...pieces};
 out.features=replaceComponent(out.features,'mouth',g('mouth',p('M68.1 47C69.2 47.7 70.8 47.5 71.8 46.9C71.1 48.3 69.2 48.7 68.1 47Z','#d2958d','#ad7974',.15)+p('M68.6 47.25C69.5 47.5 70.3 47.4 71.2 47.2C70.5 47.65 69.4 47.7 68.6 47.25Z','#fff9ef')));
 // The native face crown sits at y22.75. Register the face and features as
 // one unit while keeping the jaw seated over the original neck at y50.5.
 for(const layer of ['face','features'])out[layer]=tag('head-register-'+layer,out[layer],'translate(0 50.5) scale(1 .955) translate(0 -50.5)');
 out.body=['rear-leg','front-leg','left-arm','right-arm','torso','neck'].map(k=>parts[k]).join('');
 out.hands=nativeArms.gloves;
 out.fingers=nativeArms.frontFingers||'';
 out.back=shoulderBack(nativeArms.upper);out.effect='';
 out.top=top({upper:nativeArms.upper,armCoverage:{screenLeft:parts['left-arm'],screenRight:parts['right-arm']}});out.bottom=skirt();out.shoes=posedShoes();
 const moved=qwenCurrentProps(),lf=nativeArms.upper.screenLeft.gripPoint,rt=nativeArms.upper.screenRight.gripPoint;
 const occlusion=namespace(bareHands.replace(/#[a-f\d]{6}/gi,'#000000'),'qw-standard-occlusion');
 out.prop=`<defs><mask id="qw-standard-prop-behind-hands" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><path fill="white" d="M0 0H140V226H0Z"/>${occlusion}</mask></defs><g mask="url(#qw-standard-prop-behind-hands)"><g transform="translate(${lf[0]-36} ${lf[1]-73.2})">${namespace(moved.fan,'qw-standard-fan')}</g><g transform="translate(${rt[0]-qwenBagHandleAnchor[0]} ${rt[1]-qwenBagHandleAnchor[1]})">${namespace(moved.bag,'qw-standard-bag')}</g></g>`;
 const hair=await qwenHair(repo,palette(pieces['front-hair'])+hairFinishing());
 out['back-hair']=hair.back;out['front-hair']=hair.front;
 out.headwear=qwenHatOrnaments(out.headwear);
 out.headwear+=tag('hat-crown-reflection',l('M49.3 19.4C50.7 13.9 56.5 9.2 62.1 10.8','#bcc5df',.17));
 out.headwear=tag('fitted-side-hat',out.headwear,'translate(4.25 6.65)');
 return {pieces:out,anatomy:{parts},analysis:{
  materialProvenance:{hair:hair.materialProvenance,cloth:{skirt:{round:57,method:"Authored pressure planes and seams from observed native-01, native-04 and native-06 drapery."},currentSewn:qwenSewnClothProvenance()}},hairProvenance:hair.provenance,standardArmProvenance:nativeArms.provenance,standardUpperAnchors:nativeArms.upper,
  headRegistration:{axis:70,crown:[70,24],neckTop:[70,50.5],originalFaceCrown:[70,22.75],normalizedAboutNeckY:50.5,faceScaleY:.955,hatShift:[4.25,6.65]},
  fanRevision:{round:40,reference:'ai-reference/qwen/standard.jpg (ZipZipPipe, Pixiv p12)',scope:'Authored indigo folding leaf, radial pleats, ivory inner staves and guards, sparse blossom print and linked blue tassel.',localHub:[36,73],preserved:'Standard and native target palm geometry, object transforms and grip masks; separate bag paint and placement.'},
  gripContact:{round:48,reference:'The portrait and body construction show bent fan fingers covering the handle and a weighted bag chain leaving the lowered fingertips.',construction:'A short fan shank supports the original pivot; the painted distal pads turn across it. Linked chain legs lead from a small apex clasp to the bag hardware, with independent drop clearance for native held poses.'},
  bagWrist:{round:54,reference:'The portrait shows a lowered wrist, unequal hanging fingertips and a chain passing between the curled thumb and forefinger.',construction:'The standard palm descends from the existing forearm blend and turns into unequal finger pads. The hook moves into the thumb and forefinger gap. Near and far chain legs keep distinct metal values and align each link with the weight-bearing direction.'},
  collarSeam:{round:49,reference:'The standard portrait shows one collar panel raised along the neck and the other opening across the chest. The front A-pose clarifies the opposed closures and side-mounted pendant chains.',construction:'Graduated stand faces meet over a folded front placket; five closures follow its center edge. The two collar sides anchor the ornament chains.'},
  sleeveTurns:{round:52,reference:'The standard portrait and A-pose show unequal elbow-suspended sleeve panels, curled lining and an embroidered edge.',construction:'Separate standard sleeve profiles follow the gravity of the raised fan side and lowered bag side. Fold valleys and silk reflections run continuously from the respective elbow folds toward curved hems. Compatibility uses the same paint construction at its original sleeve and wrist registrations.'},
  sleeveFoldWeight:{round:55,reference:'The standard sleeve folds open diagonally from the loaded arm and settle into a deep blue inside face. The shadows turn again toward the hanging hem.',construction:'The inner lining is darker than the sleeve face. A tapered oblique crease at the elbow feeds into the longer shadow valley. Both sleeve silhouettes and wrist openings retain their previous placements.'},
  sleeveSuspension:{round:59,reference:'The portrait and body studies distinguish the lift under the raised forearm from the loaded lowered side.',construction:'Mixed sleeve roots follow the actual upper-arm and forearm anchors. The raised sleeve folds under the wrist, turns into an inner face and hangs to a higher hem. The lowered sleeve falls farther from a lower root with its own turned lining. The standard fan forearm and glove turn together from the fixed elbow, carrying the measured fan grip.'},
  shoulderWrap:{round:70,iteration:'R10',humanFinding:'HUM-R08-01 / HUM-R08-06',references:['ai-reference/qwen/standard.jpg','ai-reference/qwen/a-pose.png'],construction:'R08 adds anatomically masked gold upper-arm bands, their lower contact shadows and thin white bodice facings while preserving the confirmed cold-shoulder opening, shoulder/elbow/wrist anchors and complete native hand parcels. Sleeve-load valleys and selective ridges now interrupt the long fields. R06 straight-cut pointed cloak hems and their returned facings replace the rounded lower turns in standard and native poses. The back-only waist contour falls without the old lateral notch, and the bag-side front fold exposes a wider dark return with its own lit edge. The fore and aft cloth faces share the shoulder crests. A broad turn from the shoulder releases gradually through the waist. Its long folded point ends above the blue and white hems, with a narrow interior return. The far front flap drops behind the visible fan forearm; the near flap wraps over the outer upper arm, with a continuous lining folding below the elbow. Its open turn sits outward from the waistband and casts separately clipped shadows on the waist and sleeve.'},
  footwearContact:{round:67,iteration:'R07',finding:'QW-R06-03 / standard free foot only',reference:'The standard portrait and body construction show the weight on a forward foot and an inward, slightly higher rear toe. The three-view reference shows fine ankle jewelry and a dark pump with an open instep.',construction:'R07 keeps the native calf and its y194.7–198.1 blend, proximal ankle endpoints, inward free-foot axis and lift above the support foot. The distal contour now separates an Achilles-to-heel pad, a concave arch, a fuller forefoot and unequal toe pads; short heel/arch shade and an instep ridge replace the old continuous long side wash. The standard rear pump keeps its outer silhouette, placement, jewel and ankle chain; only its inner quarter rises along the new arch so the sole-side crease stays beneath the shoe upper. The front pump, front leg, knees, pelvis and target-native feet are unchanged. This is an authored standard-pose anatomical interpretation under the existing shoe, not a reconstructed hidden bare foot from the reference.'},
  skirtRevision:{round:67,iteration:'R07 released',nativeVisualReferences:['1001072-442 shape0 p0.s13','1017290-421 shape0 p10.s0','1018139-421 shape0 p2.s4','1031454-442 shape0 p19.s0'],nativeScope:'Visual construction references only for the new skirt; no patch transplant or geometry copied. Waist fan pressure, curved long folds, local dark returns and a separately sewn upper blue leaf with cast shadow and woven edge.',scope:'The cape and its pointed returns now belong to the outer clothing, independently of the continuous blue-violet skirt. The skirt carries its own curved hem and reveals a lower light petticoat with separate pleat pockets. The cream front remains a visible face of the inner layer.',references:['ai-reference/qwen/standard.jpg','ai-reference/qwen/a-pose.png','reference-20-looks/native-01.png','reference-20-looks/native-04.png','reference-20-looks/native-06.png'],preserved:'Waist registration, standard legs, native shoe offsets, sleeve silhouettes and props.'},
  headwearRevision:{round:44,referenceOrder:['ai-reference/qwen/standard.jpg','ai-reference/qwen/a-pose.png','ai-reference/qwen/README.md','ai-reference/qwen/A-POSE.md'],sourceSHA256:['3dfe6fafc0531d1bf3fd0a72556c91d53253b377ac52355bb127e54020d55114','6746c7644d928e3ac4ff0aa16fca5017f983da74fd74d79e7d3c55a88aa37cf7','c3429b008ffdb3269bd94ed714ee6e54cb3b87f5bbf74a57faa34372a339e998','35988c0092bd173f1b4ec94009eb97a95ce61892528ad60db0c9bfaf74e5510d'],scope:'The standard portrait supplies the same-side pale silk bow, beads and blue hanging drop. The A-pose documentation is secondary and limits the updated turnaround to drape construction; the original front design and colors govern the ornament.',preserved:'Crest and hat crown, sleeve, braid, hand poses, held objects, layered hem and both shoes.'},
  hatSeating:{round:47,visibleReference:'The standard portrait shows ivory silk gathered around the lower edge of the dark tilted cap. The front and side views clarify the turned end at the crown.',construction:'The hat shifts 1.25 stage units inward and down from R46. The authored pleated edge turns over the right end and casts a tapered contact shadow within the headwear layer.',compatibility:'Native-pose variants use the same headwear. The face, features and both hair layers retain their registrations.'},
  pose:`Viewer-left native palm supports the floral fan at (${nativeArms.upper.screenLeft.palmDirectionPoint.map(x=>x.toFixed(2)).join(',')}); dedicated continuous palm/wrist/forearm folds upright beside the chest, preserving the established grasp anchors and rounded upper-arm/elbow rather than the old outward presentation arm. Viewer-right mirrored native palm lowers the soft bag at (${nativeArms.upper.screenRight.palmDirectionPoint.map(x=>x.toFixed(2)).join(',')}). Native curves/paint are retained instead of forcing the old hand positions. Robe conceals pelvis/knees; lower body keeps official1000502 close stance.`,
  proportions:{canvas:[140,226],neckBase:[70,55],shoulders:[nativeArms.upper.screenLeft.shoulder,nativeArms.upper.screenRight.shoulder],waist:[69.5,88],hip:[71.5,112],knees:'Official1000502 source placement retained',ankles:[[56.8,200],[69.3,200]],soleY:216.5,head:'Original Fashion face geometry remains unchanged'},
  sources:['1000016-436.swf','1000017-448.swf','1000018-406.swf','1000502-406.swf','1023350-421.swf','1023351-421.swf','1023352-421.swf','1028934-421.swf','1001072-442.swf','1014731-482.swf','1014731-402.swf','1026875-482.swf','1014947-482.swf','1017384-430.swf','1017384-448.swf','1017290-421.swf','1026879-482.swf','1017617-421.swf'],
  nativeBorrowing:[{source:'1000016-436.swf',part:'neck/torso',transformation:'Native neck and thorax/paint retained in overlapping source-space clips y<=61.5 and y>=60.5. Original default study undergarment retained; not invented uncovered anatomy. No transform.'},{source:'1000502-406.swf',part:'abdomen/front-leg/rear calf',transformation:'Official F_1_0 narrow crossed stance. Native placed shape0 and shape2 are retained; the source rear calf shape1 feathers out over y194.7–198.1 into the authored distal foot. Original placement matrices and default study undergarment carry through.'},...nativeArms.provenance,hair.provenance],
  changes:['20261110 Round4 after R31(93/90/97): STANDARD distal palm/wrist/forearm rebuilt as one curved contour with unequal rounded fingertips and a single continuous skin paint partitioned into complementary body/hand/glove clips. Native target compatibility hands/stubs remain unchanged; chest-side anchors, improved shoulder/elbow and original legs stay. Sleeve returned face is now softly curved with local swelling and thinning rather than a long constant hard triangle; head keeps thick side-sweep with less uniform curved lock planes and own braid-knot widths/curvatures/sheen spacing. Ivory skirt receives an actual waist-hung1017290 native gradient/pressure construction with printed roses excluded. Current candidate remains unscored.','20261110 Round3 after R28(88/88/95): restored complete thick swept cap and rounded braid root beneath the retained native fine paint; small reference-like open smile. White bodice now uses complete1001072 fitted cloth construction; the actual1017384-448 sleeve paint is re-sewn by shoulder/elbow/wrist and into outer/returned casing faces, retiring skirt pressure pasted into sleeves. Fan rebuilt as pleated annular paper leaf, open inner bones, tapered staves, pivot and handle; pouch receives sewn return/gusset and contact hardware. Standard curled native hands/stubs and chest fan anchors remain byte-identical; upper-arm contour/deltoid and elbow paint are rounded with changing width. Current candidate remains independently unscored.','20261110 post-R27 pose repair: standard left fan palm now[49,76], wrist[45,82], grip[49,78], elbow[41.5,108.5]; actual native curled hand/complete stub and forearm mirror/translate together, with explicit upper-arm/elbow reconnection. Fan roots pass through the actual glove fingers split into rear palm and front fingers. Native target-compatibility hands/stubs remain untouched, while fan contact is moved from fingertips to wrist/palm interior and bag loop is closed. Full generic1014731 shoulder curls are removed; original fine crown paint is constrained to a Qwen-specific forehead sweep, preserving the side braid and blue-purple hue family. Suspended native cloth pressure is anchored at each actual elbow. Scores pending new independent review.','20261110 human-calibrated revision: complete original1014731 side-part crown/temple curls replace generic broad swept fringe while Qwen interlaced braid and hat remain; matching original402 root file replaces runtime slot dependency. Fitted chest volume, waistband compression and curved ivory return shadows follow authored Qwen bodice/robe boundaries; elbow pressure is masked by the actual unchanged native arm contours. At that first pre-R27 candidate, standard full anatomy and fan/bag contacts remained unchanged; the later R27 pose repair above intentionally changes the standard fan arm.','Fifth pass after round15 mixed92: complete native long hair mother with source outer curves replaces all six authored long masks; whole waist-hung native cloth pressure systems replace old broad skirt strips, new suspended sleeve main pressure/return continuity. Native standard body/arm/palms remain byte-identical. No new independent score.','Fourth material pass after round8 mixed90: same accepted native standard arms/palms/body retained byte-for-byte; six own complete rooted rear locks now hold source-derived internal long/short paint fields without scale, and authored sleeve/skirt panels receive pressure/return/hem thickness at local anchors. Material snapshot includes explicit used/unused source provenance; no native commodity replaces Qwen design.','Complete dedicated posed mannequin with full native narrow crossed legs/feet, native neck/thorax/abdomen and rigidly posed full native asymmetric fan/bag arms. The identical body component strings form the dressed body.','Original local arm/palm skin planes, waist, knee/calf/ankle contours are preserved from verified native parts instead of hand approximations; default study undergarments remain visible in the mannequin.','After rejected mixed round 1 (integration50/identity83), the qipao bodice receives broad hanging embroidered indigo sleeves, shoulder openings, measured gauntlet contacts and a chest chain pendant.','Curved diagonal overlapping skirt layers replace the earlier straight panel impression, retaining the asymmetric ivory front, blue underskirt, indigo robe, petticoat, embroidery and tassels.','The floral fan and soft gathered embroidered fabric bag replace generic ornament and hard purse impressions; their standard left/right palm contacts remain independent of pose-aware mixed variants.','After round2, native402 root shell joins new unequal long rear locks; the fine original authored three-strand braid is retained with short return accents and its older duplicate removed. Original small crown/face are retained with explicit provenance. Standard shoes follow the official1000502 feet; twelve mixed target shoe variants use original physical415/418 binding offsets.','A separate unscored compatibility manifest supplies fourteen layers and seven anatomy pieces per repaired native target; selected native body boundaries and full forearm-stub hand parcels retain their target coordinates.'],
  uncertainties:['The robe hides pelvis and knees in the standard reference; official native 1000502 close stance is used as a perceptual match, not a claim to reconstruct the hidden exact pose.','Standard left fan palm moved outward and right bag palm down slightly to retain full natural native arm/palm curves. Pose likeness must be rejudged; old authored hand coordinates are not treated as fixed anatomy.','Matching selected torso slices does not prove fusion 98 or illustration likeness 90. Independent native/AI mixture review remains required.','Native hair paths and prior authored locks are retained as described, so this is not claimed to be entirely new hand-authored hair geometry.','The study retains the original default bra/shorts. It is an undressed wardrobe mannequin, not a claim to know the concealed nude anatomy.']
 }};
}

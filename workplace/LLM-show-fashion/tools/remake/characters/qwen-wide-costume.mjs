import {qwenSewnArmPaint,qwenSewnHangingFaces} from './qwen-sewn-materials.mjs';
import {materialPaint} from './qwen-material.mjs';
import {path as p,line as l,group as g,clip,brush} from '../../fashion-brushwork.mjs';
import {namespace} from '../../fashion-character.mjs';

const C={edge:'#3e466c',dark:'#283455',blue:'#576ea5',mid:'#8195c4',ivory:'#fbf8ff',gold:'#baa57f',glint:'#e6d3aa'};
const tag=(name,s)=>g('qwen-round2-'+name,s);
const point=a=>a?.point||a;
const xy=a=>a.map(v=>Number(v.toFixed(3))).join(' ');
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k];
const unit=(a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],n=Math.hypot(x,y)||1;return [x/n,y/n];};
const normal=u=>[-u[1],u[0]];
export const STANDARD_QWEN_UPPER={
 screenLeft:{shoulder:[55.2,55.6],elbow:[43,94],handAttachment:[37.8,87],anatomicalWrist:[36,77],palmDirectionPoint:[33,73]},
 screenRight:{shoulder:[81.5,60.1],elbow:[94,96],handAttachment:[104.4,121.7],anatomicalWrist:[104,123],palmDirectionPoint:[106,128]}
};

function plum(x,y,r=1,c=C.gold){let s='';for(let i=0;i<5;i++)s+=`<g transform="translate(${x} ${y}) rotate(${i*72})">${p(`M0 0C${-r} ${-.4*r} ${-.8*r} ${-1.3*r} 0 ${-r}C${r*.7} ${-r} ${r*.6} ${-.2*r} 0 0Z`,'none',c,.13)}</g>`;return s;}
function sprig(x,y,s=1,c=C.gold){return `<g transform="translate(${x} ${y}) scale(${s})">${l('M0 0C-1.9-5.8-.5-10.8 2.8-15.1M-.3-5C2.1-5.7 4.1-7 5-9.2M.3-10.7C-1.6-11.1-3.5-12-4.8-14',c,.17)}${plum(2.8,-15.1,1.3,c)+plum(5,-9.2,.95,c)+plum(-4.8,-14,.9,c)}</g>`;}

function standardHangingDrape(side){
 if(side==='screenLeft')return {
  tip:[12.8,176.8],returnTip:[29.2,192.1],
  fall:'M33.6 106.7C31.5 109.7 29.4 118.2 26.5 131.7C23.1 147.1 17 157.7 13.4 169.2C12.1 172.1 12.2 174.7 12.8 176.8L29.2 192.1C32.4 187.3 33.8 183.5 34.7 179.4C35.6 176 35.6 172.6 35.5 169.7C35.2 157.1 38.4 146.4 42.8 133.2C45.7 124.2 46.6 118.6 43.8 112C41.6 107.7 37.4 106.3 33.6 106.7Z',
  lining:'M41 110C43.7 117.3 42.9 125.5 39.3 135.1C35.8 144.8 32.6 158.6 32.7 166.8C32.8 175.9 30.8 182.8 26.6 186.6L29.2 192.1C32.5 187.5 35.5 180.1 36.2 175.3C37 165.6 36.9 157.7 39.3 148.2C41.7 137.8 46.1 126.8 45.7 119.2C45.4 115.4 43.7 111.9 41 110Z',
  piping:'M31.6 114.1C29 125.3 28.7 132.7 24.9 143.9C20.6 156.9 16.6 168.3 15.5 177.6L28.9 189.2',
  foldedHem:'M12.8 176.8L29.2 192.1L28.4 188.5L15.1 175.8L14.9 173.7Z',
  sheen:'M33.9 114.1C33.1 125.5 31.1 134.9 27.2 145.5C23.4 157.1 18.9 168.1 18.3 175.5C17 171.2 19.4 161.4 23.6 150C29.6 133.7 30.9 123.8 33.9 114.1Z',
  core:'M38.3 110.8C37.1 122.4 30.4 126.9 27.1 136.9C31.5 134.5 35.6 131 38.9 126.8C37.7 136.8 32.1 146.8 28.8 158.6C26.2 168 25.6 179 29.1 184.9C31.5 179.5 31.3 169.6 34.9 157.4C38.1 145.7 44.5 132.8 44 119.6C43.7 115.6 41.1 111.8 38.3 110.8Z',
  foldTip:'M29.5 134.1C32.8 130.2 36.4 125.8 38.2 120.3C39.1 123.4 37.5 128 34.2 130.6C32.7 132 31 133.1 29.5 134.1Z',
  liningLight:'M39.8 136.5C36.7 147.2 35.3 156.3 35.1 165.4C34.9 174.1 33.6 180.5 30.3 184.4C32 178.4 33.5 174 33.4 166.4C33.1 157.5 35.8 145.9 39.8 136.5Z',
 };
 return {
  tip:[124.4,176.6],returnTip:[107.9,193.1],
  fall:'M99.8 93.9C104.8 97.3 105.8 106.7 108.3 115.3C112.1 127.9 116.5 137.1 119.1 149.3C121.8 160 124.1 169.7 124.4 176.6L107.9 193.1C107.7 187 105.1 184 103.7 178.6C101.6 171.2 103 163.2 102.2 154C101 140.9 96.7 134.7 93.2 123C90.4 112.4 89.1 105.6 90.4 99.3C91.4 94.7 95.9 92.6 99.8 93.9Z',
  lining:'M92 98.3C91.3 106.7 93.1 117.2 97.5 126.1C101.7 134.6 105.2 143.1 106.1 151.1C107.5 161.9 105.5 169.7 108.4 177.5C109.6 180.6 111.3 183.2 113.4 185.3L107.9 193.1C106.3 185.8 104.7 183.4 103.4 178.7C101.8 172.4 103 163.1 102 152.3C101 142.3 98.1 134.6 94.3 126.8C89.6 117.5 88.9 107 90.4 99.3Z',
  piping:'M101.1 100.2C104.6 107.6 105.1 117.5 111.1 129C116.3 138.7 120.5 153.2 122.1 165.7C122.8 171.3 122.6 174.7 121.7 176.8L109.4 189.4',
  foldedHem:'M124.4 176.6L107.9 193.1L108.4 189.2L122.1 175.9L122.9 172.5Z',
  sheen:'M100.4 103.5C103 114.1 107.7 122.7 112 133.1C116.7 144 120.1 158.2 120.4 168.7C118.1 158.3 115.5 146 109.8 134.1C104.6 123.4 101.1 113.8 100.4 103.5Z',
  core:'M93.8 98.7C95.4 108.2 100.4 113.5 107.4 118.4C111.4 121 113 125.2 114.7 129.4C111.2 126.4 107.3 126.3 102.8 123.1C104.1 130.3 110.6 136.9 113.5 148.3C116.1 158.6 113.9 169.7 114.2 180.4C111 172.4 110.8 155.5 106 146.6C101.5 136.5 96.5 128.9 94.1 118.6C92.4 111.9 91.6 104.3 93.8 98.7Z',
  foldTip:'M96.8 108.1C101.3 114.8 109.4 117.3 112.2 124C107 120.8 102.9 119.8 100 115.6C98.8 113.9 97.7 111.1 96.8 108.1Z',
  liningLight:'M95 118.1C98.4 128.1 104.1 135 105.7 145.4C107.7 158.1 105.7 170.8 109.9 180.8C105.4 172.8 105.3 161.7 104.2 149C103.2 138.7 97.7 130.6 95 118.1Z',
 };
}

function mixedHangingDrape(S,E,A,outer){
 const upper=unit(S,E),forearm=unit(E,A);
 const raised=A[1]<E[1]-7;
 const grip=add(E,forearm,Math.hypot(A[0]-E[0],A[1]-E[1])*(raised?.68:.44));
 const upperJoin=add(E,upper,-7);
 const outerRim=[grip[0]+outer*4.4,grip[1]+.8];
 const innerRim=[grip[0]-outer*4.7,grip[1]+1.8];
 const elbowTurn=[E[0]-outer*5.9,E[1]+4.3];
 const [x,y]=outerRim;
 const reach=Math.max(1,Math.min(7,outer*(grip[0]-E[0])+4));
 const tip=[Math.max(15,Math.min(125,E[0]+outer*(19+reach))),Math.max(155,Math.min(184,E[1]+(raised?73:88)))];
 const [tx,ty]=tip;
 const returnTip=[tx-outer*(raised?16.5:14.6),ty+(raised?9.5:7.1)];
 const [rx,ry]=returnTip;
 const length=ty-y,first=y+length*.22,middle=y+length*.51,last=y+length*.78;
 const outerBow=x+outer*(raised?8:5);
 const rim='M'+xy(outerRim);
 const end=`L${rx} ${ry}`;
 const midX=x+(tx-x)*.57+outer*3.5,midY=y+length*.54;
 const fall=rim+`C${outerBow} ${first} ${midX-outer*1.9} ${midY-length*.12} ${midX} ${midY}C${midX+outer*1.9} ${midY+length*.14} ${tx-outer*.8} ${last} ${xy(tip)}`+end+
  `C${rx-outer*4.3} ${ry-13} ${elbowTurn[0]+outer*2.7} ${middle} ${xy(elbowTurn)}C${elbowTurn[0]-outer*4.1} ${elbowTurn[1]-5.2} ${xy(upperJoin)} ${xy(innerRim)}Q${grip[0]} ${grip[1]-3.5} ${xy(outerRim)}Z`;
 const lining=rim+`C${x-outer*2.2} ${y+6} ${elbowTurn[0]+outer*7.3} ${elbowTurn[1]+4} ${elbowTurn[0]+outer*4.3} ${elbowTurn[1]+9.4}C${elbowTurn[0]+outer*4.8} ${middle} ${rx+outer*4.3} ${ry-13} ${rx+outer*5.6} ${ry-.9}Q${rx+outer*2.6} ${ry+1.2} ${xy(returnTip)}C${rx-outer*4.3} ${ry-13} ${elbowTurn[0]+outer*2.7} ${middle} ${xy(elbowTurn)}C${elbowTurn[0]-outer*4.1} ${elbowTurn[1]-5.2} ${xy(upperJoin)} ${xy(innerRim)}Q${grip[0]} ${grip[1]-3.5} ${xy(outerRim)}Z`;
 const piping=`M${x-outer*1.4} ${y+5.7}C${outerBow-outer*1.5} ${first} ${midX-outer*3.2} ${midY-length*.12} ${midX-outer*1.4} ${midY}C${midX+outer*.5} ${midY+length*.14} ${tx-outer*2.4} ${last} ${tx-outer*1.5} ${ty-.3}L${rx+outer*.7} ${ry-1.9}`;
 const foldedHem='M'+xy(tip)+end+`L${rx+outer*.4} ${ry-2.8}L${tx-outer*1.9} ${ty-.5}Z`;
 const sheen=`M${x-outer*1.2} ${y+9}C${outerBow-outer*2} ${first+7} ${tx-outer*9.5} ${last} ${tx-outer*4.7} ${ty-3}C${tx-outer*12.3} ${last} ${outerBow-outer*4.6} ${first+7} ${x-outer*1.2} ${y+9}Z`;
 const core=`M${x-outer*3.8} ${y+3.5}C${grip[0]+outer*2.7} ${y+12} ${elbowTurn[0]+outer*7.7} ${first+7} ${elbowTurn[0]+outer*8.8} ${middle}C${elbowTurn[0]+outer*12.2} ${last-8} ${rx+outer*11.1} ${ry-13.9} ${rx+outer*7.6} ${ry-3.4}C${rx+outer*7.3} ${ry-18.2} ${elbowTurn[0]+outer*7.1} ${last-9} ${elbowTurn[0]+outer*6.8} ${middle}C${elbowTurn[0]+outer*4.9} ${first+7} ${grip[0]+outer*1.3} ${y+7.8} ${x-outer*3.8} ${y+3.5}Z`;
 const foldTip=`M${x-outer*1.6} ${y+3.2}C${x+outer*.2} ${y+7.5} ${elbowTurn[0]+outer*9.4} ${first+2} ${elbowTurn[0]+outer*9.8} ${first+12}C${elbowTurn[0]+outer*7.7} ${first+5.9} ${grip[0]+outer*2.7} ${y+11} ${x-outer*1.6} ${y+3.2}Z`;
 const liningLight=`M${innerRim[0]} ${innerRim[1]+3}C${innerRim[0]-outer*1.1} ${first+2.5} ${elbowTurn[0]+outer*2.8} ${middle} ${rx+outer*3.2} ${ry-3.5}C${elbowTurn[0]-outer*1.1} ${middle+2} ${elbowTurn[0]-outer*3.4} ${first+2} ${innerRim[0]} ${innerRim[1]+3}Z`;
 const returnEdge=`M${x-outer*.6} ${y+3.4}C${x-outer*3.1} ${y+9.3} ${elbowTurn[0]+outer*5.7} ${elbowTurn[1]+4.7} ${elbowTurn[0]+outer*4.7} ${elbowTurn[1]+11}`;
 return {tip,returnTip,fall,lining,piping,foldedHem,sheen,core,foldTip,liningLight,returnEdge};
}

function r08SuspendedLoad(name,E,tip,outer){
 const root=[E[0]+outer*3,E[1]+5],axis=unit(root,tip),n=normal(axis),length=Math.hypot(tip[0]-root[0],tip[1]-root[1]);
 const at=(t,v,r)=>[root[0]+axis[0]*length*t+n[0]*v,root[1]+axis[1]*length*t+n[1]*v,r];
 return tag(name+'-r08-loaded-folds',
  brush(name+'-r08-main-valley',[at(.02,0,.05),at(.19,outer*2,1.3),at(.44,outer*4,2.5),at(.63,outer*2.8,2.8),at(.82,outer*3.4,1.1),at(.96,outer*2,.04)],'#1f2a4b',.53)+
  brush(name+'-r08-broken-ridge',[at(.09,-outer*.8,.02),at(.28,outer*.4,.53),at(.45,outer*1.3,.71),at(.57,outer*.8,.04)],'#b7c4e1',.48)+
  brush(name+'-r08-lower-return',[at(.64,outer*.1,.02),at(.76,outer*1.1,.6),at(.88,outer*1.8,.32),at(.94,outer*1.2,.02)],'#a2b2d4',.46)+
  brush(name+'-r08-root-fork',[at(.04,0,.03),at(.14,-outer*2.2,.62),at(.27,-outer*2.9,.04)],'#303553',.66));
}

function r09HangingReturn(name,E,tip,returnTip,outer){
 const root=[E[0]+outer*7,E[1]+12],end=[(tip[0]+returnTip[0])/2,(tip[1]+returnTip[1])/2-3];
 const axis=unit(root,end),n=normal(axis),length=Math.hypot(end[0]-root[0],end[1]-root[1]);
 const at=(t,offset,r)=>[root[0]+axis[0]*length*t+n[0]*offset,root[1]+axis[1]*length*t+n[1]*offset,r];
 return tag(name+'-r09-returning-hanging-face',
  brush(name+'-r09-cavity',[at(.01,0,.04),at(.18,outer*.5,.9),at(.39,-outer*1.2,2.3),at(.55,-outer*.3,1.7),at(.7,outer*1.8,1.5),at(.86,outer*.9,.5),at(.99,outer*1.5,.01)],'#192641',.61)+
  brush(name+'-r09-facing-light',[at(.08,-outer*.6,.01),at(.29,-outer*2.2,.45),at(.43,-outer*2.8,.75),at(.54,-outer*1.7,.03)],'#a8b9da',.66)+
  brush(name+'-r09-lower-light',[at(.65,outer*.1,.01),at(.75,outer*.8,.56),at(.87,outer*.3,.24),at(.93,outer*.4,.01)],'#b9c6df',.55)+
  brush(name+'-r09-short-return',[at(.51,outer*1.5,.01),at(.56,outer*2.5,.66),at(.59,outer*1.5,.1)],'#111f39',.7));
}

function r10SuspendedFlap(name,E,tip,returnTip,outer){
 const root=[E[0]+outer*7,E[1]+12],end=[(tip[0]+returnTip[0])/2,(tip[1]+returnTip[1])/2-2];
 const u=unit(root,end),n=normal(u),length=Math.hypot(end[0]-root[0],end[1]-root[1]);
 const at=(t,v)=>xy([root[0]+u[0]*length*t+n[0]*v,root[1]+u[1]*length*t+n[1]*v]);
 const edge=`M${at(.08,0)}C${at(.3,outer*3)} ${at(.4,-outer*2)} ${at(.57,outer*.4)}C${at(.69,outer*3)} ${at(.83,outer*3)} ${at(.91,outer*.3)}`;
 const face=edge+`Q${at(.83,-outer*4)} ${at(.7,-outer*4.3)}C${at(.49,-outer*2)} ${at(.31,-outer*4)} ${at(.08,0)}Z`;
 const key=name+'-r10-turned-face';
 return `<defs><linearGradient id="${key}" x1=".1" y1=".12" x2=".83" y2=".82"><stop stop-color="#27375c"/><stop offset=".32" stop-color="#7288b4"/><stop offset=".53" stop-color="#a0b3d4"/><stop offset=".74" stop-color="#4a628e"/><stop offset="1" stop-color="#263a62"/></linearGradient></defs>`+
  p(face,`url(#${key})`,'#27385b',.22)+
  l(edge,'#172742',1.12,'opacity=".8"')+l(edge,'#a4b5d3',.35,'opacity=".77"')+
  p(`M${at(.54,outer*.1)}Q${at(.64,outer*2.5)} ${at(.72,outer*2.2)}L${at(.68,-outer*.6)}Q${at(.6,outer*.1)} ${at(.54,outer*.1)}Z`,'#1b2d4c')+
  l(`M${at(.62,-outer*1.6)}Q${at(.68,-outer*2.1)} ${at(.73,-outer*2.2)}M${at(.77,-outer*1.7)}Q${at(.82,-outer*.5)} ${at(.85,-outer*.9)}`,'#cfbb96',.21);
}

// R11: short, converging pressure folds and two soft turned pockets. These
// are local to the actual elbow/hem frame; no shoulder, cuff or hem moves.
function r11SoftPressureReturns(name,E,tip,returnTip,outer){
 const root=[E[0]+outer*6,E[1]+11],end=[(tip[0]+returnTip[0])/2,(tip[1]+returnTip[1])/2-3];
 const u=unit(root,end),n=normal(u),length=Math.hypot(end[0]-root[0],end[1]-root[1]);
 const at=(t,v)=>xy([root[0]+u[0]*length*t+n[0]*v,root[1]+u[1]*length*t+n[1]*v]);
 let paint='';
 for(const [i,t] of [.27,.57].entries()){
  const w=i?3.6:4.8,h=i?.14:.18,key=name+'-r11-soft-return-'+i;
  const edge=`M${at(t-.12,-outer*w)}C${at(t-.04,-outer*(w+1.8))} ${at(t+.03,outer*3.8)} ${at(t+h,outer*.2)}`;
  const face=edge+`C${at(t+.03,-outer*1.8)} ${at(t-.02,-outer*3.1)} ${at(t-.12,-outer*w)}Z`;
  const underside=`M${at(t-.12,-outer*w)}C${at(t-.02,-outer*(w+1.6))} ${at(t+.06,outer*4.3)} ${at(t+h,outer*.2)}C${at(t+.045,outer*2.3)} ${at(t-.015,-outer*(w+2.6))} ${at(t-.12,-outer*w)}Z`;
  paint+=`<defs><linearGradient id="${key}" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#38486b"/><stop offset=".42" stop-color="#7889b0"/><stop offset=".65" stop-color="#9faed0"/><stop offset="1" stop-color="#3a4d75"/></linearGradient></defs>`+
   p(face,`url(#${key})`)+p(underside,'#182844','none',0,'opacity=".9"')+
   l(edge,'#b8c5df',.25,'opacity=".72"')+
   l(`M${at(t-.18,outer*.3)}Q${at(t-.07,-outer*2.5)} ${at(t+.035,outer*1.3)}M${at(t-.11,outer*2.2)}Q${at(t-.02,-outer*.4)} ${at(t+.06,outer*1.5)}`,'#1f2d4c',.35,'opacity=".78"');
 }
 return tag(name+'-r11-soft-pressure-returns',paint);
}

function r12SleevePleats(name,E,tip,returnTip,outer){
 const root=[E[0]+outer,E[1]+9],end=[(tip[0]+returnTip[0])/2,(tip[1]+returnTip[1])/2-3];
 const u=unit(root,end),n=normal(u),length=Math.hypot(end[0]-root[0],end[1]-root[1]);
 const at=(t,v)=>xy([root[0]+u[0]*length*t+n[0]*v,root[1]+u[1]*length*t+n[1]*v]);
 let paint='';
 // Each broad facing rolls into a short, deeply shaded return; the folds
 // converge near elbow tension and relax before the next descending face.
 for(const [i,[t,width,drop]] of [[.04,9.2,.29],[.36,5.1,.12],[.71,7,.2]].entries()){
  const key=name+'-r12-pressure-facing-'+i;
  const edge=`M${at(t,-outer*width)}C${at(t+.035,-outer*(width*.38))} ${at(t+.10,outer*4.1)} ${at(t+drop,outer*.9)}`;
  const face=edge+`C${at(t+.11,-outer*2)} ${at(t+.025,-outer*(width+1.6))} ${at(t,-outer*width)}Z`;
  const cavity=`M${at(t+.015,-outer*width)}C${at(t+.08,-outer*2)} ${at(t+.15,outer*4)} ${at(t+drop,outer*.9)}Q${at(t+.14,outer*1.1)} ${at(t+.1,-outer*1.8)}Q${at(t+.04,-outer*(width+1.3))} ${at(t+.015,-outer*width)}Z`;
  paint+=`<defs><linearGradient id="${key}" x1="0" y1="0" x2=".75" y2="1"><stop stop-color="#354468"/><stop offset=".35" stop-color="#6e82ad"/><stop offset=".54" stop-color="${['#91a9c8','#6b80a5','#a2b3d0'][i]}"/><stop offset=".72" stop-color="#536c99"/><stop offset="1" stop-color="#263b60"/></linearGradient></defs>`+
   p(face,`url(#${key})`,'#293b60',.16)+p(cavity,'#18253f','none',0,'opacity=".9"')+
   l(edge,i===1?'#7189ad':'#a3b5d5',i===1?.2:.32,'opacity=".82"')+
   l(`M${at(t-.035,-outer*2.2)}Q${at(t+.04,-outer*2.6)} ${at(t+.1,outer*.3)}M${at(t+.02,outer*3)}Q${at(t+.065,outer*1.6)} ${at(t+.11,outer*.4)}`,'#203151',.28,'opacity=".82"');
 }
 // R13: short hanging valley diverges from the elbow, instead of a full-height bright stripe.
 paint+=p(`M${at(.03,outer*1.8)}C${at(.12,outer*5.1)} ${at(.25,outer*6.2)} ${at(.45,outer*4.4)}Q${at(.23,outer*2.6)} ${at(.03,outer*1.8)}Z`,'#1e2d4c','none',0,'opacity=".7"');
 return tag(name+'-r13-unequal-elbow-loaded-pleat-faces',paint);
}

// R15: the sleeve folds converge on the actual elbow, then die into the
// upper-arm volume. This paint follows each native target's arm axes.
function r15ElbowCompression(name,E,u,n,outer){
 const at=(along,across)=>xy(add(add(E,u,along),n,across));
 let paint='';
 for(const [i,[start,spread,finish]] of [[-23,5.6,-7],[-12,-4.3,1],[-5,3.9,8]].entries()){
  const edge=`M${at(start,spread)}C${at(start+4,spread*.6)} ${at(finish-3,-outer*1.2)} ${at(finish,0)}`;
  const face=edge+`Q${at(finish-4,outer*1.5)} ${at(start+3,spread+outer*1.9)}Q${at(start,spread+outer*.6)} ${at(start,spread)}Z`;
  paint+=p(face,['#233354','#182943','#304269'][i],'none',0,'opacity=".84"')+
   p(`M${at(start+1,spread-.25)}Q${at(start+6,spread*.48)} ${at(finish-1,-outer*.3)}Q${at(start+7,spread*.68)} ${at(start+1,spread-.25)}Z`,i===1?'#788bab':'#91a3c4','none',0,'opacity=".66"')+
   l(edge,'#b5c1d8',i===1?.13:.21,'opacity=".6"');
 }
 return tag(name+'-r15-elbow-compression-faces',paint);
}

function wideSleeve(name,side,a,armCoverage='',mixedFit=false){
 const S=point(a.shoulder),E=point(a.elbow),A=point(a.handAttachment),u=unit(S,E),n=normal(u),v=unit(E,A),m=normal(v);
 const U=add(S,u,13),outer=side==='screenLeft'?-1:1;
 const U1=add(U,n,5),U2=add(U,n,-5);
 const E1=add(E,n,7.5),E2=add(E,n,-7.5);
 const cuff=add(A,v,1.3),F1=add(cuff,m,5),F2=add(cuff,m,-5);
 const Q1=add(E,v,5),Q2=add(E,v,-3),nearC1=add(cuff,v,-8),nearC2=add(cuff,v,-7);
 const d=`M${xy(U1)}C${xy(add(U1,u,13))} ${xy(add(E1,u,-8))} ${xy(E1)}C${xy(add(E1,v,6))} ${xy(add(nearC1,m,5))} ${xy(F1)}C${xy(add(cuff,v,2))} ${xy(add(cuff,v,2))} ${xy(F2)}C${xy(add(nearC2,m,-5))} ${xy(add(E2,v,5))} ${xy(E2)}C${xy(add(E2,u,-9))} ${xy(add(U2,u,12))} ${xy(U2)}Z`;
 const drape=mixedFit?mixedHangingDrape(S,E,A,outer):standardHangingDrape(side);
 const {tip,returnTip,fall,lining,piping,foldedHem,sheen,core,foldTip,liningLight,returnEdge}=drape;
 const tone='qw-wide-'+name;
 const rootShade=`M${xy(add(U2,u,1))}C${xy(add(U2,u,18))} ${xy(add(E2,u,-7))} ${xy(E2)}C${xy(add(E2,v,6))} ${xy(add(F2,v,-5))} ${xy(F2)}L${xy(add(F2,m,2))}C${xy(add(nearC2,m,-1))} ${xy(Q1)} ${xy(Q2)}C${xy(add(E,u,-9))} ${xy(add(U2,u,16))} ${xy(add(U2,n,1.5))}Z`;
 const coverage=armCoverage?namespace(armCoverage,'qw-cloth-coverage-'+name):'';
 const cloth=coverage.replace(/#[a-f\d]{6}/gi,hex=>{
  const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),t=(c[0]*.25+c[1]*.5+c[2]*.25)/255,n=Math.max(0,Math.min(1,(t-.35)/.65)),lo=[36,49,79],hi=[84,107,153];
  return '#'+lo.map((v,i)=>Math.round(v+(hi[i]-v)*n).toString(16).padStart(2,'0')).join('');
 });
 const pressureMask='qw-human-arm-mask-'+name;
 const elbowPressure=p(`M${xy(add(E,u,-8))}C${xy(add(E,n,-2.6))} ${xy(add(E,v,1.7))} ${xy(add(E,v,8))}C${xy(add(E,v,3.5))} ${xy(add(E,m,2))} ${xy(add(E,n,2.7))}C${xy(add(E,u,-3))} ${xy(add(E,u,-5))} ${xy(add(E,u,-8))}Z`,'#152440','none',0,'opacity=".52"')+
 p(`M${xy(add(E,u,-6))}C${xy(add(E,n,2))} ${xy(add(E,v,2.5))} ${xy(add(E,v,8.5))}C${xy(add(E,v,4.7))} ${xy(add(E,m,1.2))} ${xy(add(E,n,.5))}C${xy(add(E,u,-2.6))} ${xy(add(E,u,-4))} ${xy(add(E,u,-6))}Z`,'#9aaaca','none',0,'opacity=".68"')+
 p(`M${xy(add(E,v,5))}C${xy(add(E,v,10))} ${xy(add(cuff,v,-5))} ${xy(add(cuff,v,-2))}C${xy(add(cuff,v,-7))} ${xy(add(E,m,-2.3))} ${xy(add(E,v,5))}Z`,'#293c63','none',0,'opacity=".72"');
 const raisedFold=A[1]<E[1]-7?p(`M${xy(add(add(E,u,-5.1),n,2.8))}C${xy(add(add(E,v,1.4),m,3.7))} ${xy(add(add(E,v,5.4),m,5.1))} ${xy(add(add(E,v,10.2),m,3.5))}C${xy(add(add(E,v,7.4),m,4.4))} ${xy(add(add(E,v,2.5),m,5))} ${xy(add(add(E,u,-5.1),n,2.8))}Z`,'#243054','none',0,'opacity=".72"')+
  l(`M${xy(add(add(E,u,-3.7),n,3.2))}C${xy(add(add(E,v,1.1),m,5))} ${xy(add(add(E,v,5),m,5.3))} ${xy(add(add(E,v,8.3),m,4.1))}`,'#91a3c8',.29,'opacity=".72"'):'';
 const [hemX,hemY]=returnTip;
 // The reference's geometric braid belongs to the cut hem, so construct it
 // along that seam in each pose rather than stamping a horizontal pattern.
 const hemAxis=unit(tip,returnTip),hemLength=Math.hypot(hemX-tip[0],hemY-tip[1]);
 const hemInside=[-outer*hemAxis[1],outer*hemAxis[0]];
 const hemAt=(along,inset)=>xy(add(add(tip,hemAxis,along),hemInside,inset));
 const count=7,step=(hemLength-3)/count;
 const braid=Array.from({length:count},(_,i)=>{
  const t=1.5+i*step;
  return `M${hemAt(t,1.25)}L${hemAt(t+step*.76,1.25)}L${hemAt(t+step*.76,2.85)}L${hemAt(t+step*.28,2.85)}L${hemAt(t+step*.28,2.05)}L${hemAt(t+step*.56,2.05)}`;
 }).join('');
 const hemBraid=clip(name+'-cut-hem-braid',fall,
  l(`M${hemAt(1,.8)}L${hemAt(hemLength-1,.8)}M${hemAt(1,3.4)}L${hemAt(hemLength-1,3.4)}`,C.gold,.19)+l(braid,C.gold,.19));
 const pendant=tag(name+'-cloak-hem-tassel',l(`M${hemX} ${hemY-1.1}q-.55 2.1 0 3.6`,'#b8a184',.27)+
  p(`M${hemX-.46} ${hemY+2.4}q-.15 2.4-.83 5.4q1.13.83 2.6-.03q-.83-2.67-.88-5.37Z`,'#6c7bab','#3d466c',.24)+
  l(`M${hemX-.16} ${hemY+3.1}l-.3 3.8`,'#b4c1e0',.18));
 const sewnPaint=qwenSewnArmPaint(name,side,a);
 const cuffSeam=along=>{
  const center=add(A,v,along);
  return `M${xy(add(center,m,6.5))}Q${xy(add(center,v,1))} ${xy(add(center,m,-6.5))}`;
 };
 const finish=l(cuffSeam(-2),'#dce0ee',.33)+l(cuffSeam(-.9),C.gold,.49);
 const pressure=sewnPaint+elbowPressure+raisedFold+r15ElbowCompression(name,E,u,n,outer);
 const nativeElbow=armCoverage?`<defs><mask id="${pressureMask}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226">${namespace(armCoverage.replace(/#[a-f\d]{6}/gi,'#ffffff'),'qw-human-mask-'+name)}</mask></defs><g mask="url(#${pressureMask})">${clippedCoverage(name+'-sewn',pressure)}</g>`:clip(name+'-human-elbow',d,pressure);
 const coveredMain=(armCoverage?clippedCoverage(name,cloth):p(d,`url(#${tone})`,C.edge,.44)+clip(name+'-sleeve-inside',d,p(rootShade,'#253354')+p(`M${xy(U1)}C${xy(add(U1,u,12))} ${xy(add(E1,u,-7))} ${xy(E1)}C${xy(add(E1,v,5))} ${xy(add(F1,v,-5))} ${xy(F1)}L${xy(add(F1,m,-1.3))}C${xy(add(nearC1,m,2.8))} ${xy(add(E,v,3))} ${xy(add(E,u,-1))}C${xy(add(E,u,-11))} ${xy(add(U1,u,13))} ${xy(add(U1,n,-1.8))}Z`,'#8194bb')))+nativeElbow;
 const paint=tag(name+'-connected-suspended-cloth-r5',
 p(`M${E[0]+outer*2} ${E[1]+5}C${E[0]+outer*3} ${E[1]+18} ${E[0]+outer*3} ${E[1]+27} ${E[0]+outer*5} ${E[1]+34}C${E[0]+outer*3} ${E[1]+25} ${E[0]+outer*5} ${E[1]+14} ${E[0]+outer*2} ${E[1]+5}Z`,'#b8c7e0','none',0,'opacity=".32"')+
 materialPaint('cloth-white-pressure-fork',name+'-root-fork',`translate(${E[0]-3} ${E[1]+3}) rotate(${outer*8} 3 5)`,'navy',.29)+
 p(foldedHem,`url(#${tone}-folded-hem)`)+
 p(`M${tip[0]-outer*3} ${tip[1]-8}C${tip[0]-outer*4} ${tip[1]-3} ${tip[0]-outer*4.5} ${tip[1]} ${tip[0]-outer*9} ${tip[1]+2}C${tip[0]-outer*6} ${tip[1]-1} ${tip[0]-outer*4.5} ${tip[1]-4} ${tip[0]-outer*3} ${tip[1]-8}Z`,'#8aa0c5'));
 const silk=`<defs>
  <linearGradient id="${tone}-folded-hem" x1="0" y1="0" x2=".35" y2="1"><stop stop-color="#2b365d" stop-opacity=".87"/><stop offset=".73" stop-color="#31385f" stop-opacity=".81"/><stop offset="1" stop-color="#4d5178" stop-opacity=".49"/></linearGradient>
  <linearGradient id="${tone}-silk-ridge" x1="0" y1="0" x2=".28" y2="1"><stop stop-color="#8d9cc9" stop-opacity=".08"/><stop offset=".35" stop-color="#aab7e3" stop-opacity=".52"/><stop offset=".7" stop-color="#899ed4" stop-opacity=".4"/><stop offset="1" stop-color="#8da4d6" stop-opacity="0"/></linearGradient>
  <linearGradient id="${tone}-silk-valley" x1="0" y1="0" x2=".18" y2="1"><stop stop-color="#262d57" stop-opacity=".49"/><stop offset=".4" stop-color="#252f5c" stop-opacity=".76"/><stop offset=".74" stop-color="#202944" stop-opacity=".46"/><stop offset="1" stop-color="#253156" stop-opacity=".1"/></linearGradient>
  <linearGradient id="${tone}-crease-light" x1="0" y1="0" x2=".34" y2="1"><stop stop-color="#899cc7" stop-opacity=".12"/><stop offset=".62" stop-color="#9eadd3" stop-opacity=".48"/><stop offset="1" stop-color="#8c9dc7" stop-opacity="0"/></linearGradient>
  </defs>`+p(core,`url(#${tone}-silk-valley)`)+p(sheen,`url(#${tone}-silk-ridge)`,'none',0,'opacity=".38"')+p(foldTip,`url(#${tone}-crease-light)`);
 return tag(name,`<defs><radialGradient id="${tone}" gradientUnits="userSpaceOnUse" cx="${E[0]-outer*2}" cy="${E[1]+25}" r="56" gradientTransform="translate(${E[0]} ${E[1]}) scale(.75 1.18) translate(${-E[0]} ${-E[1]})"><stop stop-color="#575e86"/><stop offset=".46" stop-color="#373e62"/><stop offset="1" stop-color="#252e50"/></radialGradient><radialGradient id="${tone}-turned-lining" cx=".54" cy=".62" r=".73"><stop stop-color="#8e87a7"/><stop offset=".4" stop-color="#6a668d"/><stop offset=".73" stop-color="#464c75"/><stop offset="1" stop-color="#343c60"/></radialGradient></defs>`+
  p(fall,`url(#${tone})`,C.edge,.42)+clip(name+'-fall-native-pressure',fall,qwenSewnHangingFaces(name,side,E,tip,returnTip))+clip(name+'-fall-inside',fall,silk+paint+r08SuspendedLoad(name,E,tip,outer))+
  tag(name+'-complete-returned-lining-face',p(lining,`url(#${tone}-turned-lining)`,'#46547d',.17)+(side==='screenRight'?p(`M${E[0]-4.1} ${E[1]+2.4}C${E[0]-2.2} ${E[1]+1.2} ${E[0]+.8} ${E[1]+4} ${E[0]+1.1} ${E[1]+8}C${E[0]-1.5} ${E[1]+4.6} ${E[0]-2.8} ${E[1]+4.9} ${E[0]-4.1} ${E[1]+7.8}Z`,'#263c61','none',0,'opacity=".28"'):p(`M${xy(E2)}C${E2[0]+outer*3} ${E2[1]+6} ${E2[0]+outer*2} ${E2[1]+13} ${E2[0]+outer*5} ${E2[1]+20}C${E2[0]+outer*2} ${E2[1]+17} ${E2[0]-outer*.5} ${E2[1]+7} ${xy(E2)}Z`,'#263c61','none',0,'opacity=".43"')))+
  clip(name+'-silk-return',lining,p(liningLight,'#acbde6','none',0,'opacity=".34"'))+
  (returnEdge?l(returnEdge,'#253557',.88,'opacity=".7"')+l(returnEdge,'#9baccb',.25,'opacity=".7"'):'')+
  clip(name+'-r09-visible-hanging-turn',fall,r09HangingReturn(name,E,tip,returnTip,outer))+
  clip(name+'-r10-folded-flap',fall,r10SuspendedFlap(name,E,tip,returnTip,outer))+
  clip(name+'-r12-pressure-returns',fall,r12SleevePleats(name,E,tip,returnTip,outer))+
  l(piping,C.gold,mixedFit?.32:.4)+
  clip(name+'-sewn-sprigs',fall,
   sprig(tip[0]-outer*7.8,tip[1]-4.7,.59)+sprig(tip[0]-outer*12.2,tip[1]-22,.5))+
  hemBraid+pendant+coveredMain+
  l(`M${xy(add(E,u,-3))}C${xy(add(E,n,4))} ${xy(add(E,v,4))} ${xy(add(E,v,7))}M${xy(add(E,v,1))}C${xy(add(E,m,-3))} ${xy(add(nearC2,m,-1))} ${xy(add(cuff,v,-3))}`,'#a0afcf',.21)+
  (armCoverage?`<g mask="url(#${pressureMask})">${finish}</g>`:clip(name+'-cuff-stitch',d,finish)));
}
function clippedCoverage(name,markup){return clip('qw-clothing-bicep-'+name,'M0 69H140V226H0Z',markup);}
export function wideQwenSleeves(upper=STANDARD_QWEN_UPPER,armCoverage={},mixedFit=false){
 return wideSleeve('left-draped-sleeve','screenLeft',upper.screenLeft,armCoverage.screenLeft,mixedFit)+wideSleeve('right-draped-sleeve','screenRight',upper.screenRight,armCoverage.screenRight,mixedFit);
}

export function fanFlowerPattern(){return tag('fan-floral-silk-print',
 l('M32.4 64.1C31.6 59.8 29 56.8 27.5 53.3M30.9 59.4C31.7 57.5 31.9 55.2 31.2 53.7M29.2 56.4C28 56.2 26.8 55.8 26.1 54.6','#e5d7be',.16)+
 plum(27.5,53.25,1.38,'#f5e9cf')+plum(31.2,53.7,.86,'#e3d6bb')+plum(26,54.45,.7,'#e7dbbf')+
 p('M31.4 60.4C32.8 59.4 33.2 58.1 33.1 56.9C31.8 57.9 31.3 59.3 31.4 60.4ZM29.8 58.4C28.8 57.8 27.7 57.9 26.8 57.7C27.9 58.7 28.9 59 29.8 58.4Z','#e6dece','none',0,'opacity=".85"')+
 l('M44.9 74.3C48.1 73.8 50.6 72.1 52.8 68.8M48 73.3C48.3 72 48.2 70.7 47.4 69.8M50.6 71.3C52.3 71.7 53.6 71.6 54.5 70.7','#ddceb6',.15)+
 plum(52.8,68.7,.91,'#f3e6c9')+plum(47.4,69.7,.68,'#eee0c8')+plum(54.6,70.65,.7,'#e9dbc4')+
 plum(37.7,53.2,.62,'#e9e2dd')+plum(53.9,76.5,.68,'#e9e2dd'));
}

export function softQwenBag(emblem){
 const id='qw-soft-bag';
 return tag('soft-embroidered-bag',`<defs><radialGradient id="${id}" cx=".36" cy=".36" r=".76"><stop stop-color="#fffdfb"/><stop offset=".55" stop-color="#f5eff9"/><stop offset="1" stop-color="#bcc9e2"/></radialGradient></defs>`+
  p('M101.1 141.5C104.1 139.7 109.9 139.5 113.3 141.4C116.2 144.5 118.5 149.4 118.4 154.2C118.3 158 114 160 107.7 160C101.2 160.3 96.8 158.6 96.7 154.9C96.4 150.3 98.5 144.4 101.1 141.5Z',`url(#${id})`,'#8e9ebd',.4)+
  p('M100.5 143.1C100 146.5 98.3 149.5 98.6 153.9C98.5 155.8 100.6 157.6 102.2 157.7C99.8 153.7 100.8 148.2 102.2 143.9Z','#c8d2e6')+
  p('M112 143.1C113.5 146.9 114.5 151.8 113.5 157.8C116.4 157 117.5 155.2 117 152.9C116.8 149 115.5 146.1 112 143.1Z','#adbedd')+
  l('M101.1 142C104.9 141 110.1 141 113.1 142.1M98.4 156.9C103.4 159 111.8 159.3 116.7 156.9',C.gold,.33)+
  l('M102.5 141.7C102 143.2 101.7 144.4 102.2 145.5M105 141.3C104.8 143.4 105.4 144.1 105.4 145.2M108.1 141.2C108.9 142.8 109 144.3 108.8 145.4M111 141.6C112.1 142.6 112.6 143.9 112.6 145.3','#a3b1cd',.17)+
  p('M107.3 145.3C108.5 144.5 110 145.3 110.7 146.5C111.2 147.6 112.2 147.9 113.1 148.8C111.9 149.4 111.2 150.2 110.6 151.4C109.8 152.4 108.4 152.6 107.3 153.7C106.1 152.8 104.6 152.5 103.8 151.3C103.2 150.1 102.2 149.7 101.4 148.8C102.5 148 103.1 147.2 103.8 146.4C104.6 145.2 106 145.1 107.3 145.3Z','#d5c19e','#aa936d',.22)+
  p('M107.3 145.9C109.7 145.6 110.9 147.5 112.1 148.8C110.8 150.2 109.4 151.6 107.3 152.9C105.3 151.6 103.8 150.1 102.5 148.8C103.9 147.5 105.1 145.9 107.3 145.9Z','#7185b5')+emblem(107.3,149.4,2.2)+
  sprig(100,157.1,.32,'#b8a27c')+sprig(115.7,157.3,.31,'#b8a27c')+
  p('M106.7 158.9C103.8 155.9 100.1 156.8 101.9 159.2C103 160.7 105.2 160.4 106.8 159.8C109.1 156.3 113.3 157.2 111.4 159.5C110.5 160.7 108.2 160.5 106.8 159.8Z','#617bb0',C.edge,.24)+
  p('M106 159.5L107.9 159.5L108.1 161.5L106 161.6Z','#d8c49d','#a78f68',.2)+
  l('M107.1 161.3C108.5 166 106.3 168.3 107.6 173.5',C.gold,.23)+
  p('M106.7 170.5L108.7 170.5C108.7 174.3 109.9 177.7 110.4 179.3C108.3 180.1 106.4 180 104.9 179.2C105.5 176.7 106.5 173.8 106.7 170.5Z','#6f8cbd',C.edge,.23)+
  l('M107.2 171.4L106.4 179.2M108.2 171.4L109 179.1','#c6d3ec',.17));
}
export function qwenAnkleJewels(x,y,width,angle=0){
 const half=width/2;
 return `<g transform="translate(${x} ${y}) rotate(${angle})">`+
  l(`M${-half} -.55Q0 1.51 ${half} -.46`,'#816e5c',.59)+
  l(`M${-half} -.55Q0 1.51 ${half} -.46`,'#d9be8c',.31)+
  p('M0-.81L.86.27L0 1.24L-.87.25Z','#6a84bf','#836e5a',.2)+
  l('M-.36.31L.04-.22','#e1e8f8',.18)+
  `<circle cx="${-half*.72}" cy="-.08" r=".44" fill="#516a9f" stroke="#9b8461" stroke-width=".15"/><circle cx="${half*.74}" cy="-.1" r=".42" fill="#516a9f" stroke="#9b8461" stroke-width=".15"/>`+'</g>';
}

export function qwenShoeFinish(side,standard=false){
 const id='qw-r3-shoe-'+side,move=standard?(side==='left'?'translate(28 -2.2)':'translate(-9 -3)'):'';
 const defs=`<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${side==='left'?29.8:87.6}" cy="${side==='left'?215.8:217}" r="${side==='left'?4.3:5.9}" gradientTransform="translate(0 108) scale(1 .5)"><stop stop-color="#c5d8eb"/><stop offset=".38" stop-color="#8ca9cd"/><stop offset="1" stop-color="#496b9e" stop-opacity="0"/></radialGradient></defs>`;
 const left=p('M25.9 202.1C27.8 203 30.9 203.4 32.5 202.1L32.6 204.2C30.7 205.5 27.9 204.9 25.7 204.2Z','#293a5f')+
  l('M26 203C28.3 204.2 30.5 204.2 32 203.4','#afc5de',.3)+
  p('M25.2 212.2C27.5 214.6 30.8 214.1 33 212.6L33.9 214.2C30.9 216.1 27.1 216.1 24.7 214.2Z','#2d436e')+
  p('M24.5 217C27.2 219.2 32.2 220 35.5 217.7C34.7 219.2 33.4 219.9 30.7 219.5C27.6 219.3 25.6 218.4 24.5 217Z','#1a2c4b')+
  p('M25.2 214.2C27.4 212.8 31.2 213.6 34 215.8C33.4 217.8 28.4 218.2 25.1 216.5Z',`url(#${id})`)+
  l('M25.7 215.8C27.2 215 28.8 215.1 30 215.3M31.6 216.1q1.5.1 2 .8M25 209.4q1.1.9 2.3 1','#c8dbed',.22)+
  p('M25.9 205.2C25.5 207.3 24.8 209.8 25.1 211.2L25.6 212C25.5 210 26.6 207.4 25.9 205.2Z','#7e99bd');
 const right=p('M75.7 201.9C77.3 203.2 79.1 203.6 80.5 202.7L81 204.6C79.2 205.6 77.1 204.8 75.2 203.7Z','#273a5e')+
  l('M75.9 203C77.5 204.3 79.3 204.7 80.3 204.1','#b1c5dd',.28)+
  p('M74.9 211.6C77.8 213.9 81.4 215.4 84.3 215.1L84.7 216.5C81.6 216.4 77.7 214.4 74.9 213.4Z','#2d426b')+
  p('M85.3 213.2C87.9 213.2 91.6 216 92.4 217.2C89.9 219.5 86.1 218.1 83.7 216.7Z',`url(#${id})`)+
  p('M75.4 215C79.4 215.4 82.5 217 86.4 218.4C88.8 219.3 90.5 219.1 92.1 218C91.4 219.7 89.3 220.1 86.1 219C81.6 217.8 78.1 215.7 75.4 215Z','#182a49')+
  l('M86.2 215C88.3 215.1 89.6 216.3 90.2 217.1M76.2 206.2q.9 1.6 2.1 2.1','#c4d8ea',.23)+
  p('M74.1 213.5L74.6 216.4L73.4 217.2L73.8 214.7Z','#0f203d');
 return `<g data-component="qwen-r3-shoe-surface-${side}"${move?` transform="${move}"`:''}>${defs+(side==='left'?left:right)}</g>`;
}

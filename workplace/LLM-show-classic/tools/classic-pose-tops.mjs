import { GPT_COLORS } from './classic-theme.mjs';

// The head, collar and fitted bodice keep their original pixels. Arms are drawn
// from shoulder/elbow/wrist anchors instead of rotating the old spread hands.
// Coordinates refer to the classic 140 × 226 canvas; wrist is the palm centre.
const PALETTES = {
  base: { ink:'#304a74', dark:'#406593', mid:'#6f9bc7', light:'#bbd7f1', shine:'#e6f4ff', metal:'#c0d9ef', kind:'bare' },
  gpt: { ink:GPT_COLORS.contour, dark:GPT_COLORS.shadow, mid:GPT_COLORS.mid, light:GPT_COLORS.pearl, shine:GPT_COLORS.highlight, metal:GPT_COLORS.metal, kind:'drape' },
  deepseek: { ink:'#1c315b', dark:'#263b65', mid:'#456c9e', light:'#9ac3e6', shine:'#e9f5ff', metal:'#d6b56e', kind:'maid' },
  claude: { ink:'#684333', dark:'#c4a88b', mid:'#e2cdb4', light:'#fff0d8', shine:'#fff9e9', metal:'#c7984b', kind:'bishop' },
  grok: { ink:'#211e31', dark:'#332b42', mid:'#514459', light:'#7f6a7f', shine:'#cbb3c2', metal:'#d7ac5d', kind:'fitted' },
  qwen: { ink:'#2c2b58', dark:'#32345f', mid:'#585e9a', light:'#99a8dc', shine:'#f5f2fc', metal:'#c9b18a', kind:'wide' },
  gemini: { ink:'#292650', dark:'#353566', mid:'#6467ae', light:'#c4c2e7', shine:'#fff4fc', metal:'#d6b88f', kind:'detached' },
  glm: { ink:'#383647', dark:'#b0adbf', mid:'#d7d4e0', light:'#f1edf6', shine:'#fffafd', metal:'#aab1c9', cuff:'#292b38', cuffInk:'#191920', kind:'white' },
};
const SKIN = { ink:'#b77e53', shade:'#e7ac78', mid:'#facb9d', light:'#ffe0ba', shine:'#fff0d6' };
const xy = p => p.map(n => Number(n.toFixed(2))).join(' ');
const add = (a,b,k=1) => [a[0]+b[0]*k,a[1]+b[1]*k];
const lerp = (a,b,t) => [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const unit = (a,b) => { const d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[0]-a[0])/d,(b[1]-a[1])/d]; };
const normal = (a,b) => { const u=unit(a,b);return [-u[1],u[0]]; };
const path = (d,fill,stroke=null,width=.75) => `<path d="${d}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"`:''}/>`;
const line = (d,stroke,width=.65) => path(d,'none',stroke,width);

function smooth(points,move=true) {
  let d=move?`M${xy(points[0])}`:'';
  for(let i=0;i<points.length-1;i++) {
    const previous=points[Math.max(0,i-1)],a=points[i],b=points[i+1],next=points[Math.min(points.length-1,i+2)];
    d+=`C${xy(add(a,add(b,previous,-1),.15))} ${xy(add(b,add(next,a,-1),-.15))} ${xy(b)}`;
  }
  return d;
}

function ribbon(points,widths,fill,stroke) {
  const sides=[1,-1].map(sign=>points.map((p,i)=>add(p,normal(points[Math.max(0,i-1)],points[Math.min(points.length-1,i+1)]),widths[i]*sign)));
  return path(`${smooth(sides[0])}Q${xy(points.at(-1))} ${xy(sides[1].at(-1))}${smooth([...sides[1]].reverse(),false)}Q${xy(points[0])} ${xy(sides[0][0])}Z`,fill,stroke);
}

function armCurve(s,e,w,retreat=1.1) {
  const n=normal(s,e),m=normal(e,w),side=s[0]<70?-1:1;
  // Classic default, the green halter dress and the mint off-shoulder top all
  // taper at the elbow and bend gently again through the forearm and wrist.
  return [s,add(lerp(s,e,.43),n,side*-.8),e,add(lerp(e,w,.45),m,side*.85),add(w,unit(e,w),-retreat)];
}

function skinArm({shoulder:s,elbow:e,wrist:w}) {
  // A short skin bridge continues through the cuff to the palm anchor. It is
  // covered by the hand itself, rather than leaving a one-pixel hinged join.
  const points=armCurve(s,e,w,-.15),normals=points.map((_,i)=>normal(points[Math.max(0,i-1)],points[Math.min(points.length-1,i+1)]));
  const shade=points.map((p,i)=>add(p,normals[i],[1.5,1.4,.9,1,.45][i]));
  const light=points.map((p,i)=>add(p,normals[i],[-1.3,-1.2,-.6,-.9,-.35][i]));
  return ribbon(points,[3.1,2.95,2.05,2.25,1.25],SKIN.mid,SKIN.ink)+
    ribbon(shade,[.85,.8,.55,.6,.3],SKIN.shade)+
    ribbon(light,[1.05,1.15,.65,.8,.35],SKIN.light)+
    line(smooth(light.slice(1,4)),SKIN.shine,.45);
}

function seam(a,b,t,width=3) {
  const n=normal(a,b),u=unit(a,b),at=lerp(a,b,.28),end=lerp(a,b,.8);
  return line(`M${xy(add(at,n,-width*.45))}Q${xy(add(lerp(at,end,.45),n,-width*.65))} ${xy(add(end,n,-width*.4))}`,t.light,.7)+
    line(`M${xy(add(at,n,width*.45))}Q${xy(add(lerp(at,end,.5),n,width*.6))} ${xy(add(end,n,width*.32))}`,t.dark,.65)+
    [.35,.53,.7].map(f=>{const p=add(lerp(a,b,f),n,-width*.7);return line(`M${xy(p)}l${xy(add([0,0],u,1.3))}`,t.shine,.55);}).join('');
}

function cuff(w,e,t,width=3,lace=false) {
  const u=unit(e,w),n=normal(e,w),a=add(w,u,-3.2),b=add(w,u,-1.55),edge=width-.35;
  const lipA=add(b,n,-edge),lipB=add(b,n,edge);
  const band=path(`M${xy(add(a,n,width))}Q${xy(add(a,u,-.5))} ${xy(add(a,n,-width))}L${xy(lipA)}Q${xy(add(b,u,.7))} ${xy(lipB)}Z`,t.cuff||t.dark,t.cuffInk||t.ink,.65);
  const lip=line(`M${xy(lipA)}Q${xy(add(b,u,.7))} ${xy(lipB)}`,lace?t.shine:t.metal,.65);
  const scallops=lace?[-.75,-.25,.25,.75].map(f=>{const q=add(b,n,edge*f);return path(`M${xy(add(q,n,-.6))}Q${xy(add(q,u,1.25))} ${xy(add(q,n,.6))}`,t.shine,t.mid,.35);}).join(''):'';
  return band+lip+scallops;
}

function upperSleeve(s,e,t,puffy=false) {
  const end=lerp(s,e,puffy?.63:1),n=normal(s,e),width=puffy?4.7:3.7;
  const a=add(s,n,width),b=add(s,n,-width),c=add(end,n,puffy?3.6:2.8),d=add(end,n,puffy?-3.6:-2.8);
  return path(`M${xy(a)}C${xy(add(lerp(s,end,.15),n,width+1.4))} ${xy(add(lerp(s,end,.65),n,width+1.2))} ${xy(c)}Q${xy(add(end,unit(s,end),1))} ${xy(d)}C${xy(add(lerp(s,end,.7),n,-width-.7))} ${xy(add(lerp(s,end,.2),n,-width-1.6))} ${xy(b)}Q${xy(add(s,unit(s,end),-1.8))} ${xy(a)}Z`,'url(#pose-sleeve-cloth)',t.ink)+
    seam(s,end,t,width)+
    (puffy?line(`M${xy(add(end,n,-3.4))}L${xy(add(end,n,3.4))}`,t.metal,.8):'');
}

function longSleeve(s,e,w,t,kind) {
  const u=unit(e,w),n=normal(e,w),end=add(w,u,-2.3);
  if(kind==='maid'||kind==='bishop') {
    const points=armCurve(s,e,w,2.5),widths=kind==='maid'?[3.6,4.6,3.15,2.9,2.05]:[3.7,4.8,3.25,2.75,1.95];
    const laceTone={...t,cuff:'#e8e6ed',cuffInk:kind==='maid'?'#7787a6':'#b8a493',mid:'#c9c5d4',shine:kind==='maid'?'#fbfaff':'#fff8ed'};
    let sleeve=ribbon(points,widths,'url(#pose-sleeve-cloth)',t.ink)+seam(s,e,t,3.8)+seam(e,end,t,2.7);
    if(kind==='bishop') {
      const at=lerp(e,end,.28),to=lerp(e,end,.76),edge=normal(e,end);
      sleeve+=line(`M${xy(add(at,edge,-1.2))}Q${xy(lerp(at,to,.5))} ${xy(add(to,edge,1.1))}M${xy(add(at,edge,1.2))}Q${xy(lerp(at,to,.5))} ${xy(add(to,edge,-1.1))}`,t.metal,.45);
    }
    return sleeve+cuff(w,e,laceTone,3.4,true);
  }
  if(kind==='wide'||kind==='drape') {
    const width=kind==='wide'?6:4.8,drop=kind==='wide'?12:8;
    const inner=add(end,n,-2.6),outer=add(end,n,2.6),sag=[e[0]+(w[0]-e[0])*.2,e[1]+drop];
    const upper=add(e,n,-3.3),lower=add(e,n,width),fold=add(lerp(e,end,.5),n,-2.8);
    const arm=upperSleeve(s,e,t)+
      path(`M${xy(upper)}Q${xy(fold)} ${xy(inner)}Q${xy(add(end,u,.7))} ${xy(outer)}C${xy([w[0],Math.max(w[1]+4,e[1]+drop-2)])} ${xy([sag[0]+(s[0]<70?-2:2),sag[1]+1])} ${xy(sag)}Q${xy(add(lower,[0,1],1.5))} ${xy(lower)}Q${xy(add(e,n,1.3))} ${xy(upper)}Z`,'url(#pose-sleeve-cloth)',t.ink)+
      line(`M${xy(add(e,n,1))}Q${xy([e[0]+1,e[1]+drop-2])} ${xy(outer)}`,t.light,.7)+
      line(`M${xy(add(e,n,-1.5))}Q${xy(lerp(e,inner,.46))} ${xy(lerp(e,inner,.72))}`,t.light,.6)+
      line(`M${xy(sag)}Q${xy([w[0]-1,Math.max(w[1]+4,e[1]+drop-3)])} ${xy(outer)}`,t.metal,.7)+
      seam(e,end,t,width);
    const knot=lerp(e,sag,.75);
    const glove=kind==='wide'?ribbon([lerp(e,w,.12),add(lerp(e,w,.55),n,.45),add(w,u,-2.1)],[2.35,2.15,1.55],'url(#pose-sleeve-white)',t.mid)+line(`M${xy(add(lerp(e,w,.3),n,-.7))}Q${xy(add(lerp(e,w,.5),n,-.45))} ${xy(add(lerp(e,w,.67),n,-.6))}`,'#f7f5fc',.55):'';
    return arm+glove+cuff(w,e,t,3.1)+path(`M${xy(knot)}l2 1-1 2-2-1Z`,t.metal,t.ink,.5)+line(`M${xy(add(knot,[1,1],1))}v4m1-3v3`,t.metal,.6);
  }
  const width=kind==='white'?4:2.8,points=armCurve(s,e,w,2.3);
  return ribbon(points,kind==='white'?[3.9,4.5,3.3,3.6,2.25]:[3.3,3,2.4,2.65,1.9],'url(#pose-sleeve-cloth)',t.ink)+
    seam(s,e,t,width)+seam(e,end,t,width)+cuff(w,e,t,2.6,kind==='white'||kind==='fitted');
}

function detachedSleeve(s,e,w,t) {
  const start=lerp(s,e,.5),u=unit(e,w),end=add(w,u,-2.4),n=normal(e,w),tail=[e[0]+(s[0]<70?-5:5),e[1]+16];
  return path(`M${xy(add(start,n,3.3))}L${xy(add(e,n,5))}L${xy(tail)}l3 2 3-3L${xy(add(e,n,-1))}L${xy(add(start,n,-3))}Z`,t.dark,t.ink)+
    line(`M${xy(add(start,n,1.5))}L${xy(add(e,n,3))}L${xy(add(tail,[1,0],1))}`,t.metal,.7)+
    ribbon([start,lerp(start,e,.55),e,add(lerp(e,end,.5),n,.5),end],[3.4,3.7,3.5,3,2.25],'url(#pose-sleeve-white)',t.ink)+seam(e,end,t,3.4)+cuff(w,e,t,3)+
    path(`M${tail[0]+1} ${tail[1]-1}l1-2 1 2 2 1-2 1-1 2-1-2-2-1Z`,t.metal,t.ink,.5);
}

// Classic hand contours and their small skin folds, sampled from the local
// source pixels. Dots are transparent; 1–5 are the shared skin shade ramp.
// These become editable path runs, never an embedded raster or a generic icon.
const HANDS = {
  palm:{source:'outfit/绿色吊带长裙.gif',anchor:[4,5],scale:.52,rows:[
    '334431...............','33444311.............','1444443311111........','13444444333331111111.',
    '13444444444343333331.','1344411111111111111..','.14411132333333331...','.1331..1111111111....',
    '.1331....1111111.....','.1331................','.1331................','..11.................']},
  grip:{source:'top/学生白衫.gif',anchor:[8,5],scale:.64,rows:[
    '........5......','.......111.3...','.....1133111...','....13111331...','...133444331...',
    '..1334443331...','..1344443331...','..1344443331...','.13344433331...','133444333331...',
    '344433333331...','34433333311....','44333311.......']},
  touch:{source:'top/白色碎花背心.gif',anchor:[6,15],scale:.5,rows:[
    '....141.......','....141.......','....141.......','....141.......','....141.......','....131.......',
    '....131.......','....131.......','...1331311....','...11111431...','..1144311121..','114411144441..',
    '314122141141..','414222141241..','414322112431..','41433223431...','4414323431....','4414424431....',
    '333143441.....','333144431.....','.33.4443......','..3...........','..3...........']},
  relaxed:{source:'outfit/白色礼裙套装.gif',anchor:[5,3],scale:.54,rows:[
    '..14444331.','..14444331.','..14444331.','.144444431.','.144444431.','.144444131.',
    '.144414143.','.141414414.','.141141411.','.141141441.','.141114141.','.144114411.',
    '..141.1411.','..14133113.','...1333333.','....33333..']},
  skirt:{source:'top/粉色百褶抹胸.gif',anchor:[5,6],scale:.5,rows:[
    '3333111......','33333341.....','333334131....','3333413141...','11341314131..',
    '..1131413131.','....14131311.','.....13131...','......1.1....']},
  carry:{source:'top/薄荷绿露肩上衣.gif',anchor:[13,0],scale:.42,rows:[
    '........1111134','.....1113333441','....13334444.41','.....11114..431','.......14..431.',
    '.......214431..','.....1143311...','.1111.33111....','1333331141.....','.11111111......']},
  // The classic V-hand's palm/curled fingers are rearranged into a side point.
  // Only this gesture extends the index sideways; it never reuses the flat palm.
  'side-point':{source:'top/白色碎花背心.gif',anchor:[3,13],scale:.5,rows:[
    '..........................','..........1...............','.........141..............',
    '.........1441.............','.........1441.............','.........1341.............',
    '..444551113341............','..5551155133441...........','...11554431511111111111...',
    '..5555443331444444444441..','..554333333133333333331...','..55554311111111111111....',
    '..44555415513331..........','...1144531133431..........','.....1145313331...........',
    '.......1451111............','........11111.............']},
  'pole-grip':{source:'top/学生白衫.gif · curled grip adaptation',anchor:[4,7],scale:.5,rows:[
    '.....111..','...114431.','..1444431.','.14431131.','.1431..31.',
    '.14431131.','..1444431.','..1334431.','...133331.','....13331.',
    '.....1331.','......11..']},
};
const handPaths=new Map();
function pixelHand(name) {
  if(handPaths.has(name))return handPaths.get(name);
  const h=HANDS[name],colours=[null,SKIN.ink,SKIN.shade,SKIN.mid,SKIN.light,SKIN.shine],runs=colours.map(()=>[]);
  for(const [y,row] of h.rows.entries())for(let x=0;x<row.length;){
    const at=x,c=row[x++];while(x<row.length&&row[x]===c)x++;
    if(c!=='.')runs[Number(c)].push(`M${at} ${y}h${x-at}v1h-${x-at}Z`);
  }
  const markup=runs.map((d,i)=>d.length?path(d.join(''),colours[i]):'').join('');
  handPaths.set(name,markup);return markup;
}

function hand(arm,side) {
  const {wrist:w,elbow:e}=arm,kind=arm.hand||'relaxed';
  const lowGrip=kind==='grip'&&w[1]>128;
  const name=lowGrip?'skirt':['collar','support','book-hold'].includes(kind)?'grip':kind,h=HANDS[name]||HANDS.relaxed;
  const angle=Math.atan2(w[1]-e[1],w[0]-e[0])*180/Math.PI;
  const referenceLeft=name==='grip'||name==='skirt';
  const mirror=kind==='carry'||kind==='pole-grip'?1:referenceLeft?(side==='left'?1:-1):(side==='left'?-1:1);
  let rotate=0;
  if(name==='palm')rotate=Math.max(-9,Math.min(9,(angle+65)*.12));
  else if(name==='touch')rotate=side==='left'?-5:5;
  else if(name==='skirt')rotate=Math.max(-18,Math.min(18,angle-(side==='left'?55:125)));
  else if(name==='grip')rotate=Math.max(-24,Math.min(24,angle-(side==='left'?-45:-135)));
  else rotate=w[1]<116?angle-90:Math.max(-35,Math.min(35,angle-90));
  if(kind==='support')rotate=12;
  if(kind==='book-hold')rotate=-5;
  if(kind==='carry'||kind==='pole-grip')rotate=0;
  if(Number.isFinite(arm.handAngle))rotate=arm.handAngle;
  const scale=h.scale*(kind==='collar'?.72:kind==='support'?.74:kind==='book-hold'?.78:1)*(arm.handScale||1);
  return `<g data-classic-hand="${h.source}" transform="translate(${xy(w)}) rotate(${rotate.toFixed(2)}) scale(${scale*mirror} ${scale}) translate(${-h.anchor[0]} ${-h.anchor[1]})">${pixelHand(name)}</g>`;
}

function armMarkup(arm,t,side) {
  const {shoulder:s,elbow:e,wrist:w}=arm;
  const skin=skinArm(arm);
  let sleeve='';
  if(t.kind==='puff') sleeve=upperSleeve(s,e,t,true)+cuff(lerp(s,e,.68),s,t,3.5,true);
  else if(t.kind==='detached') sleeve=detachedSleeve(s,e,w,t);
  else if(t.kind!=='bare') sleeve=longSleeve(s,e,w,t,t.kind);
  return {back:skin+sleeve,front:hand(arm,side)};
}

function topParts(sourceSvg,materialId,pose) {
  const t=PALETTES[materialId];
  if(!t)throw new Error(`Unknown upper-body material: ${materialId}`);
  if(!pose?.left||!pose?.right)throw new Error('A pose requires left and right arm anchors');
  const source=sourceSvg.replace(/^[\s\S]*?<svg\b[^>]*>/,'').replace(/<\/svg>\s*$/,'');
  const left=armMarkup(pose.left,t,'left'),right=armMarkup(pose.right,t,'right');
  // Forearms that cross the torso must render after the old bodice. The upper
  // shoulder remains underneath; the tiny overlap prevents gaps at the seam.
  const frontBoundary=arm=>{
    // GLM's raised sleeve needs its elbow belly just in front of the long hair;
    // otherwise one dark hair row visually severs the continuous white cloth.
    const bend=(materialId==='glm'&&pose.id==='glm'&&arm===pose.left) ? .84 : .68;
    const n=normal(arm.elbow,arm.wrist),start=lerp(arm.shoulder,arm.elbow,bend);
    return `M${xy(add(start,n,10))}L${xy(add(arm.wrist,n,12))}L${xy(add(arm.wrist,unit(arm.elbow,arm.wrist),10))}L${xy(add(arm.wrist,n,-12))}L${xy(add(start,n,-10))}Z`;
  };
  const armClipDefs=['left','right'].map(side=>{
    const boundary=frontBoundary(pose[side]);
    return `<clipPath id="pose-forearm-${side}"><path d="${boundary}"/></clipPath><clipPath id="pose-upper-${side}"><path d="M0 0H140V226H0Z${boundary}" clip-rule="evenodd" fill-rule="evenodd"/></clipPath>`;
  }).join('');
  const frontArm=(arm,side)=>{const r=armMarkup(arm,t,side);return `<g clip-path="url(#pose-forearm-${side})">${r.back}</g>${r.front}`;};
  const defs=`<defs><linearGradient id="pose-sleeve-cloth"><stop stop-color="${t.dark}"/><stop offset=".25" stop-color="${t.mid}"/><stop offset=".48" stop-color="${t.light}"/><stop offset=".63" stop-color="${t.shine}"/><stop offset="1" stop-color="${t.mid}"/></linearGradient><linearGradient id="pose-sleeve-white"><stop stop-color="#aba6c6"/><stop offset=".35" stop-color="#ece7f4"/><stop offset=".62" stop-color="#fff9ff"/><stop offset="1" stop-color="#c9c4dc"/></linearGradient><clipPath id="pose-bodice"><path d="M62 82H78L78 92 82 96V130H58V96L62 92Z"/></clipPath></defs>`;
  const shear=(pose.hipShift||0)/40;
  // Complementary clips ensure the translucent arm contour is composited once,
  // instead of darkening it twice where the forearm passes in front of hair.
  const body=`<g id="redrawn-shoulders"><g clip-path="url(#pose-upper-left)">${left.back}</g><g clip-path="url(#pose-upper-right)">${right.back}</g></g><g id="body-weight-shift" transform="matrix(1 0 ${shear} 1 ${-88*shear} 0)"><g id="preserved-bodice" clip-path="url(#pose-bodice)">${source}</g></g>`;
  const front=`<g id="pose-front-arms">${frontArm(pose.left,'left')}${frontArm(pose.right,'right')}</g>`;
  const wrap=content=>`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226" shape-rendering="crispEdges"><title>${materialId} · ${pose.id} articulated classic upper body</title>${defs}<defs>${armClipDefs}</defs>${content}</svg>`;
  return {body,front,wrap};
}

export function poseTop(sourceSvg,materialId,pose) {
  const {body,front,wrap}=topParts(sourceSvg,materialId,pose);
  return wrap(body+front);
}

// Place body at the normal top z and front at z85, above long front-hair z80.
// Each SVG is self-contained, so PNG and editable SVG exports share the result.
export function poseTopLayers(sourceSvg,materialId,pose) {
  const {body,front,wrap}=topParts(sourceSvg,materialId,pose);
  return {bodySvg:wrap(body),frontSvg:wrap(front)};
}

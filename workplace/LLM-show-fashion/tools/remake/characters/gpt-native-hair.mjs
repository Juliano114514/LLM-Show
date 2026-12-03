import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {namespace,strip} from '../../fashion-character.mjs';
import {path as p,line as l,group as g,clip,tress} from '../../fashion-brushwork.mjs';
import {gptR07CurlSurfaces,gptR07HairStudy} from './gpt-r07-curl-surfaces.mjs';
import {gptR08Silver,gptR08RootedHair} from './gpt-r08-surfaces.mjs';
import {gptR11CurlMother,gptR11BothFalls,gptR11CurlStudy} from './gpt-r11-curl-mother.mjs';

const tipPalette={edge:'#b3a1c4',shadow:'#cbb9dc',base:'#e5d6ed',mid:'#f6eef8',light:'#fffaff',glint:'#fffefd'};
const frontTipMask='gpt-r42-front-tip-splices';
const templeOmission='M85.05 32.61C87.76 33.37 89.12 36.87 89.31 41.19L87.3 42.4C86.04 40.47 85.29 37.13 85.05 32.61Z';

function frontTempleTuck(temple){
 const mask='gpt-r53-small-temple-opening';
 const hair='M83.09 29.85C85.33 31.96 86.33 34.51 86.69 36.76C86.97 38.54 87.75 39.65 89.28 39.94C88.14 40.28 87.16 39.99 86.39 39.13C85.67 38.36 85.2 37.18 84.87 35.93C84.51 34.43 83.95 32.31 83.09 29.85Z';
 const tuck='M82.67 31.86C84.25 33.83 84.72 35.71 85.12 37.66C85.49 39.59 86.19 41.45 87.45 42.38C86.7 42.64 85.57 41.79 84.96 40.44C84.09 38.47 83.8 35.18 82.67 31.86Z';
 const defs='<defs><mask id="'+mask+'" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><path d="M0 0H140V226H0Z" fill="white"/><path d="'+templeOmission+'" fill="black"/></mask>'+
  '<linearGradient id="gpt-r53-temple-volume" gradientUnits="userSpaceOnUse" x1="83.2" y1="35" x2="87.8" y2="36.8"><stop stop-color="#a993bc"/><stop offset=".42" stop-color="#e5d4ec"/><stop offset=".69" stop-color="#fbf4fb"/><stop offset="1" stop-color="#c3afd3"/></linearGradient></defs>';
 return g('gpt-r53-temple-around-ear',defs+
  '<g mask="url(#'+mask+')">'+namespace(temple,'gpt-r5-native-whole-parted-crown')+'</g>'+
  p(tuck,'#cbb7dc','#aa96bd',.19)+
  p(hair,'url(#gpt-r53-temple-volume)')+
  l('M83.69 30.66C85.4 32.33 86.36 34.77 86.69 36.76C86.97 38.54 87.75 39.65 89.28 39.94','#a58fb9',.23)+
  l('M84.59 32.64C85.62 34.39 85.85 35.87 86.27 37.43C86.6 38.5 87.29 39.24 87.94 39.55','#fff7fe',.26));
}
function frontCurlTips(){
 const lock=(name,knots)=>tress('gpt-r42-'+name,knots,tipPalette,{density:6,shine:.66});
 return g('gpt-r42-front-complete-curl-ends',
  lock('left-short-tip',[[48.9,118.1,.14],[49.8,121.8,.73],[47.6,125.8,.71],[43.8,126.9,.54],[41.7,124.7,.38],[42.4,123.2,0]])+
  lock('left-long-tip',[[49.9,114.9,.24],[51.1,118.2,1.55],[51.9,123.1,1.67],[50.9,127.3,1.48],[47.6,131.1,1.24],[43.4,131.3,.94],[41.2,129.1,.66],[41.5,126.5,.36],[43.2,125.5,0]])+
  lock('right-short-tip',[[89.7,116.4,.14],[91.2,118.3,.77],[94.1,119.3,.65],[96.4,118.8,.45],[97.4,117.2,0]])+
  lock('right-long-tip',[[88.2,113.8,.22],[88.8,117.8,1.39],[90.9,121.3,1.71],[94.2,124.4,1.53],[94.6,128.3,1.18],[91.6,130.4,.89],[88.7,128.9,.61],[88.4,126.3,.33],[89.7,125,0]]));
}

// The topper sits under the authored fringe when native rear hair rises
// higher than the GPT crown. Its roots run into the existing part and horns.
export function gptMixedCrownBridge(){
 const crown='M56.92 25.79C58.03 21.89 60.64 18.71 64.9 17.2C68.01 15.97 72.72 15.87 76 16.49C79.68 17.2 81.9 20.39 83.62 24.7C84.05 25.85 84.3 27.12 84.39 28.55C82.38 26.44 80.6 24.74 78.63 23.07C76.21 20.95 72.71 19.89 69.8 20.35C65.83 19.72 61.14 21.73 56.92 25.79Z';
 return g('gpt-r62-silver-crown-bridge',
  '<defs><linearGradient id="gpt-r62-crown-metal-silk" gradientUnits="userSpaceOnUse" x1="60" y1="22" x2="81" y2="20.5"><stop stop-color="#b3a0c5"/><stop offset=".3" stop-color="#e9dff0"/><stop offset=".56" stop-color="#e1d2e9"/><stop offset=".73" stop-color="#f6edf8"/><stop offset="1" stop-color="#bba8cf"/></linearGradient></defs>'+
  p(crown,'url(#gpt-r62-crown-metal-silk)','#a997bb',.17)+
  p('M58.75 23.1C61.39 19.89 64.55 17.76 68.6 17.16C65.5 18.26 63.04 19.62 60.8 21.56C59.82 22.42 59.1 23.12 58.35 23.99Z','#fbf4fc')+
  p('M71.22 16.96C76.5 16.52 79.64 19.2 81.92 22.66C78.8 19.81 75.6 18.6 72.1 18.39C74.75 18.18 76.81 18.68 78.54 19.68C76.35 17.76 73.3 17.41 71.22 16.96Z','#fdf7fc')+
  l('M63.14 20.45C64.63 19.05 66.27 18.41 68.06 18.01M74.04 17.9C77.22 18.66 79.78 20.98 81.06 23.55','#b6a1c8',.22));
}

// Complete native side falls are the mother construction. Their genuine
// outside curves, dark returns and fibres move together, at original scale.
// These are not the small closed internal paint units from the research bank.
const leftFall='M56.3 42.4C57.5 46.8 59.3 51.5 61.3 57.7C63 69 64 78 64 84C65 96 63 105 55 112C47 116 38 108 38 94C38 76 44 62 47 56C50 50 54.7 47.2 56.3 42.4Z';
const rightFall='M86.3 43C87 49 91 54 94.6 62C102 78 100 94 94 105C88 113 79 110 77 102C74 90 75 76 76 63C78 54 82.3 47.8 86.3 43Z';
function silver(hex){
 const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),v=Math.pow(Math.min(1,(rgb[0]*.23+rgb[1]*.65+rgb[2]*.12)/190),.7);
 const stops=[[136,118,157],[184,165,204],[217,200,233],[243,233,250],[255,250,255]],f=Math.min(3.999,v*4),i=Math.floor(f),t=f-i;
 return '#'+stops[i].map((n,j)=>Math.round(n+(stops[i+1][j]-n)*t).toString(16).padStart(2,'0')).join('');
}
export async function rebuildGptHair({repo,accent}){
 const sources={},placements=[];
 const read=async(id,tone=silver)=>{
  const file=path.join(repo,'../qq-show-fashion/fashion/extracted',id+'.swf/frames/1.svg'),bytes=await fs.readFile(file);
  sources[id]={file:path.relative(repo,file).replaceAll('\\','/'),sha256:crypto.createHash('sha256').update(bytes).digest('hex'),classification:'actual complete native vector component used as a construction mother'};
  return strip(bytes.toString()).replace(/#[a-f\d]{6}/gi,tone);
 };
 const mother=await read('1026875-482'),temple=await read('1014731-482');
 const fineMother=await read('1026875-482',gptR08Silver),fineShell=await read('1026875-402',gptR08Silver);
 const part=(name,boundary,transform='',inner=mother)=>{
  placements.push({name,source:'1026875-482',curvedSemanticSelector:boundary,rigidTransform:transform||'identity',scale:1,originalPathDataEdits:[]});
  const side=/(?:^|-)left(?:-|$)/.test(name)?'left':/(?:^|-)right(?:-|$)/.test(name)?'right':null;
  const surface=side?gptR11CurlMother(fineMother,side):name==='continuous-upper-crown-and-both-falls'?gptR11BothFalls(inner):(inner===mother?fineMother:inner);
  return g('gpt-r5-native-mother-'+name,clip('gpt-r5-native-'+name,boundary,namespace(surface,'gpt-r5-'+name)),transform);
 };
 // Front bangs belong solely to the protected GPT front layer. This curved
 // semantic omission reveals the matched rear mother, not an opaque patch.
 const rearCrownFalls='<defs><mask id="gpt-r5-back-excludes-native-fringe" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><path d="M0 0H140V226H0Z" fill="white"/><path d="M58.5 25C65 23 75 23 81.5 26L82 40.5C75 42 64 42 58.5 39Z" fill="black"/></mask></defs><g mask="url(#gpt-r5-back-excludes-native-fringe)">'+fineMother+'</g>';
 const back=
  part('left-outward-return',leftFall,'translate(-13.7 62.9) rotate(20 55 50)')+
  part('right-outward-return',rightFall,'translate(9.17 56.91) rotate(-20 86 50)')+
  part('left-low-full-fall',leftFall,'translate(-12 72) rotate(24 55 50)')+
  part('right-low-full-fall',rightFall,'translate(13 70) rotate(-18 86 50)')+
  part('left-middle-full-fall',leftFall,'translate(-5 38) rotate(12 55 50)')+
  part('right-middle-full-fall',rightFall,'translate(3 37) rotate(-10 86 50)')+
  part('left-soft-transition-bridge',leftFall,'translate(-7 18) rotate(6 55 50)')+part('right-soft-transition-bridge',rightFall,'translate(5 20) rotate(-6 86 50)')+
  // The matching complete rear mother has the same real root spacing and
  // fall direction as 1026875-482. The formerly unrelated 1014731 wavy cap
  // ended as a dense shoulder-length parcel above these fine rooted falls.
  // Keep the matched rear behind its genuine outer falls, with no filler.
  g('gpt-r5-native-head-shell',namespace(fineShell,'gpt-r5-native-back-shell'))+
  // Keep both original upper falls and their shared crown/root paint in one
  // source surface. The former two little selectors cut their roots at y27.
  // The curved rear-crown boundary follows GPT's head envelope instead.
  part('continuous-upper-crown-and-both-falls','M69 20C58 20 54 28 53 41C49 55 38 77 38 94C38 108 47 116 55 112C64 106 66 97 69 96C72 97 79 113 88 111C101 106 104 88 98 66C95 50 95 35 87 26C81 21 76 20 69 20Z','',rearCrownFalls);
 const frontLengths=
  part('front-left-lower',leftFall,'translate(-1 31) rotate(8 55 50)')+
  part('front-right-lower',rightFall,'translate(1 32) rotate(-8 86 50)')+
  part('front-left-upper',leftFall)+part('front-right-upper',rightFall);
 const tipBoundary='M41.5 126.3C45.8 127.1 47 124.6 47.9 122.4Q50.3 120.9 53.3 121.3L55 135H41Z M83.8 121.6C86.2 120.2 88.3 121.8 90.6 122.1L95 126.8V135H83Z';
 const frontWithCurls=`<defs><mask id="${frontTipMask}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><path d="M0 0H140V226H0Z" fill="white"/><path d="${tipBoundary}" fill="black"/></mask></defs>`+
  `<g mask="url(#${frontTipMask})">${gptR07CurlSurfaces(frontLengths)}</g>`+frontCurlTips();
 const r08=gptR08RootedHair(g('gpt-r5-complete-native-derived-front-falls',frontWithCurls+frontTempleTuck(temple))+accent,g('gpt-r5-complete-native-derived-long-hair',back));
 return {back:r08.back,front:r08.front,source:{
  method:'R42 keeps the matched complete1026875 rear/side-fall mothers and 1014731 crown/temples. Two returning ends of unequal length on each front side meet the overlapping original strands above the old endpoint cut. The authored return curves and matching silver gradients are limited to those tip junctions.',
  sources,placements,palette:'Continuous monotonic silver/lilac map; original local gradient matrices, widths, fill order, fibres and interrupted highlights retained. No grayscale/dark costume substitution.',
  r11SurfaceStudy:gptR11CurlStudy,
  r07SurfaceStudy:gptR07HairStudy,
  r08SurfaceStudy:{nativeReferences:['1005072-482','1014947-482','1026875-482'],change:'Rear/upper mothers retain source gradients across the full 0–255 value range rather than flattening all values above 190. Unequal rooted crown and rear fibres turn with short valleys and interrupted narrow peaks, alpha-bound to actual hair. R07 lower front mother treatment and local curl paint retained.',scope:'Crown and rear/upper falls; no native source geometry edit or head/collar movement.'},
  r09SurfaceStudy:{region:[79,53.5,7,19],nativeReferences:['1002062-482','1012245-482','1014731-482'],change:'The actual right upper-front curl reduces its broad white surface and turns through one concave valley, a narrow convex face, two interrupted peaks and unequal rooted fibres. The complete source lock geometry and roots remain, with alpha-bound added paint.',protected:'R07 lower front falls/curl ends; R08 rear and crown fibre artwork.'},
  nativeBorrowing:'Complete matched1026875 rear and upper side-fall source at scale1 with genuine root paint; a curved semantic omission excludes original front bangs from the rear layer and reveals its actual paired rear. Lower fall placements stay rigid and scale1. The two new tip curvatures per side are local authored hair paths.',
  templeTuck:{source:'1014731-482',boundary:templeOmission,stageRegion:[82.67,29.85,89.31,42.4],method:'The curved omission opens a small fringe interval around the pointed ear; two tapered lock planes overlap the crown and end before the cartilage silhouette.'},
  tipSplices:{boundary:tipBoundary,stageRegion:[41,113,98,133],branches:'Long descending C-return plus shorter overlapping curl on each side, within the front-hair layer.'},
  identity:'GPT silver-white/lilac parted/swept fringe, long asymmetric loose falls, own curved horns/side flower/dragon identity retained in standard and all mixed contexts.',
  review:'R53 stage; independent review of the temple-ear connection pending.'
 }};
}

import {geminiR14CurlSurface} from './gemini-r14-hair.mjs';
import {geminiR09LockHierarchy} from './gemini-r09-hair.mjs';
import {geminiR12InnerCurls} from './gemini-r12-hair.mjs';
import {geminiR13FrontHair} from './gemini-r13-hair.mjs';
import {geminiR08QuietHatches} from './gemini-r08-hair.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import {strip,namespace} from '../../fashion-character.mjs';
import {path as p,line as l,group,clip} from '../../fashion-brushwork.mjs';
const g=(n,s,tf='')=>group('gemini-native-volume-'+n,s,tf);
const INK='#41496e';
const hsl=(h,s,l)=>{const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;const k=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return '#'+k.map(v=>Math.round((v+m)*255).toString(16).padStart(2,'0')).join('');};
function tint(s,h=237,returning=false,contact=false){
 const masks=[];s=s.replace(/<mask\b[\s\S]*?<\/mask>/g,m=>`GEMINI_HAIR_MASK_${masks.push(m)-1}_END`);
 s=geminiR09LockHierarchy(geminiR08QuietHatches(s));
 s=s.replace(/#[a-f\d]{6}/gi,hex=>{
  const a=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255),v=a[0]*.24+a[1]*.52+a[2]*.24;
  if(contact)return hsl(243-v*8,.13+v*.16,.19+Math.pow(v,.85)*.54);
  return returning?hsl(h+v*12,.41+v*.22,.23+Math.pow(v,.73)*.64):hsl(h,.34+v*.16,.24+Math.pow(v,.8)*.57);
 });
 return s.replace(/GEMINI_HAIR_MASK_(\d+)_END/g,(_,i)=>masks[+i]);
}
function returnedOuterCurl(){
 const id='gemini-r41-outer-curl';
 const defs=`<defs><linearGradient id="${id}-paint" gradientUnits="userSpaceOnUse" x1="34" y1="101" x2="15" y2="124"><stop stop-color="#53538e"/><stop offset=".36" stop-color="#8968b8"/><stop offset=".68" stop-color="#bd87d4"/><stop offset=".9" stop-color="#d399dc"/><stop offset="1" stop-color="#9e74c3"/></linearGradient></defs>`;
 const outer='M33.8 100.5C29.1 106.7 22.2 110.2 18.0 113.7C13.4 117.6 11.8 122.5 14.8 126.3C17.6 130.1 23.7 129.9 24.7 125.8C23.0 127.8 19.2 127.9 17.5 125.3C15.1 122.0 19.3 118.5 23.7 116.2C30.7 112.5 34.9 109.9 36.6 105.1Z';
 const returnFace='M18.0 113.7C13.1 117.5 11.9 122.4 14.8 126.3C17.3 129.2 20.5 129.3 23.3 127.3C20.6 128.0 18.5 127.3 17.1 125.4C14.6 122.1 17.5 118.6 21.1 115.7C23.0 114.2 25.2 112.8 26.4 111.3C23.3 112.2 20.6 113.0 18.0 113.7Z';
 return g('r41-left-returned-curl',defs+p(outer,`url(#${id}-paint)`,INK,.23)+p(returnFace,'#8157a0','none',0,'opacity=".55"')+l('M29.3 107.8C26.8 110.3 21.4 113.1 17.9 116.8C15.6 119.1 14.9 121.4 15.4 123.4','#e5b5eb',.17,'opacity=".63"'));
}

function rootedTempleRolls(nativePaint,contact){
 const shell=contact
  ?'<linearGradient id="gemini-knot-shell" gradientUnits="userSpaceOnUse" x1="0" y1="23" x2="0" y2="60"><stop stop-color="#777287"/><stop offset=".28" stop-color="#5d596f"/><stop offset=".57" stop-color="#575c80"/><stop offset="1" stop-color="#50518b"/></linearGradient>'
  :'<radialGradient id="gemini-knot-shell" cx=".46" cy=".17" r=".81"><stop stop-color="#8994ce"/><stop offset=".33" stop-color="#616da8"/><stop offset=".68" stop-color="#515992"/><stop offset="1" stop-color="#414677"/></radialGradient>';
 const ret=contact
  ?'<linearGradient id="gemini-knot-return" gradientUnits="userSpaceOnUse" x1="0" y1="25" x2="0" y2="53"><stop stop-color="#817d92"/><stop offset=".44" stop-color="#6f718d"/><stop offset="1" stop-color="#7666a0"/></linearGradient>'
  :'<linearGradient id="gemini-knot-return" x1="0" y1=".24" x2=".85" y2="1"><stop stop-color="#a7aedc"/><stop offset=".36" stop-color="#7884c0"/><stop offset=".78" stop-color="#6062a4"/><stop offset="1" stop-color="#7f6aa9"/></linearGradient>';
 const knotInk=contact?'#494557':INK;
 const fibre=contact?'#a6a1b8':'#adb9e0';
 const defs=`<defs>
  ${shell}
  ${ret}
 </defs>`;
 const far='M61.3 23.8C57.9 24.0 53.5 25.2 51.4 28.2C49.2 30.9 49.0 34.8 50.7 37.3C51.2 38.2 51.2 39.6 50.7 41.0C49.8 44.2 48.6 47.5 48.2 51.1C47.9 54.4 48.1 57.4 46.6 60.1C49.0 58.4 50.7 55.3 51.8 51.7C52.8 48.5 54.3 45.1 56.0 41.8C57.3 38.6 57.7 35.8 56.5 33.4C55.7 31.0 57.8 27.0 61.3 23.8Z';
 const near='M80.6 22.3C85.5 22.3 88.7 24.1 90.5 26.6C93.6 29.1 94.6 32.7 93.2 36.5C92.6 38.4 92.6 40.5 93.4 42.9C94.8 46.6 95.7 50.2 95.2 54.8C95.1 57.1 95.8 59.2 97.2 61.0C94.9 59.5 93.4 57.0 92.7 54.1C91.7 51.4 90.3 49.4 88.9 47.3C86.6 43.7 85 40.4 85.6 36.7C85.7 33.0 84.2 27.7 80.6 22.3Z';
 const knotPaint=(side,shape,transform)=>clip('gemini-'+side+'-knot-paint',shape,`<g transform="${transform}" opacity=".49">${namespace(nativePaint,'gemini-'+side+'-knot-mother')}</g>`);
 return defs+g('rooted-temple-rolls',
  p(far,'url(#gemini-knot-shell)',knotInk,.2)+
  p('M57.5 25.1C53.2 27.9 51.9 32.2 52.9 35.9C53.6 39.4 52.7 42.6 51.4 46.0C50.2 49.2 49.5 51.8 49.3 54.3C49.2 49.3 50.4 46.5 51.2 43.1C52.1 39.8 51.7 38.0 51.0 35.8C50 31.5 52.8 27.5 57.5 25.1Z','url(#gemini-knot-return)')+
  knotPaint('far',far,'rotate(-19 52 34) translate(-5 -2)')+
  p('M55.2 28.3C53.8 30.6 53.1 33.6 54.1 36.1C55 38.7 54.9 40.7 53.7 43.3C54.0 40.3 52.8 38.3 52.4 35.8C51.9 32.7 53.0 30.2 55.2 28.3Z','#45447e','none',0,'opacity=".57"')+
  l('M54.3 27.5C51.8 29.9 51.0 32.6 51.7 35.5M50.9 44.3C50.4 46.0 49.6 47.7 49.4 49.9',fibre,.18,'opacity=".48"')+
  p(near,'url(#gemini-knot-shell)',knotInk,.2)+
  p('M84.9 23.8C89.5 25.1 92.5 28.9 92.2 32.9C91.9 36.6 90.1 39.4 91.9 43.8C93.3 47.0 94.2 49.4 94.4 52.8C93.2 49.7 92.2 48.1 90.8 45.5C88.9 41.9 89.7 38.2 90.3 34.7C91 30.6 89.1 26.9 84.9 23.8Z','url(#gemini-knot-return)')+
  knotPaint('near',near,'rotate(20 90 34) translate(6 -2)')+
  p('M87.4 26.3C90.5 28.4 91.1 31.3 89.9 35.0C89.1 38.0 87.8 40.6 89.1 43.8C87.0 41.9 87.0 39.7 87.7 36.7C88.6 32.0 89.3 29.7 87.4 26.3Z','#383c71','none',0,'opacity=".61"')+
  l('M87.8 25.3C91.6 27.9 92.3 30.5 91.9 33.4M92.5 46.1C93.3 48.2 93.9 50.1 94.1 51.5',fibre,.18,'opacity=".51"'));
}
export async function makeGeminiHair({repo,compatibilityRoot=false}){
 const source=async id=>strip(await fs.readFile(path.join(repo,`../qq-show-fashion/fashion/extracted/${id}.swf/frames/1.svg`),'utf8'));
 const native={};for(const id of ['1014731-402','1026875-482','1014731-482'])native[id]=await source(id);
 const packet=(name,id,shape,tf,hue,returning=false)=>g(name,clip('gemini-hair-'+name,shape,geminiR14CurlSurface(name,namespace(tint(native[id],hue,returning),'gemini-'+name))),tf);
 const crownDefs='<defs><linearGradient id="gemini-new-crown-tone" x1="0" y1="0" x2="1" y2=".5"><stop stop-color="#a5b6e1"/><stop offset=".32" stop-color="#7c8ec5"/><stop offset=".7" stop-color="#9796d0"/><stop offset="1" stop-color="#707caf"/></linearGradient></defs>';
 // Semantic selectors divide genuine complete long-hair mother falls. Their
 // side/tip edges lie outside the native outer curve. Only the covered root
 // crosses source paint, then is buried under a continuous upper mother fall.
 const leftRoot='M63 27C64 45 64 68 64 84C65 96 63 105 55 112C47 116 38 108 38 94C38 76 44 62 47 49C49 36 54 27 63 27Z';
 const rightRoot='M77 27C88 28 94 45 97 61C102 78 100 94 94 105C88 113 79 110 77 102C74 90 75 76 76 63C76 48 76 36 77 27Z';
 const leftPart='M56.3 42.4C57.5 46.8 59.3 51.5 61.3 57.7C63 69 64 78 64 84C65 96 63 105 55 112C47 116 38 108 38 94C38 76 44 62 47 56C50 50 54.7 47.2 56.3 42.4Z';
 const rightPart='M86.3 43C87 49 91 54 94.6 62C102 78 100 94 94 105C88 113 79 110 77 102C74 90 75 76 76 63C78 54 82.3 47.8 86.3 43Z';
 const placements=[];
 const mother=(name,boundary,tf='',purple=252,returning=false,atCrown=false)=>{
  placements.push({name,source:'1026875-482.swf',selector:boundary,rigidTransform:tf||'identity',scale:1});
  const id='gemini-native-complete-fall-'+name;
  const contact=compatibilityRoot&&atCrown;
  const blue=namespace(tint(native['1026875-482'],239,false,contact),id+'-blue'),violet=namespace(tint(native['1026875-482'],purple,returning),id+'-violet');
  const fade=`<defs><linearGradient id="${id}-fade" gradientUnits="userSpaceOnUse" x1="0" y1="44" x2="0" y2="${contact?83:returning?101:108}"><stop stop-color="white"/><stop offset="${contact?.09:returning?.25:.42}" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient><mask id="${id}-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><path d="M0 0H140V226H0Z" fill="url(#${id}-fade)"/></mask></defs>`;
  return g(name,clip(id+'-semantic-root',boundary,fade+violet+`<g mask="url(#${id}-mask)">${blue}</g>`),tf);
 };
 const lower=mother('left-outer-complete',leftPart,'translate(-16 45) rotate(29 55 50)',276,true)+
 mother('right-outer-complete',rightPart,'translate(12 45) rotate(-30 86 50)',278,true)+
 mother('left-inner-complete',leftPart,'translate(-6 46) rotate(2 55 50)',270,true)+
 mother('right-inner-complete',rightPart,'translate(6 48) rotate(-2 86 50)',274,true);
 const curlLeft='M54 35C57.6 38 61.9 40.7 64 45V85H32V45C43 43 50 40 54 35Z';
 const curlRight='M83 35C78 39 76 43 75 47V87H109V41C99 42 91 39 83 35Z';
 // Inner curl groups now begin higher as intermediate turns, rather than all
 // four dense curled tips beginning together at the end of long smooth waves.
 const curledEnds=packet('left-outer-complete-curl','1014731-482',curlLeft,'translate(-31 73) rotate(14 52 50)',274,true)+packet('right-outer-complete-curl','1014731-482',curlRight,'translate(30 73) rotate(-17 86 50)',278,true)+geminiR12InnerCurls();
 const upper=mother('upper-left-complete',leftRoot,'rotate(7 59 37)',250,false,true)+mother('upper-right-complete',rightRoot,'rotate(-9 82 37)',252,false,true);
 // The rear-head root belongs behind the complete detailed falls. In R27 it
 // was painted last and covered their branching planes with its opaque shell.
 const rootShell=g('complete-native402-crown-root',namespace(tint(native['1014731-402'],238,false,compatibilityRoot),'gemini-complete402-root'));
 // These two independent mid-side falls correspond to violet side/back hair,
 // not the blue crown. Only their violet endpoint hue changes; source paint,
 // luminance, saturation, fade range, area and every transform are identical.
 const napeFan=mother('left-nape-bridge',leftRoot,'translate(7 3) rotate(-3 60 45)',250,false,true)+mother('right-nape-bridge',rightRoot,'translate(-7 3) rotate(3 80 45)',252,false,true);
 const back=rootShell+g('complete-mother-derived-blue-purple-long-volume',returnedOuterCurl()+curledEnds+lower+mother('left-mid-volume',leftPart,'translate(-5 12) rotate(19 55 50)',269)+mother('right-mid-volume',rightPart,'translate(5 12) rotate(-21 86 50)',272)+rootedTempleRolls(tint(native['1014731-482'],241,false,compatibilityRoot),compatibilityRoot)+napeFan+upper);
 const ahoge=g('asymmetric-ahoge',p('M68.5 21.5C63.9 17.9 64.6 14.4 67.3 12.8C69.6 11.7 71.6 12.3 73.9 13.1C68.2 12.3 65.8 17 69.8 20.8Z','#aeb8e3',INK,.22));
 return {backHair:back,frontHair:geminiR13FrontHair()+ahoge,nativeBorrowing:[
  {iteration:'R12',scope:'Crown/fringe tips and lower inner curl hierarchy',construction:'Three parent leaf ends gain unequal clefts while retaining R11 rooted surface curves. Two overlapping native inner curl packets are replaced by four complete authored main/secondary turns with staggered tips and sparse fibres. Outer native curl packets, rear root shell, temple rolls and long mother falls stay registered.',visualReferences:['1005072-482 unequal pointed ends and dark channels','1014731-482 returning curl','1026875-482 split and rejoin'],sourceGeometry:'New tip and inner curl geometry is authored; no new native fragment is transplanted.'},
  {iteration:'R11',scope:'R10 front envelopes subdivided into unequal rooted locks',construction:'R10 complete envelopes remain; seventeen subordinate closed locks split crown, fringe and cheek/chest curves with convergent roots, staggered ends, dark returns and varied fibre density. R10 uniform long surface lines are retired. Central forelock outline and ahoge registration retained; face, ears, bun/rear roots and outer curls remain in place.',visualReferences:['1005072-482 crown/face-side channel and split tips','1014731-482 complete curl turn','1026875-482 long return'],sourceGeometry:'No new native hair geometry copied into the six front locks.'},
  {iteration:'R09/R08 retained on rear mothers only',scope:'Rear hair, temple rolls and lower curls',source:'1014731-482',paintEdits:'Existing subdued pale compound faces and white-hatch opacity .018 remain on the rear donors. Legacy R08/R09 front strand overlays are no longer rendered.'},
  {source:'1014731-402.swf',use:'Complete native rear-head root/shell retained at its R09 registration, behind the same native detailed rear falls.'},
  {source:'1026875-482.swf',use:'Complete native long-hair component supplies rear falls and nape bridges. Original native outer curves, source paint/gradient matrices, rigid placements, blue-purple/pink crossfade and temple contacts retain R09 construction.',placements},
  {source:'1014731-482.swf',use:'Original rear temple-roll material and four rigidly placed complete lower side curls remain. Source curves and the R09 paint mapping are unchanged; the old donor front crown and cheek packets are retired in R10.'}
 ]};
}

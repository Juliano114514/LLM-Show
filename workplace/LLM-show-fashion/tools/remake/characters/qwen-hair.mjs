import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import path from 'node:path';
import {path as p,line as l,curve,clip,replaceComponent,tress} from '../../fashion-brushwork.mjs';
import {namespace,strip} from '../../fashion-character.mjs';
function blue(hex,range=212){
 const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),v=Math.max(0,Math.min(.999999,(rgb[0]*.23+rgb[1]*.65+rgb[2]*.12)/range));
 const stops=[[66,65,107],[108,112,171],[157,170,220],[212,220,245]],j=Math.floor(v*3),t=v*3-j;
 return '#'+stops[j].map((x,i)=>Math.round(x+(stops[j+1][i]-x)*t).toString(16).padStart(2,'0')).join('');
}
function wovenBraid(){
 // Three actual ribbons exchange left/centre then right/centre positions.
 // At each exchange the moving outer ribbon crosses OVER the previous
 // centre; the stationary third ribbon remains visible on the other flank.
 // This avoids both enclosed heart cells and a helix painted on a cylinder.
 let paint='',positions=[0,1,2];
 const levels=[51,54.6,58.2,65.1,68.1,75.4,79.8,87.4,90.8,96.6];
 const axis=y=>86.1+(y-51)*.032+.38*Math.sin((y-51)*.19),spacing=y=>(2.35-(y-51)*.026)*Math.min(1,.55+(y-51)*.15)*(1+.18*Math.sin((y-51)*.49));
 const centres=[[],[],[]],phases=[];
 for(let i=0;i<levels.length-1;i++){
  const y=levels[i],h=levels[i+1]-y,outer=i%2?2:0,over=positions[outer],under=positions[1],still=positions[2-outer],next=[...positions];
  [next[outer],next[1]]=[next[1],next[outer]];
  phases.push({index:i,over,under,still});
  for(const strand of [0,1,2]){
   const pos0=positions.indexOf(strand)-1,pos1=next.indexOf(strand)-1;
   for(let j=0;j<=6;j++){
    if(i&&j===0)continue;
    const t=j/6,ease=t*t*(3-2*t),yy=y+h*t,sp=spacing(yy),delta=pos1-pos0,bow=delta===0?pos0*.24*Math.sin(Math.PI*t):0;
    centres[strand].push([axis(yy)+(pos0+delta*ease)*sp+bow,yy]);
   }
  }
  positions=next;
 }
 const shape=(left,right)=>{const back=[...right].reverse();return curve(left)+'L'+back[0].join(' ')+curve(back,false)+'Z';};
 const ribbons=centres.map((points,strand)=>{
  const left=[],right=[],flow=[];
  for(const [j,[x,y]] of points.entries()){
   const a=points[Math.max(0,j-1)],b=points[Math.min(points.length-1,j+1)],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),r=(1.28-(y-51)*.014)*Math.min(1,.58+(y-51)*.11)*(1+.29*Math.sin(y*.31+strand*2.1))*(1+.17*Math.sin(y*.69-strand*.8));
   left.push([x-dy/len*r,y+dx/len*r]);right.push([x+dy/len*r,y-dx/len*r]);flow.push([x-dy/len*r*.2,y+dx/len*r*.2]);
  }
  const id='qw-r5-whole-strand-'+strand;
  paint+=`<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="83.5" y1="0" x2="91" y2="0"><stop stop-color="#5c719c"/><stop offset=".35" stop-color="${strand===1?'#a0b4d8':'#90a7cf'}"/><stop offset=".62" stop-color="${strand===1?'#8ca3cc':'#7b94bf'}"/><stop offset="1" stop-color="#526b96"/></linearGradient></defs>`+p(shape(left,right),`url(#${id})`,'#4a6089',.08);
  return {left,right,flow,id};
 });
 for(const {index:i,over} of phases){
  const ribbon=ribbons[over],a=i*6,b=a+7,left=ribbon.left.slice(a,b),right=ribbon.right.slice(a,b),contour=shape(left,right);
  const fibres=[];
  for(let k=0;k<11;k++){
   const f=.07+k*.081+.018*Math.sin(i+k),points=left.map((pt,j)=>{const flow=f+.025*Math.sin(j*.7+k);return [pt[0]+(right[j][0]-pt[0])*flow,pt[1]+(right[j][1]-pt[1])*flow];});
   const begin=(k+i)%3===0?2:1,finish=(k+i)%4===0?-2:-1;
   fibres.push(l(curve(points.slice(begin,finish)),k%4===0?'#d3def1':k%2?'#3d547d':'#a1b5d7',[.055,.09,.045][k%3],`opacity="${k%4===0?.8:.74}"`));
  }
  const center=left[Math.floor(left.length/2)].map((v,k)=>(v+right[Math.floor(right.length/2)][k])/2);
  const key='qw-r09-cross-plane-'+i,light=['#a6b7d6','#667da4','#b4c3df','#7791b7','#92a9ce'][i%5];
  const dx=left.at(-1)[0]-left[0][0],dy=left.at(-1)[1]-left[0][1],len=Math.hypot(dx,dy)||1,n=[-dy/len,dx/len];
  const stops=`<defs><linearGradient id="${key}" gradientUnits="userSpaceOnUse" x1="${center[0]-n[0]*1.4}" y1="${center[1]-n[1]*1.4}" x2="${center[0]+n[0]*1.4}" y2="${center[1]+n[1]*1.4}"><stop stop-color="#35466e"/><stop offset=".23" stop-color="#6881ad"/><stop offset="${.38+(i%3)*.12}" stop-color="${light}"/><stop offset="${.5+(i%3)*.12}" stop-color="#7187ae"/><stop offset="1" stop-color="#4b638f"/></linearGradient></defs>`;
  // Short contact band follows the exiting ribbon, instead of a repeated
  // triangular stamp. Its inner edge narrows into the actual crossing.
  const contactLeft=left.slice(3),contactRight=contactLeft.map((pt,j)=>{const f=[.48,.35,.18,.02][j];return [pt[0]+(right[j+3][0]-pt[0])*f,pt[1]+(right[j+3][1]-pt[1])*f];});
  paint+=`<g data-component="qwen-r09-braid-cross-${i}">`+stops+p(contour,`url(#${key})`)+
   clip('qw-r08-braid-fibres-'+i,contour,
    l(curve(left.slice(1)),'#203350',i%3===1?.64:.43,'opacity=".9"')+
    l(curve(right.slice(0,-1)),'#bdd0e9',i%3===0?.16:.07,'opacity=".56"')+
    p(shape(contactLeft,contactRight),'#263b5b','none',0,`opacity="${i%3===1?.73:.56}"`)+fibres.join(''))+'</g>';
 }
 return `<g data-component="qwen-round5-continuous-over-under-plait">${paint}</g>`;
}

const R08_HAIR={edge:'#46517e',shadow:'#586897',base:'#7a89b8',mid:'#a2b2d7',light:'#c2cfea',glint:'#e2e8f5'};
function r12LockSurface(id,knots,index){
 // Use the exact same sampled centreline as the base tress: local light and
 // valley faces must not take shortcuts across a curl or overshoot its edge.
 const q=[];
 for(let i=0;i<knots.length-1;i++){
  const a=knots[Math.max(0,i-1)],b=knots[i],c=knots[i+1],d=knots[Math.min(knots.length-1,i+2)];
  for(let j=0;j<6;j++){const t=j/6,t2=t*t,t3=t2*t;q.push([0,1,2].map(k=>.5*(2*b[k]+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(-a[k]+3*b[k]-3*c[k]+d[k])*t3)));}
 }
 q.push(knots.at(-1));
 const shade=['#53618e','#6576a2','#7181ae','#61729e'][index%4];
 let paint=tress(id,knots,{...R08_HAIR,base:shade,mid:index%2?'#8495be':'#8e9fc8',light:'#aebfdf',glint:'#cbd7ed'},{density:6,shine:.095});
 const offsetPoint=(i,f)=>{const v=q[i],a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;return [v[0]+dy/len*Math.max(0,v[2])*f,v[1]-dx/len*Math.max(0,v[2])*f];};
 const face=(from,to,offset,width,color,opacity)=>{
  const start=Math.floor(from*(q.length-1)),end=Math.ceil(to*(q.length-1)),left=[],right=[];
  for(let i=start;i<=end;i++){const taper=Math.pow(Math.max(0,Math.sin(Math.PI*(i-start)/(end-start))),.8);left.push(offsetPoint(i,offset+width*taper));right.push(offsetPoint(i,offset-width*taper));}
  right.reverse();return p(curve(left)+'L'+right[0].join(' ')+curve(right,false)+'Z',color,'none',0,'opacity="'+opacity+'"');
 };
 const phase=(index%4)*.045;
 paint+=face(.16+phase,.49+phase,-.53,.23,'#303f6c',.85)+face(.24+phase,.38+phase,.36,.075,'#c2cfea',.74)+face(.57-phase,.85-phase,-.3,.18,'#3c4b77',.76)+face(.74-phase,.89-phase,.48,.055,'#b9c9e5',.7);
 for(let k=0;k<13;k++){
  const from=.1+((k+index)%5)*.105,to=Math.min(.96,from+.23+((k+index)%3)*.11),start=Math.floor(from*(q.length-1)),end=Math.ceil(to*(q.length-1)),points=[];
  for(let i=start;i<=end;i++)points.push(offsetPoint(i,-.82+k*.13+.035*Math.sin(i*.17+k)));
  paint+=l(curve(points),k%4===0?'#d3dded':k%2?'#455580':'#a8b9d9',k%3===0?.065:.04,'opacity=".72"');
 }
 return '<g data-component="'+id+'-broken-peaks-and-valleys">'+paint+'</g>';
}
function shoulderWaves(nativeCurl){
 // R11: the right rectangular native crops produced severed roots and a
 // serrated overlap belt. Retire those pieces rather than covering the cuts.
 // Every replacement below is one continuous, tapered authored lock from
 // beneath the rear crown to its own return tip. Native sources remain the
 // construction reference; only the unchanged left group is transplanted.
 const curl=nativeCurl.replace(/#[a-f\d]{6}/gi,h=>blue(h));
 const nativePatch=(id,source,region,transform)=>`<g data-component="${id}" transform="${transform}">${clip(id+'-source-region',region,namespace(source,id+'-source'))}</g>`;
 const locks=[
  {id:'rear-long',points:[[81.5,33,.2],[87,43,1.7],[96,51,1.1],[108,57,2.4],[117,61,1.7],[117,67,.9],[108,73,1.8],[106,80,.7],[112,86,1.6],[108,96,.55],[110,105,0]]},
  {id:'rear-high',points:[[82,34,.2],[88,44,1.3],[100,50,.8],[112,52,1.8],[120,57,2.3],[121,63,1],[115,68,1.1],[111,66,.35],[114,63,0]]},
  {id:'inner-long',points:[[82,35,.3],[85,48,2.2],[88,58,.7],[95,65,1.6],[96,71,.8],[90,76,1.9],[91,81,.75],[99,88,2.2],[100,95,1.1],[95,103,.4],[96,110,0]]},
  {id:'outer-soft',points:[[83,35,.25],[91,45,1.45],[104,50,.8],[119,55,2.6],[126,62,1.8],[123,68,.7],[116,72,1.3],[115,77,.8],[120,80,.4],[124,77,0]]},
  {id:'middle-return',points:[[82,35,.2],[86,47,1.8],[96,54,.7],[107,60,2.1],[109,65,.9],[103,69,1.5],[99,73,.7],[102,77,1.7],[107,79,.65],[105,84,.3],[101,84,0]]},
  {id:'front-low',points:[[81.5,36,.2],[84,49,1.4],[86,60,.6],[92,68,1.35],[91,73,.6],[88,77,1.2],[89,82,.45],[95,87,1.1],[94,94,.35],[91,97,0]]},
  {id:'high-fine-return',points:[[82,34,.1],[88,43,.85],[99,48,.45],[110,51,1],[115,55,.5],[114,59,.4],[110,60,.6],[108,57,0]]},
  {id:'small-inner-return',points:[[82,35,.12],[85,47,.5],[91,56,.35],[98,60,.9],[100,64,.4],[98,68,.7],[95,67,.25],[96,64,0]]}
 ];
 const volume=locks.map(({id,points},i)=>r12LockSurface('qw-r12-connected-'+id,points,i)).join('');
 const left=nativePatch('qw-r10-native-left-curl',curl,'M0 38H65V86H0Z','translate(54 45) rotate(12) scale(1.35 1.75) translate(-54 -38)');
 const roots=tress('qw-r10-left-root-bridge',[[54,34,.12],[53,43,2],[51,53,2.2],[48,63,1.4],[46,69,0]],R08_HAIR,{density:11,shine:.44});
 return '<g data-component="qwen-r11-continuous-rooted-curl-cascades">'+volume+left+roots+'</g>';
}

export function qwenCompatibilityBackHair(standard){
 // Inset only the rear crown shell behind independent native bangs.
 // R11 regression: clipping the complete hairstyle at y47 severed the new
 // continuous right roots. Curls retain their actual crown-to-tip curves;
 // the established inset still applies to the same native rear head shell.
 const crown='M56.7 24.3C61.1 20.3 76.1 19.8 80.4 23.5C84.7 27.8 84.5 37.2 85.3 43.3L87 47H140V226H0V47H52.8L53.9 43.5C55.3 36.4 53.9 29.4 56.7 24.3Z';
 return replaceComponent(standard,'qwen-native-crown-root',clip('qw-native-front-hair-crown-inset',crown,component(standard,'qwen-native-crown-root')));
}

export async function qwenHair(repo,front){
 const files={shell:'qq-show-fashion/fashion/extracted/1014731-402.swf/frames/1.svg',fringe:'qq-show-fashion/fashion/extracted/1014731-482.swf/frames/1.svg',spiral:'qq-show-fashion/fashion/extracted/1012245-482.swf/frames/1.svg'};
 const bytes=Object.fromEntries(await Promise.all(Object.entries(files).map(async([k,f])=>[k,await fs.readFile(path.resolve(repo,'..',f))])));
 const native=strip(bytes.shell.toString()).replace(/#[a-f\d]{6}/gi,h=>blue(h,84));
 const shell='<g data-component="qwen-native-crown-root">'+namespace(native,'qw-native-root')+'</g>';
 const fringe=namespace(strip(bytes.fringe.toString()).replace(/#[a-f\d]{6}/gi,h=>blue(h)),'qwen-human-native-fringe');
 let braid=component(front,'qwen-sculpt-interlaced-three-strand-braid');
 // Preserve Qwen's swept forehead opening and braid-root silhouette. The R27
 // full native shoulder curls are removed; fine original crown paint stays
 // inside this explicitly derived character-specific side-swept boundary.
 const swept='M69.3 18.7C61.1 16.8 53 21.4 50.9 28.3C48.4 34.7 49.3 41.6 52.1 46.3L53.4 48.6C52.8 44.5 53.8 41.2 55.3 38.6L55 40.9C55.8 38.5 56.8 36.2 58.1 34.4C60.1 37.1 62.7 38.1 65.7 38.1C67.5 34.8 67.8 31.9 67.3 28C69.6 30.9 73.4 34 77.5 36.2C80.9 38.4 83.2 42.6 84.7 47.2L85 49.9C86.3 48 87 45.6 87.3 43.4L87.5 45.1C89 40.6 89.3 37 88.4 33C87.4 25.4 80.1 19.1 73.8 18.1Z';
 const capDefs=`<defs><linearGradient id="qw-complete-swept-cap" x1="49" y1="26" x2="88" y2="35" gradientUnits="userSpaceOnUse"><stop stop-color="#505b8e"/><stop offset=".32" stop-color="#a4b2dc"/><stop offset=".56" stop-color="#7789bc"/><stop offset=".82" stop-color="#98a8d2"/><stop offset="1" stop-color="#535f92"/></linearGradient><linearGradient id="qw-braid-root-round" x1="82" y1="44" x2="89" y2="47" gradientUnits="userSpaceOnUse"><stop stop-color="#515e90"/><stop offset=".4" stop-color="#a2b3dc"/><stop offset=".72" stop-color="#7a8cbd"/><stop offset="1" stop-color="#465483"/></linearGradient></defs>`;
 const capVolume=`<defs><radialGradient id="qw-r5-crown-turn" cx=".52" cy=".31" r=".7"><stop stop-color="#bec8e7" stop-opacity=".68"/><stop offset=".56" stop-color="#96a8d2" stop-opacity=".3"/><stop offset="1" stop-color="#596391" stop-opacity="0"/></radialGradient></defs>`+
 p('M67.8 19C58.4 19.1 51 26.1 51 35.7C50.7 40.2 52.6 44.5 53.2 46.6C52.5 40.3 54.2 35.9 57.1 30.4C60.4 24.8 64.5 21.8 67.8 19Z','url(#qw-r5-crown-turn)')+
 p('M57.7 25.7C53.4 31.9 52.8 36.2 53.3 42.2C53.3 38 54.7 33.6 56.4 30.5C55.1 34.5 54.4 38.5 54.3 40.7C54.5 34.8 56.5 29.4 57.7 25.7Z','#a8b8dc','none',0,'opacity=".39"')+
 p('M73.5 20.7C80.1 23 85.7 28.4 87.1 35.5C88 40.7 86.3 44.8 85.7 48.6C85.3 44.1 85.7 40 84.3 35.4C82.4 29.2 77.9 24 73.5 20.7Z','url(#qw-r5-crown-turn)')+
 p('M77.3 25.2C81 28.7 83.9 33 84.2 37.6C84.3 41.2 85 44.6 86 46.6C84.1 44 82.9 40.5 82.6 37.1C82.3 32.9 80.1 28.5 77.3 25.2Z','#4d5b8c','none',0,'opacity=".17"');
 const rootD='M81.8 38.3C86.6 40.9 88.6 43.5 88.1 47.3C87.9 50.3 86.2 52 87.1 54.2L85.4 55.1C83.4 53.3 82.7 50.7 83.5 47.4C84.8 43.5 82.4 41.5 81.8 38.3Z';
 braid=replaceComponent(braid,'qwen-sculpt-braid-root',`<g data-component="qwen-sculpt-braid-root">${p(rootD,'url(#qw-braid-root-round)','#505b8b',.24)+clip('qw-braid-root-native-fibres',rootD,namespace(fringe,'qw-root-flow-detail'))}</g>`);
 // Retire the seven enclosed two-lobed knots completely. Single diagonal
 // over-strands now enter under the preceding crossover and continue into
 // the next; a common recessed core connects every crossing to root and tie.
 for(let index=0;index<7;index++)braid=replaceComponent(braid,'qwen-sculpt-braid-crossing-'+index,'');
 braid=braid.replace(/<path d="M85 52C85\.7 65[^>]*\/>/,'');
 braid=braid.replace('<g data-component="qwen-sculpt-interlaced-three-strand-braid">','<g data-component="qwen-sculpt-interlaced-three-strand-braid">'+wovenBraid());
 braid=replaceComponent(braid,'qwen-sculpt-braid-loose-tail-left',tress('qw-r08-braid-tail-left',[[87.5,96.4,.35],[86.6,103.5,1.05],[85.4,111.1,.57],[84.2,114.4,0]],R08_HAIR,{density:15,shine:.5,front:true}));
 braid=replaceComponent(braid,'qwen-sculpt-braid-loose-tail-right',tress('qw-r08-braid-tail-right',[[89.1,96.6,.35],[91,102.3,1],[89.6,109.7,.65],[90.4,113.1,0]],R08_HAIR,{density:16,shine:.5,front:true}));
 const refined=`<g data-component="qwen-round5-flowing-character-swept-cap">${capDefs+p(swept,'url(#qw-complete-swept-cap)','#515d8d',.28)+clip('qw-character-side-swept-crown',swept,fringe+capVolume)}</g>`+braid;
 const provenance={
  source:'1014731-402.swf + 1014731-482.swf',
  part:'Native rear crown and Qwen front sweep with native crown paint',
  spiralSourceSvg:files.spiral,
  spiralSourceSvgSha256:crypto.createHash('sha256').update(bytes.spiral).digest('hex'),
  frontSourceSvg:files.fringe,
  frontSourceSvgSha256:crypto.createHash('sha256').update(bytes.fringe).digest('hex'),
  shellSourceSvg:files.shell,
  shellSourceSvgSha256:crypto.createHash('sha256').update(bytes.shell).digest('hex'),
  braid:'R14: three continuous ribbons have unequal width bulges and pinches at different depths. Nine changed exchange intervals preserve the y51 root and y96.6 tie; local narrow peaks and seven interrupted fibres follow each crossing rather than making equal leaf cells. R13 continuous shoulder curls and cap remain unchanged. Visual references: 1014731-482 curl valleys and 1014947-482 split/merge fibres. No new native borrowing.',
  shoulderWaves:{
   round:73,iteration:'R13',
   references:['ai-reference/qwen/standard.jpg','ai-reference/qwen/a-pose.png','reference-20-looks/native-05.png','reference-20-looks/native-06.png','reference-20-looks/native-10.png'],
   construction:'R12 preserves the continuous ear-rear roots and shell-only compatibility inset. Eight authored locks now pinch and swell at different heights, use smaller inner returns, deep local valleys and interrupted narrow reflected peaks, with fewer continuous fibres and short curve-following flyaway fibres. The left native crop and crown/fringe remain unchanged. Braid exchanges have darker overlap faces. No new native geometry is borrowed; 1002062 and 1026875 root/valley structures are visually checked construction references.',
   overlap:'The standard crown and braid register to the existing head. The mixed nape opens below native fringe registration.'
  }
 };
 return {materialProvenance:{crownAndShoulderWaves:provenance},back:shoulderWaves(strip(bytes.fringe.toString()))+shell,front:refined,provenance};

}

function component(svg,name){
 const at=svg.indexOf(`data-component="${name}"`);if(at<0)throw new Error('Missing Qwen identity component '+name);
 const start=svg.lastIndexOf('<g',at),open=svg.indexOf('>',at)+1;let depth=1;
 for(const m of svg.slice(open).matchAll(/<\/?g\b[^>]*>/g)){depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;if(!depth)return svg.slice(start,open+m.index+m[0].length);}
 throw new Error('Unclosed Qwen identity component '+name);
}

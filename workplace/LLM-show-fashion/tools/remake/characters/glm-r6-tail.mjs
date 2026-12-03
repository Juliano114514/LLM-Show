import {namespace} from '../../fashion-character.mjs';
import {path as p,group as g,clip} from '../../fashion-brushwork.mjs';
const fmt=a=>a.map(v=>Number(v.toFixed(4))).join(' ');
const tag=(id,s,tf='')=>g('glm-r6-tail-'+id,s,tf);
const mix=(a,b,t)=>a+(b-a)*t;
const bez=(a,b,c,d,t)=>mix(mix(mix(a,b,t),mix(b,c,t),t),mix(mix(b,c,t),mix(c,d,t),t),t);
const point=(a,b,c,d,t)=>[bez(a[0],b[0],c[0],d[0],t),bez(a[1],b[1],c[1],d[1],t)];
function frame(t){
 const a=t<=.52?[85,106.8]:[117,158],b=t<=.52?[90,121]:[130,181],c=t<=.52?[104,137]:[118,196],d=t<=.52?[117,158]:[99,204],q=t<=.52?t/.52:(t-.52)/.48;
 const at=point(a,b,c,d,q),v=[3*(1-q)**2*(b[0]-a[0])+6*(1-q)*q*(c[0]-b[0])+3*q*q*(d[0]-c[0]),3*(1-q)**2*(b[1]-a[1])+6*(1-q)*q*(c[1]-b[1])+3*q*q*(d[1]-c[1])],len=Math.hypot(...v),u=v.map(n=>n/len);
 return {at,u,n:[u[1],-u[0]],width:2*(1-t)+.5*t+13.5*Math.sin(Math.PI*t)**.8};
}
const at=(t,n)=>{const f=frame(t);return [f.at[0]+f.n[0]*f.width*n,f.at[1]+f.n[1]*f.width*n];};
function smooth(points){let d='M'+fmt(points[0]);for(let i=0;i<points.length-1;i++){const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],e=points[Math.min(points.length-1,i+2)];d+='C'+fmt([b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6])+' '+fmt([c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6])+' '+fmt(c);}return d;}
function outline(){
 // Keep the hip root and round core; unequal swept tips break the old
 // scalloped contour into short guard-fur tufts (under 0.9 stage pixels).
 const ticks=[0,.12,.205,.292,.39,.472,.55,.633,.701,.774,.838,.897,.944,.975,1];
 const flank=side=>{
  let d='';
  for(let i=0;i<ticks.length-1;i++){
   const t=ticks[i],u=ticks[i+1],q=(t+u)/2,n=side;
   const start=at(t,n),end=at(u,n),apex=at(u-(u-t)*.14,side*(1+(t<.12||u>.975?0:[.042,.068,.031,.057][i%4])));
   if(!i)d='M'+fmt(start);
   d+='Q'+fmt(at(q,n*1.012))+' '+fmt(apex)+'L'+fmt(end);
  }
  return d;
 };
 const right=[];
 for(let i=0;i<=72;i++){const t=1-i/72,small=t<.12||t>.975?0:.026*(1+Math.sin(i*2.19));right.push(at(t,-1-small));}
 return flank(1)+smooth(right).replace(/^M/,'L')+'Z';
}

function coatPlane(sections){
 const edge=sections.map(([t,,outer])=>at(t,outer));
 const returnEdge=sections.map(([t,inner])=>at(t,inner)).reverse();
 return smooth([...edge,...returnEdge])+'Z';
}

export function glmTailLayers(){
 const shape=outline();
 // R12: light follows the visible normal of the existing curved cylinder.
 // The round core and fine guard hairs differ from the adjacent folded satin.
 // Both render layers replay this exact surface through the existing mask.
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],Math.max(0,Math.min(1,t))));
 const colour=(t,n)=>{
  const f=frame(t),side=Math.max(-1,Math.min(1,n)),front=Math.sqrt(Math.max(0,1-side*side));
  const diffuse=Math.max(0,.83*front+(-.32*f.n[0]-.47*f.n[1])*side);
  const ridge=.035*Math.sin(t*13+n*4)+.018*Math.cos(t*29-n*7);
  const crest=.055*Math.exp(-Math.pow((n+.16+.09*Math.sin(t*7))/.29,2));
  const lit=Math.max(0,Math.min(1,.055+.77*Math.pow(diffuse,1.8)+crest+ridge));
  const dark=blend(rgb('#111722'),rgb('#89778f'),lit);
  const pale=blend(rgb('#8c819e'),rgb('#fff9ff'),Math.min(1,.14+lit*.98));
  const boundary=.772+.026*Math.sin(n*12.1)+.017*Math.sin(n*26+1)+.025*n;
  const q=Math.max(0,Math.min(1,(t-boundary)/.065));
  return '#'+blend(dark,pale,q*q*(3-2*q)).map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
 };
 let surface='',tones='';
 const rows=180;
 for(let i=0;i<rows;i++){
  const t=Math.max(0,(i-.45)/rows),u=Math.min(1,(i+1.45)/rows),mid=(t+u)/2;
  const lo=at(mid,-1.08),hi=at(mid,1.08),key='glm-r09-tail-cross-light-'+i;
  let stops='';
  for(let j=0;j<=42;j++){const n=-1.08+j*2.16/42;stops+=`<stop offset="${j/42}" stop-color="${colour(mid,n)}"/>`;}
  tones+=`<linearGradient id="${key}" gradientUnits="userSpaceOnUse" x1="${lo[0]}" y1="${lo[1]}" x2="${hi[0]}" y2="${hi[1]}">${stops}</linearGradient>`;
  const d='M'+fmt(at(t,-1.08))+'L'+fmt(at(u,-1.08))+' '+fmt(at(u,1.08))+' '+fmt(at(t,1.08))+'Z';
  surface+=p(d,`url(#${key})`);
 }
 surface='<defs>'+tones+'</defs>'+surface;
 // Distinct short underfur and longer guard fibres share the bend. Unequal
 // starts and ends avoid a comb of equal dark points across the white tip.
 let fibres='';
 for(let i=0;i<460;i++){
  const n=-.98+1.96*((i*.61803398875)%1),t=.13+.77*((i*.38196601125)%1);
  const end=Math.min(.995,t+.025+.047*((i* .271828)%1)),mid=(t+end)/2;
  const bend=.035*Math.sin(i*1.7),w=.0021+.0039*((i*.41421356)%1);
  const d=coatPlane([[t,n,n],[mid,n-w,n+w],[end,n+bend,n+bend]]);
  const white=t>.79,c=white?(i%3?'#fffaff':'#a599b1'):(i%3?'#9c87a5':'#101722');
  fibres+=p(d,c,'none',0,`opacity="${i%3?.3+.05*((i*.37)%1):.5}"`);
 }
 for(const [i,[t,n,length,w]]of [[.31,-.64,.18,.045],[.43,.31,.15,.065],[.52,-.2,.19,.055],[.62,.72,.14,.075],[.68,-.73,.15,.04],[.74,-.38,.13,.065],[.76,.25,.14,.045],[.81,.69,.15,.07],[.86,-.47,.12,.06],[.9,.1,.09,.045]].entries()){
  const e=Math.min(.995,t+length),c=t>.8?'#fff9ff':t>.73?'#b9aec5':'#766b82';
  fibres+=p(coatPlane([[t,n,n],[(t+e)/2,n-w,n+w],[e,n+.04*Math.sin(i),n+.04*Math.sin(i)]]),c,'none',0,`opacity="${t>.8?.54:.28}"`);
 }
 let clumps='';
 const swells=[
  [.23,-.55,.20,.16],[.31,.18,.19,.19],[.41,.67,.19,.15],
  [.47,-.34,.21,.22],[.56,.29,.18,.17],[.63,-.76,.18,.12],
  [.68,.68,.17,.18],[.73,-.2,.18,.16],[.79,.34,.17,.19],
  [.84,-.57,.13,.16],[.89,.64,.1,.14],
 ];
 for(const [i,[t,n,len,oldWidth]]of swells.entries()){
  const w=oldWidth*.64;
  const e=Math.min(.995,t+len),q=t+len*.48,id='glm-r09-fur-swell-'+i;
  const from=at(q,n-w),to=at(q,n+w),light=t>.78?'#fdf7ff':'#6d6178',dark=t>.78?'#a69ab5':'#21212c';
  clumps+=`<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${from[0]}" y1="${from[1]}" x2="${to[0]}" y2="${to[1]}"><stop stop-color="${dark}" stop-opacity="0"/><stop offset=".32" stop-color="${light}" stop-opacity=".58"/><stop offset=".65" stop-color="${light}" stop-opacity=".19"/><stop offset="1" stop-color="${dark}" stop-opacity=".61"/></linearGradient></defs>`+
   p(coatPlane([[t,n-w*.4,n-w*.4],[q,n-w,n+w],[e,n+.08,n+.08]]),`url(#${id})`);
 }
 // R13: unequal overlapping clumps have a darker receiving root and a
 // narrow reflected facing; their curved ends diverge along the coat bend.
 // These internal volumes retain the exact envelope and white-tip boundary.
 let returns='';
 const tufts=[[.28,.51,.15,.11],[.35,-.38,.18,.18],[.44,.08,.14,.15],
  [.49,.68,.17,.13],[.55,-.53,.16,.19],[.61,.29,.13,.16],
  [.66,-.12,.15,.22],[.70,.62,.13,.12],[.73,-.65,.12,.13],
  [.83,-.37,.10,.14],[.85,.23,.11,.17],[.89,.65,.075,.11]];
 for(const [i,[t,n,len,w]]of tufts.entries()){
  const e=t+len,q=t+len*.43,drift=.05*Math.sin(i*1.9),key='glm-r13-coat-return-'+i;
  const a=at(q,n-w),b=at(q,n+w),white=t>.8;
  returns+=`<defs><linearGradient id="${key}" gradientUnits="userSpaceOnUse" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"><stop stop-color="${white?'#9f91af':'#141923'}" stop-opacity="0"/><stop offset=".25" stop-color="${white?'#a99abb':'#141923'}" stop-opacity=".66"/><stop offset=".52" stop-color="${white?'#fff7ff':'#8e7b98'}" stop-opacity=".61"/><stop offset="1" stop-color="${white?'#c0afce':'#4d405d'}" stop-opacity="0"/></linearGradient></defs>`+
   p(coatPlane([[t,n-w*.2,n-w*.2],[q,n-w,n+w],[e,n+drift,n+drift]]),`url(#${key})`);
  for(let j=0;j<9;j++){
   const off=n-w*.65+j*w*.14,start=t+.022+(j%4)*.011,end=e-.008-(j%3)*.013;
   returns+=p(coatPlane([[start,off,off],[(start+end)/2,off-.0018,off+.0018],[end,off+drift,off+drift]]),white?'#fffaff':'#aa92b2','none',0,'opacity=".47"');
  }
 }
 const tail=p(shape,'#22232e')+clip('glm-r6-tail-envelope',shape,surface+clumps+returns+fibres);

 // The complete tail sits behind the body and attaches at the hip. The
 // facing flank passes over the apron as the tail curls up at the tip.
 // Both layers paint the same surface where they meet.
 const foreground=`<defs>
  <linearGradient id="glm-r48-tail-apron-merge" gradientUnits="userSpaceOnUse" x1="107" y1="148" x2="112" y2="177">
   <stop stop-color="white" stop-opacity="0"/><stop offset=".36" stop-color="white" stop-opacity=".32"/><stop offset="1" stop-color="white"/>
  </linearGradient>
  <mask id="glm-r48-tail-apron-overlap" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226">
   <path d="M121 141H140V210H98C101.5 202 108 188 111.4 175.7C114.3 165.16 117.77 151.25 121 141Z" fill="url(#glm-r48-tail-apron-merge)"/>
  </mask>
 </defs><g mask="url(#glm-r48-tail-apron-overlap)">${namespace(tail,'glm-r48-foreground')}</g>`;

 return {
  back:tag('complete-hip-rooted-tail',tail),
  effect:tag('returning-flank-over-apron',foreground),
 };
}

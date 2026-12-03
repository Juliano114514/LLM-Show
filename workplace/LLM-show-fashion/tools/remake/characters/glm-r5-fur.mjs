import {namespace} from '../../fashion-character.mjs';
import {path as p,group as g,clip} from '../../fashion-brushwork.mjs';

// One curved volume. Broad tapered locks carry overlap/return geometry;
// retained native brush forms are quiet subsidiary paint, never whole pelts.
const tag=(id,s,tf='')=>g('glm-r5-fur-'+id,s,tf);
const fmt=a=>a.map(n=>Number(n.toFixed(4))).join(' ');
const mix=(a,b,t)=>a+(b-a)*t;
const bez=(a,b,c,d,t)=>mix(mix(mix(a,b,t),mix(b,c,t),t),mix(mix(b,c,t),mix(c,d,t),t),t);
const curve=(a,b,c,d,t)=>[bez(a[0],b[0],c[0],d[0],t),bez(a[1],b[1],c[1],d[1],t)];
const derivative=(a,b,c,d,t)=>[3*(1-t)**2*(b[0]-a[0])+6*(1-t)*t*(c[0]-b[0])+3*t*t*(d[0]-c[0]),3*(1-t)**2*(b[1]-a[1])+6*(1-t)*t*(c[1]-b[1])+3*t*t*(d[1]-c[1])];
function frame(t){
 const a=t<=.52?[85,106.8]:[117,158],b=t<=.52?[90,121]:[130,181],c=t<=.52?[104,137]:[118,196],d=t<=.52?[117,158]:[99,204],q=t<=.52?t/.52:(t-.52)/.48;
 const at=curve(a,b,c,d,q),v=derivative(a,b,c,d,q),len=Math.hypot(...v),u=v.map(n=>n/len);
 return {at,u,n:[u[1],-u[0]],width:2*(1-t)+.5*t+13.5*Math.sin(Math.PI*t)**.8};
}
const at=(t,n)=>{const f=frame(Math.max(0,Math.min(1,t)));return [f.at[0]+f.n[0]*f.width*n,f.at[1]+f.n[1]*f.width*n];};
function smooth(points){let d='M'+fmt(points[0]);for(let i=0;i<points.length-1;i++){const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],e=points[Math.min(points.length-1,i+2)];d+='C'+fmt([b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6])+' '+fmt([c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6])+' '+fmt(c);}return d;}
function outline(){const left=[],right=[];for(let i=0;i<=24;i++){left.push(at(i/24,1));right.push(at(i/24,-1));}return smooth([...left,...right.reverse()])+'Z';}
function tone(hex,white){const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),t=Math.max(0,Math.min(1,(c[0]*.3+c[1]*.5+c[2]*.2-25)/155)),a=white?[178,166,190]:[26,22,33],b=white?[250,243,251]:[89,77,104];return '#'+a.map((n,i)=>Math.round(n+(b[i]-n)*t).toString(16).padStart(2,'0')).join('');}
function brush(glyph,pt,u,white,opacity=.26){const b=glyph.bounds,cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2;return `<g opacity="${opacity}" transform="translate(${fmt(pt)}) rotate(${Math.atan2(u[1],u[0])*180/Math.PI-90}) translate(${-cx} ${-cy})"><g transform="matrix(${glyph.matrix.join(' ')})">${glyph.markup.replace(/#[a-f\d]{6}/gi,h=>tone(h,white))}</g></g>`;}

function lockGeometry(start,end,n,w,sample=at){
 const q=(t,o)=>fmt(sample(t,o)),span=end-start;
 return 'M'+q(start,n-w*.48)+'C'+q(start+span*.23,n-w)+' '+q(end-span*.26,n-w*.8)+' '+q(end-span*.07,n-w*.38)+
  'Q'+q(end-span*.18,n-w*.24)+' '+q(end+span*.02,n-w*.32)+
  'Q'+q(end-span*.13,n-w*.04)+' '+q(end+span*.10,n+w*.04)+
  'Q'+q(end-span*.16,n+w*.17)+' '+q(end+span*.04,n+w*.31)+
  'Q'+q(end-span*.15,n+w*.4)+' '+q(end-span*.1,n+w*.58)+
  'C'+q(end-span*.32,n+w*.62)+' '+q(start+span*.24,n+w*.96)+' '+q(start,n+w*.43)+
  'Q'+q(start-span*.08,n)+' '+q(start,n-w*.48)+'Z';
}
function layeredLock(id,{start,end,n,w,white=false},sample=at){
 const root=sample(start,n),tip=sample(end,n),side=sample((start+end)/2,n-w),far=sample((start+end)/2,n+w),d=lockGeometry(start,end,n,w,sample),key='glm-r5-lock-'+id;
 const shadow=white?'#9886a8':'#0d0c14',light=white?'#ede1f2':'#50445b',mid=white?'#d9cbe2':'#3d3349',dark=white?'#b2a1c2':'#2b2235';
 // A broad turned flank and a short contact crescent give each lock thickness.
 // Gradient root fades into the same parent volume; no flat caps or cut tiles.
 const defs=`<defs><linearGradient id="${key}-face" gradientUnits="userSpaceOnUse" x1="${side[0]}" y1="${side[1]}" x2="${far[0]}" y2="${far[1]}"><stop stop-color="${dark}" stop-opacity=".12"/><stop offset=".28" stop-color="${mid}" stop-opacity=".44"/><stop offset=".61" stop-color="${light}" stop-opacity=".29"/><stop offset="1" stop-color="${dark}" stop-opacity=".52"/></linearGradient><linearGradient id="${key}-fade" gradientUnits="userSpaceOnUse" x1="${root[0]}" y1="${root[1]}" x2="${tip[0]}" y2="${tip[1]}"><stop stop-color="white" stop-opacity="0"/><stop offset=".24" stop-color="white" stop-opacity=".7"/><stop offset=".64" stop-color="white"/><stop offset="1" stop-color="white"/></linearGradient><mask id="${key}-root" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><path fill="url(#${key}-fade)" d="M0 0H140V226H0Z"/></mask></defs>`;
 const q=(t,o)=>fmt(sample(t,o)),s=end-start;
 const returnD='M'+q(start+s*.4,n+w*.5)+'C'+q(start+s*.72,n+w*.63)+' '+q(end-s*.14,n+w*.44)+' '+q(end+s*.11,n+w*.13)+'Q'+q(end-s*.16,n+w*.14)+' '+q(end-s*.08,n+w*.47)+'C'+q(end-s*.32,n+w*.57)+' '+q(start+s*.52,n+w*.63)+' '+q(start+s*.4,n+w*.5)+'Z';
 const contact='M'+q(end-s*.29,n-w*.3)+'Q'+q(end-s*.09,n+w*.03)+' '+q(end+s*.08,n+w*.15)+'Q'+q(end-s*.04,n+w*.26)+' '+q(end-s*.16,n+w*.25)+'Q'+q(end-s*.15,n+w*.05)+' '+q(end-s*.29,n-w*.3)+'Z';
 return tag(id,defs+`<g mask="url(#${key}-root)">`+p(d,`url(#${key}-face)`)+p(returnD,dark,'none',0,'opacity=".47"')+p(contact,shadow,'none',0,'opacity=".30"')+'</g>');
}

export function glmR5Tail(materials,body=null){
 const id='glm-r5-tail',shape=outline(),defs=`<defs><linearGradient id="${id}-dark" gradientUnits="userSpaceOnUse" x1="88" y1="150" x2="135" y2="170"><stop stop-color="#1c1726"/><stop offset=".43" stop-color="#52435f"/><stop offset=".72" stop-color="#302438"/><stop offset="1" stop-color="#17111f"/></linearGradient><linearGradient id="${id}-white" gradientUnits="userSpaceOnUse" x1="102" y1="185" x2="131" y2="198"><stop stop-color="#b9a9c3"/><stop offset=".43" stop-color="#f8edf6"/><stop offset="1" stop-color="#d0bedb"/></linearGradient></defs>`;
 const boundary=[];for(let i=0;i<=12;i++){const n=1-i/6;boundary.push(at(.66-.045*n,n));}
 const outer=[],inner=[];for(let i=0;i<=12;i++)outer.push(at(.654+.346*i/12,1));for(let i=12;i>=0;i--)inner.push(at(.754+.246*i/12,-1));
 const white=smooth([...outer,...inner,...boundary.reverse()])+'Z';
 const locks=[
  {start:.19,end:.35,n:-.57,w:.22},{start:.31,end:.46,n:.05,w:.27},{start:.40,end:.57,n:.63,w:.26},
  {start:.43,end:.60,n:-.55,w:.30},{start:.51,end:.68,n:.14,w:.29},
  {start:.62,end:.79,n:-.75,w:.26},{start:.63,end:.81,n:-.30,w:.31},
  {start:.61,end:.78,n:.20,w:.31},{start:.58,end:.75,n:.66,w:.28},{start:.57,end:.70,n:.92,w:.17},
  {start:.79,end:.94,n:-.60,w:.27,white:true},{start:.81,end:.96,n:.02,w:.31,white:true},{start:.76,end:.89,n:.65,w:.27,white:true},
  {start:.89,end:.995,n:.13,w:.29,white:true}
 ];
 const fade=`<defs><linearGradient id="${id}-undercoat-root" gradientUnits="userSpaceOnUse" x1="112" y1="173" x2="116" y2="190"><stop stop-color="white" stop-opacity="0"/><stop offset=".22" stop-color="white" stop-opacity=".04"/><stop offset=".67" stop-color="white" stop-opacity=".8"/><stop offset="1" stop-color="white"/></linearGradient><mask id="${id}-undercoat" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><path d="M0 0H140V226H0Z" fill="url(#${id}-undercoat-root)"/></mask></defs>`;
 const shell=p(shape,`url(#${id}-dark)`)+fade+clip(id+'-pale-base',shape,`<g mask="url(#${id}-undercoat)">`+p(shape,`url(#${id}-white)`)+`</g>`);
 // Distal locks first: nearer roots overlap the lower locks, all in one flow.
 let pile=locks.map((v,i)=>({v,i})).sort((a,b)=>b.v.start-a.v.start).map(({v,i})=>layeredLock('tail-'+i,v)).join('');
 const fine=[],glyphs=materials.r5ClumpFur.filter(g=>[272,287,299,303,327,331].includes(g.index));
 for(let i=0;i<locks.length;i++){const v=locks[i],t=v.start+(v.end-v.start)*.76,f=frame(t);fine.push(brush(glyphs[i%glyphs.length],at(t,v.n+.03),f.u,v.white,.35));}
 const edge=[];for(let side of [-1,1])for(const [i,t] of [.27,.39,.51,.62,.73,.825,.91].entries()){
  const white=t>.81,v={start:t-(i%2?.029:.035),end:t+(i%3?.034:.042),n:side*.995,w:i%3?.065:.09,white};
  const skin=p(lockGeometry(v.start,v.end,v.n,v.w),`url(#${id}-dark)`)+`<g mask="url(#${id}-undercoat)">`+p(lockGeometry(v.start,v.end,v.n,v.w),`url(#${id}-white)`)+`</g>`;
  edge.push(skin+layeredLock('edge-'+side+'-'+i,v));
 }
 let result=defs+shell+clip(id+'-one-volume',shape,pile+fine.join(''))+edge.join('');
 if(body){const key=id+'-hip-occlusion',silhouette=namespace(body.replace(/#[a-f\d]{6}/gi,'#000000'),key+'-body');result=`<defs><clipPath id="${key}-zone"><path d="M73 98H105V128H73Z"/></clipPath><mask id="${key}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><path fill="white" d="M0 0H140V226H0Z"/><g clip-path="url(#${key}-zone)">${silhouette}</g></mask></defs><g mask="url(#${key})">${result}</g>`;}
 return tag('complete-hip-rooted-overlapping-tail',result);
}

export function glmR5Ears(materials){
 const a=[58.8,23.6],b=[52.2,21.6],c=[46.8,24],d=[40.4,26.9];
 const ear=(t,n)=>{const q=curve(a,b,c,d,Math.max(0,Math.min(1,t))),der=derivative(a,b,c,d,Math.max(0,Math.min(1,t))),len=Math.hypot(...der),u=der.map(v=>v/len),normal=[-u[1],u[0]],w=3.5*Math.pow(1-Math.min(1,t),.45)+1.6*Math.sin(Math.min(1,t)*Math.PI);return [q[0]+normal[0]*w*n,q[1]+normal[1]*w*n];};
 const edgeA=[],edgeB=[];for(let i=0;i<=18;i++){edgeA.push(ear(i/18,1));edgeB.push(ear(i/18,-1));}const shell=smooth([...edgeA,...edgeB.reverse()])+'Z';
 const defs='<defs><linearGradient id="glm-r5-ear-volume" gradientUnits="userSpaceOnUse" x1="49" y1="20" x2="50" y2="31"><stop stop-color="#18121f"/><stop offset=".48" stop-color="#5a4666"/><stop offset="1" stop-color="#24192e"/></linearGradient><radialGradient id="glm-r5-ear-hollow" gradientUnits="userSpaceOnUse" cx="51.8" cy="25.4" r="7.4" gradientTransform="translate(0 14) scale(1 .45)"><stop stop-color="#0e0d16"/><stop offset=".62" stop-color="#312437"/><stop offset="1" stop-color="#4e3b5a" stop-opacity="0"/></radialGradient></defs>';
 const hollow='M57 23.8C53.9 22.8 47.7 24.5 43.1 27C45.5 27.4 47.2 28.8 49.7 28.6C54 28.4 56.5 26.9 57 23.8Z';
 const layers=[
  {start:.19,end:.48,n:.44,w:.32},{start:.51,end:.87,n:.70,w:.31},
  {start:.17,end:.44,n:-.11,w:.39,white:true},{start:.34,end:.65,n:-.20,w:.36,white:true},{start:.55,end:.87,n:-.30,w:.32,white:true},{start:.74,end:.99,n:-.40,w:.22,white:true},
  {start:.04,end:.32,n:-.67,w:.35},{start:.31,end:.61,n:-.80,w:.28}
 ];
 const clumpPaint=materials.r5ClumpFur.filter(v=>[287,299,303,327].includes(v.index));
 const pile=layers.map((v,i)=>({v,i})).sort((a,b)=>b.v.start-a.v.start).map(({v,i})=>{
  const t=v.start+(v.end-v.start)*.78,centre=ear(t,v.n),a=ear(t-.01,v.n),b=ear(t+.01,v.n),u=[b[0]-a[0],b[1]-a[1]];
  return layeredLock('ear-'+i,v,ear)+clip('glm-r5-ear-clump-paint-'+i,lockGeometry(v.start,v.end,v.n,v.w,ear),brush(clumpPaint[i%clumpPaint.length],centre,u,v.white,.44));
 }).join('');
 const fringe=[[-.9,.25],[-.89,.47],[-.83,.69],[.88,.37],[.89,.61],[.72,.82]].map(([n,t],i)=>layeredLock('ear-edge-'+i,{start:t-.1,end:t+.17,n,w:.19,white:false},ear)).join('');
 const one=tag('short-thick-soft-left-ear',defs+p(shell,'url(#glm-r5-ear-volume)')+p(hollow,'url(#glm-r5-ear-hollow)')+clip('glm-r5-one-ear-pile',shell,pile)+fringe);
 return tag('paired-short-drooping-ears',one+tag('right-ear',namespace(one,'glm-r5-right-ear'),'translate(140 0) scale(-1 1)'),'rotate(-6 70 51)');
}

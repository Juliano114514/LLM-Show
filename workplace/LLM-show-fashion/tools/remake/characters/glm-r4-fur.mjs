import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {namespace} from '../../fashion-character.mjs';
import {path as p,group as g,clip} from '../../fashion-brushwork.mjs';

const tag=(id,s,tf='')=>g('glm-r4-fur-'+id,s,tf);
const v=(a,b,t)=>a+(b-a)*t;
const bez=(a,b,c,d,t)=>v(v(v(a,b,t),v(b,c,t),t),v(v(b,c,t),v(c,d,t),t),t);
const point=(a,b,c,d,t)=>[bez(a[0],b[0],c[0],d[0],t),bez(a[1],b[1],c[1],d[1],t)];
const tangent=(a,b,c,d,t)=>[3*(1-t)**2*(b[0]-a[0])+6*(1-t)*t*(c[0]-b[0])+3*t*t*(d[0]-c[0]),3*(1-t)**2*(b[1]-a[1])+6*(1-t)*t*(c[1]-b[1])+3*t*t*(d[1]-c[1])];
const fmt=a=>a.map(n=>Number(n.toFixed(4))).join(' ');

export async function loadGlmDirectionalFur(repo){
 const file=path.join(repo,'LLM-show-fashion/ai-workspace/workspace/glm/r4-native-fur-paint-library.json'),bytes=await fs.readFile(file),data=JSON.parse(bytes);
 const source=await fs.readFile(path.join(path.dirname(repo),data.source)),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
 if(sha(source)!==data.sourceSha256)throw new Error('R4 original native fur source changed');
 return {glyphs:data.glyphs,provenance:{part:'R4 directional fur brush vocabulary',source:data.source,sha256:data.sourceSha256,derivedSource:path.relative(repo,file).replaceAll('\\','/'),derivedSha256:sha(bytes),changes:'Complete original small opaque fur colour-plane paths, original d and placement matrices retained. Each is rigidly oriented along ONE continuous local root-to-tip flow, not repeated whole-pelt packages. Continuous authored volume and connected hip root are separate; no original pattern package, rectangular material tile, hard slice or direction jump remains.',classification:'Original native paint geometry used as individual brush forms, not source-count or path-count acceptance.'}};
}

function frame(t){
 const a=t<=.52?[85,106.8]:[117,158],b=t<=.52?[90,121]:[130,181],c=t<=.52?[104,137]:[118,196],d=t<=.52?[117,158]:[99,204],q=t<=.52?t/.52:(t-.52)/.48;
 const at=point(a,b,c,d,q),der=tangent(a,b,c,d,q),length=Math.hypot(...der),u=der.map(n=>n/length),n=[u[1],-u[0]];
 const width=2*(1-t)+.5*t+13.5*Math.sin(Math.PI*t)**.8;
 return {at,u,n,width};
}
function surface(t,offset=0,rootOnly=false){const f=frame(t),width=rootOnly?f.width*Math.max(0,1-(t/.46)**3):f.width;return {point:[f.at[0]+f.n[0]*width*offset,f.at[1]+f.n[1]*width*offset],...f,width};}
function smooth(points){
 let d='M'+fmt(points[0]);
 for(let i=0;i<points.length-1;i++){
  const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],e=points[Math.min(points.length-1,i+2)];
  d+='C'+fmt([b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6])+' '+fmt([c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6])+' '+fmt(c);
 }
 return d;
}
function outline(start=0,end=1,rootOnly=false){
 const outer=[],inner=[];for(let i=0;i<=18;i++){const t=start+(end-start)*i/18;outer.push(surface(t,1,rootOnly).point);inner.push(surface(t,-1,rootOnly).point);}
 return smooth([...outer,...inner.reverse()])+'Z';
}
function paintTone(hex,white){
 const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),t=Math.max(0,Math.min(1,(c[0]*.3+c[1]*.5+c[2]*.2-25)/155));
 const a=white?[174,163,183]:[24,19,31],b=white?[251,244,251]:[90,76,103];
 return '#'+a.map((n,i)=>Math.round(n+(b[i]-n)*t).toString(16).padStart(2,'0')).join('');
}
function brush(glyph,x,y,angle,white,opacity=1){
 const b=glyph.bounds,cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2;
 const raw=glyph.markup.replace(/#[a-f\d]{6}/gi,h=>paintTone(h,white));
 return `<g opacity="${opacity}" transform="translate(${x} ${y}) rotate(${angle}) translate(${-cx} ${-cy})"><g transform="matrix(${glyph.matrix.join(' ')})">${raw}</g></g>`;
}
function tuft(t,side,rootOnly=false){
 const f=surface(t,side,rootOnly),a=f.point,len=2.2+.8*Math.sin(t*13),tip=[a[0]+f.u[0]*len+f.n[0]*side*.55,a[1]+f.u[1]*len+f.n[1]*side*.55];
 const at=(u,n)=>[a[0]+f.u[0]*u+f.n[0]*n,a[1]+f.u[1]*u+f.n[1]*n];
 return 'M'+fmt(at(-.8,-side*.7))+'C'+fmt(at(.2,side*.8))+' '+fmt(at(1.7,side*.9))+' '+fmt(tip)+'C'+fmt(at(1.7,-side*.2))+' '+fmt(at(.2,-side*.6))+' '+fmt(at(-.8,-side*.7))+'Z';
}
function flowingLock(t,n,rootOnly=false){
 const phase=.012*Math.sin(t*79+n*17),start=Math.max(.025,t+phase),size=.047+.05*(.5+.5*Math.sin(t*58+n*23)),end=Math.min(rootOnly ? .44 : .985,start+size),w=.018+.022*(.5+.5*Math.sin(t*41+n*31));
 const at=(s,o)=>surface(s,o,rootOnly).point,a=at(start,n),tip=at(end,n+.01),m1=at(start+(end-start)*.3,n-w),m2=at(start+(end-start)*.71,n-w*.55),r1=at(start+(end-start)*.66,n+w*.38),r2=at(start+(end-start)*.24,n+w);
 return 'M'+fmt(a)+'C'+fmt(m1)+' '+fmt(m2)+' '+fmt(tip)+'C'+fmt(r1)+' '+fmt(r2)+' '+fmt(a)+'Z';
}
function tailPaint(materials,id,{rootOnly=false,body=null}={}){
 const end=rootOnly ? .46 : 1,shape=outline(0,end,rootOnly),edgeTufts=[];
 for(let t=.13;t<end-.04;t+=.067)for(const side of [-1,1])edgeTufts.push({d:tuft(t,side,rootOnly),white:!rootOnly&&t>.71-.055*side});
 const defs=`<defs><linearGradient id="${id}-locks-dark" gradientUnits="userSpaceOnUse" x1="95" y1="140" x2="135" y2="170"><stop stop-color="#a08ab3" stop-opacity=".14"/><stop offset=".48" stop-color="#6c567f" stop-opacity=".46"/><stop offset="1" stop-color="#35253f" stop-opacity=".06"/></linearGradient><linearGradient id="${id}-locks-white"><stop stop-color="#fff9ff" stop-opacity=".5"/><stop offset=".6" stop-color="#cab6d6" stop-opacity=".4"/><stop offset="1" stop-color="#a992bb" stop-opacity="0"/></linearGradient><linearGradient id="${id}-dark" gradientUnits="userSpaceOnUse" x1="88" y1="150" x2="135" y2="170"><stop stop-color="#1c1726"/><stop offset=".43" stop-color="#52435f"/><stop offset=".72" stop-color="#302438"/><stop offset="1" stop-color="#17111f"/></linearGradient><linearGradient id="${id}-white" gradientUnits="userSpaceOnUse" x1="102" y1="185" x2="131" y2="198"><stop stop-color="#b9a9c3"/><stop offset=".43" stop-color="#f8edf6"/><stop offset="1" stop-color="#d0bedb"/></linearGradient></defs>`;
 const outerWhite=[],innerWhite=[];
 if(!rootOnly){for(let i=0;i<=12;i++)outerWhite.push(surface(.655+.345*i/12,1).point);for(let i=12;i>=0;i--)innerWhite.push(surface(.765+.235*i/12,-1).point);}
 const whiteShape=!rootOnly?smooth([...outerWhite,...innerWhite])+'C114 186 122 183 '+fmt(outerWhite[0])+'Z':'';
 const strokes=[],glyphs=materials.directionalFur.filter(g=>g.bounds[2]-g.bounds[0]<=2.3&&g.bounds[3]-g.bounds[1]>=3.3);
 let k=0;
 for(let t=.045;t<end-.025;t+=.043){
  const f=surface(t,0,rootOnly),cols=f.width<4?[-.15,.4]:f.width<9?[-.58,.04,.62]:[-.74,-.36,.06,.43,.76];
  for(const [j,col] of cols.entries()){
   const jitter=.007*Math.sin(k*2.399),s=Math.max(.02,Math.min(end-.02,t+jitter)),n=col+.055*Math.sin(k*1.71),q=surface(s,n,rootOnly),angle=Math.atan2(q.u[1],q.u[0])*180/Math.PI-90+3.5*Math.sin(k*1.1);
   strokes.push(brush(glyphs[(k*17+j*7)%glyphs.length],q.point[0],q.point[1],angle,!rootOnly&&s>.71-.055*n,.3));k++;
  }
 }
 const locks=[];for(let t=.10;t<end-.11;t+=.108)for(const n of [-.62,-.18,.3,.65])locks.push(p(flowingLock(t,n,rootOnly),`url(#${id}-locks-${!rootOnly&&t>.69-.055*n?'white':'dark'})`));
 let result=defs+p(shape,`url(#${id}-dark)`)+edgeTufts.map(v=>p(v.d,`url(#${id}-${v.white?'white':'dark'})`)).join('')+
  (!rootOnly?clip(id+'-tip-base',shape,p(whiteShape,`url(#${id}-white)`)):'')+clip(id+'-quiet-continuous-grain',shape,locks.join('')+strokes.join(''));
 if(body){
  const key=id+'-hip-occlusion',silhouette=namespace(body.replace(/#[a-f\d]{6}/gi,'#000000'),key+'-body');
  result=`<defs><clipPath id="${key}-zone"><path d="M73 98H105V128H73Z"/></clipPath><mask id="${key}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><path fill="white" d="M0 0H140V226H0Z"/><g clip-path="url(#${key}-zone)">${silhouette}</g></mask></defs><g mask="url(#${key})">${result}</g>`;
 }
 return tag(id,result);
}

export const glmR4Tail=(materials,body=null)=>tailPaint(materials,'complete-hip-rooted-flow-tail',{body});
export const glmR4TailRoot=materials=>tailPaint(materials,'rear-continuous-flow-root',{rootOnly:true});

export function glmR4Ears(materials){
 const a=[58.8,23.6],b=[52.2,21.6],c=[46.8,24],d=[40.4,26.9],left=[],right=[];
 const at=t=>{const q=point(a,b,c,d,t),der=tangent(a,b,c,d,t),len=Math.hypot(...der),u=der.map(n=>n/len),n=[-u[1],u[0]],w=3.5*Math.pow(1-t,.45)+1.6*Math.sin(t*Math.PI);return {q,u,n,w};};
 for(let i=0;i<=16;i++){const f=at(i/16);left.push([f.q[0]+f.n[0]*f.w,f.q[1]+f.n[1]*f.w]);right.push([f.q[0]-f.n[0]*f.w,f.q[1]-f.n[1]*f.w]);}
 const shape=smooth([...left,...right.reverse()])+'Z',grain=[],glyphs=materials.directionalFur.filter(g=>g.bounds[2]-g.bounds[0]<=2.2&&g.bounds[3]-g.bounds[1]>=3.3);
 for(let i=0;i<19;i++){
  const t=.09+i*.044,f=at(t),n=i%3===0?-.54:i%3===1?.1:.57,white=n<-.05&&t>.2&&t<.82;
  grain.push(brush(glyphs[(i*13+9)%glyphs.length],f.q[0]+f.n[0]*f.w*n,f.q[1]+f.n[1]*f.w*n,Math.atan2(f.u[1],f.u[0])*180/Math.PI-90,white,.52));
 }
 const defs='<defs><linearGradient id="glm-r4-ear-volume" gradientUnits="userSpaceOnUse" x1="49" y1="20" x2="50" y2="31"><stop stop-color="#18121f"/><stop offset=".48" stop-color="#5a4666"/><stop offset="1" stop-color="#24192e"/></linearGradient></defs>';
 const whiteTufts=[];for(const t of [.25,.38,.5,.63,.75]){const f=at(t);whiteTufts.push(brush(glyphs[(Math.round(t*100)+3)%glyphs.length],f.q[0]-f.n[0]*f.w*.27,f.q[1]-f.n[1]*f.w*.27,Math.atan2(f.u[1],f.u[0])*180/Math.PI-90,true,.7));}
 const one=tag('single-direction-soft-left-ear',defs+p(shape,'url(#glm-r4-ear-volume)')+clip('glm-r4-ear-coherent-pile',shape,grain.join('')+whiteTufts.join('')));
 return tag('single-direction-paired-fox-ears',one+tag('right-ear',namespace(one,'glm-r4-right-ear'),'translate(140 0) scale(-1 1)'),'rotate(-6 70 51)');
}

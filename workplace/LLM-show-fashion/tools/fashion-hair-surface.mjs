import {path as p,line as l,group as g,clip,curve,brush} from './fashion-brushwork.mjs';

// A hand-drawn hair surface is bounded by two independent curves. The interior
// fibres interpolate those curves; they do not turn every lock into a tube.
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function hairSurface(id,left,right,c,{density=25,shine=.65,front=false}={}){
  if(left.length!==right.length)throw new Error(`Mismatched hair curves: ${id}`);
  const d=curve(left)+`L${right.at(-1).join(' ')}`+curve([...right].reverse(),false)+'Z';
  const tone=id+'-tone',inside=id+'-edge';
  const defs=`<defs><linearGradient id="${tone}" x1=".05" y1=".1" x2=".9" y2=".85"><stop stop-color="${c.shadow}"/><stop offset=".32" stop-color="${c.base}"/><stop offset=".63" stop-color="${c.mid}"/><stop offset="1" stop-color="${c.tip||c.shadow}"/></linearGradient></defs>`;
  let strands='';
  for(let i=0;i<density;i++){
    const f=(i+.6)/(density+1),points=left.map((a,j)=>mix(a,right[j],f));
    const color=[c.light,c.shadow,c.mid,c.edge,c.glint,c.mid,c.light][i%7];
    const start=points.length>5&&i%4===0?1:0;
    const end=points.length>5&&i%5===0?points.length-1:points.length;
    strands+=l(curve(points.slice(start,end)),color,[.075,.12,.08,.1,.06,.11,.075][i%7],`opacity="${i%5===0?.61:.32}"`);
    // Broken tapered glints sit on convex turns, following the same volume.
    if(i%5===1&&points.length>=4){
      const from=1,to=Math.min(points.length-1,4);
      const glow=points.slice(from,to+1).map((q,j,a)=>[...q,j===0||j===a.length-1?0:.06]);
      if(glow.length>2)strands+=brush(id+'-glint-'+i,glow,c.glint,shine);
    }
  }
  for(const [f,width,color,opacity] of [[.12,.065,c.edge,.46],[.81,.12,c.shadow,.72],[.4,.11,c.light,.49*shine]]){
    const center=left.map((a,j)=>mix(a,right[j],f));
    if(center.length>=4)strands+=brush(id+'-surface-'+f,center.map((q,j,a)=>[...q,j===0||j===a.length-1?0:Math.min(1.2,Math.hypot(left[j][0]-right[j][0],left[j][1]-right[j][1])*width)]),color,opacity);
  }
  return g(id,defs+p(d,`url(#${tone})`,c.edge,front?.18:.16)+clip(inside,d,strands));
}

export function fringeSurface(id,d,left,right,c){
  return g(id,p(d,c.base,c.edge,.18)+clip(id+'-silhouette',d,hairSurface(id+'-fibres',left,right,c,{density:29,shine:.65,front:true})));
}

export const hairPalettes={
  gpt:{edge:'#9b8ca8',shadow:'#beb1d0',base:'#e0d6eb',mid:'#eee7f3',light:'#fcf7ff',glint:'#fffefd'},
  deepseek:{edge:'#263e58',shadow:'#325b7e',base:'#426e99',mid:'#719cc0',light:'#afd4e8',glint:'#dbedf3'},
  claude:{edge:'#8a5132',shadow:'#ae6b3e',base:'#d48e53',mid:'#e8ab70',light:'#f8cfa0',glint:'#ffe6be'},
  grok:{edge:'#98764c',shadow:'#b79a62',base:'#dfbf83',mid:'#f0d59b',light:'#ffebbd',glint:'#fff6d7'},
  qwen:{edge:'#46567d',shadow:'#5a719c',base:'#7c96bd',mid:'#a0b5d6',light:'#cfdded',glint:'#e9f0fb'},
  gemini:{edge:'#65578f',shadow:'#8270b2',base:'#8b8bc9',mid:'#b6a1dd',tip:'#d7a5df',light:'#ddc9f0',glint:'#f8e4fc'},
  glm:{edge:'#17202d',shadow:'#263448',base:'#35465f',mid:'#4d617e',light:'#7e93af',glint:'#b2bfd1'}
};

// Small vector drawing primitives. The authored points belong to each character;
// the shared brush only follows their tangent. All widths are native pixels.
export const path=(d,fill,stroke='none',width=.2,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
export const line=(d,color,width=.15,extra='')=>path(d,'none',color,width,extra);
export const group=(name,content,transform='')=>`<g data-component="${name}"${transform?` transform="${transform}"`:''}>${content}</g>`;
export const clip=(id,d,content)=>`<defs><clipPath id="${id}">${path(d,'#fff')}</clipPath></defs><g clip-path="url(#${id})">${content}</g>`;
const n=v=>Math.round(v*1000)/1000;
export function curve(points,move=true){
  let d=move?`M${points[0].map(n).join(' ')}`:'';
  for(let i=0;i<points.length-1;i++){
    const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],e=points[Math.min(points.length-1,i+2)];
    d+='C'+[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6,c[0],c[1]].map(n).join(' ');
  }
  return d;
}
function sample(knots){
  const q=[];
  for(let i=0;i<knots.length-1;i++){
    const a=knots[Math.max(0,i-1)],b=knots[i],c=knots[i+1],d=knots[Math.min(knots.length-1,i+2)];
    for(let j=0;j<6;j++){
      const t=j/6,t2=t*t,t3=t2*t;
      q.push([0,1,2].map(k=>.5*(2*b[k]+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(-a[k]+3*b[k]-3*c[k]+d[k])*t3)));
    }
  }
  return q.concat([knots.at(-1)]);
}
function ribbon(q,offset=0,width=1,start=0,end=1,phase=0){
  const from=Math.floor(start*(q.length-1)),to=Math.ceil(end*(q.length-1));
  const side=sign=>q.slice(from,to+1).map((v,j,selection)=>{
    const at=from+j,a=q[Math.max(0,at-1)],b=q[Math.min(q.length-1,at+1)];
    const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy)||1,t=j/(selection.length-1);
    const feather=width===1?1:Math.pow(Math.max(0,Math.sin(Math.PI*t)),.65);
    const drift=width===1?0:Math.sin((t*1.7+phase)*Math.PI)*.075;
    const w=Math.max(0,v[2])*(offset+drift+sign*width*feather);
    return [v[0]+dy/length*w,v[1]-dx/length*w];
  }).filter((_,j,a)=>j===0||j===a.length-1||j%2===0);
  const a=side(1),b=side(-1).reverse();
  return curve(a)+`L${b[0].map(n).join(' ')}`+curve(b,false)+'Z';
}

// A lock has a dark returning edge, an illuminated convex surface, interrupted
// fine fibres, and a tapered tip. No full-stage texture, blur or raster tracing.
export function tress(id,knots,c,{density=15,shine=1,front=false}={}){
  const q=sample(knots),d=ribbon(q),key=id+'-tone';
  const gradient=c.tip
    ?`<defs><linearGradient id="${key}" x1="0" x2=".3" y2="1"><stop stop-color="${c.base}"/><stop offset=".46" stop-color="${c.mid}"/><stop offset="1" stop-color="${c.tip}"/></linearGradient></defs>`
    :`<defs><linearGradient id="${key}" x1="0" x2="1" y2=".18"><stop stop-color="${c.edge}"/><stop offset=".19" stop-color="${c.shadow}"/><stop offset=".43" stop-color="${c.base}"/><stop offset=".68" stop-color="${c.mid}"/><stop offset="1" stop-color="${c.shadow}"/></linearGradient></defs>`;
  let detail=path(ribbon(q,-.66,.18,.04,.95),c.edge,'none',0,'opacity=".65"');
  detail+=path(ribbon(q,.12,.3,.05,.44,.3),c.light,'none',0,`opacity="${.28*shine}"`);
  detail+=path(ribbon(q,.27,.23,.54,.89,1),c.light,'none',0,`opacity="${.23*shine}"`);
  for(let i=0;i<density;i++){
    const f=-.87+1.74*i/(density-1),w=[.015,.023,.011,.032,.016,.02,.012][i%7];
    const color=[c.light,c.shadow,c.mid,c.edge,c.glint,c.mid,c.light][i%7];
    const from=[.018,.08,.14,.035,.1][i%5],end=[.98,.86,.94,.99][i%4];
    detail+=path(ribbon(q,f,w,from,end,i*.39),color,'none',0,`opacity="${i%4===0?.88:.64}"`);
    if(i%3===0)detail+=path(ribbon(q,f+.025,w*.9,.23,.43,i*.3),c.glint,'none',0,`opacity="${.75*shine}"`);
  }
  return group(id,gradient+path(d,`url(#${key})`,c.edge,front?.19:.16)+clip(id+'-inside',d,detail));
}

// A short pointed ink/paint stroke along an explicitly drawn gesture.
export function brush(id,knots,color,opacity=1){
  return group(id,path(ribbon(sample(knots)),color,'none',0,`opacity="${opacity}"`));
}
export function fold(id,knots,c){
  const q=sample(knots),d=ribbon(q),key=id+'-shade';
  return group(id,`<defs><linearGradient id="${key}" x1="0" x2="1"><stop stop-color="${c.shadow}" stop-opacity=".08"/><stop offset=".44" stop-color="${c.shadow}" stop-opacity=".72"/><stop offset=".6" stop-color="${c.deep||c.shadow}" stop-opacity=".8"/><stop offset="1" stop-color="${c.shadow}" stop-opacity="0"/></linearGradient></defs>`+
    path(d,`url(#${key})`)+path(ribbon(q,.64,.075,.1,.92),c.light,'none',0,'opacity=".8"')+
    path(ribbon(q,-.05,.025,.2,.83),c.deep||c.shadow,'none',0,'opacity=".45"'));
}
export function replaceComponent(svg,name,replacement){
  const at=svg.indexOf(`data-component="${name}"`);
  if(at<0)throw new Error(`Drawing component missing: ${name}`);
  const start=svg.lastIndexOf('<g',at),open=svg.indexOf('>',at)+1;let depth=1;
  for(const m of svg.slice(open).matchAll(/<\/?g\b[^>]*>/g)){
    depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;
    if(!depth)return svg.slice(0,start)+replacement+svg.slice(open+m.index+m[0].length);
  }
  throw new Error(`Unclosed drawing component: ${name}`);
}
export function crown(id,source,d='M0 0H140V43H88Q87 48 83 51L80 47H60L57 51Q53 49 52 43H0Z'){
  return group(id+'-retained-swf-fringe',clip(id+'-crown-boundary',d,source));
}
export const skin={base:'#ffe7cf',shadow:'#efbb9f',light:'#fff3e2',edge:'#d69b7f',deep:'#d49b84'};
export function hand(id,d,planes='',creases=''){
  const key=id+'-skin';
  return group(id,`<defs><linearGradient id="${key}" x1="0" x2="1" y2=".45"><stop stop-color="#f8c6a7"/><stop offset=".38" stop-color="#ffedd8"/><stop offset=".72" stop-color="#ffe6cf"/><stop offset="1" stop-color="#f3c2a7"/></linearGradient></defs>`+path(d,`url(#${key})`,skin.edge,.23)+planes+line(creases,skin.deep,.12));
}

// DeepSeek's silhouette is drawn once, in separate closed tresses. Native
// 1028247-482 provides the crown/fringe; 1014731-482 informs the pointed fibres.
const p=(d,c,s='none',w=.15,extra='')=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const g=(name,s)=>`<g data-component="ds-hair-v2-${name}">${s}</g>`;
const round=n=>Math.round(n*1000)/1000;
// Keep the contours editable as cubic strokes, rather than hundreds of short
// polygon edges. Their control handles follow the tress's own tangent.
function cubic(points){
  let d='M'+points[0].map(round).join(' ');
  for(let i=0;i<points.length-1;i++){
    const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],e=points[Math.min(points.length-1,i+2)];
    d+='C'+[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6,...c].map(round).join(' ');
  }
  return d;
}
function samples(points){
  const out=[];
  for(let i=0;i<points.length-1;i++){
    const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(points.length-1,i+2)];
    for(let j=0;j<12;j++){
      const t=j/12,t2=t*t,t3=t2*t;
      out.push([0,1,2].map(k=>.5*((2*b[k])+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(-a[k]+3*b[k]-3*c[k]+d[k])*t3)));
    }
  }
  return out.concat([points.at(-1)]);
}
function plane(q,fraction=0,width=1,from=0,to=1){
  const a=Math.floor(from*(q.length-1)),b=Math.max(a+1,Math.ceil(to*(q.length-1))),select=q.slice(a,b+1);
  const side=sign=>select.map((v,j)=>{
    const index=a+j,prev=q[Math.max(0,index-1)],next=q[Math.min(q.length-1,index+1)],dx=next[0]-prev[0],dy=next[1]-prev[1],length=Math.hypot(dx,dy)||1;
    const taper=width===1?1:Math.pow(Math.sin(Math.PI*j/(select.length-1)),.65);
    const w=Math.max(0,v[2])*(fraction+sign*width*taper);
    return [round(v[0]+dy/length*w),round(v[1]-dx/length*w)];
  });
  const simplify=values=>values.filter((_,i)=>i===0||i===values.length-1||i%6===0);
  const left=simplify(side(1)),right=simplify(side(-1)).reverse();
  return cubic(left)+'L'+right[0].join(' ')+cubic(right).replace(/^M[^C]+/,'')+'Z';
}
function tress(name,points,{front=false,pale=false}={}){
  const q=samples(points),outline=plane(q);
  const base=p(outline,pale?'#4a729b':front?'#416693':'#355a87','#263d62',.16);
  const fibres=[[-.78,.035,'#263f65',.11,.95],[-.58,.045,'#91b8d3',.08,.42],[-.49,.065,'#789fc4',.47,.91],[-.32,.033,'#2a466f',.14,.98],[-.12,.045,'#5f88b0',.07,.88],[.09,.065,'#a8c9de',.13,.47],[.17,.055,'#7da8c9',.58,.95],[.36,.035,'#243c65',.19,.99],[.52,.052,'#6c94bc',.12,.67],[.66,.031,'#a3c4dc',.32,.63],[.78,.029,'#27436a',.16,.96]];
  const detail=fibres.map(([f,w,c,a,b],i)=>p(plane(q,f,w,a,b),c,'none',0,`opacity="${i%3===0?.65:.83}"`)).join('');
  // A short, narrow reflected plane turns at the bend. It never forms a full
  // length bevel or the wide gradient stripe that made the previous blue sheet.
  const turning=p(plane(q,-.31,.12,.39,.57),'#567fa8','none',0,'opacity=".45"');
  return g(name,base+turning+detail);
}
const falls=[
  ['left-inner-flow',[[56,43,1],[52,58,2.1],[53,72,2.5],[45,88,2.4],[43,105,2.3],[46,122,1.8],[40,136,1],[35,145,0]]],
  ['left-main-outward-wave',[[52,46,1.2],[48,64,2.9],[41,80,3.3],[29,93,3.2],[31,109,2.8],[27,124,2.4],[35,139,1.8],[27,153,0]]],
  ['left-open-lower-curl',[[42,80,.8],[33,93,2.6],[25,104,2.9],[29,116,2.6],[20,129,2.1],[22,141,1.5],[30,145,0]]],
  ['left-separated-final-tip',[[30.5,108,.7],[34.5,121,1.6],[35,134,1.8],[28,144,1.4],[29,152,.8],[23,160,0]]],
  ['left-airy-return',[[39,81,.7],[27,87,1.4],[20,97,1.7],[24,106,1.2],[30,106,.6],[32,102,0]]],
  ['right-inner-fall',[[84,43,.8],[87,59,2.1],[89,73,2.5],[95,87,2.4],[93,101,2.1],[98,114,1.6],[97,128,0]]],
  ['right-swept-wave',[[88,50,.8],[93,67,2.4],[102,82,2.8],[101,96,2.6],[107,108,2.3],[104,121,1.8],[110,132,0]]],
  ['right-returning-curl',[[99,88,.6],[109,95,1.7],[113,105,2],[108,114,1.8],[111,124,1.1],[117,127,0]]],
];
function fringeSeparations(){
  // Keep the original SWF crown and its dense, fine sweep fully visible.
  // Only narrow tapered separations sit over it; none redraws the fringe as
  // an opaque plate or lowers its original edge towards the eyes.
  return g('fine-sweep-separations',
    p('M59.5 35.6C63.6 38.5 70.7 39 75.8 36.9C71.1 39.5 64.6 39.4 60.2 36.5Z','#35577e','none',0,'opacity=".55"')
    +p('M63.8 32.6C68.5 32.7 73.8 30.7 77.4 27.5C74.3 31.2 68.9 33.4 64.7 33.1Z','#8cacc8','none',0,'opacity=".48"')
    +p('M81.8 33.4C83 36.4 82.6 40.2 81.1 42.5C82 39.3 82 36.6 81.8 33.4Z','#2c496d','none',0,'opacity=".55"')
    +p('M60.4 34.8C65.3 37.4 71 37.3 75.7 35.4M66.8 31.1C70.4 30.8 73.6 29.6 76.2 27.9','none','#a1bdd2',.09)
    +p('M58.4 32.7C60.5 29.5 63.2 27.3 66.3 25.7M79.4 31.1C80.8 34.4 81 37 80.6 39','none','#33577c',.12));
}
function component(svg,name){
  const at=svg.indexOf(`data-component="${name}"`);if(at<0)throw new Error(`Missing DeepSeek native ${name}`);
  const start=svg.lastIndexOf('<g',at),open=svg.indexOf('>',at)+1;let depth=1;
  for(const m of svg.slice(open).matchAll(/<\/?g\b[^>]*>/g)){depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;if(!depth)return svg.slice(start,open+m.index+m[0].length);}
  throw new Error(`Unclosed DeepSeek native ${name}`);
}
export function deepseekHair(originalFront){
  const crown=component(originalFront,'archive-crown-and-fringe').replace(' clip-path="url(#original-hair-clip)"','');
  const crownOnly=`<defs><clipPath id="ds-hair-v2-crown"><path d="M0 0H140V44H89Q88 49 84 52L81 54L80 47H60L59 54L55 50Q52 46 49 45H0Z"/></clipPath></defs><g clip-path="url(#ds-hair-v2-crown)">${crown}</g>`;
  const face=[
    ['left-cheek-curl',[[54,43,.8],[51,54,1.9],[53,63,2.2],[50,72,1.9],[54,80,1.2],[51,87,0]]],
    ['left-thin-cheek-tip',[[57,47,.4],[55,57,1],[57,68,1.1],[54,76,.8],[56,81,0]]],
    ['right-cheek-curl',[[84,43,.6],[87,55,1.9],[84,66,2.1],[88,74,1.5],[85,82,0]]],
    ['right-temple-wisp',[[81,47,.3],[83,57,.8],[82,65,.7],[85,71,.6],[83,77,0]]],
  ];
  const wisps=g('fine-unfilled-outer-tips',p('M43 77Q29 80 22 91Q17 98 22 103M29 122Q18 127 18 135Q18 139 21 140M32 142Q35 150 26 157M99 80Q111 86 113 96M110 112Q117 117 119 126','none','#507ca4',.13)+p('M52 49Q47 57 48 65Q49 69 46 72M87 52Q92 58 89 63Q88 67 92 69','none','#7fa7c6',.12));
  return {back:falls.map(([name,points],i)=>tress(name,points,{pale:i===3||i===7})).join('')+wisps,front:crownOnly+fringeSeparations()+face.map(([name,points])=>tress(name,points,{front:true})).join('')};
}

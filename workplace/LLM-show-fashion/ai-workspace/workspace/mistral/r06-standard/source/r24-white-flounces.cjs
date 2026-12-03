const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const ROOT=path.resolve(__dirname,'..'),BASE=path.resolve(ROOT,'../../../runtime/review-rounds/round-83/assets/ai/mistral/v-556033acfa4a6551'),OUT=path.resolve(ROOT,'../../../../results/R24/mistral');
const read=f=>fs.readFileSync(f,'utf8'),sha=b=>crypto.createHash('sha256').update(b).digest('hex'),f=n=>+n.toFixed(4);
function span(s,n){const a=s.indexOf(`<g data-component="${n}"`);if(a<0)throw Error(n);const re=/<g\b[^>]*>|<\/g>/g;re.lastIndex=a;let depth=0,m;while(m=re.exec(s)){depth+=m[0].startsWith('</')?-1:1;if(!depth)return[a,re.lastIndex];}throw Error(n);}
const group=(s,n)=>{const[a,b]=span(s,n);return s.slice(a,b);};
const replace=(s,n,v)=>{const[a,b]=span(s,n);return s.slice(0,a)+v+s.slice(b);};
const P=(d,fill,extra='')=>`<path d="${d}" fill="${fill}" ${extra}/>`;
const pt=p=>p.map(f).join(' ');
function edgeSampler(d){
 const n=d.match(/-?(?:\d*\.\d+|\d+)/g).map(Number);let a=n.slice(0,2),points=[a];
 for(let j=2;j<n.length;j+=6){const b=n.slice(j,j+2),c=n.slice(j+2,j+4),e=n.slice(j+4,j+6);for(let k=1;k<=80;k++){const t=k/80,u=1-t;points.push([0,1].map(i=>u*u*u*a[i]+3*u*u*t*b[i]+3*u*t*t*c[i]+t*t*t*e[i]));}a=e;}
 const lengths=[0];for(let i=1;i<points.length;i++)lengths.push(lengths.at(-1)+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
 return t=>{const target=t*lengths.at(-1);let k=lengths.findIndex(x=>x>=target);if(k<=0)return points[0];const v=(target-lengths[k-1])/(lengths[k]-lengths[k-1]);return points[k].map((x,i)=>points[k-1][i]+(x-points[k-1][i])*v);};
}
function flounce(input,side,tag){
 const oldName=`r20-inner-${side}-independent-hung-panel`,old=group(input,oldName),edge=group(input,`r19-outer-${side}-edge-thickness`).match(/<path\b[^>]*\bd="([^"]+)"/)[1],sample=edgeSampler(edge);
 // The seam itself is the adopted gold hem, so each target pose retains its
 // actual skirt registration. Only the independently hung white frill is new.
 const knots=side==='left'?[0,.14,.33,.49,.69,.84,1]:[0,.17,.36,.60,.79,1],depths=side==='left'?[5.5,7.2,8.0,9.0,8.4,6.8,6.0]:[5.7,7.2,8.7,8.0,7.0,5.8];
 const normal=side==='left'?-1:1,top=knots.map(sample),bottom=top.map((p,i)=>[p[0]+normal*(i/(knots.length-1)-.48)*3.5,p[1]+depths[i]]);
 const id=`r24-${tag}-${side}`,start=sample(0),end=sample(1),edgeTail=edge.replace(/^M\s*-?(?:\d*\.\d+|\d+)\s+-?(?:\d*\.\d+|\d+)/,'');
 const keep=side==='left'?`M0 0H140V${f(start[1]-10)}L${f(start[0]+7)} ${f(start[1]-10)}Q${f(start[0]+6)} ${f(start[1]-2)} ${pt(start)}${edgeTail}L0 ${f(end[1])}Z`:`M140 0H0V${f(start[1]-10)}L${f(start[0]-7)} ${f(start[1]-10)}Q${f(start[0]-6)} ${f(start[1]-2)} ${pt(start)}${edgeTail}L140 ${f(end[1])}Z`;
 let result=`<g data-component="r24-${side}-white-flounce"><defs><clipPath id="${id}-retained-upper">${P(keep,'#fff')}</clipPath></defs><g data-component="r24-retained-inner-white-upper" clip-path="url(#${id}-retained-upper)">${old}</g>`;
 for(let i=0;i<knots.length-1;i++){
  const a=top[i],b=top[i+1],c=bottom[i+1],e=bottom[i],mid=[(c[0]+e[0])/2,(c[1]+e[1])/2+1.0+(i%3)*.27],w=Math.hypot(b[0]-a[0],b[1]-a[1]),sgn=Math.sign(b[0]-a[0]),gid=`${id}-fold-${i}`;
  const d=`M${pt(a)}Q${pt(sample((knots[i]+knots[i+1])/2))} ${pt(b)}C${f(b[0]+sgn*.4)} ${f(b[1]+3.2)} ${f(c[0]+sgn*.8)} ${f(c[1]-2.4)} ${pt(c)}Q${pt(mid)} ${pt(e)}C${f(e[0]-sgn*.5)} ${f(e[1]-2.6)} ${f(a[0]-sgn*.4)} ${f(a[1]+2.5)} ${pt(a)}Z`;
  const colors=i%2?['#bba49a','#f1e3d7','#fffaf0','#eadace','#c0a69b']:['#ac9289','#e5d2c7','#fff7ed','#f8eadc','#b99d91'];
  result+=`<g data-component="r24-${side}-flounce-fold-${i}"><defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(e[0])}" y1="${f(e[1])}" x2="${f(c[0])}" y2="${f(c[1])}">${colors.map((c,k)=>`<stop offset="${k/4}" stop-color="${c}"/>`).join('')}</linearGradient><clipPath id="${gid}-clip">${P(d,'#fff')}</clipPath></defs>${P(d,`url(#${gid})`,'stroke="#aa9389" stroke-width=".16" stroke-linejoin="round"')}<g clip-path="url(#${gid}-clip)">`;
  const ret=`M${pt(e)}Q${pt(mid)} ${pt(c)}L${f(c[0]-sgn*.12)} ${f(c[1]-1.0)}Q${f(mid[0]+sgn*.3)} ${f(mid[1]-1.4)} ${f(e[0]+sgn*.12)} ${f(e[1]-.9)}Z`;
  result+=P(ret,i%2?'#dbc4b8':'#c8b0a5','opacity=".83"')+P(`M${f(a[0]+sgn*.9)} ${f(a[1]+1.4)}C${f(a[0]+sgn*1.5)} ${f(a[1]+3.2)} ${f(e[0]+sgn*.8)} ${f(e[1]-2.8)} ${f(e[0]+sgn*.65)} ${f(e[1]-.7)}`,'none','stroke="#a88f86" stroke-width=".18" stroke-linecap="round" opacity=".72"')+P(`M${f(e[0]+sgn*.7)} ${f(e[1]-.25)}Q${f(mid[0])} ${f(mid[1]-.4)} ${f(c[0]-sgn*.7)} ${f(c[1]-.25)}`,'none','stroke="#fff9ed" stroke-width=".20" stroke-linecap="round"')+'</g></g>';
 }
 // A narrow attachment shadow belongs under the existing gold-edged shell;
 // it neither thickens the gold line nor changes the shell's contour.
 result+=P(edge,'none','stroke="#8e776e" stroke-width=".34" opacity=".35" stroke-linecap="round"')+'</g>';
 return replace(input,oldName,result);
}
fs.mkdirSync(OUT,{recursive:true});const mf=path.join(ROOT,'compatibility/manifest.json'),manifest=JSON.parse(read(mf)),records=[];
for(const pose of ['standard',...Object.keys(manifest.poses)]){
 const rel=pose==='standard'?'parts/bottom.svg':`compatibility/${pose}/parts/bottom.svg`,before=read(path.join(BASE,rel));
 let after=flounce(before,'left',pose);after=flounce(after,'right',pose);
 for(const n of ['r22-layered-red-orange','r19-outer-white-skirt'])if(group(after,n)!==group(before,n))throw Error('Protected art changed '+pose+'/'+n);
 fs.writeFileSync(path.join(ROOT,rel),after);records.push({pose,path:rel,before:sha(before),after:sha(after),redOrangeAndOuterWhiteByteIdentical:true});
 if(pose!=='standard'){manifest.poses[pose].hashes['layers.bottom']=sha(after);manifest.poses[pose].provenance=manifest.poses[pose].provenance.filter(p=>!p.method?.startsWith('R24 '));manifest.poses[pose].provenance.push({part:'bottom',method:'R24 independent thin ivory flounce panels along exact adopted gold-hem registration. Unequal soft folds and returned free edges replace flat inner hem. R22 red/orange layers, outer white shell, native binding and other parts preserved.'});}
}
manifest.authorSurfaceRevision='R24 independently hung ivory hem flounces';manifest.retainedInputHash='556033acfa4a65510ce04795c2eaac4aae51bdf69b0b5aafb4d160342d8330ee';manifest.authorPatchSha256=sha(fs.readFileSync(__filename));fs.writeFileSync(mf,JSON.stringify(manifest,null,2)+'\n');
fs.writeFileSync(path.join(OUT,'change-manifest.json'),JSON.stringify({base:'round-83 adopted v-556033acfa4a6551',records},null,2)+'\n');console.log(JSON.stringify({bottoms:records.length,protectedRedOrange:true,protectedOuterWhite:true}));

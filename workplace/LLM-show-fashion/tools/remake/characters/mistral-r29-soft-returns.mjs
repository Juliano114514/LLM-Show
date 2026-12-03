import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const target=path.join(root,'ai-workspace/workspace/mistral/r06-standard');
const base=path.join(root,'ai-workspace/runtime/review-rounds/round-88/assets/ai/mistral/v-3073c0490f4f8158');
const out=path.join(root,'results/R29/mistral');
const read=p=>fs.readFileSync(p,'utf8');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const num=n=>Number(n.toFixed(4)),clamp=n=>Math.max(0,Math.min(1,n));
function span(s,name){const a=s.indexOf(`<g data-component="${name}"`);if(a<0)throw new Error(name);const re=/<g\b[^>]*>|<\/g>/g;re.lastIndex=a;let d=0,m;while((m=re.exec(s))){d+=m[0].startsWith('</')?-1:1;if(!d)return[a,re.lastIndex];}throw new Error('Unclosed '+name);}
const part=(s,n)=>{const[a,b]=span(s,n);return s.slice(a,b);};
const replace=(s,n,fn)=>{const[a,b]=span(s,n);return s.slice(0,a)+fn(s.slice(a,b))+s.slice(b);};
const firstD=(s,n)=>part(s,n).match(/<path\b[^>]*\bd="([^"]+)"/)[1];
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
function author(before,tag){
  const L=firstD(before,'r19-outer-left-outside').match(/-?\d+(?:\.\d+)?/g).map(Number),R=firstD(before,'r19-outer-right-outside').match(/-?\d+(?:\.\d+)?/g).map(Number);
  const left=(x,y)=>{const t=clamp((y-112)/70),low=L[34]+(x-28.9)*(L[18]-L[34])/34.1;return[x+(low-x)*t,y+(L[35]-180.5)*t];};
  const right=(x,y)=>{const t=clamp((y-112)/72),low=R[26]+(x-92.4)*(R[16]-R[26])/24.6;return[x+(low-x)*t,y+(R[17]-184)*t];};
  const map=(x,y)=>{const t=clamp((x-67)/19),a=left(x,y),b=right(x,y);return[a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t];};
  const soften=points=>{let p=points;for(let j=0;j<2;j++)p=p.flatMap((v,i)=>{const a=p[(i+p.length-1)%p.length],b=p[(i+1)%p.length];return[[v[0]*.88+a[0]*.12,v[1]*.88+a[1]*.12],[v[0]*.88+b[0]*.12,v[1]*.88+b[1]*.12]];});return p;};
  const ps=(p,fn=map)=>p.map(v=>fn(...v).map(num).join(',')).join(' ');
  const poly=(p,c,o=1,fn=map)=>`<polygon points="${ps(soften(p),fn)}" fill="${c}" opacity="${o}"/>`;
  const line=(p,c,o=1,fn=map)=>`<polyline points="${ps(p,fn)}" fill="none" stroke="${c}" stroke-width="0.24" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
  const g=(n,a)=>`<g data-component="r29-${n}">${a}</g>`;
  let s=before;

  // Broad hanging faces keep their waist attachment. Only their lower mouths
  // roll sideways: right at the upper leaf, left in the middle, right below.
  const upper=poly([[72,103],[80,104],[80.6,116],[82.2,125],[85,130.4],[86,133.2],[85.3,136],[83.4,138.8],[80.3,141.1],[76.4,142],[72,141],[68.1,139],[65.7,136.7],[66.6,133.3],[69,125.5]],'#bf3d3e')
    +poly([[74,107],[77.2,108],[76.8,121],[77.2,130],[79,135],[77.8,139.2],[74.5,139.8],[71.3,136.5],[71.6,129],[72.7,119]],'#d55d48',.8)
    +poly([[80,113],[81.2,124],[83,130],[83.4,133],[81.7,134],[79.9,128.5]],'#a4343c',.7)
    +poly([[84.8,132.1],[86,133.4],[85.6,135.8],[84,138],[81.8,139],[80.7,138.6],[83,136.5],[84.3,134.5]],'#99363e',.85)
    +poly([[83.8,133],[84.9,133.4],[85,134.5],[83.6,136.4],[82,137.5],[82.7,135.8]],'#c65348',.82)
    +poly([[66.3,136.9],[69.2,138.6],[72.3,140],[76,140.5],[79,139.7],[81.3,138.5],[80.8,140],[77,141.9],[73,141.8],[69.1,140.3],[66,138.3]],'#a83c40',.8)
    +line([[67.6,138],[70.4,139.2],[73.5,140.2],[76.3,140.4]],'#e3aa6b',.7)
    +line([[83,132.9],[84.3,133],[84.8,134.1]],'#e8b17b',.68);
  const middle=poly([[69,106],[82,105],[84,128],[85.2,145],[88,151],[88.3,154],[86.2,158],[82,161],[77,162],[72,161.4],[66.7,163],[63.7,161],[62,157.7],[63.3,154.1],[65.1,152.5],[66.5,144]],'#bd3d3e')
    +poly([[73,110],[76.7,111],[76,134],[77.6,146],[80.9,154],[80,159.9],[76.3,160.1],[72.9,156],[71.8,145]],'#d75d49',.78)
    +poly([[81.8,118],[83,130],[83,143],[85.9,151],[84.9,155],[82.6,151.9],[80.9,141.6]],'#a5353e',.72)
    +poly([[63.6,154],[62.4,155.5],[62.6,158],[64,160],[66.4,160.8],[67.9,159],[65.6,159],[64.3,157.8],[63.8,156.3]],'#98363d',.83)
    +poly([[64,155],[65.8,154.6],[67.4,155.8],[67.6,157.1],[65.4,156.4]],'#c85849',.8)
    +poly([[69.1,161.6],[72.6,160.7],[77.3,161.4],[80.6,161],[84,159.5],[82.8,161.4],[78.8,162.9],[74.3,162.4],[70.2,163]],'#a73c40',.7)
    +line([[64.2,155.1],[65.4,154.7],[66.8,155.3]],'#e6ae72',.7)
    +line([[73,161.4],[76.8,162],[80,161.7]],'#df9e64',.65);
  const low=poly([[68,109],[82,107],[86,144],[89.6,162],[92.7,169],[94,173],[93,176],[90,178],[85,180],[79,179.5],[74,178.5],[69,180],[65,180.3],[62,179],[60.4,176.3],[60.9,173.8],[63,172],[64,161]],'#ad353e')
    +poly([[74,115],[77.5,114],[78.2,145],[81.2,160],[83.4,170.6],[82.5,177.5],[79,178],[75.3,174.4],[74.6,159]],'#cf5547',.8)
    +poly([[83,145],[85.5,154],[87.7,164],[90.8,171.1],[89.6,174.8],[87.1,173.7],[85.6,167.8]],'#dc6850',.62)
    +poly([[92.1,171.2],[93.4,172.9],[92.8,174.8],[90.6,176.9],[87.9,177.9],[86.5,177.1],[89.4,175.4],[91.2,173.8]],'#97363e',.85)
    +poly([[90.7,172.3],[91.9,172.5],[92.1,173.5],[90.7,175.4],[88.8,176.4],[89.7,174.3]],'#c55c4d',.8)
    +poly([[61.4,176.5],[64.1,178.2],[68.1,179],[72,177.9],[76.4,178.1],[77,179.3],[72.2,179.3],[68.7,180.7],[64.6,180.7],[61.7,179.1]],'#9c373f',.8)
    +line([[63.4,178.2],[66.3,179.2],[69.4,179]],'#dc995f',.7)
    +line([[90.7,172.1],[91.9,172.5],[92.3,173.5]],'#e2a16c',.67);
  for(const[n,a]of [['upper',upper],['middle',middle],['low',low]])s=replace(s,`r28-central-${n}-leaf`,()=>`<g data-component="r28-central-${n}-leaf">${g(`${n}-leaf-side-roll-and-belly`,a)}</g>`);

  // The orange silhouette, height, front opening and main width stay exact.
  // Replace its equal-height block shading with unequal soft local valleys.
  const oldOrange=part(before,'r28-orange-root-belly-and-open-hem');
  const envelope=oldOrange.match(/<polygon\b[^>]*\/>/)[0];
  const orangeClip=oldOrange.match(/clip-path="url\(#([^\)]+)\)"/)[1];
  const orangePaint=poly([[60,113],[65,118],[53,155],[42,185],[34,204],[27,207],[32,187],[46,147]],'#efb766',.52)
    +poly([[76,117],[81,119],[88,155],[97,185],[108,207],[103,208],[93,188],[84,160]],'#f3bf6e',.48)
    +poly([[19,197],[21.2,194.8],[22.8,199],[22.6,203.8],[25.5,207.8],[21.3,207.2],[19.4,204]],'#bf8847',.64)
    +poly([[27,199.6],[30,196.4],[33,198],[35.7,203.1],[37.3,209],[32.7,208.3],[29,205.3]],'#f7cc87',.58)
    +poly([[38.8,190.7],[40.3,192],[40.8,199.4],[39.4,205],[40.2,208.7],[37.7,207.8],[37.5,203.4]],'#bc8242',.44)
    +poly([[45.6,202.8],[48.2,200.6],[50.7,204.1],[50.4,208.8],[46.4,209.1]],'#f5ce8b',.55)
    +poly([[55.4,191.7],[58.7,189.7],[59.1,196.3],[56.8,202.5],[55.6,207.2],[52.6,207.9],[53.5,203.7],[55.6,198.4]],'#c78c46',.42)
    +poly([[95,193],[97.1,194.9],[98.6,201.8],[101.4,207.8],[98.8,209],[95.9,205.6],[94.9,200.6]],'#be8644',.55)
    +poly([[104,201.5],[106.1,198.4],[109.7,200.4],[111.7,205.6],[114.4,207.9],[109.5,208.8],[106.4,206]],'#f4c781',.58)
    +poly([[116.7,194.6],[119,196.2],[120.4,200.2],[123.2,203],[120.8,206.1],[118.7,204.3],[118,200.7]],'#c18742',.44)
    +line([[19.5,204],[21,205.3],[23.6,206.2]],'#ad763b',.55)
    +line([[47.7,207.9],[49.4,208.2],[51.2,207.8]],'#c08b4b',.5)
    +line([[117.8,204.5],[120.2,205.1],[122,203.9]],'#ae773b',.55);
  s=replace(s,'r28-orange-root-belly-and-open-hem',()=>`<g data-component="r28-orange-root-belly-and-open-hem">${envelope}<g clip-path="url(#${orangeClip})">${g('orange-unequal-short-valleys',orangePaint)}</g></g>`);
  for(const n of ['r28-lower-red-hung-cloth-and-short-return','r28-middle-red-leaf-root-and-rolled-valley','r28-upper-red-broad-falls-and-returned-mouth'])s=replace(s,n,v=>v.replaceAll('fill="#922e37"','fill="#ac4041"').replaceAll('fill="#922c36"','fill="#aa3d3f"').replaceAll('fill="#962e38"','fill="#a83b40"').replaceAll('fill="#932d38"','fill="#a43b40"').replaceAll('fill="#982f38"','fill="#a93f42"').replaceAll('fill="#932e38"','fill="#a73e41"').replaceAll('fill="#922e3a"','fill="#a33c42"'));

  const whiteTag=tag==='standard'?'r06-standard':tag;
  for(const side of ['left','right']){
    const n=`r21b-${whiteTag}-${side}-hip-and-gravity`,opacity=side==='left'?.52:.57;
    s=replace(s,n,v=>g(`${side}-retained-valleys-lowered`, `<g opacity="${opacity}">${v}</g>`));
    s=replace(s,`r19-outer-${side}-edge-thickness`,v=>g(`${side}-retained-hem-reflection-lowered`,`<g opacity=".72">${v}</g>`));
    const clip=`r29-${tag}-${side}-short-cloth`,fn=side==='left'?left:right;
    const a=side==='left'?
      poly([[65.8,108.5],[64.7,111.5],[63.8,115.5],[64.1,117.5],[65.4,113.4],[66.4,110]],'#cbbba8',.48,fn)+poly([[58,132],[56,138],[54,143],[53,148],[53.8,147],[56,143],[57.4,138]],'#e6d9c6',.5,fn)+poly([[42,176],[44,173],[46,169],[45.8,172],[44.5,175.5]],'#c6b6a2',.33,fn):
      poly([[84.6,109],[85.2,114],[86.8,118.5],[86.2,114.6],[85.4,111]],'#cdbba4',.48,fn)+poly([[91,137],[92,144],[94.3,150],[95,150.6],[93.2,145.8],[92.3,140]],'#e5d7c2',.48,fn)+poly([[105.3,174.4],[107.4,178],[110.5,181.3],[108.3,179.8],[106.2,177.8]],'#c7b39d',.32,fn);
    const own=firstD(before,`r19-outer-${side}-outside`);
    s=replace(s,`r19-outer-${side}-outside`,v=>v+`<defs><clipPath id="${clip}"><path d="${own}"/></clipPath></defs><g clip-path="url(#${clip})">${g(`${side}-short-local-linen-pressure`,a)}</g>`);
  }
  for(const n of ['r27-right-hip-two-returned-ribbon-tails','r27-near-white-panel-single-m-badge','mistral-folded-red-rose','r22-retained-gold-emblems'])if(part(s,n)!==part(before,n))throw new Error('Preserved identity group changed '+n);
  if(part(s,'r28-orange-root-belly-and-open-hem').match(/<polygon\b[^>]*\/>/)[0]!==envelope)throw new Error('Orange silhouette changed');
  return s;
}
fs.mkdirSync(out,{recursive:true});
const expected='36f90dacb22cdcee103400f7c722c3d7f6d0f4be5b39cc1ea7777a00ff5fcd8e';
if(sha(fs.readFileSync(path.join(base,'character.svg')))!==expected)throw new Error('Signed R28 base changed');
const snap=path.join(out,'before-tree-hashes.json');
if(!fs.existsSync(snap)){if(sha(fs.readFileSync(path.join(target,'character.svg')))!==expected)throw new Error('Current art drift');fs.writeFileSync(snap,JSON.stringify(Object.fromEntries(walk(target).map(f=>[path.relative(target,f).replaceAll('\\','/'),sha(fs.readFileSync(f))])),null,2)+'\n');}
const mf=path.join(out,'before-compatibility-manifest.json');if(!fs.existsSync(mf))fs.copyFileSync(path.join(target,'compatibility/manifest.json'),mf);
const manifest=JSON.parse(read(mf)),records=[];
for(const pose of ['standard',...Object.keys(manifest.poses)]){
  const rel=pose==='standard'?'parts/bottom.svg':`compatibility/${pose}/parts/bottom.svg`,before=read(path.join(base,rel)),after=author(before,pose);
  fs.writeFileSync(path.join(target,rel),after);records.push({pose,path:rel,before:sha(before),after:sha(after)});
  if(pose!=='standard'){manifest.poses[pose].hashes['layers.bottom']=sha(after);manifest.poses[pose].provenance.push({part:'bottom',method:'R29 own asymmetric lateral rolled mouths, short orange valley hierarchy and softer retained white valleys. Retained R28 orange silhouette, white opening, broad rooted red layer family, target registration; R27 identities and all body/shoe/hand/prop/binding layers unchanged.'});}
}
manifest.authorSurfaceRevision='R29 Mistral lateral soft leaf mouths, unequal orange folds and softened white valleys; R28 rooted mass retained';
manifest.retainedInputHash='3073c0490f4f81584ecfcc58cd97e8c9e828b424f3b5a697a434c39cee926b61';
manifest.authorPatchSha256=sha(fs.readFileSync(fileURLToPath(import.meta.url)));
fs.writeFileSync(path.join(target,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
execFileSync(process.execPath,['tools/remake/assemble-standard-layers.mjs','mistral','--outfit-only'],{cwd:root,stdio:'inherit'});
fs.writeFileSync(path.join(out,'change-manifest.json'),JSON.stringify({round:89,publicRound:'R29',role:'mistral',base:path.relative(root,base),baselineCharacterSha256:expected,afterCharacterSha256:sha(fs.readFileSync(path.join(target,'character.svg'))),records,strokeWidth:.24,newGeometry:['polygon','polyline'],noNewGradients:true,addressed:['ms28-leaf-return','ms28-st-skirt'],protected:['R28 orange silhouette','R28 white opening','R28 rooted red side layer silhouettes','R27 hip tails/rose/near M','top and red heart','body','adapters','anatomy','hands','prop','fingers','hair','headwear','shoes','bindings']},null,2)+'\n');
console.log(JSON.stringify({role:'mistral',round:'R29',changedBottomLayers:records.length,runtimeWritten:false}));

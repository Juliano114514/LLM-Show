import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const target=path.join(root,'ai-workspace/workspace/mistral/r06-standard');
const base=path.join(root,'ai-workspace/runtime/review-rounds/round-87/assets/ai/mistral/v-dd80c4a0e3074adf');
const out=path.join(root,'results/R28/mistral');
const read=p=>fs.readFileSync(p,'utf8');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const num=n=>Number(n.toFixed(4));
function span(s,name) {
  const start=s.indexOf(`<g data-component="${name}"`);
  if(start<0) throw new Error(`Missing adopted ${name}`);
  const re=/<g\b[^>]*>|<\/g>/g;re.lastIndex=start;let depth=0,m;
  while((m=re.exec(s))){depth+=m[0].startsWith('</')?-1:1;if(!depth)return[start,re.lastIndex];}
  throw new Error(`Unclosed ${name}`);
}
const part=(s,n)=>{const[a,b]=span(s,n);return s.slice(a,b);};
const replace=(s,n,fn)=>{const[a,b]=span(s,n);return s.slice(0,a)+fn(s.slice(a,b))+s.slice(b);};
const firstD=(s,n)=>part(s,n).match(/<path\b[^>]*\bd="([^"]+)"/)[1];
const clamp=n=>Math.max(0,Math.min(1,n));
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);

function author(before,tag) {
  // Only the role's own hem anchors register the new cloth to each existing
  // stance. No native asset contour or material is embedded in this source.
  const L=firstD(before,'r19-outer-left-outside').match(/-?\d+(?:\.\d+)?/g).map(Number);
  const R=firstD(before,'r19-outer-right-outside').match(/-?\d+(?:\.\d+)?/g).map(Number);
  const left=(x,y)=>{const t=clamp((y-112)/70),low=L[34]+(x-28.9)*(L[18]-L[34])/34.1;return[x+(low-x)*t,y+(L[35]-180.5)*t];};
  const right=(x,y)=>{const t=clamp((y-112)/72),low=R[26]+(x-92.4)*(R[16]-R[26])/24.6;return[x+(low-x)*t,y+(R[17]-184)*t];};
  const map=(x,y)=>{const blend=clamp((x-67)/19),a=left(x,y),b=right(x,y);return[a[0]*(1-blend)+b[0]*blend,a[1]*(1-blend)+b[1]*blend];};
  const ps=points=>points.map(p=>map(...p).map(num).join(',')).join(' ');
  // Two small straight-segment corner cuts keep cloth mouths from becoming
  // sharp metal chevrons. The result remains an ordinary authored polygon.
  const softenCorners=points=>{
    let p=points;
    for(let pass=0;pass<2;pass++)p=p.flatMap((v,i)=>{
      const a=p[(i+p.length-1)%p.length],b=p[(i+1)%p.length];
      return [[v[0]*.84+a[0]*.16,v[1]*.84+a[1]*.16],[v[0]*.84+b[0]*.16,v[1]*.84+b[1]*.16]];
    });
    return p;
  };
  const polygon=(points,color,opacity=1)=>`<polygon points="${ps(softenCorners(points))}" fill="${color}" opacity="${opacity}"/>`;
  const line=(points,color,opacity=1)=>`<polyline points="${ps(points)}" fill="none" stroke="${color}" stroke-width="0.24" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"/>`;
  const group=(name,art)=>`<g data-component="r28-${name}">${art}</g>`;
  const id=`r28-${tag}`;

  const orangeOutline=[[60.6,100.1],[72.9,102.5],[85.1,100],[91,119],[97,143],[106,170],[118,191],[123,199],[126,203],[124,206],[119,208],[114,207],[109,210],[103,209],[98,210],[93,207],[92,201],[91,191],[88,185],[84,181],[80,181],[76,184],[72,191],[68,201],[64,206],[59,209],[54,208],[49,210],[43,208],[38,210],[32,208],[27,209],[21,208],[16,205],[14.5,201],[18,196],[24,186],[32,174],[41,151],[49,125]];
  const orangeClip=`${id}-orange-envelope`;
  let orange=polygon(orangeOutline,'#de9846');
  orange+=`<g clip-path="url(#${orangeClip})">`
    +polygon([[61,104],[68,111],[59,153],[46,185],[38,210],[30,210],[38,181],[51,143]],'#ecb45e')
    +polygon([[67,112],[72,112],[65,159],[56,192],[49,210],[43,208],[51,184],[59,150]],'#f1bd6a')
    +polygon([[74,112],[78,112],[79,159],[76,181],[68,202],[64,206],[68,185],[72,163]],'#b87b3d')
    +polygon([[81,109],[85,109],[94,153],[99,183],[109,210],[103,209],[96,191],[89,164]],'#f4bd65')
    +polygon([[89,125],[95,141],[106,176],[119,205],[114,207],[104,192],[96,168]],'#eaaa51')
    +polygon([[20,195],[25,191],[28,200],[27,208],[22,207],[20,202]],'#bc7939')
    +polygon([[35,196],[39,191],[39,201],[37,209],[33,208],[34,202]],'#d38a3e')
    +polygon([[46,197],[49,193],[51,199],[49,209],[45,208],[47,203]],'#ffe09a')
    +polygon([[57,195],[60,190],[62,196],[59,207],[55,207],[58,201]],'#c58740')
    +polygon([[94,193],[96,190],[100,201],[99,209],[95,207]],'#ba7938')
    +polygon([[106,197],[109,195],[113,202],[114,207],[109,209]],'#fbd38b')
    +polygon([[119,200],[122,197],[125,202],[123,205],[120,206]],'#c17b39')
    +line([[16,202],[20,204],[26,205]],'#a96832',.82)
    +line([[32,206],[37,207],[41,206]],'#ad6f36',.75)
    +line([[52,207],[57,207],[61,205]],'#a96a33',.78)
    +line([[99,207],[103,207],[107,208]],'#ad7138',.78)
    +line([[116,205],[120,205],[123,203]],'#a76a33',.8)
    +`</g>`;
  orange=group('orange-root-belly-and-open-hem',orange);

  const lowerOutline=[[60.6,100.1],[73,102],[85.1,100],[94,128],[104,161],[117,185],[123.5,194],[121,198],[115,199],[111,197],[106,201],[101,200],[97,196],[94,190],[91,182],[88,176],[84,173],[80,174],[75,176],[71,182],[68,190],[63,196],[57,198],[53,197],[48,201],[43,199],[38,200],[33,198],[27,200],[21,197],[18,194],[24,184],[37,159],[50,121]];
  const lowerClip=`${id}-lower-red`;
  let lower=polygon(lowerOutline,'#ab2939');
  lower+=`<g clip-path="url(#${lowerClip})">`
    +polygon([[62,108],[67,111],[57,151],[43,182],[35,198],[28,198],[36,174],[51,138]],'#c6463e')
    +polygon([[72,111],[78,112],[74,150],[67,178],[57,198],[53,196],[59,177],[67,143]],'#d45b43')
    +polygon([[82,110],[88,121],[99,161],[112,193],[106,198],[101,194],[92,168]],'#ca483d')
    +polygon([[93,143],[99,155],[109,176],[120,193],[116,197],[109,188],[103,174]],'#b93838')
    +polygon([[34,181],[37,177],[35,187],[31,196],[27,197],[31,188]],'#7d2335')
    +polygon([[48,185],[51,180],[50,191],[46,198],[42,197]],'#872536')
    +polygon([[59,183],[63,178],[63,187],[59,194],[56,196]],'#f0754c',.7)
    +polygon([[96,181],[99,184],[104,196],[101,198],[98,193]],'#7d2435')
    +polygon([[111,184],[115,187],[119,194],[115,196]],'#ee704b',.65)
    +polygon([[18,194],[22,196],[27,197],[33,195],[38,198],[43,197],[48,199],[53,195],[57,196],[63,193],[62,196],[57,199],[53,198],[48,202],[43,200],[38,201],[33,199],[27,201],[21,198]],'#922e37')
    +polygon([[97,194],[101,197],[106,198],[111,195],[115,197],[121,196],[120,199],[115,200],[111,198],[106,202],[101,201]],'#922c36')
    +line([[21,194],[27,197],[32,196]],'#dc9257',.72)
    +line([[42,197],[47,199],[51,197]],'#efaa60',.76)
    +line([[104,198],[107,198],[110,196]],'#e8a15b',.75)
    +`</g>`;
  lower=group('lower-red-hung-cloth-and-short-return',lower);

  const middleOutline=[[60.6,100.1],[73,102],[85.1,100],[94,132],[103,160],[119,183],[116,188],[110,187],[106,190],[102,187],[96,181],[91,169],[89,165],[85,160],[81,161],[77,158],[72,161],[67,166],[63,176],[58,186],[52,190],[48,188],[43,190],[38,187],[33,188],[28,185],[25,182],[35,162],[49,126]];
  const middleClip=`${id}-middle-red`;
  let middle=polygon(middleOutline,'#c13b3b');
  middle+=`<g clip-path="url(#${middleClip})">`
    +polygon([[65,110],[70,112],[64,143],[55,170],[44,187],[39,185],[48,165],[58,137]],'#db5a43')
    +polygon([[74,111],[78,112],[77,143],[81,154],[77,158],[72,155],[70,143]],'#92273a')
    +polygon([[82,113],[86,119],[92,145],[102,174],[109,185],[106,188],[100,183],[93,164]],'#e26847')
    +polygon([[51,167],[54,162],[53,172],[49,181],[46,184]],'#8b2c38')
    +polygon([[91,161],[94,165],[98,175],[96,175]],'#80253a')
    +polygon([[25,182],[29,183],[33,185],[38,184],[43,187],[48,185],[52,187],[58,183],[61,177],[60,184],[56,189],[52,192],[48,190],[43,192],[38,189],[33,190],[28,187]],'#962e38')
    +polygon([[77,157],[81,159],[85,158],[89,162],[91,169],[87,164],[83,163],[80,165],[76,161]],'#932d38')
    +polygon([[101,184],[106,187],[110,184],[116,185],[119,183],[117,189],[111,189],[106,192]],'#982f38')
    +line([[28,182],[33,185],[37,185]],'#eda15e',.8)
    +line([[45,186],[49,187],[53,187],[56,184]],'#e9a260',.78)
    +line([[80,161],[83,160],[86,161]],'#e8a562',.68)
    +line([[106,187],[110,185],[114,186]],'#e7a05e',.75)
    +`</g>`;
  middle=group('middle-red-leaf-root-and-rolled-valley',middle);

  const upperOutline=[[60.6,100.1],[73,102],[85.1,100],[93,130],[102,155],[114,174],[113,181],[108,183],[103,180],[99,182],[94,174],[90,161],[86,150],[82,143],[78,145],[73,143],[69,147],[64,158],[60,170],[55,180],[49,183],[44,181],[39,182],[34,178],[29,179],[27,176],[39,151],[51,121]];
  const upperClip=`${id}-upper-red`;
  let upper=polygon(upperOutline,'#b8333a');
  upper+=`<g clip-path="url(#${upperClip})">`
    +polygon([[62,108],[67,111],[61,140],[48,168],[38,180],[34,177],[44,157],[55,129]],'#d44f40')
    +polygon([[69,108],[73,110],[69,139],[64,154],[59,167],[55,177],[49,180],[53,165],[60,144]],'#e56846')
    +polygon([[76,108],[81,110],[83,131],[86,147],[81,142],[77,139]],'#8c2939')
    +polygon([[85,110],[89,120],[94,145],[103,170],[110,180],[106,181],[100,174],[93,157]],'#d75942')
    +polygon([[51,158],[54,153],[53,161],[48,171],[43,178],[41,177],[47,166]],'#912d38')
    +polygon([[95,156],[98,159],[102,168],[101,171],[98,166]],'#8f2c38')
    +polygon([[27,176],[30,177],[34,176],[39,179],[44,178],[49,180],[55,177],[58,172],[58,178],[54,182],[49,185],[44,183],[39,184],[34,180],[29,181]],'#932e38')
    +polygon([[73,141],[78,143],[82,141],[86,147],[90,159],[85,150],[81,147],[77,148],[72,145],[68,149]],'#922e3a')
    +polygon([[99,178],[103,178],[108,180],[113,178],[112,182],[108,185],[103,182],[99,184]],'#982f38')
    +line([[30,176],[34,177],[38,180]],'#e8a362',.77)
    +line([[44,180],[49,182],[53,179]],'#edab66',.79)
    +line([[75,144],[78,145],[81,144]],'#e8a362',.68)
    +line([[103,180],[108,182],[111,180]],'#e5a165',.72)
    +`</g>`;
  upper=group('upper-red-broad-falls-and-returned-mouth',upper);

  // Three unequal central front falls are distinct faces with roots under the
  // same waist, not horizontal lines laid over an unchanged red strip.
  const centralBack=group('central-low-leaf',
    polygon([[68,109],[82,107],[86,144],[91,165],[94,174],[88,177],[84,181],[78,178],[72,181],[66,178],[61,181],[64,161]],'#a52d39')
    +polygon([[74,115],[78,114],[80,146],[84,166],[83,177],[78,175],[75,163],[74,142]],'#cc5142')
    +polygon([[84,153],[87,163],[90,171],[88,175],[85,174]],'#e66b45')
    +polygon([[61,181],[66,178],[72,181],[78,178],[84,181],[88,177],[94,174],[94,176],[88,179],[84,183],[78,180],[72,183],[66,180],[61,183]],'#8c2d38')
    +line([[64,179],[67,178],[72,181]],'#d79158',.75)
    +line([[80,179],[84,181],[88,177]],'#e4a063',.8));
  const centralMiddle=group('central-middle-leaf',
    polygon([[69,106],[82,105],[84,128],[87,146],[90,155],[85,158],[80,163],[74,160],[67,164],[63,161],[66,146]],'#bb3339')
    +polygon([[73,111],[77,110],[77,136],[81,151],[80,159],[75,156],[72,139]],'#d45542')
    +polygon([[80,111],[83,126],[84,139],[86,150],[83,153],[80,140]],'#85273a')
    +polygon([[63,161],[67,164],[74,160],[80,163],[85,158],[90,155],[90,157],[85,160],[80,165],[74,162],[67,166],[63,163]],'#8d2d38')
    +line([[65,162],[68,163],[74,160]],'#df985d',.8)
    +line([[77,161],[80,163],[84,159],[87,158]],'#edac66',.8));
  const centralFront=group('central-upper-leaf',
    polygon([[72,103],[80,104],[81,119],[83,127],[84,133],[80,138],[76,142],[71,138],[66,136],[69,126]],'#bd353a')
    +polygon([[74,107],[77,107],[77,121],[79,131],[76,139],[72,135],[72,126]],'#d45b47')
    +polygon([[79,108],[81,120],[83,129],[81,134],[79,128]],'#8b2b3b')
    +polygon([[66,136],[71,138],[76,142],[80,138],[84,133],[84,135],[80,140],[76,144],[71,140],[66,138]],'#8c2b36')
    +line([[68,137],[72,138],[76,142],[79,138]],'#e4a164',.82));

  const oldEmblems=part(before,'r22-retained-gold-emblems');
  const definitions=`<defs><clipPath id="${orangeClip}">${polygon(orangeOutline,'#fff')}</clipPath><clipPath id="${lowerClip}">${polygon(lowerOutline,'#fff')}</clipPath><clipPath id="${middleClip}">${polygon(middleOutline,'#fff')}</clipPath><clipPath id="${upperClip}">${polygon(upperOutline,'#fff')}</clipPath></defs>`;
  const redStack=group('orange-and-red-independent-rooted-layers',definitions+orange+lower+middle+upper+centralBack+centralMiddle+centralFront+oldEmblems);
  let s=replace(before,'r22-layered-red-orange',()=>redStack);

  const leftCut=[[75,104],[71.8,116],[67.5,130],[64.2,144],[62.4,157],[60.4,169],[58.5,176],[55.5,181],[52,190],[50,226]];
  const rightCut=[[81,104],[83.8,116],[87,130],[90,144],[92.1,158],[95.2,174],[99,185],[102,200],[105,226]];
  const opening=[...leftCut,...rightCut.toReversed()];
  const mask=`${id}-white-front-opening`;
  s=s.replace('<g data-component="r19-inner-white-skirt"',`<defs><mask id="${mask}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><rect x="0" y="0" width="140" height="226" fill="white"/>${polygon(opening,'black')}</mask></defs><g data-component="r19-inner-white-skirt"`);
  for(const n of ['r19-inner-white-skirt','r19-outer-white-skirt','r27-near-white-panel-single-m-badge']) s=replace(s,n,old=>`<g data-component="r28-${n}-retained-outside-new-opening" mask="url(#${mask})">${old}</g>`);
  const rim=group('white-opening-short-contact-and-gold-turns',
    `<defs><clipPath id="${id}-left-white-rim"><path d="${firstD(before,'r19-outer-left-outside')}"/></clipPath><clipPath id="${id}-right-white-rim"><path d="${firstD(before,'r19-outer-right-outside')}"/></clipPath></defs>`
    +`<g clip-path="url(#${id}-left-white-rim)">${line(leftCut.slice(1,7),'#b18c65',.75)}${line([[67.5,130],[64.2,144]],'#edce94',.76)}${line([[62.4,157],[60.4,169],[58.5,176]],'#dfb978',.76)}</g>`
    +`<g clip-path="url(#${id}-right-white-rim)">${line(rightCut.slice(1,7),'#b18b65',.7)}${line([[83.8,116],[87,130]],'#edce94',.74)}${line([[92.1,158],[95.2,174]],'#dfb978',.78)}</g>`);
  s=replace(s,'r19-outer-white-skirt',old=>old+rim);
  // The three previously signed closures remain the exact authored geometry.
  for(const n of ['r27-right-hip-two-returned-ribbon-tails','r27-near-white-panel-single-m-badge','mistral-folded-red-rose'])if(part(s,n)!==part(before,n))throw new Error(`Closed component changed ${n}`);
  return {svg:s,registration:{leftHem:[L[34],L[35]],leftInner:[L[18],L[19]],rightHem:[R[16],R[17]],rightInner:[R[26],R[27]]}};
}

fs.mkdirSync(out,{recursive:true});
const expected='3550173ccfceaecc321afe85ffe79d1b1cb52d68350ef93842a6c366108afa01';
if(sha(fs.readFileSync(path.join(base,'character.svg')))!==expected)throw new Error('Signed R27 character drift');
const snapshot=path.join(out,'before-tree-hashes.json');
if(!fs.existsSync(snapshot)) {
  if(sha(fs.readFileSync(path.join(target,'character.svg')))!==expected)throw new Error('Current R27 surface drift');
  fs.writeFileSync(snapshot,JSON.stringify(Object.fromEntries(walk(target).map(f=>[path.relative(target,f).replaceAll('\\','/'),sha(fs.readFileSync(f))])),null,2)+'\n');
}
const mf=path.join(out,'before-compatibility-manifest.json');
if(!fs.existsSync(mf))fs.copyFileSync(path.join(target,'compatibility/manifest.json'),mf);
const manifest=JSON.parse(read(mf));
const records=[];
for(const pose of ['standard',...Object.keys(manifest.poses)]) {
  const rel=pose==='standard'?'parts/bottom.svg':`compatibility/${pose}/parts/bottom.svg`;
  const before=read(path.join(base,rel)),result=author(before,pose);
  fs.writeFileSync(path.join(target,rel),result.svg);
  records.push({pose,path:rel,before:sha(before),after:sha(result.svg),registration:result.registration});
  if(pose!=='standard') {
    manifest.poses[pose].hashes['layers.bottom']=sha(result.svg);
    manifest.poses[pose].provenance.push({part:'bottom',method:'R28 own rooted orange skirt and unequal red cascades with short return faces, modest front-opening cut within retained white outer silhouette. Own existing hem anchors register each stance. R27 hip tails, one near M geometry, top heart, body/adapters/anatomy/prop/fingers and binding retained.'});
  }
}
manifest.authorSurfaceRevision='R28 Mistral broad front red leaves and orange skirt belly; R27 three closures retained';
manifest.retainedInputHash='dd80c4a0e3074adfc4434d9010bc72fd736402bf580e1454f084d367802e3c7b';
manifest.authorPatchSha256=sha(fs.readFileSync(fileURLToPath(import.meta.url)));
fs.writeFileSync(path.join(target,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
execFileSync(process.execPath,['tools/remake/assemble-standard-layers.mjs','mistral','--outfit-only'],{cwd:root,stdio:'inherit'});
fs.writeFileSync(path.join(out,'change-manifest.json'),JSON.stringify({round:88,publicRound:'R28',role:'mistral',base:path.relative(root,base),baselineCharacterSha256:expected,afterCharacterSha256:sha(fs.readFileSync(path.join(target,'character.svg'))),records,strokeWidth:.24,newGeometry:['polygon','polyline'],noNewGradients:true,primaryFinding:'ms27-red-layers',protected:['R27 hip tails','R27 near M geometry','top and red heart','body','adapters','anatomy','hands','fingers','prop','hair','headwear','shoes','pose bindings']},null,2)+'\n');
console.log(JSON.stringify({role:'mistral',round:'R28',bottomLayers:records.length,runtimeWritten:false}));

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const ROOT = path.resolve(__dirname, '..');
const RETAINED = path.resolve(ROOT, '../../../runtime/ai/mistral/v-76dcc78fb2ef6c78');
const OUT = path.resolve(ROOT, '../../../../results/R21/mistral/author');
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const read = f => fs.readFileSync(f, 'utf8');
function span(s, name) {
  const start = s.indexOf(`<g data-component="${name}"`);
  if (start < 0) throw new Error('Missing retained component ' + name);
  const tags = /<g\b[^>]*>|<\/g>/g; tags.lastIndex = start;
  let depth = 0, m;
  while ((m = tags.exec(s))) { depth += m[0].startsWith('</') ? -1 : 1; if (!depth) return [start, tags.lastIndex]; }
  throw new Error('Unclosed component ' + name);
}
function group(s, name) { const [a,b]=span(s,name);return s.slice(a,b); }
function replace(s, name, value) { const [a,b]=span(s,name);return s.slice(0,a)+value+s.slice(b); }
function firstD(s, name) { return group(s,name).match(/<path\b[^>]*\bd="([^"]+)"/)[1]; }
const clamp = x => Math.max(0, Math.min(1,x));
function mapPath(d, fn) {
  // Authored additions intentionally use only absolute M/L/C/Q/Z pairs.
  return d.replace(/-?(?:\d*\.\d+|\d+)(?:e[-+]?\d+)?\s+(-?(?:\d*\.\d+|\d+)(?:e[-+]?\d+)?)/gi, (pair)=> {
    const [x,y]=pair.trim().split(/\s+/).map(Number);return fn(x,y).map(v=>Number(v.toFixed(4))).join(' ');
  });
}
const P=(d, fill, opacity=1, extra='')=>`<path d="${d}" fill="${fill}" opacity="${opacity}" ${extra}/>`;
function gradient(id, colors, coords) {return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${coords[0]}" y1="${coords[1]}" x2="${coords[2]}" y2="${coords[3]}">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;}
function author(input, tag) {
  const L=firstD(input,'r19-outer-left-outside').match(/-?(?:\d*\.\d+|\d+)/g).map(Number);
  const R=firstD(input,'r19-outer-right-outside').match(/-?(?:\d*\.\d+|\d+)/g).map(Number);
  // The retained skirt's hem registration carries each native pose. Never use
  // the stale root-workspace character or regenerate anatomy/wardrobe shapes.
  const lHem=[L[34],L[35]], lInner=[L[18],L[19]];
  const rHem=[R[16],R[17]], rInner=[R[26],R[27]];
  const leftMap=(x,y)=>{const t=clamp((y-112)/70);const low=lHem[0]+(x-28.9)*(lInner[0]-lHem[0])/(63-28.9);return [x+(low-x)*t,y+(lHem[1]-180.5)*t];};
  const rightMap=(x,y)=>{const t=clamp((y-112)/72);const low=rInner[0]+(x-92.4)*(rHem[0]-rInner[0])/(117-92.4);return [x+(low-x)*t,y+(rHem[1]-184)*t];};
  let s=input;
  for(const side of ['left','right']) {
    const oldName=`r21-${tag}-${side}-gravity-planes`;
    const outline=firstD(input,`r19-outer-${side}-outside`);
    const fn=side==='left'?leftMap:rightMap;
    const id=`r21b-${tag}-${side}`;
    const spec=side==='left'?[
      // One weighted fold opens from the hip; short compression branches stop
      // above the knee, leaving broad linen planes instead of parallel strips.
      ['M66.1 108.2C62.8 115.6 60.8 124.3 57.6 133.1C54.8 141.2 53.1 146.7 51.7 153.8C53.6 148.9 56.1 145.0 58.4 137.9C61.6 128.5 63.1 117.5 66.1 108.2Z','shadow',.9],
      ['M64.6 111.1C61.7 123.2 58.8 137.5 53.9 148.9C57.5 143.4 60.8 133.6 62.1 126.3C63.2 119.6 63.9 115.2 64.6 111.1Z','light',.7],
      ['M61.4 108.1Q58.9 113.3 57.2 118.1Q58.4 115.9 59.8 114.4L61.4 108.1Z','short',.7],
      ['M69.4 108.7Q67.3 114.7 66.2 120.6Q67.9 117.1 68.5 115.4Z','short',.62],
      ['M48.7 151.1C45.9 163.2 40.4 174.9 35.9 180.8Q39.4 178.2 42.1 173.3C45.7 166.7 48.0 158.0 48.7 151.1Z','shadow',.58],
      ['M61.2 155.0C61.6 162.8 60.5 168.7 56.7 173.7Q59.7 172.5 61.3 169.7C63.6 165.2 62.4 160.6 61.2 155.0Z','short',.64],
    ]:[
      ['M84.7 108.6C88.0 119.4 91.4 129.7 92.0 140.1C92.4 151.6 97.7 165.3 103.1 174.6Q99.8 172.5 97.4 166.8C92.9 157.0 89.8 147.5 89.9 140.7C90.1 128.5 87.0 116.7 84.7 108.6Z','shadow',.83],
      ['M87.8 119.3C92.6 131.9 92.1 144.7 95.6 154.4C92.2 150.9 90.3 143.9 90.3 136.8Q90.6 127.8 87.8 119.3Z','light',.8],
      ['M83.8 108.1Q83.5 116.7 85.9 122.6Q85.0 117.4 85.2 114.0Z','short',.72],
      ['M100.5 159.1C103.1 169.5 107.4 178.7 112.8 183.1Q110.1 182.4 107.1 179.8C103.3 174.5 101.5 166.9 100.5 159.1Z','shadow',.58],
      ['M92.5 165.2Q92.2 174.5 96.6 180.7Q93.1 178.4 91.8 175.5Z','short',.7],
    ];
    const coords=fn(side==='left'?56:90,137).concat(fn(side==='left'?62:96,138));
    const defs=gradient(id+'-shadow',['#e3d6c3','#aa9783','#d8c7ad'],coords)+gradient(id+'-light',['#f1e5d1','#fff9e9','#eee0c8'],coords)+gradient(id+'-short',['#b5a18a','#c8b69e','#e8dcc4'],coords);
    const content=`<g data-component="r21b-${tag}-${side}-hip-and-gravity"><defs><clipPath id="${id}-clip"><path d="${outline}"/></clipPath>${defs}</defs><g clip-path="url(#${id}-clip)">${spec.map(([d,c,o])=>P(mapPath(d,fn),`url(#${id}-${c})`,o)).join('')}</g></g>`;
    s=replace(s,oldName,content);
  }
  // Red lining is a separate retained piece. Make its visible centre a soft
  // rolled trough and a short knee return, rather than repeated dark lanes.
  const redName=`r21-${tag}-single-red-valleys`;
  const redOutline=firstD(input,'r19-single-red-lining');
  const rid=`r21b-${tag}-red`;
  const redMap=(x,y)=>{const t=clamp((y-110)/65);const xl=leftMap(65,y)[0], xr=rightMap(83,y)[0];return [x+((xl+(x-65)*(xr-xl)/18)-x)*t,y+(leftMap(65,y)[1]+rightMap(83,y)[1]-2*y)*.5];};
  const reds=[
    ['M73.8 106.9C72.0 120.2 70.4 130.6 72.1 139.8C73.4 146.2 78.1 149.5 78.4 155.6C78.8 161.4 76.8 166.6 76.1 171.5Q74.9 166.4 75.9 161.1C77.4 152.6 73.6 149.9 70.9 143.8C67.9 136.7 69.8 121.7 73.8 106.9Z','shade',.92],
    ['M74.6 111.0C73.2 125.8 73.0 133.8 74.8 139.5Q76.4 144.4 80.2 148.2C75.9 146.5 73.3 142.6 72.8 138.4Q71.5 126.4 74.6 111.0Z','face',.9],
    ['M75.3 144.0C77.8 147.5 81.1 150.7 80.6 156.9Q80.0 161.4 78.0 163.1C78.8 157.3 79.8 153.5 77.3 149.0Z','rim',.72],
    ['M68.2 163.1C69.4 166.7 70.0 170.3 68.8 173.4Q67.2 174.0 65.9 174.9C67.9 170.8 68.3 167.4 68.2 163.1Z','shade',.74],
  ];
  const rcoords=redMap(70,143).concat(redMap(80,144));
  const redContent=`<g data-component="r21b-${tag}-lining-knee-return"><defs><clipPath id="${rid}-clip"><path d="${redOutline}"/></clipPath>${gradient(rid+'-shade',['#ab3440','#702735','#ab3d42'],rcoords)}${gradient(rid+'-face',['#a83840','#d26853','#b44b46'],rcoords)}${gradient(rid+'-rim',['#a94042','#df8865','#b75348'],rcoords)}</defs><g clip-path="url(#${rid}-clip)">${reds.map(([d,c,o])=>P(mapPath(d,redMap),`url(#${rid}-${c})`,o)).join('')}</g></g>`;
  const retainedReturns=[...group(input,'r20-red-lining-gravity-and-hem-return').matchAll(/<path\b[^>]*\/>/g)].slice(-2).map(m=>m[0]).join('');
  s=replace(s,'r20-red-lining-gravity-and-hem-return',redContent+`<g data-component="r21b-retained-red-hem-returns">${retainedReturns}</g>`);
  s=replace(s,redName,'');
  // Give the independently hung inner white layer an actual unequal low point.
  // Move its contour, return, clip and thickness together, avoiding a painted
  // shadow that pretends an unchanged straight hem has folded.
  for (const side of ['left','right']) {
    const name=`r20-inner-${side}-independent-hung-panel`;
    const original=group(s,name);
    const outside=firstD(s,`r20-inner-${side}-outside`);
    const pairs=[...outside.matchAll(/(-?(?:\d*\.\d+|\d+))\s+(-?(?:\d*\.\d+|\d+))/g)].map(m=>[Number(m[1]),Number(m[2])]);
    const low=pairs.filter(p=>p[1]>175), min=Math.min(...low.map(p=>p[0])), max=Math.max(...low.map(p=>p[0]));
    const warp=(x,y)=>{
      const u=(x-min)/(max-min), depth=clamp((y-176)/14);
      const bell=(v,c,w)=>Math.exp(-Math.pow((v-c)/w,2));
      const drop=side==='left'?1.45*bell(u,.45,.19)-.9*bell(u,.78,.13):1.05*bell(u,.62,.22)-.7*bell(u,.24,.14);
      return [x,y+drop*depth];
    };
    const revised=original.replace(/\bd="([^"]+)"/g,(_,d)=>`d="${mapPath(d,warp)}"`);
    s=replace(s,name,revised);
  }
  return {svg:s,registration:{lHem,lInner,rHem,rInner}};
}
fs.mkdirSync(OUT,{recursive:true});
const manifest=JSON.parse(read(path.join(RETAINED,'compatibility/manifest.json')));
const audit=[];
for(const pose of ['standard',...Object.keys(manifest.poses)]) {
  const rel=pose==='standard'?'parts/bottom.svg':`compatibility/${pose}/parts/bottom.svg`;
  const src=path.join(RETAINED,rel);const before=read(src);
  const backup=path.join(OUT,'before',rel);fs.mkdirSync(path.dirname(backup),{recursive:true});fs.writeFileSync(backup,before);
  const tag=pose==='standard'?'r06-standard':pose;
  const result=author(before,tag);
  const dest=path.join(ROOT,rel);fs.writeFileSync(dest,result.svg);
  audit.push({pose,path:rel,before:sha(before),after:sha(result.svg),registration:result.registration});
  if(pose!=='standard'){
    manifest.poses[pose].hashes['layers.bottom']=sha(result.svg);
    manifest.poses[pose].provenance.push({part:'bottom',method:'R21 original asymmetric waist-to-knee fold planes, red lining trough and unequal inner-white low point. Retained native-pose skirt registration, separate white/red pieces, red hem returns, gold trim, anatomy, hands and all other layers unchanged.'});
  }
}
manifest.authorSurfaceRevision='R21 asymmetric skirt folds and independent inner-white hem low point';
manifest.retainedInputHash='76dcc78fb2ef6c788fe87a87ae0c6d085c62b08ce0e9369a25dcb637365724b1';
manifest.authorPatchSha256=sha(fs.readFileSync(__filename));
fs.writeFileSync(path.join(ROOT,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
fs.writeFileSync(path.join(OUT,'change-manifest.json'),JSON.stringify({retainedInput:'76dcc78fb2ef6c788fe87a87ae0c6d085c62b08ce0e9369a25dcb637365724b1',retainedCharacterSha256:sha(fs.readFileSync(path.join(RETAINED,'character.svg'))),changes:audit},null,2)+'\n');
fs.copyFileSync(path.join(RETAINED,'character.svg'),path.join(OUT,'before-character.svg'));
console.log(JSON.stringify({bottoms:audit.length,out:OUT,registrations:audit.map(x=>[x.pose,x.registration])}));

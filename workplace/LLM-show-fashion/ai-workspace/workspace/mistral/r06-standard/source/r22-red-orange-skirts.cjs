const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const ROOT=path.resolve(__dirname,'..');
const BASE=path.resolve(ROOT,'../../../runtime/review-rounds/round-81/assets/ai/mistral/v-ee69a0cf7d4b5983');
const OUT=path.resolve(ROOT,'../../../../results/R22/mistral');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex'),read=p=>fs.readFileSync(p,'utf8');
function span(s,n,from=0){const a=s.indexOf(`<g data-component="${n}"`,from);if(a<0)throw Error(n);const re=/<g\b[^>]*>|<\/g>/g;re.lastIndex=a;let depth=0,m;while((m=re.exec(s))){depth+=m[0].startsWith('</')?-1:1;if(!depth)return[a,re.lastIndex];}throw Error(n+' unclosed');}
function group(s,n){const[a,b]=span(s,n);return s.slice(a,b);}
function replace(s,n,v){const[a,b]=span(s,n);return s.slice(0,a)+v+s.slice(b);}
const firstD=(s,n)=>group(s,n).match(/<path\b[^>]*\bd="([^"]+)"/)[1];
const clamp=x=>Math.max(0,Math.min(1,x));
function mapPath(d,fn){return d.replace(/-?(?:\d*\.\d+|\d+)\s+(-?(?:\d*\.\d+|\d+))/g,p=>{const[x,y]=p.split(/\s+/).map(Number);return fn(x,y).map(v=>+v.toFixed(4)).join(' ');});}
const P=(d,fill,extra='')=>`<path d="${d}" fill="${fill}" ${extra}/>`;
function author(input,tag){
  const L=firstD(input,'r19-outer-left-outside').match(/-?(?:\d*\.\d+|\d+)/g).map(Number),R=firstD(input,'r19-outer-right-outside').match(/-?(?:\d*\.\d+|\d+)/g).map(Number);
  const left=(x,y)=>{const t=clamp((y-112)/70),low=L[34]+(x-28.9)*(L[18]-L[34])/34.1;return[x+(low-x)*t,y+(L[35]-180.5)*t];};
  const right=(x,y)=>{const t=clamp((y-112)/72),low=R[26]+(x-92.4)*(R[16]-R[26])/24.6;return[x+(low-x)*t,y+(R[17]-184)*t];};
  const map=(x,y)=>{const t=clamp((x-67)/19);y-=4*clamp((y-171)/24)*(1-t);const a=left(x,y),b=right(x,y);return[a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t];};
  const id=`r22-${tag}`;
  const grad=(name,colors,axis)=>{const a=map(axis[0],axis[1]),b=map(axis[2],axis[3]);return `<linearGradient id="${id}-${name}" gradientUnits="userSpaceOnUse" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}">${colors.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;};
  const paint=(d,c,extra='')=>P(mapPath(d,map),c.startsWith('#')||c==='none'?c:`url(#${id}-${c})`,extra);
  const edge=d=>paint(d,'none','stroke="#f5c476" stroke-width=".23" stroke-linecap="round" stroke-linejoin="round"');
  const baseOrange='M60.6 100.1Q72.9 104.3 85.1 100.0C94.0 126.3 102.6 159.8 118.2 190.7Q125.8 200.1 126.5 203.3C124.9 207.0 119.4 207.3 114.3 207.9Q108.8 211.1 102.1 208.8Q96.9 210.6 92.0 206.9C92.1 198.0 93.1 184.0 88.6 175.1Q84.0 168.6 77.0 170.5C69.6 172.2 66.3 189.4 62.6 200.2Q62.1 208.6 54.6 209.3Q48.7 211.3 42.1 208.6Q34.4 210.6 27.2 207.8Q17.8 209.5 14.6 204.9C16.6 200.9 22.2 190.4 28.5 181.6C42.9 160.3 51.2 124.3 60.6 100.1Z';
  const lowRed='M60.6 100.1Q73.3 104.1 85.1 100.0C94.5 126.5 103.5 160.8 118.8 188.6Q124.8 197.5 123.6 201.0C121.2 204.1 116.8 203.5 111.6 204.6Q104.9 207.3 99.0 204.5C94.9 206.1 92.0 201.5 91.2 196.4C89.5 184.7 87.1 177.6 82.0 174.0Q77.1 170.3 72.9 174.2C67.8 180.9 68.8 193.8 63.2 199.8Q58.3 205.8 50.9 205.1Q43.7 207.0 36.5 204.1C29.7 206.6 21.8 203.9 18.2 200.9C17.1 195.9 23.2 188.4 28.7 180.2C41.0 159.3 49.6 123.2 60.6 100.1Z';
  const middleRed='M60.6 100.1Q72.8 104.1 85.1 100.0C94.6 128.0 104.0 162.7 119.3 188.8Q122.6 193.5 120.0 196.0C115.7 199.4 109.5 197.6 105.7 200.3Q101.7 202.1 98.4 199.5C93.7 194.9 94.0 183.8 88.7 175.4Q84.7 168.8 81.6 168.4C77.3 170.2 74.4 167.7 74.0 162.5Q72.9 159.3 70.9 162.6C64.2 173.2 66.4 187.8 59.8 193.7Q54.7 200.2 48.6 199.0C42.9 203.2 39.0 198.1 33.4 199.0Q25.2 201.5 21.0 195.4C28.3 181.8 40.2 162.7 47.0 138.7Q54.1 114.8 60.6 100.1Z';
  const upperRed='M60.6 100.1Q72.8 104.1 85.1 100.0C94.1 124.6 101.1 154.6 114.7 178.7Q118.3 185.4 116.9 190.7C112.9 195.2 106.4 191.5 102.2 194.3Q98.4 195.1 96.1 190.1C91.8 178.2 90.8 169.0 85.2 160.2Q81.3 154.3 78.5 154.8C76.1 155.6 72.5 153.5 72.0 148.9Q71.0 144.9 69.0 149.4C63.0 163.8 63.8 178.2 57.2 185.6Q51.1 193.1 45.3 191.6C39.4 194.4 35.9 189.7 30.4 191.5Q26.4 192.2 25.0 188.5C33.9 171.3 42.4 154.9 47.8 137.8Q54.9 112.3 60.6 100.1Z';
  const definitions=grad('orange',[[0,'#bd672d'],[.19,'#e49c49'],[.46,'#f4bf65'],[.69,'#fbd283'],[1,'#b86b32']],[20,203,126,200])+grad('red',[[0,'#84263a'],[.2,'#b43940'],[.49,'#cf5848'],[.72,'#b3363e'],[1,'#6d2639']],[21,190,121,188])+grad('red-upper',[[0,'#9b2b3a'],[.24,'#c74442'],[.54,'#d15a49'],[.76,'#b7353d'],[1,'#82283a']],[27,177,118,179])+grad('red-return',[[0,'#672737'],[.37,'#a3403e'],[.64,'#c47b46'],[1,'#732938']],[30,194,118,193])+grad('orange-return',[[0,'#9f542b'],[.45,'#dd9749'],[.72,'#f6c778'],[1,'#a65c31']],[20,206,124,206]);
  function layer(name,outline,fill,creases,returns,hem){const clip=`${id}-${name}-clip`;return `<g data-component="r22-${name}"><defs><clipPath id="${clip}">${paint(outline,'#fff')}</clipPath></defs>${paint(outline,fill,'stroke="#8f3e37" stroke-width=".22" stroke-linejoin="round"')}<g clip-path="url(#${clip})">${creases.map(([d,c,o])=>paint(d,c,`opacity="${o}"`)).join('')}${returns.map(d=>paint(mapPath(d,(x,y)=>[x,y-1.3]),name==='orange-base'?'orange-return':'red-return')).join('')}${hem?edge(hem):''}</g></g>`;}
  const orange=layer('orange-base',baseOrange,'orange',[
    ['M60.4 111.6C52.2 141.6 38.9 179.4 27.2 207.8Q23.8 207.7 21.4 206.8C35.6 181.3 48.1 143.3 60.4 111.6Z','#a96532',.68],
    ['M67.3 126.4C61.8 159.5 51.8 194.0 42.1 208.6Q45.2 207.7 46.9 204.4C55.7 185.9 63.7 154.7 67.3 126.4Z','#ffe0a0',.74],
    ['M65.8 180.5Q64.4 199.0 54.6 209.3Q61.4 208.4 65.0 204.7Q69.5 194.6 65.8 180.5Z','#a85f2c',.67],
    ['M84.8 116.8C92.4 147.7 98.1 185.7 102.1 208.8Q98.8 207.0 97.3 204.6C94.2 178.0 89.8 145.3 84.8 116.8Z','#a75b2a',.7],
    ['M94.6 153.1C103.2 176.2 105.1 195.8 114.3 207.9Q116.2 206.5 117.9 206.4C109.1 195.4 106.5 175.8 94.6 153.1Z','#ffe0a0',.75],
  ],[
    'M14.6 204.9Q22.5 208.1 27.2 207.8Q34.4 210.6 42.1 208.6Q48.7 211.3 54.6 209.3Q62.1 208.6 66.2 199.8Q62.7 210.4 55.0 210.4Q48.3 212.6 42.0 210.1Q33.8 212.0 27.2 209.1Q19.9 211.0 14.6 204.9Z',
    'M92.0 206.9Q96.9 210.6 102.1 208.8Q108.8 211.1 114.3 207.9Q122.4 208.3 126.5 203.3Q123.8 209.5 114.6 209.0Q108.3 212.6 102.0 210.1Q96.3 211.9 92.0 206.9Z',
  ],'M17.8 205.4Q23.5 207.4 27.4 206.5Q34.4 209.2 41.9 207.3Q48.6 210.0 54.3 208.0M103.0 207.5Q109.1 209.5 114.1 206.6Q120.6 206.8 123.9 204.2');
  const lower=layer('red-lower-skirt',lowRed,'red',[
    ['M65.0 113.6C59.2 139.8 50.4 173.3 36.5 204.1Q40.2 203.0 42.1 199.5C52.1 174.9 60.6 139.1 65.0 113.6Z','#ec8665',.64],
    ['M59.4 133.4C47.5 166.7 39.4 190.5 30.6 204.5Q26.4 204.1 24.0 203.0C35.0 184.4 45.7 156.9 59.4 133.4Z','#6b2838',.65],
    ['M68.3 163.4C68.0 181.4 62.9 197.9 50.9 205.1Q58.3 205.8 63.2 199.8Q70.4 188.4 68.3 163.4Z','#742a38',.8],
    ['M82.0 132.8C89.4 162.5 90.7 184.0 99.0 204.5Q101.7 205.9 104.0 205.1C96.0 183.5 90.4 155.0 82.0 132.8Z','#ed8561',.55],
    ['M93.3 149.5C100.3 174.8 106.8 196.2 111.6 204.6Q116.8 203.5 120.5 203.0C108.2 186.2 104.6 164.7 93.3 149.5Z','#6a2737',.7],
  ],[
    'M18.2 200.9C21.8 203.9 29.7 206.6 36.5 204.1Q43.7 207.0 50.9 205.1Q58.3 205.8 63.2 199.8Q59.9 207.4 51.2 206.1Q43.1 208.7 36.2 205.6Q24.6 209.1 18.2 200.9Z',
    'M91.2 196.4Q94.9 206.1 99.0 204.5Q104.9 207.3 111.6 204.6Q119.3 205.0 123.6 201.0Q120.8 206.4 111.7 206.0Q104.0 209.1 98.7 205.8Q93.0 208.0 91.2 196.4Z',
  ],'M20.2 200.5Q28.2 204.1 36.6 202.6Q43.5 205.7 50.6 203.7Q58.4 204.5 62.1 199.2M94.4 200.6Q96.2 204.0 99.1 203.1Q105.3 205.9 111.4 203.3Q118.8 203.4 121.9 200.7');
  const middle=layer('red-middle-flounce',middleRed,'red-upper',[
    ['M71.0 113.1C68.5 136.0 64.1 152.0 59.2 170.2Q53.9 187.9 48.6 199.0Q53.4 197.4 56.8 192.9C63.1 179.4 64.7 163.4 68.7 148.7Q73.8 129.1 71.0 113.1Z','#792a37',.7],
    ['M72.0 140.1Q70.4 152.8 74.0 162.5C75.6 168.2 78.3 170.1 81.6 168.4Q78.5 165.7 78.0 162.6C75.0 156.8 73.5 148.8 72.0 140.1Z','#ed8565',.65],
    ['M86.3 127.6C91.4 151.1 100.6 180.2 105.7 200.3Q110.0 197.8 113.0 198.1C105.9 179.8 96.8 147.2 86.3 127.6Z','#f07b59',.5],
    ['M94.8 168.2C96.7 177.4 96.3 191.1 98.4 199.5Q101.7 202.1 105.7 200.3C99.9 196.1 101.0 180.6 94.8 168.2Z','#762938',.78],
  ],[
    'M21.0 195.4Q25.2 201.5 33.4 199.0C39.0 198.1 42.9 203.2 48.6 199.0Q54.7 200.2 59.8 193.7C55.4 200.7 52.5 200.9 48.5 200.5Q43.3 205.0 37.4 200.5Q26.7 204.4 21.0 195.4Z',
    'M74.0 162.5Q77.3 170.2 81.6 168.4Q86.1 169.5 88.7 175.4Q85.3 171.4 81.4 170.0Q76.5 172.1 74.0 162.5Z',
    'M98.4 199.5Q101.7 202.1 105.7 200.3Q114.0 198.2 120.0 196.0Q116.4 200.9 106.0 201.7Q101.8 204.2 98.4 199.5Z',
  ],'M23.3 195.0Q27.2 199.9 33.4 197.7Q41.6 201.6 48.7 197.6Q54.2 198.6 58.8 193.2M74.3 162.0Q77.4 168.1 81.6 167.1Q85.1 167.8 87.1 171.2M100.0 198.7Q102.1 201.1 105.5 198.9Q114.0 197.6 118.4 195.5');
  const upper=layer('red-upper-flounce',upperRed,'red-upper',[
    ['M63.2 107.3C59.1 124.0 53.9 143.2 45.3 159.9C37.2 174.4 33.7 182.7 30.4 191.5Q34.4 190.5 36.7 188.4C41.0 175.8 49.1 164.3 54.7 148.8Q61.8 127.8 63.2 107.3Z','#772a37',.7],
    ['M68.6 110.4C65.2 130.0 60.2 146.5 55.1 162.5Q53.0 174.0 45.3 191.6Q50.8 189.4 54.5 183.9C59.1 170.7 59.3 159.7 63.2 146.1Q69.3 126.9 68.6 110.4Z','#ec936d',.57],
    ['M73.3 107.1C70.9 122.2 68.6 138.9 72.0 148.9Q74.7 156.0 78.5 154.8Q75.0 152.1 74.5 148.1C71.3 137.9 74.1 121.6 73.3 107.1Z','#762736',.85],
    ['M74.0 114.7C73.1 132.4 73.3 144.6 78.5 154.8Q81.8 155.4 83.4 157.9C77.7 147.0 76.0 135.2 74.0 114.7Z','#d86652',.60],
    ['M85.9 109.0C91.2 132.7 91.9 156.6 102.2 194.3Q105.1 191.9 108.9 192.4C100.2 169.1 94.7 129.0 85.9 109.0Z','#742838',.7],
    ['M88.9 124.4C96.3 146.8 100.9 174.0 108.9 192.4Q111.5 192.8 114.6 192.0C106.5 175.8 100.0 145.9 88.9 124.4Z','#e97f5b',.5],
  ],[
    'M25.0 188.5Q26.4 192.2 30.4 191.5Q38.0 190.0 45.3 191.6Q51.1 193.1 57.2 185.6Q52.7 194.8 45.0 193.0Q37.1 191.0 30.5 193.0Q26.2 194.2 25.0 188.5Z',
    'M72.0 148.9Q76.1 155.6 78.5 154.8Q82.9 154.8 85.2 160.2Q82.3 157.3 78.1 156.4Q74.6 157.9 72.0 148.9Z',
    'M96.1 190.1Q98.4 195.1 102.2 194.3Q110.9 192.0 116.9 190.7Q113.2 196.1 102.6 195.7Q98.4 197.4 96.1 190.1Z',
  ],'M27.0 188.7Q28.1 191.3 30.5 190.2Q37.4 188.9 45.3 190.2Q51.2 191.6 56.1 185.0M72.2 148.6Q75.6 154.1 78.4 153.5Q82.0 153.6 84.1 157.9M97.5 189.6Q99.0 193.7 102.1 193.0Q110.6 190.8 115.4 189.8');
  // Retain the author's existing red-skirt emblem geometry. A new width or fold
  // does not change the character's emblem identity.
  const old=group(input,'r19-single-red-lining'),emblems=[];let pos=0;while(old.indexOf('<g data-component="mistral-gilt-fleur"',pos)>=0){const[a,b]=span(old,'mistral-gilt-fleur',pos);emblems.push(old.slice(a,b));pos=b;}
  const replacement=`<g data-component="r22-layered-red-orange"><defs>${definitions}</defs>${orange}${lower}${middle}${upper}<g data-component="r22-retained-gold-emblems">${emblems.join('')}</g></g>`;
  const result=replace(input,'r19-single-red-lining',replacement);
  for(const white of ['r19-inner-white-skirt','r19-outer-white-skirt'])if(group(result,white)!==group(input,white))throw Error('White skirt changed '+white);
  return result;
}
fs.mkdirSync(OUT,{recursive:true});
const manifestFile=path.join(ROOT,'compatibility/manifest.json'),manifest=JSON.parse(read(manifestFile));
const records=[];
for(const pose of ['standard',...Object.keys(manifest.poses)]){
  const rel=pose==='standard'?'parts/bottom.svg':`compatibility/${pose}/parts/bottom.svg`;
  const before=read(path.join(BASE,rel)),after=author(before,pose);
  fs.writeFileSync(path.join(ROOT,rel),after);
  records.push({pose,path:rel,before:sha(before),after:sha(after),whiteSkirtGroupsByteIdentical:true});
  if(pose!=='standard'){
    manifest.poses[pose].hashes['layers.bottom']=sha(after);
    manifest.poses[pose].provenance=manifest.poses[pose].provenance.filter(p=>!p.method?.startsWith('R22 '));
    manifest.poses[pose].provenance.push({part:'bottom',method:'R22 original broad orange underskirt and three independent red falls/returned hems from exact round-81 adopted art. Existing inner and outer white skirt geometry byte-identical. New cloth mapped to each retained stance; all native body registration and other layers retained.'});
  }
}
manifest.authorSurfaceRevision='R22 broad orange underskirt and layered red asymmetric falls';manifest.retainedInputHash='ee69a0cf7d4b59831a71b6e5286d7f36a911634d704c6ea79d06015e87ac5beb';manifest.authorPatchSha256=sha(fs.readFileSync(__filename));
fs.writeFileSync(manifestFile,JSON.stringify(manifest,null,2)+'\n');
fs.writeFileSync(path.join(OUT,'change-manifest.json'),JSON.stringify({base:'round-81/assets/ai/mistral/v-ee69a0cf7d4b5983',baseCharacterSha256:sha(fs.readFileSync(path.join(BASE,'character.svg'))),records},null,2)+'\n');
console.log(JSON.stringify({updated:records.length,whiteGeometryPreserved:true,base:'round81 adopted'}));

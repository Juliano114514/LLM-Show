import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {order,strip,wrap} from '../../../tools/fashion-character.mjs';

const root=path.resolve(import.meta.dirname,'../../..');
const source=path.join(root,'ai-workspace/workspace/minimax/r06-standard');
const result=import.meta.dirname,out=path.join(result,'author');
const sharp=createRequire(import.meta.url)(path.join(root,'../LLM-show-classic/tools/.deps/node_modules/sharp'));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const bg='#faf9f7';
const F=(c,d,extra='')=>`<path fill="${c}" d="${d}" ${extra}/>`;
const L=(d,c='#c5808e')=>`<path fill="none" stroke="${c}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
const P={edge:'#aa8a80',ivory:'#f0e3d5',light:'#fff4e7',shade:'#d2bdad',pink:'#cb8695',rose:'#ad667b',soft:'#e4a5ad',sole:'#efdecc',rubber:'#b97d89'};

// Two original shoe projections. Each keeps the existing ankle opening.
const planted=[
 F(P.edge,'M72 203.65L74.3 204.3L77.8 204.05L78.8 207.5L78.75 212.3L78 215.1L76.45 217.1L73.35 218.5L69.1 219L66.4 218.55L64.9 217.35L64.65 215.4L65.25 212.65L67.4 210.25L69.7 207.7Z'),
 F(P.rubber,'M65 215.45L67 216.45L70.2 216.75L74.05 215.95L77.5 213.55L78.65 212.4L78 215.1L76.45 217.1L73.35 218.5L69.1 219L66.4 218.55L64.9 217.35Z'),
 F(P.sole,'M65.1 213.8L67.2 215.25L70.25 215.75L73.65 215.1L76.25 213.35L78.5 210.8L78.55 213.05L76.7 215.4L73.5 217.1L69.3 217.75L66.65 217.3L65.15 216.3Z'),
 F(P.light,'M65.3 213.85L67.2 214.85L70.3 215.3L73.5 214.7L76.1 213L78.5 210.4L78.5 211.35L76.25 213.9L73.6 215.6L70.2 216.2L67 215.7L65.15 214.7Z'),
 F(P.ivory,'M72 203.65L74.3 204.3L77.8 204.05L78.5 207.4L78.25 210.7L76.65 212.9L74.2 214.65L70.25 215.45L67.25 215L65.35 213.85L65.7 212.4L68.1 209.7L70.1 207.55Z'),
 F(P.shade,'M76.7 204.35L77.8 204.05L78.5 207.4L78.25 210.7L76.65 212.9L75.6 213.5L74.9 212.2L76.1 209.8Z'),
 F(P.pink,'M76.8 203.7L77.8 203.8L78.2 206.1L76.9 207.1L75.9 206.5Z'),
 F(P.rose,'M76.8 202.5L77.55 202.45L78 204.55L76.9 204.8Z'),
 F(P.pink,'M75.5 207.15L77.45 206.35L77.75 209.05L76.75 211.55L75.35 212.65L73.7 212.3L74.25 210.9L75.1 211L75.85 209.55L75.5 209Z'),
 F(P.soft,'M75.75 207.55L77.1 207L77.2 208.35L76.65 210.05L75.85 210.75L75.5 210.25L76.15 209Z'),
 F(P.shade,'M70.9 204.6L72.05 203.2L74.8 203.2L76.1 204.8L74.7 211.6L71.7 212.4L68.8 210.6Z'),
 F(P.light,'M71.4 204.35L72.3 203.55L74.6 203.6L75.5 204.8L74.15 211.1L71.75 211.8L69.55 210.25Z'),
 F(P.ivory,'M66.5 211.8L68.05 210.5L70.7 210.85L72.4 212.2L72.9 213.85L70.15 214.65L67.7 214.25L65.65 213.2Z'),
 F(P.shade,'M66.5 211.8L68.1 211.15L70.35 211.5L71.65 212.5L71.95 213.4L70.4 212.4L68.2 211.9L66.1 212.5Z'),
 F(P.pink,'M65.15 215.6L66.2 215.85L67.1 217L69.2 217.65L68.75 218.6L66.45 218.2L65.3 217.35Z'),
 L('M71.6 206.45L74.7 207.3M74.9 206.3L71.05 207.6M71.05 208.05L74.2 208.9M74.35 207.95L70.5 209.25M70.5 209.65L73.7 210.45'),
 F(P.rose,'M72.9 205.9L70.75 203.9L69.7 204.05L69.6 205.15L70.6 206.15L72.9 206.4L75.5 204.35L76.65 204.75L76.35 206.15L75.05 206.7L73.1 206.4Z M72.05 205.55L70.6 204.75L70.45 205.1L71.3 205.65Z M74.1 205.9L75.85 205.15L75.6 205.85L74.65 206.1Z','fill-rule="evenodd"'),
 L('M72.85 206.2L71.8 207.25M73.15 206.3L74.7 207.65',P.rose),
 F(P.soft,'M72.6 205.75L73.35 205.8L73.65 206.4L73.1 206.8L72.6 206.45Z'),
].join('');
const lifted=[
 F(P.edge,'M46.15 192.05L48.3 192.85L51.85 192.4L52.75 195.4L53 198.65L54.1 201.1L55.5 203.6L55.6 206L54.65 207.85L52.95 208.65L50.8 208.05L48.6 206.05L46.8 202.7L44.55 200.35L42.65 198.6L42.25 196.7L43.1 194.55L44.65 193.5Z'),
 F(P.rubber,'M42.4 196.85L44.05 198.85L46.55 200.7L48.15 203.7L50.1 206L52.15 207.1L54.15 206.85L55.55 205.5L55.4 207L54.25 208.35L52.65 208.65L50.7 207.95L48.5 205.85L46.7 202.7L44.4 200.25L42.6 198.6Z'),
 F(P.sole,'M42.8 195.7L44.45 197.9L46.75 199.55L48.8 202.9L50.55 204.95L52.4 206L54.1 205.8L55.25 204.8L55.5 206L54.45 207.35L52.6 207.6L50.5 206.55L48.4 204.45L46.3 201L44.1 199.4L42.6 197.6Z'),
 F(P.light,'M43 195.2L44.75 197.3L46.95 199L49.2 202.5L51.1 204.4L52.6 205.1L54.3 204.9L55.15 204.2L55.25 205.1L54.1 206.2L52.35 206.35L50.5 205.4L48.55 203.35L46.5 199.95L44.3 198.35L42.8 196.25Z'),
 F(P.ivory,'M46.15 192.05L48.3 192.85L51.85 192.4L52.75 195.4L53 198.65L54.1 201.1L55.2 203.45L55.1 204.65L54.1 205.5L52.6 205.55L50.8 204.65L49.05 202.6L46.95 199.1L44.7 197.35L43.2 195.4L44.25 194.1Z'),
 F(P.shade,'M44.25 194.1L46.15 192.05L47.6 192.7L46.25 195.2L46.5 197.5L48.65 201.4L47.4 200L45.95 198.1L44.7 197.35L43.2 195.4Z'),
 F(P.pink,'M44.6 193.85L45.2 191.7L46.25 191.65L46.7 194L45.6 195.25L44.9 196.5L43.65 195.3Z'),
 F(P.pink,'M45.35 195.05L46.6 195.55L46.8 197.35L48.4 198.15L47.75 200.4L46.75 199.05L45.3 198.15L44.55 196.55Z'),
 F(P.soft,'M45.5 195.35L46.2 195.85L46.45 197.65L47.5 198.35L47.2 199L45.95 197.9L45.2 196.4Z'),
 F(P.shade,'M48.7 192.55L50.55 192.15L51.95 192.75L52.5 196.35L53.35 200.65L51.95 201.75L49.8 201.9L48.8 197.55Z'),
 F(P.light,'M49.15 192.85L50.5 192.55L51.45 193.05L51.9 196.3L52.75 200.3L51.7 201.05L50.2 201.3L49.25 197.45Z'),
 F(P.ivory,'M51.2 201.35L52.85 200.8L54.2 202.15L55.1 204.25L54.2 205.05L52.8 205.1L51.15 204.25L49.95 202.7Z'),
 F(P.shade,'M50.3 202.7L51.5 201.8L52.8 201.35L53.6 202.05L52.3 201.95L51.3 202.6L51.15 203.25Z'),
 F(P.pink,'M53.8 205.55L55.2 204.7L55.25 205.85L54.3 207.1L53 207.4L52.55 206.75Z'),
 L('M49.55 195.5L51.8 196.05M51.65 195.2L49.65 196.75M49.85 197.05L52.1 197.6M51.95 196.75L50.05 198.3M50.25 198.7L52.45 199.25'),
 F(P.rose,'M50.3 194.5L48.25 192.8L47.35 192.95L47.2 193.9L48 194.65L50.15 195.05L52.1 193.55L53.15 193.85L53 195L52.05 195.5L50.35 195.05Z M49.45 194.15L48.05 193.5L47.95 193.9L48.7 194.35Z M51.25 194.6L52.55 194.25L52.4 194.85L51.6 195Z','fill-rule="evenodd"'),
 L('M50.2 194.8L49.3 195.8M50.5 194.95L52.8 196.15',P.rose),
 F(P.soft,'M49.95 194.45L50.6 194.65L50.85 195.15L50.3 195.4L49.9 195.05Z'),
].join('');

function range(s,name){const key=`<g data-component="${name}"`;const start=s.indexOf(key);if(start<0||s.indexOf(key,start+1)>=0)throw Error('Group '+name);const open=s.indexOf('>',start)+1;const rx=/<g\b[^>]*>|<\/g>/g;rx.lastIndex=start;let n=0,m;while(m=rx.exec(s)){n+=m[0].startsWith('</')?-1:1;if(!n)return{start,open,end:rx.lastIndex};}throw Error('Unclosed '+name);}
function replace(s,name,body){const r=range(s,name);return s.slice(0,r.open)+body+s.slice(r.end-4);}
function standard(s){for(const [name,marker,newPart]of[['minimax-r15-planted-fitted-sneaker','<path d="M65.5 213.58',planted],['minimax-r15-crossed-fitted-sneaker','<path d="M44.34 193.96',lifted]]){const r=range(s,name);const original=s.slice(r.open,r.end-4);const i=original.indexOf(marker);if(i<0)throw Error('Socks boundary');s=replace(s,name,original.slice(0,i)+`<g data-component="r28-panelled-trainer" data-authoring="original-geometric-fills-fixed-width">${newPart}</g>`);}return s;}

// Canonical original panel layouts fitted inside each retained physical shoe
// owner. The owner is inherited registration, never a new traced native path.
function compat(s,pose){
 for(const part of ['418','415']){
  const name=`minimax-physical-${part}-sneaker`,r=range(s,name),body=s.slice(r.open,r.end-4);
  const d=body.match(/<path d="([^"]+)"/)[1];const ns=d.match(/-?\d*\.?\d+/g).map(Number),xs=ns.filter((_,i)=>i%2===0),ys=ns.filter((_,i)=>i%2===1);
  const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
  const ax=((ns[0]+ns.at(-2))/2-x)/w*100,shift=ax-(part==='418'?50:35);
  const poly=(c,points,extra='')=>F(c,points.split('|').map((p,i)=>{const[a,b]=p.split(',').map(Number);return(i?'L':'M')+(a+shift*(1-b/100)).toFixed(3)+' '+b;}).join('')+'Z',extra);
  const seg=(pairs)=>pairs.map(p=>{const[a,b,c,d]=p;return `M${(a+shift*(1-b/100)).toFixed(3)} ${b}L${(c+shift*(1-d/100)).toFixed(3)} ${d}`;}).join('');
  const front=part==='418';const id=`${pose}-r28-${part}-owner`;
  const lines=front?[[36,25,62,38],[62,25,36,38],[37,43,63,55],[63,43,38,55],[39,59,64,69]]:[[26,24,49,35],[47,23,31,38],[33,41,56,52],[53,40,38,55],[40,58,64,69]];
  let panels=front?[
   poly(P.shade,'5,0|22,8|28,32|22,57|12,67|0,55'),
   poly(P.pink,'4,3|22,7|25,23|17,39|8,44|4,24'),
   poly(P.pink,'76,3|94,0|100,48|88,64|75,67|68,54|82,42'),
   poly(P.soft,'82,16|92,10|96,40|86,51|79,52|84,35'),
   poly(P.shade,'33,4|58,3|72,63|63,73|32,73|25,54'),
   poly(P.light,'36,5|55,5|66,61|60,68|35,69|30,53'),
   poly(P.shade,'8,65|27,58|52,62|77,65|92,75|94,84|80,89|17,87|6,77'),
   poly(P.ivory,'10,67|29,62|52,66|75,69|87,76|86,82|76,85|20,83|10,76'),
   poly(P.sole,'-5,81|20,87|58,89|85,85|105,76|105,101|-5,101'),
   poly(P.rubber,'-5,94|25,97|60,98|86,93|105,85|105,104|-5,104'),
   poly(P.pink,'27,87|47,87|59,96|57,103|29,102|23,96'),
  ]:[
   poly(P.shade,'0,0|23,8|27,41|32,57|52,71|42,78|16,62|4,47'),
   poly(P.pink,'0,1|19,5|22,28|14,43|3,38'),
   poly(P.pink,'21,30|35,44|43,55|56,52|52,67|63,66|65,53|73,62|80,77|62,84|40,71|25,57'),
   poly(P.soft,'26,38|36,48|43,61|51,58|48,65|40,65|30,53'),
   poly(P.shade,'26,3|46,4|58,37|68,61|64,73|49,73|35,54|27,31'),
   poly(P.light,'29,6|43,7|54,38|63,60|60,67|51,67|39,52|30,30'),
   poly(P.shade,'63,67|78,65|94,74|103,86|96,91|77,86|60,77'),
   poly(P.ivory,'66,69|79,69|92,77|98,84|94,86|78,82|65,76'),
   poly(P.sole,'-5,65|19,76|48,85|76,90|105,88|105,104|-5,104'),
   poly(P.rubber,'-5,82|18,88|49,96|76,99|105,96|105,106|-5,106'),
   poly(P.pink,'88,87|103,85|106,99|92,103|84,98'),
  ];
  // Bow wings are filled ribbon loops. Their small windows show the tongue.
  const bx=front?48:35,by=17;
  const bow=poly(P.rose,`${bx},${by}|${bx-23},${by-12}|${bx-29},${by-8}|${bx-24},${by+3}|${bx-12},${by+6}|${bx},${by+2}|${bx+19},${by-10}|${bx+28},${by-8}|${bx+27},${by+2}|${bx+13},${by+7}|${bx},${by+2}`);
  const glow=poly(P.soft,`${bx-3},${by-2}|${bx+3},${by-1}|${bx+5},${by+4}|${bx-2},${by+6}|${bx-5},${by+2}`);
  const absoluteLaces=lines.map(([a,b,c,e])=>`M${x+(a+shift*(1-b/100))*w/100} ${y+b*h/100}L${x+(c+shift*(1-e/100))*w/100} ${y+e*h/100}`).join('');
  const tails=poly(P.rose,`${bx-2},${by+2}|${bx-13},${by+20}|${bx-8},${by+23}|${bx+2},${by+4}`)+poly(P.pink,`${bx+2},${by+2}|${bx+17},${by+19}|${bx+21},${by+15}|${bx+5},${by+1}`);
  const bowParts=bow+poly(P.ivory,`${bx-19},${by-6}|${bx-23},${by-5}|${bx-20},${by}|${bx-9},${by+2}`)+poly(P.ivory,`${bx+10},${by+1}|${bx+22},${by-4}|${bx+20},${by+1}|${bx+15},${by+3}`)+tails+glow;
  const tf=`translate(${x} ${y}) scale(${w/100} ${h/100})`;
  s=replace(s,name,`<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${id})" data-component="r28-bound-panelled-trainer"><path d="${d}" fill="${P.ivory}"/><g transform="${tf}">${panels.join('')}</g>${L(absoluteLaces)}<g transform="${tf}">${bowParts}</g></g>`);
 }
 return s;
}
async function list(dir){let a=[];for(const e of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);a.push(...e.isDirectory()?await list(p):[p]);}return a;}
const rel=p=>path.relative(source,p).replaceAll(path.sep,'/');
const files=await list(source),live=new Map(await Promise.all(files.map(async p=>[rel(p),await fs.readFile(p)])));
const revise=process.argv.includes('--revise');let old;
await fs.mkdir(path.join(out,'baseline'),{recursive:true});
if(!revise){
 if(sha(live.get('character.svg'))!=='44d1c4e49cd1be2c4e0d37f30d7593e4346eb73a7f0ebc7a6fff32677a73d1ff')throw Error('Expected signed R27');
 old=live;await fs.writeFile(path.join(out,'before-hashes.json'),JSON.stringify(Object.fromEntries([...old].map(([f,b])=>[f,sha(b)])),null,2)+'\n');
}else{
 old=new Map(live);const hashes=JSON.parse(await fs.readFile(path.join(out,'before-hashes.json')));
 for(const [f,h]of Object.entries(hashes))if(sha(old.get(f))!==h)old.set(f,await fs.readFile(path.join(out,'baseline',f)));
 for(const [f,h]of Object.entries(hashes))if(sha(old.get(f))!==h)throw Error('Baseline changed '+f);
}
const manifest=JSON.parse(old.get('compatibility/manifest.json'));
const shoeFiles=['parts/shoes.svg',...Object.values(manifest.poses).map(p=>'compatibility/'+p.layers.shoes)];
if(shoeFiles.length!==13)throw Error('Expected thirteen shoes');
const planned=new Map();
for(const f of shoeFiles)planned.set(f,Buffer.from(f==='parts/shoes.svg'?standard(old.get(f).toString()):compat(old.get(f).toString(),f.split('/')[1])));
for(const p of Object.values(manifest.poses))p.hashes['layers.shoes']=sha(planned.get('compatibility/'+p.layers.shoes));
planned.set('compatibility/manifest.json',Buffer.from(JSON.stringify(manifest,null,2)+'\n'));
planned.set('character.svg',Buffer.from(wrap(order.map(k=>strip((planned.get('parts/'+k+'.svg')??old.get('parts/'+k+'.svg')).toString())).join(''))));
// Parse/render every planned shoe before mutating the author source.
for(const f of shoeFiles)await sharp(planned.get(f)).png().toBuffer();
for(const [f,b]of planned){if(!revise){await fs.mkdir(path.dirname(path.join(out,'baseline',f)),{recursive:true});await fs.writeFile(path.join(out,'baseline',f),old.get(f));}await fs.writeFile(path.join(source,f),b);}
await fs.writeFile(path.join(result,'character.svg'),planned.get('character.svg'));await fs.copyFile(path.join(source,'mannequin.svg'),path.join(result,'mannequin.svg'));
for(const [n,b]of [['before',old.get('character.svg')],['after',planned.get('character.svg')]]){
 const png=await sharp(b).flatten({background:bg}).png().toBuffer();await fs.writeFile(path.join(out,n+'-1x.png'),png);
 await sharp(b,{density:288}).flatten({background:bg}).png().toFile(path.join(out,n+'-4x.png'));
 await sharp(png).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(out,n+'-4x-nearest.png'));
 await sharp(b,{density:864}).extract({left:39*12,top:190*12,width:43*12,height:32*12}).flatten({background:bg}).png().toFile(path.join(out,n+'-shoes-12x.png'));
}
const tiles=[],feet=[];
for(const [id,p]of Object.entries(manifest.poses)){
 const b=Buffer.from(wrap(order.map(k=>strip((planned.get('compatibility/'+p.layers[k])??old.get('compatibility/'+p.layers[k])).toString())).join('')));
 await fs.writeFile(path.join(out,id+'.svg'),b);const n=+id.replace('native-body-','')-1;
 tiles.push({input:await sharp(b).flatten({background:bg}).png().toBuffer(),left:n%6*140,top:Math.floor(n/6)*226});
 feet.push({input:await sharp(b,{density:288}).extract({left:15*4,top:178*4,width:90*4,height:46*4}).flatten({background:bg}).png().toBuffer(),left:n%4*360,top:Math.floor(n/4)*184});
}
await sharp({create:{width:840,height:452,channels:4,background:bg}}).composite(tiles).png().toFile(path.join(out,'compatible-12-1x.png'));
await sharp({create:{width:1440,height:552,channels:4,background:bg}}).composite(feet).png().toFile(path.join(out,'compatible-feet-4x.png'));
let count=0;for(const p of Object.values(manifest.poses))for(const[k,fields]of[['layers',p.layers],['anatomy',p.anatomy]])for(const[n,f]of Object.entries(fields)){if(sha(await fs.readFile(path.join(source,'compatibility',f)))!==p.hashes[k+'.'+n])throw Error('Manifest '+f);count++;}
const now=new Map(await Promise.all(files.map(async p=>[rel(p),await fs.readFile(p)])));
const changed=[...old].filter(([f,b])=>!b.equals(now.get(f))).map(([f])=>f);
if(changed.length!==15||changed.some(f=>!planned.has(f)))throw Error('Unexpected source scope');
await fs.writeFile(path.join(out,'after-hashes.json'),JSON.stringify(Object.fromEntries([...now].map(([f,b])=>[f,sha(b)])),null,2)+'\n');
await fs.writeFile(path.join(out,'changed-hashes.json'),JSON.stringify(Object.fromEntries(changed.map(f=>[f,{before:sha(old.get(f)),after:sha(now.get(f))}])),null,2)+'\n');
const audit={round:'R28',internalRound:88,role:'minimax',baseline:'R27',beforeCharacterHash:sha(old.get('character.svg')),afterCharacterHash:sha(planned.get('character.svg')),sourceFiles:files.length,changedSourceFiles:changed,unchangedSourceFiles:files.length-changed.length,compatibilityPoses:12,manifestEntriesVerified:count,seed:'dfa92ac23f30ef0b133063a9baa2c64c663a2dfbda63e98e',sharedRuntimeWritten:false,samplingPerformed:false,scoringPerformed:false,nextRoundStarted:false};
await fs.writeFile(path.join(out,'verification.json'),JSON.stringify(audit,null,2)+'\n');console.log(JSON.stringify(audit,null,2));

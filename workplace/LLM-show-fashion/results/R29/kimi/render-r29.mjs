import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {order,strip,namespace,wrap} from '../../../tools/fashion-character.mjs';
const sharp=createRequire(path.resolve('workplace/LLM-show-classic/tools/.deps/package.json'))('sharp');
const base='workplace/LLM-show-fashion/ai-workspace/workspace/kimi/r06-standard';
const out='workplace/LLM-show-fashion/results/R29/kimi';
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function assemble(dir,omit=[],beforePose=null) {
  return wrap(order.filter(k=>!omit.includes(k)).map(k=>{
    let f=dir+'/parts/'+k+'.svg';
    if(beforePose&&k==='top') f=out+'/before-compatible/'+beforePose+'/'+k+'.svg';
    if(beforePose==='standard'&&k==='top') f=out+'/before-top.svg'; if(beforePose==='standard'&&k==='body') f=out+'/before-body.svg'; if(!fs.existsSync(f))f=base+'/parts/'+k+'.svg';
    const s=fs.readFileSync(f,'utf8');
    const ns=(s.match(/<svg\b[^>]*>/)?.[0].match(/\s+xmlns:[\w.-]+\s*=\s*(?:"[^"]*"|'[^']*')/g)||[]).join('');
    return '<g data-slot="'+k+'"'+ns+'>'+namespace(strip(s),'proof-'+k)+'</g>';
  }).join(''));
}
async function save(name,s) {
 fs.writeFileSync(out+'/'+name+'.svg',s);
 for(const sc of [1,4])await sharp(Buffer.from(s),{density:72*sc}).png().toFile(out+'/'+name+'-'+sc+'x.png');
}
async function panel(name,names,sc,cols=names.length,region=null) {
 const w=(region?.width||140)*sc,h=(region?.height||226)*sc,cells=[];
 for(const [i,n] of names.entries()) {
  let q=sharp(out+'/'+n+'-'+sc+'x.png');
  if(region)q=q.extract(Object.fromEntries(Object.entries(region).map(([k,v])=>[k,v*sc])));
  cells.push({input:await q.flatten({background:'#ece8f0'}).png().toBuffer(),left:(i%cols)*w,top:Math.floor(i/cols)*h});
 }
 await sharp({create:{width:cols*w,height:Math.ceil(names.length/cols)*h,channels:4,background:'#ece8f0'}}).composite(cells).png().toFile(out+'/'+name+'-'+sc+'x.png');
}
for(const name of ['character','top','body','mannequin','left-arm']) {
 const f=name==='character'||name==='mannequin'?base+'/'+name+'.svg':name==='left-arm'?base+'/anatomy-parts/left-arm.svg':base+'/parts/'+name+'.svg';
 await save('before-'+name,fs.readFileSync(out+'/before-'+name+'.svg','utf8'));
 await save('after-'+name,fs.readFileSync(f,'utf8'));
 for(const sc of [1,4])await panel(name+'-before-after',['before-'+name,'after-'+name],sc);
}
for(const [name,omit] of [['no-top',['top']],['no-top-no-prop',['top','prop']],['no-hands',['hands','fingers']],['no-prop',['prop']],['no-top-hands-prop',['top','hands','fingers','prop']]]) {
 await save('before-'+name,assemble(base,omit,'standard'));
 await save('after-'+name,assemble(base,omit));
 for(const sc of [1,4])await panel(name+'-before-after',['before-'+name,'after-'+name],sc);
}
for(const sc of [1,4]) {
 await panel('sleeves-before-after',['before-character','after-character'],sc,2,{left:34,top:80,width:68,height:46});
 await panel('top-sleeves-before-after',['before-top','after-top'],sc,2,{left:34,top:80,width:68,height:46});
 await panel('chest-before-after',['before-character','after-character'],sc,2,{left:53,top:53,width:31,height:29});
}
for(const state of ['before','after'])for(const name of ['body','mannequin','left-arm']) {
 await sharp(out+'/'+state+'-'+name+'.svg',{density:1152}).extract({left:38*16,top:78*16,width:22*16,height:29*16}).png().toFile(out+'/'+state+'-'+name+'-elbow-16x.png');
}
if(process.argv.includes('--standard-only')) { console.log('R29 final standard, body and removals rendered.'); process.exit(0); }
const poses=Object.keys(JSON.parse(fs.readFileSync(base+'/compatibility/manifest.json')).poses);
for(const id of poses)for(const before of [true,false])await save((before?'before-':'after-')+'compat-'+id,assemble(base+'/compatibility/'+id,[],before?id:null));
for(const sc of [1,4])for(const state of ['before','after']) {
 await panel(state+'-compatibility-12',poses.map(id=>state+'-compat-'+id),sc,6);
 for(let row=0;row<4;row++)await panel(state+'-compatibility-row-'+(row+1),poses.slice(row*3,row*3+3).map(id=>state+'-compat-'+id),sc,3);
}
for(const id of ['native-body-1','native-body-8']) {
 await save('after-'+id+'-no-top',assemble(base+'/compatibility/'+id,['top']));
 await save('after-'+id+'-no-prop',assemble(base+'/compatibility/'+id,['prop']));
 for(const sc of [1,4])await panel(id+'-preserved-contact',['before-compat-'+id,'after-compat-'+id,'after-'+id+'-no-top','after-'+id+'-no-prop'],sc,4);
}
for(const [label,f] of [['1017283-448','qq-show-fashion/fashion/previews/1017283-448.swf/1.png'],['1043303-430','qq-show-fashion/fashion/previews/1043303-430.swf/1.png'],['1018297','qq-show-fashion/fashion/thumbnails/1018297.gif']]) {
 await sharp(f).png().toFile(out+'/native-'+label+'-1x.png');const m=await sharp(f).metadata();
 await sharp(f).resize(m.width*4,m.height*4,{kernel:'nearest'}).png().toFile(out+'/native-'+label+'-4x.png');
}
const drawFile='workplace/LLM-show-fashion/results/archived/rounds/sessions/round-89.json',draw=JSON.parse(fs.readFileSync(drawFile));
fs.writeFileSync(out+'/native-evidence.json',JSON.stringify({seed:draw.seed,drawSha256:hash(fs.readFileSync(drawFile)),fixedFive:draw.contexts.map(c=>({id:c.id,sources:c.sources})),nearby:['1017283-448','1043303-430','1018297'],references:['standard.jpg','a-pose.png','body-standard.png','drawing-study/01-hair.png','drawing-study/02-garment-parts.png','drawing-study/03-dressing-sequence.png','drawing-study/04-accessories.png'].map(file=>({file:'ai-reference/kimi/'+file,sha256:hash(fs.readFileSync('ai-reference/kimi/'+file))}))},null,2)+'\n');
console.log('R29 before/after 1x/4x, independent body, removals, all 12 adapters rendered.');

import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {characters,wrap} from './fashion-character.mjs';

// Authoring contact sheets: render the actual vectors, never enlarge a raster.
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const repo=path.dirname(root);
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const beforeArg=process.argv.find(a=>a.startsWith('--comparison-baseline='));
const baseline=beforeArg?path.resolve(root,beforeArg.slice('--comparison-baseline='.length)):null;
const studyArg=process.argv.find(a=>a.startsWith('--swf-study-root='));
const studyRoot=studyArg?path.resolve(root,studyArg.slice('--swf-study-root='.length)):null;
const out=path.join(root,'ai-workspace/previews');
await fs.mkdir(out,{recursive:true});
const label=(s,w)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="26"><text x="${w/2}" y="18" text-anchor="middle" font-family="Arial" font-size="13" fill="#51465c">${s}</text></svg>`);
const crop=async(file,[x,y,w,h],scale=5)=>sharp(file,{density:72*scale}).extract({left:x*scale,top:y*scale,width:w*scale,height:h*scale}).png().toBuffer();
const sheet=async(name,width,height,items)=>sharp({create:{width,height,channels:4,background:'#eeebf1'}}).composite(items).png().toFile(path.join(out,name));

const sources=[
  ['1014731-482','HAIR / FINE FIBRES',[35,10,70,90]],
  ['1026879-482','HAIR / CURVED LOCKS',[35,10,70,90]],
  ['1000017-448','SKIN / WRIST &amp; FINGERS',[35,45,70,90]],
  ['1023350-421','POSE / SHOULDER &amp; PALM',[20,45,105,90]],
  ['1001072-442','CLOTH / EDGE &amp; FOLDS',[35,45,70,90]],
  ['1016979-421','CLOTH / LOCAL SURFACES',[35,70,70,90]],
];
const sourceItems=[];
for(let i=0;i<sources.length;i++){
  const [id,title,rect]=sources[i];
  const source=studyRoot?path.join(studyRoot,id,'1.svg'):path.join(repo,'../qq-show-fashion/fashion/extracted',id+'.swf/frames/1.svg');
  sourceItems.push({input:label(id,350),left:i*370+10,top:8},{input:label(title,350),left:i*370+10,top:34},
    {input:await sharp(await crop(source,rect,4)).resize(350,450,{fit:'contain',background:'#eeebf1'}).png().toBuffer(),left:i*370+10,top:70});
}
await sheet('swf-brushwork-reference.png',sources.length*370,540,sourceItems);

const bodyItems=[];
for(let i=0;i<characters.length;i++)for(const [row,family] of ['ai-workspace/drafts/assets','ai-workspace/drafts/standing'].entries()){
  const c=characters[i];
  const svg=path.join(root,family,c.id,'parts/body.svg');
  bodyItems.push({input:label(c.name+(row?' / STANDING BODY':' / POSED BODY'),290),left:i*300,top:row*520+6},
    {input:await sharp(svg,{density:144}).png().toBuffer(),left:i*300+5,top:row*520+38});
}
await sheet('authored-body-components.png',2100,1040,bodyItems);

if(baseline){
  const head=[],hands=[],hair=[],whole=[];
  for(let i=0;i<characters.length;i++){
    const c=characters[i],x=i*300;
    const files=[path.join(baseline,'ai-workspace/drafts/assets',c.id,'character.svg'),path.join(root,'ai-workspace/drafts/assets',c.id,'character.svg')];
    for(let row=0;row<2;row++){
      const title=c.name+(row?' / CURRENT':' / BEFORE THIS PASS');
      head.push({input:label(title,290),left:x,top:row*400+6},{input:await crop(files[row],[43,14,57,70],5),left:x,top:row*400+38});
      hands.push({input:label(title,290),left:x,top:row*460+6},{input:await sharp(await crop(files[row],[12,52,126,99],4)).resize(290,400,{fit:'contain',background:'#eeebf1'}).png().toBuffer(),left:x,top:row*460+38});
      whole.push({input:label(title,290),left:x,top:row*520+6},{input:await sharp(files[row],{density:144}).png().toBuffer(),left:x+5,top:row*520+38});
      const svg=await fs.readFile(files[row],'utf8');
      const take=key=>{
        const marker=`<g id="layer-${key}">`,start=svg.indexOf(marker);
        if(start<0)throw new Error(`Missing ${key}: ${files[row]}`);
        let depth=1,end=start+marker.length;
        for(const m of svg.slice(end).matchAll(/<\/?g\b[^>]*>/g)){
          depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;
          if(depth===0){end+=m.index+m[0].length;break;}
        }
        if(depth)throw new Error(`Unclosed ${key}`);
        return svg.slice(start,end);
      };
      const hairSvg=wrap(take('back-hair')+take('front-hair'));
      hair.push({input:label(title,290),left:x,top:row*520+6},{input:await sharp(Buffer.from(hairSvg),{density:144}).png().toBuffer(),left:x+5,top:row*520+38});
    }
  }
  await sheet('anatomy-head-before-after.png',2100,800,head);
  await sheet('anatomy-hands-before-after.png',2100,920,hands);
  await sheet('hair-components-before-after.png',2100,1040,hair);
  await sheet('hair-silhouette-before-after.png',2100,1040,whole);
}
console.log(JSON.stringify({output:out,originalSwfStudies:sources.map(s=>s[0]),comparisonBaseline:baseline},null,2));

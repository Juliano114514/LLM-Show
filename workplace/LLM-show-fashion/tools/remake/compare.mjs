import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {characters,readBase,namespace,strip,wrap} from '../fashion-character.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),repo=path.dirname(root),out=path.join(root,'ai-workspace/workspace');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const base=await readBase(repo),S=6;
const title=(s,w=840)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="32"><text x="${w/2}" y="22" font-family="Arial" font-size="15" text-anchor="middle" fill="#504354">${s}</text></svg>`);
const originalBody=base['436']+base['406'];
const sourceHead=base['402']+base['450']+base['451']+base['465']+base['469']+base['473']+base['482'];
const original=wrap(originalBody+base['448']+sourceHead);
const source=async id=>namespace(strip(await fs.readFile(path.join(repo,`qq-show-fashion/fashion/extracted/${id}.swf/frames/1.svg`),'utf8')),id);
const render=svg=>sharp(Buffer.from(svg),{density:72*S}).png().toBuffer();
const sheet=async(name,width,height,items)=>sharp({create:{width,height,channels:4,background:'#eeeaf2'}}).composite(items).png().toFile(path.join(out,name));
await fs.mkdir(out,{recursive:true});
await fs.writeFile(path.join(out,'default-reference.svg'),original);
const samples=[['DEFAULT',''],['COTTON / OPEN PALM','1023350-421'],['BENT ARM / SHIFTED HIPS','1023351-421'],['RAISED ARM / NARROW STANCE','1023352-421'],['ASYMMETRIC LEGS','1016674-421'],['BODICE / FOLDS','1001072-442'],['LAYERED HEM','1017839-421'],['PRINT / RETURN EDGES','1016979-421']];
const sampleBuffers=[];
for(const [label,id] of samples){
  // Clothing/pose samples are explicitly original full frames plus only the default
  // head. No default limbs are superimposed on the alternate authored body.
  sampleBuffers.push(await render(id?wrap(await source(id)+sourceHead):original));
}
const smallSamples=await Promise.all(sampleBuffers.map(input=>sharp(input).resize(420,678).png().toBuffer()));
await sheet('original-fashion-lineup.png',8*420,730,smallSamples.flatMap((input,i)=>[{input,left:i*420,top:42},{input:title(samples[i][0],420),left:i*420,top:5}]));
const rows=[60,65,68,72,76,80,84,88,92,96,100,104,108,112];
async function profiles(inner){
  const {data,info}=await sharp(Buffer.from(wrap(inner)),{density:576}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const atY=y=>{const xs=[];for(let x=0;x<info.width;x++)if(data[(Math.round(y*8)*info.width+x)*4+3]>=128)xs.push(x/8);return xs.length?{y,left:xs[0],right:xs.at(-1),span:xs.at(-1)-xs[0]+.125}:null;};
  return {rows:rows.map(atY),waistMinimum:Array.from({length:21},(_,i)=>atY(80+i)).filter(Boolean).sort((a,b)=>a.span-b.span)[0]};
}
const originalProfile=await profiles(originalBody);
await fs.writeFile(path.join(out,'research/default-profile.json'),JSON.stringify({method:'Rerender original 436+406 at 8x; alpha>=128; outer horizontal span, including the stroke. Source is in its default pose. A different limb projection is not a width error.',...originalProfile},null,2)+'\n');
if(process.argv.includes('--sources-only'))process.exit(0);
const ids=process.argv.slice(2).filter(x=>!x.startsWith('--'));
for(const c of characters.filter(c=>!ids.length||ids.includes(c.id))){
  const dir=path.join(out,c.id);
  try{await fs.access(path.join(dir,'mannequin.svg'));}catch{continue;}
  const mannequin=await fs.readFile(path.join(dir,'mannequin.svg'),'utf8');
  const finished=await fs.readFile(path.join(dir,'character.svg'),'utf8');
  const body=(await Promise.all(['rear-leg','front-leg','torso','neck'].map(async key=>namespace(strip(await fs.readFile(path.join(dir,'anatomy-parts',key+'.svg'),'utf8')),c.id+'-profile-'+key)))).join('');
  const currentProfile=await profiles(body);
  const measurements=currentProfile.rows.map((row,i)=>row?{...row,default:originalProfile.rows[i],spanDifferencePct:100*(row.span/originalProfile.rows[i].span-1)}:null);
  await fs.writeFile(path.join(dir,'proportion-comparison.json'),JSON.stringify({method:'8x alpha>=128 outer horizontal spans. Thorax/waist slices are directly useful for matching the default. Hip/leg slices depend on leg spread, pelvis rotation, foreshortening and perspective; numeric deviations are inspection flags, not an automatic art score.',waist:{default:originalProfile.waistMinimum,current:currentProfile.waistMinimum},rows:measurements},null,2)+'\n');
  const defaultSvg=original,mainBuffers=[await render(defaultSvg),await render(mannequin),await render(finished)];
  await sheet(c.id+'/same-scale.png',2520,1425,mainBuffers.flatMap((input,i)=>[{input,left:i*840,top:48},{input:title(['ORIGINAL FASHION','CUSTOM MANNEQUIN','DRESSED CHARACTER'][i]),left:i*840,top:5}]));
  await sheet(c.id+'/body-only-same-scale.png',1680,1120,[{input:title('DEFAULT / BODY ONLY'),left:0,top:0},{input:title(c.name+' / BODY ONLY'),left:840,top:0},...await Promise.all(mainBuffers.slice(0,2).map(async(input,i)=>({input:await sharp(input).extract({left:0,top:50*S,width:840,height:176*S}).png().toBuffer(),left:i*840,top:42}))) ]);
  const withPose=[smallSamples[0],smallSamples[1],smallSamples[2],smallSamples[3],await sharp(Buffer.from(mannequin),{density:216}).png().toBuffer(),await sharp(Buffer.from(finished),{density:216}).png().toBuffer()];
  await sheet(c.id+'/fashion-context.png',2520,730,withPose.flatMap((input,i)=>[{input,left:i*420,top:42},{input:title(['DEFAULT','OPEN PALM / RUFFLED DRESS','HIP SHIFT / DRESS &amp; BOOTS','BENT ARM / NARROW LEGS','CUSTOM MANNEQUIN',c.name+' / COSTUME'][i],420),left:i*420,top:5}]));
  const crops=[['SHOULDER / THORAX',[43,48,54,42]],['WAIST / PELVIS',[42,80,58,43]],['KNEE / CALF',[22,129,74,61]],['ANKLE / FOOT',[18,188,82,36]]];
  const panels=[];
  for(let row=0;row<crops.length;row++){
    const [label,[x,y,w,h]]=crops[row];
    for(let col=0;col<2;col++){
      const input=await sharp(mainBuffers[col]).extract({left:x*S,top:y*S,width:w*S,height:h*S}).png().toBuffer();
      panels.push({input:title((col?'CUSTOM / ':'DEFAULT / ')+label,550),left:col*580,top:row*405+4},{input,left:col*580+Math.floor((550-w*S)/2),top:row*405+38});
    }
  }
  await sheet(c.id+'/anatomy-details.png',1160,1620,panels);
  const rawOutfit=[['1001072-442',[40,52,60,50]],['1016979-421',[38,70,66,80]],['1014731-482',[40,12,62,70]],['1005959-415',[30,175,75,45]]];
  const swfDetails=[];
  for(let i=0;i<rawOutfit.length;i++){
    const [id,[x,y,w,h]]=rawOutfit[i];
    const sourcePng=await render(wrap(await source(id)));
    swfDetails.push({input:await sharp(sourcePng).extract({left:x*S,top:y*S,width:w*S,height:h*S}).png().toBuffer(),left:i*510+15,top:42},{input:title(id+' / ORIGINAL SVG',510),left:i*510,top:5});
  }
  await sheet(c.id+'/original-material-details.png',2040,540,swfDetails);
  console.log(JSON.stringify({id:c.id,waist:currentProfile.waistMinimum,comparisons:['same-scale','fashion-context','anatomy-details','original-material-details']}));
}

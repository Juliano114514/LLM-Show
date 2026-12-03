// Execute the independently authored normal-sampling method on author previews.
// This is artifact measurement, not a new independent aesthetic score.
import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {sharp} from './pixel-svg.mjs';
import {doc} from './classic-remake-kit.mjs';

const directory=fileURLToPath(new URL('../ai-workspace/previews/classic/remake/',import.meta.url));
const ids=process.argv.slice(2).length?process.argv.slice(2):['gpt','deepseek','claude','grok','qwen','gemini','glm'];
const render=async markup=>sharp(Buffer.from(doc(markup))).ensureAlpha().raw().toBuffer();
const original=await sharp(fileURLToPath(new URL('../../../qq-show-classic/top/default.gif',import.meta.url))).ensureAlpha().raw().toBuffer();
const mask=Buffer.from(original);
for(let i=0;i<mask.length;i+=4)if(!(mask[i]>130&&mask[i]-mask[i+1]>12&&mask[i+1]-mask[i+2]>12))mask[i+3]=0;

function at(data,x,y){
  const left=Math.floor(x),top=Math.floor(y),fx=x-left,fy=y-top;
  let alpha=0;
  for(let oy=0;oy<2;oy++)for(let ox=0;ox<2;ox++){
    const xx=left+ox,yy=top+oy;
    if(xx>=0&&xx<140&&yy>=0&&yy<226)alpha+=data[(yy*140+xx)*4+3]*(ox?fx:1-fx)*(oy?fy:1-fy);
  }
  return alpha;
}
function width(data,center,tangent){
  const length=Math.hypot(...tangent),normal=[-tangent[1]/length,tangent[0]/length];
  const runs=[];let start=null;
  for(let i=-400;i<=400;i++){
    const offset=i*.025,on=at(data,center[0]+normal[0]*offset,center[1]+normal[1]*offset)>128;
    if(on&&start===null)start=offset;
    if(!on&&start!==null){runs.push({lo:start,hi:offset-.025});start=null;}
  }
  const run=runs.sort((a,b)=>Math.abs((a.lo+a.hi)/2)-Math.abs((b.lo+b.hi)/2))[0];
  return run?Number((run.hi-run.lo+.025).toFixed(3)):null;
}
const baseline={upper:{center:[56,104],tangent:[-1,12]},forearm:{center:[48,119],tangent:[-11,10]}};
for(const spec of Object.values(baseline))spec.width=width(mask,spec.center,spec.tangent);
const report={executedBy:'root',scope:'Authoring components only; runtime remains separately frozen. Not an aesthetic score or whole-body percentage guarantee.',method:'Independent native 140x226 rendering, bilinear alpha >128, 0.025px normal samples; closest interval to manually selected centerline.',baseline,characters:[],limitations:['Sampling increments do not create subpixel anatomical certainty. Native raster and choice of cut location are material uncertainty.','Representative points are diagnostic, not a whole-body error bound.','If a future revision changes component nesting or inherited render styles, update isolation to preserve the actual final rendering context before accepting results.','Initial three sample points were independently positioned in the first review. Later four currently use explicit author-supplied maps pending visual confirmation of centerline homology; their numbers alone are not acceptance.']};
for(const id of ids){
  if(!['gpt','deepseek','claude','grok','qwen','gemini','glm'].includes(id))throw new Error(`No independently reviewed component map for ${id}`);
  const {remake}=await import(new URL(`./classic-remake/${id}.mjs`,import.meta.url));
  let parts,samples;
  if(id==='gpt'){
    const extract=key=>{
      const found=new RegExp('<g id="gpt-'+key+'">([\\s\\S]*?)</g>').exec(remake.body);
      if(!found)throw new Error(`GPT component changed: ${key}`);
      return found[1];
    };
    parts={upper:await render(extract('upper-arms')),lf:await render(extract('left-forearm')),rf:await render(extract('right-forearm'))};
    samples=[['leftUpper','upper',[54.5,105],[-6,22],'upper'],['rightUpper','upper',[85.3,106.5],[10,23],'upper'],['leftForearm','lf',[56.4,111.4],[11,-14],'forearm'],['rightForearm','rf',[99,114],[16,-9],'forearm']];
  }
  if(id==='deepseek'){
    parts={left:await render(remake.calibrationParts.leftArm),right:await render(remake.calibrationParts.rightArm)};
    samples=[['leftUpper','left',[53,108],[-7,20],'upper'],['rightUpper','right',[86.5,106.5],[11,21],'upper'],['leftForearm','left',[47.4,127],[-5,19],'forearm'],['rightForearm','right',[98.5,113.5],[12,-10],'forearm']];
  }
  if(id==='claude'){
    parts={right:await render(remake.calibration.rightArm),lu:await render(remake.calibration.leftUpperArm),lf:await render(remake.calibration.leftForearm)};
    samples=[['leftUpper','lu',[55,104],[-9.5,20.5],'upper'],['rightUpper','right',[84,106.5],[6.9,20],'upper'],['leftForearm','lf',[55.8,113.2],[10.1,-7.4],'forearm'],['rightForearm','right',[87.5,125],[.3,16],'forearm']];
  }
  if(['grok','qwen','gemini','glm'].includes(id)){
    if(!remake.calibrationParts||!remake.calibrationSamples)throw new Error('Missing role component isolation or sample points: '+id);
    parts=Object.fromEntries(await Promise.all(Object.entries(remake.calibrationParts).map(async([key,markup])=>[key,await render(markup)])));
    samples=remake.calibrationSamples.map(spec=>Array.isArray(spec)?spec:[spec.part,spec.part,spec.center,spec.tangent,spec.baseline]);
    for(const [,key]of samples)if(!parts[key])throw new Error('Missing isolated part: '+id+'/'+key);
  }
  report.characters.push({id,bodyMarkupSha256:createHash('sha256').update(remake.body).digest('hex'),samples:samples.map(([part,key,center,tangent,b])=>{
    const measured=width(parts[key],center,tangent),reference=baseline[b].width;
    return{part,center,tangent,width:measured,baseline:reference,differencePercent:Number((100*(measured-reference)/reference).toFixed(2))};
  })});
}
await fs.writeFile(directory+'author-arm-measurements.json',JSON.stringify(report,null,2));
console.log(JSON.stringify({baseline:report.baseline,characters:report.characters.map(c=>({id:c.id,maximumRepresentativeDifferencePercent:Math.max(...c.samples.map(s=>Math.abs(s.differencePercent)))})),allRepresentativeSamplesWithinFivePercent:report.characters.every(c=>c.samples.every(s=>Math.abs(s.differencePercent)<=5))}));

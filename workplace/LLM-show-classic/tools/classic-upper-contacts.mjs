// C: source-specific, authored upper-hem contact. No automatic shadow painter.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {sharp} from './pixel-svg.mjs';
import {upperContactInputs,contactInputKey,NATIVE_BOTTOM_TOP_POLICY,UPPER_CONTACT_ALGORITHM_VERSION} from '../../frontend/classic/src/classic-compatibility.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const hash=b=>createHash('sha256').update(b).digest('hex');
const asset=src=>fs.readFile(src.startsWith('/@fs/')?src.slice(5):path.join(root,'ai-workspace/runtime',src));
const raw=png=>sharp(png).ensureAlpha().raw().toBuffer();
const colour=(b,p)=>'#'+b.subarray(p,p+3).toString('hex');
export async function renderNativeBottomTopContacts({topBodyPng,authored={},nativeReview}){
  const active=Object.entries(authored).filter(([,entry])=>entry.enabled===true&&!entry.placeholder);
  if(!active.length)return {};
  nativeReview??=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/runtime/assets-classic/native-review.json'),'utf8'));
  const topRaw=await raw(topBodyPng),output={};
  for(const[sourceKey,record]of active){
    const native=nativeReview.items.find(i=>i.slot==='bottom'&&i.nativePartition?.sourceKey===sourceKey)?.nativePartition;
    if(!native)throw Error('Unknown native lower source '+sourceKey);
    const inputs=upperContactInputs(hash(topBodyPng),native),inputKey=contactInputKey(inputs),inputDigest=hash(Buffer.from(inputKey));
    if(contactInputKey(record.inputs)!==inputKey||record.inputDigest!==inputDigest)throw Error(sourceKey+': stale top/native fingerprints');
    const original=await sharp(path.resolve(root,'../..',native.source),{animated:false,page:0,pages:1}).ensureAlpha().raw().toBuffer();
    if(hash(original)!==native.sourceRawHash)throw Error(sourceKey+': native raw source mismatch');
    const visible=await asset(native.visibleBottom.src);
    if(hash(visible)!==native.visibleBottom.artworkHash)throw Error(sourceKey+': native bottom PNG mismatch');
    const markup=record.contactSvg;
    if(typeof markup!=='string'||/<(?:image|script|foreignObject|filter|fe\w+)\b|(?:href|src)\s*=|\b(?:undefined|NaN|Infinity)\b/i.test(markup))throw Error(sourceKey+': use authored local SVG paths only');
    const regions=record.regions,distance=record.maxDistance??4;
    if(!Array.isArray(regions)||!regions.length||regions.length>4||regions.some(r=>!Array.isArray(r)||r.length!==4||r.some(v=>!Number.isInteger(v))||r[0]<0||r[1]<104||r[2]<1||r[2]>32||r[3]<1||r[3]>8||r[0]+r[2]>140||r[1]+r[3]>160)||regions.reduce((n,r)=>n+r[2]*r[3],0)>256)throw Error(sourceKey+': declare 1..4 local hem rectangles, <=256 area');
    if(!Number.isInteger(distance)||distance<1||distance>4)throw Error(sourceKey+': maxDistance must be 1..4');
    const donors=new Set();for(const b of[topRaw,original])for(let p=0;p<b.length;p+=4)if(b[p+3]===255)donors.add(colour(b,p));
    const palette=(record.palette||[]).map(c=>String(c).toLowerCase());
    if(!palette.length||palette.length>6||new Set(palette).size!==palette.length||palette.some(c=>!/^#[a-f0-9]{6}$/.test(c)||!donors.has(c)))throw Error(sourceKey+': choose <=6 exact current top/native colours');
    const design=markup.trim().startsWith('<svg')?markup:`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" shape-rendering="crispEdges">${markup}</svg>`;
    const png=await sharp(Buffer.from(design)).png().toBuffer(),info=await sharp(png).metadata();
    if(info.width!==140||info.height!==226)throw Error(sourceKey+': contact must retain 140x226 coordinates');
    const pixelsRaw=await raw(png),occupied=(b,x,y)=>x>=0&&x<140&&y>=0&&y<226&&b[(y*140+x)*4+3]>=128;
    const near=(b,x,y,r)=>{for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(occupied(b,x+dx,y+dy))return true;return false;};
    let pixels=0,maxRun=0;
    for(let y=0;y<226;y++){let run=0,last=null;for(let x=0;x<140;x++){
      const p=(y*140+x)*4;if(!pixelsRaw[p+3]){run=0;last=null;continue;}pixels++;
      if(!regions.some(([a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h)||!near(topRaw,x,y,distance)||!near(original,x,y,1))throw Error(sourceKey+': hem contact lies outside current top/native joint');
      const c=colour(pixelsRaw,p);if(!palette.includes(c))throw Error(sourceKey+': raster introduced undeclared colour');
      run=c===last?run+1:1;last=c;maxRun=Math.max(maxRun,run);
    }}
    if(!pixels||pixels>96||maxRun>8)throw Error(sourceKey+': use nonempty local clusters <=96 pixels, no long colour band');
    output[sourceKey]={png,design,metadata:{enabled:true,placeholder:false,authoringStatus:'authored-top-contact-candidate',compatibilityPolicy:NATIVE_BOTTOM_TOP_POLICY,algorithmVersion:UPPER_CONTACT_ALGORITHM_VERSION,inputs,inputKey,inputDigest,z:49,generatedInterface:true,pixels,palette,regions,maxDistance:distance,maxIdenticalColorRun:maxRun,author:record.author||'role profile author',authoredContactSvgHash:hash(Buffer.from(design)),artworkHash:hash(png),donorSource:native.source,reviewStatus:'pending independent AI top fusion review; never native100'}};
  }
  return output;
}

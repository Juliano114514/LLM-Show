import {fileURLToPath} from 'node:url';
import {sharp,toPixelSvg} from './pixel-svg.mjs';

// The default face really exists; a default nude torso does not. Preserve the
// actual face/ear/chin outline and its two-pixel pigment rim for new features.
export async function defaultHeadPlane(){
  const {data,info}=await sharp(fileURLToPath(new URL('../../../qq-show-classic/makeup/default.png',import.meta.url))).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const pixels=Buffer.from(data),at=(x,y)=>(y*140+x)*4;
  for(let y=55;y<=84;y++){
    const xs=[];for(let x=45;x<95;x++)if(data[at(x,y)+3]>128)xs.push(x);
    if(!xs.length)continue;
    for(let x=xs[0]+2;x<=xs.at(-1)-2;x++){
      const i=at(x,y);if(data[i+3]!==255)continue;
      const t=Math.min(1,Math.abs(x-69.5)/17),shade=Math.max(0,(y-76)/10);
      const center=[253,231,207],edge=[251,218,187];
      for(let c=0;c<3;c++)pixels[i+c]=Math.round(center[c]*(1-t*.62)+edge[c]*t*.62-shade*(c===0?0:c===1?2:4));
    }
  }
  const svg=await toPixelSvg(await sharp(pixels,{raw:info}).png().toBuffer(),{title:'Actual default skin outline; internal expression cleared'});
  return svg.replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,'');
}

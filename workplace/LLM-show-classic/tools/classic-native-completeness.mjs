// Source-alpha connectivity guard for native draws, never an aesthetic score.
import {sharp} from './pixel-svg.mjs';
export async function nativeCompleteness(items,partitions,artifactPath){
  const tops=items.filter(i=>i.slot==='top'),rows=[];
  const lowerRaw=new Map(await Promise.all(partitions.map(async p=>[p.sourceKey,await sharp(await artifactPath(p.originalFullSrc)).ensureAlpha().raw().toBuffer()])));
  for(const top of tops){
    const raw=await sharp(await artifactPath(top.src)).ensureAlpha().raw().toBuffer();
    for(const lower of partitions){
      const b=lowerRaw.get(lower.sourceKey);let largestGap=0,gap=0;
      for(let y=100;y<=136;y++){
        let occupied=0;for(let x=62;x<=77;x++)if(raw[(y*140+x)*4+3]>128||b[(y*140+x)*4+3]>128)occupied++;
        gap=occupied>=3?0:gap+1;largestGap=Math.max(gap,largestGap);
      }
      rows.push({top:top.id,bottom:lower.bottom,legs:lower.legs,sourceKey:lower.sourceKey,largestEmptyTorsoRowRun:largestGap,eligible:largestGap===0});
    }
  }
  const allowed=rows.filter(r=>r.eligible);
  if(tops.some(t=>!allowed.some(r=>r.top===t.id))||partitions.some(p=>!allowed.some(r=>r.bottom===p.bottom)))throw Error('A native source has no complete torso context; source QC required');
  return {id:'native-complete-torso-v1',coupledSlots:['top','bottom','legs'],method:'At SVG pixel-array x62..77 / y100..136, alpha>128 from original top + complete original lower must occupy >=3 pixels per row. No painted support. No AI inputs or scores.',scope:'Central torso continuity only; not a whole-body or aesthetic proof. Independent visual QC remains required.',rows,pairsChecked:rows.length,eligiblePairs:allowed.length,baselineScore:100};
}

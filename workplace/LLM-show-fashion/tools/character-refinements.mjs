import fs from 'node:fs/promises';
import {order} from './fashion-character.mjs';
import {finishBalance,balanceChanges} from './characters/sculpted/balance-details.mjs';

export async function refineCharacter(id,context,{required=false}={}){
  const file=new URL(`./characters/${id}.mjs`,import.meta.url);
  try{await fs.access(file);}catch(error){
    if(error.code!=='ENOENT'||required)throw error;
    return {pieces:context.pieces,metadata:null,changedLayers:[]};
  }
  const module=await import(file.href);
  if(module.refinement?.id!==id||typeof module.refine!=='function')throw new Error(`Invalid refinement module: ${id}`);
  if(!Array.isArray(module.refinement.sources)||!module.refinement.sources.every(s=>typeof s==='string')||!Array.isArray(module.refinement.changes)||!module.refinement.changes.length)throw new Error(`Missing source/change record: ${id}`);
  const before={...context.pieces};
  const refined=await module.refine({...context,pieces:{...before},t:{...context.t},base:{...context.base}});
  const sculpt=await import(new URL(`./characters/sculpted/${id}.mjs`,import.meta.url).href);
  const pieces=finishBalance(id,sculpt.finish(refined,context.variant),context.variant);
  // Each character now supplies a newly authored neck, torso and limbs.
  // The source mannequin is a reference, never a clipped body underneath it.
  for(const key of order)if(typeof pieces[key]!=='string')throw new Error(`Missing SVG layer ${id}/${key}`);
  if(/<use\b|base-(?:406|436|448)(?:-|\b)/i.test(pieces.body))throw new Error(`Body must be independently authored, without mannequin drawings: ${id}/${context.variant}`);
  if(pieces.face!==before.face)throw new Error(`Original fashion face layer must remain intact: ${id}`);
  const changedLayers=order.filter(key=>pieces[key]!==before[key]);
  if(required&&!changedLayers.length)throw new Error(`No authored refinement for ${id}/${context.variant}`);
  return {pieces,metadata:{...module.refinement,revision:'illustration-fashion-balance-5',currentPassChanges:balanceChanges[id],changes:[...module.refinement.changes,...sculpt.changes,...balanceChanges[id]],authoredBody:true,bodyMethod:'New Bezier neck, trunk and limbs; no source mannequin drawing or use'},changedLayers};
}

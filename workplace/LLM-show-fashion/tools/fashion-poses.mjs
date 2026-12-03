import {pose as pearlOceanAmber} from './poses/pearl-ocean-amber.mjs';
import {pose as goldAzure} from './poses/gold-azure.mjs';
import {pose as starSleep} from './poses/star-sleep.mjs';
import {applyPoseFlow} from './poses/pose-flow.mjs';
const tilt=(markup,angle)=>`<g transform="rotate(${angle} 70 51)">${markup}</g>`;
export function applyStandardPose(id,context){
  const overrides=[pearlOceanAmber,goldAzure,starSleep].map(make=>make(id,context)).find(value=>value&&(value.body||value.top));
  if(!overrides)throw new Error(`Missing standard pose for ${id}`);
  const {poseName,headAngle=0}=overrides;
  const layers=Object.fromEntries(Object.entries(overrides).filter(([key,value])=>key in context.pieces&&typeof value==='string'));
  const pieces=applyPoseFlow(id,{...context.pieces,...layers},context.pieces);
  if(headAngle)for(const key of ['face','features','front-hair','headwear'])pieces[key]=tilt(pieces[key],headAngle);
  return {pieces,name:poseName||id,headAngle,anchors:overrides.metadata?.anchors};
}

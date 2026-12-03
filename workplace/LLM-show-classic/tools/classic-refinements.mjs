import {refinement as gpt} from './classic-refinements/gpt.mjs';
import {refinement as deepseek} from './classic-refinements/deepseek.mjs';
import {refinement as claude} from './classic-refinements/claude.mjs';
import {refinement as grok} from './classic-refinements/grok.mjs';
import {refinement as qwen} from './classic-refinements/qwen.mjs';
import {refinement as gemini} from './classic-refinements/gemini.mjs';
import {refinement as glm} from './classic-refinements/glm.mjs';
import {replaceFringe} from './classic-refinement-kit.mjs';

export const CLASSIC_REFINEMENTS = [gpt,deepseek,claude,grok,qwen,gemini,glm];
const byId=new Map(CLASSIC_REFINEMENTS.map(profile=>[profile.id,profile]));
export function refineClassicDesign(id,slot,svg,poseId) {
  const profile=byId.get(id);
  const refined=profile?.refine({slot,svg,poseId}) ?? svg;
  return slot==='hair-front'&&profile?.fringe
    ? replaceFringe(refined,profile.fringe(),`${id}-v4-fringe`,profile.fringeRegion)
    : refined;
}
export function refineClassicPose(pose) {
  return {...pose,...byId.get(pose.id)?.pose};
}

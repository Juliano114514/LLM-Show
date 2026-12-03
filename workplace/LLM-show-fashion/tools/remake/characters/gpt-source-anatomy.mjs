import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {namespace,strip} from '../../fashion-character.mjs';
import {path as paint,line,group as layer} from '../../fashion-brushwork.mjs';
import {gptCollarPose} from './gpt-collar-pose.mjs';
import {gptNeckShoulderSource,gptPresentingRootSelector,gptShoulderRoot,gptShoulderRootProvenance} from './gpt-shoulder-root.mjs';
import {gptOfferingWristTransform,gptStandardLoad} from './gpt-standard-load.mjs';

const group=(id,s,transform='')=>`<g data-component="gpt-source-faithful-${id}"${transform?` transform="${transform}"`:''}>${s}</g>`;
function crop(name,inner,d){return group(name,`<defs><clipPath id="gpt-source-${name}-region"><path d="${d}"/></clipPath></defs><g clip-path="url(#gpt-source-${name}-region)">${namespace(inner,'gpt-source-'+name)}</g>`);}
export const gptNativeArmTransforms={
 right:'translate(137 4) scale(-1 1)'
};

function presentingForearm(){
 // The cut into the borrowed upper arm is open, as is the distal join
 // under the palm. Both edges continue into the hand on the same tangent.
 const outside='M83 75.2C83.12 79.61 84.11 84.12 85.59 88.4C86.69 91.61 87.91 93.64 89.59 93.29C92.18 92.73 94.03 89.53 97.35 85.13C100.28 81.24 103.76 78.24 106.67 75.86';
 const inside='M103.97 72.65C101.52 74.31 98.41 76.99 95.71 79.99C94.06 81.81 92.45 85.01 91.17 85.08C90.07 85.12 89.71 83.3 89.45 81.62C89.04 79.44 88.77 76.95 88.6 75.2';
 return layer('gpt-r62-rounded-offering-elbow',
  '<defs><linearGradient id="gpt-r61-arm-volume" gradientUnits="userSpaceOnUse" x1="86" y1="90.7" x2="90.8" y2="83"><stop stop-color="#ffdbc0"/><stop offset=".44" stop-color="#ffe5cf"/><stop offset=".74" stop-color="#ffecd9"/><stop offset="1" stop-color="#ffecd9"/></linearGradient></defs>'+
  paint(outside+'L'+inside.slice(1)+'Z','url(#gpt-r61-arm-volume)')+
  paint('M85.14 85.89C86.76 89.53 88.1 92.27 89.62 91.94C91.79 91.53 94.25 88.06 97.09 84.35C100.23 80.28 103.08 78.01 106.54 75.74C103.66 78.25 100.21 81.31 97.35 85.13C94.38 89.14 92.1 92.73 89.59 93.15C87.58 93.42 86.5 89.45 85.14 85.89Z','#ffd9bb')+
  paint('M87.28 84.3C87.84 85.77 88.88 87.18 90.24 87.61C91.16 87.89 91.99 87.34 92.77 86.66C91.96 88.16 90.9 88.85 89.67 88.58C88.66 88.36 87.67 86.69 87.28 84.3Z','#ffe9d3')+
  line(outside+' '+inside,'#f2a27b',.54)+line('M90.15 86.38C90.9 86.93 91.94 86.65 92.86 85.91','#e6aa86',.25));
}
function presentingHand(){
 const thumb='M102.57 78.55C104.05 77.46 105.41 76.36 106.71 75.49C107.75 74.75 108.7 74.44 109.4 73.4C110.23 72.23 110.53 70.91 111.57 69.91C112.21 69.29 113.15 68.94 113.5 69.38C113.79 69.82 113.2 70.53 112.84 71.2C112.5 71.83 112.42 72.59 112.8 73.1';
 const pads='C114.1 72.15 114.88 70.77 115.75 69.61C116.21 68.99 116.93 68.69 117.25 69.05C117.52 69.33 117.06 70.18 116.64 70.86L115.25 73.07C116.54 72.37 117.33 71.39 118.36 70.62C118.99 70.14 119.75 70.11 119.89 70.52C120.05 70.92 119.55 71.5 118.99 71.98L117.37 73.55C118.43 73.18 119.5 72.27 120.21 72.44C120.86 72.65 120.21 73.47 119.42 73.95L117.74 75C118.31 74.88 119.48 74.53 119.71 74.87C120.03 75.39 119.18 75.87 118.39 76.24C116.73 77.01 115.32 77.2 113.74 77.6C110.45 78.51 107.8 79.67 105.27 81.76';
 const outline=thumb+pads;
 return layer('gpt-r57-cupped-offering-hand',
  paint(outline+'Z','#ffecd9')+
  paint('M106.44 77.99C107.53 76.71 109.3 76.19 110.55 74.79C111.45 73.79 111.83 72.87 112.24 71.71C112.08 73.28 112.32 74.16 113.37 74.15C112.42 75.14 111.68 76.21 110.02 76.67C108.95 77.01 107.64 77.31 106.44 77.99Z','#ffdfc6')+
  paint('M107.66 79.88C109.73 78.05 112.45 77.29 114.26 76.75C115.39 76.48 116.17 76.04 116.76 75.5C116.67 76.27 115.8 77 113.68 77.55C111.68 78.1 109.65 78.83 107.66 79.88Z','#ffdfc2')+
  paint('M104.75 77.97C106.43 76.31 108.57 75.56 109.91 74.17C109.2 75.71 106.87 76.54 104.75 77.97Z','#fff6e9')+
  line(outline,'#ec9c78',.43)+
  line('M112.8 73.1C112.63 74.04 112.07 74.7 111.24 75.21M115.25 73.07Q114.79 73.85 114.14 74.11M117.37 73.55Q116.97 74.05 116.31 74.39M117.74 75L116.97 75.47','#e2a281',.18),gptOfferingWristTransform);
}

export async function sourceFaithfulGptAnatomy({repo}){
 const records=[];
 const inputPath=relative=>path.join(relative.startsWith('qq-show-fashion/')?path.dirname(repo):repo,relative);
 const read=async(relative,role)=>{
  const bytes=await fs.readFile(inputPath(relative));
  records.push({file:relative,svgSha256:crypto.createHash('sha256').update(bytes).digest('hex'),role});
  return strip(bytes.toString());
 };
 const upper=await read('qq-show-fashion/fashion/extracted/1000016-436.swf/frames/1.svg','Short neck, clavicle, collar-arm shoulder overlap and actual central/side chest volume.');
 const open=await read('LLM-show-fashion/ai-workspace/runtime/native/body-left-arm/n2.svg','Complete1023350 presenting arm, original elbow/forearm curves and paint.');
 const collar=gptCollarPose(),load=gptStandardLoad({chestMother:namespace(upper,'gpt-r10-native-thorax')});
 const joinedUpper=gptNeckShoulderSource(upper);
 // Change only the proximal selector of this standard-pose copy. The shared
 // native parcel and all twelve native-target body/hand assets stay intact.
 const joinedOpen=open.replace('M9 50H60V97H9Z',gptPresentingRootSelector);
 if(joinedOpen===open)throw new Error('GPT presenting-arm proximal clip missing');
 const parts={
  'rear-leg':load.rearLeg,
  'front-leg':load.frontLeg,
  torso:load.torso,
  neck:crop('native-short-neck',joinedUpper,'M0 0H140V61.1H0Z'),
  'left-arm':collar.arm+crop('native-shoulder-overlap',upper,'M53 54H61V69H53Z'),
  'right-arm':gptShoulderRoot()+crop('native-presenting-upper',group('original-upper-arm',namespace(joinedOpen,'gpt-open-source-arm'),gptNativeArmTransforms.right),'M0 0H140V75.55H0Z')+presentingForearm(),
  hands:collar.hand+presentingHand()
 };
 const swfs={};
 for(const [id,file]of Object.entries({'1000016-436':'qq-show-fashion/fashion/raw/1000016-436.swf','1000017-448':'qq-show-fashion/fashion/raw/1000017-448.swf','1023350-421':'qq-show-fashion/fashion/raw/1023350-421.swf'}))swfs[id]=crypto.createHash('sha256').update(await fs.readFile(inputPath(file))).digest('hex');
 return {parts,collarPose:collar.provenance,provenance:{
  standardShoulderRoot:gptShoulderRootProvenance,
  method:'The standard chest turns against the pelvis. The near leg extends under the trunk and the far ankle lifts behind it. The upturned palm and sleeve opening rise together, with a round elbow under the split sleeve. The native neck, shoulder join and upper arm retain their registered source curves.',
  sourceUpper:'1000016-436',sourceLower:'Authored study with same-version body-standard.png',sourceHashes:swfs,sourceFiles:records,transforms:{right:gptNativeArmTransforms.right,left:'Authored identity-coordinate standard collar arm/complete grip'},
  nativeBorrowing:['436 short neck and clavicle paint plus shoulder overlap','448 folded arm and 1017290 rose-holding pose informed the collar gesture','1023350 presenting upper arm reflected to the standard stage'],
  authored:['Standard left collar arm and complete pinch hand','Continuous right shoulder join, raised forearm and complete palm','Counterturned chest and pelvis, study undergarments, and both standard legs'],
  limits:'The standard image obscures parts of the far hip, knee and foot. Their depth and joint positions follow the same-version body study and the visible shoe.'
 }};
}

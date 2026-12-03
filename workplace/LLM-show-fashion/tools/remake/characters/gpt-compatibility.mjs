import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {path as p,line as l,group as g,clip,fold} from '../../fashion-brushwork.mjs';
import {namespace,strip,wrap} from '../../fashion-character.mjs';
import {gptNativePumps} from './gpt-footwear.mjs';
import {validateCompatibilityManifest} from '../pose-contracts.mjs';
import {pressurePatch,softGptBodice} from './gpt-materials.mjs';
import {gptNativeCloth} from './gpt-native-materials.mjs';
import {gptSleeveMother,gptHangingCloth,gptSoftSleeveReturn,gptSewnGown,gptElbowLining} from './gpt-cloth-mothers.mjs';
import {gptMixedCrownBridge} from './gpt-native-hair.mjs';
import {gptR11SleeveFacing} from './gpt-r11-cloth-facings.mjs';
import {gptR12ShoulderClasp} from './gpt-r12-material-detail.mjs';
import {gptR13WeightedSleeve} from './gpt-r13-weighted-material.mjs';
import {gptR14SleeveFacing} from './gpt-r14-material-fit.mjs';
import {gptR23LegGarter} from './gpt-r23-leg-garter.mjs';
import {gptR25WaistRegistration} from './gpt-r25-waist-cuts.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const repo=path.dirname(root),publicRoot=path.join(root,'ai-workspace/runtime');
const out=path.join(root,'ai-workspace/workspace/gpt/compatibility');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const ink='#8f7ba2',white='#fffdf8';
const group=(id,s)=>g('gpt-compatible-'+id,s);

const fittedCuffs={
 'default-left':['M48.16 105.01C50.08 105.18 52.54 104.54 54.75 103.61L55.12 104.9C53.18 105.85 50.46 106.43 48.69 106.11Z','M49.1 105.43C50.18 105.38 51.22 105.19 52.32 104.94'],
 'default-right':['M95.78 79.03C97.09 79.38 99.21 79.27 101.02 78.83L101.25 80.23C99.58 81.12 97.28 81.19 95.91 80.74Z','M96.13 79.37C97.58 79.69 99.15 79.56 100.72 79.23'],
 'open-right':['M104.06 106.18C104.69 108.05 104.7 111.99 104.19 114.28L102.62 113.24C103.04 110.98 102.89 108.43 102.8 106.78Z','M103.84 106.9C104.16 109.02 104.04 111.95 103.85 113.36'],
 'raised-right':['M88.94 73.07C90.49 73.67 92.85 73.59 94.59 72.88L94.99 74.15C93.15 75.04 90.61 75.14 89.28 74.45Z','M89.43 73.47C91.1 74.04 92.96 73.88 94.38 73.32'],
};
const elbowReturns={
 'default-right':{x:97.7,y:98.6,
  fold:'M92.17 92.77C93.92 94.76 94.53 97.28 96.57 97.58C98.02 97.85 99.31 95.51 99.81 92.68C100.34 96.39 99.86 99.88 97.8 100.58C95.53 101.49 93.56 98.43 92.17 92.77Z',
  shade:'M94.32 97.88C95.39 100.44 97.33 101.37 98.9 99.89C99.91 98.7 100.38 96.87 100.55 95.08C100.76 98.52 100.18 101.86 98.22 102.42C96.6 102.9 94.89 100.98 94.32 97.88Z',
  lip:'M94.06 95.67C95.03 97.2 95.84 98.06 97.05 98.09C97.99 98.12 98.84 97.13 99.24 95.67'},
 'open-right':{x:97.1,y:103.2,
  fold:'M93.05 96.6C94.13 99.94 96.2 101.54 99.39 103.79C100.53 104.52 101.17 105.48 101.97 106.83C99.94 106.28 98.25 105.47 96.43 103.83C94.05 101.66 93.47 99.28 93.05 96.6Z',
  shade:'M95.06 101.49C96.3 104.04 98.39 105.63 101.05 107.32C102.12 108.14 102.85 109.22 103.12 110.5C100.39 108.78 97.23 108.15 95.06 101.49Z',
  lip:'M94.42 99.94C95.53 101.98 97.7 103.75 99.23 104.6'},
 'raised-right':{x:91.8,y:93.6,
  fold:'M86.84 87.78C88.18 90.75 89.46 92.23 91.18 91.98C92.25 91.88 93.46 89.65 94.33 87.02C94.32 91.04 93.02 94.49 90.95 94.73C89.19 94.95 87.61 92.8 86.84 87.78Z',
  shade:'M88.04 92.21C88.92 94.52 90.36 95.5 91.68 94.72C93.14 93.87 94.18 91.83 94.49 90.16C94.51 92.93 93.57 95.62 92.16 96.05C90.74 96.49 88.8 95.52 88.04 92.21Z',
  lip:'M88.03 90.16C88.89 91.75 89.98 92.62 91.04 92.35C92.12 92.19 92.9 90.66 93.36 89.63'},
};
const defaultSleeveContact={
 cuff:p('M96.1 80.48C96.57 82.12 96.79 84.24 97.01 86.32C97.68 85.16 97.85 83.79 97.68 82.34L97.46 80.67Z','#876b9e','none',0,'opacity=".60"'),
 elbow:p('M94.19 95.35C95.68 97.03 96.97 98.09 98.01 96.62C98.86 95.39 99.12 93.74 99.45 92.57C99.54 94.7 99.16 96.55 98.33 98.05C97.51 99.45 95.95 99.15 94.19 95.35Z','#795c92','none',0,'opacity=".76"')+
  p('M98.73 86.23C99.21 88.11 99.37 90.97 99.06 93.56C98.86 94.62 98.42 95.19 97.98 95.74C98.34 93.14 98.72 90.15 98.73 86.23Z','#c4aed7','none',0,'opacity=".75"')+
  l('M95.3 96.02C96.06 97.02 96.99 97.47 97.48 97.1M98.35 94.77C98.66 94.12 98.85 93.37 98.98 92.65','#f5ebf7',.31),
 drape:p('M94.6 98.44C96.64 100.5 99.42 100.5 101.28 99.28C101.17 101.16 101.38 103.03 101.95 105.14C100.46 103.58 99.87 103.06 98.8 103.04C97.45 103.02 96.44 104.2 96.24 106.45C95.5 103.68 95.05 101.17 94.6 98.44Z','#765d8c','none',0,'opacity=".64"')+
  p('M95.78 101.02C96.83 102.48 98.31 102.77 99.42 102.13C100.22 101.67 100.76 101.21 101.11 100.54C100.89 101.97 100.47 103.01 99.38 103.3C98 103.67 96.56 103.27 95.78 101.02Z','#694f81','none',0,'opacity=".74"')+
  l('M96.55 103.95C97.18 103.03 97.76 102.83 98.54 102.87M99.4 101.58C100.03 101.3 100.37 100.88 100.72 100.36','#f2e5f6',.32),
};
function sleeve(id,d,fall,shade,creases,cuff){
 const weighted=gptR13WeightedSleeve(id);if(weighted)fall=weighted.fall;
 const [x,y]={'default-left':[44.6,95.3],'default-right':[97.7,98.6],'open-left':[43.5,89.8],'open-right':[97.1,103.2],'raised-left':[48.6,99.3],'raised-right':[91.8,93.6]}[id];
 const shortFold=pressurePatch(id+'-elbow',`M${x-2.4} ${y-2.1}C${x-1.1} ${y-.2} ${x+.9} ${y+1} ${x+3.7} ${y+.8}C${x+2.4} ${y+2.3} ${x+.7} ${y+1.9} ${x-.9} ${y+.9}Z`,x+.3,y+.7,4.7,2.1,'#b9b1c8',.9);
 const detail=pressurePatch(id+'-side',shade,x,y-3,8.8,11.4,'#c1b8ce',.72)+shortFold+l(creases,'#b3a8c1',.15)+l(creases,white,.05,'transform="translate(.3 -.3)"');
 const hanging=pressurePatch(id+'-fall-turn',`M${x+.3} ${y+3}C${x-1} ${y+11} ${x+4.3} ${y+24} ${x+3} ${y+32}C${x+2.4} ${y+22} ${x-2.7} ${y+12} ${x+.3} ${y+3}Z`,x+1,y+15,3.4,15,'#c1b7ce',.68);
 const returns={
  'default-left':['M44.2 101.1C43.7 108 44.3 119 40 130.8L37.7 135.5C40 128.7 40.9 122.9 41.5 116.4C42.5 108.5 42.4 104.9 44.2 101.1Z','M43.1 106.8C42.2 114.1 42.5 121.1 39.5 130.7'],
  'default-right':['M100.7 102.1C101.5 111.2 106.8 123.4 106.7 131.3C106.6 134 105.8 136 105.3 137.1C105.1 130.4 101.8 121.2 100.8 114.6C100 109 99.9 105.3 100.7 102.1Z','M101.8 108.4C102.8 115.1 106 123.3 106.3 128.9'],
  'open-left':['M42.2 91.7C42.8 103.1 41.5 117.3 37.3 128.5C39.5 118.3 39.5 109.1 40.3 100.6C40.7 96.5 41.3 93.7 42.2 91.7Z','M41.9 97.1C41.8 106.5 40.5 115.9 38.4 123.3'],
  'open-right':['M99.9 105.4C101.2 113.4 106.2 127 106.7 134C107 137 106.4 139.1 106.2 140.4C104.9 135.1 103 129.7 101.9 123.9C100.1 115.4 99.5 109.1 99.9 105.4Z','M101.4 111.8C102.7 120.5 105.8 128.2 106.3 133.7'],
  'raised-left':['M47.1 101.9C45.8 112.8 44.4 125 39 132.8C42.3 123.7 42.8 113.3 44.9 106.1Z','M45.9 107.9C44.3 118.6 42.9 124.8 40.8 129.2'],
  'raised-right':['M97.3 96.4C98.5 105.3 102.5 118.7 103.2 126.1C103.3 129.5 102.8 132 102.3 134.6C102.1 128.1 99.6 120.4 98.3 113.7C97.5 107.8 96.8 100.6 97.3 96.4Z','M98.5 104.2C99.1 112.4 102.1 121.5 102.6 127.2']
 }[id];
 const [returnShape,returnRim]=returns;
 const returnedEdge=gptSoftSleeveReturn(id,returnShape,x,y)+pressurePatch(id+'-edge-depth',returnShape,x+1.8,y+16,4.2,14.4,'#9f8bb2',.6)+l(returnRim,'#faf3ff',.26);
 const place={
  'default-left':[43.1,91.8,20,false,37.6,105.4,-4],
  'default-right':[100.5,94.2,5,true,98.1,109.6,-11],
  'open-left':[40.7,81.5,55,false,35.4,101.7,-7],
  'open-right':[93.8,97.7,-18,false,97.1,116.6,-9],
  'raised-left':[47.1,96,-5,false,39.5,109.8,2],
  'raised-right':[94.5,90.3,12,true,95.5,109.3,-8]
 }[id];
 const pressure=gptNativeCloth('cloth-white-pressure-fork',id+'-native-elbow',{x:place[0],y:place[1],angle:place[2],mirror:place[3],opacity:.87});
 const returnPaint=gptNativeCloth('cloth-white-side-return',id+'-native-return',{x:place[4],y:place[5],angle:place[6],opacity:.74});
 const fitted=fittedCuffs[id];
 const lowered=id==='default-left';
 const innerFold=elbowReturns[id]?gptElbowLining(id,elbowReturns[id]):'';
 const rim=fitted?p(fitted[0],lowered?'#cbb7d7':'#c6b3d6','#917ba4',lowered ? .25 : .27)+l(fitted[1],lowered?'#f4e9f7':white,lowered ? .2 : .24)+
  (lowered?p('M48.52 105.55C49.74 105.62 50.92 105.41 51.79 105.35C50.96 105.92 50.03 106.17 48.69 106.11Z','#836895','none',0,'opacity=".77"'):''):
  l(cuff,ink,.37)+l(cuff,white,.2,'transform="translate(.25 -.48)"');
 const contact=id==='default-right'?defaultSleeveContact:null;
 return group(id,
  p(fall,'#e2d6ea',ink,.43)+clip('gpt-compatible-'+id+'-hanging-cloth',fall,gptHangingCloth(id,x,y+3)+hanging+returnedEdge+returnPaint+(contact?.drape||'')+(weighted?weighted.paint:(gptR14SleeveFacing(id)||gptR11SleeveFacing(id))))+
  p(d,'#f7f2f8',ink,.41)+clip('gpt-compatible-'+id+'-cloth',d,gptSleeveMother(id)+detail+pressure+innerFold+(contact?contact.elbow+contact.cuff:'')+
   (fitted?'':l(cuff,'#a894bb',2.45)+l(cuff,'#eee2f2',1.3,'transform="translate(-.15 -.35)"')))+rim);
}

// Sleeves are separately drawn for the three actual upper-body families.
// The cuff terminates at the parcel's clipping interface, not at an unrelated
// anatomical wrist. Native hands retain their real forearm stub beyond it.
export function gptCompatibleTop(family,waistCutTransform=''){
 let s='';
 if(family==='pose-0'){
  s+=sleeve('default-left',
   'M49.6 72.2C47.4 80.1 43.4 87.2 42.1 92.2C42.6 98.1 45.5 102.81 48.69 106.11C50.59 106.23 53.52 105.92 55.12 104.9C52.42 101.43 50.14 95.89 49.9 92.9C51.2 87.8 54 80.4 56.2 74.4Z',
   'M42.1 92.2C40.45 102.49 40.29 115.58 37.13 130.36C38.7 131.8 40.5 130.6 41.45 128.8C44.5 128.1 46.1 123.1 46.24 118.71C47.87 110.82 46.11 103.53 49.1 99.8Z',
   'M44 94C45.4 99.8 49.1 103.5 52.7 107L54.3 106C50.9 101.5 48.4 97.7 47.9 93.3C49.9 86 52.9 81.1 54 75.1L52.6 74.5C51.1 82.3 46.7 88.7 44 94Z',
   'M44.6 93.9C45.8 95.8 47 96.4 48.5 96.4M45.8 98.6C47.1 100.1 49 101.1 50.7 101.3M45.1 108.4C42.6 116 42.3 124.2 39.8 131.3',
   'M49.4 106.2C51.5 105.7 53.3 104.8 55.5 103.3');
  s+=sleeve('default-right',
   'M82.4 72.1C84.4 80.9 89.2 93 93.9 100.1C96.1 103.9 99.3 104.2 101.5 99.6C103.3 92.9 102.03 85.87 101.01 78.85C99.22 79.44 97.42 79.48 95.77 79.05C96.2 85.1 97.3 91 96.1 95.1C92.4 88.8 89.3 80.8 87.4 73.4Z',
   'M94.6 97.7C95.5 111.4 100.1 123.7 105.1 138.6C108.5 139.4 110.1 134.1 108 124.9C105.6 114.8 101.1 105.7 101.4 97.9Z',
   'M85 75C87 82.3 91 92.3 95 97.5C96.3 99.8 98 100.3 99.2 97.6C101.2 90.8 99.7 83.2 98.5 79L100 79C102 86.8 102 94.7 100.4 98.8C97.9 103 95.3 100.6 93.6 97.9C89.1 90.4 86.1 82.9 85 75Z',
   'M94.9 97.4C96 98.7 97.5 99.2 99 98.1M98.1 104.5C97.5 113.2 103.5 126.5 105 133.2M99.3 90.8C99.9 87.6 99.5 84.5 98.8 82',
   'M95.2 80.7C97 81.1 99 80.8 101.2 80');
 }else if(family==='pose-1'){
  s+=sleeve('open-left',
   'M49.4 68.8C46.8 74.6 44.5 82.7 41.2 88.6C37.7 86.6 34.2 82.5 31.4 79.6L35.8 73.7C40.3 77.7 44.6 83 48.4 88.3C49.2 89.6 49.9 91.4 49.7 93.2C52.2 85 55.2 77.2 57.1 71Z',
   'M40.5 86.8C40.03 98.74 37.29 112.97 34.94 127.58C37.02 127.04 38.76 125.62 39.72 123.87C42.6 121.28 43.21 116.04 43.74 112.7C45.13 102.24 44.99 96.38 44.4 87.6Z',
   'M35.4 77.1C37.8 79.4 40.3 81.5 42.2 81.5C44.4 78.8 45.6 73.6 48.6 69.3C46.9 75.6 45 83 42 87C39.5 85.5 36.4 81.5 34 79.2Z',
   'M40.7 83C41.9 84.2 42.8 83.8 43.6 82.5M40.9 95.3C39.4 103.9 37.7 116 36.8 124.9M37.6 81.4C39 82.8 40.1 83.6 41.4 83.9',
   'M32.3 80.8C33.4 78.5 34.8 76.6 36.6 74.7');
  s+=sleeve('open-right',
   'M83.1 71.5C86.3 79.6 89.2 89.8 93.2 99C96.6 105.1 100.2 110.9 104.19 114.28C104.73 112.06 104.66 108.17 104.06 106.18C102.2 103.8 101 100.1 99.5 96.6C95.8 88.6 92.7 77.6 89.6 71.2Z',
   'M95.1 101C94.2 114.6 100.5 129 106.3 141.8C109.4 137.8 109.3 132.9 108 127.6C106.2 119.1 103.2 109.5 101.4 104.3Z',
   'M87 75C89.2 83.2 93.2 94.9 96.8 100.9C100.6 107.1 104.2 111.4 107.7 113.2L109 111.5C103.4 106.6 100.6 101.8 98 96.5C93.9 88 90.7 80.7 87 75Z',
   'M95.3 100.1C96.3 102.2 97.6 103.8 99.1 104.6M98.4 112.2C98.2 121.8 103 133.2 105.2 137.8M101.9 108.7C103.3 110.5 104.7 111.5 106.2 112',
   'M103.9 106.3C104.3 108.9 104.3 111.5 103.9 114.2');
 }else if(family==='pose-3'){
  s+=sleeve('raised-left',
   'M50 70.4C48.1 78.5 47.8 88.7 46.9 98.5L46.4 105.8L53.1 105.8C54.1 97.8 55.1 87.4 56.1 73.7Z',
   'M45.8 96.8C42.75 106.96 40.63 121.01 37.33 130.58C39.58 129.56 41.57 127.64 42.61 125.03C45.44 122.36 46.48 117.54 47.16 113.1C48.02 108.4 48.76 103.65 49.8 100.1Z',
   'M52.2 74.6C50.8 83.8 50.1 92.7 47.1 100.7L44.6 106.6L47.1 107.4C50.8 100.2 53 87 53.8 76Z',
   'M45.5 101.1C46.4 102.5 47.9 102.7 49 102.4M44.7 111.5C43.1 118.3 42.2 125.3 39.5 131.1',
   'M46.5 105.5C48.4 106 50.9 106 53.2 105.5');
  s+=sleeve('raised-right',
   'M82.5 70.1C83.7 78.4 84.9 88.6 88.6 94.6C90.5 97 93.7 94.6 94.8 91.1C97 85 96.92 78.8 94.59 72.88C92.89 73.58 90.58 73.71 88.94 73.07C90.5 78.3 90.9 83.1 89.4 87.8C87.9 82.1 87.7 75.9 87.3 69.7Z',
   'M92.3 92.5C92.9 105.7 98 120.8 102.2 135.7C105.4 132.1 106.1 128.6 104.7 122.8C102.2 111.9 98.8 101.6 98.1 91.2Z',
   'M85.9 73C87.2 79.2 89 87.3 92 91.6C93.1 93.5 94.8 93 95.6 90.7C98.4 84.2 100 78.8 99.3 73L101.2 73.1C101.5 80.5 99.9 86.4 97.2 92.2C95.4 96.2 93.2 96.4 91.1 93.6C87.8 87.5 86.1 79 85.9 73Z',
   'M91.7 92.3C92.9 93.7 94.1 93.4 95.1 92.7M96.7 100.5C96.1 111.4 101 125.5 102.1 131M98.5 83.5C99.4 80.9 99.9 78.3 99.4 75.9',
   'M89.1 73.4C90.8 73.8 92.7 73.8 94.5 73.4');
 }else throw new Error('Unsupported native arm family '+family);
 const lowWristWaist=family==='pose-0'?p('M55.72 104.4C57.39 104.89 59.17 105.21 61.42 105.57C60.48 106.15 58.57 106.47 57.21 106.13L55.44 105.58Z','#856d9d','none',0,'opacity=".58"'):'';
 return s+softGptBodice({waistCutTransform})+lowWristWaist+gptR12ShoulderClasp(family);
}


const publicFile=src=>path.resolve(publicRoot,'.'+src);
async function inner(src){return strip(await fs.readFile(publicFile(src),'utf8'));}
const anatomyKeys=['rear-leg','front-leg','torso','neck','left-arm','right-arm','hands'];
const title=(s,w=420)=>Buffer.from(`<svg width="${w}" height="24"><text x="${w/2}" y="18" text-anchor="middle" font-family="Arial" fill="#62516f" font-size="12">${s}</text></svg>`);
async function save(file,markup){
 const svg=wrap(markup);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,svg);
 await sharp(Buffer.from(svg),{density:216}).png().toFile(file.replace('.svg','-3x.png'));return sha(svg);
}
export async function buildGptCompatibility(){
 const catalog=JSON.parse(await fs.readFile(path.join(publicRoot,'catalog.json'),'utf8'));
 const contracts=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json'),'utf8'));
 if(contracts.nativeHash!==catalog.nativeHash)throw new Error('Regenerate pose contracts for the current native catalog before GPT compatibility');
 const slots=Object.fromEntries(catalog.slots.map(s=>[s.id,s]));
 const manifest={contractVersion:'fashion-pose-compatibility-v1',character:'gpt',nativeHash:catalog.nativeHash,standard:'../character.svg',sourceRound:25,iteration:'R25 final author candidate: source-proven side-waist openings reveal the unchanged torso, with narrow binding, contact shade and short load folds above the retained hip/skirt band. R24 elbow returns, R23 thigh ornaments, R22 chest, R21 wing and all target body/hand/foot geometry remain.',purpose:'Only mixed native-pose contexts use these variants; all-AI keeps the character-specific standard pose.',poses:{}};
 const frontHair='front-hair.svg';
 const standardFront=strip(await fs.readFile(path.join(root,'ai-workspace/workspace/gpt/parts/front-hair.svg'),'utf8'));
 await save(path.join(out,frontHair),gptMixedCrownBridge()+standardFront);
 const previews=[];
 for(const target of slots.body.native){
  const id=target.id,dir=path.join(out,id),family=target.partFamilyMap?.hands||'pose-0';
  const parts={},provenance=[];
  for(const key of anatomyKeys){
   const required=target.partFamilyMap?.[key]||target.familyId;
   const entry=slots['body.'+key].native.find(p=>(p.familyIds||[p.familyId]).includes(required));
   if(!entry)throw new Error(`Missing native anatomy ${id}/${key}/${required}`);
   const markup=namespace(await inner(entry.src),'gpt-compat-'+id+'-'+key);
   const rel=`${id}/anatomy/${key}.svg`;await save(path.join(out,rel),markup);parts[key]=rel;
   provenance.push({kind:'source-faithful native-pose skin adapter',part:key,nativeBorrowing:'Actual original skin component and its full visible distal forearm/hand parcel retained for the selected target pose; no native garment design is substituted.',sourceCandidateId:entry.id,source:entry.src,geometryHash:entry.geometryHash,svgSha256:entry.svgSha256,sourceHashes:entry.sourceHashes,sourceGeometryIds:entry.sourceGeometryIds,note:'Original native local curves, gradients and placement retained transparently for the mixed-pose interface; not claimed to be a new complete nude body or the authored standard character.'});
  }
  const body=namespace(await inner(target.src),'gpt-compat-'+id+'-body');
  const back=strip(await fs.readFile(path.join(root,'ai-workspace/workspace/gpt/parts/back.svg'),'utf8'));
  const handFile=parts.hands,handMarkup=strip(await fs.readFile(path.join(out,handFile),'utf8'));
  const torso=strip(await fs.readFile(path.join(out,parts.torso),'utf8'));
  const standardTorso=strip(await fs.readFile(path.join(root,'ai-workspace/workspace/gpt/anatomy-parts/torso.svg'),'utf8'));
  const waistRegistration=await gptR25WaistRegistration(torso,standardTorso);
  const top=gptCompatibleTop(family,waistRegistration.transform),shoes=gptNativePumps(target.shoeOffsets||{left:[0,0,0],right:[0,0,0]});
  provenance.push({kind:'own GPT local side-waist registration',...waistRegistration});
  const skirtFit={0:'Wide-step left curtain sweeps clear of the leading leg and returns above the shoe.',1:'The leading curtain turns around the first foot family knee and shin, with three separate lining depths from the anchored hip to the cleared shoe.',2:'A short doubled-back lip bends around the near knee and narrows again below it, leaving the lower shoe opening.',5:'Right return opens in a shallow curve around the crossed-pose shoe tips.'}[target.footType];
  const frontLeg=strip(await fs.readFile(path.join(out,parts['front-leg']),'utf8'));
  const lower=contracts.poses[id].anchors.lower.screenLeft;
  const garter=await gptR23LegGarter(frontLeg,{pose:id,hip:lower.hip.point,knee:lower.knee.point});
  // Previously unsupported skirts used the unchanged standard garment fallback.
  // Keep that exact cloth, but bind this new accessory to its actual target leg.
  const bottom=garter.markup+gptSewnGown(skirtFit?target.footType:undefined);
  provenance.push({kind:'own GPT thigh bindings',registration:garter.registration,source:'ai-reference/gpt/standard.jpg visible upper and lower thigh straps with diamond drop',layerOrder:'actual body, registered bindings, retained gown; cloth occludes the hidden strap arcs'});
  const layerFiles={'front-hair':frontHair};
  for(const [key,markup]of Object.entries({back,body,hands:handMarkup,top,shoes,...(bottom?{bottom}:{})})){const rel=`${id}/parts/${key}.svg`;await save(path.join(out,rel),markup);layerFiles[key]=rel;}
  provenance.push({kind:'complete own GPT appendage',part:'back',design:'Same paired GPT membrane wings and a single scaled tail in standard and all targets. The R49 short returning shoulder rib belongs to the continuous membrane outline. The R51 tail root begins inside the pelvis at [77,108], carries its scale lobes into the middle of the tail and turns into a single rounded lower coil.'});
  provenance.push({kind:'own GPT hair overlap',part:'front-hair',design:'A local silver crown bridge fits inside the native short brown rear crown and carries two tapered silver fibers into the GPT front part and horn roots.'});
  provenance.push({kind:'native-derived own GPT garment',part:'top',design:'Own silver/lilac fitted high collar, lacing and draped sleeves. Each native arm family uses its own cuff. The default lowered cuff turns over the measured native parcel at stage y105.1, with a narrow touch shadow at the thumb-side and matte short highlight. The original native hand parcel retains its registration.'},{kind:'new GPT footwear',part:'shoes',design:'Own silver/lilac knot pumps drawn at default native foot positions; official per-side offsets retained from the selected body target. R54 adds a fitted near stocking cuff, toe edge and a low far leather return while preserving the native per-side bindings.'});
  if(skirtFit)provenance.push({kind:'pose-specific own GPT garment',part:'bottom',design:skirtFit+' The front silk has a matte fold plane and interrupted highlights. A darker narrow lip gives depth to the existing slit, and the embroidered hem border remains clipped to its facing.',nativeFootType:target.footType,nativeReference:contracts.poses[id].anchors.lower.sourceId,bodyMovement:false});
  const handAttachments=Object.fromEntries(['screenLeft','screenRight'].map(side=>[side,contracts.poses[id].anchors.upper[side].handAttachment]));
  manifest.poses[id]={targetGeometryHash:target.geometryHash,layers:layerFiles,anatomy:parts,binding:{armFamily:family,footType:target.footType,shoeOffsets:target.shoeOffsets,shoeGeometryMode:'already-positioned-stage-space-variant',officialShoeOffsetsAlreadyApplied:true,applyShoeOffsetsAgain:false,partFamilyMap:target.partFamilyMap||null,handAttachments},provenance};
  const head=await inner(slots.face.native[0].src)+await inner(slots.features.native[0].src)+await inner(slots['front-hair'].native[0].src);
  const bare=head+body+handMarkup,dressed=body+shoes+(bottom||'')+top+head+handMarkup;
  await save(path.join(dir,'pose-interface.svg'),dressed);
  if(['native-body-1','native-body-8','native-body-9'].includes(id))previews.push({id,bare:await sharp(Buffer.from(wrap(bare)),{density:216}).png().toBuffer(),dressed:await sharp(Buffer.from(wrap(dressed)),{density:216}).png().toBuffer()});
 }
 const validation=validateCompatibilityManifest(manifest,contracts);
 if(!validation.valid)throw new Error(validation.errors.join('; '));
 manifest.structuralValidation=validation;
 await fs.mkdir(out,{recursive:true});await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 const entries=[];previews.forEach((v,i)=>{entries.push({input:title(v.id+' / NATIVE SKIN'),left:i*840,top:0},{input:v.bare,left:i*840,top:30},{input:title('GPT SLEEVES / PUMPS'),left:i*840+420,top:0},{input:v.dressed,left:i*840+420,top:30});});
 await sharp({create:{width:2520,height:720,channels:4,background:'#f0ebf4'}}).composite(entries).png().toFile(path.join(out,'three-arm-interfaces.png'));
 console.log(JSON.stringify({character:'gpt',poses:Object.keys(manifest.poses).length,out,reviewStatus:'Structural validation only. New independent artistic score pending.'}));
 return manifest;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))await buildGptCompatibility();

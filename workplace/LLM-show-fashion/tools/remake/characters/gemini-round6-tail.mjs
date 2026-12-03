import fs from 'node:fs';
import crypto from 'node:crypto';
import {path as p,group,clip} from '../../fashion-brushwork.mjs';
import {namespace,strip} from '../../fashion-character.mjs';

const sourceUrl=new URL('../../../../qq-show-fashion/fashion/extracted/1043302-421.swf/frames/1.svg',import.meta.url);
const sourceBytes=fs.readFileSync(sourceUrl),dataBytes=fs.readFileSync(new URL('../../../ai-workspace/workspace/mix-catalog/placed-paths.json',import.meta.url));
const sourcePaths=JSON.parse(dataBytes)['1043302-421'].paths;
const nativeFurBody=strip(sourceBytes.toString('utf8'));
const carrier='M61 157.5C72 159 90 157 102.5 155.5L104 180.5H61Z';
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const g=(name,s,tf='')=>group('gemini-round6-'+name,s,tf);
const envelope='M80.2 112.6C87.4 122.8 86.8 136.2 78.8 145.9C77.4 149.7 73.9 152.5 69.4 154.5L70.1 152.9C63.4 156.5 54.7 159.6 48.3 163.8C44 166.8 41 171.1 41 175.3C40.7 178.9 42.5 181.4 46.5 183.5C49.1 185 51.8 185.6 54.1 185.1C51.3 188.6 47.9 189.6 44.2 188.5C44.3 190.1 45.5 191.2 47.1 192.3C41.8 192.2 37 189.5 35 185.7Q34.5 184.6 33.8 183.2C32.1 184.1 31.3 185 30.5 186.3C29.7 181.8 30.2 177.4 32.1 173.6L31.1 174.2C31.8 170.8 33.9 167.2 36.9 164.7C33.9 165.4 32.5 166.3 30.3 168.4C33.7 155 46.1 150.1 58.9 146.3C68.5 143.4 79.8 138.8 80 130.5C79.7 124.1 77.1 119.5 74.4 113.9Z';
function hsl(h,s,l){const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2,q=h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return '#'+q.map(v=>Math.round((v+m)*255).toString(16).padStart(2,'0')).join('');}
function palette(hex,hue){const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255),v=Math.min(1,(c[0]*.3+c[1]*.52+c[2]*.18)/.76);return hsl(hue,.32+v*.07,.29+Math.pow(v,.84)*.51);}
// Retain the complete native fur colour-plane hierarchy, including the broad
// contact/shadow planes beneath its short branched tufts. Selecting only the
// small bright tufts made isolated decals; their actual mother planes matter.
const specs=[
 {id:'tip',region:[86,101,158,179],origin:[82,168],at:[41,183.8],angle:-65,hue:278},
 {id:'curl',region:[75,89,154.2,178.5],origin:[84,166.5],at:[36.5,174],angle:0,hue:274},
 {id:'left-turn',region:[62,78,154.2,179],origin:[79.5,166.5],at:[45.5,160.7],angle:45,hue:268},
 {id:'mid-bridge',region:[75,101,154.2,178.5],origin:[86,166.5],at:[56,154.8],angle:64,hue:263},
 {id:'mid-sweep',region:[85,102,154.2,178.5],origin:[82,166.5],at:[66,149.9],angle:66,hue:258},
 {id:'root-turn',region:[75,89,154.2,178.5],origin:[82,166.5],at:[80,136],angle:20,hue:241},
 {id:'proximal-root',region:[75,89,154.2,178.5],origin:[82,169],at:[80,126],angle:-12,hue:236}
];
const groups=specs.map(spec=>({...spec,paths:sourcePaths.map((v,index)=>({...v,index})).filter(v=>{
 const b=v.controlBounds,fill=v.attrs.fill;
 return v.index!==185&&b[0]>=61&&b[2]<=104&&b[1]>=154.2&&b[3]<=179.5&&/^#[a-f\d]{6}$/i.test(fill)&&v.attrs.stroke==='none';
})}));
for(const group of groups)if(group.paths.length<12)throw new Error('Incomplete native fur body group '+group.id);
export function geminiRound6Tail(){
 const defs='<defs><linearGradient id="gemini-r6-undercoat-colour" gradientUnits="userSpaceOnUse" x1="78" y1="118" x2="38" y2="190"><stop stop-color="#839ed3"/><stop offset=".45" stop-color="#9d91ce"/><stop offset="1" stop-color="#bc92d0"/></linearGradient><radialGradient id="gemini-r6-mid-undercoat" gradientUnits="userSpaceOnUse" cx="60" cy="151" r="28" gradientTransform="translate(0 99.66) scale(1 .34)"><stop stop-color="#cec3eb"/><stop offset=".4" stop-color="#ab9ad5"/><stop offset="1" stop-color="#7d75af"/></radialGradient><radialGradient id="gemini-r6-curl-undercoat" gradientUnits="userSpaceOnUse" cx="34.5" cy="173" r="20"><stop stop-color="#d9b6e5"/><stop offset=".5" stop-color="#b391ce"/><stop offset="1" stop-color="#8870b2"/></radialGradient></defs>';
 const undercoat=p(envelope,'url(#gemini-r6-undercoat-colour)','#535574',.26)+clip('gemini-r6-one-undercoat',envelope,
  p('M80 137C77 145 66 149 55 152C42 156 32 164 31 174C32 183 38 190 48 191C39 184 38 178 41 171C45 163 55 159 67 155C76 152 82 145 80 137Z','url(#gemini-r6-mid-undercoat)')+
  p('M44 160C36 166 30 176 34 183C37 189 44 192 49 188C41 186 38 180 40 174C41 169 44 165 48 162Z','url(#gemini-r6-curl-undercoat)'));
 // Draw downstream pile first; upper roots naturally occlude lower groups.
 const pile=groups.map(spec=>{
  const masks=[];let paint=nativeFurBody.replace(/<mask\b[\s\S]*?<\/mask>/g,m=>`GEMINI_R6_MASK_${masks.push(m)-1}_END`);
  paint=paint.replace(/#[a-f\d]{6}/gi,h=>palette(h,spec.hue)).replace(/GEMINI_R6_MASK_(\d+)_END/g,(_,i)=>masks[+i]);
  return g('complete-native-fur-lobe-'+spec.id,clip('gemini-r6-native-body-'+spec.id,carrier,namespace(paint,'gemini-r6-native-body-'+spec.id)),`translate(${spec.at.join(' ')}) rotate(${spec.angle}) translate(${-spec.origin[0]} ${-spec.origin[1]})`);
 }).join('');
 return g('same-s-axis-short-fur-volume',defs+undercoat+clip('gemini-r6-one-continuous-fur-body',envelope,namespace(pile,'gemini-r6-native-fur')));
}
export const geminiRound6TailProvenance={source:'qq-show-fashion/fashion/extracted/1043302-421.swf/frames/1.svg',sourceSvgSha256:hash(sourceBytes),placedSourceSha256:hash(dataBytes),use:'The actual complete native short-fur body paint hierarchy, including broad occluded/contact planes and branched closed tuft planes at their original matrix/order/scale1, is selected only within the covered fur carrier y155.5..180.5 and rigidly registered at seven successive local frames along ONE Gemini S-axis. Source material retains all compound-path background paint and original gradient relationships; selecting only isolated small bright tufts was rejected. No whole bag/strap/rings or native garment is worn. Original native masks remain untouched while colour maps to Gemini hues. Previous R4/R5 long leaf-shaped paint is not rendered. Own complete tail envelope/root/design remains; native borrowing does not imply100 or an art pass.',sourceCarrier:carrier,placements:groups.map(({paths,...spec})=>({...spec,scale:1,field:'complete registered native fur body inside sourceCarrier;whole source d and gradient matrices unchanged',representativeClosedNativeIndices:paths.map(v=>v.index)}))};

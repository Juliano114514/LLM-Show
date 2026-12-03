import {namespace} from '../../fashion-character.mjs';
import {skirtGripRise} from './deepseek-gesture.mjs';

const n=x=>Number(x.toFixed(6)),pt=p=>p.map(n).join(' ');
const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k);
const unit=p=>{const l=Math.hypot(...p);return p.map(v=>v/l);};
const rotate=(p,angle)=>{const a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return [c*p[0]-s*p[1],s*p[0]+c*p[1]];};
const upper=p=>add([55.5,57],rotate([p[0]-55.5,p[1]-57],-11));
const grip=p=>add([28.5,109.4-skirtGripRise],rotate([p[0]-98,p[1]-70],-112));
const xAt=(a,b,y)=>a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]);
const path=(d,fill,extra='')=>`<path d="${d}" fill="${fill}" ${extra}/>`;
function maskField(id,frame,transform,x0,x1,y0,y1,from,to){
 const gradient=id+'-fade';
 return `<defs><linearGradient id="${gradient}" gradientUnits="userSpaceOnUse" x1="0" y1="${from}" x2="0" y2="${to}"><stop stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226">${path(`M${x0} ${y0}H${x1}V${y1}H${x0}Z`,`url(#${gradient})`)}</mask></defs><g transform="${transform}"><g mask="url(#${id})">${namespace(frame,id+'-native-paint')}</g></g>`;
}

// Join to the actual original vector stroke centres, not the alpha/stroke
// bounding box. The latter made the R32 arm half a stroke wider at both cuts.
// Source: native1000017-448 path44 (upper arm), path20 (right wrist/stub).
export function continuousLeftArm({rawUpper,rawFrame,upperTransform,gripTransform}){
 const cut=85.2,pre=83.2,handCut=79;
 const sourceInner=[[44.55,83],[43.3,86.8]],sourceOuter=[[51.7,82.35],[50.5,85.55]];
 const a=upper([xAt(...sourceInner,cut),cut]),b=upper([xAt(...sourceOuter,cut),cut]);
 const preA=upper([xAt(...sourceInner,pre),pre]),preB=upper([xAt(...sourceOuter,pre),pre]);
 const ti=unit(rotate([sourceInner[1][0]-sourceInner[0][0],sourceInner[1][1]-sourceInner[0][1]],-11));
 const to=unit(rotate([sourceOuter[1][0]-sourceOuter[0][0],sourceOuter[1][1]-sourceOuter[0][1]],-11));
 // The real palm clip is y79; 78.875 is a diagnostic pixel-centre sample and
 // must not be substituted for this vector attachment plane.
 const endInner=grip([100.4,handCut]),sourceHandOuter=[[96.6,78.5],[96.45,79.35]];
 const endOuter=grip([xAt(...sourceHandOuter,handCut),handCut]);
 const hi=unit(rotate([0,-1],-112)),ho=unit(rotate([.15/.85,-1],-112));
 const ci1=add(a,ti,7.2),ci2=add(endInner,hi,-7.5),co1=add(b,to,10.2),co2=add(endOuter,ho,-10.2);
 const innerCurve=`C${pt(ci1)} ${pt(ci2)} ${pt(endInner)}`;
 const outerReverse=`C${pt(co2)} ${pt(co1)} ${pt(b)}`;
 const handInner=[grip([100.4,78.5]),grip([100.35,78.15]),grip([100.35,77.5])];
 const handOuter=[grip([96.75,77.5]),grip([96.6,78.5]),endOuter];
 const innerStroke=`M${pt(preA)}L${pt(a)}${innerCurve}`+handInner.map(p=>'L'+pt(p)).join('');
 const outerStroke=`M${pt(preB)}L${pt(b)}C${pt(co1)} ${pt(co2)} ${pt(endOuter)}L${pt(handOuter[1])}L${pt(handOuter[0])}`;
 const d=`M${pt(preA)}L${pt(a)}${innerCurve}`+handInner.map(p=>'L'+pt(p)).join('')+handOuter.map(p=>'L'+pt(p)).join('')+outerReverse+`L${pt(preB)}Z`;
 const fillFrame=rawFrame.replace(/\bstroke="[^"]*"/g,'stroke="none"');
 const clipId='ds-r4-continuous-forearm-envelope';
 const defs=`<defs><clipPath id="${clipId}">${path(d,'white')}</clipPath><linearGradient id="ds-r4-native-flesh-volume" gradientUnits="userSpaceOnUse" x1="45" y1="95" x2="50" y2="101"><stop stop-color="#ffecd9"/><stop offset=".65" stop-color="#ffecd9"/><stop offset="1" stop-color="#ffdfbf"/></linearGradient><linearGradient id="ds-r4-return-fade" gradientUnits="userSpaceOnUse" x1="55" y1="87" x2="37" y2="107"><stop stop-color="white" stop-opacity="0"/><stop offset=".23" stop-color="white" stop-opacity=".6"/><stop offset=".67" stop-color="white" stop-opacity=".6"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><mask id="ds-r4-return-support" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226">${path(d,'url(#ds-r4-return-fade)')}</mask><clipPath id="ds-r4-original-upper-limit">${path('M0 0H140V85.2H0Z','white')}</clipPath></defs>`;
 const returned=path(`M55.72 87.85C54.9 95.2 50.83 102.01 43.18 105.66C41.15 106.67 39.3 107.2 ${pt(endOuter)}L37.64 106.86C42.97 105.18 48.14 101.37 51.5 97.5C54.05 94.64 55.31 90.85 55.72 87.85Z`,'#ffdfbf','mask="url(#ds-r4-return-support)"');
 const upperPaint=maskField('ds-r4-upper-flesh-transition',fillFrame,upperTransform,40,57,83.1,89.1,85.2,89);
 const wristPaint=maskField('ds-r4-native-wrist-flesh-transition',fillFrame,gripTransform,92,104,77.4,87.6,79,87.5);
 const svg=defs+path(d,'url(#ds-r4-native-flesh-volume)')+returned+
  `<g transform="${upperTransform}"><g clip-path="url(#ds-r4-original-upper-limit)">${namespace(rawUpper,'ds-r4-original-upper')}</g></g>`+
  `<g clip-path="url(#${clipId})">${upperPaint}${wristPaint}</g>`+
  path(innerStroke+' '+outerStroke,'none','stroke="#fd9e66" stroke-width="1" stroke-linecap="butt" stroke-linejoin="round"');
 return {svg,provenance:{source:'1000017-448 original arm frame; vector stroke path44 and path20',upperSourceCut:cut,upperNativeStrokeSegments:{inner:sourceInner,outer:sourceOuter},palmActualVectorClip:handCut,palmDiagnosticPixelCentreNotUsed:78.875,upperJoin:{inner:a.map(n),outer:b.map(n),innerTangent:ti.map(n),outerTangent:to.map(n)},wristJoin:{inner:endInner.map(n),outer:endOuter.map(n),innerTangent:hi.map(n),outerTangent:ho.map(n)},construction:'Two continuous cubic flesh edges exactly meet original vector centre-lines and tangent directions. Original upper paint and wrist/forearm flesh extend into the new contour with gradual masks; the native curled hand/stub is kept unchanged. No ring, closed cross-stroke, sleeve occlusion or full-image deformation.',newContour:d}};
}

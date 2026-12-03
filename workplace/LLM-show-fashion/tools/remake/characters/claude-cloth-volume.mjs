import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {namespace,strip} from '../../fashion-character.mjs';
import {path as p,line as l,group as g,clip} from '../../fashion-brushwork.mjs';

// Complete, anatomically relevant cloth constructions are the mother forms.
// The waist-hung skirt planes are never rotated into an arm or stretched.
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),repo=path.dirname(root);
const bankFile=path.join(root,'ai-workspace/workspace/research/native-material-units/inspection/placed-paths.json');
const bank=JSON.parse(fs.readFileSync(bankFile,'utf8')),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const whiteFile=path.join(repo,'../qq-show-fashion/fashion/extracted/1001072-442.swf/frames/1.svg'),whiteBytes=fs.readFileSync(whiteFile);
const redSleeveFile=path.join(root,'ai-workspace/workspace/research/official-female-catalog/extracted/1017384-448.swf/frames/1.svg'),redSleeveBytes=fs.readFileSync(redSleeveFile);
const skirtFile=path.join(root,'ai-workspace/workspace/research/official-female-catalog/extracted/1017384-430.swf/frames/1.svg'),skirtBytes=fs.readFileSync(skirtFile);
const used=new Map();
const mix=(a,b,t)=>'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('');
function whiteTone(hex){
 const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),v=(c[0]*.23+c[1]*.65+c[2]*.12)/255;
 return mix([173,145,108],[255,249,233],Math.max(0,Math.min(1,(v-.5)/.5)));
}
function redTone(hex){
 const r=parseInt(hex.slice(1,3),16),t=Math.max(0,Math.min(1,(r-49)/141));
 return mix([157,130,96],[255,248,229],t);
}
const placed=e=>`<g transform="matrix(${e.matrix.join(' ')})">${e.markup}</g>`;
const sleeveEntries=bank['1017384-448'].paths.filter(e=>e.definitionId==='shape4');
const skirtEntries=bank['1017384-430'].paths.filter(e=>e.definitionId==='shape0'&&e.placedPathIndex>=6&&e.placedPathIndex<=11);
const sleevePaint=sleeveEntries.map(placed).join('').replace(/#[a-f\d]{6}/gi,redTone);
const sleevePatterns={
 'book-puff':{side:'left',s:[54.42,56.34],e:[45.1,96.9],w:[47.29,85.4]},
 'low-puff':{side:'right',s:[81.44,60.55],e:[97.91,93.7],w:[98.08,120.02]},
 'default-left-puff':{side:'left',s:[53.7,56.5],e:[43.3,91.5],w:[52,105]},
 'default-right-puff':{side:'right',s:[82.8,61.8],e:[101.5,96.5],w:[98.44,78.88]},
 'open-left-puff':{side:'left',s:[53.5,57.1],e:[43,86.7],w:[35,77]},
 'open-right-puff':{side:'right',s:[82.9,61.3],e:[94.1,98.7],w:[104.4,111]},
 'raised-left-puff':{side:'left',s:[54.1,56.4],e:[49.5,93.2],w:[50,105]},
 'raised-right-puff':{side:'right',s:[82.5,61.2],e:[91,93],w:[93,73]}
};
function rigid(sourceJoint,sourceEnd,targetJoint,targetEnd){
 const a=Math.atan2(targetEnd[1]-targetJoint[1],targetEnd[0]-targetJoint[0])-Math.atan2(sourceEnd[1]-sourceJoint[1],sourceEnd[0]-sourceJoint[0]);
 const c=Math.cos(a),s=Math.sin(a);return [c,s,-s,c,targetJoint[0]-c*sourceJoint[0]+s*sourceJoint[1],targetJoint[1]-s*sourceJoint[0]-c*sourceJoint[1]];
}
function halfPlane(point,axis,lo,hi){
 const q=(u,v)=>[point[0]+axis[0]*u-axis[1]*v,point[1]+axis[1]*u+axis[0]*v];
 return 'M'+[q(lo,-45),q(hi,-45),q(hi,45),q(lo,45)].map(v=>v.join(' ')).join('L')+'Z';
}

function defaultLeftSleeveTurn(mother){
 const defs=`<defs>
  <linearGradient id="claude-r41-left-linen-roll" x1="42" y1="87" x2="53.8" y2="91" gradientUnits="userSpaceOnUse">
   <stop stop-color="#d8be96" stop-opacity=".12"/><stop offset=".34" stop-color="#ead5b1" stop-opacity=".72"/><stop offset=".57" stop-color="#fff6df" stop-opacity=".94"/><stop offset="1" stop-color="#f8ebd2" stop-opacity=".32"/>
  </linearGradient>
  <radialGradient id="claude-r41-left-elbow-fold" cx="48.3" cy="91.8" r="5.7" gradientUnits="userSpaceOnUse">
   <stop stop-color="#9d7a53" stop-opacity=".73"/><stop offset=".64" stop-color="#b99a71" stop-opacity=".47"/><stop offset="1" stop-color="#c9ae86" stop-opacity=".1"/>
  </radialGradient>
 </defs>`;
 return defs+`<g opacity=".59">${mother}</g>`+g('claude-r41-default-left-continual-linen',
  p('M50.6 65.7C50 74.7 45.6 84.3 44.7 89.4C43.7 94.7 47.5 100.1 52.5 105.7L55.1 104.8C50.5 99 47.5 94.9 48 90.2C48.3 86.7 49.7 83.8 51.5 78.8C53 74.6 54.1 69.4 54.2 65.7C53.2 66.7 51.8 66.6 50.6 65.7Z','url(#claude-r41-left-linen-roll)')+
  p('M49.7 87.4C48.9 90.7 47.5 92.2 46 92.5C44.8 92.7 43.7 92.1 42.9 91.3C43.2 94.1 45 96.3 47.4 97.8C46.1 95.9 46.4 94.7 48 93.3C49.1 92.3 49.8 89.5 49.7 87.4Z','url(#claude-r41-left-elbow-fold)')+
  p('M43.5 94C44.2 94.8 45 95.3 46.3 95.5C47.1 97 48.5 99.3 50.5 101.3C48.1 100.1 45 97.7 43.5 94Z','#fff8e7','none',0,'opacity=".61"')+
  p('M49.1 102.4C50.6 103.6 53.1 104.2 55 104.1L54.7 105.5C53.1 105.7 50.8 104.9 49.1 102.4Z','#b29368','none',0,'opacity=".48"'));
}

// R15: unequal local pressure faces belong to the sleeve, in each existing
// joint frame. They stop clear of the shoulder seam and distal cuff. The
// caller's original puff casing clips every new face, including open poses.
function sleevePressureReturns(id,v,len,u,fLen,a,n){
 const left=v.side==='left',key='claude-r15-'+id+'-soft-return';
 const normal=[-u[1],u[0]],run=len*.54,release=len*.79;
 const side=left?1:-1;
 const upper=p(`M${side*2.5} ${run-5.7}C${side*.8} ${run-2.6} ${side*.2} ${run+1.9} ${side*-2.3} ${release}C${side*-.7} ${release-1.5} ${side*1.4} ${run+3.1} ${side*2.5} ${run-5.7}Z`,`url(#${key})`)+
  p(`M${side*2.15} ${run-3.9}Q${side*1.3} ${run+1.7} ${side*-1.3} ${release-1.8}Q${side*.9} ${run+.9} ${side*2.15} ${run-3.9}Z`,'#fff9ea','none',0,'opacity=".79"')+
  p(`M${side*-3.1} ${len*.74}Q${side*-.7} ${len*.81} ${side*2.3} ${len*.83}Q${side*.1} ${len*.855} ${side*-2.15} ${len*.805}Z`,'#b49a78','none',0,'opacity=".6"');
 const start=fLen*.22,end=Math.max(start+1,fLen-4.2),middle=start+(end-start)*.63;
 const fore=p(`M${side*2.75} ${start}C${side*1.4} ${start+1.3} ${side*.8} ${middle} ${side*-1.7} ${end}C${side*.1} ${end-1.3} ${side*2.1} ${middle+.1} ${side*2.75} ${start}Z`,`url(#${key})`)+
  p(`M${side*1.95} ${start+1.4}Q${side*1.04} ${middle+.9} ${side*-.95} ${end-.85}Q${side*.5} ${middle-.6} ${side*1.95} ${start+1.4}Z`,'#fff9ea','none',0,'opacity=".73"');
 return `<defs><linearGradient id="${key}" x1="-3" y1="0" x2="3" y2="1" gradientUnits="userSpaceOnUse"><stop stop-color="#ad8e68" stop-opacity=".05"/><stop offset=".43" stop-color="#ad8e68" stop-opacity=".6"/><stop offset=".64" stop-color="#c7ac88" stop-opacity=".36"/><stop offset="1" stop-color="#ead8bc" stop-opacity=".04"/></linearGradient></defs>`+
  g('claude-r15-'+id+'-upper-release',upper,`matrix(${normal[0]} ${normal[1]} ${u[0]} ${u[1]} ${v.s.join(' ')})`)+
  g('claude-r15-'+id+'-forearm-return',fore,`matrix(${n[0]} ${n[1]} ${a[0]} ${a[1]} ${v.e.join(' ')})`);
}

export function claudeSleeveVolume(id){
 const v=sleevePatterns[id];if(!v)throw Error('Unknown Claude sleeve '+id);
 const src=v.side==='left'?{s:[54,55],e:[48,91],w:[44,118]}:{s:[83,62],e:[92,94],w:[103,119]};
 const len=Math.hypot(v.e[0]-v.s[0],v.e[1]-v.s[1]),u=[(v.e[0]-v.s[0])/len,(v.e[1]-v.s[1])/len];
 const matrices=[rigid(src.s,src.e,v.s,v.e),rigid(src.e,src.w,v.e,v.w)];
 const defaultLeft=id==='default-left-puff';
 const joint=defaultLeft?'R41: the native cloth paint remains under one locally authored curved linen roll, a concave elbow fold and a cuff return. Distal hand, stub and sewing contour retain their original coordinates.':'Own continuous puff casing and a local compression bowl join the rigid cloth paint; distal native hand and forearm stub are not moved.';
 used.set(id,{kind:'complete long-sleeve cloth mother, skin/rose/lace excluded',source:'1017384-448',sourceDefinition:'shape4',sourcePlacedPathIndices:sleeveEntries.map(e=>e.placedPathIndex),matrices,scale:1,sewingPattern:sleevePatterns[id],joint});
 let out=clip('claude-r5-'+id+'-upper-field',halfPlane(v.e,u,-90,2.2),`<g transform="matrix(${matrices[0].join(' ')})">${namespace(sleevePaint,'claude-r5-'+id+'-upper')}</g>`);
 const fLen=Math.hypot(v.w[0]-v.e[0],v.w[1]-v.e[1]),a=[(v.w[0]-v.e[0])/fLen,(v.w[1]-v.e[1])/fLen],n=[-a[1],a[0]];
 out+=clip('claude-r5-'+id+'-fore-field',halfPlane(v.e,a,-.8,fLen+2),`<g transform="matrix(${matrices[1].join(' ')})">${namespace(sleevePaint,'claude-r5-'+id+'-fore')}</g>`);
 const pressure=sleevePressureReturns(id,v,len,u,fLen,a,n);
 if(defaultLeft)return defaultLeftSleeveTurn(out)+pressure;
 out+=g('claude-r5-'+id+'-continuous-compression-bowl',
  p('M-4.3-2.3C-2.6-4.6 .7-5.9 3.8-2.8C2.6-3.2 1.5-2.1 .8-1.3C-.4-.4-2.1-.4-3.9.3C-2.7-.9-3.5-1.5-4.3-2.3Z','#94744d','none',0,'opacity=".25"')+
  p('M-3.5-.3C-1.4-.9 .6-2.1 2.1-2.5C.3-.7-1.5.6-3.5.9Z','#fff7e5','none',0,'opacity=".82"'),`matrix(${n[0]} ${n[1]} ${a[0]} ${a[1]} ${v.e.join(' ')})`);
 // The same cloth follows the upper-arm cylinder, compresses inside the
 // elbow, and turns toward the cuff. These are a few continuous pressure
 // planes, not a second set of equal-width decorative crease lines.
 const shoulderAxis=[(v.e[0]-v.s[0])/len,(v.e[1]-v.s[1])/len],normal=[-shoulderAxis[1],shoulderAxis[0]];
 const shoulderId='claude-human-'+id+'-sleeve-contact',elbowId=shoulderId+'-elbow';
 out+=`<defs><linearGradient id="${shoulderId}" x1="-5" x2="3" y1="10" y2="8" gradientUnits="userSpaceOnUse"><stop stop-color="#987754" stop-opacity=".56"/><stop offset=".43" stop-color="#b89a75" stop-opacity=".25"/><stop offset="1" stop-color="#fff8e8" stop-opacity="0"/></linearGradient><radialGradient id="${elbowId}" cx="0" cy="-1" r="6.8" gradientUnits="userSpaceOnUse"><stop stop-color="#9b7952" stop-opacity=".46"/><stop offset=".58" stop-color="#c8aa83" stop-opacity=".22"/><stop offset="1" stop-color="#fff7e5" stop-opacity="0"/></radialGradient></defs>`+
  g('claude-human-'+id+'-shoulder-cylinder',p('M-4.4 1.2C-2.7 3.1-2.8 6.2-3.1 10.8C-3.6 16.1-2.6 20.8-.5 25.7C-3.5 23.4-5.2 17.9-5.1 13.1C-5.1 8.5-5.8 4.2-4.4 1.2Z',`url(#${shoulderId})`),`matrix(${normal[0]} ${normal[1]} ${shoulderAxis[0]} ${shoulderAxis[1]} ${v.s.join(' ')})`)+
  g('claude-human-'+id+'-elbow-load',p('M-4.6-2.5C-2.9-5 .2-6.1 4.5-3.5C3.4-3.1 2.1-2.2 1.2-.8C-.3 1.2-2.4 2.7-4.7 2.7C-3 1.1-2.4-.6-4.6-2.5Z',`url(#${elbowId})`)+p('M-3.8 1.6C-1.4 1.8 .8 .6 2.1-.9C1.1 1.4-.8 2.5-3.5 2.7Z','#fff9e9','none',0,'opacity=".78"'),`matrix(${n[0]} ${n[1]} ${a[0]} ${a[1]} ${v.e.join(' ')})`);
 const facingId='claude-r4-'+id+'-sleeve-facing',end=Math.max(4,fLen-1.2);
 const facing=`M-3.7 1.6C-4.5 ${end*.33} -4.1 ${end*.69} -3.3 ${end}L-2.1 ${end+.2}C-3.1 ${end*.68} -2.9 ${end*.34} -2.6 3.2Z`;
 out+=`<defs><linearGradient id="${facingId}" x1="-4.5" y1="0" x2="-1.7" y2="0" gradientUnits="userSpaceOnUse"><stop stop-color="#a98a63" stop-opacity=".62"/><stop offset=".5" stop-color="#cbb18a" stop-opacity=".48"/><stop offset="1" stop-color="#fff9e9" stop-opacity=".12"/></linearGradient></defs>`+
  g('claude-r4-'+id+'-lower-return-facing',p(facing,`url(#${facingId})`)+p(`M-2.9 4.1C-3.2 ${end*.36} -3 ${end*.7} -2.2 ${end-.5}L-1.8 ${end-.7}C-2.7 ${end*.66} -2.7 ${end*.35} -2.5 4Z`,'#fff9e9','none',0,'opacity=".7"'),`matrix(${n[0]} ${n[1]} ${a[0]} ${a[1]} ${v.e.join(' ')})`);
 return out+pressure;
}
export function claudeWhiteBodice(id,boundary){
 used.set(id,{kind:'complete fitted white shirt mother paint under the own cape/jabot/corset',source:'1001072-442',sourceSvgSha256:hash(whiteBytes),scale:1,rigidTransform:'identity',ownBoundary:boundary,authoredContactPlanes:'20261110: curved underarm compression, bust lift, waist-corset contact and returned small fold; no anatomy silhouette edits.'});
 const contact='claude-human-'+id+'-contact',lift=contact+'-lift';
 const volume=`<defs><linearGradient id="${contact}" gradientUnits="userSpaceOnUse" x1="58" y1="77" x2="69" y2="82"><stop stop-color="#ac8b62" stop-opacity=".52"/><stop offset=".49" stop-color="#d9c09a" stop-opacity=".22"/><stop offset="1" stop-color="#fff8e8" stop-opacity="0"/></linearGradient><radialGradient id="${lift}" gradientUnits="userSpaceOnUse" cx="73" cy="76.5" r="13"><stop stop-color="#fffbed" stop-opacity=".84"/><stop offset=".64" stop-color="#fff7e6" stop-opacity=".26"/><stop offset="1" stop-color="#fff7e6" stop-opacity="0"/></radialGradient></defs>`+
  p('M57.4 70.1C58.6 74.5 62.1 76.8 63.7 80.2C65.2 83.1 64.6 85.6 62.6 88.6L59.9 88.5C61.6 85.1 61.1 82.7 59.6 80C58.2 77.4 57.6 73.8 57.4 70.1Z',`url(#${contact})`)+
  p('M67.6 70.7C72.6 69.8 79.1 71.5 80.7 75.4C81.6 79.2 78.1 82 73.6 83.4C69.2 83.1 66.1 80.2 66 77.5C65.8 74.9 66.7 72.5 67.6 70.7Z',`url(#${lift})`)+
  p('M60.3 86.6C64.1 88.1 68 88.7 72.1 88.1C75.6 87.5 78.5 86.4 80.9 84.8L81.1 87.6C75.5 90.1 67.5 90.8 60.4 88.7Z','#a98a63','none',0,'opacity=".28"')+
  p('M60.3 83.1C61.8 84.2 63.6 84.9 66 85.2C64.6 85.6 62.4 85.2 60.5 84.5Z','#fff9e9')+
  p('M80.9 77.7C79.4 81.6 77.7 83.6 76 85.1C78.7 84.2 80.7 81.9 81.6 79.2Z','#cbb18a','none',0,'opacity=".61"');
 return clip('claude-r5-'+id+'-sewing-boundary',boundary,namespace(strip(whiteBytes.toString()).replace(/#[a-f\d]{6}/gi,whiteTone),'claude-r5-'+id+'-native-white-shirt')+volume);
}
export function claudeSkirtPressure(id,boundary){
 used.set(id,{kind:'six native waist-hung long pressure/return planes',source:'1017384-430',sourceSvgSha256:hash(skirtBytes),sourcePlacedPathIndices:skirtEntries.map(e=>e.placedPathIndex),rigidTransform:'translate(0 17)',scale:1,outerOpacity:.66,fillDerivation:'Original black planes recolored warm brown; six relative source alpha levels and original paint order retained under uniform .66 opacity. No skirt silhouette, scalloped border, roses or lace substituted.',ownBoundary:boundary,authoredLoadPlanes:'20261110: one curved side-to-front skirt turn, unequal central weight line and local hem return; continuous from waist rather than repeated full-length bands.'});
 const paint=skirtEntries.map(placed).join('').replaceAll('#000000','#674e36');
 const turn='claude-human-'+id+'-turn';
 const load=`<defs><linearGradient id="${turn}" gradientUnits="userSpaceOnUse" x1="58" y1="147" x2="68" y2="150"><stop stop-color="#b69973" stop-opacity="0"/><stop offset=".41" stop-color="#bd9f79" stop-opacity=".25"/><stop offset=".58" stop-color="#fff8e7" stop-opacity=".69"/><stop offset="1" stop-color="#fff8e7" stop-opacity="0"/></linearGradient></defs>`+
  p('M64 109C64.5 127.7 60.5 145.3 57.1 162.8C54 178 47.2 192.1 42.4 204C48 197.4 54.3 183 58.1 168.8C62.6 152.8 66.3 134.5 67 117.8Z',`url(#${turn})`)+
  p('M68.3 111.7C66.8 124.8 67.6 142.7 68.6 158.4C69.5 175.6 69.8 190.9 67.8 205.9C70.2 193.7 71 181.3 70.4 169.3C69.7 152 67.6 132.7 69.2 118.4Z','#997b57','none',0,'opacity=".14"')+
  p('M59.2 199.3C63.2 200.9 66.6 201.3 69.7 200.7L69.5 202.1C66 202.9 62.6 202.3 59.2 201Z','#d0b690','none',0,'opacity=".48"');
 return clip('claude-r5-'+id+'-inner-pressure',boundary,`<g opacity=".66" transform="translate(0 17)">${namespace(paint,'claude-r5-'+id+'-native-waist-volume')}</g>`+load);
}
export function claudeOverdrapeVolume(side,held=true){
 const shade=(d,a)=>p(d,'#765637','none',0,`opacity="${a}"`);
 if(side==='left')return g('claude-r5-waist-hung-left-pressure',
  shade('M65.8 106.2C64.1 122.1 65.8 133.3 60.9 146.7C56 160.5 53.8 172.5 47 182.6C45.6 184.3 43.6 185.6 40.6 185.5C46.9 175.7 47.7 165.1 51.7 153.3C56.3 139.6 61 128.6 62 114.6Z',.13)+
  shade('M64.7 116.8C65.8 130.1 62.2 143.5 57.8 156.8C54.6 167 52.2 176.3 47.3 182.4C51.3 178.9 54.3 172 56.6 164.8C59.2 157.2 62.4 149.4 63.8 140.1C65.5 130.1 65 122.5 64.7 116.8Z',.25)+
  shade('M51.8 150.9C48.3 162.8 44.5 172.9 38.1 182.4C42.2 181.1 45.6 176.2 47.3 171.9C49.7 166.4 49.4 157.7 51.8 150.9Z',.11)+
  p('M60.3 143.3C57.1 158.5 52.4 172.4 47.2 180.4L45.7 182C50.2 174.4 54.7 160.3 57.5 149.1Z','#aa8b64','none',0,'opacity=".45"')+
  p('M59.9 146.2C56.5 160.3 52.4 172.1 48.1 179.5L47.6 180.2C51.1 172.5 55 160.3 58.2 149.7Z','#fff9e9','none',0,'opacity=".76"')+
  p('M63.7 119.7C63.5 132.3 59.8 146 55.2 158.2C58.3 146 60.5 134 61.8 125.8Z','#fff9e9','none',0,'opacity=".78"'));
 if(held)return g('claude-r5-palm-pulled-right-pressure',
  shade('M96.3 131.1C94.8 138.3 91.4 139.5 91.2 149.9C91.2 160.2 98.2 172.7 99.9 181.2C96.5 179.8 91.7 173.5 89.7 167.2C85.9 154.5 86.4 143.5 90.9 136.1Z',.17)+
  shade('M96.5 132.1C93.1 137.6 91.8 143 92.4 148.6C93.2 157.7 96.6 168.6 100.4 178.8C95.6 170.6 91 159.7 90.7 151.6C90 142.1 91.5 136.8 96.5 132.1Z',.22)+
  shade('M79.1 109.3C78.6 125.3 79.7 138.2 82.5 149.3C85.4 160.7 91.8 177.8 96.1 182.5C92.3 171.4 87.9 161.4 86.7 152.2C84.4 138.1 79.8 121.9 79.1 109.3Z',.1)+
  p('M91.5 141.3C90.4 151.7 93.7 165.4 98.7 177.9L99.2 180.2C94.2 170.4 89.6 155.9 90 147.5Z','#aa8b64','none',0,'opacity=".46"')+
  p('M95.2 136.8C92.5 143.4 92.6 150.4 94.4 156.9C92 152.8 90.7 142.9 95.2 136.8Z','#fffbed','none',0,'opacity=".82"'));
 return g('claude-r5-waist-hung-right-pressure',
  shade('M79 106.7C80.3 120.9 81.3 134.6 85.3 149.1C88.7 161.6 96.5 173.4 100.1 181.6C94.4 180.1 88.2 169.6 85.3 160.8C80.3 145.8 79.3 129.2 77.2 115.8Z',.16)+
  shade('M83 120.5C84.2 137.2 87.2 153.2 93.1 165.1C96.1 171.4 100.6 177.2 102.2 181.7C99 178.9 95.5 174.9 93.5 171.2C86.1 157.1 83.7 140.9 83 120.5Z',.23)+
  shade('M87.4 146C86.7 155.8 90.4 166.4 95.5 173.2C91.2 165.1 90.1 156.3 87.4 146Z',.11)+
  p('M85.8 140.2C87.4 155.4 93.4 172.7 99 181.1L100.2 181.9C96.1 173.7 90.2 157.6 87.9 145.6Z','#aa8b64','none',0,'opacity=".42"')+
  p('M87.3 144.1C89.1 158.1 94.6 173.1 99.1 180.7L99.7 181.1C95.8 172.6 90.4 157.4 88.7 147.2Z','#fff9e9','none',0,'opacity=".68"'));
}
export function claudeJabot(){
 const foldTone='claude-r07-jabot-linen-face';
 const returnTone='claude-r07-jabot-short-return';
 used.set('r07-jabot-native-study',{kind:'self-authored unequal chest frill faces, folded returns and bodice contact shade',visualReferences:[{source:'1001072-442',shape:'shape0',placedPathIndex:0,subpathIndex:13,region:[73.147,92.732,79.492,103.29],svgSha256:'0c9ba77d4c610819eb530542bf9e71999cc12f64ef42db383cafc139b0f07a5b'},{source:'1018139-421',shape:'shape0',placedPathIndex:2,subpathIndex:4,region:[52.3,106.55,59.9,121.9],svgSha256:'f659a012bc180e693c643a13c58edc4afba693d50ab882520477657bc0e701a1'}],geometryTransfer:'none; native pressure convergence, staggered ruffle returns and short dark seams studied visually, then drawn for the existing Claude neckline and chest',connectivity:'Existing outer frill boundary, tie/collar root and thorax transform retained. A small falling cast belongs to top and ends above the corset.'});
 const boundary='M66.7 66.5C65.8 69 64.8 71.5 65.6 74.2C64.72 74.89 64.16 75.56 64.51 76.38C65.25 78.13 65.09 80.61 66.9 82.2C65.93 82.43 65.57 83.16 65.92 83.98C67.29 86.63 69.5 87.51 71.28 87.13C72.63 86.72 73.72 85.09 73.26 84.05L72.8 81.8C74.1 79.4 75 76.1 73.3 73.7L75.1 71.7C74.7 69.4 72.8 67.6 70.8 66.5Z';
 // Native 1001072 pressure planes converge rather than form equal U bands.
 // Native 1018139 turns have staggered lengths and a short undercut at the
 // overlapping edge. Retain our own frill outline and neck attachment.
 const folds=[
  ['M66.1 81.65C67.7 81.9 69.7 83.7 71 83C72.4 82.4 72.83 81.62 73.05 80.9C73.5 83.8 72.2 86.3 70.5 86.4C69.1 86.5 67.5 84.4 66.1 81.65Z',
   'M70.7 83.1L72.6 81.85C72.6 83.5 72.9 84.3 73 84.9C72 87.35 70.1 86.75 68.1 84.6C70 86.25 70.9 85.65 71.16 85.22C71.53 84.65 71.12 83.78 70.7 83.1Z',
   'M67.3 82.76Q68.88 83.35 69.53 83.82M71.61 85.1l.64-.81'],
  ['M64.9 76.3C66.5 76.2 68.1 78 69.1 78.55C70.6 79.4 72.8 78.4 74.15 76.5C74.12 79 73.1 80.2 71.7 80.45C69.9 80.8 68 79.8 66.9 79.3C66.7 80.4 67.5 81.4 68.3 82C66 81.5 65.3 78.7 64.9 76.3Z',
   'M71.5 78.4C72.63 78.01 73.55 77.5 74 76.65C74.1 78.1 73.6 79.5 72.6 80L70.25 81.45L69.7 80.1C72.75 79.75 72.05 79.1 71.5 78.4Z',
   'M65.51 76.94C66.73 77.38 67.74 78.43 68.65 78.81M72.78 78.56l.5-.53'],
  ['M65.65 71.6C66.75 71.7 68.3 73.7 69.7 74.1C71.2 74.5 72.85 73.8 74.05 73.1C74.6 75.6 72.25 76.4 71.2 76.29C69.13 76.04 67.15 75.3 65.65 71.6Z',
   'M65.8 73.3C67.1 74.9 68.65 75.3 70.1 75.5L69.6 76.2C67.8 75.9 66.8 75.3 65.8 73.3Z',
   'M70.82 74.69Q72.23 74.58 73.09 73.98']
 ];
 return g('claude-r07-unequal-linen-jabot',
  `<defs><linearGradient id="${foldTone}" x2=".4" y2="1"><stop stop-color="#f2e3cf"/><stop offset=".38" stop-color="#fff8ed"/><stop offset=".8" stop-color="#ebdac4"/><stop offset="1" stop-color="#d6bea2"/></linearGradient><linearGradient id="${returnTone}" x2="1" y2=".6"><stop stop-color="#aa9178"/><stop offset=".58" stop-color="#c5ad93"/><stop offset="1" stop-color="#997e66"/></linearGradient><linearGradient id="claude-r07-jabot-cast" gradientUnits="userSpaceOnUse" x1="70" y1="85" x2="70" y2="89"><stop stop-color="#8d765e" stop-opacity=".33"/><stop offset="1" stop-color="#bc9f7e" stop-opacity="0"/></linearGradient></defs>`+
  p('M66.43 83.57C68.02 85.66 70.22 86.9 71.91 85.67L73.38 85.08C73.7 87.08 72.64 88.31 70.99 88.4C68.85 88.44 67.1 86.31 66.43 83.57Z','url(#claude-r07-jabot-cast)')+
  p(boundary,'#f0dec9','#ac8c70',.22)+clip('claude-r54-jabot-crease-limit',boundary,folds.map(([face,returning,glint],i)=>
   g('jabot-fold-'+i,p(face,`url(#${foldTone})`)+p(returning,`url(#${returnTone})`,'none',0,`opacity="${[.86,.76,.63][i]}"`)+l(glint,'#fff9ef',.2))).join('')+
   p('M65.17 77.09C65.51 78.92 66.31 80.49 67.22 81.08L66.77 79.35L67.57 79.75C66.87 78.7 65.87 77.83 65.17 77.09Z','#b69c81','none',0,'opacity=".62"')+
   l('M70.51 80.47Q72.42 80.38 73.31 79.36M71.49 85.78Q72.24 85.33 72.55 84.56','#967b62',.16)));
}
export function claudeVolumeProvenance(){
 return {sources:[{id:'1001072-442',svg:whiteFile,svgSha256:hash(whiteBytes)},{id:'1017384-448',svg:redSleeveFile,svgSha256:hash(redSleeveBytes)},{id:'1017384-430',svg:skirtFile,svgSha256:hash(skirtBytes)}],inspectionFile:bankFile,inspectionSha256:hash(fs.readFileSync(bankFile)),placements:[...used.values()],notes:'Own Claude ivory/orange/black tailoring remains the same garment in standard and compatible poses. Original source d/paint are transparently retained where used; source truth does not assign an art score.'};
}

import fs from'node:fs/promises';import path from'node:path';import crypto from'node:crypto';import{fileURLToPath}from'node:url';
const source=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),root=path.resolve(source,'../../../..'),baseline=path.join(root,'ai-workspace/runtime/ai/seed/v-47a799e44cc0c3a3'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
if(sha(await fs.readFile(path.join(baseline,'character.svg')))!=='3ad6e232784a23c901689a6daba47bb4ddd74b908cac1d068575214c39236377')throw new Error('Expected adopted R23 Seed');
const p=(d,c,extra='')=>`<path d="${d}" fill="${c}" ${extra}/>`;
const line=(d,c,w=.2,extra='')=>p(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}`);
const ring=(x,y,rx,ry,c,w=.22)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const defs=`<defs><linearGradient id="seed-r24-board-rim" x1="0%" y1="15%" x2="100%" y2="80%"><stop stop-color="#b7b0c5"/><stop offset=".27" stop-color="#78748c"/><stop offset=".7" stop-color="#aea8c0"/><stop offset="1" stop-color="#57566d"/></linearGradient><linearGradient id="seed-r24-board-face" x1="15%" y1="0%" x2="85%" y2="100%"><stop stop-color="#faf8fd"/><stop offset=".6" stop-color="#eeeaf6"/><stop offset="1" stop-color="#dad7e9"/></linearGradient><linearGradient id="seed-r24-recorder-shell" x1="0%" y1="0%" x2="100%" y2="35%"><stop stop-color="#a6a3b6"/><stop offset=".2" stop-color="#8a879c"/><stop offset=".73" stop-color="#76758b"/><stop offset="1" stop-color="#4c526a"/></linearGradient><linearGradient id="seed-r24-webbing"><stop stop-color="#4e54a0"/><stop offset=".45" stop-color="#7182c8"/><stop offset="1" stop-color="#414f91"/></linearGradient></defs>`;
const board=`<g data-component="seed-r24-drawing-board" transform="translate(4.2 6.3) rotate(-18)">`+
 p('M.2 -.05Q7.4 -.45 14.7 .05L15.7 21.9L15.1 22.5L.3 22.7L-.35 21.9Z','#4a4d64','stroke="#4f4c66" stroke-width=".37" stroke-linejoin="round"')+
 p('M.3 .1L14.6 .1L15.1 21.8L.15 22.05Z','url(#seed-r24-board-rim)')+
 p('M1.35 1.4L13.55 1.4L13.7 20.8L1.2 21Z','url(#seed-r24-board-face)','stroke="#b2adc7" stroke-width=".24"')+
 line('M1.9 2.2H12.9V20.1H1.9Z','#cdc7db',.16)+
 `<rect x="4.5" y="-.7" width="6.3" height="1.7" rx=".35" fill="#62657f" stroke="#4f5572" stroke-width=".22"/><rect x="4.8" y="-.65" width="5.5" height=".85" rx=".25" fill="#9c98bf"/>`+
 line('M5.4 -.2H9.6','#e0deed',.18)+
 // Faint thumbnail studies identify a drawing surface, not a second display.
 line('M2.8 4.1H7.1V8.7H2.8ZM8.1 4.1H12.2V8.7H8.1ZM2.8 9.7H7.1V13.8H2.8ZM8.1 9.7H12.2V13.8H8.1Z','#bcb4d0',.13,'opacity=".85"')+
 line('M3.7 7.4Q3.2 5.8 4.2 5.1L4.5 4.6L5.1 5.2Q6.2 5.1 6.2 6.1L5.8 7.5ZM8.8 7.4L9.2 5.6L9.8 4.8L10.4 5.7Q11.4 5.9 11.3 7.1L10.7 7.6M3.4 12.9L4.1 11L4.8 10.6L5.6 11.5L6.1 12.8M8.8 12.8Q8.7 11.2 9.7 10.8Q11 10.3 11.4 11.8L10.6 12.9Z','#b9b1ce',.15)+
 ring(4.4,16.9,1.1,1.2,'#7a79c7',.7)+line('M4.7 15.8Q5.8 16 5.4 17.4','#80c8d8',.72)+
 `<text x="3.0" y="20" fill="#6671ab" font-family="Arial" font-size="1.8">SEED</text>`+
 line('M1.3 21.8L14.5 21.6M.5 2.4L.5 18.9','#dedeea',.2)+
 p('M1.45 1.7L3.1 1.7L1.5 3.25ZM13.4 1.7L13.4 3.3L11.9 1.7Z','#d5d1e4')+'</g>';
const recorder=`<g data-component="seed-r24-recorder" transform="translate(-3.8 11.3) rotate(-7)">`+
 p('M.2 .3Q.2 -.3 .85 -.45L6 -.45Q6.7 -.4 6.8 .3L7.05 13Q6.9 13.7 6.25 13.8L.7 13.8Q0 13.6 0 12.9Z','#39465b','stroke="#3c455d" stroke-width=".3"')+
 `<rect x=".15" y="-.4" width="6.1" height="13.5" rx=".65" fill="url(#seed-r24-recorder-shell)" stroke="#575e77" stroke-width=".24"/><rect x=".8" y=".8" width="4.7" height="5.5" rx=".25" fill="#273349" stroke="#454b62" stroke-width=".2"/><path d="M1.2 1.3H5.1V5.7H1.2Z" fill="#182f44"/>`+
 line('M1.6 4.5V3.7M2.05 4.8V2.9M2.5 4.3V3.4M2.95 5V2.6M3.4 4.6V3.2M3.85 4.2V3.6M4.3 4.7V3M4.75 4.3V3.6','#75bac8',.18)+
 line('M1.65 1.8H3.7M1.9 5.95H3.8','#a9bdca',.16)+
 p('M1.15 7.4L2.15 7.4L1.65 8.2ZM4.2 7.4L5.2 7.4L4.7 8.2Z','#d0ccd8')+
 `<circle cx="3.15" cy="9.7" r="1.18" fill="#4a526b" stroke="#525d78" stroke-width=".22"/><circle cx="3.15" cy="9.7" r=".66" fill="#787f99"/><circle cx="1.25" cy="9.3" r=".25" fill="#c0989c"/><circle cx="5.2" cy="9.3" r=".24" fill="#d4d0d7"/><circle cx="1.6" cy="11.6" r=".25" fill="#c2c3d4"/><circle cx="4.9" cy="11.6" r=".25" fill="#c2c3d4"/>`+
 line('M.6 .4L.6 12.35M6.15 1.2V11.8','#c9c6d5',.17)+ring(3.25,-1.0,.7,.6,'#647089',.28)+ring(3.25,14.3,.6,.65,'#65718b',.26)+'</g>';
const chain=`<g data-component="seed-r24-recorder-chain">`+
 line('M-.7 -.6C-.8 3.1 -1.8 7.6 -2.5 10.8','#3d4b63',.28)+
 [[-.65,.1],[-.85,1.8],[-1.12,3.5],[-1.5,5.2],[-1.84,6.9],[-2.18,8.6]].map(([x,y])=>ring(x,y,.4,.65,'#b3b8ca',.18)).join('')+
 line('M-1.0 .4L-2.3 9.5','#d3d5df',.1)+'</g>';
const tag=`<g data-component="seed-r24-recorder-tag">`+
 ring(1.15,25.7,.6,.9,'#6a7896',.3)+
 p('M-.1 26.5L2.2 26.3L3.6 38.2L.7 38.6Z','url(#seed-r24-webbing)','stroke="#4f5d97" stroke-width=".25"')+
 p('M.25 27.2L1.95 27.1L2.35 29L1.4 29.9L.5 29.3Z','#9ddde1')+ring(1.2,28.1,.44,.52,'#eef8f5',.32)+
 line('M1.2 31L2.2 30.9M1.3 32.1L2.3 32M1.45 33.2L2.4 33.1M1.6 34.3L2.55 34.2','#e0e8f4',.31)+'</g>';
const carrier=`<g data-component="seed-r24-board-carrier">`+p('M.4 .2L2.3 -.15L12.7 3.25L12.2 5.4L10 5.9L8.5 3.9Z','#5b5ba2','stroke="#515680" stroke-width=".26"')+p('M1 .5L2.1 .25L11.8 3.55L11.3 4.45L9.2 3.4Z','#8e8ac2')+line('M8.6 4.2L10.6 5.1','#bfc0de',.22)+'</g>';
const tools=defs+carrier+board+chain+recorder+tag;
function range(s,re){const m=re.exec(s);if(!m)throw new Error('Missing owning device group');const tokens=/<g\b[^>]*>|<\/g>/g;tokens.lastIndex=m.index;let depth=0;for(let t;t=tokens.exec(s);){depth+=t[0].startsWith('</')?-1:1;if(!depth)return[m.index,tokens.lastIndex,m[0]];}throw new Error('Unclosed device group');}
function replace(s,re,fn){const[a,b,open]=range(s,re);return s.slice(0,a)+fn(s.slice(a,b),open)+s.slice(b);}
const standard=await fs.readFile(path.join(baseline,'parts/prop.svg'),'utf8');
const next=replace(standard,/<g id="r08-waist-device-and-hanging-straps">/,(old)=>{
 const first=old.match(/<path\b[^>]*\/>/)[0];const [a,b]=range(old,/<g data-component="r15-garment-seed-waist-use-load">/);
 return `<g id="r08-waist-device-and-hanging-straps">${first}${old.slice(a,b)}<g data-component="seed-r24-waist-tool-pair" transform="translate(87.6 102.5)">${tools}</g></g>`;
});
const writes=[[path.join(source,'parts/prop.svg'),next]];const manifest=JSON.parse(await fs.readFile(path.join(baseline,'compatibility/manifest.json'),'utf8'));
for(const[id,pose]of Object.entries(manifest.poses)){
 const file='compatibility/'+pose.layers.prop,before=await fs.readFile(path.join(baseline,file),'utf8');
 const inboard=['native-body-8','native-body-10','native-body-12'].includes(id),offset=inboard?-5:6;
 const after=replace(before,/<g data-component="seed-native-waist-mounted-device"[^>]*>/,(old,open)=>{
  const mount=p('M-1.1 .1C.3 -.5 1.8 -.6 3.3 .1L4 2.5L2.4 3.5L.3 2.9Z','#6b75a4','stroke="#3f456d" stroke-width=".38"');
  return open+mount+(inboard?'':line('M2.5 .7L5.5 1.1','#626c9d',1.1))+`<g data-component="seed-r24-waist-tool-pair" transform="translate(${offset} .8) scale(.72)">${tools}</g></g>`;
 });
 writes.push([path.join(source,file),after]);pose.hashes['layers.prop']=sha(after);pose.provenance.push({round:'R24',findingId:'se23-r-device',part:'prop / independent recorder and drawing board',method:'Retain exact mascot/hand-contact artwork and the original native waist-mounted-device parent transform. The drawing board has a broad pale thumbnail plane and top carrier; recorder is a separate dark display/button body with chain and dangling blue tag. Compact 0.72 layout is specific to the existing target mount. On the three screen-right plush poses the tool pair hangs inboard of that same waist anchor to leave the existing face and fingers clear; other targets hang outboard. Body, pose and hands do not move.',deviceScale:.72,deviceLocalOffset:[offset,.8],clearanceMode:inboard?'inboard, clears screen-right plush':'outboard',originalMountTransform:before.match(/<g data-component="seed-native-waist-mounted-device"[^>]*>/)?.[0]});
}
for(const[file,text]of writes)await fs.writeFile(file,text);await fs.writeFile(path.join(source,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');console.log({standard:true,compatibility:Object.keys(manifest.poses).length,onlyDeviceSubtreesChanged:true});

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

const source=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const root=path.resolve(source,'../../../..');
const baseline=path.join(root,'ai-workspace/runtime/ai/seed/v-6ecc75224d395ac7');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
if(sha(await fs.readFile(path.join(baseline,'character.svg')))!=='b0fc63b16a6c0685a4b4ed2cd8e4a2699e3a474de29605f64f65b28ecb84a249')throw new Error('Expected adopted R21 Seed');
const paint=(d,fill,extra='')=>`<path d="${d}" fill="${fill}" ${extra}/>`;
const line=(d,c,w=.22,extra='')=>paint(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}`);
const gradient=(id,coordinates,stops)=>`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" ${coordinates}>${stops.map(([at,color,opacity=1])=>`<stop offset="${at}" stop-color="${color}" stop-opacity="${opacity}"/>`).join('')}</linearGradient>`;
const circle=(x,y,r,c,o=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/>`;

const cyanTail='M58.96 95.31Q65.5 96.52 75.96 94.38C70.35 101.76 61.26 107.66 54.86 114.74C47.7 122.99 41.68 135.94 32.79 153.4C33.62 145.18 34.79 140.8 37.5 133.82C40.55 124.16 46.15 114.97 50.37 107.83Z';
const violetTail='M77.83 96.72L80.61 94.4C85.6 107.01 88.4 119.27 91.28 128.35C93.3 134.21 95.05 140.94 100.34 153.04C96.43 151.79 92.82 147.76 90.4 144.19C86.51 136.23 84.51 128.7 81.63 119.94C79.1 111.51 76.74 104.56 75.76 100.12Z';
const cyanFront='M75.7 96.2L80 94.8C81.7 102 86.1 111.7 88.9 120.5L81.4 124.4L75.3 126.5C76.4 117.1 75 108.6 71.9 100.6Z';
const whiteFlap='M58.9 95Q68.2 98.2 80.1 93.7C75.8 100.4 66.6 108 58.6 114.2Q51.2 120.2 45.1 124.1C46.6 118.5 49.6 111.3 52.9 105.1Z';
const defs='<defs>'+gradient('seed-r22-tail-cyan','x1="39" y1="108" x2="37" y2="153"',[[0,'#8c95c7',.27],[.36,'#98d9e3',.36],[.72,'#61bfce',.46],[1,'#7dcfd7',.55]])+
 gradient('seed-r22-tail-violet','x1="82" y1="101" x2="98" y2="154"',[[0,'#5d64af',.33],[.4,'#c4d8ee',.32],[.72,'#8a79c3',.62],[1,'#a8abd7',.67]])+
 gradient('seed-r22-front-cyan','x1="76" y1="96" x2="86" y2="124"',[[0,'#589abd',.5],[.34,'#6cc7d5',.29],[.62,'#8adbe0',.4],[1,'#88c4dc',.54]])+
 gradient('seed-r22-white-wrapped','x1="60" y1="97" x2="56" y2="121"',[[0,'#bfc8de'],[.25,'#ecf0f8'],[.54,'#fafafd'],[.76,'#e6e9f4'],[1,'#bfc5de']])+
 gradient('seed-r22-bias-hem','x1="76" y1="98" x2="46" y2="124"',[[0,'#7575b7'],[.34,'#a79ecf'],[.7,'#706ba7'],[1,'#635d9c']])+
 `<clipPath id="seed-r22-cyan-front-clip">${paint(cyanFront,'white')}</clipPath><clipPath id="seed-r22-white-flap-clip">${paint(whiteFlap,'white')}</clipPath></defs>`;

const tails=`<g data-component="seed-r22-separated-tail-shells">`+
 paint(cyanTail,'url(#seed-r22-tail-cyan)','stroke="#789cb5" stroke-width=".22"')+
 paint(violetTail,'url(#seed-r22-tail-violet)','stroke="#7d8bb3" stroke-width=".23"')+
 // Narrow returns open at different heights. The original rear-tail silhouettes
 // stay under these transparent faces and never move the supported leg parcels.
 paint('M54.4 115.5C48.8 123.6 43.7 135.5 37.1 147.9L32.79 153.4L34.5 146.6C39 138.7 44.5 126.2 49.6 120.3Z','#def5f6','opacity=".59"')+
 paint('M38.5 136.1C37.1 141.6 35.2 146.8 34.1 150.2L35.3 146.6C36.8 142.8 37.6 141.1 39.3 138.5Z','#4c8ba9','opacity=".48"')+
 paint('M45 127.3C42.7 132.2 39.4 137.3 37.9 140.8Q39.2 133.9 45 127.3Z','#c3e7e9','opacity=".45"')+
 paint('M78.1 99.5C81.7 110.8 83.3 121.1 86.8 131.6C84.5 129.1 84.3 124.6 83.5 120.2C82.4 112.5 80.8 105.8 78.1 99.5Z','#e4f0fa','opacity=".59"')+
 paint('M89.4 127.6C92.2 137.4 95.3 147.2 100.34 153.04L98.3 151.9C93.1 145.8 91.1 137.8 89.4 127.6Z','#e8e6f6','opacity=".62"')+
 paint('M90.2 144.5Q94.1 152.2 101.5 158.2C97.1 156.5 91.5 150.9 89.8 146.1Z','#4f659b','opacity=".31"')+
 line('M51.4 118.9Q48.1 123.7 46.3 127.9M42.5 135.3L39.8 141M36.2 148.2L33.3 152.2M84 112.5L85.8 121M91.7 134.7L93.8 141.2M97.6 149.3L99.6 152.1','#eef9fc',.2,'opacity=".75"')+
 // These circles are the reference's printed halftone, not a cloth texture.
 [[36.4,142.5,.26],[35.2,144,.32],[36.7,145.3,.38],[34.7,146.2,.44],[35.7,147.5,.42],[34,148.3,.55],[33.8,150,.4],[37.6,143.3,.22],[38.3,141.8,.19]].map(([x,y,r])=>circle(x,y,r,'#e6f5f1',.62)).join('')+
 [[91.6,136.3,.25],[92.5,138.2,.32],[93.6,139.3,.4],[92.4,140,.31],[94.8,141,.48],[93.7,142.1,.45],[96,143.1,.52],[95.1,144.2,.42],[97.1,145,.51],[98,147,.39]].map(([x,y,r])=>circle(x,y,r,'#e8e8f5',.67)).join('')+
 line('M95.2 146.4A1.4 1.7 -28 1 1 97.2 148.8','#dceaf5',.72)+line('M97.2 148.8A1.4 1.7 -28 0 1 95.2 146.4','#88d3df',.72)+'</g>';

const front=`<g data-component="seed-r22-independent-cyan-front">`+
 paint(cyanFront,'url(#seed-r22-front-cyan)','stroke="#729ab5" stroke-width=".22"')+
 `<g clip-path="url(#seed-r22-cyan-front-clip)">`+
 paint('M76.4 99.6C78 106.6 80.9 116.8 81.4 124.4L79.7 125.1C79.3 115.6 76.6 106.4 74.9 101Z','#72c5d9','opacity=".34"')+
 paint('M79.5 97C82.1 105.4 85 114.3 87.7 121.1L85.8 122.1C84 112.5 81.3 103.8 79.5 97Z','#edf8fa','opacity=".5"')+
 paint('M75.5 124.3Q81.7 123 88.3 119.9L88.9 120.5L81.4 124.4L75.3 126.5Z','#777cb8','opacity=".67"')+
 line('M77.4 103.8C79.1 109.8 80.1 115.8 80.7 121.8','#d6f4f5',.25,'opacity=".75"')+'</g>'+
 line('M80 94.8C81.7 102 86.1 111.7 88.9 120.5L81.4 124.4L75.3 126.5','#e4f2f7',.45)+
 paint('M75.3 126.5L77 125.1L81.4 124.4L80.2 126.4L76.6 128.1Z','#7989b2','opacity=".62"')+
 line('M76.6 127.7L79.9 126.2','#cbdcea',.25)+'</g>';

const white=`<g data-component="seed-r22-diagonal-white-overlap">`+
 line('M79.8 94.8C74.8 101.8 66.9 108.6 58.8 114.9Q51.4 121 45.7 124.7','#58638f',.68,'opacity=".24"')+
 paint(whiteFlap,'url(#seed-r22-white-wrapped)','stroke="#8c96b4" stroke-width=".24"')+
 `<g clip-path="url(#seed-r22-white-flap-clip)">`+
 paint('M59.9 95.9Q67.1 98.2 75.9 95.2C72.7 98.5 68.4 101.3 64.6 103.6C62.5 102.4 61.5 99.1 59.9 95.9Z','#b4bfd8','opacity=".5"')+
 paint('M65.2 99.4C62.3 103.2 58.9 107.3 56.2 109.3L58.1 108.5C61.9 105.3 63.4 102.2 65.2 99.4Z','#8d9cbd','opacity=".48"')+
 paint('M65 100.6C62.7 104 59.8 107.2 57.8 108.4C60.5 107.4 63.9 103.7 65 100.6Z','#fcfcff')+
 paint('M53.2 109C50.8 113.9 49.1 117.9 47.6 121.6L49.6 120.2C50.6 116 51.7 112.9 53.2 109Z','#f9fbfd')+
 paint('M62.3 107.5C59.2 109.8 56.5 112.3 54.4 114.4L55.7 114C58.4 112.1 60.5 109.9 62.3 107.5Z','#c5cbdf','opacity=".66"')+'</g>'+
 paint('M80.1 93.7C75.8 100.4 66.6 108 58.6 114.2Q51.2 120.2 45.1 124.1L45.7 122.8Q51.8 118.5 58.4 113C66.2 106.8 75.1 99.6 79.3 93.9Z','url(#seed-r22-bias-hem)')+
 line('M78.1 96.2C72.8 102.8 65.2 108.6 57.1 114.9M55.6 116.1L50.2 120.2','#e3dff0',.2,'opacity=".86"')+
 paint('M45.1 124.1L47 122.8L48.7 120.8L47 123.5L44.7 125.1Z','#7775a5')+
 line('M45.1 124.1L47 122.8','#dce4ed',.23)+'</g>';

const replacement=`<g data-component="seed-transparent-polymer-overskirt" stroke-linecap="round" stroke-linejoin="round">${defs}${tails}${front}${white}</g>`;
function replaceComponent(svg,component,markup){
 const search=new RegExp(`<g\\b[^>]*data-component="${component}"[^>]*>`);
 const match=search.exec(svg);if(!match)throw new Error('Missing retained component '+component);
 let depth=0,end=-1;const tokens=/<g\b[^>]*>|<\/g>/g;tokens.lastIndex=match.index;
 for(let token;token=tokens.exec(svg);){depth+=token[0].startsWith('</')?-1:1;if(depth===0){end=tokens.lastIndex;break;}}
 if(end<0)throw new Error('Unclosed component');
 return svg.slice(0,match.index)+markup+svg.slice(end);
}
const manifest=JSON.parse(await fs.readFile(path.join(baseline,'compatibility/manifest.json'),'utf8'));
const writes=[];
const standard=await fs.readFile(path.join(baseline,'parts/bottom.svg'),'utf8');
writes.push([path.join(source,'parts/bottom.svg'),replaceComponent(standard,'seed-transparent-polymer-overskirt',replacement)]);
for(const [id,p]of Object.entries(manifest.poses)){
 const before=await fs.readFile(path.join(baseline,'compatibility',p.layers.bottom),'utf8');
 const next=replaceComponent(before,'seed-transparent-polymer-overskirt',replacement);
 writes.push([path.join(source,'compatibility',p.layers.bottom),next]);
 p.hashes['layers.bottom']=sha(next);
 p.provenance.push({round:'R22',part:'bottom / layered skirt shell',findingId:'SE21-03',method:'Preserve the continuous white inner pleats, waist and exact R21 registered garter graph. Separate cyan and violet translucent tail faces, their narrow turned edges, an independently hanging cyan front panel and a white diagonal overlap with violet bias hem and contact shadow. Add the reference halftone and circular print on the tail as authored vector marks. No anatomy, pose, hand, shoe or device moved.'});
}
for(const [file,text]of writes)await fs.writeFile(file,text);
await fs.writeFile(path.join(source,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify({baseline:'R21 adopted v-6ecc75224d395ac7',standardAndCompatibleBottoms:13,ringGraphsRetained:true,bodyAndPoseChanged:false}));

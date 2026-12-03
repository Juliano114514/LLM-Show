// Read-only study of an original placed cloth construction. No character edits.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const id='1017384-430';
const source=path.join(root,'ai-workspace/workspace/research/official-female-catalog/extracted',id+'.swf/frames/1.svg');
const sourceBytes=await fs.readFile(source);
const placedFile=path.join(root,'ai-workspace/workspace/research/native-material-units/inspection/placed-paths.json');
const placed=JSON.parse(await fs.readFile(placedFile,'utf8'))[id];
const main=placed.paths.filter(item=>item.definitionId==='shape0');
if(main.length!==12)throw new Error('Expected original 12-path main cloth definition');
const retainedSource=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/workspace/research/native-material-units/manifest.json'),'utf8')).sources.find(item=>item.id===id);
if(retainedSource?.svgSha256!==sha(sourceBytes)||main.some(entry=>!sourceBytes.toString('utf8').includes('d="'+entry.attrs.d+'"')))throw new Error('Original source changed since placed-path inspection');
const out=path.join(root,'ai-workspace/workspace/research/cloth-planes-1017384');await fs.mkdir(out);
const wrap=entries=>`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="140" height="226"><defs>${placed.defs}</defs>${entries.map(entry=>`<g transform="matrix(${entry.matrix.join(' ')})">${entry.markup}</g>`).join('')}</svg>`;
const render=svg=>sharp(Buffer.from(svg),{density:144}).resize(280,452).png().toBuffer();
const label=(title,subtitle)=>Buffer.from(`<svg width="300" height="48"><text x="150" y="19" text-anchor="middle" font-family="Arial" font-size="12" fill="#483b50">${title}</text><text x="150" y="37" text-anchor="middle" font-family="Arial" font-size="10" fill="#6c5f73">${subtitle}</text></svg>`);
async function board(name,panels){const layers=[];for(let i=0;i<panels.length;i++){const x=i%4*300,y=Math.floor(i/4)*510;layers.push({input:label(panels[i].title,panels[i].subtitle),left:x,top:y},{input:panels[i].png,left:x+10,top:y+50});}await sharp({create:{width:1200,height:Math.ceil(panels.length/4)*510,channels:4,background:'#eeebf2'}}).composite(layers).png().toFile(path.join(out,name));}
const isolated=[];
for(const entry of main){const index=entry.placedPathIndex,svg=wrap([entry]),file=`path-${index}.svg`;await fs.writeFile(path.join(out,file),svg);const png=await render(svg);await fs.writeFile(path.join(out,`path-${index}.png`),png);isolated.push({title:`MAIN PATH ${index} / ${entry.attrs.fill}`,subtitle:`opacity ${entry.attrs['fill-opacity']??1} / source d unchanged`,png});}
await board('isolated-main-paths.png',isolated);
const stages=[{title:'ORIGINAL FULL FRAME',entries:null},{title:'BASE / PATH 2',entries:[main[2]]},{title:'BASE + EDGE / 2-5',entries:main.slice(2,6)},...Array.from({length:6},(_,i)=>({title:`ADD PRESSURE / 2-${i+6}`,entries:main.slice(2,i+7)}))];
const cumulative=[];
for(let i=0;i<stages.length;i++){const stage=stages[i],png=stage.entries?await render(wrap(stage.entries)):await sharp(sourceBytes,{density:144}).resize(280,452).png().toBuffer();await fs.writeFile(path.join(out,`stage-${i}.png`),png);cumulative.push({title:stage.title,subtitle:stage.entries?'Original stage placement and paint order':'Includes original lace sprite placements',png});}
await board('cumulative-paint-order.png',cumulative);
await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify({scope:'Original main cloth path isolation and cumulative paint order; no changed d, recolor, new closure, garment scoring or review input mutation. Bounds are conservative Bezier control hulls, not exact outline measurements.',id,source,sourceSha256:sha(sourceBytes),placedFile,mainPaths:main.map(entry=>({index:entry.placedPathIndex,definitionId:entry.definitionId,attrs:{...entry.attrs,d:undefined},dSha256:sha(Buffer.from(entry.attrs.d)),matrix:entry.matrix,controlHull:entry.controlBounds})),gradientDefinitions:placed.gradients},null,2)+'\n');
console.log(JSON.stringify({out,mainPaths:main.length,panels:isolated.length+cumulative.length,sourceUnchanged:true,artScores:false}));

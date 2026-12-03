import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {order,readBase,composeStanding,namespace,wrap} from '../fashion-character.mjs';
import {remakeCharacters as characters} from './roster.mjs';
import {applyStandardPose} from '../fashion-poses.mjs';
import {refineCharacter} from '../character-refinements.mjs';
import {assertSvgPathCommands} from './svg-path-commands.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const repo=path.dirname(root),project=path.dirname(repo),out=path.join(root,'ai-workspace/workspace');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp');
const requested=process.argv.slice(2).filter(x=>!x.startsWith('--'));
const ids=requested.length?requested:characters.map(c=>c.id);
if(ids.some(id=>!characters.some(c=>c.id===id)))throw new Error('Unknown character');
const base=await readBase(project);
const title=(s,w)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="30"><text x="${w/2}" y="20" text-anchor="middle" fill="#50485c" font-family="Arial" font-size="14">${s}</text></svg>`);
const composite=pieces=>order.map(key=>`<g id="layer-${key}">${namespace(pieces[key],'remake-'+key)}</g>`).join('');
function vectorOnly(svg,name){
  if(/<image\b|<script\b|<foreignObject\b|data:image\/|\son\w+\s*=|(?:href|src)\s*=\s*["'](?:https?:|file:)/i.test(svg))throw new Error(`Unexpected active/raster content: ${name}`);
  assertSvgPathCommands(svg,name);
}
async function save(dir,name,inner){
  const svg=wrap(inner);vectorOnly(svg,name);
  const defined=[...svg.matchAll(/\sid="([^"]+)"/g)].map(match=>match[1]),unique=new Set(defined);
  if(unique.size!==defined.length)throw new Error(`Duplicate SVG ids in ${name}`);
  for(const match of svg.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g))if(!unique.has(match[1]))throw new Error(`Unresolved SVG reference ${match[1]} in ${name}`);
  await fs.mkdir(dir,{recursive:true});
  await fs.writeFile(path.join(dir,name+'.svg'),svg);
  await sharp(Buffer.from(svg)).png().toFile(path.join(dir,name+'.png'));
  await sharp(Buffer.from(svg),{density:216}).png().toFile(path.join(dir,name+'-3x.png'));
  return svg;
}
for(const id of ids){
  const t=characters.find(c=>c.id===id),dir=path.join(out,id);
  let previous;
  if(!t.authoredFromReference){
    const standing=await composeStanding({t,base,repo,nativeRepo:project});
    const posed=applyStandardPose(id,{pieces:standing,base,t}).pieces;
    previous=(await refineCharacter(id,{pieces:posed,base,t,repo,variant:'standard'},{required:true})).pieces;
  }
  const initial={...Object.fromEntries(order.map(key=>[key,''])),face:base['450']+base['451']+base['465']};
  const {remake}=await import(new URL(`./characters/${id}.mjs`,import.meta.url));
  const result=await remake({pieces:{...(previous||initial)},base:{...base},t,repo,variant:'standard'});
  const {pieces,anatomy,analysis}=result;
  for(const key of order)if(typeof pieces?.[key]!=='string')throw new Error(`Missing layer ${id}/${key}`);
  const bodyParts=Object.entries(anatomy?.parts||{});
  for(const key of ['rear-leg','front-leg','torso','neck','left-arm','right-arm','hands'])if(!bodyParts.some(([name,svg])=>name===key&&typeof svg==='string'&&svg.includes('<')))throw new Error(`Missing full anatomy ${id}/${key}`);
  for(const [key,svg] of bodyParts)if(key!=='hands'&&!pieces.body.includes(svg))throw new Error(`Outfit does not use its mannequin part: ${id}/${key}`);
  // Verified native local contours/paint may be retained in a newly posed body.
  // Preserve provenance rather than forcing an inferior approximation. External
  // references and raster/active content remain rejected by vectorOnly().
  if(/base-(?:406|436|448)(?:-|\b)/i.test(pieces.body)&&!analysis?.nativeBorrowing?.length)throw new Error(`Native body contours require explicit provenance: ${id}`);
  await fs.mkdir(dir,{recursive:true});
  if(previous)await save(dir,'before',composite(previous));
  const partsDir=path.join(dir,'anatomy-parts');
  for(const [key,svg] of bodyParts)await save(partsDir,key,namespace(svg,id+'-study-'+key));
  const head=pieces.face+pieces.features;
  // Preserve the exact authored paint stack used under the costume. Merely
  // containing the same seven parts does not make every permutation equivalent.
  const mannequin=pieces.body+head+anatomy.parts.hands;
  await save(dir,'mannequin',namespace(mannequin,id+'-mannequin'));
  const defaultHead=['402','450','451','465','469','473','482'].map(key=>base[key]).join('');
  await save(dir,'mannequin-default-head',namespace(pieces.body+defaultHead+anatomy.parts.hands,id+'-neutral-head'));
  await save(dir,'mannequin-contour',`<style>path{fill:#f0e7df!important;stroke:#b3826e!important;stroke-width:.16!important}path[fill="none"]{fill:none!important}</style>`+namespace(mannequin,id+'-contour'));
  const intermediate={...pieces,back:'','back-hair':'',shoes:'',bottom:'',top:'','front-hair':'',headwear:'',prop:'',fingers:'',effect:'',hands:anatomy.parts.hands};
  await save(dir,'01-anatomy',composite(intermediate));
  for(const key of ['back','back-hair','front-hair','headwear'])intermediate[key]=pieces[key];
  await save(dir,'02-hair',composite(intermediate));
  for(const key of ['shoes','bottom','top'])intermediate[key]=pieces[key];
  intermediate.hands=pieces.hands;
  await save(dir,'03-costume',composite(intermediate));
  for(const key of order)await save(path.join(dir,'parts'),key,namespace(pieces[key],id+'-part-'+key));
  const final=await save(dir,'character',composite(pieces));
  await save(dir,'body-under-costume',`<g opacity=".3">${composite({...pieces,body:'',hands:'',fingers:'',features:'',face:''})}</g>`+`<g opacity=".78">${namespace(mannequin,id+'-under-costume')}</g>`);
  const ref=await sharp(path.join(project,'ai-reference',id,'standard.jpg')).resize(340,678,{fit:'contain',background:'#fff'}).png().toBuffer();
  const source=await sharp(path.join(root,'ai-workspace/resources/base/female-base.svg'),{density:216}).png().toBuffer();
  const cells=[{label:'STANDARD REFERENCE',input:ref},{label:'ORIGINAL FASHION',input:source}];
  for(const [file,label] of [['mannequin','POSED MANNEQUIN'],...(previous?[['before','PREVIOUS']]:[]),['character','REMAKE']]){
    cells.push({label,input:await fs.readFile(path.join(dir,file+'-3x.png'))});
  }
  await sharp({create:{width:cells.length*420,height:730,channels:4,background:'#eeeaf2'}}).composite(cells.flatMap(({input,label},i)=>[{input,left:i*420,top:42},{input:title(t.name+' / '+label,420),left:i*420,top:5}])).png().toFile(path.join(dir,'comparison.png'));
  await sharp(Buffer.from(final),{density:432}).extract({left:18*6,top:9*6,width:110*6,height:88*6}).png().toFile(path.join(dir,'head-6x.png'));
  const finalPng=cells.at(-1).input;
  await sharp({create:{width:840,height:710,channels:4,background:'#eeebf2'}}).composite([{input:title('LIGHT',420),left:0,top:0},{input:title('DARK',420),left:420,top:0},{input:Buffer.from('<svg width="420" height="678"><path fill="#252334" d="M0 0H420V678H0Z"/></svg>'),left:420,top:30},{input:finalPng,left:0,top:30},{input:finalPng,left:420,top:30}]).png().toFile(path.join(dir,'light-dark.png'));
  const info=await sharp(Buffer.from(final)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  let count=0;const bounds={left:140,top:226,right:0,bottom:0};
  for(let y=0;y<226;y++)for(let x=0;x<140;x++)if(info.data[(y*140+x)*4+3]){count++;bounds.left=Math.min(bounds.left,x);bounds.top=Math.min(bounds.top,y);bounds.right=Math.max(bounds.right,x+1);bounds.bottom=Math.max(bounds.bottom,y+1);}
  if(!count)throw new Error(`Empty character ${id}`);
  await fs.writeFile(path.join(dir,'analysis.json'),JSON.stringify({id,name:t.name,canvas:[140,226],method:'Complete posed mannequin using the exact authored body paint stack under the costume, plus the same-version head and bare hands; semantic vector components',...analysis,parts:bodyParts.map(([key])=>key),bodyPaintOrder:bodyParts.filter(([key])=>key!=='hands').sort((a,b)=>pieces.body.indexOf(a[1])-pieces.body.indexOf(b[1])).map(([key])=>key),layers:order,bounds,pathCount:(final.match(/<path\b/g)||[]).length,sha256:crypto.createHash('sha256').update(final).digest('hex')},null,2)+'\n');
  console.log(JSON.stringify({id,anatomyParts:bodyParts.length,bounds,svgBytes:Buffer.byteLength(final),rendered:true}));
}
if(process.argv.includes('--overview')){
  const reports=[];for(const c of characters)reports.push(JSON.parse(await fs.readFile(path.join(out,c.id,'analysis.json'),'utf8')));
  const items=[];
  for(let i=0;i<characters.length;i++){
    const c=characters[i],left=i*300;
    items.push({input:title(c.name,280),left:left+10,top:4});
    for(const [row,name] of ['mannequin','character'].entries())items.push({input:await sharp(path.join(out,c.id,name+'.svg'),{density:144}).png().toBuffer(),left:left+10,top:38+row*490});
  }
  await sharp({create:{width:characters.length*300,height:1018,channels:4,background:'#eeebf2'}}).composite(items).png().toFile(path.join(out,'all-characters.png'));
  await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify({revision:'posed-mannequin-remake-1',characters:reports,verification:'SVG content guards, complete anatomy parts and actual body inclusion, native/3x rendering, alpha bounds. Artistic review recorded per character.'},null,2)+'\n');
}

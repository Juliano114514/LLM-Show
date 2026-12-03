import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {sharp,svgDocument} from './pixel-svg.mjs';
import {resolveClassicLayers} from '../../frontend/classic/src/classic-layers.mjs';
import {celestialMotion} from './scene-motion-celestial.mjs';
import {dailyMotion} from './scene-motion-daily.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const output=path.join(root,'results/archived/legacy-deliverables/classic-blingee-v4');
const manifest=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/runtime/assets-classic/manifest.json'),'utf8'));
const W=140,H=226,N=20,delay=Array(N).fill(160),size=W*H*4;
const local=url=>path.join(root,'ai-workspace/runtime',url);
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const blank=()=>sharp({create:{width:W,height:H,channels:4,background:'#00000000'}});
const themes={
  gpt:{ink:'#817390',light:'#fffaff',mid:'#c7badb',accent:'#e5d7f4',motif:'diamond'},
  deepseek:{ink:'#376592',light:'#edfcff',mid:'#8ec8e9',accent:'#c4efff',motif:'bubble'},
  claude:{ink:'#8f603c',light:'#fff5d9',mid:'#d4aa66',accent:'#f6d49b',motif:'flower'},
  grok:{ink:'#4d3546',light:'#fff0be',mid:'#c9a25c',accent:'#c7a8ba',motif:'diamond'},
  qwen:{ink:'#545281',light:'#f7f3ff',mid:'#b6b3db',accent:'#dbc79e',motif:'cloud'},
  gemini:{ink:'#625aa1',light:'#fff6ff',mid:'#c5a4ee',accent:'#e9b4d6',motif:'heart'},
  glm:{ink:'#55566b',light:'#f9f6ff',mid:'#adb0cb',accent:'#d6cfe6',motif:'moon'},
};
const pixel=(x,y,color,w=1,h=1)=>`<path fill="${color}" d="M${x} ${y}h${w}v${h}h-${w}Z"/>`;
function star(x,y,c,large=false){return pixel(x,y,c)+(large?pixel(x-2,y,c,5)+pixel(x,y-2,c,1,5)+pixel(x-1,y-1,c,3,3):pixel(x-1,y,c,3)+pixel(x,y-1,c,1,3));}
function motif(x,y,t){
  const wrap=art=>`<g transform="translate(${x} ${y})">${art}</g>`;
  const stroke=d=>`<path d="${d}" fill="none" stroke="${t.mid}" stroke-width="1"/>`;
  if(t.motif==='bubble')return wrap(stroke('M-2-3h4v1h1v4H2v1h-4V2h-1v-4h1Z')+pixel(-1,-2,t.light));
  if(t.motif==='heart')return wrap(`<path d="M-3-2h2v1h2v-1h2v3H2v1H1v1H0V2h-1V1h-1V0h-1Z" fill="${t.accent}"/>`+pixel(-2,-2,t.light));
  if(t.motif==='flower')return wrap(star(0,0,t.mid,true)+pixel(-1,-1,t.accent,3,3)+pixel(0,0,t.light));
  if(t.motif==='cloud')return wrap(stroke('M-4 1v-2h2v-2h3v1h2v2h2v2h-9Z')+pixel(-2,-1,t.light,3));
  if(t.motif==='moon')return wrap(`<path d="M-1-4h2v1H0v2h-1v3h2v1h2v1H0V3h-2V2h-1v-4h1v-1h1Z" fill="${t.accent}"/>`);
  return wrap(stroke('M0-4 3 0 0 4-3 0Z')+pixel(0,-2,t.light,1,2));
}
function ornaments(id,phase){
  const t=themes[id],frame=Math.round((phase%1)*N)%N;
  let art='';
  // A fine pixel-jewellery frame belongs to the background plane. Sparse
  // checker highlights and separate hanging charms keep the silhouette clear.
  for(const x of [3,136])for(let y=26;y<204;y+=6){
    art+=pixel(x,y,t.ink)+pixel(x,y+1,t.mid);
    if((Math.floor(y/6)+frame)%9<2)art+=pixel(x+(x<70?1:-1),y,t.light);
  }
  for(const [i,x] of [21,119].entries()){
    const sway=Math.round(Math.sin(2*Math.PI*(phase+i*.5)));
    art+=`<path d="M${x} 7v9l${sway} 5" fill="none" stroke="${t.mid}" stroke-width="1"/>`;
    art+=motif(x+sway,24,t);
    art+=pixel(x+sway,22,t.light);
  }
  // Tiny stepped silver beads reference blinkie borders; they sit behind all
  // character layers, leaving hands, eyes and silhouette consistently legible.
  for(const [x,y,sx,sy] of [[4,5,1,1],[135,5,-1,1],[4,220,1,-1],[135,220,-1,-1]]){
    for(let i=0;i<13;i+=3){
      const c=(i/3+frame)%4===0?t.light:t.mid;
      art+=pixel(x+sx*i,y,c)+pixel(x,y+sy*i,c);
    }
    art+=star(x+sx*4,y+sy*4,t.light);
  }
  for(let i=0;i<18;i++){
    const x=8+(i*37+id.length*11)%124,y=13+(i*53+id.length*7)%200;
    const strength=(frame+i*3)%N;
    if(strength<4)art+=star(x,y,strength===0?t.light:t.accent,strength===0&&i%5===0);
    else if(strength<10)art+=pixel(x,y,t.mid);
  }
  for(const [i,[x,y]] of [[16,42],[123,67],[14,157],[124,185]].entries()){
    const drift=Math.round(Math.sin(2*Math.PI*(phase+i/4)));
    art+=motif(x,y+drift,t);
  }
  return svgDocument(art,`${id} · Blingee pixel stamps · local editable geometry`);
}
async function mergedSvg(layers,title){
  const groups=[];
  for(const [n,layer] of layers.entries()){
    let source=await fs.readFile(local(layer.svg),'utf8');
    const ids=[...source.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]);
    for(const id of ids){
      source=source.replaceAll(`id="${id}"`,`id="layer-${n}-${id}"`).replaceAll(`url(#${id})`,`url(#layer-${n}-${id})`).replaceAll(`href="#${id}"`,`href="#layer-${n}-${id}"`);
    }
    source=source.replace(/^[\s\S]*?<svg\b[^>]*>/,'').replace(/<\/svg>\s*$/,'');
    groups.push(`<g id="export-${n}-${layer.slot}">${source}</g>`);
  }
  return svgDocument(groups.join(''),title);
}
async function encode(frames,width=W,height=H){
  const gif=await sharp(Buffer.concat(frames),{raw:{width,height:height*N,channels:4,pageHeight:height}}).gif({loop:0,delay,colours:256,dither:0,interFrameMaxError:0,interPaletteMaxError:256,keepDuplicateFrames:true}).toBuffer();
  const meta=await sharp(gif,{animated:true}).metadata();
  const bytes=await sharp(gif,{animated:true}).ensureAlpha().raw().toBuffer();
  const frameSize=width*height*4;
  const decoded=Array.from({length:meta.pages},(_,i)=>bytes.subarray(i*frameSize,(i+1)*frameSize));
  const unique=new Set(decoded.map(hash)).size;
  if(meta.width!==width||meta.pageHeight!==height||meta.pages!==N||meta.loop!==0||meta.delay?.some((ms,i)=>ms!==delay[i])||unique<4)throw new Error('Blingee GIF failed decode validation');
  return {gif,decoded,info:{width,height,frames:meta.pages,delay:meta.delay,loop:meta.loop,uniqueDecodedFrames:unique}};
}
await fs.mkdir(output,{recursive:true});
const report={version:4,style:`${manifest.poseFamily} / Blingee pixel jewellery`,canvas:[W,H],durationMs:N*delay[0],frames:N,characterMotion:'Static; only scene atmosphere and behind-character ornaments animate.',characters:[]};
const gallery=[],covers=[];
for(const [index,c] of manifest.characters.entries()){
  const folder=path.join(output,c.id);await fs.mkdir(folder,{recursive:true});
  const layers=resolveClassicLayers(manifest,c.preset);
  const foregroundLayers=resolveClassicLayers(manifest,c.preset,{excludeSlots:['background']});
  const foreground=await blank().composite(foregroundLayers.map(l=>({input:local(l.src)}))).png().toBuffer();
  const foregroundRaw=await sharp(foreground).ensureAlpha().raw().toBuffer();
  const background=local(layers.find(l=>l.slot==='background').src);
  const frames=[],stickers=[];
  for(let f=0;f<N;f++){
    const phase=f/N,stamps=Buffer.from(ornaments(c.id,phase));
    const atmosphere=Buffer.from(svgDocument(celestialMotion(c.id,phase)+dailyMotion(c.id,phase)));
    frames.push(await sharp(background).composite([{input:atmosphere},{input:stamps},{input:foreground}]).ensureAlpha().raw().toBuffer());
    stickers.push(await blank().composite([{input:stamps},{input:foreground}]).ensureAlpha().raw().toBuffer());
  }
  const scene=await encode(frames),sticker=await encode(stickers);
  let changedOpaqueCharacterPixels=0;
  for(let p=0;p<size;p+=4)if(foregroundRaw[p+3]===255&&scene.decoded.some(frame=>!frame.subarray(p,p+4).equals(scene.decoded[0].subarray(p,p+4))))changedOpaqueCharacterPixels++;
  if(changedOpaqueCharacterPixels)throw new Error(`${c.id} GIF changed character pixels`);
  const enlarged=await encode(await Promise.all(scene.decoded.map(bytes=>sharp(bytes,{raw:{width:W,height:H,channels:4}}).resize(W*3,H*3,{kernel:'nearest'}).raw().toBuffer())),W*3,H*3);
  const files={
    [`${c.id}-blingee.gif`]:scene.gif,
    [`${c.id}-blingee-3x.gif`]:enlarged.gif,
    [`${c.id}-sticker.gif`]:sticker.gif,
    [`${c.id}-scene.svg`]:Buffer.from(await mergedSvg(layers,`${c.id} refined classic scene`)),
    [`${c.id}-character.svg`]:Buffer.from(await mergedSvg(foregroundLayers,`${c.id} refined classic character`)),
    [`${c.id}-stamps.svg`]:Buffer.from(ornaments(c.id,0)),
    [`${c.id}-cover.png`]:await sharp(scene.decoded[0],{raw:{width:W,height:H,channels:4}}).png().toBuffer(),
  };
  const componentFolder=path.join(folder,'components');await fs.mkdir(componentFolder,{recursive:true});
  for(const slot of ['top-body','top-arms','bottom','legs','hair-front','hair-back']){
    const source=['hair-front','hair-back'].includes(slot)
      ? path.join(root,'ai-workspace/runtime/assets-classic',c.id,`${slot}.svg`)
      : path.join(root,'ai-workspace/runtime/assets-classic',c.id,'poses',c.id,`${slot}-design.svg`);
    files[`components/${slot}.svg`]=await fs.readFile(source);
  }
  for(const [name,bytes] of Object.entries(files))await fs.writeFile(path.join(folder,name),bytes);
  report.characters.push({id:c.id,motif:themes[c.id].motif,scene:scene.info,sticker:sticker.info,enlarged:enlarged.info,changedOpaqueCharacterPixels,files:Object.entries(files).map(([file,bytes])=>({file:`${c.id}/${file}`,bytes:bytes.length,sha256:hash(bytes)}))});
  gallery.push(scene.decoded);
  covers.push({input:await sharp(files[`${c.id}-cover.png`]).resize(280,452,{kernel:'nearest'}).png().toBuffer(),left:index*280,top:0});
}
const grid=[];
for(let f=0;f<N;f++)grid.push(await sharp({create:{width:W*7,height:H,channels:4,background:'#eeeaf2'}}).composite(gallery.map((frames,i)=>({input:frames[f],raw:{width:W,height:H,channels:4},left:i*W,top:0}))).raw().toBuffer());
await fs.writeFile(path.join(output,'all-seven-blingee.gif'),(await encode(grid,W*7,H)).gif);
await sharp({create:{width:1960,height:452,channels:4,background:'#eeeaf2'}}).composite(covers).png().toFile(path.join(output,'all-seven-covers.png'));
await fs.writeFile(path.join(output,'blingee-report.json'),JSON.stringify(report,null,2));
await fs.writeFile(path.join(output,'README.txt'),'Classic V4 · 2026-11-09\nSeven independently refined characters. Native GIFs 140×226, previews 420×678, transparent sticker GIFs, editable scene/character/stamp SVGs and six geometric component SVGs per character.\n20 frames × 160ms = 3.2 seconds, infinite loop. Characters stay still; pixel jewellery and scene atmosphere animate behind them.\nSee blingee-report.json for actual decoded frames, delays, hashes and protected character pixel checks.\nReferences and rights: ../../CLASSIC_REFINEMENT_NOTES.md, ../../ATTRIBUTION.md.\n');
console.log(JSON.stringify({output,characters:report.characters.length,gifFiles:22,durationMs:report.durationMs}));

import fs from'node:fs/promises';import path from'node:path';import{createHash}from'node:crypto';import{sharp}from'../../../tools/pixel-svg.mjs';
const root=path.resolve('workplace/LLM-show-classic/results/R13/grok'),input=path.resolve('workplace/LLM-show-classic/results/R12/grok/src');await fs.mkdir(root+'/src',{recursive:true});await fs.mkdir(root+'/evidence',{recursive:true});const beforePng=await fs.readFile(input+'/face.png'),beforeSvg=await fs.readFile(input+'/face.svg','utf8'),old=await sharp(beforePng).ensureAlpha().raw().toBuffer(),raw=Buffer.from(old),edits=[];
const set=(x,y,color,reason)=>{const n=(y*140+x)*4;if(old[n+3]!==255)throw Error('expression patch must remain opaque');for(let k=0;k<3;k++)raw[n+k]=parseInt(color.slice(1+k*2,3+k*2),16);edits.push({x,y,color,reason});};
// Keep original iris hue/highlight/eye corners; only the aperture and lower edge move.
for(const x of[59,60,61,62])set(x,71,'#271d29','left upper eyelid slightly lower, original eye retained');
for(const x of[75,76,77,78])set(x,71,'#211c27','right upper eyelid slightly lower, original eye retained');
// Preserve the lower blue iris row, avoiding a sleepy closed-eye reading.
// Original right lower iris/highlight remains unchanged.
for(const x of[59,60,61,62,63,64])set(x,75,x<61?'#fcdbbc':'#fde7cf','restore skin below smaller left eye');
for(const x of[74,75,76,77,78])set(x,75,x>76?'#fbdabb':'#fde7cf','restore skin below smaller right eye');
// Narrow each mouth corner by one pixel while retaining its dark open center and tongue.
set(73,79,'#fbdabb','right smile corner drawn inward');
set(72,79,'#925155','short right mouth corner, original mouth color');
set(66,80,'#fde7cf','left smile width reduced by one pixel');
set(73,80,'#fbdabb','right smile width reduced by one pixel');
set(72,80,'#925155','right inner lip edge after corner moved');
set(66,81,'#fde7cf','left mouth edge tapers into cheek');
set(72,81,'#fbdabb','right mouth edge tapers into cheek');
set(71,81,'#7f4756','keep dark open mouth edge');
set(72,82,'#fbdabb','right lower lip end follows narrower opening');
const changes=[];for(let y=0;y<226;y++)for(let x=0;x<140;x++){const i=(y*140+x)*4;if(!old.subarray(i,i+4).equals(raw.subarray(i,i+4)))changes.push({x,y,rgba:[...raw.subarray(i,i+4)],reason:edits.find(e=>e.x===x&&e.y===y)?.reason});}
const patch=changes.map(({x,y,rgba:[r,g,b]})=>`<path fill="#${[r,g,b].map(c=>c.toString(16).padStart(2,'0')).join('')}" d="M${x} ${y}h1v1h-1Z"/>`).join(''),svg=beforeSvg.replace('</svg>',`<g id="grok-R13-eye-aperture-and-smile-width" shape-rendering="crispEdges">${patch}</g></svg>`),png=await sharp(raw,{raw:{width:140,height:226,channels:4}}).png().toBuffer();await fs.writeFile(root+'/src/face.png',png);await fs.writeFile(root+'/src/face.svg',svg);
const order=['back','hair-back','legs','bottom','top-body','face','hair-front','prop','top-arms','headwear'];for(const[phase,face]of[['before',beforePng],['after',png]]){await fs.writeFile(root+'/evidence/'+phase+'-face-1x.png',face);await sharp(face).extract({left:48,top:50,width:44,height:38}).resize(440,380,{kernel:'nearest'}).flatten({background:'#e9e5ee'}).toFile(root+'/evidence/'+phase+'-face-head-10x.png');const full=await sharp({create:{width:140,height:226,channels:4,background:'#00000000'}}).composite(await Promise.all(order.map(async n=>({input:n==='face'?face:await fs.readFile(input+'/'+n+'.png')})))).png().toBuffer();await fs.writeFile(root+'/evidence/'+phase+'-character-1x.png',full);await sharp(full).resize(560,904,{kernel:'nearest'}).flatten({background:'#e9e5ee'}).toFile(root+'/evidence/'+phase+'-character-4x.png');await sharp(full).extract({left:48,top:50,width:44,height:38}).resize(440,380,{kernel:'nearest'}).flatten({background:'#e9e5ee'}).toFile(root+'/evidence/'+phase+'-character-head-10x.png');
 // Same-coordinate head-only probes using this round's actual hair IDs. Not full formal scenes.
 for(const[id,headwear]of[['hair-9',null],['hair-7','own']]){const hair=await fs.readFile('workplace/LLM-show-classic/results/R10/_review-base/assets-classic/native-review/'+id+'.png'),parts=[{input:face},{input:hair}];if(headwear)parts.push({input:await fs.readFile(input+'/headwear.png')});const image=await sharp({create:{width:140,height:226,channels:4,background:'#00000000'}}).composite(parts).png().toBuffer();await fs.writeFile(root+'/evidence/'+phase+'-probe-'+id+'-1x.png',image);await sharp(image).extract({left:43,top:43,width:55,height:48}).resize(440,384,{kernel:'nearest'}).flatten({background:'#e9e5ee'}).toFile(root+'/evidence/'+phase+'-probe-'+id+'-8x.png');}}
const sha=b=>createHash('sha256').update(b).digest('hex');const v={round:'R13',author:'/root/grok',source:'R12/grok/src/face',sourceHashes:{png:sha(beforePng),svg:sha(beforeSvg)},outputHashes:{png:sha(png),svg:sha(svg)},width:140,height:226,changedPixels:changes.length,bbox:[Math.min(...changes.map(c=>c.x)),Math.min(...changes.map(c=>c.y)),Math.max(...changes.map(c=>c.x)),Math.max(...changes.map(c=>c.y))],status:'author-handoff-not-scored',changes};await fs.writeFile(root+'/verification.json',JSON.stringify(v,null,2)+'\n');console.log({...v,changes:changes.length});


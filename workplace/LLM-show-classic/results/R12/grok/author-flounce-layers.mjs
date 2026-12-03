import fs from'node:fs/promises';import path from'node:path';import{createHash}from'node:crypto';import{sharp}from'../../../tools/pixel-svg.mjs';
const root=path.resolve('workplace/LLM-show-classic/results/R12/grok'),input=path.resolve('workplace/LLM-show-classic/results/R11/grok/src');await fs.mkdir(root+'/src',{recursive:true});await fs.mkdir(root+'/evidence',{recursive:true});const beforePng=await fs.readFile(input+'/bottom.png'),beforeSvg=await fs.readFile(input+'/bottom.svg','utf8'),old=await sharp(beforePng).ensureAlpha().raw().toBuffer(),raw=Buffer.from(old),reasons=new Map();
const shapes=[];const add=(color,d,reason)=>shapes.push({color,d,reason});
// Lowest sheets first, then progressively higher sheets overlap them.
add('#241d29','M31 195L35 199L40 201L45 202L50 200L54 197L54 201L51 205L46 208L41 207L36 204L32 201L30 198Z','left lowest flounce dark outer/inner cavity');
add('#342936','M32 196L37 200L42 202L47 202L52 199L53 201L49 205L45 207L40 205L36 203L33 200Z','left lowest flounce turned face');
add('#4b3d50','M34 198L38 201L42 203L47 204L50 202L48 205L44 206L39 204L35 201Z','left lowest flounce short convex facets');
add('#241d29','M32 190L37 193L42 195L47 195L52 192L55 189L55 194L52 198L48 200L43 201L38 198L34 197L31 193Z','left middle sheet occlusion cavity');
add('#493748','M33 191L38 194L43 196L47 196L52 193L54 191L53 195L49 198L45 199L40 197L36 196Z','left middle sheet broad but unequal turn');
add('#665465','M36 193L39 195L43 197L46 197L49 196L47 198L43 198L39 196Z','left middle sheet short thin upper-facing lip');
add('#241d29','M36 184L40 187L45 188L50 187L54 183L55 187L52 191L47 193L42 192L38 189L34 187Z','left upper sheet staggered lower edge');
add('#342936','M36 185L40 188L44 189L48 188L52 185L53 185L51 188L48 190L43 190L39 189Z','left upper velvet sheet face');
add('#71233e','M38 187L41 189L45 190L49 188L51 186L51 188L48 191L44 191L40 190Z','left upper red lining turned inside');
add('#87304a','M40 188L43 190L46 190L48 189L47 191L43 191L41 190Z','left red narrow lip');
add('#665465','M37 186L40 188L43 189L46 189L45 190L41 189L38 188Z','left upper black thin lip');
// Right lower stack. The prior R10 red fold ROI remains completely locked.
add('#241d29','M88 204L93 208L99 210L105 210L111 207L117 203L120 201L120 205L117 209L112 213L107 215L100 216L95 214L90 211Z','right lowest sheet dark cavity and staggered tip');
add('#342936','M90 205L95 209L100 211L105 211L111 208L117 204L118 205L114 210L108 213L102 214L96 212L92 210Z','right lowest flounce face');
add('#4b3d50','M93 208L97 211L102 212L106 212L110 210L109 212L105 214L100 213L96 212Z','right lowest convex short facets');
add('#241d29','M87 198L92 202L98 204L104 204L109 201L114 198L118 195L120 197L117 202L111 206L106 209L100 208L94 206L89 203Z','right middle sheet dark pressure cavity');
add('#493748','M89 199L94 202L99 204L104 204L110 201L116 197L117 198L113 203L108 206L103 207L97 205L92 203Z','right middle velvet sheet turn');
add('#665465','M93 201L97 203L101 204L105 204L109 202L111 201L109 204L105 206L101 205L96 204Z','right middle thin and thick lip alternation');
add('#241d29','M88 194L93 197L98 199L104 198L109 195L114 191L116 192L115 196L111 200L106 203L101 204L95 202L91 199Z','right upper sheet lifted lower edge');
add('#342936','M90 195L94 198L99 200L104 199L109 196L114 192L114 194L111 198L106 201L101 202L96 200L92 198Z','right upper velvet sheet side plane');
add('#71233e','M93 196L97 198L101 199L105 198L109 195L111 194L110 197L106 200L101 201L96 199Z','right upper red underside exposed between black sheets');
add('#9b3a55','M95 197L98 199L102 199L106 198L108 196L107 199L103 201L99 200Z','right red inside lip short reflection');
add('#4b3d50','M90 195L94 198L98 199L101 200L100 201L96 200L92 198Z','right upper thin velvet rim');
// Fold valleys cross the curved lips at unequal intervals; avoid uniform stacked stripes.
add('#241d29','M38 192L39 195L40 197L40 199L38 197L37 194Z','left middle flounce short hanging valley');
add('#28202b','M47 194L46 197L47 199L48 198L48 195Z','left unequal secondary fluted valley');
add('#241d29','M37 200L38 202L39 204L39 205L37 204L36 201Z','left lowest vertical fold into dark cavity');
add('#28202b','M45 203L44 205L45 207L46 206L46 204Z','left lowest short compressed pleat');
add('#241d29','M95 199L97 202L99 204L99 206L97 204L95 201Z','right middle flounce unequal front groove');
add('#28202b','M106 201L105 203L105 206L106 208L107 206L107 203Z','right middle narrower fluted valley');
add('#241d29','M97 209L99 211L100 213L100 214L98 213L97 211Z','right lowest fold into underside');
add('#28202b','M109 209L108 211L109 213L110 212L110 210Z','right lowest secondary compressed groove');
const isR10Protected=(x,y)=>x>=88&&x<=112&&y>=180&&y<=193;
const isNearOld=(x,y)=>old[(y*140+x)*4+3]||[[x-1,y],[x+1,y],[x,y-1],[x,y+1]].some(([u,v])=>old[(v*140+u)*4+3]);
for(const s of shapes){const mask=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" shape-rendering="crispEdges"><path fill="${s.color}" d="${s.d}"/></svg>`)).ensureAlpha().raw().toBuffer();for(let y=183;y<=216;y++)for(let x=30;x<=121;x++){const n=(y*140+x)*4;if(mask[n+3]!==255||isR10Protected(x,y)||!isNearOld(x,y))continue;const[r,g,b,a]=old.subarray(n,n+4);if(a&&r>100&&g>b+8&&r>g+12)continue;for(let k=0;k<4;k++)raw[n+k]=mask[n+k];reasons.set(x+','+y,s.reason);}}
// Short vertical fluted facets attach to each sheet, rather than one equal-width line.
for(const[x,y,color]of[[38,194,'#574a5b'],[39,195,'#574a5b'],[45,197,'#665465'],[46,198,'#4b3d50'],[39,202,'#493748'],[40,203,'#574a5b'],[47,204,'#493748'],[48,203,'#4b3d50'],[97,203,'#574a5b'],[98,204,'#574a5b'],[105,204,'#665465'],[106,205,'#4b3d50'],[99,211,'#493748'],[100,212,'#574a5b'],[108,211,'#493748']]){const n=(y*140+x)*4;if(raw[n+3]!==255)continue;for(let k=0;k<3;k++)raw[n+k]=parseInt(color.slice(1+k*2,3+k*2),16);reasons.set(x+','+y,'short directional fluted facet within own sheet');}
const changes=[];let added=0,removed=0,protectedDiff=0;for(let y=0;y<226;y++)for(let x=0;x<140;x++){const n=(y*140+x)*4;if(!old[n+3]&&raw[n+3])added++;if(old[n+3]&&!raw[n+3])removed++;if(!old.subarray(n,n+4).equals(raw.subarray(n,n+4))){if(isR10Protected(x,y))protectedDiff++;changes.push({x,y,rgba:[...raw.subarray(n,n+4)],reason:reasons.get(x+','+y)});}}
const patch=changes.map(({x,y,rgba:[r,g,b]})=>`<path fill="#${[r,g,b].map(c=>c.toString(16).padStart(2,'0')).join('')}" d="M${x} ${y}h1v1h-1Z"/>`).join('');const svg=beforeSvg.replace('</svg>',`<g id="grok-R12-staggered-flounce-sheets" shape-rendering="crispEdges">${patch}</g></svg>`),png=await sharp(raw,{raw:{width:140,height:226,channels:4}}).png().toBuffer();await fs.writeFile(root+'/src/bottom.png',png);await fs.writeFile(root+'/src/bottom.svg',svg);
const order=['back','hair-back','legs','bottom','top-body','face','hair-front','prop','top-arms','headwear'];for(const[phase,bottom]of[['before',beforePng],['after',png]]){await fs.writeFile(root+'/evidence/'+phase+'-bottom-1x.png',bottom);await sharp(bottom).extract({left:25,top:162,width:100,height:58}).resize(600,348,{kernel:'nearest'}).flatten({background:'#e9e5ee'}).toFile(root+'/evidence/'+phase+'-bottom-6x.png');const full=await sharp({create:{width:140,height:226,channels:4,background:'#00000000'}}).composite(await Promise.all(order.map(async n=>({input:n==='bottom'?bottom:await fs.readFile(input+'/'+n+'.png')})))).png().toBuffer();await fs.writeFile(root+'/evidence/'+phase+'-character-1x.png',full);await sharp(full).resize(560,904,{kernel:'nearest'}).flatten({background:'#e9e5ee'}).toFile(root+'/evidence/'+phase+'-character-4x.png');}
const sha=b=>createHash('sha256').update(b).digest('hex');const v={round:'R12',author:'/root/grok',source:'R11/grok/src/bottom',sourceHashes:{png:sha(beforePng),svg:sha(beforeSvg)},outputHashes:{png:sha(png),svg:sha(svg)},width:140,height:226,changedPixels:changes.length,newOpaquePixels:added,removedOpaquePixels:removed,r10RedProtectedDiff:protectedDiff,bbox:[Math.min(...changes.map(c=>c.x)),Math.min(...changes.map(c=>c.y)),Math.max(...changes.map(c=>c.x)),Math.max(...changes.map(c=>c.y))],status:'author-handoff-not-scored',changes};await fs.writeFile(root+'/verification.json',JSON.stringify(v,null,2)+'\n');console.log({...v,changes:changes.length});


import fs from'node:fs/promises';import path from'node:path';import{createHash}from'node:crypto';import{sharp}from'../../../tools/pixel-svg.mjs';
const root=path.resolve('workplace/LLM-show-classic/results/R10/grok'),input=path.resolve('workplace/LLM-show-classic/results/R09/grok/src');await fs.mkdir(root+'/src',{recursive:true});await fs.mkdir(root+'/evidence',{recursive:true});
const sha=b=>createHash('sha256').update(b).digest('hex');const reports={};
const palettes={top:{deep:'#211c27',shade:'#28222c',turn:'#342c37',mid:'#4e3d4c',light:'#665263'},bottom:{deep:'#4a1a30',shade:'#69243b',turn:'#71233e',mid:'#87304a',light:'#9b3a55',peak:'#ab5265'}};
const operations={
 'top-body':[
 ['deep','M59 110L62 112L66 113L67 115L63 114L60 112Z','underbust short pressure shadow'],
 ['mid','M60 110L63 111L66 112L65 113L62 112Z','underbust left turned seam'],
 ['deep','M73 113L77 112L80 109L79 112L77 114L74 115Z','right underbust pressure shadow'],
 ['mid','M74 112L77 111L79 109L78 112L76 113Z','right underbust short turn'],
 ['shade','M60 115L61 118L64 121L66 123L63 122L60 119L59 116Z','left corset panel inward pressure'],
 ['mid','M60 118L63 120L66 121L65 122L62 121Z','waist-rooted left short stress fold'],
 ['light','M61 119L63 120L64 120L63 121Z','short left crease crest'],
 ['deep','M61 122L64 123L66 125L65 126L62 124Z','left lower stress fold dark taper'],
 ['shade','M78 115L77 119L74 122L72 124L75 123L78 120L79 116Z','right corset panel inward pressure'],
 ['mid','M78 118L76 120L73 122L74 123L77 121Z','right waist short oblique stress fold'],
 ['light','M77 119L75 121L74 121L76 119Z','right crease brief light'],
 ['deep','M64 126L67 127L72 127L76 125L76 127L72 129L66 129L63 128Z','lower corset inward fold shade'],
 ['mid','M62 125L65 126L67 126L66 127L63 126Z','left waist fold short upper rim'],
 ['turn','M73 126L76 124L78 123L77 125L74 128Z','right waist turn into dark underside']
 ],
 bottom:[
 ['deep','M88 179L91 182L95 184L99 184L102 181L103 182L100 186L96 188L91 185L88 182Z','first red folded sheet dark underside'],
 ['mid','M89 179L92 182L96 184L99 183L101 181L101 183L98 186L94 185L90 183Z','first red turned lip unequal width'],
 ['light','M91 181L94 183L96 183L98 183L97 185L94 184L92 183Z','first red lip short convex reflection'],
 ['shade','M96 187L100 190L104 191L109 189L111 186L113 187L111 191L106 194L101 194L97 191Z','second red sheet overlapping underside'],
 ['mid','M97 187L101 190L104 190L108 188L110 186L110 188L107 192L103 192L99 190Z','second turned red lip over pressure shadow'],
 ['light','M99 188L102 190L104 190L106 189L105 191L102 191L100 190Z','second red lip curved short reflection'],
 ['peak','M108 188L109 187L110 187L109 189L108 190L107 190Z','red fold right-facing narrow maximum']
 ]
};
for(const name of ['top-body','bottom']){const beforePng=await fs.readFile(input+'/'+name+'.png'),beforeSvg=await fs.readFile(input+'/'+name+'.svg','utf8'),old=await sharp(beforePng).ensureAlpha().raw().toBuffer(),raw=Buffer.from(old),reasons=new Map();
 const isEdge=(x,y)=>[[x-1,y],[x+1,y],[x,y-1],[x,y+1]].some(([u,v])=>old[(v*140+u)*4+3]===0);
 for(const [color,d,reason]of operations[name]){const mask=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" shape-rendering="crispEdges"><path fill="${palettes[name==='top-body'?'top':'bottom'][color]}" d="${d}"/></svg>`)).ensureAlpha().raw().toBuffer();for(let y=0;y<226;y++)for(let x=0;x<140;x++){const i=(y*140+x)*4,[r,g,b,a]=old.subarray(i,i+4);if(mask[i+3]!==255||a!==255||isEdge(x,y))continue;
  if(name==='top-body'){if(x<59||x>79||y<109||y>128||x>=68&&x<=71||!(r<130&&g<115&&b>=r-10&&r-g<35))continue;}
  else{if(x<88||x>112||y<179||y>194||!(r-g>34&&r>60&&b>g+8))continue;}
  for(let k=0;k<3;k++)raw[i+k]=mask[i+k];reasons.set(x+','+y,reason);
 }}
 const changed=[];for(let y=0;y<226;y++)for(let x=0;x<140;x++){let i=(y*140+x)*4;if(!old.subarray(i,i+4).equals(raw.subarray(i,i+4)))changed.push({x,y,color:'#'+[...raw.subarray(i,i+3)].map(c=>c.toString(16).padStart(2,'0')).join(''),reason:reasons.get(x+','+y)});}
 const patch=changed.map(({x,y,color})=>`<path fill="${color}" d="M${x} ${y}h1v1h-1Z"/>`).join(''),svg=beforeSvg.replace('</svg>',`<g id="grok-R10-${name}-short-stress-folds" shape-rendering="crispEdges">${patch}</g></svg>`),png=await sharp(raw,{raw:{width:140,height:226,channels:4}}).png().toBuffer();await fs.writeFile(root+'/src/'+name+'.png',png);await fs.writeFile(root+'/src/'+name+'.svg',svg);
 reports[name]={sourceHashes:{png:sha(beforePng),svg:sha(beforeSvg)},outputHashes:{png:sha(png),svg:sha(svg)},changedPixels:changed.length,bbox:[Math.min(...changed.map(c=>c.x)),Math.min(...changed.map(c=>c.y)),Math.max(...changed.map(c=>c.x)),Math.max(...changed.map(c=>c.y))],changes:changed};
 for(const [phase,source]of[['before',beforePng],['after',png]]){await fs.writeFile(root+'/evidence/'+phase+'-'+name+'-1x.png',source);const box=name==='top-body'?{left:48,top:94,width:47,height:45}:{left:75,top:154,width:44,height:52};await sharp(source).extract(box).resize(box.width*8,box.height*8,{kernel:'nearest'}).flatten({background:'#e9e5ee'}).toFile(root+'/evidence/'+phase+'-'+name+'-8x.png');}
}
const order=['back','hair-back','legs','bottom','top-body','face','hair-front','prop','top-arms','headwear'];for(const phase of['before','after']){const full=await sharp({create:{width:140,height:226,channels:4,background:'#00000000'}}).composite(await Promise.all(order.map(async n=>({input:await fs.readFile((phase==='after'&&reports[n]?root+'/src':input)+'/'+n+'.png')})))).png().toBuffer();await fs.writeFile(root+'/evidence/'+phase+'-character-1x.png',full);await sharp(full).resize(560,904,{kernel:'nearest'}).flatten({background:'#e9e5ee'}).toFile(root+'/evidence/'+phase+'-character-4x.png');}
await fs.writeFile(root+'/verification.json',JSON.stringify({round:'R10',author:'/root/grok',source:'R09/grok/src',actualAuthorLayers:order,changedLayers:['top-body','bottom'],status:'author-handoff-not-scored',layers:reports},null,2)+'\n');console.log(Object.fromEntries(Object.entries(reports).map(([k,v])=>[k,{...v,changes:v.changes.length}])));

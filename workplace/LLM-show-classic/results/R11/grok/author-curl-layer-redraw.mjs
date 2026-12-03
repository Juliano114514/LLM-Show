import fs from'node:fs/promises';import path from'node:path';import{createHash}from'node:crypto';import{sharp}from'../../../tools/pixel-svg.mjs';
const root=path.resolve('workplace/LLM-show-classic/results/R11/grok'),input=path.resolve('workplace/LLM-show-classic/results/R10/grok/src');await fs.mkdir(root+'/src',{recursive:true});await fs.mkdir(root+'/evidence',{recursive:true});const beforePng=await fs.readFile(input+'/hair-back.png'),beforeSvg=await fs.readFile(input+'/hair-back.svg','utf8'),old=await sharp(beforePng).ensureAlpha().raw().toBuffer(),raw=Buffer.from(old),reasons=new Map();
const colors={deep:'#684327',valley:'#805634',turn:'#aa784a',gold:'#d9a56b',peak:'#edc48b',glint:'#f5dba3'};
const shapes=[];const add=(mode,color,d,reason)=>shapes.push({mode,color,d,reason});
// Existing broad ribbons are divided into different lengths and overlapping turned planes.
add('inside','turn','M45 112L44 116L41 120L38 124L36 128L36 130L39 126L43 122L46 117L47 114Z','left shorter rear ribbon turned plane');
add('inside','valley','M44 116L42 120L39 123L38 126L40 124L43 122L45 118Z','left overlap valley tapered into turn');
add('inside','peak','M43 114L42 117L40 120L41 120L44 117L45 114Z','left rear lock short convex peak');
add('inside','gold','M38 124L36 128L34 133L32 139L32 143L34 139L36 134L39 129L41 125Z','left front ribbon unequal broad plane');
add('inside','peak','M38 125L36 128L35 131L35 133L37 130L39 127Z','left upper curl patch');
add('inside','valley','M36 131L34 135L33 140L33 144L34 142L35 138L37 133Z','left concave valley short lower bend');
add('inside','peak','M32 143L32 147L34 150L37 152L40 152L38 153L35 152L32 150L31 147Z','left hook reflection bends and changes width');
add('inside','turn','M35 151L38 152L41 151L42 152L40 154L37 154Z','left terminal bright band tapers to a narrow tip');
// New narrow secondary curls grow from existing locks and end at unequal heights.
add('branch','deep','M38 130L39 133L38 136L38 138L40 141L40 143L38 146L36 146L37 144L38 143L37 140L36 137L36 135Z','left secondary curl dark outside');
add('branch','gold','M38 132L38 135L37 137L38 140L39 142L38 144L37 145L38 142L37 139L37 136Z','left secondary curl front plane');
add('inside','turn','M98 103L97 107L99 111L103 116L108 120L110 122L109 119L104 114L101 109Z','right upper ribbon turned plane');
add('inside','valley','M98 106L99 110L103 115L106 117L104 113L101 109L100 106Z','right upper short overlap valley');
add('inside','peak','M99 105L100 109L103 112L104 113L103 110L101 107Z','right upper short convex reflection');
add('inside','gold','M106 117L110 121L113 125L115 129L116 134L116 136L117 132L116 127L112 121L108 117Z','right main front ribbon varying width');
add('inside','valley','M107 123L111 127L112 132L111 136L111 138L113 135L114 131L112 127L109 124Z','right main loop layered concavity');
add('inside','peak','M113 125L115 129L115 133L114 136L115 137L116 134L116 130L115 127Z','right outer convex patch with tapered end');
add('inside','peak','M112 141L109 144L106 146L105 147L108 147L111 145L114 142Z','right return curl brief light');
add('inside','turn','M107 146L105 148L104 150L105 152L107 153L106 151L106 149L109 147Z','right tail shifts into turned narrow tip');
add('branch','deep','M110 130L109 133L108 136L107 138L108 140L107 143L105 145L103 145L105 143L106 141L105 138L105 137L107 133Z','right secondary curl dark outside');
add('branch','gold','M109 132L108 135L107 137L107 138L108 140L106 143L105 144L107 141L106 139L106 138L108 134Z','right secondary curl narrow front plane');
for(const s of shapes){const pixels=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" shape-rendering="crispEdges"><path fill="${colors[s.color]}" d="${s.d}"/></svg>`)).ensureAlpha().raw().toBuffer();for(let y=99;y<=155;y++)for(let x=29;x<=119;x++){const i=(y*140+x)*4;if(pixels[i+3]!==255||s.mode==='inside'&&old[i+3]!==255)continue;for(let k=0;k<4;k++)raw[i+k]=pixels[i+k];reasons.set(x+','+y,s.reason);}}
function dot(x,y,color,reason){const i=(y*140+x)*4;if(!raw[i+3])return;for(let k=0;k<3;k++)raw[i+k]=parseInt(colors[color].slice(1+k*2,3+k*2),16);reasons.set(x+','+y,reason);}
for(const[x,y]of[[42,116],[41,117],[37,128],[36,129],[33,147],[34,149],[100,108],[102,111],[115,130],[115,131],[110,144]])dot(x,y,'glint','short convex maximum, unequal placement');
for(const[x,y]of[[37,136],[37,137],[38,143],[38,145],[108,134],[107,136],[107,137],[107,142],[106,144]])dot(x,y,'peak','secondary curl short reflection follows turn');
for(const[x,y]of[[40,122],[39,123],[35,134],[34,135],[32,140],[103,114],[104,115],[112,128],[112,129],[114,138],[113,139]])dot(x,y,'turn','fine strand roll-off between maxima');
const changed=[];let added=0,removed=0;for(let y=0;y<226;y++)for(let x=0;x<140;x++){const i=(y*140+x)*4;if(!old[i+3]&&raw[i+3])added++;if(old[i+3]&&!raw[i+3])removed++;if(!old.subarray(i,i+4).equals(raw.subarray(i,i+4)))changed.push({x,y,rgba:[...raw.subarray(i,i+4)],reason:reasons.get(x+','+y)});}
const paths=changed.map(({x,y,rgba:[r,g,b]})=>`<path fill="#${[r,g,b].map(c=>c.toString(16).padStart(2,'0')).join('')}" d="M${x} ${y}h1v1h-1Z"/>`).join('');const svg=beforeSvg.replace('</svg>',`<g id="grok-R11-multiple-overlapping-curls" shape-rendering="crispEdges">${paths}</g></svg>`),png=await sharp(raw,{raw:{width:140,height:226,channels:4}}).png().toBuffer();await fs.writeFile(root+'/src/hair-back.png',png);await fs.writeFile(root+'/src/hair-back.svg',svg);
const order=['back','hair-back','legs','bottom','top-body','face','hair-front','prop','top-arms','headwear'];for(const[phase,hair]of[['before',beforePng],['after',png]]){await fs.writeFile(root+'/evidence/'+phase+'-hair-back-1x.png',hair);await sharp(hair).resize(560,904,{kernel:'nearest'}).flatten({background:'#e9e5ee'}).toFile(root+'/evidence/'+phase+'-hair-back-4x.png');for(const[side,box]of[['left',{left:28,top:90,width:32,height:70}],['right',{left:85,top:90,width:40,height:70}]])await sharp(hair).extract(box).resize(box.width*8,box.height*8,{kernel:'nearest'}).flatten({background:'#e9e5ee'}).toFile(root+'/evidence/'+phase+'-'+side+'-8x.png');const full=await sharp({create:{width:140,height:226,channels:4,background:'#00000000'}}).composite(await Promise.all(order.map(async n=>({input:n==='hair-back'?hair:await fs.readFile(input+'/'+n+'.png')})))).png().toBuffer();await fs.writeFile(root+'/evidence/'+phase+'-character-1x.png',full);await sharp(full).resize(560,904,{kernel:'nearest'}).flatten({background:'#e9e5ee'}).toFile(root+'/evidence/'+phase+'-character-4x.png');}
const sha=b=>createHash('sha256').update(b).digest('hex');const v={round:'R11',author:'/root/grok',source:'R10/grok/src/hair-back',sourceHashes:{png:sha(beforePng),svg:sha(beforeSvg)},outputHashes:{png:sha(png),svg:sha(svg)},width:140,height:226,changedPixels:changed.length,newOpaquePixels:added,removedOpaquePixels:removed,bbox:[Math.min(...changed.map(c=>c.x)),Math.min(...changed.map(c=>c.y)),Math.max(...changed.map(c=>c.x)),Math.max(...changed.map(c=>c.y))],status:'author-handoff-not-scored',changes:changed};await fs.writeFile(root+'/verification.json',JSON.stringify(v,null,2)+'\n');console.log({...v,changes:changed.length});


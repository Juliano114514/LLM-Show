import fs from 'node:fs/promises';
import path from 'node:path';
// Fashion standing-F_1_0: retain the original SWF's finely drawn crown paths.
// 1014731-482 provides tapered flyaways and layered gloss; 1028247-482 provides
// tight sea-blue curls; 1026875-482 provides the straight GLM fringe. New long
// locks remain individual closed components on the unscaled source head.
const p = (d, fill, stroke, w=.5) => `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"` : ''}/>`;
const l = (d,c,w=.35) => p(d,'none',c,w);
const ellipse=(x,y,rx,ry,c)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
const component=(name,inner)=>`<g data-component="${name}">${inner}</g>`;
const hairColors={
  gpt:['#a89dbb','#ede7f7','#fffdfd','#c4b7d9'],
  deepseek:['#202c54','#42669c','#a2d4ed','#506ba3'],
  claude:['#854227','#d47d40','#ffcc89','#b15c30'],
  grok:['#9b733f','#e3ba70','#fff0c4','#ba9357'],
  qwen:['#393c70','#7082ba','#d0dbfa','#636da9'],
  gemini:['#474a99','#879ee9','#e5b6f2','#a677d1'],
  glm:['#10131e','#293347','#66738e','#1e2538'],
};
function tone(hex,stops) {
  const rgb=[1,3,5].map(n=>parseInt(hex.slice(n,n+2),16));
  const value=Math.min(1,(.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2])/225);
  const pos=Math.pow(value,.8)*(stops.length-1),a=Math.floor(pos),f=pos-a;
  const from=[1,3,5].map(n=>parseInt(stops[a].slice(n,n+2),16));
  const to=[1,3,5].map(n=>parseInt(stops[Math.min(a+1,stops.length-1)].slice(n,n+2),16));
  return '#'+from.map((v,i)=>Math.round(v+(to[i]-v)*f).toString(16).padStart(2,'0')).join('');
}
const archiveCache=new Map();
async function originalHair(repo,item,stops,layer='482',suffix='crown') {
  const filename=path.join(repo,`qq-show-fashion/fashion/extracted/${item}-${layer}.swf/frames/1.svg`);
  if(!archiveCache.has(filename))archiveCache.set(filename,fs.readFile(filename,'utf8'));
  let source=await archiveCache.get(filename);
  source=source.replace(/^[\s\S]*?<svg\b[^>]*>/,'').replace(/<\/svg>\s*$/,'');
  source=source.replace(/#[\da-f]{6}/gi,hex=>tone(hex,stops));
  const prefix=`archive-${item}-${layer}-${suffix}-`;
  return source.replaceAll('id="',`id="${prefix}`).replaceAll('url(#',`url(#${prefix}`).replaceAll('href="#',`href="#${prefix}`);
}

// A real SWF wave is reused at its native strand scale. Different overlapping
// sections follow deliberately drawn locks, not arbitrary noise or a stretched
// rectangular texture. 1014731/402 is a five-colour curved back-hair drawing;
// 1026879/482 supplies fine split curls and 1026875/482 supplies straight tips.
async function archiveDetail(id,repo,{dark,mid,shine,edge,fill}) {
  const palette=[dark,edge,mid,shine];
  const sourceItem=id==='glm'?'1026875':'1014731',sourceLayer=id==='glm'?'482':'402';
  const native=await originalHair(repo,sourceItem,palette,sourceLayer,`${id}-flow`);
  const curls=id==='glm'?'':await originalHair(repo,'1026879',palette,'482',`${id}-curls`);
  let grain=id==='glm'?'':await originalHair(repo,'1014731',palette,'482',`${id}-fine-grain`);
  let pathIndex=0;
  // The first two 1014731/482 paths are broad base planes. The remaining
  // source paths contain the actual split strands, tapered glints and fine
  // dark interstices; using those preserves native density without paper bands.
  grain=grain.replace(/<path\b[^>]*\/>/g,v=>pathIndex++<2?'':v);
  const root=`${id}-native-strand-library`,curlRoot=`${id}-native-curl-library`,grainRoot=`${id}-native-fine-grain-library`;
  const imported=s=>{let defs='';const draw=s.replace(/<defs\b[^>]*>([\s\S]*?)<\/defs>/g,(_,inner)=>{defs+=inner;return '';});return {defs,draw};};
  const n=imported(native),c=imported(curls),f=imported(grain);
  // Flat definitions also let downstream waist/neck clipping retain the SWF
  // libraries without accidentally splitting nested <defs> blocks.
  const library=`<defs>${n.defs}${c.defs}${f.defs}<g id="${root}">${n.draw}</g>${curls?`<g id="${curlRoot}">${c.draw}</g>`:''}${grain?`<g id="${grainRoot}">${f.draw}</g>`:''}</defs>`;
  const snippet=(key,box,tf,lib=root)=>{
    const [x,y,w,h]=box;
    const k=`${id}-${key}`,fadeX=.19,fadeY=.19;
    // Keep the archive's fine colour planes, tapering only the joins between
    // transplanted sections. Unfaded rectangular cuts make false hard notches.
    return `<defs><linearGradient id="${k}-fade-x"><stop stop-color="#fff" stop-opacity="0"/><stop offset="${fadeX}" stop-color="#fff"/><stop offset="${1-fadeX}" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="${k}-fade-y" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff" stop-opacity="0"/><stop offset="${fadeY}" stop-color="#fff"/><stop offset="${1-fadeY}" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="${k}-mask-x" maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${k}-fade-x)"/></mask><mask id="${k}-mask-y" maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${k}-fade-y)"/></mask></defs><g transform="${tf}" data-source="${lib===root?sourceItem+'-'+sourceLayer:lib===grainRoot?'1014731-482':'1026879-482'}.swf"><g mask="url(#${k}-mask-x)"><g mask="url(#${k}-mask-y)"><use xlink:href="#${lib}"/></g></g></g>`;
  };
  // Canonical closed tresses: one main fall and one narrower outer fall per
  // side. The space between them is real transparency from their outlines.
  // No broad U-shaped back plate bridges the neck, shoulders or lower locks.
  const tresses={
    gpt:[[[56,35,46,65,56,87,46,110,38,137,49,166,38,188],[3,5,6,5,5,4]],[[52,46,39,68,47,89,36,111,25,138,36,164,26,185],[2.4,4,4.8,4.2,4.8,4]]],
    deepseek:[[[56,35,44,58,55,76,43,96,34,117,46,141,35,163],[3,5,5.5,5,5.5,4]],[[51,46,37,64,44,83,32,104,23,124,36,146,27,159],[2.5,4,4.5,4,4.5,3.5]]],
    claude:[[[56,35,48,64,54,91,44,117,36,142,48,168,37,191],[3,4.5,5,4.5,5,3.7]],[[51,47,40,71,46,94,35,119,27,144,37,170,26,188],[2.2,3.8,4.2,4,4.2,3.5]]],
    grok:[[[55,27,39,48,54,68,42,91,31,115,47,147,35,171],[4,7,6,6,8,6]],[[48,39,32,60,44,81,30,105,18,128,34,153,24,169],[2.5,4,4.8,4.8,5.8,4]]],
    qwen:[[[56,35,45,64,55,85,44,108,35,133,49,157,38,178],[3,4.7,5.1,4.6,5,3.6]],[[51,47,40,68,46,90,34,113,25,137,39,161,28,176],[2.2,3.8,4.1,3.8,4.1,3.4]]],
    gemini:[[[56,35,45,55,55,74,43,92,33,111,45,134,35,151],[3,5,5,4,5,3]],[[51,45,35,64,45,81,31,100,20,119,34,140,25,150],[2.5,4,4.5,4.2,4,3]]],
    glm:[[[56,34,52,70,54,96,48,121,44,143,45,168,38,188],[3,4,3.7,3.5,4,3]],[[51.5,46,46,76,49,101,43,128,40,148,39,174,33,187],[1.5,2,2,2.2,2,1.8]]],
  }[id];
  const asym={gpt:[-2,0,-2,2,1,3,1],deepseek:[-2,1,-2,3,1,2,0],claude:[-2,0,-1,3,2,3,2],grok:[-3,2,-1,4,2,4,1],qwen:[-2,0,-1,2,2,2,1],gemini:[-2,1,-1,3,1,2,0],glm:[-2,0,-1,1,0,1,-1]}[id];
  const tressPath=(entry,side)=>{
    const [v,w]=entry,x=[];for(let i=0;i<7;i++)x.push(side?140-v[i*2]+asym[i]:v[i*2]);
    const sign=side?-1:1,xx=(i,o)=>x[i]+sign*o;
    return `M${xx(0,-w[0])} ${v[1]}C${xx(1,-w[1])} ${v[3]} ${xx(2,-w[2])} ${v[5]} ${xx(3,-w[3])} ${v[7]}C${xx(4,-w[4])} ${v[9]} ${xx(5,-w[5])} ${v[11]} ${xx(6,0)} ${v[13]}C${xx(5,w[5])} ${v[11]} ${xx(4,w[4])} ${v[9]} ${xx(3,w[3])} ${v[7]}C${xx(2,w[2])} ${v[5]} ${xx(1,w[1])} ${v[3]} ${xx(0,w[0])} ${v[1]}Z`;
  };
  const contours=[0,1].map(side=>tresses.map(entry=>tressPath(entry,side)).join(''));
  const leftSpecs={
    gpt:[[-15,15,-4],[-23,49,3],[-27,83,-3],[-28,116,5]],
    deepseek:[[-18,16,-6],[-28,49,4],[-25,82,-6]],
    claude:[[-16,20,-3],[-25,55,5],[-23,90,-2],[-31,116,5]],
    grok:[[-19,4,-6],[-27,39,7],[-32,75,-5],[-29,106,8]],
    qwen:[[-16,18,-3],[-25,53,5],[-23,86,-3],[-26,108,4]],
    gemini:[[-16,8,-4],[-24,39,6],[-23,64,-4]],
    glm:[[-3,13,-1],[-7,53,1],[-12,93,-2]],
  }[id];
  const rightSpecs={
    gpt:[[14,12,5],[22,47,-4],[26,81,4],[25,114,-5]],
    deepseek:[[16,18,6],[26,50,-5],[24,82,5]],
    claude:[[14,18,4],[23,54,-5],[25,89,3],[29,116,-4]],
    grok:[[18,5,6],[27,41,-7],[32,77,4],[28,108,-6]],
    qwen:[[15,17,4],[25,53,-4],[25,88,5],[28,110,-4]],
    gemini:[[16,9,4],[25,40,-6],[26,65,4]],
    glm:[[5,14,1],[11,54,-1],[16,94,2]],
  }[id];
  const fibreFamilies={
    gpt:[[52,53,42,73,50,84,42,100],[43,91,32,113,44,123,35,143],[37,130,26,148,41,161,30,183],[43,151,49,168,36,180,30,187]],
    deepseek:[[51,51,40,67,47,79,36,96],[39,88,27,107,40,117,31,135],[34,120,23,137,39,150,28,159]],
    claude:[[52,52,46,77,48,87,40,111],[43,103,31,128,43,141,32,163],[36,148,24,168,39,181,27,190]],
    grok:[[47,39,35,56,47,73,37,95],[40,83,29,104,42,116,29,135],[34,121,21,140,38,155,29,166]],
    qwen:[[52,52,43,72,48,86,39,105],[41,98,29,117,43,132,33,151],[37,138,25,155,41,170,30,177]],
    gemini:[[51,50,40,65,48,78,37,95],[39,87,28,106,42,117,31,134],[34,121,23,137,39,146,27,151]],
    glm:[[54,52,51,91,51,116,45,145],[49,112,46,144,43,171,36,185]],
  }[id];
  const fibres=side=>{
    // Unequal, tapered strands are grouped around actual bends and partings.
    // The offset profiles differ at root / bend / tip; they never become a
    // uniform full-length comb or a stack of identical highlight lines.
    const offsets=[[-1.3,-1.8,-.8,-.1,.13],[-.8,-.3,-1.0,.2,.08],[-.1,-.8,.4,.6,.21],[.5,.9,.1,1.0,.12],[1.2,1.9,1.0,1.5,.18],[2.0,1.8,2.4,1.9,.24],[2.8,2.5,3.1,2.3,.1],[3.5,3.2,3.5,3.0,.15]];
    let s='';
    for(let f=0;f<fibreFamilies.length;f++){
      const q=fibreFamilies[f];
      for(let n=0;n<offsets.length;n++){
        const o=offsets[n],width=o[4],xs=[q[0]+o[0],q[2]+o[1],q[4]+o[2],q[6]+o[3]];
        const xx=v=>side?140-v+(f%2?.8:-.6):v;
        const d=`M${xx(xs[0])} ${q[1]}C${xx(xs[1]+width*.25)} ${q[3]} ${xx(xs[2]+width)} ${q[5]} ${xx(xs[3])} ${q[7]}C${xx(xs[2]-width)} ${q[5]} ${xx(xs[1]-width*.2)} ${q[3]} ${xx(xs[0])} ${q[1]}Z`;
        const color=[dark,shine,edge,dark,shine,mid,dark,edge][(n+f)%8];
        s+=`<path d="${d}" fill="${color}" opacity="${color===shine?.58:.56}"/>`;
      }
    }
    return s;
  };
  let back=library;
  for(let side=0;side<2;side++){
    const shape=contours[side],mask=`${id}-${side?'right':'left'}-organic-lock`;
    const specs=side?rightSpecs:leftSpecs;
    const box=id==='glm'?(side?[79,49,16,46]:[47,49,16,46]):(side?[68,40,18,47]:[53,40,19,47]);
    let detail='',fine='';
    for(let n=0;n<specs.length;n++){
      const [dx,dy,a]=specs[n];
      detail+=snippet(`wave-${side}-${n}`,box,`translate(${dx} ${dy}) rotate(${a} ${side?77:61} 63)`);
      if(id!=='glm')fine+=snippet(`fine-grain-${side}-${n}`,side?[77,47,17,32]:[49,47,17,32],`translate(${side?dx-9:dx+4} ${dy-3}) rotate(${a} ${side?83:56} 63)`,grainRoot);
      if(id!=='glm'&&(n%2===1||id==='deepseek')){
        const curlBox=side?[76,47,17,32]:[48,47,18,32],sx=side?dx-8:dx+5;
        detail+=`<g opacity=".72">${snippet(`inner-curl-${side}-${n}`,curlBox,`translate(${sx} ${dy-4}) rotate(${a+(side?-3:3)} ${side?83:56} 63)`,curlRoot)}</g>`;
      }
    }
    back+=component(`${side?'right':'left'}-organic-long-hair`,p(shape,fill,dark,.3)+`<defs><clipPath id="${mask}"><path d="${shape}"/></clipPath></defs><g clip-path="url(#${mask})"><g opacity=".24">${detail}</g><g opacity=".52">${fine}</g>${fibres(side)}</g>`);
  }
  // Native free curls soften the silhouette at selected, unequal intervals.
  // Only these clear partings receive highlights; no evenly spaced striping.
  if(id!=='glm'){
    const curlSites={
      gpt:[[-20,47,-9],[-29,99,5],[22,62,9],[29,112,-6]],
      deepseek:[[-24,37,-12],[-30,80,6],[24,51,10],[29,91,-8]],
      claude:[[-22,62,-8],[-33,112,10],[26,73,7],[32,121,-8]],
      grok:[[-23,33,-11],[-35,82,9],[25,45,12],[36,94,-11]],
      qwen:[[-20,56,-8],[-28,101,7],[25,66,9],[30,111,-7]],
      gemini:[[-22,26,-9],[-28,66,6],[24,34,9],[28,72,-6]],
    }[id];
    for(let n=0;n<curlSites.length;n++){
      const [dx,dy,a]=curlSites[n],side=n>1;
      const d=side?'M80 47C91 50 92 61 85 66C79 70 81 75 87 78C75 77 71 70 78 65C86 59 85 52 77 49Z':'M60 47C49 50 48 61 55 66C61 70 59 75 53 78C65 77 69 70 62 65C54 59 55 52 63 49Z';
      const key=`${id}-free-curl-${n}-contour`;
      const texture=snippet(`free-curl-${n}`,side?[74,47,20,32]:[46,47,22,32],'',curlRoot);
      back+=`<g data-component="free-curled-lock-${n+1}" transform="translate(${dx} ${dy}) rotate(${a} ${side?83:56} 63)">${p(d,fill,dark,.28)}<defs><clipPath id="${key}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${key})">${texture}</g></g>`;
    }
  }
  let front='';
  if(id!=='glm'){
    front=library;
    const end={gpt:137,deepseek:112,claude:141,grok:108,qwen:112,gemini:120}[id];
    const left=`M54 60C50 80 56 95 52 ${end-16}Q54 ${end-7} 49 ${end}L55 ${end-5}Q59 ${end-14} 56 ${end-24}C59 91 56 77 59 61Z`;
    const right=`M83 59C88 79 81 94 86 ${end-15}Q83 ${end-5} 91 ${end+3}L85 ${end-1}Q80 ${end-12} 83 ${end-24}C80 91 84 76 80 61Z`;
    for(let side=0;side<2;side++){
      const key=`${id}-front-fine-lock-${side}`,d=side?right:left;
      let s=snippet(`front-root-${side}`,side?[76,47,18,32]:[48,47,18,32],`translate(${side?46:23} 20) scale(.5 1)`,curlRoot);
      if(end>120)s+=snippet(`front-tip-${side}`,side?[76,47,18,32]:[48,47,18,32],`translate(${side?46:23} 48) scale(.5 1)`,curlRoot);
      front+=`<defs><clipPath id="${key}"><path d="${d}"/></clipPath></defs><g opacity=".65" clip-path="url(#${key})">${s}</g>`;
    }
  }
  if(id==='gemini'){
    const bun=(name,x,y,sign)=>component(name,
      p(`M${x} ${y-3}C${x+sign*6} ${y-8} ${x+sign*9} ${y-1} ${x+sign*5} ${y+3}Q${x+sign*2} ${y+8} ${x-sign*4} ${y+4}Q${x+sign*3} ${y+6} ${x+sign*4} ${y}Q${x+sign*1.5} ${y-5} ${x-sign*2} ${y+1}Z`,fill,dark,.32)+
      l(`M${x+sign*.8} ${y-2.1}Q${x+sign*6} ${y-5} ${x+sign*6.3} ${y-.2}Q${x+sign*6.5} ${y+3} ${x+sign*2.3} ${y+4.5}`,shine,.27)+
      l(`M${x+sign*1} ${y-3.2}Q${x+sign*6.7} ${y-5.8} ${x+sign*7.2} ${y-.1}Q${x+sign*7} ${y+4} ${x+sign*1.7} ${y+5.4}`,edge,.18));
    back+=bun('left-coiled-hair-bun',53,37,-1)+bun('right-coiled-hair-bun',87,32,1);
  }
  if(id==='glm'){
    // Three intentional fine tips follow the straight fall; no noisy fringe.
    front+=component('separate-straight-tips',
      p('M53 66C51 102 49 137 43 162Q40 177 35 187C44 177 47 160 49 145L56 72Z',mid,dark,.22)+
      l('M53 73C51 118 47 163 38 183',shine,.16)+
      p('M85 65C89 104 87 139 96 164Q98 178 105 187C96 180 92 166 91 149L82 72Z',mid,dark,.22)+
      l('M85 73C89 116 88 155 102 183',shine,.15));
  }
  return {back,front};
}
export async function hair(id,{repo}) {
  const [dark,mid,shine,edge]=hairColors[id];
  const gradient=`<defs><linearGradient id="${id}-hair" x1="0" x2="1"><stop stop-color="${dark}"/><stop offset=".25" stop-color="${mid}"/><stop offset=".46" stop-color="${edge}"/><stop offset=".64" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient><linearGradient id="${id}-hair-gloss" x1="0" y1="0" x2=".15" y2="1"><stop stop-color="${shine}" stop-opacity=".06"/><stop offset=".25" stop-color="${shine}" stop-opacity=".74"/><stop offset=".48" stop-color="${shine}" stop-opacity=".13"/><stop offset=".74" stop-color="${shine}" stop-opacity=".5"/><stop offset="1" stop-color="${shine}" stop-opacity="0"/></linearGradient>${id==='gemini'?'<linearGradient id="gemini-rainbow" x1="0" y1="0" x2="0.2" y2="1"><stop stop-color="#6c8cdc"/><stop offset=".38" stop-color="#8780d1"/><stop offset=".74" stop-color="#c18adb"/><stop offset="1" stop-color="#edb3ec"/></linearGradient>':''}</defs>`;
  const fill=id==='gemini'?'url(#gemini-rainbow)':`url(#${id}-hair)`;
  const gloss=`url(#${id}-hair-gloss)`;
  const ribbon=(name,d,band,flow)=>component(name,p(d,fill,dark,.42)+p(band,gloss)+l(flow,shine,.22));
  // Only a compact scalp support remains behind the face. Long-hair volume
  // comes exclusively from archiveDetail's separated canonical tresses.
  let back=gradient+component('rear-scalp-cap',p('M57 27Q69 19 82 27Q86 36 83 44L79 50H61L56 44Q53 36 57 27Z',fill,dark,.32));
  const detail=await archiveDetail(id,repo,{dark,mid,shine,edge,fill});
  back+=detail.back;
  let front=gradient;
  // Custom long side locks connect to the unscaled, finely drawn original
  // crown and fringe. The centre is clipped below the jaw to keep the bodice.
  const sideEnd={gpt:137,deepseek:112,claude:141,grok:108,qwen:112,gemini:120,glm:145}[id];
  const fy=y=>43+(y-43)*(sideEnd-43)/98;
  front+=ribbon('left-face-framing-lock',`M54 43C49 ${fy(62)} 55 ${fy(82)} 50 ${fy(103)}C47 ${fy(116)} 53 ${sideEnd-13} 48 ${sideEnd}C57 ${sideEnd-5} 57 ${sideEnd-19} 56 ${fy(109)}C55 ${fy(86)} 61 ${fy(63)} 59 46Z`,`M54 ${fy(49)}C52 ${fy(69)} 56 ${fy(83)} 53 ${fy(103)}C51 ${fy(116)} 55 ${sideEnd-11} 51 ${sideEnd-4}C57 ${sideEnd-14} 54 ${fy(116)} 55 ${fy(107)}C57 ${fy(88)} 54 ${fy(72)} 57 ${fy(49)}Z`,`M55 ${fy(48)}C50 ${fy(76)} 57 ${fy(99)} 53 ${fy(117)}Q55 ${sideEnd-8} 50 ${sideEnd-3}`);
  front+=ribbon('right-face-framing-lock',`M84 41C90 ${fy(65)} 82 ${fy(85)} 88 ${fy(107)}C91 ${fy(121)} 84 ${sideEnd-9} 91 ${sideEnd+4}C82 ${sideEnd+1} 81 ${sideEnd-14} 83 ${fy(112)}C85 ${fy(87)} 79 ${fy(64)} 81 45Z`,`M84 ${fy(48)}C87 ${fy(72)} 82 ${fy(90)} 86 ${fy(109)}C89 ${fy(121)} 84 ${sideEnd-10} 88 ${sideEnd-1}C83 ${sideEnd-11} 87 ${fy(119)} 85 ${fy(108)}C82 ${fy(89)} 86 ${fy(73)} 83 ${fy(49)}Z`,`M84 ${fy(47)}C88 ${fy(78)} 82 ${fy(101)} 86 ${fy(119)}Q83 ${sideEnd-7} 89 ${sideEnd+1}`);
  for(let i=0;i<(id==='glm'?0:11);i++) {
    front+=l(`M${54+i*.3} ${46+i*.5}C${50+i*.4} ${fy(77)} ${57-i*.2} ${fy(101)} ${52+i*.15} ${sideEnd-19}Q${53+i*.12} ${sideEnd-8} ${49+i*.4} ${sideEnd-3-i*.4}`,[dark,shine,mid,shine][i%4],i%4===1?.14:.18);
    front+=l(`M${84-i*.2} ${46+i*.5}C${88-i*.3} ${fy(79)} ${81+i*.15} ${fy(100)} ${86-i*.13} ${sideEnd-19}Q${85-i*.12} ${sideEnd-7} ${90-i*.4} ${sideEnd+1-i*.4}`,[dark,shine,mid,shine][i%4],i%4===1?.14:.18);
  }
  const sourceItem={gpt:'1014731',deepseek:'1028247',claude:'1014731',grok:'1014731',qwen:'1014731',gemini:'1014731',glm:'1026875'}[id];
  const source=await originalHair(repo,sourceItem,[dark,edge,mid,shine]);
  const crownClip=id==='glm'?'M0 0H140V46L87 46Q84 52 82 61L80 52H61L58 60Q54 51 52 46H0Z':'M0 0H140V52H0ZM0 52H61V110H0ZM80 52H140V110H80Z';
  front+=`<defs><clipPath id="original-hair-clip"><path d="${crownClip}"/></clipPath></defs><g data-component="archive-crown-and-fringe" data-source="${sourceItem}-482.swf" clip-path="url(#original-hair-clip)">${source}</g>`;
  front+=detail.front;
  if(id==='qwen') {
    for(let i=0;i<8;i++) {
      const y=54+i*6.0,x=85.5+Math.sin(i*.28)*3.2,r=4.3-i*.16;
      const left=`M${x} ${y}C${x-r} ${y-2} ${x-r-1.4} ${y+2} ${x-1.3} ${y+5.4}L${x+1} ${y+7}Q${x-1.2} ${y+3} ${x+1} ${y+1}Z`;
      const right=`M${x} ${y+.7}Q${x+r+1.2} ${y-1.2} ${x+r} ${y+2.7}Q${x+2.4} ${y+5.8} ${x-1} ${y+7.4}L${x-2.2} ${y+5.8}Q${x+1.7} ${y+3.9} ${x} ${y+.7}Z`;
      front+=component(`woven-braid-link-${i+1}`,p(left,fill,dark,.29)+p(`M${x-1} ${y+.2}Q${x-r} ${y} ${x-r+.7} ${y+2.1}L${x+.1} ${y+5.4}L${x-1.7} ${y+4.7}Q${x-r-1} ${y+1.8} ${x-1} ${y+.2}Z`,gloss)+p(right,fill,dark,.29)+p(`M${x+.7} ${y+1.2}Q${x+r} ${y+.1} ${x+r-.5} ${y+2.6}Q${x+1.8} ${y+5.0} ${x-.4} ${y+6.3}L${x+.4} ${y+4.8}Q${x+2.3} ${y+3.4} ${x+.7} ${y+1.2}Z`,gloss)+l(`M${x-r+.6} ${y+1.1}Q${x-r+.2} ${y+2.5} ${x-.3} ${y+5.8}M${x+1} ${y+1.6}Q${x+r+.2} ${y+.4} ${x+r-.8} ${y+2.6}`,shine,.16));
    }
    front+=component('braid-tie-and-loose-tail',
      p('M87 100Q83 104 84 110Q86 117 83 124Q93 120 93 111Q92 105 90 101Z',fill,dark,.34)+
      p('M87.2 103Q85.4 110 87 115L85.7 121Q90.4 116 88.9 111L88.2 104Z',gloss)+
      l('M87.3 104Q85.5 110 88.2 114Q88.8 118 86 121',shine,.18)+
      p('M86 100Q81 96 80 101L85 104L81 109L86 107L88 102L92 106L96 106Q94 101 89 100Z','#364367',dark,.31)+
      p('M85.7 100L88.9 100L89.3 102.4L86 102.8Z',edge,dark,.25)+
      l('M81.3 101.1L84.8 102.3M90.4 101.5L94.1 104.1',shine,.22));
  }
  return {backHair:back,frontHair:front};
}


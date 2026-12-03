// Native-pixel pose work, studied against classic default, pink short-skirt
// boots, black skirt/white boots, blue-skirt sandals and outfit walking poses.
// A continuous displacement field keeps their soft knees and ankles; the sock
// opening at y179 is deliberately NOT treated as a knee joint.
const STANCES = {
  gpt: { left: [[63,145],[61,168],[56,200]], right: [[76,145],[74,168],[69,198]], skirt: -.025 },
  deepseek: { left: [[63,145],[60,168],[58,199]], right: [[76,145],[77,168],[75,201]], skirt: .025 },
  claude: { left: [[63,145],[63,168],[63,200]], right: [[76,145],[75,168],[76,196]], skirt: -.018 },
  grok: { left: [[63,145],[60,168],[56,200]], right: [[76,145],[78,168],[80,196]], skirt: .03 },
  qwen: { left: [[63,145],[64,168],[67,200]], right: [[76,145],[75,168],[76,199]], skirt: -.03 },
  gemini: { left: [[63,145],[61,168],[60,200]], right: [[76,145],[72,166],[84,187]], skirt: -.03, bend: true },
  glm: { left: [[63,145],[64,168],[66,200]], right: [[76,145],[75,168],[73,197]], skirt: .018 },
};

// The original naked base's apparent knee centre was estimated from the real
// outline at y165–171. Ankle anchors sit above the original toes/sole pixels.
const SOURCE = {
  left: [[62.5,145],[60.5,168],[53.5,200]],
  right: [[75.5,145],[75.5,168],[76,200]],
};

// Original skirt silhouette samples, read at native resolution before posing.
// These are only used to put the existing textured edge under the fingers.
const EDGE_ROWS = [131,137,139,142,143,146,155];
const SKIRT_EDGES = {
  base: [[55,83],[54,85],[54,84],[56,82],[57,81],[57,81],[57,81]],
  gpt: [[50,82],[48,83],[48,84],[47,85],[47,86],[46,85],[43,86]],
  deepseek: [[53,83],[51,85],[50,86],[49,87],[49,87],[48,88],[45,91]],
  claude: [[53,83],[51,85],[51,86],[50,87],[50,87],[49,88],[46,91]],
  grok: [[54,85],[52,87],[52,88],[51,90],[51,90],[50,92],[47,97]],
  qwen: [[54,84],[52,86],[52,86],[51,87],[51,87],[50,88],[47,91]],
  gemini: [[53,85],[51,88],[50,89],[49,90],[49,90],[48,91],[45,94]],
  glm: [[54,84],[52,89],[52,89],[51,87],[51,88],[50,89],[47,92]],
};

function inner(svg) {
  return svg.replace(/^\s*<\?xml[^>]*>\s*/, '').replace(/^[\s\S]*?<svg\b[^>]*>/, '').replace(/<\/svg>\s*$/, '');
}

function wrap(body, title) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226" shape-rendering="crispEdges"><title>${title}</title>${body}</svg>`;
}

const matrix = values => `matrix(${values.map(n => +n.toFixed(6)).join(' ')})`;

// Hermite displacement, rather than straight centreline replacement, preserves
// the old base's calf bulge, soft knee indentation and tapered ankle pixels.
function curveAt(knots, y) {
  const slope = i => i === 0 ? (knots[1][1]-knots[0][1])/(knots[1][0]-knots[0][0]) :
    i === knots.length-1 ? (knots[i][1]-knots[i-1][1])/(knots[i][0]-knots[i-1][0]) :
      (knots[i+1][1]-knots[i-1][1])/(knots[i+1][0]-knots[i-1][0]);
  if(y<knots[0][0])return knots[0][1]+slope(0)*(y-knots[0][0]);
  const last=knots.length-1;
  if(y>knots[last][0])return knots[last][1]+slope(last)*(y-knots[last][0]);
  let i=0;while(i<last-1&&y>knots[i+1][0])i++;
  const span=knots[i+1][0]-knots[i][0], t=(y-knots[i][0])/span;
  return (2*t**3-3*t*t+1)*knots[i][1]+(t**3-2*t*t+t)*span*slope(i)+
    (-2*t**3+3*t*t)*knots[i+1][1]+(t**3-t*t)*span*slope(i+1);
}

export function poseLegs(sourceSvg, materialId, pose) {
  const stance = STANCES[pose.id];
  if (!stance) throw new Error(`Unknown classic stance: ${pose.id}`);
  const prefix = `pose-legs-${materialId}-${pose.id}`;
  const sourceId = `${prefix}-source`;
  const clips = [], hipShift=pose.hipShift||0;
  function limb(side) {
    const x = side === 'left' ? 0 : 70;
    const source = SOURCE[side], target = stance[side];
    const dx = source.map((p,i)=>[p[1],target[i][0]-p[0]+hipShift*[1,.45,0][i]]);
    const dy = source.map((p,i)=>[p[1],target[i][1]-p[1]]);
    let markup='';
    // One-native-pixel source rows form a continuous curve, including across
    // the knee. Adjacent cells share an edge; no rigid split or painted bridge
    // crosses the skin or the leg warmer's separate y179 opening.
    for(let y=140;y<197;y++) {
      const at=y+.5, tx=curveAt(dx,at), ty=curveAt(dy,at);
      const sx=(curveAt(dx,at+.1)-curveAt(dx,at-.1))/.2;
      const sy=(curveAt(dy,at+.1)-curveAt(dy,at-.1))/.2;
      // Cuff cross-sections follow the calf instead of remaining a ruler-flat
      // horizontal cut through a slanted leg. Fade the small tilt into skin
      // and fabric; shoes remain a single undistorted piece below y197.
      const band=materialId==='gemini'?[175,191]:materialId==='grok'?[185,197]:null;
      const fade=band&&at>band[0]&&at<band[1]?Math.sin(Math.PI*(at-band[0])/(band[1]-band[0])):0;
      const tilt=-Math.max(-.24,Math.min(.24,sx/(1+sy)))*fade;
      const center=curveAt(source.map(p=>[p[1],p[0]]),at);
      const clipId=`${prefix}-${side}-${y}`;
      clips.push(`<clipPath id="${clipId}"><path d="M${x} ${y}h70v1.025h-70z"/></clipPath>`);
      markup+=`<g transform="${matrix([1,tilt,sx,1+sy,tx-sx*at,ty-sy*at-tilt*center])}"><g clip-path="url(#${clipId})"><use href="#${sourceId}"/></g></g>`;
    }
    // Keep the shoe as one piece. A mild final shear follows the ankle while
    // leaving the original heel/toe shape readable instead of twisting it.
    const at=197, tx=curveAt(dx,at), ty=curveAt(dy,at);
    const sx=Math.max(-.28,Math.min(.28,(curveAt(dx,at+.1)-curveAt(dx,at-.1))/.2));
    const clipId=`${prefix}-${side}-foot`;
    // The gap between the two original shoes is transparent. Do not bring the
    // other shoe's antialiased edge into the left shoe's displaced clip.
    const footWidth=side==='left'?68:70;
    clips.push(`<clipPath id="${clipId}"><path d="M${x} 197h${footWidth}v29h-${footWidth}z"/></clipPath>`);
    return markup+`<g transform="${matrix([1,0,sx,1,tx-sx*at,ty])}"><g clip-path="url(#${clipId})"><use href="#${sourceId}"/></g></g>`;
  }
  // The back foot is drawn first when the ankles cross. Every item follows the
  // chosen top's stance, including old default shoes in a mixed outfit.
  const legs = limb('right') + limb('left');
  return wrap(`<defs><g id="${sourceId}">${inner(sourceSvg)}</g>${clips.join('')}</defs>${legs}`, `${materialId} · ${pose.id} · continuous classic knee and ankle curves`);
}

export function poseSkirt(sourceSvg, materialId, pose) {
  const stance = STANCES[pose.id];
  if (!stance) throw new Error(`Unknown classic stance: ${pose.id}`);
  const prefix = `pose-skirt-${materialId}-${pose.id}`, sourceId = `${prefix}-source`;
  const shear = stance.skirt, hipShift=pose.hipShift||0;
  if (materialId === 'gemini' && pose.id === 'gemini') {
    // Open the two hanging panels around the bent leg. Shearing the whole
    // short skirt toward the support foot would obscure the lifted knee/sock.
    const defs = `<defs><g id="${sourceId}">${inner(sourceSvg)}</g><clipPath id="${prefix}-short"><path d="M0 0h140v155H0z"/></clipPath><clipPath id="${prefix}-left-panel"><path d="M0 155h70v71H0z"/></clipPath><clipPath id="${prefix}-right-panel"><path d="M70 155h70v71H70z"/></clipPath></defs>`;
    const short = `<g clip-path="url(#${prefix}-short)"><use href="#${sourceId}"/></g>`;
    const left = `<g transform="matrix(1 0 -.12 1 18.6 0)"><g clip-path="url(#${prefix}-left-panel)"><use href="#${sourceId}"/></g></g>`;
    const right = `<g transform="matrix(1 0 .13 1 -20.15 0)"><g clip-path="url(#${prefix}-right-panel)"><use href="#${sourceId}"/></g></g>`;
    return wrap(defs+`<g transform="translate(${hipShift} 0)">${short+left+right}</g>`, `${materialId} · ${pose.id} · open hanging panels around raised knee`);
  }
  // The waistband follows the hip while the neck stays fixed in the top layer.
  // Plain poses use one continuous shear; gripped skirts below retain their
  // original textile paths and curve them locally into the lifted edge.
  const clips=[`<clipPath id="${prefix}-waist"><path d="M0 0h140v128H0z"/></clipPath>`,`<clipPath id="${prefix}-hem"><path d="M0 128h140v98H0z"/></clipPath>`];
  const waist=`<g transform="translate(${hipShift} 0)" clip-path="url(#${prefix}-waist)"><use href="#${sourceId}"/></g>`;
  let hem=`<g transform="matrix(1 0 ${shear} 1 ${hipShift-128*shear} 0)"><g clip-path="url(#${prefix}-hem)"><use href="#${sourceId}"/></g></g>`;
  const side = pose.id === 'deepseek' ? 'left' : ['claude', 'grok'].includes(pose.id) ? 'right' : null;
  if (side) {
    const [hx,hy]=pose[side].wrist, inward=side==='left'?1:-1, sourceY=hy+2;
    const edgeColumn=side==='left'?0:1, samples=SKIRT_EDGES[materialId];
    let edgeIndex=0;while(edgeIndex<EDGE_ROWS.length-2&&sourceY>EDGE_ROWS[edgeIndex+1])edgeIndex++;
    const mix=Math.max(0,Math.min(1,(sourceY-EDGE_ROWS[edgeIndex])/(EDGE_ROWS[edgeIndex+1]-EDGE_ROWS[edgeIndex])));
    const edge=samples[edgeIndex][edgeColumn]*(1-mix)+samples[edgeIndex+1][edgeColumn]*mix;
    const width=8, anchor=edge+inward*width;
    const desired=hx-edge-hipShift-shear*(sourceY-128);
    const offset=side==='left'?Math.max(-3,Math.min(0,desired)):Math.max(0,Math.min(3,desired));
    const scale=1+Math.abs(offset)/width;
    hem='';
    // A very small lift affects only the outer eight pixels, leaving the apron
    // and main embroidered panels untouched. Conservative 2px up / 3px out
    // bounds avoid winding the native fabric grain into concentric curves.
    for(let y=128;y<226;y++) {
      const at=y+.5, ramp=Math.min(1,Math.max(0,(at-128)/3));
      const envelope=Math.exp(-(((at-sourceY)/7)**2))*ramp*ramp*(3-2*ramp);
      const zones=side==='left'?[[0,anchor,true],[anchor,140-anchor,false]]:[[0,anchor,false],[anchor,140-anchor,true]];
      for(const [x,zoneWidth,active] of zones) {
        const a=active?1+(scale-1)*envelope:1;
        const b=active?inward*2*envelope/width:0;
        const e=anchor+hipShift-anchor*a+shear*(at-128), f=-anchor*b;
        const clipId=`${prefix}-${active?'outer':'inner'}-${y}`;
        clips.push(`<clipPath id="${clipId}"><path d="M${x} ${y}h${zoneWidth}v1.025h-${zoneWidth}z"/></clipPath>`);
        hem+=`<g transform="${matrix([a,b,0,1,e,f])}"><g clip-path="url(#${clipId})"><use href="#${sourceId}"/></g></g>`;
      }
    }
  }
  const defs=`<defs><g id="${sourceId}">${inner(sourceSvg)}</g>${clips.join('')}</defs>`;
  return wrap(defs+waist+hem, `${materialId} · ${pose.id} · waist-pinned textured skirt fold`);
}

export const CLASSIC_STANCES = STANCES;

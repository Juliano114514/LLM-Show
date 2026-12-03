// Small, native-coordinate SVG authoring tools for the classic character passes.
export const skin = { ink:'#b77e53', shade:'#e7ac78', mid:'#facb9d', light:'#ffe0ba', shine:'#fff0d6' };
export const path = (d, fill, stroke, width=.7) => `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"` : ''}/>`;
export const line = (d, stroke, width=.65) => path(d,'none',stroke,width);
export const overlay = (svg, markup, id='character-refinement') => svg.replace(/<\/svg>\s*$/,`<g id="${id}">${markup}</g></svg>`);
export const group = (id, markup) => `<g id="${id}">${markup}</g>`;
export const armPlane = (side, plane, markup) => `<g clip-path="url(#pose-${plane}-${side})">${markup}</g>`;
export const groundedLegs = (markup, drawnBottom) => `<g transform="translate(0 143) scale(1 ${(212-143)/(drawnBottom-143)}) translate(0 -143)">${markup}</g>`;
export const replaceDrawing = (svg, markup, id) => svg.replace(/(<svg\b[^>]*>)[\s\S]*<\/svg>\s*$/,`$1${group(id,markup)}</svg>`);
// The standing drawing contains skin beside its old armholes. A tailored
// torso mask removes those remnants when a character authors its own sleeves.
// Mixed wardrobes retain the generic source mask and their existing contract.
export const tailoredBodice = svg => svg.replace(/(<clipPath id="pose-bodice"><path d=")[^"]+("\/>)/,
  '$1M63 82H77V92L80 97L77.8 109L79.5 130H59.5L61.5 109L59.5 97L63 92Z$2');
export function replaceFringe(svg, markup, id, region='M50 46H91V74H50Z') {
  return svg.replace(/(<svg\b[^>]*>)([\s\S]*)(<\/svg>\s*)$/,
    (_,open,body,close)=>`${open}<defs><clipPath id="${id}-mask"><path d="M0 0H140V226H0Z${region}" clip-rule="evenodd" fill-rule="evenodd"/></clipPath></defs><g clip-path="url(#${id}-mask)">${body}</g>${group(id,markup)}${close}`);
}
export function replaceGroup(svg, id, markup) {
  const start=svg.indexOf(`<g id="${id}"`);
  if(start<0)throw new Error(`Missing SVG group ${id}`);
  const tags=/<\/?g\b[^>]*>/g;tags.lastIndex=start;
  let depth=0,match;
  while((match=tags.exec(svg))){
    depth+=match[0].startsWith('</')?-1:match[0].endsWith('/>')?0:1;
    if(depth===0)return svg.slice(0,start)+`<g id="${id}">${markup}</g>`+svg.slice(tags.lastIndex);
  }
  throw new Error(`Unclosed SVG group ${id}`);
}

// Native-coordinate drawing primitives. Bodies remain individually authored:
// no stock stick-limb, ellipse-joint or clothing deformation generator.
// Modal skin colors measured from the real default top/bottom, alpha > 128.
export const skin = {ink:'#df9045',shade:'#fdc68f',mid:'#fbdabb',light:'#fde7cf',shine:'#fee8cf'};
export const path = (d,fill,stroke,width=.65) => `<path d="${d}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`:''}/>`;
export const line = (d,stroke,width=.6) => path(d,'none',stroke,width);
export const group = (id,markup) => `<g id="${id}">${markup}</g>`;
// Match the original skin's discrete pigment coverage without thickening every
// stroke. Clothing/hair remain unaffected; this is not a global pixel filter.
const skinPigments = new Set([...Object.values(skin),'#fff1dd']);
export function nativeSkin(markup) {
  return markup.replace(/<path\b[^>]*>/g,tag=>{
    const colors=[...tag.matchAll(/(?:fill|stroke)="(#[0-9a-f]{6})"/gi)].map(match=>match[1].toLowerCase());
    return colors.some(color=>skinPigments.has(color))&&!tag.includes('shape-rendering=')
      ? tag.replace('<path','<path shape-rendering="crispEdges"') : tag;
  });
}
// Adjust authored contour volume across a limb's normal, retaining its axis and
// length. This acts on paths, so a part can still be isolated for measurements.
export function normalContour(markup,[cx,cy],[tx,ty],scale,phase=0){
  const length=Math.hypot(tx,ty),nx=-ty/length,ny=tx/length;
  const a=1+(scale-1)*nx*nx,b=(scale-1)*nx*ny,d=1+(scale-1)*ny*ny;
  const matrix=`matrix(${a} ${b} ${b} ${d} ${cx-a*cx-b*cy+nx*phase} ${cy-b*cx-d*cy+ny*phase})`;
  return markup.replace(/<path\b/g,`<path transform="${matrix}"`);
}
export const escapeXml = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
// Curved authoring outlines receive native-resolution coverage, matching the
// fine antialiasing present in the original default, before pixel SVG tracing.
export const doc = (markup,title='Classic QQ Show remake') => `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226"><title>${escapeXml(title)}</title>${markup}</svg>`;
export const layerOrder = ['back','hair-back','legs','bottom','top-body','face','hair-front','prop','top-arms','headwear'];
export const layerZ = {back:10,'hair-back':20,legs:30,bottom:40,'top-body':50,face:70,'hair-front':80,prop:84,'top-arms':85,headwear:90};

import fs from 'node:fs/promises';
import path from 'node:path';

export const SOFT_FOX_EAR_REFERENCES = [
  'ai-girls-atlas/assets/zipzippipe/glm/normal-zipzippipe-pixiv-148186519-p06.jpg',
  'qq-show-classic/headwear/灵动猫耳.gif',
  'qq-show-classic/companion/小花猫.gif',
  'qq-show-classic/companion/小橘猫.gif',
];
const EAR_GROUP=/<g\b[^>]*\bid=["']glm-(?:wide|soft)-fox-ears["'][^>]*>[\s\S]*?<\/g>/;

// Keep the original ear roots beneath the maid band. The outer tips sit lower
// than the old straight triangles; shallow curved backs and soft lower lobes
// make these broad fox ears read as relaxed fur rather than a rigid headband.
function softFoxEarGroup() {
  return `<g id="glm-soft-fox-ears" shape-rendering="geometricPrecision">
    <path data-ear-side="left" d="M53.5 44.5C47.5 42.4 40.4 43.2 33.2 42Q30.9 41.4 30.3 42.2C33.3 44.3 34.7 47.1 37.8 49.5C42.4 54.4 47.7 56 52.8 53.1Q57.1 50.7 56.3 47.4Q55.2 45.2 53.5 44.5Z" fill="#252936" stroke="#171b24" stroke-width=".8" stroke-linejoin="round"/>
    <path data-ear-side="right" d="M86.1 44.2C92.3 42.1 99.6 42.4 105.8 40.9Q108 40.2 108.4 41.2C106.1 44.5 102.7 47.8 99.8 50.4C95.1 54.8 90.8 56.1 86.2 53Q81.7 50 82.3 47.2Q83.6 45.2 86.1 44.2Z" fill="#252936" stroke="#171b24" stroke-width=".8" stroke-linejoin="round"/>
    <path d="M33.6 43.5Q39.8 44.3 45.5 46.2Q49.6 47.1 53.8 48.4M105.6 42.3Q99.5 44.1 94.4 45.5Q89.9 46.7 85 48.4" fill="none" stroke="#4d586d" stroke-width=".65" stroke-linecap="round"/>
    <path d="M35.6 44.5C39.2 45.2 42.8 46.4 46.4 47.2Q49.5 47.7 53 49.4Q52.1 52.5 49.3 53.1L48.5 51.7Q46.9 54.1 45.5 52.5L45.2 50.7Q43.6 52 42.1 50.3L42.9 49.6Q40.2 49.8 38.9 47.9L40.1 47.5Q37.3 46.8 35.6 44.5Z" fill="#d9d6e2"/>
    <path d="M102.7 43.9C99.5 45.1 95.9 46.5 92.3 47.4Q88.9 48.2 85.5 49.7Q86.3 52.6 89.5 53.2L90.2 51.6Q92 53.7 93.4 52.1L93.6 50.6Q95.4 51.8 96.8 50.2L95.8 49.5Q98.4 49.3 100.1 47.5L98.7 47.3Q101.2 46.3 102.7 43.9Z" fill="#d9d6e2"/>
    <path d="M39.4 47.1Q43.3 48.5 47.6 49.6L46.4 51.5L45.8 49.8Q43.9 50.4 42.4 48.9L43.4 48.5ZM99.4 46.5Q95.7 48.4 91.4 49.7L92.4 51.4L93 49.9Q95.1 50.5 96.5 48.9L95.4 48.6Z" fill="#a8a6ba"/>
    <path d="M41.2 47.4Q45.2 48.4 49.9 49.7M44.1 50.2l1.9 1.1M48.2 50.1l1.6 1.5M97.7 47.2Q94.2 48.6 89.2 50.1M94.5 50.2l-1.7 1.1M90.8 50.4l-1.1 1.4" fill="none" stroke="#f4f0f7" stroke-width=".6" stroke-linecap="round"/>
    <path d="M36 47Q40 51.4 44.4 52.9M103.3 46.4Q99.4 51.2 95.4 53" fill="none" stroke="#414b60" stroke-width=".65" stroke-linecap="round"/>
  </g>`;
}

export function renderSoftFoxEars() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226" shape-rendering="crispEdges"><title>GLM 松软宽狐耳 · 经典原生坐标</title>${softFoxEarGroup()}</svg>`;
}

// Replacing only the named ear group keeps the sleep mask, ruffled band,
// Z ribbon and both silver bells exactly as authored in the same source SVG.
export function replaceFoxEarGroup(headwearSvg) {
  if(!EAR_GROUP.test(headwearSvg))throw new Error('Editable GLM fox-ear group is missing from headwear source');
  for(const id of ['glm-ruffled-maid-band','glm-forehead-sleep-mask','glm-z-ribbon-and-silver-bells']) {
    if(!headwearSvg.includes(`id="${id}"`))throw new Error(`GLM headwear source is missing ${id}`);
  }
  return headwearSvg.replace(EAR_GROUP,softFoxEarGroup());
}

export async function buildSoftFoxEars({sharp,outputRoot,toPixelSvg,fresh=false}) {
  const directory=path.join(outputRoot,'glm');
  const primary=fresh?'headwear.svg':'headwear-design.svg';
  const fallback=fresh?'headwear-design.svg':'headwear.svg';
  let source;
  try { source=await fs.readFile(path.join(directory,primary),'utf8'); }
  catch(error) {
    if(error.code!=='ENOENT')throw error;
    source=await fs.readFile(path.join(directory,fallback),'utf8');
  }
  // Full hair rebuilds pass fresh:true to keep their newly authored mask and
  // bell groups. Pose-only repeats use the saved editable design because the
  // runtime SVG has already been converted to anonymous native pixel paths.
  if(!EAR_GROUP.test(source))source=await fs.readFile(path.join(directory,'headwear-design.svg'),'utf8');
  const design=replaceFoxEarGroup(source);
  const png=await sharp(Buffer.from(design)).png().toBuffer();
  const metadata=await sharp(png).metadata();
  if(metadata.width!==140||metadata.height!==226)throw new Error('GLM headwear must retain the native 140×226 canvas');
  const runtime=await toPixelSvg(png,{title:'GLM 松软狐耳、睡眠眼罩与双银铃 · 140×226'});
  await fs.writeFile(path.join(directory,'headwear-design.svg'),design);
  await fs.writeFile(path.join(directory,'headwear.svg'),runtime);
  await fs.writeFile(path.join(directory,'headwear.png'),png);
  return {files:['glm/headwear-design.svg','glm/headwear.svg','glm/headwear.png'],references:SOFT_FOX_EAR_REFERENCES,preservedGroups:['glm-ruffled-maid-band','glm-forehead-sleep-mask','glm-z-ribbon-and-silver-bells']};
}

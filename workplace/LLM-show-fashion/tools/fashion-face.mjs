import fs from 'node:fs/promises';
import path from 'node:path';

// Retain the archive's actual female eye drawings: lids, tapered lashes,
// tear ducts, layered irises and translucent highlights are all source paths.
const designs = {
  gpt:      { item: '1018224', eyes: ['#aa9acb', '#aa9acb'], brow: '#9c8fac' },
  deepseek: { item: '1012245', eyes: ['#4e94d8', '#4e94d8'], brow: '#526183' },
  claude:   { item: '1018224', eyes: ['#b09b68', '#b09b68'], brow: '#ad7958' },
  grok:     { item: '1012245', eyes: ['#44a8dc', '#44a8dc'], brow: '#a28a63' },
  qwen:     { item: '1018224', eyes: ['#9b89c9', '#9b89c9'], brow: '#686b91' },
  gemini:   { item: '1012245', eyes: ['#d16b9d', '#d3a43f'], brow: '#8a79a8' },
  glm:      { item: '1018224', eyes: ['#9492ad', '#9492ad'], brow: '#67697a' },
};

const sourceCache = new Map();
const stroke = (d, color, width = .3, opacity = 1) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"/>`;
const shape = (d, color, opacity = 1) => `<path d="${d}" fill="${color}" opacity="${opacity}"/>`;

function blend(color, other, amount) {
  const values = [1, 3, 5].map(i => Math.round(parseInt(color.slice(i, i + 2), 16) * (1 - amount) + parseInt(other.slice(i, i + 2), 16) * amount));
  return '#' + values.map(v => v.toString(16).padStart(2, '0')).join('');
}

function irisStops(color, radial) {
  // Preserve a dark limbal ring and pupil; change only the iris colour field.
  const dark = blend(color, '#252132', .72);
  const edge = blend(color, '#252132', .52);
  const light = blend(color, '#fff4df', .18);
  return radial
    ? `<stop offset="0" stop-color="${dark}"/><stop offset=".48" stop-color="${color}"/><stop offset=".76" stop-color="${light}"/><stop offset="1" stop-color="${edge}"/>`
    : `<stop offset="0" stop-color="${dark}"/><stop offset=".32" stop-color="${color}"/><stop offset=".76" stop-color="${light}"/><stop offset="1" stop-color="${color}"/>`;
}

function recolorIris(svg, item, colors) {
  const gradientIds = item === '1018224' ? [7, 17] : [3, 13];
  for (let eye = 0; eye < 2; eye++) {
    const id = 'gradient' + gradientIds[eye];
    const pattern = new RegExp(`(<(radialGradient|linearGradient)\\b[^>]*\\bid="${id}"[^>]*>)[\\s\\S]*?(<\\/\\2>)`, 'g');
    let replacements = 0;
    svg = svg.replace(pattern, (_, open, tag, close) => {
      replacements++;
      return open + irisStops(colors[eye], tag === 'radialGradient') + close;
    });
    if (replacements !== 1) throw new Error(`Missing archive iris ${item}/${id}`);
  }
  return svg;
}

function namespace(svg, prefix) {
  const ids = [...svg.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  for (const id of ids) {
    const next = prefix + '-' + id;
    svg = svg.replaceAll(`id="${id}"`, `id="${next}"`)
      .replaceAll(`url(#${id})`, `url(#${next})`)
      .replaceAll(`href="#${id}"`, `href="#${next}"`);
  }
  return svg;
}

async function originalEyes(repo, item) {
  const filename = path.join(repo, '../qq-show-fashion', 'fashion', 'extracted', `${item}-469.swf`, 'frames', '1.svg');
  if (!sourceCache.has(filename)) sourceCache.set(filename, fs.readFile(filename, 'utf8'));
  return (await sourceCache.get(filename)).replace(/^[\s\S]*?<svg\b[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '').replace(/\sffdec:[\w-]+="[^"]*"/g, '');
}

function brows(id, color) {
  const curves = {
    gpt: ['M61.15 35.8Q63.7 34.95 66.05 35.65', 'M74.2 35.55Q76.55 34.7 78.95 35.3'],
    deepseek: ['M61.2 35.15Q63.5 34.2 65.85 34.95', 'M74.25 34.95Q76.6 33.95 79.0 34.55'],
    claude: ['M61.1 35.7Q63.65 35.05 65.95 35.55', 'M74.35 35.5Q76.6 34.9 78.85 35.35'],
    grok: ['M61.0 35.65Q63.55 34.7 66.05 35.1', 'M74.15 35.0Q76.45 34.05 78.95 34.75'],
    qwen: ['M61.0 35.65Q63.65 34.95 66.1 35.4', 'M74.2 35.3Q76.6 34.65 78.95 35.15'],
    gemini: ['M61.2 35.4Q63.7 34.45 66.05 35.1', 'M74.25 35.05Q76.6 34.15 79.0 34.7'],
    glm: ['M61.35 35.95Q63.7 35.55 65.95 35.95', 'M74.25 35.75Q76.6 35.3 78.8 35.65'],
  }[id];
  return curves.map(d => stroke(d, color, .35, .85)).join('');
}

function lips(id) {
  const upper = '#b7837c', lower = '#e4aa98';
  // Claude and GLM have a soft, closed, nearly horizontal mouth.
  if (id === 'claude' || id === 'glm') {
    const y = id === 'glm' ? 47.45 : 47.3;
    return shape(`M68.35 ${y}Q69.8 ${y-.32} 71.35 ${y-.06}Q69.9 ${y+.46} 68.35 ${y}Z`, lower, .34)
      + stroke(`M68.45 ${y}Q69.85 ${y-.12} 71.25 ${y-.02}`, upper, .24, .8)
      + stroke(`M69.0 ${y+.56}Q69.8 ${y+.7} 70.55 ${y+.5}`, '#fff4dc', .24, .8);
  }
  if (id === 'deepseek') {
    return shape('M68.1 47.3Q69.85 47.7 71.45 47.05Q71.0 47.9 69.65 48.0Q68.6 47.9 68.1 47.3Z', '#d7a196', .45)
      + stroke('M68.0 47.15Q69.75 47.8 71.5 46.95', '#b77f79', .26)
      + stroke('M69.0 48.03Q69.8 48.3 70.5 47.98', '#f4c8b5', .26)
      + shape('M73.0 46.7C73.4 46.15 73.9 46.35 74.1 46.9C74.3 47.6 73.9 48.0 73.5 47.7C73.1 47.45 72.9 47.05 73.0 46.7Z', '#fffdf1')
      + stroke('M73.2 46.65L73.7 47.35', '#dfd9c7', .16)
      + stroke('M60.8 44.6Q60.35 45.65 61.5 46.05M78.35 44.3Q79.15 45.0 78.55 45.8', '#d99e8c', .22, .8);
  }
  if (id === 'gemini') {
    return stroke('M68.1 47.05Q68.7 48.0 69.8 47.25Q70.8 48.0 71.65 46.85', upper, .29)
      + stroke('M69.15 48.15Q69.9 48.45 70.7 48.0', lower, .25, .7);
  }
  const mouth = id === 'grok'
    ? 'M68.05 47.4Q69.95 47.9 71.7 46.65'
    : 'M68.15 47.25Q69.9 47.95 71.55 47.0';
  return stroke(mouth, upper, .29)
    + shape('M68.7 47.7Q70.0 48.4 71.0 47.6Q70.1 48.0 68.7 47.7Z', lower, .55)
    + stroke('M69.1 48.35L70.3 48.25', '#fff3db', .22, .75);
}

export async function makeFeatures(id, {repo}) {
  const design = designs[id];
  if (!design) throw new Error(`Unknown fashion face: ${id}`);
  let eyes = recolorIris(await originalEyes(repo, design.item), design.item, design.eyes);
  if (design.item === '1012245') {
    // This archive makeup also has lime-tinted scleral rims and gold shadow.
    // Neutralise those colour casts so the small blue / rose-gold irises read
    // correctly at native size; retain their original geometry and opacity.
    const cool = id !== 'gemini';
    eyes = eyes.replaceAll('#ecfaaf', cool ? '#f4faff' : '#fff7fb')
      .replaceAll('#fcf1c7', cool ? '#e3eefb' : '#f6e3ef')
      .replaceAll('#fae185', cool ? '#bacbe5' : '#d9b4d4');
  }
  eyes = namespace(eyes, `face-${id}-archive`);
  // Narrow the original curved eye drawing about its centre for a sleepy gaze;
  // every original lash, reflection and gradient remains in the SVG.
  if (id === 'glm') eyes = `<g transform="translate(0 14.04) scale(1 .64)">${eyes}</g>`;
  if (id === 'grok') eyes = `<g transform="translate(0 3.12) scale(1 .92)">${eyes}</g>`;
  const blushId = `face-${id}-blush`;
  const blush = `<defs><radialGradient id="${blushId}"><stop stop-color="#eea58e" stop-opacity=".29"/><stop offset="1" stop-color="#ffd5b4" stop-opacity="0"/></radialGradient></defs>`
    + `<ellipse cx="61.0" cy="44.4" rx="3.3" ry="1.65" fill="url(#${blushId})"/><ellipse cx="78.9" cy="44.1" rx="2.9" ry="1.55" fill="url(#${blushId})"/>`;
  // Keep each editable feature separate; no skin or face-outline replacement.
  return `<g data-component="eyes" data-source="${design.item}-469.swf">${eyes}</g>`
    + `<g data-component="brows">${brows(id, design.brow)}</g>`
    + `<g data-component="cheeks">${blush}</g>`
    + `<g data-component="mouth">${lips(id)}</g>`;
}

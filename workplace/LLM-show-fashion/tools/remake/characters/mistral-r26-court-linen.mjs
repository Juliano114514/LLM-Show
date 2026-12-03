import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

// Mistral R26 only. Adopt the frozen R25 surface; do not regenerate the role.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const target = path.join(root, 'ai-workspace/workspace/mistral/r06-standard');
const base = path.join(root, 'ai-workspace/runtime/review-rounds/round-85/assets/ai/mistral/v-0495b6b674f01819');
const output = path.join(root, 'results/R26/mistral');
const read = p => fs.readFileSync(p, 'utf8');
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
const number = n => Number(n.toFixed(4));
const poly = (points, fill, opacity = 1) => `<polygon points="${points.map(p => p.map(number).join(',')).join(' ')}" fill="${fill}" opacity="${opacity}"/>`;
const stroke = (points, color, opacity = 1) => `<polyline points="${points.map(p => p.map(number).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="0.24" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"/>`;
const group = (name, art, transform = '') => `<g data-component="r26-${name}"${transform ? ` transform="${transform}"` : ''}>${art}</g>`;

function bounds(s, name) {
  const start = s.indexOf(`<g data-component="${name}"`);
  if (start < 0) throw new Error(`Missing adopted component: ${name}`);
  const tags = /<g\b[^>]*>|<\/g>/g;
  tags.lastIndex = start;
  let level = 0, m;
  while ((m = tags.exec(s))) {
    level += m[0].startsWith('</') ? -1 : 1;
    if (!level) return [start, tags.lastIndex];
  }
  throw new Error(`Unclosed group: ${name}`);
}
function component(s, name) { const [a, b] = bounds(s, name); return s.slice(a, b); }
function change(s, name, fn) { const [a, b] = bounds(s, name); return s.slice(0, a) + fn(s.slice(a, b)) + s.slice(b); }
function soften(s, name, opacity) {
  if (!s.includes(`data-component="${name}"`)) return s;
  return change(s, name, old => `<g data-component="r26-retained-${name}" opacity="${opacity}">${old}</g>`);
}

// Small, irregular folds are authored as straight-sided faces. No new gradient,
// Bezier, pressure-sensitive stroke, or native asset path is introduced.
function frill(name, rail, depths, direction = [0, 1]) {
  let art = '';
  for (let i = 0; i < rail.length - 1; i++) {
    const a = rail[i], b = rail[i + 1];
    const depth = depths[i % depths.length];
    const c = [b[0] + direction[0] * depth * .78, b[1] + direction[1] * depth * .78];
    const e = [a[0] + direction[0] * depth * .86, a[1] + direction[1] * depth * .86];
    const tip = [(c[0] + e[0]) / 2 + direction[0] * .26, (c[1] + e[1]) / 2 + direction[1] * .26];
    art += poly([a, b, c, tip, e], i % 2 ? '#f6e9da' : '#fff6e8');
    art += poly([a, [a[0] + (b[0] - a[0]) * .3, a[1] + (b[1] - a[1]) * .3], tip, e], i % 2 ? '#d7beb0' : '#e2ccbb', .88);
    art += stroke([a, e], '#b39584', .78);
    art += stroke([e, tip, c], '#ead5bd', .76);
  }
  return group(name, art);
}

function commonLinen(tag) {
  const neckRail = [[66.0,55.2],[67.2,54.75],[68.7,55.02],[70.0,54.7],[71.35,55.0],[72.8,54.7],[74.1,55.02],[75.5,54.85],[76.55,55.32]];
  const neck = frill(`${tag}-neck-pleated-lip`, neckRail, [1.55,1.8,1.6,1.9], [0,1]);
  const neckBand = poly([[66.3,56.4],[68.2,57.3],[71.0,57.65],[74.6,56.8],[76.4,55.95],[76.45,58.05],[73.6,59.1],[69.8,59.05],[66.55,57.9]], '#f4e6d5');
  const neckShadow = poly([[66.6,57.7],[69.9,58.7],[73.4,58.7],[76.2,57.8],[76.1,58.25],[73.5,59.15],[69.8,59.1],[66.55,58.15]], '#cfb3a2', .8);
  const breastRail = [[61.35,65.75],[63.4,66.75],[65.4,67.15],[67.4,67.05],[69.35,66.6],[71.2,66.4],[73.1,66.65],[75.1,67.0],[77.05,66.75],[79.0,65.75],[80.9,64.75]];
  const breast = frill(`${tag}-breast-pleated-edge`, breastRail, [1.4,1.65,1.35,1.8,1.45], [0,1]);
  return group(`${tag}-collar-and-breast-frills`, neckBand + neckShadow + neck + breast);
}

function chestRelief(tag) {
  const art = poly([[63.0,68.8],[63.8,71.9],[65.7,75.2],[68.5,78.4],[67.1,77.9],[64.7,75.1],[63.3,72.6]], '#e7d5c5', .76)
    + poly([[66.7,69.0],[66.4,71.8],[67.7,75.3],[69.4,77.1],[68.4,74.4],[67.8,71.0]], '#f9efe2', .8)
    + poly([[76.8,68.9],[78.0,70.7],[78.1,73.3],[77.0,76.4],[78.5,74.9],[79.0,72.0],[78.1,69.7]], '#e2cbb9', .7)
    + poly([[70.6,68.55],[70.25,70.2],[70.8,72.65],[71.2,73.65],[70.9,70.6]], '#d3b9a7', .66)
    + poly([[64.2,77.45],[67.6,79.1],[72.0,79.85],[77.5,79.0],[79.1,78.0],[77.3,79.7],[72.1,80.65],[67.5,79.9]], '#d1b6a3', .5)
    + stroke([[64.45,68.9],[64.2,70.5],[64.55,71.5]], '#baa08f', .72)
    + stroke([[67.8,68.85],[67.6,70.6]], '#bea492', .68)
    + stroke([[77.1,68.45],[77.55,69.7],[77.5,70.65]], '#bea492', .68);
  return group(`${tag}-short-breast-pressure-and-broad-return`, art);
}

function elbowRelief(name, transform, side) {
  const k = side === 'right' ? .82 : 1;
  const art = poly([[4.3,-3.5],[3.3,-2.05],[1.7,-.92],[-.1,-.3],[1.5,.15],[3.2,-.85],[4.6,-2.4]], '#d2b8a5', .72)
    + poly([[3.9,1.0],[2.45,2.05],[.1,2.65],[1.25,3.15],[3.1,2.7],[4.55,1.7]], '#fbf0df', .78)
    + poly([[-2.7,-1.1],[-1.7,-.7],[.6,.05],[-.3,.4],[-2.2,-.2]], '#d6bdaa', .62)
    + stroke([[3.8,-2.15],[2.55,-.88],[1.3,-.55]], '#b59a88', .78 * k)
    + stroke([[-2.2,-.65],[-.8,-.15]], '#bca28e', .68);
  return group(name, art, transform);
}

function localCuffFrill(name, width, transform, side) {
  const rail = [[-width,.0],[-width*.58,.23],[-width*.13,.43],[width*.3,.35],[width*.72,.09],[width,-.14]];
  const white = frill(`${name}-folds`, rail, side === 'left' ? [1.85,2.35,2.05,2.5,1.8] : [1.55,2.2,2.4,1.7,1.9], [0,1]);
  return group(name, white, transform);
}

function patchTop(before, tag, standard) {
  let s = before;
  for (const name of ['r20-chest-collar-compression-and-underbust-return', 'r21-linen-chest-pressure-forks']) s = soften(s, name, .6);
  for (const side of ['left','right']) {
    s = soften(s, `r20-${side}-linen-pressure-and-release`, .62);
    s = soften(s, `r21-${side}-sleeve-compressed-faces`, .56);
  }
  const bow = /<path\b[^>]*\bd="M70\.6 60\.55[^"]*"[^>]*\/>/;
  const match = s.match(bow);
  if (!match) throw new Error(`Adopted chest bow not found: ${tag}`);
  s = s.replace(match[0], commonLinen(tag) + match[0]);
  s = change(s, 'r21-linen-chest-pressure-forks', old => old + chestRelief(tag));
  if (standard) {
    const pieces = [
      ['left','translate(43.7 85.6) rotate(-58)'],
      ['right','translate(97 90) rotate(-123) scale(-1 1)'],
    ];
    for (const [side, transform] of pieces) {
      const outline = s.match(new RegExp(`<path\\b[^>]*d="(M${side === 'left' ? '54\\.7 59\\.2' : '83\\.6 59\\.4'}[^"]*)"`))?.[1];
      if (!outline) throw new Error(`Missing adopted ${side} sleeve silhouette`);
      const id = `r26-${tag}-${side}-own-sleeve-clip`;
      const art = `<defs><clipPath id="${id}"><path d="${outline}"/></clipPath></defs><g clip-path="url(#${id})">${elbowRelief(`${tag}-${side}-elbow-relief`, transform, side)}</g>`;
      s = change(s, `r21-${side}-sleeve-compressed-faces`, old => old + art);
    }
    s = change(s, 'r18-left-cuff-underturned-edge', old => old + localCuffFrill(`${tag}-left-white-wrist-frill`, 4.0, 'translate(58.1 93.6) rotate(-73.3)', 'left'));
    s = change(s, 'r18-right-cuff-underturned-edge', old => old + localCuffFrill(`${tag}-right-white-wrist-frill`, 3.7, 'translate(110.45 79.72) rotate(-158.1)', 'right'));
  } else {
    for (const side of ['left','right']) {
      const name = `mistral-native-${side}-pressed-elbow`;
      const old = component(s, name), transform = old.match(/\btransform="([^"]+)"/)[1];
      s = change(s, name, value => `<g data-component="r26-${tag}-${side}-retained-elbow" opacity=".6">${value}</g>` + elbowRelief(`${tag}-${side}-elbow-relief`, transform, side));
      const cuffName = `mistral-native-${side}-wrist-cuff`;
      const cuff = component(s, cuffName), transform2 = cuff.match(/\btransform="([^"]+)"/)[1];
      const width = Math.abs(Number(cuff.match(/<path\b[^>]*d="M(-?[\d.]+) -3\.86/)[1]));
      s = change(s, cuffName, value => value + localCuffFrill(`${tag}-${side}-white-wrist-frill`, width + .2, transform2, side));
    }
  }
  const originalPaths = [...before.matchAll(/<path\b[^>]*\bd="([^"]+)"/g)].map(m => m[1]);
  for (const d of originalPaths) if (!s.includes(`d="${d}"`)) throw new Error(`Original own geometry lost: ${tag}`);
  return s;
}

fs.mkdirSync(output, {recursive: true});
const expected = '9fba6f150d1ef96693d73778b76efa96a4ac6de5b67200ad3b9ced03160d7152';
if (sha(fs.readFileSync(path.join(base, 'character.svg'))) !== expected) throw new Error('Frozen R25 character changed');
const retainedManifest = path.join(output, 'before-compatibility-manifest.json');
if (!fs.existsSync(retainedManifest)) fs.copyFileSync(path.join(target, 'compatibility/manifest.json'), retainedManifest);
const manifest = JSON.parse(read(retainedManifest));
const records = [];
for (const pose of ['standard', ...Object.keys(manifest.poses)]) {
  const relative = pose === 'standard' ? 'parts/top.svg' : `compatibility/${pose}/parts/top.svg`;
  const before = read(path.join(base, relative));
  const after = patchTop(before, pose, pose === 'standard');
  fs.writeFileSync(path.join(target, relative), after);
  records.push({pose, path: relative, before: sha(before), after: sha(after)});
  if (pose !== 'standard') {
    manifest.poses[pose].hashes['layers.top'] = sha(after);
    manifest.poses[pose].provenance.push({part: 'top', method: 'R26 own polygon linen collar/breast/wrist pleats and short elbow compression travel with existing sleeve/cuff transforms. Original target geometry, hands, baguette, anatomy and body binding preserved.'});
  }
}
manifest.authorSurfaceRevision = 'R26 Mistral own linen pleats and cuff frills; R25 hair retained';
manifest.retainedInputHash = '0495b6b674f01819fe13d0c99bb4fceb2f810ac152f5795f2671da65494f2b32';
manifest.authorPatchSha256 = sha(fs.readFileSync(fileURLToPath(import.meta.url)));
fs.writeFileSync(path.join(target, 'compatibility/manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
fs.writeFileSync(path.join(output, 'change-manifest.json'), JSON.stringify({round: 86, publicRound: 'R26', role: 'mistral', base: path.relative(root, base), baselineCharacterSha256: expected, records, strokeWidth: .24, newCommands: ['polygon','polyline'], protected: ['body','anatomy','hands','fingers','prop','back-hair','front-hair','headwear','bottom','shoes','adapters','integration','pose binding']}, null, 2) + '\n');
console.log(JSON.stringify({role: 'mistral', round: 'R26', topLayers: records.length, sharedCatalogRefreshed: false}));

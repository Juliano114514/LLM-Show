import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {order, strip} from '../fashion-character.mjs';
import {remakeCharacters} from './roster.mjs';

// Reassemble a role's r06-standard character/mannequin from its parts, in the
// documented layer order. This is the assembly the other roles already used; it
// exists so a role whose generator writes only the root folder still publishes
// the exact layer stack the catalogue reads.
const role = process.argv[2];
if (!remakeCharacters.some(character => character.id === role)) throw new Error('Specify a Fashion character ID');
const directory = path.join('ai-workspace/workspace', role, 'r06-standard');
const integrationPath = path.join(directory, 'integration.json');
const integration = fs.existsSync(integrationPath) ? JSON.parse(fs.readFileSync(integrationPath, 'utf8')) : {};
const outfit = {
  ...(integration.costumeBody === 'adapters/body-dressed.svg' ? {body: integration.costumeBody} : {}),
  ...(integration.withTop?.hands === 'adapters/hands-with-top.svg' ? {hands: integration.withTop.hands} : {}),
};

function prefix(inner, pre) {
  const ids = [...inner.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]).sort((a, b) => b.length - a.length);
  let out = inner;
  for (const k of ids) {
    out = out.replaceAll('id="' + k + '"', 'id="' + pre + k + '"')
      .replaceAll('url(#' + k + ')', 'url(#' + pre + k + ')')
      .replaceAll('href="#' + k + '"', 'href="#' + pre + k + '"');
  }
  return out;
}

function build(keep, overrides = {}) {
  const chunks = [];
  for (const key of order) {
    if (keep && !keep.includes(key)) continue;
    const file = path.join(directory, overrides[key] ?? `parts/${key}.svg`);
    if (!fs.existsSync(file)) {
      if (overrides[key]) throw new Error(`Missing required assembly layer: ${file}`);
      continue;
    }
    const source = fs.readFileSync(file, 'utf8');
    const root = source.match(/<svg\b[^>]*>/)?.[0];
    if (!root) throw new Error(`Missing SVG root: ${file}`);
    // SVG editing metadata can define different prefixes per source layer.
    const namespaces = root.match(/\s+xmlns:[\w.-]+\s*=\s*(?:"[^"]*"|'[^']*')/g)?.join('') ?? '';
    chunks.push(`<g data-slot="${key}"${namespaces}>${prefix(strip(source), 'layer-' + key + '-')}</g>`);
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
    + 'width="140" height="226" viewBox="0 0 140 226">' + chunks.join('') + '</svg>';
}

const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const output = [['character.svg', build(null, outfit)]];
if (!process.argv.includes('--outfit-only')) {
  output.push(['mannequin.svg', build(['body', 'face', 'features', 'hands'], {hands: 'anatomy-parts/hands.svg'})]);
}
for (const [name, text] of output) {
  const all = [...text.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  const dupes = [...new Set(all.filter((x, i) => all.indexOf(x) !== i))];
  const defined = new Set(all);
  const missing = [...new Set([...text.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g)].map(m => m[1]).filter(r => !defined.has(r)))];
  if (dupes.length || missing.length) throw new Error(name + ' invalid dup=' + dupes.length + ' missing=' + missing.slice(0, 3));
}
for (const [name, text] of output) {
  const bytes = Buffer.from(text + '\n');
  fs.writeFileSync(path.join(directory, name), bytes);
  console.log(name, 'sha=' + sha(bytes), 'bytes=' + bytes.length, 'paths=' + (text.match(/<path\b/g) || []).length);
}

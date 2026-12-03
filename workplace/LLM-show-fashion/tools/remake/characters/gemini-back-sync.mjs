import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {namespace, strip, wrap} from '../../fashion-character.mjs';
import {assertSvgPathCommands} from '../svg-path-commands.mjs';
import {validateCompatibilityManifest} from '../pose-contracts.mjs';
import {geminiRound7TailProvenance} from './gemini-round7-tail.mjs';

const root = fileURLToPath(new URL('../../..', import.meta.url));
const workspace = path.join(root, 'ai-workspace/workspace/gemini');
const variants = path.join(workspace, 'compatibility');
const manifestPath = path.join(variants, 'manifest.json');
const sharp = createRequire(path.join(root, '../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const readJson = async file => JSON.parse(await fs.readFile(file, 'utf8'));

const manifest = await readJson(manifestPath);
const contracts = await readJson(path.join(root, 'ai-workspace/workspace/pose-contracts/contracts.json'));
const round = Number(process.argv[2]);
const approved = await readJson(path.join(root, 'ai-workspace/state/iteration-limit.json'));
if (!approved.roleIds.includes('gemini') || !Number.isInteger(round) || round < approved.minReviewRound || round > approved.maxReviewRound) throw new Error('Gemini round is outside approved scope');
const changed = new Map();
const editable = new Set(['back', 'back-hair', 'headwear', 'features', 'effect']);
for (const [name, expected] of Object.entries(manifest.standardLayerHashes)) {
  const asset = await fs.readFile(path.join(workspace, 'parts', name + '.svg'), 'utf8');
  const sha256 = sha(asset);
  if (sha256 === expected) continue;
  if (!editable.has(name)) throw new Error('Protected standard part changed: ' + name);
  changed.set(name, {inner: strip(asset), sha256});
}
if (changed.size === 0) throw new Error('No approved standard accessory delta to synchronize');

const updates = [];
for (const [id, pose] of Object.entries(manifest.poses)) {
  const full = path.join(variants, id, 'full-compatible.svg');
  let nextFull = await fs.readFile(full, 'utf8');
  const replacements = [];
  for (const [name, {inner}] of changed) {
    const file = path.join(variants, pose.layers[name]);
    const prior = await fs.readFile(file, 'utf8');
    if (sha(prior) !== pose.hashes[name].svgSha256) throw new Error(`Prior target SHA mismatch: ${id}/${name}`);
    const oldInner = strip(prior).replaceAll(`gmc-${id}-${name}-`, '');
    if (sha(wrap(oldInner)) !== manifest.standardLayerHashes[name]) throw new Error(`Prior standard and target differ: ${id}/${name}`);
    const oldPlacement = namespace(oldInner, `gmc-full-${name}`);
    if (nextFull.split(oldPlacement).length !== 2) throw new Error(`Expected a single prior placement: ${id}/${name}`);
    nextFull = nextFull.replace(oldPlacement, namespace(inner, `gmc-full-${name}`));
    const svg = wrap(namespace(inner, `gmc-${id}-${name}`));
    assertSvgPathCommands(svg, file);
    replacements.push([file, svg]);
    pose.hashes[name] = {svgSha256: sha(svg), bytes: Buffer.byteLength(svg)};
    const construction = {
      back: geminiRound7TailProvenance,
      'back-hair': 'Native long-hair mothers retain their original stage placement and pink-lavender lower returns. Each authored temple roll roots in the crown overlap and tapers into the covered shoulder fall.',
      headwear: 'The hair star has separable teal and lilac-violet glass faces, a fine warm rim and a small central glint at the same stage center. The curved ear base and tapered contact plane stay in place.',
      features: 'Screen-left red-pink and screen-right gold update only the two iris gradient stop colors; the source eye shapes and other feature layers retain the standard registration.',
      effect: 'Two floating stars use four distinct glass faces with a fine warm rim. Their stage placement and relative size follow the standard illustration.',
    }[name];
    const iteration = `R${round}`;
    pose.provenance = pose.provenance.filter(entry => entry.part !== name || entry.iteration !== iteration);
    pose.provenance.push({part: name, iteration, construction});
  }
  assertSvgPathCommands(nextFull, full);
  updates.push({id, full, nextFull, replacements});
}

if (updates.length !== 12) throw new Error('Expected twelve native targets');
for (const [name, {sha256}] of changed) manifest.standardLayerHashes[name] = sha256;
manifest.sourceRound = round;
manifest.iteration = `R${round}: shared art from changed standard layers synchronized into twelve pose targets (${[...changed.keys()].join(', ')})`;
for (const file of ['gemini.mjs', 'gemini-costume.mjs', 'gemini-hair.mjs', 'gemini-ears.mjs', 'gemini-round7-tail.mjs', 'gemini-compatibility.mjs', 'gemini-back-sync.mjs']) {
  manifest.codeHashes[file] = sha(await fs.readFile(new URL(file, import.meta.url)));
}
const validation = validateCompatibilityManifest(manifest, contracts);
if (!validation.valid) throw new Error(validation.errors.join('\n'));
manifest.validation = {...validation, artReview: 'Independent review pending.'};

const panels = [];
for (const [index, {id, full, nextFull, replacements}] of updates.entries()) {
  for (const [file, svg] of [...replacements, [full, nextFull]]) {
    await fs.writeFile(file, svg);
    await sharp(Buffer.from(svg), {density: 216}).png().toFile(file.replace(/\.svg$/, '-3x.png'));
  }
  const left = index % 6 * 300 + 10;
  const top = Math.floor(index / 6) * 520;
  const title = `<svg width="280" height="26"><text x="140" y="19" text-anchor="middle" font-size="12">${id} / Gemini design</text></svg>`;
  panels.push({input: Buffer.from(title), left, top}, {input: await sharp(Buffer.from(nextFull), {density: 144}).png().toBuffer(), left, top: top + 34});
}
await sharp({create: {width: 1800, height: 1040, channels: 4, background: '#f0ebf4'}}).composite(panels).png().toFile(path.join(variants, 'twelve-designs.png'));
await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log(`Gemini R${round}: ${updates.length} target(s) synchronized (${[...changed.keys()].join(', ')}); other semantic layers preserved.`);

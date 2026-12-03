import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {order, strip, namespace} from '../../fashion-character.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const repo = path.resolve(root, '../..');
const sharp = createRequire(path.join(repo, 'workplace/LLM-show-classic/tools/.deps/package.json'))('sharp');
const target = path.join(root, 'ai-workspace/workspace/mistral/r06-standard');
const base = path.join(root, 'ai-workspace/runtime/review-rounds/round-85/assets/ai/mistral/v-0495b6b674f01819');
const output = path.join(root, 'results/R26/mistral');
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
const read = p => fs.readFileSync(p, 'utf8');
const manifest = JSON.parse(read(path.join(target, 'compatibility/manifest.json')));
const beforeManifest = JSON.parse(read(path.join(output, 'before-compatibility-manifest.json')));
const wrap = body => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="140" height="226" viewBox="0 0 140 226">${body}</svg>`;
function assemble(directory, entry) {
  const selected = [];
  const body = order.map(slot => {
    const relative = entry.layers[slot] ? `compatibility/${entry.layers[slot]}` : `parts/${slot}.svg`;
    const file = path.join(directory, relative);
    if (!fs.existsSync(file)) return '';
    selected.push({slot, path: relative, sha256: sha(fs.readFileSync(file))});
    const original = read(file), rootTag = original.match(/<svg\b[^>]*>/)[0];
    const namespaces = rootTag.match(/\s+xmlns:[\w.-]+\s*=\s*(?:"[^"]*"|'[^']*')/g)?.join('') ?? '';
    return `<g data-slot="${slot}"${namespaces}>${namespace(strip(original), `r26-compat-${slot}`)}</g>`;
  }).join('');
  return {svg: wrap(body), selected};
}
async function images(svg, prefix) {
  const bytes = Buffer.isBuffer(svg) ? svg : Buffer.from(svg);
  await sharp(bytes).png().toFile(path.join(output, `${prefix}-1x.png`));
  await sharp(bytes, {density: 288}).png().toFile(path.join(output, `${prefix}-4x.png`));
}
const label = text => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="22"><text x="5" y="16" font-size="11" font-family="sans-serif" fill="#493c37">${text}</text></svg>`);

fs.mkdirSync(path.join(output, 'compatibility'), {recursive: true});
await images(fs.readFileSync(path.join(base, 'character.svg')), 'before-full');
await images(fs.readFileSync(path.join(target, 'character.svg')), 'after-full');
await images(fs.readFileSync(path.join(base, 'parts/top.svg')), 'before-top');
await images(fs.readFileSync(path.join(target, 'parts/top.svg')), 'after-top');
const selectedRecords = [], cellsBefore = [], cellsAfter = [];
const poses = Object.keys(manifest.poses).sort((a, b) => Number(a.split('-').at(-1)) - Number(b.split('-').at(-1)));
for (let i = 0; i < poses.length; i++) {
  const pose = poses[i], after = assemble(target, manifest.poses[pose]), before = assemble(base, beforeManifest.poses[pose]);
  await images(before.svg, `compatibility/${pose}-before`);
  await images(after.svg, `compatibility/${pose}-after`);
  const left = (i % 4) * 160, top = Math.floor(i / 4) * 252;
  const caption = {input: label(pose), left, top};
  cellsBefore.push(caption, {input: await sharp(Buffer.from(before.svg)).png().toBuffer(), left: left + 10, top: top + 24});
  cellsAfter.push(caption, {input: await sharp(Buffer.from(after.svg)).png().toBuffer(), left: left + 10, top: top + 24});
  selectedRecords.push({pose, selected: after.selected, targetGeometryHash: manifest.poses[pose].targetGeometryHash, bindingsPreserved: JSON.stringify(manifest.poses[pose].binding) === JSON.stringify(beforeManifest.poses[pose].binding)});
}
for (const [name, cells] of [['before', cellsBefore], ['after', cellsAfter]]) {
  await sharp({create: {width: 640, height: 756, channels: 4, background: '#eee8df'}}).composite(cells).png().toFile(path.join(output, `compatibility-12-${name}-1x.png`));
}
// Direct vector rerenders, not a resized 1x image.
for (const state of ['before','after']) {
  const file = path.join(state === 'before' ? base : target, 'character.svg');
  await sharp(fs.readFileSync(file), {density: 288}).extract({left: 36*4, top: 50*4, width: 88*4, height: 58*4}).flatten({background: '#eee8df'}).png().toFile(path.join(output, `${state}-linen-detail-4x.png`));
}
const report = {
  round: 86, publicRound: 'R26', role: 'mistral',
  standardCharacterSha256: sha(fs.readFileSync(path.join(target, 'character.svg'))),
  standardTopSha256: sha(fs.readFileSync(path.join(target, 'parts/top.svg'))),
  compatibilityManifestSha256: sha(fs.readFileSync(path.join(target, 'compatibility/manifest.json'))),
  retainedHairSha256: sha(fs.readFileSync(path.join(target, 'parts/back-hair.svg'))),
  currentIntegration: JSON.parse(read(path.join(target, 'integration.json'))),
  poses: selectedRecords, vectorRasterScales: [1,4],
  bodyAndMannequinRebuilt: false, catalogRefreshed: false, samplingOrScoringExecuted: false,
};
fs.writeFileSync(path.join(output, 'render-provenance.json'), JSON.stringify(report, null, 2) + '\n');
fs.copyFileSync(path.join(target, 'character.svg'), path.join(output, 'character.svg'));
fs.copyFileSync(path.join(target, 'mannequin.svg'), path.join(output, 'mannequin.svg'));
console.log(JSON.stringify({role:'mistral',round:'R26',renderedActualCompatibleStacks:poses.length,standardSha256:report.standardCharacterSha256}));

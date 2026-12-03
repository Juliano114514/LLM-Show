import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {ANATOMY_KEYS, COMPATIBILITY_CONTRACT_VERSION, validateCompatibilityManifest} from './pose-contracts.mjs';
import {assertSvgPathCommands} from './svg-path-commands.mjs';
import {namespace, order, strip, wrap} from '../fashion-character.mjs';
import {remakeCharacters} from './roster.mjs';

const root = fileURLToPath(new URL('../..', import.meta.url));
const runtime = path.join(root, 'ai-workspace/runtime');
const workspace = path.join(root, 'ai-workspace/workspace');
const contractsFile = path.join(workspace, 'pose-contracts/contracts.json');
const contractsBytes = await fs.readFile(contractsFile);
const contracts = JSON.parse(contractsBytes);
const catalog = JSON.parse(await fs.readFile(path.join(runtime, 'catalog.json')));
if (contracts.nativeHash !== catalog.nativeHash) throw new Error('Native pose contracts do not match the current catalog');
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const read = async file => strip(await fs.readFile(file, 'utf8'));
const natives = new Map();
function native(src) {
  if (!/^\/native\/[a-z0-9/-]+\.svg$/.test(src)) throw new Error('Unexpected native vector path');
  if (!natives.has(src)) natives.set(src, read(path.resolve(runtime, '.' + src)));
  return natives.get(src);
}

async function save(output, relative, markup, prefix) {
  const svg = wrap(namespace(markup, prefix));
  assertSvgPathCommands(svg, relative);
  const file = path.join(output, relative);
  await fs.mkdir(path.dirname(file), {recursive:true});
  await fs.writeFile(file, svg);
  return sha(svg);
}

const ids = process.argv.slice(2);
if (!ids.length) throw new Error('Specify the stable new roles to pack');
for (const id of ids) {
  if (!remakeCharacters.some(character => character.id === id && character.authoredFromReference)) throw new Error(`Unknown reference-based role: ${id}`);
  const {remakeCompatibility} = await import(new URL(`./characters/${id}.mjs`, import.meta.url));
  if (typeof remakeCompatibility !== 'function') throw new Error(`Role ${id} must author a native-pose wardrobe function`);
  const role = path.join(workspace, id);
  const output = path.join(role, 'compatibility');
  const standard = Object.fromEntries(await Promise.all(order.map(async key => [key, await read(path.join(role, 'parts', key + '.svg'))])));
  const manifest = {
    contractVersion:COMPATIBILITY_CONTRACT_VERSION, character:id, nativeHash:catalog.nativeHash, contractSha256:sha(contractsBytes),
    standard:'../character.svg', codeSha256:sha(await fs.readFile(new URL(`./characters/${id}.mjs`, import.meta.url))), poses:{},
  };

  for (const target of Object.values(contracts.poses)) {
    const parts = Object.fromEntries(await Promise.all(ANATOMY_KEYS.map(async key => [key, await native(target.parts[key].src)])));
    const body = await native(target.nativeBodySrc);
    const authored = await remakeCompatibility({target, standard, native:{body, parts, hands:parts.hands}});
    if (!authored?.layers || !authored.provenance?.length || !Object.keys(authored.layers).length) throw new Error(`Missing authored layers or provenance: ${id}/${target.id}`);
    const layers = {...authored.layers, body, hands:authored.layers.hands ?? parts.hands};
    const variant = {
      targetGeometryHash:target.targetGeometryHash, targetSvgSha256:target.targetSvgSha256,
      layers:{}, anatomy:{}, hashes:{}, binding:{...target.binding, partFamilyMap:target.families},
      provenance:[{part:'body/hand/anatomy', method:'Native target paint and semantic parcels retained at existing registration for compatible bodies and fallback hands; the authored standard pose is separate.', source:target.nativeBodySrc, sourceIds:target.nativeSourceIds, anatomySources:Object.fromEntries(ANATOMY_KEYS.map(key => [key,target.parts[key].sourceIds])), authoredHandLayer:Object.hasOwn(authored.layers,'hands')}, ...authored.provenance],
    };
    for (const [group, assets] of [['layers', layers], ['anatomy', parts]]) {
      for (const [key, markup] of Object.entries(assets)) {
        if (!(group==='layers'?order:ANATOMY_KEYS).includes(key) || typeof markup !== 'string') throw new Error(`Unexpected compatible layer ${id}/${key}`);
        const relative = `${target.id}/${group==='layers'?'parts':'anatomy'}/${key}.svg`;
        variant[group][key] = relative;
        variant.hashes[`${group}.${key}`] = await save(output, relative, markup, `${id}-${target.id}-${key}`);
      }
    }
    manifest.poses[target.id] = variant;
  }
  const valid = validateCompatibilityManifest(manifest, contracts);
  if (!valid.valid) throw new Error(valid.errors.join('; '));
  await fs.writeFile(path.join(output, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  console.log(JSON.stringify({id, targets:Object.keys(manifest.poses).length, artisticAcceptance:false}));
}

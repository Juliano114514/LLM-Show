import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { sharp, toPixelSvg } from './pixel-svg.mjs';
import { resolveIterationLayers } from '../../frontend/classic/src/classic-iteration-layers.mjs';
import { compatibilityFamilyPayload } from '../../frontend/classic/src/classic-compatibility.mjs';

const project = fileURLToPath(new URL('../', import.meta.url));
const results = path.join(project, 'results');
const urlRoot = '/workplace/LLM-show-classic/results';
const baseUrl = `${urlRoot}/R10/_review-base`;
const archive = path.join(results, 'archived/runtime/fbcd39e33c2a762a02df/public/assets-classic');
const base = path.join(results, 'R10/_review-base/assets-classic');
const [round, ...roles] = process.argv.slice(2);
if (!/^R(?:0[6-9]|1[0-5])$/.test(round)) throw Error('Usage: node tools/freeze-classic-iteration.mjs R06 role […]');
const prior = `R${String(Number(round.slice(1)) - 1).padStart(2, '0')}`;
const read = async file => JSON.parse(await fs.readFile(file, 'utf8'));
const hash = data => createHash('sha256').update(data).digest('hex');
const readHash = async file => hash(await fs.readFile(file));
const exists = file => fs.access(file).then(() => true, () => false);
const write = (file, data) => fs.writeFile(file, `${JSON.stringify(data, null, 2)}\n`);
const png = layer => path.basename(layer.src);
const sceneSlots = new Set(['background', 'aura', 'effect']);
const local = url => {
  if (!url.startsWith(`${urlRoot}/`)) throw Error(`Unexpected frozen URL ${url}`);
  return path.join(results, url.slice(urlRoot.length + 1));
};
const flatPng = inputs => sharp({create: {width: 140, height: 226, channels: 4, background: '#0000'}})
  .composite(inputs.map(input => ({input}))).png().toBuffer();

if (!(await exists(path.join(base, 'manifest.json')))) {
  await fs.mkdir(base, {recursive: true});
  for (const name of ['native-review', 'body-reference-review', 'base', 'native-review.json', 'manifest.json']) {
    await fs.cp(path.join(archive, name), path.join(base, name), {recursive: true, errorOnExist: true, force: false});
  }
}
const baseline = await read(path.join(base, 'manifest.json'));
const nativePath = path.join(base, 'native-review.json');
const native = await read(nativePath);
const planPath = path.join(results, round, 'formal-sampling.json');
const plan = await read(planPath);
if (plan.round !== round || plan.poolHash !== native.poolHash || plan.nativeReviewSha256 !== await readHash(nativePath)) {
  throw Error(`${round}: sampling plan and frozen native pool differ`);
}
const original = await read(path.join(results, 'R05/version.json'));
const publishRoles = roles.length ? roles : plan.characters;
async function freezeRegression(sourceRound) {
  const previousPlanFile = path.join(results, sourceRound, 'formal-sampling.json');
  const previousPlan = await read(previousPlanFile);
  if (previousPlan.round !== sourceRound || previousPlan.poolHash !== plan.poolHash) {
    throw Error(`${sourceRound}: native regression pool mismatch`);
  }
  const {ruleVersion, round: previousRound, seed, arrangement, nativeCases, calibratedNativeCases, mixCases, bodyCalibrationSampleIds} = previousPlan;
  return {ruleVersion, round:previousRound, seed, arrangement, nativeCases, calibratedNativeCases, mixCases, bodyCalibrationSampleIds,
    samplingHash: await readHash(previousPlanFile)};
}
const regressionPlan = prior === 'R05' ? undefined : await freezeRegression(prior);

function rebase(value, prefix) {
  if (typeof value === 'string') return value.startsWith('/assets-classic/') ? `${prefix}${value}` : value;
  if (Array.isArray(value)) return value.map(entry => rebase(entry, prefix));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, rebase(entry, prefix)]));
  return value;
}

function resolveSource(role, item, owns, root) {
  const fromR05 = owns?.slots[item.slot];
  const own = item.poseVariants?.[role] || item;
  if (!fromR05) return own;
  const asset = part => ({src: `${root}/${part.file}`, svg: `${root}/${part.file.replace(/\.png$/, '.svg')}`, artworkHash: part.sha256});
  return {...own, ...asset(fromR05.preview), layers: fromR05.layers.map(part => ({...asset(part), z: part.z}))};
}

async function publish(role) {
  if (!plan.characters.includes(role)) throw Error(`${role} outside ${round} roster`);
  const char = baseline.characters.find(entry => entry.id === role);
  const r05 = original.characters.find(entry => entry.id === role);
  const dir = path.join(results, round, role);
  const src = path.join(dir, 'src');
  const prefix = `${urlRoot}/${round}/${role}/src`;
  const parent = path.join(results, prior, role);
  const priorSrc = path.join(parent, 'src');
  const previous = prior === 'R05' ? r05 : await read(path.join(parent, 'frozen.json'));
  let previousFeedback = path.join(results, round, 'author-feedback-initial.md');
  let priorReviewHash;
  let authorReviewReceipt;
  if (prior !== 'R05') {
    authorReviewReceipt = await read(path.join(dir, 'author-review-receipt.json'));
    const editions = ['complete-review.json', 'independent.json', 'independent.issued-before-style.json'];
    const available = [];
    for (const file of editions) {
      const candidate = path.join(parent, 'rating', file);
      if (await exists(candidate)) available.push({candidate, sha256: await readHash(candidate)});
    }
    const delivered = available.find(entry => entry.sha256 === authorReviewReceipt.reviewSha256);
    if (!delivered) throw Error(`${round}/${role}: no signed report matching author receipt`);
    previousFeedback = delivered.candidate;
    priorReviewHash = delivered.sha256;
    const review = await read(previousFeedback);
    const scores = ['M1','M2','M3','F1'].map(id => review.fusion?.find(entry => entry.id === id)?.finalScore)
      .concat(review.decision?.referenceScore, review.decision?.bodyScore);
    if (!review.reviewedAt || !review.feedback?.length || review.reviewer !== plan.judge ||
        review.freeze?.completeHash !== previous.completeHash || review.freeze?.bodyHash !== previous.bodyHash ||
        !scores.every(Number.isFinite)) {
      throw Error(`${round}/${role}: complete signed prior scores and feedback required`);
    }
    const receivedAt = Date.parse(authorReviewReceipt.receivedAt);
    if (authorReviewReceipt.author !== `/root/${role}` || authorReviewReceipt.round !== round || authorReviewReceipt.previousRound !== prior ||
        !Number.isFinite(receivedAt) || receivedAt < Date.parse(review.reviewedAt) || !authorReviewReceipt.confirmedFullReport ||
        JSON.stringify(authorReviewReceipt.scores) !== JSON.stringify(scores)) {
      throw Error(`${round}/${role}: author receipt does not match the full prior report`);
    }
    if (Number(round.slice(1)) >= 11) {
      const supplements = (await fs.readdir(path.join(parent, 'rating')))
        .filter(file => /^[a-z0-9-]*supplement\.json$/.test(file)).sort();
      const previousFeedbackFiles = authorReviewReceipt.reviewedFeedbackFiles;
      if (!Array.isArray(previousFeedbackFiles) || JSON.stringify([...previousFeedbackFiles].sort()) !== JSON.stringify(supplements) ||
          authorReviewReceipt.humanFeedbackSha256 !== await readHash(path.join(results, 'R10', 'human-feedback.md'))) {
        throw Error(`${round}/${role}: author receipt does not include the signed supplements and human feedback`);
      }
    }
    const latest = await read(available[0].candidate);
    const fingerprint = value => JSON.stringify({feedback: value.feedback, fusion: value.fusion.map(row => row.finalScore),
      reference: value.decision.referenceScore, body: value.decision.bodyScore});
    if (fingerprint(review) !== fingerprint(latest)) throw Error(`${round}/${role}: current prior scores or feedback differ from author receipt`);
  } else {
    priorReviewHash = await readHash(previousFeedback);
  }
  if (await exists(path.join(dir, 'frozen.json'))) throw Error(`${round}/${role} is already frozen`);
  const edits = new Set(await fs.readdir(src));
  const nativeTopEntries = edits.has('native-top-variants.json') ? await read(path.join(src, 'native-top-variants.json')) : {};
  const nativeHairEntries = edits.has('native-hair-headwear-variants.json')
    ? await read(path.join(src, 'native-hair-headwear-variants.json')) : {};
  const authorNoteHash = await readHash(path.join(dir, 'changes.md'));
  const historyFile = path.join(dir, 'historical-regressions.json');
  const historicalRounds = await exists(historyFile) ? await read(historyFile) : [];
  if (!Array.isArray(historicalRounds) || historicalRounds.some(value =>
    typeof value !== 'string' || !/^R(?:0[6-9]|1[0-4])$/.test(value) || value > prior)) {
    throw Error(`${round}/${role}: historical regressions cannot be newer than ${prior}`);
  }
  // The preceding round is already frozen in regressionPlan.
  const historicalRegressionPlans = Object.fromEntries(await Promise.all([...new Set(historicalRounds)]
    .filter(value => value !== prior)
    .map(async value => [value, await freezeRegression(value)])));
  const materialized = new Map();

  async function asset(source) {
    const name = png(source);
    if (materialized.has(name)) return {...source, ...materialized.get(name)};
    const dest = path.join(src, name);
    const parentFile = path.join(priorSrc, name);
    if (!edits.has(name)) await fs.copyFile(parentFile, dest);
    const {width, height, format} = await sharp(dest).metadata();
    if (width !== 140 || height !== 226 || format !== 'png') throw Error(`${role}: invalid PNG ${name}`);
    const svgName = name.replace(/\.png$/, '.svg');
    const svgDest = path.join(src, svgName);
    if (!edits.has(svgName)) {
      if (edits.has(name) || !(await exists(path.join(priorSrc, svgName)))) await fs.writeFile(svgDest, await toPixelSvg(dest));
      else await fs.copyFile(path.join(priorSrc, svgName), svgDest);
    }
    const designName = name.replace(/\.png$/, '-design.svg');
    const previousDesign = path.join(priorSrc, designName);
    if (!edits.has(name) && !edits.has(designName) && await exists(previousDesign)) {
      await fs.copyFile(previousDesign, path.join(src, designName));
    }
    const design = await exists(path.join(src, designName)) ? designName : svgName;
    const value = {src: `${prefix}/${name}`, svg: `${prefix}/${svgName}`, design: `${prefix}/${design}`, artworkHash: await readHash(dest)};
    if (source.animatedSrc) {
      const gif = path.basename(source.animatedSrc);
      if (!edits.has(gif)) await fs.copyFile(path.join(priorSrc, gif), path.join(src, gif));
      value.animatedSrc = `${prefix}/${gif}`;
    }
    materialized.set(name, value);
    return {...source, ...value};
  }

  const r05Prefix = `${urlRoot}/R05/${role}/src`;
  const items = [];
  const unavailable = [];
  const sources = previous.items || baseline.items.filter(item => item.characterId === role && char.preset[item.slot] === item.id);
  for (const old of sources) {
    const own = resolveSource(role, old, prior === 'R05' ? r05.artworkUpdate : null, r05Prefix);
    const oldChildren = own.layers ?? [];
    const layers = [];
    for (const layer of oldChildren) layers.push(await asset(layer));
    if (layers.length && layers.every(layer => png(layer) !== png(own)) && layers.some(layer => edits.has(png(layer)))) {
      const included = layers.filter(layer => !['body-no-head.png', 'skin-no-head.png', 'dressed-base.png', 'dressed-underlay.png'].includes(png(layer)));
      if (included.length) {
        const previewFile = path.join(src, png(own));
        await fs.writeFile(previewFile, await flatPng(included.map(layer => local(layer.src))));
        edits.add(png(own));
      }
    }
    const variant = {...await asset(own)};
    if (layers.length) variant.layers = layers;
    const item = {...old, ...variant};
    delete item.legacyDefaultVariant;
    delete item.defaultVariant;
    if (old.poseVariants?.[role] || layers.length) item.poseVariants = {[role]: variant};
    if (old.defaultVariant?.variantRole === 'native-display') {
      const originalVariant = old.defaultVariant;
      const compatible = await asset(originalVariant);
      if (originalVariant.layers) {
        compatible.layers = [];
        for (const layer of originalVariant.layers) compatible.layers.push(await asset(layer));
      }
      item.defaultVariant = compatible;
    }
    for (const field of ['nativeLegInterfaces', 'nativeBottomTopContacts']) {
      if (prior === 'R05' && r05.artworkUpdate?.slots[item.slot]) delete item[field];
      if (!item[field]) continue;
      const retained = {};
      for (const [key, entry] of Object.entries(item[field])) {
        if (field === 'nativeLegInterfaces' && entry.inputs.bottomArtworkHash !== variant.artworkHash) continue;
        const topHashes = [...layers, ...(item.defaultVariant?.layers || [])].filter(layer => layer.z === 50).map(layer => layer.artworkHash);
        if (field === 'nativeBottomTopContacts' && !topHashes.includes(entry.inputs.topBodyArtworkHash)) continue;
        const contact = await asset(entry);
        if (entry.contactTone?.src) contact.contactTone = await asset(entry.contactTone);
        if (entry.provenanceSrc) {
          const meta = path.basename(entry.provenanceSrc);
          await fs.copyFile(path.join(priorSrc, meta), path.join(src, meta));
          contact.provenanceSrc = `${prefix}/${meta}`;
        }
        retained[key] = contact;
      }
      item[field] = retained;
    }
    const family = compatibilityFamilyPayload(variant, item.defaultVariant, item.nativeLegInterfaces, item.nativeBottomTopContacts);
    if (item.slot === 'legs' && (edits.has('legs-own-body.png') || old.ownLegSupport)) {
      item.ownLegSupport = await asset({src:`${prefix}/legs-own-body.png`, z:22.5});
      family.ownLegSupport = {artworkHash:item.ownLegSupport.artworkHash, z:item.ownLegSupport.z, topOwner:role};
    }
    if (item.slot === 'headwear') {
      const oldVariants = old.nativeHairHeadwearVariants || {};
      const sourceIds = [...new Set([...Object.keys(oldVariants), ...Object.keys(nativeHairEntries)])].sort();
      const variants = {};
      delete item.nativeHairHeadwearVariants;
      for (const sourceId of sourceIds) {
        const hair = native.items.find(entry => entry.id === sourceId && entry.slot === 'hair' && entry.characterId === 'native');
        const authored = Object.hasOwn(nativeHairEntries, sourceId);
        const oldFit = oldVariants[sourceId];
        const expected = authored ? nativeHairEntries[sourceId] : oldFit.nativeHairHash;
        if (!/^native-hair-\d+$/.test(sourceId) || !hair || hair.artworkHash !== expected) {
          if (authored) throw Error(`${round}/${role}: native hair source mismatch for ${sourceId}`);
          continue;
        }
        if (!authored && oldFit.headwearArtworkHash !== variant.artworkHash) continue;
        const file = `headwear-${sourceId}.png`;
        if (layers.length > 1 || item.defaultVariant?.layers?.length > 1 || (authored && !edits.has(file))) {
          throw Error(`${round}/${role}: expected a complete single-layer headwear variant for ${sourceId}`);
        }
        variants[sourceId] = {...await asset({src: `${prefix}/${file}`}), nativeHairHash: expected,
          headwearArtworkHash: variant.artworkHash};
      }
      if (Object.keys(variants).length) {
        item.nativeHairHeadwearVariants = variants;
        family.nativeHairHeadwearVariants = Object.fromEntries(Object.entries(variants).map(([id, value]) => [id,
          {nativeHairHash: value.nativeHairHash, headwearArtworkHash: value.headwearArtworkHash, artworkHash: value.artworkHash}]));
      }
    }
    if (item.slot === 'top') {
      const oldVariants = old.nativePropTopVariants || {};
      const sourceIds = [...new Set([...Object.keys(oldVariants), ...Object.keys(nativeTopEntries)])].sort();
      if (sourceIds.length) {
        item.nativePropTopVariants = {};
        for (const sourceId of sourceIds) {
          const prop = native.items.find(entry => entry.id === sourceId && entry.slot === 'prop' && entry.characterId === 'native');
          if (!prop || !/^native-prop-\d+$/.test(sourceId)) throw Error(`${round}/${role}: unknown native prop ${sourceId}`);
          const oldLayers = oldVariants[sourceId]?.layers.map(layer => ({file: png(layer), z: layer.z}));
          const parts = nativeTopEntries[sourceId] ?? oldLayers;
          if (!Array.isArray(parts) || !parts.length || parts.length > 6 || parts.some(part =>
            !/^[a-z0-9-]+\.png$/.test(part.file) || !Number.isFinite(part.z) || part.z < 0 || part.z > 120)) {
            throw Error(`${round}/${role}: invalid ${sourceId} layer list`);
          }
          if (new Set(parts.map(part => part.file)).size !== parts.length) throw Error(`${round}/${role}: duplicate ${sourceId} layer`);
          const adapted = [];
          for (const {file, z} of [...parts].sort((first, second) => first.z - second.z)) adapted.push(await asset({src: `${prefix}/${file}`, z}));
          const compositeName = `top-${sourceId}.png`;
          await fs.writeFile(path.join(src, compositeName), await flatPng(adapted.map(layer => local(layer.src))));
          edits.add(compositeName);
          item.nativePropTopVariants[sourceId] = {...await asset({src: `${prefix}/${compositeName}`}), layers: adapted, nativePropHash: prop.artworkHash};
        }
        family.nativePropTopVariants = Object.fromEntries(Object.entries(item.nativePropTopVariants).map(([id, value]) => [id,
          {nativePropHash: value.nativePropHash, artworkHash: value.artworkHash, layers: value.layers.map(({artworkHash,z}) => ({artworkHash,z}))}]));
      }
    }
    item.reviewFamilyHash = hash(JSON.stringify(family));
    if (item.availability === 'not-applicable') unavailable.push({slot: item.slot, reason: item.applicabilityReason});
    items.push(item);
  }

  const body = await asset({src: `${prefix}/body.png`});
  const active = {slots: baseline.slots, characters: [char], items};
  const layers = resolveIterationLayers(active, char.preset);
  const plain = layers.filter(layer => !sceneSlots.has(layer.slot));
  const characterPng = await flatPng(plain.map(layer => local(layer.src)));
  const scenePng = await flatPng(layers.map(layer => local(layer.src)));
  const completeHash = hash(characterPng);
  const bodyHash = body.artworkHash;
  if (prior !== 'R05' && completeHash === previous.completeHash && bodyHash === previous.bodyHash &&
      items.every(item => item.reviewFamilyHash === previous.items.find(old => old.id === item.id)?.reviewFamilyHash)) {
    throw Error(`${round}/${role}: artwork and compatibility layers did not change`);
  }
  await fs.writeFile(path.join(src, 'character.png'), characterPng);
  await fs.writeFile(path.join(src, 'character.svg'), await toPixelSvg(characterPng));
  await fs.writeFile(path.join(src, 'scene.png'), scenePng);
  await fs.copyFile(path.join(priorSrc, 'reference.jpg'), path.join(src, 'reference.jpg'));
  const reference = rebase(native.characters[role], baseUrl);
  const referenceFiles = {...reference.referenceBundle.sources, bodyStandard: reference.bodyStandard};
  for (const source of Object.values(referenceFiles)) {
    if (await readHash(local(source.src)) !== source.sha256) throw Error(`${role}: reference changed ${source.src}`);
  }
  const snapshot = {
    schema: 'classic-iteration-freeze-v1', round, prior, role, name: char.name,
    frozenAt: new Date().toISOString(), author: {agent: `/root/${role}`, model: 'gpt-6.1-sol', reasoning: 'high', fast: false},
    authorNoteHash, priorReviewHash, priorReviewFile: path.basename(previousFeedback), authorReviewReceipt,
    poolHash: native.poolHash, samplingHash: await readHash(planPath),
    assemblerSha256: await readHash(fileURLToPath(new URL('../../frontend/classic/src/classic-layers.mjs', import.meta.url))),
    iterationAssemblerSha256: await readHash(fileURLToPath(new URL('../../frontend/classic/src/classic-iteration-layers.mjs', import.meta.url))),
    previousCompleteHash: previous.completeHash, previousBodyHash: previous.bodyHash, regressionPlan,
    ...(historicalRounds.length ? {historicalRegressionPlans} : {}),
    completeHash, bodyHash, bodyCopyHash: bodyHash, body, reference: referenceFiles,
    character: {...char, preview: `${prefix}/scene.png`}, items, unavailable,
    artwork: Object.fromEntries([...materialized].map(([name, value]) => [name, value.artworkHash])),
    fullLayers: layers,
  };
  await write(path.join(dir, 'frozen.json'), snapshot);
  console.log(`${round}/${role}: ${completeHash.slice(0, 12)} / ${bodyHash.slice(0, 12)} · ${layers.length} layers`);
}

for (const role of publishRoles) await publish(role);

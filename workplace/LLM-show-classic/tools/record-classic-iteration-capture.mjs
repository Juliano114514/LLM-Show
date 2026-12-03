import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {sharp} from './pixel-svg.mjs';

const project = fileURLToPath(new URL('../', import.meta.url));
const read = async file => JSON.parse(await fs.readFile(file, 'utf8'));
const [round, role, file, nativeContactCase] = process.argv.slice(2);
if (!/^R(?:0[6-9]|1[0-5])$/.test(round) || !/^[a-z]+$/.test(role) || !file) throw Error('Expected round, character, capture file');
const planFile = path.join(project, 'results', round, 'formal-sampling.json');
const {evidence, imageChecks, pages, images, kind} = await read(file);
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
if (role === 'native') {
  const plan = await read(planFile);
  const expected = plan.calibratedNativeCases || plan.nativeCases;
  const propContact = kind === 'calibration-contact';
  const effectDiagnostic = kind === 'calibration-effect' || propContact;
  if (nativeContactCase && (!propContact || !/^N[123]$/.test(nativeContactCase) ||
      evidence.nativePropContact?.caseId !== nativeContactCase)) {
    throw Error('Native contact evidence does not match the requested case');
  }
  if ((!effectDiagnostic && kind !== 'calibration') || evidence.role !== 'native' || evidence.round !== round || evidence.seed !== plan.seed ||
      evidence.poolHash !== plan.poolHash || evidence.cases.length !== 3 ||
      !expected.every((entry, index) => entry.id === evidence.cases[index].id &&
        JSON.stringify(entry.nativeSelection) === JSON.stringify(evidence.cases[index].nativeSelection)) ||
      imageChecks.length !== 2 || imageChecks.some(check => check.failed.length || check.count < 25)) {
    throw Error('Native calibration does not match the frozen draw');
  }
  if (effectDiagnostic && (evidence.hiddenSlot !== 'effect' || evidence.cases.some(entry =>
    JSON.stringify(entry.layers.filter(layer => layer.slot !== 'effect')) !== JSON.stringify(entry.hiddenLayers)))) {
    throw Error('Native visibility diagnosis changed additional layers');
  }
  if (propContact) {
    const {caseId, full, overlap, withoutProp} = evidence.nativePropContact ?? {};
    const baseline = evidence.cases.find(entry => entry.id === caseId)?.hiddenLayers;
    if (!baseline?.some(layer => layer.slot === 'prop') || JSON.stringify(full) !== JSON.stringify(baseline) ||
        JSON.stringify(overlap) !== JSON.stringify(baseline.map(layer => layer.slot === 'prop' ? {...layer, inspectionOpacity: 0.45} : layer)) ||
        JSON.stringify(withoutProp) !== JSON.stringify(baseline.filter(layer => layer.slot !== 'prop'))) {
      throw Error('Native contact diagnosis changed layers other than prop');
    }
  }
  const folder = path.join(project, 'results', round, 'native-calibration');
  await fs.mkdir(folder, {recursive: true});
  const screenshots = {};
  const stem = propContact ? (nativeContactCase ? `grip-${nativeContactCase.toLowerCase()}` : 'grip')
    : effectDiagnostic ? 'visibility' : 'browser';
  for (const [key, zoom] of [['one', 1], ['two', effectDiagnostic ? 4 : 2]]) {
    const bytes = Buffer.from(images[key], 'base64');
    const {format, width, height} = await sharp(bytes).metadata();
    if (format !== 'jpeg' || width < 440 || height < 250) throw Error('Expected original native calibration browser JPEG');
    const name = `${stem}-${zoom}x.jpg`;
    await fs.writeFile(path.join(folder, name), bytes, {flag:'wx'});
    screenshots[key] = {file:name, width, height, sha256:sha(bytes)};
  }
  await fs.writeFile(path.join(folder, `${stem}-evidence.json`), JSON.stringify({evidence, imageChecks, pages, screenshots,
    planSha256:sha(await fs.readFile(planFile)), capturedBy:'/root', browser:'Codex in-app browser'}, null, 2) + '\n', {flag:'wx'});
  console.log(`${round}: ${propContact ? 'captured native prop contact' : 'captured three native calibrations'} at both scales`);
  process.exit(0);
}
const dir = path.join(project, 'results', round, role);
const snapshot = await read(path.join(dir, 'frozen.json'));
const historical = /^regression-r(?:0[6-9]|1[0-4])$/.test(kind);
const isRegression = kind === 'regression' || historical;
const plan = historical ? snapshot.historicalRegressionPlans?.[kind.slice(-3).toUpperCase()]
  : isRegression ? snapshot.regressionPlan : await read(planFile);
if (!plan || (isRegression && plan.round !== evidence.regressionFor)) throw Error('Browser capture is missing the frozen prior draw');
const contact = ['contact','overlap','headwear-contact','hair-contact','prop-contact'].includes(kind) || isRegression;
const diagnostic = kind === 'diagnostic' || contact;
const activeNative = plan.calibratedNativeCases || plan.nativeCases;
const equal = (first, second) => JSON.stringify(first) === JSON.stringify(second);
const matchedCases = evidence.cases.length === plan.mixCases.length && evidence.cases.every((test, index) => {
  const mix = plan.mixCases[index];
  const native = activeNative.find(candidate => candidate.id === mix.pairedNative);
  return test.id === mix.id && equal(test.aiSlots, mix.aiSlots) && equal(test.nativeSelection, native.nativeSelection);
});
const checkout = evidence.faces.step === 2 && evidence.faces.before.preset.face === evidence.faces.restored.preset.face &&
  evidence.faces.swap.preset.face !== evidence.faces.before.preset.face;
const scopedDiagnostic = evidence.diagnostics?.length === 3 && evidence.diagnostics.every((entry, index) =>
  equal(entry.nativeSelection, evidence.cases[index].nativeSelection) && equal(entry.aiSelection, evidence.cases[index].aiSelection));
const pairedSlots = ['prop', 'effect', 'aura', 'back', 'headwear', 'hair', 'legs'];
const contactUrl = contact && Array.isArray(pages) && pages.find(page => typeof page.url === 'string')?.url;
const params = contactUrl ? new URL(contactUrl).searchParams : null;
const requestedHidden = params?.get('pairs') === '1' ? (params.get('hide') || '').split(',').filter(slot => pairedSlots.includes(slot)) : [];
if (requestedHidden.length) {
  const layers = evidence.contactLayers;
  if (!requestedHidden.every(slot => layers?.excludeSlots?.includes(slot)) || [layers.mixedLayers, layers.nativeLayers].some(side =>
    !Array.isArray(side) || side.some(layer => requestedHidden.includes(layer.slot)))) {
    throw Error('Paired contact capture did not remove the requested slots on both sides');
  }
}
if (kind === 'prop-contact' || (params?.get('pairs') === '1' && params.get('overlap') === 'prop' && params.get('muteEffect') === '1')) {
  const layers = evidence.contactLayers;
  const propIsolated = (full, faded, hidden) => Array.isArray(full) && full.some(layer => layer.slot === 'prop') &&
    !full.some(layer => layer.slot === 'effect') && equal(full.filter(layer => layer.slot !== 'prop'), hidden) &&
    equal(full.map(layer => layer.slot === 'prop' ? {...layer, inspectionOpacity: 0.45} : layer), faded);
  if (!layers?.mutedEffect || !propIsolated(layers.full, layers.overlap, layers.mixedLayers) ||
      !propIsolated(layers.nativeFull, layers.nativeOverlap, layers.nativeLayers)) {
    throw Error('Paired prop contact must hold all other visible layers fixed');
  }
}
if (evidence.round !== round || evidence.role !== role || evidence.completeHash !== snapshot.completeHash ||
    evidence.bodyHash !== snapshot.bodyHash || evidence.bodyCopyHash !== snapshot.bodyCopyHash ||
    evidence.samplingHash !== (isRegression ? plan.samplingHash : snapshot.samplingHash) || evidence.seed !== plan.seed || !matchedCases ||
    !equal(evidence.fullLayers, snapshot.fullLayers) || (diagnostic ? !scopedDiagnostic : !checkout) ||
    imageChecks.length !== 2 || imageChecks.some(check => check.failed.length || check.count < (contact ? 15 : 50)) ||
    !images.one || !images.two) throw Error('Browser capture does not match the frozen review');
const rating = path.join(dir, 'rating');
await fs.mkdir(rating, {recursive: true});
const screenshots = {};
const stem = contact ? kind : diagnostic ? 'diagnostic' : 'browser';
for (const [scale, data] of Object.entries(images)) {
  if (!['one', 'two'].includes(scale)) throw Error('Unexpected screenshot name');
  const bytes = Buffer.from(data, 'base64');
  const {format, width, height} = await sharp(bytes).metadata();
  const imageIndex = scale === 'one' ? 0 : 1;
  const magnification = Number(imageChecks[imageIndex].scale) || (contact ? [2, 4] : [1, 2])[imageIndex];
  if (![1,2,4].includes(magnification)) throw Error('Unexpected magnification');
  const minimumWidth = contact ? 280 * magnification : 600;
  const minimumHeight = contact ? 226 * magnification : diagnostic ? 240 : 650;
  if (format !== 'jpeg' || width < minimumWidth || height < minimumHeight) throw Error('Expected a full original Codex browser screenshot');
  const name = `${stem}-${magnification}x.jpg`;
  await fs.writeFile(path.join(rating, name), bytes, {flag: 'wx'});
  screenshots[scale] = {file: name, width, height, sha256: sha(bytes)};
}
await fs.writeFile(path.join(rating, `${stem}-evidence.json`), JSON.stringify({evidence, imageChecks, pages, screenshots, capturedBy: '/root', browser: 'Codex in-app browser'}, null, 2) + '\n', {flag: 'wx'});
console.log(`${round}/${role}: captured ${Object.keys(screenshots).length} browser screenshots`);

import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import crypto from 'node:crypto';

const root = fileURLToPath(new URL('../..', import.meta.url));
const [version, role, download] = process.argv.slice(2);
if (!/^R(?:0[6-9]|[12][0-9]|30)$/.test(version || '') || !/^[a-z]+$/.test(role || '') || !download) {
  throw new Error('Usage: node tools/remake/retain-formal-proof.mjs R06 gpt <browser-downloaded JSON>');
}
const round = 60 + Number(version.slice(1));
const sha = data => crypto.createHash('sha256').update(data).digest('hex');
const runtime = path.join(root, 'ai-workspace/runtime', 'review-rounds', 'round-' + round);
const [sessionBytes, catalogBytes, proofBytes] = await Promise.all([
  fs.readFile(path.join(runtime, 'session.json')),
  fs.readFile(path.join(runtime, 'catalog.json')),
  fs.readFile(download),
]);
const session = JSON.parse(sessionBytes);
const catalog = JSON.parse(catalogBytes);
const {sheets, ...proof} = JSON.parse(proofBytes);
const character = catalog.characters.find(entry => entry.id === role);
const expectedURL = `http://127.0.0.1:6187/formal-review.html?round=${round}&character=${role}`;
if (!character || proof.round !== round || proof.version !== version || proof.role !== role || proof.url !== expectedURL
  || session.catalogSnapshotHash !== sha(catalogBytes) || proof.inputHash !== character.inputHash || proof.seed !== session.seed
  || proof.sessionHash !== sha(sessionBytes) || proof.sampleHash !== session.formalSampleSha256 || proof.nativeHash !== session.nativeHash
  || proof.renderModelHash !== session.renderModelHash || proof.standardOutfitHash !== session.standardOutfitHash
  || (proof.artDirectionHash ?? null) !== (session.artDirection?.sha256 ?? null)
  || proof.cases?.length !== 3 || proof.switches?.length !== 11
  || (round >= 81 && (proof.drawingStudies?.length !== 4 || JSON.stringify(proof.drawingStudies) !== JSON.stringify(character.drawingStudies)))
  || proof.full?.caseId !== `${role}--r${round}--all-ai`) {
  throw new Error('Browser proof is incomplete or belongs to a different frozen role');
}
const files = ['01-mix', '02-identity', '03-native-body', '04-detail', '05-switch'];
if (round > 66) {
  const previous = proof.priorRegression;
  if (previous?.round !== round - 1 || previous.cases?.length !== 3) throw new Error('Previous fixed case retest is missing');
  let previousHostCount = 6;
  if (session.initialUserBaseline) {
    const original = await fs.readFile(path.join(root, 'results', 'R20', 'iteration-baseline.json'));
    const entry = JSON.parse(original).characters?.[role];
    if (sha(original) !== session.initialUserBaseline.sha256 || !entry || previous.inputHash !== entry.inputHash
      || JSON.stringify(previous.historicalCaseSource) !== JSON.stringify(entry.historicalProof)
      || JSON.stringify(previous.userArtwork) !== JSON.stringify(entry.artwork)) {
      throw new Error('Proof is missing the latest user-authorized artwork comparison');
    }
    previousHostCount = entry.historicalProof.hostCases;
  }
  if (proof.materialComparables?.length !== 4) throw new Error('Native hair and fabric comparisons are missing');
  if (round === 76) {
    const visuals = await fs.readFile(path.join(root, 'results/R15/scoring/human-visuals.json'));
    const entry = JSON.parse(visuals).characters?.[role];
    if (sha(visuals) !== session.priorHumanVisuals?.sha256 || !entry
      || JSON.stringify(entry) !== JSON.stringify(previous.humanVisuals)) {
      throw new Error('R16 proof is missing the actual R15 human-edition artwork comparison');
    }
  }
  if (round >= 77 && ((previous.hostCases?.length ?? 0) !== previousHostCount || previous.hostCases?.some(item => item.host === 'grok'
    && (item.excludedSlots?.join(',') !== 'prop,fingers' || [...item.previousLayers,...item.after].some(layer => ['prop','fingers'].includes(layer.slot)))))) {
    throw new Error('The six previous fixed comparisons must be replayed with the same host exclusions on both sides');
  }
  files.push('06-regression', '07-material');
}
if (round >= 76) {
  const hosts = proof.hostComparison;
  if (!hosts || JSON.stringify(hosts.control) !== JSON.stringify(session.comparisonHosts) || hosts.cases?.length !== 6
    || hosts.switches?.length !== 12 || hosts.horizontal?.map(row => row.owner).join(',') !== `qq-show-native,qq-show-native,qq-show-native,claude,grok,${role}`) {
    throw new Error('Missing frozen host mix or horizontal review evidence');
  }
  for (const [index, item] of hosts.cases.entries()) {
    const host = session.comparisonHosts.roles[index % 2];
    const original = proof.cases[Math.floor(index / 2)];
    const expectedSlots = Object.entries(original.mixed).filter(([, value]) => value === 'ai').map(([slot]) => slot).sort();
    const body = item.baseline?.find(entry => entry.slot === 'body');
    const omitted = session.comparisonHosts.omittedLayers?.[host.id] ?? [];
    const bookAdapter = session.comparisonHosts.bookAdapters?.[host.id]?.[item.pose];
    const newHand = item.mixed.find(entry => entry.slot === 'hands');
    const oldHand = item.baseline.find(entry => entry.slot === 'hands');
    const adaptBook = bookAdapter && expectedSlots.includes('hands') && !item.missing.includes('hands')
      && !expectedSlots.some(slot => ['prop','fingers'].includes(slot)) && newHand?.sha256 !== oldHand?.sha256;
    if (adaptBook) {
      const bookIndex = item.mixed.findIndex(entry => entry.slot === 'prop');
      const book = item.mixed[bookIndex];
      if (JSON.stringify(item.contactAdjustment) !== JSON.stringify(bookAdapter)
        || !item.baseline.some(layer => layer.slot === 'prop' && layer.path === bookAdapter.source && layer.sha256 === bookAdapter.sourceSha256)
        || !item.baseline.some(layer => layer.slot === 'fingers' && layer.path === bookAdapter.sourceFingers)
        || book?.owner !== host.id || book.path !== bookAdapter.url || book.sha256 !== bookAdapter.sha256
        || (bookAdapter.castPolicy === 'donor-contact' && (book.contactShadow?.src !== newHand.path || book.contactShadow.sha256 !== newHand.sha256))
        || bookIndex >= item.mixed.indexOf(newHand) || item.mixed.some(layer => layer.slot === 'fingers')) {
        throw new Error('Claude book must stay behind the replacement hands without the old contact overlay: ' + item.caseId);
      }
    } else if (item.contactAdjustment) throw new Error('Unexpected host contact adapter: ' + item.caseId);
    if (host.id !== item.host || host.inputHash !== item.hostInputHash || item.donor !== role
      || item.caseId !== `HC-${host.id.toUpperCase()}-M${1 + Math.floor(index / 2)}`
      || item.sourceCaseId !== original.caseId || item.pose !== original.native.__pose || item.targetGeometryHash !== original.native.__targetGeometryHash
      || item.slots.slice().sort().join(',') !== expectedSlots.join(',')
      || (item.excludedSlots ?? []).join(',') !== omitted.join(',')
      || [...item.baseline,...item.mixed].some(layer => omitted.includes(layer.slot))
      || body?.owner !== host.id || body.pose !== item.pose || !body.path.startsWith(`/review-rounds/round-75/assets/ai/${host.id}/`)
      || !item.mixed.some(layer => layer.slot === 'body' && layer.owner === host.id && layer.sha256 === body.sha256)
      || !Array.isArray(item.stageOnly) || item.stageOnly.slice().sort().join(',') !== item.mixed.filter(layer => layer.owner === role && layer.pose === 'standard').map(layer => layer.slot).sort().join(',')
      || item.slots.some(slot => !item.missing.includes(slot) && !item.mixed.some(layer => layer.slot === slot && layer.owner === role
        && original.mixedLayers.some(origin => origin.slot === slot && origin.path === layer.path && origin.sha256 === layer.sha256)))
      || hosts.switches[index * 2]?.caseId !== item.caseId || hosts.switches[index * 2]?.mode !== 'host'
      || hosts.switches[index * 2 + 1]?.caseId !== item.caseId || hosts.switches[index * 2 + 1]?.mode !== 'mixed') {
      throw new Error(`Host substitution differs from the one drawn slot and compatible body: ${item.caseId}`);
    }
  }
  files.push('08-host-mix', '09-native-crosscheck');
}
if (Object.keys(sheets ?? {}).length !== files.length) throw new Error('Unexpected screenshot count');
const out = path.join(root, 'results', version, role, 'browser');
await fs.mkdir(out, {recursive: true});
const retained = [];
for (const key of files) {
  const encoded = sheets[key]?.match(/^data:image\/png;base64,([a-zA-Z0-9+/=]+)$/)?.[1];
  if (!encoded) throw new Error('Browser shot is missing: ' + key);
  const bytes = Buffer.from(encoded, 'base64');
  if (bytes.length < 1000 || bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') throw new Error('Invalid PNG: ' + key);
  const file = key + '.png';
  retained.push({file, sha256: sha(bytes), width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20)});
  await fs.writeFile(path.join(out, file), bytes);
}
await fs.writeFile(path.join(out, 'evidence.json'), JSON.stringify({...proof, capturer: '/root', captureMethod: 'in-app browser evidence canvas, exported after actual selection changes', images: retained}, null, 2) + '\n');
console.log(JSON.stringify({version, role, inputHash: character.inputHash, images: retained.map(image => image.file)}));

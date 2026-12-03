// Judge-owned native sampling only: no AI artwork or artistic scores are read.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash, randomBytes} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {classicCharacterIds} from './classic-roster.mjs';

const base = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const round = process.argv[2];
if (!/^R(?:15|1[6-9]|20)$/.test(round ?? '')) throw Error('Expected R15 pilot or R16–R20');
const output = path.join(base, 'results', round);
const planPath = path.join(output, 'regional-sampling.json');
const journalPath = path.join(output, 'regional-sampling-draw.json');
const poolPath = path.join(base, 'results/R10/_review-base/assets-classic/native-review.json');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const poolBytes = await fs.readFile(poolPath);
const nativeReviewSha256 = sha(poolBytes);
const native = JSON.parse(poolBytes);
const expectedPoolSha = 'e745f146b6a860a5d4838aac9eee483d3cceafb894aa0d948256c36ce8a1ea25';
const expectedPoolHash = 'a7895c018e1ddf46bb20d7a44daa0f981b4591b17174027757aa4d5d2dc6abf7';
if (nativeReviewSha256 !== expectedPoolSha || native.poolHash !== expectedPoolHash) {
  throw Error('Native source drifted: independent pool review required before drawing');
}
const sourceSha256 = sha(await fs.readFile(fileURLToPath(import.meta.url)));
const readOptional = async file => {
  try { return JSON.parse(await fs.readFile(file, 'utf8')); }
  catch (error) { if (error.code === 'ENOENT') return null; throw error; }
};
const existing = await readOptional(planPath);
if (existing) {
  if (existing.round !== round || existing.nativeReviewSha256 !== nativeReviewSha256 || existing.poolHash !== native.poolHash) {
    throw Error('Existing frozen plan does not match this round/source; never redraw');
  }
  console.log(JSON.stringify({round, status:'reused-frozen-plan', seed:existing.seed, sha256:sha(await fs.readFile(planPath))}));
  process.exit(0);
}

// Viewed in .tmp/classic-native-prop-qc.png: these have their own straps,
// garment pins or waist attachment. Handheld/ground props cannot float here.
const wearablePropIds = [2,3,4,5,6,7,8,9,14,18,19,20].map(id => `native-prop-${id}`);
const excludedProps = [1,10,11,12,13,15,16,17].map(id => `native-prop-${id}`);
const slotIds = [...new Set(native.items.map(item => item.slot))];
const candidates = Object.fromEntries(slotIds.map(slot => [slot, native.items
  .filter(item => item.slot === slot && (slot !== 'prop' || wearablePropIds.includes(item.id)))
  .map(item => item.id).sort((a,b) => a.localeCompare(b, 'en', {numeric:true}))]));
if (Object.values(candidates).some(values => values.length < 5)) throw Error('Five distinct sources per slot required');
const partitions = [...native.partitions].sort((a,b) => a.sourceKey.localeCompare(b.sourceKey, 'en', {numeric:true}));
const eligibleRows = native.completenessPolicy.rows.filter(row => row.eligible);
if (native.completenessPolicy.id !== 'native-complete-torso-v1' || partitions.length < 5) throw Error('Missing coupled native completeness policy');

await fs.mkdir(output, {recursive:true});
let journal = await readOptional(journalPath);
if (!journal) {
  journal = {round, seed:`classic-regional-${round}-${randomBytes(12).toString('hex')}`,
    createdAt:new Date().toISOString(), nativeReviewSha256, poolHash:native.poolHash, sourceSha256,
    candidates, wearablePropIds, excludedProps,
    policy:'One random seed only; recover this journal on interruption. No redraw after viewing.'};
  await fs.writeFile(journalPath, JSON.stringify(journal, null, 2) + '\n', {flag:'wx'});
}
if (journal.round !== round || journal.nativeReviewSha256 !== nativeReviewSha256 || journal.poolHash !== native.poolHash || journal.sourceSha256 !== sourceSha256) {
  throw Error('Draw journal differs from frozen source; preserve it, do not redraw');
}

function shuffle(values, label) {
  const bytes = createHash('sha256').update(`${journal.seed}|${native.poolHash}|${label}`).digest();
  let state = bytes.readUInt32LE(0);
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ value >>> 15, value | 1);
    value ^= value + Math.imul(value ^ value >>> 7, value | 61);
    return ((value ^ value >>> 14) >>> 0) / 4294967296;
  };
  const result = [...values];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(next() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}
const slotOrders = Object.fromEntries(slotIds.map(slot => [slot, shuffle(candidates[slot], `slot:${slot}`)]));
const lowerOrder = shuffle(partitions, 'coupled-bottom-legs');
const tops = [];
function matchTops(index) {
  if (index === 5) return true;
  for (const top of slotOrders.top) {
    if (!tops.includes(top) && eligibleRows.some(row => row.top === top && row.bottom === lowerOrder[index].bottom && row.legs === lowerOrder[index].legs)) {
      tops.push(top);
      if (matchTops(index + 1)) return true;
      tops.pop();
    }
  }
  return false;
}
if (!matchTops(0)) throw Error('No five-way eligible top assignment; preserve journal and diagnose, never redraw');
const nativeCases = Array.from({length:5}, (_, index) => ({
  id:`N${index + 1}`,
  nativeSelection:Object.fromEntries(slotIds.map(slot => [slot,
    slot === 'bottom' ? lowerOrder[index].bottom : slot === 'legs' ? lowerOrder[index].legs : slot === 'top' ? tops[index] : slotOrders[slot][index]])),
  sourceKey:lowerOrder[index].sourceKey,
  lowerOriginalFullSrc:lowerOrder[index].originalFullSrc,
  lowerOriginalFullHash:lowerOrder[index].originalFullHash,
  completeness:eligibleRows.find(row => row.top === tops[index] && row.bottom === lowerOrder[index].bottom),
  visualCalibration:'pending-independent-view-of-frozen-composition',
}));
const plan = {
  schema:'classic-regional-sampling-v1', ruleVersion:'2026-12-02-classic-regional-v1', round,
  judge:'/root/classic_reviewer', seed:journal.seed, createdAt:journal.createdAt,
  nativeReviewSha256, poolHash:native.poolHash, characters:classicCharacterIds,
  nativeReviewSource:'results/R10/_review-base/assets-classic/native-review.json',
  samplingSourceSha256:sourceSha256, journal:'regional-sampling-draw.json',
  algorithm:'SHA256-seeded Mulberry32 Fisher-Yates; distinct coupled lower sources; deterministic complete-top matching',
  candidateOrders:{slots:slotOrders, lower:lowerOrder.map(item => ({sourceKey:item.sourceKey,bottom:item.bottom,legs:item.legs}))},
  propEligibility:{included:wearablePropIds, excluded:excludedProps,
    reason:'Viewed native originals; body-attached straps/pins/waist ornaments only, no unsupported handheld or ground objects'},
  nativeCases,
  fallbackPolicy:'No seed redraw. Technical capture failures repeat the same combination. A visibly invalid native source is documented and replaced in fixed same-seed candidate order for every role; keep the original plan and a bound supplement.',
  status:'sampling-frozen-awaiting-native-visual-calibration',
  scores:null,
};
await fs.writeFile(planPath, JSON.stringify(plan, null, 2) + '\n', {flag:'wx'});
console.log(JSON.stringify({round, seed:plan.seed, sha256:sha(await fs.readFile(planPath)), nativeCases}, null, 2));

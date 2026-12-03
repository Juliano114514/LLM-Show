import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {readInitialBaseline} from './formal-baseline.mjs';

const root = fileURLToPath(new URL('../..', import.meta.url));
const version = process.argv[2];
if (!/^R(?:1[6-9]|2[0-9]|3[0-5])$/.test(version ?? '')) throw new Error('Specify R16–R35');
const round = Number(version.slice(1)) + 60;
const previous = `R${round - 61}`;
const sha = data => crypto.createHash('sha256').update(data).digest('hex');
const read = file => fs.readFile(path.join(root, file));
const [policyBytes, catalogBytes, direction] = await Promise.all([
  read('ai-workspace/state/iteration-limit.json'), read('ai-workspace/runtime/catalog.json'),
  read('ai-workspace/state/fashion-art-direction.md'),
]);
const policy = JSON.parse(policyBytes);
const catalog = JSON.parse(catalogBytes);
if (round >= 86 && (new Set(policy.roleIds.map(id=>policy.authorAgents?.[id])).size !== policy.roleIds.length
  || policy.roleIds.some(id=>!/^\/root\/[a-z0-9_]+$/.test(policy.authorAgents?.[id] ?? '') || policy.authorAgents[id] === '/root/fashion_judge')))
  throw new Error('每位角色须对应不同作者，评委独立于作者');
const initial = await readInitialBaseline(root, policy, round);
const [prior, feedbackBytes] = initial ? [initial, null] : await Promise.all([
  read(`ai-workspace/runtime/review-rounds/round-${round - 1}/catalog.json`).then(JSON.parse),
  read(`results/${previous}/scoring/feedback-delivery.json`),
]);
const release = feedbackBytes && JSON.parse(feedbackBytes);
if (policy.completedRound !== round - 1 || round > policy.maxReviewRound || catalog.nativeHash !== prior.nativeHash
  || (!initial && (release.nextRound !== round || release.verified !== policy.roleIds.length
  || policy.roleIds.some(role => !release.authors.some(entry => entry.role === role))))) {
  throw new Error('Unreleased or incomplete author inputs');
}
const humanVisuals = round === 76 ? JSON.parse(await read('results/R15/scoring/human-visuals.json')) : null;
const studyNames = ['01-hair.png', '02-garment-parts.png', '03-dressing-sequence.png', '04-accessories.png'];
const roles = [];
for (const id of policy.roleIds) {
  const character = catalog.characters.find(role => role.id === id);
  const old = initial ? initial.characters[id] : prior.characters.find(role => role.id === id);
  if (!character?.ready || !old || (!initial && !old.ready)) throw new Error(`Incomplete role: ${id}`);
  const handoff = await read(`results/${version}/${id}/author.md`);
  if (!handoff.length) throw new Error(`Empty handoff: ${id}`);
  const previousArt = new Map((old.partFiles ?? old.inputFiles).map(file => [file.path, file.sha256]));
  const changedArtFiles = character.inputFiles.filter(file => /^(parts|anatomy-parts|compatibility|adapters)\/.*\.svg$/.test(file.path)
    && previousArt.get(file.path) !== file.sha256).map(file => file.path);
  if (!changedArtFiles.length) throw new Error(`No actual SVG change: ${id}`);
  const displayed = humanVisuals?.characters[id]?.character.sha256;
  if (humanVisuals && (!displayed || character.inputFiles.find(file => file.path === 'character.svg')?.sha256 === displayed)) {
    throw new Error(`The displayed R15 artwork was not advanced: ${id}`);
  }
  const drawingStudies = round >= 81 ? await Promise.all(studyNames.map(async name => {
    const file = `ai-reference/${id}/drawing-study/${name}`;
    return {file, sha256:sha(await fs.readFile(path.resolve(root, '../..', file)))};
  })) : null;
  roles.push({role:id, ...(round >= 86 ? {author:policy.authorAgents[id]} : {}), inputHash:character.inputHash, priorInputHash:old.inputHash,
    ...(displayed ? {priorHumanVisualSha256:displayed} : {}),
    ...(drawingStudies ? {drawingStudies} : {}),
    changedArtFiles, authorHandoffSha256:sha(handoff)});
}
const saved = {round, displayRound:version, catalogSha256:sha(catalogBytes), nativeHash:catalog.nativeHash,
  ...(initial ? {userBaselineSha256:policy.initialUserBaseline.sha256} : {feedbackDeliverySha256:sha(feedbackBytes)}),
  artDirectionSha256:sha(direction), roles};
const directory = path.join(root, 'results', version, 'scoring');
const file = path.join(directory, 'author-lock.json');
await fs.mkdir(directory, {recursive:true});
const bytes = JSON.stringify(saved, null, 2) + '\n';
try { await fs.writeFile(file, bytes, {flag:'wx'}); }
catch (error) { if (error.code !== 'EEXIST' || await fs.readFile(file, 'utf8') !== bytes) throw error; }
console.log(JSON.stringify({round, roles:roles.length, catalogSha256:saved.catalogSha256}));

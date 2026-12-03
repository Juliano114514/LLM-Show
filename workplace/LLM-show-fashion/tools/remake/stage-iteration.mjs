import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));
const runtime = path.join(root, 'ai-workspace/runtime');
const [roundArg, ...args] = process.argv.slice(2);
const ids = args.filter(value => !value.startsWith('--'));
const stageOverride = args.find(value => value.startsWith('--stage='))?.slice('--stage='.length);
const round = Number(roundArg);
const limit = JSON.parse(await fs.readFile(path.join(root, 'ai-workspace/state/iteration-limit.json')));
if (!Number.isSafeInteger(round) || round < limit.minReviewRound || round > limit.maxReviewRound) throw new Error('Round is outside the authorized iteration scope');
if (!ids.length || new Set(ids).size !== ids.length || ids.some(id => !limit.roleIds.includes(id))) throw new Error('Specify distinct role IDs from the authorized roster');

const session = JSON.parse(await fs.readFile(path.join(root, `results/archived/rounds/sessions/round-${round}.json`)));
const catalog = JSON.parse(await fs.readFile(path.join(runtime, 'catalog.json')));
const characters = ids.map(id => catalog.characters.find(character => character.id === id));
if (session.round !== round || session.nativeHash !== catalog.nativeHash || characters.some(character => !character?.ready || !character.inputHash)) throw new Error('Round inputs are incomplete or do not match the sampled native pool');

const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const model = await fs.readFile(path.join(root, '../frontend/fashion/src/review-model.mjs'));
if (hash(model) !== session.nativeSamplingAudit.renderModelHash) throw new Error('Renderer differs from the sampled renderer');
const files = ['SCORING', 'PROCESS', 'ITERATION_RULES', 'POSE_INTERFACE', 'STANDARD_BODY_REVIEW'];
const rules = await Promise.all(files.map(name => fs.readFile(path.join(root, `rating-rules/${name}.md`))));
const referenceReviewProtocol = rules[0].includes(Buffer.from('ai-reference-v1')) ? 'ai-reference-v1' : undefined;
if (referenceReviewProtocol && characters.some(character => character.referenceSources?.length !== 4)) throw new Error('Refresh all four selected reference inputs before staging');
const stage = stageOverride ?? ids.join('-');
if (!/^[a-z][a-z0-9-]{0,127}$/.test(stage)) throw new Error('Invalid staged review identifier');
const route = `/review-rounds/staged/r${round}-${stage}`;
const output = path.resolve(runtime, `.${route}`);
await fs.mkdir(path.dirname(output), {recursive: true});
await fs.mkdir(output);
const snapshot = JSON.stringify({...catalog, characters, snapshot: {round, stage}}, null, 2) + '\n';
const stagedSession = {
  ...session,
  stage,
  catalogUrl: route + '/catalog.json',
  catalogSnapshotHash: hash(snapshot),
  modelUrl: route + '/review-model.mjs',
  renderModelHash: hash(model),
  referenceReviewProtocol,
  ratingRulesUrl: route + '/rating-rules/',
  ratingRules: files.map((name, index) => ({file: name + '.md', sha256: hash(rules[index])})),
};
await fs.mkdir(path.join(output, 'rating-rules'));
await Promise.all(files.map((name, index) => fs.writeFile(path.join(output, 'rating-rules', name + '.md'), rules[index])));
await fs.writeFile(path.join(output, 'catalog.json'), snapshot);
await fs.writeFile(path.join(output, 'review-model.mjs'), model);
await fs.writeFile(path.join(output, 'session.json'), JSON.stringify(stagedSession, null, 2) + '\n');
console.log(JSON.stringify({round, stage, seed: session.seed, characters: characters.map(({id, inputHash}) => ({id, inputHash}))}));

import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {indexRounds} from './index-mix-rounds.mjs';

const root = fileURLToPath(new URL('../..', import.meta.url));
const publicRoot = path.join(root, 'ai-workspace/runtime');
const round = Number(process.argv[2]);
const read = async file => JSON.parse(await fs.readFile(file));
const limit = await read(path.join(root, 'ai-workspace/state/iteration-limit.json'));
if (!Number.isInteger(round) || round < limit.minReviewRound || round > limit.maxReviewRound) throw new Error('Round is outside the iteration scope');
const frozen = path.join(publicRoot, 'review-rounds', `round-${round}`);
const [session, catalog] = await Promise.all(['session.json','catalog.json'].map(file => read(path.join(frozen,file))));
const output = {protocol:session.protocol, round, nativeHash:session.nativeHash, characters:{}, cases:{}};
for (const id of limit.roleIds) {
  const url = `/workplace/LLM-show-fashion/results/archived/rounds/${id}/round-${round}/`;
  const report = await read(path.join(root, 'results/archived/rounds', id, `round-${round}/iteration-review.json`));
  const character = catalog.characters.find(entry => entry.id === id);
  if (report.role !== id || report.round !== round || report.inputHash !== character?.inputHash || report.renderModelHash !== session.renderModelHash || report.nativeHash !== session.nativeHash || report.seed !== session.seed) throw new Error(`Frozen review binding mismatch: ${id}`);
  if (session.referenceReviewProtocol && (report.identity.referenceAudit?.protocol !== session.referenceReviewProtocol || JSON.stringify(report.rules) !== JSON.stringify(session.ratingRules))) throw new Error(`Frozen identity protocol or rules mismatch: ${id}`);
  const body = report.standardBody;
  const temporary = body.scope === 'temporary_specialty';
  const bodyEvidence = {report:url+'iteration-review.json',image:url+body.evidence.image};
  output.characters[id] = {
    inputHash:report.inputHash, renderModelHash:report.renderModelHash,
    integrationScore:report.integration.minimum, identityScore:report.identity.score, accepted:report.accepted,
    scoredCaseCount:report.integration.reviewed, plannedCaseCount:report.integration.planned,
    standardBody:{integrationScore:temporary ? null : body.score,accepted:body.accepted,...bodyEvidence},
    ...(temporary ? {rubric:report.rubric, bodySpecialty:{score:body.score,...bodyEvidence}} : {}),
    report:url+'iteration-review.json', reviewScope:report.assessmentScope,
  };
  for (const entry of report.integration.cases) {
    const image = url + entry.evidence.image;
    output.cases[entry.id] = {integrationScore:entry.score,reason:entry.reason,evidence:image,nativeEvidence:image};
  }
}
await fs.writeFile(path.join(frozen, 'reviews.json'), JSON.stringify(output,null,2)+'\n');
await indexRounds(publicRoot);
console.log(JSON.stringify({round, roles:Object.keys(output.characters).length, reviewed:Object.keys(output.cases).length}));

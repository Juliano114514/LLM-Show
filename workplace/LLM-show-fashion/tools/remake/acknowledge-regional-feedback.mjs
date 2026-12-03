import path from 'node:path';
import {json, root, writeStable} from './regional-round.mjs';
import {validateSignedRegionalV2Review, v2Paths} from './sign-regional-v2.mjs';

const [version, role, author, confirmation] = process.argv.slice(2);
if (!/^[a-z]+$/.test(role ?? '') || confirmation !== '--read-feedback') {
  throw new Error('作者读完评分和返修意见后执行：acknowledge-regional-feedback.mjs <Rxx> <角色> <作者> --read-feedback');
}
const {round, scoring} = v2Paths(version);
const [policy, lock] = await Promise.all([
  json(path.join(root, 'ai-workspace/state/iteration-limit.json')),
  json(path.join(scoring, 'author-lock.json')),
]);
const locked = lock.roles.find(entry => entry.role === role);
if (round < policy.minReviewRound || round > policy.maxReviewRound || lock.round !== round
  || !locked?.author || locked.author !== author || policy.authorAgents?.[role] !== author) {
  throw new Error('签收人与冻结的角色作者不符');
}
const {context, report, reportSha256, feedbackSha256} = await validateSignedRegionalV2Review(version, role);
if (report.inputHash !== locked.inputHash || report.evaluation.verdict === 'pending') {
  throw new Error('评审待补证或评审对象与冻结交稿不符');
}
const directory = context.directory;
const destination = path.join(directory, 'feedback-received.json');
const existing = await json(destination).catch(error => {
  if (error.code !== 'ENOENT') throw error;
});
const receipt = {
  role, round, status:'received', author, reportSha256, feedbackSha256,
  scores:Object.fromEntries(Object.entries(report.evaluation.scores).map(([key, value]) => [key, value.total])),
  findingIds:report.evaluation.findings.map(item => item.id),
  receivedAt:existing?.receivedAt ?? new Date().toISOString(),
};
await writeStable(destination, receipt);
console.log(JSON.stringify({version, role, author, reportSha256, findings:receipt.findingIds.length}));

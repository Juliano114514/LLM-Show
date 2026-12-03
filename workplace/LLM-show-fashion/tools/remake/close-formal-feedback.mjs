import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {regionalProtocol} from '../../../frontend/fashion/src/regional-review-contract.mjs';
import {protocol as v2Protocol, rulesVersion as v2Rules} from './sign-regional-v2.mjs';

const root = fileURLToPath(new URL('../..', import.meta.url));
const sha = data => crypto.createHash('sha256').update(data).digest('hex');
const read = file => fs.readFile(path.join(root, file));
const json = async file => JSON.parse(await read(file));
const version = process.argv[2];
if (!/^R(?:1[5-9]|2[0-9]|3[0-5])$/.test(version ?? '')) throw new Error('Specify a completed round R15–R35');
const round = Number(version.slice(1)) + 60;
const directory = `results/${version}`;
const policy = await json('ai-workspace/state/iteration-limit.json');
if (policy.completedRound !== round || round > policy.maxReviewRound) {
  throw new Error('The whole prior round must be complete first');
}
const nextRound = round < policy.maxReviewRound ? round + 1 : null;

const human = round === 75 ? await json(policy.baseline) : null;
const source = human ? await read(human.source) : null;
if (human && (human.round !== round || sha(source) !== human.sha256)) {
  throw new Error('The R15 human feedback differs from the registered source');
}
const manifest = await json(`${directory}/manifest.json`);
const v2 = manifest.protocol === v2Protocol;
if (round >= 86 && (!v2 || manifest.rulesVersion !== v2Rules)) throw new Error('R26 onward requires a signed v2 round');
const regional = manifest.protocol === regionalProtocol || v2;
const roundHuman = manifest.status === 'human-scored' ? manifest.humanAssessment : null;
if (roundHuman && (manifest.scoreBasis !== 'human' || roundHuman.source !== `${directory}/scoring/human-assessment.json`
  || sha(await read(roundHuman.source)) !== roundHuman.sha256)) {
  throw new Error('The human assessment differs from the published source');
}
const scoreKeys = ['M1','M2','M3','F1','HC','HX','referenceFidelity','standardBody'];
const authors = [];
for (const id of policy.roleIds) {
  const receiptBytes = await read(`${directory}/${id}/feedback-received.json`);
  const receipt = JSON.parse(receiptBytes);
  let reportSha256;
  let feedbackSha256;
  let scores;
  let findingIds;
  if (human) {
    reportSha256 = human.sha256;
    feedbackSha256 = human.sha256;
    scores = human.characters[id];
    findingIds = [];
  } else if (roundHuman) {
    const [reportBytes, feedbackBytes] = await Promise.all([
      read(`${directory}/${id}/human-review.json`), read(`${directory}/${id}/human-feedback.md`),
    ]);
    const report = JSON.parse(reportBytes);
    if (report.reportStatus !== 'human-recorded' || report.basis !== 'human' || report.round !== round || report.role !== id
      || report.inputHash !== manifest.characters[id]?.inputHash || report.sourceSha256 !== roundHuman.sha256
      || !report.illustrations.length || !report.findings.length) {
      throw new Error(`Human assessment does not match the round: ${id}`);
    }
    for (const illustration of report.illustrations) {
      if (!illustration.file.startsWith(`${directory}/scoring/human-`) || sha(await read(illustration.file)) !== illustration.sha256)
        throw new Error(`Human annotation does not match: ${id}`);
    }
    reportSha256 = sha(reportBytes);
    feedbackSha256 = sha(feedbackBytes);
    scores = report.scores;
    findingIds = report.findings.map(item => item.id);
  } else if (regional) {
    const [reportBytes, feedbackBytes] = await Promise.all([
      read(`${directory}/${id}/review.json`), read(`${directory}/${id}/feedback.md`),
    ]);
    const report = JSON.parse(reportBytes);
    const published = manifest.characters[id];
    reportSha256 = sha(reportBytes);
    feedbackSha256 = sha(feedbackBytes);
    if (report.schema !== manifest.protocol || report.status !== 'signed' || report.round !== round || report.role !== id
      || report.judge !== manifest.judge || report.inputHash !== published?.inputHash
      || reportSha256 !== published.reportSha256 || feedbackSha256 !== published.feedbackSha256) {
      throw new Error(`Feedback differs from the signed regional report: ${id}`);
    }
    scores = v2 ? Object.fromEntries(Object.entries(report.evaluation.scores).map(([key, value])=>[key,value.total]))
      : Object.fromEntries(['integration','fidelity','humanStructure'].map(key=>[key,report.scores[key].total]));
    findingIds = (v2 ? report.evaluation.findings : report.findings).map(item=>item.id);
  } else {
    const [reportBytes, feedbackBytes] = await Promise.all([
      read(`${directory}/${id}/review.json`), read(`${directory}/${id}/feedback.md`),
    ]);
    const report = JSON.parse(reportBytes);
    if (report.reportStatus !== 'signed' || report.round !== round || report.role !== id
      || report.judge !== manifest.judge || report.inputHash !== manifest.characters[id]?.inputHash) {
      throw new Error(`Unsigned or mismatched report: ${id}`);
    }
    reportSha256 = sha(reportBytes);
    feedbackSha256 = sha(feedbackBytes);
    scores = Object.fromEntries(scoreKeys.map(key => [key,
      (report.scores.integration[key] ?? report.scores[key]).score,
    ]));
    findingIds = report.findings.map(item => item.id);
  }
  if (receipt.role !== id || receipt.round !== round || receipt.status !== 'received'
    || receipt.author !== (v2 ? policy.authorAgents?.[id] : `/root/fashion_${id}`) || receipt.reportSha256 !== reportSha256
    || receipt.feedbackSha256 !== feedbackSha256 || !scores
    || Object.keys(receipt.scores ?? {}).length !== Object.keys(scores).length
    || Object.entries(scores).some(([key, value]) => receipt.scores[key] !== value)
    || JSON.stringify(receipt.findingIds) !== JSON.stringify(findingIds)) {
    throw new Error(`Full feedback acknowledgement is missing or incomplete: ${id}`);
  }
  authors.push({role: id, author: receipt.author, reportSha256, feedbackSha256,
    receiptSha256: sha(receiptBytes), findings: findingIds.length});
}

const file = path.join(root, directory, 'scoring/feedback-delivery.json');
let existing;
try { existing = JSON.parse(await fs.readFile(file, 'utf8')); }
catch (error) { if (error.code !== 'ENOENT') throw error; }
const release = {version, round, nextRound, verified: authors.length,
  ...(human ? {basis:'human', humanBaselineSha256:sha(await read(policy.baseline))}
    : roundHuman ? {basis:'human', humanBaselineSha256:roundHuman.sha256} : {basis:'independent-judge'}),
  authors};
if (existing) {
  const {verifiedAt, ...stored} = existing;
  if (!verifiedAt || JSON.stringify(stored) !== JSON.stringify(release)) throw new Error('Release record differs from the signed inputs');
} else {
  await fs.writeFile(file, JSON.stringify({...release, verifiedAt:new Date().toISOString()}, null, 2) + '\n', {flag:'wx'});
}
console.log(JSON.stringify({version, nextRound, verified: authors.length, basis: release.basis}));

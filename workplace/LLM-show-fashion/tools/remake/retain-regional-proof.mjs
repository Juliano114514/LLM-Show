import fs from 'node:fs/promises';
import path from 'node:path';
import {sha, writeStable, versionPaths} from './regional-round.mjs';
import {regionalProtocol, regionalRules, integrationCriteria} from '../../../frontend/fashion/src/regional-review-contract.mjs';

const [version, id, download] = process.argv.slice(2);
if (!/^[a-z]+$/.test(id ?? '') || !download) throw new Error('输入 R23–R35、角色和内置浏览器下载文件');
const {round, result, frozen} = versionPaths(version);
const [downloadBytes, planBytes, sampleBytes] = await Promise.all([
  fs.readFile(download), fs.readFile(path.join(frozen, 'regional/plan.json')), fs.readFile(path.join(result, 'sample.json')),
]);
const proof = JSON.parse(downloadBytes);
const plan = JSON.parse(planBytes);
const role = plan.roles.find(entry=>entry.id === id);
if (!role || proof.schema !== regionalProtocol || proof.rulesVersion !== regionalRules || proof.role !== id
  || proof.round !== round || proof.planSha256 !== sha(planBytes) || proof.seed !== plan.seed
  || proof.sampleSha256 !== sha(sampleBytes) || proof.inputHash !== role.inputHash) throw new Error('浏览器图证与冻结轮次、角色或抽样不一致');
const ids = [...integrationCriteria.map(([key])=>key), ...role.references.map(ref=>ref.id), 'structure', 'anatomy-parts', 'revision', ...(plan.extraBoards ?? [])];
if (proof.boards.length !== ids.length || ids.some(key=>proof.boards.filter(board=>board.id === key).length !== 1)) {
  throw new Error('浏览器图证缺少区域、参考或人体图');
}
const browser = path.join(result, id, 'browser');
const boards = [];
for (const key of ids) {
  const board = proof.boards.find(entry=>entry.id === key);
  const png = Buffer.from(board.png, 'base64');
  if (png.length < 1000 || png.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a'
    || png.readUInt32BE(16) !== board.width || png.readUInt32BE(20) !== board.height) throw new Error('PNG 图证不完整 ' + key);
  const file = key + '.png';
  await writeStable(path.join(browser, file), png);
  boards.push({id:key, file, label:board.label, width:board.width, height:board.height, sha256:sha(png)});
}
const evidence = {
  schema:regionalProtocol, rulesVersion:regionalRules, round, role:id, inputHash:role.inputHash, seed:plan.seed,
  planSha256:sha(planBytes), sampleSha256:proof.sampleSha256, exportSha256:sha(downloadBytes),
  nativeContexts:plan.nats.map(look=>({id:look.id, pose:look.pose, parts:look.parts})),
  page:'http://127.0.0.1:6187/regional-review.html?round=' + round + '&character=' + id,
  capture:'/root', boards, references:role.references.map(({id, source, sha256})=>({id, source, sha256})),
  ...(plan.assessmentRules ? {assessmentRules:plan.assessmentRules,
    actualAssembly:{avatar:role.avatarFits, clothing:role.garmentFits}} : {}),
};
await writeStable(path.join(browser, 'evidence.json'), evidence);
console.log(JSON.stringify({version, role:id, boards:boards.length, references:role.references.length}));

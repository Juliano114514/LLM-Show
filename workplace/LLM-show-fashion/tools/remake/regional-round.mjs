import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {regionalFirstRound, regionalProtocol, regionalRules} from '../../../frontend/fashion/src/regional-review-contract.mjs';

export const root = fileURLToPath(new URL('../..', import.meta.url));
export const runtime = path.join(root, 'ai-workspace/runtime');
export const judge = '/root/fashion_judge';
export const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
export const json = async file => JSON.parse(await fs.readFile(file, 'utf8'));
export const jsonBytes = data => Buffer.from(JSON.stringify(data, null, 2) + '\n');

export async function writeStable(file, data) {
  const bytes = Buffer.isBuffer(data) ? data : jsonBytes(data);
  await fs.mkdir(path.dirname(file), {recursive:true});
  try { await fs.writeFile(file, bytes, {flag:'wx'}); }
  catch (error) {
    if (error.code !== 'EEXIST' || !bytes.equals(await fs.readFile(file))) throw error;
  }
}

export function versionPaths(version) {
  if (!/^R(?:2[3-9]|3[0-5])$/.test(version ?? '')) throw new Error('输入 R23–R35');
  const round = Number(version.slice(1)) + 60;
  const result = path.join(root, 'results', version);
  const scoring = path.join(result, 'scoring');
  const frozen = path.join(runtime, 'review-rounds', 'round-' + round);
  return {version, round, result, scoring, frozen,
    drawFile:path.join(root, 'results/archived/rounds/sessions', 'round-' + round + '.json')};
}

export function validateNativeSample(sample, draw, lock) {
  const nativeLooks = draw.contexts.map(row=>JSON.stringify(Object.entries(row.sources)
    .filter(([slot])=>!slot.startsWith('body.')).map(([slot, source])=>[slot, source.id])));
  if (sample.schema !== regionalProtocol || sample.rulesVersion !== regionalRules || sample.judge !== judge
    || sample.status !== 'native-signed' || sample.seedCount !== 1 || !/^[a-f0-9]{48}$/.test(sample.seed)
    || sample.round !== draw.round || sample.seed !== draw.seed || sample.nativeHash !== draw.nativeHash || sample.nativeHash !== lock.nativeHash
    || sample.catalogSha256 !== lock.catalogSha256 || sample.roster.length !== 13
    || sample.roster.some((id, i) => id !== lock.roles[i]?.role)
    || draw.contexts.length !== 5 || new Set(draw.contexts.map(row => row.id)).size !== 5 || new Set(nativeLooks).size !== 5
    || JSON.stringify(sample.contexts) !== JSON.stringify(draw.contexts.map(row => ({
      id:row.id, selection:row.selection, sources:row.sources, calibration:100
    })))) throw new Error('五套原生、签发人与冻结输入不一致');
}

async function main() {
  const [action, version, confirmation] = process.argv.slice(2);
  const {round, result, scoring, drawFile} = versionPaths(version);
  const policy = await json(path.join(root, 'ai-workspace/state/iteration-limit.json'));
  if (policy.completedRound !== round - 1 || round < policy.minReviewRound || round > policy.maxReviewRound) throw new Error('上一轮未结案或本轮未授权');
  const seedFile = path.join(scoring, 'regional-seed.json');
  // v2 draws the native only sample before the author files are closed.
  if (round >= 86 && action === 'draw') {
    if (confirmation !== '--authorized-draw') throw new Error('由独立评委执行本轮单次抽样');
    await fs.mkdir(scoring, {recursive:true});
    try {
      const handle = await fs.open(seedFile, 'wx');
      try {
        await handle.writeFile(jsonBytes({round, seed:crypto.randomBytes(24).toString('hex'), judge, seedCount:1}));
        await handle.sync();
      } finally { await handle.close(); }
    } catch (error) { if (error.code !== 'EEXIST') throw error; }
    const retained = await json(seedFile);
    if (retained.round !== round || retained.judge !== judge || retained.seedCount !== 1 || !/^[a-f0-9]{48}$/.test(retained.seed))
      throw new Error('已留存的单次种子记录无效');
    try { await fs.access(drawFile); }
    catch (error) {
      if (error.code !== 'ENOENT') throw error;
      execFileSync(process.execPath, [path.join(root, 'tools/remake/select-mix-round.mjs'),
        '--formal', '--regional', '--round=' + round, '--seed=' + retained.seed, '--retain-only'], {cwd:root, stdio:'inherit'});
    }
    const draw = await json(drawFile);
    if (draw.seed !== retained.seed || draw.contexts.length !== 5 || draw.formalSampling?.protocol !== regionalProtocol)
      throw new Error('保留的抽样与本轮单次 seed 不一致');
    console.log(JSON.stringify({round, seed:draw.seed, contexts:draw.contexts.length, diversity:draw.contextPolicy.diversity}));
    return;
  }
  const lockBytes = await fs.readFile(path.join(scoring, 'author-lock.json'));
  const lock = JSON.parse(lockBytes);
  const liveCatalog = await fs.readFile(path.join(runtime, 'catalog.json'));
  if (lock.round !== round || lock.roles.length !== 13 || sha(liveCatalog) !== lock.catalogSha256) {
    throw new Error('稿件已偏离全员冻结');
  }
  if (action === 'draw') {
    if (round === regionalFirstRound) throw new Error('R23 沿用已经抽出的全部五套，不重抽');
    if (confirmation !== '--authorized-draw') throw new Error('由独立评委执行本轮单次抽样');
    let retained;
    try { retained = await json(seedFile); }
    catch (error) {
      if (error.code !== 'ENOENT') throw error;
      const handle = await fs.open(seedFile, 'wx');
      try {
        retained = {round, seed:crypto.randomBytes(24).toString('hex'), judge,
          seedCount:1, authorLockSha256:sha(lockBytes)};
        await handle.writeFile(jsonBytes(retained));
        await handle.sync();
      } finally { await handle.close(); }
    }
    if (retained.round !== round || retained.authorLockSha256 !== sha(lockBytes)) throw new Error('seed 的作者冻结不一致');
    try { await fs.access(drawFile); }
    catch (error) {
      if (error.code !== 'ENOENT') throw error;
      execFileSync(process.execPath, [path.join(root, 'tools/remake/select-mix-round.mjs'),
        '--formal', '--regional', '--round=' + round, '--seed=' + retained.seed, '--retain-only'], {cwd:root, stdio:'inherit'});
    }
    const draw = await json(drawFile);
    if (draw.seed !== retained.seed || draw.contexts.length !== 5 || draw.formalSampling?.protocol !== regionalProtocol) {
      throw new Error('保留的抽样与本轮单次 seed 不一致');
    }
    console.log(JSON.stringify({round, seed:draw.seed, contexts:draw.contexts.map(c => [c.id, c.sources.body.id, c.sources.top.id, c.sources.bottom.id])}));
    return;
  }
  if (action !== 'sign' || confirmation !== '--seen-native') throw new Error('评委实际阅图后执行 sign R23–R35 --seen-native');
  const drawBytes = await fs.readFile(round === regionalFirstRound ? path.join(scoring, 'native-draw.json') : drawFile);
  const draw = JSON.parse(drawBytes);
  if (round !== regionalFirstRound) {
    const retained = await json(seedFile);
    const matchesAuthority = round < 86 ? retained.authorLockSha256 === sha(lockBytes)
      : retained.judge === judge && retained.seedCount === 1;
    if (retained.round !== round || retained.seed !== draw.seed || !matchesAuthority) throw new Error('缺少本轮唯一抽样');
  }
  const evidence = await Promise.all(['native-calibration.png', 'native-accessories.png'].map(async file => ({
    file:'scoring/' + file, sha256:sha(await fs.readFile(path.join(scoring, file))), openedByJudge:true,
  })));
  const sample = {
    schema:regionalProtocol, rulesVersion:regionalRules, status:'native-signed', judge, round, displayRound:version,
    seed:draw.seed, seedCount:1, nativeHash:draw.nativeHash, sampledSessionSha256:sha(drawBytes),
    catalogSha256:lock.catalogSha256, authorLockSha256:sha(lockBytes), roster:lock.roles.map(row => row.role),
    contexts:draw.contexts.map(row => ({id:row.id, selection:row.selection, sources:row.sources, calibration:100})),
    nativeEvidence:evidence,
    ...(round === regionalFirstRound ? {transition:'Uses all five original R23 contexts from the retained seed.'} : {}),
  };
  validateNativeSample(sample, draw, lock);
  await writeStable(path.join(result, 'sample.json'), sample);
  await writeStable(path.join(scoring, 'native-draw.json'), drawBytes);
  console.log(JSON.stringify({round, seed:draw.seed, sampleSha256:sha(jsonBytes(sample)), contexts:sample.contexts.map(c=>c.id)}));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();

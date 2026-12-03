import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));
const [downloadPath] = process.argv.slice(2);
if (!downloadPath) throw new Error('Specify the actual browser capture download');
const limit = JSON.parse(await fs.readFile(path.join(root, 'ai-workspace/state/iteration-limit.json')));
if ((await fs.stat(downloadPath)).size > 40 * 1024 * 1024) throw new Error('Capture bundle exceeds 40 MiB');
const captures = JSON.parse(await fs.readFile(downloadPath));
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
const viewerSha256 = sha(await fs.readFile(path.join(root, '../frontend/fashion/src/browser-audit.mjs')));
const viewerPageSha256 = sha(await fs.readFile(path.join(root, '../frontend/fashion/browser-audit.html')));
const assets = [];

for (const capture of captures) {
  const view = new URL(capture.url);
  const round = Number(view.searchParams.get('round'));
  const role = view.searchParams.get('character');
  const stage = view.searchParams.get('stage');
  if (view.origin !== 'http://127.0.0.1:6187' || view.pathname !== '/browser-audit.html' || !limit.roleIds.includes(role) || !Number.isInteger(round) || round < limit.minReviewRound || round > limit.maxReviewRound || !/^[a-z][a-z0-9-]{0,127}$/.test(stage)) throw new Error('Unexpected browser evidence origin, role or round');
  if (!/^[a-z0-9-]{1,80}$/.test(capture.id) || !capture.id.startsWith(role + '-')) throw new Error('Invalid capture file name');
  const stageDir = path.join(root, 'ai-workspace/runtime/review-rounds/staged', `r${round}-${stage}`);
  const bytes = Buffer.from(capture.image, 'base64');
  if (bytes.length < 1000 || bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes.at(-2) !== 0xff || bytes.at(-1) !== 0xd9) throw new Error('Capture is missing a valid JPEG boundary');
  const session = await fs.readFile(path.join(stageDir, 'session.json'));
  const catalog = await fs.readFile(path.join(stageDir, 'catalog.json'));
  const character = JSON.parse(catalog).characters.find(character => character.id === role);
  if (!character?.ready) throw new Error('Evidence does not match a staged role');
  const shown = capture.state;
  if (round >= 45 && (shown?.state !== 'ready' || shown.character !== role || Number(shown.round) !== round ||
      shown.groupIndex !== view.searchParams.get('group') || (shown.focus ?? null) !== view.searchParams.get('focus') ||
      shown.inputHash !== character.inputHash || shown.sessionHash !== sha(session) || shown.catalogHash !== sha(catalog) ||
      !Array.isArray(shown.cases) || !shown.cases.length || new Set(shown.cases).size !== shown.cases.length)) {
    throw new Error('Screenshot metadata does not match the ready browser panel');
  }
  const folder = path.join(root, 'results/archived/rounds', role, `round-${round}`, 'browser-review');
  await fs.mkdir(folder, {recursive: true});
  const file = path.join(folder, capture.id + '.jpg');
  const meta = {
    source: view.href,
    browser: 'ChatGPT in-app browser',
    capture: path.basename(file),
    screenshotSha256: sha(bytes),
    inputHash: character.inputHash,
    sessionSha256: sha(session),
    catalogSha256: sha(catalog),
    viewerSha256,
    viewerPageSha256,
    artScoresGenerated: false,
    renderedCaseIds: capture.state?.cases ?? capture.state?.visible ?? [],
  };
  await fs.writeFile(file, bytes, {flag: 'wx'});
  await fs.writeFile(file + '.json', JSON.stringify(meta, null, 2) + '\n', {flag: 'wx'});
  assets.push({id: capture.id, bytes:bytes.length, sha256:meta.screenshotSha256});
}

console.log(JSON.stringify(assets));

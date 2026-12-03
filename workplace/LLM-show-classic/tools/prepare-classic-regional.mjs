import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {sharp, toPixelSvg, W, H} from './pixel-svg.mjs';
import {resolveIterationLayers} from '../../frontend/classic/src/classic-iteration-layers.mjs';
import {evidenceSchema, ruleVersion, samplingSchema, studyGroups} from '../../frontend/classic/src/regional-review-contract.mjs';
import {regionalBoxes} from './classic-regional-landmarks.mjs';

const project = fileURLToPath(new URL('../', import.meta.url));
const workspace = fileURLToPath(new URL('../../../', import.meta.url));
const results = path.join(project, 'results');
const root = '/workplace/LLM-show-classic/results';
const [round, ...roles] = process.argv.slice(2);
if (!/^R(?:1[5-9]|20)$/.test(round ?? '')) throw Error('Usage: node tools/prepare-classic-regional.mjs R16 [role …]');

const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const digest = async file => sha(await fs.readFile(file));
const read = async file => JSON.parse(await fs.readFile(file, 'utf8'));
const exists = file => fs.access(file).then(() => true, () => false);
async function write(file, data) {
  const staging = `${file}.next`;
  await fs.writeFile(staging, JSON.stringify(data, null, 2) + '\n');
  await fs.rename(staging, file);
}
const relative = (from, to) => path.relative(from, to).replaceAll('\\', '/');
const url = file => `${root}/${relative(results, file)}`;
const base = await exists(path.join(results, 'R15/_review-base')) ? 'R15/_review-base' : 'R10/_review-base';
const local = src => path.join(results, src.slice(root.length + 1).replace(/^R10\/_review-base(?=\/)/, base));
const dir = path.join(results, round);
const planFile = path.join(dir, 'regional-sampling.json');
const plan = await read(planFile);
const planSha256 = await digest(planFile);
const baseDir = path.join(results, base, 'assets-classic');
const poolFile = path.join(baseDir, 'native-review.json');
const pool = await read(poolFile);
const baseline = await read(path.join(baseDir, 'manifest.json'));
const sceneSlots = new Set(['background', 'aura', 'effect']);
const diagnosticSlots = new Set([...sceneSlots, 'back']);
const boardParts = {
  hair: ['hair'], top: ['top'], bottom: ['bottom'],
  accessories: ['back', 'headwear', 'prop'],
};
const files = new Map();
const nativeUrl = src => `${root}/${base}${src}`;
const nativeItems = pool.items.map(item => transform(item, value => value.startsWith('/assets-classic/') ? nativeUrl(value) : value));

if (plan.schema !== samplingSchema || plan.ruleVersion !== ruleVersion || plan.round !== round ||
    plan.nativeReviewSha256 !== await digest(poolFile) || plan.poolHash !== pool.poolHash ||
    plan.nativeCases.map(row => row.id).join() !== 'N1,N2,N3,N4,N5' ||
    new Set(plan.nativeCases.map(row => JSON.stringify(row.nativeSelection))).size !== 5 ||
    roles.some(role => !plan.characters.includes(role))) throw Error('轮次、角色名单或五套原生与冻结抽样不符');

const eligible = new Set(pool.completenessPolicy.rows.filter(row => row.eligible).map(row => [row.top, row.bottom, row.legs].join()));
const manifest = {slots: baseline.slots, characters: [], items: nativeItems};
const nativeByID = new Map(nativeItems.map(item => [item.id, item]));
const assembler = {};
for (const name of ['classic-layers.mjs', 'classic-iteration-layers.mjs', 'classic-compatibility.mjs']) {
  assembler[name] = await digest(fileURLToPath(new URL(`../../frontend/classic/src/${name}`, import.meta.url)));
}
assembler['classic-regional-landmarks.mjs'] = await digest(fileURLToPath(new URL('./classic-regional-landmarks.mjs', import.meta.url)));

function transform(value, replace) {
  if (typeof value === 'string') return replace(value);
  if (Array.isArray(value)) return value.map(entry => transform(entry, replace));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, transform(entry, replace)]));
  return value;
}

async function layerBytes(layer) {
  if (!layer.src?.startsWith(root + '/')) throw Error(`无效图层路径 ${layer.src}`);
  if (!files.has(layer.src)) files.set(layer.src, fs.readFile(local(layer.src)));
  const content = await files.get(layer.src);
  if (layer.artworkHash && sha(content) !== layer.artworkHash) throw Error(`实际图层已变化 ${layer.src}`);
  return {input: content};
}

async function composite(layers) {
  const inputs = await Promise.all(layers.map(layerBytes));
  const canvas = sharp({create: {width: W, height: H, channels: 4, background: '#0000'}});
  return (inputs.length ? canvas.composite(inputs) : canvas).png().toBuffer();
}

async function storeImage(folder, name, bytes, metadata = {}) {
  const file = path.join(folder, `${name}.png`);
  await fs.writeFile(file, bytes);
  return {src: url(file), sha256: sha(bytes), ...metadata};
}

async function makeBoards(folder, layers, landmarks, singleLayers = {}) {
  await fs.mkdir(folder, {recursive: true});
  const diagnostic = layers.filter(layer => !diagnosticSlots.has(layer.slot));
  const clean = await composite(diagnostic);
  const boards = {
    overall: [await storeImage(folder, 'overall', await composite(layers), {layers})],
    clean: [await storeImage(folder, 'clean', clean, {layers: diagnostic})],
  };
  for (const [id, slots] of Object.entries(boardParts)) {
    const isolated = singleLayers[id] ?? layers.filter(layer => slots.includes(layer.slot));
    boards[id] = [await storeImage(folder, id, await composite(isolated), {layers: isolated})];
  }
  for (const [id, boxes] of Object.entries(landmarks)) {
    boards[id] = [];
    for (const [index, crop] of boxes.entries()) {
      const [left, top, width, height] = crop;
      const pixels = await sharp(clean).extract({left, top, width, height}).png().toBuffer();
      boards[id].push(await storeImage(folder, `${id}-${index + 1}`, pixels,
        {crop, width, height, layersFrom: 'clean'}));
    }
  }
  return boards;
}

const nativeEvidenceFile = path.join(dir, 'regional-native.json');
if (!await exists(nativeEvidenceFile)) {
  const cases = [];
  for (const {id, nativeSelection: selection} of plan.nativeCases) {
    if (!eligible.has([selection.top, selection.bottom, selection.legs].join()) ||
        Object.entries(selection).some(([slot, item]) => nativeByID.get(item)?.slot !== slot)) throw Error(`${id} 原生部件或接合有误`);
    const layers = resolveIterationLayers(manifest, selection);
    if (layers.some(layer => layer.generatedInterface)) throw Error(`${id} 使用了 AI 补片`);
    const ownBottom = nativeByID.get(selection.bottom);
    const boards = await makeBoards(path.join(dir, 'regional-native', id), layers, regionalBoxes({selection}),
      {bottom: [{...ownBottom.nativePartition.visibleBottom, itemId: ownBottom.id, z: ownBottom.z}]});
    cases.push({id, selection, names: Object.fromEntries(Object.entries(selection).map(([slot, item]) => [slot, nativeByID.get(item).name])), boards});
  }
  const samples = pool.bodyCorpus.samples.filter(sample => ['01', '04', '09', '14', '18'].includes(sample.id));
  for (const sample of samples) await layerBytes({src: nativeUrl(sample.src), artworkHash: sample.imageHash});
  await write(nativeEvidenceFile, {
    round, seed: plan.seed, planSha256, assembler, cases,
    bodySamples: samples.map(({id, src, label, imageHash, source}) => ({id, title: label, src: nativeUrl(src), sha256: imageHash, source})),
  });
}
const nativeEvidence = await read(nativeEvidenceFile);
if (nativeEvidence.planSha256 !== planSha256 || JSON.stringify(nativeEvidence.assembler) !== JSON.stringify(assembler)) {
  throw Error(`${round} 原生证据与冻结抽样或装配器不符`);
}
const nativeSha256 = await digest(nativeEvidenceFile);

function referenceRole(file) {
  if (file === 'standard.jpg') return ['portrait', '标准立绘'];
  if (file === 'a-pose.png') return ['turnaround', 'A-Pose 三视图'];
  if (file === 'body-standard.png') return ['bodyReference', '标准人体参考'];
  const study = studyGroups[path.basename(file).slice(0, 2)];
  if (file.startsWith('drawing-study/') && study) return [study, path.basename(file, path.extname(file))];
  return [null, file];
}

async function freezeReferences(role) {
  const referenceRoot = path.join(workspace, 'ai-reference', role);
  const entries = await fs.readdir(referenceRoot, {recursive: true, withFileTypes: true});
  const media = entries.filter(entry => entry.isFile() && /\.(jpg|jpeg|png|webp)$/i.test(entry.name));
  const refs = [];
  for (const entry of media) {
    const original = path.join(entry.parentPath ?? entry.path, entry.name);
    const name = relative(referenceRoot, original);
    const bytes = await fs.readFile(original);
    const sha256 = sha(bytes);
    const [group, title] = referenceRole(name);
    const id = ['portrait', 'turnaround', 'bodyReference'].includes(group) ? group : name.replace(/\.[^.]+$/, '').replaceAll('/', '--');
    const snapshot = path.join(results, 'R15/_regional-references', role, sha256, entry.name);
    await fs.mkdir(path.dirname(snapshot), {recursive: true});
    if (await exists(snapshot)) {
      if (await digest(snapshot) !== sha256) throw Error(`${name} 冻结参考内容不符`);
    } else {
      await fs.writeFile(snapshot, bytes, {flag: 'wx'});
    }
    refs.push({id, group, title, sha256, src: url(snapshot), original: relative(workspace, original), alternate: name.startsWith('variants/')});
  }
  const groups = ['portrait', 'turnaround', 'bodyReference', ...Object.values(studyGroups)];
  if (groups.some(group => !refs.some(reference => reference.group === group))) throw Error(`${role} 缺少一类必审参考图`);
  return refs.sort((a, b) => (groups.indexOf(a.group) < 0 ? 99 : groups.indexOf(a.group))
    - (groups.indexOf(b.group) < 0 ? 99 : groups.indexOf(b.group)) || a.original.localeCompare(b.original));
}

async function freezeRole(role, folder) {
  const file = path.join(folder, 'frozen.json');
  if (await exists(file)) return read(file);
  if (round === 'R15') throw Error(`${role} 缺少 R15 冻结稿`);
  const prior = `R${Number(round.slice(1)) - 1}`;
  const source = path.join(results, prior, role);
  const src = path.join(folder, 'src');
  const previous = await read(path.join(source, 'frozen.json'));
  const note = path.join(folder, 'changes.md');
  const derived = new Set(['character.png', 'scene.png']);
  const inherited = await fs.readdir(path.join(source, 'src'));
  const edited = [];
  for (const name of await fs.readdir(src)) {
    if (!name.endsWith('.png') || derived.has(name)) continue;
    if (!inherited.includes(name)) throw Error(`${role}/${name} 不对应既有角色部件`);
    if (await digest(path.join(src, name)) !== await digest(path.join(source, 'src', name))) edited.push(name);
  }
  if (!edited.length) throw Error(`${role} 未交修改层`);
  const authorNoteHash = await digest(note);
  const receipt = round === 'R16' ? null : await read(path.join(folder, 'author-review-receipt.json'));
  if (round !== 'R16') {
    const priorReview = path.join(source, 'regional/review.json');
    const [review, previousRound] = await Promise.all([read(priorReview), read(path.join(results, prior, 'version.json'))]);
    const issued = previousRound.characters.find(row => row.role === role);
    if (!previousRound.complete || issued?.reviewSha256 !== await digest(priorReview) ||
        receipt?.reviewSha256 !== issued.reviewSha256 || receipt.author !== `/root/${role}` ||
        receipt.previousRound !== prior || receipt.round !== round || receipt.confirmedFullReport !== true ||
        !Number.isFinite(Date.parse(receipt.receivedAt)) || Date.parse(receipt.receivedAt) < Date.parse(review.reviewedAt)) {
      throw Error(`${role} 尚未确认收到上一轮完整评语`);
    }
  }
  const priorPrefix = url(path.join(source, 'src')) + '/';
  const nextPrefix = url(src) + '/';
  const rebase = value => value.startsWith(priorPrefix) ? value.replace(priorPrefix, nextPrefix) : value;
  const artwork = {};
  for (const name of inherited) {
    if (!await exists(path.join(src, name))) await fs.copyFile(path.join(source, 'src', name), path.join(src, name));
    if (name.endsWith('.png') && !derived.has(name)) {
      const bytes = await fs.readFile(path.join(src, name));
      artwork[name] = sha(bytes);
      if (edited.includes(name)) {
        const {width, height, format} = await sharp(bytes).metadata();
        if (width !== W || height !== H || format !== 'png') throw Error(`${role}/${name} 不是 140×226 PNG`);
        await fs.writeFile(path.join(src, name.replace(/\.png$/, '.svg')), await toPixelSvg(bytes));
      }
    }
  }
  const refresh = value => {
    if (Array.isArray(value)) return value.map(refresh);
    if (!value || typeof value !== 'object') return typeof value === 'string' ? rebase(value) : value;
    const output = Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, refresh(entry)]));
    if (value.src?.startsWith(priorPrefix) && Object.hasOwn(artwork, path.basename(value.src))) {
      output.artworkHash = artwork[path.basename(value.src)];
    }
    return output;
  };
  const body = refresh(previous.body);
  const items = refresh(previous.items);
  const character = refresh(previous.character);
  const fullLayers = resolveIterationLayers({...manifest, characters: [character], items: [...items, ...nativeItems]}, character.preset);
  const complete = await composite(fullLayers.filter(layer => !sceneSlots.has(layer.slot)));
  const completeHash = sha(complete);
  const bodyHash = body.artworkHash;
  if (completeHash === previous.completeHash && bodyHash === previous.bodyHash) throw Error(`${role} 的全套和人体都与上一版相同`);
  await fs.writeFile(path.join(src, 'character.png'), complete);
  await fs.writeFile(path.join(src, 'character.svg'), await toPixelSvg(complete));
  await fs.writeFile(path.join(src, 'scene.png'), await composite(fullLayers));
  const snapshot = {
    schema: 'classic-regional-artwork-v1', round, prior, role, name: previous.name, frozenAt: new Date().toISOString(),
    author: {agent: `/root/${role}`, model: 'gpt-6.1-sol', reasoning: 'high', fast: false},
    authorNoteHash, authorReviewReceipt: receipt, edited,
    completeHash, bodyHash, previousCompleteHash: previous.completeHash, previousBodyHash: previous.bodyHash,
    character, body, items, fullLayers, artwork,
  };
  await write(file, snapshot);
  return snapshot;
}

async function freezeEvidence(role) {
  const folder = path.join(dir, role);
  const out = path.join(folder, 'regional');
  const evidenceFile = path.join(out, 'evidence.json');
  if (await exists(evidenceFile)) {
    const existing = await read(evidenceFile);
    if (existing.planSha256 !== planSha256 || existing.nativeSha256 !== nativeSha256 ||
        existing.artworkSha256 !== await digest(path.join(folder, 'frozen.json'))) throw Error(`${role} 冻结证据已有且不同`);
    return;
  }
  const art = await freezeRole(role, folder);
  if (art.role !== role || art.round !== round) throw Error(`${role} 与冻结稿身份不符`);
  const characterFile = path.join(folder, 'src/character.png');
  if (art.completeHash !== await digest(characterFile)) throw Error(`${role} 成品文件哈希不符`);
  const [boards, references, body] = await Promise.all([
    makeBoards(path.join(out, 'boards'), art.fullLayers, regionalBoxes({role})),
    freezeReferences(role),
    layerBytes(art.body),
  ]);
  const structure = [{id: 'body', title: '独立人体', src: art.body.src, sha256: sha(body.input)}];
  const construction = [];
  const visibleLayers = art.fullLayers.filter(layer => !diagnosticSlots.has(layer.slot));
  const constructionSteps = [
    ['legs', '鞋腿', ['legs']], ['bottom', '下装', ['legs', 'bottom']],
    ['top', '上装', ['legs', 'bottom', 'top']], ['accessories', '头脸、发片、配饰', null],
  ];
  for (const [id, title, slots] of constructionSteps) {
    const layers = slots ? visibleLayers.filter(layer => slots.includes(layer.slot)) : visibleLayers;
    construction.push({id: `construction-${id}`, title, ...await storeImage(path.join(out, 'boards'), `construction-${id}`, await composite(layers), {layers})});
  }
  for (const layer of art.fullLayers.filter(layer => ['legs', 'bottom', 'top', 'prop'].includes(layer.slot))) {
    structure.push({id: `layer-${layer.slot}-${layer.z}`, title: `${layer.slot} · z${layer.z}`, src: layer.src, sha256: sha((await layerBytes(layer)).input)});
  }
  await write(evidenceFile, {
    schema: evidenceSchema, ruleVersion, round, role, name: art.name, seed: plan.seed, judge: plan.judge,
    planSha256, nativeSha256, artworkSha256: await digest(path.join(folder, 'frozen.json')),
    completeHash: art.completeHash, bodyHash: art.bodyHash, assembler, boards, references, structure, construction,
    native: url(nativeEvidenceFile), plan: url(planFile), frozen: url(path.join(folder, 'frozen.json')),
  });
  console.log(`${round}/${role} ${await digest(evidenceFile)}`);
}

for (const role of roles) await freezeEvidence(role);

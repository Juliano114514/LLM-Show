import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {root, runtime, json, sha, writeStable, validateNativeSample, versionPaths} from './regional-round.mjs';
import {regionalProtocol, regionalRules, fidelityCriteria, studyGroups,
  regionalFirstRound} from '../../../frontend/fashion/src/regional-review-contract.mjs';

const {round, version, frozen, result, scoring} = versionPaths(process.argv[2]);
const sourceRoot = path.resolve(root, '../..');
const urlRoot = '/review-rounds/round-' + round;
const output = path.join(frozen, 'regional');
const [frozenBytes, sampleBytes, drawBytes, lockBytes, catalogBytes, priorCatalog, contracts, policy] = await Promise.all([
  fs.readFile(path.join(frozen, 'session.json')), fs.readFile(path.join(result, 'sample.json')),
  fs.readFile(path.join(scoring, 'native-draw.json')), fs.readFile(path.join(scoring, 'author-lock.json')),
  fs.readFile(path.join(frozen, 'catalog.json')),
  json(path.join(runtime, 'review-rounds', 'round-' + (round - 1), 'catalog.json')),
  json(path.join(root, 'ai-workspace/workspace/pose-contracts/contracts.json')),
  json(path.join(root, 'ai-workspace/state/iteration-limit.json')),
]);
const useV2 = round >= 86;
const session = JSON.parse(frozenBytes);
const sample = JSON.parse(sampleBytes);
const draw = JSON.parse(drawBytes);
const lock = JSON.parse(lockBytes);
const catalog = JSON.parse(catalogBytes);
validateNativeSample(sample, draw, lock);
if (session.round !== round || session.seed !== sample.seed || sample.sampledSessionSha256 !== sha(drawBytes)
  || JSON.stringify(session.contexts) !== JSON.stringify(draw.contexts)
  || sample.authorLockSha256 !== sha(lockBytes) || session.authorLockSha256 !== sha(lockBytes)
  || catalog.snapshot.sourceCatalogSha256 !== sample.catalogSha256 || sha(catalogBytes) !== session.catalogSnapshotHash
  || (round !== regionalFirstRound && session.formalSampleSha256 !== sha(sampleBytes))
  || contracts.nativeHash !== sample.nativeHash) throw new Error('原生、角色或评分计划冻结不一致');
const modelFile = path.join(frozen, 'review-model.mjs');
const outfitFile = path.join(frozen, 'standard-outfit.mjs');
if (sha(await fs.readFile(modelFile)) !== session.renderModelHash
  || sha(await fs.readFile(outfitFile)) !== session.standardOutfitHash) throw new Error('冻结装配器不一致');
const model = await import(pathToFileURL(modelFile));
const {withStandardOutfit} = await import(pathToFileURL(outfitFile));
catalog.reviewSession = draw;

// Centers were located on the retained R23 standard drawings. They position
// comparison windows and do not change poses, artwork, or the scoring rubric.
const standardJoints = {
  claude:[[45,94],[97,95],[47,85],[99,119],[65,203],[77,201]],
  deepseek:[[47,95],[89,93],[31,108],[109,77],[59,202],[70,208]],
  gpt:[[45,86],[89,87],[51,73],[109,71],[63,206],[76,196]],
  grok:[[48,91],[92,92],[32,95],[107,109],[65,204],[75,200]],
  qwen:[[39,105],[94,90],[33,86],[103,123],[55,202],[71,199]],
  gemini:[[53,91],[93,89],[54,71],[115,75],[64,207],[89,181]],
  glm:[[51,86],[89,86],[53,67],[64,85],[58,202],[67,202]],
  llama:[[39,74],[89,99],[52,51],[94,117],[58,203],[75,203]],
  hunyuan:[[41,84],[93,98],[51,99],[96,111],[59,201],[80,204]],
  kimi:[[47,89],[84,87],[43,112],[85,104],[59,205],[77,206]],
  minimax:[[39,70],[98,80],[19,61],[114,68],[49,191],[72,203]],
  mistral:[[45,85],[92,98],[55,90],[106,79],[59,197],[80,201]],
  seed:[[28,78],[99,83],[41,89],[112,60],[71,205],[93,200]],
};

const hashes = new Map();
async function assetHash(url) {
  if (!/^\/review-rounds\/round-\d+\/assets\/[a-z0-9_./-]+$/i.test(url) || url.includes('..')) throw new Error('非法冻结资源地址 ' + url);
  if (!hashes.has(url)) hashes.set(url, fs.readFile(path.join(runtime, url.slice(1))).then(sha));
  return await hashes.get(url);
}

const cardLayers = layers => Promise.all(layers.map(async layer => ({
  key:layer.key, url:layer.src, sha256:await assetHash(layer.src),
  ...(layer.poseBinding ? {offsets:layer.poseBinding.offsets} : {}),
})));
const bodyKeys = new Set(['body', 'face', 'features', 'hands']);
const nats = await Promise.all(draw.contexts.map(async (context, i) => {
  const pick = model.nativeSelection(catalog, i);
  const layers = model.visualLayers(catalog, pick, {});
  const pose = contracts.poses[pick.__pose];
  if (!pose || pose.targetGeometryHash !== pick.__targetGeometryHash) throw new Error('原生关节与本轮姿态不一致 ' + context.id);
  const sides = ['screenLeft', 'screenRight'];
  const points = {
    shoulder:sides.map(side => pose.anchors.upper[side].shoulder.point),
    neck:[pose.anchors.trunk.neckTop.point],
    elbow:sides.map(side => pose.anchors.upper[side].elbow.point),
    wrist:sides.map(side => pose.anchors.upper[side].anatomicalWrist.point),
    ankle:sides.map(side => pose.anchors.lower[side].ankle.point),
  };
  if (layers.some(layer => layer.ai)) throw new Error('原生样本意外混入角色部件');
  return {id:context.id, title:'原生 ' + (i+1), pose:pick.__pose, points,
    parts:Object.fromEntries(Object.entries(context.sources).filter(([key])=>!key.startsWith('body.')).map(([key, value])=>[key,value.id])),
    full:await cardLayers(layers), body:await cardLayers(layers.filter(layer=>bodyKeys.has(layer.key)))};
}));

const referenceLabels = Object.fromEntries(fidelityCriteria.map(([id, label]) => [id, label]));
async function referenceInventory(role) {
  const roleRoot = path.join(sourceRoot, 'ai-reference', role.id);
  const entries = await fs.readdir(roleRoot, {recursive:true, withFileTypes:true});
  const kinds = {'standard.jpg':'portrait', 'a-pose.png':'turnaround', 'body-standard.png':'bodyReference'};
  const primary = new Map([
    ...role.referenceSources.map(entry => [entry.source, entry.sha256]),
    [role.bodyReference.source, role.bodyReference.sha256],
    ...role.drawingStudies.map(entry => [entry.file, entry.sha256]),
  ]);
  const references = [];
  const notes = [];
  const files = entries.map(entry => ({entry, rel:path.relative(roleRoot, path.join(entry.parentPath ?? entry.path, entry.name)).replaceAll('\\','/')}))
    .filter(({entry, rel}) => entry.isFile() && !rel.startsWith('classic-design/') && /\.(png|jpe?g|webp|md)$/i.test(rel))
    .sort((a, b) => a.rel.localeCompare(b.rel));
  for (const {rel} of files) {
    if (!/^[a-z0-9_./-]+$/i.test(rel) || rel.includes('..')) throw new Error('参考路径无法冻结 ' + rel);
    const source = 'ai-reference/' + role.id + '/' + rel;
    const bytes = await fs.readFile(path.join(roleRoot, rel));
    const hash = sha(bytes);
    if (primary.has(source) && primary.get(source) !== hash) throw new Error('原有同版参考变化 ' + source);
    const relative = 'reference/' + role.id + '/' + rel;
    await writeStable(path.join(output, relative), bytes);
    const asset = {source, url:urlRoot + '/regional/' + relative, sha256:hash};
    if (rel.endsWith('.md')) { notes.push(asset); continue; }
    const group = kinds[rel] ?? studyGroups[rel.match(/^drawing-study\/(0[1-4])-/)?.[1]] ?? 'supplemental';
    references.push({...asset, id:'ref-' + rel.toLowerCase().replace(/\.[^.]+$/, '').replaceAll('/', '-'),
      group, label:(referenceLabels[group] ?? '补充设定参考') + (rel.startsWith('variants/') || rel.includes('closeups') ? ' · ' + rel : '')});
  }
  if (fidelityCriteria.some(([id])=>!references.some(entry=>entry.group===id))) throw new Error('同版参考图不齐 ' + role.id);
  return {references, notes};
}

const selection = model.aiSelection(catalog);
const avatarSlots = ['face', 'features'];
const extraBoards = ['stage-1x', 'avatar-face', 'avatar-features', 'clothing-fit'];
const defaultNative = useV2 ? await (async () => {
  const bytes = await fs.readFile(path.join(root, 'ai-workspace/resources/base/female-base.svg'));
  const file = 'native-default.svg';
  await writeStable(path.join(output, file), bytes);
  return {key:'default-native', url:urlRoot + '/regional/' + file, sha256:sha(bytes)};
})() : null;

async function v2Assemblies(role) {
  const nativeSelections = draw.contexts.map((_, index) => model.nativeSelection(catalog, index));
  const poseSpecific = nativeSelections.find(pick => {
    const pose = role.compatibility?.poses?.[pick.__pose];
    return pose?.targetGeometryHash === pick.__targetGeometryHash && avatarSlots.every(slot=>pose.layers[slot]);
  });
  const native = poseSpecific ?? nativeSelections[0];
  const assemble = async (label, pick) => ({label,
    layers:await cardLayers(withStandardOutfit(model.visualLayers(catalog, pick, role), pick, role)),
  });
  const avatarFits = Object.fromEntries(await Promise.all(avatarSlots.map(async slot => {
    const aiSwap = {...selection, [slot]:native[slot]};
    const nativeSwap = {...native, [slot]:model.AI};
    const nativeSource = draw.contexts[native.__context].sources[slot];
    const compare = (base, after) => {
      const prior = new Map(base.layers.map(layer=>[layer.key, JSON.stringify(layer)]));
      const changed = after.layers.filter(layer=>prior.get(layer.key)!==JSON.stringify(layer)).map(layer=>layer.key);
      if (changed.length !== 1 || changed[0] !== slot || after.layers.length !== base.layers.length)
        throw new Error('头像单槽实装改变了邻层 ' + role.id + '/' + slot);
    };
    const [aiBefore, aiAfter, aiRestore, nativeBefore, nativeAfter, nativeRestore] = await Promise.all([
      assemble('角色原装', selection), assemble('角色换入原生', aiSwap), assemble('角色复原', selection),
      assemble('原生原装', native), assemble('原生换入角色', nativeSwap), assemble('原生复原', native),
    ]);
    compare(aiBefore, aiAfter);
    compare(nativeBefore, nativeAfter);
    return [slot, {nativeContext:draw.contexts[native.__context].id, nativeId:nativeSource.id,
      registration:poseSpecific ? '使用同姿态适配层' : '实装角色通用标准槽',
      states:[aiBefore, aiAfter, aiRestore, nativeBefore, nativeAfter, nativeRestore]}];
  })));
  const garmentFits = await Promise.all([
    assemble('本轮全套', selection),
    assemble('卸上装', {...selection, top:model.NONE}),
    assemble('加回上装', selection),
    assemble('卸下装', {...selection, bottom:model.NONE}),
    assemble('加回下装', selection),
    assemble('卸饰件和持物', {...selection, headwear:model.NONE, back:model.NONE, prop:model.NONE, fingers:model.NONE, effect:model.NONE}),
  ]);
  return {avatarFits, garmentFits};
}

const roles = await Promise.all(sample.roster.map(async id => {
  const role = catalog.characters.find(character=>character.id===id);
  if (!role?.ready || role.inputHash !== lock.roles.find(row=>row.role===id)?.inputHash) throw new Error('角色稿改变 ' + id);
  const [leftElbow, rightElbow, leftWrist, rightWrist, leftAnkle, rightAnkle] = standardJoints[id];
  const points = {shoulder:[[55,59],[82,60]], neck:[[70,53]], elbow:[leftElbow,rightElbow],
    wrist:[leftWrist,rightWrist], ankle:[leftAnkle,rightAnkle]};
  const full = withStandardOutfit(model.visualLayers(catalog, selection, role), selection, role);
  const prior = priorCatalog.characters.find(item=>item.id===id);
  const priorHash = await assetHash(prior.full);
  let priorUrl = prior.full;
  if (useV2) {
    const local = 'prior/' + id + '.svg';
    const bytes = await fs.readFile(path.join(runtime, prior.full.slice(1)));
    if (sha(bytes) !== priorHash) throw new Error('上一轮对照稿变化 ' + id);
    await writeStable(path.join(output, local), bytes);
    priorUrl = urlRoot + '/regional/' + local;
  }
  return {id, title:role.name, inputHash:role.inputHash, points,
    full:await cardLayers(full), body:await cardLayers(model.standardMannequinLayers(role)),
    anatomy:await cardLayers(model.anatomyOrder.map(key=>({key,src:role.anatomy[key]}))),
    prior:{version:'R' + (round - 61), url:priorUrl, sha256:priorHash},
    ...await referenceInventory(role), ...(useV2 ? await v2Assemblies(role) : {})};
}));

const rules = await Promise.all([
  ['SCORING.md', 'rating-rules/SCORING.md'], ['PROCESS.md', 'rating-rules/PROCESS.md'],
  ['ITERATION_RULES.md', 'rating-rules/ITERATION_RULES.md'], ['HUMAN_STRUCTURE.md', 'rating-rules/HUMAN_STRUCTURE.md'],
  ['REVIEW_PROTOCOL.md', '../REVIEW_PROTOCOL.md'], ['POSE_INTERFACE.md', 'rating-rules/POSE_INTERFACE.md'],
].map(async ([file, relative]) => {
  const bytes = await fs.readFile(path.join(root, relative));
  await writeStable(path.join(output, 'rules', file), bytes);
  return {file, sha256:sha(bytes), url:urlRoot + '/regional/rules/' + file};
}));
const implementation = await Promise.all(['regional-review-contract.mjs','regional-review.mjs'].map(async file => ({
  file, sha256:sha(await fs.readFile(path.join(root,'../frontend/fashion/src',file))),
})));
const plan = {schema:regionalProtocol, rulesVersion:regionalRules, version, round, seed:sample.seed,
  sampleSha256:sha(sampleBytes), sessionSha256:sha(frozenBytes), catalogSha256:sha(catalogBytes),
  nativeHash:sample.nativeHash, rules, implementation, nats, roles,
  ...(useV2 ? {assessmentRules:'2026-12-02-regional-v2', extraBoards, defaultNative} : {})};
await writeStable(path.join(output, 'plan.json'), plan);
const rounds = [];
for (let candidate = regionalFirstRound; candidate <= policy.maxReviewRound; candidate++) {
  const relative = 'review-rounds/round-' + candidate + '/regional/plan.json';
  try {
    const bytes = await fs.readFile(path.join(runtime, relative));
    rounds.push({round:candidate, version:JSON.parse(bytes).version, plan:'/' + relative, sha256:sha(bytes)});
  } catch (error) { if (error.code !== 'ENOENT') throw error; }
}
const indexPath = path.join(runtime,'review-rounds/regional-index.json');
const temporaryIndex = indexPath + '.pending';
await fs.writeFile(temporaryIndex, JSON.stringify({latest:rounds.at(-1).round, rounds}, null, 2) + '\n');
await fs.rename(temporaryIndex, indexPath);
console.log(JSON.stringify({version, seed:plan.seed, natives:nats.length, roles:roles.length,
  references:roles.reduce((sum, role)=>sum+role.references.length,0), assets:hashes.size}));

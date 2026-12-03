import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath, pathToFileURL} from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));
const batch = JSON.parse(await fs.readFile(process.argv[2]));
const limit = JSON.parse(await fs.readFile(path.join(root, 'ai-workspace/state/iteration-limit.json')));
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
const materialRubric = 'fashion-r61-r65-v1';
const materialIntegration = {garmentFit:35, texture:25, fashionStyle:25, seams:15};
const materialIdentity = {poseAndForm:40, hairAndTextile:25, garmentStructure:20, characterStyle:15};
const materialBody = {poseAndBalance:35, volumeAndJoints:35, proportionAndLine:30};
const hasText = value => typeof value === 'string' && value.trim().length > 0;
const score = (dimensions, weights) => {
  if (!Array.isArray(dimensions) || dimensions.length !== weights.length || dimensions.some((value, index) => !Number.isFinite(value) || value < 0 || value > weights[index])) throw new Error('Dimension scores exceed the selected rubric');
  return dimensions.reduce((total, value) => total + value, 0);
};
const observations = (dimensions, rubric, notes) => {
  const limits = Object.entries(rubric);
  if (!Array.isArray(notes) || notes.length !== limits.length || !notes.every(hasText)) throw new Error('Each scored dimension requires a visual observation');
  return limits.map(([dimension, maximum], index) => ({dimension, maximum, score:dimensions[index], note:notes[index]}));
};

for (const entry of batch) {
  const {role, round, stage} = entry;
  if (!limit.roleIds.includes(role) || !Number.isInteger(round) || round < limit.minReviewRound || round > limit.maxReviewRound || !/^[a-z][a-z0-9-]{0,127}$/.test(stage)) throw new Error('Unexpected role, stage or round');
  const material = round >= 61 && round <= 65;
  if (material ? entry.rubric !== materialRubric : entry.rubric === materialRubric) throw new Error('Temporary material rubric applies only to R61–R65');
  const integrationWeights = material ? Object.values(materialIntegration) : [20, 15, 25, 30, 10];
  const identityWeights = material ? Object.values(materialIdentity) : [20, 15, 20, 25, 20];
  const identityDimensions = material ? Object.keys(materialIdentity) : ['pose', 'expression', 'hairAndFace', 'costume', 'signatureFeatures'];
  const source = path.join(root, 'ai-workspace/runtime/review-rounds/staged', `r${round}-${stage}`);
  const sessionBytes = await fs.readFile(path.join(source, 'session.json'));
  const catalogBytes = await fs.readFile(path.join(source, 'catalog.json'));
  const session = JSON.parse(sessionBytes);
  const catalog = JSON.parse(catalogBytes);
  const character = catalog.characters.find(item => item.id === role);
  if (!character?.ready) throw new Error('Role has no staged input');
  const modelPath = path.join(source, 'review-model.mjs');
  if (sha(await fs.readFile(modelPath)) !== session.renderModelHash) throw new Error('Staged model changed');
  const {makeCases} = await import(pathToFileURL(modelPath).href);
  const plannedCases = new Set(makeCases({...catalog, reviewSession:session}, character).map(item => item.id));
  const basic = entry.scope === 'basic-3-native-3-mixed';
  if (material && (!basic || entry.independentReviewer !== '/root/fashion_reviewer' || entry.author !== '/root/fashion_' + role)) throw new Error('Record the basic sample and distinct assigned high agents');
  const directory = path.join(root, 'results/archived/rounds', role, `round-${round}`);
  const identify = async (file, caseIds) => {
    if (!/^[a-z0-9-]{1,80}\.jpg$/.test(file)) throw new Error('Invalid evidence path');
    const image = path.join(directory, 'browser-review', file);
    const details = JSON.parse(await fs.readFile(image + '.json'));
    if (details.inputHash !== character.inputHash || details.sessionSha256 !== sha(sessionBytes) || details.catalogSha256 !== sha(catalogBytes) || sha(await fs.readFile(image)) !== details.screenshotSha256 || caseIds.some(id => !details.renderedCaseIds.includes(id))) throw new Error('Screenshot is not bound to this staged input and evidence case');
    return {image:'browser-review/' + file, url:details.source, sha256:details.screenshotSha256, observedCaseIds:caseIds};
  };
  const identity = await identify(entry.identity.file, [`${role}--r${round}--all-ai`]);
  const cases = await Promise.all(entry.mixed.map(async ({slot, file, rows}) => {
    const ids = rows.map(([context]) => `${role}--r${round}--${slot}--n${context}`);
    const evidence = await identify(file, ids);
    return rows.map(([, dimensions, reason, notes], i) => ({
      id:ids[i], dimensions, score:score(dimensions,integrationWeights), reason, evidence,
      ...(material ? {observations:observations(dimensions, materialIntegration, notes)} : {}),
    }));
  })).then(groups => groups.flat());
  if (entry.allAiFusion) cases.push({
    id:`${role}--r${round}--all-ai`,
    dimensions:entry.allAiFusion.dimensions,
    score:score(entry.allAiFusion.dimensions, integrationWeights),
    reason:entry.allAiFusion.reason,
    evidence:identity,
  });
  if (new Set(cases.map(item => item.id)).size !== cases.length || cases.some(item => !plannedCases.has(item.id) || !hasText(item.reason))) {
    throw new Error('Reviewed cases must be distinct, have a reason and exist in the frozen model');
  }
  const nativeCases = basic ? (entry.native ?? []).map(({context, reason}) => {
    const native = session.contexts.find(item => item.id === `n${context}`);
    const evidence = cases.find(item => item.id.endsWith(`--n${context}`))?.evidence;
    if (!native || !evidence || !hasText(reason)) throw new Error('Each native context requires a visible observation and a matching mixed case');
    return {id: native.id, score: 100, reason, sources: native.sources, evidence};
  }) : [];
  if (basic && (nativeCases.length !== 3 || new Set(nativeCases.map(item => item.id)).size !== 3 || cases.length !== 3 || entry.allAiFusion)) throw new Error('Basic review requires exactly three native and three mixed cases');
  const sweep = await Promise.all((entry.sweep ?? []).map(({file, slots}) =>
    identify(file, slots.map(slot => `${role}--r${round}--${slot}--n1`))
  ));
  const body = await identify(entry.body.file, [`standard--${entry.body.case}`]);
  const bodyViews = await Promise.all((entry.body.additionalViews ?? []).map(({file, cases}) =>
    identify(file, cases.map(name => 'standard--' + name))
  ));
  const bodyCaseIds = new Set([body, ...bodyViews].flatMap(item => item.observedCaseIds));
  const detail6xObserved = [0,1,2].every(part => bodyCaseIds.has('standard--detail-6x--strip-' + part));
  const minimum = cases.length ? Math.min(...cases.map(item => item.score)) : null;
  const identityScore = score(entry.identity.dimensions, identityWeights);
  const standardBodyScore = basic ? null : score(entry.body.dimensions, integrationWeights);
  const bodySpecial = material ? {
    score:score(entry.body.dimensions, Object.values(materialBody)),
    observations:observations(entry.body.dimensions, materialBody, entry.body.observations),
    coverage:'当前标准素体与几何体块、木偶图的可见姿态和线条比较',
    ...(entry.body.unobserved?.length ? {unobserved:entry.body.unobserved} : {}),
  } : undefined;
  let referenceAudit;
  if (session.referenceReviewProtocol === 'ai-reference-v1') {
    const {turnaroundFile, observations, construction, unknowns, exceptions, coreFailure} = entry.identity.referenceAudit ?? {};
    if (!Array.isArray(observations) || observations.length !== identityDimensions.length || !observations.every(hasText) || !hasText(entry.identity.poseAudit) || !hasText(entry.identity.colorAudit)) throw new Error(`Record concrete notes for every identity dimension: ${role}`);
    if (!Array.isArray(construction) || !construction.length || construction.some(check => !['visible-standard', 'author-corroborated', 'construction-inference'].includes(check.level) || !hasText(check.note)) || !Array.isArray(unknowns) || !unknowns.every(hasText) || !Array.isArray(exceptions) || !exceptions.every(hasText) || !(coreFailure === null || hasText(coreFailure))) throw new Error(`Record turnaround checks, evidence levels, unknowns, exceptions and any core failure: ${role}`);
    const expected = {
      illustration: ['standard.jpg', 'reference.jpg'],
      roleNotes: ['README.md', 'reference-local.md'],
      turnaround: ['a-pose.png', 'reference-a-pose.png'],
      turnaroundNotes: ['A-POSE.md', 'reference-a-pose.md'],
    };
    const sources = await Promise.all(Object.entries(expected).map(async ([kind, [original, relative]]) => {
      const reference = character.referenceSources?.find(item => item.kind === kind);
      const expectedPath = `/ai/${role}/v-${character.inputHash.slice(0,16)}/${relative}`;
      if (reference?.source !== `ai-reference/${role}/${original}` || reference.path !== relative || reference.url !== expectedPath || reference.sha256 !== character.inputFiles.find(file => file.path === relative)?.sha256 || sha(await fs.readFile(path.join(root, 'ai-workspace/runtime', expectedPath.slice(1)))) !== reference.sha256) throw new Error(`Frozen identity source mismatch: ${role}/${original}`);
      return reference;
    }));
    referenceAudit = {
      protocol: session.referenceReviewProtocol,
      sources,
      turnaroundEvidence: await identify(turnaroundFile, [`${role}--r${round}--identity-turnaround`]),
      observations: identityDimensions.map((dimension, index) => ({dimension, score:entry.identity.dimensions[index], maximum:identityWeights[index], note:observations[index]})),
      construction, unknowns, exceptions, coreFailure,
    };
    if (basic) {
      const reference = character.bodyReference;
      const expectedPath = `/ai/${role}/v-${character.inputHash.slice(0,16)}/reference-body-standard.png`;
      if (reference?.source !== `ai-reference/${role}/body-standard.png` || reference.url !== expectedPath || reference.sha256 !== character.inputFiles.find(file => file.path === reference.path)?.sha256 || sha(await fs.readFile(path.join(root, 'ai-workspace/runtime', expectedPath.slice(1)))) !== reference.sha256 || !hasText(entry.identity.bodyObservation)) throw new Error(`Record the same-version body reference and a visible observation: ${role}`);
      referenceAudit.bodyReference = reference;
      referenceAudit.bodyObservation = entry.identity.bodyObservation;
      referenceAudit.bodyReferenceEvidence = await identify(entry.identity.file, [`${role}--r${round}--identity-body-reference`]);
    }
  }
  const status = (minimum !== null && minimum < 98) || identityScore < 90 || !!referenceAudit?.coreFailure ||
    (standardBodyScore !== null && standardBodyScore < 98) || entry.body.poseConsistent === false ? 'needs_repair' : 'partial_pass';
  const author = entry.author ?? `/root/${role}`;
  const independentReviewer = entry.independentReviewer ?? '/root';
  if (independentReviewer === author) throw new Error('The author and independent reviewer must be different');
  const report = {
    role, round, stage, status, accepted:false, author, independentReviewer, browserPresenter:'/root',
    ...(material ? {rubric:materialRubric} : {}),
    inputHash:character.inputHash, nativeHash:session.nativeHash, renderModelHash:session.renderModelHash, seed:session.seed, rules:session.ratingRules,
    referenceInputs:character.inputFiles.filter(file => file.path.startsWith('reference')),
    integration:{minimum, reviewed:cases.length, planned:plannedCases.size, cases, sweep, ...(basic ? {nativeCases, sampleSize:3} : {})},
    identity:{score:identityScore, dimensions:entry.identity.dimensions, poseAudit:entry.identity.poseAudit, colorAudit:entry.identity.colorAudit, notes:entry.identity.notes, evidence:identity, referenceAudit},
    standardBody:{
      score:material ? bodySpecial.score : standardBodyScore, dimensions:entry.body.dimensions,
      scope:material ? 'temporary_specialty' : basic ? 'included_in_identity' : 'partial', accepted:false,
      poseConsistent:entry.body.poseConsistent, joints:entry.body.joints,
      viewsObserved:[...bodyCaseIds].filter(id => !id.startsWith('standard--detail-6x')).map(id => id.slice('standard--'.length)),
      sourceRefsObserved:[], detail6xObserved, evidence:body, additionalEvidence:bodyViews,
      ...(material ? {observations:bodySpecial.observations, coverage:bodySpecial.coverage, unobserved:bodySpecial.unobserved} : {}),
    },
    feedback:entry.feedback,
    assessmentScope:material ? 'R61–R65 临时加权。三组原生校准、三组混搭取最低。还原度对照标准 JPG、A-Pose、体块和木偶。独立记录素体专项。' : basic ? '基础评审：三个原生 100 校准、三个混搭取最低，标准 JPG、A-Pose、体块和当前素体纳入同一还原度。' : 'Only observed IAB panels are scored. Identity is assessed separately from the integration matrix. Unlisted cases and unexamined standard study evidence remain open.',
  };
  await fs.writeFile(path.join(directory, 'iteration-review.json'), JSON.stringify(report, null, 2) + '\n', {flag:'wx'});
  console.log(JSON.stringify({role, round, status, minimum, identityScore, standardBodyScore:report.standardBody.score, reviewed:cases.length}));
}

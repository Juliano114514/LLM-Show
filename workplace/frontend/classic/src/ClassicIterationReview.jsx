import React, {useEffect, useState} from 'react';
import {resolveIterationLayers} from './classic-iteration-layers.mjs';
import './classic-iteration-review.css';

const query = new URLSearchParams(location.search);
const root = '/workplace/LLM-show-classic/results';
const baseRoot = `${root}/R10/_review-base`;
const requested = query.get('version');
export const iterationVersion = query.get('review') === '1' && /^R(?:0[6-9]|1[0-5])$/.test(requested) ? requested : null;

async function json(url, signal) {
  const response = await fetch(url, {cache: 'no-store', signal});
  if (!response.ok) throw Error(`无法读取 ${url}`);
  return response.json();
}

function baseAsset(value) {
  if (typeof value === 'string') return value.startsWith('/assets-classic/') ? `${baseRoot}${value}` : value;
  if (Array.isArray(value)) return value.map(baseAsset);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, baseAsset(item)]));
  return value;
}

async function loadReview(version, signal) {
  const directory = `${root}/${version}`;
  const plan = await json(`${directory}/formal-sampling.json`, signal);
  if (query.get('view') === 'native') {
    const [baseline, pool] = await Promise.all([
      json(`${baseRoot}/assets-classic/manifest.json`, signal),
      json(`${baseRoot}/assets-classic/native-review.json`, signal),
    ]);
    if (plan.poolHash !== pool.poolHash) throw Error('抽样记录与冻结原生池不匹配');
    return {plan, manifest: {slots: baseline.slots, characters: [], items: baseAsset(pool.items)}, nativeOnly: true};
  }
  const role = query.get('character') || plan.characters[0];
  if (!plan.characters.includes(role)) throw Error(`${role} 不在本轮名单中`);
  const [baseline, pool, art] = await Promise.all([
    json(`${baseRoot}/assets-classic/manifest.json`, signal),
    json(`${baseRoot}/assets-classic/native-review.json`, signal),
    json(`${directory}/${role}/frozen.json`, signal),
  ]);
  if (art.round !== version || art.role !== role || art.poolHash !== plan.poolHash || pool.poolHash !== plan.poolHash) {
    throw Error('冻结稿与本轮抽样或原生池不匹配');
  }
  const baseItems = baseAsset(baseline.items.filter(item => item.characterId === 'base'));
  const native = baseAsset(pool);
  const manifest = {slots: baseline.slots, characters: [art.character], items: [...art.items, ...native.items, ...baseItems]};
  const requestedRegression = query.get('regression');
  const historical = art.historicalRegressionPlans || {};
  const regressionPlan = requestedRegression === art.regressionPlan?.round ? art.regressionPlan
    : Object.hasOwn(historical, requestedRegression) ? historical[requestedRegression] : undefined;
  return {plan: regressionPlan || plan, art, manifest, native, basePreset: baseline.basePreset, regression: Boolean(regressionPlan)};
}

function Sprite({Doll, title, layers, id, note}) {
  return <figure data-capture-card={id}>
    <figcaption>{title}</figcaption>
    <Doll animate={false} layers={layers} className="iteration-doll" label={title}/>
    {note && <small>{note}</small>}
  </figure>;
}

function Figure({title, src, id}) {
  return <figure data-capture-card={id}><figcaption>{title}</figcaption><a href={src}><img src={src} alt={title}/></a></figure>;
}

function NativeCalibration({Doll, plan, manifest}) {
  const [zoom, setZoom] = useState(1);
  const hiddenSlot = query.get('hide') === 'effect' ? 'effect' : null;
  const cases = (plan.calibratedNativeCases || plan.nativeCases).map(entry => ({...entry,
    layers: resolveIterationLayers(manifest, entry.nativeSelection),
    ...(hiddenSlot ? {hiddenLayers: resolveIterationLayers(manifest, entry.nativeSelection, {excludeSlots:[hiddenSlot]})} : {})}));
  const contactCase = hiddenSlot && query.get('overlap') === 'prop' && cases.find(entry => entry.id === query.get('case'));
  const contact = contactCase && {caseId: contactCase.id, full: contactCase.hiddenLayers,
    overlap: contactCase.hiddenLayers.map(layer => layer.slot === 'prop' ? {...layer, inspectionOpacity: 0.45} : layer),
    withoutProp: contactCase.hiddenLayers.filter(layer => layer.slot !== 'prop')};
  return <main className="iteration-review" data-iteration-review data-round={plan.round} data-role="native" data-scale={zoom} style={{'--zoom': zoom}}>
    <header><h1>Classic {plan.round} · 原生校准</h1><p>{plan.seed}</p></header>
    {(hiddenSlot ? [1,4] : [1,2]).map(value => <button key={value} type="button" aria-pressed={zoom === value} onClick={() => setZoom(value)}>{value}×</button>)}
    {contact ? <section aria-label="原生持物接触">
      <h2>{contact.caseId} · 同坐标，三列均隐藏 effect</h2>
      <div className="iteration-cards">
        <Sprite Doll={Doll} id="native-grip-full" title="配件 100%" layers={contact.full}/>
        <Sprite Doll={Doll} id="native-grip-overlap" title="配件 45%" layers={contact.overlap}/>
        <Sprite Doll={Doll} id="native-grip-hidden" title="隐藏配件" layers={contact.withoutProp}/>
      </div>
    </section> : <>
      <div className="iteration-cards">{cases.map(entry => <Sprite key={entry.id} Doll={Doll} id={entry.id} title={entry.id} layers={entry.layers}/>)}</div>
      {hiddenSlot && <section><h2>同坐标仅隐藏 {hiddenSlot}</h2><div className="iteration-cards">{cases.map(entry => <Sprite key={entry.id} Doll={Doll} id={`hidden-${entry.id}`} title={entry.id} layers={entry.hiddenLayers}/>)}</div></section>}
    </>}
    <pre data-review-evidence hidden>{JSON.stringify({schema:'classic-native-calibration-v1', round:plan.round, role:'native', seed:plan.seed, poolHash:plan.poolHash, cases, hiddenSlot, ...(contact && {nativePropContact: contact})})}</pre>
  </main>;
}

function Review({Doll, data: {plan, art, manifest, native, basePreset, regression}}) {
  const [faceStep, setFaceStep] = useState(0);
  const [zoom, setZoom] = useState([2, 4].includes(Number(query.get('scale'))) ? Number(query.get('scale')) : 1);
  const diagnosticsOnly = query.get('view') === 'diagnostic';
  const contactCase = query.get('view') === 'contact' && query.get('case');
  const showOverlap = query.get('overlap') === 'prop';
  const showNativePair = query.get('pairs') === '1';
  const muteContactEffect = showOverlap && query.get('muteEffect') === '1';
  const hiddenSlots = ['prop','effect','aura','back','headwear'];
  if (contactCase === 'F1' || showNativePair) hiddenSlots.push('hair');
  if (contactCase && contactCase !== 'F1') hiddenSlots.push('legs');
  const hidden = (query.get('hide') || 'prop').split(',').filter(slot => hiddenSlots.includes(slot));
  const partById = new Map(manifest.items.map(item => [item.id, item]));
  const assemble = preset => resolveIterationLayers(manifest, preset);
  const activeNative = plan.calibratedNativeCases || plan.nativeCases;
  const mixes = plan.mixCases.map(mix => {
    const {id, nativeSelection} = activeNative.find(entry => entry.id === mix.pairedNative);
    const selectedItemIDs = Object.fromEntries(mix.aiSlots.map(slot => [slot, art.character.preset[slot] || null]));
    const unusable = mix.aiSlots.filter(slot => !selectedItemIDs[slot] || partById.get(selectedItemIDs[slot])?.availability === 'not-applicable');
    const aiSelection = {...nativeSelection, ...selectedItemIDs};
    const baselineLayers = assemble(nativeSelection);
    const aiLayers = assemble(aiSelection);
    const actualAiLayers = aiLayers.filter(layer => selectedItemIDs[layer.slot] === layer.itemId);
    return {...mix, nativeId: id, nativeSelection, aiSelection, selectedItemIDs, unusable, baselineLayers, aiLayers, actualAiLayers};
  });
  const fullPreset = art.character.preset;
  const fullLayers = assemble(fullPreset);
  const diagnostics = mixes.map(entry => {
    const pairedContact = showNativePair && contactCase === entry.id;
    const excludeSlots = pairedContact ? hidden : hidden.filter(slot => !entry.aiSlots.includes(slot));
    return {caseId: entry.id, nativeId: entry.nativeId, excludeSlots,
      nativeSelection: entry.nativeSelection, aiSelection: entry.aiSelection,
      nativeLayers: resolveIterationLayers(manifest, entry.nativeSelection, {excludeSlots}),
      mixedLayers: resolveIterationLayers(manifest, entry.aiSelection, {excludeSlots})};
  });
  const originalFace = activeNative[0].nativeSelection.face;
  const replacedPreset = {...fullPreset, face: originalFace};
  const restoredLayers = faceStep === 2 ? assemble(fullPreset) : null;
  const changedFaceLayers = faceStep >= 1 ? assemble(replacedPreset) : null;
  const diagnostic = ({id, src, label, source, imageHash}) => ({id, src, label, source, imageHash});
  const bodySampleIds = plan.bodyCalibrationSampleIds || ['01', '04', '09', '14', '18'];
  const samples = bodySampleIds.map(id => native.bodyCorpus.samples.find(sample => sample.id === id)).filter(Boolean).map(diagnostic);
  const refs = art.reference;
  const evidence = {
    schema: 'classic-iteration-browser-v1', round: art.round, role: art.role,
    seed: plan.seed, poolHash: art.poolHash, samplingHash: regression ? plan.samplingHash : art.samplingHash, arrangement: plan.arrangement,
    ...(regression ? {regressionFor: plan.round} : {}),
    completeHash: art.completeHash, bodyHash: art.bodyHash, bodyCopyHash: art.bodyCopyHash, assemblerSha256: art.assemblerSha256,
    iterationAssemblerSha256: art.iterationAssemblerSha256,
    cases: mixes, fullPreset, fullLayers, unavailable: art.unavailable, reference: refs,
    ...(diagnosticsOnly || contactCase ? {diagnostics} : {}),
    body: {current: art.body, default: assemble(basePreset), samples},
    faces: {mode: 'whole-face-and-expression', source: originalFace, step: faceStep,
      before: {preset: fullPreset, layers: fullLayers},
      swap: changedFaceLayers && {preset: replacedPreset, layers: changedFaceLayers},
      restored: restoredLayers && {preset: fullPreset, layers: restoredLayers}},
    thresholds: {fusion: 98, reference: 95, body: 95},
  };
  const scaleControls = <span className="iteration-scale" aria-label="查看倍率">
    {(contactCase ? [1, 2, 4] : [1, 2]).map(value => <button key={value} type="button" aria-pressed={zoom === value} onClick={() => setZoom(value)}>{value}×</button>)}
  </span>;
  const heading = `Classic ${art.round} · ${art.name}${regression ? ` · 复验 ${plan.round}` : ''}`;

  if (contactCase) {
    const selected = contactCase === 'F1' ? {aiLayers: fullLayers} : mixes.find(entry => entry.id === contactCase);
    const clear = contactCase === 'F1' ? {excludeSlots: hidden, mixedLayers: resolveIterationLayers(manifest, fullPreset, {excludeSlots: hidden})}
      : diagnostics.find(entry => entry.caseId === contactCase);
    if (!selected || !clear) return <p role="alert">该案例不在本轮抽样中</p>;
    const inspect = layers => muteContactEffect ? layers.filter(layer => layer.slot !== 'effect') : layers;
    const full = inspect(selected.aiLayers);
    const nativeFull = selected.baselineLayers && inspect(selected.baselineLayers);
    const mixedLayers = inspect(clear.mixedLayers);
    const nativeLayers = clear.nativeLayers && inspect(clear.nativeLayers);
    const propOverlap = layers => layers.map(layer => layer.slot === 'prop' ? {...layer, inspectionOpacity: 0.45} : layer);
    const overlap = showOverlap && propOverlap(full);
    const nativeOverlap = showOverlap && showNativePair && nativeFull && propOverlap(nativeFull);
    const fullTitle = muteContactEffect ? '原装 · 仅隐特效' : '正式装配';
    return <main className="iteration-review" data-iteration-review data-round={art.round} data-role={art.role} data-scale={zoom} style={{'--zoom': zoom}}>
      <header><h1>{heading}</h1><p>{plan.seed}　成品 {art.completeHash.slice(0, 10)} {scaleControls}</p></header>
      <section aria-label="接触细节" data-capture-section="contact">
        <h2>{contactCase} · 保留现场图层与同坐标遮挡排查</h2>
        <div className="iteration-cards">
          <Sprite Doll={Doll} id="contact-full" title={fullTitle} layers={full}/>
          {overlap && <Sprite Doll={Doll} id="contact-overlap" title="45% 道具叠压检查" layers={overlap}/>}
          <Sprite Doll={Doll} id="contact-hide" title={`隐藏 ${clear.excludeSlots.join('、')}`} layers={mixedLayers}/>
        </div>
        {showNativePair && selected.baselineLayers && <div className="iteration-cards">
          <Sprite Doll={Doll} id="contact-native-full" title={`${clear.nativeId} · ${fullTitle}`} layers={nativeFull}/>
          {nativeOverlap && <Sprite Doll={Doll} id="contact-native-overlap" title={`${clear.nativeId} · 45% 道具叠压检查`} layers={nativeOverlap}/>}
          <Sprite Doll={Doll} id="contact-native-hide" title={`${clear.nativeId} · 隐藏 ${clear.excludeSlots.join('、')}`} layers={nativeLayers}/>
        </div>}
      </section>
      <pre data-review-evidence hidden>{JSON.stringify({...evidence, contactCase, contactLayers: {full, overlap, nativeFull, nativeOverlap, ...clear, mixedLayers, nativeLayers, ...(muteContactEffect && {mutedEffect: true})}})}</pre>
    </main>;
  }

  if (diagnosticsOnly) return <main className="iteration-review" data-iteration-review data-round={art.round} data-role={art.role} data-scale={zoom} style={{'--zoom': zoom}}>
    <header><h1>{heading}</h1><p>{plan.seed}　成品 {art.completeHash.slice(0, 10)} {scaleControls}</p></header>
    <section aria-label="同抽样遮挡排查" data-capture-section="diagnostic">
      <h2>遮挡排查 · 两侧同时隐藏 {hidden.join('、')}</h2>
      <div className="iteration-cards">
        {diagnostics.map(entry => <React.Fragment key={entry.caseId}>
          <Sprite Doll={Doll} id={`D-${entry.nativeId}`} title={entry.nativeId} layers={entry.nativeLayers}/>
          <Sprite Doll={Doll} id={`D-${entry.caseId}`} title={entry.caseId} layers={entry.mixedLayers}/>
        </React.Fragment>)}
      </div>
    </section>
    <pre data-review-evidence hidden>{JSON.stringify(evidence)}</pre>
  </main>;

  return <main className="iteration-review" data-iteration-review data-round={art.round} data-role={art.role} data-scale={zoom} style={{'--zoom': zoom}}>
    <header><h1>{heading}</h1><p>{plan.seed}　成品 {art.completeHash.slice(0, 10)}　素体 {art.bodyHash.slice(0, 10)} {scaleControls}</p></header>
    <section aria-label="融入度" data-capture-section="fusion">
      <h2>融入度 · 原生对照与全套</h2>
      <div className="iteration-cards">
        {mixes.map(entry => <React.Fragment key={entry.id}>
          <Sprite Doll={Doll} id={entry.nativeId} title={entry.nativeId} layers={entry.baselineLayers}/>
          <Sprite Doll={Doll} id={entry.id} title={`${entry.id} · ${entry.aiSlots.join(' + ')}`} layers={entry.aiLayers} note={entry.unusable.length ? `缺少 ${entry.unusable.join('、')}` : null}/>
        </React.Fragment>)}
        <Sprite Doll={Doll} id="F1" title="F1 · 角色全套" layers={fullLayers}/>
      </div>
    </section>
    <section aria-label="还原度" data-capture-section="reference">
      <h2>还原度 · 标准立绘与 A-Pose</h2>
      <div className="iteration-cards iteration-reference">
        <Figure id="standard" title="标准立绘" src={refs.standard.src}/>
        <Sprite Doll={Doll} id="fidelity" title="角色造型" layers={assemble(fullPreset).filter(layer => !['background','effect','aura'].includes(layer.slot))}/>
        <Figure id="apose" title="A-Pose 正侧背" src={refs.aPose.src}/>
      </div>
    </section>
    <section aria-label="独立素体" data-capture-section="body">
      <h2>独立素体 · 原生 Default 与各部位参照</h2>
      <div className="iteration-cards">
        <Figure id="body" title="本轮独立素体" src={art.body.src}/>
        <Sprite Doll={Doll} id="default" title="原生 Default" layers={assemble(basePreset)}/>
        {samples.map(sample => <Figure key={sample.id} id={`body-${sample.id}`} title={`${sample.id} ${sample.label}`} src={sample.src}/>)}
      </div>
      <div className="iteration-cards iteration-reference"><Figure id="body-standard" title="体块及关节木偶" src={refs.bodyStandard.src}/></div>
    </section>
    <section aria-label="换脸复原" data-capture-section="face">
      <h2>换脸 · Classic 整脸与表情联动</h2>
      <button type="button" disabled={faceStep === 1} onClick={() => setFaceStep(1)}>换入原生脸</button>
      <button type="button" disabled={faceStep !== 1} onClick={() => setFaceStep(2)}>恢复标准表情</button>
      <div className="iteration-cards">
        <Sprite Doll={Doll} id="face-before" title="切换前" layers={fullLayers}/>
        {changedFaceLayers && <Sprite Doll={Doll} id="face-native" title={originalFace} layers={changedFaceLayers}/>}
        {restoredLayers && <Sprite Doll={Doll} id="face-restored" title="标准表情已恢复" layers={restoredLayers}/>}
      </div>
    </section>
    <pre data-review-evidence hidden>{JSON.stringify(evidence)}</pre>
  </main>;
}

export default function ClassicIterationReview({Doll}) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    loadReview(iterationVersion, controller.signal).then(setData).catch(failure => {
      if (failure.name !== 'AbortError') setError(failure.message);
    });
    return () => controller.abort();
  }, []);
  if (error) return <p role="alert">{error}</p>;
  if (!data) return <p role="status">正在读取 {iterationVersion} 冻结稿</p>;
  if (data.nativeOnly) return <NativeCalibration Doll={Doll} plan={data.plan} manifest={data.manifest}/>;
  return <Review data={data} Doll={Doll}/>;
}

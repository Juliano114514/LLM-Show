const status = document.querySelector('#status');
const boardRoot = document.querySelector('#boards');
const live = document.querySelector('#live');
const switchButton = document.querySelector('#switch');
const download = document.querySelector('#download');
const query = new URLSearchParams(location.search);
const round = Number(query.get('round'));
const id = query.get('character');
const version = `R${String(round - 60).padStart(2, '0')}`;
const hash = async bytes => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), b => b.toString(16).padStart(2, '0')).join('');
const decode = bytes => JSON.parse(new TextDecoder().decode(bytes));
const captured = {};
const images = new Map();
const ink = '#302737';

function insist(condition, message) {
  if (!condition) throw new Error(message);
}

async function bytes(url, expected) {
  const resource = await fetch(url, {cache: 'no-store', redirect: 'error'});
  insist(resource.ok, `取证资源读取失败 · ${url}`);
  const content = await resource.arrayBuffer();
  insist(!expected || await hash(content) === expected, `冻结资源 SHA 不匹配 · ${url}`);
  return content;
}

function getImage(url, known) {
  if (!images.has(url)) {
    images.set(url, (async () => {
      insist(known.has(url), `未登记的冻结图层 · ${url}`);
      const content = await bytes(url, known.get(url));
      const type = url.endsWith('.png') ? 'image/png' : url.endsWith('.jpg') ? 'image/jpeg' : 'image/svg+xml';
      const local = URL.createObjectURL(new Blob([content], {type}));
      try {
        const image = new Image();
        image.src = local;
        await image.decode();
        return image;
      } finally { URL.revokeObjectURL(local); }
    })());
  }
  return images.get(url);
}

function createBoard(key, title, w, h, provenance) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  canvas.setAttribute('aria-label', title);
  canvas.dataset.board = key;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f4eff6';
  ctx.fillRect(0, 0, w, h);
  label(ctx, `${version} · ${id} · ${title}`, 10, 21, 16);
  label(ctx, `input ${provenance.inputHash} · seed ${provenance.seed}`, 10, 38, 12);
  boardRoot.append(canvas);
  captured[key] = canvas;
  return ctx;
}

function label(ctx, text, x, y, size = 13) {
  ctx.font = `${size}px system-ui, sans-serif`;
  ctx.fillStyle = ink;
  ctx.fillText(text, x, y);
}

function paintBookContactCast(ctx, book, hand, shadow, scale) {
  const canvas = document.createElement('canvas');
  canvas.width = 140 * scale;
  canvas.height = 226 * scale;
  const mask = canvas.getContext('2d');
  mask.scale(scale, scale);
  mask.save();
  mask.translate(0.35, 0.48);
  if (shadow.offsets) {
    mask.translate(shadow.offsets[0], shadow.offsets[1]);
    mask.rotate(shadow.offsets[2] * Math.PI / 180);
  }
  mask.drawImage(hand, 0, 0, 140, 226);
  mask.restore();
  mask.globalCompositeOperation = 'source-in';
  mask.fillStyle = 'rgba(60,32,22,.26)';
  mask.fillRect(0, 0, 140, 226);
  mask.globalCompositeOperation = 'destination-in';
  mask.drawImage(book, 0, 0, 140, 226);
  ctx.drawImage(canvas, 0, 0, 140, 226);
}

async function paint(ctx, layers, known, x, y, scale, crop = [0, 0, 140, 226]) {
  const pictures = await Promise.all(layers.map(layer => getImage(layer.src, known)));
  ctx.fillStyle = '#fff';
  ctx.fillRect(x, y, crop[2] * scale, crop[3] * scale);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, crop[2] * scale, crop[3] * scale);
  ctx.clip();
  ctx.translate(x - crop[0] * scale, y - crop[1] * scale);
  ctx.scale(scale, scale);
  for (const [index, layer] of layers.entries()) {
    ctx.save();
    const offsets = layer.poseBinding?.offsets;
    if (offsets) {
      ctx.translate(offsets[0], offsets[1]);
      ctx.rotate(offsets[2] * Math.PI / 180);
    }
    ctx.drawImage(pictures[index], 0, 0, 140, 226);
    if (layer.contactShadow) {
      const hand = layers.findIndex(candidate => candidate.key === 'hands' && candidate.src === layer.contactShadow.src);
      if (hand >= 0) paintBookContactCast(ctx, pictures[index], pictures[hand], layer.contactShadow, scale);
    }
    ctx.restore();
  }
  ctx.restore();
}

async function reference(ctx, url, known, x, y, w, h) {
  const image = await getImage(url, known);
  const scale = Math.min(w / image.naturalWidth, h / image.naturalHeight);
  ctx.fillStyle = '#fff';
  ctx.fillRect(x, y, w, h);
  const iw = image.naturalWidth * scale;
  const ih = image.naturalHeight * scale;
  ctx.drawImage(image, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
}

async function referenceCrop(ctx, url, known, frame, crop) {
  const image = await getImage(url, known);
  const [x, y, w, h] = frame;
  const [u, v, uw, vh] = crop;
  const sw = image.naturalWidth * uw;
  const sh = image.naturalHeight * vh;
  const scale = Math.min(w / sw, h / sh);
  ctx.fillStyle = '#fff';
  ctx.fillRect(x, y, w, h);
  ctx.drawImage(image, u * image.naturalWidth, v * image.naturalHeight, sw, sh,
    x + (w - sw * scale) / 2, y + (h - sh * scale) / 2, sw * scale, sh * scale);
}

function exportSupplement(canvas, label, filename) {
  download.hidden = false;
  download.textContent = label;
  status.textContent = '固定版本补证已绘制';
  status.dataset.state = 'evidence-ready';
  download.addEventListener('click', () => {
    canvas.toBlob(blob => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  });
}

async function geminiSupplement(pick, character, standardBody, known, evidence) {
  insist(pick.selected.slot === 'headwear', '当前固定 M1 不是头饰替入');
  const ctx = createBoard('gemini-supplement', 'M1 耳根与标准姿态托掌补证', 1130, 815, evidence);
  label(ctx, pick.selected.id + ' · N1 原生', 10, 60);
  label(ctx, 'M1 当前头饰 · SVG 6×', 575, 60);
  const head = [27, 3, 90, 65];
  await Promise.all([paint(ctx, pick.base, known, 10, 72, 6, head), paint(ctx, pick.mix, known, 575, 72, 6, head)]);
  label(ctx, '标准立绘 · 右侧伸掌', 10, 485);
  label(ctx, '木偶 · 右侧伸掌', 385, 485);
  label(ctx, '当前独立素体 · SVG 6×', 760, 485);
  await Promise.all([
    referenceCrop(ctx, character.reference, known, [10, 497, 350, 285], [.60, .20, .39, .26]),
    referenceCrop(ctx, character.bodyReference.url, known, [385, 497, 350, 285], [.73, .19, .26, .27]),
    paint(ctx, standardBody, known, 760, 497, 6, [79, 52, 61, 47]),
  ]);
  exportSupplement(ctx.canvas, '保存 Gemini 补证', `fashion-${version.toLowerCase()}-gemini-m1-hand-supplement.png`);
}

async function qwenShoulderSupplement(character, fullLayers, known, evidence) {
  const ctx = createBoard('qwen-shoulder-supplement', '千问肩颈、袖根与露肤范围', 1790, 518, evidence);
  const turnaround = character.referenceSources.find(value => value.kind === 'turnaround');
  label(ctx, '标准立绘 · 肩颈与披袖', 10, 65);
  label(ctx, '同版 A-Pose · 正与侧', 455, 65);
  label(ctx, 'F1 · 完整实装 6×', 900, 65);
  label(ctx, '同一身体＋上衣 · 移开披发和道具 6×', 1345, 65);
  const crop = [36, 38, 72, 70];
  const cut = fullLayers.filter(layer => ['body', 'top', 'face', 'features'].includes(layer.key));
  await Promise.all([
    referenceCrop(ctx, character.reference, known, [10, 80, 432, 420], [.24, .10, .54, .39]),
    referenceCrop(ctx, turnaround.url, known, [455, 80, 212, 420], [.105, .04, .21, .43]),
    referenceCrop(ctx, turnaround.url, known, [674, 80, 212, 420], [.415, .04, .20, .43]),
    paint(ctx, fullLayers, known, 900, 80, 6, crop),
    paint(ctx, cut, known, 1345, 80, 6, crop),
  ]);
  exportSupplement(ctx.canvas, '保存千问肩颈补证', `fashion-${version.toLowerCase()}-qwen-shoulder-supplement.png`);
}

async function qwenHairSupplement(hairPick, fullLayers, known, evidence) {
  insist(hairPick.selected.slot === 'back-hair + front-hair', '当前 M2 取证必须使用冻结的成套前后发');
  const ctx = createBoard('qwen-hair-supplement', '千问卷发、侧辫与金边袖根', 2560, 1300, evidence);
  label(ctx, `session ${evidence.sessionHash} · ${hairPick.selected.id}`, 10, 55, 12);
  const hair = [78, 38, 62, 72];
  const columns = [
    ['F1 完整实装', fullLayers],
    [hairPick.caption ?? 'M2 实际冻结混搭', hairPick.mix],
    ['F1 实际前发与后发 · 原位置', fullLayers.filter(layer => ['front-hair', 'back-hair'].includes(layer.key))],
  ];
  for (const [i, [caption, layers]] of columns.entries()) {
    const x = 10 + i * 850;
    label(ctx, `${caption} · 舞台 [${hair.join(', ')}] · SVG 12×`, x, 79);
    await paint(ctx, layers, known, x, 89, 12, hair);
  }
  const shoulder = [35, 48, 70, 24];
  label(ctx, `F1 肩颈与袖根 · 舞台 [${shoulder.join(', ')}] · SVG 12×`, 10, 979);
  label(ctx, '同一身体和上衣 · 移开头发与道具', 860, 979);
  const cut = fullLayers.filter(layer => ['body', 'top', 'face', 'features'].includes(layer.key));
  await Promise.all([paint(ctx, fullLayers, known, 10, 991, 12, shoulder), paint(ctx, cut, known, 860, 991, 12, shoulder)]);
  exportSupplement(ctx.canvas, '保存千问发辫和袖根补证', `fashion-${version.toLowerCase()}-qwen-hair-supplement.png`);
}

async function seedPonytailSupplement(hairPick, fullLayers, known, evidence, crop = [35, 8, 100, 105]) {
  insist(hairPick.selected.slot === 'back-hair + front-hair', '当前 M2 取证必须使用冻结的成套前后发');
  const zoom = 6;
  const stride = crop[2] * zoom + 10;
  const ctx = createBoard('seed-ponytail-supplement', 'Seed 原生混搭中的马尾形状', stride * 3 + 10, crop[3] * zoom + 97, evidence);
  label(ctx, `session ${evidence.sessionHash} · ${hairPick.selected.id}`, 10, 54, 12);
  const columns = [
    [hairPick.caption ?? 'M2 实际冻结混搭', hairPick.mix],
    ['本次混搭实际前发与后发 · 原位置', hairPick.mix.filter(layer => ['front-hair', 'back-hair'].includes(layer.key))],
    ['F1 完整实装', fullLayers],
  ];
  for (const [i, [caption, layers]] of columns.entries()) {
    const x = 10 + i * stride;
    label(ctx, `${caption} · 舞台 [${crop.join(', ')}] · SVG ${zoom}×`, x, 74);
    await paint(ctx, layers, known, x, 84, zoom, crop);
  }
  exportSupplement(ctx.canvas, '保存 Seed 马尾补证', `fashion-${version.toLowerCase()}-seed-ponytail-supplement.png`);
}

async function retainedR10HairSelection(renderLayers, evidence) {
  const prior = decode(await bytes(`/workplace/LLM-show-fashion/results/R10/${id}/browser/evidence.json`));
  const selected = prior.cases[1];
  insist(prior.round === 70 && prior.role === id && prior.nativeHash === evidence.nativeHash
    && selected?.caseId === `${id}--r70--pair-back-hair_front-hair--n2`, '本轮复验必须复用 R10 的原生装配与成套前后发替换');
  return {selected: {id: selected.caseId, slot: 'back-hair + front-hair'}, mix: renderLayers(selected.mixed),
    caption: `R10 M2 固定搭配 · ${version} 实际图层复验`};
}

async function grokWristSupplement(pick, known, evidence) {
  insist(pick.selected.id === 'grok--r71--pair-top_hands--n5', '只复查本轮 M3 已冻结的上衣和手');
  const ctx = createBoard('grok-wrist-supplement', 'Grok M3 左侧低手的袖腕接根', 1495, 726, evidence);
  label(ctx, `session ${evidence.sessionHash} · ${pick.selected.id}`, 10, 54, 12);
  const crop = [35, 88, 40, 52];
  const columns = [
    ['N3 原生全层', pick.base],
    [pick.caption ?? 'M3 当前实际全层', pick.mix],
    ['M3 目标身体、上衣与手 · 保持位置', pick.mix.filter(layer => ['body', 'top', 'hands'].includes(layer.key))],
  ];
  for (const [i, [caption, layers]] of columns.entries()) {
    const x = 10 + i * 495;
    label(ctx, `${caption} · 舞台 [${crop.join(', ')}] · SVG 12×`, x, 75);
    await paint(ctx, layers, known, x, 87, 12, crop);
  }
  exportSupplement(ctx.canvas, '保存 Grok 袖腕补证', `fashion-${version.toLowerCase()}-grok-wrist-supplement.png`);
}

async function deepseekCurlSupplement(fullLayers, known, evidence) {
  const ctx = createBoard('deepseek-curl-supplement', 'DeepSeek 左侧回卷的发端与遮挡', 1324, 1034, evidence);
  label(ctx, `session ${evidence.sessionHash}`, 10, 54, 12);
  const crop = [10, 52, 54, 78];
  label(ctx, `F1 完整实装 · 舞台 [${crop.join(', ')}] · SVG 12×`, 10, 74);
  label(ctx, 'F1 实际前发与后发 · 同位置同尺度', 668, 74);
  const hair = fullLayers.filter(layer => ['back-hair', 'front-hair'].includes(layer.key));
  await Promise.all([paint(ctx, fullLayers, known, 10, 86, 12, crop), paint(ctx, hair, known, 668, 86, 12, crop)]);
  exportSupplement(ctx.canvas, '保存 DeepSeek 卷发补证', `fashion-${version.toLowerCase()}-deepseek-curl-supplement.png`);
}

async function headSeamsSupplement(nativeLayers, fullLayers, known, evidence, fixedCase) {
  const ctx = createBoard('head-seams-supplement', fixedCase ? 'MiniMax 原生 n5 和固定 M3 发层接口' : '发际、耳根与头饰实装接缝', 2240, 1255, evidence);
  label(ctx, `session ${evidence.sessionHash}`, 10, 54, 12);
  const crop = [10, 1, 120, 94];
  const columns = [
    [fixedCase ? 'R16 N5 · 原生整装' : 'N1 原生整装', nativeLayers],
    [fixedCase ? 'R17 固定 M3 · 仅换前后发' : 'F1 完整实装', fullLayers],
    ['同位头发、头脸与头饰', fullLayers.filter(layer => ['front-hair','back-hair','face','features','headwear'].includes(layer.key))],
  ];
  for (const [index, [title, layers]] of columns.entries()) {
    const x = 10 + index * 744;
    label(ctx, `${title} · 舞台 [${crop.join(', ')}] · SVG 6×`, x, 75);
    await paint(ctx, layers, known, x, 88, 6, crop);
  }
  const detail = [42, 4, 49, 44];
  for (const [index, [title, layers]] of columns.entries()) {
    const x = 10 + index * 744;
    label(ctx, `${title} · 舞台 [${detail.join(', ')}] · SVG 12×`, x, 700);
    await paint(ctx, layers, known, x, 713, 12, detail);
  }
  exportSupplement(ctx.canvas, '保存头发和佩戴接缝补证', `fashion-${version.toLowerCase()}-${id}-${fixedCase ? 'fixed-hair' : 'head-seams'}-supplement.png`);
}

async function minimaxBodySupplement(standardBody, fullLayers, known, evidence) {
  const ctx = createBoard('minimax-body-supplement', 'MiniMax 肩颈、指掌与持物接触', 1812, 1100, evidence);
  label(ctx, `session ${evidence.sessionHash}`, 10, 54, 12);
  const rows = [
    {title: '肩颈与双侧袖根', crop: [44, 45, 49, 24], without: ['back', 'back-hair', 'front-hair', 'headwear', 'prop', 'fingers', 'effect'], label: '保留上衣，移开发饰与道具'},
    {title: '画面左侧指向手', crop: [0, 48, 32, 23], without: ['prop', 'fingers', 'effect'], label: '保留袖口及穿戴图层'},
    {title: '画面右侧托掌与海螺', crop: [105, 47, 34, 26], without: ['prop', 'fingers', 'effect'], label: '保留袖口与手，移开海螺及其覆指'},
  ];
  let y = 81;
  for (const row of rows) {
    label(ctx, `${row.title} · 舞台 [${row.crop.join(', ')}] · SVG 12×`, 10, y, 15);
    const columns = [
      ['独立素体', standardBody],
      ['F1 完整实装', fullLayers],
      [row.label, fullLayers.filter(layer => !row.without.includes(layer.key))],
    ];
    for (const [index, [name, layers]] of columns.entries()) {
      const x = 10 + index * 600;
      label(ctx, name, x, y + 20);
      await paint(ctx, layers, known, x, y + 29, 12, row.crop);
    }
    y += row.crop[3] * 12 + 50;
  }
  exportSupplement(ctx.canvas, '保存 MiniMax 肩颈与双手补证', `fashion-${version.toLowerCase()}-minimax-body-supplement.png`);
}

function chooseNativeBody(catalog, model, character, id) {
  const selection = model.nativeSelection(catalog, 0);
  const body = catalog.slots.find(slot => slot.id === 'body');
  const chosen = body.native.findIndex(option => option.id === id);
  insist(chosen >= 0, `缺少原生素体 · ${id}`);
  selection.body = chosen;
  selection.__pose = id;
  selection.__targetGeometryHash = body.native[chosen].geometryHash;
  const handSlot = catalog.slots.find(slot => slot.id === 'hands');
  const family = body.native[chosen].partFamilyMap?.hands || 'pose-0';
  const hands = handSlot.native.findIndex(option => option.familyId === family || option.familyIds?.includes(family));
  insist(hands >= 0, `缺少原生掌指 · ${family}`);
  selection.hands = hands;
  return model.visualLayers(catalog, selection, character).filter(layer => ['body', 'face', 'features', 'hands'].includes(layer.key));
}

function assembleHostMix(baseline, replace, bookAdapter, known) {
  const changed = baseline.map(layer => replace.get(layer.key) ?? layer);
  const baseHand = baseline.find(layer => layer.key === 'hands');
  const newHand = replace.get('hands');
  if (!bookAdapter || !baseHand || !newHand || replace.has('prop') || replace.has('fingers')
      || known.get(baseHand.src) === known.get(newHand.src)) return {changed};

  const prop = baseline.find(layer => layer.key === 'prop');
  const fingers = baseline.find(layer => layer.key === 'fingers');
  insist(prop?.src === bookAdapter.source && fingers?.src === bookAdapter.sourceFingers,
    '宿主书本和覆指与同姿态冻结装配不一致');
  known.set(bookAdapter.url, bookAdapter.sha256);
  const contactShadow = bookAdapter.castPolicy === 'donor-contact'
    ? {src:newHand.src, offsets:newHand.poseBinding?.offsets ?? null} : null;
  const book = {...prop, src:bookAdapter.url, assembly:'host book behind donor hand', ...(contactShadow ? {contactShadow} : {})};
  const drawOrder = changed.filter(layer => !['prop','fingers'].includes(layer.key));
  drawOrder.splice(drawOrder.findIndex(layer => layer.key === 'hands'), 0, book);
  return {changed:drawOrder, contactAdjustment:bookAdapter};
}

async function paintPreviousCases(evidence, known, renderLayers, describeLayers, fullLayers, standardBody, humanVisuals, controls, initial) {
  if (round <= 66) return;
  const priorVersion = `R${String(round - 61).padStart(2, '0')}`;
  const priorRoot = `/workplace/LLM-show-fashion/results/${priorVersion}/${id}/browser/`;
  const stored = await fetch(priorRoot + 'evidence.json', {cache: 'no-store'});
  if (stored.status === 404 || (stored.ok && !stored.headers.get('content-type')?.includes('application/json'))) {
    // The current round retains its exact prior/current board after the older round is archived.
    const display = Number(query.get('display'));
    const storedVersion = display === round + 5 ? `R${display - 60}` : version;
    const current = `/workplace/LLM-show-fashion/results/${storedVersion}/${id}/browser/`;
    const saved = decode(await bytes(current + 'evidence.json'));
    const shot = saved.images.find(image => image.file === '06-regression.png');
    insist(saved.round === round && saved.role === id && saved.inputHash === evidence.inputHash
      && saved.sessionHash === evidence.sessionHash && saved.priorRegression?.round === round - 1
      && saved.priorRegression.cases?.length === 3 && shot?.sha256, '本轮留存的回归图证与冻结输入不一致');
    const url = current + shot.file;
    known.set(url, shot.sha256);
    const image = await getImage(url, known);
    const ctx = createBoard('06-regression', '上一轮同案例复验 · 留存图', image.naturalWidth, image.naturalHeight, evidence);
    ctx.drawImage(image, 0, 0);
    return saved.priorRegression;
  }
  insist(stored.ok, '上一轮取证记录加载失败');
  const historical = initial?.historicalProof;
  const prior = historical ? decode(await bytes(priorRoot + 'evidence.json', historical.sha256)) : await stored.json();
  insist(prior.round === (historical?.round ?? round - 1) && prior.role === id
    && (!historical || prior.inputHash === historical.inputHash)
    && prior.nativeHash === evidence.nativeHash && prior.cases.length === 3,
    '上一轮取证和本轮原生输入不一致');
  const previousBoard = name => {
    const item = prior.images.find(image => image.file === name);
    insist(item?.sha256, '上一轮图证缺失 · ' + name);
    const url = priorRoot + name;
    known.set(url, item.sha256);
    return getImage(url, known);
  };
  const [mixed, identity] = await Promise.all([previousBoard('01-mix.png'), previousBoard('02-identity.png')]);
  const hostRegression = round >= 77 && (!historical || historical.hostCases === 6);
  const ctx = createBoard('06-regression', '上一轮同案例复验 · 前 / 后', 1738, hostRegression ? 2060 : humanVisuals ? 1590 : 1075, evidence);
  const oldCases = [];
  for (const [i, entry] of prior.cases.entries()) {
    const x = 10 + i * 575;
    const layers = renderLayers(entry.mixed);
    label(ctx, initial ? `R${prior.round - 60} 历史案例 · ${entry.caseId}` : entry.caseId, x, 67);
    ctx.drawImage(mixed, x + 285, 78, 280, 452, x, 78, 280, 452);
    await paint(ctx, layers, known, x + 285, 78, 2);
    oldCases.push({caseId: entry.caseId, selection: entry.mixed, previousLayers: entry.mixedLayers, currentLayers: describeLayers(layers)});
  }
  const priorCaption = humanVisuals ? `${priorVersion} 较早冻结版 / ${version}` : `${priorVersion} / ${version}`;
  label(ctx, `${priorCaption} · 全套标准姿态`, 10, 554);
  label(ctx, `${priorCaption} · 独立素体`, 585, 554);
  if (initial) {
    for (const [key, x] of [['character', 10], ['mannequin', 585]]) {
      const artwork = initial.artwork[key];
      known.set(artwork.url, artwork.sha256);
      ctx.drawImage(await getImage(artwork.url, known), x, 565, 280, 452);
    }
  } else {
    ctx.drawImage(identity, 295, 78, 280, 452, 10, 565, 280, 452);
    ctx.drawImage(identity, 580, 78, 280, 452, 585, 565, 280, 452);
  }
  await paint(ctx, fullLayers, known, 295, 565, 2);
  await paint(ctx, standardBody, known, 870, 565, 2);
  if (humanVisuals) {
    for (const [key, title, x, current] of [
      ['character', 'R15 人评版成品 / R16 冻结全套', 10, fullLayers],
      ['mannequin', 'R15 人评版素体 / R16 冻结素体', 585, standardBody],
    ]) {
      const original = humanVisuals[key];
      insist(original?.path === `/workplace/LLM-show-fashion/results/R15/${id}/${key}.svg`
        && /^[a-f0-9]{64}$/.test(original.sha256), 'R15 人评版图稿来源无效');
      known.set(original.path, original.sha256);
      label(ctx, title, x, 1081);
      const before = await getImage(original.path, known);
      ctx.drawImage(before, x, 1094, 280, 452);
      await paint(ctx, current, known, x + 285, 1094, 2);
    }
  }
  const previousHosts = [];
  if (hostRegression) {
    insist(prior.hostComparison?.cases.length === 6, '上一轮六个固定 Claude/Grok 上身案例缺失');
    const hostBoard = await previousBoard('08-host-mix.png');
    for (const [index, previous] of prior.hostComparison.cases.entries()) {
      const match = Math.floor(index / 2);
      const hostIndex = index % 2;
      const x = 10 + match * 575;
      const y = 1095 + hostIndex * 480;
      const actual = oldCases[match];
      insist(previous.sourceCaseId === actual.caseId, '上一轮上身与固定混搭案例不一致');
      const current = new Map(renderLayers(actual.selection).filter(layer => layer.ai && previous.slots.includes(layer.key)).map(layer => [layer.key, layer]));
      const excluded = controls?.omittedLayers?.[previous.host] ?? [];
      const hydrateLayer = layer => {
        const derivedBook = layer.path === previous.contactAdjustment?.url && layer.sha256 === previous.contactAdjustment?.sha256;
        const retainedHost = layer.owner === previous.host && (derivedBook || layer.path.startsWith(`/review-rounds/round-75/assets/ai/${previous.host}/`));
        const retainedDonor = layer.owner === id && layer.path.startsWith(`/review-rounds/round-${prior.round}/assets/ai/${id}/`);
        insist((retainedHost || retainedDonor)
          && /^[a-f0-9]{64}$/.test(layer.sha256) && !layer.transform,
          '上一轮宿主图层来源或位置无法直接复验');
        known.set(layer.path, layer.sha256);
        return {key:layer.slot, src:layer.path, ai:true, poseVariant:layer.pose,
          ...(layer.contactShadow ? {contactShadow:layer.contactShadow} : {})};
      };
      const hostLayers = previous.baseline.filter(layer => !excluded.includes(layer.slot)).map(hydrateLayer);
      const {changed:after, contactAdjustment} = assembleHostMix(hostLayers, current, controls?.bookAdapters?.[previous.host]?.[previous.pose], known);
      const beforeLayers = previous.mixed.filter(layer => !excluded.includes(layer.slot));
      label(ctx, `${previous.caseId} · ${priorVersion} 同宿主 / ${version}${excluded.length ? ' · 两边均移开斧头' : ''}`, x, y);
      if (beforeLayers.length !== previous.mixed.length) await paint(ctx, beforeLayers.map(hydrateLayer), known, x, y+12, 2);
      else ctx.drawImage(hostBoard, 295 + hostIndex * 570, 95 + match * 497, 280, 452, x, y + 12, 280, 452);
      await paint(ctx, after, known, x + 285, y + 12, 2);
      previousHosts.push({caseId:previous.caseId, sourceCaseId:previous.sourceCaseId, pose:previous.pose,
        host:previous.host, slots:previous.slots, excludedSlots:excluded, previousLayers:beforeLayers, after:describeLayers(after),
        ...(contactAdjustment ? {contactAdjustment} : {})});
      if (round >= 82 && query.get('detail') === 'previous-host-contact' && query.get('hostCase') === previous.caseId) {
        insist(previous.slots.includes('hands'), '指定宿主回归案例未装入角色双手');
        await paintHostContactBoard({baseline:beforeLayers.map(hydrateLayer),changed:after}, previous, 'previous-host-contact', known, evidence);
      }
    }
  }
  return {round: initial ? round - 1 : prior.round, inputHash: initial?.inputHash ?? prior.inputHash,
    sessionHash: prior.sessionHash, cases: oldCases,
    ...(historical ? {historicalCaseSource: historical, userArtwork:initial.artwork} : {}),
    evidence: priorRoot + 'evidence.json', ...(humanVisuals ? {humanVisuals} : {}), ...(hostRegression ? {hostCases:previousHosts} : {})};
}

async function paintMaterialComparison(picks, fullLayers, known, describeLayers, evidence) {
  if (round <= 66) return;
  const ctx = createBoard('07-material', '原生与 F1 · 发束、褶面与挂点', 1724, 950, evidence);
  const stages = [...picks.map((pick, i) => [`N${i + 1} · ${pick.selected.id}`, pick.base]), ['F1 · 当前全套', fullLayers]];
  for (const [i, [caption, layers]] of stages.entries()) {
    const x = 10 + i * 426;
    label(ctx, caption, x, 60);
    await paint(ctx, layers, known, x, 72, 4, [18, 0, 105, 83]);
    label(ctx, '衣片受力、饰件挂点与轮廓', x, 414);
    await paint(ctx, layers, known, x, 426, 3, [0, 57, 140, 169]);
  }
  evidence.materialComparables = stages.map(([label, layers]) => ({label, layers: describeLayers(layers)}));
}

function registerRoleFiles(role, known) {
  const base = role.layers.body.slice(0, -'parts/body.svg'.length);
  for (const file of role.inputFiles) known.set(base + file.path, file.sha256);
}

async function paintHostComparisons(session, catalog, model, withStandardOutfit, picks, sample, fullLayers, known, ledger, evidence) {
  if (round < 76) return [];
  const controls = session.comparisonHosts;
  insist(controls?.sourceRound === 75 && controls.catalogUrl === '/review-rounds/round-75/catalog.json'
    && controls.roles.map(host => host.id).join(',') === 'claude,grok', '缺少 Claude 或 Grok 冻结宿主');
  const hostCatalog = decode(await bytes(controls.catalogUrl, controls.catalogSha256));
  insist(hostCatalog.nativeHash === evidence.nativeHash, '宿主和本轮使用了不同原生几何');
  const hosts = controls.roles.map(({id, inputHash}) => {
    const host = hostCatalog.characters.find(role => role.id === id && role.inputHash === inputHash && role.ready);
    insist(host, `宿主冻结输入不一致 · ${id}`);
    registerRoleFiles(host, known);
    return host;
  });
  const composition = (selection, role) => withStandardOutfit(model.visualLayers(catalog, selection, role), selection, role);
  const comparison = {control:controls, cases:[], horizontal:[], switches:[]};
  const plays = [];
  const board = createBoard('08-host-mix', 'HC · Claude／Grok 同姿态前后实装', 1150, 1570, evidence);
  for (const [index, pick] of picks.entries()) {
    const {slots, contextId} = sample.selected[index];
    const pose = pick.native.__pose;
    const geometry = pick.native.__targetGeometryHash;
    const y = 67 + index * 497;
    label(board, `M${index + 1} · ${contextId} · ${pose} · ${slots.join(' + ')}`, 10, y);
    for (const [hostIndex, host] of hosts.entries()) {
      const selection = {...model.aiSelection(catalog), __pose:pose, __targetGeometryHash:geometry, __context:pick.native.__context};
      const excluded = controls.omittedLayers?.[host.id] ?? [];
      const baseline = composition(selection, host).filter(layer => !excluded.includes(layer.key));
      insist(baseline.some(layer => layer.key === 'body' && layer.poseVariant === pose && layer.targetGeometryHash === geometry),
        `${host.name} 缺同姿态的实际宿主身体 · ${pose}`);
      const replace = new Map(pick.mix.filter(layer => layer.ai && slots.includes(layer.key)).map(layer => [layer.key, layer]));
      const missing = slots.filter(key => !replace.has(key) || !baseline.some(layer => layer.key === key));
      const {changed, contactAdjustment} = assembleHostMix(baseline, replace, controls.bookAdapters?.[host.id]?.[pose], known);
      const caseId = `HC-${host.id.toUpperCase()}-M${index + 1}`;
      const x = 10 + hostIndex * 570;
      const stageOnly = [...replace.values()].filter(layer => layer.poseVariant === 'standard').map(layer => layer.key);
      label(board, `${host.name} 原装${excluded.length ? ' · 移开斧头' : ''}`, x, y + 18);
      label(board, `${host.name} 换入 ${id}${missing.length ? ' · 缺 ' + missing.join('/') : stageOnly.length ? ' · 原舞台 ' + stageOnly.join('/') : ''}`, x + 285, y + 18);
      await Promise.all([paint(board, baseline, known, x, y + 28, 2), paint(board, changed, known, x + 285, y + 28, 2)]);
      comparison.cases.push({caseId, host:host.id, hostInputHash:host.inputHash, donor:id, sourceCaseId:pick.selected.id,
        contextId, pose, targetGeometryHash:geometry, slots, missing, stageOnly, excludedSlots:excluded,
        ...(contactAdjustment ? {contactAdjustment} : {}),
        baseline:ledger(baseline).map(entry => ({...entry, owner:host.id})),
        mixed:ledger(changed).map(entry => ({...entry, owner:replace.has(entry.slot) ? id : host.id}))});
      plays.push({caseId, baseline, changed});
    }
  }
  const horizontal = createBoard('09-native-crosscheck', 'HX · 真实原生、Claude、Grok 与当前角色原生风格横评', 1720, 1182, evidence);
  const columns = [
    ...picks.map((pick, index) => ({label:`N${index + 1} · ${sample.selected[index].contextId}`, owner:'qq-show-native', layers:pick.base})),
    ...hosts.map(host => ({label:`${host.name} · R15 标准`, owner:host.id, layers:composition(model.aiSelection(catalog), host)})),
    {label:`${id} · F1`, owner:id, layers:fullLayers},
  ];
  const head=[35, 1, 68, 64];
  const cloth=[22, 64, 92, 94];
  for (const [index, column] of columns.entries()) {
    const x = 10 + index * 285;
    label(horizontal, column.label, x, 66);
    label(horizontal, '发束、耳根、发饰 · 4×', x, 552);
    label(horizontal, '衣料折面、袖腕和腰部 · 3×', x, 841);
    await Promise.all([paint(horizontal, column.layers, known, x, 77, 2),
      paint(horizontal, column.layers, known, x, 560, 4, head), paint(horizontal, column.layers, known, x, 850, 3, cloth)]);
    comparison.horizontal.push({name:column.label, owner:column.owner, layers:ledger(column.layers)});
  }
  evidence.hostComparison = comparison;
  return plays;
}

async function hostWristSupplement(plays, known, evidence) {
  const caseId = 'HC-GROK-M2';
  const current = plays.find(play => play.caseId === caseId);
  const actual = evidence.hostComparison.cases.find(entry => entry.caseId === caseId);
  insist(current && actual.slots.includes('hands'), '指定的宿主复验中没有替换手部');
  const crop = [38, 90, 35, 58];
  const ctx = createBoard('host-wrist-supplement', 'Grok 左下手、袖口和斧柄 · 同一舞台坐标', 1320, 804, evidence);
  label(ctx, `${caseId} · ${actual.pose} · session ${evidence.sessionHash}`, 10, 55, 12);
  const composed = ['body','top','hands','prop','fingers'];
  const views = [
    ['Grok 原装低手', current.baseline],
    [`Grok 换入 ${id}`, current.changed],
    ['同位保留体、衣、手、持物、覆指', current.changed.filter(layer => composed.includes(layer.key))],
  ];
  for (const [index, [title, layers]] of views.entries()) {
    const x = 10 + index * 435;
    label(ctx, `${title} · 舞台 [${crop.join(', ')}] · SVG 12×`, x, 78);
    await paint(ctx, layers, known, x, 90, 12, crop);
  }
  exportSupplement(ctx.canvas, '保存 Grok 持物接触补证', `fashion-${version.toLowerCase()}-${id}-host-wrist-supplement.png`);
}

async function hostContactSupplement(caseId, region, plays, known, evidence) {
  const handsOn = plays.find(play => play.caseId === caseId);
  const actual = evidence.hostComparison.cases.find(item => item.caseId === caseId);
  insist(handsOn && actual?.slots.includes('hands'), '指定宿主案例未装入角色双手');
  await paintHostContactBoard(handsOn, actual, region, known, evidence);
}

async function paintHostContactBoard(handsOn, actual, region, known, evidence) {
  const waist = region === 'host-waist';
  const previous = region === 'previous-host-contact';
  const crop = waist ? [40, 85, 60, 45] : [35, 90, 45, 65];
  const scale = 8;
  const contactLayers = new Set(waist ? ['body', 'top', 'bottom', 'hands'] : ['body', 'top', 'hands', 'prop', 'fingers']);
  const panelWidth = crop[2] * scale + 20;
  const title = waist ? '宿主上衣与裙腰接缝 · 同位置比较' : '宿主双手与持物接触 · 同位置比较';
  const ctx = createBoard('host-contact-supplement', title, panelWidth * 3 + 5, crop[3] * scale + 106, evidence);
  label(ctx, `${actual.caseId} · ${actual.pose} · [${crop.join(', ')}] · SVG ${scale}×`, 10, 55, 12);
  const views = [
    [previous ? '上一轮实际换入' : '宿主原装', handsOn.baseline],
    [previous ? '本轮同位置复验' : `宿主换入 ${id}`, handsOn.changed],
    [waist ? '换入后 · 身体、上装、下装和手' : '换入后 · 身体、衣袖、掌指和持物', handsOn.changed.filter(layer => contactLayers.has(layer.key))],
  ];
  for (const [index, [title, layers]] of views.entries()) {
    const x = 10 + index * panelWidth;
    label(ctx, title, x, 79);
    await paint(ctx, layers, known, x, 92, scale, crop);
  }
  exportSupplement(ctx.canvas, waist ? '保存宿主腰部接缝补证' : '保存宿主掌指接触补证',
    `fashion-${version.toLowerCase()}-${id}-${actual.caseId.toLowerCase()}-${previous ? 'regression' : 'contact'}-supplement.png`);
}

async function seedLegContactSupplement(pick, plays, known, evidence) {
  insist(pick.selected.slot === 'bottom', '指定的 Seed 案例中没有下装替换');
  const crop = [45,120,40,42];
  const ctx = createBoard('leg-contact-supplement', 'Seed 固定下装与腿环接触 · 同一舞台坐标', 1990, 1138, evidence);
  label(ctx, `${pick.selected.id} · session ${evidence.sessionHash} · [${crop.join(', ')}] · SVG 12×`, 10, 55, 12);
  const hosts = plays.filter(play => /-M1$/.test(play.caseId));
  const views = [
    [['N1 原生',pick.base],['M1 实装',pick.mix],['同位仅 AI 下装',pick.mix.filter(layer => layer.key === 'bottom' && layer.ai)]],
    hosts.flatMap(play => [[`${play.caseId} 原装`,play.baseline],[`${play.caseId} 换入`,play.changed]]),
  ];
  for (const [row, columns] of views.entries()) {
    for (const [index, [title, layers]] of columns.entries()) {
      const x = 10 + index * 495;
      const y = 75 + row * 531;
      label(ctx, title, x, y);
      await paint(ctx, layers, known, x, y + 12, 12, crop);
    }
  }
  exportSupplement(ctx.canvas, '保存 Seed 腿环接触补证', `fashion-${version.toLowerCase()}-seed-leg-contact-supplement.png`);
}

async function seedLegRegressionSupplement(previous, renderLayers, known, evidence) {
  const stored = decode(await bytes(previous.evidence));
  const original = stored.cases[0];
  insist(original.caseId === 'seed--r76--bottom--n1' && original.native.__pose === 'native-body-1', 'Seed 原腿环复验必须沿用 R16 的具体下装案例');
  const hydrate = layer => {
    insist(/^[a-f0-9]{64}$/.test(layer.sha256) && !layer.transform && /^\/review-rounds\/round-7[5-7]\/assets\/ai\/(seed|claude|grok)\//.test(layer.path),
      'Seed 腿环图层无法按相同位置复验');
    known.set(layer.path, layer.sha256);
    return {key:layer.slot, src:layer.path, ai:true};
  };
  const oldBottom = original.mixedLayers.find(layer => layer.slot === 'bottom' && layer.source === 'ai');
  const withOldBottom = renderLayers(original.native).map(layer => layer.key === 'bottom' ? hydrate(oldBottom) : layer);
  const current = renderLayers(original.mixed);
  const crop = [45,120,40,42];
  const ctx = createBoard('leg-contact-regression-supplement', 'Seed R16 固定腿环复验 · 前 / 后', 1990, 1138, evidence);
  label(ctx, `${original.caseId} · session ${evidence.sessionHash} · [${crop.join(', ')}] · SVG 12×`, 10, 55, 12);
  const views = [
    [['R16 M1',withOldBottom],['R17 原案复装',current],['R17 同位下装',current.filter(layer => layer.key === 'bottom' && layer.ai)]],
    previous.hostCases.filter(row => row.sourceCaseId === original.caseId).flatMap(row => [
      [`R16 ${row.host} 原混搭`,row.previousLayers.map(hydrate)],[`R17 ${row.host} 原案复装`,row.after.map(hydrate)],
    ]),
  ];
  for (const [row, columns] of views.entries()) for (const [index, [title, layers]] of columns.entries()) {
    const x = 10 + index * 495;
    const y = 75 + row * 531;
    label(ctx, title, x, y);
    await paint(ctx, layers, known, x, y+12, 12, crop);
  }
  exportSupplement(ctx.canvas, '保存 Seed 固定腿环复验', `fashion-${version.toLowerCase()}-seed-leg-contact-regression-supplement.png`);
}

async function skirtCoverageSupplement(pick, plays, known, evidence) {
  const hosts = plays.filter(play => play.caseId.endsWith('-M2'));
  insist(pick.selected.id === 'hunyuan--r79--pair-top_bottom--n5' && hosts.length === 2,
    '裙片覆盖补证必须复用混元 R19 M2 及两位宿主');
  const crop = [12,88,116,138];
  const scale = 4;
  const board = createBoard('skirt-coverage-supplement', '混元 R19 M2 · 裙片和交叉腿覆盖', 1922, 1780, evidence);
  label(board, `${pick.selected.id} · [${crop.join(', ')}] · 4× · ${evidence.sessionHash}`, 10, 54, 12);
  const cases = [['N2 原生',pick.base], ['M2 混元',pick.mix], ...hosts.map(host => {
    const actual = evidence.hostComparison.cases.find(entry => entry.caseId === host.caseId);
    const stageOnly = actual.stageOnly.length ? '舞台对位 ' + actual.stageOnly.join(', ') : '无舞台对位';
    return [`${host.caseId} · ${stageOnly}`,host.changed];
  })];
  const views = [['保留实际全层', layers => layers], ['同位仅下装', layers => layers.filter(layer => layer.key === 'bottom')],
    ['同位仅身体', layers => layers.filter(layer => layer.key === 'body')]];
  for (const [row, [view, isolate]] of views.entries()) {
    for (const [column, [name,layers]] of cases.entries()) {
      const x = 10 + column * 478;
      const y = 75 + row * 565;
      label(board, `${name} · ${view}`, x, y, 12);
      await paint(board, isolate(layers), known, x, y + 12, scale, crop);
    }
  }
  exportSupplement(board.canvas, '保存混元裙片覆盖复验', 'fashion-r19-hunyuan-skirt-coverage-supplement.png');
}

async function paintReview() {
  insist(Number.isInteger(round) && round >= 66 && round <= 90 && /^[a-z]+$/.test(id || ''), '轮次或角色参数无效');
  const base = `/review-rounds/round-${round}/`;
  const sessionBytes = await bytes(base + 'session.json');
  const session = decode(sessionBytes);
  insist(session.round === round && session.modelUrl === base + 'review-model.mjs' && session.catalogUrl === base + 'catalog.json', '冻结会话与轮次不一致');
  const sessionHash = await hash(sessionBytes);
  const [catalogBytes, modelBytes, sampleBytes, outfitBytes] = await Promise.all([
    bytes(session.catalogUrl, session.catalogSnapshotHash),
    bytes(session.modelUrl, session.renderModelHash),
    bytes(session.formalSampleUrl, session.formalSampleSha256),
    bytes(session.standardOutfitUrl, session.standardOutfitHash),
  ]);
  const catalog = decode(catalogBytes);
  const sample = decode(sampleBytes);
  insist(catalog.nativeHash === session.nativeHash && sample.seed === session.seed && sample.nativeHash === session.nativeHash, '评分样本与冻结轮次不一致');
  if (session.artDirection) await bytes(base + 'rating-rules/ART_DIRECTION.md', session.artDirection.sha256);
  catalog.reviewSession = session;
  const moduleUrl = URL.createObjectURL(new Blob([modelBytes], {type: 'text/javascript'}));
  let model;
  try { model = await import(/* @vite-ignore */ moduleUrl); }
  finally { URL.revokeObjectURL(moduleUrl); }
  const outfitUrl = URL.createObjectURL(new Blob([outfitBytes], {type: 'text/javascript'}));
  let withStandardOutfit;
  try { ({withStandardOutfit} = await import(/* @vite-ignore */ outfitUrl)); }
  finally { URL.revokeObjectURL(outfitUrl); }
  const character = catalog.characters.find(role => role.id === id);
  insist(character?.ready, '角色未冻结');
  const known = new Map();
  registerRoleFiles(character, known);
  for (const slot of catalog.slots) for (const native of slot.native) {
    known.set(native.src, native.svgSha256);
    for (const part of native.physicalParts || []) known.set(part.src, part.svgSha256);
  }
  const evidence = {
    version, round, role: id, url: location.href, seed: session.seed, inputHash: character.inputHash,
    nativeHash: session.nativeHash, renderModelHash: session.renderModelHash, standardOutfitHash: session.standardOutfitHash,
    artDirectionHash: session.artDirection?.sha256 ?? null, sessionHash, sampleHash: session.formalSampleSha256,
    cases: [], references: [...character.referenceSources, character.bodyReference],
    ...(character.drawingStudies ? {drawingStudies:character.drawingStudies} : {}),
  };
  const ledger = layers => layers.map(layer => ({
    slot: layer.key, source: layer.ai ? 'ai' : 'native', candidate: layer.id ?? null,
    pose: layer.poseVariant ?? null, sourceIds: layer.sources ?? null,
    path: layer.src, sha256: known.get(layer.src), transform: layer.transform ?? null, assembly: layer.assembly ?? null,
    ...(layer.contactShadow ? {contactShadow:{...layer.contactShadow, sha256:known.get(layer.contactShadow.src)}} : {}),
  }));
  const renderLayers = selection => withStandardOutfit(model.visualLayers(catalog, selection, character), selection, character);
  const cases = model.makeCases(catalog, character);
  const groupKeys = [...new Set(cases.map(value => value.kind + ':' + value.slot))];
  const picks = sample.basic.split(',').map(value => {
    const [group, context] = value.split('-').map(Number);
    const selected = cases.find(entry => (entry.kind + ':' + entry.slot) === groupKeys[group] && entry.context === context - 1);
    insist(selected && selected.kind !== 'all-ai', `冻结样本不存在 · ${value}`);
    const native = model.nativeBaseline(catalog, selected.selection, selected.context);
    return {selected, native, base: model.visualLayers(catalog, native, character), mix: model.visualLayers(catalog, selected.selection, character)};
  });
  const full = cases.find(entry => entry.kind === 'all-ai');
  const fullLayers = renderLayers(full.selection);
  const standardBody = model.standardMannequinLayers(character).map(layer => ({...layer, ai: true}));
  if (query.get('detail') === 'cat-ears-and-hand' && id === 'gemini') {
    await geminiSupplement(picks[0], character, standardBody, known, evidence);
    return;
  }
  if (query.get('detail') === 'shoulder' && id === 'qwen') {
    await qwenShoulderSupplement(character, fullLayers, known, evidence);
    return;
  }
  if (query.get('detail') === 'hair-and-trim' && id === 'qwen' && round === 70) {
    await qwenHairSupplement(picks[1], fullLayers, known, evidence);
    return;
  }
  if (query.get('detail') === 'ponytail' && id === 'seed' && [70, 73].includes(round)) {
    await seedPonytailSupplement(picks[1], fullLayers, known, evidence, round === 73 ? [0, 0, 140, 144] : undefined);
    return;
  }
  if (query.get('detail') === 'hair-regression' && round === 71 && (id === 'qwen' || id === 'seed')) {
    const priorHair = await retainedR10HairSelection(renderLayers, evidence);
    const renderSupplement = id === 'qwen' ? qwenHairSupplement : seedPonytailSupplement;
    await renderSupplement(priorHair, fullLayers, known, evidence);
    return;
  }
  if (query.get('detail') === 'low-wrist' && id === 'grok' && round === 71) {
    await grokWristSupplement(picks[2], known, evidence);
    return;
  }
  if (query.get('detail') === 'low-wrist-regression' && id === 'grok' && round === 72) {
    const prior = decode(await bytes('/workplace/LLM-show-fashion/results/R11/grok/browser/evidence.json'));
    const entry = prior.cases[2];
    insist(prior.round === 71 && prior.role === id && prior.nativeHash === evidence.nativeHash
      && entry?.caseId === 'grok--r71--pair-top_hands--n5', '复验必须复用 R11 固定的袖腕组合');
    await grokWristSupplement({selected: {id: entry.caseId}, base: renderLayers(entry.native), mix: renderLayers(entry.mixed),
      caption: 'R11 M3 固定搭配 · R12 实际图层复验'}, known, evidence);
    return;
  }
  if (query.get('detail') === 'left-curl' && id === 'deepseek' && round >= 72) {
    await deepseekCurlSupplement(fullLayers, known, evidence);
    return;
  }
  if (query.get('detail') === 'head-seams' && round >= 76) {
    await headSeamsSupplement(picks[0].base, fullLayers, known, evidence);
    return;
  }
  if (query.get('detail') === 'fixed-hair' && id === 'minimax' && round === 77) {
    const old = decode(await bytes('/workplace/LLM-show-fashion/results/R16/minimax/browser/evidence.json'));
    const hair = old.cases[2];
    insist(hair.caseId === 'minimax--r76--pair-back-hair_front-hair--n5' && hair.native.__pose === 'native-body-3' && old.nativeHash === evidence.nativeHash,
      'MiniMax 标注复验必须沿用 R16 固定前后发实际案例');
    await headSeamsSupplement(renderLayers(hair.native), renderLayers(hair.mixed), known, evidence, hair.caseId);
    return;
  }
  if (query.get('detail') === 'body-hands' && id === 'minimax' && round >= 68) {
    await minimaxBodySupplement(standardBody, fullLayers, known, evidence);
    return;
  }
  const mix = createBoard('01-mix', '三对原生与局部混搭', 1738, 536, evidence);
  for (const [index, pick] of picks.entries()) {
    const x = 10 + index * 575;
    label(mix, `N${index + 1} / M${index + 1} · ${pick.selected.id}`, x, 67);
    await paint(mix, pick.base, known, x, 78, 2);
    await paint(mix, pick.mix, known, x + 285, 78, 2);
    evidence.cases.push({pair: index + 1, caseId: pick.selected.id, native: pick.native, mixed: pick.selected.selection, nativeLayers: ledger(pick.base), mixedLayers: ledger(pick.mix)});
  }
  const identity = createBoard('02-identity', 'F1、立绘、三视图与体块', 1610, 548, evidence);
  for (const [text, x] of [['标准立绘', 10], ['F1 · 全套', 295], ['独立素体', 580], ['A-Pose 正侧背', 865], ['体块与木偶', 1240]]) label(identity, text, x, 67);
  await Promise.all([
    reference(identity, character.reference, known, 10, 78, 280, 452),
    paint(identity, fullLayers, known, 295, 78, 2),
    paint(identity, standardBody, known, 580, 78, 2),
    reference(identity, character.referenceSources.find(value => value.kind === 'turnaround').url, known, 865, 78, 370, 452),
    reference(identity, character.bodyReference.url, known, 1240, 78, 355, 452),
  ]);
  evidence.full = {caseId: full.id, selection: full.selection, layers: ledger(fullLayers)};
  evidence.standardBody = {layers: ledger(standardBody)};

  const body = createBoard('03-native-body', '原生默认、托掌与近脸抬腕', 1150, 536, evidence);
  const comparables = [
    ['独立素体', standardBody, 'authored'],
    ...['native-body-1', 'native-body-8', 'native-body-9'].map(key => [key, chooseNativeBody(catalog, model, character, key), key]),
  ];
  for (const [i, [caption, layers]] of comparables.entries()) {
    label(body, caption, 10 + i * 285, 67);
    await paint(body, layers, known, 10 + i * 285, 78, 2);
  }
  evidence.nativeComparables = comparables.slice(1).map(([label, layers]) => ({label, layers: ledger(layers)}));
  const detail = createBoard('04-detail', '独立素体与 F1 · SVG 直接放大', 1710, 1430, evidence);
  label(detail, '独立素体 ×6', 10, 64);
  label(detail, 'F1 ×6', 860, 64);
  await Promise.all([paint(detail, standardBody, known, 10, 72, 6), paint(detail, fullLayers, known, 860, 72, 6)]);
  const visualBaseline = session.priorHumanVisuals && decode(await bytes(session.priorHumanVisuals.url, session.priorHumanVisuals.sha256));
  if (visualBaseline) insist(visualBaseline.round === round - 1 && visualBaseline.characters?.[id], 'R15 人评版对照图缺失');
  const userBaseline = session.initialUserBaseline && decode(await bytes(session.initialUserBaseline.url, session.initialUserBaseline.sha256));
  if (userBaseline) insist(userBaseline.nextRound === round && userBaseline.characters?.[id], 'R20 用户起点图稿缺失');
  const previous = await paintPreviousCases(evidence, known, renderLayers, ledger, fullLayers, standardBody,
    visualBaseline?.characters[id], session.comparisonHosts, userBaseline?.characters[id]);
  if (previous) evidence.priorRegression = previous;
  if (query.get('detail') === 'previous-host-contact' && round >= 82) {
    insist(!download.hidden, '未找到指定的上轮宿主掌指案例');
    return;
  }
  if (query.get('detail') === 'leg-contact-regression' && id === 'seed' && round === 77) {
    await seedLegRegressionSupplement(previous, renderLayers, known, evidence);
    return;
  }
  await paintMaterialComparison(picks, fullLayers, known, ledger, evidence);
  const hostPlays = await paintHostComparisons(session, catalog, model, withStandardOutfit, picks, sample, fullLayers, known, ledger, evidence);
  if (query.get('detail') === 'skirt-coverage' && id === 'hunyuan' && round === 79) {
    await skirtCoverageSupplement(picks[1], hostPlays, known, evidence);
    return;
  }
  if (query.get('detail') === 'host-hand' && round === 76) {
    await hostWristSupplement(hostPlays, known, evidence);
    return;
  }
  if (['host-contact','host-waist'].includes(query.get('detail')) && round >= 81) {
    await hostContactSupplement(query.get('hostCase'), query.get('detail'), hostPlays, known, evidence);
    return;
  }
  if (query.get('detail') === 'leg-contact' && id === 'seed' && round >= 76) {
    await seedLegContactSupplement(picks[0], hostPlays, known, evidence);
    return;
  }
  switchButton.hidden = false;
  status.textContent = '图证已绘制。请执行换件切换后导出。';
  status.dataset.state = 'ready';
  switchButton.addEventListener('click', async () => {
    switchButton.disabled = true;
    try {
      const current = document.createElement('canvas');
      current.width = 420;
      current.height = 678;
      current.setAttribute('aria-label', '正在切换的实际衣橱画面');
      const ctx = current.getContext('2d');
      live.replaceChildren(current);
      const afterPaint = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      evidence.switches = [];
      for (const pick of picks) {
        for (const [selection, layers] of [[pick.native, pick.base], [pick.selected.selection, pick.mix]]) {
          await paint(ctx, layers, known, 0, 0, 3);
          await afterPaint();
          evidence.switches.push({caseId: pick.selected.id, selection, layers: ledger(layers)});
        }
      }
      for (const play of hostPlays) {
        for (const [mode, layers] of [['host',play.baseline], ['mixed',play.changed]]) {
          await paint(ctx, layers, known, 0, 0, 3);
          await afterPaint();
          evidence.hostComparison.switches.push({caseId:play.caseId, mode});
        }
      }
      const faces = createBoard('05-switch', '原生脸与原生表情的独立切换', 1718, 398, evidence);
      const native = picks[0].native;
      const switches = [
        ['标准 F1', full.selection], ['仅换原生脸', {...full.selection, face: native.face}],
        ['恢复角色脸', full.selection], ['仅换原生表情', {...full.selection, features: native.features}],
        ['复原角色表情', full.selection],
      ];
      for (const [i, [labelText, selection]] of switches.entries()) {
        const layers = renderLayers(selection);
        await paint(ctx, layers, known, 0, 0, 3);
        await afterPaint();
        label(faces, labelText, 10 + i * 341, 64);
        await paint(faces, layers, known, 10 + i * 341, 74, 4, [29, 4, 83, 79]);
        evidence.switches.push({step: labelText, selection, layers: ledger(layers)});
      }
      live.replaceChildren();
      download.hidden = false;
      status.textContent = `已完成三个原生/混搭切换、独立换脸和独立换表情${hostPlays.length ? '、Claude 和 Grok 六组上身切换' : ''}。`;
      status.dataset.state = 'evidence-ready';
    } catch (error) { showError(error); }
  }, {once: true});

  download.addEventListener('click', () => {
    const sheets = Object.fromEntries(Object.entries(captured).map(([key, canvas]) => [key, canvas.toDataURL('image/png')]));
    const url = URL.createObjectURL(new Blob([JSON.stringify({...evidence, sheets})], {type: 'application/json'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = `fashion-${version.toLowerCase()}-${id}-proof.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}

function showError(error) {
  status.textContent = error.message;
  status.dataset.state = 'error';
}

paintReview().catch(showError);

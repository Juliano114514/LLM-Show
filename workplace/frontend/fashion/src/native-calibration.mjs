import {nativeSelection, visualLayers} from './review-model.mjs';

const round = Number(new URLSearchParams(location.search).get('round'));
const status = document.querySelector('#status');
const download = document.querySelector('#download');
const board = document.querySelector('#board');
const accessoryDownload = document.querySelector('#download-accessories');
const accessoryBoard = document.querySelector('#accessories');
const images = new Map();

async function json(url, fallback) {
  let response = await fetch(url, {cache: 'no-store'});
  if (fallback && (response.status === 404 || (response.ok && !response.headers.get('content-type')?.includes('application/json')))) {
    url = fallback;
    response = await fetch(url, {cache: 'no-store'});
  }
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error(`读取失败 · ${url}`);
  return response.json();
}

function load(src) {
  if (!images.has(src)) {
    images.set(src, (async () => {
      if (!src.startsWith('/native/')) throw new Error(`校准图含非原生资源 · ${src}`);
      const image = new Image();
      image.src = src;
      await image.decode();
      return image;
    })());
  }
  return images.get(src);
}

async function drawLayers(ctx, layers, x, y, scale, crop = [0, 0, 140, 226]) {
  const sources = await Promise.all(layers.map(layer => load(layer.src)));
  ctx.fillStyle = '#fff';
  ctx.fillRect(x, y, crop[2] * scale, crop[3] * scale);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, crop[2] * scale, crop[3] * scale);
  ctx.clip();
  ctx.translate(x - crop[0] * scale, y - crop[1] * scale);
  ctx.scale(scale, scale);
  for (const [i, layer] of layers.entries()) {
    ctx.save();
    const offsets = layer.poseBinding?.offsets;
    if (offsets) {
      ctx.translate(offsets[0], offsets[1]);
      ctx.rotate(offsets[2] * Math.PI / 180);
    }
    ctx.drawImage(sources[i], 0, 0, 140, 226);
    ctx.restore();
  }
  ctx.restore();
}

function enableDownload(button, canvas, filename) {
  button.hidden = false;
  button.addEventListener('click', () => {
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

async function drawAccessoryComparison(catalog, session) {
  accessoryBoard.width = 1146;
  accessoryBoard.height = 50 + session.contexts.length * 290;
  const ctx = accessoryBoard.getContext('2d');
  ctx.fillStyle = '#f4eff6';
  ctx.fillRect(0, 0, accessoryBoard.width, accessoryBoard.height);
  ctx.fillStyle = '#302737';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(`Fashion R${String(round - 60).padStart(2, '0')} · seed ${session.seed}`, 12, 25);

  for (const [i, entry] of session.contexts.entries()) {
    const accessory = entry.assemblyAudit.accessory;
    const layers = visualLayers(catalog, nativeSelection(catalog, i), {});
    const isolated = layers.filter(layer => layer.key === 'headwear');
    if (isolated.length !== 1 || isolated[0].src !== accessory.src) {
      throw new Error(`原生配饰与抽样记录不一致 · ${entry.id}`);
    }
    const crop = [55, Math.floor(accessory.bounds.top - 6), 30, 19];
    const y = 51 + i * 290;
    ctx.fillStyle = '#302737';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(`${entry.id.toUpperCase()} · ${accessory.id} · ${accessory.sources.join(', ')} · ${accessory.src} · SHA-256 ${accessory.svgSha256}`, 12, y);
    const columns = [
      ['佩戴', layers],
      ['不佩戴', layers.filter(layer => layer.key !== 'headwear')],
      ['原配饰', isolated],
    ];
    for (const [col, [label, visibleLayers]] of columns.entries()) {
      const x = 12 + col * 378;
      ctx.fillStyle = '#302737';
      ctx.fillText(`${label} · 同一舞台坐标 (${crop[0]}, ${crop[1]}) · 12×`, x, y + 21);
      await drawLayers(ctx, visibleLayers, x, y + 29, 12, crop);
    }
  }
  accessoryBoard.hidden = false;
  enableDownload(accessoryDownload, accessoryBoard, `fashion-r${round}-native-accessories.png`);
}

async function render() {
  if (!Number.isInteger(round) || round < 66 || round > 95) throw new Error('请输入 R06–R35 对应的原轮次');
  const results = '/workplace/LLM-show-fashion/results';
  const version = `R${String(round - 60).padStart(2, '0')}`;
  const [catalog, session] = await Promise.all([
    json('/catalog.json'),
    json(`${results}/${version}/scoring/native-draw.json`, `${results}/archived/rounds/sessions/round-${round}.json`),
  ]);
  if (catalog.nativeHash !== session.nativeHash || session.round !== round || session.contexts.length !== 5) {
    throw new Error('原生目录与本轮抽样不一致');
  }
  catalog.reviewSession = session;
  board.width = 1146;
  const showAccessories = session.contextPolicy?.accessoryPool?.length > 0;
  board.height = showAccessories ? 1028 : 840;
  const ctx = board.getContext('2d');
  ctx.fillStyle = '#f4eff6';
  ctx.fillRect(0, 0, board.width, board.height);
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillStyle = '#302737';
  ctx.fillText(`Fashion R${String(round - 60).padStart(2, '0')} · seed ${session.seed}`, 12, 24);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(`原生目录 SHA-256 ${session.nativeHash}`, 12, 44);
  const columnWidth = 210;
  for (const [i, entry] of session.contexts.entries()) {
    const layers = visualLayers(catalog, nativeSelection(catalog, i), {});
    const x = 12 + i * 225;
    await drawLayers(ctx, layers, x, 132, 1.5);
    await drawLayers(ctx, layers.filter(layer => ['body', 'face', 'features', 'hands'].includes(layer.key)), x, 484, 1.5);
    ctx.fillStyle = '#302737';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText(`${entry.id.toUpperCase()} · ${entry.sources.body.id}`, x, 72, columnWidth);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(`${entry.sources.top.id} / ${entry.sources.bottom.id} / ${entry.sources.shoes.id}`, x, 91, columnWidth);
    ctx.fillText(`${entry.sources['back-hair'].id} / ${entry.sources.face.id} / ${entry.sources.hands.id}`, x, 107, columnWidth);
    if (entry.assemblyAudit.accessory) {
      ctx.fillText(`${entry.assemblyAudit.accessory.id} / ${entry.assemblyAudit.accessory.sources.join(', ')}`, x, 123, columnWidth);
    }
    if (showAccessories) {
      ctx.fillText('同一姿态头面配饰 · SVG 3×', x, 842);
      await drawLayers(ctx, layers, x, 850, 3, [35, 0, 70, 56]);
    }
  }
  if (showAccessories) await drawAccessoryComparison(catalog, session);
  status.textContent = '五套原生搭配及素体已绘制，等待评委确认';
  status.dataset.state = 'ready';
  enableDownload(download, board, `fashion-r${round}-native-calibration.png`);
}

render().catch(error => {
  status.textContent = error.message;
  status.dataset.state = 'error';
});

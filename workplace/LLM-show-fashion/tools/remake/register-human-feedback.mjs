import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const root = path.resolve('.');
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const out = path.join(root, 'results/R21/scoring');
await fs.mkdir(out, {recursive: true});

// The user's R20 human review text is the direct input that opens this cycle.
const sourceFile = path.join(root, 'results/R20 人评.txt');
const sourceBytes = await fs.readFile(sourceFile);
const sourceSha256 = sha(sourceBytes);
await fs.writeFile(path.join(out, 'human-feedback-source.txt'), sourceBytes);

// The annotated originals the user attached with that review are the per-role
// illustrations. Each is copied with its own hash so no finding can point at a
// changed or substituted image.
const names = [
  'human-kimi-layering.png', 'human-kimi-pose.png', 'human-seed-layering.png',
  'human-hunyuan-layering.png', 'human-minimax-layering.png',
  'human-llama-layering.png', 'human-mistral-layering.png',
];
const registered = {};
for (const name of names) {
  const bytes = await fs.readFile(path.join(root, 'results/R20/scoring', name));
  await fs.writeFile(path.join(out, name), bytes);
  registered[name] = sha(bytes);
}
const art = name => ({source: 'scoring/' + name, sourceSha256: registered[name]});

const items = [
  {
    id: 'HUM-R20-NATIVE-PRECISION', roles: ['*'], stage: 'R20 human priority',
    observation: '最高优先级：像素级复刻原生画风。本轮 ai 娘的融入度和还原度，全体扣 10 分后再开始迭代。没有换姿势的需求，因此原生姿势下的褶皱、交互和肢体的物理互动需要重点关注。',
    action: '以契合原生姿势为优化优先级，不管是纹理、轮廓、走向、褶皱、层次、高光阴影等，不要像一堆面条一样的没有层次的排列。核心要求：像素级复刻原生画风、纹理、轮廓、走向、褶皱、层次、高光阴影。',
    regression: '沿人评标注逐部件列适用原生 ID，比正常尺寸与同位放大，写明可见差距、评分分项、改法和复验。',
  },
  {
    id: 'HUM-R20-KIMI-HAND', roles: ['kimi'], stage: 'R20 human per-role',
    observation: '红色标注的手需要调整，现在手畸形了，-3 分。',
    action: '按红色标注重画该手：掌指关节、指列长度与握持方向要成立，不能畸形。',
    regression: '同标注位置复核掌指外轮廓与袖口接触，并核另一只手未被连带改坏。',
    ...art('human-kimi-layering.png'),
  },
  {
    id: 'HUM-R20-KIMI-LAYERING', roles: ['kimi'], stage: 'R20 human per-role',
    observation: '轮廓有点外扩，层次有点乱，请根据我画出来的层次处理好肩、颈、胸、袖子、袖口的花边、裙子的层次等，需要像素级复刻。',
    action: '按标注重排肩/颈/胸/袖/袖口花边/裙的层次与轮廓，收窄外扩，层次要有主次。',
    regression: '同标注复核各层轮廓与层序，确认外扩收回且没有新的层序穿插。',
    ...art('human-kimi-layering.png'),
  },
  {
    id: 'HUM-R20-KIMI-HAIR', roles: ['kimi'], stage: 'R20 human per-role',
    observation: '头发还是一大片，轮廓和发丝细节都要改，需要像素级复刻原生发型的笔触和画风，重画一遍发丝的细节，以对齐 kimi 的标准立绘，-3 分。',
    action: '重画发丝：要有主束/次束、暗谷、反光、渐细细丝，轮廓对齐标准立绘，不要整块正片。',
    regression: '同位置比 1× 与放大，核发顶轮廓、耳后出根、尾端收尖是否不再成片。',
    ...art('human-kimi-pose.png'),
  },
  {
    id: 'HUM-R20-KIMI-HEADWEAR', roles: ['kimi'], stage: 'R20 human per-role',
    observation: '头饰的位置有问题，请参考我绘制的轮廓图。',
    action: '按标注轮廓调整头饰佩戴位置与贴合，不得浮空或压错发面。',
    regression: '同标注复核头饰与发面的遮挡、接触压影与挂点。',
    ...art('human-kimi-pose.png'),
  },
  {
    id: 'HUM-R20-SEED-HAIR', roles: ['seed'], stage: 'R20 human per-role',
    observation: '头发丝是一坨，需要像素级复刻原生发型的笔触和画风，重画一遍发丝的细节，以对齐标准立绘以及原生画风，头发轮廓有点炸，像头盔，请根据我给的参考图调整位置和大小，因为头发多扣 5 分。',
    action: '重画发丝并按参考图调整头发轮廓的位置与大小，去掉头盔感与外炸。',
    regression: '同参考图复核发顶轮廓、两翼包络与尾端，确认不再像头盔。',
    ...art('human-seed-layering.png'),
  },
  {
    id: 'HUM-R20-SEED-GARMENT', roles: ['seed'], stage: 'R20 human per-role',
    observation: '衣服的细节，袖口，领口，裙子层次都还是非常灾难，请考虑其布料质感、物理交互、上身层次以及立体形状，需要像素级还原质感和效果，-3 分。',
    action: '重建袖口/领口/裙层：区分布料质感、物理交互与上身层次，做出立体形状而不是平板。',
    regression: '同位置复核领口/袖口/裙层三处的质感与层序，并核受力起点。',
    ...art('human-seed-layering.png'),
  },
  {
    id: 'HUM-R20-SEED-VEST', roles: ['seed'], stage: 'R20 human per-role',
    observation: '背心的形不错，就是太粗糙了，需要进行彻底的细化，不然完全没法看。',
    action: '保留背心的形，彻底细化其面料、缝合、暗边与高光。',
    regression: '同位置放大复核背心面料与缝合细节，确认形未被改坏。',
    ...art('human-seed-layering.png'),
  },
  {
    id: 'HUM-R20-SEED-PLUSH', roles: ['seed'], stage: 'R20 human per-role',
    observation: '豆包怎么秃顶了，请最大限度还原立绘中的形象，谢谢。',
    action: '按立绘还原豆包（球形玩偶）的完整形象，不得秃顶或缺部件。',
    regression: '同位置复核玩偶形状、表面与手持接触点。',
    ...art('human-seed-layering.png'),
  },
  {
    id: 'HUM-R20-HUNYUAN-BULK', roles: ['hunyuan'], stage: 'R20 human per-role',
    observation: '人有点太臃肿了，衣服的垂坠感要强调一下，不能让人显得胖胖的，这件衣服宽大，但是应该修身一点。',
    action: '收窄体量感并强调垂坠：衣服宽大但身形要修身，不要显胖。',
    regression: '同位置复核整体体量与垂坠线，核肩胸腰髋的收放关系。',
    ...art('human-hunyuan-layering.png'),
  },
  {
    id: 'HUM-R20-HUNYUAN-HAIR', roles: ['hunyuan'], stage: 'R20 human per-role',
    observation: '后发到腰那里只剩几根了，改一下，前发的轮廓和走向也要调整以下，参考原生的头发走向和笔触。',
    action: '补足后发到腰的发量并重排；按原生走向与笔触调整前发轮廓与走向。',
    regression: '同位置复核后发量感与前发走向，比原生同位笔触。',
    ...art('human-hunyuan-layering.png'),
  },
  {
    id: 'HUM-R20-HUNYUAN-PIN', roles: ['hunyuan'], stage: 'R20 human per-role',
    observation: '簪子簪了一坨，请细化。',
    action: '细化簪体：分件、转面、金属反光与挂坠接根。',
    regression: '同位置放大复核簪体转面与坠饰挂点。',
    ...art('human-hunyuan-layering.png'),
  },
  {
    id: 'HUM-R20-HUNYUAN-MATERIAL', roles: ['hunyuan'], stage: 'R20 human per-role',
    observation: '请注意像素级复刻、模仿原生的质感、转折、褶皱等。',
    action: '按原生同位参照复刻质感、转折与褶皱，不要平涂。',
    regression: '同位 1× 与放大复核质感转折褶皱三处。',
    ...art('human-hunyuan-layering.png'),
  },
  {
    id: 'HUM-R20-LLAMA-DETAIL', roles: ['llama'], stage: 'R20 human per-role',
    observation: '大致轮廓没问题，但是细节、褶皱、走向、描边褶皱几乎没有，需要大量细化。',
    action: '保留轮廓，大量补细节：褶皱、走向、描边褶皱。',
    regression: '同位置复核褶皱走向与描边密度。',
    ...art('human-llama-layering.png'),
  },
  {
    id: 'HUM-R20-LLAMA-EARS', roles: ['llama'], stage: 'R20 human per-role',
    observation: '耳朵不贴头，像是浮在空中的。',
    action: '重做耳根：嵌入毛根、窄压发影，耳必须贴头。',
    regression: '同位置复核耳根接面与压发影，确认不浮空。',
    ...art('human-llama-layering.png'),
  },
  {
    id: 'HUM-R20-LLAMA-HAIR', roles: ['llama'], stage: 'R20 human per-role',
    observation: '发丝质感可以，不用大改，但是还需要进一步精细化。',
    action: '保留发丝质感，只在现有基础上精细化，不得推倒重画。',
    regression: '同位置放大复核发丝精度，确认质感未被改差。',
    ...art('human-llama-layering.png'),
  },
  {
    id: 'HUM-R20-LLAMA-JOINTS', roles: ['llama'], stage: 'R20 human per-role',
    observation: '领口、肩、肘、手掌这些地方，以及关节的衣服转折和纹理，需要着重处理纹理和交互，越精细越自然越好，颜色简单，但是轮廓应该拟真一些。',
    action: '重做领口/肩/肘/掌与关节处的衣料转折与纹理交互，轮廓拟真。',
    regression: '逐处复核领口/肩/肘/掌的转折与纹理。',
    ...art('human-llama-layering.png'),
  },
  {
    id: 'HUM-R20-LLAMA-HEMS', roles: ['llama'], stage: 'R20 human per-role',
    observation: '袖口和裙摆的收口和花纹质感要做的更精细。',
    action: '细化袖口与裙摆的收口厚度与花纹质感。',
    regression: '同位置放大复核收口厚度与花纹。',
    ...art('human-llama-layering.png'),
  },
  {
    id: 'HUM-R20-MINIMAX-HAT', roles: ['minimax'], stage: 'R20 human per-role',
    observation: '帽子太大了，并且不贴头。',
    action: '缩小帽子并重做帽根贴合，帽檐与发面的遮挡要成立。',
    regression: '同位置复核帽冠尺寸与帽根压发接触。',
    ...art('human-minimax-layering.png'),
  },
  {
    id: 'HUM-R20-MINIMAX-HAIR', roles: ['minimax'], stage: 'R20 human per-role',
    observation: '发型要参考 a-pose 再微调以下，目前有点左右不平衡。',
    action: '按 a-pose 三视图微调发型，纠正左右不平衡。',
    regression: '与 a-pose 正侧背同轴复核左右发量对称性。',
    ...art('human-minimax-layering.png'),
  },
  {
    id: 'HUM-R20-MINIMAX-DRESSING', roles: ['minimax'], stage: 'R20 human per-role',
    observation: '外套一坨屎，衬衫一坨屎，脚踝一坨屎，手掌一坨屎，这里多扣 5 分。',
    action: '重画外套、衬衫、脚踝、手掌四处：轮廓、厚度、转折与接根都要成立。',
    regression: '逐处复核外套/衬衫/脚踝/手掌四处的轮廓与接根。',
    ...art('human-minimax-layering.png'),
  },
  {
    id: 'HUM-R20-MINIMAX-STRUCTURE', roles: ['minimax'], stage: 'R20 human per-role',
    observation: '一身东西各贴个的，完全搭不到一起，没有结构，没有层次，只有一堆硬纸板，扣分。',
    action: '重建整身结构：各件之间要有层序、受力和遮挡关系，不要各贴各的硬纸板。',
    regression: '同位置复核层序与受力，确认各件不再是各贴各的。',
    ...art('human-minimax-layering.png'),
  },
  {
    id: 'HUM-R20-MISTRAL-GARMENT', roles: ['mistral'], stage: 'R20 human per-role',
    observation: '没有什么致命的大问题，就是这个衣服质感和层次就是一坨，-3 分，各种袖口、裙摆、领口腰带基本没还原，全都是一坨的状态。',
    action: '重做袖口/裙摆/领口/腰带的质感与层次，按原生同位还原。',
    regression: '逐处复核袖口/裙摆/领口/腰带的质感与层序。',
    ...art('human-mistral-layering.png'),
  },
  {
    id: 'HUM-R20-MISTRAL-HAT', roles: ['mistral'], stage: 'R20 human per-role',
    observation: '帽子的层次还有小问题，应该右边（她的左边）的耳朵和额头是露出来的，我给你画出了应该有的层次效果。',
    action: '按标注修正帽的层次：角色左侧（画面右）的耳与额要露出。',
    regression: '同标注复核耳与额的露出关系及帽檐遮挡层序。',
    ...art('human-mistral-layering.png'),
  },
  {
    id: 'HUM-R20-MISTRAL-REFINE', roles: ['mistral'], stage: 'R20 human per-role',
    observation: '剩下就是细化了，辛苦了。',
    action: '在结构成立的前提下细化纹理、边线与高光。',
    regression: '同位置放大复核细化程度，确认结构未被改坏。',
    ...art('human-mistral-layering.png'),
  },
];

const payload = {
  reviewRound: 80,
  authorRound: 81,
  reviewSource: {
    file: 'results/R20 人评.txt',
    sha256: sourceSha256,
    registeredAt: new Date().toISOString(),
    note: 'User-authored R20 per-role human review that opens the R21–R30 cycle. Text recorded verbatim and split by the user section order (kimi, seed, 混元, llama, minimax, mistral).',
  },
  items,
};
await fs.writeFile(path.join(out, 'human-feedback.json'), JSON.stringify(payload, null, 2) + '\n');
const roles = [...new Set(items.flatMap(item => item.roles))];
console.log(JSON.stringify({items: items.length, roles, sourceSha256, images: Object.keys(registered).length, imageHashes: registered}, null, 1));

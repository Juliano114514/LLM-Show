# Classic 原生像素研究

此目录保存 AI 娘 Classic 设计规格引用的原生证据。角色造型以原画及同版资料为准，R18 提供 140×226 姿态、图层和接触位置，原生文件提供笔触、离散色和材质依据。

## 1 清单和状态

- [原生路径清单](catalog.json)记录 1,297 个文件。视觉审阅覆盖 1,291 个图像和 5 款字体，目录说明单列。清单登记 621 件动画的 3,150 条帧记录，连同静态图共 3,820 条，含下文单列的一个截断帧。
- 16 个全透明占位、41 个与其他路径字节相同的额外图像路径均保留。完全相同的文件可共享艺术分析卡，仍需有各路径的审阅记录。
- [线上来源与适用范围](SOURCES.md)厘清经典 QQ 秀、Blingee、网页平铺背景和像素术语之间的关系。
- [审阅覆盖](COVERAGE.md)可按原生类别打开各批次。计数以批次标题中的源项 ID 为准。
- [独立审阅归纳](REVIEW.md)汇总 13 位角色的 652 条六段规格、原生覆盖复核、可复用笔法与证据边界。
- `reviews/<category>/` 是逐件目视记录。每个源项以 `### <源项 ID>` 开头，文件名与原生链接跟在小节内。清单只证明盘点及解码，逐件 Markdown 才是目视审阅登记。
- `head-set-009` 的 GIF 图像数据末尾截断。F1–F4 严格解码正常，F5 只恢复帽冠和部分边线。 [截断源审阅](reviews/head-set/source-exception-009.md#head-set-009)

## 2 像素和定位

1. 坐标原点在画布左上。清单矩形是 `[左, 上, 右开, 下开]`，例 `[51,86,87,150]` 包含 x51–86、y86–149。局部端点和逐行色段用闭区间时要写明。原生非标准尺寸先保留自身画布。
2. 先在 1× 上辨部件和留白，随后用 4× 最近邻看色簇和台阶。小五官、耳饰、扣眼可再用 8×。不要读取预览棋盘格为原生 RGB。取色回到原始合成帧。
3. GIF 的编码矩形可能只是局部更新。先按帧处置合成，再理解显示色和变化范围。清单帧序从 1 起，`graphicControl` 为原始扩展数据，`bbox` 为可见非零 alpha，`changedBbox` 为上一合成帧至本帧的实色或覆盖变化。逐帧正文使用其他编号时须明确首帧编号。
4. 画法规格以实色 RGB 落笔，图层可见像素使用不透明色，留空完全镂空。短水平/垂直段和整数台阶构成轮廓，内缘选用相邻色阶收形。原生有平滑视觉过渡时，记录其真实离散色与像素分布，再定义角色稿采用的有限色阶、色簇或抖动。
5. 在纯背景上看高光色簇，在叠层上核对接触点与遮挡。共用同一原生画布的文件可能把裸肤、手势、首饰或后片一并画进组件。笔触和色值先按所属材质归类，挂点与遮挡用实际上下文验证。

## 3 每件应记录的证据

| 观察面 | 记录 |
| --- | --- |
| 文件与看图方式 | 源项 ID、文件名、尺寸、所看帧或字体样字、整数倍率。 |
| 形和边 | 占框、主负形、边缘转角或实际台阶段长、外缘和内缘的选勾方式。 |
| 色与材质 | 可定位 RGB、明中暗色簇、高光形状、抖动及其使用区域。看不见规律就如实写。 |
| 装配 | 贴肤、压发、衣片相叠、握持、远近景或独立光效的位置关系。 |
| 动画 | 原速、帧处置、逐帧时长及改变的部位、循环首尾。 |
| 可转用画法 | 将证据转成可操作的笔触、色阶、挂点或叠穿步骤，指出会变糊或失形的画法。 |

## 4 角色规格

每个 `ai-reference/<role>/classic-design/README.md` 索引部位、小件、图层和装配顺序。条目保留原画可见、辅助图推定与设计取舍三类依据。源稿色值、占框或表现缺口均按实际版本注明。

角色名单来自 [R18 签发清单](../results/R18/version.json)。以下冻结稿文件、全套图层和六类角色图版均已核对存在。

| 角色 | Classic 规格 | 条目 | 同版原画 | R18 冻结 | 全套层数 |
| --- | --- | ---: | --- | --- | ---: |
| GPT | [规格](../../../ai-reference/gpt/classic-design/README.md) | 40 | [原画](../../../ai-reference/gpt/standard.jpg) | [冻结](../results/R18/gpt/frozen.json) | 13 |
| DeepSeek | [规格](../../../ai-reference/deepseek/classic-design/README.md) | 42 | [原画](../../../ai-reference/deepseek/standard.jpg) | [冻结](../results/R18/deepseek/frozen.json) | 13 |
| Claude | [规格](../../../ai-reference/claude/classic-design/README.md) | 43 | [原画](../../../ai-reference/claude/standard.jpg) | [冻结](../results/R18/claude/frozen.json) | 13 |
| Grok | [规格](../../../ai-reference/grok/classic-design/README.md) | 42 | [原画](../../../ai-reference/grok/standard.jpg) | [冻结](../results/R18/grok/frozen.json) | 13 |
| Qwen | [规格](../../../ai-reference/qwen/classic-design/README.md) | 46 | [原画](../../../ai-reference/qwen/standard.jpg) | [冻结](../results/R18/qwen/frozen.json) | 13 |
| Gemini | [规格](../../../ai-reference/gemini/classic-design/README.md) | 54 | [原画](../../../ai-reference/gemini/standard.jpg) | [冻结](../results/R18/gemini/frozen.json) | 13 |
| GLM | [规格](../../../ai-reference/glm/classic-design/README.md) | 54 | [原画](../../../ai-reference/glm/standard.jpg) | [冻结](../results/R18/glm/frozen.json) | 13 |
| Kimi | [规格](../../../ai-reference/kimi/classic-design/README.md) | 53 | [原画](../../../ai-reference/kimi/standard.jpg) | [冻结](../results/R18/kimi/frozen.json) | 15 |
| Seed | [规格](../../../ai-reference/seed/classic-design/README.md) | 54 | [原画](../../../ai-reference/seed/standard.jpg) | [冻结](../results/R18/seed/frozen.json) | 14 |
| Mistral | [规格](../../../ai-reference/mistral/classic-design/README.md) | 60 | [原画](../../../ai-reference/mistral/standard.jpg) | [冻结](../results/R18/mistral/frozen.json) | 14 |
| Llama | [规格](../../../ai-reference/llama/classic-design/README.md) | 53 | [原画](../../../ai-reference/llama/standard.jpg) | [冻结](../results/R18/llama/frozen.json) | 14 |
| MiniMax | [规格](../../../ai-reference/minimax/classic-design/README.md) | 58 | [原画](../../../ai-reference/minimax/standard.jpg) | [冻结](../results/R18/minimax/frozen.json) | 15 |
| 腾讯混元 | [规格](../../../ai-reference/hunyuan/classic-design/README.md) | 53 | [原画](../../../ai-reference/hunyuan/standard.jpg) | [冻结](../results/R18/hunyuan/frozen.json) | 14 |

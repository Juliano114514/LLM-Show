R14 Claude：只改自有 bottom，下白裙、侧披片内沿与裙底压衬。R13 半敛脸、R12 胸袖/书手、R11 发层及既有裙摆外轮廓均沿用。本轮不自行评分；新裙只进入 F1，M1/M2/M3 均未选择 AI bottom，不能用它们的分数代替裙层检验。

交付：`src/bottom.png` 与同名 `src/bottom.svg`，均为 140×226。未交合成 top/hair/character，也未改原生、共享文件或收件记录。

| 原图坐标（x,y,w,h） | 改法 |
|---|---|
| [53,178,23,19] 下白裙 | 保留原主长褶；把下端宽平区分成左侧短回折、中央弯向主谷及右侧橙片压出的短暗褶。亮面按各自折面收窄，不再补等距全长峰。 |
| [40,169,12,22] / [92,169,10,5] 侧披片内沿 | 左侧内压边沿斜向收束，右披片增加翻面亮唇及下侧窄暗边；橙黑主材质和金色饰扣不重画。 |
| [35,196,75,7] 多层衬边 | 上层面料边口使用不同宽度、不同落点的短转折；下衬暗谷和邻接薄亮面错开，显出上压下的前后关系，避免一列同宽白块。保留原外缘与透明孔。 |

实际像素差为 415，包围盒 [37,169,72,33]（包含端点 x37–108、y169–201）。原图原位绘制，未贴原生像素。PNG 与 SVG 的逐像素复栅格差为 0，alpha 改动为 0。F1 的可见变化同为 415 像素，y<169 与 y>201 无变化。透明轮廓、脚部露出孔及头脸/发/胸袖/书手不受这层改动影响。

原生和标准依据：已看真 native-bottom-11「落日蛋糕短裙」与 native-top-18「工装夹克叠穿」全幅原尺寸和 6× 最近邻材料区，参考前者的长短褶与层压边、后者的侧转折与窄压暗面；同时看 `ai-reference/claude/standard.jpg` 的裙装叠层和 A-pose。原生色彩未挪用为本角色色彩，仍保留暖白、铜橙、深黑的区别。

- 原生原档：[bottom11 GIF](D:/LLM-show/qq-show-classic/bottom/落日蛋糕短裙.gif)、[top18 GIF](D:/LLM-show/qq-show-classic/top/工装夹克叠穿.gif)。原档 SHA-256 分别为 `efe4c6baa52d269193189b0c86f3952ac521d41a1ecb1068f4b3228d4f3c8bd2`、`7672c175a8f56c22dc464da276391c5279bac2e4ba1ad6476b493639c2ee24ac`。
- [真实原生 1×/6×](D:/LLM-show/workplace/LLM-show-classic/results/R14/claude/native-references-1x-6x.png)、[标准裙装局部](D:/LLM-show/workplace/LLM-show-classic/results/R14/claude/evidence/reference-skirt.jpg)。标准裁图是内容参照，不标作 1×像素证据。
- [实际 bottom 层前后 1×](D:/LLM-show/workplace/LLM-show-classic/results/R14/claude/evidence/bottom-before-after-1x.png)、[同层裙区前后 8×](D:/LLM-show/workplace/LLM-show-classic/results/R14/claude/evidence/bottom-before-after-8x.png)。
- [真实装配 F1 前后 1×/裙区 6×](D:/LLM-show/workplace/LLM-show-classic/results/R14/claude/before-after.png)。

本轮实际装配采用 R14 `formal-sampling.json` 的 `nativeCases`（当前无另置 calibratedNativeCases），seed 为 `classic-R14-df4116e0fa45c58666cbba6e`。调用现行 `resolveIterationLayers`，保留 native lower 的腰上下文/底裙分层和原生道具；诊断只排除 background/aura/back/effect，使用中性灰载体，不更改原生人物像素。

| 例 | 选择的 AI 槽 | 本次真实保留原生及说明 |
|---|---|---|
| M1 | headwear | hair20、top20、lower9（原生 lower-9-original-full）、face9、浮晶 prop17。未选自有裙。 |
| M2 | face、headwear、top、legs | hair16、bottom8（腰上下文+裙片）、肩背邮差包 prop3。保留 R13 脸与 R12 上装/书手，不启用花束专用兼容袖。未选自有裙。 |
| M3 | face、legs | hair13、top4、bottom6（腰上下文+裙片）、headwear6、地面运动包 prop15。蓝肩包是 top4 的原像素，不是 prop15。未选自有裙。 |
| F1 | 全套自有 | 仅 z40 的 claude-bottom 换成本轮新层；原自有 book prop z84 和 top-arms z85 压叠仍由真实 resolver 保留。另换 native-face9 再还原。 |

M1/M2/M3 的前后整幅 RGBA 完全一致；F1 native-face9 换回后的整幅 RGBA 与 F1-after 完全一致。以上是作者离线接层/像素复验，不是固定评委正式浏览器证据或分数。

- [本轮三套及 F1 前后 1×](D:/LLM-show/workplace/LLM-show-classic/results/R14/claude/current-cases-before-after-1x.png)、[实际后图 2×](D:/LLM-show/workplace/LLM-show-classic/results/R14/claude/current-cases-after-2x.png)、[F1 原脸/face9/还原 1×](D:/LLM-show/workplace/LLM-show-classic/results/R14/claude/face9-three-states-1x.png)。
- [全部实际接层与路径](D:/LLM-show/workplace/LLM-show-classic/results/R14/claude/author-layer-evidence.json)、[逐像素复验与保留层 SHA-256](D:/LLM-show/workplace/LLM-show-classic/results/R14/claude/author-verification.json)。未写测试代码，未跑构建或评分。

新 PNG SHA-256：`32d559ad2c586a8e5f25e36da8b1dbd41c5798c56b9a9b00670e81ed0dbd424e`。
新 SVG SHA-256：`de14e67e09097b80fef2917e829fa7981dfda2130d1243baff7d37c01fee4c7d`。
收件记录仍为 `c7c69660fcf4d92da09ade00e7c1de8d14c6b1657eb4b1445ae701045165d436`，未写入。

实际余项：下白裙到腰的长褶仍较规则，原黑侧片仍有较宽平面，本次只收束下端与内沿；R13 眼白矩形/竖瞳与斜睑不足保持原状，未借本轮裙装宣称解决脸；长橙发细丝层次、放垂腕掌跟和书拇指负形仍需独立改善。本轮未重验原生花束等非抽样全部组合，不外推穷尽兼容。交回后停止，不开启 R15。

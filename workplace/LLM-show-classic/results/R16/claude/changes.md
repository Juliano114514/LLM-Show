R16 Claude，以 R15 冻结源为基线。已重读 R15 完整签发报告及全部返修/复验意见，并逐张查看 `ai-reference/claude` 的标准立绘、A-Pose、四张 drawing-study。交付仅含三个实际改动的 140×226 PNG；SVG、正式合成、冻结与评分由协调方和独立评委完成。本轮不自评分。

| 源层 | 实际改动区（x、y、宽、高） | 画面改动 |
| --- | --- | --- |
| top-body.png | [50,99,39,11]，42 像素 | 象牙白披肩保留外表，在图右下唇增加短暖灰棕内面、最深停笔和上缘浅面；图左书后侧仅补短收褶。没有把原作白披肩整体改黑。 |
| top-arms.png | [81,108,11,18]，57 像素 | 披肩压在膨袖上的短袖腔分出深谷、过渡面和亮凸面；肘部内外两股不等长压褶汇入原收口。袖腔最深段收短，避免整圈黑带；细前袖只补短折边。 |
| bottom.png | [46,137,56,60]，222 像素 | 橙垂片以较宽中间面、短烧橙谷和停亮面分级；翻折尖端补亮唇/下压短影，下层橙片补有收束的斜折。两侧黑外层补短叠压谷和棕灰转面；象牙衬边仅补两处短暖桃内唇。保留原白裙主褶、黑侧片范围、花结和橙片挂点。 |

三层 alpha 逐像素相同，外轮廓和所有原有定位保持。书掌 [52,101,9,14] 与低手 [82,134,13,13] 的 top-arms RGBA 全部不变，原 x55/56、y103/104 书封接点及 R15 拇根负形保留。prop、body、脸、发、靴和其他层均未写入。

已查看同轮 N1–N5 clean 原尺寸；N1 的 top12 受拉/压褶、N3 的 top18 袖腔与翻边用于本轮材质对照，另看原生 bottom11 的多级厚边。新增短谷随层缘或肘部受力收笔，没有用等距整长亮带、全局模糊或孤立抖点替代布面。A-Pose/分解图中的不可见背缝仅作推定参考，当前稿只改可见正面。

作者目视已完成：中性灰全套 R15/R16 1×、2×；同位袖部 8×、裙部 6×；隔离袖层 8×、隔离裙层 6×。全套离线合成按原层序，书84在手85下，未挪动任何源图。此为作者静态检查，不代替协调方正式运行取证。

- [全套 1×/2×及同位细节](D:/LLM-show/workplace/LLM-show-classic/results/R16/claude/evidence/before-after-1x-2x-details.png)
- [袖层 8×前后](D:/LLM-show/workplace/LLM-show-classic/results/R16/claude/evidence/sleeves-source-before-after.png)
- [裙层 6×前后](D:/LLM-show/workplace/LLM-show-classic/results/R16/claude/evidence/skirt-source-before-after.png)
- [逐层像素/alpha/锚点核对](D:/LLM-show/workplace/LLM-show-classic/results/R16/claude/evidence/author-pixel-verification.json)

| PNG | SHA-256 |
| --- | --- |
| top-body.png | 7e3f46e825e7ee1c1e3a89a0323454b3e16b0c2dfae7dd7f681806cda73751d5 |
| top-arms.png | 27b2e790e999aa3dec77276bf5d8591bd02436bf65b4086b3ccb9551098f8133 |
| bottom.png | 829fce528fde7f24dde9663eaca384640feb079cb89821bb667ba9aaf2cfbd14 |

未解决位置：R15 独立 body 的上段垂前臂 [85,113,7,23] 及指端细分、半敛斜睑、长橙发细次束没有在本轮重画；书后的解剖右肩/袖关节仍受书与头发遮挡，不把新袖腔当作已验证其内部人体。完整多级侧披/细蕾衬密度仍需独立逐图复评，不能由本轮短折面自动关闭还原余项。未抽混搭、花束专用变体和动效未新增验证。

未写测试代码、未构建、未提交。提交本轮源后停止，等待完整 R16 评估。

# Seed R29 作者交稿

## 1. 当前权威稿与边界

作者 `/root/hair_face`，内部轮次 89。唯一可接入源仍为 [seed/r06-standard](../../../ai-workspace/workspace/seed/r06-standard/manifest.json)，其中标准稿 [character.svg](../../../ai-workspace/workspace/seed/r06-standard/character.svg) 与本目录 [交稿副本](character.svg) 字节一致；12 个兼容槽位于同源 `compatibility/native-body-1…12`。目录旧名不表示回退到 R06。

| 输入／输出 | SHA256 |
| --- | --- |
| R28 已签全装／本轮前稿 | `c5cba5905aacaccf01666e2ab46d834b99f53b25069bb85f1bc52d90a6ca19ad` |
| R29 当前全装 | `6e4897d68cab8072c187d481f9c4cfc471f8dda32b81735d3a84d2d49326005c` |
| 当前 mannequin，保持原字节 | `8988fc51b000877be957b9ec283d2c413f0fafd6d352e08f855b5e9497e8b458` |

沿用 [round-89.json](../../archived/rounds/sessions/round-89.json) 唯一 seed `1dc7dfc6a8b981db3fa2c734faa2344aaaf8908949762487`；实际核对 R28 全 13 人签收、`nextRound: 89`。本轮不抽样、不评分、不发布、不改共享 runtime/catalog，不进入后续轮次。仅修改 Seed 的 top 源、标准全装及两个 manifest，并留下本目录作者证据及两份 Seed 专属制作脚本。R24–R28 冻结输入保留。

## 2. 实见依据与本轮选择

完整读取本人 [R28 review](../../R28/seed/review.json)、[feedback](../../R28/seed/feedback.md)、[下肢限定附注](../../R28/seed/compatibility-visual-note.md) 与[签收回执](../../R28/seed/feedback-received.json)。9 条意见中，本轮优先 `se28-placket`、`se28-loop`，并在同一 top 内减弱 `se28-st-chest`，局部处理标准举袖的 `se28-st-sleeve`。未把作者自检当作独评结案。

### 2.1 原设及手册

[标准立绘](D:/LLM-show/ai-reference/seed/standard.jpg) 为外形语义权威；[A-Pose](D:/LLM-show/ai-reference/seed/a-pose.png) 与细节图作为构造辅助。作者证据保留 [standard](author/ref-standard.png)、[A-Pose](author/ref-a-pose.png)、[头发](author/ref-01-hair.png)、[衣片](author/ref-02-garment-parts.png)、[穿衣顺序](author/ref-03-dressing-sequence.png)、[附件](author/ref-04-accessories.png)。本轮实见对照领下窄青片、分开的双钮、袖口下大孔及回袢三面；不把辅助图的隐藏背缝补成标准图事实。

对应专属手册：[02-clothing.md](D:/LLM-show/ai-reference/seed/fashion-design/02-clothing.md) 的 2.1 白色斜衫、2.3 开口长袖；[04-details.md](D:/LLM-show/ai-reference/seed/fashion-design/04-details.md) 的 4.2 领口与袖口细节。姿态和原手位按现稿，未用 A-Pose 替换正式姿态。

### 2.2 实际原生同类

本轮两板 [native-calibration](../scoring/native-calibration.png)、[native-accessories](../scoring/native-accessories.png) 已看，固定 SHA 分别为 `df35ef27e9856ebdd71014e36c468a10512311d8456ef3173c8760b24bdad2d1`、`8065131781ec38d1bc5f2104abd75b46b84a01cddf89d410017c60ac1a5aa9b7`。补看真实单件如下，均只取材质及遮挡原则，未复制几何。

| 原生编号／来源 | 实见结构与本轮可迁移点 |
| --- | --- |
| [1001072-442](D:/LLM-show/qq-show-fashion/fashion/previews/1001072-442.swf/1.png)，提取首帧 | 白马甲腹部保持宽亮面，短接暗集中在边／接缝；用于胸白片减少等强次谷。 |
| [1023351-421](D:/LLM-show/qq-show-fashion/fashion/previews/1023351-421.swf/1.png)，提取首帧 | 黑身白点袖的浅袖口与深主体形成明确材料界面；这里只参考浅袖／深边对比，不能作为相同袖袢的证据。 |
| [1043299-421](D:/LLM-show/qq-show-fashion/fashion/previews/1043299-421.swf/1.png)，提取首帧 | 橄榄披肩有宽面与短根暗，流苏另成细末端；举袖腹用大面、短压根，不移植披肩轮廓。 |
| [1017538](D:/LLM-show/qq-show-fashion/fashion/thumbnails/1017538.gif)，仅商城 GIF | 紫露肩衣的分离袖先用袖根压暗说明归属，再读宽袖面；用于保留露肩与独立袖的接附关系。 |
| [1015268](D:/LLM-show/qq-show-fashion/fashion/thumbnails/1015268.gif)，仅商城 GIF | 蓝围巾折带的孔与短深背面可分，非袖袢同形；只参考带状物前浅后深、回折处短暗的邻近技术。 |

## 3. 已落地部位

### 3.1 领下青片双钮：se28-placket

13 套 top 同步增加 `seed-r29-cyan-placket-two-buttons`，仍在原领带旁已露出的窄区，沿原 torso 注册进入 `seed-sport-shoulder-straps`。青底 `#79c4d2`，短亮侧 `#b5e3e8`、短暗侧 `#4f8dad`；两个独立深蓝填色小面 `#283c6e`。初预览圆点在缩小后发虚，最终改为两个分开的实色小面，1× 之间保留青色，不靠加粗轮廓获取可读性。

制作使用多边形填色，无新曲线或渐变，无新描边。原领尖、领圈、胸牌绳与上身注册不动。1× 两钮各自可辨；[像素放大](author/placket-raster-12x.png) 是最终 1× 裁片的最近邻放大，4× 看两钮不并成绳、不跨出青片。隐藏背缝未补。

### 3.2 标准开袖回袢：se28-loop

保留 R25 真袖腔、原回袢外轮廓、手臂／腕口与腕环。原袢蓝背 `#52629c`，短返面 `#6c73b0`；夹在原袢内的青前面 `#4eafc4`、亮侧 `#8bd0d9`。白袖前缘另铺青边 `#55b4c7`、短亮边 `#9cd7df` 和下返 `#3f99b4`，使青边从袖口左上转下，接回长袢，而非只在袢腹加孤立青斑。

原袢在实际原前臂之后，采用原 `seed-r25-lining-behind-arm`；白袖前缘的青条只裁入真实布面 `seed-r25-hollow-cloth`。两者分开处理，避免拿隐藏手臂遮罩误挖白布前面的青边。1× 读青前／蓝背／白袖三面；4× 大孔仍通、蓝背返回下根、青边不切可见腕肤，不添加第二个袢。[标准穿脱图](author/standard-wearing-1x-4x.png) 的中列只去袢与本轮前青边，保留白袖腔及独立腕环；右列去 top 后真实手臂完整。

### 3.3 12 槽袖袢与原腕框绑定

兼容原稿只有短青袖边，不能把标准袢坐标直接粘到不同腕位。本轮各槽以既有 `seed-cuff-load` 腕框连接两个根，构造原创折线闭合带，蓝背 `#5866a4`、青前 `#55b3c7`、短亮 `#97d4dd`；前袖边 `#62bdce`、短亮 `#b2e0e7`。按两次直线削角形成折线色面，不使用新 Bézier。原腕框六参数、袖本体、关节与手位全部不动。每槽根和腕框数值见 [implementation-check.json](author/implementation-check.json)。

遮罩使用该槽原有 right-arm／hands 的实际透明度保护可见肤面，再在原白袖布片内恢复可画区域，故袢根能压白布但不能涂过前景手指。未把参考游戏衣饰路径导入本轮。

| 槽 | 1×／4× 实见与穿脱结果 |
| --- | --- |
| 1 | 举腕前臂在上、青前边压白袖，蓝回袢外垂；去袢留短袖边，去 top 显完整肘腕。 |
| 2 | 同举腕框，异腿姿保持；袢两端附袖，去件不拖动手掌与抱枕。 |
| 3 | 双足邻近姿保留，袢孔独立于前臂肤窗；去袢无残蓝带。 |
| 4 | 举腕到原指尖轴连续，青根未穿肤；下层裙与腿保持原样。 |
| 5 | 交腿姿只变 top 色面，举腕前遮完整，去上装恢复原上肢。 |
| 6 | 另一交腿姿的手腕和袢根一致，蓝背止于袖根，不加横带跨肤。 |
| 7 | 内收腿姿保留，袢前后面与白袖可分；去袢后原短腕边仍在。 |
| 8 | 垂腕与抱枕在前，挂点主要隐藏，只有抱枕下方青蓝袢尖可见；去袢尖消失，手指／抱枕不变。 |
| 9 | 手靠脸的高袖口，青边沿原腕框，蓝袢侧垂；去件仍能追原腕到掌。 |
| 10 | 垂腕抱枕前遮同 8，袢尖在下侧，只把可见尖作为视觉证据，不宣称可见双根。 |
| 11 | 靠脸手遮住袖口上段，袢在手后；去 top 后原上肢与手指未缺。 |
| 12 | 垂腕袢根受手与抱枕遮挡，蓝青小尖保留；原斜腿、袜鞋轴未改。 |

4× 上装全装／去袢／去上装三行证据：[1–3](author/compatibility-wearing-1.png)、[4–6](author/compatibility-wearing-2.png)、[7–9](author/compatibility-wearing-3.png)、[10–12](author/compatibility-wearing-4.png)。1× 全身：[全装](author/after-compatible-12-1x.png)、[去袢](author/no-loop-compatible-12-1x.png)、[去上装](author/no-top-compatible-12-1x.png)。已逐格实看这些最终图。

### 3.4 白胸次谷与标准举袖次谷

`se28-st-chest`：13 套 torso 白胸片去掉一组等强细斜谷及局部深硬楔，主白面、斜紫闭合边、下摆根和胸牌不变；补一短弱色面 `#c4cde1`，只留两道错长短线 `#c8d0e3`／`#c1cbe0`。新线逐笔固定 1 px，不用变宽笔，止在白片内。1× 先读宽白胸；4× 两短谷不贯穿胸腹，不并胸牌绳。

`se28-st-sleeve`：只处理标准举袖 `seed-r25-elbow-pressure` 中的次弧／尖谷，保留第一片宽冷影和原袖腔；替为两短低对比色面 `#b9c4db`／`#f0f3fa` 与一道固定 1 px 的 `#b4c0d7` 短压线。兼容袖本体的原明暗层未整体改写，故此项仅为局部减法，是否充分由独评决定。[前后 1×／4×](author/comparison-1x-4x.png) 可见袖腹由重复尖谷改为宽面，真实开口与臂轴保留。

## 4. 同步、保护与复验

### 4.1 源文件及绑定

源目录共 246 个原有文件，本轮 16 个变化：标准和 12 槽 `parts/top.svg`、`character.svg`、`manifest.json`、`compatibility/manifest.json`；其余 230 个逐文件 SHA 保持。两 manifest 保留原语义／adapter／注册，仅补 R29 作者信息、源脚本及 12 个新 top 哈希。12 槽目标几何、所有 anatomy 和其他部位哈希与 R28 前稿一致。最终核验见 [final-check.json](author/final-check.json)、[前稿全文件哈希](author/before-hashes.json)、[实施记录](author/implementation-check.json)。

标准实际 1× 像素变化限于 `[62,54,114,103]`，302 像素；兼容全装变化也仅上装与垂腕袢尖区域，见 [逐槽差异边界](author/pixel-change-bounds.json)。此数值只证明两图差异位置，不证明审美通过。

### 4.2 已执行及证据边界

SVG 以现有 sharp 渲染，1× 为 140×226，4× 最近邻放大另存；`4x-vector` 是矢量另渲，仅辅助检查边缘，不替代最终 1×。标准前后、12 槽最终全装及去件在1×／4×均已实看；SVG XML、局部引用、兼容 manifest 的全部层／解剖哈希、12 个目标几何与腕框保持均做静态复验。没有调用共享重建入口，只以既有装配器对 Seed `--outfit-only` 装配；没有自动测试、构建、抽样或评分。

R28 大马尾、错高青梢、薄额叶、掌晶空气，手／抱枕接触，膝胫袜鞋和裙遮规则均保留输入字节。R28 下肢附注的旧图只证明其指定旧输入，未拿旧图冒充本轮新视觉。本轮全身兼容图是当前 R29 实际合成；未再改 bottom／body／shoes／注册。

### 4.3 余项

本轮未改 `se28-sole` 厚底侧量、`se28-gems` 腿带双菱、`se28-tip` 晶暖尖、`se28-drops` 头旁两滴、`se28-st-overlap` 青覆片弱褶轴。兼容袖本体的整体次谷仍保留，标准举袖只做上述局部减法。本文不自行消除任何正式扣分，也不预改后续轮次。

## 5. 证据索引与冻结

制作脚本：[seed-r29-top-bindings.mjs](../../../tools/remake/characters/seed-r29-top-bindings.mjs)、[seed-r29-finalize-buttons.mjs](../../../tools/remake/characters/seed-r29-finalize-buttons.mjs)。二者均有前稿保护，不应在当前成稿重复运行。最终复核用只读 SHA／XML／清单比对，详见 `final-check.json`。

可复查前后 SVG：[前稿](author/before-character.svg)、[后稿](author/after-character.svg)。可复查 1×：[前稿](author/before-character-1x.png)、[后稿](author/after-character-1x.png)；4×：[前稿](author/before-character-4x.png)、[后稿](author/after-character-4x.png)。所有参考与校准输入的当前哈希另存 [reference-hashes.json](author/reference-hashes.json)。作者完成后冻结于本页所列唯一源目录，停止改动。

# GLM Classic R15 · 左侧短内衬返面交稿

以 R14 冻结稿为基线，仅交 `src/bottom.png` 与同名 `bottom.svg`，均为 140×226。只写本人 R15 目录；共享、原生、旧轮与收件 JSON 均未改。未评分，不开始 R16。

## 真实参照与本轮选择

实际看了同版 `standard.jpg` 全图与左下内衬局部、`a-pose.png` 正侧背。原立绘左侧黑长披后有翻回浅衬，背面较暗，向下分段收口；三视图用于核衣片先后，原作可见细节优先，不把生成侧背的隐藏缝当作确定结构。

![原作左侧内衬](evidence/standard-left-lining-crop.png)

原生两幅均实际查看 1×、最近邻 4×，采用下列可见结构，不移用它们的色相。原路径和 SHA-256 见 `verification.json/nativeReferences`。

| 原生 | 1× | 本轮采用 |
| --- | --- | --- |
| bottom11 落日蛋糕短裙 | ![原生裙](evidence/native-bottom-11-1x.png) | 上层终止边、背暗和下层露出分别落点，层边不能整齐等长。 |
| top18 工装夹克叠穿 | ![原生外套](evidence/native-top-18-1x.png) | 浅正面、折返厚边与暗背面分开；本轮转成软衬的短返折。 |

[bottom11 4×](evidence/native-bottom-11-4x.png) · [top18 4×](evidence/native-top-18-4x.png)

## 实画与保护边界

- **上段约 x55–61、y179–186**：接在 R13 短披片下方，浅面往右下折回，由灰背面收成短终止角；局部亮峰只停在弯折处。
- **下段约 x52–58、y186–193**：下衬从更左位置露出，展开后在更低处结束；厚边、背暗与上段错开，添短内褶，不复制贯穿全片的平行亮线。
- 保留 R14 右侧两段返层 `(81,174,12,24)`、R13 几何主纹／蓝点 `(64,177,9,18)`、R13 短披片 `(51,140,13,39)` 与 y195 以下裙脚。四个保护框逐像素差异均为 0。
- 仅在原浅料覆盖范围画整数路径与实色簇；深色布、发束、alpha 外轮廓不变。未锐化、模糊或全图提亮。

实改 **66 像素**，变化包围框 **(52,179)–(61,193)**；alpha 变化 0，框外变化 0。PNG 只替换本次覆盖像素。SVG／PNG 继承基底的 19 个透明边缘往返差异，没有把这些旧差异当作本轮修复或宣称全图逐通道一致。

| 改前 1× | 改后 1× |
| --- | --- |
| ![裙层前](evidence/before-bottom-1x.png) | ![裙层后](evidence/after-bottom-1x.png) |
| ![F1前](evidence/before-F1-hide-effect-1x.png) | ![F1后](evidence/after-F1-hide-effect-1x.png) |
| ![M2前](evidence/before-M2-hide-effect-1x.png) | ![M2后](evidence/after-M2-hide-effect-1x.png) |

| 改前局部 8× | 改后局部 8× |
| --- | --- |
| ![短衬前](evidence/before-lining-detail-8x.png) | ![短衬后](evidence/after-lining-detail-8x.png) |

[裙层前4×](evidence/before-bottom-4x.png) · [后4×](evidence/after-bottom-4x.png) · [F1前4×](evidence/before-F1-hide-effect-4x.png) · [后4×](evidence/after-F1-hide-effect-4x.png) · [M2前4×](evidence/before-M2-hide-effect-4x.png) · [后4×](evidence/after-M2-hide-effect-4x.png)

已实际查看以上前后原尺寸与整数倍，浅面和短背暗可分，原主纹与右侧返层保留；这里只记录作者观察，不作评分。

## 实际层与本轮入图范围

按唯一 R15 seed `classic-R15-99bea5370229b955d38eaa09`，使用正式 `calibratedNativeCases`，即 N3 的 prop19 同 seed 复校替补；未使用已失败的 prop1。采用评审页同一 `resolveIterationLayers` 离线组装，完整选择、路径、z、物件 ID、隐藏项均在 `verification.json/authorAssemblies`。

| 案例 | 实际装配和本轮可见变化 |
| --- | --- |
| M1 | 只 AI legs；保 hair19、top10、bottom14 与邮差肩背包 prop3。native-bottom14 z29 腰上下文＋AI legs z30＋native-bottom14 z40。未选择 AI bottom，前后图字节一致。 |
| M2 | AI top＋bottom，native hair16、face13、headwear14、牛仔 legs18、左足旁直立吉他 prop16。native legs18 z30；随 AI bottom 生成的 lower18 接口补片 z31 归 AI 下装依赖；本轮 bottom z40；top-body z50／top-arms z85。新内衬实际入图 66 像素；未改吉他位置或造作手握。 |
| M3 | 只 AI top，native hair3、face4、headwear12、完整 lower12 原件 z40、腰挂绿花 prop19。未换腿或拆 lower12；绿花按腰饰佩戴。未选择 AI bottom，前后图字节一致。 |
| F1 | 仅换本轮 bottom；困倦闭口、眼眉、前发／发根、掌臂／袖腕、书底承托、腿鞋、右返层与主纹均沿 R14 原件。实际可见变化 66 像素。 |

[M1原图1×](evidence/after-M1-1x.png) · [M2原图1×](evidence/after-M2-1x.png) · [M3原图1×](evidence/after-M3-1x.png) · [M3隐effect 4×](evidence/after-M3-hide-effect-4x.png)

本轮衣料改善只落在 M2／F1 和下述旧 F1 回归；不把未选本层的 M1、M3 当作新裙材质通过证据。

## face17 三态与旧 F1 回归

| 原困倦脸 | 原生 face17 换入 | 原脸复原 |
| --- | --- | --- |
| ![原脸](evidence/after-F1-hide-effect-1x.png) | ![face17](evidence/after-F1-native-face17-hide-effect-1x.png) | ![复原](evidence/after-F1-restored-hide-effect-1x.png) |

[face17 4×](evidence/after-F1-native-face17-hide-effect-4x.png) · [复原4×](evidence/after-F1-restored-hide-effect-4x.png)

实际渲染并查看三态；恢复图与原 F1 PNG 字节相同，原生 face17 原件未改。另单列 `R14-F1-regression`，记录旧 seed `classic-R14-df4116e0fa45c58666cbba6e` 和旧 F1 原预设，将新 bottom 装回旧全套：

[旧F1前1×](evidence/before-R14-F1-regression-hide-effect-1x.png) · [新层旧F1后1×](evidence/after-R14-F1-regression-hide-effect-1x.png) · [后4×](evidence/after-R14-F1-regression-hide-effect-4x.png)

## M1／M2 双侧隐腿诊断

同位保 N 与 M 各自选项，均通过真实装配器排除 `effect`／`legs`，并保存有腿对照；未移动腰缘、包或吉他。

| 案例 | 原生 N 隐腿 1× | 混搭 M 隐腿 1× |
| --- | --- | --- |
| M1 对 N1 | ![N1隐腿](evidence/after-M1-paired-N-hide-legs-1x.png) | ![M1隐腿](evidence/after-M1-paired-M-hide-legs-1x.png) |
| M2 对 N2 | ![N2隐腿](evidence/after-M2-paired-N-hide-legs-1x.png) | ![M2隐腿](evidence/after-M2-paired-M-hide-legs-1x.png) |

[N1隐腿4×](evidence/after-M1-paired-N-hide-legs-4x.png) · [M1隐腿4×](evidence/after-M1-paired-M-hide-legs-4x.png) · [N2隐腿4×](evidence/after-M2-paired-N-hide-legs-4x.png) · [M2隐腿4×](evidence/after-M2-paired-M-hide-legs-4x.png)

M1 混搭隐腿同时移除 AI legs z30 和依赖的 bottom14 z29 腰上下文；原生侧完整 lower14 改用 bottom14，隐腿后 N／M PNG 字节相同。M2 混搭隐腿移除 native legs18 z30 **及归属 AI bottom 的 z31 接口补片**；原生侧完整 lower18 改用 bottom18。实际腿／鞋均消失，短裤、上身、发帽、吉他分别按各自选项保留。不能表述为只删单张 legs PNG 或其它全部字节不变。

以上三态、旧回归与隐腿图均为**作者离线诊断**，不是浏览器点击证据；正式浏览器三态和双侧隐藏仍由固定评委真实操作取证。本交稿不代签分数。

## 自检与仍未处理

- 输出只含同名 `bottom.png`／`.svg`；PNG 140×226、sRGB、RGBA 8bit，SVG 使用路径，无嵌入位图。来源、输出哈希、保护区差异和实际层清单均已写入 `verification.json`。
- 本轮没有替换 body、top-arms、face、prop、legs、hair-front／back；记录其 R14 源哈希，保护此前掌臂体面、袖腕、书底、困倦脸和头发。旧素体评分不会自动转移为本轮验收。
- 余项：其它更高层披片和全部原作细衬层数仍有压缩；外发末梢的多级分叉、近下巴掌指根偏短紧未改。对新增两处短内衬只作可见重画，不宣称原作全部结构已复原。
- 动效、未抽组合、历史持物和全部原生腿接口没有新增穷尽验证；新增裙层在本轮 M2 的腿18依赖和实际全套可核。
- 收件 SHA-256 前后保持 `b40d2dd84dcee9fc8d1bcfcfbb60b93f843b8fd5f6360f343f4c44e28d03dfae`。
- PNG SHA-256：`e82cd714e53698b2c72c45b99a64befe41e867722ae618040920acc1c4f85bbe`。复现源 `author-r15-lining.mjs`。

交稿即停止，不评分、不开 R16、不改收件回执。

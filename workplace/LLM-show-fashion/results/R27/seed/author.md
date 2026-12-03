# Seed R27（内部 87）作者交稿

作者 `/root/hair_face`。本轮只改下装：白裙扇褶、画左第二独立长尖、画右宽紫长片及青返面、腰扣框孔短针与侧环。以下是作者复验，不是独立评分；是否消除正式扣分由评委裁定。

## 1. 权威源、起稿与指纹

唯一可接入权威源为 [`ai-workspace/workspace/seed/r06-standard`](../../../ai-workspace/workspace/seed/r06-standard)。沿用现行目录原位更新，没有另建 `r27-standard`。[`character.svg`](../../../ai-workspace/workspace/seed/r06-standard/character.svg) 为标准全装，`parts/bottom.svg` 为标准语义下装，`compatibility/manifest.json` 指向完整 12 槽部件。结果目录 [`character.svg`](character.svg) 是同字节交付副本。

| 对象 | SHA-256 |
| --- | --- |
| R26 已签全装／本轮起稿 | `8180fb8fb7b4f018bf8ab8be43eca176d472303734cb845b37ef99a95d7751c5` |
| R27 最终全装 | `5f8ff7b28ed345583d83356d6295bff183b06935d751c645dd5da6b43689fc0d` |
| R26／R27 未改素体 | `8988fc51b000877be957b9ec283d2c413f0fafd6d352e08f855b5e9497e8b458` |

已实际读完 [R26 正式反馈](../../R26/seed/feedback.md)，核对 [review.json](../../R26/seed/review.json) 为 `signed`，与 [13 人签收交接表](../../R26/scoring/feedback-delivery.json) 中 Seed 的报告、反馈和回执哈希一致。起稿全装与 R26 冻结交稿逐字节相同。本轮下装改动对应 `se26-left-tips`、`se26-right-panel`、`se26-waist-pin`、`se26-style-pleats`、`se26-style-long-cloth`，不自行换算新分数。

实现源：[`seed-r27-draped-panels.mjs`](../../../tools/remake/characters/seed-r27-draped-panels.mjs)。标准与 12 槽均使用相同原创下装分件，保留原来每槽的装配变换和目标锁定。该脚本会拒绝非已签 R26 起稿，不应在最终稿上重复执行。

## 2. 图证与实际参考

1× 按 140×226 渲染；`-4x.png` 是同一 1× 栅格的最近邻放大，`-4x-vector.png` 是 560×904 向量重渲染，局部 `-lower-4x.png` 从后者裁取。两者分开保存，避免将抗锯齿重算误说成新增像素细节。

- [前后 1× 全装及 4× 腰裙对照](author/comparison-1x-4x.png)
- [R26 全装 4× 向量](author/before-character-4x-vector.png) · [R27 全装 4× 向量](author/after-character-4x-vector.png)
- [R26 下装单件 1×](author/before-bottom-1x.png) · [R27 下装单件 1×](author/after-bottom-1x.png) · [R27 下装单件 4×](author/after-bottom-4x-vector.png)
- [12 槽修改前 1×](author/before-compatible-12-1x.png) · [12 槽修改后 1×](author/after-compatible-12-1x.png)
- [1–3 槽 4× 前后](author/compatibility-lower-before-after-1.png) · [4–6 槽](author/compatibility-lower-before-after-2.png) · [7–9 槽](author/compatibility-lower-before-after-3.png) · [10–12 槽](author/compatibility-lower-before-after-4.png)
- 右长片完整边缘另留 [1–3 槽](author/compatibility-right-before-after-1.png) · [4–6 槽](author/compatibility-right-before-after-2.png) · [7–9 槽](author/compatibility-right-before-after-3.png) · [10–12 槽](author/compatibility-right-before-after-4.png)。每槽另有 `author/after-native-body-N.svg`、`-1x.png`、`-4x.png`、`-4x-vector.png` 完整图。

已重新打开 [标准立绘](../../../../../ai-reference/seed/standard.jpg)、[A-Pose](../../../../../ai-reference/seed/a-pose.png)、[发型图](../../../../../ai-reference/seed/drawing-study/01-hair.png)、[服装图](../../../../../ai-reference/seed/drawing-study/02-garment-parts.png)、[逐层穿着图](../../../../../ai-reference/seed/drawing-study/03-dressing-sequence.png)、[配件图](../../../../../ai-reference/seed/drawing-study/04-accessories.png)，并读对应 Fashion 分册。标准图左双尖、右紫单片与原动作是事实；A-Pose 的背部闭合、配件图的鞋底纹和设备背面仍为辅助假设。逐层图 04 漏板夹，不能据它移除原图的板夹。

本轮共用 [原生校准板](../scoring/native-calibration.png)、[配饰板](../scoring/native-accessories.png) 和 [round-87 固定会话](../../archived/rounds/sessions/round-87.json) 已读。固定组中 N1/N3 黑裙 `1015358-421` 的暗谷只在局部显现；N2 绿叠裙 `1018572-421` 的亮片与背阴在各层边口停止，均提示先保大面再给短谷。配饰板的 `1001634-476` 和 `1001004-476` 是耳环，未把耳环形状当布片或鞋的几何依据。

另逐张查看真实原生图：

| 原生图与状态 | 实见与可迁移结论 |
| --- | --- |
| [`1018570-421`](../../../../../qq-show-fashion/fashion/previews/1018570-421.swf/1.png)，提取 PNG | 短裙浅面宽、折谷窄，绿线和红下边按各折分段。借宽窄与分段关系，不借裙褶坐标。 |
| [`1017290-421`](../../../../../qq-show-fashion/fashion/previews/1017290-421.swf/1.png)，提取 PNG | 白长裙由宽白扇面和断续灰沟组成，拖地边多层叠开。只借白面优先、灰沟不等强，不把长裙形改到短裙上。 |
| [`1015358-421`](../../../../../qq-show-fashion/fashion/previews/1015358-421.swf/1.png)，提取 PNG／本轮 N1/N3 | 黑裙上口窄、下腹鼓；折沟并非等距整长条。用于长片宽腹和静面主次。 |
| [`1018572-421`](../../../../../qq-show-fashion/fashion/previews/1018572-421.swf/1.png)，提取 PNG／本轮 N2 | 绿片前缘亮、背折暗，各片的强亮停止点不同。借返面换色、亮段到翻口停止。 |
| [`1014471`](../../../../../qq-show-fashion/fashion/thumbnails/1014471.gif)，仅商城 GIF | 银／金环件只有少量顶亮面与侧暗面；是框孔材料的相邻技法参照，不是腰扣同型实物，未据此虚构隐藏闭合。 |
| [`1007171-415`](../../../../../qq-show-fashion/fashion/previews/1007171-415.swf/1.png)、[`1017380-418`](../../../../../qq-show-fashion/fashion/previews/1017380-418.swf/1.png)，提取 PNG | 重看鞋帮／底色与足轴，本轮保留 R26 已确认的新鞋层；没有把底侧不足写成已修。 |
| [`1013161-415`](../../../../../qq-show-fashion/fashion/previews/1013161-415.swf/1.png)，提取 PNG／本轮 N1 | 细高跟与绑带不是 Seed 厚底同型，未用它取代厚底鞋结构依据。 |

原图、分册、本轮校准和原生图 SHA 见 [reference-hashes.json](author/reference-hashes.json)。

## 3. 本轮逐部位改动与复验

### 3.1 白短裙：宽浅扇面、窄短褶谷

对应手册 [2.5](../../../../../ai-reference/seed/fashion-design/02-clothing.md#25-白百褶短裙)，正式项 `se26-style-pleats`。原来六道近等强的灰紫长条及独立窄高光贯到下摆。现在以原创多边形铺 `#F1F1F8` 白底，`#FAF8FC` 主褶山、`#DFE4F0`／`#E5E8F2` 副面、`#B2BFD8`～`#C0C8DF` 的少量窄谷；各谷长度、起止和宽度不同。腰下阴面是独立 `#CBD4E7` 窄形，青紫下缘按各折分断。

只使用填色多边形和固定 1 px 折线；短线 `#C8CFE2`、`#D8DBEA` 随褶轴落下而不到下摆。外边的 1 px 低对比线 `#91A2BE` 与原腰裙注册保持。白斜片和浅青透明前片两个原分件及其 clip 未动，仍在白褶前。

1× 已查：白裙先读为白色裙量，至少三片扇面仍分开，未变成密排灰栏。4× 已查：宽浅面之间仅留少量短谷，下缘色块各自结束，原前覆片继续遮住下褶。透明区的原弱褶轴没有新增平行黑线；其细轴后续仍可由评委审视，不据本次静态复验宣称全部画风项通过。

### 3.2 画左：独立内层长尖及回折根

对应手册 [2.7](../../../../../ai-reference/seed/fashion-design/02-clothing.md#27-两侧长尖片回折与点阵标识)，正式项 `se26-left-tips` 与 `se26-style-long-cloth`。从原左腰向外的主青片保留总体方向，新增位于其后的独立窄尖：先铺 `#729FC0` 内层背面，再叠 `#B9D9E6` 回折和 `#6C8DAE` 短暗端；窄尖从主片内侧根连续下垂，末端比外主尖更低。它是第二闭合轮廓，不是主片内部一道分割线。

外主片用 `#91CAD8` 大面、`#65AEC4` 宽侧面和 `#D8E8ED` 回折，替换原连续细亮边；仅在两处转折放固定 1 px 浅短线，点列停在外主片。所有新增边为多边形／折线，未用贝塞尔或渐变。原后部弱透片仍存在，未改为身体遮罩。

1× 已查：左侧两尖的长度和颜色不同，与右单尖区分。4× 标准稿已查：窄尖根藏于主片后，两个末端不接成黑叉，腿轮廓和袜口仍连续。斜腿兼容槽存在布片在腿前的局部遮挡，逐槽记录见第 4 节；没有修改腿形来伪造空气缝。

### 3.3 画右：宽紫翼腹、青返面与印点停止

同手册 2.7，正式项 `se26-right-panel`、`se26-style-long-cloth`。原右片的近等宽长叶改为腰后发出的宽紫单片，向下先展开腹面，再收成一个主尖；不对称轮廓由原创折线色面形成。主面 `#9080CA`、转侧 `#7266B3`、末返 `#D1C8E8`。靠设备后方露一段 `#65B7CE` 青返面，上折 `#B0DCE8`，明确前紫与背青在同一折口相接。

印点 `#D9D8ED` 以大小不齐的圆点留在紫正面，末端小环章由椭圆和小多边形组成。青返面不复制印点。原长连续亮边改成末端一小段固定 1 px `#DED9EE` 线，较深面不再处处伴一条硬白边。

1× 已查：右片有宽腹，仍只一主尖；衣片与播放器、板夹是不同色块。4× 已查：板夹和机链仍在原 `prop` 层，板压在紫片前，印点不跨青返面，亮段止在转面。没有补看不见的背面文字或接口。

### 3.4 画右腰：亮框、暗孔、短针与侧环

对应手册 [2.4](../../../../../ai-reference/seed/fashion-design/02-clothing.md#24-蓝腰带方扣与自由尾)、[4.3](../../../../../ai-reference/seed/fashion-design/04-details.md#43-方扣扣针与腰链扣环)，正式项 `se26-waist-pin`。原整块浅青标改为 `#D1DAEE` 框、`#485897` 内孔和 `#E5E9F4` 顶亮短面。针用固定 1 px `#D7E3F2` 短直线从内框侧推进后停止，未伸出扣孔。旁边独立窄椭圆环用 1 px `#C8CFE9`，下接短暗段 `#8495B8`，原腰带自由尾、设备链与两件设备不动。

1× 已查：扣不再是一块实色浅方块，侧环与框分开。4× 已查：针停在孔内；新增侧环位于原链根旁，链仍沿原路径落到机顶，不从针头长出。隐藏的腰带背扣没有补画。

## 4. 十二槽逐一复验

两张 1× 联系表、四张腰裙 4× 前后页及四张右片全边页均已逐格查看。每个槽的 `targetGeometryHash`、`targetSvgSha256` 与 R26 完全一致；原 `body`、`hands`、`shoes`、全部 anatomy 与既有适配文件未改。以下记录画面观察，不替代后续正式浏览器接口审查。

| 槽 | 1× 与 4× 实见 |
| --- | --- |
| native-body-1 | 左腿向画左斜出，主片原本已与腿相叠；新内尖在腿前窄遮，腿在布片下继续接原紫袜。玩偶／手仍压裙前，右机板压宽紫翼。 |
| native-body-2 | 近膝屈向左，新窄尖前遮一小段胫侧，不能称两者全程有空隙；皮肤形未切改，袜口和原鞋接点完整。 |
| native-body-3 | 双腿较近，左两尖均在腿外，根从白斜片后出；右片展开后仍只一尖，设备不被吞。 |
| native-body-4 | 近膝略转，内尖与近腿之间留窄背景；白裙新浅面露在玩偶下缘，青覆片轴保留。 |
| native-body-5 | 近腿斜出，内尖与腿下段有局部前遮；双带、膝和紫袜自身连续，右返面不复制点阵。 |
| native-body-6 | 双腿交屈向画右，左双尖在两腿之外，内尖根无悬空；裙缘和右腿肤窗仍分离。 |
| native-body-7 | 腿在中间交叉，内尖停在外侧，不加第三腿状肤块；原腿带被衣边部分遮住的关系保留。 |
| native-body-8 | 玩偶在画右手中，左腿斜出；左尖局部压腿，手与玩偶的前后关系未动。右翼完整边另查右片页，未因局部裁图遗漏末尖。 |
| native-body-9 | 玩偶在画左髋前，遮住腰裙一部分；新内尖可从玩偶下方追到末端，腿边仍在衣片后，机板保持原位。 |
| native-body-10 | 抬晶手换向、玩偶在画右；近膝斜左处有布前遮，袜轴／鞋轴仍按原目标，不为裁片移动膝点。 |
| native-body-11 | 玩偶在左、双腿并近，左双尖与近腿间有窄空气，紫翼后侧完整；机屏／字牌没有被新色面盖过。 |
| native-body-12 | 两腿交叉，左双尖在腿外下垂，右单翼腹面和末环章同面；玩偶仍由原手在右侧承托。 |

## 5. 文件与验证边界

权威源共改 16 文件：标准和 12 槽 `bottom.svg` 共 13 份，加 `character.svg`、角色 `manifest.json` 和 `compatibility/manifest.json`。12 个 `layers.bottom` 哈希已更新；每槽 provenance 记录 R27，下装路径和目标身份未换。标准装配只执行 Seed 的 `--outfit-only`，未整体重建或刷新 catalog/runtime。

[implementation-check.json](author/implementation-check.json) 记录全改动名单、12 槽目标与部件哈希、118 个未改的 anatomy/body/hands/mannequin 相关文件，以及结果副本一致性。标准及派生 SVG 共 40 份可由 XML 解析器读取；修改源中无重复 ID 或未定义引用。新增图形仅为多边形、圆／椭圆和固定 1 px 直线／折线，旧稿其他部件的曲线和渐变按范围保留，未导入原生路径。

[pixel-change-bounds.json](author/pixel-change-bounds.json) 显示标准 1× 差异限定在 `(36,97)–(119,179)` 的腰裙区域，共 1983 像素；12 槽也在同一腰裙范围。标准图头脸、上肢接触和鞋袜区未变；12 槽对应部件源文件逐字节不变，新增衣片的局部前遮按第 4 节记录。R26 冻结全装、独评和签收文件保留原字节。

未运行评分、抽样、测试、全局重建或 GitNexus；未改共享 runtime/catalog；未进入 R28。12 槽按实际标准层序离线组合渲染，尚不等同正式评委的浏览器换装／卸装／表情往返复验。

## 6. 本轮未改余项

保留 R26 已确认的白鞋舌、双袢、外扣与紫青底。本轮没有加高厚底侧面，`se26-sole-volume` 仍待修。其余未改：薄刘海、马尾宽卷及发丝主次（`se26-fringe`、`se26-tail-volume`、`se26-int-hair`、`se26-style-hair`）；领下双钮、袖袢青前蓝背、白短衣次谷与举袖次谷（`se26-placket`、`se26-sleeve-loop`、`se26-style-bodice`、`se26-style-sleeve`）；双腿带两菱、晶暖顶、头侧两短滴（`se26-thigh-gems`、`se26-crystal-tip`、`se26-air-drops`）。这些共 12 项没有借本轮下装改动宣称完成。

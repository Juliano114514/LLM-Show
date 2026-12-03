# Seed R28（内部 88）作者交稿

作者 `/root/hair_face`。本轮集中处理侧高马尾宽卷、长等强亮丝和少数薄错片刘海；未改已确认的白褶、左双尖、右翼、腰扣。本文是作者交稿和复验，正式是否消除扣分仍由独立评委判断。

## 1. 权威源与起稿核对

唯一权威源仍为 [`ai-workspace/workspace/seed/r06-standard`](../../../ai-workspace/workspace/seed/r06-standard)，沿用原目录原位更新。标准语义件为 `parts/back-hair.svg`、`parts/front-hair.svg`，全部 12 槽在 `compatibility/manifest.json`；[`results/R28/seed/character.svg`](character.svg) 与权威全装同字节。

| 对象 | SHA-256 |
| --- | --- |
| 已签 R27／本轮起稿全装 | `5f8ff7b28ed345583d83356d6295bff183b06935d751c645dd5da6b43689fc0d` |
| R28 最终全装 | `c5cba5905aacaccf01666e2ab46d834b99f53b25069bb85f1bc52d90a6ca19ad` |
| 未改素体 | `8988fc51b000877be957b9ec283d2c413f0fafd6d352e08f855b5e9497e8b458` |

已核 [R27 全员签收表](../../R27/scoring/feedback-delivery.json)：13 人完成，`nextRound:88`。重新阅读本人 [review.json](../../R27/seed/review.json)、[feedback.md](../../R27/seed/feedback.md)、[兼容视觉附注](../../R27/seed/compatibility-visual-note.md) 和 [签收回执](../../R27/seed/feedback-received.json)，其报告／反馈／回执 SHA 仍与签发绑定一致。改动前权威全装与 R27 冻结稿逐字节相同。

对应正式问题为 `se27-pony-volume`、`se27-int-hair`、`se27-style-hair`、`se27-fringe`。实现源为 [`seed-r28-hair-volume.mjs`](../../../tools/remake/characters/seed-r28-hair-volume.mjs)，仅执行 Seed 局部装配。脚本默认只生成预览，`--apply` 要求当前全装仍为已签 R27；不要在最终稿上重跑。

## 2. 重新看的图与原生依据

已打开 [标准立绘](../../../../../ai-reference/seed/standard.jpg)、[A-Pose](../../../../../ai-reference/seed/a-pose.png)、[发型拆解](../../../../../ai-reference/seed/drawing-study/01-hair.png)、[服装拆件](../../../../../ai-reference/seed/drawing-study/02-garment-parts.png)、[逐层穿着](../../../../../ai-reference/seed/drawing-study/03-dressing-sequence.png)、[配件拆解](../../../../../ai-reference/seed/drawing-study/04-accessories.png)，并重读 [头发分册](../../../../../ai-reference/seed/fashion-design/01-head.md)。标准图高根、肩外宽回卷、青梢分叉、薄刘海叠到一眼上沿是本轮依据。A-Pose 的背颈短束、发型图的头帽背面与环件开口机构只作构造辅助，没有补为原作事实。服装和配件图用于核对新发尾附近的肩、袖、抬手与浮晶，未据辅助图改动作。

本轮共用 [原生校准板](../scoring/native-calibration.png)、[配饰板](../scoring/native-accessories.png) 与 [round-88 会话](../../archived/rounds/sessions/round-88.json) 的唯一 seed 均为 `dfa92ac23f30ef0b133063a9baa2c64c663a2dfbda63e98e`，两板已实际查看，没有重新抽样。配饰板是耳环对照，未用耳环决定发卷形。

| 原生同类图／状态 | 逐图实见与本轮迁移 |
| --- | --- |
| [`1026875-482`](../../../../../qq-show-fashion/fashion/previews/1026875-482.swf/1.png)，提取 PNG／本轮 N1 前发 | 高束上方是宽暗根与一小段集中亮带，长发腹面先成组。借高根压暗和亮段局部性，不取其直长外形。 |
| [`1026879-482`](../../../../../qq-show-fashion/fashion/previews/1026879-482.swf/1.png)，提取 PNG／本轮 N4 前发 | 棕长卷下端有不等长回钩孔，暗芯与外亮面分开，冠部细纹没有遍布整卷。借宽面—短暗芯—回钩孔的关系，未抄卷曲路径。 |
| [`1005072-482`](../../../../../qq-show-fashion/fashion/previews/1005072-482.swf/1.png)，提取 PNG／本轮 N2 前发 | 黑发冠侧亮带连续但对比集中，额尖少量分束，旁束有大静面。用于压弱额顶细亮纹、保少数片尖。 |
| [`1017365-482`](../../../../../qq-show-fashion/fashion/previews/1017365-482.swf/1.png)，提取 PNG／本轮 N5 前发 | 红黑侧发顶亮、侧转暗；亮色没有给每一条轮廓描边。只取转面强弱。 |
| [`1014735-482`](../../../../../qq-show-fashion/fashion/previews/1014735-482.swf/1.png)，提取 PNG | 浅绿／红黑斜额大片压出错片边，属于斜直发，不作为马尾卷形首选；只借额片与脸窗的压接。 |
| [`1026879-402`](../../../../../qq-show-fashion/fashion/previews/1026879-402.swf/1.png)、[`1028687-402`](../../../../../qq-show-fashion/fashion/previews/1028687-402.swf/1.png)，提取 PNG | 前者只见暗后帽，后者是极暗的细碎后发，均不能单独证明亮卷腹。本轮卷量以标准图及 N4 完整前卷为主。 |

参考图、手册、旧反馈、本轮校准与 7 张原生图的来源及 SHA 留在 [reference-hashes.json](author/reference-hashes.json)。全部是技法比较，没有把任何原生路径导入 Seed。

## 3. 逐部位改动

### 3.1 侧高马尾：宽卷腹、错位青梢和短暗芯

对应手册 1.4、正式项 `se27-pony-volume` 与两项发丝主次问题。旧稿侧尾是较窄长垂 S，分布多排细浅丝。现在从原发环下的高束位置重新构造原创多边形主体：中段向肩外展开，再从宽腹折回；上方保一个短外钩，下方青梢分成内回、小外回和较低主梢，末端高度不同。

主紫 `#9274BD`，较静宽亮面 `#A08AC9`，外侧背阴 `#796398`，根部短暗 `#5A4279`／`#76569F`，转蓝 `#82AFCB`，主青 `#91C5D7`，外回青亮 `#ACD8DF`。紫至青的色面沿各束错位进入，未用横直线切齐各束。主卷亮面是宽短多边形，折处留 `#644E8B` 小暗芯；撤掉旧尾部多排长线，只保三处固定 1 px 短笔，分别服务根部、转向和外梢。

工具是填色多边形和固定 1 px 折线。多边形折角用两次线性切角细分，仍由直线边组成；没有使用贝塞尔、特殊曲线、渐变或可变宽笔。细分只作用于本轮原创多边形，未接触原生几何。

1× 已看：高点到肩外宽腹先于细纹，青梢是数个错位端部，不再靠浅丝排数表现体量。4× 已看：外钩留背景孔，暗芯止于折回处，几段浅笔不贯穿整束；新增尾形仍在 body/top/hands 后。标准抬手与发尾附近较近，已查看全装图，未把它改成抓发或抓晶动作。该距离仍应由正式评委在同位界面复验。

### 3.2 额顶与刘海：延少数薄尖，压弱冠部细亮

对应手册 1.2、正式项 `se27-fringe` 与发丝主次问题。保留头帽、分缝、两侧鬓发及耳窗，移除旧的两组补充细丝和两类较长冠顶浅线。旧宽面不重画成排线，浅反光从 `#B8A0CF`／`#C3A9DA` 压成更邻近主面的 `#A28ABE`／`#A78BC3`。

新增三组薄错片：画面偏左的一束最长，延到眼顶附近；中片略短并转回；右片更短。各片以主紫 `#8968AD`、`#9270B8`、`#9878BD` 填形，窄暗侧 `#7B5A9F`，浅面 `#A68AC6`／`#B09ACD`。最长尖约在 1× 的眼顶区域，其他尖错开，片间留露额窗；只附两段固定 1 px 低对比短线。

1× 已看：额中不再只有短圆尖组，薄片长度不同，两紫瞳仍可读。4× 已看：最长片只遮眼顶可见交界，没有眼亮点或睫线透过实发；未移动眼、眉、脸形来迁就发片。两侧耳窗、青鬓端和下颌空气保持。

### 3.3 原双环、注册与相邻层保留

对应手册 1.3、1.5。青前环与后紫露段保留原件、原孔和原 back-hair 所有权；未补生成配件图中的开口机构。已从 R27 全装取环组并移除装配命名空间，与当前后发中的环组逐字节比较，相同，结果写入 [implementation-check.json](author/implementation-check.json)。高束仍接原环下，不把该结论扩写成新马尾全部内部路径与旧稿相同。

前后发注册和每槽目标绑定不换；脸、眼口、身体、手和衣装仍是原槽。标准与 12 槽的 13 份 `bottom.svg` 全部保留 R27 字节，因此白褶、左双尖、右宽紫翼、腰扣及六斜腿槽的前遮几何没有再改。R27 的局部胫前遮判定继续按原六板范围理解，不在本轮外推或重评分。

## 4. 可复查图证与十二槽实看

1× 为 140×226。`-4x.png` 是同一 1× 图最近邻放大；`-4x-vector.png` 是 560×904 向量重渲染，`-head-4x.png` 为其同位头肩裁图。

- [R27／R28 全装 1× 与头肩 4×](author/comparison-1x-4x.png)
- [修改前全装 4× 向量](author/before-character-4x-vector.png) · [修改后全装 4× 向量](author/after-character-4x-vector.png) · [修改后 1× 栅格放大](author/after-character-4x.png)
- [12 槽修改前 1×](author/before-compatible-12-1x.png) · [12 槽修改后 1×](author/after-compatible-12-1x.png)
- [1–3 槽头肩 4× 前后](author/compatibility-head-before-after-1.png) · [4–6 槽](author/compatibility-head-before-after-2.png) · [7–9 槽](author/compatibility-head-before-after-3.png) · [10–12 槽](author/compatibility-head-before-after-4.png)

每槽完整 SVG、1×、最近邻 4×及向量 4×均在 `author/before-native-body-N.*`／`author/after-native-body-N.*`。以下 12 行已经逐格对照；同组头位置相同，但手与晶的位置按各槽分别看。

| 槽 | 1×／4× 观察 |
| --- | --- |
| native-body-1 | 右手靠近发尾前方，手指仍在前，青梢不盖掌。右侧浮晶与新外梢保留窄背景缝；左偶在髋前接原手。 |
| native-body-2 | 额尖错长可见，眼亮窗保留；手在尾前，晶与尾分开。膝向左的原下装前遮未变。 |
| native-body-3 | 并近双腿全装下盘与旧图一致；头肩看右肩肤窗仍被身层保护，宽尾在后，环孔未封。 |
| native-body-4 | 内回青梢在白袖／裸肩后侧，外回不连浮晶。原双袖口、腕带及手轴保持。 |
| native-body-5 | 马尾宽腹外侧可读，较低主梢和小外梢不齐平；近掌的指缝不被后发色填掉，左斜腿原遮挡保留。 |
| native-body-6 | 下肢交屈未动；头部外钩孔透背景，冠部没有新增一排等强长亮线，手在前。 |
| native-body-7 | 左双尖与交叉腿全装同 R27；右发尾与浮晶仍是分开轮廓，青腕带不被发尾误读成接带。 |
| native-body-8 | 抬晶在画左、玩偶在画右，右侧尾发完整可见。较低青端在肩外，不改右臂／偶掌接点。 |
| native-body-9 | 抬手近右颊，手指和掌面仍在后发前，尾内暗芯与指缝分开；左髋偶和下装前遮未改。 |
| native-body-10 | 反向抬晶，右尾的三个不同端部均见，外钩不连环孔；两手原根、偶在掌上的关系保留。 |
| native-body-11 | 近脸右手与尾局部靠近，深发不覆盖可见指面；额片不遮两眼主瞳，右浮晶与外尾有窄空。 |
| native-body-12 | 反向抬晶／右持偶，尾在身后下垂，右肩裸窗与紫套口保持；交叉腿、双尖、原鞋袜未变。 |

## 5. 范围、哈希与复验边界

权威源共改 29 文件：标准和 12 槽前后发件 26 份，加全装 `character.svg` 和两份 manifest。24 个兼容发件哈希均已更新，12 槽 `targetGeometryHash`、`targetSvgSha256`、注册与适配目标保留；217 个其他源文件逐字节未变，包括全部身体／anatomy／手、衣裙鞋和素体。结果副本与标准装配一致。

[implementation-check.json](author/implementation-check.json) 留完整变更、保留名单、12 槽发件和目标哈希及环组比较。[pixel-change-bounds.json](author/pixel-change-bounds.json) 记录标准 1× 差异仅在 `(54,17)–(112,69)`，1148 像素；12 槽变化同样仅在头发区域。下装、腿、鞋的最终栅格没有因本轮更新改变。前额新增发片遮住的局部脸面按真实前遮处理，脸和眼口源本身未改。

修改源与完整派生共 53 SVG 已由 XML 解析器读取，26 个修改发件无重复 ID／未定义引用；12 槽 manifest 内所有现存层和 anatomy 哈希核对一致。标准装配只运行 Seed 的 `--outfit-only`。新增笔触均为固定每笔 1 px，多边形和基础圆／椭圆语汇；本轮新马尾没有渐变或特殊曲线，未改到的旧前发／环件保留自身既有曲线和渐变。

未抽样、评分、运行测试、整体重建、调用 GitNexus、刷新共享 runtime/catalog 或进入 R29。这里的 12 槽是按现有语义层序离线组装和实看；正式浏览器换脸、表情、穿脱往返由后续独评覆盖，本次不声称已重新完成该链路。

## 6. 本轮未改的具体余项

以下 9 项保持待修，未因本轮发型改动宣称消除：领下青窄片双钮 `se27-placket`；袖袢青前蓝背 `se27-sleeve-loop`；厚底侧／前护中底分阶 `se27-sole`；双腿带两菱 `se27-thigh-gems`；晶暖顶 `se27-crystal-tip`；头侧两短滴 `se27-air-drops`；白胸次谷 `se27-style-bodice`；举袖次谷 `se27-style-sleeve`；青覆片弱褶轴 `se27-style-overlap`。

后续复验发型时，应保 1× 肩外宽卷、薄错片和双瞳可读；4× 看回钩孔、短暗芯、反光停止、发尾与掌／晶的窄间距。若以后再动长片，必须回到 R27 六斜槽的同位全装／去件／原生对照，保持膝胫和袜鞋轴；本轮未动这些几何。

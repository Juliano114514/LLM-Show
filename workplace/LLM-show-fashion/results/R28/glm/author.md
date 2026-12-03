# GLM · Fashion R28（内部 88）作者交付

本轮承接已签评 R27 稿。开工核对 `feedback-delivery.json` 的 `verified:13 / nextRound:88`，以及本人的正式评审、反馈与签收回执；R27 全装前 SHA 为 `5d9b1a1047fe25dac1c0fe8489f02466eb4bd629d97f907bf47988d2e48331ed`。本轮针对画风 94.08 中的白袖硬谷，并结合设计项右白返片处理可见衣片；不重新抽样或评分。

## 本轮实改

| R27 正式问题 | 实际修改 | 保持与复验 |
| --- | --- | --- |
| `gl27-style-sleeves`：两袖多圈尖长浅紫谷切碎白主面 | 将袖面改为一片宽白中间面、少量灰紫承重侧面与肘内短谷。肩侧受拉面比肘谷长，次折在转面处停下；抱书前臂不再被通长细亮/细谷带分成多圈。 | 所有袖的原外轮廓路径保持不变。独立腕褶、窄带、小扣、袖徽和臂束保持原组，书边裁切与掌腕接点不动。 |
| `gl27-white-return`：三段近规则尖梯代替宽长卷翻面 | 保留原腰挂点和各姿态原有的下段侧向适配，将右白返改为连续白片上两段宽窄、露量不同的灰返面。前段宽长，后段短收；宽面先定布量，短边才指示卷返厚度。 | 原 `bottom` 腰裙组的父变换不变；原尾与身体不动，白片边止在实际遮叠处。R27 新黑尖片、原银链、腰结、双菱、黑字带与长坠原文本完整保留。 |

本轮新增绘制只用封闭多边形和固定 1px 折线。袖面的旧定义保留供现有资源引用，但新绘制面不新增渐变、特殊曲线或变宽笔；原袖轮廓不因重排内部光影而改形。新白返片也采用基础折线色面，没有移植原生衣服。

## 真实分层与叠穿

标准稿的实质修改涉及 `parts/top.svg`、`parts/fingers.svg` 和 `parts/bottom.svg`：

- 托脸侧袖仍在 `top`，其原父级镜像/旋转与袖口注册不变。
- 抱书侧上臂、臂束和袖 Z 仍在 `top`；抱书前景横白袖与宽腕褶实际在 `fingers`。本轮在 `top` 的后层袖面及 `fingers` 的前景袖面同步使用同一份新布面，原前景裁切不动。
- `hands` 是腕掌交接，未把白袖误归入其中。手肤、书壳、指前遮挡以及书下承托点均保持原文件。
- 兼容姿态按其原有三个上臂家族分别绘制宽面，不把标准抱书姿态硬套到其他臂向；12 份身体和绑定完全保留。兼容 `fingers` 原文件没有袖面可改时保持原文件。

“卸 top 仍见抱书前景袖”继续是当前真实装配结果，不把它当作残影，也没有为了卸换展示而迁移图层。

## 原作、分册与同轮原生

标准立绘中，托脸臂向上折回，抱书臂横向回到书下，两侧袖谷不能按 A-Pose 空垂袖复制。02 的白衬衣/袖节点、03 的层次和 `garments.md` 3.3–3.5 提供衣根和短压褶依据；标准图与 02 右斜白片、3.8 提供宽卷返面依据。隐藏上胸、背部和尾后白片不补画。

R28 已固定唯一种子 `dfa92ac23f30ef0b133063a9baa2c64c663a2dfbda63e98e`。本轮读取并观看两张预校准原生板，N1–N5 为 `native-body-3 / 7 / 1 / 5 / 2`，不复用旧轮校准判断。N1/N2/N5 的浅色 `top1` 可对照宽主白面；N3 的 `top4` 则用于区分长面与局部转折，非把披物外形借给白袖。

实际原生图证与文件 SHA：见 [native-sources.json](native-sources.json)。

- [R28 top1 / 1001072-442 1×](native-R28-top1-1001072-442-1x.png)、[4×](native-R28-top1-1001072-442-4x.png)：观察浅布宽亮面与少量侧灰面分工。
- [R28 top4 / 1043299-421 1×](native-R28-top4-1043299-421-1x.png)、[4×](native-R28-top4-1043299-421-4x.png)：观察条纹服从布面大方向；本角色没有照搬其条纹。
- [分册白袖同类 1043298-421 1×](native-sleeve-1043298-421-1x.png)、[4×](native-sleeve-1043298-421-4x.png)：观察袖筒浅面、肘侧暗面与腕肤连续关系。
- [分册叠裙同类 1018139-421 1×](native-drape-1018139-421-1x.png)、[4×](native-drape-1018139-421-4x.png)：观察亮上面压灰回面及边的薄厚，不借它的短裙轮廓。

标准、A-Pose、四张 drawing-study、Fashion 分册以及 R28 固定板指纹见 [references.json](references.json)。01 的长发与 04 的尾/鞋余项沿用正式意见，不把本轮衣片改动当作它们已修复。

## 1× / 4× / 12 兼容图证

- 全装：[R27 1×](full-before-1x.png) / [R28 1×](full-after-1x.png)，[R27 最近邻 4×](full-before-4x.png) / [R28 最近邻 4×](full-after-4x.png)。先看白袖是否留下主面、白返是否仍读连续长片，再看细谷。
- 细看：[全装修改前矢量 4×](full-before-detail-4x-vector.png) / [修改后](full-after-detail-4x-vector.png)，检查袖根、袖肘、掌腕和白片卷返。
- 真实前景袖：[fingers 修改前 1×](foreground-sleeve-before-1x.png) / [修改后 1×](foreground-sleeve-after-1x.png)，[修改后矢量 4×](foreground-sleeve-after-detail-4x-vector.png)，避免只看 `top` 便漏掉主白袖面。
- 上装隔离：[修改前 1×](top-before-1x.png) / [修改后 1×](top-after-1x.png)、[4×细看](top-after-detail-4x-vector.png)。下装隔离：[修改前 1×](bottom-before-1x.png) / [修改后 1×](bottom-after-1x.png)、[4×细看](bottom-after-detail-4x-vector.png)。
- [12 兼容姿态前后 1×](twelve-poses-before-after-1x.png) / [12 兼容前后矢量 4×](twelve-poses-before-after-4x-vector.png)：每格左 R27、右 R28，逐格查看袖轴/袖口、书掌接点及白返片与尾的遮叠。

## 同步与验证

标准全装、03 穿衣过程稿、原透明度的人体带衣检查稿及其 PNG 已同步；12 个兼容全装和上装/书接口稿及 PNG 同步。常用头肩裁图、明暗底、对比图最后成品栏和十二接口总览也同步，不改这些展示的非图稿内容。

[verification.json](verification.json) 记录 1206 项检查全部通过：选定袖/白返组件之外的 SVG 文本保持等价；袖外轮廓路径不变；R27 腰部和其余语义层保持原哈希或原文本；所有 manifest 图层哈希、SVG ID/资源引用及 12 份几何、绑定、来源均核对。`analysis.sha256`、manifest 与导出全装一致。既有契约字段和 codeHashes 不变，最新作者记录放在 `authorRevision`。

工具通过 `node --check`，没有新增测试代码或执行测试。静态结果和导出成功不作为本轮画风/还原通过的声明，仍等待正式独立评审。

- 前 SHA：`5d9b1a1047fe25dac1c0fe8489f02466eb4bd629d97f907bf47988d2e48331ed`
- 后 SHA：`cee2b58cd4226f1bf863f92db6eaf908387820beef9c9147f86b1988eb7d98b8`

前源稿及 metadata 在 [before](before/character.svg)，后源稿见 [after.svg](after.svg)；开工完整基线及 R27 全员交接在 [baseline.json](baseline.json)，实际改动文件/后 SHA 在 [changed-files.json](changed-files.json)。所有写入限于 GLM 源稿和本目录，未改共享 runtime、评分或抽样，不启动 R29。末次检查共享 catalog 全文件在并发期间变化，GLM 条目仍为签评 R27 输入，本作者未写该文件。

## 余项与复验关注

长发松散主组、齐刘海与贯长灰丝、白前片/黑侧裙/灰底摆硬谷、白尾分区/圆毛量及靴体方跟本轮未处理。当前白袖是否足够柔软、右白返的宽长回面是否贴近原作，以及新 1px 短谷在原尺寸的强弱，需要独立评委按 R28 同组图证判断，不提前声明这些反馈关闭。

# Gemini · Fashion R28 作者交稿

唯一作者 `/root/author_gemini`，内部轮次 88。已核 R27 全员交接 `nextRound:88`，本轮只处理正式反馈 `ge27-skirt`，停在 R28。未评分、抽样或改共享 runtime。

## 同版与落笔依据

开工前 character 与 R27 冻结 `v-823685116acb7fb9/character.svg` 逐字节一致。

| 版本 | character SHA-256 |
| --- | --- |
| R27 冻结 / 改前 | `bea8fdeb29cd92d65f582d252161b39bfebb4b9021905556626cc97bc6fa97d1` |
| R28 | `ccfdb713064bc9c7c60131fe99b1ec4b1a28c59d79ebc5f90b7ab3c4e8cbd56e` |

依据 R27 正式评审：白裙虽在，但主要只读成紧贴深围片的一圈小圆瓣/窄边。对照标准立绘、A-Pose、drawing-study 02 白裙和 03 先白裙后围片的顺序，以及 `fashion-design/garments.md` §3.11–3.12，优先恢复原画右腿前可见布量；不把辅助图的完整规则层数当成原作要求。

已实看 R28 唯一预校准五套与配饰校准范围中的相关组，沿用 seed `dfa92ac23f30ef0b133063a9baa2c64c663a2dfbda63e98e`，body 顺序为 3、7、1、5、2。浅布比较采用 N1/N2/N5 的 `1001072-442`、N5 的 `1014704-421` 可见白布面；相近白层裙单件 `1018139-421` 按 §3.11 作为布量、上短下宽和浅接触影参考，另存 [原生白裙 4×](native-1018139-421-4x.png)。没有借用原生轮廓、路径或像素作正稿。

## 改动与真实遮挡

`gemini-remake-gathered-ivory-underskirt` 内重画右侧宽扇白布、不同高低的前后层口、少量短折根与反面。新绘为实色闭合多边形与固定 1px 折线，亮暗以色面承担，没有新增渐变或变宽笔画。

现场同时发现原两个长披片组绘在白裙前方，实际挡住右侧白裙布量。按原作“腰后披片在后、白裙在前、深前围片压白裙”，把两个现有披片组整体移到白裙之前绘制；组件几何、变换、金边、宽尖星和原细尾末星内容逐字节不变。深前围片仍在白裙之后绘制，真实遮住白裙上根。此处是目标白裙的层根修正，没有重画已认可披片。

同步标准 `parts/bottom.svg`、原姿 character、03-costume、body-under-costume，以及 12 个现有兼容 bottom 层和 full-compatible 全装、manifest。前发、后发、双髻、回钩负形、人体、双手、脚向、单尾及其语义层原文件均不改。

## 实际图证与复验

前后板左为 R27，右为 R28：

- [原姿全装 1×](full-before-after-1x.png) · [原姿全装 4×](full-before-after-4x.png)
- [下装隔离 1×](bottom-before-after-1x.png) · [下装隔离 4×](bottom-before-after-4x.png)
- [白裙单件](skirt-isolated.png)
- [12 兼容全装 1×](twelve-compatible-1x.png)
- [4× body1–3](twelve-compatible-page1-4x.png) · [body4–6](twelve-compatible-page2-4x.png) · [body7–9](twelve-compatible-page3-4x.png) · [body10–12](twelve-compatible-page4-4x.png)

已实际逐页检查原姿和 12 稿：1×右侧白裙主块与深围片、紫披片可分，4×层口有高低、上根藏于原围片下；腿窗仍开，未变成白短裤。白裙遮住披片根部一小段，但各宽/细披片和独立尖星仍可定位；原手仍绘在裙前。双髻与后卷孔保持，原关节轴、脚向和抬指/外伸动作没有移动。这是作者观察，最终还原与画风接受状态待独评。

低成本核验已完成：SVG 命令、重复 ID、内部引用检查通过；12 个兼容契约有效，所有语义层与 manifest 哈希匹配，binding 与 targetGeometryHash 原样。白裙与两个整体调序组件以外的内容逐字节一致，两个披片组件内容逐字节一致；25 个目标 SVG 更新，284 个未改 SVG 哈希保持。脚本 `node --check` 与限定范围 `git diff --check` 通过。未编写测试或全量构建。

前后文件 SHA 与保护计数见 [evidence.json](evidence.json)、[baseline.json](baseline.json)；12 目标绑定与哈希复核见 [verification.json](verification.json)。

## 未处理项

`ge27-sleeves` 双钟口和白里展开；`ge27-thigh-band` 单腿带；`ge27-shoe-hardware` 鞋扣结；`ge27-earring` 独立耳坠；以及 `ge27-style-hair/top/bottom/ankle/tail` 的局部材质余项均未在本轮处理。

白裙只补原已露出的份量与层根，不声明辅助图隐藏层数。未宣布反馈关闭或评分通过，不进入 R29。

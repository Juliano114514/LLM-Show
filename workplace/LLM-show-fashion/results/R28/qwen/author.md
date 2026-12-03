# Qwen · 正式 R28 作者稿（内部 88）

本轮从 R27 已签同版继续，只集中落实 **qw27-waist-ornaments：腰部独立挂件组**。在 `top` 增加三个分根组件：左腰软花与斜带菱穗、右腰蓝白硬章、右披片四瓣金结蓝穗。保留原中央四瓣长串、辫尾结、包链和全部接触，不用同一根中央串替代多个挂件。

## 本轮依据

已读 R27 [正式报告](../../R27/qwen/review.json)、[逐项反馈](../../R27/qwen/feedback.md) 和 [本作者签收](../../R27/qwen/feedback-received.json)，核对 [全员交接](../../R27/scoring/feedback-delivery.json) 的 `verified:13 / nextRound:88`。R27 报告 SHA 为 `65c01009be750b92b9f9bc3efad389f9bd4dd9814e5e2a8a594f23f5e378d17e`，本轮起稿全装与 R27 冻结全装一致。

R28 唯一官方 seed 为 `dfa92ac23f30ef0b133063a9baa2c64c663a2dfbda63e98e`。已打开同一评委的 [原生预校准图](../scoring/native-calibration.png) 和 [饰件图](../scoring/native-accessories.png)；五套身体依次为 `native-body-3 / 7 / 1 / 5 / 2`。饰件图是耳环的实装/卸装，不能据此声称有同款腰章或四瓣结。作者未另抽样或评分。

本轮重新查看同版 [标准立绘](reference-standard.png)、[A-Pose](reference-a-pose.png)、[01 发型](reference-01-hair.png)、[02 服装](reference-02-garment-parts.png)、[03 叠穿](reference-03-dressing-sequence.png)、[04 配饰](reference-04-accessories.png)，并保留 [标准腰饰局部](reference-waist-groups.png)。标准控制左花、右章、披片金结各自位置；生成配饰图中的白星不替代原作三块白形。

对应 [04-accessories.md](../../../../../ai-reference/qwen/fashion-design/04-accessories.md) **5.9 左腰花、5.11 右腰圆章、5.12 左斜带菱穗、5.14 右披片结穗**。按总册固定1px笔及基础闭合面要求制作，不增加渐变、贝塞尔或变宽笔。

实际同类原生证据：

- **1017839-421**：[实际矢量4×](native-1017839-421-4x.png)。本轮官方 N1 同类粉裙的白腰结可见，借软结压腰、带尾从结根垂落与短折面的方法，不采用其宽白结尺寸或路径。
- **1014471**：[商城缩略图](native-1014471-thumbnail.png)，只有缩略图证据。借金属环孔透底、亮暗面与孔相分的可见关系，不把手环当作同款四瓣结，也不推断不可读的细工艺。
- **1017318**：[商城缩略图](native-1017318-thumbnail.png)，同样仅缩略图。只能辅助判断小硬件与深衣底分离，腰章轮廓、三白标与辫结遮挡仍按标准自主构造。

## 具体落点与方法

**左腰软花/斜带菱穗**位于花根 `(58.8,91.1)`，对应 `qwen-r28-left-waist-flower-and-slant-ribbon`。四片蓝色软瓣围小金心；蓝金窄带从花下斜向画左，至约 `(51,111)` 独立接小菱，再接蓝穗至 y130。带、硬菱、软穗分面，带根与花相接，和 x66 附近原中央长串分开，不碰扇穗。

**右腰独立蓝白章**对应 `qwen-r28-independent-blue-white-waist-badge`，中心约 `(80,94.6)`。金角圆盾、蓝芯与三块白形分别闭合，插在原辫尾结之前绘制，让原结自然盖住上框。保留腰章与布结的硬软分工，不在结面上画一条贯穿金线，也未使用生成白星。

**右披片金结蓝穗**对应 `qwen-r28-right-cloak-ribbon-knot-and-tassel`。从原右结下 `(85.6,96.4)` 另起窄蓝金带，沿深披片前下落，接约 `(94,160.5)` 四瓣金结；再由自己的珠帽接短蓝穗，止于 y177。金结四孔为真实透明子路径，穿着时透底部深蓝披布；不是填白点。它与中央串、左腰串及包链均不共根，手包仍在该挂件的前景。

新增组件统一在 `top`，对应正式意见的实际层。`qw27-drape` 的软兜仍属于 `bottom`，本轮没有把新增腰饰带当作软兜修复，也没有改动披衣或已认可的后发卷孔。

全部新增几何只含 **M/L/Z**，新增笔宽固定 **1px**；宽度变化由闭合色面决定。旧上装内容没有重绘：去掉 `qwen-r28-independent-waist-ornaments` 后，标准及兼容上装可以逐字还原起稿文本。

## 1× / 4×前后

下图均左 R27、右 R28。每人1×为140×226；4×由同一1×栅格最近邻放大。

![全装1×前后](before-after-1x.png)

[全装4×](before-after-4x.png) · [上装隔离1×](top-before-after-1x.png)

![腰饰穿着4×前后](waist-before-after-4x.png)

![上装隔离4×前后](top-before-after-4x.png)

[腰章同位4×](badge-before-after-4x.png) · [披片金结同位4×](cloak-knot-before-after-4x.png)

已实看1×：左斜带菱穗、右腰章和披片较低金结穗能分别定位，原中央串仍在，挂件高度不同。4×核了斜带接花、菱上下连接、原结盖章、披片结孔透底与珠帽接穗；未将高密度矢量放大当成1×像素证据。

## 12槽、源保护与 SHA

已逐个打开 [12槽全装1×](twelve-full-1x.png)、[12槽上装4×](twelve-top-4x.png)，按 `native-body-1…12` 排列；单槽 `-full.png / -top.png` 在本目录。各槽 `parts/top.svg`、`top-interface.svg` 和 `full-compatible.svg` 均同步。兼容目标、绑定与原上装坐标框架不变，未把标准人体或手势套入兼容槽。

**272 个非涉 SVG 哈希不变**，包括 R27 两发层、R26 `bottom`、人体/解剖、手指与道具。只新增当前腰饰，原中央长串、横腰带、辫尾结、R25 白袖口等上装原内容也逐字保留。标准14层哈希、12槽上装哈希、各槽全装及作者代码 SHA 已同步至本角色 manifest，`sourceRound:88`。

整套实际变化 **521 个1×像素**，边界 `x48–97、y87–176`。

- R27 全装 SHA-256：`ef82fd5cf27ae0be942d7cd17fd39d30d1f11c3932e3aff4e32b452b6c4adeed`
- R28 全装 SHA-256：`6d7339b0b515c1cd3aa3314fb9cdf77e0e98d83459399c31ef675199747e118d`
- 作者工具 SHA-256：`9eee83029f28fb1d55ebc4162f4961f301d2c9453753a385540e2e1b99e15039`

SVG 路径参数与 ID 引用、兼容契约、实体层哈希和 `node --check` 已通过。验证只证明所覆盖的文件/装配一致性，不代表独立艺术验收。来源、官方样本及各槽 SHA 见 [evidence.json](evidence.json)；起稿保护清单见 [baseline.json](baseline.json)，局部工具为 [author-r28.mjs](author-r28.mjs)。

## 独评复验与剩余项

复验先看同位全装与上装1×：左花与斜带、右章及披片结穗是否各自成件、不同根高，原中央串和包仍独立。4×沿每件根、连接、菱框、孔和穗帽追踪，确认金章上框止于原结、四孔透深蓝而不透白、穗不接包链；再用本轮官方五套及12兼容实装确认自然遮挡。结穗被前景手套或包遮住的部分不强行展开。

本轮只提交 qw27-waist-ornaments 组的可见实修，不预先关闭该意见。其余保持待核：`bottom` 右披布软兜与两内摆、鞋形/鞋面、白片底菱串与前踝珠链、胸主坠、额前叶束、冠前细丝与松卷硬折、裙袖材质。尤其胸主坠和裙底菱串没有因本轮新增腰章而被视为补齐。

本作者停在正式 R28；未写共享 runtime/catalog，未抽样、评分、编写测试或进入 R29。

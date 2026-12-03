# MiniMax R29 作者回传

本轮对应内部 89，处理 R28 正式条目 `mm28-coattail` 与 `mm28-fly`。右外套增加独立长粉里，左侧增加细飞带。两件都归 `top`，保留格裙粉衩的 `bottom` 归属。新鞋、鞋结、腕口、手与海螺接触、关节及脚轴保持 R28 原文件。

## 起点与实图依据

从 [r06-standard](../../../ai-workspace/workspace/minimax/r06-standard) 的 R28 签发同版起步，完整稿旧摘要为 `3798c3d9b2bd0f82490df4354b5a514e7736dc881b31113d040cd1bc8264181f`。已读 [R28 正式反馈](../../R28/minimax/feedback.md)、[review.json](../../R28/minimax/review.json) 的 12 条返修与 [本人回执](../../R28/minimax/feedback-received.json)，并核全员交接的 nextRound 89。

以 [标准原图衣摆与包](author/reference-cloth-and-bag.jpg)、[右摆裁图](author/reference-right-tail.jpg)、[左细带裁图](author/reference-left-fly.jpg) 为定形依据。右侧录音机后有宽翻面，粉里另向膝旁延伸。左侧细粉带从衣侧后方飘出，经过棕包带后，末端有浅端片。它与下方宽衣片不是一件。

核对了同版标准、A-pose、02 服装拆件、03 叠穿、04 配饰和 [分册 3.4](../../../../../ai-reference/minimax/fashion-design/garments.md#p3-4)、[3.8](../../../../../ai-reference/minimax/fashion-design/garments.md#p3-8)。A-pose 与细节图辅助分清面里和部件归属，原图的指向、托螺、交腿及飞摆仍作主证据。背部完整燕尾、隐藏固定扣和内袋没有据辅图补入。

沿用唯一 seed `1dc7dfc6a8b981db3fa2c734faa2344aaaf8908949762487`，已看 [五套预校准](../scoring/native-calibration.png)、[饰件图](../scoring/native-accessories.png) 及 [固定清单](../../archived/rounds/sessions/round-89.json)。采用重导后的校准图，摘要为 `df35ef27e9856ebdd71014e36c468a10512311d8456ef3173c8760b24bdad2d1`，没有重抽。

同轮 N1 黑无袖、N2/N4/N5 浅色无袖、N3 披肩均没有同构长粉里和细飞带。它们用于衣肤边、布面与遮挡主次。另逐图看实际 [1043298-421 白外衣](author/native-1043298-421-6x.png)，借宽浅布面、短暖接影及翻边收束。长摆、细带的形制与路径从 MiniMax 原图原创概括，未复制原生的路径、纹样或坐标。

## 可见改动与层位

在 13 张 top 的现有外套组里，替换旧右粉里短角，增加 `r29-top-long-right-lining`。上段接原外套翻面并受录音机遮挡，下段延到膝旁，保留宽粉面、短折暗面和摆端。原白色外片保持。新衣摆与既有裙粉衩可以分别卸下。

增加 `r29-top-independent-left-fly`，细带从侧后已见处沿左后方展开，根端由现有衣片和包带遮住，末端浅片按原可见量概括。宽衣片、肩外胶片孔带与这条细带各自保留，不把细带连到手或笔袋。

新增绘制只有闭合多边形填面，边界由相邻色面收束，没有另加完整描边、新曲线、变宽笔、渐变或位图。需要的细节仍以 140×226 成稿上的固定 1 px 工具为上限，本轮新件未额外增加笔线。

现行 14 层契约中 top 在 bottom 之后。为保持该契约，右新摆按每套本角色现有下装的边缘建立折线裁切，只绘原本可见的外侧布片。裁切依据是当前 MiniMax 下装，未取原生游戏素材轮廓。卸 bottom 后这些可见布片仍在，不据空出的区域补未知隐藏布幅。

## 兼容旧层整理

标准 back 为空，12 个兼容 back 原来都含旧后衣片和一条旧粉带。本轮逐份去掉旧粉带及其专用色定义，把新细带统一放入 top，避免穿上装后出现双带、卸上装后旧带仍留。兼容 back 的其余后衣片、里面和折线完全保持，见 [旧新 back 对照](author/before-after-compatible-back-4x.png)。

共改 27 个工作源文件，分别为 13 张 top、12 张兼容 back、完整 character 和 manifest。其余 249 个摘要不变。manifest 只更新 12 组 `layers.top` 与 `layers.back` 摘要。身体、手、鞋、素体分件、目标几何、脚型和所有绑定参数均保持。没有独立 adapter 可同步，沿用现有部件路径与装配顺序。

旧兼容后衣片仍属 back，卸 top 时会保留。这是本轮明确保留的既有契约边界，不能把它表述为整个外套已经随 top 全部卸下。本轮两件新增布片和细带随 top 卸下。

## 已看图证与验证

![左 R28，右 R29，均为 1×](author/before-after-1x.png)

已看 [完整 4×](author/after-4x.png)、[衣摆前后 4×](author/before-after-cloth-4x.png) 和 [完整 1×](author/after-1x.png)。1×左细带与右宽摆分成两种剪影。4×细带经过包带后，粉里在机身后，格裙孔边没有变成衣摆接缝。

标准的 [穿着、卸 top、卸 bottom 1×](author/wear-topoff-bottomoff-1x.png) 与 [同位 4×](author/wear-topoff-bottomoff-cloth-4x.png) 按左中右排列。卸 top 时新细带和新长摆消失，格裙粉衩保留。卸 bottom 时格裙与裙粉衩消失，新 top 长摆和细带保留。包机、手和新鞋仍为原部件。

12 套兼容均逐格看过以下实图，按 native-body-1～12、从左到右排列。1×每行 6 套，4×每行 4 套。

- 穿着的 [1×](author/compatible-12-wear-1x.png) 与 [4×](author/compatible-12-wear-cloth-4x.png)。新细带均为单条，长摆在裙缘外，手及设备仍在其前。
- 卸 top 的 [旧 1×](author/before-compatible-12-without-top-1x.png)、[新 1×](author/compatible-12-without-top-1x.png) 与 [新 4×](author/compatible-12-without-top-cloth-4x.png)。旧粉带原会留在 back，新稿已无此残留，既有后衣片仍在。
- 卸 bottom 的 [旧 1×](author/before-compatible-12-without-bottom-1x.png)、[新 1×](author/compatible-12-without-bottom-1x.png) 与 [新 4×](author/compatible-12-without-bottom-cloth-4x.png)。弯腿、交腿和展开手姿各自保留，新长摆不随裙衩消失。

逐姿态记录见 [compatible-observations.json](author/compatible-observations.json)。这些图由实际作者源按现有 14 层契约合成，是作者的分层穿脱验证。衣橱按钮和运行时装卸仍需协调者接入复验。

275 份 SVG 可解析，改动 SVG 的 ID 与本地引用检查通过，252 个兼容部件摘要匹配清单。13 张 top 除指定三块旧短里替换和新件外，其余文本相同。12 张 back 除旧粉带及其专用色定义外，其余文本相同。恢复 manifest 的 24 个旧摘要后，其全文摘要与开工值一致。

标准 1×有 569 个像素变化，包围盒为 `(11,75)–(112,155)`，上界不含端点。头、双腕与足部区域的前后像素相同。新完整稿摘要为 `53c9f1ff6af1097f4fda3d3f0b9f2a096b7723a0c13df4701dd61417f8133d1b`。逐文件前后值见 [changed-hashes.json](author/changed-hashes.json)、[开工清单](author/before-hashes.json)、[成稿清单](author/after-hashes.json) 与 [verification.json](author/verification.json)。作者脚本为 [author-cloth.mjs](author-cloth.mjs)，旧稿在 author/baseline 留存。

## 保留项与交付边界

`mm28-bag` 跨裙斜段与双扣未改。原图可证该斜段，但兼容下垂手会经过线路，现 prop 排在 hands 之后，直接叠带会压手，需要另做逐姿态遮挡和包环衔接。本轮保持原包、挂点和手，未以一条孤立斜带冒充修复。

后粉白板、手持螺侧形、细螺耳坠、短软卷、棉面和格随折等其余条目仍保留。两件本轮布片是否解除原扣分，等待独立评审。没有抽样、评分、修改共享文件、构建、发布或开启 R30，继续保留 MiniMax 专任作者身份。

# MiniMax Fashion R24 作者回传

承接已采用 R23 `ab905345bc3018c689772b80badcf067dcea253205703e0f75d8303535cd854d`。本轮只处理 `mm23-r-access` 中的包侧笔具分袋，标准稿及 12 个适用兼容组同步。没有抽样、评分或启动 R25。

## 原作、原生与病因

已实际读取 R23 `review.json` 与 `feedback.md`，包括逐区域、逐参考及人体意见。报告原字节 SHA-256 为 `43311d6159af5fdf30600c558f0ea25a933c53f226a2e37aee629a49a63df3c6`。开工核对冻结 R23 的 275 个 SVG 与当前 `r06-standard`，完全一致。

按同版标准立绘及 `04-accessories.png` 的包正、侧图核对：当前挎包右侧可见红、蓝等笔具，上半露在袋口外，下半藏入分袋，袋面有束带与铆点。已打开 [原作包侧裁图](author/source-bag.jpg) 和完整配饰分解图。

当前稿中两支笔与侧袋的路径其实已经存在，但它们画在 `r18-leather-gusset-and-seat` 等侧褶之前，被后来的皮革面覆盖。正常尺寸和 6 倍图均显示侧面近乎空白。因此本轮选择恢复真实袋口层位，保留包体负重和侧别，不移海螺或手掌。

原生参照为毛绒提包 `1043302-421.swf`（native-prop-2）：已看 [正常尺寸](author/native-bag-n2-1x.png) 和 [6 倍图](author/native-bag-n2-6x.png)，只用于校准小画布上包带入袋、接合暗面及独立边缘的可读程度。它的毛绒材质与本角色不同，皮革分袋造型以原作为准，未复制原生路径。

## 改动

- 移除被盖住的旧分袋/两支笔路径，在原侧褶前层重画 `r24-bag-side-tool-compartments`。原侧褶、包身、场记板和挎带保持原形。
- 袋口后方先画暗内腔和三件错高工具，笔杆按现有侧面方向倾斜；袋前片再遮住笔杆下部，避免工具贴在袋外。
- 补分格缝线、窄折回袋口、下缘压影及束带两铆点，线与带跟随包侧平面。仍由原包体承托，不增加独立悬浮挂点。
- 12 个兼容组原本复用相同袋局部几何，因此同步同一分袋组；各组 `minimax-hip-registered-press-bag` 的原有平移、缩放和包带挂点不变。

## 已看证据

已实际打开 [R23 / R24 140×226 并排图](author/before-after-1x.png)，左旧右新。正常尺寸现在能看到包侧红蓝笔具和皮革分袋。

![R23 与 R24 正常尺寸](author/before-after-1x.png)

已打开 [旧袋 6 倍](author/before-bag-6x.png)、[新袋 6 倍](author/after-bag-6x.png)、[仅 prop 隔离 6 倍](author/after-prop-6x.png)，确认笔根进入袋口、前袋遮住笔杆、包侧厚边与身体裙面关系。

已实际打开 [12 个兼容姿态 1 倍组合图](author/compatible-12-after-1x.png)，按 native-body-1～12 顺序，六列两行；再看 [native-body-1/8/9 包侧 6 倍](author/compatible-bag-placement-6x.png)，复核三种代表性挂位。图像由当前 SVG 直接栅格生成，不替代协调者接入实际衣橱后的装卸复验。

## 范围与静态核对

实际改变 15 个工作源文件：标准 `parts/prop.svg`、12 个兼容 `parts/prop.svg`、本角色 `compatibility/manifest.json` 和重组的 `character.svg`。另外 261 个文件哈希不变。R23 裙格、上装/袖口/翻领、人体/手掌及独立素体均未改。

对 13 张 prop 分别做矢量树范围比较：去除本轮分袋增量后，与冻结 R23 一致。海螺、掌托侧别、录音机、场记板、包带及兼容挂位没有变化。12 个真实目标的 `targetGeometryHash` 全部匹配当前原生目标，所有 252 个兼容部件哈希均与实际文件一致。

核对时发现本角色清单已有 12 个 `layers.bottom` 旧哈希，与开工原字节清单相同，且不匹配已采用 R23 的实际兼容裙件。本轮只将这 12 个清单值更新为原本未改的文件哈希，同时写入本次 prop 新哈希；没有改任何兼容裙图或目标几何。旧值、实际值及原 R23 证据记录在 [verification.json](author/verification.json) 的 `baselineMetadataRepairs`。

14 个变化 SVG 的 XML 解析、既有 path 参数检查、重复 ID 和引用完整性检查通过；12 张兼容合成全部成功。兼容 prop 保留原 FFDec 命名空间，标准成品与当前各部件重组结果完全一致。开工哈希见 [before-hashes.json](author/before-hashes.json)。

修改前成品 SHA-256：`7fe702b23665213b2588997ae7d1502c208e7a2e806d69360fe55c91e20e3fe9`。修改后：`e3c93771e58c56cbb8bda56228ce4171e3f9aea5b3e7fffaf70093110b944bfb`。

## 残留、复验与接入

仅包侧笔具分袋已处理。`mm23-r-access` 中鞋舌/鞋底、颈环及录音器小坠、海螺壳唇/旋层仍待后续；布褶、短回卷、肩衣片等其他意见也未处理。

复验先对照原作包侧，在标准全套与 prop 隔离图中逐一点名笔具、袋口、束带和分格；装卸 prop 时它们随包同步消失，包带与肩点保持，工具下半不能穿出袋面。12 个兼容组复验原挂位和裙面遮挡；海螺下缘仍落掌指、主脚和裙格不动。最终画风和造型判断交独立评委。

作者未写共享 catalog。在 `workplace/LLM-show-fashion` 执行：

```powershell
node tools/remake/refresh-ai-catalog.mjs minimax --standard-dir=r06-standard
```

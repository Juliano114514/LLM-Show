# Seed · R25 作者交稿（本批最终轮）

作者 `/root/fashion_seed`；沿用本批 6.1 Sol / high / default。只完成 R25，不刷新共享、不抽样、不评分、不开始 R26。已完整阅读并签收 R24 新审核台报告/反馈，本轮选择 **se24-r-garment 的抬臂开袖及 se24-r-fabric 的腕边/肘内压褶**，没有扩为鞋、发型或人体整改。

## 已采用基线与绘画依据

从 R24 `/ai/seed/v-e1b9898c29f98a83/character.svg` 起稿，inputHash `e1b9898c29f98a832bc50465b2cd60e6b2e9a91a8a77db806dc21d59bb2d116a`；character SHA256 `312c8ada177cc6d44558f72cc4b3e2d261248c8b0a67fd4c33930f54953a6e2a`，与工作源和已发布 R24 一致。R24 review/feedback 的 SHA 仍分别为 `157a25f97ec7aeec1385d2047db5bcfd746ff9897b155601401cb540de9d2810` / `a3e19d3892fd3e0b22eabc565d92d0df7787840d517fe5d0d172732b1a1f1d94`。

原作 [抬臂袖部实际裁图](reference-raised-sleeve.png) 显示：袖口是打开的喇叭腔，裸前臂从中穿出；近侧有薄白翻边与可见里布，下方蓝带独立垂落，腕上有青色小环。旧标准稿却是紫色窄腕套，下方只留一条青边，袖腔没有独立空间。裁图来自同版 `ai-reference/seed/standard.jpg`，同时核对 02 服装分件和 04 配饰图。

原生依据为 `runtime/native/top/n1.svg` / `1001072-442`：[真实舞台 1×](native-white-top-1x.png)、[同位 6×](native-white-top-6x.png)，均已阅图。此白衣原件用于比较薄翻面、软回光和不等宽的短暗边；它不是 Seed 的同款袖型，袖口形状仍以 Seed 原作为准，没有复制原生衣版。精确源 SHA 见 [baseline.json](baseline.json)。

## 实际改动

- **标准抬臂袖**：保留原肩带两层、承力点和原肘轴；把闭合窄腕端改成张开的喇叭口，白色主面、深浅里布、近侧薄翻边分别绘制。孔内露出的前臂是原身体，没有重画一截替代手臂。
- **真实穿出与层序**：主衣面采用开放复合轮廓；里布以原 `right-arm` 的真实皮面遮罩置于前臂后方。该皮面只作遮罩，反算既有袖组矩阵保持舞台配准，没有改 anatomy 或身体文件。近侧白唇有薄边，远侧内腔转暗，避免把开口涂成不透的灰块。
- **动作受力**：肘内增加不等长的短聚褶，外肘留较长受拉面与缓和回光，减少原来的成串尖三角；原作蓝带在肘下独立垂落。青色腕环按原前臂皮面包绕，保持扬掌、手指与原掌腕 parcel 不动。
- **12 兼容目标**：保留所有目标的两袖外轮廓、原生掌指、实测 wrist affine frame 和既有 clip ID，只替换原 `seed-cuff-load` 内部绘图，形成薄翻唇与错长短压褶。共 24 处腕边随各目标原坐标工作，没有套用标准姿势的新喇叭轮廓。

标准稿恢复可读袖腔；兼容稿本轮只细化现有腕边，**没有声称 12 个姿态都已恢复为标准稿一样的宽喇叭袖**。相关完整袖版仍由独立评审按各姿态判断。

## 实际阅图与保护项

- [完整 1× 前后](before-after-1x.png)：已实际阅图，R25 抬臂袖端在原尺寸可读成开放袖口，蓝带与腕环分开；原有黑录音机、宽画板仍可分别辨识，腰挂位置保持。
- [同位袖部 6×](sleeve-before-after-6x.png)：已实际阅图，可见里布在前臂后、近侧白薄唇、肘内短聚褶及肘外长面，不再是闭合腕套。
- [抬臂袖隔离 1×](raised-sleeve-isolation-1x.png)、[6×](raised-sleeve-isolation-6x.png)、[SVG](raised-sleeve-isolation.svg)：已阅 6×，原身体/掌指穿过真实开口，蓝带单独垂落。另有 [卸下 top](without-top-1x.png)，身体源保持完整。
- [12 姿态 1×](compatibility-12-1x.png)：已逐栏阅图。另已阅 [body1](native-body-1-sleeve-6x.png)、[body8](native-body-8-sleeve-6x.png)、[body9](native-body-9-sleeve-6x.png) 的腕边近景，覆盖屈臂扬掌、外展及垂臂等接口，原有掌指和腕边连接没有改位。
- [最终成衣 SVG](character.svg)、[PNG](character.png)、[独立素体 SVG](mannequin.svg)、[PNG](mannequin.png)。

实际执行 SVG 路径、唯一 ID、引用及无主动/栅格内容检查，兼容 manifest 校验和 12 套渲染。标准 top 删除本次唯一修改的右抬臂袖组后，与 R24 剩余源码逐字一致；兼容 top 删除原有两处 `seed-cuff-load` 后，与对应 R24 逐字一致。其余标准/兼容部件、全部 anatomy、hands、mannequin、R24 双设备、R23 发环、R22 裙层、R21 腿环源哈希不变；targetGeometryHash、targetSvgSha256、binding 和 anatomy 映射保持。

兼容上装的 alpha=128 实色遮罩差异均为 0；单件透明边 alpha 数值有 10–15 个采样像素变化，来自新腕边绘图的边缘合成，未将其表述成全部像素不变。标准成衣有 718 像素改变，范围 x=84..115、y=63..102，y≥105 的下身与设备下段没有渲染变化。详见 [verification.json](verification.json)。这些是作者源码/离线渲染证据，不代替最终 R25 独立审核。

## 文件与刷新

源变更仅 `r06-standard/parts/top.svg`、12 个 `compatibility/native-body-*/parts/top.svg`、`compatibility/manifest.json` 与重新装配的 `character.svg`。新增可复现入口 `source/r25-open-sleeve.mjs`，固定读已采用的 R24 输入。没有修改其他角色、共享目录、旧轮、设备或评分文件，没有写测试或调用 GitNexus。

新 character SHA256：`762ffd907f1d5393cd0a9eb0f79fc54f26a5d78620855019dd1404ee44deca96`。

协调方在 `workplace/LLM-show-fashion` 运行：

```powershell
node tools/remake/refresh-ai-catalog.mjs seed --standard-dir=r06-standard
```

本作者未运行共享刷新。不要用较早 `build.mjs seed` 或 `build-reference-compatibility.mjs seed` 覆盖本稿。

## 残留与最终复验

本轮未改另一侧袖、鞋舌/厚底、短裙展开/尾软折、发丝疏密、紫环/双菱/胸牌及星黄端，也未细化掌足人体。新袖口仍是 Fashion 尺寸下的简化，褶密度、白面软转和蓝带垂坠是否自然需评委复验；兼容各自的大袖版型没有重建。

最终复验应看标准完整 1× 的开口与工具间距，同位 6× 的前臂穿出/近远薄边，独立袖与卸 top 后的完整皮面，以及 12 原姿态腕掌无缝。确认新蓝带没有压入 R24 设备承托、青环仍随马尾、两设备仍各有腰挂，不能用本轮袖腔改善抵消其他残留。本批最终 R25 交稿后停止，不开始 R26。

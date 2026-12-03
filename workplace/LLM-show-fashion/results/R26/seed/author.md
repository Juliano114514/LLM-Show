# R26（86）· Seed 作者交付

本轮只处理 R25 的鞋部高影响缺口：白鞋舌、两层脚背袢、外侧方扣与紫青分色厚底。保留托玩偶/扬掌姿态、双足落点、袜口、已确认的抬臂袖腔、腰挂录音机与画板。没有开始 R27，没有评分或抽样。

## 1 现场依据与取舍

实际稿为 `ai-workspace/workspace/seed/r06-standard`。改前 `character.svg` 与 R25 冻结稿逐字节相同，SHA256 为 `762ffd907f1d5393cd0a9eb0f79fc54f26a5d78620855019dd1404ee44deca96`；父级 `seed/character.svg` 老稿未改。

重开了同版 standard.jpg、a-pose.png、四张 drawing-study（含逐层穿着），并阅读 fashion-design 全套及 [R25 反馈](../../R25/seed/feedback.md)。原画近鞋更宽更低，白鞋舌伸在紫袢后，另一道浅青白压带跨脚背，扣在各鞋外侧；紫色前护底与青侧底分别成面。A-pose 侧脚说明底侧厚度，04 配件图可看舌/袢/壳/底的叠放，但鞋底底纹及后跟接口仍属生成辅助。03 末步主要证明鞋最后包住袜脚，不以中立站姿替换现有双足。

R25 的 `se25-r-garment` 仍有“厚底鞋舌带弱”，ankle 还指出鞋舌、鞋带和底缘平窄。本轮选择该处，而不同时扩散到袖、发、裙和四个小配件节点。

## 2 实际改动

- **白鞋舌与鞋口**：沿原近、远鞋楦分别放入冷白闭合片，后面保暗鞋口，右侧一小灰紫面说明舌厚。舌上保留青环小标。
- **上袢与外侧扣**：紫色宽上袢盖住舌下段；银浅框、青内孔与暗背面分别成面。近远鞋扣方向单独适配，没有镜像后平移。
- **脚背第二袢与回光**：下方另设窄青底/冷白前面，不与上袢并成一块。鞋头只补少数短浅面，保留原大白鞋壳。
- **厚底色面**：不扩大外轮；在已有底侧里分别安排青侧面、紫前护和较深下缘，替代原先几乎等灰的窄边。厚度由上下两面之间的面积差表达，没有整圈白亮描边。

标准两只鞋和 12 目标各自的左右 trainer master 使用独立内部坐标方案。每个 master 的既有配准变换、外轮路径、袜遮罩均保留。新可见笔法只用多边形和椭圆实色片，没有新增可见曲线、渐变或变宽笔画；旧外轮仅复用于裁剪，避免内部色面越鞋边。

## 3 手册与真实原生比较

对应手册 [2.9 厚底鞋、鞋舌、双扣和分色外底](../../../../../ai-reference/seed/fashion-design/02-clothing.md#29-厚底鞋鞋舌双扣和分色外底) 与 [4.5 近鞋与远鞋的扣、鞋舌和底边](../../../../../ai-reference/seed/fashion-design/04-details.md#45-近鞋与远鞋的扣鞋舌和底边)。

本轮打开实际首帧 PNG，另存 [原生鞋部比较图](author/native-footwear-comparison.png)，只迁移下列组织方法，不读取或复刻其几何：

| 原生 ID | 可迁移观察 | 本稿的应用 |
| --- | --- | --- |
| `1007171-415` | 暗鞋口、较静的灰亮鞋头与连续底边分开 | 鞋口暗面从白舌后露，不把鞋壳铺满亮线 |
| `1017380-418` | 白鞋头与红帮、黑鞋带区清楚分组 | 冷白鞋舌/壳、紫宽袢、青白下袢各占独立层 |
| `1005959-418` | 厚底和上方深带的材质面积、明暗不同 | 紫青底侧保持宽色面，扣只用小块硬亮 |
| `1013650-415` | 多横带间仍露静黑鞋面，鞋头不塞满细节 | 两袢之间保白舌/脚背亮面，不加整排等距假鞋带 |

## 4 1× / 4× 前后图证

[同位比较：上排1×全装、下排4×鞋部](author/comparison-1x-4x.png)。

- 全装 [R25 1×](author/before-character-1x.png) / [R26 1×](author/after-character-1x.png)。1× 已目视：白舌、紫袢与紫青底侧能独立辨认，头、袖、手、玩偶、两设备及足向没有移动。
- 鞋部 [R25 4×](author/before-footwear-4x.png) / [R26 4×](author/after-footwear-4x.png)。4× 已目视：上袢压舌、第二袢在其下，外扣留孔；底侧新增色面留在旧外轮内。
- 原像素整数放大 [R25 4×](author/before-character-4x.png) / [R26 4×](author/after-character-4x.png)，用于避免只看矢量放大而忽略1×像素读感。
- 12兼容全装 [改前1×](author/before-compatible-12-1x.png) / [改后1×](author/after-compatible-12-1x.png)；鞋部4×逐个目视 [1—4](author/compatible-footwear-1-4x.png)、[5—8](author/compatible-footwear-2-4x.png)、[9—12](author/compatible-footwear-3-4x.png)。交腿和抬脚目标仍按原先谁在前决定遮挡，未给两脚统一朝向。

上述为作者目视及技术复核，不是独立评委通过结论，不签发分数。

## 5 同步与复验结果

[verification.json](author/verification.json) 记录改前后哈希、13鞋层原路径/变换保持、变更范围和12目标几何哈希；[evidence-check.json](author/evidence-check.json) 记录每目标鞋哈希及92个解剖/适配相关与素体文件的精确保留检查。

- 实际源仅变更16项：标准鞋、12兼容鞋、全装 character.svg、标准 manifest.json 和兼容 manifest.json。
- 13个鞋 SVG 及全装解析/引用复核完成，未发现重复ID或悬空引用；全部已有 path 保留，既有配准变换仍在。
- 12个 `layers.shoes` 哈希与实际文件一致；12个 `targetGeometryHash` 保持原值。全部 body/hands/anatomy、mannequin 及已有适配相关文件哈希保持；本角色没有新增或改写 adapter。
- 仅执行 Seed 本地 `assemble-standard-layers.mjs seed --outfit-only`。未运行整体重建，未刷新共享 catalog，也未运行测试、评分或随机抽样。
- `results/R26/seed/character.svg` 与实际稿全装相同；改后 SHA256 为 `8180fb8fb7b4f018bf8ab8be43eca176d472303734cb845b37ef99a95d7751c5`。结果 mannequin 与改前相同。

作者源：[seed-r26-footwear.mjs](../../../tools/remake/characters/seed-r26-footwear.mjs)；图证与只读复核：[seed-r26-evidence.mjs](../../../tools/remake/characters/seed-r26-evidence.mjs)。两者只服务本角色R26。

## 6 待独立复验与本轮边界

下一步应在本轮统一五套原生板、标准单鞋/踝部/全装与12目标相同倍率检查：扣是否在实际外侧，鞋舌是否仍处于完整鞋口内，两袢间白面是否足够，交腿处是否遵守原前后关系。厚底体积仍受保留的原鞋廓约束，本轮主要恢复内部层次和配色身份，不声称已完全恢复原画鞋楦。

R25 的托物侧开袖、白青短片、发束宽谷与四个小节点仍留待之后获准轮次，未用本轮鞋改稿宣称它们关闭。R26交付后停止，不预先开始R27。

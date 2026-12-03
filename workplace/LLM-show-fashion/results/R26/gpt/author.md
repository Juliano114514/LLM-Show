# GPT · Fashion R26 作者交稿

本轮只改 `gp25-cloth` 的右拖尾接地受压面，并局部回应 `gp25-drape` 的内外翻面。R25 冻结整图与本轮起稿 SHA 均为 `4e718b84e22a95be61a258976528150d2f824e1d15e22bd34196e48682fed6ff`。保留标准原姿、银白淡紫设计、角耳、卷发、领颈、两侧手势、翼尾、腰侧裁口、原裙结与足部支点。

已逐张打开标准立绘、A-pose、四张 drawing-study，并读取 R25 完整反馈。图证以 [标准图](ref-standard.png)、[服装拆件](ref-02-garment-parts.png) 和 [穿着序列](ref-03-dressing-sequence.png) 为据：主裙从髋部挂点垂下，落地后长褶缩成短折，裙沿露淡紫反面。A-pose 与拆件只辅助装配，不用于改动标准图姿势或补被遮结构。

所用手册章节：`ai-reference/gpt/fashion-design/01-head.md` 1.4、1.5（鬓发、卷束及透明孔的保留检查）；`02-clothing.md` 2.4、2.5（落地拖尾、薄边与翻面），2.6（袖布受力的旁查）；`04-details.md` 4.3、4.4、4.8（裙结、足部支点及露肤边界）。

同类原生 `1017290-421` 提供腰挂长褶在地面放宽、收短的画法标尺；`1018570-421` 提供浅色软布多层短翻边与反面的分离标尺。已查看 [1× 同倍率](native-and-own-1x.png)、[原生长裙 4×](native-1017290-421-4x.png)、[原生短翻边 4×](native-1018570-421-4x.png)。头发另对照 `1012245-482` 并放大核看现有卷束和头颈，这轮不改。新画面未复制原生路径或图案。

原来右下裙沿是一段连续细亮唇与深谷。本轮在同一裙片裁切内，画三处不等长的浅翻面、短谷和低反差回光：靠内一处承接长垂褶，中间一处向地面压短，外侧一处抬回裙缘。新增色面全部为闭合 polygon，短线全部固定 `0.24 px`，没有新增渐变、变宽笔刷或自由曲线。原始裁片轮廓与其余布面保留。

实际复验：

- [全装 1× 前后](full-before-after-1x.png)：保留原姿、长发、腿窗与落点；接地处的连续亮条断为数段，角色主体阅读顺序保持。
- [全装 4×](full-before-after-4x.png)、[裙片与穿着局部 4×](grounded-drape-before-after-4x.png)：可见三处长短不同的反面与短谷，线止于各自色面，裙结与足尖未被覆盖。
- [卷发／头颈 4×](retained-head-neck-curl-4x.png)：与 R25 对位保留，鬓发、领口、裸肩、胸前手的原有遮挡端点没有变动。
- [十二套接地裙片 4×](all-twelve-grounded-drape-4x.png)：所有目标同层同步；各自鞋落点和既有裙脚开口保持，未缩放或移动人体。

[验证登记](verification.json) 记录标准／兼容的前后哈希及变化范围。标准 `parts/bottom.svg`、`character.svg`、`03-costume.svg`、`body-under-costume.svg` 与十二套 `bottom.svg`、`pose-interface.svg` 中对应语义组件同步。受影响 PNG 已局部重导。所有这些 SVG 的 4× alpha 均逐像素相同；全装改色范围仅 `[99,201.25]–[129,214.25]`。其他 SVG 字节未改，十二套 `targetGeometryHash`、binding、解剖与手部文件保持；manifest 中本轮 bottom 的 SHA 与各自文件一致，`analysis.json.sha256` 与现整图一致。

当前整图 SHA：`f7801f16b8f17761f6b6f85e620d3edd617e725973629400864363d3bc35f3f8`。

本轮脚本只直接修改 GPT 作者工作区并导出作者证据。未执行整体重建、共享 catalog 刷新、抽样、评分或测试，两个新增脚本的 `node --check` 已通过。父协调者接入时应直接采用当前作者工作区；如另行重建旧源，可在其后重跑本轮局部脚本再导出，避免旧源覆盖本轮色面：

```powershell
node tools/remake/characters/gpt-r26-grounded-return.mjs
node tools/remake/characters/gpt-r26-author-evidence.mjs
```

范围限制：本轮只完成右接地裙片局部材料调整，未声称关闭全裙翻波、其余长尖谷、同宽发亮丝、腿链与结纹的 R25 问题。当前待独立检视，未打分。停在 R26（内部 86），未启动 R27。

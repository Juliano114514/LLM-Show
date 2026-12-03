# GPT · Fashion R27 作者交稿

本轮针对 `gp26-design-outer-layer` 画两侧独立长罩片。开工核 `results/R26/scoring/feedback-delivery.json`：13 回执完成、`nextRound=87`；本人正式反馈与回执哈希匹配。R27 起稿与 R26 已冻结整图同为 `f7801f16b8f17761f6b6f85e620d3edd617e725973629400864363d3bc35f3f8`。没有改人体、动作、长发、角耳、翼尾、衣口、腰饰、腿饰或鞋。

标准立绘是造型依据；A-pose 与分解图只核结构。重新对读 [标准图](ref-standard.png)、[服装拆件](ref-parts.png)、[逐层叠穿](ref-layers.png) 和 `ai-reference/gpt/fashion-design/02-clothing.md` 2.4、2.5：基础长裙以外还有从胯下挂出的长罩片，沿自由边多次转出淡紫反面。R26 右下接地短折只覆盖末段，不能替代长罩层。

同类原生 `1017290-421` 的腰挂长褶与地面短折、`1018570-421` 的浅色外面／翻里／邻层分工继续作技法标尺，见 [原生长裙 4×](native-long-skirt-4x.png)、[原生翻层 4×](native-return-4x.png)。本轮没有复制其原件路径、图案或姿势。

两侧罩片分别从原胯下进入，保留宽浅外面，沿自由边放三组长短不同的淡紫反面与等宽短接缝。画左止于原近地段，画右在原地边短折上方收住。底裙、罩片及翻面的边各有归属，原裙结仍盖在罩边前；新片没有借用身体或翼尾作底。新增可见色面全部是闭合 polygon，可见线为固定 `0.24 px` polyline。四条裁切／内收遮罩路径仅复用原裙轮廓；隐藏遮罩的固定 1.2 px 边界用来保护既有抗锯齿轮廓，不是可见画线。

兼容稿各用自己的原裙片截面落新罩片顶点，避免把标准罩边直接贴到宽步／迈步腿窗中。没有变换身体、旧裙或整套衣服。截面登记在 [registrations.json](registrations.json)。

已实际打开并复看：

- [全装前后 1×](full-before-after-1x.png)：两侧新罩片和长反面可以从基础裙面辨出，仍是原收腕、托云、前腿露肤与后退远足。
- [全装前后 4×](full-before-after-4x.png)、[下装隔离 4×](cover-pair-before-after-4x.png)、[带衣同位 4×](dressed-covers-before-after-4x.png)：反面沿各自罩边连接，裙衩内不画新的肤衣边；罩层在尾／翼前后关系不变，R26 接地短折仍在原位。
- [十二套实配 4×](all-twelve-cover-fits-4x.png)：逐套核不同左裙片的宽步／抬膝／自然腿窗，保留原鞋位；新片随原衣边收窄，不移腿来适配衣服。

完整输出：[character.svg](character.svg)、[bottom.svg](bottom.svg)、[mannequin.svg](mannequin.svg)。[verification.json](verification.json) 包含改动与保留文件哈希、兼容绑定、透明轮廓及 R26 组件核对。标准 bottom、character、03-costume、body-under-costume 和十二套 bottom／pose-interface 均更新了相应语义层；相关 PNG 已重导。

证据结果：203 个其余 SVG 字节未改。每个受影响 SVG 删除新增 `gpt-r27-independent-long-cover-pair` 后均逐字等于起稿，R26 接地短折组件也逐字保持。标准与十二套下装 4× alpha 全部相同；十二套 `targetGeometryHash` 和 binding 相同，manifest 的当前 bottom SHA 与文件一致。`analysis.json.sha256` 与现整图一致。最终整图 SHA：`5ce39cb17b38c2349f777fe6e31f4c90bf9bd9f430b2c4f6ff34211302a1f386`。

两个作者脚本的 `node --check` 通过。没有新写测试、整体重建、共享 runtime／catalog 改动、抽样或评分。直接接入本作者工作区；后续若重建旧生成源，应在其后重跑本轮局部作者源与图证脚本：

```powershell
node tools/remake/characters/gpt-r27-long-covers.mjs
node tools/remake/characters/gpt-r27-author-evidence.mjs
```

本轮是外罩主层候选，待正式独评；不预判该问题关闭。发组松甩、环结母形、袖外翻、侧腰短带、踝饰、贯长硬亮条和尾鳞仍留在 R26 反馈中，未趁此轮一并改动。停在 R27（内部 87），未开启 R28。

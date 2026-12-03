# GPT · Fashion R28 作者交稿

本轮集中修 `gp27-cover-returns`、`gp27-int-covers`、`gp27-style-covers` 的双长罩折面。已核 R27 全 13 回执、`nextRound=88`，本人正式评审／反馈与回执匹配；起稿整图 SHA 与 R27 冻结全装同为 `5ce39cb17b38c2349f777fe6e31f4c90bf9bd9f430b2c4f6ff34211302a1f386`。

本轮唯一种子 `dfa92ac23f30ef0b133063a9baa2c64c663a2dfbda63e98e`，计数 1。已实际看本轮 [五套原生校准](native-calibration.png) 与 [原生配件装卸](native-accessories.png)。N1／N2／N5 的浅衣主面、N3／N4 `native-bottom-2` 的短压褶主次作本轮画法对照；长裙造型以标准立绘和同类长布为据。

重新对读 [标准图](ref-standard.png)、A-pose、[服装拆件](ref-parts.png)、[逐层叠穿](ref-layers.png) 及 `ai-reference/gpt/fashion-design/02-clothing.md` 2.4／2.5。标准原图决定收腕、托云、腿窗与长罩可见折向；A-pose／拆件只互证装配。补充原生材料标尺仍用 `1017290-421` [白长裙 4×](native-long-skirt-4x.png) 的宽长主面，以及 `1018570-421` [浅布翻层 4×](native-return-4x.png) 的窄反面、短压褶。新画面没有复制原生原件路径。

R27 的双长罩结构已被正式认可，本轮保住其语义组、胯下根、层位和腿窗，只改罩面内的可见折形。两侧连续尖 Z 轮廓改为由长垂面进入浅回转的多段折线面，紫色返面宽窄随折变化，右侧上／中段较长、下段缩成短口；左侧保长悬白面，少量反面只在真实回折处露出。强暗线缩成局部折根，连续自由边降为浅色细边。R26 已认可的右底接地短折组件逐字保持。

所有新增可见色面仍为 polygon，可见线仍为固定 `0.24 px` polyline。没有新增可见曲线路径、渐变或变宽笔刷。原裙轮廓只复用于既有裁切／内收遮罩；其隐藏固定 1.2 px 边界保护原透明轮廓。十二套继续按各自原裙片截面落罩片顶点，不变换身体、旧裙或整套服装。

实际复验：

- [全装前后 1×](full-before-after-1x.png)：原先一串硬紫尖 Z 不再先于长白布主面，两罩仍可从基础裙分开读；角色身份、原姿和前腿露肤保持。
- [全装前后 4×](full-before-after-4x.png)、[罩片隔离 4×](cover-pair-before-after-4x.png)、[带衣同位 4×](dressed-covers-before-after-4x.png)：长垂段接入窄反面，下段翻口变短，深线止于局部折根；腿窗、裙结、单尾后遮和 R26 地折保持。
- [十二套实配 4×](all-twelve-cover-fits-4x.png)：逐套核宽步／迈步／自然足向，罩边仍随各自旧衣片退让，膝踝肤窗与鞋落点未移。

完整 SVG：[character.svg](character.svg)、[bottom.svg](bottom.svg)、[mannequin.svg](mannequin.svg)。[verification.json](verification.json) 记录实际变更与保留文件、前后罩片哈希、12 套绑定和透明轮廓；[registrations.json](registrations.json) 记录各罩片截面对位；[fingerprints.json](fingerprints.json) 记录交付文件与两份作者源的 SHA。

标准 `bottom`、`character`、`03-costume`、`body-under-costume`，以及十二套 `bottom`／`pose-interface` 对应罩层同步，相关 PNG 已重导。验证结果：203 个其他 SVG 字节不变；从前后 SVG 各自去掉同名双罩组后，其余全文逐字相同。R26 地折组件逐字相同；标准与十二套下装 4× alpha 全相同；12 套 `targetGeometryHash`／binding 相同，manifest 当前 bottom SHA 与文件匹配，analysis 的整图 SHA 与现稿一致。

旧 SHA：`5ce39cb17b38c2349f777fe6e31f4c90bf9bd9f430b2c4f6ff34211302a1f386`

新 SHA：`d194597576a31094b282889050b8e5b9679a02a73d9bd61e69459d3954d30e00`

本轮两个作者脚本 `node --check` 通过。未新写测试、整体重建、改共享 runtime／catalog、重新抽样或评分。直接接入当前 GPT 作者工作区；若后续另行重建旧生成源，应在其后重跑本轮局部作者源：

```powershell
node tools/remake/characters/gpt-r28-soft-cover-returns.mjs
node tools/remake/characters/gpt-r28-author-evidence.mjs
```

剩余：旧基础裙部分贯长亮谷仍在；发组松甩及亮丝、袖展开／硬光、腰窗短带、盘结母形、踝冠链穗、鞋光和尾鳞没有修改。本轮只交双罩折面候选，是否关闭对应问题由正式独评判断。未动素体、原姿、关节、握持或接触，未开启 R29。

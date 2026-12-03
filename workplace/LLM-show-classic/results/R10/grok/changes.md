# Grok Classic R10 — 胸腰短受力折与红衬翻片

作者 `/root/grok`。依据R09完整反馈与本轮明确授权，继续处理胸腰前片和红衬厚翻片，不以R09采样达标作为结束。本轮输入全部为 **R09/grok/src**。原 `author-review-receipt.json` 保留未改；未自行评分。

## 实际交稿层与已做

`src`仅交 `top-body.png/.svg`、`bottom.png/.svg`，均140×226。未改face、top-arms、腿、手、斧、发、共享素材及原生包。

| 图层 | 实际改动框/数量 | 已做 |
|---|---|---|
| top-body | `[60,111]–[78,127]`，55像素 | 保留中央系带与骨线，在两侧胸下束点补短压影和转面；腰侧画长短不同的斜向受力短折，下缘回到内压暗面。束身裁片仍有支撑，不画成整片松垮褶布。 |
| bottom | `[88,180]–[112,193]`，83像素 | 在R08/R09既有红衬主谷之间补两级不同宽的翻片：短唇边上面受光、下面压暗，转角亮峰收窄；保留之前黑绒主次褶和最下层厚折脚。 |

上衣使用原有黑紫灰色族，短亮只在折峰；红衬用原酒红/暖红色族表达更有光泽的翻唇和深厚面。铜扣、细纹、黑裙边保持原件，不把绒、红料和金属画成同一反光。没有全局提亮、软化、锐化或随机噪点。

## 本轮实际原生参照

实际打开1×及最近邻4×：

- **native-top-18《工装夹克叠穿》**：参考裁片受力短折、翻层厚边及侧面回暗；仅借结构，不把束身胸衣画成夹克材质。

  ![top18原生1x](evidence/native-top-18-1x.png)

  [原生4×](evidence/native-top-18-4x.png)

- **native-top-12《斜肩玫瑰长袖》**：参考肩/腰受力点的短折和内压暗面，衣料转折与印花、皮肤分开。

  ![top12原生1x](evidence/native-top-12-1x.png)

  [原生4×](evidence/native-top-12-4x.png)

- **native-bottom-11《落日蛋糕短裙》**：参考不同级裙片上下受光、压叠暗谷和唇边厚度，用于红衬内部的两级翻片。

  ![bottom11原生1x](evidence/native-bottom-11-1x.png)

  [原生4×](evidence/native-bottom-11-4x.png)

原生文件、SHA及角色见 `native-comparators.json`。同时实际查看本轮指定的native-legs-15与native-prop-8原件，作为保护接口的定位依据，不作为新绘素材。

## 前后图

全身1×改前：![R09全身](evidence/before-character-1x.png)

全身1×改后：![R10全身](evidence/after-character-1x.png)

胸腰8×，左改前、右改后：![胸腰前后](evidence/top-body-comparison-8x.png)

红衬8×，左改前、右改后：![红衬前后](evidence/bottom-comparison-8x.png)

[全身改前4×](evidence/before-character-4x.png) · [全身改后4×](evidence/after-character-4x.png)

## 接口保护与实际验证

- 已实际打开新全身1×/4×及两处8×，核对新增短折、内压影、翻片唇边与下暗面；没有自评材质分。
- 两层均重新解码核对：alpha变化0、原外缘颜色变化0。新SVG已实际栅格化，与同名PNG的原始RGBA逐像素一致，差异0，尺寸均140×226。
- 胸衣中央系带/骨线带 `(68–71)` 全段保护；铜扣/饰纹与皮肤不进入改色掩膜。肩、腕、腰口、提裙挂点及开衩位置不动，top-arms/手掌/身体/腿保持R09原件。
- 本轮 **M2=face+top**：本作者仅替换top-body的内部布面，top-arms及face不变，未移动手或腰边。
- 本轮 **M3=face+bottom**：native-legs-15、native-prop-8原件不改。腿原件占框 `[39,120]–[89,218]`，邮差包占框 `[45,90]–[80,156]`；新红衬改色框在包框之外，裙片alpha与开衩不变，没有新增覆盖腿或包带的像素。未声称已完整运行正式M2/M3，固定装配图和遮挡诊断仍由协调者/评委复验。
- 作者诊断全套按同一实际层序：back → hair-back → legs → bottom → top-body → face → hair-front → prop → top-arms → headwear。改后仅替换本次两层，其余均读R09。改前合成SHA `c8c915817a685618b782b7dc779df3b5afac0477b0466ebeafb8bb69f9e01393` 与R09冻结character完全一致。
- 原生脸换入/恢复、原生腿15与邮差包8完整组合尚非本作者验证覆盖。所有源/产物SHA、逐点改动与检查结果见 `verification.json`；本轮复现脚本为 `author-stress-folds.mjs`。

## 剩余项

1. 侧外卷的长并行峰和原作多级细梢轮廓，本轮未选为改动范围；头顶/刘海与既有两侧外卷改善保留。
2. 红衬本轮补的是内部翻片厚度，外轮廓/alpha未变；与标准立绘多级荷叶轮廓仍可能有差异，不能仅凭内面细化声称CR4完成。
3. 前臂肌腹、提裙掌根、持柄拇指根、肘内短横影及眼口比例等既有未解未改。
4. 历史花束专用手层、旧拆腿例和未抽组合未重新验证；动效未审。

已完成本轮有限绘制并停止写入。未打分、未启动R11，等待固定评委。

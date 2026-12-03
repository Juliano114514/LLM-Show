# GLM · Classic R14 白内裙错层返边交回

以R13冻结稿为基线，仅交 `src/bottom.png`、`src/bottom.svg`，同名140×226。只写本人R14目录，没有修改共享、原生或合成top/hair/character；收件JSON保留。

## 真参考

实际查看同版原立绘侧片局部：白内裙有卷回浅衬、灰色背面和窄双边，上片与下衬的终止高度不同。只按可见原作补层，不据隐藏背面推定新增装饰。

![原立绘侧片](evidence/standard-right-lining-crop.png)

实际查看两幅原生1×与最近邻4×，路径及SHA见 `verification.json`。

| 原生 | 1× | 采用依据 |
| --- | --- | --- |
| `native-bottom-11` 落日蛋糕短裙 | ![原生层裙](evidence/native-bottom-11-1x.png) | 上片、压影和下层细衬有分别的终止边；不把并行长线当层数。 |
| `native-top-18` 工装夹克叠穿 | ![原生返层](evidence/native-top-18-1x.png) | 浅面、厚度与背暗分开，转译到软料返折，保GLM黑白／灰紫衣料族。 |

[层裙4倍](evidence/native-bottom-11-4x.png) · [叠穿4倍](evidence/native-top-18-4x.png)

## 本轮实画

- **上段白侧片约 `(81–87,174–186)`**：较窄受光面下落后卷回，末端展成短返面，下方有灰背和压影，形成独立终止角。
- **下段白内衬约 `(82–92,186–197)`**：由后方露出较宽浅面，终止得更低、更外侧；另分背暗与浅厚边，折向和宽度不同于上片。
- **窄饰边**：两段只在对应返折局部画短双边，峰线中断处由布面接续，未复制整长同宽亮条。
- 使用原白料覆盖区作材料边界：既有黑侧披／黑长带和深色折谷不重涂，R13主纹 `(64–72,177–194)`、R13短披片和R10裙脚y200以下原像素均保留。
- 全部140×226整数路径和实色簇绘制，无全局锐化、提亮、模糊或缩图。

实际改变122像素，包围框 `(81,174)–(92,197)`；alpha变化0，外剪影不变。SVG／PNG仍有19个继承自基底的透明边缘往返差异；PNG只替换新增覆盖，未声称整图逐通道相等。

## 前后边界与1×／整数倍图

| 改前1× | 改后1× |
| --- | --- |
| ![裙层前](evidence/before-bottom-1x.png) | ![裙层后](evidence/after-bottom-1x.png) |
| ![F1前](evidence/before-F1-hide-effect-1x.png) | ![F1后](evidence/after-F1-hide-effect-1x.png) |

| 改前4× | 改后4× |
| --- | --- |
| ![裙层前4倍](evidence/before-bottom-4x.png) | ![裙层后4倍](evidence/after-bottom-4x.png) |
| ![F1前4倍](evidence/before-F1-hide-effect-4x.png) | ![F1后4倍](evidence/after-F1-hide-effect-4x.png) |

| 改前局部8× | 改后局部8× |
| --- | --- |
| ![内衬前](evidence/before-lining-detail-8x.png) | ![内衬后](evidence/after-lining-detail-8x.png) |

已实际查看本轮裙层4×、局部8×、F1的1×／4×。作者观察为两段返折的浅面／背暗可分，原主纹留白和裙脚仍在；不签发评分，也不声明全部原作层数已还原。

## 实际装配与face9复原诊断

使用R14已冻结抽样和评审页同一 `resolveIterationLayers`；自身未改层来自冻结R13，仅换bottom路径／哈希。seed为 `classic-R14-df4116e0fa45c58666cbba6e`。完整选项、实际路径／z／物件ID与隐藏项在 `verification.json/authorAssemblies`。

本轮M1／M2／M3均未选择自有bottom，三例前后离线PNG字节一致；**新返层只在F1可见，不向三例迁移材料改善**。

| 例 | 实际层与保护 |
| --- | --- |
| M1 | 仅AI headwear；保hair20、原生完整 `lower-9-original-full`、top20和浮置黄晶prop17，未为晶体更改手势。 |
| M2 | AI face/headwear/top/legs；保hair16、native-bottom8及z29腰上下文、斜背包prop3；R12袖腕和自身腿鞋原件不改。 |
| M3 | AI face/legs；保hair13、native-top4自带胸包／带、bottom6及z29腰上下文；prop15保持本例地面运动包原位，不改成手持。 |
| F1 | 仅换本轮bottom；R12掌臂／书底承托、困倦脸、R11发根、R09袖与R10黑侧披细节保留。 |

[M1 1×](evidence/after-M1-hide-effect-1x.png) · [M2 1×](evidence/after-M2-hide-effect-1x.png)／[4×](evidence/after-M2-hide-effect-4x.png) · [M3 1×](evidence/after-M3-hide-effect-1x.png)

F1离线三态均实际渲染：

| 原困倦脸 | native-face9换入 | 自有脸复原 |
| --- | --- | --- |
| ![原F1](evidence/after-F1-hide-effect-1x.png) | ![face9](evidence/after-F1-native-face9-hide-effect-1x.png) | ![复原](evidence/after-F1-restored-hide-effect-1x.png) |

[face9 4×](evidence/after-F1-native-face9-hide-effect-4x.png) · [复原4×](evidence/after-F1-restored-hide-effect-4x.png)

三态实际层记录可查，复原F1与原F1的PNG字节一致；已查看原脸／face9／复原图。它们是作者离线装配状态，**不冒充评委浏览器真实点击换脸三态**，正式复原与接口评分仍由固定评委执行。对称诊断只隐藏effect，prop、aura、back与其余层保留，原装图另存。

## 资产自检与余项

- 已实际读取输出PNG元数据：140×226、sRGB、RGBA四通道、8bit、透明通道有效；SVG为原生路径，没有嵌入位图。
- 变化仅落在上述白内衬框内；alpha和外剪影不变；三套未选bottom的图片字节一致，F1复原字节一致。数据和保护原件SHA位于 `verification.json/assetSelfCheck`，不是视觉自动评分。
- R12独立素体／top-arms、脸、书、腿鞋与R11前后发均无替换件；未改变旧素体或持物接触。
- 余项：原作其余多级披片／细衬仍需逐处对照；外露多级发末梢／外分叉和近下颌指根短紧未改。当前仅恢复两段可证返层，不用更亮饰边冒充全部结构完成。
- 等待固定评委核当前F1、新配及必要旧例。动效、未抽组合和历史持物接口没有新增验收。

收件SHA保持 `f8620f275346b8a55d4f9f3f8a7a2dd6e0ce0633d6129d7b08dd384bc52e0e14`。生成源 `author-r14-lining.mjs`；输出哈希、来源与实际层见 `verification.json`。

交稿停止，不评分、不开始R15。

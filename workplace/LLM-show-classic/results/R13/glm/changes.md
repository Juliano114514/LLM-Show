# GLM · Classic R13 前裙几何纹／短披返层交回

基于现行冻结R12，仅交 `src/bottom.png`、`src/bottom.svg`，同名140×226。没有修改共享、原生或合成top/hair/character；收件JSON保留。

## 实看依据

已实际查看同版 `standard.jpg`、`a-pose.png` 及A-POSE说明。**可见几何纹以原立绘为准**：分离的方块／十字主形、上下小记号、底部蓝色小菱形；不是一条衣褶。三视图用于辅助核对白前片压黑底裙及披片遮压，不把生成侧背未知项当确定原作细节。

![原立绘前裙局部](evidence/standard-front-motif-crop.png)

实际查看两幅原生PNG的1×与最近邻4×；源路径／SHA见 `verification.json`。

| 原生 | 1× | 采用依据 |
| --- | --- | --- |
| `native-bottom-11` 落日蛋糕短裙 | ![原生层裙](evidence/native-bottom-11-1x.png) | 上片终止边、暗压影和下层细衬分别可辨，次层并非同长细线。 |
| `native-top-18` 工装夹克叠穿 | ![原生叠穿](evidence/native-top-18-1x.png) | 外翻裁片有低亮面／厚度／背暗，用于短披片下的小返层，不改变GLM裙版或色相。 |

[层裙4倍](evidence/native-bottom-11-4x.png) · [叠穿4倍](evidence/native-top-18-4x.png)

## 真实改变

- **旧碎片清理 `(55–59,184–187)`**：将旧L状暗碎片恢复为随原褶的灰白布面，避免与新主纹重复成两个标志。
- **主要几何纹 `(64–72,177–194)`**：在白前片中恢复分离的角状小头、点列、模块化十字主形和下端小蓝菱。主形留有空隙，暗簇与邻近灰色折影分开；按当前裙片投影收窄，不画文字，也不以连续平行细线代替图案。
- **短披片／浅衬返层 `(51–63,140–178)`**：从腰下画出较短的暗披片，转面随下落收束到错高终止角；下面以暗压边与小浅衬返面分开前后。新层边止于上段，不复制一条贯穿裙脚的等宽亮线。
- R10右侧黑披／裙脚有效折面不在本轮改框内，R07白前裙主灰谷仍保留；几何纹作为布面印纹压在现有明暗上，没有把整块白料重涂成平板。

实变141像素，包围框 `(51,140)–(72,194)`；alpha变化0，裙外剪影不变。原SVG／PNG的透明边缘往返差异仍为继承的19像素；本轮PNG保留新增覆盖外原字节，未声称整图逐通道一致。

## 前后原层

| 改前1× | 改后1× |
| --- | --- |
| ![裙前](evidence/before-bottom-1x.png) | ![裙后](evidence/after-bottom-1x.png) |

| 改前4× | 改后4× |
| --- | --- |
| ![裙前4倍](evidence/before-bottom-4x.png) | ![裙后4倍](evidence/after-bottom-4x.png) |

| 改前局部12× | 改后局部12× |
| --- | --- |
| ![纹样前](evidence/before-front-detail-12x.png) | ![纹样后](evidence/after-front-detail-12x.png) |

## 实际搭配与接口诊断

使用R13实际抽样及评审页同一 `resolveIterationLayers`，仅将R12冻结稿中的bottom换成本轮文件／哈希。seed `classic-R13-f23bf0fa371144423a05a055`；完整源路径、物件ID、z、选择和隐藏项在 `verification.json/authorAssemblies`。

| 例 | 实际关键层及保护 |
| --- | --- |
| M1 | 只AI face，保hair9／腰链4与原生衣腿；本轮bottom未选，前后诊断PNG字节相等。 |
| M2 | AI headwear+top+bottom，保Bob式hair8／native-face7／蝴蝶胸针5。实际z30 `native-legs-1`为原生赤足，z31既有 `lower-1-interface-patch`归AI bottom责任，z40本轮裙，z50／85为R12 top-body／top-arms；原生脚不移动、不画上鞋，支持层不改。 |
| M3 | AI face+headwear，保hair7／lower11／樱桃针14；本轮bottom未选，前后诊断PNG字节相等。 |
| F1 | R12全套仅替换bottom；困倦闭口、R12掌臂／书手与R11发根保持。另保存native-face13整脸／绑定表情替入图，原脸不改。 |

作者诊断只另做同坐标隐藏effect，不隐藏prop、腿或aura；原装图也保留。它们不是浏览器正式取证或评分。

| 例 | 改前1×仅隐effect | 改后1×仅隐effect | 改后4× |
| --- | --- | --- | --- |
| F1 | ![F1前](evidence/before-F1-hide-effect-1x.png) | ![F1后](evidence/after-F1-hide-effect-1x.png) | [4倍](evidence/after-F1-hide-effect-4x.png) |
| M2 | ![M2前](evidence/before-M2-hide-effect-1x.png) | ![M2后](evidence/after-M2-hide-effect-1x.png) | [4倍](evidence/after-M2-hide-effect-4x.png) |

[M1 1×](evidence/after-M1-hide-effect-1x.png) · [M3 1×](evidence/after-M3-hide-effect-1x.png) · [face13替入1×](evidence/after-F1-native-face13-hide-effect-1x.png)／[4×](evidence/after-F1-native-face13-hide-effect-4x.png)

已实际查看原生1×／4×、原立绘及三视图、本轮裙4×／纹样12×、F1与M2的1×／4×及face13替入图。1×主纹与衣褶可分，M2原生赤足／胸针及新裙腰层保留；结论仍需固定评委正式核图，不据141像素或alpha不变签通过。

## 保护与实际余项

R12近脸前臂连续肉面、掌根／短腕影及袖后退层、Z书底承托、困倦脸、R11发根、原交足和鞋层都无替换件。M2原生赤足按本例原装保留，F1仍用自身原靴。

本轮只恢复主要印纹与一处短披／浅衬返层；原作全部多级披片／内褶仍未完整复制，微小纹饰也受原生尺寸限制，不能预先宣称CR4／CR6扣分清除。原作多级发末梢／外分叉、近脸指根短紧等余项本轮未处理。动效、未抽组合及历史持物接口没有新增验收。

收件SHA保持 `c8fd28bbc2fa9607322354db232cb0857cdc4150211a43b17d43a16f7c5b4ebd`。输出SHA、原作／原生参照与实际装配见 `verification.json`；生成源 `author-r13-motif.mjs`。

交稿即停止，不评分、不启动R14。

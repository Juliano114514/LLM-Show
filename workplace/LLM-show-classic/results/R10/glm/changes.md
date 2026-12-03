# GLM · Classic R10 黑侧披／裙脚交回

基底为现行冻结 R09。本轮只实画 **bottom 黑侧披、内褶和裙脚压边**，交 `src/bottom.png`、`src/bottom.svg`，同名140×226；其他角色部件继承R09。没有修改共享、原生或合成top/hair/character文件，收件JSON保留。

## 实看依据

重新查看同版 `ai-reference/glm/standard.jpg`：白前片压在黑底褶裙上，外披边与内部褶层有独立压叠；不可见尾根／背缝不据推定改动。

实际查看两幅原生PNG的1×及最近邻4×；路径／SHA见 `verification.json`。

| 原生 | 1× | 采用依据 |
| --- | --- | --- |
| `native-bottom-11` 落日蛋糕短裙 | ![原生裙](evidence/native-bottom-11-1x.png) | 腰束分出不同长短的受力褶，层片下压影与外缘厚度分别成立；用于安排GLM内外褶层及下摆压边，不改变黑白标准色相。 |
| `native-top-18` 工装夹克叠穿 | ![原生叠穿](evidence/native-top-18-1x.png) | 外翻裁片的受光面、厚度和背向暗面分开；用于黑侧披的折返与内压边，保留GLM裙装裁片方向。 |

[原生裙4倍](evidence/native-bottom-11-4x.png) · [原生叠穿4倍](evidence/native-top-18-4x.png)

## 原尺寸实画位置

- **腰下外披 `(81–92,142–180)`**：从腰束下展开宽窄有别的低亮转面和主谷，较短次折先行收束。反光用较宽低亮面加短亮簇，尺度区别于邻接后发细丝。
- **外披／内褶交叠 `(89–100,177–198)`**：画短回折浅面，其下方用较宽压影分开内层；内褶向下展宽，再收入裙脚。没有用一排等宽平行细线代替前后层。
- **裙脚 `(82–105,200–208)`**：分开上片短亮唇、背向暗边、下方内褶；内褶小面宽度与收笔高度错开，保留原剪影。既有白前裙灰谷与几何标识区域未在本轮改框内。
- 全部为140×226整数路径和实色像素簇；没有全局提亮、锐化、噪点或缩图。

## 标准全套前后图

作者标准诊断合成固定灰底，不含背景／aura／effect。实际层序为R09 back、hair-back、legs、本轮bottom、R09 top-body、face、hair-front、prop、top-arms、headwear。路径逐项记录在 `verification.json/authorAssemblies`。

| 改前1× | 改后1× |
| --- | --- |
| ![改前全套](evidence/before-full-1x.png) | ![改后全套](evidence/after-full-1x.png) |
| ![改前裙层](evidence/before-bottom-1x.png) | ![改后裙层](evidence/after-bottom-1x.png) |

| 改前4× | 改后4× |
| --- | --- |
| ![改前全套4倍](evidence/before-full-4x.png) | ![改后全套4倍](evidence/after-full-4x.png) |
| ![改前裙层4倍](evidence/before-bottom-4x.png) | ![改后裙层4倍](evidence/after-bottom-4x.png) |

## 本轮M3真实选层诊断

使用 `formal-sampling.json` 当前seed `classic-R10-3b1e2a69b16f6a1c7c205b0c` 和评审页同一 `resolveIterationLayers` 装配器；自身未改层来自R09冻结稿，仅替换本轮bottom路径与哈希。这是作者离线诊断，不是浏览器正式取证或评分。

M3只换 `glm-face`、`glm-bottom`。保持以下实际图层及坐标：

| z | 部件／来源 |
| --- | --- |
| 0／5／10 | native-background-3／native-aura-15／native-back-13 |
| 30 | **native-legs-15**：`legs-15.png`，原生像素不改 |
| 31 | `lower-15-interface-patch.png`：装配器已有生成腰腿支持层，归属AI bottom接口；不是第二条腿，也不作为纯原生校准素材 |
| 40 | GLM bottom：改前R09，改后本轮R10 |
| 50／70 | native-top-6／GLM face（R09闭口困倦原件） |
| 80／90 | native-hair-3／native-headwear-15 |
| 100 | **native-prop-8 肩包**：原件原位置，没有移动或擦除 |
| 110 | native-effect-10（只在下面对称诊断中隐藏） |

| M3改前1×原装 | M3改后1×原装 |
| --- | --- |
| ![M3改前](evidence/before-M3-1x.png) | ![M3改后](evidence/after-M3-1x.png) |

| M3改前1×仅隐effect | M3改后1×仅隐effect |
| --- | --- |
| ![M3改前隐effect](evidence/before-M3-hide-effect-1x.png) | ![M3改后隐effect](evidence/after-M3-hide-effect-1x.png) |

| M3改前4×仅隐effect | M3改后4×仅隐effect |
| --- | --- |
| ![M3改前隐effect4倍](evidence/before-M3-hide-effect-4x.png) | ![M3改后隐effect4倍](evidence/after-M3-hide-effect-4x.png) |

[M3原装改前4倍](evidence/before-M3-4x.png) · [M3原装改后4倍](evidence/after-M3-4x.png)

已实际查看原生1×／4×、改后裙层4×、标准全套1×／4×及M3原装和仅隐effect的1×／4×。图中腰口支持、原生腿15及肩包8保留；是否满足本轮具体接口与视觉门槛仍由固定评委裁定。M1只换hair、M2只换face+top，本轮bottom修改不进入这两例，未另造替代选择。

## 核对、保护与残余

- 实际改变367像素，包围框 `(81,142)–(105,208)`；alpha全图变化0，原裙外剪影不变。SVG／PNG仍有19个继承自基底的透明边缘往返差异；PNG只替换新增向量覆盖，其余原像素保留，不宣称整张逐通道相等。
- R09袖腔、托书手与书底接触，R08后发细梢，困倦闭口、眼眉、标准黑白色相和自然交足均不改；R07白前裙有效灰谷及下前裙几何标识区域未重画。
- 收件SHA保持 `e48f20c9a549d9bfbedcc228ec039f7309b432685a7d0056e5e1b736e796678e`。输出SHA、抽样与诊断基底哈希、实际合成层见 `verification.json`。
- 残余：前发／头顶及中段宽面、多级末梢层次；近脸前臂肉面薄、掌根短及托书袖掌挤边／腕背横影；下前裙几何标识弱，均未改。本轮只增加右侧披片和下摆层序，不声称全部原作外披／内褶层数已完整还原。
- 等待固定评委浏览器复验新M3、F1及所需旧例。动效、未抽组合、历史花束专用层没有因本作者图新增验证。

生成源 `author-r10-skirt.mjs`。不自评分、不启动R11，交回即停止。

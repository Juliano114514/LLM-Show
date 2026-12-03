# Kimi Classic R11 — 分缝扇向与图右内发束

已先完整收阅 R10 独评及人评，再按本轮授权绘制；收件文件未改。本轮只交 `hair-front.png/svg`、`hair-back.png/svg`，均140×226。输入为R10冻结同名层，保留R09两侧回卷及右长非对称、R10裙料和支持层。

## 实际改点

- **前发 x46–91/y44–72**：重新用标准立绘/A-Pose核偏侧分缝。由根部扇向拆为外侧贴头束、中间前压束和右侧回转束，主束宽窄和结束高度不同。以窄暗谷分开层序，亮峰分段收短，较低前梢用两级转色台阶结束，减少原来的整片宽亮额盖；不在大面等距刻线。实际改638个RGB像素，整张前发alpha逐像素不变，y73以下全部像素不变，保护额眉/眼、耳侧与下颌接口。头部中轴和分缝起点未为求对称而平移。
- **后发图右内束 x85–98/y90–141**：原宽连面拆成前后两股：一股由根向外转再内收，另一股较早反折并以短峰/细梢收束。暗谷与反光结束位置错开；在x94–96/y114–122开16个原有像素的窄隙，接入已有束间空隙，分清前后。实际改388个RGBA像素。耳颌上方及R09外侧S卷/低位长短轮廓没有移动。
- 只画局部原生尺寸像素簇，没有缩图、全图锐化或整体滤镜。两组SVG为同一幅图的原尺寸行路径，已实际渲染核对与PNG完全一致。

本轮主要是**根部/内束体面和可见束缘的再组织**，前发最外alpha轮廓保持，未把“整头歪斜问题全部解决”作为作者结论。

## 实际参考

同版 `ai-reference/kimi/standard.jpg` 与 `a-pose.png` 实图用于核偏侧发根、向额前展开的主量、侧饰压发和左右不同长度。原图头部局部保留于evidence。

同一冻结真实池 `a7895c018e1ddf46bb20d7a44daa0f981b4591b17174027757aa4d5d2dc6abf7`：

- **native-hair-3 红棕公主卷发**：短谷、回返处断开的受光簇。
- **native-hair-6 金色长直发**：从分缝扇出、逐渐收窄的主束和细梢台阶。
- **native-hair-11 棕橙长编发**：相交前后束的小暗节与不同长度细亮簇。只核其像素层次，不把Kimi改成编发。

三件均实际读取其原有层/原始坐标并阅图，1×与头部8×同倍率图、各源hash随evidence交付。没有复制原生发色代替角色银紫色。

## R11新固定选择复验

作者使用共用 `resolveIterationLayers`、R10冻结角色items及冻结原生池，读取R11正式计划后只替换这两个hair文件。实际选择与层列表保存于 `evidence/author-resolved-layers.json`。已阅M1/M2/M3/F1的1×/4×原装及仅隐effect图，另看native-face-18整脸换入与恢复。这是作者静态重组，**不替代固定评委正式浏览器独评**。

- **M1只换hair**：保留 native-headwear-12 猫耳和native-prop-9金属腰链；新发仍位于猫耳后，原生脸/颌颈与两侧压叠未改mask。没有加持链动作。
- **M2 hair+face+headwear+top+legs**：保留原生bottom-19、native-prop-6粉串珠腰饰。自有发饰根部/披肩/腰饰前后按原层序装配，own下身支持仍归legs，只在自身top+legs时装入。
- **M3 hair+face+headwear+top**：保留原生lower-6和native-prop-19绿花腰饰；实际没有legs-own-body，top的body-no-head仍只有上身/臂，避免带入旧双腿。没有把腰挂件改成手持。
- 金属链、粉串珠和绿花三张原生原位PNG也已单独看过并附1×图，未修改其坐标、像素或来源；只按本轮腰挂用途核邻层，不外推其他使用场合。
- 前发alpha整张不变；自有脸、耳、下颌和头饰文件未写入。native-face-18换入和恢复只作为本地接口诊断，不冒称本轮正式三态取证已完成。
- F1的y142–225逐像素与R10重组相同，R10裙、手、足及低位回卷保留。花束专用袖臂/前指和所有支持层文件原样继承；本轮没有新浏览器历史花束回归，不据此宣称重验所有历史组合。

## 风险和剩余

本轮根部/内束色簇及16像素窄隙需固定评委在新混搭实际图中复核；头顶最外旧alpha和余浅软边仍可能影响C3，前梢数量/层级与原作的完整还原也未由作者判定。保留R09身份不对称并不等于所有发形问题已通过。

R10裙料改善保留；肩袖/胸腰宽面、下白片/深下片细衬与蕾边、裙缘余软边继续未解。白发箍扇齿浅软边、K矩形垂牌/可读K/短链、素体方掌/膝带/短前掌硬趾脊未改。支持层旧例、动效及未抽组合未新增正式复验。本轮不评分、不启动R12。

## 前后与参照

| F1改前1× | F1改后1× |
|---|---|
| ![](evidence/F1-before-1x.png) | ![](evidence/F1-after-1x.png) |

| 发顶改前8× | 发顶改后8× |
|---|---|
| ![](evidence/hair-front-target-before-8x.png) | ![](evidence/hair-front-target-after-8x.png) |

| 右内束改前8× | 右内束改后8× |
|---|---|
| ![](evidence/hair-back-target-before-8x.png) | ![](evidence/hair-back-target-after-8x.png) |

| 新M1仅隐effect1× | 新M2仅隐effect1× | 新M3仅隐effect1× |
|---|---|---|
| ![](evidence/M1-after-without-effect-1x.png) | ![](evidence/M2-after-without-effect-1x.png) | ![](evidence/M3-after-without-effect-1x.png) |

| 原生hair3头部8× | 原生hair6头部8× | 原生hair11头部8× |
|---|---|---|
| ![](evidence/native-hair-3-head-8x.png) | ![](evidence/native-hair-6-head-8x.png) | ![](evidence/native-hair-11-head-8x.png) |

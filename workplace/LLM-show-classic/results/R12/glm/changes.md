# GLM · Classic R12 前臂／腕掌交回

基于现行冻结R11，响应P1素体与袖掌接点意见。本轮仅交 `src/body.png`／`.svg`、`src/top-arms.png`／`.svg`，均为140×226。只写本人R12；未改共享、原生或合成top/hair/character。收件JSON保留。

## 实看参照与动作依据

实际查看 `ai-reference/glm/body-standard.png` 的几何与木偶：近脸前臂向掌根连续折起，另一侧前臂横收，掌面支撑书底；本轮保留原关节点与触脸／托书位置，不照抄原生其它手势。

实际查看以下原生1×及最近邻4×，仅以可见肤面为依据，不把裙／袖遮区作为裸体真值。源路径与SHA在 `verification.json`。

| 原生 | 1× | 采用依据 |
| --- | --- | --- |
| Default露臂上装 `base/top.png` | ![Default](evidence/native-default-top-1x.png) | 前臂到腕掌的自然收放，暖侧边与浅肉面连续，袖／掌连接不画成整圈橙色端盖。 |
| body-corpus `01` 抱臂天使礼服 | ![原生抱臂](evidence/native-body-01-1x.png) | 交叠前臂、掌根厚度与很短的内侧影，借其前后遮挡和连续肉面。 |
| body-corpus `14` 粉礼裙花朵坐姿 | ![原生屈腕](evidence/native-body-14-1x.png) | 内收前臂至紧凑掌群的转折与短折影，手腕保持肉量；不迁移其坐姿或持物动作。 |

[Default4倍](evidence/native-default-top-4x.png) · [抱臂4倍](evidence/native-body-01-4x.png) · [屈腕4倍](evidence/native-body-14-4x.png)

## 实修坐标

- **独立素体近脸前臂约 `(52–61,97–116)`**：补连续浅肉面和短暖侧面，原内缘9个像素外侧增补一列轮廓，使肌腹向腕自然收放；未移动肩、肘或指尖。保留肘内负形，不把前臂贴到躯干上。
- **掌根约 `(58–62,94–102)`，body与top-arms同步**：掌跟向前臂续出小侧面，较亮肉面与暖侧面顺腕向连接；原点颊指尖仍在原处。近脸袖口退到掌后，以短暗唇／浅翻面区分，未加贯穿手腕的深橙线。
- **托书掌／腕背约 `(64–76,124–129)`**：素体暖影由齐横段收成局部短斜影，掌跟亮面向前臂过渡。穿衣层只同步外露掌跟 `(64–69,124–129)`，其余由袖遮；托书指群和书底位置不改。
- **托书袖口 `(67–71,123–129)`**：深灰腔面和短灰紫翻唇分开，给掌侧留出可辨压叠；没有移动手，也没有改写R09袖面主谷／长承光面（位于x72及以右）。

全部原尺寸整数路径／实色簇绘制，没有全局锐化、柔化、提亮或缩图。

| 层 | 实变像素 | 实际包围框 | alpha变化 |
| --- | ---: | --- | ---: |
| body | 103 | `(52,94)–(76,129)` | 9，仅近脸前臂内缘加量 |
| top-arms | 56 | `(57,94)–(71,129)` | 0 |

覆盖外原PNG字节保留。原SVG与PNG已有透明边缘往返差异：body204像素、top-arms16像素；本轮保留原PNG外部字节，仍为同数继承差异，不声称整图SVG／PNG逐通道完全相同。

## 独立素体与袖掌前后

| 改前1× | 改后1× |
| --- | --- |
| ![素体前](evidence/before-body-1x.png) | ![素体后](evidence/after-body-1x.png) |
| ![袖手前](evidence/before-top-arms-1x.png) | ![袖手后](evidence/after-top-arms-1x.png) |

| 改前4× | 改后4× |
| --- | --- |
| ![素体前4倍](evidence/before-body-4x.png) | ![素体后4倍](evidence/after-body-4x.png) |
| ![袖手前4倍](evidence/before-top-arms-4x.png) | ![袖手后4倍](evidence/after-top-arms-4x.png) |

| 局部16× | 改前 | 改后 |
| --- | --- | --- |
| 素体近脸臂 | [前](evidence/before-body-raised-16x.png) | [后](evidence/after-body-raised-16x.png) |
| 近脸袖掌 | [前](evidence/before-top-arms-raised-16x.png) | [后](evidence/after-top-arms-raised-16x.png) |
| 素体托书腕 | [前](evidence/before-body-book-16x.png) | [后](evidence/after-body-book-16x.png) |
| 托书袖掌 | [前](evidence/before-top-arms-book-16x.png) | [后](evidence/after-top-arms-book-16x.png) |

## 最终校准样与真实装配

严格读取R12 **`calibratedNativeCases`**，没有使用未最终通过的原始N1。作者离线使用评审页同一 `resolveIterationLayers`，其余自身层来自冻结R11，仅替换本轮top-arms；独立body另列证据，不伪称其为每个混搭的底层。

完整选择、实际路径／z／物件ID与隐藏项都在 `verification.json/authorAssemblies`。下图只隐藏effect，保留原生包、随身听、aura和back；原装图也已保存。

| 例 | 实际装配保护 |
| --- | --- |
| M1 | 只AI headwear；原生hair19／top18／lower19／包3均保留。此例未选自身臂，前后1×诊断PNG字节相等。 |
| M2 | AI face+headwear+top；保hair10、原生lower17、粉包2。lower17以完整原生合并下装呈现，未换腿；粉包／肩带原位保留，不要求横收掌握包。 |
| M3 | AI top+bottom；保Bob4、native-face16、native-legs16及随身听13。实际为z30腿16、z31 `lower-16-interface-patch`（既有派生支持，计AI bottom责任）、z40 R11底裙；没有写原生腿／鞋或支持层。随身听按原位佩戴保留。 |
| F1 | 原有困倦脸、R11发、书、R10裙和鞋层不改；仅换本轮top-arms。另保存native-face11整脸／绑定表情替入图，标准F1仍读取原困倦脸。 |

| 例 | 改前1×仅隐effect | 改后1×仅隐effect | 改后4× |
| --- | --- | --- | --- |
| F1 | ![F1前](evidence/before-F1-hide-effect-1x.png) | ![F1后](evidence/after-F1-hide-effect-1x.png) | [4倍](evidence/after-F1-hide-effect-4x.png) |
| M1 | ![M1前](evidence/before-M1-hide-effect-1x.png) | ![M1后](evidence/after-M1-hide-effect-1x.png) | [4倍](evidence/after-M1-hide-effect-4x.png) |
| M2 | ![M2前](evidence/before-M2-hide-effect-1x.png) | ![M2后](evidence/after-M2-hide-effect-1x.png) | [4倍](evidence/after-M2-hide-effect-4x.png) |
| M3 | ![M3前](evidence/before-M3-hide-effect-1x.png) | ![M3后](evidence/after-M3-hide-effect-1x.png) | [4倍](evidence/after-M3-hide-effect-4x.png) |

native-face11替入：[1×](evidence/after-F1-native-face11-hide-effect-1x.png)／[4×](evidence/after-F1-native-face11-hide-effect-4x.png)。正式三态和恢复仍待评委浏览器实操；作者离线替入图不替代正式换脸验收。

作者已实际查看三个原生1×／4×、GLM体块木偶、改后素体1×／4×、四张腕掌局部16×及上述最终校准装配的1×／4×、face11替入图。可见触脸手仍在脸侧、托书掌未移离书底；此为作者诊断，不签发评分。

## 保护与剩余

新发、困倦闭口、眼眉、原触脸指尖／托书指群、书底位置、R09袖面大折、R10黑侧披／裙脚、原鞋层和自然交足全部沿用。没有通过移持物或隐藏鞋腿改善画面。

尚需固定评委复验本次肉面和袖掌接点，不能凭103／56像素宣称根因消除。原作多级末梢／外分叉、全部外披／内部细褶结构层数、前裙几何标识仍是未处理余项。未抽组合、动效和历史花束接口没有新增验收；当前原生腿派生支持依赖也未被本次重画。

收件SHA保持 `2fcbce908a2709479fe34e61b394e2d335e07f5f0de7285a0239ebd0bb82d570`。输出SHA／参照／实际层见 `verification.json`，生成源 `author-r12-hands.mjs`。

交稿停止，不评分、不开启R13。

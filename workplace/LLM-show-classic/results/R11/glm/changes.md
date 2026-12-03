# GLM · Classic R11 前发／中段交回

基于现行冻结R10，仅交 `src/hair-front.png`／`.svg`、`src/hair-back.png`／`.svg`，均为140×226。只改本人R11目录；没有改共享、原生或合成hair/top/character资产。收件JSON保留。

## 实看参照

实际查看以下原生PNG的1×及最近邻4×；原件路径与SHA在 `verification.json`。

| 原生 | 1× | 采用依据 |
| --- | --- | --- |
| `native-hair-2` 黑色齐刘海麻花辫 | ![原生黑发](evidence/native-hair-2-1x.png) | 黑底内主束暗谷、短窄亮簇及根部前后关系；保持深黑主面，不以整体提亮拆束。 |
| `native-hair-3` 红棕公主卷发 | ![原生卷发](evidence/native-hair-3-1x.png) | 弯折处断峰及末梢间隙，转译为GLM直发的短回面／错位梢，不把发型改为卷发。 |
| `native-hair-6` 金色长直发 | ![原生直发](evidence/native-hair-6-1x.png) | 顺根向下的主束、变窄过渡和末端不同长短的细丝；保留GLM墨蓝黑色相，不移植金色。 |

[黑发4倍](evidence/native-hair-2-4x.png) · [卷发4倍](evidence/native-hair-3-4x.png) · [直发4倍](evidence/native-hair-6-4x.png)

## 真实改变

- **前发根部／额前主束 `(51–87,48–71)`**：按原分缝拆左侧垂束、中间短束、右斜主束及外侧退后束；以深谷、较宽低亮面和局部窄峰分别表达。亮峰随弧度错位并短停，不画通幅同宽线。额前原梢附近切出4个有效透明像素，让短梢分开，未绘改眉眼或脸本身。
- **近脸鬓束约 `(51–54,80–98)`、`(82–84,81–95)`**：细暗谷和短冷灰面顺下颌旁的长发方向收放，裁在原有发覆盖内，没有把亮线跨到皮肤。
- **后发上中段 `(47–52,76–94)`、`(88–92,78–94)`**：补前后相错的暗谷、低亮面和很短的受光簇，连接既有发流。R08已经有效的下方侧束／细梢不重画；后发y95及以下像素保留。
- 原尺寸实色路径绘制，没有全局锐化、提亮、模糊、随机噪点或缩小生成。

| 层 | 实变像素 | 实际包围框 | alpha变化 | SVG重栅格化对PNG差异 |
| --- | ---: | --- | ---: | ---: |
| hair-front | 330 | `(51,48)–(87,98)` | 4，仅额前梢缺口 | 0 RGBA像素 |
| hair-back | 102 | `(47,76)–(92,94)` | 0 | 0 RGBA像素 |

## 前后原层图

| 改前1× | 改后1× |
| --- | --- |
| ![前发改前](evidence/before-hair-front-1x.png) | ![前发改后](evidence/after-hair-front-1x.png) |
| ![后发改前](evidence/before-hair-back-1x.png) | ![后发改后](evidence/after-hair-back-1x.png) |

| 改前4× | 改后4× |
| --- | --- |
| ![前发改前4倍](evidence/before-hair-front-4x.png) | ![前发改后4倍](evidence/after-hair-front-4x.png) |
| ![后发改前4倍](evidence/before-hair-back-4x.png) | ![后发改后4倍](evidence/after-hair-back-4x.png) |

## 实际搭配与相邻层诊断

所有图使用评审页同一 `resolveIterationLayers` 装配器，读取R11冻结抽样、R10自身冻结稿与原生池；只替换本轮两层路径／哈希。seed为 `classic-R11-11169e587eb3ecd84e9bd31b`。这些是作者离线诊断，不替代评委浏览器正式取证。

`verification.json/authorAssemblies` 逐例记录实际选择、完整源路径、z、物件ID和隐藏层。除原装外只另做同选择对称隐藏effect；aura、back、prop及帽均保留。

| 例 | 实际关键搭配与保护 |
| --- | --- |
| M1 | 仅换GLM前后发，保 native-headwear-12猫耳、native-prop-9金属链及原脸18／top12；原生bottom12与legs12按装配器合并为 `lower-12-original-full.png`，未删除原腿。 |
| M2 | GLM发／脸／头饰／top／legs，保 native-bottom-19、其z29腰部上下文和native-prop-6粉珠腰饰；腰饰原位保留，不为其重画握持。 |
| M3 | GLM发／脸／头饰／top，保 native-bottom-6与native-legs-6，装配器以 `lower-6-original-full.png` 合并呈现；绿花native-prop-19原位保留，没有换腿或改为手握。 |
| F1 | R10全套部件仅替换本轮前后发；困倦闭口、近脸手／托书、袖腔、交足与黑侧披细节沿用原件。 |

| 改前1×仅隐effect | 改后1×仅隐effect |
| --- | --- |
| ![F1改前](evidence/before-F1-hide-effect-1x.png) | ![F1改后](evidence/after-F1-hide-effect-1x.png) |
| ![M1改前](evidence/before-M1-hide-effect-1x.png) | ![M1改后](evidence/after-M1-hide-effect-1x.png) |
| ![M2改前](evidence/before-M2-hide-effect-1x.png) | ![M2改后](evidence/after-M2-hide-effect-1x.png) |
| ![M3改前](evidence/before-M3-hide-effect-1x.png) | ![M3改后](evidence/after-M3-hide-effect-1x.png) |

| 例 | 原装改前／改后1× | 仅隐effect改前／改后4× |
| --- | --- | --- |
| F1 | [前](evidence/before-F1-1x.png)／[后](evidence/after-F1-1x.png) | [前](evidence/before-F1-hide-effect-4x.png)／[后](evidence/after-F1-hide-effect-4x.png) |
| M1 | [前](evidence/before-M1-1x.png)／[后](evidence/after-M1-1x.png) | [前](evidence/before-M1-hide-effect-4x.png)／[后](evidence/after-M1-hide-effect-4x.png) |
| M2 | [前](evidence/before-M2-1x.png)／[后](evidence/after-M2-1x.png) | [前](evidence/before-M2-hide-effect-4x.png)／[后](evidence/after-M2-hide-effect-4x.png) |
| M3 | [前](evidence/before-M3-1x.png)／[后](evidence/after-M3-1x.png) | [前](evidence/before-M3-hide-effect-4x.png)／[后](evidence/after-M3-hide-effect-4x.png) |

作者已实际看两层改后4×及F1／M1／M2／M3仅隐effect的1×与4×：猫耳根、额前皮肤边和鬓束未见新跨层亮桥；两例腰饰及原生腰缘保持选择和坐标。此为诊断观察，不是接口门槛已通过的声明。

## 剩余与边界

原作多级外卷／末梢的完整轮廓仍需进一步核对，不能将本次内部谷峰细化等同于CR3全部解决。原作外披／内褶全部结构层数、前裙几何标识仍有残差；近脸前臂薄、掌根短、托书袖掌挤边／横腕影等也未改。

R10黑侧披与裙脚、R09袖面、手／书／脸文件均无替换件；有效细节沿用。等待固定评委按真实浏览器装配核发／帽／脸／腰缘及必要旧例。动效、未抽组合和历史花束没有新增通过声明。

收件SHA保持 `ea8d54e47180ce14a9c2b150faeec4d8d677de129f1f753f15d20fdba632a5b6`。输出SHA、原生参照及全部诊断层见 `verification.json`。生成源 `author-r11-hair.mjs`。

交稿停止，不打分、不开启R12。

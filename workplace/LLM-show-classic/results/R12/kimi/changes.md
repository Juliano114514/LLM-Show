# Kimi Classic R12 — 白胸布面、袖根与腕口厚边

已完整签收 R11 独评/全部意见与人评后，按本轮授权绘制。收件文件原样保留。只交 `top-body.png/svg`、`top-arms.png/svg`，均140×226；基线是R11冻结同名层。本轮不评分。

## 实际绘制

- **胸布/胸腰 x58–80/y103–116**：从领结下方两侧及侧缝向束腰组织主谷和更短的次折，谷口/谷尾分别收窄；分开胸布的冷紫灰转面、较暖白受光面和束腰上方压影。两侧不做机械同形。实际改149个RGB像素。颈/领结y0–102、中央纽扣带x67–71/y103–116原像素保留，没有借涂暗改变身形或颈线。
- **袖根/袖腹/腕口 x39–97/y112–134**：左袖从披肩下的布根向腕口收束，先短内谷，再接较浅回折与局部窄峰；右袖按垂臂走向画袖腹两级折，内侧暗面与外侧暖亮分开。腕口上缘、翻边亮面和腔内暗底分层，保持原有袖宽/垂点。实际改284个RGB像素。
- 两张图 **alpha全部逐像素不变**。为严格保护原掌，左侧x37–54/y133以下、右侧x82–99/y135以下所有原像素保持；没有补握、加指或改手势。蓝披肩、月纹和原腕掌轮廓没有移动。直接在140×226画色簇，没有缩图或全局锐化。

已实际解析SVG像素路径并与PNG逐像素比较，两组均一致。具体SHA、区域和不变量在 `evidence/verification.json`。

## 同尺度真实原生参照

使用冻结池 `a7895c018e1ddf46bb20d7a44daa0f981b4591b17174027757aa4d5d2dc6abf7` 原件：

- **native-top-12 斜肩玫瑰长袖**：核肩袖应力、袖腹短折以及袖口/裸腕的前后厚度。
- **native-top-18 工装夹克叠穿**：核袖腔/缝口内暗、短谷到较宽布面和转边的层次。

原生1×和与本角色相同裁框的最近邻8×均实际打开看过；保留来源/哈希，没有把原生服装版型或肤手移植到Kimi。

## R12实际选择与复验

本地作者重组使用共用 `resolveIterationLayers`、R11冻结角色items和冻结原生池。本轮明确读取 **`calibratedNativeCases`**，并读已签原生校准报告的fallbackAudit/faceSwitchCalibration；`nativeCases`仍保留失效首抽，未将其花束N1用于复验。实际层、计划SHA与校准报告SHA写在 `author-resolved-layers.json`。

- **M1仅headwear**：使用有效备用N1的native-hair-19、top-18、face-11和邮差包3。角色发箍/蝶饰实际装在该橙发上查看；本轮top文件不参与，M1改前后0像素差。没有移动邮差包或强加握持。
- **M2 face+headwear+top**：保留native-hair-10、同源完整lower-17和粉包2。已看原装/仅隐effect及同坐标去prop补图：新袖口仍接原掌，包肩带和腰侧包体按原位层序压在布面前。去prop只用于查胸腕连接，正式选择不变。
- **M3 top+bottom**：保留Bob4、native-face-16、native-legs-16及随身听13。实际层没有legs-own-body；top支持仍只载上身/臂，native腿z30、归AI责任的派生接口z31、保留R10裙z40、新top-body z50按原序。实际看耳罩/颈线、耳线到腰侧播放器和袖/裙/腿层；随身听按穿戴垂挂，没有新握持。
- M2/M3还保存双方仅隐legs的本地解析图；按照解析器依赖随槽重算，不把该图说成只删一个PNG的字节等价。未见因为本轮只改衣料RGB而引入新的腿支持。
- **F1正式指定换脸**采用备用N1的 **native-face-11**：保留自有→整脸/绑定表情换入11→自有恢复的本地1×/4×图并已阅。不是失效首抽face4。

已实际阅当前三例/F1的1×与4×、胸袖8×和上述邻层诊断。解析前后layer key顺序一致。新发文件、R10裙、body-no-head/legs-own-body和花束专用臂指均未写入。F1 y135–225逐像素与R11重组相同，原掌、裙、足和较低发尾保留。

这些是作者静态重组/源文件验证，**不能代替固定评委的新正式浏览器取证或评分**。本轮不声称重验历史花束/only-legs全部组合。

## 风险与剩余

新增胸/袖色簇、两级短谷和暖亮的自然度仍需正式图复验；原alpha外缘仍保留，不能因为内折变清楚便宣称衣料所有软边已修。肩披和整体袖外形未重画。

R11根发/右长非对称、R10裙主次折已保留。两外卷宽面/等宽亮环、原发/白箍/裙脚软缘、下裙细衬/蕾边、K垂牌矩形/可读K/短链和素体方掌/后膝线带/硬趾脊仍未处理。历史兼容浏览器回归、动效及未抽组合未新增独立验证。不启动R13。

## 图证

| F1改前1× | F1改后1× |
|---|---|
| ![](evidence/F1-before-1x.png) | ![](evidence/F1-after-1x.png) |

| 胸布改前8× | 胸布改后8× |
|---|---|
| ![](evidence/top-body-before-8x.png) | ![](evidence/top-body-after-8x.png) |

| 袖根/腕口改前8× | 袖根/腕口改后8× |
|---|---|
| ![](evidence/top-arms-before-8x.png) | ![](evidence/top-arms-after-8x.png) |

| 新M2仅隐effect，上身8× | 新M3仅隐effect，上身8× |
|---|---|
| ![](evidence/M2-after-without-effect-upper-8x.png) | ![](evidence/M3-after-without-effect-upper-8x.png) |

| 新M2去prop/effect诊断8× | 新M3去prop/effect诊断8× |
|---|---|
| ![](evidence/M2-after-without-prop-effect-upper-8x.png) | ![](evidence/M3-after-without-prop-effect-upper-8x.png) |

| 原生top12同框8× | 原生top18同框8× |
|---|---|
| ![](evidence/native-top-12-8x.png) | ![](evidence/native-top-18-8x.png) |

| 换入正确face11，1× | 复原自有脸，1× |
|---|---|
| ![](evidence/face-swap-native-face-11-1x.png) | ![](evidence/face-restored-1x.png) |

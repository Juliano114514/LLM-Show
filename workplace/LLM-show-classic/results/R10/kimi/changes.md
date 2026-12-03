# Kimi Classic R10 — 白内裙与深外裙的受力褶

已先完整收阅 R09 独评、人评并获授权；`author-review-receipt.json` 原样保留。基线为 R09 实际冻结 `src/bottom.png/svg`。本轮仅交回同名 **140×226 bottom.png、bottom.svg**，不改发、top、腿支持、花束或独立素体，不自评分。

## 真实改动

在140×226直接绘制，2045个RGB像素变化，范围 x16–110/y130–204；**整张alpha不变，y0–129腰口及其以上全部像素不变**。

- **白内片 x57–94/y131–197**：从腰束下方分别向内收褶和较低垂点展开两条主褶。每条有较宽转面、短的内压暗谷和收窄受光脊，分叉/终止位置不同；在 x71–77/y151–184 加短次折，避免原来的大白三角只有一片亮面。较低内片 x80–94/y174–197 另有斜向折返，分开上层受光面、翻片暗底和短厚边。
- **深外片 x16–60/y130–204、x81–110/y132–197**：由腰束向斜垂点展开扇形主褶，暗谷从窄到宽再收尾；斜边内侧补更短的次折，右翻片的暗衬与厚边分开。收束前后不作均匀条纹。图左月牙和白色乐谱/刺绣的原有高光色簇保留，未把装饰移到新位置。
- 原有外轮廓、裙长差、腰口位置、脚位及遮挡边界不动。本轮处理材料体面，没有声称肩袖/束腰或所有裙缘软边也已经重画。

没有全局锐化、缩图或通幅抖动滤镜。SVG为同一幅像素簇的可编辑行路径，渲染与PNG逐像素一致。

## 实际原生参照

来自本轮冻结共享池 `a7895c018e1ddf46bb20d7a44daa0f981b4591b17174027757aa4d5d2dc6abf7` 的真实原件：

- **native-top-18 工装夹克叠穿**：观察裁片缝、受力短折、内暗和翻边的区分；本轮未把夹克版型搬进裙子。
- **native-top-12 斜肩玫瑰长袖**：观察白料在转折处的深浅短簇与裸腕/袖口层次，作为衣料转面的参照；本轮未改肩袖。
- **native-bottom-11 落日蛋糕短裙**：观察腰束起褶、层片压叠暗边和逐级厚度；Kimi仍保持同版立绘的白内深外长披裙。

原件1×和最近邻4×局部在evidence，实际源路径/哈希在 `verification.json`。版型与披裙方向仍以同版标准立绘/A-Pose为依据。

## R10 M3与支持层复验

使用**实际共用 `resolveIterationLayers`**，将R09冻结角色items与冻结原生池组合，按R10新固定seed `classic-R10-3b1e2a69b16f6a1c7c205b0c` 的选择解析，再只替换bottom路径及其真实SHA。此为作者本地装配/阅图，不是正式浏览器评分。完整选择与逐层来源在 `evidence/author-resolved-layers.json`。

- 新M3实际只换 **face+bottom**：腿层为 `native-legs-15`，z30；其原生派生下装接口为z31，Kimi bottom为z40，原生top-6为z50。清单没有 `body-no-head` 或 `legs-own-body`，没有把旧裸腿随裙带入。派生接口仍按AI融合范围评，不能当作原生100。
- M3原装、去effect/prop、双方仅隐legs均保存1×与4×，已实际阅图。腰口像素不变；遮道具时另外去prop查看同坐标连接，没有移动原生上装、原生腿或道具以避问题。
- M1（只发）和M2（脸+top）因未换自身bottom，前后均0像素差。F1为真实衣料变化，保持R09左右发量、垂臂/交足及原有腿支持职责。
- 用同一解析器重组旧R07 M1只腿、旧R07 M3换top、旧R06 M2花束：本次bottom替换均不进入这些选择，前后整幅0像素差；旧M3双方隐legs图另存。它们是作者静态回归，**不能替代固定评委所需的新浏览器回归**。

仅这两个bottom文件进入src。没有覆盖通用legs、own-body支持或花束兼容清单；没有写top/hair/character合成。独立body未改。已核PNG/SVG一致、画布、alpha、腰口不变量；未给任何新分。

## 未解继续交接

- **衣装**：肩袖/胸腰齐面和贴合未动；原裙缘浅软边因本轮保留alpha仍待局部收边。新增褶层是否达到原生材质要求仍由评委实看，不以改动数推断通过。
- **发型**：保留R09已确认的两侧回卷/右长非对称；头顶与内长束宽连面、部分环缘等宽和余软碎阶未改。
- **角色锚点**：K垂牌仍是环形锚，矩形牌/K标记/短链未补；白发箍浅软扇齿未改。
- **素体**：右掌方端、后膝条带、短前掌/硬趾脊未改。
- 本轮正式浏览器原生腿M3、换脸及旧支持层回归待协调端/固定评委；动效和未抽中组合未审。

## 前后与原生图

| F1改前1× | F1改后1× |
|---|---|
| ![](evidence/F1-before-1x.png) | ![](evidence/F1-after-1x.png) |

| 裙片改前4× | 裙片改后4× |
|---|---|
| ![](evidence/bottom-before-4x.png) | ![](evidence/bottom-after-4x.png) |

| 新M3改前1× | 新M3改后1× |
|---|---|
| ![](evidence/M3-before-1x.png) | ![](evidence/M3-after-1x.png) |

| 新M3去prop/effect改前4× | 新M3去prop/effect改后4× |
|---|---|
| ![](evidence/M3-before-without-prop-effect-4x.png) | ![](evidence/M3-after-without-prop-effect-4x.png) |

| 新M3原生侧仅隐legs4× | 新M3混搭侧仅隐legs4× |
|---|---|
| ![](evidence/M3-native-without-legs-4x.png) | ![](evidence/M3-mixed-without-legs-4x.png) |

| 原生top18 1× | 原生top12 1× | 原生bottom11 1× |
|---|---|---|
| ![](evidence/native-top-18-1x.png) | ![](evidence/native-top-12-1x.png) | ![](evidence/native-bottom-11-1x.png) |

| 原生bottom11 4× | 原生top18 4× |
|---|---|
| ![](evidence/native-bottom-11-4x.png) | ![](evidence/native-top-18-4x.png) |

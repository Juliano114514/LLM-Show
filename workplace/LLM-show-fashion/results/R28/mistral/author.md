# R28 Mistral 作者交稿

作者 `/root/garments`，内部88。本轮针对 `ms27-red-layers` 恢复前开口红翻叶与橘底的实际层量：重画独立橘裙、红侧摆与中央长短不同的翻叶，并略展开白外裙内侧开口。原姿、手物接触、适配绑定保留；R27 髋双尾、近侧单 M、胸红心石保留。是否关闭该缺项等待本轮独立评审。

## 1 放行、起稿与指纹

[R27 全员交接](../../R27/scoring/feedback-delivery.json) 为13人已签收，`nextRound=88`。[R27 正式反馈](../../R27/mistral/feedback.md)、[review.json](../../R27/mistral/review.json)、[本人回执](../../R27/mistral/feedback-received.json) 均已读。主问题不是红色明度，而是中央窄条和底部齐横带不能替代宽叶折返及橘底体量；同次 `ms27-style-skirt` 另指出长硬谷和等强亮弧。

起稿与交稿仍在 `ai-workspace/workspace/mistral/r06-standard`，没有派生目录。所用冻结输入为 R27 `v-dd80c4a0e3074adf`，起稿全装与当时实际标准稿字节一致。

- 前全装 SHA-256：`3550173ccfceaecc321afe85ffe79d1b1cb52d68350ef93842a6c366108afa01`
- 后全装 SHA-256：`36f90dacb22cdcee103400f7c722c3d7f6d0f4be5b39cc1ea7777a00ff5fcd8e`
- 后 compatibility manifest SHA-256：`44a502ab74de3caf30220a5ce3ca97f757d5bc01f3e1a20bbc6c655b3e8c1377`

交稿 [character.svg](character.svg)、[bottom.svg](bottom.svg)、[mannequin.svg](mannequin.svg)。[修改与各套注册清单](change-manifest.json)、[完整起稿文件指纹](before-tree-hashes.json)、[真实层栈与出图来源](render-provenance.json)、[静态复验](verification.json) 同步保存。

## 2 实际读图与可见边界

本轮重开 [标准立绘](../../../../../ai-reference/mistral/standard.jpg)、[A-Pose](../../../../../ai-reference/mistral/a-pose.png) 与 [01 发型](../../../../../ai-reference/mistral/drawing-study/01-hair.png)、[02 衣件](../../../../../ai-reference/mistral/drawing-study/02-garment-parts.png)、[03 逐层穿着](../../../../../ai-reference/mistral/drawing-study/03-dressing-sequence.png)、[04 配饰](../../../../../ai-reference/mistral/drawing-study/04-accessories.png)。

### 2.1 标准立绘优先

标准图中央的红襟从髋下进入逐级外翻的叶口，叶口既有朝前的宽腹，也有靠后的暗返面；两边白大襟把一部分红根遮住。最低橘金裙露的是连续布腹和不同高低的口沿，不是沿红裙描一条金线。画面左白襟有单枚 M，画右髋带在白瓣前，胸红石与帽/裙/钥匙/护手 M 分工明确，三处关闭件因此继续保留。

### 2.2 辅助图与手册

A-Pose 正面红层更对称、背部下摆较齐，不能取代标准图偏转、交足和左右错落。02 分开的橘裙、红层、白外裙与下排翻边示意，支持先后层和薄返面；03 的01/02/04明确底橘、红身、白外层依次覆盖，可用来查每一层根部。04 核了保留的新近裙章和胸石；01 的发卷体量仍有独立余项，没有用改裙补发。

对应手册为 [2.8 红襟、翻叶与橘底](../../../../../ai-reference/mistral/fashion-design/02-clothing.md#28-红中心襟叠裙翻叶及橘金底)、[2.7 白外裙](../../../../../ai-reference/mistral/fashion-design/02-clothing.md#27-白外裙分襟与暖金百合纹) 和 [4.3 近远裙襟](../../../../../ai-reference/mistral/fashion-design/04-details.md#43-胯片近远裙襟和金纹的落点)。白/红/橘层背面、腰内缝和隐藏背摆没有原画正面证据，只作够用的承接；不声称复原了真实服装纸样。

### 2.3 本轮唯一原生与相近实件

已逐套重开 [R28 固定五套](../scoring/native-calibration.png)、[R28 饰件佩戴/卸下对照](../scoring/native-accessories.png)。抽样留存在 [round-88.json](../../archived/rounds/sessions/round-88.json)，seed `dfa92ac23f30ef0b133063a9baa2c64c663a2dfbda63e98e`，没有另抽或替换：N1 为1001072-442/1017839-421，N2 为1001072-442/1014214-430，N3 为1043303-421/1015358-421，N4 为1023350-421/1015358-421，N5 为1001072-442/1014704-421。

另外实际打开1017839-421与1018570-421原 PNG，并读两者及1017384-430原 SVG，保存 [原生布面4×](native-cloth-reference-4x.png)。N1 的1017839从腰收窄褶根、展开较宽平面，边线没有替代布腹；1018570三层裙的上片压住下片、返边短暗且各层口形不同；1017384长红裙的宽中面与局部短深谷可分。此次借的是根/腹/返面面积和边线主次，没有采用它们的轮廓、路径、纹饰或层高。两款原生耳饰1001004/1001634只用于确认小件亮暗，和长裙无同构关系，未硬套为裙装画法。

## 3 实际落笔和层次

所有新增可见面为普通多边形，所有新增描笔是固定 **0.24 个1× SVG px** 的折线笔，4×直接矢量栅格对应 **0.96 px**。画布1×基准140×226。大面厚度由闭合色面构成，不通过线宽变化表示。多边形角点作两次短直边切角，仍是直线段；无新增 Bézier、渐变或压力线，保留稿里原有曲线/渐变没有批量转换。

### 3.1 橘底：腰根、宽腹与开口

新 `r28-orange-root-belly-and-open-hem` 独立由腰段约 `(60.6,100.1)`—`(85.1,100)` 下挂。根部被髋瓣、红身和白裙压住；向两侧下摆展开后，低点有高低变化，中央前开口向上回收，为交足留空。橘金主面 `#DE9846`、宽向光面 `#F1BD6A`、内转 `#B87B3D`，少量亮面 `#FFE09A`；口内短暗 `#A96832`。

先铺整体轮廓，再画从腰到下摆的宽中间面，最后在少数口沿处落短凹谷和内返面。橘底现在露出较宽布腹，裙口的短暗随不同口形中止，金橘不再只沿红底画等距平行带。前开口的隐藏内接只是最低限度延续；没有添加看不见的背部绣纹。

### 3.2 红裙：侧摆与中央翻叶

红裙有各自通向腰段的下裙、中层和上层侧摆；其前部再形成低、中、高三片不等长翻叶面。三片的上接被髋白瓣或前一片压住，向下伸出后才露出折口。标准控制点的前翻落点约为上片 `(76,142)`、中片 `(80,163)`、低片 `(84,181)`；不同位置、宽度、斜向和叶口避免等距横条。各套沿既有自己白裙内外下摆角注册，故兼容姿势的横向倾垂和叶口高度不机械复制标准坐标。

红主面在 `#AB2939`、`#C13B3B`、`#B8333A` 之间分层，宽向光面 `#D45542` / `#D45B47`，返口约 `#8C2D38`。先铺后下层，再叠中层、上层及中央低/中/高叶，最后给叶口短窄暗返和分段暖金 `#E4A164`。原两枚金百合沿用原几何，不另添 M。

4×自查发现首版的深 V 返面太厚，已缩为贴叶口的窄暗面，减轻颜色并以短直边缓和角点。最终仍有多边形转角和较平的大片颜色，布的软度尚未达到原图；本轮不将这项限制写成已通过的风格分数。

### 3.3 白外裙开口及已关闭件

保留白外襟和内白褶的原裁片、外轮廓及既有金纹，仅在前内侧用新遮罩让开。标准名义控制点在 y144 时左界约x64.2、右界x90；y169附近继续向两边展开，让中部红面有宽量。新接边用断开的0.24 px暖棕/淡金折线，不新增每层同样强度的长亮弧。现有白大面和袖胸长谷未顺带重画。

R27 右髋两条红金尾、玫瑰和单近 M 章的子组原字节保留；M 随所在白片继续受其边界裁切，白片变化后仍是单近章，不把它移到红叶。top 全层未改，因此胸红石和新领胸褶、红袖/白手套出口也保留。52项组件/整层字节核对覆盖标准与12套，图像另外复核其实际可见状态，未把组名存在当成可见性证明。

## 4 1×/4×与十二套实看

[标准前1×](before-full-1x.png) · [后1×](after-full-1x.png) · [前4×](before-full-4x.png) · [后4×](after-full-4x.png) · [独立bottom后4×](after-bottom-4x.png)

以上均实际打开。1× 中央宽红叶、下红摆和橘底可辨，白大襟仍为最大浅形；胸石、髋双尾、单近 M 的读法保留。4× 核到叶口短暗与前后色面相接，白切边压红、红压橘，原持棍指与叉腰手没有被底裙修改碰到。

[真实卸层：橘底→红裙→白外层4×](layer-roots-and-occlusion-4x.png) 已打开。该图从实际新bottom逐层移除组后矢量渲染，能看橘根、红根、前叶覆盖与白片遮挡；不是另画的说明图。各阶段完整1×/4×文件是 `stage-orange-root-*`、`stage-red-roots-*`、`stage-white-over-red-*`。

[十二套前1×](compatibility-12-before-1x.png) · [十二套后1×](compatibility-12-after-1x.png)

[1–4 下身4×](compatibility-lower-01-04-4x.png) · [5–8 下身4×](compatibility-lower-05-08-4x.png) · [9–12 下身4×](compatibility-lower-09-12-4x.png)

[1–4 上身4×](compatibility-upper-01-04-4x.png) · [5–8 上身4×](compatibility-upper-05-08-4x.png) · [9–12 上身4×](compatibility-upper-09-12-4x.png)

12格前后1×与六张4×板均逐格看过；另开1和6全装4×核下摆。下身板保留至画布底，未裁掉新的低橘摆或鞋底。1/2/5/8/9/10的展开裙中，宽红叶随侧向延展；3/4/6/7/11/12的近足组，前开口保持在实际腿前，橘边避开鞋尖最低点。新增衣量使部分远袜和鞋口更遮，不能声称遮挡量与R27相同；各套双鞋尖、跟/底及落点仍能追。8/10/12反向持物、9/11近胸持物各用原prop/fingers层，未换成标准手势。

完整12套前后全装SVG、1×、4×在 `compatibility/` 下，按 `native-body-N-before/after` 命名；均由当前manifest实际选层合成，不是把标准成品整体变形贴上去。

## 5 范围、验证与待修

改动标准树15个既有文件：标准bottom、12套bottom、character.svg、compatibility/manifest.json。213个起稿文件中的198个原字节不变，无新增文件进入角色标准树。保留 `costumeBody=adapters/body-dressed.svg`，所有body/anatomy、适配器、hands/prop/fingers、top、红石、发、帽耳尾、shoes和mannequin未改。12套layers/anatomy的180条哈希逐条吻合，bindings、targetGeometryHash和layers映射保留；14个修改SVG均XML可解析，局部/合成ID无重、内部引用无缺。

本轮只做作者静态与实际图像复验，未评分、抽样、刷新catalog、改共享runtime、跑构建、写测试、调用GitNexus或Git；未执行浏览器/Flash交互验收。代码为 [mistral-r28-red-leaves.mjs](../../../tools/remake/characters/mistral-r28-red-leaves.mjs) 和 [mistral-r28-evidence.mjs](../../../tools/remake/characters/mistral-r28-evidence.mjs)，只对Mistral当前稿及本角色R28结果写入。

仍待独评的裙装问题包括：新红叶是否足够接近原图的柔软宽翻、橘口是否仍偏块面、白长谷/原白外边亮度是否过硬；本轮只解决了这些问题中可直接从层量入手的部分，没有宣布 `ms27-style-skirt` 关闭。原队列的卷腹/长发丝、腕口白量与右小结、左耳露尖、猫尾体量和绒感、白胸袖软褶、鞋头光片及法棍烤皮继续保留。交稿停在R28，继续由 `/root/garments` 专任Mistral。

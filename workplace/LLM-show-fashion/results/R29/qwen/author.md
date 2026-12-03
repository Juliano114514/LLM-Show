# Qwen · 正式 R29 作者稿（内部 89）

从 R28 已签同版继续，本轮实际修改 `bottom` 中 **qw28-drape 右披布软兜**与 **qw28-inner 两内摆形量**。右披布从长直返片改为回拢的宽短兜腹、短内谷和自由下垂段；内摆在原轮廓内调整浅上层与紫灰后层的宽窄、高低。鞋形本轮未改。

## 正式起点与唯一原生组

已核 R28 [正式报告](../../R28/qwen/review.json)、[11项反馈](../../R28/qwen/feedback.md)、[本人回执](../../R28/qwen/feedback-received.json) 与 [全员交接](../../R28/scoring/feedback-delivery.json) 的 `verified:13 / nextRound:89`。报告 SHA 为 `5f1f2574c72befee731e27c3d8dd737972ad44f9b21aa2df5e9fdd24c2ee82ea`。起稿全装及标准14层与正式冻结88逐项一致。

R29 沿用 [正式 session](../../archived/rounds/sessions/round-89.json)，唯一 seed 为 `1dc7dfc6a8b981db3fa2c734faa2344aaaf8908949762487`。N1–N5 为 `native-body-5 / 2 / 7 / 1 / 6`；具体衣鞋源见 [evidence.json](evidence.json)，作者没有重新抽样。

已查看最新 [原生校准板](../scoring/native-calibration.png)；当前板 SHA 为 `df35ef27e9856ebdd71014e36c468a10512311d8456ef3173c8760b24bdad2d1`。本轮披布参考 N3 的 `1043299-421`，内摆参考 N5 的 `1018139-421`；它们均为当前正式搭配中的真实原生件，未用原件几何替换角色衣片。

同时核对同版 [标准立绘](reference-standard.png)、[A-Pose](reference-a-pose.png)、[01发型](reference-01-hair.png)、[02服装单件](reference-02-garment-parts.png)、[03穿着顺序](reference-03-dressing-sequence.png)、[04配饰](reference-04-accessories.png)。保留原作姿态、露肩、持扇提链任务与左右遮挡，不把生成图的白长袖或隐藏完整背纹倒灌到正稿。

手册对应 [03-garment.md](../../../../../ai-reference/qwen/fashion-design/03-garment.md) **4.7 右低肩披袖、4.4 浅上层内摆、4.5 紫灰后下摆**。已打开 [1043299-421实际4×](native-1043299-421-4x.png)，只借宽披布、短回折和压接层次；[1018139-421实际4×](native-1018139-421-4x.png) 借不同露量的层摆、宽折面与短暗谷，不照其短裙版型或层数。

## 实际改法与层位

**右兜仍在 bottom。** 替换 `qwen-r26-continuous-waist-shawl-return`，新组件为 `qwen-r29-right-soft-cowl-and-free-drape`。腰端沿原 `(80.8,95.1)`，前臂侧接边读取该姿态不变的 `top / qwen-remake-shawl-near-flap` 现有下缘点：标准约 `(91.1405,115.4259)`；12槽各自的接边点逐项记入证据。没有把标准腕点硬套给抬腕兼容姿态，也没有移动关节、手掌、袖口或安装点。

由腰侧向前臂接边回拢的布面加宽，主兜腹形成较宽、较短的连续弧形回折，宽中面配一条短内谷与局部回光；下面再接安静的自由垂片。上下折面仍是同一块披布，不恢复三段独立短裙或三道横金边。新增只用闭合折线色面与固定1px短笔，不靠新增渐变或细亮线堆出兜量。

`top` 只提供原低口/前臂接边锚；其内容完全未改。R28 三组腰饰及中央串、原辫尾结、白套、扇骨夹点、包链提点都保留，独立蓝金腰带仍在新兜布前，手套/包自然挡住后方布面。后发大孔仍属发层，不作为布兜一部分。

**内摆仍在 bottom。** 替换 R23 双层的内部色面，新增 `qwen-r29-unequal-wide-inner-tiers`：浅上层在画左展开为较宽面，向右换成不同露量，紫灰后层从其下方错高露出；宽褶不是两条等薄近白波带。各折暗面错长，亮面只放在局部宽峰，不画整圈双黑边。

内摆的原 `qwen-r23-original-petticoat-outline` 遮罩逐字保留，蓝主裙及 `qwen-r23-blue-hem-lift` 完全未动。此次增加的是原露出范围里的层面分工，没有扩大下摆外轮廓、延长外裙或填腿窗。未凭辅助图添加隐藏层数。

## 1× / 4×实图

以下左 R28、右 R29。1×每人140×226，4×为同一1×栅格最近邻放大。

![全装1×前后](before-after-1x.png)

[全装4×](before-after-4x.png) · [下装隔离1×](bottom-before-after-1x.png)

![右兜穿着4×前后](cowl-before-after-4x.png)

![右兜下装隔离4×前后](bottom-cowl-before-after-4x.png)

![内摆4×前后](hem-before-after-4x.png)

已实看：隔离与全装中能追到回拢的兜腹及其自由下垂段；白手套、包链在前。浅摆/紫灰摆各自露量可分，原足位和腿窗保持。当前新增色面的多边折线与整体柔软度仍交独评，不预先声称返修条目通过。

## 标准加12姿态的卸层与兼容

已逐个查看 [12槽全装1×](twelve-full-1x.png)、[12槽兜布4×](twelve-bottom-cowl-4x.png) 和 [12槽内摆4×](twelve-bottom-hem-4x.png)，均按 `native-body-1…12` 排列。各槽根据自己原上装接边定位兜布，所有原目标、绑定、原生人体/手脚及接触源未改。

另生成并查看 [13姿态离线卸层板](thirteen-offline-assembly-1x.png)：每组三张依次为全装／卸top／卸bottom；组顺序为标准、native-body-1…12，按从左到右、从上到下排列。卸top时新右兜与内摆保留、原上口和腰饰移除；卸bottom时新兜/主裙移除，原top、腰饰、白套及扇包保留，真实层位清楚。

[标准兜布卸层4×](standard-offline-cowl-4x.png) 同样依次为全装／卸top／卸bottom。每个姿态还保留单独 `-full.png / -without-top.png / -without-bottom.png`，以及下装 `-bottom.png`。

这些是**离线作者分层回放**，不是浏览器/UI操作、正式评分或已签样。复装 SHA 记录于 [assembly-evidence.json](assembly-evidence.json)；标准离线全装与当前正稿全装的1×像素逐字节一致。未写共享运行时或原生素材来伪造兼容结果。

## 范围与 SHA

本轮只改 `parts/bottom.svg`、当前全装、12槽相应下装与全装及本角色 manifest。**284个非涉 SVG 哈希不变**，包括所有top及接口、R28三腰饰/中央串、R27发层、人体/解剖、鞋、手指和道具。将两个新组件换回各自旧组件后，13份下装均可逐字还原起稿，其余白前片、蓝主裙、金纹、原内摆轮廓及蓝裙长度保持。

标准14层、12槽下装和全装 SHA、作者代码 SHA 与 `sourceRound:89` 已同步。全装实际变化 **2,013个1×像素**，边界 `x24–117、y97–205`。

- R28全装 SHA-256：`6d7339b0b515c1cd3aa3314fb9cdf77e0e98d83459399c31ef675199747e118d`
- R29全装 SHA-256：`61c223f7bc73fc9634fd06089d862850adab8e064ca224636cfcbee053828c14`
- 作者工具 SHA-256：`acae648d0325e412316825b4ee99b00f854b4cd34985c0e4e1f9384f7ee349b1`

来源、官方session/校准板、每槽接边/目标几何和产物 SHA 见 [evidence.json](evidence.json)；[baseline.json](baseline.json) 保存保护清单，[author-r29.mjs](author-r29.mjs) 为本轮局部作者工具。SVG参数/ID、兼容契约、实体哈希及 `node --check` 通过；它们只证明相应范围，不替代独立艺术与实际UI复验。

## 待复验与未改范围

复验 qw28-drape 时，在同位1×分辨裸肩／原翻口／新软兜，并由腰根追到前臂接边和下垂段；4×检查内谷短长、搭接与手套/包链遮挡，不能把独立腰串或新发孔当布量。回12姿态特别核抬腕与垂腕的不同接边。

复验 qw28-inner 时，先看两层是否仍读成等薄白波条，再在4×核浅上层与紫灰后层的宽窄、高低、被蓝主裙压住的根及原腿窗。原轮廓保留意味着本轮没有增加整体裙摆露出范围；若独评认为仍需更大实际露量，须继续在足位和遮挡证据下处理。

剩余：qw28-shape-shoe / qw28-st-shoe 鞋头跟及鞋面未改；qw28-small 白片菱串/前踝珠、qw28-chest 胸主坠、qw28-leaves 额叶、发材质主次及深披袖/主蓝白裙的其他长硬谷仍保留。qw28-st-bottom 只在兜布/内摆局部改面，不宣称全裙材质意见关闭。

本轮未构建发布、抽样、评分或改动原生游戏源/共享文件/其他角色，未进入 R30。

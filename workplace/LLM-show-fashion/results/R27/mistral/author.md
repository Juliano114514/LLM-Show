# R27 Mistral 作者交稿

作者 `/root/garments`，内部轮次 87。以 R26 经签评的 `r06-standard` 为起稿，主修右髋红结长尾，并修胸结中心石与近侧裙章。三项均来自正式缺项；没有重建整套人物。本轮为作者交稿，接受情况等待独立评审。

## 1 放行、起稿与逐图依据

[R26 全员反馈交接](../../R26/scoring/feedback-delivery.json) 的 `nextRound=87`；[本人签收](../../R26/mistral/feedback-received.json) 已含全部 15 项。[正式反馈](../../R26/mistral/feedback.md) 与 [review.json](../../R26/mistral/review.json) 为本轮返修队列，签发状态为 signed。实稿 `ai-workspace/workspace/mistral/r06-standard/character.svg` 起稿指纹和冻结 R26 相同：

- 旧全装 SHA-256：`1f2826283f642311aec83f9b7c8ab009d271a4a74223030274fb84498d88dc51`
- 新全装 SHA-256：`3550173ccfceaecc321afe85ffe79d1b1cb52d68350ef93842a6c366108afa01`
- 新兼容 manifest SHA-256：`9998be1498bc34aa7477762907fe6be98a0cbf64939034780bec2d7f524b0a26`

实际重开 [标准立绘](../../../../../ai-reference/mistral/standard.jpg)、[A-Pose](../../../../../ai-reference/mistral/a-pose.png) 及 [01 发型](../../../../../ai-reference/mistral/drawing-study/01-hair.png)、[02 衣件](../../../../../ai-reference/mistral/drawing-study/02-garment-parts.png)、[03 叠穿](../../../../../ai-reference/mistral/drawing-study/03-dressing-sequence.png)、[04 配饰](../../../../../ai-reference/mistral/drawing-study/04-accessories.png)。标准图中右髋红带挂在金白瓣前，沿画右侧垂下，宽窄不等；A-Pose 收手后使该处外露更多，不能照其对称排列改动标准姿态。02、03 确认红带和红内裙是不同裁片，04 的胸部拆件确认中心是金座红石，方 M 留在帽、钥匙、护手和近侧裙襟。01 中腰后宽卷体积仍是余项，本轮没有借髋结重画头发。

对应手册：服装 [2.2 胸红领结与石](../../../../../ai-reference/mistral/fashion-design/02-clothing.md#22-胸红领结中央心石与尾瓣)、[2.6 胯片与红绶结](../../../../../ai-reference/mistral/fashion-design/02-clothing.md#26-金边白胯甲片与右侧红绶结)、[2.7 白外裙与徽](../../../../../ai-reference/mistral/fashion-design/02-clothing.md#27-白外裙分襟与暖金百合纹)、细节 [4.3 近远裙襟](../../../../../ai-reference/mistral/fashion-design/04-details.md#43-胯片近远裙襟和金纹的落点)。没有把辅助图中远侧第二枚裙章补到标准图隐藏处。

## 2 本轮实际画法

### 2.1 右髋结双长尾：ms26-hip-bow

既有小玫瑰的中心仍在 `(85.7,105.8)`，保留其原几何；在玫瑰后、金白髋瓣前加不等宽两翼。远带从 `(86.1,106)` 起，较窄、较暗，沿 `(90,116.1)` 转向 `(94.2,129)`；近带从 `(84.9,106.1)` 起，经过 `(84.2,117)` 的折入与 `(86.7,117.8)` 返面，延到 `(91.4,132.7)`。两端各有不同方向的缺口，长度、根点和亮面不复制。手物仍使用后续既有 hands/prop/fingers 层，新带不借发丝作根。

工具为闭合多边形平涂、等宽折线笔。红主面 `#B02E3B`，近返亮 `#D75B4B`，远带 `#87273B`，短凹折 `#71283A`，窄金 `#E0AC64`；暗面只覆盖折入的一小段，金边在折处中断后续画，不以连续高光代替缎面。每条新描笔宽度固定 **0.24 个 1× SVG px**，在 4× 直接矢量栅格时为 **0.96 px**；色面宽度由多边形决定。未新增 Bézier、渐变或可变线宽。少量角面仍比原图柔缎硬，已保留为本轮限制。

1× 复验：从髋结能读到两条垂带，和中央红裙、卷发分开。4× 复验：根在髋片前且玫瑰后，暗折有厚度，两尾没有合成一根管，近手/法棍未受遮挡。仅延续可见前面，背扣、带背纹与隐藏固定方式不编造。

### 2.2 近白裙单枚 M 章：ms26-skirt-badge

先读每套自身 `r19-outer-left-inside-return` 的抬高内角与外下摆角，取近内侧的局部落点，再向衣片内上移 4.7 px。标准与兼容裙形不同，因此没有把标准章的绝对坐标贴到十二套裙上。M 章和最少环纹受各套已有白裙外侧剪影裁切，保持一枚，未在远侧复制。

框以 `#BF8A4B` 平涂矩形为底，内橙面 `#F18B38`，浅框折线 `#F8D391`；内部阶梯 M 用单个 `#FFF5DE` 多边形。外侧两条短枝、下托弧的折线与一枚顶菱均以固定 0.24 px 笔完成。框宽 6.2 px、高 5.4 px，章组随该裙片下摆方向轻倾；不增加复杂密绣压过白布主面。

1×：白裙下段可读橙框与白 M，不能误认成钥匙坠。4×：章在白片内、近下摆线上方，枝纹停止在边界，远片没有凭辅助图新增章。其几何是本角色自绘标识，不取原生资产路径。

### 2.3 胸结金座红心：ms26-neck-gem

移除 top 中位于 `(71.6,61.35)` 的小方 M 组，原位置和 `rotate(-8)` 保留，红结翼、尾、R26 领白与胸褶不改。先铺 `#CA9349` 八边金座，固定 0.24 px `#F7D58B` 折线压边，再叠心形折点多边形：底红 `#A42639`、向光红 `#D94F43`、短暖亮 `#F6A16B`。没有把 M 的白阶梯放进宝石。

1×：胸中心读为金框红石，和帽/钥匙/护手/裙章的方 M 有别。4×：石面留在金座内，白领褶和红翼没有被座盖掉。石背与领结背扣不可见，只作最小金座承接，不外推构造。

## 3 固定 R27 原生对照

已打开本轮唯一 [五套全装与素体](../scoring/native-calibration.png)、[五套饰件](../scoring/native-accessories.png)；保留抽样见 [round-87.json](../../archived/rounds/sessions/round-87.json)，seed `b768eb20fffe1ebd9975600bf793c02b2226d355c54bb48d`。N1：1023351-421/1015358-421，N2：1001072-442/1018572-421，N3：1043299-421/1015358-421，N4：1001072-442/1018144-421，N5：1001072-442/1017384-430。没有重新抽样或替换五套。

另外打开 1018572-421 与 1017384-430 原 PNG，并读取原始 SVG、直接 4× 渲染为 [原生材料比较](native-material-reference-4x.png)。1018572 的叶片在短暗根后放宽亮腹，亮条停在翻面，适合校红带折返而非照抄叶形；1017384 的深红大裙以内暗窄槽支撑宽面、下褶与上片有不同深度，适合校近带宽面和远带暗面。原生两款耳饰 1001634-476/1001004-476 已逐套读其佩戴与不佩戴行，仅校小亮与暗底的面积层级；它们不是髋带或胸宝石同构物，未硬套耳环外形。没有复制任何原生路径、轮廓或纹样。

## 4 标准与十二套实际复验

[全装前1×](before-full-1x.png) · [后1×](after-full-1x.png) · [前4×](before-full-4x.png) · [后4×](after-full-4x.png)

[髋部前4×](before-hip-4x.png) · [后4×](after-hip-4x.png) · [胸石前4×](before-gem-4x.png) · [后4×](after-gem-4x.png) · [bottom 后4×](after-bottom-4x.png) · [top 后4×](after-top-4x.png)

这些图已实际打开。标准仍是左手叉腰、右指压棍、交足；新长带在画右白裙前，裙 M 在近侧白片内，石在红结心。未把 top 隔离图里所有白口可见量当作全装外露量。

[十二套前1×](compatibility-12-before-1x.png) · [十二套后1×](compatibility-12-after-1x.png)

[下身1–4 4×](compatibility-lower-01-04-4x.png) · [下身5–8 4×](compatibility-lower-05-08-4x.png) · [下身9–12 4×](compatibility-lower-09-12-4x.png)

[上身1–4 4×](compatibility-upper-01-04-4x.png) · [上身5–8 4×](compatibility-upper-05-08-4x.png) · [上身9–12 4×](compatibility-upper-09-12-4x.png)

十二格均逐格看过。1、2、4、5 的外展/错足与3、6、7的近足组，裙章均在各自白下摆内上方；8、10、12 的反向伸手与9、11的胸前握持没有被新尾带碰到。12 套宝石都留在共同胸口锚点，既有握法棍的前指仍在棍前。每套完整前后 SVG、1×及4×位于 `compatibility/native-body-N-{before,after}.*`，4×板为直接矢量栅格裁片，不是放大1×。

## 5 范围、指纹与剩余项

本轮实际改写标准树28个既有文件：标准 top/bottom、12套 top/bottom、character.svg、compatibility/manifest.json。没有派生新角色目录；交稿仍是 [r06-standard](../../../ai-workspace/workspace/mistral/r06-standard/character.svg)。冻结 R26 图包与当前树共有204个对应文件，27个图件/全装改变、177个字节相同；manifest 单独保存旧副本并更新。integration 和 source 下7文件不在冻结图包中，本次只读未写，不将其冒称为冻结哈希比对项。

保留 `costumeBody=adapters/body-dressed.svg`；adapters、素体、anatomy、hands、fingers、prop、两层发、headwear、shoes、mannequin 和原白/红/橘裙裁片都未改。12套180条 layers/anatomy 哈希与实际文件吻合，绑定、层映射、targetGeometryHash 保留。27个修改SVG均 XML 解析成功，内部 ID 无重复、引用无缺。见 [verification.json](verification.json)、[真实层栈记录](render-provenance.json)、[修改清单](change-manifest.json)。这是静态映射与出图复验，没有声明浏览器/Flash交互验收。

原有红内裙仍偏窄、底部横带过齐（ms26-red-layers / ms26-style-skirt），本轮没有完成重建；腕白褶/小红结、腰后卷腹、左猫耳、尾部毛腹及其材质、长发亮线、白袖长楔、鞋面亮片与法棍烤皮仍按 R26 队列保留。此次三个修复不等于正式分数已变更。

源：[mistral-r27-hip-ribbons.mjs](../../../tools/remake/characters/mistral-r27-hip-ribbons.mjs)、[mistral-r27-evidence.mjs](../../../tools/remake/characters/mistral-r27-evidence.mjs)。只写 Mistral 标准树、这两份角色源和 `results/R27/mistral`；未改共享 runtime/catalog、未写测试、未抽样/打分、未调用 GitNexus 或 Git，停在 R27。

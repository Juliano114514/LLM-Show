# GLM · Fashion R29（内部 89）作者交付

本轮从已发布、签评并签收的 R28 稿继续。前全装 SHA：`cee2b58cd4226f1bf863f92db6eaf908387820beef9c9147f86b1988eb7d98b8`。只使用指定 `results/archived/rounds/sessions/round-89.json` 的五套；唯一 seed 为 `1dc7dfc6a8b981db3fa2c734faa2344aaaf8908949762487`，校准图 SHA 为 `df35ef27e9856ebdd71014e36c468a10512311d8456ef3173c8760b24bdad2d1`。没有重新抽样、评分、发布或启动 R30。

## 回应条目与实际范围

本轮针对 `gl28-long-hair`、`gl28-in-hair`、`gl28-st-hair`，集中改画**观者左侧的一组前后长发**。右侧、冠发及刘海保持 R28，不宣称整项长发或黑发材质已经全部闭合；`gl28-bangs` 未在本轮处理。

| 原问题 | 本轮实改 | 图证与复验 |
| --- | --- | --- |
| 肩外发量窄，腰附近重复小卷相接，读成细结/绞束 | 将左后发的上、下重复片合为同根的两支宽松母束，长短不同，肩外主量外扩；两支间留真正透明的间隙，不用白色填出假孔。下段向不同末端渐收，旧低位小卷不再另接一道腰结。 | [后发前 1×](rear-hair-before-1x.png) / [后 1×](rear-hair-after-1x.png)，[后发左区 4×](rear-hair-after-left-detail-4x-vector.png)。先读大黑组与宽蓝灰内面，再读分开的末端。 |
| 前后长束未清楚区分肩、袖与手书的遮叠 | 后母束仍属于 `back-hair`，由原肩袖/身体遮住；左前叶仍属于 `front-hair`，可压局部袖但被原手、书和前景腕袖遮住。前叶单独松弯，不与后束尾尖绑在同一点。 | [全装前 1×](full-before-1x.png) / [后 1×](full-after-1x.png)，[全装左区 4×](full-after-left-detail-4x-vector.png)。原衣袖、指、书原文件不动，交点由真实叠层产生。 |
| 细灰亮贯长、近同强，先于宽主束阅读 | 新左组先画暗母面和宽的蓝灰受光面；细亮只作数段短流向，经过转折或被遮段不接成整根灰线，低段仅少量回光。 | [前发前 4×](front-hair-before-left-detail-4x-vector.png) / [后 4×](front-hair-after-left-detail-4x-vector.png)，检查暗根—宽中面—短次丝分级，主面不被平行丝线切碎。 |

真实语义改动只有 `back-hair`、`front-hair`，落在三个原有左组注册容器：`left-upper`、`left-low`、`front-left`。保留这些历史容器名供追踪；其本轮内部形体已是自画，**新增几何不使用原生 mask、轮廓或路径**。旧 `left-low` 的可见续段并入新连续母束，由 `left-upper` 同根延续，不再保留第二道重复卷。

新形体使用封闭多边形/折线色面、固定 1px 描线，没有新增渐变或变宽笔。主束间空隙是 SVG 未着色区域；[透明棋盘 4×](rear-hair-after-alpha-checker-4x.png) 与 [assembly-ledger.json](assembly-ledger.json) 中的实测 alpha 一并证明，不是用背景色覆盖。

## 原作、分册及真实原生

对照标准立绘可见的左肩外、书袖旁长发，以及 `drawing-study/01-hair` 的 04/05 宽束分解和 06 受光示意：依据是大松束与蓝灰翻面，不把每条线都画成亮丝。`fashion-design/face-hair.md` 2.8、2.10 要求后发先于白袖、前束再由书手遮；本轮沿用该顺序。A-Pose 背面仅作容量辅助，没有按生成背图整头加发，也没有用 A-Pose 改托脸抱书动作。

R29 固定五套为 N1 `native-body-5`、N2 `native-body-2`、N3 `native-body-7`、N4 `native-body-1`、N5 `native-body-6`。实际观看了同轮校准及配饰图；原生仅作流向、孔隙、宽面与短丝的参考，没有复制其发型形制。

- N1 `1026879-402` 后发：这是短后发，只用于确认暗大面先于稀疏短丝，不作为长松束形制依据，[1×](native-R29-n1-back-hair-1026879-402-1x.png)、[4×](native-R29-n1-back-hair-1026879-402-4x.png)。
- N2 `1026875-402 / 482` 后发与前发：后发的暗大面仅用于明暗分区；前发的连续长叶用于观察受光面和细线停止，[后发 1×](native-R29-n2-back-hair-1026875-402-1x.png)、[后发 4×](native-R29-n2-back-hair-1026875-402-4x.png)、[前发 4×](native-R29-n2-front-hair-1026875-482-4x.png)。该原生有自己的发型/束法，本轮没有借其束结替 GLM 松发。
- N4 `1014731-482` 前发：看松散组的负形和短亮停止，[1×](native-R29-n4-front-hair-1014731-482-1x.png)、[4×](native-R29-n4-front-hair-1014731-482-4x.png)。本角色黑发色与长发方向仍按自己的原作。

来源原尺寸及文件 SHA 见 [native-sources.json](native-sources.json)；原作、A-Pose、四张分解图、手册和唯一会话/校准图指纹见 [references.json](references.json)。

## 真正的装卸与每个兼容姿态

- [全装后 1×](full-after-1x.png) / [最近邻 4×](full-after-4x.png)，配合左区矢量 4×，分开检查原像素读序与向量细边。
- [12 姿态前后 1×](twelve-poses-before-after-1x.png) / [12 左发区前后矢量 4×](twelve-poses-left-before-after-4x-vector.png)：每格左 R28、右 R29。逐格看宽松间隙、肩袖遮挡、书指处停线，不能用默认姿态代替全部兼容稿。
- [卸发前 1×](hair-off-before-1x.png) / [卸发后 1×](hair-off-after-1x.png)、[卸发后 4×](hair-off-after-4x.png)：移除两个真实发槽，原狐耳/头饰、脸、衣、手书、尾仍留；标准和 12 个姿态的无发组合文本均相同。
- [卸 top/bottom、保实际前景层，修改前](top-bottom-off-actual-foreground-retained-before-1x.png) / [修改后](top-bottom-off-actual-foreground-retained-after-1x.png)：这是源图层组合的穿脱图证，保留实际 `fingers` 抱书袖/腕褶，不把其留存误称残影。
- [身体/发型诊断前](body-hair-diagnostic-before-1x.png) / [后](body-hair-diagnostic-after-1x.png)：只观察肩后发与前叶的不同位置。该诊断组合主动隐藏衣服与书，不代表改变成品持物动作。

## 保护、同步与验证

狐耳/眼罩与双铃、脸和半睑闭口、R28 两侧白袖及右白返、R27 腰尖和挂串、手书接触、原身体/关节轴、尾与黑白裙的已确认关系全部保持。兼容稿的几何、绑定、非发层、书指与衣物原文件保持原哈希；新发只沿各容器原有注册。

已同步两发层、标准全装、02 发型过程稿、03 穿衣稿、原透明度人体带衣稿及 PNG；12 兼容发层与全装同步。含原生诊断头的上装/书接口没有本轮 GLM 发组，保持原文件；常用头肩裁图、明暗底和对比图最后成品栏已同步。

[verification.json](verification.json) 的 1152 项检查全部通过，记录实际检查与保护哈希：三个左组以外的 SVG 文本相同，容器注册不变，全部 manifest 图层哈希/资源引用匹配，非发语义层受保护；标准与全部兼容的无发组合一致。历史来源审计保留，本轮自绘替换通过 `authorRevision.authoredReplacement` 明确记录，不冒充原生几何。`analysis.sha256/pathCount` 与当前全装一致。

作者工具只作生成/检查图证，通过 `node --check`；没有写测试或执行测试，不把静态结果当成正式审美评分。

- R28 前 SHA：`cee2b58cd4226f1bf863f92db6eaf908387820beef9c9147f86b1988eb7d98b8`
- R29 后 SHA：`5a24bb2c2c7072eab059b2569db96b232544af323f9c9898399581ec3df6b806`

前稿在 [before/character.svg](before/character.svg)，后稿在 [after.svg](after.svg)；[baseline.json](baseline.json) / [changed-files.json](changed-files.json) 保留前状态、涉及文件及 SHA。写入仅限 GLM 专属源和本轮证据，没有改共享 runtime、其他角色或正式签样评分发布。

## 真实余项

本轮只完成左侧可证长发组的宽松与停光，右长发、冠发密丝及齐刘海仍待检查，`gl28-bangs` 未处理。裙面材质、袖根短谷、靴帮方跟/鞋头光、尾白毛分区和圆毛量亦保持前轮；不因本轮局部改发宣称这些问题关闭。新左束是否足够自然、负形是否在各姿态中可读，仍交独立评委按 R29 固定原生与原作检视。

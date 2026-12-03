R15 Claude：基线 R14，只交 `src/top-arms.png/.svg` 与 `src/body.png/.svg`，均 140×226。本轮处理低掌体积和册拇根，着装层与独立裸素体分别绘制、分别复验；R14 新裙、R13 脸、R11 发、书封持点与交足保留。不自行评分，交回后停止。

| 实际改动区 | 着装/裸体处理 |
|---|---|
| 低手 [84,134,9,12] | 原窄尖片改为腕入口—掌根扩面—回收指端；掌根向外增加少量体积、指端落点错开，短拇折和掌内浅面分开，保持垂手动作。袖口 y≤133 不改，手下端至 y145。 |
| 册手 [54,103,5,8] | 保留 x55/56,y103/104 的书封接触位置；拇干补短转面，x57,y107 与 x56/57,y108 打开向掌心延伸的负形，改后透出原书封，不重画/搬移书。 |
| 裸体前臂/内腕 | 独立 body 在 x85–90,y116–133 补肘腕短肉面与收放；在 x53–57,y110–114 把横切暗带转为斜向短影与相邻浅面。未以宽袖当裸臂。 |

实际着装 top-arms：99 个 RGBA 像素变化（册手24、低掌75），包围盒 [54,103,39,43]；alpha 新增21、删除7。独立 body：139 个像素变化（册手/内腕34、前臂/低掌105），包围盒 [53,103,40,43]；alpha 新增20、删除7。变化全部位于上述手腕区域，独立素体其余躯干/头/胯腿足未改。两个 SVG 复栅格与各自 PNG 全幅 RGBA 差均为0；body 的旧半透明边按既有 PNG 值校正 SVG 色值编码，没有改动该处 PNG。

已看真正原生 Default、body-corpus 01/09/14 的全图1×及可见手臂整数倍：09 垂掌看腕掌收放，01/14 看屈腕、交臂和拇根短暗边，Default 看掌厚与短指。它们是原生着装样例，仅可见皮肤作依据，不把衣内/裙内当裸模真值。冻结合成源为 R10 `_review-base/assets-classic/native-review/body-corpus/{01,09,14}.png`；原件分别是「白色天使套装.gif」「白色碎花吊带牛仔套装.gif」「浅粉礼裙花朵坐姿套装.gif」。Default 按 R14 评委报告的六张原生实际层原位组合。每个来源与哈希列入自检 JSON。

[原生 Default/01/09/14 1×与4×/6×](D:/LLM-show/workplace/LLM-show-classic/results/R15/claude/native-hand-references-1x-6x.png) · [着装手层前后1×](D:/LLM-show/workplace/LLM-show-classic/results/R15/claude/evidence/top-arms-before-after-1x.png) · [册手源层16×](D:/LLM-show/workplace/LLM-show-classic/results/R15/claude/evidence/top-arms-book-before-after-16x.png) · [低掌源层16×](D:/LLM-show/workplace/LLM-show-classic/results/R15/claude/evidence/top-arms-low-before-after-16x.png)

[独立素体前后1×/3×](D:/LLM-show/workplace/LLM-show-classic/results/R15/claude/body-before-after-1x-3x.png) · [裸体册腕16×](D:/LLM-show/workplace/LLM-show-classic/results/R15/claude/evidence/body-book-before-after-16x.png) · [裸体低掌16×](D:/LLM-show/workplace/LLM-show-classic/results/R15/claude/evidence/body-low-before-after-16x.png)

R15 seed `classic-R15-99bea5370229b955d38eaa09`，正式选取 `calibratedNativeCases`，N3 是复校后的绿花 prop19，未误用原抽 prop1。作者诊断以现行 `resolveIterationLayers` 实装 R14 冻结角色，仅替入新 top-arms；独立 body 不混充上装，也不当作混搭里另加的一层。场景全部保留原始人物与道具坐标。中性灰图排除 background/aura/back/effect，只用于作者离线核对；正式浏览器图与评分由协调员/固定评委签发。

| 场景实际槽位 | 本轮可见改动与边界 |
|---|---|
| M1 仅 own legs；hair19/top10/bottom14/face17/帽15/邮差包3 | 未选择 own top/body；整幅前后0差。原生 bottom14 的 z29 腰上下文、z40 裙片配 own legs30，不能由本例验证新手。 |
| M2 own top+bottom；hair16/face13/帽14/原牛仔 legs18/旁立电吉他16 | 新 top-arms85 可见全部99点；bottom40仍是 R14 新裙，z31 原生 lower18 接口补层沿用现行装配，不重画支持层。电吉他为旁立，不要求低掌握柄。 |
| M3 仅 own top；hair3/face4/猫耳12/完整 lower12/绿花19 | 新 top-arms 可见88点（册手24、低掌64）；腰花遮住低掌11个改点。腰花固定挂戴，不转成手持物。 |
| F1 全套自有；whole-face17换入并复原 | 着装可见全部99点；只有 top-arms85采用本轮新源，其余沿 R14。face17复原后的整幅 RGBA 与 F1-after 完全相同。 |
| 旧 R14 M2，prop3 100%/45%/隐藏 | 100%原包遮住全部75个低掌改点，画面只见册手24点；45%和隐藏均能见到99点。三态包坐标固定，非prop层不变，不把隐藏诊断当原装可见证据。 |

[本轮三套真原生1×/2×](D:/LLM-show/workplace/LLM-show-classic/results/R15/claude/current-native-cases-1x-2x.png) · [本轮 M1–3/F1 前后1×与后图2×](D:/LLM-show/workplace/LLM-show-classic/results/R15/claude/current-cases-1x-2x.png) · [着装场景前后1×/4×](D:/LLM-show/workplace/LLM-show-classic/results/R15/claude/before-after.png) · [旧 R14 M2包原位三态1×/6×](D:/LLM-show/workplace/LLM-show-classic/results/R15/claude/R14-M2-prop-three-states-1x-6x.png) · [F1脸17三态1×](D:/LLM-show/workplace/LLM-show-classic/results/R15/claude/face17-three-states-1x.png)

本轮另附作者混搭侧真实隐腿诊断：M1 卸 own legs30及其依赖的原生 bottom14 z29；M2 卸 native legs18 z30及依赖该腿的 own-bottom z31 接口补层，保 own-bottom z40。未把它描述成只隐藏一张腿 PNG；这一离线图仅是混搭侧，正式双侧原生 lower 拆分/隐腿证据仍由协调员拍摄。

[混搭侧真实隐腿1×/2×](D:/LLM-show/workplace/LLM-show-classic/results/R15/claude/current-leg-diagnostic-1x-2x.png) · [真实层序/源路径/隐腿卸层清单](D:/LLM-show/workplace/LLM-show-classic/results/R15/claude/author-layer-evidence.json) · [像素复验及全部自检指纹](D:/LLM-show/workplace/LLM-show-classic/results/R15/claude/author-verification.json)

文件 SHA-256：

| 文件 | SHA-256 |
|---|---|
| top-arms.png | 4c5d4127dfebc4572c5c434e9dcde9bb4f600c6ae1c3eea8ed439f85bfca51d2 |
| top-arms.svg | ad60400ff5ffa6cdc2b9427aa3608fc2c232aa32357964636f8f87787968144b |
| body.png | 48e32b4cc0772200ed9eea8c42c5e97ad63d974746737fd2b8240e71a0ed9f6f |
| body.svg | 95488bb8a6449cbad5c935a04eda557db045faa174772997f887f9142dade925 |

收件 `author-review-receipt.json` 保持 `d301d71e0564d5aea592b7bc3119db1b4453d3f08d64f5ce42f07e6f03932ade`；未改。未写合成 top/hair/character，未改原生、共享、回执及其他轮次；未写测试代码、未跑构建、未评分。

余项：新掌的指间细分仍受小图尺寸限制，不能据作者像素差认定人体扣项已消除；裸前臂更上段肉面仍简。R13矩形眼白/竖瞳斜睑、长橙发次束密度、黑侧披/多级细蕾衬仍保留原状。R07花束专用兼容袖/前指群本轮未改未抽，不把新主袖手改动外推到该变体或所有未抽组合。只交本轮，停止，不开启 R16。

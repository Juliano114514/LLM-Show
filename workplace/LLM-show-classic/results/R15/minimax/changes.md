# MiniMax R15：胸肩、双袖与粉里长片

最后一轮只修改真实R14冻结的 `top-body`、`top-arms`，提交两层同名PNG/SVG，均140×226。完成主项衣料体积，没有扩展到发层，也没有改回执、共享资产、原生素材或其他角色；不自评分，不开始下一轮。

R14完整独评SHA-256 `166d43ef0bb204f8d0593bae7cbb8a7826bab1e0b2589ced8eb1d00cadfe90a3`、源图路径勘误SHA-256 `80ba63a453d2ac09ae80946d4af28de29f415af64896cadd0856fa8808169d93` 及R10人评已读。勘误只修正原生帽源图路径，没有把帽冠完成当作衣面完成。

## 实际绘制

所有坐标均为140×226原画像素。`top-body` 改706像素，包围盒 `[41,94,54,75]`；`top-arms` 改500像素，包围盒 `[36,84,68,37]`。共1206个层内像素变化。只重画原不透明布面，alpha变化均0；颈肤、手部、轮廓位置、袖口开口与衣片边界未移动。没有靠全图锐化或缩放制造清晰度，新增绘制为整数像素色簇与路径。

胸前 `[60,101,15,26]` 从领肩下的浅主面转入压褶暗谷，胸下短折与腰侧向下斜收的受力线相连；不再只是几处孤立亮点。左右领襟 `[54,94,7,32]` / `[75,94,7,32]` 分出贴身阴面、翻回窄亮边与长短不同的返折。图左袖 `[36,84,24,22]` 的亮主面沿腕到肩走，下侧暗面有连续副折；图右弯袖 `[77,93,27,29]` 的亮面随肩—肘—腕折向，下侧闭合成肘部暗面，并以短次褶收束。袖口原有的深腔和腕锚保留。

两侧长片 `[39,129,17,41]` / `[81,129,18,42]` 区分乳白外布与粉色内衬：外布是较宽、较哑的浅面，粉里以连贯压暗谷、转面与短反光表示厚度。原本白/粉分区仍在，内衬细折不是把整片改成等宽亮条；可见受力线朝原来的上方缝根回收。

![衣身左R14右R15，1×](D:/LLM-show/workplace/LLM-show-classic/results/R15/minimax/evidence/top-body-before-after-1x.png)

![衣身左R14右R15，6×最近邻](D:/LLM-show/workplace/LLM-show-classic/results/R15/minimax/evidence/top-body-before-after-6x.png)

![袖层左R14右R15，1×](D:/LLM-show/workplace/LLM-show-classic/results/R15/minimax/evidence/top-arms-before-after-1x.png)

![袖层左R14右R15，6×最近邻](D:/LLM-show/workplace/LLM-show-classic/results/R15/minimax/evidence/top-arms-before-after-6x.png)

## 真实原生材质参照

实际查看R10冻结库 `native-review/top-12.png` 斜肩玫瑰长袖，参照肩腋/弯袖拉压与短压褶，原件谱系 `qq-show-classic/top/斜肩玫瑰长袖.gif`；`native-review/top-18.png` 工装夹克叠穿，参照外布、翻衬暗腔和厚折边，原件谱系 `qq-show-classic/top/工装夹克叠穿.gif`。实际使用的是具有原件谱系的冻结PNG；没有移植玫瑰花纹、卡其色、口袋或其姿态。源PNG完整路径和SHA在 `case-checks.json/nativeMaterialSources`。

以下四列是R14本人衣层、R15本人衣层、原生12、原生18，统一裁原画 `[20,75,95,98]`，每列同倍率。原生样例的动作、款式不同，只校准可比的布面与折返，不能据袖宽推断裸臂宽。

![原生和本人衣料1×](D:/LLM-show/workplace/LLM-show-classic/results/R15/minimax/evidence/native-and-own-cloth-1x.png)

![原生和本人衣料4×最近邻](D:/LLM-show/workplace/LLM-show-classic/results/R15/minimax/evidence/native-and-own-cloth-4x.png)

## 当前实际叠层与复验

按R15正式方案、seed `classic-R15-99bea5370229b955d38eaa09`，使用正式 `resolveIterationLayers` 解析，再仅换入当前两件候选PNG。没有自造case专用衣片。完整实层保存在 `case-layers.json`，以下差异是正常合成后可见像素，不等同于层内1206像素。

| 场景 | 实际保留、观察和差异 |
|---|---|
| M1 | 只换本人的legs；原生hair19/top10/bottom14、肩背邮差包3保留。本轮没改legs，前后差异0。lower14腰上下文z29、本人腿z30、原生bottom14 z40依正式解析加载；包带原位，不要求手持。 |
| M2 | 本人的top+bottom，原生hair16、牛仔腿18与足旁站琴16。有效层含z22支持肤、z30原生腿18、z31随bottom的lower18派生接口、z40本人bottom、z50衣身、z57.5袖。995像素可见改动，框 `[36,84,68,84]`；未把站琴改成握持，腰裙/腿与粉里邻层顺序保持。 |
| M3 | 只换本人的top，保原生hair3和完整lower12。腰前绿花prop19原挂点、垂带和层序保留；972像素可见改动，框 `[36,84,68,85]`。可见衣面从肩袖连到腰侧，未挪花饰遮接缝。 |
| F1 | 自己整套实层，1030像素可见改动，框 `[36,84,68,85]`。R14帽、R09脸、R11卷、R10格裙、R13鞋及指向/托贝壳手保持。 |
| F1切原生face17 / 恢复 | 整脸与表情换入，衣改动仍1030像素；恢复本人标准表情后与本轮F1差异0。没有双脸、颌颈错层。 |

正常1×图依次M1、M2、M3、F1、F1-face17，每组左前右后；另存逐例原装和同条件仅隐藏effect前后。已实际看过正常1×整组及F1/M3衣料整数倍率局部。

![R15当前案例前后1×](D:/LLM-show/workplace/LLM-show-classic/results/R15/minimax/evidence/cases-before-after-1x.png)

![F1衣料与手/腰裙邻层，左R14右R15，5×](D:/LLM-show/workplace/LLM-show-classic/results/R15/minimax/evidence/F1-cloth-5x.png)

![M3衣料与绿花腰挂点，左R14右R15，5×](D:/LLM-show/workplace/LLM-show-classic/results/R15/minimax/evidence/M3-cloth-5x.png)

局部5×只对称隐藏背景/aura/back/effect，保留发、脸、prop、衣裙和腿；没有用卸饰物或隐藏邻层的画面替代原装检查。作者合成诊断不替代协调者/独立评委的浏览器正式取证与评分。

## M1/M2同坐标双侧真隐腿

使用解析器的 `excludeSlots:['legs']` 重解，而非只过滤一张腿PNG。每图上排纯原生、下排AI，左原装、右同坐标真隐腿；prop与其他非依赖层固定。`hidden-leg-layers.json` 记录四套实际层及依赖变化。

M1：AI侧卸本人legs30及随该腿的原生bottom14腰上下文z29；纯原生侧整件lower14拆为可见bottom14。隐藏后没有本人旧交足或粉鞋留在其他槽。原生肩背包3与上衣保持。本轮衣候选未选入，隐藏前后候选对照均0像素。

M2：AI侧卸原生legs18及依赖该腿的bottom槽z31 lower18接口；纯原生侧完整lower18改为可见bottom18。真实隐藏后支持肤未露出旧腿，长粉里片仍作为衣片保留，琴16原坐标不动。本轮衣改动在隐藏腿后仍为995像素。此诊断有依赖层/原生拆层变化，不能称除legs以外所有层逐字节相同，也不拿隐腿后的空白当原装腰缝。

![M1纯原生/AI双侧原装与真隐腿1×](D:/LLM-show/workplace/LLM-show-classic/results/R15/minimax/evidence/M1-native-ai-full-hidden-legs-1x.png)

![M2纯原生/AI双侧原装与真隐腿1×](D:/LLM-show/workplace/LLM-show-classic/results/R15/minimax/evidence/M2-native-ai-full-hidden-legs-1x.png)

另存两例同坐标4×细图（只额外对称隐藏effect）；当前腿接口未据槽名自动宣称无缝。旧R14 F1按旧seed `classic-R14-df4116e0fa45c58666cbba6e` 单列回归，前后1030像素变化，改后与本轮F1相同（同一本人预设）；这是重复全套配置的保护性回放，不是新增随机案例或额外评分。

![旧R14 F1回归前后1×](D:/LLM-show/workplace/LLM-show-classic/results/R15/minimax/evidence/R14-F1-regression-before-after-1x.png)

## 自检、保护与交付边界

仅4件140×226运行层输出：`top-body.png/svg`、`top-arms.png/svg`。没有输出合成top/hair/character。PNG/SVG复渲染不透明像素不一致0、alpha不一致0；全RGBA分别有56/48个保留源图半透明边RGB量化差异，不能称全RGBA逐字节一致。本轮新增绘制全在原不透明像素，旧半透明衣缘没有借此全局修正。

R14帽SHA `2b926d432de7916822735e23a5a915e14ff5ec162a2244b8088f499e096d8509`、R09脸SHA `e62cd7c84b9d362b14119b8634eebd26e1e8cda57d76e05050c918b74a747e08`、R13腿鞋SHA `0801e71ec4b771eedd74065f415fd521eb5f30cf198d75dde9b7582861cf2d59` 保持输入值；hair-front/back、曲格裙、skin-no-head、prop/prop-hand的SHA记在 `case-checks.json`。skin-no-head y≥145非透明像素仍0；没有把旧腿画回支持肤。独立body未改，故未提交body.png。

四件输出SHA见 `sha256.json`；重画来源、坐标和alpha统计见 `layer-checks.json`；原始作者重画与实际叠层脚本保留，可复算。不修改回执或已签评分。

## 真实余项

本轮胸肩/双袖/粉里体积已重画，但其他零碎衣边的旧柔缘仍保留，裙细织纹没有新增，不能称全衣精修完成。未改发层：帽下根侧卷短次束和两个粉垂饰 `[53,80,7,10]` / `[82,75,7,14]` 的旧软边仍在。袜鞋上口 `[35,180,14,12]` / `[57,187,14,13]` 的淡过渡未改，R13鞋面谷峰与厚底保持。裸模近肘前臂均细、后足踝跟弓前掌窄钩/短肤影、胶片窗/腰设备刻线仍未解。未新增动效、未抽混搭、历史花束或only-legs全池结论。交回即停止写入，不开启R16。

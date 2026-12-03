# Qwen Classic R15：肩后上段发袖暗谷与错长回卷

作者 `/root/qwen`，基线为 R14 冻结源。完整签收 R14 独评六分、全部 feedback/retest/unresolved 和 R10 人评后，按本轮授权处理肩后上段 P1，同时细化该处侧后小卷。仅交回 **hair-back、top-body 的140×226 PNG/SVG**；不写合成 hair/top/character，不改原生/共享及收件，不评分。最后一轮交稿后停止，不开启 R16。

## 真源和目标

- 实际查看 `native-hair-3`：小卷的回折暗谷、凸弧窄峰和结束后较暗的细梢；`native-hair-11`：交叠暗节与不同长度的断续高光，采用前后遮压节奏，保留 Qwen 原卷发形状和侧辫。
- 实际查看 `native-top-18` 的腔口压影及布片侧面；袖片采用较平的蓝灰中间色，发侧采用弯曲短峰，避免相邻材料读成同一亮带。
- 对照同版 standard 与 A-Pose，核肩后发从上方落下、袖片在前的层序；被遮内部接缝仍按推定说明。

![肩后各真实源层12×，原生hair3/11及top18的1×/最近邻3×](evidence/upper-interface-and-native-sources.png)

![标准立绘查源预览](evidence/standard-source-preview.jpg)

![同版A-Pose查源预览](evidence/a-pose-source-preview.png)

## 实际改动

合计 **117 个不透明像素**，两层 alpha 改动均 **0**；外轮廓和原尺寸未变。全部坐标、来源和保护哈希见 [artifact-checks.json](artifact-checks.json)。

- **hair-back：101 像素，半开框 [89,98,103,122)**。在旧 P1 `[91,99,8,11]` 附近重排发侧回折谷：靠袖的内侧压暗、短中间色桥接凸面，上方小卷提早回勾收峰；下一小卷位置偏外、长度较长并反向回返，末端以暗节和较短细梢结束。两处峰宽随弧变化，原通长亮面分成有转折终止的前后小束。
- **top-body：16 像素，半开框 [87,102,91,110)**。袖片接发侧采用单像素短压边，内邻接一列蓝灰色桥，向 R14 下段接触影接续；没有增加描边宽度或移动袖裁片。

R14 top-body **y≥110 全部像素保持完全相同**，因此已验左右内返面/腔厚/错长短褶均保留。R13 face、R12 bottom、R11襟腰、R10 crown/front hair、侧辫/帽坠、手/扇/包、身体和历史花束三层都没有写入。

## 1×、整数倍及回归

从左到右：R14 own、R15 own、face17 静态替入、own 静态恢复、本轮M1、M2、M3。三套作者混搭按本轮 calibration actualLayers 与冻结 nativeSelection 核对，只额外隐藏 effect，保留原生其它场景层与原位道具。

![1×全套、face17替换恢复与本轮三套](evidence/before-after-cases-1x.png)

![发袖/后发8×与M2/M3袖边6×前后](evidence/upper-curls-before-after-8x.png)

旧 R14 **F1、M2 actualLayers** 各自回放，只将实际选中的本轮新源替入并隐藏 effect。旧 F1 上段发袖已能分成暗谷与前袖边；旧 M2 原生 hair16 保留，仅能核 top-body 袖侧压边，不将 own hair-back 的收益迁入该例。

![旧R14 F1/M2同坐标1×及8×回归](evidence/old-r14-f1-m2-regression.png)

## 本轮选层、隐腿及道具功能

- **M1**：只 own legs；保 native hair19/top10/face17/headwear15/prop3。原生 lower14 完整源在混搭时拆为真实 visible bottom14，另保依赖 own legs 的原生 z29 waist-context14；own腿 z30。邮差包3肩带从图左肩跨胸到右腰包，原坐标 z100，不要求低掌持包。本例没有新发、衣。
- **M2**：只 own top+bottom；保 native hair16/face13/headwear14、原位 legs18 深牛仔裤/鞋和左足旁直立电吉他16。完整 lower18 改为真实 visible legs18 z30，加既有 lower18 接口补片 z31，归 own bottom 的 AI 派生接口责任，不能算纯原生100；own bottom z40，top-body z50/top-arms z85。本轮 own发未选，只有袖侧16像素可在本例生效。琴底邻地面，手无需持奏。
- **M3**：只 own top；保 native hair3/face4/headwear12、完整 lower12 与绿花腰饰19。绿花源框 `[68,121,21,42]` 原位 z100，在混搭里贴 own 白襟下缘/腰束前侧，细链向裤腰下垂；不是花束托握。未移动花或添手，原生红上衣自带肩包随 top8 卸下，不强令 own衣复制。
- **F1**：基线全套只替换两项真实新层；face17 整脸/表情静态替入后，own 恢复像素与换前一致。正式浏览器真实三态由固定评委完成，作者静态图不代签证。

![真实原生道具1×及M3腰部挂点4×](evidence/native-props-and-m3-waist.png)

按固定同坐标给 M1/M2 原生、混搭双方的全腿/隐腿诊断：

- M1 混搭隐藏 **AI legs30 + 依赖的原生 bottom 槽 z29 waist-context14**；原生侧完整 lower14 改为 visible bottom14。
- M2 混搭隐藏 **native legs18 z30 + own bottom 依赖的 generated lower18 patch z31**；原生侧完整 lower18 改为 visible bottom18。不能仅按 slot 名称保留依赖补片，或声称其余所有层字节相同。
- 其余非依赖层和道具原位保留；这些是真实素材逐层移除的作者静态诊断，正式浏览器取证与裁定仍由固定评委执行。

![M1/M2原生与混搭双方全腿/隐腿1×与腰口3×](evidence/paired-m1-m2-full-hidden-1x-3x.png)

## 自检

- `src` 只有 `hair-back.png/svg`、`top-body.png/svg`，全部140×226；SVG是像素run路径，无嵌入位图。
- 两份 SVG 均由 **PyMuPDF 1.27.2.3，graphics AA=0，140×226** 实际栅格化，分别与 PNG 比较：**全 RGBA 差异0像素，alpha差异0**。渲染图保留在 evidence。
- R14 所有基线源哈希仍与改前记录一致；本轮 `author-review-receipt.json` 前后哈希一致。精确值及两源SHA在 artifact-checks.json。
- 未写测试代码、未构建或评分；仅有作者素材绘制、装配、像素/格式与保护范围核对。未改其它角色、共享装配、原生池或上一轮文件。

## 剩余及证据边界

- 本轮上段暗谷/袖边与两处小卷为局部实修，P1是否关闭交固定评委实际1×判定。其它侧后多级卷数量和下段少量平行峰仍未全部解决。
- 原作更多前结/外袖整体裁片层数仍简；本轮选择小卷，未以局部发影代前结修复。R14 已认可的衣料改善和 R13 嘴角继续保护，不回列为未修。
- 近肘肌腹短、扇腕掌根紧、后踝足背等宽影、圆鼓包仍方小袋，均未处理；身体姿势与接触保持。
- M1/M2/M3都不选 own hair，新后发改善只适用于 F1/旧F1回归；动效、未抽组合及历史花束本轮无新增完整正式复验。被发袖遮住的肩内接缝未知。

交回即冻结作者输入并停止，等固定 `/root/judge`；不自评，不开启 R16。

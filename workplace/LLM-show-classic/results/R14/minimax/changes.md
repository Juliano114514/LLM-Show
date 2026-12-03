# MiniMax R14：浅粉帽冠与折边

本轮以真实 R13 冻结层为基线，只提交 `src/headwear.png` 与同名 SVG，均140×226。选择在原尺寸可见、且本轮M1/M2均实际装入的帽冠余项：重画布面折返与帽沿厚度，整理其原有侧花。没有替换脸、发、衣、裙、手、腿鞋或共享资产，也未改收件文件；未自评分。

已读R13完整独评、全部6条反馈、措辞勘误及R10人评。独评SHA-256为 `77286aa2dfaf429711739000955f36377e9b330f1ebf66e96a02cb86eb655c64`；勘误为 `fbc2e1c2a02daf88066f25ce5851301f9016781adf31b6f98b8527c7817ce208`。R13的4/5/14配件功能与R08历史吉他证据归属依勘误理解；本轮另用R14冻结方案，未沿用旧抽样。

## 改动部位及前后

源 `R13/minimax/src/headwear.png` SHA-256：`cd5c68842eacd84c9d95eec0f5f707066631633cab5ca83c141028432abffe03`。

原尺寸改动包围盒 `[45,33,48,28]`，598像素。帽冠 `(58,39)→(69,35)→(80,37)` 保留浅粉米色的宽哑光面，亮脊改成几段沿弧收窄的像素簇；中部 `(57,44)→(69,40)→(84,43)` 为回返压面，右侧 `(83,39)→(86,44)` 短褶向下沿收束。折带 `(55,47)→(68,44)→(85,46)` 亮顶与 `(54,51)→(66,47)`、`(68,47)→(91,48)` 下沿暗腔分开，明暗取自帽体折向。侧花 `[46,53,8,7]` 保留原位置与小花瓣识别，以短亮瓣/折心/暗根区分层次。没有增加悬挂物。

帽层原有的81个半透明像素在其本来位置按具体边界落为实色阶梯或透明留白；alpha≥128的轮廓集合逐像素未变。处理对象仅此帽层，未整图缩小、泛化锐化或模糊；下方发束与两侧发层粉垂饰未处理。图中左右均为相同坐标、相同倍率。

![帽层左R13右R14，1×](D:/LLM-show/workplace/LLM-show-classic/results/R14/minimax/evidence/headwear-before-after-1x.png)

![帽层左R13右R14，8×最近邻](D:/LLM-show/workplace/LLM-show-classic/results/R14/minimax/evidence/headwear-before-after-8x.png)

## 真实材质来源

已核原作 `standard.jpg` 的浅粉布帽/左侧花及帽下压发关系。真实原生主参照为冻结库 `native-headwear-5` 白玉兰贝雷帽（原源 `qq-show-classic/headwear/白玉兰贝雷帽.gif`），看帽面回返、窄亮峰与厚下沿；`native-headwear-16` 白色爱心贝雷帽（原源 `qq-show-classic/headwear/白色爱心贝雷帽.gif`），看浅色布面与分段下压折。也看了headwear10/15，未移植蓝帽色或硬亮面。没有复制其图样、花朵或整块轮廓。

参照实际PNG SHA-256：headwear5 `a181bf68636463adf8e58985f89f94c29daa9cdd4c8372765822c4214c4bf995`，headwear16 `0db3dabb563d8033faee95574a97c91d81f5acc8cc4f85e44fbcd64eadf198b7`。完整路径写入 `case-checks.json`。以下四列均裁原画同一框 `[35,20,70,58]`：R13本人、R14本人、原生5、原生16；不以改变各列大小制造锐度对比。

![帽材质同倍率1×](D:/LLM-show/workplace/LLM-show-classic/results/R14/minimax/evidence/native-and-own-caps-1x.png)

![帽材质同倍率4×最近邻](D:/LLM-show/workplace/LLM-show-classic/results/R14/minimax/evidence/native-and-own-caps-4x.png)

## 当前有效层与兼容观察

按R14固定 `formal-sampling.json`、seed `classic-R14-df4116e0fa45c58666cbba6e` 和正式 `resolveIterationLayers` 解析，候选替换只作用于实际已选本人的headwear层；没有场景专用稿或移动原生物件。`case-layers.json` 保留完整顺序，`case-checks.json` 记录可见像素差及受保护输入SHA。

| 场景 | 实层与前后差异 |
|---|---|
| M1 | 只本人的headwear，配原生hair20、top20、整下9和独立悬浮黄晶prop17。508像素可见变化，框仍为 `[45,33,48,28]`；冠沿压住原生发顶，未要求手握黄晶。 |
| M2 | 本人的face/headwear/top/legs，保hair16、bottom8及斜背包prop3。597像素可见变化；原生bottom8腰上下文+本人的legs+原生bottom8可见裙依正式解析保留；包带/袋体原位，帽下颊耳与发根没有新增空隙或重复脸。 |
| M3 | 本人的face+legs，保hair13、top4附属胸前包带、bottom6和地面运动包prop15。未选本人headwear，前后差异0；未把运动包改成手持。 |
| F1 | 本人完整有效层，596像素可见变化。源层598像素与可见差异不同来自本来遮压/合成，不能直接当全图改变像素数。 |
| F1切face9 / 恢复 | 原生face9整脸与表情换入后仍596像素变化；恢复本人脸后与本轮F1差异0。帽/耳颊/颌颈层顺序保持。 |

正常1×图依次为M1、M2、M3、F1、F1-face9，每组左前右后。已实际看过此整组和M1/M2/F1整数倍率局部。

![R14正式有效层前后1×](D:/LLM-show/workplace/LLM-show-classic/results/R14/minimax/evidence/cases-before-after-1x.png)

![M1原生hair20压帽前后8×](D:/LLM-show/workplace/LLM-show-classic/results/R14/minimax/evidence/M1-cap-8x.png)

![M2原生hair16压帽前后8×](D:/LLM-show/workplace/LLM-show-classic/results/R14/minimax/evidence/M2-cap-8x.png)

![F1脸/卷发邻层前后8×](D:/LLM-show/workplace/LLM-show-classic/results/R14/minimax/evidence/F1-cap-8x.png)

上述局部图只对称隐藏背景/aura/back/effect，保留实际hair、脸、帽、衣和prop；原装完整图、仅隐藏effect图也均单独保存。只作为作者静态诊断，不代替独立评委正式取证或裁分。

## 资产自检与保护

两件输出PNG/SVG均140×226；SVG使用整数像素路径，复渲染全RGBA、不透明像素和alpha不一致均0。源/输出及变化统计见 `layer-checks.json`，输出文件hash见 `sha256.json`。实际提交没有top/hair/character合成层。

R09脸SHA `e62cd7c84b9d362b14119b8634eebd26e1e8cda57d76e05050c918b74a747e08`、R13腿鞋SHA `0801e71ec4b771eedd74065f415fd521eb5f30cf198d75dde9b7582861cf2d59` 均保留；R11 hair-front/back、R10曲格裙、R12 top-body/top-arms和skin-no-head输入SHA均记录且未替换，未改指向手与托贝壳手。skin-no-head的y≥145仍无非透明像素，未恢复top旧腿。未改裸素体，未提交body.png。

`headwear.png` SHA-256：`2b926d432de7916822735e23a5a915e14ff5ec162a2244b8088f499e096d8509`。

`headwear.svg` SHA-256：`40b0b22907b1c3d1a51c7acbd894459179e3ccb524639b6ed795860d33fc0850`。

## 剩余

本轮只完成帽冠和其自身侧花，发层粉垂饰 `[53,80,7,10]` / `[82,75,7,14]` 的旧柔缘仍在；橙发帽下根侧卷仍有宽转面、短次束细丝不足。胸袖宽面、粉里侧背长片的次折/翻衬与格裙细织纹仍简。裸模近肘前臂均细、后踝到跟弓前掌窄钩/短肤影未修，胶片小窗和腰设备刻线未补。鞋袜上口的旧淡边仍保留，R13新鞋料保持；当前M2/M3实际装有这双旧轮已修鞋，但本轮没有重画鞋或以此声称全池兼容。动效、未抽组合及历史花束接触未审。交回后停止写入，不开始R15。

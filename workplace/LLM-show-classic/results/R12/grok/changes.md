# Grok Classic R12 — 错高荷叶下摆与内暗腔

作者 `/root/grok`。按本轮明确授权，选择衣裙多级荷叶结构余项；唯一制作输入为 **R11/grok/src**。仅交 `src/bottom.png/.svg`，140×226。原收件 `author-review-receipt.json` 保留未改；不自行评分。

## 实际改动

- **图左下摆 `(30–55,184–207)`**：将原一片较厚收边分成上层外片、下露红衬和两级更低的黑绒翻层。每层分别画受光唇、转面和下面的压叠暗腔；层梢错高，短垂褶在不同位置打断长弧，避免三条等宽平行描线。
- **图右下摆 `(87–119,194–214)`**：保留R10红衬主谷，在其下方重排三级翻层的前后顺序，短红里唇露在上层黑片下面；中/下层以不等距垂褶与短凸面区分厚薄。原绒黑、酒红、铜色相保持。
- 实改726像素；其中43个为原透明处新增下摆轮廓台阶，原不透明像素没有删除。新增点限制在旧裙边一像素邻域，未无界扩大裙体。**本轮不声称alpha/轮廓不变。**
- 保留R10有效红衬矩形 `(88–112,180–193)`：重新解码比较差异0。184以上的裙腰、提裙点、开衩上沿全保留；铜饰像素另作保护。其他图层未写入。

## 实际原生及同版依据

本轮实际打开标准立绘与下列原生1×、最近邻4×：

1. **native-bottom-11《落日蛋糕短裙》**：参考逐级错高裙片、翻唇上亮/下暗、压叠深度和不同长度的垂褶，不照搬其亮暖配色。

   ![bottom11原生1x](evidence/native-bottom-11-1x.png)

   [原生4×](evidence/native-bottom-11-4x.png)

2. **native-bottom-14《美式复古黑色短裙》**：参考深色布片的外翻薄边、窄亮峰、内折压影和边缘台阶；黑绒保持自身柔暗反光。

   ![bottom14原生1x](evidence/native-bottom-14-1x.png)

   [原生4×](evidence/native-bottom-14-4x.png)

源路径、SHA及实际查看倍率见 `native-comparators.json`。原生、共享装配器均未改。

## R12最终校准选位

使用 **formal-sampling.json 的 calibratedNativeCases**，没有用早先未校准的nativeCases替代：

- **M1**：只headwear；保留hair19、top18、包3及N1其余原件。本次bottom不在该例替入槽，不把新裙改善计作M1变化。
- **M2**：face+headwear+top；保留hair10、完整lower17、粉包2。top-body/top-arms/face均未写入，本次裙层也不替入M2。
- **M3**：top+bottom；保留Bob4、face16、legs16及随身听13佩戴/垂挂关系。实际查看腿16/随身听13的真源1×：新增43枚裙边像素与两份原件不透明区交集均0；腿槽及支持依赖未改，裙腰和上端接口也未改。
- **F1指定face11**：本作者未改脸和发际，未自行执行该原生整脸切换；由协调者/固定评委按最终页面换入/恢复核验。

以上是实际源层/坐标保护检查，不代替正式M1–M3/F1浏览器取证、隐effect和隐腿诊断。计划SHA、最终校准ID及实际替换槽记录在 `verification.json`。

## 前后图

全身1×改前：![R11全身](evidence/before-character-1x.png)

全身1×改后：![R12全身](evidence/after-character-1x.png)

裙层1×改前：![R11裙层](evidence/before-bottom-1x.png)

裙层1×改后：![R12裙层](evidence/after-bottom-1x.png)

下摆6×，左改前、右改后：![下摆前后](evidence/hem-comparison-6x.png)

[全身改前4×](evidence/before-character-4x.png) · [全身改后4×](evidence/after-character-4x.png)

## 实际检查与保护

- 已实际打开全身1×、4×和裙摆6×，核对多层外片、薄厚唇、暗腔及垂褶；没有根据改动像素数量自评。
- SVG已实际栅格化，与同名PNG的原始RGBA逐像素一致，差异0；两者140×226。变化框 `[30,184]–[119,214]` 外差异0。
- R10红衬锁定区差异0；裙腰/提裙挂点/上端和原开衩上沿差异0。R10胸腰top-body、R11细卷hair-back、前发、脸、斧手top-arms、腿及道具保持R11源文件。
- 作者全套仅替换bottom；实际层序：back → hair-back → legs → bottom → top-body → face → hair-front → prop → top-arms → headwear。改前合成SHA `1eb5adbd78a9fa894ea128f36c2cc3499d6cfd5ee704608161856d8a7bc9e2b9` 与R11冻结character完全一致。
- `verification.json`包含源/产物SHA、逐点改动、43新增点、红衬保护区比对、腿16/随身听13真源坐标与交集、最终校准计划SHA。`author-flounce-layers.mjs`为本轮复现脚本。

## 剩余逐条

1. 本次实画两侧下摆叠层，是否足够恢复原作多级外片与内衬层数仍由固定评委对同版标准/A-Pose判断，不以内部三段即宣布CR4完成。
2. 高双尾宽连棕面/长峰和层内细丝不足，本轮未改；保留R11轻次卷负形和错梢。
3. 眼睑/口角比例、前臂肌腹、提裙掌根、拇指根及肘内横影未改；本轮未改身体/手势。
4. 正式M3 legs16+随身听13及F1 face11切换仍待本轮真实装配复验；历史花束/其它拆腿和未抽组合、动效未新审。

交稿后停止写入，未打分、未启动R13，等待固定评委。

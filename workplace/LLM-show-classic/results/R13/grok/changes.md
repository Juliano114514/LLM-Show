# Grok Classic R13 — 眼开合与笑口比例微调

作者 `/root/grok`。按本轮明确授权，从 **R12/grok/src/face** 微调同版标准要求的眼睑/笑口比例。仅交 `src/face.png/.svg`，140×226；现有 `author-review-receipt.json`保留未改，不自行评分。

## 实改与保护

- 变化共27像素，框 `[59,71]–[78,82]`。上睑内侧小范围向下收一阶，清理较低的灰边，蓝色虹膜主体、原高光和眼角位置保持；没有照搬原生眼影/眉眼。
- 开口笑的左右端点向内收一像素，唇边随新口角收束。保留深色口腔和粉色内面，仍为蓝瞳/开口笑，不改成闭嘴或套原生口型。
- 皮肤外廓、发际/耳颊/下颌到颈的接口、鼻与眉锚点、脸的整体光向均未改。alpha变化0，原外缘颜色变化0。
- R12多级裙、R11卷梢、胸腰、斧手、身体、腿槽、铜饰和其他图层均保持R12原件。

## 实际参照

本轮实际查看同版标准面部局部、两款原生1×与最近邻10×。标准用于神态/眼口比例；原生仅用于像素色簇、开合和锚点的尺度校准，未移植妆面。

- **native-face-13《蓝瞳腮红侧眼》**：看原生上/下睑边与蓝瞳高光的短色簇，脸廓及五官锚点相接方式。

  ![face13原生1x](evidence/native-face-13-1x.png)

  [原生10×](evidence/native-face-13-10x.png)

- **native-face-18《薰衣草》**：看睑线与瞳色分离、短口簇和颊色边界；未使用其紫瞳或妆色。

  ![face18原生1x](evidence/native-face-18-1x.png)

  [原生10×](evidence/native-face-18-10x.png)

- [同版标准面部局部](evidence/standard-face-detail.png)。原件是 `ai-reference/grok/standard.jpg`，局部裁图只用于观察原作，非角色图层来源。

原生ID、真源路径、SHA和实际倍率见 `native-comparators.json`。

## R13实选与接口证据边界

已读取本轮正式方案，按实际槽位记录：

- **M1=face**：搭配hair9/top14/lower14/腰链4。交稿附同坐标 **hair9+本脸** 的改前/改后头部探针，显示脸与当前原生发的压叠；探针未包含完整身体、原头饰/腰链，不冒充正式M1。
- **M3=face+headwear**：搭配hair7/lower11/樱桃针14。附 **hair7+本脸+未改own头饰** 的同坐标探针；本轮未改樱桃针及其挂点，也不强加抓握。
- **M2=headwear+top+bottom**：未装本脸，仍用原生脸；本次眼口修订不迁入M2分数/改进声明。hair8、原生赤足legs1和蝴蝶胸针5均未改。
- **F1 face13整换**：本作者未通过正式装配器执行该切换；需协调者/固定评委用本轮页面做own→native-face13→own完整三态复验。局部探针不替代该项。

当前M1发型9同坐标脸探针，改后1×：![hair9局部探针](evidence/after-probe-hair-9-1x.png)

当前M3发型7+own头饰同坐标脸探针，改后1×：![hair7局部探针](evidence/after-probe-hair-7-1x.png)

[hair9改前8×](evidence/before-probe-hair-9-8x.png) · [hair9改后8×](evidence/after-probe-hair-9-8x.png)

[hair7改前8×](evidence/before-probe-hair-7-8x.png) · [hair7改后8×](evidence/after-probe-hair-7-8x.png)

## 前后图

脸层1×改前：![R12脸](evidence/before-face-1x.png)

脸层1×改后：![R13脸](evidence/after-face-1x.png)

脸部10×，左改前、右改后：![眼口前后](evidence/face-head-comparison-10x.png)

全身1×改前：![R12全身](evidence/before-character-1x.png)

全身1×改后：![R13全身](evidence/after-character-1x.png)

[全身改前4×](evidence/before-character-4x.png) · [全身改后4×](evidence/after-character-4x.png)

## 实际验证

- 已实际打开标准局部、原生1×/10×、新脸1×与10×、新全身1×和实选hair9/7局部探针，核眼口微调及发脸邻界。
- 重新解码PNG：27像素变化，均位于上述框内；alpha和脸廓未变，鼻眉与改动框外RGBA保持原件。PNG/SVG两者140×226。
- **SVG栅格继承差异**：R12源SVG栅格与源PNG已有12个边缘像素差异；R13同样为12个，未扩大。新旧SVG的变化与新旧PNG变化逐像素相同，改动增量不一致数0。本轮没有修改无关半透明边缘，不宣称PNG/SVG完整RGBA绝对相同。
- SVG保留原R12内容，只追加本轮整数像素路径；PNG直接保持框外原件。全部源/产物SHA及逐点变化在 `verification.json`。
- 作者全身诊断仅替换face，其余读R12，实际层序：back → hair-back → legs → bottom → top-body → face → hair-front → prop → top-arms → headwear。改前合成SHA `fc8ec1a4b0663a636e3acf343123d0c15e51af71c48cf3f308b6990d2c4e41ca`与R12冻结character相同。
- `author-eye-mouth-refine.mjs`为本轮复现脚本。局部审看不是正式评分，是否更贴合同版眼口由固定评委判定。

## 实际余项

1. 高双尾宽连棕面/长峰与层内细丝不足，本轮未改；保R11次卷负形和错梢。
2. R12裙层已保留，原作更密小荷叶分片/不同折向仍可能简化，本轮未补。
3. 前臂肌腹、低掌根/握柄拇指根、肘内横影未改；斧柄围握、提裙点和重心保持。
4. 正式M1/M3与F1 face13切换、未抽组合、历史花束/拆腿和动效均不由这些头部探针代替验证。

完成后停止写入，未评分、未启动R14，等待固定评委。

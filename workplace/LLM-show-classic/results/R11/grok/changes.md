# Grok Classic R11 — 外卷主次束与错梢

作者 `/root/grok`。按明确授权继续处理R10余项；以 **R10/grok/src** 为唯一制作输入。本轮只交 `src/hair-back.png/.svg`，140×226。收件 `author-review-receipt.json` 保留未改，不打分。

## 实际重画

- **图左外卷 `(31–47,112–153)`**：长亮面按卷返方向拆成后束短峰、前束凸面和内凹短谷；低位大钩的反光转向收窄，内侧分出更短、更轻的次卷，尾高与主钩、原侧束错开。
- **图右外卷 `(98–116,105–153)`**：上段长亮带回入侧面，下段大弯分成前宽卷、凹面谷和内侧短回卷。短峰分布在不同凸面，细丝随回弧收梢，不等距刻线。
- 主外卷的明暗色簇与内部细丝同步调整，不用孤立高光点代替整束结构。保留金棕色相和原束流；使用R10既有金棕色板及暖金窄峰，没有全局提亮/滤镜/噪点。
- 总计234像素发生变化，其中原透明处增加38个实覆盖像素，形成两侧原卷间的窄次卷；原不透明像素未删除。**本轮不声称alpha不变。** 新增坐标逐点记录在 `verification.json`。

## 真实原生与同版依据

本轮实际打开以下原生1×和最近邻4×，并看同版A-Pose的前/侧/背卷束层次。只借结构、转面和细梢组织，不把Grok改成编发。

| ID / 真源名称 | 实际参考点 |
|---|---|
| native-hair-6 金色长直发 | 主次长短束、根梢峰宽变化、顺向独立细丝和收尖。 |
| native-hair-3 红棕公主卷发 | 卷返前后遮叠谷、凸面断亮和轻重不同的细末梢。 |
| native-hair-11 棕橙长编发 | 扭转小体块的前后压叠、短亮簇、分叉轻梢；不照搬编发形状。 |

原生1×：![hair6](evidence/native-hair-6-1x.png) ![hair3](evidence/native-hair-3-1x.png) ![hair11](evidence/native-hair-11-1x.png)

[hair6 4×](evidence/native-hair-6-4x.png) · [hair3 4×](evidence/native-hair-3-4x.png) · [hair11 4×](evidence/native-hair-11-4x.png)

原生源路径与SHA见 `native-comparators.json`；名称核对冻结池 `native-review.json`，未改真源。

## R11真实选位与保护

已读取本轮 `formal-sampling.json`，没有改抽样或重抽：

- **M1**：只换hair，保留N1猫耳`headwear-12`、腰链`prop-9`及其余原件。新增发丝位于y132–145，猫耳在y31–65，腰链在x56–84；新增alpha与两者实覆盖交集均0。发根/刘海原件不变。
- **M2**：换hair/face/headwear/top/legs，保留N2 `bottom-19`、粉珠腰挂`prop-6`。新增发丝与粉珠实覆盖交集0；与bottom-19的一枚装饰像素位置交叠，保持hair-back z20在原生下装前景z40之后，需正式装配看该处遮挡，不能仅凭交叠判穿插或通过。
- **M3**：换hair/face/headwear/top，不换腿；保留N3 `legs-6 + bottom-6`及绿花腰挂`prop-19`。新增alpha与这三份原件的实覆盖交集均0；没有改腿槽/依赖支持。
- 实际查看猫耳12、链9、下装19、粉珠6与绿花19原件1×定位；均按本轮真实佩戴/腰挂用途保护，不为它们额外造握持动作。
- 全部原生和共享装配器未写入。以上是原件坐标/层责任核对，不替代协调者和固定评委的正式M1–M3原装/隐effect、整脸切换及旧例回归。

## 前后图

全身1×改前：![R10全身](evidence/before-character-1x.png)

全身1×改后：![R11全身](evidence/after-character-1x.png)

图左8×，左改前/右改后：![左卷前后](evidence/left-comparison-8x.png)

图右8×，左改前/右改后：![右卷前后](evidence/right-comparison-8x.png)

[全身改前4×](evidence/before-character-4x.png) · [全身改后4×](evidence/after-character-4x.png)

## 已执行核对

- 实际打开前后1×、改后4×和双侧8×，检查主次束、负形、短回卷和细梢。
- 输出SVG实际栅格化，与PNG原始RGBA逐像素一致，差异0；两者140×226。变化总框 `[31,105]–[116,153]`，框外未改。
- 原不透明轮廓无删除；新增38像素只在两侧卷间负形内，源图与产物差异如实记录。没有“原轮廓完全不变”的错误声明。
- R10胸腰top-body SHA `411b30a7080303e589af7306cd7496c821a27c1cceebd46b753a5e640775423b`、红衬bottom SHA `c7388e7c5f0e196130b5e4b0619594f311c55a61525ff24384608a39c679dd6e`保持；前发、眼口、握斧手、近轮腿和其他层未写入。
- 作者全套前后仅替换hair-back，其余全部读R10，实际层序：back → hair-back → legs → bottom → top-body → face → hair-front → prop → top-arms → headwear。改前合成SHA `227a553749f30c941949da951fa8947f5019d770b0dd1a889a7cc419654cfbe7`与R10冻结character相同。
- `verification.json`含源/产物SHA、234改点、38新增点、当前原生坐标与交集、固定抽样方案SHA；`author-curl-layer-redraw.mjs`为复现脚本。

## 剩余逐条记录

1. 还原度CR3是否足够恢复标准立绘多级卷层/末梢，须固定评委看新轮廓；本作者不凭新增细梢宣布完成。
2. 红衬多级荷叶外轮廓和层数仍可能简化，本轮未改；保护R10有效胸腰短折、黑绒/红衬光泽与铜边。
3. 眼睑/笑口比例、持斧前臂肌腹、提裙掌根、拇指根、肘内横影均未改。
4. 新次卷与M2下装19的单点压叠及所有当前固定案例需正式画面复验；历史花束专用手/旧拆腿其它例、未抽组合、动效未新验证。

交稿后停止写入，未评分、未启动R12，等待固定评委。

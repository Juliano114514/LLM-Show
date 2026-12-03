# Grok Classic R15 — 高双尾前后次束与断续亮峰

基线仅 `R14/grok/src`，作者 `/root/grok`。本轮只交 **hair-back.png / hair-back.svg**，均140×226。未改收件、未自评、未开始其他轮次。

## 实画部位与方法

- 总改256像素，框 `[42,59]–[97,97]`，全身实际可见变化172像素。所有改动在既有不透明发面内，alpha变化0。
- **图左高尾 `[42,59]–[54,98]`**：原长宽峰沿发卷弧面收窄，以一条回卷前次束遮住较暗后束；暗谷到转弯处变窄停断。后束另露短亮面，上弯、回卷、细梢采用不同长度，避免整段并行条纹。
- **图右高尾 `[88,59]–[98,98]`**：按不同的S形弧度安排前后次束；根部斜亮面在内凹处停断，再于下转处出现短反光。内侧细丝独立收尾，不照镜复制左尾。
- 仍沿原金发色簇 `#684327 / #805634 / #aa784a / #d9a56b / #edc48b / #ffe1a8`，只在局部凸面放零星亮点。没有整片软化或缩放后描糊。

## 真原生参考，实际打开1×与最近邻4×

- **native-hair-3《红棕公主卷发》**：短卷暗腔、弧形亮峰的停断，用于前后束遮叠与亮峰停止。
- **native-hair-6《金色长直发》**：根到细梢的主次长短、宽窄收放，不能照搬其黄色大面。
- **native-hair-11《棕橙长编发》**：短暗结/亮结及细梢，仅参考转面节奏，没有把双尾改成编发。

真源均为冻结 `R10/_review-base/assets-classic/native-review/hair-{3,6,11}.png`；各文件SHA、实际查看倍率与用途列在 `native-comparators.json`。

![hair3原生1×](evidence/native-hair-3-1x.png) ![hair6原生1×](evidence/native-hair-6-1x.png) ![hair11原生1×](evidence/native-hair-11-1x.png)

[hair3 4×](evidence/native-hair-3-4x.png) · [hair6 4×](evidence/native-hair-6-4x.png) · [hair11 4×](evidence/native-hair-11-4x.png)

## 前后1×与整数倍率

左R14，右R15：

![全身前后1×](evidence/character-before-after-1x.png)

[全身前后4×](evidence/character-before-after-4x.png)

改前高尾10×：![改前高尾](evidence/before-upper-tails-10x.png)

改后高尾10×：![改后高尾](evidence/after-upper-tails-10x.png)

[发后层改前1×](evidence/before-hair-back-1x.png) · [发后层改后1×](evidence/after-hair-back-1x.png) · [发后层改前4×](evidence/before-hair-back-4x.png) · [发后层改后4×](evidence/after-hair-back-4x.png)

## 保护区与实际选层

- **R11负形/次卷**：y≥99的hair-back RGBA逐点零变化。整体alpha逐点零变化，未填旧负形或移动轮廓。
- **R14新腕、袖口、肘与掌跟**：body/top-body/top-arms一像素未写，四枚新增前臂肉点的既有袖覆盖保持。斧轴、围握手、提裙接点与低掌远指根未改。
- **R13脸**：face、hair-front未写，蓝虹膜、微闭眼睑和微张开口笑不变。
- **R12多级裙与R10红衬**：bottom未写，黑绒/红衬色簇与翻唇保持。
- **M1**只自legs，原生hair19/top10/bottom14/肩背邮差prop3保原位。自发没有选入，不能迁算发丝改善；邮差包按肩背穿戴。
- **M2**自top+bottom，原生hair16/牛仔legs18/足旁直立电吉他prop16。琴不需要手握，自发未选入。top/bottom均沿R14实层。
- **M3**只自top，原生hair3/完整lower12/绿花腰饰prop19；采用正式`calibratedNativeCases`，不用原始已失败的prop1。真腰饰原框 `[68,121]–[88,162]`，花根在腰前衣面，细链下垂；未移成手持。原位腰挂局部静态叠层见下图，不能代替页面真实z/support检查。

![M3原位腰挂局部8×诊断](evidence/diagnostic-M3-waist19-8x.png)

三M都不选自hair，因此本轮发丝变化的正式取证应在 **F1与旧R14 F1**。当前M1/M2双方真隐腿、真实拆层/支撑条件须由协调者/固定评委在页面核验，本作者未把静态图称为已运行通过。

## face17整换复原与旧F1边界

已用当前真实`native-face-17《天蓝眨眼》`整张脸源替换自face，原face不留底；另做旧R14 native-face9整换局部静态回看。恢复自face后的全身PNG与本轮after-character哈希一致。已实际查看face17 4×、face9 1×及恢复图。此为作者静态探针，未冒充真实页面点击/动画或正式旧F1回归。

[face17整换1×](evidence/diagnostic-face17-whole-swap-1x.png) · [face17整换4×](evidence/diagnostic-face17-whole-swap-4x.png) · [face9旧例静态1×](evidence/diagnostic-face9-whole-swap-1x.png) · [恢复自脸1×](evidence/diagnostic-face-restored-1x.png)

## 自检

- 改前全身诊断合成与R14冻结character.png哈希一致；只有hair-back换成R15后层，其他层读取R14。层序 back→hair-back→legs→bottom→top-body→face→hair-front→prop→top-arms→headwear。
- SVG保留原内容，追加整数像素路径；实际栅格化后与交稿PNG逐像素RGBA差异0。
- 源/输出SHA、改点坐标/色值/用途、alpha及保护区检查、172枚全身可见变化、选样方案与回执SHA均见`verification.json`。作者检查不产生评分。
- 实际打开原生1×/4×、高尾改前后10×、全身前后1×/改后4×及脸/腰挂局部。只写本人的R15/grok，src仅两个发后层文件。

## 真实剩余

1. 原作更繁密的细卷仍有取舍；本轮只拆高尾大棕面，不宣称所有细丝或旧长卷问题全清。
2. 小荷叶 `[55,168,57,35]` 的更细分片/不同折向与低掌远指根 `[96,135,8,7]` 的短紧接口本轮未改，仍须后续独评保留实际判断。
3. 当前M1/M2双方真隐腿、M3真实腰挂z/support、face17页面整换复原与旧R14 F1、动效及未抽组合不由作者静态探针包办；历史花束/其他拆腿也无新增正式回归。

交稿停止；未评分、未改回执、不启动R16。

# MiniMax R13：两只粉鞋的鞋面与厚底

本轮仅提交 `src/legs.png`、`src/legs.svg`，均为 140×226。输入为真实冻结的 R12 MiniMax `src/legs.png`，没有恢复旧临时稿；未改其他人物、原生素材、共享运行层或收件文件。未自评分。

R12 完整独评 SHA-256：`391c87ad0c78c2b550069c3d97a4da31e9747712f63df10ba887210c263e4964`。本轮选择独评中粉鞋厚边、足背反光这一项完整落地；帽冠、粉垂饰与衣袖粉里继续保留为余项。

## 实际改动

坐标为原尺寸像素，矩形使用左闭右开。仅在抬脚鞋 `[32,188,18,17]`、支撑脚鞋 `[49,199,23,15]` 内重画。总差异 403 像素，总包围盒 `[33,188,38,25]`，两框外差异为 0。鞋外沿局部去掉低覆盖灰边并落成单像素阶梯，31 像素改变 alpha；未对整图缩放、阈值化或锐化。

抬脚鞋把原来的宽浅粉鞋面分成偏暗鞋侧、窄鞋舌暗谷和足背短反光；三组短鞋带与其下沿暗像素沿斜足背排列。乳白橡胶在 `(35,195)→(40,201)→(44,203)` 转为厚边，细暗接缝分开鞋面和鞋底。支撑鞋在 `(62,199)→(66,200)` 留鞋口暗腔，鞋舌、鞋带与粉面高光跟随左下向足背，底沿 `(52,209)→(60,210)→(67,207)` 分成亮顶与暗侧厚度。仍是本人的粉鞋；没有照搬原生黑鞋或白包头。

![原层前后，左R12右R13，1×](D:/LLM-show/workplace/LLM-show-classic/results/R13/minimax/evidence/legs-before-after-1x.png)

![鞋部前后，左R12右R13，8×最近邻](D:/LLM-show/workplace/LLM-show-classic/results/R13/minimax/evidence/legs-shoes-before-after-8x.png)

## 真实原生参照

使用 R10 冻结原生库的真实可见腿鞋层，完整来源及 SHA 写入 `case-checks.json`，没有把 AI 生成接口作为原生材质证据。主参照为 `native-legs-16`（经典牛仔裤帆布鞋）：窄暗鞋舌、短鞋带亮簇、双层鞋底和低像素厚边；辅参照为 `native-legs-14`（美式复古黑色短裙）：抬脚鞋的压暗侧面、鞋口与朝向。也检查过 legs6/18，未复制其靴筒、裤腿或鞋色。

真实源分别为 `qq-show-classic/bottom/经典牛仔裤帆布鞋.gif`，源文件 SHA `56364c7c5f389562a62f401a2c17507e1bce1528fee4f238044c0c185a065ca6`；`qq-show-classic/bottom/美式复古黑色短裙.gif`，源文件 SHA `527686be701160bf886fbf185e269332c3533a88f7961a9f272af3f3107db95c`。本次读的是带此原件谱系的冻结 `native-review/legs-16.png`、`legs-14.png`，没有重写源 GIF。

以下四列为 R12 本人、R13 本人、原生14、原生16，裁相同原画坐标 `[30,155,70,66]`，所有列均同倍率；原生腿的本来姿态与本人不同。

![原生与本人1×](D:/LLM-show/workplace/LLM-show-classic/results/R13/minimax/evidence/native-and-own-shoes-1x.png)

![原生与本人4×最近邻](D:/LLM-show/workplace/LLM-show-classic/results/R13/minimax/evidence/native-and-own-shoes-4x.png)

## 实际叠层复验

按 `R13/formal-sampling.json` 和正式 `resolveIterationLayers` 解析有效层，只把选中的本人 `legs.png` 替换为本轮稿；完整清单见 `case-layers.json`。没有为个别测试另外拼装鞋。下图依次为 M1、M2、M3、F1、F1 切原生 face13，每组左前右后，均为1×。

![正式案例前后1×](D:/LLM-show/workplace/LLM-show-classic/results/R13/minimax/evidence/cases-before-after-1x.png)

| 场景 | 实际有效层与结果 |
|---|---|
| M1 | 只本人 face；原生 hair9、腰链4，lower14 原件保留。未选本人 legs，前后差异0。 |
| M2 | 本人 headwear/top/bottom；原生 hair8、legs1 赤足、蝴蝶胸针5。有效层仍含 z30 原生 legs1、z31 随本人 bottom 的 lower1 派生接口、z40 本人 bottom。鞋稿不加载，前后差异0；没有替赤足加粉鞋。 |
| M3 | 本人 face/headwear；原生 hair7、lower11 原件、樱桃胸针14。未选本人 legs，前后差异0。 |
| F1 | 本人整装实际有效腿鞋层，403像素变化，包围盒与原层一致；托贝壳、指向手和所有上半身像素无变化。 |
| F1 换入 face13 / 复原 | 换脸前后鞋部仍403像素差异；换回本人的 R09 脸后，与本轮 F1 差异0。 |

前三例只是证明本轮未影响这些有效叠层，不能证明本人鞋在三例中兼容；鞋的可见改动证据来自 F1。`evidence/` 另有各例完整原图、同条件隐藏 effect 的1×前后，以及仅为观察鞋而对称隐藏背景/光效/头发帽子的8×局部图；正式层顺序没有变化。已实际看过正常1×整组与F1鞋部8×。

![F1鞋部8×，左右同样隐藏非腿邻近层](D:/LLM-show/workplace/LLM-show-classic/results/R13/minimax/evidence/F1-shoes-8x.png)

`skin-no-head.png` 未变，y≥145的非透明像素仍为0，未把旧腿画回 top 支持肤。独立 legs 内的上腿、膝、裸小腿、袜口、抬足姿态在两鞋框外像素完全相同；鞋框内也排除了暖橙皮肤色。R09 face、R11 hair-front/back、headwear、R10 bottom、R12 top-body/top-arms、skin-no-head 的实际输入 SHA 均记在 `case-checks.json`，本轮未输出其替代文件。没有修改裸素体，故未提交 body.png。

PNG 与像素路径 SVG 的复渲染：不透明像素不一致0，alpha不一致0；全RGBA有14像素不一致，来自保留源图半透明边的RGB量化，不能称全RGBA逐字节相同。新鞋区域已落成整数像素路径；未为消除旧半透明RGB差异改动其他部位。

## 产物与未解

`legs.png` SHA-256：`0801e71ec4b771eedd74065f415fd521eb5f30cf198d75dde9b7582861cf2d59`。

`legs.svg` SHA-256：`141b294453b3a7f2362d681ebafd3c3a4c7c7b84924bd1cd3bbdbe4dbdfecbbb`。

衣袖、胸浅面、侧背粉里仍有宽平面，细裙织纹仍未做满；帽冠发卷、粉垂饰的旧软边和部分发根大面仍在。鞋袜上口的旧淡边未整段重做；本轮改善鞋的材质，未修裸足跟骨到跖球的素体形体、近肘细臂。胶片窗口和腰侧设备刻画仍简化。仅核当前三例与F1静态叠层，没有新增动画、穷举混搭或历史R06接触补证。收件原文件保留。交回后停止写入，等待后续授权。

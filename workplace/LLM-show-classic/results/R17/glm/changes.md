# GLM · Classic R17

依据已签收的 R16 完整区域报告，优先重分横抱袖与掌根，再收整白裙上段主褶。保留已确认的灰紫困倦闭嘴、抱书/托颊接点、支撑侧、原身体姿势和场景。交稿后停止，等待完整独立评审；无作者评分。

## 依据与范围

- 基底为当前 R16 frozen 对应 PNG；`top-arms`、`body`、`bottom`、`face`、`prop` 实际 SHA-256 已逐项核对 frozen.artwork，一致。
- R16 review SHA-256：`4e9d5be6be388ae2a93580bedffcd29515068a2579f460ba084538416815e637`。此前已完整读取 integration 12 项、fidelity 7 项、humanStructure 5 项 observation/revision；本轮对应 top/elbow/wrist、joints/fabric/light、bottom 的修订方向。
- R17 收件回执保持原内容：`author-review-receipt.json` SHA-256 为 `494abbca53ef93dc4ea44cfbe095433782fbe106ae277f2318d22b78f1ee3085`；未改 receivedAt 或既有 ACK。
- 实际复看 `ai-reference/glm/standard.jpg` 及 R16 原尺寸全身，原作横抱袖的宽受拉白面、肘内短褶与掌根小转折是本轮依据；本会话已逐张读过该角色 body-standard、A-pose 与四张 drawing-study，生成参考的隐藏结构不作为原作确定事实。
- 当前 R17 seed `classic-regional-R17-3917ddaf32ee718cf2e556f6`；读取本轮 native 校准，实际查看 N2 白绒扣外套与 N4 工装叠穿 top 原板及整数 4×局部、N1 蛋糕裙 bottom 原板。借用原生宽面、短压褶与错开层边的材料处理，不移动或修改原件。

## 实画

1. **横抱袖与掌根。** `top-arms` `(73,119)–(94,131)` 将原来的多条长亮弧合成宽袖腹明面、灰紫中面和短下转暗面；肘内 `(87,119)–(94,126)` 只留两处错长、收尖的短压褶，避免继续添平行弧。袖口和外轮廓不扩张。`(65,125)–(68,129)` 的掌根用短暖中间色缓接掌侧；`body` 同位置只同步 9 个肤色像素，未移动关节或改变身体 alpha。书84/手85层序与 near-face hand 均不变。
2. **白裙上段主褶。** `bottom` `(56,150)–(68,175)` 在现有浅布范围内重分一条主谷和短次谷，减少原碎短横纹，用宽浅面承接由腰到下摆的下落方向。限制在原浅布像素内，黑外片不吞入。下缘短返层、中央几何纹与蓝点、裙脚、R16压尾接触边保持逐像素相同；本轮没有声称修完下缘全部翻层。

直接在 140×226 整数像素上绘实色簇；无高分辨率生成/缩小、全图调色、模糊或姿势替换。

## 输出及像素记录

| 层 | 变化像素 | 包围框 [x0,y0,x1,y1]（含端点） | SHA-256 |
| --- | ---: | --- | --- |
| top-arms.png | 150 | [65, 119, 94, 131] | `b2ea84d2ffb5be3bcf1303e82c8615bfc3e9b2e03e59c381f0e8bcbc42ebd974` |
| body.png | 9 | [65, 126, 68, 129] | `2fbea7364d0976dfb24d6b68d6c6075c47263885c80d17ee4a764b7e40196ce9` |
| bottom.png | 141 | [56, 150, 68, 175] | `86b3541578d723dce97ad332239cc2e3940a580fe2c48fc1dd197aa76d549d0a` |

总计 **300 个层内像素变化**。三个层均 140×226 RGBA；alpha 变化 0、透明像素 RGB 变化 0。保护区结果见 `evidence/pixel-checks.json`：近脸手、R15左返层、R14右返层、中央纹样、裙脚及R16裙尾接触边均为相同。

## 实际观察与交付边界

实际查看改前后原尺寸全身、最终最近邻4×全身；书袖掌局部10×及上段裙褶12×并排。另查看修改后的素体1×、4×，9个掌根色点未改变支撑姿势。作者观察到横抱袖宽面连续，肘内褶停止于弯折附近，掌根接袖处未脱开；白裙上段主褶比旧碎纹更连续。仅为作者检查，无自行评分，不能替代当前seed全部区域及浏览器独立复验。

- [前1×](evidence/before-character-1x.png) / [后1×](evidence/after-character-1x.png)
- [前4×](evidence/before-character-4x.png) / [后4×](evidence/after-character-4x.png)
- [书袖掌10×对比](evidence/before-after-sleeve-10x.png)
- [白裙上段12×对比](evidence/before-after-skirt-12x.png)
- [素体后1×](evidence/after-body-1x.png) / [后4×](evidence/after-body-4x.png)

`src` 仅含实改现有同名 PNG：top-arms、body、bottom。其它层继承 R16；face/prop/hair/legs/back 等未输出替换。协调者负责 SVG、top合图、character/scene、freeze 与独立评审。本轮未写或运行测试、未构建、未调用 GitNexus、未提交。

余项仍包括长发等宽亮线/次束、耳铃及腰饰分件、下缘翻层不同厚度、胸衬与袖口细节点；本轮没有以局部袖裙修订宣称全角色细节完成。

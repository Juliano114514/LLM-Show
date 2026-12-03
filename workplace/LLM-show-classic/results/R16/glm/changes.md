# GLM · Classic R16

本轮仅完成两项同一姿势下的原生像素细化，保留 GLM 已选定的灰紫困倦闭嘴表情、持书姿势、场景与身份造型。未评分；本稿提交后停止，等待完整独立报告再启动 R17。

## 已读与实际参照

- 已读 R15 `rating/independent.json` 的签发决策、全部四项反馈、humanFeedback 和 unresolved；该文件 SHA-256 为 `f6c2fb48303f19e07e5922a13e92acfccc24aa0128d66ab8256d27564252144c`。当前 R15/glm/rating 无另列 supplement 文件。
- 逐张实际查看 `ai-reference/glm/standard.jpg`、`body-standard.png`、`a-pose.png`，以及 `drawing-study/01-hair.png`、`02-garment-parts.png`、`03-dressing-sequence.png`、`04-accessories.png`。读取 README 与 A-POSE 说明。标准原作的可见结构优先；拆解与三视图的隐藏构造仅作辅助，不作为确定原作事实。
- 查看 R15 实际 140×226 `src/character.png`，及 frozen.fullLayers 对应 PNG 装配。逐张查看同轮原生 bottom11（1×、4×）和 top18（4×）；沿用其短终止边、暗背和浅面错开关系，未移用其色相或改姿势。

## 两处实改

1. **书与承托手：prop / top-arms。** 书上缘约 `(57,108)–(76,111)` 由散点整理成断续银灰折边，右页口 `(77,112)–(79,124)` 分成亮页面与冷暗侧面；下沿只留短硬接触边，保留 Z 字和原封面位置。掌指约 `(54,122)–(67,130)` 把橙色轮廓局部调成暖棕肉面、掌底暖灰及短高光，让前方手掌与后方冷色书分开。近脸手没有改动；未以新增描边扩大掌形。
2. **右侧裙片与尾巴：bottom。** `(86,148)–(96,175)` 将压在尾巴前的黑披片外沿分成深接触边与间断冷灰受光面，沿布面下落方向错开停止。`(80,164)–(84,170)` 补一处短浅衬翻回及暗背，使浅裙露出处有折返厚度。尾巴本体未改；R15 左短衬、R14 右返层、中央纹样与裙脚逐像素保持。

所有操作直接在 140×226 RGBA PNG 上用整数坐标实色簇绘制，无高分辨率生成、缩小、模糊或全图调色。透明覆盖与原姿势保持；不是另画一张全套图替代原层。

## 实际输出与哈希

| PNG 层 | 变化像素 | 包围框（含端点） | SHA-256 |
| --- | ---: | --- | --- |
| prop.png | 73 | (54,108)–(79,134) | `b13b1b9be33c678f77004c11a8f647fb4e7c6cd19591632344cc4e648b9e1331` |
| top-arms.png | 29 | (54,122)–(67,130) | `804ca33f2ba3af34351024d5d97385b4043c834931df185859b975bf5885eee6` |
| bottom.png | 63 | (80,148)–(96,175) | `0eba7a2f523b739d47c155660c6367407b0f7cc80aaff8ceb97b7b27a11c8449` |

共 165 个层内像素变化；三个层均 140×226、RGBA，alpha 差异均为 0，透明像素 RGB 差异均为 0。详细基底哈希、范围和保护区检查见 `evidence/pixel-changes.json` 与 `pixel-checks.json`。face/body/hair/back/legs 均未输出替换；原 face SHA-256 保持 `9ea3002fb48d5beb1123bdd2a2840b6d88ad89d3ba6f2fcc439fd233695e9159`。

## 已做的作者观察

实际查看中性底前后 **1×、最近邻 4×全身**，以及书／掌与右裙片 **最近邻 8×前后并排**。原尺寸下书口和手掌仍连贯，放大可辨页面、侧暗与肉面；裙片接触边与尾巴暗毛面可分，新增衬口为短折而非贯穿亮线。此为作者局部观察，无自评分，不代表混搭、换脸、隐藏层或浏览器独立验收。

- [原尺寸前](evidence/before-character-1x.png) / [后](evidence/after-character-1x.png)
- [4×前](evidence/before-character-4x.png) / [后](evidence/after-character-4x.png)
- [书掌前后8×](evidence/before-after-book-8x.png)
- [裙片前后8×](evidence/before-after-skirt-8x.png)

`src` 只交三个实改的现有同名 PNG；其余源层继承 R15。SVG 同步、组合 top.png、character/scene 渲染、freeze 与正式评审由协调者完成。本轮未写测试代码、未运行测试或构建、未调用 GitNexus、未提交。

# Llama R15 最终交稿

以实际 R14 冻稿为基线，只提交 `src/top-body`、`src/top-arms`、`src/bottom`、`src/hair-back` 四对同名 PNG/SVG，均为 140×226。没有提交 top/hair/character 合成源层，没有覆盖共享资产、接口、渲染器或回执。没有自行评分，不开启 R16。

收件沿用 R14 完整独评 SHA-256 `b3d5a4940314aaa3804fa9e936bc45cabd8ca76ecce7ab90f23c87dd9c0fe5f5` 和既有 R10 人评；此次处理其衣片平面、返层、软边和脸侧次束余项。`author-review-receipt.json` 保留，当前 SHA-256 `ae82b7ed420c0e01718bfb6f305760af30cd8567e8d30c552a6f1d0c9280431a`。

## 实际改动

坐标为原尺寸，框为 `[left,top,rightExclusive,bottomExclusive]`，像素差包含本次局部边界阶差处理。

| 改动层 | 实际差异像素 | 差异框 | 内容 |
| --- | ---: | --- | --- |
| top-body | 130 | [52,90,89,139] | 肩根/披领下沿、胸腹受力处补短而错长的暗谷与窄亮返层；下摆内压影随已有主折转向。保留胸前蓝纹、绒球及原有衣口。 |
| top-arms | 120 | [30,78,103,143] | 揉眼屈肘内侧与垂袖肩根、腕口增加有限次折、短内腔和袖口织衬，亮峰不贯穿整个袖筒。真实手肤不动。 |
| bottom | 490 | [37,136,104,198] | 中央主裙片 [67,144,16,32] 补两组长短不同、向下分开的次褶与窄反光；裙脚增短返层，局部边缘用有限像素台阶；两侧小羊驼补耳/颈/足分段，中央羊驼不动。 |
| hair-back | 46 | [42,85,52,106] | 沿脸侧旧浅长峰局部分出短暗谷、停亮与细梢；不移动耳、脸或揉眼手。 |

全部为在 140×226 直接绘制的像素簇与整数路径。没有高精图缩小，没有全局锐化，没有噪点滤镜。局部半透明衣缘只在指定 ROI 转为分级阶差，其他部位继承。边界没有扩出原层原有非透明范围（四层均 0 个新增外部像素）。

## 真实原生参照与前后

参照来自实际 `R10/_review-base/assets-classic/native-review` 池的原坐标 PNG，并记录来源/文件 SHA-256 到 `native-reference-sources.json`。`native-reference-1x.png` 为原尺寸，以下 6× 均为最近邻整数倍：

- top12「斜肩玫瑰长袖」：袖口薄边、短折和深浅块；`top-12-native-reference-6x.png`。
- top18「工装夹克叠穿」：肩根、屈肘与内外衣层的受力分区；`top-18-native-reference-6x.png`。
- bottom11「落日蛋糕短裙」：短褶峰、覆层下沿和厚薄分级；`bottom-11-native-reference-6x.png`。只借用组织方法，不照搬其短裙轮廓或鲜艳色。
- hair3/6/11：实看短峰、分段停亮、暗谷与细梢，分别有 `hair-3/6/11-native-reference-6x.png`。

四个实际层各有 `*-before-after-1x.png` 和 `*-before-after-6x.png`。完整情境为 `cases-before-after-1x.png`，另有每个情境的 before/after 单图；`F1-material-before-after-6x.png`、`R14-F1-material-before-after-6x.png`、`R15-M2-material-before-after-6x.png`、`R15-M3-material-before-after-6x.png` 只去掉背景/光环/背饰/特效以看材质，保留实际发、脸和道具。

## 实选边界与复验

解析使用项目真实 `resolveIterationLayers`、当前 R15 正式抽样和 R14 实际冻稿，替换本轮四层。原始选择/实层在 `case-layers.json`。以下是作者本地实际图像核验，不冒充固定评委或正式浏览器验收。

- M1：仅自有 legs；原生 hair19/top10/bottom14/邮差包3。未实装本次四个改层，合成与 R14 基线 **0 像素差**，不把本轮衣料改进记给 M1。
- M2：仅自有 top+bottom，配 hair16/牛仔腿18/左足旁立电吉他16。实际 616 像素变化，裙脚覆盖牛仔腿上段，裙外可见原裤腿与鞋；立琴固定原坐标，不新增手握要求。
- M3：仅自有 top，配 hair3/完整 lower12/绿花腰饰19。实际 183 像素变化，原生完整 lower12 未替换，绿花腰饰固定在腰际，遮挡部分衣片次折。
- 三个新 M 均未选自有 hair。hair-back 的变化仅由 F1 与旧 R14 F1 全装回归举证，不能用 M1/M2/M3 证明本轮发细化。
- F1 与旧 R14 F1 分别有完整前后及 6× 材质图，实际可见差异均 659 像素；旧 R14 全装使用 R14 实际 preset，`historical-regressions.json` 列 R14 供正式回归。
- F1 整张换入 native-face17、恢复自有 face：`F1-face17-swap-restore-1x.png` 及各自单图。恢复结果与候选 F1 RGBA **完全相等**。没有把原生脸贴入自有脸层。

### M1/M2 同位双侧真实卸腿

每组都有 `R15-M1/M2-paired-native-ai-legs-1x.png` 和 `...-4x.png`，从左到右为同 seed 的原生原装、AI 原装、原生隐腿、AI 隐腿。1× 为全情境；4× 裁剪 [38,120,64,94]，仍保留实际道具。均调用解析器 `excludeSlots:['legs']` 重算，未靠涂底或简单过滤层伪造。

- M1 AI 隐腿同时撤下 own legs z30 和 native lower14 waist-context z29；原生侧把 lower14 original-full 切为 visible-bottom14。邮差包3不动。
- M2 AI 隐腿同时撤下 native legs18 z30 和依附它的 lower18 interface z31；自有裙 z40 保留。原生侧把 lower18 original-full 切为 visible-bottom18。立琴16不动。
- `hide-leg-dependencies.json` 列出两侧真实 removed/added 及道具层。**不能声称隐腿只改了 slot=legs 或所有非腿层逐像素相等**；腰上下文/接口拆分是解析器的真实依赖规则。图中裙脚保留不代表藏着另一套腿。

## 保护与资产自检

`pixel-checks.json`、`asset-audit.json` 为实际核得结果：

- 揉眼手肤 [50,68,14,11]、垂手 [86,144,12,9] 与 R14 完全相同；F1 原接触点 (58,74) 未变。衣袖本次细衬与肤层分离。
- 裙腰接口 [0,126,140,10] 与中央羊驼 [66,179,8,10] 完全相同。独立素体、face、hair-front、headwear、legs 没有 R15 override。
- 独立素体沿用实际 R14 PNG SHA-256 `4ea4bf3c82d4dcb6e39fcab707c3612e2d2c7cda72fe0c67090ca92f779fe002`。它没有进入本轮着装运行层，不能把独立素体分数或变化移计到衣料。
- 四对 PNG/SVG 解码尺寸全部 140×226。SVG 为整数水平像素路径，无 image/data-image、滤镜或脚本；所有不透明像素与 PNG 一致，所有 alpha 一致。
- 继承半透明边的 SVG 渲染存在 RGB 预乘取整差：top-body 250、top-arms 268、bottom 48、hair-back 150 个原始 RGBA 像素不同，黑/白底合成最大通道差分别 2/2/1/2；不宣称整个 SVG/PNG 二进制或 RGBA 完全相等。不是本次新增模糊。

| 层 | PNG SHA-256 | SVG SHA-256 |
| --- | --- | --- |
| top-body | `5d5436c856f464e7a6eaa400215840a34d485bfe5733da2b6ffd058e12824500` | `1b52480ae685d17b7ceb1123eb5c06dee872dfe678a4fccbbbeab05735599bca` |
| top-arms | `febab3d925cf24348b47502587988be0cd055d05659f7e14f93ef69dded78cd4` | `d5e990b931778e3037871f02ba54b4f6f2aedd33788f99d5909df96406165030` |
| bottom | `9a9a1719d7352fc1b83528edffba945dc79bae07bb2ddff2f4bcdacfad787ef0` | `271b12697cde310d0fe59f9b3f02514489c6782691337e539c2794311c5545ea` |
| hair-back | `dc98a77adfe682b7f85ae9095fd1c5986c6314c2f4bb16bb729cdcbe79740cad` | `ac6c6feb62e548a907eae1c09fa883b34331a6fdb4ef8d3c3de70f88ec82ba2b` |

## 仍有范围外余项

浅暖绒衣整体对比仍比鲜艳原生参考温和，肩胸部分大亮面与蕾边孔隙仍较简省；长裙中央主面和侧羊驼的低像素识别仍受当前尺寸限制。发根其余半透明软边、头顶/长卷较大组织保留，不宣称整发彻底原生化。独立裸姿后足转面与横向暖趾带为 R14 未解项，本轮明确保护未改。M2/M3 的实际原生发、腰饰与道具会遮掉部分自有细节。上述均交固定评委按实选层判断，本作者不自评分、不另开一轮。

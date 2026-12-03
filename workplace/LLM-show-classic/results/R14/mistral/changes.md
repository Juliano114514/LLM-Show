# Mistral Classic R14 — 帽羽短阶、帽檐下唇与外发环

依据完整 R13 独评（SHA256 `d91d7b6df457cd49d9c603f169cd94c663b835dc016f58a5bdc676ecfbbc87c8`）、措辞补充（SHA256 `6506c701dcf278f9535d18e0df8f1aca707e922277288f14233e5e87754794fd`）和人评。本轮仅交 `headwear.png/.svg`、`hair-back.png/.svg`，同步各自 design SVG；不评分，不开 R15。

## 原尺寸实改

直接在140×226整数坐标重画，原尺寸栅格化，4×仅最近邻。没有整图锐化；局部轮廓用明确坐标短阶替代原软过渡，未改区域仍保留原采样。

- **白羽**，约 `(23–58,16–41)`：保留同版原帽的白色回弧羽身份，主羽改成较薄的拱弧与短回羽，分外暗边、象牙中面、短羽轴及少量长短不等的羽丝。外轮廓和内负形实际改变，属于本轮造型修订，不声称原剪影逐像素相同。
- **帽檐下唇**，约 `(34–80,54–61)`：逐列设定短阶，保留红帽与金边的层次；下方用窄暗边承托，金色亮唇有深浅变化，清掉该段外侧旧半透明尾边。帽檐上侧、右后段和帽冠仍沿用旧源。
- **图左发外环**：只改 y108–118、y130–143 两段，逐行设置外侧短阶和随红尾变化的局部边簇，清掉这两段外侧软晕。没有处理全头轮廓。
- **其余卷带**，约 `(20–27,124–141)` 与 `(95–107,122–136)`：加短主次暗谷、较窄中面和错高断亮，让下卷与右回卷的返面分别收束；没有在全部外圈涂统一橙亮边。

`headwear` 共改677像素（其中330处 alpha 改变），bbox `(23,16)–(80,61)`；`hair-back` 改138像素（其中41处 alpha 改变），bbox `(11,108)–(107,143)`。数字仅界定范围，不代表评分。

保护核对：R11 后发443个已改像素全部保留，R09 两处卷内负形49个透明像素全部保留。帽两耳、帽冠标志与帽花四个指定区域逐像素不变，见 `static-verification.json`。R11 前发、R12 衣袖/胸襟、R13 新白裙、R10 红橙片与剑手均未写入本轮源。

## 实际参考

本轮实际查看同版 `ai-reference/mistral/standard.jpg` 原帽/羽的回弧、红帽金边和耳根压叠，并对照修改前帽源。原生发参考均实际看过1×/4×：

| 原生 ID | 可比点 |
| --- | --- |
| `native-hair-3` | 回卷内谷、返面停亮与短阶。 |
| `native-hair-6` | 外露细束收梢和原尺寸明确轮廓，不照搬其直发体积。 |
| `native-hair-11` | 交叠暗节与不等长窄亮面，不把角色改成辫子。 |

参考源与输出哈希在 `author-manifest.json`。

![hair3 原生1×](evidence/hair-3-native-1x.png)

![hair3 原生4×](evidence/hair-3-native-4x.png)

![hair6 原生1×](evidence/hair-6-native-1x.png)

![hair6 原生4×](evidence/hair-6-native-4x.png)

![hair11 原生1×](evidence/hair-11-native-1x.png)

![hair11 原生4×](evidence/hair-11-native-4x.png)

## R14 正式选择的实际装配

使用既有 `resolveIterationLayers` 与冻结原生池，实际解析 R14 固定三例。完整选择、src、z、支持层归属见 `actual-layers.json`。

| 案例 | 实际层与保护 |
| --- | --- |
| M1 | 仅 AI headwear；原生 hair20、top20、完整 lower9 z40 保留，悬浮水晶 `prop17` z100 原位。帽冠仍落在发冠上，不为水晶改手。 |
| M2 | AI face/headwear/top/legs；原生 hair16、bottom8 腰口 context z29 / 原可见下装z40、AI legs z30，以及肩背包 `prop3` z100 保留。新帽檐压原生发，肩带仍斜挂至腰包，去包诊断可见原衣腰接点。 |
| M3 | AI face/legs；保留原生 hair13、top4、bottom6 腰口 context z29 / 原下装z40，运动包 `prop15` z100在足旁。手中蓝包属于原生 top4，独立运动包属于 prop15；没有因两包同时存在而移动手或移除任一原件。本轮改帽/后发均未装入该例，前后逐像素相同。 |

已实际查看 M1 4×、M2 原装1×/去包4×、M3 1×，以及 F1 1×/4×和 face9 换入1×。帽仍有冠部支撑，原发脸/颌颈接点没有本次新增断口；新羽和下唇虽改了像素轮廓，不改变手势、腰口或腿鞋来源。正式评分仍由固定评委另取浏览器证据。

以下左右分别为 R13 源 / R14 新源，均按 R14 固定选择；对称隐藏背景、光环、背饰与effect便于看轮廓，不是正式评分截图。

![帽源1×前后](evidence/headwear-comparison-1x.png)

![帽源4×前后](evidence/headwear-comparison-4x.png)

![后发4×前后](evidence/hair-back-comparison-4x.png)

![M1 1×前后](evidence/M1-comparison-1x.png)

![M1 4×前后](evidence/M1-comparison-4x.png)

![M2 1×前后](evidence/M2-comparison-1x.png)

![M2 4×前后](evidence/M2-comparison-4x.png)

![M2 去肩包诊断](evidence/M2-no-prop-after-4x.png)

![M3 1×前后](evidence/M3-comparison-1x.png)

## F1 与保护层

![F1 1×前后](evidence/F1-comparison-1x.png)

![F1 4×前后](evidence/F1-comparison-4x.png)

![F1 换入 native-face9](evidence/F1-native-face-9-after-1x.png)

自有表情复原图为 `F1-after-1x.png`。花束专用支持肤、低袖掌和前指继续原样继承，辅助图 `flower-after-1x/4x.png` 仅随当前发帽装配，不冒称正式花束复验。

画布、XML、局部 alpha 改动与保护点检查在 `static-verification.json`；原生和继承层哈希见 `author-manifest.json`。未写测试代码，静态源图核对与作者重组不替代正式浏览器复验。复现入口 `author-r14.mjs`，只写本人本轮目录。

## 剩余

- 本次只重描羽毛、下帽檐和左发环两段。帽冠上侧/右后檐、其余发缘与白裙斜缘仍有旧软过渡，不宣称全轮廓完成。
- 两小段卷带新增返面，更多外露大橙面、层内细丝和多级回旋仍不足；R11 已认可部分保持，不当作本轮新成果。
- R13 两侧白裙/浅衬保持，中央宽白面、肩片袖根及胸前次级转面仍有残差；原作细衬层数、独立细绣仍简。
- 独立素体肘暗点、拳根封线、薄后足，法棍短纹/护手暗面本轮未改。
- 当前三例原装/隐effect及相应旧例仍需固定评委实看；历史只腿、只top、花束等未取得本轮新正式验收。动效和未抽中组合未审。

仅本人 R14 写入，未改共享/原生资源或合成角色稿。收件保留，交回后停止，不进入 R15。

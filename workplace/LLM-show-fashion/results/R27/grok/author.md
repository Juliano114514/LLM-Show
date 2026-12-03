# Grok Fashion R27 作者交稿（内部87）

本轮只修正式 R26 的 `gr26-hip-star`：在画左髋小环后补原作可见的星底露角和短厚面，保留环孔、斜穿件、链根及下垂菱坠。R26 已正式 passed 并签收；本轮没有重评分，也没有改动其姿势、关节轴、手/道具接触、右白返片或其他通过项。

## 原图与原生依据

已核 `results/R26/scoring/SUMMARY.md` 的 Grok 行、签发 `review.json`、`feedback.md` 与回执。采用源稿为 `v-0348c1c749023a87`，其 inputHash 与 R26 正式报告一致。

本次实际打开[标准原图](reference-standard-4x.png)、[A-Pose](reference-a-pose.png)、[配饰特写](reference-accessories-closeups.png)与[配饰总图](reference-accessories.png)，并核[设计手册 accessories 4.5](../../../../../ai-reference/grok/fashion-design/accessories.md#p4-5)。原图左髋小环后有角状金属底，旁有下垂菱坠；A-Pose正面也有该底形，侧背仅作挂点概念。04总图弱化了此底形，特写的通用环件不能替代标准图左髋可见外廓，因此未照抄辅图的完整星角数、背扣或双槽。

同类原生采用 `other-accessories 1014471` 的[实际商城GIF首帧](native-1014471-first-frame.png)：金银环交叉处前件压后件，环孔有暗面，金属高光集中于短窄面。此次只借其薄硬边、前后遮挡与短亮面的表达，不采用其金银双环形状，不复制任何原生路径。GIF分辨率低，不把放大像素当雕刻纹证据。全部来源指纹见 [sources.json](sources.json)。

## 实际修改与语义层

- 唯一受影响语义层为 `bottom`。在现有 `translate(49.4 123) rotate(-15)` 左髋环组件内部、旧环路径之前，加入 `grok-r27-left-hip-visible-star-backing`，只露三个角。原环、斜杆、链线和菱坠的路径逐字节保留。
- 新金属为封闭铜面、暗厚面及短亮面；没有新增满圈高光或轮廓描线，也没有在孔内填新星底。星角贴环外缘，不与相邻链或花枝相连。
- 12个兼容 `bottom` 继承其各自现有衣片变换；没有平移髋环、改变裙支点或重建姿势。标准/兼容全装、服装及衣下预览和对应1×/3× PNG同步。manifest只更新标准bottom与12个pose bottom的SHA/bytes。
- 标准全装1×实际改动26像素，范围x44–52、y118–127；不是全裙重画。28个修改SVG全部可通过移除该单一新增组件恢复到本轮各自的原文件。

## 全装SHA与实际复核

| 对象 | SHA-256 |
| --- | --- |
| R26旧全装 character.svg | `3277a9de0356829952b8029a4c666f691041819f468b1ad5d5938123bb0666d1` |
| R27新全装 character.svg | `5298a2664b0617bacb77080b5d1bce498d69a7f39da6ea9cee76cc5c276a5296` |

已实际打开[全装1×前后](full-before-after-1x.png)、[同位全装/下装4×前后](hip-layer-before-after-4x.png)、[12兼容全装1×](compatibility-all12-1x.png)及[全部12槽髋环4×前后](compatibility-all12-hip-before-after-4x.png)。4×均由实际1×输出最近邻放大，未新增视觉采样或评分。

[静态与范围记录](verification.json)：28个SVG通过现有路径命令检查、XML解析、唯一ID/本地引用与纯矢量检查；261个非bottom保护SVG与R26逐字节相同。原有解剖、双手、袖口、发、鞋、道具、target几何及binding未变；manifest除bottom哈希/bytes外逐项相同。[完整改动哈希](source-diff.json)。

[12兼容实际语义槽回放](compatible-slot-replay.json)：每个目标读取当前14个真实分层并按原次序重组，1×像素与各自存储的全装逐一相同，12个目标均为0像素差；记录各槽SHA与全装SHA。此回放为本地矢量合成复核，没有运行浏览器换装交互。

作者脚本与证据均仅存本目录：`author-edit.mjs`、`author-evidence.mjs`、`author-replay.mjs`。源稿根目录为 `D:/LLM-show/workplace/LLM-show-fashion/ai-workspace/workspace/grok`；未刷新共享catalog/运行时，未改抽样或种子，未签评或启动R28。

## 独立复验与剩余待核

先在1×核左髋仍以环为主、星底在后、菱坠向下；再于4×核三个露角有接点，孔内暗底和原斜杆未被新铜面堵住。对12兼容分别看实际衣片与手的遮挡，尤其body9/11的近手区域，不能为展示星底而挪手或补被遮星角。卸下bottom后新星底应随其消失。

此处正常尺寸仅数像素，最终星底识别强度仍待独立评委同位复验；本作者不据像素增量宣称缺陷已关闭。R26的胸口心形肤窗、双钟袖可见展开、发丝密度、衣裙表面褶节奏和近鞋中间面等其他建议本轮未改，继续保留待核。现有通过分只属于R26冻结稿，不转移为R27评分。

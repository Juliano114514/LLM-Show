# GLM · Classic R18

本轮集中实画耳侧双铃与腰间菱坠、链尾，保留 R17 困倦闭嘴定制、原动作、近脸手、抱书支点、当前袖面及裙面修订。交稿后停止，等待完整独立评审，无作者评分。

## 现场依据

- 基底为当前 R17 frozen 指向的 PNG；实核 headwear、bottom、top-arms、face 的 SHA-256 与 frozen.artwork 一致。
- 已读 R17 全部三节 24 项 observation/revision，本轮对应 fidelity 的 accessories 分件意见。签发报告 SHA-256：`2e7fd3250019b728fdca9ace950a0a61721c9c943f8a21ac08beecd972c04f86`。
- 本轮实际复看原作 `ai-reference/glm/standard.jpg` 和 `drawing-study/04-accessories.png`：双铃错高、各有吊环与底缝；腰饰按菱形、短链、垂尾依次连接。原作可见结构优先，不从生成参考新增隐藏挂点或补书后遮挡物。此前本会话已逐张看过 body-standard、A-pose 与四张拆解图。
- 读取 R18 原生签发校准及五套固定选择，seed `classic-regional-R18-5a690604918da1a6fd768ee9`；实际查看 N2、N3 accessories 原板和 N3 腰饰最近邻6×局部，取其细链与实体吊件分开、亮峰只停在转面的材料处理。原生色相未直接移入 GLM。

## 实画位置

1. **headwear `(86,70)–(95,80)`**：在原双铃挂点附近重分银灰球面；两铃保留错高，左球亮面和右球高光分别落点，中间短深谷打断原来的连亮块。球底各留短暗缝，不把球体当作竖条。铃下原垂带的间断处只补 `(88,78)`、`(94,80)` 两个连接像素，使小垂尾与球底相接；不是移动整副铃铛。
2. **bottom `(74,137)–(78,171)`**：现有腰饰轴上补短连接链，第一枚五像素宽银框蓝菱、第二枚较窄蓝菱和末端小菱分开；短链节错开亮暗，不连成整长等宽银线。末端两束短尾长度不同。保持原挂点和黑衣片边界；未在袖子遮住的腰部另造隐藏 Z 牌或大蝴蝶结。

所有绘制直接落在 140×226 整数像素，使用原配色范围内的银灰/暗蓝及原作蓝菱色。无高分辨率生成缩小、模糊、全图滤镜或重画姿势。

## 输出与哈希

| PNG | 变化像素 | 包围框 [x0,y0,x1,y1]（含端点） | SHA-256 |
| --- | ---: | --- | --- |
| headwear.png | 41 | [86, 70, 95, 80] | `eea847c2b7581af74cffbcfd8d6844cb73683fbc73a8fdb17e58a1a7ef5e7cbd` |
| bottom.png | 52 | [74, 137, 78, 171] | `26ea75a52ba0c81c6fc58e9dc701ed9e9205afe16c88eda92a5df46725515551` |

合计 **93 个层内像素**；均 140×226 RGBA。headwear alpha 只增加两个连接点，坐标如上；bottom alpha 变化 0，所有仍透明像素 RGB 变化 0。详细来源哈希见 `evidence/pixel-changes.json`。

`evidence/pixel-checks.json` 记录：headwear 在双铃框外逐像素相同；bottom 的 R17 上段主褶、y176以下全部返层/纹样/裙脚、R16压尾边保持逐像素相同。face、top-arms、body、prop、back 均未输出替换，近脸手/持书接点与袖面继承 R17。

ACK 原文件保持，SHA-256：`9a8ea9788a73f41b9fe39fb368a80d9b12a97907990ea802adbcbcb9b4f26fd0`。

## 已实际查看的证据

- [全身前1×](evidence/before-character-1x.png) / [后1×](evidence/after-character-1x.png)
- [前4×](evidence/before-character-4x.png) / [后4×](evidence/after-character-4x.png)
- [双铃前后12×](evidence/before-after-bells-12x.png)
- [腰饰前后10×](evidence/before-after-waist-10x.png)
- [本轮原生链饰6×](evidence/native-N3-waist-6x.png)

作者实际观察：1×下双铃仍处于原耳侧位置，整数倍可区分两个亮峰、暗缝及短连接；腰链出现独立蓝菱和链尾，而非一条连续银亮线。此为作者制图核对，不是本轮所有区域或浏览器独立验收；不得从本记录迁移旧评分。

`src` 只交两个实改现有 PNG，其他源层继承 R17。协调者负责 SVG、组合图、character/scene、freeze 及独立评审。本轮未写或运行测试、未构建、未调用 GitNexus、未提交。

余项仍包括长发等宽亮峰/外展次束、下缘返层厚度及肘端小硬弧、胸衬袖口细节点和原拇根负形；本轮未以配饰局部修订宣称其它余项完成。

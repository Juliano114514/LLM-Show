# GLM · Classic R19

本轮仅细化原作可见的胸衬竖褶节点及两处袖口厚边，保留 R18 双铃、腰链蓝菱、R17 宽袖腹和裙谷、困倦闭嘴定制、原姿势及书手接点。交稿后停止，等完整独立报告，无作者评分。

## 依据

- 源为 exact R18 frozen，实际逐项核对 top-body、top-arms、bottom、headwear PNG SHA-256 与 frozen.artwork 相同。
- 已完整签收并读取 R18 三节全部 observation/revision 与 regression；报告 SHA-256 为 `2c1123047d5ba9bd1a84ec4b37078aa3f35eaad25ba435e2b18cf66186b0e2aa`。本轮响应 garment-parts 的胸前纽褶/袖口多级边建议。
- 实际复看 `ai-reference/glm/standard.jpg` 和 `drawing-study/02-garment-parts.png`；原作白胸衬竖褶、领结下门襟小节点、贴腕黑边与白翻边是依据。遮住的胸衬/书后结构不另造。此前本会话已逐张查看角色 A-pose、人体标准与四张拆解图。
- 本轮固定 native seed：`classic-regional-R19-2b1281320bde902c4fe098b6`。实际看 N3 蓝青竖纹长袖、N5 工装夹克叠穿 top 原板及最近邻4×局部，借其竖向面节点与贴腕暗边/白衬/背暗分工；不移用原生色相、不修改原件。

## 实改

1. **top-body `(64,99)–(76,105)`**：在领结两侧、书口以上真正可见的两块白胸衬内补错长短竖褶；一侧为短灰谷、另一侧以白脊和浅灰边收尾。领结下保留一枚低饱和蓝灰门襟节点及短阴影，不把全部白胸画成等宽条纹，不延伸入书遮住处。
2. **top-arms 两个小框**：托颊袖口 `(56,101)–(61,105)` 分出贴腕暗边、浅色翻边和短背暗；抱书袖口 `(69,124)–(72,129)` 用深灰贴腕边、窄白返边及中间灰表现厚度。只改布料，不动肤色或手指位置，不扩大袖轮廓，不重切宽袖腹。

直接以整数像素实画在 140×226 PNG，无高分辨率生成/缩小、滤镜、模糊或全图调色。

## 输出及核对

| PNG | 变化像素 | 包围框 [x0,y0,x1,y1]（含端点） | SHA-256 |
| --- | ---: | --- | --- |
| top-body.png | 17 | [64, 99, 76, 105] | `0962d36c5b9b2984d4891668c1c9f86e0ab4abcf6ebf01bfb7311894a7f05b38` |
| top-arms.png | 24 | [56, 101, 72, 129] | `8cfafe0a8623017a8c3bff22a2095fcd085acf55532c059d3988f445f3fd8a90` |

共 **41 个层内像素变化**。两层均 140×226 RGBA，alpha 差异 0、透明像素RGB差异0。基底哈希及结果在 `evidence/pixel-changes.json`。

`pixel-checks.json` 记录近脸皮肤与手指、书底掌根、R17宽袖腹保护框逐像素相同。headwear/bottom/face/prop/body/back均未输出替换；双铃、腰饰、裙面、闭嘴困倦、书位和支撑姿势直接继承 R18。

ACK 原文件保持，SHA-256：`fd098b7d19e174793f5d8240cc8aadf33037da47a9efcb8ded069b0411765429`。

## 已实际查看

已查看最终全身 **1×、最近邻4×**，胸衬和两处袖口 **最近邻16×前后并排**。1×下未见手、书或袖面接点断开；整数倍可辨短竖谷、单枚门襟节点与布料返边的明/中/暗差别。这里只是作者制图观察，无自评分，不能代替独立区域及浏览器验收。

- [前1×](evidence/before-character-1x.png) / [后1×](evidence/after-character-1x.png)
- [前4×](evidence/before-character-4x.png) / [后4×](evidence/after-character-4x.png)
- [胸衬16×](evidence/before-after-chest-16x.png)
- [托颊袖口16×](evidence/before-after-raised-cuff-16x.png)
- [抱书袖口16×](evidence/before-after-book-cuff-16x.png)

`src` 仅交两个实改同名 PNG；其余层继承 R18。协调者负责 SVG、top组合、character/scene、freeze 与独立评审。本轮未写或运行测试、未构建、未调用 GitNexus、未提交。

仍未处理长发等宽亮条/外展次束、下缘翻层同宽、最小铃吊环/链节短空隙和拇根负形等已签余项；本轮不将41个像素的胸衬袖口细化宣称为全部细节完成。

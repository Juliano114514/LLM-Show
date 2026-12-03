# R14 GPT — 托云侧腕掌转面

作者：/root/gpt。只交 R14，不评分，不启动 R15。输入为 R13/gpt/src 的冻结同名层；收件 author-review-receipt.json 原样保留。

本轮完成一处：将托云侧掌根至腕背的等宽内阴影收为掌跟短暗楔和宽窄变化的暖肤转面。未把局部改色宣称为整条上臂/手部结构已解。

## 实际改层与坐标

坐标为 140×226 原生画布，原点左上，bbox 下列均含端点。

| 实层 | 改动 | 职责 |
|---|---|---|
| body.png / body.svg / body-design.svg | 18 像素，bbox [104,105]–[112,110] | 独立裸姿态；不是衣橱自动合成层 |
| top-arms.png / top-arms.svg / top-arms-design.svg | 14 像素，bbox [108,105]–[112,109] | own top 的 z85 袖腕及手臂；只改现有可见肤色 |

共同的 14 像素位于托掌掌跟/腕背：用短的两像素较暗楔、窄中间暖色和较宽浅色过渡，打断旧的同宽影带，保留掌向与原来托云接触。另有 body 独有 4 像素 (104,109)、(105,109)、(106,109)、(106,110)，补裸腕进入前臂处的连续转面；这些位置在着装 top-arms 上属于袖口，故没有照抄肤色穿过衣料。

所有改点均原本为不透明肤色；alpha 变化 0、外轮廓改点 0。指尖、掌外缘、y≤104 区域、x≥113 区域及近胸侧手臂完全未动。没有加粗腕围，没有改手指/掌向/托云位置，没有改袖口冷色像素、衣袖角度或近胸扶胸手势。

## 真源参照和图证

实际查看并逐字节保留的 1×原生参照：

- reference-default-bare-arms-1x.png ← R10/_review-base/assets-classic/base/top.png，取可见裸臂；衣料覆盖区不当作裸身结构依据。
- reference-native-01-1x.png、reference-native-14-1x.png ← 同目录 native-review/body-corpus/01.png、14.png，取可见腕掌短影与转面；同样不推断遮住的身体。
- reference-native-top12-1x.png ← native-review/top-12.png，核袖腔/袖口边缘。
- 另实际看 ai-reference/gpt/body-standard.png 的托掌朝向；未将木偶影色搬进肤层。

[1×前后与独立素体](comparison-1x.png)、[原生同尺度参照](native-wrist-reference-1x.png)。before/after-body-1x.png 与 before/after-top-arms-1x.png 是实际实层在同底色的显示；before/after-*-wrist-detail.png 为对应原生裁切的 16×最近邻放大。实际交付 PNG/SVG 均为 140×226，未由高精图缩小、未通幅锐化。

[整脸替换与还原](F1-face9-switch-1x.png) 顺序为 own、真正 native-face-9、own 还原；只替换脸层，不借此改动 R13 眉睑。

## 当前抽样实际显示与卸腿边界

按 R14 冻结 seed classic-R14-df4116e0fa45c58666cbba6e 制作作者静态诊断；不是正式运行时接入/独评。

- M1 只选 headwear，保原生 hair20/top20/lower9/浮晶17；本轮 body/top-arms 均不进入此样例。浮晶无握柄，不强补握持。
- M2 选 face+headwear+top+legs，留 hair16/native bottom8/肩邮差包3；top-arms z85 进入，作者前后整幅实际差 14 像素。邮差包按肩承背负保留原位，不把托云掌改成握包。[M2原装/卸腿前后](M2-selection-hidden-legs-1x.png)。
- M3 只选 face+legs，留 hair13/top4/bottom6/足旁运动包15；手边蓝包和握带属于 top4，均保留。此样例没有本轮 body/top-arms，作者前后整幅差 0；不拿它证明腕部修复已显示。[M3原装/卸腿前后](M3-selection-hidden-legs-1x.png)。

作者 M2/M3 组合取校准 actualLayers 的真实原生源和 z 顺序；原生合并 lower8/6 替换为真实 bottom8/6 z40、waist-context z29 和 own legs z30。卸腿图同时撤 own legs 与依赖的 z29 腰上下文，保留 bottom 和原位配件。配对原生卸腿图将完整 lower8/6 替为其真实 bottom8/6，不把仍含原腿的整张 lower 伪称卸腿。[N2配对原生](N2-native-hidden-legs-1x.png)、[N3配对原生](N3-native-hidden-legs-1x.png)。

以上为明示选层的作者诊断；不能替代正式 resolver 对其它派生支持层/接缝、同 seed 去 effect 对照及浏览器实图的核验。未重绑历史接触片，未为匹配哈希照抄旧补片。正式腿依赖与显示归协调员接入、固定 judge 核定。

## 保护、复验与未解

实际 PNG 核验：140×226 RGBA；同名 svg 和 design.svg 各自真实渲染，与各自 PNG 的 RGBA 通道差均为 0。R13 自有合成按原有图层次序复装，与冻结 character 像素差 0 后，才替换本轮实层作前后。最终 body 的 18 点与 top-arms 的 14 点均已复核，alpha/外缘保持；图证中的最终素体包含裸腕独有 4 点。

未输出或直接改 top.png、hair.png、character.png 合成资源。R13 face、R12 bottom、R11 hair-back、R08 hair-front、R10 top-body、legs、prop/双角均未改；R07 native-prop-1 的专用花束 body/arms/前握指原样保留，本轮 own 腕色不自动套入花束变体，亦不新增全池兼容声明。

仍未解：近胸上臂偏薄 [48,101,8,18] 与掌根紧折 [58,103,7,10] 本轮不改，需另有真实结构证据再做；托腕本轮只补局部小转面，掌腕整体仍待独评。旧领区银发/白袖近亮、部分下段发束/裙叠片及眉睑余项保留。人评要求的其它宽发面细丝与衣面受力不因本轮腕掌局部变化而宣称完成。

最终 SHA-256：

- body.png：670315e4e6be30e33693c89839ae00e9ee831151f93a66b3fbf2390acb84b4cf
- top-arms.png：5f73aaf3955c2bced82f70ea02a0b783bd381cae497194591d2dc998c90a2b24

仅 src 六个改动文件，未复制旧整目录，未动共享、评分、收件或未来轮次。交由协调员接入验 hash；作者至此停止。

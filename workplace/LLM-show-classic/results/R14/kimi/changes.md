# Kimi Classic R14 — 白箍扇齿、冷暖布面与局部卷边台阶

已完整收阅 R13 独评、措辞补件和人评后按授权绘制。本轮只交 `headwear.png/svg`、`hair-back.png/svg`，均140×226；收件文件保留。没有改R12手袖、R10裙或支持层。

## 实际改动与层序

### 白箍

先用现存 `headwear-design.svg` 在140×226原尺寸实际渲染，与R13选中PNG比较为 **0像素差**；再精确分出前两个白箍路径与后续蝶饰/月饰/棱镜/K挂件。后续原路径未改，按原有层次覆回，避免把白箍粗描盖住蝶饰。

白箍按原扇齿和冠弧在整数像素上重新绘制：浅顶峰、冷灰内谷、暖白布面、较暗转入边和衬边分别处理；不同方向边段的色深不同，不绕整件画统一粗线。实际改307个RGBA像素，其中176个alpha变化，范围x44–86/y37–58。新图是局部原尺寸重画，不是整体滤镜/阈值或缩图。白箍以下的后续饰件按原绘制内容保留；透明像素RGB清零后，与同名SVG逐像素一致。

### 卷边

只在两外卷四段回弧边缘重排111个RGB像素，范围x14–119/y128–154。按受光外侧/暗内回的方向分有限暗边和收笔，避免原浅灰缓边吞掉短台阶。**后发alpha整张不变**；R13高亮短峰（原不透明R≥225像素）保持，内面不被统一描边覆盖。R11右内束框x85–98/y90–141及后发y0–127完全保持，前发文件未写，右长非对称未变。

本轮先完成有可见收益的白箍与卷边，没有扩写白裙；白裙旧边/细层仍明确留在剩余项。

## 实际原生参照

同一冻结真实池的 **native-headwear-3 白色小猫渔夫帽**、**native-headwear-17 白色礼帽**，核白布分色、帽边冷影和有限颜色的曲线台阶；**native-bottom-11 落日蛋糕短裙**核布厚/叠级的分色关系。本轮没有拼贴原生像素或更换角色装束。三张原件1×与8×局部均实际打开看过，源路径/哈希随 `verification.json` 保留。

## R14本轮实际装配

使用共用 `resolveIterationLayers`、R13冻结角色items和R14固定计划重组。1×/4×原装、仅隐effect和F1正确native-face9整脸换入/恢复均已实际阅图；实际选择、层和哈希在 `author-resolved-layers.json`。这属于作者本地源图/装配验证，不是正式浏览器评分。

- **M1仅headwear**：native-hair20/top20/lower9和黄色水晶17保持。新白箍沿该短发冠弧，侧蝶饰按原根位；水晶是原位悬浮展示，没有新增抓握。可见263像素变化。
- **M2 face+headwear+top+legs**：保留native-hair16、bottom8和肩背邮差包3。新箍与长卷发相接，包/肩带原位；own下身支持只随本角色top+legs装入，没有挪腰包或改原掌。可见307像素变化来自白箍；本例没有选择AI hair。
- **M3 face+legs**：保留hair13/top4/bottom6和足旁运动包15；本轮两个新艺术件都未装入，改前后0像素差。胸前手握带的蓝包属于 **top4原绘**，足旁运动包15另为原生prop，不要求手握运动包。
- **F1**：新白箍与卷边均可见，共413像素变化。自有整脸/绑定表情→**native-face9**→自有恢复的本地三态已看。R12手袖、R10裙和掌足源文件未改；F1 y155–225与改前逐像素相同。

另保存实际旧R13 F1层清单的原装/去effect回放，作为含新白箍/后发的参照；不拿未装新后发的三混搭外推发丝改善。

## 真实双侧隐legs的依赖核查

对本轮M2/M3分别调用解析器的 `excludeSlots=['legs']`，同时解析各自纯原生侧，保存原装/隐腿及额外双侧去effect图并实看：

- M2混搭侧随腿卸下 `kimi-legs-0`（own支持）、`kimi-legs-1`（腿鞋）和依赖该选择的 `native-bottom-8-original-waist-context` z29；上身支持、原位包与新白箍保留。
- M3混搭侧无own下身支持，随腿卸下 `kimi-legs-0` 与 `native-bottom-6-original-waist-context` z29；原生top4的握带蓝包及prop15运动包保留。纯原生侧各自完整lower改为可见bottom分件。

因此这是按当前选择重新解析的成对诊断，**不能称除legs外所有层字节严格相同**；也不借此宣称其他历史腿源/花束兼容已获新独评。

## 验证、风险与剩余

已核两组PNG/SVG逐像素一致、140×226、层归属和保护框；白箍原设计可复现的拆层、后续饰件原路径及实际层记录齐全。白箍几何边缘改变需要固定评委在本轮两种实际原生发上复验；不能由更少浅灰像素自动判清晰度通过。卷边只是若干边段，未宣称全头外缘和所有卷数完全还原。

仍未修：白裙旧软缘/下白片和细衬蕾边、肩披/袖腹宽亮面、多级细卷数量、K矩形牌/可读K/短链，以及素体方掌/后膝带/短趾掌硬脊。R11根谷/内束与右长身份、R13回弧停亮、R12袖谷/原掌和R10裙保留。历史花束/其余组合与动效未新增正式验证。本轮不评分、不启动R15。

## 图证

| F1改前1× | F1改后1× |
|---|---|
| ![](evidence/F1-before-1x.png) | ![](evidence/F1-after-1x.png) |

| 白箍改前8× | 白箍改后8× |
|---|---|
| ![](evidence/headwear-before-8x.png) | ![](evidence/headwear-after-8x.png) |

| 新M1隐effect1× | 新M2隐effect1× |
|---|---|
| ![](evidence/M1-after-without-effect-1x.png) | ![](evidence/M2-after-without-effect-1x.png) |

| M2纯原生隐腿/隐效4× | M2混搭隐腿/隐效4× |
|---|---|
| ![](evidence/M2-native-without-legs-effect-4x.png) | ![](evidence/M2-mixed-without-legs-effect-4x.png) |

| M3纯原生隐腿/隐效4× | M3混搭隐腿/隐效4× |
|---|---|
| ![](evidence/M3-native-without-legs-effect-4x.png) | ![](evidence/M3-mixed-without-legs-effect-4x.png) |

| 原生帽3，同倍率8× | 原生帽17，同倍率8× |
|---|---|
| ![](evidence/native-headwear-3-8x.png) | ![](evidence/native-headwear-17-8x.png) |

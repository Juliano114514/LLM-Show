# 混元 Classic R14：局部发肤边、额缘与安静妆面

完整签收 R13 独评、wording-supplement 勘误和 R10 人评后，只按本轮授权处理头脸：保 R09 温和闭口、深眼与颏颈锚点，R11 主发和 R13 白裙。`src/` 仅交 `face`、`hair-front` 的同名 **140×226 PNG/SVG**，没有写合成 hair/top/character，也没有改共享资产。绘制源 `redraw_interface.py` 在原尺寸逐行指定局部轮廓与像素簇，未缩图绘制、全局锐化或套用原生脸。

## 改动与保护范围

| 实际层 | 差异 | 本轮处理 |
| --- | --- | --- |
| face | 146 px，x52–86/y50–81；118 px 的 alpha 改变 | 额头旧半透明外围收为明确暖边／肤面，保原实体头宽和行落点；短睑转面、下虹膜冷面、颊色和闭口暗亮有限细调 |
| hair-front | 147 px，x52–85/y59–87；132 px 的 alpha 改变 | 只重画脸旁与短刘海的局部内轮廓，将原半透明压肤带拆为短台阶、深蓝压影和少量冷蓝过渡；发冠、长主束和框外像素完全不动 |

- **额缘**：y51–64 沿原头部实体落点定暖轮廓，清掉外侧低 alpha 晕边，不整体放缩、搬脸或加宽额头。原有眉弧、眼位、瞳心及眼内主反光锚点保留。
- **妆面**：在 y70 附近用少量暖暗连接眼睑上方转面；y76 的下虹膜冷蓝短面保持深眼，未换绿／亮蓝原生瞳色。颊色为少数斜向暖粉簇和浅肤收笔，不画满颊腮红或厚眼影。
- **闭口**：原 R09 嘴线坐标仍为 (68–70,80)、(71,79)，只细分短暗线与下方两个浅亮像素；无口腔／露齿区，未变成张口或大笑。
- **发肤边**：逐行处理刘海尖与两鬓朝肤的一像素压边，末端错层，暖肤从发间显出；不把发际压低遮眼眉，不给整头套统一黑圈。工作框外 RGBA 逐字节不变。
- **颏颈保护**：face 的 **y82–89 全行逐字节相同**，下巴及颈连接不挪。top-body、dressed-underlay 的颈侧／围巾旧支持未动；本轮不能宣称颈侧、蓝白胸袖旧柔边全修。

## 真实原生妆参考

实际打开以下本地 GIF 首帧并按 140×226 及最近邻 8×比较，没有参考改色或直接贴脸：

1. **native-face9／魔法绿**：短深睑、肤缘台阶和眼口色簇的收放；不借用绿瞳、张口或高饱和颊妆。
2. **native-face13／蓝瞳腮红侧眼**：眼周暖面与深瞳、鼻口附近小亮面的区分；不移植侧眼或夸张腮红。
3. **native-face17／天蓝眨眼**：首帧眼内反光、暖肤转面和嘴角短色簇；不照搬其亮蓝眼或绑定动画。

原文件位于 `qq-show-classic/makeup/`，源 SHA-256 在 `verification.json`。五栏依次 face9、13、17、R13 混元、R14 混元。

![真实原生与前后1×](evidence/native-faces-before-after-1x.png)

![真实原生与前后最近邻8×](evidence/native-faces-before-after-8x.png)

## R14 固定实际层与接口复验

seed 为 `classic-R14-df4116e0fa45c58666cbba6e`。读取当下 `formal-sampling.json` 的 `nativeCases`（没有另设 calibratedNativeCases），实际件与本轮授权一致；读取 R13 冻结角色 items，通过既有 `resolveIterationLayers` 解析，只在作者诊断渲染中替换本轮两个源层。完整基线和 `effectiveAfterLayers` 见 `diagnostic-layers.json`，未另抽样或写清单。

- **M1：仅 headwear**。保原生 hair20/top20/lower9、悬浮晶17。本轮 face、前发都未装，前后 PNG **零差**；不把本轮头脸改动记入该例。
- **M2：face＋headwear＋top＋legs**。保 hair16、bottom8 与肩包3。R13 top 的 dressed-underlay z22.5 仍为上肤，原生 bottom8 的腰部支持 `lower-8-waist-context` z29，自有 legs z30、原生 bottom8 z40；没有把当前角色白裙混入本例。新脸 z60 在原生发前片 z80 下，额、鬓、耳颊、下颌到围巾颈口连续，无双脸。源额头多被原生发遮住，原装及隐 effect 均只见 **28 个**妆面改动像素。肩包按肩带至腰侧包身的真实佩戴看，不强加握持。
- **M3：face＋legs**。保 hair13、top4、bottom6 和足旁运动包15。原生 `lower-6-waist-context` z29、自有 legs z30、bottom6 z40；新脸只见 **30 个**改动像素。头脸与原生发、颈肩连续，原生 top4 的胸前蓝包属于 top，**不是 prop15**；prop15 为足旁运动包，不要求空掌提起它。
- **当前 M2/M3 隐腿诊断**：用 resolver 同时隐 effect／legs，角色 legs 和相关 z29 原生腰部支持随依赖卸装，衣裙和上身保留；未见 top 或原生裙带回重复腿／黑鞋。依赖重算有其它层同时改变，不能称只删腿图且其余所有层严格相同。图证仅证明本次实际接点，不外推所有腿池。
- **F1 全套**：本轮两个源层都实际装入，可见差异 **174 px，x52–85/y59–87**；其余源改动被前发／邻层遮住。只有一套五官，颏颈位置、红围巾、企鹅／蓝圆件、腰掌与垂掌、R13 裙保持。自有脸→**native-face9 整脸及绑定表情**→恢复看 1×及3×，未见双脸／断颈，恢复 PNG 与新 F1 字节相同。
- **旧 R13 M2 回归**：该例原生 face7/hair8、赤足腿1 与胸针5保留，未装本轮 face／前发，前后零差。旧袖裙、原生赤足和胸针挂点不因本稿改变；它不代新 R14 M2。

以上均为作者静态 PNG 诊断，未冒充正式浏览器取证或独立评委签分。

## 1×与最近邻前后图

每对左 R13、右本稿；第一行依次 M1、M2、M3 前后，第二行依次 F1 前后、face9、恢复、旧 R13 M2 前后。

![三例1×](evidence/actual-cases-row1-1x.png)

[三例最近邻3×](evidence/actual-cases-row1-3x.png)

![F1整脸切换与旧例1×](evidence/actual-cases-row2-1x.png)

[F1整脸切换与旧例最近邻3×](evidence/actual-cases-row2-3x.png)

![前发内缘最近邻10×](evidence/hair-front-before-after-10x.png)

![F1头脸实际邻层最近邻10×](evidence/F1-head-10x.png)

![M2原生hair16下头脸最近邻10×](evidence/R14-M2-no-effect-head-10x.png)

![M3原生hair13下头脸最近邻10×](evidence/R14-M3-no-effect-head-10x.png)

[脸源1×](evidence/face-before-after-1x.png) · [脸源10×](evidence/face-before-after-10x.png) · [前发源1×](evidence/hair-front-before-after-1x.png)

以下每组三栏为隐 effect 前、后、后稿再隐腿；先 M2 后 M3。

![当前腿支持1×](evidence/current-leg-support-1x.png)

[当前腿支持最近邻3×](evidence/current-leg-support-3x.png)

## 验证和剩余

两张 PNG 均为 140×226；SVG 是原尺寸整数色簇路径，没有嵌入位图。项目 sharp 实际栅格化后，两层的 alpha、不透明 RGB、半透明 RGB 差异均 **0**，叠灰底最大通道差也 **0**。未写测试代码。

仍待处理／未覆盖：

- 本轮只解决脸旁发肤带、额缘及有限妆面。颈侧旧支持、蓝白胸袖和部分袖缘仍浅软；未改这些源层，不能把脸际局部锐化当成全衣锐化。
- R11 两侧后长发仍有宽暗长片、宽尖尾和次束细丝不足；本轮没有重画冠顶／长主束，不宣称整发完成。人评的大块发丝问题继续保留。
- 浅蓝胸腰、部分黑袖长面次折仍简，白裙外侧长谷较规整、更多可证细内衬和独立小饰线尚未齐。R13 新中央次折和细内衬原像素保持。
- 素体腰掌三叉橙线、垂臂长影、外展前掌薄尖未改。body、legs 与 dressed-underlay 保持原稿及职责，不用衣遮或本次脸妆推断已修。
- 只核本轮三例／F1、实际腿依赖、整脸切回和旧 R13 M2；未审动效帧、未抽中组合和完整历史兼容。

交付、原生源及受保护各层完整 SHA-256 见 `verification.json`。收件文件原字节保持，SHA-256 `6f15cc3eac41db8d17269c5cbf9c1a77082e3551615607952e91e4e934b53a7b`。只写 R14/hunyuan，交回立即停止，不自评分、不启 R15。

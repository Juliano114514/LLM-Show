# Qwen Classic R14：披袖里衬、受力短褶与发袖压叠

作者 `/root/qwen`，以 R13 冻结源为基线。本轮只交实际修改的 `src/top-body.png` 与同名 SVG，均为 **140×226**；没有写合成 top/hair/character、原生或共享资产。未自评分，交稿即停止，不开始 R15。

## 真源与选择

已完整接收 R13 独评、wording-supplement 勘误及 R10 人评。本轮选 P1 披袖受力及内衬厚边，同时局部处理 P2 发袖同深；保护 R13 已认可的安静短口角、R11 白襟和 R12 裙下层次。

- 实际看 `native-top-12`：弯臂处的短压褶、屈肘拉点和不等长褶尾。采用受力方向，不复制玫瑰花色。
- 实际看 `native-top-18`：袖腔压暗、卷返边的窄亮面及其内侧暗厚面。采用小画布层序，不把工装硬布照搬成蓝披袖。
- 同版 standard 的持扇一侧垂袖和另一侧袖腔，与 A-Pose 正/侧/背中的蓝色内返层、尖披片相互核对。白襟、蓝布与金边分别保留原材质语义。肩后隐藏接缝仍属推定。

![真实原生上衣1×与最近邻3×](evidence/native-tops-1x-3x.png)

![同版标准立绘查源，预览尺寸](evidence/standard-source-preview.jpg)

![同版A-Pose查层序，预览尺寸](evidence/a-pose-source-preview.png)

## 精确改动

总计 **226 个不透明像素**，半开改动框 **[43,110,103,147)**，alpha 改动 **0**。逐坐标、两格式 SHA-256、真实引用及保护源哈希在 [artifact-checks.json](artifact-checks.json)。

- **左垂袖 116 像素，约 x43–54/y122–145**：从已有屈肘/袖口拉点向下延展主折返面，宽处转入窄脊，次褶提前停止；下端回折亮唇下接短暗侧面，构成内衬厚度。中间色桥接蓝布转面，边缘保留单像素台阶，不增加平行贯穿全袖的等长白条。
- **右袖里衬 85 像素，约 x92–102/y132–146**：上段加短压褶的凸面、谷影和终止；腔口侧面折下，内边较暗，反射面更窄，保留腔内原深色，不把袖孔填成亮块。
- **肩后发袖邻界 25 像素，约 x89–96/y110–122**：只在衣片侧压暗斜向接触边、用相邻中间色桥转入布面，并提前停止旧亮峰。头发像素和轮廓未改；这只处理局部接触，不宣称整个旧 F1 同深问题已关闭。

金边、皮肤、原 alpha 轮廓、x60–78 白襟区逐像素保留。没有改变肩肘腕锚点、握扇/提包接触或新嘴角。

## 1×与整数倍复验

1×从左到右：R13 own、R14 own、静态换 face9、R14 M1、M2 前后、R14 M3。作者诊断图只额外隐藏 effect，以便核主体；原生背景、aura/back 与原位道具仍保留。静态装配不能替代固定评委的浏览器换脸三态签证。

![原尺寸全套及本轮实际源混搭对照](evidence/before-after-cases-1x.png)

![独立衣层/全套/M2最近邻4×前后](evidence/lining-before-after-4x.png)

本轮作者装配按 R14 calibration 的 actualLayers 与冻结 nativeSelection 核对：

- **M1** 只装 own headwear；保 hair20、完整 lower9、黄色悬浮晶体 prop17。悬浮晶体不要求手握。
- **M2** own face/headwear/top/legs；保 hair16、原生 visible bottom8 和斜挎邮差包 prop3，包原位 z100；原完整 lower8 改用其真实 visible bottom 分片，卸原 legs8，不保留依赖原腿的 generated patch。own top-body z50、top-arms z85；本轮仅改前者。
- **M3** own face/legs；保 hair13、top4 自带胸包带、visible bottom6、地面运动包 prop15。未把胸包带当掌握道具，地面运动包无需手持。没有 own top，不以其作本轮衣改收益证据。
- **F1** 本轮 own 全套诊断保 R13 face，新 mouth 11 像素源 SHA 不变；另附指定 face9 静态替入图，正式真实恢复由评委完成。

另以 **R13 旧 M2 actualLayers** 原样回归，只替换新 top-body、隐藏 effect：保 native hair8/face7/legs1、蝴蝶胸针5、own 帽/裙和旧 z31 `lower-1-interface-patch` 依赖。左里衬新层仍可见，原衣手/裙腿接口未移动。

![旧R13 M2同坐标1×与4×回归](evidence/old-r13-m2-regression-1x-4x.png)

## 资产自检和边界

- SVG 为原生像素 run 路径，无嵌入位图。用 **PyMuPDF 1.27.2.3** 以 140×226、graphics AA=0 实际渲染，与 PNG 比较：**RGBA 差异0像素，alpha差异0**。渲染图保留 `evidence/top-body-svg-render.png`。
- `src` 恰有 top-body PNG/SVG 两个文件；R13 全部源文件 SHA 与改前记录相同。R13 face、R10 发、R11 襟、R12 裙、身体、手、扇包和历史花束三层均未写。
- `author-review-receipt.json` 前后 SHA 一致：`a5c9017e978f9628ee27ba37d30ebd3093e9b135d7e7587aea9caf4afd737e73`。
- 以上是作者静态图、格式和保护范围复核，不是独立评分、完整池兼容或正式浏览器切换验收。未写测试、未构建。

## 仍未解决

- 原作前襟结扣/外袖整体层数仍简；本轮只补蓝袖内返面，没有据局部226像素宣称 CR4/C5 全部关闭。
- 侧后多级细卷、少量下段平行峰未画；局部发袖压影是否足够，仍交固定评委在 F1 1×判断。
- 近肘肌腹短、扇腕掌根紧、后踝足背等宽影、圆鼓包仍方小袋，均保留未解。R13 已关闭的旧“嘴平”和 R12 已认可的裙下层次不重新列为未修。
- 历史花束变体、动效及未抽组合本轮没有新增全池实测；标准脸/表情真实换回、正式三例与全套仍待固定评委签发。

交回后冻结作者输入，不评分，不开始 R15。

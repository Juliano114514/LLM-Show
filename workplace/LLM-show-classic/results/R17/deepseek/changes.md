# DeepSeek Classic R17：蓝前片主褶与托掌短面

基线为 exact frozen R16（completeHash `f6aeead7256a0254a345f3edd0561c8f87f17e766df16b049c02e5319f3e959e`）。完整 R16 独评签收见原样保留的 author-review-receipt.json，报告 SHA-256 `02bd9a2a7c2cbf0e6c7841b8e08211e28dbce14387e8eb2a0b4ba2eea9032e85`。本轮按集体放行处理最高优先级，未自评分。

## 交付改件

| 原有 PNG 层 | 改动与包含端点的范围 | 实际画法 |
| --- | --- | --- |
| bottom.png | 414 点；x48–94/y168–199 | 蓝前片以 x74–81/y168–174 的上部牵引点向下展开，归并为三组宽窄不同的主褶体面，先留中间面与谷腹，再放三段短亮脊；不继续画长而等距的细丝。左邻深裙 x66–70/y169–189 合并细亮阶梯为单个宽折面。白下衬 x48–94/y189–199 调整几组长短和深浅不同的叶内面，部分亮齿退为浅紫中间面，保留既有外轮廓。 |
| top-arms.png | 8 点；x105–108/y108–110 | 只在已有托掌肤面调整短接触影和暖浅掌面，使硬碗底与软掌面在同坐标分开；碗、手指、袖口轮廓及抓握点均未移动。 |
| body.png | 同坐标 8 点；x105–108/y108–110 | 将同一托掌短面同步到独立人体，不改变关节或掌形。 |

三个 PNG 均为 140×226 RGBA，alpha 变化均为 0，所有改点在原本不透明像素内。鲸徽及其保护框 x62–78/y150–161 RGBA 变化为 0，金纹暖金像素变化为 0。当前脸、饭碗、碗沿、指尖、提裙接点、姿势和侧别保持。

- bottom SHA-256：`cdfbf4e609030c3f8c26ad5f3642ae51ffab4c227ec694533b1f7d494d6f4a46`
- top-arms SHA-256：`c19477a4eb8c554500de058b4f6e5a50af41b17b879686c8c437ef762e08c49d`
- body SHA-256：`cf1528f6ec0df97a0c0c2bdaff51d995acd3f26da997dfc63fed6a09e75bc1b2`

## 参考、核查与边界

沿用已逐张核过的标准版立绘、四组分解图和 R16 独评图证；本轮实际查看 R17 原生 N1 bottom（落日蛋糕短裙）、N3 bottom（卡其工装裤）的宽褶体面及 N2 wrist-2 的掌袖短转面，并查看当前 bottom、top-arms、prop 同坐标放大。没有复刻原生图。

已实际打开下列最终前后图：整身原尺寸与4倍、裙片10倍、托碗手16倍，均为最近邻；前后使用同一 R16 fullLayers，只有本轮改件被替入，对称移除 background/aura/effect。其用途为作者静态比较，不代替协调员新 SVG、canonical 整图、冻结或正式浏览器独评。

R16 全部原 artwork 源哈希仍与 frozen.json 对上；当前 face 为 `9800fc606fd17b670650c832c1658634b2f9bbbf2b75c91366420cfb454e3a4e`，prop 为 `e9d119ce5ed37633a63aaae5d3305b5c8600cb8fad7fa053211b15252267bba1`，top-body 为 `2aa31bd82c6435f98effd08e7d7e81f3e17f81f837d86e27926d0192f07937de`，均未改。袖腕结构、肘踝几何、胸前褶、金纹数量和后发细纹本轮不扩改，不声称解决完整 R16 所有意见。接触片原源未重新绑定。详细逐像素数据见 evidence/pixel-checks.json。

![同层静态整身前后：左前右后，1×/4×](evidence/whole-before-after-1x-4x.png)

![蓝前片与下衬前后：左前右后，10×](evidence/bottom-before-after.png)

![同坐标碗/掌/袖前后：左前右后，16×](evidence/palm-before-after.png)

仅交付三个 changed existing PNG、本说明及紧凑图证；签收回执保持原样。未写测试、未提交、未签分，停笔等待独立 R17 评审。

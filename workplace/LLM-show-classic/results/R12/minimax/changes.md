# MiniMax Classic R12：胸中压折、袖口暗腔与粉里片

状态 `ready_for_independent_review`。R11完整独评、全部意见和人评已实际签收，R12原生校准后获得授权。本轮只写本人R12衣层，不评分、不启R13；原收件文件保留未改。

## 图层、局部和实际变化

输入为真实 `R11/minimax/src`。仅交同名 **140×226 PNG+SVG**：

| 文件对 | 变化像素 | 半开变化框 | alpha变化 |
| --- | ---: | --- | ---: |
| `top-body` | 136 | `[56,95,97,167)` | 0 |
| `top-arms` | 31 | `[31,82,108,105)` | 0 |

PNG SHA-256：

- top-body：`a11f2ddad6dde15d419d1aa956b35308f18b17de852908be6a26f34823d917f4`
- top-arms：`2ece51615b4e06962c3e3b88d55f26fb26083536c35ec6694851f3d74399bdff`

完整源/输出SHA、alpha与框见 [layer-checks.json](layer-checks.json) 和 [sha256.json](sha256.json)，绘制源本见 [author-r12.py](author-r12.py)。数量不代替视觉裁定。

**胸中浅面与肩缝。** x64–75、y102–110从现有翻领拉点安排浅压面、向内回折的短次褶及相邻窄亮，打散原单片浅面；左肩 x56–59/y95–101、右肩 x81–83/y97–105补短接缝压影和内侧转面。保留衬衣较宽而缓的乳白反光，未用金属式满宽亮条。没有移动肩点、颈带、领口或身体。

**两袖口。** 图左 x31–36/y82–89在已有布面内部加短暗腔和相邻翻边亮面，让厚边围住原腕轴；图右 x104–107/y98–104补袖口后缘、内腔和前翻口。只改原不透明布像素，外轮廓与alpha逐点不变，没有新画皮肤、拓宽袖口去遮腕，也没有在生理手腕上画横贯暗带。指向掌指/托贝壳掌与手臂皮肤层未改。

**右侧粉里片。** x90–96/y145–166用较深的折返面、短下折影和断续窄反光区分内衬与外粉片，保留现有衣片边界、悬垂方向与外缘。它比衬衣中央浅面有更窄的反光，避免全部衣面使用同一明暗宽度。未改格裙或在腰挂前层补假线。

本轮没有缩制素材、全局锐化、统一加粗、随机撒点或透明度滤镜。两层alpha均不变，原曲面轮廓仍由既有衣片承担。

## 真实原生来源

已实际重看当前冻结原生底库：

- `native-top-12`：`R10/_review-base/assets-classic/native-review/top-12.png`，参照屈肘短受力折、袖口到裸腕的前后关系。
- `native-top-18`：同目录 `top-18.png`，参照肩缝、内衬压叠、袖腔厚边及反光宽窄差。

两份实际源SHA记录于 [case-checks.json](case-checks.json)。只参照相符的结构和像素尺度，不复制原生衣片，也不把宽袖当裸臂尺寸。

- [胸中前后及两款原生对照4×](evidence/chest-before-after-native-4x.png)
- [图左袖口前后8×](evidence/left-cuff-before-after-8x.png)
- [图右袖口前后8×](evidence/right-cuff-before-after-8x.png)
- [右粉里片前后8×](evidence/right-lining-before-after-8x.png)
- [两衣层原尺寸前后](evidence/two-layers-before-after-1x.png)

整数倍图均最近邻；创作和输出仍为140×226。

## R12真实装配复验

[author-cases.mjs](author-cases.mjs) 采用正式 `resolveIterationLayers`，读取R11冻结角色与R12固定seed `classic-R12-8007494a9f09c262e1966e1e`；只在原top-body/top-arms层位替入本候选，未改resolver或选择。实际层表见 [case-layers.json](case-layers.json)。

| 当前案例 | 实际保留与替入 | 全图变化像素 | 观察边界 |
| --- | --- | ---: | --- |
| M1，仅AI headwear | 原生hair19/top18、完整lower19与邮差包3 | 0 | 本轮不改帽，整图逐RGBA保持 |
| M2，face+headwear+top | 原生hair10、完整lower17、粉迷你包2 | 139 | 变化仅 `[31,82,108,167)` 衣框；细肩带仍从原肩胸邻区下挂至腰包，腕/肩及原生裤腰相接 |
| M3，top+bottom | 原生Bob4/face16、legs16、随身听13 | 85 | 变化仅 `[31,82,108,152)` 衣框；格裙与原生腿仍接合，耳机/细线/腰屏按穿戴用途原位保留 |
| F1 | 本角色全套 | 107 | 只在衣框变化，脸、橙卷、格裙、指向手与托贝壳动作保持 |
| F1换native-face-11 | 官方整脸/绑定表情 | 107 | 同衣框变化；恢复本人脸后对新F1差0 |

M3实际层中除 `native-legs-16` 与格裙外，仍含归属本人bottom的既有 `generated-interface` 支持。它计AI接口责任，不冒充纯原生；本轮未新增、移动或修改该支持/卸装依赖。当前观察不能外推其它原生腿组合。

已实看完整1×、同坐标双侧仅隐effect以及保留prop的衣/包带/腿裙4×：

- [四例和官方换脸前后1×](evidence/cases-before-after-1x.png)：每组左前右后，依次M1/M2/M3/F1/换脸。
- [M2衣、腕口、原生粉包带及裤腰4×](evidence/M2-cloth-strap-lower-4x.png)
- [M3衣裙、原生腿16与随身听4×](evidence/M3-cloth-strap-lower-4x.png)
- [F1衣袖及接触4×](evidence/F1-cloth-strap-lower-4x.png)
- [M2隐effect前后1×](evidence/M2-hide-effect-before-after-1x.png)
- [M3隐effect前后1×](evidence/M3-hide-effect-before-after-1x.png)

细节图对前后隐藏相同背景、背饰、发及特效以露衣料接口，保留佩戴prop原位；完整图保留全部正式选择。未强加手握佩戴包、随身听或其它腰挂物。本轮未见局部改动导致的新腕口/肩口断接、重复腿或包带位移；独立评分与正式浏览器验收交固定评委，以上只是作者诊断。

## 保护、检查与限制

- R09脸源SHA仍 `e62cd7c8…a747e08`；R11前发 `867e8a50…95de6a0`、后发 `13796876…a0b9322`、帽 `cd5c6884…abffe03`，本轮没有写入这些层。
- 曲面格裙仍 `8882c8e4…fe17672`，独立legs仍 `c146dc7d…536c12a`，支持肤仍 `da7a43e5…ee4f322`；y145以下支持肤非零alpha数仍0，未把旧腿带回top。
- 两组PNG/SVG均140×226。SVG为整数行路径，无位图内嵌；重渲染不透明像素与alpha一致。继承半透明边缘RGB有量化差：top-body56像素、top-arms48像素，未声称全RGBA一致。
- 实际变化框、源本、复原差和层身份见 [case-checks.json](case-checks.json)。不以像素数量、进程成功或局部图宣告整体达标。
- 没有改原生资源、其它角色、裸体结构、手/道具、装配器、收件文件或下轮产物。

## 仍需交接

- 胸中/袖口及右里片已有本轮局部绘制，袖其它小压边、侧背/粉里片更细层次、鞋口厚边/足背短反光和格裙细织纹仍简化，不宣称全衣材质已完成。
- R11橙卷主谷/短峰保持，但少数发根/侧卷宽转面、次束细丝及帽冠旧软边/粉垂饰缘仍需后续实看；本轮未以改衣替代发帽残差。
- 指向前臂近肘均细、后踝跟弓前掌窄钩和短肤影不足未改，独立body仍需按Default/木偶处理。
- 浮胶片小窗、腰设备刻线尚未细化；需按原作信息主次，不均匀撒点。
- 历史花束、only-legs/仅top及其它旧接口本轮未新正式浏览器回归；当前佩戴包/随身听与腿裙关系不代替历史握托证明。动效及未抽组合未审。

交回后停止写入，不评分，不开启R13。

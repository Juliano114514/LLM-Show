# GPT Classic R12 · 裙下叠片与内衬厚边

署名：`/root/gpt`。以R11完整独评和人评为输入，本轮选择裙下宽浅面这一项实做。只写本人R12；原 `author-review-receipt.json` 保留。作者稿现冻结，不评分、不启R13。

## 本轮绘制

交 `src/bottom.png` 与同名 `bottom.svg`，140×226 RGBA。相对R11实际变化 **171像素**，含端点框 **x79–98 / y162–204**。

- 在原主垂向上，把中下段近齐浅面拆成外叠片、压边谷和后侧内衬面；亮唇宽度随回折变小，叠边有短暗厚面。
- 下侧内衬沿独立弯向收束，不把整片画成同宽亮条；以连续分色面和短次折接到原R09主褶。
- 中央结纹主体 x82–90/y187–197 与裙脚饰纹 x93–113/y197–213 保护；首稿覆盖了结纹相邻5枚原暗像素，已恢复。
- **alpha变化0、原占层轮廓边线变化0；y0–161所有RGBA像素差0。** 因此R09腰束、腰口/裙腿边色、开衩剪影及上段链饰不动。此轮改变的是片内折面和内部叠边轮廓，没有把保持alpha误称为新外剪影。

原尺寸直接绘像素簇；未用高精缩图、模糊、全局锐化、等距亮条或撒点代替布面。

## 实际参考

已查看同版 `ai-reference/gpt/a-pose.png` 的前/侧/背：外片覆盖里层、边缘回卷和下垂关系；本轮仅转译下段可证的叠压，不声称补齐全部裙片。

角色目录保留冻结原生原字节1×PNG，`reference-material-1x.png` 单件始终140×226：

- `bottom-11`：起褶、逐层叠边暗谷与厚唇。SHA `8b3e2b9774b606d73176ae08118cc80463535b30e33529be483188772cd8dc9f`。
- `top-12`：短受力折和压叠，源色不移植。SHA `0254c6abae45ed15c16e4a10d397ae2ef2d162e8a9bca24795d0dc5596ea42b9`。
- `top-18`：内外翻面和厚边分色。SHA `6db08b3cd6d1adff4381ab047a4b3ae4cf710293d8c062729205549b30cea930`。

来源均为 `R10/_review-base/assets-classic/native-review`。新稿保持白/淡紫衣料色相及原饰纹。

## 实际层与作者复查

- **F1**：R11原层重组与冻结character为0像素差。`before/after-1x.png`、`comparison-1x.png`、`before/after-bottom-detail.png`、`before/after-character-detail.png` 为本轮同坐标对照；细图只作8×最近邻放大。已逐张查看下段叠边、结纹、开衩和衣手发相邻关系。
- **指定face11检查**：`F1-native-face11-1x.png` 只换入真实原生整脸PNG，头发/颌颈和身体图层保持；本轮未改脸，不将作者静态图代替正式换脸三态验收。
- **M3静态源层检查**：从R12 N3校准实际层列表保留背景8、aura4、back11、原生face16、Bob4、headwear14、随身听13及effect15；移去原生合并lower16和top14，放入真实 `legs-16.png`30、AI bottom40、R10 own top-body50/top-arms85。没有使用own legs，没有把随身听改成握持物。`M3-before/after-1x.png`、`M3-protection-1x.png` 及4×细图已查看。
- 上述M3是作者从真实源拼出的静态诊断，**没有注入正式resolver派生z31支持**，不据此宣称新裙/原生腿接口通过；正式实层与依赖诊断交协调员及固定评委。真实legs16 SHA `474caaa8c72055b6425aa7cb47687f9a65734682c85ddeadb00ee9c3f88de050`。
- 冻结seed `classic-R12-8007494a9f09c262e1966e1e`。M1只headwear、M2为face/headwear/top，均未装AI bottom，本轮裙改不计入这两例。

## 保护与指纹边界

其余层继承R11，不复制覆盖：R10衣身 `7fce15c7…83ffb9c`、袖掌 `6ca36548…9786a5`；R11后发 `33aa53f0…15bf5e`；前发 `c629bb0a…863f0d`。双手、蓝云、角翼尾、脸及花束专用三层均未改，不宣称历史花束层本轮再次验收。

新bottom哈希仍会改变接口输入指纹，即使alpha/接边未改也不能直接换SHA复活旧片。本轮没有改接口JSON、共享装配或原生池；M3的native-legs16派生支持必须按新真实底图由正式流程核对。

- 旧bottom SHA-256：`479d8e92b07015a77e57e20b0f3342bc874d189c93f7f06e7cde9e1506207370`
- 新bottom SHA-256：`69f920650b4d8f0c4176687bac62076c4c9bba439b92b31a780c932000f8fcb9`

Sharp实际渲染 `bottom.svg`，与PNG **0 RGBA像素差**。`src`仅两个新文件，没有合成character/top/hair，没有动收件。

## 残余

本轮只补下段折面/内衬，不宣称A-Pose所有多级裙片已完整还原；其余裙片层序仍由评委核对。近胸上臂薄、掌根紧折、托腕等宽影、近领发袖短段同亮、其它侧下发回旋及上睑稍精神均未修。是否改善C5/CR4和本轮各混搭，须以正式浏览器实际图证独评；动效、未抽中组合仍未审。

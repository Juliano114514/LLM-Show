# 腾讯混元 · 最终 R25 作者交稿

本批最终 R25 只完成本角色作者稿。没有抽样、评分或开启额外轮次。

## 精确起点与选项

从已采用并签发的 R24 `ai-workspace/workspace/hunyuan/r24-standard` 推进，输入 `62dc9c3f45b3672a3b5c803dd0e0245da880a1a4cb453ef1f55fba23cb450933`。已复读 R24 signed review 与 feedback，开始前逐项核源文件与采用清单相符。当前工作稿为 `ai-workspace/workspace/hunyuan/r25-standard`。

本轮选择 **白裙与前片的宽直亮带、垂向受力和薄边** 这一项完成改稿。R24 已关闭的披衣回卷不再改；没有把裙腰纹、头发、靴珠等其他余项混入本轮。

同版依据为 standard.jpg、drawing-study/02-garment-parts.png 与 03-dressing-sequence.png：白前片独立盖在长内裙上，腰处挂点较窄，长褶向下渐散，片底有薄回边而非粗硬环。原生比较实际查看 `research/native-material-units/sources/1017290-421/original-frame.svg` 的原始白长裙、对应 source-proof 与元数据：其长渐变面从原腰到原低摆保持完整长度，明暗和回折疏密不等。它只作白料长褶比较，没有裁切、描摹、拉伸或移植原路径、蕾丝与玫瑰造型。

## 当前修改

- 去掉旧前片五条贯穿到近底摆、对比偏硬的白/灰肋带。新褶从各目标原腰根出发，区分偏侧长谷、中段逐渐收掉的软谷、远侧缓转面；宽度与消失高度不同，不再都以等长亮带收在片底。
- 细窄回光只出现在部分弯面和较短区段，根部短压痕与下部软转面分开。前片整体浅色光场连续，保留薄白料的体积，不以条纹填满整片。
- 前片底部的承托影变薄，近侧与远侧两处折返厚度和位置错开，移除原两处较宽的灰色胶囊状块；内裙露出段的暗面减弱，与前片的薄边分开。
- 标准与 12 个实际兼容 bottom 一起修改，褶面依据每个现有腰幅及前片左右范围落笔，没有以标准站姿去改变原生腿或脚。
- 实际闭合裙外包络、白前片轮廓、挂腰和底摆外形全部保留。R24 披衣卷边、灰里对白前片的接触影及其裁切，R23 红围巾、双手/算盘、头身、前后发、金簪和靴完全不变。

## 实际查看的证据

- `author/standard-before-after-1x.png`：R24 与最终 R25 全套正常尺寸。
- `author/native-before-after-skirts-1x.png`：原生 1017290-421、R24 单裙、R25 单裙，同一 140×226 舞台 1×。
- `author/native-before-after-skirts-6x.png`：上述三份原始矢量在同一 6×倍率的裙部窗口，正常原长渐变可直接对照。
- `author/cloth-contact-before-after-6x.png`：白料褶源、片底、内裙露出段，以及 R24 披衣卷口接触保留。
- `author/compatibility-12-1x.png`：12 个实际兼容件，依左至右、上至下为 native-body-1～12。

以上图证均实际查看。软化后的主面和不等长回光在 1×可见，6×用于核薄边与局部转面。这里只是作者检查，没有代替正式审核台验收。

## 静态核验与精确差异

204 SVG 实际通过 XML 解析、现有路径命令检查、重复 ID 和悬空引用检查。16 文件变化为标准 bottom、12 姿态 bottom、完整 character，以及 integration.json 和 compatibility/manifest.json。详见 `author/exact-asset-diffs.json`。

其余 196 文件不变；190 个保护 SVG 中，119 个身体/手/解剖及相关适配文件字节相同。标准和 12 姿态的 top 都字节相同，所以 R24 披衣卷边与接触、R23 围巾及手腕关系没有被新裙重画覆盖。

13 个 bottom 的闭合外包络、实际前片外形与裁切路径逐一对照原稿相同；12 个目标几何哈希与当前原生目录一致，targetSvgSha256、binding、层/解剖引用不变。没有构建、写测试代码或执行正式随机评审。

原生参考 SVG 当前 SHA256：`d09a293ca19638c39b946446dcaaa5ff20eb73727501ad206b1044d3e870152e`。
前稿完整角色 SHA256：`c07d32dd571b0365a1b8cbb92c823d763a503a5bf3e4212c0cdaff605e3bf878`。
新稿完整角色 SHA256：`5723f34deee79fe3f3127ddfcade8b6d6400d83589133b6314b527866c107817`。

## 刷新与交接

在 Fashion 根运行：`node tools/remake/refresh-ai-catalog.mjs hunyuan --standard-dir=r25-standard`。

作者未修改共享 catalog、抽样、评分、历史、归档或其他角色。完成这次交接即停止，不自行开启后续轮。

正式复验关注正常尺寸下软谷是否仍显条状、前片薄边与内裙露量能否区分；放大复看 R24 卷口接触是否保持，以及 12 姿态腿/脚仍被原闭合裙包络覆盖。裙腰回纹/花结仍沿用原稿，没有用新增纹样掩盖受力；毛边、发尾、配饰等其他已记录余项未宣称一并解决。

# 腾讯混元 · Fashion R24 作者交稿

本轮只完成 R24，不抽正式样本、不评分，不开始 R25。

## 精确起点与选择

从已采用、已签发的 R23 `ai-workspace/workspace/hunyuan/r23-standard` 推进。输入 `c3f99cae5febca1e19066ff0970aaf10c10420b27b1d8d86e5d8a396b8472cfa`，与 R23 signed report 相符；开始前逐项核对采用清单中的源文件。新稿放在 `ai-workspace/workspace/hunyuan/r24-standard`，没有重跑旧生成器。

已完整读取 R23 review.json 和 feedback.md。本轮选择完整处理 **hy23-r-layer 的标准长披衣卷边及其对白前片的叠压**，并同步这条边的毛体厚薄；没有把整个白裙、发型或所有纹样扩入本轮。

同版依据为 standard.jpg、drawing-study/02-garment-parts.png 与 03-dressing-sequence.png。原作长披从肩、袖位垂下，白边在腰下多次外翻与回收，转向时灰里露出；它不是从肩到脚的一条直白带。原生笔触参考实际查看的 R23 上装板：native-top-1 的薄料折返与 native-top-5 的厚毛分簇用作厚薄对照，不复制其具体资产或形状。

## 完整改动

- 保留肩部与两袖口挂点，重画标准披衣两侧长片：外层深布、连续衣里和露出的灰里返面分开。左右卷边按现有双臂高低形成不同的转折与下垂低点，没有把一条波形左右镜像套用。
- 白毛边沿新的布边转向，在卷口及低摆处改变厚度。毛面、冷灰底面与短毛群跟着实际切线转动，灰里从卷口内侧翻出；毛体不脱离布边。
- 连续衣里保留 R23 原覆盖轮廓作为承托，避免卷边展开后变成透明洞或露出原来被披衣盖住的身体。外层与灰里仍是本角色自己的新布面。
- 左卷口的灰里延伸到白前片侧缘，接触影裁在原白前片范围内，呈现厚披片压住薄前片的短接触。白前片及内裙源文件不改，不用加粗裙线伪造层次。
- R23 红围巾双层与两尾整组字节不变。蓝内搭、标准袖口及毛口、手、算盘与遮挡、头身、前后发、金簪、裙及鞋不改。

## 兼容适用范围

现场的 12 个兼容 top 只有针对原生目标的袖型及袖口，不含本次标准长披组。把标准长披整片套入它们会新增覆盖和改变混搭，故本轮不添加这些不存在的长片。12 姿态的全部 180 个 SVG 字节不变，pose records、层/解剖引用、binding 和目标几何也未变；targetGeometryHash 逐一对照当前真原生目录一致。

已查看 `author/compatibility-12-1x.png`，用于确认保留姿态仍可组装；不是新抽的正式样本。

## 已查看图证与校验

- `author/standard-before-after-1x.png`：实际查看正常尺寸，长披卷边与全套。
- `author/cloak-rolls-before-after-6x.png`：实际查看两侧外翻、回收、灰里及低摆。
- `author/front-panel-contact-6x.png`：实际查看左卷口灰里、毛边和白前片的局部接触。
- `author/before-top-isolated-3x.png` 与 `after-top-isolated-3x.png`：提供同层隔离，供正式复验装卸。

204 个 SVG 实际通过 XML 解析、现有路径命令检查、重复 ID 与悬空引用检查。未新增测试代码，没有构建或代替正式评审打分。

`author/exact-asset-diffs.json` 记录精确四文件差异：标准 parts/top.svg、完整 character.svg、integration.json 和 compatibility/manifest.json 的本轮说明。其余 208 文件不变；202 个保护 SVG 中包含 119 个身体/手/解剖及相关适配文件，均与 R23 字节相同。围巾、标准袖口和蓝内搭整组亦逐一比较相同。

前稿完整角色 SHA256：`1c02c47d9bfc3ffc4bb03199310ae8dd13598f7f1b0c6a1b6f6ca693275008eb`。
新稿完整角色 SHA256：`c07d32dd571b0365a1b8cbb92c823d763a503a5bf3e4212c0cdaff605e3bf878`。

## 接入与复验

在 Fashion 根运行：`node tools/remake/refresh-ai-catalog.mjs hunyuan --standard-dir=r24-standard`。作者未写共享 catalog、抽样、评分、旧轮、归档或其他角色。

正式复验沿白边从原肩/袖位追到两次转折及低摆，看深布、灰里和白毛面能否连续解释，装卸披衣后白前片/内裙仍各自完整；近算盘的手及双腕不能被卷边牵动。另核正常尺寸的卷幅、毛边厚度是否合适，灰里是否显硬片。现有白裙板条与回纹、蓝腰纹、长发与配饰末端仍按原发现单保留，未声称本轮一并解决。作者局部检查不代替独立评委验收。

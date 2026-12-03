# Claude · Fashion R25 最终作者交稿

最终 R25 只细化右侧白覆裙下缘暖棕里料的卷回体积：外弧亮面、内侧暗谷与低点短暗边分开。R24 右袖肘压、R23 长尖橙片、R22 扣链/胸襞、书手、身体和原姿势保持。已看原作/真实原生与前后稿的实际 1×、6×，未抽样或评分。

## 采用起点与依据

已完整重读 R24 新审核台报告和反馈。本轮取 `cl24-r-cloth` 中“压缩和垂重/薄翻面区分”的一个局部，不扩大到整条裙子。R24 报告 SHA-256 `526d212f01397e1c8de414867b8f90fe8136ed2d1d653b55b49c718653b3a206`；反馈 SHA-256 `416172f839f76719836c17e0121f2ce2d38dc9f4985386d21e9616303d76063f`。

当前工作稿、活动 catalog 和不可变 R24 完整稿在开工时一致：输入 `657decbbc35cbc69b473acb59f30bab1290205051e782edc217cac0732ef8a79`，不可变源 `/ai/claude/v-657decbbc35cbc69/character.svg`，完整稿 SHA-256 `2fe9807318cb5371662b138b90013cd417d16276e6e6f255c350a41f8472a775`。

重新看了同版原作 `ai-reference/claude/standard.jpg` 和 `drawing-study/03-dressing-sequence.png`：白覆片的外面、暖色反面和下方黑裙是独立层，边缘卷回后有实际低点。当前标准稿的右侧这段反面位置可读，但其暖棕面亮暗较均匀，因此选择在原形内细化，而不再挪动已确认的橙片或覆片边。

原生依据是冻结 R24 的 `assets/native/bottom/n2.svg`，实际物理件 `1015358-421`，SHA-256 `d3adae7d92d58d30cace29b5d71525c848db24ef1136e822e444f6d5860befef`。已查看它在新台 `bottom.png` 中的正常大小，也单独渲染原尺寸与 6×：其卷回褶把较宽凸面、窄暗谷和低处反面分开，亮峰不会全程同宽。用这项笔触关系校准本轮里料，自绘全部新图形；没有搬用或改色贴入任何原生路径。

## 实际新增

新增唯一组 `claude-r25-right-lining-volume`，放在现有 `claude-remake-right-overdrape-rolled-lining` 中，仅在外侧卷回里料的原轮廓内。

暖亮凸面沿原外弧展开；靠内侧的较窄暗谷解释反面回入；低点附近收为短暗边，并保留一小段柔和返光。新亮面在弯折前后变宽窄、逐渐消失，没有沿整段加一条等宽白边，也没有把软里料画成金属边。

所有笔触直接沿该目标原有两条三次曲线之间生成，并被原里料路径裁切。标准稿的卷回起点、外弯和低点（约 x108/y194）保持原值；每个兼容稿原有脚位引起的裙缘变形也使用自己的实际曲线，未把标准的 y 坐标硬贴到另一目标上。

白色外面、其刺绣、外轮廓和厚边位置未改；花结/挂点、相邻黑裙、长橙片及其尖角也未改。没有补画其他层或改身体。

## 实际图证

- [原作／真实原生／R24／R25 正常尺寸](reference-native-normal.png)：已打开。原作完整图归一到高 226；原生和前后稿按原 140×226 画布，不放大原生件凑齐衣长。
- [原作／原生／前后里料 6×](reference-native-lining-6x.png)：已打开。原作按高 226 的同一基准放大 6×，原生和角色从矢量精确 6× 渲染；比较卷边厚度与亮暗组织，不用不同裙长去推断新姿态。
- [当前稿实际 1× 前后](normal-before-after.png)：已打开，左右每人各 140×226。右侧卷回里料的明暗更分层，整套剪影和人物位置保持。
- [同位 6× 全层](lining-before-after-6x.png)／[同位 6× 里料隔离](lining-isolated-before-after-6x.png)：最终版均已打开，同一 x96/y164/w24/h34 裁区，核新增明暗确实落在里料反面，外侧白布和低点未位移。
- [十二目标 6×](twelve-lining-details-6x.png)：已打开，包含各目标原有变形与相邻裙片。
- [完整前稿](before.svg)／[完整后稿](after.svg)／[里料单件](lining-alone.svg)。

## 接口与范围核对

作者工具实际执行成功。SVG 路径命令、唯一 ID、本地引用及既有 compatibility manifest 结构检查通过；12 个原目标 `targetGeometryHash`、完整 binding 与原里料轮廓保持。

28 个自有相关 SVG 更新：标准 bottom、完整标准与两张衣装组合，以及 12 个兼容 bottom/完整组合。每个文件删除唯一新增组即可逐字节恢复采用的 R24；284 个受保护 SVG 哈希不变。其中标准与全部兼容 top 保持原字节，故 R24 右袖肘压和 R22 扣/链/胸襞未回退。身体、手指、书、脸发、头饰、鞋、既有持书接口和历史宿主均未写入。

最终完整 SVG SHA-256 `afc52318ad01a2dc9ea5de84e1c246e23b499565adf73f100de161db3945c038`。原里料路径 SHA、全部真实图层哈希及来源见 [evidence.json](evidence.json)，原文件与目标 manifest 快照见 [baseline.json](baseline.json)。没有新增或运行测试代码。

本轮作者证据只覆盖指定局部、文件和既有接口保持；没有执行正式新台抽样、运行装卸或独立评分。

## 精确刷新与复验

从仓库根运行本角色工具：

```powershell
node workplace/LLM-show-fashion/tools/remake/characters/claude-r25-author.mjs
```

协调方接入时，从仓库根刷新默认 Claude 工作目录：

```powershell
node workplace/LLM-show-fashion/tools/remake/refresh-ai-catalog.mjs claude
```

不带 `--standard-dir` 或 `--standard-only`。实际源是 `ai-workspace/workspace/claude` 的标准 parts/character、原 mannequin、12 个 compatibility 和 manifest。作者未刷新共享 catalog。不要回跑旧轮工具或通用旧生成器覆盖整图；若必须重建，先恢复完整采用的 R24，再应用本轮工具并核对哈希。

接入后先在新审核台 `bottom/lower/overall/revision` 按同倍率复看这一个里料点：现有支撑、外弯、低点和厚边应保持，内谷/凸面/短暗边能分开，白面与黑裙不能被抹成同一层。`top/elbow/upper/wrist` 复看已采用肘压、四扣/书手不回退；`ref-drawing-study-03-dressing-sequence` 和标准原作核正反层序。正式取证和抽样由协调方/评委统一进行。

## 最终残留与停稿

本轮只细化一处里料卷回。长发宽谷与细丝、长裙大褶和胸披/左袖材质、花瓣与虹膜色相仍沿用现状；没有将 `cl24-r-cloth` 整条意见或其他条目写成已解决。新局部的材质柔软度和 1× 收益仍由独立评审裁定。

作者签署：`/root/fashion_claude`，2026-12-02（Asia/Shanghai）。状态：最终 R25 author-ready。到此停稿，不开启 R26。

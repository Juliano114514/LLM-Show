# Mistral R25 / internal 85

本轮只处理 R24 `mi24-r-hair` 中最直接影响原生融入的左侧后发长亮条与颈后平红底层。已完整阅读 R24 review.json、feedback.md。原作侧后发是宽 S 谷、回折面和错开的细丝；当前领袖另有还原余项，但改后发可直接改善整个人物侧轮廓内的材质层级，因此本轮集中在这一处。

## 采用输入与实际改动

- 精确采用 R24：`ai-workspace/runtime/review-rounds/round-84/assets/ai/mistral/v-2ccbfb3a77b509e4`，inputHash `2ccbfb3a77b509e4b6067b4c455d59272a9eea6f8d1f755e4dcacd1f287a46a8`。
- 修改 `ai-workspace/workspace/mistral/r06-standard/parts/back-hair.svg`：左侧三条相叠 S 发束原有等距细长亮层降至 .20、R21 细丝降至 .28；各增加不同宽度、不同收尖位置的暗谷、铜橙转面和短段纹理。保留原层次顺序，让靠后发束较暗，前翻束以局部短亮面交代厚度。
- 颈后原底层内部增加受原轮廓裁切的铜红 S 面、深红遮挡谷和不等长细丝，补足靠腰部露出的平红区。
- 新增可重放源：`ai-workspace/workspace/mistral/r06-standard/source/r25-back-hair-planes.cjs`。它从上述冻结输入读取，仅写当前标准后发；随后已执行 `node tools/remake/assemble-standard-layers.mjs mistral --outfit-only` 更新当前标准 `character.svg`。
- 最终 character SHA256：`9fba6f150d1ef96693d73778b76efa96a4ac6de5b67200ad3b9ced03160d7152`。
- 最终 back-hair SHA256：`e3352ece8bd7f826d5e044f35d101fbe1bb41539fc6c4af60d5033faa9b2dbda`。

## 已查看证据

原作：`D:/LLM-show/ai-reference/mistral/standard.jpg`、`drawing-study/01-hair.png`。原生后发：`ai-workspace/runtime/native/back-hair/n3.png`、n7.png、n9.png；仅用于轮廓、层次和尖梢参照。`original-native-reference.png` 左侧为原作发区，右侧依次 n3/n7/n9，按原生舞台的 6× 显示尖梢细节。

以下文件均已实际打开查看：

- `before-native-1x.png` / `after-native-1x.png`：140×226 标准整图；侧后发由密集亮线转为较宽暗谷与局部铜橙翻面。
- `before-native-6x.png` / `after-native-6x.png`：原舞台 x4,y29,w112,h91 的 6×，检查帽根、耳侧、肩外发流和腰后露出段。
- `before-back-hair-1x.png` / `after-back-hair-1x.png` 及对应 `*-6x.png`：检查实际单件而非仅整图遮挡后的结果。
- `compatibility-12-1x.png`：按 native-body-1 至 12 行优先排列，每格 140×226；`compatibility-native-body-1-6x.png` 检查兼容头肩近景。

## 兼容与静态核验

十二套 manifest 均没有 back-hair override，实际统一回落至 `parts/back-hair.svg`，因此本轮修复直接随标准与十二套兼容合成使用；没有制作不被加载的重复后发。十二套按各自真实映射层与共享后发重新合成并查看。全部 targetGeometryHash 与当前 pose contracts 一致，所有兼容映射层、anatomy、手掌、腕线与身体文件均保持冻结输入原字节。

冻结输入已有的 210 个文件中，仅 `parts/back-hair.svg` 与重组的 `character.svg` 两个不同，其余 208 个原样；包含白荷叶、红橙裙、白手套、帽、前发、姿势与 mannequin。后发原有 813 条 path 的 d 均完整保留，三条主发束的原 transform 保留；新绘制限制于原 clip。6× 光栅出现 220 个边缘 alpha 数值变化，最大 9/255，来自在既有边缘内叠涂；没有将光栅逐像素相等冒称为几何变化零像素。

两个 SVG XML 可解析、path 参数合法、ID 无重复且内部引用均可解。详见 `verification.json`。本轮未运行测试、共享刷新、评分抽样。

## 刷新参数与余项

交由主线程执行，cwd `D:\LLM-show\workplace\LLM-show-fashion`：

```powershell
node tools/remake/refresh-ai-catalog.mjs mistral --standard-dir=r06-standard
```

本轮没有执行该命令。右侧远发与前发的旧长细亮线、孤立后发中央仍偏整齐的红色大面没有全量重画；高领/袖口翻返、红层宽度、织物受力及配饰材质仍按 R24 判单保留为余项。白荷叶闭环不回退。本轮交稿后停止，不开启 R26。

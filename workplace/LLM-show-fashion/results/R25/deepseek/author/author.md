# DeepSeek R25 交稿（内部 85）

本轮修 `ds24-r-fabric` 中正常尺寸可见的左侧深蓝外裙受力层次：抓点下的暗折缩短，留出宽主面，再接长短不一的窄折返。未扩到袖子和白围裙。

## 起点与依据

- 完整阅读 R24 `review.json` 与 `feedback.md`，含束腰复验及发束、裙袖余项。R24 review SHA256：`3eceeef0805f1cd9451e3f84b8b13b0373a650256478f7ce3097aaa8c032b91a`。
- 唯一起点为已采纳默认工作区与 frozen round-84 对应的 `v-84130f48131bea87`，完整 inputHash：`84130f48131bea871811c3cba4bbbddd8320e55aa91b29a74a91ef8869730577`。开始前标准角色、上衣、裙子和后发与该冻结源逐字节一致。
- 原作 `ai-reference/deepseek/standard.jpg` 可见左手提起外裙，折线自抓点斜向下扩散；`drawing-study/03-dressing-sequence.png` 用于确认外裙、白色内层及围裙的层序。
- 同版原生 `qq-show-fashion/fashion/extracted/1015358-421.swf/frames/1.svg`（R24 原生 bottom-2）提供深布宽主面、短窄高光及下摆折返依据。其短裙轮廓没有移植到角色长裙。另实际查看 `1014704-421` 白色褶裙后，因材质不如深布对应而未选作本轮主依据。

## 实际差异

标准 `parts/bottom.svg` 与 `character.svg` 同步替换三条左侧受力路径，以及 `deepseek-drape-r08-pinch-led-heavy-cloth-returns` 内的短折返组。主谷用低反差渐变表现圆转面，取消贯穿全长的等宽亮筋；短暗折、宽主面和局部反光的长度、落点错开。实际绘制差异在舞台 x=16.17–48.67、y=116–178.5。

12 个兼容 bottom 的手没有提裙，只将原腰部下垂长影改成宽暗面与两段窄折返；没有套入标准抓点。每个槽的原生身体、姿态和几何不变。`compatibility/manifest.json` 仅更新标准及兼容 bottom 哈希；2 份标准服装预览与 12 份兼容整身预览、对应 PNG 随源同步。精确前后 SHA、替换文本及 29 个 SVG/manifest 条目见 [diff.json](diff.json)。

R24 四扣束腰所在 top、R23 错位 S 后发所在 back-hair、露肩与吃饭持碗动作均逐字节保留。围裙连续体、翻折蕾丝、腰边、实际手抓点、独立蓝前片五个底层组逐组 SHA 不变。

本轮工具仅新增 `tools/characters/deepseek-r25-skirt-load.mjs` 和 `tools/characters/deepseek-r25-evidence.mjs`。

## 已查看证据与复验

- [正常尺寸原作／原生／R24／R25](source-native-normal.png)：原作适配列；原生和角色均为 140×226 舞台 1×，无轮廓放大。
- [6×局部同尺度原生、原作及前后对照](skirt-native-source-local.png)：原生与角色局部为 6×；原作局部按列适配。可见短折返与宽面关系，未把放大局部称作正常尺寸改善。
- [R24 1×](R24-1x.png)、[R25 1×](R25-1x.png)；[五个沿用目标的 1×兼容整身](five-targets-1x.png)（body 1、2、7、3、5）。均实际打开查看，无新抽样。
- [integrity.json](integrity.json)：273 个标准／兼容分层中 260 个原样、13 个 bottom 改变；12 个 targetGeometryHash 仍匹配 frozen84 原生目标，manifest 除 bottom 哈希外一致，mannequin 一致。修改 SVG 的路径命令、引用及重复 ID 检查通过。
- 6×像素差异：标准 bottom 32662 像素，整身 32659 像素；左裙限定区外均为 0，半透明边缘 bottom 有 1 个 alpha 样本变化，整身 alpha 变化 0，不透明轮廓变化均为 0。没有把抗锯齿差异当成舞台几何变化。
- 仅执行相关静态与图像核对；未抽样、未评分、未运行测试。相关路径 `git diff --check` 通过。

复验应在原 140×226 舞台先看提裙抓点到裙摆的暗面连续，再看 6×窄折是否停在转折内；兼容 body 1/2/7/3/5 看腰挂裙面，不能要求出现标准提裙折。确认金色花纹、白围裙外缘、腰扣和手碗关系仍与 R24 一致。

## 局限与刷新

本轮只解决左侧外裙局部受力分层。右侧裙面及袖部仍有较硬的折线；同宽发谷、白袖褶边、白围裙和配饰余项均保留，未宣称整项完成或预判评分。

默认源：`workplace/LLM-show-fashion/ai-workspace/workspace/deepseek/`。最终 `character.svg` SHA256：`382beec5df037cdeb2d3455b0ff8b8bd53da26b57b9d97ae287f8191c0381781`；bottom SHA256：`4e420d7f582998fca6f8a5b9cb9a11e0b7e1840e65ed9eca4da2b12b6c901e89`。

由 root 在 `D:\LLM-show` 执行以下准确刷新命令，包含全部 12 兼容槽；本作者未修改共享 catalog：

```powershell
node workplace/LLM-show-fashion/tools/remake/refresh-ai-catalog.mjs deepseek
```

不带 `--standard-dir` 或 `--standard-only`。R25 交稿即停。

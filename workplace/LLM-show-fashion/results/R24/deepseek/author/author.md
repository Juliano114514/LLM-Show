# Fashion DeepSeek R24 作者交稿

落实 `ds23-r-fabric` 中正常尺寸可见的四扣束腰材质问题：去掉腰封中央连续 U 形、交叉尖条反光，改为较宽的哑光正面、侧向暗转面和少量短压褶。R23 两束错位 S 回折、围裙、露肩、吃饭托碗和原姿势保持。本轮未评分、未抽样、未进入 R25。

## 起稿与依据

已读当前 R23 报告和完整反馈，报告 SHA 为 `6d563d6b61f07f818b31f53cec1af91f73fc3cce3dbcd3fbdf17c02b0fe0410a`。工作区 character/back-hair/top/bottom 与 frozen83 输入 `afb5570926239cc1b588f8d417b6ae9bbf917ea45eef1ba5ff54caa6074b10b7` 逐字节匹配，起稿目录为 `v-afb5570926239cc1`。

现场对照后，原作四扣束腰的正面比当前稿克制；当前大 U 纹来自整组原生 bodice 压力色面的借用，和本角色腰封的形、支撑点不一致。因此本轮选择有直接原作依据的腰封修订，保留 R23 发束成果。

实际看了本轮五原生与角色的发型/上衣板及标准立绘；原生 n1/n3/n5 使用的 `1001072-442` 仅用来校准窄返回光、短折和宽暗面的笔触，不把白衣面料认作深蓝腰封，也没有拷贝其几何。原作腰封决定版型与大面分区。图证中原生与作者裁区均按原始舞台 **6×**，原作另列造型参照。来源和 SHA 见 [integrity.json](integrity.json)。

## 精确 diff

- 只替换 top 中 `data-complete-native-bodice-pressure="standard-and-compatible-navy-waist"` 的内部 native 压力 paint 组，成为原创 `deepseek-r24-own-matte-corset-pressure`。新组有中央缓转面、两侧窄转光与不对称短压影；不再让一组完整原生缎衣压力纹贯穿腰封中央。
- 原腰封外轮廓、原支撑 clip、四枚金扣、上下缝口、R14 两侧短褶和 R07 下腰返回保持。没有更改袖、白胸襟、袖口、围裙或身体。
- 同源修改原位进入全部 12 个兼容 top；沿各自已有腰封 clip 装配。`character.svg` 与成衣/兼容全套镜像同步；manifest 只更新标准及兼容 top 的文件 SHA。
- 绘制入口为 `tools/characters/deepseek-r24-matte-waist.mjs`；[diff.json](diff.json) 记录准确文件、修改前后 SHA 与完整新 paint。此次已替换旧 native bodice paint，不能再把它表述为当前腰封仍整组保留的原生路径。没有修改共享 catalog，没有写测试代码。

## 已看图与核对

实际打开 [R23 1×](R23-1x.png)、[R24 1×](R24-1x.png)、[原生/原作/腰封前后 6×](waist-native-source-local.png)，并逐格看 [五个对应目标 1×](five-targets-1x.png)。正常尺寸中央反光收敛，四扣仍可读；局部能分出侧压短褶与中央较缓的面，腰封下缘继续压在原白围裙腰边上。

- 273 个标准/兼容分件与解剖 SVG 中，只有 13 个 top 改变；260 个相邻源件完全相同，独立素体未变。back-hair 全层相同，R23 两束 S 回折和原发根保持；bottom、双手/指层、饭碗、头脸、全部解剖、袖口金边/白翻边及露肩不动。
- 12 个 `targetGeometryHash` 与 frozen83 原生 catalog 匹配；manifest 除 top 文件 hash 外与起稿相同，几何、binding 和挂点不变。
- 在 6×，top 有 9978 个 RGBA 点变化、完整 character 有 9972 个，均限 x56.5–84.83 / y82.33–98.33 的腰封范围；该范围外为 0。移除叠加 paint 后，边缘抗锯齿 alpha 分别有 44/4 个采样点变化；alpha≥128 的实体剪影变化均为 0，没有声称全图 alpha 字节相同。
- 13 个变化 top 与完整 character 已执行现有 SVG path 命令检查、重复 ID 和悬空引用检查，均通过。图证与核对入口为 `tools/characters/deepseek-r24-evidence.mjs`。

## 复验与局限

按 R24 统一方案先看 F1/上装 1×，再按相同腰区 6× 查看中央是否仍显等距反光、侧面是否能读出受力；分别装卸 top 与 bottom，保持四扣、白胸、腰封/围裙边界和真实腰部覆盖。回看本轮选入上装的原生/宿主目标，原手掌托碗、提裙和肩肘轴均不移。

只修了腰封内部材质。原生白衣只提供笔触参照，不能据此宣称深蓝面料已通过原生融合。后发管状感、袖肘/裙围裙褶源、白荷叶露量、裙角结、鳍尾和裸足等仍列残留；未遍历全衣橱和动画。

## 刷新参数

源仍为 `ai-workspace/workspace/deepseek/` 根目录，由协调者统一执行：

```powershell
node workplace/LLM-show-fashion/tools/remake/refresh-ai-catalog.mjs deepseek
```

不加 `--standard-dir` 或 `--standard-only`，一起接入 12 个兼容件。本作者未写共享 catalog。当前 character SHA：`026c82cd8a0fea49a7b183d2846623868a24f88b6ddd913dcd06e1f172919680`。新 input SHA 以协调者实际 refresh 输出为准。

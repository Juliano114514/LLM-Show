# GLM Fashion R24 作者交稿（内部 84）

以已采用 R23 为起点，输入 `a3ea14f7a40885bb7cbccd4b71414bfad3f63954f036b3951ac3551291b82c30`，原成品 SHA `f56e84f54b23e5cdf94e8f8346febc0ea5b64d9ab4d51dcf0ec24d3634ec2b43`。已读签署的 R23 报告与完整反馈并核原字节哈希。本轮选择 **gl23-r-layer 白侧垂层**。

原作的宽幅侧垂布被旧稿概括成长窄片。本轮保留原腰部两端 `(76.3,107.7)`、`(82.8,106.2)`，展开宽正面、两处翻面与不同朝向的下缘；细修边和几何纹样沿实际折边转向，短接影只落在真实内裙上。y112 以上的附着点不动，下半布面沿用原臀腿牵拉量及既有下裙下缘适配。白侧层仍完全归 `bottom`，没有放到常驻层、上衣或宿主层中补画。

已实际看[原立绘侧垂层局部](reference-side-drape.png)与[同版衣片正反面](reference-drape-parts.png)，并对照同版叠穿图。局部来自原图等比裁切，不冒充同姿态重建。[参考与 SHA](reference-inputs.json)。原生材质参照为真实 `1017290-421` 长裙和 `1018139-421` 叠层裙边，仅借鉴明暗、折返与薄边，没有复制新的原生轮廓：[来源、裁区及 SHA](native-sources.json)。

最终实图已逐张打开：

- [全套 1× 前后](normal-size-before-after.png) · [同位 6×](side-drape-before-after-6x.png)，每人原舞台 140×226；6×裁区 x73/y103/w45/h82。
- [下装隔离 6×](bottom-isolated-before-after-6x.png)：正反面、自由边、黑内裙与白前片可区分。
- [移除下装 1×](without-bottom-1x.png)：新白片随下装完整消失，原上衣、双列扣、连续折襟和身体保留。
- native-body-1 [1×前后](native-body-1-before-after-1x.png) · [6×前后](native-body-1-before-after-6x.png)；native-body-6 [1×前后](native-body-6-before-after-1x.png) · [6×前后](native-body-6-before-after-6x.png)。复用原目标，不构成新抽样。
- [十二姿态 1×](twelve-poses-1x.png)。
- 原生长裙 [1×](native-1017290-421-1x.png) · [6×](native-1017290-421-6x.png)；原生叠层裙边 [1×](native-1018139-421-1x.png) · [6×](native-1018139-421-6x.png)。这些是材质参照单件，不是新搭配评分。

[核对结果](verification.json)：标准 SVG 仅 `bottom.svg` 改变；剔除新旧侧垂层组件后，下装其余文本完全一致。移除整个下装后的新旧装配 SVG 逐字节相同。R22 双列扣、R23 连续折襟、困倦半睁闭口、持书掌/书/袖腕、头发、独立素体、鞋与单尾均未变；十二原目标几何、binding 和非下装兼容文件不变，兼容清单有效。全局 catalog 在工作期间有外部变化，GLM 条目仍为 R23；本作者未写或刷新共享 catalog。

修改工具为 `glm.mjs` 的侧片调用、新增 `glm-r24-side-drape.mjs`、`glm-r24-handoff.mjs`，及 `glm-compatibility.mjs` 当前轮说明；工作稿和工具共 68 个实际变化文件（含派生图）。[完整文件及 SHA](changed-files.json)。最终成品 SVG SHA-256：`da79b86b443f82226d7d0eb7546553437ae69aab7431ccff79d489a7e67aab78`。

协调者在 `D:\LLM-show` 的准确刷新命令：

```powershell
node workplace/LLM-show-fashion/tools/remake/refresh-ai-catalog.mjs glm
```

残留：原作侧垂布更密的修边和局部小折仍有概括；马甲尖摆、领结翼尾、腰饰长带、发束及整体袖裙材料意见未在本轮处理。黑内裙与白前片保留原层序；没有借衣片掩盖共享宿主腰口。实际生成标准和十二兼容稿，未运行测试、抽样、评分或发布。接入后复验下装装卸、腰挂/黑内裙/白前片/尾的隔离与原姿态持书全套。本轮到此交付，不启动 R25。

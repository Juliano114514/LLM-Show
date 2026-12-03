# GPT · R24 作者交稿

本轮只修新审核台 `elbow/top` 已明确指出的右袖肘内折返偏平，也回应 `gp23-r-fabric` 的短压褶要求。起稿与采用的 R23、当前 live 各层一致，整图起始 SHA 为 `40b35d7c28cffe3ae21237a2b93da059bb267cd8f178496aedc0a7e3ed63d4aa`。

原作 [抬臂袖裁区](author/original-raised-sleeve.png) 可见浅外面与紫暗里；折形按当前屈肘方向重建。原有折返面改为窄亮转面与局部凹暗面，补两条不等长的短压褶和断开的薄边光。新笔触限制在原折返面内，再受原袖片／露肤窗口裁切。标准、默认右臂、伸展右臂、另一屈臂分别对位，袖形、露肤窗口、袖腕接口及掌位保持。

已实际查看以下成品：

- [完整 1× 前后](author/full-before-after-1x.png)：变化集中在肘内小面积，原姿态、腿饰与全套关系保持。
- [F1／去发身体与上装 6×](author/elbow-full-and-isolated-before-after-6x.png)：暗里有短凹面和两条不等长压褶，边光分段；露肤窗口仍是同一片原身体。
- [目标 2／8／9 三种上肢姿态 6×](author/native-elbow-family-before-after-6x.png)：新内返随各自肘向分布，腕口与皮肤轮廓保持。
- [原画／原生／当前 1×](author/original-native-current-material-1x.png)、[真实原生薄布与当前折返同为 6×](author/native-thin-cloth-and-own-return-6x.png)：`1001072-442` 的短压面、窄回光作材料参照；原生件不是同版袖型，新笔触为自绘。

标准及十二兼容源层仅 `top.svg` 改变，相应派生 `pose-interface.svg` 更新。十三件 top 的正常尺寸透明通道哈希均与原稿相同；十二套 `targetGeometryHash`、binding、全部身体／双手解剖、bottom 与 R23 腿饰、back 与 R21 翼膜保持。R22 领胸交叉带、原夹持片及标准左袖组件逐字节保持。整图边界仍为 `[14,8]–[131,219]`。文件和组件核对见 [验证登记](author/verification.json)。

已执行标准渲染、十二姿态兼容生成和证据导出，沿用现有 SVG 路径／引用及兼容结构检查；没有新抽样或评分。当前整图 SHA：`6ab066befb472242fb4c1cd451023003acbb6b70e2bc5f713910dfdbec4cb800`。

复现（`D:\LLM-show\workplace\LLM-show-fashion`）：

```powershell
node tools/remake/build.mjs gpt
node tools/remake/characters/gpt-compatibility.mjs
node tools/remake/characters/gpt-r24-author-evidence.mjs
```

根协调者刷新（在 `D:\LLM-show`，本作者未执行）：

```powershell
node workplace/LLM-show-fashion/tools/remake/refresh-ai-catalog.mjs gpt
```

刷新后复看原姿态右肘的 1×／6×及 top 装卸／去发隔离，再核目标 2／8／9 的肘内面、露肤窗口和腕口。复看腿饰、领胸开口与翼膜保持。残留：F1 长发会遮住一部分新折返；整体长裙／垂片的长亮面、腰胯开口、外垂片展开及腿环链／结纹意见仍保留。本轮只交 R24，停止于此。

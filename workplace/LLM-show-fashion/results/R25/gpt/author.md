# GPT · R25 最终作者交稿

本轮修 `gp24-waist` 的腰侧裁口，并补与原腰带／裙腰衔接的窄包边和短压力褶。以采用的 R24 起稿，标准各层与 live 一致，起始整图 SHA：`6ab066befb472242fb4c1cd451023003acbb6b70e2bc5f713910dfdbec4cb800`。已读完整签署报告与反馈。

[原作腰胯裁区](author/original-waist-cut.png) 与 [服装单件正背面](author/original-front-garment.png) 可证侧腰露肤及收边关系。新裁口直接透出原身体；边缘有窄亮面、暗厚边和短接触影，挂点以不等长短褶收回前衣面。裁口在原腰／裙带上方收住，身体、腰带和挂饰位置均未移动。

十二套兼容稿按各自真实 torso 在 y94／96／98 的截面，仅对新裁口、包边和短褶作局部横向对位。领胸、袖口、腰带及裙本体不缩放。已检查各套内缘落在实际肤面上；侧裁口外侧移除原先宽于身体的布料后会透出背景，这是衣片的开放边，不是身体缺口。

已实际查看：

- [完整 1× 前后](author/full-before-after-1x.png)：腰侧露肤出现，现有动作、长发、翼尾和腿饰保持。
- [F1／去发腰部与裙带挂饰 6×](author/waist-cuts-and-band-before-after-6x.png)：两侧真实开口、包边厚度与短褶可读，原腰带和髋花仍在原挂点。
- [十二套腰部 3×](author/all-twelve-waist-fits-3x.png)、[目标 1／3／7 前后 6×](author/native-waist-band-before-after-6x.png)：按实际腰宽查看裁边、肤面与裙腰，未见新露出的内衣边。
- [原画／原生／当前 1×](author/original-native-current-material-1x.png)、[真实原生布边与新包边同为 6×](author/native-cloth-edge-and-own-binding-6x.png)：`1001072-442` 的窄回光、短转面作材料依据；裁口形制来自同版 GPT 原作，包边为自绘。

标准和十二套兼容仅 `top.svg` 改变，相应 `pose-interface.svg` 更新。十二套 `targetGeometryHash` 与 binding 保持，全部标准／兼容身体和手掌解剖未改。R24 右肘折返、R22 领胸组件和原夹持片逐字节保持；bottom 与 R23 腿饰、back 与 R21 翼膜及其余部件原字节保持。整图边界仍为 `[14,8]–[131,219]`。截面、支持点和来源核对见 [验证登记](author/verification.json)。

已执行标准渲染、十二姿态兼容生成及证据导出；现有 SVG 路径／引用及兼容结构检查完成。最终标准胸腰源函数输出与已渲染的对应组件逐字节一致。当前整图 SHA：`4e718b84e22a95be61a258976528150d2f824e1d15e22bd34196e48682fed6ff`。

复现（`D:\LLM-show\workplace\LLM-show-fashion`）：

```powershell
node tools/remake/build.mjs gpt
node tools/remake/characters/gpt-compatibility.mjs
node tools/remake/characters/gpt-r25-author-evidence.mjs
```

根协调者刷新（`D:\LLM-show`，本作者未执行）：

```powershell
node workplace/LLM-show-fashion/tools/remake/refresh-ai-catalog.mjs gpt
```

刷新后核原姿态 1×、top 装卸／去发腰部 6×、十二目标实际肤面与裁边，确认腰／裙带、髋花位置和内衣遮挡；再复看右肘、领胸、腿饰与翼膜保持。残留：F1 长发遮住部分裁边；原作侧边编结小节点、外垂片翻波、较大范围衣褶与发谷、腿链／结纹仍简化，未声称整套完修。本次最终交 R25，未写共享目录、抽样或评分，无额外轮。

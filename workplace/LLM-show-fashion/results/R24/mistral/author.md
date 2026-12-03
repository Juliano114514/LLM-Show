# Mistral · Fashion R24 作者交稿

本轮采用授权备选，集中恢复 `mi23-r-garment` 的大白荷叶裙边。原因是原作金边下有明确、宽而薄的白荷叶层，R23 中却读作灰白平折带；这处在 140×226 下仍有足够面积，可直接恢复一个缺失的可见服装节点。高领、胸襞和双袖白口本轮保留为余项，没有顺带改上装。

基于正式 R23 输入 `round-83/assets/ai/mistral/v-556033acfa4a6551`，开工时当前稿与其标准成衣逐字节一致。原成衣 SHA-256：`7affab3da23ea8794a94c67faebd62dae4d9c2a6fd985e626aceb7f149a3b736`；R24 成衣 SHA-256：`4404232a6ff6470350185cb43201925421d4aa79d620a07042066865126043ed`。

## 实际变化

只在独立内白裙下缘增加薄荷叶裙片，以当前金边的真实曲线作挂接线。左侧六个不等宽折面、右侧五个不等宽折面分别悬挂，低点与自由边不同，补出折谷、浅返面和窄收边。原内白裙的上部保留，旧平折带在新荷叶处被实际可见性裁切替换；新自由边是实体曲线轮廓，不是把原平边描粗。新片仍位于外白裙之后、红橙裙之前，原金边压住挂接处。

标准与全部 12 个兼容稿均读取各自正式 R23 下装的实际金边曲线作挂接，因此跟随已有左右裙片空间，没有移动腰、掌、腿或靶机。绘制源为 `ai-workspace/workspace/mistral/r06-standard/source/r24-white-flounces.cjs`。

13 份下装的 `r22-layered-red-orange` 与 `r19-outer-white-skirt` 逐字节保持。R23 全部兼容白手套、标准手套、上装、帽毛、头发、身体、鞋袜、素体及其他图层均未改。

## 证据与检查

已读取新审核台 R23 完整报告和反馈，查看同版服装分解中的白荷叶及参考原稿。原生观察件为 `1017384-430 / native/bottom/n13.svg`，另查看原生 bottom-2、bottom-3 的卷折与褶宽；仅作画风和材料观察，未复制原生路径。

- [标准 1× 原稿与新稿](standard-before-after-1x.png)：已查看，金边下的荷叶层在正常尺寸可辨。
- [原生／R23／R24 下装 1×](native-before-after-bottom-1x.png) 与 [裙缘同倍率 6×](native-before-after-hem-6x.png)：已查看自由边、谷面和薄返面。
- [独立内白裙与荷叶 6×](white-flounce-isolated-6x.png)：已查看新薄层与保留的上部裙片如何相接。
- [12 个兼容稿前后 1×](compatibility-12-before-after-1x.png)：全部已查看，原动作与袜鞋露出关系保持。

14 份 SVG 的路径命令、ID/引用及 XML 解析检查通过；12 靶机 `targetGeometryHash` 与既有契约一致，兼容下装哈希与 manifest 一致。相对正式 R23，190 份其他既有 SVG 逐字节不变。标准 1× 栅格变化 851 像素，范围仅 `x=26…119, y=167…199`。载荷变化为标准成衣、13 份下装及兼容 manifest；逐文件哈希见 [change-manifest.json](change-manifest.json)，完整范围和检查见 [verification.json](verification.json)。未写测试、未抽样评分。

## 余项与接入

本轮只交付白荷叶薄层的局部修补，不宣称 `mi23-r-garment` 全部闭环。高领、胸襞、双袖白口和金纹仍需后续授权返修；红裙外翻展开、袖褶、后发及配饰意见保持。白荷叶的薄厚和褶谷仍等待统一评委按新审核台实图复验。

协调者于 `D:\LLM-show\workplace\LLM-show-fashion` 接入：

```powershell
node tools/remake/refresh-ai-catalog.mjs mistral --standard-dir=r06-standard
```

作者未刷新共享 catalog，未改其他角色、旧轮、归档或评分。R24 到此结束，未开始 R25。

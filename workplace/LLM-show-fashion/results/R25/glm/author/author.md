# GLM R25 / 内部85 作者交接

基线为已采用 R24 `59f4a09a370b75069c15cd9d72ea5dfcaa0d2449c28e7df86bbc6b3e024242c8`。已完整阅读 R24 签署报告、反馈，重看原立绘与四张分解图；保留运行稿的 282 个文件已与根工作区对应文件核同，[基线及原字节 SHA](baseline.json)。

本轮只处理 `gl24-r-layer`：把白侧披片的三段鼓环改成宽斜垂面、独立尖角与薄返面。原作衣片从腰边向外展开，角部翻回能看到反面；R24 的圆弧高光让它像三段填充物。R25 留住两处腰挂点 `(76.3,107.7)/(82.8,106.2)` 和三段回折，错开自由边与折回方向，去掉返面中央的鼓起亮带。上片遮住下片起端，薄暗缘与缝边沿真正自由边转入反面，仍能追到同一片布的腰根。

衣片、反面、缝边及贴裙接触影均属于 `bottom`；影子只投到原裙范围。沿用原十二姿势的腰臀牵引，未改宿主腰口或人体。腰 Z 章、长带、链条仍在原层前方，尾毛仍覆盖白片外缘。R22 双扣、R23 连续折襟、R21 发亮面、困倦半睁闭口与原持书掌指均保持原字节。

实看证据见 [图板索引](index.html)：

- [标准全身 1×](normal-size-before-after.png) 与 [白片 6×](side-drape-before-after-6x.png)：左为采用 R24，右为 R25。正常尺寸可辨错开的两道斜边和末端尖角，近看为面与反面，未靠高光描线增加厚度。
- [下装隔离 1×](bottom-isolated-before-after-1x.png)、[6×](bottom-isolated-before-after-6x.png) 与 [脱下下装 1×](without-bottom-1x.png)：白片随本槽卸除，没有留在身体或上衣上的假边。
- [原作等高 1×](reference-normalized-1x.png)、[同尺度局部 6×](reference-normalized-drape-6x.png) 及 [原作分件](reference-drape-parts.png)。原作按完整高度 226px 归一，6× 坐标见 [倍率记录](reference-scale.json)。
- 实看原生 `1017290-421` 长布宽面、`1018139-421` 叠裙的 [1×/6×](index.html)，仅参考软布明暗、自由边与相邻遮叠；来源与 SHA 见 [原生记录](native-sources.json)。
- 实看 [十二姿势 1×](twelve-poses-1x.png) 及 `native-body-1/6` 的 1×/6× 前后图：根部未脱腰，白边仍在尾毛后，摆部按原腰臀牵引偏转。这是原有兼容输出检查，没有新增抽样。

[保持与兼容核对](verification.json)：标准仅 `parts/bottom.svg` 改变；标准和十二兼容下装去掉目标白片后逐字一致；所有非目标单件、人体、原几何哈希、绑定及卸下 bottom 后的组合均一致，兼容契约有效。根稿及衍生图共改 64 文件，另有 4 个 GLM 工具文件，详见 [逐文件 SHA 清单](changed-files.json)。最终 `character.svg` SHA256 为 `465a1379b2834a23822ffb6c4d2a0f5bd23926967527e888ad047076d9630fd5`。

共享 catalog 在协作期间字节有变，GLM 仍指向原 R24 输入，本作者未刷新。R24 签评和反馈原字节未变。未抽样、评分或发布，未改其他角色和历史稿，未写测试。

余项：马甲尖摆、领结、长带/鞋细节和其余软布褶向仍按签评保留；本轮薄返角比原作仍规整。最终审阅请在 1× 确认三道自由边不过厚，在 6× 沿腰根、上片角、下片返面逐段追踪，并核尾毛遮挡与持书接触。

协调者在 `D:\LLM-show` 执行以下准确命令，默认纳入十二兼容姿势；本作者未执行：

```powershell
node workplace/LLM-show-fashion/tools/remake/refresh-ai-catalog.mjs glm
```

角色重绘与证据可分别重现：

```powershell
node workplace/LLM-show-fashion/tools/remake/build.mjs glm
node workplace/LLM-show-fashion/tools/remake/characters/glm-compatibility.mjs
node workplace/LLM-show-fashion/tools/remake/characters/glm-r25-handoff.mjs
```

停在最终 R25 交接，等待独立审核。

# MiniMax Fashion R25 最终作者回传

本轮承接已采用的 R24，处理 `mm24-r-access` 中海螺开口的壳唇厚度、内腔和旋面明暗。标准与 12 个兼容姿态同步，保留原掌指支撑。按最终 R25 停止，未抽样、评分或启动额外轮次。

## 实物起点与依据

输入为 R24 `02a3f50f6a08ba8557d489ce4085adb1f0888266d47579b64d1371cd13904f8b`。开工核对 `runtime/review-rounds/round-84/assets/ai/minimax/v-02a3f50f6a08ba85` 的 275 个 SVG 与当前 `r06-standard`，无差异。已实际读 R24 报告和完整反馈，确认包侧笔具分层闭环及其余未处理项；报告 SHA-256 为 `288062e7aaf73ba27cef0cdab6f66f831d3ffab320f4804e1d4a89c4dfc1d264`。

已看 [标准立绘海螺/掌托裁图](author/source-conch-palm.jpg) 和 [同版配饰图的螺壳各视图](author/source-conch-study.png)。标准立绘核身份和掌托，同版分解图核开口侧的厚唇、内腔与尖端旋面；按 R24 已确认的合法朝向继续，未将当前开口侧换成闭口侧。

原生曲面笔触参照 `1024572-421.swf`（native-prop-5 原生坐凳组件）的圆弧上缘和转面，已打开 [正常尺寸](author/native-seat-1x.png) 与 [6 倍曲边](author/native-seat-curve-6x.png)。它只校准小画布曲边亮暗和窄收光，海螺造型来自同版角色参考；没有移用原生轮廓或现成路径。

## 具体修改

原稿壳口以几条近似等宽亮纹表示，内腔和壳唇混在一起。此次仅在 `minimax-orange-conch` 内重画 `r25-open-shell-volume`：

- 壳口画出凹入内腔，近侧较厚的折回唇面、远侧薄亮缘和唇内短压影分开。
- 保留原橙/桃色族，通过连续暗面和渐弱内旋纹塑造深度，避免把壳口当平的亮片。
- 螺尖近端的短旋层与收向尖端的通道分别收光，细纹在转面处减弱。
- 保留原海螺外轮廓路径、轮廓笔触、壳尖、标准 transform，以及 12 个原 `minimax-native-palm-shell` 刚性放置。新内面均裁在原壳轮廓里，壳的下缘接触位置不动。

## 实际阅图

已打开 [R24 / R25 正常尺寸并排](author/before-after-1x.png)，左旧右新，两套均为 140×226；当前全套可读到壳口凹入感，原指向与托螺动作保持。

![R24 与 R25 正常尺寸](author/before-after-1x.png)

已看 [前稿海螺/掌指 6 倍](author/before-conch-6x.png)、[新稿海螺/掌指 6 倍](author/after-conch-6x.png) 和 [仅 prop 的壳口 6 倍](author/after-prop-6x.png)，沿下缘检查壳—掌—指的前后遮挡，指根没有被新增壳面替代。

已打开 [12 个兼容全套 1 倍](author/compatible-12-after-1x.png)，native-body-1～12 顺序，六列两行；另看 [native-body-1/8/9 掌托 6 倍](author/compatible-palm-contact-6x.png)，检查不同原掌向、缩放与高低挂位。原接触轮廓保留，新唇面没有让壳浮离掌指。

## 范围及核对

共改变 15 个工作源文件：标准 prop、12 个兼容 prop、本角色兼容清单及重组的 character。其余 261 个文件哈希不变。R24 包侧笔具和分袋、R23 格裙、上装袖口与驳领、双手、人体及独立素体均未改。

逐张将 13 张 prop 的海螺内面增量去除后，与冻结 R24 的矢量树比较相同：海螺轮廓与放置、包/笔具/录音机/挎带及其他绘制保持原样。12 个 `targetGeometryHash` 与当前原生目标一致，全部 252 个兼容部件哈希与文件一致。此次清单仅同步 12 个 prop 新哈希。

14 个变化 SVG 均通过 XML 解析、既有 path 参数检查、重复 ID 与引用完整性检查。12 张兼容全套全部渲染成功；标准成品与当前部件重组结果一致。见 [verification.json](author/verification.json)、[开工哈希](author/before-hashes.json) 和 [海螺范围记录](author/conch-scope-check.json)。这些是当前 SVG 栅格自查与静态证据，实际衣橱装卸由协调者接入后复验。

修改前成品 SHA-256：`e3c93771e58c56cbb8bda56228ce4171e3f9aea5b3e7fffaf70093110b944bfb`。修改后：`9c08be3d59f18f94ae392ff26d3d95144226f3ddeb9749427c9f182cca0ae88f`。

## 残留、复验与接入

本轮只处理海螺内腔及唇厚，未处理鞋底/鞋舌、颈环水滴及录音器小坠，也未修改布褶、发回卷、肩衣片和人体掌足余项。最终画风与体积判断交独立评委。

复验按原开口侧正常尺寸逐项看壳口、唇厚、短旋面和尖端，放大检查厚唇与掌指遮挡；装卸 prop 时壳与配饰同步切换，双手和承托坐标保持。12 个原目标分别核原掌位，重点保留 native-body-1/8/9 的同位图；R24 彩笔分袋、R23 格纹、肩带与主脚保持。按最终 R25 交付后停止。

作者未写共享 catalog。在 `workplace/LLM-show-fashion` 执行：

```powershell
node tools/remake/refresh-ai-catalog.mjs minimax --standard-dir=r06-standard
```

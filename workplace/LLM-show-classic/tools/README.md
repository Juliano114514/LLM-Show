# Classic 生成与证据工具

在 `workplace/LLM-show-classic` 执行本目录的 Node/Python 程序。生成和审阅流程以 `../rating-rules` 为准；目录整理不自动启动新一轮绘制或评分。

- `refresh-rule-page.mjs`：将现行 Markdown 规则导出为阅读页。
- `organize-results-navigation.mjs`：维护已整理结果的评分依据导航及预览副本。
- `build-classic.mjs`、`remake-classic.mjs`：现有素材生成入口；运行资源写入 `../ai-workspace/runtime`，过程稿写入 `../ai-workspace/previews`。
- `.deps/package.json`：绘图工具使用的 Sharp 依赖；安装文件夹不入库。

前端工程放在 `../../frontend/classic`，不与生成结果混放。Fashion 与 Classic 沿用原有 Sharp 工具依赖（`LLM-show-classic/tools/.deps`），未新增依赖。

活动版本见 [R10–R15](../results/index.html)。本次移入 obsoleted 的旧版本和中间产物可从 [移动清单](../results/obsoleted/moves.json) 定位。生成脚本沿用原轮次和输出目录。

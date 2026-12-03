# Fashion 生成与证据工具

在 `workplace/LLM-show-fashion` 执行本目录的 Node/Python 程序。生成和审阅流程以 `../rating-rules` 为准；目录整理不自动启动新一轮绘制或评分。

- `refresh-rule-page.mjs`：将现行 Markdown 规则导出为阅读页。
- `organize-library.mjs`、`finish-library-pages.mjs`：导出每人最新一版、对应评分及文件浏览页。
- `remake/`：绘制、组合、冻结、回包与研究工具；工作稿写入 `../ai-workspace/workspace`，冻结证据写入 `../results/archived/rounds`。
- `native/`：原生素材恢复程序；原件写入 `../../qq-show-fashion`，研究与工具链位于 `../ai-workspace/native-recovery`。

前端工程放在 `../../frontend/fashion`，不与生成结果混放。Fashion 与 Classic 沿用原有 Sharp 工具依赖（`LLM-show-classic/tools/.deps`），未新增依赖。

活动版本见 [Fashion 版本与评审](../results/index.html)。归档位置及保留依赖随各版移动清单登记。

## R23 起的区域审核

协调方在全员交稿后使用 `lock-formal-authors.mjs <Rxx>`。评委用 `regional-round.mjs draw <Rxx> --authorized-draw` 单次抽五套。R23 已有唯一抽样，沿用全部五套。

内置浏览器取原生校准后，由评委阅图并运行 `regional-round.mjs sign <Rxx> --seen-native`。冻结使用 `freeze-mix-round.mjs --round=<内部轮号>`，随后用 `materialize-regional-review.mjs <Rxx>` 固定审核台素材。下载角色图证并用 `retain-regional-proof.mjs <Rxx> <role> <download>` 核对留存。

实际阅齐后，评委用 `sign-regional-review.mjs <Rxx> <role> <draft.json> --seen-all` 签每份，再以 `sign-regional-review.mjs <Rxx> --summary --seen-all` 签全员汇总。协调方运行 `publish-regional-round.mjs <Rxx>` 和 `close-formal-feedback.mjs <Rxx>` 校验发布和全部签收。

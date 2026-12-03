# LLM Show

[版本与评审总入口](index.html)

| 项目 | 保留版本 | 评分规则 | 交互评审 |
| --- | --- | --- | --- |
| Classic | [R10–R15](workplace/LLM-show-classic/results/index.html) | [Classic](workplace/LLM-show-classic/rating-rules/README.md) | [Classic](http://127.0.0.1:5173/?review=1&version=R15) |
| Fashion | [R24–R29，第 84–89 轮](workplace/LLM-show-fashion/results/index.html) | [Fashion](workplace/LLM-show-fashion/rating-rules/README.md) | [Fashion](http://127.0.0.1:6187/regional-review.html) |

每版收录 13 位角色的造型、评分和证据。Classic R10–R15 提供当轮留存证据和交互复查。Fashion R24–R29 可复查当轮五套原生、逐区域图证及原签发评分。

在 `workplace/frontend` 执行 `npm ci`，再运行 `npm run dev:classic` 或 `npm run dev:fashion`。换装运行素材保存在各项目本地的 `ai-workspace/runtime`。

[前端启动说明](workplace/frontend/README.md) · [素材与评审入口](NEXT_ITERATION.md)

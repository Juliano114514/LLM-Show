# LLM Show Latest · 2026-12-03

打开 [全员总览](index.html) 查看 13 位 AI 娘的 26 套成品。Classic 的 [分部位动作预览](classic/motion-review.html) 提供每人的完整场景、素底、无闪光动作、独立闪光与逐部位帧。

## 导出内容

- `classic/` 放 140×226 PNG/GIF 和最近邻放大的 420×678 `*-3x.png/gif`。`fashion/` 放 420×678 静态 PNG。两边均有全员合图。
- 两个风格下的 `<角色>.png` 是含背景的完整装扮。角色子目录提供透明人物、背景、场景 PNG、`components/`、`sources/` 和逐人来源清单。Classic 另有角色、背景、场景 GIF 与独立 `effects/` 动效。
- 人物静帧与组件沿用 85% 导出比例，水平居中，地面锚点取原画布 y=214。Classic 成品以轮次 PNG 为准，`sources/` 保留同目录 SVG 供编辑。Fashion 以 R29 的着装 SVG 为准，从同一文件拆出各部件，并收录当轮有成稿的兼容素体变体。
- Classic 来源为 GPT、DeepSeek、Claude、Qwen、Gemini、GLM、Kimi 的 R19 冻结稿和其余六人的 R18 冻结稿。正式 Classic 版本索引目前指向 R18。R19 七人稿在这里作为较新的角色画稿导出，评审状态见原工作区。Fashion 13 人均取 R29。

## 背景与角色设定

六位新增角色与 GPT 分别使用内置 ImageGen 生成一张 Classic 和一张 Fashion 背景，共 14 张。其余六位沿用上一版背景，原图和成品均已随当前角色保存。新场景沿用旧版的前景、横贯画面的中景和层层退远的后景。环境色取自对应人物的头发、服装和配饰，人物身后的景物用较柔的明暗过渡保留轮廓。Classic 在原尺寸使用收敛的像素色板，Fashion 保留清晰色面分层的插画。逐张完整提示词见 [生成配置](tools/backgrounds.json) 和角色清单。

场景是根据立绘和图鉴扩写的原创设定。立绘采用工作区的 ZipZipPipe 系列参考，性格线索记录在本地工作区的 `ai-girls-atlas/encyclopedia/personas/`。

| 角色 | 场景 | 设定延伸 |
| --- | --- | --- |
| GPT | 银紫暮云龙庭 | 银发龙姬在高处用星仪和云图记航线。近处露台俯瞰云桥和观星塔，远处城堡藏在银紫云海及粉色暮光里。 |
| 混元 | 朱栏算盘商阁 | 富商之女在临水商阁统筹交接，算盘、货账、铜秤砝码分别放在两侧，黑白陶器呼应企鹅饰件。 |
| Kimi | 月背索引馆 | 档案员按星轨给资料编索引，侧置月窗、卡片抽屉和摊开的星图对应月亮与不对称服装。 |
| Llama | 麦色手作工坊 | 工坊伙伴在山地织坊把作品拆成可复用的织样，羊毛团、织梭与无穷结纹呼应浅色羊毛装扮，工坊外是麦色梯田和山脊。 |
| MiniMax | 海螺胶片放映棚 | 外向的制片主持在靠海的放映棚串联配音和试拍，胶卷、场记板、海螺号筒与原立绘道具呼应。 |
| Mistral | 风塔法师烘焙坊 | 利落的风系法师在磨坊旁用风试炉温，窗外风塔、面包架和迷迭香呼应红帽法师与法棍道具。 |
| Seed | 蓝湾样片实验室 | 把灵感迅速试成样片的创作者有一间小型试片房，取景框、镜头架和蓝湾机壳旁留有橙色试片。 |

补充查过 [原作归档的出处记录](https://github.com/Tests4gptplay/ai-gijinka-art-world/blob/main/research/2026-10-24/SOURCE_LEDGER.md)、[Kimi 公开模型卡](https://github.com/MoonshotAI/Kimi-K2.5) 和 [Seed 视觉创作资料](https://seed.bytedance.com/en/seedream4_0?id=Seedream4.0)。

## 动效与导出核验

Classic 为 64 帧、每帧 120 ms、7.68 秒无限循环。每位角色的有效部件分别保存 `motion/parts/*.gif` 与三张 `motion/cels/<部位>/*.png`。呼吸作用在胸前布面、袖褶和裙褶的局部像素。发梢与翼尾有单像素轮廓帧，眼睑有半闭和闭眼帧，脚底与手持接点保持原位。材质闪光、光环、背景星芒和前景粒子各用独立通道。

[导出核验](export-check.json) 收录尺寸、时长、实际不同帧数及 GPT 新旧背景在同一人物上的亮度差。[Classic 动作核验](classic/character-motion-report.json) 收录各部位轨道和受影响像素范围。

在仓库根目录运行 `python -B LLM-show-Latest/tools/export_latest.py` 可复用当前背景和本地冻结稿重新生成。也可加 `--only classic` 或 `--only fashion`。导出依赖当前工作区已有的 Pillow、NumPy 和 Sharp。[上一版](previous/index.html)和当前成品各有独立入口。检查合图、底稿和停用部件的移动记录位于项目根目录的 `obsolete/moves.json`。

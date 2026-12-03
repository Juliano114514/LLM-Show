# LLM Show Latest · 2026-11-10

打开 [index.html](index.html) 查看十四套成品。

- `classic/`：140×226 原尺寸 PNG/GIF，另有 `*-3x.png/gif`（420×678，最近邻像素放大）。
- `fashion/`：420×678 静态 PNG 和轻微呼吸/场景特效 GIF。
- 每层目录的 `gpt.png/gif` 等文件是该角色的全套装扮＋背景＋特效。顶层只保留带背景的完整套图和全员总览；人物、背景、组件和特效均在各角色子文件夹中。
- 每人文件夹：`components/` 包含各组件及已保留的原生兼容变体 PNG；`sources/` 保留对应 SVG；`effects/` 包含独立动效；`character.png/gif` 是透明装扮人物；`scene.png/gif` 是整套场景；`background-source.png` 保留 ImageGen 大图；`manifest.json` 记录来源、完整提示词和 GIF 解码结果。
- Classic 人物与场景已重构为 **64 帧、每帧 120 ms、7.68 秒循环**：人物底稿固定，只切换眼睑、少量发梢及部分翼尾尖的局部重绘帧；材质闪光另设独立时间线，无左右/上下形变呼吸。独立背景/场景光效仍保留原 32 帧、3.84 秒循环，合成时重复两次。Fashion 保持原 32 帧。
- 打开 [Classic 动作预览](classic/motion-review.html)，查看七人素底动画、完整场景、透明人物、无闪光动作、独立闪光及每人的局部重绘帧和全部64帧。[全员场景 GIF](classic/all-seven-animated.gif) / [全员素底 GIF](classic/all-seven-characters.gif)。
- `fashion/native-motion/` 的四个 GIF 来自真实原生 SWF，用 FFDec 导出根时间线的 40 个子帧。这些是原生部件动画，不代表 AI 装扮使用了同一件衣服；AI 成品 GIF 为新制作动画。

人物及全部 PNG 组件均缩小至原来的 85%，水平居中、保持脚底锚点，给背景留出更多空间；原 SVG 源文件保持原坐标。

人物只取自 `workplace/LLM-show-{classic,fashion}/results/newest/{id}/src/`。本轮只在导出阶段为既有人物制作局部替换绘制帧与独立闪光，不更改冻结稿、分数或验收状态。所有 SVG 保留原作者和现有素材的权利边界；本地资源导出不扩展其授权。

重新导出：在仓库根运行 `node workplace/export-latest.mjs`，使用已存在的 Sharp 依赖，不安装新依赖。该命令会更新本目录的导出文件。仅重制 Classic 动画：`node workplace/export-latest.mjs --classic-motion-only`；该模式使用现有背景与光效，不导出 Fashion，不修改原生素材及冻结稿。

## 背景设计依据

背景使用内置 ImageGen 生成，每个角色在 Classic 与 Fashion 中分别生成一张，共十四张。场景是结合识别点做的原创延伸，不当作原作者已经指定的居所或剧情。

| 角色 | 背景主题 | 使用的图鉴识别点 |
| --- | --- | --- |
| GPT | 云端龙庭 | 白发、龙角龙翼、白紫礼服 |
| DeepSeek | 深海女仆茶室 | 蓝发、鲸尾、深蓝白女仆裙 |
| Claude | 暖阳花窗书房 | 橙发、花饰、暖色长裙与书本 |
| Grok | 蔷薇月夜城堡 | 友善吸血鬼、金发、黑红裙装与蝙蝠翼 |
| Qwen | 烟雨江南水榭 | 蓝紫长发、中式衣裙、折扇 |
| Gemini | 双星猫咪天文台 | 蓝紫发、猫耳尾、异色瞳和四角星 |
| GLM | 月下银杏藏书阁 | 黑发狐耳、黑白衣裙与黑书 |

本地读取：`ai-girls-atlas/characters/{id}/README.md`、`encyclopedia/personas/{id}.md` 和 `encyclopedia/wardrobe-scenes.md`，使用主参考的 ZipZipPipe 版本，不混入校园等不同作者版本。

Classic 画风参考 `qq-show-classic/backgrounds/` 的原版 GIF 接触表；Fashion 画风直接参考原生场景秀截图中的柔和 Flash 插画背景。生成记录和完整提示词位于 [workplace/generated-backgrounds](../workplace/generated-backgrounds/)，每人成品 manifest 也保存完整提示词。

联网参考（2026-11-10 读取）：

- [九位角色识别点及署名](https://genderswapai.com/zh-CN/ai-gijinka/brand-to-character)
- [Grok 角色资料](https://genderswapai.com/zh-CN/ai-gijinka/grok)、[Qwen](https://genderswapai.com/zh-CN/ai-gijinka/qwen)、[GLM](https://genderswapai.com/zh-CN/ai-gijinka/glm)
- [包含原生场景秀截图的报道](https://news.mydrivers.com/1/795/795790.htm)；参考截图另存 `workplace/fashion-native-scene-reference.png`
- [Blingee 动画印章与闪光拼贴参考](https://www.picmix.com/blog/what-happened-to-blingee)

检查层级：导出脚本对生成 GIF 逐个重新解码，按对应时间线核对尺寸、帧数、时长、无限循环与多张不同帧；原生 SWF 动效另有实际导出帧。目录迁移完整性记录见 `workplace/move-integrity.json`。没有运行生产构建或业务测试。

原静态/组件检查：十四套人物均为 85%；1,933 个组件哈希及尺寸一致，原63份生成 GIF 解码记录及4件原生 SWF 动画检查见 [export-check.json](export-check.json)。本次 Classic 动画重构的实际帧数、各层不同帧、局部变化范围、固定图层、循环及受保护文件核对见 [character-motion-report.json](classic/character-motion-report.json)。

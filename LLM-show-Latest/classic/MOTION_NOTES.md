# Classic 分部位动作

打开 [动作预览](motion-review.html) 按角色检查，或直接看 [全员场景](all-thirteen-animated.gif) 和 [全员素底](all-thirteen-characters.gif)。

- `motion/parts/` 的每个 GIF 对应单个部位。`motion/cels/` 中的三个 PNG 是同一部位的原始、变化一、变化二。各角色的坐标、时间线、缺省部位和解码结果见 `motion/rig.json`。
- 眼睑在原面部坐标上重绘，Llama 保留原先的单眼眨眼造型。前后发与翼尾的运动只覆盖各自小范围。
- 呼吸为胸前布面、袖褶、裙褶的错相像素变化。衣身接缝、脚底和握点维持原位。鞋面、头饰、道具分别有短促材质变化。
- `motion/actions-only.gif` 是透明动作合成，`motion/sparkles.gif` 是独立材质闪光。`effects/` 另有独立呼吸、光环和场景粒子，`background.gif` 包含背景远景光点。
- `motion/action-mask.png` 标记动作合成像素，`motion/allowed-change-mask.png` 包含动作及材质闪光。可查看 [全员分部位记录](character-motion-report.json) 和 [统一解码记录](../export-check.json)。

# Llama Classic R12 作者交回

作者 `/root/llama`，固定评委 `/root/judge`。已完整签收 R11 独评与人评，原 [`author-review-receipt.json`](author-review-receipt.json) 保留；报告 SHA-256 为 `351cc388cecdf0b2363f0570dbfce7c4e944f4db685e097a3dfe107850fe09fa`。本轮只画 R12，不评分，不开 R13。

## 实际重画

只交 **`src/top-body.png/svg`、`src/top-arms.png/svg`**，全部140×226。从当前 R11 冻稿直接在原尺寸绘制，不使用缩图、全局锐化或噪点填充。

- **top-body：379像素**，半开框 `[53,95,87,138)`。领口卷边下加分段压暗和窄亮唇，肩/腋根向胸侧与腰端画转面；腹部以一条斜向垂褶配较短次折，连接下摆翻层的暗底、亮边，避免把整胸画成均匀长条。蓝胸标、两侧细绳和绒球原像素保留。
- **top-arms：445像素**，框 `[33,88,100,143)`。揉眼侧袖从前臂外弯到肘内分出较长转面、短压谷和不同高度收尾的次折；下垂袖从肩根/肘侧引出转面，腕口补内腔压暗与翻边亮唇。袖徽及细绳原像素保留。
- 两层 **alpha 逐像素相同**，只落笔在旧不透明布面。手、袖口接触点、原肩肘腕的位置不移动；新增是衣料分面，不把宽袖当裸臂改细。
- 揉眼手与上袖口 `[38,68,65,87)`、垂手 `[86,144,98,153)` 均逐像素相同；真实肤色像素、原蓝标/绳线及两枚绒球额外保护。

**top-body PNG SHA-256**：`1910c5e6dc4742e7c9ba22b8393f07b617e828da21712cf6378c5977a7600008`。

**top-arms PNG SHA-256**：`760d91c9efcf7da83b8444de7aeb27fc1d669780387121e401cebecdc95f37b3`。

全部 SVG 为整数像素 path、无内嵌位图。实际光栅化尺寸140×226，不透明像素全部一致；原半透明边缘的舍入差为 top-body 278像素、top-arms 292像素，本次未改这些像素或 alpha。未声称全图像素一致。SVG SHA 和保护结果在 [`pixel-checks.json`](pixel-checks.json)。

## 真原生衣料参照

已实际打开 **native-top-12（斜肩玫瑰长袖）** 的肩袖贴合、弯袖拉压短褶，以及 **native-top-18（工装夹克叠穿）** 的肩缝/袖腔暗面、胸腹裁片和腕口厚边。参照的是受力方向与像素层级，不把角色奶白柔布改成硬工装或玫瑰纹。

![实际来源1×：R11/R12衣层合成、top12、top18](actual-native-cloth-comparators-1x.png)

[top12真源6×](native-top-12-6x.png) · [top18真源6×](native-top-18-6x.png)。所有放大均为最近邻整数倍；制作源始终是140×226。

## 当前实际层与接口复核

`resolve-r12.mjs` 实际调用正式共用 `resolveIterationLayers`，读取 R11 frozen Llama、本轮固定 seed `classic-R12-8007494a9f09c262e1966e1e`，只在原 top 的 z50胸腹 / z85衣袖层替入候选。dressed-base 支持层未动。

| 作者诊断例 | 实际保留的原生层/选择 | 成品变化像素 | 观察 |
| --- | --- | ---: | --- |
| R12 M1 | 仅 own headwear；hair19/top18/邮差包3 | 0 | 本轮未选自身上衣，原生发衣包保持 |
| R12 M2 | own face/headwear/top；hair10/lower17/粉包2 | 626 | 新胸袖折可见，原生头发/裤腿和前层粉包不挪位，揉眼上肤保持 |
| R12 M3 | own top+bottom；Bob4/face16/legs16/随身听13 | 676 | 腰裙与原生腿鞋连续；耳机—细线—腰播放器维持固定佩戴，无强改握持 |
| F1 | 本角色全套 | 701 | R09困倦脸、R11右卷及R10长裙保持，仅胸袖衣料变化 |
| F1 换入原生脸 | native-face-11 整脸/绑定表情 | 701 | 新衣料不改变脸发/颌颈接点；不强求原生开放表情闭眼 |
| F1 恢复 | 回到原困倦 llama-face | 701 | 恢复图与候选F1逐像素一致 |
| R11 M2 旧例 | bottom19/粉串珠6，own legs | 551 | 上衣更新后原位隐腿无旧肤段，依赖卸装仍成立 |

**新 M3 实际腿合成**：`native-legs-16` z30 → 既有 `lower-16-interface-patch` 归 own bottom 的 z31 → R10 skirt z40；`native-prop-13` 随身听 z100 在前。候选不改这些层。原位隐藏 legs 由 resolver 重算，连同依赖腿16的 z31 支持卸去，own裙仍保留；不能当成简单过滤 legs 后其余层逐字节全同。派生接口仍计 AI 责任，不称原生100资源。

**旧 R11 M2 隐腿**：卸去 AI legs z30 时，归原生 bottom19 的 `lower-19-waist-context` z29 依赖也卸去；bottom19及粉串珠6仍原位。已实看隐藏结果，top 没有带回旧裸腿。

源选择/层序见 [`case-layers.json`](case-layers.json)。已实际打开1×前后、三例/F1衣料6×、新 M3和旧 M2依赖隐腿5×；这些是作者诊断，不代替独立浏览器验收。

## 关键保护

M2、M3、F1 的 y87之前头部、触点 `(58,74)`、y145以下全部画面均逐像素相同。底层腿肤、腕手及下半身未重画。

- R09 face SHA 仍为 `8bcfcee48c40bc996aad26c83ef2868e051daf778278a7f8e251159fc0e0c7b3`。
- R11前/后发 SHA 仍为 `80fec0a401f20b8316eea642d71a847b15d0834319b125f2848c6baac595df38` / `991cc7155b6caa1f80095dafa282d783d0483a3e50efea7ac5086dcf6cd361ff`。
- R10长裙 SHA 仍为 `50b57bebc1c21843e47fcc83f5906d51067e7125de946e42dd80f0674faafd55`，主次谷、下摆亮唇和羊驼纹保留。

未写共享资源、top单图/character合成、原生部件或其他身体层；交回真实分层供协调者冻结。未写测试、构建或操作设备。

## 前后依据

![胸腹层1×](top-body-before-after-1x.png)

![双袖层1×](top-arms-before-after-1x.png)

![固定例、旧例、换脸恢复1×](cases-before-after-1x.png)

[胸腹6×](top-body-before-after-6x.png) · [双袖6×](top-arms-before-after-6x.png) · [M2衣料/粉包6×](R12-M2-cloth-before-after-6x.png) · [M3衣料/随身听6×](R12-M3-cloth-before-after-6x.png) · [F1衣料6×](F1-cloth-before-after-6x.png) · [M3原位隐腿5×](R12-M3-legs-hidden-before-after-5x.png) · [旧R11 M2原位隐腿5×](R11-M2-legs-hidden-before-after-5x.png)。衣料细图两侧只对称隐藏背景、aura、背饰、effect，保留实际发脸和 prop。

## 剩余

本轮已重画胸腹/双袖主次分面，但 **原最外圈浅软边、细小织物/袖口纹理及新折自然度**仍需评委按实际1×判断，不能凭新增线簇宣告整衣达标。

其他残差：左后发/左低卷旧宽面与脸际软缘；裙中央细次褶、衬裙蕾层和两侧羊驼小纹；长耳/蓝标及裙外缘；素体垂肩起点偏方、后足窄硬。本轮未修改这些区域。未抽组合、动效及历史R06花束没有新增取证。

作者交回即停止，等待同一评委 R12 意见，不启动后轮。

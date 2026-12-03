# Llama Classic R14 作者交回

作者 `/root/llama`，固定评委 `/root/judge`。已签收完整 R13 独评、wording勘误及人评，原 [`author-review-receipt.json`](author-review-receipt.json) 保留。来源报告 SHA-256 为 `a2d3118c4b9165c9f8564d776ea19986bd59871ebb14ba45820a209867733a59`。只画 R14，不评分，不开 R15。

## 本轮选择与实际改动

选择集中修 **独立素体 body**，不机械扩到着装腿鞋或衣袖。只交 `src/body.png` 和同名 `body.svg`，140×226。

- **图右下垂肩：26像素**，约 x79–87、y95–109。调整肩峰向上臂的短阶轮廓，使外弧先鼓后收；内部亮面收成较短圆面，内侧转面接到一道短斜肤影，减少原纵直亮条和方起点的拼片感。沿用原生暖肤色阶，不横切成橙色腕箍。
- **后足：38像素**，约 x79–89、y201–207。足背到足弓组织一条短斜转面，前掌外侧补一像素侧面，圆收跟部下角；保留踝轴、原足位和 y208接地边。不是抬脚、换承重脚或移到另一双鞋下。
- 共64像素变化；未动头、揉眼指群、肩肘腕关节锚点、前支撑腿、膝及后踝上段。颜色全部沿用原肤色族，直接在140×226画小体面，没有缩图、全图锐化或自动加粗。

PNG SHA-256：`4ea4bf3c82d4dcb6e39fcab707c3612e2d2c7cda72fe0c67090ca92f779fe002`。

SVG SHA-256：`f32768e4c09594121af9f11e9eb20cd3b3b8ecd0cf8d5124025051d7c57ad04b`。

SVG为整数像素路径、无嵌入位图；实际渲染140×226，所有不透明像素与PNG一致。192个半透明像素仍有光栅化舍入差，未声称整图逐像素相同。

## 真实原生小转面参照

实际查看 **原生Default/base-top** 的肩峰—上臂亮面、侧影收放，以及 **base-legs** 的踝至跟、前掌侧面/趾簇与接地暗阶。它们是当前 `_review-base/assets-classic/base/` 的真实原件。

Default是较正面的脚、外展臂，Llama是垂臂/轻交回足；只校小体面和像素肉量，不机械照搬轮廓或宽度。衣物遮住的内部不作裸模真值。

![实际1×：R13独立素体、R14独立素体、原生Default实际层合成](actual-default-comparator-1x.png)

[原生Default肩臂8×](native-default-top-8x.png) · [原生Default踝足8×](native-default-legs-8x.png)。整数最近邻只用于看色簇，未缩回制作。

## 保护检查

- 原身体 `[32,51,79,92)` 揉眼/头与上臂邻域逐像素相同；未动真实揉眼动线或困倦成品的R09 face源。
- 前支撑腿 `[54,143,71,213)` 逐像素相同；后踝 `[77,180,93,201)` 逐像素相同。
- 后足接地行 `[77,208,93,209)` 逐像素相同，前后足高度差保留。
- R13左右新发/耳、R12胸袖、R10长裙均未写入。当前着装 legs 源未改，SHA-256仍为 `8522f016e336633271aa8750795c835eb09582fb1de384180cf2ee38cb499391`。
- face源仍为 `8bcfcee48c40bc996aad26c83ef2868e051daf778278a7f8e251159fc0e0c7b3`；长裙源仍为 `50b57bebc1c21843e47fcc83f5906d51067e7125de946e42dd80f0674faafd55`。

完整检查在 [`pixel-checks.json`](pixel-checks.json)。小转面是否充分自然、后足肉量是否达到原生标尺，交固定评委看实际独立素体，不由作者自评分。

## 两组真实 legs 与依赖卸装

`resolve-r14.mjs` 实际调用正式共用 `resolveIterationLayers`，读取 R13 frozen Llama及R14固定 seed `classic-R14-df4116e0fa45c58666cbba6e`。检查了真实层：**独立 `body.png` 不在这四个运行案例的图层中**。本次 body 改动不回写着装腿或鞋，所以三混搭/F1画面无新材质变化，不能把裸足改善迁入鞋层或融入评分。

| 作者实看例 | 实际选择/功能 | 本次运行变化 |
| --- | --- | ---: |
| M1 | own headwear；hair20/top20/lower9，晶体17悬浮装饰 | 0 |
| M2 | own face/headwear/top/legs，hair16/bottom8/肩背邮差包3 | 0 |
| M3 | own face/legs，hair13/top4/bottom6，足旁包15 | 0 |
| F1及face9换入/恢复 | 自有全套→native-face-9整脸/绑定表情→自有恢复 | 0 |

**M2真实层**：native-bottom-8 的 `lower-8-waist-context` z29 → own legs z30 → bottom8 z40，肩包3 z100在前。原位隐藏 legs 经resolver重算，同时卸去依赖AI腿的 z29腰口支持；bottom8与肩包3保留。已实际看卸腿图，动物鞋与裸腿消失，top不留旧腿。

**M3真实层**：native-bottom-6 的 `lower-6-waist-context` z29 → own legs z30 → bottom6 z40，足旁包15 z100保留。隐藏 legs 也同卸 z29腰口依赖；原生一侧原完整lower6按依赖改为bottom6。不能称除 legs 外所有层严格相同。

M3胸前蓝包来自 **native-top-4**，与足旁 **prop15** 分开核；没有把它们当作同一件或强迫手持。M2肩包按肩带悬挂，M1晶体按悬浮功能保留，均未移原生配件。

F1实换native-face-9后发际/颌颈未见新断接；恢复图与原F1逐像素相同，揉眼及困倦脸恢复，不要求开放原生表情闭眼。真实ID、源路径和依赖层在 [`case-layers.json`](case-layers.json)。这些是作者实际渲染/阅图诊断，不代替正式浏览器独评。

## 1×与整数倍证据

![独立素体1×前后](body-before-after-1x.png)

![左半为旧肩/足，右半为新肩/足，8×](body-small-planes-before-after-8x.png)

[完整独立素体4×](body-before-after-4x.png) · [M2原装/依赖隐腿5×](R14-M2-original-versus-legs-hidden-5x.png) · [M3原装/依赖隐腿5×](R14-M3-original-versus-legs-hidden-5x.png)。隐腿图两侧只作同源依赖卸装，保留实际prop，上身和宽袖不当旧腿。

![运行案例保护1×：本次未改运行部件](runtime-preservation-1x.png)

## 余项与边界

独立肩/后足已增加局部体面，但没有借此宣告全部解剖自然度通过。实际着装 legs/动物鞋仍是旧稿，本轮未修其肤面/厚边；本次亦无新的历史only-legs/仅top或R06花束正式浏览器回归。

衣料余项：肩胸袖宽亮面与织物细衬、裙中央次褶/蕾层、两侧羊驼小纹及衣裙最外缘；发余项：邻脸侧上段细次丝与少量未改软缘。R13耳缘/左右谷峰、R12布料和R10裙保留。动效与未抽组合未审。

未写测试、构建或操作设备，未写共享资源或衣装合成。交回即停止，等待同一评委R14意见，不开后轮。

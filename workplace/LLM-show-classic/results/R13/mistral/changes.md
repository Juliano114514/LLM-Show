# Mistral Classic R13 — 白裙宽面与内衬明度

基于完整 R12 独评（SHA256 `f066d7231df7beb2cf2a4720c9afc109d73e1a3cfbb6cc39e1cde76b42448bb5`）与已签收人评。本轮仅改 `src/bottom.png/.svg`，同步 `bottom-design.svg`；不评分、不开 R14。

## 原尺寸布面结构

当前动作是叉腰、持剑，裙褶从腰束及既有裁片接点出发，依垂重方向下沉。直接在140×226整数坐标画中暗面、较短折谷和窄反光，原尺寸栅格化；放大图仅最近邻。

- **图左主白裙幅**，约 `(44–64,135–188)`：由腰束向左下展开较长主折，转面在裙片展开处加宽，暗谷分段提前收窄；亮面比暗线延伸更长。较短次折约 `(44–57,147–173)` 从旁侧受力点起，在接近裙脚前收束，避免等距同长条纹。
- **图右白片**，约 `(81–106,140–188)`：从红内片旁的白片起点向外下方展开，分中暗转面、短斜谷和较窄亮唇；外侧次折在不同高度收尾。白片与红内裙继续独立。
- **内衬及下摆**，约 `(32–67,191–196)`、`(93–110,190–196)`：用较暗、略冷的象牙衬面放在外白布亮唇下，补短内压暗与不等宽翻回面；外白布、衬层和红橙下级有独立明度。没有改变下摆 alpha 或加大裙脚轮廓。
- 仅写原不透明白布/浅衬面，改576像素，bbox `(32,135)–(110,196)`；alpha逐像素不变。没有全局锐化、随机撒高光或高精图缩小。
- R08 既有白裙褶/短压边189像素、R10 红橙布面/裙脚673像素，全部设为保护点并核得原样保留。R12 白胸袖、R11 卷发、身体与剑手均不写入本轮源。

改动数仅用于范围核对，不代表整裙完成或评分。画布、XML、alpha及历史改点保留见 `static-verification.json`。

## 实际原生参照

本轮实际查看了原生1×与4×图，来源和哈希见 `author-manifest.json`。

| 原生 ID | 实际采用的可比点 |
| --- | --- |
| `native-bottom-11` | 束点展开、主次折长度与逐级裙片厚边；保持本角色长裙而非照搬短裙。 |
| `native-bottom-14` | 层片叠压、压暗与收口厚度；白布色阶仍依本角色。 |
| `native-top-18` | 内翻衬面、外布主面和薄亮缘分别组织明度。 |

![bottom11 原生1×](evidence/bottom-11-native-1x.png)

![bottom11 原生4×](evidence/bottom-11-native-4x.png)

![bottom14 原生1×](evidence/bottom-14-native-1x.png)

![bottom14 原生4×](evidence/bottom-14-native-4x.png)

![top18 原生1×](evidence/top-18-native-1x.png)

![top18 原生4×](evidence/top-18-native-4x.png)

## 固定三配实际层与佩戴

实际调用现有 `resolveIterationLayers`，使用 R13 固定选择和冻结原生池。完整 src、z、选择与支持层归属见 `actual-layers.json`。

| 案例 | 实际装配与检查 |
| --- | --- |
| M1 | 只换 AI face。hair9、top14、完整 lower14 z40及腰链 `prop4` z100保留；新白裙不参与，前后逐像素相同。 |
| M2 | AI headwear/top/bottom；原生 hair8、face7与赤足 `legs1` z30保留。归 AI bottom 责任的 `lower1-interface-patch` z31 在新裙z40后方，蝴蝶胸针 `prop5` z100在胸前；原生赤足不是漏鞋。 |
| M3 | AI face/headwear；原生 hair7、top10、完整 lower11 z40与樱桃胸针 `prop14` z100保持。新白裙不参与，前后逐像素相同。 |

已实际查看 M1/M3 的1×、M2 原装与仅隐legs 4×、M2 去胸针1×。蝴蝶胸针仍在上衣胸前，樱桃胸针保留其原生胸衣位置，不为佩戴件移动手。M2 所露原生足端与裙摆前后关系清楚；仅隐legs时，腿1和z31依赖补片都从解析层卸去，新裙/上身没有带回旧裸腿或红鞋。

诊断双方同样去除背景、光环、背饰及effect以看清布面，不是正式浏览器评分图。

![M1 1× 前后](evidence/M1-comparison-1x.png)

![M2 1× 前后](evidence/M2-comparison-1x.png)

![M2 4× 前后](evidence/M2-comparison-4x.png)

![M2 仅隐legs](evidence/M2-no-legs-after-4x.png)

![M2 去胸针](evidence/M2-no-prop-after-1x.png)

![M3 1× 前后](evidence/M3-comparison-1x.png)

## F1 前后与表情

左右为 R12 源 / R13 新源。已实际查看 F1 的1×/4×、裙源4×及换入 `native-face13` 的1×，原动作、剑手、腰束与红鞋接点保持。自有脸恢复图即 `F1-after-1x.png`。

![F1 1× 前后](evidence/F1-comparison-1x.png)

![F1 4× 前后](evidence/F1-comparison-4x.png)

![裙源4×](evidence/bottom-after-4x.png)

![F1 换 face13](evidence/F1-native-face-13-after-1x.png)

花束辅助图保留专用低袖掌、前指与共同左袖，只随同引用新裙；不冒称本轮正式花束复验。源层保护哈希逐项记录在 `author-manifest.json`。没有写测试代码，作者源图/静态重组不替代固定评委原装/隐藏层浏览器复验。

## 剩余

- 本轮白裙两侧及浅衬层有实改，中心更大白面、原作更多细衬级数、刺绣与材质细节仍有压简；不宣称整裙完工。
- 原外轮廓与 alpha 保留，白裙旧软斜缘仍在；帽羽软边、其余粗卷和层内细丝不足未修。
- R12 胸袖短谷保留，肩片/袖根及胸前仍有较均匀宽亮面，后续须继续按受力补层次。
- 肘暗点、拳根封线与薄后足，法棍短纹/护手暗面、独立衣绣均未改。
- 正式 R13 原装/隐effect、M2 隐legs依赖及对应历史接口仍由协调者交固定评委；花束/其它只腿只top等未获本轮新正式验收，动效和未抽中组合未审。

仅本人 R13 写入，无共享、原生或合成角色资产变更。收件保留，交回停止。复现入口 `author-r13.mjs`。

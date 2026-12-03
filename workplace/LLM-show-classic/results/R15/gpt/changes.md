# R15 GPT — 近胸上臂与掌根

作者 /root/gpt。基线为 R14/gpt/src 冻结层；本轮只写 R15/gpt，不评分、不改收件、不启动 R16。

## 实际修改

本轮沿原动作补近胸上臂体量并展开掌根，不移动抚胸手指/接触点或托云锚点。源层核实后，上臂实际属于 top-body，抚胸前臂/掌/袖腕属于 top-arms，因此分别修改两层而非把上臂误画进前袖层。

坐标为 140×226 原生画布，左上为原点；bbox 含端点。

| 实际层 | 原生改点 / alpha变化 | bbox | 改法 |
|---|---:|---|---|
| body.png + body.svg + body-design.svg | 41 / 11 | [48,100]–[65,110] | 上臂外弧补厚，腕根内折改短暖面，掌跟外沿展开 |
| top-body.png + top-body.svg | 22 / 11 | [48,100]–[52,110] | 11行上臂外轮廓各向外一像素，原轮廓移作中暖转面 |
| top-arms.png + top-arms.svg + top-arms-design.svg | 9 / 3 | [58,102]–[65,108] | 掌跟补3个轮廓像素，原暖灰接缝/内折收成肤色转面 |

上臂增量在 y100–110 随斜轴推进，近肩和肘端仍按旧轮廓收束；不是把整个肢段平移。掌根在 x63–65/y102–104 补外沿与相邻肤面，减少原先靠袖口挤成细尖折的读法；下方两处可见前臂短面在 body/top-arms 同步。着装层没有改任何既存 R≤B 的不透明冷色衣料像素，主袖腔、袖口紫色折面保留。独立 body 掌跟外沿覆盖4个原中性胸衣载体像素，表示手在胸前的原有压叠；这4点没有据此改进 top-body 衣料。

y<100、y>110、手指接触区 x61–67/y≤101、图右 R14 托云腕区 x≥100 的三层像素均无变化。肩点、肘端/前臂方向、抚胸指尖、F1 蓝云与承托掌位置均保持；R14 已修短暗楔/暖面未回退。R13 face、R11 hair-back、R08 hair-front、R12 bottom、legs、双角/翼/尾/prop 未改。

## 真实参照与前后

实际查看 1×和整数倍局部的原生源，并逐字节复制到本角色目录：

- reference-native-default-1x.png ← R10/_review-base/assets-classic/base/top.png，只取可见裸臂/腕掌，不推断衣内身体。
- reference-native-01-1x.png ← native-review/body-corpus/01.png，核屈臂掌根的短肉面/折向；长裙覆盖区不作裸腿真值。
- reference-native-14-1x.png ← native-review/body-corpus/14.png，核上臂到肘、前臂的连续体量与屈腕；衣裙遮住的部分不推定。
- reference-native-top12-1x.png ← native-review/top-12.png，核袖腕邻接；reference-native-prop19-1x.png 为本轮实际绿花腰饰源。

[native-arm-reference-1x.png](native-arm-reference-1x.png) 为原生与最终素体同尺度；reference-native-default/01/14-arms-8x.png 是原坐标裁切的8×最近邻。

[comparison-1x.png](comparison-1x.png) 依次为 R14 own、R15 own、R14 body、R15 body；before/after-body/top-body/top-arms-1x.png 是实际层；before/after-*-chest-detail.png 是 x40–73/y90–131 的12×最近邻。未制作高精图缩小、通幅加锐或撒点滤镜。src 中只有8个实际改动文件，没有复制旧整目录，也没有写 character/top/hair 合成资源。

## 正式选择与作者静态诊断边界

本轮冻结 seed classic-R15-99bea5370229b955d38eaa09。依据 R15 校准实际层作作者诊断；N3 使用复校通过的 prop19，不沿用初抽的 prop1 花束。

- M1 只选 own legs，保 hair19/top10/bottom14/肩背邮差包3。本轮上臂和掌根不进入该例；去效前后图差0，不拿此例证明手臂修复。作者组合把 full lower14 拆为原生 waist-context14 z29 + own legs z30 + bottom14 z40。卸腿同时撤 own legs 与其依赖 z29，原生配对图将 full lower14 换为真实 bottom14。
- M2 选 own top+bottom，保 hair16/face13/原生深牛仔 legs18/原位足旁直立吉他16。作者组合以真实 legs18 z30 承接 own bottom z40、top-body z50、top-arms z85；不把仍带原裙裤的 full lower18 留在下面。去效前后实际露出9点，本轮上臂多数被金发遮住，不能用遮挡处声称已直接看清。空掌不必握吉他。作者卸腿撤真实 legs18，原生配对将 full lower18 换为 bottom18。
- M3 只选 own top，保 hair3/face4/猫耳12/完整 lower12/绿花腰饰19。去效前后露出31点；完整 lower12 原样，没有拆它的原腿。绿花结仍贴图中衣腰交界，细链向下，未移动配件、未把它改成手握花束；原 top8 的自带肩袋不强塞给新上衣。

[M1-selection-hidden-legs-1x.png](M1-selection-hidden-legs-1x.png)、[M2-selection-hidden-legs-1x.png](M2-selection-hidden-legs-1x.png) 每图为旧层全装/新层全装/旧层卸腿/新层卸腿；N1/N2-native-no-legs-1x.png 为原生拆层后的配对。作者诊断明确撤依赖，不声称只滤一张腿PNG且其它全部层严格相同。正式 resolver 的派生支持层、原生边界和双方隐藏证据由协调员拍摄、固定 judge 核定，作者静态拼图不代替正式验收。

[M3-waist-prop19-1x.png](M3-waist-prop19-1x.png) 为同原位仅去 effect 的新旧衣腰图；M2/M3-before/after-chest-waist-8x.png 是对应8×裁切。

## 旧例回归与表情

旧 R14 M2 使用该轮 independent.json 的实际 actualLayers、原 seed/配件/选槽，只替换本轮 top-body/top-arms，保旧 face/headwear/legs 等。分别留原装、双方隐 hair16、双方隐 hair16+effect 的1×及8×图。R14-M2-regression-no-hair-no-effect-1x.png 和 before/after-chest-8x.png 可直接看近胸上臂与掌根变化；这不是重抽或把隐发图当原装。协调员另拍正式旧例回归。

[F1-face17-switch-1x.png](F1-face17-switch-1x.png) 顺序为 own→真实 native face17整脸/表情→own还原；自有脸无改，切前/恢复图文件字节一致。脸发颈接口不因局部腕臂补厚而改动。

## 自检、保护与余项

三张 PNG 均140×226 RGBA。五张实际 SVG 分别真实渲染，与对应 PNG 的 RGBA 通道差0。R14 own 按冻结部件次序复装，与 R14 character 像素差0后才替换新实层作对照。新增alpha仅上臂11点和掌根3点；未清除旧像素或动其它区域。以上是资产/选层自检，不作作者评分。

本轮实做了上臂外弧体量和掌根局部展开；肩肘整条结构、掌指是否已完全达到标准，仍须固定 judge按1×实际图裁定。没有以改点数宣称 P1 全清。body 只在独立素体中审，不以衣内未知体面强推裸身结构；花束专用腕层未修改，未新增其正式回归。

仍保留：领旁银发/白袖 [87,98,7,8] 紧边、其余侧下波浪仍合长片、外裙 [71,132,35,73] 更多级分片不足、两侧内眉/睑开合略紧。人评宽发面细丝和衣片层次仍应逐部位核，本轮不因腕臂改动宣称其它余项完成。未抽组合与动效未覆盖。

最终 PNG SHA-256：

- body：b8a972ab51e6893d4f2ea0b882e75b8335fc92a9df5b8b1ff27b94abe3fe8691
- top-body：19eb4d4b3394e915330daefbaf20e3db5e38e7ad69c3575eeca950255631ebf1
- top-arms：3db728ec08a503f8cc1a9945e69aa9fc3a061e826aefa359c46b5ba4c9773f19

没有修改原生、共享、装配器、历史接触片、回执或评分。新 top-body/top-arms 指纹需要协调员按真实冻结实层接入，未为旧接触片强改输入哈希或重绑。交稿后停止，不再写本轮输入。

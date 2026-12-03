# Mistral Classic R15 — 最终胸袖、中央白裙与后发转面稿

以完整 R14 独评（SHA256 `5a0e5ee4c8c9c6c82c5dda008e5c26130e9f98b1ee13ad9dc9f280b374cbda40`）与已签收人评为基准。仅本人 R15 目录写入，不改回执，不评分，不开 R16。以下交付是作者稿，不是验收通过声明。

## 可见整体修改

全部新色簇在140×226整数坐标绘制，同尺寸栅格化；4×最近邻。核心目标是接成连续转面，而非在原宽面上均匀添加短线或散亮点。五层 alpha 均逐像素不变，手势、衣片外形和接点不移动。

| 源层（PNG + 同名 SVG + design SVG） | 实际改动 |
| --- | --- |
| `top-body` | 114像素，bbox `(59,96)–(78,125)`。由领下收束向胸下展开较宽暖暗面，前反光与内压谷分别起止；另一侧白胸面较短，沿束腰中心白片接出连续收窄面。红侧片、领结与金色系带仍独立。 |
| `top-arms` | 119像素，bbox `(40,102)–(98,122)`。左肩到屈肘、前臂向袖口补连续内面与更长外反光，屈肘压影较短；右袖按自身方向接出内压层和翻回面。袖口结构接在旧暗腔之后，未横盖腕掌。 |
| `top-native-prop-1-arms` | 50像素，仅同步共同左袖的连续转面；低位右袖掌、前指和接触坐标保持。 |
| `bottom` | 271像素，bbox `(68,137)–(100,187)`。补中央原宽白面的长转面，向裙幅展开而渐宽，短暗谷与亮唇错开长度；右邻面再补短斜次折。旧斜褶旁白布加短收尾转折，避开红橙和已修侧裙。 |
| `hair-back` | 126像素，bbox `(38,82)–(83,144)`。余下橙片分出后沉子束，以前后压暗、中面和收窄短峰接到红尾；颈旁根部再分一小层，保留既有前卷与边界。 |

保护结果：叉腰手、握剑手的指定矩形与花束低掌逐像素不变；R08 白裙189点、R10 红橙673点、R13 侧裙/内衬576点均原样保留；R11 后发443点、R14 后发138点也全部保持。R14 已修帽羽/下檐源完全继承。R12 胸袖在本轮继续改画转面，未把整片声明为逐像素不变。

差异框、手区、alpha 与历史改点检查见 `static-verification.json`；源和参考哈希见 `author-manifest.json`。改点数只说明范围，不代替视觉评分。

## 真实原生参考

本轮实际打开1×和4×：`native-top-12` 的肩肘拉压、`native-top-18` 的袖腔/衬面、`native-bottom-11` 的束点展开与分级厚边，以及 `native-hair-3/6` 的回谷停亮和收梢。采用可比面组织，保留本角色宫廷衣裙、长卷和配色身份。

![top12 原生1×](evidence/top-12-native-1x.png)

![top12 原生4×](evidence/top-12-native-4x.png)

![top18 原生1×](evidence/top-18-native-1x.png)

![top18 原生4×](evidence/top-18-native-4x.png)

![bottom11 原生1×](evidence/bottom-11-native-1x.png)

![bottom11 原生4×](evidence/bottom-11-native-4x.png)

![hair3 原生1×](evidence/hair-3-native-1x.png)

![hair3 原生4×](evidence/hair-3-native-4x.png)

![hair6 原生1×](evidence/hair-6-native-1x.png)

![hair6 原生4×](evidence/hair-6-native-4x.png)

## R15 固定选择与真实卸腿

实际调用现有 `resolveIterationLayers` 与冻结原生池。完整选择、src、z、支持层和双方隐腿列表见 `actual-layers.json`。

| 案例 | 实际层序与用途 |
| --- | --- |
| M1 only legs | 原生 hair19/top10/bottom14、肩背邮差包 prop3 保留。原腰口 context z29、own legs z30、原可见 bottom14 z40；只换腿，本轮前后逐像素相同。 |
| M2 own top+bottom | 原生 hair16/face13、牛仔腿 `legs18` z30保留；归 AI bottom 责任的 `lower18-interface-patch` z31、新裙z40和上衣/袖层接合。红白电吉他 prop16 z100仍足旁直立展示，不改手握琴。 |
| M3 only top | 原生 hair3/face4、完整 lower12 z40与腰侧绿花饰 prop19 z100保留。上半身支持肤止于原裁界；花饰贴在衣裤腰缘前，去花图可见衣腰接合，不让手抓腰花。 |

正式新 M1/M2 都实际重新解析了**原生与AI两侧同坐标真隐legs**，没有只在合成图遮住腿：

- M1：N1 从整块 lower14 切为原可见 bottom14；AI侧卸掉 own legs 与 z29 腰口依赖，双方均不再保留腿层。
- M2：N2 卸 native legs18，保留原 bottom18；AI侧卸 native legs18 和依赖 z31，保留新裙/上衣，没有旧裸腿或红鞋残影。
- 佩戴/旁置道具在上述诊断中原位保留，腿显示操作没有改变 prop 身份。

已实际查看 M1/M2 两侧隐腿1×、M2/M3 原装4×、M3 去腰花1×、F1 1×/4×和 face17 换入1×。肩胸/袖腕、裙裤与腰缘挂点未见本次新增断口；结果限这些作者图可见部分，不能代替固定评委正式浏览器复验。

## 前后与定向旧例

左右为 R14 源 / R15 新源，同一 R15 固定选择。双方对称去掉背景、光环、背饰与effect便于看主体，原配饰保留；不是正式评分截图。

![M1 1×前后](evidence/M1-comparison-1x.png)

![M2 1×前后](evidence/M2-comparison-1x.png)

![M2 4×前后](evidence/M2-comparison-4x.png)

![M3 1×前后](evidence/M3-comparison-1x.png)

![M3 4×前后](evidence/M3-comparison-4x.png)

![M3 去腰花](evidence/M3-no-prop-after-1x.png)

以下隐腿图左为原生侧、右为AI侧，位置和尺寸相同：

![M1 双侧真隐腿1×](evidence/M1-paired-no-legs-after-1x.png)

![M1 双侧真隐腿4×](evidence/M1-paired-no-legs-after-4x.png)

![M2 双侧真隐腿1×](evidence/M2-paired-no-legs-after-1x.png)

![M2 双侧真隐腿4×](evidence/M2-paired-no-legs-after-4x.png)

R14 F1 的角色标准 preset 与当前 F1 相同，使用其冻结源为 before、R15 改层为 after作定向回归，另存 `R14-F1-regression-*` 供定位；没有把相同 full preset 的重复图当成新增独立组合覆盖。

![F1 1×前后](evidence/F1-comparison-1x.png)

![F1 4×前后](evidence/F1-comparison-4x.png)

![旧R14 F1 定向回归4×](evidence/R14-F1-regression-comparison-4x.png)

![F1 换入 face17](evidence/F1-native-face-17-after-1x.png)

自有整脸复原稿为 `F1-after-1x.png`。花束辅助图沿用低掌/前指/支持肤，共同左袖同步本轮材质；不冒称正式花束新验收。帽羽、脸、独立 body、上半身支持肤、腿/鞋与法棍道具源未改。回执仅只读计算哈希，未写入。

## 自检与实际余项

- 5层均为140×226，SVG XML可解析；alpha全相同。手保护区、低掌、历史主要改点已实际比对。没有写测试代码。
- 胸袖、中央白裙与余发有本轮连续转面实改，仍可能存在次级褶、细衬级数、卷内细丝与原作密度压简；不自行宣称全部人评关闭。
- R14帽冠上/右后段、其余发边和白裙旧斜缘的软过渡没有在本轮统一重描；已修帽羽/下檐与两段发环保持。
- 独立素体肘暗点、拳根封线、薄后足，法棍短纹/护手暗面及独立次级衣绣仍未改。
- 当前新三例、双方隐腿、标准F1和定向R14 F1仅有作者静态证据；正式原装/隐effect及历史其它只腿、只top、花束与全池兼容未由这些图证明。动效和未抽中组合未审。

仅本人 R15 源层与材料文件写入，无共享/原生资产、合成角色稿或回执变更。复现入口 `author-r15.mjs`。交稿后停止写入，不开启 R16。

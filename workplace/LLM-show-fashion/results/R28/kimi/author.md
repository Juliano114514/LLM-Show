# Kimi · Fashion R28（内部 88）作者交稿

继续从已签评的 `ai-workspace/workspace/kimi/r06-standard` 起稿，没有派生目录。开工确认 R27 全 13 人签收且 `nextRound:88`，本角色 review / feedback / 回执哈希与正式签收一致。本轮集中同一腰部装配的两项：`ki27-clef-chain` 和 `ki27-waist-point`。已认可的斜白内裙、连续左白边、左深外盖/长后片、右宽紫翻全部保持原字节。

## 依据与实际定位

重新实看标准立绘、A-Pose、body-standard 与四张 drawing-study，并核 R27 的逐件评审。重点是 `fashion-design/garments.md` 3.9 束腰，以及 `accessories.md` 4.20 大月、4.21 / 4.21.1–3 谱号、短蓝件和小月。02 的腰封单件、03 第 3/5 步用于核装配，04 只提供母件解释；独立串联方式与可见长轴/中央环以原画为准，没有照通用分解符号补背扣或难读微孔。

原画腰部的直接裁切见 [reference-waist-original-crop.png](reference-waist-original-crop.png)。它能确认大月旁另有细长轴/中央环，下面是很小的蓝连接，再下是更低的小月。当前稿的对应原挂根为 `(58,103)`，大月则由另一根 `(60.9,98.1)→(48.6,113.1)` 链悬挂；两组没有合并。

本轮唯一固定 seed：`dfa92ac23f30ef0b133063a9baa2c64c663a2dfbda63e98e`。已实际看 R28 共用 `scoring/native-calibration.png` 和 `native-accessories.png`：固定五套用于尺寸、衣面/硬件主次和短金属光的校准，没有从中声称存在同构腰谱号。另看分册列出的商城原生 GIF：`1018483` 的细链/长杆挂序、`1014679` 的珠与尖坠分节、`1032297` 的深衣面和小扣反光分工。保留 GIF 首帧 1×及按原尺寸整数放大的 4×，没有拉伸成统一长宽；这里只参考构造与明暗频率，没有复制其几何、纹样。来源和哈希见 [native-evidence.json](native-evidence.json)；这些商城 GIF 不作未取得的 SWF 证据声明。

## 两处修改

**top：短前下尖。** 保留原束腰上口、两侧收腰、六钮三链和全部扣根，仅把原底部浅弧收成 `(69.5,105.2)` 的短尖，左右仍接 `(57.6,101.2)` / `(81.9,100.9)`。同步本片实际轮廓及既有裁切面，增加少量前尖转面，底边只留窄接触暗与弱银灰边；没有把腰封延成长围裙，也没有移动裙腰。

**prop：独立三节串。** 移除旧简化弧线和重复环，在原 `(58,103)` 根下重画细长轴/中央回环、短蓝连接、最低小月。细杆/绕环为固定宽度的原创连续笔画，蓝件和小月为基础封闭面，金属高光只取少数短段。保留大月、其他腰链、所有 K、长牌和银笛的全部原字节。蓝件位于约 `(54.1,119.6)`，小月约 `(52–55,121–124)`，与大月区分高低和大小；小月中心不穿长杆。

语义组为 `kimi-r28-short-waist-point-facing`、`kimi-r28-independent-clef-blue-link-lower-moon`，后者再分 suspension / treble-clef-body / short-blue-connector / lower-small-crescent。可见新件没有渐变、滤镜或变宽笔刷；全部新造型由本目录 `paint-r28.py` 原创绘出。

## 兼容姿态中的遮挡

12 套 top / prop 本来就是各自的适配稿，本轮逐份在其原文本内修改，没有用标准全件覆盖它们。局部渲染发现，native-body-1 等姿态的垂臂经过新谱号位置；因此仅对新三节串增加本姿态已有 left-arm / hands 轮廓的不可见遮挡蒙版，使交叠段从手臂后方通过。身体、肤面、臂轴、长度、手位和接触均未改变；手从未改成拿链。

蒙版作为该串件的局部适配器随 prop 装卸。它复用角色现有臂手分层的轮廓和选择定义，只负责遮挡，没有加入可见的原生饰件。实际看了 native-body-1 的交叠位置和 native-body-8 的外展空手位置：前者隐藏被前臂遮住的段，后者能完整看到长轴/环、蓝件、小月。

## 1× / 4× 与装卸图证

已实看本轮全装正常尺寸、全装 4×、腰部同位 4×、原画腰部裁切、12 姿态正常尺寸，以及兼容 1/8 的 4×和卸 prop 的 4×。正常尺寸三节串相对低调，4×能核原挂根与三个节点；可辨程度和还原验收仍由统一评委判断。

![R27 与 R28 全装 1×](character-before-after-1x.png)

![R27 与 R28 全装 4×](character-before-after-4x.png)

![腰部同位前后 4×](waist-before-after-4x.png)

[腰部前后 1×](waist-before-after-1x.png) · [prop 前后 4×](prop-before-after-4x.png) · [top 前后 4×](top-before-after-4x.png) · [三节串独立 4×](clef-chain-only-4x.png)

[卸 top 4×](after-no-top-4x.png) · [卸 prop 4×](after-no-prop-4x.png) · [卸 bottom 4×](after-no-bottom-4x.png)。前尖随 top 去除，三节串随 prop 去除；新裙仍独立属于 bottom。

![12 个既有兼容姿态 1×](compatibility-12-1x.png)

[改前 12 姿态 1×](before-compatibility-12-1x.png) · [兼容 1 的 4×](compat-native-body-1-4x.png) · [兼容 8 的 4×](compat-native-body-8-4x.png)。各姿态单独 1×/4× SVG/PNG 均已输出。

## 范围与验证

标准目录精确修改 28 文件：标准 top / prop、12 套各自 top / prop、compatibility manifest 和重组 character。其余 206 个基线文件保持原字节，包含 R27 下装、身体和独立人体、手、头发、脸、头饰、鞋。既有绑定、targetGeometryHash、targetSvgSha256、anatomy map、provenance 和图层路径均不变；manifest 只更新 24 项 top / prop 内容哈希。

对标准和 12 适配稿分别撤去本轮目标块并还原目标边线，26 份 top / prop 的其余文本均与本轮基线逐字节一致，确保原有包装和适配没有被覆盖。XML / ID / 引用、内容哈希、原轮正式反馈指纹及现有路径审计结果见 [verification.json](verification.json)、[svg-path-audit.json](svg-path-audit.json)。未编写测试代码、未抽样或修改评分；没有全量重建、刷新 catalog 或写共享 runtime。

| 全装 | character.svg SHA256 |
| --- | --- |
| R27 起稿 | `2ff62f1691492e912c2ccfaa85ecd9eac829adb2f119fc363d4f6b2f620e0323` |
| R28 当前 | `994a5808b468d41164803bf36855ccda3f795edaf69ac3cfae83992bf0808152` |

## 余项与正式复验

本轮没有自行关闭 finding。谱号在正常尺寸仍是很细的银形，实际前后关系优先于补满符号微细节。主裙旧缺层已关闭的结论继续保留；右下翻折/左白边节奏、主裙硬谷、中央交叉额发/密亮丝、两袖口和白袖表面、耳小坠、胸短虹、鞋银叶花及鞋面长光等余项均未改。独立人体左肘短台本轮也未修改，姿态保持原样。

正式优先复验 `upper / lower / clothing-fit / ref-drawing-study-02 / ref-drawing-study-04`：1×前尖与裙根分开，大月旁三节串能读出独立去向；4×从 `(58,103)` 追长轴/中央环、短蓝连接和小月，不与大月共根，小月不被直杆穿心。三排扣链仍在原位；换 top 不吞 K/腰链根，卸 prop 三节串整体消失；12 姿态交叠处看手臂在前、串件在后，手仍空垂/外展。独立 left-arm / hands 未改，不把遮挡蒙版当人体修复。

仅停在 R28；没有启动或预改 R29。协调者按 `r06-standard` 接入正式冻结即可，勿运行旧全量生成器覆盖本轮局部 SVG。

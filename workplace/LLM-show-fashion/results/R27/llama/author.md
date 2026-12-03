# Llama · Fashion R27 作者交稿

本轮只处理正式 R26 反馈的 **`ll26-waist-strings`**：补齐裙腰蓝长 U 环与另一条钟穗／小珠／绒球短串，并消除兼容槽里的重复腰饰。该项在设计还原的配饰分解中扣 8；原作、分册 5.10／5.11／5.13 和拆解图均有直接证据，因此选为本轮最明确的缺件修正。其余发型、帽口、荷叶、袜鞋和衣裙表面项保持待核，不按本次补件整体关闭。

R26 全员签收放行见 `results/R26/scoring/feedback-delivery.json`，允许下一轮为内部 87。作者继续使用 **`ai-workspace/workspace/llama/r06-standard/`**，基线为 R26 冻结 `v-4bbd1e69f5011850`，没有从上层过期稿或旧生成器重建。保留原揉眼动作、身体轴、手眼距离、袖口与身体接口、足位及 R26 后发容量。

- R26 旧 `character.svg` SHA256：`6b72c4e55d67d70d93dbf1155c5572cb403973790401b917939480222058cb1e`
- R27 新 `character.svg` SHA256：`6d105a990f957ea755669c55eb4cf79de8c901568c9599d46a1c5b628fe62eee`

## 原作证据与落笔

本轮重新核对 [R26 正式反馈](../../R26/llama/feedback.md)、[review.json](../../R26/llama/review.json) 以及实际 lower 图证。原作的 [腰部裁图](reference-waist.png) 可分出长 U 环、短双翼结、长牌串与长牌右上方的短钟穗／珠／绒球串。它们从裙腰分支，不从帽球绳或袖贴件挂下。

| 依据 | 本次采用的形制与层序 | 未见边界及保护项 |
| --- | --- | --- |
| `ai-reference/llama/standard.jpg` | 卫衣高摆盖裙腰根，U 环在结的左上侧露长孔；长牌在下，短钟穗和球在右上。 | 不推断隐藏的腰通道、后腰结或珠背扣。 |
| A-Pose 三视图 | 前侧图支持同版前腰挂件分支，短球高于长牌；背视不新增前腰串。 | 不把原揉眼动作改成空手 A 姿，不按侧视补出额外背面。 |
| `drawing-study/02-garment-parts.png` 的裙腰与高摆局部 | 蓝长环上根在高摆后，结与挂串在裙前，衣摆盖根。 | 保留既有衣摆、裙腰受力和羊驼纹带。 |
| `drawing-study/03-dressing-sequence.png` 第 3、4、5 步 | 裙腰绳是底裙部件；卫衣盖根后仍露两类挂串。 | 不增加未证实的内裙或改变叠穿次序。 |
| `drawing-study/04-accessories.png`、`fashion-design/04-accessories.md` **5.10、5.11、5.13** | 长 U 环先留裙色负形，再结心分两条尾：一条接保留长牌，一条接小钟穗、珠和绒球。 | 5.9 袖环蓝带与本组独立；5.5／5.6 帽双球不延长到腰。 |
| 原生商城图 `1006540`、`1014672` | [1006540](native-mall-1006540.png) 只参考结翼／尾间留白；[1014672](native-mall-1014672.png) 只参考分节挂物的接点和间隔。 | 两者均为商城缩略图，不假称原生 SWF 同构挂串；新几何没有描摹它们的形。 |

新增 U 环及两翼结使用固定 **1 px** 折线；长尾到牌环前停，短尾到小钟穗帽前停。钟穗用不对称梯形色面区分窄上口与展开下缘；小圆珠连接上下两实体；小绒球用不等大的折面轮廓和短浅面，阴面只留在下侧。新增内容为原创多边形、椭圆和固定宽折线，没有新增贝塞尔、渐变、变宽笔或借用原生路径。长矩形牌、∞ 标及牌下穗的旧绘图逐字保留。

## 实际语义与兼容同步

开工分层发现标准 `parts/prop.svg` 为空，腰结和长牌实际在 `bottom.svg` 的 `r09-waist-ribbon-and-tag`；12 个兼容 bottom 也有同一组，但兼容 prop 另画了一套腰结、长牌和球，导致叠穿时重复。

本轮将整组裙腰抽绳明确保留在 **bottom**，在原组内补 U 环和短串，保持原长牌绘图与位置；12 个兼容 prop 改为空画布，去掉第二套腰饰。没有删掉裙上的长牌，也没有把新短串误当成袖挂物。标准与 12 槽都只有一套裙腰挂件，换底裙时所属关系一致。

具体变更为 **13 个 bottom + 12 个兼容 prop + 本角色 compatibility manifest + 标准成衣**。manifest 仍指向原 12 个槽路径，更新 bottom／prop 哈希及准确 provenance。所有目标几何、binding、解剖、手、顶层衣袖、发、脸、耳、尾和鞋均保持。

其余 **191 个文件**保持开工时哈希，其中 **190 个**与冻结 R26 逐一匹配；冻结目录未收录的原 `integration.json` 也保持。每个 bottom 中除目标腰饰组外的内容完全一致，长牌及底穗的原路径完全一致。标准 1× 像素差异框为 `[65,109,81,142)`；12 个兼容稿差异框均局限于 `[65,106,85,154)`，包括清除重复旧牌的位置。

## 同位图证与检查

- [R26／R27 全身 1× 与腰部 4×](comparison-1x-4x.png)：左旧右新，正常尺寸可见新增长环和较高短球串，长牌位置保持。
- [标准成衣 1×](after-1x.png)、[同一 1× 最近邻 4×](after-4x.png)、[bottom 腰饰隔离 4×](after-bottom-waist-4x.png)：已实际查看，衣摆盖 U 环上根，短串不连袖贴件。
- [腰部及三种臂族同位 4×](waist-layering-4x.png)：顺序为 R26 标准、R27 标准、R27 bottom 隔离、R26／R27 body1、R26／R27 body8、R27 body9。旧兼容重复牌与新单套组可直接比较；手部像素未改，按原姿势在饰件前遮挡。
- [R26 十二兼容 1×](before-compatible-twelve-1x.png)、[R27 十二兼容 1×](after-compatible-twelve-1x.png)：使用 manifest 原有 body1–12 顺序，已逐格查看。每个槽另附 `before-native-body-N-1x/4x.png`、`after-native-body-N-1x/4x.png` 及同位腰部 4×。
- [范围与旧新哈希](evidence.json)、[实际静态核验](static-checks.json)：192 个 manifest hash 条目匹配，12 个目标及 binding／图层路径／解剖路径与 R26 冻结 catalog 一致；确认新组只用基础形与 1 px 折线；确认所有标准与兼容 4× 均来自实际 140×226 PNG 最近邻放大。

实际执行单角色标准成衣装配及 ID／引用校验、标准与 12 个兼容稿实际栅格化、作者脚本 `node --check` 和目标路径 `git diff --check`。未写测试、未运行全项目构建、未刷新共享 catalog、未改评分或抽样。R27 五套预校准及 round-87 session 仅只读核对，现有文件指纹收于 static-checks.json。

## 独立复验与停止边界

独立评委按 `ll26-waist-strings` 复验：1× 能分出 **长 U 环、长牌、较高短球串**，U 环与结翼不是一团蓝线；4× 可追每根根部，钟穗、珠、球是连续但不粘成葫芦的三个形体；短串不接袖环，帽双球和长牌保持原关系。body1／8／9 核三种臂族的正常遮挡与去重；卸底裙应一起去掉所属腰绳组，不残留第二套 prop 腰饰。

绳宽与结翼在真实 1× 的分离程度、短钟穗和珠的可辨程度，以及新短球与旧帽球材质衔接仍交独立评委判断，作者不预先关闭缺项。R26 卷主组与前后材质、V 帽口、薄软荷叶、双松袜及衣裙表面余项未修改。标准保持本版，不引入零权重 p14 的前袋或圆牌。

作者停在 **R27（内部 87）**，等待独立评审及全员交接，不进入 R28。

复放本轮（工作目录为 `D:/LLM-show/workplace/LLM-show-fashion`）：

```powershell
node tools/remake/characters/llama-r27-waist-strings.mjs
```

供协调者接入的命令（作者未执行）：

```powershell
node tools/remake/refresh-ai-catalog.mjs llama --standard-dir=r06-standard
```

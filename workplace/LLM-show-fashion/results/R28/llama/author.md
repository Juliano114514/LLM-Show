# Llama · Fashion R28 作者交稿

本轮只处理正式 R27 的 **`ll27-hood`**（设计还原扣 8）：将窄硬翻带状帽口改为可辨的绒 V 内口、棉壳和前交叠边。保留 R27 已正式认可的 U 环、长牌／短串分根、bottom 所属与空 prop。本稿等待独立评审，作者不预先关闭问题或签发评分，停在 **R28（内部 88）**，不进入 R29。

R27 全员签收放行见 `results/R27/scoring/feedback-delivery.json`，`verified:13`、`nextRound:88`。基线为已签发的 `v-f9d7bedcc098b21b`，继续使用 `ai-workspace/workspace/llama/r06-standard/`；没有使用上层过期稿，也没有整角色重建。

- R27 旧成衣 SHA256：`6d105a990f957ea755669c55eb4cf79de8c901568c9599d46a1c5b628fe62eee`
- R28 新成衣 SHA256：`78e82abb6e54d00d59b59c7ff0aa1756a4000712f9f7a3c5f502e841dbdcfbc2`

## 参考、画法与边界

已复读 R27 review／feedback／签收中的帽口定位，重新打开标准原作局部、A-Pose、drawing-study 02 服装分件，并核对 `fashion-design/03-garment.md` **4.1** 的棉壳／绒内口分工与 1×／4×验收。本轮 [原作颈口裁图](reference-neck.png) 可见前 V 形绒边、较宽外棉边和两个蓝绳眼；后帽深与中缝仍属未见构造，不补完整背帽。

已实际查看本轮两张独立预校准图 `results/R28/scoring/native-calibration.png`、`native-accessories.png`，唯一 seed 为 `dfa92ac23f30ef0b133063a9baa2c64c663a2dfbda63e98e`，N1–N5 分别使用 body3／7／1／5／2。它们用于本轮统一尺度、接触及头颈饰物分层比较，未换样。相近单件另核：

- [原生 1043298-421，实际 4×](native-1043298-421-4x.png)：只比较浅翻口的宽面、内收暗和衣口止线；它不是同构羊羔绒兜帽，不把其翻领形直接套入本稿。
- [原生商城 1018295](native-mall-1018295.png)：仅参考外棉／绒层的材质区分。该项是商城缩略图，不能作为精确帽形或 SWF 几何证据。

新增形体均为原创基础几何：宽闭合多边形定棉壳包围，左右前边分别交叠；内 V 使用少量不等大椭圆和折面连成绒层，短暖谷只落在绒根小段，保留宽浅面；外壳少数短折笔固定 **1 px**。没有新增贝塞尔、渐变、变宽笔或描摹原生路径。

只替换 `llama-overlapping-hood-collar` 内旧窄帽口／绒边绘图，原两只 `llama-drawcord-eyelet-*` 组 **逐字保留**，位置与旋转均不变。蓝绳、帽双球、胸标、肩袖、R25 内肘软褶、袖口与手、前发遮挡均保留。棉壳和绒 V 在原短颈下扩出可见厚度，身体、脸与颈的源绘图没有改。

## 同步范围与图证

标准及 12 个兼容槽原使用相同头颈登记，因此在 **13 个 top 层**同步同一帽口绘图。manifest 只更新对应 top 哈希并追加准确 R28 provenance，原目标几何、binding、图层和解剖路径不变；没有刷新共享 catalog。

- [R27／R28 全身 1×、颈口 4×及 top 隔离](comparison-1x-4x.png)：左旧右新，已实际查看。正常尺寸前 V 更明确，棉壳与绒内面可分，绳眼仍在原点。
- [三种臂族同位与分层 4×](collar-layering-three-families-4x.png)：依次为标准全套、top 隔离、body1、body8、body9，每组左旧右新。已查看，揉眼侧／垂臂侧／抬臂侧沿用原遮挡，未为展示帽口挪发或移袖。
- [R28 1×成衣](after-1x.png)、[同一成衣最近邻 4×](after-4x.png)、[R28 十二槽 1×](after-compatible-twelve-1x.png)：已逐格查看。每槽另有旧新 1×、4×与同位颈口 4×文件。
- [哈希与保留范围](evidence.json)、[实际静态核验](static-checks.json)：192 个 manifest hash 条目匹配，12 个目标及 binding／路径与冻结 R27 一致；26 只既有绳眼组保留，目标帽口组外的所有 top 内容一致。全部新标准与兼容 4×从实际 140×226 PNG 最近邻放大。

其余 **203 个文件**保持开工时哈希，其中 **202 个**与 R27 冻结逐一匹配，原 `integration.json` 也保持。特别复核 **13 个 bottom 腰饰文件**完全保持 R27 哈希，标准＋12 兼容 prop 仍全部为空；U 环、长牌与短串的语义和绑定未动。标准和每个兼容稿的 1×像素差异均限制在颈肩 `[55,51,86,67)`，没有人体廓修或换姿。

已执行单角色成衣装配与 ID／引用校验、标准与 12 槽实际栅格化、作者脚本 `node --check` 和目标路径 `git diff --check`。未写测试、未构建全项目、未动共享 runtime、评分或抽样。R28 seed／两张预校准图／round-88 session 仅只读，指纹收于 static-checks.json。

## 待独立复验

按 `ll27-hood`：1× 核绒 V 与外棉壳是两种层面，保原短颈和两绳眼，不能仍读成围颈硬带；4× 核前边交叠、绒谷短且有疏密，不能形成连续黑项链或等距锯齿。全套与 body1／8／9 核前发、手眼、肩袖和绳球挂根关系；后帽未见部分不按本稿推定成完整设定。

本轮没有处理 `ll27-curls`、发型材质统一、软荷叶厚薄、双松袜、袖摆亮弧、裙楔及鞋绒余项。新绒层在真实 1× 的软度、与既有发／衣材料的衔接，仍由同一独立评委判断。p14 继续作为零权重另版，不把前袋、圆牌或其手眼状态倒灌标准。

复放本轮（工作目录 `D:/LLM-show/workplace/LLM-show-fashion`）：

```powershell
node tools/remake/characters/llama-r28-fleece-v-hood.mjs
```

供协调者接入的入口（作者未执行）：

```powershell
node tools/remake/refresh-ai-catalog.mjs llama --standard-dir=r06-standard
```

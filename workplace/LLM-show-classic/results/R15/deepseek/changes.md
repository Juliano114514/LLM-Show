# DeepSeek Classic R15：短腕转面与细衬层尾

基线为 R14 冻结稿。已签收完整 R14 独评及 R10 人评，报告 SHA-256 为 `7b9b8e681eed90715fefcf7c334816047512f222be0e52f8b679e3dfffc11b0b`。本轮仅写 R15/deepseek；回执原字节保留，未评分。

## 实际修改

| 层 | 改点与坐标（含端点） | 可见改法与边界 |
| --- | --- | --- |
| bottom | 130 像素；x31–97/y160–199 | 在紫色下衬斜边和下弧画短前叶、断续返唇和长短不齐的内暗尾，细化围裙下弧四组独立折返。各片亮峰与暗尾错位，避免多条并行完整描边。保留 R13/R14 主褶、薄唇与内腔，所有修改在原不透明白/紫衣面。 |
| body | 22 像素；x37–106/y111–134 | 低腕局部浅面顺前臂进入掌跟，在抬腕内侧把原等宽暗影改成短而渐收的转面。仅改肤色簇；腕宽、肌腹长度、指尖、轮廓与动作均未移动。 |
| top-arms | 11 像素；x37–106/y111–134 | 同坐标同步真实露肤；原白袖及蓝袖挡住的身体改点不透画到布面。保留碗底托掌和低位抓裙剪影。 |

三层 PNG 均为 140×226 RGBA；同名 SVG 为整数像素路径，可逐簇修改，未嵌位图。三层 alpha 差异均为 **0**；鲸徽/喷水框 x62–78/y150–161 的差异为 **0**。详见 pixel-change-summary.json。

受保护 top-body 原源 SHA-256 仍为 `2aa31bd82c6435f98effd08e7d7e81f3e17f81f837d86e27926d0192f07937de`；19/6 接触 PNG/SVG/JSON 不提交、不更换哈希绑定。已记录原源与回执哈希于 protected-source-hashes.json。R12 鼓腮闭口、R08/R09/R11 发丝、饭碗、鲸与原接触全部继承。

## 真参考与同尺度图证

已实际打开同版 standard.jpg、body-standard.png；原作的细内衬分叶与木偶的掌跟转折用于本轮取舍。真实原生使用冻结 top12/18、bottom11 和 body-corpus 01/03/14，均查看 1× 与 4×；03 抬手与低垂腕提供短阴影、掌根连续面参考，01/14 辅助看弯臂前后遮挡。遮住的肉量不据服装外宽反推。

![真原生参考1×/4×](D:/LLM-show/workplace/LLM-show-classic/results/R15/deepseek/native-cloth-body-reference-1x-4x.png)

![素体1×、双腕14×、裙衬和着装腕6×前后](D:/LLM-show/workplace/LLM-show-classic/results/R15/deepseek/body-clothed-hem-before-after.png)

![F1浅深底1×与4×前后](D:/LLM-show/workplace/LLM-show-classic/results/R15/deepseek/own-before-after-1x-4x.png)

## 本轮真实装配

明确读取 `calibratedNativeCases ?? nativeCases`，有效数组为 calibratedNativeCases。原 nativeCases 仅保留首抽追溯，未用于本轮作者图。使用共享 resolveClassicLayers、R14 冻结角色 items 和冻结原生池生成 round-diagnostic-layers.json；before 读 R14，after 只覆盖本轮三层存在的 PNG。

- **M1**：仅 own legs，原 hair19/top10/bottom14 与肩背邮差包3。实际 lower14 腰上下文 z29、own legs z30、原生 bottom14 z40；未使用本轮改层，前后不记改善。包不要求手提。
- **M2**：own top+bottom，原 hair16、牛仔腿18、电吉他16。实际 legs18 z30、lower18 接口 z31、自有裙 z40、原 top-body z50、top-arms z85。吉他直立旁置于画面左足侧，未误画握琴。新裙衬与可见腕面在此真实使用；牛仔腿和接口未改。
- **M3**：仅 own top，原 hair3、完整 lower12 和 prop19。实际 lower12-original-full z40、既有 top-contact-native-lower12 z49、原胸腰 z50、新袖臂 z85。已看真实图：绿花在腰带处佩戴，不是旧原生 prop1 手抓花束；未启用旧花束专用袖臂。此例只使用腕面同步，不使用新裙衬。
- **F1**：全自有标准姿态，浅深底1×和4×检查；碗底与手、低掌抓裙、鲸徽及鼓腮均保留。实际 whole face17→恢复自有 face 三态亦已查看，其他层保持同选择；不是独立 mouth 开关。

![有效三套真原生1×](D:/LLM-show/workplace/LLM-show-classic/results/R15/deepseek/native-three-1x.png)

![本轮完整三例1×前后](D:/LLM-show/workplace/LLM-show-classic/results/R15/deepseek/round-mixes-before-after-1x.png)

![仅隐effect的1×/4×前后](D:/LLM-show/workplace/LLM-show-classic/results/R15/deepseek/round-interfaces-before-after-1x-4x.png)

![F1换face17与恢复1×/6×](D:/LLM-show/workplace/LLM-show-classic/results/R15/deepseek/face17-three-states-1x-6x.png)

以上为作者本地静态合成与实际阅图，未冒称正式浏览器独评。M1/M2 双侧真隐腿及指定旧 R14 对照由协调员按原选择取证；作者未用裁图/涂抹代替真实卸层。

## 自检与未解

- Sharp 已实际栅格化三个 SVG：尺寸、alpha 和所有不透明像素与 PNG 一致。bottom 逐 RGBA 一致；body 475、top-arms 47 个旧半透明像素存在预乘 RGB 舍入差异，alpha 完全一致；新增实画均在不透明区域。结果见 svg-render-check.json。未编写测试代码。
- 本轮只改善腕面明暗分布；近肘肌腹短、低腕几何紧和掌根厚度仍未重建，不以 22 个改色点关闭 CB1/CB2。抬腕原等宽暗面已局部打断，是否足够交固定评委判定。
- 胸片次褶与腰束齐暗面未改，保护接触原源仍是约束。没有声称新 z49 lower12 使用等于旧 19/6 重验；旧 19/6 没有本轮全量正式回放。
- 细裙衬层尾已经实画，原作更丰富的叠层仍可能简化；侧后卷量、动态及未抽组合未改/未审。没有自评分，不启动 R16。

# 混元 Classic R13：白裙中央次折与细内衬

已完整签收 R12 全部意见和 R10 人评，本轮只重画白裙 `bottom`，140×226 原尺寸像素绘制。保护 R11 发、R09 脸妆／温和闭口、R12 黑袍／围巾袖、腰掌与企鹅；没有自行评分或开启 R14。

## 同名改动层

`src/` 仅含 `bottom.png` 与 `bottom.svg`。差异 **829 像素，x48–96/y139–206**；全图 alpha 逐字节相同，y139 以上逐字节相同，因此原腰束、裙口、外轮廓和足部遮挡范围保持。没有新增肤色、腿或鞋。`refine_skirt.py` 是本轮原尺寸绘制源，SVG 为整数色簇路径，无嵌入位图。

- 中央 x64–80/y139–198：保留原腰束和两侧主谷，加入沿垂重转向的窄次折。主折、较浅转面和窄亮峰宽度不同，转折与收尾错开；约 x75–83/y168–189 的短压折止于下垂面，不把整裙铺满等长亮线。
- 下部 x60–90/y183–198：用长短不同的灰蓝压折与白面断续露出区分前片转面，减少原中央连续宽白面；原大主褶没有全幅替换。
- 下摆 x48–96/y195–206：外裙翻口压在更浅的细内衬上，加入窄厚边、内压暗线与短露白，前后层次不等宽。内衬仍在原 alpha 内，不扩裙摆、不抬高或改画赤足。

## 实际原生参照

查看真实 GIF 首帧的 1×与最近邻 3×，保留本色：

1. `qq-show-classic/bottom/落日蛋糕短裙.gif`，**native-bottom11**：短裙各层叠压顺序、翻边的窄厚面与细衬线；只借用组织方式，未移植裙形、红黄配色或源图长靴。
2. `qq-show-classic/top/工装夹克叠穿.gif`，**native-top18**：低亮布面转折、局部窄暗腔和不等长的次折收尾，不照搬口袋。
3. `qq-show-classic/top/斜肩玫瑰长袖.gif`，**native-top12**：肩肘短暗亮作为 1 像素厚边和折止的标尺，未向白裙添加玫瑰纹。

真实文件 SHA-256 见 `verification.json`。三栏顺序为 bottom11、top18、top12；源裙 GIF 自带腿靴，不据此推断被衣遮住的本角色素体。

![真实原生1×](evidence/native-materials-1x.png)

![真实原生最近邻3×](evidence/native-materials-3x.png)

## 本轮实际层与复验

使用 R13 固定 seed `classic-R13-f23bf0fa371144423a05a055`，读取 `formal-sampling.json` 的 `nativeCases`；文件当下没有另设 `calibratedNativeCases`，三套与本轮授权的最终原生件一致。依 R12 冻结 items 和原 `resolveIterationLayers` 解析，没有重抽样或改清单。`diagnostic-layers.json` 同时保存基线与实际替换后的 `effectiveAfterLayers`。

| 例 | 实际装入／保留 | 作者前后核对 |
| --- | --- | --- |
| M1 | 仅自有 face；原生 hair9/top14/lower14、腰链4 | 不装本轮 bottom，前后零差；不能给本例记裙面改善 |
| M2 | 自有 headwear/top/bottom；原生 hair8、face7、legs1 赤足、蝴蝶胸针5 | 本轮 bottom z40；top 的 dressed-underlay z22.5 仍为 R08 上肤版，legs1 z30，原生派生接口 z31；下摆与赤足连贯，胸针仍在胸前，没有要求握持 |
| M3 | 自有 face/headwear；原生 hair7/lower11、樱桃胸针14 | 不装本轮 bottom，前后零差；保留原生短裙与长靴 |
| F1 | 全套实际自有层；只替换 bottom | 新稿可见差异 815 像素，14 个源改动像素被邻层遮住；企鹅、两掌、围巾、脸和黑袍保持 |

M2 原装、隐 effect、隐 effect＋legs 均保留图。隐腿由 resolver 重算，**legs1 及其 z31 派生接口同时卸装**；只余自有上装支持和裙层，没有旧腿。该诊断不能说成只删一张腿图、其它依赖层完全不变。M2 原装与隐 effect 均可见全部 829 个改动像素。

另复演旧 R12 M3（原生 Bob4/face16/legs16、随身听13，原 R12 固定层）。前后可见差异 814 像素；耳机与腰屏佩戴关系、黑袖和裙腿次序保持。这是历史回归，不替代新 R13 M3。

F1 自有脸→**native-face13 整脸／表情**→恢复均看 1×与最近邻 3×，没有双脸或断颈；恢复 PNG 与新 F1 字节相同。未改脸旁软缘，保护 R09 神态。

## 前后图与最近邻

每一对左 R12，右本稿。第一行依次 M1 前后、M2 前后、M3 前后；第二行依次 F1 前后、face13、恢复、旧 R12 M3 前后。

![三例1×](evidence/actual-cases-row1-1x.png)

[三例最近邻3×](evidence/actual-cases-row1-3x.png)

![F1、整脸切换、旧M3回归1×](evidence/actual-cases-row2-1x.png)

[F1、整脸切换、旧M3回归最近邻3×](evidence/actual-cases-row2-3x.png)

![白裙源层1×](evidence/bottom-before-after-1x.png)

![中央与细内衬最近邻6×](evidence/bottom-central-before-after-6x.png)

![F1邻层白裙最近邻6×](evidence/F1-cloth-6x.png)

[M2实际邻层白裙6×](evidence/R13-M2-no-effect-cloth-6x.png) · [旧R12 M3白裙6×](evidence/R12-M3-cloth-6x.png)

![M2隐effect、隐腿依赖诊断1×](evidence/M2-dependencies-1x.png)

[M2隐effect、隐腿依赖诊断最近邻3×](evidence/M2-dependencies-3x.png)

SVG 已由项目 sharp 实际栅格化比对：不透明 RGB 差异 **0**，alpha 差异 **0**；原半透明腰缘有 29 像素的 RGB 预乘取整差，低 alpha 处原始通道最大 28/255，叠在灰底后的最大通道差 **1/255**。未为凑 SVG 字节重画旧半透明边。以上是作者静态 PNG 诊断，不替代评委正式浏览器四例或签分；未写测试代码。

## 已处理和真实剩余

已实际处理中央白面次折、折止和下摆外裙／细内衬错层；仍保留部分原大白面与主谷，是否达到原生完成度由固定评委判断。

- **长发**：侧后 x25–50/y87–140、x91–119/y80–141 的宽暗长片与细丝仍不足；此次未因裙面更细而宣称发丝问题已解。
- **头脸接口**：额头与脸旁 x54–84/y58–86 的保护带旧柔缘、发际局部和颈侧旧过渡未动，R09 深眼／闭口神态保持。
- **衣料**：浅蓝胸腰和部分袖面仍简单；白裙外侧长谷、中央剩余亮面仍较规整。未全面重画整个衣装或增加无依据纹样，黑袍部分暗面仍被发／裙遮盖。
- **素体与手**：腰掌三股橙线、垂臂长影、外足薄尖未改；body、legs 和 dressed-underlay 保持原职责，不能把裙遮住的部位记为修好。
- **覆盖**：只复核本轮固定三例、F1 整脸切回和旧 R12 M3；未验收未抽中组合、完整历史兼容或动态帧。

交付 PNG SHA-256：`f96a06f4d7858dc18058d4650839d0e0fdc2149929030bb039c31f548f114ba4`；SVG：`3c076ca2e3ad2d771bf2951db1229f4b38917dfa7def83beb572cb2022ca4114`。完整受保护资产哈希和差异数见 `verification.json`。

收件记录原字节保留，SHA-256 `416e9a94d9a151bdc86c924c4cc7592f4dfaddc1a9f2a4faed38f5d9321fdbdd`。只写 R13/hunyuan；没有写合成 top/hair/character 或共享资产。交回立即停止，不评分、不启 R14。

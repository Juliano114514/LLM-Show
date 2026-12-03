# Grok Fashion R24 作者交稿

本轮落实 R23 新台 `gr23-r-identity` 中**同版高红领**这一处。已读取 `review.json` 与 `feedback.md`，从 adopted／frozen83 `v-f23a0a1d04d84df9` 接续；开工前核对成品、上装、R23 掌指、R22 细月冠及兼容清单均同源。本轮没有改手形或借宿主道具制造接触。

## 同版与原生依据

实际打开[原作领口裁图](standard-collar-reference.png)及 `ai-reference/grok/drawing-study/02-garment-parts.png`。原作领翼位于下颌两侧，红内衬外张，暗外层包住有厚度的领边；原稿领翼顶端偏低，红面大部分藏在鬓发后。

实际打开[原生上装 1／4 的同倍率局部](native-top-1-4-collar-comparison-6x.png)：`1001072-442` 的薄翻面及 `1043299-421` 的厚边，用于比较边缘返回、厚薄及反光的收放。这两件面料不同，Grok 的形状和酒红配色仍按原作；没有复制或导入原生路径。来源 SHA 在 [verification.json](verification.json)。

## 实际修改

- 只替换 `grok-remake-high-vampire-collar` 内两翼。左领尖从 `(52.5,50.5)` 调至 `(49.5,47.8)`，右领尖从 `(85.8,50.9)` 调至 `(88.2,48.4)`；两翼抬高并外张，原根部继续接回领口。
- 分开深色外层、红色内翻面、内侧短反光与外层暗厚边。反光只随受光的上缘短段收窄，不整圈描金属亮线。
- 在两翼回到颈圈处画不同方向的短折与暗返回，让挺领向领根收束。
- 中央颈圈、胸扣、领结及垂带直接保留原片；颈长、头向、双肩与人体均未重画。

## 已实际查看与核对

- [1× 全套前后](normal-size-before-after.png)：已打开，领翼在鬓发后升高外张，保持握斧／提裙姿势、长裙与其余轮廓。
- [全层／上装隔离 6× 前后](collar-before-after-6x.png)：已打开，检查红衬、黑外层厚边、根部短折和原中央扣结；没有把领边接到手或额外加皮肤。
- [12 个兼容姿态 1×](compatibility-12-1x.png)：已打开，全部同步同一高领，头颈注册和各自肩臂姿势保留。兼容上装与相关预览的 1×／3× PNG 已同步。

仅 `parts/top.svg`、`character.svg`、12 个兼容 `parts/top.svg` 及相关预览镜像发生修改；标准主件文本差异限定在高领组件。R23 掌／覆指与素体手、R22 月冠、前后发、身体、裙、鞋和斧均保持。共核对 **261 个保护文件**逐字节未变，12 个 `targetGeometryHash` 仍匹配。manifest 只更新标准和 12 姿态的 top 哈希。

标准成品 1× 差异为 309 像素，限 x51–88、y48–64。40 个修改 SVG 的现有路径命令检查、XML 解析、唯一 ID／本地引用和纯矢量检查通过；没有写测试代码、运行测试或评分。[逐文件记录](source-diff.json) · [验证记录](verification.json)。

## 复验与限制

先看原尺寸红领两翼是否可辨，再在去前发／完整前发两图检查领边、红内层和中央扣结衔接，最后核 12 个兼容上装的颈口与肩轴。前发遮挡仍按当前发型保留，没有通过删发来暴露领片。

本轮只修高红领；白钟袖、原高跟鞋轮廓、双肘压褶、裙褶节奏和尾发细丝仍有后续返修项，没有据此宣称这些问题同时关闭。

## 刷新来源

角色源：`D:/LLM-show/workplace/LLM-show-fashion/ai-workspace/workspace/grok`。

绘制脚本：`tools/characters/grok-r24-local.mjs`；图证与保护核对：`tools/characters/grok-r24-evidence.mjs`。绘制从 adopted R23 取源，并确认其成品与 frozen83 一致。

协调方在 `D:/LLM-show/workplace/LLM-show-fashion` 执行 `node tools/remake/refresh-ai-catalog.mjs grok`，直接读取角色根目录，无 `--standard-dir`。作者没有修改共享 catalog、抽样、评分或发布。R24 作者交稿到此停止，不开启 R25。

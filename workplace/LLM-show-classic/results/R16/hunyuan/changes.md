# 混元 Classic R16：围巾前后与白裙双层下摆

本轮直接改绘当前 R15 同名 PNG 的 140×226 原生像素，按 R16 授权只做两个连贯局部。未使用高分辨率重绘或缩图，未评分。SVG、正式合成及冻结由协调者处理。

## 已读评审与实际基线

- 已读 R15 `rating/independent.json` 全部六张分项表、返修 1–6、接触点／换脸／旧例复验和剩余边界。SHA-256 `398e6e396925fec0540afc1cd99b26632be7c45d58e4c0bf2e6b72b372bee872`。
- 已读 R10 `human-feedback.md`、R15 作者记录及回执；未发现混元单独 wording-supplement 文件。保留粗发内面、衣袖长暗面、旧柔缘、裸掌足、独立细饰等既有余项，不借本轮两处补绘声称全部解决。
- 当前 R15 有 `postReviewRevision`；签发的旧分数不是当前新图的已复评分。本轮像素比较采用现场 R15 PNG，而非由旧报告哈希重建历史图片。

## 两处改动

| 图层 | 精确改变范围（闭区间） | 改变像素 | 内容 |
| --- | --- | --- | --- |
| top-body.png | x9–83 / y91–121 | 289 | 围巾绕颈圈下缘短压影、右侧垂尾挂根与内折、左飘尾的短亮脊和转暗面；三段共享原剪影，色簇沿不同方向收束。 |
| bottom.png | x48–86 / y190–201 | 119 | 短前裙片的亮唇、灰蓝底边与窄内翻面；下层裙保留更低外廓与原纵褶，局部补两段续折，避免共用一根底线。 |

两个图层 alpha 逐像素相同。top-body 仅更改原不透明红色围巾像素，原颈肤、胸衣和非红区域保持；bottom 改动仅 x48–86/y190–201，腰部、原裙外轮廓及脚鞋遮挡不动。没有改其他源层。

## 实际逐张查看的图像

根目录标准原图优先；A-Pose 和 drawing-study 是生成的拆分参照，仅用于帮助辨认原画已可证结构，不将其推定的背面细节当作原作新增依据。

- `ai-reference/hunyuan/standard.jpg` — SHA-256 `795b61234e6b7f6d315aaf784e1cbd97c9d4eb2d572d1dba46d23601f2485679`。
- `ai-reference/hunyuan/a-pose.png` — SHA-256 `e398f2d110716dfbfcbcc55272aad022be39c1142b7227f299eca260bd27c604`。
- `ai-reference/hunyuan/body-standard.png` — SHA-256 `0d535f702d9daa2e36136651a3030c0944acf5098c005dfdbe9ea7b70e935479`。
- `ai-reference/hunyuan/drawing-study/01-hair.png` — SHA-256 `730507bc8b9a11acbab5945c2ccff576e67aaa643f604fea3a83f3644ea433a6`。
- `ai-reference/hunyuan/drawing-study/02-garment-parts.png` — SHA-256 `62cb53ec525ba45e677676a4372d803b35f35f87c76c0cf19bce206e4c4db2d7`。
- `ai-reference/hunyuan/drawing-study/03-dressing-sequence.png` — SHA-256 `2edf44ff0ba2320c2a9f864953c79e2fe128076dcb1dd5f6a29925af83696433`。
- `ai-reference/hunyuan/drawing-study/04-accessories-closeups.png` — SHA-256 `e461f472e6fda7a09a47b3a20fe08f93ce636982f9785d9a53d83f5c23869568`。
- `ai-reference/hunyuan/drawing-study/04-accessories.png` — SHA-256 `358381af22c684b0df1b32d3977195a164133dfec0b89bb98b8c8987126fdcd5`。
- `workplace/LLM-show-classic/results/R10/_review-base/assets-classic/native-review/top-18.png` — SHA-256 `6db08b3cd6d1adff4381ab047a4b3ae4cf710293d8c062729205549b30cea930`。
- `workplace/LLM-show-classic/results/R10/_review-base/assets-classic/native-review/bottom-11.png` — SHA-256 `8b3e2b9774b606d73176ae08118cc80463535b30e33529be483188772cd8dc9f`。

另实际查看现场 R15 `src/character.png`，并分离查看 top-body、bottom、back、prop（原尺寸及最近邻放大）；核企鹅和蓝挂饰为两个挂件、黑披风有白边与内暗面。原生 top18 核窄翻层，bottom11 核前后裙边的压叠；没有复制原生衣形或颜色。

## 前后证据与限制

- `evidence/before-after-1x.png`：原尺寸前后；`before-after-4x.png`：最近邻 4×；`focus-before-after-5x.png`：围巾和裙脚局部。均已实际查看。
- 前后均使用当前 R15 `frozen.fullLayers` 排序，排除 background/aura/effect；只替换本轮两张源层。该重组的旧图与现场 `src/character.png` 有 597 个 RGBA 像素差异，覆盖 x26–110/y53–214，其中 RGB 最大通道差 1/255；alpha 差异 3 px，限于 (42,203)–(43,204)。这些是重组与既有合成的差异，因此证据明示为同规则重组前后，没有把它冒充已冻结的新成品。
- 尚未运行正式混搭、face17 切回、双侧隐腿、浏览器和旧例回归；这些交由协调者／独立评委。本记录不构成通过或签分。
- 本轮没有修企鹅与蓝圆件接触边、黑披风折返边、发束内面及裸掌足。白裙更多绣线／内衬级数和全部侧谷仍有精修空间；围巾本轮保留原半透明外缘，不能宣称全衣柔边已消除。

## 交付哈希

- `src/top-body.png`：`1bf9ac0a8ec5239051c4d3afec6c0ae8d4a78b3b7a4f1a1aea4adb0ad1ad4ea4`；修改前 `3211acd499812fac7c2949eac5c9b0b34448aff35a235c802056f0262ed07083`。
- `src/bottom.png`：`da975071b4f6e5aee7ec02f8a8eb44b05476550db9960ea3506f9e9f1c1e5a2c`；修改前 `fb8f1e09e2d2c8f56c56773405742a25e24210060acd8ebb6c7060c2568739a4`。

交稿后停止写入，等待下一轮完整独立签发报告。未写测试代码、未提交、未改共享资源。
